import { COLORS as C, playPath } from '../brand.js';
const TAU = Math.PI * 2;
/** Icone centrado, cabe em ~130 px com k=1. */
export function icon(g, kind, k = 1, ink = C.ink) {
  g.save(); g.scale(k, k); g.lineCap = g.lineJoin = 'round';
  if (kind === 'pao') {
    g.rotate(-.55); g.fillStyle = '#B85A12'; g.beginPath(); g.ellipse(0, 4, 74, 40, 0, 0, TAU); g.fill(); g.fillStyle = '#E58A34'; g.beginPath(); g.ellipse(0, -2, 70, 34, 0, 0, TAU); g.fill();
    g.strokeStyle = '#FFE0A8'; g.lineWidth = 11; for (const x of [-34, 0, 34]) { g.beginPath(); g.moveTo(x - 8, -17); g.quadraticCurveTo(x + 10, -2, x + 2, 15); g.stroke(); }
  } else if (kind === 'tesoura') {
    g.strokeStyle = ink; g.lineWidth = 15; g.beginPath(); g.moveTo(-30, -62); g.lineTo(26, 30); g.moveTo(30, -62); g.lineTo(-26, 30); g.stroke();
    g.strokeStyle = C.pop; g.lineWidth = 13; g.beginPath(); g.arc(-34, 46, 20, 0, TAU); g.moveTo(54, 46); g.arc(34, 46, 20, 0, TAU); g.stroke(); g.fillStyle = C.creamLight; g.beginPath(); g.arc(0, -12, 6, 0, TAU); g.fill();
  } else if (kind === 'pata') {
    g.fillStyle = ink; g.beginPath(); g.moveTo(0, -8); g.bezierCurveTo(30, -8, 56, 30, 46, 50); g.bezierCurveTo(36, 68, 16, 52, 0, 52); g.bezierCurveTo(-16, 52, -36, 68, -46, 50); g.bezierCurveTo(-56, 30, -30, -8, 0, -8); g.fill();
    for (const [x, y, r] of [[-56, -10, -.4], [-22, -44, -.12], [22, -44, .12], [56, -10, .4]]) { g.beginPath(); g.ellipse(x, y, 15, 21, r, 0, TAU); g.fill(); }
  } else { g.fillStyle = g.strokeStyle = ink; g.lineWidth = 16; g.lineJoin = 'round'; playPath(g, 6, 0, 50); g.fill(); g.stroke(); }
  g.restore();
}
