// Intro match cut: the word "Karpathy" stays locked in the centre of the frame while the real sources
// around it change every 3-4 frames, ending on three eye-aligned stills of his face.
// Material: public/matchcut/ (tools/mc_capture.mjs, mc_measure.py, mc_faces.py, mc_gen.py).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

export const MATCHCUT_FRAMES = 65;

// DATA (written by tools/mc_gen.py)
const MARK = { left: 729, top: 482, width: 462, height: 132 };
const WORDS = [
  {
    id: "wikipedia",
    from: 0,
    dur: 4,
    sx: 1.00939,
    sy: 0.96203,
    tx: -109.95,
    ty: -28.08,
    w: 2112,
    h: 1188,
  },
  {
    id: "x_anthropic",
    from: 4,
    dur: 3,
    sx: 1.09137,
    sy: 1.08571,
    tx: -141.19,
    ty: -103.83,
    w: 2112,
    h: 1188,
  },
  {
    id: "techcrunch",
    from: 7,
    dur: 3,
    sx: 1.01896,
    sy: 1.0411,
    tx: -119.08,
    ty: -81.01,
    w: 2112,
    h: 1188,
  },
  {
    id: "arxiv",
    from: 10,
    dur: 3,
    sx: 1.02381,
    sy: 0.98701,
    tx: -124.21,
    ty: -43.82,
    w: 2112,
    h: 1188,
  },
  {
    id: "fortune",
    from: 13,
    dur: 3,
    sx: 1.00703,
    sy: 1.01333,
    tx: -106.94,
    ty: -61.41,
    w: 2112,
    h: 1188,
  },
  {
    id: "hn_item",
    from: 16,
    dur: 3,
    sx: 1.02871,
    sy: 1.05556,
    tx: -129.4,
    ty: -90.17,
    w: 2112,
    h: 1188,
  },
  {
    id: "karpathy_ai",
    from: 19,
    dur: 3,
    sx: 1.02138,
    sy: 0.98701,
    tx: -122.15,
    ty: -45.79,
    w: 2112,
    h: 1188,
  },
  {
    id: "gigazine",
    from: 22,
    dur: 3,
    sx: 1.01896,
    sy: 1.01333,
    tx: -120.09,
    ty: -66.48,
    w: 2112,
    h: 1188,
  },
  {
    id: "lex",
    from: 25,
    dur: 3,
    sx: 1.02381,
    sy: 0.97436,
    tx: -126.26,
    ty: -39.74,
    w: 2112,
    h: 1188,
  },
  {
    id: "x_vibe",
    from: 28,
    dur: 3,
    sx: 1.02381,
    sy: 1.01333,
    tx: -124.21,
    ty: -65.47,
    w: 2112,
    h: 1188,
  },
  {
    id: "cc_cz",
    from: 31,
    dur: 3,
    sx: 1.02138,
    sy: 1.10145,
    tx: -122.15,
    ty: -111.51,
    w: 2112,
    h: 1188,
  },
  {
    id: "neowin",
    from: 34,
    dur: 3,
    sx: 1.02625,
    sy: 0.93827,
    tx: -129.37,
    ty: -16.86,
    w: 2112,
    h: 1188,
  },
  {
    id: "cs231n",
    from: 37,
    dur: 3,
    sx: 1.02138,
    sy: 0.98701,
    tx: -122.15,
    ty: -44.81,
    w: 2112,
    h: 1188,
  },
  {
    id: "thebridge",
    from: 40,
    dur: 3,
    sx: 1.02871,
    sy: 0.93827,
    tx: -130.43,
    ty: -22.49,
    w: 2112,
    h: 1188,
  },
  {
    id: "dwarkesh",
    from: 43,
    dur: 3,
    sx: 1.01415,
    sy: 1.01333,
    tx: -112.97,
    ty: -20.88,
    w: 2112,
    h: 1188,
  },
  {
    id: "wikipedia_de",
    from: 46,
    dur: 3,
    sx: 1.02381,
    sy: 1.07042,
    tx: -124.21,
    ty: -94.23,
    w: 2112,
    h: 1188,
  },
  {
    id: "gh_blog",
    from: 49,
    dur: 4,
    sx: 1.01415,
    sy: 0.91566,
    tx: -116.01,
    ty: -2.53,
    w: 2112,
    h: 1188,
  },
];
const FACES = [
  { id: "face_aiday", from: 53, dur: 4 },
  { id: "face_seq26", from: 57, dur: 4 },
  { id: "face_seq24", from: 61, dur: 4 },
];
// END DATA

/** Frames (relative to the start of the sequence) on which the picture changes: one shutter / click each. */
export const MATCHCUT_CUTS = [...WORDS, ...FACES].map((s) => s.from);

/** Sharp ellipse around the word; the rest of the page is slightly soft and darker. */
const FOCUS = "radial-gradient(ellipse 800px 400px at 960px 540px, #000 55%, transparent 100%)";
const VIGNETTE =
  "radial-gradient(ellipse 1250px 800px at 960px 540px, transparent 55%, rgba(4,6,10,0.20) 78%, rgba(4,6,10,0.46) 100%)";

const Page: React.FC<{ s: (typeof WORDS)[number] }> = ({ s }) => {
  const img: React.CSSProperties = {
    position: "absolute",
    left: 0,
    top: 0,
    width: s.w,
    height: s.h,
    maxWidth: "none",
    transformOrigin: "0 0",
    transform: `translate(${s.tx}px, ${s.ty}px) scale(${s.sx}, ${s.sy})`,
  };
  const src = staticFile(`matchcut/${s.id}.png`);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#fff" }}>
      <AbsoluteFill style={{ filter: "blur(3.2px)" }}>
        <Img src={src} style={img} />
      </AbsoluteFill>
      <AbsoluteFill style={{ maskImage: FOCUS, WebkitMaskImage: FOCUS }}>
        <Img src={src} style={img} />
      </AbsoluteFill>
      <Img
        src={staticFile(`matchcut/${s.id}.mark.png`)}
        style={{ position: "absolute", ...MARK, borderRadius: 6 }}
      />
      <AbsoluteFill style={{ background: VIGNETTE }} />
    </AbsoluteFill>
  );
};

export const MatchCut: React.FC = () => {
  const f = useCurrentFrame();
  const word = WORDS.find((s) => f >= s.from && f < s.from + s.dur);
  if (word) return <Page key={word.id} s={word} />;
  const face = FACES.find((s) => f >= s.from && f < s.from + s.dur) ?? FACES[FACES.length - 1];
  return (
    <AbsoluteFill style={{ background: "#090B0F" }}>
      <Img
        key={face.id}
        src={staticFile(`matchcut/${face.id}.jpg`)}
        style={{ width: 1920, height: 1080 }}
      />
      <AbsoluteFill style={{ background: VIGNETTE }} />
    </AbsoluteFill>
  );
};
