import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, back, clamp, easeOut } from "./scenes/kit";
import { INTER, TIGHT, useSceneFonts } from "./scenes/fonts";

/** Frames of the cut where the words are spoken. */
export const CTA = { from: 7552, like: 7558, subscribe: 7581, comment: 7612, end: 7720 };

const Thumb: React.FC<{ color: string }> = ({ color }) => (
  <svg width={46} height={46} viewBox="0 0 24 24" fill={color}>
    <path d="M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6.03-.3a1.5 1.5 0 0 0-.44-1.06L13.17 1 7.6 6.6A2 2 0 0 0 7 8v11a2 2 0 0 0 2 2h9a2 2 0 0 0 1.84-1.22l3-7.05c.1-.23.16-.47.16-.73v-2z" />
  </svg>
);
const Bubble: React.FC = () => (
  <svg
    width={46}
    height={46}
    viewBox="0 0 24 24"
    fill="none"
    stroke={C.t1}
    strokeWidth={2}
    strokeLinejoin="round"
  >
    <path d="M4 4h16v12H9l-5 4V4z" />
  </svg>
);

const Pill: React.FC<{ at: number; frame: number; active: boolean; children: React.ReactNode }> = ({
  at,
  frame,
  active,
  children,
}) => {
  const k = back(clamp((frame - at) / 9));
  const press = frame - (at + 12);
  const dip = press >= 0 && press < 8 ? 1 - 0.07 * Math.sin((press / 8) * Math.PI) : 1;
  return (
    <div
      style={{
        opacity: clamp((frame - at) / 5),
        transform: `translateY(${(1 - k) * 40}px) scale(${(0.85 + 0.15 * k) * dip})`,
        display: "flex",
        alignItems: "center",
        gap: 18,
        height: 104,
        padding: "0 34px",
        borderRadius: 20,
        background: "rgba(9,11,15,0.9)",
        border: `2px solid ${active ? C.acc : C.line2}`,
        boxShadow: active ? `0 0 36px ${C.accGlow}` : "0 18px 40px rgba(0,0,0,0.35)",
        fontFamily: TIGHT,
        fontSize: 40,
        color: C.t1,
      }}
    >
      {children}
    </div>
  );
};

/** Like / subscribe / comment, each appearing on its word, along the bottom of the speaker shot. */
export const CallToAction: React.FC = () => {
  const frame = useCurrentFrame() + CTA.from;
  useSceneFonts();
  const out = interpolate(frame, [CTA.end - 10, CTA.end], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const liked = frame >= CTA.like + 12;
  const subbed = frame >= CTA.subscribe + 12;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 56,
        display: "flex",
        justifyContent: "center",
        gap: 26,
        opacity: out,
        transform: `translateY(${(1 - easeOut(out)) * 30}px)`,
        fontFamily: INTER,
      }}
    >
      <Pill at={CTA.like} frame={frame} active={liked && !subbed}>
        <Thumb color={liked ? C.acc : C.t1} />
        <span>Lajk</span>
      </Pill>
      <Pill at={CTA.subscribe} frame={frame} active={subbed && frame < CTA.comment + 12}>
        <Img src={staticFile("sfx-icons/youtube.png")} style={{ height: 50 }} />
        <span>{subbed ? "Pretplaćen" : "Subscribe"}</span>
      </Pill>
      <Pill at={CTA.comment} frame={frame} active={frame >= CTA.comment + 12}>
        <Bubble />
        <span>Komentar</span>
      </Pill>
    </div>
  );
};
