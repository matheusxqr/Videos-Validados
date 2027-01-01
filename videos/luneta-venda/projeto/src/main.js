// Montagem do reel da luneta: que cena aparece quando, trocas e desfoque de movimento por subquadros (tudo herdado da v1)
const LUZ = fn => t => { fundo('luz'); fn(t); };
const lista = []; // [ini, fim, fn]
const cena = (a, b, fn) => lista.push([a, b, fn]);
const claro = LUZ(() => {});
cena(0, 2.65, lA); cena(2.65, 4.09, LUZ(lB)); cena(2.47, 2.65, lB); cena(4.07, 6.2, lC);
cena(6.2, 9.05, lD); cena(6.2, 6.62, t => encolheCena(() => lC(t), encolheK(t, 6.23), [360, 557, 175, 175, 46], { fundo: 'azul', some: .5 }));
cena(8.6, 10.27, t => entraCena(() => lE(t), trilha([[6.92, 0], [6.967, .02], [7, .06], [7.033, .18], [7.067, .42], [7.1, .67], [7.133, .82], [7.167, .9], [7.2, .945], [7.25, .985], [7.3, 1]], t - DE), 'baixo', 0, { arco: 46, par: 0 }));
cena(10.27, 13.97, claro); cena(10.26, 12.06, lF); cena(10.26, 10.69, t => encolheCena(() => lE(t), encolheK(t, 10.28), [146, 592, 110, 110, 55], { fundo: 'azul', bk: trilha([[9.1, 0], [9.167, 3], [9.233, 7], [9.3, 10]], t - DF), ak: 1 - inv(9.14, 9.29, t - DF), sk: trilha([[9.1, 1], [9.167, .95], [9.233, .7], [9.3, .5]], t - DF) }));
cena(11.87, 13.97, lG); cena(13.95, 16.21, lH); cena(16.2, 20.52, claro); cena(16.42, 20.52, lI); cena(16.2, 16.57, seloH);
cena(20.2, SK, t => entraCena(() => lJ(t), E.varre(inv(20.21, 20.497, t)), 'dir', 60, { par: 0 }));
cena(SK, 29, claro); cena(22.8, 24.2, lK); cena(SK, 23.12, sobeJ); cena(23.92, 29, lL);
function quadro(t) { X.setTransform(S, 0, 0, S, 0, 0); for (const [a, b, fn] of lista) if (t >= a && t < b) { X.save(); fn(t); X.restore(); } }
// janelas rapidas: [ini, fim, subquadros]
const MB = [[0, .3, 6], [.3, 1.6, 4], [1.6, 2, 8], [2.47, 2.87, 8], [2.88, 3.27, 6], [3.8, 3.94, 8], [3.94, 4.09, 20], [4.09, 4.4, 8], [6.2, 6.55, 12], [8.63, 8.85, 20], [8.85, 9, 8], [9.55, 9.8, 6], [10.26, 10.61, 12], [11.05, 11.3, 8], [11.75, 12.06, 8], [12.06, 12.17, 6], [12.17, 12.65, 4], [13.68, 13.98, 20], [14.6, 14.85, 5], [14.85, 15.7, 5], [15.57, 15.85, 5], [16.2, 16.57, 12], [16.64, 16.95, 6], [17.54, 17.85, 6], [18.38, 18.69, 6], [19.12, 19.43, 6], [20.2, 20.46, 14], [20.46, 20.7, 6], [21.42, 21.95, 8], [22.76, 23.09, 18], [23.37, 23.59, 6], [23.9, 24.3, 6], [24.5, 25, 3], [25.39, 25.64, 5], [26.42, 26.76, 5], [27.26, 27.48, 8], [27.48, 27.91, 6]];
const cv = document.getElementById('c'), CX = cv.getContext('2d', { willReadFrequently: true }), soma = new Uint16Array(1080 * 1920 * 4);
window.SEM_BLUR = /semblur/.test(location.search);
window.renderFrame = t => {
  t = Math.min(t, DUR - 1e-4); window.TQ = t; let N = 1; if (!window.SEM_BLUR) for (const [a, b, n] of MB) if (t >= a && t < b) N = Math.max(N, n);
  X = CX; if (N === 1) { X.reset(); return quadro(t); }
  soma.fill(0); for (let i = 0; i < N; i++) { X.reset(); quadro(clamp(t + ((i + .5) / N - .5) * OBT, 0, DUR - 1e-4)); const d = X.getImageData(0, 0, 1080, 1920).data; for (let j = 0, n = d.length; j < n; j++) soma[j] += d[j]; }
  const im = X.createImageData(1080, 1920), o = im.data, h = N >> 1; for (let j = 0, n = o.length; j < n; j++) o[j] = (soma[j] + h) / N; X.reset(); X.putImageData(im, 0, 0);
};
window.ERR = null; window.onerror = m => { window.ERR = String(m); };
Promise.all([200, 300, 450, 500, 600, 700, 740, 800].map(w => document.fonts.load(`${w} 40px PJS`, 'aãçéíó@&')).concat(VID.map(v => v.decode()))).then(() => { window.READY = true; }).catch(e => { window.ERR = String(e); });
