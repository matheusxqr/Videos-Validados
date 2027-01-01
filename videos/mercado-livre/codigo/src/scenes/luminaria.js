// b10 a b12: "A luminaria." O mundo e sugado pra cupula, tudo escurece, e ela acende em b11.
import { W, H, bake, TAU, mixHex, layout } from '../lib/gfx.js';
import { clamp, lerp, prog, spring, kick, drift, cubicOut, cubicIn, bump, squash, rnd, inOut } from '../lib/ease.js';
import { b } from '../timeline.js';
import { play, sprite } from '../lib/sprites.js';
import { TIMES, lampPose, lampPoint, LAMP_VIEW, LAMP_ON } from '../poses.js';
import { soft, line, REG, BIG } from '../props/world.js';
import { shoe } from './tenis.js';
const T0 = b(10), ON = b(11), GY = 1470, LW = 880, K = LW / LAMP_VIEW.w, FEET = .355; let bg, cone;
/** Estado da luminaria na tela (a cafeteira continua com ela ao fundo). */
export function lampState(t) {
  const d = t - T0; let y = GY, sq = 0, rot = 0; if (d < 0) { const p = clamp((t - b(9.55)) / (T0 - b(9.55))); y = GY - 1900 * (1 - p ** 2.4); rot = .2 * (1 - p); sq = .1; } else sq = -kick(d, .3, 2.6, 9) - kick(t - ON, .05, 3.2, 7);
  const m = inOut(clamp((t - b(11.66)) / .5)), k = lerp(1, .54, m); return { x: lerp(400, 186, m), y: lerp(y, 1150, m), k, ...squash(sq), rot, m };
}
export function drawLamp(g, t, s = lampState(t)) {
  const d = t - T0; if (t < b(9.55)) return; soft(g, s.x + 10 * s.k, s.y + 4, 260 * s.k, 34 * s.k, s.m > .5 ? 'rgba(150,105,0,A)' : 'rgba(8,10,40,A)', .7 * clamp(1 - (GY - s.y) / 900 * (1 - s.m)));
  const L = d > 1.4 ? 'h_lumf' : 'h_lum'; play(g, L, TIMES[L], Math.max(0, d), s.x, s.y + 18 * s.k, { w: LW * s.k, sx: s.sx, sy: s.sy, rot: s.rot, ay: FEET });
}
/** Boca da cupula na tela. */
export function mouth(t, s = lampState(t)) { const q = lampPose(Math.max(0, t - T0)), H2 = LAMP_VIEW.h, at = p => { const [x, y] = lampPoint(q, p); return [s.x + x * K * s.k, s.y + 18 * s.k + (y - FEET * H2) * K * s.k]; }; const m = at([...q.mid, 0]), a = at([...q.apex, 0]); return { m, a, ang: Math.atan2(m[1] - a[1], m[0] - a[0]), len: Math.hypot(m[0] - a[0], m[1] - a[1]) }; }
export function draw(g, t) {
  bg ??= bake(W, H, .5, c => { const l = c.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#171A4B'); l.addColorStop(.745, '#22276A'); l.addColorStop(.7452, '#1A1E56'); l.addColorStop(1, '#101339'); c.fillStyle = l; c.fillRect(0, 0, W, H); });
  g.drawImage(bg, 0, 0, W, H); const on = t >= ON ? spring(t - ON, 5, .5) : 0, s = lampState(t), { m, ang } = mouth(t, s), fl = t >= ON ? 1 + .1 * Math.exp(-(t - ON) * 9) : 0;
  // janela apagada ao fundo: da profundidade ao escuro
  g.save(); g.globalAlpha = .5 + .5 * on; g.fillStyle = '#262C78'; for (const [x, y] of [[690, 640], [870, 640], [690, 870], [870, 870]]) { g.fillRect(x + 6 * drift(t, 1, .2), y, 160, 210); } g.fillStyle = '#4A52B4'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(700 + 320 * rnd(i, 5), 660 + 400 * rnd(i, 6), 3 + 2.5 * rnd(i, 7) * (1 + .5 * Math.sin(t * 5 + i * 2)), 0, TAU); g.fill(); } g.restore();
  if (on > 0) {
    soft(g, m[0], m[1], 700 * fl, 700 * fl, 'rgba(255,210,70,A)', .42 * on);
    // facho
    const R = 1900, half = .43 * clamp(on, 0, 1.15), c = g.createRadialGradient(m[0], m[1], 30, m[0], m[1], 1350); c.addColorStop(0, 'rgba(255,232,140,.95)'); c.addColorStop(.25, 'rgba(255,214,84,.62)'); c.addColorStop(.62, 'rgba(246,206,60,.42)'); c.addColorStop(1, 'rgba(240,200,50,.22)');
    const w0 = 100 * K * s.k; for (const [hh, a] of [[half * 1.14, .3], [half, .75]]) { g.save(); g.globalAlpha = a * fl; g.globalCompositeOperation = 'lighter'; g.fillStyle = c; g.beginPath(); const nx = -Math.sin(ang), ny = Math.cos(ang), bx = m[0], by = m[1]; g.moveTo(bx + nx * w0, by + ny * w0); g.lineTo(bx + nx * w0 + Math.cos(ang + hh) * R, by + ny * w0 + Math.sin(ang + hh) * R); g.lineTo(bx - nx * w0 + Math.cos(ang - hh) * R, by - ny * w0 + Math.sin(ang - hh) * R); g.lineTo(bx - nx * w0, by - ny * w0); g.fill(); g.restore(); }
    const D = (GY + 60 - m[1]) / Math.max(.3, Math.sin(ang)), px = m[0] + Math.cos(ang) * D; soft(g, px, GY + 70, 640, 130, 'rgba(255,232,110,A)', .95 * clamp(on)); soft(g, px, GY + 66, 330, 66, 'rgba(255,250,210,A)', .8 * clamp(on));
    for (let i = 0; i < 26; i++) { const r = 160 + 900 * ((rnd(i, 1) + (t - ON) * .11 * (.5 + rnd(i, 2))) % 1), a = ang + (rnd(i, 3) - .5) * .72, x = m[0] + Math.cos(a) * r + 14 * drift(t, i, .3), y = m[1] + Math.sin(a) * r - 26 * (t - ON); g.globalAlpha = .85 * clamp(on) * (.35 + .65 * Math.abs(Math.sin(t * 2.2 + i))); g.fillStyle = '#FFF9D8'; g.beginPath(); g.arc(x, y, 2.6 + 5 * rnd(i, 4), 0, TAU); g.fill(); } g.globalAlpha = 1;
  }
  line(g, [['A', b(10), REG], ['luminária.', b(10.2), BIG]], 440, t, { size: 172, tout: b(11.42), color: '#6A73D6', swap: { t: ON, color: '#FFE600' } });
  if (t >= b(10.12) && t < b(11.6)) drawLamp(g, t);
}
export function open(g, next, t, p) { // a cena anterior encolhe pra dentro da cupula
  const a = clamp((t - b(9.66)) / (b(10.1) - b(9.66))), e = 1 - (a < .5 ? 4 * a ** 3 : 1 - (-2 * a + 2) ** 3 / 2), s = lampState(t), cx = lerp(s.x, 540, e), cy = lerp(1300, 1080, e), rx = 1500 * e, ry = 1500 * e ** 1.15;
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.clip('evenodd'); g.drawImage(next, 0, 0); g.restore();
  if (e > .002 && e < .999) { g.strokeStyle = '#FFE600'; g.lineWidth = 40 * Math.sin(Math.PI * clamp(e)) ** .5; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.stroke(); }
  shoe(g, t); drawLamp(g, t);
}
