// Pecas comuns: produtos 3D, sombras, pedestal, bolas de estudio, cartao de preco, nome da categoria.
import { W, H, TAU, canvas, bake, grad, fillRR, rr, text, font, layout, mixHex } from '../lib/gfx.js';
import { clamp, prog, cubicOut, cubicIn, expoOut, backOut, inOut, lerp, rnd, drift, spring, squash } from '../lib/ease.js';
import { sprite, spriteInfo } from '../lib/sprites.js';
import { COLORS as C } from '../brand.js';
const once = {}; export const memo = (k, f) => once[k] ??= f();

/* ---------- produtos ---------- */
// lado maior em px no quadro grande, e onde o pe encosta (fracao desse lado abaixo do centro)
export const HERO = { headphones: 840, sneaker: 800, handbag: 760, lipstick: 800, perfume: 680, watch: 860, lamp: 800, plant: 620 };
export const FOOT = { headphones: .545, sneaker: .325, handbag: .56, lipstick: .535, perfume: .49, watch: .51, lamp: .515, plant: .435 };
export const ALL = ['headphones', 'sneaker', 'lipstick', 'watch', 'handbag', 'perfume', 'lamp', 'plant'];
const HI = [-6, -2.5, 0];
/** Produto com giro yaw (graus relativos a pose; -96..24) e lado maior px, centrado em (x,y). */
export function prod(g, k, yaw, x, y, { px = HERO[k], ...o } = {}) {
  const big = yaw > -8 && yaw < 3 && px > HERO[k] * .5;
  const n = big ? k + '_h' : k + '_l', base = big ? HERO[k] : Math.round(HERO[k] * .41), f = spriteInfo(n);
  const p = big ? HI.reduce((b, v, i) => Math.abs(v - yaw) < Math.abs(HI[b] - yaw) ? i : b, 0) / 2 : clamp((yaw + 96) / 120);
  sprite(g, n, p, x, y, { w: f.w * px / base, ...o });
}
/** O mesmo produto apoiado: y = altura do piso; achata a partir do pe. */
export function stand(g, k, yaw, x, floor, { px = HERO[k], sx = 1, sy = 1, rot = 0, a = 1 } = {}) {
  g.save(); g.translate(x, floor); g.rotate(rot); g.scale(sx, sy); prod(g, k, yaw, 0, -FOOT[k] * px, { px, a }); g.restore();
}
/** Queda com quique: altura (negativa) e achatamento. O contato e exatamente em hit. */
export function drop(t, hit, h = 1200, d = .4, hop = 46) {
  if (t < hit) { const q = clamp((t - hit + d) / d); return { y: -h * (1 - (.3 * q + .7 * q * q)), ...squash(.1 * q), on: q > 0, q }; }
  const e = t - hit, u = e / .26, y = u < 1 ? -hop * 4 * u * (1 - u) : u < 1.55 ? -hop * .22 * 4 * ((u - 1) / .55) * (1 - (u - 1) / .55) : 0;
  const s = -.17 * Math.exp(-10 * e) * Math.cos(TAU * 3.4 * e) - (e > .26 ? .05 * Math.exp(-14 * (e - .26)) * Math.cos(TAU * 4 * (e - .26)) : 0);
  return { y, ...squash(s), on: true, q: 1 };
}
/** Giro de chegada: entra virado e freia de frente. */
export const turn = (t, t0, d = .62, from = -96) => from * (1 - expoOut(prog(t, t0, d)));

/* ---------- sombras macias ---------- */
const blob = () => memo('blob', () => bake(256, 256, 1, g => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); [[0, 1], [.3, .82], [.55, .42], [.78, .12], [1, 0]].forEach(([p, a]) => r.addColorStop(p, `rgba(90,20,4,${a})`)); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }));
export function shade(g, x, y, rx, ry, a = .4) { if (a <= .004 || rx < 1) return; const ga = g.globalAlpha; g.globalAlpha = ga * clamp(a); g.drawImage(blob(), x - rx, y - ry, 2 * rx, 2 * ry); g.globalAlpha = ga; }
/** Sombra de quem cai: pequena e fraca no alto, larga e forte no contato. */
export function fallShade(g, x, floor, rx, h, a = .5) { const k = clamp(1 + h / 1100); shade(g, x, floor, rx * lerp(.55, 1, k), rx * .2 * lerp(.55, 1, k), a * k * k); }
/** Brilho (luz) radial. */
export function glow(g, x, y, r, color, a = 1, ry = r) {
  const s = memo('glow' + color, () => bake(256, 256, 1, q => { const c = color.slice(1).match(/../g).map(v => parseInt(v, 16)); const l = q.createRadialGradient(128, 128, 0, 128, 128, 128); [[0, 1], [.35, .6], [.7, .16], [1, 0]].forEach(([p, z]) => l.addColorStop(p, `rgba(${c},${z})`)); q.fillStyle = l; q.fillRect(0, 0, 256, 256); }));
  const ga = g.globalAlpha; g.globalAlpha = ga * a; g.drawImage(s, x - r, y - ry, 2 * r, 2 * ry); g.globalAlpha = ga;
}

/* ---------- cenario ---------- */
/** Fundo infinito de estudio: parede com luz no alto e piso que clareia. Assado uma vez por cor. */
export function studio(g, key, { wall, wall2, floor, floor2, hz = 1330, light = '#FFFFFF', la = .3 }, dx = 0) {
  const s = memo('st' + key, () => { const c = canvas(W + 160, H + 160, true), q = c.g; q.translate(80, 80);
    q.fillStyle = grad(q, 0, -80, 0, hz + 40, [[0, wall], [1, wall2]]); q.fillRect(-80, -80, W + 160, H + 160);
    glow(q, 430, 620, 980, light, la);
    q.fillStyle = grad(q, 0, hz - 60, 0, H + 80, [[0, wall2], [.16, floor], [1, floor2]]); q.beginPath(); q.moveTo(-80, hz + 34); q.quadraticCurveTo(W / 2, hz - 60, W + 80, hz + 34); q.lineTo(W + 80, H + 80); q.lineTo(-80, H + 80); q.fill(); return c; });
  g.drawImage(s, -80 + dx, -80);
}
/** Pedestal cilindrico. (x,y) = centro do tampo; ph = giro das caneluras em voltas. */
export function pedestal(g, x, y, rx, h, { top = C.white, side = C.peach, dark = '#E08D5E', edge = '#fff', ph = 0, n = 18, k = .2, flute = .5 } = {}) {
  const ry = rx * k, body = () => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, Math.PI, 0, true); g.lineTo(x + rx, y + h); g.ellipse(x, y + h, rx, ry, 0, 0, Math.PI); g.closePath(); };
  body(); g.fillStyle = grad(g, x - rx, 0, x + rx, 0, [[0, mixHex(side, dark, .55)], [.22, side], [.45, mixHex(side, '#ffffff', .22)], [.72, mixHex(side, dark, .5)], [1, dark]]); g.fill();
  if (flute) { g.save(); body(); g.clip(); g.globalAlpha *= flute;
    for (let i = 0; i < n * 2; i++) { const a = ((i / (n * 2) + ph) % 1 + 1) % 1 * TAU; if (Math.sin(a) < .02) continue; const c0 = x + Math.cos(a) * rx, w = Math.max(1, rx * TAU / (n * 2) * .3 * Math.sin(a)), yy = y + Math.sin(a) * ry; g.fillStyle = dark; g.globalAlpha = flute * .55 * Math.sin(a) ; g.fillRect(c0 - w / 2, yy + 14, w, h); }
    g.restore(); }
  const e = Math.min(16, rx * .04); g.beginPath(); g.ellipse(x, y + e, rx, ry, 0, 0, TAU); g.fillStyle = mixHex(side, dark, .25); g.fill();
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = grad(g, x - rx, y - ry, x + rx, y + ry, [[0, edge], [.5, top], [1, mixHex(top, side, .55)]]); g.fill();
}
/** Bola fosca de estudio; soft > 0 = fora de foco (assado). */
export function ball(g, x, y, r, color, soft = 0) {
  const s = memo('ball' + color + soft, () => bake(200, 200, 1, q => { if (soft) q.filter = `blur(${soft}px)`; const l = q.createRadialGradient(76, 66, 6, 100, 100, 78); l.addColorStop(0, mixHex(color, '#ffffff', .5)); l.addColorStop(.38, color); l.addColorStop(1, mixHex(color, '#7A1C05', .42)); q.fillStyle = l; q.beginPath(); q.arc(100, 100, 74, 0, TAU); q.fill(); }));
  const k = r / 74 * 100; g.drawImage(s, x - k, y - k, 2 * k, 2 * k);
}
/** Bolas soltas no ar: lista [x, y, r, cor, fundo(0 longe .. 1 perto), desfoque]. */
export function balls(g, t, list, cam = 0) { list.forEach(([x, y, r, c, k, s = 0], i) => ball(g, x + cam * k + drift(t, i * 3 + 1, .16) * 16 * k, y + drift(t, i * 5 + 2, .2) * 22 * k, r, c, s)); }

/* ---------- textos ---------- */
/** Nome da categoria ajustado a largura. Letras sobem de tras de uma linha com mola; saida sobe e some. */
export function title(g, s, t, tin, { y = 420, max = 900, cap = 300, color = C.white, x = W / 2, tout = 1e9, weight = 900, step = .028 } = {}) {
  const L0 = layout(g, s, 100, { weight, track: -4.5 }), size = Math.min(cap, max / L0.w * 100), L = layout(g, s, size, { weight, track: -size * .045 }); if (t < tin || t > tout + .3) return size;
  g.save(); g.translate(x - L.w / 2, y); g.beginPath(); g.rect(-60, -size * 1.02, L.w + 120, size * 1.29); g.clip();
  g.font = L.font; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = color;
  if (t > tin + .55 + L.ch.length * step && t < tout) { g.letterSpacing = L.track + 'px'; g.fillText(s, 0, 0); g.letterSpacing = '0px'; }
  else L.ch.forEach((c, i) => { const p = prog(t, tin + i * step, .5), q = cubicIn(prog(t, tout + i * .008, .2)); if (p <= 0 || q >= 1) return; const e = backOut(cubicOut(p) * .62 + p * .38, 1.1); g.save(); g.translate(L.xs[i], (1 - e) * size * 1.3 - q * size * 1.35); g.fillText(c, 0, 0); g.restore(); });
  g.restore(); return size;
}
/** Cartao do produto: nome, preco e selo que ja existem no app. w 860 x h 200, centrado em (x,y). */
export const CARDS = { sneaker: ['Tênis casual', 'R$ 149,90', '-30%'], lipstick: ['Batom matte', 'R$ 29,90', '-40%'], perfume: ['Perfume floral', 'R$ 99,90', '-15%'], watch: ['Relógio inteligente', 'R$ 189,90', '-20%'] };
export function card(g, k, t, tin, x, y, { w = 760, h = 204, tout = 1e9, side = 1, inv = false } = {}) {
  if (t < tin || t > tout + .25) return; const [n, v, o] = CARDS[k], small = w < 600;
  const s = memo('card' + k + w + inv, () => { const pad = 60, c = bake(w + 2 * pad, h + 2 * pad, 1.25, q => { q.translate(pad, pad); q.save(); q.shadowColor = 'rgba(110,28,6,.34)'; q.shadowBlur = 44; q.shadowOffsetY = 24; fillRR(q, 0, 0, w, h, 34, '#FFFDF9'); q.restore(); fillRR(q, 0, 0, w, h, 34, grad(q, 0, 0, 0, h, [[0, '#FFFFFF'], [1, '#FFF7EF']]));
      const p = small ? 32 : 44; text(q, n, p, h * .37, { size: small ? 45 : 48, weight: 600, color: '#5E382A', track: -1.2 });
      text(q, v, p, h * .8, { size: small ? 72 : 84, weight: 800, color: C.orange, track: -3 });
      q.font = font(small ? 45 : 54, 800); const bw = q.measureText(o).width + (small ? 32 : 48), bh = small ? 66 : 84, bx = small ? w - bw - 26 : w - bw - 40, by = small ? -30 : h - bh - 34; fillRR(q, bx, by, bw, bh, 20, C.orange); text(q, o, bx + bw / 2, by + bh / 2 + (small ? 16 : 19), { size: small ? 45 : 54, weight: 800, align: 'center', track: -1 }); }); c.pad = pad; return c; });
  const e = t - tin, p = spring(e, 2.3, small ? .9 : .62), q = cubicIn(prog(t, tout, .2)), a = (1 - p) * .16 * side + Math.sin(e * 2.2) * .006;
  g.save(); g.translate(x + side * (1 - p) * 760 - side * q * 0, y + q * 700 + Math.sin(e * 1.9) * 4); g.rotate(a); g.drawImage(s, -s.lw / 2, -s.lh / 2, s.lw, s.lh); g.restore();
}
export { clamp, prog };
