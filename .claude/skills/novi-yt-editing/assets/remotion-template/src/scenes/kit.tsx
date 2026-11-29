import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { INTER, MONO, TIGHT, useSceneFonts } from "./fonts";

export type SceneProps = { durationInFrames: number; cues: number[] };

export const C = {
  bg: "#090B0F",
  s1: "#11141B",
  s2: "#181C25",
  s3: "#222836",
  line: "rgba(220,230,255,0.10)",
  line2: "rgba(220,230,255,0.22)",
  t1: "#F1F4F9",
  t2: "#AAB3C2",
  t3: "#6F798A",
  acc: "#FFDC00",
  accSoft: "rgba(255,220,0,0.14)",
  accGlow: "rgba(255,220,0,0.38)",
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOut = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
/** fast-out with one small overshoot (back, s = 1.3) */
export const back = (t: number) => {
  const x = clamp(t) - 1;
  return 1 + 2.3 * x * x * x + 1.3 * x * x;
};
/** deterministic pseudo random in [0,1) */
export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};
/** linear 0..1 progress that starts at frame `at` */
export const prog = (frame: number, at: number, dur = 10) => clamp((frame - at) / dur);
/** cue i, falling back to the previous one + 20 frames when the editor passes fewer cues */
export const cueAt = (cues: number[], i: number): number =>
  i < cues.length ? cues[i] : (cues[cues.length - 1] ?? 0) + 20 * (i - cues.length + 1);
/** Serbian thousands separator */
export const sr = (n: number) =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const Stage: React.FC<{
  durationInFrames: number;
  kicker?: string;
  title?: React.ReactNode;
  note?: string | false;
  center?: boolean;
  pip?: boolean;
  children: React.ReactNode;
}> = ({ durationInFrames, kicker, title, note, center, pip = true, children }) => {
  const frame = useCurrentFrame();
  useSceneFonts();
  // the camera "breathes": a slow push of 2 % across the whole scene; stage and grid stay still
  const push = 1 + 0.02 * clamp(frame / Math.max(1, durationInFrames));
  const originX = pip ? 880 : 960;
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: INTER, color: C.t1, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(1200px 760px at 50% 8%, rgba(96,116,160,0.20), rgba(96,116,160,0) 70%), radial-gradient(900px 700px at 12% 92%, rgba(70,110,180,0.08), rgba(0,0,0,0) 70%)",
        }}
      />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <defs>
          <pattern id="g1" width={48} height={48} patternUnits="userSpaceOnUse">
            <path d="M48 0H0V48" fill="none" stroke="#fff" strokeOpacity={0.03} strokeWidth={1} />
          </pattern>
          <pattern id="g4" width={192} height={192} patternUnits="userSpaceOnUse" y={-36}>
            <path
              d="M192 0H0V192"
              fill="none"
              stroke="#fff"
              strokeOpacity={0.035}
              strokeWidth={1}
            />
          </pattern>
        </defs>
        <rect width={1920} height={1080} fill="url(#g1)" />
        <rect width={1920} height={1080} fill="url(#g4)" />
      </svg>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 75% 75% at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.52) 100%)",
        }}
      />
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: `${originX}px 540px` }}>
        {(kicker || title) && (
          <div
            style={{
              position: "absolute",
              left: center ? 0 : 150,
              width: center ? 1920 : 1500,
              top: 92,
              textAlign: center ? "center" : "left",
            }}
          >
            {kicker && (
              <In at={0} dy={10}>
                <Mono style={{ fontSize: 24, color: C.t3 }}>{kicker}</Mono>
              </In>
            )}
            {title && (
              <div
                style={{
                  fontSize: 62,
                  fontWeight: 600,
                  letterSpacing: "-0.02em",
                  marginTop: 14,
                  lineHeight: 1.1,
                }}
              >
                {title}
              </div>
            )}
          </div>
        )}
        {children}
        {note !== false && note && (
          <div
            style={{
              position: "absolute",
              left: 150,
              top: 1002,
              padding: "6px 16px",
              borderRadius: 999,
              border: `1px solid ${C.line2}`,
              background: "rgba(17,20,27,0.8)",
            }}
          >
            <Mono style={{ fontSize: 20, color: C.t2, letterSpacing: "0.1em" }}>{note}</Mono>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** one entry motion for text and surfaces: rise + small overshoot, 10 frames */
export const In: React.FC<{
  at: number;
  dy?: number;
  dx?: number;
  dur?: number;
  from?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ at, dy = 28, dx = 0, dur = 10, from = 1, style, children }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, at, dur);
  const b = back(p);
  const o = easeOut(clamp(p * 1.6));
  return (
    <div
      style={{
        ...style,
        opacity: (style?.opacity === undefined ? 1 : Number(style.opacity)) * o,
        transform: `translate(${(1 - b) * dx}px, ${(1 - b) * dy}px) scale(${lerp(from, 1, b)})`,
        filter: p < 1 ? `blur(${(1 - o) * 8}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
};

export const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  at?: number;
  hot?: boolean;
  dim?: number;
  r?: number;
  level?: 1 | 2 | 3;
  dy?: number;
  dx?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({
  x,
  y,
  w,
  h,
  at = 0,
  hot,
  dim = 1,
  r = 20,
  level = 1,
  dy = 30,
  dx = 0,
  style,
  children,
}) => (
  <In
    at={at}
    dy={dy}
    dx={dx}
    from={0.96}
    style={{ position: "absolute", left: x, top: y, width: w, height: h }}
  >
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: r,
        background: `linear-gradient(180deg, ${level === 1 ? C.s2 : level === 2 ? C.s3 : "#2A3141"}, ${level === 1 ? C.s1 : C.s2})`,
        border: `${hot ? 2 : 1}px solid ${hot ? C.acc : C.line}`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.06), 0 28px 60px rgba(0,0,0,0.45)${hot ? `, 0 0 44px ${C.accSoft}` : ""}`,
        opacity: dim,
        ...style,
      }}
    >
      {children}
    </div>
  </In>
);

export const Mono: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({
  style,
  children,
}) => (
  <span
    style={{
      fontFamily: MONO,
      letterSpacing: "0.2em",
      textTransform: "uppercase",
      fontWeight: 500,
      ...style,
    }}
  >
    {children}
  </span>
);

export const Big: React.FC<{
  size: number;
  color?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ size, color = C.t1, style, children }) => (
  <span
    style={{
      fontFamily: TIGHT,
      fontWeight: 600,
      fontSize: size,
      letterSpacing: "-0.045em",
      lineHeight: 1,
      color,
      fontVariantNumeric: "tabular-nums",
      ...style,
    }}
  >
    {children}
  </span>
);

/** full-frame svg layer in stage coordinates */
export const Layer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg
    width={1920}
    height={1080}
    viewBox="0 0 1920 1080"
    style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
  >
    {children}
  </svg>
);

export const abs = (x: number, y: number, w?: number): React.CSSProperties => ({
  position: "absolute",
  left: x,
  top: y,
  width: w,
});

/** point on a cubic bezier */
export const bez = (p: number[][], t: number): [number, number] => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [0, 1].map((d) => k.reduce((s, v, i) => s + v * p[i][d], 0)) as [number, number];
};
