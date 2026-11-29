import React from "react";
import { Img, interpolate, staticFile } from "remotion";
import { Cursor, clamp, ease, fadeIn, hopTrack, track } from "./common";
import type { HopPt } from "./common";
import { Box, ByteAt, FONT, Logo, TEAL } from "./scenes1";
import type { SP } from "./scenes1";

const lit = (t: number, t0: number) => interpolate(t, [t0, t0 + 0.25], [0, 1], clamp);
const pop = (t: number, t0: number) => {
  const p = interpolate(t, [t0, t0 + 0.35], [0, 1], clamp);
  return {
    opacity: Math.min(1, p * 2),
    transform: `scale(${0.6 + 0.4 * (1 - Math.pow(1 - p, 3)) + 0.06 * Math.sin(p * Math.PI)})`,
  };
};
const rnd = (i: number) => (((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1) + 1) % 1;
const card0 = (k: number): React.CSSProperties => ({
  background: "#0d1117",
  boxShadow: `0 0 0 ${3 + 3 * k}px rgba(32,211,194,${0.15 + 0.85 * k}), 0 40px 80px rgba(0,0,0,.5)`,
});

// ---------------------------------------------------------------- funnel (v1 = TOF/MOF/BOF intro, v2 = recap with sources)
const TIERS = [
  { y: 200, wt: 1100, wb: 860, k: "TOF" },
  { y: 450, wt: 860, wb: 620, k: "MOF" },
  { y: 700, wt: 620, wb: 380, k: "BOF" },
];
export const Funnel = ({ len, a, v }: SP & { v: 1 | 2 }) => {
  const names = v === 1 ? ["top of funnel", "", ""] : ["društvene mreže", "Skool", "premium"];
  const hops = [a.tof, a.mof, a.bof];
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 100 },
    ...hops.map((t, i) => ({ t, x: 960, y: TIERS[i].y, arc: i === 0 ? 220 : 120 })),
    { t: a.back, x: 960, y: TIERS[0].y, arc: 250 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.36);
        const dots = Array.from({ length: 26 }, (_, i) => i);
        return (
          <>
            {TIERS.map((T, i) => {
              const k = i === 0 ? Math.max(lit(t, hops[0]), 0) : lit(t, hops[i]);
              const x0 = 960 - T.wt / 2;
              const poly = `${x0},${T.y} ${x0 + T.wt},${T.y} ${960 + T.wb / 2},${T.y + 170} ${960 - T.wb / 2},${T.y + 170}`;
              return (
                <div key={T.k}>
                  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
                    <polygon
                      points={poly}
                      fill={k > 0.5 ? "#0f3f43" : "#121a26"}
                      stroke={TEAL}
                      strokeOpacity={0.2 + 0.8 * k}
                      strokeWidth={4 + 3 * k}
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div
                    style={{
                      position: "absolute",
                      left: 960 - 300,
                      top: T.y + 22,
                      width: 600,
                      textAlign: "center",
                      font: `900 96px/1 ${FONT}`,
                      color: k > 0.5 ? "#fff" : "#6b778a",
                    }}
                  >
                    {T.k}
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      left: 960 - 300,
                      top: T.y + 124,
                      width: 600,
                      textAlign: "center",
                      font: `700 38px/1 ${FONT}`,
                      color: TEAL,
                      opacity: names[i] && t > (v === 1 ? a.back : hops[i] + 0.2) ? 1 : 0,
                    }}
                  >
                    {names[i]}
                  </div>
                </div>
              );
            })}
            {t > a.att &&
              dots.map((i) => {
                const p = ((((t - a.att) * 0.2 + i / dots.length) % 1) + 1) % 1;
                const y = 80 + p * 780;
                const w = y < 200 ? 1000 : Math.max(120, 1000 - (y - 200) * 0.92);
                const x = 960 + (rnd(i) - 0.5) * w * 0.8;
                return (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left: x - 11,
                      top: y,
                      width: 22,
                      height: 22,
                      borderRadius: 11,
                      background: "#25f4ee",
                      opacity: Math.min(1, (t - a.att) * 2) * 0.85,
                      boxShadow: "0 0 14px rgba(37,244,238,.7)",
                    }}
                  />
                );
              })}
            <div
              style={{
                position: "absolute",
                left: 90,
                top: 330,
                font: `900 120px/1 ${FONT}`,
                color: TEAL,
                ...pop(t, a.att),
              }}
            >
              {v === 1 ? "pažnja" : "pažnja"}
            </div>
            <div
              style={{
                position: "absolute",
                left: 90,
                top: 470,
                font: `700 60px/1.2 ${FONT}`,
                color: "#d6dbe3",
                opacity: fadeIn(t, a.steer),
              }}
            >
              {v === 1 ? "da vas otkriju" : "usmeri je na kanal"}
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- content kinds: educational / fun / (third appears)
const Cap = ({ c }: { c: string }) => (
  <svg
    width={170}
    height={170}
    viewBox="0 0 120 120"
    fill="none"
    stroke={c}
    strokeWidth={6}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polygon points="60,24 108,46 60,68 12,46" />
    <path d="M32 58 V84 C46 98 74 98 88 84 V58" />
    <line x1={108} y1={46} x2={108} y2={80} />
  </svg>
);
const Smile = ({ c }: { c: string }) => (
  <svg
    width={170}
    height={170}
    viewBox="0 0 120 120"
    fill="none"
    stroke={c}
    strokeWidth={6}
    strokeLinecap="round"
  >
    <circle cx={60} cy={60} r={46} />
    <circle cx={44} cy={50} r={4} fill={c} />
    <circle cx={76} cy={50} r={4} fill={c} />
    <path d="M38 72 C48 92 72 92 82 72" />
  </svg>
);
export const Kinds = ({ len, a }: SP) => {
  const xs = [120, 700, 1280];
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 250 },
    { t: a.edu, x: xs[0] + 260, y: 300, arc: 200 },
    { t: a.fun, x: xs[1] + 260, y: 300, arc: 160 },
    { t: a.third, x: xs[2] + 260, y: 300, arc: 200 },
  ];
  const items = [
    { n: "edukativni", t0: a.edu, I: Cap },
    { n: "zabavni", t0: a.fun, I: Smile },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.45);
        return (
          <>
            {items.map((it, i) => {
              const k = lit(t, it.t0);
              return (
                <div
                  key={it.n}
                  style={{
                    position: "absolute",
                    left: xs[i],
                    top: 300,
                    width: 520,
                    height: 520,
                    borderRadius: 30,
                    ...card0(k),
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    paddingTop: 70,
                    gap: 40,
                  }}
                >
                  <it.I c={k > 0.5 ? TEAL : "#4a5a70"} />
                  <div style={{ font: `900 70px/1 ${FONT}`, color: k > 0.5 ? "#fff" : "#6b778a" }}>
                    {it.n}
                  </div>
                </div>
              );
            })}
            <div
              style={{
                position: "absolute",
                left: xs[2],
                top: 300,
                width: 520,
                height: 520,
                borderRadius: 30,
                border: "5px dashed #3a4a66",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                font: `900 220px/1 ${FONT}`,
                color: "#3a4a66",
                opacity: fadeIn(t, a.third - 0.6),
              }}
            >
              ?
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 90,
                textAlign: "center",
                font: `900 90px/1 ${FONT}`,
              }}
            >
              vrste sadržaja
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- personal content: six chips, Byte hops chip to chip
export const Personal = ({ len, a }: SP) => {
  const chips = [
    { n: "šta ste naučili", k: "c1" },
    { n: "vaša priča", k: "c2" },
    { n: "objave", k: "c3" },
    { n: "postovi", k: "c4" },
    { n: "karuseli", k: "c5" },
    { n: "snimci", k: "c6" },
  ];
  const pos = (i: number) => ({ x: 150 + (i % 3) * 560, y: 560 + Math.floor(i / 3) * 190 });
  const pts: HopPt[] = [
    { t: 0, x: 1000, y: -150 },
    ...chips.map((c, i) => ({ t: a[c.k], x: pos(i).x + 250, y: pos(i).y, arc: 130 })),
  ];
  pts[0] = { t: 0, x: pos(0).x + 250, y: -150 };
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.42);
        return (
          <>
            <svg
              width={200}
              height={200}
              viewBox="0 0 120 120"
              style={{ position: "absolute", left: 160, top: 130 }}
              fill="none"
              stroke={TEAL}
              strokeWidth={6}
              strokeLinecap="round"
            >
              <circle cx={60} cy={40} r={22} />
              <path d="M16 108 C16 78 104 78 104 108" />
            </svg>
            <div style={{ position: "absolute", left: 400, top: 160, font: `900 130px/1 ${FONT}` }}>
              <span style={{ color: TEAL }}>lični</span> sadržaj
            </div>
            <div
              style={{
                position: "absolute",
                left: 404,
                top: 320,
                font: `700 56px/1 ${FONT}`,
                color: "#9aa4b2",
                opacity: fadeIn(t, 0.4),
              }}
            >
              sadržaj o vama
            </div>
            {chips.map((c, i) => {
              const k = lit(t, a[c.k]);
              const p = pos(i);
              return (
                <div
                  key={c.k}
                  style={{
                    position: "absolute",
                    left: p.x,
                    top: p.y,
                    width: 500,
                    height: 140,
                    borderRadius: 24,
                    ...card0(k),
                    font: `800 54px/140px ${FONT}`,
                    textAlign: "center",
                    color: k > 0.5 ? "#fff" : "#4a5a70",
                    opacity: 0.45 + 0.55 * k,
                  }}
                >
                  {c.n}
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

// ---------------------------------------------------------------- do not sell: the SELL tag gets a prohibition sign
export const NoSell = ({ len, a }: SP) => {
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 200 },
    { t: a.tag, x: 960, y: 330, arc: 240 },
    { t: a.no + 0.1, x: 960, y: 330, arc: 100 },
  ];
  const ck = [
    { t: 0, v: [1900, 1150] },
    { t: a.no - 0.6, v: [1130, 620] },
    { t: a.no - 0.05, v: [1130, 620] },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.45);
        const d = ease(interpolate(t, [a.no, a.no + 0.5], [0, 1], clamp));
        const [cx, cy] = track(ck, t);
        const push = interpolate(Math.abs(t - (a.no - 0.05)), [0, 0.12], [1, 0], clamp);
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 660,
                top: 330,
                width: 600,
                height: 300,
                borderRadius: 40,
                ...card0(lit(t, a.tag)),
                font: `900 100px/300px ${FONT}`,
                textAlign: "center",
                ...pop(t, a.tag - 0.5),
              }}
            >
              PRODAJA
            </div>
            <svg
              width={600}
              height={600}
              viewBox="0 0 200 200"
              style={{ position: "absolute", left: 660, top: 180 }}
              fill="none"
              strokeLinecap="round"
            >
              <circle
                cx={100}
                cy={100}
                r={86}
                stroke="#ff4d5a"
                strokeOpacity={d > 0 ? 1 : 0}
                strokeWidth={14}
                strokeDasharray={540}
                strokeDashoffset={540 * (1 - d)}
                transform="rotate(-90 100 100)"
              />
              <line
                x1={40}
                y1={160}
                x2={160}
                y2={40}
                stroke="#ff4d5a"
                strokeOpacity={d > 0.5 ? 1 : 0}
                strokeWidth={14}
                strokeDasharray={170}
                strokeDashoffset={170 * (1 - Math.max(0, (d - 0.5) * 2))}
              />
            </svg>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 800,
                textAlign: "center",
                font: `900 110px/1 ${FONT}`,
                color: "#ff4d5a",
                ...pop(t, a.zero),
              }}
            >
              ništa
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
            <Cursor x={cx} y={cy} push={push} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 36 months bar
export const Months = ({ len, a }: SP) => {
  const x0 = 210;
  const W = 1500;
  const end = len - 1.2;
  const pts: HopPt[] = [{ t: 0, x: x0 - 200, y: 700 }];
  for (let g = 1; g <= 6; g++)
    pts.push({
      t: a.n + (((g - 1) * (end - a.n)) / 5) * 0.82,
      x: x0 + (W * g) / 6 - W / 12,
      y: 640,
      arc: 120,
    });
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.4);
        const prog = ease(interpolate(t, [a.n, end], [0, 1], clamp));
        const n = Math.round(36 * prog);
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 120,
                textAlign: "center",
                font: `900 300px/1 ${FONT}`,
                color: TEAL,
              }}
            >
              {n}
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 440,
                textAlign: "center",
                font: `800 90px/1 ${FONT}`,
              }}
            >
              meseci
            </div>
            <div
              style={{
                position: "absolute",
                left: x0,
                top: 640,
                width: W,
                display: "flex",
                gap: 6,
              }}
            >
              {Array.from({ length: 36 }, (_, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: 60,
                    borderRadius: 8,
                    background: i < n ? TEAL : "#1a2230",
                    marginLeft: i % 6 === 0 && i ? 14 : 0,
                  }}
                />
              ))}
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 800,
                textAlign: "center",
                font: `900 100px/1 ${FONT}`,
                color: "#ff4d5a",
                ...pop(t, a.zero),
              }}
            >
              ne očekuj ništa
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- give: content chips fly to people, free stamp, heart
const Person = ({ c }: { c: string }) => (
  <svg
    width={150}
    height={150}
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
export const Give = ({ len, a }: SP) => {
  const src = { x: 170, y: 420, w: 480, h: 260 };
  const ppl = [1180, 1400, 1620];
  const pts: HopPt[] = [
    { t: 0, x: src.x + 240, y: -150 },
    { t: 0.8, x: src.x + 240, y: src.y, arc: 120 },
    { t: a.info, x: src.x + 240, y: src.y, arc: 90 },
    { t: a.adv, x: src.x + 240, y: src.y, arc: 90 },
    { t: a.heart, x: src.x + 240, y: src.y, arc: 110 },
  ];
  const fl = [
    { n: "informacije", t0: a.info, to: 0 },
    { n: "saveti", t0: a.adv, to: 1 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.4);
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: src.x,
                top: src.y,
                width: src.w,
                height: src.h,
                borderRadius: 30,
                ...card0(1),
                font: `900 70px/${src.h + 150}px ${FONT}`,
                textAlign: "center",
              }}
            >
              moj sadržaj
            </div>
            {ppl.map((x, i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: x - 75,
                  top: 620,
                  opacity: 0.55 + 0.45 * lit(t, fl[Math.min(i, 1)].t0 + 0.9),
                }}
              >
                <Person c={t > fl[Math.min(i, 1)].t0 + 0.9 ? TEAL : "#4a5a70"} />
              </div>
            ))}
            {fl.map((f) => {
              const p = ease(interpolate(t, [f.t0, f.t0 + 0.9], [0, 1], clamp));
              if (t < f.t0 || p >= 1) return null;
              const x = src.x + src.w / 2 + (ppl[f.to] - (src.x + src.w / 2)) * p;
              const y = src.y + 60 - Math.sin(p * Math.PI) * 220 + (700 - src.y - 60) * p * 0.2;
              return (
                <div
                  key={f.n}
                  style={{
                    position: "absolute",
                    left: x - 150,
                    top: y,
                    width: 300,
                    height: 80,
                    borderRadius: 40,
                    background: TEAL,
                    color: "#0d1117",
                    font: `800 42px/80px ${FONT}`,
                    textAlign: "center",
                  }}
                >
                  {f.n}
                </div>
              );
            })}
            <div
              style={{
                position: "absolute",
                left: 1150,
                top: 250,
                padding: "10px 36px",
                borderRadius: 18,
                border: "8px solid #3ddc84",
                color: "#3ddc84",
                font: `900 90px/1.1 ${FONT}`,
                transform: "rotate(-6deg)",
                opacity: lit(t, a.free),
              }}
            >
              BEZPLATNO
            </div>
            <div
              style={{
                position: "absolute",
                left: 1330,
                top: 780,
                font: `900 200px/1 ${FONT}`,
                color: "#ff5a7a",
                ...pop(t, a.heart),
                transformOrigin: "50% 50%",
              }}
            >
              ♥
            </div>
            <div
              style={{
                position: "absolute",
                left: 1090,
                top: 1000,
                font: `700 56px/1 ${FONT}`,
                color: "#d6dbe3",
                opacity: fadeIn(t, a.heart + 0.2),
              }}
            >
              od srca
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- respect: a crowd appears, hearts rise
export const Respect = ({ len, a }: SP) => {
  const cols = 5;
  const pos = (i: number) => ({ x: 300 + (i % cols) * 300, y: 520 + Math.floor(i / cols) * 190 });
  const n = 10;
  const t0 = a.crowd;
  const step = (len - 1.2 - t0) / n;
  const stage = { x: 560, y: 340, w: 800 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 300 },
    { t: 0.6, x: stage.x + 160, y: stage.y, arc: 220 },
    { t: a.opinion, x: stage.x + 400, y: stage.y, arc: 110 },
    { t: a.exp, x: stage.x + 640, y: stage.y, arc: 110 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.4);
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: stage.x,
                top: stage.y,
                width: stage.w,
                height: 24,
                borderRadius: 12,
                background: "#3a4a66",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: stage.x + 20,
                top: stage.y - 190,
                font: `800 52px/1 ${FONT}`,
                color: "#d6dbe3",
              }}
            >
              <span style={{ opacity: fadeIn(t, a.opinion), marginRight: 70 }}>mišljenje</span>
              <span style={{ opacity: fadeIn(t, a.exp) }}>iskustvo</span>
            </div>
            {Array.from({ length: n }, (_, i) => {
              const ti = t0 + i * step;
              if (t < ti) return null;
              const p = pos(i);
              const k = lit(t, ti);
              const rise = ((t - ti) * 90) % 160;
              return (
                <div
                  key={i}
                  style={{ position: "absolute", left: p.x - 75, top: p.y, ...pop(t, ti) }}
                >
                  <Person c={TEAL} />
                  <div
                    style={{
                      position: "absolute",
                      left: 50,
                      top: -30 - rise * 0.4,
                      font: `900 56px/1 ${FONT}`,
                      color: "#ff5a7a",
                      opacity: k * (1 - rise / 200),
                    }}
                  >
                    ♥
                  </div>
                </div>
              );
            })}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 940,
                textAlign: "center",
                font: `900 90px/1 ${FONT}`,
                color: TEAL,
                ...pop(t, a.crowd + 0.5),
              }}
            >
              poštovanje
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- Skool: banner card + free tag + middle of funnel
export const Skool1 = ({ len, a }: SP) => {
  const IMG = { x: 180, y: 130, w: 1560, h: 811 };
  const card = { cx: 180 + 1635 * 0.78, top: 130 + 225 * 0.78, cy: 130 + 630 * 0.78 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 100 },
    { t: a.sk, x: 960, y: IMG.y, arc: 240 },
    { t: a.mid, x: card.cx, y: card.top, arc: 260 },
    { t: a.free, x: card.cx, y: card.top, arc: 110 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const z = 1 + 0.3 * ease(interpolate(t, [a.mid - 0.4, a.mid + 0.6], [0, 1], clamp));
        const ox = card.cx;
        const oy = card.cy;
        return (
          <>
            <div
              style={{
                position: "absolute",
                inset: 0,
                transformOrigin: `${ox}px ${oy}px`,
                transform: `translate(${((1180 - ox) * (z - 1)) / 0.3}px, ${((640 - oy) * (z - 1)) / 0.3}px) scale(${z})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: IMG.x,
                  top: IMG.y,
                  width: IMG.w,
                  height: IMG.h,
                  borderRadius: 18,
                  overflow: "hidden",
                  ...card0(lit(t, a.sk)),
                  ...pop(t, a.sk - 0.4),
                }}
              >
                <Img
                  src={staticFile("media/skool_page.png")}
                  style={{ width: IMG.w, height: IMG.h }}
                />
              </div>
              <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
            </div>
            <div
              style={{
                position: "absolute",
                left: 50,
                top: 950,
                padding: "10px 30px",
                borderRadius: 20,
                background: "rgba(11,13,36,.94)",
                boxShadow: `0 0 0 4px ${TEAL}`,
                font: `900 52px/1.15 ${FONT}`,
                opacity: fadeIn(t, a.mid),
              }}
            >
              <span style={{ color: TEAL }}>MOF</span> middle of funnel
            </div>
            <div
              style={{
                position: "absolute",
                left: 1380,
                top: 40,
                padding: "8px 34px",
                borderRadius: 18,
                background: "#3ddc84",
                color: "#0d1117",
                font: `900 74px/1.2 ${FONT}`,
                transform: "rotate(5deg)",
                opacity: lit(t, a.free),
              }}
            >
              BESPLATAN
            </div>
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- Skool: six courses, then materials
export const Skool2 = ({ len, a }: SP) => {
  const pos = (i: number) => ({ x: 130 + (i % 3) * 330, y: 330 + Math.floor(i / 3) * 290 });
  const tl = (i: number) => a.six + i * 0.55;
  const mats = [
    { n: "dokumenti", k: "m1" },
    { n: "skill-ovi", k: "m2" },
    { n: "kodovi", k: "m3" },
  ];
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 200 },
    ...Array.from({ length: 6 }, (_, i) => ({
      t: tl(i),
      x: pos(i).x + 140,
      y: pos(i).y,
      arc: 110,
    })),
    ...mats.map((m, i) => ({ t: a[m.k], x: 1450, y: 330 + i * 190, arc: 200 })),
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.4);
        const cnt = Math.min(6, Math.max(0, Math.floor((t - a.six) / 0.55) + 1));
        return (
          <>
            <div style={{ position: "absolute", left: 130, top: 90, font: `900 110px/1 ${FONT}` }}>
              <span style={{ color: TEAL }}>{cnt}</span> kurseva
            </div>
            {Array.from({ length: 6 }, (_, i) => {
              const k = lit(t, tl(i));
              const p = pos(i);
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: p.x,
                    top: p.y,
                    width: 280,
                    height: 240,
                    borderRadius: 24,
                    ...card0(k),
                    font: `900 120px/240px ${FONT}`,
                    textAlign: "center",
                    color: k > 0.5 ? TEAL : "#3a4a66",
                  }}
                >
                  {i + 1}
                </div>
              );
            })}
            {mats.map((mt, i) => {
              const k = lit(t, a[mt.k]);
              return (
                <div
                  key={mt.k}
                  style={{
                    position: "absolute",
                    left: 1280,
                    top: 330 + i * 190,
                    width: 460,
                    height: 130,
                    borderRadius: 65,
                    ...card0(k),
                    font: `800 58px/130px ${FONT}`,
                    textAlign: "center",
                    color: k > 0.5 ? "#fff" : "#3a4a66",
                    opacity: 0.4 + 0.6 * k,
                  }}
                >
                  {mt.n}
                </div>
              );
            })}
            <div
              style={{
                position: "absolute",
                left: 1280,
                top: 130,
                font: `800 62px/1 ${FONT}`,
                color: "#9aa4b2",
                opacity: fadeIn(t, a.m1 - 0.8),
              }}
            >
              beskonačno materijala
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- premium: unlock
export const Premium = ({ len, a }: SP) => {
  const C = { x: 480, y: 280, w: 960, h: 560 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 150 },
    { t: Math.max(a.next, 0.7), x: 960, y: C.y, arc: 260 },
    { t: a.prem + 0.25, x: 960, y: C.y, arc: 130 },
    { t: a.acad, x: 960, y: C.y, arc: 130 },
  ];
  const ck = [
    { t: 0, v: [1900, 1150] },
    { t: a.prem - 0.7, v: [1000, 560] },
    { t: a.prem - 0.02, v: [1000, 560] },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.45);
        const open = ease(interpolate(t, [a.prem, a.prem + 0.5], [0, 1], clamp));
        const [cx, cy] = track(ck, t);
        const push = interpolate(Math.abs(t - (a.prem - 0.02)), [0, 0.12], [1, 0], clamp);
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: C.x,
                top: C.y,
                width: C.w,
                height: C.h,
                borderRadius: 36,
                ...card0(open),
                ...pop(t, a.next - 0.4),
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 50,
                  textAlign: "center",
                  font: `900 130px/1 ${FONT}`,
                  color: open > 0.5 ? "#ffd24d" : "#fff",
                }}
              >
                PREMIUM
              </div>
              <svg
                width={220}
                height={220}
                viewBox="0 0 120 120"
                style={{ position: "absolute", left: 370, top: 220 }}
                fill="none"
                stroke={open > 0.5 ? "#ffd24d" : "#6b778a"}
                strokeWidth={7}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect
                  x={26}
                  y={52}
                  width={68}
                  height={52}
                  rx={10}
                  fill={open > 0.5 ? "#ffd24d" : "none"}
                />
                <path
                  d={`M40 52 V38 C40 22 80 22 80 38 V${52 - 14 * open}`}
                  transform={`translate(0 ${-14 * open})`}
                />
              </svg>
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 460,
                  textAlign: "center",
                  font: `800 52px/1 ${FONT}`,
                  color: "#d6dbe3",
                  opacity: fadeIn(t, a.sub),
                }}
              >
                pretplata na Skool
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 880,
                textAlign: "center",
                font: `900 80px/1 ${FONT}`,
                color: TEAL,
                ...pop(t, a.acad),
              }}
            >
              <span>BOF</span> premium akademija
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
            <Cursor x={cx} y={cy} push={push} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- closing pipeline: Instagram -> analysis, content, analytics
export const Pipeline = ({ len, a }: SP) => {
  const NODES = [
    { x: 120, n: "analiza", k: "an" },
    { x: 700, n: "kreiranje sadržaja", k: "cr" },
    { x: 1280, n: "analitika", k: "st" },
  ];
  const NW = 520;
  const NY = 440;
  const pts: HopPt[] = [
    { t: 0, x: 960, y: -150 },
    { t: a.ig, x: 662, y: 132, arc: 100 },
    ...NODES.map((n, i) => ({ t: a[n.k], x: n.x + NW / 2, y: NY, arc: i === 0 ? 220 : 170 })),
  ];
  const icon = (i: number, c: string, t: number) => (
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
      {i === 0 ? (
        <>
          <circle cx={52} cy={52} r={30} />
          <line x1={74} y1={74} x2={100} y2={100} />
        </>
      ) : i === 1 ? (
        <>
          <path d="M30 90 L38 66 L82 22 L98 38 L54 82 Z" />
          <line x1={72} y1={32} x2={88} y2={48} />
        </>
      ) : (
        <>
          <line x1={16} y1={104} x2={104} y2={104} />
          <rect x={26} y={60} width={16} height={44} rx={3} />
          <rect x={52} y={30 + Math.sin(t * 3) * 4} width={16} height={74} rx={3} />
          <rect x={78} y={46} width={16} height={58} rx={3} />
        </>
      )}
    </svg>
  );
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.45);
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 140,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 30,
                font: `900 110px/1 ${FONT}`,
              }}
            >
              <Logo k="instagram" h={120} />
              Instagram
            </div>
            {[0, 1].map((i) => {
              const k = interpolate(t, [a[NODES[i + 1].k] - 0.6, a[NODES[i + 1].k]], [0, 1], clamp);
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: NODES[i].x + NW,
                    top: NY + 160,
                    width: NODES[i + 1].x - NODES[i].x - NW,
                    height: 14,
                    borderRadius: 7,
                    background: "#1a2230",
                  }}
                >
                  <div
                    style={{
                      width: `${k * 100}%`,
                      height: "100%",
                      borderRadius: 7,
                      background: TEAL,
                      boxShadow: "0 0 24px rgba(32,211,194,.7)",
                    }}
                  />
                </div>
              );
            })}
            {NODES.map((n, i) => {
              const k = lit(t, a[n.k]);
              return (
                <div
                  key={n.k}
                  style={{
                    position: "absolute",
                    left: n.x,
                    top: NY,
                    width: NW,
                    height: 340,
                    borderRadius: 28,
                    ...card0(k),
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    paddingTop: 50,
                    gap: 30,
                  }}
                >
                  {icon(i, k > 0.5 ? TEAL : "#4a5a70", t)}
                  <div
                    style={{
                      font: `800 54px/1.1 ${FONT}`,
                      textAlign: "center",
                      padding: "0 24px",
                      opacity: 0.4 + 0.6 * k,
                    }}
                  >
                    {n.n}
                  </div>
                </div>
              );
            })}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 880,
                textAlign: "center",
                font: `800 70px/1 ${FONT}`,
                color: "#d6dbe3",
                opacity: fadeIn(t, a.rest),
              }}
            >
              i sam rad na dalje
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};
