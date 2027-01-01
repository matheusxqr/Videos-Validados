// Marca do video: cores, fonte e logo num lugar so.
import { setFace } from './lib/gfx.js';
export const FACE = 'Figtree', WEIGHTS = [500, 600, 700, 800]; setFace(FACE);
export const COLORS = { y: '#FFE600', yLight: '#FFF07A', yDeep: '#F6CF00', yShade: '#E3BA00', navy: '#2D3277', night: '#1A1E54', blue: '#3483FA', cream: '#F4EDDC', card: '#DDAA62', white: '#FFFFFF', pop: '#FFFFFF', accent: '#FFE600', creamLight: '#fff' };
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
