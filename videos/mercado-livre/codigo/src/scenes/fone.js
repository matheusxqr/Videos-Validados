// b6 a b8: "O fone." A foto do cartao cresce e e a cena: mundo azul de som.
import { W, H, rr, grad, bake } from '../lib/gfx.js';
import { clamp, lerp, prog, spring, kick, drift, cubicOut, cubicIn, inOut, bump, smooth, expoOut } from '../lib/ease.js';
import { b, BEAT } from '../timeline.js';
import { play, spin } from '../lib/sprites.js';
import { TIMES } from '../poses.js';
import { soft, line, REG, BIG } from '../props/world.js';
import { portal } from '../props/fx.js';
import { cardAt, thumbYaw, TW } from './busca.js';
import { shoe } from './tenis.js';
const T0 = b(5.82), BEATS = [6, 6.5, 7, 7.5].map(b); let bg;
const grow = t => { const p = clamp((t - T0) / (b(6.36) - T0)); return p < .5 ? 8 * p ** 4 : 1 - (-2 * p + 2) ** 4 / 2; };
const pulse = t => BEATS.reduce((a, q) => a + (t >= q ? Math.exp(-(t - q) * 7) : 0), 0);
const SW = .15, TAU = 2 * Math.PI, hYaw = d => -.39 - 5.2 * Math.exp(-9.5 * d) + .3 * d; // giro da sequencia grande (bake.js)
/** Do cartao ate SW o fone e a miniatura girando (parte do repouso); em SW os dois estao de lado e a sequencia grande assume. */
const turn = d => { const u = d / SW, a = thumbYaw(0, T0) - TAU, z = hYaw(SW), v = (49.4 * Math.exp(-9.5 * SW) + .3) * SW; return a + (z - a) * (3 * u * u - 2 * u ** 3) + v * (u ** 3 - u * u); };
function hero(g, t) {
  const e = grow(t), [cx, cy, s] = cardAt(T0, 0), pl = pulse(t), u = cubicIn(clamp((t - b(7.72)) / .15)), hit = t - b(8), jump = hit > 0 ? Math.min(1, hit / .2) : 0;
  const x = lerp(cx, 540, e) + 10 * drift(t, 3, .3) * e, y = lerp(cy, 1068, e) + 14 * drift(t, 5, .35) * e - 330 * cubicOut(jump), w = lerp(TW[0] * s * 569 / 600, 925, e) * (1 + .028 * pl) * (1 - .4 * cubicOut(jump));
  soft(g, x + 20, 1500, 360 * e, 58 * e, 'rgba(12,50,130,A)', .55 * clamp((e - .72) / .28) * (1 - jump));
  const rot = .05 * drift(t, 8, .25) * e + kick(hit, .5, 1, 2);
  if (t - T0 < SW) spin(g, 's_fone', turn(t - T0), x, y, { w: w * 600 / 569, rot }); else play(g, 'h_fone', TIMES.h_fone, t - T0, x, y, { w, rot });
}
function bars(g, t, y, n, h, w, col, seed, sp) {
  g.fillStyle = col; const step = W / (n - 1); for (let i = 0; i < n; i++) { let v = .25 + .2 * (drift(t, i * 1.3 + seed, .8) + 1); for (const q of BEATS) if (t >= q) v += .75 * Math.exp(-(t - q) * 5) * (.45 + .55 * Math.abs(Math.sin(i * 1.9 + q * 7 + seed))); const hh = h * v; rr(g, i * step - w / 2 + sp * Math.sin(t * .8), y - hh, w, hh + 400, w / 2); g.fill(); }
}
export function draw(g, t) {
  bg ??= bake(W, H, .5, c => { const r = c.createRadialGradient(540, 1000, 60, 540, 1040, 1250); r.addColorStop(0, '#5C9DFF'); r.addColorStop(.45, '#3483FA'); r.addColorStop(1, '#1F66DA'); c.fillStyle = r; c.fillRect(0, 0, W, H); });
  g.drawImage(bg, 0, 0, W, H); const dt = t - T0;
  for (let i = -1; i < 7; i++) { const q = b(5.75 + i * .5), p = (t - q) / (BEAT * 2.6); if (p <= 0 || p >= 1) continue; const e = cubicOut(p); g.strokeStyle = `rgba(190,220,255,${.42 * (1 - p)})`; g.lineWidth = 46 * (1 - e) + 6; g.beginPath(); g.ellipse(540, 1080, 180 + 900 * e, 180 + 900 * e, 0, 0, 7); g.stroke(); }
  bars(g, t, 1640, 15, 330, 46, '#2A74EA', 2, -10); bars(g, t, 1800, 10, 330, 78, '#1B5CCB', 9, 24);
  line(g, [['O', b(5.95), REG], ['fone.', b(6.08), BIG]], 440, t, { size: 200, tout: b(7.55), color: '#fff' });
  if (t >= b(6.42)) hero(g, t); if (t < b(8)) shoe(g, t);
}
export function open(g, next, t, p) {
  const e = grow(t), [cx, cy, s] = cardAt(T0, 0);
  portal(g, next, e, q => ({ cx: lerp(cx, 540, q), cy: lerp(cy, 960, q), w: lerp(350 * s, 1130, q), h: lerp(334 * s, 1980, q), r: lerp(18 * s, 60, q) }), { rims: [], veil: { color: '#EBECF1', a: clamp(1 - (t - T0) / .16) } });
  hero(g, t);
}
