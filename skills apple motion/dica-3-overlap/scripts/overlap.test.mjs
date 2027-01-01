import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as o from './overlap.js';
let n = 0; const ok = (nome, f) => { f(); n++; console.log('ok', nome); };
const perto = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} != ${b}`);

ok('puro: sem Date nem Math.random', () => {
  const src = readFileSync(new URL('./overlap.js', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
  assert.ok(!/Math\.random|\bDate\b|performance\.now/.test(src));
});
ok('stagger respeita passo e total', () => {
  perto(o.stagger(5)[4], 0.2); perto(Math.max(...o.stagger(40)), 0.5);
  assert.deepEqual(o.stagger(1), [0]); assert.deepEqual(o.stagger(0), []);
  for (const de of ['fim', 'centro', 'bordas', 'sorteio', 2]) for (const k of [4, 5]) {
    const r = o.stagger(k, { de }); assert.equal(r.length, k); assert.ok(r.every(x => x >= 0 && x <= 0.5)); assert.equal(Math.min(...r), 0);
  }
  assert.deepEqual(o.stagger(5, { de: 'centro', passo: 0.1 }), [0.2, 0.1, 0, 0.1, 0.2]);
  assert.deepEqual(o.stagger(4, { de: 'sorteio' }), o.stagger(4, { de: 'sorteio' }));
  assert.equal(o.staggerGrade(3, 2).length, 6);
});
ok('cronograma: sobreposição exata entre cenas', () => {
  const p = o.cronograma([{ id: 'a', inicio: 0 }, { id: 'b', inicio: 3 }, { id: 'c', inicio: 6 }], 9);
  perto(p[0].sai[1] - p[1].inicio, 4 / 30); perto(p[1].sai[1] - p[2].inicio, 4 / 30);
  assert.ok(p[0].sai[0] <= p[1].fala);
  assert.equal(o.cenasEm(p, p[1].inicio + 0.01).length, 2);
  for (let f = 0; f <= 270; f++) assert.ok(o.cenasEm(p, f / 30).length >= 1, 'buraco em ' + f);
});
ok('auditar e trechosParados', () => {
  const r = o.auditar([0.5, 1, 3], 4);
  assert.equal(r.buracos.length, 2);
  const d = [...Array(10).fill(1), ...Array(20).fill(0), 1];
  assert.equal(o.trechosParados(d).length, 1);
});
ok('texto por letra e palavra', () => {
  const l = o.textoPorLetra(10, 'não tem vida');
  assert.equal(l.length, 12); assert.ok(l.filter(x => x.t0 !== null).every(x => x.alfa === 1 && x.dy === 0 && x.blur === 0));
  assert.ok(o.textoPorLetra(0, 'abc').every(x => x.alfa === 0));
  const ts = l.filter(x => x.t0 !== null).map(x => x.t0); perto(ts[1] - ts[0], 0.02);
  const tempos = o.temposDeSegmento('a tela nunca morre', 25.6, 26.8);
  assert.equal(tempos.length, 4); assert.ok(tempos.every((v, i) => i === 0 || v > tempos[i - 1]));
  perto(o.textoPorPalavra(0, 'a tela', { tempos: [1, 2] })[1].t0, 1.95);
  perto(o.saidaTexto(5, { t0: 1 }).alfa, 0); perto(o.tempoLeitura('um dois três quatro'), 1.32);
});
ok('follow through', () => {
  const f = t => t * 100; perto(o.seguir(f, 1, 0.1), 90); assert.equal(o.cadeia(f, 1, 4).length, 4);
  assert.equal(o.assentar(0, 1), 0); assert.ok(Math.abs(o.assentar(2, 1)) < 0.01);
  assert.ok(o.arrasto(f, 1) < 0);
  const c = o.cartaoComFilhos(5, 0, 3); perto(c.cartao.x, 0); assert.equal(c.filhos.length, 3);
});
ok('ambiente fecha o loop', () => {
  const L = 59.9;
  for (const fn of [t => o.respirar(t, { loop: L }), t => o.flutuar(t, { loop: L }).x, t => o.orbitar(t, { loop: L }).y, t => o.parallax(t, 'frente', { loop: L }).y]) perto(fn(0), fn(L), 1e-6);
  perto(o.tempoEmLoop(-1, L), 58.9); perto(o.empurrao(1, 0), 1.025);
});
ok('velocidade das camadas (px/s)', () => {
  for (const c of ['foco', 'fundo', 'frente']) {
    let max = 0;
    for (let f = 0; f < 600; f++) { const a = o.parallax(f / 30, c), b = o.parallax((f + 1) / 30, c); max = Math.max(max, Math.hypot(b.x - a.x, b.y - a.y) * 30); }
    console.log('   ', c, max.toFixed(0), 'px/s pico'); assert.ok(max > 5 && max < 160);
  }
});
ok('foco único', () => {
  const al = [{ id: 'a', t: 0 }, { id: 'b', t: 1 }];
  perto(o.focoEm(al, 0.5).a, 1); perto(o.focoEm(al, 2).b, 1); const m = o.focoEm(al, 1.1); perto(m.a + m.b, 1);
});
ok('transições: extremos e nunca tela vazia', () => {
  const de = { x: 400, y: 900, w: 200, h: 200, r: 100 }, para = { x: 100, y: 500, w: 880, h: 600, r: 40 };
  for (const nome of Object.keys(o.TRANSICOES)) for (let i = 0; i <= 20; i++) {
    const r = o.transicao(nome, i / 20, { dur: 1, de, para: nome === 'encolher' ? de : para });
    for (const s of [r.a, r.b]) for (const k of ['x', 'y', 'escala', 'alfa', 'blur']) assert.ok(Number.isFinite(s[k]), nome + k);
    assert.ok(Math.max(r.a.alfa, r.b.alfa) > 0.3 || nome === 'morph' || nome === 'sobeDesfoca', `${nome} vazio p=${i / 20}: ${r.a.alfa} ${r.b.alfa}`);
  }
  for (const nome of ['sobeDesfoca', 'morph']) {
    let min = 9; for (let i = 0; i <= 100; i++) { const r = o.transicao(nome, i / 100, { dur: 1, de, para }); min = Math.min(min, r.a.alfa + r.b.alfa); }
    console.log('   ', nome, 'menor alfa somado', min.toFixed(2)); assert.ok(min > 0.05);
  }
});
ok('desenho em contexto falso', () => {
  const chamadas = {};
  const ctx = new Proxy({ globalAlpha: 1 }, { get: (t, k) => (k in t ? t[k] : (...a) => { chamadas[k] = (chamadas[k] || 0) + 1; return k === 'measureText' ? { width: String(a[0]).length * 30 } : undefined; }), set: (t, k, v) => { t[k] = v; return true; } });
  o.desenharTexto(ctx, o.textoPorLetra(9, 'um dois'), 540, 900, { destaque: { 1: '#00f' } });
  o.desenharTexto(ctx, o.textoPorPalavra(9, 'um dois'), 540, 900);
  o.desenharTransicao(ctx, o.transicao('portal', 0.8, { dur: 1 }), () => {}, () => {}, { cor: '#00f' });
  o.comSombra(ctx, () => {});
  assert.ok(chamadas.fillText >= 8 && chamadas.arc >= 1);
});
console.log(n, 'testes ok');
