import { Composition } from "remotion";
import { Kurs2, DURATION_FRAMES } from "./video";

export const RemotionRoot = () => (
  <Composition
    id="Kurs2"
    component={Kurs2}
    durationInFrames={DURATION_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);
