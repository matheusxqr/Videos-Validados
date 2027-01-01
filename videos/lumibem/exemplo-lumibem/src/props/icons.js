// Job icons, stroke style, drawn in a 100-unit box centred on (x,y).
import { COLORS as C, drawSymbol } from '../brand.js';
import { TAU } from '../lib/gfx.js';
const ICON = {
  bag(g) { g.beginPath(); g.roundRect(-36, -18, 72, 60, 14); g.stroke(); g.beginPath(); g.moveTo(-17, -18); g.bezierCurveTo(-17, -50, 17, -50, 17, -18); g.stroke(); drawSymbol(g, 0, 13, 42, { a: C.accentText, b: C.main }, { cut: false, gap: .1 }); },
  headset(g) {
    g.beginPath(); g.arc(0, -4, 36, Math.PI, 0); g.stroke();
    g.fillStyle = C.main; g.beginPath(); g.roundRect(-46, -6, 20, 34, 10); g.fill(); g.beginPath(); g.roundRect(26, -6, 20, 34, 10); g.fill();
    g.beginPath(); g.moveTo(37, 26); g.quadraticCurveTo(35, 42, 12, 42); g.stroke(); g.fillStyle = C.accentText; g.beginPath(); g.roundRect(-6, 34, 24, 16, 8); g.fill();
  },
  calendar(g) {
    g.beginPath(); g.roundRect(-38, -32, 76, 72, 15); g.stroke(); g.beginPath(); g.moveTo(-38, -10); g.lineTo(38, -10); g.moveTo(-18, -43); g.lineTo(-18, -27); g.moveTo(18, -43); g.lineTo(18, -27); g.stroke();
    g.strokeStyle = C.accentText; g.lineWidth = 7; g.beginPath(); g.moveTo(-18, 9); g.lineTo(16, 9); g.moveTo(8, 1); g.lineTo(17, 9); g.moveTo(18, 25); g.lineTo(-16, 25); g.moveTo(-8, 33); g.lineTo(-17, 25); g.stroke();
  },
  folder(g) {
    g.beginPath(); g.roundRect(-34, -38, 68, 80, 14); g.stroke(); g.fillStyle = C.main; g.beginPath(); g.roundRect(-17, -47, 34, 18, 9); g.fill();
    g.beginPath(); g.moveTo(-14, 22); g.lineTo(16, 22); g.stroke(); g.strokeStyle = C.accentText; g.beginPath(); g.moveTo(-15, -4); g.lineTo(-4, 6); g.lineTo(17, -15); g.stroke();
  },
};
export function drawIcon(g, name, x, y, size) {
  g.save(); g.translate(x, y); g.scale(size / 100, size / 100); g.strokeStyle = C.main; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round'; ICON[name](g); g.restore();
}
export function pin(g, x, y, r, c, hole) {
  g.fillStyle = c; g.beginPath(); g.arc(x, y - r * .3, r * .72, Math.PI * .86, Math.PI * .14); g.quadraticCurveTo(x + r * .35, y + r * .55, x, y + r); g.quadraticCurveTo(x - r * .35, y + r * .55, x - r * .69, y); g.fill();
  g.fillStyle = hole; g.beginPath(); g.arc(x, y - r * .3, r * .27, 0, TAU); g.fill();
}
