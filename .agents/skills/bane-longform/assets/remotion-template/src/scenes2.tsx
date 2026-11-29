import { interpolate } from "remotion";
import { Cursor, clamp, ease, hopTrack, track } from "./common";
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

// ---------------------------------------------------------------- 6: 50.000 = 0 for TikTok
export const Equal = ({ len, a }: SP) => {
  const L = { x: 170, y: 330, w: 640, h: 430 };
  const R = { x: 1110, y: 330, w: 640, h: 430 };
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 200 },
    { t: a.n50, x: L.x + L.w / 2, y: L.y, arc: 160 },
    { t: a.n0, x: R.x + R.w / 2, y: R.y, arc: 260 },
    { t: a.eq, x: 960, y: 430, arc: 200 },
    { t: a.eq + 0.55, x: 960, y: 430, arc: 70 },
    { t: a.eq + 1.1, x: 960, y: 430, arc: 70 },
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.42);
        const card = (c: typeof L, big: string, t0: number) => (
          <div
            style={{
              position: "absolute",
              left: c.x,
              top: c.y,
              width: c.w,
              height: c.h,
              borderRadius: 30,
              background: "#0d1117",
              boxShadow: `0 0 0 ${3 + 3 * lit(t, t0)}px rgba(32,211,194,${0.15 + 0.85 * lit(t, t0)}), 0 40px 80px rgba(0,0,0,.5)`,
              textAlign: "center",
              ...pop(t, t0),
            }}
          >
            <div style={{ font: `900 160px/1 ${FONT}`, marginTop: 84 }}>{big}</div>
            <div style={{ font: `700 64px/1 ${FONT}`, color: "#9aa4b2", marginTop: 20 }}>
              pratilaca
            </div>
          </div>
        );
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
                color: TEAL,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 28,
              }}
            >
              <Logo k="tiktok" h={110} />
              TikTok
            </div>
            {card(L, "50.000", a.n50 - 0.5)}
            {card(R, "0", a.n0 - 0.5)}
            <div
              style={{
                position: "absolute",
                left: 840,
                top: 430,
                width: 240,
                height: 200,
                textAlign: "center",
                font: `900 230px/200px ${FONT}`,
                color: TEAL,
                ...pop(t, a.eq - 0.4),
              }}
            >
              =
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 7: mirror - Byte meets its reflection
export const Mirror = ({ len, a }: SP) => {
  const floor = 770;
  const xs = [620, 840, 480, 760, 560, 800];
  const step = (len - 1.4 - 0.5) / (xs.length - 1);
  const pts: HopPt[] = [
    { t: 0, x: 140, y: floor - 160 },
    ...xs.map((x, i) => ({ t: 0.5 + i * step, x, y: floor, arc: 130 })),
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.42);
        const vis = t > 0.05;
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 210,
                top: 190,
                width: 1500,
                height: 640,
                borderRadius: 34,
                background:
                  "linear-gradient(115deg, rgba(255,255,255,.10), rgba(255,255,255,.02) 40%, rgba(255,255,255,.08))",
                boxShadow: "0 0 0 8px #aeb9c9, 0 40px 90px rgba(0,0,0,.55)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 957,
                top: 190,
                width: 6,
                height: 640,
                background: "rgba(255,255,255,.35)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 230,
                top: floor,
                width: 1460,
                height: 6,
                background: "#2a3342",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 70,
                textAlign: "center",
                font: `900 90px/1 ${FONT}`,
                ...pop(t, a.m - 0.3),
              }}
            >
              <span style={{ color: TEAL }}>ogledalo</span> u realnost
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 880,
                textAlign: "center",
                font: `800 76px/1 ${FONT}`,
                color: "#d6dbe3",
                ...pop(t, a.q),
              }}
            >
              kvalitet sadržaja
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} opacity={vis ? 1 : 0} />
            <ByteAt x={1920 - m.x} y={m.y} sq={m.sq} look={-m.look} opacity={vis ? 0.72 : 0} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 8: YouTube - the hard climb to trust
export const Mountain = ({ len, a }: SP) => {
  const ledges = [
    [330, 900],
    [560, 800],
    [790, 700],
    [1010, 590],
    [1230, 470],
    [1470, 340],
  ];
  const step = (a.top - a.climb) / ledges.length;
  const pts: HopPt[] = [
    { t: 0, x: 120, y: 980 },
    ...ledges.map(([x, y], i) => ({ t: a.climb + (i + 1) * step, x, y, arc: 120 })),
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.45);
        return (
          <>
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <defs>
                <linearGradient id="mt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#2b2f63" />
                  <stop offset="1" stopColor="#0f1233" />
                </linearGradient>
              </defs>
              <polygon
                points="0,1080 0,930 300,860 700,680 1100,520 1450,340 1560,300 1700,380 1920,520 1920,1080"
                fill="url(#mt)"
              />
              <polygon
                points="1450,340 1560,300 1640,345 1580,372 1520,355"
                fill="#dfe6f5"
                opacity={0.85}
              />
              {ledges.map(([x, y], i) => (
                <rect
                  key={i}
                  x={x - 75}
                  y={y}
                  width={150}
                  height={16}
                  rx={6}
                  fill={t >= a.climb + (i + 1) * step ? TEAL : "#3a4a66"}
                />
              ))}
            </svg>
            <div
              style={{
                position: "absolute",
                left: 110,
                top: 100,
                font: `900 120px/1 ${FONT}`,
                ...pop(t, a.climb - 0.3),
              }}
            >
              najteža <span style={{ color: TEAL }}>za rast</span>
            </div>
            <div style={{ position: "absolute", left: 1560, top: 520, opacity: lit(t, a.climb) }}>
              <Logo k="youtube" h={110} />
            </div>
            <div
              style={{
                position: "absolute",
                left: 1545,
                top: 130,
                width: 6,
                height: 212,
                background: "#dfe6f5",
                opacity: lit(t, a.top),
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 1551,
                top: 130,
                width: 330,
                height: 90,
                borderRadius: "0 18px 18px 0",
                background: TEAL,
                font: `900 52px/90px ${FONT}`,
                color: "#0d1117",
                textAlign: "center",
                transformOrigin: "0 50%",
                transform: `scaleX(${lit(t, a.top)})`,
              }}
            >
              poverenje
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
          </>
        );
      }}
    </Box>
  );
};

// ---------------------------------------------------------------- 9: shorts - three phones with scrolling feeds
export const Shorts = ({ len, a }: SP) => {
  const names = [
    { k: "yt", n: "YouTube Shorts", c: "#ff3b3b", l: "youtube" },
    { k: "tt", n: "TikTok", c: "#25f4ee", l: "tiktok" },
    { k: "ig", n: "Instagram Reels", c: "#e1306c", l: "instagram" },
  ];
  const xs = [320, 800, 1280];
  const top = 200;
  const pts: HopPt[] = [
    { t: 0, x: -150, y: top - 100 },
    ...names.map((p, i) => ({ t: a[p.k], x: xs[i] + 160, y: top, arc: i === 0 ? 220 : 130 })),
  ];
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.42);
        return (
          <>
            {names.map((p, i) => {
              const k = lit(t, a[p.k]);
              const off = (t * 150 + i * 90) % 520;
              return (
                <div key={p.k}>
                  <div
                    style={{
                      position: "absolute",
                      left: xs[i],
                      top,
                      width: 320,
                      height: 640,
                      borderRadius: 46,
                      background: "#0d1117",
                      boxShadow: `0 0 0 ${5 + 3 * k}px ${k > 0.5 ? TEAL : "#2a3342"}, 0 40px 80px rgba(0,0,0,.55)`,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        left: 120,
                        top: 14,
                        width: 80,
                        height: 14,
                        borderRadius: 7,
                        background: "#1f2a38",
                        zIndex: 2,
                      }}
                    />
                    {[0, 1, 2].map((r) => (
                      <div
                        key={r}
                        style={{
                          position: "absolute",
                          left: 20,
                          top: 56 + r * 520 - off,
                          width: 280,
                          height: 500,
                          borderRadius: 24,
                          background: `linear-gradient(160deg, ${p.c}, #1b2533)`,
                          opacity: 0.35 + 0.5 * k,
                        }}
                      >
                        <div
                          style={{
                            position: "absolute",
                            left: 24,
                            bottom: 26,
                            width: 150,
                            height: 14,
                            borderRadius: 7,
                            background: "rgba(255,255,255,.6)",
                          }}
                        />
                        <div
                          style={{
                            position: "absolute",
                            left: 24,
                            bottom: 52,
                            width: 100,
                            height: 14,
                            borderRadius: 7,
                            background: "rgba(255,255,255,.4)",
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      left: xs[i] - 60,
                      top: top + 690,
                      width: 440,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 16,
                      font: `800 52px/1.1 ${FONT}`,
                      textAlign: "center",
                      color: k > 0.5 ? "#fff" : "#6b778a",
                    }}
                  >
                    <Logo k={p.l} h={74} dim={k < 0.5 ? 1 : 0} />
                    {p.n}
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

// ---------------------------------------------------------------- 10: one post becomes three (Byte divides)
export const Crosspost = ({ len, a }: SP) => {
  const post = { x: 760, y: 240, w: 400, h: 560 };
  const dest = [
    { k: "th", name: "Threads", x: 190, c: "#b08cff", l: "threads" },
    { k: "fb", name: "Facebook", x: 1330, c: "#2f7bf6", l: "facebook" },
  ];
  const cx = post.x + post.w / 2;
  const c0 = { x: cx, y: post.y };
  const dY = post.y;
  const pts: HopPt[] = [
    { t: 0, x: -150, y: 100 },
    { t: a.ig, x: cx, y: post.y, arc: 250 },
  ];
  const ptsL: HopPt[] = [
    { t: 0, x: cx, y: post.y },
    { t: a.three, x: dest[0].x + 200, y: dY, arc: 220 },
  ];
  const ptsR: HopPt[] = [
    { t: 0, x: cx, y: post.y },
    { t: a.three + 0.1, x: dest[1].x + 200, y: dY, arc: 260 },
  ];
  const ck = [
    { t: 0, v: [1900, 1150] },
    { t: a.ig - 0.5, v: [cx + 60, post.y + post.h - 70] },
    { t: a.ig - 0.1, v: [cx + 60, post.y + post.h - 70] },
    { t: a.ig + 0.8, v: [cx + 300, post.y + 640] },
  ];
  void c0;
  return (
    <Box len={len}>
      {(t) => {
        const m = hopTrack(pts, t, 0.5);
        const mL = hopTrack(ptsL, t, 0.5);
        const mR = hopTrack(ptsR, t, 0.5);
        const [cux, cuy] = track(ck, t);
        const push = interpolate(Math.abs(t - (a.ig - 0.1)), [0, 0.12], [1, 0], clamp);
        const posted = t > a.ig - 0.05;
        const split = t > a.three - 0.5;
        const Post = ({
          x,
          y,
          w,
          h,
          c,
          label,
          o,
          lg,
        }: {
          x: number;
          y: number;
          w: number;
          h: number;
          c: string;
          label: string;
          o: number;
          lg: string;
        }) => (
          <div
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: w,
              height: h,
              borderRadius: 26,
              background: "#0d1117",
              boxShadow: `0 0 0 4px ${c}, 0 40px 80px rgba(0,0,0,.5)`,
              opacity: o,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: 70,
                display: "flex",
                alignItems: "center",
                gap: 16,
                paddingLeft: 22,
                font: `800 36px ${FONT}`,
                color: c,
              }}
            >
              <Logo k={lg} h={44} />
              {label}
            </div>
            <div
              style={{
                position: "absolute",
                left: 24,
                right: 24,
                top: 86,
                bottom: 150,
                borderRadius: 18,
                background: `linear-gradient(150deg, ${c}, #1b2533)`,
              }}
            >
              <svg
                viewBox="0 0 220 220"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  opacity: 0.55,
                }}
              >
                <circle cx={150} cy={70} r={20} fill="#fff" />
                <polygon points="22,200 90,110 130,160 160,130 200,200" fill="#fff" />
              </svg>
            </div>
          </div>
        );
        return (
          <>
            <Post
              x={post.x}
              y={post.y}
              w={post.w}
              h={post.h}
              c="#e1306c"
              label="Instagram"
              o={1}
              lg="instagram"
            />
            <div
              style={{
                position: "absolute",
                left: post.x + 60,
                top: post.y + post.h - 120,
                width: 280,
                height: 74,
                borderRadius: 37,
                background: posted ? TEAL : "#1f2a38",
                color: posted ? "#0d1117" : "#fff",
                font: `800 38px/74px ${FONT}`,
                textAlign: "center",
                transform: `scale(${1 - 0.06 * push})`,
              }}
            >
              {posted ? "Objavljeno ✓" : "Objavi"}
            </div>
            {dest.map((d) => {
              const tf = a[d.k];
              const p = ease(interpolate(t, [tf - 0.45, tf + 0.15], [0, 1], clamp));
              const x = post.x + (d.x - post.x) * p;
              return t >= tf - 0.45 ? (
                <Post
                  key={d.k}
                  x={x}
                  y={post.y + 30 - 30 * p}
                  w={post.w}
                  h={post.h}
                  c={d.c}
                  label={d.name}
                  o={Math.min(1, p * 1.5)}
                  lg={d.l}
                />
              ) : null;
            })}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 880,
                textAlign: "center",
                font: `900 100px/1 ${FONT}`,
                ...pop(t, a.one - 0.2),
              }}
            >
              <span style={{ color: TEAL }}>1 post</span> = 3 posta
            </div>
            <ByteAt x={m.x} y={m.y} sq={m.sq} look={m.look} />
            <ByteAt x={mL.x} y={mL.y} sq={mL.sq} look={mL.look} opacity={split ? 1 : 0} />
            <ByteAt x={mR.x} y={mR.y} sq={mR.sq} look={mR.look} opacity={split ? 1 : 0} />
            <Cursor x={cux} y={cuy} push={push} />
          </>
        );
      }}
    </Box>
  );
};
