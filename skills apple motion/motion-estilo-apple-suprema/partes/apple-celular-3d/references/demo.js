// demo.js: celular sobe girando, a câmera chega na tela e inclina pro outro lado. cena(ctx, t, tela).
(function (raiz) {
  const C = typeof require !== 'undefined' ? require('./celular.js') : raiz.Celular;
  const FONTE = '"Inter Display", Inter, sans-serif', LIM = v => Math.min(1, Math.max(0, v));
  const L = 560;
  // tela em 2x: 2*(L-2m) por 2*(L*PROP-2m), com m = 0,032 L
  function app(tela, t) {
    const W = Math.round(2 * L * 0.936), H = Math.round(2 * L * (C.PROP - 0.064)), k = tela(W, H), c = k.getContext('2d');
    c.fillStyle = '#F6F0E9'; c.fillRect(0, 0, W, H); c.textBaseline = 'middle';
    c.fillStyle = '#2B180A'; c.font = `700 112px ${FONTE}`; c.fillText('Teus vídeos', 72, 330);
    [['Reel de terça', 'Entregue'], ['Oferta da semana', 'Entregue'], ['Depoimento', 'Editando']].forEach(([a, b], i) => {
      const u = 1 - (1 - LIM((t - 0.9 - i * 0.08) / 0.5)) ** 3, y = 460 + i * 380 + 90 * (1 - u); c.globalAlpha = u;
      c.fillStyle = '#FFFDFA'; c.beginPath(); c.roundRect(56, y, W - 112, 340, 72); c.fill();
      c.fillStyle = i % 2 ? '#A95821' : '#C98A42'; c.beginPath(); c.roundRect(96, y + 40, 260, 260, 44); c.fill();
      c.fillStyle = '#2B180A'; c.font = `600 66px ${FONTE}`; c.fillText(a, 400, y + 125); c.fillStyle = b === 'Entregue' ? '#25763F' : 'rgba(43,24,10,.68)'; c.font = `500 54px ${FONTE}`; c.fillText(b, 400, y + 215);
    }); c.globalAlpha = 1; return k;
  }
  const POSES = [
    { t: 0.0, p: { x: 540, y: 2700, z: 500, rx: 14, ry: -52, rz: 6 } },
    { t: 0.9, p: { x: 540, y: 1000, z: 0, rx: 5, ry: -20, rz: 2 }, e: C.CHEGA },
    { t: 1.7, p: { x: 540, y: 1000, z: 0, rx: 5, ry: -17, rz: 2 }, e: x => x },
    { t: 2.5, p: { x: 560, y: 1130, z: -900, rx: 8, ry: 16, rz: -3 }, e: C.CAMERA },
    { t: 3.6, p: { x: 560, y: 1130, z: -900, rx: 7, ry: 13, rz: -3 }, e: x => x },
  ];
  function cena(ctx, t, tela) {
    ctx.fillStyle = '#F6F0E9'; ctx.fillRect(0, 0, 1080, 1920); C.celular(ctx, app(tela, t), L, C.tomada(POSES, t, 0));
  }
  if (typeof module !== 'undefined') module.exports = { cena, app, POSES }; else raiz.CelularDemo = { cena, app, POSES };
})(typeof window !== 'undefined' ? window : globalThis);
