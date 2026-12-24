// One 3D set per card: a single idea that says what the title is about.
// `make(group)` fills the set (floor at y = 0, about 3 units tall, centred) and
// may return an animation, called with t = 0…1 (stills use t = 1).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const P = Math.PI;
const paint = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25, ...o });
const metal = (color, r = 0.24) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: r });
const lamp = (color, i = 4) => new THREE.MeshStandardMaterial({ color: "#000", emissive: color, emissiveIntensity: i });
const glass = (color, opacity = 0.35) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.05, transparent: true, opacity, clearcoat: 1, side: 2 });
const put = (g, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0]) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos); m.rotation.set(...rot); g.add(m);
  return m;
};
const box = (g, s, mat, pos, rot, r = 0.06) => put(g, new RoundedBoxGeometry(...s, 5, Math.min(r, Math.min(...s) / 2.01)), mat, pos, rot);
const cyl = (g, r1, r2, h, mat, pos, rot, seg = 72) => put(g, new THREE.CylinderGeometry(r1, r2, h, seg), mat, pos, rot);
const ball = (g, r, mat, pos) => put(g, new THREE.SphereGeometry(r, 56, 40), mat, pos);
const ring = (g, R, r, mat, pos, rot) => put(g, new THREE.TorusGeometry(R, r, 36, 120), mat, pos, rot);
const lathe = (g, pts, mat, pos, rot) => put(g, new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 96), mat, pos, rot);
const solid = (g, shape, depth, mat, pos, rot, bevel = 0.04) => {
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 40 });
  geo.translate(0, 0, -depth / 2);
  return put(g, geo, mat, pos, rot);
};
const poly = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const sub = (g, pos = [0, 0, 0], rot = [0, 0, 0]) => { const n = new THREE.Group(); n.position.set(...pos); n.rotation.set(...rot); g.add(n); return n; };
const rand = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4);
const span = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const picture = async (url) => { const t = await new THREE.TextureLoader().loadAsync(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
const drawn = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
const face = (g, w, h, map, pos, rot, o = {}) => put(g, new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ map, roughness: 0.3, clearcoat: 0.5, ...o }), pos, rot);

const LETTER_A = () => { const s = poly([[0, 0], [0.42, 0], [0.55, 0.55], [1.05, 0.55], [1.18, 0], [1.6, 0], [1.08, 2.6], [0.52, 2.6]]); s.holes.push(poly([[0.64, 0.95], [0.8, 1.75], [0.96, 0.95]])); return s; };
const LETTER_Z = () => poly([[0, 0], [1.4, 0], [1.4, 0.45], [0.52, 0.45], [1.4, 2.12], [1.4, 2.6], [0.05, 2.6], [0.05, 2.15], [0.86, 2.15], [0, 0.47]]);
const gearShape = (R, n, hole) => {
  const p = [];
  for (let i = 0; i < n; i++) for (const [f, k] of [[0.04, 0.84], [0.18, 1], [0.46, 1], [0.6, 0.84]]) { const a = ((i + f) / n) * P * 2; p.push([Math.cos(a) * R * k, Math.sin(a) * R * k]); }
  const s = poly(p); const h = new THREE.Path(); h.absarc(0, 0, hole, 0, P * 2, true); s.holes.push(h); return s;
};
const padlock = (g, body, steel, hole) => {
  box(g, [1.9, 1.55, 0.8], body, [0, 0.8, 0], [0, 0, 0], 0.22);
  const shackle = sub(g, [0, 1.5, 0]);
  const c = new THREE.CurvePath();
  c.add(new THREE.LineCurve3(V(-0.58, -0.2, 0), V(-0.58, 0.55, 0)));
  c.add(new THREE.CubicBezierCurve3(V(-0.58, 0.55, 0), V(-0.58, 1.33, 0), V(0.58, 1.33, 0), V(0.58, 0.55, 0)));
  c.add(new THREE.LineCurve3(V(0.58, 0.55, 0), V(0.58, -0.2, 0)));
  put(shackle, new THREE.TubeGeometry(c, 120, 0.17, 28), steel);
  cyl(g, 0.2, 0.2, 0.1, hole, [0, 0.92, 0.4], [P / 2, 0, 0]);
  box(g, [0.15, 0.45, 0.1], hole, [0, 0.66, 0.4], [0, 0, 0], 0.04);
  return shackle;
};
const browser = (g, map, w, pos, rot, frame = "#ffffff") => {
  const h = w * 0.62, n = sub(g, pos, rot);
  box(n, [w, h, 0.09], paint(frame), [0, 0, 0], [0, 0, 0], 0.05);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => cyl(n, 0.035, 0.035, 0.02, paint(c), [-w / 2 + 0.14 + i * 0.11, h / 2 - 0.09, 0.05], [P / 2, 0, 0]));
  face(n, w - 0.08, (w - 0.08) * 0.5625, map, [0, -0.045, 0.051]);
  return n;
};
const layout = (hue, dark) => drawn(1280, 720, (c) => {
  c.fillStyle = dark ? "#0b1c33" : "#f4f7fb"; c.fillRect(0, 0, 1280, 720);
  c.fillStyle = hue; c.fillRect(690, 90, 510, 400); c.fillRect(70, 420, 230, 74);
  c.fillStyle = dark ? "#fff" : "#0b1c33"; c.font = '150px "Bebas Neue"'; c.fillText("HELLO,", 66, 240); c.fillText("WORLD.", 66, 370);
  for (let i = 0; i < 3; i++) { c.fillStyle = dark ? "#17355c" : "#dbe5f2"; c.fillRect(70 + i * 390, 560, 350, 160); }
});
const cert = (file, bg, shelf, prop, title) => ({
  title, bg, rim: "#ffffff", exposure: 0.95, shift: 0.12,
  async make(g) {
    const map = await picture(`/public/cert-${file}.webp`);
    const w = 3.15, h = (w * map.image.height) / map.image.width;
    const n = sub(g, [0.35, 0.3, 0], [-0.1, -0.42, 0]);
    box(n, [w + 0.22, h + 0.22, 0.16], paint("#111113", { roughness: 0.25 }), [0, h / 2 + 0.1, 0], [0, 0, 0], 0.05);
    face(n, w, h, map, [0, h / 2 + 0.1, 0.085], [0, 0, 0], { clearcoat: 0, roughness: 1, envMapIntensity: 0, color: "#e9e9e9" });
    box(g, [4.7, 0.3, 1.9], paint(shelf), [0.35, 0.15, 0.1], [0, -0.2, 0], 0.08);
    prop(sub(g, [2.05, 0.3, 0.75], [0, -0.35, 0]), shelf);
  },
});
const props = {
  cap(g) { box(g, [1.15, 0.07, 1.15], paint("#17171a"), [0, 0.52, 0], [0.12, 0.7, 0.05], 0.02); cyl(g, 0.4, 0.44, 0.42, paint("#17171a"), [0, 0.26, 0]); cyl(g, 0.018, 0.018, 0.5, paint("#e50914"), [0.55, 0.28, 0.35]); ball(g, 0.075, paint("#e50914"), [0.55, 0.06, 0.35]); },
  books(g) { [["#e50914", 0.1], ["#f3efe6", -0.18], ["#17171a", 0.22]].forEach(([c, r], i) => box(g, [1.15 - i * 0.08, 0.23, 0.8], paint(c), [0, 0.12 + i * 0.235, 0], [0, r, 0], 0.03)); },
  apple(g) { lathe(g, [[0, 0.08], [0.16, 0], [0.36, 0.1], [0.5, 0.42], [0.42, 0.75], [0.2, 0.84], [0, 0.74]], paint("#e50914", { clearcoat: 1, roughness: 0.2 })); cyl(g, 0.025, 0.035, 0.28, paint("#3b2418"), [0.03, 0.9, 0], [0, 0, -0.2]); },
  bubble(g) { box(g, [1.25, 0.8, 0.3], paint("#fff"), [0, 0.72, 0], [0, 0, 0], 0.15); solid(g, poly([[0, 0], [0.32, 0.3], [-0.12, 0.3]]), 0.2, paint("#fff"), [-0.2, 0.06, 0]); [-0.28, 0, 0.28].forEach((x) => ball(g, 0.085, paint("#e50914"), [x, 0.74, 0.16])); },
  blocks(g) { box(g, [0.5, 0.5, 0.5], paint("#e50914"), [-0.3, 0.25, 0], [0, 0.2, 0]); box(g, [0.5, 0.5, 0.5], paint("#fff"), [0.3, 0.25, 0.1], [0, -0.2, 0]); box(g, [0.5, 0.5, 0.5], paint("#17171a"), [0, 0.76, 0.03], [0, 0.5, 0]); },
  braces(g) { const map = drawn(400, 300, (c) => { c.fillStyle = "#17171a"; c.fillRect(0, 0, 400, 300); c.fillStyle = "#fff"; c.font = "700 210px Consolas, monospace"; c.textAlign = "center"; c.fillText("{ }", 200, 215); }); box(g, [1.2, 0.9, 0.3], paint("#17171a"), [0, 0.46, 0]); face(g, 1.08, 0.8, map, [0, 0.46, 0.156]); },
  key(g, _s, text = ">_") { const map = drawn(300, 300, (c) => { c.fillStyle = "#e50914"; c.fillRect(0, 0, 300, 300); c.fillStyle = "#fff"; c.font = "700 150px Consolas, monospace"; c.textAlign = "center"; c.fillText(text, 150, 195); }); const n = sub(g, [0, 0.5, 0], [0.55, 0, 0]); box(n, [1, 1, 0.55], paint("#e50914"), [0, 0, 0], [0, 0, 0], 0.13); face(n, 0.72, 0.72, map, [0, 0, 0.281]); },
  gear(g) { solid(g, gearShape(0.56, 10, 0.2), 0.24, metal("#d9dde3"), [0, 0.56, 0]); },
  cup(g) { lathe(g, [[0, 0.02], [0.3, 0.02], [0.4, 0.8], [0.35, 0.8], [0.27, 0.1], [0, 0.1]], paint("#fff")); ring(g, 0.2, 0.055, paint("#fff"), [0.47, 0.42, 0]); cyl(g, 0.35, 0.35, 0.02, paint("#2a130a"), [0, 0.7, 0]); },
  plug(g) { box(g, [0.75, 0.6, 0.55], paint("#17171a"), [0, 0.32, 0], [0, 0, 0], 0.14); [-0.17, 0.17].forEach((x) => box(g, [0.09, 0.4, 0.2], metal("#e8c56a"), [x, 0.78, 0], [0, 0, 0], 0.02)); },
  hub(g) { ball(g, 0.3, paint("#e50914"), [0, 0.62, 0]); [[0.6, 0.95, 0.1], [-0.6, 0.85, 0.1], [0.45, 0.2, 0.3], [-0.45, 0.2, 0.2]].forEach((p) => { ball(g, 0.15, paint("#fff"), p); const a = V(0, 0.62, 0), b = V(...p); const m = cyl(g, 0.035, 0.035, a.distanceTo(b), metal("#cfd3da"), a.clone().add(b).multiplyScalar(0.5).toArray()); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.sub(a).normalize()); }); },
};
const dominoes = (g, n, colour, last, arc) => {
  const items = [];
  for (let i = 0; i < n; i++) {
    const a = arc(i / (n - 1)); const piv = sub(g, [a.x, 0, a.z], [0, a.r, 0]); const tip = sub(piv, [0, 0, 0.11]);
    box(tip, [0.95, 1.7, 0.22], i === n - 1 ? last : colour(i), [0, 0.85, -0.11], [0, 0, 0], 0.05);
    items.push(tip);
  }
  // each one leans on the next; the last stands, so the ones before it stop early
  return (t) => items.forEach((m, i) => { const from = (i / n) * 0.62, k = span(t, from, from + 0.36); m.rotation.x = i === n - 1 ? 0 : Math.min([0.12, 0.34, 0.6, 0.86][n - 2 - i] ?? 1.1, k * (0.6 + 0.4 * k) * 1.1); });
};
const az = (g, mat) => { const n = sub(g, [-1.72, 0, 0]); solid(n, LETTER_A(), 0.75, mat, [0, 0, 0], [0, 0, 0], 0.045); solid(n, LETTER_Z(), 0.75, mat, [1.92, 0, 0], [0, 0, 0], 0.045); return n; };

const DOMINO_PATH = (k) => { const a = -2.35 + k * 2.75; return { x: -2.7 + k * 5.1, z: Math.sin(a) * 0.95, r: Math.PI / 2 - Math.cos(a) * 0.45 }; };

export const SETS = {
  // ── profile ──
  "about-amineddine": { title: ["Amineddine", "Znin"], shift: 0.23, bg: "#4a0408", rim: "#ff5a4d", look: [0, 1.3, 0], make(g) {
    const n = sub(g, [0, 0, 0], [0, -0.42, 0]); az(n, paint("#f00c18", { clearcoat: 1, roughness: 0.22 })); box(g, [5, 0.24, 2.6], paint("#2b0306"), [0, -0.1, 0], [0, -0.42, 0]); } },
  // ── tools and products ──
  "wfm-management": { title: ["WFM", "Management"], bg: "#c2410c", rim: "#ffd08a", make(g) {
    const n = sub(g, [0.1, 0.1, 0], [-0.06, -0.5, 0]); const slate = drawn(1200, 800, (c) => { c.fillStyle = "#151313"; c.fillRect(0, 0, 1200, 800); c.strokeStyle = "#fff"; c.lineWidth = 7; c.strokeRect(40, 40, 1120, 720); c.beginPath(); c.moveTo(40, 280); c.lineTo(1160, 280); c.moveTo(40, 520); c.lineTo(1160, 520); c.moveTo(600, 280); c.lineTo(600, 520); c.stroke(); c.fillStyle = "#fff"; c.font = '170px "Bebas Neue"'; c.fillText("SHOOT", 80, 215); c.fillText("EDIT", 80, 455); c.fillText("POST", 650, 455); c.fillStyle = "#ff6a2b"; c.fillText("DELIVERED", 80, 695); });
    box(n, [3.1, 2.05, 0.24], paint("#151313"), [0, 1.05, 0]); face(n, 2.95, 1.92, slate, [0, 1.04, 0.125]);
    const stripe = drawn(1200, 170, (c) => { c.fillStyle = "#fff"; c.fillRect(0, 0, 1200, 170); c.fillStyle = "#151313"; for (let i = -1; i < 8; i++) { c.beginPath(); c.moveTo(i * 180, 170); c.lineTo(i * 180 + 90, 170); c.lineTo(i * 180 + 180, 0); c.lineTo(i * 180 + 90, 0); c.fill(); } });
    const bar = (p, r) => { const b = sub(n, p, r); box(b, [3.1, 0.38, 0.24], paint("#fff"), [1.55, 0.19, 0], [0, 0, 0], 0.03); face(b, 3.08, 0.37, stripe, [1.55, 0.19, 0.124]); }; bar([-1.55, 2.1, 0], [0, 0, 0]); bar([-1.55, 2.5, 0], [0, 0, 0.36]); } },
  automate: { title: ["Automate"], bg: "#0f3fc4", rim: "#8fd0ff", cam: [0, 3.3, 9.6], look: [0, 0.75, 0], shift: 0.16, make(g) {
    const run = dominoes(g, 13, () => paint("#f5f8ff"), paint("#ff2a2a", { clearcoat: 1 }), DOMINO_PATH);
    return (t) => run(t * 0.6); } },
  "mnq-trading-assistant": { title: ["MNQ Trading", "Assistant"], shift: 0.16, bg: "#7a4a05", rim: "#ffe09a", make(g) {
    const n = sub(g, [0, 0, 0], [0, -0.45, 0]); const d = [[0.5, 1.1, 0], [0.8, 1.5, 1], [1.2, 1.9, 1], [1.1, 1.7, 0], [1.4, 2.3, 1], [1.8, 2.7, 1], [1.5, 2.5, 0]];
    d.forEach(([lo, hi, up], i) => { const x = -2.1 + i * 0.7, m = up ? paint("#fff8ea", { clearcoat: 1 }) : paint("#e50914", { clearcoat: 1 }); box(n, [0.44, hi - lo, 0.44], m, [x, (lo + hi) / 2, 0], [0, 0, 0], 0.05); cyl(n, 0.035, 0.035, hi - lo + 0.75, m, [x, (lo + hi) / 2 + 0.05, 0]); });
    box(n, [5.3, 0.05, 1.7], metal("#ffc42e", 0.18), [0, 0.32, 0], [0, 0, 0], 0.02); } },
  mcphantom: { title: ["MCPhantom"], shift: 0.13, bg: "#8f0610", rim: "#ff4a3d", make(g) {
    const pts = [[0, 2.75]]; for (let i = 1; i <= 16; i++) { const a = (i / 16) * P / 2; pts.push([Math.sin(a) * 0.98, 1.77 + Math.cos(a) * 0.98]); } pts.push([1.02, 1.1], [1.12, 0.42], [1.02, 0.4], [0.92, 1.1]);
    const body = lathe(sub(g, [0, 0.1, 0]), pts, paint("#fff", { roughness: 0.3, side: 2 }));
    const p = body.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0.7) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, y + Math.sin(a * 7) * 0.17); } } body.geometry.computeVertexNormals();
    [-0.33, 0.33].forEach((x) => { const e = ball(g, 0.15, paint("#120306", { clearcoat: 1, roughness: 0.1 }), [x - 0.1, 2.02, 0.9]); e.scale.set(1, 1.5, 0.5); });
    const r = rand(5); for (let i = 0; i < 26; i++) { const s = 0.08 + r() * 0.2; box(g, [s, s, s], paint(i % 3 ? "#e50914" : "#ffb3a8"), [1.5 + r() * 1.7, 0.3 + r() * 2.7, r() * 2 - 1.2], [r() * 3, r() * 3, 0], 0.02); }
    [-2.9, -2.1, -1.5].forEach((x, i) => { ring(g, 0.17, 0.05, metal("#ffd25a"), [x, 1.2 + i * 0.3, 0.3], [0, 0.3, 0]); box(g, [0.07, 0.42, 0.06], metal("#ffd25a"), [x, 0.85 + i * 0.3, 0.3], [0, 0, 0], 0.02); box(g, [0.16, 0.06, 0.06], metal("#ffd25a"), [x + 0.07, 0.7 + i * 0.3, 0.3], [0, 0, 0], 0.02); }); } },
  "sigmapack-builder": { title: ["SigmaPack", "Builder"], bg: "#056b46", rim: "#a6ffd6", make(g) {
    const n = sub(g, [0, 0.55, 0], [0, 0.62, 0]); for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) { const out = (x === 2 && y === 2) || (x === 2 && z === 2 && y === 1); const k = out ? 0.42 + y * 0.12 : 0; box(n, [0.7, 0.7, 0.7], paint((x + y + z) % 5 === 0 ? "#e50914" : (x + z) % 2 ? "#f2fff8" : "#19b87a"), [(x - 1) * 0.73 + k, (y - 0.25) * 0.73 + k * 0.8, (z - 1) * 0.73 + (z === 2 ? k * 0.6 : 0)], out ? [0.3 * z, 0.4, 0.25] : [0, 0, 0], 0.08); } } },
  "soar-mini-enricher": { title: ["Soar Mini", "Enricher"], bg: "#05657d", rim: "#9df0ff", cam: [0, 4.4, 9], look: [0, 0.75, 0], make(g) {
    const n = sub(g, [0, 0, 0], [0, -0.35, 0]); for (let x = 0; x < 7; x++) for (let z = 0; z < 5; z++) { const hot = x === 3 && z === 2; box(n, [0.62, hot ? 0.5 : 0.24, 0.62], hot ? paint("#e50914", { emissive: "#e50914", emissiveIntensity: 0.6 }) : paint((x + z) % 2 ? "#e9fbff" : "#0c8aa8"), [(x - 3) * 0.7, hot ? 0.25 : 0.12, (z - 2) * 0.7]); }
    const m = sub(n, [0, 1.75, 0.5], [-0.25, 0.35, 0]); ring(m, 0.86, 0.11, metal("#e8edf2")); const l = cyl(m, 0.82, 0.82, 0.05, glass("#ffffff", 0.16), [0, 0, 0], [P / 2, 0, 0]); l.userData.ghost = true; cyl(m, 0.1, 0.13, 1.5, paint("#17171a"), [1.16, -1.16, 0], [0, 0, P / 4]); } },
  "attck-tagger": { title: ["ATT&CK", "Tagger"], shift: 0.17, bg: "#b4480a", rim: "#ffd3a0", cam: [0, 3.9, 9.2], look: [0, 0.9, 0], make(g) {
    const n = sub(g, [0, 0, 0], [0, -0.55, 0]), r = rand(11); const hot = { "2,1": 1.7, "5,3": 1.15, "4,0": 1.4 };
    for (let x = 0; x < 8; x++) for (let z = 0; z < 5; z++) { const h = hot[`${x},${z}`], hh = h ?? 0.25 + r() * 0.45; box(n, [0.58, hh, 0.58], h ? paint("#e50914", { clearcoat: 1 }) : paint(r() > 0.5 ? "#fff1e2" : "#f0a05a"), [(x - 3.5) * 0.64, hh / 2, (z - 2) * 0.64], [0, 0, 0], 0.05);
      if (h) { const y = hh + 0.42; put(n, new THREE.ConeGeometry(0.15, 0.34, 40), metal("#ffd25a"), [(x - 3.5) * 0.64, y, (z - 2) * 0.64], [P, 0, 0]); ball(n, 0.2, metal("#ffd25a"), [(x - 3.5) * 0.64, y + 0.24, (z - 2) * 0.64]); } } } },
  rareguard: { title: ["RareGuard"], shift: 0.17, bg: "#3b1d96", rim: "#c9b3ff", cam: [0, 3.8, 9.4], look: [0, 0.7, 0], make(g) {
    for (let x = 0; x < 9; x++) for (let z = 0; z < 6; z++) { const odd = x === 5 && z === 3; ball(g, odd ? 0.46 : 0.29, odd ? paint("#ff1622", { emissive: "#ff1622", emissiveIntensity: 0.9, clearcoat: 1 }) : paint("#d9ceff"), [(x - 4) * 0.78 + (z % 2) * 0.39, odd ? 1.05 : 0.29, (z - 2.8) * 0.72]); } } },
  // ── skills ──
  "skill-frontend": { title: ["Frontend", "Delivery"], shift: 0.16, bg: "#0369a1", rim: "#bfeaff", async make(g) {
    browser(g, layout("#7dd3fc", true), 3, [-0.55, 2.02, -1], [0, -0.42, 0], "#0b1c33"); browser(g, layout("#e50914"), 3, [0.35, 1.25, 0.3], [0, -0.42, 0]); const n = sub(g, [1.95, 0, 1.15], [0, -0.42, 0]); box(n, [0.75, 1.5, 0.1], paint("#17171a"), [0, 0.77, 0], [0, 0, 0], 0.05); face(n, 0.66, 1.4, drawn(330, 700, (c) => { c.fillStyle = "#f4f7fb"; c.fillRect(0, 0, 330, 700); c.fillStyle = "#e50914"; c.fillRect(25, 60, 280, 270); c.fillStyle = "#0b1c33"; c.font = '96px "Bebas Neue"'; c.fillText("HELLO.", 25, 440); c.fillRect(25, 500, 160, 60); }), [0, 0.77, 0.056]); } },
  "skill-backend": { title: ["Application", "Engineering"], bg: "#04744f", rim: "#a9ffdc", make(g) {
    const n = sub(g, [0, 0, 0], [0, -0.55, 0]), r = rand(9); for (let i = 0; i < 5; i++) { const y = 0.33 + i * 0.6, o = i === 3 ? 0.55 : 0; box(n, [2.7, 0.5, 1.8], paint(i === 3 ? "#e50914" : i % 2 ? "#f1fff9" : "#12161a"), [0, y, o], [0, 0, 0], 0.07); for (let k = 0; k < 7; k++) cyl(n, 0.045, 0.045, 0.03, lamp(r() > 0.3 ? "#3dffa8" : "#ffd23d", 2.6), [-1.1 + k * 0.16, y, 0.91 + o], [P / 2, 0, 0]); for (let k = 0; k < 6; k++) box(n, [0.05, 0.28, 0.03], paint("#6b7280"), [0.4 + k * 0.15, y, 0.905 + o], [0, 0, 0], 0.01); } } },
  "skill-security": { title: ["Security", "Systems"], bg: "#a80f1c", rim: "#ffb0a6", make(g) { const n = sub(g, [0, 0.05, 0], [0, -0.45, 0]); padlock(n, paint("#fff6f3", { clearcoat: 1 }), metal("#dfe3e8"), paint("#17171a")); n.scale.setScalar(1.12); } },
  "skill-ops": { title: ["Research &", "Operations"], bg: "#5b21b6", rim: "#dcc8ff", make(g) {
    const n = sub(g, [0, 1.42, 0], [0, -0.4, 0]); solid(n, gearShape(1.35, 16, 0.5), 0.45, paint("#f3edff"), [-0.75, 0.05, 0]); solid(n, gearShape(0.86, 10, 0.3), 0.45, paint("#e50914", { clearcoat: 1 }), [1.33, 0.62, 0], [0, 0, 0.12]); solid(n, gearShape(0.66, 8, 0.22), 0.45, metal("#ffc93d"), [1.05, -0.82, 0.0], [0, 0, 0.2]); } },
  // ── how I work ──
  "exp-product": { title: ["Product-Level", "Thinking"], shift: 0.17, bg: "#c98a04", rim: "#fff0b8", make(g) {
    const n = sub(g, [0, 0, 0], [0, -0.5, 0]); for (let i = 0; i < 6; i++) box(n, [0.72, 0.4 * (i + 1), 1.5], paint(i === 5 ? "#17171a" : "#fff7df"), [-1.9 + i * 0.73, 0.2 * (i + 1), 0], [0, 0, 0], 0.04); cyl(n, 0.035, 0.035, 1.05, metal("#e8edf2"), [1.75, 2.92, 0]); solid(n, poly([[0, 0], [0.75, 0.25], [0, 0.5]]), 0.05, paint("#e50914"), [1.8, 2.9, 0], [0, 0, 0], 0.015); ball(n, 0.32, paint("#e50914", { clearcoat: 1 }), [-0.44, 1.52, 0.2]); } },
  "exp-security": { title: ["Security-Aware", "Delivery"], bg: "#9f1239", rim: "#ffc0cf", make(g) {
    const n = sub(g, [0, 1.55, 0], [0, -0.5, 0]); cyl(n, 1.5, 1.5, 0.55, metal("#c9ced6", 0.3), [0, 0, 0], [P / 2, 0, 0]); ring(n, 1.45, 0.12, metal("#eef1f5"), [0, 0, 0.27]); cyl(n, 1.08, 1.08, 0.16, paint("#17171a"), [0, 0, 0.33], [P / 2, 0, 0]); for (let i = 0; i < 12; i++) { const a = (i / 12) * P * 2; cyl(n, 0.075, 0.075, 0.12, metal("#ffc93d"), [Math.cos(a) * 1.27, Math.sin(a) * 1.27, 0.33], [P / 2, 0, 0]); } ring(n, 0.62, 0.065, metal("#ffc93d"), [0, 0, 0.62]); for (let i = 0; i < 3; i++) cyl(n, 0.055, 0.055, 1.24, metal("#ffc93d"), [0, 0, 0.62], [0, 0, (i * P) / 3]); cyl(n, 0.2, 0.2, 0.5, metal("#ffc93d"), [0, 0, 0.5], [P / 2, 0, 0]); } },
  "exp-collab": { title: ["Reliable", "Collaboration"], bg: "#0b7a70", rim: "#b6fff4", make(g) { const n = sub(g, [0, 1.5, 0], [0, -0.25, 0.12]); ring(n, 0.98, 0.27, paint("#f0fffc", { clearcoat: 1 }), [-0.72, 0, 0], [0.25, 0.35, 0]); ring(n, 0.98, 0.27, paint("#e50914", { clearcoat: 1 }), [0.72, 0, 0], [P / 2 - 0.25, 0.25, 0]); } },
  "exp-premium": { title: ["Premium", "Execution"], bg: "#6b21a8", rim: "#f0ccff", make(g) {
    cyl(g, 1.3, 1.4, 0.55, paint("#17171a", { clearcoat: 1 }), [0, 0.28, 0]); cyl(g, 1.31, 1.31, 0.05, metal("#ffc93d"), [0, 0.55, 0]);
    const gem = sub(g, [0, 0.62, 0], [0, 0.3, 0.1]); const m = new THREE.MeshPhysicalMaterial({ color: "#ff2233", metalness: 0.35, roughness: 0.04, clearcoat: 1, flatShading: true, envMapIntensity: 3 }); const geo = new THREE.LatheGeometry([[0.01, 0], [1.15, 1.35], [0.98, 1.6], [0.62, 1.82], [0, 1.82]].map(([a, b]) => new THREE.Vector2(a, b)), 10); put(gem, geo.toNonIndexed(), m).geometry.computeVertexNormals(); return (t) => (gem.rotation.y = 0.3 + (t - 1) * 1.5); } },
  // ── certificates without a scan: an object, never a mock certificate ──
  "cert-fullstack": { title: ["Fullstack", "Engineering"], bg: "#0b5cad", rim: "#c4e6ff", make(g) { const n = sub(g, [0, 0, 0], [0, 0.72, 0]); [["#17171a", 0.3], ["#fff", 1.05], ["#e50914", 1.8], ["#8fd0ff", 2.55]].forEach(([c, y]) => box(n, [2.2, 0.36, 2.2], paint(c, { clearcoat: 1 }), [0, y, 0], [0, 0, 0], 0.14)); [[-0.8, -0.8], [0.8, 0.8], [0.8, -0.8], [-0.8, 0.8]].forEach(([x, z]) => cyl(n, 0.06, 0.06, 2.4, metal("#e8edf2"), [x, 1.4, z])); } },
  "cert-attack": { title: ["MITRE ATT&CK", "Defender"], bg: "#b45309", rim: "#ffe0ae", make(g) { const m = paint("#fff6e8", { clearcoat: 1 }); const n = sub(g); lathe(n, [[0, 0], [1.02, 0], [1.05, 0.25], [0.86, 0.42], [0.88, 0.56], [0.62, 0.8], [0.52, 1.75], [0.66, 1.95], [0.82, 2.05], [0.82, 2.4], [0, 2.4]], m); for (let i = 0; i < 6; i++) { const a = (i / 6) * P * 2 + 0.2; box(n, [0.42, 0.42, 0.3], m, [Math.sin(a) * 0.67, 2.56, Math.cos(a) * 0.67], [0, a, 0], 0.05); } const pawn = (x, z) => { const q = sub(g, [x, 0, z]); lathe(q, [[0, 0], [0.42, 0], [0.42, 0.14], [0.26, 0.3], [0.16, 0.72], [0.28, 0.8], [0, 0.86]], paint("#e50914", { clearcoat: 1 })); ball(q, 0.25, paint("#e50914", { clearcoat: 1 }), [0, 1.03, 0]); }; pawn(-1.6, 1); pawn(1.65, 0.7); } },
  "cert-filesec": { title: ["File Security", "Associate"], bg: "#0e7490", rim: "#c0f6ff", make(g) { const n = sub(g, [0, 0.05, 0], [-0.08, -0.45, 0]); solid(n, poly([[0, 0], [2.9, 0], [2.9, 2.15], [1.35, 2.15], [1.1, 2.42], [0, 2.42]]), 0.1, paint("#ffc93d"), [-1.45, 0, -0.32]); [[0.1, 0.05], [0.28, -0.04], [0.46, 0.02]].forEach(([y, r], i) => box(n, [2.4, 2.1, 0.04], paint("#ffffff"), [0, 1.2 + y * 0.8, -0.16 + i * 0.11 - 0.05], [0, 0, r], 0.02)); box(n, [2.98, 1.75, 0.12], paint("#ffb200"), [0, 0.88, 0.32], [0.12, 0, 0], 0.05); const l = sub(n, [0.75, 0.05, 0.85]); padlock(l, paint("#e50914", { clearcoat: 1 }), metal("#e8edf2"), paint("#17171a")); l.scale.setScalar(0.6); } },
  "cert-soc": { title: ["SOC Analyst", "Blue Team"], bg: "#b3440c", rim: "#ffd9b0", cam: [0, 3.4, 9.4], look: [0, 1.2, 0], make(g) { const n = sub(g, [0, 1.35, 0], [-0.75, 0, 0]); cyl(n, 1.75, 1.85, 0.3, paint("#17171a"), [0, 0, 0], [P / 2, 0, 0]); [0.5, 0.95, 1.4].forEach((r) => ring(n, r, 0.022, lamp("#ff7a2f", 1.6), [0, 0, 0.17])); put(n, new THREE.CircleGeometry(1.55, 60, 0.35, 1.05), lamp("#ff2a14", 1.6), [0, 0, 0.18]); [[0.55, 1], [-0.8, 0.3], [0.7, -0.6]].forEach(([x, y], i) => ball(n, i ? 0.09 : 0.15, i ? paint("#fff") : lamp("#ffffff", 3), [x, y, 0.24])); box(g, [2.4, 0.3, 1.4], paint("#fff1e2"), [0, 0.15, -0.35]); } },
  "cert-founder": { title: ["Founder", "Certificate"], bg: "#a3195b", rim: "#ffc9e2", make(g) { const n = sub(g, [0, 0.75, 0], [0.05, 0.4, -0.22]); lathe(n, [[0, 0], [0.45, 0], [0.62, 0.55], [0.66, 1.05], [0.52, 1.7], [0.28, 2.15], [0, 2.4]], paint("#fff", { clearcoat: 1 })); lathe(n, [[0.525, 1.7], [0.29, 2.16], [0, 2.42]], paint("#e50914", { clearcoat: 1 })).scale.set(1.02, 1.002, 1.02); ring(n, 0.24, 0.06, metal("#ffc93d"), [0, 1.2, 0.62]); cyl(n, 0.22, 0.22, 0.06, paint("#0b2c4d", { clearcoat: 1 }), [0, 1.2, 0.62], [P / 2, 0, 0]); for (let i = 0; i < 3; i++) { const f = sub(n, [0, 0, 0], [0, (i * P * 2) / 3 + 0.5, 0]); solid(f, poly([[0.5, 0.75], [1.1, 0.05], [1.1, -0.35], [0.45, 0.05]]), 0.09, paint("#e50914", { clearcoat: 1 }), [0, 0, 0], [0, 0, 0], 0.03); } cyl(n, 0.3, 0.4, 0.22, paint("#17171a"), [0, -0.1, 0]); const r = rand(3); for (let i = 0; i < 22; i++) { const a = r() * 6.3, d = r() * 1.5; ball(g, 0.2 + r() * 0.34, paint("#ffe3f0", { roughness: 0.9, clearcoat: 0 }), [-0.1 + Math.cos(a) * d, 0.22, Math.sin(a) * d * 0.7]); } } },
  "cert-cloud": { title: ["Cloud &", "DevOps"], bg: "#4c33b8", rim: "#d9d0ff", make(g) { const m = paint("#ffffff", { roughness: 0.55, clearcoat: 0.2 }); [[-1.05, 2.05, 0, 0.62], [-0.35, 2.5, 0, 0.82], [0.55, 2.4, 0, 0.72], [1.2, 2.02, 0, 0.55], [0, 2, 0.25, 0.68], [0.6, 1.95, 0.2, 0.55], [-0.6, 1.92, 0.2, 0.52]].forEach(([x, y, z, r]) => ball(g, r, m, [x, y, z])); const n = sub(g, [0, 0, 0.1], [0, -0.35, 0]); [["#e50914", -1.05, 0.33], ["#17171a", 0, 0.33], ["#ffc93d", 1.05, 0.33], ["#8fd0ff", -0.5, 0.97]].forEach(([c, x, y]) => { box(n, [0.98, 0.6, 1.1], paint(c), [x, y, 0], [0, 0, 0], 0.03); for (let i = 0; i < 6; i++) box(n, [0.035, 0.48, 0.02], paint(c), [x - 0.38 + i * 0.152, y, 0.56], [0, 0, 0], 0.008); }); } },
  // ── Anthropic: the real certificates, photographed on set ──
  "cert-ai-fluency-foundations": cert("ai-fluency-foundations", "#3f5a2b", "#e8efd9", props.cap, ["AI Fluency", "Foundations"]),
  "cert-ai-fluency-students": cert("ai-fluency-students", "#5a5590", "#eceaff", props.books, ["AI Fluency", "Students"]),
  "cert-ai-fluency-educators": cert("ai-fluency-educators", "#2f6f60", "#dcf5ec", props.apple, ["AI Fluency", "Educators"]),
  "cert-claude-101": cert("claude-101", "#a5602f", "#fff0dd", props.bubble, ["Claude 101"]),
  "cert-claude-platform-101": cert("claude-platform-101", "#1f559c", "#dcebff", props.blocks, ["Claude", "Platform 101"]),
  "cert-claude-api": cert("claude-api", "#17458a", "#dcebff", props.braces, ["Claude API"]),
  "cert-claude-code-101": cert("claude-code-101", "#35502a", "#e8efd9", props.key, ["Claude", "Code 101"]),
  "cert-claude-code-in-action": cert("claude-code-in-action", "#4a6a1f", "#eef5d5", props.gear, ["Claude Code", "in Action"]),
  "cert-claude-cowork": cert("claude-cowork", "#6a4a8f", "#f0e6ff", props.cup, ["Claude", "Cowork"]),
  "cert-mcp-intro": cert("mcp-intro", "#1f7a78", "#d8f6f4", props.plug, ["Model Context", "Protocol"]),
  "cert-mcp-advanced": cert("mcp-advanced", "#474a8c", "#e6e7ff", props.hub, ["MCP", "Advanced"]),
};
// ── the "Why hire me" film: one set per reason (see film.mjs) ──
const site = async (id) => picture((await (await fetch("/src/data/previews.json")).json())[id].poster.replace(/^/, "/public"));
Object.assign(SETS, {
  "film-build": { bg: "#0b3f86", rim: "#bfe3ff", shift: 0.17, look: [0, 1.5, 0], cam: [0, 2, 10.5], async make(g) {
    const n = sub(g, [0, 0, 0], [0, -0.38, 0]);
    const spec = [["idol-trans", -1.5, 2.35, -1.5], ["riad-jabador", 1.75, 2.45, -1.2], ["mahal-productions", -1.35, 0.98, 0.3], ["kite-fun-morocco", 1.1, 1.05, 1]];
    const w = [];
    for (const [id, x, y, z] of spec) { const b = browser(n, await site(id), 2.85, [x, y, z], [0, 0, 0]); w.push([b, x, y, z]); }
    return (t) => w.forEach(([b, x, y, z], i) => { const e = ease(span(t + 0.12, i * 0.1, i * 0.1 + 0.45)); b.position.set(x * (1 + (1 - e) * 1.6), y + (1 - e) * 2.4, z + (1 - e) * 5); b.rotation.set((1 - e) * -1.1, (1 - e) * 1.5 * (i % 2 ? 1 : -1), (1 - e) * 0.5); });
  } },
  "film-protect": { bg: "#a80f1c", rim: "#ffb0a6", make(g) {
    const n = sub(g, [0, 0.05, 0], [0, -0.45, 0]); n.scale.setScalar(1.12);
    const s = padlock(n, paint("#fff6f3", { clearcoat: 1 }), metal("#dfe3e8"), paint("#17171a")); const y = s.position.y;
    return (t) => { const open = 1 - span(t, 0.3, 0.42) ** 2; s.position.y = y + open * 0.42; s.rotation.y = (1 - ease(span(t, 0.05, 0.3))) * 0.9; const hit = span(t, 0.42, 0.62); n.position.y = 0.05 + (t > 0.42 ? Math.sin(hit * P * 3) * (1 - hit) * 0.07 : 0); n.rotation.y = -0.6 + t * 0.4; };
  } },
  "film-automate": { bg: "#c98a04", rim: "#fff0b8", cam: [0, 3.3, 9.6], look: [0, 0.75, 0], shift: 0.16, make(g) {
    const last = paint("#e50914", { clearcoat: 1, emissive: "#ff1020", emissiveIntensity: 0 });
    const run = dominoes(g, 13, (i) => paint(i % 2 ? "#17171a" : "#fffaf0"), last, DOMINO_PATH);
    return (t) => { run(span(t, 0.06, 0.94)); last.emissiveIntensity = span(t, 0.84, 0.9) * 1.6; };
  } },
  "film-polish": { ...SETS["exp-premium"], title: undefined },
  "film-az": { ...SETS["about-amineddine"], title: undefined, shift: 0.19, make(g) {
    const n = sub(g, [0, 0, 0], [0, -0.42, 0]); const m = paint("#f00c18", { clearcoat: 1, roughness: 0.22 }); const l = az(n, m).children;
    box(g, [5, 0.24, 2.6], paint("#2b0306"), [0, -0.1, 0], [0, -0.42, 0]);
    return (t) => { l.forEach((x, i) => { const k = span(t + 0.08, i * 0.1, 0.16 + i * 0.1); x.position.y = (1 - k * k) * 5; x.rotation.z = (1 - k) * (i ? -0.35 : 0.35); }); n.rotation.y = -0.62 + ease(t) * 0.3; };
  } },
});
