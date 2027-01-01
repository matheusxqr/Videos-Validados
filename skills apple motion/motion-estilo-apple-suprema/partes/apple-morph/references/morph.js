// morph.js: uma forma só que muda de tamanho, canto, cor e conteúdo. Canvas 2D puro; tudo é função de t (segundos).
// Forma = {x, y, w, h, r, cor:[r,g,b]}  x,y = CENTRO. Assim ela cresce pros dois lados, como a ilha.
(function (raiz) {
  const LIM = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const MIX = (a, b, k) => a + (b - a) * k;
  const sai = u => 1 - (1 - LIM(u)) ** 3;

  /* Mola em fórmula fechada: 0 -> 1. resp = resposta em s, z = amortecimento, v0 = velocidade inicial (percursos por s). */
  function mola(t, { resp = 0.5, z = 1, v0 = 0 } = {}) {
    if (t <= 0) return 0;
    const w = 2 * Math.PI / resp;
    if (z >= 0.9999) return 1 - Math.exp(-w * t) * (1 + (w - v0) * t);
    const d = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + (z * w - v0) / d * Math.sin(d * t));
  }
  const MOLAS = {
    ilhaReal: { resp: 0.30, z: 1 },               // assenta em 0,32 s, sem sobra. Alvo: a ilha filmada, 0,33 s
    calma: { resp: 0.42, z: 1 },                  // escolha nossa: 0,44 s, sem sobra. Padrão pro anúncio
    viva: { resp: 0.50, z: 0.75 },                // escolha nossa: passa 2,8% do percurso
    balao: { resp: 0.63, z: 0.62, v0: 7 },        // ajuste no balão que vira player: pico 0,30 s, sobra 12%, erro médio 3,3%
    pilula: { resp: 0.32, z: 0.76 },              // ajuste na pílula de vidro que abre: erro médio 6%
  };

  /* Cadeia: estados = [{t, forma, mola?, molaH?}]. Soma uma mola por mudança, então o alvo pode trocar no meio sem tranco.
     molaH separa a altura da largura (a altura costuma chegar primeiro). */
  function cadeia(estados, t) {
    const a = estados[0].forma, f = { x: a.x, y: a.y, w: a.w, h: a.h, r: a.r, cor: (a.cor || [255, 255, 255]).slice() };
    for (let i = 1; i < estados.length; i++) {
      const e = estados[i], p = estados[i - 1].forma, q = e.forma, dt = t - e.t;
      if (dt <= 0) break;
      const kw = mola(dt, e.mola || MOLAS.calma), kh = mola(dt, e.molaH || e.mola || MOLAS.calma), kc = corAdianta(dt);
      f.x += (q.x - p.x) * kw; f.w += (q.w - p.w) * kw;
      f.y += (q.y - p.y) * kh; f.h += (q.h - p.h) * kh;
      f.r += (q.r - p.r) * Math.min(1, kw);
      const c0 = p.cor || [255, 255, 255], c1 = q.cor || c0;
      for (let j = 0; j < 3; j++) f.cor[j] += (c1[j] - c0[j]) * kc;
    }
    return trava(f);
  }
  const trava = f => { f.w = Math.max(1, f.w); f.h = Math.max(1, f.h); f.r = LIM(f.r, 0, Math.min(f.w, f.h) / 2); return f; };

  /* A cor chega antes do tamanho: 80% em 0,13 s (medido no balão que vira player). */
  const corAdianta = t => t <= 0 ? 0 : 1 - Math.exp(-t / 0.081);

  /* Antecipação: encolhe 3% em 0,10 s ANTES do morph (medido). t0 = instante em que o morph dispara. */
  function antecipa(f, t, t0, q = 0.03, dur = 0.10) {
    const ida = sai((t - t0 + dur) / dur), volta = t > t0 ? Math.exp(-(t - t0) / 0.05) : 1, k = 1 - q * ida * volta;
    return trava({ ...f, w: f.w * k, h: f.h * k });
  }

  /* Tranco vertical da ilha quando algo bate nela: sobe em 0,07 s, solta com constante de 0,125 s (ajuste nos quadros medidos). */
  const tranco = t => t <= 0 ? 0 : t < 0.07 ? sai(t / 0.07) : Math.exp(-(t - 0.07) / 0.125);

  /* Troca de conteúdo, contada do começo do morph. O velho some antes de o novo ficar legível. */
  function conteudo(t, { saiEm = 0.10, entraEm = 0.13, foca = 0.14, blur = 18 } = {}) {
    const a = LIM(t / saiEm), b = sai((t - entraEm) / foca);
    return { velho: { alfa: 1 - a, blur: blur * a }, novo: { alfa: b, blur: blur * (1 - b), escala: 0.94 + 0.06 * b } };
  }

  const css = c => `rgb(${c.map(v => Math.round(LIM(v, 0, 255))).join(',')})`;
  function trilho(ctx, f) { ctx.beginPath(); ctx.roundRect(f.x - f.w / 2, f.y - f.h / 2, f.w, f.h, f.r); }

  /* Desenha a forma com sombra opcional {cor:'43,24,10', alfa, y, blur} */
  function forma(ctx, f, sombra) {
    ctx.save();
    if (sombra) { ctx.shadowColor = `rgba(${sombra.cor || '43,24,10'},${sombra.alfa ?? 0.12})`; ctx.shadowBlur = sombra.blur ?? 60; ctx.shadowOffsetY = sombra.y ?? 24; }
    ctx.fillStyle = css(f.cor); trilho(ctx, f); ctx.fill(); ctx.restore();
  }
  /* Desenha conteúdo recortado na forma. desenho(ctx) usa o CENTRO da forma como origem (0,0) e tamanho FIXO, nunca esticado. */
  function dentro(ctx, f, est, desenho) {
    if (est.alfa <= 0.003) return;
    ctx.save(); trilho(ctx, f); ctx.clip();
    ctx.globalAlpha *= est.alfa; if (est.blur > 0.4) ctx.filter = `blur(${est.blur.toFixed(2)}px)`;
    ctx.translate(f.x, f.y); const s = est.escala || 1; ctx.scale(s, s); desenho(ctx); ctx.restore();
  }
  /* Desfoque de movimento: média de n subquadros, obturador de 180 graus. pinta(ctx, t) desenha o quadro INTEIRO, fundo incluído.
     tela(w,h) cria um canvas auxiliar (OffscreenCanvas no navegador). */
  function subquadros(ctx, t, pinta, { n = 8, fps = 60, obt = 0.5, tela = (w, h) => new OffscreenCanvas(w, h) } = {}) {
    const W = ctx.canvas.width, H = ctx.canvas.height, c = tela(W, H), g = c.getContext('2d');
    for (let i = 0; i < n; i++) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); pinta(g, t + (i + 0.5) / n * obt / fps);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(c, 0, 0); ctx.restore();
    }
  }
  const M = { LIM, MIX, sai, mola, MOLAS, cadeia, corAdianta, antecipa, tranco, conteudo, css, trilho, forma, dentro, subquadros };
  if (typeof module !== 'undefined') module.exports = M; else raiz.Morph = M;
})(typeof window !== 'undefined' ? window : globalThis);
