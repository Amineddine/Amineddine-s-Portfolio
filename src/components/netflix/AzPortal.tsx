"use client";

import { useMotionValueEvent, type MotionValue } from "framer-motion";
import { useCallback, useEffect, useRef } from "react";

// The way into the films: AZ in red ribbons of light on black. As the visitor
// scrolls, the ribbons part, the letters become a window onto the first site,
// and the camera goes through the stroke of the Z. Redrawn per scroll step, so
// it stays sharp at any size.
const END = 0.3;
const RIBBONS = 46;
const ramp = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));

export default function AzPortal({ progress }: { progress: MotionValue<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);

  const draw = useCallback((p: number) => {
    const canvas = ref.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c) return;
    canvas.style.visibility = p >= END ? "hidden" : "visible";
    if (p >= END) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    c.fillStyle = "#000";
    c.fillRect(0, 0, W, H);

    const size = Math.min(W * 0.62, H * 0.92);
    c.font = `${size}px "Bebas Neue", Impact, sans-serif`;
    c.textBaseline = "alphabetic";
    const a = c.measureText("A").width;
    const z = c.measureText("Z").width;
    const cap = size * 0.7;
    // the middle of the Z's diagonal: solid stroke, so it can fill the screen
    const ax = (a + z) / 2 - z / 2;
    const k = ramp(p, 0.07, END);
    const zoom = Math.exp(k * k * Math.log(70));

    c.globalCompositeOperation = "destination-out";
    c.save();
    c.translate(W / 2 + ax * (1 - ramp(k, 0, 0.6)), H / 2);
    c.scale(zoom, zoom);
    c.fillText("AZ", -(a + z / 2), cap / 2);
    c.restore();

    // ribbons fill whatever the letters cut out, and part one by one
    c.globalCompositeOperation = "destination-over";
    const w = W / RIBBONS;
    for (let i = 0; i < RIBBONS; i += 1) {
      const order = ((i * 29) % RIBBONS) / RIBBONS;
      const open = ramp(p, 0.045 + order * 0.07, 0.085 + order * 0.07);
      if (open >= 1) continue;
      const shade = 0.5 + 0.5 * Math.sin(i * 1.9 + p * 60);
      c.fillStyle = `rgb(${Math.round(120 + shade * 125)},${Math.round(4 + shade * 14)},${Math.round(12 + shade * 14)})`;
      const width = w * (1 - open) + 0.6;
      c.fillRect(i * w + (w - width) / 2, 0, width, H);
    }
  }, []);

  useMotionValueEvent(progress, "change", draw);
  useEffect(() => {
    const redraw = () => draw(progress.get());
    redraw();
    void document.fonts?.ready.then(redraw);
    window.addEventListener("resize", redraw);
    return () => window.removeEventListener("resize", redraw);
  }, [draw, progress]);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />;
}
