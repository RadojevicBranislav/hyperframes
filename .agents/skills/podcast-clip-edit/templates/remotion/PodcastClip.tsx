import React, { useEffect, useMemo, useState } from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  continueRender,
  Easing,
  interpolate,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import words from "./captions.json";

// Style learned from reference reel AQN4X (Nov 2026): a clean podcast clip. Tight cut, framing changes on
// the cuts (close-up variants, then a long wide hold), one red two-line title for the first shot(s),
// small white lowercase phrase captions on the chest, no music / SFX / B-roll / animation.

export const FPS = 30;
// ---- per-video settings: ASSET_DIR, VIDEO_SEC, TITLE, SHOTS, QUOTES, KEEP_CASE ----
export const ASSET_DIR = "<id>"; // public/<id>/ holds base.mp4 (cut, loudnorm -14), optional wide.mp4, Inter.ttf
export const VIDEO_SEC = 20.4;
export const TOTAL_FRAMES = Math.round(VIDEO_SEC * FPS);

export const podcastClipSchema = z.object({
  captionSize: z.number().min(30).max(120),
  captionY: z.number().min(0.3).max(0.8),
  titleY: z.number().min(0.3).max(0.85),
  titleColor: z.string(),
  grade: z.boolean(),
});
type Props = z.infer<typeof podcastClipSchema>;
type Word = { w: string; s: number; e: number };

// Hook title: the clip's thesis in Title Case, 2 lines, hard off at `to` (= the first big reframe cut).
const TITLE: { lines: string[]; to: number } = {
  lines: ['What "Valuable Content"', "Actually Means"],
  to: 3.8,
};

// Framing per shot (hard cuts only). src "main" = base.mp4, "wide" = wide.mp4 (a real second angle, same
// timing). scale/x/y reframe the source: x, y are shifts in % of the frame (+x moves the picture right).
// One camera only: the widest shot is scale 1.0 and close-ups are 1.12–1.35 punch-ins with small shifts.
const SHOTS: { from: number; src: "main" | "wide"; scale: number; x: number; y: number }[] = [
  { from: 0, src: "main", scale: 1.3, x: 0, y: 6 }, // close A
  { from: 1.08, src: "main", scale: 1.22, x: 3, y: 5 }, // close B (slightly wider, shifted)
  { from: 3.8, src: "main", scale: 1.35, x: -1, y: 9 }, // close C (tighter, head high)
  { from: 6.05, src: "main", scale: 1.25, x: -4, y: 6 }, // close D (shifted the other way)
  { from: 10.05, src: "main", scale: 1.0, x: 0, y: 0 }, // wide, long hold to the end
];

// Optional dynamic zooms (only when Bane asks; the reference has none).
// Inside a shot the zoom only ever moves IN, slowly (≥ 0.5s per step, ≤ ~0.4% per frame), never in-and-out (that reads as
// shake); it resets only on a hard cut. Keys are factors on top of the shot scale: a key with f 1.0 at every shot start and
// one just before every cut. Total scale is clamped at MAX_ZOOM.
const ZOOM_KEYS: { t: number; f: number }[] = [];
const MAX_ZOOM = 1.2; // "ništa više od 20%"

const zoomAt = (t: number) => {
  let i = -1;
  for (let k = 0; k < ZOOM_KEYS.length; k++) if (ZOOM_KEYS[k].t <= t) i = k;
  if (i < 0) return 1;
  const a = ZOOM_KEYS[i];
  const b = ZOOM_KEYS[i + 1];
  // never interpolate across a hard cut
  if (!b || SHOTS.some((sh) => sh.from > a.t && sh.from <= b.t)) return a.f;
  return interpolate(t, [a.t, b.t], [a.f, b.f], { easing: Easing.inOut(Easing.sin) });
};

// Reported speech gets curly quotes around the whole quoted span (word times, inclusive).
const QUOTES: { s: number; e: number }[] = [];
// Words that keep their capital letter (names, brands). "I" always stays capital.
const KEEP_CASE = new Set<string>(["Claude", "ChatGPT", "AI", "Bane"]);

const FONT = "PodInter";
const FF = `${FONT}, Inter, Helvetica, Arial, sans-serif`;
const WORDS = words as Word[];

const clean = (w: string) => {
  const bare = w.replace(/[.,!?;:…"“”]/g, "");
  if (bare === "I" || bare.startsWith("I'") || KEEP_CASE.has(bare)) return bare;
  return bare.toLowerCase();
};

// Chunks of 1–4 words, ≤ 24 chars, break after punctuation or a pause > 0.25s. A chunk stays up until
// the next one starts (no blank gaps), hard swap, no animation.
const buildChunks = (ws: Word[]) => {
  const out: { s: number; e: number; text: string }[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (!cur.length) return;
    let text = cur.map((w) => clean(w.w)).join(" ");
    // every chunk inside a quoted span is wrapped in its own curly quotes (reference: "oh that'd be" / "super useful")
    if (QUOTES.some((q) => cur[0].s >= q.s - 0.02 && cur[cur.length - 1].e <= q.e + 0.02)) text = "“" + text + "”";
    out.push({ s: cur[0].s, e: cur[cur.length - 1].e, text });
    cur = [];
  };
  ws.forEach((w, i) => {
    const next = ws[i + 1];
    const len = [...cur, w].map((x) => clean(x.w)).join(" ").length;
    if (cur.length && (cur.length >= 4 || len > 24)) flush();
    cur.push(w);
    const punct = /[.,!?;:]$/.test(w.w);
    const pause = next ? next.s - w.e > 0.25 : true;
    const quoteEdge = QUOTES.some((q) => Math.abs(w.e - q.e) < 0.02 || (next && Math.abs(next.s - q.s) < 0.02));
    if (punct || pause || quoteEdge) flush();
  });
  flush();
  for (let i = 0; i < out.length - 1; i++) out[i].e = out[i + 1].s;
  if (out.length) out[out.length - 1].e = VIDEO_SEC;
  return out;
};

const useFont = () => {
  const [handle] = useState(() => delayRender("font"));
  useEffect(() => {
    const f = new FontFace(FONT, `url(${staticFile(`${ASSET_DIR}/Inter.ttf`)})`, { weight: "100 900" });
    f.load()
      .then((l) => document.fonts.add(l))
      .finally(() => continueRender(handle));
  }, [handle]);
};

const Footage: React.FC<{ grade: boolean }> = ({ grade }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const shot = [...SHOTS].reverse().find((s) => t >= s.from) ?? SHOTS[0];
  const sc = Math.min(MAX_ZOOM, Math.max(1, shot.scale * zoomAt(t)));
  // keep the picture covering the frame: origin is 50% / 30%, so the shift can't exceed the overflow
  const x = Math.max(-50 * (sc - 1), Math.min(50 * (sc - 1), shot.x));
  const y = Math.max(-70 * (sc - 1), Math.min(30 * (sc - 1), shot.y));
  const style: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transform: `translate(${x}%, ${y}%) scale(${sc})`,
    transformOrigin: "50% 30%",
    filter: grade ? "contrast(1.07) saturate(1.06)" : undefined,
  };
  const hasWide = SHOTS.some((s) => s.src === "wide");
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <OffthreadVideo src={staticFile(`${ASSET_DIR}/base.mp4`)} style={{ ...style, opacity: shot.src === "main" ? 1 : 0 }} />
      {hasWide && (
        <AbsoluteFill>
          <OffthreadVideo muted src={staticFile(`${ASSET_DIR}/wide.mp4`)} style={{ ...style, opacity: shot.src === "wide" ? 1 : 0 }} />
        </AbsoluteFill>
      )}
      {grade && (
        // soft teal shadows / warm mids, like the reference studio look
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,60,70,0.10), rgba(0,0,0,0) 45%, rgba(10,30,35,0.14))" }} />
      )}
    </AbsoluteFill>
  );
};

const Title: React.FC<{ y: number; color: string }> = ({ y, color }) => (
  <AbsoluteFill style={{ alignItems: "center" }}>
    {/* centre at x≈500 (not 540) keeps the block inside Bane's safe zone x 60–930 */}
    <div
      style={{
        position: "absolute",
        top: `${y * 100}%`,
        left: 500,
        transform: "translate(-50%, -50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: 880,
      }}
    >
      {TITLE.lines.map((l, i) => (
        <div
          key={i}
          style={{
            background: color,
            color: "#fff",
            fontFamily: FF,
            fontWeight: 750,
            fontSize: 64,
            lineHeight: 1.12,
            letterSpacing: -0.5,
            padding: "6px 20px 8px",
            borderRadius: 12,
            marginTop: i ? -4 : 0,
            whiteSpace: "nowrap",
            maxWidth: 880,
          }}
        >
          {l}
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

const Caption: React.FC<{ text: string; size: number; y: number }> = ({ text, size, y }) => (
  <AbsoluteFill>
    <div
      style={{
        position: "absolute",
        top: `${y * 100}%`,
        left: 495,
        transform: "translate(-50%, -50%)",
        fontFamily: FF,
        fontWeight: 500,
        fontSize: size,
        letterSpacing: -0.4,
        color: "#fff",
        whiteSpace: "nowrap",
        textShadow: "0 2px 6px rgba(0,0,0,0.55), 0 0 2px rgba(0,0,0,0.35)",
      }}
    >
      {text}
    </div>
  </AbsoluteFill>
);

export const PodcastClip: React.FC<Props> = ({ captionSize, captionY, titleY, titleColor, grade }) => {
  useFont();
  const { fps } = useVideoConfig();
  const chunks = useMemo(() => buildChunks(WORDS), []);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Footage grade={grade} />
      <Sequence from={0} durationInFrames={Math.round(TITLE.to * fps)} layout="none">
        <Title y={titleY} color={titleColor} />
      </Sequence>
      {chunks.map((c, i) => (
        <Sequence key={i} from={Math.round(c.s * fps)} durationInFrames={Math.max(1, Math.round((c.e - c.s) * fps))} layout="none">
          <Caption text={c.text} size={captionSize} y={captionY} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
