import React from 'react';
import {useCurrentFrame} from 'remotion';
import pal from './palavras.json';
import {COR, V, o4, pr, rasgo, rs, i2} from './base';

type G = {i: [number, number]; kw?: [number, number]; tom?: 'papel' | 'tinta'; fim?: number; y?: number; chip?: string; ctx?: string; nuvem?: boolean; tam?: number; x?: number; tomEm?: number};
const P = pal as {w: string; s: number; e: number}[];
const k = (a: number, b = a): [number, number] => [a, b];

// grupos: indices das palavras em palavras.json. O que a letra grande ja diz fica de fora.
export const GRUPOS: G[] = [
  {i: [1, 3], tom: 'papel'},
  {i: [5, 7], kw: k(7)},
  {i: [8, 9]},
  {i: [10, 13], kw: k(13), fim: 262},
  {i: [14, 16], tam: 46},
  {i: [17, 18], fim: 313, x: 566},
  {i: [21, 23], fim: 398},
  {i: [30, 31]},
  {i: [32, 35], kw: k(33)},
  {i: [36, 38], kw: k(38), fim: 616},
  {i: [40, 42]},
  {i: [43, 45], kw: k(44, 45), fim: 736},
  {i: [46, 47], fim: 761},
  {i: [51, 52], kw: k(52), fim: 820},
  {i: [53, 55], kw: k(54), fim: 866},
  {i: [57, 59], kw: k(59), fim: 942},
  {i: [60, 61], kw: k(61), fim: 976},
  {i: [67, 67], fim: 1054},
  {i: [70, 73], fim: 1120, tomEm: 1108},
  {i: [74, 74], tom: 'tinta', fim: 1137},
  {i: [75, 78], kw: k(78), tom: 'tinta', fim: 1180},
  {i: [79, 80], tom: 'tinta'},
  {i: [81, 83], kw: k(81), tom: 'tinta', fim: 1258},
  {i: [91, 92], kw: k(92)},
  {i: [93, 94], kw: k(94), fim: 1428},
  {i: [95, 96], tom: 'tinta'},
  {i: [97, 99], tom: 'tinta'},
  {i: [100, 101], tom: 'tinta'},
  {i: [102, 103], kw: k(103), tom: 'tinta', fim: 1532},
  {i: [104, 107], tom: 'tinta'},
  {i: [108, 109], tom: 'tinta'},
  {i: [110, 111], kw: k(111), tom: 'tinta', fim: 1610},
];

const Grupo: React.FC<{g: G; a: number; b: number; f: number; n: number}> = ({g, a, b, f, n}) => {
  const tom = g.tomEm && f >= g.tomEm ? 'tinta' : (g.tom ?? 'papel');
  const cor = tom === 'papel' ? COR.papel : COR.tinta;
  const sai = pr(f, b - 4, b);
  const tam = g.tam ?? 50;
  const itens: React.ReactNode[] = [];
  const pal1 = (i: number, dentro: boolean) => {
    const t0 = V(P[i].s) - 1;
    const e = o4(pr(f, t0, t0 + 8));
    return (
      <span key={i} style={{display: 'inline-block', opacity: pr(f, t0, t0 + 3), transform: `translateY(${(1 - e) * 16}px)`, color: dentro ? COR.papel : cor, marginRight: '0.26em'}}>
        {P[i].w}
      </span>
    );
  };
  for (let i = g.i[0]; i <= g.i[1]; i++) {
    if (g.kw && i === g.kw[0]) {
      const t0 = V(P[i].s) - 1;
      const d = f - t0;
      const rot = rs(`ch${n}`, -2.6, 2.6);
      const forma = rasgo(`ch${n}`, 7, 6 + (n % 3));
      // o papel coral e a palavra chegam no MESMO quadro; com duas palavras, o papel cresce com a segunda
      const dentro: React.ReactNode[] = [];
      const fora: React.ReactNode[] = [];
      let ult = t0;
      for (let j = g.kw[0]; j <= g.kw[1]; j++) {
        const tj = V(P[j].s) - 1;
        if (f >= tj) {
          ult = tj;
          dentro.push(
            <span key={j} style={{display: 'inline-block', transform: `translateY(${(1 - o4(pr(f, tj, tj + 5))) * 9}px)`, color: COR.papel, marginRight: '0.26em'}}>
              {P[j].w}
            </span>,
          );
        } else fora.push(<span key={j} style={{display: 'inline-block', opacity: 0, marginRight: '0.26em'}}>{P[j].w}</span>);
      }
      const d2 = f - ult;
      // tapa de colagem em 12 fps: entra maior e torto, assenta, para
      const sc = d < 0 ? 0 : d < 2 ? 1.22 : d < 4 ? 0.96 : d < 7 ? 1.015 : ult > t0 && d2 < 2 ? 1.1 : ult > t0 && d2 < 4 ? 0.98 : 1;
      const rr = d < 2 ? rot + 5 : d < 4 ? rot - 1.2 : rot;
      itens.push(
        <span key={`k${i}`} style={{display: 'inline-block', position: 'relative', margin: '0 0.16em 0 0.06em', padding: '0 0.3em'}}>
          <span style={{position: 'relative', display: 'inline-block', marginRight: '-0.26em', textShadow: 'none'}}>
            <span style={{position: 'relative', display: 'inline-block'}}>
              <span style={{position: 'absolute', top: '-0.02em', bottom: '-0.1em', left: '-0.42em', right: '-0.16em', transform: `rotate(${rr}deg) scale(${sc})`, opacity: d < 0 ? 0 : 1}}>
                <span style={{position: 'absolute', inset: 0, background: COR.tinta, opacity: 0.4, clipPath: forma, transform: 'translate(3px,9px)', filter: 'blur(7px)'}} />
                <span style={{position: 'absolute', inset: 0, background: g.chip ?? COR.coral, clipPath: forma}} />
              </span>
              <span style={{position: 'relative'}}>{dentro}</span>
            </span>
            {fora}
          </span>
        </span>,
      );
      i = g.kw[1];
    } else itens.push(pal1(i, false));
  }
  const nv = g.nuvem ? pr(f, a + 6, b) : 0;
  return (
    <div
      style={{
        position: 'absolute', left: (g.x ?? 360) - 310, width: 620, top: (g.y ?? 962) - 70, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center',
        opacity: (1 - sai) * (1 - nv), transform: `translateY(${-i2(sai) * 12}px) scale(${1 + nv * 0.12})`, filter: nv > 0 ? `blur(${nv * 12}px)` : undefined,
      }}
    >
      <div
        style={{
          fontFamily: 'Archivo', fontSize: tam, fontVariationSettings: `'wght' 700, 'wdth' 100`, lineHeight: 1.22, letterSpacing: '-0.012em', textAlign: 'center', marginRight: '-0.26em',
          textShadow: tom === 'papel' ? '0 2px 12px rgba(11,31,51,.55), 0 0 3px rgba(11,31,51,.35)' : '0 0 14px rgba(240,244,242,.55)',
        }}
      >
        {itens}
      </div>
    </div>
  );
};

export const Legenda: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {GRUPOS.map((g, n) => {
        const a = V(P[g.i[0]].s) - 2;
        const prox = GRUPOS[n + 1] ? V(P[GRUPOS[n + 1].i[0]].s) - 2 : 99999;
        const b = Math.min(g.fim ?? 99999, prox, V(P[g.i[1]].e) + 16);
        if (f < a || f >= b) return null;
        return <Grupo key={n} g={g} a={a} b={b} f={f} n={n} />;
      })}
    </>
  );
};
