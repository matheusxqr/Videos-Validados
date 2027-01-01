// Celular 3D inteiro (frente, lateral e costas). Origem no centro. A tela e pintada por quadro e deformada.
import { COLORS as C, drawSymbol } from '../brand.js';
import { canvas, bake, rr, fillRR, grad, warp, planeRR, projector, softShadow } from '../lib/gfx.js';
export const PH = { w: 640, h: 1320, r: 104, bez: 20 };
const TH = 62; let scr, back;
export function phone(g, pose, paint, shadow) {
  const P = projector({ f: 3400, ...pose }), { w, h, r, bez } = PH, front = Math.cos(pose.ry ?? 0) * Math.cos(pose.rx ?? 0) > 0;
  const out = (q, z = 0, e = 0) => planeRR(q, P, -w / 2 - e, -h / 2 - e, w + 2 * e, h + 2 * e, r + e, z, 10);
  if (shadow) softShadow(g, shadow, q => { q.beginPath(); out(q, -TH / 2); q.fill(); });
  const side = Math.abs(Math.sin(pose.ry ?? 0)) > .8, N = side ? 44 : 12;                // de lado: mais camadas e sem furo no meio
  for (let k = 0; k <= N; k++) {
    const z = -(front ? N - k : k) / N * TH, m = -z / TH;
    g.beginPath(); out(g, z, m > .1 && m < .9 ? 4 : 1); if (!side) planeRR(g, P, -w / 2 + 60, -h / 2 + 60, w - 120, h - 120, 50, z, 3); g.fillStyle = m < .12 || m > .88 ? '#F0D9B0' : m > .4 && m < .6 ? '#A98656' : '#7C5A33'; g.fill('evenodd');
  }
  g.save(); g.beginPath(); out(g, front ? 0 : -TH); g.clip();
  const nu = Math.min(28, 8 + Math.ceil(Math.abs(Math.sin(pose.ry ?? 0)) * 26));
  if (front) {
    scr ??= canvas(w, h); const q = scr.g; q.save(); q.fillStyle = '#0D0805'; q.fillRect(0, 0, w, h); rr(q, bez, bez, w - 2 * bez, h - 2 * bez, r - bez); q.clip(); paint(q); q.restore();
    fillRR(q, w / 2 - 88, 42, 176, 48, 24, '#0A0603');
    warp(g, scr, P, -w / 2, -h / 2, w, h, nu, 8);
  } else {
    back ??= bake(w, h, 1, q => { q.fillStyle = grad(q, 0, 0, w, h, [[0, '#4A2C16'], [1, '#2B180A']]); q.fillRect(0, 0, w, h); fillRR(q, 44, 44, 230, 230, 70, '#1C0F05'); for (const [x, y] of [[112, 112], [206, 112], [112, 206]]) { q.fillStyle = '#0D0805'; q.beginPath(); q.arc(x, y, 40, 0, 7); q.fill(); q.fillStyle = '#1E6B80'; q.beginPath(); q.arc(x - 8, y - 8, 16, 0, 7); q.fill(); } q.fillStyle = '#F6F0E9'; q.beginPath(); q.arc(206, 206, 16, 0, 7); q.fill(); drawSymbol(q, w / 2, h / 2 + 40, 270, C.pop); });
    warp(g, back, (u, v) => P(-u, v, -TH), -w / 2, -h / 2, w, h, nu, 8);
  }
  g.restore(); return P;
}
