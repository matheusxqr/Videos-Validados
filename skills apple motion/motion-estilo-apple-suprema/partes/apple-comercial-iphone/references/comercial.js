/* comercial.js: gramática dos filmes de iPhone em Canvas 2D, 1080x1920. Cada função depende só de t (segundos).
 * M = medido no quadro, A = adaptado pro vertical. Sem dependência. window.Comercial ou require(). */
(function (raiz) {
  const COR = { claro: '#F6F0E9', escuro: '#2B180A', latao: '#C98A42', cobre: '#A95821' };
  const FONTE = '"Inter Display", Inter, sans-serif';
  const limita = (v, a, b) => Math.max(a, Math.min(b, v));
  const fase = (t, ini, dur) => limita((t - ini) / dur, 0, 1);
  function bezier(x1, y1, x2, y2) {
    const p = (a, b, s) => 3 * (1 - s) * (1 - s) * s * a + 3 * (1 - s) * s * s * b + s * s * s;
    return (x) => {
      if (x <= 0) return 0; if (x >= 1) return 1;
      let a = 0, b = 1;
      for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (p(x1, x2, m) < x) a = m; else b = m; }
      return p(y1, y2, (a + b) / 2);
    };
  }
  const CURVA = {
    desliza: bezier(0.56, 0, 0, 0.98),  // M Don't Blink 53,6 s: a frase abre espaço em 13 quadros
    foge: bezier(0.39, 0.01, 0.63, 0),  // M Don't Blink 66,0 s: "super wireless" sobe e sai em 12 quadros
    chega: bezier(0.06, 0.13, 0.62, 0.85), // M iPhone 15 5,0 s: o rótulo entra em 0,43 s
    entra: bezier(0.16, 1, 0.3, 1),     // A chegada vertical
  };
  function poe(ctx, tam, peso, cor) {
    ctx.font = `${peso || 600} ${tam}px ${FONTE}`; ctx.fillStyle = cor; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${-0.022 * tam}px`;
  }
  const largura = (ctx, s, tam, peso) => { ctx.save(); poe(ctx, tam, peso, '#000'); const w = ctx.measureText(s).width; ctx.restore(); return w; };
  function escreve(ctx, s, cx, y, tam, cor, peso) { const w = largura(ctx, s, tam, peso); ctx.save(); poe(ctx, tam, peso, cor); ctx.fillText(s, cx - w / 2, y); ctx.restore(); return w; }

  /* 1. A frase abre espaço e só então a palavra entra seca (M: 0,43 s, a palavra entra no quadro seguinte).
   * linhas: [{ s, em, cor }]. A = no vertical a frase anda pra CIMA e a linha nova entra embaixo.
   * o.entra: 0 = corte seco (Apple); 0.3 = a linha nova sobe com opacidade (gosto do Matheus). */
  function pilha(ctx, linhas, t, o = {}) {
    const { x = 540, y = 960, tam = 120, entrelinha = 1.08, cor = COR.escuro, dur = 0.43, entra = 0.3 } = o, L = tam * entrelinha;
    let abertas = 1; // quantas linhas o bloco já reservou (contínuo)
    for (let i = 1; i < linhas.length; i++) abertas += CURVA.desliza(fase(t, linhas[i].em - dur, dur));
    const topo = y - (abertas - 1) * L / 2 + tam * 0.36;
    linhas.forEach((l, i) => {
      if (t < l.em) return;
      const p = entra > 0 ? CURVA.entra(fase(t, l.em, entra)) : 1;
      ctx.save(); ctx.globalAlpha *= entra > 0 ? fase(t, l.em, entra * 0.4) : 1;
      escreve(ctx, l.s, x, topo + i * L + (1 - p) * tam * 0.55, tam, l.cor || cor, 600); ctx.restore();
    });
  }

  /* 2. O texto sobe e puxa a cena (M: 0,40 s acelerando; o objeto aparece 0,33 s depois da partida).
   * Devolve deslocamentos em px pra somar no y: o texto sai por cima, o objeto entra por baixo. */
  function puxa(t, em, o = {}) {
    const sobe = o.sobe === undefined ? 1150 : o.sobe, vem = o.vem === undefined ? 1300 : o.vem;
    return { texto: -sobe * CURVA.foge(fase(t, em, 0.40)), objeto: vem * (1 - CURVA.entra(fase(t, em + 0.30, 0.55))),
      textoVivo: t < em + 0.40, objetoVivo: t >= em + 0.30 };
  }

  /* 3. Rótulo que chega de lado e para junto do objeto (M: 0,43 s; parado 0,5 s ou mais; 36% da largura). dx em px. */
  const rotulo = (t, em, dist = 700) => -dist * (1 - CURVA.chega(fase(t, em, 0.43)));

  /* 4. O nome já estava ali: o objeto sai e descobre (M iPhone Duo 177,40 s: 0,37 s acelerando; o nome não se mexe). */
  function descobre(t, em, o = {}) {
    const p = Math.pow(fase(t, em, 0.37), 2);
    return { x: (o.x === undefined ? 0 : o.x) * p, y: (o.y === undefined ? -1500 : o.y) * p, gira: (o.gira === undefined ? 0.12 : o.gira) * p, vivo: p < 1 };
  }

  /* 5. Palavra que vem até a câmera e passa (M iPhone 16: largura = 1/(distância), aproximação constante, 0,96 s "Meet").
   * Escala relativa: 1 a 65% do percurso (k=1); some quando passa. */
  function atravessa(t, em, dur = 0.96, max = 14) {
    const p = (t - em) / dur; if (p < 0 || p >= 1) return { k: 0, alfa: 0, vivo: false };
    const k = 0.35 / (1 - p);
    return { k: Math.min(k, max), alfa: Math.min(1, p / 0.08) * (k > 5 ? limita((max - k) / (max - 5), 0, 1) : 1), vivo: k < max };
  }

  /* 6. Três degraus de tamanho com corte seco (M "blink": 8% da largura, 44% por 5 a 6 quadros, 90% invertido por 3 quadros).
   * Devolve { i, inverte }: índice do degrau e se o fundo está trocado. */
  function degraus(t, em, cortes = [0.23, 0.17, 0.1]) {
    let a = em; for (let i = 0; i < cortes.length; i++) { if (t < a + cortes[i]) return { i: t < em ? -1 : i, inverte: i === cortes.length - 1 }; a += cortes[i]; }
    return { i: cortes.length, inverte: false };
  }

  /* 7. Lista ao lado do objeto (M iPhone 13 Pro: 1 linha a cada 0,92 a 0,98 s, opacidade em 0,2 s, sem deslocamento). */
  const linhaLista = (t, em, i, passo = 0.45) => fase(t, em + i * passo, 0.2); // A: 0,45 s pra caber em 45 s

  /* 8. Fechamento (M: nome parado 1,8 a 2,4 s, corte seco, marca parada 1,7 a 2,0 s no mesmo centro). 'nome' | 'marca' | null */
  const fecho = (t, em, nome = 1.8, marca = 2) => (t < em ? null : t < em + nome ? 'nome' : t < em + nome + marca ? 'marca' : null);

  const api = { COR, CURVA, fase, bezier, escreve, largura, pilha, puxa, rotulo, descobre, atravessa, degraus, linhaLista, fecho };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Comercial = api;
})(typeof window !== 'undefined' ? window : globalThis);
