// node testa.js: confere as molas contra os números da documentação da Apple e contra integração numérica
const A = require('./apple.js'); let ruim = 0;
const ok = (n, v, e, tol) => { const b = Math.abs(v - e) <= tol; if (!b) ruim++; console.log(b ? 'ok   ' : 'ERRO ', n, +v.toFixed(5), 'esperado', e); };
const d = A.mola({ duration: 0.5, bounce: 0.3 });
ok('doc Spring(.5,.3) rigidez', d.stiffness, 157.9, 0.05); ok('doc Spring(.5,.3) amortecimento', d.damping, 17.6, 0.05);
const d2 = A.mola({ mass: 1, stiffness: 100, damping: 10 });
ok('doc Spring(1,100,10) duração', d2.duration, 0.63, 0.005); ok('doc Spring(1,100,10) bounce', d2.bounce, 0.5, 1e-9);
for (const b of [-0.4, 0, 0.15, 0.3, 0.55]) for (const v0 of [0, 6]) { // RK4 contra a fórmula fechada
  const m = A.mola({ duration: 0.5, bounce: b }); let x = 0, v = v0; const h = 1e-4, ac = (x, v) => -m.stiffness * (x - 1) - m.damping * v; let pior = 0;
  for (let i = 1; i <= 10000; i++) {
    const k1 = v, l1 = ac(x, v), k2 = v + h / 2 * l1, l2 = ac(x + h / 2 * k1, v + h / 2 * l1), k3 = v + h / 2 * l2, l3 = ac(x + h / 2 * k2, v + h / 2 * l2), k4 = v + h * l3, l4 = ac(x + h * k3, v + h * l3);
    x += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); v += h / 6 * (l1 + 2 * l2 + 2 * l3 + l4);
    pior = Math.max(pior, Math.abs(x - m.valor(i * h, 0, 1, v0)), Math.abs(v - m.velocidade(i * h, 0, 1, v0)) / 100);
  }
  ok(`integração bounce ${b} v0 ${v0}`, pior, 0, 1e-6);
}
const e = 1e-6, P = [[0, 100], [0.2, 300], [0.35, 50]], T = (t) => A.trilha(t, 0, P);
for (const t of [0.2, 0.35]) { ok(`trilha contínua em ${t}`, T(t + e) - T(t - e), 0, 0.01); ok(`velocidade contínua em ${t}`, ((T(t + 2 * e) - T(t + e)) - (T(t - e) - T(t - 2 * e))) / e, 0, 1); }
ok('bezier .4,0,.6,1 no meio', A.curva.apple(0.5), 0.5, 1e-4);
console.log('\nmola          t50%   t90%   t99%   assenta(0,1%)  passa do alvo');
for (const [n, m] of Object.entries({ smooth: A.molas.smooth, snappy: A.molas.snappy, bouncy: A.molas.bouncy, 'spring .5/.825': A.molas.padraoAntigo, 'smooth 0,7': A.suave(0.7), 'wwdc24 letra': A.vivo(0.35, 0.4) })) {
  const q = (a) => { let t = 0; while (m.valor(t) < a) t += 1e-4; return t.toFixed(3); };
  console.log(n.padEnd(14), q(.5), q(.9), q(.99), m.assenta(.001).toFixed(3).padStart(8), (m.passagem() * 100).toFixed(2).padStart(12) + '%');
}
if (ruim) { console.log(ruim, 'erro(s)'); process.exit(1); } console.log('tudo certo');
