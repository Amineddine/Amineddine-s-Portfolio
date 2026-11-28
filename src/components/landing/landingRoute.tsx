import type { Metadata } from "next";
import { catalogById } from "@/data/catalog";
import type { LandingContent } from "@/data/landing";
import type { CatalogItem } from "@/lib/types";
import JsonLd from "@/components/seo/JsonLd";
import {
  OG_IMAGE,
  graph,
  landingPageSchema,
  languageAlternates,
  personSchema,
  professionalServiceSchema,
  projectSchema,
  serviceSchema,
  websiteSchema,
  abs,
} from "@/lib/seo";
import LandingPage from "./LandingPage";

function pair(content: LandingContent) {
  const en = content.locale === "en" ? content.path : content.alternate.path;
  const fr = content.locale === "fr" ? content.path : content.alternate.path;
  return languageAlternates(en, fr);
}

function ogImage(content: LandingContent) {
  return catalogById[content.backdropId]?.preview?.og ?? OG_IMAGE;
}

export function landingMetadata(content: LandingContent): Metadata {
  const image = ogImage(content);
  const fr = content.locale === "fr";
  return {
    title: { absolute: content.metaTitle },
    description: content.metaDescription,
    alternates: { canonical: content.path, languages: pair(content) },
    openGraph: {
      title: content.metaTitle,
      description: content.metaDescription,
      url: content.path,
      type: "website",
      locale: fr ? "fr_FR" : "en_US",
      alternateLocale: fr ? ["en_US"] : ["fr_FR"],
      images: [{ url: image, width: 1200, height: 630, alt: content.h1 }],
    },
    twitter: {
      card: "summary_large_image",
      title: content.metaTitle,
      description: content.metaDescription,
      images: [image],
    },
  };
}

export function LandingRoute({ content }: { content: LandingContent }) {
  const work = [
    ...new Map(
      content.rows
        .flatMap((row) => row.ids)
        .map((id) => catalogById[id])
        .filter((item): item is CatalogItem => Boolean(item))
        .map((item) => [item.id, item]),
    ).values(),
  ];
  const projects = work.filter((item) => item.type === "project");
  const about = content.service ? `${abs(content.path)}#service` : `${abs("/")}#business`;
  return (
    <>
      <JsonLd
        data={graph([
          personSchema(),
          professionalServiceSchema(),
          websiteSchema(),
          landingPageSchema({
            path: content.path,
            title: content.metaTitle,
            description: content.metaDescription,
            locale: content.locale,
            about,
            image: catalogById[content.backdropId]?.image,
          }),
          ...(content.service
            ? [
                serviceSchema({
                  path: content.path,
                  name: content.service.name,
                  serviceType: content.service.serviceType,
                  description: content.metaDescription,
                  locale: content.locale,
                  work: projects,
                }),
              ]
            : []),
          ...projects.map(projectSchema),
        ])}
      />
      <LandingPage content={content} />
    </>
  );
}
