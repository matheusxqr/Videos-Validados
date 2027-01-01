// Caixa de papelao 3D ao vivo: faces com textura projetadas em perspectiva. Gira em qualquer angulo, abre, dobra e fecha.
// Eixos: x direita, y pra baixo, z pra quem olha. Origem = centro da BASE da caixa.
import { bake, rr } from '../lib/gfx.js';
import { rnd, clamp, lerp } from '../lib/ease.js';
import { paintLogo } from './handshake.js';
import { warp } from '../lib/gfx.js';
export const BW = 560, BH = 400, BD = 440, F = 2600;
const INK = '#2D3277', COL = { papelao: '#DDAA62', amarelo: '#FFE000' };
const sh = (hex, k) => '#' + [1, 3, 5].map(i => Math.round(clamp(parseInt(hex.slice(i, i + 2), 16) * k, 0, 255)).toString(16).padStart(2, '0')).join('');
function card(c, W, H, col, k, seed) {
  c.fillStyle = sh(COL[col], k); c.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 6) { c.fillStyle = `rgba(90,50,10,${.012 + .02 * rnd(x, seed)})`; c.fillRect(x, 0, 2.5, H); }
  for (let i = 0; i < 420; i++) { c.fillStyle = rnd(i, seed, 1) < .5 ? `rgba(255,238,205,${.1 * rnd(i, seed, 2)})` : `rgba(90,50,10,${.08 * rnd(i, seed, 2)})`; c.fillRect(rnd(i, seed, 3) * W, rnd(i, seed, 4) * H, 2 + rnd(i, seed, 5) * 14, 1.4); }
}
const edge = (c, W, H) => { const g = c.createLinearGradient(0, 0, W * .25, H); g.addColorStop(0, 'rgba(255,242,214,.22)'); g.addColorStop(.5, 'rgba(255,240,210,0)'); g.addColorStop(1, 'rgba(110,55,0,.15)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(120,70,15,.35)'; c.lineWidth = 4; c.strokeRect(0, 0, W, H); };
const TW = .17, tapeC = col => col === 'amarelo' ? '#3A409A' : '#FFE600';
function tape(c, W, y0, y1, col, end) { const w = W * TW, x = W / 2 - w / 2; c.fillStyle = 'rgba(90,45,0,.2)'; c.fillRect(x - 3, y0, w + 6, y1 - y0 + (end ? 4 : 0)); c.fillStyle = tapeC(col); c.fillRect(x, y0, w, y1 - y0); const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.3, 'rgba(255,255,255,.35)'); g.addColorStop(.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(120,80,0,.16)'); c.fillStyle = g; c.fillRect(x, y0, w, y1 - y0); if (end) { c.fillStyle = 'rgba(130,90,0,.35)'; c.fillRect(x, y1 - 3, w, 3); } }
export const sealIn = (c, x, y, w, col = 'papelao') => { const am = col === 'amarelo'; c.save(); c.globalAlpha *= .95; paintLogo(c, { cx: x, cy: y, w, h: w / 1.72, bg: am ? '#FFE000' : '#FFE600', hand: am ? '#FFE000' : '#FFFDF6', line: INK, sw: 1.05 }); c.restore(); };
const PAINT = {
  front(c, W, H, col) { card(c, W, H, col, 1, 11); edge(c, W, H); tape(c, W, 0, H * .24, col, 1); sealIn(c, W / 2, H * .6, W * .52, col); },
  bare(c, W, H, col) { card(c, W, H, col, 1, 11); edge(c, W, H); },
  side(c, W, H, col) {
    card(c, W, H, col, .97, 23); edge(c, W, H); const x = W * .1, y = H * .66, w = W * .34, h = H * .23; c.fillStyle = 'rgba(70,35,0,.25)'; c.fillRect(x + 2, y + 4, w, h); c.fillStyle = '#FFFDF6'; c.fillRect(x, y, w, h);
    c.fillStyle = '#22232E'; let p = x + w * .1, i = 0; while (p < x + w * .88) { const q = 2 + rnd(i++, 5) * 6; c.fillRect(p, y + h * .14, q, h * .54); p += q + 2 + rnd(i, 6) * 6; } for (let j = 0; j < 9; j++) c.fillRect(x + w * (.12 + j * .085), y + h * .77, w * .05, h * .1);
    c.strokeStyle = c.fillStyle = col === 'amarelo' ? INK : '#6B3F1C'; c.lineWidth = W * .012; const by = H * .88, ty = H * .69; for (const ax of [W * .72, W * .84]) { c.beginPath(); c.moveTo(ax, by - H * .03); c.lineTo(ax, ty + H * .03); c.stroke(); c.beginPath(); c.moveTo(ax, ty - H * .02); c.lineTo(ax - W * .032, ty + H * .05); c.lineTo(ax + W * .032, ty + H * .05); c.fill(); } c.fillRect(W * .66, by, W * .24, W * .012);
  },
  top(c, W, H, col) { card(c, W, H, col, 1.03, 41); c.fillStyle = 'rgba(95,52,10,.45)'; c.fillRect(0, H / 2 - 2, W, 4); c.fillStyle = 'rgba(255,240,205,.4)'; c.fillRect(0, H / 2 + 2, W, 3); c.strokeStyle = 'rgba(120,70,15,.3)'; c.lineWidth = 4; c.strokeRect(0, 0, W, H); tape(c, W, 0, H, col); },
  flap(c, W, H, col) { card(c, W, H, col, 1.03, 31); c.strokeStyle = 'rgba(120,70,15,.4)'; c.lineWidth = 5; c.strokeRect(0, 0, W, H); },
  inner(c, W, H, col) { card(c, W, H, col, .84, 53); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(70,35,5,0)'); g.addColorStop(1, 'rgba(70,32,0,.42)'); c.fillStyle = g; c.fillRect(0, 0, W, H); },
  flapIn(c, W, H, col) { card(c, W, H, col, .94, 59); c.strokeStyle = 'rgba(120,70,15,.35)'; c.lineWidth = 5; c.strokeRect(0, 0, W, H); },
};
const cache = {};
/** Textura com 3 tamanhos (evita serrilhado quando a caixa e pequena). */
function tex(kind, w, h, col, px) { const l = px > 430 ? 1 : px > 190 ? .5 : .25, key = kind + col + Math.round(w) + Math.round(h) + l; return cache[key] ??= bake(w * 1.3, h * 1.3, l, c => PAINT[kind](c, w * 1.3, h * 1.3, col)); }

/** Projetor da pose {x,y,s,pitch,yaw,roll,sx,sy}: (X,Y,Z) -> [x, y, profundidade]. */
export function cam({ x, y, s = 1, pitch = .3, yaw = 0, roll = 0, sx = 1, sy = 1, h = BH }) {
  const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch), e = Math.cos(roll), f = Math.sin(roll);
  const rot = (X, Y, Z) => { const x1 = X * a + Z * b, z1 = -X * b + Z * a, y2 = Y * c + z1 * d, z2 = z1 * c - Y * d; return [x1 * e - y2 * f, x1 * f + y2 * e, z2]; };
  const P = (X, Y, Z) => { const [u, v, z] = rot(X * sx, Y * sy, Z * sx), k = s / (1 - z * s / F); return [x + u * k, y + v * k, z]; }; P.rot = rot; P.s = s; return P;
}
/** Pose cujo CENTRO da caixa cai em (x,y). */
export function centered(q) { const P = cam({ ...q, x: 0, y: 0 }), c = P(0, -BH / 2, 0); return { ...q, x: q.x - c[0], y: q.y - c[1] }; }
const LIGHT = [-.42, -.74, .53];
/** Face: A canto superior esquerdo, U e V arestas. Devolve sinal da area (positivo = lado de fora). */
function face(g, P, A, U, V, w, h, t, n, shade = 0) {
  warp(g, t, (u, v) => { const a = u / w, b = v / h; return P(A[0] + U[0] * a + V[0] * b, A[1] + U[1] * a + V[1] * b, A[2] + U[2] * a + V[2] * b); }, 0, 0, w, h, n, n);
  if (Math.abs(shade) > .01) { path(g, P, A, U, V); g.fillStyle = shade > 0 ? `rgba(255,244,214,${shade})` : `rgba(74,34,4,${-shade})`; g.fill(); }
}
function path(g, P, A, U, V) { const c = [[0, 0], [1, 0], [1, 1], [0, 1]]; g.beginPath(); c.forEach(([a, b], i) => { const p = P(A[0] + U[0] * a + V[0] * b, A[1] + U[1] * a + V[1] * b, A[2] + U[2] * a + V[2] * b); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); }
const area = (P, A, U, V) => { const p = P(...A), q = P(A[0] + U[0], A[1] + U[1], A[2] + U[2]), r = P(A[0] + V[0], A[1] + V[1], A[2] + V[2]); return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); };
const lum = (P, n) => { const r = P.rot(...n), d = r[0] * LIGHT[0] + r[1] * LIGHT[1] + r[2] * LIGHT[2]; return d > .55 ? (d - .55) * .4 : (d - .55) * .42; };
/** Caixa fechada. o: {w,h,d,col,n (malha),front:'front'|'bare'} */
export function drawBox(g, pose, { w = BW, h = BH, d = BD, col = 'papelao', n = 7, front = 'front' } = {}) {
  const P = cam(pose), x = w / 2, z = d / 2, px = w * pose.s;
  const Fs = [
    [[-x, -h, z], [w, 0, 0], [0, h, 0], w, h, front, [0, 0, 1]], [[x, -h, -z], [-w, 0, 0], [0, h, 0], w, h, front, [0, 0, -1]],
    [[x, -h, z], [0, 0, -d], [0, h, 0], d, h, 'side', [1, 0, 0]], [[-x, -h, -z], [0, 0, d], [0, h, 0], d, h, 'side', [-1, 0, 0]],
    [[-x, -h, -z], [w, 0, 0], [0, 0, d], w, d, 'top', [0, -1, 0]], [[-x, 0, z], [w, 0, 0], [0, 0, -d], w, d, 'flap', [0, 1, 0]],
  ].filter(f => area(P, f[0], f[1], f[2]) > 0);
  for (const [A, U, V, fw, fh, k, nn] of Fs) face(g, P, A, U, V, fw, fh, tex(k, fw, fh, col, px), n, lum(P, nn));
  g.lineJoin = 'round'; g.lineWidth = Math.max(1, 2.6 * pose.s); g.strokeStyle = 'rgba(255,240,205,.38)'; for (const f of Fs) { path(g, P, f[0], f[1], f[2]); g.stroke(); }
}
/** Silhueta (pra sombra). */
export function boxHull(g, pose, { w = BW, h = BH, d = BD } = {}) { const P = cam(pose), x = w / 2, z = d / 2; for (const [A, U, V] of [[[-x, -h, z], [w, 0, 0], [0, h, 0]], [[x, -h, -z], [-w, 0, 0], [0, h, 0]], [[x, -h, z], [0, 0, -d], [0, h, 0]], [[-x, -h, -z], [0, 0, d], [0, h, 0]], [[-x, -h, -z], [w, 0, 0], [0, 0, d]], [[-x, 0, z], [w, 0, 0], [0, 0, -d]]]) { path(g, P, A, U, V); g.fill(); } }
/**
 * Caixa que se dobra. o: d (profundidade atual), w, wall 0 (planificada) ..1 (em pe), side/fb = abas 0 fechada..1 aberta pra fora (null = planificada com a parede),
 * reach 0..1 (quanto a planificacao ja saiu de baixo), items [{z, draw(P)}] produtos dentro, tape 0..1.
 */
export function drawFold(g, pose, { w = BW, h = BH, d = BD, wall = 1, side = 1, fb = 1, reach = 1, items = [], tapeP = 0, floor } = {}) {
  const P = cam(pose), px = w * pose.s, phi = wall * Math.PI / 2, list = [];
  const W = [['front', [0, 0, 1], [1, 0, 0], w, d / 2], ['right', [1, 0, 0], [0, 0, -1], d, w / 2], ['back', [0, 0, -1], [-1, 0, 0], w, d / 2], ['left', [-1, 0, 0], [0, 0, 1], d, w / 2]];
  const quad = (A, U, V, fw, fh, out, inn, bias = 0, N) => {
    const a = area(P, A, U, V), m = P(A[0] + (U[0] + V[0]) / 2, A[1] + (U[1] + V[1]) / 2, A[2] + (U[2] + V[2]) / 2), s = a > 0 ? 1 : -1; if (fh < 2 || Math.abs(a) < 2) return;
    list.push({ z: m[2] + bias, draw() { face(g, P, A, U, V, fw, fh, tex(s > 0 ? out : inn, fw, fh, 'papelao', px), 6, lum(P, N.map(q => q * s)) * (s > 0 ? 1 : .6)); path(g, P, A, U, V); g.lineWidth = Math.max(1.5, 4 * pose.s); g.lineJoin = 'round'; g.strokeStyle = s > 0 ? '#EBC287' : '#C08E4C'; g.stroke(); } });
  };
  for (const [nm, n, a, len, off] of W) {
    const far = items.length && side > .98 ? (nm === 'back' || nm === 'left' ? -4000 : 4000) : 0; // com produtos no ar: fundo atras deles, frente na frente
    const dir = q => [n[0] * Math.cos(q), -Math.sin(q), n[2] * Math.cos(q)], nor = q => [n[0] * Math.sin(q), Math.cos(q), n[2] * Math.sin(q)], up = dir(phi), H = h * reach, c = [n[0] * off, 0, n[2] * off];
    const top = [c[0] + up[0] * H, up[1] * H, c[2] + up[2] * H], isFB = nm === 'front' || nm === 'back';
    quad([top[0] - a[0] * len / 2, top[1], top[2] - a[2] * len / 2], [a[0] * len, 0, a[2] * len], [-up[0] * H, -up[1] * H, -up[2] * H], len, H, isFB ? 'bare' : 'side', 'inner', far + (nm === 'front' ? 30 : 0), nor(phi));
    const op = isFB ? fb : side, fl = (isFB ? d / 2 : w / 2 * .96) * reach, psi = lerp(0, lerp(Math.PI / 2, -.75, op), wall), q = phi + psi, fd = dir(q), e = 1.5;
    quad([top[0] + fd[0] * fl - a[0] * (len / 2 - e), top[1] + fd[1] * fl - (isFB ? 2 : 0) * wall, top[2] + fd[2] * fl - a[2] * (len / 2 - e)], [a[0] * (len - 2 * e), 0, a[2] * (len - 2 * e)], [-fd[0] * fl, -fd[1] * fl, -fd[2] * fl], len, fl, 'flap', 'flapIn', far + (isFB ? 26 : 6), nor(q));
  }
  face(g, P, [-w / 2, 0, -d / 2], [w, 0, 0], [0, 0, d], w, d, tex('inner', w, BD, 'papelao', px), 6, 0); if (floor) floor(P);
  list.push(...items); list.sort((a, b) => a.z - b.z); for (const q of list) q.draw(P);
  if (tapeP > 0) { // fita: corre pelo topo (de tras pra frente) e desce na frente
    const tw = w * TW, tot = d + h * .24, L = tapeP * tot, t1 = Math.min(L, d), y = -h - 3; const strip = (A, U, V) => { path(g, P, A, U, V); g.fillStyle = tapeC('papelao'); g.fill(); path(g, P, [A[0] + tw * .2, A[1], A[2]], [tw * .22, 0, 0], V); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill(); };
    strip([-tw / 2, y, -d / 2], [tw, 0, 0], [0, 0, t1]); if (L > d) { const v = L - d; strip([-tw / 2, y, d / 2 + 2], [tw, 0, 0], [0, v, 0]); path(g, P, [-tw / 2, y + v - 4, d / 2 + 2], [tw, 0, 0], [0, 4, 0]); g.fillStyle = 'rgba(130,90,0,.35)'; g.fill(); }
  }
  return P;
}
/** Selo na face da frente, escala k (carimbo descendo). */
export function drawSeal(g, pose, k, a = 1) {
  const P = cam(pose), o = P(0, -BH * .4, BD / 2 + 3), X = P(40, -BH * .4, BD / 2 + 3), Y = P(0, -BH * .4 + 40, BD / 2 + 3); g.save(); g.transform((X[0] - o[0]) / 40, (X[1] - o[1]) / 40, (Y[0] - o[0]) / 40, (Y[1] - o[1]) / 40, o[0], o[1]); g.scale(k, k); g.globalAlpha *= a; sealIn(g, 0, 0, BW * .52); g.restore();
}
