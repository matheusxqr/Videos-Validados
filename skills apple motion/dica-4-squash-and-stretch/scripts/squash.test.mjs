// node squash.test.mjs
import assert from 'node:assert/strict';
import * as S from './squash.js';
const b = S.criarBola({ x0: 360, y0: 420, chao: 754, R: 64 });
// determinismo
assert.deepEqual(b.estado(0.5), b.estado(0.5));
// nunca atravessa o chão, sem NaN, área constante
for (let f = 0; f < 120; f++) {
  const e = b.estado(f / 30);
  for (const k of ['x', 'y', 'sx', 'sy', 'angulo']) assert.ok(Number.isFinite(e[k]), k + f);
  const meia = e.R * (Math.abs(Math.sin(e.angulo)) < .7 ? e.sy : e.sx);
  assert.ok(e.y + meia <= 754 + 1e-6, 'atravessou ' + f);
  assert.ok(Math.abs(e.sx * e.sy - 1) < 1e-9, 'area');
}
// alturas dos quiques seguem e²
const i = b.impactos; assert.ok(i.length >= 3);
assert.ok(Math.abs(i[1].v / i[0].v - 0.8) < 1e-9);
// mola começa e termina nos alvos, nos 3 regimes
for (const zeta of [.38, 1, 1.5]) { assert.equal(S.mola(0, { de: .65, zeta }), .65); assert.ok(Math.abs(S.mola(5, { de: .65, zeta }) - 1) < 1e-3); }
assert.equal(S.aperto(0.1), 0.91); assert.ok(Math.abs(S.aperto(0.3) - 1) < 1e-9);
assert.equal(S.morph(0, { de: { w: 184 }, para: { w: 512 } }).w, 184);
assert.equal(S.morph(2, { de: { w: 184 }, para: { w: 512 } }).w, 512);
assert.ok(S.metaball([0, 0], 50, [120, 0], 30));
assert.equal(S.metaball([0, 0], 50, [500, 0], 30), null);
assert.equal(S.superelipse(0, 0, 10, 10, 4).length, 96);
// desenho roda com um ctx falso que rejeita número não finito
const grad = { addColorStop() {} };
const ctx = new Proxy({ globalAlpha: 1 }, { get: (o, k) => k in o ? o[k] : (...a) => { for (const v of a) if (typeof v === 'number') assert.ok(Number.isFinite(v), String(k)); return grad; } });
for (let f = 0; f < 90; f++) S.desenharBola(ctx, b, f / 30);
S.desenharMetaball(ctx, S.metaball([0, 0], 50, [90, 0], 30));
// tabela para conferir com o reel
console.log('impactos', i.map(x => `t=${x.t.toFixed(3)} A=${x.A.toFixed(2)}`).join(' | '), 'fim', b.fim.toFixed(2));
for (let f = 0; f < 18; f++) { const e = b.estado(f / 30); console.log(f, e.fase, 'y', e.y.toFixed(0), 'sx', e.sx.toFixed(2), 'sy', e.sy.toFixed(2)); }
console.log('texto sx', [0, .1, .2, .3, .4, .5, .67].map(t => S.textoElastico(t).sx.toFixed(2)).join(' '));
console.log('ok');
