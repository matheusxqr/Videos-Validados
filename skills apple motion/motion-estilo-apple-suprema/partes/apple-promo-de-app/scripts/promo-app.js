/* promo-app.js: movimento de promo de app em Canvas 2D. Tudo é função pura do tempo (segundos), px em 1080x1920.
   Navegador: window.PromoApp. Node: require('./promo-app.js'). */
(function (r, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else r.PromoApp = f(); })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, p) => a + (b - a) * p;
  const fase = (t, i, d) => lim((t - i) / d), sai = p => 1 - Math.pow(1 - lim(p), 4), vaiVem = p => { p = lim(p); return p * p * (3 - 2 * p); };

  // Reta curta e depois sobra que morre (expressão do Bart_VFX). seco: amp .03 | normal .06 | solto .15
  function inercia(t, t0, A, B, o = {}) {
    const { d = .17, amp = .06, freq = 1.8, queda = 5 } = o, u = t - t0;
    if (u <= 0) return A;
    if (u < d) return mix(A, B, u / d);
    const w = u - d, v = (B - A) / d;
    return B + v * amp * Math.sin(2 * Math.PI * freq * w) * Math.exp(-queda * w);
  }
  // vários estados: [[t0, valor], ...]; cada troca parte do valor que estava valendo
  function estados(t, lista, o) {
    let v = lista[0][1];
    for (let i = 1; i < lista.length; i++) { const [ti, B] = lista[i]; if (t <= ti) break; const A = estadoAntes(ti, lista, i, o); v = inercia(t, ti, A, B, o); }
    return v;
  }
  function estadoAntes(ti, lista, i, o) { return i === 1 ? lista[0][1] : estados(ti, lista.slice(0, i), o); }

  // palavra k: 1 = fora, 0 = no lugar. Expressão 2 do Bart: cosseno que morre.
  function palavra(t, t0, k, o = {}) {
    const { passo = .05, freq = 2.1, queda = 8 } = o, u = t - t0 - k * passo;
    return u <= 0 ? { fora: 1, a: 0 } : { fora: Math.cos(2 * Math.PI * freq * u) * Math.exp(-queda * u), a: lim(u / .12) };
  }
  // aperto do botão: desce .09 s, volta .09 s
  function aperto(t, tc, forca = .07, d = .09) { const u = t - tc; return 1 - forca * (u < 0 || u > 2 * d ? 0 : vaiVem(u < d ? u / d : 2 - u / d)); }
  // cursor: caminho levemente curvo que freia; toque baixa 6 px
  function caminho(t, t0, d, A, B, curva = .12) {
    const p = sai((t - t0) / d), dx = B[0] - A[0], dy = B[1] - A[1], s = 4 * p * (1 - p) * curva;
    return [A[0] + dx * p - dy * s, A[1] + dy * p + dx * s];
  }
  // câmera: aproxima de (fx,fy) e põe esse ponto em (tx,ty)
  function camera(ctx, k, f, alvo, z = 1.5, grau = 0, desenha) {
    ctx.save(); ctx.translate(mix(f[0], alvo[0], k), mix(f[1], alvo[1], k)); ctx.rotate(grau * (1 - k) * Math.PI / 180); const s = mix(1, z, k); ctx.scale(s, s); ctx.translate(-f[0], -f[1]); desenha(); ctx.restore();
  }
  // troca de conteúdo dentro da forma: o velho sai antes, o novo chega depois
  const troca = (t, t0) => ({ velho: 1 - fase(t, t0, .1), novo: sai(fase(t, t0 + .1, .25)) });
  // desfoque real por subquadros. novaTela(w,h) devolve um canvas
  function comDesfoque(ctx, desenha, t, o = {}) {
    const { n = 8, obturador = .5, fps = 60, novaTela } = o, W = ctx.canvas.width, H = ctx.canvas.height, tela = novaTela(W, H), c = tela.getContext('2d');
    for (let i = 0; i < n; i++) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; desenha(c, t + (i / n) * obturador / fps); ctx.save(); ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(tela, 0, 0); ctx.restore(); }
  }
  function caixa(ctx, x, y, w, h, r, cor, sombra = 1) { // x,y = centro
    ctx.save(); if (sombra) { ctx.shadowColor = 'rgba(43,24,10,' + .16 * sombra + ')'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24; }
    ctx.fillStyle = cor; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, Math.min(r, w / 2, h / 2)); ctx.fill(); ctx.restore();
  }
  function frase(ctx, txt, x, y, t, t0, o = {}) { // centrada; dy>0 entra de baixo, dy<0 de cima
    const { tam = 120, peso = 650, cor = '#2B180A', dy = 90, fonte = 'Inter Display, Inter', tSai = 1e9 } = o, ps = txt.split(' ');
    ctx.save(); ctx.font = `${peso} ${tam}px ${fonte}`; ctx.fillStyle = cor; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const esp = tam * .24, L = ps.map(p => ctx.measureText(p).width), tot = L.reduce((a, b) => a + b, 0) + esp * (ps.length - 1); let px = x - tot / 2;
    ps.forEach((p, i) => { const e = palavra(t, t0, i, o), s = fase(t, tSai + i * .03, .18); ctx.globalAlpha = e.a * (1 - s); if (ctx.globalAlpha > 0) ctx.fillText(p, px, y + dy * e.fora - dy * .8 * s * s); px += L[i] + esp; });
    ctx.restore();
  }
  return { lim, mix, fase, sai, vaiVem, inercia, estados, palavra, aperto, caminho, camera, troca, comDesfoque, caixa, frase };
});
