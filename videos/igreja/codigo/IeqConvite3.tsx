import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Aroll, BK, Cta, END, EndCard, Flash, IEQ2_FPS, IEQ2_FRAMES, Lettering, Line, LogoBug, QuadWipe, SPLITS, Split } from "./IeqConvite2a";
import { M1, M2, M3, M4, M5, M6 } from "./IeqConvite2b"; 
import { M11, M12, M13, M14, M78, M910 } from "./IeqConvite2c";

// IGREJA DO EVANGELHO QUADRANGULAR (São João del-Rei), cliente do Leonardo — convite v3 (26/10): igual à v2, sem o botão⁠​​​‌​‌‌​‌‌‌‌​‌‌​‌‌‌‌‌‌​‌‌​​‌​‌‌​⁠ 
// de CTA dos primeiros 15 s (o diretor: "tire o cta do começo"); o botão continua no "clique no link" e no cartão final. 
// A música nova (Broken Vessels) entra na mixagem (edit/tools/audio3.py).
// v2: 
// o diretor: "mais motion no começo e ao longo do vídeo, intercalando motion com vídeo de forma natural". 
// Metade do tempo é cena desenhada (IeqConvite2b/2c), a outra metade os pastores falando, trocando a cada 2–5 s. 
// Base comum em IeqConvite2a. A v1 continua em IeqConvite.tsx. 
export { IEQ2_FPS as IEQ3_FPS, IEQ2_FRAMES as IEQ3_FRAMES };

// lettering só nos trechos em que os pastores aparecem 
const LETTERS: { a: number; b: number; lines: Line[] }[] = [ 
  { a: 2.43, b: 6.15, lines: [{ at: 2.45, text: "Tem algo na sua", kind: "kick" }, { at: 3.42, text: "Vida", kind: "block", size: 120 }, { at: 4.6, text: "ou na sua família", kind: "white", size: 76 }] },
  { a: 7.95, b: 9.56, lines: [{ at: 7.99, text: "Talvez uma situação", kind: "kick", size: 44 }] }, 
  { a: 13.37, b: 15.4, lines: [{ at: 13.4, text: "Ou um desejo de", kind: "kick" }] }, 
  { a: 15.42, b: 16.98, lines: [{ at: 15.44, text: "Se reaproximar", kind: "white", size: 84 }, { at: 16.3, text: "de Deus", kind: "block", size: 110 }] }, 
  { a: 17.28, b: 18.1, lines: [{ at: 17.3, text: "Então...", kind: "kick", size: 46 }] }, 
  { a: 20.82, b: 24.4, lines: [{ at: 20.84, text: "Você não precisa enfrentar", kind: "kick", size: 36 }, { at: 22.6, text: "Tudo", kind: "white", size: 100 }, { at: 23.3, text: "Sozinho", kind: "block", size: 124 }] }, 
  { a: 26.76, b: 28.78, lines: [{ at: 26.78, text: "Nós acreditamos em", kind: "kick" }, { at: 27.95, text: "Uma igreja", kind: "block", size: 112 }] }, 
  { a: 31.4, b: 33.55, lines: [{ at: 31.42, text: "Famílias caminham", kind: "kick" }, { at: 32.6, text: "Juntas", kind: "block", size: 120 }] },
  { a: 33.6, b: 34.85, lines: [{ at: 33.63, text: "E ninguém precisa ser", kind: "kick" }] }, 
  { a: 44.22, b: 46.42, lines: [{ at: 44.24, text: "Onde nós oramos por", kind: "kick" }, { at: 45.4, text: "Vidas", kind: "block", size: 120 }] }, 
  { a: 46.46, b: 47.8, lines: [{ at: 46.48, text: "Famílias", kind: "white", size: 96 }, { at: 47.1, text: "e cremos na", kind: "kick" }] },
  { a: 54.95, b: 57.3, lines: [{ at: 54.97, text: "Queremos construir uma", kind: "kick", size: 36 }, { at: 56.15, text: "Comunidade", kind: "block", size: 110 }] },
  { a: 60.34, b: 62.2, lines: [{ at: 60.36, text: "Pessoas que desejam", kind: "kick" }] }, 
  { a: 63.5, b: 66.4, lines: [{ at: 63.52, text: "Um lugar para", kind: "kick" }, { at: 65.35, text: "Pertencer", kind: "yel", size: 124 }] },
  { a: 69.95, b: 72.85, lines: [{ at: 69.97, text: "Um lugar para você", kind: "white", size: 72 }, { at: 71.3, text: "e sua família", kind: "block", size: 104 }] }, 
  { a: 72.9, b: 75.5, lines: [{ at: 72.92, text: "Crescerem", kind: "yel", size: 104 }, { at: 74.2, text: "e caminharem com Deus", kind: "white", size: 64 }] }, 
  { a: 80.98, b: END, lines: [{ at: 81.0, text: "Preparados para receber", kind: "kick", size: 36 }, { at: 82.8, text: "Você", kind: "block", size: 120 }, { at: 84.12, text: "e sua família", kind: "white", size: 76 }] },
];

export const IeqConvite3: React.FC = () => {
  const t = useCurrentFrame() / IEQ2_FPS;
  return ( 
    <AbsoluteFill style={{ background: BK }}>
      <Aroll t={t} />
      {SPLITS.map(([a, b, src]) => (
        <Split key={src} t={t} a={a} b={b} src={src} />
      ))} 
      {LETTERS.map((L, i) => ( 
        <Lettering key={i} t={t} a={L.a} b={L.b} lines={L.lines} semBotao />
      ))}
      <LogoBug t={t} />
      <M1 t={t} />
      <M2 t={t} />
      <M3 t={t} />
      <M4 t={t} />
      <M5 t={t} />
      <M6 t={t} />
      <M78 t={t} />
      <M910 t={t} />
      <M11 t={t} />
      <M12 t={t} />
      <M13 t={t} />
      <M14 t={t} />
      <Cta t={t} inicio={false} />
      <QuadWipe t={t} at={7.8667} />
      <QuadWipe t={t} at={47.8} />
      <Flash t={t} at={15.42} o={0.7} />
      <Flash t={t} at={26.72} o={0.9} />
      <Flash t={t} at={75.6} o={0.6} />
      <EndCard t={t} />
    </AbsoluteFill>
  ); 
}; 
