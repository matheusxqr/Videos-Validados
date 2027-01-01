/* filme.js: filme só com texto, linha, retângulo e interface. Canvas 2D puro.
   Tudo é função pura do tempo t (segundos). Sem estado, sem Math.random, sem Date.
   Texto é desenhado com ctx.font já definido em o.fonte. Cores vêm de fora. */
(function (raiz) {
  'use strict';
  const lim = (x, a, b) => Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, x));
  const mix = (a, b, p) => a + (b - a) * p;
  const sai = (p, n) => 1 - Math.pow(1 - lim(p), n || 3);          // freia
  const entra = (p, n) => Math.pow(lim(p), n || 3);                // acelera
  const suave = p => { p = lim(p); return p * p * (3 - 2 * p); };
  // mola criticamente amortecida: chega sem passar. w=10 mede ~0,6 s
  const mola = (t, w) => t <= 0 ? 0 : 1 - (1 + (w || 10) * t) * Math.exp(-(w || 10) * t);
  function hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  function misturaCor(a, b, p) { const x = hex(a), y = hex(b); return 'rgb(' + x.map((v, i) => Math.round(mix(v, y[i], lim(p)))).join(',') + ')'; }

  function fundo(ctx, W, H, cor, canto) {                            // cor chapada com vinheta de ~3%
    ctx.fillStyle = cor; ctx.fillRect(0, 0, W, H);
    if (!canto) return;
    const g = ctx.createRadialGradient(W / 2, H / 2, W * .25, W / 2, H / 2, Math.hypot(W, H) / 2);
    g.addColorStop(0, cor); g.addColorStop(1, canto); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function mede(ctx, partes, fonte) {                                // posições x a partir de 0
    ctx.font = fonte; const e = ctx.measureText(' ').width; let x = 0;
    const r = partes.map(s => { const w = ctx.measureText(s).width, o = { s, x, w }; x += w + e; return o; });
    return { r, larg: Math.max(0, x - e), esp: e };
  }
  function prep(ctx, o) { ctx.font = o.fonte; ctx.textBaseline = o.base || 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = o.cor; }

  /* 1. Frase dita palavra por palavra; some da esquerda e o que sobra volta pro centro. */
  function fraseDita(ctx, o, t) {
    const ps = o.texto.split(' '), m = mede(ctx, ps, o.fonte), f = o.fade || .5, d = o.passo || .17;
    const ficam = o.ficam === undefined ? 1 : o.ficam, fim = o.sai;
    let corta = 0;                                                    // largura que já saiu da esquerda
    const alfa = ps.map((_, i) => {
      let a = suave((t - o.t0 - i * d) / f);
      if (fim !== undefined && i < ps.length - ficam) {
        const q = suave((t - fim - i * (o.passoSai || .22)) / .4);
        a *= 1 - q;
        corta += (m.r[i].w + m.esp) * suave((t - fim - i * (o.passoSai || .22)) / .9);
      }
      return a;
    });
    ctx.save(); prep(ctx, o);
    const x0 = o.x - m.larg / 2 - corta / 2, a0 = ctx.globalAlpha;
    m.r.forEach((p, i) => { if (alfa[i] > .003) { ctx.globalAlpha = a0 * alfa[i]; ctx.fillText(p.s, x0 + p.x, o.y); } });
    ctx.restore();
  }

  /* 2. Troca a frase e uma palavra fica parada. antes/depois: [esquerda, fica, direita] */
  function trocaMantendo(ctx, o, t) {
    ctx.save(); prep(ctx, o);
    const [a, k, b] = o.antes, [c, , d] = o.depois, L = s => ctx.measureText(s).width, e = L(' ');
    const wk = L(k), a0 = ctx.globalAlpha;
    const some = 1 - suave((t - o.t0) / (o.some || .2)), vem = suave((t - o.t0 - (o.some || .2)) / (o.vem || .4));
    const abre = (1 - vem) * (o.abre === undefined ? 10 : o.abre);   // chega aberta pra fora do centro
    // kA: centro da frase antiga. kF: centro da nova. Se diferirem, a palavra desliza com a mola.
    const kA = o.x - (L(a) + e + wk + e + L(b)) / 2 + L(a) + e, kF = o.x - (L(c) + e + wk + e + L(d)) / 2 + L(c) + e;
    const kx = o.fixa ? kA : mix(kA, kF, mola(t - o.t0, 9));
    ctx.fillText(k, kx, o.y);
    if (some > .003) { ctx.globalAlpha = a0 * some; ctx.fillText(a, kx - e - L(a), o.y); ctx.fillText(b, kx + wk + e, o.y); }
    if (vem > .003) { ctx.globalAlpha = a0 * vem; ctx.fillText(c, kx - e - L(c) + abre, o.y); ctx.fillText(d, kx + wk + e - abre, o.y); }
    ctx.restore();
  }

  /* 3. Frase que abre do centro: palavras juntas se afastam até o espaço certo (0,65 s). */
  function abreDoCentro(ctx, o, t) {
    if (t < o.t0) return;
    const m = mede(ctx, o.texto.split(' '), o.fonte), p = mix(o.de || .6, 1, mola(t - o.t0, 9));
    ctx.save(); prep(ctx, o); const a0 = ctx.globalAlpha;
    m.r.forEach(w => {
      const c = w.x + w.w / 2 - m.larg / 2, meio = o.x + c * p;       // centro da palavra
      const esq = o.x + (w.x - m.larg / 2) * p, dir = o.x + (w.x + w.w - m.larg / 2) * p;
      ctx.save(); ctx.beginPath();                                    // janela que evita letra em cima de letra
      ctx.rect(esq, o.y - 400, dir - esq + 2, 800); ctx.clip();
      ctx.globalAlpha = a0; ctx.fillText(w.s, meio - w.w / 2, o.y); ctx.restore();
    });
    ctx.restore();
  }

  /* 4. Cartões na batida: cada palavra troca em corte seco. lista: [{s, d, inv, k}] */
  function cartoes(ctx, o, t) {
    let q = o.t0; const n = o.lista.length;
    for (let i = 0; i < n; i++) {
      const c = o.lista[i];
      if (t >= q && (t < q + c.d || i === n - 1)) {
        const f = c.inv ? o.texto : o.fundo, l = c.inv ? o.fundo : o.texto;
        ctx.fillStyle = f; ctx.fillRect(0, 0, o.W, o.H);
        ctx.save(); ctx.translate(o.x, o.y); ctx.scale(c.k || 1, c.k || 1);
        ctx.font = o.fonte; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = l; ctx.fillText(c.s, 0, 0); ctx.restore();
        return i;
      }
      q += c.d;
    }
    return -1;
  }

  /* 5. Escala exponencial. sinal -1 cai pro fundo (contagem), +1 atravessa a tela. */
  const escalaExp = (t, v, k0) => (k0 === undefined ? 1 : k0) * Math.exp((v || 11) * t);
  function contagem(ctx, o, t) {                                     // o.itens, passo .53, inverte a cada item
    const u = t - o.t0, d = o.passo || .53, i = Math.floor(u / d);
    if (u < 0 || i >= o.itens.length) return -1;
    const par = i % 2 === 1, f = par ? o.texto : o.fundo, l = par ? o.fundo : o.texto;
    ctx.fillStyle = f; ctx.fillRect(0, 0, o.W, o.H);
    const k = escalaExp(u - i * d, -(o.v || 11), o.k0 || 9);
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(k, k); ctx.font = o.fonte; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = l; ctx.fillText(o.itens[i], 0, 0); ctx.restore(); return i;
  }
  /* 6. Câmera atravessa o título e chega na cena de trás. furo: ponto (relativo ao centro do texto) por onde passa */
  function atravessaTitulo(ctx, o, t) {
    const u = t - o.t0, deriva = 1 + .045 * lim(u / (o.segura || 1.35)), z = Math.max(0, u - (o.segura || 1.35));
    const k = deriva * Math.exp(4.2 * z * z * 2.2), fx = (o.furo || [0, 0])[0], fy = (o.furo || [0, 0])[1];
    const vai = lim(z / .35); if (k > 60) return 0;
    ctx.save(); ctx.translate(o.x + fx * (1 - vai), o.y + fy * (1 - vai)); ctx.scale(k, k); ctx.translate(-fx, -fy);
    ctx.font = o.fonte; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = o.cor; ctx.fillText(o.texto, 0, 0); ctx.restore();
    return k;
  }

  /* 7. Número que chega: nasce pequeno, passa 18% e assenta em 0,43 s. */
  function escalaPalco(u) {
    if (u <= 0) return 0;
    if (u < .2) return mix(.15, 1.18, suave(u / .2));
    return mix(1.18, 1, sai((u - .2) / .23, 3));
  }
  /* 8. Citação: acende linear em 0,33 s, autor 4,5 s depois, apaga em corte seco. */
  function citacao(ctx, o, t) {
    if (t < o.t0 || t >= o.fim) return;
    ctx.save(); ctx.font = o.fonte; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = o.cor;
    const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * lim((t - o.t0) / .33);
    o.linhas.forEach((s, i) => ctx.fillText(s, o.x, o.y + i * o.entre));
    ctx.globalAlpha = a0 * lim((t - o.tAutor) / .33); ctx.fillText(o.autor, o.x, o.y + (o.linhas.length + 1) * o.entre);
    ctx.restore();
  }
  /* 9. Crédito de cinema: etiqueta em corte seco, 1ª linha +0,5 s, 2ª linha +0,2 s. Nada desliza. */
  function credito(ctx, o, t) {
    if (t < o.t0 || t >= o.fim) return;
    ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = o.cor;
    if (t < o.fim - .35) { ctx.font = o.fonteEtiqueta; ctx.fillText(o.etiqueta, o.x, o.y); }
    ctx.font = o.fonte; o.linhas.forEach((s, i) => { if (t >= o.t0 + .5 + i * .2) ctx.fillText(s, o.x, o.y + (i + 1) * o.entre); });
    ctx.restore();
  }

  /* 10. Retângulo desenhado: os quatro lados crescem juntos, cada um do seu canto. */
  function retanguloTraco(ctx, o, t) {
    const p = o.p !== undefined ? o.p : 1 - Math.pow(1 - lim((t - o.t0) / (o.dur || 1.3)), 2.4) ; if (p <= 0) return;
    const { x, y, w, h } = o; ctx.save(); ctx.strokeStyle = o.cor; ctx.lineWidth = o.esp || 2; ctx.lineCap = 'butt'; ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + w * p, y); ctx.moveTo(x + w, y); ctx.lineTo(x + w, y + h * p);
    ctx.moveTo(x + w, y + h); ctx.lineTo(x + w - w * p, y + h); ctx.moveTo(x, y + h); ctx.lineTo(x, y + h - h * p); ctx.stroke(); ctx.restore();
  }
  /* 11. Meio plano: a linha divide a tela e o lado escuro toma conta. */
  function meioPlano(ctx, W, H, ang, desl, cor) {                    // ang em rad; desl: distância da linha ao centro
    const R = Math.hypot(W, H); ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(ang); ctx.fillStyle = cor; ctx.fillRect(-R, desl, 2 * R, 2 * R); ctx.restore();
  }
  function viradaDiagonal(ctx, o, t) {                               // 0,33 s, inclinação -25 graus, sobe
    const p = lim((t - o.t0) / (o.dur || .33)); if (p <= 0) return;
    const a = o.ang === undefined ? -25 * Math.PI / 180 : o.ang, R = (o.W * Math.abs(Math.sin(a)) + o.H * Math.cos(a)) / 2;
    meioPlano(ctx, o.W, o.H, a, mix(R, -R, p), o.cor);
  }
  function linhaGira(ctx, o, t) {                                    // cresce 0,5 s, espera, gira 90 graus acelerando em 0,94 s
    const u = t - o.t0; if (u <= 0) return 0;
    const L = o.larg * sai(u / .5, 4), a = Math.PI / 2 * Math.pow(lim((u - (o.espera || 1.2)) / .94), 2.7);
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(a); ctx.fillStyle = o.cor; ctx.fillRect(-L / 2, -(o.esp || 2) / 2, L, o.esp || 2); ctx.restore(); return a;
  }
  /* 12. Fita: um traço grosso de velocidade constante desenha a forma. pts: polilinha */
  function fita(ctx, o, t) {
    const P = o.pts, s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const T = s[s.length - 1], cab = lim((t - o.t0) * o.vel, 0, T), rabo = o.some === undefined ? 0 : lim((t - o.some) * o.vel, 0, T);
    if (cab - rabo < .5) return;
    const em = d => { let i = 1; while (i < s.length - 1 && s[i] < d) i++; const q = (d - s[i - 1]) / ((s[i] - s[i - 1]) || 1); return [mix(P[i - 1][0], P[i][0], q), mix(P[i - 1][1], P[i][1], q)]; };
    ctx.save(); ctx.strokeStyle = o.cor; ctx.lineWidth = o.esp; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    ctx.moveTo(...em(rabo)); for (let i = 0; i < P.length; i++) if (s[i] > rabo && s[i] < cab) ctx.lineTo(P[i][0], P[i][1]); ctx.lineTo(...em(cab)); ctx.stroke(); ctx.restore();
  }

  /* 13. Interface: pílula abre em barra; o conteúdo aparece por recorte. itens(ctx,i,x,alfa) */
  function pilulaAbre(ctx, o, t) {
    const p = mola(t - o.t0, o.w || 10), W = mix(o.w0, o.w1, p), x = o.cx - W / 2;
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, o.cy - o.h / 2, W, o.h, o.h / 2); ctx.fillStyle = o.cor; ctx.fill(); ctx.clip();
    const a0 = ctx.globalAlpha;
    if (o.velho) { const a = 1 - lim((t - o.t0) / .08); if (a > 0) { ctx.globalAlpha = a0 * a; o.velho(ctx, o.cx, o.cy); } }
    for (let i = 0; i < o.n; i++) { const a = suave((t - o.t0 - .1 - i * .08) / .18); if (a > 0) { ctx.globalAlpha = a0 * a; o.item(ctx, i, o.cx - o.w1 / 2 + o.w1 * (i + .5) / o.n, o.cy); } }
    ctx.restore(); return p;
  }
  /* 14. Vira de lado: fecha em 0,13 s, troca o conteúdo no fio, abre freando até 0,65 s. */
  function viraDeLado(ctx, o, t) {
    const u = t - o.t0, frente = u < .13, k = u <= 0 ? 1 : frente ? Math.cos(Math.PI / 2 * entra(u / .13, 1.6)) : Math.sin(Math.PI / 2 * sai((u - .13) / .52, 3.5));
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(Math.max(.004, k), 1); (frente ? o.a : o.b)(ctx); ctx.restore(); return k;
  }
  /* 15. Metade e metade: duas cenas com a MESMA silhueta, emendadas no meio. */
  function metades(ctx, W, H, a, b, emPe) {
    ctx.save(); ctx.beginPath(); emPe ? ctx.rect(0, 0, W, H / 2) : ctx.rect(0, 0, W / 2, H); ctx.clip(); a(ctx); ctx.restore();
    ctx.save(); ctx.beginPath(); emPe ? ctx.rect(0, H / 2, W, H / 2) : ctx.rect(W / 2, 0, W / 2, H); ctx.clip(); b(ctx); ctx.restore();
  }

  const api = { lim, mix, sai, entra, suave, mola, misturaCor, fundo, fraseDita, trocaMantendo, abreDoCentro, cartoes, escalaExp, contagem,
    atravessaTitulo, escalaPalco, citacao, credito, retanguloTraco, meioPlano, viradaDiagonal, linhaGira, fita, pilulaAbre, viraDeLado, metades };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Filme = api;
})(typeof window !== 'undefined' ? window : globalThis);
