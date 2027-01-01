/* amostra.js: desenha a folha de amostra. desenha(ctx, C, T, x, y, p): coluna 1500x2660. p = 0..1 estado geral */
(function (r, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else r.Amostra = f(); })(typeof self !== 'undefined' ? self : this, function () {
  const L = 1500, A = 2640;
  function desenha(ctx, C, T, X, Y, p) {
    const u = 2; ctx.fillStyle = T.fundo; ctx.fillRect(X, Y, L, A); ctx.save(); ctx.translate(X, Y);
    const c1 = 50, c2 = 790, W = 660, m = t => C.mola(p * t);
    const leg = (s, x, y) => C.texto(ctx, s, x, y, { tam: 17, peso: 500, cor: T.tinta3 }, T);
    let y = 60; leg('botao, estados', c1, y - 14);
    C.botao(ctx, { x: c1, y, texto: 'Quero editar', u, k: 0 }, T); C.botao(ctx, { x: c1 + 312, y, w: 178, texto: 'Planos', estilo: 'suave', u, k: p }, T);
    C.botao(ctx, { x: c1 + 504, y, w: 156, texto: '', carregando: 0.3 * p, u }, T);
    y = 220; leg('pilula', c1, y - 14); let px = c1; [['Reels', 'filme', p], ['Legenda', 'legenda', 0], ['Prazo', 'relogio', 0]].forEach(q => { px += C.pilula(ctx, { x: px, y, texto: q[0], icone: q[1], k: q[2], u }, T).w + 12; });
    y = 345; leg('interruptor', c1, y - 14); C.interruptor(ctx, { x: c1, y, k: 0, u }, T); C.interruptor(ctx, { x: c1 + 160, y, k: 0.5 * p, u }, T); C.interruptor(ctx, { x: c1 + 320, y, k: p, u }, T);
    C.progressoCircular(ctx, { cx: c1 + 510, cy: y + 28, k: 0.7 * p, u }, T); C.giro(ctx, { cx: c1 + 610, cy: y + 28, tam: 50, k: p * 0.4 }, T);
    y = 535; leg('slider', c1, y - 92); const s = C.slider(ctx, { x: c1, y, w: W, k: 0.62 * p, pega: p, rotulo: 'Ritmo do corte', valor: Math.round(62 * p) + '%', u }, T); C.cursorMao(ctx, { x: s.cx, y: s.cy + 6, k: 1, tam: 74 }, T);
    y = 670; leg('segmentado', c1, y - 14); C.segmentado(ctx, { x: c1, y, w: W, itens: ['Semana', 'Mês', 'Avulso'], k: p, u }, T);
    y = 850; leg('progresso', c1, y - 62); C.progresso(ctx, { x: c1, y, w: W, k: 0.72 * p, rotulo: 'Exportando vídeo', u }, T);
    y = 940; leg('lista', c1, y - 14);
    C.lista(ctx, { x: c1, y, w: W, k: p, u, linhas: [{ titulo: 'Corte no ritmo', icone: 'corte', fim: 'check' }, { titulo: 'Legenda', icone: 'legenda', fim: p }, { titulo: 'Trilha', detalhe: 'Licenciada', icone: 'som', fim: 'seta' }, { titulo: 'Prazo', detalhe: '48 h', icone: 'relogio', fim: 'seta' }] }, T);
    y = 1420; leg('notificacao', c1, y - 14); C.notificacao(ctx, { x: c1, y, w: W, k: m(1.5), icone: 'filme', titulo: 'Vídeo pronto', texto: 'Teu reel chegou. Dá uma olhada antes de postar.', hora: 'agora', u }, T);
    y = 1640; leg('widget', c1, y - 14); C.widget(ctx, { x: c1, y, tipo: 'numero', rotulo: 'Entregas', valor: '12', nota: 'vídeos no mês', u }, T); C.widget(ctx, { x: c1 + 344, y, tipo: 'barras', rotulo: 'Semana', valor: '7 reels', barras: [.35, .5, .42, .7, .6, 1], k: p, u }, T);
    y = 2020; leg('busca', c1, y - 14); C.busca(ctx, { x: c1, y, w: W, texto: 'editor de vídeo', k: p, piscar: 0, u }, T);
    y = 2180; leg('estrelas', c1, y - 14); C.estrelas(ctx, { x: c1, y, k: p, u }, T); leg('avatares', c1 + 370, y - 14); C.avatares(ctx, { x: c1 + 370, y: y - 4, itens: ['AB', 'CD', 'EF'], mais: '+9', k: p, tam: 82, u }, T);
    y = 2330; leg('botaoMensagem', c1, y - 14); C.botaoMensagem(ctx, { x: c1, y, u }, T); C.botaoMensagem(ctx, { x: c1 + 552, y, so_icone: true, u }, T);
    y = 2500; leg('cursorSeta e cursorMao', c1, y - 14); C.cursorSeta(ctx, { x: c1 + 10, y, tam: 80 }, T); C.cursorMao(ctx, { x: c1 + 180, y, tam: 90 }, T);

    y = 60; leg('janela + player', c2, y - 14);
    C.janela(ctx, { x: c2, y, w: W, h: 460, titulo: 'reel_final.mp4', k: m(1.5), u, conteudo: (c, x, yy, w, h) => C.player(c, { x, y: yy, w, h, r: 0, k: 0.4 * p, dur: 45, tocando: p, u }, T) }, T);
    y = 570; leg('linhaDoTempo', c2, y - 14); const l = C.linhaDoTempo(ctx, { x: c2, y, w: W, k: 0.46 * p, monta: p, u, faixas: [{ tipo: 'video', clipes: [[0, .3, 'Abertura'], [.3, .55, 'Dor'], [.55, 1, 'Oferta']] }, { tipo: 'legenda', clipes: [[.02, .29, 'Teu vídeo'], [.33, .7, 'corta no ritmo']] }, { tipo: 'som', clipes: [[0, .62], [.62, 1]] }] }, T); C.cursorSeta(ctx, { x: l.ax + 4, y: l.ay + 6, k: 1, tam: 62 }, T);
    y = 960; leg('calendario', c2, y - 14); C.calendario(ctx, { x: c2, y, w: 640 / 2 * u, ano: 2027, mes: 1, marcados: [5, 7, 12, 14, 19, 21], hoje: 4, k: p, u }, T);
    y = 1690; leg('cartaoPreco (valor de exemplo)', c2, y - 14); C.cartaoPreco(ctx, { x: c2, y, plano: 'Plano exemplo', selo: 'Mensal', preco: 1234, periodo: 'por mês', itens: ['Corte e legenda', 'Trilha com licença', 'Entrega em dia'], botao: 'Escolher', k: p, u }, T);
    y = 2370; leg('balaoChat', c2, y - 14); C.balaoChat(ctx, { x: c2, y, lado: 'outro', texto: 'Consegue editar pra sexta?', k: m(1.5), u }, T); C.balaoChat(ctx, { x: c2 + W, y: y + 100, lado: 'eu', texto: 'Consigo. Manda o material que hoje já começo.', k: m(1.5), u }, T);
    ctx.restore();
  }
  function desenha2(ctx, C, T, X, Y, p) { // faixa 1500x1420: celular com folha, menu, alerta, abas, atividade
    ctx.fillStyle = T.fundo; ctx.fillRect(X, Y, 1500, 1420); ctx.save(); ctx.translate(X, Y); const u = 2, m = C.mola(p * 1.5);
    const cel = (x, conteudo) => C.celular(ctx, { x, y: 70, w: 590, conteudo }, T);
    cel(50, (c, x, y, w, h, q) => { C.texto(c, 'Projetos', x + 20 * q, y + 98 * q, { tam: 32 * q, aperto: -0.02 }, T); C.lista(c, { x: x + 14 * q, y: y + 120 * q, w: w - 28 * q, u: q, linhas: [{ titulo: 'Reel de abertura', icone: 'filme', fim: 'seta' }, { titulo: 'Depoimento', icone: 'mensagem', fim: 'seta' }, { titulo: 'Bastidores', icone: 'play', fim: 'seta' }] }, T);
      C.folha(c, { x, y, w, h, k: m, titulo: 'Entrega', u: q, r: 40 * q, alt: 300 * q, conteudo: (c2, a, b, d) => { C.lista(c2, { x: a + 14 * q, y: b + 8 * q, w: d - 28 * q, sombra: 0, u: q, k: p, linhas: [{ titulo: 'Vertical 9:16', icone: 'filme', fim: 'check' }, { titulo: 'Com legenda', icone: 'legenda', fim: p }] }, T); C.botao(c2, { x: a + 14 * q, y: b + 164 * q, w: d - 28 * q, h: 54 * q, texto: 'Aprovar entrega', u: q }, T); } }, T); });
    cel(700, (c, x, y, w, h, q) => { C.atividade(c, { x: x + 10 * q, y: y + 60 * q, w: w - 20 * q, u: q, titulo: 'Teu vídeo', texto: 'Editando agora', valor: '65%', etapas: ['Corte', 'Legenda', 'Entrega'], k: 0.65 * p }, T); C.widget(c, { x: x + 14 * q, y: y + 204 * q, w: 174 * q, h: 170 * q, u: q, tipo: 'agenda', rotulo: 'Terça', valor: '12', itens: [{ titulo: 'Gravar', hora: '10:00' }, { titulo: 'Postar', hora: '18:00' }], k: p }, T); C.menu(c, { x: x + 128 * q, y: y + 400 * q, u: q, k: m, sel: 0, origem: 'direita', itens: [{ titulo: 'Reels', icone: 'filme' }, { titulo: 'Anúncio', icone: 'play' }, { titulo: 'Apagar', perigo: 1, icone: 'fechar' }], realce: { i: 1, k: p } }, T); C.alerta(c, { x: x + 45 * q, y: y + 580 * q, u: q, k: m, titulo: 'Aprovar este corte?', texto: 'Se precisar, dá pra ajustar.', pressao: 0 }, T); C.barraDeAbas(c, { x: x + 20 * q, y: y + h - 84 * q, w: w - 40 * q, u: q, k: p, itens: [{ icone: 'casa', titulo: 'Início' }, { icone: 'pasta', titulo: 'Projetos' }, { icone: 'calendario', titulo: 'Agenda' }] }, T); });
    ctx.restore();
  }
  return { L, A, desenha, desenha2 };
});
