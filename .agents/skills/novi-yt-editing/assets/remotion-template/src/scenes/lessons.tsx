import React, { useMemo } from "react";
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
  bez,
  clamp,
  cueAt,
  easeInOut,
  easeOut,
  lerp,
  prog,
  rnd,
} from "./kit";
import { INTER, MONO } from "./fonts";
import { COLS, LAT_TOP, ROWS, STEP } from "./landDots";
import { LogoTile } from "./logoTile";

/* ---------- chapter cards ---------- */
const CHAPTERS = [
  "Piši kraće",
  "Traži sliku, ne esej",
  "Ne veruj tabelama",
  "Deli recept, ne jelo",
];
export const makeChapter =
  (n: number): React.FC<SceneProps> =>
  ({ durationInFrames, cues }) => {
    const frame = useCurrentFrame();
    const [a, b] = [cueAt(cues, 0), cueAt(cues, 1)];
    return (
      <Stage durationInFrames={durationInFrames} pip={false}>
        <In at={a} style={abs(0, 190, 1920)}>
          <div style={{ textAlign: "center" }}>
            <Mono style={{ fontSize: 36, color: C.t2, letterSpacing: "0.5em" }}>Lekcija</Mono>
          </div>
        </In>
        <In at={a} from={0.7} dy={50} style={abs(0, 270, 1920)}>
          <div style={{ textAlign: "center" }}>
            <Big size={400} color={C.acc} style={{ textShadow: `0 0 80px ${C.accSoft}` }}>
              {n}
            </Big>
          </div>
        </In>
        <In at={b} style={abs(0, 710, 1920)}>
          <div
            style={{
              textAlign: "center",
              fontSize: 100,
              fontWeight: 700,
              letterSpacing: "-0.025em",
            }}
          >
            {CHAPTERS[n - 1]}
          </div>
        </In>
        <Layer>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={668 + i * 150} y={900} width={134} height={8} rx={4} fill={C.s3} />
              <rect
                x={668 + i * 150}
                y={900}
                width={134 * (i < n - 1 ? 1 : i === n - 1 ? easeOut(prog(frame, a + 4, 14)) : 0)}
                height={8}
                rx={4}
                fill={C.t2}
              />
            </g>
          ))}
        </Layer>
      </Stage>
    );
  };

/* ---------- lesson 1: the long prompt retracts into a short one ---------- */
export const ShortPrompt: React.FC<SceneProps> = ({ durationInFrames, cues }) => {
  const frame = useCurrentFrame();
  const [a, b, c, d] = [0, 1, 2, 3].map((i) => cueAt(cues, i));
  const LINES = 7;
  const shrink = easeInOut(prog(frame, b, 16));
  const boxH = lerp(610, 260, shrink);
  const boxY = lerp(310, 400, shrink);
  const quote = "check recent cyber stuff";
  const typed = Math.floor(prog(frame, c, 16) * quote.length);
  const dumb = frame >= b;
  return (
    <Stage
      durationInFrames={durationInFrames}
      kicker="Lekcija 1: promptovi (poruke AI-ju)"
      title={dumb ? "Sve kraći i „gluplji”" : "Njegovi promptovi"}
    >
      <Box x={150} y={boxY} w={1500} h={boxH} at={a} r={28} hot={frame >= c}>
        <svg width={1500} height={boxH} style={{ position: "absolute", overflow: "hidden" }}>
          {Array.from({ length: LINES }, (_, i) => {
            // one line leaves per beat, bottom first
            const gone = easeInOut(prog(frame, b + (LINES - 1 - i) * 1.5, 7));
            const w =
              (900 + rnd(i + 2) * 440) * easeOut(prog(frame, a + 4 + i * 2.5, 8)) * (1 - gone);
            return (
              <rect
                key={i}
                x={70}
                y={70 + i * 73}
                width={w}
                height={30}
                rx={15}
                fill={C.t3}
                opacity={frame >= c ? 0 : 0.65}
              />
            );
          })}
        </svg>
        <div
          style={{
            ...abs(0, 0, 1500),
            height: boxH,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: MONO,
            fontSize: 86,
            fontWeight: 700,
            color: C.acc,
            whiteSpace: "pre",
            textShadow: `0 0 40px ${C.accSoft}`,
          }}
        >
          {frame >= c && (
            <>
              {quote.slice(0, typed)}
              <span
                style={{
                  width: 8,
                  height: 90,
                  background: C.acc,
                  marginLeft: 8,
                  opacity: typed < quote.length || Math.floor(frame / 15) % 2 === 0 ? 1 : 0,
                }}
              />
            </>
          )}
        </div>
      </Box>
      <In at={c + 2} style={abs(150, 335, 1500)}>
        <Mono style={{ fontSize: 24, color: C.t2 }}>za bezbednost projekta napisao je samo:</Mono>
      </In>
      <In at={d} style={abs(150, 730, 1500)}>
        <div style={{ textAlign: "center" }}>
          <Mono style={{ fontSize: 22, color: C.t3 }}>u prevodu</Mono>
          <div style={{ fontSize: 56, fontWeight: 600, marginTop: 14 }}>
            „proveri šta ima novo oko bezbednosti”
          </div>
        </div>
      </In>
      <In at={c + 6} style={abs(150, 940, 1500)}>
        <div style={{ textAlign: "right" }}>
          <Mono style={{ fontSize: 22, color: C.t2, letterSpacing: "0.1em" }}>
            Karpati, komentar na Hacker News-u
          </Mono>
        </div>
      </In>
    </Stage>
  );
};

/* ---------- lesson 2: ladder from simple English to video ---------- */
export const ExplainLadder: React.FC<SceneProps> = ({ durationInFrames, cues }) => {
  const frame = useCurrentFrame();
  const [a, b, c, d, e] = [0, 1, 2, 3, 4].map((i) => cueAt(cues, i));
  const at = [a, c, d, e];
  const names = ["Jednostavan engleski", "Dijagram", "Web stranica", "Video"];
  const hs = [220, 300, 400, 500];
  let cur = -1;
  at.forEach((t, i) => {
    if (frame >= t) cur = i;
  });
  return (
    <Stage
      durationInFrames={durationInFrames}
      kicker="Lekcija 2: kad nešto ne razume"
      title="Korak po korak do slike"
    >
      {names.map((n, i) => {
        const x = 150 + i * 378;
        const h = hs[i];
        const y = 960 - h;
        const hot = i === cur;
        const col = hot ? C.acc : C.t2;
        return (
          <React.Fragment key={n}>
            <div
              style={{
                ...abs(x, y, 358),
                height: h,
                borderRadius: 18,
                border: `1px dashed ${C.line}`,
                opacity: frame >= at[i] ? 0 : 1,
              }}
            />
            <Box x={x} y={y} w={358} h={h} at={at[i]} hot={hot} r={18} dy={70} dim={hot ? 1 : 0.62}>
              <div style={abs(30, 24)}>
                <Mono style={{ fontSize: 22, color: col }}>korak {i + 1}</Mono>
              </div>
              <div
                style={{
                  ...abs(30, 66, 310),
                  fontSize: 42,
                  fontWeight: 600,
                  lineHeight: 1.18,
                  color: hot ? C.acc : C.t1,
                }}
              >
                {n}
              </div>
              {i === 0 && (
                <In at={b} style={abs(30, 168, 320)}>
                  <Mono style={{ fontSize: 23, color: C.t2, letterSpacing: "0.1em" }}>
                    ASD-STE100
                  </Mono>
                </In>
              )}
            </Box>
            <In at={at[i] + 4} from={0.6} style={abs(x + 99, y - 140, 160)}>
              <svg
                width={160}
                height={118}
                viewBox="0 0 160 118"
                fill="none"
                stroke={col}
                strokeWidth={4}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={hot ? 1 : 0.7}
              >
                {i === 0 && (
                  <>
                    <rect x={36} y={6} width={88} height={106} rx={10} />
                    <path d="M54 34H106M54 56H106M54 78H88" />
                  </>
                )}
                {i === 1 && (
                  <>
                    <rect x={55} y={6} width={50} height={32} rx={8} />
                    <rect x={8} y={78} width={50} height={32} rx={8} />
                    <rect x={102} y={78} width={50} height={32} rx={8} />
                    <path d="M80 38V58M33 78V58H127V78" />
                  </>
                )}
                {i === 2 && (
                  <>
                    <rect x={14} y={10} width={132} height={98} rx={10} />
                    <path d="M14 34H146M30 54H78M30 72H70M30 90H78" />
                    <rect x={94} y={52} width={36} height={40} rx={5} />
                  </>
                )}
                {i === 3 && (
                  <>
                    <rect x={14} y={10} width={132} height={98} rx={14} />
                    <path d="M66 36L104 59L66 82Z" fill={col} />
                  </>
                )}
              </svg>
            </In>
          </React.Fragment>
        );
      })}
      <In at={b} style={abs(150, 340, 760)}>
        <div
          style={{
            borderLeft: `3px solid ${C.line2}`,
            paddingLeft: 24,
            fontSize: 42,
            lineHeight: 1.35,
            color: C.t1,
            opacity: lerp(1, 0.65, prog(frame, c, 10)),
          }}
        >
          kao u uputstvima za
          <br />
          popravku aviona
        </div>
      </In>
    </Stage>
  );
};

/* ---------- lesson 3: everybody is first ---------- */
export const EveryoneFirst: React.FC<SceneProps> = ({ durationInFrames, cues }) => {
  const frame = useCurrentFrame();
  const [a, b, c, d] = [0, 1, 2, 3].map((i) => cueAt(cues, i));
  const firms = [
    { n: "OpenAI", at: b },
    { n: "Google Gemini", at: c },
    { n: "Claude", at: d },
  ];
  return (
    <Stage
      durationInFrames={durationInFrames}
      kicker="Lekcija 3: tabele sa testovima"
      title={
        <span>
          Svako tvrdi da je <span style={{ color: C.acc }}>prvi</span>
        </span>
      }
      note="ilustracija"
    >
      {firms.map((f, i) => {
        const x = 150 + i * 515;
        const up = back(prog(frame, f.at, 12));
        return (
          <React.Fragment key={f.n}>
            <Box x={x} y={640} w={470} h={300} at={a + i * 3} r={20}>
              <div style={{ ...abs(0, 36, 470), textAlign: "center" }}>
                <Big size={150} color={frame >= f.at ? C.t1 : C.s3}>
                  1.
                </Big>
              </div>
              <div style={{ ...abs(0, 214, 470), textAlign: "center" }}>
                <Mono style={{ fontSize: 24, color: C.t3 }}>na testu {["A", "B", "C"][i]}</Mono>
              </div>
            </Box>
            <In at={f.at} dy={0} from={0.7} style={abs(x, 360, 470)}>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  transform: `translateY(${(1 - up) * 120}px)`,
                }}
              >
                <div style={{ height: 150, display: "flex", gap: 22 }}>
                  {i === 0 && <LogoTile src="openai.png" w={150} h={150} at={f.at} />}
                  {i === 1 && <LogoTile src="gemini.png" w={150} h={150} at={f.at + 14} />}
                  {i === 2 && <LogoTile src="claude.svg" w={150} h={150} at={f.at} />}
                </div>
                <div style={{ fontSize: 58, fontWeight: 700, marginTop: 28, whiteSpace: "nowrap" }}>
                  {f.n}
                </div>
              </div>
            </In>
          </React.Fragment>
        );
      })}
    </Stage>
  );
};

/* ---------- lesson 3: many tests, one combined score ---------- */
export const CombinedScore: React.FC<SceneProps> = ({ durationInFrames, cues }) => {
  const frame = useCurrentFrame();
  const [a, b] = [cueAt(cues, 0), cueAt(cues, 1)];
  const N = 24;
  const cx = 880;
  const cy = 620;
  const merged = prog(frame, b + 6, 12);
  const R = 235;
  const len = 2 * Math.PI * R;
  return (
    <Stage
      durationInFrames={durationInFrames}
      kicker="Lekcija 3: šta on preporučuje"
      title="Epoch ECI"
      note="ilustracija"
    >
      <LogoTile src="epoch.png" w={330} h={96} at={a} pad={20} style={abs(780, 112)} />
      <Layer>
        <circle
          cx={cx}
          cy={cy}
          r={R}
          fill={C.s1}
          stroke={C.line}
          strokeWidth={26}
          opacity={prog(frame, a + 6, 10)}
        />
        {frame >= b && (
          <circle
            cx={cx}
            cy={cy}
            r={R}
            fill="none"
            stroke={C.acc}
            strokeWidth={26}
            strokeDasharray={`${len * easeInOut(prog(frame, b, 18))} ${len}`}
            transform={`rotate(-90 ${cx} ${cy})`}
            style={{ filter: `drop-shadow(0 0 22px ${C.accGlow})` }}
          />
        )}
        {Array.from({ length: N }, (_, i) => {
          const side = i < N / 2 ? 0 : 1;
          const k = i % (N / 2);
          const x0 = (side === 0 ? 150 : 1200) + (k % 2) * 230;
          const y0 = 300 + Math.floor(k / 2) * 112;
          const p = prog(frame, a + i * 0.7, 8);
          if (p <= 0) return null;
          const t = easeInOut(prog(frame, b + (i % 6) * 1.1, 12));
          if (t >= 1) return null;
          const [x, y] = bez(
            [
              [x0 + 105, y0 + 45],
              [lerp(x0 + 105, cx, 0.5), y0 - 40],
              [lerp(x0 + 105, cx, 0.8), cy],
              [cx, cy],
            ],
            t,
          );
          const s = back(p) * lerp(1, 0.15, t);
          return (
            <g
              key={i}
              transform={`translate(${x} ${y}) scale(${s})`}
              opacity={easeOut(p) * (1 - clamp((t - 0.8) / 0.2))}
            >
              <rect x={-105} y={-45} width={210} height={90} rx={14} fill={C.s2} stroke={C.line2} />
              <text x={-84} y={-9} fontFamily={MONO} fontSize={21} letterSpacing={3} fill={C.t2}>
                TEST
              </text>
              <rect x={-84} y={10} width={168} height={10} rx={5} fill={C.bg} />
              <rect x={-84} y={10} width={40 + rnd(i) * 120} height={10} rx={5} fill={C.t3} />
            </g>
          );
        })}
      </Layer>
      <In at={b + 8} from={0.6} dy={0} style={abs(cx - 220, cy - 100, 440)}>
        <div
          style={{
            textAlign: "center",
            fontSize: 66,
            fontWeight: 700,
            lineHeight: 1.12,
            opacity: merged,
          }}
        >
          jedna
          <br />
          ocena
        </div>
      </In>
      <In at={b + 10} style={abs(cx - 500, 920, 1000)}>
        <div style={{ textAlign: "center", fontSize: 38, color: C.t2 }}>
          zbirna ocena velikog broja testova
        </div>
      </In>
    </Stage>
  );
};

/* ---------- lesson 3: land or water, a world map made of dots ---------- */
const PITCH = 8.4;
const MAP_X = (1920 - COLS * PITCH) / 2;
const MAP_Y = 285;
const lonLat = (lon: number, lat: number): [number, number] => [
  MAP_X + ((lon + 180) / STEP) * PITCH,
  MAP_Y + ((LAT_TOP - lat) / STEP) * PITCH,
];
const PROBES = [
  { lon: 20.5, lat: 44.8, ans: "kopno", c: "44.8° S, 20.5° I", dx: 90, dy: -96 },
  { lon: -38, lat: 30, ans: "voda", c: "30.0° S, 38.0° Z", dx: -330, dy: -66 },
  { lon: 134, lat: -24, ans: "kopno", c: "24.0° J, 134.0° I", dx: -60, dy: 78 },
  { lon: -128, lat: -20, ans: "voda", c: "20.0° J, 128.0° Z", dx: -40, dy: 80 },
];

export const LandWater: React.FC<SceneProps> = ({ durationInFrames, cues }) => {
  const frame = useCurrentFrame();
  const [a, b, c] = [0, 1, 2].map((i) => cueAt(cues, i));
  const dots = useMemo(() => {
    const out: { x: number; y: number; land: boolean; col: number; r: number }[] = [];
    ROWS.forEach((row, j) => {
      for (let i = 0; i < row.length; i++)
        out.push({
          x: MAP_X + (i + 0.5) * PITCH,
          y: MAP_Y + (j + 0.5) * PITCH,
          land: row[i] === "1",
          col: i,
          r: rnd(j * COLS + i),
        });
    });
    return out;
  }, []);
  // dots are batched into a few paths: [waiting, water, land, flash]
  const paths = ["", "", "", ""];
  const dot = (x: number, y: number, r: number) =>
    `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const sweep = prog(frame, c, 18) * 1.12;
  for (const d of dots) {
    if (frame < a + d.r * 16) continue;
    const t = d.col / COLS + d.r * 0.08;
    if (frame >= c && sweep >= t) {
      if (d.land) paths[sweep - t < 0.07 && sweep < 1.1 ? 3 : 2] += dot(d.x, d.y, 3.4);
      else paths[1] += dot(d.x, d.y, 1.3);
    } else paths[0] += dot(d.x, d.y, 1.7);
  }
  const done = frame >= c;
  return (
    <Stage
      durationInFrames={durationInFrames}
      pip={false}
      center
      kicker="Njegov test za model"
      title={
        done
          ? "Od odgovora: mapa sveta"
          : frame >= b
            ? "Ovde je kopno ili voda?"
            : "Mnogo tačaka na planeti"
      }
    >
      <Layer>
        <path d={paths[0]} fill={C.t3} opacity={0.75} />
        <path d={paths[1]} fill={C.t3} opacity={0.35} />
        <path d={paths[2]} fill={C.acc} />
        <path d={paths[3]} fill="#FFF6B0" />
        {PROBES.map((p, i) => {
          const at = b + i * 5;
          const q = prog(frame, at, 8);
          const out = prog(frame, c, 8);
          if (q <= 0 || out >= 1) return null;
          const [x, y] = lonLat(p.lon, p.lat);
          const bx = x + p.dx;
          const by = y + p.dy;
          const answered = frame >= at + 6;
          return (
            <g key={i} opacity={easeOut(q) * (1 - out)}>
              <circle cx={x} cy={y} r={8 + 18 * (1 - back(q))} fill={C.t1} />
              <circle cx={x} cy={y} r={20 * back(q)} fill="none" stroke={C.t1} strokeWidth={2} />
              <line x1={x} y1={y} x2={bx + 120} y2={by + 36} stroke={C.line2} strokeWidth={2} />
              <rect x={bx} y={by} width={260} height={80} rx={14} fill={C.s2} stroke={C.line2} />
              <text x={bx + 20} y={by + 29} fontFamily={MONO} fontSize={18} fill={C.t2}>
                {p.c}
              </text>
              <text
                x={bx + 20}
                y={by + 64}
                fontFamily={INTER}
                fontSize={31}
                fontWeight={700}
                fill={C.t1}
              >
                {answered ? p.ans : "?"}
              </text>
            </g>
          );
        })}
      </Layer>
      {/* "Claude" is said 12 frames before the map cue */}
      <LogoTile src="claude.svg" w={170} h={170} at={c - 12} style={abs(1590, 80)} />
      <div style={{ ...abs(0, 962, 1920), textAlign: "center", opacity: prog(frame, a, 10) }}>
        <span style={{ padding: "7px 18px", borderRadius: 999, border: `1px solid ${C.line2}` }}>
          <Mono style={{ fontSize: 19, color: C.t2, letterSpacing: "0.1em" }}>
            ilustracija · obale: Natural Earth
          </Mono>
        </span>
      </div>
    </Stage>
  );
};

/* ---------- lesson 4: share the recipe, everyone builds their own ---------- */
export const ShareRecipe: React.FC<SceneProps> = ({ durationInFrames, cues }) => {
  const frame = useCurrentFrame();
  const [a, b, c, d] = [0, 1, 2, 3].map((i) => cueAt(cues, i));
  const shared = frame >= b - 4;
  const appOut = easeInOut(prog(frame, b - 6, 10));
  const AI = [850, 640];
  const versions = [345, 560, 775];
  return (
    <Stage
      durationInFrames={durationInFrames}
      kicker="Lekcija 4"
      title="Deli recept, ne jelo"
      note="ilustracija"
    >
      {/* the finished app: the "meal" that is not the thing to send */}
      {appOut < 1 && (
        <div
          style={{
            opacity: 1 - appOut,
            transform: `scale(${1 - 0.25 * appOut})`,
            transformOrigin: "880px 620px",
          }}
        >
          <Box x={560} y={350} w={640} h={480} at={a} r={26}>
            <svg width={640} height={480} style={{ position: "absolute" }}>
              <path d="M0 76H640" stroke={C.line} />
              <rect x={34} y={30} width={180} height={18} rx={9} fill={C.t3} />
              {Array.from({ length: 6 }, (_, i) => (
                <rect
                  key={i}
                  x={34 + (i % 3) * 196}
                  y={112 + Math.floor(i / 3) * 170}
                  width={180}
                  height={144}
                  rx={14}
                  fill={C.s3}
                />
              ))}
              <path
                d="M40 460L600 90"
                stroke={C.t1}
                strokeWidth={14}
                strokeLinecap="round"
                strokeDasharray={680}
                strokeDashoffset={680 * (1 - prog(frame, a + 10, 8))}
              />
            </svg>
          </Box>
          <In at={a + 4} style={abs(560, 860, 640)}>
            <div style={{ textAlign: "center", fontSize: 38, color: C.t2 }}>
              ne gotovu aplikaciju
            </div>
          </In>
        </div>
      )}
      <Layer>
        {[
          [560, 485, b],
          [560, 785, c],
        ].map(([x, y, at], i) => {
          const p = easeOut(prog(frame, at + 5, 10));
          return (
            <path
              key={i}
              d={`M${x} ${y}C700 ${y} 680 ${AI[1]} ${AI[0] - 90} ${AI[1]}`}
              fill="none"
              stroke={C.t3}
              strokeWidth={3}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - p}
              opacity={p > 0 ? 1 : 0}
            />
          );
        })}
        {versions.map((y, i) => {
          const p = easeOut(prog(frame, d + i * 3, 10));
          return (
            <path
              key={i}
              d={`M${AI[0] + 90} ${AI[1]}C1060 ${AI[1]} 1030 ${y + 90} 1160 ${y + 90}`}
              fill="none"
              stroke={C.t2}
              strokeWidth={3}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - p}
              opacity={p > 0 ? 1 : 0}
            />
          );
        })}
      </Layer>
      <Box x={150} y={375} w={410} h={220} at={b} r={22} hot={shared}>
        <div style={{ ...abs(36, 30), fontSize: 58, fontWeight: 700, color: C.acc }}>Podaci</div>
        <svg width={410} height={220} style={{ position: "absolute" }}>
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((k) => (
              <rect
                key={`${r}${k}`}
                x={36 + k * 86}
                y={122 + r * 28}
                width={74 * prog(frame, b + 3 + r * 2 + k, 6)}
                height={16}
                rx={5}
                fill={C.t3}
              />
            )),
          )}
        </svg>
      </Box>
      <Box x={150} y={675} w={410} h={220} at={c} r={22}>
        <div style={{ ...abs(36, 30), fontSize: 58, fontWeight: 700 }}>Ideja</div>
        <div style={{ ...abs(36, 122, 340), fontSize: 30, color: C.t2, lineHeight: 1.35 }}>
          kratak opis šta treba napraviti
        </div>
      </Box>
      {/* "GitHub" is said 23 frames after cue 1, "Claude" 48 frames after cue 2 */}
      <LogoTile
        src="github.png"
        w={150}
        h={140}
        label="GitHub"
        pad={14}
        at={b + 23}
        style={abs(280, 215)}
      />
      <LogoTile src="claude.svg" w={130} h={130} at={c + 48} style={abs(AI[0] - 65, AI[1] + 120)} />
      <In at={b + 6} from={0.5} dy={0} style={abs(AI[0] - 90, AI[1] - 90, 180)}>
        <div
          style={{
            width: 180,
            height: 180,
            borderRadius: 90,
            background: C.s3,
            border: `2px solid ${C.line2}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            fontSize: 38,
            fontWeight: 700,
            lineHeight: 1.1,
          }}
        >
          tvoj
          <br />
          AI
        </div>
      </In>
      {versions.map((y, i) => (
        <Box key={i} x={1160} y={y} w={490} h={180} at={d + i * 3 + 5} r={20} dx={40} dy={0}>
          <svg width={490} height={180} style={{ position: "absolute" }}>
            <rect x={26} y={22} width={120} height={14} rx={7} fill={C.t2} />
            {i === 0 &&
              [0, 1, 2, 3].map((k) => (
                <rect
                  key={k}
                  x={26 + k * 112}
                  y={58}
                  width={100}
                  height={100}
                  rx={10}
                  fill={C.s3}
                />
              ))}
            {i === 1 &&
              [0, 1, 2].map((k) => (
                <g key={k}>
                  <rect x={26} y={54 + k * 38} width={44} height={28} rx={6} fill={C.t3} />
                  <rect
                    x={86}
                    y={62 + k * 38}
                    width={370 - k * 60}
                    height={12}
                    rx={6}
                    fill={C.s3}
                  />
                </g>
              ))}
            {i === 2 && (
              <g>
                <rect x={26} y={56} width={270} height={104} rx={12} fill={C.s3} />
                <path d="M142 86L182 108L142 130Z" fill={C.t2} />
                {[0, 1, 2].map((k) => (
                  <rect
                    key={k}
                    x={316}
                    y={60 + k * 36}
                    width={148}
                    height={24}
                    rx={6}
                    fill={C.s3}
                  />
                ))}
              </g>
            )}
          </svg>
          <div style={{ position: "absolute", right: 24, top: 14 }}>
            <Mono style={{ fontSize: 18, color: C.t3 }}>verzija {i + 1}</Mono>
          </div>
        </Box>
      ))}
    </Stage>
  );
};
