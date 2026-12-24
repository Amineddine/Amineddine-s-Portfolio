// Renders the 3D card art (scripts/art) in Chrome and writes, per id:
//   public/art/<id>-card.<hash>{,-640}.{avif,webp}   with the title, for cards
//   public/art/<id>.<hash>{,-640}.{avif,webp}        without it, for the open title
// and src/data/art.json.
//
//   node scripts/build-art.mjs                 # everything
//   node scripts/build-art.mjs mcphantom       # just these
//   node scripts/build-art.mjs --draft=dir …   # quick JPEGs into dir, nothing published
//   node scripts/build-art.mjs --film          # the "Why hire me" film → public/hire.<hash>.mp4
import { chromium } from "playwright";
import sharp from "sharp";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";

const args = process.argv.slice(2);
const draft = args.find((a) => a.startsWith("--draft="))?.slice(8);
const film = args.includes("--film");
const only = args.filter((a) => !a.startsWith("--"));
const TYPES = { ".js": "text/javascript", ".html": "text/html", ".webp": "image/webp", ".json": "application/json" };
const root = process.cwd();
const server = createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!file.startsWith(root) || !existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
page.on("pageerror", (e) => console.error("page:", e.message));
page.on("console", (m) => m.type() === "error" && console.error("page:", m.text()));
await page.goto(`http://127.0.0.1:${server.address().port}/scripts/art/index.html`);
await page.waitForFunction(() => window.ready, null, { timeout: 30_000 });
const bytes = (url) => Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
const hash = (b) => createHash("sha256").update(b).digest("hex").slice(0, 8);

if (film) {
  const { FILM } = await import("./art/film.mjs");
  const { W, H, FPS, SAMPLES, BEATS } = FILM;
  const step = draft ? Math.round(FPS / 2) : 1;
  const out = draft ? null : "public/hire.tmp.mp4";
  const ff = out && spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", `${FPS}`, "-i", "-",
    "-vf", "scale=in_range=full:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-movflags", "+faststart", "-an", out], { stdio: ["pipe", "inherit", "inherit"] });
  let n = 0;
  for (const beat of BEATS) {
    const frames = Math.round(beat.seconds * FPS);
    for (let i = 0; i < frames; i += step) {
      const k = i / (frames - 1);
      const push = beat.push.from.map((v, a) => v + (beat.push.to[a] - v) * k);
      const jpg = bytes(await page.evaluate(([id, o]) => window.frame(id, o), [beat.set, { W, H, samples: draft ? 8 : SAMPLES, t: k, push, dt: 0.5 / frames }]));
      if (draft) writeFileSync(path.join(draft, `f${String(n).padStart(2, "0")}.jpg`), jpg);
      else if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once("drain", r));
      n += 1;
    }
    console.log(beat.set, frames);
  }
  if (ff) {
    ff.stdin.end();
    await new Promise((r) => ff.once("close", r));
    const b = readFileSync(out);
    for (const f of readdirSync("public")) if (/^hire\.[0-9a-f]{8}\.mp4$/.test(f)) unlinkSync(`public/${f}`);
    writeFileSync(`public/hire.${hash(b)}.mp4`, b);
    unlinkSync(out);
    console.log(`/hire.${hash(b)}.mp4`, `${Math.round(b.length / 1024)} KB`);
  }
} else {
  const manifest = existsSync("src/data/art.json") ? JSON.parse(readFileSync("src/data/art.json", "utf8")) : {};
  if (!draft) mkdirSync("public/art", { recursive: true });
  const ids = only.length ? only : (await page.evaluate(() => window.ids)).filter((id) => !id.startsWith("film-"));
  for (const id of ids) {
    const r = await page.evaluate(([i, o]) => window.still(i, o), [id, draft ? { W: 800, H: 450, samples: 40 } : { samples: 160 }]);
    if (draft) {
      await sharp(bytes(r.card ?? r.art)).jpeg({ quality: 88 }).toFile(path.join(draft, `a-${id}.jpg`));
      continue;
    }
    const made = {};
    for (const f of readdirSync("public/art")) if (f.replace(/\.[0-9a-f]{8}.*$/, "").replace(/-card$/, "") === id) unlinkSync(`public/art/${f}`);
    for (const [key, name] of [["art", id], ["card", `${id}-card`]]) {
      const png = bytes(r[key]);
      const base = `art/${name}.${hash(png)}`;
      await Promise.all([["", 1600], ["-640", 640]].flatMap(([s, width]) => [
        sharp(png).resize({ width }).avif({ quality: 58, effort: 5 }).toFile(`public/${base}${s}.avif`),
        sharp(png).resize({ width }).webp({ quality: 80, effort: 5 }).toFile(`public/${base}${s}.webp`),
      ]));
      made[key] = `/${base}.webp`;
    }
    manifest[id] = made;
    console.log(id);
  }
  if (!draft) writeFileSync("src/data/art.json", `${JSON.stringify(manifest, null, 2)}\n`);
}
await browser.close();
server.close();
