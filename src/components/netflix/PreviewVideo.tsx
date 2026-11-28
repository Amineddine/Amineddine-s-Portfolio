"use client";

import { useEffect, useState } from "react";
import type { Preview } from "@/lib/types";

/**
 * Whether this visitor gets moving previews at all: not under
 * prefers-reduced-motion, not with Save-Data on. Everyone else sees the poster.
 */
export function usePreviewMotion(): boolean {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = Boolean(
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData,
    );
    const update = () => setAllowed(!reduce.matches && !saveData);
    update();
    reduce.addEventListener("change", update);
    return () => reduce.removeEventListener("change", update);
  }, []);
  return allowed;
}

/**
 * The scroll-through trailer for a captured site, laid over its poster (which
 * stays underneath, so there is never a layout shift or an empty frame). Nothing
 * is fetched until `active` turns on — hover, keyboard focus, or an open title —
 * and the video fades in only once it is actually playing.
 */
export default function PreviewVideo({
  preview,
  active,
  className = "",
}: {
  preview: Preview;
  active: boolean;
  className?: string;
}) {
  const allowed = usePreviewMotion();
  if (!allowed || !active) return null;
  return <Trailer preview={preview} className={className} />;
}

function Trailer({ preview, className }: { preview: Preview; className: string }) {
  const [playing, setPlaying] = useState(false);
  // a decode error after a <source> is picked does not fall through to the
  // next one, so step down by hand: WebM → MP4 → poster only
  const [format, setFormat] = useState<"webm" | "mp4" | "none">("webm");
  if (format === "none") return null;
  return (
    <video
      key={format}
      onError={() => setFormat((f) => (f === "webm" ? "mp4" : "none"))}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
        playing ? "opacity-100" : "opacity-0"
      } ${className}`}
      autoPlay
      muted
      loop
      playsInline
      disablePictureInPicture
      preload="auto"
      aria-hidden
      tabIndex={-1}
      onPlaying={() => setPlaying(true)}
    >
      {format === "webm" && <source src={preview.webm} type='video/webm; codecs="vp9"' />}
      <source
        src={preview.mp4}
        type='video/mp4; codecs="avc1.640028"'
        onError={(e) => {
          // the last source failing means nothing can play
          if (format === "mp4" || !e.currentTarget.previousElementSibling) setFormat("none");
        }}
      />
    </video>
  );
}
