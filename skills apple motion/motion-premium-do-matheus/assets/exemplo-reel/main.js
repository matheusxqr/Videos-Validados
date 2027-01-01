// Montagem: que cena aparece quando, transicoes e desfoque de movimento por subquadros
const DUR = 59.8833;
const LUZ = fn => t => { fundo('luz'); fn(t); };
const lista = []; // [ini, fim, fn]
const cena = (a, b, fn) => lista.push([a, b, fn]);
cena(0, 2.13, cena1); cena(2.13, 3.56, LUZ(cena2)); cena(1.95, 2.13, cena2); cena(3.56, 4.93, cena3);
cena(4.93, 7.3, cena4); cena(4.93, 5.35, t => encolheCena(() => cena3(t), encolheK(t, 4.96), [360, 557, 175, 175, 46], { fundo: 'azul', some: .5 }));
cena(6.9, 9.1, t => entraCena(() => cena5(t), trilha([[6.92, 0], [6.967, .02], [7, .06], [7.033, .18], [7.067, .42], [7.1, .67], [7.133, .82], [7.167, .9], [7.2, .945], [7.25, .985], [7.3, 1]], t), 'baixo', 0, { arco: 46, par: 0 }));
cena(9.1, 11.48, cena6); cena(9.1, 9.53, t => encolheCena(() => cena5(t), encolheK(t, 9.12), [146, 592, 110, 110, 55], { fundo: 'azul', bk: trilha([[9.1, 0], [9.167, 3], [9.233, 7], [9.3, 10]], t), ak: 1 - inv(9.14, 9.29, t), sk: trilha([[9.1, 1], [9.167, .95], [9.233, .7], [9.3, .5]], t) }));
cena(11.48, 14.99, t => fundo('luz')); cena(11.1, 13.01, cena7); cena(12.82, 14.99, cena8);
if (window.cenas2) window.cenas2(); if (window.cenas3) window.cenas3();
function quadro(t) { X.setTransform(S, 0, 0, S, 0, 0); for (const [a, b, fn] of lista) if (t >= a && t < b) { X.save(); fn(t); X.restore(); } }
// janelas rapidas: [ini, fim, subquadros]
const MB = [[0, .3, 6], [.3, 1.5, 4], [1.95, 2.35, 8], [2.36, 2.75, 6], [3.28, 3.42, 8], [3.42, 3.57, 24], [4.05, 4.4, 6], [4.93, 5.3, 12], [6.93, 7.15, 20], [7.15, 7.3, 8], [9.1, 9.45, 12], [11.1, 11.5, 8], [12.72, 13.12, 6], [13.12, 13.6, 4], [14.71, 14.95, 12], ...(window.MB2 || []), ...(window.MB3 || [])];
const cv = document.getElementById('c'), CX = cv.getContext('2d', { willReadFrequently: true }), soma = new Uint16Array(1080 * 1920 * 4);
window.SEM_BLUR = /semblur/.test(location.search);
window.renderFrame = t => {
  t = Math.min(t, DUR - 1e-4); window.TQ = t; let N = 1; if (!window.SEM_BLUR) for (const [a, b, n] of MB) if (t >= a && t < b) N = Math.max(N, n);
  X = CX; if (N === 1) { X.reset(); return quadro(t); }
  soma.fill(0); for (let i = 0; i < N; i++) { X.reset(); quadro(clamp(t + ((i + .5) / N - .5) * OBT, 0, DUR - 1e-4)); const d = X.getImageData(0, 0, 1080, 1920).data; for (let j = 0, n = d.length; j < n; j++) soma[j] += d[j]; }
  const im = X.createImageData(1080, 1920), o = im.data, h = N >> 1; for (let j = 0, n = o.length; j < n; j++) o[j] = (soma[j] + h) / N; X.reset(); X.putImageData(im, 0, 0);
};
window.ERR = null; window.onerror = m => { window.ERR = String(m); };
Promise.all([200, 300, 450, 500, 600, 700, 740, 800].map(w => document.fonts.load(`${w} 40px PJS`, 'aãçéó@&'))).then(() => { window.READY = true; }).catch(e => { window.ERR = String(e); });
