import React from "react";
import { Composition, registerRoot } from "remotion";
import { IEQ3_FPS, IEQ3_FRAMES, IeqConvite3 } from "./IeqConvite3";

const Root: React.FC = () => ( 
  <>
    <Composition id="LeonardoIeq-Convite3" component={IeqConvite3} durationInFrames={IEQ3_FRAMES} fps={IEQ3_FPS} width={1080} height={1920} />
  </>
);
registerRoot(Root); 
