// b18.3 a b24.85: o celular tomba e vira o fundo da caixa; paredes sobem, abas fecham, a sombra vira o marinho da viagem.
import { W, H, warp, TAU, softShadow, rr, mixHex } from '../lib/gfx.js';
import { clamp, lerp, kick, drift, smooth, spring, cubicOut, cubicIn, bump, inOut, backOut, prog, rnd, squash } from '../lib/ease.js';
import { b } from '../timeline.js';
import { spin } from '../lib/sprites.js';
import { yellow, navy, soft, SH, DK, line, REG, BIG } from '../props/world.js';
import { phoneTex, CARDS, PROD, PW, PH, drawPhone } from '../props/ui.js';
import { drawFold, drawBox, drawSeal, cam, centered, BW, BH, BD } from '../props/box3d.js';
import { ring, twinkle, burst } from '../props/fx.js';
import { TW } from './busca.js';
import { S, PX, PY, phoneState, picker } from './tudo.js';
const A = b(18.3), UP = [19, 19.25, 19.5, 19.75].map(b), IN = [20.5, 20.75, 21, 21.25].map(b), SIDE = b(21.65), FB = b(22), SEAL = b(23), GO = b(23.35), Y1 = 1370, YAW = -.5, PIT = .52;
const ez = (t, a, z) => inOut(clamp((t - b(a)) / (b(z) - b(a)))), slam = (t, hit, d) => { const p = clamp((t - hit + d) / d); return p >= 1 ? -.05 * 0 : 1 - p ** 2.4; };
/** Caixa durante a dobra. */
function foldPose(t) {
  const sq = -kick(t - b(20.5), .05, 2.6, 8) - IN.reduce((a, q) => a + kick(t - q, .055, 3, 9), 0) - kick(t - SIDE, .05, 3, 9) - kick(t - FB, .13, 2.8, 8) - kick(t - SEAL, .12, 3, 9), q = squash(sq);
  return { x: PX, y: lerp(PY, Y1, ez(t, 18.4, 20.3)), s: 1, pitch: lerp(Math.PI / 2, PIT, 1 - (1 - clamp((t - A) / (b(20.35) - A)) ** 1.5) ** 2), yaw: YAW * ez(t, 18.5, 20.7) + .05 * drift(t, 3, .22) * ez(t, 19, 21), roll: .012 * drift(t, 6, .3) * ez(t, 20, 21), ...q };
}
/** Caixa fechada viajando: pose pelo centro. */
export function travel(t) {
  const f = foldPose(GO), C = cam(f)(0, -BH / 2, 0), d = t - GO; if (d <= 0) return null; const crouch = bump(t, GO, .18);
  const [x, y, s] = smooth(t, [[GO, [C[0], C[1], 1]], [b(23.7), [500, 960, 1.02]], [b(24.25), [590, 1150, .98]], [b(24.85), [540, 1010, .9]], [b(25.4), [540, 960, .76]]]), e = d * d / (d + .16);
  return { x, y: y + 26 * crouch, s, pitch: PIT + .34 * Math.sin(d * 3.1) + .1 * d, yaw: f.yaw - 4.55 * e, roll: .3 * Math.sin(d * 3.7) * clamp(d * 3), };
}
const heroBox = (g, q) => drawBox(g, centered(q));
export { heroBox };
function others(g, t, layer) { // caixas que passam: 3 profundidades
  const L = [[.34, 900, 7, .4], [.62, 1500, 4, .9]][layer]; for (let i = 0; i < L[2]; i++) { const span = W + 700, x = W + 350 - (((t - b(22.9)) * L[1] * .62 - i * span / L[2] * 1.0) % span + span) % span, seen = clamp((t - (layer ? GO : b(22.9))) * 2.2 - .15 * i); if (seen <= 0) continue;
    const y = layer ? [1700, 40, 1760, 1640][i] : [660, 860, 1420, 1250, 620, 1520, 1010][i]; drawBox(g, centered({ x: x + (1 - cubicOut(seen)) * 1900 - 2100 * clamp((t - b(24.05) - .012 * i) / .34) ** 2, y: y + 30 * drift(t, i + layer * 9, .3), s: L[0] * (.85 + .3 * rnd(i, layer)), pitch: .4 + .3 * Math.sin(t * 2 + i), yaw: i * 1.7 - t * (1.6 + rnd(i, 3)), roll: .3 * Math.sin(t * 1.7 + i * 2) }), { col: (i + layer) % 2 ? 'amarelo' : 'papelao', n: 3 }); }
}
function ribbon(g, t) { // faixa amarela por onde a caixa viaja
  const a = ez(t, 23.15, 23.75) * 1.0, z = ez(t, 24.15, 24.8); if (a <= 0 || z >= 1) return; const N = 60, pt = u => { const x = -160 + u * 1400, w = Math.sin(u * 5.2 + t * 3.2); return [x, 1440 + 150 * w - 120 * u, 120 + 30 * Math.cos(u * 5.2 + t * 3.2)]; };
  const band = (o, h, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= N; i++) { const u = lerp(z, a, i / N), [x, y, w] = pt(u); i ? g.lineTo(x, y + o - w * h) : g.moveTo(x, y + o - w * h); } for (let i = N; i >= 0; i--) { const u = lerp(z, a, i / N), [x, y, w] = pt(u); g.lineTo(x, y + o + w * h); } g.closePath(); g.fill(); };
  band(46, 1, '#1B1F56'); band(20, 1, '#E3B400'); band(0, 1, '#FFE600'); g.save(); g.fillStyle = '#FFF6A0'; for (let i = 0; i < 9; i++) { const u = (i / 9 + t * .55) % 1; if (u < z + .03 || u > a - .05) continue; const [x, y] = pt(u), [x2, y2] = pt(u + .05); g.save(); g.translate(x, y); g.rotate(Math.atan2(y2 - y, x2 - x)); rr(g, 0, -7, 74, 14, 7); g.fill(); g.restore(); } g.restore();
}
export function draw(g, t) {
  const p = foldPose(t), dark = clamp((t - b(21.85)) / (b(22.45) - b(21.85))); let q = travel(t);
  if (dark < 1) yellow(g, t);
  if (dark > 0) { if (dark >= 1) navy(g, t); else { const e = dark ** 2.2, rx = lerp(300, 1900, e), ry = lerp(80, 2300, e); g.save(); g.beginPath(); g.ellipse(PX, Y1 - 30, rx, ry, 0, 0, TAU); g.clip(); navy(g, t); g.restore(); } }
  if (t > b(22.9)) others(g, t, 0); if (t > b(23.1)) ribbon(g, t);
  if (dark >= 1) line(g, [['vira', b(22.4), { ...REG, color: '#fff' }], ['caixa.', b(22.62), { ...BIG, color: '#FFE600' }]], 440, t, { size: 190, tout: b(24.4) });
  else line(g, [['o', b(18.86), REG], ['que', b(18.93), REG], ['estava', b(19.03), BIG]], 372, t, { size: 130, tout: b(21.4), color: '#2D3277' }), line(g, [['na', b(19.42), REG], ['tela', b(19.55), BIG]], 510, t, { size: 130, tout: b(21.46), color: '#2D3277' });
  if (q) { drawBoxShadow(g, t, q); heroBox(g, q); seal(g, t); others(g, t, 1); return; }
  // dobra
  const m = ez(t, 18.7, 20.5), w = lerp(PW * S, BW, m), d = lerp(PH * S, BD, m), reach = ez(t, 18.95, 19.9), wall = clamp(spring(t - b(19.75), 1.35, .62), 0, 1.12), side = slam(t, SIDE, .3), fb = slam(t, FB, .26), lay = 1 - ez(t, 18.3, 19.3);
  const lift = Math.sin(Math.PI * ez(t, 18.3, 19.5)); soft(g, PX + 60 * lift, p.y + lerp(0, 40, m) + 50 * lift, lerp(420, 520, m), lerp(760, 170, m), dark > .6 ? DK : SH, .5 * (1 - .35 * lift) * ez(t, 18.3, 18.95));
  const P0 = cam(p), sh0 = 1 - ez(t, 18.3, 18.95); if (sh0 > 0) softShadow(g, { color: '#8a6a00', alpha: .32 * sh0, blur: 34, dx: 26, dy: 54 }, q => { warpEdge(q, P0, w, d, 0, '#8a6a00'); });
  const items = PROD.map((k, i) => {
    const c = CARDS[i], u = clamp((t - UP[i] + .2) / .32), st = backOut(u, 1.6), X = lerp((c.px - 430) * S, (i % 2 ? 1 : -1) * 118, m), Z = lerp((c.py - 900) * S, (i > 1 ? 1 : -1) * 92 + 10, m), hop = 90 * bump(t, UP[i] - .16, .4) + 430 * Math.sin(Math.PI * clamp((t - IN[i] + .42) / .42)), sink = clamp((t - IN[i] + .25) / .25), sz = TW[i] * S * lerp(1, 1.28, st) * lerp(1, .82, sink);
    return { z: P0(X, 0, Z)[2] + (st > .4 ? 40 : 0), draw: P => { if (side < .02) return; const [x, y] = P(X, 0, Z), sq = -kick(t - UP[i] - .2, .2, 3, 9); soft(g, x + 10, y + 4, sz * .4, sz * .13 * Math.sin(p.pitch), 'rgba(90,50,0,A)', .45 * st); spin(g, 's_' + k, [-.32, -.4, -.4, -.38][i] - p.yaw * .5 * st + .1 * drift(t, i, .3) * st, x, y - hop, { w: sz, ay: [.32, .27, .4, .44][i] * st, ...squash(sq) }); } };
  });
  const fade = 1 - ez(t, 19.9, 20.7), s = phoneState(t); s.thumb = () => { };
  if (reach > 0) drawFold(g, p, { w, d, wall, side, fb, reach, items, tapeP: ez(t, 22.05, 22.55), floor: P => { if (fade <= 0) return; g.save(); g.globalAlpha = fade; warp(g, phoneTex(s), (u, v) => P((u - 430) * w / PW, -2, (v - 900) * d / PH), 0, 0, PW, PH, 8, 12); g.restore(); } });
  else { const P = P0; for (let i = 5; i > 0; i--) warpEdge(g, P, w, d, i * 5); warp(g, phoneTex(s), (u, v) => P((u - 430) * w / PW, 0, (v - 900) * d / PH), 0, 0, PW, PH, 8, 12); for (const q of items.sort((a, c) => a.z - c.z)) q.draw(P); }
  const sl = t - b(22.72); if (sl > 0) { const u = clamp(sl / (SEAL - b(22.72))); drawSeal(g, p, 1 + .8 * (1 - u ** 2.4), clamp(u * 14)); }
  if (t < b(18.95)) picker(g, t);
  seal(g, t);
}
function seal(g, t) { if (t > SEAL) { const o = cam(foldPose(Math.min(t, GO)))(0, -BH * .4, BD / 2); burst(g, t, SEAL, o[0], o[1], { n: 14, seed: 4, power: 780, size: 30, spread: 130, cols: ['#FFE600', '#fff', '#3483FA'] }); }
}
function warpEdge(g, P, w, d, z, col) { g.beginPath(); const r = 98, cs = [[w / 2 - r, -d / 2 + r, -Math.PI / 2], [w / 2 - r, d / 2 - r, 0], [-w / 2 + r, d / 2 - r, Math.PI / 2], [-w / 2 + r, -d / 2 + r, Math.PI]]; let f = 1; for (const [cx, cz, a0] of cs) for (let i = 0; i <= 6; i++) { const a = a0 + i / 6 * Math.PI / 2, p = P(cx + Math.cos(a) * r, z, cz + Math.sin(a) * r); f ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]); f = 0; } g.closePath(); g.fillStyle = col ?? (z > 20 ? '#191a4e' : '#2b2c78'); g.fill(); }
function drawBoxShadow(g, t, q) { const e = clamp((t - GO) * 4); soft(g, q.x + 20, 1480, 330 * (1 - .3 * e), 70, DK, .6 * (1 - ez(t, 24, 24.8))); }
export function open(g, n) { g.drawImage(n, 0, 0); }
