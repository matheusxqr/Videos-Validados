// Scene changes and small effects: expanding portals, pill bursts, rings, twinkles.
import { W, H, TAU } from '../lib/gfx.js';
import { rnd, clamp, cubicOut, expoOut, cubicIn } from '../lib/ease.js';
import { COLORS as C, sparkPath } from '../brand.js';
const trace = (g, { cx, cy, w, h, r, rot = 0 }, e = 0) => {
  g.save(); g.translate(cx, cy); g.rotate(rot); g.beginPath(); g.roundRect(-w / 2 - e, -h / 2 - e, w + 2 * e, h + 2 * e, Math.min(r + e, w / 2 + e, h / 2 + e)); g.restore();
};
/**
 * The next scene grows out of an object: shape(p) -> {cx,cy,w,h,r,rot}. Two colour rims run ahead of it.
 * g already holds the old scene, next = canvas with the new one. veil = {color, a} flat tint of the opening (the object's own colour).
 */
export function portal(g, next, p, shape, { rims = [C.pop, C.accent], lead = .035, veil } = {}) {
  rims.forEach((c, i) => { const q = clamp(p + lead * (rims.length - i) * clamp(p * 6)); if (p > .01) { trace(g, shape(q)); g.fillStyle = c; g.fill(); } });
  g.save(); trace(g, shape(p)); g.clip(); g.drawImage(next, 0, 0);
  if (veil && veil.a > .003) { g.globalAlpha = veil.a; g.fillStyle = veil.color; g.fillRect(0, 0, W, H); }
  g.restore();
}
/** Capsule confetti flying out of (x,y). Each piece turns along its path, stretches with speed and shrinks away. */
export function burst(g, t, t0, x, y, { n = 12, seed = 1, power = 620, life = .8, size = 34, cols = [C.pop, C.accent, C.creamLight], spread = 0, sy = .6, arc = TAU, grav = 500 } = {}) {
  const e = t - t0; if (e <= 0 || e > life * 1.25) return;
  for (let i = 0; i < n; i++) {
    const L = life * (.75 + .5 * rnd(i, seed, 3)), p = e / L; if (p >= 1) continue;
    const a = (i + rnd(i, seed, 1) * .8) / n * arc, v = power * (.55 + .7 * rnd(i, seed, 2)), d = v * (1 - Math.exp(-4.2 * e)) / 2.2, vs = v * Math.exp(-4.2 * e);
    const px = x + Math.cos(a) * (d + spread), py = y + Math.sin(a) * (d + spread * sy) + grav * e * e, vy = Math.sin(a) * vs * 1.9 + 2 * grav * e, vx = Math.cos(a) * vs * 1.9;
    const w = size * (.6 + .7 * rnd(i, seed, 4)) * (1 - cubicIn(p)), l = w * (1.5 + Math.min(1.7, Math.hypot(vx, vy) / 700));
    g.save(); g.translate(px, py); g.rotate(Math.atan2(vy, vx)); g.fillStyle = cols[i % cols.length]; g.beginPath(); g.roundRect(-l / 2, -w / 2, l, w, w / 2); g.fill(); g.restore();
  }
}
/** Expanding stroke ring. */
export function ring(g, t, t0, x, y, { r0 = 40, r1 = 260, d = .55, color = C.pop, lw = 22 } = {}) {
  const p = (t - t0) / d; if (p <= 0 || p >= .72) return; const e = cubicOut(p);
  g.save(); g.globalAlpha *= Math.min(1, (1 - p) * 1.6); g.strokeStyle = color; g.lineWidth = lw * (1 - e) + 2; g.beginPath(); g.arc(x, y, r0 + (r1 - r0) * e, 0, TAU); g.stroke(); g.restore();
}
/** Four point light that flashes once. */
export function twinkle(g, t, t0, x, y, r, color = '#fff', d = .6) {
  const p = (t - t0) / d; if (p <= 0 || p >= 1) return; const k = Math.sin(Math.PI * Math.sqrt(p));
  g.save(); g.translate(x, y); g.rotate(p * 1.2); g.fillStyle = color; g.beginPath(); sparkPath(g, 0, 0, r * k, .16); g.fill(); g.restore();
}
export { expoOut };
