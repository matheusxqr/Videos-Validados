// ID badge: card sprite (cached per state), metal hardware, fabric strap, projected drawing with shadow, thickness and sheen.
import { COLORS as C, COPY, LOGO, drawLogo, drawSymbol } from '../brand.js';
import { bake, rr, fillRR, grad, text, warp, planeRR, projector, softShadow, onPlane, caretOn, TAU } from '../lib/gfx.js';
import { clamp } from '../lib/ease.js';
import { drawIcon } from './icons.js';

export const CARD = { w: 722, h: 1044, r: 54, top: -58, slotW: 160, slotH: 32 };   // origin = slot, where the ring pulls
export const FIELD = { u: 0, v: 785, w: 562, h: 118 }, TILE = { u: 0, v: 518, w: 304 };          // plane positions of the live parts
const SS = 1.3, cards = {}, tiles = {};

function avatar(g, x, y, s) {                                           // friendly unknown colleague in a pharmacist coat
  g.save(); rr(g, x, y, s, s, 64); g.clip();
  g.fillStyle = grad(g, x, y, x, y + s, [[0, '#E2F96B'], [1, C.pop]]); g.fillRect(x, y, s, s);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(x + s / 2, y + s * .42, s * .40, 0, TAU); g.fill();
  const cx = x + s / 2, b = y + s;
  g.fillStyle = C.main; g.beginPath(); g.moveTo(cx - 118, b + 4); g.bezierCurveTo(cx - 122, b - 92, cx - 62, b - 96, cx, b - 96); g.bezierCurveTo(cx + 62, b - 96, cx + 122, b - 92, cx + 118, b + 4); g.fill();
  g.fillStyle = C.creamLight; g.beginPath(); g.moveTo(cx - 40, b - 94); g.quadraticCurveTo(cx, b - 20, cx + 40, b - 94); g.quadraticCurveTo(cx, b - 104, cx - 40, b - 94); g.fill();
  g.strokeStyle = C.mainDark; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, b - 52); g.lineTo(cx, b); g.stroke();
  g.beginPath(); g.moveTo(cx - 82, b); g.lineTo(cx - 78, b - 30); g.moveTo(cx + 82, b); g.lineTo(cx + 78, b - 30); g.stroke();
  drawSymbol(g, cx + 46, b - 34, 36, { a: C.accent, b: C.pop }, { cut: false });
  g.fillStyle = C.creamLight; g.beginPath(); g.arc(cx, y + s * .385, 70, 0, TAU); g.fill();
  g.strokeStyle = C.main; g.lineWidth = 8; const n = 13, a = TAU / n;
  for (let i = 0; i < n; i++) { g.beginPath(); g.arc(cx, y + s * .385, 70, i * a, i * a + a * .55); g.stroke(); }
  text(g, '?', cx, y + s * .385 + 33, { size: 92, italic: false, weight: 700, color: C.accentText, align: 'center' });
  g.restore();
}
function stripes(g) {                                                   // brand footer: three pill strips running off the card
  const { w, h } = CARD, y = h - 96;
  [[-40, 470, C.main], [488, 300, C.accent], [-40, 210, C.accent], [228, 560, C.pop], [-40, 590, C.pop], [608, 200, C.main]]
    .forEach(([x, l, c], i) => fillRR(g, x, y + (i >> 1) * 28, l, 18, 9, c));
}
function buildCard(o) {
  const { w, h, r, slotW, slotH } = CARD;
  return bake(w, h, SS, g => {
    g.save();
    g.fillStyle = grad(g, 0, 0, 0, h, [[0, '#fff'], [1, '#FBFAF4']]); g.fillRect(0, 0, w, h);
    g.fillStyle = grad(g, 0, 0, w, 376, [[0, '#118A67'], [.6, C.main], [1, '#085640']]); g.fillRect(0, 0, w, 376);
    g.save(); g.beginPath(); g.rect(0, 0, w, 376); g.clip(); g.globalAlpha = .07; g.translate(600, 210); g.rotate(-Math.PI / 4);
    rr(g, -330, -100, 660, 200, 100); g.fillStyle = '#fff'; g.fill(); rr(g, -640, -330, 660, 200, 100); g.fill(); g.restore();
    if (o.kind === 'back') {
      g.fillStyle = o.light ? grad(g, 0, 0, w, h, [[0, '#FFFFFF'], [.6, C.creamLight], [1, C.cream]]) : grad(g, 0, 0, w, h, [[0, '#138263'], [.6, C.main], [1, '#074B37']]); g.fillRect(0, 0, w, h);
      g.save(); g.globalAlpha = o.light ? .35 : .08; g.translate(w / 2, h / 2); g.rotate(-Math.PI / 4); for (let i = -3; i <= 3; i++) fillRR(g, -330 + (i & 1 ? 300 : 0) - 500, i * 210, 660, 180, 90, o.light ? '#FFE3C2' : '#fff'), fillRR(g, 230 + (i & 1 ? 300 : 0) - 500, i * 210, 660, 180, 90, o.light ? '#FFE3C2' : '#fff'); g.restore();
      if (o.logo !== false) drawSymbol(g, w / 2, h / 2 + 30, 430, LOGO.onMain); g.restore(); finish(g); return;
    }
    if (o.logo !== false) drawLogo(g, w / 2, 236, 560, LOGO.onMain);
    stripes(g);
    if (o.kind === 'name') {
      avatar(g, w / 2 - 146, 420, 292);
      text(g, COPY.field, 84, 768, { size: 25, weight: 600, italic: false, color: C.grey, track: 1 });
    } else {
      const [a, b] = COPY.jobs[o.job];
      text(g, a, w / 2, 818, { size: 80, color: C.accentText, align: 'center', track: -2 });
      text(g, b, w / 2, 878, { size: 46, weight: 500, italic: false, color: C.ink, align: 'center', track: -.5 });
    }
    g.restore(); finish(g);
  });
}
function finish(g) {                                                     // plastic rim, slot
  const { w, h, r, slotW, slotH } = CARD;
  rr(g, 3, 3, w - 6, h - 6, r - 3); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 6; g.stroke();
  rr(g, 7, 7, w - 14, h - 14, r - 7); g.strokeStyle = 'rgba(3,50,36,.12)'; g.lineWidth = 2; g.stroke();
  const sx = w / 2 - slotW / 2, sy = -CARD.top - 8;
  rr(g, sx - 5, sy - 5, slotW + 10, slotH + 10, 24); g.fillStyle = 'rgba(255,255,255,.95)'; g.fill();
  rr(g, sx, sy, slotW, slotH, 18); g.strokeStyle = 'rgba(2,40,28,.45)'; g.lineWidth = 2.5; g.stroke();
}
const cardOf = o => cards[[o.kind, o.job, o.logo, o.light].join()] ??= buildCard(o);
/** Lime icon tile, centred on (0,0) of the current transform. */
export function drawTile(g, icon, alpha = 1) {
  const w = TILE.w, im = tiles[icon] ??= bake(w, w, SS, q => { fillRR(q, 0, 0, w, w, 72, grad(q, 0, 0, 0, w, [[0, '#E2F96B'], [1, C.pop]])); rr(q, 3, 3, w - 6, w - 6, 69); q.strokeStyle = 'rgba(255,255,255,.4)'; q.lineWidth = 5; q.stroke(); drawIcon(q, icon, w / 2, w / 2, 190); });
  g.globalAlpha *= alpha; g.drawImage(im, -w / 2, -w / 2, w, w); g.globalAlpha = 1;
}
/** Live name field centred on (0,0). f: {chars, active 0..1, caret, t, alpha} */
export function drawField(g, f) {
  const { w, h } = FIELD, a = f.active ?? 1, x = -w / 2, y = -h / 2; g.globalAlpha *= f.alpha ?? 1;
  rr(g, x, y, w, h, h / 2);
  if (a < 1) { g.setLineDash([15, 10]); g.lineDashOffset = -(f.t ?? 0) * 46; g.strokeStyle = '#8FA399'; g.lineWidth = 4; g.stroke(); g.setLineDash([]); }
  if (a > 0) { const ga = g.globalAlpha; g.globalAlpha = ga * a; g.fillStyle = '#fff'; g.fill(); g.strokeStyle = C.accent; g.lineWidth = 6; g.stroke(); g.globalAlpha = ga; }
  const s = COPY.typed.slice(0, f.chars ?? 0); text(g, s, x + 40, 24, { size: 66, weight: 700, italic: false, color: C.ink, track: -1.5 });
  if (f.caret) { g.font = '700 66px Rubik'; g.letterSpacing = '-1.5px'; const tw = s ? g.measureText(s).width : 0; g.letterSpacing = '0px'; fillRR(g, x + 42 + tw + (s ? 4 : 0), -37, 6, 74, 3, C.accent); }
  g.globalAlpha = 1;
}
/* ---------- hardware ---------- */
const metal = (g, x0, x1) => grad(g, x0, 0, x1, 0, [[0, '#7F8B89'], [.12, '#DDE4E2'], [.3, '#FFFFFF'], [.46, '#B9C3C1'], [.7, '#8D9997'], [.88, '#D5DCDA'], [1, '#6D7977']]);
const STRAP = 1300, HW = { w: 240, h: STRAP + 60 };
const hard = {};
function hardware(kind) {                                                // origin: x centre, y = STRAP is the card slot
  return hard[kind] ??= bake(HW.w, HW.h, 1.25, g => {
    const [bg, a, b, edge] = kind === 'lime' ? [C.pop, C.main, C.accent, C.popDark] : [C.main, C.pop, C.accent, C.mainDark];
    g.translate(HW.w / 2, STRAP);
    g.fillStyle = grad(g, -54, 0, 54, 0, [[0, edge], [.1, bg], [.9, bg], [1, edge]]); g.fillRect(-54, -STRAP, 108, STRAP - 232);
    for (let y = -300, i = 0; y > -STRAP; y -= 128, i++) drawSymbol(g, 0, y, 76, i & 1 ? { a: b, b: a } : { a, b });
    g.globalAlpha = .10; g.strokeStyle = '#000'; g.lineWidth = 1.6; g.beginPath(); for (let y = -STRAP; y < -232; y += 5) { g.moveTo(-54, y); g.lineTo(54, y + 5); } g.stroke();
    g.globalAlpha = .4; g.setLineDash([9, 6]); g.strokeStyle = edge; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-45, -STRAP); g.lineTo(-45, -240); g.moveTo(45, -STRAP); g.lineTo(45, -240); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    // shaft
    g.fillStyle = metal(g, -33, 33); g.beginPath(); g.moveTo(-33, -190); g.lineTo(33, -190); g.lineTo(31, -96); g.quadraticCurveTo(28, -78, 0, -78); g.quadraticCurveTo(-28, -78, -31, -96); g.fill();
    g.strokeStyle = 'rgba(20,40,36,.45)'; g.lineWidth = 2; g.stroke();
    fillRR(g, -9, -168, 18, 58, 9, 'rgba(60,78,74,.45)'); fillRR(g, -7, -166, 14, 56, 7, grad(g, 0, -166, 0, -110, [[0, '#6F7C79'], [1, '#C9D2D0']]));
    // buckle
    rr(g, -72, -254, 144, 66, 13); g.fillStyle = grad(g, 0, -254, 0, -188, [[0, '#FDFEFE'], [.2, '#D9E0DE'], [.55, '#AAB5B2'], [.8, '#C7D0CE'], [1, '#77837F']]); g.fill(); g.strokeStyle = 'rgba(20,40,36,.5)'; g.lineWidth = 2; g.stroke();
    fillRR(g, -62, -248, 124, 9, 5, 'rgba(255,255,255,.85)'); fillRR(g, -62, -203, 124, 4, 2, 'rgba(40,60,56,.35)');
  });
}
function ring(g, half) {                                                 // half: only the strand passing in front of the card
  const y = -40, r = 44;
  g.beginPath(); half ? g.arc(0, y, r, Math.PI * .36, Math.PI * 1.25) : g.arc(0, y, r, 0, TAU);
  g.lineCap = half ? 'butt' : 'round'; g.strokeStyle = '#5F6B69'; g.lineWidth = 18; g.stroke();
  g.strokeStyle = grad(g, -r, y - r, r, y + r, [[0, '#F7FAF9'], [.35, '#A5B0AE'], [.6, '#EDF2F1'], [1, '#76827F']]); g.lineWidth = 14; g.stroke();
  g.beginPath(); half ? g.arc(0, y, r + 2, Math.PI * .8, Math.PI * 1.2) : g.arc(0, y, r + 2, Math.PI * 1.1, Math.PI * 1.5); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3.5; g.stroke();
}
/**
 * o: {x,y,s,rx,ry,rz, strapRz, card:{kind,job,logo}, card2 + mix (crossfade), field, tile:{icon,s,sx,rot,alpha}, ring 0..1, strap, shadow}
 * (x,y) = slot position. ry may go all the way round: the back of the card is drawn when it faces away. Returns the projector.
 */
export function drawBadge(g, o) {
  const { s = 1, ry = 0, rz = 0, strap = 'lime', strapRz = rz * .35 } = o, P0 = projector(o), { w, h, r, top, slotW, slotH } = CARD;
  const q0 = P0(0, 400), qx = P0(10, 400), qy = P0(0, 410), back = (qx[0] - q0[0]) * (qy[1] - q0[1]) - (qx[1] - q0[1]) * (qy[0] - q0[0]) < 0, TH = -18;
  const P = back ? (u, v, z = 0) => P0(-u, v, TH - z) : P0;                                        // z is always counted from the visible face
  const outline = (q, z = 0) => planeRR(q, P, -w / 2, top, w, h, r, z), slot = (q, z = 0) => planeRR(q, P, -slotW / 2, -8, slotW, slotH, slotH / 2, z, 4);
  const hang = q => { q.translate(o.x, o.y); q.scale(s, s); q.rotate(strapRz); };
  if (o.shadow) {
    const k = o.shadow; softShadow(g, { blur: 22 * s, alpha: .4, ...k }, q => {
      q.beginPath(); outline(q); q.fill(); q.save(); hang(q); q.fillRect(-52, -STRAP, 104, STRAP - 200); q.fillRect(-32, -210, 64, 150); q.restore();
    });
  }
  g.save(); hang(g); g.drawImage(hardware(strap), -HW.w / 2, -STRAP, HW.w, HW.h); ring(g, false); g.restore();
  for (let z = TH; z < 0; z += 3) {                                      // plastic thickness (hollow: the face covers the middle)
    g.beginPath(); outline(g, z); if (Math.abs(Math.cos(ry)) > .5) planeRR(g, P, -w / 2 + 60, top + 130, w - 120, h - 190, 20, z, 2); slot(g, z); g.fillStyle = z < -14 ? '#9FB0A7' : z < -4 ? '#C6D3CB' : '#E6EDE8'; g.fill('evenodd');
  }
  const a = P(-w / 2, top), b = P(w / 2, top + h);
  g.save(); g.beginPath(); outline(g); slot(g); g.clip('evenodd');       // the smooth outline cuts the face, so its edge never steps
  const face = c => warp(g, cardOf(c), P, -w / 2, top, w, h, Math.min(34, 8 + Math.ceil(Math.abs(Math.sin(ry)) * 70)), 5);
  if (back) face({ kind: 'back', logo: o.backLogo, light: o.backLight });
  else {
    const m = o.mix ?? 0; if (m < 1) face(o.card); if (m > 0) { g.globalAlpha = m; face(o.card2); g.globalAlpha = 1; }
    if (o.field) { g.save(); onPlane(g, P, FIELD.u, FIELD.v); g.scale(o.field.s ?? 1, o.field.s ?? 1); drawField(g, o.field); g.restore(); }
    if (o.tile && o.tile.s > 0) { const q = o.tile; g.save(); onPlane(g, P, TILE.u, TILE.v); g.rotate(q.rot ?? 0); g.scale(q.s * (q.sx ?? 1), q.s / (q.sx ?? 1)); drawTile(g, q.icon, q.alpha); g.restore(); }
  }
  // light: turns grey when facing away from the key light, plus a moving plastic glint
  const f = Math.sin(ry), shade = clamp((-f - .10) * .5, 0, .22);
  if (shade > .01) { g.fillStyle = `rgba(10,42,32,${shade})`; g.fillRect(Math.min(a[0], b[0]) - 200, a[1] - 300, 1500, 2000); }
  const m = ((f * 1.9 + rz * 1.2 + .62 + (o.glint ?? 0)) % 1.6 + 1.6) % 1.6 - .3, gx = a[0] + (b[0] - a[0]) * m, wd = 150 * s;
  g.save(); g.translate(gx, a[1]); g.transform(1, 0, -.42, 1, 0, 0);
  g.fillStyle = grad(g, -wd, 0, wd, 0, [[0, 'rgba(255,255,255,0)'], [.35, 'rgba(255,255,255,.17)'], [.62, 'rgba(255,255,255,.17)'], [.64, 'rgba(255,255,255,.05)'], [1, 'rgba(255,255,255,0)']]);
  g.fillRect(-wd, -150, wd * 2, 1700); g.restore(); g.restore();
  g.beginPath(); outline(g); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2.2 * s; g.stroke();
  if (o.ring > 0 && o.ring < 1 && !back) {                               // attention ring growing out of the name field
    const e = 1 - (1 - o.ring) ** 3, q = 70 * e; g.save(); onPlane(g, P, FIELD.u, FIELD.v); g.globalAlpha = 1 - o.ring; rr(g, -FIELD.w / 2 - q, -FIELD.h / 2 - q, FIELD.w + 2 * q, FIELD.h + 2 * q, 200); g.strokeStyle = o.ringColor ?? C.accent; g.lineWidth = 16 * (1 - e) + 4; g.stroke(); g.restore();
  }
  g.save(); hang(g); ring(g, true); g.restore();
  return P;
}
