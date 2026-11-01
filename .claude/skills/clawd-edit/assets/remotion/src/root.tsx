import { Composition } from "remotion";
import { SsTv, DURATION_FRAMES } from "./video";

export const RemotionRoot = () => (
  <Composition
    id="SsTv"
    component={SsTv}
    durationInFrames={DURATION_FRAMES}
    fps={30}
    width={1080}
    height={1920}
  />
);
