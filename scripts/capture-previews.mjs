// Captures fresh previews of the live client sites listed in previews.config.mjs:
//
//   poster   1440×810 hero at 2× → public/previews/<id>-poster.<hash>{,-640}.{avif,webp}
//   trailer  a smooth scroll-through of the whole page, the way a visitor would
//            scroll it → public/previews/<id>.<hash>.{webm,mp4} (960×540, 30 fps)
//   mobile   390-wide full page at 2× → public/previews/<id>-mobile.<hash>.{avif,webp}
//   og       1200×630 social card cut from the poster → public/previews/og-<id>.<hash>.jpg
//
// Raw captures (full-page PNGs at 1440 and 390, the poster PNG) are kept in
// previews-raw/<id>/ (git-ignored). src/data/previews.json is updated in place,
// so one site can be refreshed without touching the others.
//
//   npm run previews                       # every site
//   npm run previews -- riad-jabador       # just these ids
//   npm run previews -- --list             # show targets + last capture
//   flags: --headed  --keep-frames  --no-mobile
//
// Needs Google Chrome or Microsoft Edge installed (Playwright's own Chromium has
// no H.264, so sites with MP4 hero videos would record as blank boxes) and
// ffmpeg on PATH (VP9 + x264).
import { chromium } from "playwright";
import sharp from "sharp";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, unlinkSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import { TARGETS } from "./previews.config.mjs";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public", "previews");
const RAW_DIR = path.join(ROOT, "previews-raw");
const MANIFEST = path.join(ROOT, "src", "data", "previews.json");

const DESKTOP = { width: 1440, height: 810 }; // 16:9 — the cards are aspect-video
const MOBILE = { width: 390, height: 844 };
const TRAILER = { width: 960, height: 540, fps: 30 };
const BUDGET = { webm: 1_300_000, mp4: 1_900_000 }; // bytes per trailer
const HOLD_TOP_MS = 1600;
const HOLD_END_MS = 1100;
const POSTER_SIZES = [["", 1600], ["-640", 640]];
const MOBILE_WIDTH = 520; // shipped width of the mobile full-page (phone frame ≈ 260 css px)
const WEBP_MAX = 16_000; // WebP's hard limit is 16383 px per side

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const ids = args.filter((a) => !a.startsWith("--"));

let browser;
const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};

if (flags.has("--list")) {
  for (const t of TARGETS) {
    const m = manifest[t.id];
    console.log(`${t.id.padEnd(22)} ${t.url.padEnd(48)} ${m ? `captured ${m.capturedAt}` : "never captured"}`);
  }
  process.exit(0);
}

const unknown = ids.filter((id) => !TARGETS.some((t) => t.id === id));
if (unknown.length) {
  console.error(`Unknown id(s): ${unknown.join(", ")}. Known: ${TARGETS.map((t) => t.id).join(", ")}`);
  process.exit(1);
}
const targets = ids.length ? TARGETS.filter((t) => ids.includes(t.id)) : TARGETS;

// ───────────────────────────────────────────────────────────────────────────

async function launchBrowser() {
  const headless = !flags.has("--headed");
  const common = {
    headless,
    args: ["--autoplay-policy=no-user-gesture-required", "--hide-scrollbars", "--force-color-profile=srgb"],
  };
  for (const channel of ["chrome", "msedge"]) {
    try {
      const b = await chromium.launch({ ...common, channel });
      console.log(`browser: ${channel} ${b.version()}`);
      return b;
    } catch {
      /* try the next one */
    }
  }
  console.warn("⚠ Chrome/Edge not found — using Playwright Chromium (no H.264: MP4 hero videos will not play)");
  return chromium.launch(common);
}

async function captureTarget(target) {
  const raw = path.join(RAW_DIR, target.id);
  rmSync(raw, { recursive: true, force: true });
  mkdirSync(raw, { recursive: true });
  const framesDir = path.join(raw, "frames");
  mkdirSync(framesDir);

  // 1) desktop context at 1×: warm the cache, full-page shot, then record
  const desktop = await browser.newContext({
    viewport: DESKTOP,
    deviceScaleFactor: 1,
    locale: target.locale ?? "en-US",
  });
  let pageHeight;
  let recording;
  try {
    const page = await desktop.newPage();
    await open(page, target);
    await warmUp(page);
    pageHeight = await page.evaluate(() => scrollRoot().scrollHeight);
    await page.screenshot({ path: path.join(raw, "desktop-full.png"), fullPage: true, timeout: 120_000 });
    console.log(`  desktop full page ${DESKTOP.width}×${pageHeight}`);

    // fresh DOM (scroll animations reset) with every lazy asset already cached
    await open(page, target, { reload: true });
    await settleHero(page, target);
    recording = await recordScroll(page, target, framesDir);
  } finally {
    await desktop.close();
  }

  // 2) poster at 2× — same viewport, settled hero
  const hi = await browser.newContext({ viewport: DESKTOP, deviceScaleFactor: 2, locale: target.locale ?? "en-US" });
  const posterPng = path.join(raw, "poster@2x.png");
  try {
    const page = await hi.newPage();
    await open(page, target);
    await settleHero(page, target);
    await page.screenshot({ path: posterPng });
  } finally {
    await hi.close();
  }

  // 3) mobile full page at 2×
  const mobilePng = path.join(raw, "mobile-full.png");
  if (!flags.has("--no-mobile")) {
    const mobile = await browser.newContext({
      viewport: MOBILE,
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      locale: target.locale ?? "en-US",
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
    });
    try {
      const page = await mobile.newPage();
      await open(page, target);
      await warmUp(page);
      await page.screenshot({ path: mobilePng, fullPage: true, timeout: 120_000 });
    } finally {
      await mobile.close();
    }
  }

  // 4) encode + publish
  const old = manifest[target.id];
  const out = { url: target.url, capturedAt: new Date().toISOString().slice(0, 10), pageHeight };
  if (target.deliverableOf) out.deliverableOf = target.deliverableOf;

  const trailer = encodeTrailer(recording, raw);
  out.duration = trailer.duration;
  out.fps = recording.fps;
  out.webm = publish(trailer.webm, `${target.id}`, ".webm");
  out.mp4 = publish(trailer.mp4, `${target.id}`, ".mp4");
  out.bytes = { webm: statSync(trailer.webm).size, mp4: statSync(trailer.mp4).size };

  out.poster = await publishPoster(posterPng, target.id);
  out.og = await publishOg(posterPng, target.id);
  if (existsSync(mobilePng)) Object.assign(out, await publishMobile(mobilePng, target.id));

  removeStale(target.id, old, out);
  if (!flags.has("--keep-frames")) rmSync(framesDir, { recursive: true, force: true });
  return out;
}

// ── page preparation ──────────────────────────────────────────────────────

/** Everything injected into the page: consent + chat-widget handling, scroll root. */
const PAGE_HELPERS = () => {
  window.scrollRoot = () => {
    const se = document.scrollingElement || document.documentElement;
    if (se.scrollHeight > innerHeight + 4) return se;
    // sites that scroll an inner container instead of the document
    let best = se;
    for (const el of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(el);
      if (!/(auto|scroll)/.test(cs.overflowY)) continue;
      if (el.scrollHeight > el.clientHeight + 40 && el.clientHeight > innerHeight * 0.6 && el.scrollHeight > best.scrollHeight) best = el;
    }
    return best;
  };

  const ACCEPT =
    /^(accept|accept all|accept all cookies|accept cookies|allow all|allow cookies|allow all cookies|i agree|agree|agree and close|got it|ok|okay|understood|j'accepte|accepter|tout accepter|accepter tout|accepter et fermer|aceptar|aceptar todo|aceptar todas|accetta|accetta tutto|accetta tutti|alle akzeptieren|akzeptieren)$/i;
  const CONSENT_HINT = /cookie|consent|gdpr|rgpd|cmp|privacy|onetrust|cookiebot|didomi|tarteaucitron|cky|cmplz|termly|osano|iubenda|klaro/i;

  window.__dismissConsent = () => {
    const known = [
      "#onetrust-accept-btn-handler",
      "#CybotCookiebotDialogBodyLevelButtonLevelOptinAllowAll",
      "#CybotCookiebotDialogBodyButtonAccept",
      "#didomi-notice-agree-button",
      ".cky-btn-accept",
      ".cmplz-accept",
      "#tarteaucitronPersonalize2",
      ".iubenda-cs-accept-btn",
      ".klaro .cm-btn-success",
      "[data-cookiefirst-action='accept']",
      "#cookie-accept",
      "#accept-cookies",
    ];
    let clicked = 0;
    for (const sel of known) {
      const el = document.querySelector(sel);
      if (el && el.offsetParent !== null) {
        el.click();
        clicked++;
      }
    }
    const candidates = document.querySelectorAll("button, a, [role=button], input[type=button], input[type=submit]");
    for (const el of candidates) {
      const label = (el.innerText || el.value || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ");
      if (!label || label.length > 40 || !ACCEPT.test(label)) continue;
      let node = el;
      let inConsent = false;
      for (let i = 0; node && i < 8; i++, node = node.parentElement) {
        const sig = `${node.id} ${typeof node.className === "string" ? node.className : ""} ${node.getAttribute?.("aria-label") ?? ""}`;
        if (CONSENT_HINT.test(sig) || /cookie/i.test(node.innerText?.slice(0, 600) ?? "")) {
          inConsent = true;
          break;
        }
      }
      if (inConsent && el.offsetParent !== null) {
        el.click();
        clicked++;
      }
    }
    return clicked;
  };

  // anything still floating that talks about cookies → hidden
  window.__hideConsentLeftovers = () => {
    for (const el of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(el);
      if (cs.position !== "fixed" && cs.position !== "sticky") continue;
      const sig = `${el.id} ${typeof el.className === "string" ? el.className : ""}`;
      const text = (el.innerText || "").slice(0, 800);
      if (CONSENT_HINT.test(sig) || /\bcookies?\b/i.test(text)) {
        const r = el.getBoundingClientRect();
        if (r.height < innerHeight * 0.95 || /cookie|consent/i.test(sig)) el.style.setProperty("display", "none", "important");
      }
    }
  };

  // floating chat bubbles / WhatsApp buttons: small fixed boxes near the bottom
  window.__hideWidgets = () => {
    let hidden = 0;
    for (const el of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(el);
      if (cs.position !== "fixed") continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const small = r.width < 460 && r.height < 520;
      const low = r.bottom > innerHeight - 260;
      if (!small || !low) continue;
      const html = el.outerHTML.slice(0, 4000).toLowerCase();
      const isChat =
        /wa\.me|api\.whatsapp|whatsapp|m\.me\/|messenger|tawk|crisp|intercom|tidio|drift|hubspot|zendesk|livechat|chatra|chaty|joinchat|getbutton|elfsight|zsiq|botpress|chatbot|\bchat\b/.test(html) ||
        el.tagName === "IFRAME";
      if (isChat) {
        el.style.setProperty("display", "none", "important");
        hidden++;
      }
    }
    return hidden;
  };
};

const WIDGET_CSS = `
  #tawkchat-container, .widget-visible iframe, .crisp-client, #crisp-chatbox, #intercom-container,
  .intercom-lightweight-app, .intercom-launcher, #hubspot-messages-iframe-container, #tidio-chat,
  #tidio-chat-iframe, #drift-widget, #drift-frame-controller, iframe#launcher, .fb_dialog,
  .fb-customerchat, .zsiq_floatmain, #zsiq_float, .joinchat, .wa__btn_popup, .wa__popup_chat_box,
  #chatra, .chaty-widget, .grecaptcha-badge, [id^="gb-widget"], [class*="whatsapp-float" i],
  [class*="whatsapp_float" i], [class*="floating-whatsapp" i], [class*="float-whatsapp" i],
  [class*="whatsapp-fab" i], [class*="chat-widget" i], [id*="chat-widget" i]
  { display: none !important; visibility: hidden !important; }
  html { scroll-behavior: auto !important; }
  * { caret-color: transparent !important; }
`;

async function open(page, target, { reload = false } = {}) {
  if (reload) await page.reload({ waitUntil: "load", timeout: 90_000 });
  else await page.goto(target.url, { waitUntil: "load", timeout: 90_000 });
  await page.waitForLoadState("networkidle", { timeout: 12_000 }).catch(() => {});
  await page.evaluate(PAGE_HELPERS);
  await page.addStyleTag({ content: WIDGET_CSS + (target.hide?.length ? `${target.hide.join(",")}{display:none!important}` : "") });
  await page.evaluate(() => document.fonts?.ready);
  for (const sel of target.click ?? []) await page.click(sel, { timeout: 4000 }).catch(() => {});
  // consent banners often appear a beat after load
  for (let i = 0; i < 3; i++) {
    const n = await page.evaluate(() => window.__dismissConsent());
    if (n) await page.waitForTimeout(600);
    else await page.waitForTimeout(400);
  }
  await page.evaluate(() => {
    window.__hideConsentLeftovers();
    window.__hideWidgets();
  });
}

/** Scroll the whole page slowly so lazy images, videos and reveal animations load. */
async function warmUp(page) {
  await page.evaluate(async () => {
    const root = scrollRoot();
    const step = Math.round(innerHeight * 0.45);
    for (let y = 0; y < root.scrollHeight; y += step) {
      root.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 140));
    }
    root.scrollTo({ top: root.scrollHeight, behavior: "instant" });
    await new Promise((r) => setTimeout(r, 600));
    const pending = () => [...document.images].filter((img) => !img.complete);
    const until = Date.now() + 8000;
    while (pending().length && Date.now() < until) await new Promise((r) => setTimeout(r, 250));
    window.__hideWidgets();
    window.__hideConsentLeftovers();
    root.scrollTo({ top: 0, behavior: "instant" });
  });
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(700);
}

/** Wait until the first viewport stops changing (fonts, intro loaders, hero animations). */
async function settleHero(page, target) {
  await page.evaluate(() => document.fonts?.ready);
  const deadline = Date.now() + 9000;
  let prev = null;
  let calm = 0;
  await page.waitForTimeout(500);
  while (Date.now() < deadline) {
    const shot = await page.screenshot({ type: "jpeg", quality: 60 });
    const { data } = await sharp(shot).resize(96, 54, { fit: "fill" }).greyscale().raw().toBuffer({ resolveWithObject: true });
    if (prev) {
      let diff = 0;
      for (let i = 0; i < data.length; i++) diff += Math.abs(data[i] - prev[i]);
      diff /= data.length;
      calm = diff < 1.2 ? calm + 1 : 0;
      if (calm >= 2) break;
    }
    prev = data;
    await page.waitForTimeout(300);
  }
  await page.evaluate(() => {
    window.__hideWidgets();
    window.__hideConsentLeftovers();
  });
  if (target.settleMs) await page.waitForTimeout(target.settleMs);
}

// ── the recording ─────────────────────────────────────────────────────────

async function recordScroll(page, target, framesDir) {
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  let writing = Promise.resolve();
  cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
    const file = path.join(framesDir, `f${String(frames.length).padStart(5, "0")}.jpg`);
    frames.push({ file, t: metadata.timestamp });
    const buf = Buffer.from(data, "base64");
    writing = writing.then(() => writeFileSync(file, buf));
  });

  await cdp.send("Page.startScreencast", {
    format: "jpeg",
    quality: 92,
    maxWidth: DESKTOP.width,
    maxHeight: DESKTOP.height,
    everyNthFrame: 1,
  });
  const t0 = Date.now() / 1000;
  await page.waitForTimeout(HOLD_TOP_MS);

  const mode = target.scroll ?? "native";
  const maxScrollMs = target.maxScrollMs ?? 17_000;
  let moved = false;
  if (mode === "native") {
    moved = await page.evaluate(choreography, { maxScrollMs });
  }
  if (!moved) {
    if (mode === "native") console.log("  native scroll did not move the page — falling back to wheel");
    await wheelScroll(page, maxScrollMs);
  }

  await page.waitForTimeout(HOLD_END_MS);
  const t1 = Date.now() / 1000;
  await cdp.send("Page.stopScreencast");
  await writing;
  await cdp.detach().catch(() => {});

  if (frames.length < 10) throw new Error(`only ${frames.length} frames captured`);
  const duration = t1 - t0;
  // frames only arrive when pixels change; measure the rate during motion
  const moving = frames.filter((f) => f.t > frames[0].t + HOLD_TOP_MS / 1000 && f.t < t1 - HOLD_END_MS / 1000);
  const span = moving.length > 1 ? moving.at(-1).t - moving[0].t : 1;
  const fps = Math.round(moving.length / span);
  return { frames, start: frames[0].t, end: Math.max(t1, frames.at(-1).t + 0.05), duration, fps };
}

/**
 * Runs inside the page. Scrolls top → bottom in visitor-like "flicks": each one
 * eases about one screen down, then dwells for a beat so reveal animations can
 * play. Earlier flicks are slower (people read the top of a page); the pace
 * picks up further down so long pages still fit the time budget.
 */
function choreography({ maxScrollMs }) {
  return new Promise((resolve) => {
    const root = scrollRoot();
    const vh = innerHeight;
    const total = () => Math.max(0, root.scrollHeight - vh);
    const start = root.scrollTop;
    if (total() < 10) return resolve(false);

    const stepPx = vh * 0.85;
    let steps = Math.max(1, Math.round(total() / stepPx));
    const weight = (i) => 1.45 - 0.65 * (i / Math.max(1, steps - 1)); // slow → fast
    let weights = Array.from({ length: steps }, (_, i) => weight(i));
    let sum = weights.reduce((a, b) => a + b, 0);
    let unit = Math.min(1150 / 1.45, maxScrollMs / sum); // ms per weight unit; ≤1.15s per flick
    if (unit * 0.8 < 560 / 1.45) {
      // very long page: fewer, longer flicks rather than frantic short ones
      steps = Math.max(1, Math.floor(maxScrollMs / 700));
      weights = Array.from({ length: steps }, () => 1);
      sum = steps;
      unit = maxScrollMs / sum;
    }
    const plan = weights.map((w, i) => ({ ms: w * unit, to: (i + 1) / steps }));
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

    let idx = 0;
    let from = start;
    let segStart = performance.now();
    const tick = (now) => {
      const seg = plan[idx];
      const moveMs = seg.ms * 0.76; // the rest of the segment is the dwell
      const to = Math.min(total(), Math.round(seg.to * total()));
      const p = Math.min(1, (now - segStart) / moveMs);
      root.scrollTo({ top: from + (to - from) * ease(p), behavior: "instant" });
      if (now - segStart >= seg.ms) {
        idx++;
        from = to;
        segStart = now;
        if (idx >= plan.length) {
          root.scrollTo({ top: total(), behavior: "instant" });
          return resolve(root.scrollTop > start + 10);
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/** Fallback for scroll-jacked sites: real wheel events, eased per flick. */
async function wheelScroll(page, maxScrollMs) {
  const { height, vh } = await page.evaluate(() => ({ height: scrollRoot().scrollHeight, vh: innerHeight }));
  await page.mouse.move(DESKTOP.width / 2, DESKTOP.height / 2);
  const steps = Math.max(1, Math.round((height - vh) / (vh * 0.85)));
  const per = Math.min(1100, maxScrollMs / steps);
  for (let i = 0; i < steps; i++) {
    const ticks = 14;
    for (let k = 0; k < ticks; k++) {
      await page.mouse.wheel(0, (vh * 0.85) / ticks);
      await page.waitForTimeout((per * 0.7) / ticks);
    }
    await page.waitForTimeout(per * 0.3);
  }
}

// ── encoding ──────────────────────────────────────────────────────────────

function encodeTrailer(rec, raw) {
  // the list lives next to the frames: concat resolves entries relative to it
  const list = path.join(path.dirname(rec.frames[0].file), "frames.ffconcat");
  const lines = ["ffconcat version 1.0"];
  rec.frames.forEach((f, i) => {
    const next = i + 1 < rec.frames.length ? rec.frames[i + 1].t : rec.end;
    lines.push(`file '${path.basename(f.file)}'`, `duration ${Math.max(0.001, next - f.t).toFixed(4)}`);
  });
  lines.push(`file '${path.basename(rec.frames.at(-1).file)}'`);
  writeFileSync(list, lines.join("\n"));

  const duration = rec.end - rec.start;
  // JPEG frames are full-range BT.601; browsers want limited-range BT.709
  // (a full-range VP9 once failed to decode in Chrome — see the hero reel notes)
  const vf = [
    `fps=${TRAILER.fps}`,
    `scale=${TRAILER.width}:${TRAILER.height}:flags=lanczos:in_color_matrix=bt601:out_color_matrix=bt709:in_range=pc:out_range=tv`,
    "format=yuv420p",
  ].join(",");
  const color = ["-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"];
  const input = ["-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-vf", vf, "-an"];

  const webm = path.join(raw, "trailer.webm");
  const mp4 = path.join(raw, "trailer.mp4");
  const passlog = path.join(raw, "vp9pass");

  const encodeWebm = (scale) => {
    const kbps = Math.floor(((BUDGET.webm * 8) / duration / 1000) * 0.9 * scale);
    const vp9 = ["-c:v", "libvpx-vp9", "-b:v", `${kbps}k`, "-crf", "33", "-row-mt", "1", "-tile-columns", "1", "-g", "150", "-auto-alt-ref", "1", "-lag-in-frames", "25", "-passlogfile", passlog, ...color];
    ffmpeg([...input, ...vp9, "-pass", "1", "-deadline", "good", "-cpu-used", "4", "-f", "null", "-"]);
    ffmpeg([...input, ...vp9, "-pass", "2", "-deadline", "good", "-cpu-used", "2", webm]);
  };
  const encodeMp4 = (scale) => {
    const kbps = Math.floor(((BUDGET.mp4 * 8) / duration / 1000) * 0.9 * scale);
    ffmpeg([
      ...input, "-c:v", "libx264", "-preset", "slow", "-crf", "25", "-maxrate", `${kbps}k`, "-bufsize", `${kbps * 2}k`,
      "-profile:v", "high", "-level", "4.0", "-pix_fmt", "yuv420p", "-g", "60", ...color, "-movflags", "+faststart", mp4,
    ]);
  };

  for (const [file, encode, budget] of [[webm, encodeWebm, BUDGET.webm], [mp4, encodeMp4, BUDGET.mp4]]) {
    encode(1);
    if (statSync(file).size > budget) encode(0.8);
    if (statSync(file).size > budget) console.warn(`  ⚠ ${path.basename(file)} ${kb(statSync(file).size)} is over budget`);
  }
  for (const f of readdirSync(raw)) if (f.startsWith("vp9pass")) unlinkSync(path.join(raw, f));
  return { webm, mp4, duration: Math.round(duration * 10) / 10 };
}

function ffmpeg(argv) {
  const r = spawnSync("ffmpeg", argv, { stdio: ["ignore", "inherit", "inherit"], cwd: RAW_DIR });
  if (r.status !== 0) throw new Error(`ffmpeg failed (${r.status}): ffmpeg ${argv.join(" ")}`);
}

function ensureFfmpeg() {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-encoders"], { encoding: "utf8" });
  if (r.status !== 0) throw new Error("ffmpeg not found on PATH");
  for (const enc of ["libvpx-vp9", "libx264"]) if (!r.stdout.includes(enc)) throw new Error(`ffmpeg lacks ${enc}`);
}

// ── stills ────────────────────────────────────────────────────────────────

async function publishPoster(png, id) {
  const tmp = {};
  for (const [suffix, width] of POSTER_SIZES) {
    const height = Math.round((width * 9) / 16);
    const pipe = () => sharp(png).resize(width, height, { fit: "cover", position: "top" });
    tmp[`${suffix}.avif`] = await pipe().avif({ quality: 52, effort: 6 }).toBuffer();
    tmp[`${suffix}.webp`] = await pipe().webp({ quality: 76, effort: 6 }).toBuffer();
  }
  const hash = hashOf(tmp[".webp"]);
  for (const [key, buf] of Object.entries(tmp)) {
    const [suffix, ext] = [key.slice(0, key.lastIndexOf(".")), key.slice(key.lastIndexOf("."))];
    writeFileSync(path.join(PUBLIC_DIR, `${id}-poster.${hash}${suffix}${ext}`), buf);
  }
  return `/previews/${id}-poster.${hash}.webp`;
}

async function publishMobile(png, id) {
  const meta = await sharp(png).metadata();
  const scale = MOBILE_WIDTH / meta.width;
  const fullHeight = Math.round(meta.height * scale);
  const height = Math.min(fullHeight, WEBP_MAX);
  const pipe = () =>
    sharp(png, { limitInputPixels: false })
      .resize(MOBILE_WIDTH, fullHeight)
      .extract({ left: 0, top: 0, width: MOBILE_WIDTH, height });
  const webp = await pipe().webp({ quality: 70, effort: 6 }).toBuffer();
  const avif = await pipe().avif({ quality: 48, effort: 4 }).toBuffer();
  const hash = hashOf(webp);
  writeFileSync(path.join(PUBLIC_DIR, `${id}-mobile.${hash}.webp`), webp);
  writeFileSync(path.join(PUBLIC_DIR, `${id}-mobile.${hash}.avif`), avif);
  return { mobile: `/previews/${id}-mobile.${hash}.webp`, mobileWidth: MOBILE_WIDTH, mobileHeight: height };
}

/** 1200×630 JPG (WebP/AVIF unfurl unreliably): the poster, a floor gradient and the AZ mark. */
async function publishOg(png, id) {
  const W = 1200;
  const H = 630;
  const shade = Buffer.from(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.55" stop-color="#141414" stop-opacity="0"/>
        <stop offset="1" stop-color="#141414" stop-opacity="0.82"/>
      </linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#g)"/>
      <rect x="0" y="${H - 8}" width="${W}" height="8" fill="#E50914"/>
    </svg>`,
  );
  const MARK = 56;
  const mark = await sharp(path.join(ROOT, "public", "favicons", "android-chrome-192x192.png")).resize(MARK, MARK).toBuffer();
  const buf = await sharp(png)
    .resize(W, Math.round((W * 9) / 16))
    .extract({ left: 0, top: 0, width: W, height: H })
    .composite([
      { input: shade, top: 0, left: 0 },
      { input: mark, top: H - 8 - MARK - 20, left: W - MARK - 24 },
    ])
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
  const hash = hashOf(buf);
  writeFileSync(path.join(PUBLIC_DIR, `og-${id}.${hash}.jpg`), buf);
  return `/previews/og-${id}.${hash}.jpg`;
}

// ── bookkeeping ───────────────────────────────────────────────────────────

function hashOf(buf) {
  return createHash("sha256").update(buf).digest("hex").slice(0, 8);
}

/** Copy a file into public/previews under a content hash; returns its URL. */
function publish(file, stem, ext) {
  const buf = readFileSync(file);
  const name = `${stem}.${hashOf(buf)}${ext}`;
  writeFileSync(path.join(PUBLIC_DIR, name), buf);
  return `/previews/${name}`;
}

/** Delete this id's files that the new manifest entry no longer references. */
function removeStale(id, _old, fresh) {
  const keep = new Set();
  for (const v of Object.values(fresh)) {
    if (typeof v !== "string" || !v.startsWith("/previews/")) continue;
    const base = path.basename(v);
    keep.add(base);
    const m = /^(.*)\.(webp)$/.exec(base);
    if (m) {
      keep.add(`${m[1]}.avif`);
      keep.add(`${m[1]}-640.webp`);
      keep.add(`${m[1]}-640.avif`);
    }
  }
  const mine = new RegExp(`^(og-)?${id.replace(/[-]/g, "\\-")}(-poster|-mobile)?\\.[0-9a-f]{8}`);
  for (const f of readdirSync(PUBLIC_DIR)) if (mine.test(f) && !keep.has(f)) unlinkSync(path.join(PUBLIC_DIR, f));
}

function writeManifest() {
  const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(MANIFEST, `${JSON.stringify(sorted, null, 2)}\n`);
}

function kb(n) {
  return `${Math.round(n / 1024)} KB`;
}

async function main() {
  ensureFfmpeg();
  mkdirSync(PUBLIC_DIR, { recursive: true });
  mkdirSync(RAW_DIR, { recursive: true });

  browser = await launchBrowser();
  const report = [];
  try {
    for (const target of targets) {
      const started = Date.now();
      console.log(`\n▶ ${target.id}  ${target.url}`);
      try {
        const entry = await captureTarget(target);
        manifest[target.id] = entry;
        writeManifest();
        const secs = ((Date.now() - started) / 1000).toFixed(0);
        report.push({ id: target.id, ok: true, entry, secs });
        console.log(
          `  ✓ ${entry.duration.toFixed(1)}s trailer · webm ${kb(entry.bytes.webm)} · mp4 ${kb(entry.bytes.mp4)} · ${entry.fps} fps captured · ${secs}s`,
        );
      } catch (err) {
        report.push({ id: target.id, ok: false, error: err.message });
        console.error(`  ✗ ${target.id}: ${err.stack ?? err.message}`);
      }
    }
  } finally {
    await browser.close();
  }

  console.log("\nSummary");
  for (const r of report) {
    console.log(
      r.ok
        ? `  ✓ ${r.id.padEnd(22)} ${r.entry.duration.toFixed(1)}s  webm ${kb(r.entry.bytes.webm)}  mp4 ${kb(r.entry.bytes.mp4)}  page ${r.entry.pageHeight}px`
        : `  ✗ ${r.id.padEnd(22)} ${r.error}`,
    );
  }
  if (report.some((r) => !r.ok)) process.exitCode = 1;
}

// last line on purpose: the helpers above are `const`s and must be initialised first
await main();
