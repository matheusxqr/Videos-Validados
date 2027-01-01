import { COLORS as C } from '../brand.js';
import { backdrop } from '../props/backdrop.js';
import { phone } from '../props/phone.js';
import { store, tabbar } from '../props/store.js';
import { tile } from '../props/solid.js';
import { ring, burst } from '../props/fx.js';
import { look, lookAt, word, words, layout, softShadow } from '../lib/gfx.js';
import { spring, kick, drift, prog, lerp, bump, inOut, cubicOut, expoInOut, track } from '../lib/ease.js';
import { T } from '../timeline.js';
const K = ['pao', 'tesoura', 'pata'], N = ['padaria', 'salão', 'pet shop'], SW = [T.cat[1] - .1, T.cat[2] - .1];
export const cam = t => ({ x: drift(t, 1, .3) * 10, y: drift(t, 8, .25) * 8 + 90 * inOut(prog(t, 5.65, .4)), z: 1.05 - .05 * cubicOut(prog(t, T.s3, .5)) + .04 * (bump(t, T.cat[1], .35) + bump(t, T.cat[2], .35)) + .06 * inOut(prog(t, 5.65, .4)), r: drift(t, 6, .3) * .007 });
export const pose = t => ({ x: 540, y: lerp(1500, 1230, spring(t - T.s3, 1.9, .55)) + kick(t - T.tap, 18, 2.4, 6), s: .92, rx: .08 + kick(t - SW[0], -.1, 1.8, 4) + kick(t - SW[1], -.1, 1.8, 4) + kick(t - T.tap, .08, 2, 5), ry: -.3 + .6 * spring(t - SW[0], 1.7, .5) - .55 * spring(t - SW[1], 1.7, .5) + .25 * inOut(prog(t, 5.65, .3)), rz: .05 - .1 * spring(t - SW[0], 1.6, .5) + .08 * spring(t - SW[1], 1.6, .5) });
let P; export const plusAt = t => { const a = lookAt(cam(t), P(0, 1232 - 660)); return { x: a[0], y: a[1], r: 56 * .85 * .92 * cam(t).z }; };
const feed = t => inOut(prog(t, SW[0], .24)) + inOut(prog(t, SW[1], .24));
function screen(g, t) {
  const f = feed(t); for (let i = 0; i < 3; i++) { const y = (i - f) * 1186; if (Math.abs(y) >= 1186) continue; g.save(); g.translate(0, y); g.beginPath(); g.rect(0, 0, 640, 1190); g.clip(); store(g, K[i], t - [3.46, 4.38, 5.1][i], { prog: prog(t, T.cat[i] - .2, 1.3) }); g.restore(); }
  tabbar(g, bump(t, T.tap, .24));
}
const HOME = [[168, 940, -.16], [896, 1120, .15], [178, 1420, .12]];
export function draw(g, t) {
  const c = cam(t); backdrop(g, 'cream', t, c); look(g, c);
  P = phone(g, pose(t), s => screen(s, t), { color: C.shadowOnCream, alpha: .4, blur: 32, dx: 26, dy: 56 });
  const f = 'vídeo para', w = layout(g, f, 120).w; words(g, [['vídeo', 3.56], ['para', 3.62]], 540 - w / 2, 250, t, { size: 120, color: C.accentText });
  N.forEach((s, i) => { const size = Math.min(262, 262 * 900 / layout(g, s, 262).w), L = layout(g, s, size), x = 540 - L.w / 2; if (t > (T.cat[i + 1] ?? 9)) return; g.save(); if (i < 2 && t > T.cat[i + 1] - .17) { g.beginPath(); g.rect(-300, 292, 1700, 400); g.clip(); } word(g, s, x, 500, t, T.cat[i] - .04, { size, color: C.ink, style: ['slam', 'rise', 'pop'][i], step: .014, dur: .3, tout: i < 2 ? T.cat[i + 1] - .16 : 1e9, durOut: .14, under: { t: T.cat[i] + .16, color: [C.accent, C.olive, C.sky][i] } }); g.restore(); });
  K.forEach((k, i) => {
    const d = t - T.cat[i]; if (d <= 0) return; const e = spring(d, 1.9, .5), q = Math.min(1, d / .34), [x, y, r] = HOME[i], X = lerp(540, x, e), Y = lerp(1000, y, e) - Math.sin(Math.PI * q) * 160 + Math.sin(t * 5 + i * 2) * 10, s = lerp(.3, 1.02, e);
    const hop = i < 2 && d > .5 ? 0 : 0, o = { x: X, y: Y + hop, s, rx: -.2 + .1 * Math.sin(t * 4 + i), ry: (1 - cubicOut(Math.min(1, d / .6))) * -5.6 + .3 * Math.sin(t * 3.4 + i * 1.7), rz: r };
    if (d > .12) softShadow(g, { color: C.shadowOnCream, alpha: .35, blur: 20, dx: 16, dy: 40 }, z => { z.beginPath(); z.roundRect(X - 90 * s, Y - 90 * s, 180 * s, 180 * s, 50); z.fill(); });
    tile(g, o, k); burst(g, t, T.cat[i] + .16, x, y, { n: 10, seed: 20 + i, power: 760, size: 30, spread: 90, cols: [C.accent, C.pop, C.olive] });
  });
  const a = P(0, 572); ring(g, t, T.tap, a[0], a[1], { r0: 50, r1: 260, color: C.pop, lw: 22, d: .4 });
}
