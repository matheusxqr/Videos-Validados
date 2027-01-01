// Tempo e pose das sequencias 3D. Copia identica em bake/poses.js (o assador) e src/poses.js (o video).
export const seq = (...parts) => { const o = []; for (const [a, b, dt] of parts) for (let x = a; x < b - 1e-6; x += dt) o.push(+x.toFixed(4)); o.push(parts.at(-1)[1]); return o; };
export const TIMES = {
  h_fone: seq([0, .5, 1 / 60], [.5, 1.3, .06]),
  h_tenis: seq([0, .4, 1 / 60], [.4, 1.3, .06]),
  h_lum: seq([0, .44, 1 / 60], [.44, .52, .02], [.52, .95, 1 / 60], [.95, 1.1, .03], [1.1, 1.4, .06]), h_lumf: [1.4],
  h_cafe: seq([0, .42, 1 / 60], [.42, 1.3, .035]),
};
const spring = (dt, f = 2.4, z = .45) => { if (dt <= 0) return 0; const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * dt) * (Math.cos(wd * dt) + z * w / wd * Math.sin(wd * dt)); };
const L = (a, b, p) => a + (b - a) * p, R = Math.PI / 180;
// Luminaria articulada. t = segundos desde que a base bate no chao; acende em LAMP_ON.
export const LAMP_ON = .5357;
export function lampPose(t) {
  const u = spring(t - .02, 2.4, .58), n = spring(t - .09, 2.2, .52), on = spring(t - LAMP_ON + .03, 3.6, .38), look = spring(t - .2, 1.6, .6);
  const a1 = L(150, 114, u) * R, a2 = (L(12, 40, n) - 5 * on) * R, hd = (L(-84, -34, n) - 24 * on) * R;
  const J0 = [-59, -160], J1 = [J0[0] + 265 * Math.cos(a1), J0[1] + 265 * Math.sin(a1)], J2 = [J1[0] + 222 * Math.cos(a2), J1[1] + 222 * Math.sin(a2)];
  const d = hd + 63 * R, rot = (x, y) => [J2[0] + x * Math.cos(d) - y * Math.sin(d), J2[1] + x * Math.sin(d) + y * Math.cos(d)];
  const apex = rot(34, 50), stub = rot(46, -8), mid = [apex[0] + 162 * Math.cos(hd), apex[1] + 162 * Math.sin(hd)];
  return { J0, J1, J2, apex, stub, mid, hd, on: t >= LAMP_ON, yaw: L(-1.3, -.52, look) + .09 * t, pitch: .13 };
}
export const LAMP_VIEW = { w: 640, h: 800, k: 1.2, cx: 0, cy: 22, fov: 24 };
/** Ponto da luminaria (unidades do objeto) -> px no quadro da sequencia, com origem no centro. */
export function lampPoint(q, [x, y, z = 0]) {
  const V = LAMP_VIEW, X = (x - V.cx) * V.k, Y = (y - V.cy) * V.k, Z = z * V.k, x1 = X * Math.cos(q.yaw) + Z * Math.sin(q.yaw), z1 = -X * Math.sin(q.yaw) + Z * Math.cos(q.yaw);
  const y2 = Y * Math.cos(q.pitch) - z1 * Math.sin(q.pitch), z2 = Y * Math.sin(q.pitch) + z1 * Math.cos(q.pitch), D = V.h / 2 / Math.tan(V.fov * Math.PI / 360), s = D / (D - z2);
  return [x1 * s, -y2 * s];
}
