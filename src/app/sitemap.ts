import type { MetadataRoute } from "next";
import { titlePageItems } from "@/data/catalog";
import { ALL_LANDINGS } from "@/data/landing";
import { FR_TITLE_IDS } from "@/data/fr-titles";
import { PERSONAS } from "@/lib/types";
import { SITE_URL, abs } from "@/lib/seo";
import { getPosts } from "@/lib/blog";

// Emitted at /sitemap.xml: home (EN + FR), the three persona routes, the
// service landing pages (EN + FR), one title page per project (+ the French
// ones for Moroccan client work) with its captured poster as an image entry,
// the blog and its posts. Language pairs carry hreflang alternates.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const posts = getPosts();
  const pair = (en: string, fr: string) => ({
    languages: { en: abs(en), fr: abs(fr), "x-default": abs(en) },
  });

  const titleEntries = titlePageItems.flatMap((item) => {
    const changed = item.preview?.capturedAt
      ? new Date(`${item.preview.capturedAt}T00:00:00Z`)
      : item.releasedAt
        ? new Date(`${item.releasedAt}-01T00:00:00Z`)
        : lastModified;
    const images = [
      ...(item.image ? [abs(item.image)] : []),
      ...(item.deliverables?.map((d) => abs(d.image)) ?? []),
    ].filter((src, i, all) => all.indexOf(src) === i);
    const hasFr = FR_TITLE_IDS.includes(item.id);
    const en = `/title/${item.id}`;
    const fr = `/fr/title/${item.id}`;
    const base = {
      lastModified: changed,
      changeFrequency: "yearly" as const,
      priority: item.releasedAt ? 0.7 : 0.6,
      images,
      ...(hasFr ? { alternates: pair(en, fr) } : {}),
    };
    return [
      { url: abs(en), ...base },
      ...(hasFr ? [{ url: abs(fr), ...base, priority: 0.6 }] : []),
    ];
  });

  return [
    {
      url: `${SITE_URL}/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
      alternates: pair("/", "/fr"),
    },
    ...ALL_LANDINGS.map((page) => {
      const en = page.locale === "en" ? page.path : page.alternate.path;
      const fr = page.locale === "fr" ? page.path : page.alternate.path;
      return {
        url: abs(page.path),
        lastModified,
        changeFrequency: "monthly" as const,
        priority: page.key === "fr-home" ? 0.9 : 0.85,
        alternates: pair(en, fr),
      };
    }),
    ...PERSONAS.map((persona) => ({
      url: `${SITE_URL}/browse/${persona}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    {
      url: `${SITE_URL}/watch`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    },
    ...titleEntries,
    {
      url: `${SITE_URL}/blog`,
      lastModified: posts[0] ? new Date(`${posts[0].updated ?? posts[0].date}T00:00:00Z`) : lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(`${post.updated ?? post.date}T00:00:00Z`),
      changeFrequency: "yearly" as const,
      priority: 0.7,
      images: [abs(post.ogImage)],
    })),
  ];
}
