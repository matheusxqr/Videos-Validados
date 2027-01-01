// 0.0-3.9  badge falls on its lanyard, empty name field, whip push, name typed, the field lifts off.
import { CUE } from '../timeline.js';
import { COLORS as C, COPY } from '../brand.js';
import { backdrop } from '../props/backdrop.js';
import { drawBadge, FIELD } from '../props/badge.js';
import { burst } from '../props/fx.js';
import { word, words, caretOn, look, lookAt, projector, ghost } from '../lib/gfx.js';
import { spring, swing, kick, prog, lerp, drift, clamp, track, expoOut, inOut, cubicIn, cubicOut, bump } from '../lib/ease.js';
const Q = CUE.intro;
export const cam = t => ({
  x: track(t, [[0, -30], [.6, 0], [1.9, 14], [2.4, 0]]) + drift(t, 11, .2) * 4,
  y: track(t, [[0, -40], [.55, 0, cubicOut], [1.9, 0], [2.42, 108, expoOut], [3.4, 100], [3.9, 60, cubicIn]]),
  z: track(t, [[0, 1.12], [.55, 1.0, cubicOut], [1.8, 1.045], [1.96, 1.02], [2.42, 1.278, expoOut], [3.2, 1.32], [3.42, 1.29], [3.9, 1.55, cubicIn]]),
  r: track(t, [[0, .035], [.7, 0, cubicOut], [1.8, -.008], [1.98, .012], [2.25, -.028], [2.7, .006], [3.4, 0]]),
});
const fallAt = t => spring(t + .15, 1.55, .8);
function pose(t) {
  const push = expoOut(prog(t, Q.push, .5)), fall = fallAt(t), k = 1 - push * .55;
  return {
    x: 536 + (1 - fall) * 60 + drift(t, 3, .3) * 4, y: lerp(-900, 262, fall) + kick(t - .3, 16, 2.2, 5),
    rz: (swing(t, -.2, .98, 2.2, .15) + drift(t, 5, .35) * .012 + kick(t - 1.02, .035, 1.1, 2.4)) * k, ry: swing(t, -.46, .85, 1.9, .4) + kick(t - 1.0, .16, .8, 2) * k + drift(t, 7, .28) * .04 + kick(t - Q.push, .12, .9, 2.6),
    rx: kick(t, .12, 1.1, 2.2),
  };
}
/** Name field on screen: used by the opening into the next scene. */
export function fieldAt(t) { const c = cam(t), p = projector(pose(t))(FIELD.u, FIELD.v); return { p: lookAt(c, p), s: c.z, rz: pose(t).rz + c.r }; }
export function draw(g, t) {
  const c = cam(t), o = pose(t), push = prog(t, Q.push, .4), chars = t < Q.type[0] ? 0 : Math.min(COPY.typed.length, 1 + Math.floor(prog(t, ...[Q.type[0], Q.type[1] - Q.type[0]]) * (COPY.typed.length - 1)));
  const typing = chars > 0 && chars < COPY.typed.length, vy = (fallAt(t) - fallAt(t - .02)) / .02 * 1160 * .026;
  backdrop(g, 'main', t, c);
  g.save(); look(g, c);
  ghost(g, 0, t < .3 ? vy : 0, q => drawBadge(q, {
    ...o, strap: 'lime', card: { kind: 'name' }, shadow: { color: C.shadowOnMain, alpha: .5, dx: 104 + push * 10, dy: 150 + push * 20 },
    field: { chars, t, active: cubicOut(prog(t, Q.push, .2)), caret: t < Q.lift && (typing || caretOn(t - .02)), s: 1 + bump(t, Q.nome, .4) * .06 + bump(t, Q.push + .1, .3) * .05 + bump(t, Q.seu, .35) * .07 - bump(t, Q.lift, .2) * .03, alpha: t > Q.open ? 0 : 1 },
    ring: t < 2 ? prog(t, Q.nome, .6) : prog(t, Q.seu, .55), ringColor: t < 2 ? C.accent : C.pop, glint: prog(t, 2.4, .9) * 1.6,
  }));
  g.restore();
  g.save(); look(g, c, .12);
  if (t < 2.3) {
    words(g, Q.l1, 88, 1420, t, { size: 114, tout: Q.out });
    const x = words(g, Q.l2, 88, 1562, t, { size: 114, color: C.creamLight, tout: Q.out + .04 });
    word(g, 'nome.', x, 1562, t, Q.nome, { size: 114, color: C.pop, style: 'slam', tout: Q.out + .06, under: { t: Q.nome + .16, color: C.accent } });
  }
  words(g, Q.l3, 88, 1440, t, { size: 140 });
  const x = 88 + word(g, 'o', 88, 1652, t, Q.o, { size: 220, color: C.pop }) + 48;
  burst(g, t, Q.seu + .06, x + 250, 1580, { n: 12, seed: 4, power: 700, size: 28, life: .6, spread: 230, sy: .5 });
  word(g, 'seu.', x, 1652, t, Q.seu, { size: 220, color: C.pop, style: 'slam', under: { t: Q.seu + .14, color: C.accent } });
  g.restore();
}
