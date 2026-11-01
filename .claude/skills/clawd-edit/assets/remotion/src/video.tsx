import { Audio, Video } from "@remotion/media";
import { useEffect, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./captions.json";
import E from "./events.json";

const FPS = 30;
export const DURATION_FRAMES = E.frames;
const ROYAL = "#2F5BFF";
const INK = "#0A0F2C";
const CARD = { x: 54, y: 150, w: 972 };
const CARD_H = Math.round((CARD.w * 9) / 16);
const SPK = { x: 54, y: 870, w: 972, h: 1050 };
const PUNCH = 1.06; // alternate zoom at jump cuts (1 = off)
const FACE = { x: 540, y: 900 };

const useFonts = () => {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const faces = [
      new FontFace("Montserrat", `url(${staticFile("fonts/Montserrat-ExtraBold.ttf")})`, {
        weight: "800",
      }),
    ];
    Promise.all(faces.map((f) => f.load())).then((loaded) => {
      loaded.forEach((f) => document.fonts.add(f));
      continueRender(handle);
    });
  }, [handle]);
};

// 1 while the animation card is open (split), 0 while the speaker is full frame
const splitAmount = (t: number) =>
  interpolate(t, E.split_keys, [1, 1, 0, 0, 1, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

const Caption = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const p = splitAmount(t);
  const w = captions.find((c) => t >= c.start && t < c.show_until);
  if (!w) return null;
  const word = w.text;
  const size = word.length > 11 ? 84 : word.length > 8 ? 98 : 114;
  const pop = interpolate(frame - w.start * FPS, [0, 4], [0.88, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const split = p > 0.5;
  const y = split ? CARD.y + CARD_H + (SPK.y - (CARD.y + CARD_H)) / 2 : 1250;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        translate: "0 -50%",
        textAlign: "center",
        fontFamily: "Montserrat, sans-serif",
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1,
        scale: pop,
        padding: "0 60px",
        whiteSpace: "nowrap",
        color: split ? INK : "#FFD400",
        WebkitTextStroke: split ? "0px" : "14px #000",
        paintOrder: "stroke fill",
        textShadow: split ? "none" : "0 6px 10px rgba(0,0,0,.5)",
      }}
    >
      {word}
    </div>
  );
};

const Sfx = () => (
  <>
    {(E.sfx as Array<[number, string, number]>).map(([at, name, vol], i) => (
      <Sequence
        key={i}
        from={Math.round(at * FPS)}
        durationInFrames={Math.round(3.4 * FPS)}
        layout="none"
      >
        <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
      </Sequence>
    ))}
  </>
);

export const SsTv = () => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const p = splitAmount(t);
  const mix = (a: number, b: number) => a + (b - a) * p;
  const sx = mix(0, SPK.x);
  const sy = mix(0, SPK.y);
  const sw = mix(1080, SPK.w);
  const sh = mix(1920, SPK.h);
  const joinsPassed = (E.joins as number[]).filter((j) => t >= j - 1e-6).length;
  const punch = joinsPassed % 2 === 1 ? PUNCH : 1;
  const base = 1;
  const sc = base * punch;
  const tx = mix(0, -54) + base * FACE.x * (1 - punch);
  const ty = mix(0, -600) + base * FACE.y * (1 - punch);
  const radius = mix(0, 46);
  return (
    <AbsoluteFill
      style={{ background: "linear-gradient(165deg, #F6F8FC 0%, #E6EBF5 55%, #DCE3F1 100%)" }}
    >
      <div style={{ position: "absolute", inset: 0, opacity: 1 - p, backgroundColor: "#070B24" }} />
      <div
        style={{
          position: "absolute",
          left: CARD.x,
          top: CARD.y - (1 - p) * 120,
          width: CARD.w,
          height: CARD_H,
          opacity: p,
          borderRadius: 30,
          overflow: "hidden",
          boxShadow: `0 0 0 4px ${ROYAL}, 0 22px 60px rgba(20,30,80,.35)`,
          backgroundColor: "#F3EBDC",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1920,
            height: 1080,
            transformOrigin: "0 0",
            transform: `scale(${CARD.w / 1920})`,
          }}
        >
          <Video
            src={staticFile("media/clawd-tv.mp4")}
            muted
            style={{ width: 1920, height: 1080 }}
            objectFit="cover"
          />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: sx,
          top: sy,
          width: sw,
          height: sh,
          overflow: "hidden",
          borderTopLeftRadius: radius,
          borderTopRightRadius: radius,
          boxShadow: p > 0.05 ? "0 -10px 40px rgba(20,30,80,.25)" : "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1080,
            height: 1920,
            transformOrigin: "0 0",
            transform: `translate(${tx}px, ${ty}px) scale(${sc})`,
          }}
        >
          <Video
            src={staticFile("media/speaker.mp4")}
            style={{
              width: 1080,
              height: 1920,
              scale: 1.12,
            }}
            objectFit="cover"
          />
        </div>
      </div>
      <Caption />
      <Audio src={staticFile("audio/music-bed.wav")} />
      <Sfx />
    </AbsoluteFill>
  );
};
