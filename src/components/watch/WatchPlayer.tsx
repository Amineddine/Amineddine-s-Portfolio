"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePersona } from "@/context/PersonaContext";
import { itemCopy, t } from "@/data/i18n";
import { trailerItems, type TrailerItem } from "@/data/trailers";
import { usePreviewMotion } from "@/components/netflix/PreviewVideo";
import { Picture } from "@/components/netflix/PlaceholderArt";
import {
  BackIcon,
  ExpandIcon,
  ExternalIcon,
  ListIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
} from "@/components/netflix/icons";
import { EASE_OUT } from "@/lib/motion";

// Binge the portfolio: every captured site trailer, back to back, in a
// streaming player. Title card, scrubber, a filling "Next" button over the last
// seconds, then closing credits. The trailers are 960px wide, so on a big
// screen they sit in a frame and light the room around them instead of being
// stretched.
const CARD_MS = 1700;
const NEXT_AT_S = 5;
const HIDE_UI_MS = 3000;
const COUNT = trailerItems.length;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function WatchPlayer() {
  const { persona, locale } = usePersona();
  const strings = t(locale);
  const w = strings.watch;
  const motionOk = usePreviewMotion();

  const [index, setIndex] = useState(0); // COUNT = the credits
  const [wantsPlay, setWantsPlay] = useState<boolean | null>(null); // null = visitor hasn't said
  const [carded, setCarded] = useState(-1); // the episode whose title card is done
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [idle, setIdle] = useState(false);
  const [showList, setShowList] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const glowRef = useRef<HTMLCanvasElement>(null);

  const ended = index >= COUNT;
  const item = ended ? undefined : trailerItems[index];
  const playing = wantsPlay ?? motionOk;
  const showCard = playing && carded !== index && !ended;
  const browseHref = `/browse/${persona ?? "developer"}`;

  const go = useCallback(
    (to: number) => {
      const target = Math.min(COUNT, Math.max(0, to));
      setShowList(false);
      setTime(0);
      if (target === index) {
        // already on it: start it over
        if (videoRef.current) videoRef.current.currentTime = 0;
        return;
      }
      setIndex(target);
      setDuration(0);
    },
    [index],
  );
  const toggle = useCallback(() => setWantsPlay(!playing), [playing]);
  const seek = useCallback((to: number) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration)) return;
    video.currentTime = Math.min(video.duration - 0.05, Math.max(0, to));
    setTime(video.currentTime);
  }, []);
  const fullscreen = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void rootRef.current?.requestFullscreen?.().catch(() => {});
  }, []);

  // title card first, then the trailer
  useEffect(() => {
    if (!showCard) return;
    const timer = setTimeout(() => setCarded(index), CARD_MS);
    return () => clearTimeout(timer);
  }, [showCard, index]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing && !showCard) void video.play().catch(() => setWantsPlay(false));
    else video.pause();
  }, [playing, showCard, index]);

  // the light in the room: a tiny copy of the frame, blurred by CSS
  useEffect(() => {
    if (!playing || showCard || ended) return;
    const timer = setInterval(() => {
      const video = videoRef.current;
      const ctx = glowRef.current?.getContext("2d");
      if (video && ctx && video.readyState >= 2) ctx.drawImage(video, 0, 0, 32, 18);
    }, 120);
    return () => clearInterval(timer);
  }, [playing, showCard, ended, index]);

  // controls fade while nothing happens
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const wake = () => {
      setIdle(false);
      clearTimeout(timer);
      timer = setTimeout(() => setIdle(true), HIDE_UI_MS);
    };
    wake();
    const events = ["pointermove", "pointerdown", "keydown", "focusin"] as const;
    events.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, wake));
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      const onControl = Boolean(target.closest("a,button,input"));
      if (e.key === "Escape") setShowList(false);
      else if (e.key === "f") fullscreen();
      else if (e.key === "n") go(index + 1);
      else if (e.key === "p") go(index - 1);
      else if (onControl || ended) return;
      else if (e.key === " ") {
        e.preventDefault();
        toggle();
      } else if (e.key === "ArrowRight") seek((videoRef.current?.currentTime ?? 0) + 5);
      else if (e.key === "ArrowLeft") seek((videoRef.current?.currentTime ?? 0) - 5);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen, go, index, ended, toggle, seek]);

  const left = duration - time;
  const nextUp = trailerItems[index + 1];
  const showNext = !ended && !showCard && duration > 0 && left <= NEXT_AT_S;
  const hidden = idle && playing && !showList && !ended;
  const fade = `transition-opacity duration-500 ${hidden ? "opacity-0 focus-within:opacity-100" : "opacity-100"}`;

  return (
    <div
      ref={rootRef}
      className={`fixed inset-0 flex flex-col overflow-hidden bg-black text-white ${hidden ? "cursor-none" : ""}`}
    >
      {item && (
        <canvas
          ref={glowRef}
          width={32}
          height={18}
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full scale-125 opacity-60 blur-[70px]"
        />
      )}

      <header className={`relative z-20 flex h-16 shrink-0 items-center gap-4 px-4 md:px-8 ${ended ? "" : fade}`}>
        <Link
          href={browseHref}
          className="flex items-center gap-3 rounded py-2 pr-2 text-sm font-semibold sm:text-base"
        >
          <BackIcon width={26} height={26} />
          {w.back}
        </Link>
        <span aria-hidden className="nf-logo ml-auto hidden text-[1.7rem] font-bold sm:inline">
          AMINEDDINE ZNIN
        </span>
      </header>

      {item ? (
        <>
          <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center md:px-8">
            <button
              type="button"
              tabIndex={-1}
              aria-hidden
              onClick={toggle}
              className="relative aspect-video w-full overflow-hidden bg-black shadow-[0_30px_120px_rgba(0,0,0,0.7)] md:w-[min(100%,calc((100svh-15.5rem)*16/9))] md:rounded-md"
            >
              <Picture src={item.preview.poster} alt="" variant="banner" priority className="absolute inset-0 h-full w-full object-cover" />
              <Reel
                key={item.id}
                item={item}
                videoRef={videoRef}
                onTime={setTime}
                onDuration={setDuration}
                onEnd={() => go(index + 1)}
              />
              <AnimatePresence>{showCard && <TitleSlate key={item.id} item={item} label={strings.episode(index + 1)} />}</AnimatePresence>
            </button>

            <AnimatePresence>
              {showNext && (
                <motion.button
                  type="button"
                  onClick={() => go(index + 1)}
                  className="absolute bottom-4 right-4 z-20 flex max-w-[80%] items-center gap-2 overflow-hidden rounded bg-white/45 px-5 py-3 text-left font-semibold text-black md:right-12"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0, transition: { duration: 0.35, ease: EASE_OUT } }}
                  exit={{ opacity: 0 }}
                >
                  <span
                    aria-hidden
                    className="absolute inset-0 origin-left bg-white"
                    style={{ transform: `scaleX(${Math.min(1, Math.max(0, 1 - left / NEXT_AT_S))})`, transition: "transform 0.26s linear" }}
                  />
                  <PlayIcon width={18} height={18} className="relative shrink-0" />
                  <span className="relative truncate">{nextUp ? nextUp.title : w.credits}</span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* preload the next trailer once this one is winding down */}
          {nextUp && playing && duration > 0 && left < 8 && (
            <video key={`next-${nextUp.id}`} src={nextUp.preview.webm} preload="auto" muted className="hidden" aria-hidden />
          )}

          <div className={`relative z-20 shrink-0 px-4 pb-5 pt-3 md:px-8 md:pb-6 ${fade}`}>
            <div className="flex items-center gap-4">
              <input
                type="range"
                className="watch-range"
                min={0}
                max={duration || 1}
                step={0.1}
                value={time}
                onChange={(e) => seek(Number(e.target.value))}
                style={{ ["--p" as string]: `${duration ? (time / duration) * 100 : 0}%` }}
                aria-label={w.seek}
                aria-valuetext={`${clock(time)} / ${clock(duration)}`}
              />
              <span className="w-10 shrink-0 text-right text-sm tabular-nums text-white/85">
                {clock(Math.max(0, left || 0))}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-1 gap-y-3 sm:flex-nowrap">
              <Control label={playing ? w.pause : w.play} onClick={toggle}>
                {playing ? <PauseIcon width={28} height={28} /> : <PlayIcon width={28} height={28} />}
              </Control>
              <Control label={w.previous} onClick={() => go(index - 1)} disabled={index === 0}>
                <NextIcon width={24} height={24} className="-scale-x-100" />
              </Control>
              <Control label={w.next} onClick={() => go(index + 1)}>
                <NextIcon width={24} height={24} />
              </Control>
              <div className="order-last min-w-0 basis-full sm:order-none sm:flex-1 sm:basis-auto sm:px-4">
                <p className="truncate font-semibold" aria-live="polite">
                  {item.title}
                  <span className="ml-3 font-normal text-white/70">
                    {index + 1} / {COUNT}
                  </span>
                </p>
                <p className="line-clamp-2 text-sm text-white/75 sm:line-clamp-1">
                  {itemCopy(item, persona ?? "developer", locale).blurb}
                </p>
              </div>
              <div className="ml-auto flex items-center gap-1">
                {item.links.demo && (
                  <a
                    href={item.links.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mr-1 flex items-center gap-2 whitespace-nowrap rounded bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-white/80"
                  >
                    {w.visit}
                    <ExternalIcon width={14} height={14} />
                  </a>
                )}
                <Control label={w.episodes} onClick={() => setShowList((v) => !v)} expanded={showList}>
                  <ListIcon width={25} height={25} />
                </Control>
                <Control label={w.fullscreen} onClick={fullscreen}>
                  <ExpandIcon width={22} height={22} />
                </Control>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {showList && (
              <motion.div
                className="absolute bottom-32 right-0 z-30 max-h-[60svh] w-full overflow-y-auto overscroll-contain bg-[#262626] sm:bottom-24 sm:right-8 sm:w-[25rem] sm:rounded-md"
                data-lenis-prevent
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                transition={{ duration: 0.2 }}
              >
                <h2 className="sticky top-0 z-10 bg-[#262626] px-4 py-3 text-lg font-semibold">{w.episodes}</h2>
                <ol>
                  {trailerItems.map((ep, i) => (
                    <li key={ep.id}>
                      <button
                        type="button"
                        onClick={() => go(i)}
                        aria-current={i === index ? "true" : undefined}
                        className={`flex w-full items-center gap-3 px-4 py-2 text-left transition hover:bg-white/10 ${i === index ? "bg-black/40" : ""}`}
                      >
                        <span className="w-6 shrink-0 text-center text-sm text-white/70">{i + 1}</span>
                        <span className="aspect-video w-24 shrink-0 overflow-hidden rounded-sm">
                          <Picture src={ep.preview.poster} alt="" variant="thumb" className="h-full w-full object-cover" />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold">{ep.title}</span>
                        <span className="text-xs tabular-nums text-white/70">{clock(ep.preview.duration)}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      ) : (
        <Credits
          onAgain={() => {
            setCarded(-1);
            go(0);
          }}
          browseHref={browseHref}
        />
      )}
    </div>
  );
}

function Reel({
  item,
  videoRef,
  onTime,
  onDuration,
  onEnd,
}: {
  item: TrailerItem;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onTime: (t: number) => void;
  onDuration: (d: number) => void;
  onEnd: () => void;
}) {
  // same step-down as the hover trailers: WebM, then MP4, then on to the next
  const [format, setFormat] = useState<"webm" | "mp4">("webm");
  return (
    <video
      ref={videoRef}
      src={item.preview[format]}
      className="absolute inset-0 h-full w-full object-cover"
      poster={item.preview.poster}
      muted
      playsInline
      preload="auto"
      disablePictureInPicture
      tabIndex={-1}
      onTimeUpdate={(e) => {
        onTime(e.currentTarget.currentTime);
        // the first trailer's metadata can arrive before React is listening
        if (Number.isFinite(e.currentTarget.duration)) onDuration(e.currentTarget.duration);
      }}
      onLoadedMetadata={(e) => onDuration(e.currentTarget.duration)}
      onEnded={onEnd}
      onError={() => (format === "webm" ? setFormat("mp4") : onEnd())}
    />
  );
}

/** Black, one line of type, then the curtain splits. */
function TitleSlate({ item, label }: { item: TrailerItem; label: string }) {
  return (
    <motion.span className="absolute inset-0 z-10 block" exit={{ opacity: 1, transition: { duration: 0.6 } }}>
      {(["top", "bottom"] as const).map((half) => (
        <motion.span
          key={half}
          className={`absolute inset-x-0 block h-[50.5%] bg-black ${half === "top" ? "top-0" : "bottom-0"}`}
          exit={{ y: half === "top" ? "-101%" : "101%", transition: { duration: 0.55, ease: [0.7, 0, 0.2, 1] } }}
        />
      ))}
      <motion.span
        className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1, transition: { duration: CARD_MS / 1000, ease: EASE_OUT } }}
        exit={{ opacity: 0, scale: 1.12, transition: { duration: 0.3 } }}
      >
        <span className="text-sm text-white/75 sm:text-lg">{label}</span>
        <span className="mt-1 font-display text-[clamp(2.4rem,8vw,7rem)] uppercase leading-[0.9] text-white">
          {item.title}
        </span>
      </motion.span>
    </motion.span>
  );
}

function Control({
  label,
  onClick,
  disabled,
  expanded,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  expanded?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-expanded={expanded}
      title={label}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded transition hover:scale-110 disabled:opacity-30 disabled:hover:scale-100"
    >
      {children}
    </button>
  );
}

const STACK = [...new Set(trailerItems.flatMap((item) => item.stack ?? []))];
const PLACES = ["Marrakech", "Dakhla", "Merzouga", "Agafay", "Casablanca"];

function Credits({ onAgain, browseHref }: { onAgain: () => void; browseHref: string }) {
  const { locale } = usePersona();
  const w = t(locale).watch;
  const line = (heading: string, names: string[]) => (
    <div className="mt-14">
      <h3 className="text-sm text-white/70">{heading}</h3>
      {names.map((name) => (
        <p key={name} className="mt-1 font-display text-3xl uppercase leading-tight sm:text-4xl">
          {name}
        </p>
      ))}
    </div>
  );
  return (
    <div className="relative z-10 grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] md:grid-cols-2 md:grid-rows-1">
      <div className="overflow-hidden text-center [mask-image:linear-gradient(transparent,#000_15%,#000_80%,transparent)] motion-reduce:overflow-y-auto">
        <div className="credits-roll px-4 pb-10">
          {line(w.writtenBy, ["Amineddine Znin"])}
          {line(w.starring, trailerItems.map((item) => item.title))}
          {line(w.builtWith, STACK)}
          {line(w.locations, PLACES)}
          <p className="mx-auto mt-14 max-w-xs text-sm text-white/75">{w.footage}</p>
        </div>
      </div>
      <motion.div
        className="flex flex-col justify-center px-4 pb-10 pt-4 md:px-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.8, delay: 0.3 } }}
      >
        <h2 className="font-display text-5xl uppercase leading-[0.95] sm:text-7xl">{w.endHeading}</h2>
        <p className="mt-4 max-w-md text-[#d2d2d2] sm:text-lg">{w.endText}</p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:amineeddine006@gmail.com?subject=${encodeURIComponent(w.start)}`}
            className="rounded bg-nf-red px-6 py-3 font-semibold text-white transition hover:bg-[#c40812]"
          >
            {w.start}
          </a>
          <button
            type="button"
            onClick={onAgain}
            className="rounded bg-[rgba(109,109,110,0.5)] px-6 py-3 font-semibold transition hover:bg-[rgba(109,109,110,0.8)]"
          >
            {w.again}
          </button>
          <Link href={browseHref} className="px-3 py-3 font-semibold underline decoration-white/40 underline-offset-4 hover:decoration-white">
            {w.browse}
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
