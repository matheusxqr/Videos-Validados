import { W, H, TAU, grad, canvas } from '../lib/gfx.js';
import { clamp, prog, lerp, cubicIn, cubicOut, expoOut, inOut, sineInOut, spring, kick, drift, track } from '../lib/ease.js';
import { sprite } from '../lib/sprites.js';
import { COLORS as C } from '../brand.js';
import { burst } from '../props/fx.js';
import { pedestal, shade, fallShade, balls, title, studio, card, stand, drop, turn, FOOT } from '../props/kit.js';
import { dolly, eye, cam, products } from './moda.js';
const LX = 318, LF = 1330, LPX = 740, PX = 760, PF = 1222, PPX = 640;
export const LIFT = 8.78;
const archPath = (g, x, base, hw, top) => { g.beginPath(); g.moveTo(x - hw, base); g.lineTo(x - hw, top + hw); g.arc(x, top + hw, hw, Math.PI, 0); g.lineTo(x + hw, base); g.closePath(); };
export function draw(g, t) {
  studio(g, 'be', { wall: '#FFC6A0', wall2: '#FFB389', floor: '#FFC5A0', floor2: '#F79468', light: '#FFF3E6', la: .7 });
  const pk = .012 * Math.exp(-7 * (t % .5));
  [[520, 300, '#FFD6B8', 0], [420, 420, '#FFE4CF', .07], [318, 545, '#FFF3E8', .14]].forEach(([hw, top, c, d], i) => { const e = spring(t - 7.62 - d, 1.7, .68), k = 1 + pk * (i + 1); g.save(); g.translate(540 + drift(t, i, .14) * 5 * (i + 1), 1345); g.scale(k, k * e); g.fillStyle = c; archPath(g, 0, 0, hw, top - 1345); g.fill(); g.restore(); });
  title(g, 'Beleza', t, 7.78, { y: 404, cap: 260, max: 900, color: '#C73413' });
  const u1 = 1 - expoOut(prog(t, 7.62, .5)), u2 = 1 - expoOut(prog(t, 7.7, .5));
  shade(g, 540, 1880, 760, 150, .3); pedestal(g, PX, PF + 800 * u2, 262, 900, { top: '#FFF6EC', side: '#FFDCC2', dark: '#DD8455', flute: 0 }); pedestal(g, LX, LF + 800 * u1, 272, 900, { top: '#FF8A5C', side: '#F2582F', dark: '#A82A0C', edge: '#FFB48F', ph: drift(t, 1, .05) * .02 });
  const p = drop(t, 8.25, 1300, .42, 38), l = drop(t, 8, 1300, .42, 38), out = t >= LIFT;
  if (t > 7.83) { fallShade(g, PX, PF + 4, 210, p.y, .5); if (p.on) stand(g, 'perfume', turn(t, 7.9, .8), PX, PF + p.y, { px: PPX, sx: p.sx, sy: p.sy, rot: kick(t - 8.25, .03, 2.2, 5) }); }
  if (t > 7.58) { fallShade(g, LX, LF + 4, 230, l.y, .55); if (l.on) { const j = -Math.abs(kick(t - 8.25, 26, 2, 9)), o = { px: LPX, sx: l.sx, sy: l.sy, rot: kick(t - 8, -.03, 2.2, 5) }; if (!out) stand(g, 'lipstick', turn(t, 7.6, .8), LX, LF + l.y + j, o); else sprite(g, 'cap', 0, LX, LF - FOOT.lipstick * LPX, { w: 536 * LPX / 800 }); } }
  card(g, 'lipstick', t, 8.14, 300, 1560, { w: 464, h: 210, side: -1 }); card(g, 'perfume', t, 8.39, 780, 1560, { w: 464, h: 210, side: 1 });
  burst(g, t, 8, LX, LF, { n: 12, seed: 41, power: 800, life: .5, size: 24, cols: ['#FFF6EC', C.orange, '#fff'], arc: -Math.PI, sy: .25, spread: 200, grav: 1100 }); burst(g, t, 8.25, PX, PF, { n: 12, seed: 43, power: 800, life: .5, size: 24, cols: ['#FFF6EC', '#C73413', '#fff'], arc: -Math.PI, sy: .25, spread: 190, grav: 1100 });
  balls(g, t, [[60, 700, 40, '#F2582F', .6], [1022, 640, 50, '#FFFDF9', .7], [1040, 1800, 120, '#F2582F', 1.5, 9], [20, 1290, 54, '#FFF1E2', 1.2, 4]]);
}
/** A camera atravessa a alca: o palco novo fica atras da bolsa de verdade, que passa por cima e sai de quadro. */
export function open(g, back, t) {
  const { p } = dolly(t), [X, Y, z] = eye(t), u = .947 * z, w = 163 * u, cx = X - 7 * u, top = Y - 153 * u, bot = Y + 128 * u, cy = lerp(900, 1070, p);
  const s = Math.max(lerp(.62, 1, cubicOut(p)), (X - Math.max(0, cx - w)) / 540, (Math.min(W, cx + w) - X) / 540, (Y - Math.max(0, top)) / cy, (Math.min(H, bot) - Y) / (H - cy));
  g.save(); g.beginPath(); g.moveTo(cx - w, bot); g.lineTo(cx - w, top + w); g.arc(cx, top + w, w, Math.PI, 0); g.lineTo(cx + w, bot); g.closePath(); g.clip();
  g.save(); g.globalAlpha = inOut(prog(t, 7.5, .14)); g.translate(X, Y); g.scale(s, s); g.drawImage(back, -540, -cy); g.restore();
  if (p < 1) { cam(g, t); products(g, t); } g.restore();
}
/* ---------- o batom pinta a passagem para Acessorios ---------- */
export const TIP0 = [LX - 138 * LPX / 800, LF - (FOOT.lipstick + .5) * LPX];
