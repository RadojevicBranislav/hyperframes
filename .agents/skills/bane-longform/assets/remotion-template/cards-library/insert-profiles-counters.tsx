import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Cursor, Mascot, MASCOT_H, Wallpaper, clamp, track } from "./common";

const FPS = 30;
const CW = 830;
const CH = 430;
const PX = 7; // mascot pixel size (world px)
type Id = "ig" | "tt" | "fb" | "yt";
const CARDS: Record<Id, { x: number; y: number }> = {
  ig: { x: 100, y: 60 },
  tt: { x: 990, y: 60 },
  fb: { x: 100, y: 590 },
  yt: { x: 990, y: 590 },
};
const ORDER: Id[] = ["ig", "tt", "fb", "yt"];
const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

export type Anch1 = { ig: number; tt: number; fb: number; yt: number };

const Count = ({
  t0,
  t,
  to,
  fmt,
  final,
}: {
  t0: number;
  t: number;
  to: number;
  fmt: (v: number) => string;
  final: string;
}) => {
  const p = interpolate(t, [t0, t0 + 1.3], [0, 1], clamp);
  const e = 1 - Math.pow(1 - p, 3);
  const pulse = p > 0 && p < 1 ? 1 + 0.04 * Math.sin(p * Math.PI) : 1;
  return (
    <span style={{ display: "inline-block", transform: `scale(${pulse})` }}>
      {t < t0 ? "0" : p >= 1 ? final : fmt(to * e)}
    </span>
  );
};

const kfmt = (v: number) =>
  v >= 1000 ? (v / 1000).toFixed(v >= 100000 ? 0 : 1) + "K" : String(Math.round(v));

const Shell = ({
  id,
  active,
  children,
  light,
  title,
}: {
  id: Id;
  active: number;
  children: React.ReactNode;
  light?: boolean;
  title: string;
}) => (
  <div
    style={{
      position: "absolute",
      left: CARDS[id].x,
      top: CARDS[id].y,
      width: CW,
      height: CH,
      borderRadius: 22,
      overflow: "hidden",
      background: light ? "#ffffff" : "#0d1117",
      color: light ? "#111" : "#fff",
      fontFamily: FONT,
      boxShadow: `0 30px 70px rgba(0,0,0,.55), 0 0 0 ${2 + active * 4}px rgba(32,211,194,${0.15 + active * 0.85})`,
    }}
  >
    <div
      style={{
        height: 52,
        background: light ? "#eef0f3" : "#161b22",
        display: "flex",
        alignItems: "center",
        padding: "0 20px",
        gap: 10,
        font: `600 22px ${FONT}`,
        color: light ? "#4b5563" : "#9aa4b2",
      }}
    >
      <i style={{ width: 13, height: 13, borderRadius: 7, background: "#ff5f57" }} />
      <i style={{ width: 13, height: 13, borderRadius: 7, background: "#febc2e" }} />
      <i style={{ width: 13, height: 13, borderRadius: 7, background: "#28c840" }} />
      <span style={{ marginLeft: 14 }}>{title}</span>
    </div>
    <div style={{ padding: "22px 34px" }}>{children}</div>
  </div>
);

export const Insert1 = ({ a, dur }: { a: Anch1; dur: number }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const act = (id: Id) => interpolate(t, [a[id] - 0.1, a[id] + 0.25], [0, 1], clamp);
  const centre = (id: Id) => [CARDS[id].x + CW - 150, CARDS[id].y + 240];
  const cam = (id: Id) => [CARDS[id].x + CW / 2, CARDS[id].y + 190, 2.0];

  // camera keys: overview -> push to each card as it is named -> pull back to all four
  const keys: { t: number; v: number[] }[] = [{ t: 0, v: [960, 540, 1.0] }];
  ORDER.forEach((id, i) => {
    const hold = i === 0 ? [960, 540, 1.0] : cam(ORDER[i - 1]);
    keys.push({ t: Math.max(keys[keys.length - 1].t + 0.01, a[id] - 0.75), v: hold });
    keys.push({ t: a[id] + 0.1, v: cam(id) });
  });
  keys.push({ t: dur - 1.3, v: cam("yt") });
  keys.push({ t: dur - 0.1, v: [960, 540, 1.0] });
  const [cx, cy, z] = track(keys, t);

  // cursor: the user. Enters from off-screen, clicks each card just before its name is spoken
  const ck: { t: number; v: number[] }[] = [{ t: 0, v: [-120, 700] }];
  ORDER.forEach((id) => {
    const [x, y] = centre(id);
    ck.push({ t: a[id] - 0.35, v: [x - 30, y + 40] });
    ck.push({ t: a[id] - 0.02, v: [x - 30, y + 40] });
  });
  const [cux, cuy] = track(ck, t);
  const push = Math.max(
    ...ORDER.map((id) => interpolate(Math.abs(t - (a[id] - 0.05)), [0, 0.12], [1, 0], clamp)),
  );

  // mascot: the software. Hops card to card, lands on the top edge and starts the count
  const land = ORDER.map((id) => a[id] + 0.05);
  const hopT = 0.55;
  const stand = (i: number) => ({ x: CARDS[ORDER[i]].x + 120, y: CARDS[ORDER[i]].y });
  let mx = stand(0).x;
  let my = stand(0).y;
  let squash = 0;
  let look = 1;
  ORDER.forEach((_, i) => {
    const to = stand(i);
    const from = i === 0 ? to : stand(i - 1);
    const t0 = land[i] - hopT;
    if (t >= t0 && t <= land[i]) {
      const p = (t - t0) / hopT;
      mx = from.x + (to.x - from.x) * p;
      my = from.y + (to.y - from.y) * p - Math.sin(p * Math.PI) * (i === 0 ? 70 : 200);
      look = to.x - from.x >= 0 ? 1 : -1;
    } else if (t > land[i]) {
      mx = to.x;
      my = to.y;
      squash = Math.max(squash, interpolate(t - land[i], [0, 0.08, 0.3], [1, 0.4, 0], clamp));
    }
  });
  const mH = MASCOT_H * PX;
  const big = { font: `800 78px/1 ${FONT}`, letterSpacing: -1 } as const;
  const lbl = (light: boolean) => ({ font: `500 24px ${FONT}`, color: light ? "#555" : "#9aa4b2" });

  return (
    <AbsoluteFill style={{ background: "#0b0d24", overflow: "hidden" }}>
      <Wallpaper />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1920,
          height: 1080,
          transformOrigin: "0 0",
          transform: `translate(${960 - cx * z}px, ${540 - cy * z}px) scale(${z})`,
        }}
      >
        <Shell id="ig" active={act("ig")} title="Instagram - orca.ai.bane">
          <div style={{ font: `700 36px/1.2 ${FONT}` }}>Bane | AI Automation | ChatGPT</div>
          <div style={{ display: "flex", gap: 54, marginTop: 14 }}>
            <div>
              <div style={big}>374</div>
              <div style={lbl(false)}>posts</div>
            </div>
            <div>
              <div style={{ ...big, color: "#20d3c2" }}>
                <Count t0={a.ig + 0.05} t={t} to={109000} fmt={kfmt} final="109K" />
              </div>
              <div style={lbl(false)}>followers</div>
            </div>
            <div>
              <div style={big}>42</div>
              <div style={lbl(false)}>following</div>
            </div>
          </div>
          <div style={{ font: `400 26px/1.4 ${FONT}`, marginTop: 16, color: "#d6dbe3" }}>
            AI automatizacija @orca.ai.studio
            <br />
            Učim vas kako da koristite AI
          </div>
        </Shell>
        <Shell id="tt" active={act("tt")} title="TikTok - aiautomationorca">
          <div style={{ font: `700 36px/1.2 ${FONT}` }}>AI i Automatizacije</div>
          <div style={{ font: `400 24px ${FONT}`, color: "#9aa4b2" }}>aiautomationorca</div>
          <div style={{ display: "flex", gap: 54, marginTop: 14 }}>
            <div>
              <div style={big}>5</div>
              <div style={lbl(false)}>Following</div>
            </div>
            <div>
              <div style={{ ...big, color: "#20d3c2" }}>
                <Count t0={a.tt + 0.05} t={t} to={43600} fmt={kfmt} final="43.6K" />
              </div>
              <div style={lbl(false)}>Followers</div>
            </div>
            <div>
              <div style={big}>364.5K</div>
              <div style={lbl(false)}>Likes</div>
            </div>
          </div>
          <div style={{ font: `400 26px/1.4 ${FONT}`, marginTop: 16, color: "#d6dbe3" }}>
            Pomažemo biznisima u integraciji AI tehnologija
          </div>
        </Shell>
        <Shell id="fb" active={act("fb")} light title="Facebook - Branislav Radojević">
          <div style={{ font: `800 44px/1.2 ${FONT}` }}>Branislav Radojević</div>
          <div style={{ display: "flex", gap: 40, marginTop: 14, alignItems: "flex-end" }}>
            <div>
              <div style={{ ...big, color: "#0f9d8f" }}>
                <Count t0={a.fb + 0.05} t={t} to={10000} fmt={kfmt} final="10K" />
              </div>
              <div style={lbl(true)}>followers</div>
            </div>
            <div>
              <div style={big}>0</div>
              <div style={lbl(true)}>following</div>
            </div>
          </div>
          <div style={{ font: `400 28px/1.5 ${FONT}`, marginTop: 16, color: "#333" }}>
            AI automatizacija
            <br />
            Pomažem biznisima da uvedem AI
            <br />
            <b>Digital creator</b>
          </div>
        </Shell>
        <Shell id="yt" active={act("yt")} title="YouTube Studio">
          <div style={{ font: `700 34px ${FONT}` }}>Аналитика канала</div>
          <div style={{ font: `400 26px ${FONT}`, color: "#aaa", marginTop: 6 }}>
            Тренутно прати
          </div>
          <div style={{ ...big, fontSize: 118, marginTop: 6, color: "#20d3c2" }}>
            <Count
              t0={a.yt + 0.05}
              t={t}
              to={1535}
              fmt={(v) => String(Math.round(v)).replace(/(\d)(?=(\d{3})$)/, "$1.")}
              final="1.535"
            />
          </div>
          <div style={{ font: `500 28px ${FONT}`, color: "#3ddc84", marginTop: 6 }}>
            +137 у протеклих 28 дана
          </div>
        </Shell>
        <div style={{ position: "absolute", left: mx - (9 * PX) / 2, top: my - mH }}>
          <Mascot px={PX} look={look} squash={squash} />
        </div>
        <Cursor x={cux} y={cuy} push={push} />
      </div>
    </AbsoluteFill>
  );
};
