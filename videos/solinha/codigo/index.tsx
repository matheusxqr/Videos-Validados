import React from "react";
import { Composition, registerRoot } from "remotion";
import { SOL2_FPS, SOL2_FRAMES, SolinhaV2 } from "./SolinhaV2";

const Root: React.FC = () => ( 
  <>
    <Composition id="SolinhaV2" component={SolinhaV2} durationInFrames={SOL2_FRAMES} fps={SOL2_FPS} width={1080} height={1920} />
  </>
);
registerRoot(Root); 
