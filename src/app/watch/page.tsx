import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/seo/JsonLd";
import WatchPlayer from "@/components/watch/WatchPlayer";
import { trailerItems } from "@/data/trailers";
import { OG_IMAGE, abs, graph, personSchema, trailerListSchema, videoSchema, websiteSchema } from "@/lib/seo";

const TITLE = "Watch: Website Trailers by Amineddine Znin, Morocco";
const DESCRIPTION = `${trailerItems.length} client websites in motion, played back to back: riads, desert camps, tour operators and a kitesurf school in Morocco. Recorded from the live sites.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/watch" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/watch",
    type: "website",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "AZ — Amineddine Znin · Now Showing" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};

export default function WatchPage() {
  return (
    <main>
      <JsonLd
        data={graph([
          personSchema(),
          websiteSchema(),
          {
            "@type": "CollectionPage",
            "@id": `${abs("/watch")}#webpage`,
            url: abs("/watch"),
            name: TITLE,
            description: DESCRIPTION,
            inLanguage: "en",
            isPartOf: { "@id": `${abs("/")}#website` },
            author: { "@id": `${abs("/")}#person` },
            mainEntity: { "@id": `${abs("/watch")}#trailers` },
          },
          trailerListSchema(trailerItems),
          ...trailerItems.map((item) => videoSchema(item)!),
        ])}
      />
      {/* the same list in plain HTML, for crawlers and screen readers */}
      <section className="sr-only">
        <h1>Website trailers by Amineddine Znin</h1>
        <p>{DESCRIPTION}</p>
        <ol>
          {trailerItems.map((item) => (
            <li key={item.id}>
              <h2>
                <Link href={`/title/${item.id}`}>{item.title}</Link>
              </h2>
              <p>{item.copy.recruiter.blurb}</p>
            </li>
          ))}
        </ol>
      </section>
      <WatchPlayer />
    </main>
  );
}
