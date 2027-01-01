/* Demonstração do apple.js: 6 cenas curtas, uma ideia por cena. Paleta luneta. */
(function (raiz) {
  const A = raiz.Apple || require('../scripts/apple.js');
  const PAPEL = '#F6F0E9', NOITE = '#2B180A', LATAO = '#C98A42', COBRE = '#A95821', SOMBRA = '43,24,10', LINHA = 'rgba(43,24,10,.09)';
  const F = { corSombra: SOMBRA }, cx = 540;
  const rot = (g, s, x, y, tamanho, cor, peso = 600, alinha) => A.texto(g, s, x, y, 99, { tamanho, cor, peso, alinha, semBorrao: true, tracking: -0.012, em: 0 });

  function c1(g, t) { // título que sobe e sai
    A.texto(g, 'Teu vídeo\npronto pra\nvender.', cx, 860, t, { em: 0.15, sai: 1.75, tamanho: 168, cor: NOITE, cores: { 4: COBRE }, alinha: 'centro' });
  }
  function c2(g, t) { // cursor arrasta e cria o cartão
    const d = A.arrasta(t, [190, 640], [890, 1240], { em: 0.55, dur: 0.75, r: 56 }), k = t - 1.42;
    const pousa = A.trilha(t, 1, [[1.42, 1.035, A.suave(0.18)], [1.54, 1, A.vivo(0.45)]]);
    const cheio = A.curva.sai(A.fase(k, 0, 0.22)), q = d.q;
    if (t > 0.55) A.tracejado(g, q, t, { cor: LATAO, linha: 5, marcha: 60, fundo: 'rgba(201,138,66,.08)', alfa: 1 - cheio });
    if (cheio > 0) {
      g.save(); g.translate(cx, 940); g.scale(pousa, pousa); g.translate(-cx, -940);
      A.cartao(g, q, { ...F, nivel: 0.75 * cheio, alfa: cheio, borda: LINHA });
      A.texto(g, 'Roteiro', q.x + 64, q.y + 330, t, { em: 1.5, tamanho: 128, cor: NOITE });
      A.texto(g, 'pronto em um lugar', q.x + 68, q.y + 420, t, { em: 1.6, tamanho: 52, peso: 500, cor: 'rgba(43,24,10,.62)', passo: 0.04 });
      g.restore();
    }
    const entra = A.caminho(t, [[0, 980, 1500], [0.05, 190, 640]], A.suave(0.45)), sai = A.trilha(t, 0, [[1.6, 1]], A.suave(0.6));
    const p = t < 0.55 ? entra : { x: d.cursor.x + 60 * sai, y: d.cursor.y + 150 * sai };
    A.subquadros(g, t, (c) => A.cursor(c, p.x, p.y, { tamanho: 84, cor: NOITE, escala: d.cursor.escala, alfa: 1 - A.fase(t, 1.75, 0.25) }), { n: 1 });
  }
  const CART = { x: 190, y: 640, w: 700, h: 600, r: 56 }, PIL = { x: 270, y: 890, w: 540, h: 140, r: 70 };
  function c3(g, t) { // cartão vira botão, botão é apertado
    const f = (tt) => A.morph(tt - 0.3, CART, PIL, { molaPos: A.suave(0.55), molaTam: A.vivo(0.55) });
    const e = A.aperto(t, 1.45);
    A.subquadros(g, t, (c, tt) => {
      const m = f(tt), p = A.limita(m.p);
      c.translate(cx, 960); c.scale(e, e); c.translate(-cx, -960);
      A.cartao(c, m, { ...F, nivel: 0.75 - 0.35 * p, fundo: p < 1 ? mix('#FFFFFF', COBRE, p) : COBRE });
    }, { percurso: (tt) => { const m = f(tt); return [m.w, m.h]; }, nMax: 12 });
    const m = f(t);
    g.save(); g.globalAlpha = m.saida; if (m.saida > 0) { g.translate(m.x, m.y); const k = m.w / CART.w; g.scale(k, k); rot(g, 'Roteiro', 64, 330 * (m.h / CART.h) / k, 128, NOITE); } g.restore();
    g.save(); g.translate(cx, 960); g.scale(e, e); A.texto(g, 'Quero o meu', 0, 21, t, { em: 0.55, tamanho: 60, cor: '#fff', alinha: 'centro', dist: 0.4 }); g.restore();
  }
  const mix = (a, b, p) => { const h = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), x = h(a), y = h(b); return `rgb(${x.map((v, i) => Math.round(A.mistura(v, y[i], p))).join(',')})`; };
  const ITENS = ['Roteiro', 'Narração', 'Movimento', 'Som', 'Revisão', 'Entrega', 'Legenda', 'Capa'];
  function c4(g, t) { // janela, lista que rola, desfoque progressivo e vidro
    const ent = (tt) => A.suave(0.7).valor(tt - 0.1, 420, 0);
    const alfa = A.fase(t, 0.1, 0.25), rola = A.trilha(t, 0, [[1.1, 330]], A.suave(0.9));
    A.subquadros(g, t, (c, tt) => {
      c.globalAlpha *= alfa; c.translate(0, ent(tt)); const rl = A.trilha(tt, 0, [[1.1, 330]], A.suave(0.9));
      A.janela(c, { x: 110, y: 470, w: 860, h: 980, r: 48 }, { ...F, titulo: 'Projeto', barra: 92, fundo: '#FFFDFA', cor: NOITE, divisa: LINHA, botoes: 'rgba(43,24,10,.16)', conteudo: (q, a) => {
        ITENS.forEach((s, i) => { const y = a.y + 30 + i * 150 - rl; if (y > a.y + a.h || y < a.y - 150) return; rot(q, s, a.x + 60, y + 92, 60, NOITE); q.fillStyle = LINHA; q.fillRect(a.x + 60, y + 148, a.w - 120, 2); });
      } });
    }, { percurso: (tt) => [0, ent(tt) - A.trilha(tt, 0, [[1.1, 330]], A.suave(0.9))], nMax: 8 });
    if (alfa >= 1) {
      g.save(); g.translate(0, ent(t)); A.squircle(g, 110, 470, 860, 980, 48); g.clip();
      A.desfoqueProgressivo(g, { x: 110, y: 1130, w: 860, h: 320 }, { raio: 26, tinta: '255,253,250', tintaAlfa: 0.75 }); g.restore();
      const s = A.vivo(0.45).valor(t - 0.75, 0.9, 1), al = A.curva.sai(A.fase(t, 0.75, 0.2));
      if (al >= 1) { A.vidro(g, { x: 340, y: 1270, w: 400, h: 120, r: 60 }, { ...F, nivel: 'baixa', tinta: 'rgba(201,138,66,.16)' }); rot(g, 'Aprovar', cx, 1348, 52, NOITE, 600, 'centro'); }
      else if (al > 0) A.pilula(g, 'Aprovar', cx, 1330, { w: 400, h: 120, tamanho: 52, fundo: '#F7EDE0', cor: NOITE, escala: s, alfa: al });
    }
  }
  function c5(g, t) { // números
    A.texto(g, 'Vídeos por mês', cx, 640, t, { em: 0.05, tamanho: 64, peso: 500, cor: 'rgba(43,24,10,.62)', alinha: 'centro', passo: 0.04 });
    A.numeros(g, [[0, '10'], [0.7, '20']], cx, 920, t, { tamanho: 320, peso: 700, cor: NOITE, alinha: 'centro' });
    A.texto(g, 'Quadros', cx, 1180, t, { em: 0.15, tamanho: 64, peso: 500, cor: 'rgba(43,24,10,.62)', alinha: 'centro' });
    A.rolo(g, 2700 * A.curva.appleSai(A.fase(t, 0.3, 1.2)), cx, 1400, { tamanho: 220, peso: 700, cor: COBRE, alinha: 'centro' });
  }
  function c6(g, t) { // três entradas de texto
    const b = { tamanho: 124, cor: NOITE, alinha: 'centro' };
    A.texto(g, 'Desce no lugar', cx, 700, t, { ...b, entrada: 'desce', em: 0.1 });
    A.texto(g, 'Chega em foco', cx, 980, t, { ...b, entrada: 'foco', em: 0.35 });
    A.texto(g, 'Letra a letra', cx, 1260, t, { ...b, entrada: 'wwdc24', em: 0.6, cor: COBRE });
  }
  const lista = [[2.4, c1], [2.3, c2], [2.1, c3], [2.6, c4], [2.0, c5], [2.4, c6]], ini = []; let s = 0; for (const [d] of lista) { ini.push(s); s += d; }
  raiz.CENAS = { total: s, ini, desenha(g, t) { g.fillStyle = PAPEL; g.fillRect(0, 0, 1080, 1920); let i = 0; while (i + 1 < ini.length && t >= ini[i + 1]) i++; g.save(); lista[i][1](g, t - ini[i]); g.restore(); } };
})(typeof window !== 'undefined' ? window : globalThis);
