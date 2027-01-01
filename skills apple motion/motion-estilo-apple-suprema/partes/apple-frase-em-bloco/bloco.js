// bloco.js: frase grande como arquitetura da tela, em Canvas 2D puro. Tudo é função do tempo, em segundos.
// Medido nos filmes do Mac Studio, MacBook Air M5, AirPods Pro 3 e Apple Watch (2025 e 2026).
(function (raiz) {
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, p) => a + (b - a) * p;
  const E = {
    outQuad: p => 1 - (1 - p) ** 2, outCubic: p => 1 - (1 - p) ** 3, outQuint: p => 1 - (1 - p) ** 5,
    outExpo: p => (p >= 1 ? 1 : (1 - 2 ** (-10 * p)) / (1 - 2 ** -10)), inQuad: p => p * p,
  };
  const prog = (t, ini, dur, e = p => p) => e(cl((t - ini) / dur));
  const FONTE = '"Inter Display"';

  // Monta linhas que têm TODAS a mesma largura: a linha curta fica alta, a longa fica baixa.
  // linhas = [['ATÉ','10'],['VÍDEOS'],['POR MÊS']]. Devolve palavras com x, base, corpo e o topo do bloco = 0.
  function montaBloco(c, linhas, coluna, o = {}) {
    const peso = o.peso ?? 700, fonte = o.fonte ?? FONTE, vao = o.vao ?? 0.05, max = o.corpoMax ?? 520;
    let y = 0; const itens = [];
    for (const ln of linhas) {
      const txt = ln.join(' ');
      c.font = `${peso} 100px ${fonte}`;
      const m = c.measureText(txt), larg = (m.actualBoundingBoxLeft ?? 0) + (m.actualBoundingBoxRight ?? m.width);
      const corpo = Math.min(max, (100 * coluna) / larg);
      c.font = `${peso} ${corpo}px ${fonte}`;
      const mm = c.measureText(txt), sobe = mm.actualBoundingBoxAscent, desce = Math.max(0, mm.actualBoundingBoxDescent);
      const base = y + sobe; let antes = '';
      for (const p of ln) {
        const x = (mm.actualBoundingBoxLeft ?? 0) + c.measureText(antes).width;
        itens.push({ txt: p, x, base, corpo, larg: c.measureText(p).width, sobe, linha: ln }); antes += p + ' ';
      }
      y += sobe + desce + coluna * vao;
    }
    return { itens, altura: y - coluna * vao, coluna, peso, fonte };
  }

  // Palavra entra SECA no quadro da batida e engorda por 0,2 s. A luz do degradê corre da direita pra esquerda.
  // engrossa: contorno que cresce até essa fração do corpo (0.012 é sutil). Com fonte variável, anima o peso no lugar.
  function desenhaBloco(c, bloco, x, y, t, batidas, o = {}) {
    const claro = o.claro ?? '#2B180A', escuro = o.escuro ?? '#8A6A4E', grosso = o.engrossa ?? 0.012;
    bloco.itens.forEach((w, i) => {
      const b = batidas[i] ?? batidas[batidas.length - 1]; if (t < b) return;
      const p = prog(t, b, 0.2, E.outCubic), luz = prog(t, b, 0.45, E.outQuad);
      const g = c.createLinearGradient(x, 0, x + bloco.coluna, 0), m = mix(1.0, 0.0, luz);
      g.addColorStop(0, m > 0.5 ? escuro : claro); g.addColorStop(cl(m, 0.02, 0.98), mistura(claro, escuro, 1 - luz)); g.addColorStop(1, claro);
      c.save(); c.translate(x + w.x, y + w.base); c.font = `${bloco.peso} ${w.corpo}px ${bloco.fonte}`;
      c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.translate(-(x + w.x), 0);
      c.fillStyle = g; c.fillText(w.txt, x + w.x, 0);
      if (grosso > 0 && p > 0) { c.strokeStyle = g; c.lineJoin = 'round'; c.lineWidth = w.corpo * grosso * 2 * p; c.strokeText(w.txt, x + w.x, 0); }
      c.restore();
    });
  }
  function mistura(a, b, p) {
    const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = f(a), B = f(b);
    return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], p))).join(',')})`;
  }

  // ROLAGEM POR BATIDA: a pilha sobe uma linha a cada batida. passo[i] = altura da linha i. 0,25 s, outExpo.
  const rolagem = (t, batidas, passos, dur = 0.25) => batidas.reduce((s, b, i) => s + passos[i] * prog(t, b, dur, E.outExpo), 0);

  // Letras soltas com kerning. esp = espaço extra entre letras em px.
  function letras(c, texto, esp = 0) {
    const r = []; for (let i = 0; i < texto.length; i++) r.push({ ch: texto[i], x: c.measureText(texto.slice(0, i + 1)).width - c.measureText(texto[i]).width + i * esp });
    return { r, larg: c.measureText(texto).width + Math.max(0, texto.length - 1) * esp };
  }

  // ESPAÇAMENTO QUE FECHA: palavras acendem secas a cada 0,07 s, a frase segura 0,1 s aberta e fecha em 0,27 s.
  function fraseQueFecha(c, texto, cx, base, corpo, t, ini, o = {}) {
    const cada = o.cada ?? 0.07, palavras = texto.split(' ');
    c.font = `${o.peso ?? 600} ${corpo}px ${o.fonte ?? FONTE}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    // a frase ABERTA também tem que caber: reduz o corpo se passar de o.max (padrão 940 px)
    const cabe = (o.max ?? 940) / (c.measureText(texto).width * (1 + (o.abre ?? 0.165)));
    if (cabe < 1) c.font = `${o.peso ?? 600} ${corpo * cabe}px ${o.fonte ?? FONTE}`;
    const fim = ini + (palavras.length - 1) * cada + 0.1, fecha = prog(t, fim, 0.27, E.outQuad);
    const base0 = c.measureText(texto).width, esp = (base0 * (o.abre ?? 0.165) * (1 - fecha)) / Math.max(1, texto.length - 1);
    const L = letras(c, texto, esp); let w = 0; c.fillStyle = o.cor ?? '#2B180A';
    L.r.forEach(k => { if (k.ch === ' ') { w++; return; } if (t >= ini + w * cada) c.fillText(k.ch, cx - L.larg / 2 + k.x, base); });
    return fim + 0.27;
  }

  // VARREDURA: a frase já está no lugar e acende letra a letra. 1 letra por 0,033 s, rampa de 5 letras.
  function varredura(c, texto, x, base, corpo, t, ini, o = {}) {
    c.font = `${o.peso ?? 600} ${corpo}px ${o.fonte ?? FONTE}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = o.cor ?? '#2B180A';
    const v = o.porLetra ?? 0.033, rampa = o.rampa ?? 5, a0 = c.globalAlpha;
    letras(c, texto).r.forEach((k, i) => { const a = cl(((t - ini) / v - i) / rampa); if (a > 0) { c.globalAlpha = a0 * a; c.fillText(k.ch, x + k.x, base); } });
    c.globalAlpha = a0;
  }

  // SAI DE TRÁS: texto nasce escondido atrás do objeto e desliza pra fora. outExpo 0,38 s, sem fade.
  // desenhaTexto(c, dx) e desenhaObjeto(c): o objeto é pintado DEPOIS, por cima. dist = quanto fica escondido.
  function saiDeTras(c, t, ini, dist, desenhaTexto, desenhaObjeto, o = {}) {
    if (t >= ini) desenhaTexto(c, -dist * (1 - prog(t, ini, o.dur ?? 0.38, o.curva ?? E.outExpo)));
    desenhaObjeto(c);
  }

  // ZOOM ATÉ A FRASE: a câmera entra até a frase virar a tela. Escala anda em log (senão parece frear no meio).
  // foco = ponto da cena que vai pro centro. 0,52 s, outQuad no log.
  function zoomAteFrase(c, t, ini, foco, escala, dur = 0.52, W = 1080, H = 1920) {
    const p = prog(t, ini, dur, E.outQuad), s = Math.exp(Math.log(escala) * p);
    const k = escala === 1 ? p : (s - 1) / (escala - 1);         // mantém o foco andando junto com a escala
    const X = mix(foco.x, W / 2, k), Y = mix(foco.y, H / 2, k);
    c.translate(X, Y); c.scale(s, s); c.translate(-foco.x, -foco.y);
    return s;
  }

  const api = { cl, mix, prog, E, montaBloco, desenhaBloco, rolagem, letras, fraseQueFecha, varredura, saiDeTras, zoomAteFrase };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Bloco = api;
})(typeof window !== 'undefined' ? window : globalThis);
