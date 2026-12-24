import type { Locale } from "./i18n";

// Landing pages for search intent: the French homepage and one page per service
// (riads & hotels, tour operators), each in EN and FR with hreflang pairs. Same
// streaming identity as the rest of the site — a backdrop hero, then rows of
// real titles that open the usual detail view.
export type LandingKey = "fr-home" | "business" | "hospitality" | "travel";

export interface LandingFeature {
  title: string;
  text: string;
  href?: string;
}

export interface LandingContent {
  key: LandingKey;
  locale: Locale;
  path: string;
  /** the same page in the other language (hreflang pair) */
  alternate: { locale: Locale; path: string };
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  h1: string;
  intro: string;
  /** title whose captured poster backs the hero */
  backdropId: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  featuresHeading: string;
  features: LandingFeature[];
  rows: { title: string; ids: string[] }[];
  stepsHeading?: string;
  steps?: { title: string; text: string }[];
  crossLinks: { label: string; href: string }[];
  /** schema.org Service for the service pages */
  service?: { name: string; serviceType: string };
}

const MAIL = "mailto:amineeddine006@gmail.com";
const BUSINESS_IDS = [
  "mahal-productions",
  "kite-fun-morocco",
  "weframe-media",
  "groupe-scolaire-badry",
  "moroccan-mirage",
  "riad-jabador",
  "idol-trans",
];
const HOSPITALITY_IDS = ["riad-jabador", "palais-andara", "tawada-desert-camp", "the-seven-saints", "gogestion"];
const TRAVEL_IDS = [
  "kite-fun-morocco",
  "idol-trans",
  "morocco-travel-4x4",
  "moroccan-mirage",
  "morocco-transit",
  "izil-morocco",
  "visitare-il-marocco",
];

export const LANDINGS: Record<`${LandingKey}:${Locale}`, LandingContent | undefined> = {
  "fr-home:en": undefined,
  "fr-home:fr": {
    key: "fr-home",
    locale: "fr",
    path: "/fr",
    alternate: { locale: "en", path: "/" },
    metaTitle: "Développeur web à Marrakech — Création de sites web au Maroc",
    metaDescription:
      "Amineddine Znin, développeur web freelance à Marrakech : des sites qui aident les entreprises de tous secteurs à gagner des clients, en Next.js.",
    eyebrow: "Développeur web freelance · Marrakech",
    h1: "Développeur web à Marrakech",
    intro:
      "Je crée des sites web rapides et soignés pour les entreprises de tous secteurs : cinéma, éducation, sport, finance, hôtellerie, voyage et services. Côté technique, Next.js, React et TypeScript ; côté clients, des sites qui donnent envie de réserver et qu'on trouve sur Google. Je développe aussi des outils de cybersécurité et d'automatisation IA.",
    backdropId: "moroccan-mirage",
    primaryCta: { label: "Voir les réalisations", href: "#realisations" },
    secondaryCta: { label: "Demander un devis", href: `${MAIL}?subject=Projet%20de%20site%20web` },
    featuresHeading: "Ce que je fais",
    features: [
      {
        title: "Sites pour entreprises",
        text: "Un site à la hauteur de votre travail, dans tous les secteurs, qui transforme les visiteurs en clients.",
        href: "/fr/creation-site-web-entreprise",
      },
      {
        title: "Sites pour riads, hôtels et camps",
        text: "Réservation directe, site bilingue ou trilingue, galeries et expériences : des sites qui vendent le séjour, rapides sur mobile.",
        href: "/fr/creation-site-web-riad-hotel",
      },
      {
        title: "Sites pour agences de voyage et transport",
        text: "Catalogues de circuits, cartes d'itinéraires, planificateurs de voyage et devis WhatsApp, dans la langue de vos voyageurs.",
        href: "/fr/site-web-agence-de-voyage",
      },
      {
        title: "Développement Next.js sur mesure",
        text: "Sites et applications en Next.js, React et TypeScript pour studios, écoles et entreprises, du design au déploiement.",
        href: "/browse/developer",
      },
      {
        title: "Cybersécurité et automatisation IA",
        text: "Outils de détection (MITRE ATT&CK, Sigma), passerelle de sécurité pour agents IA et automatisations pour les entreprises.",
        href: "/browse/recruiter",
      },
    ],
    rows: [
      { title: "Riads, hôtels et camps", ids: HOSPITALITY_IDS },
      { title: "Agences de voyage et transport", ids: TRAVEL_IDS },
      { title: "Studios, écoles et entreprises", ids: ["mahal-productions", "weframe-media", "groupe-scolaire-badry", "automate"] },
      { title: "Sécurité et IA", ids: ["mcphantom", "sigmapack-builder", "mnq-trading-assistant", "attck-tagger"] },
    ],
    crossLinks: [
      { label: "Le portfolio en mode streaming", href: "/" },
      { label: "Création de site web pour riad et hôtel", href: "/fr/creation-site-web-riad-hotel" },
      { label: "Site web pour agence de voyage", href: "/fr/site-web-agence-de-voyage" },
      { label: "English", href: "/" },
    ],
  },

  "business:en": {
    key: "business",
    locale: "en",
    path: "/websites-for-businesses",
    alternate: { locale: "fr", path: "/fr/creation-site-web-entreprise" },
    metaTitle: "Websites for Businesses That Want More — Amineddine Znin",
    metaDescription:
      "Websites, AI automation and security for businesses in any field. Designed to make you look as good as you are, and to turn visitors into customers.",
    eyebrow: "Websites for businesses, any field",
    h1: "Look as good as you are",
    intro:
      "Most businesses are better than their website. I close that gap: I find what makes customers choose you, put it on the first screen, and make the next step easy, whether that's a call, a booking or a quote. A film company, a school, a kitesurf school, a trader and a video studio have all trusted me with theirs.",
    backdropId: "mahal-productions",
    primaryCta: { label: "See the work", href: "#work" },
    secondaryCta: { label: "Tell me about your business", href: `${MAIL}?subject=Website%20for%20my%20business` },
    featuresHeading: "What I can do for you",
    features: [
      { title: "A website people remember", text: "Designed around your business, never from a template. Kite Fun's rider jumps through the sun as you scroll." },
      { title: "Visitors who get in touch", text: "One clear next step on every page: WhatsApp, a booking, a quote. The message can even be written for them." },
      { title: "Tools that do the selling", text: "Mahal Productions shows producers what their shoot could get back before they send an email. What number do your customers want to know?" },
      { title: "Found on Google and by AI", text: "Fast pages, clear titles and structured data, so search engines and AI assistants can understand and recommend you." },
      { title: "Less busywork", text: "AI automation for the repetitive part of your week: reports, replies, data entry.", href: "/title/automate" },
      { title: "Built to be trusted", text: "I also build security tools, so protecting your site and your customers' data is part of the job.", href: "/title/mcphantom" },
    ],
    rows: [
      { title: "Different businesses, same care", ids: BUSINESS_IDS },
      { title: "Tools and automation", ids: ["automate", "wfm-management", "mnq-trading-assistant", "mcphantom"] },
    ],
    stepsHeading: "How it works",
    steps: [
      { title: "Tell me about the business", text: "What you sell, who buys it, and why they pick you over the others." },
      { title: "Plan and quote", text: "What the site should say and do, with a clear price, before any design starts." },
      { title: "Design and build", text: "A private link you can open on your phone and comment on at every step." },
      { title: "Launch", text: "Online on your domain, ready for Google, with your enquiries coming in where you want them." },
    ],
    crossLinks: [
      { label: "For riads & hotels", href: "/websites-for-riads-and-hotels" },
      { label: "For tour operators", href: "/websites-for-tour-operators" },
      { label: "Watch the trailers", href: "/watch" },
      { label: "Version française", href: "/fr/creation-site-web-entreprise" },
    ],
    service: { name: "Website design & development for businesses", serviceType: "Web design and development" },
  },
  "business:fr": {
    key: "business",
    locale: "fr",
    path: "/fr/creation-site-web-entreprise",
    alternate: { locale: "en", path: "/websites-for-businesses" },
    metaTitle: "Création de site web pour entreprise au Maroc — Amineddine Znin",
    metaDescription:
      "Sites web, automatisation IA et sécurité pour les entreprises de tous secteurs. Un site à la hauteur de votre travail, qui transforme les visiteurs en clients.",
    eyebrow: "Sites web pour entreprises, tous secteurs",
    h1: "Un site à votre hauteur",
    intro:
      "La plupart des entreprises valent mieux que leur site. Je comble cet écart : je trouve ce qui fait que vos clients vous choisissent, je le mets au premier écran, et je rends la suite facile, qu'il s'agisse d'un appel, d'une réservation ou d'un devis. Une société de production, une école, une école de kitesurf, un trader et un studio vidéo m'ont déjà confié le leur.",
    backdropId: "mahal-productions",
    primaryCta: { label: "Voir les réalisations", href: "#realisations" },
    secondaryCta: { label: "Parlez-moi de votre entreprise", href: `${MAIL}?subject=Site%20web%20pour%20mon%20entreprise` },
    featuresHeading: "Ce que je peux faire pour vous",
    features: [
      { title: "Un site dont on se souvient", text: "Conçu autour de votre entreprise, jamais à partir d'un modèle. Chez Kite Fun, un rider saute à travers le soleil au fil du scroll." },
      { title: "Des visiteurs qui vous contactent", text: "Une étape claire sur chaque page : WhatsApp, réservation ou devis. Le message peut même être rédigé pour eux." },
      { title: "Des outils qui vendent", text: "Mahal Productions montre aux producteurs ce que leur tournage pourrait récupérer avant le premier e-mail. Quel chiffre vos clients veulent-ils connaître ?" },
      { title: "Visible sur Google et les IA", text: "Pages rapides, titres clairs et données structurées, pour que moteurs de recherche et assistants IA vous comprennent et vous recommandent." },
      { title: "Moins de tâches répétitives", text: "L'automatisation IA pour ce qui se répète chaque semaine : rapports, réponses, saisie.", href: "/title/automate" },
      { title: "Digne de confiance", text: "Je crée aussi des outils de sécurité : protéger votre site et les données de vos clients fait partie du travail.", href: "/title/mcphantom" },
    ],
    rows: [
      { title: "Des métiers différents, le même soin", ids: BUSINESS_IDS },
      { title: "Outils et automatisation", ids: ["automate", "wfm-management", "mnq-trading-assistant", "mcphantom"] },
    ],
    stepsHeading: "Comment ça se passe",
    steps: [
      { title: "Parlez-moi de l'entreprise", text: "Ce que vous vendez, à qui, et pourquoi on vous choisit." },
      { title: "Plan et devis", text: "Ce que le site doit dire et faire, avec un prix clair, avant tout design." },
      { title: "Design et développement", text: "Un lien privé à ouvrir sur votre téléphone et à commenter à chaque étape." },
      { title: "Mise en ligne", text: "Sur votre domaine, prêt pour Google, avec les demandes qui arrivent là où vous le voulez." },
    ],
    crossLinks: [
      { label: "Pour riads et hôtels", href: "/fr/creation-site-web-riad-hotel" },
      { label: "Pour agences de voyage", href: "/fr/site-web-agence-de-voyage" },
      { label: "Développeur web à Marrakech", href: "/fr" },
      { label: "English", href: "/websites-for-businesses" },
    ],
    service: { name: "Création de sites web pour entreprises", serviceType: "Conception et développement web" },
  },

  "hospitality:en": {
    key: "hospitality",
    locale: "en",
    path: "/websites-for-riads-and-hotels",
    alternate: { locale: "fr", path: "/fr/creation-site-web-riad-hotel" },
    metaTitle: "Websites for Riads & Hotels in Marrakech — Amineddine Znin",
    metaDescription:
      "Fast, bilingual websites for riads, hotels, guest houses and desert camps in Morocco, built for direct bookings by a web developer in Marrakech.",
    eyebrow: "Hospitality websites · Marrakech",
    h1: "Websites for riads, hotels & desert camps",
    intro:
      "I'm Amineddine Znin, a web developer in Marrakech. I design and build websites for Moroccan hospitality: riads in the medina, guest houses, spas and desert camps from Agafay to Merzouga. They're fast on a phone, they speak your guests' languages, and they're built so guests book with you directly.",
    backdropId: "riad-jabador",
    primaryCta: { label: "See the work", href: "#work" },
    secondaryCta: { label: "Tell me about your property", href: `${MAIL}?subject=Website%20for%20my%20property` },
    featuresHeading: "What your site gets",
    features: [
      {
        title: "Direct booking",
        text: "Your booking engine on your own site (Riad Jabador shows live Cloudbeds availability and rates), or a WhatsApp booking flow when that's how your guests already write.",
      },
      {
        title: "Your guests' languages",
        text: "French and English as standard, Spanish or Italian when your market needs it, with hreflang so Google shows each visitor the right version.",
      },
      {
        title: "Fast on mobile data",
        text: "Optimised images and lean pages, because most guests first meet you on a phone.",
      },
      {
        title: "The stay, told well",
        text: "Story-led pages, galleries and experiences that sell the house and its setting, like Riad Jabador's house that changes four times a day.",
      },
      {
        title: "Extras guests use",
        text: "Digital menus, excursion pages and brochures readable in the browser, like the two builds for Palais Andara.",
      },
      {
        title: "Ready for Google",
        text: "Clear titles and descriptions, structured data, a sitemap and fast pages from the first day online.",
      },
    ],
    rows: [
      { title: "Riads, hotels & camps I've built", ids: HOSPITALITY_IDS },
      { title: "Also in Moroccan travel", ids: ["moroccan-mirage", "idol-trans", "morocco-travel-4x4", "morocco-transit"] },
    ],
    stepsHeading: "How it works",
    steps: [
      { title: "Tell me about the property", text: "Rooms, guests, languages, and how bookings reach you today." },
      { title: "Plan and quote", text: "A page plan and a clear quote before any design work starts." },
      { title: "Design and build", text: "A live preview link you can open on your phone at every step." },
      { title: "Launch", text: "Online on your domain, connected to your booking engine or WhatsApp, set up for Google." },
    ],
    crossLinks: [
      { label: "Websites for tour operators & travel agencies", href: "/websites-for-tour-operators" },
      { label: "Browse all the work", href: "/browse/recruiter" },
      { label: "Version française", href: "/fr/creation-site-web-riad-hotel" },
    ],
    service: { name: "Website design & development for riads and hotels", serviceType: "Web design and development" },
  },
  "hospitality:fr": {
    key: "hospitality",
    locale: "fr",
    path: "/fr/creation-site-web-riad-hotel",
    alternate: { locale: "en", path: "/websites-for-riads-and-hotels" },
    metaTitle: "Création de site web pour riad et hôtel à Marrakech",
    metaDescription:
      "Sites web rapides et bilingues pour riads, hôtels, maisons d'hôtes et camps du désert au Maroc, pensés pour la réservation directe. Développeur à Marrakech.",
    eyebrow: "Sites web hôteliers · Marrakech",
    h1: "Création de sites web pour riads, hôtels et camps",
    intro:
      "Je suis Amineddine Znin, développeur web à Marrakech. Je conçois et développe des sites pour l'hôtellerie marocaine : riads de la médina, maisons d'hôtes, spas et camps du désert, d'Agafay à Merzouga. Ils sont rapides sur mobile, parlent la langue de vos clients et sont pensés pour qu'on réserve chez vous, en direct.",
    backdropId: "riad-jabador",
    primaryCta: { label: "Voir les réalisations", href: "#realisations" },
    secondaryCta: { label: "Parlez-moi de votre établissement", href: `${MAIL}?subject=Site%20web%20pour%20mon%20%C3%A9tablissement` },
    featuresHeading: "Ce que votre site apporte",
    features: [
      {
        title: "Réservation directe",
        text: "Votre moteur de réservation sur votre propre site (Riad Jabador affiche en direct les disponibilités et tarifs Cloudbeds), ou une réservation via WhatsApp quand c'est ainsi que vos clients écrivent.",
      },
      {
        title: "La langue de vos clients",
        text: "Français et anglais par défaut, espagnol ou italien selon votre clientèle, avec hreflang pour que Google montre la bonne version à chacun.",
      },
      {
        title: "Rapide en 4G",
        text: "Images optimisées et pages légères : la plupart des clients vous découvrent sur leur téléphone.",
      },
      {
        title: "Le séjour bien raconté",
        text: "Pages éditoriales, galeries et expériences qui vendent la maison et son cadre, comme la maison de Riad Jabador qui « change quatre fois par jour ».",
      },
      {
        title: "Des extras utiles",
        text: "Menus digitaux, pages d'excursions et brochures lisibles dans le navigateur, comme les deux réalisations pour Palais Andara.",
      },
      {
        title: "Prêt pour Google",
        text: "Titres et descriptions clairs, données structurées, sitemap et pages rapides dès la mise en ligne.",
      },
    ],
    rows: [
      { title: "Riads, hôtels et camps réalisés", ids: HOSPITALITY_IDS },
      { title: "Aussi dans le voyage au Maroc", ids: ["moroccan-mirage", "idol-trans", "morocco-travel-4x4", "morocco-transit"] },
    ],
    stepsHeading: "Comment ça se passe",
    steps: [
      { title: "Parlez-moi de l'établissement", text: "Chambres, clientèle, langues, et la façon dont les réservations arrivent aujourd'hui." },
      { title: "Plan et devis", text: "Un plan des pages et un devis clair avant tout travail de design." },
      { title: "Design et développement", text: "Un lien de prévisualisation à ouvrir sur votre téléphone à chaque étape." },
      { title: "Mise en ligne", text: "Sur votre domaine, reliée à votre moteur de réservation ou à WhatsApp, prête pour Google." },
    ],
    crossLinks: [
      { label: "Site web pour agence de voyage et tour-opérateur", href: "/fr/site-web-agence-de-voyage" },
      { label: "Développeur web à Marrakech", href: "/fr" },
      { label: "English version", href: "/websites-for-riads-and-hotels" },
    ],
    service: { name: "Création de site web pour riad et hôtel", serviceType: "Création de site web" },
  },

  "travel:en": {
    key: "travel",
    locale: "en",
    path: "/websites-for-tour-operators",
    alternate: { locale: "fr", path: "/fr/site-web-agence-de-voyage" },
    metaTitle: "Websites for Tour Operators in Morocco — Amineddine Znin",
    metaDescription:
      "Websites for tour operators, travel agencies and transfer companies in Morocco: tour catalogues, route maps, trip planners and WhatsApp quotes.",
    eyebrow: "Travel & transport websites · Morocco",
    h1: "Websites for tour operators & travel agencies",
    intro:
      "From 4×4 desert circuits to airport transfers, I build websites for Moroccan travel businesses that turn browsing into quote requests: tour catalogues, route maps, trip planners and WhatsApp quotes, in the languages your travellers speak.",
    backdropId: "idol-trans",
    primaryCta: { label: "See the work", href: "#work" },
    secondaryCta: { label: "Tell me about your tours", href: `${MAIL}?subject=Website%20for%20my%20travel%20business` },
    featuresHeading: "What your site gets",
    features: [
      {
        title: "Tours people can picture",
        text: "Route maps and day-by-day pages: IDOL TRANS draws each journey across the map, and Morocco Travel 4×4 traces a real 10-day route to scale.",
      },
      {
        title: "Quotes on WhatsApp",
        text: "Forms that write the WhatsApp message for the traveller, with email as a fallback, because that's how this market books.",
      },
      {
        title: "Trip planners",
        text: "A few questions about days, arrival city and interests, then matching tours and a quote request with what you need to reply.",
      },
      {
        title: "Every market's language",
        text: "English, French and Spanish, or Italian as for Visitare il Marocco, with hreflang so each version ranks in its own market.",
      },
      {
        title: "Departure-city pages",
        text: "A page for each city travellers land in, so a search for a tour from Fes finds you as well as one from Marrakech.",
      },
      {
        title: "Fast, light builds",
        text: "Lean pages and optimised images that load quickly on hotel Wi-Fi and mobile data.",
      },
    ],
    rows: [
      { title: "Travel & transport websites I've built", ids: TRAVEL_IDS },
      { title: "Also in Moroccan hospitality", ids: ["riad-jabador", "tawada-desert-camp", "palais-andara", "the-seven-saints"] },
    ],
    stepsHeading: "How it works",
    steps: [
      { title: "Tell me about your tours", text: "Routes, departure cities, markets, and how quotes reach you today." },
      { title: "Plan and quote", text: "A page plan and a clear quote before any design work starts." },
      { title: "Design and build", text: "A live preview link you can open on your phone at every step." },
      { title: "Launch", text: "Online on your domain, with quotes landing on your WhatsApp, set up for Google." },
    ],
    crossLinks: [
      { label: "Websites for riads, hotels & desert camps", href: "/websites-for-riads-and-hotels" },
      { label: "Browse all the work", href: "/browse/recruiter" },
      { label: "Version française", href: "/fr/site-web-agence-de-voyage" },
    ],
    service: { name: "Website design & development for tour operators and travel agencies", serviceType: "Web design and development" },
  },
  "travel:fr": {
    key: "travel",
    locale: "fr",
    path: "/fr/site-web-agence-de-voyage",
    alternate: { locale: "en", path: "/websites-for-tour-operators" },
    metaTitle: "Site web pour agence de voyage et tour-opérateur au Maroc",
    metaDescription:
      "Sites web pour agences de voyage, tour-opérateurs et transport touristique au Maroc : catalogues de circuits, cartes d'itinéraires et devis WhatsApp.",
    eyebrow: "Sites web voyage et transport · Maroc",
    h1: "Sites web pour agences de voyage et tour-opérateurs",
    intro:
      "Des circuits en 4×4 dans le désert aux transferts aéroport, je crée des sites pour les entreprises du voyage au Maroc qui transforment la visite en demande de devis : catalogues de circuits, cartes d'itinéraires, planificateurs de voyage et devis WhatsApp, dans la langue de vos voyageurs.",
    backdropId: "idol-trans",
    primaryCta: { label: "Voir les réalisations", href: "#realisations" },
    secondaryCta: { label: "Parlez-moi de vos circuits", href: `${MAIL}?subject=Site%20web%20pour%20mon%20agence` },
    featuresHeading: "Ce que votre site apporte",
    features: [
      {
        title: "Des circuits qu'on visualise",
        text: "Cartes d'itinéraires et pages jour par jour : IDOL TRANS trace chaque circuit sur la carte, Morocco Travel 4×4 dessine à l'échelle un vrai itinéraire de 10 jours.",
      },
      {
        title: "Devis sur WhatsApp",
        text: "Des formulaires qui rédigent le message WhatsApp pour le voyageur, avec l'e-mail en secours : c'est ainsi que ce marché réserve.",
      },
      {
        title: "Planificateurs de voyage",
        text: "Quelques questions sur la durée, la ville d'arrivée et les envies, puis les circuits qui correspondent et une demande de devis complète.",
      },
      {
        title: "La langue de chaque marché",
        text: "Anglais, français et espagnol, ou italien comme pour Visitare il Marocco, avec hreflang pour que chaque version se positionne sur son marché.",
      },
      {
        title: "Pages par ville de départ",
        text: "Une page par ville d'arrivée des voyageurs, pour être trouvé sur « circuit depuis Fès » comme sur « circuit depuis Marrakech ».",
      },
      {
        title: "Des sites légers et rapides",
        text: "Pages légères et images optimisées, rapides sur le Wi-Fi d'hôtel comme en 4G.",
      },
    ],
    rows: [
      { title: "Sites voyage et transport réalisés", ids: TRAVEL_IDS },
      { title: "Aussi dans l'hôtellerie au Maroc", ids: ["riad-jabador", "tawada-desert-camp", "palais-andara", "the-seven-saints"] },
    ],
    stepsHeading: "Comment ça se passe",
    steps: [
      { title: "Parlez-moi de vos circuits", text: "Itinéraires, villes de départ, marchés, et la façon dont les devis arrivent aujourd'hui." },
      { title: "Plan et devis", text: "Un plan des pages et un devis clair avant tout travail de design." },
      { title: "Design et développement", text: "Un lien de prévisualisation à ouvrir sur votre téléphone à chaque étape." },
      { title: "Mise en ligne", text: "Sur votre domaine, avec les devis qui arrivent sur votre WhatsApp, prêt pour Google." },
    ],
    crossLinks: [
      { label: "Création de site web pour riad et hôtel", href: "/fr/creation-site-web-riad-hotel" },
      { label: "Développeur web à Marrakech", href: "/fr" },
      { label: "English version", href: "/websites-for-tour-operators" },
    ],
    service: { name: "Création de site web pour agence de voyage et tour-opérateur", serviceType: "Création de site web" },
  },
};

export function landing(key: LandingKey, locale: Locale): LandingContent {
  const content = LANDINGS[`${key}:${locale}`];
  if (!content) throw new Error(`no landing page ${key}:${locale}`);
  return content;
}

/** Every landing page, for the sitemap. */
export const ALL_LANDINGS = Object.values(LANDINGS).filter((l): l is LandingContent => Boolean(l));

export { FR_TITLE_IDS } from "./fr-titles";
