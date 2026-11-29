// Renders every frame of the match cut as stills (one browser, one at a time).
// usage (from the remotion folder): node ../tools/mc_stills.mjs [scale] [frame ...]
import fs from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(new URL("../remotion/package.json", import.meta.url));
const { bundle } = require("@remotion/bundler");
const { selectComposition, renderStill, openBrowser } = require("@remotion/renderer");

const scale = Number(process.argv[2] || 0.25);
const out = new URL("./mc_stills/", import.meta.url);
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({
  entryPoint: fileURLToPath(new URL("../remotion/src/matchcut.preview.tsx", import.meta.url)),
  publicDir: fileURLToPath(new URL("../remotion/public", import.meta.url)),
});
const composition = await selectComposition({ serveUrl, id: "MatchCut" });
const browser = await openBrowser("chrome");
let frames = process.argv.slice(3).map(Number);
if (!frames.length) frames = [...Array(composition.durationInFrames).keys()];
let failed = 0;
for (const f of frames) {
  const output = fileURLToPath(
    new URL(`f${String(f).padStart(3, "0")}${scale === 1 ? "_full" : ""}.png`, out),
  );
  await renderStill({
    serveUrl,
    composition,
    frame: f,
    output,
    imageFormat: "png",
    scale,
    puppeteerInstance: browser,
    onBrowserLog: (l) => l.type === "error" && console.log("LOG", l.text),
  }).catch((e) => {
    failed++;
    console.log("FAIL", f, e.message.split("\n")[0]);
  });
}
await browser.close({ silent: true });
console.log("rendered", frames.length - failed, "of", frames.length);
