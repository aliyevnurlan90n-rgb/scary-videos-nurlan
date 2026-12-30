# part 1 overlays: same font and tags as part 2, with part 1's words
p='/home/user/scary-videos-nurlan/src/'; s=open(p+'p17o.ts').read()
def ed(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
ed('import TM from "./timing16.json";','import TM from "./timing16.json";\nimport TM1 from "./timing1b.json";')
i=s.index('const CH: Chunk[] = [];'); j=s.index('const HOT = ',i); c=s[i:j].replace('TM.','TM1.'); assert 'TM1.words' in c or 'TM1' in c; s=s[:i]+c+s[j:]
i=s.index('const HOT = '); j=s.index('\n',i); s=s[:i]+'const HOT = /^(SOMEONE|YOU|KEY|SMILES|ELEVEN|CREAK|SNORING|TEXTING|ALIVE|RUN)\\??$/;'+s[j:]
i=s.index('  if (t > EN || (t > BIS'); j=s.index('const c = CH.find',i); s=s[:i]+'  if (t > 37.05) return; '+s[j:]
ed('SUBSCRIBE FOR PART 3','SUBSCRIBE FOR PART 2')
i=s.index('(window as any).ovl = ')
s=s[:i]+r'''const W1 = (l: number, i: number) => TM1.words.filter((w: any) => w.l === l)[i].t;
(window as any).ovl = (f: number) => { const t = (f + 0.5) / FPS, g = og; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(K, 0, 0, K, 0, 0); g.globalAlpha = 1;
  const sec = (a: number, n: number) => `02:36:${String(n + Math.floor(t - a)).padStart(2, "0")} AM`; if (t < 3.166) feedHud(t, sec(0, 4), t < 2.1 ? "MOTION DETECTED" : ""); else if (t >= 7.0 && t < 10.04) feedHud(t, sec(7.0, 12));
  if (t >= 25.2 && t < 26.87) for (let i = 0; i < 4; i++) { const q = (t - 25.2) / 1.7 + i / 4, u = q - Math.floor(q); if (q > 0.3) plain("Z", 700 + 170 * u + 14 * Math.sin(u * 9), 800 - 420 * u, 70 + 90 * u, "#dfe8ff", Math.min(1, u * 5, (1 - u) * 3) * 0.85); }
  if (t > 29.284 && t < 31.22) opt("A", "HIDE UNDER THE BED", 540, 330, (t - W1(13, 1)) / 0.12, "#c4262c"); if (t >= 31.22 && t < 33.51) opt("B", "OPEN THE DOOR", 540, 330, (t - W1(14, 1)) / 0.12, "#23518f");
  if (t >= 33.51 && t < 37.05) { opt("A", "HIDE", 270, 470, (t - W1(15, 1) + 0.05) / 0.12, "#c4262c", 0.95); opt("B", "RUN", 810, 470, (t - W1(15, 3) + 0.05) / 0.12, "#23518f", 0.95); subBar(t - W1(15, 4) + 0.05);
    const cd = 37.05 - t; if (cd <= 3) { const q = Math.ceil(cd), fr = clamp(q - cd), big = 1 + 0.2 * Math.exp(-fr * 7); g.save(); g.translate(540, 250); g.scale(big, big); plain(String(q), 0, 62, 190, "#ff3b30"); g.restore(); } }
  captions(t); return out.toDataURL("image/png"); };
(window as any).ready = true;
'''
open(p+'p18o.ts','w').write(s)
r=open('/home/user/scary-videos-nurlan/render17o.mjs').read().replace('p17o.ts','p18o.ts').replace('bundle17o','bundle18o').replace('timing16.json','timing1b.json'); open('/home/user/scary-videos-nurlan/render18o.mjs','w').write(r)
