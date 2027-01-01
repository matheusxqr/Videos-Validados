// Reel de venda da luneta no estilo "5 dicas" v1. Tempo em segundos do reel. Cada cena reaproveita trilhas, molas e trocas da v1.
const VID = [...Array(8)].map((_, i) => { const im = new Image(); im.src = `v/${i}.jpg`; return im; });
const quadroV = (i, q, x, y, w, h) => { const f = clamp(Math.floor(Math.max(0, q) * 20), 0, 55), im = VID[i], sw = im.width / 8, sh = im.height / 7; X.imageSmoothingQuality = 'high'; X.drawImage(im, (f % 8) * sw + 1, (f >> 3) * sh + 1, sw - 2, sh - 2, x, y, w, h); };
const cartaoV = (i, q, x, y, w, h, r, o = {}) => G(() => { X.save(); sombra(...(o.sombra || ['rgba(50,20,8,.42)', 26, 16])); X.fillStyle = '#2b1b11'; rr(x - w / 2, y - h / 2, w, h, r); X.fill(); X.restore(); X.save(); rr(x - w / 2, y - h / 2, w, h, r); X.clip(); quadroV(i, q, x - w / 2, y - h / 2, w, h); X.restore(); X.lineWidth = o.borda ?? 2.6; X.strokeStyle = brilho(x, y, o.ang ?? 0, '255,240,220', .95); rr(x - w / 2, y - h / 2, w, h, r); X.stroke(); }, { cx: x, cy: y, r: o.r || 0, s: o.s ?? 1 });
// marca
const SUBS = NOME_D.match(/M[^M]+/g), LETRAS = [[0], [1], [2], [3, 4], [5], [6, 7]].map(g => new Path2D(g.map(i => SUBS[i]).join(''))), LCX = [880, 1300, 1810, 2320, 2790, 3130];
function letreiro(t, x0, x1, base, de, o = {}) { const z = (x1 - x0) / (3330 - 775), q = t - de; if (q < 0) return; const dy = trilha(SALTO, q) * (o.amp ?? .3); LETRAS.forEach((p, i) => { const k = inv(i * .03, i * .03 + .2, q); if (k <= 0) return; const e = E.outCubic(k), s = lerp(.42, 1, e); camada(() => { X.save(); X.translate(x0 + (LCX[i] - 775) * z + (1 - e) * 24, base + dy); X.scale(z * s, z * s); X.translate(-LCX[i], -751); X.fillStyle = o.cor || '#2B180A'; X.fill(p); X.restore(); }, { a: clamp(k * 1.25), b: (1 - e) * 6 }); }); }
function simbolo(x, y, r, cor, giro = 0, abre = 1) { X.save(); X.translate(x, y); X.scale(r / 100, r / 100); X.rotate(rad(-38 + giro)); X.translate(-120, -120); X.fillStyle = cor; PEC.forEach(([a, b, w, h, q], i) => { const d = (1 - abre) * [46, 0, -56][i]; X.beginPath(); X.roundRect(a + d, b, w, h, q); X.fill(); }); X.restore(); }
// icones novos, caixa -1..1
Object.assign(ICO, {
  talher: () => { X.beginPath(); X.moveTo(-.42, -.85); X.lineTo(-.42, .85); X.moveTo(-.72, -.85); X.lineTo(-.72, -.4); X.bezierCurveTo(-.72, -.02, -.12, -.02, -.12, -.4); X.lineTo(-.12, -.85); X.moveTo(.46, .85); X.lineTo(.46, -.85); X.bezierCurveTo(.86, -.7, .86, -.05, .72, .12); X.lineTo(.46, .12); X.stroke(); },
  sacola: () => { X.beginPath(); X.moveTo(-.68, -.36); X.lineTo(.68, -.36); X.lineTo(.8, .85); X.lineTo(-.8, .85); X.closePath(); X.stroke(); X.beginPath(); X.moveTo(-.34, -.06); X.lineTo(-.34, -.46); X.bezierCurveTo(-.34, -.98, .34, -.98, .34, -.46); X.lineTo(.34, -.06); X.stroke(); },
  cruz: () => { const a = .28, b = .82; X.beginPath(); [[-a, -b], [a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a]].forEach((p, i) => i ? X.lineTo(...p) : X.moveTo(...p)); X.closePath(); X.stroke(); },
  capacete: () => { X.beginPath(); X.moveTo(-.7, .36); X.bezierCurveTo(-.7, -.86, .7, -.86, .7, .36); X.moveTo(-.92, .4); X.lineTo(.92, .4); X.moveTo(-.22, -.5); X.lineTo(-.22, -.02); X.moveTo(.22, -.5); X.lineTo(.22, -.02); X.stroke(); },
  loja: () => { X.beginPath(); X.moveTo(-.66, -.1); X.lineTo(-.66, .8); X.lineTo(.66, .8); X.lineTo(.66, -.1); X.moveTo(-.66, -.78); X.lineTo(.66, -.78); X.lineTo(.88, -.3); X.bezierCurveTo(.88, .1, .3, .1, .3, -.28); X.bezierCurveTo(.3, .1, -.3, .1, -.3, -.28); X.bezierCurveTo(-.3, .1, -.88, .1, -.88, -.3); X.closePath(); X.moveTo(-.2, .8); X.lineTo(-.2, .36); X.lineTo(.2, .36); X.lineTo(.2, .8); X.stroke(); },
  carro: () => { X.beginPath(); X.moveTo(-.86, .42); X.lineTo(-.86, 0); X.lineTo(-.56, -.08); X.lineTo(-.34, -.52); X.lineTo(.34, -.52); X.lineTo(.6, -.08); X.lineTo(.86, .04); X.lineTo(.86, .42); X.closePath(); X.stroke(); for (const x of [-.46, .46]) { X.beginPath(); X.arc(x, .46, .2, 0, TAU); X.stroke(); } },
  casa: () => { X.beginPath(); X.moveTo(-.86, -.04); X.lineTo(0, -.8); X.lineTo(.86, -.04); X.moveTo(-.62, -.2); X.lineTo(-.62, .78); X.lineTo(.62, .78); X.lineTo(.62, -.2); X.moveTo(-.18, .78); X.lineTo(-.18, .28); X.lineTo(.18, .28); X.lineTo(.18, .78); X.stroke(); },
  xicara: () => { X.beginPath(); X.moveTo(-.7, -.24); X.lineTo(.46, -.24); X.lineTo(.46, .3); X.bezierCurveTo(.46, .9, -.7, .9, -.7, .3); X.closePath(); X.moveTo(.46, -.08); X.bezierCurveTo(1, -.12, 1, .46, .46, .4); X.moveTo(-.34, -.82); X.lineTo(-.34, -.54); X.moveTo(.1, -.82); X.lineTo(.1, -.54); X.stroke(); },
  pin: () => { X.beginPath(); X.moveTo(0, .9); X.bezierCurveTo(-.3, .5, -.66, .16, -.66, -.24); X.bezierCurveTo(-.66, -1.1, .66, -1.1, .66, -.24); X.bezierCurveTo(.66, .16, .3, .5, 0, .9); X.closePath(); X.stroke(); X.beginPath(); X.arc(0, -.24, .23, 0, TAU); X.stroke(); },
  link: () => { for (const s of [1, -1]) { X.save(); X.rotate(rad(-45)); X.scale(s, s); X.beginPath(); X.moveTo(-.02, -.3); X.lineTo(.52, -.3); X.bezierCurveTo(.96, -.3, .96, .3, .52, .3); X.lineTo(.2, .3); X.stroke(); X.restore(); } },
  estrela: () => { X.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .4 : .88, a = rad(-90 + i * 36); i ? X.lineTo(r * Math.cos(a), r * Math.sin(a)) : X.moveTo(r * Math.cos(a), r * Math.sin(a)); } X.closePath(); X.stroke(); },
});
const iris = (t, t0, x, y, fn) => { const r = trilha([[0, 47], [.033, 51], [.066, 80], [.1, 108], [.133, 150], [.166, 245], [.2, 382], [.233, 575], [.266, 780], [.293, 1200]], t - t0); if (t < t0) return; X.save(); circ(x, y, r); X.clip(); fn(); X.restore(); };

// ================================================================ A. voce precisa de videos editados nesse nivel
const A = { b: [.53, .86, 1.2], sai: 2.5, var: [1.63, 1.87] };
const ABP = [[.22, [206, 370]], [.27, [210, 372]], [.33, [210, 381]], [.4, [210, 400]], [.47, [213, 430]], [.53, [222, 446]], [.61, [255, 376]], [.7, [291, 351]], [.79, [326, 384]], [.86, [356, 460]], [.95, [393, 392]], [1.03, [426, 370]], [1.12, [464, 396]], [1.2, [497, 460]], [1.29, [545, 420]], [1.38, [590, 430]], [1.46, [628, 486]], [1.54, [652, 570]], [1.6, [648, 632]], [1.65, [612, 652]], [1.7, [520, 653]], [1.76, [330, 653]], [1.82, [165, 653]], [1.87, [92, 658]], [1.93, [64, 692]], [1.98, [62, 746]]];
const APR = [[640, 722, 1], [600, 726, 6], [520, 722, 10], [420, 718, 11], [320, 726, 11], [235, 742, 11], [168, 756, 11], [152, 752, 9], [190, 730, 9], [186, 718, 7], [150, 726, 9], [105, 744, 9], [62, 748, 2]].reverse();
const ALL = [[36, 610, 3], [32, 640, 6], [31, 665, 8], [32, 690, 9], [36, 712, 10], [44, 734, 11], [56, 752, 11], [72, 766, 10], [92, 775, 9], [118, 772, 7], [146, 762, 6], [170, 756, 4], [192, 758, 1]].reverse();
const titA = () => { T(0, 'você **precisa** de', 128, 592, 306, {}); letrasSoltas('vídeos', 132, 588, 600, () => ({})); T(0, 'editados', 224, 496, 676, {}); };
function lA(t) {
  fundo('luz'); const s0 = A.sai, sai = inv(s0, s0 + .15, t), dr = lerp(1, 1.022, t / 2.5), bx = trilha(ABP, t)[0], [v0, v1] = A.var;
  camada(() => G(() => {
    T(t, 'você **precisa** de', 128, 592, 306, {});
    letrasSoltas('vídeos', 132, 588, 600, (i, l) => { const d = t - A.b[i >> 1]; if (d < -.02) return {}; const e = d < .012 ? inv(-.02, .012, d) : Math.exp(-10.5 * d) * Math.cos(TAU * 2.55 * d); return { y: 42 * e, sy: 1 - .34 * Math.max(e, -.25), sx: 1 + .13 * Math.max(e, -.2) }; });
    const corta = (a, b, fn) => { X.save(); X.beginPath(); X.rect(a, 610, b - a, 130); X.clip(); fn(); X.restore(); };
    if (t < v0) T(0, 'editados', 224, 496, 676, {}); else if (t < v1) { corta(-50, bx, () => G(() => T(0, 'editados', 224, 496, 676, {}), { x: -26 * inv(v0, v1, t) })); corta(bx, 800, () => G(() => T(9, 'nesse **nível**', 150, 578, 688, {}), { x: 34 * (1 - P(t, v0, v1 + .1)) })); }
    else { const k = P(t, v0, v1 + .1), w = treme(t - 2.2, 3.4, 9) * 7; G(() => T(9, 'nesse **nível**', 150, 578, 688, {}), { x: 34 * (1 - k), y: w }); }
  }, { s: dr, cy: 600, y: -250 * E.inQuad(sai) }), { b: 15 * sai, a: 1 - E.inQuad(sai) });
  const ka = P(t, 1.97, 2.34, E.ioSine), m = E.ioSine(inv(s0 - .03, s0 + .07, t)), pr = APR.map((p, i) => p.map((v, j) => lerp(v, ALL[i][j], m)));
  X.globalAlpha = 1 - inv(s0 + .07, s0 + .12, t); G(() => pincel(pr, 0, ka, lg(62, 0, 640, 0, '#d79c61', [.5, '#bb7639'], [1, '#a25423'])), { s: dr, y: 6 }); X.globalAlpha = 1;
  if (t < .29) aviao(pts5(trilha(AV, t)));
  if (t > .2 && t < 1.99) { const [x, y] = trilha(ABP, t), [x2, y2] = trilha(ABP, t - .02), v = Math.hypot(x - x2, y - y2) / .02, r = 40 * P(t, .2, .3, E.outBack) * (1 - .45 * inv(1.5, 1.6, t)) * (1 - .62 * inv(1.86, 1.97, t)); let e = 0; for (const i of A.b) e = Math.max(e, 1 - Math.abs(t - i) / .042); const q = clamp((v - 1200) / 2600) * inv(1.6, 1.66, t); bola(x, y, r, { lisa: 1, sombra: 0, sx: 1 + .24 * clamp(e) + .5 * q, sy: 1 - .27 * clamp(e) - .16 * q }); }
}
// ================================================================ B. pro seu negocio? (cena2 da v1)
const DB = .52;
function lB(tt) {
  const t = tt - DB, c = 'rgba(211,182,154,.42)', a = inv(2.05, 2.3, t); X.save(); X.globalAlpha = a; anel(360, 588, trilha(R1, t), c, 1.8); anel(360, 588, trilha(R2, t), c.replace('.42', '.3'), 1.8); X.restore();
  const dx = trilha([[1.95, -610], [2, -470], [2.08, -195], [2.17, -75], [2.25, -33], [2.33, -5], [2.42, 6], [2.5, 6], [3, 0]], t), dy = trilha([[2, -14], [2.08, -10], [2.17, 9], [2.25, 16], [2.33, -2], [2.42, -7], [2.5, 4], [2.7, 0]], t), al = inv(1.95, 2.1, t);
  X.save(); X.globalAlpha = al; pilula(231 + dx, 471 + dy, 300, 96); X.restore(); X.save(); X.translate(dx, dy); T(t, 'pro **seu**', 287, 477, 534, { de: 2.14, amp: .12, tema: 'azul', esc: .021 }); X.restore();
  const s1 = pop(t, 2.14, 2.6, .62); if (s1 > 0) G(() => bolaSeta(165, 518, 43, lerp(-46, 0, P(t, 2.25, 2.45, E.io))), { cx: 165, cy: 518, s: s1, x: dx * .55, y: dy });
  const d2 = trilha([[2.35, 330], [2.42, 170], [2.5, 90], [2.58, 26], [2.67, -22], [2.75, -28], [2.83, -18], [2.92, -6], [3, 0]], t), y2 = trilha([[2.42, -14], [2.5, 6], [2.58, 9], [2.67, -4], [2.75, -7], [2.9, 0]], t);
  if (t > 2.36) { X.save(); X.globalAlpha = inv(2.36, 2.52, t); pilulaBranca(122 + d2, 590 + y2, 373, 99); X.restore(); X.save(); X.translate(d2, y2); T(t, '**negócio?**', 186, 431, 654, { de: 2.44, amp: .12 }); X.restore();
    const r = trilha([[3.2, 43], [3.267, 47], [3.3, 51]], t), f = inv(3.18, 3.26, t);
    X.save(); X.globalAlpha = inv(2.38, 2.5, t); if (t < 3.27) bolaSeta(556 + d2 * 1.05, 640 + y2, 43, 180 + lerp(-30, 0, P(t, 2.45, 2.75)), 1 - f); X.restore();
    if (t >= 3.18) { X.save(); X.globalAlpha = f; if (t < 3.36) bola(556, 640 + 5 * f, trilha([[3.2, 43], [3.267, 47], [3.3, 51], [3.333, 80], [3.367, 108]], t), { lisa: 1, sombra: t < 3.32 ? .7 : 0, cor: '#a85924' }); X.restore(); iris(t, 3.267, 556, 645, () => lC(tt)); }
  }
}
// ================================================================ C. todos esses aqui foi a gente que fez: parede com os videos de verdade (fileiras do "+100 sons")
function lC(t) {
  fundo('azul'); const q = t - 3.85, ent = 1 - P(t, 3.8, 4.5, E.outQuart);
  const fila = (cx, cy, v, ids, dir, k) => { const L = 268; for (let j = -2; j <= 2; j++) { const x = cx + q * v + j * L + dir * ent * 620, y = cy - (x - 360) * .212; if (x < -190 || x > 910) continue; const id = ids[((j % 4) + 4) % 4], p = pop(t, 3.86 + (j + 2) * .05, 2.2, .6); cartaoV(id, t - 3.7, x, y, 232, 412, 34, { r: -12, ang: t * 90 + j * 80, s: lerp(.8, 1, p) }); } };
  fila(360, 222, -74, [0, 4, 6, 2], 1, 0); fila(360, 1064, 74, [5, 3, 1, 7], -1, 1);
  const o1 = { de: 4.05, ate: 5.12, esc: .02, tema: 'azul', amp: .42, saiPx: 30, saiD: .13 };
  T(t, 'todos **esses**', 158, 562, 622, o1); T(t, '**aqui**', 268, 452, 716, { ...o1, de: 4.56 });
  T(t, 'foi **a gente**', 170, 550, 622, { de: 5.17, esc: .018, tema: 'azul', amp: .42 }); T(t, 'que **fez**', 238, 482, 712, { de: 5.5, esc: .02, tema: 'azul', amp: .35 });
}
// ================================================================ D. com a luneta (cena4 da v1): azulejo com o simbolo e icones em orbita
const DD = 1.25;
function lD(tt) {
  const t = tt - DD; fundo('luz'); const ri = trilha(RIN, t), ro = ri * 1.58, a = inv(5.42, 5.62, t); X.save(); X.globalAlpha = a; anel(360, 557, ri, 'rgba(190,174,159,.6)', 1.8); anel(360, 557, ro, 'rgba(199,184,170,.45)', 1.8); X.restore();
  const am = inv(5.25, 5.7, t), rot = 8.6 * am * Math.cos(TAU * (t - 5.72) / 2.05), ga = rad((t - 5.3) * 170), s = .985 + .03 * P(t, 5.17, 5.4, E.outBack) + (t - 5.4) * .003, c4 = () => cantos(360, 557, 175 * s, 175 * s, { r: rot, px: .035 * Math.sin(t * 3.1), py: .03 * Math.cos(t * 2.7) });
  X.save(); X.globalAlpha = inv(5.15, 5.25, t); X.save(); sombra('rgba(202,139,68,.62)', 40, Math.sin(ga) * 16, Math.cos(ga) * 16); X.fillStyle = '#b76e2f'; quad(c4(), 46); X.fill(); X.restore(); cartao(c4(), 46, { tipo: 'azul', sombra: 0, ang: t * 150 }); X.restore();
  camada(() => simbolo(360, 557, 65 * s, '#F6F0E9', rot + 40 * (1 - P(t, 5.15, 5.6, E.outBack)), mola(t - 5.22, 2.4, .52)), { a: inv(5.13, 5.24, t), b: 8 * (1 - inv(5.15, 5.27, t)) });
  const it = [['play', 1, 52, -75, 5.42], ['camadas', 1, 52, 69, 5.5], ['T', 0, 38, -3, 5.53], ['curva', 0, 38, 141, 5.58], ['onda', 1, 57, -147, 5.61]];
  for (const [n, fora, r, g, t0] of it) { const p = pop(t, t0, 2.3, .5); if (p <= 0) continue; const an = rad(g + 24.5 * (t - 6.7)), R = fora ? ro : ri, x = 360 + Math.cos(an) * R, y = 557 + Math.sin(an) * R, az = n === 'onda'; camada(() => { az ? bola(x, y, r * p, { cor: lg(x - r, y + r, x + r, y - r, '#873614', [.5, '#a75620'], [1, '#c07c39']), brilho: 0 }) : neu(x, y, r * p); icone(n, x, y, r * p * (n === 'curva' ? .46 : az ? .36 : n === 'play' ? .36 : .42), { cor: az ? '#fff' : AZ, w: n === 'camadas' ? .19 : .2, k: t }); }, { a: inv(0, .1, t - t0), b: 5 * (1 - inv(0, .16, t - t0)) }); }
  letreiro(tt, 142, 578, 1010, 7.0);
}
// ================================================================ E. voce tem videos de qualidade (cena5): selo que assenta na batida
const DE = 1.7, HIT = 9.66;
function lE(tt) {
  const t = tt - DE; fundo('azul'); const y = trilha([[7, 130], [7.1, 95], [7.2, 25], [7.3, 6], [7.4, 0]], t), a = inv(7.06, 7.28, t), ri = trilha([[7.25, 40], [7.33, 82], [7.4, 101], [7.5, 128], [7.6, 150], [7.667, 158], [7.8, 172], [8, 181], [8.2, 189], [8.5, 199], [9.4, 208]], t), ro = trilha([[7.25, 50], [7.33, 112], [7.4, 143], [7.5, 185], [7.6, 217], [7.667, 231], [7.8, 251], [8, 264], [8.2, 276], [8.5, 289], [9.4, 302]], t), q = tt - HIT, pu = treme(q, 1.6, 5) * 26;
  X.save(); X.globalAlpha = inv(7.22, 7.45, t); disco(360, 665, ro + pu * 1.3, 'rgba(255,255,255,.08)'); disco(360, 665, ri + pu, 'rgba(255,255,255,.12)'); X.restore();
  traco('#fff', 3.6); const k = P(t, 7.21, 7.55, E.io); if (k > 0) { X.beginPath(); X.arc(360, 665, 118, -PI / 2, -PI / 2 + TAU * k * .9999); X.stroke(); }
  const fe = P(tt, HIT - .08, HIT, E.inQuad), b = q > 0 ? Math.exp(-9 * q) * Math.cos(TAU * 3.2 * q) : 0;
  camada(() => G(() => { X.save(); sombra('rgba(90,36,14,.35)', 18, 10); X.fillStyle = '#fff'; X.beginPath(); for (let i = 0; i <= 120; i++) { const g = i / 120 * TAU, r = 72 + 5.5 * Math.cos(g * 12); X.lineTo(360 + r * Math.cos(g), 665 + r * Math.sin(g)); } X.closePath(); X.fill(); X.restore(); anel(360, 665, 55, 'rgba(167,86,32,.35)', 2.4);
    const e = 1 - inv(HIT - .05, HIT + .02, tt); if (e > 0) { X.save(); X.globalAlpha *= e; icone('estrela', 360, 663, 30, { cor: '#a75620', w: .17 }); X.restore(); } icone('check', 360, 666, 36, { cor: '#a75620', w: .3, k: P(tt, HIT - .03, HIT + .12, E.lin) * (q > -.03 ? 1 : 0) });
  }, { cx: 360, cy: 665, y: y + 5 * b, s: 1 + .16 * inv(7.6, 7.9, t) * (1 - fe) - .1 * b, r: lerp(-26 + 14 * inv(7.2, 7.85, t), 0, fe) + treme(q, 2.6, 5) * -9 }), { a, b: 9 * (1 - a) });
  if (q > -.02 && q < .6) for (let i = 0; i < 12; i++) { const g = rad(i * 30 + 15), e = P(q, 0, .42, E.outCubic), r0 = lerp(120, 178, e), r1 = lerp(126, 196, P(q, 0, .3, E.outCubic)); X.save(); X.globalAlpha *= 1 - inv(.2, .5, q); traco('#f5e3ce', 5 * (1 - e * .6)); X.beginPath(); X.moveTo(360 + r0 * Math.cos(g), 665 + r0 * Math.sin(g)); X.lineTo(360 + r1 * Math.cos(g), 665 + r1 * Math.sin(g)); X.stroke(); X.restore(); }
  const so = P(tt, 9.44, 9.66, E.io); G(() => T(tt, 'você tem **vídeos**', 108, 612, 352, { de: 8.79, esc: .019, tema: 'azul', amp: .7 }), { y: -8 * so }); T(tt, 'de **qualidade**', 118, 602, 442, { de: 9.47, tema: 'azul', amp: .28, esc: .017 });
}
// ================================================================ F. preco baixo (cena6)
const DF = 1.16;
function lF(tt) {
  const t = tt - DF, sx = trilha([[11.7, 0], [11.8, -14], [11.867, -45], [11.933, -170], [12, -330], [12.07, -500]], tt), f = 1 - inv(11.82, 12.05, tt); if (f <= 0) return;
  const ri = trilha([[9.35, 20], [9.4, 40], [9.5, 80], [9.6, 115], [9.7, 146], [9.8, 173], [10, 215], [10.2, 248], [10.4, 270], [10.6, 284], [11, 295], [11.5, 304]], t), ro = trilha([[9.35, 24], [9.4, 58], [9.5, 113], [9.6, 162], [9.7, 211], [9.8, 252], [10, 314], [10.2, 357], [10.4, 397], [10.6, 413], [11, 430], [11.5, 440]], t), h = tt - 11.14, bq = h > 0 ? Math.exp(-9 * h) * Math.cos(TAU * 2.9 * h) : 0;
  camada(() => { X.save(); X.translate(sx, 0); X.globalAlpha = inv(9.33, 9.55, t); disco(360, 592, ro, 'rgba(237,217,193,.34)'); disco(360, 592, ri, 'rgba(236,212,184,.6)'); X.restore();
    G(() => { if (t > 9.33) { X.save(); X.globalAlpha = inv(9.33, 9.42, t); G(() => { selo('R$', 146, 592, 55, 1); }, { cx: 146, cy: 647, sx: 1 + .1 * bq, sy: 1 - .13 * bq }); X.restore(); } arcos(146, 592, 86, 5, -78 + (t - 10) * 14 + 50 * P(tt, 11.1, 11.6), inv(9.52, 9.95, t), { cor: '#e5cdb1', corV: '#a45726' });
      T(tt, 'preço', 262, 432, 545, { de: 10.82, esc: .026, amp: .4 }); if (h > -.06) { const y = h < 0 ? lerp(-150, 0, inv(-.06, 0, h)) : 16 * bq; camada(() => G(() => T(9, '**baixo**', 258, 608, 672, {}), { cx: 430, cy: 672, y, sx: 1 + .07 * bq, sy: 1 - .16 * bq }), { a: inv(-.06, -.01, h) }); } }, { x: sx }); }, { b: 9 * (1 - f), a: f });
}
// ================================================================ G. entrega sempre no prazo (cena8)
const DG = -.95, TRG = TRI.map(([a, x]) => [a, x]);
function lG(tt) {
  const t = tt - DG; if (t < 12.82) return; const y = trilha([[12.82, -80], [12.9, -62], [13, -20], [13.1, -4], [13.2, 2], [13.35, 0]], t), z = lerp(1, 1.012, inv(13.2, 14.8, t)), f = inv(13.52, 13.6, tt), X0 = trilha(TRG, t), sq = treme(tt - 12.9, 3.2, 8);
  G(() => { T(t, 'e **entrega**', 150, 570, 388, { de: 12.95, esc: .016, amp: .8 }); T(tt, 'sempre no **prazo**', 122, 598, 487, { de: 12.55, amp: .5, esc: .017 });
    camada(() => G(() => { cartao([[76, 570], [643, 570], [643, 710], [76, 710]], 70, { ang: t * 130 + 30 }); X.fillStyle = 'rgba(227,209,187,.6)'; const xa = trilha(TRG, t - .02), v = (X0 - xa) / .02; rr(150, 634, 419, 12, 6); X.fill(); X.fillStyle = lg(150, 0, 560, 0, 'rgba(201,138,66,.25)', '#b8702f'); rr(150, 634, X0 - 150, 12, 6); X.fill();
      for (const g of [160, 259, 340, 407, 458, 497, 525, 543]) { const a = inv(g + 6, g + 44, X0) * (1 - .75 * inv(12.7, 13.3, tt)); if (g < 545 && a > 0) { X.save(); X.globalAlpha = a; disco(g, 640, 32, '#ead5bb'); X.lineWidth = 1.6; X.strokeStyle = 'rgba(255,255,255,.75)'; X.stroke(); X.restore(); } }
      const q = clamp(v / 930); bola(X0, 640, lerp(38, 41, inv(13.6, 14, t)) * (1 + .12 * sq), { lisa: 1, sombra: .45, sx: 1 + .32 * q, sy: 1 - .05 * q }); const ck = P(tt, 12.86, 13.06, E.lin); if (ck > 0 && f < 1) { X.save(); X.globalAlpha *= 1 - f; icone('check', X0, 641, 19, { cor: '#fff', w: .24, k: ck }); X.restore(); } }, { y }), { a: inv(12.84, 12.97, t), b: 10 * (1 - inv(12.84, 13, t)) });
    const T1 = 13.0, p = trilha([[0, 90], [.1, 42], [.2, 12], [.3, -5], [.4, -7], [.55, 0]], tt - T1); if (tt > T1) { X.save(); X.globalAlpha = inv(T1 + .02, T1 + .18, tt); pilula(190, 756 + p, 340, 82); X.restore(); X.save(); X.translate(0, p); T(tt, '**entregue**', 262, 458, 808, { de: T1 + .12, amp: .1, tema: 'azul' }); X.restore(); }
  }, { s: z });
  if (tt > 13.6) { const r = trilha([[13.6, 41], [13.667, 47], [13.7, 51], [13.733, 80], [13.767, 108]], tt); if (tt < 13.76) bola(X0, 640, r, { lisa: 1, sombra: 0 }); iris(tt, 13.667, X0, 640, () => lH(tt)); }
}
// ================================================================ H. trabalhamos com todos os tipos de empresas (cena18)
const DH = -18.95, RAMO = ['loja', 'talher', 'sacola', 'cruz', 'carro', 'capacete', 'xicara', 'casa', 'loja'], TR = [14.66, 14.78, 14.9, 15.02, 15.14, 15.26, 15.38, 15.5, 15.6];
function lH(tt) {
  const t = tt - DH; fundo('azul');
  const ri = trilha([[32.82, 30], [32.867, 67], [32.9, 89], [32.933, 100], [32.967, 111], [33, 121], [33.067, 135], [33.1, 140], [33.167, 152], [33.233, 162], [33.3, 171], [33.4, 187], [33.5, 206], [33.6, 220], [33.7, 233], [33.9, 236], [34.3, 227], [34.6, 226]], t), re = trilha([[32.82, 50], [32.867, 105], [32.9, 125], [32.933, 144], [32.967, 162], [33, 175], [33.067, 196], [33.167, 219], [33.3, 248], [33.4, 270], [33.5, 296], [33.6, 320], [33.7, 338], [34, 344], [34.6, 348]], t), a = inv(32.8, 32.92, t), pu = treme(tt - 15.62, 1.5, 5) * 30;
  disco(360, 592, re + pu * 1.2, `rgba(255,255,255,${.062 * a})`); disco(360, 592, ri + pu, `rgba(255,255,255,${.105 * a})`);
  vai([[32.9, -50], [32.967, -40], [33, -30], [33.033, 2], [33.067, 18], [33.1, 18], [33.167, 11], [33.2, 0], [33.233, -6], [33.3, -7], [33.4, 0]], t, () => T(t, '**trabalhamos** com', 104, 616, 352, { de: 32.925, amp: 0, tema: 'azul', esc: .016 }));
  const fa = 1 - inv(33.62, 33.7, t); for (let i = 0; i < 5; i++) { const k = P(t, 32.99 + i * .046, 33.26 + i * .046, E.outCubic); if (k <= 0 || fa <= 0) continue; const a0 = rad(-84 + i * 72 + (t - 33) * 30); X.save(); X.globalAlpha *= fa; traco('#fff', 5); X.beginPath(); X.arc(360, 593, 107, a0, a0 + rad(53) * k); X.stroke(); X.restore(); }
  const ls = trilha([[32.8, .55], [32.833, .72], [32.867, .81], [32.9, .87], [32.933, .93], [33, 1], [33.1, 1.02], [33.3, 1]], t), la = inv(32.81, 32.93, t) * (1 - inv(33.6, 33.68, t)), rl = trilha([[33.1, 0], [33.167, 6], [33.235, -6], [33.3, 3], [33.36, -1], [33.42, 0]], t);
  if (la > 0) camada(() => icone('loja', 360, 592, 52 * ls, { cor: '#fff', w: .16, r: rl }), { a: la, b: 5 * (1 - inv(32.83, 32.93, t)) });
  const u = tt - 14.62, s = trilha([[0, 90], [.04, 120], [.073, 147], [.107, 171], [.14, 195], [.173, 213], [.207, 227], [.273, 250], [.34, 256], [.44, 243], [.54, 231], [.64, 224], [1, 222]], u) * (1 + .06 * treme(tt - 15.6, 2.4, 6)); if (u > 0) {
    let i = 0; while (i < TR.length - 1 && tt >= TR[i + 1]) i++; const q = tt - TR[i], r = trilha([[.04, 0], [.24, 1.5], [.34, 4], [.44, 6], [.59, 3], [.74, 1], [1, -1]], u) + treme(q, 4, 14) * (i % 2 ? 5 : -5), c4 = cantos(360, 592, s, s, { r, px: .025 * Math.sin(t * 4), py: .02 * Math.cos(t * 4) }); X.save(); X.globalAlpha = inv(0, .09, u);
    cartao(c4, s * .27, { tipo: 'escuro', ang: t * 160 - 80, sombra: ['rgba(225,173,121,.85)', 30, 2, 12], cor: lg(360, 592 - s / 2, 360, 592 + s / 2, '#422920', [.5, '#2b1b11'], [1, '#1a0f08']), borda: 2.8 });
    X.save(); quad(c4, s * .27); X.clip(); const k = i ? P(q, 0, .1, E.outCubic) : 1, desl = s * .8; if (k < 1) camada(() => icone(RAMO[i - 1], 360, 592 - desl * k, s * .24, { cor: '#e3b281', w: .16, r }), { a: 1 - k, b: 3 }); camada(() => icone(RAMO[i], 360, 592 + desl * (1 - k), s * .24, { cor: '#e3b281', w: .16, r }), { a: .2 + .8 * k, b: 3.4 * (1 - k) }); X.restore(); X.restore(); }
  T(tt, 'todos os **tipos** de', 176, 544, 856, { de: 14.62, tema: 'azul', amp: .35, esc: .016 });
  const w = tt - 15.57; if (w > 0) { const k = trilha([[0, 1.8], [.033, 1.73], [.067, 1.67], [.1, 1.577], [.133, 1.46], [.167, 1.35], [.233, 1.147], [.3, 1], [.37, .935], [.42, .935], [.5, .97], [.6, 1]], w); camada(() => palavra('**empresas**', 122, 598, 988, k, k, 1, { peso: 740, tema: 'azul' }), { a: inv(0, .13, w), b: 6 * (1 - inv(.02, .13, w)) }); }
}
const SI = 16.2;
function seloH(tt) { const t = tt - SI, k = encolheK(tt, SI), h = trilha([[.258, 0], [.276, 10], [.31, 35], [.343, 58], [.365, 122]], t); if (t > .365) return; X.save(); if (h > 0) { X.beginPath(); X.rect(0, 0, 720, 1280); X.arc(360, 565, h, 0, TAU, true); X.clip(); }
  encolheCena(() => lH(tt), k, [360, 565, 240, 240, 120], { fundo: 'azul', bk: trilha([[.043, 0], [.11, 3], [.176, 6], [.243, 11]], t), ak: 1 - inv(.203, .283, t), sk: trilha([[.003, 1], [.076, .955], [.11, .85], [.143, .69], [.176, .5], [.21, .4], [.243, .34]], t) }); X.restore(); if (h > 0) camada(() => anel(360, 565, h, 'rgba(255,255,255,.9)', 7), { b: 5 }); }
// ================================================================ I. restaurante, loja, clinica, construcao (cena13)
const IT = [16.64, 17.54, 18.38, 19.12], IR = [['Restaurante', 'talher', 222, 520], ['Loja', 'sacola', 222, 330], ['Clínica', 'cruz', 222, 392], ['Construção', 'capacete', 222, 502]], IY = [362, 514, 666, 818];
function lI(tt) {
  const a = inv(16.44, 16.7, tt), g = trilha([[16.42, 60], [16.5, 150], [16.6, 214], [16.8, 262], [17.2, 290], [20, 318]], tt); disco(360, 592, g * 1.42, `rgba(237,217,193,${.3 * a})`); disco(360, 592, g, `rgba(236,212,184,${.45 * a})`);
  IT.forEach((t0, i) => { const q = tt - t0; if (q <= 0) return; const dx = trilha([[0, 460], [.05, 300], [.1, 184], [.14, 118], [.18, 66], [.23, 24], [.28, 0], [.33, -11], [.4, -16], [.48, -14], [.62, -6], [.78, 0]], q), y = IY[i]; let em = 0; for (let j = i + 1; j < 4; j++) { const d = tt - IT[j] - .16; if (d > 0) em += treme(d, 2.1, 5) * -15 / (j - i); }
    camada(() => G(() => { const w = .012 * Math.sin(tt * 2.2 + i * 1.3); cartao([[82, y - 64 + w * 90], [638, y - 64 - w * 90], [638, y + 64], [82, y + 64]], 40, { ang: tt * 140 - i * 70, sombra: ['rgba(140,105,85,.22)', 24, 13] });
      const ki = Math.max(0, mola(q - .1, 2.9, .5)); G(() => { X.save(); sombra('rgba(166,89,38,.3)', 12, 6); X.fillStyle = lg(104, y + 42, 188, y - 42, '#90411a', '#c98a42'); rr(104, y - 42, 84, 84, 25); X.fill(); X.restore(); icone(IR[i][1], 146, y, 23, { cor: '#fff', w: .17 }); }, { cx: 146, cy: y, s: ki, r: -30 * (1 - ki) });
      const kt = inv(.12, .28, q); if (kt > 0) camada(() => T(tt, '**' + IR[i][0] + '**', IR[i][2], IR[i][3], y + 17, { de: t0 + .08, corF: COR.navy, amp: .08, esc: .02 }), { b: 3 * (1 - kt) });
      const c = pop(q, .42, 3.4, .48); if (c > 0) G(() => { bola(588, y, 27, { cor: '#aa5b23', brilho: 0, sombra: .6 }); icone('check', 588, y, 15, { cor: '#fff', w: .24, k: P(q, .48, .62, E.lin) }); }, { cx: 588, cy: y, s: c }); }, { x: dx + em }), { a: inv(0, .13, q), b: 8 * (1 - inv(.02, .17, q)) }); });
}
// ================================================================ J. da regiao e de todo o Brasil (noite da v1)
const GEO = (lon, lat) => [(lon + 54.4) * 9.6, -(lat + 14.2) * 9.6 * 1.02], SUL = GEO(-52.6, -28.9);
const UFC = UF.map(([c, p]) => { const q = new Path2D(); let x = 0, y = 0; for (let i = 0; i < p.length; i += 2) { i ? q.lineTo(p[i], p[i + 1]) : q.moveTo(p[i], p[i + 1]); x += p[i]; y += p[i + 1]; } q.closePath(); const n = p.length / 2; return { p: q, reg: ['41', '42', '43'].includes(c), d: Math.hypot(x / n - SUL[0], y / n - SUL[1]) }; });
const CIDS = [[-46.6, -23.5], [-43.3, -22.5], [-56.1, -15.6], [-47.9, -15.8], [-38.8, -12.9], [-35.4, -8], [-38.9, -4.4], [-48.5, -2.4], [-60, -3.4], [-66.5, -9.6], [-54.6, -20.6]].map(c => { const [x, y] = GEO(...c); return { x, y, d: Math.hypot(x - SUL[0], y - SUL[1]) }; });
const JZ = 21.42;
function lJ(t) {
  fundo('noite'); const zk = trilha([[0, 0], [.05, .02], [.1, .08], [.15, .24], [.2, .47], [.25, .67], [.3, .8], [.36, .9], [.44, .96], [.56, 1]], t - JZ), z = Math.exp(lerp(Math.log(4.6 - .3 * inv(20.3, 21.4, t)), Math.log(1.68 + .05 * inv(21.9, 23, t)), zk)), fx = SUL[0] * (1 - zk), fy = SUL[1] * (1 - zk), cy = lerp(700, 745, zk), pt = (x, y) => [360 + (x - fx) * z, cy + (y - fy) * z], [px, py] = pt(...SUL), a = inv(20.32, 20.6, t), pu = treme(t - 22.08, 1.4, 5) * 34;
  disco(360, 700, 262 + pu * 1.2, `rgba(205,143,75,${.05 * a})`); disco(360, 700, 176 + pu, `rgba(211,151,88,${.07 * a})`);
  X.save(); X.globalAlpha = a; X.translate(360, cy); X.scale(z, z); X.translate(-fx, -fy); X.lineJoin = 'round';
  for (const s of UFC) { const l = s.reg ? P(t, 20.5 + s.d * .002, 20.85 + s.d * .002) : P(t, 21.56 + s.d * .0021, 21.86 + s.d * .0021), f = s.reg ? 0 : Math.max(0, treme(t - 21.6 - s.d * .0021, 1.6, 6)); X.save(); X.translate(0, -3.4 * f); X.fillStyle = mix('#23130a', mix('#a85a26', '#e4b685', clamp(f * .8)), l); X.fill(s.p); X.strokeStyle = mix('#4a2a18', '#eecfaa', l * .8); X.lineWidth = 1.5 / Math.sqrt(z); X.stroke(s.p); X.restore(); } X.restore();
  for (let i = 0; i < 6; i++) { const q = (t - 20.62 - i * .52) / .95; if (q > 0 && q < 1) anel(px, py, lerp(12, lerp(190, 120, zk), E.outCubic(q)), `rgba(246,226,200,${.7 * (1 - q)})`, 4 * (1 - q) + 1); }
  for (const c of CIDS) { const t0 = 21.72 + c.d * .0021, m = mola(t - t0, 2.8, .48); if (m <= 0) continue; const [x, y] = pt(c.x, c.y), q = inv(t0, t0 + .5, t); if (q < 1) anel(x, y, lerp(8, 44, E.outCubic(q)), `rgba(255,240,220,${.8 * (1 - q)})`, 3); X.save(); sombra('rgba(238,207,170,.9)', 9); disco(x, y, 7.5 * m, '#fbf1e4'); X.restore(); }
  const h = t - 20.62, m = h < 0 ? 0 : Math.exp(-8 * h) * Math.cos(TAU * 2.6 * h), py0 = h < 0 ? -520 * (1 - inv(20.4, 20.62, t)) ** 1.6 : 0, R = lerp(62, 34, zk); if (t > 20.4) G(() => { X.save(); sombra('rgba(0,0,0,.45)', 16, 10); X.fillStyle = '#F6F0E9'; X.beginPath(); X.moveTo(px, py); X.bezierCurveTo(px - R * .35, py - R * .75, px - R, py - R * 1.05, px - R, py - R * 1.75); X.arc(px, py - R * 1.75, R, PI, 0); X.bezierCurveTo(px + R, py - R * 1.05, px + R * .35, py - R * .75, px, py); X.fill(); X.restore(); disco(px, py - R * 1.75, R * .8, '#a75620'); simbolo(px, py - R * 1.75, R * .66, '#F6F0E9'); }, { cx: px, cy: py, y: py0, sx: 1 + .22 * m, sy: 1 - .26 * m });
  T(t, 'da **região**', 160, 560, 330, { de: 20.52, ate: 21.36, saiD: .14, amp: .35, tema: 'noite', esc: .02 });
  T(t, 'e de **todo** o', 196, 524, 236, { de: 21.43, amp: .3, tema: 'noite', cor: '#fff', corF: '#fff', esc: .018 }); T(t, '**Brasil**', 186, 534, 366, { de: 22.02, amp: .45, tema: 'noite', esc: .026 });
}
const SK = 22.76;
function sobeJ(t) { const y = trilha([[0, 1280], [.01, 1278], [.043, 1270], [.077, 1235], [.11, 1158], [.143, 1000], [.177, 690], [.21, 370], [.243, 185], [.277, 80], [.31, 14], [.35, -30]], t - SK); if (y < 0) return; X.save(); X.beginPath(); X.roundRect(0, y - 1400, 720, 1400, 62); X.clip(); X.translate(0, y - 1280); lJ(t); X.restore(); }
// ================================================================ K. nao perca tempo (cena23): a pilula do tempo e espremida
const DK = -24.03;
function lK(tt) {
  const t = tt - DK; if (t < 46.9 || t > 48.2) return; const k = inv(47.93, 48.1, t), y = trilha([[46.93, 150], [46.967, 78], [47, 46], [47.033, 24], [47.067, 9], [47.1, 2], [47.133, -2], [47.2, -3], [47.4, 0], [48, -2]], t), w = trilha([[46.93, 540], [47.46, 552], [47.5, 540], [47.54, 495], [47.567, 455], [47.6, 422], [47.633, 405], [47.68, 398], [47.75, 402], [47.9, 402], [48, 390], [48.17, 330]], t);
  camada(() => {
    vai([[47, -10], [47.033, 6], [47.067, 0], [47.133, 14], [47.2, 13], [47.27, 2], [47.33, -4], [47.45, 0], [48, -2], [48.1, 10]], t, () => T(t, '**não** perca', 206, 514, 482, { de: 46.95, amp: 0, esc: .022 }));
    G(() => { pilula(360 - w / 2, 527, w, 131); X.save(); rr(360 - w / 2, 527, w, 131, 65); X.clip(); G(() => T(t, '**tempo**', 214, 506, 617, { de: 47.24, amp: 0, tema: 'azul', esc: .026 }), { cy: 623, sx: trilha([[46, 1.02], [47.46, 1.02], [47.5, .985], [47.54, .92], [47.567, .87], [47.6, .82], [47.633, .795], [47.75, .79], [48, .78]], t) }); X.restore(); }, { y, cy: 592 });
    const d = trilha([[47.28, -44], [47.33, -36], [47.4, -6], [47.46, 10], [47.5, 22], [47.533, 46], [47.567, 72], [47.6, 88], [47.633, 97], [47.7, 103], [47.75, 99], [47.85, 103], [48, 107], [48.17, 146]], t); bolaSeta(d, 592 + y * .3, 37, 0); bolaSeta(720 - d, 592 + y * .3, 37, 180);
  }, { b: 10 * k + 5 * (1 - inv(46.95, 47.08, t)), a: (1 - E.ioSine(k)) * inv(46.93, 46.99, t) });
}
// ================================================================ L. chame agora, clica no link da bio (cena27) e volta pro comeco
const D1 = -32.62, D2 = -31.86; // D1: cartao entrando; D2: clique, resposta, queda e aviao
const DUR = 59.8833 + D2;
function lL(tt) {
  const t = tt - D1, v = tt - D2; if (t < 56.54) return; const cai = trilha([[59.07, 0], [59.1, 1], [59.133, 9], [59.167, 26], [59.2, 59], [59.233, 112], [59.267, 192], [59.3, 296], [59.333, 432], [59.38, 640]], v), kf = inv(59.13, 59.33, v), al = trilha([[59.18, 1], [59.2, .98], [59.233, .9], [59.267, .7], [59.3, .42], [59.333, .2], [59.367, .05], [59.38, 0]], v), vazio = v > 59.09, TC = 57.82 + D2;
  if (al > 0) camada(() => G(() => {
    vai([[56.77, -30], [56.833, -28], [56.867, -14], [56.9, 4], [56.933, 8], [57, 6], [57.1, -12], [57.2, -8], [57.3, 0], [59, -3]], t, () => T(tt, 'chame **agora**', 104, 616, 312, { de: 24.06, ate: 25.08, saiD: .14, amp: 0, esc: .02 }));
    const pk = 1 - inv(25.05, 25.16, tt); if (t > 56.98 && pk > 0) { X.save(); X.globalAlpha *= pk; pincel([[82, 390, 2], [140, 369, 9], [192, 356, 6], [176, 371, 7], [153, 386, 8], [205, 382, 11.5], [290, 371, 12], [390, 363, 11], [500, 360, 9], [585, 361, 6], [638, 366, 1.5]], 0, trilha([[56.98, .04], [57.02, .22], [57.07, .5], [57.12, .74], [57.22, .92], [57.32, 1]], t), lg(96, 0, 638, 0, '#d59a60', [.2, '#c07c3a'], [1, '#a9602d'])); X.restore(); }
    T(tt, 'é só **clicar**', 158, 562, 268, { de: 25.14, amp: .3, esc: .018 }); T(tt, 'no **link da bio**', 116, 604, 362, { de: 25.66, amp: .3, esc: .017 });
    const cx = trilha([[56.57, 330], [56.633, 213], [56.667, 160], [56.7, 115], [56.733, 83], [56.767, 59], [56.8, 37], [56.833, 21], [56.867, 11], [56.933, 0], [57.1, -3], [57.3, 0]], t); camada(() => G(() => {
      const w = 2.5 * Math.sin(t * 1.7); cartao([[80, 424 + w], [641, 424 - w], [641 + w, 920], [80 - w, 920]], 52, { ang: t * 120 + 60, sombra: ['rgba(140,105,85,.24)', 30, 16] }); X.fillStyle = 'rgba(197,177,160,.55)'; X.fillRect(114, 551, 492, 1.6);
      const as = pop(t, 57.0, 2.6, .55); if (as > 0) G(() => { X.save(); sombra('rgba(140,105,85,.32)', 12, 6); disco(150, 489, 39, '#2B180A'); X.restore(); simbolo(150, 489, 27, '#EBC79C', 60 * (1 - as)); }, { cx: 150, cy: 489, s: as }); letreiro(tt, 208, 358, 502, 24.42, { amp: 0 });
      // grade do perfil: os videos continuam rodando
      const some = inv(TC + .06, TC + .22, tt); for (let i = 0; i < 4; i++) { const p = Math.max(0, mola(tt - 24.5 - i * .07, 2.5, .55)); if (p <= 0 || some >= 1) continue; camada(() => cartaoV([0, 4, 2, 5][i], tt - 24.4 - i * .1, 171 + i * 126, 684, 114, 203, 18, { s: p * (1 - .18 * some), ang: tt * 90 + i * 60, borda: 2, sombra: ['rgba(140,105,85,.3)', 12, 7] }), { a: 1 - some, b: 7 * some }); }
      // botao do link
      const bl = pop(tt, 24.72, 2.7, .55), ap = trilha([[-.06, 0], [0, 1], [.05, 1], [.14, 0]], tt - TC), ju = treme(tt - TC - .04, 3, 7); if (bl > 0) G(() => { pilula(113, 817, 386, 79); icone('link', 163, 856, 17, { cor: '#fff', w: .19 }); T(tt, '**link da bio**', 200, 418, 868, { de: 24.84, amp: 0, tema: 'azul', esc: .014 }); if (ap > 0) { X.save(); X.globalAlpha *= .16 * ap; X.fillStyle = '#3a1808'; rr(113, 817, 386, 79, 40); X.fill(); X.restore(); } }, { cx: 306, cy: 856, s: bl * (1 - .06 * ap + .035 * ju) });
      const bs = pop(tt, 24.86, 3, .55); if (bs > 0) G(() => { neu(566, 853, 43); if (!vazio) { const p = MINI.map((v, i) => v + (i % 2 ? 853 : 566)); aviao([0, 2, 4, 6, 8].map(i => [p[i], p[i + 1]])); } }, { cx: 566, cy: 853, s: bs * (1 + .1 * treme(tt - TC - .1, 3, 6)) });
      if (tt > TC + .02 && tt < TC + .34) { const q = inv(TC + .02, TC + .34, tt), e = 34 * E.outCubic(q); X.save(); X.lineWidth = 3.4 * (1 - q) + .6; X.strokeStyle = `rgba(196,141,81,${.6 * (1 - q)})`; rr(113 - e, 817 - e, 386 + e * 2, 79 + e * 2, 40 + e); X.stroke(); X.restore(); }
      const b1 = trilha([[58.03, 0], [58.07, .22], [58.1, .4], [58.133, .62], [58.167, .85], [58.2, 1.02], [58.25, 1.12], [58.3, 1.15], [58.4, 1.1], [58.5, 1.03], [58.65, 1], [59, 1]], v); if (b1 > 0) G(() => { pilula(280, 578, 324, 78); T(0, 'quero **meu vídeo**', 312, 572, 626, { ent: 'nada', tema: 'azul' }); }, { cx: 560, cy: 617, s: b1, x: -6 * (b1 - 1) });
      const r = trilha([[58.33, .1], [58.4, .28], [58.43, .53], [58.47, .7], [58.5, .84], [58.57, 1.05], [58.65, 1.15], [58.7, 1.15], [58.8, 1.06], [58.9, 1], [59, .99]], v), rb = inv(58.33, 58.4, v); if (rb > 0) camada(() => G(() => { X.save(); sombra('rgba(175,121,78,.22)', 16, 9); X.fillStyle = lg(112, 0, 500, 0, '#ece1d4', '#f6ebdf'); rr(112, 679, 330, 92, 32); X.fill(); X.restore(); disco(158, 725, 28, '#2B180A'); simbolo(158, 725, 19, '#EBC79C'); T(v, '**bora fazer!**', 202, 404, 735, { de: 58.4, amp: 0, esc: .0115, corF: COR.navy }); }, { cx: 130, cy: 725, sx: r, sy: Math.min(1, .3 + r * .8) }), { a: rb, b: 5 * (1 - inv(58.36, 58.5, v)) });
    }, { x: cx }), { a: inv(56.55, 56.76, t), b: 9 * (1 - inv(56.6, 56.79, t)) });
    if (v > 57.25 && v < 58.62) { const [x, y] = trilha([[57.25, [705, 1090]], [57.3, [672, 1040]], [57.36, [645, 992]], [57.43, [612, 950]], [57.5, [590, 916]], [57.6, [571, 885]], [57.75, [566, 872]], [58.1, [567, 868]], [58.2, [572, 880]], [58.3, [576, 916]], [58.36, [590, 950]], [58.4, [600, 1000]], [58.433, [607, 1050]], [58.5, [634, 1175]], [58.56, [650, 1300]], [58.62, [660, 1360]]], v); mao(x - 222, y, .84, trilha([[57.76, 0], [57.82, 1], [57.87, 1], [57.96, 0]], v), { r: -13 }); }
  }, { y: cai }), { b: 9 * kf, a: al });
  if (v > 59.32) { const dy = trilha([[59.32, 310], [59.333, 283], [59.367, 225], [59.4, 167], [59.433, 122], [59.467, 87], [59.5, 58], [59.533, 33], [59.567, 19], [59.6, 10], [59.633, 5], [59.667, 2], [59.7, 0]], v); camada(() => G(titA, { y: dy }), { a: trilha([[59.32, 0], [59.333, .1], [59.367, .35], [59.4, .6], [59.433, .82], [59.467, .96], [59.49, 1]], v), b: trilha([[59.33, 12], [59.367, 9], [59.4, 6], [59.433, 4], [59.467, 2.3], [59.5, 1], [59.53, 0]], v) }); }
  if (vazio) aviao(pts5(trilha(AVF, v)));
}
