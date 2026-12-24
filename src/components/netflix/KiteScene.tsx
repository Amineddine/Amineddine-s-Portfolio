"use client";

import { useEffect, useRef, type RefObject } from "react";

// The Kite Fun Morocco premiere: Dakhla at sundown, drawn live on a canvas in
// the site's own red. The kite chases the pointer, the rider is dragged along
// by it, and a click (or a hard pull upward) sends them into the air. Left
// alone, it flies itself. Nothing here is an image or a video.

const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

interface Drop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export default function KiteScene({
  host,
  playing,
  still,
}: {
  /** the hero section: pointer moves and clicks are read from all of it */
  host: RefObject<HTMLElement | null>;
  playing: boolean;
  /** reduced motion: one composed frame, no loop, no input */
  still: boolean;
}) {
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

    let W = 0;
    let H = 0;
    let unit = 1; // rider scale
    let horizon = 0;
    let water = 0;
    let minX = 0;
    let maxX = 0;
    let sky: CanvasGradient;
    let sea: CanvasGradient;
    let sun: CanvasGradient;
    let sunX = 0;
    let sunY = 0;
    let sunR = 0;

    const kite = { x: 0, y: 0, vx: 0, vy: 0 };
    const rider = { x: 0, vx: 0, air: 0, vAir: 0, peak: 0, shown: 0, shownAt: -10 };
    let pointer: { x: number; y: number; at: number } | null = null;
    let drops: Drop[] = [];
    let clock = 0;
    let last = 0;
    let frame = 0;

    const layout = () => {
      const box = canvas.getBoundingClientRect();
      const first = W === 0;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = box.width;
      H = box.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const narrow = W < 768;
      // on phones the copy owns the lower half, so the sea sits higher
      horizon = H * (narrow ? 0.3 : 0.56);
      water = horizon + H * (narrow ? 0.05 : 0.075);
      unit = clamp(H / 760, 0.62, 1.25) * (narrow ? 0.8 : 1);
      minX = W * (narrow ? 0.2 : 0.54);
      maxX = W * (narrow ? 0.86 : 0.93);
      sunR = Math.min(H * (narrow ? 0.13 : 0.25), W * 0.24);
      sunX = W * (narrow ? 0.64 : 0.72);
      sunY = horizon - sunR * 0.55;

      sky = ctx.createLinearGradient(0, 0, 0, horizon);
      sky.addColorStop(0, "#08070d");
      sky.addColorStop(0.45, "#260b14");
      sky.addColorStop(0.8, "#7a1016");
      sky.addColorStop(1, "#d8401f");
      sea = ctx.createLinearGradient(0, horizon, 0, H);
      sea.addColorStop(0, "#5a1216");
      sea.addColorStop(0.18, "#2a0c14");
      sea.addColorStop(1, "#0b0a10");
      sun = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
      sun.addColorStop(0, "#ffd34a");
      sun.addColorStop(0.5, "#ff8a1f");
      sun.addColorStop(1, "#e50914");

      if (first) {
        rider.x = still ? sunX - sunR * 0.25 : minX + (maxX - minX) * 0.35;
        kite.x = rider.x + 120 * unit;
        kite.y = H * 0.2;
        if (still) rider.air = sunR * 0.75;
      }
      rider.x = clamp(rider.x, minX, maxX);
    };

    const splash = (count: number, power: number) => {
      for (let i = 0; i < count; i += 1) {
        const a = -Math.PI * (0.15 + Math.random() * 0.7);
        const v = power * (0.4 + Math.random() * 0.8);
        drops.push({ x: rider.x, y: water, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1 });
      }
    };

    const jump = () => {
      if (rider.air > 4) return;
      rider.vAir = clamp(H * 0.62, 300, 560);
      rider.peak = 0;
      splash(26, 190 * unit);
    };

    const step = (dt: number) => {
      clock += dt;
      // follow the pointer while it's fresh, otherwise fly a lazy figure of eight
      const steering = pointer && clock - pointer.at < 4;
      const reach = Math.min(H * 0.5, 330 * unit, water - 130 * unit);
      let tx: number;
      let ty: number;
      if (steering && pointer) {
        tx = pointer.x;
        ty = Math.min(pointer.y, horizon - 20 * unit);
      } else {
        tx = (minX + maxX) / 2 + Math.sin(clock * 0.55) * (maxX - minX) * 0.46;
        ty = horizon - reach * (0.72 + 0.2 * Math.sin(clock * 1.1));
        if (Math.sin(clock * 0.8) > 0.999) jump();
      }

      kite.vx += (tx - kite.x) * 16 * dt;
      kite.vy += (ty - kite.y) * 16 * dt;
      const drag = Math.exp(-4.2 * dt);
      kite.vx *= drag;
      kite.vy *= drag;
      kite.x += kite.vx * dt;
      kite.y += kite.vy * dt;

      // the lines have a length: the kite can't leave the rider
      const hy = water - rider.air - 58 * unit;
      const dx = kite.x - rider.x;
      const dy = kite.y - hy;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist > reach) {
        kite.x = rider.x + (dx / dist) * reach;
        kite.y = hy + (dy / dist) * reach;
      }
      kite.y = Math.min(kite.y, water - 70 * unit);

      // ...and the kite drags the rider
      rider.vx += clamp(dx, -260, 260) * 1.5 * dt;
      rider.vx *= Math.exp(-1.5 * dt);
      rider.x += rider.vx * dt;
      if (rider.x < minX || rider.x > maxX) {
        rider.x = clamp(rider.x, minX, maxX);
        rider.vx *= -0.1;
      }

      // a hard pull upward lifts off too
      if (steering && kite.vy < -760) jump();
      if (rider.air > 0 || rider.vAir > 0) {
        rider.vAir -= (rider.vAir < 0 ? 330 : 560) * dt; // the kite softens the way down
        rider.air += rider.vAir * dt;
        rider.peak = Math.max(rider.peak, rider.air);
        if (rider.air <= 0) {
          rider.air = 0;
          rider.vAir = 0;
          rider.shown = rider.peak / (30 * unit);
          rider.shownAt = clock;
          splash(34, 230 * unit);
        }
      } else if (Math.abs(rider.vx) > 30 && Math.random() < 0.7) {
        drops.push({
          x: rider.x - Math.sign(rider.vx) * 24 * unit,
          y: water + 2,
          vx: -rider.vx * 0.35 + (Math.random() - 0.5) * 40,
          vy: -(30 + Math.random() * 80) * unit,
          life: 0.7,
        });
      }

      for (const d of drops) {
        d.vy += 420 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.life -= dt * 1.1;
      }
      drops = drops.filter((d) => d.life > 0 && d.y < water + 14).slice(-160);
    };

    const drawBackdrop = () => {
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, horizon + 1);

      // the sun, cut into slats toward the water
      const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.6, sunX, sunY, sunR * 2.4);
      glow.addColorStop(0, "rgba(255,120,40,0.38)");
      glow.addColorStop(1, "rgba(229,9,20,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, horizon);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, horizon);
      ctx.clip();
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, TAU);
      ctx.clip();
      ctx.fillStyle = sun;
      ctx.fillRect(sunX - sunR, sunY - sunR, sunR * 2, sunR * 1.1);
      let y = sunY + sunR * 0.1;
      for (let i = 0; i < 7; i += 1) {
        const gap = sunR * (0.022 + i * 0.012);
        const slat = sunR * (0.13 - i * 0.012);
        ctx.fillRect(sunX - sunR, y + gap, sunR * 2, slat);
        y += gap + slat;
      }
      ctx.restore();

      // the far dunes
      ctx.fillStyle = "#1d0a10";
      ctx.beginPath();
      ctx.moveTo(0, horizon + 1);
      for (let x = 0; x <= W + 12; x += 12) {
        const h = 9 + 7 * Math.sin(x * 0.006 + 1) + 4 * Math.sin(x * 0.017);
        ctx.lineTo(x, horizon - Math.max(2, h) * unit);
      }
      ctx.lineTo(W, horizon + 1);
      ctx.fill();

      // wind
      ctx.strokeStyle = "rgba(255,255,255,0.13)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 34; i += 1) {
        const speed = 150 + ((i * 53) % 120);
        const len = 24 + ((i * 29) % 46);
        const x = ((i * 197 + clock * speed) % (W + 200)) - 100;
        const wy = ((i * 83) % 100) / 100 * horizon * 0.9;
        ctx.moveTo(x, wy);
        ctx.lineTo(x + len, wy - len * 0.12);
      }
      ctx.stroke();

      ctx.fillStyle = sea;
      ctx.fillRect(0, horizon, W, H - horizon);
      // sunlight broken up on the water, then the swell
      for (let i = 0; i < 26; i += 1) {
        const p = i / 26;
        const gy = horizon + 5 + p * p * (H - horizon) * 0.8;
        const w = sunR * (0.5 + 0.7 * p) * (0.55 + 0.45 * Math.sin(clock * 1.8 + i * 2.1));
        ctx.fillStyle = `rgba(255,${120 - p * 60},50,${0.5 * (1 - p)})`;
        ctx.fillRect(sunX - w + Math.sin(clock * 1.2 + i) * 9, gy, w * 2, 1.5 + p * 2.5);
      }
      for (let r = 0; r < 9; r += 1) {
        const p = (r + 1) / 9;
        const wy = horizon + p * p * (H - horizon);
        ctx.strokeStyle = `rgba(255,190,170,${0.16 * (1 - p * 0.6)})`;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 16) {
          const v = wy + Math.sin(x * (0.022 - p * 0.012) + clock * (1.4 - p * 0.5) + r * 1.7) * (1.5 + p * 7);
          if (x === 0) ctx.moveTo(x, v);
          else ctx.lineTo(x, v);
        }
        ctx.stroke();
      }
    };

    const drawRider = () => {
      const s = unit;
      const bob = rider.air > 0 ? 0 : Math.sin(clock * 3.4) * 2 * s;
      const footY = water - rider.air + bob;
      const pull = clamp((kite.x - rider.x) / 240, -1, 1);
      const dir = pull >= 0 ? 1 : -1;
      const tuck = clamp(rider.air / (70 * s), 0, 1);
      // leaning back against the pull
      const hipX = rider.x - dir * (10 + Math.abs(pull) * 14) * s;
      const hipY = footY - (32 - tuck * 6) * s;
      const neckX = hipX - dir * (5 + Math.abs(pull) * 13) * s;
      const neckY = hipY - 25 * s;
      const barX = neckX + dir * 21 * s;
      const barY = neckY - 5 * s;

      // kite: a crescent facing the rider
      const ang = Math.atan2(kite.y - barY, kite.x - barX) + Math.PI / 2;
      const span = 64 * s;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const world = (x: number, y: number) => [kite.x + x * cos - y * sin, kite.y + x * sin + y * cos] as const;
      ctx.strokeStyle = "rgba(255,255,255,0.6)";
      ctx.lineWidth = 0.9;
      for (const [lx, ly] of [
        [-span, 24 * s],
        [span, 24 * s],
        [-span * 0.4, 0],
        [span * 0.4, 0],
      ]) {
        const [ex, ey] = world(lx, ly);
        ctx.beginPath();
        ctx.moveTo(barX, barY);
        ctx.quadraticCurveTo((barX + ex) / 2, (barY + ey) / 2 + 7 * s, ex, ey);
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(kite.x, kite.y);
      ctx.rotate(ang);
      const canopy = new Path2D();
      canopy.moveTo(-span, 25 * s);
      canopy.bezierCurveTo(-span * 0.85, -26 * s, span * 0.85, -26 * s, span, 25 * s);
      canopy.bezierCurveTo(span * 0.55, 1 * s, -span * 0.55, 1 * s, -span, 25 * s);
      ctx.fillStyle = "#e50914";
      ctx.fill(canopy);
      ctx.save();
      ctx.clip(canopy);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-span * 0.17, -40 * s, span * 0.34, 80 * s);
      ctx.fillStyle = "#fdb515";
      ctx.fillRect(-span * 0.68, -40 * s, span * 0.16, 80 * s);
      ctx.fillRect(span * 0.52, -40 * s, span * 0.16, 80 * s);
      ctx.restore();
      ctx.lineWidth = 3 * s;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#1a0508";
      ctx.beginPath();
      ctx.moveTo(-span, 25 * s);
      ctx.bezierCurveTo(-span * 0.85, -26 * s, span * 0.85, -26 * s, span, 25 * s);
      ctx.stroke();
      ctx.restore();

      // rider: a silhouette with the sun on one edge
      const footL = [rider.x - 12 * s, footY - 4 * s] as const;
      const footR = [rider.x + 12 * s, footY - 4 * s] as const;
      const knee = dir * (8 + tuck * 9) * s;
      ctx.lineJoin = "round";
      const limbs = () => {
        ctx.beginPath();
        ctx.moveTo(...footL);
        ctx.quadraticCurveTo(hipX + knee - 6 * s, (hipY + footY) / 2, hipX, hipY);
        ctx.moveTo(...footR);
        ctx.quadraticCurveTo(hipX + knee + 6 * s, (hipY + footY) / 2, hipX, hipY);
        ctx.stroke();
      };
      const paint = (color: string, grow: number) => {
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = (7 + grow) * s;
        limbs();
        ctx.lineWidth = (11 + grow) * s;
        ctx.beginPath();
        ctx.moveTo(hipX, hipY);
        ctx.lineTo(neckX, neckY);
        ctx.stroke();
        ctx.lineWidth = (4.6 + grow) * s;
        ctx.beginPath();
        ctx.moveTo(neckX, neckY + 3 * s);
        ctx.lineTo(barX, barY);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(neckX - dir * 1 * s, neckY - 11 * s, (6.4 + grow / 2) * s, 0, TAU);
        ctx.fill();
      };
      paint("rgba(255,150,70,0.85)", 1.8);
      paint("#0b0609", 0);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.6 * s;
      ctx.beginPath();
      ctx.moveTo(barX - sin * -9 * s - cos * 9 * s, barY - 7 * s);
      ctx.lineTo(barX + 6 * s * dir, barY + 6 * s);
      ctx.stroke();

      // board
      ctx.save();
      ctx.translate(rider.x, footY);
      ctx.rotate(tuck * dir * -0.35 + clamp(rider.vx / 1600, -0.12, 0.12));
      ctx.fillStyle = "#fff1d6";
      ctx.beginPath();
      ctx.ellipse(0, 0, 33 * s, 4.4 * s, 0, 0, TAU);
      ctx.fill();
      ctx.restore();

      for (const d of drops) {
        ctx.fillStyle = `rgba(255,225,210,${clamp(d.life, 0, 1) * 0.8})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 1.7 * s, 0, TAU);
        ctx.fill();
      }

      // how high was that?
      const age = clock - rider.shownAt;
      const airborne = rider.air > 24 * s;
      if (!still && (airborne || age < 1.8)) {
        const metres = airborne ? rider.air / (30 * s) : rider.shown;
        ctx.globalAlpha = airborne ? 1 : clamp(1.8 - age, 0, 1);
        ctx.fillStyle = "#ffffff";
        ctx.font = `${34 * s}px "Bebas Neue", Impact, sans-serif`;
        ctx.textAlign = dir > 0 ? "right" : "left";
        ctx.fillText(`${metres.toFixed(1)} M`, rider.x - dir * 48 * s, footY - 34 * s);
        ctx.globalAlpha = 1;
      }
    };

    const render = () => {
      drawBackdrop();
      drawRider();
    };

    const loop = (now: number) => {
      if (!playingRef.current) {
        frame = 0;
        return;
      }
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      step(dt);
      render();
      frame = requestAnimationFrame(loop);
    };
    const wake = () => {
      if (still || frame) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };
    wakeRef.current = wake;

    const resize = new ResizeObserver(() => {
      layout();
      render();
    });
    resize.observe(canvas);
    layout();
    render();
    if (playingRef.current) wake();

    const point = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - box.left, y: e.clientY - box.top, at: clock };
    };
    const press = (e: PointerEvent) => {
      if ((e.target as Element).closest("a,button")) return;
      point(e);
      jump();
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
  }, [host, still]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />;
}
