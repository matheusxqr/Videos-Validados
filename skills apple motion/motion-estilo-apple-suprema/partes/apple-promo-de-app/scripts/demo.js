/* demo.js: 8 s de promo de serviço 1080x1920. pílula abre, clique, vira cartão, progresso, janela encolhe entre palavras, chamada. */
(function (r, f) { if (typeof module === 'object' && module.exports) module.exports = f(require('./promo-app.js')); else r.PromoDemo = f(r.PromoApp); })(typeof globalThis !== 'undefined' ? globalThis : this, function (P) {
  const F = 'Inter Display, Inter', N = '#2B180A', C = '#A95821', L = '#C98A42', PG = '#F6F0E9';
  const txt = (c, s, x, y, tam, peso, cor, a = 1, al = 'center') => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.font = `${peso} ${tam}px ${F}`; c.fillStyle = cor; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y); c.restore(); };
  function seta(c, x, y, k) { c.save(); c.translate(x, y); c.scale(4.2 * k, 4.2 * k); c.shadowColor = 'rgba(43,24,10,.35)'; c.shadowBlur = 18; c.shadowOffsetY = 8; c.beginPath(); [[0, 0], [0, 17], [4, 13.4], [6.6, 19.4], [9.4, 18.2], [6.8, 12.4], [12, 12]].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = N; c.fill(); c.shadowColor = 'transparent'; c.lineWidth = 1.3; c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.stroke(); c.restore(); }
  const T = { frase: .1, pilula: .55, cursor: 1.15, clique: 1.95, morph: 2.07, barra: 2.55, cheia: 3.9, encolhe: 4.5, fala: 4.56, cta: 6.2 };
  function quadro(c, t) {
    c.fillStyle = PG; c.fillRect(0, 0, 1080, 1920);
    P.frase(c, 'Manda o', 540, 560, t, T.frase, { tam: 136, tSai: T.clique }); P.frase(c, 'teu vídeo.', 540, 706, t, T.frase + .1, { tam: 136, tSai: T.clique + .03 });
    // uma forma só do começo ao fim: pílula > cartão > janela pequena > botão
    const o = { amp: .035 };
    const w = P.estados(t, [[0, 250], [T.pilula + .12, 720], [T.morph, 900], [T.encolhe, 600], [T.cta, 760]], o), h = P.estados(t, [[0, 164], [T.morph, 700], [T.encolhe, 400], [T.cta, 176]], o);
    const y = P.estados(t, [[0, 1130], [T.pilula, 1040], [T.morph, 960], [T.cta, 1080]], o), r = P.mix(P.mix(90, 56, P.fase(t, T.morph, .2)), 90, P.fase(t, T.cta, .2)), a = P.fase(t, T.pilula, .12);
    const branco = P.fase(t, T.morph, .16) * (1 - P.fase(t, T.cta, .16)), s = P.aperto(t, T.clique);
    if (a > 0) {
      c.save(); c.globalAlpha = a; c.translate(540, y); c.scale(s, s);
      const cor = [169, 88, 33].map((v, i) => Math.round(P.mix(v, [255, 255, 255][i], branco))); P.caixa(c, 0, 0, w, h, r, `rgb(${cor})`, a);
      c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, Math.min(r, h / 2)); c.clip();
      const m = P.troca(t, T.morph), g = P.troca(t, T.cta), e = P.troca(t, T.encolhe);
      txt(c, 'Enviar gravação', 0, 4, 64, 600, '#fff', P.sai(P.fase(t, T.pilula + .2, .25)) * m.velho);
      if (m.novo > 0 && g.velho > 0) { // conteúdo do cartão: miniatura e barra
        c.globalAlpha = a * m.novo * g.velho; const mw = w - 72, mh = P.mix(430, h - 72, e.novo); const top = -h / 2 + 36 + 40 * (1 - m.novo);
        const gr = c.createLinearGradient(0, top, 0, top + mh); gr.addColorStop(0, '#4A2C15'); gr.addColorStop(1, N); c.fillStyle = gr; c.beginPath(); c.roundRect(-mw / 2, top, mw, mh, 32); c.fill();
        c.fillStyle = PG; c.beginPath(); c.moveTo(-26, top + mh / 2 - 38); c.lineTo(40, top + mh / 2); c.lineTo(-26, top + mh / 2 + 38); c.closePath(); c.fill();
        const k = 1 - Math.pow(1 - P.fase(t, T.barra, T.cheia - T.barra), 2.4), b = 1 - P.fase(t, T.encolhe - .1, .1); txt(c, k >= .999 ? 'Vídeo pronto' : 'Editando', -w / 2 + 48, h / 2 - 140, 50, 600, N, b, 'left'); txt(c, Math.round(k * 100) + '%', w / 2 - 48, h / 2 - 140, 50, 500, C, b, 'right');
        c.globalAlpha *= b; c.fillStyle = '#EADFD2'; c.beginPath(); c.roundRect(-w / 2 + 48, h / 2 - 78, w - 96, 18, 9); c.fill(); c.fillStyle = L; if (k > .02) { c.beginPath(); c.roundRect(-w / 2 + 48, h / 2 - 78, (w - 96) * k, 18, 9); c.fill(); }
      }
      c.globalAlpha = a; txt(c, 'Quero editar', 0, 4, 68, 600, '#fff', g.novo); c.restore();
    }
    P.frase(c, 'Volta', 540, 640, t, T.fala, { tam: 150, dy: -90, tSai: T.cta }); P.frase(c, 'pronto.', 540, 1360, t, T.fala + .08, { tam: 150, tSai: T.cta });
    P.frase(c, 'luneta', 540, 860, t, T.cta + .15, { tam: 190, peso: 700, passo: 0 });
    if (t > T.cursor && t < T.morph + .4) { const q = P.caminho(t, T.cursor, .6, [900, 1980], [660, 1060]), f = P.fase(t, T.morph + .1, .3); seta(c, q[0] + 260 * f * f, q[1] + 700 * f * f, 1 - .12 * (1 - P.aperto(t, T.clique, 1))); }
  }
  return { quadro, T, DUR: 8 };
});
