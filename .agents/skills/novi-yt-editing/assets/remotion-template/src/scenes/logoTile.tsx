import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { back, easeOut, prog } from "./kit";

/** every file lives in public/logos (sources: assets/logos/SOURCES.md) */
export type LogoSrc =
  | "openai.png"
  | "chatgpt.png"
  | "tesla.png"
  | "youtube.png"
  | "google.png"
  | "gemini.png"
  | "github.png"
  | "epoch.png"
  | "hackertube.png"
  | "tristantube.png"
  | "claude.svg"
  | "anthropic.svg"
  | "hackernews_y.svg"
  | "stanford.svg";

export const LOGO_IN = 8;
export const LOGO_OUT = 6;

/**
 * A real logo on a white rounded tile. Pops in at `at` (back ease, 8 frames); with `to` it leaves
 * in the 6 frames before it. `pad` is the white margin inside the tile.
 */
export const LogoTile: React.FC<{
  src: string;
  w: number;
  h: number;
  at: number;
  to?: number;
  label?: string;
  pad?: number;
  style?: React.CSSProperties;
}> = ({ src, w, h, at, to, label, pad, style }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, at, LOGO_IN);
  const out = to === undefined ? 0 : prog(frame, to - LOGO_OUT, LOGO_OUT);
  if (frame < at || out >= 1) return null;
  const m = pad ?? Math.round(Math.min(w, h) * 0.16);
  const labelSize = Math.max(22, Math.round(Math.min(w * 0.13, h * 0.17)));
  const labelH = label ? Math.round(labelSize * 1.35) : 0;
  const scale = (0.55 + 0.45 * back(p)) * (1 - 0.3 * out * out);
  return (
    <div
      style={{
        width: w,
        height: h,
        boxSizing: "border-box",
        padding: m,
        borderRadius: Math.round(Math.min(w, h) * 0.2),
        background: "#fff",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 18px 40px rgba(0,0,0,0.34), 0 4px 10px rgba(0,0,0,0.18)",
        opacity: easeOut(p * 2) * (1 - out),
        transform: `scale(${scale})`,
        ...style,
      }}
    >
      <Img
        src={staticFile(`logos/${src}`)}
        style={{
          width: w - 2 * m,
          height: h - 2 * m - labelH,
          objectFit: "contain",
          display: "block",
        }}
      />
      {label ? (
        <div
          style={{
            height: labelH,
            lineHeight: `${labelH}px`,
            fontSize: labelSize,
            fontWeight: 700,
            color: "#14171D",
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};
