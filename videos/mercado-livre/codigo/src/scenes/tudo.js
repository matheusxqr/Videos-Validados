// b14.3 a b18.3: "Tudo num lugar so." Os quatro orbitam o celular, mergulham nos cartoes e a seta escolhe todos.
import { W, H, rr } from '../lib/gfx.js';
import { clamp, lerp, kick, drift, smooth, spring, cubicOut, bump, inOut, backOut, prog } from '../lib/ease.js';
import { b } from '../timeline.js';
import { spin, sprite, play } from '../lib/sprites.js';
import { TIMES } from '../poses.js';
import { yellow, soft, SH, line, REG, BIG } from '../props/world.js';
import { drawPhone, drawCursor, CARDS, PROD, CART } from '../props/ui.js';
import { ring } from '../props/fx.js';
import { TW } from './busca.js';
import { cafeWas, counter } from './cafeteira.js';
import { lampState } from './luminaria.js';
export const S = .72, PX = 540, PY = 1130, LAND = [16, 16.25, 16.5, 16.75].map(b), TAP = [17, 17.33, 17.67, 18].map(b), DUR = .36, Y0 = [-.32, -.4, -.4, -.38];
export function pose(t) {
  const u = spring(t - b(14.42), 1.45, .74), hy = LAND.reduce((a, l) => a + kick(t - l, 1, 2.8, 8), 0) + .5 * TAP.reduce((a, l) => a + kick(t - l, 1, 3, 9), 0), f = 1 - inOut(clamp((t - b(17.6)) / (b(18.25) - b(17.6))));
  return { x: PX, y: PY + 1700 * (1 - u) + 11 * hy, s: S, ry: (smooth(t, [[b(14.4), -.75], [b(15.6), .2], [b(16.6), -.13], [b(17.4), .1]]) + .03 * drift(t, 3, .3)) * f, rx: (.1 - .025 * hy) * f, rz: (-.06 * Math.exp(-(t - b(14.4)) * 3) + .012 * drift(t, 5, .25)) * f };
}
const unit = (P, i) => { const c = CARDS[i]; return P(c.px - 430, c.py - 900); };
const proj = (q) => { const cx = Math.cos(q.rx), sx = Math.sin(q.rx), cy = Math.cos(q.ry), sy = Math.sin(q.ry), cz = Math.cos(q.rz), sz = Math.sin(q.rz); return (u, v) => { const y1 = v * cx, z1 = v * sx, x2 = u * cy + z1 * sy, z2 = -u * sy + z1 * cy, k = q.s * 2600 / (2600 - z2); return [q.x + (x2 * cz - y1 * sz) * k, q.y + (x2 * sz + y1 * cz) * k]; }; };
const PH0 = [2.5, .55, 3.5, 5.6], YO = [-300, 250, -60, 60], WS = [390, 400, 380, 330];
/** Produto i: posicao, largura, profundidade (>0 = na frente do celular). */
function orbit(t, i) {
  const a = PH0[i] - 1.75 * (t - b(15)) * -1, z = Math.sin(a), bt = bump(t, b(15), .3) + bump(t, b(15.5), .3), en = clamp((t - b(14.3) - i * .02) / .52), e = 1 - (1 - en) ** 2.6 * (1 + 1.1 * en), o = { x: 540 + 400 * Math.cos(a), y: 1090 + YO[i] + 120 * z + 12 * drift(t, i, .4), w: WS[i] * (1 + .2 * z) * (1 + .05 * bt), z };
  const L = lampState(b(14.3)), s0 = [{ x: -420, y: 1500, w: 560 }, { x: 1560, y: 900, w: 560 }, { x: L.x, y: L.y - 181.5, w: 535 }, { x: cafeWas.x, y: cafeWas.y, w: cafeWas.w }][i], dy = Math.max(0, t - b(14.3) - (i < 2 ? 0 : .3)), yaw1 = Y0[i] + .9 * (i < 2 ? dy : dy * dy / (dy + .25)) * (i % 2 ? 1 : -1) + (i === 3 ? .17 * (1 - inOut(clamp(dy / .7))) : 0);
  const q = { x: lerp(s0.x, o.x, e), y: lerp(s0.y, o.y, e) - 90 * Math.sin(Math.PI * en), w: lerp(s0.w, o.w, e), z, e: en, yaw: yaw1, rot: .08 * Math.sin(a * 1.3 + i) * en };
  const p = clamp((t - LAND[i] + DUR) / DUR); if (p > 0) { const P = proj(pose(LAND[i])), [cx, cy] = unit(P, i), f = p ** 2 * (1.7 - .7 * p); q.x = lerp(q.x, cx, f) + (i % 2 ? 60 : -60) * Math.sin(Math.PI * p); q.y = lerp(q.y, cy, f) - 150 * Math.sin(Math.PI * p); q.w = lerp(q.w, TW[i] * S, f); q.z = 1; const k = Math.round((q.yaw - Y0[i]) / (2 * Math.PI)) * 2 * Math.PI + Y0[i]; q.yaw = lerp(q.yaw, k, f); q.rot *= 1 - f; }
  return q;
}
const depth = (t, i) => i === 3 && t < b(14.7) ? 2 : orbit(t, i).z; // a cafeteira ja estava na frente da luminaria: so troca de plano depois que as duas se separam
function crowd(g, t, front) {
  const L = lampState(b(14.3)), WAS = { 2: [L.x + 10 * L.k, L.y + 4, 260 * L.k, 34 * L.k, .7, 'rgba(150,105,0,A)'], 3: [690, 1490, 380, 66, .75, 'rgba(150,95,0,A)'] };
  for (const i of [0, 1, 2, 3].sort((a, c) => depth(t, a) - depth(t, c))) {
    if (t >= LAND[i]) continue; const q = orbit(t, i); if ((depth(t, i) > 0) !== front) continue; const o = WAS[i], m = o ? inOut(clamp(q.e / .5)) : 1, sh = [q.x + 34, q.y + q.w * .5, q.w * .38, q.w * .1].map((v, j) => o ? lerp(o[j], v, m) : v); soft(g, ...sh, SH, .34 * m); if (m < 1) soft(g, ...sh, o[5], o[4] * (1 - m));
    const k = clamp((q.e - .3) / (i === 2 ? .06 : .16)), n = clamp(q.e / .3), u = q.w / 600; /* a luminaria grande chega na pose da miniatura antes da troca */ if (i === 3 && k < 1) play(g, 'h_cafe', TIMES.h_cafe, 9, q.x, q.y, { w: q.w * 542 / 600, rot: q.rot }); if (i === 2 && k < 1) sprite(g, 'h_lumf', 0, q.x - 10 * u * n, q.y + (40 * n - 22) * u, { w: 533 * u * (1 - .095 * n), rot: q.rot - .03 * n });
    if (i < 2 || k > 0) spin(g, 's_' + PROD[i], q.yaw, q.x, q.y, { w: q.w, rot: q.rot, a: i < 2 ? 1 : k });
  }
}
export function phoneState(t) {
  return { n: 99, cards: CARDS.map((_, i) => { const q = kick(t - LAND[i], 1, 3, 9), on = clamp((t - TAP[i]) / .1), up = bump(t, TAP[i] - .03, .3); return { k: 1 + .035 * up, sx: 1 + .07 * q, sy: 1 - .09 * q, dy: 12 * q - 8 * up, ring: on, cart: on ? backOut(on, 2) : 0 }; }),
    thumb: (g, i) => { if (t < LAND[i]) return; const q = kick(t - LAND[i], 1, 3.2, 9) + .7 * kick(t - TAP[i], 1, 3.2, 9); spin(g, 's_' + PROD[i], Y0[i] + .16 * drift(t, i * 3 + 1, .32) * clamp((b(18.3) - t) * 3), 0, -49 + 8 * q, { w: TW[i], sx: 1 + .14 * q, sy: 1 - .17 * q }); } };
}
export function draw(g, t) {
  yellow(g, t);
  crowd(g, t, false); const q = pose(t), P = drawPhone(g, q, phoneState(t), { shadow: .32 }); crowd(g, t, true);
  line(g, [['Tudo', b(14.7), BIG], ['num', b(14.95), REG], ['lugar', b(15.1), REG], ['só.', b(15.3), BIG]], 372, t, { size: 112, tout: b(16.7), color: '#2D3277' });
  picker(g, t, P);
}
/** Frase "Ai voce escolhe..." e a seta: seguem vivas por cima do comeco da cena da caixa. */
export function picker(g, t, P = proj(pose(b(18.3)))) {
  line(g, [['Aí', b(17), REG], ['você', b(17.08), REG], ['escolhe...', b(17.2), BIG]], 372, t, { size: 112, tout: b(18.36), color: '#2D3277' });
  if (t > b(16.5) && t < b(18.7)) { const at = i => { const c = CARDS[i]; return P(c.x + CART[0] - 430 + 3, c.y + CART[1] - 900 + 3); }, k = TAP.map((q, i) => [q, [...at(i), 0]]); const [x, y, r] = smooth(t, [[b(16.5), [1200, 1700, .5]], ...k, [b(18.12), [...at(3), 0]], [b(18.6), [1260, 1900, .5]]]);
    TAP.forEach((q, i) => ring(g, t, q, ...at(i), { r0: 22, r1: 84, d: .26, color: '#3483FA', lw: 18 })); drawCursor(g, x, y, .92 * (1 - .15 * TAP.reduce((a, q) => a + bump(t, q - .04, .16), 0)), r); }
}
export function open(g, next, t, p) { // o tampo amarelo sobe e e o fundo da proxima cena
  const e = clamp((t - b(14.3)) / (b(14.86) - b(14.3))), q = e * e * (3 - 2 * e), y = lerp(1085, -120, q); crowd(g, t, false);
  if (e >= 1) g.drawImage(next, 0, 0); else { g.save(); counter(g, y, 1 + 2 * Math.sin(Math.PI * e)); g.clip(); g.drawImage(next, 0, 0); g.restore(); } crowd(g, t, true);
}
