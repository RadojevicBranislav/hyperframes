// usage: node stills.mjs [frame ...]  (no args: one frame near the end of every shot)
import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill, openBrowser } from "@remotion/renderer";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const timeline = JSON.parse(
  fs.readFileSync(new URL("./src/timeline.json", import.meta.url), "utf8"),
);
let frames = process.argv.slice(2).map(Number);
if (!frames.length)
  frames = [
    ...timeline.shots.map((s) => Math.floor(s.from + (s.to - s.from) * 0.85)),
    30,
    460,
    7740,
  ].sort((a, b) => a - b);
const serveUrl = await bundle({
  entryPoint: fileURLToPath(new URL("./src/index.ts", import.meta.url)),
});
const composition = await selectComposition({ serveUrl, id: "Karpati" });
const browser = await openBrowser("chrome");
for (const f of frames) {
  const output = fileURLToPath(
    new URL(`../tools/stills/f${String(f).padStart(5, "0")}.jpg`, import.meta.url),
  );
  await renderStill({
    serveUrl,
    composition,
    frame: f,
    output,
    imageFormat: "jpeg",
    scale: 0.4,
    puppeteerInstance: browser,
    onBrowserLog: (l) => l.type === "error" && console.log("LOG", l.text),
  }).catch((e) => console.log("FAIL", f, e.message.split("\n")[0]));
}
await browser.close({ silent: true });
console.log("rendered", frames.length);
