// ───────────────────────────────────────────────────────────────────────────
// SEO / GEO helpers — the single source of truth for the canonical site URL,
// the "entity" facts about Amineddine, and every schema.org JSON-LD node.
//
// GEO (Generative Engine Optimization) note: AI answer engines read raw HTML
// and strongly favour clear, machine-readable entity data. These builders emit
// a linked @graph (Person ↔ WebSite ↔ ProfilePage ↔ ItemList ↔ CreativeWork)
// so engines can disambiguate "Amineddine Znin" as one entity and cite the
// work. Every project has a stable @id anchored on its /title/[id] page.
// ───────────────────────────────────────────────────────────────────────────
import type { CatalogItem } from "@/lib/types";
import type { Post } from "@/lib/blog";

/** Canonical production origin, no trailing slash. Overridable per-environment. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://amineddine.online"
).replace(/\/+$/, "");

/** Stable entity facts, reused across metadata, JSON-LD and the crawlable copy. */
export const PERSON = {
  name: "Amineddine Znin",
  jobTitle: "Software Developer & Cybersecurity Builder",
  email: "amineeddine006@gmail.com",
  github: "https://github.com/Amineddine",
  linkedin: "https://www.linkedin.com/in/amineddine-znin-z999",
  country: "Morocco",
  countryCode: "MA",
  city: "Marrakech",
  region: "Marrakech-Safi",
  telephone: "+212766171159",
} as const;

/** Postal address as far as it is public: the city, not a street. */
const ADDRESS = {
  "@type": "PostalAddress",
  addressLocality: "Marrakech",
  addressRegion: "Marrakech-Safi",
  addressCountry: "MA",
} as const;

/** Third-person entity description — the quotable summary for AI engines. */
export const PERSON_DESCRIPTION =
  "Amineddine Znin is a software developer, freelancer and cybersecurity builder based in Marrakech, Morocco, available for work globally. He helps businesses win customers with production websites and creative web experiences built with Next.js, React and TypeScript, and security & detection-engineering tooling with Python, MITRE ATT&CK and Sigma. He also builds AI-automation systems for businesses.";

/** Topics the entity is knowledgeable about (drives Person.knowsAbout). */
export const KNOWS_ABOUT = [
  "Web development",
  "Front-end development",
  "Full-stack development",
  "Next.js",
  "React",
  "TypeScript",
  "Node.js",
  "Python",
  "FastAPI",
  "Cybersecurity",
  "Detection engineering",
  "MITRE ATT&CK",
  "Sigma rules",
  "SOC tooling",
  "Security automation",
  "Anomaly detection",
  "Machine learning for security",
  "AI automation",
  "Telegram bots",
  "Vision language models",
  "Claude API",
  "Model Context Protocol",
];

/** Social preview image (1200×630 JPG — AVIF/WebP aren't reliably unfurled). */
export const OG_IMAGE = "/og-image.jpg";

/** Resolve a site-relative path (or pass through an absolute URL) to absolute. */
export function abs(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

/** Wrap nodes in a single linked JSON-LD graph. */
export function graph(nodes: object[]) {
  return { "@context": "https://schema.org", "@graph": nodes };
}

export function personSchema() {
  return {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: PERSON.name,
    url: `${SITE_URL}/`,
    image: abs(OG_IMAGE),
    jobTitle: PERSON.jobTitle,
    description: PERSON_DESCRIPTION,
    knowsAbout: KNOWS_ABOUT,
    email: `mailto:${PERSON.email}`,
    address: ADDRESS,
    homeLocation: { "@type": "City", name: PERSON.city },
    nationality: { "@type": "Country", name: PERSON.country },
    knowsLanguage: ["en", "fr"],
    sameAs: [PERSON.github, PERSON.linkedin],
  };
}

/** The services on offer — each with the page that describes it. */
export const SERVICES = [
  { name: "Website design & development for businesses", url: "/websites-for-businesses" },
  {
    name: "Website design & development for riads, hotels and desert camps",
    url: "/websites-for-riads-and-hotels",
  },
  {
    name: "Websites for tour operators, travel agencies and transfer companies",
    url: "/websites-for-tour-operators",
  },
  { name: "Next.js, React & TypeScript web development", url: "/browse/developer" },
  { name: "Cybersecurity & detection engineering (MITRE ATT&CK, Sigma)", url: "/browse/recruiter" },
  { name: "AI automation for businesses", url: "/title/automate" },
];

/**
 * The freelance practice as a local business: Marrakech, the services, how to
 * reach it. Linked to the Person as founder.
 */
export function professionalServiceSchema() {
  return {
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}/#business`,
    name: "Amineddine Znin — Web Development, Cybersecurity & AI Automation",
    alternateName: "Amineddine Znin",
    description:
      "Freelance web developer in Marrakech, Morocco: websites that help businesses win customers, plus AI automation and cybersecurity. Clients in film, education, hospitality, travel, sport and finance.",
    url: `${SITE_URL}/`,
    image: abs(OG_IMAGE),
    logo: abs("/favicons/android-chrome-512x512.png"),
    email: PERSON.email,
    telephone: PERSON.telephone,
    address: ADDRESS,
    areaServed: [
      { "@type": "City", name: "Marrakech" },
      { "@type": "Country", name: "Morocco" },
    ],
    knowsLanguage: ["en", "fr"],
    founder: { "@id": `${SITE_URL}/#person` },
    sameAs: [PERSON.github, PERSON.linkedin],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: SERVICES.map((svc) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: svc.name, url: abs(svc.url) },
      })),
    },
  };
}

/** One service page: a Service offered by the business, with its example work. */
export function serviceSchema(opts: {
  path: string;
  name: string;
  serviceType: string;
  description: string;
  locale: string;
  work: CatalogItem[];
}) {
  return {
    "@type": "Service",
    "@id": `${abs(opts.path)}#service`,
    name: opts.name,
    serviceType: opts.serviceType,
    description: opts.description,
    url: abs(opts.path),
    inLanguage: opts.locale,
    provider: { "@id": `${SITE_URL}/#business` },
    areaServed: [
      { "@type": "City", name: "Marrakech" },
      { "@type": "Country", name: "Morocco" },
    ],
    subjectOf: opts.work.map((item) => ({ "@id": projectId(item) })),
  };
}

/** A landing page (FR home or a service page). */
export function landingPageSchema(opts: {
  path: string;
  title: string;
  description: string;
  locale: string;
  about: string;
  image?: string;
}) {
  return {
    "@type": "WebPage",
    "@id": `${abs(opts.path)}#webpage`,
    url: abs(opts.path),
    name: opts.title,
    description: opts.description,
    inLanguage: opts.locale,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": opts.about },
    ...(opts.image ? { primaryImageOfPage: abs(opts.image) } : {}),
  };
}

/**
 * hreflang alternates for a page that exists in both languages, in the shape
 * Next's `alternates.languages` expects. x-default is the English page.
 */
export function languageAlternates(en: string, fr: string) {
  return { en, fr, "x-default": en };
}

export function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: "Amineddine Znin — Portfolio",
    description: PERSON_DESCRIPTION,
    inLanguage: ["en", "fr"],
    author: { "@id": `${SITE_URL}/#person` },
    publisher: { "@id": `${SITE_URL}/#person` },
    about: { "@id": `${SITE_URL}/#business` },
  };
}

export function profilePageSchema(path = "/") {
  return {
    "@type": "ProfilePage",
    "@id": `${SITE_URL}${path}#profilepage`,
    url: abs(path),
    name: `${PERSON.name} — ${PERSON.jobTitle}`,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#person` },
    mainEntity: { "@id": `${SITE_URL}/#person` },
    // Full ISO 8601 datetime (e.g. "2026-07-24T00:00:00.000Z"). This is a server
    // component rendered at build time, so the value reflects the last deploy.
    // A full timestamp is what Google's ProfilePage validator accepts without
    // complaint — a bare "YYYY-MM-DD" can be flagged as an invalid date/time value.
    dateModified: new Date().toISOString(),
  };
}

export function breadcrumbSchema(personaLabel: string, personaSlug: string) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: personaLabel,
        item: `${SITE_URL}/browse/${personaSlug}`,
      },
    ],
  };
}

/** Stable @id for a project node — anchored on its title page. */
export function projectId(item: CatalogItem): string {
  return `${SITE_URL}/title/${item.id}#work`;
}

/**
 * A single project → SoftwareApplication (security/ops tools) or CreativeWork
 * (web builds). The description is a self-contained sentence so an AI engine can
 * quote the fragment out of context and it still makes sense.
 */
export function projectSchema(item: CatalogItem) {
  const live = item.links.demo ?? item.links.github;
  const extra = item.deliverables?.map((d) => d.href) ?? [];
  const isSoftware =
    item.category === "cybersecurity" || item.category === "ops";
  // Prefer the real completion month; otherwise `item.year` when it's a real
  // 4-digit year ("Core"/"Principle" labels are skipped). Always a full ISO
  // 8601 date — Google rejects a bare "2025".
  const dateCreated = item.releasedAt
    ? `${item.releasedAt}-01`
    : /^\d{4}$/.test(item.year)
      ? `${item.year}-01-01`
      : undefined;
  const titleUrl = abs(`/title/${item.id}`);
  // a client website: the live site IS the work, published by the client
  const clientSite = !isSoftware && item.links.demo ? abs(item.links.demo) : undefined;
  const sameAs = [...new Set([...(live && !clientSite ? [abs(live)] : []), ...extra])].filter(
    (u) => u !== clientSite,
  );
  return {
    "@type": isSoftware ? "SoftwareApplication" : "CreativeWork",
    "@id": projectId(item),
    name: item.title,
    description: item.copy.recruiter.blurb,
    url: clientSite ?? titleUrl,
    mainEntityOfPage: titleUrl,
    ...(clientSite
      ? {
          genre: "Website",
          publisher: { "@type": "Organization", name: item.title, url: clientSite },
        }
      : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(item.image ? { image: abs(item.image), thumbnailUrl: abs(item.image) } : {}),
    ...(isSoftware
      ? {
          applicationCategory:
            item.category === "cybersecurity"
              ? "SecurityApplication"
              : "BusinessApplication",
          operatingSystem: "Cross-platform",
        }
      : {}),
    keywords: [...item.tags, ...(item.stack ?? [])].join(", "),
    ...(dateCreated ? { dateCreated } : {}),
    ...(item.maturity === "Private build"
      ? { isAccessibleForFree: false, conditionsOfAccess: "Private, login-gated build" }
      : {}),
    inLanguage: "en",
    author: { "@id": `${SITE_URL}/#person` },
    creator: { "@id": `${SITE_URL}/#person` },
  };
}

/** The whole body of work as one ordered list, linking each project node. */
export function workListSchema(items: CatalogItem[]) {
  return {
    "@type": "ItemList",
    "@id": `${SITE_URL}/#work`,
    name: `Projects by ${PERSON.name}`,
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: abs(`/title/${item.id}`),
      item: { "@id": projectId(item) },
    })),
  };
}

/** The captured trailer of a live client site, as a VideoObject. */
export function videoSchema(item: CatalogItem) {
  const p = item.preview;
  if (!p) return undefined;
  return {
    "@type": "VideoObject",
    "@id": `${SITE_URL}/title/${item.id}#trailer`,
    name: `${item.title} website trailer`,
    description: item.copy.recruiter.blurb,
    thumbnailUrl: abs(p.poster),
    uploadDate: `${p.capturedAt}T00:00:00Z`,
    duration: `PT${Math.round(p.duration)}S`,
    contentUrl: abs(p.mp4),
    encodingFormat: "video/mp4",
    about: { "@id": projectId(item) },
    creator: { "@id": `${SITE_URL}/#person` },
  };
}

/** /watch: every trailer in playing order. */
export function trailerListSchema(items: CatalogItem[]) {
  return {
    "@type": "ItemList",
    "@id": `${SITE_URL}/watch#trailers`,
    name: `Website trailers by ${PERSON.name}`,
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: { "@id": `${SITE_URL}/title/${item.id}#trailer` },
    })),
  };
}

/** A /title/[id] page: a WebPage whose main entity is the project. */
export function titlePageSchema(item: CatalogItem, opts: { locale?: "en" | "fr"; name?: string } = {}) {
  const locale = opts.locale ?? "en";
  const path = `${locale === "fr" ? "/fr" : ""}/title/${item.id}`;
  return {
    "@type": "WebPage",
    "@id": `${SITE_URL}${path}#webpage`,
    url: abs(path),
    name: opts.name ?? `${item.title} — ${PERSON.name}`,
    inLanguage: locale,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": projectId(item) },
    mainEntity: { "@id": projectId(item) },
    ...(item.preview ? { video: { "@id": `${SITE_URL}/title/${item.id}#trailer` } } : {}),
    ...(item.image ? { primaryImageOfPage: abs(item.image) } : {}),
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        locale === "fr"
          ? { "@type": "ListItem", position: 2, name: "Réalisations", item: `${SITE_URL}/fr` }
          : { "@type": "ListItem", position: 2, name: "Work", item: `${SITE_URL}/browse/developer` },
        { "@type": "ListItem", position: 3, name: item.title, item: abs(path) },
      ],
    },
  };
}

/** The /blog index: a Blog whose posts are BlogPosting nodes. */
export function blogSchema(posts: Post[]) {
  return {
    "@type": "Blog",
    "@id": `${SITE_URL}/blog#blog`,
    url: abs("/blog"),
    name: `${PERSON.name} — Blog`,
    inLanguage: "en",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    author: { "@id": `${SITE_URL}/#person` },
    blogPost: posts.map((post) => ({ "@id": `${abs(`/blog/${post.slug}`)}#article` })),
  };
}

/** One article. `about` links it to the catalog title it covers. */
export function blogPostingSchema(post: Post, project?: CatalogItem) {
  const url = abs(`/blog/${post.slug}`);
  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    url,
    mainEntityOfPage: post.canonical,
    headline: post.title,
    description: post.description,
    image: abs(post.ogImage),
    datePublished: `${post.date}T00:00:00Z`,
    dateModified: `${post.updated ?? post.date}T00:00:00Z`,
    keywords: post.tags.join(", "),
    inLanguage: "en",
    isPartOf: { "@id": `${SITE_URL}/blog#blog` },
    author: { "@id": `${SITE_URL}/#person` },
    publisher: { "@id": `${SITE_URL}/#person` },
    ...(project ? { about: { "@id": projectId(project) } } : {}),
  };
}
