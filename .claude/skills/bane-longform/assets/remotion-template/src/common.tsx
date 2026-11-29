import { Easing, interpolate } from "remotion";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.inOut(Easing.cubic);

export type Key = { t: number; v: number[] };

// piecewise eased interpolation of a vector over keyframes
export const track = (keys: Key[], t: number): number[] => {
  if (t <= keys[0].t) return keys[0].v;
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i].t) {
      const p = ease(interpolate(t, [keys[i - 1].t, keys[i].t], [0, 1], clamp));
      return keys[i].v.map((x, j) => keys[i - 1].v[j] + (x - keys[i - 1].v[j]) * p);
    }
  }
  return keys[keys.length - 1].v;
};

// Original 9x8 pixel mascot "Byte": 1 = body, 2 = eye (white), 3 = belly highlight
const SPRITE = [
  "..11111..",
  ".1111111.",
  "111111111",
  "112211221",
  "112211221",
  "111111111",
  ".1311131.",
  ".11...11.",
];
export const MASCOT_W = 9;
export const MASCOT_H = 8;

export const Mascot = ({ px, look, squash }: { px: number; look: number; squash: number }) => {
  const body = "#20d3c2";
  const dark = "#0a6f68";
  return (
    <div
      style={{
        position: "relative",
        width: MASCOT_W * px,
        height: MASCOT_H * px,
        transform: `scale(${1 + squash * 0.18}, ${1 - squash * 0.22})`,
        transformOrigin: "50% 100%",
      }}
    >
      {SPRITE.flatMap((row, y) =>
        row.split("").map((c, x) => {
          if (c === ".") return null;
          const bg = c === "1" ? body : c === "3" ? "#7ff5ea" : "#ffffff";
          return (
            <div
              key={`${x}-${y}`}
              style={{
                position: "absolute",
                left: x * px,
                top: y * px,
                width: px,
                height: px,
                background: bg,
              }}
            />
          );
        }),
      )}
      {[2, 6].map((ex) => (
        <div
          key={ex}
          style={{
            position: "absolute",
            left: (ex + (look > 0 ? 1 : 0)) * px,
            top: 3 * px,
            width: px,
            height: 2 * px,
            background: dark,
          }}
        />
      ))}
    </div>
  );
};

export const Cursor = ({ x, y, push }: { x: number; y: number; push: number }) => (
  <svg
    width={46}
    height={62}
    viewBox="0 0 23 31"
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `scale(${1 - 0.14 * push})`,
      transformOrigin: "2px 2px",
      filter: "drop-shadow(0 3px 4px rgba(0,0,0,.45))",
      overflow: "visible",
    }}
  >
    <path
      d="M2 2 L2 24 L8 18.5 L12 28 L16 26.3 L12 17 L20 17 Z"
      fill="#fff"
      stroke="#111"
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
  </svg>
);

export const Wallpaper = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: "radial-gradient(1200px 800px at 30% 20%, #3b2a6b 0%, #1a1740 45%, #0b0d24 100%)",
    }}
  />
);

export type HopPt = { t: number; x: number; y: number; arc?: number };
// Mascot path: sits on pts[0], then hops to each next point, landing exactly at its t (squash on landing).
export const hopTrack = (pts: HopPt[], t: number, hopT = 0.45, arc = 140) => {
  let x = pts[0].x;
  let y = pts[0].y;
  let sq = 0;
  let look = 1;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const t0 = b.t - hopT;
    if (t >= t0 && t <= b.t) {
      const p = (t - t0) / hopT;
      x = a.x + (b.x - a.x) * p;
      y = a.y + (b.y - a.y) * p - Math.sin(p * Math.PI) * (b.arc ?? arc);
      look = b.x >= a.x ? 1 : -1;
    } else if (t > b.t) {
      x = b.x;
      y = b.y;
      sq = Math.max(sq, interpolate(t - b.t, [0, 0.08, 0.3], [1, 0.4, 0], clamp));
    }
  }
  return { x, y, sq, look };
};

export const fadeIn = (t: number, t0: number, d = 0.25) =>
  interpolate(t, [t0, t0 + d], [0, 1], clamp);
