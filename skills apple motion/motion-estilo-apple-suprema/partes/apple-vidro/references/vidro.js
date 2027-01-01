// vidro.js: vidro barato em Canvas 2D, com refração de borda feita por anéis. Sem WebGL e sem mexer pixel a pixel.
// q = {x, y, w, h, r}, x,y = canto de cima à esquerda. Tudo é função pura do que tu passa.
(function (raiz) {
  const LIM = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sai = u => 1 - (1 - LIM(u)) ** 3;
  const TELA = (w, h) => new OffscreenCanvas(w, h);
  const trilho = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, Math.max(0, w), Math.max(0, h), LIM(r, 0, Math.min(w, h) / 2)); };

  /* 1x por quadro, pra TODAS as peças de vidro: cópia reduzida e borrada do que já foi desenhado. */
  function copia(fonte, { blur = 18, escala = 0.5, satura = 1.15, tela = TELA } = {}) {
    const W = fonte.width, H = fonte.height, c = tela(Math.round(W * escala), Math.round(H * escala)), g = c.getContext('2d');
    g.filter = `blur(${blur * escala}px) saturate(${satura})`; g.drawImage(fonte, 0, 0, c.width, c.height); g.filter = 'none';
    return { img: c, W, H };
  }

  /* Desvio da luz a u (0 = borda, 1 = fim do bisel), em px. Perfil convexo y = (1-(1-u)^4)^(1/4), índice 1,5 (Snell). */
  function desvio(u, bisel) {
    u = LIM(u, 0.02, 1); const v = 1 - u, y = (1 - v ** 4) ** 0.25, inc = v ** 3 / y ** 3; // dy/du
    const a = Math.atan(inc), b = Math.asin(Math.sin(a) / 1.5);
    return y * bisel * Math.tan(a - b);
  }
  const PICO = (() => { let m = 0; for (let u = 0.02; u <= 1; u += 0.01) m = Math.max(m, desvio(u, 1)); return m; })();

  /* cop = resultado de copia(). Opções: forca = px de desvio na borda; bisel = largura da faixa que entorta;
     tinta = [r,g,b,alfa]; luz = ângulo em graus de onde vem o brilho (-120 = cima à esquerda); fundoClaro inverte a borda. */
  function vidro(ctx, cop, q, o = {}) {
    const { forca = 26, bisel = Math.min(44, q.h * 0.36, q.w * 0.36), aneis = 14, aumento = 1.04, tinta = [255, 253, 250, 0.16],
      luz = -120, brilho = 0.9, fundoClaro = false, corSombra = '43,24,10', sombra = 0.14, nivel = 1, press = 0 } = o;
    if (nivel <= 0) return;
    const { x, y, w, h } = q, r = LIM(q.r, 0, Math.min(w, h) / 2), cx = x + w / 2, cy = y + h / 2;
    ctx.save(); ctx.globalAlpha *= LIM(nivel * 2.5); // a peça aparece ganhando LENTE; a opacidade fecha cedo
    // sombra só do lado de fora
    if (sombra > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(x - 400, y - 400, w + 800, h + 800); ctx.roundRect(x, y, w, h, r); ctx.clip('evenodd');
      ctx.shadowColor = `rgba(${corSombra},${sombra})`; ctx.shadowBlur = Math.min(90, h * 0.45); ctx.shadowOffsetY = Math.min(32, h * 0.12);
      ctx.fillStyle = '#000'; trilho(ctx, x, y, w, h, r); ctx.fill(); ctx.restore();
    }
    // anéis de fora pra dentro: cada um pinta o fundo um pouco mais esticado que o de dentro
    for (let i = 0; i < aneis; i++) {
      const u = i / (aneis - 1), d = u * bisel, dv = forca * nivel * desvio(u + 0.5 / aneis, 1) / PICO * (u < 1 ? 1 : 0);
      const m = 1 + (aumento - 1) * nivel, sx = m * (w / 2) / Math.max(1, w / 2 - dv), sy = m * (h / 2) / Math.max(1, h / 2 - dv);
      ctx.save(); trilho(ctx, x + d, y + d, w - 2 * d, h - 2 * d, r - d); ctx.clip();
      ctx.translate(cx, cy); ctx.scale(sx, sy); ctx.translate(-cx, -cy); ctx.drawImage(cop.img, 0, 0, cop.W, cop.H); ctx.restore();
    }
    // tinta e, no toque, a luz que se espalha da base
    trilho(ctx, x, y, w, h, r); ctx.fillStyle = `rgba(${tinta[0]},${tinta[1]},${tinta[2]},${tinta[3] + 0.18 * press})`; ctx.fill();
    ctx.save(); trilho(ctx, x, y, w, h, r); ctx.clip();
    const A = luz * Math.PI / 180, L = Math.abs(Math.cos(A)) * w / 2 + Math.abs(Math.sin(A)) * h / 2, ux = Math.cos(A) * L, uy = Math.sin(A) * L;
    const faixa = (cor, a0, a1) => { const g = ctx.createLinearGradient(cx + ux, cy + uy, cx - ux, cy - uy);
      g.addColorStop(0, `rgba(${cor},${a0})`); g.addColorStop(0.32, `rgba(${cor},${a0 * 0.12})`); g.addColorStop(0.68, `rgba(${cor},${a1 * 0.12})`); g.addColorStop(1, `rgba(${cor},${a1})`); return g; };
    // borda escura larga e mole por dentro: dá espessura
    ctx.save(); ctx.filter = 'blur(6px)'; ctx.lineWidth = 12; ctx.strokeStyle = `rgba(${corSombra},${fundoClaro ? 0.12 : 0.16})`; trilho(ctx, x, y, w, h, r); ctx.stroke(); ctx.restore();
    // brilho mole e fio nítido, fortes nos dois cantos opostos
    ctx.save(); ctx.filter = 'blur(5px)'; ctx.lineWidth = 9; ctx.strokeStyle = faixa('255,250,240', 0.55 * brilho, 0.35 * brilho); trilho(ctx, x + 3, y + 3, w - 6, h - 6, r - 3); ctx.stroke(); ctx.restore();
    ctx.lineWidth = 4; ctx.strokeStyle = faixa('255,255,255', brilho, brilho * 0.75); trilho(ctx, x, y, w, h, r); ctx.stroke(); // metade de fora é cortada: sobram 2 px
    ctx.restore();
    if (fundoClaro) { ctx.lineWidth = 1.5; ctx.strokeStyle = `rgba(${corSombra},0.16)`; trilho(ctx, x - 0.75, y - 0.75, w + 1.5, h + 1.5, r + 0.75); ctx.stroke(); }
    ctx.restore();
  }

  /* Aparecer: lente e nível sobem juntos em 0,35 s. Sumir: passa t = tFim - tempo. */
  const surge = (t, dur = 0.35) => sai(t / dur);
  /* Luz que anda na borda: 40 graus em `dur`, uma vez, junto com o movimento da peça. */
  const luzAnda = (t, { de = -150, ate = -110, dur = 1.2 } = {}) => de + (ate - de) * sai(t / dur);

  const V = { copia, desvio, vidro, surge, luzAnda };
  if (typeof module !== 'undefined') module.exports = V; else raiz.Vidro = V;
})(typeof window !== 'undefined' ? window : globalThis);
