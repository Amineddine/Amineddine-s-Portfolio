"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePersona } from "@/context/PersonaContext";
import { t } from "@/data/i18n";
import { trailerItems } from "@/data/trailers";
import { scrollToId } from "@/lib/scroll";
import { Picture } from "./PlaceholderArt";
import PreviewVideo from "./PreviewVideo";
import { ExternalIcon, InfoIcon } from "./icons";

// Scroll-driven cinema: the curtains part, the camera passes over the seats and
// into the screen, and the newest sites play full-bleed, one per stretch of
// scroll. On phones each film is the site's own mobile page, scrolled by you.
const FILMS = trailerItems.slice(0, 4);
const FILMS_FROM = 0.34;
const EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

export default function Cinema({ nextId }: { /** where "Skip" lands */ nextId: string }) {
  const { locale, openItem } = usePersona();
  const strings = t(locale);
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const progress = useMotionValue(0);
  const filmPan = useMotionValue(0); // 0–100% down the current mobile page
  const [film, setFilm] = useState(0);
  const [inside, setInside] = useState(false); // the camera has reached the screen
  const [near, setNear] = useState(false);
  const [phone, setPhone] = useState(false);

  // measured on every scroll: rows above change height as they render
  useEffect(() => {
    if (reduce) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const box = sectionRef.current?.getBoundingClientRect();
      if (!box) return;
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, -box.top / (box.height - vh)));
      progress.set(p);
      setNear(box.top < vh * 1.2 && box.bottom > 0);
      setPhone(window.innerWidth < 768 && window.innerHeight > window.innerWidth);
      setInside(p >= FILMS_FROM - 0.06);
      const f = Math.min(FILMS.length - 0.001, Math.max(0, ((p - FILMS_FROM) / (1 - FILMS_FROM)) * FILMS.length));
      setFilm(Math.floor(f));
      filmPan.set((f % 1) * 34);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [reduce, progress, filmPan]);

  const curtainL = useTransform(progress, [0.01, 0.17], ["0%", "-92%"]);
  const curtainR = useTransform(progress, [0.01, 0.17], ["0%", "92%"]);
  const curtainOut = useTransform(progress, [0.2, 0.32], [1, 0]);
  const heading = useTransform(progress, [0, 0.07], [1, 0]);
  const scale = useTransform(progress, [0.08, 0.32], [0.5, 1]);
  const screenY = useTransform(progress, [0.08, 0.32], ["-10%", "0%"]);
  const seatsY = useTransform(progress, [0.08, 0.32], ["0%", "240%"]);
  const seatsScale = useTransform(progress, [0.08, 0.32], [1, 2.1]);
  const pan = useTransform(filmPan, (v) => `translateY(-${v}%)`);

  if (reduce) return null;
  const item = FILMS[film];

  return (
    <section ref={sectionRef} className="relative h-[460svh]" aria-label={strings.nowShowing}>
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-black">
        {/* light from the screen, falling into the room */}
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_42%,rgba(229,9,20,0.34),transparent_75%)]" />

        <motion.div className="absolute inset-0 overflow-hidden bg-black shadow-[0_0_140px_rgba(255,235,215,0.28)]" style={{ scale, y: screenY }}>
          <AnimatePresence initial={false}>
            <motion.div
              key={item.id}
              className="absolute inset-0 overflow-hidden"
              initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
              animate={{ clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 0.8, ease: EASE } }}
              exit={{ scale: 1.08, transition: { duration: 0.8, ease: EASE } }}
            >
              {phone && item.preview.mobile ? (
                near && (
                  <motion.picture className="block" style={{ transform: pan }}>
                    <source type="image/avif" srcSet={item.preview.mobile.replace(/\.webp$/, ".avif")} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.preview.mobile} alt="" className="block h-auto w-full" />
                  </motion.picture>
                )
              ) : (
                <>
                  <Picture src={item.preview.poster} alt="" variant="banner" className="absolute inset-0 h-full w-full object-cover object-top" />
                  <PreviewVideo preview={item.preview} active={near} />
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        <motion.div
          aria-hidden
          className="cinema-seats"
          style={{ y: seatsY, scale: seatsScale }}
        />

        <motion.div aria-hidden className="cinema-curtain left-0" style={{ x: curtainL, opacity: curtainOut }} />
        <motion.div aria-hidden className="cinema-curtain right-0" style={{ x: curtainR, opacity: curtainOut }} />
        <motion.h2
          className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 text-center font-display text-[clamp(4rem,15vw,15rem)] uppercase leading-[0.85] text-white [text-shadow:0_6px_40px_rgba(0,0,0,0.6)]"
          style={{ opacity: heading }}
        >
          {strings.nowShowing}
        </motion.h2>

        {/* the film's billing */}
        <AnimatePresence mode="wait">
          {inside && (
            <motion.div
              key={item.id}
              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/75 to-transparent px-4 pb-10 pt-40 md:px-[clamp(1rem,4vw,3.75rem)] md:pb-14"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.35 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <h3 className="overflow-hidden font-display text-[clamp(3.4rem,12vw,12rem)] uppercase leading-[0.86] text-white">
                <motion.span
                  className="block pt-[0.06em]"
                  initial={{ y: "100%" }}
                  animate={{ y: 0, transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] } }}
                >
                  {item.title}
                </motion.span>
              </h3>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {item.links.demo && (
                  <a
                    href={item.links.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded bg-white px-6 py-2.5 font-semibold text-black transition hover:bg-white/80"
                  >
                    {strings.watch.visit}
                    <ExternalIcon width={15} height={15} />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => openItem(item.id)}
                  className="flex items-center gap-2 rounded bg-[rgba(109,109,110,0.75)] px-6 py-2.5 font-semibold text-white transition hover:bg-[rgba(109,109,110,0.55)]"
                >
                  <InfoIcon width={20} height={20} />
                  {strings.episodes}
                </button>
                <Link href="/watch" className="px-2 py-2.5 font-semibold text-white underline decoration-white/40 decoration-2 underline-offset-[6px] hover:decoration-white">
                  {strings.playTrailers}
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => scrollToId(nextId)}
          className="absolute right-4 top-20 z-10 rounded bg-black/60 px-4 py-2 text-sm font-semibold text-white transition hover:bg-black md:right-[clamp(1rem,4vw,3.75rem)]"
        >
          {strings.skip}
        </button>
      </div>
    </section>
  );
}
