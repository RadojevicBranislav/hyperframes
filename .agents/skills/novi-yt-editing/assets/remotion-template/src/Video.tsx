import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { SCENES } from "./scenes";
import { ClipCard, Mark, NameTag, PhotoShot, TakeCard, ThumbOpen, WebCard, Whip } from "./parts";
import timeline from "./timeline.json";
import { CTA, CallToAction } from "./cta";
import { LogoLayer } from "./logos";
import { MatchCut, MATCHCUT_FRAMES } from "./matchcut";

export type Shot = { from: number; to: number; whip?: boolean; pip?: boolean } & (
  | { type: "speaker" }
  | { type: "thumb" }
  | { type: "photo"; src: string }
  | {
      type: "web";
      src: string;
      url: string;
      cssW: number;
      cssH: number;
      marks: Mark[];
      zoom?: number;
      startY?: number;
      endY?: number;
    }
  | { type: "take"; src: string; url: string; startAt: number; rate?: number }
  | { type: "clip"; src: string; startAt?: number; tag?: string }
  | { type: "scene"; id: string; cues: number[] }
);
export type Timeline = {
  duration: number;
  shots: Shot[];
  /** start frame of every kept piece of speech: used to alternate the framing on jump cuts */
  pieces: number[];
  names: { from: number; to: number; name: string; role: string }[];
  sfx: { at: number; src: string; volume: number }[];
};
export const T = timeline as unknown as Timeline;

export type Props = { speakerZoom: number; speakerX: number; speakerY: number; sfxVolume: number };

/** The one talking-head video, either full frame or cropped into the upright picture-in-picture. */
const Speaker: React.FC<Props> = ({ speakerZoom, speakerX, speakerY }) => {
  const f = useCurrentFrame();
  const shot = T.shots.find((s) => f >= s.from && f < s.to);
  const full = !shot || shot.type === "speaker";
  const piece = T.pieces.filter((p) => p <= f).length;
  const punch = full && piece % 2 === 0 ? 1.09 : 1.0;
  const show = full || shot?.pip !== false;
  // face centre in the source frame (1920x1080)
  const FX = 1010,
    FY = 430;
  const video = (style: React.CSSProperties) => (
    <Video src={staticFile("base.mp4")} muted style={style} />
  );
  const box: React.CSSProperties = full
    ? { left: 0, top: 0, width: 1920, height: 1080, borderRadius: 0 }
    : {
        left: 1721,
        top: 387,
        width: 182,
        height: 305,
        borderRadius: 14,
        boxShadow: "0 14px 34px rgba(0,0,0,0.55), 0 0 0 1px rgba(220,230,255,0.18)",
      };
  // in the small window: scale the frame so head and chest fill it
  const k = 0.4;
  const inner: React.CSSProperties = full
    ? {
        position: "absolute",
        width: 1920,
        height: 1080,
        transform: `translate(${speakerX}px, ${speakerY}px) scale(${speakerZoom * punch})`,
        transformOrigin: `${(FX / 1920) * 100}% ${(FY / 1080) * 100}%`,
      }
    : {
        position: "absolute",
        width: 1920 * k,
        height: 1080 * k,
        left: 91 - FX * k + speakerX * 0.1,
        top: 135 - FY * k + speakerY * 0.1,
        maxWidth: "none",
      };
  return (
    <div style={{ position: "absolute", overflow: "hidden", opacity: show ? 1 : 0, ...box }}>
      {video(inner)}
    </div>
  );
};

const ShotView: React.FC<{ s: Shot }> = ({ s }) => {
  const dur = s.to - s.from;
  switch (s.type) {
    case "thumb":
      return <ThumbOpen dur={dur} />;
    case "photo":
      return <PhotoShot src={s.src} dur={dur} />;
    case "web":
      return <WebCard {...s} dur={dur} />;
    case "take":
      return <TakeCard {...s} dur={dur} />;
    case "clip":
      return <ClipCard {...s} dur={dur} />;
    case "scene": {
      const { Comp } = SCENES[s.id];
      return <Comp durationInFrames={dur} cues={s.cues} />;
    }
    default:
      return null;
  }
};

export const Video_: React.FC<Props> = (props) => (
  <AbsoluteFill style={{ background: "#090B0F" }}>
    {T.shots.map((s, i) =>
      s.type === "speaker" ? null : (
        <Sequence
          key={i}
          from={s.from}
          durationInFrames={s.to - s.from}
          premountFor={30}
          name={`${s.type} ${"id" in s ? s.id : "src" in s ? s.src : ""}`}
        >
          <Whip
            dur={s.to - s.from}
            inWhip={Boolean(s.whip)}
            outWhip={Boolean(T.shots[i + 1]?.whip)}
          >
            <ShotView s={s} />
          </Whip>
        </Sequence>
      ),
    )}
    <SpeakerLayer {...props} />
    {T.names.map((n, i) => (
      <Sequence key={`n${i}`} from={n.from} durationInFrames={n.to - n.from} name="name tag">
        <NameTag name={n.name} role={n.role} />
      </Sequence>
    ))}
    <LogoLayer />
    <Sequence from={36} durationInFrames={MATCHCUT_FRAMES} premountFor={36} name="match cut">
      <MatchCut />
    </Sequence>
    <Sequence from={CTA.from} durationInFrames={CTA.end - CTA.from} name="call to action">
      <CallToAction />
    </Sequence>
    <Audio src={staticFile("base.mp4")} />
    {T.sfx.map((x, i) => (
      <Sequence key={`s${i}`} from={x.at} durationInFrames={90} name={x.src}>
        <Audio src={staticFile(x.src)} volume={x.volume * props.sfxVolume} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

/** Hidden under non-speaker shots without PiP (thumbnail, chapter cards, the world map). */
const SpeakerLayer: React.FC<Props> = (p) => <Speaker {...p} />;
