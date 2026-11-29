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
import { MONO } from "./fonts";
import { LogoTile } from "./logoTile";

/* ---------- hook: three credentials ---------- */
const Glyph: React.FC<{ kind: number; color: string }> = ({ kind, color }) => (
  <svg
    width={96}
    height={96}
    viewBox="0 0 96 96"
    fill="none"
    stroke={color}
    strokeWidth={4}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {kind === 0 && (
      <>
        <path
          d="M48 20L22 66M48 20L74 66M22 66H74M48 20V50M22 66L48 50L74 66"
          strokeOpacity={0.5}
        />
        {[
          [48, 18],
          [20, 68],
          [76, 68],
          [48, 50],
        ].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r={9} fill={C.s2} />
        ))}
      </>
    )}
    {kind === 1 && (
      <>
        <path d="M30 80L42 16M66 80L54 16" />
        <path d="M48 72V62M48 50V42M48 30V24" />
        <circle cx={48} cy={52} r={40} strokeOpacity={0.25} />
      </>
    )}
    {kind === 2 && <path d="M30 30L12 48L30 66M66 30L84 48L66 66M56 18L40 78" />}
  </svg>
);

export const HookCreds: React.FC<SceneProps> = ({ durationInFrames, cues }) => {
  const frame = useCurrentFrame();
  const items = [
    {
      tag: "OSNIVAČKI TIM",
      name: "OpenAI",
      text: "Među osnivačima firme koja je napravila ChatGPT",
    },
    { tag: "VEŠTAČKA INTELIGENCIJA", name: "Tesla", text: "Vodio veštačku inteligenciju u Tesli" },
    {
      tag: "NOVI IZRAZ",
      name: "vibe coding",
      text: "Izmislio izraz koji danas koriste za ovakvo programiranje",
    },
  ];
  items[2].text = "Izmislio izraz „vibe coding”";
  const lastOn = frame >= cueAt(cues, 2);
  return (
    <Stage durationInFrames={durationInFrames} kicker="Ovaj čovek" title="Tri stvari iz biografije">
      {items.map((it, i) => {
        const at = cueAt(cues, i);
        const hot = i === 2 && frame >= at;
        const dim = i < 2 ? lerp(1, 0.55, lastOn ? prog(frame, cueAt(cues, 2), 10) : 0) : 1;
        return (
          <React.Fragment key={it.name}>
            {/* empty slot waits on the grid */}
            <div
              style={{
                ...abs(150 + i * 500, 360, 470),
                height: 470,
                borderRadius: 24,
                border: `1px dashed ${C.line}`,
                opacity: frame >= at ? 0 : 1,
              }}
            />
            <Box
              x={150 + i * 500}
              y={360}
              w={470}
              h={470}
              at={at}
              hot={hot}
              dim={dim}
              r={24}
              dy={60}
            >
              {/* logos pop on the spoken word (OpenAI at scene start, Tesli 95) */}
              {i === 0 && (
                <div style={{ ...abs(36, 34), display: "flex", gap: 20 }}>
                  <LogoTile src="openai.png" w={136} h={136} at={at + 2} />
                </div>
              )}
              {i === 1 && (
                <LogoTile
                  src="tesla.png"
                  w={136}
                  h={136}
                  at={at + 33}
                  pad={14}
                  style={abs(36, 34)}
                />
              )}
              {i === 2 && (
                <div style={abs(40, 40)}>
                  <Glyph kind={i} color={hot ? C.acc : C.t2} />
                </div>
              )}
              <div style={abs(40, 196, 400)}>
                <Mono style={{ fontSize: 21, color: C.t3 }}>{it.tag}</Mono>
              </div>
              <div style={abs(38, 240, 410)}>
                <Big
                  size={i === 2 ? 74 : 100}
                  color={hot ? C.acc : C.t1}
                  style={{ whiteSpace: "nowrap", lineHeight: "104px" }}
                >
                  {it.name}
                </Big>
              </div>
              <div style={{ ...abs(40, 368, 390), fontSize: 31, lineHeight: 1.32, color: C.t2 }}>
                {it.text}
              </div>
            </Box>
          </React.Fragment>
        );
      })}
    </Stage>
  );
};

/* ---------- hook: two hours ---------- */
export const HookTwoHours: React.FC<SceneProps> = ({ durationInFrames, cues }) => {
  const frame = useCurrentFrame();
  const [a, b, c] = [cueAt(cues, 0), cueAt(cues, 1), cueAt(cues, 2)];
  const ring = easeInOut(prog(frame, c, 18));
  const R = 270;
  const len = 2 * Math.PI * R;
  const cy = 648;
  return (
    <Stage durationInFrames={durationInFrames} kicker="Jednog dana">
      <In at={a} style={abs(150, 160, 1460)}>
        <div
          style={{
            textAlign: "center",
            fontSize: 58,
            fontWeight: 600,
            color: frame >= b ? C.t3 : C.t1,
          }}
        >
          Iznervirao se na YouTube
        </div>
      </In>
      <In at={b} style={abs(150, 246, 1460)}>
        <div
          style={{ textAlign: "center", fontSize: 72, fontWeight: 700, letterSpacing: "-0.02em" }}
        >
          i napravio svoj.
        </div>
      </In>
      <LogoTile src="youtube.png" w={270} h={210} at={a + 19} style={abs(215, cy - 105)} />
      <Layer>
        <circle cx={880} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth={14} />
        {Array.from({ length: 60 }, (_, i) => {
          const t = (i / 60) * Math.PI * 2;
          const on = i / 60 <= ring && frame >= c;
          return (
            <line
              key={i}
              x1={880 + Math.sin(t) * (R + 24)}
              y1={cy - Math.cos(t) * (R + 24)}
              x2={880 + Math.sin(t) * (R + (i % 5 ? 36 : 48))}
              y2={cy - Math.cos(t) * (R + (i % 5 ? 36 : 48))}
              stroke={on ? C.t2 : C.line2}
              strokeWidth={2}
            />
          );
        })}
        {frame >= c && (
          <circle
            cx={880}
            cy={cy}
            r={R}
            fill="none"
            stroke={C.acc}
            strokeWidth={14}
            strokeLinecap="round"
            strokeDasharray={`${len * ring} ${len}`}
            transform={`rotate(-90 880 ${cy})`}
            style={{ filter: `drop-shadow(0 0 18px ${C.accGlow})` }}
          />
        )}
      </Layer>
      <In at={c} from={0.7} dy={0} style={abs(580, cy - 210, 600)}>
        <div style={{ textAlign: "center" }}>
          <Big size={320} color={C.acc} style={{ textShadow: `0 0 60px ${C.accSoft}` }}>
            2
          </Big>
          <div style={{ fontSize: 74, fontWeight: 600, marginTop: -18 }}>sata</div>
        </div>
      </In>
    </Stage>
  );
};

/* ---------- biography timeline ---------- */
const BIO = [
  { year: "1986.", pre: "", text: "Rođen u Bratislavi", short: "1986" },
  { year: "15", pre: "sa", text: "godina seli se u Kanadu", short: "Kanada" },
  {
    year: "PhD",
    pre: "Stanford",
    text: "Doktorat na temu veštačke inteligencije",
    short: "Stanford",
  },
  { year: "2015.", pre: "", text: "OpenAI: jedan od prvih ljudi", short: "2015" },
  {
    year: "2017.",
    pre: "Tesla",
    text: "AI za Autopilot, odgovara direktno Elonu Masku",
    short: "2017",
  },
  { year: "2025.", pre: "početak", text: "Smišlja izraz „vibe coding”", short: "2025" },
  { year: "2026.", pre: "maj", text: "Radi u Anthropic-u, firmi koja pravi Claude", short: "2026" },
];

const Timeline: React.FC<SceneProps & { start: number }> = ({ durationInFrames, cues, start }) => {
  const frame = useCurrentFrame();
  const GAP = 600;
  const atOf = (i: number) => (i < start ? -100 : i - start < cues.length ? cues[i - start] : 1e9);
  // camera position in node units; it starts moving 4 frames before the node lands
  let cam = start === 0 ? 0 : start - 1;
  for (let i = Math.max(1, start); i < BIO.length; i++)
    cam += easeInOut(prog(frame, atOf(i) - 4, 16));
  let current = -1;
  BIO.forEach((_, i) => {
    if (frame >= atOf(i)) current = i;
  });
  const lineY = 640;
  const X = (i: number) => 880 + (i - cam) * GAP;
  return (
    <Stage durationInFrames={durationInFrames} kicker="Biografija" title="Andrej Karpati">
      <Layer>
        <line x1={-100} y1={lineY} x2={1690} y2={lineY} stroke={C.line} strokeWidth={3} />
        <line
          x1={Math.min(X(0), 1690)}
          y1={lineY}
          x2={clamp(X(cam), -100, 1690)}
          y2={lineY}
          stroke={C.t3}
          strokeWidth={3}
        />
        {Array.from({ length: 56 }, (_, k) => {
          const x = X(k / 8);
          return x > 0 && x < 1680 ? (
            <line
              key={k}
              x1={x}
              y1={lineY + 14}
              x2={x}
              y2={lineY + 26}
              stroke={C.line2}
              strokeWidth={2}
            />
          ) : null;
        })}
      </Layer>
      {BIO.map((n, i) => {
        const at = atOf(i);
        const x = X(i);
        if (frame < at || x < -200 || x > 1900) return null;
        const hot = i === current;
        const fade = clamp((x - 120) / 300) * (hot ? 1 : 0.5);
        const drop = back(prog(frame, at, 10));
        return (
          <div key={n.year} style={{ opacity: fade }}>
            {n.short === "Stanford" && (
              <LogoTile
                src="stanford.svg"
                w={130}
                h={140}
                at={at + 6}
                to={atOf(i + 1) - 2}
                style={abs(x - 65, 200)}
              />
            )}
            {/* "OpenAI-u" is said 88 frames after its node lands */}
            {n.short === "2015" && (
              <LogoTile src="openai.png" w={140} h={140} at={at + 88} style={abs(x - 70, 200)} />
            )}
            <In at={at} dy={40} style={abs(x - 280, 316, 560)}>
              <div
                style={{
                  textAlign: "center",
                  height: 262,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                }}
              >
                <div style={{ height: 40 }}>
                  <Mono style={{ fontSize: 30, color: C.t2 }}>{n.pre}</Mono>
                </div>
                <Big
                  size={190}
                  color={hot ? C.acc : C.t1}
                  style={{ textShadow: hot ? `0 0 50px ${C.accSoft}` : undefined }}
                >
                  {n.year}
                </Big>
              </div>
            </In>
            <Layer>
              <line
                x1={x}
                y1={lineY}
                x2={x}
                y2={lineY + 60 * easeOut(prog(frame, at + 3, 8))}
                stroke={hot ? C.acc : C.line2}
                strokeWidth={2}
              />
              <circle
                cx={x}
                cy={lineY}
                r={17 * drop}
                fill={hot ? C.acc : C.s3}
                stroke={hot ? C.acc : C.line2}
                strokeWidth={3}
                style={{ filter: hot ? `drop-shadow(0 0 16px ${C.accGlow})` : undefined }}
              />
            </Layer>
            <In at={at + 4} style={abs(x - 250, 720, 500)}>
              <div style={{ textAlign: "center", fontSize: 40, lineHeight: 1.3, fontWeight: 500 }}>
                {n.text}
              </div>
            </In>
          </div>
        );
      })}
      {/* overview rail: where we are in the life story */}
      <Layer>
        {BIO.map((n, i) => {
          const x = 280 + i * 200;
          const on = i <= current;
          return (
            <g key={n.short}>
              <rect x={x - 80} y={922} width={160} height={5} rx={3} fill={on ? C.t2 : C.s3} />
              <text
                x={x}
                y={966}
                textAnchor="middle"
                fontFamily={MONO}
                fontSize={20}
                letterSpacing={2}
                fill={i === current ? C.t1 : C.t3}
              >
                {n.short.toUpperCase()}
              </text>
            </g>
          );
        })}
      </Layer>
    </Stage>
  );
};
export const BioTimeline: React.FC<SceneProps> = (p) => <Timeline {...p} start={0} />;
export const BioAnthropic: React.FC<SceneProps> = (p) => <Timeline {...p} start={6} />;

/* ---------- vibe coding: words become code ---------- */
const CODE: [number, string, string][] = [
  [0, "function", " Recepti({ lista }) {"],
  [1, "const", ' [trazi, setTrazi] = useState("");'],
  [1, "const", " nadjeni = lista.filter((r) =>"],
  [2, "", "r.ime.includes(trazi));"],
  [1, "return", " ("],
  [2, "", "<main>"],
  [3, "", "<Pretraga onChange={setTrazi} />"],
  [3, "", "<Mreza stavke={nadjeni} />"],
  [2, "", "</main>"],
  [1, "", ");"],
  [0, "", "}"],
];

export const VibeWordsCode: React.FC<SceneProps> = ({ durationInFrames, cues }) => {
  const frame = useCurrentFrame();
  const [a, b] = [cueAt(cues, 0), cueAt(cues, 1)];
  const words = "Napravi mi sajt sa receptima koji se lako pretražuje.";
  const typed = Math.floor(
    clamp((frame - a - 4) / Math.max(12, Math.min(48, b - a - 8))) * words.length,
  );
  const blink = Math.floor(frame / 15) % 2 === 0;
  return (
    <Stage
      durationInFrames={durationInFrames}
      kicker="Vibe coding"
      title="Opišeš rečima, AI piše kod"
      note="ilustracija"
    >
      <Box x={150} y={350} w={560} h={470} at={a}>
        <div style={abs(40, 34)}>
          <Mono style={{ fontSize: 22, color: C.t3 }}>Ti: rečima</Mono>
        </div>
        <div style={{ ...abs(40, 104, 480), fontSize: 52, lineHeight: 1.34, fontWeight: 500 }}>
          {words.slice(0, typed)}
          <span
            style={{
              display: "inline-block",
              width: 5,
              height: 52,
              marginLeft: 6,
              verticalAlign: -8,
              background: frame < b ? C.acc : C.t3,
              opacity: blink || typed < words.length ? 1 : 0,
            }}
          />
        </div>
      </Box>
      <Box
        x={880}
        y={300}
        w={770}
        h={640}
        at={frame >= b - 2 ? b - 2 : a + 6}
        dim={frame >= b ? 1 : 0.5}
      >
        <div style={abs(40, 30)}>
          <Mono style={{ fontSize: 22, color: C.t3 }}>AI: kodom</Mono>
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 80,
            height: 1,
            background: C.line,
          }}
        />
        {CODE.map(([ind, kw, rest], i) => {
          const at = b + i * 1.4;
          const p = prog(frame, at, 6);
          return (
            <div
              key={i}
              style={{
                ...abs(40 + ind * 36, 110 + i * 46),
                fontFamily: MONO,
                fontSize: 27,
                whiteSpace: "pre",
                clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`,
                color: C.t2,
              }}
            >
              <span style={{ color: C.t1, fontWeight: 700 }}>{kw}</span>
              {rest}
            </div>
          );
        })}
      </Box>
      <Layer>
        {Array.from({ length: 26 }, (_, i) => {
          const t = prog(frame, b - 4 + i * 0.35, 11);
          if (t <= 0 || t >= 1) return null;
          const path = [
            [690, 460 + rnd(i) * 200],
            [800, 400 + rnd(i) * 200],
            [780, 400 + rnd(i + 9) * 400],
            [940, 420 + rnd(i + 3) * 430],
          ];
          const [x, y] = bez(path, easeInOut(t));
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={22 + rnd(i + 5) * 30}
              height={8}
              rx={4}
              fill={C.acc}
              opacity={Math.sin(Math.PI * t)}
            />
          );
        })}
        <g opacity={easeOut(prog(frame, b - 2, 8))}>
          <circle
            cx={795}
            cy={585}
            r={46}
            fill={C.s3}
            stroke={C.acc}
            strokeWidth={2}
            style={{ filter: `drop-shadow(0 0 18px ${C.accGlow})` }}
          />
          <path
            d={`M773 585H815M798 567L817 585L798 603`}
            fill="none"
            stroke={C.acc}
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </Layer>
    </Stage>
  );
};
