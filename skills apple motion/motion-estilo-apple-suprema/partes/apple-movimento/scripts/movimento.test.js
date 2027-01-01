// node movimento.test.js
const M = require('./movimento.js'), A = require('assert');
const perto = (a, b, e, m) => A(Math.abs(a - b) <= e, `${m}: ${a} x ${b}`);
// 1. fórmula fechada confere com simulação física (Runge-Kutta 4), com e sem velocidade inicial
for (const bounce of [-.5, -.1, 0, .15, .3, .7, 1]) for (const dur of [.15, .5, 1.1]) for (const v0 of [0, 4000, -2500]) {
  const { stiffness: k, damping: c } = M.fisica({ dur, bounce }), h = 1 / 20000, f = (x, v) => -k * (x - 100) - c * v;
  let x = 900, v = v0;
  for (let i = 1; i <= 20000; i++) {
    const a1 = f(x, v), v2 = v + h / 2 * a1, a2 = f(x + h / 2 * v, v2), v3 = v + h / 2 * a2, a3 = f(x + h / 2 * v2, v3), v4 = v + h * a3, a4 = f(x + h * v3, v4);
    x += h / 6 * (v + 2 * v2 + 2 * v3 + v4); v += h / 6 * (a1 + 2 * a2 + 2 * a3 + a4);
    if (i % 1000 === 0) { const s = M.mola(i * h, 900, 100, { dur, bounce }, v0); perto(s.x, x, 1e-2, `x b${bounce} d${dur}`); perto(s.v, v, 1, `v b${bounce} d${dur}`); }
  }
}
// 2. troca de alvo sem salto de posição nem de velocidade
const alvos = [{ t: 0, para: 900, m: M.PAPEL.cartao }, { t: .2, para: 300, m: M.PAPEL.jogado }, { t: .45, para: 1500, m: M.PAPEL.camera }];
for (const t of [.2, .45]) { const a = M.trilha(t - 1e-7, 1920, alvos), b = M.trilha(t + 1e-7, 1920, alvos); perto(a.x, b.x, .01, 'x na troca'); perto(a.v, b.v, 1, 'v na troca'); }
perto(M.trilha(9, 1920, alvos).x, 1500, .01, 'chega no último alvo');
// 3. ordem de avaliação não importa (função pura)
const antes = M.trilha(.33, 1920, alvos).x; M.trilha(5, 1920, alvos); A.strictEqual(M.trilha(.33, 1920, alvos).x, antes);
// 4. bounce 0 e negativo nunca passam do alvo; passaDoAlvo confere com o pico
for (const b of [-.3, 0]) for (let t = 0; t < 3; t += .001) A(M.p01(t, { dur: .5, bounce: b }) <= 1 + 1e-12);
for (const b of [.15, .3, .7]) { let m = 0; for (let t = 0; t < 3; t += .0005) m = Math.max(m, M.p01(t, { dur: .5, bounce: b })); perto(m - 1, M.passaDoAlvo({ bounce: b }), 1e-4, 'pico'); }
// 5. projeção e emenda
perto(M.projeta(1000), 499, .01, 'projeção normal'); perto(M.projeta(1000, .99), 99, .01, 'projeção rápida');
A.strictEqual(M.alvoMaisPerto(100, 2000, [0, 1000]), 1000); A.strictEqual(M.alvoMaisPerto(100, 0, [0, 1000]), 0);
perto(M.emenda(0, -3000, 400, M.PAPEL.camera).v, -3000, 1e-9, 'emenda'); perto(M.emenda(5, -3000, 400, M.PAPEL.camera).x, 0, .01, 'emenda chega');
{ const v = -4000, m = M.PAPEL.camera, r = M.recuoMinimo(v, m); let menor = 1e9, m2 = 1e9;
  for (let t = 0; t < 4; t += .001) { menor = Math.min(menor, M.emenda(t, v, r, m).x); m2 = Math.min(m2, M.emenda(t, v, r * .5, m).x); }
  A(menor >= -1e-6, 'recuo mínimo não passa'); A(m2 < -1, 'metade do recuo passa'); console.log('recuoMinimo(-4000, camera) =', r.toFixed(0), 'px'); }
{ const alvo = M.alvoSaida(960, -200); let t = 0; while (M.mola(t, 960, alvo, M.PAPEL.saida).x > -200) t += .0005; console.log('saida: fora do quadro em', t.toFixed(3), 's'); A(t < .25); }
A.strictEqual(M.amostras(0), 1); A.strictEqual(M.amostras(4800), 10); A.strictEqual(M.amostras(1e6), 32);
{ const a = { x: 100, y: 900, w: 300, h: 120, r: 60 }, b = { x: 0, y: 0, w: 1080, h: 1920, r: 0 }, m = M.PAPEL.forma;
  const i = M.vira(0, a, b, m), f = M.vira(9, a, b, m, M.maisLenta(m));
  for (const k of ['x', 'y', 'w', 'h', 'r']) { perto(i[k], a[k], 1e-9, 'vira começa em A ' + k); perto(f[k], b[k], 1e-3, 'vira chega em B ' + k); }
  A(M.p01(.2, m) > M.p01(.2, M.maisLenta(m)), 'tamanho anda na frente do centro'); }
const e = M.estica(9999, 300); perto(e.ao_longo * e.atraves, 1, 1e-12, 'área');
console.log('TUDO OK');
console.log('papel     dur  bounce | 50%   90%   99%(s) | passa% | v máx por px de percurso (1/s) e quando');
for (const [n, m] of Object.entries(M.PAPEL)) {
  const ate = a => { let t = 0; while (M.p01(t, m) < a) t += .0005; return t.toFixed(3); };
  let vm = 0, tm = 0; for (let t = 0; t < 2; t += .0005) { const v = M.mola(t, 0, 1, m).v; if (v > vm) { vm = v; tm = t; } }
  console.log(n.padEnd(9), m.dur.toFixed(2), m.bounce.toFixed(2), '|', ate(.5), ate(.9), M.assenta(m).toFixed(3), '|', (100 * M.passaDoAlvo(m)).toFixed(2), '|', vm.toFixed(2), tm.toFixed(3));
}
for (const b of [0, .15, .2, .3, .4, .7]) console.log('bounce', b, 'passa', (100 * M.passaDoAlvo({ bounce: b })).toFixed(2) + '%', 'assenta 1% em', M.assenta({ dur: 1, bounce: b }).toFixed(2), 'x dur; em t=dur:', M.p01(1, { dur: 1, bounce: b }).toFixed(4));
