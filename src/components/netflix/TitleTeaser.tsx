"use client";

import Link from "next/link";
import { usePersona } from "@/context/PersonaContext";
import { getItem } from "@/data/catalog";
import { itemCopy, t } from "@/data/i18n";
import { Picture } from "./PlaceholderArt";
import { InfoIcon } from "./icons";

/**
 * A wide "More Like This" tile pointing at a title page, narrated in the
 * active persona's voice. Used by the blog ("From this title", "Coming Soon").
 */
export default function TitleTeaser({
  id,
  badge,
  note,
}: {
  id: string;
  /** small red label, e.g. "From this title" */
  badge: string;
  /** optional line above the blurb */
  note?: string;
}) {
  const { persona, locale } = usePersona();
  const item = getItem(id);
  if (!item) return null;
  const strings = t(locale);
  const copy = itemCopy(item, persona ?? "developer", locale);
  const art = item.heroArt ?? item.banner ?? item.image;

  return (
    <Link
      href={`/title/${item.id}`}
      className="group grid overflow-hidden rounded-md bg-[#2a2a2a] transition hover:ring-2 hover:ring-white/30 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
    >
      {/* on the art's own ink, so a taller column letterboxes invisibly */}
      <div className="flex aspect-video w-full items-center overflow-hidden bg-[var(--nf-bg-deep)] sm:aspect-auto sm:h-full">
        {art && (
          <Picture
            src={art}
            alt=""
            variant="tile"
            // contain: the backdrop diagram is too wide to survive a side crop
            className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]"
          />
        )}
      </div>
      <div className="p-4 md:p-6">
        <span className="rounded-sm bg-nf-red px-1.5 py-0.5 text-xs font-bold uppercase tracking-[0.12em] text-white">
          {badge}
        </span>
        <p className="mt-3 font-display text-3xl leading-none text-white md:text-4xl">{item.title}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="font-semibold text-[#46d369]">{strings.match(item.match)}</span>
          <span className="text-white/80">{item.year}</span>
          {item.maturity && (
            <span className="rounded border border-white/30 px-1.5 text-xs text-white/60">{item.maturity}</span>
          )}
        </div>
        {note && <p className="mt-3 text-sm font-semibold text-white">{note}</p>}
        <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-white/75">{copy.blurb}</p>
        <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white/85 transition group-hover:text-white">
          <InfoIcon width={16} height={16} />
          {strings.episodes} →
        </span>
      </div>
    </Link>
  );
}
