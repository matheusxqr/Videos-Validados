// Exemplo de 3,2 s com o sistema inteiro: texto sobe, cursor toca, botão vira janela, janela sai e o corte herda a velocidade.
// Tudo é função de t. Fonte: Inter Display carregada antes do primeiro quadro.
(function () {
  const M = typeof require !== 'undefined' ? require('./movimento.js') : window.MOV, { PAPEL: P } = M;
  const W = 1080, H = 1920, COR = { fundo: '#F6F0E9', tinta: '#2B180A', latao: '#C98A42', cobre: '#A95821', branco: '#FFFDFA' };
  const CORTE = 2.2;                                                  // a cena B entra aqui, no meio do movimento
  const caixa = (c, r, cor) => { c.fillStyle = cor; c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, r.r); c.fill(); };

  function linha(c, s, x, y, t, ini, corpo, cor) {                    // linha que sobe por trás de uma borda
    if (t < ini) return;
    c.save(); c.beginPath(); c.rect(0, y - corpo * 0.95, W, corpo * 1.25); c.clip();
    c.font = `700 ${corpo}px "Inter Display"`; c.textAlign = 'center'; c.fillStyle = cor;
    c.fillText(s, x, y + M.mola(t - ini, corpo * 1.25, 0, P.texto).x); c.restore();
  }

  const botao = { x: 290, y: 1130, w: 500, h: 150, r: 75 }, janela = { x: 110, y: 560, w: 860, h: 900, r: 56 };
  const T = { linha1: 0.10, linha2: 0.18, botao: 0.45, cursor: 0.70, toque: 1.10, abre: 1.18, sai: 1.98 };
  const subida = t => M.mola(t - T.sai, 0, -1920, P.camera);          // cena A inteira sobe

  function cenaA(c, t) {
    const s = subida(t).x;
    c.save(); c.translate(0, s);
    linha(c, 'Teu vídeo', W / 2, 520 - 160 * M.p01(t - T.abre, P.cartao), t, T.linha1, 150, COR.tinta);
    if (t < T.abre + .25) { c.globalAlpha = 1 - M.limita((t - T.abre) / .12); linha(c, 'em um toque.', W / 2, 690, t, T.linha2, 150, COR.cobre); c.globalAlpha = 1; }
    if (t >= T.botao) {
      const chega = M.mola(t - T.botao, 1000, 0, P.cartao).x;
      const aperto = 1 - 0.05 * (M.p01(t - T.toque, P.toque) - M.p01(t - T.abre, P.toque));
      const r = M.vira(t - T.abre, botao, janela, P.forma);
      c.save(); c.translate(W / 2, r.y + r.h / 2 + chega); c.scale(aperto, aperto); c.translate(-W / 2, -r.y - r.h / 2);
      const sombra = M.p01(t - T.abre, P.sombra);
      c.shadowColor = `rgba(43,24,10,${0.22 * sombra})`; c.shadowBlur = 90; c.shadowOffsetY = 40;
      caixa(c, r, COR.cobre); c.shadowColor = 'transparent';
      c.save(); c.globalAlpha = r.entra; caixa(c, r, COR.branco); c.restore();
      c.save(); c.globalAlpha = r.sai; c.fillStyle = COR.branco; c.font = '600 64px "Inter Display"'; c.textAlign = 'center';
      c.fillText('Editar', W / 2, r.y + r.h / 2 + 22); c.restore();
      if (r.entra > 0) {                                              // conteúdo da janela: 3 clipes, um atrás do outro
        c.save(); c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, r.r); c.clip();
        const k = r.w / janela.w; c.translate(r.x, r.y); c.scale(k, k); c.translate(-janela.x, -janela.y); // conteúdo cresce junto
        for (let i = 0; i < 3; i++) {
          const y = M.mola(t - T.abre - .12 - i * .06, 260, 0, P.cartao).x;
          c.globalAlpha = M.limita((t - T.abre - .12 - i * .06) / .15);
          caixa(c, { x: 170, y: 640 + i * 250 + y, w: 740, h: 210, r: 32 }, ['#EADCCB', '#DDBE93', COR.latao][i]);
        }
        c.restore();
      }
      c.restore();
    }
    if (t >= T.cursor && t < T.abre + .5) {                           // cursor chega, aperta, sai
      const x = M.trilha(t, 1180, [{ t: T.cursor, para: 640, m: P.cartao }, { t: T.abre + .06, para: 1240, m: P.cartao }]).x;
      const y = M.trilha(t, 1700, [{ t: T.cursor, para: 1215, m: P.cartao }, { t: T.abre + .06, para: 1640, m: P.cartao }]).x;
      const k = 3.4 * (1 - 0.1 * (M.p01(t - T.toque, P.toque) - M.p01(t - T.abre, P.toque)));
      c.save(); c.translate(x, y); c.scale(k, k); c.beginPath();
      for (const [a, b] of [[0, 0], [0, 25], [6, 19.5], [10, 28.5], [14, 26.8], [10, 18], [18, 18]]) c.lineTo(a, b);
      c.closePath(); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = COR.branco; c.stroke(); c.fillStyle = COR.tinta; c.fill(); c.restore();
    }
    c.restore();
  }

  const vCorte = subida(CORTE).v, recuo = M.recuoMinimo(vCorte, P.camera);
  const cenaB_y = t => M.emenda(t - CORTE, vCorte, recuo, P.camera);  // continua subindo na mesma velocidade
  function cenaB(c, t) {
    c.save(); c.translate(0, cenaB_y(t).x); c.fillStyle = COR.fundo; c.font = '700 210px "Inter Display"'; c.textAlign = 'center';
    c.fillText('Pronto.', W / 2, 1030); c.restore();
  }

  // Um instante exato, sem desfoque.
  function instante(c, t) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = t < CORTE ? COR.fundo : COR.tinta; c.fillRect(0, 0, W, H);
    (t < CORTE ? cenaA : cenaB)(c, t);
  }
  // Quadro final: média de instantes dentro de meio quadro (180 graus). apoio = canvas do mesmo tamanho.
  function quadro(c, t, apoio, fps = 60) {
    const v = t < CORTE ? Math.max(Math.abs(subida(t).v), t < T.sai ? 2500 : 0) : Math.abs(cenaB_y(t).v);
    const n = M.amostras(v, fps), a = apoio.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < n; i++) {                                     // nunca atravessa o corte
      const fim = t < CORTE ? CORTE - 1e-4 : Infinity;
      instante(a, Math.min(fim, t + i / n * 0.5 / fps)); c.globalAlpha = 1 / (i + 1); c.drawImage(apoio, 0, 0);
    }
    c.globalAlpha = 1;
  }
  const api = { W, H, DUR: 3.2, CORTE, subida, cenaB_y, instante, quadro };
  if (typeof module !== 'undefined') module.exports = api; else window.EXEMPLO = api;
})();
