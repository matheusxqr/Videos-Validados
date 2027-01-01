/* bento-numeros.js: 4 provas (50 clientes, 80 vídeos, 10 estilos, 2 anos), cada uma num componente diferente, e o bento final.
   Tudo é função pura do tempo: desenha(ctx, t) serve pra qualquer quadro, em qualquer ordem. 1080x1920.
   Navegador: <script src> e BentoNumeros.desenha(ctx, t). Node: require('./bento-numeros.js'). */
(function (raiz, fab) { if (typeof module === 'object' && module.exports) module.exports = fab(); else raiz.BentoNumeros = fab(); })(this, function () {
  const COR = { fundo: '#F6F0E9', cartao: '#FFFDFA', noite: '#2B180A', latao: '#C98A42', cobre: '#A95821', suave: '#8A7564', trilho: '#E9DED2' };
  const FONTE = '"Inter Display", "Inter", sans-serif';

  // ---------- tempo ----------
  const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mix = (a, b, p) => a + (b - a) * p;
  // mola sem quique; resp = "response" em segundos. 50% em 0,27*resp, 90% em 0,62*resp, 99% em 1,06*resp
  const mola = (t, resp) => { if (t <= 0) return 0; const w = 2 * Math.PI / resp; return 1 - (1 + w * t) * Math.exp(-w * t); };
  const sai = (t, d) => 1 - Math.pow(1 - lim(t / d), 3);                         // ease-out cúbico
  const vaivem = (t, d) => { const p = lim(t / d); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };

  // cubic-bezier igual ao do CSS; resolve x por bisseção
  function bez(x1, y1, x2, y2, p) { p = lim(p); if (p === 0 || p === 1) return p; const f = (a, b, s) => 3 * (1 - s) * (1 - s) * s * a + 3 * (1 - s) * s * s * b + s * s * s; let a = 0, b = 1; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (f(x1, x2, m) < p) a = m; else b = m; } return f(y1, y2, a); }
  const recuaApple = (t, d = 1.6) => bez(.17, .39, 0, .91, t / d);               // recuo pro bento, ajustado quadro a quadro no keynote de 09/2025 (AirPods: 2,47 s; iPhone 17: ~1,6 s)
  const barraApple = (t, d = .78) => bez(.54, .61, 0, .95, t / d);               // barra de gráfico, ajustada no keynote de 09/2024 (erro 0,1%)

  // ---------- desenho ----------
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function fonte(c, tam, peso = 600) { c.font = `${peso} ${tam}px ${FONTE}`; }
  function texto(c, s, x, y, tam, cor, peso = 600, alin = 'left') { fonte(c, tam, peso); c.fillStyle = cor; c.textAlign = alin; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); }
  function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; }

  /* Uma casa do odômetro. pos é contínuo: 4.3 = 30% do caminho entre o 4 e o 5. Janela com borda que some na cor do cartão. */
  function casa(c, x, base, tam, pos, cor, fundo) {
    const passo = tam * 1.06, topo = base - tam * .86, alt = tam * 1.0; fonte(c, tam, 700);
    const larg = c.measureText('0').width;
    c.save(); c.beginPath(); c.rect(x - 2, topo, larg + 4, alt); c.clip();
    c.fillStyle = cor; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const i0 = Math.floor(pos);
    for (let i = i0 - 1; i <= i0 + 2; i++) c.fillText(String(((i % 10) + 10) % 10), x + larg / 2, base + (pos - i) * -passo * -1);
    c.restore();
    const f = tam * .125; // 0,125 em em cima e embaixo, a máscara do NumberFlow
    let g = c.createLinearGradient(0, topo, 0, topo + f); g.addColorStop(0, fundo); g.addColorStop(1, rgba(fundo, 0)); c.fillStyle = g; c.fillRect(x - 3, topo - 1, larg + 6, f + 1);
    g = c.createLinearGradient(0, topo + alt - f, 0, topo + alt); g.addColorStop(0, rgba(fundo, 0)); g.addColorStop(1, fundo); c.fillStyle = g; c.fillRect(x - 3, topo + alt - f, larg + 6, f + 1);
    return larg;
  }
  // "+": entra depois, quando o número já está quase parado. Tipo menor, alinhado ao topo dos dígitos.
  function mais(c, x, base, tam, t, cor) { const p = mola(t, .42); if (p <= 0) return; c.save(); c.globalAlpha *= lim(t / .12); texto(c, '+', x + (1 - p) * -tam * .18, base - tam * .06, tam, cor, 600); c.restore(); }

  // O número começa encostado na margem e abre espaço pro "+" na mesma mola em que ele chega.
  function recuo(c, tam, t) { fonte(c, tam * .8, 600); return (c.measureText('+').width - tam * .04) * mola(t, .42); }

  // ---------- 1. CLIENTES: odômetro + grade de 50 fichas que acendem ----------
  function clientes(c, t, w, h) {
    const f = COR.noite, tam = 208, base = 222; c.fillStyle = f; c.fillRect(0, 0, w, h);
    const p = mola(t, .8), x = 54;                        // response 0,80: 90% em 0,50 s, parado em 0,85 s
    const lm = recuo(c, tam, t - .55);
    const l = casa(c, x + lm, base, tam, 5 * p, COR.cartao, f);
    casa(c, x + lm + l - 4, base, tam, 10 * mola(t - .06, .8), COR.cartao, f); // unidade dá uma volta inteira, 60 ms atrás
    mais(c, x, base, tam * .8, t - .55, COR.latao);
    texto(c, 'clientes', x + 4, 306, 46, COR.cartao, 600); texto(c, 'satisfeitos', x + 4, 360, 46, rgba(COR.cartao, .62), 600);
    const n = 50, col = 10, cel = 34, gap = 9, x0 = w - 54 - col * cel - (col - 1) * gap, y0 = (h - 5 * cel - 4 * gap) / 2;
    for (let i = 0; i < n; i++) {
      const X = x0 + (i % col) * (cel + gap), Y = y0 + Math.floor(i / col) * (cel + gap);
      const a = lim(p * n * 1.01 - i);                    // a ficha i acende quando a contagem passa por i
      c.fillStyle = rgba(COR.cartao, .1); rr(c, X, Y, cel, cel, 10); c.fill();
      if (a > 0) { c.save(); c.globalAlpha *= a; c.translate(X + cel / 2, Y + cel / 2); const s = mix(.6, 1, a); c.scale(s, s); c.fillStyle = COR.latao; rr(c, -cel / 2, -cel / 2, cel, cel, 10); c.fill(); c.restore(); }
    }
  }

  // ---------- 2. VÍDEOS: galeria do celular rolando até o fim, o número lê a rolagem ----------
  // o.capa(c, i, x, y, w, h) desenha a miniatura i (põe aqui os vídeos reais do portfólio)
  function capaPadrao(c, i, x, y, w, h) {
    const pal = [['#3A2414', '#7A4A24'], ['#C98A42', '#E3BE8B'], ['#E9DED2', '#D8C5B0'], ['#A95821', '#D08B55'], ['#5B3A20', '#A07A55'], ['#EADFD3', '#C9AE90']][(i * 7 + (i >> 2) * 3) % 6];
    const g = c.createLinearGradient(x, y, x + w * .4, y + h); g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]); c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(255,253,250,.72)'; const L = [.5, .62, .4][i % 3]; rr(c, x + w * .12, y + h * .8, w * L, 6, 3); c.fill(); rr(c, x + w * .12, y + h * .8 + 11, w * L * .6, 6, 3); c.fill();
  }
  function videos(c, t, w, h, o) {
    c.fillStyle = COR.cartao; c.fillRect(0, 0, w, h);
    const total = 80, col = 4, gap = 8, m = 28, cw = (w - 2 * m - (col - 1) * gap) / col, ch = cw * 16 / 9, topo = 218;
    const p = mola(t, 1.15), linhas = total / col, passo = ch + gap;
    const rol = p * (linhas * passo - gap - (h - topo - m)); // termina com a última linha inteira na margem de baixo
    c.save(); rr(c, m, topo, w - 2 * m, h - topo - m, 22); c.clip();
    for (let l = Math.max(0, Math.floor(rol / passo)); l < linhas && l * passo - rol < h - topo; l++)
      for (let k = 0; k < col; k++) { const X = m + k * (cw + gap), Y = topo + l * passo - rol; c.save(); rr(c, X, Y, cw, ch, 12); c.clip(); (o.capa || capaPadrao)(c, l * col + k, X, Y, cw, ch); c.restore(); }
    c.restore();
    const n = Math.round(mola(t + (o.dq || 0), 1.15) * total), tam = 132; // dq prende o texto ao quadro: sem isso o blur por subquadros mistura dois números
     const lm = recuo(c, tam, t - .7);
    fonte(c, tam, 700); const ld = c.measureText('0').width, s = String(n); // largura fixa por dígito: o número não treme
    const slots = s.length; for (let i = 0; i < slots; i++) texto(c, s[i], m + lm + ld * (i + .5), 138, tam, COR.noite, 700, 'center');
    mais(c, m, 138, tam * .8, t - .7, COR.latao);
    texto(c, 'vídeos', m + 4, 188, 34, COR.suave, 600);
  }

  // ---------- 3. ESTILOS: seletor de rolo do iOS, para no 10 ----------
  function estilos(c, t, w, h) {
    const f = COR.cartao; c.fillStyle = f; c.fillRect(0, 0, w, h);
    const pos = mix(1, 10, mola(t, 1.0)), cy = 122, R = 118, tam = 104;
    c.fillStyle = COR.trilho; rr(c, 20, cy - 56, w - 40, 112, 28); c.fill();
    const rolo = (alfa) => { for (let i = Math.max(1, Math.floor(pos) - 2); i <= Math.min(12, Math.ceil(pos) + 2); i++) {
      const a = (i - pos) * .86; if (Math.abs(a) > 1.5) continue; const e = Math.cos(a);   // 0,86 rad entre linhas: cilindro
      c.save(); c.translate(214, cy + Math.sin(a) * R); c.scale(mix(.8, 1, e), e); c.globalAlpha *= alfa; texto(c, String(i), 0, tam * .36, tam, COR.noite, 700, 'right'); c.restore(); } };
    // como no iOS: dentro da faixa o número é cheio, fora dela é apagado. Duas passadas com recorte.
    c.save(); c.beginPath(); c.rect(0, 0, w, cy - 56); c.rect(0, cy + 56, w, 66); c.clip(); rolo(.2); c.restore();
    c.save(); c.beginPath(); c.rect(0, cy - 56, w, 112); c.clip(); rolo(1); c.restore();
    let g = c.createLinearGradient(0, 0, 0, 24); g.addColorStop(0, f); g.addColorStop(1, rgba(f, 0)); c.fillStyle = g; c.fillRect(0, 0, w, 24);
    g = c.createLinearGradient(0, 212, 0, 244); g.addColorStop(0, rgba(f, 0)); g.addColorStop(1, f); c.fillStyle = g; c.fillRect(0, 212, w, 34);
    mais(c, 44, cy + tam * .33, tam * .8, t - .6, COR.latao);
    texto(c, 'estilos', 236, cy + 14, 44, COR.noite, 600);
    texto(c, 'de edição validados', 34, 278, 34, COR.suave, 600);
  }

  // ---------- 4. ANOS: régua de 24 meses correndo sob a agulha ----------
  function anos(c, t, w, h) {
    const f = COR.cartao; c.fillStyle = f; c.fillRect(0, 0, w, h);
    const p = mola(t, 1.0), meses = 24 * p, passo = 17, cx = w / 2, y = 176;
    const tam = 118, base = 126; const lm = recuo(c, tam, t - .6);
    const l = casa(c, 32 + lm, base, tam, meses / 12, COR.noite, f);   // o dígito gira junto com a régua
    mais(c, 32, base, tam * .8, t - .6, COR.latao);
    texto(c, 'anos', 32 + lm + l + 16, base, 44, COR.noite, 600);
    c.save(); c.beginPath(); c.rect(0, y - 4, w, 60); c.clip();
    for (let i = -14; i <= 40; i++) { const x = cx + (i - meses) * passo; if (x < -4 || x > w + 4) continue; const g = i % 12 === 0, H = g ? 46 : 26, vivo = i >= 0 && i <= meses + .01;
      c.globalAlpha = 1; c.fillStyle = vivo ? COR.latao : COR.trilho; rr(c, x - 2.5, y + 46 - H, 5, H, 2.5); c.fill(); }
    c.restore();
    let g = c.createLinearGradient(0, 0, 80, 0); g.addColorStop(0, f); g.addColorStop(1, rgba(f, 0)); c.fillStyle = g; c.fillRect(0, y - 4, 80, 60);
    g = c.createLinearGradient(w - 80, 0, w, 0); g.addColorStop(0, rgba(f, 0)); g.addColorStop(1, f); c.fillStyle = g; c.fillRect(w - 80, y - 4, 80, 60);
    c.fillStyle = COR.noite; rr(c, cx - 3.5, y - 6, 7, 58, 3.5); c.fill();
    texto(c, 'de experiência em design', 34, 274, 34, COR.suave, 600);
  }

  // ---------- extra: comparativo em barras finas, no ritmo do keynote. SÓ com dado real. ----------
  // itens: [{ nome, detalhe, valor: 0..1, rotulo }]; o primeiro é o destaque. x, y, larg em px.
  function barras(c, t, itens, x = 90, y = 700, larg = 900) {
    itens.forEach((it, i) => {
      const Y = y + i * 150, p = barraApple(t - i * .167), h = 14, a = lim((t - i * .167 - .4) / .33);   // 5 quadros entre barras; rótulo 0,4 s depois da barra dele
      texto(c, it.nome, x, Y - 22, 44, COR.noite, 600); if (it.detalhe) { fonte(c, 44, 600); const l = c.measureText(it.nome).width; texto(c, it.detalhe, x + l + 18, Y - 22, 32, COR.suave, 500); }
      c.fillStyle = COR.trilho; rr(c, x, Y, larg, h, h / 2); c.fill();
      const L = larg * it.valor * p; if (L > 1) { if (i) c.fillStyle = COR.suave; else { const g = c.createLinearGradient(x, 0, x + larg * it.valor, 0); g.addColorStop(0, COR.latao); g.addColorStop(1, COR.cobre); c.fillStyle = g; } rr(c, x, Y, Math.max(L, h), h, h / 2); c.fill(); }
      if (it.rotulo && a > 0) { c.save(); c.globalAlpha *= a * a; texto(c, it.rotulo, x + larg, Y - 22 - 0, 44, COR.noite, 600, 'right'); c.restore(); }
    });
  }

  // ---------- extra: número gigante que cai no lugar, sem contar (medido no keynote de 05/2024, "50%") ----------
  // Escala 5,3 -> 1 em 0,93 s (só aparece a partir de ~3,5); opacidade de 0,17 a 0,40 s; legenda parada, de 0,37 a 0,70 s.
  function numeroGigante(c, t, num, leg, y = 960, tam = 420) {
    const s = Math.pow(5.3, 1 - bez(.53, .34, .01, 1, t / .93)), a = lim((t - .17) / .23); if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(540, y - tam * .36); c.scale(s, s);
    const g = c.createLinearGradient(0, -tam * .36, 0, tam * .36); g.addColorStop(.25, COR.noite); g.addColorStop(1, COR.cobre);
    texto(c, num, 0, tam * .36, tam, g, 700, 'center'); c.restore();
    c.save(); c.globalAlpha *= lim((t - .37) / .33); texto(c, leg, 540, y + 120, 56, COR.noite, 600, 'center'); c.restore();
  }

  // ---------- bento ----------
  // Grade: margem 60, vão 24, raio 48. O maior ladrilho carrega a prova mais forte.
  const LAD = [
    { id: 'clientes', x: 60, y: 420, w: 960, h: 420, f: clientes },
    { id: 'videos', x: 60, y: 864, w: 468, h: 636, f: videos },
    { id: 'estilos', x: 552, y: 864, w: 468, h: 306, f: estilos },
    { id: 'anos', x: 552, y: 1194, w: 468, h: 306, f: anos },
  ];
  // Tempos em segundos. entra = quando a câmera sai pro ladrilho; o número para 1,15 / 1,5 / 1,4 / 1,1 s depois. Troca pelos tempos da narração.
  const TEMPO = { entra: [0, 1.9, 3.8, 5.9], bento: 8.0, recuo: 1.6, fim: 10.5 };
  const CAM = .72; // response da câmera

  function alvo(k) { // enquadra o ladrilho com 936 a 960 px de largura
    const l = LAD[k], z = k === 0 ? 1 : 2; return { x: l.x + l.w / 2, y: l.y + l.h / 2, z };
  }
  function camera(t, T) {
    const paradas = T.entra.map((s, i) => ({ s, a: alvo(i) })); paradas.push({ s: T.bento, a: { x: 540, y: 960, z: 1 } });
    let v = { ...paradas[0].a };
    for (let i = 1; i < paradas.length - 1; i++) { // soma de molas: se a próxima começa antes de a anterior parar, a velocidade continua
      const p = mola(t - paradas[i].s, CAM), A = paradas[i - 1].a, B = paradas[i].a;
      v.x += (B.x - A.x) * p; v.y += (B.y - A.y) * p; v.z *= Math.pow(B.z / A.z, p);
    }
    const q = recuaApple(t - T.bento, T.recuo); // recuo final: curva medida no zoom em escala log; a posição anda junto pra reta ficar reta na tela
    if (q > 0) { const z0 = v.z, z = Math.pow(z0, 1 - q), k = z0 === 1 ? q : (1 / z - 1 / z0) / (1 - 1 / z0); v.x += (540 - v.x) * k; v.y += (960 - v.y) * k; v.z = z; }
    v.z *= 1 + .012 * lim((t - T.bento) / 2.5); // deriva mínima: o quadro final não congela
    return v;
  }
  // Um por vez: quando a câmera sai, o cartão anterior apaga em 0,22 s; no bento todos voltam como no keynote:
  // 0,35 s depois de a câmera sair, 0,10 s um do outro (o mais perto primeiro), opacidade reta, deslizando de fora pra dentro.
  const volta = (i, t, T) => t - T.bento - .35 - .1 * (LAD.length - 2 - i);
  function presenca(i, t, T) {
    const nasce = lim((t - T.entra[i] - (i ? .08 : 0)) / .18); if (i === LAD.length - 1) return nasce;
    const some = 1 - lim((t - T.entra[i + 1]) / .22), v = lim(volta(i, t, T) / .45);
    return Math.max(nasce * some, v);
  }
  function ladrilho(c, l, i, t, T, o) { // entra de baixo: 70 px, 0,96 -> 1
    const s = t - T.entra[i] - (i ? .08 : 0), a = presenca(i, t, T); if (s <= 0 || a <= 0) return; const p = mola(s, .6);
    const u = i < LAD.length - 1 && t > T.bento ? 1 - mola(volta(i, t, T), .75) : 0, U = LAD[LAD.length - 1]; // 60 px pra longe do último cartão
    const dx = l.x + l.w / 2 - U.x - U.w / 2, dy = l.y + l.h / 2 - U.y - U.h / 2, dd = Math.hypot(dx, dy) || 1;
    c.save(); c.translate(l.x + l.w / 2 + dx / dd * 60 * u, l.y + l.h / 2 + (1 - p) * 70 + dy / dd * 60 * u); const e = mix(.96, 1, p); c.scale(e, e); c.translate(-l.w / 2, -l.h / 2);
    c.save(); c.shadowColor = `rgba(43,24,10,${.10 * a})`; c.shadowBlur = 40; c.shadowOffsetY = 14; c.fillStyle = COR.fundo; rr(c, 0, 0, l.w, l.h, 48); c.fill(); c.restore();
    rr(c, 0, 0, l.w, l.h, 48); c.clip(); l.f(c, s - .1, l.w, l.h, o); // o número começa 0,10 s depois do cartão, ainda em movimento
    if (a < 1) { c.fillStyle = rgba(COR.fundo, 1 - a); c.fillRect(-2, -2, l.w + 4, l.h + 4); } // véu na cor do fundo: não usa globalAlpha, que revelaria as máscaras
    c.restore();
  }
  function desenha(c, t, o = {}) {
    const T = { ...TEMPO, ...(o.tempo || {}) }, v = camera(t, T), fps = o.fps || 60;
    o = { ...o, dq: Math.round(t * fps) / fps - t };
    c.save(); c.globalAlpha = 1; c.fillStyle = COR.fundo; c.fillRect(0, 0, 1080, 1920);
    c.translate(540, 960); c.scale(v.z, v.z); c.translate(-v.x, -v.y);
    LAD.forEach((l, i) => ladrilho(c, l, i, t, T, o)); c.restore();
  }
  return { desenha, camera, mola, bez, recuaApple, barraApple, barras, numeroGigante, clientes, videos, estilos, anos, casa, mais, rr, texto, COR, LAD, TEMPO };
});
