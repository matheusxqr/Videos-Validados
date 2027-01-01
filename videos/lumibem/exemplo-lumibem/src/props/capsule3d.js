// Software renderer for the two capsule halves (analytic, per pixel) and an extruded spark. No WebGL.
import { canvas, grad, softShadow } from '../lib/gfx.js';
import { sparkPath, COLORS as C } from '../brand.js';
const Q = .8, S = 760, N = Math.round(S * Q);                            // render density and box size
let buf, img, zb;
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
const KEY = norm([-.5, -.68, .62]), HALF = norm([KEY[0], KEY[1], KEY[2] + 1]), RIM = norm([.8, .45, .1]);

/** halves: [{c:[x,y,z] seam centre, a:[x,y,z] unit axis to the cap, R, L, color}] in px around (cx,cy). */
export function drawHalves(g, cx, cy, halves) {
  buf ??= canvas(N, N); img ??= buf.g.createImageData(N, N); zb ??= new Float32Array(N * N);
  const px = img.data; px.fill(0); zb.fill(-1e9);
  for (const h of halves) {
    const [ax, ay, az] = h.a, R = h.R * Q, L = h.L * Q, X0 = h.c[0] * Q + N / 2, Y0 = h.c[1] * Q + N / 2, Z0 = h.c[2] * Q, col = hex(h.color);
    const ex = X0 + ax * L, ey = Y0 + ay * L, k = 1 - az * az, sl = (ex - X0) ** 2 + (ey - Y0) ** 2 || 1e-6;
    const x0 = Math.max(0, Math.floor(Math.min(X0, ex) - R - 1)), x1 = Math.min(N - 1, Math.ceil(Math.max(X0, ex) + R + 1));
    const y0 = Math.max(0, Math.floor(Math.min(Y0, ey) - R - 1)), y1 = Math.min(N - 1, Math.ceil(Math.max(Y0, ey) + R + 1));
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const x = i - X0, y = j - Y0, u = Math.max(0, Math.min(1, (x * (ex - X0) + y * (ey - Y0)) / sl));
      const sd = R - Math.hypot(x - u * (ex - X0), y - u * (ey - Y0)); if (sd < -.5) continue;
      const d = x * ax + y * ay; let z = -1e9, nx = 0, ny = 0, nz = 1, st = 0, flat = false;
      if (k > 1e-3) {
        const D = Math.max(0, az * az * d * d - k * (x * x + y * y - d * d - R * R)), zz = (az * d + Math.sqrt(D)) / k; st = d + zz * az;
        if (st >= 0 && st <= L) { z = zz; nx = (x - st * ax) / R; ny = (y - st * ay) / R; nz = (z - st * az) / R; }
      }
      if (z < -1e8) {
        const dx = x - ax * L, dy = y - ay * L, D = Math.max(0, R * R - dx * dx - dy * dy), zz = az * L + Math.sqrt(D), s2 = d + zz * az;
        if (s2 >= L - 1 && dx * dx + dy * dy <= (R + 1) * (R + 1)) { z = zz; st = s2; nx = dx / R; ny = dy / R; nz = Math.sqrt(D) / R; }
      }
      if (az < -1e-3) { const zz = -d / az; if (zz > z && x * x + y * y + zz * zz <= R * R) { z = zz; nx = -ax; ny = -ay; nz = -az; flat = true; } }
      const o = j * N + i; if (z < -1e8 || z + Z0 <= zb[o]) continue; zb[o] = z + Z0;
      const dl = nx * KEY[0] + ny * KEY[1] + nz * KEY[2], wrap = Math.max(0, (dl + .45) / 1.45);
      let hs = Math.max(0, nx * HALF[0] + ny * HALF[1] + nz * HALF[2]); const hs2 = hs * hs, hs8 = (hs2 * hs2) ** 2, sp = (hs8 ** 6) * .85 + hs8 * .13;
      const fr = (1 - Math.max(0, nz)) ** 3, rim = Math.max(0, nx * RIM[0] + ny * RIM[1] + nz * RIM[2]) * fr;
      let lum = .40 + .74 * wrap - fr * .10; if (!flat && st < 5) lum *= .72 + st * .056; if (flat) lum *= .62;
      const al = Math.min(1, sd + .5) * 255, p = o * 4, w = flat ? 0 : sp * 255 + rim * 70;
      px[p] = col[0] * lum + w; px[p + 1] = col[1] * lum + w; px[p + 2] = col[2] * lum + w * .97; if (al > px[p + 3]) px[p + 3] = al;
    }
  }
  buf.g.putImageData(img, 0, 0); g.imageSmoothingQuality = 'medium'; g.drawImage(buf, cx - S / 2, cy - S / 2, S, S); g.imageSmoothingQuality = 'low';
}
/** Rotate a vector by pitch rx then yaw ry (same convention as gfx.projector). */
export function rot([x, y, z], rx, ry) {
  const y1 = y * Math.cos(rx) - z * Math.sin(rx), z1 = y * Math.sin(rx) + z * Math.cos(rx);
  return [x * Math.cos(ry) + z1 * Math.sin(ry), y1, -x * Math.sin(ry) + z1 * Math.cos(ry)];
}
/** Chunky spark: centre (x,y), radius r, depth d, own rotation. */
export function drawSpark(g, x, y, r, d, rx, ry, rz = 0) {
  const X = rot([1, 0, 0], rx, ry), Y = rot([0, 1, 0], rx, ry), Z = rot([0, 0, 1], rx, ry), n = 9;
  for (let i = 0; i <= n; i++) {
    const z = (i / n - .5) * d; g.save(); g.transform(X[0], X[1], Y[0], Y[1], x + Z[0] * z, y + Z[1] * z); g.rotate(rz);
    g.beginPath(); sparkPath(g, 0, 0, r, .27);
    g.fillStyle = i < n ? (i < 3 ? '#B99F77' : '#D9C39C') : grad(g, -r, -r, r, r, [[0, '#FFFFFF'], [.5, C.creamLight], [1, '#FFE7C4']]); g.fill();
    if (i === n) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.stroke(); }
    g.restore();
  }
}

const R0 = 122, L0 = 132, D = Math.SQRT1_2;
/**
 * Whole capsule. o: {x,y,s,rx,ry,rz, open (px gap), off:[[x,y,z],[x,y,z]] extra half offsets, spin:[a,b] extra half turns, sq squash, spark 0..1, shadow, hide:[bool,bool]}
 */
export function drawCapsule(g, o) {
  const { x, y, s = 1, rx = 0, ry = 0, rz = 0, open = 0, off = [], spin = [0, 0], sq = 0, spark = 1, hide = [] } = o, R = R0 * s * (1 + sq), L = L0 * s * (1 - sq * .6), c = Math.cos(rz), n = Math.sin(rz);
  const hs = [[D, -D], [-D, D]].map(([a, b], i) => {
    const v = rot([a * c - b * n, a * n + b * c, 0], rx + spin[i], ry), f = off[i] ?? [0, 0, 0], q = 2.4 * s + open;
    return { c: [v[0] * q + f[0], v[1] * q + f[1], v[2] * q + f[2]], a: v, R, L, color: i ? C.pop : C.accent, i };
  }).filter(h => !hide[h.i]);
  if (o.shadow) softShadow(g, { color: C.shadowOnMain, alpha: .5, blur: 24 * Math.min(1, s + .2), dx: 118 * s, dy: 170 * s, ...o.shadow }, q => {
    q.lineCap = 'butt';
    for (const h of hs) {
      const X = x + h.c[0], Y = y + h.c[1], ex = X + h.a[0] * h.L, ey = Y + h.a[1] * h.L;
      q.lineWidth = h.R * 1.9; q.beginPath(); q.moveTo(X, Y); q.lineTo(ex, ey); q.stroke(); q.beginPath(); q.arc(ex, ey, h.R * .95, 0, 7); q.fill();
    }
  });
  const far = hs.filter(h => Math.hypot(h.c[0], h.c[1]) > 60), near = hs.filter(h => !far.includes(h));
  if (near.length) drawHalves(g, x, y, near);
  for (const h of far) drawHalves(g, x + h.c[0], y + h.c[1], [{ ...h, c: [0, 0, 0] }]);
  if (spark > 0) {
    const m = rot([0, 0, 1], rx, ry); if (m[2] < .1) return;
    const X = x + m[0] * R, Y = y + m[1] * R, k = Math.max(0, spark);
    g.save(); g.globalAlpha = .16; g.fillStyle = C.shadowOnMain; g.beginPath(); g.ellipse(X + 7 * s, Y + 12 * s, 62 * s * k * Math.abs(m[2]), 62 * s * k, 0, 0, 7); g.fill(); g.restore();
    drawSpark(g, X, Y, 100 * s * k, 34 * s, rx, ry, o.sparkRz ?? 0);
  }
}
