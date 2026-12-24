"use client";

import { useEffect } from "react";
import { usePersona } from "@/context/PersonaContext";
import type { Locale } from "@/data/i18n";

/**
 * Pages that exist in one language (the /fr pages, the English service pages)
 * set the UI language to match, so cards, the modal and the nav agree with the
 * page text, and mark <html lang> for assistive tech and translation prompts.
 */
export default function LocaleSync({ locale }: { locale: Locale }) {
  const { setLocale } = usePersona();
  useEffect(() => {
    // Always, even when it looks unchanged: on a fresh load this runs before the
    // provider reads the saved language, which would otherwise win.
    // Only on arrival; the visitor can still switch afterwards.
    setLocale(locale);
  }, [locale, setLocale]);
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.lang;
    root.lang = locale;
    return () => {
      root.lang = prev || "en";
    };
  }, [locale]);
  return null;
}
