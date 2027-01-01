import React from 'react';
import {Img} from 'remotion';
import {COR, cl, golpe, i2, i3, lerp, massa, mola, o2, o3, o4, o5, passo, pr, rs, tw} from '../lib/base';
import {Caco, Cheio, Folha, Linha, Onda, Papel, Rec, img} from '../lib/pecas';
import {ALT, Tit, encaixa, larg, wdPara} from '../lib/tipo';

const abs: React.CSSProperties = {position: 'absolute', left: 0, top: 0};
const LX = 360;
const S = 1000; // distancia entre camadas
const FIM = 8 * S + 160;
const T0 = 262;
const T8 = 313; // "oito": parada seca
const V0 = 146; // ja cai nessa velocidade dentro do furo do mapa
// a camera cai acelerando e trava
const cam = (f: number) => {
  const t = Math.min(f, T8) - T0;
  const a = (FIM - 300 - V0 * 51) / (51 * 51 * 0.5);
  return 300 + V0 * t + 0.5 * a * Math.max(0, t) ** 2 + 86 * mola(f - T8, 11, 0.3);
};
const CAM: (number | string)[] = [2, 2, 3, 'mar', 3, 4, 'petroleo', 4, 'petroleo'];
// fase e x de cada camada: a crista branca PULA a faixa da legenda entre dois quadros (nunca fica atras do texto)
// [Y, x]: calculado em /tmp/mar/cs/salto_queda.py com o perfil real de cada crista
const LAY: [number, number][] = [[0, 162], [1000, 428], [1972.4, 741.8], [3031.9, 474], [4072.1, 741.8], [4945.9, 664.8], [5919, 184], [6976.3, 464.8], [7974.2, 184]];
const ESQ = [1, 3, 5, 6, 7]; // 6 e 7 ficam na esquerda: a legenda "depois de" usa o corredor da direita

export const Queda: React.FC<{f: number}> = ({f}) => {
  const c = cam(f);
  const fp = passo(f);
  const t = f - T8;
  const tp = passo(t + 0.01);
  const camadas: React.ReactNode[] = [];
  for (let k = 0; k <= 8; k++) {
    const y = LAY[k][0] - c;
    if (y < -2600 || y > 2600) continue;
    const n = CAM[k];
    const x = LAY[k][1];
    camadas.push(typeof n === 'number' ? <Onda key={`c${k}`} n={n} x={x} y={y} s={1.35} ext /> : <Folha key={`c${k}`} n={n} y={y} x={x} alt={1800} />);
    if (k > 0 && k < 8) {
      // algarismo do quilometro, preso na sua camada, cada vez mais esmagado
      const yb = LAY[k][0] + 640 - c;
      if (yb > -400 && yb < 2400) {
        // deixa o corredor do meio livre para a linha e a legenda: sangra pela borda de fora
        const h = 290 + 30 * k;
        const wd = Math.min(144 - 12.5 * k, wdPara(String(k), 300, h / ALT));
        camadas.push(<Tit key={`n${k}`} t={String(k)} x={ESQ.includes(k) ? 214 : 506} anc={ESQ.includes(k) ? 'e' : 's'} y={yb} h={h} wd={wd} sy={1.16} cor={COR.papel} />);
      }
    }
  }
  // o 8 trava e a pressao termina de esmagar
  const e8 = o4(pr(f, T8, T8 + 9));
  const y8 = 8 * S + 800 - c;
  const entra = pr(f, T0, T0 + 10);
  const esc = lerp(0.04, 0.3, o4(entra));
  // o peso viaja acima da legenda e desce ate o chao no tranco
  const ry = 690 - 60 * o4(pr(f, T0, T0 + 10)) + 60 * i2(pr(f, 296, T8));
  const KM = encaixa('km', 284, 200, 900, 50);
  const gira = t < 0 ? 2.2 * Math.sin((fp / 13) * Math.PI * 2) : 5 * golpe(tp, 14, 0.22);
  const kmE = o5(pr(f, 324, 340));
  const chao = 8 * S + 160 + 885 - c;
  const cacos: React.ReactNode[] = [];
  if (t >= 0) {
    for (let k = 0; k < 22; k++) {
      const s = `q${k}`;
      const lado = k % 2 ? 1 : -1;
      const vx = lado * rs(s + 'x', 3, 17);
      const vy = rs(s + 'y', 9, 27);
      const tt = Math.min(tp, (2 * vy) / 1.5); // voa, cai e fica no chao
      cacos.push(
        <Caco key={k} x={LX + lado * 40 + vx * tt} y={968 - vy * tt + 0.75 * tt * tt + rs(s + 'z', 0, 22)} t={rs(s + 't', 12, 44)} cor={k % 3 ? '#9CC9C4' : COR.papel} rot={rs(s + 'r', 0, 360) + tt * 14 * lado} seed={k} />,
      );
    }
  }
  const nuv = pr(t, 0, 50);
  // onda de folga subindo pela corda depois do tranco
  let corda: React.ReactNode = <Linha x={LX} y1={-20} y2={ry + 6} w={7} />;
  if (t >= 0 && t < 34) {
    const yb = ry - 30 * t;
    const A = 20 * Math.exp(-0.07 * t);
    let d = `M ${LX} ${ry + 6}`;
    for (let y = ry; y >= -20; y -= 20) d += ` L ${(LX + A * Math.exp(-(((y - yb) / 70) ** 2)) * Math.sin((y - yb) / 26)).toFixed(1)} ${y}`;
    corda = (
      <svg style={{...abs, overflow: 'visible'}} width={720} height={1280}>
        <path d={d} stroke={COR.coral} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <div style={{...abs, width: 720, height: 1280, transformOrigin: '360px 600px', transform: `translateY(${-24 * pr(f, 318, 384) ** 1.25}px) scale(${1 + 0.058 * pr(f, 318, 384) ** 1.25})`}}>
      <div style={{...abs, left: -720, top: -1280, width: 2160, height: 3840, background: '#0F4D60'}} />
      {camadas}
      <Tit t="8" x={338} y={y8} h={lerp(400, 500, e8)} wd={lerp(100, 50, e8)} sy={lerp(1.16, 1, e8)} anc="e" cor={COR.papel} />
      {f >= 322 ? (
        <div style={{...abs, width: 720, height: 1280, clipPath: `inset(0 0 ${1280 - (y8 + 12)}px 0)`}}>
          <Tit t="km" x={388} y={y8 + (1 - kmE) * 300} h={KM.h} wd={50} sy={lerp(1, 1.3, o4(pr(f, 328, 348)))} anc="s" cor={COR.papel} />
        </div>
      ) : null}
      {t >= 0 ? (
        <Img src={img('lodo.png')} style={{...abs, left: LX - 420, top: 968 - 330 - 60 * o3(nuv), width: 840, opacity: 0.9 * (1 - i2(nuv)) * pr(t, 0, 3), transformOrigin: '50% 90%', transform: `scale(${0.35 + 0.75 * o4(nuv)})`}} />
      ) : null}
      {cacos}
      {corda}
      <Rec n="peso.png" x={LX} y={ry} w={428 * esc} ax={210 / 428} ay={42 / 962} rot={gira} />
      <Onda n={5} x={300} y={chao} ext />
    </div>
  );
};

// rasgo vertical ao longo da linha: as duas metades do plano se abrem; a borda e papel de verdade (crista girada 90 graus)
const borda = (seed: string, desl: number) => {
  const pts: [number, number][] = [];
  for (let y = -140; y <= 1420; y += 19) pts.push([LX + desl + rs(`${seed}${y}`, -5, 5) + 7 * Math.sin(y / 61), y]);
  return pts;
};
const tear = (p: number) => (p < 0.3 ? 0.06 * (p / 0.3) ** 2 : 0.06 + 0.94 * o3((p - 0.3) / 0.7));
export const Rasgo: React.FC<{p: number; children: React.ReactNode}> = ({p, children}) => {
  const e = tear(p);
  const b = borda('rg', 0).map(([x, y]) => `${x.toFixed(1)}px ${y}px`).join(',');
  const esq = `polygon(-400px -140px, ${b}, -400px 1420px)`;
  const dir = `polygon(1120px -140px, ${b}, 1120px 1420px)`;
  const dx = 400 * e;
  const mostra = pr(e, 0, 0.05);
  const lado = (clip: string, s: number) => (
    <div style={{...abs, width: 720, height: 1280, transformOrigin: `${LX}px 2700px`, transform: `translateX(${s * dx}px) rotate(${s * 2.6 * e}deg)`}}>
      <Img
        src={img('onda_papel.png')}
        style={{...abs, left: s < 0 ? LX + 92 - 70 * (1 - mostra) : LX - 92 + 70 * (1 - mostra), top: s < 0 ? -110 : 1390, width: 1500, height: 560, maxWidth: 'none', transformOrigin: '0 0', transform: `rotate(${s < 0 ? 90 : -90}deg)`}}
      />
      <div style={{...abs, left: -400, top: -140, width: 1520, height: 1560, clipPath: clip.replace(/(-?[\d.]+)px (-?[\d.]+)px/g, (_m, x, y) => `${Number(x) + 400}px ${Number(y) + 140}px`)}}>
        <div style={{...abs, left: 400, top: 140, width: 720, height: 1280}}>{children}</div>
      </div>
    </div>
  );
  return (
    <>
      {lado(esq, -1)}
      {lado(dir, 1)}
    </>
  );
};

// ---------- 1960: o mundo coral ----------
export const D4 = 1204;
export const P4 = (f: number) => D4 * massa(pr(f, 426, 464), 0.42);
export const Dia: React.FC<{f: number}> = ({f}) => {
  const t = f - 364;
  const sobe = massa(pr(f, 392, 416), 0.2);
  const aperta = o4(pr(f, 396, 424));
  const wd = lerp(140, 90, aperta) - 5 * pr(f, 424, 460);
  const fs = 664 / larg('1960', wd);
  const sy = (lerp(250, 430, aperta) + 0.5 * Math.max(0, f - 420)) / (fs * ALT);
  const zoom = 1.12 - 0.12 * o3(pr(f, 364, 402));
  const dx = -1.7 * t;
  const p = P4(f);
  return (
    <div style={{...abs, width: 720, height: 1280, overflow: 'hidden'}}>
      <div style={{...abs, width: 720, height: 1280, transformOrigin: '360px 760px', transform: `scale(${zoom})`}}>
        <Papel n="coral" dx={dx * 0.14} dy={-p * 0.03} />
        <Tit t="1960" x={372 + dx * 0.28} y={782 + (1 - sobe) * 520 - 0.3 * Math.max(0, f - 416) - p * 0.8} h={fs * ALT} wd={wd} sy={sy} cor={COR.papel} />
        <Img src={img('dia_frente.png')} style={{...abs, left: -430 + dx * 0.62, top: 500 - p, width: 1560, maxWidth: 'none'}} />
        <Img src={img('dia_onda.png')} style={{...abs, left: -430 + dx * 1.5, top: 806 - p * 1.3, width: 1700, maxWidth: 'none'}} />
      </div>
    </div>
  );
};
