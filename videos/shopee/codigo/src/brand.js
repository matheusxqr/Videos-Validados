// Marca do video: cores, fonte e logo num lugar so.
import { setFace } from './lib/gfx.js';
export const FACE = 'Inter', LOGO = 'Nunito', WEIGHTS = [500, 600, 700, 800, 900]; setFace(FACE);
export const COLORS = {
  bg: '#EE4D2D', ink: '#3A160A', pop: '#FF7A45', accent: '#FFD9BD', creamLight: '#FFF6EC',
  orange: '#EE4D2D', deep: '#C73413', dark: '#8E2108', hot: '#FF6A3C', cream: '#FFF1E2', peach: '#FFD0AE', white: '#FFFDF9',
};
export const S_PATH = 'M63.5 48.5C60.5 44.5 56 42.6 51 42.6C43 42.6 37.2 47.2 37.2 54.2C37.2 61.6 43.6 64.6 51 67.8C59.4 71.4 65.6 75 65.6 82.4C65.6 89.6 59.4 94.2 51.2 94.2C44.8 94.2 39.2 91.6 35.4 86.8';
let SP; const sp = () => SP ??= new Path2D(S_PATH);
/** Sacola do logo, chapada: mesma geometria do objeto 3D que gira no fim. (x,y) = centro do corpo, w = largura do corpo. */
export function logoBag(g, x, y, w, { color = COLORS.white, s = COLORS.orange, sx = 1, sy = 1, rot = 0 } = {}) {
  const k = w / 530, W = 265, B = 243, T = 230, r = 46;
  g.save(); g.translate(x, y + T * k); g.rotate(rot); g.scale(k * sx, k * sy); g.translate(0, -T);
  g.fillStyle = color; g.beginPath(); g.moveTo(-W + 9, -T); g.lineTo(W - 9, -T); g.quadraticCurveTo(W, -T, W - .5, -T + 9); g.lineTo(B + 2, T - r); g.quadraticCurveTo(B - 2, T, B - r, T);
  g.lineTo(-B + r, T); g.quadraticCurveTo(-B + 2, T, -B - 2, T - r); g.lineTo(-W + .5, -T + 9); g.quadraticCurveTo(-W, -T, -W + 9, -T); g.fill();
  g.beginPath(); g.moveTo(-132, -T + 6); g.ellipse(0, -T, 132, 146, 0, Math.PI, 0); g.lineTo(132, -T + 6); g.lineTo(100, -T + 6); g.ellipse(0, -T, 100, 114, 0, 0, Math.PI, true); g.lineTo(-100, -T + 6); g.fill();
  if (s) { const q = 288 / 51.6; g.scale(q * 1.1, q); g.translate(-51, -68.4); g.strokeStyle = s; g.lineWidth = 30 / q; g.lineCap = 'round'; g.stroke(sp()); }
  g.restore();
}
export function sparkPath(g, x, y, r, waist = .2) {
  const k = r * waist, tip = r * .1;
  for (let i = 0; i < 4; i++) {
    const c = [1, 0, -1, 0][i], s = [0, 1, 0, -1][i], nc = [0, -1, 0, 1][i], ns = [1, 0, -1, 0][i];
    const p = (a, b) => [x + c * a + nc * b, y + s * a + ns * b];
    const A = p(r * .93, -tip), T = p(r * 1.03, 0), B = p(r * .93, tip), Q = p(k, k), E = p(tip, r * .93);
    i ? g.lineTo(...A) : g.moveTo(...A);
    g.quadraticCurveTo(...T, ...B); g.quadraticCurveTo(...Q, ...E);
  }
  g.closePath();
}
