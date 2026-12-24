"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { itemCopy, t, type Locale } from "@/data/i18n";
import { MEDIA } from "@/data/media";
import { CV_PATH } from "@/data/personas";
import { trailerItems } from "@/data/trailers";
import { whatsappUrl } from "@/lib/contact";
import type { CatalogItem, Persona } from "@/lib/types";
import { Picture } from "./PlaceholderArt";
import { CloseIcon, ExternalIcon, GithubIcon, PauseIcon, PlayIcon } from "./icons";

// "Why you should hire me": a 13-second film in five shots, then the proof for
// each one. The words sit over the picture (so they follow the language and stay
// sharp), and every reason below is a chapter: press it and its shot plays.
// Shot lengths come from scripts/art/film.mjs.
const CUTS = [0, 2.8, 5, 7.8, 10];
const COLORS = ["#3b82f6", "#e50914", "#eab308", "#a855f7"];

interface Reason {
  figure: string;
  title: string;
  text: string;
  link: { label: string } & ({ open: string } | { href: string });
}
const COPY: Record<Locale, { heading: string; lines: string[]; reasons: Reason[]; whatsapp: string; message: string; cv: string; play: string; pause: string; chapter: string }> = {
  en: {
    heading: "Why you should hire me",
    lines: ["I build it.", "I protect it.", "I automate it.", "I polish it.", "Hire one person."],
    reasons: [
      { figure: "15+", title: "I build it", text: "Production websites and apps shipped, each one handled from the first conversation to launch.", link: { label: "See the newest one", open: "kite-fun-morocco" } },
      { figure: "446", title: "I protect it", text: "Automated tests behind MCPhantom, my open-source gateway that stops AI agents leaking secrets.", link: { label: "Open MCPhantom", open: "mcphantom" } },
      { figure: "2 min", title: "I automate it", text: "That's what a hotel's monthly income report takes now. It used to be 15 days of typing.", link: { label: "See the automation work", open: "automate" } },
      { figure: String(trailerItems.length), title: "I polish it", text: "Site trailers you can watch right now. Judge the finish for yourself.", link: { label: "Play the trailers", href: "/watch" } },
    ],
    whatsapp: "Message me on WhatsApp",
    message: "Hi Amineddine! I just saw your portfolio and I'd like to talk about working together.",
    cv: "Download CV",
    play: "Play the film",
    pause: "Pause the film",
    chapter: "Play this shot",
  },
  fr: {
    heading: "Pourquoi me recruter",
    lines: ["Je construis.", "Je protège.", "J'automatise.", "Je peaufine.", "Une seule personne."],
    reasons: [
      { figure: "15+", title: "Je construis", text: "Sites et applications livrés en production, chacun suivi du premier échange au lancement.", link: { label: "Voir le plus récent", open: "kite-fun-morocco" } },
      { figure: "446", title: "Je protège", text: "Tests automatisés derrière MCPhantom, ma passerelle open source qui empêche les agents IA de divulguer des secrets.", link: { label: "Ouvrir MCPhantom", open: "mcphantom" } },
      { figure: "2 min", title: "J'automatise", text: "C'est le temps que prend désormais le rapport mensuel d'un hôtel. Avant : 15 jours de saisie.", link: { label: "Voir l'automatisation", open: "automate" } },
      { figure: String(trailerItems.length), title: "Je peaufine", text: "Bandes-annonces de sites à regarder tout de suite. Jugez les finitions vous-même.", link: { label: "Lancer les bandes-annonces", href: "/watch" } },
    ],
    whatsapp: "Écrivez-moi sur WhatsApp",
    message: "Bonjour Amineddine ! Je viens de voir votre portfolio et j'aimerais parler d'une collaboration.",
    cv: "Télécharger le CV",
    play: "Lire le film",
    pause: "Mettre le film en pause",
    chapter: "Lire ce plan",
  },
};

export default function HireWindow({
  item,
  persona,
  locale,
  onClose,
  onOpenOther,
}: {
  item: CatalogItem;
  persona: Persona;
  locale: Locale;
  onClose: () => void;
  onOpenOther: (id: string) => void;
}) {
  const copy = COPY[locale];
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLUListElement>(null);
  const [shot, setShot] = useState(0);
  const [playing, setPlaying] = useState(false);

  // follow the film frame by frame: which shot, and how far through it
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const follow = () => {
      const now = videoRef.current?.currentTime ?? 0;
      const i = Math.max(0, CUTS.findLastIndex((c) => now >= c - 0.02));
      setShot(i);
      barRef.current?.style.setProperty("--k", String(Math.min(1, (now - CUTS[i]) / ((CUTS[i + 1] ?? 13) - CUTS[i]))));
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) void v.play().catch(() => {});
    else v.pause();
  };
  const jump = (i: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = CUTS[i] + 0.03;
    setShot(i);
    void v.play().catch(() => {});
    v.scrollIntoView({ block: "center", behavior: "smooth" });
  };
  const line = reduce ? 4 : shot;

  return (
    <>
      <div className="relative aspect-[5/4] w-full overflow-hidden bg-black sm:aspect-[2/1]">
        <Picture src={item.banner!} alt="" variant="banner" priority className="absolute inset-0 h-full w-full object-cover object-[72%_50%]" />
        {!reduce && (
          <video
            ref={videoRef}
            src={MEDIA.hireFilm}
            className="absolute inset-0 h-full w-full object-cover object-[72%_50%]"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden
            tabIndex={-1}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
        )}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#181818] to-transparent" />
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={line}
            aria-hidden
            className="absolute left-5 top-5 max-w-[4.6em] font-display text-[clamp(3.2rem,15vw,7.6rem)] uppercase leading-[0.84] text-white [text-shadow:0_4px_30px_rgba(0,0,0,0.45)] sm:left-10 sm:top-10 sm:text-[clamp(4.5rem,13vw,7.6rem)]"
            initial={reduce ? false : { clipPath: "inset(0 100% 0 0)", x: -18 }}
            animate={{ clipPath: "inset(0 -10% -10% 0)", x: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ opacity: 0, transition: { duration: 0 } }}
          >
            {copy.lines[line]}
          </motion.p>
        </AnimatePresence>
        {!reduce && (
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? copy.pause : copy.play}
            className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/50 bg-black/40 text-white transition hover:border-white"
          >
            {playing ? <PauseIcon width={16} height={16} /> : <PlayIcon width={16} height={16} />}
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#181818]/80 text-white transition hover:bg-[#181818]"
        >
          <CloseIcon width={18} height={18} />
        </button>
      </div>

      <div className="px-5 pb-8 pt-4 md:px-10">
        <h2 id="title-modal-heading" className="font-display text-[clamp(2.4rem,7vw,4rem)] uppercase leading-[0.9] text-white">
          {copy.heading}
        </h2>
        <p className="mt-3 max-w-[64ch] text-[15px] leading-relaxed text-[#d2d2d2] md:text-base">
          {itemCopy(item, persona, locale).blurb}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href={whatsappUrl(copy.message)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded bg-[#25d366] px-6 py-2.5 font-semibold text-black transition hover:bg-[#4be083]"
          >
            {copy.whatsapp}
          </a>
          <a
            href={CV_PATH}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded bg-white px-6 py-2.5 font-semibold text-black transition hover:bg-white/80"
          >
            {copy.cv}
          </a>
        </div>

        <ul ref={barRef} className="mt-9">
          {copy.reasons.map((r, i) => {
            const on = !reduce && shot === i;
            return (
              <li
                key={r.title}
                className="relative grid grid-cols-[6.2rem_1fr] items-center gap-x-4 border-t border-white/15 py-5 sm:grid-cols-[12rem_1fr] sm:gap-x-8"
                style={{ "--c": COLORS[i] } as CSSProperties}
              >
                {on && <span aria-hidden className="absolute -top-px left-0 h-[3px] w-full origin-left bg-[var(--c)]" style={{ transform: "scaleX(var(--k, 0))" }} />}
                <span
                  className={`font-display text-[clamp(3.2rem,11vw,6.2rem)] leading-[0.85] transition-colors duration-300 ${on ? "text-[var(--c)]" : "text-white"}`}
                >
                  {r.figure}
                </span>
                <div className="min-w-0">
                  <h3 className="text-xl font-semibold text-white">
                    {reduce ? (
                      r.title
                    ) : (
                      <button type="button" onClick={() => jump(i)} className="group inline-flex items-center gap-2 text-left">
                        {r.title}
                        <PlayIcon width={14} height={14} className="opacity-60 transition group-hover:opacity-100" />
                        <span className="sr-only">{copy.chapter}</span>
                      </button>
                    )}
                  </h3>
                  <p className="mt-1 max-w-[56ch] text-sm leading-relaxed text-white/75">{r.text}</p>
                  {"open" in r.link ? (
                    <button
                      type="button"
                      onClick={() => "open" in r.link && onOpenOther(r.link.open)}
                      className="mt-2 text-sm font-semibold text-white underline decoration-white/40 decoration-2 underline-offset-4 hover:decoration-white"
                    >
                      {r.link.label}
                    </button>
                  ) : (
                    <Link
                      href={r.link.href}
                      className="mt-2 inline-block text-sm font-semibold text-white underline decoration-white/40 decoration-2 underline-offset-4 hover:decoration-white"
                    >
                      {r.link.label}
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 pt-5 text-sm text-white/85">
          <span className="font-semibold text-[#46d369]">{t(locale).match(item.match)}</span>
          <a href={item.links.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-white hover:underline">
            LinkedIn <ExternalIcon width={12} height={12} />
          </a>
          <a href={item.links.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-white hover:underline">
            <GithubIcon width={15} height={15} /> GitHub
          </a>
          <a href={item.links.email} className="hover:text-white hover:underline">
            {locale === "fr" ? "E-mail" : "Email"}
          </a>
        </div>
      </div>
    </>
  );
}
