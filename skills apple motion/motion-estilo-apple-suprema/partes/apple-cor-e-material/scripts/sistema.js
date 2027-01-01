/* Sistema visual (cor, superfície, raio, sombra) em Canvas 2D. Funções puras: mesmo t, mesmo quadro.
 * Medidas em px de um quadro 1080x1920. Origem de cada número em references/valores.md */
(function (raiz, f) { const a = f(); if (typeof module === 'object' && module.exports) module.exports = a; else raiz.Sistema = a; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, k) => a + (b - a) * k;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const cor = (h, a) => `rgba(${rgb(h).join(',')},${a})`;
  // cor que resulta de h com opacidade a por cima do fundo b
  const achata = (h, a, b) => '#' + rgb(h).map((v, i) => Math.round(mix(rgb(b)[i], v, a)).toString(16).padStart(2, '0')).join('').toUpperCase();
  const lum = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

  function tema(escuro = false) {
    const t = escuro
      ? { fundo: '#2B180A', superficie: '#3A2413', superficie2: '#4A3120', texto: '#F6F0E9', acento: '#C98A42', sobreAcento: '#2B180A', acentoTexto: '#E0A65E', verde: '#6FCF8B', sec: 0.68, sep: 0.18 }
      : { fundo: '#F6F0E9', superficie: '#FFFDFA', superficie2: '#FFFDFA', texto: '#2B180A', acento: '#A95821', sobreAcento: '#FFFDFA', acentoTexto: '#A95821', verde: '#25763F', sec: 0.68, sep: 0.18 };
    t.escuro = escuro;
    t.secundario = cor(t.texto, t.sec); t.terciario = cor(t.texto, 0.45); t.separador = cor(t.texto, t.sep);
    t.sombra = escuro ? '#000000' : '#2B180A';
    return t;
  }

  const PT = 1080 / 393;                          // 1 pt de iPhone de 393 pt em px do quadro
  const pt = v => Math.round(v * PT);
  // Raio de dentro = raio de fora menos a folga. Folga maior que o raio: cai no raio mínimo.
  const raioDentro = (fora, folga, minimo = 0) => Math.max(minimo, fora - folga);

  // Canto que entra na curva aos poucos (aproximação própria, não é a fórmula da Apple). Cápsula: r = h/2 vira arco comum.
  function forma(ctx, x, y, w, h, r, novo = true) {
    r = Math.min(r, w / 2, h / 2); if (novo) ctx.beginPath();
    if (r <= 0) { ctx.rect(x, y, w, h); return; }
    if (r >= Math.min(w, h) / 2 / 1.25) {
      ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); return;
    }
    const a = 1.25 * r, c = 0.364 * r, X = x + w, Y = y + h;
    ctx.moveTo(x + a, y); ctx.lineTo(X - a, y); ctx.bezierCurveTo(X - c, y, X, y + c, X, y + a);
    ctx.lineTo(X, Y - a); ctx.bezierCurveTo(X, Y - c, X - c, Y, X - a, Y);
    ctx.lineTo(x + a, Y); ctx.bezierCurveTo(x + c, Y, x, Y - c, x, Y - a);
    ctx.lineTo(x, y + a); ctx.bezierCurveTo(x, y + c, x + c, y, x + a, y); ctx.closePath();
  }

  // Sombra quase invisível: 3% em fundo liso. sobreTexto (0 a 1) sobe até 12%, quando passa conteúdo por baixo.
  function superficie(ctx, x, y, w, h, r, T, { sobreTexto = 0, cor: c = T.superficie, sombra = 1 } = {}) {
    const D = Math.min(w, h, 320), m = ctx.getTransform ? ctx.getTransform() : { a: 1, b: 0 }, e = Math.hypot(m.a, m.b) || 1;
    ctx.save();
    if (sombra > 0) {
      const A = mix(0.06, 0.21, sobreTexto) * sombra * (T.escuro ? 3 : 1);
      // desenha a sombra só do lado de fora: com o cartão ainda transparente ela não aparece por dentro
      ctx.save(); ctx.beginPath(); ctx.rect(x - D, y - D, w + 2 * D, h + 2 * D); forma(ctx, x + 1, y + 1, w - 2, h - 2, r, false); ctx.clip('evenodd');
      ctx.shadowColor = cor(T.sombra, Math.min(1, A)); ctx.shadowOffsetY = 0.055 * D * e; ctx.shadowBlur = 0.16 * D * e;
      ctx.fillStyle = c; forma(ctx, x, y, w, h, r); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = c; forma(ctx, x, y, w, h, r); ctx.fill(); ctx.restore();
  }
  const separador = (ctx, x, y, w, T) => { ctx.fillStyle = T.separador; ctx.fillRect(x, y, w, 2); };
  // Escurecido atrás de uma folha. 0.35 é o valor da Apple pra vidro claro em cima de imagem clara.
  function escurece(ctx, k, max = 0.35, w = 1080, h = 1920) { ctx.fillStyle = `rgba(0,0,0,${max * lim(k)})`; ctx.fillRect(0, 0, w, h); }

  // Frase de tela da WWDC25: opacidade em S cúbico, subida que freia. dur=1.85 é o original; 0.7 a 0.9 em anúncio falado.
  function entraFrase(t, { dur = 1.85, alturaLinha = 100 } = {}) {
    const u = lim(t / dur), v = lim((t + 0.04) / (dur * 1.135));
    return { alfa: u < 0.5 ? 4 * u ** 3 : 1 - 4 * (1 - u) ** 3, dy: 0.25 * alturaLinha * (1 - v) ** 3.25 };
  }
  // Painel que nasce do botão tocado. a e b = {x,y,w,h,r}. Devolve a forma do instante e o estado do conteúdo.
  function brota(a, b, t, dur = 0.3) {
    const u = lim(t / dur), k = 1 - (1 - u) ** 3, o = {};
    for (const c of ['x', 'y', 'w', 'h', 'r']) o[c] = mix(a[c], b[c], k);
    o.escalaTexto = mix(1.4, 1, k); o.desfoque = 14 * (1 - lim(t / (dur * 0.6))); o.alfaTexto = lim((t - 0.1 * dur) / (dur * 0.5)); o.k = k;
    return o;
  }

  function texto(ctx, s, x, y, { tam = 48, peso = 500, cor: c, alinha = 'left', fonte = 'Inter', trk = -0.015 } = {}) {
    ctx.font = `${peso} ${tam}px ${fonte}`; ctx.fillStyle = c; ctx.textAlign = alinha; ctx.textBaseline = 'alphabetic';
    if ('letterSpacing' in ctx) ctx.letterSpacing = trk * tam + 'px';
    ctx.fillText(s, x, y);
  }
  // Recibo: só a última linha é grande e verde. t = segundos desde a entrada.
  function recibo(ctx, o, T, t) {
    const x = o.x ?? 72, w = o.w ?? 936, p = 72, L = o.linhas, hL = 132, y0 = o.y;
    const h = 150 + L.length * hL + 190, S = (i) => entraFrase(t - 0.08 * i, { dur: o.dur ?? 0.8, alturaLinha: 80 });
    const c = S(0); ctx.save(); ctx.globalAlpha *= c.alfa; ctx.translate(0, c.dy * 2);
    superficie(ctx, x, y0, w, h, 78, T, { sombra: c.alfa });
    texto(ctx, o.titulo, x + w / 2, y0 + 104, { tam: 46, peso: 600, cor: T.texto, alinha: 'center', fonte: o.fonte });
    ctx.restore();
    const linha = (i, y, f) => { const e = S(i + 1); ctx.save(); ctx.globalAlpha *= e.alfa; ctx.translate(0, e.dy + c.dy * 2); f(y); ctx.restore(); };
    L.forEach((l, i) => linha(i, y0 + 150 + i * hL, y => {
      separador(ctx, x + p, y, w - 2 * p, T);
      texto(ctx, l[0], x + p, y + 82, { tam: 46, peso: 450, cor: i ? T.secundario : T.texto, fonte: o.fonte });
      texto(ctx, l[1], x + w - p, y + 82, { tam: 46, peso: i ? 450 : 600, cor: i ? T.secundario : T.texto, alinha: 'right', fonte: o.fonte });
    }));
    linha(L.length, y0 + 150 + L.length * hL, y => {
      separador(ctx, x + p, y, w - 2 * p, T);
      texto(ctx, o.total[0], x + p, y + 116, { tam: 72, peso: 700, cor: T.texto, trk: -0.03, fonte: o.fonte });
      texto(ctx, o.total[1], x + w - p, y + 116, { tam: 72, peso: 700, cor: T.verde, alinha: 'right', trk: -0.03, fonte: o.fonte });
    });
    return { h };
  }
  return { lim, mix, cor, achata, contraste, tema, PT, pt, raioDentro, forma, superficie, separador, escurece, entraFrase, brota, texto, recibo };
});
