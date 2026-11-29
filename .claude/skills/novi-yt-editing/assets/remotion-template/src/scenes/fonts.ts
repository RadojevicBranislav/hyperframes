import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

// Fonts are provided in public/fonts. A file that is missing falls back to the next family in the stack.
export const INTER = "'KAInter', 'Inter', 'Segoe UI', sans-serif";
export const TIGHT = "'KAInterTight', 'Inter Tight', 'KAInter', 'Segoe UI', sans-serif";
export const MONO = "'KAMono', 'JetBrains Mono', Consolas, monospace";

const FILES: { family: string; file: string; weight: string }[] = [
  { family: "KAInter", file: "fonts/Inter-Variable.ttf", weight: "100 900" },
  { family: "KAInterTight", file: "fonts/InterTight-SemiBold.ttf", weight: "600" },
  { family: "KAMono", file: "fonts/JetBrainsMono-Variable.ttf", weight: "100 800" },
];

let loading: Promise<unknown> | null = null;
const load = () =>
  (loading ??= Promise.all(
    FILES.map(({ family, file, weight }) =>
      new FontFace(family, `url('${staticFile(file)}')`, { weight })
        .load()
        .then((f) => {
          document.fonts.add(f);
        })
        .catch(() => undefined),
    ),
  ));

export const useSceneFonts = () => {
  const [handle] = useState(() => delayRender("scene fonts"));
  useEffect(() => {
    load().then(() => continueRender(handle));
  }, [handle]);
};
