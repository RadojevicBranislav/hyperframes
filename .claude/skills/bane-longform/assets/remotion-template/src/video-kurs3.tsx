import { Video } from "@remotion/media";
import { useEffect, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import D from "./data.json";
import { clamp } from "./common";
import {
  Funnel,
  Kinds,
  Personal,
  NoSell,
  Months,
  Give,
  Respect,
  Skool1,
  Skool2,
  Premium,
  Pipeline,
} from "./scenes3";

const FPS = D.fps;
export const DURATION_FRAMES = D.durationFrames;
const GRADE = "contrast(1.05) saturate(1.06) brightness(1.04)";
const YELLOW = "#FFDC00";
const SCALES = [1.0, 1.0, 1.08, 1.08, 1.0, 1.1, 1.1, 1.0, 1.08, 1.0, 1.0, 1.1];
const FACE = { x: 855, y: 560 };

const useFonts = () => {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    new FontFace("HelveticaBold", `url(${staticFile("fonts/Helvetica-Bold.ttf")})`, {
      weight: "700",
    })
      .load()
      .then((f) => {
        document.fonts.add(f);
        continueRender(handle);
      });
  }, [handle]);
};

const speakerScale = (t: number) => {
  let i = 0;
  for (let k = 0; k < D.segs.length; k++) if (t >= D.segs[k].t - 1e-6) i = k;
  const s = D.segs[i];
  const len = s.e - s.t;
  const drift = len >= 4 && i % 2 === 0 ? 0.08 * interpolate(t, [s.t, s.e], [0, 1], clamp) : 0;
  return SCALES[i % SCALES.length] + drift;
};

const CaptionPhrase = ({ c }: { c: (typeof D.caps)[number] }) => {
  const t = useCurrentFrame() / FPS + c.s;
  const SIZES = [46, 62];
  let wi = 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 800, textAlign: "center" }}>
      {c.lines.map((line, li) => (
        <div
          key={li}
          style={{
            font: `700 ${SIZES[Math.min(li, 1)]}px/1.25 "HelveticaBold", Helvetica, Arial, sans-serif`,
            whiteSpace: "nowrap",
            textShadow: "0 3px 14px rgba(0,0,0,.55)",
          }}
        >
          {line.split(" ").map((w) => {
            const word = c.words[wi++];
            const p = interpolate(t, [word.a, word.a + 0.12], [0, 1], clamp);
            const base = (c.hl as string[]).includes(w.replace(/[.,]/g, "")) ? YELLOW : "#ffffff";
            return (
              <span
                key={wi}
                style={{
                  color: base,
                  opacity: 0.45 + 0.55 * p,
                  marginRight: "0.28em",
                  display: "inline-block",
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const anch = (o: object): Record<string, number> =>
  Object.fromEntries(
    Object.entries(o).flatMap(([k, v]) => (typeof v === "number" ? [[k, v]] : [])),
  );
const Scene = ({ id, len, a }: { id: string; len: number; a: Record<string, number> }) => {
  const p = { len, a };
  if (id === "funnel1") return <Funnel {...p} v={1} />;
  if (id === "funnel2") return <Funnel {...p} v={2} />;
  if (id === "kinds") return <Kinds {...p} />;
  if (id === "personal") return <Personal {...p} />;
  if (id === "nosell") return <NoSell {...p} />;
  if (id === "months") return <Months {...p} />;
  if (id === "give") return <Give {...p} />;
  if (id === "respect") return <Respect {...p} />;
  if (id === "skool1") return <Skool1 {...p} />;
  if (id === "skool2") return <Skool2 {...p} />;
  if (id === "premium") return <Premium {...p} />;
  return <Pipeline {...p} />;
};

export const Kurs2 = () => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const N = DURATION_FRAMES;
  const sc = speakerScale(t);
  const fade = interpolate(frame, [0, 6, N - 12, N], [1, 0, 0, 1], clamp);
  const sec = (x: number) => Math.round(x * FPS);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill
        style={{ transform: `scale(${sc})`, transformOrigin: `${FACE.x}px ${FACE.y}px` }}
      >
        <Video
          src={staticFile("media/cut.mp4")}
          volume={(f) => interpolate(f, [0, 4, N - 12, N], [0, 1, 1, 0], clamp)}
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: GRADE }}
        />
      </AbsoluteFill>
      {D.caps.map((c, i) => (
        <Sequence
          key={"cp" + i}
          from={sec(c.s)}
          durationInFrames={Math.max(1, sec(c.e) - sec(c.s)) + 4}
        >
          <CaptionPhrase c={c} />
        </Sequence>
      ))}
      {D.scenes.map((s) => (
        <Sequence key={s.id} from={sec(s.s)} durationInFrames={sec(s.e) - sec(s.s)}>
          <Scene id={s.id} len={s.e - s.s} a={anch(s.a)} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
