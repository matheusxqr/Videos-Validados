// overlap.js: overlap, stagger, texto cinético, ambiente e transições.
// Módulo ES sem dependências. Tudo é função pura de t (segundos): sem Date, sem Math.random.
// Unidades: segundos e px de um quadro 1080x1920 (escale por W/1080).
// Os valores padrão vêm da medição do reel de referência; ver ../3-overlap.md.

export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, p) => a + (b - a) * p;
export const prog = (t, t0, dur) => (dur <= 0 ? (t >= t0 ? 1 : 0) : clamp((t - t0) / dur));
export const q = (frames, fps = 30) => frames / fps;

export function bezier(x1, y1, x2, y2) {
  const c = (a, b, s) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  return p => {
    p = clamp(p);
    if (p === 0 || p === 1) return p;
    let lo = 0, hi = 1, s = p;
    for (let i = 0; i < 30; i++) { s = (lo + hi) / 2; if (c(x1, x2, s) < p) lo = s; else hi = s; }
    return c(y1, y2, s);
  };
}
export const EASE = {
  entra: bezier(0.16, 1, 0.3, 1),     // chega rápido e assenta
  sai: bezier(0.55, 0, 1, 0.45),      // acelera para fora
  move: bezier(0.65, 0, 0.35, 1),     // vai de A a B
  passa: bezier(0.34, 1.4, 0.64, 1),  // passa um pouco e volta
  linear: p => clamp(p),
};
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- 1. Stagger ---------- */

// Atraso (s) de cada um dos n itens. `total` limita o espalhamento (listas longas não arrastam).
// from: 'inicio' | 'fim' | 'centro' | 'bordas' | 'sorteio' | índice
export function stagger(n, { passo = 0.05, total = 0.5, de = 'inicio', t0 = 0, semente = 1 } = {}) {
  if (n <= 0) return [];
  let ordem;
  const meio = (n - 1) / 2;
  if (de === 'fim') ordem = i => n - 1 - i;
  else if (de === 'centro') ordem = i => Math.abs(i - meio) - (meio % 1);
  else if (de === 'bordas') ordem = i => Math.floor(meio) - (Math.abs(i - meio) - (meio % 1));
  else if (de === 'sorteio') {
    const r = [...Array(n).keys()].sort((a, b) => hash(a + semente * 101) - hash(b + semente * 101));
    ordem = i => r.indexOf(i);
  } else if (typeof de === 'number') ordem = i => Math.abs(i - de);
  else ordem = i => i;
  const o = [...Array(n).keys()].map(ordem);
  const max = Math.max(...o);
  const s = max > 0 ? Math.min(passo, total / max) : 0;
  return o.map(k => t0 + k * s);
}

// Grade linha a linha; a ordem é a distância ao ponto de origem [col, lin].
export function staggerGrade(cols, lins, { passo = 0.04, total = 0.5, origem = [0, 0], t0 = 0 } = {}) {
  const d = [];
  for (let l = 0; l < lins; l++) for (let c = 0; c < cols; c++) d.push(Math.hypot(c - origem[0], l - origem[1]));
  const max = Math.max(...d, 1e-9);
  const esp = Math.min(passo * max, total);
  return d.map(v => t0 + (v / max) * esp);
}

/* ---------- 2. Cronograma ---------- */

// cenas: [{id, inicio}] (inicio = quando a FALA do bloco começa) e `fim` do vídeo.
// A troca começa `antes` segundos antes da fala; a nova entra `overlap` s antes de a antiga sumir.
export function cronograma(cenas, fim, { saida = 0.27, entrada = 0.33, overlap = 4 / 30, antes = 0.15 } = {}) {
  const cortes = cenas.map((c, i) => (i === 0 ? c.inicio : Math.max(0, c.inicio - antes)));
  return cenas.map((c, i) => {
    const proximo = i + 1 < cenas.length ? cortes[i + 1] : fim;
    const sai = i + 1 < cenas.length ? [proximo, proximo + saida] : [fim, fim];
    const ini = i === 0 ? cortes[0] : cortes[i] + Math.max(0, saida - overlap);
    return { id: c.id, fala: c.inicio, inicio: ini, fim: sai[1], entra: [ini, ini + entrada], sai };
  });
}

// Cenas visíveis em t, da mais antiga para a mais nova, com pe (entrada) e ps (saída) de 0 a 1.
export function cenasEm(plano, t) {
  return plano
    .filter(c => t >= c.inicio && (t < c.fim || c.sai[0] === c.sai[1]))
    .map(c => ({
      id: c.id,
      local: t - c.inicio,
      pe: prog(t, c.entra[0], c.entra[1] - c.entra[0]),
      ps: c.sai[1] > c.sai[0] ? prog(t, c.sai[0], c.sai[1] - c.sai[0]) : 0,
    }));
}

// eventos: tempos (s) em que algo NOVO acontece. Devolve buracos e densidade.
export function auditar(eventos, dur, { maxBuraco = 0.8, janela = 2 } = {}) {
  const e = [...eventos].sort((a, b) => a - b);
  const pts = [0, ...e, dur];
  const buracos = [];
  for (let i = 1; i < pts.length; i++) if (pts[i] - pts[i - 1] > maxBuraco + 1e-9) buracos.push([pts[i - 1], pts[i]]);
  const janelas = [];
  for (let a = 0; a < dur - 1e-9; a += janela) {
    const w = Math.min(janela, dur - a);
    janelas.push({ de: a, porSegundo: e.filter(x => x >= a && x < a + w).length / w });
  }
  return { porSegundo: e.length / dur, buracos, janelas };
}

// Trechos sem movimento. `difs` = diferença média entre quadros vizinhos (0-255), medida no render.
export function trechosParados(difs, { fps = 30, limiar = 0.3, minimo = 0.5 } = {}) {
  const r = [];
  let ini = -1;
  for (let i = 0; i <= difs.length; i++) {
    const parado = i < difs.length && difs[i] < limiar;
    if (parado && ini < 0) ini = i;
    if (!parado && ini >= 0) {
      if ((i - ini) / fps >= minimo) r.push({ de: ini / fps, ate: i / fps });
      ini = -1;
    }
  }
  return r;
}

/* ---------- 3. Texto cinético ---------- */

const semAnterior = { alfa: 0, dy: 0, blur: 0, escala: 1 };
function pose(t, t0, dur, { sobe, blur, deEscala, ease }) {
  if (t < t0) return { ...semAnterior, dy: sobe, blur, escala: deEscala };
  const p = prog(t, t0, dur), e = ease(p);
  return { alfa: clamp(p / 0.6), dy: sobe * (1 - e), blur: blur * (1 - clamp(e)), escala: lerp(deEscala, 1, e) };
}

// Uma entrada por letra. Espaço não gasta passo (sem pausa extra entre palavras).
export function textoPorLetra(t, texto, { t0 = 0, passo = 0.02, total = 0.55, dur = 0.17, sobe = 28, blur = 10, deEscala = 1, ease = EASE.entra, de = 'inicio' } = {}) {
  const chars = Array.from(texto.normalize('NFC'));
  const visiveis = chars.filter(c => c.trim()).length;
  const at = stagger(visiveis, { passo, total, de, t0 });
  let k = 0, palavra = 0;
  return chars.map((ch, i) => {
    if (!ch.trim()) { palavra++; return { ch, i, palavra, t0: null, ...semAnterior }; }
    const inicio = at[k++];
    return { ch, i, palavra, t0: inicio, ...pose(t, inicio, dur, { sobe, blur, deEscala, ease }) };
  });
}

// Uma entrada por palavra. `tempos` (s, um por palavra) sincroniza com a fala.
export function textoPorPalavra(t, texto, { t0 = 0, passo = 0.09, total = 0.8, tempos, antes = 0.05, dur = 0.27, sobe = 32, blur = 10, deEscala = 0.96, ease = EASE.entra } = {}) {
  const ps = texto.trim().split(/\s+/);
  const at = tempos ? tempos.map(x => x - antes) : stagger(ps.length, { passo, total, t0 });
  return ps.map((palavra, i) => ({ palavra, i, t0: at[i], ...pose(t, at[i], dur, { sobe, blur, deEscala, ease }) }));
}

// Quando a transcrição só tem segmentos: reparte o intervalo pelo tamanho das palavras.
export function temposDeSegmento(texto, ini, fim) {
  const ps = texto.trim().split(/\s+/);
  const pesos = ps.map(p => p.length + 1);
  const soma = pesos.reduce((a, b) => a + b, 0);
  let acc = 0;
  return ps.map((_, i) => { const r = ini + ((fim - ini) * acc) / soma; acc += pesos[i]; return r; });
}

// Saída do bloco inteiro: sobe e desfoca, mais curta que a entrada.
export function saidaTexto(t, { t0, dur = 0.2, sobe = -40, blur = 14 }) {
  const e = EASE.sai(prog(t, t0, dur));
  return { alfa: 1 - e, dy: sobe * e, blur: blur * e, escala: 1 };
}

// Tempo mínimo para ler (BBC: 160 a 180 palavras por minuto, cerca de 0,33 a 0,375 s/palavra).
export const tempoLeitura = (texto, { porPalavra = 0.33, minimo = 0.8 } = {}) =>
  Math.max(minimo, texto.trim().split(/\s+/).length * porPalavra);

// Canvas 2D: desenha o resultado de textoPorLetra/textoPorPalavra, centrado em (cx, y).
export function desenharTexto(ctx, itens, cx, y, { cor = '#0F1B43', destaque = {}, fora } = {}) {
  const porPalavra = itens.length && itens[0].palavra !== undefined && typeof itens[0].palavra === 'string';
  const pecas = itens.map(it => (porPalavra ? it.palavra : it.ch));
  const inteiro = pecas.join(porPalavra ? ' ' : '');
  ctx.save();
  ctx.textAlign = 'left';
  const x0 = cx - ctx.measureText(inteiro).width / 2;
  let antes = '';
  itens.forEach((it, k) => {
    const s = fora ? { alfa: it.alfa * fora.alfa, dy: it.dy + fora.dy, blur: Math.max(it.blur, fora.blur), escala: it.escala } : it;
    const x = x0 + ctx.measureText(antes).width; // prefixo preserva o kerning
    antes += pecas[k] + (porPalavra ? ' ' : '');
    if (s.alfa <= 0.001) return;
    const w = ctx.measureText(pecas[k]).width;
    ctx.save();
    ctx.globalAlpha *= s.alfa;
    ctx.filter = s.blur > 0.25 ? `blur(${s.blur.toFixed(2)}px)` : 'none';
    ctx.translate(x + w / 2, y + s.dy);
    ctx.scale(s.escala, s.escala);
    ctx.fillStyle = destaque[porPalavra ? it.i : it.palavra] || cor; // destaque = {índiceDaPalavra: cor}
    ctx.fillText(pecas[k], -w / 2, 0);
    ctx.restore();
  });
  ctx.restore();
}

/* ---------- 4. Follow through e movimento secundário ---------- */

// Parte que segue o corpo com atraso: fn é a pose do corpo em função de t.
export const seguir = (fn, t, atraso = 2 / 30) => fn(t - atraso);
// Cadeia (rabo, rastro, itens presos): n valores, cada um um pouco mais atrasado.
export const cadeia = (fn, t, n, atraso = 1.5 / 30) => Array.from({ length: n }, (_, i) => fn(t - i * atraso));

// Oscilação amortecida depois da chegada (some sozinha). Somar em posição, escala ou giro.
export function assentar(t, chegada, { amp = 14, freq = 2.6, decai = 9 } = {}) {
  const x = t - chegada;
  return x <= 0 ? 0 : amp * Math.exp(-decai * x) * Math.sin(2 * Math.PI * freq * x);
}

// Arrasto: inclinação proporcional à velocidade do corpo, contrária ao movimento (radianos).
export function arrasto(posX, t, { k = 0.00006, max = 0.12, atraso = 1 / 30, h = 1 / 240 } = {}) {
  const u = t - atraso;
  const v = (posX(u + h) - posX(u - h)) / (2 * h);
  return clamp(-k * v, -max, max);
}

// Cartão entra, conteúdo chega depois (título, linhas, detalhe).
export function cartaoComFilhos(t, t0, nFilhos, { dur = 0.4, dx = 520, atrasoFilho = 0.12, passo = 0.07 } = {}) {
  const x = u => dx * (1 - EASE.entra(prog(u, t0, dur)));
  return {
    cartao: { x: x(t), alfa: prog(t, t0, dur * 0.4), giro: arrasto(x, t) },
    filhos: stagger(nFilhos, { passo, t0: t0 + atrasoFilho }).map(a => {
      const e = EASE.entra(prog(t, a, 0.35));
      return { x: x(t) + 40 * (1 - e), alfa: prog(t, a, 0.15), enche: EASE.move(prog(t, a + 0.1, 0.6)) };
    }),
  };
}

/* ---------- 5. Ambiente: nada parado ---------- */

// Ajusta o período para caber um número inteiro de vezes no vídeo (loop sem salto).
export const periodoDeLoop = (periodo, L) => (L ? L / Math.max(1, Math.round(L / periodo)) : periodo);
export const tempoEmLoop = (t, L) => ((t % L) + L) % L;

export function respirar(t, { amp = 0.012, periodo = 3.2, fase = 0, loop } = {}) {
  return 1 + amp * Math.sin((2 * Math.PI * t) / periodoDeLoop(periodo, loop) + fase);
}

// Deriva orgânica: duas senoides por eixo, fase tirada da semente. |x| <= amp, |y| <= amp.
export function flutuar(t, { amp = 12, periodo = 4, semente = 1, loop } = {}) {
  const w = m => (2 * Math.PI) / periodoDeLoop(periodo / m, loop);
  const eixo = k => amp * (0.7 * Math.sin(w(1) * t + 6.283 * hash(semente + k)) + 0.3 * Math.sin(w(1.7) * t + 6.283 * hash(semente + k + 7)));
  return { x: eixo(0), y: eixo(1) };
}

export function orbitar(t, { cx = 0, cy = 0, rx = 200, ry = 70, periodo = 8, fase = 0, loop } = {}) {
  const a = (2 * Math.PI * t) / periodoDeLoop(periodo, loop) + fase;
  return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a), frente: Math.sin(a) > 0 };
}

// Zoom lento durante a espera (composto: velocidade relativa constante).
export const empurrao = (t, t0, { porSegundo = 0.025, max = 1.12 } = {}) => Math.min(max, (1 + porSegundo) ** Math.max(0, t - t0));

// Camadas: velocidade de pico em px/s a 1080 de largura (medido no reel: ~75 na bola, ~9 no cartão).
export const CAMADAS = {
  fundo:   { amp: 30, periodo: 9, blur: 0 },
  foco:    { amp: 6, periodo: 4.5, blur: 0 },
  frente:  { amp: 60, periodo: 5, blur: 8 },
};
export function parallax(t, camada = 'foco', { semente = 1, loop } = {}) {
  const c = CAMADAS[camada];
  return { ...flutuar(t, { amp: c.amp, periodo: c.periodo, semente, loop }), blur: c.blur };
}

/* ---------- 6. Foco: um por vez ---------- */

// alvos: [{id, t}] em ordem de fala. Devolve o peso 0..1 de cada um (soma 1 depois do primeiro).
export function focoEm(alvos, t, { troca = 0.2 } = {}) {
  const pesos = Object.fromEntries(alvos.map(a => [a.id, 0]));
  alvos.forEach(a => {
    const p = EASE.move(prog(t, a.t, troca));
    if (p <= 0) return;
    for (const k in pesos) pesos[k] *= 1 - p;
    pesos[a.id] += p;
  });
  return pesos;
}
export const estiloFoco = w => ({ escala: lerp(1, 1.05, w), alfa: lerp(0.55, 1, w), dy: -8 * w });

/* ---------- 7. Transições ---------- */

const P = (o = {}) => ({ x: 0, y: 0, escala: 1, alfa: 1, blur: 0, clip: null, ...o });
export const lerpRet = (a, b, p) => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p), r: lerp(a.r || 0, b.r || 0, p) });

// Cada transição: (p 0..1, ctx) => { a: pose da cena que sai, b: pose da que entra, ordem, forma? }
export const TRANSICOES = {
  // câmera contínua: as duas andam juntas, então a tela nunca esvazia
  empurrar(p, { W, H, dir = 'esquerda' }) {
    const e = EASE.move(p);
    const [vx, vy] = { esquerda: [-1, 0], direita: [1, 0], cima: [0, -1], baixo: [0, 1] }[dir];
    return { a: P({ x: vx * W * e, y: vy * H * e }), b: P({ x: vx * W * (e - 1), y: vy * H * (e - 1) }), ordem: 'ab' };
  },
  // painel novo cobre por baixo; a antiga recua um pouco
  painel(p, { H }) {
    const e = EASE.entra(p);
    return { a: P({ escala: 1 - 0.06 * e, y: -H * 0.04 * e }), b: P({ y: H * (1 - e) }), ordem: 'ab' };
  },
  // mancha de cor vinda de um ponto (bola, botão, ícone). A forma é da cor da cena nova.
  portal(p, { W, H, x = W / 2, y = H / 2, r0 = 40, antecipa = 0.25 }) {
    const R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
    const r = p < antecipa
      ? r0 * (1 - 0.18 * Math.sin((Math.PI * p) / antecipa))
      : lerp(r0, R, EASE.move((p - antecipa) / (1 - antecipa)));
    const dentro = prog(p, 0.6, 0.4);
    return { a: P(), b: P({ alfa: p >= antecipa ? 1 : 0, clip: { x, y, r }, escala: lerp(0.92, 1, EASE.entra(dentro)) }), ordem: 'ab', forma: { x, y, r } };
  },
  // a cena inteira encolhe até virar um elemento da próxima (selo, ícone, botão)
  encolher(p, { W, H, para }) {
    const e = EASE.move(p);
    const ret = lerpRet({ x: 0, y: 0, w: W, h: H, r: 0 }, para, e);
    return { a: P({ clip: ret, alfa: 1 - prog(p, 0.7, 0.3) }), b: P({ alfa: prog(p, 0.15, 0.4), escala: lerp(1.08, 1, EASE.entra(p)) }), ordem: 'ba', forma: ret, fundoAntes: 'a' };
  },
  // elemento vira a cena/cartão seguinte; conteúdo velho some em 35%, novo entra depois
  morph(p, { de, para }) {
    const ret = lerpRet(de, para, EASE.move(p));
    return { a: P({ alfa: 1 - prog(p, 0, 0.35), clip: ret }), b: P({ alfa: prog(p, 0.3, 0.5), escala: lerp(0.92, 1, EASE.entra(prog(p, 0.3, 0.7))), clip: ret }), ordem: 'ab', forma: ret, fundoAntes: 'a' };
  },
  // corte com movimento contínuo: mesma velocidade dos dois lados do corte
  corteZoom(p, { forca = 0.18, blur = 16 }) {
    const antes = p < 0.5;
    const u = antes ? p * 2 : (p - 0.5) * 2;
    const k = antes ? u ** 3 : (1 - u) ** 3;
    return {
      a: P({ alfa: antes ? 1 : 0, escala: 1 + forca * u ** 3, blur: blur * k }),
      b: P({ alfa: antes ? 0 : 1, escala: 1 - forca * (1 - u) ** 3, blur: blur * k }),
      ordem: 'ab',
    };
  },
  // sai subindo e desfocando; a nova começa antes do fim
  sobeDesfoca(p, { H, sobrepor = 0.3 }) {
    const s = EASE.sai(prog(p, 0, 0.5 + sobrepor / 2));
    const e = EASE.entra(prog(p, 0.5 - sobrepor / 2, 0.5 + sobrepor / 2));
    return { a: P({ y: -0.05 * H * s, alfa: 1 - s, blur: 18 * s }), b: P({ y: 0.05 * H * (1 - e), alfa: e, blur: 18 * (1 - e) }), ordem: 'ab' };
  },
};

export function transicao(nome, t, { inicio = 0, dur = 0.3, W = 1080, H = 1920, ...o } = {}) {
  const p = prog(t, inicio, dur);
  return { p, ...TRANSICOES[nome](p, { W, H, ...o }) };
}

function caminho(ctx, c) {
  ctx.beginPath();
  if (c.w === undefined) ctx.arc(c.x, c.y, Math.max(0, c.r), 0, 7);
  else ctx.roundRect(c.x, c.y, c.w, c.h, Math.max(0, Math.min(c.r, c.w / 2, c.h / 2)));
}
// Canvas 2D. desenhaA/desenhaB desenham a cena em coordenadas W x H. `cor` pinta a forma (portal, morph, encolher).
export function desenharTransicao(ctx, tr, desenhaA, desenhaB, { W = 1080, H = 1920, cor } = {}) {
  for (const k of tr.ordem) {
    const s = tr[k];
    if (cor && tr.forma && k === (tr.fundoAntes || 'b')) { // forma na cor da cena nova
      ctx.save(); ctx.fillStyle = cor; caminho(ctx, tr.forma); ctx.fill(); ctx.restore();
    }
    if (s.alfa <= 0.001) continue;
    ctx.save();
    if (s.clip) { caminho(ctx, s.clip); ctx.clip(); }
    ctx.globalAlpha *= s.alfa;
    ctx.filter = s.blur > 0.25 ? `blur(${s.blur.toFixed(2)}px)` : 'none';
    ctx.translate(W / 2 + s.x, H / 2 + s.y);
    ctx.scale(s.escala, s.escala);
    ctx.translate(-W / 2, -H / 2);
    (k === 'a' ? desenhaA : desenhaB)(ctx);
    ctx.restore();
  }
}

/* ---------- 8. Direção de arte (cores e medidas tiradas do reel) ---------- */
export const ARTE = {
  claro: { centro: '#EFF3F7', borda: '#DBE1E9', texto: '#0F1B43', destaque: '#1D62E6' },
  azul: ['#3B93FD', '#247AF7', '#062BAE'],       // canto superior direito -> inferior esquerdo
  escuro: { fundo: '#030819', brilho: '#0C2C70' },
  larguraUtil: [0.65, 0.8],                       // fração da largura do quadro
  centroY: 0.45,                                  // centro óptico do bloco
  // sombra macia em camadas (luz de cima): [dy, blur, alfa] em px a 1080
  sombra: [[3, 6, 0.05], [12, 24, 0.07], [36, 72, 0.10]],
};
export function comSombra(ctx, desenha, { camadas = ARTE.sombra, rgb = '24,44,100' } = {}) {
  for (const [dy, blur, a] of camadas) {
    ctx.save();
    ctx.shadowOffsetY = dy; ctx.shadowBlur = blur; ctx.shadowColor = `rgba(${rgb},${a})`;
    desenha(ctx);
    ctx.restore();
  }
}
