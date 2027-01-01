// uso: node motionblur.test.mjs  (só a matemática e os filtros; o desenho em Canvas não é testado)
import assert from 'node:assert/strict';
import * as m from './motionblur.js';

const perto = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);
let n = 0;
const teste = (nome, fn) => { fn(); n++; console.log('ok', nome); };

teste('exposição e comprimento do borrão', () => {
  perto(m.exposure(30, 180), 1 / 60);
  perto(m.blurLength(3000, 30, 180), 50);
  perto(m.blurLength(3000, 60, 180), 25);
});
teste('amostras ficam centradas no quadro', () => {
  const ts = m.sampleTimes(1, 8, { fps: 30, shutter: 180, phase: -90 });
  assert.equal(ts.length, 8);
  perto(ts.reduce((a, b) => a + b, 0) / 8, 1);
  assert.ok(ts[0] >= 1 - 1 / 120 && ts[7] <= 1 + 1 / 120);
});
teste('pesos somam 1', () => {
  for (const k of ['box', 'triangle']) perto(m.weights(9, k).reduce((a, b) => a + b, 0), 1);
});
teste('1 amostra a cada 2 px, com teto', () => {
  assert.equal(m.samplesFor(0), 1);
  assert.equal(m.samplesFor(40), 20);
  assert.equal(m.samplesFor(500), 32);
  assert.equal(m.samplesFor(500, { max: 64 }), 64);
});
teste('velocidade sai da pose', () => {
  const v = m.velocity(t => ({ x: 600 * t, y: 0 }), 1);
  perto(v.vx, 600, 1e-3); perto(v.vy, 0, 1e-3);
});
teste('média de branco e preto: 128 em sRGB, 188 em linear', () => {
  const q = [new Uint8ClampedArray([255, 255, 255, 255]), new Uint8ClampedArray([0, 0, 0, 255])];
  assert.equal(m.averageFrames(q)[0], 128);
  assert.equal(m.averageFrames(q, { linear: true })[0], 188);
});
teste('filtro do ffmpeg usa tmix e select', () => {
  const f = m.ffmpegShutter(30, 8, 180);
  assert.equal(f.renderFps, 240);
  assert.match(f.vf, /tmix/); assert.match(f.vf, /select/);
});
teste('blur in zera e blur out cresce', () => {
  perto(m.blurIn(10, { start: 0 }).blur, 0);
  assert.ok(m.blurOut(10, { start: 0 }).blur > 11);
  assert.equal(m.cssBlur(0.1), 'none');
});
console.log(`${n} testes ok`);
