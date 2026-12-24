// The 3D photo studio behind the card art and the "Why hire me" film.
// Every frame is many renders averaged together, each with the camera, the key
// light and a sky light nudged, which gives real soft shadows, contact shading
// and lens blur. Sets live in sets.js.
import * as THREE from "three";
import { SETS } from "./sets.js";

const halton = (i, b) => {
  let f = 1, r = 0;
  while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); }
  return r;
};

const gl = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
gl.shadowMap.enabled = true;
gl.shadowMap.type = THREE.PCFSoftShadowMap;
gl.autoClear = true;
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = (frag, uniforms, extra = {}) => {
  const m = new THREE.ShaderMaterial({
    uniforms, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `varying vec2 v;${frag}`, depthTest: false, depthWrite: false, toneMapped: false, ...extra,
  });
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
  return { s, m };
};
const add = quad("uniform sampler2D t;uniform float w;void main(){gl_FragColor=vec4(min(texture2D(t,v).rgb,vec3(24.))*w,1.);}",
  { t: { value: null }, w: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
const out = quad(`uniform sampler2D t;uniform float e;
vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);
const mat3 b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(b*x,0.,1.);}
void main(){vec3 c=aces(texture2D(t,v).rgb*e);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c,1.);}`,
{ t: { value: null }, e: { value: 1 } });

// softboxes, seen only in reflections
function envMap(tint) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(tint).multiplyScalar(0.12);
  const panel = (x, y, z, w, h, c, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  panel(-6, 5, 5, 5, 7, "#ffffff", 7);
  panel(7, 3, 2, 1.6, 9, "#ffffff", 9);
  panel(0, 9, 0, 9, 3, "#ffffff", 5);
  panel(4, 2, -8, 9, 3, tint, 8);
  const p = new THREE.PMREMGenerator(gl);
  const t = p.fromScene(s, 0.02).texture;
  p.dispose();
  return t;
}

let current = null;
async function build(id, W, H) {
  if (current?.id === id && current.W === W) return current;
  const def = SETS[id];
  const scene = new THREE.Scene();
  const { bg, rim = "#ffffff", key = 1, shift = 0.2, lift = 0, cam = [0, 2.1, 10], look = [0, 1.35, 0], fov = 26, blur = 0.05 } = def;
  scene.background = new THREE.Color(bg);
  scene.environment = envMap(rim);
  scene.environmentIntensity = 0.5;
  // seamless paper
  const pts = [];
  for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI / 2; pts.push([-5 - Math.sin(a) * 4, 4 - Math.cos(a) * 4]); }
  const prof = [[14, 0], ...pts, [-9, 30]];
  const g = new THREE.BufferGeometry(), v = [], ix = [];
  prof.forEach(([z, y]) => v.push(-40, y, z, 40, y, z));
  for (let i = 0; i < prof.length - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals();
  const cyc = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: bg, roughness: 0.62, side: 2, envMapIntensity: 0.35 }));
  cyc.receiveShadow = true;
  scene.add(cyc);

  const shadow = (l, size) => { l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.025; };
  const keyL = new THREE.SpotLight("#fff4e6", 620 * key, 0, 0.42, 0.9, 2); shadow(keyL, 1024);
  keyL.target.position.set(0, 1, 0);
  const dome = new THREE.DirectionalLight("#ffffff", 1.25 * key); shadow(dome, 1024);
  Object.assign(dome.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.1, far: 40 });
  const rimL = new THREE.SpotLight(rim, 520, 0, 0.6, 1, 2);
  rimL.position.set(5.5, 5, -4.5); rimL.target.position.set(0, 1.2, 0);
  scene.add(keyL, keyL.target, dome, rimL, rimL.target);

  const group = new THREE.Group();
  scene.add(group);
  const anim = await def.make(group);
  group.traverse((o) => { if (o.isMesh && !o.userData.ghost) { o.castShadow = o.receiveShadow = true; } });
  const camera = new THREE.PerspectiveCamera(fov, W / H, 0.1, 100);
  current = { id, W, H, def, scene, keyL, dome, camera, anim, shift, lift, cam, look, blur };
  return current;
}

let rt, acc;
function shoot(c, W, H, samples, t, push, dt = 0) {
  if (!rt || rt.width !== W || rt.height !== H) {
    gl.setPixelRatio(1); gl.setSize(W, H);
    rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
    acc = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false });
  }
  c.anim?.(t);
  gl.setRenderTarget(acc); gl.setClearColor(0, 1); gl.clear();
  const look = new THREE.Vector3(...c.look), base = new THREE.Vector3(...c.cam);
  if (push) { base.x += push[0]; base.y += push[1]; base.z += push[2]; }
  for (let i = 0; i < samples; i++) {
    if (dt) c.anim?.(Math.min(1, t + (dt * i) / samples)); // open shutter: motion blur
    const a = halton(i + 1, 2), b = halton(i + 1, 3), d = halton(i + 1, 5), e = halton(i + 1, 7);
    const ang = a * Math.PI * 2, r = Math.sqrt(b);
    c.keyL.position.set(-4.5 + Math.cos(ang) * r * 1.5, 7.5 + Math.sin(ang) * r * 1.5, 6);
    const el = Math.sqrt(d), az = e * Math.PI * 2;
    c.dome.position.set(Math.cos(az) * el * 14, Math.sqrt(1 - d) * 14 + 1, Math.sin(az) * el * 14);
    const right = new THREE.Vector3().subVectors(look, base).cross(new THREE.Vector3(0, 1, 0)).normalize();
    c.camera.position.copy(base).addScaledVector(right, Math.cos(e * 6.28) * Math.sqrt(a) * c.blur).add(new THREE.Vector3(0, Math.sin(e * 6.28) * Math.sqrt(a) * c.blur, 0));
    c.camera.lookAt(look);
    c.camera.setViewOffset(W, H, -c.shift * W + d - 0.5, c.lift * H + b - 0.5, W, H);
    gl.setRenderTarget(rt); gl.clear(); gl.render(c.scene, c.camera);
    add.m.uniforms.t.value = rt.texture; add.m.uniforms.w.value = 1 / samples;
    gl.autoClear = false; gl.setRenderTarget(acc); gl.render(add.s, quadCam); gl.autoClear = true;
  }
  out.m.uniforms.t.value = acc.texture; out.m.uniforms.e.value = c.def.exposure ?? 1;
  gl.setRenderTarget(null); gl.render(out.s, quadCam);
}

const cv = document.createElement("canvas"), x = cv.getContext("2d");
const glow = document.createElement("canvas"), gx = glow.getContext("2d");
function develop(W, H, { bloom = 0.35, grain = true } = {}) {
  cv.width = W; cv.height = H;
  x.drawImage(gl.domElement, 0, 0);
  // halation from the brightest parts only
  glow.width = W / 4; glow.height = H / 4;
  gx.filter = `brightness(0.62) contrast(4) blur(${W / 130}px)`;
  gx.drawImage(gl.domElement, 0, 0, W / 4, H / 4);
  x.globalCompositeOperation = "screen"; x.globalAlpha = bloom; x.drawImage(glow, 0, 0, W, H);
  x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
  const v = x.createRadialGradient(W * 0.62, H * 0.45, H * 0.35, W * 0.55, H * 0.5, W * 0.72);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.62)");
  x.fillStyle = v; x.fillRect(0, 0, W, H);
  if (!grain) return;
  const d = x.getImageData(0, 0, W, H), p = d.data;
  let s = 7;
  for (let i = 0; i < p.length; i += 4) { s = (s * 16807) % 2147483647; const n = (s / 2147483647 - 0.5) * 7; p[i] += n; p[i + 1] += n; p[i + 2] += n; }
  x.putImageData(d, 0, 0);
}
function title(W, H, lines) {
  const l = x.createLinearGradient(0, H, W * 0.42, H * 0.25);
  l.addColorStop(0, "rgba(0,0,0,.72)"); l.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = l; x.fillRect(0, 0, W, H);
  const font = (n) => (x.font = `${n}px "Bebas Neue"`);
  font(100);
  const widest = Math.max(...lines.map((t) => x.measureText(t).width));
  const size = Math.min(0.124 * W, (W * 0.43 * 100) / widest);
  font(size);
  x.fillStyle = "#fff"; x.textBaseline = "alphabetic";
  x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = W / 47; x.shadowOffsetY = W / 320;
  lines.forEach((t, i) => x.fillText(t, W * 0.05, H * 0.925 - (lines.length - 1 - i) * size * 0.87));
  x.shadowColor = "transparent";
  font(W * 0.0575); x.fillStyle = "#e50914"; x.fillText("AZ", W * 0.05, H * 0.135);
}

window.ids = Object.keys(SETS);
/** One still; `card` also returns the version with the title set on it. */
window.still = async (id, { W = 1600, H = 900, samples = 128, t = 1 } = {}) => {
  await document.fonts.load('100px "Bebas Neue"');
  const c = await build(id, W, H);
  shoot(c, W, H, samples, t);
  develop(W, H, c.def);
  const art = cv.toDataURL("image/png");
  if (!c.def.title) return { art };
  title(W, H, c.def.title);
  return { art, card: cv.toDataURL("image/png") };
};
/** One film frame. */
window.frame = async (id, { W, H, samples, t, push, dt }) => {
  const c = await build(id, W, H);
  shoot(c, W, H, samples, t, push, dt);
  develop(W, H, { ...c.def, grain: false });
  return cv.toDataURL("image/jpeg", 0.95);
};
window.ready = true;
