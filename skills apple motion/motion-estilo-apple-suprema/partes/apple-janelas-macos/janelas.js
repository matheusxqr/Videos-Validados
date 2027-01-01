// janelas.js: janelas de computador em Canvas 2D puro. Tudo é função do tempo, em segundos.
// Medido no filme do MacBook Air M5 e do Mac Studio (apple.com, 2026). Desenho próprio, sem peça da Apple.
(function (raiz) {
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, p) => a + (b - a) * p;
  const E = {
    outQuad: p => 1 - (1 - p) ** 2,
    outCubic: p => 1 - (1 - p) ** 3,
    outExpo: p => (p >= 1 ? 1 : (1 - 2 ** (-10 * p)) / (1 - 2 ** -10)),
    inQuad: p => p * p,
    suave: p => p * p * (3 - 2 * p),
  };
  const prog = (t, ini, dur, e = p => p) => e(cl((t - ini) / dur));
  const COR = { papel: '#F6F0E9', noite: '#2B180A', latao: '#C98A42', cobre: '#A95821', branco: '#FFFDFA', linha: 'rgba(43,24,10,.12)' };
  const FONTE = '"Inter Display"';

  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }

  // Janela limpa: barra de título fina, três botões da mesma cor, conteúdo livre.
  function janela(c, x, y, w, h, o = {}) {
    const r = o.raio ?? 28, barra = o.barra ?? 72;
    c.save();
    if (o.sombra !== false) { c.shadowColor = 'rgba(43,24,10,.22)'; c.shadowBlur = 70; c.shadowOffsetY = 28; }
    rr(c, x, y, w, h, r); c.fillStyle = o.fundo ?? COR.branco; c.fill();
    c.restore();
    c.save(); rr(c, x, y, w, h, r); c.clip();
    c.fillStyle = o.corBarra ?? '#EFE6DB'; c.fillRect(x, y, w, barra);
    c.fillStyle = o.corBotao ?? 'rgba(43,24,10,.22)';
    for (let i = 0; i < 3; i++) { rr(c, x + 28 + i * 34, y + barra / 2 - 10, 20, 20, 10); c.fill(); }
    if (o.titulo) {
      c.fillStyle = 'rgba(43,24,10,.62)'; c.font = `600 28px ${FONTE}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(o.titulo, x + w / 2, y + barra / 2 + 1);
    }
    if (o.dentro) { c.save(); c.translate(x, y + barra); o.dentro(c, w, h - barra); c.restore(); }
    c.restore();
    rr(c, x + 1, y + 1, w - 2, h - 2, r); c.strokeStyle = COR.linha; c.lineWidth = 2; c.stroke(); // separa janela clara de fundo claro
  }

  // GENIE. img = canvas já pintado com a janela. p: 0 guardada no ponto (px,py), 1 aberta em x,y,w,h.
  // O topo chega antes; a base fica presa no ponto e abre por último; as laterais fazem um S.
  function genie(c, img, x, y, w, h, px, py, p, passo = 3) {
    if (p <= 0) return;
    if (p >= 1) { c.drawImage(img, x, y, w, h); return; }
    const sobe = E.outCubic(cl(p / 0.62)), solta = E.suave(cl((p - 0.38) / 0.62));
    const topo = mix(py, y, sobe), base = mix(py, y + h, solta), alt = base - topo;
    if (alt < 1) return;
    const boca = 0.035;                       // largura presa no ponto, em fração da janela
    for (let Y = topo; Y < base; Y += passo) {
      const v = (Y - topo) / alt;
      const s = E.suave(cl((Y - y) / Math.max(1, py - y))) * (1 - solta); // quanto esta linha está puxada
      const larg = mix(w, w * boca, s), cx = mix(x + w / 2, px, s);
      const sy = v * img.height, sh = Math.max(1, (passo / alt) * img.height);
      c.drawImage(img, 0, sy, img.width, Math.min(sh, img.height - sy), cx - larg / 2, Y, larg, passo + 0.6);
    }
  }
  const GENIE_ABRE = 0.42, GENIE_FECHA = 0.33;                      // s, medidos
  const genieAbre = (t, ini) => prog(t, ini, GENIE_ABRE);
  const genieFecha = (t, ini) => 1 - prog(t, ini, GENIE_FECHA);
  // Cascata: janela i começa a guardar em ini + i*0.27 (nova a cada 0,25 a 0,33 s no filme).
  const cascata = (t, ini, i, cada = 0.27) => genieFecha(t, ini + i * cada);

  // TROCA DE MESA: 0 mostra A, 1 mostra B. 0,58 s, sai rápido e assenta longo, 1 quadro de arranque.
  function trocaMesa(t, ini, dur = 0.58) {
    const p = cl((t - ini) / dur), a = 0.07;
    return p < a ? E.outCubic(a) * (p / a) ** 2 : E.outCubic(p);
  }

  // VISÃO GERAL: todas as janelas encolhem pra grade, seguram e voltam. Filme: 0,17 / 0,42 / 0,17 s.
  // Em reel usa ida e volta de 0,26 s (adaptação: 0,17 em tela vertical lê como corte).
  function visaoGeral(t, ini, ida = 0.26, segura = 0.42, volta = 0.26) {
    return prog(t, ini, ida, E.outCubic) - prog(t, ini + ida + segura, volta, E.outCubic);
  }
  const entre = (a, b, p) => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), w: mix(a.w, b.w, p), h: mix(a.h, b.h, p) });

  // DIGITAÇÃO com ritmo de gente: 0,07 s por letra, 0,12 s a mais no espaço. Devolve quantas letras aparecem.
  function digitado(texto, t, ini, letra = 0.07, espaco = 0.12) {
    let h = ini, n = 0;
    for (const ch of texto) { h += letra; if (t < h) break; n++; if (ch === ' ') h += espaco; }
    return n;
  }
  const fimDigitacao = (texto, ini, letra = 0.07, espaco = 0.12) =>
    ini + texto.length * letra + (texto.match(/ /g) || []).length * espaco;
  // Cursor de texto: aceso enquanto digita, depois pisca a cada 0,5 s.
  const cursorAceso = (t, fim) => t < fim || Math.floor((t - fim) / 0.5) % 2 === 1;

  // SELEÇÃO: retângulo claro que cresce da esquerda pra direita atrás da palavra. 0,25 s.
  function selecao(c, x, base, larg, corpo, p, cor = 'rgba(201,138,66,.38)') {
    if (p <= 0) return;
    c.fillStyle = cor; c.fillRect(x, base - corpo * 0.92, larg * p, corpo * 1.2);
  }

  // LINHA DO TEMPO de edição. Cada clipe {trilha, ini, dur, nome, cor} em segundos do projeto.
  // zoom = px por segundo; meio = segundo que fica no centro da tela; agulha = segundo da agulha.
  function linhaDoTempo(c, o) {
    const { clipes, x = 0, y = 700, larg = 1080, zoom = 200, meio = 2, agulha = 2, t = 1e9, altura = 128, vao = 16 } = o;
    const esc = o.escala ?? 1, A = altura * esc, G = vao * esc, X = s => x + larg / 2 + (s - meio) * zoom;
    c.save(); c.beginPath(); c.rect(x, 0, larg, 1920); c.clip();
    clipes.forEach((k, i) => {
      const nasce = k.nasce ?? i * 0.083, q = prog(t, nasce, 0.17, E.outCubic); // um clipe a cada 0,083 s
      if (t < nasce) return;
      const cx = X(k.ini), cw = k.dur * zoom - Math.max(2, 6 * esc), cy = y + k.trilha * (A + G) + (1 - q) * 26 * esc;
      if (cx > x + larg || cx + cw < x || cw < 1) return;
      c.globalAlpha = cl((t - nasce) / 0.05 + 0.4);
      rr(c, cx, cy, cw, A, Math.max(3, 16 * esc)); c.fillStyle = k.cor ?? COR.latao; c.fill();
      if (k.onda && esc > 0.4) {                       // onda de som parada, desenhada por função fixa
        c.fillStyle = 'rgba(43,24,10,.28)';
        for (let u = 10; u < cw - 10; u += 7) {
          const a = (0.25 + 0.75 * Math.abs(Math.sin(u * 0.071 + i) * Math.sin(u * 0.023 + 2 * i))) * A * 0.42;
          c.fillRect(cx + u, cy + A - 12 - a, 4, a);
        }
      }
      if (k.nome && cw > 120 && esc > 0.4) {
        c.fillStyle = k.corTexto ?? COR.noite; c.font = `600 ${30 * esc}px ${FONTE}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
        c.save(); c.beginPath(); c.rect(cx, cy, cw - 12, A); c.clip(); c.fillText(k.nome, cx + 20 * esc, cy + 42 * esc); c.restore();
      }
    });
    c.globalAlpha = 1;
    if (o.mostraAgulha !== false) {
      const ax = X(agulha); c.fillStyle = o.corAgulha ?? COR.cobre;
      c.fillRect(ax - 2, y - 60, 4, (A + G) * (o.trilhas ?? 3) + 80);
      rr(c, ax - 16, y - 96, 32, 44, 9); c.fill();
    }
    c.restore();
  }
  // Recuo da linha do tempo: a escala cai em log, quase tudo nos primeiros 0,1 s, assenta em 0,35 s.
  const recuoZoom = (t, ini, de, para, dur = 0.42) => Math.exp(mix(Math.log(de), Math.log(para), prog(t, ini, dur, E.outCubic)));

  // CAMPO VIRA BALÃO (filme do MacBook Neo, 186,17 a 186,60 s). Apertou enviar: o campo encolhe pra direita
  // levando o próprio texto, chega a 0,8 do tamanho em 0,25 s e assenta em 1 nos 0,18 s seguintes.
  // campo e balao = {x,y,w,h}; corpo = tamanho da letra no balão pronto.
  function campoViraBalao(c, t, ini, campo, balao, texto, corpo, o = {}) {
    const a = prog(t, ini, 0.25, E.suave), z = mix(0.8, 1, prog(t, ini + 0.25, 0.18, E.outCubic));
    const dir = balao.x + balao.w, meio = balao.y + balao.h / 2;
    const fim = { x: dir - balao.w * z, y: meio - (balao.h * z) / 2, w: balao.w * z, h: balao.h * z };
    const r = entre(campo, fim, a), cheio = t >= ini;
    rr(c, r.x, r.y, r.w, r.h, r.h / 2); c.fillStyle = cheio ? (o.cor ?? COR.cobre) : (o.corCampo ?? COR.branco); c.fill();
    if (!cheio) { c.strokeStyle = COR.linha; c.lineWidth = 3; c.stroke(); }
    c.save(); rr(c, r.x, r.y, r.w, r.h, r.h / 2); c.clip();
    const k = mix(corpo, corpo * z, a);
    c.fillStyle = cheio ? '#FFFDFA' : COR.noite; c.font = `500 ${k}px ${FONTE}`; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(texto, mix(campo.x + 40, fim.x + (fim.w - c.measureText(texto).width) / 2, a), r.y + r.h / 2 + 2); c.restore();
  }

  // CAIXA QUE CRESCE COM O TEXTO (filme do Mac Studio, 44,79 a 45,63 s). A altura segue o número de linhas,
  // com atraso macio de 0,12 s por linha. linhas = texto já quebrado; letra = s por letra.
  function caixaQueCresce(c, linhas, t, ini, o = {}) {
    const { x = 80, y = 860, w = 920, corpo = 52, entrelinha = 1.35, margem = 52, letra = 0.03 } = o;
    let h0 = ini, h = corpo * entrelinha; const nasce = linhas.map(l => { const q = h0; h0 += l.length * letra; return q; });
    nasce.forEach((n, i) => { if (i) h += corpo * entrelinha * prog(t, n - 0.06, 0.12, E.outCubic); });
    const alt = h + margem * 2, topo = y - alt / 2;      // cresce pros dois lados: o centro não sai do lugar
    c.save(); c.shadowColor = 'rgba(43,24,10,.16)'; c.shadowBlur = 60; c.shadowOffsetY = 20;
    rr(c, x, topo, w, alt, 44); c.fillStyle = o.fundo ?? COR.branco; c.fill(); c.restore();
    c.font = `500 ${corpo}px ${FONTE}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    linhas.forEach((l, i) => {
      const n = cl(Math.floor((t - nasce[i]) / letra), 0, l.length); if (t < nasce[i]) return;
      const by = topo + margem + corpo * (0.98 + i * entrelinha), s = l.slice(0, n);
      c.fillStyle = COR.noite; c.fillText(s, x + margem, by);
      const ativa = i === linhas.length - 1 ? true : t < nasce[i + 1];
      if (ativa && cursorAceso(t, h0)) { const lx = x + margem + c.measureText(s).width + 6; c.fillStyle = COR.latao; c.fillRect(lx, by - corpo * 0.82, 5, corpo * 1.04); }
    });
    return h0;                                            // instante em que termina de digitar
  }

  const api = { campoViraBalao, caixaQueCresce, cl, mix, prog, E, COR, rr, janela, genie, genieAbre, genieFecha, cascata, trocaMesa, visaoGeral, entre,
    digitado, fimDigitacao, cursorAceso, selecao, linhaDoTempo, recuoZoom, GENIE_ABRE, GENIE_FECHA };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Janelas = api;
})(typeof window !== 'undefined' ? window : globalThis);
