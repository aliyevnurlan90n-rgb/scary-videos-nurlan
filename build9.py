# src/p2.ts = part 1 engine, sets and characters + part 2 story
s=open('src/main.ts').read(); s=s[:s.index('// ================================================================ STORY')]
def r(a,b,n=1):
    global s; assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
r('"./timing.json"','"./timing6.json"'); r('| "sil";','| "sil" | "closet" | "under";'); r('g.fillText("2:47", 60, 74)','g.fillText(CLK, 60, 74)'); r('const statusBar =','let CLK = "2:47";\nconst statusBar =')
r('else if (lit === "feed") {','else if (lit === "closet") { const q = g.createLinearGradient(170, 0, 430, 60); q.addColorStop(0, "#2a2a5c"); q.addColorStop(0.45, "#5a64a8"); q.addColorStop(1, "#a9b6ee"); fill(q); }\n    else if (lit === "under") fill("#7d86cf");\n    else if (lit === "feed") {')
r('g.fill(); g.fill(); } g.shadowBlur = 0; }','''g.fill(); g.fill(); }
      if (creep > 0) { g.save(); g.translate(300, 420 + bob); g.rotate(a); const W = 60 * (0.55 + 0.45 * creep), N = 9, up = (q: number) => -72 - 24 * q * q * creep, lo = (q: number) => up(q) + 36 * creep * (1 - q * q) + 1; g.shadowBlur = 26; g.fillStyle = "#ffffff";
        for (let i = 0; i < N; i++) { const q0 = -1 + (2 * i) / N, q1 = q0 + 2 / N, m = (q0 + q1) / 2, h = lo(m) - up(m); g.beginPath(); g.moveTo(q0 * W + 0.7, up(q0)); g.lineTo(q1 * W - 0.7, up(q1)); g.lineTo(m * W, up(m) + h * 0.74); g.closePath(); g.fill();
          if (i < N - 1) { const c = q1, hh = lo(c) - up(c); g.beginPath(); g.moveTo(m * W + 1.2, lo(m)); g.lineTo((m + 2 / N) * W - 1.2, lo(m + 2 / N)); g.lineTo(c * W, lo(c) - hh * 0.62); g.closePath(); g.fill(); } } g.restore(); }
      g.shadowBlur = 0; }''')
r('bodyFront, bodySide,','bodyFront, bodySide, RUN, CRAWL,'); r('FrontOpts & { side?: boolean; stride?: number }','FrontOpts & { side?: boolean; stride?: number; gait?: "run" | "skid" | "crawl"; pose?: number }'); r('mode: opts.mode === "march" ? "march" : "stand", stride','mode: opts.gait ?? (opts.mode === "march" ? "march" : "stand"), pose: opts.pose, stride')
r('c = canvas2(1800, 3000); g = this.c.getContext("2d")!; t = tex(this.c); m: THREE.Mesh;','c: any; g: CanvasRenderingContext2D; t: any; m: THREE.Mesh; ox: number;')
r('constructor(public o: Outfit, parent: THREE.Object3D) {','constructor(public o: Outfit, parent: THREE.Object3D, w = 600) {\n    this.ox = (w - 600) * 1.5; this.c = canvas2(w * 3, 3000); this.g = this.c.getContext("2d")!; this.t = tex(this.c);')
r('plane(600 * UM, 1000 * UM, new THREE.MeshBasicMaterial({ map: this.t,','plane(w * UM, 1000 * UM, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: this.t,')
r('const back = canvas2(1800, 3000);','const back = canvas2(4200, 3000);'); r('g.clearRect(0, 0, 1800, 3000); g.setTransform(3, 0, 0, 3, 0, 0);','g.clearRect(0, 0, 4200, 3000); g.setTransform(3, 0, 0, 3, this.ox, 0);'); r('bg.clearRect(0, 0, 1800, 3000)','bg.clearRect(0, 0, 4200, 3000)')
r('g.fillRect(0, 0, 600, 1000); };','g.fillRect(-400, 0, 1400, 1000); };'); r('g.globalCompositeOperation = "source-over"; g.setTransform(3, 0, 0, 3, 0, 0); g.shadowColor','g.globalCompositeOperation = "source-over"; g.setTransform(3, 0, 0, 3, this.ox, 0); g.shadowColor')
r('import fontUrl from','import avatarUrl from "./avatar.png";\nimport ENV from "./env8.json";\nimport fontUrl from')
r('from "./toon"','from "./toon9"')
r("const F = \"'DejaVu Sans', sans-serif\"","const F = \"Inter, 'DejaVu Sans', sans-serif\"")
r('jacket: "#79a7e0", pants: "#5d7fc0", boots: INK,','pj: true, jacket: "#79a7e0", pants: "#6f97d6", boots: "#f1efe6",')
r('jacket: RED, pants: "#3b3f52",','hand: INK, jacket: RED, pants: "#3b3f52",')
r('const back = canvas2(4200, 3000);','const back = canvas2(4200, 3000), rimC = canvas2(4200, 3000);\n/** rim light: colour, strength, which way the silhouette is shifted (away from the light) */\nconst RIM: Partial<Record<Lit, [string, number, number, number]>> = { mystery: ["#5b82ff", 0.95, -7, 6], phone: ["#e6f4ff", 0.6, -15, 1], under: ["#b9c8ff", 0.55, -13, 9], cool: ["#eef3ff", 0.5, -13, 8], feed: ["#ffe9bd", 0.45, 13, 8], closet: ["#c9d5ff", 0.5, -12, 7] };')
r('    if (lit === "mystery") { const a =','    const rm = RIM[lit]; if (rm) { const w = this.c.width, q = rimC.getContext("2d")!; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "source-over"; q.clearRect(0, 0, w, 3000); q.drawImage(back, 0, 0, w, 3000, 0, 0, w, 3000); q.globalCompositeOperation = "destination-out"; q.drawImage(back, 0, 0, w, 3000, rm[2] * 3, rm[3] * 3, w, 3000); q.globalCompositeOperation = "source-in"; q.fillStyle = rm[0]; q.fillRect(0, 0, w, 3000); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = lit === "mystery" ? "source-atop" : "overlay"; g.globalAlpha = rm[1]; g.drawImage(rimC, 0, 0, w, 3000, 0, 0, w, 3000); g.globalAlpha = 1; }\n    if (lit === "mystery") { const a =')
import re
m=re.search(r'const FPS = 30|FPS = 30',s); assert m; s=s[:m.start()]+m.group(0).replace('30','((window as any).FPSX || 30)')+s[m.end():]
open('src/p9.ts','w').write(s+open('src/p9_story.ts').read())
