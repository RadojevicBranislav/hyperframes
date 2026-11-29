// audio-only render for level checks: node audio.mjs
import { bundle } from "@remotion/bundler";
import { selectComposition, renderMedia } from "@remotion/renderer";
import { fileURLToPath } from "node:url";
const serveUrl = await bundle({
  entryPoint: fileURLToPath(new URL("./src/index.ts", import.meta.url)),
});
for (const [name, sfxVolume] of [
  ["mix", 1],
  ["voice", 0],
]) {
  const inputProps = { speakerZoom: 1, speakerX: 0, speakerY: 0, sfxVolume };
  const composition = await selectComposition({ serveUrl, id: "Karpati", inputProps });
  await renderMedia({
    serveUrl,
    composition,
    inputProps,
    codec: "wav",
    outputLocation: fileURLToPath(new URL(`../tools/${name}.wav`, import.meta.url)),
    concurrency: 2,
    logLevel: "error",
  });
  console.log("done", name);
}
