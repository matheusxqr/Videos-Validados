/* apple.js: movimento e interface estilo Apple em Canvas 2D, sem dependência.
 * Tudo é função pura do tempo: mesmo t, mesmo quadro. Tempo em segundos, medidas em px do ctx.
 * Navegador: window.Apple. Node: require('./apple.js') (a parte de desenho pede config.novaTela).
 * Desenho testado em Chromium (usa ctx.filter e ctx.letterSpacing). */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.Apple = fabrica();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const PI = Math.PI, TAU = PI * 2;
  const config = {
    fps: 60,
    obturador: 0.5, // 0.5 = 180 graus
    novaTela(w, h) {
      if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
      const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
    },
  };

  /* ───────── números e curvas ───────── */
  const limita = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const mistura = (a, b, p) => a + (b - a) * p;
  const fase = (t, ini, dur) => (dur <= 0 ? (t >= ini ? 1 : 0) : limita((t - ini) / dur));

  function bezier(x1, y1, x2, y2) {
    const f = (a, b, s) => ((1 - 3 * b + 3 * a) * s + (3 * b - 6 * a)) * s * s + 3 * a * s;
    const d = (a, b, s) => 3 * (1 - 3 * b + 3 * a) * s * s + 2 * (3 * b - 6 * a) * s + 3 * a;
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let s = x;
      for (let i = 0; i < 6; i++) {
        const g = d(x1, x2, s);
        if (Math.abs(g) < 1e-5) break;
        s = limita(s - (f(x1, x2, s) - x) / g);
      }
      if (Math.abs(f(x1, x2, s) - x) > 1e-5) {
        let a = 0, b = 1;
        for (let i = 0; i < 40; i++) { s = (a + b) / 2; if (f(x1, x2, s) < x) a = s; else b = s; }
      }
      return f(y1, y2, s);
    };
  }
  const curva = {
    linear: (x) => limita(x),
    entra: bezier(0.42, 0, 1, 1),       // easeIn
    sai: bezier(0, 0, 0.58, 1),         // easeOut
    entraSai: bezier(0.42, 0, 0.58, 1), // easeInOut
    // lidas no CSS do apple.com em 29/12/2026
    apple: bezier(0.4, 0, 0.6, 1),
    appleSai: bezier(0, 0, 0.2, 1),
    appleSuave: bezier(0.25, 0.1, 0.3, 1),
    appleMenu: bezier(0.28, 0.11, 0.32, 1),
  };

  /* ───────── molas ───────── */
  // Aceita {duration,bounce} | {response,dampingFraction} | {mass,stiffness,damping}
  function mola(o = {}) {
    let w0, z;
    if (o.stiffness !== undefined) {
      const m = o.mass === undefined ? 1 : o.mass;
      w0 = Math.sqrt(o.stiffness / m);
      z = (o.damping || 0) / (2 * Math.sqrt(o.stiffness * m));
    } else if (o.response !== undefined) {
      w0 = TAU / Math.max(1e-4, o.response);
      z = o.dampingFraction === undefined ? 0.825 : o.dampingFraction;
    } else {
      const b = limita(o.bounce || 0, -0.999, 1);
      w0 = TAU / Math.max(1e-4, o.duration === undefined ? 0.5 : o.duration);
      z = b >= 0 ? 1 - b : 1 / (1 + b);
    }
    // y = distância até o alvo; devolve [y, y']
    function estado(t, y0, v0) {
      if (t <= 0) return [y0, v0];
      if (Math.abs(z - 1) < 1e-6) {
        const c = v0 + w0 * y0, e = Math.exp(-w0 * t);
        return [e * (y0 + c * t), e * (c - w0 * (y0 + c * t))];
      }
      if (z < 1) {
        const wd = w0 * Math.sqrt(1 - z * z), k = z * w0, e = Math.exp(-k * t);
        const A = y0, C = (v0 + k * y0) / wd, c = Math.cos(wd * t), s = Math.sin(wd * t);
        return [e * (A * c + C * s), e * ((C * wd - k * A) * c - (A * wd + k * C) * s)];
      }
      const q = w0 * Math.sqrt(z * z - 1), r1 = -z * w0 + q, r2 = -z * w0 - q;
      const c1 = (v0 - r2 * y0) / (r1 - r2), c2 = y0 - c1;
      const a = c1 * Math.exp(r1 * t), b = c2 * Math.exp(r2 * t);
      return [a + b, r1 * a + r2 * b];
    }
    const M = {
      w0, zeta: z, duration: TAU / w0, bounce: z <= 1 ? 1 - z : 1 / z - 1,
      mass: 1, stiffness: w0 * w0, damping: 2 * z * w0,
      estado,
      valor: (t, de = 0, para = 1, v0 = 0) => para + estado(t, de - para, v0)[0],
      velocidade: (t, de = 0, para = 1, v0 = 0) => estado(t, de - para, v0)[1],
      // instante a partir do qual |valor - alvo| fica abaixo de eps (percurso 0 a 1)
      assenta(eps = 0.001) {
        const passo = 1 / 240;
        let fim = 1; while (fim < 60 && Math.abs(estado(fim, -1, 0)[0]) + Math.abs(estado(fim, -1, 0)[1]) / w0 > eps / 10) fim *= 1.5;
        for (let t = fim; t > 0; t -= passo) if (Math.abs(estado(t, -1, 0)[0]) > eps) return t + passo;
        return 0;
      },
      // maior passagem do alvo, em fração do percurso
      passagem: () => (z < 1 ? Math.exp((-PI * z) / Math.sqrt(1 - z * z)) : 0),
    };
    return M;
  }
  const suave = (duration = 0.5, extraBounce = 0) => mola({ duration, bounce: extraBounce });
  const vivo = (duration = 0.5, extraBounce = 0) => mola({ duration, bounce: 0.15 + extraBounce });
  const saltitante = (duration = 0.5, extraBounce = 0) => mola({ duration, bounce: 0.3 + extraBounce });
  const molas = {
    smooth: suave(), snappy: vivo(), bouncy: saltitante(),
    padraoAntigo: mola({ response: 0.5, dampingFraction: 0.825 }), // .spring(response:dampingFraction:) sem argumentos
    semImpulso: mola({ response: 0.4, dampingFraction: 1 }),   // toque: 100% (WWDC18 803); response é escolha nossa
    comImpulso: mola({ response: 0.4, dampingFraction: 0.8 }), // arremesso: 80% (WWDC18 803); response é escolha nossa
  };

  // Mola que troca de alvo sem perder velocidade. passos: [[t0, alvo, mola?], ...]
  function trilha(t, inicio, passos, m = molas.smooth) {
    let x = inicio, v = 0, alvo = inicio, t0 = -Infinity, atual = m;
    for (const [ti, novo, mi] of passos) {
      if (t < ti) break;
      if (t0 > -Infinity) { const e = atual.estado(ti - t0, x - alvo, v); x = alvo + e[0]; v = e[1]; }
      alvo = novo; t0 = ti; atual = mi || m;
    }
    if (t0 === -Infinity) return inicio;
    return alvo + atual.estado(t - t0, x - alvo, v)[0];
  }
  // Ponto final de um arremesso (WWDC18 803). velocidade em px/s
  const projeta = (velocidade, taxa = 0.998) => ((velocidade / 1000) * taxa) / (1 - taxa);

  /* ───────── telas de apoio ───────── */
  const livres = [], minhas = new WeakSet(); // minhas: telas transparentes de apoio
  function pega(w, h) {
    w = Math.max(1, Math.ceil(w)); h = Math.max(1, Math.ceil(h));
    let i = livres.findIndex((c) => c.width === w && c.height === h);
    const c = i >= 0 ? livres.splice(i, 1)[0] : config.novaTela(w, h);
    minhas.add(c);
    const g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
    g.shadowColor = 'transparent'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.clearRect(0, 0, w, h);
    return { c, g };
  }
  function solta(p) { livres.push(p.c); if (livres.length > 12) livres.shift(); }
  const escalaDe = (m) => Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1;
  function caixaTela(ctx, x, y, w, h) {
    const m = ctx.getTransform(), X = [], Y = [];
    for (const [a, b] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { X.push(m.a * a + m.c * b + m.e); Y.push(m.b * a + m.d * b + m.f); }
    const x0 = Math.max(0, Math.floor(Math.min(...X))), y0 = Math.max(0, Math.floor(Math.min(...Y)));
    const x1 = Math.min(ctx.canvas.width, Math.ceil(Math.max(...X))), y1 = Math.min(ctx.canvas.height, Math.ceil(Math.max(...Y)));
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  /* Desfoque de movimento por subquadros: média real de n instantes dentro do obturador, com alfa certo.
   * desenha(g, tt) recebe um contexto com a mesma transformação do ctx.
   * Conta com fundo já pintado em ctx; se ctx é uma camada transparente tua, passa sobreFundo: false.
 * o.caixa [x,y,w,h] limita a área; o.percurso(tt) => [x,y] deixa n automático e pula quando está parado. */
  function subquadros(ctx, t, desenha, o = {}) {
    const abre = (o.obturador === undefined ? config.obturador : o.obturador) / (o.fps || config.fps);
    let n = o.n || 8;
    if (o.percurso) {
      const a = o.percurso(t - abre / 2), b = o.percurso(t + abre / 2);
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) * escalaDe(ctx.getTransform());
      if (d < 0.6) n = 1; else n = limita(Math.ceil(d / 2), 4, o.nMax || 24);
    }
    if (n <= 1 || abre <= 0) { ctx.save(); desenha(ctx, t); ctx.restore(); return 1; }
    const m = ctx.getTransform();
    const cx = o.caixa ? caixaTela(ctx, ...o.caixa) : { x: 0, y: 0, w: ctx.canvas.width, h: ctx.canvas.height };
    if (cx.w <= 0 || cx.h <= 0) return 0;
    n = 2 ** Math.ceil(Math.log2(n)); // média em árvore pede potência de 2
    const fundo = o.sobreFundo === undefined ? !minhas.has(ctx.canvas) : o.sobreFundo, pilha = [];
    for (let i = 0; i < n; i++) {
      const um = pega(cx.w, cx.h);
      if (fundo) um.g.drawImage(ctx.canvas, -cx.x, -cx.y); // já sobre o fundo: sombra fraca não vira anel
      um.g.save(); um.g.setTransform(m.a, m.b, m.c, m.d, m.e - cx.x, m.f - cx.y);
      desenha(um.g, t + abre * ((i + 0.5) / n - 0.5)); um.g.restore();
      // junta de dois em dois: em 8 bits, a média corrida perde as diferenças pequenas e deixa contorno
      let a = { p: um, k: 0 };
      while (pilha.length && pilha[pilha.length - 1].k === a.k) {
        const b = pilha.pop(), g = b.p.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalAlpha = 0.5; g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fillRect(0, 0, cx.w, cx.h);
        g.globalCompositeOperation = 'lighter'; g.drawImage(a.p.c, 0, 0); g.restore(); solta(a.p); a = { p: b.p, k: a.k + 1 };
      }
      pilha.push(a);
    }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(pilha[0].p.c, cx.x, cx.y); ctx.restore();
    solta(pilha[0].p);
    return n;
  }

  /* ───────── formas ───────── */
  /* Retângulo de cantos contínuos (squircle). r: número ou [se, sd, id, ie]. o.suave 0..1 (0.6 = iOS).
   * Só monta o caminho: depois ctx.fill(), stroke() ou clip(). */
  function squircle(ctx, x, y, w, h, r = 0, o = {}) {
    const s0 = o.suave === undefined ? 0.6 : o.suave, cabe = Math.max(0, Math.min(w, h) / 2);
    const R = (Array.isArray(r) ? r : [r, r, r, r]).map((v) => limita(v, 0, cabe));
    const canto = (raio) => {
      if (raio < 0.01) return null;
      const s = Math.max(0, Math.min(s0, cabe / raio - 1)), p = (1 + s) * raio, g = PI / 180;
      const arco = 90 * (1 - s), L = Math.sin((arco / 2) * g) * raio * Math.SQRT2;
      const c = raio * Math.tan((((90 - arco) / 2) / 2) * g) * Math.cos(45 * s * g), d = c * Math.tan(45 * s * g);
      const b = (p - L - c - d) / 3;
      return { r: raio, p, a: 2 * b, b, c, d, meio: (arco / 2) * g };
    };
    // eixos de cada canto: entra na direção (ux,uy) e vira pra (vx,vy)
    const C = [[x + w, y, 1, 0, 0, 1, R[1]], [x + w, y + h, 0, 1, -1, 0, R[2]], [x, y + h, -1, 0, 0, -1, R[3]], [x, y, 0, -1, 1, 0, R[0]]];
    if (!o.junta) ctx.beginPath(); // junta: soma ao caminho que já está aberto
    C.forEach(([cx, cy, ux, uy, vx, vy, raio], i) => {
      const k = canto(raio);
      const P = (u, v) => [cx + ux * u + vx * v, cy + uy * u + vy * v]; // u<0: antes do canto; v>0: depois
      const ir = (q) => (i === 0 ? ctx.moveTo(...q) : ctx.lineTo(...q));
      if (!k) { ir(P(0, 0)); return; }
      const { p, a, b, c, d } = k;
      ir(P(-p, 0));
      ctx.bezierCurveTo(...P(-p + a, 0), ...P(-p + a + b, 0), ...P(-p + a + b + c, d));
      const [ox, oy] = P(-raio, raio), ang = Math.atan2(uy - vy, ux - vx);
      ctx.arc(ox, oy, raio, ang - k.meio, ang + k.meio);
      ctx.bezierCurveTo(...P(0, p - a - b), ...P(0, p - a), ...P(0, p));
    });
    ctx.closePath();
  }

  // Rodapé de cor de sombra: preto puro suja fundo quente, use um escuro da paleta ("43,24,10")
  const NIVEIS = { // [descida, desfoque, alfa] em px pra 1080 de largura
    baixa: [[1, 2, 0.05], [6, 16, 0.06]],
    media: [[1, 3, 0.05], [10, 24, 0.07], [28, 64, 0.08]],
    alta: [[2, 4, 0.05], [18, 40, 0.08], [56, 120, 0.13]],
  };
  /* Sombra em camadas. caminho(ctx) monta o caminho. o.nivel: nome ou 0..1 (0 = colado, 1 = alta). */
  function sombra(ctx, caminho, o = {}) {
    let cam = o.camadas || NIVEIS[o.nivel === undefined ? 'media' : o.nivel];
    if (!cam) { const n = limita(+o.nivel); cam = NIVEIS.alta.map(([dy, b, a]) => [dy * n, b * n, a * Math.sqrt(n)]); }
    const cor = o.cor || '0,0,0', k = o.alfa === undefined ? 1 : o.alfa, m = ctx.getTransform(), e = escalaDe(m), LONGE = 20000;
    for (const [dy, bl, a] of cam) {
      if (a * k <= 0.001) continue;
      ctx.save();
      // desenha a forma fora da tela e só a sombra cai dentro (shadow* ignora a transformação)
      ctx.setTransform(m.a, m.b, m.c, m.d, m.e - LONGE, m.f);
      ctx.shadowColor = `rgba(${cor},${a * k})`; ctx.shadowBlur = bl * e; ctx.shadowOffsetX = LONGE; ctx.shadowOffsetY = dy * e;
      ctx.fillStyle = '#000'; caminho(ctx); ctx.fill(); ctx.restore();
    }
  }
  // Cartão: sombra + squircle + borda fina de luz. Devolve nada; conteudo(ctx) é cortado na forma.
  function cartao(ctx, q, o = {}) {
    const cam = (g) => squircle(g, q.x, q.y, q.w, q.h, q.r === undefined ? 40 : q.r, o);
    const al = ctx.globalAlpha * (o.alfa === undefined ? 1 : o.alfa);
    if (al <= 0.002) return;
    if (al < 0.999) { // junta tudo antes de aplicar a opacidade, senão a sombra aparece através do cartão
      const p = pega(ctx.canvas.width, ctx.canvas.height); p.g.setTransform(ctx.getTransform()); cartao(p.g, q, { ...o, alfa: 1 });
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = al; ctx.drawImage(p.c, 0, 0); ctx.restore(); solta(p); return;
    }
    ctx.save();
    if (o.nivel !== null && o.nivel !== 0) sombra(ctx, cam, { nivel: o.nivel, cor: o.corSombra, camadas: o.camadas });
    ctx.fillStyle = o.fundo || '#fff'; cam(ctx); ctx.fill();
    if (o.conteudo) { ctx.save(); cam(ctx); ctx.clip(); o.conteudo(ctx, q); ctx.restore(); }
    if (o.borda) { ctx.strokeStyle = o.borda; ctx.lineWidth = o.linha || 1; cam(ctx); ctx.stroke(); }
    ctx.restore();
  }

  /* Morph entre retângulos {x,y,w,h,r}, como matchedGeometryEffect. t conta do começo do morph.
   * Posição (centro) e tamanho têm molas próprias. saida/entrada: alfa do conteúdo velho e do novo. */
  function morph(t, A, B, o = {}) {
    const mp = o.molaPos || molas.smooth, mt = o.molaTam || mp, at = t - (o.atrasoTam || 0);
    const P = (a, b) => mp.valor(t, a, b), T = (a, b) => mt.valor(at, a, b), d = mt.duration;
    const w = Math.max(1, T(A.w, B.w)), h = Math.max(1, T(A.h, B.h));
    const cx = P(A.x + A.w / 2, B.x + B.w / 2), cy = P(A.y + A.h / 2, B.y + B.h / 2);
    return {
      x: cx - w / 2, y: cy - h / 2, w, h, r: Math.max(0, T(A.r || 0, B.r || 0)),
      p: mt.valor(at), saida: 1 - curva.entra(fase(at, 0, d * 0.4)), entrada: curva.sai(fase(at, d * 0.3, d * 0.6)),
    };
  }

  /* ───────── texto ───────── */
  const quebra = (s) => (typeof Intl !== 'undefined' && Intl.Segmenter ? Array.from(new Intl.Segmenter('pt', { granularity: 'grapheme' }).segment(s), (v) => v.segment) : Array.from(s));
  function poeFonte(ctx, o) {
    ctx.font = `${o.peso || 600} ${o.tamanho || 96}px ${o.fonte || '"Inter Display", Inter, sans-serif'}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${(o.tracking === undefined ? -0.022 : o.tracking) * (o.tamanho || 96)}px`;
    if ('fontKerning' in ctx) ctx.fontKerning = 'normal';
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  }
  /* Mede e separa em pedaços. y é a linha de base da 1ª linha. Quebra em \n e em o.larguraMax. */
  function mede(ctx, str, o = {}) {
    const tam = o.tamanho || 96, por = o.por || 'palavra', pedacos = [], linhas = [];
    ctx.save(); poeFonte(ctx, o);
    const larg = (s) => ctx.measureText(s).width;
    for (const bruto of String(str).split('\n')) {
      let l = '';
      for (const p of bruto.split(' ')) {
        const c = l ? l + ' ' + p : p;
        if (o.larguraMax && l && larg(c) > o.larguraMax) { linhas.push(l); l = p; } else l = c;
      }
      linhas.push(l);
    }
    const alt = tam * (o.entrelinha || 1.08), larguras = linhas.map(larg), maior = Math.max(...larguras);
    let np = 0;
    linhas.forEach((l, li) => {
      const x0 = o.alinha === 'centro' ? -larguras[li] / 2 : o.alinha === 'direita' ? -larguras[li] : 0, y = li * alt;
      const poe = (s, ini, palavra) => s.trim() && pedacos.push({ s, x: x0 + larg(l.slice(0, ini + s.length)) - larg(s), y, w: larg(s), linha: li, palavra });
      if (por === 'linha' || por === 'tudo') { poe(l, 0, np); np++; return; }
      let i = 0;
      for (const p of l.split(' ')) {
        if (p) { if (por === 'letra') { let j = i; for (const c of quebra(p)) { poe(c, j, np); j += c.length; } } else poe(p, i, np); np++; }
        i += p.length + 1;
      }
    });
    ctx.restore();
    const esq = o.alinha === 'centro' ? -maior / 2 : o.alinha === 'direita' ? -maior : 0;
    return { pedacos, linhas, w: maior, h: (linhas.length - 1) * alt + tam, esq, topo: -tam * 0.8, alt, tam };
  }
  // O glifo vira imagem uma vez e depois anda em fração de pixel: fillText gruda a linha de base e treme.
  const glifos = new Map();
  function glifo(ctx, s, cor, o, esc, fx, fy) {
    const k = [s, cor, o.peso, o.tamanho, o.fonte, o.tracking, esc.toFixed(3), fx.toFixed(2), fy.toFixed(2)].join('|');
    let g = glifos.get(k); if (g) return g;
    if (glifos.size > 600) glifos.clear();
    const tam = o.tamanho || 96, pad = Math.ceil(tam * 0.3 * esc) + 2;
    ctx.save(); poeFonte(ctx, o); const w = ctx.measureText(s).width; ctx.restore();
    const c = config.novaTela(Math.ceil(w * esc) + pad * 2, Math.ceil(tam * 1.4 * esc) + pad * 2), q = c.getContext('2d');
    q.setTransform(esc, 0, 0, esc, pad + fx, pad + Math.round(tam * esc) + fy);
    poeFonte(q, o); q.fillStyle = cor; q.fillText(s, 0, 0);
    g = { c, ox: pad, oy: pad + Math.round(tam * esc) }; glifos.set(k, g); return g;
  }
  function pintaGlifo(ctx, s, x, y, dx, dy, cor, o) {
    const m = ctx.getTransform(), e = escalaDe(m), reto = Math.abs(m.b) < 1e-6 && Math.abs(m.c) < 1e-6 && m.a > 0 && m.d > 0;
    // com escala animada usa degraus de 0,5 pra não refazer o glifo a cada quadro
    const esc = reto && (Number.isInteger(e * 4)) ? e : Math.ceil(e * 2) / 2;
    let fx = 0, fy = 0;
    if (esc === e && reto) { fx = (Math.round((((x * e + m.e) % 1) + 1) * 4) % 4) / 4; fy = (Math.round((((y * e + m.f) % 1) + 1) * 4) % 4) / 4; }
    const g = glifo(ctx, s, cor, o, esc, fx, fy);
    ctx.drawImage(g.c, x + dx - (g.ox + fx) / esc, y + dy - (g.oy + fy) / esc, g.c.width / esc, g.c.height / esc);
  }

  // dist e desfoque em fração do tamanho da letra; de: de onde vem
  const ENTRADAS = {
    // receita da casa: sobe, mola sem salto, borrão de movimento
    sobe: { por: 'palavra', de: 'baixo', dist: 0.55, mola: suave(0.7), passo: 0.06, alfa: 0.22, desfoque: 0 },
    desce: { por: 'palavra', de: 'cima', dist: 0.55, mola: suave(0.7), passo: 0.06, alfa: 0.22, desfoque: 0 },
    foco: { por: 'palavra', de: 'baixo', dist: 0.18, mola: suave(0.7), passo: 0.07, alfa: 0.35, desfoque: 0.12 },
    // números do código da WWDC24 10151 (letra a letra, vem de cima, 0,4 s por letra, 0,9 s no total)
    wwdc24: { por: 'letra', de: 'cima', dist: 0.21, mola: vivo(0.35, 0.4), total: 0.9, durPedaco: 0.4, desfoque: 1.2 / 16, wwdc: true },
  };
  /* Texto animado. t é o tempo global.
   * o: tamanho, peso, fonte, cor, cores {indicePalavra: cor}, alinha, larguraMax, entrelinha, tracking,
   *    entrada (nome ou objeto), em (início), sai (início da saída), saidaPara 'cima'|'baixo', saidaDur, saidaPasso,
   *    por, de, dist, mola, passo, desfoque, mascara (corta na linha), semBorrao, nMax
   * Devolve {w,h,esq,topo,fim}. */
  function texto(ctx, str, x, y, t, opc = {}) {
    const base = typeof opc.entrada === 'object' ? opc.entrada : ENTRADAS[opc.entrada || 'sobe'];
    const o = { ...base, em: 0, cor: '#1d1d1f', tamanho: 96, saidaPara: 'cima', saidaDur: 0.32, saidaPasso: 0.025, ...opc };
    const L = mede(ctx, str, o), tam = o.tamanho, N = L.pedacos.length;
    const passo = o.total ? Math.max((o.total - N * o.durPedaco) / (N + 1), (o.total - o.durPedaco) / N) : o.passo;
    const sinal = o.de === 'cima' ? -1 : 1, dSai = (o.saidaPara === 'cima' ? -1 : 1) * o.dist * tam * 0.8;
    const quando = (i) => o.em + i * passo;
    const dyEm = (i, tt) => {
      const a = tt - quando(i);
      let dy = a <= 0 ? sinal * o.dist * tam : o.mola.valor(a, sinal * o.dist * tam, 0);
      if (o.sai !== undefined) dy += dSai * curva.entra(fase(tt, o.sai + i * o.saidaPasso, o.saidaDur));
      return Math.abs(dy) < 0.02 ? 0 : dy;
    };
    const fim = quando(N - 1) + o.mola.assenta(0.004);
    const R = { ...L, fim };
    if (t < o.em - 0.02) return R;
    if (o.sai !== undefined && t > o.sai + (N - 1) * o.saidaPasso + o.saidaDur) return R;
    const pinta = (g, tt) => {
      const alfa0 = g.globalAlpha;
      L.pedacos.forEach((p, i) => {
        const a = tt - quando(i);
        let al, bl;
        if (o.wwdc) { const q = fase(a, 0, o.durPedaco); al = curva.entra(1.4 * q); bl = o.desfoque * tam * curva.entra(1 - q); }
        else { al = curva.sai(fase(a, 0, o.alfa)); bl = o.desfoque * tam * Math.max(0, 1 - o.mola.valor(Math.max(0, a))); }
        if (o.sai !== undefined) {
          const q = fase(tt, o.sai + i * o.saidaPasso, o.saidaDur);
          al *= 1 - curva.entra(limita(q * 1.15)); bl = Math.max(bl, o.desfoque * tam * curva.entra(q));
        }
        if (al <= 0.002) return;
        g.save(); g.globalAlpha = alfa0 * al;
        if (o.mascara) { g.beginPath(); g.rect(p.x + x - tam, p.y + y - tam * 0.98, p.w + tam * 2, tam * 1.24); g.clip(); }
        const e = escalaDe(g.getTransform());
        if (bl * e > 0.25) g.filter = `blur(${(bl * e).toFixed(2)}px)`;
        pintaGlifo(g, p.s, x + p.x, y + p.y, 0, dyEm(i, tt), (o.cores && o.cores[p.palavra]) || o.cor, o);
        g.restore();
      });
    };
    const folga = o.dist * tam + tam * 0.5, caixa = [x + L.esq - folga, y - tam - folga, L.w + folga * 2, L.h + tam * 0.4 + folga * 2];
    if (o.semBorrao) { pinta(ctx, t); return R; }
    const meio = (o.obturador || config.obturador) / config.fps / 2;
    let mov = 0; for (let i = 0; i < N; i++) mov = Math.max(mov, Math.abs(dyEm(i, t + meio) - dyEm(i, t - meio)));
    mov *= escalaDe(ctx.getTransform());
    subquadros(ctx, t, pinta, { caixa, obturador: o.obturador, n: mov < 0.6 ? 1 : limita(Math.ceil(mov / 1.5), 4, o.nMax || 24) });
    return R;
  }

  /* ───────── números ───────── */
  const larguraDigito = (ctx) => { let m = 0; for (let i = 0; i < 10; i++) m = Math.max(m, ctx.measureText(String(i)).width); return m; };
  /* Como contentTransition(.numericText): só troca o caractere que mudou, com deslize, desfoque e cascata.
   * valores: [[t0,'12'],[t1,'48'], ...] em ordem. o.alinha 'direita' (padrão) | 'centro' | 'esquerda'. */
  function numeros(ctx, valores, x, y, t, o = {}) {
    o = { cor: '#1d1d1f', tamanho: 160, mola: vivo(0.45), passo: 0.035, dist: 0.3, desfoque: 0.045, alinha: 'direita', ...o };
    let k = 0; while (k + 1 < valores.length && t >= valores[k + 1][0]) k++;
    if (t < valores[0][0]) return;
    const novo = String(valores[k][1]), velho = k ? String(valores[k - 1][1]) : novo, t0 = valores[k][0], tam = o.tamanho;
    const num = (s) => parseFloat(String(s).replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, '')) || 0;
    const dir = o.dir || (num(novo) >= num(velho) ? 1 : -1); // aumentou: sobe
    ctx.save(); poeFonte(ctx, o); const ld = larguraDigito(ctx);
    const larg = (c) => (/\d/.test(c) ? ld : ctx.measureText(c).width);
    const colunas = (s) => { const c = quebra(s); let r = 0; const out = []; for (let i = c.length - 1; i >= 0; i--) { const w = larg(c[i]); r += w; out.push({ c: c[i], r, w }); } return { out, w: r }; };
    const A = colunas(velho), B = colunas(novo), n = Math.max(A.out.length, B.out.length);
    const total = o.mola.valor(t - t0, A.w, B.w);
    const direita = o.alinha === 'centro' ? total / 2 : o.alinha === 'esquerda' ? total : 0;
    ctx.restore();
    const recuo = (q) => (/\d/.test(q.c) ? 0.5 : 0);
    const pinta = (g, tt) => {
      for (let i = 0; i < n; i++) {
        const a = A.out[i], b = B.out[i], ti = t0 + (n - 1 - i) * o.passo, p = o.mola.valor(tt - ti), q = fase(tt, ti, o.mola.duration * 0.7);
        const um = (q0, dy, al, bl) => {
          if (al <= 0.002) return;
          g.save(); g.globalAlpha *= limita(al); poeFonte(g, o); const mw = g.measureText(q0.c).width;
          const e = escalaDe(g.getTransform()); if (bl * e > 0.25) g.filter = `blur(${(bl * e).toFixed(2)}px)`;
          pintaGlifo(g, q0.c, x + direita - q0.r + (q0.w - mw) * recuo(q0), y, 0, dy, o.cor, o); g.restore();
        };
        if (a && b && a.c === b.c) { const r = mistura(a.r, b.r, p); um({ ...b, r }, 0, 1, 0); continue; }
        if (a) um(a, -dir * o.dist * tam * p, 1 - curva.sai(limita(q * 1.6)), o.desfoque * tam * q);
        if (b) um(b, dir * o.dist * tam * (1 - p), curva.sai(q), o.desfoque * tam * (1 - q));
      }
    };
    const W = Math.max(A.w, B.w) + tam, ativo = t < t0 + n * o.passo + o.mola.assenta(0.004) && k > 0;
    subquadros(ctx, t, pinta, { caixa: [x + direita - W, y - tam * 1.6, W + tam, tam * 2.4], n: ativo ? (o.n || 10) : 1 });
  }
  /* Odômetro: colunas de 0 a 9 rolando sem corte. v é o valor já animado (pode ter fração).
   * Anima com curva que chega exata (curva.appleSai): a cauda da mola deixa o último dígito torto. */
  function rolo(ctx, v, x, y, o = {}) {
    o = { cor: '#1d1d1f', tamanho: 160, alinha: 'direita', milhar: '.', casas: 1, ...o };
    v = Math.max(0, v); const tam = o.tamanho, alt = tam * 1.12;
    const m = ctx.getTransform(), cxW = tam * 12;
    ctx.save(); poeFonte(ctx, o); const ld = larguraDigito(ctx), lp = ctx.measureText(o.milhar).width; ctx.restore();
    const nCol = Math.max(o.casas, Math.floor(Math.log10(Math.max(1, v))) + 1) + 1, col = [];
    let r = 0;
    for (let k = 0; k < nCol; k++) {
      const q = v / 10 ** k, f = q - Math.floor(q), sobe = k ? limita((f - (1 - 10 ** -k)) * 10 ** k) : f, pos = Math.floor(q) + sobe;
      const vis = k < o.casas ? 1 : limita(pos); // a casa nova abre espaço conforme aparece
      if (vis <= 0) continue;
      if (k && k % 3 === 0 && o.milhar) { r += lp * vis; col.push({ s: o.milhar, r, vis }); }
      r += ld * vis; col.push({ pos, r, vis, k });
    }
    const direita = o.alinha === 'centro' ? r / 2 : o.alinha === 'esquerda' ? r : 0;
    const area = caixaTela(ctx, x + direita - r - tam * 0.1, y - tam * 0.95, r + tam * 0.2, tam * 1.2);
    if (area.w <= 0 || area.h <= 0) return;
    const p = pega(area.w, area.h), g = p.g; g.setTransform(m.a, m.b, m.c, m.d, m.e - area.x, m.f - area.y);
    for (const c of col) {
      g.globalAlpha = c.vis;
      if (c.s) { pintaGlifo(g, c.s, x + direita - c.r, y, 0, 0, o.cor, o); continue; }
      const d = Math.floor(c.pos), fr = c.pos - d;
      for (const [dig, dy] of [[d, -fr * alt], [d + 1, (1 - fr) * alt]]) {
        if (Math.abs(dy) >= alt || (c.k >= o.casas && dig === 0)) continue;
        const s = String(dig % 10); g.save(); poeFonte(g, o); const w = g.measureText(s).width; g.restore();
        pintaGlifo(g, s, x + direita - c.r + (ld - w) / 2, y, 0, dy, o.cor, o);
      }
    }
    // borda de cima e de baixo some em degradê
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in';
    const gr = g.createLinearGradient(0, y - tam * 0.95, 0, y + tam * 0.25);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.16, '#000'); gr.addColorStop(0.84, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - cxW, y - tam * 2, cxW * 2, tam * 4);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(p.c, area.x, area.y); ctx.restore(); solta(p);
  }

  /* ───────── desfoque do que já está na tela ───────── */
  // copia a área com folga e repete a borda da tela, pra ponta não ficar transparente
  function copia(ctx, a, f) {
    const p = pega(a.w + f * 2, a.h + f * 2), W = ctx.canvas.width, H = ctx.canvas.height, g = p.g, X = a.x - f, Y = a.y - f;
    g.drawImage(ctx.canvas, -X, -Y);
    const w = p.c.width, h = p.c.height;
    if (Y < 0) g.drawImage(ctx.canvas, 0, 0, W, 1, -X, 0, W, -Y);
    if (Y + h > H) g.drawImage(ctx.canvas, 0, H - 1, W, 1, -X, H - Y, W, Y + h - H);
    if (X < 0) g.drawImage(p.c, -X, 0, 1, h, 0, 0, -X, h);
    if (X + w > W) g.drawImage(p.c, W - X - 1, 0, 1, h, W - X, 0, X + w - W, h);
    return p;
  }
  /* Desfoque progressivo sobre o que já foi desenhado. para: lado onde é mais forte.
   * raio em px; tinta opcional 'r,g,b' que cresce junto (o véu do iOS). */
  function desfoqueProgressivo(ctx, q, o = {}) {
    const { raio = 40, camadas = 6, para = 'baixo', tinta, tintaAlfa = 0.7 } = o;
    const e = escalaDe(ctx.getTransform()), a = caixaTela(ctx, q.x, q.y, q.w, q.h);
    if (a.w <= 0 || a.h <= 0 || raio * e < 0.3) return;
    const f = Math.ceil(raio * e * 3), org = copia(ctx, a, f);
    const eixo = { baixo: [0, 0, 0, a.h], cima: [0, a.h, 0, 0], direita: [0, 0, a.w, 0], esquerda: [a.w, 0, 0, 0] }[para];
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 1; i <= camadas; i++) {
      const c = pega(a.w, a.h); c.g.filter = `blur(${(raio * e * (i / camadas) ** 1.6).toFixed(2)}px)`;
      c.g.drawImage(org.c, -f, -f); c.g.filter = 'none'; c.g.globalCompositeOperation = 'destination-in';
      const gr = c.g.createLinearGradient(...eixo), p0 = (i - 1) / camadas, p1 = i / camadas;
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(p0, 'rgba(0,0,0,0)'); gr.addColorStop(p1, '#000'); gr.addColorStop(1, '#000');
      c.g.fillStyle = gr; c.g.fillRect(0, 0, a.w, a.h); ctx.drawImage(c.c, a.x, a.y); solta(c);
    }
    if (tinta) {
      const gr = ctx.createLinearGradient(eixo[0] + a.x, eixo[1] + a.y, eixo[2] + a.x, eixo[3] + a.y);
      for (let i = 0; i <= 8; i++) gr.addColorStop(i / 8, `rgba(${tinta},${tintaAlfa * curva.entraSai(i / 8)})`);
      ctx.fillStyle = gr; ctx.fillRect(a.x, a.y, a.w, a.h);
    }
    ctx.restore(); solta(org);
  }
  /* Vidro: fundo borrado e saturado, tinta e fio de luz na borda. Não faz refração. */
  function vidro(ctx, q, o = {}) {
    const { raio = 20, saturacao = 1.8, tinta = 'rgba(255,255,255,.42)', luz = 0.85, r = q.r || 40 } = o;
    const e = escalaDe(ctx.getTransform()), a = caixaTela(ctx, q.x, q.y, q.w, q.h);
    if (a.w <= 0 || a.h <= 0) return;
    const f = Math.ceil(raio * e * 3), org = copia(ctx, a, f), b = pega(a.w, a.h);
    b.g.filter = `blur(${raio * e}px) saturate(${saturacao})`; b.g.drawImage(org.c, -f, -f);
    const cam = (g) => squircle(g, q.x, q.y, q.w, q.h, r);
    ctx.save();
    if (o.nivel !== null) { ctx.save(); ctx.beginPath(); ctx.rect(-1e5, -1e5, 2e5, 2e5); // recorta o miolo: a sombra não suja o vidro
      squircle(ctx, q.x, q.y, q.w, q.h, r, { junta: true }); ctx.clip('evenodd'); sombra(ctx, cam, { nivel: o.nivel || 'media', cor: o.corSombra }); ctx.restore(); }
    cam(ctx); ctx.clip(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(b.c, a.x, a.y); ctx.restore();
    ctx.fillStyle = tinta; ctx.fillRect(q.x, q.y, q.w, q.h);
    // brilho conforme o ângulo da borda, luz a -60 graus
    const an = -PI / 3, R = Math.hypot(q.w, q.h) / 2, cx = q.x + q.w / 2, cy = q.y + q.h / 2;
    const gr = ctx.createLinearGradient(cx + Math.cos(an) * R, cy + Math.sin(an) * R, cx - Math.cos(an) * R, cy - Math.sin(an) * R);
    gr.addColorStop(0, `rgba(255,255,255,${luz})`); gr.addColorStop(0.45, `rgba(255,255,255,${luz * 0.12})`); gr.addColorStop(0.6, `rgba(255,255,255,${luz * 0.12})`); gr.addColorStop(1, `rgba(255,255,255,${luz * 0.6})`);
    ctx.strokeStyle = gr; ctx.lineWidth = o.fio || 3; cam(ctx); ctx.stroke();
    ctx.restore(); solta(org); solta(b);
  }

  /* ───────── interface ───────── */
  // Escala de um botão apertado em tp e solto em tp+segura
  const aperto = (t, tp, o = {}) => trilha(t, 1, [[tp, o.fundo || 0.95, mola({ duration: 0.2 })], [tp + (o.segura || 0.12), 1, vivo(0.4)]]);

  // Ponta da seta em (x,y). tipo 'seta' | 'cruz'
  function cursor(ctx, x, y, o = {}) {
    const k = (o.tamanho || 64) / 24, s = o.escala || 1;
    ctx.save(); ctx.globalAlpha *= o.alfa === undefined ? 1 : o.alfa; ctx.translate(x, y); ctx.scale(k * s, k * s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (o.tipo === 'cruz') {
      const X = () => { ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.moveTo(0, -9); ctx.lineTo(0, 9); };
      ctx.strokeStyle = o.contorno || '#fff'; ctx.lineWidth = 3; X(); ctx.stroke(); ctx.strokeStyle = o.cor || '#111'; ctx.lineWidth = 1.3; X(); ctx.stroke();
    } else {
      const S = (g) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 17.2); g.lineTo(3.9, 13.5); g.lineTo(6.5, 19.6); g.lineTo(9.3, 18.4); g.lineTo(6.7, 12.4); g.lineTo(12.1, 12.1); g.closePath(); };
      sombra(ctx, S, { camadas: [[1.2, 3, 0.35]], cor: o.corSombra });
      ctx.strokeStyle = o.contorno || '#fff'; ctx.lineWidth = 2.4; S(ctx); ctx.stroke(); ctx.fillStyle = o.cor || '#111'; ctx.fill();
    }
    ctx.restore();
  }
  // Posição do cursor. pontos: [[t0,x,y,mola?], ...]; o 1º é onde ele começa
  const caminho = (t, pontos, m = suave(0.7)) => {
    const [p0, ...r] = pontos;
    return { x: trilha(t, p0[1], r.map((p) => [p[0], p[1], p[3]]), m), y: trilha(t, p0[2], r.map((p) => [p[0], p[2], p[3]]), m) };
  };
  // Contorno tracejado. o.marcha: px/s das formiguinhas (0 = parado)
  function tracejado(ctx, q, t, o = {}) {
    if (q.w < 1 || q.h < 1) return;
    const tr = o.traco || [18, 12];
    ctx.save(); ctx.globalAlpha *= o.alfa === undefined ? 1 : o.alfa;
    squircle(ctx, q.x, q.y, q.w, q.h, Math.min(q.r || 0, q.w / 2, q.h / 2));
    if (o.fundo) { ctx.fillStyle = o.fundo; ctx.fill(); }
    ctx.strokeStyle = o.cor || '#C98A42'; ctx.lineWidth = o.linha || 4; ctx.lineCap = o.ponta || 'butt';
    ctx.setLineDash(tr); ctx.lineDashOffset = -((t * (o.marcha || 0)) % (tr[0] + tr[1])); ctx.stroke(); ctx.restore();
  }
  /* Cursor que arrasta de 'de' até 'ate' e cria o retângulo. t global; o.em início, o.dur duração do arraste.
   * Só calcula. Devolve {q, cursor:{x,y,escala}, p, pronto}. Desenha com tracejado() e cursor(). */
  function arrasta(t, de, ate, o = {}) {
    const em = o.em || 0, dur = o.dur || 0.8, p = (o.curva || curva.apple)(fase(t, em, dur));
    const x = mistura(de[0], ate[0], p), y = mistura(de[1], ate[1], p);
    return {
      q: { x: Math.min(de[0], x), y: Math.min(de[1], y), w: Math.abs(x - de[0]), h: Math.abs(y - de[1]), r: o.r || 0 },
      cursor: { x, y, escala: trilha(t, 1, [[em - 0.1, 0.9, suave(0.2)], [em + dur, 1, vivo(0.35)]]) }, p, pronto: t >= em + dur,
    };
  }
  // Pílula com texto. (x,y) é o centro. Devolve {x,y,w,h,r}
  function pilula(ctx, str, x, y, o = {}) {
    o = { tamanho: 44, peso: 600, fundo: '#1d1d1f', cor: '#fff', tracking: -0.01, escala: 1, nivel: null, ...o };
    ctx.save(); poeFonte(ctx, o); const lt = ctx.measureText(str).width; ctx.restore();
    const h = o.h || o.tamanho * 2.1, ic = o.icone ? o.tamanho * 1.35 : 0, w = o.w || lt + ic + h * 0.95;
    ctx.save(); ctx.globalAlpha *= o.alfa === undefined ? 1 : o.alfa; ctx.translate(x, y); ctx.scale(o.escala, o.escala);
    const cam = (g) => squircle(g, -w / 2, -h / 2, w, h, h / 2);
    if (o.nivel) sombra(ctx, cam, { nivel: o.nivel, cor: o.corSombra });
    ctx.fillStyle = o.fundo; cam(ctx); ctx.fill();
    if (o.borda) { ctx.strokeStyle = o.borda; ctx.lineWidth = o.linha || 2; cam(ctx); ctx.stroke(); }
    if (o.icone) { ctx.save(); ctx.translate(-(lt + ic) / 2 + o.tamanho / 2, 0); ctx.fillStyle = ctx.strokeStyle = o.cor; o.icone(ctx, o.tamanho); ctx.restore(); }
    pintaGlifo(ctx, str, -(lt + ic) / 2 + ic, o.tamanho * 0.355, 0, 0, o.cor, o);
    ctx.restore(); return { x: x - w / 2, y: y - h / 2, w, h, r: h / 2 };
  }
  // Janela. o.conteudo(ctx, area) desenha dentro, já cortado. Devolve a área útil
  function janela(ctx, q, o = {}) {
    o = { titulo: '', barra: 72, fundo: '#fff', fundoBarra: null, cor: 'rgba(0,0,0,.6)', divisa: 'rgba(0,0,0,.08)', botoes: 'rgba(0,0,0,.14)', nivel: 'alta', ...o };
    const area = { x: q.x, y: q.y + o.barra, w: q.w, h: q.h - o.barra };
    cartao(ctx, { r: 32, ...q }, {
      nivel: o.nivel, corSombra: o.corSombra, fundo: o.fundo, borda: o.borda || 'rgba(0,0,0,.08)', linha: 1.5, alfa: o.alfa,
      conteudo: (g) => {
        if (o.fundoBarra) { g.fillStyle = o.fundoBarra; g.fillRect(q.x, q.y, q.w, o.barra); }
        if (o.conteudo) { g.save(); g.beginPath(); g.rect(area.x, area.y, area.w, area.h); g.clip(); o.conteudo(g, area); g.restore(); }
        if (o.divisa) { g.fillStyle = o.divisa; g.fillRect(q.x, q.y + o.barra - 1.5, q.w, 1.5); }
        if (o.botoes) { const c = Array.isArray(o.botoes) ? o.botoes : [o.botoes, o.botoes, o.botoes], u = o.barra / 72; c.forEach((cor, i) => { g.fillStyle = cor; g.beginPath(); g.arc(q.x + (38 + i * 32) * u, q.y + o.barra / 2, 10 * u, 0, TAU); g.fill(); }); }
        if (o.titulo) { const f = { tamanho: o.barra * 0.36, peso: 600, fonte: o.fonte, tracking: -0.01 }; g.save(); poeFonte(g, f); const w = g.measureText(o.titulo).width; g.restore(); pintaGlifo(g, o.titulo, q.x + (q.w - w) / 2, q.y + o.barra / 2 + f.tamanho * 0.355, 0, 0, o.cor, f); }
      },
    });
    return area;
  }
  // Texto fixo sobre cartão que passa, como nas páginas do apple.com. p = 0 (entrou embaixo) a 1 (saiu em cima)
  const paralaxe = (p, d = 250) => ({ y: mistura(d, -d, p), alfa: p < 0.5 ? limita((p - 0.25) * 4) : limita((0.75 - p) * 4) });

  return {
    config, limita, mistura, fase, bezier, curva, mola, suave, vivo, saltitante, molas, trilha, projeta,
    subquadros, squircle, sombra, NIVEIS, cartao, morph, mede, texto, ENTRADAS, poeFonte, numeros, rolo,
    desfoqueProgressivo, vidro, aperto, cursor, caminho, tracejado, arrasta, pilula, janela, paralaxe,
  };
});
