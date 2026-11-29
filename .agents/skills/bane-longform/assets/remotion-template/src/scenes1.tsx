import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Mascot, Wallpaper, clamp, ease, fadeIn, hopTrack } from "./common";
import type { HopPt } from "./common";

export const FPS = 30;
export const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';
export const TEAL = "#20d3c2";
export type SP = { len: number; a: Record<string, number> };

export const ByteAt = ({
  x,
  y,
  px = 9,
  look = 1,
  sq = 0,
  opacity = 1,
}: {
  x: number;
  y: number;
  px?: number;
  look?: number;
  sq?: number;
  opacity?: number;
}) => (
  <div style={{ position: "absolute", left: x - 4.5 * px, top: y - 8 * px, opacity }}>
    <Mascot px={px} look={look} squash={sq} />
  </div>
);

export const Logo = ({ k, h, dim = 0 }: { k: string; h: number; dim?: number }) => (
  <Img
    src={staticFile(`media/logos/${k}.png`)}
    style={{
      height: h,
      width: k === "youtube" ? h * 1.444 : h,
      borderRadius: k === "youtube" ? h * 0.12 : h * 0.22,
      objectFit: "contain",
      filter: dim ? `grayscale(1) brightness(.6)` : "none",
      opacity: dim ? 0.4 : 1,
      display: "block",
    }}
  />
);

export const Box = ({
  len,
  children,
}: {
  len: number;
  children: (t: number) => React.ReactNode;
}) => {
  const t = useCurrentFrame() / FPS;
  const z = 1 + 0.035 * interpolate(t, [0, len], [0, 1], clamp);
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
      </div>
    </AbsoluteFill>
  );
};

const lit = (t: number, t0: number) => interpolate(t, [t0, t0 + 0.25], [0, 1], clamp);
const pop = (t: number, t0: number) => {
  const p = interpolate(t, [t0, t0 + 0.35], [0, 1], clamp);
  return {
    opacity: Math.min(1, p * 2),
    transform: `scale(${0.6 + 0.4 * (1 - Math.pow(1 - p, 3)) + 0.06 * Math.sin(p * Math.PI)})`,
  };
};

// ---------------------------------------------------------------- 1: six platforms, Byte runs across the tiles
const P = [
  { k: "ig", name: "Instagram", ch: "I", c: "#e1306c", logo: "instagram" },
  { k: "tt", name: "TikTok", ch: "T", c: "#25f4ee", logo: "tiktok" },
  { k: "fb", name: "Facebook", ch: "F", c: "#2f7bf6", logo: "facebook" },
  { k: "yt", name: "YouTube", ch: "Y", c: "#ff3b3b", logo: "youtube" },
  { k: "x", name: "X", ch: "X", c: "#e6e6e6", logo: "x" },
  { k: "th", name: "Threads", ch: "@", c: "#b08cff", logo: "threads" },
];
export const Platforms = ({ len, a }: SP) => {
  const tw = 270;
  const gap = 30;
  const x0 = 75;
  const y0 = 500;
  const cx = (i: number) => x0 + i * (tw + gap) + tw / 2;
  const pts: HopPt[] = [
    { t: 0, x: -150, y: y0 - 120 },
    ...P.map((p, i) => ({ t: a[p.k], x: cx(i), y: y0, arc: i < 4 ? 100 : 230 })),
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.4);
        const six = pop(t, a.th + 0.35);
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 70,
                textAlign: "center",
                font: `800 46px/1 ${FONT}`,
                color: "#8b95a7",
                letterSpacing: 6,
              }}
            >
              DRUŠTVENE MREŽE
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 150,
                textAlign: "center",
                font: `900 230px/1 ${FONT}`,
                color: TEAL,
                ...six,
              }}
            >
              6
            </div>
            {P.map((p, i) => {
              const k = lit(t, a[p.k]);
              return (
                <div
                  key={p.k}
                  style={{
                    position: "absolute",
                    left: x0 + i * (tw + gap),
                    top: y0,
                    width: tw,
                    height: 340,
                    borderRadius: 28,
                    background: "#0d1117",
                    boxShadow: `0 0 0 ${3 + 3 * k}px rgba(32,211,194,${0.15 + 0.85 * k}), 0 40px 70px rgba(0,0,0,.5)`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    paddingTop: 48,
                    gap: 30,
                  }}
                >
                  <div
                    style={{
                      height: 150,
                      display: "flex",
                      alignItems: "center",
                      transform: `scale(${0.92 + 0.08 * k})`,
                    }}
                  >
                    <Logo k={p.logo} h={p.logo === "youtube" ? 104 : 150} dim={k < 0.5 ? 1 : 0} />
                  </div>
                  <div style={{ font: `800 44px/1 ${FONT}`, opacity: 0.35 + 0.65 * k }}>
                    {p.name}
                  </div>
                </div>
              );
            })}
            <ByteAt x={m.x} y={m.y} look={m.look} sq={m.sq} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 2: seesaw - video vs. photos, Byte keeps the balance
export const Seesaw = ({ len, a }: SP) => {
  const C = { x: 960, y: 700 };
  const L = 1300;
  const D = 470;
  const pts: HopPt[] = [
    { t: 0, x: -700, y: -250 },
    { t: a.bal, x: 0, y: 0, arc: 220 },
    { t: a.video, x: -D, y: 0, arc: 170 },
    { t: a.slike, x: D, y: 0, arc: 230 },
    { t: len - 0.5, x: 0, y: 0, arc: 170 },
  ];
  const lands = [a.bal, a.video, a.slike, len - 0.5];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const d = hopTrack(pts, t - 0.12, 0.5).x;
        const last = lands.filter((l) => l <= t).pop();
        const dt = last === undefined ? 9 : t - last;
        const wob = 3.2 * Math.exp(-4.5 * dt) * Math.sin(20 * dt) * (m.x < 0 ? -1 : 1);
        const th = (Math.max(-1, Math.min(1, d / D)) * 11 + wob) * (Math.PI / 180);
        const fx = C.x + m.x * Math.cos(th) + 16 * Math.sin(th);
        const fy = C.y + m.x * Math.sin(th) - 16 * Math.cos(th) + m.y;
        const litV = Math.max(0, Math.min(1, (-m.x - 150) / 250));
        const litS = Math.max(0, Math.min(1, (m.x - 150) / 250));
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: C.x - 150,
                top: C.y + 16,
                width: 0,
                height: 0,
                borderLeft: "150px solid transparent",
                borderRight: "150px solid transparent",
                borderBottom: "230px solid #161d27",
                filter: "drop-shadow(0 20px 30px rgba(0,0,0,.5))",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 200,
                top: C.y + 246,
                width: 1520,
                height: 8,
                borderRadius: 4,
                background: "#222a35",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: C.x - L / 2,
                top: C.y - 16,
                width: L,
                height: 32,
                borderRadius: 16,
                background: "#1f2a38",
                boxShadow: `0 0 0 3px rgba(32,211,194,.5)`,
                transform: `rotate(${th}rad)`,
                transformOrigin: "50% 50%",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 20,
                  top: -250,
                  width: 420,
                  height: 210,
                  borderRadius: 24,
                  background: "#0d1117",
                  boxShadow: `0 0 0 ${3 + 3 * litV}px rgba(32,211,194,${0.2 + 0.8 * litV})`,
                  font: `900 100px/210px ${FONT}`,
                  textAlign: "center",
                  color: litV > 0.5 ? TEAL : "#fff",
                }}
              >
                VIDEO
              </div>
              <div
                style={{
                  position: "absolute",
                  right: 20,
                  top: -250,
                  width: 420,
                  height: 210,
                  borderRadius: 24,
                  background: "#0d1117",
                  boxShadow: `0 0 0 ${3 + 3 * litS}px rgba(32,211,194,${0.2 + 0.8 * litS})`,
                  font: `900 100px/210px ${FONT}`,
                  textAlign: "center",
                  color: litS > 0.5 ? TEAL : "#fff",
                }}
              >
                SLIKE
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 70,
                textAlign: "center",
                font: `900 120px/1 ${FONT}`,
                ...pop(t, a.bal + 0.1),
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 28 }}>
                <Logo k="instagram" h={110} />
                <span>
                  <span style={{ color: TEAL }}>Instagram</span> = balans
                </span>
              </span>
            </div>
            <ByteAt
              x={fx}
              y={fy}
              sq={m.sq}
              look={m.x >= 0 ? 1 : -1}
              opacity={t < a.bal - 0.5 ? 0 : 1}
            />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 3: 15 years ago photos
const Photo = ({ c, on }: { c: string; on: number }) => (
  <svg
    width={220}
    height={220}
    viewBox="0 0 220 220"
    style={{ transform: `scale(${0.7 + 0.3 * on})`, opacity: on }}
  >
    <rect x={6} y={6} width={208} height={208} rx={18} fill="#0d1117" stroke={c} strokeWidth={6} />
    <circle cx={150} cy={70} r={20} fill={c} />
    <polygon points="22,190 90,100 130,150 160,120 198,190" fill={c} opacity={0.8} />
  </svg>
);
export const Years = ({ len, a }: SP) => {
  const frames = [0, 1, 2, 3, 4, 5].map((i) => ({
    x: 1010 + (i % 3) * 250,
    y: 330 + Math.floor(i / 3) * 260,
    c: ["#e1306c", "#ffb020", "#2f7bf6", "#3ddc84", "#b08cff", "#ff6b6b"][i],
  }));
  const t0 = a.sl;
  const pts: HopPt[] = [
    { t: 0, x: 560, y: -150 },
    { t: a.n, x: 560, y: 360, arc: 120 },
    ...frames.map((f, i) => ({ t: t0 + i * 0.32, x: f.x + 110, y: f.y + 6, arc: 110 })),
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.38);
        const n = Math.round(15 * ease(interpolate(t, [a.n - 0.7, a.n + 0.5], [0, 1], clamp)));
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 120,
                top: 150,
                font: `800 80px/1 ${FONT}`,
                color: "#8b95a7",
                opacity: fadeIn(t, a.n - 0.9),
              }}
            >
              pre
            </div>
            <div
              style={{
                position: "absolute",
                left: 120,
                top: 360,
                width: 880,
                textAlign: "left",
                font: `900 400px/0.9 ${FONT}`,
                color: TEAL,
                opacity: fadeIn(t, a.n - 0.9),
              }}
            >
              {n}
            </div>
            <div
              style={{
                position: "absolute",
                left: 130,
                top: 780,
                font: `800 110px/1 ${FONT}`,
                opacity: fadeIn(t, a.n - 0.9),
              }}
            >
              godina
            </div>
            {frames.map((f, i) => (
              <div key={i} style={{ position: "absolute", left: f.x, top: f.y }}>
                <Photo c={f.c} on={lit(t, t0 + i * 0.32 - 0.1)} />
              </div>
            ))}
            <div
              style={{
                position: "absolute",
                left: 1010,
                top: 860,
                font: `800 70px/1 ${FONT}`,
                color: "#d6dbe3",
                opacity: fadeIn(t, t0 + 0.4),
              }}
            >
              to su bile slike
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 4: trust tower, Byte rides it up block by block
export const Tower = ({ len, a }: SP) => {
  const N = 6;
  const bx = 780;
  const base = 900;
  const bh = 110;
  const end = len - 1.4;
  const tb = (i: number) => a.s + (i * (end - a.s)) / (N - 1);
  const pts: HopPt[] = [
    { t: 0, x: 520, y: base },
    ...Array.from({ length: N }, (_, i) => ({
      t: tb(i) + 0.38,
      x: bx + 180,
      y: base - (i + 1) * bh + 10,
      arc: 120,
    })),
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
                left: 300,
                top: base,
                width: 1320,
                height: 8,
                borderRadius: 4,
                background: "#222a35",
              }}
            />
            {Array.from({ length: N }, (_, i) => {
              const dt = t - tb(i);
              if (dt < 0) return null;
              const fall = Math.min(1, dt / 0.34);
              const y0 = base - (i + 1) * bh + 10;
              const y =
                y0 -
                (1 - fall * fall) * 700 +
                (dt > 0.34 ? -Math.sin((dt - 0.34) * 18) * 8 * Math.exp(-(dt - 0.34) * 9) : 0);
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: bx,
                    top: y,
                    width: 360,
                    height: bh - 12,
                    borderRadius: 14,
                    background: `linear-gradient(180deg, hsl(${172 + i * 3} 70% ${48 - i * 2}%), hsl(${172 + i * 3} 75% ${38 - i * 2}%))`,
                    boxShadow: "0 12px 24px rgba(0,0,0,.4)",
                  }}
                />
              );
            })}
            <div
              style={{
                position: "absolute",
                left: 1240,
                top: 230,
                font: `900 130px/1 ${FONT}`,
                color: TEAL,
                ...pop(t, tb(N - 1) + 0.4),
              }}
            >
              poverenje
            </div>
            <div
              style={{
                position: "absolute",
                left: 1240,
                top: 400,
                font: `700 64px/1.2 ${FONT}`,
                color: "#d6dbe3",
                opacity: fadeIn(t, a.s + 0.6) * (t > tb(N - 1) + 0.3 ? 1 : 0.7),
              }}
            >
              dugo i dugo,
              <br />
              blok po blok
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 5: growth line, Byte hops along the points
export const Growth = ({ len, a }: SP) => {
  const xs = [300, 530, 760, 990, 1220, 1450, 1640];
  const ys = [830, 770, 800, 650, 570, 440, 300];
  const t1 = len - 1.0;
  const tp = (i: number) => a.s + (i * (t1 - a.s)) / (xs.length - 1);
  const pts: HopPt[] = xs.map((x, i) => ({ t: tp(i), x, y: ys[i] - 6, arc: 110 }));
  pts[0] = { t: 0, x: 120, y: 700 };
  const pts2: HopPt[] = [
    { t: 0, x: 120, y: 760 },
    ...xs.map((x, i) => ({ t: tp(i), x, y: ys[i] - 8, arc: 110 })),
  ];
  void pts;
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts2, t, 0.45);
        // drawn polyline = landed points + the partial hop
        let drawn = `M ${xs[0]} ${ys[0]}`;
        let tip = [xs[0], ys[0]];
        for (let i = 1; i < xs.length; i++) {
          const p = interpolate(t, [tp(i) - 0.45, tp(i)], [0, 1], clamp);
          if (p <= 0) break;
          tip = [xs[i - 1] + (xs[i] - xs[i - 1]) * p, ys[i - 1] + (ys[i] - ys[i - 1]) * p];
          drawn += ` L ${tip[0]} ${tip[1]}`;
        }
        return (
          <>
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <line
                x1={240}
                y1={900}
                x2={1720}
                y2={900}
                stroke="#2a3342"
                strokeWidth={6}
                strokeLinecap="round"
              />
              <line
                x1={240}
                y1={900}
                x2={240}
                y2={230}
                stroke="#2a3342"
                strokeWidth={6}
                strokeLinecap="round"
              />
              {[1, 2, 3].map((g) => (
                <line
                  key={g}
                  x1={240}
                  y1={900 - g * 200}
                  x2={1720}
                  y2={900 - g * 200}
                  stroke="#161d27"
                  strokeWidth={3}
                />
              ))}
              <path
                d={drawn}
                fill="none"
                stroke={TEAL}
                strokeWidth={12}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ filter: "drop-shadow(0 0 16px rgba(32,211,194,.7))" }}
              />
              {xs.map((x, i) =>
                t >= tp(i) ? (
                  <circle
                    key={i}
                    cx={x}
                    cy={ys[i]}
                    r={14}
                    fill="#0d1117"
                    stroke={TEAL}
                    strokeWidth={6}
                  />
                ) : null,
              )}
            </svg>
            <div
              style={{
                position: "absolute",
                left: 300,
                top: 120,
                font: `900 150px/1 ${FONT}`,
                color: TEAL,
                ...pop(t, a.s + 0.4),
              }}
            >
              RAST
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={1} />
          </>
        );
      }}
    </Box>
  );
};
