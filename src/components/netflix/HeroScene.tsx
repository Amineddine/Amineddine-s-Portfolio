"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { CatalogItem } from "@/lib/types";
import KiteScene from "./KiteScene";

// One live, playable scene per spotlight title, all drawn on canvas in the same
// sundown red as the Kite Fun premiere. Each acts out what the project does:
//   phantom  the MCPhantom gate: your data passes, secrets shatter
//   market   the trading assistant: price meets your risk limit and stops
//   rules    SigmaPack: loose Sigma rules compile into one pack
//   matrix   ATT&CK Tagger: events land on a technique and get a confidence
export type SceneId = NonNullable<CatalogItem["heroScene"]>;

interface Env {
  W: number;
  H: number;
  t: number;
  /** pointer, or a slow drift when nobody is steering */
  px: number;
  py: number;
  /** the stage: right of the copy on desktop, above it on phones */
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  u: number;
}
interface Scene {
  step(dt: number, e: Env): void;
  draw(c: CanvasRenderingContext2D, e: Env): void;
  press(e: Env): void;
}
interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

const TAU = Math.PI * 2;
const RED = "#e50914";
const GOLD = "#fdb515";
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const display = (px: number) => `${px}px "Bebas Neue", Impact, sans-serif`;

function sparks() {
  let list: Spark[] = [];
  return {
    burst(x: number, y: number, n: number, power: number) {
      for (let i = 0; i < n; i += 1) {
        const a = Math.random() * TAU;
        const v = power * rnd(0.3, 1);
        list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1 });
      }
    },
    step(dt: number) {
      for (const s of list) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 160 * dt;
        s.life -= dt * 1.5;
      }
      list = list.filter((s) => s.life > 0).slice(-220);
    },
    draw(c: CanvasRenderingContext2D, u: number, color = "255,90,70") {
      for (const s of list) {
        c.fillStyle = `rgba(${color},${s.life})`;
        c.fillRect(s.x, s.y, 3 * u, 3 * u);
      }
    },
  };
}

function backdrop(c: CanvasRenderingContext2D, e: Env, gx: number, gy: number, tint: string) {
  const g = c.createLinearGradient(0, 0, 0, e.H);
  g.addColorStop(0, "#08070d");
  g.addColorStop(0.55, "#2a0a12");
  g.addColorStop(1, "#0d090c");
  c.fillStyle = g;
  c.fillRect(0, 0, e.W, e.H);
  const r = c.createRadialGradient(gx, gy, 0, gx, gy, e.H * 0.8);
  r.addColorStop(0, tint);
  r.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = r;
  c.fillRect(0, 0, e.W, e.H);
}

function phantom(): Scene {
  type Packet = { x: number; y: number; v: number; secret: boolean; wob: number };
  let packets: Packet[] = [];
  const fx = sparks();
  let gx = 0;
  let gy = 0;
  let blocked = 0;
  let flash = 0;
  let wave = -1;
  const SECRETS = ["API KEY", "TOKEN", ".ENV", "PASSWORD"];
  return {
    step(dt, e) {
      if (!gx) {
        gx = (e.x0 + e.x1) / 2;
        gy = (e.y0 + e.y1) / 2;
      }
      gx += (clamp(e.px, e.x0 + 60 * e.u, e.x1 - 60 * e.u) - gx) * 4 * dt;
      gy += (clamp(e.py, e.y0 + 50 * e.u, e.y1 - 40 * e.u) - gy) * 4 * dt;
      if (Math.random() < dt * 11) {
        const secret = Math.random() < 0.3;
        packets.push({ x: e.x0 - 40, y: rnd(e.y0, e.y1), v: rnd(110, 210) * e.u, secret, wob: rnd(0, 6) });
      }
      for (const p of packets) {
        const before = p.x;
        p.x += p.v * dt;
        p.y += Math.sin(e.t * 2 + p.wob) * 10 * dt;
        const hitWave = wave >= 0 && Math.hypot(p.x - gx, p.y - gy) < wave;
        if (p.secret && ((before < gx && p.x >= gx) || hitWave)) {
          fx.burst(p.x, p.y, 18, 190 * e.u);
          blocked += 1;
          flash = 1;
          p.x = 1e6;
        }
      }
      packets = packets.filter((p) => p.x < e.W + 40);
      if (wave >= 0) wave = wave > e.W * 0.6 ? -1 : wave + 900 * dt;
      flash = Math.max(0, flash - dt * 3);
      fx.step(dt);
    },
    draw(c, e) {
      const x = gx || (e.x0 + e.x1) / 2;
      const y = (gy || (e.y0 + e.y1) / 2) + Math.sin(e.t * 1.8) * 6;
      const s = e.u * 1.25;
      backdrop(c, e, x, y, `rgba(229,9,20,${0.42 + flash * 0.25})`);
      // the gate
      const beam = c.createLinearGradient(0, e.y0 - 60, 0, e.y1 + 90);
      beam.addColorStop(0, "rgba(229,9,20,0)");
      beam.addColorStop(0.5, `rgba(255,70,60,${0.55 + flash * 0.45})`);
      beam.addColorStop(1, "rgba(229,9,20,0)");
      c.fillStyle = beam;
      c.fillRect(x - 1.5, 0, 3, e.H);
      if (wave >= 0) {
        c.strokeStyle = `rgba(255,120,100,${clamp(1 - wave / (e.W * 0.6), 0, 1)})`;
        c.lineWidth = 3;
        c.beginPath();
        c.arc(x, y, wave, 0, TAU);
        c.stroke();
      }
      c.textAlign = "center";
      c.textBaseline = "middle";
      for (const p of packets) {
        if (p.secret) {
          c.font = display(17 * e.u);
          const label = SECRETS[Math.floor(p.wob * 10) % SECRETS.length];
          const w = c.measureText(label).width + 16 * e.u;
          c.fillStyle = RED;
          c.fillRect(p.x - w / 2, p.y - 12 * e.u, w, 24 * e.u);
          c.fillStyle = "#fff";
          c.fillText(label, p.x, p.y + 1);
        } else {
          c.strokeStyle = "rgba(255,255,255,0.22)";
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(p.x - 34 * e.u, p.y);
          c.lineTo(p.x, p.y);
          c.stroke();
          c.fillStyle = "rgba(255,255,255,0.85)";
          c.beginPath();
          c.arc(p.x, p.y, 3.2 * e.u, 0, TAU);
          c.fill();
        }
      }
      // the phantom
      c.save();
      c.translate(x, y);
      c.shadowColor = RED;
      c.shadowBlur = 50 * s;
      const body = c.createLinearGradient(0, -60 * s, 0, 66 * s);
      body.addColorStop(0, "#ffffff");
      body.addColorStop(1, "#ffb3a8");
      c.fillStyle = body;
      c.beginPath();
      c.moveTo(-42 * s, 52 * s);
      c.bezierCurveTo(-46 * s, -20 * s, -34 * s, -62 * s, 0, -62 * s);
      c.bezierCurveTo(34 * s, -62 * s, 46 * s, -20 * s, 42 * s, 52 * s);
      for (let i = 0; i < 4; i += 1) {
        const hx = (42 - (i + 1) * 21) * s;
        const dip = (62 + 9 * Math.sin(e.t * 5 + i * 1.6)) * s;
        c.quadraticCurveTo(hx + 10.5 * s, dip, hx, 48 * s);
      }
      c.fill();
      c.restore();
      const look = clamp((e.px - x) / 90, -1, 1) * 5 * s;
      const lookY = clamp((e.py - y) / 90, -1, 1) * 4 * s;
      c.fillStyle = "#12060a";
      for (const side of [-1, 1]) {
        c.beginPath();
        c.ellipse(x + side * 14 * s + look, y - 22 * s + lookY, 6 * s, 9 * s, 0, 0, TAU);
        c.fill();
      }
      fx.draw(c, e.u);
      c.fillStyle = "#fff";
      c.font = display(30 * e.u);
      if (blocked) c.fillText(`${blocked} BLOCKED`, x, y + 100 * s);
    },
    press() {
      wave = 0;
    },
  };
}

function market(): Scene {
  type Candle = { o: number; c: number; h: number; l: number };
  const candles: Candle[] = [];
  const fx = sparks();
  let price = 0.42;
  let drift = 0;
  let age = 0;
  let stopped = 0;
  const tick = (size: number) => {
    const cur = candles[candles.length - 1];
    price = clamp(price + (Math.random() - 0.5 + drift + (0.45 - price) * 0.16) * size, 0.03, 0.97);
    if (cur) {
      cur.c = price;
      cur.h = Math.max(cur.h, price);
      cur.l = Math.min(cur.l, price);
    }
  };
  const open = () => candles.push({ o: price, c: price, h: price, l: price });
  for (let i = 0; i < 44; i += 1) {
    open();
    for (let k = 0; k < 9; k += 1) tick(0.045);
  }
  const yOf = (v: number, e: Env) => e.y1 - v * (e.y1 - e.y0);
  return {
    step(dt, e) {
      fx.step(dt);
      drift *= Math.exp(-1.6 * dt);
      if (stopped > 0) {
        stopped -= dt;
        if (stopped <= 0) price = 0.42;
        return;
      }
      tick(1.5 * dt);
      age += dt;
      if (age > 0.55) {
        age = 0;
        open();
        if (candles.length > 60) candles.shift();
      }
      const limit = clamp(e.py, e.y0, e.y1);
      if (yOf(price, e) > limit && limit > e.y0 + (e.y1 - e.y0) * 0.45) {
        stopped = 1.6;
        fx.burst(e.x1 - 40 * e.u, limit, 40, 260 * e.u);
      }
    },
    draw(c, e) {
      const limit = clamp(e.py, e.y0 + (e.y1 - e.y0) * 0.46, e.y1);
      backdrop(c, e, e.x1, yOf(price, e), stopped > 0 ? "rgba(229,9,20,0.6)" : "rgba(200,60,20,0.36)");
      c.strokeStyle = "rgba(255,255,255,0.07)";
      c.lineWidth = 1;
      for (let i = 0; i <= 6; i += 1) {
        const y = e.y0 + ((e.y1 - e.y0) * i) / 6;
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(e.W, y);
        c.stroke();
      }
      const zone = c.createLinearGradient(0, limit, 0, e.H);
      zone.addColorStop(0, "rgba(229,9,20,0.34)");
      zone.addColorStop(0.5, "rgba(229,9,20,0)");
      c.fillStyle = zone;
      c.fillRect(0, limit, e.W, e.H - limit);
      const step = 17 * e.u;
      candles.forEach((k, i) => {
        const x = e.x1 - 40 * e.u - (candles.length - 1 - i) * step - (stopped > 0 ? 0 : (age / 0.55) * step * 0.2);
        const up = k.c >= k.o;
        c.fillStyle = up ? "#ffffff" : RED;
        c.fillRect(x - 0.8, yOf(k.h, e), 1.6, Math.max(1, yOf(k.l, e) - yOf(k.h, e)));
        const top = yOf(Math.max(k.o, k.c), e);
        c.fillRect(x - 5 * e.u, top, 10 * e.u, Math.max(2, Math.abs(yOf(k.o, e) - yOf(k.c, e))));
      });
      const y = yOf(price, e);
      c.fillStyle = "#fff";
      c.shadowColor = "#fff";
      c.shadowBlur = 24;
      c.beginPath();
      c.arc(e.x1 - 40 * e.u, y, (4 + Math.sin(e.t * 6)) * e.u, 0, TAU);
      c.fill();
      c.shadowBlur = 0;
      c.setLineDash([9, 7]);
      c.strokeStyle = GOLD;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(e.x0 - 30, limit);
      c.lineTo(e.W, limit);
      c.stroke();
      c.setLineDash([]);
      c.textAlign = "left";
      c.textBaseline = "alphabetic";
      c.font = display(24 * e.u);
      c.fillStyle = GOLD;
      c.fillText("RISK LIMIT", e.x0, limit - 9 * e.u);
      fx.draw(c, e.u, "255,190,90");
      if (stopped > 0) {
        c.textAlign = "center";
        c.font = display(74 * e.u);
        c.fillStyle = `rgba(255,255,255,${clamp(stopped * 2, 0, 1)})`;
        c.fillText("STOP TRADING", (e.x0 + e.x1) / 2, e.y0 + (e.y1 - e.y0) * 0.14);
      }
    },
    press() {
      drift = -0.75;
    },
  };
}

function rules(): Scene {
  type Sheet = { a: number; r: number; z: number; spin: number; x: number; y: number; hot: number; lines: number[] };
  const fx = sparks();
  const sheets: Sheet[] = Array.from({ length: 22 }, (_, i) => ({
    a: (i / 22) * TAU,
    r: rnd(0.55, 1),
    z: rnd(0.65, 1.15),
    spin: rnd(-0.35, 0.35),
    x: 0,
    y: 0,
    hot: 0,
    lines: Array.from({ length: 5 }, () => rnd(0.35, 0.95)),
  }));
  let pull = 0; // 0 loose, 1 packed
  let phase = 0; // seconds since the last compile
  let packing = false;
  return {
    step(dt, e) {
      phase += dt;
      if (!packing && phase > 6) {
        packing = true;
        phase = 0;
      }
      if (packing && phase > 2) {
        packing = false;
        phase = 0;
      }
      const was = pull;
      pull += ((packing ? 1 : 0) - pull) * (packing ? 5 : 2.4) * dt;
      const cx = (e.x0 + e.x1) / 2;
      const cy = (e.y0 + e.y1) / 2;
      if (was < 0.93 && pull >= 0.93) fx.burst(cx, cy, 60, 380 * e.u);
      for (const s of sheets) {
        s.a += dt * 0.22 * (1 + pull * 5);
        const rx = (e.x1 - e.x0) * 0.52 * s.r * (1 - pull);
        const ry = (e.y1 - e.y0) * 0.56 * s.r * (1 - pull);
        let x = cx + Math.cos(s.a) * rx;
        let y = cy + Math.sin(s.a) * ry;
        const d = Math.hypot(x - e.px, y - e.py) || 1;
        const push = clamp(1 - d / (150 * e.u), 0, 1) * (1 - pull);
        s.hot += (push - s.hot) * 8 * dt;
        x += ((x - e.px) / d) * push * 60 * e.u;
        y += ((y - e.py) / d) * push * 60 * e.u;
        s.x += (x - s.x) * Math.min(1, 9 * dt);
        s.y += (y - s.y) * Math.min(1, 9 * dt);
      }
      fx.step(dt);
    },
    draw(c, e) {
      const cx = (e.x0 + e.x1) / 2;
      const cy = (e.y0 + e.y1) / 2;
      backdrop(c, e, cx, cy, `rgba(229,9,20,${0.34 + pull * 0.35})`);
      for (const s of [...sheets].sort((a, b) => a.z - b.z)) {
        const w = 74 * s.z * e.u;
        const h = 96 * s.z * e.u;
        c.save();
        c.translate(s.x || cx + Math.cos(s.a) * (e.x1 - e.x0) * 0.5 * s.r, s.y || cy + Math.sin(s.a) * (e.y1 - e.y0) * 0.5 * s.r);
        c.rotate(s.spin * (1 - pull) + s.hot * 0.25);
        c.globalAlpha = 0.45 + 0.5 * clamp(s.z - 0.4, 0, 1) + s.hot * 0.2;
        c.fillStyle = s.hot > 0.15 ? "#fff" : "#f3e6e2";
        c.fillRect(-w / 2, -h / 2, w, h);
        c.fillStyle = RED;
        c.fillRect(-w / 2, -h / 2, w, h * 0.14);
        c.fillStyle = "rgba(30,8,12,0.55)";
        s.lines.forEach((len, i) => c.fillRect(-w * 0.38 + (i % 2) * w * 0.1, -h * 0.24 + i * h * 0.14, w * 0.66 * len, h * 0.05));
        c.restore();
      }
      c.globalAlpha = 1;
      if (pull > 0.5) {
        // the finished pack, in the round
        const k = clamp((pull - 0.5) * 2.2, 0, 1) * 92 * e.u;
        const face = (color: string, pts: number[][]) => {
          c.fillStyle = color;
          c.beginPath();
          pts.forEach(([x, y], i) => (i ? c.lineTo(cx + x * k, cy + y * k) : c.moveTo(cx + x * k, cy + y * k)));
          c.fill();
        };
        face("#ff4a3d", [[0, -1.15], [1, -0.62], [0, -0.1], [-1, -0.62]]);
        face("#e50914", [[-1, -0.62], [0, -0.1], [0, 1.1], [-1, 0.56]]);
        face("#8f050c", [[1, -0.62], [0, -0.1], [0, 1.1], [1, 0.56]]);
        c.fillStyle = "#fff";
        c.font = display(38 * e.u);
        c.textAlign = "center";
        c.textBaseline = "alphabetic";
        c.fillText("DEPLOY-READY", cx, cy + k * 1.1 + 48 * e.u);
      }
      fx.draw(c, e.u);
    },
    press() {
      packing = true;
      phase = 0;
    },
  };
}

function matrix(): Scene {
  const IDS = ["T1059", "T1566", "T1078", "T1003", "T1021", "T1071", "T1486", "T1547", "T1110", "T1055", "T1027", "T1105"];
  const COLS = 9;
  const ROWS = 7;
  const heat = new Float32Array(COLS * ROWS);
  const tag: { cell: number; id: string; score: number; life: number }[] = [];
  let events: { cell: number; p: number }[] = [];
  let ring = -1;
  let ringAt = [0, 0];
  const place = (col: number, row: number, e: Env) => {
    // a wall that leans away from the copy
    const d = 0.72 + (col / (COLS - 1)) * 0.5;
    const cw = (e.x1 - e.x0) / COLS;
    const x = e.x0 + (col + 0.5) * cw * (0.82 + (col / COLS) * 0.26);
    const mid = (e.y0 + e.y1) / 2;
    const ch = ((e.y1 - e.y0) / ROWS) * d;
    return { x, y: mid + (row - (ROWS - 1) / 2) * ch * 1.06, w: cw * 0.86 * d, h: ch * 0.86 };
  };
  const hit = (cell: number) => {
    heat[cell] = 1;
    tag.push({ cell, id: IDS[cell % IDS.length], score: rnd(0.71, 0.98), life: 1.9 });
    if (tag.length > 5) tag.shift();
  };
  return {
    step(dt, e) {
      if (Math.random() < dt * 1.7) events.push({ cell: Math.floor(Math.random() * COLS * ROWS), p: 0 });
      for (const ev of events) {
        ev.p += dt * 1.5;
        if (ev.p >= 1) hit(ev.cell);
      }
      events = events.filter((ev) => ev.p < 1);
      if (ring >= 0) ring = ring > e.W * 0.55 ? -1 : ring + 700 * dt;
      for (let i = 0; i < heat.length; i += 1) {
        const b = place(i % COLS, Math.floor(i / COLS), e);
        const near = clamp(1 - Math.hypot(b.x - e.px, b.y - e.py) / (150 * e.u), 0, 1);
        const wave = ring >= 0 ? clamp(1 - Math.abs(Math.hypot(b.x - ringAt[0], b.y - ringAt[1]) - ring) / 60, 0, 1) : 0;
        heat[i] = Math.max(heat[i] * Math.exp(-1.3 * dt), near * 0.75, wave);
      }
      for (const g of tag) g.life -= dt;
      while (tag[0] && tag[0].life <= 0) tag.shift();
    },
    draw(c, e) {
      backdrop(c, e, e.px, e.py, "rgba(229,9,20,0.36)");
      for (let i = 0; i < heat.length; i += 1) {
        const b = place(i % COLS, Math.floor(i / COLS), e);
        const v = heat[i];
        c.fillStyle = `rgba(${Math.round(70 + v * 185)},${Math.round(22 + v * v * 60)},${Math.round(30 + v * 20)},${0.5 + v * 0.5})`;
        const grow = v * 5 * e.u;
        c.fillRect(b.x - b.w / 2 - grow, b.y - b.h / 2 - grow, b.w + grow * 2, b.h + grow * 2);
      }
      for (const ev of events) {
        const b = place(ev.cell % COLS, Math.floor(ev.cell / COLS), e);
        const x = b.x + (1 - ev.p) * 260 * e.u;
        const y = b.y - (1 - ev.p) * 420 * e.u;
        c.strokeStyle = "rgba(255,255,255,0.75)";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 24 * e.u, y - 39 * e.u);
        c.stroke();
      }
      c.textAlign = "center";
      c.textBaseline = "alphabetic";
      for (const g of tag) {
        const b = place(g.cell % COLS, Math.floor(g.cell / COLS), e);
        const a = clamp(g.life * 2, 0, 1);
        const w = 104 * e.u;
        c.fillStyle = `rgba(255,255,255,${a})`;
        c.fillRect(b.x - w / 2, b.y - 27 * e.u, w, 54 * e.u);
        c.fillStyle = `rgba(20,5,8,${a})`;
        c.font = display(27 * e.u);
        c.fillText(g.id, b.x, b.y);
        c.fillStyle = `rgba(200,5,15,${a})`;
        c.font = display(20 * e.u);
        c.fillText(`${Math.round(g.score * 100)}% SURE`, b.x, b.y + 20 * e.u);
      }
    },
    press(e) {
      ring = 0;
      ringAt = [e.px, e.py];
    },
  };
}

const SCENES: Record<Exclude<SceneId, "kite">, () => Scene> = { phantom, market, rules, matrix };

interface Props {
  host: RefObject<HTMLElement | null>;
  playing: boolean;
  still: boolean;
}

export default function HeroScene({ scene, ...props }: Props & { scene: SceneId }) {
  return scene === "kite" ? <KiteScene {...props} /> : <Stage scene={scene} {...props} />;
}

function Stage({ scene: id, host, playing, still }: Props & { scene: Exclude<SceneId, "kite"> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playingRef = useRef(playing);
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    playingRef.current = playing;
    if (playing) wakeRef.current();
  }, [playing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = host.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !section || !ctx) return;
    const scene = SCENES[id]();
    const e: Env = { W: 0, H: 0, t: 0, px: 0, py: 0, x0: 0, x1: 0, y0: 0, y1: 0, u: 1 };
    let steered = -10;
    let frame = 0;
    let last = 0;

    const layout = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      e.W = canvas.clientWidth;
      e.H = canvas.clientHeight;
      canvas.width = Math.round(e.W * dpr);
      canvas.height = Math.round(e.H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const narrow = e.W < 768;
      e.x0 = e.W * (narrow ? 0.08 : 0.53);
      e.x1 = e.W * (narrow ? 0.94 : 0.97);
      e.y0 = narrow ? 84 : e.H * 0.16;
      e.y1 = e.H * (narrow ? 0.36 : 0.76);
      e.u = clamp(e.H / 760, 0.7, 1.25) * (narrow ? 0.62 : 1);
    };
    const advance = (dt: number) => {
      e.t += dt;
      if (e.t - steered > 4) {
        const tx = (e.x0 + e.x1) / 2 + Math.sin(e.t * 0.6) * (e.x1 - e.x0) * 0.3;
        const ty = (e.y0 + e.y1) / 2 + Math.sin(e.t * 0.9 + 1) * (e.y1 - e.y0) * 0.3;
        e.px += (tx - e.px) * Math.min(1, 2 * dt);
        e.py += (ty - e.py) * Math.min(1, 2 * dt);
      }
      scene.step(dt, e);
    };
    const loop = (now: number) => {
      if (!playingRef.current) {
        frame = 0;
        return;
      }
      advance(Math.min((now - last) / 1000, 1 / 30));
      last = now;
      scene.draw(ctx, e);
      frame = requestAnimationFrame(loop);
    };
    const wake = () => {
      if (still || frame) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };
    wakeRef.current = wake;

    layout();
    e.px = (e.x0 + e.x1) / 2;
    e.py = (e.y0 + e.y1) / 2;
    // start mid-action, so the first frame is already a picture
    for (let i = 0; i < 100; i += 1) advance(1 / 30);
    scene.draw(ctx, e);
    const resize = new ResizeObserver(() => {
      layout();
      scene.draw(ctx, e);
    });
    resize.observe(canvas);
    if (playingRef.current) wake();

    const point = (ev: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      e.px = ev.clientX - box.left;
      e.py = ev.clientY - box.top;
      steered = e.t;
    };
    const press = (ev: PointerEvent) => {
      if ((ev.target as Element).closest("a,button")) return;
      point(ev);
      scene.press(e);
    };
    if (!still) {
      section.addEventListener("pointermove", point, { passive: true });
      section.addEventListener("pointerdown", press, { passive: true });
    }
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      wakeRef.current = () => {};
      section.removeEventListener("pointermove", point);
      section.removeEventListener("pointerdown", press);
    };
  }, [id, host, still]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />;
}
