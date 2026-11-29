import React from "react";
import { Img, interpolate, staticFile } from "remotion";
import { clamp, ease, fadeIn, hopTrack } from "./common";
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
const card0 = (k: number): React.CSSProperties => ({
  background: "#0d1117",
  boxShadow: `0 0 0 ${3 + 3 * k}px rgba(32,211,194,${0.15 + 0.85 * k}), 0 40px 80px rgba(0,0,0,.5)`,
});
const rnd = (i: number) => (((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1) + 1) % 1;
const RED = "#ff4d5a";
const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// ---------------------------------------------------------------- five content types
const Ico = ({ k, c }: { k: string; c: string }) => (
  <svg
    width={150}
    height={150}
    viewBox="0 0 120 120"
    fill="none"
    stroke={c}
    strokeWidth={6}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {k === "reels" ? (
      <>
        <rect x={30} y={12} width={60} height={96} rx={12} />
        <polygon points="52,44 52,76 78,60" fill={c} />
      </>
    ) : k === "car" ? (
      <>
        <rect x={14} y={30} width={56} height={62} rx={8} />
        <rect x={34} y={22} width={56} height={62} rx={8} />
        <rect x={50} y={30} width={56} height={62} rx={8} fill="#0d1117" />
      </>
    ) : k === "single" ? (
      <>
        <rect x={16} y={20} width={88} height={80} rx={10} />
        <circle cx={78} cy={46} r={9} />
        <polyline points="22,92 52,62 72,82 84,70 98,86" />
      </>
    ) : k === "story" ? (
      <>
        <circle cx={60} cy={60} r={44} strokeDasharray="18 10" />
        <circle cx={60} cy={60} r={26} />
      </>
    ) : (
      <>
        <circle cx={60} cy={60} r={42} stroke={RED} />
        <circle cx={60} cy={60} r={14} fill={RED} stroke={RED} />
      </>
    )}
  </svg>
);
export const Five = ({ len, a }: SP) => {
  const T = [
    { k: "reels", n: "Reels", t: "r" },
    { k: "car", n: "karuseli", t: "c" },
    { k: "single", n: "single post", t: "s" },
    { k: "story", n: "story", t: "st" },
    { k: "live", n: "live", t: "l" },
  ];
  const tw = 320;
  const gap = 30;
  const x0 = (1920 - (5 * tw + 4 * gap)) / 2;
  const y0 = 500;
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 300 },
    ...T.map((x, i) => ({
      t: a[x.t],
      x: x0 + i * (tw + gap) + tw / 2,
      y: y0,
      arc: i === 0 ? 240 : 130,
    })),
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.42);
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 60,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 24,
                font: `800 52px/1 ${FONT}`,
                color: "#8b95a7",
                letterSpacing: 4,
              }}
            >
              <Logo k="instagram" h={64} />
              VRSTE SADRŽAJA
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
                ...pop(t, a.five),
              }}
            >
              5
            </div>
            {T.map((x, i) => {
              const k = lit(t, a[x.t]);
              return (
                <div
                  key={x.k}
                  style={{
                    position: "absolute",
                    left: x0 + i * (tw + gap),
                    top: y0,
                    width: tw,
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
                  <Ico k={x.k} c={k > 0.5 ? TEAL : "#4a5a70"} />
                  <div style={{ font: `800 46px/1 ${FONT}`, opacity: 0.4 + 0.6 * k }}>{x.n}</div>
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

// ---------------------------------------------------------------- reels: phone, hearts = trust
export const ReelsTrust = ({ len, a }: SP) => {
  const P = { x: 720, y: 240, w: 400, h: 700 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 150 },
    { t: a.video, x: P.x + P.w / 2, y: P.y, arc: 240 },
    { t: a.trust, x: P.x + P.w / 2, y: P.y, arc: 130 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.45);
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: P.x,
                top: P.y,
                width: P.w,
                height: P.h,
                borderRadius: 50,
                ...card0(lit(t, a.video)),
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 24,
                  borderRadius: 30,
                  background: "linear-gradient(160deg,#e1306c,#1b2533)",
                }}
              />
              <svg
                width={400}
                height={700}
                viewBox="0 0 400 700"
                style={{ position: "absolute", inset: 0 }}
              >
                <polygon points="160,290 160,410 270,350" fill="#fff" opacity={0.9} />
              </svg>
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 70,
                textAlign: "center",
                font: `900 100px/1 ${FONT}`,
                ...pop(t, a.video - 0.2),
              }}
            >
              kratki <span style={{ color: TEAL }}>video</span>
            </div>
            {t > a.trust - 2.2 &&
              Array.from({ length: 14 }, (_, i) => {
                const t0 = a.trust - 2.2 + i * 0.18;
                if (t < t0) return null;
                const p = ((t - t0) * 0.35) % 1;
                const x = 1220 + rnd(i) * 420;
                return (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left: x,
                      top: 880 - p * 640,
                      font: `900 ${50 + rnd(i + 9) * 40}px/1 ${FONT}`,
                      color: "#ff5a7a",
                      opacity: Math.min(1, p * 4) * (1 - p) * 1.4,
                    }}
                  >
                    ♥
                  </div>
                );
              })}
            <div
              style={{
                position: "absolute",
                left: 1180,
                top: 440,
                font: `900 96px/1.1 ${FONT}`,
                color: TEAL,
                ...pop(t, a.trust),
              }}
            >
              najviše
              <br />
              poverenja
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- views: speedometer
export const Views = ({ len, a }: SP) => {
  const C = { x: 960, y: 620, r: 360 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 200 },
    { t: a.fast, x: C.x, y: C.y - C.r - 30, arc: 260 },
    { t: a.views, x: C.x, y: C.y - C.r - 30, arc: 140 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.45);
        const p = ease(interpolate(t, [a.fast, a.views + 0.4], [0, 1], clamp));
        const ang = -100 + 200 * p;
        const cnt = Math.round(1000000 * ease(interpolate(t, [a.views, len - 0.4], [0, 1], clamp)));
        const arc = (deg: number) => {
          const r = (deg - 90) * (Math.PI / 180);
          return [C.x + C.r * Math.cos(r), C.y + C.r * Math.sin(r)];
        };
        const [sx, sy] = arc(-100);
        const [ex, ey] = arc(100);
        const [px, py] = arc(ang);
        return (
          <>
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <path
                d={`M ${sx} ${sy} A ${C.r} ${C.r} 0 1 1 ${ex} ${ey}`}
                fill="none"
                stroke="#1a2230"
                strokeWidth={40}
                strokeLinecap="round"
              />
              <path
                d={`M ${sx} ${sy} A ${C.r} ${C.r} 0 ${ang + 100 > 180 ? 1 : 0} 1 ${px} ${py}`}
                fill="none"
                stroke={TEAL}
                strokeWidth={40}
                strokeLinecap="round"
                style={{ filter: "drop-shadow(0 0 18px rgba(32,211,194,.6))" }}
              />
              <line
                x1={C.x}
                y1={C.y}
                x2={C.x + (C.r - 60) * Math.sin((ang * Math.PI) / 180)}
                y2={C.y - (C.r - 60) * Math.cos((ang * Math.PI) / 180)}
                stroke="#fff"
                strokeWidth={14}
                strokeLinecap="round"
              />
              <circle cx={C.x} cy={C.y} r={28} fill="#fff" />
            </svg>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 70,
                textAlign: "center",
                font: `900 100px/1 ${FONT}`,
                ...pop(t, a.fast - 0.2),
              }}
            >
              najbrži način za <span style={{ color: TEAL }}>rast</span>
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 760,
                textAlign: "center",
                font: `900 150px/1 ${FONT}`,
                opacity: fadeIn(t, a.views - 0.2),
              }}
            >
              {fmt(cnt)}
              {cnt >= 1000000 ? "+" : ""}
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 930,
                textAlign: "center",
                font: `700 56px/1 ${FONT}`,
                color: "#9aa4b2",
                opacity: fadeIn(t, a.views),
              }}
            >
              multimilionski pregledi
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- viral overnight: 7.000 -> 20.000
export const Viral = ({ len, a }: SP) => {
  const L = { x: 200, y: 360, w: 600, h: 420 };
  const R = { x: 1120, y: 360, w: 600, h: 420 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 200 },
    { t: a.seven, x: L.x + L.w / 2, y: L.y, arc: 240 },
    { t: a.twenty, x: R.x + R.w / 2, y: R.y, arc: 330 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const night = ease(interpolate(t, [a.night, a.night + 0.8], [0, 1], clamp));
        const n =
          7000 + 13000 * ease(interpolate(t, [a.night + 0.2, a.twenty + 0.4], [0, 1], clamp));
        return (
          <>
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "#04051a",
                opacity: night * 0.75,
              }}
            />
            {night > 0 &&
              Array.from({ length: 30 }, (_, i) => (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: 40 + rnd(i) * 1840,
                    top: 30 + rnd(i + 40) * 300,
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    background: "#fff",
                    opacity: night * (0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))),
                  }}
                />
              ))}
            <div
              style={{
                position: "absolute",
                left: 880,
                top: 90,
                width: 150,
                height: 150,
                borderRadius: 75,
                background: "#f4efc9",
                boxShadow: "inset -34px -10px 0 0 #04051a",
                opacity: night,
                transform: `scale(${0.6 + 0.4 * night})`,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 880,
                textAlign: "center",
                font: `900 80px/1 ${FONT}`,
                ...pop(t, a.night),
              }}
            >
              preko <span style={{ color: TEAL }}>noći</span>
            </div>
            <div
              style={{
                position: "absolute",
                left: L.x,
                top: L.y,
                width: L.w,
                height: L.h,
                borderRadius: 30,
                ...card0(lit(t, a.seven)),
                textAlign: "center",
              }}
            >
              <div style={{ font: `900 150px/1 ${FONT}`, marginTop: 100 }}>7.000</div>
              <div style={{ font: `700 54px/1 ${FONT}`, color: "#9aa4b2", marginTop: 24 }}>
                pratilaca
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                left: 820,
                top: 520,
                width: 280,
                textAlign: "center",
                font: `900 150px/1 ${FONT}`,
                color: TEAL,
                opacity: fadeIn(t, a.night),
              }}
            >
              →
            </div>
            <div
              style={{
                position: "absolute",
                left: R.x,
                top: R.y,
                width: R.w,
                height: R.h,
                borderRadius: 30,
                ...card0(lit(t, a.night + 0.2)),
                textAlign: "center",
              }}
            >
              <div
                style={{
                  font: `900 150px/1 ${FONT}`,
                  marginTop: 100,
                  color: n > 19900 ? TEAL : "#fff",
                }}
              >
                {fmt(n)}
              </div>
              <div style={{ font: `700 54px/1 ${FONT}`, color: "#9aa4b2", marginTop: 24 }}>
                pratilaca
              </div>
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- carousel: swipe, music note, jumps into Reels
export const Carousel = ({ len, a }: SP) => {
  const C = { x: 560, y: 360, w: 360, h: 420 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 200 },
    { t: a.car, x: C.x + C.w / 2, y: C.y, arc: 240 },
    { t: a.music, x: C.x + C.w / 2, y: C.y, arc: 130 },
    { t: a.reels, x: 1450, y: 300, arc: 300 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.45);
        const sw = (t * 0.9) % 1;
        const slideX = (i: number) => C.x + (i - ease(sw)) * 120;
        const jump = ease(interpolate(t, [a.reels - 0.6, a.reels], [0, 1], clamp));
        return (
          <>
            {[2, 1, 0].map((i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: slideX(i) - (jump > 0 ? jump * (slideX(i) - 1300) : 0),
                  top: C.y - i * 14 - jump * 60,
                  width: C.w,
                  height: C.h,
                  borderRadius: 26,
                  ...card0(lit(t, a.car)),
                  background: `linear-gradient(150deg, hsl(${200 + i * 50} 70% 45%), #1b2533)`,
                  opacity: 1 - 0.18 * i,
                }}
              />
            ))}
            <div
              style={{
                position: "absolute",
                left: 560,
                top: 150,
                font: `900 100px/1 ${FONT}`,
                ...pop(t, a.car - 0.2),
              }}
            >
              karuseli
            </div>
            <div
              style={{
                position: "absolute",
                left: 120,
                top: 860,
                padding: "10px 30px",
                borderRadius: 40,
                border: "4px solid #4a5a70",
                color: "#9aa4b2",
                font: `800 50px/1.2 ${FONT}`,
                opacity: lit(t, a.hidden),
              }}
            >
              niko ih nije video
            </div>
            <div
              style={{
                position: "absolute",
                left: 1000,
                top: 380,
                font: `900 150px/1 ${FONT}`,
                color: "#ff5a7a",
                ...pop(t, a.music),
                transformOrigin: "50% 50%",
              }}
            >
              ♪
            </div>
            <div
              style={{
                position: "absolute",
                left: 1300,
                top: 300,
                width: 300,
                height: 540,
                borderRadius: 44,
                ...card0(lit(t, a.reels)),
                opacity: lit(t, a.music + 0.2) * 0.5 + 0.5 * lit(t, a.reels),
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 220,
                  textAlign: "center",
                  font: `900 70px/1 ${FONT}`,
                }}
              >
                Reels
              </div>
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- gate: 10-15K followers wall
export const Gate = ({ len, a }: SP) => {
  const wall = { x: 1150, y: 300, h: 500 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 200 },
    { t: a.gate, x: wall.x + 15, y: wall.y, arc: 260 },
    { t: a.stuck, x: wall.x + 15, y: wall.y, arc: 120 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.45);
        const run = ease(interpolate(t, [a.stuck - 1.4, a.stuck - 0.2], [0, 1], clamp));
        const back = interpolate(t, [a.stuck - 0.2, a.stuck + 0.5], [0, 1], clamp);
        const cx = 200 + run * 690 - back * 140 * (1 - Math.pow(1 - back, 2));
        const fill = ease(interpolate(t, [a.gate - 0.6, a.gate + 0.8], [0.08, 0.72], clamp));
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 120,
                top: 120,
                font: `900 90px/1 ${FONT}`,
                ...pop(t, a.no - 0.2),
              }}
            >
              ne preporučujem
            </div>
            <div
              style={{
                position: "absolute",
                left: 120,
                top: 880,
                width: 1000,
                height: 30,
                borderRadius: 15,
                background: "#1a2230",
              }}
            >
              <div
                style={{
                  width: `${fill * 100}%`,
                  height: "100%",
                  borderRadius: 15,
                  background: `linear-gradient(90deg,#0f9d8f,${TEAL})`,
                }}
              />
            </div>
            <div
              style={{
                position: "absolute",
                left: 120,
                top: 930,
                font: `700 52px/1 ${FONT}`,
                color: "#9aa4b2",
              }}
            >
              pratilaca
            </div>
            <div
              style={{
                position: "absolute",
                left: wall.x,
                top: wall.y,
                width: 30,
                height: wall.h,
                borderRadius: 15,
                background: lit(t, a.gate) > 0.5 ? RED : "#3a4a66",
                boxShadow: lit(t, a.gate) > 0.5 ? "0 0 30px rgba(255,77,90,.5)" : "none",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: wall.x + 70,
                top: wall.y + wall.h - 90,
                textAlign: "left",
                font: `900 100px/1 ${FONT}`,
                color: TEAL,
                ...pop(t, a.gate),
              }}
            >
              10-15K
            </div>
            <div
              style={{
                position: "absolute",
                left: 1260,
                top: 420,
                width: 400,
                font: `700 52px/1.3 ${FONT}`,
                color: "#9aa4b2",
                opacity: fadeIn(t, a.stuck + 0.2),
              }}
            >
              ljudi koji vas ne prate
            </div>
            <div
              style={{
                position: "absolute",
                left: cx,
                top: 440,
                width: 260,
                height: 300,
                borderRadius: 22,
                ...card0(1),
                background: "linear-gradient(150deg,#2f7bf6,#1b2533)",
                opacity: fadeIn(t, a.no),
              }}
            />
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- single post: lifestyle frames, no business use
export const Photo = ({ len, a }: SP) => {
  const frames = [0, 1, 2].map((i) => ({
    x: 170 + i * 330,
    y: 360,
    c: ["#ffb020", "#e1306c", "#2f7bf6"][i],
  }));
  const ft = (i: number) => a.life + i * 0.4 - 0.1;
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 200 },
    { t: a.biz, x: 1480, y: 360, arc: 260 },
    ...frames.map((f, i) => ({ t: ft(i), x: f.x + 145, y: f.y, arc: 160 })),
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.38);
        const sl = ease(interpolate(t, [a.none, a.none + 0.5], [0, 1], clamp));
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 170,
                top: 120,
                font: `900 100px/1 ${FONT}`,
                ...pop(t, a.single - 0.2),
              }}
            >
              single post
            </div>
            {frames.map((f, i) => (
              <svg
                key={i}
                width={290}
                height={340}
                viewBox="0 0 290 340"
                style={{
                  position: "absolute",
                  left: f.x,
                  top: f.y,
                  opacity: lit(t, ft(i) - 0.35),
                  transform: `rotate(${(i - 1) * 4}deg)`,
                }}
              >
                <rect x={4} y={4} width={282} height={332} rx={14} fill="#f4f6fa" />
                <rect x={22} y={22} width={246} height={246} rx={8} fill={f.c} opacity={0.85} />
                <circle cx={200} cy={80} r={22} fill="#fff" opacity={0.8} />
                <polygon
                  points="22,268 100,170 150,230 190,190 268,268"
                  fill="#fff"
                  opacity={0.6}
                />
              </svg>
            ))}
            <div
              style={{
                position: "absolute",
                left: 170,
                top: 800,
                font: `800 70px/1 ${FONT}`,
                color: TEAL,
                opacity: fadeIn(t, a.life),
              }}
            >
              lifestyle slike
            </div>
            <svg
              width={300}
              height={300}
              viewBox="0 0 120 120"
              style={{ position: "absolute", left: 1330, top: 380, opacity: lit(t, a.biz) }}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x={14} y={38} width={92} height={62} rx={10} stroke="#9aa4b2" strokeWidth={6} />
              <path d="M42 38 V26 H78 V38" stroke="#9aa4b2" strokeWidth={6} />
              <line x1={14} y1={64} x2={106} y2={64} stroke="#9aa4b2" strokeWidth={4} />
              <line
                x1={20}
                y1={104}
                x2={104}
                y2={26}
                stroke={RED}
                strokeWidth={9}
                strokeDasharray={120}
                strokeDashoffset={120 * (1 - sl)}
              />
            </svg>
            <div
              style={{
                position: "absolute",
                left: 1210,
                top: 720,
                width: 540,
                textAlign: "center",
                font: `800 56px/1.15 ${FONT}`,
                color: "#d6dbe3",
                opacity: fadeIn(t, a.biz),
              }}
            >
              nema primene u biznisu
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- story: bridge TOF -> MOF
export const Story = ({ len, a }: SP) => {
  const ring = { x: 960, y: 360, r: 180 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 150 },
    { t: a.story, x: ring.x, y: ring.y - ring.r, arc: 260 },
    { t: a.tof, x: 330, y: 380, arc: 200 },
    { t: a.mof, x: 1590, y: 380, arc: 330 },
    { t: a.web, x: 1590, y: 380, arc: 120 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const ar = ease(interpolate(t, [a.trans, a.trans + 1.2], [0, 1], clamp));
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: ring.x - ring.r,
                top: ring.y - ring.r,
                width: ring.r * 2,
                height: ring.r * 2,
                borderRadius: ring.r,
                background: "conic-gradient(from 20deg,#f9ce34,#ee2a7b,#6228d7,#f9ce34)",
                padding: 14,
                ...pop(t, a.story - 0.4),
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: ring.r,
                  background: "#0d1117",
                  font: `900 84px/${ring.r * 2 - 28}px ${FONT}`,
                  textAlign: "center",
                }}
              >
                story
              </div>
            </div>
            {[
              ["TOF", 150, a.tof],
              ["MOF", 1410, a.mof],
            ].map(([n, x, t0]) => {
              const k = lit(t, t0 as number);
              return (
                <div
                  key={n as string}
                  style={{
                    position: "absolute",
                    left: x as number,
                    top: 380,
                    width: 360,
                    height: 230,
                    borderRadius: 28,
                    ...card0(k),
                    font: `900 120px/230px ${FONT}`,
                    textAlign: "center",
                    color: k > 0.5 ? TEAL : "#4a5a70",
                  }}
                >
                  {n}
                </div>
              );
            })}
            <div
              style={{
                position: "absolute",
                left: 520,
                top: 760,
                width: 880,
                height: 16,
                borderRadius: 8,
                background: "#1a2230",
              }}
            >
              <div
                style={{
                  width: `${ar * 100}%`,
                  height: "100%",
                  borderRadius: 8,
                  background: TEAL,
                  boxShadow: "0 0 24px rgba(32,211,194,.7)",
                }}
              />
            </div>
            <div
              style={{
                position: "absolute",
                left: 1400,
                top: 740,
                font: `900 90px/1 ${FONT}`,
                color: TEAL,
                opacity: ar > 0.95 ? 1 : 0,
              }}
            >
              ›
            </div>
            <div
              style={{
                position: "absolute",
                left: 1370,
                top: 660,
                padding: "10px 36px",
                borderRadius: 40,
                background: TEAL,
                color: "#0d1117",
                font: `900 64px/1.2 ${FONT}`,
                ...pop(t, a.web),
              }}
            >
              webinar
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- forward people to a part of the audience
export const Forward = ({ len, a }: SP) => {
  const G = { x: 1180, y: 300, w: 600, h: 520 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 150 },
    { t: a.sk, x: 360, y: 330, arc: 250 },
    { t: a.two, x: 360, y: 620, arc: 180 },
    { t: a.fw, x: G.x + G.w / 2, y: G.y, arc: 300 },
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
                width: 400,
                height: 210,
                borderRadius: 26,
                ...card0(lit(t, a.sk)),
                overflow: "hidden",
                ...pop(t, a.sk - 0.4),
              }}
            >
              <Img
                src={staticFile("media/skool_banner.png")}
                style={{ width: 400, height: 210, objectFit: "cover" }}
              />
            </div>
            <div
              style={{
                position: "absolute",
                left: 160,
                top: 620,
                width: 400,
                height: 210,
                borderRadius: 26,
                ...card0(lit(t, a.two)),
                font: `900 80px/210px ${FONT}`,
                textAlign: "center",
                ...pop(t, a.two - 0.3),
              }}
            >
              webinar
            </div>
            <div
              style={{
                position: "absolute",
                left: G.x,
                top: G.y,
                width: G.w,
                height: G.h,
                borderRadius: 30,
                ...card0(lit(t, a.fw)),
                ...pop(t, a.fw - 0.5),
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 28,
                  textAlign: "center",
                  font: `800 50px/1.1 ${FONT}`,
                  color: "#9aa4b2",
                  opacity: fadeIn(t, a.part),
                }}
              >
                određeni deo publike
              </div>
            </div>
            {t > a.fw &&
              Array.from({ length: 28 }, (_, i) => {
                const p = ((((t - a.fw) * 0.5 + i / 28) % 1) + 1) % 1;
                const sy = i % 2 ? 725 : 435;
                const x = 560 + p * (G.x + 120 + rnd(i) * (G.w - 240) - 560);
                const y = sy + p * (G.y + 120 + rnd(i + 5) * 280 - sy) - Math.sin(p * Math.PI) * 60;
                return (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left: x,
                      top: y,
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      background: "#25f4ee",
                      boxShadow: "0 0 12px rgba(37,244,238,.7)",
                      opacity: Math.min(1, (t - a.fw) * 2),
                    }}
                  />
                );
              })}
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- live: wait for 20.000
export const Wait20 = ({ len, a }: SP) => {
  const x0 = 210;
  const W = 1500;
  const end = len - 1.2;
  const pts: HopPt[] = [
    { t: 0, x: x0 - 200, y: 700 },
    { t: a.live, x: x0 + 20, y: 690, arc: 220 },
  ];
  for (let g = 1; g <= 5; g++)
    pts.push({
      t: a.wait + ((g - 1) * (end - a.wait)) / 5,
      x: x0 + (W * g) / 5 - W / 10,
      y: 690,
      arc: 130,
    });
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.42);
        const prog = ease(interpolate(t, [a.wait, end], [0, 1], clamp));
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 80,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 24,
                font: `900 110px/1 ${FONT}`,
                opacity: fadeIn(t, a.live - 0.5),
              }}
            >
              <span
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 25,
                  background: RED,
                  boxShadow: `0 0 ${20 + 14 * Math.sin(t * 6)}px ${RED}`,
                }}
              />
              live
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 260,
                textAlign: "center",
                font: `900 230px/1 ${FONT}`,
                color: TEAL,
              }}
            >
              {fmt(20000 * prog)}
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 510,
                textAlign: "center",
                font: `800 70px/1 ${FONT}`,
                color: "#9aa4b2",
              }}
            >
              pratilaca
            </div>
            <div
              style={{
                position: "absolute",
                left: x0,
                top: 700,
                width: W,
                height: 40,
                borderRadius: 20,
                background: "#1a2230",
              }}
            >
              <div
                style={{
                  width: `${prog * 100}%`,
                  height: "100%",
                  borderRadius: 20,
                  background: `linear-gradient(90deg,#0f9d8f,${TEAL})`,
                  boxShadow: "0 0 24px rgba(32,211,194,.6)",
                }}
              />
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 800,
                textAlign: "center",
                font: `900 90px/1 ${FONT}`,
                color: RED,
                ...pop(t, a.nopoint),
              }}
            >
              nema smisla pre toga
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 930,
                textAlign: "center",
                font: `800 62px/1 ${FONT}`,
                color: "#d6dbe3",
                ...pop(t, a.notreq),
              }}
            >
              nije obavezno
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- live room: real-time chat
export const LiveRoom = ({ len, a }: SP) => {
  const W = { x: 560, y: 220, w: 800, h: 620 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 100 },
    { t: a.close, x: W.x + W.w / 2, y: W.y, arc: 260 },
    { t: a.help, x: W.x + W.w / 2, y: W.y, arc: 120 },
    { t: a.live, x: W.x + W.w / 2, y: W.y, arc: 150 },
  ];
  const msgs = ["Pozdrav!", "Imam pitanje", "Hvala ti!", "Odlično", "Može još?"];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.45);
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: W.x,
                top: W.y,
                width: W.w,
                height: W.h,
                borderRadius: 36,
                ...card0(lit(t, a.close)),
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 28,
                  top: 24,
                  padding: "6px 26px",
                  borderRadius: 14,
                  background: RED,
                  font: `900 44px/1.2 ${FONT}`,
                  boxShadow: `0 0 ${14 + 12 * Math.sin(t * 6)}px ${RED}`,
                }}
              >
                LIVE
              </div>
              <svg
                width={300}
                height={300}
                viewBox="0 0 120 120"
                style={{ position: "absolute", left: 250, top: 100 }}
                fill="none"
                stroke="#4a5a70"
                strokeWidth={5}
                strokeLinecap="round"
              >
                <circle cx={60} cy={40} r={22} />
                <path d="M16 108 C16 78 104 78 104 108" />
              </svg>
            </div>
            {msgs.map((s, i) => {
              const t0 = a.close + 0.8 + (i * (len - 2.6 - a.close)) / msgs.length;
              if (t < t0) return null;
              const y = 760 - i * 95 - Math.max(0, (t - t0) * 6);
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: i % 2 ? 1420 : 120,
                    top: y,
                    padding: "12px 34px",
                    borderRadius: 40,
                    background: i % 2 ? "#1f2a38" : TEAL,
                    color: i % 2 ? "#fff" : "#0d1117",
                    font: `800 48px/1.2 ${FONT}`,
                    ...pop(t, t0),
                  }}
                >
                  {s}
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
                font: `900 76px/1 ${FONT}`,
                color: TEAL,
                ...pop(t, a.help),
              }}
            >
              u realnom vremenu
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};
