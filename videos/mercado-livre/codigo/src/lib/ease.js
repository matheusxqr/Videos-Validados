// Pure easing / motion helpers. Everything is a function of its arguments only.
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, p) => a + (b - a) * p;
export const prog = (t, t0, dur) => clamp((t - t0) / dur);          // linear 0..1 progress
export const map = (x, a, b, c, d) => lerp(c, d, clamp((x - a) / (b - a)));

export const linear = p => p;
export const quadOut = p => 1 - (1 - p) ** 2;
export const cubicOut = p => 1 - (1 - p) ** 3;
export const cubicIn = p => p ** 3;
export const inOut = p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
export const sineInOut = p => .5 - Math.cos(Math.PI * p) / 2;
export const expoOut = p => p >= 1 ? 1 : 1 - 2 ** (-10 * p);
export const expoIn = p => p <= 0 ? 0 : 2 ** (10 * p - 10);
export const expoInOut = p => p <= 0 ? 0 : p >= 1 ? 1 : p < .5 ? 2 ** (20 * p - 10) / 2 : (2 - 2 ** (-20 * p + 10)) / 2;
export const backOut = (p, s = 1.7) => 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2;

/** Damped spring step 0→1. dt seconds since start, f = Hz, z = damping ratio (<1). */
export function spring(dt, f = 2.4, z = .45) {
  if (dt <= 0) return 0;
  const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * dt) * (Math.cos(wd * dt) + z * w / wd * Math.sin(wd * dt));
}
/** Free pendulum released at dt=0 from amplitude a: a·e^(-k·dt)·cos(2πf·dt + ph). */
export const swing = (dt, a, f = .9, k = 1.8, ph = 0) => dt < 0 ? a * Math.cos(ph) : a * Math.exp(-k * dt) * Math.cos(2 * Math.PI * f * dt + ph);
/** Impulse response: 0 at dt=0, kicks to about a, rings out. */
export const kick = (dt, a, f = 1, k = 2.2) => dt <= 0 ? 0 : a * Math.exp(-k * dt) * Math.sin(2 * Math.PI * f * dt);
/** Volume preserving squash/stretch from s (>0 stretches along y). */
export const squash = s => ({ sx: 1 / Math.sqrt(1 + s), sy: 1 + s });
export const stagger = (i, step, t0 = 0) => t0 + i * step;

/** Seeded random in [0,1) for integer keys. */
export function rnd(...k) {
  let h = 2166136261;
  for (const v of k) { h = Math.imul(h ^ (v | 0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; }
  return (h >>> 0) / 4294967296;
}
/** Smooth loop noise built from sines, range about -1..1. */
export const drift = (t, seed = 0, f = .25) =>
  .6 * Math.sin(2 * Math.PI * f * t + seed * 1.7) + .4 * Math.sin(2 * Math.PI * f * 1.73 * t + seed * 4.1);

/** Keyframed value: keys [[time, value, ease = inOut], ...]; ease shapes the arrival at that key. */
export function track(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const a = keys[i - 1], b = keys[i]; return lerp(a[1], b[1], (b[2] ?? sineInOut)((t - a[0]) / (b[0] - a[0]))); }
  return keys.at(-1)[1];
}
/** One-shot bump 0..1..0 lasting d seconds. */
export const bump = (t, t0, d) => { const p = clamp((t - t0) / d); return Math.sin(Math.PI * Math.sqrt(p)) * (p < 1 ? 1 : 0); };
/** Curva suave (Hermite monotona) por [tempo, numero|array]: sem parar em cada ponto. */
export function smooth(t, k) {
  const n = k.length; if (t <= k[0][0]) return k[0][1]; if (t >= k[n - 1][0]) return k[n - 1][1]; let i = 0; while (t >= k[i + 1][0]) i++;
  const h = k[i + 1][0] - k[i][0], u = (t - k[i][0]) / h, arr = Array.isArray(k[0][1]), at = (j, c) => arr ? k[j][1][c] : k[j][1], sl = (j, c) => (at(j + 1, c) - at(j, c)) / (k[j + 1][0] - k[j][0]);
  const m = (j, c) => { if (j === 0 || j === n - 1) return 0; const a = sl(j - 1, c), b = sl(j, c); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const f = c => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * at(i, c) + (u3 - 2 * u2 + u) * h * m(i, c) + (3 * u2 - 2 * u3) * at(i + 1, c) + (u3 - u2) * h * m(i + 1, c); };
  return arr ? k[0][1].map((_, c) => f(c)) : f(0);
}
