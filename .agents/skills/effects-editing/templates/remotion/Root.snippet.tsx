// Add to src/Root.tsx (copy BaneEdit.tsx to src/<id>/ and captions.json next to it first):
import { Composition } from "remotion";
import { BaneEdit, baneEditSchema, FPS, TOTAL_FRAMES } from "./<id>/BaneEdit";

<Composition
  id="<CLIPID>"
  component={BaneEdit}
  schema={baneEditSchema}
  durationInFrames={TOTAL_FRAMES}
  fps={FPS}
  width={1080}
  height={1920}
  defaultProps={{ musicVolume: 0.14, musicStartSec: 0, captionSize: 60, defaultCaptionY: 0.66 }}
/>
