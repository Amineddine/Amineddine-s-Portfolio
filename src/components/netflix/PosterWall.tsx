"use client";

import { useEffect, useRef, useState } from "react";
import { trailerItems } from "@/data/trailers";
import { titlePageItems } from "@/data/catalog";
import type { CatalogItem } from "@/lib/types";
import { Picture } from "./PlaceholderArt";
import PreviewVideo from "./PreviewVideo";

// The whole body of work as one tilted wall of posters, its columns sliding
// past each other. It leans with the pointer; `rush` sends it past the camera.
// With `live`, a few tiles play their real trailers.
const COLUMNS = 5;
const PER_COLUMN = 5;
const LIVE = new Set(["2-1", "3-2", "4-0"]);

const pool: CatalogItem[] = [
  ...trailerItems,
  ...titlePageItems.filter((item) => item.image && !item.preview),
];
const columns = Array.from({ length: COLUMNS }, (_, c) =>
  Array.from({ length: PER_COLUMN }, (_, r) => pool[(c * PER_COLUMN + r) % pool.length]),
);

export default function PosterWall({
  variant,
  moving = true,
  live = false,
  rush = false,
}: {
  variant: "hero" | "gate";
  moving?: boolean;
  live?: boolean;
  rush?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [settled, setSettled] = useState(false);

  // trailers wait until the page itself has loaded
  useEffect(() => {
    if (!live) return;
    let timer: ReturnType<typeof setTimeout>;
    const start = () => (timer = setTimeout(() => setSettled(true), 900));
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", start);
    };
  }, [live]);

  useEffect(() => {
    if (!moving || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const lean = (e: PointerEvent) => {
      ref.current?.style.setProperty("--mx", String(e.clientX / window.innerWidth - 0.5));
      ref.current?.style.setProperty("--my", String(e.clientY / window.innerHeight - 0.5));
    };
    window.addEventListener("pointermove", lean, { passive: true });
    return () => window.removeEventListener("pointermove", lean);
  }, [moving]);

  return (
    <div
      ref={ref}
      aria-hidden
      className={`wall wall-${variant}`}
      data-paused={!moving || undefined}
      data-rush={rush || undefined}
    >
      <div className="wall-plane">
        {columns.map((items, c) => (
          <div key={c} className="wall-column" style={{ animationDuration: `${46 + ((c * 17) % 28)}s` }}>
            {[0, 1].map((copy) =>
              items.map((item, r) => (
                <div key={`${copy}-${r}`} className="wall-tile">
                  <Picture src={item.image!} alt="" variant="thumb" priority={copy === 0 && r < 2} className="h-full w-full object-cover" />
                  {settled && copy === 0 && item.preview && LIVE.has(`${c}-${r}`) && (
                    <PreviewVideo preview={item.preview} active={moving} />
                  )}
                </div>
              )),
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
