import type { Metadata } from "next";
import HomeExperience from "@/components/netflix/HomeExperience";
import EntityContent from "@/components/seo/EntityContent";
import JsonLd from "@/components/seo/JsonLd";
import { catalog } from "@/data/catalog";
import {
  OG_IMAGE,
  graph,
  languageAlternates,
  personSchema,
  professionalServiceSchema,
  profilePageSchema,
  projectSchema,
  websiteSchema,
  workListSchema,
} from "@/lib/seo";

const projects = catalog.filter((item) => item.type === "project");

const TITLE = "Amineddine Znin — Web Developer in Marrakech, Morocco";
const DESCRIPTION =
  "Websites, AI automation and security for businesses that want to look better, sell more and run smoother. Freelance developer in Marrakech, working worldwide.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/", languages: languageAlternates("/", "/fr") },
  openGraph: {
    title: "Amineddine Znin — Now Streaming",
    description: DESCRIPTION,
    url: "/",
    type: "website",
    locale: "en_US",
    alternateLocale: ["fr_FR"],
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "AZ — Amineddine Znin · Web, Security and AI Automation · Now Showing" }],
  },
};

// Server component. Renders the crawlable content layer + JSON-LD into the raw
// HTML, then mounts the interactive (client) entry experience on top of it.
export default function HomePage() {
  return (
    <>
      <JsonLd
        data={graph([
          personSchema(),
          professionalServiceSchema(),
          websiteSchema(),
          profilePageSchema("/"),
          workListSchema(projects),
          ...projects.map(projectSchema),
        ])}
      />
      <EntityContent />
      <HomeExperience />
    </>
  );
}
