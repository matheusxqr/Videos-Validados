// Backgrounds: baked gradient + grain, and a layer of huge faint capsules that drifts.
import { COLORS as C } from '../brand.js';
import { W, H, canvas, rr, look } from '../lib/gfx.js';
import { rnd, drift } from '../lib/ease.js';
const themes = {
  main: [C.mainLight, C.main, C.mainDark, .075, '#CFFFE8'],
  cream: [C.creamLight, C.cream, C.creamDark, .5, '#FFE3C2'],
  accent: [C.accentLight, C.accent, C.accentDark, .13, '#FFE0B8'],
};
const cache = {};
function build(name) {
  const [a, b, c, alpha, tint] = themes[name], base = canvas(W, H, true), g = base.g;
  const r = g.createRadialGradient(500, 760, 60, 540, 860, 1330); r.addColorStop(0, a); r.addColorStop(.48, b); r.addColorStop(1, c);
  g.fillStyle = r; g.fillRect(0, 0, W, H);
  const d = g.getImageData(0, 0, W, H), p = d.data; let s = 12345;       // grain hides banding
  for (let i = 0; i < p.length; i += 4) { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; const n = ((s >> 16) & 7) - 3.5; p[i] += n; p[i + 1] += n; p[i + 2] += n; }
  g.putImageData(d, 0, 0);
  const k = .5, pat = canvas(1400 * k, 2240 * k), q = pat.g; q.scale(k, k); q.translate(700, 1120); q.rotate(-Math.PI / 4);
  const HH = 300, LL = 760;
  for (let j = -6; j <= 6; j++) for (let i = -3; i <= 3; i++) {
    const v = rnd(j + 9, i + 5, 3); if (v < .45) continue;
    const x = i * LL + (j & 1 ? LL / 2 : 0);
    q.globalAlpha = alpha * (v - .3) * 1.3; q.fillStyle = tint; rr(q, x - LL / 2 + 14, j * HH - HH / 2 + 14, LL - 28, HH - 28, HH); q.fill();
  }
  return { base, pat };
}
/** cam = scene camera; the pattern follows it at 45 % depth. lite = base only (while mostly covered). */
export function backdrop(g, name, t, cam = {}, lite = false) {
  const { base, pat } = cache[name] ??= build(name);
  g.drawImage(base, 0, 0); if (lite) return;
  const w = 1540, h = 2464; g.save(); look(g, cam, .45);
  g.drawImage(pat, 540 - w / 2 + drift(t, 1, .06) * 60, 960 - h / 2 - drift(t, 2, .05) * 70, w, h); g.restore();
}
