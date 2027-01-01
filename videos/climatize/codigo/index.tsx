import React from "react";
import { Composition, registerRoot } from "remotion";
import { ClimatizeSorteio, CZ_FPS, CZ_FRAMES } from "./Sorteio";

const Root: React.FC = () => ( 
  <>
    <Composition id="Climatize-Sorteio" component={ClimatizeSorteio} durationInFrames={CZ_FRAMES} fps={CZ_FPS} width={1080} height={1920} />
  </>
);
registerRoot(Root); 
