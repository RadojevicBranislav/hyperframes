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
  Easing,
} from "remotion";
import { z } from "zod";
import words from "./captions.json";

// Look of reference reel AQOA7: deep forest green + cream + muted gold, high-contrast serif for titles and
// captions, gold serif italics for the payoff word, heavy geometric sans for big words and the CTA, mono on
// "instruction" receipts. Hard cuts, masked line reveals, receipts sliding out from a shelf, drawn rules.

export const GREEN = "#1B3A29";
const GREEN_DEEP = "#163222";
const CREAM = "#EFE8DA";
const GOLD = "#C9A867";
const GOLD_DARK = "#9C7A3C";
const MUTED = "#7E9A86";
const RED = "#D2546A";
export const FPS = 30;
// ---- per-video settings: ASSET_DIR, VIDEO_SEC, THUMBS and every block under "timing" ----
export const ASSET_DIR = "img3834"; // public/<ASSET_DIR>: base_fx_ref.mp4, music.mp3, profile.jpg, thumbs/0..N.jpg, the 6 font files
export const VIDEO_SEC = 72.53; // exact duration of base_fx_ref.mp4
const THUMBS = 8; // number of thumbs/*.jpg (his finished edits) for the hook grid
export const END_CARD_SEC = 2.6;
export const TOTAL_FRAMES = Math.round((VIDEO_SEC + END_CARD_SEC) * FPS);
const VIDEO = `${ASSET_DIR}/base_fx_ref.mp4`;

export const justAiSchema = z.object({
  musicVolume: z.number().min(0).max(1),
  musicStartSec: z.number().min(0),
  captionSize: z.number().min(30).max(160),
  defaultCaptionY: z.number().min(0.3).max(0.95),
});

type Props = z.infer<typeof justAiSchema>;
type Word = { w: string; s: number; e: number };
const WORDS = words as Word[];

const SERIF = "RefSerif, 'Playfair Display', Georgia, serif";
const SERIF_I = "RefSerifItalic, 'Instrument Serif', Georgia, serif";
const SANS = "RefSans, Montserrat, Arial, sans-serif";
const SANS_B = "RefSansBold, Montserrat, Arial, sans-serif";
const MONO = "RefMono, 'Space Mono', Consolas, monospace";
const HAND = "RefHand, 'Permanent Marker', cursive";
const FONTS: [string, string][] = [
  ["RefSerif", "PlayfairDisplay-Regular.ttf"],
  ["RefSerifItalic", "InstrumentSerif-Italic.ttf"],
  ["RefSans", "Montserrat-ExtraBold.ttf"],
  ["RefSansBold", "Montserrat-Bold.ttf"],
  ["RefMono", "SpaceMono-Bold.ttf"],
  ["RefHand", "PermanentMarker-Regular.ttf"],
];

const sec = (s: number) => Math.round(s * FPS);
const clean = (w: string) => w.replace(/[…]+$/g, "");
const inR = (t: number, a: number, b: number) => t >= a && t < b;

// ---------- timing (edit seconds) ----------
const HOOK = { from: 0.98, to: 3.3 };
const BW = { from: 12.9, to: 14.75 };
const RECEIPTS = [
  { from: 17.2, to: 18.85, n: "01", tc: "00:00:17:06", text: "IZABERI PRAVI MODEL." },
  { from: 25.18, to: 29.05, n: "02", tc: "00:00:25:05", text: "DAJ CLAUDEU UPUTSTVO ZA IZGLED BRENDA." },
  { from: 37.36, to: 42.75, n: "03", tc: "00:00:37:11", text: "POKAŽI MI PLAN KADAR PO KADAR." },
];
const SCRIPT_CARD = { from: 48.98, to: 49.8, tc: "00:00:48:29" };
const APPS = { from: 52.56, to: 55.35, gone: [52.84, 53.28, 53.52], payoff: 54.74 };
const LATER = { from: 63.12, to: 65.0, tc: "00:01:03:04", lines: ["SLEDEĆE", "NEDELJE"] };
const CTA = { from: 67.6, to: VIDEO_SEC };
const FOLLOW = { from: 69.6, to: VIDEO_SEC, flipAt: 70.9 };
const BIG_WORDS: { s: number; e: number; text: string; italic?: boolean }[] = [
  { s: 16.46, e: 17.15, text: "vreme.", italic: true },
  { s: 56.1, e: 56.8, text: "jednostavno" },
];
const PUNCH = [
  { from: 32.38, to: 33.5, scale: 1.22 },
  { from: 55.44, to: 56.1, scale: 1.18 },
  { from: 56.8, to: 57.0, scale: 1.18 },
  { from: 58.74, to: 60.6, scale: 1.3 },
  { from: 65.04, to: 67.6, scale: 1.2 },
];
const CAPTION_Y = [
  { from: 25.1, to: 29.08, y: 0.7 },
  { from: 29.08, to: 32.4, y: 0.6 },
  { from: 42.8, to: 49.0, y: 0.93 },
  { from: 60.5, to: 63.1, y: 0.88 },
  { from: 69.6, to: 72.6, y: 0.9 },
  { from: 32.38, to: 33.5, y: 0.75 },
  { from: 55.44, to: 57.0, y: 0.74 },
  { from: 58.74, to: 60.5, y: 0.76 },
  { from: 65.04, to: 67.6, y: 0.75 },
];
const NO_CAPTIONS = [HOOK, SCRIPT_CARD, LATER];

const useFonts = () => {
  const [handle] = useState(() => delayRender("Loading reference fonts"));
  useEffect(() => {
    Promise.all(
      FONTS.map(([name, file]) =>
        new FontFace(name, `url(${staticFile(`${ASSET_DIR}/${file}`)})`).load().then((f) => document.fonts.add(f)),
      ),
    )
      .catch((e) => console.error(e))
      .finally(() => continueRender(handle));
  }, [handle]);
};

// Line that rises out of a mask (reference title reveals).
const Rise: React.FC<{ delay?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ delay = 0, children, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ overflow: "hidden", ...style }}>
      <div style={{ transform: `translateY(${(1 - p) * 105}%)` }}>{children}</div>
    </div>
  );
};

const Rule: React.FC<{ width: number; delay?: number; color?: string }> = ({ width, delay = 0, color = CREAM }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return <div style={{ width: width * p, height: 2, background: color, opacity: 0.7 }} />;
};

// ---------- captions: serif phrase in a green box, upcoming words muted ----------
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
  const t = frame / FPS;
  if (NO_CAPTIONS.some((r) => inR(t, r.from, r.to)) || BIG_WORDS.some((b) => inR(t, b.s, b.e))) return null;
  const chunk = CHUNKS.find((c) => inR(t, c.s, c.until));
  if (!chunk) return null;
  const y = (CAPTION_Y.find((r) => inR(t, r.from, r.to))?.y ?? defaultY) * 1920;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          transform: "translateY(-50%)",
          background: GREEN,
          borderRadius: 3,
          padding: `${size * 0.1}px ${size * 0.24}px ${size * 0.14}px`,
          fontFamily: SERIF,
          fontSize: size,
          lineHeight: 1.1,
          letterSpacing: -0.3,
          whiteSpace: "nowrap",
          boxShadow: "0 6px 18px rgba(0,0,0,.18)",
        }}
      >
        {chunk.words.map((w, i) => (
          <span key={i} style={{ color: t >= w.s ? CREAM : MUTED }}>
            {(i ? " " : "") + clean(w.w)}
          </span>
        ))}
      </div>
    </div>
  );
};

// ---------- big word: green box, ruler ticks, heavy sans or gold italic ----------
const BigWord: React.FC<{ text: string; italic?: boolean }> = ({ text, italic }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 1920 * 0.6, transform: "translateY(-50%)", width: 900, boxSizing: "border-box", paddingLeft: 40, paddingRight: 40, background: GREEN, borderRadius: 10, padding: "18px 0 30px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", width: 820, height: 16 }}>
          {Array.from({ length: 51 }).map((_, i) => (
            <div key={i} style={{ width: 2, height: i % 10 === 0 ? 16 : i % 5 === 0 ? 10 : 6, background: i === 25 ? GOLD : CREAM, opacity: i === 25 ? 1 : 0.55 }} />
          ))}
        </div>
        <div style={{ overflow: "hidden" }}>
          <div
            style={{
              transform: `translateY(${(1 - p) * 100}%)`,
              fontFamily: italic ? SERIF_I : SANS,
              // shrink long words so they always stay inside the 820px-wide box
              fontSize: italic ? Math.min(190, Math.floor(820 / (0.48 * text.length))) : Math.min(150, Math.floor(820 / (0.74 * text.length))),
              whiteSpace: "nowrap",
              letterSpacing: italic ? -2 : -6,
              color: italic ? GOLD : CREAM,
              lineHeight: 1.05,
            }}
          >
            {text}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- hook card: "OVAJ VIDEO" + grid of his edits filling in ----------
const HookCard: React.FC = () => {
  const frame = useCurrentFrame();
  const slots = 15;
  const filled = Math.min(slots, Math.floor(frame / 4) + 1);
  return (
    <AbsoluteFill style={{ background: GREEN, alignItems: "center" }}>
      <div style={{ position: "absolute", top: 170, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <Rise style={{ fontFamily: SERIF, fontSize: 92, color: CREAM, letterSpacing: 1 }}>OVAJ VIDEO.</Rise>
        <Rise delay={6} style={{ fontFamily: SERIF_I, fontSize: 70, color: GOLD }}>i ovaj, i ovaj…</Rise>
      </div>
      <div style={{ position: "absolute", top: 470, display: "grid", gridTemplateColumns: "repeat(5, 170px)", gap: 14 }}>
        {Array.from({ length: slots }).map((_, i) => (
          <div key={i} style={{ width: 170, height: 302, border: `1.5px solid rgba(239,232,218,.25)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SERIF, fontSize: 28, color: "rgba(239,232,218,.35)", overflow: "hidden" }}>
            {i < filled ? <Img src={staticFile(`${ASSET_DIR}/thumbs/${i % THUMBS}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : i + 1}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// "Claude je montirao." over the wall right after the hook card
const HookPayoff: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center" }}>
    <div style={{ position: "absolute", top: 200, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
      <Rise style={{ fontFamily: SERIF, fontSize: 84, color: GREEN }}>Claude</Rise>
      <Rise delay={4} style={{ fontFamily: SERIF_I, fontSize: 100, color: GOLD_DARK }}>
        je montirao.
      </Rise>
    </div>
  </AbsoluteFill>
);

// ---------- black & white + hand-drawn red circle (reference 30-31s) ----------
const CircleMe: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const word = interpolate(frame, [12, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const len = 2000;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path
          transform="translate(0,200)"
          d="M 560 360 C 770 350 810 520 780 690 C 750 870 560 910 425 870 C 290 830 250 640 290 500 C 335 365 470 330 600 352"
          fill="none"
          stroke={RED}
          strokeWidth={9}
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - draw)}
        />
        <path d="M 250 300 q 60 -40 120 10" fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" strokeDasharray={300} strokeDashoffset={300 * (1 - word)} />
      </svg>
      <div style={{ position: "absolute", left: 90, top: 200, fontFamily: HAND, fontSize: 92, color: RED, opacity: word, transform: "rotate(-8deg)" }}>amater</div>
    </AbsoluteFill>
  );
};

// ---------- instruction receipt sliding out of a green shelf ----------
const Receipt: React.FC<{ n: string; tc: string; text: string; durationInFrames: number }> = ({ n, tc, text, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const hide = interpolate(frame, [durationInFrames - 7, durationInFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chars = Math.floor(interpolate(frame, [6, 6 + text.length * 0.9], [0, text.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const H = 330;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 150, width: 640, height: H + 40, overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            left: 20,
            right: 20,
            top: 0,
            height: H,
            transform: `translateY(${(-1 + out - hide) * H}px)`,
            background: "#F4EFE4",
            padding: "26px 30px",
            fontFamily: MONO,
            color: "#1d1d1b",
            boxShadow: "0 18px 30px rgba(0,0,0,.25)",
            clipPath: "polygon(0 0,100% 0,100% 96%,96% 100%,92% 96%,88% 100%,84% 96%,80% 100%,76% 96%,72% 100%,68% 96%,64% 100%,60% 96%,56% 100%,52% 96%,48% 100%,44% 96%,40% 100%,36% 96%,32% 100%,28% 96%,24% 100%,20% 96%,16% 100%,12% 96%,8% 100%,4% 96%,0 100%)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 19, letterSpacing: 2 }}>
            <span>INSTRUKCIJA</span>
            <span>{n}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, opacity: 0.6, marginTop: 4, letterSpacing: 1 }}>
            <span>{tc}</span>
            <span>ZA CLAUDE</span>
          </div>
          <div style={{ borderTop: "2px dashed rgba(0,0,0,.35)", margin: "16px 0" }} />
          <div style={{ fontSize: 34, lineHeight: 1.25, minHeight: 130 }}>{text.slice(0, chars)}</div>
          <div style={{ borderTop: "2px dashed rgba(0,0,0,.35)", margin: "12px 0 10px" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, letterSpacing: 2 }}>
            <span>UKUPNO</span>
            <span>1 REČENICA</span>
          </div>
        </div>
      </div>
      {/* shelf */}
      <div style={{ position: "absolute", top: 138, width: 680, height: 16, background: GREEN_DEEP, borderRadius: 3, boxShadow: "0 6px 14px rgba(0,0,0,.35)" }} />
    </AbsoluteFill>
  );
};

// ---------- framed green "movie script" card with speaker in a circle ----------
const ScriptCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = SCRIPT_CARD.from + frame / fps;
  const said = WORDS.filter((w) => w.s >= SCRIPT_CARD.from - 0.05 && w.s <= t + 0.05 && w.s < SCRIPT_CARD.to + 0.4).map((w) => clean(w.w).replace(/[.,]$/, ""));
  const circle = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 200 } });
  const last = said.length > 2 ? said[said.length - 1] : "";
  const head = last ? said.slice(0, -1) : said;
  return (
    <AbsoluteFill style={{ background: GREEN, alignItems: "center" }}>
      <div style={{ position: "absolute", inset: "260px 110px", border: `2px solid rgba(239,232,218,.75)` }} />
      <div style={{ position: "absolute", inset: "272px 122px", border: `1px solid rgba(239,232,218,.35)` }} />
      {[[110, 260], [970, 260], [110, 1660], [970, 1660]].map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: x - 6, top: y - 6, width: 12, height: 12, transform: "rotate(45deg)", background: CREAM }} />
      ))}
      <div style={{ position: "absolute", top: 400, fontFamily: MONO, fontSize: 22, color: GOLD, letterSpacing: 4 }}>{SCRIPT_CARD.tc}</div>
      <div style={{ position: "absolute", top: 460, width: 760, textAlign: "center", fontFamily: SERIF, fontSize: 84, color: CREAM, lineHeight: 1.15 }}>
        {head.join(" ")}
        {last && <div style={{ fontFamily: SERIF_I, fontSize: 120, color: GOLD }}>{last}.</div>}
      </div>
      <div style={{ position: "absolute", top: 1080, width: 400, height: 400, borderRadius: "50%", overflow: "hidden", transform: `scale(${circle})` }}>
        <OffthreadVideo muted src={staticFile(VIDEO)} startFrom={sec(SCRIPT_CARD.from)} style={{ width: 640, height: 1138, marginLeft: -120, marginTop: -210, filter: "contrast(1.05) saturate(.86) sepia(.06)" }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- cream app card: editing apps disappear (reference 3-5s) ----------
const AppsCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = APPS.from + frame / fps;
  const card = spring({ frame, fps, config: { damping: 15, stiffness: 160 } });
  const apps = [
    { name: "CapCut", glyph: "✂", bg: "#111", fg: "#fff" },
    { name: "Premiere", glyph: "Pr", bg: "#2A0E5C", fg: "#C9A2FF" },
    { name: "Edits", glyph: "◧", bg: "linear-gradient(135deg,#F6A25C,#B05CF6,#4F7CF6)", fg: "#fff" },
  ];
  const payoff = t >= APPS.payoff;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 150, width: 640, height: 250, background: "#F2EDE3", borderRadius: 28, transform: `translateY(${(1 - card) * -40}px) scale(${0.9 + 0.1 * card})`, opacity: card, boxShadow: "0 20px 40px rgba(0,0,0,.25)", padding: "18px 30px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 15, letterSpacing: 2, color: "#555" }}>
          <span>ALATI ZA MONTAŽU</span>
          <span>{apps.filter((_, i) => t < APPS.gone[i]).length} APP</span>
        </div>
        {!payoff ? (
          <div style={{ display: "flex", gap: 34, marginTop: 26, justifyContent: "center" }}>
            {apps.map((a, i) => {
              const g = spring({ frame: frame - sec(APPS.gone[i] - APPS.from), fps, config: { damping: 12, stiffness: 260 } });
              const s = t < APPS.gone[i] ? 1 : Math.max(0, 1 - g);
              return (
                <div key={a.name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, transform: `scale(${s})`, opacity: s, width: 130 }}>
                  <div style={{ width: 118, height: 118, borderRadius: 28, background: a.bg, color: a.fg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontSize: 52 }}>{a.glyph}</div>
                  <div style={{ fontFamily: SANS_B, fontSize: 18, color: "#333" }}>{a.name}</div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ textAlign: "center", marginTop: 34, fontFamily: SERIF_I, fontSize: 110, color: GREEN }}>samo AI.</div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- "A FEW MINUTES LATER" style card ----------
const LaterCard: React.FC = () => (
  <AbsoluteFill style={{ background: GREEN, alignItems: "center", justifyContent: "center" }}>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <Rise style={{ fontFamily: MONO, fontSize: 24, color: GOLD, letterSpacing: 5 }}>{LATER.tc}</Rise>
      {LATER.lines.map((l, i) => (
        <Rise key={l} delay={4 + i * 4} style={{ fontFamily: SERIF, fontSize: 132, color: CREAM, lineHeight: 1.0, letterSpacing: 2 }}>
          {l}
        </Rise>
      ))}
      <div style={{ marginTop: 18 }}>
        <Rule width={120} delay={14} color={GOLD} />
      </div>
    </div>
  </AbsoluteFill>
);

// ---------- CTA card (reference: Comment "EDIT") ----------
const CtaCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 16, stiffness: 170 } });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 150, left: "50%", marginLeft: -430, width: 860, boxSizing: "border-box", padding: "26px 40px 24px", background: GREEN, borderRadius: 16, textAlign: "center", transform: `translateY(${(1 - p) * -30}px)`, opacity: p, boxShadow: "0 16px 34px rgba(0,0,0,.3)" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 18 }}>
          <span style={{ fontFamily: SANS_B, fontSize: 64, color: CREAM, letterSpacing: -1 }}>Uđi na</span>
          <span style={{ fontFamily: SERIF_I, fontSize: 84, color: GOLD }}>“Skool”</span>
        </div>
        <div style={{ fontFamily: SANS_B, fontSize: 28, color: CREAM, opacity: 0.85, marginTop: 4 }}>i dobićeš celo uputstvo za svoj brend</div>
      </div>
    </AbsoluteFill>
  );
};

const FollowChip: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = spring({ frame, fps, config: { damping: 14, stiffness: 200 } });
  const flipF = sec(FOLLOW.flipAt - FOLLOW.from);
  const followed = frame >= flipF;
  const flip = spring({ frame: frame - flipF, fps, config: { damping: 9, stiffness: 320 } });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 150, top: 1920 * 0.76, opacity: inn, transform: `translateY(${(1 - inn) * 30}px)` }}>
        <div style={{ marginLeft: 118, marginBottom: 10, display: "inline-block", background: CREAM, color: GREEN, fontFamily: SERIF_I, fontSize: 40, padding: "2px 18px 6px", borderRadius: 6 }}>AI montaža</div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Img src={staticFile(`${ASSET_DIR}/profile.jpg`)} style={{ width: 92, height: 92, borderRadius: "50%", border: `4px solid ${CREAM}` }} />
          <div style={{ fontFamily: SANS_B, fontSize: 38, padding: "16px 34px", borderRadius: 999, background: GREEN, color: CREAM, transform: `scale(${followed ? 0.94 + 0.06 * flip : 1})`, boxShadow: "0 10px 24px rgba(0,0,0,.28)" }}>
            {followed ? "✓ Zapraćeno" : "+ Zaprati"}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const ProfileChip: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const inn = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });
  const out = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 1920 * 0.79, display: "flex", alignItems: "center", gap: 18, padding: "12px 34px 12px 12px", background: GREEN, borderRadius: 999, opacity: Math.min(inn, out), transform: `translateY(${(1 - inn) * 40}px)`, boxShadow: "0 14px 30px rgba(0,0,0,.3)" }}>
        <Img src={staticFile(`${ASSET_DIR}/profile.jpg`)} style={{ width: 92, height: 92, borderRadius: "50%", border: `4px solid ${CREAM}` }} />
        <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.05 }}>
          <span style={{ fontFamily: SERIF, fontSize: 50, color: CREAM }}>Bane</span>
          <span style={{ fontFamily: SERIF_I, fontSize: 32, color: GOLD }}>AI · Claude · montaža</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const avatar = spring({ frame: frame - 3, fps, config: { damping: 14, stiffness: 170 } });
  const followed = frame > 45;
  const flip = spring({ frame: frame - 45, fps, config: { damping: 10, stiffness: 300 } });
  return (
    <AbsoluteFill style={{ background: GREEN, alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: "180px 90px", border: `2px solid rgba(239,232,218,.7)` }} />
      {[[90, 180], [990, 180], [90, 1740], [990, 1740]].map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: x - 6, top: y - 6, width: 12, height: 12, transform: "rotate(45deg)", background: CREAM }} />
      ))}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <Img src={staticFile(`${ASSET_DIR}/profile.jpg`)} style={{ width: 340, height: 340, borderRadius: "50%", border: `8px solid ${CREAM}`, transform: `scale(${avatar})` }} />
        <Rise delay={8} style={{ fontFamily: SERIF, fontSize: 140, color: CREAM, letterSpacing: 2 }}>BANE</Rise>
        <Rise delay={13} style={{ fontFamily: SERIF_I, fontSize: 70, color: GOLD, marginTop: -20 }}>AI montaža bez iskustva</Rise>
        <div style={{ marginTop: 10 }}>
          <Rule width={160} delay={16} color={GOLD} />
        </div>
        <div style={{ marginTop: 26, fontFamily: SANS_B, fontSize: 46, padding: "20px 60px", borderRadius: 999, background: followed ? CREAM : "transparent", color: followed ? GREEN : CREAM, border: `3px solid ${CREAM}`, transform: `scale(${followed ? 0.95 + 0.05 * flip : 1})` }}>
          {followed ? "✓ Zapraćeno" : "+ Zaprati"}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Footage: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const punch = PUNCH.find((r) => inR(t, r.from, r.to))?.scale ?? 1;
  const bw = inR(t, BW.from, BW.to);
  return (
    <AbsoluteFill style={{ transform: `scale(${punch})`, transformOrigin: "50% 33%" }}>
      <OffthreadVideo
        src={staticFile(VIDEO)}
        style={{ filter: bw ? "grayscale(1) contrast(1.15) brightness(1.02)" : "contrast(1.05) saturate(.86) sepia(.06) brightness(.99)" }}
      />
      {/* soft vignette like the reference's moody room */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(10,20,14,.28) 100%)" }} />
    </AbsoluteFill>
  );
};

const Seq: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => (
  <Sequence from={sec(a)} durationInFrames={Math.max(1, sec(b) - sec(a))}>
    {children}
  </Sequence>
);

export const JustAiEdit: React.FC<Props> = ({ musicVolume, musicStartSec, captionSize, defaultCaptionY }) => {
  useFonts();
  const videoFrames = sec(VIDEO_SEC);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={videoFrames}>
        <Footage />
      </Sequence>
      <Seq a={HOOK.from} b={HOOK.to}>
        <HookCard />
      </Seq>
      <Seq a={HOOK.to} b={4.15}>
        <HookPayoff />
      </Seq>
      <Seq a={11.0} b={12.9}>
        <ProfileChip />
      </Seq>
      <Seq a={BW.from} b={BW.to}>
        <CircleMe />
      </Seq>
      {RECEIPTS.map((r) => (
        <Seq key={r.n} a={r.from} b={r.to}>
          <Receipt n={r.n} tc={r.tc} text={r.text} durationInFrames={sec(r.to) - sec(r.from)} />
        </Seq>
      ))}
      {BIG_WORDS.map((b) => (
        <Seq key={b.s} a={b.s} b={b.e}>
          <BigWord text={b.text} italic={b.italic} />
        </Seq>
      ))}
      <Seq a={SCRIPT_CARD.from} b={SCRIPT_CARD.to}>
        <ScriptCard />
      </Seq>
      <Seq a={APPS.from} b={APPS.to}>
        <AppsCard />
      </Seq>
      <Seq a={LATER.from} b={LATER.to}>
        <LaterCard />
      </Seq>
      <Seq a={CTA.from} b={CTA.to}>
        <CtaCard />
      </Seq>
      <Seq a={FOLLOW.from} b={FOLLOW.to}>
        <FollowChip />
      </Seq>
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
          const endLift = interpolate(f, [videoFrames - 6, videoFrames + 6], [musicVolume, Math.min(1, musicVolume * 3)], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const fadeOut = interpolate(f, [TOTAL_FRAMES - 24, TOTAL_FRAMES], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return fadeIn * endLift * fadeOut;
        }}
      />
    </AbsoluteFill>
  );
};
