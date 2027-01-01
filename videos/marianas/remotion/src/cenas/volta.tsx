import React from 'react';
import {Img} from 'remotion';
import bl from '../lib/blocos.json';
import {COR, cl, curva, golpe, i2, i3, io2, lerp, massa, mola, o4, passo, pr, rs} from '../lib/base';
import {Caco, Folha, Furo, Linha, Onda, Papel, img} from '../lib/pecas';
import {ALT, Tit, encaixa, larg} from '../lib/tipo';
import {CEU, CEUOP, Hook} from './superficie';

const abs: React.CSSProperties = {position: 'absolute', left: 0, top: 0};
const cheio: React.CSSProperties = {...abs, width: 720, height: 1280};

// ---------- 52 ANOS: os riscos na parede ----------
const DC = 1500;
const camC = (f: number) => DC * massa(pr(f, 1312, 1340), 0.36);
const TR = (k: number) => 1181 + 107 * Math.pow(k / 51, 0.62);
// camera dos riscos: largura do quadro (px da parede) que ela enxerga. Comeca colada no primeiro traco e recua com a contagem
const WK: [number, number][] = [[1181, 268], [1195, 282], [1206, 320], [1216, 420], [1228, 580], [1238, 676], [1248, 706], [1262, 720]];
// o lodo rasga a partir da corda (de cima para baixo) e mostra o papel claro por baixo
const NT = 64;
const fenda = (f: number, extra: number, faixa = 0) => {
  const E: string[] = [];
  const D: string[] = [];
  for (let k = 0; k <= NT; k++) {
    const y = -30 + (k * 1340) / NT;
    const w = 860 * i2(pr(f - (10 * k) / NT, 1164, 1187));
    const vivo = Math.min(1, w / 26);
    const jg = (l: string) => (rs(`fd${l}${k}`, -8, 8) + 20 * Math.sin(k * 0.45 + (l === 'e' ? 0 : 2.1)) + 9 * Math.sin(k * 1.37 + (l === 'e' ? 1 : 4))) * vivo;
    const ex = (extra ? extra * (0.5 + rs(`fx${k}`, 0, 0.9)) : 0) * vivo;
    const xe = 360 - w + jg('e') - ex;
    const xd = 360 + w + jg('d') + ex;
    if (faixa) {
      // sombra curta do lodo sobre o papel, so junto da borda esquerda
      E.push(`${xe.toFixed(1)}px ${y.toFixed(1)}px`);
      D.push(`${(xe + faixa * vivo).toFixed(1)}px ${(y + 6).toFixed(1)}px`);
    } else {
      E.push(`${xe.toFixed(1)}px ${y.toFixed(1)}px`);
      D.push(`${xd.toFixed(1)}px ${y.toFixed(1)}px`);
    }
  }
  return `polygon(${[...E, ...D.reverse()].join(',')})`;
};
export const Anos: React.FC<{f: number}> = ({f}) => {
  const fp = passo(f);
  const C = camC(f);
  const E = encaixa('52', 600, 236, 900, 150);
  const A = encaixa('anos', E.h > 236 ? 600 : 600, 92, 900, 150);
  const riscos: React.ReactNode[] = [];
  for (let k = 0; k < 52; k++) {
    const t0 = passo(TR(k));
    if (fp < t0) break;
    const g = Math.floor(k / 5);
    const j = k % 5;
    const x = 53 + 158 * (g % 4);
    const y = 170 + 170 * Math.floor(g / 4);
    const sc = fp - t0 < 2.5 ? 1.32 : 1;
    const n = 1 + ((k * 7) % 6);
    riscos.push(
      j < 4 ? (
        <Img key={k} src={img(`risco${n}.png`)} style={{...abs, left: x + 27 * j, top: y + rs(`ry${k}`, -5, 5), width: 33, height: 140, transform: `rotate(${rs(`rr${k}`, -4, 4)}deg) scale(${sc})`}} />
      ) : (
        <Img key={k} src={img(`risco${n}.png`)} style={{...abs, left: x + 41, top: y - 20, width: 33, height: 180, transform: `rotate(${-62 + rs(`rr${k}`, -3, 3)}deg) scale(${sc})`}} />
      ),
    );
  }
  // depois do "52" nada fica parado: os tracos sobem mais depressa que o numero (profundidade)
  const sobe = (v: number) => v * Math.max(0, f - 1262) * pr(f, 1262, 1276);
  const perto = f < 1262;
  const zr = perto ? 720 / curva(WK, f) : 1;
  const ay = 240 + (1262 - f) + 149 * (1 - io2(pr(f, 1196, 1262))); // onde fica a primeira fileira na tela; chega em 1262 ja subindo 1 px por quadro
  const camR = perto ? `translate(${25 * (zr - 1)}px,${ay - 240 * zr}px) scale(${zr})` : `translateY(${-(f - 1262)}px)`;
  const d52 = sobe(0.42);
  // o "52" nasce estreito em "cinquenta" e estica junto com os ultimos tracos, ate "dois"
  const wd52 = lerp(50, E.wd, massa(pr(f, 1262, 1290), 0.3)) + 6 * mola(f - 1289, 13, 0.2);
  const eA = o4(pr(f, 1293, 1307));
  const rasga = f < 1192;
  return (
    <div style={{...cheio}}>
      {rasga ? <div style={{...cheio, background: COR.papel, clipPath: fenda(f, 9)}} /> : null}
      <div style={{...cheio, clipPath: rasga ? fenda(f, 0) : undefined}}>
      {perto ? (
        <div style={{...cheio, transformOrigin: '0 0', transform: camR}}>
          <Papel n="claro" st={{top: -1429, transform: 'scaleY(-1)'}} />
          <Papel n="claro" />
        </div>
      ) : (
        <Papel n="claro" dy={-C * 0.03} />
      )}
      {rasga ? <div style={{...cheio, background: 'rgba(11,31,51,.2)', clipPath: fenda(f, 0, 12)}} /> : null}
      {f < 1193 ? <Linha x={360} y1={-200} y2={lerp(514, -40, massa(pr(f, 1172, 1192), 0.3))} w={7} /> : null}
      <div style={{...cheio, transform: `translateY(${-C}px)`}}>
        <div style={{...cheio, transformOrigin: '0 0', transform: camR}}>{riscos}</div>
        {f >= 1262 ? <Tit t="52" x={360} y={932 - d52} h={E.h} wd={wd52} cor={COR.tinta} sy={1 + 0.16 * golpe(f - 1262, 12, 0.25) + 0.07 * golpe(f - 1288, 12, 0.25)} /> : null}
        {f >= 1293 ? (
          <div style={{...abs, left: 0, top: 932 - d52, width: 720, height: 150, overflow: 'hidden'}}>
            <Tit t="anos" x={360} y={28 + A.h + 150 * (1 - eA)} h={A.h} wd={A.wd} cor={COR.tinta} />
          </div>
        ) : null}
      </div>
      </div>
    </div>
  );
};

// ---------- 2012, CAMERON, SOZINHO ----------
const DS = 1700;
const WA = 1385;
const WB = 1410;
const whip = (f: number) => DS * massa(pr(f, WA, WB), 0.36);
// a camera abre: o submersivel entra grande e encolhe ate ficar sozinho no quadro
const ZS = (f: number) => lerp(2.15, 1, massa(pr(f, 1398, 1440), 0.28));
const PZ: [number, number] = [360, 560];
const tela = (x: number, y: number, z: number): [number, number] => [PZ[0] + z * (x - PZ[0]), PZ[1] + z * (y - PZ[1])];
const SW = 70;
const SH = (SW * 1056) / 363;
// o submersivel desce por cima da camera (entra pelo topo, seguindo a linha) e assenta no eixo
const subY = (f: number) => 458 - 640 * (1 - massa(pr(f, 1389, 1409), 0.3));
const LAMPM = (f: number): [number, number] => [360 - SW / 2 + (300 / 363) * SW, subY(f) + (770 / 1056) * SH];
const LAMP = (f: number) => {
  const [x, y] = LAMPM(f);
  return tela(x, y, ZS(f));
};
const dentro = (p: [number, number], a: [number, number], b: [number, number], c: [number, number]) => {
  const s = (u: [number, number], v: [number, number]) => (p[0] - v[0]) * (u[1] - v[1]) - (u[0] - v[0]) * (p[1] - v[1]);
  const d1 = s(a, b);
  const d2 = s(b, c);
  const d3 = s(c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};
export const Cameron: React.FC<{f: number}> = ({f}) => {
  const fp = passo(f);
  const C = camC(f);
  const S = whip(f) + 1.3 * Math.max(0, f - 1405) * pr(f, 1405, 1420);
  // antes do chicote a camera ja afunda devagar: 2012, Cameron e a onda andam em velocidades diferentes
  const p = 0.9 * Math.max(0, f - 1344) * pr(f, 1344, 1358);
  const yS = 1280 - (C / DC) * 1480; // topo da folha teal (final -200)
  const W = 668;
  const wd = lerp(96, 80, o4(pr(f, 1326, 1346))) - 6 * pr(f, 1346, 1400);
  const fs = W / larg('2012', wd);
  const vis = lerp(300, 400, o4(pr(f, 1326, 1348))) + 0.3 * Math.max(0, f - 1348);
  const sobeC = massa(pr(f, 1350, 1368), 0.3);
  const d = fp - 1356;
  const rot = d < 0 ? -4 : d < 2.5 ? 1.8 : d < 5 ? -0.6 : 0;
  const zc = 1 + 0.07 * io2(pr(f, 1364, 1398));
  const aberto = f >= WA;
  const z = ZS(f);
  const liga = fp < 1412 ? 0 : fp < 1414.5 ? 0.9 : fp < 1417 ? 0.4 : 1;
  const [lmx, lmy] = LAMPM(f);
  const L = tela(lmx, lmy, z);
  const A = tela(lmx + 470, lmy + 70, z);
  const B = tela(lmx + 320, lmy + 390, z);
  const A2 = tela(lmx + 430, lmy + 150, z);
  const B2 = tela(lmx + 360, lmy + 300, z);
  const [, sy] = tela(360, subY(f), z);
  const neve: React.ReactNode[] = [];
  if (aberto) {
    for (let k = 0; k < 64; k++) {
      const dz = rs(`nd${k}`, 0.45, 1.7);
      const zz = Math.pow(z, dz);
      const xm = rs(`nx${k}`, -60, 780) + 14 * Math.sin(f / 31 + k);
      const ym = ((((rs(`ny${k}`, 0, 2100) - (0.7 + 1.9 * dz) * (f - 1380) + (DS - whip(f)) * (0.5 + 0.5 * dz)) % 2100) + 2100) % 2100) - 380;
      const [x, y] = tela(xm, ym, zz);
      if (x < -20 || x > 740 || y < -20 || y > 1300) continue;
      const luz = liga > 0.5 && dentro([x, y], L as [number, number], A as [number, number], B as [number, number]);
      const t = (3.5 + 4.5 * dz) * Math.sqrt(zz) * (luz ? 1.35 : 1);
      neve.push(<Caco key={k} x={x} y={y} t={t} cor={luz ? COR.papel : dz > 1.1 ? '#6FA3B0' : '#3F7C8E'} rot={rs(`nr${k}`, 0, 360) + f * rs(`nw${k}`, -2, 2)} seed={k} />);
    }
  }
  return (
    <div style={{...cheio}}>
      {aberto ? (
        <>
          <div style={{...cheio, transformOrigin: `${PZ[0]}px ${PZ[1]}px`, transform: `scale(${Math.pow(z, 0.35)})`}}>
            <Img src={img('papel_petroleo.jpg')} style={{...abs, left: -200, top: -300, width: 1120, height: 1880, maxWidth: 'none'}} />
            <Onda n={5} x={240 + 0.9 * (f - 1380)} y={-420} s={1.8} ext op={0.9} />
          </div>
        </>
      ) : null}
      <div style={{...cheio, transform: `translateY(${-S}px)`}}>
        <div style={{...cheio, transform: `translateY(${-0.3 * p}px)`}}>
          <Folha n="mar" y={yS} x={240 + 0.9 * (f - 1310)} alt={1450} />
          <Tit t="2012" x={360} y={yS + 790} h={fs * ALT} wd={wd} sy={vis / (fs * ALT)} />
        </div>
        {f >= 1350 ? <Img src={img('cameron.png')} style={{...abs, left: -120 + 6 * (1 - sobeC), top: yS + 680 + 760 * (1 - sobeC) - 0.62 * p, width: 900, maxWidth: 'none', transformOrigin: '45% 80%', transform: `rotate(${rot}deg) scale(${zc})`}} /> : null}
        <Onda n={5} x={420 + 1.6 * (f - 1310)} y={800 + (DC - C) * 1.22 - 1.15 * p} ext funde={80} />
      </div>
      {aberto ? (
        <>
          <div style={{...cheio, transformOrigin: `${PZ[0]}px ${PZ[1]}px`, transform: `scale(${Math.pow(z, 1.2)})`}}>
            <Onda n="tinta" x={300 + 1.8 * (f - 1380)} y={1050 + (DS - whip(f)) * 1.2} s={1.15} ext />
          </div>
          {liga > 0 ? (
            <>
              <div style={{...cheio, opacity: 0.2 * liga, background: `linear-gradient(118deg, ${COR.papel} 0%, ${COR.papel}00 78%)`, clipPath: `polygon(${L[0]}px ${L[1]}px, ${A[0]}px ${A[1]}px, ${B[0]}px ${B[1]}px)`}} />
              <div style={{...cheio, opacity: 0.2 * liga, background: `linear-gradient(118deg, ${COR.papel} 0%, ${COR.papel}00 70%)`, clipPath: `polygon(${L[0]}px ${L[1]}px, ${A2[0]}px ${A2[1]}px, ${B2[0]}px ${B2[1]}px)`}} />
            </>
          ) : null}
          {neve}
          <Linha x={360} y1={-30} y2={sy + 8 * z} w={7} />
          <Img src={img('sub.png')} style={{...abs, left: 360 - (SW * z) / 2, top: sy, width: SW * z, height: SH * z}} />
        </>
      ) : null}
    </div>
  );
};

// clarao da lampada: um furo de papel recortado que abre a cena de Marte
export const Clarao: React.FC<{f: number; children: React.ReactNode}> = ({f, children}) => {
  const fp = passo(f);
  const [lx, ly] = LAMP(f);
  const liga = fp < 1412 ? 0 : fp < 1414.5 ? 1 : fp < 1417 ? 0.5 : 1;
  const R = 9.5 * ZS(f) * liga + 1500 * i3(pr(f, 1424, 1438));
  return <Furo cx={lx} cy={ly} R={R}>{children}</Furo>;
};

// ---------- MARTE -> RELEVO -> OCEANO EM QUADRADOS DE PAPEL ----------
const TILT = (f: number) => 44 * massa(pr(f, 1484, 1512), 0.3);
const VOO = (f: number) => 5.2 * (f - 1481) * pr(f, 1481, 1492) - 3.4 * Math.max(0, f - 1590) * pr(f, 1590, 1640);
const LW = 3200;
const Plano: React.FC<{f: number; n: string; larguraImg: number; alturaImg: number; cor: string; children?: React.ReactNode}> = ({f, n, larguraImg, alturaImg, cor, children}) => {
  const hh = (LW / larguraImg) * alturaImg;
  const voo = VOO(f);
  const z = lerp(0.8, 1, massa(pr(f, 1478, 1502), 0.2));
  return (
    <div style={{...cheio, background: cor, perspective: 1100, perspectiveOrigin: '360px 500px', overflow: 'hidden'}}>
      <div style={{...abs, left: 360 - LW / 2, top: 760 - 2 * hh + 620, width: LW, height: 2 * hh, transformOrigin: `${LW / 2}px ${2 * hh - 620}px`, transform: `scale(${z}) rotateX(${TILT(f)}deg) translateY(${voo}px)`}}>
        <Img src={img(n)} style={{...abs, top: 0, width: LW, height: hh, maxWidth: 'none', transform: 'scaleY(-1)'}} />
        <Img src={img(n)} style={{...abs, top: hh - 1, width: LW, height: hh, maxWidth: 'none'}} />
        {children ? <div style={{...abs, top: hh - 1, width: LW, height: hh}}>{children}</div> : null}
      </div>
      <div style={{...abs, top: 0, width: 720, height: 300, background: `linear-gradient(${cor} 0%, ${cor}00 100%)`, opacity: pr(TILT(f), 8, 30)}} />
    </div>
  );
};
const GC: [number, number] = [360, 500];
// borda de baixo da folha de Marte (so aparece quando ela e arrancada)
const beira = (ext: number) => {
  const p: string[] = ['-200px -700px', '920px -700px'];
  for (let x = 920; x >= -200; x -= 10) {
    const y = 905 + 16 * Math.sin(x * 0.021) + 7 * Math.sin(x * 0.07 + 1) + rs(`be${x}`, -5, 5) + (ext ? ext * (0.5 + rs(`bx${x}`, 0, 1)) : 0);
    p.push(`${x}px ${y.toFixed(1)}px`);
  }
  return `polygon(${p.join(',')})`;
};
const BEIRA = [beira(0), beira(10)];
export const Marte: React.FC<{f: number}> = ({f}) => {
  const fp = passo(f);
  // o globo sobe de tras da folha, gira (o relevo desliza dentro do disco) e avanca sem parar; em "mapas" a camera entra nele
  const ent = massa(pr(f, 1428, 1452), 0.3);
  const entra = Math.exp(2.4 * i2(pr(f, 1474, 1494)));
  const R = (lerp(150, 250, ent) + 0.9 * Math.max(0, f - 1428)) * entra;
  const gy = GC[1] + 620 * (1 - ent);
  const d = fp - 1438;
  const tapa = d < 0 ? 1 : d < 2.5 ? 1.05 : 1;
  const cruza = pr(f, 1479, 1486);
  const r = R * 0.955 * tapa;
  const hT = (2 * r) / 0.72;
  const wT = (hT * 2266) / 1242;
  const u = 0.5 - (f - 1428) / 520;
  // a folha inteira e arrancada para cima e o mapa do mar ja esta por baixo
  const arr = massa(pr(f, 1529, 1546), 0.3);
  const T = `translateY(${-1700 * arr}px) rotate(${-4 * arr}deg) scale(${1 + 0.24 * arr})`;
  const folha: React.CSSProperties = {...cheio, transformOrigin: '360px 640px'};
  return (
    <>
      {arr > 0 ? (
        <>
          <div style={{...folha, transform: `translateY(${10 + 22 * arr}px) ${T}`, background: 'rgba(5,22,41,.36)', clipPath: BEIRA[1]}} />
          <div style={{...folha, transform: T, background: COR.papel, clipPath: BEIRA[1]}} />
        </>
      ) : null}
      <div style={{...folha, transform: arr > 0 ? T : undefined, clipPath: arr > 0 ? BEIRA[0] : undefined}}>
        <Papel n="claro" />
        {f < 1496 ? (
          <>
            <Img src={img('marte_rec.png')} style={{...abs, left: GC[0] - R * tapa, top: gy - R * tapa, width: 2 * R * tapa, height: 2 * R * tapa, maxWidth: 'none'}} />
            <div style={{...abs, left: GC[0] - r, top: gy - r, width: 2 * r, height: 2 * r, borderRadius: '50%', overflow: 'hidden'}}>
              <Img src={img('mola.jpg')} style={{...abs, left: -u * wT, top: -0.26 * hT, width: wT, height: hT, maxWidth: 'none'}} />
              <div style={{...abs, width: 2 * r, height: 2 * r, background: 'radial-gradient(circle at 37% 31%, rgba(104,26,28,0) 46%, rgba(104,26,28,.34) 78%, rgba(88,20,26,.66) 100%)'}} />
              <div style={{...abs, width: 2 * r, height: 2 * r, background: 'radial-gradient(circle at 30% 24%, rgba(255,226,208,.3) 0%, rgba(255,226,208,0) 44%)'}} />
            </div>
          </>
        ) : null}
        {cruza > 0 ? (
          <div style={{...cheio, opacity: cruza, clipPath: R < 1000 ? `circle(${R * 0.955}px at ${GC[0]}px ${gy}px)` : undefined}}>
            <Plano f={f} n="mola.jpg" larguraImg={2266} alturaImg={1242} cor="#D94A32" />
          </div>
        ) : null}
      </div>
    </>
  );
};

// o mapa do mar perde resolucao: quadrados de papel colados caem no lugar em onda
const BL = bl as {p: string[][]; g: string[][]};
const CP = LW / 20;
const HO = (LW / 963) * 1794;
const PV = (f: number) => HO - 620 - VOO(f);
const tex = `url(${img('papel_textura.jpg')})`;
const Quadrados: React.FC<{f: number}> = ({f}) => {
  const fp = passo(f);
  const pv = PV(f);
  const pv0 = PV(1549);
  const out: React.ReactNode[] = [];
  const um = (k: string, x: number, y: number, s: number, c: string, t0: number) => {
    const t = fp - passo(t0);
    if (t < 0) return;
    const sc = t < 2.5 ? 1.16 : t < 5 ? 0.975 : 1;
    const rot = rs(`qr${k}`, -2.4, 2.4) + (t < 2.5 ? 4 * (rs(`qs${k}`, 0, 1) < 0.5 ? -1 : 1) : 0);
    const g = s * rs(`qg${k}`, 0.012, 0.05);
    const so = t < 2.5 ? '12px 20px 0 rgba(4,30,40,.3)' : '4px 7px 0 rgba(4,30,40,.34)';
    out.push(
      <div key={k} style={{...abs, left: x + g + rs(`qx${k}`, -5, 5), top: y + g + rs(`qy${k}`, -5, 5), width: s - 2 * g, height: s - 2 * g, backgroundColor: c, backgroundImage: tex, backgroundSize: '760px auto', backgroundPosition: `${rs(`qa${k}`, 0, 700).toFixed(0)}px ${rs(`qb${k}`, 0, 900).toFixed(0)}px`, backgroundBlendMode: 'multiply', boxShadow: so, transform: `rotate(${rot}deg) scale(${sc})`}} />,
    );
  };
  const j0 = Math.max(0, Math.floor((pv - 2050) / CP));
  const j1 = Math.min(36, Math.floor((pv + 280) / CP));
  // a onda nasce perto da camera, no eixo, e se espalha
  const dn = (x: number, y: number) => cl(Math.hypot((x - LW / 2) * 1.25, y - (pv0 - 420)) / 1750);
  const tP = (i: number, j: number) => 1547 + 15 * dn((i + 0.5) * CP, (j + 0.5) * CP) + rs(`tp${i}-${j}`, 0, 2.5);
  const tG = (I: number, J: number) => 1567 + 13 * dn((2 * I + 1) * CP, (2 * J + 1) * CP) + rs(`tg${I}-${J}`, 0, 2.5);
  if (fp >= 1547) {
    for (let j = j0; j <= j1; j++)
      for (let i = 3; i <= 16; i++) {
        const I = i >> 1;
        const J = j >> 1;
        if (J < 19 && fp > tG(I, J) + 8) continue; // ja coberto pelo quadrado grande
        um(`p${i}-${j}`, i * CP, j * CP, CP, BL.p[j][i], tP(i, j));
      }
  }
  if (fp >= 1567) {
    for (let J = j0 >> 1; J <= Math.min(18, j1 >> 1); J++) for (let I = 1; I <= 8; I++) um(`g${I}-${J}`, 2 * I * CP, 2 * J * CP, 2 * CP, BL.g[J][I], tG(I, J));
  }
  return <>{out}</>;
};
export const Oceano: React.FC<{f: number}> = ({f}) => {
  const fp = passo(f);
  // a linha desce e se desfaz em pedacos de papel
  const y2 = -30 + 700 * massa(pr(f, 1538, 1582), 0.3);
  const NB = 9;
  const pedacos: React.ReactNode[] = [];
  if (fp >= 1590)
    for (let k = 0; k < NB; k++) {
      const t = fp - (1592.5 + 2.5 * (NB - 1 - k));
      const cai = t > 0 ? 16 * t + 1.5 * t * t : 0;
      const y = 26 + k * 72 + cai;
      if (y > 900) continue;
      const lado = k % 2 ? 1 : -1;
      pedacos.push(<div key={k} style={{...abs, left: 360 - 9 + lado * 3, top: y, width: 18, height: 46, background: COR.coral, boxShadow: '2px 4px 0 rgba(4,30,40,.3)', transform: `rotate(${rs(`pk${k}`, -5, 5) + (t > 0 ? lado * 11 * t : 0)}deg)`}} />);
    }
  return (
    <div style={{...cheio}}>
      <Img src={img('papel_textura.jpg')} style={{...abs, width: 2, height: 2, opacity: 0}} />
      <Plano f={f} n="mapa_oceano.jpg" larguraImg={963} alturaImg={1794} cor="#2A8C8E">
        <Quadrados f={f} />
      </Plano>
      {fp < 1590 ? <Linha x={360} y1={-30} y2={y2} w={7} /> : pedacos}
    </div>
  );
};

// ---------- A FOLHA DE PAPEL DA LEGENDA, QUE VIRA O CEU DA ABERTURA ----------
export const Volta: React.FC<{f: number}> = ({f}) => {
  const y0 = 760 + 40 * (1 - massa(pr(f, 1428, 1452), 0.3)) - 1280 * massa(pr(f, 1606, 1652), 0.32);
  const x = 300 + 0.7 * (f - 1466);
  const mh = 70 * (1 - pr(f, 1636, 1650));
  const m = `linear-gradient(transparent 0, #000 ${mh}px)`;
  const mc = `url(${img('onda_papel.png')}), linear-gradient(#000, #000)`;
  const ceu: React.CSSProperties = {
    ...abs, top: y0, width: 720, height: 1900, WebkitMaskImage: mc, maskImage: mc, WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
    WebkitMaskSize: '1500px 560px, 720px 1500px', maskSize: '1500px 560px, 720px 1500px', WebkitMaskPosition: `${-x}px 16px, 0px 400px`, maskPosition: `${-x}px 16px, 0px 400px`,
  };
  const t = pr(f, 1604, 1630);
  return (
    <div style={{...cheio}}>
      <Folha n="claro" y={y0} x={x} alt={1900} />
      {f >= 1600 ? (
        <>
          <div style={{...ceu, background: COR.mar1, opacity: 0.2 * t}} />
          <div style={{...ceu, background: CEU, opacity: CEUOP * t}} />
          <div style={{...abs, top: y0 + 520, width: 720, height: 1280, overflow: 'hidden', WebkitMaskImage: mh > 0.5 ? m : undefined, maskImage: mh > 0.5 ? m : undefined}}>
            <Hook f={f - 1656} />
          </div>
        </>
      ) : null}
    </div>
  );
};
