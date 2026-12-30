// "The Doorbell" part 1. Every frame is a pure function of its number: window.renderFrame(f) -> JPEG data URL.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import TM from "./timing1b.json";
import avatarUrl from "./avatar.png";
import fontUrl from "../node_modules/@fontsource/luckiest-guy/files/luckiest-guy-latin-400-normal.woff2";
import { Pen, bodyFront, bodySide, FrontOpts, Outfit, CREEP, INK, Expr } from "./toon";

const K = (window as any).K || 1, W = Math.round(1080 * K), H = Math.round(1920 * K), FPS = 30;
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
const HERO: Outfit = { jacket: "#79a7e0", pants: "#5d7fc0", boots: INK, hat: "hair", hair: HAIR, buttons: "#f1efe6" };
const DOUBLE: Outfit = { jacket: RED, pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: HAIR, buttons: "#f3cf55" };
const UM = 1.72 / 777; // metres per design unit
type Lit = "mystery" | "phone" | "cool" | "feed" | "sil";
class Card {
  c = canvas2(1800, 3000); g = this.c.getContext("2d")!; t = tex(this.c); m: THREE.Mesh; key = ""; clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 10);
  constructor(public o: Outfit, parent: THREE.Object3D) {
    this.m = plane(600 * UM, 1000 * UM, new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.3, clippingPlanes: [this.clip] }), [0, 0, 0], parent);
    this.m.userData.char = true; this.m.castShadow = false; this.m.visible = false; this.t.generateMipmaps = true;
  }
  set(opts: FrontOpts & { side?: boolean; stride?: number }, sole: V3, lit: Lit, creep = 0, clipY = -10, s = 1) {
    this.m.visible = true; this.m.position.set(sole[0], sole[1] + 475 * UM * s, sole[2]); this.m.scale.setScalar(s); this.clip.constant = -clipY;
    const k = JSON.stringify([opts, lit, creep]); if (k === this.key) return; this.key = k;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, 1800, 3000); g.setTransform(3, 0, 0, 3, 0, 0);
    CREEP.k = creep; if (opts.side) bodySide(new Pen(g), this.o, { seed: 4, phase: opts.phase, expr: opts.expr, mode: opts.mode === "march" ? "march" : "stand", stride: opts.stride, blink: 0 }); else bodyFront(new Pen(g), this.o, { seed: 4, ...opts });
    const bg = back.getContext("2d")!; bg.clearRect(0, 0, 1800, 3000); bg.drawImage(this.c, 0, 0);
    g.globalCompositeOperation = lit === "sil" ? "source-atop" : "multiply"; // multiply keeps the ink dark
    const fill = (f: string | CanvasGradient) => { g.fillStyle = f; g.fillRect(0, 0, 600, 1000); };
    if (lit === "phone") { // glow from the phone at chest height, night blue above
      const q = g.createRadialGradient(330, 470, 60, 330, 440, 430); q.addColorStop(0, "#e4f3ff"); q.addColorStop(0.45, "#b9cdfb"); q.addColorStop(1, "#6a78cc"); fill(q);
    } else if (lit === "cool") { const q = g.createLinearGradient(140, 0, 520, 200); q.addColorStop(0, "#eef3ff"); q.addColorStop(1, "#a9b6ee"); fill(q); }
    else if (lit === "feed") { const q = g.createLinearGradient(0, 150, 0, 900); q.addColorStop(0, "#f6f2f6"); q.addColorStop(1, "#b9b6e2"); fill(q); }
    else if (lit === "mystery") { // face lost in the dark, only eye-shine; the jacket keeps a hint of red
      fill("#574a72"); g.globalCompositeOperation = "source-atop"; const q = g.createLinearGradient(0, 380, 0, 560); q.addColorStop(0, "rgba(8,6,20,1)"); q.addColorStop(1, "rgba(8,6,20,.35)"); fill(q);
    } else { fill("rgba(9,7,24,1)"); }
    if (lit !== "sil") { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-in"; g.drawImage(back, 0, 0); }
    if (lit === "mystery") { const a = ((opts.headTilt ?? 0) * Math.PI) / 180, bob = 0.015 * 777 * Math.cos(4 * Math.PI * (opts.phase ?? 0)) * (opts.mode === "stroll" ? 1 : 0); g.globalCompositeOperation = "source-over"; g.setTransform(3, 0, 0, 3, 0, 0); g.shadowColor = "#dff3ff"; g.shadowBlur = 45; g.fillStyle = "#ffffff"; for (const x of [-31, 31]) { const ex = 300 + x * Math.cos(a) + 111 * Math.sin(a), ey = 420 + bob + x * Math.sin(a) - 111 * Math.cos(a); g.beginPath(); g.arc(ex, ey, 11, 0, 7); g.fill(); g.fill(); }
      if (creep > 0) { g.save(); g.translate(300, 420 + bob); g.rotate(a); const W = 60 * (0.55 + 0.45 * creep), N = 9, up = (q: number) => -72 - 24 * q * q * creep, lo = (q: number) => up(q) + 36 * creep * (1 - q * q) + 1; g.shadowBlur = 26; g.fillStyle = "#ffffff";
        for (let i = 0; i < N; i++) { const q0 = -1 + (2 * i) / N, q1 = q0 + 2 / N, m = (q0 + q1) / 2, h = lo(m) - up(m); g.beginPath(); g.moveTo(q0 * W + 0.7, up(q0)); g.lineTo(q1 * W - 0.7, up(q1)); g.lineTo(m * W, up(m) + h * 0.74); g.closePath(); g.fill();
          if (i < N - 1) { const c = q1, hh = lo(c) - up(c); g.beginPath(); g.moveTo(m * W + 1.2, lo(m)); g.lineTo((m + 2 / N) * W - 1.2, lo(m + 2 / N)); g.lineTo(c * W, lo(c) - hh * 0.62); g.closePath(); g.fill(); } } g.restore(); }
      g.shadowBlur = 0; }
    this.t.needsUpdate = true;
  }
}
const back = canvas2(1800, 3000);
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
const F = "'DejaVu Sans', sans-serif";
type Msg = { t: number; me: boolean; s: string[] };
const MSGS: Msg[] = [{ t: 22.35, me: true, s: ["Is someone in", "the house?"] }, { t: 25.15, me: false, s: ["Yes."] }, { t: 25.8, me: false, s: ["Don't make", "a sound."] }, { t: 30.85, me: false, s: ["It's outside", "your door."] }, { t: 32.0, me: false, s: ["Hide under", "the bed."] }, { t: 33.0, me: false, s: ["NOW."] }];
const statusBar = (g: CanvasRenderingContext2D, col: string) => {
  g.fillStyle = col; g.font = `bold 40px ${F}`; g.textAlign = "left"; g.fillText("2:47", 60, 74); for (let i = 0; i < 4; i++) g.fillRect(690 + i * 16, 70 - i * 8, 11, 8 + i * 8); g.lineWidth = 4; g.strokeStyle = col; rr(g, 772, 44, 62, 30, 8); g.stroke(); g.fillRect(778, 50, 20, 18);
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

// ================================================================ STORY
const out = canvas2(W, H), og = out.getContext("2d")!; og.scale(K, K);
const show = (g: THREE.Group) => { for (const q of [bed, porch, fd, st]) q.visible = q === g; ph.visible = false; heroC.m.visible = dblP.m.visible = dblS.m.visible = false; fling.visible = footB.visible = footP.visible = false; bed.position.set(0, 0, 0); bedEyes.forEach((e) => (e.visible = false)); silEyes.forEach((e) => (e.visible = false)); zs.forEach((z) => (z.visible = false)); };
const blink = (T: number) => { const c = (T * 0.55 + 0.3) % 1; return c < 0.05 ? 1 : c < 0.075 ? 0.5 : 0; };
const sOp = (o: number) => { (dblS.m.material as THREE.MeshBasicMaterial).opacity = o; };
/** bedroom defaults; hero sits against the headboard */
const room = (T: number, o: { expr?: Expr; look?: number; facing?: -1 | 0 | 1; prop?: "phone" | null; phone?: number; feet?: number; slit?: number; open?: number; turn?: number; under?: number; hero?: boolean; lit?: Lit; tilt?: number; ht?: number; hands?: "cheeks" | "blanket"; raise?: number; shake?: number; pop?: number; at?: V3; clip?: number; dx?: number; blink?: number; fall?: boolean; walk?: { phase: number; dir: number } }) => {
  show(bed); const br = Math.round(Math.sin(T * 3.1) * 3) / 1000;
  if (o.hero !== false) {
    const a = o.at ?? ([-0.75, -0.17, 0.5] as V3), sx = (o.shake ?? 0) * 0.006 * (Math.floor(T * 30) % 2 ? 1 : -1), pq = o.pop === undefined || T < o.pop ? 0 : Math.exp(-(T - o.pop) * 9) * Math.cos((T - o.pop) * 26) * 0.09;
    heroC.set({ mode: o.walk ? "march" : o.fall ? "fall" : "stand", side: !!o.walk, phase: o.walk ? Math.round(o.walk.phase * 60) / 60 : 0, stride: 0.42, expr: o.expr ?? "nervous", look: o.look ?? 0, facing: o.facing ?? 0, prop: o.prop === undefined ? "phone" : o.prop, blink: o.blink ?? blink(T), tilt: Math.round((o.tilt ?? 0) * 5) / 5, headTilt: Math.round((o.ht ?? 0) * 5) / 5, hands: o.hands, raise: Math.round((o.raise ?? 0) * 50) / 50 }, [a[0] + sx + (o.dx ?? 0), a[1] + br, a[2]], o.lit ?? "phone", 0, o.clip ?? 0.55);
    heroC.m.scale.set((1 - pq * 0.6) * (o.walk ? o.walk.dir : 1), 1 + pq, 1); heroC.m.position.y += pq * 1.0;
    footB.visible = !!o.at; if (o.at) footB.position.set(a[0], 0.032, a[2] + 0.03);
  }
  phoneL.intensity = o.phone ?? 1.6; drawSlit(o.feet ?? 0, o.slit ?? 0); doorL.intensity = (o.slit ?? 0) * 1.6;
  bdoor.pivot.rotation.y = (o.open ?? 0); bdoor.handle.rotation.z = (o.turn ?? 0);
  (under.material as THREE.MeshBasicMaterial).opacity = o.under ?? 0; under.visible = underPhone.visible = (o.under ?? 0) > 0.01;
};
const phoneUp = (T: number, a: number, b: number): Look => {
  ph.visible = true; heroC.m.visible = false; const k = (T - a) / (b - a); ph.rotation.set(-0.05, lerp(0.2, 0.06, k), lerp(-0.05, -0.02, k)); ph.getObjectByName("thumb")!.position.y = -0.48 + 0.012 * Math.sin(T * 9) * (T > 20.4 && T < 22.4 ? 1 : 0.15);
  return { pos: [0.35, 1.12, 2.9 + lerp(1.42, 1.24, k)], look: [0.35, 1.1, 2.9], fov: 48, dof: 1, focus: 1.3 };
};
/** doorbell feed scenes */
const feed = (T: number, o: { lit?: Lit; hide?: boolean;  z: number; phase?: number; expr?: Expr; look?: number; facing?: -1 | 0 | 1; creep?: number; walk?: boolean; ht?: number; x?: number; blink?: number }): Look => {
  show(porch); dblP.set({ mode: o.walk ? "stroll" : "stand", phase: o.phase ?? 0, expr: o.expr ?? "neutral", look: o.look ?? 0, facing: o.facing ?? 0, headTilt: o.ht ?? 0, blink: o.blink ?? 0 }, [o.x ?? 0, o.z > 1.95 ? -0.15 : 0, o.z], o.lit ?? "feed", o.creep ?? 0); if (o.hide) dblP.m.visible = false; porchL.intensity = o.lit === "mystery" ? 0.25 : 5; footP.visible = true; footP.position.set(o.x ?? 0, o.z > 1.95 ? -0.135 : 0.012, o.z);
  return { pos: [-40, 1.42, 0.06], look: [-40, 1.3, 3], fov: 84, feed: 1, vig: 1.1 };
};
const feedHud = (T: number, sec: number) => {
  const g = og; g.save(); g.shadowColor = "rgba(0,0,0,.7)"; g.shadowBlur = 8; g.fillStyle = "#fff"; g.textAlign = "left"; g.font = `bold 44px ${F}`; g.fillText("FRONT DOOR", 80, 250); g.font = `40px ${F}`; g.fillText(`02:36:${String(Math.floor(sec)).padStart(2, "0")} AM`, 80, 306);
  if (Math.floor(T * 2) % 2 === 0) { g.fillStyle = "#ff3b30"; g.beginPath(); g.arc(860, 234, 17, 0, 7); g.fill(); } g.fillStyle = "#fff"; g.font = `bold 44px ${F}`; g.fillText("REC", 892, 250);
  g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 6; for (const [x, y, a, b] of [[60, 170, 1, 1], [1020, 170, -1, 1], [60, 1620, 1, -1], [1020, 1620, -1, -1]]) { g.beginPath(); g.moveTo(x + a * 80, y); g.lineTo(x, y); g.lineTo(x, y + b * 80); g.stroke(); } g.restore();
};
/** big A / B choice card */
const card = (l: string, txt: string[], x: number, y: number, t: number, s: number, col: string, puls = 0) => {
  if (t < 0) return; const g = og, k = t < 0.2 ? 0.4 + 0.75 * sm(0, 0.2, t) : lerp(1.15, 1, sm(0.2, 0.34, t)); g.save(); g.translate(x, y); g.rotate(-0.03); g.scale(k * s * (1 + puls), k * s * (1 + puls)); g.lineJoin = "round"; g.textAlign = "center";
  g.fillStyle = "rgba(8,6,20,.45)"; rr(g, -218, -218, 456, 456, 90); g.fill(); g.fillStyle = col; rr(g, -225, -230, 450, 450, 90); g.fill(); g.lineWidth = 20; g.strokeStyle = INK; g.stroke(); g.lineWidth = 9; g.strokeStyle = "rgba(255,255,255,.85)"; rr(g, -202, -207, 404, 404, 72); g.stroke();
  g.font = `900 330px ${F}`; g.lineWidth = 34; g.strokeStyle = INK; g.strokeText(l, 0, 112); g.fillStyle = "#fff"; g.fillText(l, 0, 112);
  g.font = `900 92px ${F}`; g.lineWidth = 26; txt.forEach((q, i) => { g.strokeText(q, 0, 330 + i * 104); g.fillText(q, 0, 330 + i * 104); }); g.restore();
};
/** the loop: a new doorbell alert slides in, and the video restarts on the footage */
const alertBar = (t: number) => { const g = og, y = lerp(-260, 1075, 1 - Math.pow(1 - clamp(t / 0.22), 3)); g.save(); g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 30; g.fillStyle = "#f4f6ff"; rr(g, 70, y, 940, 210, 54); g.fill(); g.shadowBlur = 0; g.fillStyle = "#1c2b66"; rr(g, 105, y + 35, 140, 140, 36); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(175, y + 105, 42, 0, 7); g.fill(); g.fillStyle = "#ff3b30"; g.beginPath(); g.arc(175, y + 105, 20, 0, 7); g.fill(); g.textAlign = "left"; g.fillStyle = "#12162a"; g.font = `bold 52px ${F}`; g.fillText("Front door", 285, y + 92); g.font = `44px ${F}`; g.fillText("Someone is walking in", 285, y + 156); g.restore(); };
const STEPS = [30.0, 30.22, 30.44, 30.66, 30.95, 31.25], KNOCK = [44.3, 44.62, 44.94];
const CREAK = [28.75, 29.17, 29.59], LIGHT_ON = 19.2;
const CA = "#c9342f", CB = "#2f73d8";

const AN = TM.anchors as number[][]; let rt = 0;
const realOf = (T: number) => { for (let i = 1; i < AN.length; i++) if (AN[i][1] >= T) { const [a, b] = [AN[i - 1], AN[i]]; return a[0] + ((b[0] - a[0]) * (T - a[1])) / (b[1] - a[1]); } return TM.dur; };
const SUB = TM.words.filter((w) => w.l === TM.lines.length - 1)[4].t - 0.05; const avatar = new Image();
/** like + subscribe, tapped by a finger while the last line is still being spoken */
const subBar = (t: number) => {
  if (t < 0) return; const g = og, L1 = 0.5, S1 = 1.02, k = clamp(t / 0.24), y = lerp(420, 0, 1 - (1 - k) ** 3) - 16 * Math.sin(k * Math.PI), pr = (a: number) => (t > a - 0.07 && t < a + 0.2 ? (t < a ? 1 - 0.14 * ((t - a + 0.07) / 0.07) : 0.86 + 0.19 * Math.sin(clamp((t - a) / 0.2) * Math.PI * 0.75)) : 1), liked = t >= L1, subbed = t >= S1;
  g.save(); g.globalAlpha = clamp(t / 0.1); g.translate(0, 1130 + y); g.lineJoin = "round";
  g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 34; g.fillStyle = "#ffffff"; rr(g, 40, -112, 1000, 224, 112); g.fill(); g.shadowBlur = 0; g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.save(); g.beginPath(); g.arc(152, 0, 86, 0, 7); g.clip(); g.drawImage(avatar, 66, -86, 172, 172); g.restore(); g.lineWidth = 9; g.beginPath(); g.arc(152, 0, 86, 0, 7); g.stroke();
  g.save(); g.translate(545, 0); const p = pr(S1); g.scale(p, p); g.fillStyle = subbed ? "#2b2f45" : "#ff1f2d"; rr(g, -283, -72, 566, 144, 72); g.fill(); g.lineWidth = 9; g.stroke(); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = subbed ? "72px Cap" : "56px Cap"; g.fillText(subbed ? "SUBSCRIBED!" : "SUBSCRIBE FOR PART 2", 0, subbed ? 25 : 20); g.restore();
  g.save(); g.translate(932, 0); const q = pr(L1); g.scale(q, q); g.fillStyle = liked ? "#2f73d8" : "#dfe4f2"; g.beginPath(); g.arc(0, 0, 78, 0, 7); g.fill(); g.lineWidth = 9; g.stroke(); g.rotate(liked ? -0.22 * Math.exp(-(t - L1) * 7) * Math.cos((t - L1) * 24) : 0); g.fillStyle = liked ? "#fff" : "#2b2f45"; rr(g, -46, -8, 22, 48, 6); g.fill(); g.beginPath(); g.moveTo(-17, -6); g.lineTo(4, -48); g.quadraticCurveTo(22, -50, 19, -28); g.lineTo(15, -11); g.lineTo(38, -11); g.quadraticCurveTo(50, -9, 47, 5); g.lineTo(38, 32); g.quadraticCurveTo(35, 41, 25, 41); g.lineTo(-17, 41); g.closePath(); g.fill(); g.restore();
  for (const [a, x, c] of [[L1, 932, "#2f73d8"], [S1, 545, "#ffd83d"]] as [number, number, string][]) { const e = (t - a) / 0.34; if (e > 0 && e < 1) { g.strokeStyle = c; g.lineWidth = 13 * (1 - e); g.lineCap = "round"; const rx = x === 545 ? 300 : 90, ry = 90; for (let i = 0; i < 12; i++) { const A = (i / 12) * 6.283, d = 1 + 0.42 * e; g.beginPath(); g.moveTo(x + rx * d * Math.cos(A), ry * d * Math.sin(A)); g.lineTo(x + rx * (d + 0.12) * Math.cos(A), ry * (d + 0.22) * Math.sin(A)); g.stroke(); } } }
  const m = sm(L1 + 0.14, S1 - 0.08, t), fx = lerp(lerp(1010, 938, sm(0.15, L1 - 0.06, t)), 640, m) + 150 * sm(S1 + 0.25, S1 + 0.6, t), dn = Math.max(...[L1, S1].map((a) => Math.exp(-(((t - a) / 0.07) ** 2)))), fy = lerp(lerp(260, 44, sm(0.15, L1 - 0.06, t)), 52, m) - 14 * dn + 330 * sm(S1 + 0.25, S1 + 0.6, t);
  g.translate(fx, fy); g.rotate(-0.25); g.scale(0.74 - 0.06 * dn, 0.74 - 0.06 * dn); g.strokeStyle = INK; g.lineCap = "round"; g.lineWidth = 62; g.beginPath(); g.moveTo(0, 26); g.lineTo(0, 120); g.stroke(); g.lineWidth = 20; g.fillStyle = "#fff"; rr(g, -48, 92, 116, 112, 44); g.stroke(); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 42; g.beginPath(); g.moveTo(0, 26); g.lineTo(0, 130); g.stroke(); g.restore();
};
const motion = (t: number) => { const g = og, on = Math.floor(t * 5) % 2 === 0; g.save(); g.font = "74px Cap"; g.textAlign = "center"; g.fillStyle = on ? "#ff2d2d" : "#a3161f"; g.strokeStyle = INK; g.lineWidth = 12; rr(g, 180, 372, 720, 116, 30); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.fillText("MOTION DETECTED", 540, 458); g.restore(); };
const render = (T: number) => {
  let L: Look, hud: null | (() => void) = null;
  const P = (a: number, b: number) => clamp((T - a) / (b - a));
const face = 4.1;
  if (T < face) { // HOOK: teeth on frame one, three hits closer, then the light: it is YOU
    const t = rt, F0 = realOf(face), n = Math.min(3, Math.floor((t / F0) * 4)), ta = (n * F0) / 4, s1 = t - ta, z = [1.2, 1.06, 0.93, 0.8][n] - 0.22 * s1;
    L = feed(T, { z, expr: "creepy", creep: 1, ht: [10, -14, 12, -6][n] + (n === 3 ? 4 * Math.sin(t * 60) : 0), x: [0, -0.06, 0.06, 0][n], lit: "mystery" }); L.pos = [-40, 1.38, 0.04]; L.look = [-40, 1.33, 3]; L.fov = 80; L.roll = [0, -4, 4, 0][n]; L.glitch = Math.max(n ? 1 - s1 / 0.12 : 0, t > F0 - 0.05 ? 1 : 0); L.expo = 1.15 + 0.5 * Math.exp(-s1 * 12);
    hud = () => { feedHud(t, 4 + t); motion(t); };
  } else if (T < 5.2) { // the porch light snaps on
    const k = P(face, 5.2), q = rt - realOf(face), z = Math.exp(-q * 11); porch.getObjectByName("cone")!.visible = true; L = feed(T, { z: 0.84, expr: "creepy", creep: Math.round(lerp(0.05, 1, sm(0.28, 0.5, q)) * 40) / 40, ht: Math.round(50 * k) / 5, lit: "feed" }); L.pos = [-40, 1.38, 0.2 + 0.09 * k - 0.2 * z]; L.look = [-40, 1.36, 3]; L.fov = 74; L.expo = 1 + 1.6 * z; L.roll = 3 * z * (Math.floor(rt * 30) % 2 ? 1 : -1); L.glitch = T > 5.08 ? 1 : 0; hud = () => { feedHud(rt, 4 + rt); motion(rt); }; }
  else if (T < 7.5) { const k = P(5.2, 7.5); room(T, { expr: T < 5.7 ? "neutral" : T < 6.6 ? "dread" : "shock", pop: T < 6.6 ? 5.7 : 6.6, ht: T < 5.7 ? 0 : 5 * Math.sin((T - 5.7) * 5) * Math.exp(-(T - 5.7)), look: T > 6.6 ? 0 : 2, shake: T > 6.6 ? 0.7 : 0 }); L = { pos: L3([0.15, 1.5, 4.2], [-0.5, 1.36, 2.35], sm(0, 1, k)), look: L3([-0.3, 1.12, 0.4], [-0.74, 1.24, 0.4], sm(0, 1, k)), fov: 50 }; }
  else if (T < 8.72) { const s = T - 7.5; const F0 = feed(T, { z: 4.2 - 1.27 * s, phase: s * 0.95, walk: true, ht: 10, lit: "mystery" }); draw3D(F0, T); feedCopy.getContext("2d")!.drawImage(renderer.domElement, 0, 0, 540, 960); room(T, { hero: false }); drawClip(T); L = phoneUp(T, 7.5, 8.72); }
  else if (T < 9.62) { const k = P(8.72, 9.62); room(T, { hero: false, phone: 0.8 }); L = { pos: L3([1.1, 1.0, 2.35], [1.2, 0.95, 2.1], k), look: [1.74, 0.76, 0.65], fov: 40, dof: 0.6, focus: 1.6, expo: 1.15 }; }
  else if (T < 10.65) { const k = P(9.62, 10.65), z = Math.exp(-(T - 9.62) * 9); room(T, { expr: "shock", prop: null, hands: "cheeks", pop: 9.62, shake: 1 }); L = { pos: [-0.75, 1.26, lerp(1.95, 1.75, k) + 0.5 * z], look: [-0.75, 1.24, 0.5], fov: 42, roll: -4 + 3 * k, dof: 0.8, focus: 1.3 }; }
  else if (T < 12.7) { // key
    show(fd); const k = P(10.65, 12.7), ins = sm(10.75, 11.2, T), tn = sm(11.45, 11.85, T); const zz = 0.05 + 0.1 * (1 - ins); key.position.z = zz; key.rotation.z = -tn * 1.4; hand.position.set(0.352 + 0.0 * ins, 0.852, zz + 0.115); fdoor.pivot.rotation.y = 0.75 * sm(11.98, 12.8, T);
    if (T > 12.05) { key.visible = hand.visible = T < 12.05; } else key.visible = hand.visible = true;
    L = { pos: L3([-60.12, 1.12, 1.0], [-59.98, 1.05, 0.82], k), look: [-59.62, 0.92, 0.04], fov: 44, roll: -3, dof: 0.5, focus: 0.9 };
  } else if (T < 15.65) { // looks up and smiles
    const up = sm(13.05, 13.45, T), c = sm(14.45, 15.0, T), k = P(12.7, 15.65); L = feed(T, { z: 0.92, x: 0.02, expr: T < 13.05 ? "neutral" : "creepy", ht: lerp(16, 0, up) + 9 * sm(14.45, 15.3, T), look: lerp(2.5, 0, up), facing: up < 0.5 ? 1 : 0, creep: Math.max(0.02, c), blink: T < 13.05 ? 0.5 : 0 }); L.pos = [-40, 1.38, lerp(0.02, 0.1, k) + 0.12 * sm(14.45, 14.75, T)]; L.look = [-40, 1.36, 3]; L.fov = 76; L.glitch = T > 15.36 && T < 15.5 ? 1 : T < 12.8 ? 0.6 : 0; if (T > 15.45) { dblP.m.visible = footP.visible = false; } hud = () => feedHud(T, 12 + (T - 12.7)); }
  else if (T < 17.95) { const k = P(15.65, 17.95); room(T, { expr: T < 17.45 ? "dread" : "shock", look: T < 17.0 ? -3 : T < 17.45 ? 3 : 0, pop: 17.45, ht: T < 17.0 ? -6 : 4, shake: T > 17.45 ? 1 : 0.3 }); const g = sm(16.55, 17.35, T); L = { pos: L3(L3([-1.8, 0.66, 0.98], [-1.8, 0.64, 0.86], P(15.65, 16.6)), [-0.85, 1.28, 1.95], g), look: L3([-1.8, 0.585, 0.42], [-0.75, 1.24, 0.5], g), fov: lerp(46, 42, g), dof: 0.3, focus: lerp(0.5, 1.45, g) }; }
  else if (T < 20.2) { // the light downstairs
    show(st); const on = T > LIGHT_ON ? (T < LIGHT_ON + 0.08 || T > LIGHT_ON + 0.15 ? 1 : 0.2) : 0; down.intensity = 26 * on; lampM.color.set("#ffd080").multiplyScalar(0.12 + 1.6 * on); const k = P(17.95, 20.2); L = { pos: L3([40, 1.75, 1.5], [40, 1.6, 0.95], sm(0, 1, k)), look: [40, -1.0, -4], fov: 62, vig: 1 }; if (T > LIGHT_ON) { dblS.set({ mode: "stand", headTilt: Math.round(18 * sm(19.62, 19.8, T)) }, [-0.12, -2.34, -6.4], "sil", 0, -10, 1.3); sOp(0.93); L.fov = 62 - 13 * sm(19.4, 20.1, T); L.look = [40, lerp(-1.0, -1.15, sm(19.4, 20.1, T)), -4.6]; } }
  else if (T < 21.75 || (T > 22.85 && T < 23.7)) { const w = T > 22.85, k = w ? P(22.85, 23.7) : P(20.2, 21.75), ty = w ? 0 : Math.sin(T * 26); // typing; when it is sent, a phone lights up UNDER the bed
    room(T, { expr: w ? "dread" : "nervous", look: w ? 0 : 1.5, ht: w ? 0 : 5 + ty * 0.8, slit: 0.8, under: w ? 0.95 * sm(23.0, 23.04, T) * (T > 23.2 && T < 23.27 ? 0.3 : 1) : 0, phone: 1.6 + 0.3 * ty, dx: 0.002 * ty, pop: w ? 23.0 : 20.2, facing: 0 });
    L = { pos: L3([-0.62, 0.8, 4.95], [-0.72, 0.42, 4.55], w ? 0.7 + 0.5 * k : 0.7 * k), look: [-0.75, 0.5, 0.8], fov: 48, expo: 1.05 }; }
  else if (T < 22.85) { room(T, { hero: false }); drawChat(T, false); L = phoneUp(T, 21.0, 22.85); }
  else if (T < 24.95) { const k = P(23.7, 24.95), q = sm(24.1, 24.5, T); room(T, { expr: "dread", slit: 0.8, look: T < 24.1 ? 0 : 3, facing: T < 24.1 ? 0 : 1, ht: 6 * q, prop: null, hands: "blanket", raise: 0.15 + 0.6 * q, shake: 0.8, pop: 24.1 }); L = { pos: L3([-0.45, 1.35, 2.6], [-0.6, 1.3, 2.25], k), look: [-0.74, 1.2, 0.5], fov: 44, dof: 0.6, focus: 1.9 }; }
  else if (T < 27.25) { room(T, { hero: false, slit: 0.8 }); drawChat(T, T < 25.15 || (T > 25.4 && T < 25.8)); L = phoneUp(T, 24.95, 27.25); }
  else if (T < 29.88) { // something climbs the stairs, three creaks
    show(st); down.intensity = 26; lampM.color.set("#ffd080").multiplyScalar(1.7); const n = CREAK.reduce((a, c) => a + sm(c - 0.16, c + 0.03, T), 0), s = 8.6 - n * 1.5; const y = -0.18 * s, z = -0.27 * s + 0.13;
    dblS.set({ mode: "stroll", phase: Math.round(n * 25) / 50, expr: "neutral", tilt: Math.round(20 * Math.sin(n * Math.PI)) / 20 * 2.5 }, [0, y, z], "sil"); sOp(1); if (T < 27.9) dblS.m.visible = false; else if (T < 28.4) dblS.m.position.y -= 0.9 * (1 - sm(27.9, 28.4, T));
    if (T > 29.6) silEyes.forEach((e, i) => { e.visible = true; e.position.set((i ? 1 : -1) * 0.068, y + 1.47, z + 0.03); });
    const k = P(27.25, 29.88), last = CREAK.reduce((a, c) => (T >= c && T < c + 0.23 ? Math.max(a, 1 - (T - c) / 0.23) : a), 0), sh = last * 0.018 * (Math.floor(T * 30) % 2 ? 1 : -1); L = { pos: [40, lerp(1.6, 1.5, k) + sh, lerp(1.15, 0.85, k)], look: [40, -0.75 + sh, -4], fov: 58, roll: 3 * k, vig: 1.1 }; }
  else if (T < 32.0) { const k = P(29.88, 32.0), f = 1, st1 = (i: number) => sm(STEPS[i] - 0.13, STEPS[i], T); footX = [-420 + 270 * st1(0) + 270 * st1(2) + 265 * st1(4), -260 + 270 * st1(1) + 270 * st1(3) + 265 * st1(5)]; room(T, { hero: false, slit: 1, feet: f, phone: 0.5 }); L = { pos: L3([0.75, 0.85, 3.0], [0.9, 0.4, 1.75], sm(0, 1, k)), look: L3([0.92, 0.36, 0], [0.92, 0.1, 0], sm(0, 0.7, k)), fov: 50, dof: 0 }; footX = null; }
  else if (T < 33.6) { const k = P(32.0, 33.6); room(T, { hero: false, phone: 0.7, slit: 1, feet: 1, under: 0.75 * sm(32.95, 33.05, T) }); L = { pos: L3([-0.35, 0.42, 4.2], [-0.6, 0.27, 3.35], k), look: [-0.75, 0.32, 1], fov: 46 }; }
  else if (T < 36.95) { // snoring through the wall
    const k = P(33.6, 36.95); { const q = sm(34.0, 34.7, T); room(T, { expr: T < 34.35 ? "nervous" : T < 36.2 ? "dread" : "shock", pop: T < 36.2 ? 34.35 : 36.2, facing: -1, look: -3, slit: 0.8, feet: 1, tilt: -9 * q, ht: -9 * q, prop: null, hands: "blanket", raise: 0.1 + 0.25 * q, shake: 0.4 }); } zs.forEach((z, i) => { const q = (T * 0.55 + i * 0.25) % 1; z.visible = T > 34.0; z.position.set(-2.0 + q * 0.75, 1.35 + q * 0.75 + 0.05 * Math.sin(T * 4 + i), 1.35 - q * 0.2); z.scale.setScalar(0.5 + q * 0.9); (z.material as THREE.MeshBasicMaterial).opacity = Math.min(1, q * 6) * (1 - sm(0.7, 1, q)); z.rotation.set(0, 0.35, 0.2 * Math.sin(T * 3 + i)); });
    L = { pos: L3([-0.1, 1.4, 3.4], [-0.7, 1.42, 3.0], sm(0, 1, k)), look: L3([-1.05, 1.38, 0.6], [-1.27, 1.45, 0.7], sm(0, 1, k)), fov: 60 }; }
  else if (T < 38.0) { room(T, { hero: false, slit: 0.8 }); drawChat(T, true); L = phoneUp(T, 36.95, 38.0); }
  else if (T < 39.15) { const k = P(38.0, 39.15), z = Math.exp(-(T - 38.0) * 10); room(T, { expr: "shock", slit: 0.8, feet: 1, prop: null, hands: "cheeks", pop: 38.0, shake: 1.3 }); L = { pos: [-0.75, 1.27, lerp(1.8, 1.5, k) + 0.7 * z], look: [-0.75, 1.25, 0.5], fov: 42, roll: 6 * k, dof: 0.8, focus: 1.2, expo: 1 + 0.7 * z }; }
  else if (T > 40.98 && T < 41.3) { const k = P(40.98, 41.3), kk = Math.min(1, k * 1.08), y = Math.sin(kk * Math.PI) * 0.62; // throws the blanket off and leaps
    room(T, { expr: "shock", prop: null, slit: 1, feet: 1, turn: 0.62, lit: "cool", blink: 0, at: [lerp(-0.75, 0.12, kk), lerp(0.32, 0.03, kk) + y, lerp(0.6, 1.8, kk)], clip: -5, tilt: lerp(-16, 10, kk), fall: kk < 0.94 }); fling.visible = true; fling.position.set(-0.8 - 0.35 * k, 0.95 + 1.1 * k - 0.7 * k * k, 1.2 + 0.6 * k); fling.rotation.set(0, 0, 1.6 * k); fling.scale.set(1, 1 - 0.3 * k, 1);
    L = { pos: [-0.05, 1.3, lerp(5.0, 4.7, k)], look: [-0.15, 1.15, 0.4], fov: 54, roll: lerp(-5, 3, k), expo: 1.08 }; }
  else if (T > 40.55 && T < 41.3) { const k = P(40.55, 40.98); room(T, { expr: "dread", facing: 1, look: 3, slit: 1, feet: 1, turn: 0.62, prop: null, hands: "blanket", raise: 0.78 + 0.12 * k, shake: 1.6, pop: 40.55, blink: 0 }); L = { pos: L3([-0.7, 1.3, 1.95], [-0.72, 1.3, 1.75], k), look: [-0.74, 1.22, 0.5], fov: 44, roll: -4, dof: 0.7, focus: 1.35 }; }
  else if (T < 41.3) { const k = P(39.15, 41.3), tn = sm(39.7, 40.6, T); room(T, { hero: false, slit: 1, feet: 1, turn: 0.62 * tn + 0.02 * Math.sin(T * 40) * (tn > 0 && tn < 1 ? 1 : 0) }); L = { pos: L3([0.95, 1.12, 0.95], [1.08, 1.05, 0.62], k), look: [1.2, 0.97, 0.03], fov: 46, roll: 4, dof: 0.4, focus: 0.7, expo: 1.2 }; }
  else if (T < 43.4) { const k = P(41.3, 43.4); room(T, { hero: false, phone: 0.8, slit: 1, feet: 1 }); L = { pos: L3([-0.55, 0.36, 4.3], [-0.7, 0.28, 3.6], k), look: [-0.75, 0.68, 1], fov: 52, expo: 1.1 }; const ey = T > 42.35 ? (T > 42.85 && T < 42.95 ? 0.08 : sm(42.35, 42.5, T)) : 0; bedEyes.forEach((e, i) => { e.visible = ey > 0; e.position.set(-0.75 + (i ? 0.065 : -0.065), 0.165, 1.5); e.scale.y = Math.max(0.05, ey); }); hud = () => card("A", ["HIDE UNDER", "THE BED"], 540, 470, T - 41.55, 1, CA); }
  else if (T < 45.9) { const k = P(43.4, 45.9); const kn = KNOCK.reduce((a, c) => (T >= c && T < c + 0.22 ? 1 - (T - c) / 0.22 : a), 0), js = (Math.floor(T * 30) % 2 ? 1 : -1) * kn; room(T, { hero: false, phone: 0.8, slit: 1 - 0.35 * kn, feet: 1, turn: 0.62, open: -0.035 * kn }); L = { roll: js * 0.9, pos: L3([0.7, 1.35 + js * 0.012, 3.7], [0.88, 1.28 + js * 0.012, 2.75], k), look: [0.92, 1.32, 0], fov: 52, expo: 1.1 }; hud = () => card("B", ["OPEN THE", "DOOR + RUN"], 540, 470, T - 43.65, 1, CB); }
  else { // out of bed, trapped between both choices
    const k = P(45.9, 49.5), op = 0.62 * sm(48.7, 49.75, T), g1 = sm(46.0, 46.75, T), g2 = sm(47.1, 48.1, T), bk = sm(48.8, 49.35, T), x = 0.12 - 0.3 * g1 + 0.56 * g2 - 0.42 * bk, w1 = g1 > 0.02 && g1 < 0.98, w2 = g2 > 0.02 && g2 < 0.98, dist = w1 ? 0.3 * g1 : 0.56 * g2, sc = T > 48.7;
    room(T, { expr: sc ? "shock" : "dread", look: sc ? 3 : g2 > 0.5 ? 3 : -3, facing: sc || g2 > 0.5 ? 1 : -1, ht: sc ? 8 : g2 > 0.5 ? 6 : -8, tilt: -11 * Math.sin(bk * Math.PI) - 4 * bk, slit: 1, feet: T < 48.3 ? 1 : 0, turn: 0.62, open: op, under: 0.35, at: [x, 0.03 + 0.05 * Math.sin(bk * Math.PI), 1.75], clip: -5, prop: null, hands: sc ? "cheeks" : undefined, shake: 1, pop: sc ? 48.7 : 45.9, lit: "cool", blink: 0, walk: w1 || w2 ? { phase: dist / 0.69, dir: w1 ? -1 : 1 } : undefined });
    L = { pos: L3([0.05, 1.45, 5.5], [0.12, 1.32, 4.9], k), look: [0.08, 1.3, 0], fov: 56 - 5 * sm(48.7, 49.0, T), expo: 1.08, roll: 3 * bk };
    const pu = 0.05 * Math.max(0, Math.sin((T - 45.9) * 7)); hud = () => { card("A", ["HIDE"], 270, 400, T - 46.3, 0.72, CA, pu); card("B", ["RUN"], 810, 400, T - 46.75, 0.72, CB, pu); subBar(rt - SUB); };
    if (T > 50.2) { L.glitch = 1; L.expo = 0.5; } }
  draw3D(L, T); og.drawImage(renderer.domElement, 0, 0, 1080, 1920); hud?.();
};
// ---------------------------------------------------------------- captions (real time) + clock warp
const A = TM.anchors as number[][];
const warp = (t: number) => { let i = 1; while (i < A.length - 1 && t > A[i][0]) i++; const [a, b] = [A[i - 1], A[i]]; return b[0] === a[0] ? b[1] : a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]); };
type Chunk = { a: number; b: number; ws: { w: string; t: number }[]; whisper: number };
const CH: Chunk[] = [];
{
  let cur: Chunk | null = null, len = 0, pl = -1;
  let raw = "";
  for (const w of TM.words) {
    const nw = w.w.length;
    if (!cur || w.l !== pl || cur.ws.length >= 3 || len + nw > 15 || /[.,:?!]$/.test(raw)) { cur = { a: w.t, b: 0, ws: [], whisper: (TM.lines as any)[w.l].whisper }; CH.push(cur); len = 0; }
    cur.ws.push({ w: w.w.replace(/[.,:]$/, "").toUpperCase(), t: w.t }); len += nw + 1; cur.b = TM.lines[w.l].b + 0.18; pl = w.l; raw = w.w;
  }
  CH.forEach((c, i) => { if (i + 1 < CH.length) c.b = Math.min(c.b, CH[i + 1].a); });
}
const HOT = /^(YOU|JACKET|FACE|KEY|SMILES|ELEVEN|LIGHT|YES|CREAK|OUTSIDE|DOOR|NOW|SNORING|TEXTING|TURN|A|B|ALIVE|BED|RUN|HIDE|SOMEONE)\??$/;
const captions = (t: number) => {
  const T = warp(t); if (T > 41.3 && T < 45.9) return; // the choice cards carry the words
  const c = CH.find((q) => t >= q.a && t < q.b); if (!c) return; const g = og, k = clamp((t - c.a) / 0.1), s = lerp(0.72, 1, 1 - (1 - k) ** 3); g.save(); g.font = "118px Cap"; g.textAlign = "left"; g.lineJoin = "round";
  const sp = 34, ws = c.ws.map((w) => g.measureText(w.w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1), fit = Math.min(1, 930 / tot); const j = c.whisper ? 3 * (Math.floor(t * 30) % 2 ? 1 : -1) : 0;
  g.translate(540 + j, t >= SUB ? 1445 : 1395); g.scale(s * fit, s * fit); let x = -tot / 2;
  c.ws.forEach((w, i) => { const on = t >= w.t - 0.03; g.globalAlpha = 1; g.lineWidth = 32; g.strokeStyle = "#0d0818"; g.strokeText(w.w, x, 6); g.strokeText(w.w, x, 0); g.fillStyle = c.whisper ? "#ff5547" : on && HOT.test(w.w) ? "#ffd83d" : "#ffffff"; g.fillText(w.w, x, 0); x += ws[i] + sp; }); g.restore();
};
(window as any).init = async () => { const f = new FontFace("Cap", `url(${fontUrl})`); await f.load(); (document as any).fonts.add(f); avatar.src = avatarUrl; await avatar.decode(); };
(window as any).renderFrame = (f: number, q = 0.95) => { const t = (f + 0.5) / FPS; rt = t; render(warp(t)); captions(t); return out.toDataURL("image/jpeg", q); };
(window as any).story = (T: number) => { for (let f = 0; f < TM.frames; f++) if (warp((f + 0.5) / FPS) >= T) return f; return TM.frames - 1; };
(window as any).ready = true;
