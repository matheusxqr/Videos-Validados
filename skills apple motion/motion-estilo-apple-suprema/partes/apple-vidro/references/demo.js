// demo.js: cápsula de vidro que surge, abre e deixa a página passar por trás. cena(ctx, t, tela) com tela(w,h) = canvas novo.
(function (raiz) {
  const V = typeof require !== 'undefined' ? require('./vidro.js') : raiz.Vidro;
  const FONTE = '"Inter Display", Inter, sans-serif', LIM = v => Math.min(1, Math.max(0, v));
  const mola = (t, resp, z) => { if (t <= 0) return 0; const w = 2 * Math.PI / resp, d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); };
  // página: linhas de texto grandes e blocos de imagem, andando pra cima
  function pagina(c, t, escuro) {
    c.fillStyle = escuro ? '#2B180A' : '#F6F0E9'; c.fillRect(0, 0, 1080, 1920); const dy = -360 * (1 - (1 - Math.min(1, t / 1.4)) ** 3);
    c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    ['Corte', 'Legenda', 'Som', 'Motion', 'Entrega'].forEach((s, i) => {
      const y = 420 + i * 420 + dy; c.font = `700 210px ${FONTE}`; c.fillStyle = escuro ? '#F6F0E9' : '#2B180A'; c.fillText(s, 72, y);
      c.fillStyle = i % 2 ? '#A95821' : '#C98A42'; c.beginPath(); c.roundRect(72, y + 50, 936, 130, 40); c.fill();
    });
  }
  function cena(ctx, t, tela, escuro = false) {
    pagina(ctx, t, escuro);
    const cop = V.copia(ctx.canvas, { blur: 18, tela });           // depois do fundo, antes de qualquer vidro
    const k = mola(t - 0.2, 0.45, 0.8), n = V.surge(t - 0.2), w = 300 + 460 * k, h = 172;
    const q = { x: 540 - w / 2, y: 980 - h / 2 + 60 * (1 - n), w, h, r: h / 2 };
    V.vidro(ctx, cop, q, { nivel: n, fundoClaro: !escuro, tinta: escuro ? [43, 24, 10, 0.45] : [255, 253, 250, 0.5], luz: V.luzAnda(t - 0.2), sombra: escuro ? 0.3 : 0.16, corSombra: escuro ? '10,5,2' : '43,24,10' });
    const a = LIM((t - 0.33) / 0.17), e = 1 - (1 - a) ** 3;
    if (e > 0) { ctx.save(); ctx.beginPath(); ctx.roundRect(q.x, q.y, q.w, q.h, q.r); ctx.clip(); ctx.globalAlpha = e; if (e < 0.98) ctx.filter = `blur(${20 * (1 - e)}px)`;
      ctx.font = `600 66px ${FONTE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = escuro ? '#F6F0E9' : '#2B180A'; ctx.fillText('Pronto pra postar', 540, q.y + h / 2 + 3); ctx.restore(); }
  }
  if (typeof module !== 'undefined') module.exports = { cena, pagina }; else raiz.VidroDemo = { cena, pagina };
})(typeof window !== 'undefined' ? window : globalThis);
