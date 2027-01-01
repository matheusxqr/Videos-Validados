// Versão final da luneta: abertura, marca e chamada da versão 2 (aqui) + cenas da versão 1 (v1.js). Tempo em segundos, espaço 1080x1920.
const DUR = 44.6, DY = 80, CREME = '#FFF8EE', SUAVE = '#8A7564', CREME2 = 'rgba(255,246,234,.62)', VCLARO = '#6FCF8B', WPP = '#1F8A4C';
// ---- vídeos dos mockups ----
const carrega = n => { const i = new Image(); i.src = `v/${n}.jpg`; return i; }, IMGV = {};
[VIDEOS.gancho, ...VIDEOS.mockups].forEach(v => { if (v.seq && !IMGV[v.seq]) IMGV[v.seq] = Array.from({ length: 60 }, (_, i) => carrega(`${v.seq}-${String(i + 1).padStart(2, '0')}`)); if (v.folha && !IMGV[v.folha]) IMGV[v.folha] = [carrega(v.folha)]; });
const cobreRet = (c, I, sx, sy, sw, sh, x, y, w, h) => { const k = Math.max(w / sw, h / sh), a = w / k, b = h / k; c.imageSmoothingQuality = 'high'; c.drawImage(I, sx + (sw - a) / 2, sy + (sh - b) * .42, a, b, x, y, w, h); };
// desenha o vídeo v na caixa, no instante q; vai e volta sem corte
function video(c, v, q, x, y, w, h) { const a = v.de ?? 0, z = (v.ate ?? 59) - a, n = Math.floor(Math.max(0, q) * 30) % (2 * z), f = a + (n > z ? 2 * z - n : n); if (v.seq) cobreRet(c, IMGV[v.seq][f], 0, 0, 810, 1440, x, y, w, h); else cobreRet(c, IMGV[v.folha][0], (f % 10) * 432 + 1, Math.floor(f / 10) * 768 + 1, 430, 766, x, y, w, h); }
// ---- fundo: cada um é calculado uma vez por quadro e copiado em cada subquadro ----
const FUN = criaFundos(1080, 1920), CF = {};
function fundoA(o, c = X) { const n = o.de + (o.para || ''), ch = window.TQ + JSON.stringify(o), f = CF[n] || (CF[n] = { l: novo(1080, 1920), ch: '' }); if (ch !== f.ch) { FUN.pinta(f.l.x, window.TQ, o); f.ch = ch; } c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(f.l.c, 0, 0); c.restore(); }
// o que as cenas da versão 1 usam daqui
const POUSO = 6.3, FORA_V1 = { NOME_D, PEC, G2, POUSO, video, fundo: (c, nome) => fundoA(nome === 'noite' && window.TQ < 4.62 ? { de: 'pergaminho', para: 'noite', k: inv(3.58, 4.3, window.TQ), modo: 'sobe' } : { de: nome }, c) };
// ---- retângulo que muda de forma: cada passo soma sobre o anterior ----
E.morfa = bz(.6, 0, .12, 1); E.cobre = bz(.7, 0, .15, 1);
const passos = (t, r0, ks) => { let r = r0; for (const [a, d, q, e] of ks) { if (t <= a) break; const p = (e || E.morfa)(inv(a, a + d, t)); r = r.map((v, i) => lerp(v, q[i], p)); } return r; };
const janelaV = ([x, y, w, h, r], fn, o = {}) => { X.save(); if (o.sombra !== 0 && r > 1) { sombra(...(o.sombra || somb.luz)); X.fillStyle = '#2b1b11'; quad(cx4(x, y, w, h), r); X.fill(); semSombra(); } quad(cx4(x, y, w, h), r); X.save(); X.clip(); fn(x, y, w, h); X.restore(); if (r > 1) { X.lineWidth = 2; X.strokeStyle = o.fio || 'rgba(255,248,238,.4)'; X.stroke(); } X.restore(); };
const some = (t, a, d = .16) => 1 - inv(a, a + d, t), nasce = (t, a, d = .2) => inv(a, a + d, t);
const alfa = (a, fn) => { if (a <= .004) return; if (a > .996) return fn(); camada(fn, { a }); };
// o cursor chega de fora da tela e vai embora acelerando pra fora da tela; nunca some parado no lugar
function cursorEm(t, ini, fim, ks, cliques = [], vai = [760, 980]) { if (t < ini || t > fim + .42) return; const [x, y] = passos(t, ks[0], ks.slice(1).map(k => [k[0], k[1], k[2], E.arrasta])); let ap = 0; for (const [c, s = .1] of cliques) ap = Math.max(ap, inv(c - .06, c, t) * (1 - inv(s, s + .12, t))); const e = E.sai(inv(fim, fim + .4, t)); if (e < 1) seta(x + vai[0] * e, y + vai[1] * e, 1.6, ap); }

// ================= 1. gancho: o clipe em tela cheia vira janela, "escalam" cresce, o cursor seleciona "verdade" =================
const R1 = [[.38, .62, [270, 270, 540, 640, 60]], [1.76, .5, [385, 215, 310, 400, 48]]];
const vClipe = t => t + .3;
function gancho(t) {
  const S0 = 3.66; // saída
  const base = passos(t, [1090], [[1.76, .5, [764]]])[0], px = passos(t, [128], [[1.76, .5, [104]]])[0];
  FR(t, 'Você precisa de', 540, 1090, 104, { de: .52, esc: .07, ate: 1.02, sai: 1, peso: 600 });
  if (t > 1.06) { const m = frase('criativos que', 128, {}), k = px / m.px; G(() => FR(t, 'criativos que', 540, 1090, 128, { des: [1.1, 1.5], ate: S0, sai: 1 }), { cx: 540, cy: 1090, s: k, y: base - 1090 }); }
  // escalam: nasce pequeno embaixo e cresce até encher a largura
  if (t > 1.76) { const k = E.morfa(inv(1.76, 2.3, t)), s = lerp(.36, 1, k) * (1 + .012 * inv(2.3, 3.7, t)), e = E.sai(inv(S0 + .03, S0 + .29, t)); camada(() => G(() => TX('escalam', 540, 970, 246, 700, TINTA, 'center', -.05), { cx: 540, cy: 970, s, y: 250 * (1 - k) - 280 * e }), { a: nasce(t, 1.78, .14) * (1 - e), b: 16 * e }); }
  // "de verdade?" com a seleção tracejada
  const L = [['de', TINTA], ['verdade', VERDE], ['?', TINTA]], tam = 150, ws = L.map(([s], i) => larg(s, tam, i === 1 ? 700 : 600, -.04)), esp = 38, tot = ws[0] + esp + ws[1] + ws[2]; let x = 540 - tot / 2; const xv = x + ws[0] + esp;
  L.forEach(([s, c], i) => { const d = [2.26, 2.38, 2.5][i], k = mola(t - d, 2.1, .92), e = E.sai(inv(S0 + .06, S0 + .32, t)), xx = [x, xv, xv + ws[1]][i]; if (t > d) camada(() => TX(s, xx, 1144 + 190 * (1 - k) - 250 * e, tam, i === 1 ? 700 : 600, c, 'left', -.04), { a: nasce(t, d, .13) * (1 - e), b: 12 * (1 - k) + 16 * e }); });
  const a = [xv - 16, 1018], b = [xv + ws[1] + 8, 1182], q = E.arrasta(inv(2.86, 3.36, t));
  if (t > 2.84) selecao(a[0], a[1], lerp(a[0] + 2, b[0], q), lerp(a[1] + 2, b[1], q), t, { a: some(t, S0, .14), alcas: 1, enche: .1 });
}
const cursorG = t => { const m = [['de', 600], ['verdade', 700], ['?', 600]].map(([s, p]) => larg(s, 150, p, -.04)), xv = 540 - (m[0] + 38 + m[1] + m[2]) / 2 + m[0] + 38, a = [xv - 16, 1018], b = [xv + m[1] + 8, 1182];
  cursorEm(t, 2.4, 3.5, [[1160, 1620], [2.4, .42, a], [2.86, .5, b]], [[2.84, 3.38]]); };

// ================= 5. a marca acende na luz, depois "escalar" cresce puxado pelo cursor =================
const luzX = t => lerp(120, 540, E.outCubic(inv(34.5, 35.5, t)));
const forcaL = t => P(t, 34.52, 34.9) * (1 - .22 * inv(35, 36, t)) * (1 - inv(36.0, 36.3, t));
function marca(t) {
  const f = forcaL(t), e = E.sai(inv(36.04, 36.34, t)), w = 760, cx = 540, base = 850, z = w / (3330 - 775); if (t < 34.4 || e >= 1) return;
  camada(() => { X.save(); X.translate(0, -300 * e); X.translate(cx - w / 2 - 775 * z, base - 751 * z); X.scale(z, z); const g = X.createRadialGradient((luzX(t) - cx + w / 2 + 775 * z) / z, 400, 0, (luzX(t) - cx + w / 2 + 775 * z) / z, 400, lerp(700, 2200, inv(34.8, 35.6, t))); g.addColorStop(0, `rgba(255,246,234,${.1 + .9 * f})`); g.addColorStop(.55, `rgba(246,226,200,${.08 + .85 * f})`); g.addColorStop(1, 'rgba(246,226,200,.08)'); X.fillStyle = g; LETRAS.forEach(p => X.fill(p)); X.restore(); }, { a: nasce(t, 34.4, .3) * (1 - e), b: 18 * e });
}
const BOT = [130, 800, 820, 176];
function escalar(t) {
  const S0 = 38.5; FR(t, 'Pra escalar', 540, 470, 128, { des: [36.4, 36.62], cor: CREME, peso: 650, ate: S0 });
  const m = frase('seu negócio', 172, { peso: 700, max: 900 }), x0 = 540 - m.w / 2 - 26, y0 = 616, W1 = m.w + 48, H1 = 232, p = E.arrasta(inv(37.02, 37.86, t)), s = lerp(.42, 1, p), e = E.sai(inv(S0, S0 + .26, t));
  if (t > 36.66) { const k = mola(t - 36.66, 2, .95); camada(() => G(() => TX('seu negócio', x0 + 24, y0 + 162, m.px, 700, CREME, 'left', -.038), { cx: x0, cy: y0, s, y: 130 * (1 - k) - 260 * e }), { a: nasce(t, 36.66, .13) * (1 - e), b: 12 * (1 - k) + 16 * e }); }
  const a = nasce(t, 36.84, .16); if (t > 36.84 && t < 38.98) { const r = passos(t, [x0, y0, W1 * s, H1 * s], [[S0 + .06, .5, BOT.slice(0, 4)]]); selecao(r[0], r[1], r[0] + r[2], r[1] + r[3], t, { a: a * some(t, 38.86, .12), cor: mix('#6FCF8B', WPP, inv(S0, S0 + .4, t)), enche: .12, alcas: 1 - inv(S0 + .1, S0 + .4, t) }); }
  cursorEm(t, 36.56, 38.02, [[1180, 1560], [36.56, .42, [x0 + W1 * .42, y0 + H1 * .42]], [37.02, .84, [x0 + W1, y0 + H1]]], [[37.0, 37.88]]);
}

// ================= 6. chamada: a seleção vira o botão =================
function chamada(t) {
  if (t < 38.7) return; const [x, y, w, h] = BOT, c1 = 40.22, c2 = 41.42, ap = inv(c1 - .07, c1, t) * (1 - mola(t - c1 - .06, 2.6, .7) * (t > c1 + .06 ? 1 : 0));
  if (t > 38.96) nome(t, 540, 372, 250, 38.96, { cor: '#2B180A', esc: .035 });
  FR(t, 'Chame agora', 540, 652, 160, { des: [39.08, 39.28], peso: 700 });
  alfa(nasce(t, 38.8, .18), () => G(() => { X.save(); sombra('rgba(20,80,45,.28)', 60, 24); X.fillStyle = lg(0, y, 0, y + h, '#2BA45E', '#1B7F45'); rr(x, y, w, h, lerp(6, h / 2, E.ios(inv(38.8, 39.2, t)))); X.fill(); X.restore(); const k = mola(t - 39.02, 2, .95); if (t > 39.02) alfa(nasce(t, 39.02, .14), () => { X.save(); rr(x, y, w, h, h / 2); X.clip(); TX('Chamar no WhatsApp', 540, y + h / 2 + 22 + 80 * (1 - k), 64, 650, '#fff', 'center', -.025); X.restore(); }); }, { cx: 540, cy: y + h / 2, s: 1 - .07 * ap }));
  const T0 = 40.5, m = frase('ou clique no **link da bio**', 60, { peso: 540, forte: 680 }); FR(t, 'ou clique no **link da bio**', 540, 1110, 60, { des: [40.5, 40.86, 41.12, 41.22, 41.36, 41.46], peso: 540, forte: 680, cor: '#5B4534' });
  const l = m.L.filter(o => o.b), ax = 540 - m.w / 2 + l[0].x, bx = 540 - m.w / 2 + l[2].x + l[2].w, q = E.ios(inv(c2, c2 + .4, t)); if (q > 0) { X.fillStyle = '#A95821'; rr(ax, 1130, (bx - ax) * q, 7, 3.5); X.fill(); }
  cursorEm(t, 39.62, 41.62, [[1180, 1760], [39.62, .5, [800, 905]], [40.86, .5, [(ax + bx) / 2 + 40, 1104]]], [[c1, c1 + .05], [c2, c2 + .05]]);
}
