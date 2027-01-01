// Montagem: que cena aparece quando, transicoes, e desfoque de movimento por subquadros
const DUR = 6;                                   // mude junto com o argumento de duracao do render
const lista = [], cena = (a, b, fn) => lista.push([a, b, fn]); // a ordem e a pilha: a ultima fica na frente
cena(0, 2.2, t => { fundo('luz'); gancho(t); });
cena(1.95, 4.35, t => entraCena(() => dado(t), P(t, 1.95, 2.24, E.varre), 'baixo', 0, { arco: 46, par: 0 }));
cena(3.95, 6, t => { const r = 1500 * P(t, 3.95, 4.35, E.io); X.save(); circ(360, 520, r); X.clip(); cta(t); X.restore(); });
function quadro(t) { X.setTransform(S, 0, 0, S, 0, 0); for (const [a, b, fn] of lista) if (t >= a && t < b) { X.save(); fn(t); X.restore(); } }
// Janelas rapidas: [ini, fim, subquadros]. So onde algo corre: texto parado fica nitido e o render fica leve.
const MB = [[.3, 1.4, 4], [1.95, 2.24, 12], [3.95, 4.3, 10], [4.8, 5.1, 4]];
const cv = document.getElementById('c'), CX = cv.getContext('2d', { willReadFrequently: true }), soma = new Uint16Array(1080 * 1920 * 4);
window.SEM_BLUR = /semblur/.test(location.search);
window.renderFrame = t => {
  t = Math.min(t, DUR - 1e-4); window.TQ = t;    // TQ = tempo do quadro: use em contador e texto que troca, senao o valor sai fantasma
  let N = 1; if (!window.SEM_BLUR) for (const [a, b, n] of MB) if (t >= a && t < b) N = Math.max(N, n);
  X = CX; if (N === 1) { X.reset(); return quadro(t); }
  soma.fill(0); for (let i = 0; i < N; i++) { X.reset(); quadro(clamp(t + ((i + .5) / N - .5) * OBT, 0, DUR - 1e-4)); const d = X.getImageData(0, 0, 1080, 1920).data; for (let j = 0, n = d.length; j < n; j++) soma[j] += d[j]; }
  const im = X.createImageData(1080, 1920), o = im.data, h = N >> 1; for (let j = 0, n = o.length; j < n; j++) o[j] = (soma[j] + h) / N; X.reset(); X.putImageData(im, 0, 0);
};
window.ERR = null; window.onerror = m => { window.ERR = String(m); };
Promise.all([200, 300, 450, 500, 600, 700, 740, 800].map(w => document.fonts.load(`${w} 40px PJS`, 'aãçéó@&'))).then(() => { window.READY = true; }).catch(e => { window.ERR = String(e); });
