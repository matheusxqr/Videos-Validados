import { COLORS as C, playPath } from '../brand.js';
import { backdrop } from '../props/backdrop.js';
import { phone } from '../props/phone.js';
import { store } from '../props/store.js';
import { letter3d } from '../props/solid.js';
import { telescope, beam } from '../props/telescope.js';
import { ring, burst, twinkle } from '../props/fx.js';
import { look, lookAt, words, layout, softShadow, fillRR } from '../lib/gfx.js';
import { spring, kick, drift, prog, lerp, backOut, bump, inOut, cubicOut } from '../lib/ease.js';
import { T } from '../timeline.js';
const cam = t => ({ x: drift(t, 7, .3) * 10, y: drift(t, 4, .25) * 10, z: 1.06 - .06 * cubicOut(prog(t, T.s2 - .02, .6)) + .05 * bump(t, T.video + .04, .35) + .08 * inOut(prog(t, T.s3 - .04, .4)), r: drift(t, 9, .3) * .007 });
const pose = t => ({ x: 540, y: 1090 + 60 * (1 - spring(t - T.s2, 1.8, .55)) + kick(t - T.video - .08, 26, 2, 5), s: lerp(.72, .9, spring(t - T.s2, 1.7, .55)), rx: .06 + kick(t - T.video - .06, .1, 2, 4), ry: -Math.PI * 2 * (1 - inOut(prog(t, T.s2, .86))) + .3 - .5 * inOut(prog(t, 2.31, .8)), rz: .06 - .08 * inOut(prog(t, 2.26, .9)) });
let P; const PY = -70, k0 = t => backOut(prog(t, T.play, .3), 2.4) * (1 + .09 * bump(t, T.s3 - .06, .25));
export const playAt = t => { const a = lookAt(cam(t), P(0, PY)); return { x: a[0], y: a[1], r: 92 * k0(t) * pose(t).s * cam(t).z }; };
function screen(g, t) {
  const s = inOut(prog(t, T.scan[0], T.scan[1] - T.scan[0])), y = 1320 * s; store(g, 'pao', t < T.scan[0] ? .1 : .1 + (t - T.scan[0]) * .9, { ui: 0 });
  if (s < 1) { g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, y, 640, 1320 - y); g.restore(); g.save(); g.beginPath(); g.rect(0, y, 640, 1320 - y); g.clip(); g.strokeStyle = '#fff'; g.lineWidth = 60; g.strokeRect(20, 20, 600, 1280); fillRR(g, 210, 1080, 220, 76, 38, C.ink); g.fillStyle = '#fff'; g.font = '700 42px Geist'; g.textAlign = 'center'; g.fillText('1 foto', 320, 1133); g.restore(); if (s > 0) { g.fillStyle = C.pop; g.fillRect(0, y - 14, 640, 28); g.globalAlpha = .25; g.fillRect(0, y - 90, 640, 76); g.globalAlpha = 1; } }
  const k = k0(t); if (t > T.play) { g.save(); g.translate(320, 660 + PY); g.scale(k, k); g.beginPath(); g.arc(0, 0, 92, 0, 7); g.fillStyle = C.cream; g.fill(); playPath(g, 6, 0, 46); g.fillStyle = C.accent; g.fill(); g.restore(); }
}
export function draw(g, t) {
  const c = cam(t); backdrop(g, 'main', t, c); look(g, c);
  P = phone(g, pose(t), s => screen(s, t), { color: C.shadowOnMain, alpha: .6, blur: 34, dx: 30, dy: 60 });
  twinkle(g, t, 2.2, 850, 640, 80, C.sun); twinkle(g, t, 2.66, 215, 900, 60, C.pop);
  const Z = 126, sp = Z * .235, W = ['É', 'o', 'seu'], IT = { italic: true }, o = { size: Z, color: C.creamLight }, w1 = W.reduce((a, s) => a + layout(g, s, Z).w + sp, 0) + layout(g, 'negócio', Z, IT).w;
  words(g, [['É', T.etua[0]], ['o', T.etua[1]], ['seu', T.etua[2]], ['negócio', T.loja, { style: 'pop', color: C.sun, ...IT }]], 540 - w1 / 2, 285, t, o);
  words(g, [['virando', T.virando, { style: 'pour' }]], 540 - layout(g, 'virando', Z).w / 2, 440, t, o);
  // a luneta desce ao lado do celular e o facho dela da cor pra foto
  const a = t - T.scan[0] + .3; if (a > 0 && t < T.video + .5) {
    const e = spring(a, 1.7, .62), s = inOut(prog(t, T.scan[0], T.scan[1] - T.scan[0])), q = inOut(prog(t, T.scan[1], .3)), hit = P(180, lerp(-560, 600, s)), tx = lerp(1330, 905, e) + 480 * q, ty = lerp(800, 1500, s) - 190 - 120 * q;
    const on = prog(t, T.scan[0] - .04, .1) * (1 - prog(t, T.scan[1], .12)), roll = Math.atan2(hit[1] - ty, hit[0] - 300 - tx);
    const pose3 = { x: tx, y: ty, s: 1.28, roll: Math.PI + .35 * Math.sin(roll) * -1, ry: .5 + (1 - e) * 1.6 + q * 1.2 };
    const L = telescope(g, pose3, { lit: on }); beam(g, L.lens, [hit[0] - 330, hit[1]], 34, 150, on * 1.25);
  }
  if (t > T.video - .1) {
    const size = 286, L = layout(g, 'VÍDEO', size, { track: -4 }), x = 540 - L.w / 2, y = 1500;
    softShadow(g, { color: C.shadowOnMain, alpha: .55 * prog(t, T.video, .15), blur: 26, dx: 0, dy: 60 }, q => { q.font = L.font; q.letterSpacing = '-4px'; q.textAlign = 'left'; q.textBaseline = 'alphabetic'; q.fillText('VÍDEO', x, y + size * .35); q.letterSpacing = '0px'; });
    for (let i = 0; i < 5; i++) { const d = t - T.video + .08 - i * .025; if (d <= 0) continue; const e = spring(d, 2.6, .5), z = Math.min(1, d / .12); g.save(); g.globalAlpha = z; letter3d(g, L, i, { x, y: y - 260 * (1 - Math.min(1, cubicOut(d / .16))), s: lerp(1.7, 1, Math.min(1.06, e)), size, rx: -.32 + .3 * (1 - e), ry: .28 * Math.sin(t * 5 - i * .5) + (1 - e) * 1.1, rz: (1 - e) * .3 }); g.restore(); }
    burst(g, t, T.video + .08, 540, 1500, { n: 18, seed: 11, power: 1500, size: 40, spread: 330, sy: .4, cols: [C.sun, C.accentLight, C.creamLight] });
  }
}
