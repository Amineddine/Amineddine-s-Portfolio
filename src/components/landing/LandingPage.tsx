import Link from "next/link";
import { catalogById } from "@/data/catalog";
import type { LandingContent } from "@/data/landing";
import { FR_TITLE_IDS } from "@/data/landing";
import { TITLE_SEO } from "@/data/seo";
import type { CatalogItem } from "@/lib/types";
import ContactFooter from "@/components/netflix/ContactFooter";
import ContentRow from "@/components/netflix/ContentRow";
import DetailModal from "@/components/netflix/DetailModal";
import NetflixNav from "@/components/netflix/NetflixNav";
import { Picture } from "@/components/netflix/PlaceholderArt";
import { PlayIcon } from "@/components/netflix/icons";
import LocaleSync from "./LocaleSync";

// A search landing page in the streaming identity: a billboard-style hero over a
// captured client poster, rows of real titles (cards open the usual detail
// view), what the service includes, how it runs, and the work as plain links.
// Server-rendered, so every word here is in the HTML.
export default function LandingPage({ content }: { content: LandingContent }) {
  const fr = content.locale === "fr";
  const backdrop = catalogById[content.backdropId];
  const anchor = content.primaryCta.href.replace(/^#/, "");
  const rows = content.rows.map((row) => ({
    ...row,
    items: row.ids.map((id) => catalogById[id]).filter((i): i is CatalogItem => Boolean(i)),
  }));
  const work = [...new Map(rows.flatMap((r) => r.items).map((i) => [i.id, i])).values()];
  const titleHref = (id: string) => (fr && FR_TITLE_IDS.includes(id) ? `/fr/title/${id}` : `/title/${id}`);

  return (
    <div lang={content.locale} className="min-h-screen bg-[var(--nf-bg)]">
      <LocaleSync locale={content.locale} />
      <NetflixNav />

      <header className="relative flex min-h-[min(80svh,780px)] flex-col justify-end overflow-hidden">
        <div className="absolute inset-0 bg-[var(--az-ink)]" aria-hidden>
          {backdrop?.image && (
            <Picture
              src={backdrop.image}
              alt=""
              variant="banner"
              priority
              className="h-full w-full scale-110 object-cover object-top opacity-55 blur-[6px] saturate-[1.15]"
            />
          )}
          {/* the poster is someone else's page: blurred + dimmed so its own text never competes */}
          <div className="absolute inset-0 bg-black/45" />
          <div className="art-grain pointer-events-none absolute inset-0 opacity-25" />
        </div>
        <div className="billboard-fade-left absolute inset-0" aria-hidden />
        <div className="billboard-fade-bottom absolute inset-0" aria-hidden />

        <div className="relative px-4 pb-16 pt-[calc(var(--nav-h)+3rem)] md:px-[clamp(1rem,4vw,3.75rem)] md:pb-24">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-white/85 sm:text-sm">
            <span className="font-display text-lg tracking-normal text-nf-red" aria-hidden>
              AZ
            </span>
            {content.eyebrow}
          </p>
          <h1 className="mt-3 max-w-[15ch] font-display text-[clamp(2.7rem,7.5vw,6rem)] uppercase leading-[0.9] text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.5)]">
            {content.h1}
          </h1>
          <p className="mt-5 max-w-[62ch] text-base leading-relaxed text-white/85 md:text-[1.075rem]">
            {content.intro}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={content.primaryCta.href}
              className="flex items-center gap-2 rounded bg-white px-6 py-2.5 font-semibold text-black transition hover:bg-white/80"
            >
              <PlayIcon width={20} height={20} />
              {content.primaryCta.label}
            </a>
            <a
              href={content.secondaryCta.href}
              className="flex items-center rounded bg-[rgba(109,109,110,0.7)] px-6 py-2.5 font-semibold text-white transition hover:bg-[rgba(109,109,110,0.45)]"
            >
              {content.secondaryCta.label}
            </a>
          </div>
        </div>
      </header>

      <main className="relative z-10 -mt-10">
        {rows.map((row, i) => (
          <ContentRow key={row.title} id={i === 0 ? anchor : `row-${i}`} title={row.title} items={row.items} />
        ))}

        <section
          aria-labelledby="features-heading"
          className="px-4 pb-6 pt-12 md:px-[clamp(1rem,4vw,3.75rem)]"
        >
          <h2 id="features-heading" className="font-display text-4xl uppercase text-white md:text-5xl">
            {content.featuresHeading}
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {content.features.map((f) => {
              const body = (
                <>
                  <h3 className="text-lg font-semibold text-white">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">{f.text}</p>
                </>
              );
              return (
                <li key={f.title} className="min-w-0">
                  {f.href ? (
                    <Link
                      href={f.href}
                      className="block h-full rounded-md border border-white/10 bg-nf-card p-5 transition hover:border-white/30 hover:bg-nf-card-hover"
                    >
                      {body}
                      <span className="mt-3 inline-block text-sm font-semibold text-white" aria-hidden>
                        →
                      </span>
                    </Link>
                  ) : (
                    <div className="h-full rounded-md border border-white/10 bg-nf-card p-5">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        {content.steps && (
          <section aria-labelledby="steps-heading" className="px-4 py-10 md:px-[clamp(1rem,4vw,3.75rem)]">
            <h2 id="steps-heading" className="font-display text-4xl uppercase text-white md:text-5xl">
              {content.stepsHeading}
            </h2>
            <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {content.steps.map((step, i) => (
                <li key={step.title} className="flex min-w-0 gap-4">
                  <span aria-hidden className="font-display text-6xl leading-none text-white/25">
                    {i + 1}
                  </span>
                  <div className="min-w-0 pt-1">
                    <h3 className="font-semibold text-white">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-white/70">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section aria-labelledby="work-list-heading" className="px-4 py-10 md:px-[clamp(1rem,4vw,3.75rem)]">
          <h2 id="work-list-heading" className="font-display text-4xl uppercase text-white md:text-5xl">
            {fr ? "Les projets en bref" : "The work, in short"}
          </h2>
          <ul className="mt-6 grid gap-x-10 gap-y-4 md:grid-cols-2">
            {work.map((item) => {
              const seo = TITLE_SEO[item.id];
              const line = fr ? (seo?.fr?.description ?? seo?.description) : seo?.description;
              return (
                <li key={item.id} className="min-w-0 border-t border-white/10 pt-4">
                  <Link href={titleHref(item.id)} className="font-semibold text-white underline-offset-4 hover:underline">
                    {item.title}
                  </Link>
                  {line && <p className="mt-1 text-sm leading-relaxed text-white/65">{line}</p>}
                </li>
              );
            })}
          </ul>
        </section>

        <nav aria-label={fr ? "Pages liées" : "Related pages"} className="px-4 pb-6 md:px-[clamp(1rem,4vw,3.75rem)]">
          <ul className="flex flex-wrap gap-2">
            {content.crossLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  hrefLang={(link.href.startsWith("/fr") ? "fr" : "en") === content.locale ? undefined : link.href.startsWith("/fr") ? "fr" : "en"}
                  className="inline-block rounded-full border border-white/20 px-4 py-1.5 text-sm text-white/80 transition hover:border-white hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>

      <ContactFooter />
      <DetailModal />
    </div>
  );
}
