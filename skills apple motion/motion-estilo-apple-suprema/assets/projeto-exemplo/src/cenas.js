// Vídeo 2 da luneta: um clipe só atravessa o filme inteiro e muda de forma. Tempo em segundos, espaço 1080x1920, texto dentro de x 65-1015 e y 269-1248.
const DUR = 45, DY = 80, CREME = '#FFF8EE', SUAVE = '#8A7564', CREME2 = 'rgba(255,246,234,.62)', VCLARO = '#6FCF8B', WPP = '#1F8A4C';
const im2 = n => { const i = new Image(); i.src = `v/${n}.jpg`; return i; };
const HQ = [0, 1, 2].map(k => Array.from({ length: 60 }, (_, i) => im2(`a${k}-${String(i + 1).padStart(2, '0')}`)));
// ---- fundo: calculado uma vez por quadro e copiado em cada subquadro ----
const FUN = criaFundos(1080, 1920), cfu = novo(1080, 1920); let chF = '';
function fundoA(o) { const c = window.TQ + JSON.stringify(o); if (c !== chF) { FUN.pinta(cfu.x, window.TQ, o); chF = c; } X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(cfu.c, 0, 0); X.restore(); }
// ---- retângulo que muda de forma: cada passo soma sobre o anterior ----
E.morfa = bz(.6, 0, .12, 1); E.cobre = bz(.7, 0, .15, 1);
const passos = (t, r0, ks) => { let r = r0; for (const [a, d, q, e] of ks) { if (t <= a) break; const p = (e || E.morfa)(inv(a, a + d, t)); r = r.map((v, i) => lerp(v, q[i], p)); } return r; };
const cobreRet = (I, sx, sy, sw, sh, x, y, w, h) => { const k = Math.max(w / sw, h / sh), a = w / k, b = h / k; X.imageSmoothingQuality = 'high'; X.drawImage(I, sx + (sw - a) / 2, sy + (sh - b) * .42, a, b, x, y, w, h); };
// quadro do clipe k (0 burger, 1 lojas, 2 ninhal) em alta, tocando a partir de q segundos (vai e volta)
const hq = (k, q, x, y, w, h) => { const n = Math.floor(Math.max(0, q) * 30) % 118, f = n > 59 ? 118 - n : n; cobreRet(HQ[k][f], 0, 0, 810, 1440, x, y, w, h); };
const mur = (i, x, y, w, h) => { i = ((i % 80) + 80) % 80; cobreRet(MURO, (i % 16) * 180 + 1, (i >> 4) * 320 + 1, 178, 318, x, y, w, h); };
const janelaV = ([x, y, w, h, r], fn, o = {}) => { X.save(); if (o.sombra !== 0 && r > 1) { sombra(...(o.sombra || somb.luz)); X.fillStyle = '#2b1b11'; quad(cx4(x, y, w, h), r); X.fill(); semSombra(); } quad(cx4(x, y, w, h), r); X.save(); X.clip(); fn(x, y, w, h); X.restore(); if (r > 1) { X.lineWidth = 2; X.strokeStyle = o.fio || 'rgba(255,248,238,.4)'; X.stroke(); } X.restore(); };
const some = (t, a, d = .16) => 1 - inv(a, a + d, t), nasce = (t, a, d = .2) => inv(a, a + d, t);
const alfa = (a, fn) => { if (a <= .004) return; if (a > .996) return fn(); camada(fn, { a }); };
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
  cursorEm(t, 2.42, S0, [[1180, 1620], [2.42, .4, a], [2.86, .5, b]], [[2.84, 3.38]]);
}

// ================= 2. a conversa: pedir vídeo pra um profissional =================
const P2 = [50, 480, 980, 860, 68], ROW = [50, 690, 980, 190, 50];
const TITS = [['Por muito tempo', 4.12, 7.3], ['Só com um profissional', 7.5, 8.92], ['Cobrava caro', 9.06, 11.18], ['Fora do prazo', 11.9, 13.36]];
const bolha = (x, y, w, h, meu) => { X.fillStyle = meu ? lg(0, y, 0, y + h, '#C07A35', '#A95821') : '#4C3520'; quad(cx4(x, y, w, h), 42); X.fill(); };
function msg(t, d, txt, y, meu, o = {}) { // bolha entra de baixo; o texto pode trocar e a bolha acompanha
  if (t < d) return; const k = mola(t - d, 1.9, .95), px = 60, h = 128, w1 = larg(txt, px, 560) + 84, w = o.antes ? lerp(larg(o.antes, px, 560) + 84, w1, E.ios(inv(o.troca, o.troca + .4, t))) : w1, x = meu ? 934 - w : 46;
  camada(() => { X.save(); X.translate(0, 120 * (1 - k)); bolha(x, y, w, h, meu); quad(cx4(x, y, w, h), 38); X.clip(); if (o.antes) { alfa(some(t, o.troca, .1), () => TX(o.antes, x + 42, y + 85, px, 500, CREME2)); if (t > o.troca + .1) { const q = mola(t - o.troca - .1, 2.4, .95); alfa(nasce(t, o.troca + .1, .14), () => TX(txt, x + 42, y + 85 + 50 * (1 - q), px, 560, CREME)); } } else TX(txt, x + 42, y + 85, px, 560, CREME); X.restore(); }, { a: nasce(t, d, .12), b: 12 * (1 - k) });
}
const dia = (t, d, s, y) => { if (t > d) { const k = mola(t - d, 2, .95); alfa(nasce(t, d, .15), () => TX(s, 490, y + 60 * (1 - k), 38, 560, CREME2, 'center')); } };
const M1 = 5.05, M2 = 6.72, TROCA = 9.16, D1 = 10.36, D2 = 11.2, D3 = 11.96;
const rola = t => passos(t, [0], [[M2 - .05, .5, [110]], [D1 - .05, .5, [350]], [D2 - .05, .48, [588]], [D3 - .05, .48, [826]]].map(([a, d, v]) => [a, d, v, E.ios]))[0];
const R2 = [[3.78, .66, [684, 526, 300, 400, 44]]]; // o clipe voa e vira anexo da conversa
function conversa(t) {
  TITS.forEach(([s, a, b], i) => FR(t, s, 540, 400, 124, { de: a, ate: b, esc: .07, cor: CREME, sai: 1, peso: 650, max: 940 }));
  const r = passos(t, [...P2.slice(0, 1), 1990, ...P2.slice(2)], [[3.84, .6, P2, E.ios], [13.42, .52, ROW]]), [x, y, w, h, rr0] = r, vai = E.sai(inv(14.72, 15.06, t));
  const puxa = passos(t, [0], [[14.22, .34, [-270], E.arrasta], [14.66, .3, [-1130], E.sai]])[0];
  if (t > 14.2) { const lx = x + w + puxa + 22, lw = Math.min(w, -puxa) - 22; if (lw > 4 && t < 15.1) { X.save(); X.fillStyle = '#E0462F'; quad(cx4(Math.max(x, lx), y, Math.min(w, x + w - Math.max(x, lx)), h), rr0); X.fill(); X.clip(); const mx = Math.max(x, lx) + 124; TX('Apagar', Math.max(mx, x + 124), y + h / 2 + 16, 46, 640, '#fff', 'center'); X.restore(); } }
  const some2 = inv(15.0, 15.14, t); if (some2 >= 1) return;
  X.save(); X.translate(puxa, 0); if (t < 15.0) painel(x, y, w, h, rr0, { cor: '#352010', sombra: somb.noite, fio: 'rgba(255,232,206,.14)' });
  alfa(some(t, 13.42, .16), () => { X.save(); quad(cx4(x, y, w, h), rr0); X.clip(); X.translate(x, y + 46 - rola(t));
    if (t > 4.44) janelaV([634, 0, 300, 400, 44], (a, b, c, d) => hq(0, vClipe(window.TQ), a, b, c, d), { sombra: 0, fio: 'rgba(255,232,206,.3)' });
    msg(t, M1, 'Consegue editar esse?', 426, 1); msg(t, M2, 'Consigo, mas sai caro', 578, 0, { antes: 'digitando', troca: TROCA });
    dia(t, D1, 'segunda', 778); msg(t, D1 + .05, 'Fica pronto amanhã', 804, 0); dia(t, D2, 'quarta', 1016); msg(t, D2 + .05, 'Amanhã sem falta', 1042, 0); dia(t, D3, 'sexta', 1254); msg(t, D3 + .05, 'Vai atrasar mais um pouco', 1280, 0);
    X.restore(); // some no topo do painel, por baixo do corte
    if (t > M2) { X.save(); quad(cx4(x, y, w, h), rr0); X.clip(); X.fillStyle = lg(0, y, 0, y + 90, '#352010', 'rgba(53,32,16,0)'); X.globalAlpha *= nasce(t, M2, .3); X.fillRect(x, y, w, 90); X.restore(); } });
  if (t > 13.62 && t < 15) alfa(nasce(t, 13.62, .2), () => { X.save(); quad(cx4(x, y, w, h), rr0); X.clip(); janelaV([x + 28, y + 28, 134, 134, 34], (a, b, c, d) => hq(0, vClipe(window.TQ), a, b, c, d), { sombra: 0 }); TX('Pedido de edição', x + 194, y + 86, 48, 640, CREME); TX('Vai atrasar mais um pouco', x + 194, y + 142, 38, 480, CREME2); X.restore(); });
  X.restore();
}
function acabou(t) { // palavras acendem no lugar; "acabaram." sobe quando a linha é apagada
  const at = 15.62; FR(t, 'Seus problemas', 540, 560, 124, { des: [14.3, 14.42], cor: CREME, peso: 650, ate: at + .2, dir: -1 });
  FR(t, 'acabaram.', 540, 800, 190, { de: 14.98, corF: VCLARO, cor: CREME, peso: 700, ate: at + .24, f: 1.9 });
  cursorEm(t, 13.9, 14.98, [[1180, 1400], [13.9, .3, [820, 800]], [14.22, .34, [550, 800]], [14.66, .3, [90, 800]]], [[14.2, 14.9]]);
}

// ================= 3. o clipe volta em tela cheia, vira feed e depois o cartão do pedido =================
const FEED0 = 16.52, FEED1 = 17.72, CARD = [150, 540, 780, 1386, 70];
const R3 = [[15.36, .66, [0, -DY, 1080, 1920, 0], E.cobre], [17.0, .62, CARD], [18.42, .6, [106, 886, 132, 168, 34]]];
const PAN = [[18.5, .56, [70, 850, 940, 400, 56], E.ios], [20.34, .5, [70, 800, 940, 240, 56]]];
const thumbY = t => passos(t, [0], [[20.34, .5, [-50]]])[0];
function feed(t, x, y, w, h) { const p = E.troca(inv(FEED0, FEED0 + .46, t)) + E.troca(inv(FEED1, FEED1 + .46, t)); [0, 1, 2].forEach(i => { const yy = y + (i - p) * h; if (yy < y + h && yy > y - h) hq(i, [window.TQ - 15.1, window.TQ - 15.75, window.TQ - 17.6][i], x, yy - .5, w, h + 1); }); }
function altoNivel(t) {
  FR(t, 'Edição de', 540, 346, 76, { de: 17.2, cor: SUAVE, ate: 18.4, esc: .07 }); FR(t, '**alto nível.**', 540, 486, 156, { des: [17.6, 17.72], ate: 18.42 });
}
const SL = [112, 1150, 856]; // trilho do slider
const puxaP = t => E.arrasta(inv(19.2, 19.82, t));
function bolso(t) {
  const [x, y, w, h, r] = passos(t, [70, 1980, 940, 400, 56], PAN);
  // a frase não cabe na tela; quando o preço desce, ela encolhe até caber
  if (t > 18.86 && t < 20.75) { const p = puxaP(t), s = lerp(2.15, 1, p), e = E.sai(inv(20.3, 20.6, t)), k = mola(t - 18.86, 1.8, .95); camada(() => G(() => { TX('Cabe no', 540, 500, 190, 700, TINTA, 'center', -.045); X.fillStyle = 0; TX('seu bolso', 540, 690, 190, 700, mix('#1d120a', '#A95821', p), 'center', -.045); }, { cx: 540, cy: 600, s, y: 420 * (1 - k) - 380 * e }), { a: nasce(t, 18.86, .14) * (1 - e), b: 16 * (1 - k) + 18 * e }); }
  FR(t, 'Entrega com', 540, 480, 76, { des: [20.5, 20.92], cor: SUAVE, ate: 21.74 }); FR(t, 'excelência.', 540, 640, 168, { de: 21.0, corF: 'cobre', peso: 700, ate: 21.76 });
  if (t < 18.5 || t > 21.8) return;
  painel(x, y, w, h, r, { sombra: somb.luz }); X.save(); quad(cx4(x, y, w, h), r); X.clip();
  const a1 = some(t, 20.3, .16), a2 = nasce(t, 20.54, .2), ty = thumbY(t);
  alfa(a1 * nasce(t, 18.8, .2), () => { TX('Seu vídeo editado', x + 200, y + 106, 52, 640, TINTA); TX('Preço', x + 200, y + 164, 42, 500, SUAVE);
    const [sx, sy, sw] = SL, yy = y + (sy - 850), px = lerp(sx + sw - 34, sx + 236, puxaP(t)); X.fillStyle = '#E9DED2'; rr(sx, yy - 11, sw, 22, 11); X.fill(); X.fillStyle = lg(sx, 0, sx + sw, 0, '#C98A42', '#A95821'); rr(sx, yy - 11, px - sx, 22, 11); X.fill(); sombra('rgba(43,24,10,.3)', 22, 7); X.fillStyle = '#fff'; rr(px - 27, yy - 46, 54, 92, 24); X.fill(); semSombra(); });
  if (t > 20.54) alfa(a2, () => { const k = mola(t - 20.54, 2, .95); TX('Vídeo entregue', x + 200, y + 112 + 50 * (1 - k), 56, 640, TINTA); TX('no prazo', x + 200, y + 172 + 50 * (1 - k), 44, 500, SUAVE);
    const c = mola(t - 21.06, 2.4, .8), q = inv(21.14, 21.4, t); if (t > 21.06) { X.save(); X.translate(x + w - 116, y + h / 2); X.scale(c, c); X.fillStyle = lg(0, -56, 0, 56, '#3CC468', '#1FA34A'); quad(cx4(-56, -56, 112, 112), 32); X.fill(); X.strokeStyle = '#fff'; X.lineWidth = 13; X.lineCap = X.lineJoin = 'round'; X.beginPath(); const p1 = clamp(q / .35), p2 = clamp((q - .35) / .65); if (q > 0) { X.moveTo(-26, 2); X.lineTo(lerp(-26, -7, p1), lerp(2, 21, p1)); if (p2 > 0) X.lineTo(lerp(-7, 28, p2), lerp(21, -20, p2)); X.stroke(); } X.restore(); } });
  X.restore();
}
const cursorBolso = t => cursorEm(t, 18.8, 19.95, [[1180, 1600], [18.8, .34, [SL[0] + SL[2] - 40, 1152]], [19.2, .62, [SL[0] + 230, 1152]]], [[19.16, 19.84]]);

// ================= 4. provas =================
const NUM0 = 22.06, BT = { entra: [NUM0, 24.42, 26.62, 29.92], bento: 31.86, recuo: 1.5, fim: 40 };
const EST = [['a', 0], ['a', 1], ['m', 7], ['s', 1], ['a', 2], ['m', 38], ['s', 3], ['s', 5], ['s', 4], ['a', 1]]; // um estilo por número
function estilo(c, pos, q, x, y, w, h) { X.save(); quad(cx4(x, y, w, h), 26); X.clip(); const i = Math.floor(pos), f = pos - i, p = E.troca(f); [0, 1].forEach(j => { const n = Math.min(10, i + j) - 1; if (j && i >= 10) return; const yy = y + (j - p) * h; const [tp, k] = EST[n]; if (tp === 'a') hq(k, Math.max(0, window.TQ - 27), x, yy - .5, w, h + 1); if (tp === 'm') mur(k, x, yy - .5, w, h + 1); if (tp === 's') { const I = SV[k], sw = I.width / 8, sh = I.height / 7, z = Math.floor(window.TQ * 24) % 56; cobreRet(I, (z % 8) * sw + 2, (z >> 3) * sh + 2, sw - 4, sh - 4, x, yy - .5, w, h + 1); } }); X.restore(); }
function provas(t) {
  const go = () => BentoNumeros.desenha(X, t, { cy: 780 - 0, fps: 60, tempo: BT, capa: (c, i, x, y, w, h) => { const v = X; X = c; mur((i * 37 + 5) % 80, x, y, w, h); X = v; }, estilo: (c, ...a) => { const v = X; X = c; estilo(c, ...a); X = v; }, grupo: (a, f) => { if (a > .996) return f(X); camada(() => f(X), { a }); } });
  // o cartão da entrega escurece, estica e vira o cartão dos clientes
  if (t < NUM0 + .6) { const p = E.morfa(inv(21.7, NUM0 + .1, t)), [x, y, w, h, r] = [70, 800, 940, 240, 56].map((v, i) => lerp(v, [60, 570, 960, 420, 48][i], p)); painel(x, y, w, h, r, { cor: p < .45 ? mix('#FFFDFA', '#C48B55', p / .45) : mix('#C48B55', '#2B180A', (p - .45) / .55), fio: 'rgba(0,0,0,0)', sombra: [`rgba(43,24,10,${lerp(.2, .1, p)})`, lerp(90, 40, p), lerp(36, 14, p)] }); if (t < 21.86) alfa(some(t, 21.7, .14), () => { TX('Vídeo entregue', x + 200, y + 112, 56, 640, TINTA); TX('no prazo', x + 200, y + 172, 44, 500, SUAVE); }); if (t < NUM0) return; const k = mola(t - NUM0, 2.2, .95); X.save(); quad(cx4(x, y, w, h), r); X.clip(); camada(() => G(go, { y: 110 * (1 - k) }), { a: nasce(t, NUM0, .16), b: 12 * (1 - k) }); X.restore(); return; }
  const e = E.sai(inv(33.62, 34.02, t)); e > 0 ? camada(() => G(go, { y: -1700 * e }), { b: 20 * e, forca: true }) : go();
}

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
  cursorEm(t, 36.62, 38.3, [[1180, 1560], [36.62, .36, [x0 + W1 * .42, y0 + H1 * .42]], [37.02, .84, [x0 + W1, y0 + H1]]], [[37.0, 37.88]]);
}

// ================= 6. chamada: a seleção vira o botão =================
function chamada(t) {
  if (t < 38.7) return; const [x, y, w, h] = BOT, c1 = 40.22, c2 = 41.42, ap = inv(c1 - .07, c1, t) * (1 - mola(t - c1 - .06, 2.6, .7) * (t > c1 + .06 ? 1 : 0));
  if (t > 38.96) nome(t, 540, 372, 250, 38.96, { cor: '#2B180A', esc: .035 });
  FR(t, 'Chame agora', 540, 652, 160, { des: [39.08, 39.28], peso: 700 });
  alfa(nasce(t, 38.8, .18), () => G(() => { X.save(); sombra('rgba(20,80,45,.28)', 60, 24); X.fillStyle = lg(0, y, 0, y + h, '#2BA45E', '#1B7F45'); rr(x, y, w, h, lerp(6, h / 2, E.ios(inv(38.8, 39.2, t)))); X.fill(); X.restore(); const k = mola(t - 39.02, 2, .95); if (t > 39.02) alfa(nasce(t, 39.02, .14), () => { X.save(); rr(x, y, w, h, h / 2); X.clip(); TX('Chamar no WhatsApp', 540, y + h / 2 + 22 + 80 * (1 - k), 64, 650, '#fff', 'center', -.025); X.restore(); }); }, { cx: 540, cy: y + h / 2, s: 1 - .07 * ap }));
  const T0 = 40.5, m = frase('ou clique no **link da bio**', 60, { peso: 540, forte: 680 }); FR(t, 'ou clique no **link da bio**', 540, 1110, 60, { des: [40.5, 40.86, 41.12, 41.22, 41.36, 41.46], peso: 540, forte: 680, cor: '#5B4534' });
  const l = m.L.filter(o => o.b), ax = 540 - m.w / 2 + l[0].x, bx = 540 - m.w / 2 + l[2].x + l[2].w, q = E.ios(inv(c2, c2 + .4, t)); if (q > 0) { X.fillStyle = '#A95821'; rr(ax, 1130, (bx - ax) * q, 7, 3.5); X.fill(); }
  cursorEm(t, 39.7, 41.62, [[1180, 1760], [39.7, .42, [800, 905]], [40.86, .5, [(ax + bx) / 2 + 40, 1104]]], [[c1, c1 + .05], [c2, c2 + .05]]);
}
