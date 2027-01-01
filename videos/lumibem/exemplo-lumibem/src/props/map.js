// Stylised valley map on a tilting table: two region slabs, rivers, six pins and a route that flies from pin to pin.
import { COLORS as C, COPY } from '../brand.js';
import { projector, onPlane, text, layout, fillRR, TAU } from '../lib/gfx.js';
import { clamp, backOut, cubicOut, lerp, kick, inOut } from '../lib/ease.js';
import { pin } from './icons.js';
export const PINS = [[70, -60], [-215, -10], [215, -195], [385, -90], [-120, 190], [-385, 40]];     // order = COPY.cities
const REG = [
  { c: [-150, 45], p: [[-470, 20], [-400, -75], [-230, -110], [-40, -155], [120, -165], [195, -60], [110, 60], [40, 190], [-90, 285], [-240, 240], [-300, 130], [-430, 115]], label: [-205, 292] },
  { c: [305, -140], p: [[170, -250], [290, -300], [430, -235], [490, -100], [440, 20], [330, 45], [235, -20], [215, -90]], label: [262, 88] },
];
const RIVER = [[[-520, -190], [-330, -80], [-300, 60], [-170, 110], [-60, 150], [60, 120], [250, 210], [520, 190]], [[330, -360], [300, -230], [330, -130], [280, -20], [330, 100], [250, 210]]];
function smooth(pts, closed, n = 7) {                                    // Catmull-Rom samples
  const o = [], N = pts.length, at = i => closed ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)];
  for (let i = 0; i < (closed ? N : N - 1); i++) for (let k = 0; k < n; k++) {
    const u = k / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3)));
  }
  if (!closed) o.push(pts[N - 1]); return o;
}
const SHAPE = REG.map(r => smooth(r.p, true)), WATER = RIVER.map(r => smooth(r, false));
const poly = (g, P, pts, z = 0, c = [0, 0], k = 1) => { g.beginPath(); pts.forEach(([x, y], i) => { const q = P(c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k, z); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); };
/** Point on the route between pin i and i+1: a flying arc. */
const hop = (i, u) => { const a = PINS[i], b = PINS[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.sin(Math.PI * u) * d * .22 + 4]; };
/**
 * o: {x,y,s,rx,rz, reg:[0..1,0..1], river:0..1, pins:[times], t, route 0..5, lit (index), litT, labels:[0..1,0..1], fade}
 * Returns the projector so rows can start at a pin.
 */
export function drawMap(g, o) {
  const P0 = projector({ f: 2200, ...o }), { t, s, sy = 1 } = o, P = (u, v, z) => P0(u, v * sy, z);
  REG.forEach((r, i) => {
    const k = o.reg[i]; if (k <= 0) return; const e = backOut(clamp(k), 1.3), D = 34 * Math.min(1, (o.rx ?? 0) * 1.4 + .15);
    for (let z = -D; z < 0; z += Math.max(3, D / 6)) { poly(g, P, SHAPE[i], z, r.c, e); g.fillStyle = i ? '#07503B' : '#064736'; g.fill(); }
    poly(g, P, SHAPE[i], 0, r.c, e); g.fillStyle = i ? '#2FA47F' : '#1F9170'; g.fill(); g.lineJoin = 'round'; g.lineWidth = 4 * s; g.strokeStyle = 'rgba(214,255,235,.5)'; g.stroke();
  });
  if (o.river > 0) {
    g.lineCap = g.lineJoin = 'round';
    WATER.forEach((w, i) => { const n = Math.max(2, Math.ceil(w.length * clamp(o.river * 1.3 - i * .3))); if (o.river * 1.3 - i * .3 <= 0) return; poly(g, P, w.slice(0, n), 1); g.strokeStyle = 'rgba(190,246,228,.42)'; g.lineWidth = (i ? 11 : 15) * s; g.stroke(); });
  }
  // route: shadow on the table, then the arc itself
  if (o.route > 0) for (const pass of [0, 1]) {
    g.beginPath(); let last;
    for (let i = 0; i < 5 && i < o.route; i++) { const m = clamp(o.route - i), n = 18; for (let k = 0; k <= n; k++) { const h = hop(i, k / n * m), q = P(h[0], h[1], pass ? h[2] : 0); k || i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); last = q; } }
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = pass ? C.pop : 'rgba(1,23,15,.35)'; g.lineWidth = (pass ? 9 : 10) * Math.max(.8, s); g.stroke();
    if (pass && o.route % 1 > .001) { g.fillStyle = '#fff'; g.beginPath(); g.arc(last[0], last[1], 13, 0, TAU); g.fill(); }
  }
  [...PINS.keys()].sort((a, b) => PINS[a][1] - PINS[b][1]).forEach(i => {
    const e = t - o.pins[i]; if (e <= 0) return; const q = P(...PINS[i], 0), d = clamp(e / .2), fall = (1 - d * d) * 260, lit = i <= o.lit, now = i === o.lit;
    const hit = kick(e - .2, .5, 3, 8), jump = now ? Math.max(0, Math.sin(Math.PI * clamp((t - o.litT) / .34))) : 0, r = 40 * (o.pin ?? 1) * (now ? 1.18 : 1);
    if (d >= 1) { const w = clamp((e - .2) / .4); if (w < 1) { g.globalAlpha = 1 - w; g.strokeStyle = C.pop; g.lineWidth = 6; g.beginPath(); g.ellipse(q[0], q[1], 20 + 50 * w, (20 + 50 * w) * (1 - (o.rx ?? 0) * .5), 0, 0, TAU); g.stroke(); g.globalAlpha = 1; } }
    if (now) { const w = ((t - o.litT) * 1 + 0) % 1; g.globalAlpha = 1 - w; g.strokeStyle = C.accentLight; g.lineWidth = 7; g.beginPath(); g.ellipse(q[0], q[1], 18 + 62 * w, (18 + 62 * w) * (1 - (o.rx ?? 0) * .5), 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
    g.fillStyle = 'rgba(1,23,15,.35)'; g.beginPath(); g.ellipse(q[0] + 4, q[1] + 2, r * .5, r * .22, 0, 0, TAU); g.fill();
    g.save(); g.translate(q[0], q[1] - fall - jump * 34); g.scale(1 + hit, 1 - hit * .8 + (d < 1 ? .25 : 0)); pin(g, 0, -r, r, lit ? C.accent : C.creamLight, lit ? '#fff' : C.main); g.restore();
  });
  REG.forEach((r, i) => {
    const k = o.labels[i]; if (k <= 0) return; const q = P(...r.label, 20), S = COPY.regions[i], L = layout(g, S, 40, { weight: 800, track: -.8 }), w = L.w + 60, e = cubicOut(clamp(k * 1.3)), sc = (o.label ?? 1);
    g.save(); g.translate(q[0], q[1]); g.scale(sc, sc); g.globalAlpha = clamp(k * 5); fillRR(g, -w / 2 * e, -34, Math.max(68, w * e), 68, 34, i ? C.pop : C.creamLight);
    g.beginPath(); g.rect(-w / 2 * e, -34, w * e, 68); g.clip(); text(g, S, -L.w / 2, 14, { size: 40, weight: 800, track: -.8, color: C.main }); g.restore();
  });
  return P;
}
