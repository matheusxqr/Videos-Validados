/* componentes.js: componentes de interface em Canvas 2D puro, desenho original.
 * Regra: nada guarda estado. Mesmos parametros = mesmo quadro (serve pra motion blur por subquadros).
 *
 *   const C = window.Componentes            // ou require('./componentes.js')
 *   const T = C.tema('luneta')              // claro | escuro | luneta | lunetaEscuro, + ajustes
 *   C.botao(ctx, {x:90, y:1500, w:900, h:150, texto:'Quero editar', k:0}, T)
 *
 * x,y = canto de cima/esquerda, em px do canvas. u = px por "ponto" de interface
 * (padrao 2.5; tela de 1080 = 432 pt). k = estado de 0 a 1, explicado em cada funcao.
 */
(function (raiz, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.Componentes = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- numeros e curvas ---------- */
  const TAU = Math.PI * 2;
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, k) => a + (b - a) * k;
  /** fase(k, a, b): recorta o trecho a..b de k e devolve 0..1 */
  const fase = (k, a, b) => lim((k - a) / (b - a));
  const suave = k => { k = lim(k); return k * k * (3 - 2 * k); };
  const sai = k => 1 - Math.pow(1 - lim(k), 4);
  /** Mola pura. t em segundos. Padroes do SwiftUI .spring: resposta .5, amort .825 */
  function mola(t, resposta = 0.5, amort = 0.825) {
    if (t <= 0) return 0;
    const w = TAU / resposta, z = Math.min(1, amort);
    if (z >= 1) return 1 - (1 + w * t) * Math.exp(-w * t);
    const wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
  }
  /** escalona(k, i, n, sobra): fase do item i de n; sobra .6 = 60% de sobreposicao */
  function escalona(k, i, n, sobra = 0.6) {
    const d = 1 / (1 + (n - 1) * (1 - sobra));
    return fase(k, i * d * (1 - sobra), i * d * (1 - sobra) + d);
  }

  /* ---------- cor ---------- */
  function rgb(c) {
    if (c[0] === '#') {
      let h = c.slice(1);
      if (h.length === 3) h = h.replace(/./g, m => m + m);
      return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)).concat(h.length === 8 ? parseInt(h.substr(6, 2), 16) / 255 : 1);
    }
    const m = c.match(/[\d.]+/g).map(Number);
    return [m[0], m[1], m[2], m[3] === undefined ? 1 : m[3]];
  }
  const cor = (c, a = 1) => { const v = rgb(c); return `rgba(${v[0]},${v[1]},${v[2]},${+(v[3] * a).toFixed(4)})`; };
  const mistura = (a, b, k) => {
    const p = rgb(a), q = rgb(b), m = i => mix(p[i], q[i], lim(k));
    return `rgba(${Math.round(m(0))},${Math.round(m(1))},${Math.round(m(2))},${+m(3).toFixed(4)})`;
  };
  function lum(c) {
    const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const v = rgb(c); return 0.2126 * f(v[0]) + 0.7152 * f(v[1]) + 0.0722 * f(v[2]);
  }
  const contraste = (a, b) => { const p = lum(a), q = lum(b); return (Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05); };
  /** Texto sobre o acento: branco se passar de 3:1 (texto grande), senao escuro */
  const sobre = (fundo, escuro = '#1c1206') => contraste(fundo, '#ffffff') >= 3 ? '#ffffff' : escuro;

  /* ---------- tema ---------- */
  const BASES = {
    claro:        { escuro: false, fundo: '#F2F2F7', cartao: '#FFFFFF', tinta: '#111113', acento: '#0A6CFF' },
    escuro:       { escuro: true,  fundo: '#0E0E10', cartao: '#1D1D20', tinta: '#F5F5F7', acento: '#3D8BFF' },
    luneta:       { escuro: false, fundo: '#F6F0E9', cartao: '#FFFDFA', tinta: '#2B180A', acento: '#A95821' },
    lunetaEscuro: { escuro: true,  fundo: '#2B180A', cartao: '#3D2614', tinta: '#F6F0E9', acento: '#C98A42' },
  };
  function tema(base = 'claro', ajustes = {}) {
    if (typeof base === 'object') { ajustes = base; base = ajustes.escuro ? 'escuro' : 'claro'; }
    const t = Object.assign({ fonte: '"Inter Display", Inter, sans-serif', peso: 600 }, BASES[base], ajustes);
    t.tinta2 = ajustes.tinta2 || cor(t.tinta, t.escuro ? 0.66 : 0.62);
    t.tinta3 = ajustes.tinta3 || cor(t.tinta, 0.32);
    t.linha = ajustes.linha || cor(t.tinta, t.escuro ? 0.14 : 0.10);
    t.trilho = ajustes.trilho || cor(t.tinta, t.escuro ? 0.18 : 0.12);
    t.suave = ajustes.suave || cor(t.tinta, t.escuro ? 0.12 : 0.07);
    t.sobreAcento = ajustes.sobreAcento || sobre(t.acento, t.escuro ? t.fundo : t.tinta);
    t.escuroSobre = t.escuro ? t.fundo : t.tinta; // tom escuro usado sobre cor clara
    t.sombra = ajustes.sombra || (t.escuro ? '#000000' : t.tinta);
    return t;
  }

  /* ---------- desenho base ---------- */
  const U = 2.5;
  const alfa = (ctx, a) => { ctx.globalAlpha *= lim(a); };
  function salvo(ctx, f) { ctx.save(); try { f(); } finally { ctx.restore(); } }
  function escalaDe(ctx) {
    const m = ctx.getTransform && ctx.getTransform();
    return m ? Math.hypot(m.a, m.b) : 1;
  }
  /** Caminho de retangulo com canto continuo (curva comeca antes do raio, sem quina de arco) */
  function caminho(ctx, x, y, w, h, r) {
    const m = Math.min(w, h) / 2;
    r = Math.max(0, Math.min(r, m));
    ctx.beginPath();
    if (r <= 0) { ctx.rect(x, y, w, h); return; }
    if (r > m * 0.82) { // pilula: arco normal
      ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); return;
    }
    const e = Math.min(r * 1.28, m), c = e * 0.30;
    ctx.moveTo(x + e, y);
    ctx.lineTo(x + w - e, y); ctx.bezierCurveTo(x + w - c, y, x + w, y + c, x + w, y + e);
    ctx.lineTo(x + w, y + h - e); ctx.bezierCurveTo(x + w, y + h - c, x + w - c, y + h, x + w - e, y + h);
    ctx.lineTo(x + e, y + h); ctx.bezierCurveTo(x + c, y + h, x, y + h - c, x, y + h - e);
    ctx.lineTo(x, y + e); ctx.bezierCurveTo(x, y + c, x + c, y, x + e, y);
    ctx.closePath();
  }
  function forma(ctx, x, y, w, h, r, c) { caminho(ctx, x, y, w, h, r); ctx.fillStyle = c; ctx.fill(); }
  /** Sombra em 2 camadas (contato + ambiente). shadowBlur ignora a escala do ctx, entao corrige aqui. */
  function sombra(ctx, x, y, w, h, r, u, T, nivel = 1) {
    if (nivel <= 0) return;
    const s = escalaDe(ctx) * u, f = T.escuro ? 2.2 : 1;
    for (const [oy, b, a] of [[1, 3, 0.07], [10, 30, 0.13]]) salvo(ctx, () => {
      ctx.shadowColor = cor(T.sombra, Math.min(0.6, a * f * nivel));
      ctx.shadowBlur = b * s; ctx.shadowOffsetY = oy * s;
      forma(ctx, x, y, w, h, r, T.cartao);
    });
  }
  function superficie(ctx, x, y, w, h, r, u, T, o = {}) {
    sombra(ctx, x, y, w, h, r, u, T, o.sombra === undefined ? 1 : o.sombra);
    forma(ctx, x, y, w, h, r, o.cor || T.cartao);
    caminho(ctx, x, y, w, h, r);
    ctx.lineWidth = 0.6 * u; ctx.strokeStyle = cor(T.tinta, T.escuro ? 0.10 : 0.06); ctx.stroke();
  }
  function fonte(ctx, T, tam, peso, aperto) {
    ctx.font = `${peso || T.peso} ${tam}px ${T.fonte}`;
    // titulo grande aperta, letra pequena respira
    const a = aperto === undefined ? (tam > 60 ? -0.022 : tam > 36 ? -0.012 : 0) : aperto;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${(a * tam).toFixed(2)}px`;
  }
  function mede(ctx, s, T, tam, peso) { let w; salvo(ctx, () => { fonte(ctx, T, tam, peso); w = ctx.measureText(s).width; }); return w; }
  /** Texto. meio:true centraliza pela altura da maiuscula (nao treme quando a letra muda). max corta com reticencias. */
  function texto(ctx, s, x, y, o, T) {
    s = String(s);
    salvo(ctx, () => {
      fonte(ctx, T, o.tam, o.peso, o.aperto);
      if (o.max && ctx.measureText(s).width > o.max) {
        while (s.length > 1 && ctx.measureText(s.trimEnd() + '…').width > o.max) s = s.slice(0, -1);
        s = s.trimEnd() + '…';
      }
      ctx.fillStyle = o.cor || T.tinta; ctx.textAlign = o.alinha || 'left'; ctx.textBaseline = 'alphabetic';
      if (o.fixo && 'fontVariantNumeric' in ctx) ctx.fontVariantNumeric = 'tabular-nums';
      ctx.fillText(s, x, y + (o.meio ? o.tam * 0.3635 : 0));
    });
  }
  function quebra(ctx, s, max, T, tam, peso) {
    const out = [];
    salvo(ctx, () => {
      fonte(ctx, T, tam, peso);
      for (const par of String(s).split('\n')) {
        let l = '';
        for (const p of par.split(' ')) {
          const n = l ? l + ' ' + p : p;
          if (l && ctx.measureText(n).width > max) { out.push(l); l = p; } else l = n;
        }
        out.push(l);
      }
    });
    return out;
  }
  /** Entrada pronta pra qualquer peca: desloca, escala de leve e resolve a opacidade cedo.
   *  k ja vem com a curva (use mola ou sai). Em k=1 nao altera nada. */
  function entra(ctx, o, desenha) {
    const k = o.k; if (k <= 0) return;
    salvo(ctx, () => {
      const s = mix(o.escala === undefined ? 1 : o.escala, 1, k);
      ctx.translate((o.cx || 0) + (o.dx || 0) * (1 - k), (o.cy || 0) + (o.dy || 0) * (1 - k));
      ctx.scale(s, s); ctx.translate(-(o.cx || 0), -(o.cy || 0));
      alfa(ctx, fase(k, 0, o.fimAlfa || 0.45)); desenha();
    });
  }

  /* ---------- icones de traco, grade 24, originais ---------- */
  const poli = (c, p, fecha) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (fecha) c.closePath(); };
  const caixa = (c, x, y, w, h, r) => { caminho(c, x, y, w, h, r); c.stroke(); };
  function estrelaCaminho(c, cx, cy, r) {
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.47 : r; c.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); }
    c.closePath();
  }
  const ICONES = {
    check: c => { poli(c, [[4.8, 12.6], [9.8, 17.4], [19.2, 7]]); c.stroke(); },
    seta: c => { poli(c, [[9.5, 5.5], [15.8, 12], [9.5, 18.5]]); c.stroke(); },
    fechar: c => { poli(c, [[6, 6], [18, 18]]); c.stroke(); poli(c, [[18, 6], [6, 18]]); c.stroke(); },
    mais: c => { poli(c, [[12, 5], [12, 19]]); c.stroke(); poli(c, [[5, 12], [19, 12]]); c.stroke(); },
    lupa: c => { c.beginPath(); c.arc(10.6, 10.6, 6.4, 0, TAU); c.stroke(); poli(c, [[15.4, 15.4], [20.2, 20.2]]); c.stroke(); },
    play: c => { poli(c, [[8, 5.6], [18.6, 12], [8, 18.4]], true); c.fill(); c.stroke(); },
    pausa: c => { forma(c, 6.4, 4.8, 4, 14.4, 1.2, c.strokeStyle); forma(c, 13.6, 4.8, 4, 14.4, 1.2, c.strokeStyle); },
    filme: c => { caixa(c, 3.5, 5.5, 17, 13, 3); poli(c, [[8, 5.5], [8, 18.5]]); c.stroke(); poli(c, [[16, 5.5], [16, 18.5]]); c.stroke(); poli(c, [[3.5, 12], [8, 12]]); c.stroke(); poli(c, [[16, 12], [20.5, 12]]); c.stroke(); },
    corte: c => { caixa(c, 3, 7, 7, 10, 2.2); caixa(c, 14, 7, 7, 10, 2.2); poli(c, [[12, 3.6], [12, 20.4]]); c.stroke(); },
    calendario: c => { caixa(c, 4, 5.4, 16, 15, 3.4); poli(c, [[4, 10.4], [20, 10.4]]); c.stroke(); poli(c, [[8.6, 3.2], [8.6, 7]]); c.stroke(); poli(c, [[15.4, 3.2], [15.4, 7]]); c.stroke(); },
    relogio: c => { c.beginPath(); c.arc(12, 12, 8.4, 0, TAU); c.stroke(); poli(c, [[12, 7.2], [12, 12], [15.4, 14]]); c.stroke(); },
    legenda: c => { caixa(c, 3.4, 5.4, 17.2, 13.2, 3.4); poli(c, [[7, 11], [12.6, 11]]); c.stroke(); poli(c, [[15.4, 11], [17, 11]]); c.stroke(); poli(c, [[7, 14.8], [9, 14.8]]); c.stroke(); poli(c, [[11.8, 14.8], [17, 14.8]]); c.stroke(); },
    som: c => { [[4.5, 10, 14], [8.2, 7, 17], [12, 4.4, 19.6], [15.8, 8, 16], [19.5, 10.4, 13.6]].forEach(q => { poli(c, [[q[0], q[1]], [q[0], q[2]]]); c.stroke(); }); },
    casa: c => { poli(c, [[4.4, 10.8], [12, 4.4], [19.6, 10.8], [19.6, 19.4], [4.4, 19.4]], true); c.stroke(); poli(c, [[12, 19.4], [12, 14.6]]); c.stroke(); },
    pasta: c => { poli(c, [[3.6, 18.6], [3.6, 6], [9.4, 6], [11.4, 8.4], [20.4, 8.4], [20.4, 18.6]], true); c.stroke(); },
    pessoa: c => { c.beginPath(); c.arc(12, 8.2, 3.9, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(4.8, 20); c.bezierCurveTo(5.4, 12.8, 18.6, 12.8, 19.2, 20); c.stroke(); },
    mensagem: c => { balaoCaminho(c, 3.4, 4.2, 17.2, 12.8, 4.4, 3.8); c.stroke(); },
    estrela: c => { estrelaCaminho(c, 12, 12.6, 8.6); c.fill(); c.stroke(); },
    enviar: c => { poli(c, [[12, 19], [12, 5.4]]); c.stroke(); poli(c, [[6, 11], [12, 5], [18, 11]]); c.stroke(); },
    telefone: c => foneCheio(c),
  };
  function icone(ctx, nome, cx, cy, tam, c, peso = 2) {
    if (typeof nome === 'function') { salvo(ctx, () => nome(ctx, cx, cy, tam, c)); return; }
    const f = ICONES[nome]; if (!f) throw new Error('icone desconhecido: ' + nome);
    salvo(ctx, () => {
      ctx.translate(cx - tam / 2, cy - tam / 2); ctx.scale(tam / 24, tam / 24);
      ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = peso; ctx.strokeStyle = ctx.fillStyle = c; f(ctx);
    });
  }
  function balaoCaminho(c, x, y, w, h, r, t) { // balao com ponta curta embaixo a esquerda
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.lineTo(x + r + t * 0.9, y + h); c.lineTo(x + r * 0.75, y + h + t); c.lineTo(x + r * 0.75, y + h - r * 0.08);
    c.arcTo(x, y + h - r * 0.1, x, y, r * 0.8); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function foneCheio(c) { // monofone: arco grosso com duas pontas, girado
    c.save(); c.translate(12, 12); c.rotate(-Math.PI * 0.75); c.translate(0, 1.2);
    c.lineCap = 'butt'; c.lineWidth = 3.7; c.beginPath(); c.moveTo(-7, 1); c.bezierCurveTo(-6.4, -4.6, 6.4, -4.6, 7, 1); c.stroke();
    forma(c, -9.5, -1.4, 5.6, 5.2, 1.7, c.strokeStyle); forma(c, 3.9, -1.4, 5.6, 5.2, 1.7, c.strokeStyle); c.restore();
  }
  /** Quadradinho de icone (lista, notificacao, widget) */
  function selo(ctx, x, y, s, nome, c, T) {
    forma(ctx, x, y, s, s, s * 0.26, c || T.acento);
    if (nome) icone(ctx, nome, x + s / 2, y + s / 2, s * 0.62, sobre(c || T.acento, T.escuroSobre), 2);
  }

  /* ---------- controles ---------- */
  function apertado(ctx, x, y, w, h, k, f) {
    salvo(ctx, () => { const s = 1 - 0.045 * lim(k, -0.4, 1.2); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-x - w / 2, -y - h / 2); f(); });
  }
  /** botao. k = pressao (0 solto, 1 apertado). estilo: cheio | suave | contorno | perigo.
   *  carregando: null ou 0..1 (volta do giro); textoCarregando troca o rotulo. Largura automatica se faltar w. */
  function botao(ctx, o, T) {
    const u = o.u || U, h = o.h || 50 * u, k = o.k || 0; let tam = o.tam || h * 0.34;
    const car = o.carregando !== undefined && o.carregando !== null;
    const s = car && o.textoCarregando ? o.textoCarregando : o.texto || '';
    const ic = car ? 'giro' : o.icone;
    if (o.w && s) { const q = mede(ctx, s, T, tam) + (ic ? tam * 1.75 : 0); tam *= Math.min(1, (o.w - h * 0.6) / q); } // rotulo longo encolhe
    const ti = tam * 1.25, vao = ic && s ? tam * 0.5 : 0, lt = s ? mede(ctx, s, T, tam) : 0;
    const w = o.w || (s ? lt + (ic ? ti + vao : 0) + h * 1.05 : h);
    const e = o.estilo || 'cheio', c = o.cor || T.acento;
    const f = { cheio: [c, o.cor ? sobre(c, T.escuroSobre) : T.sobreAcento], suave: [T.suave, T.tinta], contorno: ['rgba(0,0,0,0)', T.tinta], perigo: [T.suave, T.escuro ? '#FF7A6B' : '#C8321F'] }[e];
    apertado(ctx, o.x, o.y, w, h, k, () => {
      const r = o.r === undefined ? h / 2 : o.r;
      forma(ctx, o.x, o.y, w, h, r, f[0]);
      if (e === 'contorno') { ctx.lineWidth = 1.2 * u; ctx.strokeStyle = T.tinta3; ctx.stroke(); }
      if (k > 0) forma(ctx, o.x, o.y, w, h, r, cor(e === 'cheio' ? '#000000' : T.tinta, (e === 'cheio' ? 0.16 : 0.08) * lim(k)));
      let px = o.x + (w - lt - (ic ? ti + vao : 0)) / 2; const cy = o.y + h / 2;
      if (ic === 'giro') giro(ctx, { cx: px + ti / 2, cy, tam: ti, k: o.carregando, cor: f[1] }, T);
      else if (ic) icone(ctx, ic, px + ti / 2, cy, ti, f[1], 2.3);
      if (ic) px += ti + vao;
      texto(ctx, s, px, cy, { tam, cor: f[1], meio: true }, T);
    });
    return { x: o.x, y: o.y, w, h };
  }
  /** pilula. k = selecao (0 neutra, 1 na cor de acento) */
  function pilula(ctx, o, T) {
    const u = o.u || U, h = o.h || 34 * u, tam = o.tam || h * 0.42, k = o.k || 0, ti = tam * 1.2;
    const lt = mede(ctx, o.texto, T, tam), w = o.w || lt + (o.icone ? ti + tam * 0.4 : 0) + h * 0.92;
    const c = mistura(T.tinta, T.sobreAcento, k), cy = o.y + h / 2;
    forma(ctx, o.x, o.y, w, h, h / 2, T.suave);
    if (k > 0) forma(ctx, o.x, o.y, w, h, h / 2, cor(o.cor || T.acento, k));
    let px = o.x + (w - lt - (o.icone ? ti + tam * 0.4 : 0)) / 2;
    if (o.icone) { icone(ctx, o.icone, px + ti / 2, cy, ti, c, 2.2); px += ti + tam * 0.4; }
    texto(ctx, o.texto, px, cy, { tam, cor: c, meio: true }, T);
    return { x: o.x, y: o.y, w, h };
  }
  /** interruptor. k = 0 desligado, 1 ligado. Trilho 64x28, botao 39x24, folga 2 (medido no HIG). Estica no meio do caminho. */
  function interruptor(ctx, o, T) {
    const u = o.u || U, w = 64 * u, h = 28 * u, k = lim(o.k || 0, -0.06, 1.06), kk = lim(k);
    forma(ctx, o.x, o.y, w, h, h / 2, T.trilho); forma(ctx, o.x, o.y, w, h, h / 2, cor(o.cor || T.acento, kk));
    const est = 4 * Math.sin(Math.PI * kk) * u, bw = 39 * u + est, bx = o.x + 2 * u + (w - 4 * u - bw) * kk;
    salvo(ctx, () => { const s = escalaDe(ctx) * u; ctx.shadowColor = 'rgba(0,0,0,.20)'; ctx.shadowBlur = 4 * s; ctx.shadowOffsetY = 1 * s; forma(ctx, bx, o.y + 2 * u, bw, 24 * u, 12 * u, '#FFFFFF'); });
    return { x: o.x, y: o.y, w, h };
  }
  /** slider. k = valor. pega = 0..1 cresce o botao enquanto arrasta. y = centro do trilho. Devolve o ponto do botao pro cursor. */
  function slider(ctx, o, T) {
    const u = o.u || U, k = lim(o.k || 0), a = 6 * u, s = 1 + 0.12 * (o.pega || 0), bw = 34 * u * s, bh = 22 * u * s;
    const cx = o.x + bw / 2 + (o.w - bw) * k;
    forma(ctx, o.x, o.y - a / 2, o.w, a, a / 2, T.trilho); forma(ctx, o.x, o.y - a / 2, cx - o.x, a, a / 2, o.cor || T.acento);
    salvo(ctx, () => { const e = escalaDe(ctx) * u; ctx.shadowColor = 'rgba(0,0,0,.24)'; ctx.shadowBlur = 7 * e; ctx.shadowOffsetY = 1.6 * e; forma(ctx, cx - bw / 2, o.y - bh / 2, bw, bh, bh / 2, '#FFFFFF'); });
    if (o.rotulo) {
      texto(ctx, o.rotulo, o.x, o.y - 24 * u, { tam: 15 * u }, T);
      if (o.valor !== undefined) texto(ctx, o.valor, o.x + o.w, o.y - 24 * u, { tam: 15 * u, peso: 500, cor: T.tinta2, alinha: 'right', fixo: true }, T);
    }
    return { cx, cy: o.y };
  }
  /** segmentado. itens de 2 a 5; k = posicao fracionada (0 = primeiro, 1 = segundo, 1.5 = entre 2o e 3o) */
  function segmentado(ctx, o, T) {
    const u = o.u || U, h = o.h || 36 * u, n = o.itens.length, k = lim(o.k || 0, 0, n - 1), f = h / 16, s = (o.w - 2 * f) / n, fr = k % 1;
    forma(ctx, o.x, o.y, o.w, h, h / 2, T.suave);
    const est = Math.sin(Math.PI * fr) * 6 * u;
    salvo(ctx, () => { const e = escalaDe(ctx) * u; ctx.shadowColor = 'rgba(0,0,0,.14)'; ctx.shadowBlur = 5 * e; ctx.shadowOffsetY = e; forma(ctx, o.x + f + s * k - est / 2, o.y + f, s + est, h - 2 * f, h / 2 - f, T.escuro ? mistura(T.cartao, '#FFFFFF', 0.16) : '#FFFFFF'); });
    o.itens.forEach((t, i) => { const p = 1 - lim(Math.abs(k - i)); texto(ctx, t, o.x + f + s * (i + 0.5), o.y + h / 2, { tam: h * 0.39, peso: 600, cor: mistura(T.tinta2, T.tinta, p), alinha: 'center', meio: true, max: s - 8 * u }, T); });
    return { x: o.x, y: o.y, w: o.w, h };
  }
  /** progresso em barra. k = 0..1. rotulo e valor opcionais em cima */
  function progresso(ctx, o, T) {
    const u = o.u || U, h = o.h || 6 * u, k = lim(o.k || 0);
    if (o.rotulo) {
      texto(ctx, o.rotulo, o.x, o.y - 12 * u, { tam: 15 * u }, T);
      texto(ctx, o.valor === undefined ? Math.round(k * 100) + '%' : o.valor, o.x + o.w, o.y - 12 * u, { tam: 15 * u, peso: 500, cor: T.tinta2, alinha: 'right', fixo: true }, T);
    }
    forma(ctx, o.x, o.y, o.w, h, h / 2, T.trilho);
    if (k > 0) salvo(ctx, () => { caminho(ctx, o.x, o.y, o.w, h, h / 2); ctx.clip(); forma(ctx, o.x + Math.min(0, o.w * k - h), o.y, Math.max(h, o.w * k), h, h / 2, o.cor || T.acento); });
  }
  /** progressoCircular: um anel so (nunca tres concentricos). Trilho 32 pt, traco 5 (medido) */
  function progressoCircular(ctx, o, T) {
    const u = o.u || U, d = o.tam || 32 * u, tr = d * 0.156, r = (d - tr) / 2, k = lim(o.k || 0);
    salvo(ctx, () => { ctx.lineWidth = tr; ctx.lineCap = 'round'; ctx.strokeStyle = T.trilho; ctx.beginPath(); ctx.arc(o.cx, o.cy, r, 0, TAU); ctx.stroke();
      if (k > 0) { ctx.strokeStyle = o.cor || T.acento; ctx.beginPath(); ctx.arc(o.cx, o.cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); } });
  }
  /** giro de espera: 8 tracos; k = volta (1 volta por segundo fica bom) */
  function giro(ctx, o, T) {
    const n = 8, r = o.tam / 2, fr = ((o.k || 0) % 1 + 1) % 1;
    salvo(ctx, () => { ctx.translate(o.cx, o.cy); ctx.lineCap = 'round'; ctx.lineWidth = r * 0.2; ctx.strokeStyle = o.cor || T.tinta;
      const base = ctx.globalAlpha;
      for (let i = 0; i < n; i++) { const a = i / n * TAU - Math.PI / 2, d = ((fr - i / n) % 1 + 1) % 1; ctx.globalAlpha = base * mix(1, 0.18, d); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.48); ctx.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); ctx.stroke(); } });
  }
  /** estrelas: so inteiras (o HIG proibe parcial). k = 0..1 acende uma por vez */
  function estrelas(ctx, o, T) {
    const u = o.u || U, n = o.n || 5, tam = o.tam || 26 * u, vao = o.vao === undefined ? tam * 0.22 : o.vao, nota = Math.round(o.nota === undefined ? n : o.nota);
    for (let i = 0; i < n; i++) {
      const cx = o.x + tam / 2 + i * (tam + vao), cy = o.y + tam / 2, p = i < nota ? escalona(lim(o.k === undefined ? 1 : o.k), i, nota, 0.5) : 0;
      const des = (c, a, s) => salvo(ctx, () => { alfa(ctx, a); ctx.lineJoin = 'round'; ctx.lineWidth = tam * 0.12; ctx.fillStyle = ctx.strokeStyle = c; estrelaCaminho(ctx, cx, cy + tam * 0.03, tam * 0.43 * s); ctx.fill(); ctx.stroke(); });
      if (p < 1) des(mistura(T.cartao, T.tinta, 0.16), 1, 1);
      if (p > 0) des(o.cor || T.acento, fase(p, 0, 0.3), 0.6 + 0.4 * mola(p * 0.55, 0.32, 0.62));
    }
    return { w: n * tam + (n - 1) * vao, h: tam };
  }

  /* ---------- superficies ---------- */
  /** lista agrupada. linhas: {titulo, detalhe, icone, cor, fim}. fim: 'seta' | 'check' | numero (interruptor 0..1).
   *  Linha 52 pt, margem 16, canto 26 (medido). k = entrada das linhas em sequencia. realce = {i, k} */
  function lista(ctx, o, T) {
    const u = o.u || U, lh = o.linha || 52 * u, n = o.linhas.length, h = lh * n, k = o.k === undefined ? 1 : o.k, m = 16 * u;
    superficie(ctx, o.x, o.y, o.w, h, 26 * u, u, T, { sombra: o.sombra === undefined ? 0.5 : o.sombra });
    salvo(ctx, () => {
      caminho(ctx, o.x, o.y, o.w, h, 26 * u); ctx.clip();
      o.linhas.forEach((l, i) => {
        const p = sai(escalona(k, i, n, 0.65)), y = o.y + i * lh, cy = y + lh / 2;
        if (o.realce && o.realce.i === i) { ctx.fillStyle = cor(T.tinta, 0.06 * lim(o.realce.k)); ctx.fillRect(o.x, y, o.w, lh); }
        const tx = o.x + m + (l.icone ? 42 * u : 0);
        if (i) { ctx.fillStyle = T.linha; ctx.fillRect(tx, y - 0.4 * u, (o.x + o.w - m - tx) * p, 0.8 * u); }
        salvo(ctx, () => {
          alfa(ctx, fase(p, 0.1, 0.8)); ctx.translate(0, 22 * u * (1 - p));
          if (l.icone) selo(ctx, o.x + m, cy - 15 * u, 30 * u, l.icone, l.cor, T);
          let fx = o.x + o.w - m;
          if (l.fim === 'seta') { icone(ctx, 'seta', fx - 5 * u, cy, 17 * u, T.tinta3, 2.6); fx -= 19 * u; }
          else if (l.fim === 'check') { icone(ctx, 'check', fx - 10 * u, cy, 21 * u, T.acento, 2.8); fx -= 28 * u; }
          else if (typeof l.fim === 'number') { interruptor(ctx, { x: fx - 64 * u, y: cy - 14 * u, k: l.fim, u }, T); fx -= 72 * u; }
          let dw = 0; if (l.detalhe) { dw = mede(ctx, l.detalhe, T, 16 * u, 450); texto(ctx, l.detalhe, fx, cy, { tam: 16 * u, peso: 450, cor: T.tinta2, alinha: 'right', meio: true }, T); }
          texto(ctx, l.titulo, tx, cy, { tam: 17 * u, peso: 500, meio: true, max: fx - dw - tx - 8 * u }, T);
        });
      });
    });
    return { h, centro: i => o.y + lh * (i + 0.5) };
  }
  /** notificacao. k = entrada vinda de cima (0 fora, 1 pousada; aceita mola). Altura sai do texto (ate 2 linhas). */
  function notificacao(ctx, o, T) {
    const u = o.u || U, w = o.w || 380 * u, m = 14 * u, si = 40 * u, k = o.k === undefined ? 1 : o.k;
    const tx = o.x + m * 2 + si - 2 * u, ls = quebra(ctx, o.texto || '', o.x + w - m - tx, T, 15.5 * u, 450).slice(0, 2);
    const h = Math.max(68, 45 + ls.length * 20) * u - (ls.length ? 5 * u : 0);
    entra(ctx, { k, dy: o.dy === undefined ? -(h + 30 * u) : o.dy, escala: 0.94, cx: o.x + w / 2, cy: o.y, fimAlfa: 0.3 }, () => {
      superficie(ctx, o.x, o.y, w, h, 24 * u, u, T);
      selo(ctx, o.x + m, o.y + (h - si) / 2, si, o.icone, o.cor, T);
      const th = 21 * u + ls.length * 20 * u, y0 = o.y + (h - th) / 2 + 15.5 * u, hw = o.hora ? mede(ctx, o.hora, T, 13 * u, 450) + 10 * u : 0;
      texto(ctx, o.titulo, tx, y0, { tam: 16 * u, max: o.x + w - m - hw - tx }, T);
      if (o.hora) texto(ctx, o.hora, o.x + w - m - 2 * u, y0, { tam: 13 * u, peso: 450, cor: T.tinta2, alinha: 'right' }, T);
      ls.forEach((l, i) => texto(ctx, l, tx, y0 + (20.5 + i * 20) * u, { tam: 15.5 * u, peso: 450, cor: cor(T.tinta, 0.78) }, T));
    });
    return { w, h };
  }
  /** widget. tipo: 'numero' {rotulo, valor, nota} | 'barras' {rotulo, valor, barras:[0..1], destaque} | 'agenda' {rotulo, valor, itens:[{titulo,hora}]}.
   *  Tamanho padrao 158x158 pt, margem 16 (HIG). k = conteudo crescendo. */
  function widget(ctx, o, T) {
    const u = o.u || U, w = o.w || 158 * u, h = o.h || 158 * u, m = 16 * u, k = o.k === undefined ? 1 : lim(o.k), x = o.x + m;
    superficie(ctx, o.x, o.y, w, h, 24 * u, u, T, { sombra: o.sombra === undefined ? 0.7 : o.sombra });
    texto(ctx, o.rotulo, x, o.y + m + 10 * u, { tam: 13 * u, cor: T.acento, max: w - 2 * m }, T);
    const tv = o.tamValor || (o.tipo === 'numero' ? 50 : 32) * u;
    texto(ctx, o.valor, x, o.y + m + 17 * u + tv * 0.86, { tam: tv, peso: 600, aperto: -0.035, max: w - 2 * m }, T);
    if (o.tipo === 'numero' && o.nota) quebra(ctx, o.nota, w - 2 * m, T, 14 * u, 450).slice(0, 2).reverse().forEach((l, i) => texto(ctx, l, x, o.y + h - m - 2 * u - i * 18 * u, { tam: 14 * u, peso: 450, cor: T.tinta2 }, T));
    if (o.tipo === 'barras') {
      const n = o.barras.length, y0 = o.y + h - m, hm = h - m * 2 - 60 * u, v = 5 * u, bw = (w - 2 * m - v * (n - 1)) / n;
      o.barras.forEach((b, i) => { const p = escalona(k, i, n, 0.7), a = hm * b * sai(p); if (p > 0) forma(ctx, x + i * (bw + v), y0 - a, bw, a, Math.min(bw * 0.32, 5 * u), i === (o.destaque === undefined ? n - 1 : o.destaque) ? T.acento : T.trilho); });
    }
    if (o.tipo === 'agenda') (o.itens || []).forEach((it, i) => {
      const p = sai(escalona(k, i, o.itens.length, 0.5)), y = o.y + m + 58 * u + i * 38 * u;
      salvo(ctx, () => { alfa(ctx, p); ctx.translate(0, 14 * u * (1 - p)); forma(ctx, x, y, w - 2 * m, 34 * u, 6 * u, cor(T.acento, 0.13)); forma(ctx, x + 4 * u, y + 4 * u, 3 * u, 26 * u, 1.5 * u, T.acento);
        texto(ctx, it.titulo, x + 12 * u, y + 14.5 * u, { tam: 12.5 * u, max: w - 2 * m - 16 * u }, T); texto(ctx, it.hora, x + 12 * u, y + 28 * u, { tam: 11 * u, peso: 500, cor: T.tinta2 }, T); });
    });
    return { w, h };
  }
  /** janela com barra. k = abertura (escala .94 -> 1). conteudo(ctx, x, y, w, h) ja recortado. ativa=0 apaga os controles. */
  function janela(ctx, o, T) {
    const u = o.u || U, b = 44 * u, k = o.k === undefined ? 1 : o.k, r = 20 * u;
    entra(ctx, { k, escala: 0.94, dy: 26 * u, cx: o.x + o.w / 2, cy: o.y + o.h / 2, fimAlfa: 0.4 }, () => {
      superficie(ctx, o.x, o.y, o.w, o.h, r, u, T, { sombra: 1.3 });
      salvo(ctx, () => {
        caminho(ctx, o.x, o.y, o.w, o.h, r); ctx.clip();
        ctx.fillStyle = cor(T.tinta, T.escuro ? 0.06 : 0.035); ctx.fillRect(o.x, o.y, o.w, b);
        ctx.fillStyle = T.linha; ctx.fillRect(o.x, o.y + b - 0.7 * u, o.w, 0.7 * u);
        if (o.controles !== false) for (let i = 0; i < 3; i++) forma(ctx, o.x + (16 + i * 19) * u, o.y + b / 2 - 5.5 * u, 11 * u, 11 * u, 3.4 * u, i === 0 && o.ativa !== 0 ? T.acento : T.trilho); // quadradinhos: desenho proprio
        texto(ctx, o.titulo || '', o.x + o.w / 2, o.y + b / 2, { tam: 14 * u, alinha: 'center', meio: true, max: o.w - 170 * u }, T);
        if (o.conteudo) { ctx.beginPath(); ctx.rect(o.x, o.y + b, o.w, o.h - b); ctx.clip(); o.conteudo(ctx, o.x, o.y + b, o.w, o.h - b); }
      });
    });
    return { x: o.x, y: o.y + b, w: o.w, h: o.h - b };
  }
  const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function capaPadrao(ctx, x, y, w, h, T) {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, mistura(T.acento, '#FFFFFF', 0.28)); g.addColorStop(0.55, T.acento); g.addColorStop(1, mistura(T.acento, '#000000', 0.55));
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  }
  /** player. k = progresso do video. dur em s. tocando: 0 mostra play, 1 pausa (cruza no meio).
   *  controles: 0..1 opacidade dos controles. capa(ctx,x,y,w,h) desenha o quadro do video. */
  function player(ctx, o, T) {
    const u = o.u || U, k = lim(o.k || 0), t = lim(o.tocando || 0), c = o.controles === undefined ? 1 : o.controles, r = o.r === undefined ? 22 * u : o.r, dur = o.dur || 30;
    if (r) sombra(ctx, o.x, o.y, o.w, o.h, r, u, T, 1);
    const cx = o.x + o.w / 2, cy = o.y + o.h / 2, ty = o.y + o.h - 24 * u, m = 18 * u, bx = o.x + m, bw = o.w - 2 * m;
    salvo(ctx, () => {
      caminho(ctx, o.x, o.y, o.w, o.h, r); ctx.clip(); (o.capa || capaPadrao)(ctx, o.x, o.y, o.w, o.h, T);
      alfa(ctx, c); const hg = 90 * u, g = ctx.createLinearGradient(0, o.y + o.h - hg, 0, o.y + o.h);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.fillStyle = g; ctx.fillRect(o.x, o.y + o.h - hg, o.w, hg);
      const bt = o.tamBotao || 60 * u; forma(ctx, cx - bt / 2, cy - bt / 2, bt, bt, bt / 2, 'rgba(20,14,8,.42)');
      const pi = (nome, a, s) => a > 0 && salvo(ctx, () => { alfa(ctx, a); icone(ctx, nome, cx + (nome === 'play' ? bt * 0.02 : 0), cy, bt * 0.5 * s, '#FFFFFF', 1.6); });
      pi('play', 1 - fase(t, 0.2, 0.6), 1 - 0.4 * t); pi('pausa', fase(t, 0.4, 0.8), 0.6 + 0.4 * t);
      forma(ctx, bx, ty, bw, 5 * u, 2.5 * u, 'rgba(255,255,255,.34)'); if (k > 0) forma(ctx, bx, ty, Math.max(5 * u, bw * k), 5 * u, 2.5 * u, '#FFFFFF');
      texto(ctx, mmss(dur * k), bx, ty - 10 * u, { tam: 12.5 * u, peso: 600, cor: '#FFFFFF', fixo: true }, T);
      texto(ctx, '-' + mmss(dur - Math.floor(dur * k + 1e-6)), bx + bw, ty - 10 * u, { tam: 12.5 * u, peso: 600, cor: 'rgba(255,255,255,.86)', alinha: 'right', fixo: true }, T);
    });
    return { px: bx + bw * k, py: ty + 2.5 * u, cx, cy };
  }
  /** linhaDoTempo de edicao. faixas: [{tipo:'video'|'som'|'legenda', clipes:[[ini, fim, rotulo?], ...]}], tempos 0..1.
   *  k = agulha; monta = 0..1 clipes entrando em sequencia (padrao 1). */
  function linhaDoTempo(ctx, o, T) {
    const u = o.u || U, m = 14 * u, k = lim(o.k || 0), mo = o.monta === undefined ? 1 : o.monta, alt = { video: 52, som: 34, legenda: 26 }, v = 7 * u, rg = 24 * u;
    const h = rg + o.faixas.reduce((s, f) => s + alt[f.tipo] * u + v, 0) + m * 0.8, w = o.w, iw = w - 2 * m, ix = o.x + m;
    superficie(ctx, o.x, o.y, w, h, 20 * u, u, T, { sombra: 0.7 });
    for (let i = 0; i <= 24; i++) { ctx.fillStyle = i % 6 ? T.linha : T.tinta3; ctx.fillRect(ix + iw * i / 24 - 0.5 * u, o.y + 10 * u, 1 * u, (i % 6 ? 4 : 8) * u); }
    let y = o.y + rg; const tot = o.faixas.reduce((s, f) => s + f.clipes.length, 0); let n = 0;
    for (const f of o.faixas) {
      const a = alt[f.tipo] * u;
      for (const [i0, i1, rot] of f.clipes) {
        const p = sai(escalona(mo, n++, tot, 0.75)); if (p <= 0) continue;
        const cx = ix + iw * i0 + u, cw = iw * (i1 - i0) - 2 * u, r = Math.min(8 * u, a * 0.25);
        salvo(ctx, () => {
          alfa(ctx, fase(p, 0, 0.6)); ctx.translate(0, 18 * u * (1 - p)); caminho(ctx, cx, y, cw, a, r); ctx.clip();
          ctx.fillStyle = f.tipo === 'video' ? T.acento : f.tipo === 'som' ? cor(T.acento, 0.18) : T.suave; ctx.fillRect(cx, y, cw, a);
          if (f.tipo === 'video') { const q = a * 0.72; for (let j = 0, xx = cx; xx < cx + cw; xx += q, j++) { ctx.fillStyle = j % 2 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.08)'; ctx.fillRect(xx, y, q, a); } }
          if (f.tipo === 'som') { ctx.fillStyle = T.acento; const p2 = 3.4 * u; for (let xx = cx + p2, j = Math.round((cx - ix) / p2); xx < cx + cw - p2 * 0.6; xx += p2, j++) { const q = 0.22 + 0.62 * Math.abs(Math.sin(j * 0.9) * Math.cos(j * 0.31 + 1)); forma(ctx, xx, y + a / 2 - a * q / 2, 1.7 * u, a * q, 0.85 * u, T.acento); } }
          if (rot) texto(ctx, rot, cx + 9 * u, y + a / 2, { tam: (f.tipo === 'legenda' ? 12.5 : 13.5) * u, cor: f.tipo === 'video' ? T.sobreAcento : T.tinta, meio: true, max: cw - 14 * u }, T);
        });
      }
      y += a + v;
    }
    const ax = ix + iw * k; forma(ctx, ax - 1.1 * u, o.y + 8 * u, 2.2 * u, h - 16 * u, 1.1 * u, T.tinta); forma(ctx, ax - 5.5 * u, o.y + 5 * u, 11 * u, 13 * u, 4 * u, T.tinta);
    return { h, ax, ay: o.y + 11 * u };
  }
  const MESES = 'Janeiro Fevereiro Março Abril Maio Junho Julho Agosto Setembro Outubro Novembro Dezembro'.split(' ');
  function diaSemana(a, m, d) { const t = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4]; if (m < 3) a--; return (a + Math.floor(a / 4) - Math.floor(a / 100) + Math.floor(a / 400) + t[m - 1] + d) % 7; }
  /** calendario. ano, mes (1-12), marcados:[dias] acendem em sequencia com k; hoje = dia com contorno */
  function calendario(ctx, o, T) {
    const u = o.u || U, w = o.w || 320 * u, m = 18 * u, c = (w - 2 * m) / 7, k = o.k === undefined ? 1 : o.k, ini = diaSemana(o.ano, o.mes, 1);
    const tot = o.mes === 2 ? ((o.ano % 4 === 0 && o.ano % 100 !== 0) || o.ano % 400 === 0 ? 29 : 28) : [4, 6, 9, 11].includes(o.mes) ? 30 : 31;
    const lin = Math.ceil((ini + tot) / 7), lh = Math.min(c, 42 * u), y0 = o.y + 82 * u, h = 82 * u + lin * lh + 14 * u, marc = o.marcados || [];
    superficie(ctx, o.x, o.y, w, h, 26 * u, u, T, { sombra: 0.7 });
    texto(ctx, MESES[o.mes - 1], o.x + m + 5 * u, o.y + 37 * u, { tam: 21 * u }, T);
    texto(ctx, o.ano, o.x + w - m - 5 * u, o.y + 37 * u, { tam: 17 * u, peso: 450, cor: T.tinta2, alinha: 'right' }, T);
    'DSTQQSS'.split('').forEach((d, i) => texto(ctx, d, o.x + m + c * (i + 0.5), o.y + 68 * u, { tam: 12 * u, cor: T.tinta2, alinha: 'center' }, T));
    const pos = d => { const i = ini + d - 1; return [o.x + m + c * (i % 7 + 0.5), y0 + lh * (Math.floor(i / 7) + 0.5)]; };
    for (let d = 1; d <= tot; d++) {
      const [px, py] = pos(d), i = marc.indexOf(d), p = i < 0 ? 0 : escalona(k, i, marc.length, 0.5), q = lh * 0.86;
      if (d === o.hoje) { caminho(ctx, px - q / 2, py - q / 2, q, q, q * 0.36); ctx.lineWidth = 1.4 * u; ctx.strokeStyle = T.acento; ctx.stroke(); }
      if (p > 0) { const s = q * (0.6 + 0.4 * mola(p * 0.55, 0.35, 0.7)); salvo(ctx, () => { alfa(ctx, fase(p, 0, 0.35)); forma(ctx, px - s / 2, py - s / 2, s, s, s * 0.36, T.acento); }); }
      texto(ctx, d, px, py, { tam: 16 * u, peso: i >= 0 || d === o.hoje ? 600 : 450, cor: mistura(T.tinta, T.sobreAcento, fase(p, 0.1, 0.5)), alinha: 'center', meio: true }, T);
    }
    return { w, h, pos };
  }
  const milhar = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  /** cartaoPreco. plano, preco (numero), periodo, itens[], botao, selo. k = conta o preco e acende os itens. pressao = clique no botao */
  function cartaoPreco(ctx, o, T) {
    const u = o.u || U, w = o.w || 320 * u, m = 24 * u, k = o.k === undefined ? 1 : lim(o.k), its = o.itens || [], x = o.x + m, h = (136 + its.length * 34 + (o.botao ? 74 : 8)) * u;
    superficie(ctx, o.x, o.y, w, h, 30 * u, u, T);
    texto(ctx, o.plano, x, o.y + 42 * u, { tam: 18 * u }, T);
    if (o.selo) { const lw = mede(ctx, o.selo, T, 12.5 * u) + 20 * u; forma(ctx, o.x + w - m - lw, o.y + 24 * u, lw, 26 * u, 13 * u, cor(T.acento, 0.15)); texto(ctx, o.selo, o.x + w - m - lw / 2, o.y + 37 * u, { tam: 12.5 * u, cor: T.escuro ? T.acento : mistura(T.acento, T.tinta, 0.25), alinha: 'center', meio: true }, T); }
    const v = milhar(o.preco * sai(fase(k, 0, 0.6))), by = o.y + 104 * u;
    texto(ctx, o.moeda || 'R$', x, by, { tam: 20 * u, peso: 500, cor: T.tinta2 }, T); const mx = x + mede(ctx, o.moeda || 'R$', T, 20 * u, 500) + 7 * u;
    texto(ctx, v, mx, by, { tam: 54 * u, aperto: -0.04 }, T);
    let lv; salvo(ctx, () => { fonte(ctx, T, 54 * u, 600, -0.04); lv = ctx.measureText(milhar(o.preco)).width; });
    if (o.periodo) texto(ctx, o.periodo, mx + lv + 8 * u, by, { tam: 16 * u, peso: 450, cor: T.tinta2 }, T);
    its.forEach((t, i) => { const p = sai(escalona(fase(k, 0.25, 1), i, its.length, 0.6)), y = o.y + (146 + i * 34) * u; salvo(ctx, () => { alfa(ctx, p); ctx.translate(0, 16 * u * (1 - p)); icone(ctx, 'check', x + 9 * u, y, 19 * u, T.acento, 2.8); texto(ctx, t, x + 28 * u, y, { tam: 16 * u, peso: 500, meio: true, max: w - 2 * m - 28 * u }, T); }); });
    let b = null; if (o.botao) b = botao(ctx, { x, y: o.y + h - 70 * u, w: w - 2 * m, h: 48 * u, texto: o.botao, k: o.pressao || 0, u }, T);
    return { w, h, botao: b };
  }
  /** folha que sobe dentro de uma area (x,y,w,h). k = 0 escondida, 1 pousada (aceita mola). alt = altura; padrao 52% da area (medido).
   *  Escurece o fundo ate 20% (medido). conteudo(ctx, x, y, w, h). */
  function folha(ctx, o, T) {
    const u = o.u || U, k = o.k === undefined ? 1 : o.k, m = o.margem === undefined ? 6 * u : o.margem, a = o.alt || o.h * 0.52, r = o.r || 30 * u;
    const x = o.x + m, w = o.w - 2 * m, y = o.y + o.h - (a + m) * k;
    salvo(ctx, () => {
      ctx.beginPath(); ctx.rect(o.x, o.y, o.w, o.h); ctx.clip();
      ctx.fillStyle = `rgba(0,0,0,${(T.escuro ? 0.45 : 0.2) * lim(k)})`; ctx.fillRect(o.x, o.y, o.w, o.h); if (k <= 0) return;
      superficie(ctx, x, y, w, a, r, u, T, { sombra: 0.8 }); forma(ctx, x + w / 2 - 19 * u, y + 6 * u, 38 * u, 5 * u, 2.5 * u, T.tinta3);
      let ty = y + 20 * u; if (o.titulo) { texto(ctx, o.titulo, x + w / 2, y + 40 * u, { tam: 18 * u, alinha: 'center' }, T); ty = y + 58 * u; }
      if (o.conteudo) { caminho(ctx, x, y, w, a, r); ctx.clip(); o.conteudo(ctx, x, ty, w, y + a - ty); }
    });
    return { x, y, w, h: a };
  }
  /** busca com digitacao. k = 0..1 escreve o texto letra a letra. piscar = segundos (cursor pisca so com a digitacao parada).
   *  foco 0..1 mostra o cursor. Proporcao 5.6:1 (medido). */
  function busca(ctx, o, T) {
    const u = o.u || U, h = o.h || 52 * u, k = lim(o.k || 0), tam = h * 0.36, ls = Array.from(o.texto || ''), n = Math.round(ls.length * k), s = ls.slice(0, n).join('');
    superficie(ctx, o.x, o.y, o.w, h, h / 2, u, T, { sombra: o.sombra === undefined ? 0.7 : o.sombra });
    const cy = o.y + h / 2, tx = o.x + h * 0.98; icone(ctx, 'lupa', o.x + h * 0.55, cy, tam * 1.3, T.tinta2, 2.3);
    const max = o.x + o.w - h * 0.45 - tx - (n ? h * 0.35 : 0), lt = mede(ctx, s, T, tam, 500), dx = Math.max(0, lt - max);
    salvo(ctx, () => {
      ctx.beginPath(); ctx.rect(tx - 2 * u, o.y, max + 5 * u, h); ctx.clip();
      if (!n) texto(ctx, o.dica || 'Buscar', tx + (o.foco ? 3 * u : 0), cy, { tam, peso: 450, cor: T.tinta3, meio: true }, T); else texto(ctx, s, tx - dx, cy, { tam, peso: 500, meio: true }, T);
      const parado = k <= 0 || k >= 1, vis = !parado || o.piscar === undefined || (o.piscar % 1.06) < 0.6;
      if ((o.foco === undefined ? 1 : o.foco) > 0 && vis) forma(ctx, tx + lt - dx + (n ? 1.5 * u : 0), cy - tam * 0.62, 2 * u, tam * 1.24, u, T.acento);
    });
    if (n) { const q = h * 0.36, bx = o.x + o.w - h * 0.64; forma(ctx, bx, cy - q / 2, q, q, q / 2, T.trilho); icone(ctx, 'fechar', bx + q / 2, cy, q * 0.62, T.tinta2, 3); }
    return { h, letras: n };
  }
  /** cursorSeta. (x,y) = ponta. k = clique (0 solto, 1 apertado). Seta original, sem haste. */
  function cursorSeta(ctx, o, T) {
    const tam = o.tam || 44 * (o.u || U) * 0.8, s = tam / 24 * (1 - 0.13 * (o.k || 0));
    salvo(ctx, () => {
      ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.lineJoin = 'round'; const e = escalaDe(ctx);
      ctx.beginPath(); ctx.moveTo(0.6, 0.6); ctx.lineTo(6.9, 20.2); ctx.quadraticCurveTo(7.6, 21.8, 8.5, 20.3); ctx.lineTo(11.9, 13.4); ctx.quadraticCurveTo(12.4, 12.4, 13.4, 11.9); ctx.lineTo(20.3, 8.5); ctx.quadraticCurveTo(21.8, 7.6, 20.2, 6.9); ctx.closePath();
      ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = 5 * e; ctx.shadowOffsetY = 2 * e; ctx.lineWidth = 3.6; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); ctx.shadowColor = 'rgba(0,0,0,0)';
      ctx.fillStyle = o.cor || (T.escuro ? '#120A04' : T.tinta); ctx.fill();
    });
  }
  /** cursorMao de apontar. (x,y) = ponta do indicador. k = clique (o indicador encolhe) */
  function cursorMao(ctx, o, T) {
    const tam = o.tam || 44 * (o.u || U) * 0.9, kk = o.k || 0, s = tam / 24 * (1 - 0.08 * kk), t = o.cor || (T.escuro ? '#120A04' : T.tinta);
    salvo(ctx, () => {
      ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.translate(-9.6, -1.2); ctx.lineCap = ctx.lineJoin = 'round'; const e = escalaDe(ctx), d = 1.6 * kk;
      const dedos = [[9.6, 3 + d, 9.6, 15, 3.6], [13.2, 9.8, 13.2, 15, 3.6], [16.7, 10.5, 16.7, 15, 3.5], [20, 11.8, 20, 16, 3.3], [4.6, 13.6, 9.2, 18.6, 3.5]];
      const tudo = (extra, c) => {
        ctx.strokeStyle = ctx.fillStyle = c;
        for (const [a, b, g, h, l] of dedos) { ctx.lineWidth = l + extra; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(g, h); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(7.9, 14); ctx.lineTo(21.5, 14); ctx.bezierCurveTo(21.8, 19, 20.4, 23.4, 15.4, 23.4); ctx.bezierCurveTo(11.2, 23.4, 9.8, 21, 7.6, 18.2); ctx.closePath(); ctx.fill(); ctx.lineWidth = extra || 0.01; ctx.stroke();
      };
      salvo(ctx, () => { ctx.shadowColor = 'rgba(0,0,0,.22)'; ctx.shadowBlur = 5 * e; ctx.shadowOffsetY = 2 * e; tudo(3, t); }); tudo(3, t); tudo(0, '#FFFFFF');
      ctx.strokeStyle = t; ctx.lineWidth = 1.05; for (const q of [11.4, 14.95, 18.35]) { ctx.beginPath(); ctx.moveTo(q, 11.8 + (q - 11.4) * 0.12); ctx.lineTo(q, 15.4); ctx.stroke(); }
    });
  }
  /** balaoChat. lado: 'eu' (direita, acento) | 'outro'. x = borda do lado dele. k = entrada (aceita mola). escreve 0..1 revela o texto */
  function balaoChat(ctx, o, T) {
    const u = o.u || U, eu = o.lado === 'eu', tam = o.tam || 17 * u, max = o.max || 260 * u, ls = quebra(ctx, o.texto, max - 32 * u, T, tam, 450), lh = tam * 1.3, k = o.k === undefined ? 1 : o.k;
    const w = Math.max(44 * u, ...ls.map(l => mede(ctx, l, T, tam, 450) + 32 * u)), h = ls.length * lh + 19 * u, x = eu ? o.x - w : o.x, f = eu ? (o.cor || T.acento) : (o.cor || T.cartao), r = Math.min(20 * u, h / 2);
    entra(ctx, { k, escala: 0.82, dy: 16 * u, cx: eu ? x + w : x, cy: o.y + h, fimAlfa: 0.4 }, () => {
      if (!eu) sombra(ctx, x, o.y, w, h, r, u, T, 0.45);
      const q = 7 * u, y = o.y, e = eu ? [r, r, q, r] : [r, r, r, q]; // canto curto no lado de quem fala
      ctx.beginPath(); ctx.moveTo(x + e[0], y); ctx.arcTo(x + w, y, x + w, y + h, e[1]); ctx.arcTo(x + w, y + h, x, y + h, e[2]); ctx.arcTo(x, y + h, x, y, e[3]); ctx.arcTo(x, y, x + w, y, e[0]); ctx.closePath(); ctx.fillStyle = f; ctx.fill();
      let falta = o.escreve === undefined ? Infinity : Math.round(ls.join('').length * lim(o.escreve));
      ls.forEach((l, i) => { const s = l.slice(0, Math.max(0, falta)); falta -= l.length; if (s) texto(ctx, s, x + 16 * u, y + 9.5 * u + lh * (i + 0.5), { tam, peso: 450, cor: eu ? (o.cor ? sobre(f, T.escuroSobre) : T.sobreAcento) : T.tinta, meio: true }, T); });
    });
    return { x, y: o.y, w, h };
  }
  /** celular generico: moldura fina, sem recorte nem marca. w define tudo (proporcao 2.12). conteudo(ctx, x, y, w, h, u) recortado; u ja e a escala da tela. */
  function celular(ctx, o, T) {
    const w = o.w, h = o.h || w * 2.12, b = w * 0.032, r = w * 0.14, mold = o.moldura || (T.escuro ? '#0B0603' : mistura(T.tinta, '#000000', 0.35)), u = (w - 2 * b) / 390;
    sombra(ctx, o.x, o.y, w, h, r, w / 390, T, o.sombra === undefined ? 1.7 : o.sombra);
    forma(ctx, o.x - w * 0.006, o.y + h * 0.21, w * 0.02, h * 0.085, w * 0.005, mold); forma(ctx, o.x + w - w * 0.014, o.y + h * 0.25, w * 0.02, h * 0.12, w * 0.005, mold);
    forma(ctx, o.x, o.y, w, h, r, mold); caminho(ctx, o.x + w * 0.004, o.y + w * 0.004, w * 0.992, h - w * 0.008, r * 0.98); ctx.lineWidth = w * 0.006; ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.stroke();
    const tx = o.x + b, ty = o.y + b, tw = w - 2 * b, th = h - 2 * b, tr = r - b * 0.9;
    salvo(ctx, () => {
      caminho(ctx, tx, ty, tw, th, tr); ctx.clip(); ctx.fillStyle = o.tela || T.fundo; ctx.fillRect(tx, ty, tw, th);
      if (o.conteudo) salvo(ctx, () => o.conteudo(ctx, tx, ty, tw, th, u));
      if (o.barra !== false) { const c = o.corBarra || T.tinta, y = ty + 27 * u;
        texto(ctx, o.hora || '10:24', tx + 30 * u, y, { tam: 16 * u, cor: c, meio: true }, T);
        const bx = tx + tw - 56 * u; caminho(ctx, bx, y - 6 * u, 25 * u, 12 * u, 4 * u); ctx.lineWidth = 1.2 * u; ctx.strokeStyle = cor(c, 0.45); ctx.stroke(); forma(ctx, bx + 2 * u, y - 4 * u, 17 * u, 8 * u, 2.2 * u, c); }
    });
    return { x: tx, y: ty, w: tw, h: th, u, r: tr };
  }
  /** avatares empilhados. itens: iniciais ('AB'), {iniciais, cor} ou {foto(ctx,x,y,tam)}. k = entram um por um. mais = texto final ('+40') */
  function avatares(ctx, o, T) {
    const u = o.u || U, d = o.tam || 48 * u, passo = d * 0.82, k = o.k === undefined ? 1 : o.k, its = o.itens.slice(); if (o.mais) its.push({ iniciais: o.mais, neutro: 1 });
    const pal = [T.acento, mistura(T.acento, T.tinta, 0.55), mistura(T.acento, '#FFFFFF', 0.35), mistura(T.acento, T.tinta, 0.25)], borda = o.borda || T.fundo;
    its.forEach((it, i) => {
      if (typeof it === 'string') it = { iniciais: it };
      const p = escalona(k, i, its.length, 0.6); if (p <= 0) return; const q = sai(p), cx = o.x + d / 2 + i * passo * q, cy = o.y + d / 2, s = 0.7 + 0.3 * q;
      salvo(ctx, () => { alfa(ctx, fase(p, 0, 0.35)); ctx.translate(cx, cy); ctx.scale(s, s); forma(ctx, -d / 2 - 2.6 * u, -d / 2 - 2.6 * u, d + 5.2 * u, d + 5.2 * u, d, borda);
        const c = it.neutro ? mistura(T.cartao, T.tinta, 0.12) : it.cor || pal[i % pal.length]; forma(ctx, -d / 2, -d / 2, d, d, d / 2, c);
        if (it.foto) { caminho(ctx, -d / 2, -d / 2, d, d, d / 2); ctx.clip(); it.foto(ctx, -d / 2, -d / 2, d); } else texto(ctx, it.iniciais, 0, 0, { tam: d * 0.31, cor: it.neutro ? T.tinta : sobre(c, T.escuroSobre), alinha: 'center', meio: true }, T); });
    });
    return { w: d + passo * (its.length - 1), h: d };
  }
  /** botaoMensagem: balao quadradinho com telefone, desenho proprio (nao e o icone do WhatsApp). k = pressao. so_icone:true vira botao redondo */
  function botaoMensagem(ctx, o, T) {
    const u = o.u || U, h = o.h || 54 * u, c = o.cor || '#1B8A4B', ti = h * 0.56, tam = h * 0.33, s = o.so_icone ? '' : o.texto || 'Chamar no WhatsApp', lt = s ? mede(ctx, s, T, tam) : 0;
    const w = o.so_icone ? h : o.w || lt + ti + h * 1.15, vao = s ? h * 0.2 : 0;
    apertado(ctx, o.x, o.y, w, h, o.k || 0, () => {
      forma(ctx, o.x, o.y, w, h, h / 2, c); if (o.k > 0) forma(ctx, o.x, o.y, w, h, h / 2, `rgba(0,0,0,${0.16 * lim(o.k)})`);
      const px = o.x + (w - lt - ti - vao) / 2, cy = o.y + h / 2;
      salvo(ctx, () => { ctx.translate(px, cy - ti / 2); ctx.scale(ti / 24, ti / 24); ctx.lineJoin = 'round'; ctx.lineWidth = 0.8; ctx.fillStyle = ctx.strokeStyle = '#FFFFFF'; balaoCaminho(ctx, 1.4, 1.4, 21.2, 17.8, 6.4, 3.8); ctx.fill(); ctx.stroke();
        ctx.translate(12, 10.3); ctx.scale(0.66, 0.66); ctx.translate(-12, -12); ctx.fillStyle = ctx.strokeStyle = c; foneCheio(ctx); });
      if (s) texto(ctx, s, px + ti + vao, cy, { tam, cor: '#FFFFFF', meio: true }, T);
    });
    return { x: o.x, y: o.y, w, h };
  }
  /** menu. itens: textos ou {titulo, icone, perigo}. sel = indice com check. realce = {i,k}. k = abre do canto (origem 'direita'|'esquerda') */
  function menu(ctx, o, T) {
    const u = o.u || U, w = o.w || 230 * u, lh = 44 * u, h = lh * o.itens.length + 12 * u, k = o.k === undefined ? 1 : o.k;
    entra(ctx, { k, escala: 0.6, cx: o.origem === 'direita' ? o.x + w : o.x, cy: o.y, fimAlfa: 0.5 }, () => {
      superficie(ctx, o.x, o.y, w, h, 22 * u, u, T, { sombra: 1.2 });
      o.itens.forEach((it, i) => {
        if (typeof it === 'string') it = { titulo: it }; const cy = o.y + 6 * u + lh * (i + 0.5), c = it.perigo ? (T.escuro ? '#FF7A6B' : '#C8321F') : T.tinta;
        if (o.realce && o.realce.i === i) forma(ctx, o.x + 6 * u, cy - lh / 2 + u, w - 12 * u, lh - 2 * u, 16 * u, cor(T.tinta, 0.07 * lim(o.realce.k)));
        if (o.sel === i) icone(ctx, 'check', o.x + 24 * u, cy, 18 * u, T.acento, 2.8); const tx = o.x + (o.sel === undefined ? 20 : 42) * u;
        texto(ctx, it.titulo, tx, cy, { tam: 16.5 * u, peso: 500, cor: c, meio: true }, T); if (it.icone) icone(ctx, it.icone, o.x + w - 26 * u, cy, 20 * u, c, 2);
      });
    });
    return { w, h, centro: i => o.y + 6 * u + lh * (i + 0.5) };
  }
  /** alerta: titulo, texto e 2 botoes (principal a direita, regra do HIG). k = entrada. pressao = botao principal */
  function alerta(ctx, o, T) {
    const u = o.u || U, w = o.w || 300 * u, m = 16 * u, k = o.k === undefined ? 1 : o.k, ls = quebra(ctx, o.texto || '', w - 2 * m - 12 * u, T, 15.5 * u, 450), h = (56 + ls.length * 21 + 76) * u, bw = (w - 2 * m - 10 * u) / 2;
    entra(ctx, { k, escala: 0.9, cx: o.x + w / 2, cy: o.y + h / 2 }, () => {
      superficie(ctx, o.x, o.y, w, h, 34 * u, u, T, { sombra: 1.3 }); texto(ctx, o.titulo, o.x + m + 6 * u, o.y + 36 * u, { tam: 18 * u, max: w - 2 * m - 12 * u }, T);
      ls.forEach((l, i) => texto(ctx, l, o.x + m + 6 * u, o.y + (61 + i * 21) * u, { tam: 15.5 * u, peso: 450, cor: T.tinta2 }, T));
      const y = o.y + h - m - 46 * u; botao(ctx, { x: o.x + m, y, w: bw, h: 46 * u, texto: o.nao || 'Agora não', estilo: 'suave', u }, T); botao(ctx, { x: o.x + m + bw + 10 * u, y, w: bw, h: 46 * u, texto: o.sim || 'Aprovar', k: o.pressao || 0, u }, T);
    });
    return { w, h, sim: { cx: o.x + m + bw * 1.5 + 10 * u, cy: o.y + h - m - 23 * u } };
  }
  /** barraDeAbas flutuante. itens {icone, titulo}; k = posicao fracionada da selecao */
  function barraDeAbas(ctx, o, T) {
    const u = o.u || U, h = o.h || 62 * u, n = o.itens.length, f = 4 * u, s = (o.w - 2 * f) / n, k = lim(o.k || 0, 0, n - 1), est = Math.sin(Math.PI * (k % 1)) * 10 * u;
    superficie(ctx, o.x, o.y, o.w, h, h / 2, u, T, { sombra: 0.9 }); forma(ctx, o.x + f + s * k - est / 2, o.y + f, s + est, h - 2 * f, h / 2 - f, T.suave);
    o.itens.forEach((it, i) => { const p = 1 - lim(Math.abs(k - i)), c = mistura(T.tinta2, T.acento, p), cx = o.x + f + s * (i + 0.5); icone(ctx, it.icone, cx, o.y + h * 0.39, 25 * u, c, 2.1); texto(ctx, it.titulo, cx, o.y + h * 0.80, { tam: 11.5 * u, cor: c, alinha: 'center' }, T); });
    return { h, centro: i => o.x + f + s * (i + 0.5) };
  }
  /** atividade ao vivo: cartao escuro com etapas. etapas ['Corte','Legenda','Entrega']; k = progresso geral */
  function atividade(ctx, o, T) {
    const u = o.u || U, w = o.w || 380 * u, h = 122 * u, m = 18 * u, k = lim(o.k || 0), E = tema('escuro', { fonte: T.fonte, fundo: T.escuro ? T.cartao : T.tinta, cartao: T.escuro ? T.cartao : T.tinta, tinta: T.escuro ? T.tinta : '#FFFFFF', acento: T.escuro ? (o.cor || T.acento) : (o.cor || mistura(T.acento, '#FFFFFF', 0.3)) });
    superficie(ctx, o.x, o.y, w, h, 28 * u, u, E); selo(ctx, o.x + m, o.y + m, 38 * u, o.icone || 'filme', E.acento, E);
    texto(ctx, o.titulo, o.x + m + 50 * u, o.y + m + 15 * u, { tam: 16.5 * u, max: w * 0.55 }, E); texto(ctx, o.texto || '', o.x + m + 50 * u, o.y + m + 34 * u, { tam: 14 * u, peso: 450, cor: E.tinta2, max: w * 0.55 }, E);
    if (o.valor) texto(ctx, o.valor, o.x + w - m, o.y + m + 25 * u, { tam: 23 * u, cor: E.acento, alinha: 'right', fixo: true }, E);
    const n = o.etapas.length, v = 6 * u, bw = (w - 2 * m - v * (n - 1)) / n;
    o.etapas.forEach((e, i) => { const x = o.x + m + i * (bw + v), p = lim(k * n - i); progresso(ctx, { x, y: o.y + 76 * u, w: bw, k: p, u }, E); texto(ctx, e, x, o.y + 101 * u, { tam: 12.5 * u, peso: 500, cor: mistura(E.tinta2, E.tinta, p) }, E); });
    return { w, h };
  }

  return { tema, mola, suave, sai, fase, escalona, lim, mix, cor, mistura, contraste, sobre, entra, texto, quebra, mede, forma, caminho, sombra, superficie, icone, ICONES, selo,
    botao, pilula, interruptor, slider, segmentado, progresso, progressoCircular, giro, estrelas, lista, notificacao, widget, janela, player, linhaDoTempo, calendario, cartaoPreco, folha, busca, cursorSeta, cursorMao, balaoChat, celular, avatares, botaoMensagem, menu, alerta, barraDeAbas, atividade, diaSemana };
});
