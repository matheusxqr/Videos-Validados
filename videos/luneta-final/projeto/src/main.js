// Montagem da versão final e desfoque de movimento por média de subquadros (adaptativo)
const FIM = 41.94, LZ = V1.LUZ3;
const lista = [], cena = (a, b, fn) => lista.push([a, b, fn]);
// --- cenas da versão 1, no espaço 720x1280 ---
{ const { c2, c3, c3b, c3topo, c4, c5a, c5b, c5c, c5d, folhaSobe, chicote, expande, app, rr, E, inv, H, W } = V1, luz = () => FORA_V1.fundo(V1.ctx(), 'pergaminho'), v = fn => t => V1.desenha(X, () => fn(t));
  cena(3.7, 12.9, v(c2)); cena(12.9, LZ, v(t => { c2(t); c3(t); }));
  cena(LZ, LZ + .48, v(t => { c2(t); c3(t); const p = E.troca(inv(LZ, LZ + .47, t)), x = V1.ctx(); x.save(); rr(0, H * (1 - p), W, H + 80, 70 * Math.min(1, (1 - p) * 12)); x.clip(); c3b(t); x.restore(); c3topo(t); }));
  cena(LZ + .48, 16.98, v(t => { c3b(t); c4(t); })); cena(16.98, 22.38, v(t => { luz(); c4(t); }));
  cena(22.38, 22.94, v(t => { luz(); c4(t); expande(t, 22.38, .54, [94, 600, 88, 88, 21], () => c5a(t), { antes: (x, y, w, h) => { const l = Math.max(w, h); app(x + w / 2, y + h / 2, l * 1.02, { sombra: 0 }); } }); }));
  cena(22.94, 25.15, v(c5a)); cena(25.15, 25.63, v(t => chicote(t, 25.15, .46, () => c5a(t), () => c5b(t))));
  cena(25.63, 27.35, v(c5b)); cena(27.35, 27.91, v(t => chicote(t, 27.35, .54, () => c5b(t), () => c5c(t))));
  cena(27.91, 30.84, v(c5c)); cena(30.84, 31.4, v(t => folhaSobe(t, 30.84, .56, () => c5c(t), () => c5d(t), -1))); cena(31.4, 34.1, v(c5d)); }
// o vídeo da abertura perde a cor e pousa no visor do programa de edição; a janela sobe por trás dele
const R2 = [[3.78, .66, [384, 693 - DY, 312, 555, 27]]];
function clipe(t) { const r = passos(t, [0, -DY, 1080, 1920, 0], [...R1, ...R2]), g = inv(3.95, 4.5, window.TQ), so = 1 - inv(5.3, 6.1, t);
  janelaV(r, (x, y, w, h) => { if (g < 1) video(X, VIDEOS.gancho, vClipe(window.TQ), x, y, w, h); if (g > 0) { X.save(); X.globalAlpha *= g; X.filter = 'grayscale(1) contrast(.7) brightness(.75)'; video(X, VIDEOS.gancho, vClipe(window.TQ), x, y, w, h); X.restore(); } }, { sombra: so > 0 ? [`rgba(43,24,10,${lerp(.2, .4, g) * so})`, 90, 36] : 0 }); }
function quadro(t) {
  X.setTransform(1, 0, 0, 1, 0, 0); const q = window.TQ, f = forcaL(q), no = fn => { X.save(); X.translate(0, DY); fn(); X.restore(); };
  if (t < 3.7) fundoA({ de: 'pergaminho', ...(q >= 3.58 ? { para: 'noite', k: inv(3.58, 4.3, q), modo: 'sobe' } : {}) });
  for (const [a, b, fn] of lista) if (t >= a && t < b) { X.save(); fn(t); X.restore(); }
  if (t < POUSO) no(() => { if (t < 4.1) gancho(t); clipe(t); if (t < 4.1) cursorG(t); });
  if (t < 34.1) return;
  const halos = f > .01 ? [{ x: luzX(q), y: 740 + DY, w: 200, h: 90, cor: '#C98A42', forca: .42 * f, alcance: 300, cauda: true }] : undefined, hf = P(q, FIM + .3, FIM + 1.5, E.outCubic), fimH = hf > .01 ? [{ x: 540, y: 850, w: 300, h: 300, r: 80, cor: '#E2B06C', forca: .3 * hf, alcance: 330, cauda: true }] : undefined;
  if (q < 38.46) fundoA({ de: 'noite', halos }); else if (q < 39.3) fundoA({ de: 'noite', para: 'pergaminho', k: inv(38.46, 39.26, q), modo: 'sobe' }); else fundoA({ de: 'pergaminho', halos: fimH });
  no(() => { if (t >= 34.4 && t < 36.4) marca(t); if (t >= 36.3 && t < 39) escalar(t);
    // a chamada sobe inteira e o ícone vem logo atrás
    if (t >= 38.7) { const e = E.sai(inv(FIM - .04, FIM + .34, t)); if (e > 0 && e < 1) camada(() => G(() => chamada(t), { y: -1500 * e }), { b: 16 * e, forca: true }); if (e <= 0) chamada(t); } });
  if (t > FIM) V1.desenha(X, () => V1.assina(t, FIM + .08));
}
const cv = document.getElementById('c'), CX = cv.getContext('2d', { willReadFrequently: true }), soma = new Uint16Array(1080 * 1920 * 4), OB2 = 1 / 60;
window.SEM_BLUR = /semblur/.test(location.search); window.NMAX = 24;
const pq = document.createElement('canvas'); pq.width = 108; pq.height = 192; const PQ = pq.getContext('2d', { willReadFrequently: true });
const mini = t => { X = CX; X.reset(); quadro(t); PQ.drawImage(cv, 0, 0, 108, 192); return PQ.getImageData(0, 0, 108, 192).data; };
const quantos = t => { const a = mini(clamp(t - OB2 / 2, 0, DUR - 1e-4)), b = mini(clamp(t + OB2 / 2, 0, DUR - 1e-4)); let mx = 0, n = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); if (d > 14) n++; if (d > mx) mx = d; } return mx < 12 ? 1 : n < 14 ? 5 : n < 60 ? 12 : n < 500 ? 16 : n < 2500 ? 20 : window.NMAX; };
window.renderFrame = t => {
  t = Math.min(t, DUR - 1e-4); window.TQ = Math.round(t * 60) / 60; X = CX; const N = window.SEM_BLUR ? 1 : quantos(t); window.NQ = N; if (N === 1) { X = CX; X.reset(); return quadro(t); }
  soma.fill(0); for (let i = 0; i < N; i++) { X = CX; X.reset(); quadro(clamp(t + ((i + .5) / N - .5) * OB2, 0, DUR - 1e-4)); const d = X.getImageData(0, 0, 1080, 1920).data; for (let j = 0, n = d.length; j < n; j++) soma[j] += d[j]; }
  const o0 = X.createImageData(1080, 1920), o = o0.data, h = N >> 1; for (let j = 0, n = o.length; j < n; j++) o[j] = (soma[j] + h) / N; X.reset(); X.putImageData(o0, 0, 0);
};
window.ERR = null; window.onerror = m => { window.ERR = String(m); };
Promise.all([400, 430, 450, 480, 500, 520, 540, 560, 600, 620, 640, 650, 660, 680, 700, 720, 740, 760, 800].map(w => document.fonts.load(`${w} 40px Inter`, 'aãçéíóR$+0123')).concat([...V1.imgs, ...Object.values(IMGV).flat()].map(v => v.decode()))).then(() => { window.READY = true; }).catch(e => { window.ERR = String(e); });
