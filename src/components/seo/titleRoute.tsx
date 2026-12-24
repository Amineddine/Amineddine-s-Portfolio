import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { catalogById } from "@/data/catalog";
import { FR_TITLE_IDS } from "@/data/fr-titles";
import { TITLE_SEO } from "@/data/seo";
import { getPosts } from "@/lib/blog";
import type { CatalogItem } from "@/lib/types";
import Browse from "@/components/netflix/Browse";
import LocaleSync from "@/components/landing/LocaleSync";
import JsonLd from "@/components/seo/JsonLd";
import TitleArticle from "@/components/seo/TitleArticle";
import {
  OG_IMAGE,
  PERSON,
  graph,
  languageAlternates,
  personSchema,
  projectSchema,
  titlePageSchema,
  videoSchema,
  websiteSchema,
} from "@/lib/seo";

// Shared by /title/[id] (EN) and /fr/title/[id] (FR).

export function lookupProject(id: string): CatalogItem | undefined {
  const item = catalogById[id];
  return item && item.type === "project" ? item : undefined;
}

function clip(text: string, max = 158): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

function seoFor(item: CatalogItem, locale: "en" | "fr") {
  const seo = TITLE_SEO[item.id];
  const kind =
    item.category === "cybersecurity" ? "security" : item.category === "ops" ? "AI & automation" : "web";
  const en = {
    title: seo?.title ?? `${item.title} — a ${kind} project by ${PERSON.name}`,
    description: seo?.description ?? clip(item.copy.recruiter.blurb),
  };
  return locale === "fr" && seo?.fr ? seo.fr : en;
}

/** Social card: the captured poster's card, else a hand-made og-<id>.jpg, else the site card. */
function ogFor(item: CatalogItem): string {
  if (item.preview?.og) return item.preview.og;
  const own = `/og-${item.id}.jpg`;
  return existsSync(join(process.cwd(), "public", own)) ? own : OG_IMAGE;
}

export function titleMetadata(item: CatalogItem, locale: "en" | "fr"): Metadata {
  const { title, description } = seoFor(item, locale);
  const path = `${locale === "fr" ? "/fr" : ""}/title/${item.id}`;
  const hasFr = FR_TITLE_IDS.includes(item.id);
  const image = ogFor(item);
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: path,
      ...(hasFr ? { languages: languageAlternates(`/title/${item.id}`, `/fr/title/${item.id}`) } : {}),
    },
    openGraph: {
      title,
      description,
      url: path,
      type: "article",
      locale: locale === "fr" ? "fr_FR" : "en_US",
      images: [{ url: image, width: 1200, height: 630, alt: item.title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export function TitleRoute({ item, locale }: { item: CatalogItem; locale: "en" | "fr" }) {
  const article = getPosts().find((post) => post.project === item.id);
  const { title } = seoFor(item, locale);
  return (
    <>
      <JsonLd
        data={graph([
          personSchema(),
          websiteSchema(),
          titlePageSchema(item, { locale, name: title }),
          projectSchema(item),
          ...(item.preview ? [videoSchema(item)!] : []),
        ])}
      />
      {locale === "fr" && <LocaleSync locale="fr" />}
      <TitleArticle item={item} locale={locale} article={article} />
      <Browse initialItemId={item.id} />
    </>
  );
}
