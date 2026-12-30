// "The Doorbell" part 1. Every frame is a pure function of its number: window.renderFrame(f) -> JPEG data URL.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import TM from "./timing16.json";
import TM1 from "./timing21.json";
import CC from "./cut20.json";
import avatarUrl from "./logo.png";
import ENV from "./env16.json";
import fontUrl from "./anton.ttf";
import { Pen, bodyFront, bodySide, RUN, CRAWL, FrontOpts, Outfit, CREEP, INK, Expr } from "./toon10";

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
let LOC = 0; // 1: dirt sticks to the object (doors), 0: to the room
const GRIME = `float hs(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ return .5*vn(p)+.27*vn(p*2.1+3.)+.15*vn(p*4.3+7.)+.08*vn(p*8.9+1.); }`;
const grimy = (m: THREE.MeshLambertMaterial) => { const loc = LOC; m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 wP; varying float wU;").replace("#include <begin_vertex>", `#include <begin_vertex>\nwP=${loc ? "position+vec3(3.7,1.0,.6)" : "(modelMatrix*vec4(position,1.)).xyz"}; wU=abs(normalize(mat3(modelMatrix)*normal).y);`);
  s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 wP; varying float wU;\n" + GRIME).replace("#include <map_fragment>", `#include <map_fragment>
  { float a=fb(wP*1.25), b=fb(wP*5.5+11.), up=1.-smoothstep(.3,.7,wU); float st=smoothstep(.50,.60,a)*.42+smoothstep(.60,.64,a)*.18; // painted-looking stains with a hard edge
    float dr=up*smoothstep(.56,.74,vn(vec3(wP.x*7.,wP.y*.55,wP.z*7.)))*(.35+.65*vn(vec3(wP.x*23.,wP.y*1.6,wP.z*23.)))*.5; // water running down
    float k=(1.-st)*(1.-dr)*(.80+.36*b); diffuseColor.rgb*=k*mix(vec3(.86,.90,.80),vec3(1.),clamp(k,0.,1.)); }`); }; m.customProgramCacheKey = () => "grime" + loc; return m; };
const mat = (color: string, map?: THREE.Texture) => grimy(map ? new THREE.MeshLambertMaterial({ map }) : new THREE.MeshLambertMaterial({ color }));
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
      g.strokeStyle = "rgba(8,5,14,.95)"; g.lineWidth = 9; g.strokeRect(i * h, -10, h, 1044); g.fillStyle = "rgba(8,5,14,.9)"; for (const y of [((i * 389) % 1024) - 16, ((i * 389) % 1024) + 16]) for (const x of [0.22, 0.78]) { g.beginPath(); g.arc(i * h + h * x, y, 5, 0, 7); g.fill(); } if (i % 3 === 1) { g.strokeStyle = "rgba(8,5,14,.55)"; g.lineWidth = 4; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(i * h + h * (0.25 + k * 0.14), 520 + k * 12); g.lineTo(i * h + h * (0.36 + k * 0.14), 760 + k * 20); g.stroke(); } }
      g.beginPath(); g.moveTo(i * h, (i * 389) % 1024); g.lineTo(i * h + h, (i * 389) % 1024); g.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t;
};
const WPC: Record<string, any> = {};
const wallpaper = (a: string, b: string, rep: [number, number]) => { // one 4.4 m sheet of old paper: stripes, stains, cracks, strips hanging off the wall
  const key = a + b, c = (WPC[key] ??= (() => { const c = canvas2(2048, 2048), g = c.getContext("2d")!; let sd = 7; const R = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    g.fillStyle = a; g.fillRect(0, 0, 2048, 2048); g.fillStyle = b; for (let i = 0; i < 16; i++) g.fillRect(i * 128, 0, 60, 2048);
    g.fillStyle = "rgba(255,255,255,.07)"; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { if (R() < 0.25) continue; g.save(); g.translate(i * 128 + 94, j * 128 + 40 + (i % 2) * 64); g.rotate(0.785); g.fillRect(-7, -7, 14, 14); g.restore(); }
    g.lineCap = g.lineJoin = "round"; const INKW = "rgba(10,7,20,.92)";
    const crack = (x: number, y: number, an: number, n: number, w: number) => { for (let i = 0; i < n; i++) { const L = 26 + R() * 44, nx = x + Math.cos(an) * L, ny = y + Math.sin(an) * L; g.strokeStyle = INKW; g.lineWidth = w * (1 - i / n) + 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny; an += (R() - 0.5) * 1.1; if (w > 3 && R() < 0.3) crack(x, y, an + (R() < 0.5 ? 0.9 : -0.9), 3 + Math.floor(R() * 4), w * 0.55); } };
    const peel = (x: number, y: number, w: number, hh: number) => { const n = 9, L: number[][] = [], Q: number[][] = [], tw = 0.12 + R() * 0.2, ph = R() * 6; for (let i = 0; i <= n; i++) { const f = i / n, W_ = w * (tw + (1 - tw) * Math.pow(f, 0.6)), m = x + w / 2 + 14 * Math.sin(ph + f * 3.2); L.push([m - W_ / 2 + (R() - 0.5) * 13, y + hh * f]); Q.push([m + W_ / 2 + (R() - 0.5) * 13, y + hh * f]); } const path = () => { g.beginPath(); g.moveTo(L[0][0], L[0][1]); L.slice(1).forEach((p) => g.lineTo(p[0], p[1])); Q.slice().reverse().forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); };
      path(); g.fillStyle = "#4a4650"; g.fill(); g.save(); g.clip(); g.fillStyle = "#38343f"; for (let i = 0; i < hh / 34; i++) g.fillRect(x - 60, y + i * 34, w + 120, 12); g.fillStyle = "rgba(0,0,10,.45)"; g.fillRect(x - 60, y, 85, hh); g.fillRect(x - 60, y - 6, w + 120, 26); g.restore(); path(); g.lineWidth = 7; g.strokeStyle = INKW; g.stroke();
      const bx = (L[n][0] + Q[n][0]) / 2, by = y + hh; g.beginPath(); g.moveTo(L[n][0], by); g.lineTo(Q[n][0], by); g.quadraticCurveTo(bx + w * 0.75, by + w * 0.35, bx + w * 0.35, by + w * 0.95); g.quadraticCurveTo(bx - w * 0.1, by + w * 0.62, L[n][0], by); g.closePath(); g.fillStyle = "#a9a58f"; g.fill(); g.lineWidth = 7; g.stroke(); }; // the strip hangs down, curled
    for (let i = 0; i < 9; i++) crack(R() * 2048, R() * 2048, R() * 6.3, 7 + Math.floor(R() * 7), 5 + R() * 3);
    for (const [x, y, w, q] of [[180, 160, 130, 430], [860, 640, 80, 210], [1430, 90, 170, 560], [1160, 1290, 70, 170], [420, 1330, 150, 380], [1800, 940, 95, 480], [700, 1500, 60, 150]]) peel(x, y, w, q);
    return c; })()), t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0] / 4, rep[1] / 4); const q = Object.keys(WPC).length * 0.13 + rep[0] * 0.37; t.offset.set(q % 1, (q * 1.7) % 1); return t;
};
const radial = (inner: string, outer: string, sy = 1) => paint(256, 256, (g) => {
  g.translate(128, 128); g.scale(1, sy); const r = g.createRadialGradient(0, 0, 0, 0, 0, 126); r.addColorStop(0, inner); r.addColorStop(1, outer); g.fillStyle = r; g.fillRect(-128, -128, 256, 256);
});

/** a door leaf hinged at its left edge, front face toward +z; returns pivot + handle pivot */
const makeDoor = (parent: THREE.Object3D, x: number, z: number, w: number, h: number, col: string, dark: string, lever = true) => {
  LOC = 1; const pivot = new THREE.Group(); pivot.position.set(x, 0, z); parent.add(pivot);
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
  LOC = 0; return { pivot, handle };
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
const DOUBLE: Outfit = { claw: true, hand: INK, jacket: RED, pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: HAIR, buttons: "#f3cf55" };
const UM = 1.72 / 777; // metres per design unit
type Lit = "mystery" | "phone" | "cool" | "feed" | "sil" | "closet" | "under";
class Card {
  c: any; g: CanvasRenderingContext2D; t: any; m: THREE.Mesh; sh: any; b0: any; md = ""; ox: number; key = ""; clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 10);
  constructor(public o: Outfit, parent: THREE.Object3D, w = 600) {
    this.ox = (w - 600) * 1.5; this.c = canvas2(w * 3, 3000); this.g = this.c.getContext("2d")!; this.t = tex(this.c);
    this.m = plane(w * UM, 1000 * UM, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: this.t, transparent: true, alphaTest: 0.3, clippingPlanes: [this.clip] }), [0, 0, 0], parent);
    this.m.userData.char = true; this.m.castShadow = false; this.m.visible = false; this.t.generateMipmaps = true;
    this.sh = plane(w * UM, 1000 * UM, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: this.t, alphaTest: 0.3, colorWrite: false, depthWrite: false }), [0, 0, 0], parent); this.m.geometry = new THREE.PlaneGeometry(w * UM, 1000 * UM, 8, 32); this.sh.geometry = this.m.geometry; this.b0 = Float32Array.from(this.m.geometry.attributes.position.array); this.sh.material.shadowSide = THREE.DoubleSide; this.sh.userData.skip = true; this.sh.receiveShadow = false; this.sh.visible = false;
  }
  flex(T: number, sd: number) { // chest breathes, the body sways, the head follows late; the monster twitches
    const P = this.m.geometry.attributes.position as THREE.BufferAttribute, H_ = 1000 * UM, k = this.md === "prone" ? 0.3 : this.md === "side" ? 0.35 : 1, mon = !!(this.o as any).claw, br_ = Math.sin(T * (mon ? 1.7 : 2.9) + sd), q = Math.floor(T * 12), h1 = Math.sin(q * 12.99) * 43758.5, tw = mon && h1 - Math.floor(h1) > 0.72 ? 0.035 * (q % 2 ? 1 : -1) : 0, sw_ = Math.sin(T * 1.25 + sd) * 0.6 + Math.sin(T * 2.1 + sd * 2) * 0.4, sh_ = (mon ? 0.0005 : 0.0011) * Math.sin(T * 34 + sd);
    for (let i = 0; i < P.count; i++) { const x = this.b0[i * 3], y = this.b0[i * 3 + 1], h = y / H_ + 0.5, b = Math.exp(-(((h - 0.44) / 0.12) ** 2)), hd_ = clamp((h - 0.5) / 0.16); P.setXY(i, x * (1 + 0.02 * k * b * br_) + k * (0.02 * h * h * sw_ + 0.009 * hd_ * Math.sin(T * 1.25 + sd - 0.9)) + hd_ * (tw + sh_), y + k * 0.006 * hd_ * br_); }
    P.needsUpdate = true;
  }
  set(opts: FrontOpts & { side?: boolean; stride?: number; gait?: "run" | "skid" | "crawl"; pose?: number }, sole: V3, lit: Lit, creep = 0, clipY = -10, s = 1) {
    this.md = opts.side ? "side" : opts.mode ?? ""; this.m.visible = true; this.m.position.set(sole[0], sole[1] + 475 * UM * s, sole[2]); this.m.scale.setScalar(s); this.clip.constant = -clipY;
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
const NP = "vec4 g4(vec2 q){ return texture2D(n,q); } vec3 vp(vec2 q,float z){ return vec3((q*2.-1.)*tn,-1.)*z; }";
/** contact shade in every corner, from depth and normals */
const rtO = mkRT(W / 2, H / 2), rtO2 = mkRT(W / 2, H / 2), rtM = mkRT(W / 4, H / 4), rtM2 = mkRT(W / 4, H / 4), rtV = mkRT(W / 4, H / 4), rtV2 = mkRT(W / 4, H / 4);
const aoM = new THREE.ShaderMaterial({ depthTest: false, vertexShader: VS, uniforms: { n: { value: rtN.texture }, tn: { value: new THREE.Vector2() }, px: { value: new THREE.Vector2(1080, 1920) } }, fragmentShader: `uniform sampler2D n; uniform vec2 tn,px; varying vec2 u; ${NP}
  void main(){ vec4 N=g4(u); float z=abs(N.w); if(N.w<=0.||z>30.){ gl_FragColor=vec4(1.); return; } vec3 P=vp(u,z), nn=normalize(N.xyz); float r0=fract(52.9829*fract(dot(floor(u*px),vec2(.06711,.00584))))*6.283, o=0., w=0.;
    for(int i=0;i<18;i++){ float fi=float(i)+.5, a=r0+fi*2.39996, R=(i<9?.16:.62)*sqrt(fract(fi/9.)+.06); vec2 q=u+vec2(cos(a),sin(a))*R/z/tn*.5; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) continue; float sz=abs(g4(q).w); w+=1.; if(sz==0.) continue; vec3 d=vp(q,sz)-P; float l=length(d); o+=max(0.,dot(nn,d/l)-.12)*smoothstep(i<9?.4:1.3,0.,l); }
    gl_FragColor=vec4(vec3(clamp(1.-2.3*o/max(w,1.),0.,1.)),1.); }` });
const maskM = new THREE.ShaderMaterial({ depthTest: false, vertexShader: VS, uniforms: { n: { value: rtN.texture } }, fragmentShader: "uniform sampler2D n; varying vec2 u; void main(){ gl_FragColor=vec4(vec3(texture2D(n,u).w<0.?1.:0.),1.); }" });
/** light you can see in the air: glow round the lamp (cut off by whatever stands in front), shafts, and mist crawling over the floor. rgb = light, a = mist */
const volM = new THREE.ShaderMaterial({ depthTest: false, vertexShader: VS, uniforms: { n: { value: rtN.texture }, c: { value: rtB.texture }, tn: { value: new THREE.Vector2() }, cw: { value: new THREE.Matrix4() }, cp: { value: new THREE.Vector3() }, lp: { value: new THREE.Vector3() }, lc: { value: new THREE.Vector3() }, ls: { value: new THREE.Vector3() }, T: { value: 0 }, fy: { value: 0 }, mist: { value: 0 }, haze: { value: 1 } }, fragmentShader: `uniform sampler2D n,c; uniform vec2 tn; uniform mat4 cw; uniform vec3 cp,lp,lc,ls; uniform float T,fy,mist,haze; varying vec2 u; ${NP}
  float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); } float fb(vec2 p){ return .55*vn(p)+.3*vn(p*2.2+5.)+.15*vn(p*4.7+9.); }
  void main(){ float z=abs(g4(u).w); if(z==0.) z=40.; vec3 v=vec3((u*2.-1.)*tn,-1.), r=normalize(mat3(cw)*v); float d=min(z*length(v),40.);
    vec3 q=cp-lp; float b=dot(r,q), h2=sqrt(max(dot(q,q)-b*b,.0009)+.02), I=(atan((d+b)/h2)-atan(b/h2))/h2; float sm_=.72+.56*fb(vec2(atan(r.x,-r.z)*7.+T*.05,r.y*5.-T*.07)); vec3 add=lc*I*.050*haze*sm_;
    if(ls.z>0.){ vec2 dl=(ls.xy-u)/30., p=u+dl*hs(u*901.); float k=1.; vec3 acc=vec3(0.); for(int i=0;i<30;i++){ if(p.x>0.&&p.y>0.&&p.x<1.&&p.y<1.) acc+=max(texture2D(c,p).rgb-.42,0.)*k*step(0.,g4(p).w); k*=.955; p+=dl; } add+=min(acc/30.*1.5,vec3(.55))*ls.z*haze; }
    float m=0.; if(mist>0.){ float D=min(d,13.), st=D/7., j=hs(u*733.+3.); for(int i=0;i<7;i++){ vec3 p=cp+r*st*(float(i)+j); float y=max(p.y-fy,0.); m+=exp(-y*4.2)*smoothstep(.32,.78,fb(p.xz*1.15+vec2(T*.16,-T*.07)+y*.6))*st; } m=1.-exp(-m*mist); }
    gl_FragColor=vec4(add,m); }` });
const comp = new THREE.ShaderMaterial({ depthTest: false, vertexShader: VS, uniforms: { c: { value: rtC.texture }, n: { value: rtN.texture }, b: { value: rtB.texture }, ao: { value: rtO2.texture }, mk: { value: rtM2.texture }, vol: { value: rtV2.texture }, ls: { value: new THREE.Vector3() }, lc: { value: new THREE.Vector3() }, round: { value: 1 }, focus: { value: 0 }, dof: { value: 0 }, feed: { value: 0 }, glitch: { value: 0 }, T: { value: 0 }, vig: { value: 0.5 }, expo: { value: 1 }, pool: { value: new THREE.Vector4(0.5, 0.5, 9, 0) }, tint: { value: new THREE.Vector3(1, 1, 1) }, sat: { value: 1 }, gam: { value: 1 }, grain: { value: 0 } },
  fragmentShader: `uniform sampler2D c,n,b,ao,mk,vol; uniform float focus,dof,feed,glitch,T,vig,expo,sat,gam,grain,round; uniform vec4 pool; uniform vec3 tint,ls,lc; varying vec2 u;
  float gn(vec2 q){ return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453); }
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
    if(N.w<0.){ // characters: round, lit from the lamp's side
      vec2 e=vec2(.030,.030*.5625); float m0=texture2D(mk,q).r; vec2 gr=vec2(texture2D(mk,q-vec2(e.x,0.)).r-texture2D(mk,q+vec2(e.x,0.)).r,texture2D(mk,q-vec2(0.,e.y)).r-texture2D(mk,q+vec2(0.,e.y)).r); float gm=length(gr); vec2 L=normalize((ls.xy-q)*vec2(.5625,1.)+vec2(1e-4,.02)); float dl=gm>.001?dot(gr/gm,L):0., ed=smoothstep(.05,.55,gm);
      s*=mix(1.,mix(1.,.40+.62*(dl*.5+.5),ed)*(1.02-.10*(1.-m0)),round); s+=s*lc*ed*max(dl,0.)*.55*round; }
    else s*=mix(vec3(1.),pow(vec3(texture2D(ao,q).r),vec3(1.05,1.1,.95)),.92);
    s=mix(s,vec3(.006,.004,.012),ink*.94);
    float coc=dof*clamp(abs(z-focus)/max(focus,.2)*1.3-.18,0.,1.); s=mix(s,bl,smoothstep(0.,.7,coc));
    s+=max(bl-.42,0.)*.55; { vec4 V=texture2D(vol,q); vec3 mc=vec3(.075,.10,.17)+lc*.05; float ch=N.w<0.?.16:1.; s=mix(s,mc+bl*.35,V.a*.85*ch); s+=V.rgb*ch*(1.-smoothstep(.55,1.1,s)); } s*=expo;
    float v=dot(p*vec2(.9,1.),p*vec2(.9,1.)); s*=1.-vig*smoothstep(.08,.5,v);
    { float pd=length((u-pool.xy)*vec2(.5625,1.))/pool.z; s*=mix(1.,exp(-pd*pd*1.15),pool.w); }
    s=clamp(s,0.,1.); s=mix(12.92*s,1.055*pow(s,vec3(1./2.4))-.055,step(.0031308,s));
    float l=dot(s,vec3(.3,.59,.11));
    if(feed>.5){ s=mix(vec3(l),s,1.0)*vec3(.95,1.02,1.05); s+=.03; s*=.965+.035*sin(u.y*1920.*1.05); }
    else { s=mix(vec3(l),s,1.12); s=pow(s,vec3(.95)); }
    { float l2=dot(s,vec3(.3,.59,.11)); s=mix(vec3(l2),s,sat)*tint; s=pow(clamp(s,0.,1.),vec3(gam)); s+=(gn(floor(u*vec2(720.,1280.))+fract(floor(T*24.)*.137)*91.)-.5)*grain; }
    gl_FragColor=vec4(s,1.); }` });
const quadPass = (m: THREE.Material, rt: THREE.WebGLRenderTarget | null) => { quad.material = m; renderer.setRenderTarget(rt); renderer.render(qs, qc); };

type Look = { pos: V3; look: V3; fov: number; roll?: number; dof?: number; focus?: number; feed?: number; glitch?: number; vig?: number; expo?: number; pool?: [number, number, number, number]; tint?: V3; sat?: number; gam?: number; grain?: number; key?: { p: V3; c: string; k: number }; mist?: number; haze?: number; round?: number };
/** the main light of the room you are in, its floor and how much mist */
let ROOM = (): { p: V3; c: string; k: number; fy: number; mist: number; aim?: V3 } => ({ p: [0, 2, 0], c: "#8fb0ff", k: 0.4, fy: 0, mist: 0 });
const ls3 = new THREE.Vector3(), lcol = new THREE.Color();
const blur2 = (src: THREE.WebGLRenderTarget, a: THREE.WebGLRenderTarget, b: THREE.WebGLRenderTarget, r: number) => { blurM.uniforms.t.value = src.texture; blurM.uniforms.d.value.set(r / a.width, 0); quadPass(blurM, a); blurM.uniforms.t.value = a.texture; blurM.uniforms.d.value.set(0, r / b.height); quadPass(blurM, b); };
const rtT2 = mkRT(W / 2, H / 2), rtT4 = mkRT(W / 4, H / 4);
const draw3D = (L: Look, T: number) => {
  const RM = ROOM(), key = L.key ?? RM, aim = RM.aim ?? key.p; alive(T); CARDS.forEach((c, i) => { if (c.m.visible) c.flex(T, c === broR || c === broP ? 0.5 : i * 1.3); });
  for (const c of CARDS) { const q = c.sh; q.visible = c.m.visible; if (!q.visible) continue; q.position.copy(c.m.position); q.scale.copy(c.m.scale); const wx = c.m.parent!.position.x + c.m.position.x; q.rotation.y = Math.atan2(aim[0] - wx, aim[2] - c.m.position.z); }
  cam.position.set(...L.pos); cam.fov = L.fov; cam.updateProjectionMatrix(); cam.lookAt(...L.look); cam.rotateZ(((L.roll ?? 0) * Math.PI) / 180); cam.updateMatrixWorld();
  renderer.setClearColor("#0a1030", 1); renderer.setRenderTarget(rtC); renderer.render(scene, cam);
  const sw: [THREE.Mesh, THREE.Material, boolean][] = [];
  scene.traverseVisible((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; sw.push([m, m.material as THREE.Material, m.visible]); });
  for (const [m, a] of sw) { if (m.userData.skip) m.visible = false; else if (m.userData.char) m.material = m.userData.cm ??= cMat(a as THREE.MeshBasicMaterial); else m.material = nMat; }
  dust.visible = false; renderer.shadowMap.enabled = false; renderer.setClearColor("#000000", 0); renderer.setRenderTarget(rtN); renderer.render(scene, cam); renderer.shadowMap.enabled = true; dust.visible = true;
  for (const [m, a, v] of sw) { m.material = a; m.visible = v; }
  blur2(rtC, rtA, rtB, 1.5);
  const ty = Math.tan((L.fov * Math.PI) / 360), tn: [number, number] = [ty * cam.aspect, ty];
  aoM.uniforms.tn.value.set(...tn); quadPass(aoM, rtO); blur2(rtO, rtT2, rtO2, 1.1);
  quadPass(maskM, rtM); blur2(rtM, rtT4, rtM2, 2.6);
  ls3.set(...key.p).project(cam); const back_ = new THREE.Vector3(...key.p).applyMatrix4(cam.matrixWorldInverse).z > -0.05, sx = back_ ? 0.5 : ls3.x * 0.5 + 0.5, sy = back_ ? 1.6 : ls3.y * 0.5 + 0.5, off = Math.max(0, Math.abs(sx - 0.5) - 0.5, Math.abs(sy - 0.5) - 0.5);
  lcol.set(key.c); const V = volM.uniforms, S3: V3 = [sx, sy, back_ ? 0 : clamp(1 - off * 1.6)];
  V.tn.value.set(...tn); V.cw.value.copy(cam.matrixWorld); V.cp.value.copy(cam.position); V.lp.value.set(...key.p); V.lc.value.set(lcol.r * key.k, lcol.g * key.k, lcol.b * key.k); V.ls.value.set(...S3); V.T.value = T; V.fy.value = RM.fy; V.mist.value = L.mist ?? RM.mist; V.haze.value = L.haze ?? 1; quadPass(volM, rtV); blur2(rtV, rtT4, rtV2, 0.7);
  const U = comp.uniforms; U.ls.value.set(...S3); U.lc.value.copy(V.lc.value); U.round.value = L.round ?? 1; U.dof.value = L.dof ?? 0; U.focus.value = L.focus ?? 3; U.feed.value = L.feed ?? 0; U.glitch.value = L.glitch ?? 0; U.T.value = T; U.vig.value = L.vig ?? 0.75; U.expo.value = L.expo ?? 1; U.pool.value.set(...(L.pool ?? [0.5, 0.5, 9, 0])); U.tint.value.set(...(L.tint ?? [1, 1, 1])); U.sat.value = L.sat ?? 1; U.gam.value = L.gam ?? 1; U.grain.value = L.grain ?? 0;
  quadPass(comp, null);
};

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
const show = (g: THREE.Group) => { (monU.m.material as THREE.MeshBasicMaterial).color.setScalar(1); for (const q of [bed, porch, fd, st, ub, hw, br]) q.visible = q === g; ph.visible = false; CARDS.forEach((c) => (c.m.visible = false)); fling.visible = footB.visible = footP.visible = false; bedEyes.forEach((e) => (e.visible = false)); silEyes.forEach((e) => (e.visible = false)); zs.forEach((z) => (z.visible = false)); zb.forEach((z) => (z.visible = false)); clEyes.forEach((e) => (e.visible = false)); cuff.visible = sleeve.visible = false; hwSide(false); hwFoot.visible = false; puffs.forEach((p) => (p.visible = false)); hwOwn.visible = hwBro.visible = false; under.visible = underPhone.visible = false; ubR.visible = false; ubBack.forEach((o) => (o.visible = true)); ubPf.forEach((o) => (o.visible = false)); };
const blink = (T: number) => { const c = (T * 0.55 + 0.3) % 1; return c < 0.05 ? 1 : c < 0.075 ? 0.5 : 0; };
const jit = (t: number) => 0.75 * Math.sin(t * 52) + 0.45 * Math.sin(t * 31 + 1), q5 = (x: number) => Math.round(x * 5) / 5;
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
const feedB = (t: number, o: { z: number; expr: Expr; ht: number; look?: number; bang?: number; x?: number; hands?: any; arm?: number[]; away?: -1 | 1; tilt?: number; lid?: number; creep?: number }): Look => { show(porch); porch.getObjectByName("cone")!.visible = true; porchL.intensity = 5; broP.set({ mode: "stand", expr: o.expr, look: o.look ?? 0, facing: 0, headTilt: q5(o.ht), hands: o.hands === true ? "cheeks" : o.hands || undefined, arm: o.arm?.map(q20), away: o.away, tilt: q5(o.tilt ?? 0), blink: o.lid ?? 0 }, [(o.x ?? 0) + 0.002 * jit(t), 0, o.z], "feed", o.creep ?? 0); footP.visible = true; footP.position.set(o.x ?? 0, 0.012, o.z); const b = o.bang ?? 0; return { pos: [-40 + 0.012 * b * jit(t), 1.38 + 0.02 * b, 0.05], look: [-40, 1.33, 3], fov: 80, feed: 1, vig: 1.1, roll: 1.6 * b * jit(t), expo: 1.05 }; };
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

const SUB = TM.words.filter((w) => w.l === 24)[4].t - 0.05; const avatar = new Image();
/** like + subscribe, tapped by a finger while the last line is still being spoken */
const subBar = (t: number) => {
  if (t < 0) return; const g = og, L1 = 0.5, S1 = 1.02, k = clamp(t / 0.24), y = lerp(420, 0, 1 - (1 - k) ** 3) - 16 * Math.sin(k * Math.PI), pr = (a: number) => (t > a - 0.07 && t < a + 0.2 ? (t < a ? 1 - 0.14 * ((t - a + 0.07) / 0.07) : 0.86 + 0.19 * Math.sin(clamp((t - a) / 0.2) * Math.PI * 0.75)) : 1), liked = t >= L1, subbed = t >= S1;
  g.save(); g.globalAlpha = clamp(t / 0.1); g.translate(0, 1130 + y); g.lineJoin = "round";
  g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 34; g.fillStyle = "#ffffff"; rr(g, 40, -112, 1000, 224, 112); g.fill(); g.shadowBlur = 0; g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  { const a = clamp((t - 0.08) / 0.3), j = (a <= 0 ? 0 : 1 + 2.4 * (a - 1) ** 3 + 1.4 * (a - 1) ** 2) * (t > S1 ? 1 + 0.16 * Math.exp(-(t - S1) * 7) * Math.cos((t - S1) * 20) : 1); g.save(); g.translate(150, 0); g.scale(j, j); g.rotate(-0.5 * (1 - a) + (t > S1 ? 0.16 * Math.exp(-(t - S1) * 5) * Math.sin((t - S1) * 24) : 0.05 * Math.sin(t * 7))); g.save(); g.beginPath(); g.arc(0, 0, 116, 0, 7); g.clip(); g.drawImage(avatar, -124, -124, 248, 248); g.restore(); g.lineWidth = 11; g.beginPath(); g.arc(0, 0, 116, 0, 7); g.stroke(); g.restore(); }
  g.save(); g.translate(560, 0); const p = pr(S1); g.scale(p, p); g.fillStyle = subbed ? "#2b2f45" : "#ff1f2d"; rr(g, -276, -72, 552, 144, 72); g.fill(); g.lineWidth = 9; g.stroke(); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = subbed ? "72px Cap" : "48px Cap"; g.fillText(subbed ? "SUBSCRIBED!" : "SUBSCRIBE FOR PART 4", 0, subbed ? 25 : 17); g.restore();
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
const D3 = (L: Look, t: number) => { const d = L.feed ? 0.25 : 1, r = Math.hypot(L.pos[0] - L.look[0], L.pos[1] - L.look[1], L.pos[2] - L.look[2]) * 0.006 * d; draw3D({ ...L, pos: [L.pos[0] + r * (Math.sin(t * 2.1) + 0.5 * Math.sin(t * 5.3 + 1)), L.pos[1] + r * 0.7 * (Math.sin(t * 2.9 + 2) + 0.4 * Math.sin(t * 6.1)), L.pos[2]], roll: (L.roll ?? 0) + 0.3 * d * Math.sin(t * 1.3 + 0.6) }, t); };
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
// ================================================================ THE HOUSE, OLD AND WRONG: lights that cast shadows, things that move, marks on the walls
const cast = (l: any, px = 1024, bias = -0.004) => { l.castShadow = true; l.shadow.mapSize.set(px, px); l.shadow.bias = bias; l.shadow.radius = 2.5; if (l.isPointLight) l.shadow.camera.near = 0.06; return l; };
const wob = (t: number, a: number, s: number) => Math.sin(t * a + s) * 0.6 + Math.sin(t * a * 1.73 + s * 2.1) * 0.4;
// ---- dust in 3D
const DN = 240, dRnd = [...Array(DN * 4)].map((_, i) => { const q = Math.sin(i * 91.17 + 3.1) * 43758.5; return q - Math.floor(q); }), dGeo = new THREE.BufferGeometry(); dGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(DN * 3), 3));
const dust = new THREE.Points(dGeo, new THREE.PointsMaterial({ size: 0.016, map: radial("rgba(255,255,255,1)", "rgba(255,255,255,0)"), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })); dust.frustumCulled = false; scene.add(dust);
// ---- branches in front of the moon: their shadow crawls over the walls
const gobo = () => { const c = canvas2(512, 512), g = c.getContext("2d")!, t = tex(c); return { t, draw: (T: number) => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#fff"; g.fillRect(0, 0, 512, 512); g.strokeStyle = g.fillStyle = "#07070d"; g.lineCap = "round";
  const br_ = (x: number, y: number, a: number, L: number, w: number, d: number, s: number) => { const a2 = a + 0.10 * wob(T, 0.9 + d * 0.25, s) * (1 + d * 0.55), nx = x + Math.cos(a2) * L, ny = y + Math.sin(a2) * L; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a2 - 0.25) * L * 0.5, y + Math.sin(a2 - 0.25) * L * 0.5, nx, ny); g.stroke(); if (d < 4) { br_(nx, ny, a2 - 0.42 - 0.1 * d, L * 0.72, w * 0.62, d + 1, s + 1.3); br_(nx, ny, a2 + 0.5, L * 0.64, w * 0.55, d + 1, s + 2.9); } };
  br_(-20, 420, -0.55, 150, 30, 0, 0.4); br_(540, 150, 2.75, 120, 22, 0, 2.2); t.needsUpdate = true; } }; };
const gb = gobo(); moon.map = gb.t; moon.intensity = 95; moon.shadow.mapSize.set(2048, 2048); moon.shadow.radius = 2.5; amb.intensity = 0.62;
const brM = cast(new THREE.SpotLight("#8fb2ff", 120, 14, 0.6, 0.5, 1.6), 2048, -0.002); brM.position.set(-1.7, 3.0, 5.4); brM.target.position.set(0.55, 0.95, 0); brM.map = gb.t; br.add(brM, brM.target);
br.children.forEach((o: any) => { if (o.isPointLight && o.intensity > 9) o.intensity = 3.2; if (o.isHemisphereLight) o.intensity = 0.62; }); br.traverse((o: any) => { if (o.isMesh && o.position.y > 2.65) o.castShadow = false; });
// ---- the lamp at the foot of the stairs is now a bare bulb on a long wire
{ const i = st.children.indexOf(lampShade); st.remove(st.children[i + 1]); st.remove(lampShade); }
const bulb = new THREE.Group(); bulb.position.set(0.05, 2.7, -5.9); st.add(bulb); const BL = 2.35; { const w = cyl(0.009, 0.009, BL, "#15131f", [0, -BL / 2, 0], bulb, 6); w.castShadow = false; const s = cyl(0.03, 0.035, 0.09, "#2a2733", [0, -BL, 0], bulb, 12); s.castShadow = false; mesh(new THREE.SphereGeometry(0.06, 20, 14), lampM, [0, -BL - 0.085, 0], bulb).castShadow = false; }
cast(down, 1024, -0.006); down.decay = 1.25; st.children.forEach((o: any) => { if (o.isHemisphereLight) o.intensity = 0.5; });
// ---- hallway and porch
cast(hwL, 1024, -0.006); hw.children.forEach((o: any) => { if (o.isHemisphereLight) o.intensity *= 0.6; }); const hwSh = hw.children.find((o: any) => o.material === hwLamp)!, hwRod = hw.children[hw.children.indexOf(hwSh) - 1];
const swing = (th: number, rod: THREE.Object3D, shade: THREE.Object3D, l: THREE.Object3D) => { for (const [o, L] of [[rod, 0.17], [shade, 0.4], [l, 0.56]] as [THREE.Object3D, number][]) { o.position.x = L * Math.sin(th); o.position.y = 2.72 - L * Math.cos(th); o.rotation.z = th; } };
cast(porchL, 512, -0.01); porch.children.forEach((o: any) => { if (o.isHemisphereLight) o.intensity = 0.9; if (o.isDirectionalLight) o.intensity = 0.8; }); const stL = cast(new THREE.SpotLight("#ffc873", 260, 18, 0.5, 0.7, 1.5), 2048, -0.002); stL.position.set(1.45, 4.2, 9.2); stL.target.position.set(-0.1, 0.4, 1.2); porch.add(stL, stL.target);
cast(ubL, 512, -0.01);
// ---- marks: claws, webs, faces in the frames
const webT = paint(512, 512, (g) => { g.strokeStyle = "rgba(200,212,245,.85)"; g.lineCap = "round"; const A = [0.02, 0.27, 0.52, 0.8, 1.06, 1.3, 1.55], R_ = [500, 430, 470, 380, 460, 420, 500]; A.forEach((a, i) => { g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * R_[i], Math.sin(a) * R_[i]); g.stroke(); }); g.lineWidth = 2; for (let k = 1; k < 9; k++) for (let i = 0; i < 6; i++) { if ((k * 5 + i * 3) % 11 === 0) continue; const r = k * 47, p = (a: number, q: number) => [Math.cos(a) * q, Math.sin(a) * q], [x0, y0] = p(A[i], r), [x1, y1] = p(A[i + 1], r), [cx, cy] = p((A[i] + A[i + 1]) / 2, r * 0.86); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); } });
const webs: THREE.Mesh[] = []; const web = (par: THREE.Object3D, x: number, y: number, z: number, s: number, flip = false, ry = 0) => { const m = soft(plane(s, s, new THREE.MeshBasicMaterial({ map: webT, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide }), [x, y, z], par)); m.scale.x = flip ? -1 : 1; m.rotation.y = ry; webs.push(m); };
const clawT = paint(700, 900, (g) => { g.lineCap = g.lineJoin = "round"; for (let i = 0; i < 4; i++) { const x = 130 + i * 130, y = 90 + [70, 10, 0, 60][i], L = [560, 700, 720, 600][i], P_ = (o: number, w: number) => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 46 + w, y + L * 0.45, x - 30 + o, y + L); g.quadraticCurveTo(x + 16 - w, y + L * 0.5, x, y); g.closePath(); }; P_(0, 34); g.fillStyle = "#b8b29c"; g.fill(); P_(4, 24); g.fillStyle = "#0a0712"; g.fill(); } });
const claws = (par: THREE.Object3D, p: V3, s: number, ry: number, rz: number) => { const m = soft(plane(s * 0.78, s, new THREE.MeshBasicMaterial({ map: clawT, transparent: true, depthWrite: false, color: "#8088a6" }), p, par)); m.rotation.set(0, ry, rz, "YXZ"); return m; };
const face = (k: number) => paint(360, 480, (g) => { const q = g.createLinearGradient(0, 0, 0, 480); q.addColorStop(0, "#5d5648"); q.addColorStop(1, "#2a2630"); g.fillStyle = q; g.fillRect(0, 0, 360, 480); g.fillStyle = "#0b0813"; g.beginPath(); g.ellipse(180, 205, 92, 98, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(180, 440, 120, 150, 0, 0, 7); g.fill(); g.fillStyle = "#e9efff"; for (const x of [145, 215]) { g.beginPath(); g.arc(x, 195, k ? 13 : 10, 0, 7); g.fill(); }
  if (k) { g.lineWidth = 5; g.strokeStyle = "#e9efff"; g.beginPath(); g.arc(180, 205, 52, 0.35, 2.8); g.stroke(); } else { g.strokeStyle = "#0b0813"; g.lineWidth = 9; g.beginPath(); for (let i = 0; i < 34; i++) g.lineTo(180 + 74 * Math.cos(i * 2.3) * (0.6 + 0.4 * Math.sin(i)), 200 + 62 * Math.sin(i * 2.9)); g.stroke(); } });
{ // stairs
  st.children.filter((o) => Math.abs(o.position.x + 0.744) < 0.004 && (o as THREE.Mesh).geometry?.type === "BoxGeometry").forEach((o) => (o.rotation.x = o.position.z < -1.5 ? 0.13 : -0.07));
  for (const [z, y, h, k] of [[-1.0, 1.0, 0.44, 1], [-2.1, 0.35, 0.36, 0]]) { const m = plane(h * 0.72, h * 0.94, mat("", face(k)), [-0.7255, y, z], st); m.rotation.set(z < -1.5 ? 0.13 : -0.07, Math.PI / 2, 0, "XYZ"); m.castShadow = false; }
  claws(st, [-0.755, 0.75, -2.75], 1.0, Math.PI / 2, 0.75); claws(st, [0.755, 0.75, -2.3], 0.9, -Math.PI / 2, -0.6);
  web(st, -0.36, 2.3, -6.9, 0.8); web(st, 0.36, 2.3, -6.9, 0.8, true); web(st, -0.42, 2.36, -3.2, 0.66); web(st, 0.45, 2.38, -4.4, 0.6, true); }
{ // hallway, bedroom, brother's room, under the bed
  claws(hw, [-0.835, 1.25, -2.6], 1.0, Math.PI / 2, 0.9); claws(hw, [0.835, 1.3, -4.6], 1.1, -Math.PI / 2, -0.8); web(hw, -0.5, 2.36, -7.4, 0.66); web(hw, 0.5, 2.36, -7.4, 0.66, true); web(hw, -0.52, 2.38, -4.2, 0.6); web(hw, 0.54, 2.4, -2.2, 0.56, true);
  web(bed, -1.72, 2.32, 0.03, 0.76); web(bed, 1.7, 2.3, 0.03, 0.8, true); claws(bed, [1.72, 1.35, 0.006], 0.62, 0, 0.35);
  web(br, -2.02, 2.32, 0.03, 0.76); web(br, 2.02, 2.32, 0.03, 0.76, true); web(br, 0.7, 1.86, -0.5, 0.38); claws(br, [2.0, 1.2, 0.006], 0.8, 0, -0.3); const cw = claws(cl.pivot, [0.3, 0.62, 0.046], 0.5, 0, 0.3); cw.renderOrder = 2;
  web(ub, 0.72, 0.52, -1.2, 0.46, true); web(ub, -0.62, 0.55, -1.15, 0.4); }
/** everything that never stops moving */
const alive = (T: number) => { gb.draw(T);
  bulb.rotation.z = 0.105 * Math.sin(T * 1.75 + 0.6) + 0.02 * Math.sin(T * 4.1); bulb.rotation.x = 0.05 * Math.sin(T * 1.31); { const v = new THREE.Vector3(0, -BL - 0.09, 0).applyEuler(bulb.rotation); down.position.set(bulb.position.x + v.x, bulb.position.y + v.y, bulb.position.z + v.z); }
  swing(0.13 * Math.sin(T * 1.9), hwRod, hwSh, hwL); hall.forEach((h, i) => swing(0.10 * Math.sin(T * (1.7 + 0.13 * i) + i * 1.9), h.a, h.b, h.l)); webs.forEach((w, i) => (w.rotation.x = 0.05 * wob(T, 1.1, i)));
  moon.position.x = -1.6 + 0.05 * wob(T, 0.7, 1); const p = dGeo.attributes.position as THREE.BufferAttribute, B: V3 = [2.6, 2.2, 4.2], c = [cam.position.x, cam.position.y, cam.position.z]; const D = [Math.sin(cam.rotation.y), 0, -Math.cos(cam.rotation.y)];
  for (let i = 0; i < DN; i++) for (let k = 0; k < 3; k++) { const o = [0.03 * T * (dRnd[i * 4 + 3] - 0.5) + 0.04 * Math.sin(T * 0.7 + i), -0.018 * T + 0.03 * Math.sin(T * 0.9 + i * 1.7), 0.03 * T * (dRnd[i * 4 + 3] - 0.4)][k], q = (((dRnd[i * 4 + k] * B[k] + o - c[k]) % B[k]) + B[k]) % B[k]; p.setComponent(i, k, c[k] + q - B[k] / 2); } p.needsUpdate = true; const R = ROOM(); (dust.material as THREE.PointsMaterial).color.set(R.c).multiplyScalar(0.25 + 0.6 * Math.min(1, R.k)); };
ROOM = () => { const w = (g: THREE.Object3D, p: THREE.Vector3): V3 => [g.position.x + p.x, p.y, p.z];
  if (st.visible) return { p: w(st, down.position), c: "#ffae62", k: down.intensity / 30, fy: -2.34, mist: 0.8 };
  if (hw.visible) return { p: w(hw, hwL.position), c: "#ffb469", k: 0.17 * hwL.intensity, fy: 0, mist: 0.6 };
  if (bed.visible) return { p: [-0.75, 1.98, 0.12], c: "#7fa4ff", k: 0.5, fy: 0, mist: 0.7, aim: [moon.position.x, 3.6, 5.6] };
  if (br.visible) return { p: [158.95, 1.95, 0.15], c: "#7fa4ff", k: 0.4, fy: 0, mist: 0.6, aim: [158.3, 3, 5.4] };
  if (porch.visible) return { p: [-38.55, 4.25, 9.3], c: "#ffc873", k: 1.0, fy: -0.15, mist: 1.5 };
  if (ub.visible) return ubL.intensity > 0.05 && ubP.visible ? { p: [80.3, 0.2, 0.5], c: "#a9d4ff", k: 0.05 * Math.min(3, ubL.intensity), fy: 0, mist: 0.25, aim: [80.42, 0.25, 0.35] } : { p: [79.9, 0.9, -3.3], c: "#7fa4ff", k: 0.12, fy: 0, mist: 0.25 };
  return { p: [-60, 2.6, 1.4], c: "#ffd79a", k: 0.4, fy: 0, mist: 0.5 }; };
// ================================================================ STORY 12: HORROR CUT. Dark, slow, quiet; four loud moments only
const toys: THREE.Object3D[] = []; const gapDark = plane(1.62, 0.31, new THREE.MeshBasicMaterial({ color: "#020107" }), [-0.75, 0.152, 1.25], bed); gapDark.castShadow = false; gapDark.visible = false; const itEyes = [0, 1].map(() => soft(mesh(new THREE.CircleGeometry(0.05, 28), glow("#ffffff", 1.5), [0, 0, 0], bed)));
/** hallway lamps that can die one by one */
const LZ = [-6.6, -4.8, -1.2]; const hall = LZ.map((z) => { const m = glow("#ffd080", 1.3), l = new THREE.PointLight("#ffb050", 3, 3.4, 1.3); l.position.set(0, 2.15, z); hw.add(l); const a = box([0.05, 0.35, 0.05], "#30344f", [0, 2.55, z], hw), b = cyl(0.1, 0.2, 0.18, m, [0, 2.32, z], hw); b.castShadow = false; return { m, l, a, b }; });
/** on: far, mid-far, middle, near */
const lamps = (on: number[] | null) => { hall.forEach((h, i) => { h.a.visible = h.b.visible = h.l.visible = !!on; const v = on ? [on[0], on[1], on[3]][i] : 0; h.l.intensity = 3 * v; h.m.color.set("#ffd080").multiplyScalar(0.06 + 1.3 * v); }); const v = on ? on[2] : 1; hwL.intensity = 3 * v; hwLamp.color.set("#ffd080").multiplyScalar(0.06 + 1.24 * v); };
ub.children.forEach((o) => { const m = o as THREE.Mesh, z = o.position.z; if (z > 0.95 && z < 1.8 && Math.abs(o.position.x) < 0.5 && (m.geometry?.type === "BoxGeometry" || o.children.length === 2 || (m.userData.char && o.position.y < 0.09))) toys.push(o); }); toys.forEach((o) => ub.remove(o));
const NIGHT: Partial<Look> = { sat: 0.72, tint: [0.84, 0.94, 1.12], pool: [0.5, 0.52, 0.5, 0.8], gam: 1.1, grain: 0.05 };
const BLOOD: Partial<Look> = { sat: 0.58, tint: [1.1, 0.72, 0.74], pool: [0.5, 0.54, 0.46, 0.88], gam: 1.16, grain: 0.06 };
const REDC = "#8f1d22";
const G3 = (L: Look, t: number, m: Partial<Look> = NIGHT) => D3({ ...m, ...L }, t);
const sil = (o: { x?: number; y: number; z: number; s?: number; tilt?: number; eyes?: number; grin?: number; phase?: number }) => { dblS.set({ mode: o.phase === undefined ? "stand" : "stroll", phase: o.phase, headTilt: q5(o.tilt ?? 0), expr: "neutral" }, [o.x ?? 0, o.y, o.z], o.eyes ? "mystery" : "sil", o.grin ?? 0, -10, o.s ?? 1); (dblS.m.material as THREE.MeshBasicMaterial).color.setScalar(1); };
const cutG = (t: number, a: number) => (t < a ? 0 : cutA(t, a) * 0.7);
/** plain small text, no stickers */
const plain = (s: string, x: number, y: number, size: number, col = "#fff", a = 1, sp = 0) => { if (a <= 0) return; const g = og; g.save(); g.globalAlpha = clamp(a); g.font = `${size}px Cap`; g.textAlign = "center"; (g as any).letterSpacing = `${sp}px`; g.lineJoin = "round"; g.lineWidth = size * 0.2; g.strokeStyle = "#07050d"; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
/** always on screen: which choice you are watching */
const pill = (s: string, col: string, a: number) => { if (a <= 0) return; const g = og; g.save(); g.globalAlpha = clamp(a); g.font = `50px Cap`; g.textAlign = "center"; const w = g.measureText(s).width + 66; g.fillStyle = "rgba(6,5,14,.78)"; rr(g, 540 - w / 2, 190, w, 88, 44); g.fill(); g.lineWidth = 6; g.strokeStyle = col; g.stroke(); g.fillStyle = "#fff"; g.fillText(s, 540, 252); g.restore(); };
const opt = (l: string, s: string, x: number, y: number, a: number, col: string, k = 1) => { if (a <= 0) return; const g = og; g.save(); g.globalAlpha = clamp(a); g.translate(x, y); g.scale(k, k); g.font = "64px Cap"; const w = g.measureText(s).width, tot = w + 136; g.fillStyle = "rgba(6,5,14,.8)"; rr(g, -tot / 2 - 14, -62, tot + 28, 124, 62); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(-tot / 2 + 48, 0, 54, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = "#fff"; g.stroke(); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "78px Cap"; g.fillText(l, -tot / 2 + 48, 28); g.font = "64px Cap"; g.textAlign = "left"; g.fillText(s, -tot / 2 + 122, 23); g.restore(); };
/** a hand with fingers that are too long, reaching in from the right. k 0..1 */
const fingers = (x: number, y: number, s: number, k: number, t: number, a = 1) => { if (k <= 0) return; const g = og; g.save(); g.globalAlpha = a; g.translate(x + 420 * s * (1 - k), y - 20 * (1 - k)); g.scale(s, s); g.lineCap = g.lineJoin = "round";
  const F_: number[][] = [[-330, -84, 96], [-392, -26, 82], [-380, 36, 74], [-318, 92, 66]]; for (const pass of [0, 1]) { g.strokeStyle = g.fillStyle = pass ? "#07060f" : "#7f98e8"; const o = pass ? 0 : 13; g.lineWidth = 118 + o; g.beginPath(); g.moveTo(560, 130); g.quadraticCurveTo(240, 10, 0, 0); g.stroke(); g.beginPath(); g.ellipse(-20, 2, 96 + o / 2, 82 + o / 2, 0, 0, 7); g.fill();
    F_.forEach(([fx, fy, lift], i) => { const c = 0.5 + 0.5 * Math.sin(t * 2.1 + i * 0.9), tipx = fx + 34 * c, tipy = fy + 46 + 20 * c; g.lineWidth = 36 + o; g.beginPath(); g.moveTo(-40, fy * 0.62); g.quadraticCurveTo(fx * 0.62, fy - lift * (0.75 + 0.35 * c), tipx, tipy); g.stroke(); g.lineWidth = 17 + o; g.beginPath(); g.moveTo(tipx, tipy); g.lineTo(tipx - 24, tipy + 46); g.stroke(); }); } g.restore(); };
/** tape rewinding */
const tape = (t: number, a: number) => { const g = og; g.save(); for (let i = 0; i < 7; i++) { const h = (n: number) => { const q = Math.sin(Math.floor(t * 30) * 12.9 + i * 78.2 + n * 37.7) * 43758.5; return q - Math.floor(q); }, y = h(1) * 1920, hh = 8 + h(2) * 46; g.globalAlpha = 0.5 * a; g.drawImage(out, 0, y * K, W, hh * K, (h(3) - 0.5) * 190, y, 1080, hh); g.globalAlpha = 0.24 * a * h(4); g.fillStyle = "#e9efff"; g.fillRect(0, y, 1080, 5 + hh * 0.2); } g.globalAlpha = 0.16 * a; g.fillStyle = "#000"; for (let y = (t * 300) % 10; y < 1920; y += 10) g.fillRect(0, y, 1080, 4); g.restore(); g.save(); g.fillStyle = "#fff"; g.globalAlpha = a * (Math.floor(t * 6) % 3 ? 1 : 0.35); for (const x of [0, 62]) { g.beginPath(); g.moveTo(96 + x, 262); g.lineTo(158 + x, 224); g.lineTo(158 + x, 300); g.closePath(); g.fill(); } g.restore(); };
const pipD = canvas2(600, 900);
type Bro = { expr: Expr; ht?: number; look?: number; hands?: any; arm?: number[]; away?: -1 | 1; tilt?: number; lid?: number; creep?: number; bang?: number; z?: number };
/** the two brothers side by side; D > 1 = room for the pointing arms */
const duo = (t: number, l: Bro, r: Bro, o: { D?: number; m?: Partial<Look>; dark?: number; ex?: number; far?: number } = {}) => { const O = (o.D ?? 1) > 1 ? 1 : 0, D = o.D ?? 1, m = o.m ?? NIGHT, e = o.ex ?? 1; const p: any = m.pool ?? [0.5, 0.5, 0.5, 0.8], pl: any = [0.5, p[1], p[2] * 0.82, p[3]];
  closet(t, { open: O ? 1.42 : 0.8, face: true, x: 0.94 - 0.13 * O, ...l, z: O ? 0.16 : -0.28, look: l.look ?? 0, ht: l.ht ?? 0, hand: false, lit: "cool" }); G3({ pos: [161.0 - 0.06 * O, 1.34 - 0.1 * O, 0.98 + (o.far ?? 0) + (O ? 0.44 + 1.26 * (D - 1) : 0)], look: [160.955 - 0.02 * O, 1.24 - 0.12 * O, -0.28 + 0.44 * O], fov: 54, expo: 0.92 * e, vig: 0.6, pool: pl }, t, m); half(0, l.z ?? 1);
  const L = feedB(t, { ...r, z: 1.0 * D + (o.far ?? 0) - 0.05 * (r.bang ?? 0), x: 0, look: r.look ?? 0, ht: r.ht ?? 0 }); broP.m.position.x = 0; L.pos[0] = -40; if (O) { L.pos[0] += 0.07; L.look[0] += 0.07; } L.fov = 72; L.expo = 0.86 * e; L.vig = 0.7; G3({ ...L, pool: pl }, t, m); half(1, r.z ?? 1);
  if (o.dark) veil(o.dark); const g = og; g.save(); g.lineWidth = 12; g.strokeStyle = "#07050d"; g.beginPath(); g.moveTo(540, 0); g.lineTo(540, 1920); g.stroke(); g.restore(); };

const LIE = E(19) + 0.1, BIS = E(17) + 0.12, EN = E(24) + 0.5, LUNGE = E(7) + 0.12;
const render = (t: number): void => {
  let L: Look, M: Partial<Look> = NIGHT, hud: null | (() => void) = null; const P = (a: number, b: number) => clamp((t - a) / (b - a)), P3 = (a: V3, b: V3, k: number) => L3(a, b, k), lin = (a: number, b: number) => sm(a - (b - a) * 0.35, b + (b - a) * 0.35, t); ph2.visible = false; hwDoor.visible = true; lamps(null); footX = null; itEyes.forEach((e) => (e.visible = false)); gapDark.visible = false;
  const C0 = S(0) - 0.12, z2 = S(2) - 0.14, z7 = S(7) - 0.95, zq = S(16) - 0.12, zl = S(22) - 0.12;
  const cut = [C0, z2, z2, z2, z2, z7, z7, z7, S(8) - 0.12, S(9) - 0.12, WI(9, 7) - 0.12, S(10) - 0.14, WI(10, 7) - 0.1, S(12) - 0.14, S(12) - 0.14, S(13) - 0.12, S(14) - 0.08, zq, zq, S(17) - 0.12, S(19) + 0.015, zl, zl, zl, S(23) - 0.12, WI(23, 6) - 0.1, S(24) - 0.12, 1e9];
  if (t < C0) { // COLD OPEN: two brothers, A and B, from the very first frame
    const hm = WI(25, 8) - 0.03, bt = WI(25, 2) - 0.02, m1 = WI(25, 5) - 0.1, qa = WI(26, 0) - 0.04, qb = WI(26, 2) - 0.04, sn = eo(t * 0.9), fl = t > hm && t < hm + 0.17, A_ = t > qa && t < qb ? 1 : 0, B_ = t > qb ? 1 : 0, z = 1, far = lerp(0.3, 0.12, eo(t * 0.55)) - 0.03 * t;
    // scared, scared -> the smile sits on A -> it jumps to B -> dark -> on both. Nobody can tell who
    const evil = (r: number) => (t > hm ? 1 : t > m1 ? r : t > bt ? 1 - r : 0), since = t > hm ? t - hm : t > m1 ? t - m1 : t - bt, sw = [bt, m1].some((q) => t > q - 0.034 && t < q + 0.034);
    const face = (r: number) => { const ev = evil(r), lean = eo(Math.max(0, t - 0.28) * 1.1), u = eo(clamp(since) * 1.6), sg = r ? -1 : 1; return { expr: (ev ? "creepy" : "dread") as Expr, look: ev ? 0 : t < 0.3 ? 0 : t < bt ? 3 * sg : 3 * sg, facing: (ev || t < 0.3 ? 0 : sg) as any, ht: ev ? sg * lerp(-4, 14, u) : lerp(sg * 9, 0, sn) + 1.3 * Math.sin(t * 27 + r * 2) - sg * 7 * lean, tilt: ev ? 0 : -sg * 1.6 * lean, ...(r ? {} : { open: 1.5, x: 0.905 }), creep: ev ? Math.round(0.6 * u * 20) / 20 : 0, lid: 0, z: z + (r ? B_ * eo((t - qb) * 1.4) : A_ * eo((t - qa) * 1.4)) * 0.13 + 0.13 * ev * u }; };
    const kick = 10 * Math.exp(-Math.max(0, since) * 7) * (t > bt ? 1 : 0); og.save(); og.translate(kick * Math.sin(t * 44), kick * Math.cos(t * 37)); duo(t, face(0), face(1), { m: { ...BLOOD, tint: [1.08, 0.82, 0.84], pool: [0.5, 0.5, 0.62, 0.7] }, ex: sw ? 0.35 : 1.18, far }); og.restore();
    if (A_ || B_) { og.fillStyle = "rgba(5,3,12,.62)"; og.fillRect(A_ ? 546 : 0, 0, 534, 1920); }
    if (fl) { veil(0.93); grin2(540, 900, 5.2, 1, 1, 0.05 * jit(t)); }
    const L_ = (l: string, x: number, col: string, on: number, at: number) => { const g = og, k = (1 + 0.07 * Math.sin(t * 9)) * (1 + 0.38 * on * Math.exp(-Math.max(0, t - at) * 5)) * (on ? 1.18 : 1); g.save(); g.translate(x, 345); g.scale(k, k); g.fillStyle = col; g.strokeStyle = "#fff"; g.lineWidth = 13; g.shadowColor = "rgba(0,0,0,.7)"; g.shadowBlur = 40; g.beginPath(); g.arc(0, 0, 112, 0, 7); g.fill(); g.shadowBlur = 0; g.stroke(); g.fillStyle = "#fff"; g.font = "170px Cap"; g.textAlign = "center"; g.fillText(l, 0, 61); g.restore(); };
    if (!fl) { L_("A", 270, "#c4262c", A_, qa); L_("B", 810, "#2f6fd8", B_, qb); } return; }
  let n = 0; while (t >= cut[n + 1]) n++; const a = cut[n], b = Math.min(cut[n + 1], TM.dur), k = P(a, b), count = () => { const c = EN - t; if (c <= 5 && c > 0) { const s = Math.ceil(c), f = clamp(s - c), big = 1 + 0.2 * Math.exp(-f * 7); og.save(); og.translate(540, 250); og.scale(big, big); plain(String(s), 0, 62, 180, s <= 3 ? "#ff3b30" : "#ffffff"); og.restore(); } };
  if (n === 0) { // it is already in the house, and it is coming up the stairs
    const f1 = WI(0, 3) + 0.02, f2 = WI(0, 5) + 0.06, w = 0.12, off = (t > f1 && t < f1 + w) || (t > f2 && t < f2 + w), fl = off ? 0.13 : (t > f1 - 0.16 && t < f1 - 0.1) || (t > f2 - 0.2 && t < f2 - 0.14) ? 0.3 : 1, tq = Math.floor(t * 15) / 15, up = t > f2 + w * 0.5; show(st); down.intensity = 30 * fl; lampM.color.set("#ffd080").multiplyScalar(0.1 + 1.6 * fl);
    const s = up ? lerp(4.2, 2.15, eo((t - f2 - w * 0.5) * 0.75)) : lerp(12.2, 6.4, clamp((tq - a) / (f2 - a))) - (t > f1 + w * 0.5 ? 1.1 : 0), ph_ = ((tq - a) * 2.1) % 1, tw = Math.sin(Math.floor(t * 11) * 7.31), tilt = up ? lerp(26, -12, eo((t - f2) * 0.8)) : 9 * Math.sin(ph_ * Math.PI * 2) + (Math.abs(tw) > 0.78 ? 20 * Math.sign(tw) : 0), x = 0.06 * Math.sin(ph_ * Math.PI * 2), y = -0.18 * s + (up ? 0 : 0.05 * Math.abs(Math.sin(ph_ * Math.PI * 2))), z = -0.27 * s + 0.13;
    sil({ x, y, z, s: 1.1, tilt, eyes: 1, grin: Math.round(sm(f1 - 0.1, f2 + 0.45, t) * 20) / 20, phase: up ? undefined : Math.round(ph_ * 20) / 20 }); const hy = y + 1.62, c2 = up ? eo((t - f2) * 0.7) : 0;
    L = { pos: P3([40, 1.62, 1.2], [40, 1.46, 0.74], lin(a, b)), look: [40 + 0.4 * x, lerp(hy - 0.62, hy - 0.16, c2), z], fov: lerp(56, 50, P(a, b)), expo: 1.12, vig: 0.8, roll: 2.2 * Math.sin(t * 2.3) + (up ? 5 * Math.exp(-(t - f2) * 6) * jit(t) : 0) }; M = { ...NIGHT, sat: 0.85, tint: [0.98, 0.95, 1.04], pool: [0.5, 0.52, 0.62, 0.7] }; hud = () => veil(off ? 0.12 : 0); }
  else if (n === 1) { // you, and the feet behind your door
    const sh = 0.004 * jit(t); footX = [340 + 14 * Math.sin(t * 1.4), 570 + 14 * Math.sin(t * 1.4 + 0.3)]; room(t, { slit: 1, feet: 1, turn: 0.5 * sm(WI(1, 3), WI(1, 3) + 0.5, t) * (1 + 0.1 * Math.sin(t * 30)) }); phoneL.intensity = 0.5; heroC.set({ mode: "stand", expr: "dread", look: t > WI(1, 3) ? 2 : 0, facing: 0, headTilt: q5(-4 + 2 * Math.sin(t * 2)), hands: "cheeks", blink: blk(t) }, [0.12 + sh, 0, 1.35], "under"); L = { pos: P3([0.42, 0.8, 4.4], [0.46, 0.8, 3.85], lin(a, b)), look: P3([0.5, 0.68, 0], [0.52, 0.7, 0], k), fov: 52, expo: 1.15 }; M = { ...NIGHT, pool: [0.5, 0.5, 0.6, 0.75] }; hud = () => veil(0.55 * (1 - sm(0, 0.12, t - a))); }
  else if (n === 2) { room(t, { slit: 1, feet: 1, phone: 0.5 }); L = { pos: P3([-0.5, 0.62, 4.5], [-0.72, 0.26, 3.1], lin(a, b)), look: P3([-0.7, 0.5, 1], [-0.75, 0.3, 1], k), fov: 50, expo: 1.1 }; M = { ...NIGHT, mist: 0.1, haze: 0.4, pool: [0.5, 0.5, 0.52, 0.85] }; hud = () => opt("A", "UNDER THE BED", 540, 330, (t - a) / 0.2, REDC); }
  else if (n === 3) { // the long way to his door
    show(hw); lamps([1, 0.0, (Math.floor(t * 30) % 11 === 3 ? 0.3 : 0.8), 0.0]); hd.pivot.rotation.y = -0.5 * sm(a + 0.3, b, t); L = { pos: P3([120, 1.25, 1.7], [120, 1.25, -1.3], lin(a, b) * 0.9), look: [120, 1.12, -7.5], fov: 58, expo: 1.0, roll: 2 * Math.sin(t * 0.9) }; M = { ...NIGHT, sat: 0.8, tint: [0.98, 0.95, 1.0], pool: [0.5, 0.5, 0.62, 0.8] }; hud = () => opt("B", "BROTHER'S ROOM", 540, 330, (t - WI(1, 10)) / 0.2, "#23518f"); }
  else if (n === 4 && t > WI(2, 5) - 0.12 && t < S(3) - 0.12) { // from the room: your eyes in the dark. Then a second pair opens beside them
    const a4 = WI(2, 5) - 0.12, b4 = S(3) - 0.12, q = P(a4, b4), o2 = WI(2, 9) + 0.02, op = sm(o2, o2 + 0.45, t), bl = t > a4 + 0.5 && t < a4 + 0.58 ? 0.08 : 1; room(t, { slit: 1, feet: 0, phone: 0.35 }); gapDark.visible = true; bedEyes.forEach((e, i) => { e.visible = true; e.position.set(-0.98 + (i ? 0.06 : -0.06) + 0.0015 * jit(t), 0.15, 1.6); e.scale.set(0.9, 0.9 * bl, 1); }); itEyes.forEach((e, i) => { e.visible = op > 0; e.position.set(-0.58 + (i ? 0.092 : -0.092), 0.185 + (i ? 0.012 : -0.012), 1.45); e.scale.set(1, Math.max(0.04, op), 1); });
    L = { pos: P3([-0.6, 0.42, 4.1], [-0.75, 0.25, 3.2], sm(-0.3, 1.2, q)), look: P3([-0.76, 0.34, 1], [-0.76, 0.24, 1], q), fov: 46, expo: 0.95 }; M = { ...NIGHT, mist: 0.1, haze: 0, pool: [0.5, 0.5, 0.46, 0.88] }; }
  else if (n === 4) { // THE BED: you slide in, hold your breath, and the dark behind you opens its eyes
    hd.pivot.rotation.y = 0; const q = 1 - (1 - P(a - 0.12, a + 0.72)) ** 2.2, ey = WI(3, 3) - 0.05, te = WI(3, 4), fi = WI(3, 5) - 0.05, see = E(3) - 0.1, sn = sm(see, see + 0.35, t), br_ = Math.sin(t * 5.2) * (t < S(3) ? 1 : 0.3); underBed(t, { glow: -1, expr: t < WI(2, 5) ? "nervous" : t < see ? "nervous" : "dread", look: t < a + 0.8 ? 0 : t < see ? -1.5 + 1.5 * Math.sin(t * 0.9) : 3, facing: t > see ? 1 : 0, ht: t > see ? 5 * sn : -5 + 1.2 * br_, hx: lerp(-1.35, -0.3, q), kick: q < 1 ? Math.round(((t * 1.5) % 1) * 30) / 30 : 0, shake: t > see ? 1.2 : 0 }); heroU.m.scale.y += 0.012 * br_;
    monU.set({ mode: "prone", away: 1, expr: "creepy", headTilt: q5(lerp(20, -12, sm(ey, b, t))), blink: 0 }, [0.5, PR * 1.14 + 0.02 * sm(ey, b, t), lerp(-0.5, -0.12, sm(ey, b, t))], "mystery", Math.round(sm(te, te + 0.9, t) * 0.9 * 20) / 20, -10, 1.14); (monU.m.material as THREE.MeshBasicMaterial).color.setScalar(0.0 + sm(ey, ey + 0.7, t)); monU.m.visible = t > WI(2, 5);
    L = { pos: P3(P3([79.7, 0.5, 3.4], [79.86, 0.42, 2.7], lin(a, S(3))), [80.12, 0.36, 2.02], sm(S(3) - 0.3, b, t)), look: P3(P3([79.6, 0.34, 0], [79.85, 0.34, 0], lin(a, S(3))), [80.12, 0.36, 0], sm(S(3) - 0.3, b, t)), fov: 50, expo: lerp(1.75, 1.25, sm(a + 0.4, S(3), t)), roll: 5 * Math.exp(-(t - a) * 4) }; M = { ...NIGHT, pool: [0.5, 0.56, 0.44, 0.85] };
    hud = () => { fingers(610, 1150, 0.9, 0.94 * (1 - (1 - P(fi, fi + 1.1)) ** 2.2), t, P(fi, fi + 0.2)); veil(1 - sm(0, 0.18, t - a)); if (t > b - 0.12) veil(sm(b - 0.12, b - 0.02, t)); }; }
  else if (n === 5) { // a phone lights up. The face is gone
    const on = WI(4, 3) - 0.04, gl = t < on ? 0 : t < on + 0.06 ? 0.8 : t < on + 0.13 ? 0.1 : 0.9, turn = sm(on + 0.35, on + 0.65, t); underBed(t, { glow: gl, expr: "dread", look: t < on + 0.3 ? 0 : 3, facing: t > on + 0.35 ? 1 : 0, ht: 8 * turn, shake: 0.8 }); if (t < on) ubP.visible = false; L = { pos: P3([80.0, 0.4, 2.7], [80.08, 0.36, 2.2], lin(a, b)), look: P3([79.98, 0.3, 0], [80.05, 0.26, 0], k), fov: 50, expo: t < on ? 0.5 : 0.95 }; M = { ...NIGHT, pool: [0.56, 0.6, 0.42, 0.85] }; }
  else if (n === 6) { // his phone, and the hand that is still typing
    const ha = WI(5, 6) - 0.1, full = "Now you can't r", ts = ha + 0.4, nn = Math.floor(P(ts, b - 0.05) * full.length), ty = t > ts, tap = ty ? Math.sin(t * 19) : 0; underBed(t, { glow: 0.5, expr: "dread", look: 0, hx: -4 }); ubP.visible = false; ph2.visible = true; ph2.rotation.set(-0.06 + 0.008 * tap, lerp(-0.34, -0.02, lin(a, b)), lerp(0.12, 0.0, lin(a, b)) + 0.008 * tap);
    chat({ mine: true, clock: "2:48", t, typed: full.slice(0, nn), msgs: OLD.map((m) => ({ ...m, at: 0 })) }); const h = 1 - (1 - P(ha, ha + 0.7)) ** 3; claw.position.set(0.2 + 0.42 * (1 - h) + (ty ? 0.05 * Math.sin(t * 5) : 0), -0.52 - 0.34 * (1 - h) + 0.02 * tap, 0.07); claw.visible = t > ha;
    L = { pos: [80, lerp(0.76, 0.55, sm(ha - 0.2, ha + 0.9, t)), 2.0 + lerp(1.62, 1.22, lin(a, b))], look: [80, lerp(0.72, 0.52, sm(ha - 0.2, ha + 0.9, t)), 2.0], fov: 48, dof: 0.7, focus: 1.3, expo: 1.0 }; M = { ...NIGHT, sat: 0.85, pool: [0.5, 0.46, 0.62, 0.7] }; hud = () => veil(1 - sm(0, 0.14, t - a)); }
  else if (n === 7) { // it was never him. Then it turns to look at you
    if (t < LUNGE) { const tn = sm(a + 0.1, S(7) + 0.2, t), w = sm(S(7) - 0.1, LUNGE, t), tw = Math.sin(Math.floor(t * 12) * 5.17), jt = Math.abs(tw) > 0.8 ? 14 * Math.sign(tw) : 0; underBed(t, { glow: -1, expr: "dread", look: 3, facing: 1, ht: 6 + 0.8 * jit(t) * w, shake: 0.8 + 1.4 * w }); monU.set({ mode: "prone", away: 1, expr: "creepy", headTilt: q5(lerp(26, -30, tn) + jt * w), phase: Math.round(((t * 0.7) % 1) * 20) / 20, blink: 0 }, [lerp(0.6, 0.37, w), PR * 1.14 + 0.02 * w, lerp(-0.25, 0.16, w)], "mystery", Math.round(lerp(0.25, 1, w) * 20) / 20, -10, 1.14); (monU.m.material as THREE.MeshBasicMaterial).color.setScalar(sm(a, a + 0.3, t)); L = { pos: P3([80.0, 0.42, 2.6], [80.17, 0.36, 1.72], lin(a, LUNGE)), look: P3([80.02, 0.32, 0], [80.21, 0.35, 0], lin(a, LUNGE)), fov: 50, expo: 1.15, roll: -7 * w }; M = { ...NIGHT, pool: [0.54, 0.56, 0.46, 0.82] }; }
    else { const q = P(LUNGE, LUNGE + 0.2); underBed(t, { glow: 0.4, expr: "shock", look: 0, hx: -4 }); ubP.visible = false; monU.set({ mode: "prone", away: 1, expr: "creepy", headTilt: -8, blink: 0 }, [0.12 * (1 - q), PR * 1.14, 0.1 + 0.8 * q * q], "mystery", 1, -10, 1.14); (monU.m.material as THREE.MeshBasicMaterial).color.setScalar(1); L = { pos: [80, 0.36, 1.32], look: [80, 0.24, 0], fov: 54, roll: 6 * jit(t), expo: 1.3, glitch: 0.2 }; M = { ...NIGHT, pool: [0.5, 0.5, 0.8, 0.5] }; }
    hud = () => { const u = t - LUNGE - 0.2; if (u > 0) { veil(1); plain("YOU DIED", 540, 930, 150, "#c4161c", sm(0.03, 0.2, u), 10 + 12 * u); } }; }
  else if (n === 8) { const q = P(a + 0.12, b); if (t < a + 0.12) { veil(1); return; } render(lerp(LUNGE - 0.1, cut[0] + 0.45, sm(-0.15, 1.02, q))); tape(t, 1); return; }
  else if (n === 9) { // THE BROTHER'S ROOM: you run, and something in the hall is faster than you
    const sk = b - 0.5, v = (RUN.S * UM * RUN_CAD) / RUN.D, z0 = 0.2 + v * (sk - a) - 5.55, run = t < sk, d = Math.min(1, (t - sk) / 0.3), z = run ? z0 - v * (t - a) : z0 - v * (sk - a) - v * 0.3 * (d - (d * d) / 2), phs = (t - a) * RUN_CAD, rs = WI(9, 4) + 0.1;
    show(hw); hwSide(true); hwDoor.visible = false; hwOwn.visible = hwBro.visible = true; hwL.intensity = 2.6; heroH.m.rotation.y = Math.PI / 2; heroH.set({ side: true, gait: run ? "run" : "skid", phase: run ? phs % 1 : 0, stride: run ? 1 : Math.round(sm(-0.03, 0.12, t - sk) * 20) / 20, pose: run ? 0 : Math.round(0.42 * sm(0.2, 0.4, t - sk) * 20) / 20, expr: "dread" }, [0.1, 0.02 + (run ? 0.06 * Math.max(0, Math.cos(4 * Math.PI * (phs - RUN.D / 2 - 0.25))) ** 4 : 0), z], "under"); hbd.pivot.rotation.y = -1.25 * sm(b - 0.27, b - 0.02, t); hwFoot.visible = true; hwFoot.position.set(0.1, 0.022, z);
    const cz = z - 0.2 + (run ? 0 : 0.12 * d); L = { pos: [123.35, 1.0, cz], look: [120, 1.12, cz], fov: 47, vig: 0.8, expo: 1.15 }; if (t > rs && t < rs + 0.28 && Math.floor(t * 30) % 3 === 0) L.expo = 0.5; M = { ...NIGHT, sat: 0.8, tint: [0.95, 0.94, 1.04], pool: [0.5, 0.52, 0.5, 0.85] }; hud = () => { rush((t - rs) / 0.3); veil(1 - sm(0, 0.2, t - a)); }; }
  else if (n === 10) { show(br); cl.pivot.rotation.y = 0; L = { pos: P3([159.9, 1.6, 4.9], [159.2, 1.62, 3.1], lin(a, b)), look: P3([159.5, 0.95, 0.4], [159.0, 0.68, 0.9], lin(a, b)), fov: 56, expo: 0.8, roll: 2 - 4 * k }; M = { ...NIGHT, pool: [0.5, 0.55, 0.48, 0.85] }; hud = () => veil(1 - sm(0, 0.15, t - a)); }
  else if (n === 11) { // the closet opens by itself. Nobody. Then two eyes
    const o = WI(10, 3) - 0.05, ey = WI(10, 6) - 0.02; closet(t, { open: 0.5 * sm(o, o + 0.85, t) + 0.006 * Math.sin(t * 34) * (t > o && t < o + 0.9 ? 1 : 0), eyes: t > ey ? (t > ey + 0.42 && t < ey + 0.5 ? 0.06 : sm(ey, ey + 0.16, t)) : 0, x: 1.057 }); L = { pos: P3([160.95, 1.32, 4.0], [161.12, 1.36, 1.75], lin(a, b)), look: P3([161.0, 1.05, 0], [161.0, 1.28, 0], k), fov: 48, expo: 0.72, vig: 0.9 }; M = { ...NIGHT, pool: [0.5, 0.47, 0.42, 0.9] }; }
  else if (n === 12) { // your brother, whispering. The sleeve in the gap is red
    const y = a, w = S(11) - 0.08, gl = WI(11, 2) - 0.05, gb = WI(11, 5) - 0.02, u = eo((t - y) * 0.6), tell = t > E(11) + 0.04, lv = ENV.w[Math.round((t - ENV.a) * 30)] ?? 0;
    closet(t, { open: 0.5 + 0.02 * u, face: true, x: lerp(1.16, 0.92, u) - 0.02 * eo((t - w) * 0.5), expr: tell ? "neutral" : lv ? (lv > 1 ? "say2" : "say1") : "nervous", look: tell ? 0 : t > gl && t < gb ? -3 : 0, ht: tell ? 0 : (t > w ? -6 : 3) + (t > gl && t < gb ? 6 : 0) * eo((t - gl) * 0.7), hand: true, lit: "cool", tilt: -9 * (1 - u) + 1.2 * Math.sin(t * 2.4), hands: t > gl - 0.1 ? "shush" : undefined, arm: [eo((t - gl + 0.1) * 1.2)], lid: tell ? 0 : blk(t, [y + 0.5]) });
    L = { pos: P3([161.26, 1.36, 1.72], [161.13, 1.35, 0.86], lin(a, b)), look: P3([160.99, 1.24, -0.1], [160.98, 1.27, -0.2], k), fov: 46, expo: 0.95, roll: 2 - 5 * k, vig: 0.9 }; M = { ...NIGHT, pool: [0.5, 0.45, 0.42, 0.88] }; }
  else if (n === 13) { // one step toward him, seen from inside the closet
    const s0 = WI(12, 1), s1 = WI(12, 3) + 0.12, q = sm(s0, s1, t); show(br); heroR.set({ mode: q > 0 && q < 1 ? "stroll" : "stand", phase: q > 0 && q < 1 ? Math.round(q * 0.5 * 30) / 30 : 0, expr: "dread", look: 0, facing: 0, headTilt: q5(3 * Math.sin(t * 2)), blink: blk(t) }, [0.72, 0.02, 3.0 - 0.62 * q], "under"); L = { pos: P3([160.98, 1.22, 0.55], [160.96, 1.2, 0.75], lin(a, b)), look: [160.74, 1.09, 3], fov: 54, expo: 1.25 }; M = { ...NIGHT, pool: [0.5, 0.5, 0.42, 0.9] };
    hud = () => { const g = og; g.save(); for (const [x0, x1] of [[0, 250], [1080, 830]]) { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, "#04030a"); q.addColorStop(0.62, "#04030a"); q.addColorStop(1, "rgba(4,3,10,0)"); g.fillStyle = q; g.fillRect(Math.min(x0, x1), 0, 250, 1920); } g.restore(); }; }
  else if (n === 14) { const bz = WI(12, 7) - 0.06, sh = t > bz ? jit(t) * Math.exp(-((t - bz) % 0.5) * 5) * 0.8 : 0, up = 1 - eo((t - a) * 1.0); room(t, { slit: 0 }); ALERT(t, bz); L = phoneUp(k); ph.rotation.z += 0.022 * sh + 0.25 * up; ph.rotation.y += 0.4 * up; L.look[1] += 0.5 * up; L.pos[1] += 0.25 * up; L.pos[0] += 0.006 * sh; L.expo = t < bz ? 0.35 : 0.72; M = { ...NIGHT, sat: 0.8, pool: [0.5, 0.52, 0.52, 0.75] }; }
  else if (n === 15) { // someone, far away. The picture jumps. Nearer
    const j1 = WI(13, 2) + 0.05, j2 = WI(13, 5) + 0.1, sec = `02:53:${String(8 + Math.floor(t - a)).padStart(2, "0")} AM`, s = t < j1 ? 0 : t < j2 ? 1 : 2; L = feedB(t, { z: [9.2, 5.2, 2.7][s], x: [0.55, 0.28, 0.06][s], expr: "neutral", ht: [0, 8, -10][s] }); L.expo = 0.8; L.vig = 1.2; L.glitch = Math.max(cutG(t, a) * 0.8, cutG(t, j1), cutG(t, j2)); M = { ...NIGHT, sat: 0.55, tint: [0.86, 1.04, 0.98], pool: [0.5, 0.5, 0.62, 0.7], grain: 0.1 }; hud = () => feedHud(t, sec); }
  else if (n === 16) { // it is your brother
    const f = WI(14, 3) - 0.1, bg_ = WI(14, 4) - 0.08, sec = `02:53:${String(10 + Math.floor(t - a)).padStart(2, "0")} AM`; M = { ...NIGHT, sat: 0.62, tint: [0.88, 1.03, 0.99], pool: [0.5, 0.5, 0.58, 0.7], grain: 0.09 };
    if (t < f) L = feedB(t, { z: lerp(1.04, 0.92, k), expr: "dread", ht: 3 * Math.sin(t * 3), lid: blk(t, [a + 0.5]) }); else if (t < bg_) L = bareShot(t, 0.35 + 0.65 * sm(f, bg_, t)); else { const bb = BANG(t, bg_ + 0.1, 0.52); L = feedB(t, { z: 0.86 - 0.05 * bb, expr: Math.floor((t - bg_) / 0.52) % 2 ? "pained" : "shock", ht: 5 * Math.sin(t * 4), hands: "beg", arm: [0.5 + 0.5 * Math.sin(t * 15)], bang: 0.4 * bb }); L.fov = 74; }
    L.expo = 0.85; L.vig = 1.2; L.glitch = Math.max(cutG(t, a), cutG(t, f) * 0.7, cutG(t, bg_) * 0.7); hud = () => feedHud(t, sec); }
  else if (n === 17) { // only one of them is human
    const d = WI(15, 6) - 0.1, h = WI(15, 8) - 0.04, dk = t > h ? 0.94 : 0.55 * sm(d, h, t), z = 1 + 0.12 * lin(a, b), ti = 2.5 * Math.sin((t - a) * 2.2); duo(t, { expr: "neutral", ht: ti, z, lid: t > d ? 0 : blk(t) }, { expr: "neutral", ht: ti, z, lid: t > d ? 0 : blk(t) }, { dark: dk }); grin2(540, 900 + 30 * P(h, b), 3.4 + 1.6 * P(h, b), sm(h, h + 0.35, t), 0.25 + 0.75 * sm(h + 0.05, h + 0.75, t), 0.06 * Math.sin(t * 1.6)); return; }
  else if (n === 18) { // you ask them both
    const ask = WI(16, 5) - 0.05, talk = t > ask && t < E(16) - 0.06 && Math.floor((t - ask) / 0.12) % 2 === 0; L = feedB(t, { z: 1.0, expr: "neutral", ht: 0 }); L.fov = 66; L.expo = 0.8; D3({ ...NIGHT, ...L, pool: [0.5, 0.5, 0.9, 0.3] }, t); pipD.getContext("2d")!.drawImage(renderer.domElement, W * 0.16, H * 0.2, W * 0.68, W * 1.02, 0, 0, 600, 900);
    closet(t, { open: 0.78, face: true, x: 1.0, expr: "neutral", ht: 0, hand: true, lit: "cool" }); heroR.set({ mode: "stand", expr: talk ? "shock" : "nervous", look: t < ask ? (Math.floor((t - a) / 0.62) % 2 ? 3 : -3) : 0, facing: 0, headTilt: q5(t < ask ? (Math.floor((t - a) / 0.62) % 2 ? 4 : -4) : 2), blink: blk(t) }, [0.2, 0.02, 1.6], "under"); L = { pos: P3([160.42, 1.32, 5.1], [160.6, 1.27, 4.1], lin(a, b)), look: P3([160.58, 1.02, 0], [160.62, 1.05, 0], k), fov: 50, expo: 0.88 }; M = { ...NIGHT, pool: [0.52, 0.48, 0.5, 0.85] };
    hud = () => { const g = og, u = eo((t - a) * 0.7); g.save(); g.translate(250, lerp(2300, 1120, u) + 6 * Math.sin(t * 2)); g.rotate(-0.05); g.fillStyle = "#14151d"; g.strokeStyle = INK; g.lineWidth = 14; rr(g, -170, -260, 340, 520, 44); g.fill(); g.stroke(); g.save(); rr(g, -148, -236, 296, 472, 28); g.clip(); g.drawImage(pipD, 0, 0, 600, 900, -157, -236, 314, 472); g.restore(); g.fillStyle = "rgba(8,8,18,.72)"; g.fillRect(-148, -236, 296, 60); g.fillStyle = "#fff"; g.font = `bold 26px ${F}`; g.textAlign = "left"; g.fillText("FRONT DOOR", -124, -196); g.strokeStyle = INK; g.lineCap = "round"; for (const [w, c] of [[46, INK], [25, "#8f86a8"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; for (const y of [60, 118, 176]) { g.beginPath(); g.moveTo(178, y); g.lineTo(140, y + 4); g.stroke(); } g.beginPath(); g.moveTo(-186, 150); g.lineTo(-138, 96); g.stroke(); } g.restore(); }; }
  else if (n === 19) { // same word, same voice, same second. No blinking. Then the same smile
    const sp = t - BIS, op = (sp > 0 && sp < 0.24) || (sp > 0.33 && sp < 0.6), sm_ = WI(18, 5) - 0.04, g_ = sm(sm_, sm_ + 0.75, t), w2 = WI(18, 2), re = t - w2 - 0.05, mo = op || (re > 0 && re < 0.17) || (re > 0.26 && re < 0.5), z = 1 + 0.07 * lin(a, BIS) + 0.3 * lin(BIS, b), ti = q5(t < BIS ? 0 : 9 * sm(WI(18, 0), WI(18, 0) + 0.5, t) - 18 * sm(w2, w2 + 0.6, t) + 4 * g_), e: Expr = g_ > 0.02 ? "creepy" : mo ? "shock" : "neutral", c = Math.round(g_ * 0.55 * 20) / 20, lid = t < BIS - 0.4 ? blk(t) : 0;
    duo(t, { expr: e, ht: ti, tilt: ti * 0.3, z, creep: c, lid }, { expr: e, ht: ti, tilt: ti * 0.3, z, creep: c, lid }, { dark: 0.22 * g_ }); if (sp > 0 && t < WI(18, 0) - 0.06) for (const x of [270, 810]) plain("BISCUIT!", x, 1440, 84, "#fff", sp / 0.06); return; }
  else if (n === 20) { // they turn on each other
    const sp = t - LIE, yell = sp > 0 && sp < 0.9, m = Math.floor(sp / 0.1) % 2 === 0, pt = sp > -0.09, sh = sp > 0 ? Math.exp(-sp * 1.5) : 0, kk = pt ? eo((sp + 0.09) * 1.5) : 0, z = pt ? 1.06 + 0.1 * P(LIE, b) : 1.3 - 0.06 * k, tn = sm(a + 0.15, a + 0.75, t), e: Expr = yell ? (m ? "shock" : "pained") : tn > 0.4 ? "stern" : "neutral", ti = q5(pt ? 5 * jit(t) * sh : 5 * tn), ps: any = pt ? { hands: "point", arm: [q20(kk)] } : {}; og.save(); og.translate(10 * sh * jit(t), 8 * sh * jit(t * 1.7)); duo(t, { expr: e, look: 3 * tn, ht: ti, z, away: 1, tilt: pt ? 7 * kk : 0, ...ps }, { expr: e, look: -3 * tn, ht: -ti, z, away: -1, tilt: pt ? -7 * kk : 0, ...ps }, { D: pt ? 1.42 : 1, m: pt ? { ...BLOOD, tint: [1.1, 0.8, 0.82] } : NIGHT }); og.restore(); if (sp > 0) plain("HE'S LYING!", 540 + 8 * sh * jit(t), 1440, 150, "#ff3b30"); return; }
  else if (n === 21) { // one by one
    const T = [WI(20, 5) - 0.02, WI(20, 6) - 0.02, WI(20, 7) - 0.02, WI(20, 8) + 0.36], f = (i: number) => (t < T[i] - 0.1 ? 1 : t < T[i] - 0.05 ? 0.35 : t < T[i] ? 0.9 : 0), on = [0, 1, 2, 3].map(f), nd = on.filter((q) => q === 0).length; show(hw); lamps(on); heroH.m.rotation.y = 0; heroH.set({ mode: "stand", expr: "dread", look: t < T[0] ? 0 : (nd % 2 ? 3 : -3), facing: 0, headTilt: q5(3 * Math.sin(t * 2.4)), blink: blk(t) }, [0.12 + 0.003 * jit(t), 0.02, 0.0], nd >= 4 ? "sil" : nd >= 3 ? "under" : "cool"); L = { pos: P3([120, 1.4, 2.5], [120, 1.42, 1.75], lin(a, b)), look: P3([119.98, 1.22, -3], [120.04, 1.26, -3], k), fov: 54, expo: 1.0 - 0.1 * nd }; M = { ...NIGHT, sat: 0.85, tint: [1.02, 0.94, 0.98], pool: [0.5, 0.5, 0.66, 0.7] }; hud = () => veil(nd >= 4 ? 0.7 : 0); }
  else if (n === 22) { room(t, { slit: 0 }); phoneL.intensity = 0.3; heroC.set({ mode: "stand", expr: "dread", look: 0, facing: 0, headTilt: q5(2 * Math.sin(t * 3)), prop: "phone", blink: blk(t, [a + 0.6]) }, [0.35 + 0.003 * jit(t), 0, 2.2], "phone"); L = { pos: P3([0.35, 1.34, 4.1], [0.35, 1.4, 3.35], lin(a, b)), look: [0.35, 1.27, 2.2], fov: 48, expo: 0.95 }; M = { ...NIGHT, tint: [1.02, 0.88, 0.98], pool: [0.5, 0.5, 0.36, 0.95] }; hud = () => { veil(0.55 * (1 - sm(0, 0.25, t - a))); count(); }; }
  else if (n === 23) { // a torch moves slowly over both of them, head to toe
    const y = lerp(0.68, 0.36, sm(a + 0.35, b - 0.1, t)), m: Partial<Look> = { ...BLOOD, pool: [0.5, y, 0.23, 0.96] }; closet(t, { open: 0.86, face: true, x: 0.98, expr: "nervous", ht: 2 * Math.sin(t * 2), hand: true, lit: "cool", lid: 0 }); G3({ pos: [160.99, 1.02, 2.02], look: [160.965, 0.86, -0.28], fov: 52, expo: 1.35, vig: 0.4 }, t, m); half(0); L = bareShot(t, 0, { expr: "nervous", hands: undefined, headTilt: q5(2 * Math.sin(t * 2)) }); L.pos = [-40, 1.08, 0.2]; L.look = [-40, 0.96, 2.3]; L.fov = 59; L.vig = 0.4; L.expo = 1.2; G3(L, t, m); half(1); const g = og; g.save(); g.lineWidth = 12; g.strokeStyle = "#07050d"; g.beginPath(); g.moveTo(540, 0); g.lineTo(540, 1920); g.stroke(); g.restore(); count(); return; }
  else if (n === 24) { closet(t, { open: lerp(0.5, 0.95, sm(0, 1, k)), face: true, x: 0.96, expr: "nervous", ht: -6 + 2 * Math.sin(t * 4), hand: true, lit: "cool", hands: "beckon", arm: [0.5 + 0.5 * Math.sin((t - a) * 7)], lid: blk(t) }); L = { pos: P3([161.0, 1.2, 3.3], [161.1, 1.24, 2.1], lin(a, b)), look: P3([161.02, 1.2, 0], [161.04, 1.34, 0], k), fov: 52, expo: 0.95 }; M = { ...BLOOD, pool: [0.5, 0.48, 0.44, 0.88] }; hud = () => { opt("A", "CLOSET", 540, 460, (t - WI(23, 2)) / 0.15, REDC); count(); }; }
  else if (n === 25) { const bb = BANG(t, a + 0.05, 0.45); L = bareShot(t, 0, { hands: "bang", arm: fists(t, a + 0.05, 0.45).map(q20), expr: Math.floor((t - a) / 0.45) % 2 ? "pained" : "shock", headTilt: q5(3 * Math.sin(t * 3)) }); L.pos = [-40, 1.12 + 0.012 * bb, lerp(-0.1, 0.35, lin(a, b))]; L.look = [-40, lerp(1.16, 1.27, k), 2.3]; L.fov = 68; L.expo = 0.92; L.vig = 1.2; L.glitch = cutG(t, a); M = { ...BLOOD, tint: [1.06, 0.74, 0.76], pool: [0.5, 0.5, 0.5, 0.8], grain: 0.09 }; hud = () => { opt("B", "FRONT DOOR", 540, 460, (t - WI(23, 7)) / 0.15, "#23518f"); count(); }; }
  else { // choose. Zero. The lights go out and it smiles
    const off = t > EN, fl = !off && t > EN - 0.9 && Math.floor(t * 14) % 5 === 0 ? 0.6 : 0, hrt = 1 + 0.03 * Math.exp(-((EN - t) % 1 < 0 ? 0 : 1 - ((EN - t) % 1)) * 6), q = P(EN, TM.dur); if (off) { veil(1); grin2(540, 900, 4.4 + 2.8 * q * q, (t - EN) / 0.05, 0.35 + 0.65 * eo((t - EN) * 1.3), 0.03); return; }
    duo(t, { expr: "dread", ht: 2 * Math.sin(t * 3), hands: "beckon", arm: [q20(0.5 + 0.5 * Math.sin(t * 7))], lid: blk(t), z: hrt }, { expr: Math.floor((t - a) / 0.45) % 2 ? "pained" : "shock", ht: 3 * Math.sin(t * 3), hands: "bang", arm: fists(t, a + 0.1, 0.45), bang: 0.5 * BANG(t, a + 0.1, 0.45), z: hrt }, { m: BLOOD, dark: fl }); opt("A", "CLOSET", 270, 470, (t - WI(24, 0) + 0.05) / 0.12, REDC, 0.86); opt("B", "DOOR", 810, 470, (t - WI(24, 2) + 0.05) / 0.12, "#23518f", 0.86); count(); subBar(t - SUB); return; }
  G3(L, t, M); shot(); if (ub.visible || br.visible) motes(t, 0.28); hud?.();
};
const overlay = (t: number) => { const inA = sm(S(2) - 0.05, S(2) + 0.3, t) * (t < LUNGE ? 1 : 0), inB = sm(S(9), S(9) + 0.3, t) * (1 - sm(S(22) - 0.3, S(22) - 0.1, t)) * (t > S(12) - 0.14 && t < S(16) - 0.12 ? 0 : 1); if (t < S(8) - 0.12) pill("YOU CHOSE: THE BED", "#c4262c", inA); else pill("YOU CHOSE: BROTHER'S ROOM", "#3b82f0", inB); };
// ---------------------------------------------------------------- captions: small, plain, always in the same place
type Chunk = { a: number; b: number; ws: { w: string; t: number }[]; whisper: number; l: number };
const CH: Chunk[] = [];
{
  let cur: Chunk | null = null, len = 0, pl = -1, raw = "";
  for (const w of TM1.words as any[]) { if (w.x || [1, 2, 14, 15].includes(w.l)) continue; const nw = w.w.length; if (!cur || w.l !== pl || cur.ws.length >= 4 || len + nw > 17 || /[.,:?!]$/.test(raw)) { cur = { a: w.t, b: 0, ws: [], whisper: (TM1.lines as any)[w.l].whisper, l: w.l }; CH.push(cur); len = 0; }
    cur.ws.push({ w: w.w.replace(/[.,:]+$/, "").toUpperCase(), t: w.t }); len += nw + 1; cur.b = TM1.lines[w.l].b + 0.16; pl = w.l; raw = w.w; }
  CH.forEach((c, i) => { if (i + 1 < CH.length) c.b = Math.min(c.b, CH[i + 1].a); });
}
const HOT = /^(FINGERS|NOT|CLOSET|DOOR|WHISPERS|REAL|TOO|GRABS|RUN|LOCK|SHAKING|WRONG|YOURS|WAITING|HIDE|ALIVE|HANDS|NOBODY)\??$/;
const captions = (t: number) => {
  if (t > (CC as any).end - 0.1) return; const c = CH.find((q) => t >= (q.a < 0.2 ? 0 : q.a - 0.02) && t < q.b); if (!c) return; const g = og, k = c.l === 25 && c.a < 0.2 ? 1 : clamp((t - c.a + 0.02) / 0.08); g.save(); g.font = "124px Cap"; g.textAlign = "left"; g.lineJoin = "round"; g.globalAlpha = k;
  const sp = 30, ws = c.ws.map((w) => g.measureText(w.w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1), fit = Math.min(1, 940 / tot); g.translate(540 + (c.whisper ? 1.5 * jit(t) : 0), 1430); g.scale(fit, fit); let x = -tot / 2;
  c.ws.forEach((w, i) => { g.lineWidth = 15; g.shadowColor = "rgba(0,0,0,.85)"; g.shadowBlur = 34; g.strokeStyle = "#07050d"; g.strokeText(w.w, x, 0); g.shadowBlur = 0; g.fillStyle = c.whisper || (HOT.test(w.w) && t > w.t - 0.03) ? "#ff2c22" : "#ffffff"; g.fillText(w.w, x, 0); x += ws[i] + sp; }); g.restore();
};
(window as any).init = async () => { const f = new FontFace("Cap", `url(${fontUrl})`); await f.load(); (document as any).fonts.add(f); avatar.src = avatarUrl; await avatar.decode(); };
const HITS: [number, number][] = [[WI(25, 8) - 0.03, 1], [WI(0, 5) + 0.12, 1.1], [LUNGE, 1.3], [LIE, 1], [EN, 1]];
const post = (t: number) => { const g = og; let z = 0; for (const [a, k] of HITS) if (t >= a && t < a + 0.16) z = Math.max(z, k * (1 - (t - a) / 0.16)); if (z > 0.05) { g.save(); for (let i = 1; i <= 5; i++) { const k = 1 + 0.016 * z; g.globalAlpha = 0.42; g.drawImage(out, 0, 0, out.width, out.height, 540 - 540 * k, 860 - 860 * k, 1080 * k, 1920 * k); } g.restore(); } };
(window as any).renderFrame = (f: number, q = 0.95) => { const t = (f + 0.5) / FPS; og.setTransform(K, 0, 0, K, 0, 0); og.globalAlpha = 1; og.fillStyle = "#05030c"; og.fillRect(0, 0, 1080, 1920); render(t); post(t); overlay(t); captions(t); return out.toDataURL("image/jpeg", q); };

const W1 = (l: number, i: number) => TM1.words.filter((w: any) => w.l === l)[i].t, LX = TM1.lines as any[], C0 = CC as any;
const count = (t: number, l: number, l6: number, end: number, y: number) => { const g = og; for (let k = 0; k < 6; k++) { const a = k < 5 ? W1(l, k) - 0.04 : LX[l6].a - 0.04, b = k < 4 ? W1(l, k + 1) - 0.04 : k === 4 ? LX[l6].a - 0.04 : end; if (t < a || t >= b) continue; const u = t - a, six = k === 5, z = (six ? 1.5 : 1) * (1 + (six ? 0.9 : 0.55) * Math.exp(-u * 15)), sh = six ? 9 * Math.exp(-u * 4) : 0; g.save(); g.translate(540 + sh * Math.sin(t * 70), y + sh * Math.cos(t * 61)); g.scale(z, z); plain(String(k + 1), 0, 95, 270, six ? "#ff2c22" : "#ffffff", Math.min(1, u / 0.05, k === 4 ? (b - t) / 0.15 + 0.2 : 1)); g.restore(); } };
(window as any).ovl = (f: number) => { const t = (f + 0.5) / FPS, g = og; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(K, 0, 0, K, 0, 0); g.globalAlpha = 1;
  const io = (a: number, b: number) => Math.min((t - a) / 0.14, (b - t) / 0.14);
  if (t < C0.lun) pill("YOU CHOSE: THE CLOSET", "#c4262c", io(C0.cl1 + 0.1, C0.lun)); else if (t < C0.b1) pill("YOU CHOSE: THE FRONT DOOR", "#3b82f0", io(C0.en + 0.1, C0.b1));
  if (t > C0.dead && t < C0.rw) plain("YOU DIED", 540, 960, 210, "#d3141a", (t - C0.dead) / 0.12, 6 + 10 * (t - C0.dead));
  count(t, 1, 2, LX[3].a - 0.12, 330); count(t, 14, 15, C0.b5 - 0.05, 330);
  if (t >= C0.b6 && t < C0.b7) { const b = W1(17, 4) - 0.05; if (t < b) opt("A", "SHOW HIM", 540, 330, (t - W1(17, 2)) / 0.12, "#c4262c"); else opt("B", "HIDE IT", 540, 330, (t - W1(17, 6)) / 0.12, "#23518f"); }
  if (t >= C0.b7) { opt("A", "SHOW HIM", 280, 470, (t - W1(18, 0) + 0.05) / 0.12, "#c4262c", 0.84); opt("B", "HIDE IT", 800, 470, (t - W1(18, 2) + 0.05) / 0.12, "#23518f", 0.84); g.save(); g.translate(0, 66); subBar(t - W1(18, 3) + 0.05); g.restore();
    const cd = C0.end - t; if (cd <= 3) { const q = Math.ceil(cd), fr = clamp(q - cd), big = 1 + 0.2 * Math.exp(-fr * 7); g.save(); g.translate(540, 250); g.scale(big, big); plain(String(q), 0, 62, 190, "#ff3b30"); g.restore(); } }
  g.save(); if (t > W1(18, 3) - 0.06) g.translate(0, 58); captions(t); g.restore(); return out.toDataURL("image/png"); };
(window as any).ready = true;
