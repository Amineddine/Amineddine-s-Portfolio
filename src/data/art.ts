import raw from "./art.json";

// Written by scripts/build-art.mjs: 3D card art for every title that isn't a
// client site. `card` has the title set on it, `art` doesn't.
export const ART: Record<string, { art: string; card: string }> = raw;
