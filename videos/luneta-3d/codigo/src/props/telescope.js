// Luneta 3D de verdade: solido de revolucao com z-buffer, normal por pixel e metal refletindo um estudio. Sem WebGL.
// Silhueta = as tres pecas do logo (52x46, 66x76, 92x112), centradas em (120,120).
const TAU = Math.PI * 2, M = 72, SS = 2;                     // lados, superamostragem
// materiais: 0 latao polido, 1 latao acetinado, 2 bronze escuro, 3 vidro, 4 borda interna escura
const arc = (out, cx, cr, r, a0, a1, m, n = 6) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * r, cr + Math.sin(a) * r, Math.cos(a), Math.sin(a), m]); } };
const line = (out, x0, r0, x1, r1, m, sx = 1) => { const dx = x1 - x0, dr = r1 - r0, l = Math.hypot(dx, dr) || 1, nx = -dr / l * sx, nr = dx / l * sx; out.push([x0, r0, nx, nr, m], [x1, r1, nx, nr, m]); };
const groove = (o, x, r, w, d) => { line(o, x - w, r, x - w + 1, r - d, 2); line(o, x - w + 1, r - d, x + w - 1, r - d, 2); line(o, x + w - 1, r - d, x + w, r, 2); };
/** tubo de x0 a x1, raio r, cantos c, com frisos polidos nas pontas */
function tube(x0, x1, r, c, band) {
  const o = []; line(o, x0, 0, x0, r - c, 0, -1); o.slice(-2).forEach(p => { p[2] = -1; p[3] = 0; });
  arc(o, x0 + c, r - c, c, Math.PI, Math.PI / 2, 0); line(o, x0 + c, r, x0 + band, r, 0); groove(o, x0 + band + 1.5, r, 1.5, 1.6);
  line(o, x0 + band + 3, r - .5, x1 - band - 3, r - .5, 1); groove(o, x1 - band - 1.5, r, 1.5, 1.6); line(o, x1 - band, r, x1 - c, r, 0); return o;
}
const cap = (o, x1, r, c) => { arc(o, x1 - c, r - c, c, Math.PI / 2, 0, 0); };
const small = tube(-118, -66, 23, 7, 11); cap(small, -66, 23, 7); line(small, -66, 16, -66, 0, 0); 
const mid = tube(-54, 12, 38, 8, 12); cap(mid, 12, 38, 8); line(mid, 12, 30, 12, 0, 0);
const big = tube(24, 116, 56, 10, 17); arc(big, 111, 51, 5, Math.PI / 2, 0, 0); line(big, 116, 51, 116, 48, 0); line(big, 116, 48, 108, 45, 4);
for (let i = 0; i <= 10; i++) { const r = 45 * (1 - i / 10), k = r / 45; big.push([106 + 9 * (1 - k * k), r, 1, k * .62, 3]); }
const neck1 = [], neck2 = []; line(neck1, -72, 16, -48, 16, 2); line(neck2, 6, 27, 30, 27, 2);
const PIECES = [[small, neck1], [mid, neck2], [big]];
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const HZ = Float32Array.from({ length: 2030 }, (_, i) => Math.exp(-(((i / 1000 - 1.01 - .06) / .13) ** 2)));
// estudio: caixa de luz grande em cima a esquerda, tira a direita, ceu petroleo, chao terracota
function env(x, y, z, soft, out) {
  const up = -y, w = soft ? .34 : .1;
  let r, g, b; const h = ss(-.5, .75, up); r = .20 + .34 * h; g = .13 + .40 * h; b = .08 + .42 * h;
  const gr = ss(.1, .8, -up); r += .34 * gr; g += .15 * gr; b += .05 * gr;
  const k1 = ss(.52 - w, .62 + w, up * .8 - x * .42 + z * .3) * (soft ? 1.15 : 1.75); r += k1; g += k1 * .95; b += k1 * .84;
  const k2 = ss(.70 - w, .76 + w, x * .86 + z * .3 - Math.abs(up + .1) * .35) * (soft ? .35 : .8); r += k2; g += k2 * .9; b += k2 * .72;
  const dk = soft ? .25 : .62, hz = HZ[((up + 1.01) * 1000) | 0] * dk; r *= 1 - hz; g *= 1 - hz; b *= 1 - hz;
  out[0] = r; out[1] = g; out[2] = b;
}
const E = [0, 0, 0], TL = Float32Array.from({ length: 4097 }, (_, i) => 255 * (1 - Math.exp(-i / 512 * 1.5)) ** .82), tone = v => TL[v <= 0 ? 0 : v >= 8 ? 4096 : (v * 512 + .5) | 0];
let cv, zb = new Float32Array(0), nb, mb;
/** o:{x,y,s,roll,ry,rx}: roll = angulo na tela (logo = -0,663), ry = giro em torno do eixo vertical (negativo mostra a lente).
 *  parts: 3 x {dx,dy,ry,roll,hide} em px de tela. lit 0..1 acende a lente. Devolve {lens:[x,y], tail:[x,y], dir:[x,y], face}. */
export function telescope(g, o, { parts = [], lit = 0, alpha = 1 } = {}) {
  const T0 = g.getTransform(), gs = Math.hypot(T0.a, T0.b), F = 1500, list = []; let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9, info;
  const frame = (roll, ry, rx = 0) => {                      // base ortonormal: A eixo, B e C perpendiculares
    const f = ([x, y, z]) => { const X = x * Math.cos(ry) + z * Math.sin(ry), Z = -x * Math.sin(ry) + z * Math.cos(ry); return [X, y * Math.cos(rx) - Z * Math.sin(rx), y * Math.sin(rx) + Z * Math.cos(rx)]; };
    return [f([Math.cos(roll), Math.sin(roll), 0]), f([-Math.sin(roll), Math.cos(roll), 0]), f([0, 0, 1])];
  };
  PIECES.forEach((profs, pi) => {
    const p = parts[pi] ?? {}; if (p.hide) return; const [A, B, D] = frame(o.roll + (p.roll ?? 0), (o.ry ?? 0) + (p.ry ?? 0), o.rx ?? 0), sc = o.s, off = p.ax ?? 0;
    const pr = (x, r, c, s) => { const X = (A[0] * x + (B[0] * c + D[0] * s) * r) * sc, Y = (A[1] * x + (B[1] * c + D[1] * s) * r) * sc, Z = (A[2] * x + (B[2] * c + D[2] * s) * r) * sc, k = F / (F - Z); return [o.x + X * k + (p.dx ?? 0), o.y + Y * k + (p.dy ?? 0), Z]; };
    for (const pf of profs) {
      const n = pf.length, P = new Float32Array(n * (M + 1) * 6);
      for (let i = 0; i < n; i++) { const [x, r, nx, nr] = pf[i], l = Math.hypot(nx, nr); for (let j = 0; j <= M; j++) { const c = Math.cos(j / M * TAU), s = Math.sin(j / M * TAU), q = pr(x + off, r, c, s), a = nx / l, b = nr / l, k = (i * (M + 1) + j) * 6;
        P[k] = q[0]; P[k + 1] = q[1]; P[k + 2] = q[2]; P[k + 3] = A[0] * a + (B[0] * c + D[0] * s) * b; P[k + 4] = A[1] * a + (B[1] * c + D[1] * s) * b; P[k + 5] = A[2] * a + (B[2] * c + D[2] * s) * b;
        if (q[0] < bx0) bx0 = q[0]; if (q[0] > bx1) bx1 = q[0]; if (q[1] < by0) by0 = q[1]; if (q[1] > by1) by1 = q[1]; } }
      list.push([pf, P]);
    }
    if (pi === 2) info = { lens: pr(114, 0, 1, 0), dir: [A[0], A[1]], face: A[2] }; if (pi === 0) (info ??= {}).tail0 = pr(-118, 0, 1, 0);
    if (pi === 2) info.rim = 45 * sc;
  });
  const tail = info?.tail0 ?? [o.x, o.y]; info ??= {}; info.tail = tail;
  bx0 = Math.max(bx0 - 2, -300); by0 = Math.max(by0 - 2, -300); bx1 = Math.min(bx1 + 2, 1380); by1 = Math.min(by1 + 2, 2220); if (bx1 <= bx0 || by1 <= by0 || alpha <= 0) return info;
  const q = SS * Math.min(1.3, Math.max(.6, gs)), w = Math.ceil((bx1 - bx0) * q), h = Math.ceil((by1 - by0) * q), N = w * h;
  if (zb.length < N) { zb = new Float32Array(N); nb = new Float32Array(N * 3); mb = new Uint8Array(N); } zb.fill(-1e9, 0, N); mb.fill(0, 0, N);
  const tri = (P, a, b, c, m) => {
    const ax = (P[a] - bx0) * q, ay = (P[a + 1] - by0) * q, bx = (P[b] - bx0) * q, by = (P[b + 1] - by0) * q, cx = (P[c] - bx0) * q, cy = (P[c + 1] - by0) * q, ar = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(ar) < 1e-6) return;
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - .5)), x1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx) - .5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - .5)), y1 = Math.min(h - 1, Math.floor(Math.max(ay, by, cy) - .5)), I = 1 / ar;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const X = x + .5, Y = y + .5, u = ((bx - X) * (cy - Y) - (by - Y) * (cx - X)) * I, v = ((cx - X) * (ay - Y) - (cy - Y) * (ax - X)) * I, t = 1 - u - v; if (u < -1e-5 || v < -1e-5 || t < -1e-5) continue;
      const z = P[a + 2] * u + P[b + 2] * v + P[c + 2] * t, i = y * w + x; if (z <= zb[i]) continue; zb[i] = z; mb[i] = m + 1;
      for (let k = 0; k < 3; k++) nb[i * 3 + k] = P[a + 3 + k] * u + P[b + 3 + k] * v + P[c + 3 + k] * t;
    }
  };
  for (const [pf, P] of list) for (let i = 0; i < pf.length - 1; i++) { if (Math.hypot(pf[i][0] - pf[i + 1][0], pf[i][1] - pf[i + 1][1]) < 1e-6) continue; const m = pf[i + 1][4];
    for (let j = 0; j < M; j++) { const a = (i * (M + 1) + j) * 6, b = a + 6, c = a + (M + 1) * 6, d = c + 6; tri(P, a, b, c, m); tri(P, b, d, c, m); } }
  cv ??= document.createElement('canvas'); cv.width = w; cv.height = h; const cg = cv.getContext('2d', { willReadFrequently: true }), im = cg.createImageData(w, h), d = im.data;
  for (let i = 0; i < N; i++) {
    const m = mb[i]; if (!m) continue; let x = nb[i * 3], y = nb[i * 3 + 1], z = nb[i * 3 + 2]; const l = 1 / Math.hypot(x, y, z); x *= l; y *= l; z *= l; const nv = Math.max(0, z), rx = 2 * z * x, ry = 2 * z * y, rz = 2 * z * z - 1, f1 = 1 - nv, f2 = f1 * f1, fr = f2 * f2 * f1; let R, G, B;
    if (m === 4) { env(rx, ry, rz, false, E); const f = .07 + .75 * fr, e = 1 - nv; R = .015 + .05 * e + E[0] * f; G = .10 + .16 * e + E[1] * f; B = .15 + .20 * e + E[2] * f; const s = ss(.90, .97, rx * -.5 + ry * -.62 + rz * .6); R += s * .9; G += s * .92; B += s * .9; const c2 = ss(.6, 1, x * .5 + y * .7 + z * .5) * .22; R += c2 * 1.2; G += c2 * .7; B += c2 * .3; if (lit) { const k = lit * (.7 + .9 * nv); R += 2.2 * k; G += 1.7 * k; B += .95 * k; } }
    else if (m === 5) { env(rx, ry, rz, true, E); R = .03 + E[0] * .16; G = .02 + E[1] * .1; B = .012 + E[2] * .05; if (lit) { R += lit * .9; G += lit * .6; B += lit * .25; } }
    else { const sat = m === 2; env(rx, ry, rz, sat, E); const dif = Math.max(0, -y * .72 - x * .4 + z * .5), k = m === 3 ? .26 : 1, F0 = [1, .755, .39], a = sat ? .82 : 1;
      R = (E[0] * (F0[0] + (1 - F0[0]) * fr) * a + dif * (sat ? .30 : .08)) * k; G = (E[1] * (F0[1] + (1 - F0[1]) * fr) * a + dif * (sat ? .19 : .05)) * k; B = (E[2] * (F0[2] + (1 - F0[2]) * fr) * a + dif * (sat ? .07 : .02)) * k; }
    d[i * 4] = tone(R); d[i * 4 + 1] = tone(G); d[i * 4 + 2] = tone(B); d[i * 4 + 3] = 255;
  }
  cg.putImageData(im, 0, 0); g.save(); g.globalAlpha *= alpha; g.imageSmoothingQuality = 'high'; g.drawImage(cv, bx0, by0, w / q, h / q); g.restore(); return info;
}
export const LOGO = { roll: -38 * Math.PI / 180, ry: -.56 };
/** Facho de luz saindo da lente ate (x,y). w0/w1 larguras, a = forca. */
export function beam(g, [x0, y0], [x1, y1], w0, w1, a) {
  if (a <= .003) return; const L = Math.hypot(x1 - x0, y1 - y0); g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0)); 
  for (const [k, al] of [[1, .15], [.72, .17], [.42, .2]]) { const q = g.createLinearGradient(0, 0, L, 0); q.addColorStop(0, `rgba(255,214,130,${al * a * 1.5})`); q.addColorStop(.75, `rgba(255,196,110,${al * a * .8})`); q.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, -w0 * k); g.lineTo(L, -w1 * k); g.lineTo(L, w1 * k); g.lineTo(0, w0 * k); g.fill(); }
  g.restore();
}
