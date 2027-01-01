import React from 'react';
import {Img, staticFile} from 'remotion';
import {COR, H, W, rs} from './base';

export const img = (n: string) => staticFile(`img/${n}`);
const abs: React.CSSProperties = {position: 'absolute', left: 0, top: 0};

// fundo de papel (820x1380), cobre o quadro; dx/dy para deriva
export const Papel: React.FC<{n: string; dx?: number; dy?: number; op?: number; st?: React.CSSProperties}> = ({n, dx = 0, dy = 0, op = 1, st}) => (
  <Img src={img(`papel_${n}.jpg`)} style={{...abs, left: -50 + dx, top: -50 + dy, width: 820, height: 1380, opacity: op, ...st}} />
);

// faixa de mar rasgada (1500x560). x = quanto da imagem ja passou; ext = corpo espelhado por baixo
export const Onda: React.FC<{n: string | number; x?: number; y: number; s?: number; ext?: boolean; vira?: boolean; op?: number; st?: React.CSSProperties; funde?: boolean | number}> = ({
  n, x = 0, y, s = 1, ext = false, vira = false, op = 1, st, funde = false,
}) => {
  const w = 1500 * s;
  const h = 560 * s;
  const nome = typeof n === 'number' ? `onda${n}.png` : `onda_${n}.png`;
  // a faixa nunca acaba dentro do quadro: copias espelhadas emendam para os dois lados
  const j0 = Math.min(0, Math.floor((x - 40) / w));
  const j1 = Math.max(0, Math.floor((x + 760) / w));
  const pecas: React.ReactNode[] = [];
  for (let j = j0; j <= j1; j++) {
    const esp = (Math.abs(j) % 2 === 1) !== vira;
    const l = (j - j0) * w - (j > j0 ? 1 : 0);
    pecas.push(<Img key={j} src={img(nome)} style={{...abs, left: l, width: w + 1, height: h, transform: esp ? 'scaleX(-1)' : undefined}} />);
    if (ext) pecas.push(<Img key={`e${j}`} src={img(nome)} style={{...abs, left: l, top: h - 1, width: w + 1, height: h, transform: esp ? 'scale(-1,-1)' : 'scaleY(-1)', clipPath: `inset(${150 * s}px 0 0 0)`}} />);
  }
  // funde: o corpo se dissolve embaixo (a faixa nunca termina num corte reto)
  const gm = `linear-gradient(#000 ${typeof funde === 'number' ? funde : 55}%, transparent 98%)`;
  const mk = funde ? {WebkitMaskImage: gm, maskImage: gm} : null;
  return <div style={{...abs, left: -x + j0 * w, top: y, width: (j1 - j0 + 1) * w, height: funde ? 2 * h - 150 * s : h, opacity: op, ...mk, ...st}}>{pecas}</div>;
};

// recorte (png com borda e sombra assadas). cx,cy = ponto da peca (px da imagem ja em escala) que fica em x,y
export const Rec: React.FC<{n: string; x: number; y: number; w: number; ax?: number; ay?: number; rot?: number; s?: number; op?: number; st?: React.CSSProperties}> = ({
  n, x, y, w, ax = 0.5, ay = 0.5, rot = 0, s = 1, op = 1, st,
}) => (
  <Img
    src={img(n)}
    style={{
      ...abs,
      left: 0,
      top: 0,
      width: w,
      opacity: op,
      transformOrigin: `${ax * 100}% ${ay * 100}%`,
      transform: `translate(${x}px,${y}px) translate(${-ax * 100}%,${-ay * 100}%) rotate(${rot}deg) scale(${s})`,
      ...st,
    }}
  />
);

// a linha coral (reta, vertical por padrao)
export const Linha: React.FC<{x: number; y1: number; y2: number; w?: number; cor?: string; op?: number}> = ({x, y1, y2, w = 6, cor = COR.coral, op = 1}) =>
  y2 > y1 ? <div style={{...abs, left: x - w / 2, top: y1, width: w, height: y2 - y1, background: cor, borderRadius: w / 2, opacity: op}} /> : null;

export const Cheio: React.FC<{cor: string; op?: number; st?: React.CSSProperties}> = ({cor, op = 1, st}) => (
  <div style={{...abs, width: W, height: H, background: cor, opacity: op, ...st}} />
);

// caco de papel (splash, poeira)
export const Caco: React.FC<{x: number; y: number; t: number; cor: string; rot?: number; seed: string | number; op?: number}> = ({x, y, t, cor, rot = 0, seed, op = 1}) => {
  const r = (k: number) => 0.5 + 0.5 * Math.sin(Number(String(seed).length) * 3.1 + k * 12.9898 + (typeof seed === 'number' ? seed : seed.charCodeAt(0) + seed.charCodeAt(seed.length - 1) * 7) * 78.233);
  const p = [
    `${r(1) * 22}% ${r(2) * 20}%`, `${45 + r(3) * 15}% ${r(4) * 10}%`, `${82 + r(5) * 18}% ${10 + r(6) * 22}%`,
    `${92 + r(7) * 8}% ${55 + r(8) * 20}%`, `${70 + r(9) * 20}% ${88 + r(10) * 12}%`, `${30 + r(11) * 20}% ${92 + r(12) * 8}%`, `${r(13) * 14}% ${60 + r(14) * 25}%`,
  ];
  return <div style={{...abs, left: x - t / 2, top: y - t / 2, width: t, height: t * 0.8, background: cor, opacity: op, clipPath: `polygon(${p.join(',')})`, transform: `rotate(${rot}deg)`}} />;
};

// folha: um plano de papel inteiro com a borda de cima rasgada (crista de onda) que funde no papel liso
const FOLHA: Record<string, [string | number, string]> = {
  claro: ['papel', 'claro'], mar: [3, 'mar'], petroleo: [4, 'petroleo'], tinta: ['tinta', 'tinta'], coral: ['coral', 'coral'],
};
export const Folha: React.FC<{n: keyof typeof FOLHA | string; y: number; x?: number; alt?: number; children?: React.ReactNode}> = ({n, y, x = 200, alt = 1500, children}) => {
  const [o, p] = FOLHA[n];
  return (
    <div style={{...abs, top: y, width: W, height: alt}}>
      <Img src={img(`papel_${p}.jpg`)} style={{...abs, left: -50, top: 190, width: 820, height: alt - 190}} />
      <Onda n={o} x={x} y={0} st={{WebkitMaskImage: 'linear-gradient(#000 50%, transparent 96%)', maskImage: 'linear-gradient(#000 50%, transparent 96%)'}} />
      {children}
    </div>
  );
};

// furo de papel recortado: beira clara, o que esta por baixo aparece dentro, sombra curta da folha de cima
export const furoPts = (cx: number, cy: number, R: number, ext = 0, dx = 0, dy = 0, sd = 'fu', fase = 0) => {
  const N = 132;
  const p: string[] = [];
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2;
    const r = R * (1 + 0.03 * Math.sin(2 * a + 1 + fase) + 0.022 * Math.sin(5 * a + 2.3 + fase * 2) + 0.012 * Math.sin(11 * a + 0.7 + fase)) + rs(`${sd}${k}`, -1, 1) * Math.min(2.6, R * 0.05) + (ext ? ext * (0.45 + rs(`${sd}e${k}`, 0, 1)) : 0);
    p.push(`${(cx + dx + r * Math.cos(a)).toFixed(1)}px ${(cy + dy + r * Math.sin(a)).toFixed(1)}px`);
  }
  return p;
};
export const Furo: React.FC<{cx: number; cy: number; R: number; sd?: string; fase?: number; children: React.ReactNode}> = ({cx, cy, R, sd = 'fu', fase = 0, children}) => {
  if (R <= 0) return null;
  if (R > 1400) return <>{children}</>;
  const P = furoPts(cx, cy, R, 0, 0, 0, sd, fase);
  const sb = furoPts(cx, cy, R, 0, Math.min(5, R * 0.2), Math.min(10, R * 0.3), sd, fase);
  return (
    <>
      <div style={{...abs, width: W, height: H, background: COR.papel, clipPath: `polygon(${furoPts(cx, cy, R, Math.min(8, 2 + R * 0.12), 0, 0, sd, fase).join(',')})`}} />
      <div style={{...abs, width: W, height: H, clipPath: `polygon(${P.join(',')})`}}>
        {children}
        <div style={{...abs, width: W, height: H, background: 'rgba(11,31,51,.3)', clipPath: `polygon(evenodd, -50px -50px, 770px -50px, 770px 1330px, -50px 1330px, -50px -50px, ${sb.join(',')}, ${sb[0]}, -50px -50px)`}} />
      </div>
    </>
  );
};
