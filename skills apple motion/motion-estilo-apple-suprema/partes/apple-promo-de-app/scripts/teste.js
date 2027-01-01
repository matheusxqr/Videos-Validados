/* node teste.js : confere a mola contra o que foi medido no tutorial e2 (1920x1080). */
const P = require('./promo-app.js'), a = require('assert');
const pico = (A, B, o) => { let m = -1e9, vale = 1e9, tp = 0, tv = 0; for (let t = 0; t < 1.2; t += 1 / 240) { const v = P.inercia(t, 0, A, B, o); if (v > m) { m = v; tp = t; } if (t > .3 && v < vale) { vale = v; tv = t; } } return { m, tp, vale, tv, fim: P.inercia(1.2, 0, A, B, o) }; };
const w = pico(410, 654), h = pico(124, 666); console.log('largura modelo', w, 'medido 714 em 0,25 s / 638 em 0,52 s'); console.log('altura modelo', h, 'medido 798 / 634');
a(Math.abs(w.m - 714) < 25 && Math.abs(h.m - 798) < 45 && Math.abs(w.vale - 638) < 12);
const l = [[0, 0], [.5, 100], [1.5, 40]]; let ant = 0; for (let t = 0; t < 3; t += 1 / 960) { const v = P.estados(t, l); a(Math.abs(v - ant) < 2, 'salto em ' + t); ant = v; }
a.strictEqual(P.aperto(5, 1), 1); a(Math.abs(P.aperto(1.09, 1) - .93) < 1e-9); a(Math.abs(P.palavra(3, 0, 0).fora) < 1e-6); console.log('ok');
