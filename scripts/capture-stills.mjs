// Sharp full-screen stills of the newest sites, for the AZ opening on /browse.
// (The trailers are 960×540: right for a card, soft when they fill a screen.)
//   desktop 1440×810 at 2× → 2560 wide · mobile 390×844 at 3× → 1170 wide
//   → public/stills/<id>-{d,m}<n>.<hash>.{avif,webp} + src/data/stills.json
//
//   node scripts/capture-stills.mjs [id…]
//
// `at` = where to stop, as a fraction of the page's scroll length.
import { chromium } from "playwright";
import sharp from "sharp";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";

const SHOTS = {
  "kite-fun-morocco": { url: "https://www.kitefunmorocco.com", d: [0, 0.107, 0.213], m: [0, 0.107, 0.2] },
  "mahal-productions": { url: "https://www.mahalfilms-productions.com", d: [0, 0.2, 0.32], m: [0, 0.13, 0.24] },
  "idol-trans": { url: "https://idol-trans.com", d: [0, 0.64, 0.213], m: [0, 0.1, 0.2] },
  "morocco-travel-4x4": { url: "https://moroccotravel4x4.com", d: [0, 0.107, 0.22], m: [0, 0.12, 0.25] },
};
const VIEW = {
  d: { ctx: { viewport: { width: 1440, height: 810 }, deviceScaleFactor: 2 }, width: 2560 },
  m: { ctx: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, width: 1170 },
};
const DIR = "public/stills";
const MANIFEST = "src/data/stills.json";
mkdirSync(DIR, { recursive: true });
const data = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SHOTS);
const browser = await chromium.launch({ channel: "chrome" });

async function capture(id, kind) {
  const { url } = SHOTS[id];
  const page = await (await browser.newContext({ ...VIEW[kind].ctx, locale: "en-US" })).newPage();
  await page.goto(url, { waitUntil: "load", timeout: 45_000 }).catch(() => {});
  await page.waitForTimeout(2500);
  const length = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const files = [];
  // top to bottom, so pinned and scroll-revealed sections build the way they do for a visitor
  const order = SHOTS[id][kind].map((at, i) => ({ at, i })).sort((a, b) => a.at - b.at);
  let y = 0;
  for (const { at, i } of order) {
    const to = Math.round(at * length);
    while (y < to) {
      y = Math.min(to, y + 250);
      await page.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), y);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(1600);
    const png = await page.screenshot();
    const img = sharp(png).resize({ width: VIEW[kind].width });
    const avif = await img.clone().avif({ quality: 58, effort: 5 }).toBuffer();
    const webp = await img.clone().webp({ quality: 80, effort: 5 }).toBuffer();
    const base = `${id}-${kind}${i}.${createHash("sha256").update(avif).digest("hex").slice(0, 8)}`;
    for (const f of readdirSync(DIR)) if (f.startsWith(`${id}-${kind}${i}.`)) unlinkSync(`${DIR}/${f}`);
    writeFileSync(`${DIR}/${base}.avif`, avif);
    writeFileSync(`${DIR}/${base}.webp`, webp);
    files[i] = `/stills/${base}.webp`;
    console.log(base, `${Math.round(avif.length / 1024)} KB`);
  }
  await page.close();
  return files;
}
await Promise.all(ids.map(async (id) => {
  const [d, m] = await Promise.all([capture(id, "d"), capture(id, "m")]);
  data[id] = { desktop: d, mobile: m };
}));
await browser.close();
writeFileSync(MANIFEST, `${JSON.stringify(data, null, 2)}\n`);
