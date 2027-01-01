// node testa.js: confere molas, continuidade e repetição
const M = require('./morph.js'), ok = (c, m) => { if (!c) { console.error('FALHOU', m); process.exitCode = 1; } else console.log('ok', m); };
for (const [n, m] of Object.entries(M.MOLAS)) { let pico = 0, ult = 0; for (let t = 0; t < 3; t += 0.001) { const k = M.mola(t, m); pico = Math.max(pico, k); if (Math.abs(k - 1) > 0.01) ult = t; } console.log(n.padEnd(9), 'assenta (1%)', ult.toFixed(2) + ' s', 'sobra', ((pico - 1) * 100).toFixed(1) + '%'); ok(M.mola(0, m) === 0 && ult < 1.2, n + ' comeca em 0 e assenta'); }
const medido = [[.033, 982], [.1, 1050], [.133, 1118], [.2, 1144], [.233, 1162], [.267, 1170], [.3, 1174], [.4, 1166], [.5, 1150], [.633, 1146]];
const e = Math.sqrt(medido.reduce((s, [t, y]) => s + (918 + 228 * M.mola(t, M.MOLAS.balao) - y) ** 2, 0) / medido.length); ok(e < 12, 'balao: erro medio ' + e.toFixed(1) + ' px de 228');
const A = { x: 540, y: 1180, w: 560, h: 140, r: 70, cor: [169, 88, 33] }, B = { x: 540, y: 960, w: 936, h: 700, r: 78, cor: [255, 253, 250] };
// troca de alvo no meio: a velocidade da largura nao pode pular
const S = [{ t: 0, forma: A }, { t: .5, forma: B, mola: M.MOLAS.viva }, { t: .65, forma: A, mola: M.MOLAS.viva }], w = t => M.cadeia(S, t).w, v = t => (w(t + 1e-5) - w(t - 1e-5)) / 2e-5;
ok(Math.abs(v(.65 - 1e-4) - v(.65 + 1e-4)) < 20, 'alvo trocado no meio sem tranco (' + v(.65 - 1e-4).toFixed(0) + ' -> ' + v(.65 + 1e-4).toFixed(0) + ' px/s)');
ok(JSON.stringify(M.cadeia(S, .7)) === JSON.stringify(M.cadeia(S, .7)), 'mesmo t, mesmo quadro');
const p = t => M.antecipa(M.cadeia(S.slice(0, 2), t), t, .5).w; let salto = 0; for (let t = .3; t < 1.2; t += 1 / 600) salto = Math.max(salto, Math.abs(p(t + 1 / 600) - p(t))); ok(salto < 12, 'sem pulo na antecipacao (maior passo ' + salto.toFixed(1) + ' px em 1/600 s)');
