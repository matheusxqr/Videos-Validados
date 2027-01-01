// 22.0-29  logo assembles, flies into the badge header, name typed again, field becomes the URL pill, call to action.
import { CUE } from '../timeline.js';
import { COLORS as C, COPY, LOGO, logoGeom, sparkPath } from '../brand.js';
import { backdrop } from '../props/backdrop.js';
import { drawBadge, drawField, FIELD, CARD } from '../props/badge.js';
import { drawCapsule } from '../props/capsule3d.js';
import { drawIcon } from '../props/icons.js';
import { burst, ring, twinkle } from '../props/fx.js';
import { word, words, layout, text, rr, fillRR, caretOn, look, lookAt, projector, ghost, grad } from '../lib/gfx.js';
import { spring, swing, kick, prog, lerp, drift, backOut, cubicOut, cubicIn, inOut, track, clamp, bump, expoOut, sineInOut } from '../lib/ease.js';
import { buttonAt } from './site.js';
const Q = CUE.outro, S = .86, MERGE = 24.34, W0 = 2.2;
export const cam = t => ({
  x: drift(t, 15, .16) * 6,
  y: track(t, [[22, 0], [23.9, -14], [24.3, 0], [24.6, 0], [25.2, -26], [25.7, 0], [27, 0]]),
  z: track(t, [[22, 1.0], [22.88, 1.03], [23.0, .985, cubicOut], [23.9, 1.045], [24.4, 1.0], [25.2, 1.035], [25.7, 1], [26.3, .985], [26.5, 1.01, cubicOut], [29, 1.0]]),
  r: track(t, [[22, .03], [22.9, 0], [23.9, -.008], [24.2, .014], [24.7, 0], [25.7, -.008], [26.3, 0]]),
});
const fall = t => spring(t - Q.drop, 1.5, .78);
function pose(t) {
  const e = t - Q.drop - .1;
  return { x: 540 + drift(t, 3, .22) * 7, y: lerp(-1060, 142, fall(t)), s: S, rz: swing(e, -.15, .85, 2.1, .2) + drift(t, 5, .3) * .014 + kick(t - Q.seu, .04, 1, 2.2) + kick(t - 27.02, -.02, 1.2, 2.6), ry: Math.PI * (1 + track(t, [[Q.flip[0], 0], [Q.flip[0] + .1, -.05], [Q.flip[1], 1.04, sineInOut], [Q.flip[1] + .2, 1]])) + swing(e, -.34, .75, 1.8, .3) + drift(t, 7, .26) * .1 + kick(t - Q.l3[0][1], .3, .9, 2.2) + kick(t - 28, .16, .9, 2), rx: kick(e, .1, 1, 2) };
}
/** Free logo: capsule closes, wordmark pours out; then the capsule sits down as the symbol on the back of the falling badge. */
function logo(g, t, P, o) {
  const m = inOut(prog(t, Q.drop + .02, MERGE - Q.drop - .02)), q = logoGeom(g, 560), c = P(0, 494, -18), ww = q.wordW * W0, sq = -kick(t - Q.snap, .1, 3, 7), b = buttonAt(22.1).p, u = backOut(prog(t, Q.caps, .5), 1.1);
  const cx = lerp(lerp(b[0], 540, u), c[0], m), cy = lerp(lerp(b[1], 720, u), c[1], m), s1 = 430 * .232 / 122 * S, fade = 1 - prog(t, MERGE - .02, .1);
  const sn = prog(t, Q.caps, Q.snap - Q.caps), op = t < Q.snap ? 10 + Math.sin(Math.PI * clamp(sn)) * 150 * (1 - m) : kick(t - Q.snap, 18, 4, 8);
  g.globalAlpha = fade; drawCapsule(g, { x: cx, y: cy, s: lerp(lerp(.2, 1.12, u), s1, m), sq: sq * .5, open: Math.max(0, op) * (1 - m), rx: (.14 + .1 * Math.sin(t * 1.3)) * (1 - m), ry: (inOut(prog(t, Q.caps, .66)) + inOut(prog(t, 23.44, .5))) * Math.PI * 2 + (.32 - .2 * (t - 22.9)) * (1 - m), rz: o.rz * m, spin: [-1.2 * (1 - cubicOut(sn)), 1.2 * (1 - cubicOut(sn))], spark: t < Q.snap ? 0 : backOut(prog(t, Q.snap - .02, .3), 2.6) * lerp(1, .8, m), shadow: { alpha: .5 * (1 - m) * Math.min(1, u) } }); g.globalAlpha = 1;
  if (t < 23.6) { ring(g, t, Q.snap, 540, 720, { r0: 150, r1: 480, d: .5, lw: 30 }); burst(g, t, Q.snap, 540, 720, { n: 14, seed: 61, power: 1050, size: 32, life: .65, spread: 110 }); }
  const out = Q.drop - .02; g.save(); g.translate(540 - ww / 2, 1150); g.scale(W0, W0);
  const [pre, post] = ['Lum', 'bem'], f = { size: 100, weight: 800, italic: false, face: 'Baloo', track: -2.5, color: LOGO.onMain.word, style: 'pour', step: .04, dur: .34, tout: out }, all = pre + 'ı' + post, L = layout(g, all, 100, f);
  word(g, all, 0, 0, t, Q.word, f);
  const d = backOut(prog(t, Q.dot, .34), 2.6) * (1 - cubicIn(prog(t, out, .16)));
  if (d > 0) { g.beginPath(); sparkPath(g, L.xs[3] + (L.xs[4] - L.xs[3]) / 2, -62.5 - (1 - cubicOut(prog(t, Q.dot, .16))) * 60, 16.5 * d, .26); g.fillStyle = C.pop; g.fill(); }
  g.restore();
  g.save(); g.translate(540 + ww / 2 - 8, 980); g.scale(W0 * .9, W0 * .9); const KL = layout(g, COPY.kicker, 31, { weight: 800, track: 0 }); word(g, COPY.kicker, -KL.w, 0, t, Q.kicker, { size: 31, weight: 800, track: 0, color: C.pop, dur: .3, tout: out }); g.restore();
  const dx = 540 - ww / 2 + (L.xs[3] + L.xs[4]) / 2 * W0; ring(g, t, Q.dot + .08, dx, 1000, { r0: 30, r1: 150, d: .4, lw: 12 }); twinkle(g, t, 23.66, 800, 560, 60, '#fff'); twinkle(g, t, 23.76, 300, 880, 40, C.pop);
}
const PILL = { y: 1486, w: 904, h: 144 };
export function draw(g, t) {
  const c = cam(t); backdrop(g, 'main', t, c);
  g.save(); look(g, c);
  const o = pose(t), chars = t < Q.type[0] ? 0 : Math.min(13, 1 + Math.floor(prog(t, Q.type[0], Q.type[1] - Q.type[0]) * 12)), vy = (fall(t) - fall(t - .02)) / .02 * 1200 * .024, pp = prog(t, Q.pill[0], Q.pill[1] - Q.pill[0]);
  if (t > Q.drop) ghost(g, 0, t < 24.4 ? vy : 0, q => drawBadge(q, {
    ...o, strap: 'lime', card: { kind: 'name' }, backLight: true, backLogo: t >= MERGE - .02 ? undefined : false, shadow: { color: C.shadowOnMain, alpha: .5, dx: 96, dy: 134 },
    field: { chars, t, active: cubicOut(prog(t, Q.wake, .2)), caret: chars > 0 && chars < 13 || caretOn(t), s: 1 + bump(t, Q.wake, .35) * .07 + bump(t, Q.seu, .35) * .07 - bump(t, Q.pill[0] - .1, .2) * .05 },
    ring: t < 26 ? prog(t, Q.wake, .55) : prog(t, Q.seu + .04, .55), ringColor: t < 26 ? C.accent : C.pop, glint: prog(t, 25.3, 1) * 1.6 + prog(t, 27.9, 1) * 1.6,
  }));
  if (t < MERGE + .1) logo(g, t, projector(o), o);
  g.restore();
  g.save(); look(g, c, .12);
  // three-step roll: every new line pushes the previous one up, so each phrase stays long enough to read
  const A = 1172, B = 1340, r1 = inOut(prog(t, Q.roll[0], .26)), r2 = inOut(prog(t, Q.roll[1], .26));
  words(g, Q.l1.map(([s, tt], i) => [s, tt, i ? { style: 'pop', color: C.pop } : {}]), 88, A, t, { size: 104, tout: Q.roll[0] - .04, durOut: .16 });
  words(g, Q.l2, 88, lerp(B, A, r1), t, { size: 118, tout: Q.roll[1] - .04, durOut: .16 });
  words(g, Q.l3, 88, lerp(B, A - 10, r2), t, { size: 118 });
  const x = 88 + layout(g, 'o', 190).w + 42; burst(g, t, Q.seu + .08, x + 200, 1290, { n: 12, seed: 71, power: 700, size: 26, life: .6, spread: 300, sy: .3 });
  word(g, 'o', 88, B, t, Q.o, { size: 190, color: C.pop });
  word(g, 'seu.', x, B, t, Q.seu, { size: 190, color: C.pop, style: 'slam', under: { t: Q.under, color: C.accent } });
  g.restore();
  // a copy of the name field drops out of the badge and opens into the address pill
  if (pp > 0) {
    const a = lookAt(c, projector(o)(FIELD.u, FIELD.v)), e = inOut(pp), over = backOut(prog(t, Q.pill[0] + .2, .32), 1.5), w = lerp(FIELD.w * S, PILL.w, over), h = lerp(FIELD.h * S, PILL.h, over) * (1 - bump(t, Q.pill[1] - .04, .26) * .12), y = lerp(a[1], PILL.y, e) - Math.sin(Math.PI * e) * 0, k = 1 + bump(t, 28.5, .35) * .025;
    g.save(); g.translate(lerp(a[0], 540, e) + Math.sin(Math.PI * e) * 245, y); g.rotate(Math.sin(Math.PI * e) * .12 + o.rz * (1 - e)); g.scale(k, k);
    g.globalAlpha = .3 * e; fillRR(g, -w / 2 + 14, -h / 2 + 22, w, h, h / 2, C.shadowOnMain); g.globalAlpha = 1;
    rr(g, -w / 2, -h / 2, w, h, h / 2); g.fillStyle = C.creamLight; g.fill(); if (e < 1) { g.strokeStyle = C.accent; g.lineWidth = 6 * (1 - e) + .1; g.stroke(); }
    g.save(); g.clip(); if (pp < .5) { g.globalAlpha = 1 - pp * 2; g.scale(S, S); drawField(g, { chars: 13 }); g.scale(1 / S, 1 / S); g.globalAlpha = 1; }
    const UL = layout(g, COPY.url, 70, { weight: 700, italic: false, track: -1 }); word(g, COPY.url, -UL.w / 2, 23, t, Q.url, { size: 70, weight: 700, italic: false, track: -1, color: C.accentText, step: .011, dur: .3 });
    const sh = prog(t, 27.98, .6); if (sh > 0 && sh < 1) { g.translate(lerp(-560, 560, sh), 0); g.transform(1, 0, -.4, 1, 0, 0); g.fillStyle = grad(g, -90, 0, 90, 0, [[0, 'rgba(214,242,75,0)'], [.5, 'rgba(214,242,75,.38)'], [1, 'rgba(214,242,75,0)']]); g.fillRect(-90, -90, 180, 180); }
    g.restore(); g.restore();
    burst(g, t, Q.pill[1] - .02, 540, PILL.y, { n: 10, seed: 77, power: 700, size: 24, life: .55, spread: 400, sy: .2, arc: Math.PI });
  }
  const o2 = { size: 50, weight: 600, italic: false, color: C.creamLight, track: 0 }, tw = Q.cta.reduce((s, [w]) => s + layout(g, w, 50, o2).w, 0) + 23.5; Q.cta.reduce((x, [w, tt]) => x + word(g, w, x, 1632, t, tt, { ...o2, step: .01, dur: .28 }) + 11.75, 540 - tw / 2);
  chips(g, t); twinkle(g, t, Q.last, 930, 1390, 46, C.pop, .5); twinkle(g, t, Q.last + .12, 150, 1580, 30, '#fff', .38);
}
function chips(g, t) {                                                   // recap of the three jobs in the lower third
  const list = [['Farmácia', 'bag'], ['Televendas', 'headset'], ['Administrativo', 'folder']], o = { size: 34, weight: 700, italic: false, track: -.5 }, ws = list.map(([s]) => layout(g, s, 34, o).w + 94), gap = 16, tot = ws.reduce((a, b) => a + b) + gap * 2; let x = 540 - tot / 2;
  list.forEach(([s, ic], i) => {
    const p = prog(t, Q.chips[i], .34), k = backOut(p, 2.2), w = ws[i]; if (p > 0) {
      g.save(); g.translate(x + w / 2, 1744 + (1 - k) * 60); g.scale(k, k); g.globalAlpha = clamp(p * 5); fillRR(g, -w / 2, -38, w, 76, 38, 'rgba(255,255,255,.13)'); rr(g, -w / 2 + 1.5, -36.5, w - 3, 73, 36.5); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.stroke();
      g.fillStyle = C.pop; g.beginPath(); g.arc(-w / 2 + 38, 0, 29, 0, 7); g.fill(); drawIcon(g, ic, -w / 2 + 38, 0, 38); text(g, s, -w / 2 + 76, 12, { ...o, color: C.creamLight }); g.restore();
    } x += w + gap;
  });
}
