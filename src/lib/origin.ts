// Where the next title should open from. A card records its rectangle on click;
// the detail view reads it once, so it can grow out of that card.
let origin: { rect: DOMRect; at: number } | null = null;

export function setOpenOrigin(el: Element | null) {
  origin = el ? { rect: el.getBoundingClientRect(), at: performance.now() } : null;
}

const MODAL_MAX = 900;

/** Starting transform for the detail view, or a small rise when there's no card. */
export function openingTransform(): { x: number; y: number; scale: number; opacity: number } {
  const fallback = { x: 0, y: 40, scale: 0.98, opacity: 0 };
  if (!origin || performance.now() - origin.at > 600) return fallback;
  const { rect } = origin;
  const width = Math.min(MODAL_MAX, window.innerWidth);
  const top = window.innerWidth >= 768 ? 40 : 0;
  return {
    x: rect.left + rect.width / 2 - window.innerWidth / 2,
    y: rect.top - top,
    scale: rect.width / width,
    opacity: 0.4,
  };
}
