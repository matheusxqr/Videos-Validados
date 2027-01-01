// Solidos por camadas empilhadas: azulejos e letras em 3D, sem WebGL.
import { COLORS as C } from '../brand.js';
import { grad, layout } from '../lib/gfx.js';
import { icon } from './icons.js';
export function rot([x, y, z], rx, ry) {
  const y1 = y * Math.cos(rx) - z * Math.sin(rx), z1 = y * Math.sin(rx) + z * Math.cos(rx);
  return [x * Math.cos(ry) + z1 * Math.sin(ry), y1, -x * Math.sin(ry) + z1 * Math.cos(ry)];
}
/** o:{x,y,s,rx,ry,rz}; peca:{c:[x,y,z], hw,hh, d, n, side, edge, path, face, spin} */
export function solid(g, o, p) {
  const { x, y, s = 1, rx = 0, ry = 0, rz = 0 } = o, X = rot([1, 0, 0], rx, ry), Y = rot([0, 1, 0], rx, ry), Z = rot([0, 0, 1], rx, ry), c = p.c ?? [0, 0, 0], n = p.n ?? 14, fr = Z[2] >= 0;
  g.save(); g.translate(x, y); g.rotate(rz); g.scale(s, s);
  for (let k = 0; k <= n; k++) {
    const i = fr ? k : n - k, z = c[2] + (i / n - .5) * p.d, e = Math.min(i, n - i), ins = e === 0 ? 7 : e === 1 ? 3 : e === 2 ? 1 : 0;
    g.save(); g.transform(X[0], X[1], Y[0], Y[1], X[0] * c[0] + Y[0] * c[1] + Z[0] * z, X[1] * c[0] + Y[1] * c[1] + Z[1] * z);
    if (p.spin) g.rotate(p.spin); g.scale(1 - ins / p.hw, 1 - ins / p.hh);
    if (k === n) { p.path(g); g.fillStyle = p.edge; g.fill(); if (fr) p.face(g); }
    else { p.path(g); g.fillStyle = e < 3 ? p.edge : p.side; g.fill(); }
    g.restore();
  }
  g.restore();
}
export const TONE = { pao: [C.creamDark, '#A98A68', '#FFFBF4'], tesoura: ['#6B7759', '#363E2B', '#A9B592'], pata: ['#9C3F1A', '#4F1A07', '#D07B4F'], tua: [C.pop, '#8A5A16', '#FFE9B8'] };
export function tile(g, o, kind, k = 1) {
  const [f, sd, ed] = TONE[kind], path = q => { q.beginPath(); q.roundRect(-100, -100, 200, 200, 58); };
  solid(g, o, { hw: 100, hh: 100, d: 52, n: 12, side: sd, edge: ed, path, face: q => { path(q); q.fillStyle = grad(q, 0, -100, 0, 100, [[0, ed], [.35, f], [1, f]]); q.fill(); q.save(); q.scale(k, k); icon(q, kind, 1, kind === 'tua' ? C.ink : C.creamLight); q.restore(); } });
}
/** Uma letra extrudada, centrada em x, base em y=0 local. */
export function letter3d(g, L, i, o) {
  const w = (L.xs[i + 1] ?? L.w) - L.xs[i], set = q => { q.font = L.font; q.textAlign = 'center'; q.textBaseline = 'alphabetic'; }, { x, y, s = 1, rx = 0, ry = 0, rz = 0, size } = o;
  const X = rot([1, 0, 0], rx, ry), Y = rot([0, 1, 0], rx, ry), Z = rot([0, 0, 1], rx, ry), D = size * .26, n = 18; if (Z[2] < 0) return;
  g.save(); g.translate(x + L.xs[i] + w / 2, y); g.rotate(rz); g.scale(s, s); set(g);
  for (let k = 0; k <= n; k++) {
    const z = (k / n - .5) * D; g.save(); g.transform(X[0], X[1], Y[0], Y[1], Z[0] * z, Z[1] * z); g.translate(0, size * .35);
    g.fillStyle = k === n ? grad(g, 0, -size * .75, 0, 0, [[0, '#FFF0C8'], [.42, C.pop], [.62, '#C98A32'], [1, '#F2C877']]) : k > n - 3 ? '#FFF3D2' : k > n - 5 ? '#A8701F' : '#5E370C'; g.fillText(L.ch[i], 0, 0); g.restore();
  }
  g.restore();
}
