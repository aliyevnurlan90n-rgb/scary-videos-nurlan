import { Pen, bodyFront, bodySide, Outfit } from "./toon8";
(window as any).go = () => { const c = document.createElement("canvas"); c.width = 2000; c.height = 1500; const g = c.getContext("2d")!; g.fillStyle = "#4a5fae"; g.fillRect(0, 0, 2000, 1500);
  const HE: Outfit = { pj: true, jacket: "#79a7e0", pants: "#6f97d6", boots: "#f1efe6", hat: "hair", hair: "#5b4033", buttons: "#f1efe6" } as any, BR: Outfit = { pj: true, jacket: "#8cc56a", pants: "#6fa655", boots: "#ffe2c2", hat: "hair", hair: "#d9752f", buttons: "#f1efe6", bare: true } as any;
  (["sweep", "mop", "quiff", "fringe"] as const).forEach((hs, i) => { const at = (x: number, y: number, f: (p: Pen) => void) => { g.save(); g.beginPath(); g.rect(x, y, 500, 490); g.clip(); g.translate(x + 250 - 300 * 1.15, y - 60 * 1.15 - 60); g.scale(1.15, 1.15); f(new Pen(g)); g.restore(); };
    at(i * 500, 0, (p) => bodyFront(p, { ...HE, hs }, { mode: "stand", expr: "nervous", seed: 4 })); at(i * 500, 500, (p) => bodyFront(p, { ...BR, hs }, { mode: "stand", expr: "shock", seed: 4 })); at(i * 500, 1000, (p) => bodySide(p, { ...HE, hs }, { mode: "stand", expr: "shock", seed: 4 }));
    g.fillStyle = "#fff"; g.font = "40px Inter"; g.fillText(`${i + 1} ${hs}`, i * 500 + 16, 46); });
  return c.toDataURL("image/png"); };
(window as any).ready = true;
