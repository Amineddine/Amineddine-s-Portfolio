import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ContactFooter from "@/components/netflix/ContactFooter";
import NetflixNav from "@/components/netflix/NetflixNav";
import { Picture } from "@/components/netflix/PlaceholderArt";
import TitleTeaser from "@/components/netflix/TitleTeaser";
import JsonLd from "@/components/seo/JsonLd";
import { catalogById } from "@/data/catalog";
import { getPost, getPosts } from "@/lib/blog";
import { PERSON, SITE_URL, abs, blogPostingSchema, graph, personSchema, websiteSchema } from "@/lib/seo";
import { formatDate } from "../format";

// One static page per published post. The canonical is this page unless the
// post's frontmatter says otherwise — dev.to cross-posts point back here.
export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const title = `${post.title} — ${PERSON.name}`;
  const path = `/blog/${post.slug}`;
  return {
    title,
    description: post.description,
    keywords: post.tags,
    authors: [{ name: PERSON.name, url: SITE_URL }],
    alternates: { canonical: post.canonical },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: path,
      siteName: `${PERSON.name} — Portfolio`,
      publishedTime: `${post.date}T00:00:00Z`,
      modifiedTime: `${post.updated ?? post.date}T00:00:00Z`,
      authors: [SITE_URL],
      tags: post.tags,
      images: [{ url: post.ogImage, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [post.ogImage],
    },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const project = post.project ? catalogById[post.project] : undefined;

  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Blog", item: abs("/blog") },
      { "@type": "ListItem", position: 3, name: post.title, item: abs(`/blog/${post.slug}`) },
    ],
  };

  return (
    <>
      <JsonLd data={graph([personSchema(), websiteSchema(), blogPostingSchema(post, project), breadcrumb])} />
      <NetflixNav />
      <main className="min-h-screen bg-[var(--nf-bg)]">
        <article>
          {/* hero: the billboard treatment — cover art, left + bottom fades, grain */}
          <header className="relative flex min-h-[max(56svh,440px)] w-full flex-col">
            <div className="absolute inset-0 overflow-hidden bg-[var(--az-ink)]">
              <Picture
                src={post.cover}
                alt=""
                variant="banner"
                priority
                className="kenburns h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-black/20" />
              <div aria-hidden className="art-grain pointer-events-none absolute inset-0 opacity-25" />
            </div>
            <div className="billboard-fade-left absolute inset-0" />
            <div className="billboard-fade-bottom absolute inset-0" />

            <div className="relative flex flex-1 items-end px-4 pb-8 pt-[calc(var(--nav-h)+2rem)] md:px-[clamp(1rem,4vw,3.75rem)] md:pb-12">
              <div className="max-w-[46rem]">
                <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em]">
                  <span className="rounded-sm bg-nf-red px-1.5 py-0.5 text-white">Article</span>
                  {project && <span className="text-white/80">{project.title}</span>}
                </div>
                <h1 className="font-display text-[2.5rem] leading-[0.96] text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.95)] sm:text-[3.5rem] md:text-[4.5rem]">
                  {post.title}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <time dateTime={post.date} className="text-white/80">
                    {formatDate(post.date)}
                  </time>
                  <span className="text-white/80">{post.readingMinutes} min read</span>
                  {post.tags.map((tag) => (
                    <span key={tag} className="rounded border border-white/30 px-1 text-xs text-white/70">
                      {tag}
                    </span>
                  ))}
                </div>
                {post.description && (
                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#dcdcdc] drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)] sm:text-base md:text-lg">
                    {post.description}
                  </p>
                )}
              </div>
            </div>
          </header>

          <div className="px-4 pb-6 pt-4 md:px-[clamp(1rem,4vw,3.75rem)]">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,46rem)_minmax(0,1fr)] lg:gap-16">
              <div className="article-body" dangerouslySetInnerHTML={{ __html: post.html }} />

              {/* the detail modal's meta column, kept in view while reading */}
              <aside className="hidden lg:block">
                <div className="sticky top-[calc(var(--nav-h)+2rem)] space-y-3 text-sm">
                  <MetaLine label="Published" value={formatDate(post.date)} />
                  {post.updated && <MetaLine label="Updated" value={formatDate(post.updated)} />}
                  <MetaLine label="Reading time" value={`${post.readingMinutes} min`} />
                  {post.tags.length > 0 && <MetaLine label="Tags" value={post.tags.join(", ")} />}
                  <MetaLine label="By" value={PERSON.name} />
                  {project && <MetaLine label="Title" value={project.title} />}
                </div>
              </aside>
            </div>

            {project && (
              <section aria-labelledby="from-title-heading" className="mt-14 max-w-4xl">
                <h2
                  id="from-title-heading"
                  className="mb-4 text-base font-semibold tracking-tight text-[#e5e5e5] sm:text-lg md:text-xl"
                >
                  From this title
                </h2>
                <TitleTeaser id={project.id} badge="From this title" />
              </section>
            )}
          </div>
        </article>
      </main>
      <ContactFooter />
    </>
  );
}

function MetaLine({ label, value }: { label: string; value: string }) {
  return (
    <p className="leading-relaxed">
      <span className="text-white/55">{label}: </span>
      <span className="text-white/85">{value}</span>
    </p>
  );
}
