// b31 a 22 s: as caixas empilham, as maos se apertam em b36 e viram o logo; "mercado livre" bate em b39.
import { W, H, rr, look, TAU, softShadow, grad, canvas } from '../lib/gfx.js';
import { clamp, lerp, kick, drift, smooth, spring, cubicOut, cubicIn, bump, inOut, squash, rnd, expoOut } from '../lib/ease.js';
import { b } from '../timeline.js';
import { yellow, soft, line, REG, BIG } from '../props/world.js';
import { drawBox, centered, BH } from '../props/box3d.js';
import { paintLogo, paintShake, paintHandL, paintHandR } from '../props/handshake.js';
import { twinkle, burst } from '../props/fx.js';
const CL = b(36), END = b(39), OV = b(36.75), GY = 1640, S = .54, STEP = BH * S * Math.cos(.2) + 4;
const PILE = [[540, 0, 31, 'papelao', -.2], [202, 0, 31.5, 'amarelo', .3], [878, 0, 32, 'papelao', .22], [370, 1, 32.5, 'papelao', .1], [712, 1, 33, 'amarelo', -.28]].map(([x, l, n, c, yaw], i) => ({ x, l, t: b(n), c, yaw, i }));
// fileira de tras: duas colunas nas pontas, encorpam a pilha sem subir ate a frase
const BACK = [[92, 0, 32.25, 'papelao', .5], [992, 0, 32.75, 'amarelo', -.5], [104, 1, 33.25, 'amarelo', -.25], [982, 1, 33.5, 'papelao', .4]].map(([x, l, n, c, yaw], i) => ({ x, l, t: b(n), c, yaw, i })), BK = .44, BY = GY - 74;
const BEATS = [31, 32, 33, 34, 35, 36, 37, 38, 39].map(b), pulse = t => BEATS.reduce((a, q) => a + bump(t, q, .3), 0), hops = [[b(34), 18], [b(35), 24], [CL, 34], [END, 62]];
export { GY, S, cam as camF };
const cam = t => { const [z, x, y] = smooth(t, [[b(30.9), [2.3, 0, 445]], [b(31.08), [2.26, 0, 440]], [b(31.6), [1.66, -92, 345]], [b(32.1), [1.34, 48, 235]], [b(32.6), [1.2, -14, 165]], [b(33.1), [1.1, 14, 90]], [b(33.8), [1, 0, 0]], [CL, [1, 0, 0]], [END, [1, 0, 0]], [22, [1.02, 0, 0]]]); return { z: z + .016 * bump(t, CL, .3) + .02 * bump(t, END, .3), x: x + 4 * drift(t, 3, .25), y: y + 5 * drift(t, 7, .22) + PILE.reduce((a, q) => a + kick(t - q.t, 11, 5, 9), 0) + kick(t - END, 14, 5, 9), r: .004 * drift(t, 5, .2) }; };
// Chuva de caixas fora de foco: desenhada num canvas pequeno e ampliada (o desfoque sai quase de graca).
const lay = [];
function blurred(g, i, div, blur, tint, paint) {
  const P = 60, c = lay[i] ??= canvas((W + 2 * P) / div, (H + 2 * P) / div), d = lay[i + 2] ??= canvas((W + 2 * P) / div, (H + 2 * P) / div), q = c.g; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, c.width, c.height); q.setTransform(1 / div, 0, 0, 1 / div, P / div, P / div); paint(q);
  if (tint) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = tint; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'source-over'; }
  d.g.setTransform(1, 0, 0, 1, 0, 0); d.g.clearRect(0, 0, d.width, d.height); d.g.filter = `blur(${blur / div}px)`; d.g.drawImage(c, 0, 0); d.g.filter = 'none'; g.drawImage(d, -P, -P, W + 2 * P, H + 2 * P);
}
// [comeca, x, tamanho]: caem atras do horizonte
const RAIN = [[15.62, 250, .3], [15.74, 820, .36], [15.88, 470, .24], [16.0, 960, .27], [16.1, 130, .36], [16.24, 690, .3], [16.36, 340, .25], [16.48, 900, .38], [16.62, 170, .3], [16.74, 600, .26], [16.86, 1000, .32], [16.98, 330, .37], [17.12, 780, .28], [17.24, 90, .3], [17.36, 520, .35], [17.5, 930, .29], [17.64, 270, .27], [17.78, 700, .33], [17.94, 60, .32], [18.08, 1010, .3], [18.2, 420, .24], [18.3, 130, .3], [18.42, 880, .27], [18.52, 620, .22], [18.64, 300, .28], [18.74, 980, .3]];
const NEAR = [[16.72, .44, 1210, 1.0, 'amarelo'], [17.26, .44, -130, 1.1, 'papelao'], [17.86, .46, 1215, 1.05, 'amarelo']];
function rainBack(g, t) {
  if (t > 20.3) return; const c = cam(t), hit = pulse(t);
  blurred(g, 0, 3, 7, 'rgba(255,222,40,.3)', q => { look(q, { x: c.x, y: c.y * .5, z: c.z, r: 0 }, .3); RAIN.forEach(([t0, x, s], i) => { const p = (t - t0) / (1.75 - s); if (p <= 0 || p >= 1) return; drawBox(q, centered({ x: x + 16 * drift(t, i, .3), y: -240 + 2050 * (p * .75 + .25 * p * p) - 30 * hit, s: s * (1 + .1 * hit), pitch: .35 + .4 * Math.sin(t * 2.1 + i), yaw: i * 1.7 + t * (i % 2 ? 2.2 : -2), roll: .5 * Math.sin(t * 1.9 + i * 2) }), { col: i % 3 === 1 ? 'amarelo' : 'papelao', n: 2 }); }); });
}
function rainFront(g, t) {
  const on = NEAR.filter(([t0, d]) => t > t0 && t < t0 + d); if (!on.length) return;
  blurred(g, 1, 6, 20, null, q => on.forEach(([t0, d, x, s, col]) => { const p = (t - t0) / d; drawBox(q, centered({ x: x + (x > 540 ? -40 : 40) * p, y: lerp(-620, 2560, p * .8 + .2 * p * p), s, pitch: .3 + .7 * p, yaw: .5 + 1.5 * p, roll: (x > 540 ? -.5 : .5) * (.4 + p) }), { col, n: 3 }); }));
}
function backRow(g, t) {
  for (const q of BACK) { const n = clamp(1 - (q.t - t) / .3); if (n > 0 && !q.l) soft(g, q.x + 14, BY + 10, 220, 46, 'rgba(120,72,0,A)', .9 * n); }
  for (const q of BACK) {
    const p = clamp((t - q.t + .4) / .4); if (p <= 0) continue; let y = BY - q.l * (BH * BK * Math.cos(.2) + 3), sq = 0, roll = 0;
    if (t < q.t) { y -= 1700 * (1 - p ** 2.1); roll = (q.i % 2 ? .4 : -.4) * (1 - p); sq = .1 * p; } else sq = -kick(t - q.t, .24, 2.7, 9);
    for (const o of BACK) if (o.i === q.i + 2 && t > o.t) sq -= kick(t - o.t, .12, 2.9, 8);
    for (const [T, h] of hops) { const d = t - T - .05 - q.l * .035; y -= (h * .7 + 12 * q.l) * bump(d, 0, .3); sq -= kick(d - .3, .1 * h / 62, 2.9, 9); }
    drawBox(g, { x: q.x, y, s: BK, pitch: .2, yaw: q.yaw + .04 * drift(t, q.i + 9, .2) + (t < q.t ? -2.2 * (1 - p) : 0), roll, ...squash(clamp(sq, -.3, .3)) }, { col: q.c, n: 4 });
  }
}
function pile(g, t) {
  for (const q of PILE) if (t < q.t + 5) { const n = clamp(1 - (q.t - t) / .3); if (n > 0 && !q.l) soft(g, q.x + 20, GY + 14, 295, 64, 'rgba(120,72,0,A)', .95 * n); }
  for (const q of PILE) {
    const p = clamp((t - q.t + .42) / .42); if (p <= 0) continue; let y = GY - q.l * STEP, sq = 0, roll = 0, x = q.x, yaw = q.yaw + .04 * drift(t, q.i, .2);
    if (t < q.t) { y -= 1750 * (1 - p ** 2.1); roll = (q.i % 2 ? .5 : -.5) * (1 - p); yaw += 2.6 * (1 - p); sq = .1 * p; } else sq = -kick(t - q.t, .28, 2.7, 9);
    for (const o of PILE) if (o.i > q.i && t > o.t) { const d = t - o.t, near = Math.abs(o.x - q.x) < 260 && o.l > q.l; if (near) sq -= kick(d, .12, 2.9, 8); else if (!q.l && !o.l || q.l && o.l) x += Math.sign(q.x - o.x) * kick(d, 26, 2.2, 6); roll += kick(d, .035, 2.4, 6) * Math.sign(q.x - o.x || 1); }
    for (const [T, h] of hops) { const d = t - T - q.l * .035 - .012 * q.i, m = Math.min(1, h / 34); y -= (h + 22 * q.l * m) * bump(d, 0, .3); sq -= kick(d - .3, .12 * m, 2.9, 9); roll += kick(d, .05 * m * (q.i % 2 ? 1 : -1), 2.2, 6); }
    drawBox(g, { x, y, s: S, pitch: .2, yaw, roll, ...squash(clamp(sq, -.3, .3)) }, { col: q.c, n: 4 });
  }
}
const logoAt = t => { const m = inOut(clamp((t - b(37.35)) / .4)), bt = -kick(t - CL, .06, 3, 7) + kick(t - END, .05, 3, 7) + .008 * drift(t, 2, .5); return { x: 540, y: lerp(620, 555, m), w: 775 * lerp(1, .86, m) * (1 + bt) }; };
function hands(g, t) {
  if (t < b(34.4)) return; const q = logoAt(t), k = q.w / 248 * .64, at = (f, o = {}) => { g.save(); g.translate(q.x, q.y); g.scale(k, k); f(g, o); g.restore(); };
  const close = clamp((t - OV) / (b(37.4) - OV)), ew = lerp(2700, q.w, inOut(close) ** .8), eh = ew / 1.55, dt = t - CL, sh = dt > 0 ? { y: 24 * Math.exp(-dt * 2.2) * Math.sin(dt * 15.5) * clamp((b(37) - t) * 4), r: .05 * Math.exp(-dt * 2.2) * Math.sin(dt * 15.5) * clamp((b(37) - t) * 4) } : { y: 0, r: 0 };
  if (close >= 1) { softShadow(g, { color: '#8a6a00', alpha: .26 * clamp((t - b(37.4)) * 5), blur: 30, dx: 14, dy: 34 }, s => { s.beginPath(); s.ellipse(q.x, q.y, q.w * .49, q.w * .315, 0, 0, TAU); s.fill(); }); paintLogo(g, { cx: q.x, cy: q.y, w: q.w, bg: '#FFE600' }); return; }
  g.save(); if (close > 0) { g.beginPath(); g.ellipse(q.x, q.y, ew * .49, eh * .4845, 0, 0, TAU); g.clip(); }
  const pose = (c, dx, dy, r) => { c.translate(dx, dy); c.rotate(r); c.translate(-274, -336); };
  if (t < CL) { // dois avancos (b35 e b35,5), antecipacao curta e aperto em b36
    const ad = (a, z) => inOut(clamp((t - b(a)) / (b(z) - b(a)))), last = clamp((t - b(35.66)) / (CL - b(35.66))), d2 = lerp(360 - 205 * ad(34.45, 35) - 85 * ad(35.08, 35.5) - 16 * clamp((t - b(35)) / (b(35.6) - b(35))) + 26 * ad(35.52, 35.76), -32, last ** 2.2), wob = 7 * Math.sin(t * 6.4), rr2 = .05 * Math.sin(t * 4.2) * (1 - last);
    for (const [f, s, ph] of [[paintHandL, -1, 0], [paintHandR, 1, 1.4]]) { const y = wob * Math.cos(ph) + 9 * Math.sin(t * 5 + ph) * (1 - last); softShadow(g, { color: '#8a6a00', alpha: .22, blur: 24, dx: 14, dy: 40 }, c => { c.save(); c.translate(q.x, q.y); c.scale(k, k); pose(c, s * d2, y, rr2 * s); f(c, { shadow: '#8a6a00' }); c.restore(); }); at(c => { pose(c, s * d2, y, rr2 * s); f(c); }); }
  } else { const pop = 1 + .1 * Math.exp(-dt * 11); softShadow(g, { color: '#8a6a00', alpha: .22 * (1 - close), blur: 24, dx: 14, dy: 40 }, c => { c.save(); c.translate(q.x, q.y); c.scale(k, k); pose(c, 0, sh.y, sh.r); paintShake(c, { shadow: '#8a6a00' }); c.restore(); }); at(c => { c.scale(pop, 2 - pop); pose(c, 0, sh.y, sh.r); paintShake(c); }); }
  g.restore();
  if (close > 0) { g.strokeStyle = '#2D3277'; g.lineWidth = lerp(120, 4.6 * q.w / 248, cubicOut(close)); g.beginPath(); g.ellipse(q.x, q.y, ew * .49, eh * .4845, 0, 0, TAU); g.stroke(); }
}
function ground(g, dy = 0) { g.fillStyle = grad(g, 0, GY - 110, 0, H, [[0, '#FFD400'], [1, '#F4B900']]); g.beginPath(); g.ellipse(540, H + 560 + dy, 1500, 940, 0, 0, TAU); g.fill(); }
/** Dentro da luz da porta: a chuva de caixas ja cai la dentro e o chao sobe (a caixa 1 voa na cena da porta e cai em b31). */
export function prelude(g, t) {
  rainBack(g, t); g.save(); look(g, cam(t), 1); ground(g, 1000 * (1 - inOut(clamp((t - b(30.35)) / (b(30.95) - b(30.35)))))); g.restore();
}
export function draw(g, t) {
  const c = cam(t); yellow(g, t); g.save(); look(g, c, 1);
  g.fillStyle = 'rgba(255,255,255,.3)'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .05, k = clamp(spring(t - b(31), 1.2, .8)) * (1 + .1 * pulse(t)); g.beginPath(); g.moveTo(540 + Math.cos(a - .09) * 330 * k, 600 + Math.sin(a - .09) * 330 * k); g.lineTo(540 + Math.cos(a - .085) * 1500 * k, 600 + Math.sin(a - .085) * 1500 * k); g.lineTo(540 + Math.cos(a + .085) * 1500 * k, 600 + Math.sin(a + .085) * 1500 * k); g.lineTo(540 + Math.cos(a + .09) * 330 * k, 600 + Math.sin(a + .09) * 330 * k); g.fill(); }
  g.restore(); rainBack(g, t); g.save(); look(g, c, 1); ground(g); burst(g, t, CL, 540, 600, { n: 18, seed: 9, power: 1250, size: 34, spread: 330, cols: ['#2D3277', '#3483FA', '#fff'] }); burst(g, t, END, 540, 860, { n: 22, seed: 12, power: 1500, size: 30, spread: 420, sy: .55, cols: ['#fff', '#FFF6B8'] }); burst(g, t, END, 540, 520, { n: 14, seed: 5, power: 1150, size: 32, arc: -Math.PI, spread: 390, sy: .55, grav: 260, cols: ['#3483FA', '#fff', '#2D3277'] });
  hands(g, t); for (const q of PILE) if (!q.l) burst(g, t, q.t, q.x, GY - 6, { n: 9, seed: q.i + 2, power: 430, size: 22, arc: -Math.PI, spread: 90, sy: .3, life: .5, cols: ['#fff', '#FFF3A0'] }); backRow(g, t); pile(g, t);
  const push = inOut(clamp((t - END + .34) / .26)) + kick(t - END, .22, 3, 8); line(g, [['Tudo', b(37.5), BIG], ['em', b(37.72), REG], ['um', b(37.84), REG], ['só', b(37.96), BIG], ['lugar', b(38.1), BIG]], 932 + 104 * push, t, { size: 86, color: '#2D3277' });
  line(g, [['mercado livre', END - .1, { style: 'slam', weight: 800, dur: .3 }]], 916, t, { size: 146, color: '#2D3277' });
  [[150, 420, 46], [930, 400, 60], [120, 800, 34], [968, 760, 40], [860, 262, 30]].forEach(([x, y, r], i) => { twinkle(g, t, END + .02 + i * .07, x, y, r * 1.4, '#fff', .7); twinkle(g, t, END + .55 + i * .11, 1080 - x, y > 700 ? y - 130 : y + 40, r, '#fff', .8); });
  g.restore(); rainFront(g, t);
}
export function open(g, n) { g.drawImage(n, 0, 0); }
