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
const hwBro = new THREE.Group(); hwBro.position.set(-0.84, 0, -6.3); hwBro.rotation.y = Math.PI / 2; hw.add(hwBro); frame(hwBro, -0.43, 0.02, 0.86, 2.03, "#c9d2e4"); makeDoor(hwBro, -0.43, 0.02, 0.86, 2.03, "#5f9a78", "#4a7d60");
const hwFoot = blob(hw); hwFoot.rotation.z = Math.PI / 2;
const puffT = paint(200, 200, (g) => { const p = new Pen(g); p.ol = 10; for (const [x, y, q] of [[70, 120, 44], [128, 116, 50], [98, 78, 46]]) p.dot(x, y, q + 9, INK); for (const [x, y, q] of [[70, 120, 44], [128, 116, 50], [98, 78, 46]]) p.dot(x, y, q, "#c9cdf0"); });
const puffs = [0, 1, 2, 3].map(() => { const m = soft(plane(0.24, 0.24, new THREE.MeshBasicMaterial({ map: puffT, transparent: true, depthWrite: false }), [0, 0, 0], hw)); m.rotation.y = Math.PI / 2; return m; });
const ubPf = [0, 1, 2, 3, 4, 5].map(() => soft(plane(0.24, 0.24, new THREE.MeshBasicMaterial({ map: puffT, transparent: true, depthWrite: false }), [0, 0, 0], ub)));
const RUN_CAD = 2.6;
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
  mesh(new THREE.SphereGeometry(0.13, 24, 16), mat("#e8553f"), [0.25, 0.13, 0.6], br); const rug = cyl(0.75, 0.75, 0.02, "#e0a94a", [0.75, 0.012, 1.9], br, 48); rug.scale.z = 0.7;
  frame(br, 0.5, 0.02, 1.12, 2.03, "#dfe5f2"); box([1.5, 2.4, 0.02], new THREE.MeshBasicMaterial({ color: "#04050d" }), [1.06, 1.2, -0.9], br);
  hemi(br, 1.2); const m = new THREE.PointLight("#9db8ff", 11, 9, 1.4); m.position.set(-0.7, 2.2, 3.4); br.add(m); const m3 = new THREE.PointLight("#ffd9a8", 1.6, 4.5, 1.4); m3.position.set(1.3, 1.7, 2.4); br.add(m3);
}
const louv = (g: THREE.Object3D, x: number, w: number) => { for (let i = 0; i < 9; i++) box([w * 0.7, 0.05, 0.025], "#edc587", [x, 1.1 + i * 0.092, 0.036], g, 0.006).rotation.x = 0.5; };
const cl = makeDoor(br, 0.5, 0, 0.56, 2.03, "#e0ac68", "#bb8648", false); louv(cl.pivot, 0.28, 0.56);
{ const R = new THREE.Group(); R.position.set(1.06, 0, 0); br.add(R); box([0.56, 2.03, 0.05], "#e0ac68", [0.28, 1.035, 0], R); box([0.39, 0.73, 0.02], "#bb8648", [0.28, 0.61, 0.022], R, 0.008); box([0.32, 0.63, 0.02], "#e0ac68", [0.28, 0.61, 0.032], R, 0.008); louv(R, 0.28, 0.56); mesh(new THREE.SphereGeometry(0.036, 24, 16), mat("#e3b851"), [0.07, 0.974, 0.09], R); }
// hand curled round the closet door. The cuff is RED: a clue
const cuff = (() => { const c = canvas2(700, 500), p = new Pen(c.getContext("2d")!); p.ol = 20; p.poly([[690, 170], [690, 400], [430, 370], [420, 200]], RED); p.dot(340, 285, 78); for (const y of [215, 265, 315, 360]) p.stroke([[330, 285], [205, y]], 44); const m = plane(0.25, 0.18, new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, alphaTest: 0.35, color: "#8f98d8" }), [0, 0, 0], br); m.userData.char = true; m.castShadow = false; return m; })();
const sleeve = new THREE.Group(); br.add(sleeve); { const C = (rd: number, c: string, side: THREE.Side) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rd, rd * 0.86, 1, 28), new THREE.MeshBasicMaterial({ color: c, side })); m.rotation.z = -Math.PI / 2; m.userData.char = true; sleeve.add(m); }; C(0.062, INK, THREE.BackSide); C(0.05, "#527a63", THREE.FrontSide); }
const clEyes = [0, 1].map(() => { const g = new THREE.Group(); br.add(g); soft(mesh(new THREE.CircleGeometry(0.03, 24), glow("#ffffff", 1), [0, 0, 0], g)); soft(mesh(new THREE.CircleGeometry(0.009, 16), glow("#05030c"), [0, 0, 0.004], g)); return g; });
const zb = [0, 1, 2, 3, 4].map(() => soft(plane(0.3, 0.3, new THREE.MeshBasicMaterial({ map: zT, transparent: true, depthWrite: false }), [0, 0, 0], scene)));

const BRO: Outfit = { jacket: "#8cc56a", pants: "#6fa655", boots: "#ffe2c2", hat: "hair", hair: "#d9752f", buttons: "#f1efe6", bare: true };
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
  g.font = `900 330px ${F}`; g.lineWidth = 34; g.strokeStyle = INK; g.strokeText(l, 0, 112); g.fillStyle = "#fff"; g.fillText(l, 0, 112);
  g.font = `900 92px ${F}`; g.lineWidth = 26; txt.forEach((q, i) => { g.strokeText(q, 0, 330 + i * 104); g.fillText(q, 0, 330 + i * 104); }); g.restore();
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
const feedB = (t: number, o: { z: number; expr: Expr; ht: number; look?: number; bang?: number; hands?: boolean; x?: number }): Look => { show(porch); porch.getObjectByName("cone")!.visible = true; porchL.intensity = 5; broP.set({ mode: "stand", expr: o.expr, look: o.look ?? 0, facing: 0, headTilt: q5(o.ht), hands: o.hands ? "cheeks" : undefined, blink: 0 }, [(o.x ?? 0) + 0.006 * jit(t), 0, o.z], "feed"); footP.visible = true; footP.position.set(o.x ?? 0, 0.012, o.z); const b = o.bang ?? 0; return { pos: [-40 + 0.012 * b * jit(t), 1.38 + 0.02 * b, 0.05], look: [-40, 1.33, 3], fov: 80, feed: 1, vig: 1.1, roll: 1.6 * b * jit(t), expo: 1.05 }; };
/** the brother head to toe on the porch, hopping from one cold bare foot to the other; z = push in on the feet */
const bareShot = (t: number, z: number): Look => { const h = Math.sin(t * 13); feedB(t, { z: 2.3, expr: "shock", ht: 5 * Math.sin(t * 6.5), hands: true }); broP.set({ mode: "stand", expr: "shock", look: 0, facing: 0, headTilt: q5(5 * Math.sin(t * 6.5)), hands: "cheeks", blink: 0, hop: Math.round(h * 8) / 8 }, [0.02 * h, 0.012 * Math.abs(h), 2.3], "feed"); return { pos: L3([-40, 0.95, 0.1], [-40, 0.6, 0.62], z), look: L3([-40, 0.55, 2.3], [-40, 0.24, 2.3], z), fov: 58, feed: 1, vig: 1.1, expo: 1.1 }; };
const BANG = (t: number, a: number, per = 0.36) => { const s = (t - a) % per; return t < a ? 0 : Math.exp(-s * 14); };
/** the closet: open 0..1, brother behind it */
const closet = (t: number, o: { open: number; face?: boolean; eyes?: number; expr?: Expr; creep?: number; x?: number; ht?: number; hand?: boolean; lit?: Lit }) => {
  show(br); cl.pivot.rotation.y = -1.15 * o.open; if (o.hand) { cuff.visible = true; const a = 1.15 * o.open; cuff.position.set(0.5 + 0.56 * Math.cos(a) + 0.012, 1.03, 0.56 * Math.sin(a) + 0.05); sleeve.visible = true; const A = cuff.position.clone().add(new THREE.Vector3(0.09, 0, -0.012)), B = new THREE.Vector3((o.x ?? 1) + 0.15, 1.02, -0.26), d = B.clone().sub(A), n = d.length(); sleeve.position.copy(A).addScaledVector(d, 0.5); sleeve.scale.set(n, 1, 1); sleeve.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize()); }
  if (o.face) broR.set({ mode: "stand", expr: o.expr ?? "neutral", look: 0, facing: 0, headTilt: q5(o.ht ?? 0), blink: 0 }, [o.x ?? 1.0, -0.12, -0.28], o.lit ?? "closet", o.creep ?? 0);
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
  g.save(); g.beginPath(); g.arc(152, 0, 86, 0, 7); g.clip(); g.drawImage(avatar, 66, -86, 172, 172); g.restore(); g.lineWidth = 9; g.beginPath(); g.arc(152, 0, 86, 0, 7); g.stroke();
  g.save(); g.translate(545, 0); const p = pr(S1); g.scale(p, p); g.fillStyle = subbed ? "#2b2f45" : "#ff1f2d"; rr(g, -283, -72, 566, 144, 72); g.fill(); g.lineWidth = 9; g.stroke(); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = subbed ? "72px Cap" : "56px Cap"; g.fillText(subbed ? "SUBSCRIBED!" : "SUBSCRIBE FOR PART 3", 0, subbed ? 25 : 20); g.restore();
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
type Who = { expr: Expr; ht?: number; z?: number; bang?: number; look?: number };
const faces = (t: number, l: Who, rr_: Who, dim = [0, 0]) => {
  closet(t, { open: 0.8, face: true, x: 0.94, expr: l.expr, ht: l.ht ?? 0, hand: false, lit: "cool" }); draw3D({ pos: [161.0, 1.34, 0.98], look: [160.955, 1.24, -0.28], fov: 54, expo: 1.35, vig: 0.5 }, t); half(0, l.z ?? 1);
  const b = rr_.bang ?? 0, L = feedB(t, { z: 1.0 - 0.05 * b, expr: rr_.expr, ht: rr_.ht ?? 0, bang: b }); if (!b) { broP.m.position.x = 0; L.pos[0] = -40; } L.fov = 72; L.expo = 1.15; L.vig = 0.5; draw3D(L, t); half(1, rr_.z ?? 1);
  dim.forEach((d, i) => { if (d > 0) { og.fillStyle = `rgba(6,5,22,${d})`; og.fillRect(i * 540, 0, 540, 1920); } }); crackLine(t);
};
/** glowing eyes and teeth in the dark, drawn flat */
const grin2 = (x: number, y: number, s: number, a: number, k: number, rot = 0) => { if (a <= 0) return; const g = og; g.save(); g.globalAlpha = clamp(a); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.shadowColor = "#dff3ff"; g.shadowBlur = 70; g.fillStyle = "#fff"; for (const e of [-33, 33]) { g.beginPath(); g.arc(e, -58, 12, 0, 7); g.fill(); g.fill(); }
  const Wd = 66, N = 9, up = (q: number) => 14 - 26 * q * q * k, lo = (q: number) => up(q) + 40 * k * (1 - q * q) + 1; for (let i = 0; i < N; i++) { const q0 = -1 + (2 * i) / N, q1 = q0 + 2 / N, m = (q0 + q1) / 2, h = lo(m) - up(m); g.beginPath(); g.moveTo(q0 * Wd + 0.7, up(q0)); g.lineTo(q1 * Wd - 0.7, up(q1)); g.lineTo(m * Wd, up(m) + h * 0.74); g.closePath(); g.fill(); if (i < N - 1) { const c = q1, hh = lo(c) - up(c); g.beginPath(); g.moveTo(m * Wd + 1.2, lo(m)); g.lineTo((m + 2 / N) * Wd - 1.2, lo(m + 2 / N)); g.lineTo(c * Wd, lo(c) - hh * 0.62); g.closePath(); g.fill(); } } g.restore(); };
const lens = (x: number, y: number, R: number, z: number) => { const g = og; g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.clip(); const sw = (2 * R) / z; g.drawImage(out, (x - sw / 2) * K, (y - sw / 2) * K, sw * K, sw * K, x - R, y - R, 2 * R, 2 * R); g.restore(); g.save(); g.lineCap = "round"; for (const [w, c] of [[44, INK], [22, "#ffd83d"]] as [number, string][]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x + R * 0.74, y + R * 0.74); g.lineTo(x + R * 1.35, y + R * 1.35); g.stroke(); g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke(); } g.restore(); };
const pipC = canvas2(600, 900);
const render = (t: number) => {
  let L: Look, hud: null | (() => void) = null; const P = (a: number, b: number) => clamp((t - a) / (b - a)), P3 = (a: V3, b: V3, k: number) => L3(a, b, k); ph2.visible = false; hwDoor.visible = true;
  const c4 = S(1) - 0.12, c5 = S(2) - 0.12, c7 = WI(4, 2) - 0.02, c8 = S(5) - 0.14, c9 = S(6) - 0.08, cb = S(7) - 0.12, k3 = S(12) - 0.12, k6 = S(13) - 0.12, k7 = S(14) - 0.1, k9 = S(16) - 0.08, k10 = S(17) - 0.1, k11 = S(18) - 0.08, k12 = S(19) - 0.08;
  if (t < c4) { // HOOK: he dives under the bed at the camera, thinks he is safe, and something leans in
    const st0 = 0.44, q = clamp(t / st0), e = 1 - (1 - q) ** 2.6, u = Math.max(0, t - st0), gr = WI(0, 10) - 0.08, z = eo(t - gr), dk = sm(1.22, gr - 0.04, t), br_ = Math.sin(Math.PI * P(0.74, 1.3)), sq = t < st0 ? 0 : Math.exp(-u * 8) * Math.cos(u * 23) * 0.15;
    show(ub); ubR.visible = true; ubBack.forEach((o) => (o.visible = false)); ph2.visible = false; ubP.visible = ubG.visible = false; ubL.intensity = 0; ubDoor.scale.x = Math.max(0.001, 1 - dk); ubDoor.position.x = -0.62 + 0.5 * (1 - dk); ubDL.intensity = 26 * (1 - dk); for (const g of [ubGl, ubSp]) (g.material as THREE.MeshBasicMaterial).opacity = 1 - dk;
    const hx = lerp(0.02, -0.25, e) - 0.03 * z, hz = lerp(-1.35, 0.42, e) + 0.07 * Math.exp(-u * 7) * Math.sin(u * 16);
    heroU.set({ mode: "prone", away: -1, phase: t < st0 ? Math.round(((t * 2.4) % 1) * 30) / 30 : 0, expr: t < 0.6 ? "shock" : t < 0.74 ? "nervous" : t < 1.14 ? "whistle" : t < 1.42 ? "smile_closed" : t < gr ? "nervous" : "dread", look: t < gr ? 0 : -2, facing: t < gr ? 0 : -1, headTilt: q5(t < st0 ? -10 + 4 * q : 9 * Math.exp(-u * 5) * Math.cos(u * 15) + 4 * br_ - 5 * z), blink: 0 }, [hx + 0.007 * z * jit(t), PR + 0.16 * (1 - q) ** 2, hz], dk > 0.8 ? "under" : "cool");
    heroU.m.scale.set(1 + sq + 0.03 * br_ - (t < st0 ? 0.07 * (1 - q) : 0), 1 - sq - 0.06 * br_ + (t < st0 ? 0.1 * (1 - q) : 0) + pop(t, gr), 1);
    const ml = sm(0.55, 1.35, t); monU.set({ mode: "prone", away: 1, expr: "creepy", headTilt: q5(lerp(12, -13, ml) - 8 * z + 2.5 * z * Math.sin((t - gr) * 9)), blink: 0 }, [lerp(0.55, 0.47, ml) - 0.13 * z, PR * lerp(1.06, 1.24, z) + 0.05 * Math.exp(-Math.max(0, t - gr) * 9) * z, lerp(-0.2, 0.2, z)], "mystery", t < gr ? Math.round((0.5 - 0.15 * ml) * 20) / 20 : Math.round(lerp(0.4, 1, z) * 20) / 20, -10, lerp(1.06, 1.24, z));
    ubPf.forEach((p, i) => { const sd = i % 2 ? 1 : -1, breath = i > 3, t0 = breath ? 0.8 + (i - 4) * 0.12 : st0 - 0.05 + 0.035 * Math.floor(i / 2), g = (t - t0) / (breath ? 0.5 : 0.42); p.visible = g > 0 && g < 1; if (!p.visible) return; const k = 1 - (1 - g) ** 2; if (breath) { p.position.set(hx + 0.02 + 0.16 * k, 0.24 - 0.05 * k, hz + 0.1 + 0.2 * k); p.scale.setScalar(0.25 + 0.5 * k); } else { p.position.set(hx + sd * (0.3 + 0.3 * k + 0.08 * Math.floor(i / 2)), 0.05 + 0.13 * k, hz + 0.1); p.scale.setScalar(0.5 + 1.0 * k); } (p.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - g); });
    const hit = Math.exp(-u * 9) * (t < st0 ? 0 : 1), hz2 = 0.012 * Math.exp(-Math.max(0, t - gr) * 5) * z; L = { pos: P3([80.08 + 0.01 * hit * jit(t), 0.3 + 0.035 * hit * jit(t), 2.46 - 0.12 * P(0, gr)], [80.09 + hz2 * jit(t), 0.33, 2.14 - 0.2 * P(gr, c4)], z), look: P3([80.07, 0.46, 0], [80.1, 0.44, 0], z), fov: 56, expo: lerp(1.55, 1.25, dk), vig: 0.7, roll: 2.4 * hit * jit(t) - 5 * z, glitch: t > gr && t < gr + 0.07 ? 0.5 : 0 };
    hud = () => { const g = og; if (t < st0) { g.save(); g.translate(540, 1010); g.lineCap = "round"; for (let i = 0; i < 30; i++) { const a = i * 2.399 + 0.6 * Math.floor(t * 15), r0 = 560 + ((i * 137) % 260) + 200 * q, l = (190 + ((i * 71) % 220)) * (1 - 0.4 * q); g.globalAlpha = 0.62 * (1 - q * q); g.strokeStyle = i % 3 ? "#dfe9ff" : "#ffd9a0"; g.lineWidth = 5 + (i % 4) * 3; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 1.25); g.lineTo(Math.cos(a) * (r0 + l), Math.sin(a) * (r0 + l) * 1.25); g.stroke(); } g.restore(); }
      const wa = WI(0, 3) - 0.04; if (t < 1.52) { const o = 700 * sm(1.4, 1.52, t); card("A", ["HIDE UNDER THE BED"], 540, 390 - o, t + 0.4, 0.76, CA, t > wa ? 0.2 * Math.exp(-(t - wa) * 9) : 0); tagHud("YOU CHOSE", -262 - o); } veil(sm(c4 - 0.07, c4, t)); }; }
  else if (t < c5) { // under the bed; blue light beside you
    const on = WI(1, 2) - 0.03, gl = t < on ? 0 : t < on + 0.07 ? 1 : t < on + 0.14 ? 0.15 : 1, k = P(c4, c5), turn = t > WI(1, 4) - 0.1; underBed(t, { glow: gl, expr: t < on ? "nervous" : "dread", look: turn ? 3 : t < on ? -1.5 : 0, facing: turn ? 1 : 0, ht: turn ? 7 * sm(0, 0.2, t - WI(1, 4) + 0.1) : -4, pop: on, shake: gl, mon: 1, grin: 0, monX: 0.6, monZ: -0.35, kick: Math.round(0.25 * Math.sin(t * 5) * 20) / 20 });
    const pn = sm(on - 0.1, on + 0.5, t); L = { pos: P3([79.62, 0.52, 3.3], [80.06, 0.5, 2.75 - 0.25 * k], pn), look: P3([79.55, 0.33, 0], [80.08, 0.3, 0], pn), fov: 50, expo: t < on ? 1.5 : 1.2 }; hud = () => veil(1 - sm(0, 0.25, t - c4)); }
  else if (t < c7) { // the brother's phone, still being typed on
    const ha = S(3) - 0.05, sent = S(4) + 0.02, full = "Now you can't run", n = Math.floor(clamp((t - WI(3, 2)) / (sent - WI(3, 2) - 0.1)) * full.length), k = P(c5, c7); underBed(t, { glow: 0.5, expr: "dread", look: 0, hx: -4 }); ubP.visible = false; ph2.visible = true; ph2.rotation.set(-0.06, lerp(-0.2, 0.05, k), lerp(0.09, 0.02, k));
    chat({ mine: true, clock: "2:48", t, typed: t < sent ? full.slice(0, n) : "", msgs: [...OLD.map((m) => ({ ...m, at: 0 })), { me: true, s: ["Now you", "can't run."], at: sent }] }); const h = sm(ha, ha + 0.35, t), ty = t > WI(3, 2) && t < sent; claw.position.set(0.2 + 0.4 * (1 - h) + (ty ? 0.05 * Math.sin(t * 9) : 0), -0.52 - 0.4 * (1 - h) + (ty ? 0.022 * Math.sin(t * 27) : 0), 0.07); claw.visible = t > ha;
    L = { pos: [80, lerp(0.7, 0.55, sm(ha, ha + 0.6, t)), 2.0 + lerp(1.5, 1.22, k)], look: [80, lerp(0.64, 0.52, sm(ha, ha + 0.6, t)), 2.0], fov: 48, dof: 0.7, focus: 1.3, expo: 1.05 }; }
  else if (t < c8) { // it was lying next to you the whole time
    const g = E(4) - 0.12, lu = E(4) + 0.32, bl = lu + 0.17, k = P(c7, lu); if (t < lu) { underBed(t, { glow: 0.85, expr: t < g ? "dread" : "shock", look: 3, facing: 1, ht: 8, mon: 1, grin: sm(g, g + 0.16, t), monX: 0.36, monZ: 0.1, pop: g, shake: 1.4 }); L = { pos: P3([80.03, 0.5, 2.9], [80.06, 0.46, 2.3], k), look: [80.05, 0.3, 0], fov: 50, expo: 1.05 }; ubP.visible = false; }
    else { const q = P(lu, bl); underBed(t, { glow: 0.6, expr: "shock", look: 0, hx: -4, mon: 1, grin: 1, monX: 0.1 * (1 - q), monZ: 0.1 + 0.78 * q * q, ms: 1.12 }); ubP.visible = false; L = { pos: [80, 0.36, 1.3], look: [80, 0.24, 0], fov: 54, roll: 5 * jit(t), expo: 1.3, glitch: 0.25 }; }
    hud = () => { if (t > bl) { veil(1); card("A", [], 540, 760, t - bl + 0.1, 1.3, "#5a2130"); crack(540, 760, 1.3, t - bl); stamp("YOU DIED", 540, 1180, t - bl - 0.1, "#ff3b30", 170); } }; }
  else if (t < c9) { // B
    const b = WI(5, 4) - 0.05, lv = WI(5, 6) - 0.03, fn = WI(5, 7) - 0.05, k = P(c8, c9); room(t, { slit: 1, feet: 0, phone: 0.6, turn: 0 }); heroC.set({ mode: "stand", expr: t < lv ? "nervous" : t < fn ? "relief" : "dread", facing: 0, look: t < fn ? 0 : 3, headTilt: q5(t < fn ? 0 : 7), blink: 0 }, [0.25, 0.03 + 0.004 * Math.sin(t * 5), 1.8], "cool"); squash(heroC, pop(t, t < fn ? lv : fn)); footB.visible = true; footB.position.set(0.25, 0.032, 1.83);
    L = { pos: P3([0.32, 1.45, 5.4], [0.34, 1.4, 4.8], k), look: [0.34, 1.42, 0], fov: 50, expo: t > fn && t < fn + 0.09 ? 0.45 : 1.1, glitch: cutA(t, c8) }; hud = () => { card("B", [], 540, 290, t - b, 0.72, CB); if (t < fn + 0.1) stamp("ALIVE", 540, 520, t - lv, "#5fe07a", 150); else stamp("FOR NOW", 540, 520, t - fn - 0.02, "#ffd83d", 140); }; }
  else if (t < cb) { // B: run to his door
    const a = c9, b = cb, sk = b - 0.62, v = (RUN.S * UM * RUN_CAD) / RUN.D, z0 = 0.2 + v * (sk - a) - 5.55, run = t < sk, d = Math.min(1, (t - sk) / 0.3), z = run ? z0 - v * (t - a) : z0 - v * (sk - a) - v * 0.3 * (d - (d * d) / 2), phs = (t - a) * RUN_CAD;
    show(hw); hwSide(true); hwDoor.visible = false; hwOwn.visible = hwBro.visible = true; hwL.intensity = 4; heroH.m.rotation.y = Math.PI / 2; heroH.set({ side: true, gait: run ? "run" : "skid", phase: run ? phs % 1 : 0, stride: run ? 1 : Math.round(sm(-0.03, 0.12, t - sk) * 20) / 20, pose: run ? 0 : Math.round(sm(0.22, 0.42, t - sk) * 20) / 20, expr: run ? "shock" : "dread" }, [0.1, 0.02 + (run ? 0.06 * Math.max(0, Math.cos(4 * Math.PI * (phs - RUN.D / 2 - 0.25))) ** 4 : 0), z], "cool");
    hwFoot.visible = true; hwFoot.position.set(0.1, 0.022, z); hwFoot.scale.set(run ? 0.9 - 0.2 * Math.abs(Math.sin(2 * Math.PI * phs)) : 1, 1, 1);
    puffs.forEach((p, i) => { const n = run ? Math.floor(phs * 2) - i : 0, tc = run ? a + n / 2 / RUN_CAD : sk + i * 0.07, age = t - tc, px = run ? z0 - v * (tc - a) - (RUN.S / 2) * UM : z - 0.45; p.visible = age >= 0 && age < 0.34 && (run ? n >= 0 : true); const q = clamp(age / 0.34); p.position.set(0.16, 0.05 + 0.12 * q, px + (run ? 0.22 * q : -0.12 + 0.35 * q + i * 0.09)); p.scale.setScalar((run ? 0.5 : 0.9) * (0.35 + 0.9 * q)); (p.material as THREE.MeshBasicMaterial).opacity = 0.75 * (1 - q); });
    const cz = z - 0.2 + (run ? 0 : 0.12 * d); L = { pos: [123.35, 1.0 + 0.012 * Math.sin(phs * 4 * Math.PI) * (run ? 1 : 0), cz], look: [120, 1.12, cz], fov: 50, roll: run ? 1 : -2 * (1 - sm(0.2, 0.45, t - sk)), vig: 0.8, expo: 1.35, glitch: cutA(t, a) }; }
  else if (t < S(8) - 0.05) { // empty bed
    const a = S(7) - 0.12, e = WI(7, 4) - 0.04, z = t > e ? 1 - Math.exp(-(t - e) * 9) : 0, k = P(a, S(8) - 0.05); show(br); cl.pivot.rotation.y = 0; L = { pos: P3(P3([159.6, 1.6, 4.6], [159.3, 1.6, 4.0], k), [159.0, 1.75, 2.9], z), look: P3([159.35, 0.95, 0.4], [158.98, 0.62, 0.9], z), fov: 58, expo: 1.15 }; hud = () => veil(1 - sm(0, 0.18, t - a)); }
  else if (t < S(10) - 0.1) { // a crack; your brother's face
    const o = WI(8, 2) - 0.05, y = WI(8, 7) - 0.1, w = S(9) - 0.08, op = 0.62 * sm(o, WI(8, 5) + 0.2, t); closet(t, { open: op + 0.012 * Math.sin(t * 40) * (t > o && t < WI(8, 5) ? 1 : 0), face: t > y, eyes: t > WI(8, 5) && t <= y ? 1 : 0, x: 0.94, expr: t < w ? "nervous" : t < E(9) - 0.1 ? "nervous" : "neutral", ht: t > w ? -8 : 0, hand: t > y, lit: "cool" });
    if (t < y) { const k = P(S(8), y); L = { pos: P3([161.15, 1.36, 2.4], [161.2, 1.38, 1.75], k), look: [161.0, 1.18, 0], fov: 50, expo: 1.1, vig: 1.0 }; } else if (t < w) { const k = P(y, w), z = Math.exp(-(t - y) * 10); L = { pos: P3([161.22, 1.36, 1.5 + 0.3 * z], [161.22, 1.36, 1.38], k), look: [160.98, 1.24, -0.1], fov: 46, expo: 1.3 }; } else { const k = P(w, S(10) - 0.1); L = { pos: P3([161.16, 1.33, 0.98], [161.13, 1.34, 0.82], k), look: [160.98, 1.27, -0.2], fov: 46, roll: -5, expo: 1.35, vig: 1.0 }; } }
  else if (t < S(11) - 0.08) { const a = S(10) - 0.1, bz = WI(10, 3) - 0.05, k = P(a, S(11) - 0.08), sh = t > bz && t < bz + 0.45 ? jit(t) : 0; room(t, { slit: 0 }); ALERT(t, bz); L = phoneUp(k); ph.rotation.z += 0.02 * sh; L.pos[0] += 0.004 * sh; }
  else if (t < S(12) - 0.12) { // the brother, outside
    const a = S(11) - 0.08, f = WI(11, 3) - 0.07, b = WI(11, 4) - 0.07, bg = BANG(t, a + 0.1), sec = `02:53:${String(10 + Math.floor(t - a)).padStart(2, "0")} AM`;
    if (t < f) { L = feedB(t, { z: 1.05 - 0.07 * bg, expr: "shock", ht: 7 * Math.sin(t * 6), bang: bg }); L.expo = 1.05 + 1.2 * Math.exp(-(t - a) * 11); L.glitch = cutA(t, a); }
    else if (t < b) { const k = P(f, b); L = bareShot(t, 1 - Math.exp(-(t - f) * 6)); L.glitch = cutA(t, f); }
    else { const k = P(b, S(12) - 0.12); L = feedB(t, { z: 0.82 - 0.08 * bg, expr: Math.floor((t - b) / 0.36) % 2 ? "pained" : "shock", ht: 9 * Math.sin(t * 8), hands: true, bang: bg }); L.fov = 78 - 8 * k; L.glitch = Math.max(cutA(t, b), t > S(12) - 0.2 ? 1 : 0); }
    hud = () => feedHud(t, sec); }
  else if (t < k6) { // one of them is not human: the grin sits exactly on the crack
    const d = WI(12, 3) - 0.04, h = WI(12, 4) - 0.02, q = eo(t - d), fl = t > d && t < d + 0.09 ? 0.4 : 1; faces(t, { expr: "neutral", ht: 0, z: 1 + 0.06 * P(k3, k6) }, { expr: "neutral", ht: 0, z: 1 + 0.06 * P(k3, k6) }, [0.86 * q * fl, 0.86 * q * fl]);
    grin2(540 + 4 * jit(t) * Math.exp(-(t - h) * 4), 900, 4.1 + 0.9 * eo(t - h) + 0.35 * P(h, k6), (t - d) / 0.12, 0.3 + 0.7 * eo(t - h), 0.05 * Math.sin(t * 3)); if (t < d + 0.05) { label("WHICH ONE IS REAL?", 540, 270, t - k3, CA, 84); label("CLOSET", 262, 1190, t - k3 - 0.05, CA, 60); label("FRONT DOOR", 806, 1190, t - k3 - 0.05, CB, 54); } return; }
  else if (t < k7) { // you, the closet, and the front door on your phone
    const k = P(k6, k7), ask = WI(13, 5) - 0.05, bg = BANG(t, k6, 0.36), hold = t > ask; L = feedB(t, { z: 1.0 - 0.05 * (hold ? 0 : bg), expr: hold ? "neutral" : "shock", ht: hold ? 0 : 6 * Math.sin(t * 7), bang: hold ? 0 : 0.6 * bg }); L.fov = 66; draw3D(L, t); pipC.getContext("2d")!.drawImage(renderer.domElement, W * 0.16, H * 0.2, W * 0.68, W * 1.02, 0, 0, 600, 900);
    closet(t, { open: 0.75, face: true, x: 1.0, expr: "neutral", ht: hold ? 0 : -6, hand: true, lit: "cool" }); heroR.set({ mode: "stand", expr: hold ? "shock" : "dread", look: hold ? 2 : 0, facing: 0, headTilt: q5(hold ? 5 : -4), blink: 0 }, [0.2, 0.02, 1.5], "cool"); squash(heroR, pop(t, ask));
    L = { pos: P3([160.68, 1.3, 4.7], [160.7, 1.28, 4.35], k), look: [160.7, 1.02, 0], fov: 50, expo: 1.25, vig: 0.7 };
    hud = () => { const g = og, u = eo(t - WI(13, 3) + 0.1); g.save(); g.translate(245, lerp(2300, 1130, u)); g.rotate(-0.06); g.fillStyle = "#1b1c26"; g.strokeStyle = INK; g.lineWidth = 14; rr(g, -170, -260, 340, 520, 44); g.fill(); g.stroke(); g.save(); rr(g, -148, -236, 296, 472, 28); g.clip(); g.drawImage(pipC, 0, 0, 600, 900, -157, -236, 314, 472); g.restore(); g.fillStyle = "#fff"; g.font = `bold 26px ${F}`; g.textAlign = "left"; g.fillText("FRONT DOOR", -130, -196); if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = "#ff3b30"; g.beginPath(); g.arc(116, -205, 11, 0, 7); g.fill(); }
      g.strokeStyle = INK; g.lineCap = "round"; g.lineWidth = 46; for (const y of [60, 118, 176]) { g.beginPath(); g.moveTo(178, y); g.lineTo(140, y + 4); g.stroke(); } g.beginPath(); g.moveTo(-186, 150); g.lineTo(-138, 96); g.stroke(); g.restore(); bubble(["WHAT'S OUR", "DOG'S NAME?"], 560, 330, -150, 250, t - ask, 92); }; }
  else if (t < k9) { // same word, same voice, same second
    const an = E(14) + 0.12, sp = t - an, open = (sp > 0 && sp < 0.24) || (sp > 0.33 && sp < 0.6), w = [WI(15, 0), WI(15, 2), WI(15, 4)].map((q) => q - 0.05), z = 1 + 0.02 * P(k7, an) + 0.13 * eo(t - w[0]) + 0.16 * eo(t - w[1]) + 0.2 * eo(t - w[2]), ti = t > w[2] ? -8 * eo(t - w[2]) : 0, e: Expr = open ? "shock" : "neutral"; // one drawing, two brothers
    faces(t, { expr: e, ht: ti, z }, { expr: e, ht: ti, z }); if (t < w[0]) { label("CLOSET", 262, 1190, 1, CA, 60); label("FRONT DOOR", 806, 1190, 1, CB, 54); }
    if (t < w[2]) for (const x of [268, 812]) bubble(["BISCUIT!"], x, 420, x < 540 ? 20 : -20, 170, sp, 88, 3 * jit(t) * Math.exp(-Math.max(0, sp) * 5)); if (t > w[2]) veil(0.22 * eo(t - w[2])); return; }
  else if (t < k10) { // look closer: both, head to toe
    const k = P(k9, k10); closet(t, { open: 0.86, face: true, x: 0.98, expr: "nervous", ht: 3 * Math.sin(t * 2), hand: true, lit: "cool" }); draw3D({ pos: P3([160.98, 1.05, 3.0], [160.97, 1.05, 2.8], k), look: [160.95, 0.93, 0], fov: 52, expo: 1.4, vig: 0.5 }, t); half(0);
    L = bareShot(t, 0); L.pos = [-40, 1.08, 0.2]; L.look = [-40, 0.96, 2.3]; L.fov = 60 - 2 * k; L.vig = 0.5; L.expo = 1.2; draw3D(L, t); half(1); crackLine(t);
    const u = WI(16, 2), q = sm(u, u + 0.35, t), path = [[270, 640], [222, 945], [810, 640], [810, 1230]], pp = clamp((t - u - 0.2) / (k10 - u - 0.35)) * 3, i = Math.min(2, Math.floor(pp)), f = sm(0.25, 1, pp - i), x = lerp(path[i][0], path[i + 1][0], f), y = lerp(path[i][1], path[i + 1][1], f); if (t > u) lens(x, lerp(2200, y, q), 175, 1.75); label("SPOT THE FAKE", 540, 270, t - k9, CA, 84); return; }
  else if (t < k11) { const a = k10, k = P(a, k11); closet(t, { open: 0.75, face: true, x: 0.98, expr: "nervous", ht: -8, hand: true, lit: "cool" }); L = { pos: P3([161.1, 1.15, 2.9], [161.12, 1.2, 2.2], k), look: [161.05, 1.5, 0], fov: 54, expo: 1.2 }; hud = () => card("A", ["HIDE IN", "THE CLOSET"], 540, 400, t - WI(17, 1) + 0.08, 0.95, CA); }
  else if (t < k12) { const a = k11, k = P(a, k12); L = bareShot(t, 0); L.pos = [-40, 1.12, lerp(0.05, 0.25, k)]; L.look = [-40, 1.16, 2.3]; L.fov = 70; L.glitch = cutA(t, a); hud = () => { card("B", ["OPEN THE FRONT DOOR"], 540, 290, t - WI(18, 1) + 0.08, 0.7, CB); }; }
  else { // choose. Ends on the same picture it began with, so it loops
    const vv = sm(TM.dur - 0.12, TM.dur - 0.02, t); const ta = WI(19, 1) - 0.05, tb = WI(19, 3) - 0.05, a = k12, end = TM.dur, bg = BANG(t - end, -7.2, 0.36), pu = 0.05 * Math.max(0, Math.sin((t - a) * 7)), out_ = sm(end - 0.16, end - 0.02, t);
    faces(t, { expr: t > WI(19, 9) && t < WI(19, 9) + 0.1 ? "neutral" : "dread", ht: 0 }, { expr: Math.floor((t - end + 7.2) / 0.36) % 2 ? "pained" : "shock", ht: 7 * Math.sin((t - end) * 8), bang: bg, z: 1.04 });
    if (t < end - 0.1) { card("A", ["CLOSET"], 262, 330 - 900 * out_, t - ta, 0.72, CA, pu); card("B", ["DOOR"], 818, 330 - 900 * out_, t - tb, 0.72, CB, pu); subBar(t - SUB); } veil(vv); return; }
  draw3D(L, t); shot(); hud?.();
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
const HOT = /^(A|B|DEAD|FACE|HIDE|BED|LIGHTS|BROTHER'S|BROTHER|HAND|TYPING|LIVE|NOW|EMPTY|SNORING|CLOSET|STOPS|CRACK|WHISPERS|BUZZES|ALONE|BAREFOOT|WHO|CREAKS|RUN|ONE|FRONT|DOOR|ALSO|HUMAN|SAME|SECOND|WORD|VOICE|NAME|WRONG|CLOSER|ALREADY|LIGHTS|HID|RAN)\??$/;
const captions = (t: number) => {
  if ((t > S(17) - 0.1 && t < S(19) - 0.08) || (t > E(4) && t < S(5)) || (t > WI(5, 7) - 0.05 && t < S(6))) return; const c = CH.find((q) => t >= q.a && t < q.b); if (!c) return; const g = og, k = clamp((t - c.a) / 0.1), s = lerp(0.72, 1, 1 - (1 - k) ** 3); g.save(); g.font = "118px Cap"; g.textAlign = "left"; g.lineJoin = "round";
  const sp = 34, ws = c.ws.map((w) => g.measureText(w.w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1), fit = Math.min(1, 930 / tot); const j = c.whisper ? 3 * jit(t) : 0;
  g.translate(540 + j, t >= SUB ? 1445 : t > S(16) - 0.08 && t < S(17) ? 1560 : t > S(6) - 0.1 && t < S(7) - 0.12 ? 1480 : 1395); g.scale(s * fit, s * fit); let x = -tot / 2;
  c.ws.forEach((w, i) => { const on = t >= w.t - 0.03; g.lineWidth = 32; g.strokeStyle = "#0d0818"; g.strokeText(w.w, x, 6); g.strokeText(w.w, x, 0); g.fillStyle = c.whisper ? "#ff5547" : on && HOT.test(w.w) && !w.art ? "#ffd83d" : "#ffffff"; g.fillText(w.w, x, 0); x += ws[i] + sp; }); g.restore();
};
(window as any).init = async () => { const f = new FontFace("Cap", `url(${fontUrl})`); await f.load(); (document as any).fonts.add(f); avatar.src = avatarUrl; await avatar.decode(); };
(window as any).renderFrame = (f: number, q = 0.95) => { const t = (f + 0.5) / FPS; render(t); captions(t); return out.toDataURL("image/jpeg", q); };
(window as any).ready = true;
