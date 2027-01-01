// Caixa de papelao laranja, viva: faces projetadas, abas com dobradica, logo na frente.
import { warp, bake, grad, mixHex, TAU } from '../lib/gfx.js';
import { clamp } from '../lib/ease.js';
import { logoBag } from '../brand.js';
import { memo } from './kit.js';
export const BXW = 646, BXH = 434, BXD = 540;
const w = BXW / 2, h = BXH / 2, d = BXD / 2, LT = [-.42, -.72, .56];
/** Projecao: primeiro gira em torno do eixo vertical, depois inclina para a camera. */
export function boxP({ x, y, s = 1, rx = 0, ry = 0, f = 2600 }) { const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry); return (u, v, z = 0) => { const x1 = u * cy + z * sy, z1 = -u * sy + z * cy, k = s * f / (f - (v * sx + z1 * cx)); return [x + x1 * k, y + (v * cx - z1 * sx) * k]; }; }
/** p: {x,y,s,rx,ry,rz}: (x,y) = centro. flaps = [frente, tras, esq, dir] em 0 fechada .. 1 toda aberta. inner(g) desenha o conteudo entre o fundo e a frente. */
export function box(g, p, flaps = [0, 0, 0, 0], inner, { lit = 0 } = {}) {
  const P = boxP(p), { rx = 0, ry = 0 } = p, cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry);
  const rot = ([u, v, z]) => { const x1 = u * cy + z * sy, z1 = -u * sy + z * cy; return [x1, v * cx - z1 * sx, v * sx + z1 * cx]; };
  const depth = c => rot(c)[2], sees = (n, c) => { const N = rot(n), Q = rot(c); return N[0] * -Q[0] + N[1] * -Q[1] + N[2] * (2600 - Q[2]) > 0; };
  const col = (n, inside) => { const N = rot(n), l = clamp(.5 + .5 * (N[0] * LT[0] + N[1] * LT[1] + N[2] * LT[2])), b = inside ? mixHex('#8E2108', '#D8451E', l) : l < .55 ? mixHex('#A92A0B', '#E64A20', l / .55) : mixHex('#E64A20', '#FF8557', (l - .55) / .45); return b; };
  const poly = (pts, fill, edge = '#FF8A5C') => { const q = pts.map(a => P(...a)); g.beginPath(); q.forEach((a, i) => i ? g.lineTo(...a) : g.moveTo(...a)); g.closePath(); g.fillStyle = g.strokeStyle = fill; g.lineWidth = 1.5; g.lineJoin = 'round'; g.fill(); g.stroke(); if (edge) { g.lineWidth = 3 * p.s; g.strokeStyle = edge; g.globalAlpha *= .55; g.stroke(); g.globalAlpha /= .55; } return q; };
  const F = [
    { n: [0, 0, 1], pts: [[-w, -h, d], [w, -h, d], [w, h, d], [-w, h, d]], hinge: [[-w, -h, d], [w, -h, d]], in: [0, 0, -1], len: d },
    { n: [0, 0, -1], pts: [[-w, -h, -d], [w, -h, -d], [w, h, -d], [-w, h, -d]], hinge: [[-w, -h, -d], [w, -h, -d]], in: [0, 0, 1], len: d },
    { n: [-1, 0, 0], pts: [[-w, -h, -d], [-w, -h, d], [-w, h, d], [-w, h, -d]], hinge: [[-w, -h, -d], [-w, -h, d]], in: [1, 0, 0], len: w * .92 },
    { n: [1, 0, 0], pts: [[w, -h, -d], [w, -h, d], [w, h, d], [w, h, -d]], hinge: [[w, -h, -d], [w, -h, d]], in: [-1, 0, 0], len: w * .92 }];
  F.forEach((f, i) => { f.c = f.n.map((v, k) => v * [w, h, d][k]); f.out = sees(f.n, f.c); const a = flaps[i] * (i < 2 ? 3.2 : 3.5), L = f.len * (i > 1 ? 1 : 1), dy = -Math.sin(a) * L - (i > 1 ? 0 : 3), u = Math.cos(a) * L; f.a = a; f.flap = [f.hinge[0], f.hinge[1], ...[f.hinge[1], f.hinge[0]].map(q => [q[0] + f.in[0] * u, q[1] + dy, q[2] + f.in[2] * u])]; f.fn = [f.in[0] * Math.sin(a), -Math.cos(a), f.in[2] * Math.sin(a)]; });
  const open = flaps.some(v => v > .02);
  const flap = f => { const c = f.flap.reduce((s, q) => s.map((v, k) => v + q[k] / 4), [0, 0, 0]), up = sees(f.fn, c); poly(f.flap, up ? col(f.fn) : col(f.fn.map(v => -v), true)); };
  if (open) {
    F.filter(f => !f.out).forEach(f => { const q = poly(f.pts, col(f.n.map(v => -v), true), null), a = P(f.c[0], -h, f.c[2]), b = P(f.c[0], h, f.c[2]); g.beginPath(); q.forEach((v, i) => i ? g.lineTo(...v) : g.moveTo(...v)); g.closePath(); g.fillStyle = grad(g, a[0], a[1], b[0], b[1], [[0, 'rgba(80,14,2,.0)'], [1, 'rgba(80,14,2,.72)']]); g.fill(); if (lit) { g.fillStyle = `rgba(255,150,90,${lit})`; g.fill(); } });
    F.filter(f => !f.out).sort((a, b) => depth(a.c) - depth(b.c)).forEach(flap);
    inner?.(g);
  }
  F.filter(f => f.out).sort((a, b) => depth(a.c) - depth(b.c)).forEach(f => {
    const q = poly(f.pts, col(f.n)), a = P(f.c[0], -h, f.c[2]), b = P(f.c[0], h, f.c[2]); g.beginPath(); q.forEach((v, i) => i ? g.lineTo(...v) : g.moveTo(...v)); g.closePath(); g.fillStyle = grad(g, a[0], a[1], b[0], b[1], [[0, 'rgba(255,190,150,.16)'], [.5, 'rgba(120,20,2,0)'], [1, 'rgba(120,20,2,.26)']]); g.fill();
    if (Math.abs(f.n[2]) === 1) warp(g, memo('bxl', () => bake(320, 340, 2, c => logoBag(c, 160, 195, 240, { color: '#FFF6EC', s: '#E8481F' }))), (u, v) => P(u * f.n[2], v, f.n[2] * d), -160, -150, 320, 340, 5, 5);
  });
  (open ? F.filter(f => f.out) : [F[2], F[3], F[1], F[0]]).sort((a, b) => open ? depth(a.c) - depth(b.c) : 0).forEach(flap);
  if (!open) { const a = P(-w, -h - 4, 0), b = P(w, -h - 4, 0); g.strokeStyle = '#8E2108'; g.lineWidth = 4 * p.s; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  return P;
}
