import {random} from 'remotion';

export const W = 720;
export const H = 1280;
export const DUR = 1656;
// tempo da VOZ (s) -> quadro do video (a voz entra em 0,20 s)
export const V = (t: number) => Math.round((t + 0.2) * 30);

export const COR = {
  papel: '#F0F4F2',
  mar1: '#A9D6CB',
  mar2: '#62AEA9',
  mar3: '#2F8D8F',
  petroleo: '#14546A',
  tinta: '#0B1F33',
  coral: '#E8452C',
};

export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const pr = (f: number, a: number, b: number) => cl((f - a) / (b - a));
type E = (t: number) => number;
export const lin: E = (t) => t;
export const o2: E = (t) => 1 - (1 - t) ** 2;
export const o3: E = (t) => 1 - (1 - t) ** 3;
export const o4: E = (t) => 1 - (1 - t) ** 4;
export const o5: E = (t) => 1 - (1 - t) ** 5;
export const i2: E = (t) => t * t;
export const i3: E = (t) => t ** 3;
export const i4: E = (t) => t ** 4;
export const io2: E = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
export const io3: E = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const io4: E = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
export const expo: E = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
// de a..b vai de v0 a v1 com a curva e
export const tw = (f: number, a: number, b: number, v0: number, v1: number, e: E = o4) =>
  lerp(v0, v1, e(pr(f, a, b)));
// grade de colagem: 12 fps
export const passo = (f: number, n = 2.5) => Math.floor(f / n) * n;
export const rnd = (s: string | number) => random(s);
export const rs = (s: string | number, a: number, b: number) => a + (b - a) * random(s);
// oscilacao amortecida que comeca em t=0 (t em quadros). Vale 0 antes.
export const mola = (t: number, per = 14, dec = 0.16) =>
  t < 0 ? 0 : Math.exp(-dec * t) * Math.sin((t / per) * Math.PI * 2);
// impacto: 1 no quadro t=0, cai e assenta com um retorno pequeno
export const golpe = (t: number, per = 16, dec = 0.2) =>
  t < 0 ? 0 : Math.exp(-dec * t) * Math.cos((t / per) * Math.PI * 2);
// ruido suave deterministico (para deriva, nunca tremor)
export const deriva = (f: number, s: number, per = 90) =>
  Math.sin((f / per) * Math.PI * 2 + s * 1.7) * 0.6 + Math.sin((f / (per * 0.37)) * Math.PI * 2 + s * 4.1) * 0.4;
// poligono rasgado em % para clip-path
export const rasgo = (seed: string | number, jag = 5, n = 9) => {
  const p: string[] = [];
  const j = (k: number) => (random(`${seed}-${k}`) - 0.5) * 2 * jag;
  for (let i = 0; i <= n; i++) p.push(`${(i / n) * 100}% ${Math.max(0, jag + j(i))}%`);
  for (let i = 1; i < n / 2; i++) p.push(`${100 - Math.max(0, jag * 0.35 + j(40 + i) * 0.35)}% ${(i / (n / 2)) * 100}%`);
  for (let i = n; i >= 0; i--) p.push(`${(i / n) * 100}% ${100 - Math.max(0, jag + j(80 + i))}%`);
  for (let i = Math.floor(n / 2) - 1; i >= 1; i--) p.push(`${Math.max(0, jag * 0.35 + j(120 + i) * 0.35)}% ${(i / (n / 2)) * 100}%`);
  return `polygon(${p.join(',')})`;
};
// curva com massa: arranca (quadratica ate k), assenta longo (quartica). Velocidade continua em k.
export const massa = (t: number, k = 0.3) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const b = 1 / ((1 - k) ** 3 * (1 + k));
  const a = (2 * b * (1 - k) ** 3) / k;
  return t <= k ? a * t * t : 1 - b * (1 - t) ** 4;
};
// deriva com massa: velocidade 1 entre a e b, com rampa de r quadros nas duas pontas (devolve quadros andados)
export const trap = (f: number, a: number, b: number, r = 12) => {
  const t = f - a;
  const T = b - a;
  if (t <= 0) return 0;
  if (t >= T) return T - r;
  if (t < r) return (t * t) / (2 * r);
  if (t <= T - r) return t - r / 2;
  return T - r - ((T - t) * (T - t)) / (2 * r);
};
// curva suave e monotona por pontos [quadro, valor] (Fritsch-Carlson); chega no ultimo ponto com velocidade zero
export const curva = (P: [number, number][], f: number) => {
  const n = P.length;
  if (f <= P[0][0]) return P[0][1];
  if (f >= P[n - 1][0]) return P[n - 1][1];
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
  const m: number[] = [d[0]];
  for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  m.push(0);
  let i = 0;
  while (f > P[i + 1][0]) i++;
  const h = P[i + 1][0] - P[i][0];
  const t = (f - P[i][0]) / h;
  const t2 = t * t;
  const t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * P[i + 1][1] + (t3 - t2) * h * m[i + 1];
};
