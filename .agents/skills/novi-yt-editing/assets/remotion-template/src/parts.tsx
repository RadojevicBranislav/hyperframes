import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { C, clamp, easeInOut, easeOut } from "./scenes/kit";
import { INTER, MONO, TIGHT, useSceneFonts } from "./scenes/fonts";

export type Mark = { at: number; rects: number[][] };

/** Same stage as the animation scenes: near black, soft lift, hairline grid. */
export const Backdrop: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(1200px 760px at 50% 8%, rgba(96,116,160,0.20), rgba(96,116,160,0) 70%)",
      }}
    />
    <AbsoluteFill
      style={{
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
      }}
    />
  </AbsoluteFill>
);

const CARD_W = 1590;
const BAR = 58;
const BODY_H = 836;
const CARD_X = 70;
const CARD_Y = (1080 - BAR - BODY_H) / 2;

const Frame: React.FC<{
  url: string;
  scale: number;
  origin: string;
  children: React.ReactNode;
  dark?: boolean;
}> = ({ url, scale, origin, children }) => (
  <div
    style={{
      position: "absolute",
      left: CARD_X,
      top: CARD_Y,
      width: CARD_W,
      height: BAR + BODY_H,
      borderRadius: 20,
      overflow: "hidden",
      transform: `scale(${scale})`,
      transformOrigin: origin,
      background: "#fff",
      boxShadow: "0 40px 90px rgba(0,0,0,0.55), 0 0 0 1px rgba(220,230,255,0.12)",
    }}
  >
    <div
      style={{
        height: BAR,
        background: C.s2,
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "0 22px",
        borderBottom: `1px solid ${C.line}`,
      }}
    >
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 13, height: 13, borderRadius: 7, background: "#3A4254" }} />
      ))}
      <div
        style={{
          marginLeft: 18,
          background: C.s1,
          borderRadius: 9,
          padding: "7px 18px",
          minWidth: 620,
          fontFamily: MONO,
          fontSize: 21,
          color: C.t2,
          whiteSpace: "nowrap",
        }}
      >
        {url}
      </div>
    </div>
    <div style={{ height: BODY_H, overflow: "hidden", position: "relative", background: "#fff" }}>
      {children}
    </div>
  </div>
);

/** Entry: the card sits small for 12 frames, then grows to full size (analysis: hold, then push toward the proof). */
const cardScale = (f: number) => 0.8 + 0.2 * easeInOut((f - 12) / 54);

/**
 * Real screenshot in a browser card. `marks[i].rects` are css px of the screenshot; each mark is highlighted
 * with the yellow marker from its frame `at`, and the page scrolls so that the current mark is in view.
 */
export const WebCard: React.FC<{
  src: string;
  url: string;
  cssW: number;
  cssH: number;
  marks: Mark[];
  zoom?: number;
  startY?: number;
  endY?: number;
  dur: number;
}> = ({ src, url, cssW, cssH, marks, zoom = 2.1, startY = 0, endY, dur }) => {
  const f = useCurrentFrame();
  useSceneFonts();
  const s = Math.min(zoom, CARD_W / cssW);
  const pageW = cssW * s;
  const left = (CARD_W - pageW) / 2;
  const maxY = Math.max(0, cssH * s - BODY_H);
  const targetOf = (m: Mark) => {
    const top = m.rects[0][1] * s,
      bottom = (m.rects[m.rects.length - 1][1] + m.rects[m.rects.length - 1][3]) * s;
    return clamp((top + bottom) / 2 - BODY_H * 0.45, 0, maxY);
  };
  // eased scroll through the marks, each move finishing just as its underline starts
  let y = clamp(startY * s, 0, maxY);
  for (const m of marks) {
    const t = easeInOut((f - (m.at - 22)) / 28);
    y = y + (targetOf(m) - y) * t;
  }
  if (!marks.length && endY !== undefined)
    y = y + (clamp(endY * s, 0, maxY) - y) * easeInOut((f - 24) / Math.max(30, dur - 40));
  const focus = marks[0]
    ? (marks[0].rects[0][1] * s - targetOf(marks[0]) + BAR) / (BAR + BODY_H)
    : 0.4;
  return (
    <AbsoluteFill>
      <Backdrop />
      <Frame
        url={url}
        scale={cardScale(f) * (1 + 0.015 * clamp(f / dur))}
        origin={`50% ${Math.round(clamp(focus, 0.15, 0.85) * 100)}%`}
      >
        <div style={{ position: "absolute", left, top: -y, width: pageW, height: cssH * s }}>
          <Img src={staticFile(src)} style={{ width: pageW, height: cssH * s, display: "block" }} />
          {marks.map((m, mi) => {
            const total = m.rects.reduce((a, r) => a + r[2], 0);
            // ~1500 css px per second, across line breaks
            let drawn = clamp((f - m.at) / Math.max(10, (total * s) / 48)) * total;
            return m.rects.map(([x, ry, w, h], i) => {
              const part = clamp(drawn / w);
              drawn -= w;
              return (
                <div
                  key={`${mi}-${i}`}
                  style={{
                    position: "absolute",
                    left: x * s - 3,
                    top: ry * s - 1,
                    width: (w * s + 6) * part,
                    height: h * s + 2,
                    background: "#FFDC00",
                    mixBlendMode: "multiply",
                    borderRadius: 3,
                  }}
                />
              );
            });
          })}
        </div>
        <AbsoluteFill style={{ background: "rgba(8,10,16,0.055)" }} />
      </Frame>
    </AbsoluteFill>
  );
};

/** OBS recording of the real site, playing inside the same browser card. */
export const TakeCard: React.FC<{
  src: string;
  url: string;
  startAt: number;
  rate?: number;
  dur: number;
}> = ({ src, url, startAt, rate = 1, dur }) => {
  const f = useCurrentFrame();
  useSceneFonts();
  return (
    <AbsoluteFill>
      <Backdrop />
      <Frame
        url={url}
        scale={0.86 + 0.14 * easeInOut((f - 8) / 50) + 0.01 * clamp(f / dur)}
        origin="50% 45%"
      >
        <Video
          src={staticFile(src)}
          muted
          trimBefore={Math.round(startAt * 30)}
          playbackRate={rate}
          objectFit="cover"
          style={{ width: CARD_W, height: BODY_H }}
        />
      </Frame>
    </AbsoluteFill>
  );
};

/** Public clip of the person in a rounded card with a slow push-in; small source tag. */
export const ClipCard: React.FC<{ src: string; startAt?: number; dur: number; tag?: string }> = ({
  src,
  startAt = 0,
  dur,
  tag,
}) => {
  const f = useCurrentFrame();
  useSceneFonts();
  const w = interpolate(f, [0, Math.max(dur, 90)], [1400, 1500], {
    extrapolateRight: "clamp",
    easing: easeInOut,
  });
  const h = (w * 9) / 16;
  return (
    <AbsoluteFill>
      <Backdrop />
      <div
        style={{
          position: "absolute",
          left: 865 - w / 2,
          top: 540 - h / 2,
          width: w,
          height: h,
          borderRadius: 18,
          overflow: "hidden",
          boxShadow: "0 40px 90px rgba(0,0,0,0.6), 0 0 0 1px rgba(220,230,255,0.12)",
        }}
      >
        <Video
          src={staticFile(src)}
          muted
          trimBefore={Math.round(startAt * 30)}
          objectFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
        {tag ? (
          <div
            style={{
              position: "absolute",
              left: 18,
              bottom: 16,
              padding: "6px 12px",
              borderRadius: 8,
              background: "rgba(8,10,16,0.72)",
              color: C.t2,
              fontFamily: MONO,
              fontSize: 20,
            }}
          >
            {tag}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/** Lower third used the first time the person is named. */
export const NameTag: React.FC<{ name: string; role: string }> = ({ name, role }) => {
  const f = useCurrentFrame();
  useSceneFonts();
  const k = easeOut(f / 12);
  return (
    <div
      style={{
        position: "absolute",
        left: 110,
        bottom: 110,
        opacity: k,
        transform: `translateY(${(1 - k) * 28}px)`,
        padding: "18px 30px 18px 26px",
        background: "rgba(9,11,15,0.88)",
        borderRadius: 14,
        borderLeft: `8px solid ${C.acc}`,
      }}
    >
      <div style={{ fontFamily: TIGHT, fontSize: 58, color: C.t1 }}>{name}</div>
      <div style={{ fontFamily: INTER, fontSize: 30, color: C.t2 }}>{role}</div>
    </div>
  );
};

/** Full-screen photo of the person with a slow push-in toward the face. */
export const PhotoShot: React.FC<{ src: string; dur: number }> = ({ src, dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: 1920,
          height: 1080,
          objectFit: "cover",
          transform: `scale(${1.04 + 0.08 * easeInOut(f / dur)})`,
          transformOrigin: "42% 30%",
        }}
      />
    </AbsoluteFill>
  );
};

/** Opening: the thumbnail comes alive (code background drifts, person and title slide in, light sweep). */
export const ThumbOpen: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = clamp(f / dur);
  // frame 0 already reads as the thumbnail; motion is a settle, not an entrance from nothing
  const k = easeOut(f / 14);
  const sweep = interpolate(f, [8, 30], [-700, 2300], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ background: "#04140C", overflow: "hidden" }}>
      <Img
        src={staticFile("thumbnail/bg.png")}
        style={{
          width: 1920,
          height: 1080,
          transform: `scale(${1.1 - 0.06 * p}) translateX(${-24 * p}px)`,
        }}
      />
      <Img
        src={staticFile("thumbnail/person.png")}
        style={{
          position: "absolute",
          width: 1920,
          height: 1080,
          transform: `translateX(${(1 - k) * -60}px) scale(${1 + 0.035 * p})`,
          transformOrigin: "25% 100%",
        }}
      />
      <Img
        src={staticFile("thumbnail/text.png")}
        style={{
          position: "absolute",
          width: 1920,
          height: 1080,
          transform: `scale(${0.95 + 0.035 * k + 0.012 * p})`,
          transformOrigin: "72% 55%",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -200,
          left: sweep,
          width: 220,
          height: 1500,
          transform: "rotate(18deg)",
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Whip: the old picture accelerates out to the left, the new one flies in from the right, both motion blurred. */
export const Whip: React.FC<{
  children: React.ReactNode;
  dur: number;
  inWhip: boolean;
  outWhip: boolean;
}> = ({ children, dur, inWhip, outWhip }) => {
  const f = useCurrentFrame();
  const IN = 6,
    OUT = 5;
  let x = 0,
    blur = 0;
  if (inWhip && f < IN) {
    const k = 1 - Math.pow(f / IN, 0.45);
    x = 1500 * k;
    blur = 90 * k;
  }
  if (outWhip && f >= dur - OUT) {
    const k = Math.pow((f - (dur - OUT) + 1) / OUT, 2.2);
    x = -1500 * k;
    blur = 90 * k;
  }
  if (!x) return <AbsoluteFill>{children}</AbsoluteFill>;
  const id = `whip-${Math.round(blur)}`;
  return (
    <AbsoluteFill>
      <Backdrop />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id} x="-20%" y="0%" width="140%" height="100%">
          <feGaussianBlur stdDeviation={`${blur} 0`} />
        </filter>
      </svg>
      <AbsoluteFill style={{ transform: `translateX(${x}px)`, filter: `url(#${id})` }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
