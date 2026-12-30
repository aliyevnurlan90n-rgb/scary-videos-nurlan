# same captions, tags, countdown and subscribe bar as before, drawn alone on a see-through picture, in the new font
import re
s=open('/home/user/scary-videos-nurlan/src/p16.ts').read()
def ed(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
ed('import fontUrl from "../node_modules/@fontsource/luckiest-guy/files/luckiest-guy-latin-400-normal.woff2";','import fontUrl from "./anton.ttf";')
i=s.index('const captions = '); j=s.index('(window as any).init',i); c=s[i:j]; c=c.replace('88px Cap','124px Cap').replace('const sp = 26','const sp = 30').replace('1440)','1430)').replace('g.lineWidth = 20;','g.lineWidth = 15; g.shadowColor = "rgba(0,0,0,.85)"; g.shadowBlur = 34;').replace('g.fillStyle = c.whisper','g.shadowBlur = 0; g.fillStyle = c.whisper').replace('"#ff4a40"','"#ff2c22"'); assert '124px' in c and 'lineWidth = 15' in c; s=s[:i]+c+s[j:]
s=s[:s.rindex('(window as any).ready')]+r'''
(window as any).ovl = (f: number) => { const t = (f + 0.5) / FPS, g = og, EN_ = EN; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(K, 0, 0, K, 0, 0); g.globalAlpha = 1;
  const sec = (a: number, n: number) => `02:53:${String(n + Math.floor(t - a)).padStart(2, "0")} AM`; if (t > 24.156 && t < 25.591) feedHud(t, sec(24.156, 8)); else if (t >= 25.591 && t < 28.36) feedHud(t, sec(25.591, 10));
  if (t > LUNGE + 0.2 && t < 13.956) plain("YOU DIED", 540, 960, 210, "#d3141a", sm(0.03, 0.2, t - LUNGE - 0.2), 6 + 10 * (t - LUNGE - 0.2));
  if (t > BIS && t < WI(18, 0) - 0.06) for (const x of [270, 810]) plain("BISCUIT!", x, 1430, 118, "#fff", (t - BIS) / 0.06);
  if (t > LIE && t < 35.82) { const sh = Math.exp(-(t - LIE) * 2); plain("HE'S LYING!", 540 + 12 * sh * Math.sin(t * 60), 1440, 200, "#ff2c22"); }
  const cd = EN_ - t; if (cd <= 5 && cd > 0) { const q = Math.ceil(cd), fr = clamp(q - cd), big = 1 + 0.2 * Math.exp(-fr * 7); g.save(); g.translate(540, 250); g.scale(big, big); plain(String(q), 0, 62, 190, q <= 3 ? "#ff3b30" : "#ffffff"); g.restore(); }
  if (t > 38.28 && t < 39.55) opt("A", "CLOSET", 540, 460, (t - WI(23, 2)) / 0.15, "#c4262c"); if (t >= 39.55 && t < 40.765) opt("B", "FRONT DOOR", 540, 460, (t - WI(23, 7)) / 0.15, "#23518f");
  if (t >= 40.765 && t < EN_) { opt("A", "CLOSET", 270, 470, (t - WI(24, 0) + 0.05) / 0.12, "#c4262c", 0.86); opt("B", "DOOR", 810, 470, (t - WI(24, 2) + 0.05) / 0.12, "#23518f", 0.86); subBar(t - SUB); }
  if (t > 35.86 && t < 37.40) pill("3 CLUES ARE HIDDEN", "#ffffff", Math.min((t - 35.86) / 0.12, (37.40 - t) / 0.12));
  overlay(t); captions(t); return out.toDataURL("image/png"); };
(window as any).ready = true;
'''
open('/home/user/scary-videos-nurlan/src/p17o.ts','w').write(s)
r=open('/home/user/scary-videos-nurlan/render16.mjs').read(); r=r.replace('p16.ts','p17o.ts').replace('bundle16','bundle17o').replace('".png": "dataurl"','".png": "dataurl", ".ttf": "dataurl"').replace('window.renderFrame(f)','window.ovl(f)').replace('.jpg','.png').replace('.frames * FX;','.frames * FX | 0;').replace('Math.floor','Math.floor'); open('/home/user/scary-videos-nurlan/render17o.mjs','w').write(r)
