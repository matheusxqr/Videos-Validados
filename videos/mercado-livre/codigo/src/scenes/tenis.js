// b8 a b10: "O tenis." pisa, o amarelo se espalha debaixo da sola e a pista corre.
import { W, H, rr, bake, TAU } from '../lib/gfx.js';
import { clamp, lerp, prog, spring, kick, drift, cubicOut, cubicIn, bump, smooth, squash, rnd, track, quadOut } from '../lib/ease.js';
import { b } from '../timeline.js';
import { play } from '../lib/sprites.js';
import { TIMES } from '../poses.js';
import { soft, line, REG, BIG } from '../props/world.js';
const GY = 1420, HIT = [8, 8.75, 9.25].map(b), T0 = b(7.5), GO = b(9.55), HOR = 800;
/** Tenis (compartilhado com a cena anterior). */
export function shoe(g, t, extra = 1) {
  if (t < T0 || t > b(10.15)) return; let y = 0, x = 540, rot = 0, sq = 0;
  if (t < HIT[0]) { const p = (t - T0) / (HIT[0] - T0); y = -1900 * (1 - p ** 2.3); x = 540 - 160 * (1 - p); rot = -.5 * (1 - p); sq = .13 * p; }
  else {
    for (let i = 0; i < 3; i++) sq += -kick(t - HIT[i], i ? .2 : .34, 2.7, 8.5);
    const hop = (a, z, h) => { const p = clamp((t - a) / (z - a)); if (p > 0 && p < 1) { y -= h * 4 * p * (1 - p); rot += -.24 * Math.cos(Math.PI * p) * Math.sin(Math.PI * p) ** .5; } };
    hop(b(8.22), HIT[1], 170); hop(b(8.85), HIT[2], 130);
    x += 26 * Math.sin((t - HIT[0]) * 3.2) * clamp((t - HIT[0]) * 3);
    const q = clamp((t - GO) / (b(10.02) - GO)); if (q > 0) { x += -70 * Math.sin(Math.PI * clamp(q * 2.6)) * (q < .385 ? 1 : 0) + 1250 * q ** 2.3; y -= 300 * q ** 1.6; rot -= .3 * q; sq += .16 * q - .12 * bump(t, GO, .16); }
  }
  const { sx, sy } = squash(clamp(sq, -.3, .3)), h = clamp(1 + y / 700), w = 990; if (extra) soft(g, x + 22, GY - 4, 395 * (.55 + .45 * h), 46 * (.5 + .5 * h), t < HIT[0] ? 'rgba(12,50,130,A)' : 'rgba(140,80,0,A)', .62 * h);
  play(g, 'h_tenis', TIMES.h_tenis, t - T0, x, GY + y + 34, { w, sx, sy, rot, ay: .33 });
}
const adv = t => { const d = Math.max(0, t - b(8.1)); return 2300 * (d - .16 * (1 - Math.exp(-d / .16))) * 1.05; };
let sky;
export function draw(g, t) {
  sky ??= bake(W, HOR + 20, .5, c => { const l = c.createLinearGradient(0, 0, 0, HOR); l.addColorStop(0, '#FFE600'); l.addColorStop(1, '#FFF08A'); c.fillStyle = l; c.fillRect(0, 0, W, HOR + 20); });
  const shake = kick(t - HIT[0], 16, 5, 9) + kick(t - HIT[1], 7, 5, 9) + kick(t - HIT[2], 7, 5, 9), a = adv(t); g.translate(0, shake); g.drawImage(sky, 0, -20, W, HOR + 24);
  // sol e arquibancada ao longe
  g.fillStyle = '#FFFBE0'; g.beginPath(); g.arc(800 - a * .01, 660 + 10 * drift(t, 2, .2), 150, 0, TAU); g.fill();
  for (const [k, base, col, seed, n, wd] of [[.05, 120, '#FFD21F', 1, 9, 210], [.1, 62, '#F9BC0C', 2, 11, 170]]) { g.fillStyle = col; const per = n * wd; for (let i = 0; i < n; i++) { let x = ((i * wd - a * k) % per + per) % per - wd; const h = base * (.7 + 1.1 * rnd(i, seed)); rr(g, x, HOR - h, wd * .86, h + 40, 26); g.fill(); } }
  // pista
  const top = '#F4691F', y = z => HOR + 1180 * z; const l = g.createLinearGradient(0, HOR, 0, H); l.addColorStop(0, '#F98A2C'); l.addColorStop(.35, '#F26A20'); l.addColorStop(1, '#DB4F12'); g.fillStyle = l; g.fillRect(0, HOR, W, H - HOR + 40);
  const lanes = [.02, .085, .19, .345, .57, .9], th = z => 3 + 26 * z; g.fillStyle = '#FFF6E2'; for (const z of lanes) g.fillRect(-20, y(z), W + 40, th(z));
  for (let j = 0; j < lanes.length - 1; j++) { const z0 = lanes[j], z1 = lanes[j + 1], zm = (z0 + z1) / 2, sp = .12 + zm * 1.15, per = 760 * (.3 + zm * 1.25), len = per * .3; for (let i = -1; i < W / per + 2; i++) { const xx = i * per - ((a * sp + j * 211) % per), c = (x, z) => 540 + (x - 540) * (.3 + z * 1.25) / (.3 + zm * 1.25), ym = y(zm), h = 3 + 11 * zm; g.fillStyle = `rgba(255,226,170,${.28 + .3 * zm})`; g.beginPath(); rr(g, xx, ym - h / 2, len, h, h / 2); g.fill(); } }
  // poeira que a sola levanta
  for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const d = t - HIT[j], L = .42 + .25 * rnd(i, j, 1), p = d / L; if (p <= 0 || p >= 1) continue; const s = i % 2 ? 1 : -1, x = 540 + s * (200 + 330 * cubicOut(p) * (.5 + rnd(i, j, 2))) - 260 * p, r = (18 + 34 * rnd(i, j, 3)) * Math.sin(Math.PI * Math.min(1, .25 + p * .75)); g.fillStyle = '#FFE9C4'; g.beginPath(); g.arc(x, GY - 8 - 90 * p * rnd(i, j, 4), Math.max(0, r), 0, TAU); g.fill(); }
  line(g, [['O', b(8), REG], ['tênis.', b(8.04), { ...BIG, step: .014 }]], 440, t, { size: 200, tout: b(9.7), color: '#2D3277' });
  if (t >= b(8.5) && t < b(9.62)) shoe(g, t);
}
export function open(g, next, t, p) { // o chao amarelo/laranja nasce debaixo da sola
  const d = t - b(8), e = clamp(d / (b(8.5) - b(8))), q = 1 - (1 - e) ** 2.6, rx = 40 + 1750 * q, ry = 16 + (1850 * e ** 1.5 + 90 * q);
  g.fillStyle = '#FFF6E2'; g.beginPath(); g.ellipse(540, GY - 6, rx + 34, ry + 26, 0, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.ellipse(540, GY - 6, rx, ry, 0, 0, TAU); g.clip(); g.drawImage(next, 0, 0); g.restore(); shoe(g, t);
}
