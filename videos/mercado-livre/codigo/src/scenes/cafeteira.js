// b12 a b14.3: "A cafeteira." O facho abre e vira a manha na cozinha; ela pousa, enche a jarra e solta vapor.
import { W, H, bake, TAU } from '../lib/gfx.js';
import { clamp, lerp, kick, drift, cubicOut, cubicIn, squash, bump, inOut, rnd } from '../lib/ease.js';
import { b } from '../timeline.js';
import { play } from '../lib/sprites.js';
import { TIMES } from '../poses.js';
import { soft, line, REG, BIG } from '../props/world.js';
import { drawLamp, lampState, mouth } from './luminaria.js';
const HIT = b(12), T0 = b(11.56), GY = 1500, CW = 800, EDGE = 1085; let bg;
export const cafeWas = { x: 650, y: GY - .44 * CW * 780 / 640, w: CW * 600 / 542 };
export function machine(g, t) {
  if (t < T0) return; const d = t - HIT; let y = GY, sq = 0, rot = 0; if (d < 0) { const p = clamp((t - T0) / (HIT - T0)); y = GY - 1750 * (1 - p ** 3); sq = .1; rot = -.16 * (1 - p); }
  else { sq = -kick(d, .26, 2.7, 9) + .02 * Math.sin(d * 24) * bump(t, HIT + .5, 1.1); y -= 46 * bump(t, HIT + .16, .24) * (d > .16 ? 1 : 0); }
  const near = clamp(1 - (GY - y) / 900); soft(g, 690, GY - 10, 380, 66, 'rgba(150,95,0,A)', .75 * near); play(g, 'h_cafe', TIMES.h_cafe, t - T0, 650, y, { w: CW, ...squash(clamp(sq, -.3, .2)), rot, ay: .44 });
}
export const counter = (g, y, k = 1) => { g.beginPath(); g.moveTo(-10, H + 20); g.lineTo(-10, y + 30 * k); g.quadraticCurveTo(540, y - 30 * k, W + 10, y + 30 * k); g.lineTo(W + 10, H + 20); g.closePath(); };
export function draw(g, t) {
  bg ??= bake(W, H, .5, c => { const l = c.createLinearGradient(0, 0, 0, EDGE); l.addColorStop(0, '#FFEFA8'); l.addColorStop(1, '#FFE27A'); c.fillStyle = l; c.fillRect(0, 0, W, H); });
  g.drawImage(bg, 0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.6)'; const s = 30 * (t - HIT); for (const [x, w] of [[560, 170], [770, 170]]) for (const y of [560, 800]) { g.beginPath(); g.moveTo(x + s, y); g.lineTo(x + w + s, y - 34); g.lineTo(x + w + s, y + 176); g.lineTo(x + s, y + 210); g.fill(); }
  const l = g.createLinearGradient(0, EDGE, 0, H); l.addColorStop(0, '#FFDD00'); l.addColorStop(.3, '#FFE600'); l.addColorStop(1, '#FBD500'); g.fillStyle = 'rgba(190,130,0,.22)'; counter(g, EDGE - 12); g.fill(); g.fillStyle = l; counter(g, EDGE); g.fill();
  const jolt = kick(t - HIT, 13, 5, 9); g.translate(0, jolt);
  for (let i = 0; i < 14; i++) { const d = t - HIT, p = d / (.24 + .2 * rnd(i, 3)); if (p <= 0 || p >= 1) continue; const s = i % 2 ? 1 : -1; g.fillStyle = '#FFF6CF'; g.beginPath(); g.arc(650 + s * (300 + 290 * cubicOut(p) * (.25 + .75 * rnd(i, 1))), GY - 6 - 110 * rnd(i, 2) * p, 58 * Math.sin(Math.PI * Math.min(1, .3 + .7 * p)) * (.35 + rnd(i, 4)), 0, TAU); g.fill(); }
  line(g, [['A', b(12), REG], ['cafeteira.', b(12.12), BIG]], 440, t, { size: 172, tout: b(14.12), color: '#2D3277' });
  if (t >= b(12.12)) { if (t < b(14.3)) { drawLamp(g, t); machine(g, t); } }
  // vapor
  for (let i = 0; i < 5; i++) {
    const s0 = b(12.6) + i * .26, p = (t - s0) / 1.2; if (p <= 0 || p >= 1) continue; const x0 = 650 + [-70, 60, -10, 95, -40][i], y0 = GY - 800 - 40 * p, h = 165 * cubicOut(clamp(p * 1.6)), w = 15 * Math.sin(Math.PI * p) + 2, L = [], R = [];
    for (let k = 0; k <= 20; k++) { const v = lerp(clamp(p * 1.7 - .7), 1, k / 20), x = x0 + 30 * v * Math.sin(v * 6.2 - t * 4.2 + i * 1.9) + 34 * v * p, q = w * Math.sin(Math.PI * (.06 + .94 * k / 20)) ** .7; L.push([x - q, y0 - v * h]); R.unshift([x + q, y0 - v * h]); }
    g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); [...L, ...R].forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
  }
}
export function open(g, next, t, p) { // o facho abre ate tomar a tela
  const s = lampState(t), { m, ang } = mouth(t, s), e = clamp((t - b(11.6)) / (b(12.04) - b(11.6))), q = e * e * (3 - 2 * e), half = lerp(.43, Math.PI, q ** 1.3), nx = -Math.sin(ang), ny = Math.cos(ang);
  const wedge = (hh, w) => { g.beginPath(); g.moveTo(m[0] + nx * w, m[1] + ny * w); const n = 24; for (let i = 0; i <= n; i++) { const a = ang + hh - 2 * hh * i / n; g.lineTo(m[0] + Math.cos(a) * 2600, m[1] + Math.sin(a) * 2600); } g.lineTo(m[0] - nx * w, m[1] - ny * w); g.closePath(); };
  if (e >= 1) g.drawImage(next, 0, 0); else { g.globalAlpha = clamp(e * 7); g.fillStyle = '#FFE24A'; wedge(Math.min(Math.PI, half + .12), 125 * s.k); g.fill(); g.save(); wedge(half, 118 * s.k); g.clip(); g.drawImage(next, 0, 0); g.restore(); g.globalAlpha = 1; }
  drawLamp(g, t, s); machine(g, t);
}
