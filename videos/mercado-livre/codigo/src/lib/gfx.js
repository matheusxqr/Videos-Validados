// Canvas helpers: offscreen sprites, projection, strip warping, soft shadows, masked text.
import { clamp, expoOut, cubicIn, prog } from './ease.js';
export const W = 1080, H = 1920, TAU = Math.PI * 2;

export function canvas(w, h, opaque = false) {
  const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h);
  c.g = c.getContext('2d', { willReadFrequently: true, alpha: !opaque }); return c;
}
/** Bake a sprite once. draw(g) works in logical units; the sprite is ss times denser. */
export function bake(w, h, ss, draw) {
  const c = canvas(w * ss, h * ss); c.ss = ss; c.lw = w; c.lh = h; c.g.scale(ss, ss); draw(c.g); return c;
}
/** Small cache of keyed sprites (oldest entry is dropped). */
export function lru(max = 12) {
  const m = new Map();
  return (key, make) => {
    let v = m.get(key);
    if (v) { m.delete(key); m.set(key, v); return v; }
    v = make(); m.set(key, v); if (m.size > max) m.delete(m.keys().next().value); return v;
  };
}
export function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); }
export function fillRR(g, x, y, w, h, r, c) { rr(g, x, y, w, h, r); g.fillStyle = c; g.fill(); }
export function grad(g, x0, y0, x1, y1, stops) {
  const l = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, c]) => l.addColorStop(p, c)); return l;
}
export function mixHex(a, b, p) {
  const f = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = f(a), B = f(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * p)).join()})`;
}

/* ---------- 3D plane projection ---------- */
/** Returns P(u,v,z)->[x,y]: plane at (x,y), scale s, rotated Rz·Ry·Rx about its pivot (0,0). */
export function projector({ x, y, s = 1, rx = 0, ry = 0, rz = 0, f = 2600 }) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  return (u, v, z = 0) => {
    const y1 = v * cx - z * sx, z1 = v * sx + z * cx;
    const x2 = u * cy + z1 * sy, z2 = -u * sy + z1 * cy;
    const k = s * f / (f - z2);
    return [x + (x2 * cz - y1 * sz) * k, y + (x2 * sz + y1 * cz) * k];
  };
}
/** Draw sprite covering [u0,v0,w,h] of a projected plane as a fine grid of affine cells (no visible stepping). */
export function warp(g, img, P, u0, v0, w, h, nu = 24, nv = 5) {
  const du = w / nu, dv = h / nv, kx = img.width / w, ky = img.height / h, base = g.getTransform();
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = u0 + i * du, c = v0 + j * dv, um = a + du / 2, vm = c + dv / 2;
    const A = P(um, c), B = P(um, c + dv), L = P(a, vm), R = P(a + du, vm);
    const hx = (R[0] - L[0]) / du, hy = (R[1] - L[1]) / du, vx = (B[0] - A[0]) / dv, vy = (B[1] - A[1]) / dv;
    const ou = i < nu - 1 ? 1.4 : 0, ov = j < nv - 1 ? 1.4 : 0, sw = Math.min((du + ou) * kx, img.width - i * du * kx), sh = Math.min((dv + ov) * ky, img.height - j * dv * ky);
    g.setTransform(base); g.transform(hx, hy, vx, vy, (L[0] + R[0]) / 2, (L[1] + R[1]) / 2);
    g.drawImage(img, i * du * kx, j * dv * ky, sw, sh, -du / 2, -dv / 2, sw / kx, sh / ky);
  }
  g.setTransform(base);
}
/** Enter local coordinates of a projected plane around (u,v): good for small live elements. */
export function onPlane(g, P, u, v, z = 0) {
  const c = P(u, v, z), l = P(u - 40, v, z), r = P(u + 40, v, z), a = P(u, v - 40, z), b = P(u, v + 40, z);
  g.transform((r[0] - l[0]) / 80, (r[1] - l[1]) / 80, (b[0] - a[0]) / 80, (b[1] - a[1]) / 80, c[0], c[1]);
}
/** Trace a rounded rectangle lying on a projected plane (adds to the current path). */
export function planeRR(g, P, x, y, w, h, r, z = 0, n = 7) {
  const cs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]];
  let first = true;
  for (const [cx, cy, a0] of cs) for (let i = 0; i <= n; i++) {
    const a = a0 + i / n * Math.PI / 2, p = P(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z);
    first ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]); first = false;
  }
  g.closePath();
}

/* ---------- soft shadow: silhouettes painted tiny, blurred tiny, scaled up ---------- */
const SH = 6, PAD = 240, SW = W + 2 * PAD, SHT = H + 2 * PAD; let shA, shB;
export function softShadow(g, { color, alpha = .35, blur = 20, dx = 0, dy = 0 }, paint) {
  shA ??= canvas(SW / SH, SHT / SH); shB ??= canvas(SW / SH, SHT / SH);
  const a = shA.g; a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, shA.width, shA.height);
  a.setTransform(1 / SH, 0, 0, 1 / SH, (dx + PAD) / SH, (dy + PAD) / SH); a.fillStyle = a.strokeStyle = color; paint(a);
  const b = shB.g; b.clearRect(0, 0, shB.width, shB.height); b.filter = `blur(${blur / SH}px)`; b.drawImage(shA, 0, 0); b.filter = 'none';
  const ga = g.globalAlpha; g.globalAlpha = ga * alpha; g.drawImage(shB, -PAD, -PAD, SW, SHT); g.globalAlpha = ga;
}

/* ---------- virtual camera ---------- */
/** cam {x,y,z,r}: look offset in px, zoom, roll. k = layer depth (1 = subject, <1 = further away / calmer). */
export function look(g, { x = 0, y = 0, z = 1, r = 0 }, k = 1) {
  const s = 1 + (z - 1) * k; g.translate(W / 2, H / 2); g.rotate(r * k); g.scale(s, s); g.translate(-W / 2 - x * k, -H / 2 - y * k);
}
export function lookAt({ x = 0, y = 0, z = 1, r = 0 }, [px, py], k = 1) {
  const s = 1 + (z - 1) * k, a = (px - W / 2 - x * k) * s, b = (py - H / 2 - y * k) * s, c = Math.cos(r * k), d = Math.sin(r * k);
  return [W / 2 + a * c - b * d, H / 2 + a * d + b * c];
}

/* ---------- motion blur: the painted layer is averaged at n offsets along (dx,dy) ---------- */
let gA, gB;
export function ghost(g, dx, dy, paint, n = 5) {
  if (Math.hypot(dx, dy) < 14) return paint(g);
  const q = .5; gA ??= canvas(W * q, H * q); gB ??= canvas(W * q, H * q);
  const a = gA.g, b = gB.g, m = g.getTransform();
  a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, W, H); a.setTransform(m.a * q, m.b * q, m.c * q, m.d * q, m.e * q, m.f * q); a.save(); paint(a); a.restore();
  b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; b.clearRect(0, 0, W, H); b.globalCompositeOperation = 'lighter'; b.globalAlpha = 1 / n;
  for (let i = 0; i < n; i++) { const k = (i / (n - 1) - .5) * q; b.drawImage(gA, dx * k, dy * k); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(gB, 0, 0, W, H); g.restore();
}

/* ---------- text ---------- */
let FACE = 'sans-serif', ITALIC = false;
/** Default face of the brand; call once from brand.js. */
export const setFace = (f, italic = false) => { FACE = f; ITALIC = italic; };
export const font = (size, weight = 800, italic = ITALIC, face = FACE) => `${italic ? 'italic ' : ''}${weight} ${size}px ${face}`;
export function text(g, s, x, y, { size = 60, weight = 700, italic = ITALIC, face = FACE, color = '#fff', align = 'left', track = 0 } = {}) {
  g.font = font(size, weight, italic, face); g.letterSpacing = track + 'px'; g.textAlign = align; g.textBaseline = 'alphabetic';
  g.fillStyle = color; g.fillText(s, x, y); g.letterSpacing = '0px';
}
const lay = new Map();
/** Letter positions of a string (cached). */
export function layout(g, s, size, { weight = 800, italic = ITALIC, face = FACE, track = -size * .028 } = {}) {
  const key = [s, size, weight, italic, face, track].join('|'); let L = lay.get(key); if (L) return L;
  g.save(); g.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${face}`; g.letterSpacing = track + 'px';
  const ch = [...s], xs = ch.map((c, i) => g.measureText(ch.slice(0, i + 1).join('')).width - g.measureText(c).width);
  L = { ch, xs, w: g.measureText(s).width, font: g.font, track }; g.restore(); lay.set(key, L); return L;
}
/**
 * Kinetic word. style: rise (letters climb out of a mask), pop (letters inflate from the baseline), slam (word lands from large), pour (letters flow out from the left).
 * o: size,color,tout,style,step,dur, under:{t,color}, swap:{t,color}. Returns its width.
 */
export function word(g, s, x, y, t, tin, o = {}) {
  const { size = 110, color = '#fff', tout = 1e9, durOut = .2, style = 'rise', step = .018, dur = style === 'slam' ? .34 : .36, under, swap } = o;
  const L = layout(g, s, size, o), n = L.ch.length; if (t < tin || t > tout + durOut + n * .008) return L.w;
  g.save(); g.translate(x, y);
  if (under && t > under.t) {
    const p = expoOut(prog(t, under.t, .4)), q = cubicIn(prog(t, tout - .05, durOut)), h = size * .115;
    if (p > q) { g.fillStyle = under.color; g.beginPath(); g.roundRect(-size * .02 + L.w * q, size * .115, Math.max(h, (L.w + size * .02) * (p - q)), h, h / 2); g.fill(); }
  }
  g.font = L.font; g.letterSpacing = L.track + 'px'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const out = t > tout, live = !out && t < tin + dur + n * step, k = swap ? cubicOutP(prog(t, swap.t, .22)) : 0;
  const put = () => {
    if (!live && !out) { g.fillText(s, 0, 0); return; }
    if (style === 'slam' && !out) {
      const p = prog(t, tin, dur), e = 1 - 2 ** (-9 * p), sc = 1 + (1 - e) * .9 - Math.sin(Math.PI * clamp((p - .3) / .7)) * .05;
      g.translate(L.w / 2, -size * .35); g.scale(sc * (1 + (1 - sc) * .4), sc); g.rotate((1 - e) * -.08); g.translate(-L.w / 2, size * .35);
      g.globalAlpha *= clamp(p * 5); g.fillText(s, 0, 0); return;
    }
    g.letterSpacing = '0px'; const ga = g.globalAlpha;
    L.ch.forEach((c, i) => {
      if (c === ' ') return; g.save();
      if (out) { const p = cubicIn(prog(t, tout + i * .008, durOut)); if (p >= 1) { g.restore(); return; } g.translate(L.xs[i], -p * size * 1.25); g.rotate(-p * .12); }
      else {
        const p = prog(t, tin + i * step, dur); if (p <= 0) { g.restore(); return; }
        if (style === 'pop') { const e = back(p, 2.1); g.translate(L.xs[i] + size * .28, 0); g.scale(1 + (e - 1) * .5, e); g.translate(-size * .28, 0); g.globalAlpha = ga * clamp(p * 6); }
        else if (style === 'pour') { const e = back(p, 1.2), c = cubicOutP(p); g.translate(L.xs[i] - (1 - c) * size * .5, Math.sin(Math.PI * p) * -size * .12); g.rotate((1 - e) * -.25); g.scale(.55 + .45 * e, .55 + .45 * e); g.globalAlpha = ga * clamp(p * 5); }
        else { const e = back(p, 1.15); g.translate(L.xs[i], (1 - e) * size * 1.2); g.rotate((1 - e) * .16); }
      }
      g.fillText(c, 0, 0); g.restore();
    });
  };
  if (out || (style === 'rise' && live)) { g.beginPath(); g.rect(-40, -size * 1.06, L.w + 80, size * 1.36); g.clip(); }
  g.fillStyle = k >= 1 ? swap.color : color; g.save(); put(); g.restore();
  if (k > 0 && k < 1) { g.beginPath(); g.rect(-20, -size * 1.1, (L.w + 40) * k, size * 1.5); g.clip(); g.fillStyle = swap.color; put(); }
  g.restore(); return L.w;
}
const back = (p, s) => 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2, cubicOutP = p => 1 - (1 - p) ** 3;
/** Words on one baseline: list of [string, tin, options]. */
export function words(g, list, x, y, t, o = {}) {
  let cx = x; for (const [s, tin, e] of list) { const q = { ...o, ...e }; cx += word(g, s, cx, y, t, tin, q) + (q.size ?? 110) * .235; } return cx;
}
export const caretOn = (t, period = .53) => ((t % period) + period) % period < period / 2;
export const alphaIn = (t, t0, d) => clamp((t - t0) / d);
