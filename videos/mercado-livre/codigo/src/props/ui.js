// Celular do app, campo de busca e seta do mouse. Unidades do celular: 860 x 1800.
import { canvas, bake, rr, fillRR, text, projector, warp, planeRR, softShadow, grad, font, layout } from '../lib/gfx.js';
import { clamp, lerp } from '../lib/ease.js';
const NAVY = '#2D3277', INK = '#2b2c3d'; export const PW = 860, PH = 1800;
export const QUERY = 'o que você procura';
const st = (g, d, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d)); }, fl = (g, d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); };
const cart = (g, x, y, s, c, w = 3.4) => { g.save(); g.translate(x, y); g.scale(s, s); g.translate(-23, -22); st(g, 'M4 7h6l5 23h20l5-16H12', c, w); g.fillStyle = c; for (const q of [18, 32]) { g.beginPath(); g.arc(q, 38, 3.2, 0, 7); g.fill(); } g.restore(); };
/** Campo de busca: canto superior esquerdo em (x,y), altura h. n = letras digitadas. */
export function drawField(g, { x, y, w, h, n = 99, caret = 0, press = 0, ring = 1 }) {
  const s = Math.max(0, Math.min(QUERY.length, n)), size = h * .5, b = h * .39 * (1 - .13 * press);
  fillRR(g, x, y, w, h, h / 2, '#fff'); if (ring > 0) { g.strokeStyle = NAVY; g.lineWidth = h * .052 * ring; rr(g, x + h * .02, y + h * .02, w - h * .04, h * .96, h * .48); g.stroke(); }
  const L = layout(g, QUERY, size, { weight: 500, track: -size * .02 }), tx = x + h * .44, by = y + h * .5 + size * .33; text(g, QUERY.slice(0, s), tx, by, { size, weight: 500, color: '#2b2c3d', track: -size * .02 });
  if (caret > 0) { const cx = tx + (s >= QUERY.length ? L.w : L.xs[s]) + size * .06; g.globalAlpha *= caret; fillRR(g, cx, y + h * .23, size * .075, h * .54, 3, '#3483FA'); g.globalAlpha /= caret; }
  const bx = x + w - h * .5, cy = y + h * .5; g.beginPath(); g.arc(bx, cy, b, 0, 7); g.fillStyle = grad(g, bx, cy - b, bx, cy + b, [[0, press > .3 ? '#2469cf' : '#4f9cff'], [1, press > .3 ? '#1f5cba' : '#2B7DEB']]); g.fill();
  g.save(); g.translate(bx, cy); g.scale(b / 32, b / 32); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 4.8; g.beginPath(); g.arc(-3, -3, 10.5, 0, 7); g.moveTo(5, 5); g.lineTo(13.5, 13.5); g.stroke(); g.restore();
  return { bx, by: cy, br: b };
}
export const FIELD = { x: 146, y: 158, w: 574, h: 82 };
export const CARDS = [[49, 520], [437, 520], [49, 996], [437, 996]].map(([x, y]) => ({ x, y, w: 374, h: 456, cx: x + 187, cy: y + 228, px: x + 187, py: y + 179 }));
export const PROD = ['fone', 'tenis', 'lum', 'cafe'], CART = [329, 397];
const NAMES = ['Fone', 'Tênis', 'Luminária', 'Cafeteira']; let base, nav, cards, body, tmp;
function make() {
  body = bake(PW, PH, 1, g => { fillRR(g, 0, 0, PW, PH, 136, grad(g, 0, 0, PW, 500, [[0, '#5a5fb8'], [.2, '#2a2b5e'], [.6, '#1c1d42'], [1, '#383b82']])); fillRR(g, 7, 7, PW - 14, PH - 14, 129, '#0e0e1c'); });
  base = bake(PW, PH, 1, g => {
    rr(g, 28, 28, 804, 1744, 108); g.clip(); g.fillStyle = '#F6F6F3'; g.fillRect(0, 0, PW, PH); g.fillStyle = grad(g, 0, 0, 0, 530, [[0, '#FFE600'], [.78, '#FFE600'], [.87, 'rgba(255,236,60,.75)'], [.95, 'rgba(255,246,170,.3)'], [1, 'rgba(255,250,220,0)']]); g.fillRect(0, 0, PW, 530);
    text(g, '9:41', 130, 111, { size: 36, weight: 600, color: '#26263a' }); fillRR(g, 309, 63, 242, 70, 35, '#0a0a14'); g.fillStyle = '#1d2468'; g.beginPath(); g.arc(512, 98, 12, 0, 7); g.fill();
    for (let i = 0; i < 4; i++) fillRR(g, 626 + i * 13, 103 - i * 7, 8.5, 10 + i * 7, 2.5, '#26263a'); g.strokeStyle = '#26263a'; g.lineWidth = 3; rr(g, 703, 84, 56, 27, 8); g.stroke(); fillRR(g, 708, 89, 46, 17, 4, '#26263a'); fillRR(g, 762, 93, 4, 9, 2, '#26263a');
    g.fillStyle = '#fff'; g.beginPath(); g.arc(86, 199, 31, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(86, 199, 31, 0, 7); g.clip(); g.translate(55, 168); st(g, 'M31 14.5a9.5 9.5 0 1 1 0 19a9.5 9.5 0 1 1 0-19M14 56c1-13 8-18 17-18s16 5 17 18', NAVY, 3.6); g.restore();
    cart(g, 783, 200, 1.13, INK, 3);
    [['Tudo', 94], ['Moda', 217], ['Casa', 328], ['Celulares', 468], ['Beleza', 616], ['Esportes', 752]].forEach(([s, x], i) => text(g, s, x, 301, { size: 31, weight: i ? 500 : 800, color: i ? '#4b4a3c' : '#26263a', align: 'center' })); fillRR(g, 58, 317, 72, 6, 3, '#26263a');
    [['Filtrar', 62, 128], ['Ordenar', 214, 148], ['Categorias', 386, 186]].forEach(([s, x, w]) => { fillRR(g, x, 372, w, 60, 30, 'rgba(170,130,0,.14)'); fillRR(g, x, 368, w, 60, 30, '#fff'); text(g, s, x + w / 2, 408, { size: 28, weight: 600, color: '#3a3a4c', align: 'center' }); });
  });
  nav = bake(PW, 208, 1, g => {
    g.fillStyle = 'rgba(40,40,70,.08)'; g.fillRect(0, 0, PW, 3); g.fillStyle = '#fff'; g.fillRect(0, 3, PW, 205); const ic = [[145, 'Início'], [341, 'Categorias'], [537, 'Carrinho'], [731, 'Mais']];
    ic.forEach(([x, s], i) => { g.save(); g.translate(x - 25, 28); g.scale(1.13, 1.13); if (i === 0) fl(g, 'M22 3 42 22H35V40H9V22H2Z', '#2B7DEB'); if (i === 1) for (const [a, b] of [[5, 5], [25, 5], [5, 25], [25, 25]]) fillRR(g, a, b, 14, 14, 3, INK); if (i === 3) st(g, 'M7 10H37M7 22H37M7 34H37', INK, 3.6); g.restore(); if (i === 2) cart(g, x, 53, 1.13, INK); text(g, s, x, 111, { size: 25, weight: 600, color: i ? '#55556a' : '#2B7DEB', align: 'center' }); });
    fillRR(g, 308, 152, 244, 9, 5, '#1d1d2c');
  });
  cards = NAMES.map(s => bake(414, 500, 1.2, g => {
    g.translate(20, 14); g.shadowColor = 'rgba(40,40,70,.16)'; g.shadowBlur = 18; g.shadowOffsetY = 6; fillRR(g, 0, 0, 374, 456, 26, '#fff'); g.shadowColor = 'transparent'; fillRR(g, 12, 12, 350, 334, 18, grad(g, 0, 12, 0, 346, [[0, '#F0F0F4'], [1, '#E6E7EE']]));
    text(g, s, 24, 394, { size: 34, weight: 700, color: INK }); fillRR(g, 24, 414, 186, 13, 7, '#E2E2DF');
  }));
}
/** Pinta a tela inteira do celular em g (unidades 860x1800). s: {n,caret,press,field,cards:[{k,a,ring,cart}],thumb(g,i)} */
export function paintPhone(g, s = {}) {
  if (!base) make(); g.drawImage(body, 0, 0); g.save(); rr(g, 28, 28, 804, 1744, 108); g.clip(); g.drawImage(base, 0, 0, PW, PH);
  CARDS.forEach((c, i) => {
    const q = s.cards?.[i] ?? {}, k = q.k ?? 1; g.save(); g.translate(c.cx, c.cy + (q.dy ?? 0)); g.scale(k * (q.sx ?? 1), k * (q.sy ?? 1)); g.globalAlpha = q.a ?? 1; g.drawImage(cards[i], -207, -242, 414, 500);
    if (q.ring > .01) { g.strokeStyle = '#3483FA'; g.lineWidth = 11 * q.ring; rr(g, -187, -228, 374, 456, 26); g.stroke(); }
    const on = q.cart ?? 0; g.beginPath(); g.arc(CART[0] - 187, CART[1] - 228, 27 * (1 + .12 * on), 0, 7); g.fillStyle = on > .5 ? '#3483FA' : '#E9EDFA'; g.fill(); cart(g, CART[0] - 187, CART[1] - 227, .72, on > .5 ? '#fff' : '#4a54b0', 4); s.thumb?.(g, i); g.restore();
  });
  g.drawImage(nav, 0, 1592, PW, 208); if (s.field !== false) drawField(g, { ...FIELD, n: s.n ?? 99, caret: s.caret ?? 0, press: s.press ?? 0 });
  g.fillStyle = grad(g, 0, 0, 620, 330, [[0, 'rgba(255,255,255,.2)'], [.6, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, PW, PH); g.restore();
}
/** Tela pronta num canvas (um por quadro). */
export function phoneTex(s) { tmp ??= canvas(PW, PH); tmp.g.clearRect(0, 0, PW, PH); paintPhone(tmp.g, s); return tmp; }
/** Celular com espessura. pose {x,y,s,rx,ry,rz} centro na tela. Devolve o projetor (u,v a partir do centro). */
export function drawPhone(g, pose, s, { shadow = .3, tex } = {}) {
  const P = projector(pose), t = tex ?? phoneTex(s), R = z => { g.beginPath(); planeRR(g, P, -430, -900, PW, PH, 136, z); };
  if (shadow) softShadow(g, { color: '#8a6a00', alpha: shadow, blur: 34, dx: 26, dy: 54 }, q => { q.beginPath(); planeRR(q, P, -430, -900, PW, PH, 136, -40); q.fill(); });
  for (let i = 6; i > 0; i--) { R(-i * 8); g.fillStyle = i === 6 ? '#191a4e' : i === 1 ? '#5d62cc' : '#2b2c78'; g.fill(); }
  if (Math.abs(pose.rx ?? 0) + Math.abs(pose.ry ?? 0) < .002) { g.save(); g.translate(pose.x, pose.y); g.rotate(pose.rz ?? 0); g.scale(pose.s, pose.s); g.drawImage(t, -430, -900); g.restore(); } else warp(g, t, P, -430, -900, PW, PH, 9, 14); return P;
}
let arrow;
/** Seta do mouse com a ponta em (x,y). */
export function drawCursor(g, x, y, s = 1, rot = 0) {
  arrow ??= bake(220, 260, 1.5, c => { c.translate(30, 26); const p = new Path2D('M6 4 L6 150 Q6 162 15 154 L46 124 L68 174 Q73 184 83 180 L98 173 Q108 168 104 158 L82 110 L124 108 Q136 107 128 98 L20 -2 Q6 -12 6 4Z'); c.save(); c.shadowColor = 'rgba(30,25,60,.35)'; c.shadowBlur = 26; c.shadowOffsetX = 14; c.shadowOffsetY = 24; c.fillStyle = '#fff'; c.fill(p); c.restore(); c.fillStyle = '#fff'; c.fill(p); c.strokeStyle = NAVY; c.lineWidth = 9; c.lineJoin = 'round'; c.stroke(p); });
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.drawImage(arrow, -36, -26, 220, 260); g.restore();
}
