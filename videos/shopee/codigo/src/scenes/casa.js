import { W, H, TAU, grad, layout, canvas } from '../lib/gfx.js';
import { clamp, prog, lerp, cubicIn, cubicOut, expoOut, inOut, sineInOut, spring, kick, drift, track, bump } from '../lib/ease.js';
import { sprite } from '../lib/sprites.js';
import { COLORS as C } from '../brand.js';
import { burst } from '../props/fx.js';
import { pedestal, shade, fallShade, balls, title, studio, stand, drop, turn, glow, FOOT, memo } from '../props/kit.js';
import { dive } from './acess.js';
export const ON = 11, SWEEP = 11.72;
const LX = 660, FL = 1420, PX = 940, K = PX / 800, CY = FL - FOOT.lamp * PX, HX = LX - 92 * K, HY = CY - 190 * K; // boca da cupula
export const HXY = [HX, HY];
export function draw(g, t) {
  const on = t >= ON ? 1 : 0, fl = on ? 1 - .45 * Math.exp(-16 * (t - ON)) * (.5 + .5 * Math.sin((t - ON) * 60)) : 0, warm = cubicOut(prog(t, ON - .017, .16)) * fl;
  studio(g, 'cd', { wall: '#2A0D06', wall2: '#3A140A', floor: '#33110A', floor2: '#1B0703', light: '#6B2A14', la: .5 });
  if (warm > 0) { g.save(); g.globalAlpha = warm; studio(g, 'cl', { wall: '#F0A070', wall2: '#FFB98C', floor: '#FFC79F', floor2: '#E98A58', light: '#FFF0DA', la: .95 }); g.restore(); }
  // janela na parede: luar antes, moldura clara depois
  const wx = 96 + drift(t, 2, .1) * 4; g.save(); g.globalAlpha = 1; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.fillStyle = warm > 0 ? `rgba(255,${Math.round(lerp(150, 236, warm))},${Math.round(lerp(120, 208, warm))},${lerp(.16, .55, warm)})` : 'rgba(255,150,110,.16)'; g.beginPath(); g.roundRect(wx + i * 172, 560 + j * 232, 158, 218, 16); g.fill(); } g.restore();
  if (warm > 0) { // luz na parede e poca no piso
    g.save(); g.globalAlpha = warm; const pul = 1 + .02 * Math.exp(-7 * (t % .5)); glow(g, HX - 60, HY + 60, 760 * pul, '#FFF6DF', .9); g.fillStyle = grad(g, HX, HY, HX - 260, FL, [[0, 'rgba(255,250,228,.85)'], [1, 'rgba(255,240,206,.12)']]); g.beginPath(); g.moveTo(HX - 128 * K, HY - 40 * K); g.lineTo(HX + 118 * K, HY + 64 * K); g.lineTo(LX + 50, FL + 14); g.lineTo(-240, FL + 14); g.closePath(); g.fill(); glow(g, 280, FL + 20, 520, '#FFF6DF', .95, 110); g.restore(); }
  const cy = '#5A2412'; // bancada
  g.fillStyle = grad(g, 0, FL - 60, 0, H, [[0, '#4A1A0C'], [1, '#210A04']]); g.beginPath(); g.ellipse(540, FL + 130, 760, 172, 0, Math.PI, 0); g.lineTo(1300, H); g.lineTo(-220, H); g.fill(); if (warm > 0) { g.globalAlpha = warm; g.fillStyle = grad(g, 0, FL - 60, 0, H, [[0, '#FF9B6B'], [.12, '#F2653A'], [1, '#C73413']]); g.fill(); g.globalAlpha = 1; }
  if (warm > 0) { g.save(); g.globalAlpha = warm * .8; glow(g, 290, FL + 36, 430, '#FFE9C4', .8, 74); g.restore(); }
  title(g, 'Casa', t, 10.86, { y: 428, cap: 300, max: 900, color: warm > .3 ? '#C73413' : '#7A2E16' });
  const sway = kick(t - 11.25, .014, 2.4, 5), nud = kick(t - ON, .02, 3, 7);
  shade(g, LX + 30, FL + 8, 250, 46, .7); const lamp = (n, a) => { g.save(); g.globalAlpha = a; g.translate(LX, FL); g.rotate(sway + nud); sprite(g, n, n === 'lamp_h' ? 1 : 0, 0, -FOOT.lamp * PX, { w: 534 * K }); g.restore(); };
  if (warm < 1) lamp('lamp_d', 1); if (warm > 0) lamp('lamp_h', warm);
  const d = drop(t, 11.25, 1350, .24 + .16, 36); if (d.on) { fallShade(g, 268, FL + 34, 230, d.y, .55); stand(g, 'plant', turn(t, 10.95, .75), 268, FL + 32 + d.y, { px: 560, sx: d.sx, sy: d.sy, rot: kick(t - 11.25, .04, 2, 4.5) }); }
  burst(g, t, 11.25, 268, FL + 30, { n: 14, seed: 61, power: 850, life: .55, size: 26, cols: ['#FFF6EC', C.orange, '#FFD0AE'], arc: -Math.PI, sy: .25, spread: 200, grav: 1100 });
  const bl = (c, a) => { g.save(); g.globalAlpha = a; balls(g, t, [[1000, 1560, 50, c[0], .8], [1050, 1800, 120, c[1], 1.5, 9], [30, 1740, 84, c[2], 1.4, 7]]); g.restore(); };
  if (warm < 1) bl(['#5A2412', '#3A140A', '#3A140A'], 1); if (warm > 0) bl(['#FFD0AE', '#F2582F', '#FF9A6E'], warm);
}
/** O visor do relogio cresce e e o quarto escuro. */
export function open(g, back, t) {
  const d = dive(t), rad = 78 * d.z, w = 452 * d.z, h = 503 * d.z, X = d.x + 0, Y = d.y - 0, e = clamp(d.p * 1.0), a = inOut(prog(t, 10.27, .12)), s = lerp(.5, 1, cubicOut(e));
  g.save(); g.beginPath(); g.roundRect(X - w / 2, Y - h / 2, w, h, rad); g.clip(); g.globalAlpha = a; g.translate(X, Y); g.scale(s, s); g.translate(-540, -960); g.fillStyle = '#2A0D06'; g.fillRect(-1200, -1200, 3500, 4300); g.drawImage(back, 0, 0); g.restore();
}
