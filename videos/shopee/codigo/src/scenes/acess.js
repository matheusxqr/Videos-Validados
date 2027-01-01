import { W, H, TAU, grad, canvas } from '../lib/gfx.js';
import { clamp, prog, lerp, cubicIn, cubicOut, expoOut, inOut, sineInOut, spring, kick, drift, track, quadOut } from '../lib/ease.js';
import { sprite } from '../lib/sprites.js';
import { COLORS as C } from '../brand.js';
import { burst } from '../props/fx.js';
import { pedestal, shade, fallShade, balls, title, studio, card, stand, drop, turn, glow, FOOT } from '../props/kit.js';
import { LIFT, TIP0 } from './beleza.js';
const FL = 1318, PX = 860, WY = FL - FOOT.watch * PX, OUT = 10.22;
/** Mergulho no visor: camera e retangulo do visor na tela. */
export const dive = t => { const p = prog(t, OUT, .42), z = Math.exp(1.72 * p ** 2.2), e = p * p * (3 - 2 * p); return { p, z, x: lerp(525, 540, e), y: lerp(WY - 6, 960, e) }; };
export function draw(g, t) {
  const d0 = dive(t); g.save(); if (d0.z > 1 || d0.p > 0) { g.translate(d0.x, d0.y); g.scale(d0.z, d0.z); g.translate(-525, -(WY - 6)); }
  studio(g, 'ac', { wall: '#C22F0F', wall2: '#D8431C', floor: '#DB4A22', floor2: '#A82508', light: '#FF7B4A', la: .7 });
  // mostrador gigante atras: anda um passo por batida
  const n = Math.floor(t * 2 + 1e-6), rot = (n + spring(t - n * .5, 3.4, .5)) * TAU / 24, e = spring(t - 9.1, 1.6, .7); g.save(); g.translate(540, 925); g.scale(e * .94, e * .94); g.fillStyle = grad(g, 0, -470, 0, 470, [[0, '#F2592F'], [1, '#E04A20']]); g.beginPath(); g.arc(0, 0, 486, 0, TAU); g.fill(); g.rotate(rot);
  for (let i = 0; i < 48; i++) { const big = i % 4 === 0; g.save(); g.rotate(i / 48 * TAU); g.fillStyle = big ? '#FFD9BD' : '#FF9A6E'; g.beginPath(); g.roundRect(big ? -6 : -3.5, -462, big ? 12 : 7, big ? 52 : 28, 6); g.fill(); g.restore(); } g.restore();
  title(g, 'Acessórios', t, 9.28, { y: 402, max: 930, color: '#FFF6EC' });
  shade(g, 540, 1880, 760, 150, .5); const u = 1 - expoOut(prog(t, 9.05, .5)); pedestal(g, 540, FL + 700 * u, 372, 900, { top: '#FFF6EC', side: '#FFC49C', dark: '#C95A2C', ph: .3 });
  const d = drop(t, 9.5, 1350, .44, 40), f = inOut(prog(t, 9.92, .34));
  if (t > 9.05) { fallShade(g, 540, FL + 4, 300, d.y, .65); if (d.on) { if (t < 9.94) stand(g, 'watch', turn(t, 9.1, .8), 540, FL + d.y, { px: PX, sx: d.sx, sy: d.sy, rot: kick(t - 9.5, .035, 2.1, 5) }); else sprite(g, 'watch_f', f, 540, WY, { w: 778 }); } }
  card(g, 'watch', t, 9.64, 540, 1560, { w: 820, side: -1, tout: 10.24 });
  burst(g, t, 9.5, 540, FL, { n: 16, seed: 51, power: 900, life: .55, size: 26, cols: ['#FFF6EC', '#FFB48F', '#FF8A5C'], arc: -Math.PI, sy: .25, spread: 270, grav: 1100 });
  balls(g, t, [[70, 1130, 44, '#FFD0AE', .7], [1010, 1190, 56, '#FF8A5C', .8], [1050, 1770, 124, '#8E2108', 1.5, 9], [20, 1720, 80, '#FF7A4B', 1.4, 7]]);
  g.restore();
}
/* ---------- pincelada ---------- */
const PTS = [[-140, 250], [1180, 150], [-120, 760], [1200, 690], [-120, 1290], [1200, 1230], [-120, 1780], [1240, 1760]]; // zigue-zague de batom
const SEG = PTS.slice(1).map((p, i) => Math.hypot(p[0] - PTS[i][0], p[1] - PTS[i][1])), LEN = SEG.reduce((a, b) => a + b);
const at = d => { let i = 0; while (i < SEG.length - 1 && d > SEG[i]) d -= SEG[i++]; const k = clamp(d / SEG[i]); return [lerp(PTS[i][0], PTS[i + 1][0], k), lerp(PTS[i][1], PTS[i + 1][1], k), i]; };
let mk;
export function open(g, back, t) {
  const p = prog(t, 8.96, .42), e = p < .5 ? 2 * p * p * .9 + .1 * p : 1 - (1 - p) ** 1.6 * 1.42 * 1.0, d = clamp(e) * LEN, tip = at(d);
  if (p > 0) {
    const line = (q, w, dy) => { q.lineCap = q.lineJoin = 'round'; q.lineWidth = w; q.beginPath(); q.moveTo(PTS[0][0], PTS[0][1] + dy); let r = d; for (let i = 0; i < SEG.length && r > 0; i++) { const k = Math.min(1, r / SEG[i]); q.lineTo(lerp(PTS[i][0], PTS[i + 1][0], k), lerp(PTS[i][1], PTS[i + 1][1], k) + dy); r -= SEG[i]; } q.stroke(); };
    g.strokeStyle = '#8E2108'; line(g, 628, 18); g.strokeStyle = '#FF7B4A'; line(g, 628, -8);
    mk ??= canvas(W, H); const q = mk.g; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.strokeStyle = '#000'; line(q, 606, 0); q.globalCompositeOperation = 'source-in'; q.drawImage(back, 0, 0); g.drawImage(mk, 0, 0);
  }
  // o bastao: sai do pedestal, vira caneta, some por cima
  const a = inOut(prog(t, LIFT, .19)), lv = cubicIn(prog(t, 9.3, .16)), k = lerp(740, 1150, a) / 800, x = lerp(TIP0[0], tip[0], p > 0 ? 1 : a), y0 = p > 0 ? tip[1] : lerp(TIP0[1], PTS[0][1], a);
  if (lv < 1) { const rt = lerp(0, .62, a) * (tip[2] % 2 ? -.75 : 1) * 0 + -.5 * a, X = clamp(x, -60, 1140); g.save(); g.translate(X + lv * 500, y0 + lv * 1300 - Math.sin(Math.PI * a) * 120); g.rotate(rt); g.scale(k, k); sprite(g, 'stick', 0, 138, 400, {}); g.restore(); }
}
