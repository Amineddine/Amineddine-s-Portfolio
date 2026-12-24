import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { catalog } from "@/data/catalog";
import { personas } from "@/data/personas";
import { PERSONAS, isPersona } from "@/lib/types";
import Browse from "@/components/netflix/Browse";
import EntityContent from "@/components/seo/EntityContent";
import JsonLd from "@/components/seo/JsonLd";
import {
  OG_IMAGE,
  breadcrumbSchema,
  graph,
  personSchema,
  profilePageSchema,
  projectSchema,
  websiteSchema,
  workListSchema,
} from "@/lib/seo";

export function generateStaticParams() {
  return PERSONAS.map((persona) => ({ persona }));
}

// Unique, keyword-aware title + description per persona view, each canonicalized
// to its own route so the three narrations don't compete as duplicate content.
const META: Record<
  string,
  { title: string; description: string }
> = {
  recruiter: {
    title: "Hire Amineddine Znin — Web, Security & AI Engineer, Morocco",
    description:
      "Freelance software engineer in Marrakech, Morocco, available worldwide: production Next.js websites, cybersecurity and detection engineering, AI automation.",
  },
  developer: {
    title: "Next.js & TypeScript Developer in Morocco — Amineddine Znin",
    description:
      "The engineering cut: Next.js, React and TypeScript builds, Python back-ends, AI automation and detection engineering with MITRE ATT&CK and Sigma.",
  },
  curious: {
    title: "Get to Know Amineddine Znin — Developer in Marrakech",
    description:
      "The plain-language story: websites for a film company, a kitesurf school and more, a trading-prep Telegram bot and security tools that catch the weird stuff.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ persona: string }>;
}): Promise<Metadata> {
  const { persona } = await params;
  if (!isPersona(persona)) return {};
  const meta = META[persona];
  const path = `/browse/${persona}`;
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: { canonical: path },
    // page-level openGraph/twitter replace the layout's, images included
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: path,
      type: "profile",
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "AZ — Amineddine Znin · Now Showing" }],
    },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description, images: [OG_IMAGE] },
  };
}

export default async function BrowsePage({
  params,
}: {
  params: Promise<{ persona: string }>;
}) {
  const { persona } = await params;
  if (!isPersona(persona)) notFound();

  const def = personas[persona];
  const projects = catalog.filter((item) => item.type === "project");
  const structuredData = graph([
    personSchema(),
    websiteSchema(),
    profilePageSchema(`/browse/${persona}`),
    breadcrumbSchema(def.label, persona),
    workListSchema(projects),
    ...projects.map(projectSchema),
  ]);

  return (
    <>
      <JsonLd data={structuredData} />
      <EntityContent persona={persona} />
      <Browse persona={persona} />
    </>
  );
}
