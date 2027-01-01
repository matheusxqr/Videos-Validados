import { W, H, TAU, grad, fillRR, rr } from '../lib/gfx.js';
import { clamp, prog, lerp, cubicOut, expoOut, inOut, spring, drift, rnd, expoIn } from '../lib/ease.js';
import { COLORS as C } from '../brand.js';
import { portal, burst } from '../props/fx.js';
import { pedestal, shade, fallShade, balls, ball, title, studio } from '../props/kit.js';
import { field, fone, inApp, spin, FLOOR, LAND, SP0, SP1, PED } from '../props/shared.js';
import { tap } from './app.js';
/** Parede, colunas de som, pedestal: tudo menos o fone e o campo. */
export function set(g, t) {
  const c = spin(t); studio(g, 'el', { wall: '#F2592F', wall2: '#FF7D4B', floor: '#FF8A5A', floor2: '#E8481F', light: '#FFB48C', la: .75 });
  for (let i = 0; i < 9; i++) { // colunas de som ao fundo
    const e = spring(t - 4.72 - Math.abs(i - 4) * .035, 2, .6), pk = Math.exp(-6 * ((t + 1e-6) % .5)), h = (250 + 210 * Math.cos((i - 4) * .42) + 95 * Math.sin(t * 7 + i * 2.1) + 150 * pk * (.4 + .6 * rnd(i, Math.floor(t * 2 + 1e-6)))) * e, x = 60 + i * 120 + c.x0 * .35;
    if (h < 4) continue; fillRR(g, x - 38, 1318 - h, 76, h + 40, 38, grad(g, x - 38, 0, x + 38, 0, [[0, '#FFB089'], [.4, '#FFA075'], [1, '#EF6236']]));
  }
  if (t < SP0) { const up = 1 - expoOut(prog(t, 4.66, .4)); shade(g, 540 + c.x0, 1840, 700, 120, .4); pedestal(g, 540 + c.x0, FLOOR + up * 700, 372, 900, { ...PED, ph: c.ph }); fallShade(g, 540 + c.x0, FLOOR + 6, 330, t < LAND ? -900 * (1 - prog(t, 4.6, .4)) : 0, .6); }
  title(g, 'Eletrônicos', t, 4.9, { y: 410, max: 940, tout: SP0 - .06 });
  burst(g, t, LAND, 540, FLOOR - 10, { n: 16, seed: 12, power: 900, life: .55, size: 26, cols: ['#FFF6EC', '#FFD0AE', '#fff'], arc: -Math.PI, sy: .25, spread: 240, grav: 1100 });
}
/** Bolas de frente: no giro passam por cima da emenda e saem mais rapido que o pedestal. */
export const front = (g, t) => { const x = spin(t).x0 * 1.45; [[30, 1760, 130, '#F2512A', 1.5, 9, 2], [1060, 1790, 96, '#FFC9A6', 1.6, 8, 3]].forEach(([a, y, r, c, k, s, i]) => ball(g, a + x + drift(t, i * 3 + 1, .16) * 16 * k, y + drift(t, i * 5 + 2, .2) * 22 * k, r, c, s)); };
export function draw(g, t) {
  set(g, t); if (t >= 5.2 - 1e-6) { field(g, t); if (t < SP0) fone(g, t); }
  const x = spin(t).x0; balls(g, t, [[1010 + x * .8, 1240, 58, '#FFF1E2', .8], [66 + x * .7, 1130, 40, '#FFD0AE', .7]]); if (t < SP0) front(g, t);
}
export function open(g, back, t) {
  const p = prog(t, 4.62, .42), e = inOut(p) * .75 + p * p * .25, [x, y, z] = inApp(t, 350, 410);
  portal(g, back, e, q => ({ cx: lerp(x, 540, q), cy: lerp(y, 960, q), w: lerp(652 * z, 1240, q), h: lerp(260 * z, 2240, q ** 1.15), r: lerp(26 * z, 90, q) }), { rims: ['#FFF1E2', '#FF9A6E'], lead: .05 });
  field(g, t); tap(g, t); fone(g, t);
}
