// O que atravessa a emenda app -> Eletronicos -> Moda: fone, campo de busca e o carrossel.
import { TAU, bake, fillRR, rr, text, layout, grad } from '../lib/gfx.js';
import { clamp, prog, lerp, cubicOut, cubicIn, expoOut, backOut, inOut, sineInOut, spring, kick, track, drift, squash } from '../lib/ease.js';
import { COLORS as C } from '../brand.js';
import { prod, stand, shade, drop, pedestal, FOOT, memo } from './kit.js';
import { icon, sheet } from './phone.js';
export const TAP = 4.5, LAND = 5, FLOOR = 1290, SP0 = 5.78, SP1 = 6.25;

/* ---------- camera do app: posicao e escala do celular a partir de 2,2 s ---------- */
export function appCam(t) { const p = track(t, [[2.2, 0], [2.95, 1, inOut]]), k = keys(t); return { x: 540 + drift(t, 3, .13) * 5 * p, y: lerp(985, 1332, p) + k * 3, s: lerp(1.03, 1.3, p) * (1 + .018 * sineInOut(prog(t, 3, 1.6))), rz: 0 }; }
export const inApp = (t, u, v) => { const c = appCam(t), z = c.s * 1.011; return [c.x + (u - 350) * z, c.y + (v - 733) * z, z]; };

/* ---------- digitacao ---------- */
export const Q = 'fone de ouvido', TK = [...Q].map((_, i) => 3 + i * .075 + (i > 3 ? .02 : 0) + (i > 6 ? .02 : 0));
export const keys = t => TK.reduce((a, k) => a + (t >= k && t < k + .4 ? Math.exp(-16 * (t - k)) : 0), 0);
export function field(g, t) {
  const [ax, ay, z] = inApp(t, 289, 143), p = t < 2.55 ? 0 : spring(t - 2.55, 1.9, .72), q = inOut(prog(t, 4.62, .46)), out = cubicIn(prog(t, SP0 - .21, .2)); if (out >= 1) return;
  const press = t > TAP - .03 ? Math.exp(-13 * Math.max(0, t - TAP)) * (t < TAP ? prog(t, TAP - .03, .03) : 1) : 0;
  let w = lerp(518 * z, 940, p), h = lerp(66 * z, 178, p), x = lerp(ax, 540, p), y = lerp(ay + sheet(t) * z, 545, p) + press * 10 + drift(t, 5, .22) * 4 * p;
  w = lerp(w, 700, q); h = lerp(h, 136, q); y = lerp(y, 1540, q) + out * 560; const k = h / 178, r = lerp(lerp(12 * z, 34, p), h / 2, q);
  g.save(); g.translate(x, y); g.scale(1 - press * .02, 1 - press * .02);
  if (p > .02) { g.save(); g.globalAlpha = clamp(p); shade(g, 0, h * .42, w * .62, h * .85, .62); g.restore(); }
  fillRR(g, -w / 2, -h / 2, w, h, r, '#fff');
  const b = h - 2 * h * .115, bx = w / 2 - h * .115 - b, a = clamp(p * 1.4 - .4); // botao da lupa
  if (a > 0) { g.save(); g.globalAlpha = a; g.translate(bx + b / 2, 0); const s = 1 - press * .16; g.scale(s, s); fillRR(g, -b / 2, -b / 2, b, b, lerp(24, b / 2, q), grad(g, 0, -b / 2, 0, b / 2, [[0, C.hot], [1, C.orange]])); icon(g, 'lens', -b * .29, -b * .29, b * .58, '#fff', 4.4); g.restore(); }
  const fs = lerp(30 * z, 100, p) * lerp(1, .74, q), x0 = -w / 2 + lerp(20 * z, 46, p) + q * 6, L = layout(g, Q, 100, { weight: 700, track: -4 }), n = TK.filter(v => t >= v).length;
  g.save(); g.translate(x0, fs * .35); g.scale(fs / 100, fs / 100);
  if (!n) text(g, 'Buscar no app', 0, 0, { size: 100, weight: 500, color: '#B9ABA2', track: -4 });
  g.font = L.font; g.fillStyle = C.ink; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; if (t > 4.3) { g.letterSpacing = L.track + 'px'; g.fillText(Q, 0, 0); g.letterSpacing = '0px'; }
  else L.ch.forEach((c, i) => { const e = t - TK[i]; if (e < 0 || c === ' ') return; const s = backOut(prog(e, 0, .16), 2.4); g.save(); g.translate(L.xs[i] + 26, 0); g.scale(.6 + .4 * s, .6 + .4 * s); g.translate(-26, 0); g.fillText(c, 0, (1 - s) * 26); g.restore(); });
  if (p > .5 && t < TAP) { const i = n - 1, e = i < 0 ? 0 : cubicOut(prog(t, TK[i], .07)), at = m => m <= 0 ? 0 : m >= L.ch.length ? L.w : L.xs[m], cx = lerp(at(n - 1), at(n), e) + (n ? 10 : -14); if (n && n < 14 || t % .5 < .3) { g.fillStyle = C.orange; g.fillRect(cx, -84, 8, 104); } }
  g.restore(); g.restore();
}

/* ---------- fone: danca na faixa, salta, pousa, vai embora no carrossel ---------- */
export function fone(g, t) {
  if (t < LAND) {
    const [bx, by, z] = inApp(t, 516, 410), k = keys(t), pre = clamp((t - TAP) / .09), q = prog(t, TAP + .06, LAND - TAP - .06), fl = q > 0;
    if (!fl) { const ap = backOut(prog(t, 2.22, .4), 1.6); if (t < 2.22) return; const s = 1 - .09 * Math.sin(Math.PI / 2 * pre) * (t > TAP ? 1 : 0); prod(g, 'headphones', 0, bx, by - k * 16 + drift(t, 9, .4) * 4 + (1 - s) * 60, { px: 290 * z * ap, rot: kick((t % .5), .05, 2, 5) + k * .035 * (Math.floor((t - 3) / .15) % 2 ? 1 : -1), sx: 1 + (1 - s) * .5, sy: s }); return; }
    const e = q, x = lerp(bx, 540, sineInOut(e)), px = lerp(290 * z, 800, 1 - (1 - e) ** 1.6), y1 = FLOOR - FOOT.headphones * 800, y = lerp(by, y1, e) - Math.sin(Math.PI * Math.min(1, e ** .82)) * 330;
    prod(g, 'headphones', -92 * Math.sin(Math.PI * e) ** 1.2, x, y, { px, rot: Math.sin(Math.PI * e) * -.22, ...squash(.1 * Math.sin(Math.PI * e)) }); return;
  }
  const c = spin(t), d = drop(t, LAND, 0, .1, 34), sw = Math.sin((t - LAND) * TAU) * Math.exp(-2.2 * (t - LAND)) * .05, bt = Math.exp(-9 * ((t - LAND) % .5)) * (t > 5.4 ? .035 : 0);
  stand(g, 'headphones', Math.max(-96, -c.q * 80), 540 + c.x0, FLOOR + d.y * 1, { px: 800, sx: d.sx * (1 + bt * .6), sy: d.sy * (1 - bt), rot: sw });
}
/* ---------- carrossel: dois pedestais trocam de lugar ---------- */
export function spin(t) { const p = prog(t, SP0, SP1 - SP0), e = p >= 1 ? 1 : p < .42 ? 2.05 * p * p : 1 - (1 - .3616) * ((1 - p) / .58) ** 2.69; return { q: e, x0: -1150 * e, x1: 1150 * (1 - e), edge: 540 + 575 - 1150 * e, ph: -e * .22 }; }
export const PED = { top: '#FFF6EC', side: '#FFC49C', dark: '#D9713D' }, PED2 = { top: '#FF8A5C', side: '#F2582F', dark: '#A82A0C', edge: '#FFB48F' };
