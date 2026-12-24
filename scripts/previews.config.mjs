// Live sites that get a captured preview (poster + scroll-through trailer +
// mobile full-page + OG card). `id` is the catalog id, or a deliverable key for
// extra sites shipped under one title (see `deliverableOf`).
//
// Per-site options (all optional):
//   locale        Accept-Language / navigator.language for the visit (default "en-US")
//   hide          extra CSS selectors to hide (popups, promo bars, …)
//   click         CSS selectors to click once after load (e.g. a language splash)
//   settleMs      extra wait after the hero looks stable (slow intro animations)
//   scroll        "native" (default) or "wheel" for scroll-jacked sites
//   maxScrollMs   cap on the scroll part of the trailer (default 17000)
//
// Run:  npm run previews                  # every site
//       npm run previews -- riad-jabador  # one (or several) by id
//       npm run previews -- --list
export const TARGETS = [
  { id: "kite-fun-morocco", url: "https://www.kitefunmorocco.com/en" },
  { id: "moroccan-mirage", url: "https://www.moroccanmirage.com/" },
  { id: "tawada-desert-camp", url: "https://www.tawadadesertcamp.com/" },
  { id: "morocco-transit", url: "https://moroccotransit.vercel.app/en" },
  { id: "riad-jabador", url: "https://www.riadjabador.com/" },
  { id: "morocco-travel-4x4", url: "https://moroccotravel4x4.com/" },
  { id: "idol-trans", url: "https://idol-trans.com/" },
  { id: "izil-morocco", url: "https://izil-morocco.vercel.app/" },
  { id: "palais-andara", url: "https://palais-andara-excursions.vercel.app/" },
  { id: "palais-andara-menu", url: "https://andara-menu.vercel.app/", deliverableOf: "palais-andara" },
  { id: "mahal-productions", url: "https://www.mahalfilms-productions.com/" },
  { id: "weframe-media", url: "https://www.weframemedia.com/" },
  { id: "the-seven-saints", url: "https://ornate-marigold-5e0674.netlify.app/" },
  { id: "automate", url: "https://www.automate.ma/" },
  { id: "visitare-il-marocco", url: "https://www.visitareilmarocco.com/", locale: "it-IT" },
  // Offline as of 2026-11-27 — add back with the new URL when the client has one:
  //   gogestion (gogestion-dusky.vercel.app → 404)
  //   groupe-scolaire-badry (groupescolairebadry.ma no longer resolves)
];
