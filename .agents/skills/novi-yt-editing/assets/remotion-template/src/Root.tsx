import React from "react";
import { Composition } from "remotion";
import { z } from "zod";
import { T, Video_ } from "./Video";

export const schema = z.object({
  speakerZoom: z.number().min(0.5).max(2),
  speakerX: z.number(),
  speakerY: z.number(),
  sfxVolume: z.number().min(0).max(2),
});

export const Root: React.FC = () => (
  <Composition
    id="Karpati"
    component={Video_}
    durationInFrames={T.duration}
    fps={30}
    width={1920}
    height={1080}
    schema={schema}
    defaultProps={{ speakerZoom: 1, speakerX: 0, speakerY: 0, sfxVolume: 1 }}
  />
);
