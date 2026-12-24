"use client";

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePersona } from "@/context/PersonaContext";
import { titlePageItems } from "@/data/catalog";
import { t } from "@/data/i18n";
import { setOpenOrigin } from "@/lib/origin";
import type { CatalogItem } from "@/lib/types";
import { Picture } from "./PlaceholderArt";
import { ShuffleIcon } from "./icons";

// "Play Something": a wheel of posters spins up, slows down and stops on a
// title, which then opens. The pick is random, never the same one twice running.
const FACES = 12;
const STEP = 360 / FACES;
const SPIN_S = 3;

interface Spin {
  faces: CatalogItem[];
  stop: number;
}

const pool = titlePageItems.filter((item) => item.image);
let lastPick = "";

function deal(): Spin {
  const deck = [...pool];
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const faces = Array.from({ length: FACES }, (_, i) => deck[i % deck.length]);
  let stop = Math.floor(Math.random() * FACES);
  if (faces[stop].id === lastPick) stop = (stop + 1) % FACES;
  lastPick = faces[stop].id;
  return { faces, stop };
}

export default function PlaySomething() {
  const { openItem, locale } = usePersona();
  const strings = t(locale);
  const reduce = useReducedMotion();
  const [spin, setSpin] = useState<Spin | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const start = () => {
    const next = deal();
    if (reduce) openItem(next.faces[next.stop].id);
    else setSpin(next);
  };
  const close = useCallback(() => {
    setSpin(null);
    buttonRef.current?.focus();
  }, []);
  const land = useCallback(
    (item: CatalogItem) => {
      setSpin(null);
      openItem(item.id);
    },
    [openItem],
  );

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={start}
        className="flex h-8 items-center gap-2 rounded border border-white/40 px-2 text-sm font-semibold text-white transition hover:border-white sm:h-9 lg:px-3"
        aria-label={strings.playSomething}
      >
        <ShuffleIcon width={17} height={17} />
        <span className="hidden lg:inline">{strings.playSomething}</span>
      </button>
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>{spin && <Wheel key="wheel" spin={spin} onLand={land} onClose={close} />}</AnimatePresence>,
          document.body,
        )}
    </>
  );
}

function Wheel({
  spin,
  onLand,
  onClose,
}: {
  spin: Spin;
  onLand: (item: CatalogItem) => void;
  onClose: () => void;
}) {
  const { locale } = usePersona();
  const strings = t(locale);
  const turn = useMotionValue(0);
  const transform = useTransform(turn, (v) => `translateZ(calc(var(--r) * -1)) rotateY(${v}deg)`);
  const [landed, setLanded] = useState(false);
  const pick = spin.faces[spin.stop];
  const faceRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const controls = animate(turn, -(360 * 3 + spin.stop * STEP), {
      duration: SPIN_S,
      ease: [0.12, 0.7, 0.12, 1],
      onComplete: () => {
        setLanded(true);
        timer = setTimeout(() => {
          setOpenOrigin(faceRef.current);
          onLand(pick);
        }, 850);
      },
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.__lenis?.stop();
    window.addEventListener("keydown", onKey);
    return () => {
      controls.stop();
      if (timer) clearTimeout(timer);
      window.__lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [turn, spin, pick, onLand, onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={strings.playSomething}
      className="fixed inset-0 z-[96] flex flex-col items-center justify-center overflow-hidden bg-black/95"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      onClick={onClose}
    >
      <div className="wheel-stage">
        <motion.div className="wheel" style={{ transform }}>
          {spin.faces.map((item, i) => (
            <div
              key={i}
              ref={i === spin.stop ? faceRef : undefined}
              className="wheel-face"
              data-landed={landed ? (i === spin.stop ? "pick" : "rest") : undefined}
              style={{ transform: `rotateY(${i * STEP}deg) translateZ(var(--r))` }}
            >
              <Picture src={item.image!} alt="" variant="thumb" className="h-full w-full object-cover" />
            </div>
          ))}
        </motion.div>
      </div>
      <p
        aria-live="polite"
        className="mt-10 px-4 text-center font-display text-4xl uppercase text-white sm:text-6xl"
      >
        {landed ? pick.title : strings.finding}
      </p>
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        className="absolute right-5 top-5 px-3 py-2 text-sm text-white/75 transition hover:text-white"
      >
        {strings.cancel}
      </button>
    </motion.div>
  );
}
