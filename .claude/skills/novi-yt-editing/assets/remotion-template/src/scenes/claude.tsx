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
import { LogoTile } from "./logoTile";

/* ---------- Claude Code: not just answers, does the work ---------- */
export const ClaudeCodeDoes: React.FC<SceneProps> = ({ durationInFrames, cues }) => {
  const frame = useCurrentFrame();
  const [a, b, c, d] = [0, 1, 2, 3].map((i) => cueAt(cues, i));
  const files = [
    { n: "komentari.json", x: 875, y: 465 },
    { n: "filter.py", x: 1195, y: 465 },
    { n: "index.html", x: 875, y: 685 },
    { n: "server.js", x: 1195, y: 685 },
  ];
  // the cursor visits each new file shortly after the "does work" cue
  const stops = [[1440, 880], ...files.map((f) => [f.x + 224, f.y + 98])];
  let cur = stops[0];
  files.forEach((_, i) => {
    const t = easeInOut(prog(frame, c + i * 5 - 5, 7));
    cur = [lerp(cur[0], stops[i + 1][0], t), lerp(cur[1], stops[i + 1][1], t)];
  });
  const lit = frame >= d;
  return (
    <Stage
      durationInFrames={durationInFrames}
      kicker="Alat koji koristi"
      title="Claude Code"
      note="ilustracija"
    >
      <LogoTile src="claude.svg" w={140} h={140} at={a} style={abs(560, 92)} />
      <In at={b} style={abs(150, 380, 460)}>
        <div style={{ opacity: lerp(1, 0.42, prog(frame, c, 10)) }}>
          <div
            style={{
              position: "relative",
              height: 270,
              borderRadius: 40,
              background: C.s2,
              border: `1px solid ${C.line2}`,
            }}
          >
            <svg
              width={460}
              height={330}
              style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
            >
              <path d="M70 268L60 330L140 268Z" fill={C.s2} />
              {[0, 1, 2].map((i) => (
                <rect
                  key={i}
                  x={50}
                  y={66 + i * 56}
                  width={[340, 290, 200][i] * easeOut(prog(frame, b + 3 + i * 3, 8))}
                  height={20}
                  rx={10}
                  fill={C.t3}
                />
              ))}
            </svg>
          </div>
          <div style={{ marginTop: 90, fontSize: 40, fontWeight: 600, textAlign: "center" }}>
            ne samo da odgovara
          </div>
        </div>
      </In>
      <Box
        x={700}
        y={310}
        w={940}
        h={620}
        at={frame >= c - 4 ? c - 4 : a}
        hot={lit}
        dim={frame >= c - 4 ? 1 : 0.55}
        r={26}
      >
        <div style={{ ...abs(40, 30), display: "flex", gap: 18, alignItems: "center" }}>
          <svg width={40} height={32}>
            <rect
              x={2}
              y={2}
              width={36}
              height={24}
              rx={4}
              fill="none"
              stroke={lit ? C.acc : C.t2}
              strokeWidth={3}
            />
            <path d="M12 30H28" stroke={lit ? C.acc : C.t2} strokeWidth={3} />
          </svg>
          <Mono style={{ fontSize: 25, color: lit ? C.acc : C.t2 }}>
            {lit ? "na tvom računaru" : "tvoj računar"}
          </Mono>
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 90,
            height: 1,
            background: C.line,
          }}
        />
      </Box>
      <In at={c - 2} style={abs(1360, 340, 240)}>
        <div style={{ textAlign: "right", fontSize: 32, color: C.t2 }}>radi umesto tebe</div>
      </In>
      {files.map((f, i) => {
        const at = c + i * 5;
        return (
          <Box key={f.n} x={f.x} y={f.y} w={270} h={170} at={at} r={16} level={2}>
            <svg width={270} height={170} style={{ position: "absolute" }}>
              <path d="M24 22H62L80 40V96H24Z" fill={C.s1} stroke={C.t2} strokeWidth={2.5} />
              <path d="M62 22V40H80" fill="none" stroke={C.t2} strokeWidth={2.5} />
              <path
                d="M200 52L214 66L242 34"
                fill="none"
                stroke={C.t1}
                strokeWidth={5}
                strokeLinecap="round"
                strokeDasharray={60}
                strokeDashoffset={60 * (1 - prog(frame, at + 6, 7))}
              />
              <text x={24} y={140} fontFamily={MONO} fontSize={26} fill={C.t1}>
                {f.n}
              </text>
            </svg>
          </Box>
        );
      })}
      {frame >= c - 5 && (
        <Layer>
          <path
            transform={`translate(${cur[0]} ${cur[1]}) scale(2.4)`}
            d="M0 0L0 24L6.5 18L11 28L15.5 26L11 16.5L20 16Z"
            fill={C.t1}
            stroke={C.bg}
            strokeWidth={1.4}
          />
        </Layer>
      )}
    </Stage>
  );
};

/* ---------- model + effort slider ---------- */
const ModelScene: React.FC<SceneProps & { slider: boolean }> = ({
  durationInFrames,
  cues,
  slider,
}) => {
  const frame = useCurrentFrame();
  const [a, b, c] = [0, 1, 2].map((i) => cueAt(cues, i));
  const stops = ["low", "medium", "high", "max"];
  const X = (i: number) => 340 + i * 360;
  const k = back(prog(frame, b, 14));
  const kx = lerp(X(0), X(1), k);
  const on = frame >= b + 6;
  const y = 700;
  return (
    <Stage
      durationInFrames={durationInFrames}
      kicker={slider ? "Claude Code: njegovo podešavanje" : "Claude Code"}
      note={slider && "ilustracija"}
    >
      {!slider && <LogoTile src="claude.svg" w={180} h={180} at={a + 1} style={abs(790, 140)} />}
      <In at={a} from={slider ? 1 : 0.8} style={abs(150, slider ? 190 : 330, 1460)}>
        <div style={{ textAlign: "center" }}>
          <Mono style={{ fontSize: 26, color: C.t3 }}>
            {slider ? "omiljeni model" : "model koji je koristio"}
          </Mono>
          <div style={{ marginTop: 6 }}>
            <Big size={slider ? 210 : 300} color={slider ? C.t1 : C.acc}>
              Opus 5.5
            </Big>
          </div>
        </div>
      </In>
      {slider && (
        <>
          <Box x={190} y={520} w={1380} h={400} at={a + 6} r={30}>
            <div style={abs(44, 34)}>
              <Mono style={{ fontSize: 24, color: C.t3 }}>effort: koliko truda ulaže</Mono>
            </div>
          </Box>
          <In at={a + 8} dy={20}>
            <Layer>
              <rect
                x={X(0)}
                y={y - 8}
                width={X(3) - X(0)}
                height={16}
                rx={8}
                fill={C.bg}
                stroke={C.line2}
              />
              <rect
                x={X(0)}
                y={y - 8}
                width={Math.max(0, kx - X(0))}
                height={16}
                rx={8}
                fill={C.acc}
                opacity={frame >= b ? 1 : 0}
              />
              {stops.map((s, i) => (
                <g key={s}>
                  <circle cx={X(i)} cy={y} r={11} fill={C.s3} stroke={C.line2} strokeWidth={2} />
                  <text
                    x={X(i)}
                    y={y + 92}
                    textAnchor="middle"
                    fontFamily={MONO}
                    fontSize={i === 1 && on ? 40 : 30}
                    fontWeight={i === 1 && on ? 700 : 500}
                    letterSpacing={3}
                    fill={i === 1 && on ? C.acc : C.t3}
                  >
                    {s.toUpperCase()}
                  </text>
                </g>
              ))}
              <circle
                cx={kx}
                cy={y}
                r={38}
                fill={frame >= b ? C.acc : C.t2}
                style={{ filter: frame >= b ? `drop-shadow(0 0 24px ${C.accGlow})` : undefined }}
              />
              <circle cx={kx} cy={y} r={14} fill={C.bg} />
            </Layer>
          </In>
          <In at={c} style={abs(X(1) - 250, 826, 500)}>
            <div style={{ textAlign: "center", fontSize: 44, fontWeight: 600 }}>srednji trud</div>
          </In>
        </>
      )}
    </Stage>
  );
};
export const ClaudeEffort: React.FC<SceneProps> = (p) => <ModelScene {...p} slider />;
export const ClaudeOpus: React.FC<SceneProps> = (p) => <ModelScene {...p} slider={false} />;

/* ---------- Opus as the boss, Sonnet sub-agents as workers ---------- */
export const OpusDelegates: React.FC<SceneProps> = ({ durationInFrames, cues }) => {
  const frame = useCurrentFrame();
  const [a, b, c, d] = [0, 1, 2, 3].map((i) => cueAt(cues, i));
  const AX = [150, 535, 920, 1305];
  const AW = 345;
  const AY = 660;
  const boss = frame >= d;
  return (
    <Stage
      durationInFrames={durationInFrames}
      kicker="Podela posla"
      title={boss ? "Šef i radnici" : "Opus deli posao"}
      note="ilustracija"
    >
      <Layer>
        {/* raw comments streaming into Opus */}
        {Array.from({ length: 30 }, (_, i) => {
          const t = prog(frame, a + i * 0.9, 14);
          if (t >= 1) return null;
          const p0 = [160 + rnd(i) * 150, 300 + rnd(i + 1) * 240];
          const [x, y] = bez([p0, [p0[0] + 220, p0[1]], [450, 390], [620, 390]], easeInOut(t));
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={46}
              height={12}
              rx={6}
              fill={C.t2}
              opacity={prog(frame, a, 6) * (1 - 0.6 * clamp((t - 0.7) / 0.3))}
            />
          );
        })}
        {AX.map((x, i) => {
          const cx = x + AW / 2;
          const p = easeOut(prog(frame, b + i * 2, 10));
          const path = `M880 480C880 580 ${cx} 550 ${cx} ${AY}`;
          return (
            <path
              key={i}
              d={path}
              fill="none"
              stroke={C.line2}
              strokeWidth={3}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - p}
              opacity={p > 0 ? 1 : 0}
            />
          );
        })}
      </Layer>
      <Box x={630} y={300} w={500} h={180} at={a} hot r={24} level={2}>
        <div style={{ ...abs(0, 26, 500), textAlign: "center" }}>
          <Big size={84} color={C.acc}>
            Opus 5.5
          </Big>
          <div style={{ fontSize: 28, color: C.t2, marginTop: 8 }}>
            {boss ? "šef: deli zadatke" : "skida i filtrira komentare"}
          </div>
        </div>
      </Box>
      <LogoTile src="claude.svg" w={130} h={130} at={a + 20} style={abs(815, 150)} />
      {AX.map((x, i) => (
        <Box key={i} x={x} y={AY} w={AW} h={190} at={b + i * 2 + 4} r={20} dy={-40}>
          <div style={{ ...abs(0, 34, AW), textAlign: "center" }}>
            <Big size={58}>Sonnet 5.5</Big>
            <div style={{ fontSize: 27, color: C.t2, marginTop: 14 }}>
              {boss ? "radnik" : frame >= c ? "čisti spam" : "manji i jeftiniji"}
            </div>
          </div>
        </Box>
      ))}
      <Layer>
        {/* work packets go down; spam is knocked out underneath */}
        {Array.from({ length: 24 }, (_, i) => {
          const ag = i % 4;
          const cx = AX[ag] + AW / 2;
          const spam = i % 3 === 0;
          const t = prog(frame, c + i * 0.55, 10);
          const fall = prog(frame, c + i * 0.55 + 10, 12);
          if (t <= 0) return null;
          if (t < 1) {
            const [x, y] = bez(
              [
                [880, 480],
                [880, 580],
                [cx, 550],
                [cx, AY],
              ],
              easeInOut(t),
            );
            return <circle key={i} cx={x} cy={y} r={9} fill={C.t1} />;
          }
          if (!spam) return null;
          const x = cx - 130 + (Math.floor(i / 3) % 4) * 78 + (i % 2) * 20;
          const y = AY + 200 + easeOut(fall) * (40 + rnd(i) * 30);
          return (
            <g
              key={i}
              transform={`translate(${x} ${y}) rotate(${fall * (rnd(i) - 0.5) * 60})`}
              opacity={fall * 0.85}
            >
              <rect x={-36} y={-17} width={72} height={34} rx={8} fill={C.s2} stroke={C.line2} />
              <path d="M-9 -9L9 9M9 -9L-9 9" stroke={C.t2} strokeWidth={4} strokeLinecap="round" />
            </g>
          );
        })}
      </Layer>
      <In at={a + 4} style={abs(150, 580, 300)}>
        <Mono style={{ fontSize: 22, color: C.t3, opacity: 1 - prog(frame, b - 4, 8) }}>
          komentari
        </Mono>
      </In>
      {/* drawn last so the work packets run into the badges; "Sonnet" is said 84 frames after cue 1 */}
      {AX.map((x, i) => (
        <LogoTile
          key={i}
          src="claude.svg"
          w={76}
          h={76}
          at={b + 84 + i * 2}
          style={abs(x + AW / 2 - 38, AY - 58)}
        />
      ))}
      <In at={c + 8} style={abs(630, 962, 500)}>
        <div style={{ textAlign: "center" }}>
          <Mono style={{ fontSize: 22, color: C.t2, fontFamily: MONO }}>spam ispada</Mono>
        </div>
      </In>
    </Stage>
  );
};

/* ---------- who did what: layers built by Claude, three things by Karpathy ---------- */
export const SplitWork: React.FC<SceneProps> = ({ durationInFrames, cues }) => {
  const frame = useCurrentFrame();
  const at = [0, 1, 2, 3, 4, 5].map((i) => cueAt(cues, i));
  const slabs = [
    { t: "Bezbednost", at: at[2], y: 430 },
    { t: "Server", at: at[1], y: 590 },
    { t: "Sajt", at: at[0], y: 750 },
  ];
  const latest = [...slabs].filter((s) => frame >= s.at).sort((x, y) => y.at - x.at)[0];
  const things = [
    { t: "API ključ", s: "kao lozinka za pristup", x: 1030, y: 365, at: at[3], icon: 0 },
    { t: "Server", s: "iznajmio", x: 1345, y: 560, at: at[4], icon: 1 },
    { t: "Domen", s: "kupio adresu sajta", x: 1030, y: 755, at: at[5], icon: 2 },
  ];
  return (
    <Stage durationInFrames={durationInFrames} kicker="Ko je šta uradio">
      <div
        style={{
          ...abs(150, 165, 660),
          height: 110,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 28,
        }}
      >
        <div style={{ width: 110, height: 110 }}>
          <LogoTile src="claude.svg" w={110} h={110} at={at[0] - 20} />
        </div>
        <In at={at[0] - 4}>
          <Big size={90}>Claude</Big>
        </In>
      </div>
      <In at={at[3] - 4} style={abs(970, 175, 670)}>
        <div style={{ textAlign: "center" }}>
          <Big size={90}>Karpati</Big>
        </div>
      </In>
      <Layer>
        <line
          x1={890}
          y1={190}
          x2={890}
          y2={190 + 770 * easeOut(prog(frame, at[0] - 4, 14))}
          stroke={C.line2}
          strokeWidth={2}
        />
      </Layer>
      {slabs.map((s) => {
        const p = prog(frame, s.at, 11);
        const drop = (1 - back(p)) * -150;
        const hot = latest?.t === s.t;
        return (
          <div key={s.t} style={{ opacity: easeOut(p * 1.8), transform: `translateY(${drop}px)` }}>
            <Layer>
              <path
                d={`M200 ${s.y}L260 ${s.y - 46}H760L700 ${s.y}Z`}
                fill={C.s3}
                stroke={hot ? C.acc : C.line2}
                strokeWidth={2}
              />
              <path
                d={`M700 ${s.y}L760 ${s.y - 46}V${s.y + 64}L700 ${s.y + 110}Z`}
                fill={C.s1}
                stroke={hot ? C.acc : C.line2}
                strokeWidth={2}
              />
              <rect
                x={200}
                y={s.y}
                width={500}
                height={110}
                fill={C.s2}
                stroke={hot ? C.acc : C.line2}
                strokeWidth={2}
              />
              <text
                x={450}
                y={s.y + 74}
                textAnchor="middle"
                fontFamily={INTER}
                fontSize={52}
                fontWeight={600}
                fill={hot ? C.acc : C.t1}
              >
                {s.t}
              </text>
            </Layer>
          </div>
        );
      })}
      <In at={at[0] + 4} style={abs(150, 900, 660)}>
        <div style={{ textAlign: "center", fontSize: 32, color: C.t2 }}>
          napravio, podesio i sredio
        </div>
      </In>
      {things.map((o) => (
        <In key={o.t} at={o.at} from={0.7} style={abs(o.x - 40, o.y - 90, 340)}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <svg
              width={150}
              height={110}
              viewBox="0 0 150 110"
              fill="none"
              stroke={C.t1}
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {o.icon === 0 && (
                <>
                  <circle cx={42} cy={55} r={30} />
                  <circle cx={35} cy={55} r={7} />
                  <path d="M72 55H138M120 55V80M138 55V74" />
                </>
              )}
              {o.icon === 1 && (
                <>
                  {[10, 44, 78].map((y) => (
                    <g key={y}>
                      <rect x={22} y={y} width={106} height={28} rx={7} fill={C.s2} />
                      <circle cx={40} cy={y + 14} r={3} />
                      <path d={`M86 ${y + 14}H112`} />
                    </g>
                  ))}
                </>
              )}
              {o.icon === 2 && (
                <>
                  <circle cx={75} cy={55} r={46} />
                  <ellipse cx={75} cy={55} rx={20} ry={46} />
                  <path d="M30 55H120M38 30H112M38 80H112" strokeWidth={3} />
                </>
              )}
            </svg>
            <div style={{ fontSize: 48, fontWeight: 600, marginTop: 14, whiteSpace: "nowrap" }}>
              {o.t}
            </div>
            <div style={{ fontSize: 29, color: C.t2, marginTop: 4, whiteSpace: "nowrap" }}>
              {o.s}
            </div>
          </div>
        </In>
      ))}
    </Stage>
  );
};

/* ---------- weeks squashed into a few hours ---------- */
export const WeeksHours: React.FC<SceneProps> = ({ durationInFrames, cues }) => {
  const frame = useCurrentFrame();
  const [a, b] = [cueAt(cues, 0), cueAt(cues, 1)];
  const DAYS = ["P", "U", "S", "Č", "P", "S", "N"];
  const squash = (i: number) => easeInOut(prog(frame, b - 4 + (i % 7) * 0.5, 12));
  const after = frame >= b;
  return (
    <Stage durationInFrames={durationInFrames} kicker="Isti posao" note="ilustracija">
      <In at={a} style={abs(150, 170, 1460)}>
        <div
          style={{ textAlign: "center", fontSize: 66, fontWeight: 600, color: after ? C.t3 : C.t1 }}
        >
          Ranije: <span style={{ textDecoration: after ? "line-through" : "none" }}>nedeljama</span>
        </div>
      </In>
      <Layer>
        {DAYS.map((d, i) => (
          <text
            key={i}
            x={398 + i * 160}
            y={338}
            textAnchor="middle"
            fontFamily={MONO}
            fontSize={24}
            fill={C.t3}
            opacity={prog(frame, a, 8) * (1 - prog(frame, b - 4, 6))}
          >
            {d}
          </text>
        ))}
        {Array.from({ length: 28 }, (_, i) => {
          const p = prog(frame, a + i * 1.1, 8);
          if (p <= 0) return null;
          const m = squash(i);
          if (m >= 1) return null;
          const x = lerp(328 + (i % 7) * 160, 860, m);
          const y = lerp(364 + Math.floor(i / 7) * 140, 620, m);
          const w = lerp(140, 40, m);
          const h = lerp(120, 40, m);
          return (
            <g key={i} opacity={easeOut(p) * (1 - clamp((m - 0.7) / 0.3))}>
              <rect
                x={x}
                y={y + (1 - back(p)) * 30}
                width={w}
                height={h}
                rx={14}
                fill={C.s2}
                stroke={C.line2}
              />
              <rect
                x={x + w * 0.16}
                y={y + h * 0.62 + (1 - back(p)) * 30}
                width={w * 0.68 * prog(frame, a + i * 1.1 + 4, 8)}
                height={h * 0.09}
                rx={4}
                fill={C.t3}
              />
            </g>
          );
        })}
      </Layer>
      <In at={b + 4} from={0.55} dy={0} style={abs(150, 340, 1460)}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 60, color: C.t2, fontWeight: 500 }}>Sada:</div>
          <Big
            size={270}
            color={C.acc}
            style={{
              textShadow: `0 0 70px ${C.accSoft}`,
              display: "block",
              marginTop: 20,
              letterSpacing: "-0.015em",
              wordSpacing: "0.04em",
            }}
          >
            par sati
          </Big>
        </div>
      </In>
      <Layer>
        {[0, 1, 2].map((i) => {
          const p = back(prog(frame, b + 7 + i * 3, 9));
          return (
            <rect
              key={i}
              x={662 + i * 156}
              y={810}
              width={124 * Math.max(0, p)}
              height={18}
              rx={9}
              fill={C.t2}
              opacity={prog(frame, b + 7 + i * 3, 6)}
            />
          );
        })}
      </Layer>
    </Stage>
  );
};
