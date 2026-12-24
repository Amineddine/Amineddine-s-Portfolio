import type { CatalogItem, Preview } from "@/lib/types";
import { catalog, rows } from "./catalog";

export type TrailerItem = CatalogItem & { preview: Preview };

const webOrder = rows.find((row) => row.key === "web")?.itemIds ?? [];
const rank = (id: string) => (webOrder.includes(id) ? webOrder.indexOf(id) : webOrder.length);

/** Every title with a captured trailer: newest release first, then row order. */
export const trailerItems: TrailerItem[] = catalog
  .filter((item): item is TrailerItem => Boolean(item.preview))
  .sort(
    (a, b) => (b.releasedAt ?? "").localeCompare(a.releasedAt ?? "") || rank(a.id) - rank(b.id),
  );
