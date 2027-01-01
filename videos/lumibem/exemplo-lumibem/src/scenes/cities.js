// 8.4-17.5  header logo becomes a 3D capsule, giant 6, valley map, city rows born from the pins, capsule splits.
import { CUE } from '../timeline.js';
import { COLORS as C, COPY, LOGO, logoGeom, drawLogo } from '../brand.js';
import { backdrop } from '../props/backdrop.js';
import { drawCapsule } from '../props/capsule3d.js';
import { drawMap, PINS } from '../props/map.js';
import { burst, ring } from '../props/fx.js';
import { word, words, layout, text, rr, fillRR, mixHex, look, lookAt } from '../lib/gfx.js';
import { prog, lerp, kick, drift, backOut, cubicOut, cubicIn, inOut, clamp, sineInOut, track, bump, expoOut, spring } from '../lib/ease.js';
import { pin } from '../props/icons.js';
import { lastBadge, HEAD } from './jobs.js';
const Q = CUE.cities, R = Q.rows, CK = .3;                                // CK: depth of the title layer
export const cam = t => {
  const row = R.reduce((s, r, i) => s + kick(t - r, (i & 1 ? -1 : 1) * .011, 1.3, 3.6), 0);
  return {
    x: track(t, [[8.4, 0], [10.5, 0], [10.9, -24], [11.4, -16], [11.75, 28], [12.3, 0]]) + drift(t, 13, .17) * 5,
    y: track(t, [[8.4, 0], [9.5, 0], [9.64, 26], [9.9, 0], [10.6, 0], [11.2, 40], [11.9, 40], [12.3, 0], [16.8, 0]]),
    z: track(t, [[8.4, 1.0], [9.45, 1.05], [9.66, .97, cubicOut], [10.0, 1.0], [10.5, .985], [11.6, 1.045], [12.3, .985], [12.9, 1], [16.7, 1.03], [16.95, .99], [17.5, 1.25, cubicIn]]),
    r: track(t, [[8.4, 0], [9.5, -.01], [9.7, .016, cubicOut], [10.1, 0], [10.9, .02], [11.7, -.016], [12.3, 0]]) + row,
  };
};
/** Capsule centre, size and turn. */
function caps(t) {
  const { cam: jc, P } = lastBadge(Math.min(t, 8.6)), q = logoGeom(document.getElementById('c').getContext('2d'), 560), a = lookAt(jc, P(q.sym.x, HEAD.logoV + q.sym.y)), s0 = q.sym.size * jc.z * .232 / 122;
  const p = inOut(prog(t, 8.42, .56)), h = inOut(prog(t, Q.header[0] - .04, .46));
  const x = lerp(lerp(a[0], 540, p), 884, h), y = lerp(lerp(a[1], 560, p) - Math.sin(Math.PI * p) * 60, 338, h) - Math.sin(Math.PI * h) * 90 + drift(t, 8, .22) * 8;
  const crouch = bump(t, 9.36, .24), hop = Math.sin(Math.PI * prog(t, Q.six - .06, .42)) * 120;
  const nod = Q.nod.reduce((s, b) => s + Math.sin(Math.PI * prog(t, b - .06, .3)), 0), tilt = Q.nod.reduce((s, b, i) => s + kick(t - b, (i & 1 ? -1 : 1) * .3, 1.6, 4), 0);
  const turn = inOut(prog(t, 8.45, .6)) + inOut(prog(t, Q.six - .08, .5)) + inOut(prog(t, Q.header[0], .5)) + inOut(prog(t, 13.96, .56)) + inOut(prog(t, 15.96, .56));
  return { x, y: y + crouch * 34 - hop - nod * 46, s: lerp(lerp(s0, 1.32, backOut(p, 1.1)), .56, h) * (1 + kick(t - Q.snap, .1, 3, 7)), sq: crouch * .16 - hop / 120 * .05, p, h, ry: turn * Math.PI * 2 + (t < 8.4 ? 0 : (lerp(-.3, .42, sineInOut(prog(t, 9, 8))) + drift(t, 21, .14) * .1) * p), rx: (.12 + .16 * Math.sin((t - 9) * .8)) * p, rz: drift(t, 3, .12) * .05 * p + tilt };
}
/** Both halves at the split, for the opening of the next scene. */
export function split(t) {
  const c = caps(t), e = prog(t, Q.split, .16), s = c.s * lookScale(t), [x, y] = lookAt(cam(t), [c.x, c.y], CK), g = 60 * cubicOut(e) * c.s * 1.6;
  return { x, y, s, open: g, c };
}
const lookScale = t => 1 + (cam(t).z - 1) * CK;
export function draw(g, t) {
  const c = cam(t), o = caps(t), T = inOut(prog(t, Q.table[0], Q.table[1] - Q.table[0]));
  backdrop(g, 'main', t, c);
  g.save(); look(g, c);
  // wordmark of the badge header stays behind for a moment, so the logo seems to let the capsule go
  if (t < 8.64) { const L = lastBadge(Math.min(t, 8.6)), [lx, ly] = lookAt(L.cam, L.P(0, HEAD.logoV)), a = prog(t, 8.42, .2); g.save(); g.globalAlpha = 1 - a; g.translate(lx, ly); g.rotate(L.rz + L.cam.r); drawLogo(g, a * 60, 0, 560 * L.cam.z, LOGO.onMain, { sym: false }); g.restore(); }
  // map
  if (t > Q.map) {
    const m = { x: 540, y: lerp(1160, 1605, T) + bump(t, Q.table[1] - .05, .3) * 14, sy: lerp(1.5, 1, T), s: lerp(.98, .9, T) * (1 + kick(t - Q.reg[1], .02, 2, 5)), rx: lerp(.16, .82, T) + kick(t - Q.table[1] + .04, -.08, 1.6, 4), rz: drift(t, 17, .12) * .02 + lerp(.0, -.03, T) };
    let route = 0; for (let i = 0; i < 5; i++) route += inOut(prog(t, R[i] + .3, R[i + 1] - R[i] - .42)); const lit = R.filter(r => t >= r - .3).length - 1;
    const P = drawMap(g, { ...m, t, reg: Q.reg.map(r => prog(t, r, .5)), river: cubicOut(prog(t, 10.3, 1.4)), pins: Q.pins, route, lit, litT: (R[lit] ?? 0) - .3, labels: Q.reg.map(r => prog(t, r + .14, .36)), label: lerp(1.1, .84, T), pin: lerp(1.35, 1, T) });
    // seeds: dots that open into the map
    for (let i = 0; i < 6; i++) { const p = prog(t, Q.map + i * .05, .3), q = P(...PINS[i]); const off = prog(t, Q.pins[i], .15); if (p > 0 && off < 1) { g.fillStyle = C.pop; g.globalAlpha = .9 * (1 - off); g.beginPath(); g.arc(q[0], q[1] - (1 - cubicOut(p)) * 60, 13 * backOut(p, 3), 0, 7); g.fill(); g.globalAlpha = 1; } }
    for (let i = 0; i < 6; i++) {                                        // empty slots wait for the cities
      const p = backOut(prog(t, 11.92 + i * .05, .34), 1.4) * (1 - prog(t, R[i], .12)); if (p <= 0) continue; g.save(); g.globalAlpha = .2 * clamp(p); rr(g, 92, 558 + i * 122, Math.max(102, 846 * p), 102, 51); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill(); g.strokeStyle = '#D9FFEE'; g.lineWidth = 4; g.stroke(); g.restore();
    }
    COPY.cities.forEach((r, i) => row(g, r, i, t, P(...PINS[i])));
  }
  g.restore(); g.save(); look(g, c, CK);
  if (t < Q.split) {
    const sn = prog(t, 8.5, Q.snap - 8.5), op = t < Q.snap ? Math.sin(Math.PI * clamp(sn) ** 1.6) * 130 : kick(t - Q.snap, 16, 4, 8), pre = bump(t, Q.split - .22, .24);
    drawCapsule(g, { ...o, sq: o.sq + pre * .1, open: Math.max(0, op), spin: [Math.sin(Math.PI * sn) * -.9, Math.sin(Math.PI * sn) * .9], spark: t < Q.snap ? 0 : backOut(prog(t, Q.snap - .02, .3), 2.6), sparkRz: (1 - cubicOut(prog(t, Q.snap, .4))) * 2.4, shadow: { alpha: .5 * o.p } });
    ring(g, t, Q.snap, o.x, o.y, { r0: 250, r1: 430, d: .5, lw: 26 }); burst(g, t, Q.snap, o.x, o.y, { n: 12, seed: 31, power: 1000, size: 28, life: .6, spread: 230, sy: 1 });
  }
  burst(g, t, Q.six + .08, 540, 1420, { n: 16, seed: 21, power: 1250, size: 40, life: .7, spread: 330, sy: 1, cols: [C.accent, C.creamLight, C.mainLight] });
  // title block: centred giant 6 -> "6 cidades" -> header
  const h = o.h, k = lerp(1, .64, h);
  g.save(); g.translate(88, lerp(1010, 300, h)); g.scale(k, k);
  words(g, Q.l1, 0, 0, t, { size: 138 });
  if (t >= Q.six) {
    const big = track(t, [[Q.six, 3.6], [Q.six + .14, 2.42, cubicOut], [Q.six + .22, 2.5], [Q.cid, 2.44], [Q.cid + .24, 1, inOut]]), f = clamp((2.44 - big) / 1.44), sz = 300, w = layout(g, '6', sz).w, bx = lerp(450 - w / 2, 0, f), by = lerp(690, 232, f);
    ring(g, t, Q.six + .06, 450, 420, { r0: 200, r1: 640, d: .5, lw: 60 });
    word(g, 'cidades', w + 26, 232, t, Q.cid + .04, { size: 176, style: 'pour', step: .016, dur: .26, under: { t: 10.5, color: C.accent } });
    g.save(); g.translate(bx + w / 2, by - 105); g.rotate((big - 2.44) * -.12 * (big > 2.44 ? 1 : 0) + bump(t, Q.cid, .3) * -.1); g.scale(big * (1 + kick(t - 10.02, .1, 3, 7)), big); g.globalAlpha = prog(t, Q.six, .05); text(g, '6', -w / 2, 105, { size: sz, color: C.pop, track: 0 }); g.restore();
  }
  g.restore();
  g.restore();
}
function row(g, [city, uf], i, t, from) {
  const t0 = R[i]; if (t < t0 - .3) return; const y = 556 + i * 122, h = 106;
  const next = R[i + 1] ?? 1e9, act = 1 - cubicOut(prog(t, next, .24)), rip = bump(t, Q.ripple + i * .025, .24) + Q.nod.reduce((s, b) => s + (t0 < b ? bump(t, b + .1 + i * .05, .26) * .7 : 0), 0);
  if (t < t0) {                                                          // the pill flies from its pin to its place
    for (let j = 3; j >= 0; j--) { const p = inOut(prog(t, t0 - .3 + j * .02, .3)), q = clamp(p); if (q <= 0) continue; const x = lerp(from[0], 143, q) + Math.sin(Math.PI * q) * (from[0] < 400 ? 130 : 60), Y = lerp(from[1] - 60, y + h / 2, q), r = lerp(16, 53, q); g.globalAlpha = j ? .18 : 1; const st = Math.sin(Math.PI * q) * 60; fillRR(g, x - r, Y - r - st / 2, 2 * r, 2 * r + st, r, C.accent); g.globalAlpha = 1; } return;
  }
  const p = backOut(prog(t, t0, .36), 1.15), w = Math.max(106, (690 + 34 * act) * p), k = 1 + act * bump(t, t0 + .1, .3) * .03, q = backOut(prog(t, t0 + .2, .34), 2.2);
  g.save(); g.translate(90 + rip * 26 + act * 0, y + h / 2); g.scale(k, k); g.translate(0, -h / 2);
  if (act > .02) { g.globalAlpha = act * .32; fillRR(g, 10, 16, w, h, 53, C.shadowOnMain); g.globalAlpha = 1; }
  g.save(); rr(g, 0, 0, w, h, 53); g.fillStyle = mixHex(C.creamLight, C.accentText, act); g.fill(); g.clip();
  g.beginPath(); g.arc(53, 53, 42, 0, 7); g.fillStyle = mixHex('#DDF0E4', '#FFFFFF', act); g.fill(); pin(g, 53, 54, 26 * (1 + bump(t, t0 + .02, .3) * .25), mixHex(C.main, C.accentText, act), '#fff');
  words(g, [[city, t0 - .01]], 116, 72, t, { size: 57, weight: 800, color: mixHex(C.ink, '#FFFFFF', act), track: -1, step: .006, dur: .22 }); g.restore();
  if (q > 0) { g.save(); g.translate(690 + 34 * act + 14 + 71, 53); g.scale(1, Math.max(.02, q)); fillRR(g, -71, -53, 142, 106, 53, C.pop); text(g, uf, -2, 19, { size: 54, weight: 900, color: C.ink, align: 'center', track: -1 }); g.restore(); }
  g.restore();
}
