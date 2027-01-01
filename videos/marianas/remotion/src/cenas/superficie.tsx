import React from 'react';
import {COR, cl, golpe, i2, i3, io2, io3, lerp, massa, mola, o2, o3, o4, passo, pr, rs, tw} from '../lib/base';
import {Img} from 'remotion';
import {img} from '../lib/pecas';
import {Caco, Folha, Linha, Onda, Papel, Rec} from '../lib/pecas';
import {Tit, larg, ALT, encaixa} from '../lib/tipo';

const abs: React.CSSProperties = {position: 'absolute', left: 0, top: 0};
export const LX = 360; // a linha coral corre no eixo do quadro
export const D1 = 1560; // descida hook -> plano aberto
export const D2 = 1500; // plano aberto -> mao
export const P1 = (f: number) => D1 * massa(pr(f, 78, 104), 0.3);
export const P2 = (f: number) => D2 * massa(pr(f, 142, 178), 0.36);

// ---------- HOOK: 1875 ----------
// ceu: mais fundo em cima, para o "1" e as velas terem contraste desde o quadro 0
export const CEU = '#62AEA9';
export const CEUOP = 0.6;
const TI = [6, 18, 40, 59];
const DIG = [
  {t: '1', x: 186, yb: 802, m: 0.84, on: 2},
  {t: '8', x: 538, yb: 902, m: 0.92, on: 3},
  {t: '7', x: 186, yb: 1112, m: 1.0, on: 4},
  {t: '5', x: 538, yb: 1212, m: 1.1, on: 5},
];
const ON: {n: number | string; y: number; m: number; x0: number; v: number; cor: string; ext?: boolean}[] = [
  {n: 1, y: 395, m: 0.74, x0: 300, v: 0.5, cor: '#A9D6CB'},
  {n: 2, y: 470, m: 0.8, x0: 470, v: 0.8, cor: '#62AEA9'},
  {n: 3, y: 690, m: 0.88, x0: 250, v: 1.1, cor: '#2F8D8F'},
  {n: 4, y: 790, m: 0.96, x0: 560, v: 1.5, cor: '#17647A'},
  {n: 5, y: 985, m: 1.05, x0: 380, v: 1.9, cor: '#12425E', ext: true},
  {n: 'tinta', y: 1100, m: 1.16, x0: 520, v: 2.4, cor: COR.tinta, ext: true},
];
const HD = 262; // altura do algarismo
const queda = (n: number) => 100 * n - 2.6 * n * n; // px acima do repouso, n quadros antes do impacto

const Digito: React.FC<{i: number; f: number; oy: number}> = ({i, f, oy}) => {
  const d = DIG[i];
  const t = f - TI[i];
  if (t < -11) return null;
  const g = golpe(t, 18, 0.2);
  const y = t < 0 ? d.yb + 30 - queda(-t) : d.yb + 30 * golpe(t, 26, 0.12);
  const wd = t < 0 ? 116 : 132 + 18 * g;
  const sy = t < 0 ? 1.05 : 1 - 0.07 * g;
  return <Tit t={d.t} x={d.x} y={y + oy} h={HD} wd={wd} sy={sy} cor={COR.papel} sombra="0 3px 0 rgba(11,31,51,.16), 0 12px 26px rgba(11,31,51,.42)" />;
};

const Respingo: React.FC<{i: number; f: number; oy: number}> = ({i, f, oy}) => {
  const d = DIG[i];
  const t = passo(f - TI[i] + 0.01);
  if (t < 0 || t > 30) return null;
  const cy = ON[d.on].y + 92 + oy;
  const cores = [COR.papel, '#DDEDE8', COR.papel, '#FFFFFF'];
  const out: React.ReactNode[] = [];
  for (let k = 0; k < 16; k++) {
    const s = `r${i}-${k}`;
    const lado = k % 2 ? 1 : -1;
    const ang = rs(s + 'a', 0.12, 1.1) * lado;
    const v = rs(s + 'v', 13, 31);
    const x = d.x + lado * rs(s + 'x', 30, 150) + Math.sin(ang) * v * t * 0.9;
    const y = cy - Math.cos(ang) * v * t + 1.25 * t * t;
    const tam = rs(s + 't', 18, k < 6 ? 78 : 40);
    out.push(<Caco key={k} x={x} y={y} t={tam} cor={cores[k % 4]} rot={rs(s + 'r', 0, 360) + t * 17 * lado} seed={k * 7 + i} />);
  }
  return <>{out}</>;
};

export const Hook: React.FC<{f: number}> = ({f}) => {
  const cam = 0.45 * f + P1(f);
  const oy = (m: number) => -cam * m;
  const dip = (k: number) => {
    let s = 0;
    for (let i = 0; i < 4; i++) {
      const dist = Math.abs(k - DIG[i].on);
      if (dist > 2) continue;
      s += [20, 9, 4][dist] * golpe(f - TI[i] - dist * 2, 16, 0.15);
    }
    return s;
  };
  const fp = passo(f);
  let rock = 0.7 * Math.sin((fp / 44) * Math.PI * 2);
  for (let i = 0; i < 4; i++) rock += (i % 2 ? 1 : -1) * 1.7 * mola(fp - TI[i] - 2, 20, 0.11);
  const navY = 455 + oy(0.72) + 3 * Math.sin((fp / 44) * Math.PI * 2 + 1) + dip(0) * 0.6;
  const onda = (k: number) => {
    const o = ON[k];
    return <Onda key={`o${k}`} n={o.n} x={o.x0 - o.v * f} y={o.y + oy(o.m) + dip(k)} ext={o.ext} />;
  };
  // a linha: dispara do casco em "cinco" e atravessa tudo
  const ponta = f < 61 ? 0 : 470 + 1100 * i2(pr(f, 61, 68)) + (f > 68 ? 4000 : 0);
  return (
    <div style={{...abs, width: 720, height: 1280, transformOrigin: '360px 700px', transform: f > 44 ? `scale(${1 + 0.06 * io2(pr(f, 44, 86))})` : undefined}}>
      <Papel n="claro" dy={oy(0.03)} />
      <div style={{...abs, width: 720, height: 1280, background: COR.mar1, opacity: 0.2}} />
      <div style={{...abs, top: -80 + oy(0.03), width: 720, height: 560, opacity: CEUOP, background: `linear-gradient(${CEU} 0px, ${CEU} 80px, ${CEU}00 560px)`}} />
      <Rec n="navio.png" x={LX} y={navY} w={540} ax={0.577} ay={0.94} rot={rock} />
      {onda(0)}
      {onda(1)}
      <Digito i={0} f={f} oy={oy(DIG[0].m) + dip(2) * 0.5} />
      <Respingo i={0} f={f} oy={oy(ON[2].m)} />
      {onda(2)}
      <Digito i={1} f={f} oy={oy(DIG[1].m) + dip(3) * 0.5} />
      <Respingo i={1} f={f} oy={oy(ON[3].m)} />
      {onda(3)}
      <Digito i={2} f={f} oy={oy(DIG[2].m) + dip(4) * 0.5} />
      <Respingo i={2} f={f} oy={oy(ON[4].m)} />
      {onda(4)}
      <Digito i={3} f={f} oy={oy(DIG[3].m) + dip(5) * 0.5} />
      <Respingo i={3} f={f} oy={oy(ON[5].m)} />
      {onda(5)}
      {ponta > 0 ? <Linha x={LX} y1={navY - 8} y2={ponta} w={7} /> : null}
    </div>
  );
};

// ---------- PLANO ABERTO: o Challenger ----------
const NOME = 'CHALLENGER';
export const Challenger: React.FC<{f: number}> = ({f}) => {
  const o = (m: number) => (D1 - P1(f)) * m - P2(f) * m;
  const xs = 360 - 3.0 * (f - 128);
  const fp = passo(f);
  const rock = 0.9 * Math.sin((fp / 38) * Math.PI * 2);
  // a palavra passa pela linha d'agua, mais perto da camera que o navio
  // cabe inteira no quadro durante a fala (f118-150), desliza devagar e so entao vai embora
  const C = encaixa(NOME, 664, 104, 900, 150);
  const fs = C.h / ALT;
  const sai = 900 * i3(pr(f, 146, 178));
  let acc = 0;
  const letras = NOME.split('').map((c, i) => {
    const chega = 780 * (1 - massa(pr(f - 1.1 * i, 100, 124), 0.25));
    const x = 28 + acc + chega - 0.8 * (f - 126) - sai;
    acc += larg(c, C.wd) * fs;
    if (x > 760 || x + 160 < -40) return null;
    const boia = 4 * Math.sin(f / 9 - i * 0.8);
    return <Tit key={i} t={c} x={x} y={772 + boia + o(1.1)} h={C.h} wd={C.wd} sy={1.26} anc="s" rot={0.7 * Math.sin(f / 9 - i * 0.8 + 1.2)} />;
  });
  return (
    <div style={{...abs, width: 720, height: 1280}}>
      <div style={{...abs, transform: `translateY(${o(1)}px)`}}>
        <Folha n="claro" y={-150} x={340 - 0.6 * (f - 66)} alt={1750} />
        <div style={{...abs, top: 30, width: 720, height: 900, background: `linear-gradient(${COR.mar1}00, ${COR.mar1}66)`}} />
        <Linha x={LX} y1={-140} y2={640} w={7} />
      </div>
      <Onda n={1} x={200 - 0.5 * (f - 66)} y={404 + o(1.01)} />
      <Rec n="navio.png" x={xs} y={552 + o(1.03) + 3 * Math.sin((fp / 38) * Math.PI * 2 + 1)} w={330} ax={0.577} ay={0.94} rot={rock} />
      <Onda n={2} x={430 - 1.1 * (f - 66)} y={478 + o(1.06)} />
      {letras}
      <Onda n={3} x={560 - 1.9 * (f - 66)} y={694 + o(1.14)} />
      <Onda n={4} x={620 - 2.7 * (f - 66)} y={768 + o(1.22)} />
      <Onda n={5} x={700 - 3.6 * (f - 66)} y={1064 + o(1.32)} ext />
    </div>
  );
};

// ---------- A MAO baixa a corda com o peso ----------
export const D3 = 1700;
export const P3 = (f: number) => D3 * massa(pr(f, 199, 221), 0.3);
const maoY = (f: number) => {
  const fp = passo(f);
  return -330 + 650 * massa(pr(fp, 148, 178), 0.22) + 22 * o2(pr(f, 178, 200));
};
export const Mao: React.FC<{f: number}> = ({f}) => {
  const o = (m: number) => (D2 - P2(f)) * m - P3(f) * m;
  const fp = passo(f);
  const py = maoY(f) - P3(f);
  const rot = -9 * (1 - o3(pr(fp, 150, 176))) + 1.1 * golpe(fp - 199, 12, 0.2);
  return (
    <div style={{...abs, width: 720, height: 1280}}>
      <div style={{...abs, transform: `translateY(${o(1)}px)`}}>
        <Folha n="mar" y={-150} x={420 - 0.9 * (f - 140)} alt={1900} />
      </div>
      <Onda n={4} x={300 - 1.6 * (f - 140)} y={1012 + o(1.16)} />
      <Onda n={5} x={520 - 2.4 * (f - 140)} y={1150 + o(1.3)} ext />
      <Rec n="mao.png" x={LX} y={py} w={523} ax={375 / 523} ay={800 / 967} rot={rot} />
    </div>
  );
};

// ---------- O MAPA: a linha cai no Challenger Deep ----------
const MY = 690; // onde o Challenger Deep para na tela
export const Mapa: React.FC<{f: number}> = ({f}) => {
  const crista = 1420 - 1800 * massa(pr(f, 199, 221), 0.3);
  const voo = 1 - massa(pr(f, 203, 232), 0.2);
  const mer = i3(pr(f, 246, 268)); // mergulho no ponto
  const th = lerp(66, 50, 1 - voo) - 5 * pr(f, 232, 250) - 22 * mer;
  const ph = -18 * voo + 0.07 * (f - 232);
  const s = (1.55 + 0.004 * (f - 200)) * Math.exp(3.1 * mer);
  const tx = -70 * voo;
  const ty = 560 * voo;
  const t = f - 229;
  const anel = (d: number, r: number) => {
    const e = o4(pr(t, d, d + 26));
    return t >= d ? <div style={{...abs, left: 403 - r, top: 1034 - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `${9 / s}px solid ${COR.papel}`, opacity: (1 - e) * (1 - pr(mer, 0, 0.2)), transform: `scale(${0.1 + 0.9 * e})`}} /> : null;
  };
  const ponto = t < 0 ? 0 : t < 2 ? 1.5 : t < 4 ? 0.88 : 1;
  return (
    <div style={{...abs, width: 720, height: 1280, clipPath: `inset(${Math.max(0, crista + 136)}px 0 0 0)`}}>
      <div style={{...abs, width: 720, height: 1280, background: '#0F4D60'}} />
      <div style={{...abs, width: 720, height: 1280, perspective: 1000, perspectiveOrigin: `360px ${MY}px`, filter: mer > 0.35 ? `blur(${(mer - 0.35) * 14}px)` : undefined}}>
        <div style={{...abs, left: LX - 403, top: MY - 1034, width: 963, height: 1794, transformOrigin: '403px 1034px', transform: `rotateX(${th}deg) rotateZ(${ph}deg) scale(${s}) translate(${tx}px,${ty}px)`}}>
          <Img src={img('mapa_oceano.jpg')} style={{...abs, width: 963, height: 1794}} />
          {mer < 0.5 ? (
            <>
              <Img src={img('mapa_oceano.jpg')} style={{...abs, top: -1793, width: 963, height: 1794, transform: 'scaleY(-1)'}} />
              <Img src={img('mapa_oceano.jpg')} style={{...abs, left: -962, width: 963, height: 1794, transform: 'scaleX(-1)'}} />
              <Img src={img('mapa_oceano.jpg')} style={{...abs, left: 962, width: 963, height: 1794, transform: 'scaleX(-1)'}} />
              <Img src={img('mapa_oceano.jpg')} style={{...abs, left: -962, top: -1793, width: 963, height: 1794, transform: 'scale(-1,-1)'}} />
              <Img src={img('mapa_oceano.jpg')} style={{...abs, left: 962, top: -1793, width: 963, height: 1794, transform: 'scale(-1,-1)'}} />
            </>
          ) : null}
          {anel(0, 70)}
          {anel(7, 120)}
          <div style={{...abs, left: 403 - 9, top: 1034 - 9, width: 18, height: 18, borderRadius: '50%', background: COR.coral, boxShadow: `0 0 0 ${3.2}px ${COR.papel}`, transform: `scale(${ponto / Math.exp(2.2 * mer)})`, opacity: 1 - pr(mer, 0.25, 0.6)}} />
        </div>
      </div>
      <div style={{...abs, top: -270 * (1 - voo), width: 720, height: 720, background: 'linear-gradient(#0F4D60 0%, #0F4D60 50%, #0F4D6000 100%)', opacity: 1 - mer}} />
    </div>
  );
};
export const MapaCrista: React.FC<{f: number}> = ({f}) => {
  const crista = 1420 - 1800 * massa(pr(f, 199, 221), 0.3);
  if (crista < -300) return null;
  const m = 'linear-gradient(#000 0, #000 30%, transparent 54%)';
  return <Onda n={5} x={300 + (f - 199) * 3} y={crista} st={{WebkitMaskImage: m, maskImage: m}} />;
};

// o peso e a linha: herois que atravessam mao -> mapa
export const PesoLinha: React.FC<{f: number}> = ({f}) => {
  const fp = passo(f);
  const pin = maoY(f) - P3(f);
  const L = 60 + 170 * io3(pr(f, 156, 197));
  const sw = fp > 150 && f < 232 ? 5.5 * Math.sin(((fp - 150) / 27) * Math.PI * 2) * Math.exp(-(fp - 150) * 0.03) * (1 - pr(f, 199, 214)) : 0;
  // depois de solto: cai, a camera acompanha, e ele some la embaixo no mapa
  const sol = pr(f, 199, 229);
  const ry = f < 199 ? pin + L : lerp(maoY(199) + L, MY, massa(sol, 0.3));
  const esc = 0.36 * (1 - 0.9 * i2(pr(f, 205, 229)));
  const topo = Math.min(pin, ry) - 4;
  if (f > 268) return null;
  const somePeso = f >= 229;
  return (
    <div style={{...abs, width: 720, height: 1280, transformOrigin: `${LX}px ${pin}px`, transform: `rotate(${sw}deg)`}}>
      <Linha x={LX} y1={f < 199 ? pin - 6 : Math.min(topo, -20)} y2={ry + 4} w={7} />
      {somePeso ? null : <Rec n="peso.png" x={LX} y={ry} w={428 * esc} ax={210 / 428} ay={42 / 962} />}
    </div>
  );
};
