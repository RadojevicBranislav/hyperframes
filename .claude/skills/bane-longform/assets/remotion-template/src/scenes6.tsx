import React from "react";
import { interpolate } from "remotion";
import { Cursor, clamp, ease, fadeIn, hopTrack, track } from "./common";
import type { HopPt } from "./common";
import { Box, ByteAt, FONT, TEAL } from "./scenes1";
import type { SP } from "./scenes1";

const lit = (t: number, t0: number) => interpolate(t, [t0, t0 + 0.25], [0, 1], clamp);
const pop = (t: number, t0: number) => {
  const p = interpolate(t, [t0, t0 + 0.35], [0, 1], clamp);
  return {
    opacity: Math.min(1, p * 2),
    transform: `scale(${0.6 + 0.4 * (1 - Math.pow(1 - p, 3)) + 0.06 * Math.sin(p * Math.PI)})`,
  };
};
const card0 = (k: number): React.CSSProperties => ({
  background: "#0d1117",
  boxShadow: `0 0 0 ${3 + 3 * k}px rgba(32,211,194,${0.15 + 0.85 * k}), 0 40px 80px rgba(0,0,0,.5)`,
});
const rnd = (i: number) => (((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1) + 1) % 1;
const RED = "#ff4d5a";
const GREEN = "#3ddc84";
const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const Tag = ({ n, t }: { n: number; t: number }) => (
  <div
    style={{
      position: "absolute",
      left: 70,
      top: 46,
      font: `800 44px/1 ${FONT}`,
      color: "#8b95a7",
      letterSpacing: 3,
      opacity: fadeIn(t, 0.1),
    }}
  >
    IZGOVOR <span style={{ color: TEAL }}>{n}</span>
  </div>
);
const Person = ({ c, s = 120 }: { c: string; s?: number }) => (
  <svg
    width={s}
    height={s}
    viewBox="0 0 120 120"
    fill="none"
    stroke={c}
    strokeWidth={6}
    strokeLinecap="round"
  >
    <circle cx={60} cy={40} r={22} />
    <path d="M16 108 C16 78 104 78 104 108" />
  </svg>
);

// ---------------------------------------------------------------- intro: ten excuses, all lies
export const Ten = ({ len, a }: SP) => {
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 250 },
    { t: a.ten, x: 520, y: 330, arc: 260 },
    { t: a.laz, x: 1330, y: 300, arc: 320 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 160,
                top: 330,
                width: 720,
                textAlign: "center",
                font: `900 420px/1 ${FONT}`,
                color: TEAL,
                ...pop(t, a.ten - 0.4),
              }}
            >
              10
            </div>
            <div
              style={{
                position: "absolute",
                left: 160,
                top: 770,
                width: 720,
                textAlign: "center",
                font: `800 100px/1 ${FONT}`,
                opacity: fadeIn(t, a.ten),
              }}
            >
              izgovora
            </div>
            {Array.from({ length: 10 }, (_, i) => {
              const x = 1000 + (i % 2) * 400;
              const y = 300 + Math.floor(i / 2) * 150;
              const k = interpolate(t, [a.laz + i * 0.12, a.laz + i * 0.12 + 0.2], [0, 1], clamp);
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: x,
                    top: y,
                    width: 370,
                    height: 110,
                    borderRadius: 55,
                    ...card0(0),
                    font: `800 54px/110px ${FONT}`,
                    textAlign: "center",
                    color: "#4a5a70",
                    opacity: fadeIn(t, a.ten + i * 0.08),
                  }}
                >
                  izgovor {i + 1}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: 55,
                      background: RED,
                      color: "#fff",
                      opacity: k,
                      font: `900 54px/110px ${FONT}`,
                    }}
                  >
                    LAŽ
                  </div>
                </div>
              );
            })}
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 1 no time: 6h screen time
export const NoTime = ({ len, a }: SP) => {
  const R = { x: 520, y: 560, r: 230 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 250 },
    { t: a.six, x: R.x, y: R.y - R.r - 14, arc: 260 },
    { t: a.others, x: 1370, y: 380, arc: 260 },
    { t: a.own, x: 1370, y: 700, arc: 200 },
  ];
  const C = 2 * Math.PI * R.r;
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.45);
        const p = ease(interpolate(t, [a.six - 2.2, a.six], [0, 1], clamp));
        const own = ease(interpolate(t, [a.own, a.own + 1], [0, 1], clamp));
        return (
          <>
            <Tag n={1} t={t} />
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <circle cx={R.x} cy={R.y} r={R.r} fill="none" stroke="#1a2230" strokeWidth={36} />
              <circle
                cx={R.x}
                cy={R.y}
                r={R.r}
                fill="none"
                stroke={RED}
                strokeWidth={36}
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - 0.78 * p)}
                transform={`rotate(-90 ${R.x} ${R.y})`}
              />
            </svg>
            <div
              style={{
                position: "absolute",
                left: R.x - 220,
                top: R.y - 110,
                width: 440,
                textAlign: "center",
                font: `900 170px/1 ${FONT}`,
              }}
            >
              {p > 0.05 ? "6h+" : "0h"}
            </div>
            <div
              style={{
                position: "absolute",
                left: R.x - 220,
                top: R.y + 80,
                width: 440,
                textAlign: "center",
                font: `800 56px/1 ${FONT}`,
                color: "#9aa4b2",
                opacity: fadeIn(t, a.screen),
              }}
            >
              screen time
            </div>
            <div
              style={{
                position: "absolute",
                left: 1000,
                top: 200,
                font: `800 60px/1 ${FONT}`,
                color: "#9aa4b2",
                opacity: fadeIn(t, a.others - 0.6),
              }}
            >
              tuđi content
            </div>
            <div
              style={{
                position: "absolute",
                left: 1000,
                top: 290,
                width: 760,
                height: 56,
                borderRadius: 28,
                background: "#1a2230",
              }}
            >
              <div
                style={{
                  width: `${95 * ease(interpolate(t, [a.others - 0.5, a.others + 1], [0, 1], clamp))}%`,
                  height: "100%",
                  borderRadius: 28,
                  background: "#6b778a",
                }}
              />
            </div>
            <div
              style={{
                position: "absolute",
                left: 1000,
                top: 520,
                font: `800 60px/1 ${FONT}`,
                color: TEAL,
                opacity: fadeIn(t, a.own - 0.6),
              }}
            >
              tvoj content
            </div>
            <div
              style={{
                position: "absolute",
                left: 1000,
                top: 610,
                width: 760,
                height: 56,
                borderRadius: 28,
                background: "#1a2230",
              }}
            >
              <div
                style={{
                  width: `${30 + 60 * own}%`,
                  height: "100%",
                  borderRadius: 28,
                  background: `linear-gradient(90deg,#0f9d8f,${TEAL})`,
                }}
              />
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 2 no camera
export const NoCamera = ({ len, a }: SP) => {
  const L = { x: 170, y: 340, w: 700, h: 460 };
  const P = { x: 1150, y: 300, w: 380, h: 560 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 250 },
    { t: a.lap, x: L.x + L.w / 2, y: L.y, arc: 260 },
    { t: a.phone, x: P.x + P.w / 2, y: P.y, arc: 320 },
    { t: a.only, x: P.x + P.w / 2, y: P.y, arc: 140 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const bad = interpolate(t, [a.lap, a.lap + 0.6], [0, 1], clamp);
        return (
          <>
            <Tag n={2} t={t} />
            <div
              style={{
                position: "absolute",
                left: L.x,
                top: L.y,
                width: L.w,
                height: L.h,
                borderRadius: 28,
                ...card0(lit(t, a.lap)),
                ...pop(t, a.lap - 0.5),
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 40,
                  top: 40,
                  right: 40,
                  bottom: 120,
                  borderRadius: 12,
                  background: "#161d27",
                  filter: `blur(${4 * bad}px)`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: L.w / 2 - 14,
                  top: 14,
                  width: 28,
                  height: 12,
                  borderRadius: 6,
                  background: "#3a4a66",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 28,
                  textAlign: "center",
                  font: `800 52px/1 ${FONT}`,
                  color: RED,
                }}
              >
                laptop: katastrofa
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                left: P.x,
                top: P.y,
                width: P.w,
                height: P.h,
                borderRadius: 54,
                ...card0(lit(t, a.phone)),
                ...pop(t, a.phone - 0.5),
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 28,
                  top: 28,
                  right: 28,
                  bottom: 28,
                  borderRadius: 32,
                  background: "linear-gradient(160deg,#20d3c2,#1b2533)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: P.w / 2 - 24,
                  top: 44,
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  background: "#0d1117",
                  boxShadow: `0 0 0 5px ${TEAL}`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 56,
                  textAlign: "center",
                  font: `900 70px/1 ${FONT}`,
                  color: "#0d1117",
                }}
              >
                ✓
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 90,
                textAlign: "center",
                font: `900 100px/1 ${FONT}`,
                opacity: fadeIn(t, a.cam),
              }}
            >
              <span style={{ color: TEAL }}>telefon</span> je dovoljan
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 3 what to record
export const WhatToRecord = ({ len, a }: SP) => {
  const items = [
    { k: "comp", n: "analiza konkurenata" },
    { k: "ideas", n: "tvoje ideje" },
    { k: "rec", n: "šta da snimiš" },
    { k: "learn", n: "učiš nešto novo" },
    { k: "help", n: "pomažeš nekome" },
    { k: "exp", n: "iskustvo" },
    { k: "skills", n: "veštine" },
  ];
  const pos = (i: number) => ({ x: 130 + (i % 3) * 580, y: 400 + Math.floor(i / 3) * 190 });
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 250 },
    { t: a.ns, x: 960, y: 330, arc: 240 },
    ...items.map((it, i) => ({ t: a[it.k], x: pos(i).x + 260, y: pos(i).y, arc: 130 })),
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.42);
        return (
          <>
            <Tag n={3} t={t} />
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 110,
                textAlign: "center",
                font: `900 100px/1 ${FONT}`,
                ...pop(t, a.ns - 0.3),
              }}
            >
              ne znam šta da <span style={{ color: TEAL }}>snimam</span>
            </div>
            {items.map((it, i) => {
              const k = lit(t, a[it.k]);
              const p = pos(i);
              return (
                <div
                  key={it.k}
                  style={{
                    position: "absolute",
                    left: p.x,
                    top: p.y,
                    width: 520,
                    height: 140,
                    borderRadius: 70,
                    ...card0(k),
                    font: `800 46px/140px ${FONT}`,
                    textAlign: "center",
                    color: k > 0.5 ? "#fff" : "#3a4a66",
                    opacity: 0.4 + 0.6 * k,
                  }}
                >
                  {it.n}
                </div>
              );
            })}
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 4 what will people think
export const Think = ({ len, a }: SP) => {
  const pos = (i: number) => ({ x: 200 + (i % 6) * 280, y: 560 + Math.floor(i / 6) * 230 });
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 250 },
    { t: a.q, x: 960, y: 190, arc: 240 },
    { t: a.fol, x: 1500, y: 330, arc: 240 },
    { t: a.care, x: 960, y: 190, arc: 240 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const s = interpolate(t, [a.care, a.care + 0.6], [0, 1], clamp);
        return (
          <>
            <Tag n={4} t={t} />
            <div
              style={{
                position: "absolute",
                left: 560,
                top: 190,
                width: 800,
                height: 220,
                borderRadius: 40,
                ...card0(lit(t, a.q)),
                font: `900 70px/1.15 ${FONT}`,
                textAlign: "center",
                paddingTop: 36,
                ...pop(t, a.q - 0.4),
              }}
            >
              šta će ljudi
              <br />
              misliti o meni?
            </div>
            <div
              style={{
                position: "absolute",
                left: 1400,
                top: 300,
                width: 440,
                textAlign: "center",
                font: `900 92px/1 ${FONT}`,
                color: TEAL,
                ...pop(t, a.fol),
              }}
            >
              150.000+
            </div>
            <div
              style={{
                position: "absolute",
                left: 1400,
                top: 420,
                width: 440,
                textAlign: "center",
                font: `700 46px/1 ${FONT}`,
                color: "#9aa4b2",
                opacity: fadeIn(t, a.fol),
              }}
            >
              pratilaca = ništa
            </div>
            {Array.from({ length: 12 }, (_, i) => {
              const p = pos(i);
              const k = interpolate(t, [a.care + i * 0.18, a.care + i * 0.18 + 0.3], [0, 1], clamp);
              return (
                <div
                  key={i}
                  style={{ position: "absolute", left: p.x, top: p.y, opacity: 0.4 + 0.6 * s }}
                >
                  <Person c={k > 0.5 ? TEAL : "#4a5a70"} />
                  <div
                    style={{
                      position: "absolute",
                      left: 76,
                      top: -34,
                      padding: "4px 22px",
                      borderRadius: 26,
                      background: TEAL,
                      color: "#0d1117",
                      font: `900 44px/1.2 ${FONT}`,
                      opacity: k,
                      transform: `scale(${0.6 + 0.4 * k})`,
                    }}
                  >
                    ja
                  </div>
                </div>
              );
            })}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 960,
                textAlign: "center",
                font: `800 56px/1 ${FONT}`,
                color: "#d6dbe3",
                opacity: fadeIn(t, a.self),
              }}
            >
              ljudi brinu samo o sebi
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 5 I don't like how I look / sound
export const Ugly = ({ len, a }: SP) => {
  const chips = [
    { k: "look", n: "izgled", x: 160 },
    { k: "voice", n: "glas", x: 560 },
  ];
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 250 },
    { t: a.look, x: 360, y: 400, arc: 240 },
    { t: a.voice, x: 760, y: 400, arc: 150 },
    { t: a.hundred, x: 1430, y: 400, arc: 330 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const n = Math.round(
          100000 * ease(interpolate(t, [a.first, a.hundred + 0.6], [0, 1], clamp)),
        );
        return (
          <>
            <Tag n={5} t={t} />
            {chips.map((c) => {
              const k = lit(t, a[c.k]);
              return (
                <div
                  key={c.k}
                  style={{
                    position: "absolute",
                    left: c.x,
                    top: 400,
                    width: 360,
                    height: 300,
                    borderRadius: 30,
                    ...card0(0),
                    boxShadow: `0 0 0 ${3 + 3 * k}px rgba(255,77,90,${0.2 + 0.8 * k}), 0 40px 80px rgba(0,0,0,.5)`,
                    textAlign: "center",
                    opacity: 0.4 + 0.6 * k,
                  }}
                >
                  <div style={{ font: `900 120px/1 ${FONT}`, color: RED, marginTop: 40 }}>👎</div>
                  <div style={{ font: `900 70px/1 ${FONT}`, marginTop: 20 }}>{c.n}</div>
                </div>
              );
            })}
            <div
              style={{
                position: "absolute",
                left: 1040,
                top: 400,
                width: 780,
                height: 300,
                borderRadius: 30,
                ...card0(lit(t, a.hundred)),
                textAlign: "center",
                ...pop(t, a.first - 0.4),
              }}
            >
              <div style={{ font: `900 150px/1 ${FONT}`, marginTop: 50, color: TEAL }}>
                {fmt(n)}
              </div>
              <div style={{ font: `700 56px/1 ${FONT}`, color: "#9aa4b2", marginTop: 20 }}>
                pratilaca
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 820,
                textAlign: "center",
                font: `900 80px/1 ${FONT}`,
                color: "#d6dbe3",
                opacity: fadeIn(t, a.hundred + 0.5),
              }}
            >
              ne znači ništa
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 6 saturated market: be the different one
export const Saturated = ({ len, a }: SP) => {
  const pos = (i: number) => ({ x: 270 + (i % 7) * 190, y: 520 + Math.floor(i / 7) * 160 });
  const U = 17;
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 300 },
    { t: a.sat, x: 960, y: 360, arc: 200 },
    { t: a.contra + 0.8, x: pos(U).x + 75, y: pos(U).y - 220, arc: 320 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const r = ease(interpolate(t, [a.contra, a.contra + 0.8], [0, 1], clamp));
        return (
          <>
            <Tag n={6} t={t} />
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 110,
                textAlign: "center",
                font: `900 100px/1 ${FONT}`,
                ...pop(t, a.sat - 0.3),
              }}
            >
              tržište je <span style={{ color: RED }}>prezasićeno</span>
            </div>
            {Array.from({ length: 21 }, (_, i) => {
              const p = pos(i);
              const special = i === U;
              const pulse = t > a.same && !special ? 1 + 0.04 * Math.sin(t * 6 + i) : 1;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: p.x,
                    top: p.y - (special ? 220 * r : 0),
                    width: 150,
                    height: 120,
                    borderRadius: 22,
                    background: special && r > 0.1 ? TEAL : "#222a35",
                    boxShadow: special && r > 0.1 ? "0 0 36px rgba(32,211,194,.7)" : "none",
                    transform: `scale(${pulse * (special ? 1 + 0.25 * r : 1)})`,
                    opacity: lit(t, a.sat + i * 0.04),
                  }}
                />
              );
            })}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 930,
                textAlign: "center",
                font: `900 76px/1 ${FONT}`,
                color: TEAL,
                ...pop(t, a.diff),
              }}
            >
              diferenciraj se
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 7 can't edit: AI does it
export const EditAi = ({ len, a }: SP) => {
  const T = { x: 200, y: 520, w: 1520, h: 220 };
  const clips = [0, 1, 2, 3, 4, 5].map((i) => ({
    x: 20 + i * 240,
    w: 220 - (i % 2) * 40,
    c: ["#e1306c", "#2f7bf6", "#ffb020", "#3ddc84", "#b08cff", "#25f4ee"][i],
    sx: 200 + rnd(i) * 1100,
    sy: 120 + rnd(i + 3) * 300,
  }));
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 300 },
    { t: a.edit, x: T.x + 200, y: T.y, arc: 260 },
    { t: a.ai, x: 1380, y: 330, arc: 240 },
    { t: a.done, x: T.x + 760, y: T.y, arc: 260 },
  ];
  const ck = [
    { t: 0, v: [1900, 1150] },
    { t: a.ai - 0.7, v: [1430, 360] },
    { t: a.ai - 0.04, v: [1430, 360] },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const [cx, cy] = track(ck, t);
        const push = interpolate(Math.abs(t - (a.ai - 0.04)), [0, 0.12], [1, 0], clamp);
        const asm = ease(interpolate(t, [a.ai, a.ai + 1.4], [0, 1], clamp));
        const head = interpolate(t, [a.done - 0.2, a.done + 2], [0, 1], clamp);
        return (
          <>
            <Tag n={7} t={t} />
            <div
              style={{
                position: "absolute",
                left: 200,
                top: 130,
                font: `900 90px/1 ${FONT}`,
                ...pop(t, a.edit - 0.3),
              }}
            >
              montaža? <span style={{ color: TEAL }}>AI</span>
            </div>
            <div
              style={{
                position: "absolute",
                left: 1230,
                top: 300,
                width: 400,
                height: 110,
                borderRadius: 55,
                background: asm > 0.5 ? GREEN : TEAL,
                color: "#0d1117",
                font: `900 56px/110px ${FONT}`,
                textAlign: "center",
                transform: `scale(${1 - 0.06 * push})`,
              }}
            >
              {asm > 0.9 ? "Gotovo ✓" : "✨ AI montaža"}
            </div>
            <div
              style={{
                position: "absolute",
                left: T.x,
                top: T.y,
                width: T.w,
                height: T.h,
                borderRadius: 24,
                ...card0(asm > 0.9 ? 1 : 0),
              }}
            >
              <div
                style={{ position: "absolute", left: T.w * 0.01, right: 0, top: 0, height: 0 }}
              />
              {clips.map((c, i) => {
                const x = c.sx + (T.x + c.x - c.sx) * asm - T.x;
                const y = c.sy + (T.y + 50 - c.sy) * asm - T.y;
                return (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left: x,
                      top: y,
                      width: c.w,
                      height: 120,
                      borderRadius: 14,
                      background: c.c,
                      opacity: 0.9,
                    }}
                  />
                );
              })}
              {asm > 0.9 && (
                <div
                  style={{
                    position: "absolute",
                    left: 20 + head * 1440,
                    top: 0,
                    width: 6,
                    height: T.h,
                    background: "#fff",
                  }}
                />
              )}
            </div>
            <div
              style={{
                position: "absolute",
                left: 200,
                top: 830,
                padding: "10px 36px",
                borderRadius: 40,
                border: `4px solid ${TEAL}`,
                font: `800 54px/1.2 ${FONT}`,
                color: "#d6dbe3",
                ...pop(t, a.cam),
              }}
            >
              jedino: namesti kameru
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
            <Cursor x={cx} y={cy} push={push} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 8a perfect is a mirage, start now
export const Perfect = ({ len, a }: SP) => {
  const pad = { x: 360, y: 700 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 400 },
    { t: a.go, x: pad.x + 180, y: pad.y, arc: 260 },
    { t: a.perfect, x: pad.x + 560, y: pad.y, arc: 200 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const away = ease(interpolate(t, [a.perfect, a.never], [0, 1], clamp));
        return (
          <>
            <Tag n={8} t={t} />
            <div
              style={{
                position: "absolute",
                left: pad.x,
                top: pad.y,
                width: 360,
                height: 130,
                borderRadius: 24,
                background: lit(t, a.go) > 0.5 ? TEAL : "#1f2a38",
                color: "#0d1117",
                font: `900 70px/130px ${FONT}`,
                textAlign: "center",
                boxShadow: lit(t, a.go) > 0.5 ? "0 0 40px rgba(32,211,194,.6)" : "none",
              }}
            >
              START
            </div>
            <div
              style={{
                position: "absolute",
                left: 1180 + away * 520,
                top: 260 - away * 160,
                width: 460,
                textAlign: "center",
                ...pop(t, a.perfect - 0.8),
              }}
            >
              <div style={{ font: `900 200px/1 ${FONT}`, color: "#ffd24d" }}>★</div>
              <div style={{ font: `900 70px/1 ${FONT}`, color: "#ffd24d" }}>savršeno</div>
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 920,
                textAlign: "center",
                font: `900 80px/1 ${FONT}`,
                color: RED,
                ...pop(t, a.never),
              }}
            >
              nikad neće biti
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 8b plan is alive, rigid plans crack
export const LivePlan = ({ len, a }: SP) => {
  const slots = [
    { x: 200, y: 360 },
    { x: 200, y: 560 },
    { x: 200, y: 760 },
  ];
  const names = ["ideja", "snimanje", "objava"];
  const order = (t: number) => {
    const sh = Math.floor(Math.max(0, (t - a.alive) / 1.0)) % 3;
    return [0, 1, 2].map((i) => (i + sh) % 3);
  };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 250 },
    { t: a.alive, x: 560, y: 360, arc: 260 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const ord = order(t);
        const crack = ease(interpolate(t, [a.crack, a.crack + 0.5], [0, 1], clamp));
        return (
          <>
            <Tag n={8} t={t} />
            <div
              style={{
                position: "absolute",
                left: 160,
                top: 130,
                font: `900 90px/1 ${FONT}`,
                ...pop(t, a.alive - 0.3),
              }}
            >
              plan je <span style={{ color: TEAL }}>živa stvar</span>
            </div>
            {names.map((n, i) => {
              const s = slots[ord[i]];
              const k = i === 0 ? lit(t, a.alive) : 0;
              return (
                <div
                  key={n}
                  style={{
                    position: "absolute",
                    left: s.x,
                    top: s.y,
                    width: 720,
                    height: 150,
                    borderRadius: 26,
                    ...card0(k),
                    font: `800 62px/150px ${FONT}`,
                    textAlign: "center",
                    transition: "none",
                  }}
                >
                  {n}
                </div>
              );
            })}
            <div
              style={{
                position: "absolute",
                left: 1100,
                top: 440,
                width: 620,
                height: 380,
                borderRadius: 24,
                background: "#3a4350",
                opacity: lit(t, a.rigid),
                boxShadow: "inset 0 0 0 6px #5c6676",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 130,
                  textAlign: "center",
                  font: `900 80px/1 ${FONT}`,
                  color: "#aeb6c4",
                }}
              >
                čvrst plan
              </div>
              <svg
                width={620}
                height={380}
                viewBox="0 0 620 380"
                style={{ position: "absolute", inset: 0 }}
                fill="none"
                stroke={RED}
                strokeWidth={10}
                strokeLinecap="round"
              >
                <polyline
                  points="300,0 330,90 280,170 340,260 300,380"
                  strokeDasharray={420}
                  strokeDashoffset={420 * (1 - crack)}
                />
              </svg>
            </div>
            <div
              style={{
                position: "absolute",
                left: 1100,
                top: 860,
                width: 620,
                textAlign: "center",
                font: `800 56px/1 ${FONT}`,
                color: RED,
                opacity: fadeIn(t, a.crack),
              }}
            >
              nešto uvek pukne
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 9a leap into the problem
export const Leap = ({ len, a }: SP) => {
  const edge = 900;
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 700 },
    { t: a.pct - 0.2, x: 800, y: 700, arc: 200 },
    { t: a.jump, x: 1450, y: 700, arc: 520 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.8);
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 700,
                width: edge,
                height: 380,
                background: "linear-gradient(180deg,#1b2533,#0d1117)",
                borderRadius: "0 0 0 0",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 1250,
                top: 700,
                width: 670,
                height: 380,
                background: "linear-gradient(180deg,#1b2533,#0d1117)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 1500,
                top: 440,
                width: 6,
                height: 260,
                background: "#dfe6f5",
                opacity: lit(t, a.now),
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 1506,
                top: 440,
                width: 240,
                height: 80,
                borderRadius: "0 16px 16px 0",
                background: TEAL,
                color: "#0d1117",
                font: `900 48px/80px ${FONT}`,
                textAlign: "center",
                opacity: lit(t, a.now),
              }}
            >
              ODMAH
            </div>
            {Array.from({ length: 14 }, (_, i) => {
              const x = 60 + (i % 7) * 120;
              const y = 580 - Math.floor(i / 7) * 160;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: x,
                    top: y,
                    opacity: lit(t, a.pct + i * 0.05),
                  }}
                >
                  <Person c="#6b778a" s={100} />
                  <div
                    style={{
                      position: "absolute",
                      left: 40,
                      top: -30,
                      padding: "2px 16px",
                      borderRadius: 20,
                      background: "#222a35",
                      color: "#9aa4b2",
                      font: `800 30px/1.3 ${FONT}`,
                    }}
                  >
                    plan
                  </div>
                </div>
              );
            })}
            <div
              style={{
                position: "absolute",
                left: 120,
                top: 40,
                font: `900 200px/1 ${FONT}`,
                color: RED,
                ...pop(t, a.pct - 0.4),
              }}
            >
              99%
            </div>
            <div
              style={{
                position: "absolute",
                left: 120,
                top: 250,
                font: `800 62px/1 ${FONT}`,
                color: "#d6dbe3",
                opacity: fadeIn(t, a.plan),
              }}
            >
              samo planiraju
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 9 "I'll start on Monday"
export const Monday = ({ len, a }: SP) => {
  const cal = { x: 250, y: 330, w: 640, h: 560 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 250 },
    { t: a.mon, x: cal.x + cal.w / 2, y: cal.y, arc: 260 },
    { t: a.jan, x: 1330, y: 340, arc: 340 },
  ];
  const dn = 72;
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const x = interpolate(t, [a.no, a.no + 0.5], [0, 1], clamp);
        const streak = Math.floor(dn * ease(interpolate(t, [a.jan, a.jan + 4], [0, 1], clamp)));
        return (
          <>
            <Tag n={9} t={t} />
            <div
              style={{
                position: "absolute",
                left: cal.x,
                top: cal.y,
                width: cal.w,
                height: cal.h,
                borderRadius: 30,
                ...card0(lit(t, a.mon)),
                ...pop(t, a.mon - 0.4),
              }}
            >
              <div
                style={{
                  height: 120,
                  borderRadius: "30px 30px 0 0",
                  background: RED,
                  font: `900 74px/120px ${FONT}`,
                  textAlign: "center",
                }}
              >
                PONEDELJAK
              </div>
              <div
                style={{
                  font: `900 240px/1 ${FONT}`,
                  textAlign: "center",
                  marginTop: 60,
                  opacity: 1 - 0.7 * x,
                }}
              >
                1.
              </div>
              <svg
                width={cal.w}
                height={cal.h}
                viewBox="0 0 640 560"
                style={{ position: "absolute", inset: 0 }}
                fill="none"
                strokeLinecap="round"
              >
                <line
                  x1={110}
                  y1={150}
                  x2={530}
                  y2={500}
                  stroke={RED}
                  strokeWidth={26}
                  strokeDasharray={560}
                  strokeDashoffset={560 * (1 - x)}
                />
                <line
                  x1={530}
                  y1={150}
                  x2={110}
                  y2={500}
                  stroke={RED}
                  strokeWidth={26}
                  strokeDasharray={560}
                  strokeDashoffset={560 * (1 - Math.max(0, x * 2 - 1))}
                />
              </svg>
            </div>
            <div
              style={{
                position: "absolute",
                left: 250,
                top: 920,
                width: 640,
                textAlign: "center",
                font: `900 70px/1 ${FONT}`,
                color: RED,
                ...pop(t, a.no),
              }}
            >
              ne, nećeš
            </div>
            <div
              style={{
                position: "absolute",
                left: 1000,
                top: 130,
                font: `900 90px/1 ${FONT}`,
                opacity: fadeIn(t, a.jan - 0.3),
              }}
            >
              1. januar <span style={{ color: TEAL }}>→ svaki dan</span>
            </div>
            <div
              style={{
                position: "absolute",
                left: 1000,
                top: 430,
                width: 760,
                display: "flex",
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              {Array.from({ length: dn }, (_, i) => (
                <div
                  key={i}
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: 10,
                    background: i < streak ? TEAL : "#1a2230",
                    boxShadow: i < streak ? "0 0 12px rgba(32,211,194,.5)" : "none",
                  }}
                />
              ))}
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- finale: endless plans vs start now
export const StartNow = ({ len, a }: SP) => {
  const B = { x: 1050, y: 440, w: 640, h: 240 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 250 },
    { t: a.plans, x: 500, y: 330, arc: 260 },
    { t: a.start, x: B.x + B.w / 2, y: B.y, arc: 360 },
    { t: a.all, x: B.x + B.w / 2, y: B.y, arc: 160 },
  ];
  const ck = [
    { t: 0, v: [1900, 1150] },
    { t: a.start - 0.8, v: [B.x + 440, B.y + 140] },
    { t: a.start - 0.04, v: [B.x + 440, B.y + 140] },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const [cx, cy] = track(ck, t);
        const push = interpolate(Math.abs(t - (a.start - 0.04)), [0, 0.12], [1, 0], clamp);
        const go = t > a.start;
        const sp = go ? 0 : 1;
        const off = (t * 160 * sp) % 260;
        const glow = lit(t, a.all);
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 160,
                top: 120,
                width: 620,
                height: 800,
                overflow: "hidden",
                borderRadius: 24,
                opacity: 1 - 0.65 * (go ? 1 : 0),
              }}
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: 40,
                    top: i * 260 - off + 10,
                    width: 540,
                    height: 220,
                    borderRadius: 20,
                    background: "#161d27",
                    boxShadow: "inset 0 0 0 3px #2a3342",
                  }}
                >
                  <div
                    style={{
                      margin: "40px 40px 0",
                      height: 20,
                      borderRadius: 10,
                      background: "#2a3342",
                    }}
                  />
                  <div
                    style={{
                      margin: "24px 40px 0",
                      height: 20,
                      width: "70%",
                      borderRadius: 10,
                      background: "#2a3342",
                    }}
                  />
                  <div
                    style={{
                      margin: "24px 40px 0",
                      height: 20,
                      width: "50%",
                      borderRadius: 10,
                      background: "#2a3342",
                    }}
                  />
                </div>
              ))}
            </div>
            <div
              style={{
                position: "absolute",
                left: 160,
                top: 940,
                width: 620,
                textAlign: "center",
                font: `800 54px/1 ${FONT}`,
                color: "#9aa4b2",
                opacity: fadeIn(t, a.plans),
              }}
            >
              beskonačni planovi
            </div>
            <div
              style={{
                position: "absolute",
                left: B.x,
                top: B.y,
                width: B.w,
                height: B.h,
                borderRadius: 40,
                background: go ? TEAL : "#1f2a38",
                color: go ? "#0d1117" : "#6b778a",
                font: `900 120px/${B.h}px ${FONT}`,
                textAlign: "center",
                transform: `scale(${1 - 0.05 * push + 0.05 * glow})`,
                boxShadow: go ? `0 0 ${40 + 60 * glow}px rgba(32,211,194,.7)` : "none",
              }}
            >
              {go ? "KRENI" : "START"}
            </div>
            <div
              style={{
                position: "absolute",
                left: 1050,
                top: 760,
                width: 640,
                textAlign: "center",
                font: `900 70px/1.15 ${FONT}`,
                color: "#d6dbe3",
                ...pop(t, a.all),
              }}
            >
              odmah, sa sve snage
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
            <Cursor x={cx} y={cy} push={push} />
          </>
        );
      }}
    </Box>
  );
};
