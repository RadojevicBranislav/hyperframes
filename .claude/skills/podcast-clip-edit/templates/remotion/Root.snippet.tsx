// Add to src/Root.tsx (copy PodcastClip.tsx to src/<id>/ and captions.json next to it first):
import { Composition } from "remotion";
import { PodcastClip, podcastClipSchema, FPS, TOTAL_FRAMES } from "./<id>/PodcastClip";

<Composition
  id="<CLIPID>"
  component={PodcastClip}
  schema={podcastClipSchema}
  durationInFrames={TOTAL_FRAMES}
  fps={FPS}
  width={1080}
  height={1920}
  defaultProps={{ captionSize: 72, captionY: 0.514, titleY: 0.613, titleColor: "#C52930", grade: true }}
/>
