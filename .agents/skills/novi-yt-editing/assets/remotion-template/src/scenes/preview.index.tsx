// Preview-only entry point: one composition per scene. The main composition lives elsewhere.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { SCENES } from "./index";

const Root: React.FC = () => (
  <>
    {Object.entries(SCENES).map(([id, s]) => (
      <Composition
        key={id}
        id={id}
        component={s.Comp}
        fps={30}
        width={1920}
        height={1080}
        durationInFrames={s.defaultDuration}
        defaultProps={{ durationInFrames: s.defaultDuration, cues: s.defaultCues }}
      />
    ))}
  </>
);

registerRoot(Root);
