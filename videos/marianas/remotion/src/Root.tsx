import React from 'react';
import {AbsoluteFill, Composition, Sequence, useCurrentFrame} from 'remotion';
import './lib/fontes';
import {COR, DUR} from './lib/base';
import {Dia, Queda, Rasgo} from './cenas/queda';
import {Interior, Nomes, Trieste} from './cenas/gente';
import {Estalo, Fossa, Janela, LodoFrente, Nove} from './cenas/fundo';
import {i3, pr} from './lib/base';
import {Furo} from './lib/pecas';
import {Legenda} from './lib/legenda';
import {Anos, Cameron, Clarao, Marte, Oceano, Volta} from './cenas/volta';
import {Challenger, Hook, Mao, Mapa, MapaCrista, PesoLinha} from './cenas/superficie';

// cada cena recebe o quadro GLOBAL; a faixa so decide quando ela fica montada
const Faixa: React.FC<{a: number; b: number; children: (f: number) => React.ReactNode}> = ({a, b, children}) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <>{children(f)}</>;
};

const Filme: React.FC = () => {
  return (
    <AbsoluteFill style={{background: COR.tinta, overflow: 'hidden'}}>
      <Faixa a={0} b={108}>{(f) => <Hook f={f} />}</Faixa>
      <Faixa a={70} b={180}>{(f) => <Challenger f={f} />}</Faixa>
      <Faixa a={140} b={224}>{(f) => <Mao f={f} />}</Faixa>
      <Faixa a={198} b={270}>{(f) => <Mapa f={f} />}</Faixa>
      <Faixa a={198} b={224}>{(f) => <MapaCrista f={f} />}</Faixa>
      <Faixa a={148} b={270}>{(f) => <PesoLinha f={f} />}</Faixa>
      <Faixa a={364} b={466}>{(f) => <Dia f={f} />}</Faixa>
      <Faixa a={426} b={520}>{(f) => <Nomes f={f} />}</Faixa>
      <Faixa a={520} b={797}>{(f) => <Trieste f={f} />}</Faixa>
      <Faixa a={744} b={797}>{(f) => <Nove f={f} />}</Faixa>
      <Faixa a={886} b={1192}>{(f) => <Fossa f={f} />}</Faixa>
      <Faixa a={816} b={918}>{(f) => <Janela f={f} />}</Faixa>
      <Faixa a={797} b={835}>{(f) => <Estalo f={f} />}</Faixa>
      <Faixa a={1164} b={1342}>{(f) => <Anos f={f} />}</Faixa>
      <Faixa a={1310} b={1440}>{(f) => <Cameron f={f} />}</Faixa>
      <Faixa a={1526} b={1656}>{(f) => <Oceano f={f} />}</Faixa>
      <Faixa a={1412} b={1440}>{(f) => <Clarao f={f}><Marte f={f} /><Volta f={f} /></Clarao>}</Faixa>
      <Faixa a={1440} b={1547}>{(f) => <Marte f={f} />}</Faixa>
      <Faixa a={1440} b={1656}>{(f) => <Volta f={f} />}</Faixa>
      <Faixa a={506} b={600}>{(f) => <Interior f={f} />}</Faixa>
      <Faixa a={254} b={268}>{(f) => <Furo cx={360} cy={690} R={16 * pr(f, 254, 256) + 1400 * i3(pr(f, 256, 268))} sd="mp" fase={2.1}><Queda f={f} /></Furo>}</Faixa>
      <Faixa a={268} b={364}>{(f) => <Queda f={f} />}</Faixa>
      <Faixa a={364} b={382}>{(f) => <Rasgo p={pr(f, 364, 382)}><Queda f={f} /></Rasgo>}</Faixa>
      <Legenda />
      <Faixa a={1110} b={1152}>{(f) => <LodoFrente f={f} />}</Faixa>
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => <Composition id="Marianas" component={Filme} width={720} height={1280} fps={30} durationInFrames={DUR} />;
