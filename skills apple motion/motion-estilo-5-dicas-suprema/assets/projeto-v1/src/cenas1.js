// 0 a 15 s: gancho, "este aqui foi o Claude", cinco regras, a ultima, 1 easing
const KENC = [[0, 0], [.033, .011], [.067, .05], [.1, .136], [.133, .3], [.167, .566], [.2, .76], [.233, .87], [.267, .93], [.32, .98], [.38, 1]]; // encolher de tela cheia a selo, medido
const encolheK = (t, t0) => trilha(KENC, t - t0);
const saiLado = (fn, t, t0, d, dx, dy, b = 13) => { const k = inv(t0, t0 + d, t); if (k >= 1) return; const e = E.inQuad(k); k <= 0 ? fn() : camada(() => G(fn, { x: dx * e, y: dy * e }), { b: b * e, a: 1 - E.inCubic(k) }); };
const pop = (t, t0, f = 3.2, z = .5) => Math.max(0, mola(t - t0, f, z));

// aviao: pontos ponta, cauda, dobra, quilha, asa
const AV = [[-.03, [330, 478, 118, 612, 212, 634, 236, 716, 300, 690]], [0, [305, 490, 110, 600, 205, 628, 220, 705, 290, 680]], [.067, [298, 440, 84, 520, 160, 552, 172, 634, 248, 624]], [.133, [288, 418, 80, 425, 136, 484, 125, 560, 195, 565]], [.2, [276, 400, 140, 352, 172, 408, 150, 452, 196, 480]], [.25, [238, 380, 196, 344, 204, 372, 200, 392, 212, 412]], [.28, [214, 374, 206, 368, 208, 372, 208, 376, 210, 380]]];
const pts5 = v => [0, 2, 4, 6, 8].map(i => [v[i], v[i + 1]]);
const BP = [[.22, [206, 370]], [.27, [210, 372]], [.33, [210, 381]], [.4, [210, 400]], [.47, [213, 430]], [.52, [222, 446]], [.6, [258, 381]], [.67, [291, 363]], [.73, [324, 390]], [.79, [356, 460]], [.87, [393, 402]], [.93, [426, 384]], [1, [462, 405]], [1.06, [497, 460]], [1.13, [540, 429]], [1.2, [576, 438]], [1.27, [615, 486]], [1.33, [644, 560]], [1.4, [640, 622]], [1.47, [628, 720]]];
function cena1(t) {
  fundo('luz'); const sai = inv(1.98, 2.13, t), dr = lerp(1, 1.022, t / 2);
  camada(() => G(() => {
    T(t, TX.gancho[0], 180, 277, 512, { px: 0 });
    const it = [.53, .8, 1.07], q = i => t - it[i >> 1];
    letrasSoltas(TX.gancho[1], 147, 573, 600, (i, l) => { const d = q(i); if (d < -.02) return {}; const e = d < .012 ? inv(-.02, .012, d) : Math.exp(-10.5 * d) * Math.cos(TAU * 2.55 * d); return { y: 42 * e, sy: 1 - .34 * Math.max(e, -.25), sx: 1 + .13 * Math.max(e, -.2) }; });
    T(t, TX.gancho[2], 218, 502, 673, { ate: 1.12, sai: 'nada', saiD: .12 });
    T(t, TX.gancho[3], 132, 597, 685, { de: 1.17, esc: .022, amp: .55 });
  }, { s: dr, cy: 600, y: -250 * E.inQuad(sai) }), { b: 15 * sai, a: 1 - E.inQuad(sai) });
  const pr = [[640, 722, 1], [600, 726, 6], [520, 722, 10], [420, 718, 11], [320, 726, 11], [235, 742, 11], [168, 756, 11], [152, 752, 9], [190, 730, 9], [186, 718, 7], [150, 726, 9], [105, 744, 9], [62, 748, 2]];
  const ka = P(t, 1.46, 1.78, E.ioSine), kr = P(t, 1.95, 2.1, E.inQuad); const LL = [[36, 610, 3], [32, 640, 6], [31, 665, 8], [32, 690, 9], [36, 712, 10], [44, 734, 11], [56, 752, 11], [72, 766, 10], [92, 775, 9], [118, 772, 7], [146, 762, 6], [170, 756, 4], [192, 758, 1]]; pr.forEach((p, i) => pr[i] = p.map((v, j) => lerp(v, LL[i][j], E.ioSine(inv(1.95, 2.05, t))))); X.globalAlpha = 1 - inv(2.05, 2.1, t); G(() => pincel(pr, 0, ka, lg(62, 0, 640, 0, '#5ab0fe', [.5, '#3285f8'], [1, '#145ced'])), { s: dr }); X.globalAlpha = 1;
  if (t < .29) { const p = pts5(trilha(AV, t)); aviao(p); }
  if (t > .2 && t < 1.5) { const [x, y] = trilha(BP, t), r = 40 * P(t, .2, .3, E.outBack) * (1 - .55 * inv(1.34, 1.4, t)) * (1 - .8 * inv(1.4, 1.47, t)); let e = 0; for (const i of [.53, .8, 1.07]) e = Math.max(e, 1 - Math.abs(t - i) / .042); const v = inv(1.24, 1.33, t); bola(x, y, r, { lisa: 1, sombra: 0, sx: 1 + .24 * clamp(e) - .06 * v, sy: 1 - .27 * clamp(e) + .12 * v }); }
}
// palavra com transformacao por letra
function letrasSoltas(txt, x0, x1, base, fn, o = {}) { const m = medir('**' + txt + '**', x0, x1, o); X.save(); X.fontKerning = 'none'; for (const l of m.L) { const f = fn(l.i, l); X.save(); X.translate(l.x + l.w / 2 + (f.x || 0), base + (f.y || 0)); X.scale(f.sx ?? 1, f.sy ?? 1); X.globalAlpha *= f.a ?? 1; X.font = fonte(m.px, 800); X.fillStyle = o.cor ? o.cor(m.px) : lg(0, -m.px * .78, 0, m.px * .12, '#2979fa', '#1147d7'); X.fillText(l.c, -l.w / 2, 0); X.restore(); } X.restore(); }

const R1 = [[2.02, 120], [2.1, 150], [2.17, 205], [2.25, 240], [2.33, 262], [2.5, 290], [2.67, 302], [3, 316], [3.55, 332]], R2 = [[2.02, 120], [2.1, 150], [2.17, 222], [2.33, 285], [2.5, 340], [2.67, 385], [3, 415], [3.55, 442]];
function cena2(t) {
  const c = 'rgba(175,186,230,.42)', a = inv(2.05, 2.3, t); X.save(); X.globalAlpha = a; anel(360, 588, trilha(R1, t), c, 1.8); anel(360, 588, trilha(R2, t), c.replace('.42', '.3'), 1.8); X.restore();
  const dx = trilha([[1.95, -610], [2, -470], [2.08, -195], [2.17, -75], [2.25, -33], [2.33, -5], [2.42, 6], [2.5, 6], [3, 0]], t), dy = trilha([[2, -14], [2.08, -10], [2.17, 9], [2.25, 16], [2.33, -2], [2.42, -7], [2.5, 4], [2.7, 0]], t), al = inv(1.95, 2.1, t);
  X.save(); X.globalAlpha = al; pilula(201 + dx, 471 + dy, 405, 96); X.restore(); X.save(); X.translate(dx, dy); T(t, TX.meu[0], 236, 575, 534, { de: 2.14, amp: .12, tema: 'azul', esc: .021 }); X.restore();
  const s1 = pop(t, 2.14, 2.6, .62); if (s1 > 0) G(() => bolaSeta(135, 518, 43, lerp(-46, 0, P(t, 2.25, 2.45, E.io))), { cx: 135, cy: 518, s: s1, x: dx * .55, y: dy });
  const d2 = trilha([[2.35, 330], [2.42, 170], [2.5, 90], [2.58, 26], [2.67, -22], [2.75, -28], [2.83, -18], [2.92, -6], [3, 0]], t), y2 = trilha([[2.42, -14], [2.5, 6], [2.58, 9], [2.67, -4], [2.75, -7], [2.9, 0]], t);
  if (t > 2.36) { X.save(); X.globalAlpha = inv(2.36, 2.52, t); pilulaBranca(172 + d2, 590 + y2, 323, 99); X.restore(); X.save(); X.translate(d2, y2); T(t, TX.meu[1], 248, 416, 656, { de: 2.47, amp: .12 }); X.restore();
    const r = trilha([[3.2, 43], [3.267, 47], [3.3, 51], [3.333, 80], [3.367, 108], [3.4, 150], [3.433, 245], [3.467, 382], [3.5, 575], [3.533, 780], [3.56, 1100]], t), f = inv(3.18, 3.26, t);
    X.save(); X.globalAlpha = inv(2.38, 2.5, t); if (t < 3.27) bolaSeta(556 + d2 * 1.05, 640 + y2, 43, 180 + lerp(-30, 0, P(t, 2.45, 2.75)), 1 - f); X.restore();
    if (t >= 3.18) { X.save(); X.globalAlpha = f; bola(556, 640 + 5 * f, r, { lisa: 1, sombra: t < 3.32 ? .7 : 0, cor: '#1462f5' }); X.restore(); if (t > 3.36) { X.save(); circ(556, 645, r); X.clip(); cena3(t); X.restore(); } }
  }
}
const selo = (n, x, y, r, s, rot = 0) => G(() => { bola(x, y, r, { cor: lg(x - r, y + r, x + r, y - r, '#0a3acf', [.5, '#125ef7'], [1, '#4299fd']), brilho: 0 }); num(n, x, y, r); }, { cx: x, cy: y, s, r: rot });
const num = (n, x, y, r, cor = '#fff', peso = 700, k = .92) => { X.save(); X.font = fonte(r * k, peso); X.fillStyle = cor; X.textAlign = 'center'; X.fillText(n, x, y + r * k * .355); X.restore(); };
function cena3(t) { // azul: este aqui foi > cartao editado por Claude
  fundo('azul'); const m = trilha([[4.08, 0], [4.133, .03], [4.167, .09], [4.2, .25], [4.233, .52], [4.267, .757], [4.333, .92], [4.4, .97], [4.55, 1]], t), mh = trilha([[4.13, 0], [4.167, .05], [4.267, .36], [4.333, .74], [4.367, .84], [4.45, 1], [4.55, 1]], t);
  const hb = trilha([[3.38, 5], [3.467, 13], [3.533, 23], [3.6, 34], [3.767, 57], [4.067, 83], [4.2, 85], [4.367, 86], [4.5, 102], [4.85, 122]], t), ro = trilha([[4.12, -1.6], [4.2, -8], [4.267, -32], [4.333, -68], [4.367, -80], [4.43, -87], [4.55, -89.5], [5, -90.5]], t), ab = 1 - inv(4.6, 4.86, t);
  X.save(); X.translate(360, 567); X.rotate(rad(ro)); X.globalAlpha = ab; X.fillStyle = 'rgba(255,255,255,.1)'; X.fillRect(-900, -hb * 1.44, 1800, hb * 2.88); X.fillStyle = 'rgba(255,255,255,.115)'; X.fillRect(-900, -hb, 1800, hb * 2); X.restore();
  T(t, TX.foi, 198, 522, 402, { de: 3.47, ate: 4.2, esc: .018, tema: 'azul', amp: .5, saiPx: 26, saiD: .13 });
  const s = 1 - .3 * (1 - mola(t - 3.4, 2.4, .55)), a = inv(3.4, 3.56, t), w = lerp(178, 511, m) * s, h = lerp(178, 262, mh) * s, wob = treme(t - 3.45, 2.2, 2.2) * 4 + treme(t - 4.35, 1.7, 2.6) * 2.4 + Math.sin(t * 2.1) * .5;
  camada(() => cartao(cantos(360, lerp(564, 555, m), w, h, { r: wob, px: .025 * Math.sin(t * 3 + .6), py: .02 * Math.cos(t * 2.6) }), 50, { tipo: 'escuro', ang: t * 120 + 200 }), { a, b: 9 * (1 - inv(3.4, 3.6, t)) });
  const ai = inv(3.5, 3.62, t) * (1 - inv(4.16, 4.24, t)); if (ai > 0) camada(() => icone('prompt', 360, 565, 41 * s, { cor: '#fff', w: .23, r: wob }), { a: ai, b: 8 * (1 - inv(3.5, 3.68, t)) + 5 * inv(4.14, 4.24, t) });
  if (t > 4.25) { T(t, TX.editado[0], 151, 363, 501, { de: 4.25, tema: 'azul', cor: '#bcd6fd', amp: .16, esc: .02 }); T(t, TX.editado[1], 151, 427, 581, { de: 4.25, tema: 'azul', amp: .12, esc: .024 });
    const e = inv(4.28, 4.36, t), k = P(t, 4.4, 4.82, E.io), x = lerp(151, 550, k); X.save(); X.globalAlpha = e; rr(151, 633, 399, 8, 4); X.fillStyle = 'rgba(188,206,252,.2)'; X.fill(); if (k > 0) { sombra('rgba(51,139,255,.7)', 10); rr(151, 632.5, x - 151, 9, 4.5); X.fillStyle = lg(151, 0, 550, 0, '#246df9', '#6dbaff'); X.fill(); semSombra(); } const v = treme(k * .5 * (1 - k), 2, 0) * 0 + Math.sin(PI * k) * .22; bola(x, 637, 20 + 3 * Math.sin(PI * k), { lisa: 1, sombra: .4, sx: 1 + v, sy: 1 - v * .4 }); X.restore(); }
  const c = pop(t, 4.88, 3.4, .48); if (c > 0) G(() => { bola(518, 490, 24, { cor: '#1564f7', brilho: 0, sombra: .6 }); icone('check', 518, 490, 14, { cor: '#fff', w: .24, k: P(t, 4.93, 5.05) }); }, { cx: 518, cy: 490, s: c });
}
const RIN = [[5.42, 60], [5.5, 92], [5.58, 137], [5.67, 168], [5.75, 182], [5.85, 184], [6.1, 176], [6.7, 172], [7.3, 169]];
function cena4(t) { // cinco regras
  fundo('luz'); const ri = trilha(RIN, t), ro = ri * 1.58, a = inv(5.42, 5.62, t); X.save(); X.globalAlpha = a; anel(360, 557, ri, 'rgba(167,177,201,.6)', 1.8); anel(360, 557, ro, 'rgba(177,187,209,.45)', 1.8); X.restore();
  const am = inv(5.25, 5.7, t), rot = 8.6 * am * Math.cos(TAU * (t - 5.72) / 2.05), ga = rad((t - 5.3) * 170), s = .985 + .03 * P(t, 5.17, 5.4, E.outBack) + (t - 5.4) * .003;
  X.save(); X.globalAlpha = inv(5.15, 5.25, t); X.save(); sombra('rgba(61,157,255,.62)', 40, Math.sin(ga) * 16, Math.cos(ga) * 16); X.fillStyle = '#277bfb'; quad(cantos(360, 557, 172 * s, 172 * s, { r: rot, px: .035 * Math.sin(t * 3.1), py: .03 * Math.cos(t * 2.7) }), 46); X.fill(); X.restore();
  cartao(cantos(360, 557, 175 * s, 175 * s, { r: rot, px: .035 * Math.sin(t * 3.1), py: .03 * Math.cos(t * 2.7) }), 46, { tipo: 'azul', sombra: 0, ang: t * 150 }); X.restore();
  camada(() => num('5', 360, 557, 138, '#fff', 700, .98), { a: inv(5.13, 5.24, t), b: 8 * (1 - inv(5.15, 5.27, t)) });
  const it = [['curva', 1, 52, -75, 5.42], ['camadas', 1, 52, 69, 5.5], ['borrao', 0, 38, -3, 5.53], ['amassa', 0, 38, 141, 5.58], ['onda', 1, 57, -147, 5.61]];
  for (const [n, fora, r, g, t0] of it) { const p = pop(t, t0, 2.3, .5); if (p <= 0) continue; const an = rad(g + 24.5 * (t - 6.7)), R = fora ? ro : ri, x = 360 + Math.cos(an) * R, y = 557 + Math.sin(an) * R, az = n === 'onda'; camada(() => { az ? bola(x, y, r * p, { cor: lg(x - r, y + r, x + r, y - r, '#0a3acf', [.5, '#125ef7'], [1, '#358bfd']), brilho: 0 }) : neu(x, y, r * p); icone(n, x, y, r * p * (n === 'curva' ? .52 : az ? .36 : n === 'borrao' ? .46 : .42), { cor: az ? '#fff' : AZ, w: n === 'camadas' || n === 'amassa' ? .19 : .2, k: t }); }, { a: inv(0, .1, t - t0), b: 5 * (1 - inv(0, .16, t - t0)) }); }
  T(t, TX.cinco, 130, 590, 1006, { de: 5.8, esc: .026 });
}
function cena5(t) { // e a ultima, cadeado
  fundo('azul'); const y = trilha([[7, 130], [7.1, 95], [7.2, 25], [7.3, 6], [7.4, 0]], t), a = inv(7.06, 7.28, t), ri = trilha([[7.25, 40], [7.33, 82], [7.4, 101], [7.5, 128], [7.6, 150], [7.667, 158], [7.8, 172], [8, 181], [8.2, 189], [8.5, 199], [9.4, 208]], t), ro = trilha([[7.25, 50], [7.33, 112], [7.4, 143], [7.5, 185], [7.6, 217], [7.667, 231], [7.8, 251], [8, 264], [8.2, 276], [8.5, 289], [9.4, 302]], t);
  X.save(); X.globalAlpha = inv(7.22, 7.45, t); disco(360, 665, ro, 'rgba(255,255,255,.08)'); disco(360, 665, ri, 'rgba(255,255,255,.12)'); X.restore();
  traco('#fff', 3.6); const k = P(t, 7.21, 7.55, E.io); if (k > 0) { X.beginPath(); X.arc(360, 665, 103, -PI / 2, -PI / 2 + TAU * k * .9999); X.stroke(); }
  const ab = 1 - P(t, 8.07, 8.14, E.inQuad), b = t > 8.13 ? Math.exp(-9 * (t - 8.13)) * Math.cos(TAU * 3.2 * (t - 8.13)) : 0;
  camada(() => G(() => cadeado(360, 665, 1, ab, { amassa: b }), { cx: 360, cy: 665, y: y + 5 * b, r: treme(t - 8.13, 2.6, 5) * -9 }), { a, b: 9 * (1 - a) });
  const sobe = P(t, 7.98, 8.2, E.io); G(() => T(t, TX.ultima[0], 206, 514, 369, { de: 7.12, esc: .02, tema: 'azul', amp: .9 }), { y: -10 * sobe }); T(t, TX.ultima[1], 82, 638, 447, { de: 7.97, tema: 'azul', amp: .28, esc: .017 });
}
function cena6(t) { // 1 easing
  fundo('luz'); const sx = trilha([[11.1, 0], [11.2, -14], [11.267, -45], [11.333, -170], [11.4, -330], [11.47, -500]], t), f = 1 - inv(11.22, 11.45, t); if (f <= 0) return;
  const ri = trilha([[9.35, 20], [9.4, 40], [9.5, 80], [9.6, 115], [9.7, 146], [9.8, 173], [10, 215], [10.2, 248], [10.4, 270], [10.6, 284], [11, 295], [11.5, 304]], t), ro = trilha([[9.35, 24], [9.4, 58], [9.5, 113], [9.6, 162], [9.7, 211], [9.8, 252], [10, 314], [10.2, 357], [10.4, 397], [10.6, 413], [11, 430], [11.5, 440]], t);
  camada(() => { X.save(); X.translate(sx, 0); X.globalAlpha = inv(9.33, 9.55, t); disco(360, 592, ro, 'rgba(211,219,251,.34)'); disco(360, 592, ri, 'rgba(194,219,252,.6)'); X.restore();
    G(() => { if (t > 9.33) { X.save(); X.globalAlpha = inv(9.33, 9.42, t); selo('1', 146, 592, 55, 1); X.restore(); } arcos(146, 592, 86, 5, -78 + (t - 10) * 14, inv(9.52, 9.95, t), { cor: '#bed3f5', corV: '#1360ef' }); G(() => T(t, TX.dica[0], 258, 595, 631, { de: 10.05, esc: .042, amp: .42 }), { cx: 258, cy: 631, y: trilha([[10.2, 0], [10.333, 13], [10.4, 8], [10.467, -13], [10.533, -13], [10.6, -5], [10.75, 0]], t), s: trilha([[10.28, 1], [10.4, 1.1], [10.467, 1.085], [10.533, 1.055], [10.6, 1.03], [10.75, 1]], t) }); }, { x: sx }); }, { b: 9 * (1 - f), a: f });
}
const CV = [[172, 775], [275, 500], [370, 440], [545, 428]], bez = (p, u) => [0, 1].map(c => (1 - u) ** 3 * p[0][c] + 3 * u * (1 - u) ** 2 * p[1][c] + 3 * u * u * (1 - u) * p[2][c] + u ** 3 * p[3][c]);
const uDeX = (p, x) => { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; bez(p, m)[0] < x ? a = m : b = m; } return (a + b) / 2; };
function cena7(t) { // a curva de velocidade
  if (t < 11.1 || t > 13) return; const s = inv(12.76, 13, t), e = E.inQuad(s), dx = trilha([[11.1, 460], [11.2, 220], [11.267, 128], [11.3, 88], [11.4, 27], [11.5, 10], [11.6, 5], [11.8, 0]], t), z = lerp(.985, 1.02, inv(11.4, 12.7, t));
  camada(() => G(() => { T(t, TX.curva, 70, 650, 268, { de: 11.3, esc: .0195, amp: .25 });
    camada(() => G(() => {
      cartao([[117, 360], [602, 347], [602, 832], [115, 850]], 45, { ang: t * 110 - 60 }); X.save(); traco('rgba(169,180,206,.42)', 1.5); for (let i = 0; i < 5; i++) { X.beginPath(); X.moveTo(172, 449 + i * 81.5); X.lineTo(545, 430 + i * 81); X.stroke(); } X.restore();
      const x = lerp(172, 545, E.traca(inv(11.56, 12.56, t))), u = uDeX(CV, x), N = 60; if (u > .004) {
        X.save(); X.beginPath(); X.moveTo(172, 775); for (let i = 0; i <= N; i++) X.lineTo(...bez(CV, u * i / N)); X.lineTo(x, 758); X.closePath(); X.fillStyle = lg(0, 430, 0, 765, 'rgba(115,165,249,.42)', [.5, 'rgba(146,185,251,.24)'], [1, 'rgba(167,200,253,0)']); X.fill();
        sombra('rgba(54,113,246,.35)', 12, 8); traco(lg(172, 775, 545, 430, '#0734c4', [.45, '#125ef7'], [1, '#4ea3ff']), 14); X.beginPath(); for (let i = 0; i <= N; i++) { const p = bez(CV, u * i / N); i ? X.lineTo(...p) : X.moveTo(...p); } X.stroke(); X.restore(); }
      const [bx, by] = bez(CV, u); bola(bx, by, 31, { lisa: 1, sombra: .5 }); X.save(); X.transform(1, -.03, 0, 1, 0, 5.4); T(t, TX.easeout, 175, 333, 424, { de: 11.87, amp: .1, corF: COR.navy }); X.restore();
    }, { x: dx, r: -4.4 * (1 - P(t, 11.35, 12, E.ioSine)) }), { a: inv(11.12, 11.3, t), b: 6 * (1 - inv(11.15, 11.36, t)) });
  }, { s: z, cy: 600, y: -105 * e }), { b: 15 * e, a: 1 - E.inQuad(s) });
}
const TRI = [165, 165, 181, 212, 243, 271, 297, 322, 346, 367, 387, 407, 424, 440, 454, 468, 480, 491, 501, 509, 517, 524, 530, 535, 540, 544, 547, 550, 552, 554, 555, 556, 557, 558, 558, 559, 559].map((x, i) => [13 + i / 30, x]);
function cena8(t) { // entra rapido e freia
  if (t < 12.82) return; const y = trilha([[12.82, -80], [12.9, -62], [13, -20], [13.1, -4], [13.2, 2], [13.35, 0]], t), z = lerp(1, 1.012, inv(13.2, 14.8, t));
  G(() => { T(t, TX.entra[0], 94, 629, 400, { de: 12.95, esc: .013, amp: .8 }); T(t, TX.entra[1], 223, 500, 501, { de: 13.6, amp: .55 });
    camada(() => G(() => { cartao([[76, 570], [643, 570], [643, 710], [76, 710]], 70, { ang: t * 130 + 30 }); X.fillStyle = 'rgba(199,212,239,.6)'; const x = trilha(TRI, t), xa = trilha(TRI, t - .02), v = (x - xa) / .02; rr(150, 634, 419, 12, 6); X.fill();
      for (const g of [160, 259, 340, 407, 458, 497, 525, 543]) { const a = inv(g + 6, g + 44, x); if (g < 545 && a > 0) { X.save(); X.globalAlpha = a; disco(g, 640, 32, '#c9d9f9'); X.lineWidth = 1.6; X.strokeStyle = 'rgba(255,255,255,.75)'; X.stroke(); X.restore(); } }
      const q = clamp(v / 930); bola(x, 640, lerp(38, 40, inv(13.6, 14, t)), { lisa: 1, sombra: .45, sx: 1 + .32 * q, sy: 1 - .05 * q }); }, { y }), { a: inv(12.84, 12.97, t), b: 10 * (1 - inv(12.84, 13, t)) });
    const p = trilha([[13.9, 90], [14, 42], [14.1, 12], [14.2, -5], [14.3, -7], [14.45, 0]], t); if (t > 13.9) { X.save(); X.globalAlpha = inv(13.92, 14.08, t); pilula(118, 756 + p, 483, 78); X.restore(); X.save(); X.translate(0, p); T(t, TX.pede, 217, 507, 806, { de: 14.04, amp: .1, tema: 'azul', cor: '#dae7fe' }); X.restore(); }
  }, { s: z });
}
