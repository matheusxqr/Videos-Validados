// demo.js: três usos do morph.js em 1080x1920. Cada cena é cena(ctx, t). FONTE precisa estar carregada antes.
(function (raiz) {
  const M = typeof require !== 'undefined' ? require('./morph.js') : raiz.Morph;
  const FONTE = '"Inter Display", Inter, sans-serif', TINTA = '#2B180A', PAPEL = '#F6F0E9';
  const COBRE = [169, 88, 33], CARTAO = [255, 253, 250], NOITE = [43, 24, 10];
  const txt = (c, s, x, y, tam, cor, peso = 600, al = 'left') => { c.fillStyle = cor; c.textAlign = al; c.textBaseline = 'middle'; c.font = `${peso} ${tam}px ${FONTE}`; c.fillText(s, x, y); };
  const fundo = c => { c.fillStyle = PAPEL; c.fillRect(0, 0, 1080, 1920); };

  // 1. Botão vira cartão de preço. Dispara em 0,60 s; encolhe 3% antes.
  function botaoViraCartao(c, t) {
    const T0 = 0.6, botao = { x: 540, y: 1180, w: 560, h: 140, r: 70, cor: COBRE }, cartao = { x: 540, y: 960, w: 936, h: 700, r: 78, cor: CARTAO };
    let f = M.cadeia([{ t: 0, forma: botao }, { t: T0, forma: cartao, mola: M.MOLAS.viva, molaH: M.MOLAS.calma }], t);
    f = M.antecipa(f, t, T0);
    const k = M.conteudo(t - T0);
    fundo(c); M.forma(c, f, { alfa: 0.14 });
    M.dentro(c, f, k.velho, g => txt(g, 'Ver pacotes', 0, 4, 58, '#FFFDFA', 600, 'center'));
    M.dentro(c, f, k.novo, g => {
      txt(g, 'Pacote de 10 vídeos', -396, -236, 54, 'rgba(43,24,10,.68)', 500); txt(g, 'R$ 500', -402, -96, 168, TINTA, 700);
      g.fillStyle = 'rgba(43,24,10,.18)'; g.fillRect(-396, 40, 792, 2);
      txt(g, 'Avulso', -396, 130, 48, 'rgba(43,24,10,.68)', 500); txt(g, 'R$ 60 cada', 396, 130, 48, TINTA, 600, 'right');
      txt(g, 'Economia', -396, 226, 48, 'rgba(43,24,10,.68)', 500); txt(g, 'R$ 100', 396, 226, 48, '#25763F', 700, 'right');
    });
  }

  // 2. Tela encolhe e é engolida pela pílula, que leva o tranco e abre. Toque em 0,35 s.
  function telaViraPilula(c, t) {
    const T0 = 0.35, BATE = T0 + 0.36, tela = { x: 540, y: 1010, w: 936, h: 1340, r: 78, cor: CARTAO }, fim = { x: 540, y: 262, w: 250, h: 70, r: 35, cor: NOITE };
    const f = M.cadeia([{ t: 0, forma: tela }, { t: T0, forma: fim, mola: M.MOLAS.calma }], t), u = M.LIM((t - T0) / 0.36);
    const p = M.cadeia([{ t: 0, forma: { x: 540, y: 262, w: 330, h: 100, r: 50, cor: NOITE } }, { t: BATE + 0.07, forma: { x: 540, y: 262, w: 640, h: 124, r: 62, cor: NOITE }, mola: M.MOLAS.viva }], t);
    const q = M.tranco(t - BATE); p.h *= 1 + 0.29 * q; p.y -= 26 * q; p.w *= 1 - 0.015 * q; p.r = Math.min(p.w, p.h) / 2; // números medidos na ilha
    fundo(c);
    if (u < 1) { c.save(); if (u > 0) c.filter = `blur(${(40 * u * u).toFixed(1)}px)`; f.cor = CARTAO; M.forma(c, f, { alfa: 0.12 * (1 - u) }); c.restore();
      M.dentro(c, f, { alfa: 1 - u, blur: 30 * u, escala: f.w / 936 }, g => { txt(g, 'Teu vídeo', -396, -540, 92, TINTA, 700); g.fillStyle = 'rgba(201,138,66,.28)'; g.beginPath(); g.roundRect(-396, -430, 792, 780, 50); g.fill(); txt(g, 'Editando', -396, 460, 56, 'rgba(43,24,10,.68)', 500); }); }
    M.forma(c, p);
    M.dentro(c, p, M.conteudo(t - BATE - 0.07, { entraEm: 0.12 }).novo, g => { txt(g, 'Vídeo entregue', 0, 3, 50, PAPEL, 600, 'center'); });
  }

  // 3. Linha compacta vira player: a capa NÃO troca, só viaja; o resto some e entra.
  function linhaViraPlayer(c, t) {
    const T0 = 0.5, D = M.MOLAS.calma, A = { x: 540, y: 1300, w: 936, h: 200, r: 60, cor: CARTAO }, B = { x: 540, y: 930, w: 936, h: 1180, r: 78, cor: CARTAO };
    const f = M.cadeia([{ t: 0, forma: A }, { t: T0, forma: B, mola: D }], t);
    const capa = M.cadeia([{ t: 0, forma: { x: 172, y: 1300, w: 136, h: 136, r: 28, cor: [201, 138, 66] } }, { t: T0, forma: { x: 540, y: 774, w: 792, h: 740, r: 46, cor: [201, 138, 66] }, mola: D }], t);
    const k = M.conteudo(t - T0); fundo(c); M.forma(c, f, { alfa: 0.14 });
    M.dentro(c, f, k.velho, g => { txt(g, 'video-final.mp4', -270, -28, 48, TINTA, 600); txt(g, '0:45', -270, 36, 40, 'rgba(43,24,10,.68)', 500); });
    M.dentro(c, f, k.novo, g => { txt(g, 'video-final.mp4', -396, 310, 60, TINTA, 700); g.fillStyle = 'rgba(43,24,10,.18)'; g.beginPath(); g.roundRect(-396, 410, 792, 12, 6); g.fill();
      g.fillStyle = '#A95821'; g.beginPath(); g.roundRect(-396, 410, 792 * 0.36, 12, 6); g.fill(); txt(g, '0:16', -396, 470, 38, 'rgba(43,24,10,.68)', 500); txt(g, '0:45', 396, 470, 38, 'rgba(43,24,10,.68)', 500, 'right'); });
    M.forma(c, capa); // por cima de tudo: é o elemento que liga os dois estados
  }
  const D = { botaoViraCartao, telaViraPilula, linhaViraPlayer };
  if (typeof module !== 'undefined') module.exports = D; else raiz.MorphDemo = D;
})(typeof window !== 'undefined' ? window : globalThis);
