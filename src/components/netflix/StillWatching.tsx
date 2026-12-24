"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { usePersona } from "@/context/PersonaContext";
import { t } from "@/data/i18n";
import { EASE_OUT } from "@/lib/motion";

const IDLE_MS = 150_000;
const KEY = "nf-still-watching";
const WAKE = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"] as const;

/** "Are you still watching?", asked at most once a visit after 2.5 idle minutes. */
export default function StillWatching() {
  const { locale, activeItemId } = usePersona();
  const s = t(locale).still;
  const [open, setOpen] = useState(false);
  const continueRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open || activeItemId) return;
    try {
      if (sessionStorage.getItem(KEY)) return;
    } catch {
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        // another tab or another dialog is in front: ask later
        if (document.hidden || document.querySelector("[aria-modal='true']")) return arm();
        sessionStorage.setItem(KEY, "1");
        setOpen(true);
      }, IDLE_MS);
    };
    arm();
    WAKE.forEach((e) => window.addEventListener(e, arm, { passive: true, capture: true }));
    return () => {
      clearTimeout(timer);
      WAKE.forEach((e) => window.removeEventListener(e, arm, { capture: true }));
    };
  }, [open, activeItemId]);

  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    continueRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      before?.focus?.();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[94] flex items-center justify-center bg-black/85 px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="still-heading"
            className="w-full max-w-md text-center"
            initial={{ y: 24, scale: 0.97 }}
            animate={{ y: 0, scale: 1, transition: { duration: 0.4, ease: EASE_OUT } }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="still-heading" className="font-display text-5xl uppercase leading-none text-white">
              {s.heading}
            </h2>
            <p className="mt-4 text-[#d2d2d2]">{s.text}</p>
            <div className="mt-7 grid gap-2.5">
              <button
                ref={continueRef}
                type="button"
                onClick={() => setOpen(false)}
                className="rounded bg-white px-6 py-3 font-semibold text-black transition hover:bg-white/80"
              >
                {s.keep}
              </button>
              <a
                href="mailto:amineeddine006@gmail.com"
                onClick={() => setOpen(false)}
                className="rounded bg-[rgba(109,109,110,0.5)] px-6 py-3 font-semibold text-white transition hover:bg-[rgba(109,109,110,0.8)]"
              >
                {s.write}
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
