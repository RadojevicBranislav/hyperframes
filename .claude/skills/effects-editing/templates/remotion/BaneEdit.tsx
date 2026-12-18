import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import words from "./captions.json";

// Style learned from reference reel AQOA7 (Nov 2026): one brand colour carries everything (caption boxes,
// full-screen title cards, CTA card), phrase captions in a solid box with spoken words lit and upcoming
// words dimmed, big single-word cards on emphasis, hard punch-in/out cuts every sentence, a full-screen
// card with the speaker in a circle, and a follow chip over the last lines.

export const BRAND_YELLOW = "#FFDF00";
const INK = "#111111";
export const FPS = 30;
// ---- per-video settings: ASSET_DIR, VIDEO_SEC and every list below (CAPTION_Y, BIG_WORDS, PUNCH, CARD, FOLLOW, chip time) ----
export const ASSET_DIR = "img3834"; // folder in public/ with base_fx.mp4, music.mp3, Helvetica-Bold.ttf, profile.jpg
export const VIDEO_SEC = 72.53;
export const END_CARD_SEC = 2.6;
export const TOTAL_FRAMES = Math.round((VIDEO_SEC + END_CARD_SEC) * FPS);

export const baneEditSchema = z.object({
  musicVolume: z.number().min(0).max(1),
  musicStartSec: z.number().min(0),
  captionSize: z.number().min(30).max(160),
  defaultCaptionY: z.number().min(0.3).max(0.95),
});

type Props = z.infer<typeof baneEditSchema>;
type Word = { w: string; s: number; e: number };

const FONT = "BaneHelvetica";
const FF = `${FONT}, Helvetica, Arial, sans-serif`;
const WORDS = words as Word[];

// Caption box position (fraction of height, box centre) while an effect fills the default spot.
const CAPTION_Y: { from: number; to: number; y: number }[] = [
  { from: 0, to: 4.15, y: 0.585 }, // carousel of reels at the bottom
  { from: 13.3, to: 14.75, y: 0.84 }, // 0 ISKUSTVA stamp
  { from: 25.1, to: 29.08, y: 0.9 }, // split headline pushes you down
  { from: 29.08, to: 32.4, y: 0.6 }, // phone fan at the bottom
  { from: 42.8, to: 49.0, y: 0.93 }, // checklist + graph under the chin
  { from: 60.5, to: 63.1, y: 0.88 }, // iMessage stack
  { from: 69.6, to: 72.6, y: 0.9 }, // follow chip above
  // punch-ins push the chin down, so the box drops with them
  { from: 32.38, to: 33.5, y: 0.75 },
  { from: 55.44, to: 57.0, y: 0.74 },
  { from: 58.74, to: 60.5, y: 0.76 },
  { from: 65.04, to: 67.6, y: 0.75 },
];

// Big single-word cards on emphasis (reference: "just" / "more" / "sentence.").
const BIG_WORDS: { s: number; e: number; text: string }[] = [
  { s: 16.46, e: 17.15, text: "vreme." },
  { s: 56.1, e: 56.8, text: "jednostavno" },
  { s: 67.64, e: 67.95, text: "samo" },
];

// Hard punch-ins on sentence starts, only where no baked effect is on screen (zooming would crop it).
const PUNCH: { from: number; to: number; scale: number }[] = [
  { from: 32.38, to: 33.5, scale: 1.22 },
  { from: 55.44, to: 56.1, scale: 1.18 },
  { from: 56.8, to: 57.0, scale: 1.18 },
  { from: 58.1, to: 58.74, scale: 1.0 },
  { from: 58.74, to: 60.6, scale: 1.3 },
  { from: 65.04, to: 67.6, scale: 1.2 },
];

// Full-screen brand card with the speaker in a circle (reference 14.0-16.5s).
const CARD = { from: 48.98, to: 49.8, label: "00:00:49:00" };

// Follow chip over the last lines (reference 53-56s).
const FOLLOW = { from: 69.6, to: VIDEO_SEC, flipAt: 70.9 };

const clean = (w: string) => w.replace(/[…]+$/g, "");
const inRange = (t: number, r: { from: number; to: number }) => t >= r.from && t < r.to;

const useHelvetica = () => {
  const [handle] = useState(() => delayRender("Loading Helvetica"));
  useEffect(() => {
    const face = new FontFace(FONT, `url(${staticFile(`${ASSET_DIR}/Helvetica-Bold.ttf`)})`, { weight: "700" });
    face
      .load()
      .then((f) => {
        document.fonts.add(f);
        continueRender(handle);
      })
      .catch((err) => {
        console.error(err);
        continueRender(handle);
      });
  }, [handle]);
};

// Phrase chunks: max 3 words, break after punctuation or a pause > 0.3s.
type Chunk = { words: Word[]; s: number; until: number };
const CHUNKS: Chunk[] = (() => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  WORDS.forEach((w, i) => {
    const prev = WORDS[i - 1];
    const brk = cur.length >= 3 || (prev && (/[.,!?]$/.test(prev.w) || w.s - prev.e > 0.3));
    if (cur.length && brk) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
  });
  if (cur.length) out.push(cur);
  return out.map((ws, i) => {
    const next = out[i + 1];
    const last = ws[ws.length - 1];
    return { words: ws, s: ws[0].s, until: next ? Math.min(next[0].s, last.e + 0.4) : last.e + 0.4 };
  });
})();

const Captions: React.FC<{ size: number; defaultY: number }> = ({ size, defaultY }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const t = frame / fps;
  if (inRange(t, CARD) || BIG_WORDS.some((b) => t >= b.s && t < b.e)) return null;
  const chunk = CHUNKS.find((c) => t >= c.s && t < c.until);
  if (!chunk) return null;
  const local = frame - Math.round(chunk.s * fps);
  const pop = spring({ frame: local, fps, config: { damping: 16, stiffness: 280, mass: 0.6 } });
  const y = (CAPTION_Y.find((r) => inRange(t, r))?.y ?? defaultY) * height;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          transform: `translateY(-50%) translateY(${(1 - pop) * 14}px) scale(${0.92 + 0.08 * pop})`,
          opacity: pop,
          background: BRAND_YELLOW,
          borderRadius: 8,
          padding: `${size * 0.16}px ${size * 0.3}px ${size * 0.12}px`,
          boxShadow: "0 10px 28px rgba(0,0,0,.28)",
          fontFamily: FF,
          fontWeight: 700,
          fontSize: size,
          letterSpacing: -0.5,
          lineHeight: 1.05,
          color: INK,
          whiteSpace: "nowrap",
        }}
      >
        {chunk.words.map((w, i) => (
          <span key={i} style={{ opacity: t >= w.s ? 1 : 0.32 }}>
            {(i ? " " : "") + clean(w.w)}
          </span>
        ))}
      </div>
    </div>
  );
};

const Ruler: React.FC<{ width: number }> = ({ width }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", width, height: 18 }}>
    {Array.from({ length: 41 }).map((_, i) => (
      <div key={i} style={{ width: 3, height: i % 10 === 0 ? 18 : i % 5 === 0 ? 12 : 7, background: INK, opacity: 0.55 }} />
    ))}
  </div>
);

const BigWord: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 13, stiffness: 260, mass: 0.7 } });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 1920 * 0.58,
          transform: `translateY(-50%) scale(${0.7 + 0.3 * pop})`,
          opacity: Math.min(1, pop * 1.4),
          background: BRAND_YELLOW,
          borderRadius: 14,
          padding: "26px 60px 34px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          boxShadow: "0 22px 50px rgba(0,0,0,.35)",
        }}
      >
        <Ruler width={560} />
        <div style={{ fontFamily: FF, fontWeight: 700, fontSize: 170, letterSpacing: -6, color: INK, lineHeight: 1 }}>{text}</div>
      </div>
    </AbsoluteFill>
  );
};

const Punch: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const p = PUNCH.find((r) => inRange(t, r));
  const scale = p ? p.scale : 1;
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: "50% 33%" }}>{children}</AbsoluteFill>
  );
};

// Full-screen yellow card: framed, timecode, words typed as spoken, speaker in a circle.
const BrandCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = CARD.from + frame / fps;
  const said = WORDS.filter((w) => w.s >= CARD.from - 0.05 && w.s < CARD.to + 0.4 && w.s <= t + 0.05);
  const circle = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 200 } });
  const wipe = interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: BRAND_YELLOW, opacity: wipe, alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 70, border: `3px solid ${INK}`, opacity: 0.85 }} />
      {[
        [70, 70],
        [1010, 70],
        [70, 1850],
        [1010, 1850],
      ].map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: x - 8, top: y - 8, width: 16, height: 16, borderRadius: 8, background: INK }} />
      ))}
      <div style={{ position: "absolute", top: 520, fontFamily: "ui-monospace, Consolas, monospace", fontSize: 30, letterSpacing: 4, color: INK, opacity: 0.7 }}>
        {CARD.label}
      </div>
      <div style={{ position: "absolute", top: 590, width: 820, textAlign: "center", fontFamily: FF, fontWeight: 700, fontSize: 118, letterSpacing: -4, lineHeight: 1.02, color: INK }}>
        {said.map((w) => clean(w.w).replace(/[.,]$/, "")).join(" ")}
      </div>
      <div
        style={{
          position: "absolute",
          top: 1080,
          width: 460,
          height: 460,
          borderRadius: "50%",
          overflow: "hidden",
          border: `10px solid ${INK}`,
          transform: `scale(${circle})`,
        }}
      >
        <OffthreadVideo
          muted
          src={staticFile(`${ASSET_DIR}/base_fx.mp4`)}
          startFrom={Math.round(CARD.from * FPS)}
          style={{ width: 460 * 1.6, height: (460 * 1.6 * 1920) / 1080, marginLeft: -(460 * 0.3), marginTop: -(460 * 0.62) }}
        />
      </div>
    </AbsoluteFill>
  );
};

// Profile pill when you say "ja sam Bane".
const ProfileChip: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const inn = spring({ frame, fps, config: { damping: 13, stiffness: 180 } });
  const out = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 1920 * 0.79,
          display: "flex",
          alignItems: "center",
          gap: 22,
          padding: "16px 36px 16px 16px",
          background: BRAND_YELLOW,
          borderRadius: 999,
          boxShadow: "0 18px 40px rgba(0,0,0,.35)",
          transform: `translateY(${(1 - inn) * 60}px) scale(${0.8 + 0.2 * inn})`,
          opacity: Math.min(inn, out),
          fontFamily: FF,
        }}
      >
        <Img src={staticFile(`${ASSET_DIR}/profile.jpg`)} style={{ width: 104, height: 104, borderRadius: "50%", border: `5px solid ${INK}` }} />
        <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.05 }}>
          <span style={{ fontSize: 52, fontWeight: 700, color: INK, letterSpacing: -1 }}>Bane</span>
          <span style={{ fontSize: 28, color: INK, opacity: 0.75 }}>AI · Claude · montaža</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Follow chip over the last lines: avatar + Zaprati → ✓ Zapraćeno, small tag above.
const FollowChip: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = spring({ frame, fps, config: { damping: 14, stiffness: 200 } });
  const flipF = Math.round((FOLLOW.flipAt - FOLLOW.from) * fps);
  const followed = frame >= flipF;
  const flip = spring({ frame: frame - flipF, fps, config: { damping: 9, stiffness: 320 } });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 120, top: 1920 * 0.76, transform: `translateX(${(1 - inn) * -80}px)`, opacity: inn, display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start" }}>
        <div style={{ marginLeft: 120, background: "#fff", color: INK, fontFamily: FF, fontWeight: 700, fontSize: 30, padding: "6px 16px", borderRadius: 6, transform: "rotate(-3deg)" }}>
          AI montaža
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Img src={staticFile(`${ASSET_DIR}/profile.jpg`)} style={{ width: 96, height: 96, borderRadius: "50%", border: `5px solid ${BRAND_YELLOW}` }} />
          <div
            style={{
              fontFamily: FF,
              fontWeight: 700,
              fontSize: 42,
              padding: "16px 34px",
              borderRadius: 999,
              background: followed ? INK : BRAND_YELLOW,
              color: followed ? BRAND_YELLOW : INK,
              transform: `scale(${followed ? 0.92 + 0.08 * flip : 1})`,
              boxShadow: "0 12px 30px rgba(0,0,0,.3)",
            }}
          >
            {followed ? "✓ Zapraćeno" : "+ Zaprati"}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const wipe = interpolate(frame, [0, 9], [100, 0], { extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const avatar = spring({ frame: frame - 6, fps, config: { damping: 12, stiffness: 170 } });
  const name = spring({ frame: frame - 12, fps, config: { damping: 15 } });
  const btn = spring({ frame: frame - 18, fps, config: { damping: 12 } });
  const followed = frame > 50;
  const flip = spring({ frame: frame - 50, fps, config: { damping: 10, stiffness: 300 } });
  return (
    <AbsoluteFill style={{ transform: `translateY(${wipe}%)`, background: BRAND_YELLOW, alignItems: "center", justifyContent: "center", fontFamily: FF }}>
      <div style={{ position: "absolute", inset: 70, border: `3px solid ${INK}`, opacity: 0.85 }} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <Img src={staticFile(`${ASSET_DIR}/profile.jpg`)} style={{ width: 380, height: 380, borderRadius: "50%", border: `12px solid ${INK}`, transform: `scale(${avatar})` }} />
        <div style={{ fontSize: 132, fontWeight: 700, color: INK, letterSpacing: -4, opacity: name, transform: `translateY(${(1 - name) * 40}px)` }}>Bane</div>
        <div style={{ fontSize: 44, color: INK, opacity: name * 0.8, marginTop: -18 }}>AI montaža bez iskustva</div>
        <div
          style={{
            marginTop: 20,
            padding: "26px 70px",
            borderRadius: 999,
            background: followed ? "transparent" : INK,
            border: `6px solid ${INK}`,
            color: followed ? INK : BRAND_YELLOW,
            fontSize: 56,
            fontWeight: 700,
            transform: `scale(${btn * (followed ? 0.94 + 0.06 * flip : 1)})`,
          }}
        >
          {followed ? "Zapraćeno ✓" : "Zaprati"}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const sec = (s: number) => Math.round(s * FPS);

export const BaneEdit: React.FC<Props> = ({ musicVolume, musicStartSec, captionSize, defaultCaptionY }) => {
  useHelvetica();
  const videoFrames = sec(VIDEO_SEC);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={videoFrames}>
        <Punch>
          <OffthreadVideo src={staticFile(`${ASSET_DIR}/base_fx.mp4`)} />
        </Punch>
      </Sequence>
      <Sequence from={sec(11.0)} durationInFrames={sec(2.3)}>
        <ProfileChip />
      </Sequence>
      {BIG_WORDS.map((b) => (
        <Sequence key={b.s} from={sec(b.s)} durationInFrames={Math.max(1, sec(b.e) - sec(b.s))}>
          <BigWord text={b.text} />
        </Sequence>
      ))}
      <Sequence from={sec(CARD.from)} durationInFrames={sec(CARD.to) - sec(CARD.from)}>
        <BrandCard />
      </Sequence>
      <Sequence from={sec(FOLLOW.from)} durationInFrames={sec(FOLLOW.to) - sec(FOLLOW.from)}>
        <FollowChip />
      </Sequence>
      <Sequence durationInFrames={videoFrames}>
        <Captions size={captionSize} defaultY={defaultCaptionY} />
      </Sequence>
      <Sequence from={videoFrames}>
        <EndCard />
      </Sequence>
      <Audio
        src={staticFile(`${ASSET_DIR}/music.mp3`)}
        startFrom={sec(musicStartSec)}
        volume={(f) => {
          const fadeIn = interpolate(f, [0, 12], [0, 1], { extrapolateRight: "clamp" });
          const endLift = interpolate(f, [videoFrames - 6, videoFrames + 6], [musicVolume, Math.min(1, musicVolume * 3)], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const fadeOut = interpolate(f, [TOTAL_FRAMES - 24, TOTAL_FRAMES], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return fadeIn * endLift * fadeOut;
        }}
      />
    </AbsoluteFill>
  );
};
