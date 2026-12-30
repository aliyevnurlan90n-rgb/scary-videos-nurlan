// node render.mjs still 0,3.2,9 out/a      -> stills at times (s)
// node render.mjs video out/frames [workers] -> all frames (skips frames already on disk)
import { createRequire } from "module"; import fs from "fs"; import { build } from "esbuild";
const require = createRequire(import.meta.url); let pw; try { pw = require("playwright"); } catch { pw = createRequire("/opt/node22/lib/node_modules/")("playwright"); }
const FX = +(process.env.FPS || 30) / 30, R = 30 * FX;
const [, , mode, a, b] = process.argv, N = JSON.parse(fs.readFileSync("src/timing16.json")).frames * FX;
await build({ entryPoints: ["src/p16.ts"], bundle: true, outfile: "out/bundle16.js", format: "iife", logLevel: "error", loader: { ".woff2": "dataurl", ".png": "dataurl" } });
const js = fs.readFileSync("out/bundle16.js", "utf8");
let jobs, name;
if (mode === "still") { jobs = a.split(",").map((t) => Math.round(+t * R)); name = (f) => `${b}_${(f / R).toFixed(2).padStart(5, "0")}.jpg`; }
else { fs.mkdirSync(a, { recursive: true }); name = (f) => `${a}/${String(f).padStart(5, "0")}.jpg`; jobs = process.env.RG.split(",").flatMap((q) => { const [a, b] = q.split("-").map((x) => Math.round(+x * R)); return [...Array(b - a).keys()].map((i) => i + a); }).filter((f) => !fs.existsSync(name(f))); }
const n = Math.min(jobs.length, mode === "still" ? 4 : +(b || 4)), t0 = Date.now(); let done = 0;
await Promise.all([...Array(n).keys()].map(async (w) => {
  const br = await pw.chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }); const p = await br.newPage();
  p.on("pageerror", (e) => console.log("ERR", e.message)); p.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text())) console.log(m.text().slice(0, 600)); });
  await p.setContent("<body></body>"); await p.evaluate((k) => (window.K = k), +(process.env.K || 1)); await p.evaluate((k) => (window.FPSX = k), R); await p.addScriptTag({ content: js }); await p.evaluate(() => window.init());
  const s = Math.floor((w * jobs.length) / n), e = Math.floor(((w + 1) * jobs.length) / n);
  for (const f of jobs.slice(s, e)) { const u = await p.evaluate((f) => window.renderFrame(f), f); fs.writeFileSync(name(f) + ".tmp", Buffer.from(u.split(",")[1], "base64")); fs.renameSync(name(f) + ".tmp", name(f)); if (++done % 100 === 0) console.log(done, ((Date.now() - t0) / 1000).toFixed(0) + "s"); }
  await br.close();
}));
console.log("frames", jobs.length, ((Date.now() - t0) / 1000).toFixed(1) + "s");
