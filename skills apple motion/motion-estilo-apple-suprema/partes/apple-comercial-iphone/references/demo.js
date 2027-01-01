/* Demo de 12 s com as receitas de comercial.js e peças simples de interface. cena(ctx, t) pinta tudo, fundo opaco incluído. */
(function (raiz) {
  const C = typeof require === 'function' ? require('./comercial.js') : raiz.Comercial, { COR } = C;
  const fundo = (c, cor) => { c.fillStyle = cor; c.fillRect(0, 0, 1080, 1920); };
  const caixa = (c, x, y, w, h, r, cor) => { c.fillStyle = cor; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  function janela(c, x, y, w = 760, h = 620) { // janela de edição: vídeo em cima, faixas embaixo
    caixa(c, x, y, w, h, 44, '#FFFDFA'); caixa(c, x + 32, y + 32, w - 64, h - 252, 24, COR.escuro);
    const p = [[0, .52, COR.latao], [.55, .45, COR.cobre]];
    p.forEach(([a, l, cor]) => caixa(c, x + 32 + a * (w - 64), y + h - 188, l * (w - 64) - 8, 68, 16, cor));
    caixa(c, x + 32, y + h - 100, w - 64, 52, 16, '#E7DACB');
  }
  function cena(c, t) {
    if (t < 2.6) { // frase abre espaço; depois sobe e puxa a janela
      fundo(c, COR.claro); const m = C.puxa(t, 2.0);
      if (m.textoVivo) { c.save(); c.translate(0, m.texto); C.pilha(c, [{ s: 'Tu grava.', em: 0 }, { s: 'A gente', em: 0.75 }, { s: 'edita.', em: 1.2, cor: COR.cobre }], t, { tam: 150 }); c.restore(); }
      if (m.objetoVivo) janela(c, 160, 650 + m.objeto);
    } else if (t < 4.6) { // rótulo chega e para junto da janela
      fundo(c, COR.claro); janela(c, 160, 650 + (t < 2.85 ? C.puxa(t, 2.0).objeto : 0));
      C.escreve(c, 'Pronto pra postar', 540 + C.rotulo(t, 2.9, 1000), 540, 92, COR.escuro, 600);
    } else if (t < 6.4) { // palavra que passa pela câmera
      fundo(c, COR.escuro);
      [['Corte', 4.65], ['Legenda', 5.45]].forEach(([s, em]) => { const a = C.atravessa(t, em, 0.8); if (a.vivo) { c.save(); c.globalAlpha = a.alfa; c.translate(540, 960); c.scale(a.k, a.k); C.escreve(c, s, 0, 50, 140, COR.claro, 600); c.restore(); } });
    } else if (t < 9) { // lista ao lado de um objeto
      fundo(c, COR.escuro); janela(c, 160, 270, 760, 470);
      ['Corte', 'Legenda', 'Motion'].forEach((s, i) => { c.save(); c.globalAlpha = C.linhaLista(t, 6.7, i); C.escreve(c, s, 540, 900 + i * 124, 96, COR.claro, 600); c.restore(); });
    } else { // o objeto sai e descobre o nome; corte seco; marca parada
      const f = C.fecho(t, 9.4, 1.6, 2); fundo(c, COR.claro);
      if (f === 'marca') caixa(c, 480, 900, 120, 120, 30, COR.cobre); // troca pelo símbolo da marca
      else C.escreve(c, 'luneta', 540, 1000, 170, COR.escuro, 600);
      const d = C.descobre(t, 9.4); if (d.vivo) { c.save(); c.translate(540 + d.x, 960 + d.y); c.rotate(d.gira); janela(c, -380, -310); c.restore(); }
    }
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { cena }; else raiz.cenaComercial = cena;
})(typeof window !== 'undefined' ? window : globalThis);
