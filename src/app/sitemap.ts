import type { MetadataRoute } from "next";
import { titlePageItems } from "@/data/catalog";
import { PERSONAS } from "@/lib/types";
import { SITE_URL, abs } from "@/lib/seo";
import { getPosts } from "@/lib/blog";

// Emitted at /sitemap.xml. Home, the three persona routes, one crawlable
// title page per project (with its screenshot as an image entry), the blog
// and its posts.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const posts = getPosts();
  return [
    {
      url: `${SITE_URL}/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    ...PERSONAS.map((persona) => ({
      url: `${SITE_URL}/browse/${persona}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...titlePageItems.map((item) => ({
      url: `${SITE_URL}/title/${item.id}`,
      lastModified: item.releasedAt ? new Date(`${item.releasedAt}-01T00:00:00Z`) : lastModified,
      changeFrequency: "yearly" as const,
      priority: item.releasedAt ? 0.7 : 0.6,
      images: [
        ...(item.image ? [abs(item.image)] : []),
        ...(item.deliverables?.map((d) => abs(d.image)) ?? []),
      ].filter((src, i, all) => all.indexOf(src) === i),
    })),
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
