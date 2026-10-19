// ───────────────────────────────────────────────────────────────────────────
// The blog: Markdown files in /content/blog, read at build time.
//
//   content/blog/<slug>.md
//   ---
//   title: "…"
//   description: "…"            # meta description + card copy
//   date: 2026-10-22            # publish date (YYYY-MM-DD)
//   updated: 2026-10-23         # optional
//   tags: [mcp, security]
//   project: mcphantom          # optional catalog id — links post ↔ title
//   cover: /spot-mcphantom.webp # optional; defaults to the project's art
//   og_image: /og-mcphantom.jpg # optional; defaults to the project's og card
//   canonical: https://…        # optional; defaults to this site's URL
//   draft: true                 # optional; drafts only render in `next dev`
//   ---
//
// Files starting with "_" (like _template.md) are ignored.
// dev.to's frontmatter names are accepted as aliases (`published: false`,
// `canonical_url`, `cover_image`), so one file can be pasted into both places.
// Server-only: uses the filesystem.
// ───────────────────────────────────────────────────────────────────────────
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { Marked } from "marked";
import { catalogById } from "@/data/catalog";
import { OG_IMAGE, SITE_URL } from "@/lib/seo";

const DIR = path.join(process.cwd(), "content", "blog");
const PUBLIC = path.join(process.cwd(), "public");

/** What the client needs to show a post anywhere on the site. */
export interface PostSummary {
  slug: string;
  title: string;
  description: string;
  /** YYYY-MM-DD */
  date: string;
  updated?: string;
  tags: string[];
  /** catalog id of the title this post is about */
  project?: string;
  cover: string;
  readingMinutes: number;
}

export interface Post extends PostSummary {
  html: string;
  ogImage: string;
  /** absolute canonical URL */
  canonical: string;
}

type Front = Record<string, string | string[] | boolean>;

function unquote(v: string): string {
  const t = v.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1);
  }
  return t;
}

/** Minimal YAML subset: `key: value`, `key: [a, b]`, `- item` lists, booleans. */
function parseFrontmatter(raw: string): { front: Front; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!m) return { front: {}, body: raw };
  const front: Front = {};
  let listKey: string | null = null;
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const item = /^\s*-\s+(.*)$/.exec(line);
    if (item && listKey) {
      (front[listKey] as string[]).push(unquote(item[1]));
      continue;
    }
    const kv = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (!kv) continue;
    const [, key, value] = kv;
    listKey = null;
    if (value === "") {
      front[key] = [];
      listKey = key;
    } else if (value.startsWith("[") && value.endsWith("]")) {
      front[key] = value
        .slice(1, -1)
        .split(",")
        .map(unquote)
        .filter(Boolean);
    } else if (value === "true" || value === "false") {
      front[key] = value === "true";
    } else {
      front[key] = unquote(value);
    }
  }
  return { front, body: m[2] };
}

const str = (v: Front[string] | undefined): string | undefined =>
  typeof v === "string" && v ? v : undefined;

const list = (v: Front[string] | undefined): string[] =>
  Array.isArray(v) ? v : typeof v === "string" ? v.split(",").map((s) => s.trim()).filter(Boolean) : [];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// headings get ids so sections can be linked to
const marked = new Marked({
  gfm: true,
  renderer: {
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      return `<h${depth} id="${slugify(text)}">${text}</h${depth}>\n`;
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const external = /^https?:\/\//.test(href) && !href.startsWith(SITE_URL);
      const t = title ? ` title="${title}"` : "";
      const ext = external ? ' target="_blank" rel="noopener noreferrer"' : "";
      return `<a href="${href}"${t}${ext}>${text}</a>`;
    },
  },
});

function publicFile(src: string | undefined): string | undefined {
  if (!src) return undefined;
  if (/^https?:\/\//.test(src)) return src;
  return existsSync(path.join(PUBLIC, src)) ? src : undefined;
}

function load(file: string): Post | null {
  const slug = file.replace(/\.md$/, "");
  const { front, body } = parseFrontmatter(readFileSync(path.join(DIR, file), "utf8"));

  const draft = front.draft === true || front.published === false;
  if (draft && process.env.NODE_ENV === "production") return null;

  const title = str(front.title);
  const date = str(front.date);
  if (!title || !date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`content/blog/${file}: frontmatter needs a title and a YYYY-MM-DD date`);
  }

  const projectId = str(front.project);
  const project = projectId ? catalogById[projectId] : undefined;
  if (projectId && !project) throw new Error(`content/blog/${file}: unknown project "${projectId}"`);

  const words = body.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length;

  return {
    slug,
    title,
    description: str(front.description) ?? "",
    date,
    updated: str(front.updated),
    tags: list(front.tags),
    project: project?.id,
    cover:
      publicFile(str(front.cover) ?? str(front.cover_image)) ??
      project?.heroArt ??
      project?.banner ??
      OG_IMAGE,
    readingMinutes: Math.max(1, Math.round(words / 220)),
    html: marked.parse(body, { async: false }),
    ogImage:
      publicFile(str(front.og_image)) ??
      (project ? publicFile(`/og-${project.id}.jpg`) : undefined) ??
      OG_IMAGE,
    canonical: str(front.canonical) ?? str(front.canonical_url) ?? `${SITE_URL}/blog/${slug}`,
  };
}

let cache: Post[] | null = null;

/** Published posts, newest first. */
export function getPosts(): Post[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const files = existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith(".md") && !f.startsWith("_")) : [];
  cache = files
    .map(load)
    .filter((p): p is Post => p !== null)
    .sort((a, b) => b.date.localeCompare(a.date));
  return cache;
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((p) => p.slug === slug);
}

export function summarize(post: Post): PostSummary {
  const { slug, title, description, date, updated, tags, project, cover, readingMinutes } = post;
  return { slug, title, description, date, updated, tags, project, cover, readingMinutes };
}

export function getPostSummaries(): PostSummary[] {
  return getPosts().map(summarize);
}
