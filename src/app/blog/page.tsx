import type { Metadata } from "next";
import Link from "next/link";
import AzMark from "@/components/brand/AzMark";
import ContactFooter from "@/components/netflix/ContactFooter";
import NetflixNav from "@/components/netflix/NetflixNav";
import { Picture } from "@/components/netflix/PlaceholderArt";
import TitleTeaser from "@/components/netflix/TitleTeaser";
import JsonLd from "@/components/seo/JsonLd";
import { getPosts } from "@/lib/blog";
import { OG_IMAGE, PERSON, blogSchema, graph, personSchema, websiteSchema } from "@/lib/seo";
import { formatDate } from "./format";

const TITLE = `Blog — ${PERSON.name}`;
const DESCRIPTION =
  "Long-form write-ups on the work of Amineddine Znin: how it's built, what it measured, and what didn't work — AI-agent security, detection engineering and the web.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/blog" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/blog", type: "website", images: [{ url: OG_IMAGE }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};

// The first article is about this title; until it's out, the page shows it
// under "Coming Soon" instead of placeholder posts.
const UPCOMING = "mcphantom";

export default function BlogPage() {
  const posts = getPosts();

  return (
    <>
      <JsonLd data={graph([personSchema(), websiteSchema(), blogSchema(posts)])} />
      <NetflixNav />
      <main className="min-h-screen bg-[var(--nf-bg)]">
        <header className="relative overflow-hidden px-4 pb-8 pt-[calc(var(--nav-h)+3rem)] md:px-[clamp(1rem,4vw,3.75rem)] md:pb-10 md:pt-[calc(var(--nav-h)+4.5rem)]">
          <div
            aria-hidden
            className="absolute inset-0"
            style={{ background: "linear-gradient(180deg, rgba(58,6,8,0.55), var(--nf-bg) 85%)" }}
          />
          <div aria-hidden className="art-grain absolute inset-0 opacity-25" />
          <div className="relative max-w-[46rem]">
            <p className="mb-3 flex items-center gap-2 text-sm font-medium tracking-[0.18em] text-white/80">
              <AzMark className="text-[1.35rem]" title="" />
              <span className="uppercase">Portfolio · Blog</span>
            </p>
            <h1 className="font-display text-[2.5rem] leading-[0.96] text-white sm:text-[3.5rem] md:text-[4.5rem]">
              Behind the Builds
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#dcdcdc] sm:text-base md:text-lg">
              Long-form write-ups on the work: how it&apos;s built, what it measured, and what didn&apos;t
              work.
            </p>
          </div>
        </header>

        <div className="px-4 pb-16 md:px-[clamp(1rem,4vw,3.75rem)]">
          {posts.length > 0 ? (
            <section aria-labelledby="latest-heading">
              <h2
                id="latest-heading"
                className="mb-4 text-base font-semibold tracking-tight text-[#e5e5e5] sm:text-lg md:text-xl"
              >
                Latest
              </h2>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <li key={post.slug}>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="group block h-full overflow-hidden rounded-md bg-[#2a2a2a] transition hover:ring-2 hover:ring-white/30"
                    >
                      <div className="aspect-video w-full overflow-hidden">
                        <Picture
                          src={post.cover}
                          alt=""
                          variant="tile"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="p-4">
                        <p className="text-xs text-white/60">
                          <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} min
                          read
                        </p>
                        <h3 className="mt-1.5 text-lg font-semibold leading-snug text-white">{post.title}</h3>
                        {post.description && (
                          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/70">
                            {post.description}
                          </p>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <section aria-labelledby="coming-soon-heading" className="max-w-4xl">
              <h2
                id="coming-soon-heading"
                className="mb-4 text-base font-semibold tracking-tight text-[#e5e5e5] sm:text-lg md:text-xl"
              >
                Coming Soon
              </h2>
              <TitleTeaser
                id={UPCOMING}
                badge="Coming soon"
                note="The first article is on its way: the story behind MCPhantom."
              />
            </section>
          )}
        </div>
      </main>
      <ContactFooter />
    </>
  );
}
