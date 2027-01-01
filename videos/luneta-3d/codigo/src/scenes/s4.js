import { COLORS as C, WORD } from '../brand.js';
import { backdrop } from '../props/backdrop.js';
import { tile } from '../props/solid.js';
import { telescope, beam, LOGO } from '../props/telescope.js';
import { ring, burst, twinkle } from '../props/fx.js';
import { look, words, word, layout, softShadow } from '../lib/gfx.js';
import { spring, kick, drift, prog, lerp, bump, inOut, cubicOut, backOut } from '../lib/ease.js';
import { T } from '../timeline.js';
const cam = t => ({ x: drift(t, 2, .28) * 9, y: drift(t, 3, .25) * 9, z: 1.05 - .05 * cubicOut(prog(t, T.s4, .7)) + .045 * bump(t, T.snap, .35) + .06 * bump(t, T.tua + .04, .4) + .02 * prog(t, 8.2, .8), r: drift(t, 5, .3) * .006 });
const X = [180, 420, 660, 900], Y = 1185, K = ['pao', 'tesoura', 'pata'], SY = 490;
export function draw(g, t) {
  const c = cam(t); backdrop(g, 'sky', t, c); look(g, c);
  for (let i = 0; i < 7; i++) twinkle(g, t, T.s4 + .25 + i * .42, [120, 940, 250, 860, 90, 1000, 540][i], [260, 200, 760, 700, 560, 480, 130][i], [34, 46, 28, 36, 44, 30, 40][i], i % 2 ? C.sun : C.creamLight, .9);
  // as tres pecas chegam de fora e encaixam; a luneta da uma volta, mira a vaga e volta pra posicao do logo
  const j = prog(t, T.s4, T.snap - T.s4) ** 1.7, far = 1 - j, hit = t - T.snap, sy = SY + Math.sin(t * 3.2) * 8;
  const aim = spring(t - T.vira, 1.9, .72) - spring(t - T.volta, 1.7, .62), down = Math.atan2(Y - SY, X[3] - 540);
  const o = { x: 540, y: sy + kick(hit, 22, 2.4, 5), s: 2.75 * (1 + kick(hit, .08, 2.6, 5)), rx: .04 * Math.sin(t * 2.7), roll: lerp(LOGO.roll, down, aim) + kick(hit, .07, 1.8, 3.5) + kick(t - T.tua, -.05, 2, 4), ry: LOGO.ry + lerp(-.5, 0, j) - Math.PI * 2 * inOut(prog(t, T.snap + .1, .82)) + .10 * Math.sin((t - T.snap) * 2.4) };
  const lit = prog(t, T.luz - .06, .12) * (1 - prog(t, T.volta - .06, .22));
  const parts = [{ dx: -380 * far, dy: 1150 * far, ry: far * -2.2 }, { dx: -820 * far, dy: -120 * far, roll: far * 2 }, { dx: 520 * far, dy: -760 * far, ry: far * 2.4 }];
  if (j > .5) softShadow(g, { color: C.shadowOnSky, alpha: .5 * j ** 6, blur: 40, dx: 24, dy: 74 }, q => { const a = Math.cos(o.ry), ux = Math.cos(o.roll) * a * 300, uy = Math.sin(o.roll) * 300; q.lineCap = 'round'; q.lineWidth = 150; q.beginPath(); q.moveTo(540 - ux * .7, sy - uy * .7); q.lineTo(540 + ux * .75, sy + uy * .75); q.stroke(); });
  const L = telescope(g, o, { parts, lit }), pulse = 1 + .06 * Math.sin(t * 26);
  beam(g, L.lens, [X[3] + 18, Y + 60], 84, 170, lit * 1.25 * pulse);
  const gl = bump(t, T.snap + .02, .5) + bump(t, 8.42, .62); if (gl > .02 && L.face > 0) { twinkle(g, .3 * 1, 0, L.lens[0] - 40, L.lens[1] - 44, 120 * gl, '#FFF9EA', .75); }
  ring(g, t, T.snap, 540, SY, { r0: 200, r1: 620, color: C.pop, lw: 30 }); burst(g, t, T.snap, 540, SY, { n: 18, seed: 31, power: 1500, size: 40, spread: 190, sy: 1, cols: [C.accentLight, C.sun, C.pop, C.creamLight] });
  // letreiro do logo, letra a letra pela mascara
  const k = 800 / (WORD.x1 - WORD.x0), p = prog(t, T.word, .55);
  if (p > 0) { g.save(); g.beginPath(); g.rect(-300, 690, 1700, 330); g.clip(); g.fillStyle = C.cream; WORD.letters.forEach((l, i) => { const e = backOut(prog(t, T.word + i * .035, .32), 1.6); if (e <= 0) return; g.save(); g.translate(140, 985 + (1 - e) * 300); g.scale(k, k); g.translate(-WORD.x0, -WORD.base); g.fill(l, 'evenodd'); g.restore(); }); g.restore(); }
  // fila de negocios, com uma vaga
  const wave = i => -34 * bump(t, 8.2 + i * .07, .36);
  K.forEach((n, i) => { const d = t - T.tiles - i * .07; if (d <= 0) return; const e = spring(d, 2.1, .52); tile(g, { x: lerp(X[i] + 700, X[i], e), y: Y + Math.sin(t * 4 + i) * 7 + wave(i), s: .98, rx: -.2, ry: (1 - e) * 3 + .24 * Math.sin(t * 3 + i), rz: (1 - e) * .5 }, n); });
  const d4 = t - T.tiles - .24, fill = t - T.tua; if (d4 > 0) {
    const e = spring(d4, 2.1, .5), pu = 1 + .05 * Math.sin(t * 9); if (fill < .06) { g.save(); g.translate(X[3], Y); g.scale(e * pu, e * pu); g.strokeStyle = C.sun; g.lineWidth = 11; g.lineCap = 'round'; g.setLineDash([34, 27]); g.lineDashOffset = -t * 130; g.beginPath(); g.roundRect(-96, -96, 192, 192, 56); g.stroke(); g.restore(); }
    if (fill > 0) { const s = spring(fill, 2.4, .42); tile(g, { x: X[3], y: Y - 220 * (1 - Math.min(1, fill / .12)) + wave(3), s: 1.06 * s, rx: -.2, ry: (1 - Math.min(1, s)) * 3 + .24 * Math.sin(t * 3 + 3), rz: kick(fill, .2, 2, 4) }, 'tua', 1 + .12 * bump(t, 8.45, .3)); burst(g, t, T.tua + .08, X[3], Y, { n: 14, seed: 61, power: 1000, size: 34, spread: 100, sy: 1, cols: [C.sun, C.accentLight, C.creamLight] }); ring(g, t, T.tua + .06, X[3], Y, { r0: 100, r1: 330, color: C.sun, lw: 22 }); }
  }
  const S = 124, w = ['O', 'próximo', 'é'].reduce((a, s) => a + layout(g, s, S).w, 0) + 2 * S * .235; words(g, [['O', T.prox[0]], ['próximo', T.prox[1]], ['é', T.prox[2]]], 540 - w / 2, 1448, t, { size: S, color: C.cream });
  word(g, 'o seu!', 540 - layout(g, 'o seu!', 270, { italic: true }).w / 2, 1700, t, T.tua - .08, { size: 270, color: C.sun, italic: true, style: 'slam', under: { t: T.tua + .16, color: C.creamLight } });
}
