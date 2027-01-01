// Backgrounds: baked gradient + grain, and a layer of huge faint lens rings that drifts.
import { COLORS as C } from '../brand.js';
import { W, H, canvas, rr, look } from '../lib/gfx.js';
import { rnd, drift } from '../lib/ease.js';
const themes = {
  main: [C.mainLight, C.main, C.mainDark, .10, '#E9B65A'],
  cream: [C.creamLight, C.cream, C.creamDark, .55, '#DBC7B4'],
  sky: [C.skyLight, C.sky, C.skyDark, .13, '#BFE4EA', true],
  accent: [C.accentLight, C.accent, C.accentDark,   .16, '#FFCF9A'],
};
const cache = {};
function build(name) {
  const [a, b, c, alpha, tint, stars] = themes[name], base = canvas(W, H, true), g = base.g;
  const r = g.createRadialGradient(500, 760, 60, 540, 860, 1330); r.addColorStop(0, a); r.addColorStop(.48, b); r.addColorStop(1, c);
  g.fillStyle = r; g.fillRect(0, 0, W, H);
  const d = g.getImageData(0, 0, W, H), p = d.data; let s = 12345;       // grain hides banding
  for (let i = 0; i < p.length; i += 4) { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; const n = ((s >> 16) & 7) - 3.5; p[i] += n; p[i + 1] += n; p[i + 2] += n; }
  g.putImageData(d, 0, 0);
  const k = .5, pat = canvas(1400 * k, 2240 * k), q = pat.g; q.scale(k, k);
  q.strokeStyle = tint; [[1180, 420], [180, 1900]].forEach(([x, y], n) => { for (let i = 1; i <= 6; i++) { q.globalAlpha = alpha * (1 - i * .11); q.lineWidth = i % 3 ? 5 : 26; q.beginPath(); q.arc(x, y, 130 + i * (n ? 118 : 132), 0, 7); q.stroke(); } }); // aneis de lente
  if (stars) for (let i = 0; i < 90; i++) { q.globalAlpha = .25 + .6 * rnd(i, 7); q.fillStyle = i % 5 ? '#FFF6E4' : C.sun; q.beginPath(); q.arc(rnd(i, 1) * 1400, rnd(i, 2) * 2240, 1.6 + 3 * rnd(i, 3) ** 3, 0, 7); q.fill(); }
  return { base, pat };
}
/** cam = scene camera; the pattern follows it at 45 % depth. lite = base only (while mostly covered). */
export function backdrop(g, name, t, cam = {}, lite = false) {
  const { base, pat } = cache[name] ??= build(name);
  g.drawImage(base, 0, 0); if (lite) return;
  const w = 1540, h = 2464; g.save(); look(g, cam, .45);
  g.drawImage(pat, 540 - w / 2 + drift(t, 1, .06) * 60, 960 - h / 2 - drift(t, 2, .05) * 70, w, h); g.restore();
}
