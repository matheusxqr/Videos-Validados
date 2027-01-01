// Fundos e textos comuns.
import { bake, W, H, grad, word, layout, TAU } from '../lib/gfx.js';
import { drift, clamp } from '../lib/ease.js';
import { COLORS as C } from '../brand.js';
let yb, nb, blob = {};
/** Amarelo da marca com luz de janela suave, sempre em deriva. */
export function yellow(g, t, { dx = 0, dy = 0 } = {}) {
  yb ??= bake(1400, 2300, .5, c => {
    const r = c.createRadialGradient(520, 800, 100, 640, 1050, 1500); r.addColorStop(0, '#FFEC3A'); r.addColorStop(.5, '#FFE600'); r.addColorStop(1, '#F8D200'); c.fillStyle = r; c.fillRect(0, 0, 1400, 2300);
    c.save(); c.rotate(-.5); c.filter = 'blur(16px)'; for (const [x, w, a] of [[-140, 210, .2], [130, 110, .16], [420, 420, .15]]) { c.fillStyle = `rgba(255,250,170,${a})`; c.fillRect(x, -300, w, 3600); } c.restore();
  }); g.drawImage(yb, -160 + 46 * drift(t, 3, .12) + dx, -190 + 40 * drift(t, 7, .1) + dy, 1400, 2300);
}
export function navy(g, t) {
  nb ??= bake(1400, 2300, .5, c => { const r = c.createRadialGradient(700, 1050, 100, 700, 1100, 1450); r.addColorStop(0, '#363C8E'); r.addColorStop(.55, '#2D3277'); r.addColorStop(1, '#252A66'); c.fillStyle = r; c.fillRect(0, 0, 1400, 2300); });
  g.drawImage(nb, -160 + 30 * drift(t, 3, .12), -190 + 30 * drift(t, 7, .1), 1400, 2300);
}
/** Mancha macia (sombra de contato, brilho). */
export function soft(g, x, y, rx, ry, color, a = 1) {
  if (a <= .003 || rx <= 0) return; const s = blob[color] ??= bake(128, 128, 1, c => { const r = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 8; i++) { const p = i / 8, v = (1 - p * p) ** 2; r.addColorStop(p, color.replace('A)', v.toFixed(3) + ')')); } c.fillStyle = r; c.fillRect(0, 0, 128, 128); });
  g.save(); g.globalAlpha *= clamp(a); g.drawImage(s, x - rx, y - ry, rx * 2, ry * 2); g.restore();
}
export const SH = 'rgba(150,105,0,A)', DK = 'rgba(16,18,60,A)', GL = 'rgba(255,236,120,A)', WH = 'rgba(255,255,255,A)';
/** Linha centrada com varias palavras: [[palavra, entrada, opcoes], ...]. */
export function line(g, list, y, t, { size = 120, tout = 1e9, x = W / 2, ...o } = {}) {
  const gap = size * .25, q = list.map(([s, , e]) => layout(g, s, size, { track: -size * .025, ...o, ...e }).w), tot = q.reduce((a, b) => a + b, 0) + gap * (list.length - 1); let cx = x - tot / 2;
  list.forEach(([s, tin, e], i) => { word(g, s, cx, y, t, tin, { size, tout, track: -size * .025, ...o, ...e }); cx += q[i] + gap; });
}
export const REG = { weight: 500, style: 'rise' }, BIG = { weight: 800, style: 'rise', step: .022 };
