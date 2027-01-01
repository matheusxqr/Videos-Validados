import React from 'react';
import {Img} from 'remotion';
import {COR, cl, golpe, i2, i3, io2, io3, lerp, massa, mola, o2, o3, o4, o5, passo, pr, rs} from '../lib/base';
import {Caco, Cheio, Folha, Linha, Onda, Papel, Rec, img} from '../lib/pecas';
import {ALT, Tit, encaixa, larg} from '../lib/tipo';
import {P4} from './queda';

const abs: React.CSSProperties = {position: 'absolute', left: 0, top: 0};

// linha de nome que entra larga demais e a agua aperta ate caber
const Nome: React.FC<{t: string; y: number; f: number; t0: number; x?: number; cor?: string}> = ({t, y, f, t0, x = 360, cor = COR.papel}) => {
  if (f < t0) return null;
  const L = encaixa(t, 640, 112);
  // uma curva so: entra larga, a agua aperta, passa um fio do ponto e assenta (sem segundo impulso)
  const some = pr(f, 503, 509);
  const wd = lerp(lerp(L.wd, 150, golpe(f - t0, 22, 0.26)), 50, i2(some));
  return <Tit t={t} x={x} y={y} h={L.h} wd={Math.min(150, wd)} cor={cor} op={pr(f, t0, t0 + 2) * (1 - some)} />;
};
const HD = encaixa('DON', 640, 112).h;

// recorte do Walsh: retangulo na tela (vira a posicao dele dentro da foto)
const walshRet = (f: number) => {
  const m = massa(pr(f, 504, 522), 0.3);
  const w = lerp(680, 568, m) * (1 - 0.02 * pr(f, 522, 530));
  return {w, left: lerp(20, 71, m), top: lerp(404, 734, m)};
};

// ---------- OS DOIS NOMES ----------
export const Nomes: React.FC<{f: number}> = ({f}) => {
  const y0 = 1565 - 1.3 * P4(f);
  const fp = passo(f);
  const X = massa(pr(f, 478, 504), 0.24); // empurrao lateral: sai Piccard, entra Walsh
  const d = fp - 456;
  const rotP = d < 0 ? -5 : d < 2.5 ? 2.2 : d < 5 ? -0.8 : 0;
  const dw = fp - 492;
  const rotW = dw < 0 ? 4 : dw < 2.5 ? -1.6 : dw < 5 ? 0.6 : 0;
  const r = walshRet(f);
  const cai = 460 * i2(pr(f, 505, 521));
  return (
    <div style={{...abs, width: 720, height: 1280}}>
      <div style={{...abs, width: 720, height: 1280, transform: `translateY(${y0}px)`}}>
        <Folha n="mar" y={-350} x={260 + 0.8 * (f - 430)} alt={2100} />
        {X < 1 ? (
          <div style={{...abs, transform: `translateX(${-X * 860 * 0.85}px)`}}>
            <Nome t="JACQUES" y={306} f={f} t0={451} />
            <Nome t="PICCARD" y={436} f={f} t0={460} />
          </div>
        ) : null}
        {X > 0 ? (
          <div style={{...abs, transform: `translateX(${(1 - X) * 860 * 0.85}px)`}}>
            <Tit t="DON" x={360} y={194 + HD} h={HD} wd={lerp(150, 50, i2(pr(f, 503, 509)))} op={1 - pr(f, 503, 509)} />
            <Nome t="WALSH" y={194 + HD + 136} f={f} t0={489} />
          </div>
        ) : null}
        {X < 1 ? <Rec n="piccard.png" x={370 - X * 860 * 1.12} y={806 + 3 * mola(d, 16, 0.2)} w={700} rot={rotP} /> : null}
      </div>
      <Onda n={4} x={500 + 1.3 * (f - 430)} y={1016 + y0 * 1.22 + cai} ext />
      {X > 0 && f < 506 ? (
        <Img
          src={img('walsh.png')}
          style={{...abs, left: r.left + (1 - X) * 860 * 1.12, top: r.top + y0, width: r.w, opacity: 1 - pr(f, 512, 516), transformOrigin: '40% 60%', transform: `rotate(${rotW}deg)`}}
        />
      ) : null}
    </div>
  );
};

// ---------- DENTRO DA ESFERA -> JANELA -> BATISCAFO ----------
const S0 = 4.6;
const SF = 0.168;
const SM = 0.7;
const lnS = (f: number) =>
  Math.log(S0) - Math.log(S0 / 0.95) * massa(pr(f, 523, 550), 0.3) - Math.log(0.95 / SM) * io2(pr(f, 538, 572)) - Math.log(SM / SF) * massa(pr(f, 564, 606), 0.3);
export const Sf = (f: number) => Math.exp(lnS(f));
const Wn = (f: number): [number, number] => {
  const a = massa(pr(f, 523, 550), 0.3);
  const b = massa(pr(f, 564, 606), 0.3);
  return [360 - 110 * a + 113.5 * b, 640 + 50 * a - 59.6 * b];
};
// a camera gira enquanto recua: a esfera aparece torta e vai nivelando ate o batiscafo
const giro = (f: number) => -12 * (1 - massa(pr(f, 522, 604), 0.3));
// a foto cresce a partir do Walsh como papel rasgado (sem fusao)
const rasgao = (cx: number, cy: number, R: number, sd: string, extra = 0) => {
  const N = 40;
  const p: string[] = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const r = R * (1 + rs(`${sd}${i}`, -0.13, 0.13) + 0.08 * Math.sin(a * 3 + 1)) + rs(`${sd}j${i}`, -9, 9) + extra + (extra ? rs(`${sd}x${i}`, -5, 5) : 0);
    p.push(`${(cx + r * Math.cos(a)).toFixed(1)}px ${(cy + r * Math.sin(a)).toFixed(1)}px`);
  }
  return `polygon(${p.join(',')})`;
};
export const Interior: React.FC<{f: number}> = ({f}) => {
  const r = walshRet(f);
  const S = Sf(f);
  const [wx, wy] = Wn(f);
  const ps = (r.w / 747) * (S / S0);
  const fx = f < 523 ? r.left + 380 * ps : wx;
  const fy = f < 523 ? r.top - 124 * ps : wy;
  const R = 50 * S * (1 + 1.9 * (1 - massa(pr(f, 520, 534), 0.4)));
  const iris = f >= 520;
  const g = giro(f);
  const cxw = r.left + (335 * r.w) / 830;
  const cyw = r.top + (250 * r.w) / 830;
  const RR = 190 + 1400 * i2(pr(f, 506, 518));
  if (f < 506) return null;
  return (
    <div style={{...abs, width: 720, height: 1280}}>
      {iris && S > 0.24 ? (
        <div style={{...abs, width: 720, height: 1280, transformOrigin: `${wx}px ${wy}px`, transform: `rotate(${g}deg)`}}>
          <Img src={img('esfera.png')} style={{...abs, left: wx - 235 * S, top: wy - 905 * S, width: 742 * S, maxWidth: 'none', opacity: pr(S, 0.26, 0.42)}} />
        </div>
      ) : null}
      {!iris ? <div style={{...abs, width: 720, height: 1280, background: COR.papel, clipPath: rasgao(cxw, cyw, RR, 'wr', 11)}} /> : null}
      <div style={{...abs, width: 720, height: 1280, opacity: pr(S, 0.2, 0.3), clipPath: iris ? `circle(${R}px at ${wx}px ${wy}px)` : rasgao(cxw, cyw, RR, 'wr')}}>
        <div style={{...abs, width: 720, height: 1280, transformOrigin: `${wx}px ${wy}px`, transform: iris ? `rotate(${g * massa(pr(f, 520, 536), 0.4)}deg)` : undefined}}>
          <Img src={img('dentro.jpg')} style={{...abs, left: fx - 540 * ps, top: fy - 940 * ps, width: 1110 * ps, maxWidth: 'none'}} />
        </div>
        <div style={{...abs, top: 740, width: 720, height: 540, background: `linear-gradient(${COR.tinta}00, ${COR.tinta}B0 50%)`, opacity: pr(f, 510, 516) * (1 - pr(f, 526, 536))}} />
      </div>
      {f < 521 ? <Img src={img('walsh.png')} style={{...abs, left: r.left - 60 * i2(pr(passo(f), 508, 520)), top: r.top + 1250 * i2(pr(passo(f), 508, 520)), width: r.w, transformOrigin: '30% 90%', transform: `rotate(${-13 * i2(pr(passo(f), 508, 520))}deg)`}} /> : null}
    </div>
  );
};

// ---------- O TRIESTE: revelado no zoom out, depois afunda ----------
const TN = [655, 665, 675, 685, 696];
const uNos = (f: number) => {
  const P: [number, number][] = [[655, 0], [665, 1], [675, 2], [685, 3], [696, 4], [712, 4.7], [730, 5]];
  if (f <= 655) return 0;
  for (let i = 1; i < P.length; i++) if (f <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (f - P[i - 1][0]) / (P[i][0] - P[i - 1][0]));
  return 5;
};
export const YD = 5600;
export const descida = (f: number) => YD * massa(pr(f, 634, 762), 0.22);
// subida de tudo quando a camera passa por baixo dele, chegando nos 9.000
export const sobe9 = (f: number) => massa(pr(f, 744, 780), 0.3);
// o quanto o fundo ja subiu: descida + a camera que passa por baixo + eles seguem afundando
export const fundoY = (f: number) => descida(f) + 800 * sobe9(f) + 0.9 * Math.max(0, f - 770) * pr(f, 770, 790);
const YF = fundoY(797);
export const MKP: React.CSSProperties = {WebkitMaskImage: 'linear-gradient(transparent 0, #000 8%)', maskImage: 'linear-gradient(transparent 0, #000 8%)'};
export const Trieste: React.FC<{f: number; semTexto?: boolean}> = ({f}) => {
  const S = Sf(f);
  const k = S / SF;
  const [wx, wy] = Wn(f);
  const cx = wx + 140 * S;
  const cy = wy - 80 * S;
  const Y = descida(f);
  const Yt = fundoY(f);
  const fp = passo(f);
  const e = io3(pr(f, 638, 716));
  const sT = lerp(0.6, 0.26, e);
  const s9 = sobe9(f);
  const tx = lerp(435, 360, e);
  const ty = lerp(335, 700, e) - 450 * s9 + 0.12 * Math.max(0, f - 780) - 9 * Math.sin(Math.PI * pr(f, 604, 638));
  const rot = -3.2 * Math.sin(Math.PI * pr(fp, 636, 694));
  const T = encaixa('TRIESTE', 600, 104);
  const surge = massa(pr(f, 612, 630), 0.25);
  const empuxo = 1 + 0.075 * (io2(pr(f, 590, 642)) - io2(pr(f, 642, 706)));
  const g = giro(f);
  const u = uNos(f);
  const nos: React.ReactNode[] = [];
  for (let n = 0; n < 5; n++) {
    if (f < TN[n]) continue;
    const d = passo(f - TN[n]);
    const sc = d < 2.5 ? 1.7 : d < 5 ? 0.85 : 1;
    const y = ty - 6 - 112 * (u - n);
    if (y < -40) continue;
    nos.push(<div key={n} style={{...abs, left: tx - 13, top: y - 13, width: 26, height: 26, borderRadius: '50%', background: COR.coral, boxShadow: `0 0 0 5px ${COR.papel}`, transform: `scale(${sc})`}} />);
  }
  const prof: React.ReactNode[] = [];
  if (Y > 0) {
    // [tipo, onda, y, paralaxe, x]: y e x em fase para a crista branca pular a faixa da legenda entre dois quadros
    const L: [string, number | string, number, number, number][] = [['f', 'mar', 1500, 1, 150], ['o', 4, 2461.7, 1.12, 475.3], ['f', 'petroleo', 2950.3, 1.12, 372], ['o', 5, 3239.6, 1.12, 182.5]];
    L.forEach(([tp, n, y, m, x0], i) => {
      const ys = y - Yt * m + (m > 1 ? (m - 1) * 3000 : 0);
      if (ys > 1300 || ys < -5400) return;
      prof.push(
        tp === 'f' ? <Folha key={i} n={n as string} y={ys} x={x0} alt={i === 2 ? 5400 : 2700} /> : <Onda key={i} n={n} x={x0 + 0.6 * (f - 634)} y={ys} s={1.15} ext funde={i === 3} />,
      );
    });
    // as paredes da fossa entram pelos lados
    if (f >= 672) {
      const ent = massa(pr(f, 672, 780), 0.26);
      ([[3, 0.86, 300, 150], [1, 1.1, 380, 196]] as const).forEach(([n, m, fora, dentro]) => {
        const dx = lerp(fora, dentro, ent) - 0.25 * Math.max(0, f - 780) * m;
        const top = -90 * m - (Yt - YF) * m * 0.5;
        prof.push(<Img key={`pe${n}`} src={img(`parede_e${n}.png`)} style={{...abs, left: -dx, top, width: 620, maxWidth: 'none', ...MKP}} />);
        prof.push(<Img key={`pd${n}`} src={img(`parede_d${n}.png`)} style={{...abs, left: 100 + dx, top: top - 60, width: 620, maxWidth: 'none', ...MKP}} />);
      });
    }
    // o tinta so na faixa mais funda
    if (f >= 726) prof.push(<Onda key="fundo" n="tinta" x={300 + 0.9 * (f - 726)} y={1104 + (YF - Yt) * 1.2} s={1.15} ext />);
  }
  return (
    <div style={{...abs, width: 720, height: 1280}}>
      <Cheio cor="#419390" />
      {k < 7 ? (
        <div style={{...abs, width: 720, height: 1280, transformOrigin: `${wx}px ${wy}px`, transform: g < -0.01 ? `rotate(${g}deg)` : undefined}}>
        <div style={{...abs, width: 720, height: 1280, transformOrigin: '387px 617px', transform: k > 1.001 ? `translate(${cx - 387}px,${cy - 617}px) scale(${k})` : undefined}}>
        <div style={{...abs, width: 720, height: 1280, transformOrigin: '420px 420px', transform: empuxo > 1.0005 ? `scale(${empuxo})` : undefined}}>
          {Y < 1900 ? (
            <div style={{...abs, width: 720, height: 1280, transform: `translateY(${-Y}px)`}}>
              <div style={{...abs, left: -900, top: -1700, width: 2520, height: 2300, background: '#E3EDEA'}} />
              <Papel n="claro" />
              <div style={{...abs, top: 0, width: 720, height: 640, background: `linear-gradient(${COR.mar1}00, ${COR.mar1}77)`}} />
              <Onda n={1} x={380 - 1.5 * (f - 560)} y={306} />
              <Tit t="TRIESTE" x={360} y={286 + (1 - surge) * 150} h={T.h} wd={T.wd} cor={COR.tinta} op={f >= 611 ? 1 : 0} />
              <Onda n={2} x={520 - 2.5 * (f - 560)} y={404} />
            </div>
          ) : null}
          {Y < 2700 ? <Onda n={3} x={640 - 3.5 * (f - 560)} y={706 - Y * 1.1} ext /> : null}
          {prof}
          {/* faixas rapidas: passam por TRAS do Trieste (ele nunca fica transparente); fase calculada para a crista pular a legenda */}
          {([[3, 3040.8, 1.45, 727.5], [4, 4125.9, 1.4, 983.2], [5, 4970.6, 1.35, 312.8]] as const).map(([n, y, m, x0], i) => {
            const ys = y - Y * m;
            const mk = 'linear-gradient(#000 0, #000 22%, transparent 40%)';
            return ys < 1300 && ys > -300 ? <Onda key={`fr${i}`} n={n} x={x0 - 2 * (f - 634)} y={ys} s={1.25} st={{WebkitMaskImage: mk, maskImage: mk}} /> : null;
          })}
          <div style={{...abs, width: 720, height: 1280, transformOrigin: `${tx}px ${ty}px`, transform: `rotate(${rot}deg)`}}>
            <Img src={img('trieste.png')} style={{...abs, left: tx - 680 * sT, top: ty - 25 * sT, width: 1111 * sT, maxWidth: 'none'}} />
          </div>
          {f >= 636 ? <Linha x={tx} y1={-30} y2={Math.min(ty + 4, -30 + (ty + 34) * o3(pr(f, 636, 650)))} w={7} /> : null}
          {nos}
        </div>
        </div>
        </div>
      ) : null}
    </div>
  );
};
