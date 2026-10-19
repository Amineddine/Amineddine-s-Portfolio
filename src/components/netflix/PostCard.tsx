"use client";

import Link from "next/link";
import { usePersona } from "@/context/PersonaContext";
import { t } from "@/data/i18n";
import type { PostSummary } from "@/lib/blog";
import { Picture } from "./PlaceholderArt";
import { CARD_W } from "./TitleCard";

/** A blog post on a browse row — same footprint as a TitleCard. */
export default function PostCard({ post }: { post: PostSummary }) {
  const { locale } = usePersona();
  const strings = t(locale);

  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group relative shrink-0 overflow-hidden rounded-md bg-nf-card outline-none"
      style={{ width: CARD_W }}
    >
      <div className="relative aspect-video w-full">
        <Picture
          src={post.cover}
          alt=""
          variant="thumb"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-2.5 md:p-3">
          <span className="rounded-sm bg-nf-red px-1.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-white">
            {strings.article}
          </span>
          <p className="mt-1.5 line-clamp-2 font-display text-lg leading-[0.95] text-white md:text-xl">
            {post.title}
          </p>
        </div>
      </div>
    </Link>
  );
}
