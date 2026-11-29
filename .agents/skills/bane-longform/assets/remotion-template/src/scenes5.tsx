import React from "react";
import { Img, interpolate, staticFile } from "remotion";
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
const _rnd = (i: number) => (((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1) + 1) % 1;
const RED = "#ff4d5a";
const GREEN = "#3ddc84";

const Person = ({ c, s = 150 }: { c: string; s?: number }) => (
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
const Prohibit = ({ x, y, r, p }: { x: number; y: number; r: number; p: number }) => (
  <svg
    width={r * 2 + 40}
    height={r * 2 + 40}
    viewBox="0 0 200 200"
    style={{ position: "absolute", left: x - r - 20, top: y - r - 20 }}
    fill="none"
    strokeLinecap="round"
  >
    <circle
      cx={100}
      cy={100}
      r={86}
      stroke={RED}
      strokeOpacity={p > 0 ? 1 : 0}
      strokeWidth={14}
      strokeDasharray={540}
      strokeDashoffset={540 * (1 - p)}
      transform="rotate(-90 100 100)"
    />
    <line
      x1={40}
      y1={160}
      x2={160}
      y2={40}
      stroke={RED}
      strokeOpacity={p > 0.5 ? 1 : 0}
      strokeWidth={14}
      strokeDasharray={170}
      strokeDashoffset={170 * (1 - Math.max(0, (p - 0.5) * 2))}
    />
  </svg>
);

// ---------------------------------------------------------------- three main things: hook, body, CTA
export const Three = ({ len, a }: SP) => {
  const T = [
    { n: "1", w: "HOOK", s: "" },
    { n: "2", w: "BODY", s: "" },
    { n: "3", w: "CTA", s: "opcionalno" },
  ];
  const xs = [120, 700, 1280];
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 250 },
    { t: a.hook, x: xs[0] + 260, y: 380, arc: 260 },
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
                left: 0,
                right: 0,
                top: 80,
                textAlign: "center",
                font: `900 100px/1 ${FONT}`,
                ...pop(t, a.three - 0.3),
              }}
            >
              <span style={{ color: TEAL }}>tri</span> glavne stvari
            </div>
            {T.map((x, i) => {
              const k = i === 0 ? lit(t, a.hook) : 0;
              return (
                <div
                  key={x.w}
                  style={{
                    position: "absolute",
                    left: xs[i],
                    top: 380,
                    width: 520,
                    height: 440,
                    borderRadius: 30,
                    ...card0(k),
                    textAlign: "center",
                    ...pop(t, a.three + i * 0.3),
                  }}
                >
                  <div
                    style={{
                      font: `900 130px/1 ${FONT}`,
                      color: k > 0.5 ? TEAL : "#3a4a66",
                      marginTop: 50,
                    }}
                  >
                    {x.n}
                  </div>
                  <div style={{ font: `900 110px/1 ${FONT}`, marginTop: 30 }}>{x.w}</div>
                  <div style={{ font: `700 52px/1 ${FONT}`, color: "#9aa4b2", marginTop: 20 }}>
                    {x.s}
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

// ---------------------------------------------------------------- hook: 3-second ring + three hook types
export const Hook = ({ len, a }: SP) => {
  const R = { x: 480, y: 560, r: 210 };
  const chips = [
    { k: "viz", n: "vizualni", g: "👁" },
    { k: "txt", n: "tekstualni", g: "T" },
    { k: "spk", n: "govorni", g: "💬" },
  ];
  const cy = (i: number) => 330 + i * 200;
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 250 },
    { t: a.sec, x: R.x, y: R.y - R.r - 14, arc: 260 },
    ...chips.map((c, i) => ({ t: a[c.k], x: 1380, y: cy(i), arc: i === 0 ? 300 : 150 })),
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.45);
        const p = interpolate(t, [a.sec - 2.4, a.sec], [0, 1], clamp);
        const C = 2 * Math.PI * R.r;
        return (
          <>
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <circle cx={R.x} cy={R.y} r={R.r} fill="none" stroke="#1a2230" strokeWidth={34} />
              <circle
                cx={R.x}
                cy={R.y}
                r={R.r}
                fill="none"
                stroke={TEAL}
                strokeWidth={34}
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - p)}
                transform={`rotate(-90 ${R.x} ${R.y})`}
                style={{ filter: "drop-shadow(0 0 16px rgba(32,211,194,.6))" }}
              />
            </svg>
            <div
              style={{
                position: "absolute",
                left: R.x - 220,
                top: R.y - 100,
                width: 440,
                textAlign: "center",
                font: `900 180px/1 ${FONT}`,
              }}
            >
              {(3 * p).toFixed(1)}
            </div>
            <div
              style={{
                position: "absolute",
                left: R.x - 220,
                top: R.y + 90,
                width: 440,
                textAlign: "center",
                font: `800 60px/1 ${FONT}`,
                color: "#9aa4b2",
              }}
            >
              sekunde
            </div>
            <div
              style={{
                position: "absolute",
                left: 120,
                top: 80,
                font: `900 100px/1 ${FONT}`,
                color: TEAL,
                ...pop(t, a.sec - 2.4),
              }}
            >
              HOOK
            </div>
            {chips.map((c, i) => {
              const k = lit(t, a[c.k]);
              return (
                <div
                  key={c.k}
                  style={{
                    position: "absolute",
                    left: 1000,
                    top: cy(i),
                    width: 760,
                    height: 150,
                    borderRadius: 75,
                    ...card0(k),
                    font: `800 70px/150px ${FONT}`,
                    color: k > 0.5 ? "#fff" : "#4a5a70",
                    paddingLeft: 60,
                  }}
                >
                  <span style={{ marginRight: 30, color: TEAL }}>{c.g}</span>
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

// ---------------------------------------------------------------- stop the scroll, stay longer
export const Scroll = ({ len, a }: SP) => {
  const P = { x: 560, y: 220, w: 380, h: 700 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 150 },
    { t: a.stop - 0.2, x: P.x + P.w / 2, y: P.y, arc: 260 },
    { t: a.stay, x: 1330, y: 400, arc: 280 },
  ];
  const dur = 1.1;
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.45);
        const t0 = a.stop;
        const s =
          t < t0
            ? 900 * t
            : 900 * t0 +
              900 *
                dur *
                (interpolate(t, [t0, t0 + dur], [0, 1], clamp) -
                  Math.pow(interpolate(t, [t0, t0 + dur], [0, 1], clamp), 2) / 2);
        const off = s % 520;
        const stopped = t > t0 + dur;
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
                ...card0(stopped ? 1 : 0),
                overflow: "hidden",
              }}
            >
              {[0, 1, 2].map((r) => (
                <div
                  key={r}
                  style={{
                    position: "absolute",
                    left: 22,
                    top: 26 + r * 520 - off,
                    width: 336,
                    height: 500,
                    borderRadius: 26,
                    background: `linear-gradient(160deg, hsl(${(r * 70 + Math.floor(s / 520) * 70) % 360} 65% 45%), #1b2533)`,
                  }}
                />
              ))}
            </div>
            <div
              style={{
                position: "absolute",
                left: 80,
                top: 330,
                padding: "10px 34px",
                borderRadius: 20,
                background: RED,
                font: `900 90px/1.2 ${FONT}`,
                ...pop(t, a.stop + dur - 0.2),
              }}
            >
              STOP
            </div>
            <div
              style={{
                position: "absolute",
                left: 1030,
                top: 120,
                font: `900 90px/1 ${FONT}`,
                ...pop(t, a.stop - 0.6),
              }}
            >
              scroll
            </div>
            <div
              style={{
                position: "absolute",
                left: 1030,
                top: 460,
                font: `700 52px/1 ${FONT}`,
                color: "#9aa4b2",
              }}
            >
              drugi video
            </div>
            <div
              style={{
                position: "absolute",
                left: 1030,
                top: 530,
                width: 700,
                height: 44,
                borderRadius: 22,
                background: "#1a2230",
              }}
            >
              <div
                style={{
                  width: `${18 * lit(t, a.stay)}%`,
                  height: "100%",
                  borderRadius: 22,
                  background: "#6b778a",
                }}
              />
            </div>
            <div
              style={{
                position: "absolute",
                left: 1030,
                top: 640,
                font: `700 52px/1 ${FONT}`,
                color: TEAL,
              }}
            >
              tvoj video
            </div>
            <div
              style={{
                position: "absolute",
                left: 1030,
                top: 710,
                width: 700,
                height: 44,
                borderRadius: 22,
                background: "#1a2230",
              }}
            >
              <div
                style={{
                  width: `${88 * ease(interpolate(t, [a.stay, a.long], [0, 1], clamp))}%`,
                  height: "100%",
                  borderRadius: 22,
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

// ---------------------------------------------------------------- body: your best value flows to the viewer
export const Body = ({ len, a }: SP) => {
  const B = { x: 640, y: 300, w: 760, h: 520 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 150 },
    { t: a.body, x: B.x + B.w / 2, y: B.y, arc: 260 },
    { t: a.sauce, x: B.x + 220, y: B.y, arc: 120 },
    { t: a.best, x: B.x + 540, y: B.y, arc: 120 },
    { t: a.know, x: B.x + B.w / 2, y: B.y, arc: 150 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.45);
        const wait = t > a.wait;
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: B.x,
                top: B.y,
                width: B.w,
                height: B.h,
                borderRadius: 34,
                ...card0(lit(t, a.body)),
                ...pop(t, a.body - 0.4),
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 40,
                  textAlign: "center",
                  font: `900 120px/1 ${FONT}`,
                }}
              >
                BODY
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 50,
                  top: 230,
                  padding: "10px 34px",
                  borderRadius: 40,
                  background: TEAL,
                  color: "#0d1117",
                  font: `900 56px/1.2 ${FONT}`,
                  ...pop(t, a.sauce),
                }}
              >
                vaš sos
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 50,
                  top: 340,
                  padding: "10px 34px",
                  borderRadius: 40,
                  background: "#ffd24d",
                  color: "#0d1117",
                  font: `900 56px/1.2 ${FONT}`,
                  ...pop(t, a.best),
                }}
              >
                najbolja vrednost
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                left: 130,
                top: 480,
                opacity: 0.4 + 0.6 * lit(t, a.body),
              }}
            >
              <Person c={wait ? TEAL : "#4a5a70"} s={260} />
            </div>
            {wait && (
              <div
                style={{
                  position: "absolute",
                  left: 160,
                  top: 400,
                  font: `900 80px/1 ${FONT}`,
                  color: TEAL,
                }}
              >
                {".".repeat(1 + (Math.floor(t * 3) % 3))}
              </div>
            )}
            {t > a.know &&
              [0, 1, 2].map((i) => {
                const p = ((((t - a.know) * 0.6 + i / 3) % 1) + 1) % 1;
                return (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left: 1000 - p * 700,
                      top: 560 + Math.sin(p * Math.PI) * -90 + i * 30,
                      padding: "6px 26px",
                      borderRadius: 30,
                      background: "#25f4ee",
                      color: "#0d1117",
                      font: `800 44px/1.2 ${FONT}`,
                      opacity: Math.min(1, p * 5) * (1 - Math.max(0, p - 0.85) * 6),
                    }}
                  >
                    znanje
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

// ---------------------------------------------------------------- CTA: comment keyword, link in bio, follow
export const Cta = ({ len, a }: SP) => {
  const C = { x: 380, y: 260, w: 1160, h: 300 };
  const word = "Claude";
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 150 },
    { t: a.cta, x: C.x + 200, y: C.y, arc: 250 },
    { t: a.link, x: 600, y: 700, arc: 260 },
    { t: a.follow, x: 1340, y: 700, arc: 260 },
  ];
  const ck = [
    { t: 0, v: [1900, 1150] },
    { t: a.claude + 1.2, v: [C.x + C.w - 170, C.y + C.h - 70] },
    { t: a.claude + 1.6, v: [C.x + C.w - 170, C.y + C.h - 70] },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const n = Math.max(0, Math.min(word.length, Math.floor((t - a.claude) / 0.12)));
        const [cx, cy] = track(ck, t);
        const sent = t > a.claude + 1.6;
        const push = interpolate(Math.abs(t - (a.claude + 1.6)), [0, 0.12], [1, 0], clamp);
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: C.x,
                top: C.y,
                width: C.w,
                height: C.h,
                borderRadius: 30,
                ...card0(lit(t, a.cta)),
                ...pop(t, a.cta - 0.4),
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 40,
                  top: 28,
                  font: `700 46px/1 ${FONT}`,
                  color: "#9aa4b2",
                }}
              >
                komentar
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 40,
                  top: 100,
                  font: `900 100px/1.1 ${FONT}`,
                  color: TEAL,
                }}
              >
                {word.slice(0, n)}
                {t > a.claude - 0.2 && !sent ? "|" : ""}
              </div>
              <div
                style={{
                  position: "absolute",
                  right: 40,
                  bottom: 36,
                  padding: "10px 40px",
                  borderRadius: 40,
                  background: sent ? GREEN : TEAL,
                  color: "#0d1117",
                  font: `900 52px/1.2 ${FONT}`,
                  transform: `scale(${1 - 0.06 * push})`,
                }}
              >
                {sent ? "Poslato ✓" : "Pošalji"}
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                left: 360,
                top: 700,
                width: 560,
                height: 150,
                borderRadius: 75,
                ...card0(lit(t, a.link)),
                font: `800 54px/150px ${FONT}`,
                textAlign: "center",
              }}
            >
              🔗 link u opisu
            </div>
            <div
              style={{
                position: "absolute",
                left: 1060,
                top: 700,
                width: 560,
                height: 150,
                borderRadius: 75,
                ...card0(lit(t, a.follow)),
                font: `800 54px/150px ${FONT}`,
                textAlign: "center",
                background: lit(t, a.follow) > 0.5 ? TEAL : "#0d1117",
                color: lit(t, a.follow) > 0.5 ? "#0d1117" : "#fff",
              }}
            >
              + Zaprati
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 920,
                textAlign: "center",
                font: `900 70px/1 ${FONT}`,
                color: "#9aa4b2",
                ...pop(t, a.cta),
              }}
            >
              opcioni deo
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
            <Cursor x={cx} y={cy} push={push} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- skeptic: commands feel pushy
export const Skeptic = ({ len, a }: SP) => {
  const items = [
    { k: "fo", n: "zaprati me", g: "+" },
    { k: "li", n: "lajkuj", g: "♥" },
    { k: "sh", n: "podeli", g: "↗" },
    { k: "sv", n: "sačuvaj", g: "▮" },
  ];
  const xs = [147, 562, 977, 1392];
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 250 },
    ...items.map((it, i) => ({ t: a[it.k], x: xs[i] + 190, y: 460, arc: i === 0 ? 260 : 120 })),
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.38);
        const d = ease(interpolate(t, [a.no, a.no + 0.6], [0, 1], clamp));
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 90,
                textAlign: "center",
                font: `900 100px/1 ${FONT}`,
                ...pop(t, a.skept - 0.2),
              }}
            >
              ljudi su <span style={{ color: TEAL }}>skeptični</span>
            </div>
            {items.map((it, i) => {
              const k = lit(t, a[it.k]);
              return (
                <div
                  key={it.k}
                  style={{
                    position: "absolute",
                    left: xs[i],
                    top: 460,
                    width: 380,
                    height: 260,
                    borderRadius: 30,
                    ...card0(k),
                    textAlign: "center",
                    opacity: 0.4 + 0.6 * k,
                  }}
                >
                  <div
                    style={{
                      font: `900 100px/1 ${FONT}`,
                      color: k > 0.5 ? TEAL : "#4a5a70",
                      marginTop: 40,
                    }}
                  >
                    {it.g}
                  </div>
                  <div style={{ font: `800 56px/1 ${FONT}`, marginTop: 24 }}>{it.n}</div>
                </div>
              );
            })}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 800,
                textAlign: "center",
                font: `900 90px/1 ${FONT}`,
                color: RED,
                ...pop(t, a.order),
              }}
            >
              naređivanje
            </div>
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <line
                x1={147}
                y1={800}
                x2={1772}
                y2={800}
                stroke={RED}
                strokeWidth={14}
                strokeLinecap="round"
                strokeDasharray={1625}
                strokeDashoffset={1625 * (1 - d)}
                opacity={d > 0 ? 1 : 0}
                transform="translate(0 -310)"
              />
            </svg>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- help, don't sell
export const Help = ({ len, a }: SP) => {
  const L = { x: 170, y: 340, w: 640, h: 440 };
  const R = { x: 1110, y: 340, w: 640, h: 440 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 200 },
    { t: a.adv, x: L.x + 320, y: L.y, arc: 260 },
    { t: a.direct, x: L.x + 320, y: L.y, arc: 120 },
    { t: a.sell, x: R.x + 320, y: R.y, arc: 330 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const d = ease(interpolate(t, [a.sell, a.sell + 0.6], [0, 1], clamp));
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: L.x,
                top: L.y,
                width: L.w,
                height: L.h,
                borderRadius: 30,
                ...card0(lit(t, a.adv)),
                textAlign: "center",
                ...pop(t, a.adv - 0.5),
              }}
            >
              <div style={{ font: `900 150px/1 ${FONT}`, color: GREEN, marginTop: 60 }}>✓</div>
              <div style={{ font: `900 100px/1 ${FONT}`, marginTop: 20 }}>savet</div>
            </div>
            <div
              style={{
                position: "absolute",
                left: R.x,
                top: R.y,
                width: R.w,
                height: R.h,
                borderRadius: 30,
                ...card0(0),
                textAlign: "center",
                ...pop(t, a.sell - 0.5),
              }}
            >
              <div style={{ font: `900 150px/1 ${FONT}`, color: "#6b778a", marginTop: 60 }}>$</div>
              <div style={{ font: `900 100px/1 ${FONT}`, marginTop: 20, color: "#6b778a" }}>
                prodaja
              </div>
            </div>
            <Prohibit x={R.x + R.w / 2} y={R.y + R.h / 2} r={210} p={d} />
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 880,
                textAlign: "center",
                font: `800 64px/1 ${FONT}`,
                color: "#d6dbe3",
                opacity: fadeIn(t, a.direct),
              }}
            >
              dobra namera, ne prodaja
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- selfish part crossed out
export const Selfish = ({ len, a }: SP) => {
  const C = { x: 960, y: 560, r: 230 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 200 },
    { t: a.self, x: C.x, y: C.y - C.r, arc: 320 },
    { t: a.avoid, x: C.x, y: C.y - C.r, arc: 140 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const d = ease(interpolate(t, [a.avoid, a.avoid + 0.6], [0, 1], clamp));
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: C.x - C.r,
                top: C.y - C.r,
                width: C.r * 2,
                height: C.r * 2,
                borderRadius: C.r,
                ...card0(lit(t, a.self)),
                font: `900 190px/${C.r * 2}px ${FONT}`,
                textAlign: "center",
                ...pop(t, a.self - 0.4),
              }}
            >
              JA
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 120,
                textAlign: "center",
                font: `900 90px/1 ${FONT}`,
                opacity: fadeIn(t, a.self),
              }}
            >
              <span style={{ color: RED }}>sebičan</span> deo
            </div>
            <Prohibit x={C.x} y={C.y} r={C.r + 40} p={d} />
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 930,
                textAlign: "center",
                font: `900 80px/1 ${FONT}`,
                color: "#d6dbe3",
                ...pop(t, a.avoid),
              }}
            >
              izbegavamo
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- a year of helping
export const Year = ({ len, a }: SP) => {
  const mo = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "avg", "sep", "okt", "nov", "dec"];
  const pos = (i: number) => ({ x: 170 + (i % 6) * 280, y: 420 + Math.floor(i / 6) * 190 });
  const dt = (a.help - a.year) / 12;
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 300 },
    ...Array.from({ length: 6 }, (_, i) => ({
      t: a.year + i * dt * 2,
      x: pos(i).x + 110,
      y: pos(i).y,
      arc: 140,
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
                left: 0,
                right: 0,
                top: 90,
                textAlign: "center",
                font: `900 120px/1 ${FONT}`,
                ...pop(t, a.year - 0.3),
              }}
            >
              bar <span style={{ color: TEAL }}>godinu dana</span>
            </div>
            {mo.map((n, i) => {
              const k = lit(t, a.year + i * dt);
              const p = pos(i);
              return (
                <div
                  key={n}
                  style={{
                    position: "absolute",
                    left: p.x,
                    top: p.y,
                    width: 220,
                    height: 150,
                    borderRadius: 24,
                    ...card0(k),
                    font: `800 60px/150px ${FONT}`,
                    textAlign: "center",
                    color: k > 0.5 ? "#fff" : "#3a4a66",
                    opacity: 0.5 + 0.5 * k,
                  }}
                >
                  {n}
                </div>
              );
            })}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 860,
                textAlign: "center",
                font: `900 80px/1 ${FONT}`,
                color: TEAL,
                opacity: fadeIn(t, a.help),
              }}
            >
              samo pomažemo
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 960,
                textAlign: "center",
                font: `800 56px/1 ${FONT}`,
                color: RED,
                ...pop(t, a.nothing),
              }}
            >
              ništa ne očekujemo
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- community (Skool page) + what is inside
export const Community = ({ len, a }: SP) => {
  const IMG = { x: 180, y: 130, w: 1560 };
  const cardP = { cx: 180 + 1635 * 0.78, top: 130 + 225 * 0.78, cy: 130 + 630 * 0.78 };
  const chips = [
    { k: "mat", n: "materijali" },
    { k: "evt", n: "dešavanja" },
    { k: "nw", n: "uvek nešto novo" },
  ];
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 100 },
    { t: a.comm, x: 960, y: IMG.y, arc: 240 },
    { t: a.skool, x: cardP.cx, y: cardP.top, arc: 260 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const z = 1 + 0.3 * ease(interpolate(t, [a.skool - 0.4, a.skool + 0.6], [0, 1], clamp));
        return (
          <>
            <div
              style={{
                position: "absolute",
                inset: 0,
                transformOrigin: `${cardP.cx}px ${cardP.cy}px`,
                transform: `translate(${((1180 - cardP.cx) * (z - 1)) / 0.3}px, ${((640 - cardP.cy) * (z - 1)) / 0.3}px) scale(${z})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: IMG.x,
                  top: IMG.y,
                  width: IMG.w,
                  height: 811,
                  borderRadius: 18,
                  overflow: "hidden",
                  ...card0(lit(t, a.comm)),
                  ...pop(t, a.comm - 0.4),
                }}
              >
                <Img
                  src={staticFile("media/skool_page.png")}
                  style={{ width: IMG.w, height: 811 }}
                />
              </div>
              <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
            </div>
            {chips.map((c, i) => (
              <div
                key={c.k}
                style={{
                  position: "absolute",
                  left: 50,
                  top: 640 + i * 110,
                  padding: "10px 32px",
                  borderRadius: 40,
                  background: "rgba(11,13,36,.94)",
                  boxShadow: `0 0 0 4px ${TEAL}`,
                  font: `900 56px/1.2 ${FONT}`,
                  ...pop(t, a[c.k]),
                }}
              >
                {c.n}
              </div>
            ))}
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- free first, packages later
export const Free = ({ len, a }: SP) => {
  const pk = [0, 1, 2].map((i) => ({ x: 780 + i * 330, y: 400 }));
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 200 },
    { t: a.free, x: 380, y: 400, arc: 260 },
    ...pk.map((p, i) => ({ t: a.later + 0.8 + i * 0.7, x: p.x + 140, y: p.y, arc: 160 })),
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.42);
        const free = t < a.later + 0.4;
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 110,
                top: 400,
                width: 540,
                height: 360,
                borderRadius: 34,
                ...card0(free ? lit(t, a.free) : 0),
                textAlign: "center",
                opacity: free ? 1 : 0.45,
              }}
            >
              <div
                style={{
                  font: `900 76px/1 ${FONT}`,
                  color: free ? GREEN : "#4a5a70",
                  marginTop: 100,
                }}
              >
                BESPLATNO
              </div>
              <div style={{ font: `700 54px/1 ${FONT}`, color: "#9aa4b2", marginTop: 26 }}>
                na početku
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                left: 100,
                top: 100,
                font: `900 100px/1 ${FONT}`,
                ...pop(t, a.free - 0.3),
              }}
            >
              zajednica
            </div>
            {pk.map((p, i) => {
              const t0 = a.later + 0.8 + i * 0.7;
              const k = lit(t, t0);
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: p.x,
                    top: p.y,
                    width: 280,
                    height: 360,
                    borderRadius: 28,
                    ...card0(k),
                    textAlign: "center",
                    ...pop(t, t0 - 0.5),
                  }}
                >
                  <div style={{ font: `900 90px/1 ${FONT}`, color: TEAL, marginTop: 70 }}>
                    {i + 1}
                  </div>
                  <div style={{ font: `800 58px/1 ${FONT}`, marginTop: 30 }}>paket</div>
                </div>
              );
            })}
            <div
              style={{
                position: "absolute",
                left: 780,
                top: 220,
                font: `800 66px/1 ${FONT}`,
                color: "#d6dbe3",
                opacity: fadeIn(t, a.later),
              }}
            >
              kasnije paketi
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- authority: your examples build a shield
export const Authority = ({ len, a }: SP) => {
  const srcs = [
    { n: "moj primer", t0: a.ex, y: 330 },
    { n: "klijenti", t0: a.cl, y: 560 },
    { n: "poznanik", t0: a.kn, y: 790 },
  ];
  const sh = (t: number) => 1 + 0.12 * srcs.filter((s) => t > s.t0 + 0.9).length;
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 200 },
    { t: a.auth, x: 1280, y: 330, arc: 260 },
    ...srcs.map((s) => ({ t: s.t0 + 0.9, x: 1280, y: 330 - 38 * (srcs.indexOf(s) + 1), arc: 120 })),
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.4);
        const s = sh(t);
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 960,
                top: 100,
                width: 800,
                textAlign: "center",
                font: `900 110px/1 ${FONT}`,
                color: TEAL,
                ...pop(t, a.auth - 0.3),
              }}
            >
              autoritet
            </div>
            <svg
              width={420}
              height={480}
              viewBox="0 0 120 140"
              style={{
                position: "absolute",
                left: 1070,
                top: 330,
                transformOrigin: "50% 0%",
                transform: `scale(${s})`,
              }}
              fill="none"
            >
              <path
                d="M60 8 L108 26 V70 C108 102 86 124 60 134 C34 124 12 102 12 70 V26 Z"
                fill="#0d1117"
                stroke={TEAL}
                strokeWidth={5}
                strokeLinejoin="round"
              />
              <polyline
                points="38,70 54,86 84,50"
                stroke={TEAL}
                strokeWidth={8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {srcs.map((sc) => {
              const p = ease(interpolate(t, [sc.t0, sc.t0 + 0.9], [0, 1], clamp));
              const x = 140 + (1120 - 140 - 270) * p;
              const y = sc.y + (480 - sc.y) * p;
              return (
                <div
                  key={sc.n}
                  style={{
                    position: "absolute",
                    left: x,
                    top: y,
                    padding: "10px 34px",
                    borderRadius: 40,
                    background: "#25f4ee",
                    color: "#0d1117",
                    font: `900 54px/1.2 ${FONT}`,
                    opacity: t < sc.t0 - 0.3 ? 0 : 1 - Math.max(0, p - 0.9) * 10,
                  }}
                >
                  {sc.n}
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

// ---------------------------------------------------------------- convert: free courses, challenge, talk
export const Convert = ({ len, a }: SP) => {
  const xs = [125, 700, 1275];
  const items = [
    { k: "co", n: "besplatni kursevi", g: "▤" },
    { k: "ch", n: "izazov", g: "⚑" },
    { k: "ta", n: "razgovor sa ljudima", g: "💬" },
  ];
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 250 },
    ...items.map((it, i) => ({ t: a[it.k], x: xs[i] + 260, y: 330, arc: i === 0 ? 260 : 170 })),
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
                left: 0,
                right: 0,
                top: 90,
                textAlign: "center",
                font: `900 100px/1 ${FONT}`,
                ...pop(t, a.co - 0.4),
              }}
            >
              pretvori u <span style={{ color: TEAL }}>vrednost</span>
            </div>
            {items.map((it, i) => {
              const k = lit(t, a[it.k]);
              return (
                <div
                  key={it.k}
                  style={{
                    position: "absolute",
                    left: xs[i],
                    top: 330,
                    width: 520,
                    height: 440,
                    borderRadius: 30,
                    ...card0(k),
                    textAlign: "center",
                    opacity: 0.45 + 0.55 * k,
                  }}
                >
                  <div
                    style={{
                      font: `900 150px/1 ${FONT}`,
                      color: k > 0.5 ? TEAL : "#4a5a70",
                      marginTop: 60,
                    }}
                  >
                    {it.g}
                  </div>
                  <div style={{ font: `800 58px/1.15 ${FONT}`, marginTop: 40, padding: "0 30px" }}>
                    {it.n}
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
