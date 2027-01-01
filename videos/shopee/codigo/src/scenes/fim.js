import { W, H, TAU, grad, bake, layout, word } from '../lib/gfx.js';
import { clamp, prog, lerp, cubicIn, cubicOut, expoOut, inOut, sineInOut, spring, kick, drift, track, backOut, squash } from '../lib/ease.js';
import { sprite } from '../lib/sprites.js';
import { COLORS as C, LOGO, logoBag, S_PATH } from '../brand.js';
import { burst } from '../props/fx.js';
import { shade, balls, prod, glow, memo } from '../props/kit.js';
import { theBox, boxPose, BLOW, FL2 } from './mergulho.js';
import { BXW, BXH, BXD, boxP } from '../props/box.js';
export const FINAL = 20, BYY = 742, BWD = 536, HIT = i => 18 + i * .25;
const DEP = .5, MINI = ['headphones', 'sneaker', 'lipstick', 'handbag', 'watch', 'perfume', 'plant', 'lamp'], SZ = { headphones: 205, sneaker: 215, handbag: 200, lipstick: 210, perfume: 190, watch: 215, lamp: 220, plant: 190 };
// logo com o S vazado de verdade
const mark = () => memo('mark', () => bake(560, 620, 1.6, g => { logoBag(g, 280, 372, 530, { color: '#FFFDF9', s: null }); g.globalCompositeOperation = 'destination-out'; const q = 288 / 51.6; g.translate(280, 372); g.scale(q * 1.1, q); g.translate(-51, -68.4); g.lineWidth = 30 / q; g.lineCap = 'round'; g.stroke(new Path2D(S_PATH)); }));
function mini(i, t) {
  const hit = HIT(i), dep = hit - DEP, inn = cubicOut(prog(t, 17.42 + i * .03, .5)); if (inn <= 0 || t > hit + .1) return null;
  const a = -Math.PI / 2 + Math.PI * (Math.min(t, dep) - dep), far = (i > 0 && i < 5 ? -1 : 1) * 1000 * (1 - inn), x0 = 540 + Math.cos(a) * 432 + far, y0 = 742 + Math.sin(a) * 292, k0 = .92 + .14 * Math.sin(a);
  if (t < dep) return { x: x0, y: y0 + drift(t, i, .5) * 6, k: k0, z: Math.sin(a), rot: drift(t, i + 4, .35) * .12 };
  const p = prog(t, dep, DEP), y = p < .45 ? lerp(y0, 250, 1 - (1 - p / .45) ** 2) : lerp(250, 690, ((p - .45) / .55) ** 2); return { x: 540 + far, y, k: k0 * lerp(1, .62, p), z: -1, rot: (i % 2 ? 1 : -1) * p * .5 };
}
export function draw(g, t) {
  const f = t - FINAL, w = expoOut(prog(t, FINAL, .9));
  g.fillStyle = grad(g, 0, 0, 0, H, [[0, '#F4603C'], [.5, '#EE4D2D'], [1, '#D63A16']]); g.fillRect(0, 0, W, H); glow(g, 540, 700, 1050, '#FF9468', .55);
  const pk = Math.exp(-7 * (t % .5)) * (t < 20 ? .018 : .0) + (t > 20 ? .012 * Math.sin((t - 20) * 2.4) : 0), cols = ['rgba(255,170,130,.26)', 'rgba(255,176,138,.30)', 'rgba(255,186,150,.34)'];
  [760, 590, 420].forEach((r, i) => { const e = spring(t - 17.02 - i * .05, 1.5, .7) * (1 + pk * (i + 1)); g.fillStyle = cols[i]; g.beginPath(); g.arc(540 + drift(t, i, .12) * 6, BYY - 20, r * e, 0, TAU); g.fill(); });
  // ondas de cor do ultimo quique
  if (f > 0) [['#FF8558', 0], ['#D63A16', .07], ['#FF7A4B', .13]].forEach(([c, d]) => { const p = prog(t, FINAL + d, .75), r = 200 + 1500 * cubicOut(p), wd = 150 * (1 - p); if (p > 0 && wd > 2) { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); g.arc(540, BYY, r, 0, TAU); g.stroke(); } });
  balls(g, t, [[92, 320, 50, '#FF8A5C', .6], [985, 420, 40, '#FFD9BD', .7], [84, 1560, 46, '#FFD9BD', .8], [985, 1610, 62, '#FF7A4B', .8]]);
  // sacola
  const sp = prog(t, 17, .5), y = track(t, [[17, 1130], [17.34, 610, cubicOut], [17.5, BYY, sineInOut]]), k = track(t, [[17, .3], [17.36, 1.06, cubicOut], [17.5, 1, sineInOut]]) * BWD / 530;
  const i = Math.floor((t - 18) / .25 + 1e-6), hop = t >= 18 && t < 19.7 ? kick(t - HIT(Math.min(i, 7)), 15, 3.2, 13) : 0, fin = t < 20 ? track(t, [[19.7, 0], [19.87, -138, sineInOut], [20, 0, cubicIn]]) : 0, sink = track(t, [[19.48, 0], [19.7, 20, sineInOut], [19.8, 0, sineInOut]]);
  const ky = hop + fin + sink + (f > 0 ? kick(f, 26, 2.2, 7) + Math.sin(f * 2.4) * 5 * prog(t, 20.3, .5) : 0), by = y + ky, rot = track(t, [[19.72, 0], [19.86, -.05, sineInOut], [20, 0, cubicIn]]) + (t > 17.5 ? kick(t - 17.5, .035, 2, 6) : 0);
  const ms = t > 17.4 ? MINI.map((n, m) => [n, mini(m, t)]).filter(v => v[1]) : [], put = ([n, m]) => prod(g, n, 0, m.x, m.y, { px: SZ[n] * m.k, rot: m.rot });
  ms.filter(v => v[1].z <= 0).sort((a, b) => a[1].z - b[1].z).forEach(put);
  burst(g, t, FINAL, 540, BYY, { n: 34, seed: 140, power: 1750, life: 1.15, size: 40, cols: ['#FFD0AE', '#FF9A6E', '#C73413', '#FFE4CF'], sy: 1, spread: 230, arc: -Math.PI, grav: 420 });
  if (t < 18.02) name(g, t, f);
  if (t > 17.02) { if (t > 17.4) shade(g, 540, BYY + 250, 260 * (1 + fin / 400), 26, .32 * (1 + fin / 180)); g.save(); g.translate(540, by); g.rotate(rot); if (sp < 1) { const q = k / .8; if (t > 17.4) { g.globalAlpha = prog(t, 17.4, .08); g.fillStyle = '#E8441F'; g.fillRect(-140 * k, -165 * k, 280 * k, 330 * k); g.globalAlpha = 1; } sprite(g, 'spin', sp, 0, -73 * k, { w: 438 * q }); } else { g.scale(k, k); g.shadowColor = 'rgba(120,26,4,.28)'; g.shadowBlur = 36; g.shadowOffsetY = 18; { const z = 288 / 51.6; g.save(); g.shadowColor = 'transparent'; g.fillStyle = '#E8441F'; g.fillRect(-150, -170, 300, 340); g.restore(); } g.drawImage(mark(), -280, -372, 560, 620); } g.restore(); }
  ms.filter(v => v[1].z > 0).sort((a, b) => a[1].z - b[1].z).forEach(put);
  if (t >= 18.02) name(g, t, f);
  // frase, uma palavra por batida
  const S = 'Tudo o que você ama', o = { weight: 700, track: -2.4 }, L0 = layout(g, S, 100, { weight: 700, track: -2.5 }), sz = 100 * 900 / L0.w, tr = -sz * .025; let x = 540 - 450; const dy = f > 0 ? kick(f, 12, 2.2, 7) : 0;
  [['Tudo', 18.25], ['o que', 18.5], ['você', 18.75], ['ama', 19]].forEach(([s, ti]) => { const at = layout(g, S.slice(0, S.indexOf(s)), sz, { weight: 700, track: tr }).w, u = t - ti + .1; if (u <= 0) return; const p = backOut(prog(u, 0, .32), 1.4); word(g, s, 90 + at, 1480 + dy, t, ti - .1, { size: sz, weight: 700, track: tr, color: '#FFF1E2', step: .02, dur: .3 }); });
  for (let m = 0; m < 7; m++) burst(g, t, HIT(m), 540, 470, { n: 6, seed: 120 + m, power: 520, life: .42, size: 18, cols: ['#FFF6EC', '#FFD0AE', '#FF9A6E'], arc: -Math.PI, sy: .8, spread: 120, grav: 900 });
  balls(g, t, [[1055, 1800, 126, '#C73413', 1.5, 9], [15, 1770, 96, '#FF9A6E', 1.5, 8]]); if (t < 17.7) lid(g, t);
}
/** Nome da marca: cada letra sai de tras da sacola e assenta no lugar. */
function name(g, t, f) {
  if (t < 17.5) return; const s = 'Shopee', size = 262, L = layout(g, s, size, { face: LOGO, weight: 800, track: -size * .02 }), x0 = 540 - L.w / 2, y = 1296 + (f > 0 ? kick(f, 16, 2.2, 7) : 0);
  g.font = L.font; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#FFFDF9';
  if (t > 18.35) { g.letterSpacing = L.track + 'px'; g.fillText(s, x0, y); g.letterSpacing = '0px'; return; }
  L.ch.forEach((c, i) => { const p = prog(t, 17.52 + i * .05, .44); if (p <= 0) return; const e = backOut(cubicOut(p) * .5 + p * .5, 1.35), k = lerp(.3, 1, Math.min(1, cubicOut(p))), cw = size * .28; g.save(); g.translate(lerp(540, x0 + L.xs[i] + cw, e), lerp(860, y, e)); g.rotate((1 - e) * (i - 2.5) * -.16); g.scale(k, k); g.fillText(c, -cw, 0); g.restore(); });
}
/** A caixa aberta, caindo fora de quadro. */
export function lid(g, t) { const dy = cubicIn(prog(t, 17.14, .4)) * 1100; if (dy < 1090) theBox(g, t, null, dy, { lit: 1 }); }
/** O laranja de dentro da caixa cresce pela boca ate ser o fundo. */
export function open(g, back, t) {
  const e = t - BLOW, p = prog(t, BLOW, .32), q = boxPose(BLOW), P = boxP({ x: 540, y: FL2 - BXH / 2 * q.s - 60, s: q.s, rx: q.rx, ry: q.ry }), w = BXW / 2, h = -BXH / 2, d = BXD / 2, qd = [P(-w, h, -d), P(w, h, -d), P(w, h, d), P(-w, h, d)], c = P(0, h, 0);
  const shape = m => { const S = Math.exp(3.1 * m ** 1.25), up = m * -160; g.beginPath(); const v = qd.map(([x, y]) => [c[0] + (x - c[0]) * S, c[1] + up + (y - c[1]) * S * lerp(1, 1.9, m)]); for (let i = 0; i < 4; i++) { const a = v[i], b = v[(i + 1) % 4], z = v[(i + 3) % 4], r = .18; const s1 = [lerp(a[0], z[0], r), lerp(a[1], z[1], r)], s2 = [lerp(a[0], b[0], r), lerp(a[1], b[1], r)]; i ? g.lineTo(...s1) : g.moveTo(...s1); g.quadraticCurveTo(...a, ...s2); } g.closePath(); };
  [[.15, '#FFFDF9'], [.09, '#FFB48F'], [.045, '#FF7A4B']].forEach(([l, k]) => { shape(Math.min(1.3, p + l * Math.min(1, p * 7 + .15))); g.fillStyle = k; g.fill(); });
  g.save(); shape(p); g.clip(); g.drawImage(back, 0, 0); g.restore(); if (p >= 1) g.drawImage(back, 0, 0);
  // a caixa fica por cima da mancha, a sacola sobe de dentro dela
  lid(g, t); if (t > 17.02) sprite(g, 'spin', prog(t, 17, .5), 540, track(t, [[17, 1130], [17.34, 610, cubicOut], [17.5, BYY, sineInOut]]) - 73 * track(t, [[17, .3], [17.36, 1.06, cubicOut], [17.5, 1, sineInOut]]) * BWD / 530, { w: 438 / .8 * BWD / 530 * track(t, [[17, .3], [17.36, 1.06, cubicOut], [17.5, 1, sineInOut]]) });
  burst(g, t, BLOW, 540, 1000, { n: 30, seed: 95, power: 1900, life: .8, size: 40, cols: ['#FFFDF9', '#FFD0AE', '#FF9A6E'], spread: 300, sy: .7, grav: 900 });
}
