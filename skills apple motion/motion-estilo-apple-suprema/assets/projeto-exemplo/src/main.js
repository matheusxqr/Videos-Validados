// Montagem do vídeo 2 e desfoque de movimento por média de subquadros (adaptativo)
function quadro(t) {
  X.setTransform(1, 0, 0, 1, 0, 0); const q = window.TQ;
  // fundo: claro, escurece no problema, clareia na solução, escurece na marca, clareia na chamada (a luz sempre sobe)
  const f = forcaL(q), halos = f > .01 ? [{ x: luzX(q), y: 740 + DY, w: 200, h: 90, cor: '#C98A42', forca: .42 * f, alcance: 300, cauda: true }] : undefined;
  if (q < 3.58) fundoA({ de: 'pergaminho' }); else if (q < 4.62) fundoA({ de: 'pergaminho', para: 'noite', k: inv(3.58, 4.3, q), modo: 'sobe' }); else if (q < 16.2) fundoA({ de: 'noite' });
  else if (q < 33.7) fundoA({ de: 'pergaminho' }); else if (q < 34.5) fundoA({ de: 'pergaminho', para: 'noite', k: inv(33.7, 34.45, q), modo: 'sobe' }); else if (q < 38.46) fundoA({ de: 'noite', halos });
  else if (q < 39.3) fundoA({ de: 'noite', para: 'pergaminho', k: inv(38.46, 39.26, q), modo: 'sobe' }); else fundoA({ de: 'pergaminho' });
  X.translate(0, DY); if (t < 4.1) gancho(t); if (t >= 3.7 && t < 15.3) conversa(t); if (t >= 13.8 && t < 16.3) acabou(t);
  // o clipe: gancho e anexo
  if (t < 4.44) { const r = passos(t, [0, -DY, 1080, 1920, 0], [...R1, ...R2]); janelaV(r, (x, y, w, h) => hq(0, vClipe(window.TQ), x, y, w, h)); }
  if (t >= 15.36 && t < 21.86) { altoNivel(t); if (t > 18.4 && t < 21.7) bolso(t); if (t < 21.86) { const r = passos(t, [330, 1980, 420, 747, 60], R3); r[1] += thumbY(t); if (t < 21.7) janelaV(r, (x, y, w, h) => feed(t, x, y, w, h), { sombra: t > 18.7 ? 0 : 1 && somb.luz }); else alfa(some(t, 21.7, .14), () => janelaV(r, (x, y, w, h) => feed(t, x, y, w, h), { sombra: 0 })); } cursorBolso(t); }
  if (t >= 21.7 && t < 34.05) { if (t < 22.1) bolso(t); provas(t); } if (t >= 34.4 && t < 36.4) marca(t); if (t >= 36.3 && t < 39) escalar(t); if (t >= 38.7) chamada(t);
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
Promise.all([500, 540, 560, 600, 640, 650, 680, 700].map(w => document.fonts.load(`${w} 40px Inter`, 'aãçéíóR$+0123')).concat([...HV, ...SV, MURO, ...HQ.flat()].filter(Boolean).map(v => v.decode()))).then(() => { window.READY = true; }).catch(e => { window.ERR = String(e); });
