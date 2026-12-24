import type { CatalogItem, Persona, PersonaCopy, RowKey } from "@/lib/types";
import { personas } from "./personas";
import { catalogFr } from "./catalog.fr";

// ───────────────────────────────────────────────────────────────────────────
// SECOND AXIS: language. Persona = tone; Locale = language. English is the
// canonical source (lives in `personas.ts` + `catalog.ts`); French overrides
// live here and in `catalog.fr.ts`. Every resolver falls back to English, so a
// missing French string never breaks the UI.
// ───────────────────────────────────────────────────────────────────────────
export type Locale = "en" | "fr";
export const LOCALES: Locale[] = ["en", "fr"];
export const localeShort: Record<Locale, string> = { en: "EN", fr: "FR" };
export const localeName: Record<Locale, string> = { en: "English", fr: "Français" };

export function isLocale(v: string): v is Locale {
  return v === "en" || v === "fr";
}

interface UIStrings {
  gateHeading: string;
  gateSub: string;
  switchHeading: string;
  nav: { home: string; projects: string; trailers: string; skills: string; about: string; blog: string; contact: string };
  resume: string;
  clickToSkip: string;
  moreLikeThis: string;
  currentlyBuilding: string;
  portfolio: string;
  match: (n: number) => string;
  newRelease: string;
  episodes: string;
  episode: (n: number) => string;
  extras: string;
  trailers: string;
  fullscreen: string;
  readArticle: string;
  onPhone: string;
  onPhoneNote: (date: string) => string;
  article: string;
  minRead: (n: number) => string;
  sameClient: string;
  playSomething: string;
  finding: string;
  cancel: string;
  myList: string;
  addToList: string;
  removeFromList: string;
  like: string;
  sendList: string;
  listMessage: (list: string) => string;
  skip: string;
  playTrailers: string;
  sceneHint: Record<NonNullable<CatalogItem["heroScene"]>, string>;
  tapHint: string;
  viewCertificate: string;
  still: { heading: string; text: string; keep: string; write: string };
  watch: {
    back: string;
    episodes: string;
    previous: string;
    next: string;
    play: string;
    pause: string;
    seek: string;
    fullscreen: string;
    visit: string;
    credits: string;
    writtenBy: string;
    starring: string;
    builtWith: string;
    locations: string;
    footage: string;
    endHeading: string;
    endText: string;
    start: string;
    again: string;
    browse: string;
  };
  privateNote: string;
  topTen: (n: number) => string;
  nowShowing: string;
  spotlight: (n: number, total: number) => string;
  meta: { genres: string; issuedBy: string; stack: string; role: string; category: string };
  contact: {
    openChannel: string;
    headings: Record<Persona, string>;
    subs: Record<Persona, string>;
    pills: string[];
    labels: { email: string; phone: string };
    cta: string;
    footerNote: string;
    footerRole: string;
  };
}

const en: UIStrings = {
  gateHeading: "Who's watching?",
  gateSub:
    "Same projects, three narrations. Pick the voice you want the work told in — switch anytime from the avatar up top.",
  switchHeading: "Re-watch in another language",
  nav: { home: "Home", projects: "Projects", trailers: "Trailers", skills: "Skills", about: "About", blog: "Blog", contact: "Contact" },
  resume: "Résumé",
  clickToSkip: "Click to skip",
  moreLikeThis: "More Like This",
  currentlyBuilding: "Currently building",
  portfolio: "Portfolio",
  match: (n) => `${n}% Match`,
  newRelease: "New Release",
  episodes: "Episodes",
  episode: (n) => `Episode ${n}`,
  extras: "Deliverables",
  trailers: "Trailers & More",
  fullscreen: "play fullscreen",
  readArticle: "Read the article",
  onPhone: "On a phone",
  onPhoneNote: (date) => `The live site at phone width, top to bottom. Scroll inside the frame. Captured ${date}.`,
  article: "Article",
  minRead: (n) => `${n} min read`,
  sameClient: "Same client",
  playSomething: "Play something",
  finding: "Finding something for you",
  cancel: "Cancel",
  myList: "My List",
  addToList: "Add to My List",
  removeFromList: "Remove from My List",
  like: "I like this",
  sendList: "Send me your list on WhatsApp",
  listMessage: (list) =>
    `Hi Amineddine! Here's my list from your portfolio. I really like these:\n\n${list}\n\nI'd love something in the same spirit. Can we talk?`,
  skip: "Skip",
  playTrailers: "Play all trailers",
  sceneHint: {
    kite: "Move to fly the kite, click to jump",
    phantom: "Move the phantom, click to stop every secret",
    market: "Move your risk limit, click for bad news",
    rules: "Stir the rules, click to pack them",
    matrix: "Move to scan, click to sweep the matrix",
  },
  tapHint: "Tap to play",
  viewCertificate: "View the certificate",
  still: {
    heading: "Are you still watching?",
    text: "If something here caught your eye, I'd love to hear which one.",
    keep: "Keep watching",
    write: "Write to me",
  },
  watch: {
    back: "Back to browse",
    episodes: "Episodes",
    previous: "Previous trailer",
    next: "Next trailer",
    play: "Play",
    pause: "Pause",
    seek: "Seek",
    fullscreen: "Fullscreen",
    visit: "Visit live site",
    credits: "Credits",
    writtenBy: "Designed and developed by",
    starring: "Starring, in order of appearance",
    builtWith: "Built with",
    locations: "Filmed on location in",
    footage: "Every trailer was recorded from the client's live website.",
    endHeading: "The next one could be yours",
    endText: "Tell me about your business and what the site should do. I'll reply with a plan.",
    start: "Start your project",
    again: "Watch again",
    browse: "Browse all the work",
  },
  privateNote: "Private build — login-gated, so there's no public link. Ask for a walkthrough.",
  topTen: (n) => `Number ${n} in the Top 10`,
  nowShowing: "Now Showing",
  spotlight: (n, total) => `Spotlight ${n} of ${total}`,
  meta: { genres: "Genres", issuedBy: "Issued by", stack: "Stack", role: "Role", category: "Category" },
  contact: {
    openChannel: "Open channel",
    headings: {
      recruiter: "Ready when you are.",
      developer: "Let's talk shop.",
      curious: "Come say hi.",
    },
    subs: {
      recruiter:
        "Available globally for focused freelance work with a premium finish. Hand me the brief — I'll hand you something shipped.",
      developer:
        "Open to interesting builds: web platforms, security tooling, the gnarly stuff. Ping me and we'll get into the details.",
      curious:
        "I'm based in Morocco, I work with people everywhere, and I reply to nice messages. Don't be a stranger.",
    },
    pills: ["Amineddine Znin", "Morocco based", "Available globally", "Web + security"],
    labels: { email: "Email", phone: "Phone" },
    cta: "Contact →",
    footerNote: "A streaming-style portfolio.",
    footerRole: "Software developer · Freelancer · Cybersecurity builder · Morocco",
  },
};

const fr: UIStrings = {
  gateHeading: "Qui regarde ?",
  gateSub:
    "Mêmes projets, trois narrations. Choisissez la voix qui vous parle — changez à tout moment depuis l'avatar en haut.",
  switchHeading: "Revoir dans une autre langue",
  nav: { home: "Accueil", projects: "Projets", trailers: "Bandes-annonces", skills: "Compétences", about: "À propos", blog: "Blog", contact: "Contact" },
  resume: "CV",
  clickToSkip: "Cliquez pour passer",
  moreLikeThis: "À voir aussi",
  currentlyBuilding: "En cours",
  portfolio: "Portfolio",
  match: (n) => `${n} % compatible`,
  newRelease: "Nouveauté",
  episodes: "Épisodes",
  episode: (n) => `Épisode ${n}`,
  extras: "Livrables",
  trailers: "Bandes-annonces et plus",
  fullscreen: "lire en plein écran",
  readArticle: "Lire l'article",
  onPhone: "Sur mobile",
  onPhoneNote: (date) => `Le site en ligne en largeur mobile, de haut en bas. Faites défiler dans le cadre. Capturé le ${date}.`,
  article: "Article",
  minRead: (n) => `${n} min de lecture`,
  sameClient: "Même client",
  playSomething: "Surprenez-moi",
  finding: "On vous trouve quelque chose",
  cancel: "Annuler",
  myList: "Ma liste",
  addToList: "Ajouter à ma liste",
  removeFromList: "Retirer de ma liste",
  like: "J'aime",
  sendList: "Envoyez-moi votre liste sur WhatsApp",
  listMessage: (list) =>
    `Bonjour Amineddine ! Voici ma liste depuis votre portfolio. J'aime beaucoup ces projets :\n\n${list}\n\nJ'aimerais quelque chose dans le même esprit. On en parle ?`,
  skip: "Passer",
  playTrailers: "Lire les bandes-annonces",
  sceneHint: {
    kite: "Bougez pour piloter l'aile, cliquez pour sauter",
    phantom: "Déplacez le fantôme, cliquez pour bloquer tous les secrets",
    market: "Déplacez votre limite de risque, cliquez pour une mauvaise nouvelle",
    rules: "Remuez les règles, cliquez pour les assembler",
    matrix: "Bougez pour scanner, cliquez pour balayer la matrice",
  },
  tapHint: "Touchez pour jouer",
  viewCertificate: "Voir le certificat",
  still: {
    heading: "Vous êtes toujours là ?",
    text: "Si un projet vous a plu, dites-moi lequel, ça m'intéresse.",
    keep: "Continuer",
    write: "M'écrire",
  },
  watch: {
    back: "Retour au catalogue",
    episodes: "Épisodes",
    previous: "Bande-annonce précédente",
    next: "Bande-annonce suivante",
    play: "Lecture",
    pause: "Pause",
    seek: "Avancer ou reculer",
    fullscreen: "Plein écran",
    visit: "Voir le site",
    credits: "Générique",
    writtenBy: "Conçu et développé par",
    starring: "Avec, par ordre d'apparition",
    builtWith: "Réalisé avec",
    locations: "Tourné à",
    footage: "Chaque bande-annonce a été enregistrée sur le site en ligne du client.",
    endHeading: "Le prochain pourrait être le vôtre",
    endText: "Parlez-moi de votre activité et de ce que le site doit faire. Je vous réponds avec un plan.",
    start: "Lancer votre projet",
    again: "Revoir",
    browse: "Parcourir les projets",
  },
  privateNote: "Projet privé — protégé par connexion, donc pas de lien public. Demandez une démo.",
  topTen: (n) => `Numéro ${n} du Top 10`,
  nowShowing: "À l'affiche",
  spotlight: (n, total) => `À la une ${n} sur ${total}`,
  meta: { genres: "Genres", issuedBy: "Délivré par", stack: "Stack", role: "Rôle", category: "Catégorie" },
  contact: {
    openChannel: "Canal ouvert",
    headings: {
      recruiter: "Prêt quand vous l'êtes.",
      developer: "Parlons technique.",
      curious: "Venez dire bonjour.",
    },
    subs: {
      recruiter:
        "Disponible dans le monde entier pour des missions freelance avec une finition premium. Donnez-moi le brief — je vous rends quelque chose de livré.",
      developer:
        "Ouvert aux projets intéressants : plateformes web, outils de sécurité, les trucs costauds. Écrivez-moi et on rentre dans les détails.",
      curious:
        "Je suis basé au Maroc, je travaille avec des gens partout, et je réponds aux messages sympas. Ne soyez pas timide.",
    },
    pills: ["Amineddine Znin", "Basé au Maroc", "Disponible mondialement", "Web + sécurité"],
    labels: { email: "E-mail", phone: "Téléphone" },
    cta: "Contact →",
    footerNote: "Un portfolio façon plateforme de streaming.",
    footerRole: "Développeur logiciel · Freelance · Spécialiste cybersécurité · Maroc",
  },
};

export const ui: Record<Locale, UIStrings> = { en, fr };
export function t(locale: Locale): UIStrings {
  return ui[locale];
}

// ── persona-level localized text ───────────────────────────────────────────
export interface PersonaText {
  label: string;
  badge: string;
  tagline: string;
  heroDescription: string;
  infoLabel: string;
  primaryCtaLabel: string;
  rowTitles: Record<RowKey, string>;
}

const personaFr: Record<Persona, PersonaText> = {
  recruiter: {
    label: "Recruteur",
    badge: "Côté recrutement",
    tagline: "Ingénieur prêt à livrer, orienté résultats.",
    heroDescription:
      "Développeur logiciel et freelance basé au Maroc, disponible dans le monde entier. Je transforme des briefs ambitieux en sites web de production et systèmes pensés sécurité — soignés, livrés à temps, conçus pour durer. Si vous cherchez quelqu'un qui livre et soigne les finitions, vous êtes au bon endroit.",
    infoLabel: "Pourquoi me recruter",
    primaryCtaLabel: "Télécharger le CV",
    rowTitles: {
      new: "Nouveautés sur AZ",
      top10: "Top 10 des projets",
      morocco: "Fait au Maroc",
      topPicks: "Pourquoi me recruter",
      web: "Du travail client livré",
      security: "Une sécurité qui protège l'entreprise",
      ai: "L'atout IA & automatisation",
      building: "En production",
      skills: "Compétences recherchées",
      experience: "Mon parcours",
      certifications: "Certifications",
      blog: "Articles & recherche",
    },
  },
  developer: {
    label: "Développeur",
    badge: "Côté technique",
    tagline: "Full-stack + sécurité, au cœur de la technique.",
    heroDescription:
      "React, Next.js et TypeScript côté front ; Python et FastAPI derrière ; une approche détection-sécurité de bout en bout — Sigma, MITRE ATT&CK, détection d'anomalies. Ce profil, c'est la version technique : architecture, compromis, et comment les systèmes s'assemblent vraiment.",
    infoLabel: "Lire le détail",
    primaryCtaLabel: "Voir sur GitHub",
    rowTitles: {
      new: "Nouveautés sur AZ",
      top10: "Top 10 des projets",
      morocco: "Fait au Maroc",
      topPicks: "Sélection entre devs",
      web: "Projets web & produit",
      security: "Sécurité & ingénierie de détection",
      ai: "IA & automatisation",
      building: "En construction",
      skills: "Compétences & stack",
      experience: "Défis techniques",
      certifications: "Certifs & formations",
      blog: "Articles techniques",
    },
  },
  curious: {
    label: "Curieux",
    badge: "Côté humain",
    tagline: "Salut — voici ce que je fais vraiment.",
    heroDescription:
      "Moi c'est Amineddine. Je crée des sites web agréables et des outils de sécurité qui repèrent les trucs louches. Aucun jargon ici — juste l'histoire derrière le travail : les réussites, le pourquoi, et ce que je cherche encore à comprendre.",
    infoLabel: "En savoir plus",
    primaryCtaLabel: "Dire bonjour",
    rowTitles: {
      new: "Tout frais sur AZ",
      top10: "Mon top 10",
      morocco: "Fait au Maroc",
      topPicks: "Faire connaissance",
      web: "Les sites que j'ai créés",
      security: "Mes joujoux de sécurité",
      ai: "L'IA qui me branche",
      building: "Mes bricolages du moment",
      skills: "Ce que je sais faire",
      experience: "L'histoire jusqu'ici",
      certifications: "Mes badges",
      blog: "Les coulisses des projets",
    },
  },
};

/** Persona text for a given locale (English pulled from personas.ts). */
export function personaText(p: Persona, locale: Locale): PersonaText {
  if (locale === "fr") return personaFr[p];
  const d = personas[p];
  return {
    label: d.label,
    badge: d.badge,
    tagline: d.tagline,
    heroDescription: d.heroDescription,
    infoLabel: d.infoLabel,
    primaryCtaLabel: d.primaryCta.label,
    rowTitles: d.rowTitles,
  };
}

/** Persona profile-tile label for the gate (localized). */
export function personaLabel(p: Persona, locale: Locale): string {
  return locale === "fr" ? personaFr[p].label : personas[p].label;
}
export function personaBadge(p: Persona, locale: Locale): string {
  return locale === "fr" ? personaFr[p].badge : personas[p].badge;
}

// ── catalog blurb/cta resolver ─────────────────────────────────────────────
/** The active-persona copy for an item, in the chosen locale (EN fallback). */
export function itemCopy(item: CatalogItem, persona: Persona, locale: Locale): PersonaCopy {
  const enCopy = item.copy[persona];
  if (locale === "fr") {
    const frEntry = catalogFr[item.id]?.[persona];
    if (frEntry) {
      return {
        blurb: frEntry.blurb,
        cta: { label: frEntry.cta ?? enCopy.cta.label, href: enCopy.cta.href, download: enCopy.cta.download },
      };
    }
  }
  return enCopy;
}
