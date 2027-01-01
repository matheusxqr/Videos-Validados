// Texto cinético estilo Apple em Canvas 2D. Tudo é função pura do tempo (t em segundos).
// Uso no navegador: <script src="texto-cinetico.js"></script> -> window.TX. Em node: require().
(function (raiz) {
  'use strict';
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, p) => a + (b - a) * p;

  function bezier(x1, y1, x2, y2) {
    const B = (u, a, b) => 3 * (1 - u) * (1 - u) * u * a + 3 * (1 - u) * u * u * b + u * u * u;
    return (t) => {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      let l = 0, h = 1, u = 0.5;
      for (let i = 0; i < 30; i++) { u = (l + h) / 2; if (B(u, x1, x2) < t) l = u; else h = u; }
      return B(u, y1, y2);
    };
  }
  const CURVA = {
    slide: bezier(0, 0.88, 0.04, 1),    // lida na tela do tutorial do NaughtyyJuan (3:30)
    palavra: bezier(0, 1, 0.1, 1),      // ajuste das posições medidas (erro 0,15 px), usar com dur 1.5
    suave: bezier(0.16, 1, 0.3, 1),     // entrada geral
    sai: bezier(0.7, 0, 0.84, 0),       // saída
    dentroFora: bezier(0.65, 0, 0.35, 1),
    caixa: bezier(0.05, 0.5, 0.1, 1),    // ajuste da caixa do Aias Vein, usar com dur 1.2
  };

  function fonte(o) { return `${o.peso || 700} ${o.tam}px ${o.familia || '"Inter Display", Inter, sans-serif'}`; }

  function prep(ctx, o) {
    ctx.font = fonte(o);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    if ('letterSpacing' in ctx) ctx.letterSpacing = ((o.tracking ?? -0.035) * o.tam) + 'px';
  }

  // Mede uma vez. Aceita quebra com \n. Devolve cada palavra com x, y (linha de base), w, linha.
  // o: {tam, peso, familia, tracking, x, y, entrelinha, alinhar:'centro'|'esq'}
  function layout(ctx, texto, o) {
    ctx.save(); prep(ctx, o);
    const esp = ctx.measureText('n n').width - ctx.measureText('nn').width;
    const out = [];
    texto.split('\n').forEach((lin, l) => {
      const ps = lin.split(' ').filter(Boolean).map((s) => ({ s, w: ctx.measureText(s).width }));
      const larg = ps.reduce((a, p) => a + p.w, 0) + esp * (ps.length - 1);
      let x = o.alinhar === 'esq' ? o.x : o.x - larg / 2;
      for (const p of ps) {
        out.push({ s: p.s, w: p.w, x, y: o.y + l * o.tam * (o.entrelinha || 1.08), linha: l, i: out.length });
        x += p.w + esp;
      }
    });
    ctx.restore();
    return { o, palavras: out, H: o.tam * 0.73 }; // H = altura da maiúscula na Inter
  }

  // ---- motion blur por subquadros, só no eixo do movimento -------------------------------
  // desenha(c, tempo) é chamada n vezes dentro do obturador e o resultado é a média exata.
  // n tem que dividir 255 (5, 15, 17, 51): com 12 o alfa arredonda e o texto parado fica em 99%.
  let bufs = null;
  function borrado(ctx, t, desenha, { fps = 60, obturador = 0.5, n = 15 } = {}) {
    const W = ctx.canvas.width, H = ctx.canvas.height;
    if (!bufs || bufs.width !== W || bufs.height !== H) {
      bufs = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(W, H)
        : Object.assign(raiz.document.createElement('canvas'), { width: W, height: H });
    }
    const b = bufs.getContext('2d');
    b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, W, H);
    b.globalCompositeOperation = 'lighter';
    for (let k = 0; k < n; k++) {
      b.save(); b.setTransform(ctx.getTransform());
      desenha(b, t + ((k + 0.5) / n - 0.5) * (obturador / fps), 1 / n);
      b.restore();
    }
    b.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(bufs, 0, 0); ctx.restore();
  }

  // ---- 1. palavra por palavra -------------------------------------------------------------
  // p: {passo, dist (x altura da letra), dur, durAlfa, dir: 1 vem de baixo / -1 vem de cima}
  // dist 2.05 é o começo teórico: no 1º quadro que se enxerga a palavra já está a 0,97 altura do lugar.
  function palavras(ctx, lay, t, p = {}) {
    const { passo = 0.08, dist = 2.05, dur = 1.5, durAlfa = 0.48, dir = 1, curva = CURVA.palavra, cor = '#111', cores = {}, blur } = p;
    borrado(ctx, t, (c, tt, a) => {
      prep(c, lay.o);
      for (const w of lay.palavras) {
        const u = tt - w.i * passo;
        if (u <= 0) continue;
        c.globalAlpha = a * lim(u / durAlfa);
        c.fillStyle = cores[w.i] || cor;
        c.fillText(w.s, w.x, w.y + dir * dist * lay.H * (1 - curva(u / dur)));
      }
    }, blur);
  }

  // ---- 2. linha por linha com máscara ------------------------------------------------------
  // A linha sobe de trás de uma borda reta invisível. Sem opacidade.
  function linhas(ctx, lay, t, p = {}) {
    const { passo = 0.1, dur = 0.65, dir = 1, curva = CURVA.slide, cor = '#111', blur } = p;
    const tam = lay.o.tam, n = 1 + Math.max(...lay.palavras.map((w) => w.linha));
    borrado(ctx, t, (c, tt, a) => {
      prep(c, lay.o); c.fillStyle = cor;
      for (let l = 0; l < n; l++) {
        const u = tt - l * passo; if (u <= 0) continue;
        const ps = lay.palavras.filter((w) => w.linha === l), y = ps[0].y;
        const topo = y - tam * 0.95, alt = tam * 1.24; // cabe acento e perna do g
        c.save(); c.beginPath(); c.rect(-1e4, topo, 2e4, alt); c.clip();
        c.globalAlpha = a;
        const dy = dir * alt * (1 - curva(u / dur));
        for (const w of ps) c.fillText(w.s, w.x, w.y + dy);
        c.restore();
      }
    }, blur);
  }

  // ---- 3. saída: o bloco sobe (ou desce) e some -------------------------------------------
  function sai(ctx, t, desenhaParado, p = {}) {
    const { dur = 0.28, dist = 160, dir = -1, blur } = p;
    borrado(ctx, t, (c, tt, a) => {
      const q = lim(tt / dur); if (q >= 1) return;
      c.translate(0, dir * dist * CURVA.sai(q));
      c.globalAlpha = a * (1 - q * q);
      desenhaParado(c);
    }, blur);
  }
  function parado(c, lay, cor = '#111', cores = {}) {
    prep(c, lay.o);
    for (const w of lay.palavras) { c.fillStyle = cores[w.i] || cor; c.fillText(w.s, w.x, w.y); }
  }

  // ---- 4. troca de frase: a velha acelera, corte seco, a nova freia na MESMA direção --------
  // T = instante do corte. dir 1 = as duas descem, -1 = as duas sobem.
  // corteForte:false (com desfoque e distância inteira) ou true (velha só anda 10%, bom com troca de fundo)
  function trocaFrase(ctx, a, b, t, T, p = {}) {
    const { dir = -1, durSai = 0.17, durEntra = 0.45, corteForte = false, corA = '#111', corB = '#111', blur } = p;
    const dSai = corteForte ? 0.1 : 1.25, dEntra = corteForte ? 0.7 : 1.5;
    const velha = t < T, lay = velha ? a : b;
    borrado(ctx, t, (c, tt, al) => {
      const tc = velha ? Math.min(tt, T) : Math.max(tt, T); // o obturador não atravessa o corte
      const dy = velha
        ? dir * dSai * CURVA.sai(lim((tc - (T - durSai)) / durSai))
        : -dir * dEntra * (1 - CURVA.suave((tc - T) / durEntra));
      c.globalAlpha = al; c.translate(0, dy * lay.H);
      parado(c, lay, velha ? corA : corB);
    }, blur);
  }

  // ---- 5. uma palavra troca dentro da frase, com janela -------------------------------------
  // lista: ['reels','anúncios','vídeos']; cada uma fica "fica" segundos. x,y = começo da palavra.
  function palavraQueTroca(ctx, lista, t, o, p = {}) {
    const { fica = 0.9, dur = 0.5, dir = 1, cor = '#111', blur } = p;
    const k = Math.min(lista.length - 1, Math.max(0, Math.floor(t / fica))), u = t - k * fica;
    borrado(ctx, t, (c, tt, al) => {
      prep(c, o); c.fillStyle = cor; c.globalAlpha = al;
      const alt = o.tam * 1.24, q = k === 0 ? 1 : CURVA.suave((u + tt - t) / dur);
      c.beginPath(); c.rect(o.x - o.tam * 0.1, o.y - o.tam * 0.95, 1e4, alt); c.clip();
      c.fillText(lista[k], o.x, o.y + dir * alt * (1 - q));
      if (k > 0 && q < 1) c.fillText(lista[k - 1], o.x, o.y - dir * alt * q);
    }, blur);
    // largura animada, pra empurrar o que vem depois ou recentrar a frase
    ctx.save(); prep(ctx, o);
    const w1 = ctx.measureText(lista[k]).width, w0 = k ? ctx.measureText(lista[k - 1]).width : w1;
    ctx.restore();
    return mix(w0, w1, k ? CURVA.suave(u / dur) : 1);
  }

  // ---- 6. palavra que cresce até tomar a tela (ou o contrário) ------------------------------
  // escala em exponencial: cada quadro multiplica pelo mesmo fator, então não parece disparar no fim.
  function cresce(ctx, t, desenhaParado, p = {}) {
    const { dur = 0.6, de = 1, ate = 14, cx = 540, cy = 960, curva = CURVA.dentroFora, blur } = p;
    borrado(ctx, t, (c, tt, al) => {
      const s = de * Math.pow(ate / de, curva(lim(tt / dur)));
      c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy);
      c.globalAlpha = al; desenhaParado(c);
    }, blur);
  }

  // ---- 7. degradê que varre a palavra e assenta na cor do texto -----------------------------
  function degrade(ctx, lay, t, p = {}) {
    const { dur = 1.4, cor = '#111', brilho = ['#C98A42', '#A95821'], largura = 0.9 } = p;
    const x0 = Math.min(...lay.palavras.map((w) => w.x)), x1 = Math.max(...lay.palavras.map((w) => w.x + w.w));
    const L = x1 - x0, q = lim(t / dur), c = mix(x0 - L * largura, x1 + L * largura, q);
    const g = ctx.createLinearGradient(c - L * largura / 2, 0, c + L * largura / 2, 0);
    g.addColorStop(0, cor); g.addColorStop(0.35, brilho[1]); g.addColorStop(0.65, brilho[0]); g.addColorStop(1, cor);
    ctx.save(); parado(ctx, lay, q >= 1 ? cor : g); ctx.restore();
  }

  // ---- 8. tracking que fecha ---------------------------------------------------------------
  // Desenha letra por letra com o kerning certo e soma o espaço extra. Centro fixo.
  function tracking(ctx, palavra, t, o, p = {}) {
    const { de = 0.12, dur = 0.7, curva = CURVA.suave, cor = '#111', durAlfa = 0.25, blur } = p;
    ctx.save(); prep(ctx, o);
    const ch = [...palavra], ini = ch.map((_, i) => ctx.measureText(ch.slice(0, i).join('')).width);
    const W = ctx.measureText(palavra).width; ctx.restore();
    borrado(ctx, t, (c, tt, al) => {
      prep(c, o); if ('letterSpacing' in c) c.letterSpacing = '0px';
      c.fillStyle = cor; c.globalAlpha = al * lim(tt / durAlfa);
      const ex = de * o.tam * (1 - curva(tt / dur));
      const x = o.x - (W + ex * (ch.length - 1)) / 2;
      ch.forEach((s, i) => c.fillText(s, x + ini[i] + ex * i, o.y));
    }, blur);
  }

  // ---- 9. sublinhado que cresce da esquerda -------------------------------------------------
  function sublinhado(ctx, x, y, w, tam, t, p = {}) {
    const { dur = 0.17, cor = '#111' } = p, q = CURVA.dentroFora(lim(t / dur));
    if (q <= 0) return;
    ctx.fillStyle = cor; ctx.beginPath();
    ctx.roundRect(x, y + tam * 0.12, Math.max(1, w * q), tam * 0.055, tam * 0.027); ctx.fill();
  }

  // ---- 10. caixa de seleção em volta da palavra, puxada pelo cursor --------------------------
  // r = {x,y,w,h}. A caixa nasce no canto de cima e abre até o canto de baixo.
  function caixa(ctx, r, t, p = {}) {
    const { dur = 1.2, cor = '#C98A42', alca = 14, traco = 3, cursor = true, folga = 18 } = p;
    if (t < 0) return null;
    const q = CURVA.caixa(lim(t / dur));
    const x = r.x - folga, y = r.y - folga, w = (r.w + 2 * folga) * q, h = (r.h + 2 * folga) * q;
    ctx.save(); ctx.globalAlpha = lim(t / 0.08);
    ctx.fillStyle = cor; ctx.globalAlpha *= 0.14; ctx.fillRect(x, y, w, h); ctx.globalAlpha = lim(t / 0.08);
    ctx.strokeStyle = cor; ctx.lineWidth = traco; ctx.strokeRect(x, y, w, h);
    const s = lim(t / 0.08); // as alças já nascem com a caixa
    if (s > 0) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const d = alca * s; ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.rect(x + w * a - d / 2, y + h * b - d / 2, d, d); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    if (cursor) seta(ctx, x + w, y + h, 1.9);
    return { x: x + w, y: y + h };
  }
  function seta(ctx, x, y, k = 2) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
    ctx.beginPath(); ctx.moveTo(0, 0);
    for (const [a, b] of [[0, 17], [4, 13.2], [6.8, 19.4], [9.4, 18.2], [6.7, 12.2], [12.2, 12.2]]) ctx.lineTo(a, b);
    ctx.closePath(); ctx.fillStyle = '#111'; ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.lineWidth = 1.3; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
  }

  const TX = { lim, mix, bezier, CURVA, fonte, prep, layout, borrado, palavras, linhas, sai, parado, trocaFrase, palavraQueTroca, cresce, degrade, tracking, sublinhado, caixa, seta };
  if (typeof module !== 'undefined' && module.exports) module.exports = TX; else raiz.TX = TX;
})(typeof window !== 'undefined' ? window : globalThis);
