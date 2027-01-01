// luz.js: blur progressivo e fio de luz (borda especular) em Canvas 2D. Funções puras: mesma entrada, mesmo quadro.
(function (raiz) {
  const nova = (w, h) => { const c = raiz.document ? document.createElement('canvas') : new OffscreenCanvas(w, h); c.width = w; c.height = h; return c; };
  const cache = {};
  const pega = (nome, w, h) => { const c = cache[nome]; if (c && c.width === w && c.height === h) { const x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h); return c; } return cache[nome] = nova(w, h); };

  // Blur progressivo: desfoca o que JÁ está desenhado em ctx, de 0 no início da faixa até o máximo na ponta.
  // lado 'baixo' ou 'cima'. Usa redução em vez de ctx.filter (3 níveis: 1/4, 1/8, 1/16), máscara de degradê em cada um.
  // Coordenadas em px reais do canvas. Chama depois do conteúdo e antes do texto que fica por cima.
  function blurProgressivo(ctx, { y, h, lado = 'baixo', niveis = [4, 8, 16] }) {
    const W = ctx.canvas.width, src = ctx.canvas, n = niveis.length;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    let ant = pega('orig', W, h); ant.getContext('2d').drawImage(src, 0, y, W, h, 0, 0, W, h);
    niveis.forEach((f, i) => {
      const pw = Math.ceil(W / f), ph = Math.ceil(h / f), p = pega('p' + i, pw, ph), px = p.getContext('2d');
      px.imageSmoothingQuality = 'high'; px.drawImage(ant, 0, 0, pw, ph); ant = p;
      const g = pega('g', W, h), gx = g.getContext('2d'); gx.imageSmoothingQuality = 'high'; gx.drawImage(p, 0, 0, W, h);
      const m = lado === 'baixo' ? gx.createLinearGradient(0, 0, 0, h) : gx.createLinearGradient(0, h, 0, 0);
      const a = i / (n + 1), b = (i + 1.6) / (n + 1); m.addColorStop(a, 'rgba(0,0,0,0)'); m.addColorStop(Math.min(1, b), '#000');
      gx.globalCompositeOperation = 'destination-in'; gx.fillStyle = m; gx.fillRect(0, 0, W, h);
      ctx.drawImage(g, 0, y);
    });
    ctx.restore();
  }

  // Fio de luz na borda do cartão. Alfas do conic-gradient do apple.com (tema escuro): .08, .48, .48, .08, 0, 0, .08.
  // giro em radianos: varia no máximo uns 0.35 rad com o tempo; giro completo vira enfeite.
  function fioDeLuz(ctx, x, y, w, h, r, { cor = '255,240,220', esp = 1.5, giro = 0, forca = 1 } = {}) {
    const g = ctx.createConicGradient(giro, x + w / 2, y + h / 2); // 0 rad = direita, igual a "from 90deg" no CSS
    [[0, .08], [64.8, .48], [115.2, .48], [180, .08], [208.8, 0], [331.2, 0], [360, .08]].forEach(([a, k]) => g.addColorStop(a / 360, `rgba(${cor},${k * forca})`));
    ctx.save(); ctx.strokeStyle = g; ctx.lineWidth = esp; ctx.beginPath(); ctx.roundRect(x + esp / 2, y + esp / 2, w - esp, h - esp, r - esp / 2); ctx.stroke(); ctx.restore();
  }
  // Texto aceso por uma luz que passa por trás (medido em "Apple's next big step for Siri", 62-65 s): letra apagada em cinza
  // escuro, miolo claro onde a luz está, fio frio em cima e quente embaixo. O brilho em volta vem do halo do fundos.js.
  // luz: x da luz em px. raio: metade da largura do trecho aceso. forca: 0 a 1 (usa pulsoDeLuz). Define ctx.font antes.
  function textoAceso(ctx, s, x, y, { luz, raio = 300, forca = 1, cor = '246,240,233', apagado = .22, frio = '196,206,226', quente = '201,138,66', fio = 2 }) {
    const g = (c, a, b) => { const r = ctx.createRadialGradient(luz, y, 0, luz, y, raio); r.addColorStop(0, `rgba(${c},${a})`); r.addColorStop(.35, `rgba(${c},${b + (a - b) * .82})`); r.addColorStop(1, `rgba(${c},${b})`); return r; };
    ctx.save();
    if (fio) { ctx.fillStyle = g(frio, .8 * forca, 0); ctx.fillText(s, x, y - fio); ctx.fillStyle = g(quente, .9 * forca, 0); ctx.fillText(s, x, y + fio); }
    ctx.fillStyle = g(cor, apagado + (1 - apagado) * forca, apagado); ctx.fillText(s, x, y); ctx.restore();
  }
  // Medido: acende em 0.20 s, cai pra ~55% em 1.2 s, apaga em 0.3 s. Sem o pisca do original, de propósito.
  function pulsoDeLuz(t, t0, t1) {
    const c = v => v < 0 ? 0 : v > 1 ? 1 : v, e = v => 1 - (1 - c(v)) ** 3;
    return e((t - t0) / .2) * (1 - .45 * c((t - t0 - .2) / 1.2)) * (1 - c((t - t1) / .3));
  }
  Object.assign(raiz, { blurProgressivo, fioDeLuz, textoAceso, pulsoDeLuz });
  if (typeof module !== 'undefined') module.exports = { blurProgressivo, fioDeLuz, textoAceso, pulsoDeLuz };
})(typeof window !== 'undefined' ? window : globalThis);
