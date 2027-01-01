// node easing.test.mjs  (--tabela imprime a tabela de curvas e molas)
import assert from 'node:assert/strict';
import * as E from './easing.js';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} != ${b}`);
let n = 0; const test = (name, fn) => { fn(); n++; };

const eases = {};
for (const [k, v] of Object.entries(E)) if (/(In|Out|InOut)$/.test(k) && !/^power/.test(k) && !/^back/.test(k) && typeof v === 'function' && k !== 'asymInOut' && k !== 'letterIn') eases[k] = v;
Object.assign(eases, E.CURVES, { backOut: E.backOut(0.1), backIn: E.backIn(0.1), anticipate: E.anticipate(), asym: E.asymInOut(0.3, 3, 4), spring: E.springEase(0.15), linear: E.linear });
test('pontas 0 e 1', () => { for (const [k, f] of Object.entries(eases)) { near(f(0), 0, 1e-9, k + ' f(0)'); near(f(1), 1, 1e-9, k + ' f(1)'); } });
test('sem salto', () => { for (const [k, f] of Object.entries(eases)) for (let i = 1; i <= 100000; i++) assert.ok(Math.abs(f(i / 100000) - f((i - 1) / 100000)) < 0.02, k + ' ' + i); });
test('bezier = referencia', () => {
  near(E.cubicBezier(0.25, 0.1, 0.25, 1)(0.5), 0.8024, 1e-3, 'css ease');
  near(E.cubicBezier(0, 0, 1, 1)(0.37), 0.37, 1e-6, 'linear');
});
test('asym: velocidade continua', () => { const f = E.asymInOut(0.3, 3, 4), h = 1e-6; near((f(0.3) - f(0.3 - h)) / h, (f(0.3 + h) - f(0.3)) / h, 1e-3, 'v'); });
test('back overshoot pedido', () => { for (const o of [0.03, 0.1, 0.2]) { const f = E.backOut(o); let m = 0; for (let i = 0; i <= 2000; i++) m = Math.max(m, f(i / 2000)); near(m - 1, o, 1e-4, 'back'); } near(E.backParam(0.1), 1.70158, 0.01, 's'); });
test('mola Apple: exemplo da doc', () => { const s = E.springFromBounce(0.5, 0.3); near(s.stiffness, 157.9, 0.05, 'k'); near(s.damping, 17.6, 0.05, 'c');
  const i = E.springInfo({ mass: 1, stiffness: 100, damping: 10 }); near(i.duration, 0.63, 0.005, 'd'); near(i.bounce, 0.5, 1e-9, 'b'); });
test('mola analitica = integracao numerica (3 regimes, v0 != 0)', () => {
  for (const b of [0.4, 0, -0.4]) { const s = E.springFromBounce(0.6, b); let x = 0.2, v = 3; const dt = 1e-5;
    for (let i = 0; i < 50000; i++) { v += (-s.stiffness * (x - 1) - s.damping * v) * dt; x += v * dt; }
    const a = E.springState(0.5, s, 0.2, 1, 3); near(a.x, x, 1e-3, 'x ' + b); near(a.v, v, 1e-2, 'v ' + b); } });
test('springTrack: velocidade continua e determinista', () => {
  const k = [[0, 0], [0.2, 100], [0.45, -50, E.SPRINGS.bouncy]];
  for (const t of [0.2, 0.45]) near(E.springTrack(t - 1e-6, k).v, E.springTrack(t + 1e-6, k).v, 0.1, 'v');
  assert.equal(E.springTrack(0.7, k).x, E.springTrack(0.7, k).x); near(E.springTrack(5, k).x, -50, 1e-3, 'fim'); });
test('track: passa nas chaves, monotonica e continua', () => {
  const k = [[0, 0], [1, 10], [1.5, 30], [3, 30]];
  for (const [t, v] of k) near(E.track(t, k), v, 1e-9, 'chave');
  let prev = 0; for (let t = 0; t <= 3; t += 0.001) { const x = E.track(t, k); assert.ok(x >= prev - 1e-9 && x <= 30 + 1e-9, 'mono ' + t); prev = x; }
  near(E.velocity(t => E.track(t, k), 1 - 2e-3), E.velocity(t => E.track(t, k), 1 + 2e-3), 1, 'v'); });
test('zoomPan', () => { for (const [a, b] of [[[0, 0, 100], [900, 300, 150]], [[0, 0, 100], [0, 0, 400]]]) { const f = E.zoomPan(a, b);
  f(0).forEach((v, i) => near(v, a[i], 1e-6, 'a')); f(1).forEach((v, i) => near(v, b[i], 1e-6, 'b')); assert.ok(f.seconds > 0); } });
test('texto e duracao', () => { near(E.staggered(0.8, 39, 40), 1, 1e-9, 'ultima letra <= total+dur'); near(E.letterIn(5, 0, 5).dy, 0, 1e-9, 'dy'); near(E.durationFor(0.25), 0.6, 1e-9, 'ref'); });

// ajuste contra o reel: posições medidas (px de um quadro 720x1280, 30 fps)
const rms = (ys, f0, t0, D, ease) => { // x0 e x1 por mínimos quadrados
  const e = ys.map((_, i) => ease(E.prog((f0 + i) / 30, t0, D))), m = a => a.reduce((s, x) => s + x, 0) / a.length;
  const me = m(e), my = m(ys), k = e.reduce((s, x, i) => s + (x - me) * (ys[i] - my), 0) / e.reduce((s, x) => s + (x - me) ** 2, 0);
  return Math.sqrt(m(ys.map((y, i) => (y - my - k * (e[i] - me)) ** 2))); };
const wipe = [720, 658, 501, 285, 154, 82, 40, 16, 4, 0, 0, 0];
const shrink = [719, 718, 706, 673, 603, 462, 307, 220, 172, 143, 121, 105];
test('reel: painel e encolhimento', () => { const a = rms(wipe, 441, 14.706, 0.287, E.CURVES.reelWipe), b = rms(shrink, 273, 9.148, 0.461, E.CURVES.reelShrink);
  assert.ok(a < 1.5, 'wipe ' + a); assert.ok(b < 4, 'shrink ' + b); console.log('RMS reel: painel', a.toFixed(2), 'px; encolhimento', b.toFixed(2), 'px'); });
console.log(`ok: ${n} testes`);

if (process.argv.includes('--tabela')) {
  console.log('| curva | pico de velocidade (x média) | no tempo | 50% do caminho em | 90% em |');
  for (const k of ['linear', 'cssEaseOut', 'quadOut', 'cubicOut', 'quartOut', 'quintOut', 'expoOut', 'cssEaseInOut', 'cubicInOut', 'quintInOut', 'expoInOut', 'm3Standard', 'm3EmphasizedDecel', 'carbonEnterExpr', 'fluentDecelMax', 'reelDraw', 'reelWipe', 'reelShrink']) {
    const f = eases[k]; let pk = 0, at = 0, a = null, b = null;
    for (let i = 0; i < 1000; i++) { const p = i / 1000, v = (f(p + 0.001) - f(p)) * 1000; if (v > pk + 1e-6) { pk = v; at = p; } if (a === null && f(p) >= 0.5) a = p; if (b === null && f(p) >= 0.9) b = p; }
    console.log(`| ${k} | ${pk.toFixed(1)} | ${Math.round(at * 100)}% | ${Math.round(a * 100)}% | ${Math.round(b * 100)}% |`);
  }
  console.log('| mola (duration 1 s) | zeta | overshoot | pico em | 90% em | assenta a 1% | a 0,1% |');
  for (const bo of [-0.3, 0, 0.15, 0.3, 0.4]) { const s = E.springFromBounce(1, bo), i = E.springInfo(s); let b = 0; while (E.spring(b, s) < 0.9) b += 0.001;
    console.log(`| bounce ${bo} | ${i.zeta.toFixed(2)} | ${(i.overshoot * 100).toFixed(1)}% | ${isFinite(i.peakTime) ? i.peakTime.toFixed(2) + ' s' : '-'} | ${b.toFixed(2)} s | ${E.settleTime(s, 0.01).toFixed(2)} s | ${E.settleTime(s, 0.001).toFixed(2)} s |`); }
  console.log('| preset | duration | bounce | overshoot | assenta 0,1% |');
  for (const [k, s] of Object.entries(E.SPRINGS)) { const i = E.springInfo(s); console.log(`| ${k} | ${i.duration.toFixed(2)} s | ${i.bounce.toFixed(2)} | ${(i.overshoot * 100).toFixed(1)}% | ${E.settleTime(s).toFixed(2)} s |`); }
}
