// 17.0-22.5  phone grown from the lime half: URL typed, loader opens into the page, card lifts out, button tapped.
import { CUE } from '../timeline.js';
import { COLORS as C, COPY } from '../brand.js';
import { backdrop } from '../props/backdrop.js';
import { drawPhone, drawPageCard, ctaAt, pulse, PAGE, PH } from '../props/phone.js';
import { burst } from '../props/fx.js';
import { word, words, caretOn, look, lookAt, projector, softShadow, rr, TAU } from '../lib/gfx.js';
import { prog, lerp, clamp, cubicOut, cubicIn, inOut, sineInOut, drift, kick, backOut, track, bump, expoOut } from '../lib/ease.js';
const Q = CUE.site, S1 = 640, S2 = 1262;
export const cam = t => ({
  x: track(t, [[17, 0], [17.9, 0], [18.3, -40], [18.9, 30], [19.4, 0]]) + drift(t, 14, .2) * 4,
  y: track(t, [[17, 60], [17.6, 0, cubicOut], [17.86, 0], [18.25, -60], [18.9, -30], [19.4, 0], [21.5, 0], [21.94, 14], [22.5, 60]]),
  z: track(t, [[17, 1.12], [17.6, 1, cubicOut], [17.86, 1.0], [18.25, 1.1], [18.72, 1.12], [19.1, .985], [19.4, 1], [20.38, 1.02], [20.9, 1.05], [21.2, .99], [21.94, 1.05], [22.02, 1.03], [22.5, 1.3, cubicIn]]),
  r: track(t, [[17, .03], [17.6, 0], [18.25, .014], [19.1, -.01], [19.5, 0], [20.4, .008], [21.2, -.01], [21.9, 0]]),
});
const scroll = t => track(t, [[Q.scroll1[0], 0], [Q.scroll1[0] + .08, -0], [Q.scroll1[1] - .1, S1 + 26, inOut], [Q.scroll1[1] + .12, S1], [Q.scroll2[0], S1], [Q.scroll2[1] - .06, S2 + 34, inOut], [Q.scroll2[1] + .14, S2]]);
function pose(t) {
  const up = backOut(prog(t, Q.rise, Q.land - Q.rise), .9), k = kick(t - Q.tap, 1, 2.2, 6), turn = track(t, [[17.1, .5], [18.2, .2], [19.2, .3], [20.1, -.16], [20.7, -.2], [21.4, .1], [21.9, .04]]);
  return { x: 545, y: lerp(1240, 552, up) + kick(t - Q.land, 14, 2, 5) + drift(t, 2, .2) * 6 + k * 6, s: lerp(.2, 1, up) * (1 - k * .008), ry: turn + drift(t, 9, .3) * .02, rz: turn * .11 + kick(t - Q.scroll2[0], .012, 1.2, 3), rx: -.02 + kick(t - Q.scroll1[0], .04, .9, 2.4) + kick(t - Q.scroll2[0], .05, .9, 2.4) };
}
/** Call to action button on screen (for the opening of the outro). */
export function buttonAt(t) { const c = cam(t), o = pose(t), P = projector({ f: 3600, ...o }); return { p: lookAt(c, P(0, ctaAt(S2)[1])), s: c.z * o.s, rz: o.rz + c.r }; }
export function draw(g, t) {
  const c = cam(t); backdrop(g, 'accent', t, c);
  g.save(); look(g, c);
  const o = pose(t), sc = scroll(t), chars = Math.round(COPY.url.length * prog(t, Q.type[0], Q.type[1] - Q.type[0])), pg = track(t, [[Q.page[0], 0], [Q.page[1], 1, cubicIn]]);
  const press = t < Q.tap ? cubicOut(prog(t, Q.tap - .09, .09)) : 1 - .55 * cubicOut(prog(t, Q.tap + .1, .2)), flood = 1 - cubicOut(prog(t, Q.land - .12, .3)), spin = inOut(prog(t, Q.go, .5)) * Math.PI * 2;
  let P;
  if (flood > .995) {                                                    // still a lime pill standing up
    P = projector({ f: 3600, ...o }); const m = prog(t, Q.rise, Q.land - Q.rise), w = PH.w, h = PH.h, r = lerp(400, PH.r, inOut(clamp(m * 1.5)));
    const sh = q => { const a = P(0, 0), s = o.s; q.save(); q.translate(a[0], a[1]); q.rotate(o.rz); q.scale(s * Math.cos(o.ry), s); q.beginPath(); q.roundRect(-w / 2, 0, w, h, r); q.fill(); q.restore(); };
    softShadow(g, { color: C.shadowOnAccent, alpha: .55, blur: 30, dx: 74 * o.s, dy: 46 * o.s }, sh);
    const lg = g.createLinearGradient(-400, 0, 400, 0); [[0, '#B9DC33'], [.25, '#EDFF9A'], [.45, C.pop], [1, '#94B51E']].forEach(q => lg.addColorStop(...q)); g.fillStyle = lg; sh(g);
  } else P = drawPhone(g, o, {
    scroll: Math.max(0, sc), vs: (scroll(t + .012) - scroll(t - .012)) * .62, chars, caret: t < Q.go && (chars > 0 && chars < COPY.url.length || caretOn(t)), page: pg, spin, sym: backOut(prog(t, Q.land - .05, .35), 2) * (1 + bump(t, Q.go, .3) * .2 - bump(t, Q.page[0] - .14, .2) * .25),
    load: t > Q.go ? cubicOut(prog(t, Q.go, .5)) : 0, press: t > Q.tap - .09 ? press : 0, pulse: pulse(t - 17.4), flood, cta: bump(t, 21.5, .34) * 1.4,
  }, { color: C.shadowOnAccent, alpha: .55, blur: 30, dx: 74, dy: 46 });
  // one card leaves the list
  const li = track(t, [[Q.lift, 0], [Q.lift + .24, 1.06, cubicOut], [Q.lift + .36, 1], [Q.drop - .06, 1], [Q.drop + .16, 0]]);
  if (li > .002) {
    const cd = PAGE.card, i = 2, [x, y] = P(0, PH.bez + PH.bar + cd.y + i * cd.pitch + cd.h / 2 - sc), k = o.s * (1 + .23 * li), Y = y - 60 * li, w = cd.w, h = cd.h;
    const place = q => { q.translate(x, Y); q.rotate(o.rz - .035 * li + kick(t - Q.lift, .03, 2, 4)); q.scale(k, k); };
    softShadow(g, { color: C.shadowOnMain, alpha: .5 * clamp(li), blur: 26, dx: 26 * li, dy: 60 * li }, q => { q.save(); place(q); q.beginPath(); q.roundRect(-w / 2, -h / 2, w, h, 34); q.fill(); q.restore(); });
    g.save(); place(g); rr(g, -w / 2 - 9 * li, -h / 2 - 9 * li, w + 18 * li, h + 18 * li, 40); g.fillStyle = C.pop; g.fill(); drawPageCard(g, i); g.restore();
    burst(g, t, Q.lift + .04, x, Y, { n: 12, seed: 51, power: 800, size: 26, life: .6, spread: 330, cols: [C.pop, C.creamLight, C.main] });
  }
  if (t > Q.dot) {
    const [bx, by] = ctaAt(S2), [ex, ey] = P(bx, by), m = cubicOut(prog(t, Q.dot, Q.tap - Q.dot - .08)), a = prog(t, Q.dot, .1), x = lerp(ex + 330, ex, m), y = lerp(ey + 420, ey, m) - Math.sin(Math.PI * m) * 60, r = 48 * (1 + .5 * (1 - m)) * (1 - .28 * (t > Q.tap - .09 ? press : 0));
    for (let i = 0; i < 2; i++) { const p = prog(t, Q.tap + i * .09, .5); if (p <= 0 || p >= 1) continue; g.globalAlpha = 1 - p; g.strokeStyle = C.pop; g.lineWidth = 14 * (1 - p) + 3; g.beginPath(); g.arc(ex, ey, 46 + 190 * cubicOut(p), 0, TAU); g.stroke(); }
    g.globalAlpha = a; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = 'rgba(6,41,31,.45)'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 7; g.stroke(); g.globalAlpha = 1;
  }
  g.restore();
  g.save(); look(g, { ...c, y: 0 }, .1);
  words(g, Q.l1, 88, 320, t, { size: 116, color: C.ink, tout: Q.out1 });
  Q.l2.reduce((x, [s, tt], i) => x + word(g, s, x, 446, t, tt, { size: 85, color: C.creamLight, tout: Q.out1 + .03, style: i === 3 ? 'pop' : 'rise', under: i === 3 ? { t: 19.2, color: C.ink } : null }) + 21, 88);
  word(g, 'Entre,', 88, 306, t, Q.entre, { size: 128, color: C.ink, style: 'pour', tout: Q.out2 });
  words(g, Q.escolha, 88, 446, t, { size: 128, color: C.creamLight, tout: Q.out2 + .03 });
  words(g, Q.cadastre, 88, 306, t, { size: 122, color: C.ink });
  word(g, 'currículo.', 88, 446, t, Q.curriculo, { size: 140, color: C.creamLight, style: 'slam', under: { t: Q.curriculo + .14, color: C.ink } });
  g.restore();
}
