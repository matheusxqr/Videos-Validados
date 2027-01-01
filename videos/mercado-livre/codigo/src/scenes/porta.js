// b24.85 a b31: o marinho era o painel da porta. A caixa bate no capacho, a campainha toca, a porta abre e a camera entra na luz.
import { W, H, bake, rr, fillRR, TAU, look, grad } from '../lib/gfx.js';
import { clamp, lerp, kick, drift, smooth, spring, cubicOut, cubicIn, bump, inOut, squash, rnd, swing } from '../lib/ease.js';
import { b } from '../timeline.js';
import { sprite } from '../lib/sprites.js';
import { yellow, navy, soft, line, REG, BIG } from '../props/world.js';
import { drawBox, centered, cam as boxCam, BH } from '../props/box3d.js';
import { travel } from './caixa.js';
import { prelude, camF, GY, S } from './final.js';
const A = b(24.85), HIT = b(26), D1 = b(28), D2 = b(28.86), OP = b(29.45), JUMP = b(29.95), X0 = 320, X1 = 800, Y0 = 610, Y1 = 1478, PX = 560, PY = 1650, BS = .66, BELL = [925, 1010];
const WALL = '#F8EBC4', DOOR = '#3C439C', PAN = '#2D3277';
const cam = t => { const e = inOut(clamp((t - A) / (b(25.75) - A)) ** .62), k = cubicIn(clamp((t - b(30.1)) / (b(30.97) - b(30.1)))), z = Math.pow(7.4, 1 - e) * (1 + .05 * clamp((t - HIT) / 2)) * Math.pow(9, k); const fx = lerp(560, 540, e), fy = lerp(822, 960, e); return { z, x: lerp(fx, 560, k) - 540 + 4 * drift(t, 2, .3) * e, y: lerp(fy, 1090, k) - 960 + kick(t - HIT, 15, 5, 9), r: 0 }; };
let wall;
const doorP = th => (u, v) => { const c = Math.cos(th), s = Math.sin(th), k = 1400 / (1400 + u * s); return [X0 + (u * c) * k + (1 - k) * (560 - X0) * .55, 1040 + (Y0 + v - 1040) * k]; };
const quad = (g, P, x, y, w, h, c) => { g.beginPath(); for (const [i, [a, d]] of [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].entries()) { const p = P(a, d); i ? g.lineTo(...p) : g.moveTo(...p); } g.closePath(); g.fillStyle = c; g.fill(); };
function door(g, t, th) {
  const P = doorP(th), w = X1 - X0, h = Y1 - Y0, dk = Math.sin(th) * .35, q = (x, y, ww, hh, c) => quad(g, P, x, y, ww, hh, c); q(0, 0, w, h, DOOR); q(0, 0, 12, h, 'rgba(255,255,255,.12)');
  for (const [y, hh] of [[56, 312], [452, 360]]) { q(54, y - 6, w - 108, hh + 12, '#565DBD'); q(60, y, w - 120, hh + 6, '#232860'); q(60, y + 6, w - 120, hh, PAN); }
  const [kx, ky] = P(w - 34, 410), sc = 1 - Math.sin(th) * .3; fillRR(g, kx - 15 * sc, ky - 44, 30 * sc, 88, 15, '#D9A800'); g.beginPath(); g.ellipse(kx, ky, 25 * sc, 25, 0, 0, TAU); g.fillStyle = grad(g, kx, ky - 25, kx, ky + 25, [[0, '#FFF4A0'], [.5, '#FFE600'], [1, '#D9A800']]); g.fill();
  if (dk > .01) quad(g, P, 0, 0, w, h, `rgba(18,20,70,${dk})`);
}
const sqAt = t => -kick(t - HIT, .3, 2.6, 8) - .07 * (kick(t - D1, 1, 4, 8) + kick(t - D2, 1, 4, 8)) - .16 * bump(t, JUMP - .14, .2) + .14 * bump(t, JUMP + .03, .25);
/** Caixa parada no capacho (de b26 ao salto). */
function rest(t) {
  const e = squash(clamp(sqAt(t), -.3, .3)), hop = 34 * bump(t, HIT + .12, .22), jp = 26 * bump(t, D1, .24) + 26 * bump(t, D2, .24);
  return { x: PX, y: PY - BH * BS * .5 * e.sy - hop - jp, s: BS, pitch: .26, yaw: -.5 + .05 * drift(t, 4, .3) + kick(t - HIT, .12, 1.8, 5), roll: kick(t - HIT, .1, 2.2, 6) + kick(t - D1, .05, 3, 6) - kick(t - D2, .05, 3, 6), ...e };
}
/** O salto inteiro numa curva so, em pixels de tela: do capacho, pela luz, ate cair grande em b31 na pose da primeira caixa da pilha. */
function flight(g, t) {
  const E = b(31), u = clamp((t - JUMP) / (E - JUMP)), q0 = rest(JUMP), c0 = cam(JUMP), c1 = camF(t), AP = lerp(JUMP, E, .6), up = clamp((t - JUMP) / (AP - JUMP)), dn = clamp((t - AP) / (E - AP));
  const L = centerOf({ x: 540, y: GY, s: S, pitch: .2, yaw: -.2 }), X1s = (L[0] - 540 - c1.x) * c1.z + 540, Y1s = (L[1] - 960 - c1.y) * c1.z + 960, X0s = (q0.x - 540 - c0.x) * c0.z + 540, Y0s = (q0.y - 960 - c0.y) * c0.z + 960;
  const y = dn > 0 ? lerp(660, Y1s, dn ** 2) : lerp(Y0s, 660, 1 - (1 - up) ** 2), x = lerp(X0s, X1s, u), m = clamp((t - JUMP) / .2), n = clamp((t - JUMP - .2) / (E - JUMP - .2)), sc = q0.s * c0.z * Math.pow(.62, inOut(m)) * Math.pow(S * c1.z / (q0.s * c0.z * .62), n ** 1.5), M = lerp(c0.z, c1.z, u);
  const w = clamp((t - b(30.5)) / (E - b(30.5))); if (w > 0) { g.save(); look(g, c1, 1); soft(g, 560, GY + 14, 295 * w, 64 * w, 'rgba(120,72,0,A)', .95 * w); g.restore(); }
  g.save(); g.translate(x, y); g.rotate(c1.r * u); g.scale(M, M); drawBox(g, centered({ x: 0, y: 0, s: sc / M, pitch: lerp(.26, .2, u) + .3 * Math.sin(Math.PI * u), yaw: lerp(q0.yaw, -.2 - TAU + .04 * drift(E, 0, .2), 1 - (1 - u) ** 1.35), roll: q0.roll * (1 - u) - .32 * Math.sin(Math.PI * u) * Math.cos(1.6 * u), ...squash(clamp(sqAt(t) + .1 * dn * Math.min(1, (1 - dn) * 8), -.3, .3)) })); g.restore();
}
const centerOf = q => boxCam(q)(0, -BH / 2, 0);
function hero(g, t) {
  const o = travel(Math.min(t, A)); let q, gy = PY, near = 1;
  if (t < HIT) { const p = clamp((t - A) / (HIT - A)), c = cubicOut(p), s0 = travel(t); q = { x: lerp(o.x, PX, p), y: lerp(o.y, PY - BH * BS * .5, p ** 2.6) - 60 * Math.sin(Math.PI * p) * (1 - p), s: lerp(o.s, BS, inOut(p)), pitch: lerp(o.pitch, .26, c), yaw: lerp(o.yaw, Math.round((o.yaw - 4) / TAU) * TAU - .5, 1 - (1 - p) ** 1.5), roll: lerp(o.roll, -.05, p) }; near = p ** 3; }
  else {
    if (t >= JUMP) { soft(g, PX + 14, gy + 4, 270, 44, 'rgba(110,70,10,A)', .75 * (1 - clamp((t - JUMP) / .16))); return; } q = rest(t);
  }
  soft(g, q.x + 14, gy + 4, 270 * q.s / BS * (1.3 - .3 * near), 44 * q.s / BS, 'rgba(110,70,10,A)', .75 * clamp(near)); drawBox(g, centered(q));
}
export function draw(g, t) {
  const c = cam(t), th = 1.72 * spring(t - OP, .95, .72) * (t > OP ? 1 : 0), op = clamp((t - OP) / .5), P = doorP(th);
  if (c.z > 6.9) { navy(g, t); }
  wall ??= bake(W + 400, H + 200, 1, q => { q.translate(200, 100); q.fillStyle = grad(q, 0, 0, 0, Y1, [[0, '#FFF3D0'], [1, '#F4DFA8']]); q.fillRect(-200, -100, W + 400, H + 200); for (let y = -60; y < Y1; y += 118) { q.fillStyle = 'rgba(190,140,40,.17)'; q.fillRect(-200, y, W + 400, 5); q.fillStyle = 'rgba(255,255,255,.55)'; q.fillRect(-200, y + 5, W + 400, 5); }
    q.fillStyle = grad(q, 0, Y1, 0, H, [[0, '#DDB06A'], [1, '#C8924A']]); q.fillRect(-200, Y1, W + 400, H); q.fillStyle = 'rgba(110,60,0,.16)'; for (let i = -9; i < 10; i++) { q.beginPath(); q.moveTo(560 + i * 120, Y1); q.lineTo(560 + i * 230, H + 100); q.lineTo(560 + i * 230 + 9, H + 100); q.lineTo(560 + i * 120 + 4, Y1); q.fill(); } q.fillStyle = 'rgba(110,60,0,.28)'; q.fillRect(-200, Y1, W + 400, 14);
    q.fillStyle = '#FFFDF4'; q.fillRect(-200, Y1 - 44, X0 - 40 + 200, 44); q.fillRect(X1 + 40, Y1 - 44, 700, 44); q.shadowColor = 'rgba(120,80,0,.35)'; q.shadowBlur = 26; q.shadowOffsetY = 12; fillRR(q, X0 - 44, Y0 - 44, X1 - X0 + 88, Y1 - Y0 + 46, 14, '#FFFDF4'); q.shadowColor = 'transparent'; q.fillStyle = '#E5D3A0'; q.fillRect(X0 - 8, Y0 - 8, X1 - X0 + 16, Y1 - Y0 + 10); fillRR(q, X0 - 70, Y1 - 6, X1 - X0 + 140, 30, 6, '#F1E0B0'); });
  g.save(); look(g, c, 1); g.drawImage(wall, -200, -100, W + 400, H + 200);
  // luz da porta
  g.save(); g.beginPath(); g.rect(X0, Y0, X1 - X0, Y1 - Y0); g.clip(); if (op > 0) { const m = g.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0); yellow(g, t); prelude(g, t); g.setTransform(m); soft(g, 560, 1090, 330, 480, 'rgba(255,255,235,A)', .9 * (1 - clamp((t - b(30.4)) / .25))); } else { g.fillStyle = PAN; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0); } door(g, t, th); g.restore();
  const glow = clamp((t - b(28.95)) * 6) * (1 - op); if (glow > 0) { g.globalAlpha = glow; g.fillStyle = '#FFF3A0'; g.fillRect(X0, Y1 - 9, X1 - X0, 9); g.globalAlpha = 1; soft(g, 560, Y1 + 12, 330, 46, 'rgba(255,240,130,A)', glow); }
  if (op > 0) { const w = Math.max(0, Math.cos(Math.min(th, 1.57))), l = X0 + (X1 - X0) * w; g.save(); g.globalAlpha = .85 * op; const f = g.createLinearGradient(0, Y1, 0, H); f.addColorStop(0, '#FFF7B0'); f.addColorStop(1, 'rgba(255,230,60,.35)'); g.fillStyle = f; g.beginPath(); g.moveTo(l, Y1 + 4); g.lineTo(X1, Y1 + 4); g.lineTo(X1 + 210, H + 40); g.lineTo(l - 230 * (1 - w), H + 40); g.fill(); g.restore(); }
  // capacho
  g.save(); g.fillStyle = 'rgba(90,50,0,.25)'; g.beginPath(); g.moveTo(262, 1578); g.lineTo(872, 1578); g.lineTo(944, 1748); g.lineTo(196, 1748); g.fill(); const dp = 5 * bump(t, HIT, .3); g.translate(0, dp); g.fillStyle = PAN; g.beginPath(); g.moveTo(262, 1566); g.lineTo(862, 1566); g.lineTo(930, 1734); g.lineTo(194, 1734); g.fill(); g.strokeStyle = '#FFE600'; g.lineWidth = 9; g.beginPath(); g.moveTo(286, 1584); g.lineTo(840, 1584); g.lineTo(892, 1714); g.lineTo(232, 1714); g.closePath(); g.stroke(); g.restore();
  // campainha
  const press = Math.max(bump(t, D1 - .04, .24), bump(t, D2 - .04, .24)), [bx, by] = BELL, lit = clamp(Math.max(1 - (t - D1) / .5, 1 - (t - D2) / .7)) * (t > D1 ? 1 : 0); soft(g, bx, by, 190, 190, 'rgba(255,230,60,A)', lit);
  g.save(); g.shadowColor = 'rgba(120,80,0,.4)'; g.shadowBlur = 18; g.shadowOffsetY = 9; fillRR(g, bx - 62, by - 92, 124, 184, 40, '#FFFDF4'); g.restore(); g.strokeStyle = PAN; g.lineWidth = 7; rr(g, bx - 62, by - 92, 124, 184, 40); g.stroke(); g.beginPath(); g.arc(bx, by + 5, 43, 0, TAU); g.fillStyle = '#1F4FA8'; g.fill(); g.beginPath(); g.arc(bx, by - 5 + 9 * press, 41 - 2 * press, 0, TAU); g.fillStyle = grad(g, 0, by - 46, 0, by + 40, [[0, '#6BA9FF'], [1, '#2B7DEB']]); g.fill(); g.fillStyle = '#fff'; g.save(); g.translate(bx - 15, by - 25 + 9 * press); g.scale(.75, .75); g.fill(new Path2D('M20 2C10 2 7 11 7 20C7 30 4 32 1 36H39C36 32 33 30 33 20C33 11 30 2 20 2ZM14 40A6.5 6.5 0 0 0 26 40Z')); g.restore();
  g.lineCap = 'round'; for (const d of [D1, D2]) for (let i = 0; i < 2; i++) for (const up of [-1, 1]) { const p = (t - d - i * .08) / .42; if (p <= 0 || p >= .8) continue; const r = 100 + 46 * i + 34 * cubicOut(p), h = (.42 - .05 * i) * Math.sin(Math.PI * Math.min(1, p * 1.3 + .1)) + .01; g.strokeStyle = i ? '#3483FA' : PAN; g.lineWidth = 15 * (1 - cubicIn(p)) + 1; g.beginPath(); g.arc(bx, by + up * 20, r, up * Math.PI / 2 - h, up * Math.PI / 2 + h); g.stroke(); }
  // planta (na frente, a esquerda)
  soft(g, 150, 1640, 150, 30, 'rgba(110,70,10,A)', .7); const sw = .5 + .1 * drift(t, 4, .4) + kick(t - HIT, .46, 1.7, 3) - .22 * kick(t - OP, 1, 1.2, 2.2); sprite(g, 'planta', sw, 140, 1662, { w: 420, ay: .478, rot: kick(t - HIT, .03, 3, 6) });
  for (let i = 0; i < 14; i++) { const d = t - HIT, p = d / (.42 + .3 * rnd(i, 3)); if (p <= 0 || p >= 1) continue; const s = i % 2 ? 1 : -1; g.fillStyle = '#FFF6DC'; g.beginPath(); g.arc(PX + s * (150 + 260 * cubicOut(p) * (.4 + rnd(i, 1))), PY - 6 - 90 * rnd(i, 2) * p, 30 * Math.sin(Math.PI * Math.min(1, .25 + .75 * p)) * (.5 + rnd(i, 4)), 0, TAU); g.fill(); }
  g.restore();
  line(g, [['E', b(26.2), REG], ['a', b(26.3), REG], ['caixa', b(26.42), BIG], ['vira', b(26.7), REG]], 350, t, { size: 118, tout: b(29.42), color: '#2D3277' }); line(g, [['campainha.', b(27.3), { ...BIG, swap: { t: D1, color: '#3483FA' } }]], 506, t, { size: 160, tout: b(29.48), color: '#2D3277' });
  const nv = 1 - clamp((t - A) / .12); if (nv > 0) { g.save(); g.globalAlpha = nv; navy(g, t); g.restore(); } // o degrade do marinho da cena anterior assenta no painel
  if (t < b(25.5)) hero(g, t); else { g.save(); const k = clamp((t - b(25.5)) * 3); look(g, { ...c, z: lerp(1, c.z, k), x: c.x * k, y: c.y * k }, 1); hero(g, t); g.restore(); }
  if (t >= JUMP) flight(g, t);
}
export function open(g, n) { g.drawImage(n, 0, 0); }
