// Celular com espessura real e o app desenhado ao vivo por blocos (nitido em qualquer zoom).
import { TAU, bake, grad, fillRR, rr, text, projector, planeRR, warp, mixHex } from '../lib/gfx.js';
import { clamp, prog, cubicOut, expoOut, backOut, spring } from '../lib/ease.js';
import { COLORS as C, LOGO, logoBag } from '../brand.js';
import { memo, prod } from './kit.js';
export const PW = 744, PH = 1510, IN = 22, SWD = 700, SHT = 1466, R = 112, TH = 74;
const O1 = '#F2542F', O2 = '#E23F1A';

/* ---------- icones ---------- */
const IC = { cart: ['M2 5h7l6 25h22l6-18H12', [18, 39, 3], [34, 39, 3]], chat: ['M8 6h30q5 0 5 5v18q0 5-5 5H20l-9 8v-8H8q-5 0-5-5V11q0-5 5-5Z'], lens: ['M29 29l12 12', [19, 19, 13]], home: ['M5 21 23 6l18 15v20H5Z'], feed: ['M13 6h20q7 0 7 7v20q0 7-7 7H13q-7 0-7-7V13q0-7 7-7ZM14 17h18M14 25h18'], live: ['M10 10h26q6 0 6 6v15q0 6-6 6H10q-6 0-6-6V16q0-6 6-6ZM19 17v13l11-6.5Z'], bell: ['M9 34q4-4 4-14a10 10 0 0 1 20 0q0 10 4 14ZM19 39q4 4 8 0'], user: ['M6 41q2-14 17-14t17 14', [23, 15, 9]] };
export function icon(g, n, x, y, s, color, lw = 3.4) {
  g.save(); g.translate(x, y); g.scale(s / 46, s / 46); g.strokeStyle = color; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round';
  const [d, ...cs] = IC[n]; g.stroke(new Path2D(d)); for (const [a, b, r] of cs) { g.beginPath(); g.arc(a, b, r, 0, TAU); g.stroke(); } g.restore();
}
/* ---------- blocos do app (coordenadas da tela 700 x 1466) ---------- */
const SS = 2;
const header = () => memo('hd', () => bake(700, 254, SS, g => {
  g.fillStyle = grad(g, 0, 0, 700, 254, [[0, O1], [1, O2]]); g.fillRect(0, 0, 700, 254);
  text(g, '9:41', 56, 58, { size: 26, weight: 700 }); [0, 1, 2, 3].forEach(i => fillRR(g, 560 + i * 9, 54 - i * 5, 6, 8 + i * 5 - 4, 2, '#fff')); g.strokeStyle = '#fff'; g.lineWidth = 2.5; rr(g, 610, 37, 38, 20, 6); g.stroke(); fillRR(g, 614, 41, 26, 12, 3, '#fff'); fillRR(g, 651, 43, 3, 8, 2, '#fff');
  fillRR(g, 30, 110, 518, 66, 12, 'rgba(120,24,4,.24)'); icon(g, 'cart', 566, 120, 46, '#fff', 3.6); icon(g, 'chat', 630, 120, 46, '#fff', 3.6);
  text(g, 'Ofertas do dia', 34, 222, { size: 22.5, weight: 700 }); text(g, 'Frete grátis', 222, 222, { size: 22.5, weight: 700 }); text(g, 'Cupons', 378, 222, { size: 22.5, weight: 700 }); fillRR(g, 34, 236, 150, 5, 3, '#fff'); }));
const banner = () => memo('bn', () => bake(652, 260, SS, g => {
  g.save(); rr(g, 0, 0, 652, 260, 26); g.clip(); g.fillStyle = grad(g, 0, 0, 652, 260, [[0, '#FF7F4D'], [.55, C.orange], [1, '#DB3E18']]); g.fillRect(0, 0, 652, 260);
  g.fillStyle = 'rgba(255,210,170,.30)'; g.beginPath(); g.arc(492, 130, 158, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,225,195,.32)'; g.beginPath(); g.arc(492, 130, 106, 0, TAU); g.fill();
  text(g, 'Tudo o que', 32, 76, { size: 50, weight: 900, track: -1.6 }); text(g, 'você ama', 32, 128, { size: 50, weight: 900, track: -1.6 });
  fillRR(g, 32, 166, 214, 60, 30, '#FFF8F2'); text(g, 'Compre agora', 53, 205, { size: 25, weight: 800, color: C.orange, track: -.6 }); g.restore(); }));
const cat = (k, s) => memo('ct' + k, () => bake(130, 160, SS, g => { fillRR(g, 12, 0, 106, 112, 30, grad(g, 0, 0, 0, 112, [[0, '#FFE9D9'], [1, '#FFD9C0']])); prod(g, k, 0, 65, 56, { px: 98 }); text(g, s, 65, 146, { size: 21, weight: 600, color: '#5b4a43', align: 'center', track: -.4 }); }));
const pcard = (k, n, v, o, sold) => memo('pc' + k, () => bake(358, 356, SS, g => { g.save(); g.shadowColor = 'rgba(120,50,20,.16)'; g.shadowBlur = 40; g.shadowOffsetY = 12; fillRR(g, 20, 14, 318, 322, 24, '#fff'); g.restore();
  g.save(); rr(g, 20, 14, 318, 190, [24, 24, 0, 0]); g.beginPath(); g.roundRect(20, 14, 318, 190, [24, 24, 0, 0]); g.clip(); g.fillStyle = grad(g, 0, 14, 0, 204, [[0, '#FFF0E4'], [1, '#FFDCC5']]); g.fillRect(20, 14, 318, 190); prod(g, k, 0, 179, 110, { px: 172 }); g.restore();
  fillRR(g, 252, 26, 76, 36, 10, '#E23A2A'); text(g, o, 290, 52, { size: 23, weight: 800, align: 'center' });
  text(g, n, 40, 242, { size: 24, weight: 600, color: '#4a332a', track: -.4 }); text(g, v, 40, 284, { size: 34, weight: 800, color: '#E03A22', track: -1 }); text(g, sold, 40, 316, { size: 20, weight: 500, color: '#9a8a82' }); }));
const bar = () => memo('br', () => bake(700, 132, SS, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 700, 132); g.fillStyle = '#EFE4DB'; g.fillRect(0, 0, 700, 2); [['home', 'Início'], ['feed', 'Feed'], ['live', 'Ao vivo'], ['bell', 'Avisos'], ['user', 'Eu']].forEach(([i, s], k) => { const c = k ? '#8d807a' : C.orange, x = 70 + k * 140; icon(g, i, x - 21, 14, 42, c, 3.6); text(g, s, x, 82, { size: 20, weight: 600, color: c, align: 'center' }); }); fillRR(g, 220, 112, 260, 7, 4, '#2b1c16'); }));
const CATS = [['headphones', 'Eletrônicos'], ['sneaker', 'Moda'], ['lipstick', 'Beleza'], ['watch', 'Acessórios'], ['lamp', 'Casa']];
const PC = [['watch', 'Relógio inteligente', 'R$ 189,90', '-20%', '1,2 mil vendidos'], ['sneaker', 'Tênis casual', 'R$ 149,90', '-30%', '3,4 mil vendidos'], ['lipstick', 'Batom matte', 'R$ 29,90', '-40%', '5,1 mil vendidos'], ['perfume', 'Perfume floral', 'R$ 99,90', '-15%', '980 vendidos']];
/** Logo de abertura na tela: sacola branca e o nome. */
export const splash = (g, k = 1) => { const lg = memo('sp', () => bake(520, 560, SS, q => { logoBag(q, 260, 250, 250, { s: C.orange }); text(q, 'Shopee', 260, 500, { size: 112, weight: 800, face: LOGO, align: 'center', track: -3 }); })); g.save(); g.translate(350, 700); g.scale(k, k); g.drawImage(lg, -260, -310, 520, 560); g.restore(); };
/** Tela do app no instante t; t0 = quando a tela laranja sobe. Usa coordenadas da tela. */
export const sheet = (t, t0 = 2) => 1212 * (1 - expoOut(prog(t, t0, .55)));
export function appScreen(g, t, t0) {
  g.save(); rr(g, 0, 0, SWD, SHT, R - IN); g.clip();
  const up = expoOut(prog(t, t0, .55)), h = 1466 + (254 - 1466) * up;
  if (up > 0) {
    g.fillStyle = '#FBF6F1'; g.fillRect(0, 0, SWD, SHT);
    const put = (s, x, y, i, dy = 260) => { const p = prog(t, t0 - .03 + i * .024, .5); if (p <= 0) return; const e = backOut(cubicOut(p) * .7 + p * .3, .9), k = .86 + .14 * e; g.save(); g.translate(x + s.lw / 2, y + s.lh / 2 + (1 - e) * dy); g.scale(k, k); g.drawImage(s, -s.lw / 2, -s.lh / 2, s.lw, s.lh); g.restore(); };
    PC.forEach((c, i) => put(pcard(...c), 5 + 334 * (i % 2), 800 + 332 * (i >> 1), 5 + i, 420));
    const p = expoOut(prog(t, t0 + .2, .5)); g.save(); g.translate(0, (1 - p) * 160); g.globalAlpha = p; text(g, 'Para você', 28, 780, { size: 34, weight: 800, color: '#3a241b', track: -.8 }); g.restore();
    CATS.forEach(([k, s], i) => put(cat(k, s), 20 + 133 * i - 2, 564, 1.5 + i * .8, 300));
    put(banner(), 24, 280, 0, 200); const b = expoOut(prog(t, t0 + .15, .5)); g.drawImage(bar(), 0, 1334 + (1 - b) * 140, 700, 132);
  }
  g.save(); g.beginPath(); g.rect(0, 0, 700, h); g.clip(); g.fillStyle = grad(g, 0, 0, 700, Math.max(h, 254), [[0, O1], [1, O2]]); g.fillRect(0, 0, 700, h);
  if (up < 1) { g.save(); g.translate(0, -up * 900); splash(g, 1 - up * .5); g.restore(); }
  if (up > .5) { const a = clamp((up - .5) * 3); g.globalAlpha = a; g.drawImage(header(), 0, h - 254, 700, 254); } g.restore();
  fillRR(g, 248, 28, 204, 54, 27, '#140c09'); g.restore();
}
const backTex = () => memo('bk', () => bake(PW, PH, 1, g => { fillRR(g, 0, 0, PW, PH, R, grad(g, 0, 0, PW, PH, [[0, '#FFFDF8'], [.5, '#F6EADC'], [1, '#E3CDB8']])); fillRR(g, 30, 30, 660, 380, 92, 'rgba(160,90,50,.16)'); fillRR(g, 26, 24, 660, 380, 92, '#F9EFE4');
  [[136, 126], [136, 306], [330, 216]].forEach(([x, y]) => { g.fillStyle = '#C9B29F'; g.beginPath(); g.arc(x, y, 84, 0, TAU); g.fill(); g.fillStyle = '#1d1512'; g.beginPath(); g.arc(x, y, 74, 0, TAU); g.fill(); g.fillStyle = grad(g, x - 50, y - 50, x + 50, y + 50, [[0, '#5a4a63'], [1, '#120c10']]); g.beginPath(); g.arc(x, y, 46, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(x - 18, y - 20, 11, 0, TAU); g.fill(); });
  g.fillStyle = '#FFF2D8'; g.beginPath(); g.arc(560, 120, 34, 0, TAU); g.fill(); logoBag(g, 372, 900, 260, { color: C.orange, s: '#FFF6EC' }); }));
const frontTex = () => memo('ft', () => bake(PW, PH, 1.5, g => { fillRR(g, 0, 0, PW, PH, R, '#120b09'); g.translate(IN, IN); appScreen(g, 0, 1); g.globalCompositeOperation = 'lighter'; rr(g, 0, 0, SWD, SHT, R - IN); g.clip(); g.fillStyle = grad(g, 0, 0, 700, 900, [[0, 'rgba(255,190,150,.20)'], [.42, 'rgba(255,190,150,.10)'], [.421, 'rgba(255,190,150,0)']]); g.fillRect(0, 0, 700, 1466); }));
/** Celular em (x,y), escala s. De frente e parado: vivo e nitido; girando: textura projetada com espessura. */
export function phone(g, { x, y, s, rx = 0, ry = 0, rz = 0 }, t, t0) {
  const flat = Math.abs(rx) + Math.abs(ry) < .003, P = projector({ x, y, s, rx, ry, rz, f: 3400 });
  const n = 16, front = Math.cos(rx) * Math.cos(ry) > 0;
  if (!flat) for (let i = 0; i < n; i++) { const q = front ? i / (n - 1) : 1 - i / (n - 1), z = (q - .5) * TH, m = Math.sin(Math.PI * q); g.beginPath(); planeRR(g, P, -PW / 2, -PH / 2, PW, PH, R, z, 9); const a = P(0, -PH / 2, z), b = P(0, PH / 2, z), c = mixHex('#C99B7C', '#FFF7EE', m); g.fillStyle = grad(g, a[0], a[1], b[0], b[1], [[0, c], [.35, mixHex('#A8765A', '#FFE9D6', m)], [.6, '#FFF9F2'], [1, mixHex('#8E5B42', '#E8C4A8', m)]]); g.fill(); }
  else { const z = s * 3400 / (3400 - TH / 2); g.save(); g.translate(x, y); g.rotate(rz); g.scale(z, z); const w = 5 * clamp((t - 1.72) / .3); fillRR(g, -PW / 2 - w, -PH / 2 - w, PW + 2 * w, PH + 2 * w, R + w, grad(g, -PW / 2, -PH / 2, PW / 2, PH / 2, [[0, '#FFF7EE'], [.5, '#C99B7C'], [1, '#FFE9D6']])); fillRR(g, -PW / 2, -PH / 2, PW, PH, R, '#120b09'); g.translate(-SWD / 2, -SHT / 2); appScreen(g, t, t0);
    if (t < 2.2) { const k = clamp((t - 1.72) / .44), o = 1150 * k * k * (3 - 2 * k); g.globalCompositeOperation = 'lighter'; rr(g, 0, 0, SWD, SHT, R - IN); g.clip(); g.translate(-o * .61, -o * .79); g.fillStyle = grad(g, 0, 0, 700, 900, [[0, 'rgba(255,190,150,.20)'], [.42, 'rgba(255,190,150,.10)'], [.421, 'rgba(255,190,150,0)']]); g.fillRect(0, 0, 2200, 2700); } // o brilho escorrega pra fora
    g.restore(); return P; }
  const tex = front ? frontTex() : backTex();
  if (front) warp(g, tex, (u, v) => P(u, v, TH / 2), -PW / 2, -PH / 2, PW, PH, 10, 10); else warp(g, tex, (u, v) => P(-u, v, -TH / 2), -PW / 2, -PH / 2, PW, PH, 10, 10);
  return P;
}
