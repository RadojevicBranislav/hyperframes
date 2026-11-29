import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import {
  Cursor,
  Mascot,
  MASCOT_H,
  Wallpaper,
  clamp,
  ease,
  fadeIn,
  hopTrack,
  track,
} from "./common";
import type { HopPt } from "./common";

export type PaperData = { id: string; s: number; e: number; lines: string[]; rev: number[] };
const FPS = 30;
const PX = 9;
const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';
const TEAL = "#20d3c2";

const plain = (t: string) => t.replace(/\*\*/g, "");
const Rich = ({ text }: { text: string }) => (
  <>
    {text.split("**").map((part, i) =>
      i % 2 ? (
        <b key={i} style={{ fontWeight: 900, color: TEAL }}>
          {part}
        </b>
      ) : (
        <span key={i}>{part}</span>
      ),
    )}
  </>
);

// Shared stage: wallpaper + slow drift (zoom >= 1) + the mascot drawn from a hop path.
const Stage = ({
  p,
  pts,
  arc,
  children,
}: {
  p: PaperData;
  pts: HopPt[];
  arc?: number;
  children: (t: number) => React.ReactNode;
}) => {
  const t = useCurrentFrame() / FPS;
  const len = p.e - p.s;
  const z = 1 + 0.04 * interpolate(t, [0, len], [0, 1], clamp);
  const m = hopTrack(pts, t, 0.45, arc ?? 140);
  return (
    <AbsoluteFill style={{ background: "#0b0d24", overflow: "hidden" }}>
      <Wallpaper />
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "960px 540px",
          transform: `scale(${z})`,
          fontFamily: FONT,
          color: "#fff",
        }}
      >
        {children(t)}
        <div style={{ position: "absolute", left: m.x - (9 * PX) / 2, top: m.y - MASCOT_H * PX }}>
          <Mascot px={PX} look={m.look} squash={m.sq} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const lit = (t: number, tl: number) => interpolate(t, [tl, tl + 0.25], [0, 1], clamp);

// 1 - title: big words, Byte hops from word to word, then lands on the "ORCA AI Studio" tag.
const TitleScene = ({ p }: { p: PaperData }) => {
  const words = plain(p.lines[0]).split(" ");
  const size = 150;
  const bw = words.map((w) => w.length * size * 0.7 + 70);
  const gap = 50;
  const total = bw.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  let x = (1920 - total) / 2;
  const y0 = 250;
  const bh = 210;
  const boxes = words.map((w, i) => {
    const b = { w, x, cx: x + bw[i] / 2, bw: bw[i] };
    x += bw[i] + gap;
    return b;
  });
  const tw = [0.6, 1.5];
  const chipTxt = plain(p.lines[2]);
  const chipW = chipTxt.length * 72 * 0.58 + 120;
  const chipTop = 790;
  const pts: HopPt[] = [
    { t: 0, x: boxes[0].cx - 700, y: y0 - 120 },
    { t: tw[0], x: boxes[0].cx, y: y0 },
    { t: tw[1], x: boxes[1].cx, y: y0 },
    { t: 3.4, x: 960, y: chipTop, arc: 220 },
  ];
  return (
    <Stage p={p} pts={pts}>
      {(t) => (
        <>
          {boxes.map((b, i) => {
            const k = lit(t, tw[i]);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: b.x,
                  top: y0,
                  width: b.bw,
                  height: bh,
                  borderRadius: 28,
                  background: "#0d1117",
                  boxShadow: `0 0 0 ${3 + k * 3}px rgba(32,211,194,${0.15 + 0.85 * k}), 0 30px 60px rgba(0,0,0,.5)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  font: `900 ${size}px/1 ${FONT}`,
                  color: i === 1 ? TEAL : "#fff",
                  opacity: 0.25 + 0.75 * k,
                  transform: `scale(${0.94 + 0.06 * ease(k)})`,
                }}
              >
                {b.w}
              </div>
            );
          })}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 530,
              textAlign: "center",
              font: `600 84px/1 ${FONT}`,
              color: "#d6dbe3",
            }}
          >
            {plain(p.lines[1]).slice(0, Math.max(0, Math.floor((t - 2.2) / 0.07)))}
            {t > 2.2 && t < 3.3 ? <span style={{ color: TEAL }}>|</span> : null}
          </div>
          <div
            style={{
              position: "absolute",
              left: 960 - chipW / 2,
              top: chipTop,
              width: chipW,
              height: 130,
              borderRadius: 65,
              background: lit(t, 3.4) > 0.5 ? TEAL : "#0d1117",
              boxShadow: `0 0 0 4px ${TEAL}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              font: `800 72px/1 ${FONT}`,
              color: lit(t, 3.4) > 0.5 ? "#0d1117" : "#fff",
            }}
          >
            {chipTxt}
          </div>
        </>
      )}
    </Stage>
  );
};

// 2 - experience: two big words, Byte hops over them while a long bar fills slowly ("dugo radim na tome").
const ExperienceScene = ({ p }: { p: PaperData }) => {
  const words = plain(p.lines[0]).split(" ");
  const size = 150;
  const bw = words.map((w) => w.length * size * 0.66 + 70);
  const gap = 50;
  const total = bw.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  let x = (1920 - total) / 2;
  const y0 = 200;
  const boxes = words.map((w, i) => {
    const b = { w, x, cx: x + bw[i] / 2, bw: bw[i] };
    x += bw[i] + gap;
    return b;
  });
  const len = p.e - p.s;
  const pts: HopPt[] = [
    { t: 0, x: boxes[0].cx - 600, y: y0 - 100 },
    { t: 0.4, x: boxes[0].cx, y: y0 },
    { t: 1.1, x: boxes[1].cx, y: y0 },
  ];
  const fill = ease(interpolate(len > 0 ? 0 : 0, [0, 1], [0, 1]));
  void fill;
  return (
    <Stage p={p} pts={pts}>
      {(t) => (
        <>
          {boxes.map((b, i) => {
            const k = lit(t, i === 0 ? 0.4 : 1.1);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: b.x,
                  top: y0,
                  width: b.bw,
                  height: 210,
                  borderRadius: 28,
                  background: "#0d1117",
                  boxShadow: `0 0 0 ${3 + k * 3}px rgba(32,211,194,${0.15 + 0.85 * k}), 0 30px 60px rgba(0,0,0,.5)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  font: `900 ${size}px/1 ${FONT}`,
                  color: i === 1 ? TEAL : "#fff",
                  opacity: 0.25 + 0.75 * k,
                }}
              >
                {b.w}
              </div>
            );
          })}
          <div
            style={{
              position: "absolute",
              left: 260,
              top: 640,
              width: 1400,
              height: 40,
              borderRadius: 20,
              background: "#1a2230",
            }}
          >
            <div
              style={{
                width: `${100 * ease(interpolate(t, [0.8, len - 0.1], [0.04, 1], clamp))}%`,
                height: "100%",
                borderRadius: 20,
                background: `linear-gradient(90deg, #0f9d8f, ${TEAL})`,
                boxShadow: `0 0 30px rgba(32,211,194,.6)`,
              }}
            />
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 730,
              textAlign: "center",
              font: `600 76px/1 ${FONT}`,
              opacity: fadeIn(t, 1.3),
              color: "#d6dbe3",
            }}
          >
            <Rich text={p.lines[1]} />
          </div>
        </>
      )}
    </Stage>
  );
};

// 3 - collecting: the cursor drags "Smernice" and "znanja" into a box, Byte hops on the box edge at each drop.
const CollectScene = ({ p }: { p: PaperData }) => {
  const chips = [
    { text: "Smernice", sx: 190, sy: 340, ex: 1150, ey: 440, d0: 0.9, d1: 1.7 },
    { text: "znanja", sx: 190, sy: 540, ex: 1150, ey: 620, d0: 2.4, d1: 3.2 },
  ];
  const box = { x: 1010, y: 300, w: 700, h: 560 };
  const bx = box.x + box.w / 2;
  const pts: HopPt[] = [
    { t: 0, x: bx, y: -150 },
    { t: 0.6, x: bx, y: box.y },
    { t: chips[0].d1, x: bx, y: box.y, arc: 90 },
    { t: chips[1].d1, x: bx, y: box.y, arc: 90 },
  ];
  const pos = (c: (typeof chips)[number], t: number) => {
    const k = ease(interpolate(t, [c.d0, c.d1], [0, 1], clamp));
    return [c.sx + (c.ex - c.sx) * k, c.sy + (c.ey - c.sy) * k];
  };
  const ck: { t: number; v: number[] }[] = [{ t: 0, v: [960, 1180] }];
  chips.forEach((c) => {
    ck.push({ t: c.d0 - 0.4, v: [c.sx + 40, c.sy + 60] });
    ck.push({ t: c.d0, v: [c.sx + 40, c.sy + 60] });
    ck.push({ t: c.d1, v: [c.ex + 40, c.ey + 60] });
  });
  return (
    <Stage p={p} pts={pts} arc={140}>
      {(t) => {
        const [cx, cy] = track(ck, t);
        const push = Math.max(
          ...chips.map((c) => interpolate(Math.abs(t - c.d0), [0, 0.1], [1, 0], clamp)),
        );
        const filled = chips.filter((c) => t >= c.d1).length;
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: box.x,
                top: box.y,
                width: box.w,
                height: box.h,
                borderRadius: 26,
                background: "#0d1117",
                boxShadow: `0 0 0 ${3 + filled * 2}px rgba(32,211,194,${0.2 + filled * 0.4}), 0 40px 80px rgba(0,0,0,.55)`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 40,
                  right: 40,
                  top: 28,
                  font: `600 44px/1.2 ${FONT}`,
                  color: "#9aa4b2",
                  opacity: fadeIn(t, 0.7),
                }}
              >
                {plain(p.lines[1])}
              </div>
            </div>
            {chips.map((c, i) => {
              const [x, y] = pos(c, t);
              const dragging = t >= c.d0 && t < c.d1;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: x,
                    top: y,
                    width: 420,
                    height: 120,
                    borderRadius: 22,
                    background: "#1b2533",
                    boxShadow: `0 ${dragging ? 24 : 8}px ${dragging ? 50 : 20}px rgba(0,0,0,.5), inset 8px 0 0 ${TEAL}`,
                    display: "flex",
                    alignItems: "center",
                    paddingLeft: 46,
                    font: `800 64px/1 ${FONT}`,
                    color: "#fff",
                    transform: dragging ? "rotate(-2deg) scale(1.04)" : "none",
                  }}
                >
                  {c.text}
                </div>
              );
            })}
            <Cursor x={cx} y={cy} push={push} />
          </>
        );
      }}
    </Stage>
  );
};

// 4 - first step: a staircase; Byte climbs the first step slowly ("polako krećemo").
const StepsScene = ({ p }: { p: PaperData }) => {
  const steps = [0, 1, 2, 3].map((i) => ({ x: 420 + i * 300, top: 830 - i * 110, w: 300 }));
  const land = [0.9, 3.6];
  const pts: HopPt[] = [
    { t: 0, x: 120, y: 940 },
    { t: land[0], x: steps[0].x + 150, y: steps[0].top, arc: 160 },
    { t: land[1], x: steps[1].x + 150, y: steps[1].top, arc: 160 },
  ];
  return (
    <Stage p={p} pts={pts}>
      {(t) => (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 110,
              textAlign: "center",
              font: `900 130px/1 ${FONT}`,
              opacity: fadeIn(t, 0.2),
            }}
          >
            <Rich text={p.lines[0]} />
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 290,
              textAlign: "center",
              font: `600 76px/1 ${FONT}`,
              color: "#d6dbe3",
              opacity: fadeIn(t, 1.4),
            }}
          >
            {plain(p.lines[1])}
          </div>
          {steps.map((s, i) => {
            const k = i < 2 ? lit(t, land[i]) : 0;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: s.x,
                  top: s.top,
                  width: s.w,
                  height: 1000 - s.top,
                  borderRadius: "16px 16px 0 0",
                  background: k > 0.5 ? TEAL : "#161d27",
                  boxShadow: `0 0 0 3px rgba(32,211,194,${0.2 + 0.8 * k})`,
                  font: `900 96px/1 ${FONT}`,
                  color: k > 0.5 ? "#0d1117" : "#3a4658",
                  textAlign: "center",
                  paddingTop: 36,
                }}
              >
                {i + 1}
              </div>
            );
          })}
        </>
      )}
    </Stage>
  );
};

const Icon = ({ kind, t0, t }: { kind: number; t0: number; t: number }) => {
  const k = lit(t, t0);
  const c = k > 0.5 ? TEAL : "#4a5a70";
  return (
    <svg
      width={140}
      height={140}
      viewBox="0 0 120 120"
      fill="none"
      stroke={c}
      strokeWidth={7}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {kind === 0 ? (
        <>
          <circle cx={60} cy={60} r={46} />
          <circle cx={60} cy={60} r={28} />
          <circle cx={60} cy={60} r={9} fill={c} />
        </>
      ) : kind === 1 ? (
        <g transform={`rotate(${t * 40} 60 60)`}>
          <circle cx={60} cy={60} r={20} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1={60} y1={14} x2={60} y2={30} transform={`rotate(${a} 60 60)`} />
          ))}
          <circle cx={60} cy={60} r={36} />
        </g>
      ) : (
        <>
          <circle cx={60} cy={60} r={46} />
          <polygon points="48,38 48,82 84,60" fill={c} />
        </>
      )}
    </svg>
  );
};

// 5 - three questions as cards; Byte hops across their tops and each card lights up.
const QuestionsScene = ({ p }: { p: PaperData }) => {
  const len = p.e - p.s;
  const tl = [0.3, len * 0.36, len * 0.66];
  const xs = [125, 700, 1275];
  const cardTop = 300;
  const pts: HopPt[] = [
    { t: 0, x: -150, y: cardTop - 50 },
    ...xs.map((x, i) => ({ t: tl[i], x: x + 260, y: cardTop, arc: 180 })),
  ];
  return (
    <Stage p={p} pts={pts}>
      {(t) => (
        <>
          {p.lines.map((l, i) => {
            const k = lit(t, tl[i]);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: xs[i],
                  top: cardTop,
                  width: 520,
                  height: 470,
                  borderRadius: 26,
                  background: "#0d1117",
                  boxShadow: `0 0 0 ${3 + 3 * k}px rgba(32,211,194,${0.15 + 0.85 * k}), 0 40px 80px rgba(0,0,0,.55)`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  paddingTop: 52,
                  gap: 34,
                }}
              >
                <Icon kind={i} t0={tl[i]} t={t} />
                <div
                  style={{
                    font: `700 50px/1.2 ${FONT}`,
                    textAlign: "center",
                    padding: "0 34px",
                    opacity: 0.3 + 0.7 * k,
                  }}
                >
                  <Rich text={l} />
                </div>
              </div>
            );
          })}
        </>
      )}
    </Stage>
  );
};

export const Paper = ({ p }: { p: PaperData }) => {
  if (p.id === "p1") return <TitleScene p={p} />;
  if (p.id === "p2") return <ExperienceScene p={p} />;
  if (p.id === "p3") return <CollectScene p={p} />;
  if (p.id === "p4") return <StepsScene p={p} />;
  return <QuestionsScene p={p} />;
};
