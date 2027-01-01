// The four scene changes. Each one is an object of the old scene that grows until it is the new scene.
import { COLORS as C, COPY } from '../brand.js';
import { portal, burst } from '../props/fx.js';
import { drawField, FIELD } from '../props/badge.js';
import { drawCapsule } from '../props/capsule3d.js';
import { PH } from '../props/phone.js';
import { lookAt } from '../lib/gfx.js';
import { lerp, prog, clamp, inOut, cubicIn, cubicOut, backOut, sineInOut, expoInOut } from '../lib/ease.js';
import * as intro from './intro.js';
import * as jobs from './jobs.js';
import { split } from './cities.js';
import { buttonAt } from './site.js';
import { CUE } from '../timeline.js';
const lead = p => inOut(clamp(p * 1.18)), lag = p => inOut(clamp((p - .08) / .92));          // one side runs ahead of the other: the shape flows
const grow = (a, w1 = 1500, h1 = 2300) => p => ({ cx: lerp(a.cx, 540, lead(p)), cy: lerp(a.cy, 960, lag(p)), w: lerp(a.w, w1, lead(p)), h: lerp(a.h, h1, lag(p) ** 1.25), r: lerp(a.r, 240, p), rot: a.rot * (1 - lead(p)) });
export const OPEN = {
  jobs(g, next, t, p) {                                                  // A: name field
    const f = intro.fieldAt(t), s = f.s, sh = grow({ cx: f.p[0], cy: f.p[1], w: FIELD.w * s, h: FIELD.h * s, r: FIELD.h * s / 2, rot: f.rz }), v = 1 - inOut(clamp((p - .42) / .3));
    portal(g, next, p, sh, { veil: { color: '#FFFFFF', a: v } });
    if (v > .01) { const q = sh(p), J = jobs.fieldAt(t), m = inOut(clamp(p / .5)), k = lerp(s, J.s, m); g.save(); g.globalAlpha = v; g.translate(lerp(q.cx, J.p[0], m), lerp(q.cy, J.p[1], m)); g.rotate(lerp(q.rot, J.rz, m)); g.scale(k, k); textOnly(g); g.restore(); }
    burst(g, t, CUE.intro.open + .17, 540, 960, { n: 16, seed: 41, power: 1300, size: 44, life: .55, spread: 520, sy: 1, cols: [C.accent, C.pop, C.main] });
  },
  cities(g, next, t, p) {                                                // B: green badge header
    const b = jobs.lastBadge(t), H = jobs.HEAD, q = lookAt(b.cam, b.P(H.u, H.v)), z = b.cam.z;
    portal(g, next, p, grow({ cx: q[0], cy: q[1], w: H.w * z, h: H.h * z, r: 54, rot: b.rz + b.cam.r }), { lead: .035 });
    burst(g, t, 8.56, 540, 760, { n: 14, seed: 43, power: 1500, size: 44, life: .6, spread: 420, sy: 1 });
  },
  site(g, next, t, p) {                                                  // C: coral half -> scene, lime half -> phone
    const s = split(t), e = prog(t, 17.06, .4), base = { ...s.c, x: s.x, y: s.y, s: s.s, spark: 0, shadow: { alpha: .4 * (1 - e) } }, d = s.open * .7;
    const fly = cubicIn(prog(t, 17.0, .22)), kick = cubicOut(prog(t, 17.0, .12)), hx = s.x + d + 38 * s.s, hy = s.y - d - 38 * s.s;
    if (e < .5) drawCapsule(g, { ...base, open: s.open, hide: [false, true] });
    if (e > 0) {
      const a = lead(e), b = lag(e), sh = q => { const A = lead(q), B = lag(q); return { cx: lerp(hx, 540, A), cy: lerp(hy, 960, B), w: lerp(232 * s.s * .9, 2500, B), h: lerp(330 * s.s * .9, 2700, A), r: lerp(116 * s.s, 900, q), rot: Math.PI / 4 }; };
      portal(g, next, e, sh, { rims: [C.pop, C.creamLight], lead: .05, veil: { color: C.accent, a: 1 - prog(e, .1, .3) } });
    }
    if (t < 17.24) {                                                     // lime half drops, turning upright
      const x = lerp(s.x - d, 545, fly), y = lerp(s.y + d, 1330, fly); drawCapsule(g, { x, y, s: s.s * lerp(1, 1.12, fly), rx: s.c.rx, ry: s.c.ry * (1 - fly), rz: -Math.PI / 4 * fly * 1 , open: 0, spark: 0, hide: [true, false], shadow: { alpha: .35 } });
    }
    burst(g, t, 17.04, s.x, s.y, { n: 16, seed: 47, power: 1300, size: 40, life: .6, spread: 190, sy: 1, cols: [C.pop, C.creamLight, C.accentLight] });
  },
  outro(g, next, t, p) {                                                 // D: pressed button
    const b = buttonAt(t), a = { cx: b.p[0], cy: b.p[1], w: (PH.w - PH.bez * 2 - 100) * b.s * .95, h: 92 * b.s, r: 48 * b.s, rot: b.rz };
    portal(g, next, p, grow(a), { lead: .035, veil: { color: '#B92F10', a: 1 - cubicOut(clamp(p / .3)) } });
    burst(g, t, 22.16, 540, b.p[1], { n: 16, seed: 53, power: 1500, size: 44, life: .6, spread: 260 });
  },
};
function textOnly(g) { g.font = '700 66px Rubik'; g.letterSpacing = '-1.5px'; g.textAlign = 'left'; g.fillStyle = C.ink; g.fillText(COPY.typed, -FIELD.w / 2 + 40, 24); g.letterSpacing = '0px'; }
