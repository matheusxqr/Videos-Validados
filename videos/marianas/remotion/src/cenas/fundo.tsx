import React from 'react';
import {Img} from 'remotion';
import {COR, cl, golpe, i2, i3, io2, io3, lerp, massa, mola, o2, o3, o4, o5, passo, pr, rs, trap} from '../lib/base';
import {Caco, Cheio, Linha, Onda, Papel, img} from '../lib/pecas';
import {ALT, Tit, encaixa, larg} from '../lib/tipo';
import {Trieste, sobe9} from './gente';

const abs: React.CSSProperties = {position: 'absolute', left: 0, top: 0};
const cheio: React.CSSProperties = {...abs, width: 720, height: 1280};

// ---------- 9.000 m: a letra esmagada ao extremo ----------
export const Nove: React.FC<{f: number}> = ({f}) => {
  const t = '9.000 m';
  const wd = lerp(92, 50, o4(pr(f, 762, 795)));
  const fs = 600 / larg(t, wd);
  const vis = lerp(230, 430, o3(pr(f, 762, 797)));
  return <Tit t={t} x={360} y={884 + 1150 * (1 - sobe9(f))} h={fs * ALT} wd={wd} sy={vis / (fs * ALT)} />;
};

// ---------- cacos: o proprio quadro quebra ----------
type Peca = {clip: string; cx: number; cy: number; ux: number; uy: number; k: number};
export const cacosRad = (cx: number, cy: number, seed: string, n: number, rext = 0): Peca[] => {
  const ang: number[] = [];
  const a0 = rs(seed, 0, 6.28);
  for (let i = 0; i < n; i++) ang.push(a0 + ((i + rs(`${seed}a${i}`, -0.28, 0.28)) / n) * Math.PI * 2);
  const rr = ang.map((_a, i) => rs(`${seed}r${i}`, 170, 400));
  type Pt = [number, number];
  // cada raio e uma trinca quebrada (nao uma reta), dividida pelos dois cacos vizinhos
  const raio = ang.map((a, i) => {
    const p = (r: number, k: number, amp: number): Pt => {
      const o = amp * rs(`${seed}o${i}_${k}`, -1, 1);
      return [cx + r * Math.cos(a) - o * Math.sin(a), cy + r * Math.sin(a) + o * Math.cos(a)];
    };
    const R = rr[i];
    return {
      dentro: [p(R * 0.22, 0, 9), p(R * 0.48, 1, 15), p(R * 0.76, 2, 12)],
      j: p(R, 9, 0),
      fora: rext
        ? [...[70, 170, 320, 520].filter((d) => R + d < rext - 70).map((d, q) => p(R + d, 3 + q, [14, 22, 26, 30][q])), p(rext + rs(`${seed}z${i}`, -45, 45), 8, 0)]
        : [p(R + 70, 3, 14), p(R + 170, 4, 22), p(R + 320, 5, 26), p(R + 520, 6, 30), p(R + 800, 7, 30), p(1900, 8, 0)],
    };
  });
  const P: Peca[] = [];
  const mk = (pts: Pt[], k: number) => {
    const mx = pts.reduce((t, q) => t + q[0], 0) / pts.length;
    const my = pts.reduce((t, q) => t + q[1], 0) / pts.length;
    const d = Math.hypot(mx - cx, my - cy) || 1;
    P.push({clip: `polygon(${pts.map((q) => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(',')})`, cx: cl(mx, 0, 720), cy: cl(my, 0, 1280), ux: (mx - cx) / d, uy: (my - cy) / d, k});
  };
  for (let i = 0; i < n; i++) {
    const A = raio[i];
    const B = raio[(i + 1) % n];
    const a = ang[i];
    const b = i + 1 < n ? ang[i + 1] : ang[0] + Math.PI * 2;
    const m = (a + b) / 2;
    const rm = (rr[i] + rr[(i + 1) % n]) / 2 + rs(`${seed}m${i}`, -40, 60);
    const M: Pt = [cx + rm * Math.cos(m), cy + rm * Math.sin(m)];
    const M2: Pt = [cx + (rm + 8) * Math.cos(m + 0.05), cy + (rm + 8) * Math.sin(m + 0.05)];
    mk([[cx, cy], ...A.dentro, A.j, M, B.j, ...[...B.dentro].reverse()], i * 2);
    const longe: Pt[] = [];
    if (rext) {
      const nn = Math.max(2, Math.round((b - a) / 0.035));
      for (let q = 1; q < nn; q++) {
        const aa = a + ((b - a) * q) / nn;
        const r2 = rext + rs(`${seed}w${i}_${q}`, -20, 20) + 38 * Math.sin(aa * 9 + i);
        longe.push([cx + r2 * Math.cos(aa), cy + r2 * Math.sin(aa)]);
      }
    } else longe.push([cx + 1900 * Math.cos(m), cy + 1900 * Math.sin(m)]);
    mk([A.j, ...A.fora, ...longe, ...[...B.fora].reverse(), B.j, M2], i * 2 + 1);
  }
  return P;
};
export const Cacos: React.FC<{pecas: Peca[]; mov: (p: Peca, i: number) => {dx: number; dy: number; rot: number}; children: React.ReactNode; orla?: boolean}> = ({pecas, mov, children, orla}) => (
  <>
    {pecas.map((p, i) => {
      const m = mov(p, i);
      return (
        <div key={i} style={{...cheio, transformOrigin: `${p.cx}px ${p.cy}px`, transform: `translate(${m.dx}px,${m.dy}px) rotate(${m.rot}deg)`}}>
          {orla ? <div style={{...cheio, left: -400, top: -400, width: 1520, height: 2400, background: COR.papel, clipPath: p.clip.replace(/(-?[\d.]+)px (-?[\d.]+)px/g, (_m, x, y) => `${Number(x) + 400}px ${Number(y) + 400}px`), transformOrigin: `${p.cx + 400}px ${p.cy + 400}px`, transform: 'translate(0px,5px) scale(1.012)'}} /> : null}
          <div style={{...cheio, left: -400, top: -400, width: 1520, height: 2400, clipPath: p.clip.replace(/(-?[\d.]+)px (-?[\d.]+)px/g, (_m, x, y) => `${Number(x) + 400}px ${Number(y) + 400}px`)}}><div style={{...cheio, left: 400, top: 400}}>{children}</div></div>
        </div>
      );
    })}
  </>
);

// cacos de papel: 3 aneis, borda branca rasgada e sombra curta
type Pt2 = [number, number];
type PecaP = {clip: string; orla: string; sombra: string; cx: number; cy: number; ux: number; uy: number; anel: number};
const OX = 800;
const OY = 640;
const rasgar = (pts: Pt2[], sd: string) => {
  let S = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    S += a[0] * b[1] - b[0] * a[1];
  }
  const sg = S > 0 ? 1 : -1;
  const foto: Pt2[] = [];
  const orla: Pt2[] = [];
  let q = 0;
  const fase = rs(sd, 0, 6);
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (sg * (b[1] - a[1])) / L;
    const ny = (-sg * (b[0] - a[0])) / L;
    const n = Math.max(1, Math.ceil(L / 8));
    for (let t = 0; t < n; t++, q++) {
      const x = a[0] + ((b[0] - a[0]) * t) / n;
      const y = a[1] + ((b[1] - a[1]) * t) / n;
      const r1 = rs(`${sd}f${q}`, 0, 1);
      const r2 = rs(`${sd}g${q}`, 0, 1);
      const d1 = -3.4 * r1 * r1;
      const d2 = 2.2 + 4.2 * (0.5 + 0.5 * Math.sin(q * 0.31 + fase)) * (0.5 + 0.5 * Math.sin(q * 0.073 + fase * 2)) + 3.6 * r2 * r2;
      foto.push([x + nx * d1, y + ny * d1]);
      orla.push([x + nx * d2, y + ny * d2]);
    }
  }
  return {foto, orla};
};
const poli = (pts: Pt2[], dx = 0, dy = 0) => `polygon(${pts.map((q) => `${(q[0] + dx).toFixed(1)}px ${(q[1] + dy).toFixed(1)}px`).join(',')})`;
export const cacosPapel = (cx: number, cy: number, seed: string, n: number, rext: number): PecaP[] => {
  const ang: number[] = [];
  const a0 = rs(seed, 0, 6.28);
  for (let i = 0; i < n; i++) ang.push(a0 + ((i + rs(`${seed}a${i}`, -0.26, 0.26)) / n) * Math.PI * 2);
  const R1 = ang.map((_a, i) => rs(`${seed}r${i}`, 150, 300));
  const R2 = R1.map((r, i) => r + rs(`${seed}s${i}`, 230, 380));
  const R3 = ang.map((_a, i) => rext + rs(`${seed}z${i}`, -40, 40));
  const pt = (i: number, r: number, key: number, amp: number): Pt2 => {
    const a = ang[i];
    const o = amp * rs(`${seed}o${i}_${key}`, -1, 1);
    return [cx + r * Math.cos(a) - o * Math.sin(a), cy + r * Math.sin(a) + o * Math.cos(a)];
  };
  const raio = ang.map((_a, i) => ({
    s0: [pt(i, R1[i] * 0.3, 0, 8), pt(i, R1[i] * 0.65, 1, 13)],
    j1: pt(i, R1[i], 2, 0),
    s1: [pt(i, lerp(R1[i], R2[i], 0.33), 3, 16), pt(i, lerp(R1[i], R2[i], 0.67), 4, 18)],
    j2: pt(i, R2[i], 5, 0),
    s2: [pt(i, lerp(R2[i], R3[i], 0.25), 6, 20), pt(i, lerp(R2[i], R3[i], 0.5), 7, 24), pt(i, lerp(R2[i], R3[i], 0.75), 8, 20)],
    j3: pt(i, R3[i], 9, 0),
  }));
  const P: PecaP[] = [];
  const mk = (pts: Pt2[], anel: number, sd: string) => {
    const mx = pts.reduce((t, q) => t + q[0], 0) / pts.length;
    const my = pts.reduce((t, q) => t + q[1], 0) / pts.length;
    const d = Math.hypot(mx - cx, my - cy) || 1;
    const r = rasgar(pts, sd);
    P.push({clip: poli(r.foto, OX, OY), orla: poli(r.orla, OX, OY), sombra: poli(r.orla, OX + 4, OY + 9), cx: cl(mx, 0, 720), cy: cl(my, 0, 1280), ux: (mx - cx) / d, uy: (my - cy) / d, anel});
  };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const A = raio[i];
    const B = raio[j];
    const a = ang[i];
    const b = i + 1 < n ? ang[i + 1] : ang[0] + Math.PI * 2;
    const m = (a + b) / 2;
    const md = (ra: number, rb: number, key: number): Pt2 => {
      const r = (ra + rb) / 2 + rs(`${seed}m${i}_${key}`, -35, 55);
      return [cx + r * Math.cos(m), cy + r * Math.sin(m)];
    };
    const M1 = md(R1[i], R1[j], 1);
    const M2 = md(R2[i], R2[j], 2);
    const arco: Pt2[] = [];
    const nn = Math.max(2, Math.round((b - a) / 0.12));
    for (let q = 1; q < nn; q++) {
      const aa = a + ((b - a) * q) / nn;
      const r = lerp(R3[i], R3[j], q / nn) + rs(`${seed}w${i}_${q}`, -34, 34);
      arco.push([cx + r * Math.cos(aa), cy + r * Math.sin(aa)]);
    }
    mk([[cx, cy], ...A.s0, A.j1, M1, B.j1, ...[...B.s0].reverse()], 0, `${seed}p${i}a`);
    mk([A.j1, ...A.s1, A.j2, M2, B.j2, ...[...B.s1].reverse(), B.j1, M1], 1, `${seed}p${i}b`);
    mk([A.j2, ...A.s2, A.j3, ...arco, B.j3, ...[...B.s2].reverse(), B.j2, M2], 2, `${seed}p${i}c`);
  }
  return P;
};
const caixa: React.CSSProperties = {position: 'absolute', left: -OX, top: -OY, width: 2320, height: 2500};
const CacosPapel: React.FC<{pecas: PecaP[]; mov: (p: PecaP, i: number) => {dx: number; dy: number; rot: number}; children: React.ReactNode}> = ({pecas, mov, children}) => (
  <>
    {pecas.map((p, i) => {
      const m = mov(p, i);
      return (
        <div key={i} style={{...cheio, transformOrigin: `${p.cx}px ${p.cy}px`, transform: `translate(${m.dx}px,${m.dy}px) rotate(${m.rot}deg)`}}>
          <div style={{...caixa, background: 'rgba(5,22,41,.4)', clipPath: p.sombra}} />
          <div style={{...caixa, background: COR.papel, clipPath: p.orla}} />
          <div style={{...caixa, clipPath: p.clip}}>
            <div style={{...cheio, left: OX, top: OY}}>{children}</div>
          </div>
        </div>
      );
    })}
  </>
);

const PE = cacosRad(430, 600, 'estalo', 5);
const ESF: [number, number] = [339, 377]; // a esfera do Trieste no quadro dos 9.000
export const Estalo: React.FC<{f: number}> = ({f}) => {
  const t = f - 797;
  const tp = passo(t + 0.01);
  const passo12 = tp < 2.5 ? 1.5 : tp < 5 ? 0.45 : 0.62;
  const voa = i3(pr(f, 817, 835));
  const z = Math.exp(2.3 * voa);
  const tr = golpe(t, 7, 0.32);
  return (
    <div style={{...cheio}}>
      <Cheio cor={COR.coral} op={1 - pr(f, 818, 825)} />
      <div style={{...cheio, transformOrigin: `${ESF[0]}px ${ESF[1]}px`, transform: `translate(${9 * tr}px,${-13 * tr}px) scale(${z})`, opacity: 1 - pr(f, 829, 835)}}>
        <Cacos
          pecas={PE}
          mov={(p, i) => {
            const d = (7 + 13 * rs(`ed${i}`, 0, 1)) * passo12 + 500 * voa * (0.5 + rs(`ef${i}`, 0, 1));
            return {dx: p.ux * d, dy: p.uy * d, rot: rs(`er${i}`, -1.7, 1.7) * passo12 + rs(`eq${i}`, -16, 16) * voa};
          }}
        >
          <Trieste f={f} />
          <Nove f={f} />
        </Cacos>
      </div>
    </div>
  );
};

// ---------- A JANELA ----------
const SJ = 3.2;
const JC: [number, number] = [360, 520];
const HX = 226; // centro do furo da escotilha em esfera.png
const HY = 916;
const JanelaCorpo: React.FC<{f: number; zp: number}> = ({f, zp}) => {
  const fp = passo(f);
  const n = Math.max(0, Math.floor((fp - 831) / 2.5));
  const r = f < 866 ? Math.min(165, n * 15 + (n > 0 ? 22 : 0)) : [250, 380, 520][Math.min(2, Math.floor((fp - 865) / 2.5))];
  const tr = golpe(f - 866, 7, 0.3) + 0.6 * golpe(f - 878, 7, 0.3);
  const r2 = fp < 877.5 ? 0 : [110, 250, 430][Math.min(2, Math.floor((fp - 877.5) / 2.5))];
  const sobeW = 1150 * i3(pr(f, 884, 896));
  const W = encaixa('trincou.', 600, 132);
  const racha = fp >= 870;
  // reflexo: uma faixa de luz atravessa o vidro enquanto a camera avanca
  const gx = lerp(-190, 500, io2(pr(f, 822, 872)));
  const corte = 'polygon(-40px -60px, 372px -60px, 338px 46%, 386px 52%, 352px 160%, -40px 160%)';
  const corte2 = 'polygon(372px -60px, 760px -60px, 760px 160%, 352px 160%, 386px 52%, 338px 46%)';
  const entra = fp < 864 ? 0 : fp < 866.5 ? 1.25 : fp < 869 ? 0.97 : 1;
  const palavra = (
    <div style={{...abs, left: 60, top: 0, width: 600, height: 1280}}>
      <Tit t="trincou." x={300} y={1014} h={W.h} wd={W.wd} sy={1.12} />
    </div>
  );
  return (
    <div style={{...cheio, transform: `translate(${-8 * tr}px,${11 * tr}px)`}}>
      <Img src={img('papel_petroleo.jpg')} style={{...abs, left: -800, top: -700, width: 2320, height: 2600, maxWidth: 'none'}} />
      <Img src={img('esfera.png')} style={{...abs, left: JC[0] - HX * SJ, top: JC[1] - HY * SJ, width: 742 * SJ, maxWidth: 'none'}} />
      <div style={{...abs, left: -800, top: -700, width: 2320, height: 2600, background: '#4F9DB4', mixBlendMode: 'multiply'}} />
      <div style={{...abs, left: JC[0] - 59 * SJ, top: JC[1] - 66 * SJ, width: 118 * SJ, height: 132 * SJ, borderRadius: '50%', transform: 'rotate(-22deg)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, background: 'rgba(7,28,46,.5)'}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(140deg, rgba(240,244,242,.2) 0%, rgba(240,244,242,.05) 24%, rgba(240,244,242,0) 40%)'}} />
        {gx > -260 && gx < 520 ? (
          <>
            <div style={{position: 'absolute', left: gx, top: -120, width: 56, height: 700, background: 'rgba(240,244,242,.21)', transform: 'rotate(40deg)'}} />
            <div style={{position: 'absolute', left: gx - 70, top: -120, width: 13, height: 700, background: 'rgba(240,244,242,.15)', transform: 'rotate(40deg)'}} />
          </>
        ) : null}
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', boxShadow: 'inset 16px 20px 44px rgba(5,22,41,.7), inset -6px -8px 22px rgba(120,190,205,.16)'}} />
      </div>
      <div style={{...abs, left: -800, top: 700, width: 2320, height: 1200, background: 'linear-gradient(#0D3A5200, #0D3A52B0 30%, #0D3A52CC 52%)'}} />
      <Img src={img('papel_textura.jpg')} style={{...abs, left: -800, top: -700, width: 2320, height: 2600, maxWidth: 'none', mixBlendMode: 'multiply'}} />
      {r > 0 ? (
        <div
          style={{
            ...abs, left: JC[0] - 440 * 0.86, top: JC[1] - 570 * 0.86, width: 864 * 0.86, height: 1152 * 0.86, background: COR.coral,
            WebkitMaskImage: `url(${img('vidro.png')})`, maskImage: `url(${img('vidro.png')})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%',
            clipPath: `circle(${r}px at ${440 * 0.86}px ${570 * 0.86}px)`,
          }}
        />
      ) : null}
      {r2 > 0 ? (
        <div
          style={{
            ...abs, left: JC[0] - 440 * 1.1, top: JC[1] - 570 * 1.1, width: 864 * 1.1, height: 1152 * 1.1, background: COR.coral,
            WebkitMaskImage: `url(${img('vidro.png')})`, maskImage: `url(${img('vidro.png')})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%',
            clipPath: `circle(${r2}px at ${440 * 1.1}px ${570 * 1.1}px)`, transformOrigin: `${440 * 1.1}px ${570 * 1.1}px`, transform: 'rotate(137deg) scaleX(-1)',
          }}
        />
      ) : null}
      {entra > 0 && sobeW < 1140 ? (
        <div style={{...cheio, transformOrigin: `${JC[0]}px ${JC[1]}px`, transform: `scale(${1 / zp}) translateY(${-sobeW}px)`}}>
        <div style={{...cheio, transformOrigin: '360px 950px', transform: `scale(${entra})`}}>
          <div style={{...cheio, clipPath: corte.replace(/(\d+)px (-?\d+)px/g, (_m, x, y) => `${Number(x) + 0}px ${Number(y) + 880}px`).replace(/46%/g, '940px').replace(/52%/g, '968px').replace(/160%/g, '1100px'), transform: racha ? 'translate(-7px,-9px) rotate(-1.6deg)' : undefined, transformOrigin: '200px 950px'}}>{palavra}</div>
          <div style={{...cheio, clipPath: corte2.replace(/(\d+)px (-?\d+)px/g, (_m, x, y) => `${Number(x) + 0}px ${Number(y) + 880}px`).replace(/46%/g, '940px').replace(/52%/g, '968px').replace(/160%/g, '1100px'), transform: racha ? 'translate(9px,12px) rotate(2.1deg)' : undefined, transformOrigin: '520px 950px'}}>{palavra}</div>
        </div>
        </div>
      ) : null}
    </div>
  );
};
const PJ = cacosPapel(360, 520, 'janela', 6, 1040);
export const Janela: React.FC<{f: number}> = ({f}) => {
  const ent = o4(pr(f, 816, 840));
  const zp = 1 + 0.003 * Math.max(0, f - 828) * pr(f, 828, 842) + 0.13 * io2(pr(f, 864, 894));
  const z = lerp(0.62, 1, ent) * zp;
  const quebra = f >= 890;
  const corpo = <JanelaCorpo f={f} zp={zp} />;
  return (
    <div style={{...cheio, transformOrigin: `${JC[0]}px ${JC[1]}px`, transform: `scale(${z})`, opacity: pr(f, 816, 822)}}>
      {quebra ? (
        <CacosPapel
          pecas={PJ}
          mov={(p, i) => {
            const t0 = 888 + 7 * (1 - cl((p.cy - 150) / 900)) + rs(`jd${i}`, 0, 2.5);
            const e = i2(pr(f, t0, t0 + 22));
            return {dx: (p.ux * 170 + rs(`jx${i}`, -70, 70)) * e, dy: -(1500 + rs(`jy${i}`, 0, 500)) * e, rot: rs(`jr${i}`, -30, 30) * e};
          }}
        >
          {corpo}
        </CacosPapel>
      ) : (
        corpo
      )}
    </div>
  );
};

// ---------- A FOSSA, O FUNDO, OS 20 MINUTOS, O LODO ----------
const D6 = 1500;
const linF = (f: number) => {
  if (f <= 940) return 3.2 * (f - 888);
  const t = Math.min(f - 940, 36);
  return 166.4 + 3.2 * (t - (t * t) / 72);
};
const camF = (f: number) => linF(f) + D6 * massa(pr(f, 940, 976), 0.35);
const CAMFIM = camF(2000);
const RX = 360;
const RY = 392;
const RR = 226;
export const Fossa: React.FC<{f: number}> = ({f}) => {
  const fp = passo(f);
  const Y = camF(f);
  const pouso = massa(pr(f, 942, 973), 0.35);
  const sai = massa(pr(f, 1034, 1052), 0.3); // a camera baixa mais um pouco: o texto sai por cima
  const s = lerp(0.108, 0.27, pouso);
  const quique = f >= 973 ? 7 * golpe(passo(f - 973) + 0.01, 13, 0.25) : 0;
  const pe = lerp(470 + 0.7 * (f - 888), 806, pouso) - 44 * sai - quique + (f < 942 ? 0 : 0);
  const tx = RX;
  const ty = pe - 565 * s;
  const paredes: React.ReactNode[] = [];
  if (f < 978) {
    const mkW = 'linear-gradient(#000 64%, transparent 97%)';
    ([[3, 0.55, 40], [2, 0.78, 62], [1, 1, 84]] as const).forEach(([n, m, afasta]) => {
      const top = -70 * m - Y * m - 1900 * (1 - m) * massa(pr(f, 942, 974), 0.35);
      paredes.push(<Img key={`e${n}`} src={img(`parede_e${n}.png`)} style={{...abs, left: -afasta - 30 * (1 - o3(pr(f, 888, 930))) * m, top, width: 620, WebkitMaskImage: mkW, maskImage: mkW}} />);
      paredes.push(<Img key={`d${n}`} src={img(`parede_d${n}.png`)} style={{...abs, left: 100 + afasta + 30 * (1 - o3(pr(f, 888, 930))) * m, top, width: 620, WebkitMaskImage: mkW, maskImage: mkW}} />);
    });
  }
  const leitoY = -418 + (CAMFIM - Y) - 44 * sai;
  // poeira do pouso
  const tpo = passo(f - 972);
  const po: React.ReactNode[] = [];
  if (f >= 972 && f < 1040) {
    for (let k = 0; k < 16; k++) {
      const sd = `po${k}`;
      const lado = k % 2 ? 1 : -1;
      const vx = lado * rs(sd + 'x', 2, 11);
      const vy = rs(sd + 'y', 3, 12);
      const tt = Math.min(tpo, (2 * vy) / 0.5);
      po.push(<Caco key={k} x={RX - 20 + lado * 50 + vx * tt} y={812 + rs(sd + 'h', -6, 22) - vy * tt + 0.25 * tt * tt} t={rs(sd + 't', 9, 26)} cor={k % 3 ? '#7FA5A6' : '#B9CFCB'} rot={rs(sd + 'r', 0, 360) + tt * 9 * lado} seed={k} op={1 - pr(tpo, (2 * vy) / 0.5 - 2, (2 * vy) / 0.5 + 7)} />);
    }
  }
  const nuv = pr(f, 971, 1046);
  // texto do fundo
  const Q = encaixa('quase', 400, 112, 900, 70);
  const cQ = massa(pr(f, 973, 989), 0.4);
  const tM = '11.000 m';
  const eM = o5(pr(f, 990, 1010));
  const wdM = lerp(120, 50, eM);
  const espM = 0.022;
  const fsM = 572 / (larg(tM, wdM) + espM * tM.length);
  const visM = lerp(110, 222, eM) + 6 * mola(f - 1004, 14, 0.2) + 22 * pr(f, 1006, 1040);
  // a pressao aperta o numero aos poucos, com tres rangidos
  const RG = [1013, 1021, 1029];
  const aperto = 0.5 * pr(f, 1008, 1038) + RG.reduce((t, q) => t + 0.5 / 3 * o3(pr(f, q, q + 4)), 0);
  const range = RG.reduce((t, q) => t + golpe(f - q, 8, 0.4), 0);
  // a camera afunda devagar para o Trieste e depois gira em volta dele (o chao desliza em cisalha)
  const zc = 1 + 0.00105 * trap(f, 976, 1134, 16);
  const giro = trap(f, 1040, 1124, 16) / 68;
  // sedimento em suspensao: sobe com o pouso, assenta devagar e passa de lado quando a camera gira
  const sed: React.ReactNode[] = [];
  if (f >= 974 && f < 1136) {
    const t = f - 974;
    for (let k = 0; k < 36; k++) {
      const sd = `sd${k}`;
      const d = rs(sd + 'd', 0, 1);
      const lado = k % 2 ? 1 : -1;
      const nasce = pr(t, k * 0.35, k * 0.35 + 7);
      if (nasce <= 0) continue;
      const x = RX + lado * (rs(sd + 'x', 20, 90) + rs(sd + 'e', 30, 340) * (1 - Math.exp(-t / 17))) - 150 * giro * (d - 0.3);
      const y = 806 - rs(sd + 'u', 30, 360) * (1 - Math.exp(-t / 13)) + rs(sd + 'v', 0.3, 0.8) * (0.5 + d) * t;
      sed.push(<Caco key={k} x={x} y={y} t={(4 + 9 * d) * nasce} cor={k % 3 ? '#7FA5A6' : '#B9CFCB'} rot={rs(sd + 'r', 0, 360) + t * rs(sd + 'w', -1.6, 1.6)} seed={k + 40} op={0.55 + 0.45 * d} />);
    }
  }
  // anel dos 20 minutos
  // batida a cada quarto de volta (5 tracos) e no fecho do anel
  const bate = [0, 5, 10, 15, 19].reduce((t, i) => t + golpe(f - Math.ceil((1053 + i * 2.25) / 2.5) * 2.5, 9, 0.32), 0); // no quadro em que o traco aparece: 1055, 1065, 1078, 1088, 1098
  const RRb = RR + 9 * bate;
  const tr: React.ReactNode[] = [];
  for (let i = 0; i < 20; i++) {
    const t0 = 1053 + i * 2.25;
    if (fp < t0) break;
    const d = fp - t0;
    const a = (-90 + 18 * i) * (Math.PI / 180);
    const sc = d < 2.5 ? 1.7 : d < 5 ? 1.18 : 1;
    tr.push(
      <Img key={i} src={img(`risco${1 + (i % 6)}.png`)} style={{...abs, left: RX + RRb * Math.cos(a) - 21, top: RY + RRb * Math.sin(a) - 31, width: 42, height: 62, transform: `rotate(${-90 + 18 * i + 180 + rs(`an${i}`, -7, 7)}deg) scale(${sc})`}} />,
    );
  }
  const V20 = encaixa('20', 236, 170, 900, 150);
  const VM = encaixa('min', 236, 74, 900, 150);
  const some20 = pr(f, 1112, 1130);
  // lodo: sobe do chao e cobre tudo
  const lodo: React.ReactNode[] = [];
  if (f >= 1094) {
    for (let k = 0; k < 7; k++) {
      const e = pr(f, 1094 + k * 5, 1150 + k * 5);
      if (e <= 0) continue;
      const x = [360, 120, 600, 300, 520, 200, 420][k] + (k % 2 ? 1 : -1) * 0.9 * (f - 1094);
      const sc = 0.9 + 2.3 * o2(e) + 0.004 * (f - 1094);
      lodo.push(<Img key={k} src={img('lodo_s.png')} style={{...abs, left: x - 672, top: 1040 - 560 - 500 * o2(e) - (k % 3) * 50 - 0.5 * (f - 1094), width: 1344, maxWidth: 'none', opacity: Math.min(1, e * 4) * (k >= 4 ? 0.8 : 1), transform: `scale(${k % 2 ? -sc : sc},${sc}) rotate(${rs(`lr${k}`, -14, 14)}deg)`}} />);
    }
  }
  // dentro do lodo: nuvens em profundidades diferentes cruzam; o Trieste e a corda aparecem e somem
  const turvo: React.ReactNode[] = [];
  if (f >= 1116) {
    const t = f - 1116;
    const abre = 1 + 0.06 * io2(pr(f, 1150, 1192));
    const mkL = (cor: string, k: number, x: number, y: number, sc: number, op: number) => (
      <div key={`m${k}`} style={{...abs, left: x - 672, top: y - 470, width: 1344, height: 756, background: cor, opacity: op, WebkitMaskImage: `url(${img('lodo_s.png')})`, maskImage: `url(${img('lodo_s.png')})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', transform: `scale(${k % 2 ? -sc : sc},${sc})`}} />
    );
    const eS = pr(f, 1130, 1150);
    const sS = lerp(0.27, 0.4, io2(pr(f, 1124, 1178)));
    const opS = Math.sin(Math.PI * pr(f, 1128, 1174)) ** 0.7;
    const yS = pe - 30 * io2(pr(f, 1124, 1178));
    const yL = lerp(RY - RR - 6, yS - 565 * sS + 6, massa(eS, 0.3));
    turvo.push(
      <div key="t" style={{...cheio, transformOrigin: '360px 600px', transform: `scale(${abre})`, opacity: pr(f, 1116, 1130)}}>
        {mkL('#537C80', 0, 250 + 1.5 * t, 500 - 0.5 * t, 1.5, 0.75)}
        {mkL('#537C80', 1, 620 - 1.9 * t, 1010 - 0.7 * t, 1.8, 0.7)}
        {mkL('#587F83', 2, 900 - 1.2 * t, 130 - 0.3 * t, 1.3, 0.6)}
        <Linha x={RX} y1={-200} y2={yL} w={7} op={0.35 + 0.65 * opS} />
        <div style={{...abs, left: RX - 680 * sS, top: yS - 590 * sS, width: 1111 * sS, height: 618 * sS, background: '#335D62', opacity: 0.9 * opS, WebkitMaskImage: `url(${img('trieste.png')})`, maskImage: `url(${img('trieste.png')})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%'}} />
        <Img src={img('lodo_s.png')} style={{...abs, left: 1050 - 5.2 * t - 672, top: 700 - 0.9 * t - 470, width: 1344, maxWidth: 'none', opacity: 0.95, transform: 'scale(1.25)'}} />
        <Img src={img('lodo_s.png')} style={{...abs, left: -420 + 4.1 * t - 672, top: 420 - 0.6 * t - 470, width: 1344, maxWidth: 'none', opacity: 0.9, transform: 'scale(-1.05,1.05)'}} />
        <Img src={img('lodo_s.png')} style={{...abs, left: 1500 - 6.4 * t - 672, top: 1120 - 1.2 * t - 470, width: 1344, maxWidth: 'none', opacity: 0.95, transform: 'scale(1.5)'}} />
      </div>,
    );
  }
  const tampa = io2(pr(f, 1106, 1134));
  return (
    <div style={{...cheio, transformOrigin: '360px 700px', transform: zc > 1 ? `scale(${zc})` : undefined}}>
      <Papel n="petroleo" />
      <Cheio cor={COR.tinta} op={0.55} />
      {paredes}
      {leitoY < 1300 ? <Img src={img('leito.jpg')} style={{...abs, left: -140, top: leitoY, width: 1000, maxWidth: 'none', transformOrigin: `500px ${762 - leitoY}px`, transform: giro > 0 ? `skewX(${11 * giro}deg)` : undefined, WebkitMaskImage: 'linear-gradient(transparent 4%, #000 56%)', maskImage: 'linear-gradient(transparent 4%, #000 56%)'}} /> : null}
      {f < 990 ? <Onda n={5} x={420 + 0.8 * (f - 888)} y={776 - (Y - linF(f)) * 1.25 + 520 * (1 - o4(pr(f, 886, 902)))} ext funde /> : null}
      <Linha x={tx} y1={-30} y2={f < 1046 ? ty + 4 : lerp(ty + 4, RY - RR - 6, o4(pr(f, 1046, 1056)))} w={7} />
      {f >= 973 && sai < 1 ? (
        <div style={{...cheio, transform: `translateY(${-900 * sai}px)`}}>
          <Tit t="quase" x={360} y={300 - 520 * (1 - cQ)} h={Q.h} wd={Q.wd} sy={1 - 0.08 * golpe(f - 987, 10, 0.3)} />
          {f >= 990 ? <Tit t={tM} x={360} y={606} h={fsM * ALT} wd={wdM} esp={espM} sx={1 - 0.14 * aperto + 0.012 * range} sy={(visM / (fsM * ALT)) * (1 + 0.025 * range)} op={pr(f, 990, 992)} /> : null}
        </div>
      ) : null}
      {f >= 971 && nuv < 1 ? <Img src={img('lodo_s.png')} style={{...abs, left: RX - 500, top: 812 - 400 - 50 * o3(nuv), width: 1000, opacity: 0.95 * (1 - i2(nuv)) * pr(f, 971, 974), transformOrigin: '50% 90%', transform: `scale(${0.4 + 0.8 * o4(nuv)})`}} /> : null}
      <Img src={img('trieste.png')} style={{...abs, left: tx - 680 * s, top: ty - 25 * s, width: 1111 * s, maxWidth: 'none', transformOrigin: `${680 * s}px 50%`, transform: giro > 0 ? `scaleX(${1 - 0.07 * giro})` : undefined}} />
      {po}
      {sed}
      {f >= 1053 ? (
        <div style={{...cheio, opacity: 1 - some20}}>
          {tr}
          <Tit t="20" x={RX} y={RY + 36} h={V20.h} wd={lerp(150, V20.wd, o5(pr(f, 1052, 1064)))} sy={1 + 0.07 * bate} sx={1 + 0.03 * bate} op={pr(f, 1052, 1054)} />
          {f >= 1061 ? <Tit t="min" x={RX} y={RY + 36 + 22 + VM.h + 26 * (1 - o5(pr(f, 1061, 1071)))} h={VM.h} wd={VM.wd} op={pr(f, 1061, 1064)} /> : null}
        </div>
      ) : null}
      {lodo.slice(0, 4)}
      <Cheio cor="#6C8E90" op={tampa} />
      {lodo.slice(4)}
      {turvo}
    </div>
  );
};
// nuvem que passa por cima da legenda em "nada"
export const LodoFrente: React.FC<{f: number}> = ({f}) => {
  const e = pr(f, 1114, 1150);
  if (e <= 0 || e >= 1) return null;
  return <Img src={img('lodo_s.png')} style={{...abs, left: -500, top: 1180 - 560 * o2(e) - 420, width: 1720, maxWidth: 'none', opacity: 0.42 * Math.sin(Math.PI * e) ** 0.7}} />;
};
