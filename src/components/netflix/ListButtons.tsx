"use client";

import { useState } from "react";
import { usePersona } from "@/context/PersonaContext";
import { t } from "@/data/i18n";
import { useLikes, useMyList } from "@/lib/myList";
import type { CatalogItem } from "@/lib/types";
import { CheckIcon, PlusIcon, ThumbIcon } from "./icons";

/** My List and thumbs-up, for the hover card ("sm") and the open title ("md"). */
export default function ListButtons({ item, size = "sm" }: { item: CatalogItem; size?: "sm" | "md" }) {
  const { locale } = usePersona();
  const strings = t(locale);
  const list = useMyList();
  const likes = useLikes();
  const [burst, setBurst] = useState(0);
  const listed = list.has(item.id);
  const liked = likes.has(item.id);
  const icon = size === "sm" ? 15 : 18;
  const base = `relative flex items-center justify-center rounded-full transition active:scale-90 ${
    size === "sm" ? "h-8 w-8 border" : "h-10 w-10 border-2"
  }`;
  const off = "border-white/50 text-white/85 hover:border-white hover:text-white";
  const on = "border-white bg-white text-black";

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          list.toggle(item.id);
        }}
        className={`${base} ${listed ? on : off}`}
        aria-label={`${strings.myList}: ${item.title}`}
        aria-pressed={listed}
        title={listed ? strings.removeFromList : strings.addToList}
      >
        {listed ? <CheckIcon width={icon} height={icon} /> : <PlusIcon width={icon} height={icon} />}
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (!liked) setBurst((b) => b + 1);
          likes.toggle(item.id);
        }}
        className={`${base} ${liked ? on : off}`}
        aria-label={`${strings.like}: ${item.title}`}
        aria-pressed={liked}
        title={strings.like}
      >
        <ThumbIcon width={icon} height={icon} />
        {burst > 0 && liked && (
          <span key={burst} aria-hidden className="like-burst">
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} style={{ rotate: `${i * 45}deg` }} />
            ))}
          </span>
        )}
      </button>
    </>
  );
}
