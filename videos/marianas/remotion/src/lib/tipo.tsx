import React from 'react';
import met from './met.json';
import {cl, COR} from './base';

const M = met as unknown as Record<string, number[]>;
// largura (em em) de um texto em Anybody, sem kerning. wd 50..150, wg 700..900
export const larg = (t: string, wd = 100, wg = 900) => {
  const a = cl((wd - 50) / 100);
  const b = (wg - 700) / 200;
  let s = 0;
  for (const c of t) {
    const m = M[c] ?? M['n'];
    const w7 = m[0] + (m[1] - m[0]) * a;
    const w9 = m[2] + (m[3] - m[2]) * a;
    s += w7 + (w9 - w7) * b;
  }
  return s / 1000;
};
// qual wdth faz o texto ocupar W px com corpo fs
export const wdPara = (t: string, W: number, fs: number, wg = 900) => {
  const a = larg(t, 50, wg) * fs;
  const b = larg(t, 150, wg) * fs;
  return cl(50 + ((W - a) / (b - a)) * 100, 50, 150);
};
export const ALT = 0.69; // altura do algarismo / corpo (maiuscula 0,676)
const BASE = 0.7775; // linha de base a partir do topo da caixa com line-height 1

type P = {
  t: string;
  x: number; // ancora horizontal
  y: number; // linha de base
  h: number; // altura do algarismo em px
  wd?: number;
  wg?: number;
  cor?: string;
  anc?: 's' | 'm' | 'e';
  sy?: number; // esticao vertical a partir da linha de base
  sx?: number;
  rot?: number;
  op?: number;
  sombra?: string;
  esp?: number; // letter-spacing em em
  st?: React.CSSProperties;
};
export const Tit: React.FC<P> = ({t, x, y, h, wd = 100, wg = 900, cor = COR.papel, anc = 'm', sy = 1, sx = 1, rot = 0, op = 1, sombra, esp = 0, st}) => {
  const fs = h / ALT;
  const w = (larg(t, wd, wg) + esp * t.length) * fs;
  const left = anc === 's' ? x : anc === 'm' ? x - w / 2 : x - w;
  const ox = anc === 's' ? '0%' : anc === 'm' ? '50%' : '100%';
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top: y - BASE * fs,
        width: w,
        height: fs,
        fontFamily: 'Anybody',
        fontSize: fs,
        lineHeight: 1,
        whiteSpace: 'pre',
        fontKerning: 'none',
        letterSpacing: `${esp}em`,
        fontVariationSettings: `'wdth' ${wd.toFixed(2)}, 'wght' ${wg.toFixed(1)}`,
        color: cor,
        opacity: op,
        textShadow: sombra,
        transformOrigin: `${ox} ${BASE * 100}%`,
        transform: sy !== 1 || sx !== 1 || rot ? `rotate(${rot}deg) scale(${sx},${sy})` : undefined,
        ...st,
      }}
    >
      {t}
    </div>
  );
};
export const largPx = (t: string, h: number, wd = 100, wg = 900) => (larg(t, wd, wg) * h) / ALT;

// encaixa o texto em W px: usa a altura pedida e acha o wdth; se nem no wdth maximo chega, cresce a altura
export const encaixa = (t: string, W: number, h: number, wg = 900, wdMax = 150) => {
  const fs = h / ALT;
  const max = larg(t, wdMax, wg) * fs;
  if (max < W) return {h: (h * W) / max, wd: wdMax};
  const min = larg(t, 50, wg) * fs;
  if (min > W) return {h: (h * W) / min, wd: 50};
  return {h, wd: wdPara(t, W, fs, wg)};
};
