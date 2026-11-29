import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import data from "./logos.json";
import { INTER, useSceneFonts } from "./scenes/fonts";
import { LogoTile } from "./scenes/logoTile";

type Place = { x: number; y: number; w: number; h: number };
export type LogoCue = {
  /** absolute frame of the pop (also where the main timeline adds the pop sound) */
  at: number;
  /** first frame on which the logo is gone */
  to: number;
  items: { src: string; label?: string }[];
  /** white margin inside the tile (default 16 % of the shorter side) */
  pad?: number;
  /** drawn inside a scene component; listed here only for the sound, the overlay skips it */
  scene?: string;
  /** tile box; several items share it as a row */
  place?: Place;
  /** from this frame (a cut) the same logo sits somewhere else, without popping again */
  move?: Place & { from: number };
};

export const LOGOS = data as unknown as LogoCue[];

const GAP = 18;

/** Logo overlays over screenshot cards, clips and the speaker. Absolute frames: mount at the top level. */
export const LogoLayer: React.FC = () => {
  const f = useCurrentFrame();
  useSceneFonts();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: INTER }}>
      {LOGOS.map((c, i) => {
        if (c.scene || !c.place || f < c.at || f >= c.to) return null;
        const p = c.move && f >= c.move.from ? c.move : c.place;
        const w = (p.w - GAP * (c.items.length - 1)) / c.items.length;
        return (
          <div
            key={i}
            style={{ position: "absolute", left: p.x, top: p.y, display: "flex", gap: GAP }}
          >
            {c.items.map((it) => (
              <LogoTile
                key={it.src}
                src={it.src}
                label={it.label}
                pad={c.pad}
                w={w}
                h={p.h}
                at={c.at}
                to={c.to}
              />
            ))}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
