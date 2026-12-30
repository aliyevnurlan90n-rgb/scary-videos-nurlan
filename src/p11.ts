// "The Doorbell" part 1. Every frame is a pure function of its number: window.renderFrame(f) -> JPEG data URL.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import TM from "./timing10.json";
import avatarUrl from "./logo.png";
import ENV from "./env10.json";
import fontUrl from "../node_modules/@fontsource/luckiest-guy/files/luckiest-guy-latin-400-normal.woff2";
import { Pen, bodyFront, bodySide, RUN, CRAWL, FrontOpts, Outfit, CREEP, INK, Expr } from "./toon9";

const K = (window as any).K || 1, W = Math.round(1080 * K), H = Math.round(1920 * K), FPS = ((window as any).FPSX || 30);
export const DUR = 50.48;
type V3 = [number, number, number];
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sm = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
const L3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ---------------------------------------------------------------- renderer
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the composite shader encodes sRGB itself
renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(50, W / H, 0.03, 120);

const canvas2 = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const paint = (w: number, h: number, fn: (g: CanvasRenderingContext2D) => void) => { const c = canvas2(w, h); fn(c.getContext("2d")!); return tex(c); };
const mat = (color: string, map?: THREE.Texture) => map ? new THREE.MeshLambertMaterial({ map }) : new THREE.MeshLambertMaterial({ color });
const glow = (color: string, k = 1) => { const m = new THREE.MeshBasicMaterial({ color }); m.color.multiplyScalar(k); return m; };

const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p: V3, parent: THREE.Object3D) => {
  const o = new THREE.Mesh(g, m); o.position.set(...p); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
};
const box = (s: V3, c: string | THREE.Material, p: V3, parent: THREE.Object3D, r = 0) =>
  mesh(r ? new RoundedBoxGeometry(s[0], s[1], s[2], 4, r) : new THREE.BoxGeometry(...s), typeof c === "string" ? mat(c) : c, p, parent);
const cyl = (r0: number, r1: number, h: number, c: string | THREE.Material, p: V3, parent: THREE.Object3D, n = 24) =>
  mesh(new THREE.CylinderGeometry(r0, r1, h, n), typeof c === "string" ? mat(c) : c, p, parent);
const plane = (w: number, h: number, m: THREE.Material, p: V3, parent: THREE.Object3D) => mesh(new THREE.PlaneGeometry(w, h), m, p, parent);
const soft = (m: THREE.Mesh) => { m.userData.skip = true; m.castShadow = m.receiveShadow = false; return m; }; // no ink

// ---------------------------------------------------------------- painted textures
const planks = (base: string, line: string, n: number, rep: [number, number]) => {
  const t = paint(1024, 1024, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
    const h = 1024 / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = `rgba(${i % 2 ? "255,255,255" : "0,0,20"},${0.03 + 0.05 * ((i * 7) % 5) / 5})`; g.fillRect(i * h, 0, h, 1024);
      g.strokeStyle = "rgba(20,10,30,.16)"; g.lineWidth = 3;
      for (let k = 0; k < 3; k++) { const x = i * h + h * (0.25 + 0.25 * k); g.beginPath(); g.moveTo(x, (k * 311 + i * 97) % 700); g.bezierCurveTo(x + 8, 300, x - 8, 500, x, ((k * 311 + i * 97) % 700) + 300); g.stroke(); }
      g.strokeStyle = line; g.lineWidth = 6; g.strokeRect(i * h, -10, h, 1044);
      g.beginPath(); g.moveTo(i * h, (i * 389) % 1024); g.lineTo(i * h + h, (i * 389) % 1024); g.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t;
};
const wallpaper = (a: string, b: string, rep: [number, number]) => {
  const t = paint(512, 512, (g) => {
    g.fillStyle = a; g.fillRect(0, 0, 512, 512); g.fillStyle = b;
    for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 60, 512);
    g.fillStyle = "rgba(255,255,255,.10)";
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.save(); g.translate(i * 128 + 94, j * 128 + 40 + (i % 2) * 64); g.rotate(0.785); g.fillRect(-7, -7, 14, 14); g.restore(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t;
};
const radial = (inner: string, outer: string, sy = 1) => paint(256, 256, (g) => {
  g.translate(128, 128); g.scale(1, sy); const r = g.createRadialGradient(0, 0, 0, 0, 0, 126); r.addColorStop(0, inner); r.addColorStop(1, outer); g.fillStyle = r; g.fillRect(-128, -128, 256, 256);
});

/** a door leaf hinged at its left edge, front face toward +z; returns pivot + handle pivot */
const makeDoor = (parent: THREE.Object3D, x: number, z: number, w: number, h: number, col: string, dark: string, lever = true) => {
  const pivot = new THREE.Group(); pivot.position.set(x, 0, z); parent.add(pivot);
  box([w, h, 0.05], col, [w / 2, h / 2 + 0.02, 0], pivot);
  for (const [cy, hh] of [[h * 0.3, h * 0.36], [h * 0.75, h * 0.32]]) {
    box([w * 0.7, hh, 0.02], dark, [w / 2, cy, 0.022], pivot, 0.008);
    box([w * 0.58, hh - 0.1, 0.02], col, [w / 2, cy, 0.032], pivot, 0.008);
  }
  const handle = new THREE.Group(); handle.position.set(w - 0.085, h * 0.48, 0.03); pivot.add(handle);
  const plate = box([0.065, 0.24, 0.012], "#c79a3e", [w - 0.085, h * 0.48 - 0.03, 0.032], pivot, 0.005);
  const hole = cyl(0.008, 0.008, 0.004, "#1a1420", [w - 0.085, h * 0.48 - 0.1, 0.041], pivot); hole.rotation.x = Math.PI / 2;
  plate.castShadow = false;
  const stem = cyl(0.016, 0.016, 0.06, "#e3b851", [0, 0, 0.03], handle); stem.rotation.x = Math.PI / 2;
  if (lever) box([0.15, 0.028, 0.022], "#e3b851", [-0.06, 0, 0.06], handle, 0.01);
  else mesh(new THREE.SphereGeometry(0.036, 24, 16), mat("#e3b851"), [0, 0, 0.065], handle);
  return { pivot, handle };
};
const frame = (parent: THREE.Object3D, x: number, z: number, w: number, h: number, col: string) => {
  box([0.09, h + 0.1, 0.14], col, [x - 0.045, h / 2 + 0.05, z], parent); box([0.09, h + 0.1, 0.14], col, [x + w + 0.045, h / 2 + 0.05, z], parent);
  box([w + 0.22, 0.11, 0.16], col, [x + w / 2, h + 0.08, z], parent);
};

// ================================================================ BEDROOM  (origin)
const bed = new THREE.Group(); scene.add(bed);
{
  const floor = mesh(new THREE.PlaneGeometry(4.2, 7), mat("", planks("#8a5a48", "#3a2030", 8, [1.3, 2])), [0, 0, 3.5], bed); floor.rotation.x = -Math.PI / 2;
  const wp = (w: number, h: number) => mat("", wallpaper("#5f7fae", "#5673a2", [w / 1.1, h / 1.1]));
  plane(2.6, 2.7, wp(2.6, 2.7), [-0.8, 1.35, 0], bed);
  plane(0.75, 2.7, wp(0.75, 2.7), [1.725, 1.35, 0], bed);
  plane(0.85, 0.65, wp(0.85, 0.65), [0.925, 2.375, 0], bed);
  const lw = plane(7, 2.7, wp(7, 2.7), [-2.1, 1.35, 3.5], bed); lw.rotation.y = Math.PI / 2;
  const rw = plane(7, 2.7, wp(7, 2.7), [2.1, 1.35, 3.5], bed); rw.rotation.y = -Math.PI / 2;
  const ce = plane(4.2, 7, mat("#5d6f98"), [0, 2.7, 3.5], bed); ce.rotation.x = Math.PI / 2;
  box([2.6, 0.12, 0.03], "#c9d2e4", [-0.8, 0.06, 0.015], bed); box([0.66, 0.12, 0.03], "#c9d2e4", [1.77, 0.06, 0.015], bed);
  box([0.03, 0.12, 7], "#c9d2e4", [-2.085, 0.06, 3.5], bed); box([0.03, 0.12, 7], "#c9d2e4", [2.085, 0.06, 3.5], bed);
  // bed: open underneath (0.30 m gap)
  const B = -0.75;
  box([1.6, 1.15, 0.08], "#7a4636", [B, 0.62, 0.07], bed, 0.03);
  box([1.5, 0.12, 2.0], "#7a4636", [B, 0.36, 1.1], bed, 0.02);
  for (const x of [-0.69, 0.69]) for (const z of [0.2, 2.02]) box([0.09, 0.31, 0.09], "#5f3428", [B + x, 0.155, z], bed);
  box([1.42, 0.2, 1.94], "#dfe4f2", [B, 0.5, 1.1], bed, 0.07);
  box([0.62, 0.34, 0.2], "#eef1fa", [B - 0.36, 0.74, 0.22], bed, 0.09).rotation.x = -0.25;
  box([0.62, 0.34, 0.2], "#eef1fa", [B + 0.36, 0.74, 0.22], bed, 0.09).rotation.x = -0.25;
  box([1.54, 0.26, 1.42], "#b0413f", [B, 0.54, 1.4], bed, 0.09);
  box([1.56, 0.27, 0.2], "#e8d9b0", [B, 0.545, 0.74], bed, 0.08);
  box([0.62, 0.16, 1.05], "#b0413f", [B, 0.66, 1.3], bed, 0.075); // legs under the blanket
  // nightstand + clock are on the wall side
  box([0.4, 0.5, 0.4], "#6b3f33", [-1.83, 0.25, 0.3], bed, 0.015); box([0.32, 0.16, 0.02], "#7f4d3e", [-1.83, 0.36, 0.505], bed, 0.006);
  mesh(new THREE.SphereGeometry(0.018, 12, 8), mat("#e3b851"), [-1.83, 0.36, 0.525], bed);
  // window with moonlit sky
  const sky = paint(512, 512, (g) => {
    const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, "#152a78"); q.addColorStop(1, "#4a78d0"); g.fillStyle = q; g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#fff"; for (let i = 0; i < 26; i++) g.fillRect((i * 197) % 512, (i * 131) % 330, 3 + (i % 3), 3 + (i % 3));
    g.fillStyle = "#fdf6d8"; g.beginPath(); g.arc(345, 170, 62, 0, 7); g.fill(); g.fillStyle = "#e6dcb8"; for (const [x, y, r] of [[325, 160, 12], [365, 190, 9], [355, 145, 7]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.strokeStyle = "#101a3c"; g.lineWidth = 16; g.lineCap = "round";
    g.beginPath(); g.moveTo(-10, 520); g.quadraticCurveTo(90, 380, 190, 330); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(90, 405); g.lineTo(80, 300); g.moveTo(130, 368); g.lineTo(220, 390); g.moveTo(85, 340); g.lineTo(40, 290); g.stroke();
  });
  plane(0.95, 0.8, new THREE.MeshBasicMaterial({ map: sky }), [B, 1.98, 0.012], bed);
  for (const y of [1.56, 1.98, 2.4]) box([1.05, y === 1.98 ? 0.035 : 0.06, 0.05], "#dfe5f2", [B, y, 0.03], bed);
  for (const x of [-0.5, 0, 0.5]) box([x ? 0.06 : 0.035, 0.88, 0.05], "#dfe5f2", [B + x, 1.98, 0.03], bed);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cyl(0.05, 0.065, 1.05, "#3f4f94", [B + s * (0.56 + i * 0.085), 1.95, 0.08], bed, 12).castShadow = false;
  cyl(0.014, 0.014, 1.7, "#c79a3e", [B, 2.49, 0.09], bed).rotation.z = Math.PI / 2;
  // rug
  const rug = cyl(0.8, 0.8, 0.02, "#7467b0", [0.75, 0.012, 2.1], bed, 48); rug.scale.z = 0.7; const r2 = cyl(0.62, 0.62, 0.02, "#d9b65c", [0.75, 0.017, 2.1], bed, 48); r2.scale.z = 0.7;
  const r3 = cyl(0.56, 0.56, 0.02, "#7467b0", [0.75, 0.022, 2.1], bed, 48); r3.scale.z = 0.7;
  // poster on the brother's wall
  const poster = paint(384, 512, (g) => {
    g.fillStyle = "#f0c755"; g.fillRect(0, 0, 384, 512); g.fillStyle = "#28346e"; g.fillRect(24, 24, 336, 464);
    g.fillStyle = "#e8553f"; g.beginPath(); g.moveTo(192, 90); g.quadraticCurveTo(270, 190, 240, 330); g.lineTo(144, 330); g.quadraticCurveTo(114, 190, 192, 90); g.fill();
    g.fillStyle = "#dfe9ff"; g.beginPath(); g.arc(192, 210, 34, 0, 7); g.fill(); g.fillStyle = "#f0c755"; g.beginPath(); g.moveTo(155, 335); g.lineTo(192, 440); g.lineTo(229, 335); g.fill();
  });
  const po = plane(0.6, 0.8, mat("", poster), [-2.09, 1.65, 1.75], bed); po.rotation.y = Math.PI / 2;
  // chair
  const C = new THREE.Group(); C.position.set(1.72, 0, 0.75); C.rotation.y = -0.45; bed.add(C);
  box([0.44, 0.05, 0.42], "#a8703f", [0, 0.46, 0], C, 0.015);
  for (const x of [-0.19, 0.19]) { box([0.045, 0.46, 0.045], "#8a5830", [x, 0.23, 0.18], C); box([0.045, 1.0, 0.045], "#8a5830", [x, 0.5, -0.19], C); }
  box([0.42, 0.1, 0.035], "#a8703f", [0, 0.93, -0.19], C, 0.01); C.name = "chair";
}
// clock
const clockC = canvas2(512, 256), clockT = tex(clockC);
box([0.3, 0.16, 0.12], "#23222e", [-1.8, 0.58, 0.36], bed, 0.03);
const clockFace = plane(0.25, 0.12, new THREE.MeshBasicMaterial({ map: clockT }), [-1.8, 0.58, 0.4215], bed); clockFace.castShadow = false;
{
  const g = clockC.getContext("2d")!; g.fillStyle = "#12060a"; g.fillRect(0, 0, 512, 256);
  const seg = [[1, 1, 1, 0, 1, 1, 1], [0, 0, 1, 0, 0, 1, 0], [1, 0, 1, 1, 1, 0, 1], [1, 0, 1, 1, 0, 1, 1], [0, 1, 1, 1, 0, 1, 0], [1, 1, 0, 1, 0, 1, 1], [1, 1, 0, 1, 1, 1, 1], [1, 0, 1, 0, 0, 1, 0]];
  const dig = (n: number, x: number) => {
    const w = 86, h = 84, y = 40; g.lineWidth = 18; g.lineCap = "round"; g.strokeStyle = "#ff4a3a";
    const s: number[][] = [[0, 0, w, 0], [0, 0, 0, h], [w, 0, w, h], [0, h, w, h], [0, h, 0, 2 * h], [w, h, w, 2 * h], [0, 2 * h, w, 2 * h]];
    s.forEach((q, i) => { if (!seg[n][i]) return; g.beginPath(); const dx = Math.sign(q[2] - q[0]) * 11, dy = Math.sign(q[3] - q[1]) * 11; g.moveTo(x + q[0] + dx, y + q[1] + dy); g.lineTo(x + q[2] - dx, y + q[3] - dy); g.stroke(); });
  };
  dig(2, 62); dig(4, 236); dig(7, 368); g.fillStyle = "#ff4a3a"; g.beginPath(); g.arc(192, 95, 11, 0, 7); g.arc(192, 160, 11, 0, 7); g.fill(); clockT.needsUpdate = true;
}
frame(bed, 0.5, 0.02, 0.85, 2.03, "#c9d2e4");
const bdoor = makeDoor(bed, 0.5, -0.02, 0.85, 2.03, "#b9834f", "#94643a");
// dark hallway behind the door
box([1.6, 2.6, 0.02], new THREE.MeshBasicMaterial({ color: "#05060f" }), [0.92, 1.3, -1.4], bed);
// light under the door + two feet
const slitC = canvas2(1024, 256), slitT = tex(slitC);
const slit = soft(plane(0.85, 0.035, new THREE.MeshBasicMaterial({ map: slitT }), [0.925, 0.018, 0.012], bed));
const spill = soft(plane(1.3, 0.9, new THREE.MeshBasicMaterial({ map: slitT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.6 }), [0.925, 0.006, 0.47], bed)); spill.rotation.x = -Math.PI / 2;
let footX: number[] | null = null;
const drawSlit = (feet: number, on: number) => {
  const g = slitC.getContext("2d")!; g.globalCompositeOperation = "source-over"; g.fillStyle = "#000"; g.fillRect(0, 0, 1024, 256);
  if (on > 0) {
    const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, `rgba(255,190,90,${on})`); q.addColorStop(1, "rgba(255,150,50,0)"); g.fillStyle = q; g.fillRect(0, 0, 1024, 256);
    const s = g.createLinearGradient(0, 0, 1024, 0); s.addColorStop(0, "#000"); s.addColorStop(0.2, "rgba(0,0,0,0)"); s.addColorStop(0.8, "rgba(0,0,0,0)"); s.addColorStop(1, "#000"); g.fillStyle = s; g.fillRect(0, 0, 1024, 256);
    if (feet > 0) { g.fillStyle = `rgba(0,0,0,${feet})`; g.filter = "blur(7px)"; for (const x of footX ?? [385, 545]) g.fillRect(x, -20, 96, 300); g.filter = "none"; }
  }
  slitT.needsUpdate = true;
};
// phone-glow under the bed: the clue for part 2
const under = soft(plane(0.75, 0.3, new THREE.MeshBasicMaterial({ map: radial("rgba(110,180,255,.8)", "rgba(40,90,200,0)", 0.8), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), [-0.85, 0.12, 0.6], bed));
{ // pitch dark under the bed
  const d = () => new THREE.MeshBasicMaterial({ color: "#05040f", transparent: true, opacity: 0.93, depthWrite: false });
  const a = soft(plane(1.4, 1.86, d(), [-0.75, 0.004, 1.08], bed)); a.rotation.x = -Math.PI / 2; a.renderOrder = -2; const b = soft(plane(1.42, 0.3, d(), [-0.75, 0.15, 0.13], bed)); b.renderOrder = -2;
  const e = soft(plane(1.4, 0.35, new THREE.MeshBasicMaterial({ map: paint(8, 128, (g) => { const q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, "rgba(5,4,15,.93)"); q.addColorStop(1, "rgba(5,4,15,0)"); g.fillStyle = q; g.fillRect(0, 0, 8, 128); }), transparent: true, depthWrite: false }), [-0.75, 0.005, 2.18], bed)); e.rotation.x = -Math.PI / 2; e.renderOrder = -2;
}
const underPhone = soft(box([0.1, 0.012, 0.17], glow("#cfe6ff", 1.4), [-0.8, 0.05, 0.72], bed));
// jacket on the chair (flat card)
const RED = "#d8433b";
const jacketT = paint(700, 800, (g) => {
  const p = new Pen(g); p.ol = 15;
  p.poly([[190, 120], [90, 210], [60, 560], [70, 700], [150, 705], [180, 420]], "#b5322e");
  p.poly([[510, 120], [610, 210], [640, 560], [630, 700], [550, 705], [520, 420]], "#b5322e");
  p.poly([[250, 80], [450, 80], [530, 130], [545, 690], [350, 710], [155, 690], [170, 130]], RED);
  p.poly([[250, 80], [350, 190], [450, 80], [420, 50], [280, 50]], "#8d2424");
  p.stroke([[350, 190], [350, 705]], 11); for (const y of [270, 390, 510, 630]) { p.dot(385, y, 16, INK); p.dot(385, y, 11, "#f3cf55"); }
  p.stroke([[215, 520], [290, 500]], 11); p.stroke([[430, 500], [495, 520]], 11);
  g.globalCompositeOperation = "source-atop"; const q = g.createLinearGradient(0, 0, 700, 300); q.addColorStop(0, "rgba(20,30,110,0)"); q.addColorStop(1, "rgba(20,30,110,.55)"); g.fillStyle = q; g.fillRect(0, 0, 700, 800);
});
const jacket = plane(0.56, 0.64, new THREE.MeshBasicMaterial({ map: jacketT, transparent: true, alphaTest: 0.35, color: "#c4ccff" }), [0, 0.8, -0.12], bed.getObjectByName("chair")!);
 jacket.userData.char = true; jacket.castShadow = false;
// lights
const moon = new THREE.SpotLight("#7fa6ff", 60, 14, 0.62, 0.5, 1.6); moon.position.set(-1.6, 3.6, 5.6); moon.target.position.set(-0.1, 0.4, 0.4);
{ // keep the ceiling from blocking the moon key
  bed.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.position.y > 2.65) o.castShadow = false; });
}
moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); moon.shadow.bias = -0.002; bed.add(moon, moon.target);
const amb = new THREE.HemisphereLight("#5f7df0", "#2c2a78", 1.15); bed.add(amb);
const phoneL = new THREE.PointLight("#a9d4ff", 1.6, 3.2, 1.6); phoneL.position.set(-0.7, 1.0, 1.0); bed.add(phoneL);
const doorL = new THREE.PointLight("#ffab4a", 0, 2.4, 1.6); doorL.position.set(0.92, 0.12, 0.35); bed.add(doorL);

// ================================================================ PORCH  (x = -40), doorbell camera looks toward +z
const porch = new THREE.Group(); porch.position.x = -40; scene.add(porch);
const porchL = new THREE.PointLight("#ffd79a", 5, 5, 1.5);
const starry = (o: THREE.Object3D) => {
  const t = paint(1024, 1024, (g) => {
    const q = g.createLinearGradient(0, 0, 0, 1024); q.addColorStop(0, "#0d1c5c"); q.addColorStop(0.62, "#2f55ae"); q.addColorStop(1, "#5a80cc"); g.fillStyle = q; g.fillRect(0, 0, 1024, 1024);
    g.fillStyle = "#dfe8ff"; for (let i = 0; i < 90; i++) { const r = 1 + (i % 3); g.fillRect((i * 397) % 1024, (i * 211) % 600, r + 1, r + 1); }
  });
  const m = plane(80, 44, new THREE.MeshBasicMaterial({ map: t }), [0, 14, 38], o); m.rotation.y = Math.PI; m.castShadow = false; return m;
};
{
  starry(porch);
  const gr = plane(80, 44, mat("#3f7a58"), [0, -0.16, 20], porch); gr.rotation.x = -Math.PI / 2;
  const deck = plane(4.4, 1.9, mat("", planks("#9a7352", "#33202c", 7, [2, 1])), [0, 0, 0.95], porch); deck.rotation.x = -Math.PI / 2;
  box([4.4, 0.16, 0.1], "#7d5a40", [0, -0.09, 1.9], porch);
  const path = paint(512, 1024, (g) => { g.fillStyle = "#8f95b4"; g.fillRect(0, 0, 512, 1024); g.strokeStyle = "#4a4c70"; g.lineWidth = 9; for (let i = 0; i < 8; i++) { g.strokeRect(i % 2 ? -140 : 0, i * 128, 260, 128); g.strokeRect(i % 2 ? 120 : 260, i * 128, 260, 128); } });
  const pa = plane(1.5, 7, mat("", path), [0, -0.15, 5.4], porch); pa.rotation.x = -Math.PI / 2;
  const road = plane(80, 4.5, mat("#3c4060"), [0, -0.145, 11.6], porch); road.rotation.x = -Math.PI / 2;
  box([80, 0.12, 0.3], "#8f95b4", [0, -0.1, 9.2], porch);
  for (let i = -5; i < 6; i++) { const d = plane(1.2, 0.14, mat("#e8d48a"), [i * 2.6, -0.14, 11.6], porch); d.rotation.x = -Math.PI / 2; }
  for (const x of [-1.85, 1.85]) { box([0.17, 3, 0.17], "#d5dcec", [x, 1.45, 1.8], porch); box([0.26, 0.2, 0.26], "#d5dcec", [x, 0.1, 1.8], porch); }
  for (const s of [-1, 1]) { box([0.95, 0.07, 0.09], "#d5dcec", [s * 1.32, 0.88, 1.8], porch); for (let i = 0; i < 5; i++) box([0.05, 0.8, 0.05], "#d5dcec", [s * (0.98 + i * 0.17), 0.45, 1.8], porch); }
  box([4.4, 0.22, 0.3], "#c3cbe0", [0, 2.95, 1.8], porch);
  // houses across the street
  const house = (x: number, w: number, h: number, c: string, rc: string, lit: number[]) => {
    const G = new THREE.Group(); G.position.set(x, -0.15, 19); G.rotation.y = Math.PI; porch.add(G);
    box([w, h, 4], c, [0, h / 2, 0], G);
    const roof = mesh(new THREE.CylinderGeometry(0.01, w * 0.62, 2, 4, 1), mat(rc), [0, h + 1, 0], G); roof.rotation.y = Math.PI / 4; roof.scale.set(1.2, 1, 0.9);
    box([0.8, 1.7, 0.1], "#4b3350", [0, 0.85, 2.02], G);
    [[-w * 0.3, 1.5], [w * 0.3, 1.5], [-w * 0.25, h - 1], [w * 0.25, h - 1]].forEach(([a, b], i) => { box([1.0, 1.0, 0.1], "#d5dcec", [a, b, 2.0], G); plane(0.8, 0.8, lit.includes(i) ? glow("#ffc65c", 1.1) : glow("#1b2a66"), [a, b, 2.06], G); });
  };
  house(-6.4, 5, 4.4, "#7d6aa8", "#3a3568", []); house(0.6, 5.2, 4, "#5f8f98", "#40406f", [2]); house(7.4, 5, 4.6, "#a06f7a", "#3a3568", []);
  const tree = (x: number, z: number, s: number) => { cyl(0.12 * s, 0.18 * s, 2 * s, "#5a3c3c", [x, s - 0.2, z], porch, 10); for (const [a, b, r] of [[0, 2.7, 1], [-0.6, 2.2, 0.7], [0.65, 2.25, 0.75]]) mesh(new THREE.SphereGeometry(r * s, 18, 12), mat("#2e6a58"), [x + a * s, b * s, z], porch); };
  tree(-3.4, 7.2, 1); tree(4.2, 14.5, 1.3); tree(-9, 15, 1.2);
  // mailbox + street lamp
  box([0.08, 1, 0.08], "#7d5a40", [1.35, 0.3, 8.5], porch); box([0.3, 0.26, 0.5], "#c94b40", [1.35, 0.88, 8.5], porch, 0.06);
  cyl(0.06, 0.09, 4.6, "#30344f", [2.2, 2.1, 9.3], porch, 12); box([0.9, 0.08, 0.1], "#30344f", [1.8, 4.4, 9.3], porch);
  box([0.4, 0.12, 0.22], glow("#ffe2a0", 1.8), [1.45, 4.32, 9.3], porch, 0.04);
  const cone = soft(mesh(new THREE.ConeGeometry(1.7, 4.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: "#ffce70", transparent: true, opacity: 0.13, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }), [1.45, 2.1, 9.3], porch));
  cone.renderOrder = 3; cone.name = "cone";
  const pool = soft(plane(5, 3.6, new THREE.MeshBasicMaterial({ map: radial("rgba(255,206,112,.75)", "rgba(255,190,90,0)"), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), [1.2, -0.12, 9], porch)); pool.rotation.x = -Math.PI / 2;
  porch.add(new THREE.HemisphereLight("#6e90ff", "#2a3a80", 1.5));
  const m2 = new THREE.DirectionalLight("#9fbcff", 1.5); m2.position.set(-6, 9, -4); m2.target.position.set(0, 0, 6); porch.add(m2, m2.target);
  const pl = porchL; pl.position.set(0, 2.5, 0.8); porch.add(pl);
}
// the front door seen from outside (x = -60)
const fd = new THREE.Group(); fd.position.x = -60; scene.add(fd);
{
  const sid = paint(512, 512, (g) => { g.fillStyle = "#8fa3cc"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(30,30,90,.35)"; g.fillRect(0, i * 64 + 52, 512, 12); } });
  sid.wrapS = sid.wrapT = THREE.RepeatWrapping; sid.repeat.set(2, 2); for (const q of [-1, 1]) plane(2, 4, mat("", sid), [q * 1.45, 1.6, -0.06], fd);
  plane(3, 5, new THREE.MeshBasicMaterial({ color: "#04050d" }), [0, 1.2, -1.6], fd).castShadow = false;
  frame(fd, -0.45, 0, 0.9, 2.05, "#dfe5f2");
  fd.add(new THREE.HemisphereLight("#7d98ff", "#2a3a80", 1.4)); const l = new THREE.PointLight("#ffd79a", 4, 5, 1.4); l.position.set(-0.5, 1.9, 1.3); fd.add(l);
}
const fdoor = makeDoor(fd, -0.45, 0, 0.9, 2.05, "#2f7a72", "#225a56", false);
const key = new THREE.Group(); key.position.set(0.365, 0.884, 0.05); fd.add(key);
{
  const m = "#f0cd62"; box([0.012, 0.018, 0.09], m, [0, 0, 0.045], key, 0.003);
  const ring = mesh(new THREE.TorusGeometry(0.024, 0.008, 12, 28), mat(m), [0, 0, 0.11], key); ring.rotation.y = Math.PI / 2;
}
const hand = new THREE.Group(); fd.add(hand);
{ // ink-dot hand + red sleeve
  const c = canvas2(1000, 700), p = new Pen(c.getContext("2d")!); p.ol = 26;
  p.poly([[1010, 430], [1010, 720], [560, 560], [440, 440], [500, 350], [620, 360]], RED); p.stroke([[470, 400], [330, 300]], 74, "#3b1c26"); p.dot(290, 270, 74); p.dot(225, 235, 34);
  const m = plane(0.5, 0.35, new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, alphaTest: 0.35, color: "#c4ccff" }), [0.1, -0.035, 0], hand); m.userData.char = true;
}

// ================================================================ STAIRS  (x = 40): camera at the top, steps go down toward -z
const st = new THREE.Group(); st.position.x = 40; scene.add(st);
{
  const wood = () => mat("", planks("#8a5a48", "#3a2030", 5, [1, 1]));
  const top = plane(2.4, 3, wood(), [0, 0, 1.5], st); top.rotation.x = -Math.PI / 2;
  for (let i = 1; i <= 12; i++) { box([1.5, 0.05, 0.31], "#a06a50", [0, -0.18 * i - 0.025, -0.27 * i + 0.13], st); box([1.5, 0.18, 0.02], "#d5dcec", [0, -0.18 * i + 0.09, -0.27 * i + 0.27], st); box([0.72, 0.012, 0.315], "#8e3440", [0, -0.18 * i + 0.006, -0.27 * i + 0.132], st); }
  const lf = plane(2.6, 4, wood(), [0, -2.34, -5.2], st); lf.rotation.x = -Math.PI / 2;
  const wt = (w: number, h: number) => mat("", wallpaper("#6d83b5", "#647aab", [w, h]));
  const lw = plane(10, 5.4, wt(8, 4.4), [-0.76, 0.3, -2.2], st); lw.rotation.y = Math.PI / 2;
  const rw = plane(10, 5.4, wt(8, 4.4), [0.76, 0.3, -2.2], st); rw.rotation.y = -Math.PI / 2;
  plane(2.6, 5.4, wt(2.2, 4.4), [0, 0.3, -7], st);
  const c = plane(2.6, 10, mat("#5d6f98"), [0, 2.7, -2.2], st); c.rotation.x = Math.PI / 2;
  const rail = box([0.06, 0.07, 4.2], "#7a4636", [0.7, -0.35, -1.65], st, 0.02); rail.rotation.x = -Math.atan(0.18 / 0.27);
  for (const [z, y, h] of [[-1.0, 1.0, 0.44], [-2.1, 0.35, 0.36]]) { const a = box([0.03, h * 1.25, h], "#c79a3e", [-0.745, y, z], st); a.castShadow = false; box([0.034, h, h * 0.76], "#22305f", [-0.743, y, z], st); }
  st.add(new THREE.HemisphereLight("#5f7df0", "#2c2a78", 1.0));
}
const down = new THREE.PointLight("#ffb050", 0, 11, 1.3); down.position.set(0.3, 0.3, -6.1); st.add(down);
const lampM = glow("#ffd080", 0.15); const lampShade = cyl(0.13, 0.22, 0.24, lampM, [0.2, -0.75, -6.6], st); lampShade.castShadow = false; cyl(0.025, 0.025, 1.3, "#30344f", [0.2, -1.5, -6.6], st);

// ================================================================ characters
const HAIR = "#3a2620";
const HERO: Outfit = { pj: true, jacket: "#79a7e0", pants: "#6f97d6", boots: "#f1efe6", hat: "hair", hair: HAIR, buttons: "#f1efe6" };
const DOUBLE: Outfit = { hand: INK, jacket: RED, pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: HAIR, buttons: "#f3cf55" };
const UM = 1.72 / 777; // metres per design unit
type Lit = "mystery" | "phone" | "cool" | "feed" | "sil" | "closet" | "under";
class Card {
  c: any; g: CanvasRenderingContext2D; t: any; m: THREE.Mesh; ox: number; key = ""; clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 10);
  constructor(public o: Outfit, parent: THREE.Object3D, w = 600) {
    this.ox = (w - 600) * 1.5; this.c = canvas2(w * 3, 3000); this.g = this.c.getContext("2d")!; this.t = tex(this.c);
    this.m = plane(w * UM, 1000 * UM, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: this.t, transparent: true, alphaTest: 0.3, clippingPlanes: [this.clip] }), [0, 0, 0], parent);
    this.m.userData.char = true; this.m.castShadow = false; this.m.visible = false; this.t.generateMipmaps = true;
  }
  set(opts: FrontOpts & { side?: boolean; stride?: number; gait?: "run" | "skid" | "crawl"; pose?: number }, sole: V3, lit: Lit, creep = 0, clipY = -10, s = 1) {
    this.m.visible = true; this.m.position.set(sole[0], sole[1] + 475 * UM * s, sole[2]); this.m.scale.setScalar(s); this.clip.constant = -clipY;
    const k = JSON.stringify([opts, lit, creep]); if (k === this.key) return; this.key = k;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, 4200, 3000); g.setTransform(3, 0, 0, 3, this.ox, 0);
    CREEP.k = creep; if (opts.side) bodySide(new Pen(g), this.o, { seed: 4, phase: opts.phase, expr: opts.expr, mode: opts.gait ?? (opts.mode === "march" ? "march" : "stand"), pose: opts.pose, stride: opts.stride, blink: 0 }); else bodyFront(new Pen(g), this.o, { seed: 4, ...opts });
    const bg = back.getContext("2d")!; bg.clearRect(0, 0, 4200, 3000); bg.drawImage(this.c, 0, 0);
    g.globalCompositeOperation = lit === "sil" ? "source-atop" : "multiply"; // multiply keeps the ink dark
    const fill = (f: string | CanvasGradient) => { g.fillStyle = f; g.fillRect(-400, 0, 1400, 1000); };
    if (lit === "phone") { // glow from the phone at chest height, night blue above
      const q = g.createRadialGradient(330, 470, 60, 330, 440, 430); q.addColorStop(0, "#e4f3ff"); q.addColorStop(0.45, "#b9cdfb"); q.addColorStop(1, "#6a78cc"); fill(q);
    } else if (lit === "cool") { const q = g.createLinearGradient(140, 0, 520, 200); q.addColorStop(0, "#eef3ff"); q.addColorStop(1, "#a9b6ee"); fill(q); }
    else if (lit === "closet") { const q = g.createLinearGradient(170, 0, 430, 60); q.addColorStop(0, "#2a2a5c"); q.addColorStop(0.45, "#5a64a8"); q.addColorStop(1, "#a9b6ee"); fill(q); }
    else if (lit === "under") fill("#7d86cf");
    else if (lit === "feed") { const q = g.createLinearGradient(0, 150, 0, 900); q.addColorStop(0, "#f6f2f6"); q.addColorStop(1, "#b9b6e2"); fill(q); }
    else if (lit === "mystery") { // face lost in the dark, only eye-shine; the jacket keeps a hint of red
      fill("#574a72"); g.globalCompositeOperation = "source-atop"; const q = g.createLinearGradient(0, 380, 0, 560); q.addColorStop(0, "rgba(8,6,20,1)"); q.addColorStop(1, "rgba(8,6,20,.35)"); fill(q);
    } else { fill("rgba(9,7,24,1)"); }
    if (lit !== "sil") { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-in"; g.drawImage(back, 0, 0); }
    const rm = RIM[lit]; if (rm) { const w = this.c.width, q = rimC.getContext("2d")!; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "source-over"; q.clearRect(0, 0, w, 3000); q.drawImage(back, 0, 0, w, 3000, 0, 0, w, 3000); q.globalCompositeOperation = "destination-out"; q.drawImage(back, 0, 0, w, 3000, rm[2] * 3, rm[3] * 3, w, 3000); q.globalCompositeOperation = "source-in"; q.fillStyle = rm[0]; q.fillRect(0, 0, w, 3000); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = lit === "mystery" ? "source-atop" : "overlay"; g.globalAlpha = rm[1]; g.drawImage(rimC, 0, 0, w, 3000, 0, 0, w, 3000); g.globalAlpha = 1; }
    if (lit === "mystery") { const a = ((opts.headTilt ?? 0) * Math.PI) / 180, bob = 0.015 * 777 * Math.cos(4 * Math.PI * (opts.phase ?? 0)) * (opts.mode === "stroll" ? 1 : 0); g.globalCompositeOperation = "source-over"; g.setTransform(3, 0, 0, 3, this.ox, 0); g.shadowColor = "#dff3ff"; g.shadowBlur = 45; g.fillStyle = "#ffffff"; for (const x of [-31, 31]) { const ex = 300 + x * Math.cos(a) + 111 * Math.sin(a), ey = 420 + bob + x * Math.sin(a) - 111 * Math.cos(a); g.beginPath(); g.arc(ex, ey, 11, 0, 7); g.fill(); g.fill(); }
      if (creep > 0) { g.save(); g.translate(300, 420 + bob); g.rotate(a); const W = 60 * (0.55 + 0.45 * creep), N = 9, up = (q: number) => -72 - 24 * q * q * creep, lo = (q: number) => up(q) + 36 * creep * (1 - q * q) + 1; g.shadowBlur = 26; g.fillStyle = "#ffffff";
        for (let i = 0; i < N; i++) { const q0 = -1 + (2 * i) / N, q1 = q0 + 2 / N, m = (q0 + q1) / 2, h = lo(m) - up(m); g.beginPath(); g.moveTo(q0 * W + 0.7, up(q0)); g.lineTo(q1 * W - 0.7, up(q1)); g.lineTo(m * W, up(m) + h * 0.74); g.closePath(); g.fill();
          if (i < N - 1) { const c = q1, hh = lo(c) - up(c); g.beginPath(); g.moveTo(m * W + 1.2, lo(m)); g.lineTo((m + 2 / N) * W - 1.2, lo(m + 2 / N)); g.lineTo(c * W, lo(c) - hh * 0.62); g.closePath(); g.fill(); } } g.restore(); }
      g.shadowBlur = 0; }
    this.t.needsUpdate = true;
  }
}
const back = canvas2(4200, 3000), rimC = canvas2(4200, 3000);
/** rim light: colour, strength, which way the silhouette is shifted (away from the light) */
const RIM: Partial<Record<Lit, [string, number, number, number]>> = { mystery: ["#5b82ff", 0.95, -7, 6], phone: ["#e6f4ff", 0.6, -15, 1], under: ["#b9c8ff", 0.55, -13, 9], cool: ["#eef3ff", 0.5, -13, 8], feed: ["#ffe9bd", 0.45, 13, 8], closet: ["#c9d5ff", 0.5, -12, 7] };
const heroC = new Card(HERO, bed), dblP = new Card(DOUBLE, porch), dblS = new Card(DOUBLE, st);
dblP.m.rotation.y = Math.PI;
const fling = plane(1.3, 0.95, new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.35, map: paint(900, 660, (g) => { const p = new Pen(g); p.ol = 16; const q: [number, number][] = []; for (let i = 0; i <= 40; i++) q.push([60 + i * 19.5, 150 + 55 * Math.sin(i * 0.42)]); for (let i = 40; i >= 0; i--) q.push([60 + i * 19.5, 500 + 60 * Math.sin(i * 0.42 + 1.2)]); p.poly(q, "#c24a48"); for (let i = 1; i < 6; i++) p.stroke([[i * 145, 230 + 30 * Math.sin(i)], [i * 145 + 20, 450]], 9, "#8d2f38"); }) }), [0, 0, 0], bed); fling.userData.char = true; fling.castShadow = false; fling.visible = false;
(fling.material as THREE.MeshBasicMaterial).side = THREE.DoubleSide;
const blob = (parent: THREE.Object3D) => { const m = soft(plane(0.75, 0.32, new THREE.MeshBasicMaterial({ map: radial("rgba(6,6,30,.75)", "rgba(6,6,30,0)"), transparent: true, depthWrite: false }), [0, 0, 0], parent)); m.rotation.x = -Math.PI / 2; m.visible = false; return m; };
const footB = blob(bed), footP = blob(porch);
const bedEyes = [0, 1].map(() => { const g = new THREE.Group(); bed.add(g); soft(mesh(new THREE.CircleGeometry(0.036, 24), glow("#ffffff", 0.95), [0, 0, 0], g)); soft(mesh(new THREE.CircleGeometry(0.012, 16), glow("#05030c"), [0, 0, 0.004], g)); g.visible = false; return g; });
const silEyes = [0, 1].map(() => soft(mesh(new THREE.CircleGeometry(0.02, 20), glow("#ffffff", 1.2), [0, 0, 0], st)));

// "Z" letters drifting out of the brother's wall
const zT = paint(256, 256, (g) => { const p = new Pen(g); g.lineJoin = "round"; const z: [number, number][] = [[60, 60], [196, 60], [60, 196], [196, 196]]; p.stroke(z, 62); p.stroke(z, 34, "#dfe9ff"); });
const zs = [0, 1, 2, 3].map(() => soft(plane(0.3, 0.3, new THREE.MeshBasicMaterial({ map: zT, transparent: true, depthWrite: false }), [0, 0, 0], bed)));

// ================================================================ the phone (its own spot in front of the camera, bedroom behind)
const ph = new THREE.Group(); ph.position.set(0.35, 1.1, 2.9); bed.add(ph);
box([0.56, 1.1, 0.05], "#1b1c26", [0, 0, 0], ph, 0.024);
const scrC = canvas2(900, 1860), scrT = tex(scrC);
const scr = plane(0.51, 1.054, new THREE.MeshBasicMaterial({ map: scrT }), [0, 0, 0.027], ph); scr.castShadow = false;
{
  const c = canvas2(900, 900), p = new Pen(c.getContext("2d")!); p.stroke([[900, 860], [520, 640], [330, 420]], 120, "#3d4a72"); p.stroke([[560, 670], [330, 420]], 84); p.dot(300, 385, 70);
  const thumb = plane(0.5, 0.5, new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, alphaTest: 0.35 }), [0.33, -0.48, 0.06], ph); thumb.userData.char = true; thumb.castShadow = false; thumb.name = "thumb";
}
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const F = "Inter, 'DejaVu Sans', sans-serif";
type Msg = { t: number; me: boolean; s: string[] };
const MSGS: Msg[] = [{ t: 22.35, me: true, s: ["Is someone in", "the house?"] }, { t: 25.15, me: false, s: ["Yes."] }, { t: 25.8, me: false, s: ["Don't make", "a sound."] }, { t: 30.85, me: false, s: ["It's outside", "your door."] }, { t: 32.0, me: false, s: ["Hide under", "the bed."] }, { t: 33.0, me: false, s: ["NOW."] }];
let CLK = "2:47";
const statusBar = (g: CanvasRenderingContext2D, col: string) => {
  g.fillStyle = col; g.font = `bold 40px ${F}`; g.textAlign = "left"; g.fillText(CLK, 60, 74); for (let i = 0; i < 4; i++) g.fillRect(690 + i * 16, 70 - i * 8, 11, 8 + i * 8); g.lineWidth = 4; g.strokeStyle = col; rr(g, 772, 44, 62, 30, 8); g.stroke(); g.fillRect(778, 50, 20, 18);
};
const drawChat = (T: number, typing: boolean) => {
  const g = scrC.getContext("2d")!; g.fillStyle = "#141a33"; g.fillRect(0, 0, 900, 1860); g.fillStyle = "#202a50"; g.fillRect(0, 0, 900, 290); statusBar(g, "#e8eeff");
  g.fillStyle = "#e08a3c"; g.beginPath(); g.arc(140, 195, 58, 0, 7); g.fill(); g.fillStyle = "#ffe2c2"; g.beginPath(); g.ellipse(140, 204, 34, 32, 0, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(129, 204, 5, 0, 7); g.arc(151, 204, 5, 0, 7); g.fill();
  g.fillStyle = "#fff"; g.font = `bold 58px ${F}`; g.fillText("Brother", 228, 194); g.fillStyle = "#6fe08b"; g.font = `36px ${F}`; g.fillText("online", 230, 246);
  let list = MSGS.filter((m) => m.t <= T), hs = list.map((m) => m.s.length * 84 + 60 + 34), tot = hs.reduce((a, b) => a + b, 0) + (typing ? 150 : 0);
  let y = Math.min(360, (T > 36.9 ? 1290 : 1640) - tot); g.save(); g.beginPath(); g.rect(0, 292, 900, 1390); g.clip();
  list.forEach((m, i) => {
    g.font = `bold 64px ${F}`; const w = Math.max(...m.s.map((s) => g.measureText(s).width)) + 84, h = m.s.length * 84 + 60, k = sm(-0.02, 0.16, T - m.t), x = m.me ? 850 - w : 50;
    g.save(); g.translate(m.me ? 850 : 50, y + h); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.translate(-(m.me ? 850 : 50), -(y + h));
    g.fillStyle = m.me ? "#3b82f0" : m.s[0] === "NOW." ? "#c9342f" : "#e9edf8"; rr(g, x, y, w, h, 44); g.fill(); g.fillStyle = m.me || m.s[0] === "NOW." ? "#fff" : "#161a2c"; m.s.forEach((s, j) => g.fillText(s, x + 42, y + 92 + j * 84)); g.restore(); y += hs[i];
  });
  if (typing) { g.fillStyle = "#e9edf8"; rr(g, 50, y, 210, 116, 50); g.fill(); for (let i = 0; i < 3; i++) { g.fillStyle = "#7b86a8"; g.beginPath(); g.arc(105 + i * 50, y + 58 - 14 * Math.max(0, Math.sin(T * 9 - i)), 15, 0, 7); g.fill(); } }
  g.restore();
  g.fillStyle = "#202a50"; g.fillRect(0, 1680, 900, 180); g.fillStyle = "#33406f"; rr(g, 50, 1715, 800, 104, 52); g.fill();
  const full = "Is someone in the house?", n = Math.floor(clamp((T - 20.5) / 1.7) * full.length);
  g.font = `44px ${F}`; g.fillStyle = "#fff"; if (T < 22.35 && T > 20) g.fillText(full.slice(0, n) + (Math.floor(T * 4) % 2 ? "|" : ""), 92, 1784); else { g.fillStyle = "#8c97bd"; g.fillText("Message", 92, 1784); }
  scrT.needsUpdate = true;
};
const feedCopy = canvas2(540, 960);
const drawClip = (T: number) => {
  const g = scrC.getContext("2d")!; g.fillStyle = "#0c1020"; g.fillRect(0, 0, 900, 1860); statusBar(g, "#fff"); g.font = `bold 50px ${F}`; g.fillText("Front door", 60, 180);
  g.save(); rr(g, 40, 230, 820, 1380, 40); g.clip(); g.drawImage(feedCopy, 0, 60, 540, 860, 0, 230, 900, 1433); g.restore();
  g.fillStyle = "rgba(255,255,255,.28)"; rr(g, 70, 1690, 760, 14, 7); g.fill(); const k = clamp((T - 7.4) / 3.4); g.fillStyle = "#ff5a48"; rr(g, 70, 1690, 760 * k + 14, 14, 7); g.fill(); g.beginPath(); g.arc(70 + 760 * k, 1697, 22, 0, 7); g.fill();
  g.fillStyle = "#cfd8f5"; g.font = `40px ${F}`; g.fillText("2:36 AM", 70, 1780); scrT.needsUpdate = true;
};

// ================================================================ passes
const mkRT = (w: number, h: number, samples = 0, type: THREE.TextureDataType = THREE.HalfFloatType) => new THREE.WebGLRenderTarget(w, h, { samples, type, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
const rtC = mkRT(W, H, 4), rtN = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), rtA = mkRT(W / 4, H / 4), rtB = mkRT(W / 4, H / 4);
const nMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: "varying vec3 n; varying float z; void main(){ n=normalMatrix*normal; vec4 p=modelViewMatrix*vec4(position,1.); z=-p.z; gl_Position=projectionMatrix*p; }", fragmentShader: "varying vec3 n; varying float z; void main(){ gl_FragColor=vec4(normalize(n)*(gl_FrontFacing?1.:-1.), z); }" });
const cMat = (m: THREE.MeshBasicMaterial) => new THREE.ShaderMaterial({ clipping: true, clippingPlanes: m.clippingPlanes, uniforms: { map: { value: m.map }, th: { value: m.alphaTest } },
  vertexShader: "#include <clipping_planes_pars_vertex>\nvarying vec2 u; varying float z; void main(){ u=uv; vec4 mvPosition=modelViewMatrix*vec4(position,1.); z=-mvPosition.z; gl_Position=projectionMatrix*mvPosition;\n#include <clipping_planes_vertex>\n}",
  fragmentShader: "#include <clipping_planes_pars_fragment>\nuniform sampler2D map; uniform float th; varying vec2 u; varying float z; void main(){\n#include <clipping_planes_fragment>\nif(texture2D(map,u).a<th) discard; gl_FragColor=vec4(0.,0.,1.,-z); }" });
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); const qs = new THREE.Scene(); qs.add(quad); quad.frustumCulled = false; const qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const VS = "varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }";
const blurM = new THREE.ShaderMaterial({ depthTest: false, vertexShader: VS, uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, fragmentShader: "uniform sampler2D t; uniform vec2 d; varying vec2 u; void main(){ vec4 s=vec4(0.); float w=0.; for(int i=-5;i<=5;i++){ float k=exp(-float(i*i)/11.); s+=k*min(texture2D(t,u+d*float(i)),vec4(4.)); w+=k; } gl_FragColor=s/w; }" });
const comp = new THREE.ShaderMaterial({ depthTest: false, vertexShader: VS, uniforms: { c: { value: rtC.texture }, n: { value: rtN.texture }, b: { value: rtB.texture }, focus: { value: 0 }, dof: { value: 0 }, feed: { value: 0 }, glitch: { value: 0 }, T: { value: 0 }, vig: { value: 0.5 }, expo: { value: 1 } },
  fragmentShader: `uniform sampler2D c,n,b; uniform float focus,dof,feed,glitch,T,vig,expo; varying vec2 u;
  float h(float x){ return fract(sin(x*91.7)*4375.5); }
  void main(){ vec2 q=u; vec2 p=u-.5;
    if(feed>.5){ float r2=dot(p*vec2(.62,1.),p*vec2(.62,1.)); q=.5+p*(.80+.62*r2); }
    if(glitch>0.){ float row=floor(q.y*38.); float g=h(row+floor(T*30.)); if(g>.62) q.x+=(h(row*3.+T)-.5)*.16*glitch; }
    q=clamp(q,vec2(.001),vec2(.999));
    vec2 px=1./vec2(1080.,1920.); vec4 N=texture2D(n,q); float z=N.w==0.?200.:abs(N.w); float ink=0.;
    if(N.w>=0.){ float r=mix(2.5,1.5,smoothstep(3.,22.,z)); for(int i=0;i<8;i++){ float a=float(i)*.7854; vec4 M=texture2D(n,q+px*r*vec2(cos(a),sin(a))); if(M.w<0.) continue; float mz=M.w==0.?200.:M.w;
        float e=smoothstep(.02,.045,(mz-z)/z)+ (mz<199.&&z<199.? smoothstep(.45,.8,1.-dot(M.xyz,N.xyz)):0.); ink=max(ink,0.)+min(e,1.)*.25; } }
    ink=clamp(ink,0.,1.);
    vec3 s=texture2D(c,q).rgb; vec3 bl=texture2D(b,q).rgb;
    if(glitch>0.){ s.r=texture2D(c,q+vec2(.012*glitch,0.)).r; s.b=texture2D(c,q-vec2(.012*glitch,0.)).b; }
    s=mix(s,vec3(.006,.004,.012),ink*.94);
    float coc=dof*clamp(abs(z-focus)/max(focus,.2)*1.3-.18,0.,1.); s=mix(s,bl,smoothstep(0.,.7,coc));
    s+=max(bl-.42,0.)*.55; s*=expo;
    float v=dot(p*vec2(.9,1.),p*vec2(.9,1.)); s*=1.-vig*smoothstep(.08,.5,v);
    s=clamp(s,0.,1.); s=mix(12.92*s,1.055*pow(s,vec3(1./2.4))-.055,step(.0031308,s));
    float l=dot(s,vec3(.3,.59,.11));
    if(feed>.5){ s=mix(vec3(l),s,1.0)*vec3(.95,1.02,1.05); s+=.03; s*=.965+.035*sin(u.y*1920.*1.05); }
    else { s=mix(vec3(l),s,1.12); s=pow(s,vec3(.95)); }
    gl_FragColor=vec4(s,1.); }` });
const quadPass = (m: THREE.Material, rt: THREE.WebGLRenderTarget | null) => { quad.material = m; renderer.setRenderTarget(rt); renderer.render(qs, qc); };

type Look = { pos: V3; look: V3; fov: number; roll?: number; dof?: number; focus?: number; feed?: number; glitch?: number; vig?: number; expo?: number };
const draw3D = (L: Look, T: number) => {
  cam.position.set(...L.pos); cam.fov = L.fov; cam.updateProjectionMatrix(); cam.lookAt(...L.look); cam.rotateZ(((L.roll ?? 0) * Math.PI) / 180);
  renderer.setClearColor("#0a1030", 1); renderer.setRenderTarget(rtC); renderer.render(scene, cam);
  const sw: [THREE.Mesh, THREE.Material, boolean][] = [];
  scene.traverseVisible((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; sw.push([m, m.material as THREE.Material, m.visible]); });
  for (const [m, a] of sw) { if (m.userData.skip) m.visible = false; else if (m.userData.char) m.material = m.userData.cm ??= cMat(a as THREE.MeshBasicMaterial); else m.material = nMat; }
  renderer.shadowMap.enabled = false; renderer.setClearColor("#000000", 0); renderer.setRenderTarget(rtN); renderer.render(scene, cam); renderer.shadowMap.enabled = true;
  for (const [m, a, v] of sw) { m.material = a; m.visible = v; }
  blurM.uniforms.t.value = rtC.texture; blurM.uniforms.d.value.set(1.5 / (W / 4), 0); quadPass(blurM, rtA); blurM.uniforms.t.value = rtA.texture; blurM.uniforms.d.value.set(0, 1.5 / (H / 4)); quadPass(blurM, rtB);
  const U = comp.uniforms; U.dof.value = L.dof ?? 0; U.focus.value = L.focus ?? 3; U.feed.value = L.feed ?? 0; U.glitch.value = L.glitch ?? 0; U.T.value = T; U.vig.value = L.vig ?? 0.75; U.expo.value = L.expo ?? 1;
  quadPass(comp, null);
};

// ================================================================ PART 2 SETS
const hemi = (g: THREE.Object3D, k = 1.15) => g.add(new THREE.HemisphereLight("#5f7df0", "#2c2a78", k));
const wpm = (w: number, h: number, a: string, b: string) => mat("", wallpaper(a, b, [w / 1.1, h / 1.1]));
// ---- UNDER THE BED (x = 80), camera looks -z along the floor
const ub = new THREE.Group(); ub.position.x = 80; scene.add(ub);
{
  const f = plane(5, 5, mat("", planks("#8a5a48", "#3a2030", 9, [1.6, 1.6])), [0, 0, 0.5], ub); f.rotation.x = -Math.PI / 2;
  plane(5, 1.6, mat("#3a3560"), [0, 0.6, -1.3], ub);
  for (let i = 0; i < 9; i++) box([4, 0.05, 0.16], "#8a5830", [0, 0.8, -1.2 + i * 0.3], ub); // slats
  for (const x of [-0.95, 0.98]) box([0.1, 0.06, 3], "#7a4636", [x, 0.755, 0.1], ub);
  box([0.13, 0.8, 0.13], "#5f3428", [-0.86, 0.4, 0.2], ub); box([0.13, 0.8, 0.13], "#5f3428", [0.95, 0.4, -0.7], ub);
  mesh(new THREE.SphereGeometry(0.09, 20, 14), mat("#e8553f"), [-0.62, 0.09, -0.6], ub); box([0.3, 0.16, 0.22], "#a8703f", [0.62, 0.08, -1.0], ub, 0.01).rotation.y = 0.4;
  hemi(ub, 0.75); // the bed itself, seen from the side: we look in underneath it
  plane(5, 3, wpm(5, 3, "#5d78c8", "#5570be"), [0, 2.2, -1.29], ub); box([2.7, 0.16, 0.09], "#8a4a3a", [0, 0.86, 1.2], ub, 0.02); box([2.6, 0.24, 2.3], "#dfe4f2", [0, 1.03, 0.05], ub, 0.07); box([2.66, 0.12, 2.36], "#b8474c", [0, 1.17, 0.05], ub, 0.05);
  for (let i = 0; i < 9; i++) box([0.31, 0.34 + 0.05 * Math.sin(i * 2.1), 0.05], i % 2 ? "#b8474c" : "#c4504f", [-1.2 + i * 0.3, 1.04 - 0.02 * Math.sin(i * 2.1), 1.235], ub, 0.024);
  for (const x of [-1.24, 1.24]) box([0.13, 0.82, 0.13], "#6f3b30", [x, 0.41, 1.16], ub, 0.02); const mo = new THREE.PointLight("#9db8ff", 5, 6, 1.4); mo.position.set(0.8, 2.0, 3.2); ub.add(mo);
}
// the bedroom beyond the bed, for the opening dive: an open, lit doorway that swings shut
const ubBack = ub.children.filter((o) => o.position.z < -1.28 && o.position.z > -1.31), ubR = new THREE.Group(); ub.add(ubR); ubR.visible = false;
{ const f = plane(8, 4, mat("", planks("#8a5a48", "#3a2030", 14, [2.6, 1.4])), [0, -0.001, -3.99], ubR); f.rotation.x = -Math.PI / 2; plane(8, 4, wpm(8, 4, "#5d78c8", "#5570be"), [0, 2, -4.2], ubR); box([8, 0.14, 0.04], "#c9d2e4", [0, 0.07, -4.18], ubR); frame(ubR, -0.62, -4.18, 1.0, 2.05, "#dfe5f2"); box([1, 2.05, 0.02], new THREE.MeshBasicMaterial({ color: "#07081a" }), [-0.12, 1.03, -4.19], ubR);
  box([2.6, 0.12, 0.08], "#8a4a3a", [0, 0.84, -1.24], ubR, 0.02); for (let i = 0; i < 9; i++) box([0.31, 0.2 + 0.03 * Math.sin(i * 1.7), 0.05], i % 2 ? "#b8474c" : "#c4504f", [-1.2 + i * 0.3, 0.92, -1.27], ubR, 0.02); }
const ubDoor = plane(1, 2.05, glow("#ffb760", 1.25), [0, 1.03, -4.17], ubR), ubDL = new THREE.PointLight("#ffa04a", 0, 7, 1.2); ubDL.position.set(-0.1, 0.9, -3.3); ubR.add(ubDL);
const ubGl = soft(plane(2.6, 2.2, new THREE.MeshBasicMaterial({ map: radial("rgba(255,170,80,.6)", "rgba(255,140,60,0)"), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), [-0.12, 0.9, -4.0], ubR)); const ubSp = soft(plane(1.5, 3.4, new THREE.MeshBasicMaterial({ map: radial("rgba(255,170,80,.75)", "rgba(255,140,60,0)"), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), [-0.12, 0.012, -2.5], ubR)); ubSp.rotation.x = -Math.PI / 2;
const ubL = new THREE.PointLight("#8fc6ff", 0, 3, 1.4); ubL.position.set(0.42, 0.25, 0.35); ub.add(ubL);
const ubP = new THREE.Group(); ub.add(ubP); box([0.13, 0.235, 0.014], "#1b1c26", [0, 0, 0], ubP, 0.006); const ubScr = soft(plane(0.116, 0.22, glow("#cfe6ff", 1.5), [0, 0, 0.008], ubP));
const ubG = soft(plane(1.3, 1.0, new THREE.MeshBasicMaterial({ map: radial("rgba(110,180,255,.75)", "rgba(40,90,200,0)"), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), [0.42, 0.22, -0.1], ub));
// ---- HALLWAY (x = 120), looks -z
const hw = new THREE.Group(); hw.position.x = 120; scene.add(hw);
{
  const f = plane(1.7, 11, mat("", planks("#8a5a48", "#3a2030", 5, [1, 4])), [0, 0, -2.5], hw); f.rotation.x = -Math.PI / 2;
  const ru = plane(0.8, 9.4, mat("#8e3440"), [0, 0.01, -2.6], hw); ru.rotation.x = -Math.PI / 2; for (const x of [-0.36, 0.36]) { const q = plane(0.04, 9.4, mat("#d9b65c"), [x, 0.014, -2.6], hw); q.rotation.x = -Math.PI / 2; }
  const l = plane(11, 2.7, wpm(11, 2.7, "#6d83b5", "#647aab"), [-0.85, 1.35, -2.5], hw); l.rotation.y = Math.PI / 2; const r = plane(11, 2.7, wpm(11, 2.7, "#6d83b5", "#647aab"), [0.85, 1.35, -2.5], hw); r.rotation.y = -Math.PI / 2;
  const c = plane(1.7, 11, mat("#5d6f98"), [0, 2.7, -2.5], hw); c.rotation.x = Math.PI / 2; plane(1.7, 2.7, wpm(1.7, 2.7, "#6d83b5", "#647aab"), [0, 1.35, -7.6], hw);
  for (const s of [-1, 1]) box([0.03, 0.13, 11], "#c9d2e4", [s * 0.835, 0.065, -2.5], hw);
  for (const [s, z] of [[-1, -1.2], [1, -2.6], [-1, -4.4], [1, -5.6]]) { box([0.03, 0.62, 0.48], "#c79a3e", [s * 0.835, 1.55, z], hw); box([0.036, 0.52, 0.38], "#22305f", [s * 0.835, 1.55, z], hw); }
  hemi(hw, 0.9);
}
const hwLamp = glow("#ffd080", 1.3); const hwL = new THREE.PointLight("#ffb050", 3, 7, 1.4); hwL.position.set(0, 2.2, -3); hw.add(hwL);
{ box([0.05, 0.35, 0.05], "#30344f", [0, 2.55, -3], hw); cyl(0.1, 0.2, 0.18, hwLamp, [0, 2.32, -3], hw).castShadow = false; }
const hwDoor = new THREE.Group(); hwDoor.position.set(0, 0, -7.55); hw.add(hwDoor); frame(hwDoor, -0.43, 0.02, 0.86, 2.03, "#c9d2e4"); const hd = makeDoor(hwDoor, -0.43, 0.02, 0.86, 2.03, "#5f9a78", "#4a7d60");
{ const s = paint(512, 300, (g) => { g.fillStyle = "#f0c755"; g.fillRect(0, 0, 512, 300); g.strokeStyle = INK; g.lineWidth = 16; g.strokeRect(8, 8, 496, 284); g.fillStyle = INK; g.textAlign = "center"; g.font = "900 92px 'DejaVu Sans', sans-serif"; g.fillText("KEEP", 256, 130); g.fillText("OUT!", 256, 232); }); const q = plane(0.42, 0.25, mat("", s), [0.41, 1.55, 0.05], hd.pivot); q.rotation.z = 0.08; }
const hwRight: THREE.Object3D[] = hw.children.filter((o) => o.position.x > 0.8); // near wall, pulled away for the side-on run
const hwFloor = plane(3, 12, mat("", planks("#8a5a48", "#3a2030", 9, [1, 4])), [2.35, -0.002, -2.8], hw); hwFloor.rotation.x = -Math.PI / 2;
const hwSide = (on: boolean) => { hwRight.forEach((o) => (o.visible = !on)); hwFloor.visible = on; hwLamp.color.set("#ffd080").multiplyScalar(1.3); };
const hwOwn = new THREE.Group(); hwOwn.position.set(-0.84, 0, 0); hwOwn.rotation.y = Math.PI / 2; hw.add(hwOwn); frame(hwOwn, -0.4, 0.02, 0.8, 2.03, "#c9d2e4"); box([0.8, 2.03, 0.02], new THREE.MeshBasicMaterial({ color: "#0a0d24" }), [0, 1.015, 0.0], hwOwn);
const hwBro = new THREE.Group(); hwBro.position.set(-0.84, 0, -6.3); hwBro.rotation.y = Math.PI / 2; hw.add(hwBro); frame(hwBro, -0.43, 0.02, 0.86, 2.03, "#c9d2e4"); box([0.86, 2.03, 0.01], new THREE.MeshBasicMaterial({ color: "#0c1a30" }), [0, 1.03, 0.008], hwBro); const hbd = makeDoor(hwBro, -0.43, 0.02, 0.86, 2.03, "#5f9a78", "#4a7d60");
const hwFoot = blob(hw); hwFoot.rotation.z = Math.PI / 2;
const puffT = paint(200, 200, (g) => { const p = new Pen(g); p.ol = 10; for (const [x, y, q] of [[70, 120, 44], [128, 116, 50], [98, 78, 46]]) p.dot(x, y, q + 9, INK); for (const [x, y, q] of [[70, 120, 44], [128, 116, 50], [98, 78, 46]]) p.dot(x, y, q, "#c9cdf0"); });
const puffM = (q: THREE.Object3D) => { const m = plane(0.24, 0.24, new THREE.MeshBasicMaterial({ map: puffT, transparent: true, alphaTest: 0.4 }), [0, 0, 0], q); m.userData.char = true; m.castShadow = false; return m; };
const puffs = [0, 1, 2, 3].map(() => { const m = puffM(hw); m.rotation.y = Math.PI / 2; return m; });
const ubPf = [0, 1, 2, 3, 4, 5].map(() => puffM(ub));
const RUN_CAD = 2.6;
// ---- things that live under a bed
{ const cube = (x: number, z: number, ry: number, s: string, col: string) => { const f = paint(200, 200, (g) => { g.fillStyle = "#f3d9a4"; g.fillRect(0, 0, 200, 200); g.lineWidth = 18; g.strokeStyle = col; g.strokeRect(14, 14, 172, 172); g.fillStyle = col; g.font = "150px Inter, sans-serif"; g.font = "900 140px Inter, sans-serif"; g.textAlign = "center"; g.fillText(s, 100, 150); }); const m = mesh(new THREE.BoxGeometry(0.105, 0.105, 0.105), mat("", f), [x, 0.053, z], ub); m.rotation.y = ry; };
  cube(0.2, 1.38, 0.45, "A", "#d8433c"); cube(-0.2, 1.62, -0.5, "B", "#2f76d8");
  const cr = (x: number, z: number, ry: number, col: string) => { const g = new THREE.Group(); g.position.set(x, 0.014, z); g.rotation.y = ry; ub.add(g); const a = mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.12, 16), mat(col), [0, 0, 0], g); a.rotation.z = Math.PI / 2; const b = mesh(new THREE.ConeGeometry(0.012, 0.03, 16), mat(col), [0.075, 0, 0], g); b.rotation.z = -Math.PI / 2; }; cr(0.03, 1.72, 0.6, "#f0c33c"); cr(-0.09, 1.34, -0.35, "#63b85a");
  const fz = paint(260, 180, (g) => { const p = new Pen(g), C: [number, number, number][] = [[70, 110, 42], [120, 84, 50], [172, 104, 46], [120, 122, 44]]; for (const [x, y, q] of C) p.dot(x, y, q + 8, INK); for (let i = 0; i < 9; i++) p.stroke([[60 + i * 16, 90], [40 + i * 22, 24 + (i % 3) * 12]], 6); for (const [x, y, q] of C) p.dot(x, y, q, "#8f8aa8"); for (const x of [104, 140]) p.dot(x, 100, 7, INK); });
  for (const [x, z, k] of [[0.31, 1.02, 1], [-0.42, 1.12, 0.8]]) { const m = plane(0.15 * k, 0.104 * k, new THREE.MeshBasicMaterial({ map: fz, transparent: true, alphaTest: 0.4, color: "#8c8ad0" }), [x, 0.05 * k, z], ub); m.userData.char = true; m.castShadow = false; } }
// ---- BROTHER'S ROOM (x = 160)
const br = new THREE.Group(); br.position.x = 160; scene.add(br);
{
  const A1 = "#6fae9c", B1 = "#64a28f", w = (x0: number, x1: number, y0: number, y1: number) => plane(x1 - x0, y1 - y0, wpm(x1 - x0, y1 - y0, A1, B1), [(x0 + x1) / 2, (y0 + y1) / 2, 0], br);
  w(-2.4, 0.5, 0, 2.7); w(1.62, 2.4, 0, 2.7); w(0.5, 1.62, 2.05, 2.7);
  const f = plane(4.8, 6, mat("", planks("#8a5a48", "#3a2030", 9, [1.5, 1.8])), [0, 0, 3], br); f.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const q = plane(6, 2.7, wpm(6, 2.7, A1, B1), [s * 2.4, 1.35, 3], br); q.rotation.y = (-s * Math.PI) / 2; }
  box([2.9, 0.12, 0.03], "#c9d2e4", [-0.95, 0.06, 0.015], br);
  const X = -1.05; box([1.5, 1.05, 0.08], "#a8703f", [X, 0.56, 0.07], br, 0.03); box([1.4, 0.3, 2], "#a8703f", [X, 0.3, 1.1], br, 0.02); box([1.34, 0.2, 1.94], "#dfe4f2", [X, 0.5, 1.1], br, 0.07);
  box([0.72, 0.34, 0.2], "#eef1fa", [X, 0.74, 0.24], br, 0.09).rotation.x = -0.3;
  const dent = soft(plane(0.62, 1.15, new THREE.MeshBasicMaterial({ map: radial("rgba(50,60,130,.6)", "rgba(50,60,130,0)"), transparent: true, depthWrite: false }), [X, 0.606, 0.95], br)); dent.rotation.x = -Math.PI / 2; // where he used to lie
  box([1.42, 0.24, 0.62], "#e08a3c", [X + 0.02, 0.56, 1.82], br, 0.1).rotation.y = 0.07; box([0.62, 0.2, 0.72], "#e08a3c", [X + 0.6, 0.5, 1.5], br, 0.09).rotation.z = -0.8; box([0.66, 0.07, 0.6], "#e08a3c", [X + 1.0, 0.045, 1.65], br, 0.03).rotation.y = 0.4;
  const sky = paint(256, 256, (g) => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, "#152a78"); q.addColorStop(1, "#4a78d0"); g.fillStyle = q; g.fillRect(0, 0, 256, 256); g.fillStyle = "#fff"; for (let i = 0; i < 16; i++) g.fillRect((i * 97) % 256, (i * 71) % 200, 3, 3); });
  plane(0.8, 0.7, new THREE.MeshBasicMaterial({ map: sky }), [X, 1.95, 0.012], br); for (const y of [1.6, 1.95, 2.3]) box([0.9, y === 1.95 ? 0.035 : 0.06, 0.05], "#dfe5f2", [X, y, 0.03], br); for (const x of [-0.42, 0, 0.42]) box([x ? 0.06 : 0.035, 0.76, 0.05], "#dfe5f2", [X + x, 1.95, 0.03], br);
  const po = paint(300, 400, (g) => { g.fillStyle = "#28346e"; g.fillRect(0, 0, 300, 400); g.fillStyle = "#f0c755"; g.beginPath(); g.arc(150, 180, 80, 0, 7); g.fill(); g.strokeStyle = "#e8553f"; g.lineWidth = 18; g.beginPath(); g.ellipse(150, 180, 130, 30, -0.3, 0, 7); g.stroke(); }); plane(0.42, 0.56, mat("", po), [0.08, 1.6, 0.012], br);
  const bl = new THREE.Group(); bl.name = "ball"; bl.position.set(0.25, 0.13, 0.6); br.add(bl); mesh(new THREE.SphereGeometry(0.13, 24, 16), mat("#e8553f"), [0, 0, 0], bl); const bs = mesh(new THREE.TorusGeometry(0.128, 0.012, 8, 40), mat("#ffe2c2"), [0, 0, 0], bl); bs.rotation.y = 0.5; const rug = cyl(0.75, 0.75, 0.02, "#e0a94a", [0.75, 0.012, 1.9], br, 48); rug.scale.z = 0.7;
  { const dg = paint(640, 440, (g) => { g.fillStyle = "#fff6e0"; g.fillRect(0, 0, 640, 440); g.lineCap = g.lineJoin = "round"; const L = (c: string, w: number, q: number[][]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }; g.fillStyle = "#c98242"; g.beginPath(); g.ellipse(300, 190, 130, 62, 0, 0, 7); g.fill(); g.beginPath(); g.arc(440, 130, 62, 0, 7); g.fill(); for (const x of [215, 265, 345, 390]) L("#c98242", 26, [[x, 220], [x, 292]]); L("#c98242", 20, [[180, 170], [130, 100], [150, 78]]); g.fillStyle = "#7d4a22"; g.beginPath(); g.ellipse(398, 122, 20, 46, 0.3, 0, 7); g.fill(); g.fillStyle = "#1d1430"; g.beginPath(); g.arc(452, 118, 9, 0, 7); g.arc(498, 138, 12, 0, 7); g.fill(); L("#d8433c", 14, [[400, 178], [440, 196], [476, 186]]); L("#1d1430", 6, [[462, 158], [480, 164], [494, 156]]); g.font = "900 104px Inter, sans-serif"; g.textAlign = "center"; g.fillStyle = "#d8433c"; g.fillText("BISCUIT", 320, 408); });
    box([0.6, 0.43, 0.02], "#8a5a36", [X, 1.325, 0.012], br, 0.008); plane(0.54, 0.371, mat("", dg), [X, 1.325, 0.026], br); }
  frame(br, 0.5, 0.02, 1.12, 2.03, "#dfe5f2"); box([1.5, 2.4, 0.02], new THREE.MeshBasicMaterial({ color: "#04050d" }), [1.06, 1.2, -0.9], br);
  hemi(br, 1.2); const m = new THREE.PointLight("#9db8ff", 11, 9, 1.4); m.position.set(-0.7, 2.2, 3.4); br.add(m); const m3 = new THREE.PointLight("#ffd9a8", 1.6, 4.5, 1.4); m3.position.set(1.3, 1.7, 2.4); br.add(m3);
}
const louv = (g: THREE.Object3D, x: number, w: number) => { for (let i = 0; i < 9; i++) box([w * 0.7, 0.05, 0.025], "#edc587", [x, 1.1 + i * 0.092, 0.036], g, 0.006).rotation.x = 0.5; };
const cl = makeDoor(br, 0.5, 0, 0.56, 2.03, "#e0ac68", "#bb8648", false); louv(cl.pivot, 0.28, 0.56);
{ const R = new THREE.Group(); R.position.set(1.06, 0, 0); br.add(R); box([0.56, 2.03, 0.05], "#e0ac68", [0.28, 1.035, 0], R); box([0.39, 0.73, 0.02], "#bb8648", [0.28, 0.61, 0.022], R, 0.008); box([0.32, 0.63, 0.02], "#e0ac68", [0.28, 0.61, 0.032], R, 0.008); louv(R, 0.28, 0.56); mesh(new THREE.SphereGeometry(0.036, 24, 16), mat("#e3b851"), [0.07, 0.974, 0.09], R); }
// hand curled round the closet door. The cuff is RED: a clue
const cuff = (() => { const c = canvas2(700, 500), p = new Pen(c.getContext("2d")!); p.ol = 20; p.poly([[690, 170], [690, 400], [430, 370], [420, 200]], RED); for (const y of [212, 262, 314, 364]) p.stroke([[330, 285], [200, y]], 50); p.dot(340, 285, 84); for (const y of [212, 262, 314, 364]) p.stroke([[330, 285], [200, y]], 26, "#ffe2c2"); p.dot(340, 285, 62, "#ffe2c2"); for (const y of [212, 262, 314, 364]) p.stroke([[214, y], [186, y + 2]], 15); const m = plane(0.25, 0.18, new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, alphaTest: 0.35, color: "#8f98d8" }), [0, 0, 0], br); m.userData.char = true; m.castShadow = false; return m; })();
const sleeve = new THREE.Group(); br.add(sleeve); { const C = (rd: number, c: string, side: THREE.Side) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rd, rd * 0.86, 1, 28), new THREE.MeshBasicMaterial({ color: c, side })); m.rotation.z = -Math.PI / 2; m.userData.char = true; sleeve.add(m); }; C(0.062, INK, THREE.BackSide); C(0.047, "#5f8a5c", THREE.FrontSide); }
const clEyes = [0, 1].map(() => { const g = new THREE.Group(); br.add(g); soft(mesh(new THREE.CircleGeometry(0.03, 24), glow("#ffffff", 1), [0, 0, 0], g)); soft(mesh(new THREE.CircleGeometry(0.009, 16), glow("#05030c"), [0, 0, 0.004], g)); return g; });
const zb = [0, 1, 2, 3, 4].map(() => soft(plane(0.3, 0.3, new THREE.MeshBasicMaterial({ map: zT, transparent: true, depthWrite: false }), [0, 0, 0], scene)));

const BRO: Outfit = { jacket: "#8cc56a", pants: "#6fa655", boots: "#ffe2c2", hat: "hair", hair: "#d9752f", buttons: "#f1efe6", bare: true, pj: true };
const COATS = ["#4c5fa8", "#7a5a9a", "#3f7d86", "#8a7050", "#56619a", "#6a4f86"].map((c, i) => { const f = paint(420, 900, (g) => { const p = new Pen(g); p.ol = 14; p.stroke([[210, 70], [210, 34], [236, 18], [250, 36]], 9, "#c8cde6"); p.poly([[150, 96], [270, 96], [352, 150], [392, 470], [330, 486], [318, 330], [332, 850], [88, 850], [102, 330], [90, 486], [28, 470], [68, 150]], c); p.stroke([[210, 110], [210, 840]], 8); p.poly([[150, 96], [210, 190], [180, 220], [122, 118]], c, 9); p.poly([[270, 96], [210, 190], [240, 220], [298, 118]], c, 9); for (const y of [300, 430, 560]) p.dot(232, y, 9, "#e8e4f2"); });
  const m = plane(0.44, 0.94, new THREE.MeshBasicMaterial({ map: f, transparent: true, alphaTest: 0.4 }), [0, -0.47, 0], new THREE.Group()), h = m.parent as THREE.Group; h.position.set(0.56 + i * 0.2, 1.93, -0.56 - (i % 2) * 0.07); br.add(h); m.userData.char = true; m.castShadow = false; return { h, m }; });
box([1.2, 0.03, 0.03], "#8d93ad", [1.06, 1.93, -0.6], br, 0.01);
{ const pic = (z: number, f: (g: CanvasRenderingContext2D) => void) => { const m = plane(0.38, 0.52, mat("", paint(570, 780, (g) => { const q = g.createLinearGradient(0, 0, 0, 780); q.addColorStop(0, "#ffe9b8"); q.addColorStop(1, "#f2b880"); g.fillStyle = q; g.fillRect(0, 0, 570, 780); f(g); })), [-0.812, 1.55, z], hw); m.rotation.y = Math.PI / 2; };
  const who = (g: CanvasRenderingContext2D, o: Outfit, x: number, y: number, k: number, e: Expr) => { g.save(); g.translate(x - 300 * k, y - 420 * k); g.scale(k, k); bodyFront(new Pen(g), o, { mode: "stand", expr: e, seed: 4 }); g.restore(); };
  pic(-1.2, (g) => { who(g, HERO, 200, 400, 0.98, "relief"); who(g, BRO, 400, 520, 0.8, "relief_open"); });
  pic(-4.4, (g) => { who(g, BRO, 285, 400, 1.15, "grin"); }); }
const heroU = new Card(HERO, ub, 1400), monU = new Card(DOUBLE, ub, 1400), heroH = new Card({ ...HERO, pants: "#c3d8ff", boots: "#f1efe6" }, hw), monH = new Card(DOUBLE, hw), heroR = new Card(HERO, br), broR = new Card(BRO, br), broP = new Card(BRO, porch);
broP.m.rotation.y = Math.PI;
const CARDS = [heroC, dblP, dblS, heroU, monU, heroH, monH, heroR, broR, broP];

// ================================================================ STORY (real seconds; every cut hangs on a spoken word)
const LN = TM.lines as { a: number; b: number; whisper: number }[], S = (i: number) => LN[i].a, E = (i: number) => LN[i].b, WI = (i: number, k: number) => TM.words.filter((w) => w.l === i)[k].t;
const out = canvas2(W, H), og = out.getContext("2d")!; og.scale(K, K);
const show = (g: THREE.Group) => { for (const q of [bed, porch, fd, st, ub, hw, br]) q.visible = q === g; ph.visible = false; CARDS.forEach((c) => (c.m.visible = false)); fling.visible = footB.visible = footP.visible = false; bedEyes.forEach((e) => (e.visible = false)); silEyes.forEach((e) => (e.visible = false)); zs.forEach((z) => (z.visible = false)); zb.forEach((z) => (z.visible = false)); clEyes.forEach((e) => (e.visible = false)); cuff.visible = sleeve.visible = false; hwSide(false); hwFoot.visible = false; puffs.forEach((p) => (p.visible = false)); hwOwn.visible = hwBro.visible = false; under.visible = underPhone.visible = false; ubR.visible = false; ubBack.forEach((o) => (o.visible = true)); ubPf.forEach((o) => (o.visible = false)); };
const blink = (T: number) => { const c = (T * 0.55 + 0.3) % 1; return c < 0.05 ? 1 : c < 0.075 ? 0.5 : 0; };
const jit = (t: number) => (Math.floor(t * 30) % 2 ? 1 : -1), q5 = (x: number) => Math.round(x * 5) / 5;
const pop = (t: number, a: number) => (t < a ? 0 : Math.exp(-(t - a) * 9) * Math.cos((t - a) * 26) * 0.09);
const squash = (c: Card, p: number) => { c.m.scale.set(1 - p * 0.6, 1 + p, 1); c.m.position.y += p; };
const room = (t: number, o: { slit?: number; feet?: number; open?: number; turn?: number; phone?: number }) => { show(bed); phoneL.intensity = o.phone ?? 1; drawSlit(o.feet ?? 0, o.slit ?? 0); doorL.intensity = (o.slit ?? 0) * 1.6; bdoor.pivot.rotation.y = o.open ?? 0; bdoor.handle.rotation.z = o.turn ?? 0; };
const phoneUp = (k: number): Look => { ph.visible = true; ph.rotation.set(-0.05, lerp(0.2, 0.06, k), lerp(-0.05, -0.02, k)); return { pos: [0.35, 1.12, 2.9 + lerp(1.42, 1.24, k)], look: [0.35, 1.1, 2.9], fov: 48, dof: 1, focus: 1.3 }; };
const feedHud = (t: number, clock: string, tag = "") => {
  const g = og; g.save(); g.shadowColor = "rgba(0,0,0,.7)"; g.shadowBlur = 8; g.fillStyle = "#fff"; g.textAlign = "left"; g.font = `bold 44px ${F}`; g.fillText("FRONT DOOR", 80, 250); g.font = `40px ${F}`; g.fillText(clock, 80, 306);
  if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = "#ff3b30"; g.beginPath(); g.arc(860, 234, 17, 0, 7); g.fill(); } g.fillStyle = "#fff"; g.font = `bold 44px ${F}`; g.fillText("REC", 892, 250);
  g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 6; for (const [x, y, a, b] of [[60, 170, 1, 1], [1020, 170, -1, 1], [60, 1620, 1, -1], [1020, 1620, -1, -1]]) { g.beginPath(); g.moveTo(x + a * 80, y); g.lineTo(x, y); g.lineTo(x, y + b * 80); g.stroke(); } g.restore(); if (tag) tagHud(tag);
};
const tagHud = (s: string, dy = 0) => { const g = og; g.save(); g.font = "64px Cap"; g.textAlign = "center"; const w = g.measureText(s).width + 70; g.fillStyle = "#c9342f"; g.strokeStyle = INK; g.lineWidth = 10; rr(g, 540 - w / 2, 366 + dy, w, 96, 26); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.fillText(s, 540, 437 + dy); g.restore(); };
const card = (l: string, txt: string[], x: number, y: number, t: number, s: number, col: string, puls = 0) => {
  if (t < 0) return; const g = og, k = t < 0.2 ? 0.4 + 0.75 * sm(0, 0.2, t) : lerp(1.15, 1, sm(0.2, 0.34, t)); g.save(); g.translate(x, y); g.rotate(-0.03); g.scale(k * s * (1 + puls), k * s * (1 + puls)); g.lineJoin = "round"; g.textAlign = "center";
  g.fillStyle = "rgba(8,6,20,.45)"; rr(g, -218, -218, 456, 456, 90); g.fill(); g.fillStyle = col; rr(g, -225, -230, 450, 450, 90); g.fill(); g.lineWidth = 20; g.strokeStyle = INK; g.stroke(); g.lineWidth = 9; g.strokeStyle = "rgba(255,255,255,.85)"; rr(g, -202, -207, 404, 404, 72); g.stroke();
  g.font = "372px Cap"; g.lineWidth = 46; g.strokeStyle = INK; g.strokeText(l, 0, 130); g.fillStyle = "#fff"; g.fillText(l, 0, 130);
  g.font = "104px Cap"; g.lineWidth = 34; txt.forEach((q, i) => { g.strokeText(q, 0, 330 + i * 104); g.fillText(q, 0, 330 + i * 104); }); g.restore();
};
/** verdict stamp slammed over a card */
const stamp = (s: string, x: number, y: number, t: number, col: string, size = 190) => { if (t < 0) return; const g = og, k = lerp(2.4, 1, sm(0, 0.13, t)); g.save(); g.translate(x + (t < 0.35 ? 7 * jit(t) * (1 - t / 0.35) : 0), y); g.rotate(-0.13); g.scale(k, k); g.globalAlpha = clamp(t / 0.06); g.font = `${size}px Cap`; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 60; g.strokeStyle = "#fff"; g.strokeText(s, 0, 65); g.lineWidth = 38; g.strokeStyle = INK; g.strokeText(s, 0, 65); g.fillStyle = col; g.fillText(s, 0, 65); g.restore(); };
const crack = (x: number, y: number, s: number, t: number) => { if (t < 0) return; const g = og; g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = "round"; for (const [w, c] of [[26, INK], [9, "#fff"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(30, -232); g.lineTo(-34, -90); g.lineTo(40, -10); g.lineTo(-46, 90); g.lineTo(12, 218); g.moveTo(-34, -90); g.lineTo(-150, -40); g.moveTo(40, -10); g.lineTo(160, 60); g.stroke(); } g.restore(); };
const veil = (a: number, c = "#05030c") => { if (a > 0) { og.save(); og.globalAlpha = clamp(a); og.fillStyle = c; og.fillRect(0, 0, 1080, 1920); og.restore(); } };
/** chat drawn from either phone. mine=true is the BROTHER'S phone: the texter's messages are the sent ones */
const chat = (o: { mine: boolean; msgs: { me: boolean; s: string[]; at: number }[]; t: number; typed?: string; clock: string }) => {
  const g = scrC.getContext("2d")!, t = o.t; g.fillStyle = "#141a33"; g.fillRect(0, 0, 900, 1860); g.fillStyle = "#202a50"; g.fillRect(0, 0, 900, 290); CLK = o.clock; statusBar(g, "#e8eeff");
  g.fillStyle = o.mine ? "#3a2620" : "#e08a3c"; g.beginPath(); g.arc(140, 195, 58, 0, 7); g.fill(); g.fillStyle = "#ffe2c2"; g.beginPath(); g.ellipse(140, 204, 34, 32, 0, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(129, 204, 5, 0, 7); g.arc(151, 204, 5, 0, 7); g.fill();
  g.fillStyle = "#fff"; g.textAlign = "left"; g.font = `bold 58px ${F}`; g.fillText(o.mine ? "You" : "Brother", 228, 194); g.fillStyle = "#6fe08b"; g.font = `36px ${F}`; g.fillText(o.mine ? "under the bed" : "online", 230, 246);
  const list = o.msgs.filter((m) => m.at <= t), hs = list.map((m) => m.s.length * 84 + 60 + 34), tot = hs.reduce((a, b) => a + b, 0); let y = Math.min(340, 1640 - tot); g.save(); g.beginPath(); g.rect(0, 292, 900, 1390); g.clip();
  list.forEach((m, i) => { g.font = `bold 64px ${F}`; const w = Math.max(...m.s.map((s) => g.measureText(s).width)) + 84, h = m.s.length * 84 + 60, k = sm(-0.02, 0.16, t - m.at), x = m.me ? 850 - w : 50, ax = m.me ? 850 : 50, red = /^(NOW\.|Now you)/.test(m.s[0]);
    g.save(); g.translate(ax, y + h); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.translate(-ax, -(y + h)); g.fillStyle = red ? "#c9342f" : m.me ? "#3b82f0" : "#e9edf8"; rr(g, x, y, w, h, 44); g.fill(); g.fillStyle = m.me || red ? "#fff" : "#161a2c"; m.s.forEach((s, j) => g.fillText(s, x + 42, y + 92 + j * 84)); g.restore(); y += hs[i]; });
  g.restore(); g.fillStyle = "#202a50"; g.fillRect(0, 1680, 900, 180); g.fillStyle = "#33406f"; rr(g, 50, 1715, 800, 104, 52); g.fill(); g.font = `50px ${F}`; if (o.typed !== undefined && o.typed.length) { g.fillStyle = "#fff"; g.fillText(o.typed + (Math.floor(t * 4) % 2 ? "|" : ""), 92, 1786); } else { g.fillStyle = "#8c97bd"; g.fillText("Message", 92, 1786); }
  scrT.needsUpdate = true;
};
const OLD = [{ me: true, s: ["Don't make", "a sound."] }, { me: true, s: ["Hide under", "the bed."] }, { me: true, s: ["NOW."] }];
/** big copy of the brother's phone for the under-bed close-up, typed on by a black hand with a red cuff */
const ph2 = new THREE.Group(); ph2.position.set(0, 0.62, 2.0); ub.add(ph2); box([0.56, 1.1, 0.05], "#d9752f", [0, 0, 0], ph2, 0.024); plane(0.51, 1.054, new THREE.MeshBasicMaterial({ map: scrT }), [0, 0, 0.027], ph2).castShadow = false;
const claw = (() => { const c = canvas2(900, 900), p = new Pen(c.getContext("2d")!); p.ol = 18; p.poly([[900, 560], [900, 900], [620, 900], [560, 720]], RED); p.stroke([[700, 740], [480, 560]], 130); p.dot(450, 520, 118); p.stroke([[430, 500], [210, 300]], 74); p.stroke([[430, 540], [170, 470]], 62); p.stroke([[440, 580], [200, 640]], 62); const m = plane(0.52, 0.52, new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, alphaTest: 0.35 }), [0.2, -0.5, 0.07], ph2); m.userData.char = true; m.castShadow = false; return m; })();
const ALERT = (t: number, at: number) => { // hero's phone: doorbell notification
  const g = scrC.getContext("2d")!; const q = g.createLinearGradient(0, 0, 0, 1860); q.addColorStop(0, "#1b2a6b"); q.addColorStop(1, "#0b1030"); g.fillStyle = q; g.fillRect(0, 0, 900, 1860); CLK = "2:53"; statusBar(g, "#fff"); g.textAlign = "center"; g.fillStyle = "#fff"; g.font = `bold 210px ${F}`; g.fillText("2:53", 450, 420); g.font = `46px ${F}`; g.fillStyle = "#cfd8f5"; g.fillText("Friday", 450, 500);
  const k = sm(0, 0.18, t - at); if (t >= at) { const y = lerp(900, 640, k), p = 1 + 0.02 * Math.max(0, Math.sin((t - at) * 12)) * Math.exp(-(t - at)); g.save(); g.translate(450, y + 220); g.scale(p, p); g.translate(-450, -y - 220); g.fillStyle = "#f4f6ff"; rr(g, 40, y, 820, 460, 60); g.fill(); g.fillStyle = "#1c2b66"; rr(g, 85, y + 50, 150, 150, 38); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(160, y + 125, 46, 0, 7); g.fill(); g.fillStyle = "#ff3b30"; g.beginPath(); g.arc(160, y + 125, 22, 0, 7); g.fill(); g.textAlign = "left"; g.fillStyle = "#12162a"; g.font = `bold 62px ${F}`; g.fillText("Front door", 275, y + 110); g.fillStyle = "#6b7391"; g.font = `42px ${F}`; g.fillText("now", 275, y + 172); g.fillStyle = "#c9342f"; g.font = `bold 70px ${F}`; g.fillText("Someone is at", 85, y + 310); g.fillText("your front door", 85, y + 396); g.restore(); }
  g.textAlign = "left"; scrT.needsUpdate = true;
};
const q20 = (x: number) => Math.round(x * 20) / 20;
/** alternating fists: wind up, hit exactly with BANG(t, a, per), bounce off */
const fists = (t: number, a: number, per = 0.36) => [0, 1].map((s) => { const T = 2 * per, d = t - a - s * per, u = ((d % T) + T) % T; return (d < 0 ? 0 : Math.exp(-u * 11)) - 0.4 * sm(T - 0.24, T - 0.07, u) * (1 - sm(T - 0.05, T, u)) + sm(T - 0.05, T, u); });
/** a two-frame blink on every change of mind, and now and then for no reason */
const blk = (t: number, at: number[] = []) => (at.some((a) => t > a - 0.05 && t < a + 0.035) || (t * 0.37) % 1 < 0.035 ? 1 : 0);
const feedB = (t: number, o: { z: number; expr: Expr; ht: number; look?: number; bang?: number; x?: number; hands?: any; arm?: number[]; away?: -1 | 1; tilt?: number; lid?: number }): Look => { show(porch); porch.getObjectByName("cone")!.visible = true; porchL.intensity = 5; broP.set({ mode: "stand", expr: o.expr, look: o.look ?? 0, facing: 0, headTilt: q5(o.ht), hands: o.hands === true ? "cheeks" : o.hands || undefined, arm: o.arm?.map(q20), away: o.away, tilt: q5(o.tilt ?? 0), blink: o.lid ?? 0 }, [(o.x ?? 0) + 0.006 * jit(t), 0, o.z], "feed"); footP.visible = true; footP.position.set(o.x ?? 0, 0.012, o.z); const b = o.bang ?? 0; return { pos: [-40 + 0.012 * b * jit(t), 1.38 + 0.02 * b, 0.05], look: [-40, 1.33, 3], fov: 80, feed: 1, vig: 1.1, roll: 1.6 * b * jit(t), expo: 1.05 }; };
/** the brother head to toe on the porch, hopping from one cold bare foot to the other; z = push in on the feet */
const bareShot = (t: number, z: number, pose: any = {}): Look => { const h = Math.sin(t * 13); feedB(t, { z: 2.3, expr: "shock", ht: 5 * Math.sin(t * 6.5), hands: true }); broP.set({ mode: "stand", expr: "shock", look: 0, facing: 0, headTilt: q5(5 * Math.sin(t * 6.5)), hands: "cheeks", blink: 0, hop: Math.round(h * 8) / 8, ...pose }, [0.02 * h, 0.012 * Math.abs(h), 2.3], "feed"); return { pos: L3([-40, 0.95, 0.1], [-40, 0.6, 0.62], z), look: L3([-40, 0.55, 2.3], [-40, 0.24, 2.3], z), fov: 58, feed: 1, vig: 1.1, expo: 1.1 }; };
const BANG = (t: number, a: number, per = 0.36) => { const s = (t - a) % per; return t < a ? 0 : Math.exp(-s * 14); };
/** the closet: open 0..1, brother behind it */
const closet = (t: number, o: { open: number; face?: boolean; eyes?: number; expr?: Expr; creep?: number; x?: number; ht?: number; hand?: boolean; lit?: Lit; look?: number; facing?: -1 | 0 | 1; z?: number; hands?: any; arm?: number[]; away?: -1 | 1; tilt?: number; lid?: number }) => {
  show(br); cl.pivot.rotation.y = -1.15 * o.open; if (o.hand) { cuff.visible = true; const a = 1.15 * o.open; cuff.position.set(0.5 + 0.56 * Math.cos(a) + 0.012, 1.03, 0.56 * Math.sin(a) + 0.05); sleeve.visible = true; const A = cuff.position.clone().add(new THREE.Vector3(0.09, 0, -0.012)), B = new THREE.Vector3((o.x ?? 1) + 0.15, 1.02, -0.26), d = B.clone().sub(A), n = d.length(); sleeve.position.copy(A).addScaledVector(d, 0.5); sleeve.scale.set(n, 1, 1); sleeve.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize()); }
  COATS.forEach(({ h, m }, i) => { h.rotation.z = 0.035 * Math.sin(t * 1.9 + i * 1.3); (m.material as THREE.MeshBasicMaterial).color.setScalar(o.face ? 0.62 : 0.14); });
  if (o.face) broR.set({ mode: "stand", expr: o.expr ?? "neutral", look: o.look ?? 0, facing: o.facing ?? 0, headTilt: q5(o.ht ?? 0), hands: o.hands, arm: o.arm?.map(q20), away: o.away, tilt: q5(o.tilt ?? 0), blink: o.lid ?? 0 }, [o.x ?? 1.0, -0.12, o.z ?? -0.28], o.lit ?? "closet", o.creep ?? 0);
  if (o.eyes) clEyes.forEach((e, i) => { e.visible = true; e.position.set((o.x ?? 1.0) + (i ? 0.055 : -0.055), 1.36, -0.25); e.scale.set(1, Math.max(0.06, o.eyes!), 1); });
};
const zzz = (t: number, at: V3, dir: V3, stop = 1e9, s0 = 0.6) => zb.forEach((z, i) => { const tt = Math.min(t, stop), q = (tt * 0.5 + i * 0.2) % 1, dead = t > stop ? t - stop : 0; z.visible = dead < 0.55; z.position.set(at[0] + dir[0] * q + 0.05 * Math.sin(tt * 4 + i), at[1] + dir[1] * q - 2.6 * dead * dead, at[2] + dir[2] * q); z.scale.setScalar(s0 * (0.5 + q)); (z.material as THREE.MeshBasicMaterial).opacity = Math.min(1, q * 6) * (1 - sm(0.75, 1, q)) * (1 - sm(0.3, 0.55, dead)); z.rotation.z = 0.2 * Math.sin(tt * 3 + i) + dead * 4 * (i % 2 ? 1 : -1); });
const PR = -(975 - 474) * UM; // lying: the floor is just under the chin
const underBed = (t: number, o: { glow: number; expr: Expr; look: number; facing?: -1 | 0 | 1; mon?: number; grin?: number; pop?: number; shake?: number; hx?: number; ht?: number; monZ?: number; monX?: number; ms?: number; kick?: number }) => {
  show(ub); ph2.visible = false; ubP.visible = o.glow >= 0; ubP.position.set(0.13, 0.13, 0.5); ubP.rotation.set(-0.25, -0.35, 0.08); const g = Math.max(0, o.glow); (ubScr.material as THREE.MeshBasicMaterial).color.set("#cfe6ff").multiplyScalar(0.03 + 1.5 * g); (ubG.material as THREE.MeshBasicMaterial).opacity = 0.75 * g; ubG.visible = g > 0.01; ubL.intensity = 2.6 * g;
  heroU.m.scale.x = 1; heroU.set({ mode: "prone", away: -1, phase: o.kick ?? 0, expr: o.expr, look: o.look, facing: o.facing ?? 0, headTilt: q5(o.ht ?? 0), blink: blink(t) }, [(o.hx ?? -0.3) + 0.004 * (o.shake ?? 0) * jit(t), PR + 0.003 * Math.sin(t * 5), 0.2], g > 0.3 ? "phone" : "under"); squash(heroU, pop(t, o.pop ?? 1e9));
  if (o.mon) { const s = o.ms ?? 1; monU.set({ mode: "prone", away: 1, expr: "creepy", headTilt: q5(-14 * (o.grin ?? 0)), blink: 0 }, [o.monX ?? 0.52, PR * s, o.monZ ?? -0.1], "mystery", Math.round((o.grin ?? 0) * 20) / 20, -10, s); }
};
const CA = "#c9342f", CB = "#2f73d8";
const shot = () => og.drawImage(renderer.domElement, 0, 0, 1080, 1920);
const cutA = (t: number, a: number) => Math.max(0, 1 - (t - a) / 0.13); // glitch right after a cut

const SUB = TM.words.filter((w) => w.l === TM.lines.length - 1)[4].t - 0.05; const avatar = new Image();
/** like + subscribe, tapped by a finger while the last line is still being spoken */
const subBar = (t: number) => {
  if (t < 0) return; const g = og, L1 = 0.5, S1 = 1.02, k = clamp(t / 0.24), y = lerp(420, 0, 1 - (1 - k) ** 3) - 16 * Math.sin(k * Math.PI), pr = (a: number) => (t > a - 0.07 && t < a + 0.2 ? (t < a ? 1 - 0.14 * ((t - a + 0.07) / 0.07) : 0.86 + 0.19 * Math.sin(clamp((t - a) / 0.2) * Math.PI * 0.75)) : 1), liked = t >= L1, subbed = t >= S1;
  g.save(); g.globalAlpha = clamp(t / 0.1); g.translate(0, 1130 + y); g.lineJoin = "round";
  g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 34; g.fillStyle = "#ffffff"; rr(g, 40, -112, 1000, 224, 112); g.fill(); g.shadowBlur = 0; g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  { const a = clamp((t - 0.08) / 0.3), j = (a <= 0 ? 0 : 1 + 2.4 * (a - 1) ** 3 + 1.4 * (a - 1) ** 2) * (t > S1 ? 1 + 0.16 * Math.exp(-(t - S1) * 7) * Math.cos((t - S1) * 20) : 1); g.save(); g.translate(150, 0); g.scale(j, j); g.rotate(-0.5 * (1 - a) + (t > S1 ? 0.16 * Math.exp(-(t - S1) * 5) * Math.sin((t - S1) * 24) : 0.05 * Math.sin(t * 7))); g.save(); g.beginPath(); g.arc(0, 0, 116, 0, 7); g.clip(); g.drawImage(avatar, -124, -124, 248, 248); g.restore(); g.lineWidth = 11; g.beginPath(); g.arc(0, 0, 116, 0, 7); g.stroke(); g.restore(); }
  g.save(); g.translate(560, 0); const p = pr(S1); g.scale(p, p); g.fillStyle = subbed ? "#2b2f45" : "#ff1f2d"; rr(g, -276, -72, 552, 144, 72); g.fill(); g.lineWidth = 9; g.stroke(); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = subbed ? "72px Cap" : "48px Cap"; g.fillText(subbed ? "SUBSCRIBED!" : "SUBSCRIBE FOR PART 3", 0, subbed ? 25 : 17); g.restore();
  g.save(); g.translate(932, 0); const q = pr(L1); g.scale(q, q); g.fillStyle = liked ? "#2f73d8" : "#dfe4f2"; g.beginPath(); g.arc(0, 0, 78, 0, 7); g.fill(); g.lineWidth = 9; g.stroke(); g.rotate(liked ? -0.22 * Math.exp(-(t - L1) * 7) * Math.cos((t - L1) * 24) : 0); g.fillStyle = liked ? "#fff" : "#2b2f45"; rr(g, -46, -8, 22, 48, 6); g.fill(); g.beginPath(); g.moveTo(-17, -6); g.lineTo(4, -48); g.quadraticCurveTo(22, -50, 19, -28); g.lineTo(15, -11); g.lineTo(38, -11); g.quadraticCurveTo(50, -9, 47, 5); g.lineTo(38, 32); g.quadraticCurveTo(35, 41, 25, 41); g.lineTo(-17, 41); g.closePath(); g.fill(); g.restore();
  for (const [a, x, c] of [[L1, 932, "#2f73d8"], [S1, 545, "#ffd83d"]] as [number, number, string][]) { const e = (t - a) / 0.34; if (e > 0 && e < 1) { g.strokeStyle = c; g.lineWidth = 13 * (1 - e); g.lineCap = "round"; const rx = x === 545 ? 300 : 90, ry = 90; for (let i = 0; i < 12; i++) { const A = (i / 12) * 6.283, d = 1 + 0.42 * e; g.beginPath(); g.moveTo(x + rx * d * Math.cos(A), ry * d * Math.sin(A)); g.lineTo(x + rx * (d + 0.12) * Math.cos(A), ry * (d + 0.22) * Math.sin(A)); g.stroke(); } } }
  const m = sm(L1 + 0.14, S1 - 0.08, t), fx = lerp(lerp(1010, 938, sm(0.15, L1 - 0.06, t)), 640, m) + 150 * sm(S1 + 0.25, S1 + 0.6, t), dn = Math.max(...[L1, S1].map((a) => Math.exp(-(((t - a) / 0.07) ** 2)))), fy = lerp(lerp(260, 44, sm(0.15, L1 - 0.06, t)), 52, m) - 14 * dn + 330 * sm(S1 + 0.25, S1 + 0.6, t);
  g.translate(fx, fy); g.rotate(-0.25); g.scale(0.74 - 0.06 * dn, 0.74 - 0.06 * dn); g.strokeStyle = INK; g.lineCap = "round"; g.lineWidth = 62; g.beginPath(); g.moveTo(0, 26); g.lineTo(0, 120); g.stroke(); g.lineWidth = 20; g.fillStyle = "#fff"; rr(g, -48, 92, 116, 112, 44); g.stroke(); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 42; g.beginPath(); g.moveTo(0, 26); g.lineTo(0, 130); g.stroke(); g.restore();
};
// ---------------------------------------------------------------- PART 2, TAKE 4: two brothers
const eo = (x: number) => 1 - Math.exp(-Math.max(0, x) * 9);
const label = (s: string, x: number, y: number, t: number, col: string, size = 58) => { if (t < 0) return; const g = og, k = t < 0.16 ? lerp(1.7, 1, sm(0, 0.16, t)) : 1; g.save(); g.translate(x, y); g.rotate(-0.025); g.scale(k, k); g.globalAlpha = clamp(t / 0.05); g.font = `${size}px Cap`; g.textAlign = "center"; const w = g.measureText(s).width + 56; g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 11; rr(g, -w / 2, -size * 0.78, w, size * 1.56, 26); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.fillText(s, 0, size * 0.36); g.restore(); };
const bubble = (rows: string[], x: number, y: number, tx: number, ty: number, t: number, size = 76, sh = 0) => { if (t < 0) return; const g = og, k = t < 0.2 ? 0.5 + 0.62 * sm(0, 0.14, t) - 0.12 * sm(0.14, 0.2, t) : 1; g.save(); g.translate(x + sh, y); g.scale(k, k); g.font = `${size}px Cap`; g.textAlign = "center"; g.lineJoin = "round"; const w = Math.max(...rows.map((q) => g.measureText(q).width)) + 84, h = rows.length * size * 1.12 + 54;
  for (const p of [0, 1]) { g.beginPath(); g.moveTo(-34 + tx * 0.2, h / 2 - 12); g.lineTo(tx, ty); g.lineTo(40 + tx * 0.2, h / 2 - 12); g.closePath(); if (!p) { g.lineWidth = 22; g.strokeStyle = INK; g.stroke(); rr(g, -w / 2, -h / 2, w, h, 54); g.stroke(); } g.fillStyle = "#fff"; g.fill(); rr(g, -w / 2, -h / 2, w, h, 54); g.fill(); }
  g.fillStyle = INK; rows.forEach((q, i) => g.fillText(q, 0, -h / 2 + 27 + size * (0.86 + i * 1.12))); g.restore(); };
const crackLine = (t: number, x0 = 540) => { const g = og; g.save(); g.lineJoin = "round"; for (const [w, c] of [[34, INK], [14, "#fff"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x0 + 16, -20); g.lineTo(x0 - 20, 500); g.lineTo(x0 + 22, 900); g.lineTo(x0 - 18, 1400); g.lineTo(x0 + 8, 1940); g.stroke(); } g.restore(); };
/** one half of the split screen, optionally punched in (z) about the face */
const half = (side: 0 | 1, z = 1, cy = 0.46) => { const sw = (W * 0.5) / z, sh = H / z, sx = W * 0.5 - sw / 2, sy = H * cy - sh * cy; og.drawImage(renderer.domElement, sx, sy, sw, sh, side * 540, 0, 540, 1920); };
type Who = { expr: Expr; ht?: number; z?: number; bang?: number; look?: number; hands?: any; arm?: number[]; away?: -1 | 1; tilt?: number; lid?: number };
/** dust in the air */
const motes = (t: number, a = 0.5) => { const g = og; g.save(); g.globalCompositeOperation = "lighter"; for (let i = 0; i < 34; i++) { const h = (n: number) => { const q = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return q - Math.floor(q); }, z = 0.4 + h(1) * 1.4, x = (h(2) * 1180 + 34 * z * t * (h(3) - 0.3) + 26 * Math.sin(t * (0.6 + h(4)) + i)) % 1180 - 50, y = (h(5) * 2000 - 30 * z * t + 18 * Math.sin(t * 0.9 + i * 2) + 4000) % 2000 - 40, r = 3.2 * z; g.globalAlpha = a * (0.25 + 0.4 * h(6)) * (0.7 + 0.3 * Math.sin(t * 2 + i)); g.fillStyle = "#cfe0ff"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha *= 0.3; g.beginPath(); g.arc(x, y, r * 2.4, 0, 7); g.fill(); } g.restore(); };
/** hand-held camera: every shot breathes a little */
const D3 = (L: Look, t: number) => { const d = L.feed ? 0.25 : 1, r = Math.hypot(L.pos[0] - L.look[0], L.pos[1] - L.look[1], L.pos[2] - L.look[2]) * 0.011 * d; draw3D({ ...L, pos: [L.pos[0] + r * (Math.sin(t * 2.1) + 0.5 * Math.sin(t * 5.3 + 1)), L.pos[1] + r * 0.7 * (Math.sin(t * 2.9 + 2) + 0.4 * Math.sin(t * 6.1)), L.pos[2]], roll: (L.roll ?? 0) + 0.45 * d * Math.sin(t * 1.7 + 0.6) }, t); };
const faces = (t: number, l: Who, rr_: Who, dim = [0, 0], D = 1) => { const ps = (w: Who) => ({ hands: w.hands, arm: w.arm, away: w.away, tilt: w.tilt, lid: w.lid }), O = D > 1 ? 1 : 0;
  closet(t, { open: O ? 1.42 : 0.8, face: true, x: 0.94 - 0.13 * O, z: O ? 0.16 : -0.28, ...ps(l), expr: l.expr, look: l.look ?? 0, ht: l.ht ?? 0, hand: false, lit: "cool" }); D3({ pos: [161.0 - 0.06 * O, 1.34 - 0.1 * O, 0.98 + (O ? 0.44 + 1.26 * (D - 1) : 0)], look: [160.955 - 0.02 * O, 1.24 - 0.12 * O, -0.28 + 0.44 * O], fov: 54, expo: 1.35, vig: 0.5 }, t); half(0, l.z ?? 1);
  const b = rr_.bang ?? 0, L = feedB(t, { z: 1.0 * D - 0.05 * b, x: 0, ...ps(rr_), expr: rr_.expr, look: rr_.look ?? 0, ht: rr_.ht ?? 0, bang: b }); if (!b) { broP.m.position.x = 0; L.pos[0] = -40; } if (O) { L.pos[0] += 0.07; L.look[0] += 0.07; } L.fov = 72; L.expo = 1.15; L.vig = 0.5; D3(L, t); half(1, rr_.z ?? 1);
  dim.forEach((d, i) => { if (d > 0) { og.fillStyle = `rgba(6,5,22,${d})`; og.fillRect(i * 540, 0, 540, 1920); } }); crackLine(t);
};
/** glowing eyes and teeth in the dark, drawn flat */
const grin2 = (x: number, y: number, s: number, a: number, k: number, rot = 0) => { if (a <= 0) return; const g = og; g.save(); g.globalAlpha = clamp(a); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.shadowColor = "#dff3ff"; g.shadowBlur = 70; g.fillStyle = "#fff"; for (const e of [-33, 33]) { g.beginPath(); g.arc(e, -58, 12, 0, 7); g.fill(); g.fill(); }
  const Wd = 66, N = 9, up = (q: number) => 14 - 26 * q * q * k, lo = (q: number) => up(q) + 40 * k * (1 - q * q) + 1; for (let i = 0; i < N; i++) { const q0 = -1 + (2 * i) / N, q1 = q0 + 2 / N, m = (q0 + q1) / 2, h = lo(m) - up(m); g.beginPath(); g.moveTo(q0 * Wd + 0.7, up(q0)); g.lineTo(q1 * Wd - 0.7, up(q1)); g.lineTo(m * Wd, up(m) + h * 0.74); g.closePath(); g.fill(); if (i < N - 1) { const c = q1, hh = lo(c) - up(c); g.beginPath(); g.moveTo(m * Wd + 1.2, lo(m)); g.lineTo((m + 2 / N) * Wd - 1.2, lo(m + 2 / N)); g.lineTo(c * Wd, lo(c) - hh * 0.62); g.closePath(); g.fill(); } } g.restore(); };
const lens = (x: number, y: number, R: number, z: number) => { const g = og; g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.clip(); const sw = (2 * R) / z; g.drawImage(out, (x - sw / 2) * K, (y - sw / 2) * K, sw * K, sw * K, x - R, y - R, 2 * R, 2 * R); g.restore(); g.save(); g.lineCap = "round"; for (const [w, c] of [[44, INK], [22, "#ffd83d"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x + R * 0.74, y + R * 0.74); g.lineTo(x + R * 1.35, y + R * 1.35); g.stroke(); g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke(); } g.restore(); };
const pipC = canvas2(600, 900);
/** something black runs past the camera, faster than you; q 0..1 */
const rush = (q: number) => { if (q <= 0 || q >= 1) return; const g = og, x = lerp(-700, 1900, q); g.save(); for (let i = 7; i >= 0; i--) { g.globalAlpha = i ? 0.22 : 1; const X = x - i * 95; if (!i) { g.fillStyle = "#4666d8"; g.beginPath(); g.ellipse(X + 9, 820, 332, 302, 0.12, 0, 7); g.fill(); } g.fillStyle = "#0a0817"; g.beginPath(); g.ellipse(X, 830, 330, 300, 0.12, 0, 7); g.fill(); g.beginPath(); g.ellipse(X - 230, 1230, 400, 230, -0.35, 0, 7); g.fill(); }
  g.globalAlpha = 1; g.strokeStyle = "#0a0817"; g.lineCap = "round"; g.lineWidth = 60; for (const [a, b] of [[250, 330], [120, 420], [-420, 380], [-560, 260]]) { g.beginPath(); g.moveTo(x - 200 + a * 0.3, 1250); g.lineTo(x - 100 + a, 1180 + b); g.stroke(); } g.restore(); grin2(x + 70, 860, 3.1, 1, 1, 0.1); };
const burst = (a: number, t: number, col = "#fff") => { if (a <= 0.02) return; const g = og; g.save(); g.translate(540, 900); g.lineCap = "round"; g.strokeStyle = col; for (let i = 0; i < 34; i++) { const h = i * 2.399 + 0.7 * Math.floor(t * 15), r0 = 640 + ((i * 137) % 260), l = 200 + ((i * 71) % 260); g.globalAlpha = 0.75 * a; g.lineWidth = 6 + (i % 4) * 4; g.beginPath(); g.moveTo(Math.cos(h) * r0, Math.sin(h) * r0 * 1.25); g.lineTo(Math.cos(h) * (r0 + l), Math.sin(h) * (r0 + l) * 1.25); g.stroke(); } g.restore(); };
const both = (t: number) => { label("CLOSET", 262, 1190, t, CA, 60); label("FRONT DOOR", 806, 1190, t - 0.05, CB, 54); };
const render = (t: number) => {
  let L: Look, hud: null | (() => void) = null; const P = (a: number, b: number) => clamp((t - a) / (b - a)), P3 = (a: V3, b: V3, k: number) => L3(a, b, k); ph2.visible = false; hwDoor.visible = true;
  const c4 = S(1) - 0.12, c5 = S(2) - 0.12, c7 = WI(4, 2) - 0.02, c8 = S(5) - 0.14, cb = S(6) - 0.12, kc = S(7) - 0.05, ka = S(9) - 0.1, kf = S(10) - 0.08, k3 = S(12) - 0.12, k6 = S(13) - 0.12, k7 = S(14) - 0.1, ks = S(16) - 0.1, k9 = S(17) - 0.08, k10 = S(18) - 0.1, k11 = S(19) - 0.08, k12 = S(20) - 0.08, rs = WI(5, 9) - 0.05;
  if (t < c4) { // HOOK: he dives under the bed at the camera, thinks he is safe, and something leans in
    const st0 = 0.44, q = clamp(t / st0), e = 1 - (1 - q) ** 2.6, u = Math.max(0, t - st0), gr = WI(0, 10) - 0.08, SL = 1.08, VA = 1.6, g1 = WI(0, 8) - 0.1, z = eo(t - gr), z1 = t < VA + 0.07 ? 0 : 0.6 * eo(t - g1) + 0.4 * z, slm = t < SL ? 0 : Math.exp(-(t - SL) * 9), gone = t > VA + 0.07 && t < g1, dk = sm(SL - 0.05, SL + 0.03, t), br_ = Math.sin(Math.PI * P(0.68, 1.06)), sq = t < st0 ? 0 : Math.exp(-u * 8) * Math.cos(u * 23) * 0.15;
    show(ub); ubR.visible = true; ubBack.forEach((o) => (o.visible = false)); ph2.visible = false; ubP.visible = ubG.visible = false; ubL.intensity = 0; ubDoor.scale.x = Math.max(0.001, 1 - dk); ubDoor.position.x = -0.62 + 0.5 * (1 - dk); ubDL.intensity = 26 * (1 - dk); for (const g of [ubGl, ubSp]) (g.material as THREE.MeshBasicMaterial).opacity = 1 - dk;
    const hx = lerp(0.02, -0.25, e) - 0.03 * z, hz = lerp(-0.95, 0.42, e) + 0.07 * Math.exp(-u * 7) * Math.sin(u * 16);
    heroU.set({ mode: "prone", away: -1, phase: t < st0 ? Math.round(((t * 2.4) % 1) * 30) / 30 : 0, expr: t < 0.62 ? "shock" : t < SL ? (t < 0.98 ? "whistle" : "smile_closed") : t < SL + 0.34 ? "shock" : t < g1 ? "nervous" : "dread", look: t < SL ? 0 : t < VA + 0.12 ? 1.5 : t < VA + 0.46 ? -3 : t < g1 + 0.12 ? 2 : t < gr ? 0 : -2, facing: t < VA + 0.12 ? 0 : t < VA + 0.46 ? -1 : t < gr ? 0 : -1, headTilt: q5((t < st0 ? -10 + 4 * q : 9 * Math.exp(-u * 5) * Math.cos(u * 15) + 4 * br_ - 5 * z) + 9 * slm * Math.cos((t - SL) * 26) - 7 * eo((t - VA - 0.12) * 1.4) * (1 - eo((t - VA - 0.46) * 1.4))), blink: t < SL + 0.3 ? 0 : blk(t, [VA + 0.46]) }, [hx + 0.007 * Math.max(z, 0.5 * z1, slm) * jit(t), PR + 0.16 * (1 - q) ** 2, hz], dk > 0.8 ? "under" : "cool");
    heroU.m.scale.set(1 + sq + 0.03 * br_ - (t < st0 ? 0.07 * (1 - q) : 0), 1 - sq - 0.06 * br_ + (t < st0 ? 0.1 * (1 - q) : 0) + pop(t, gr) + pop(t, SL) + 0.5 * pop(t, g1), 1);
    const ml = sm(0.5, SL, t), up = 1 - eo((t - g1) * 1.3) * (t > g1 ? 1 : 0); monU.set({ mode: "prone", away: 1, expr: "creepy", headTilt: q5(t < VA + 0.07 ? lerp(12, -13, ml) + 6 * slm * Math.sin(t * 40) : lerp(16, -21, eo(t - gr) * 0.6 + 0.4 * z1) + 2.5 * z * Math.sin((t - gr) * 9)), blink: t > VA - 0.02 && t < VA + 0.07 ? 1 : 0 }, [t < VA + 0.07 ? lerp(0.55, 0.47, ml) : lerp(0.47, 0.34, z1) + 0.34 * up, PR * lerp(1.06, 1.24, z1) + 0.05 * Math.exp(-Math.max(0, t - gr) * 9) * z, lerp(-0.2, 0.2, z1)], "mystery", t < VA + 0.07 ? Math.round((0.5 - 0.15 * ml) * 20) / 20 : Math.round(lerp(0.22, 1, z) * 20) / 20, -10, lerp(1.06, 1.24, z1)); if (gone) monU.m.visible = false;
    ubPf.forEach((p, i) => { const sd = i % 2 ? 1 : -1, breath = i > 3, t0 = breath ? 0.7 + (i - 4) * 0.1 : (t > SL ? SL + 0.03 * i : st0 - 0.05 + 0.035 * Math.floor(i / 2)), g = (t - t0) / (breath ? 0.5 : 0.42); p.visible = g > 0 && g < 1; if (!p.visible) return; const k = 1 - (1 - g) ** 2; if (!breath && t > SL) { p.position.set(hx + [-0.2, 0.75, 0.2, 0.5][i], 0.62 - 0.4 * g, hz - 0.1); p.scale.setScalar(0.4 + 0.6 * k); } else if (breath) { p.position.set(hx + 0.02 + 0.16 * k, 0.24 - 0.05 * k, hz + 0.1 + 0.2 * k); p.scale.setScalar(0.25 + 0.5 * k); } else { p.position.set(hx + sd * (0.3 + 0.3 * k + 0.08 * Math.floor(i / 2)), 0.05 + 0.13 * k, hz + 0.1); p.scale.setScalar(0.5 + 1.0 * k); } p.scale.multiplyScalar(Math.sqrt(1 - g)); });
    const hit = Math.exp(-u * 9) * (t < st0 ? 0 : 1) + 1.5 * slm + 0.5 * (t > g1 ? Math.exp(-(t - g1) * 10) : 0), hz2 = 0.012 * Math.exp(-Math.max(0, t - gr) * 5) * z; L = { pos: P3([80.08 + 0.01 * hit * jit(t), 0.3 + 0.035 * hit * jit(t), 2.46 - 0.12 * P(0, gr)], [80.09 + hz2 * jit(t), 0.33, 2.14 - 0.2 * P(gr, c4)], z), look: P3([80.07, 0.46, 0], [80.1, 0.44, 0], z), fov: 56 - 5 * sm(SL + 0.1, g1, t) * (1 - z) - 4 * z1 * (1 - z), expo: lerp(1.55, 1.25, dk), vig: 0.7, roll: 2.4 * hit * jit(t) - 5 * z, glitch: t > gr && t < gr + 0.07 ? 0.5 : 0 };
    { const e_ = sm(VA + 0.1, VA + 0.4, t) * (1 - sm(g1, gr, t)); L.pos[0] += 0.02 * e_; L.look[0] += 0.05 * e_; L.roll = (L.roll ?? 0) + 3 * e_; }
    hud = () => { const g = og; if (t < st0) { g.save(); g.translate(540, 1010); g.lineCap = "round"; for (let i = 0; i < 30; i++) { const a = i * 2.399 + 0.6 * Math.floor(t * 15), r0 = 560 + ((i * 137) % 260) + 200 * q, l = (190 + ((i * 71) % 220)) * (1 - 0.4 * q); g.globalAlpha = 0.62 * (1 - q * q); g.strokeStyle = i % 3 ? "#dfe9ff" : "#ffd9a0"; g.lineWidth = 5 + (i % 4) * 3; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 1.25); g.lineTo(Math.cos(a) * (r0 + l), Math.sin(a) * (r0 + l) * 1.25); g.stroke(); } g.restore(); }
      const wa = WI(0, 3) - 0.04; if (t > VA + 0.12 && t < g1 + 0.1) label("WHERE DID IT GO?", 540, 330 - 500 * sm(g1, g1 + 0.1, t), t - VA - 0.12, CA, 82); if (t < VA + 0.08) { const o = 700 * sm(VA - 0.06, VA + 0.08, t); card("A", ["HIDE UNDER THE BED"], 540, 390 - o, t + 0.4, 0.76, CA, t > wa ? 0.2 * Math.exp(-(t - wa) * 9) : 0); tagHud("IT'S IN YOUR HOUSE", -262 - o); } veil(sm(c4 - 0.07, c4, t)); }; }
  else if (t < c5) { // under the bed; blue light beside you
    const on = WI(1, 2) - 0.03, fl_ = WI(1, 1), gl = t < on ? (t > fl_ && t < fl_ + 0.05) || (t > fl_ + 0.11 && t < fl_ + 0.2) ? 0.45 : 0 : t < on + 0.07 ? 1 : t < on + 0.14 ? 0.15 : 1, k = P(c4, c5), turn = t > WI(1, 4) - 0.1; underBed(t, { glow: gl, expr: t < on ? "nervous" : "dread", look: turn ? 3 : t < on ? -1.5 : 0, facing: turn ? 1 : 0, ht: turn ? 7 * sm(0, 0.2, t - WI(1, 4) + 0.1) : -4, pop: on, shake: gl, mon: 1, grin: 0, monX: 0.6, monZ: -0.35, kick: Math.round(0.25 * Math.sin(t * 5) * 20) / 20 });
    const pn = sm(on - 0.1, on + 0.5, t); L = { pos: P3([79.62, 0.52, 3.3], [80.06, 0.5, 2.75 - 0.25 * k], pn), look: P3([79.55, 0.33, 0], [80.08, 0.3, 0], pn), fov: 50, expo: t < on ? 1.5 : 1.2 }; hud = () => veil(1 - sm(0, 0.25, t - c4)); }
  else if (t < c7) { // the brother's phone: a hand types, and the glass shows who is typing
    const ha = S(3) - 0.05, sent = S(4) + 0.02, full = "Now you can't run", ts = WI(3, 2) - 0.1, n = Math.floor(clamp((t - ts) / (sent - ts - 0.08)) * full.length), k = P(c5, c7), ty = t > ts && t < sent, tap = ty ? Math.sin(t * 27) : 0, sl = Math.max(t > sent ? Math.exp(-(t - sent) * 9) : 0, t > ha + 0.1 ? 0.8 * Math.exp(-(t - ha - 0.1) * 8) : 0); underBed(t, { glow: 0.5, expr: "dread", look: 0, hx: -4 }); ubP.visible = false; ph2.visible = true; ph2.rotation.set(-0.06 + 0.05 * Math.sin(t * 2.6) + 0.012 * tap, lerp(-0.62, 0.1, eo(k * 0.3)) + 0.12 * Math.sin(t * 3.3), lerp(0.24, -0.06, eo(k * 0.3)) + 0.02 * tap + 0.05 * Math.sin(t * 4.3) + 0.05 * sl * jit(t));
    chat({ mine: true, clock: "2:48", t, typed: t < sent ? full.slice(0, n) : "", msgs: [...OLD.map((m) => ({ ...m, at: 0 })), { me: true, s: ["Now you", "can't run."], at: sent }] }); const h = sm(ha - 0.1, ha + 0.18, t); claw.position.set(0.2 + 0.4 * (1 - h) + (ty ? 0.07 * Math.sin(t * 9) : 0), -0.52 - 0.4 * (1 - h) + 0.03 * tap, 0.07); claw.visible = t > ha - 0.1;
    L = { pos: [80 + 0.02 * sl * jit(t), lerp(0.74, 0.55, sm(ha - 0.1, ha + 0.35, t)), 2.0 + lerp(1.75, 1.14, 1 - (1 - k) ** 2) - 0.05 * sl], look: [80, lerp(0.7, 0.52, sm(ha - 0.1, ha + 0.35, t)), 2.0], fov: 48, dof: 0.7, focus: 1.3, expo: 1.05 + 0.5 * sl, roll: 2.5 * sl * jit(t) };
    const ra = 0.5 * sm(WI(3, 3), WI(3, 4) + 0.3, t); hud = () => grin2(415 + 22 * Math.sin(t * 2.2), 1185 - 20 * k, 1.8 + 0.4 * sm(ts, c7, t), ra * (0.85 + 0.15 * Math.sin(t * 31)), 0.35 + 0.65 * sm(sent - 0.1, sent + 0.2, t), 0.08 * Math.sin(t * 2.7)); }
  else if (t < c8) { // it was lying next to you the whole time
    const g = E(4) - 0.2, lu = E(4) + 0.12, bl = lu + 0.17, k = P(c7, lu); if (t < lu) { const z = sm(g, g + 0.14, t); underBed(t, { glow: 0.85, expr: t < g ? "dread" : "shock", look: 3, facing: 1, ht: 8 + 2 * Math.sin(t * 17), mon: 1, grin: z, monX: lerp(0.5, 0.36, sm(0, 1, k)), monZ: lerp(-0.15, 0.1, sm(0, 1, k)), pop: g, shake: 2.2 }); L = { pos: P3([80.0, 0.52, 3.1], [80.08, 0.44, 2.1], k), look: P3([80.0, 0.3, 0], [80.1, 0.3, 0], k), fov: 50, expo: 1.05, roll: -4 * k + 1.5 * z * jit(t) }; ubP.visible = false; }
    else { const q = P(lu, bl); underBed(t, { glow: 0.6, expr: "shock", look: 0, hx: -4, mon: 1, grin: 1, monX: 0.1 * (1 - q), monZ: 0.1 + 0.78 * q * q, ms: 1.12 }); ubP.visible = false; L = { pos: [80, 0.36, 1.3], look: [80, 0.24, 0], fov: 54, roll: 5 * jit(t), expo: 1.3, glitch: 0.25 }; }
    hud = () => { if (t > bl) { veil(1); const p = 1 + 0.05 * (t - bl); card("A", [], 540, 760, t - bl + 0.1, 1.3 * p, "#5a2130"); crack(540, 760, 1.3 * p, t - bl); stamp("YOU DIED", 540, 1180, t - bl - 0.05, "#ff3b30", 170); } }; }
  else if (t < cb) { // B: run to his door
    const a = c8, b = cb, sk = b - 0.62, v = (RUN.S * UM * RUN_CAD) / RUN.D, z0 = 0.2 + v * (sk - a) - 5.55, run = t < sk, d = Math.min(1, (t - sk) / 0.3), z = run ? z0 - v * (t - a) : z0 - v * (sk - a) - v * 0.3 * (d - (d * d) / 2), phs = (t - a) * RUN_CAD;
    show(hw); hwSide(true); hwDoor.visible = false; hwOwn.visible = hwBro.visible = true; hwL.intensity = 4; heroH.m.rotation.y = Math.PI / 2; heroH.set({ side: true, gait: run ? "run" : "skid", phase: run ? phs % 1 : 0, stride: run ? 1 : Math.round(sm(-0.03, 0.12, t - sk) * 20) / 20, pose: run ? 0 : Math.round(0.42 * sm(0.2, 0.4, t - sk) * 20) / 20, expr: run && t < rs + 0.12 ? "shock" : "dread" }, [0.1, 0.02 + (run ? 0.06 * Math.max(0, Math.cos(4 * Math.PI * (phs - RUN.D / 2 - 0.25))) ** 4 : 0), z], "cool");
    hbd.pivot.rotation.y = -1.25 * sm(b - 0.27, b - 0.02, t); hwFoot.visible = true; hwFoot.position.set(0.1, 0.022, z); hwFoot.scale.set(run ? 0.9 - 0.2 * Math.abs(Math.sin(2 * Math.PI * phs)) : 1, 1, 1);
    puffs.forEach((p, i) => { const n = run ? Math.floor(phs * 2) - i : 0, tc = run ? a + n / 2 / RUN_CAD : sk + i * 0.07, age = t - tc, px = run ? z0 - v * (tc - a) - (RUN.S / 2) * UM : z - 0.45; p.visible = age >= 0 && age < 0.34 && (run ? n >= 0 : true); const q = clamp(age / 0.34); p.position.set(0.16, 0.05 + 0.12 * q, px + (run ? 0.22 * q : -0.12 + 0.35 * q + i * 0.09)); p.scale.setScalar((run ? 0.5 : 0.9) * (0.35 + 0.9 * q)); p.scale.multiplyScalar(Math.sqrt(1 - q)); });
    const cz = z - 0.2 + (run ? 0 : 0.12 * d); L = { pos: [123.35, 1.0 + 0.012 * Math.sin(phs * 4 * Math.PI) * (run ? 1 : 0), cz], look: [120, 1.12, cz], fov: 50, roll: run ? 1 : -2 * (1 - sm(0.2, 0.45, t - sk)), vig: 0.8, expo: 1.35, glitch: cutA(t, a) }; const sh = t > rs && t < rs + 0.4 ? Math.exp(-(t - rs) * 7) : 0; L.pos[1] += 0.05 * sh * jit(t); L.roll = (L.roll ?? 0) + 3 * sh * jit(t); if (t > rs && t < rs + 0.3 && Math.floor(t * 30) % 3 === 0) L.expo = 0.6;
    const lv = WI(5, 4) + 0.14; hud = () => { rush((t - rs) / 0.26); card("B", [], 540, 240, t - WI(5, 4) + 0.06, 0.56, CB); if (t < rs + 0.3) stamp("YOU LIVED", 540, 440, t - lv, "#5fe07a", 130); else stamp("FOR NOW", 540, 440, t - rs - 0.3, "#ffd83d", 130); }; }
  else if (t < kc) { // empty bed, then a whip pan to the closet
    const e = WI(6, 4) - 0.04, z = t > e ? 1 - Math.exp(-(t - e) * 9) : 0, k = P(cb, kc), w = sm(kc - 0.17, kc, t), inn = Math.exp(-(t - cb) * 9); show(br); cl.pivot.rotation.y = 0; { const q = 1 - Math.exp(-(t - cb) * 1.6), bl = br.getObjectByName("ball")!; bl.position.x = lerp(0.85, 0.25, q); bl.rotation.z = (1 - q) * 4.6; } L = { pos: P3(P3([159.7, 1.6, 4.7], [159.25, 1.6, 3.8], k), [159.0, 1.75, 2.7], z), look: P3([159.35 + 1.3 * inn, 0.95, 0.4], [158.98, 0.62, 0.9], z), fov: 58, expo: 1.15 }; L.look[0] += 2.6 * w * w; L.look[1] += 0.55 * w; L.roll = -5 * w; hud = () => veil(1 - sm(0, 0.12, t - cb)); }
  else if (t < ka) { // a crack; two eyes; your brother's face
    const o = WI(7, 2) - 0.02, ey = WI(7, 3) + 0.16, y = WI(7, 5) - 0.12, w = S(8) - 0.08, gl = WI(8, 2) - 0.05, gb = WI(8, 5) - 0.1, op = 0.62 * sm(o, WI(7, 3) + 0.4, t) - 0.1 * sm(gl, ka, t), sk = t > o && t < ey ? 1 : 0, u = eo(t - y), tell = t > ka - 0.2, lv = ENV.w[Math.round((t - ENV.a) * 30)] ?? 0;
    closet(t, { open: op + 0.014 * Math.sin(t * 40) * sk + (t > y ? 0.012 * Math.sin(t * 5) : 0), face: t > y, eyes: t > ey && t <= y ? (t > ey + 0.3 && t < ey + 0.37 ? 0.06 : 1) : 0, x: lerp(1.12, 0.9, u) + (t > y && !tell ? 0.005 * jit(t) : 0) - 0.03 * eo(t - w), expr: tell ? "neutral" : lv ? (lv > 1 ? "say2" : "say1") : "nervous", look: tell ? 0 : t > gl && t < gb ? -3 : 0, ht: tell ? 0 : (t > w ? -8 : 3) + (t > gl && t < gb ? 9 : 0) * eo(t - gl) + 2 * Math.sin(t * 11), hand: t > y, lit: "cool", tilt: t > y ? -13 * (1 - eo(t - y)) + 1.6 * Math.sin(t * 3.1) - 2.5 * eo(t - w) : 0, hands: t > gl - 0.1 ? "shush" : undefined, arm: [eo((t - gl + 0.1) * 1.6)], lid: tell ? 0 : blk(t, [y + 0.42, w, gl, gb]) });
    if (t < y) { const k = P(kc, y); L = { pos: P3([161.1, 1.36, 2.7], [161.22, 1.38, 1.45], sm(0, 1, k)), look: P3([161.0 - 0.9 * Math.exp(-(t - kc) * 14), 1.18, 0], [161.03, 1.3, 0], k), fov: 50, expo: 1.1, vig: 1.0, roll: 3 * k }; L.pos[0] += 0.006 * sk * jit(t); }
    else if (t < w) { const k = P(y, w), z = Math.exp(-(t - y) * 10); L = { pos: P3([161.24, 1.36, 1.55 + 0.35 * z], [161.2, 1.35, 1.12], k), look: [160.98, 1.24, -0.1], fov: 46, expo: 1.3, roll: 2 - 5 * k }; }
    else { const k = P(w, ka), z = Math.exp(-(t - w) * 10); L = { pos: P3([161.16, 1.33, 1.0 + 0.2 * z], [161.12, 1.35, 0.7], sm(0, 1, k)), look: [160.97, 1.28, -0.2], fov: 46, roll: -5 + 3 * k, expo: 1.35, vig: 1.0 }; } }
  else if (t < kf) { // the phone buzzes, then we dive into it
    const bz = WI(9, 3) - 0.06, k = P(ka, kf), sh = t > bz ? jit(t) * (0.35 + 0.65 * Math.exp(-(t - bz) * 3)) : 0, up = 1 - eo((t - ka) * 1.3), dv = sm(kf - 0.16, kf, t); room(t, { slit: 0 }); ALERT(t, bz); L = phoneUp(k); ph.rotation.z += 0.045 * sh + 0.35 * up; ph.rotation.y += 0.5 * up + 0.06 * Math.sin(t * 4); L.look[1] += 0.55 * up; L.pos[1] += 0.3 * up; L.pos[0] += 0.012 * sh; L.pos[2] -= 0.55 * dv; L.look[1] += 0.12 * dv; L.expo = 1 + 0.9 * dv; L.roll = 1.2 * sh - 3 * dv;
    hud = () => { if (t > bz) for (let i = 0; i < 3; i++) { const q = ((t - bz) * 2.2 + i / 3) % 1, g = og; g.save(); g.globalAlpha = 0.5 * (1 - q) * (1 - dv); g.lineWidth = 16; g.strokeStyle = "#ffd83d"; for (const d of [-1, 1]) { g.beginPath(); g.arc(540 + d * (330 + 150 * q), 760, 150 + 60 * q, d > 0 ? -0.6 : Math.PI - 0.6, d > 0 ? 0.6 : Math.PI + 0.6); g.stroke(); } g.restore(); } }; }
  else if (t < k3) { // the same brother, outside. Then both at once
    const a = kf, j = WI(10, 1) - 0.06, sp = WI(10, 3) - 0.06, f = WI(11, 0) - 0.07, b = WI(11, 1) + 0.3, bg = BANG(t, j + 0.18), sec = `02:53:${String(10 + Math.floor(t - a)).padStart(2, "0")} AM`;
    if (t < sp) { const q = eo((t - j) * 1.3), pp_ = t > j ? Math.exp(-(t - j) * 8) : 0; L = feedB(t, { x: lerp(2.4, 0, q), z: 0.98 - 0.09 * bg, expr: "shock", ht: 16 * pp_ + 7 * Math.sin(t * 8), hands: t > j + 0.1 ? "bang" : undefined, arm: fists(t, j + 0.18), tilt: 9 * pp_, bang: Math.max(bg, pp_) }); L.pos = [-40 + 0.012 * bg * jit(t), 1.38, 0.05]; L.look = [-40, 1.33, 3]; L.expo = 1.05 + 1.2 * Math.exp(-(t - a) * 11); L.glitch = Math.max(cutA(t, a), 0.8 * pp_); hud = () => { feedHud(t, sec); burst(pp_, t); }; }
    else if (t < f) { const z = 1.12 - 0.12 * eo(t - sp) + 0.09 * P(sp, f); faces(t, { expr: "dread", look: 3, ht: 3 * Math.sin(t * 9), z, lid: blk(t, [sp + 0.75]) }, { expr: Math.floor((t - sp) / 0.18) % 2 ? "pained" : "shock", ht: 8 * Math.sin(t * 8), bang: BANG(t, sp), hands: "bang", arm: fists(t, sp), z }); both(t - sp); burst(Math.exp(-(t - sp) * 7), t); return; }
    else if (t < b) { L = bareShot(t, 1 - Math.exp(-(t - f) * 6)); L.glitch = cutA(t, f); hud = () => feedHud(t, sec); }
    else { const k = P(b, k3), b2 = BANG(t, b, 0.24); L = feedB(t, { z: 0.84 - 0.12 * b2, expr: Math.floor((t - b) / 0.24) % 2 ? "pained" : "shock", ht: 9 * Math.sin(t * 7), tilt: 4 * Math.sin(t * 7 - 0.7), hands: "beg", arm: [0.5 + 0.5 * Math.sin(t * 26)], bang: 0.5 * b2 }); L.fov = 80 - 14 * k; L.glitch = Math.max(cutA(t, b), t > k3 - 0.09 ? 1 : 0); hud = () => feedHud(t, sec); } }
  else if (t < k6) { // one of them is not human: the grin sits exactly on the crack
    const d = WI(12, 3) - 0.04, h = WI(12, 4) - 0.02, q = eo(t - d), fl = t > d && t < d + 0.09 ? 0.4 : t > d + 0.17 && t < d + 0.23 ? 0.6 : 1, k = P(k3, k6), lg = sm(k6 - 0.13, k6, t), ti = q5(5 * Math.sin((t - k3) * 5)), z = 1 + 0.16 * k; faces(t, { expr: "neutral", ht: ti, z }, { expr: "neutral", ht: ti, z }, [0.86 * q * fl, 0.86 * q * fl]);
    grin2(540 + 7 * jit(t) * Math.exp(-(t - h) * 4), 900 + 200 * lg, 3.6 + 1.3 * eo(t - h) + 1.0 * P(h, k6) + 6 * lg, (t - d) / 0.12, t < h ? 0.3 : 0.3 + 0.7 * eo(t - h) * (0.86 + 0.14 * Math.cos((t - h) * 24)), 0.07 * Math.sin(t * 5)); if (t < d + 0.05) { label("WHICH ONE IS REAL?", 540, 270, t - k3, CA, 84); both(1); } veil(sm(0.6, 1, lg)); return; }
  else if (t < k7) { // you, the closet, and the front door on your phone
    const k = P(k6, k7), ask = WI(13, 5) - 0.05, hold = t > ask, bg = hold ? 0 : BANG(t, k6, 0.3), side = Math.floor((t - k6) / 0.34) % 2, talk = hold && t < E(13) - 0.06 && Math.floor((t - ask) / 0.1) % 2 === 0, hop = hold ? 0.09 * Math.max(0, Math.sin(clamp((t - ask) / 0.24) * Math.PI)) : 0; L = feedB(t, { z: 1.0 - 0.09 * bg, expr: hold ? "neutral" : "shock", ht: hold ? 0 : 9 * Math.sin(t * 9), bang: bg }); L.fov = 66; D3(L, t); pipC.getContext("2d")!.drawImage(renderer.domElement, W * 0.16, H * 0.2, W * 0.68, W * 1.02, 0, 0, 600, 900);
    closet(t, { open: lerp(0.55, 0.92, sm(0, 1, k)), face: true, x: 1.0, expr: hold ? "neutral" : "nervous", ht: hold ? 0 : -6 + 4 * Math.sin(t * 9), hand: true, lit: "cool", hands: hold ? undefined : "beckon", arm: [0.5 + 0.5 * Math.sin(t * 14)] }); heroR.set({ mode: "stand", expr: hold ? (talk ? "shock" : "nervous") : "dread", look: hold ? 2 : side ? 3 : -3, facing: hold ? 0 : side ? 1 : -1, headTilt: q5(hold ? 5 + 3 * Math.sin(t * 12) : side ? 7 : -7), blink: blk(t, [k6 + 0.34, k6 + 0.68, ask]), tilt: q5(hold ? 3 * Math.sin((t - ask) * 9) * Math.exp(-(t - ask) * 1.2) : side ? 5 : -5), swing: q20(hold ? 0.5 * Math.sin((t - ask) * 9) * Math.exp(-(t - ask)) : side ? 0.6 : -0.6) }, [0.2, 0.02 + hop, 1.5], "cool"); squash(heroR, pop(t, ask) + (hold ? 0 : pop((t - k6) % 0.34, 0) * 0.35));
    L = { pos: P3([160.45, 1.34, 5.0], [160.62, 1.27, 4.1], sm(0, 1, k)), look: P3([160.6, 1.02, 0], [160.62, 1.05, 0], k), fov: 50, expo: 1.25, vig: 0.7 };
    hud = () => { const g = og, u = eo(t - k6 - 0.1); g.save(); g.translate(245 + 8 * bg * jit(t), lerp(2300, 1130, u) - 14 * bg); g.rotate(-0.06 + 0.025 * Math.sin(t * 5) + 0.03 * bg * jit(t)); g.fillStyle = "#1b1c26"; g.strokeStyle = INK; g.lineWidth = 14; rr(g, -170, -260, 340, 520, 44); g.fill(); g.stroke(); g.save(); rr(g, -148, -236, 296, 472, 28); g.clip(); g.drawImage(pipC, 0, 0, 600, 900, -157, -236, 314, 472); g.restore(); g.fillStyle = "#fff"; g.font = `bold 26px ${F}`; g.textAlign = "left"; g.fillStyle = "rgba(12,12,26,.72)"; g.fillRect(-160, -240, 320, 66); g.fillStyle = "#fff"; g.fillText("FRONT DOOR", -130, -196); if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = "#ff3b30"; g.beginPath(); g.arc(116, -205, 11, 0, 7); g.fill(); }
      g.strokeStyle = INK; g.lineCap = "round"; g.lineWidth = 46; for (const y of [60, 118, 176]) { g.beginPath(); g.moveTo(178, y); g.lineTo(140, y + 4); g.stroke(); } g.beginPath(); g.moveTo(-186, 150); g.lineTo(-138, 96); g.stroke(); g.lineWidth = 25; g.strokeStyle = "#d9c3cf"; for (const y of [60, 118, 176]) { g.beginPath(); g.moveTo(178, y); g.lineTo(140, y + 4); g.stroke(); } g.beginPath(); g.moveTo(-186, 150); g.lineTo(-138, 96); g.stroke(); g.restore(); bubble(["WHAT'S OUR", "DOG'S NAME?"], 560, 330 + 6 * Math.sin(t * 7), -150, 250, t - ask, 92, talk ? 4 : 0); }; }
  else if (t < ks) { // same word, same voice, same second: one drawing, two brothers
    const an = E(14) + 0.12, sp = t - an, open = (sp > 0 && sp < 0.24) || (sp > 0.33 && sp < 0.6), w = [WI(15, 0), WI(15, 2), WI(15, 4)].map((q) => q - 0.05), sm_ = WI(15, 5) + 0.06, k_ = [0, 1, 2].map((i) => (t > w[i] ? Math.exp(-(t - w[i]) * 8) : 0)), kick = Math.max(...k_, t > sm_ ? 0.8 * Math.exp(-(t - sm_) * 8) : 0);
    const z = 1 + 0.12 * P(k7, an) - 0.1 * eo(sp) + 0.1 * (sp > 0 ? Math.exp(-sp * 9) : 0) + 0.07 * eo(t - w[0]) + 0.09 * eo(t - w[1]) + 0.1 * eo(t - w[2]) + 0.12 * kick + (t > sm_ ? 0.16 * eo((t - sm_) * 0.5) : 0);
    // both mouths replay the same word without a sound, then both smile at once
    const re = t > w[1] ? t - w[1] - 0.12 : -1, mouth = open || (re > 0 && re < 0.17) || (re > 0.26 && re < 0.5), e: Expr = t > sm_ ? "grin" : mouth ? "shock" : "neutral", sway = t > w[0] ? 3.4 * Math.sin((t - w[0]) * 7.2) : 0, lk = t > k7 + 0.14 && t < an - 0.26 ? 3 : 0;
    const ti = q5((t < an ? 7 * Math.sin((t - k7) * 6) * (1 - P(an - 0.35, an - 0.1)) : t < w[0] ? 0 : t < w[1] ? 11 * eo(t - w[0]) : t < w[2] ? lerp(11, -11, eo(t - w[1])) : lerp(-11, 9, eo(t - w[2]))) + sway), lid = blk(t, [k7 + 0.62, w[1] - 0.12, w[2] - 0.12]), tl = q5(ti * 0.55), wv: any = t > sm_ - 0.05 ? { hands: "beckon", arm: [0.5 + 0.5 * Math.sin((t - sm_) * 15)] } : {};
    og.save(); og.translate(7 * kick * jit(t), 9 * kick * jit(t * 1.7)); faces(t, { expr: e, ht: ti, z, lid, tilt: tl, look: lk, ...wv }, { expr: e, ht: ti, z, lid, tilt: tl, look: -lk, ...wv }); og.restore(); if (t < w[0]) both(1); burst(Math.max(sp > 0 ? 0.8 * Math.exp(-sp * 6) : 0, 0.7 * kick), t, t > w[0] ? "#ffe27a" : "#fff");
    if (t < ks) { const g = og, part = t < w[1] ? 0 : t < w[2] ? 1 : 2, tb = part ? t - w[part] + 0.06 : sp, by = 420 + 6 * Math.sin(t * 6), sh = 6 * jit(t) * Math.max(Math.exp(-Math.max(0, sp) * 4) * (sp > 0 ? 1 : 0), kick);
      for (const x of [268, 812]) { bubble([part === 0 ? "BISCUIT!" : part === 1 ? "BISCUIT!" : `2:53:21`], x, by, x < 540 ? 20 : -20, 170, tb, 88, sh);
        if (part === 1 && tb > 0.05) { g.save(); g.translate(x + sh, by); g.fillStyle = "#fff"; g.fillRect(-172, -52, 344, 104); for (let i = 0; i < 15; i++) { const pl = clamp((t - w[1]) / 0.62) * 15, a = [0.25, 0.7, 1, 0.8, 0.45, 0.2, 0.5, 0.95, 0.7, 0.35, 0.15, 0.6, 0.9, 0.5, 0.2][i], h = 100 * a * (0.72 + 0.28 * Math.sin(t * 22 + i * 1.9)); g.fillStyle = i < pl ? "#e0322c" : "#c9cbdc"; rr(g, -158 + i * 21.6, -h / 2, 13, h, 6.5); g.fill(); } g.restore(); } }
      if (t > w[0]) { const q = t - w[part], s_ = (part === 0 ? lerp(2.6, 1, sm(0, 0.13, q)) : 1 + 0.45 * Math.exp(-q * 9)) * (1 + 0.04 * Math.sin(t * 12)); g.save(); g.translate(540, by); g.scale(s_, s_); g.rotate(-0.08 + 0.3 * Math.exp(-q * 9)); g.globalAlpha = part === 0 ? clamp(q / 0.05) : 1; g.fillStyle = "#ffd83d"; g.strokeStyle = INK; g.lineWidth = 13; g.beginPath(); g.arc(0, 0, 66, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; for (const y of [-26, 8]) { rr(g, -36, y, 72, 19, 7); g.fill(); } g.restore(); } }
    return; }
  else if (t < k9) { // they turn on each other, at the same second
    const ly = E(16) + 0.1, sp = t - ly, yell = sp > 0 && sp < 0.86, m = Math.floor(sp / 0.1) % 2 === 0, z = 1.3 - 0.28 * eo((t - ks) * 0.8) + (sp > 0 ? 0.3 * eo(sp * 1.6) + 0.1 * P(ly, k9) : 0.2 * P(ks, ly) ** 2), sh = sp > 0 ? Math.exp(-sp * 1.6) : 0, e: Expr = yell ? (m ? "shock" : "pained") : sp > 0 ? "stern" : t < ks + 0.35 ? "neutral" : "stern", lk = t > ks + 0.35 ? 3 : 0, ti = q5(sp > 0 ? 6 * jit(t) * sh : 6 * eo(t - ks - 0.35) + 1.6 * jit(t) * P(ks + 0.4, ly));
    og.save(); og.translate(9 * sh * jit(t), 7 * sh * jit(t * 1.7)); { const pt = sp > -0.09, k = pt ? eo((sp + 0.09) * 1.5) * (1 + 0.25 * Math.sin(sp * 30) * Math.exp(-Math.max(0, sp) * 3)) : 0, zz = pt ? 1.06 + 0.1 * P(ly, k9) + 0.12 * Math.exp(-Math.max(0, sp) * 7) : z, ps = pt ? { hands: "point", arm: [k], tilt: 7 * k } : {}; faces(t, { expr: e, look: lk, ht: ti, z: zz, ...ps, away: 1 } as Who, { expr: e, look: -lk, ht: -ti, z: zz, ...ps, tilt: pt ? -7 * k : 0, away: -1 } as Who, [0, 0], pt ? 1.42 : 1); } og.restore(); burst(sh, t, "#ffd9d2"); if (sp > 0) for (const x of [268, 812]) bubble(["HE'S", "LYING!"], x, 300, x < 540 ? 20 : -20, 205, sp, 112, 7 * jit(t) * sh); return; }
  else if (t < k10) { // look closer: both, head to toe
    const k = P(k9, k10); closet(t, { open: 0.86, face: true, x: 0.98, expr: "nervous", ht: 4 * Math.sin(t * 5), hand: true, lit: "cool", hands: "beckon", arm: [0.5 + 0.5 * Math.sin(t * 11)], tilt: 1.5 * Math.sin(t * 5 - 0.6), lid: blk(t) }); D3({ pos: P3([160.98, 1.05, 3.15], [160.97, 1.05, 2.7], k), look: [160.95, 0.93, 0], fov: 52, expo: 1.4, vig: 0.5 }, t); half(0);
    L = bareShot(t, 0); L.pos = [-40, 1.08, 0.2]; L.look = [-40, 0.96, 2.3]; L.fov = 61 - 4 * k; L.vig = 0.5; L.expo = 1.2; D3(L, t); half(1); crackLine(t);
    const u = WI(17, 0) + 0.1, q = sm(u, u + 0.3, t), path = [[270, 640], [222, 945], [810, 640], [810, 1230]], pp = clamp((t - u - 0.2) / (k10 - u - 0.35)) * 3, i = Math.min(2, Math.floor(pp)), f = sm(0.25, 1, pp - i), x = lerp(path[i][0], path[i + 1][0], f), y = lerp(path[i][1], path[i + 1][1], f); if (t > u) lens(x, lerp(2200, y, q), 175, 1.75); label("SPOT THE FAKE", 540, 270, t - k9, CA, 84); return; }
  else if (t < k11) { const k = P(k10, k11); closet(t, { open: lerp(0.45, 1.0, sm(0, 0.8, k)), face: true, x: 0.98 - 0.03 * k, expr: "nervous", ht: -8 + 5 * Math.sin(t * 9), hand: true, lit: "cool", hands: "beckon", arm: [0.5 + 0.5 * Math.sin((t - k10) * 15)], tilt: -4 + 3 * Math.sin(t * 9 - 0.7), lid: blk(t) }); L = { pos: P3([161.0, 1.12, 3.2], [161.14, 1.2, 1.95], sm(0, 1, k)), look: [161.05, 1.46, 0], fov: 54, expo: 1.2, roll: 3 - 5 * k }; hud = () => card("A", ["HIDE IN", "THE CLOSET"], 540, 400, t - WI(18, 1) + 0.08, 0.95, CA, 0.03 * Math.max(0, Math.sin((t - k10) * 9))); }
  else if (t < k12) { const k = P(k11, k12), bg = BANG(t, k11); L = bareShot(t, 0, { hands: "bang", arm: fists(t, k11).map(q20), expr: Math.floor((t - k11) / 0.36) % 2 ? "pained" : "shock", tilt: q5(4 * Math.sin((t - k11) * 8.7)) }); L.pos = [-40 + 0.02 * bg * jit(t), 1.12 + 0.02 * bg, lerp(-0.1, 0.4, sm(0, 1, k))]; L.look = [-40, lerp(1.16, 1.27, k), 2.3]; L.fov = 70; L.roll = 2 * bg * jit(t); L.glitch = cutA(t, k11); hud = () => { card("B", ["OPEN THE FRONT DOOR"], 540, 290, t - WI(19, 1) + 0.08, 0.7, CB, 0.03 * Math.max(0, Math.sin((t - k11) * 9))); }; }
  else { // choose. Then the lights go out one last time, and it loops
    const st = E(20) + 0.1, ta = WI(20, 1) - 0.05, tb = WI(20, 3) - 0.05, bg = BANG(t, k12 + 0.1), pu = 0.05 * Math.max(0, Math.sin((t - k12) * 7)), off = t > st, o_ = 900 * sm(st - 0.12, st, t), q = eo((t - st) * 1.5);
    faces(t, { expr: off ? "neutral" : "dread", ht: off ? 0 : 3 * Math.sin(t * 9), hands: off ? undefined : "beckon", arm: [0.5 + 0.5 * Math.sin(t * 13)], lid: off ? 0 : blk(t) }, { expr: off ? "neutral" : Math.floor((t - k12) / 0.36) % 2 ? "pained" : "shock", ht: off ? 0 : 7 * Math.sin(t * 8), hands: off ? undefined : "bang", arm: fists(t, k12 + 0.1), bang: off ? 0 : bg, z: 1.04 }, off ? [0.88 * q, 0.88 * q] : [0, 0]);
    if (!off) { card("A", ["CLOSET"], 262, 330 - o_, t - ta, 0.72, CA, pu); card("B", ["DOOR"], 818, 330 - o_, t - tb, 0.72, CB, pu); subBar(t - SUB); } else grin2(540 + 6 * jit(t), 900, 4.2 + 2.6 * P(st, TM.dur) ** 2, (t - st) / 0.06, 0.4 + 0.6 * eo((t - st) * 1.4), 0.06 * Math.sin(t * 9)); return; }
  D3(L, t); shot(); if (ub.visible || br.visible) motes(t); hud?.();
};
// ---------------------------------------------------------------- captions
type Chunk = { a: number; b: number; ws: { w: string; t: number; art?: boolean }[]; whisper: number };
const CH: Chunk[] = [];
{
  let cur: Chunk | null = null, len = 0, pl = -1, raw = "";
  for (const w of TM.words) {
    const nw = w.w.length;
    if (!cur || w.l !== pl || cur.ws.length >= 3 || len + nw > 15 || /[.,:?!]$/.test(raw)) { cur = { a: w.t, b: 0, ws: [], whisper: (TM.lines as any)[w.l].whisper }; CH.push(cur); len = 0; }
    cur.ws.push({ w: w.w.replace(/[.,:]$/, "").toUpperCase(), t: w.t, art: w.w === "a" }); len += nw + 1; cur.b = TM.lines[w.l].b + 0.18; pl = w.l; raw = w.w;
  }
  CH.forEach((c, i) => { if (i + 1 < CH.length) c.b = Math.min(c.b, CH[i + 1].a); });
}
const HOT = /^(A|B|DEAD|FACE|HIDE|BED|LIGHTS|BROTHER'S|BROTHER|HAND|TYPING|LIVE|NOW|EMPTY|SNORING|CLOSET|STOPS|CRACK|WHISPERS|BUZZES|ALONE|BAREFOOT|WHO|CREAKS|RUN|ONE|FRONT|DOOR|ALSO|HUMAN|SAME|SECOND|WORD|VOICE|NAME|WRONG|CLOSER|ALREADY|LIGHTS|HID|SCREAM|RAN)\??$/;
const captions = (t: number) => {
  if ((t > S(18) - 0.1 && t < S(20) - 0.08) || (t > E(4) && t < S(5)) || (t > E(16) + 0.08 && t < S(17)) || t > E(20) + 0.1) return; const c = CH.find((q) => t >= q.a && t < q.b); if (!c) return; const g = og, k = clamp((t - c.a) / 0.1), s = lerp(0.72, 1, 1 - (1 - k) ** 3); g.save(); g.font = "118px Cap"; g.textAlign = "left"; g.lineJoin = "round";
  const sp = 34, ws = c.ws.map((w) => g.measureText(w.w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1), fit = Math.min(1, 930 / tot); const j = c.whisper ? 3 * jit(t) : 0;
  g.translate(540 + j, t >= SUB ? 1445 : t > S(17) - 0.08 && t < S(18) ? 1560 : t > S(5) - 0.1 && t < S(6) - 0.12 ? 1480 : 1395); g.scale(s * fit, s * fit); let x = -tot / 2;
  c.ws.forEach((w, i) => { const on = t >= w.t - 0.03; g.lineWidth = 32; g.strokeStyle = "#0d0818"; g.strokeText(w.w, x, 6); g.strokeText(w.w, x, 0); g.fillStyle = c.whisper ? "#ff5547" : on && HOT.test(w.w) && !w.art ? "#ffd83d" : "#ffffff"; g.fillText(w.w, x, 0); x += ws[i] + sp; }); g.restore();
};
(window as any).init = async () => { const f = new FontFace("Cap", `url(${fontUrl})`); await f.load(); (document as any).fonts.add(f); avatar.src = avatarUrl; await avatar.decode(); };
const HITS: [number, number][] = [[0.4, 0.7], [1.08, 1], [WI(0, 8) - 0.1, 0.7], [S(3) + 0.05, 0.5], [WI(15, 5) + 0.06, 0.6], [WI(0, 10) - 0.08, 1], [E(4) + 0.12, 1.3], [WI(10, 1) + 0.04, 0.9], [WI(10, 3) - 0.06, 1], [WI(11, 0) - 0.07, 0.8], [WI(11, 1) + 0.3, 0.7], [WI(12, 4) - 0.02, 1], [WI(15, 0) - 0.05, 0.6], [WI(15, 2) - 0.05, 0.6], [WI(15, 4) - 0.05, 0.8], [E(16) + 0.1, 1.2], [WI(18, 1) - 0.05, 0.5], [WI(19, 1) - 0.05, 0.5], [E(20) + 0.1, 1]];
const post = (t: number) => { const g = og, cp = (x: number, y: number, k: number, a: number) => { g.globalAlpha = a; g.drawImage(out, 0, 0, out.width, out.height, x, y, 1080 * k, 1920 * k); }; g.save(); let z = 0; for (const [a, k] of HITS) if (t >= a && t < a + 0.16) z = Math.max(z, k * (1 - (t - a) / 0.16)); if (z > 0.05) for (let i = 1; i <= 5; i++) { const k = 1 + 0.016 * z; cp(540 - 540 * k, 860 - 860 * k, k, 0.42); }
  const w = S(7) - 0.05, x = t > w - 0.17 && t < w + 0.1 ? (t < w ? sm(w - 0.17, w, t) : 1 - (t - w) / 0.1) : 0; if (x > 0.05) for (let i = 1; i <= 5; i++) { cp((i % 2 ? 1 : -1) * 26 * i * x, 0, 1, 0.34); } g.restore(); };
(window as any).renderFrame = (f: number, q = 0.95) => { const t = (f + 0.5) / FPS; render(t); post(t); captions(t); return out.toDataURL("image/jpeg", q); };
(window as any).ready = true;
