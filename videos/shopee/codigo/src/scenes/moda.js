import { W, H, TAU, grad } from '../lib/gfx.js';
import { clamp, prog, lerp, cubicIn, cubicOut, expoOut, inOut, sineInOut, spring, kick, drift } from '../lib/ease.js';
import { COLORS as C } from '../brand.js';
import { burst } from '../props/fx.js';
import { pedestal, shade, fallShade, balls, title, studio, card, stand, drop, turn, glow } from '../props/kit.js';
import { front } from './eletro.js';
import { spin, fone, FLOOR, SP0, SP1, PED, PED2 } from '../props/shared.js';
const BAG = 7, OUT = 7.5, BX = 716, BPX = 720, BFL = FLOOR - 26, HC = [BX - 8 * BPX / 760, BFL - FOOTY() - 214 * BPX / 760]; // centro do vao da alca
function FOOTY() { return .56 * BPX; }
/** Camera que atravessa a alca: 0..1 */
export const dolly = t => { const p = prog(t, OUT, .46); return { p, z: Math.exp(2.5 * p ** 2.1) }; };
/** Onde o centro do vao aparece na tela. */
export const eye = t => { const { z } = dolly(t), e = clamp((z - 1) / 11.18); return [lerp(HC[0], 540, e), lerp(HC[1], 1070, e), z]; };
export function cam(g, t) { const [x, y, z] = eye(t); if (z > 1) { g.translate(x, y); g.scale(z, z); g.translate(-HC[0], -HC[1]); } }
export function draw(g, t) {
  const c = spin(t); g.save(); cam(g, t);
  studio(g, 'mo', { wall: '#FFE9D6', wall2: '#FFD7B8', floor: '#FFE3CC', floor2: '#FFC79F', light: '#FFFFFF', la: .8 });
  // sol laranja atras, desloca devagar
  const s = spring(t - 5.98, 1.6, .7), pk = 1 + .02 * Math.exp(-7 * (t % .5)); g.save(); g.translate(540 + c.x1 * .3 + drift(t, 4, .15) * 8, 930); g.scale(s * pk, s * pk); g.fillStyle = grad(g, 0, -410, 0, 410, [[0, '#FF9468'], [1, '#FFBF98']]); g.beginPath(); g.arc(0, 0, 424, 0, TAU); g.fill(); g.restore();
  title(g, 'Moda', t, 6.08, { y: 418, cap: 300, max: 900, color: C.orange, tout: 7.46 });
  if (t >= SP1) products(g, t);
  card(g, 'sneaker', t, 6.42, 540, 1560, { side: 1, tout: 7.42 });
  balls(g, t, [[80, 640, 44, '#FF7A4B', .6], [1004, 520, 62, '#FFFDF9', .6], [40, 1770, 120, '#FF9A6E', 1.5, 9], [1050, 1330, 70, '#F2582F', 1.4, 6]]);
  g.restore();
}
export function products(g, t) {
  const c = spin(t), hit = t - SP1, push = expoOut(prog(t, BAG, .4)), sh = kick(t - BAG, 14, 2.4, 6);
  shade(g, 540 + c.x1, 1830, 700, 120, .3); pedestal(g, 540 + c.x1, FLOOR, 430, 900, { ...PED2, ph: .22 + c.ph });
  if (t > BAG - .42) { const d = drop(t, BAG, 1250, .42, 40); fallShade(g, BX, BFL + 6, 270, d.y, .6); if (d.on) stand(g, 'handbag', turn(t, BAG - .4, .75, -90), BX, BFL + d.y, { px: BPX, sx: d.sx, sy: d.sy, rot: kick(t - BAG, .035, 2, 4.5) }); }
  const px = lerp(840, 690, push), x = 540 + c.x1 - 210 * push + (t > BAG ? Math.sin((t - BAG) * 3) * 3 : 0), fl = FLOOR + 4 + 34 * push - (t > BAG ? Math.abs(kick(t - BAG, 70, 2.1, 9)) : Math.abs(kick(hit, 60, 2.2, 7))), sway = kick(hit, -.07, 2, 5) + kick(t - BAG, -.09, 2, 5.5);
  shade(g, x, FLOOR + 6 + 34 * push, px * .56, 62, .6);
  stand(g, 'sneaker', t < SP1 ? -96 * (1 - c.q) ** .8 : -10 * push * 0 + Math.sin(hit * 0), x, fl, { px, rot: sway + (t < SP1 ? .06 * (1 - c.q) : 0) });
  burst(g, t, BAG, BX, BFL, { n: 14, seed: 31, power: 850, life: .55, size: 26, cols: ['#FFFDF9', '#FFD0AE', C.orange], arc: -Math.PI, sy: .25, spread: 220, grav: 1100 });
}
/** Carrossel: a parede curva gira da direita para a esquerda e leva o cenario novo com ela. */
export function open(g, back, t) {
  const c = spin(t), e = c.edge, bow = 150 * Math.sin(Math.PI * clamp(c.q)) + 30, path = o => { g.beginPath(); g.moveTo(e + o, -20); g.quadraticCurveTo(e + o - bow, H / 2, e + o, H + 20); g.lineTo(W + 400, H + 20); g.lineTo(W + 400, -20); g.closePath(); };
  [[-74, '#C73413'], [-52, '#FFF6EC'], [-22, '#FF8A5C']].forEach(([o, k]) => { path(o); g.fillStyle = k; g.fill(); });
  g.save(); path(0); g.clip(); g.drawImage(back, 0, 0); const s = grad(g, e - 40, 0, e + 170, 0, [[0, 'rgba(120,36,8,.34)'], [1, 'rgba(120,36,8,0)']]); g.fillStyle = s; g.fillRect(e - 200, 0, 400, H); g.restore();
  // pedestal velho, com o fone, sai por cima da emenda
  shade(g, 540 + c.x0, 1840, 700, 120, .4); pedestal(g, 540 + c.x0, FLOOR, 372, 900, { ...PED, ph: c.ph }); shade(g, 540 + c.x0, FLOOR + 6, 330, 66, .6); fone(g, t); products(g, t); front(g, t);
}
