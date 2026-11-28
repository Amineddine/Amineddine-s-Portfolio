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
  const { locale: current, setLocale } = usePersona();
  useEffect(() => {
    if (current !== locale) setLocale(locale);
    // only on arrival; the visitor can still switch afterwards
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);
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
