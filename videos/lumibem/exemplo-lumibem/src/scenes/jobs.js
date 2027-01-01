// 3.4-8.9  light scene: camera pulls out of the field, badge spins, the pager pill becomes the job icon, whip, flip.
import { CUE } from '../timeline.js';
import { COLORS as C, COPY, LOGO, logoGeom, drawLogo } from '../brand.js';
import { backdrop } from '../props/backdrop.js';
import { drawBadge, drawTile, TILE, FIELD, CARD } from '../props/badge.js';
import { burst, ring } from '../props/fx.js';
import { word, words, layout, fillRR, mixHex, look, lookAt, projector, ghost, grad, rr } from '../lib/gfx.js';
import { swing, kick, prog, lerp, drift, spring, backOut, sineInOut, clamp, track, expoOut, expoInOut, inOut, cubicIn, cubicOut, bump } from '../lib/ease.js';
const Q = CUE.jobs, X = 542, Y = 254, PITCH = 1040;
export const cam = t => ({
  x: track(t, [[3.4, 0], [6.4, 0], [6.62, 30], [7.0, 0], [8.2, 0]]) + drift(t, 12, .2) * 4,
  y: track(t, [[3.42, 97], [4.05, 0], [5.4, 14], [5.98, -6], [6.4, 0], [8.2, 0], [8.86, -300, cubicIn]]),
  z: track(t, [[3.42, 1.5], [4.04, .985], [4.3, 1.0], [5.4, 1.03], [5.94, 1.06], [6.1, 1.02, cubicOut], [6.5, 1.0], [7.2, 1.03], [7.6, .985], [7.95, 1.035, cubicOut], [8.22, 1.0], [8.86, 1.5, cubicIn]]),
  r: track(t, [[3.42, -.03], [4.05, .006], [5.4, 0], [6.4, 0], [6.62, .022], [7.0, 0], [7.4, 0], [7.66, -.016], [8.0, 0], [8.3, 0], [8.86, .05, cubicIn]]),
});
const shift = t => track(t, [[Q.whip[0] - .2, 0], [Q.whip[0], -.035], [Q.whip[1] - .02, 1.02, inOut], [Q.whip[1] + .18, 1]]);
function pose(i, t) {                                                    // i = 0 first badge (name, then farmácia), 1 second (televendas, then administrativo)
  const p = shift(t), vel = (shift(t + .01) - shift(t - .01)) / .02, o = { x: X + (i - p) * PITCH, y: Y };
  if (i === 0) {
    o.y += kick(t - 4.0, 26, 1.9, 4.5) + kick(t - Q.land, 22, 2.4, 6);
    const sp = track(t, [[Q.spin[0], 0], [Q.spin[0] + .14, -.05, sineInOut], [Q.spin[1], 1.03, sineInOut], [Q.spin[1] + .22, 1]]);
    o.ry = .06 + sp * Math.PI * 2 + drift(t, 4, .3) * .04 + kick(t - Q.land, .3, 1.3, 3.2); o.rz = swing(t - 3.9, .045, .8, 1.5) + drift(t, 2, .3) * .01 + kick(t - Q.land, -.05, 1, 2.6);
  } else {
    const e = t - Q.whip[1] + .05, fl = track(t, [[Q.flip[0], 0], [Q.flip[0] + .14, -.06], [Q.flip[1], 1.03, sineInOut], [Q.flip[1] + .22, 1]]);
    o.ry = (e < 0 ? .5 : .5 * Math.exp(-4.6 * e) * Math.cos(6.4 * e)) + fl * Math.PI * 2 + drift(t, 6, .35) * .05; o.rz = (e < 0 ? -.03 : -kick(e, .11, .8, 2)) + kick(t - Q.flip[1], .045, 1, 2.4); o.y += kick(t - Q.flip[1] + .04, 14, 2, 5);
    o.flip = fl;
  }
  o.rz += clamp(vel * .008, 0, .06); o.strapRz = o.rz * .3 + clamp(vel * .006, 0, .05); return o;
}
export const lastBadge = t => ({ cam: cam(t), P: projector(pose(1, t)), rz: pose(1, t).rz });
export const fieldAt = t => { const c = cam(t), o = pose(0, t); return { p: lookAt(c, projector(o)(FIELD.u, FIELD.v)), s: c.z, rz: o.rz + c.r }; };
export const HEAD = { u: 0, v: CARD.top + 188, w: CARD.w, h: 376, logoV: CARD.top + 236 };
const PG = { y: 1676, x: 90, gap: 16, h: 24 };
export function draw(g, t) {
  const c = cam(t), p = shift(t), v = (shift(t + .012) - shift(t - .012)) * PITCH;
  backdrop(g, 'cream', t, c);
  g.save(); look(g, c);
  const leap = prog(t, Q.leap, Q.land - Q.leap), landed = t >= Q.land, shadow = { color: C.shadowOnCream, alpha: .3, dx: 104, dy: 152 };
  ghost(g, -v, 0, q => {
    if (p < .985) drawBadge(q, {
      ...pose(0, t), strap: 'green', shadow, card: { kind: 'name' }, card2: { kind: 'job', job: 0 }, mix: cubicOut(prog(t, Q.leap + .16, .24)),
      field: { chars: 13, active: 1, s: 1 - cubicIn(prog(t, Q.leap + .04, .2)) * .5, alpha: 1 - prog(t, Q.leap + .04, .2) },
      tile: { icon: 'bag', s: landed ? 1 + kick(t - Q.land, .2, 3, 7) : 0, sx: 1 + kick(t - Q.land, .22, 3.4, 8) },
    });
    if (p > .01) {
      const o = pose(1, t), late = o.flip > .5;
      drawBadge(q, {
        ...o, strap: 'green', shadow, card: { kind: 'job', job: late ? 2 : 1 },
        tile: { icon: late ? 'folder' : 'headset', s: 1 + (late ? kick(t - 8.0, .16, 2.6, 6) : bump(t, 7.0, .24) * .09 + bump(t, 7.25, .22) * .07), rot: late ? kick(t - 8.0, .16, 2.2, 5) : kick(t - 6.95, .14, 4, 5) },
      });
      if (!late) { const [x, y] = projector(o)(TILE.u, TILE.v - 10); for (const s of [6.96, 7.2]) for (const d of [-1, 1]) sound(q, t, s, x, y, d); }
    }
  });
  g.restore();
  // headline
  g.save(); look(g, c, .12);
  if (t < 5.5) {
    word(g, COPY.work[0], 88, 1412, t, Q.l1, { size: 138, color: C.ink, tout: Q.out });
    word(g, COPY.work[1], 88, 1560, t, Q.l2, { size: 138, color: C.accentText, tout: Q.out + .03, style: 'pop', under: { t: Q.under, color: C.pop } });
  }
  { const px = words(g, Q.l3, 88, 1412, t, { size: 138, color: C.ink }); word(g, 'na', px, 1412, t, 5.72, { size: 138, color: C.ink, tout: 6.58, durOut: .13 }); word(g, 'no', px, 1412, t, 6.68, { size: 138, color: C.ink }); }
  COPY.jobWords.forEach((s, i) => { const size = Math.min(150, 150 * 900 / layout(g, s, 150).w); word(g, s, 88, 1566, t, Q.word[i], { size, color: C.accentText, style: i ? 'pour' : 'pop', step: .014, tout: (Q.word[i + 1] ?? 1e9) - .13, durOut: .13 }); });
  g.restore();
  // pager: active pill stretches; the first one leaves to become the icon; at the end all fuse
  g.save(); look(g, c, .12);
  const act = t < Q.leap ? 0 : track(t, [[Q.land, 0], [Q.word[1] - .1, 0], [Q.word[1] + .14, 1, inOut], [Q.word[2] - .1, 1], [Q.word[2] + .14, 2, inOut]]), fuse = backOut(prog(t, Q.fuse, .34), 1.2);
  const wd = i => 70 + 80 * clamp(1 - Math.abs(act - i)); let x = PG.x; const tot = [0, 1, 2].reduce((s, i) => s + wd(i), 0) + PG.gap * 2;
  if (fuse > 0) { const w = lerp(tot * .8, 900, fuse), h = PG.h * (1 + bump(t, Q.fuse, .3) * .7); g.globalAlpha = 1; }
  for (let i = 0; i < 3; i++) {
    const a = backOut(prog(t, Q.pager + i * .1, .32), 2.4), w = wd(i) + fuse * 190, gone = i === 0 && t >= Q.leap && t < Q.land; if (a <= 0) continue;
    const h = PG.h * a * (1 + bump(t, Q.fuse, .3) * .6), on = clamp(1 - Math.abs(act - i)), back = i === 0 && landed ? cubicOut(prog(t, Q.land, .25)) : 1;
    if (!gone) fillRR(g, x, PG.y - h / 2, w * Math.min(1, a) * back + (fuse > 0 && i < 2 ? PG.gap * Math.min(1, fuse) + 14 : 0), h, h / 2, fuse > .01 ? mixHex('#DCCFB8', C.accentText, Math.max(on, clamp(fuse))) : mixHex('#DCCFB8', C.accentText, on)); x += w + PG.gap * (1 - Math.min(1, fuse));
  }
  g.restore();
  // the leap
  const cr = prog(t, Q.leap - .16, .16);
  if (t >= Q.leap && !landed) {
    const a = lookAt(c, [PG.x + 75, PG.y], .12), b = lookAt(c, projector(pose(0, t))(TILE.u, TILE.v)), at = q => { const e = q < .5 ? 2 * q * q * 1 : 1 - 2 * (1 - q) ** 2; const u = 1 - e; return [u * u * a[0] + 2 * u * e * 1230 + e * e * b[0], u * u * a[1] + 2 * u * e * 1600 + e * e * b[1]]; };
    for (let i = 3; i >= 0; i--) {                                       // trailing echoes, then the pill itself
      const q = clamp(leap - i * .06); if (i && q <= 0) continue; const [px, py] = at(q), k = cubicOut(clamp(q * 1.15)), w = lerp(150, TILE.w, k ** 2), h = lerp(PG.h * 1.3, TILE.w, k ** 1.5), m = clamp((q - .45) / .4);
      g.save(); g.translate(px, py); g.rotate(lerp(-1.1 * Math.sin(Math.PI * clamp(q * 1.2)), 0, q) + (1 - q) * 0); g.globalAlpha = i ? .16 : 1;
      if (!i) { g.save(); g.shadowColor = 'rgba(60,40,10,.35)'; g.shadowBlur = 40; g.shadowOffsetX = 26; g.shadowOffsetY = 40; fillRR(g, -w / 2, -h / 2, w, h, lerp(h / 2, 72, k ** 4), C.accentText); g.restore(); }
      fillRR(g, -w / 2, -h / 2, w, h, lerp(h / 2, 72, k ** 4), mixHex(C.accentText, C.pop, m));
      if (!i && m > .1) { g.globalAlpha = m; g.scale(w / TILE.w, h / TILE.w); drawTile(g, 'bag', 1); } g.restore();
    }
  }
  const [tx, ty] = lookAt(c, [X, Y + TILE.v]); burst(g, t, Q.land, tx, ty, { n: 10, seed: 9, power: 620, size: 26, life: .5, spread: 210, sy: 1, cols: [C.accent, C.main, C.popDark] });
  if (t > 7.9) burst(g, t, 8.0, tx, ty, { n: 8, seed: 12, power: 520, size: 22, life: .42, spread: 210, sy: 1, cols: [C.accent, C.main, C.popDark] });
}
function sound(g, t, t0, x, y, d) {
  const p = prog(t, t0, .45); if (p <= 0 || p >= 1) return; g.save(); g.globalAlpha = (1 - p) * .95; g.strokeStyle = C.accentText; g.lineWidth = 13 * (1 - p) + 3; g.lineCap = 'round';
  g.beginPath(); g.arc(x + d * 90, y, 90 + 100 * cubicOut(p), d > 0 ? -.55 : Math.PI - .55, d > 0 ? .55 : Math.PI + .55); g.stroke(); g.restore();
}
