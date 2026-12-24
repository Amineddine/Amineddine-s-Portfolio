// Search-facing copy per title page: one clear intent each, written to be read
// (≤ ~60-char titles, ≤ ~155-char descriptions). The streaming UI never shows
// these; the catalog blurbs stay the source of truth for on-page copy.
//
// `fr` exists for the Moroccan client work that also gets a French title page
// (/fr/title/<id>) — local clients search in French.
export interface TitleSeo {
  title: string;
  description: string;
  fr?: { title: string; description: string };
}

export const TITLE_SEO: Record<string, TitleSeo> = {
  "kite-fun-morocco": {
    title: "Kite Fun Morocco — Kitesurf School Website in Dakhla",
    description:
      "Website for Kite Fun Morocco, a kitesurf and wingfoil school in Dakhla: live wind data, open prices and WhatsApp booking, in English and French. Next.js.",
    fr: {
      title: "Kite Fun Morocco — Site web d'école de kitesurf à Dakhla",
      description:
        "Site de Kite Fun Morocco, école de kitesurf et wingfoil à Dakhla : vent en direct, prix affichés et réservation WhatsApp, en français et en anglais.",
    },
  },
  "idol-trans": {
    title: "IDOL TRANS — Tourism Transport & Transfer Website, Morocco",
    description:
      "Premium trilingual website for IDOL TRANS, a Moroccan tourism-transport company: private 4×4 journeys, day trips and airport transfers, with WhatsApp quotes.",
    fr: {
      title: "IDOL TRANS — Site web de transport touristique au Maroc",
      description:
        "Site premium trilingue pour IDOL TRANS, transport touristique au Maroc : circuits privés en 4×4, excursions et transferts aéroport, avec devis WhatsApp.",
    },
  },
  "morocco-travel-4x4": {
    title: "Morocco Travel 4×4 — Private Tour Operator Website",
    description:
      "From-scratch website for Morocco Travel 4×4: 23 private 4×4 tours, departure-city pages and a trip planner, in English and Spanish. Built with Astro.",
    fr: {
      title: "Morocco Travel 4×4 — Site web de tour-opérateur au Maroc",
      description:
        "Refonte complète du site de Morocco Travel 4×4 : 23 circuits privés en 4×4, pages par ville de départ et planificateur de voyage, en anglais et espagnol.",
    },
  },
  "moroccan-mirage": {
    title: "Moroccan Mirage — Luxury Travel Agency Website",
    description:
      "Full-stack Next.js website for Moroccan Mirage, a luxury Morocco travel agency: cinematic storytelling, a custom trip planner and a full tour catalogue.",
    fr: {
      title: "Moroccan Mirage — Site web d'agence de voyage de luxe",
      description:
        "Site Next.js full-stack pour Moroccan Mirage, agence de voyage de luxe au Maroc : storytelling cinématique, planificateur de voyage et catalogue de circuits.",
    },
  },
  "tawada-desert-camp": {
    title: "Tawada Desert Camp — Merzouga Luxury Camp Website",
    description:
      "Website for Tawada Desert Camp, a luxury Sahara camp in Merzouga by the Erg Chebbi dunes: cinematic, night-driven and built around direct bookings.",
    fr: {
      title: "Tawada Desert Camp — Site web de camp de luxe à Merzouga",
      description:
        "Site du Tawada Desert Camp, camp de luxe à Merzouga face aux dunes de l'Erg Chebbi : cinématique, nocturne et pensé pour la réservation directe.",
    },
  },
  "morocco-transit": {
    title: "Morocco Transit — Private Transfer Company Website",
    description:
      "Trilingual website for Morocco Transit, a Marrakech private-transfer and day-trip company: a scroll-driven road trip and WhatsApp quotes.",
    fr: {
      title: "Morocco Transit — Site web de transferts privés à Marrakech",
      description:
        "Site trilingue pour Morocco Transit, transferts privés et excursions au départ de Marrakech : un road trip piloté par le scroll et des devis WhatsApp.",
    },
  },
  "riad-jabador": {
    title: "Riad Jabador — Riad Website in the Marrakech Medina",
    description:
      "Rebuild of Riad Jabador's website, a guest house in the Marrakech medina: bilingual FR/EN, story-led, with direct Cloudbeds booking.",
    fr: {
      title: "Riad Jabador — Site web de riad dans la médina de Marrakech",
      description:
        "Refonte du site de Riad Jabador, maison d'hôtes de la médina de Marrakech : bilingue FR/EN, porté par le récit, avec réservation directe Cloudbeds.",
    },
  },
  "izil-morocco": {
    title: "Izil Morocco — Tour Company Website with Tamazight Identity",
    description:
      "Website for Izil Morocco, a tour company running journeys from Marrakech, Fes, Casablanca and Tangier, with Tifinagh script carried through the brand.",
    fr: {
      title: "Izil Morocco — Site web d'agence de circuits au Maroc",
      description:
        "Site d'Izil Morocco, agence de circuits au départ de Marrakech, Fès, Casablanca et Tanger, avec une identité amazighe et l'écriture tifinagh.",
    },
  },
  "palais-andara": {
    title: "Palais Andara — Riad Excursions Site & Digital Menu",
    description:
      "Two builds for Palais Andara, a riad & spa in the Marrakech medina: an EN/FR excursions site with WhatsApp booking and a bilingual digital menu.",
    fr: {
      title: "Palais Andara — Site d'excursions et menu digital de riad",
      description:
        "Deux réalisations pour Palais Andara, riad & spa à Marrakech : un site d'excursions EN/FR avec réservation WhatsApp et un menu digital bilingue.",
    },
  },
  gogestion: {
    title: "GoGestion — Website for a Collection of Marrakech Riads",
    description:
      "Signature website for GoGestion, a group of ten riads in the Marrakech medina, built with Next.js and TypeScript as one luxury collection.",
    fr: {
      title: "GoGestion — Site web pour une collection de riads à Marrakech",
      description:
        "Site signature pour GoGestion, groupe de dix riads de la médina de Marrakech, réalisé en Next.js et TypeScript comme une seule collection de luxe.",
    },
  },
  "the-seven-saints": {
    title: "The Seven Saints — Agafay Desert Camp Website",
    description:
      "Luxury desert-camp website for The Seven Saints in the Agafay desert near Marrakech, built in React and TypeScript to turn visitors into guests.",
    fr: {
      title: "The Seven Saints — Site web de camp de luxe à Agafay",
      description:
        "Site de camp de luxe pour The Seven Saints, dans le désert d'Agafay près de Marrakech, réalisé en React et TypeScript pour convertir les visiteurs.",
    },
  },
  "visitare-il-marocco": {
    title: "Visitare il Marocco — Italian Morocco Tour Agency Website",
    description:
      "Italian-language website for Visitare il Marocco, a Morocco tour agency for Italian travellers, with private tours and WhatsApp enquiries.",
    fr: {
      title: "Visitare il Marocco — Site web d'agence pour voyageurs italiens",
      description:
        "Site en italien pour Visitare il Marocco, agence de circuits privés au Maroc pour voyageurs italiens, avec demandes via WhatsApp.",
    },
  },
  "weframe-media": {
    title: "WeFrame Media — Video Production Studio Website, Marrakech",
    description:
      "Website for WeFrame Media, a Marrakech video production studio: a Next.js build with cinematic media that still loads fast.",
    fr: {
      title: "WeFrame Media — Site web de studio vidéo à Marrakech",
      description:
        "Site pour WeFrame Media, studio de production vidéo à Marrakech : un build Next.js aux médias cinématiques qui reste rapide.",
    },
  },
  "mahal-productions": {
    title: "Mahal Productions — Film Production Services Website, Morocco",
    description:
      "Website for Mahal Productions, a film production-services company in Marrakech and Casablanca: an interactive story and a rebate calculator for shoots in Morocco.",
    fr: {
      title: "Mahal Productions — Site web de production audiovisuelle au Maroc",
      description:
        "Site de Mahal Productions, services de production à Marrakech et Casablanca : récit interactif et calculateur de remboursement pour tourner au Maroc.",
    },
  },
  "groupe-scolaire-badry": {
    title: "Groupe Scolaire Badry — Private School Website, Casablanca",
    description:
      "Website for Groupe Scolaire Badry, a trilingual private school in Casablanca: an editorial, reassuring site with a clear enrolment flow for parents.",
    fr: {
      title: "Groupe Scolaire Badry — Site web d'école privée à Casablanca",
      description:
        "Site du Groupe Scolaire Badry, école privée trilingue à Casablanca : éditorial, rassurant, avec un parcours d'inscription clair pour les parents.",
    },
  },
  automate: {
    title: "Automate — AI Automation Agency Website, Morocco",
    description:
      "Concept and website for Automate, an AI-automation agency for Moroccan businesses: custom AI agents and workflows that take repetitive work off a team.",
    fr: {
      title: "Automate — Site d'agence d'automatisation IA au Maroc",
      description:
        "Concept et site d'Automate, agence d'automatisation IA pour les entreprises marocaines : agents et workflows IA sur mesure contre les tâches répétitives.",
    },
  },
  "wfm-management": {
    title: "WFM Management — Private Production Operations Platform",
    description:
      "A private, login-gated production-operations platform for a Marrakech video studio: shoots, edits, posts and podcasts planned and delivered from one desk.",
  },
  "mnq-trading-assistant": {
    title: "MNQ Trading Assistant — Private AI Telegram Bot",
    description:
      "A private Telegram assistant for a futures trader: AI chart reading, morning prep and risk rules enforced in code. Python, Gemini, ~170 tests.",
  },
  mcphantom: {
    title: "MCPhantom — Open-Source Security Gateway for AI Agents",
    description:
      "MCPhantom is an open-source gateway that stops AI agents leaking secrets through poisoned web pages: 0 of 60 test attacks got data out, ~5 ms per call.",
  },
  "sigmapack-builder": {
    title: "SigmaPack-Builder — Sigma Rule Packs for SOC Teams",
    description:
      "Open-source security tool that turns Sigma detection rules into deploy-ready SOC rule packs, standardising detection-engineering work.",
  },
  "soar-mini-enricher": {
    title: "SOAR Mini Enricher — Alert Enrichment for SOC Analysts",
    description:
      "An open-source alert-enrichment microservice that gives SOC analysts instant context and triage guidance for faster incident response.",
  },
  "attck-tagger": {
    title: "ATT&CK Tagger — Explainable MITRE ATT&CK Event Tagging",
    description:
      "Open-source threat-detection enrichment that maps events to MITRE ATT&CK with confidence scores, so analysts see why an event matters.",
  },
  rareguard: {
    title: "RareGuard — Anomaly Detection for Rare Security Events",
    description:
      "Research-grade anomaly detection that surfaces rare, dangerous security events with statistical rigour analysts can stand behind.",
  },
};

