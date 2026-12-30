import { createRequire } from "module"; import fs from "fs"; import { build } from "esbuild"; const pw = createRequire("/opt/node22/lib/node_modules/")("playwright");
await build({ entryPoints: ["src/p13_thumb.ts"], bundle: true, outfile: "out/bundle13t.js", format: "iife", logLevel: "error", loader: { ".woff2": "dataurl", ".png": "dataurl" } });
const br = await pw.chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), p = await br.newPage(); p.on("pageerror", (e) => console.log("ERR", e.message));
await p.setContent("<body></body>"); await p.evaluate((k) => (window.K = k), +(process.env.K || 1)); await p.addScriptTag({ content: fs.readFileSync("out/bundle13t.js", "utf8") }); await p.evaluate(() => window.init());
for (const n of process.argv[2].split(",")) { const u = await p.evaluate((n) => window.thumb(n), +n); fs.writeFileSync(`${process.argv[3]}_${n}.jpg`, Buffer.from(u.split(",")[1], "base64")); } await br.close();
