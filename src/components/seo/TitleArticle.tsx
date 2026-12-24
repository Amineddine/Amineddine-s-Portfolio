import Link from "next/link";
import { itemCopy } from "@/data/i18n";
import { FR_TITLE_IDS } from "@/data/fr-titles";
import { relatedTo } from "@/data/catalog";
import { PERSONAS, type CatalogItem, type Persona } from "@/lib/types";
import { PERSON } from "@/lib/seo";
import type { Post } from "@/lib/blog";

// The crawlable body of a /title page (EN) or /fr/title page (FR): the project
// told in all three narrations, its facts, the live link, related titles and
// the matching service page. Visually the page is the browse UI with the
// title's detail view open, so this layer is sr-only.
const AUDIENCE: Record<"en" | "fr", Record<Persona, string>> = {
  en: { recruiter: "For recruiters", developer: "For developers", curious: "For the curious" },
  fr: { recruiter: "Pour les recruteurs", developer: "Pour les développeurs", curious: "Pour les curieux" },
};

const HOSPITALITY = new Set(["riad-jabador", "palais-andara", "tawada-desert-camp", "the-seven-saints", "gogestion"]);
const TRAVEL = new Set([
  "kite-fun-morocco",
  "idol-trans",
  "morocco-travel-4x4",
  "moroccan-mirage",
  "morocco-transit",
  "izil-morocco",
  "visitare-il-marocco",
]);

function servicePage(id: string, locale: "en" | "fr") {
  if (HOSPITALITY.has(id))
    return locale === "fr"
      ? { href: "/fr/creation-site-web-riad-hotel", label: "Création de site web pour riad et hôtel" }
      : { href: "/websites-for-riads-and-hotels", label: "Websites for riads, hotels & desert camps" };
  if (TRAVEL.has(id))
    return locale === "fr"
      ? { href: "/fr/site-web-agence-de-voyage", label: "Site web pour agence de voyage et tour-opérateur" }
      : { href: "/websites-for-tour-operators", label: "Websites for tour operators & travel agencies" };
  return undefined;
}

export default function TitleArticle({
  item,
  locale,
  article,
}: {
  item: CatalogItem;
  locale: "en" | "fr";
  article?: Post;
}) {
  const fr = locale === "fr";
  const live = item.links.demo ?? item.links.github;
  const service = servicePage(item.id, locale);
  const related = relatedTo(item).filter((r) => r.type === "project");
  const titleHref = (id: string) => (fr && FR_TITLE_IDS.includes(id) ? `/fr/title/${id}` : `/title/${id}`);

  return (
    <article className="sr-only" lang={locale} aria-label={`${item.title} — ${fr ? "détails du projet" : "project details"}`}>
      <h1>
        {item.title} — {fr ? "réalisé par" : "by"} {PERSON.name}
      </h1>
      <p>
        {item.year}
        {item.maturity ? ` · ${item.maturity}` : ""}
        {item.role ? ` · ${item.role}` : ""}
      </p>
      <p>
        {fr ? "Thèmes" : "Tags"}: {item.tags.join(", ")}.
      </p>
      {item.stack && (
        <p>
          {fr ? "Technologies" : "Stack"}: {item.stack.join(", ")}.
        </p>
      )}

      {PERSONAS.map((p) => (
        <section key={p}>
          <h2>{AUDIENCE[locale][p]}</h2>
          <p>{itemCopy(item, p, locale).blurb}</p>
          {!fr && item.episodes && (
            <ol>
              {item.episodes.map((ep) => (
                <li key={ep.title}>
                  <strong>{ep.title}.</strong> {ep.synopsis[p]}
                </li>
              ))}
            </ol>
          )}
        </section>
      ))}

      {item.deliverables && (
        <section>
          <h2>{fr ? "Livrables" : "Deliverables"}</h2>
          <ul>
            {item.deliverables.map((d) => (
              <li key={d.href}>
                <a href={d.href} target="_blank" rel="noopener noreferrer">
                  {d.label}
                </a>
                {fr ? "" : ` — ${d.note}`}
              </li>
            ))}
          </ul>
        </section>
      )}

      {item.maturity === "Private build" ? (
        <p>
          {fr
            ? "Projet privé, accessible sur connexion : pas de lien public. Démonstration sur demande à "
            : "This is a private, login-gated build, so there is no public link. Ask for a walkthrough at "}
          <a href={`mailto:${PERSON.email}`}>{PERSON.email}</a>.
        </p>
      ) : (
        live &&
        !item.deliverables && (
          <p>
            <a href={live} target="_blank" rel="noopener noreferrer">
              {fr ? `Voir le site ${item.title}` : `Visit ${item.title}`}
            </a>
          </p>
        )
      )}

      {service && (
        <p>
          {fr ? "Un projet similaire ? " : "Planning something similar? "}
          <Link href={service.href}>{service.label}</Link>
        </p>
      )}

      {related.length > 0 && (
        <section>
          <h2>{fr ? "Projets similaires" : "Related projects"}</h2>
          <ul>
            {related.map((r) => (
              <li key={r.id}>
                <Link href={titleHref(r.id)}>{r.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {article && (
        <p>
          {fr ? "Lire l'article : " : "Read the article: "}
          <Link href={`/blog/${article.slug}`}>{article.title}</Link>
        </p>
      )}

      {fr ? (
        <p>
          Plus de réalisations : <Link href="/fr">développeur web à Marrakech</Link>,{" "}
          <Link href="/browse/recruiter">portfolio complet</Link>.
        </p>
      ) : (
        <p>
          More work by {PERSON.name}: <Link href="/browse/recruiter">recruiter view</Link>,{" "}
          <Link href="/browse/developer">developer view</Link>,{" "}
          <Link href="/browse/curious">plain-language view</Link>.
        </p>
      )}
    </article>
  );
}
