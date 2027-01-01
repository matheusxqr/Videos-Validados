// Objetos 3D pre-renderizados (tools/sprites.py): sequencias WebP. So as do trecho atual ficam na memoria.
import { NEED } from '../timeline.js';
const S = {}, P = {}; let I = {};
const group = k => P[k] ??= Promise.all(Array.from({ length: I[k].n }, (_, i) => fetch(`sprites/${k}_${String(i).padStart(3, '0')}.webp`).then(r => r.blob()).then(createImageBitmap))).then(f => { S[k] = { ...I[k], f }; });
export async function loadSprites() { I = await (await fetch('sprites/index.json')).json(); }
/** Garante as sequencias do instante t, adianta as proximas (0,8 s) e solta as que ja passaram. */
export async function ensure(t) {
  const now = [], keep = new Set();
  for (const [ks, a, z] of NEED) if (t >= a - .8 && t < z + .05) for (const k of ks) { keep.add(k); const p = group(k); if (t >= a - .02) now.push(p); }
  await Promise.all(now);
  for (const k of Object.keys(S)) if (!keep.has(k)) { S[k].f.forEach(b => b.close()); delete S[k]; delete P[k]; }
}
function put(g, s, i, x, y, o) {
  const { w, sx = 1, sy = 1, rot = 0, a = 1, ay = 0 } = o, W = w ?? s.w, H = W * s.h / s.w; g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, sy);
  const k = Math.floor(i), f = i - k, ga = g.globalAlpha * a, d = ay * H; g.globalAlpha = ga; g.drawImage(s.f[k], -W / 2, -H / 2 - d, W, H);
  if (f > .02 && k + 1 < s.n) { g.globalAlpha = ga * f; g.drawImage(s.f[k + 1], -W / 2, -H / 2 - d, W, H); } g.restore();
}
const get = k => { const s = S[k]; if (!s) throw new Error('sprite ausente: ' + k); return s; };
/** Quadro p (0..1) da sequencia, misturando vizinhos. o: w (largura px), sx, sy, rot, a, ay (ancora vertical: .5 = base). */
export const sprite = (g, k, p, x, y, o = {}) => { const s = get(k); put(g, s, Math.max(0, Math.min(1, p)) * (s.n - 1), x, y, o); };
/** Volta completa: yaw em radianos. */
export function spin(g, k, yaw, x, y, o = {}) { const s = get(k), q = (((yaw / (Math.PI * 2)) % 1) + 1) % 1 * s.n; put(g, s, Math.round(q) % s.n, x, y, o); }
/** Sequencia com tempo proprio (TIMES de poses.js): quadro exato no trecho rapido, mistura no lento. */
export function play(g, k, times, t, x, y, o = {}) {
  const s = get(k); let i = 0; while (i < times.length - 1 && times[i + 1] <= t) i++;
  const d = (times[i + 1] ?? 1e9) - times[i], f = t <= times[0] ? 0 : Math.min(1, (t - times[i]) / d); put(g, s, d < .02 ? (f > .5 ? i + 1 : i) : i + (i < times.length - 1 ? f : 0), x, y, o);
}
