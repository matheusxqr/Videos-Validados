import { COLORS as C } from '../brand.js';
import { backdrop } from '../props/backdrop.js';
import { phone } from '../props/phone.js';
import { ring, burst } from '../props/fx.js';
import { W, look, lookAt, word, layout, text, grad, ghost, fillRR } from '../lib/gfx.js';
import { spring, kick, drift, prog, lerp, backOut, bump, inOut, track } from '../lib/ease.js';
import { T } from '../timeline.js';
const S = .98;
const cam = t => ({ x: drift(t, 3, .3) * 8, y: drift(t, 5, .27) * 8, z: 1 + .03 * t + .05 * bump(t, T.travou, .4) + .05 * inOut(prog(t, 1.34, .4)), r: drift(t, 2, .3) * .006 });
const pose = t => { const e = spring(t + .1, 2.1, .5), shake = t > .28 && t < T.cem ? Math.sin(t * 95) * .012 : 0; return { x: 540, y: lerp(-380, 1262, e) - 26 * bump(t, T.cem, .4), s: S, rx: .1 + kick(t - .16, .12, 1.8, 4), ry: -.34 + .24 * spring(t - .5, 1.6, .4) + kick(t - T.cem, .16, 2, 4), rz: -.09 + shake + kick(t - .2, .05, 1.6, 4) }; };
let P;
export const discAt = t => { const p = pose(t), c = cam(t), a = lookAt(c, P(0, -90)), k = c.z * p.s; return { x: a[0], y: a[1], r: 168 * k }; };
function screen(g, t) {
  g.fillStyle = grad(g, 0, 0, 0, 1320, [[0, C.creamLight], [1, C.creamDark]]); g.fillRect(0, 0, 640, 1320);
  const ok = t > T.cem, d = backOut(prog(t, T.cem, .26), 2.2), cy = 570;
  g.lineWidth = 34; g.lineCap = 'round'; g.strokeStyle = C.line; g.beginPath(); g.arc(320, cy, 168, 0, 7); g.stroke();
  const a0 = -Math.PI / 2 + (ok ? 0 : Math.sin(t * 60) * .03), full = ok ? 1 : .9; g.strokeStyle = C.accent; g.beginPath(); g.arc(320, cy, 168, a0, a0 + Math.PI * 2 * full); g.stroke();
  if (!ok) text(g, '99%', 320, cy + 38, { size: 112, weight: 700, align: 'center', color: C.ink });
  else { g.fillStyle = C.main; g.beginPath(); g.arc(320, cy, 168 * d, 0, 7); g.fill(); const c = prog(t, T.cem + .08, .16); g.strokeStyle = C.pop; g.lineWidth = 40; g.lineJoin = 'round'; g.setLineDash([260 * c, 400]); if (c > 0) { g.beginPath(); g.moveTo(248, cy + 4); g.lineTo(300, cy + 58); g.lineTo(396, cy - 52); g.stroke(); } g.setLineDash([]); }
  text(g, ok ? 'Seu vídeo está pronto' : 'Fazendo seu vídeo', 320, 860, { size: 50, weight: 700, align: 'center', color: C.ink });
  for (let i = 0; i < 3; i++) { const p = ok ? 1 : .35 + .3 * Math.sin(t * 9 - i); g.globalAlpha = p; fillRR(g, 92, 930 + i * 96, i === 2 ? 300 : 456, 62, 24, '#E3D3C1'); } g.globalAlpha = 1;
}
export function draw(g, t) {
  const c = cam(t); backdrop(g, 'accent', t, c); look(g, c);
  const p = pose(t), v = t < .3 ? (pose(t + .012).y - pose(t - .012).y) * .7 : 0;
  ghost(g, 0, v, q => { P = phone(q, p, s => screen(s, t), v > 14 ? null : { color: C.shadowOnAccent, alpha: .42, blur: 30, dx: 30, dy: 60 }); });
  if (!P || v > 14) P ??= null;
  ring(g, t, T.cem, 540, 1160, { r0: 160, r1: 620, color: C.creamLight, lw: 34, d: .5 }); burst(g, t, T.cem, 540, 1160, { n: 14, seed: 5, power: 1300, size: 38, spread: 200, cols: [C.creamLight, C.pop, C.skyLight] });
  const a = layout(g, 'Calma,', 240), b = layout(g, 'não travou!', 154);
  word(g, 'Calma,', 540 - a.w / 2, 330, t, T.calma, { size: 240, color: C.creamLight, style: 'slam' });
  const n = layout(g, 'não ', 154).w, x = 540 - b.w / 2; word(g, 'não', x, 520, t, T.nao, { size: 154, color: C.sun }); word(g, 'travou!', x + n, 520, t, T.travou, { size: 154, color: C.sun, style: 'slam', under: { t: T.travou + .22, color: C.creamLight } });
}
