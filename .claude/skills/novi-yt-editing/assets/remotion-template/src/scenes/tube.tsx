import React from "react";
import { useCurrentFrame } from "remotion";
import {
  Big,
  Box,
  C,
  In,
  Layer,
  Mono,
  SceneProps,
  Stage,
  abs,
  back,
  cueAt,
  easeInOut,
  easeOut,
  lerp,
  prog,
  rnd,
  sr,
} from "./kit";
import { MONO } from "./fonts";
import { LogoTile } from "./logoTile";

const Play: React.FC<{ x: number; y: number; s: number; color: string }> = ({ x, y, s, color }) => (
  <path
    d={`M${x - s * 0.42} ${y - s * 0.55}L${x + s * 0.6} ${y}L${x - s * 0.42} ${y + s * 0.55}Z`}
    fill={color}
  />
);

/* ---------- Hacker News: comments pile up, video recommendations light up ---------- */
export const HNComments: React.FC<SceneProps> = ({ durationInFrames, cues }) => {
  const frame = useCurrentFrame();
  const [a, b, c] = [cueAt(cues, 0), cueAt(cues, 1), cueAt(cues, 2)];
  const N = 20;
  // cards with a video recommendation, in the order they light up
  const VIDEO = [6, 1, 14, 11, 3, 16, 9, 18];
  const focus = easeOut(prog(frame, c, 12));
  return (
    <Stage
      durationInFrames={durationInFrames}
      kicker="Hacker News"
      title="Komentari puni preporuka"
      note="ilustracija"
    >
      {Array.from({ length: N }, (_, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        // accumulation: faster and faster
        const at = a + 34 * Math.pow(i / N, 0.6);
        const order = VIDEO.indexOf(i);
        const vAt = b + order * 3;
        const isV = order >= 0 && frame >= vAt;
        const hero = i === 6 && frame >= c;
        const x = 150 + col * 378 + (row % 2) * 12;
        const y = 270 + row * 140;
        const scaleHero = hero ? 1 + 0.07 * back(prog(frame, c, 10)) : 1;
        return (
          <Box
            key={i}
            x={x}
            y={y}
            w={354}
            h={122}
            at={at}
            r={14}
            hot={hero}
            dim={isV ? 1 : lerp(1, 0.32, focus)}
            style={{ transform: `scale(${scaleHero})` }}
          >
            <svg width={354} height={122} style={{ position: "absolute", left: 0, top: 0 }}>
              <circle cx={28} cy={26} r={9} fill={C.t3} />
              <rect
                x={46}
                y={21}
                width={60 + rnd(i) * 50}
                height={10}
                rx={5}
                fill={C.t3}
                opacity={0.7}
              />
              <rect x={20} y={48} width={200 + rnd(i + 1) * 110} height={9} rx={4} fill={C.line2} />
              {!isV && (
                <>
                  <rect
                    x={20}
                    y={68}
                    width={150 + rnd(i + 2) * 160}
                    height={9}
                    rx={4}
                    fill={C.line2}
                  />
                  <rect
                    x={20}
                    y={88}
                    width={90 + rnd(i + 3) * 170}
                    height={9}
                    rx={4}
                    fill={C.line2}
                  />
                </>
              )}
              {isV && (
                <g opacity={prog(frame, vAt, 6)}>
                  <rect
                    x={20}
                    y={68}
                    width={260}
                    height={38}
                    rx={9}
                    fill={hero ? C.acc : C.s3}
                    stroke={hero ? C.acc : C.line2}
                  />
                  <Play x={46} y={87} s={20} color={hero ? C.bg : C.t1} />
                  <text
                    x={72}
                    y={94}
                    fontFamily={MONO}
                    fontSize={21}
                    fontWeight={600}
                    fill={hero ? C.bg : C.t1}
                  >
                    link ka videu
                  </text>
                </g>
              )}
            </svg>
          </Box>
        );
      })}
    </Stage>
  );
};

/* ---------- YouTube problem: clutter collapses into one chosen set ---------- */
export const ClutterToList: React.FC<SceneProps> = ({ durationInFrames, cues }) => {
  const frame = useCurrentFrame();
  const [a, b, c] = [cueAt(cues, 0), cueAt(cues, 1), cueAt(cues, 2)];
  const turned = frame >= c;
  const N = 45;
  const KEEP = 15;
  return (
    <Stage
      durationInFrames={durationInFrames}
      kicker={turned ? "Ideja" : "Problem"}
      title={
        turned
          ? "Samo videi koje ljudi dele na Hacker News-u"
          : frame >= b
            ? "Previše sličica, loše preporuke"
            : "Previše sličica"
      }
      note="ilustracija"
    >
      <Layer>
        {Array.from({ length: N }, (_, i) => {
          const at = a + 30 * Math.pow(i / N, 0.65);
          const p = prog(frame, at, 8);
          if (p <= 0) return null;
          const keep = i % 3 === 0 && i / 3 < KEEP;
          const slot = Math.floor(i / 3);
          const w0 = 250 + rnd(i) * 170;
          const x0 = 150 + rnd(i + 20) * (1500 - w0);
          const y0 = 270 + rnd(i + 40) * (720 - w0 * 0.56);
          const rot0 = (rnd(i + 60) - 0.5) * 18;
          const m = back(prog(frame, c + (slot % 5) * 1.2, 12));
          const gx = 150 + (slot % 5) * 303;
          const gy = 320 + Math.floor(slot / 5) * 204;
          const x = keep ? lerp(x0, gx, turned ? m : 0) : x0;
          const y = keep ? lerp(y0, gy, turned ? m : 0) : y0;
          const w = keep ? lerp(w0, 285, turned ? m : 0) : w0;
          const h = w * 0.6;
          const rot = keep ? lerp(rot0, 0, turned ? m : 0) : rot0;
          const gone = keep ? 0 : prog(frame, c, 8);
          const s = back(p) * (1 - easeInOut(gone));
          const bad = !keep || !turned ? frame >= b + (i % 11) : false;
          const hero = turned && keep && slot === 7;
          return (
            <g
              key={i}
              transform={`translate(${x + w / 2} ${y + h / 2}) rotate(${rot}) scale(${s})`}
              opacity={easeOut(p)}
            >
              <rect
                x={-w / 2}
                y={-h / 2}
                width={w}
                height={h}
                rx={14}
                fill={rnd(i + 7) > 0.5 ? C.s3 : C.s2}
                stroke={hero ? C.acc : C.line2}
                strokeWidth={hero ? 3 : 1.5}
                style={hero ? { filter: `drop-shadow(0 0 20px ${C.accGlow})` } : undefined}
              />
              {turned && keep ? (
                <>
                  <circle r={30} fill={hero ? C.acc : C.s1} stroke={hero ? C.acc : C.line2} />
                  <Play x={0} y={0} s={28} color={hero ? C.bg : C.t1} />
                </>
              ) : (
                <>
                  <circle cx={-w * 0.2} cy={-h * 0.05} r={h * 0.2} fill={C.t3} opacity={0.5} />
                  <rect
                    x={-w * 0.02}
                    y={-h * 0.28}
                    width={w * 0.4}
                    height={h * 0.16}
                    rx={6}
                    fill={C.t1}
                    opacity={0.55}
                  />
                  <rect
                    x={-w * 0.02}
                    y={-h * 0.05}
                    width={w * 0.3}
                    height={h * 0.16}
                    rx={6}
                    fill={C.t1}
                    opacity={0.35}
                  />
                  <rect x={-w * 0.42} y={h * 0.3} width={w * 0.62} height={8} rx={4} fill={C.t3} />
                  {bad && (
                    <g
                      transform={`translate(${w / 2 - 18} ${-h / 2 + 18}) scale(${back(prog(frame, b + (i % 11), 8))})`}
                    >
                      <circle r={24} fill={C.t1} />
                      <text textAnchor="middle" y={11} fontSize={32} fontWeight={800} fill={C.bg}>
                        !
                      </text>
                    </g>
                  )}
                </>
              )}
            </g>
          );
        })}
      </Layer>
    </Stage>
  );
};

/* ---------- funnel: 43M comments -> ~40.000 -> 6.454 videos ---------- */
export const Funnel: React.FC<SceneProps> = ({ durationInFrames, cues }) => {
  const frame = useCurrentFrame();
  const at = [cueAt(cues, 0), cueAt(cues, 1), cueAt(cues, 2)];
  const d = cueAt(cues, 3);
  const rows = [
    {
      w: 1440,
      y: 280,
      to: 43,
      fmt: (n: number) => sr(n),
      unit: " miliona",
      label: "komentara na Hacker News-u",
    },
    {
      w: 1080,
      y: 520,
      to: 40000,
      fmt: (n: number) => "~" + sr(n),
      unit: "",
      label: "komentara u kojima se pominje video",
    },
    { w: 720, y: 760, to: 6454, fmt: sr, unit: "", label: "videa, poređana po temama" },
  ];
  return (
    <Stage durationInFrames={durationInFrames} kicker="HackerTube" title="Od komentara do liste">
      <Layer>
        {[0, 1].map((i) => {
          const a = rows[i];
          const b = rows[i + 1];
          const p = easeOut(prog(frame, at[i + 1] - 4, 10));
          const y0 = a.y + 190;
          const y1 = lerp(y0, b.y, p);
          return (
            <g key={i} opacity={p}>
              <path
                d={`M${880 - a.w / 2 + 30} ${y0}L${880 + a.w / 2 - 30} ${y0}L${880 + b.w / 2} ${y1}L${880 - b.w / 2} ${y1}Z`}
                fill="rgba(170,190,230,0.06)"
                stroke={C.line}
              />
              {Array.from({ length: 14 }, (_, k) => {
                const t = prog(frame, at[i + 1] - 6 + k, 10);
                if (t <= 0 || t >= 1) return null;
                const x0 = 880 + (rnd(k + i * 20) - 0.5) * a.w * 0.9;
                const x1 = 880 + (x0 - 880) * (b.w / a.w);
                return (
                  <circle
                    key={k}
                    cx={lerp(x0, x1, t)}
                    cy={lerp(y0, b.y, t * t)}
                    r={5}
                    fill={C.t2}
                  />
                );
              })}
            </g>
          );
        })}
      </Layer>
      {rows.map((r, i) => {
        const n = r.to * easeOut(prog(frame, at[i], 18));
        const hot = i === 2;
        return (
          <Box
            key={i}
            x={880 - r.w / 2}
            y={r.y}
            w={r.w}
            h={190}
            at={at[i]}
            hot={hot}
            r={22}
            dim={!hot && frame >= at[2] ? 0.62 : 1}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div style={{ whiteSpace: "nowrap" }}>
                <Big
                  size={hot ? 118 : 108}
                  color={hot ? C.acc : C.t1}
                  style={{ textShadow: hot ? `0 0 44px ${C.accSoft}` : undefined }}
                >
                  {r.fmt(n)}
                </Big>
                {r.unit && (
                  <Big size={64} color={C.t2}>
                    {r.unit}
                  </Big>
                )}
              </div>
              <div style={{ fontSize: 32, color: C.t2, marginTop: 4 }}>{r.label}</div>
            </div>
          </Box>
        );
      })}
      <In at={d} dx={30} dy={0} style={abs(1290, 800, 360)}>
        <div
          style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "flex-start" }}
        >
          {["bez naloga", "bez prijave"].map((t) => (
            <div
              key={t}
              style={{
                padding: "12px 26px",
                borderRadius: 999,
                border: `1px solid ${C.line2}`,
                background: C.s2,
              }}
            >
              <Mono style={{ fontSize: 25, color: C.t1, letterSpacing: "0.12em" }}>{t}</Mono>
            </div>
          ))}
        </div>
      </In>
    </Stage>
  );
};

/* ---------- TristanTube: 3 minutes, ~47.000 videos, same recipe ---------- */
export const TristanTube: React.FC<SceneProps> = ({ durationInFrames, cues }) => {
  const frame = useCurrentFrame();
  const [a, b, c, d, e] = [0, 1, 2, 3, 4].map((i) => cueAt(cues, i));
  // the clock owns the screen until the name arrives, then steps aside
  const m = easeInOut(prog(frame, b - 4, 16));
  const cx = lerp(880, 420, m);
  const cy = lerp(610, 535, m);
  const R = lerp(300, 215, m);
  const len = 2 * Math.PI * R;
  const ring = easeInOut(prog(frame, a, 18));
  const numberHot = frame < c;
  const COLS = 22;
  const ROWS = 9;
  const fill = easeOut(prog(frame, c, 18));
  return (
    <Stage durationInFrames={durationInFrames} kicker="Sledeći projekat">
      <In at={b} style={abs(150, 150, 1500)}>
        <Big size={96}>TristanTube</Big>
      </In>
      <Layer>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth={12} />
        <circle
          cx={cx}
          cy={cy}
          r={R}
          fill="none"
          stroke={numberHot ? C.acc : C.t2}
          strokeWidth={12}
          strokeLinecap="round"
          opacity={prog(frame, a, 4)}
          strokeDasharray={`${len * ring} ${len}`}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
      </Layer>
      <In at={a} from={0.7} dy={0} style={abs(cx - 300, cy - lerp(205, 150, m), 600)}>
        <div style={{ textAlign: "center" }}>
          <Big size={lerp(300, 220, m)} color={numberHot ? C.acc : C.t1}>
            3
          </Big>
          <div style={{ fontSize: lerp(68, 50, m), fontWeight: 600, marginTop: -8 }}>minuta</div>
        </div>
      </In>
      <In at={c} style={abs(760, 300, 880)}>
        <div>
          <Big size={176} color={C.acc} style={{ textShadow: `0 0 50px ${C.accSoft}` }}>
            ~{sr(47000 * fill)}
          </Big>
          <div style={{ fontSize: 40, color: C.t2, marginTop: 4 }}>videa</div>
        </div>
      </In>
      <Layer>
        {Array.from({ length: COLS * ROWS }, (_, i) => {
          const col = i % COLS;
          const row = Math.floor(i / COLS);
          const p = prog(frame, c + (col + rnd(i) * 6) * 0.45, 6);
          if (p <= 0) return null;
          return (
            <rect
              key={i}
              x={766 + col * 39}
              y={574 + row * 21}
              width={31}
              height={14}
              rx={3}
              fill={rnd(i + 3) > 0.5 ? C.t3 : C.s3}
              opacity={p * 0.8}
            />
          );
        })}
      </Layer>
      <Box x={150} y={830} w={520} h={124} at={d}>
        <div
          style={{
            ...abs(0, 0, 520),
            lineHeight: "124px",
            textAlign: "center",
            fontSize: 44,
            fontWeight: 600,
          }}
        >
          nečija dobra lista
        </div>
      </Box>
      <In at={e} from={0.6} dy={0} style={abs(678, 848, 80)}>
        <div style={{ textAlign: "center", fontSize: 66, color: C.t2 }}>+</div>
      </In>
      <Box x={766} y={830} w={340} h={124} at={e}>
        <div
          style={{
            ...abs(0, 0, 340),
            height: 124,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 20,
            fontSize: 44,
            fontWeight: 600,
          }}
        >
          <div style={{ width: 84, height: 84 }}>
            <LogoTile src="claude.svg" w={84} h={84} at={e + 12} />
          </div>
          Claude
        </div>
      </Box>
      <In at={e + 5} dx={-24} dy={0} style={abs(1146, 868, 500)}>
        <Mono style={{ fontSize: 34, color: C.t1 }}>= isti recept</Mono>
      </In>
    </Stage>
  );
};
