import type { Preview } from "@/lib/types";
import raw from "./previews.json";

// Written by scripts/capture-previews.mjs (`npm run previews`) — do not edit the
// JSON by hand. Every path is content-hashed, so a re-capture gets new URLs and
// no cache can serve a stale poster or trailer.
export const PREVIEWS: Record<string, Preview> = raw;
