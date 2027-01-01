// Kit de interface estilo Apple do reel da luneta. Tudo funcao pura de t. Sem bolinha: indicador, avatar e alca sao quadrados de canto continuo.
const VERDE = '#1FA34A', VERDE_V = '#34C759', TINTA = '#1d120a', CINZA = '#8b7a6d', VERM = '#d2402a';
const FI = (px, w) => `${w} ${px}px Inter`, medI = document.createElement('canvas').getContext('2d'), cacheI = new Map();
E.ios = bz(.32, .72, 0, 1); E.sai = bz(.5, 0, .9, .45); E.troca = bz(.76, 0, .18, 1); E.arrasta = bz(.5, .05, .2, 1);
const GRAD = { cobre: ['#c27a38', '#8f3d17'], claro: ['#f6dcbc', '#dfa56c'], verde: ['#35c25f', '#128a3a'], vermelho: ['#e8553d', '#b32a17'] };

// ---------- texto ----------
// frase com **destaque**: mede palavra por palavra, com kerning de verdade
function frase(s, px, o = {}) {
  const { peso = 600, forte = 700, trk = -.038, max = 950 } = o, ch = [s, px, peso, forte, trk, max].join('|'); if (cacheI.has(ch)) return cacheI.get(ch);
  const faz = px => { let x = 0; const L = []; medI.letterSpacing = trk * px + 'px'; s.split('**').forEach((p, i) => p.split(/( )/).forEach(w => { if (!w) return; medI.font = FI(px, i % 2 ? forte : peso); const l = medI.measureText(w).width; if (w !== ' ') L.push({ s: w, x, w: l, b: i % 2, peso: i % 2 ? forte : peso }); x += w === ' ' ? l * .92 : l; })); return { L, w: x + trk * px * -1, px }; };
  let r = faz(px); if (r.w > max) r = faz(px * max / r.w); cacheI.set(ch, r); return r;
}
/* FR(t, texto, x, base, px, {...}): cada palavra entra na vertical com mola sem quique, desfoque e alfa.
   al 'c'|'l'|'r'; de = inicio (ou des = [t por palavra]); esc = escalonamento; ate = saida; dir 1 = vem de baixo, -1 = de cima; sai idem */
function FR(t, s, x, base, px, o = {}) {
  const { al = 'c', de = -9, esc = .045, ate = 99, dir = 1, sai = 1, dist, f = 2.1, z = .92, cor = TINTA, corF = 'cobre' } = o; const m = frase(s, px, o); px = m.px;
  if (t < (o.des ? o.des[0] : de) - .02 || t > ate + .5) return m; const x0 = al === 'c' ? x - m.w / 2 : al === 'r' ? x - m.w : x, D = dist ?? clamp(px * 1.25, 80, 220), n = m.L.length; m.x0 = x0;
  m.L.forEach((l, i) => {
    const d = o.des ? o.des[Math.min(i, o.des.length - 1)] : de + i * esc, q = t - d; if (q <= 0) return; const k = mola(q, f, z), e = E.sai(inv(ate + i * .018, ate + i * .018 + .26, t)); if (e >= 1) return;
    const y = dir * D * (1 - k) - sai * D * 1.25 * e, b = 11 * clamp(1 - k) + 18 * e, a = inv(0, .13, q) * (1 - e);
    camada(() => { X.font = FI(px, l.peso); X.letterSpacing = (o.trk ?? -.038) * px + 'px'; X.textBaseline = 'alphabetic'; X.fontKerning = 'normal'; const c = l.b ? corF : cor, g = GRAD[c]; X.fillStyle = g ? lg(0, base + y - px * .76, 0, base + y + px * .12, ...g) : c; X.fillText(l.s, x0 + l.x, base + y); X.letterSpacing = '0px'; }, { b: b < .3 ? 0 : b, a });
  }); return m;
}
const TX = (s, x, y, px, w, cor, al = 'left', trk = -.02) => { X.save(); X.font = FI(px, w); X.letterSpacing = trk * px + 'px'; X.textAlign = al; X.textBaseline = 'alphabetic'; X.fillStyle = cor; X.fillText(s, x, y); X.restore(); };
const larg = (s, px, w, trk = -.02) => { medI.font = FI(px, w); medI.letterSpacing = trk * px + 'px'; return medI.measureText(s).width; };

// ---------- blocos ----------
// bloco inteiro que entra e sai na vertical
function BL(t, de, fn, o = {}) {
  const { dist = 630, dir = 1, f = 1.75, z = .92, ate = 99, sai = 1, saiD = .34, saiDist = 1350, cx = 540, cy = 960, s0 = 1, bl = 14 } = o; if (t < de || t > ate + saiD) return;
  const q = t - de, k = mola(q, f, z), e = E.sai(inv(ate, ate + saiD, t)); camada(() => G(fn, { cx, cy, y: dir * dist * (1 - k) - sai * saiDist * e, s: lerp(s0, 1, k) }), { a: inv(0, .12, q) * (1 - inv(.72, 1, e)), b: bl * clamp(1 - k) ** 1.5 + 8 * e });
}
const cx4 = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const somb = { luz: ['rgba(43,24,10,.20)', 90, 36], noite: ['rgba(0,0,0,.5)', 90, 40], cobre: ['rgba(60,20,4,.36)', 66, 33] };
// painel de canto continuo com fio de luz na borda
function painel(x, y, w, h, r, o = {}) {
  X.save(); if (o.sombra !== 0) sombra(...(o.sombra || somb.luz)); X.fillStyle = o.cor || (o.esc ? lg(0, y, 0, y + h, '#3a261c', '#22150d') : lg(0, y, 0, y + h, '#ffffff', '#fdfaf6')); quad(cx4(x, y, w, h), r); X.fill(); semSombra();
  X.lineWidth = o.borda ?? 1.4; X.strokeStyle = o.fio || (o.esc ? lg(0, y, 0, y + h, 'rgba(255,232,206,.34)', 'rgba(255,232,206,.08)') : lg(0, y, 0, y + h, 'rgba(255,255,255,1)', 'rgba(150,118,92,.2)')); X.stroke(); X.restore();
}
const quadrinho = (x, y, l, cor, r = .3) => { X.fillStyle = cor; quad(cx4(x - l / 2, y - l / 2, l, l), l * r); X.fill(); };
// icone de app: squircle cobre com o simbolo
function app(x, y, l, o = {}) { X.save(); if (o.sombra !== 0) sombra(...(o.sombra || ['rgba(120,60,20,.4)', l * .22, l * .1])); X.fillStyle = lg(x - l / 2, y + l / 2, x + l / 2, y - l / 2, '#833212', [.5, '#a95821'], [1, '#c98a42']); quad(cx4(x - l / 2, y - l / 2, l, l), l * .235); X.fill(); semSombra(); X.lineWidth = Math.max(1, l * .012); X.strokeStyle = lg(0, y - l / 2, 0, y + l / 2, 'rgba(255,230,200,.75)', 'rgba(255,230,200,.1)'); X.stroke(); X.restore(); if (!o.vazio) simbolo(x, y, l * .36, '#F6F0E9', o.giro || 0, o.abre ?? 1); }
function simbolo(x, y, r, cor, giro = 0, abre = 1) { X.save(); X.translate(x, y); X.scale(r / 100, r / 100); X.rotate(rad(-38 + giro)); X.translate(-120, -120); X.fillStyle = cor; PEC.forEach(([a, b, w, h, q], i) => { const d = (1 - abre) * [46, 0, -56][i]; X.beginPath(); X.roundRect(a + d, b, w, h, q); X.fill(); }); X.restore(); }
// nome da marca: letras sobem uma a uma
const SUBS = NOME_D.match(/M[^M]+/g), LETRAS = [[0], [1], [2], [3, 4], [5], [6, 7]].map(g => new Path2D(g.map(i => SUBS[i]).join('')));
function nome(t, cx, base, w, de, o = {}) { const z = w / (3330 - 775), h = 700 * z; LETRAS.forEach((p, i) => { const q = t - de - i * (o.esc ?? .045); if (q <= 0) return; const k = mola(q, 2, .9); camada(() => { X.save(); X.translate(cx - w / 2 - 775 * z, base - 751 * z + h * 1.1 * (1 - k)); X.scale(z, z); X.fillStyle = o.cor || '#2B180A'; X.fill(p); X.restore(); }, { a: inv(0, .13, q), b: 6 * clamp(1 - k) }); }); }

// ---------- cursor e selecao tracejada ----------
function seta(x, y, s = 1, ap = 0) { X.save(); X.translate(x, y); X.scale(s * (1 - .12 * ap), s * (1 - .12 * ap)); sombra('rgba(0,0,0,.34)', 7, 4, 1); X.beginPath(); [[0, 0], [0, 47], [11, 37], [18.5, 54.5], [26.5, 51], [19, 34], [34, 34]].forEach((p, i) => i ? X.lineTo(...p) : X.moveTo(...p)); X.closePath(); X.lineJoin = 'round'; X.lineWidth = 7; X.strokeStyle = '#fff'; X.stroke(); semSombra(); X.fillStyle = '#0d0906'; X.fill(); X.restore(); }
function selecao(x0, y0, x1, y1, t, o = {}) {
  const w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return; X.save(); X.globalAlpha *= o.a ?? 1; X.fillStyle = `rgba(52,199,89,${o.enche ?? .1})`; X.fillRect(x0, y0, w, h); X.strokeStyle = o.cor || VERDE; X.lineWidth = o.w ?? 5; X.setLineDash([22, 15]); X.lineDashOffset = -t * 38; X.lineCap = 'butt'; X.strokeRect(x0, y0, w, h); X.setLineDash([]);
  const k = o.alcas ?? 1; if (k > .01) for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) { const l = 21 * k; X.fillStyle = '#fff'; X.lineWidth = 4.4; X.fillRect(x - l / 2, y - l / 2, l, l); X.strokeRect(x - l / 2, y - l / 2, l, l); } X.restore();
}

// ---------- videos ----------
const im = n => { const i = new Image(); i.src = `v/${n}.jpg`; return i; }, HV = [0, 1, 2, 3, 4].map(i => [0, 2, 3, 4].includes(i) ? im('h' + i) : null), SV = [0, 1, 2, 3, 4, 5].map(i => i === 2 ? null : im('s' + i)), MURO = im('muro');
window.TQ = 0; // instante do quadro: o video dentro da cena nao borra junto com a camera
const heroi = (i, q, x, y, w, h) => { const V = (n, z) => Math.abs((n % (2 * z) + 2 * z) % (2 * z) - z), f = Math.floor(i === 1 ? 12 + V(q * 30, 32) : V(q * 30, 59)), I = HV[i]; X.imageSmoothingQuality = 'high'; X.drawImage(I, (f % 10) * 432 + 1, Math.floor(f / 10) * 768 + 1, 430, 766, x, y, w, h); };
const sprite = (i, f, x, y, w, h) => { const I = SV[i], sw = I.width / 8, sh = I.height / 7; X.imageSmoothingQuality = 'high'; X.drawImage(I, (f % 8) * sw + 2, (f >> 3) * sh + 2, sw - 4, sh - 4, x, y, w, h); };
function tela(x, y, w, h, r, fn, o = {}) { X.save(); if (o.sombra !== 0) { sombra(...(o.sombra || somb.luz)); X.fillStyle = '#2b1b11'; quad(cx4(x, y, w, h), r); X.fill(); semSombra(); } quad(cx4(x, y, w, h), r); X.save(); X.clip(); fn(x, y, w, h); X.restore(); X.lineWidth = 1.6; X.strokeStyle = 'rgba(255,248,238,.5)'; quad(cx4(x, y, w, h), r); X.stroke(); X.restore(); }
// cartao em perspectiva (giro no eixo vertical), fatiado em colunas
function perspectiva(cx, cy, w, h, ry, fn, o = {}) {
  if (Math.abs(ry) < .4) return fn(cx - w / 2, cy - h / 2, w, h); const l = pega(Math.ceil(w * S) + 8, Math.ceil(h * S) + 8), ant = X; X = l.x; X.setTransform(S, 0, 0, S, 4, 4); fn(0, 0, w, h); X = ant;
  const a = rad(ry), Z = o.z || 1100, n = Math.ceil(w / 2.2), pr = u => { const x = (u - .5) * w, zz = Z / (Z + x * Math.sin(a)); return [cx + x * Math.cos(a) * zz, zz]; };
  X.imageSmoothingQuality = 'high'; for (let i = 0; i < n; i++) { const [xa, za] = pr(i / n), [xb, zb] = pr((i + 1) / n), z = (za + zb) / 2, H2 = h * z * (l.c.height / (h * S)); X.drawImage(l.c, i / n * l.c.width, 0, l.c.width / n, l.c.height, xa, cy - H2 / 2, xb - xa + .55, H2); } solta(l);
}

// ---------- trocas de cena (todas na vertical ou por continuidade) ----------
const chicote = (t, t0, d, A, B, dir = 1) => { const p = E.troca(inv(t0, t0 + d, t)); if (window.PARADO) { window.PARADO(); const f = fundo; fundo = () => {}; if (p < 1) G(A, { y: -dir * H * p }); if (p > 0) G(B, { y: dir * H * (1 - p) }); fundo = f; return; } if (p < 1) G(A, { y: -dir * H * p }); if (p > 0) G(() => { X.save(); X.beginPath(); X.rect(0, 0, W, H); X.clip(); B(); X.restore(); }, { y: dir * H * (1 - p) }); };
// folha do iOS: a cena nova sobe com canto redondo, a velha recua e escurece
const folhaSobe = (t, t0, d, A, B, dir = 1) => { const p = E.ios(inv(t0, t0 + d, t)); if (p < 1) { X.fillStyle = '#0c0603'; X.fillRect(0, 0, W, H); X.save(); rr(26 * p, dir > 0 ? 40 * p : 0, W - 52 * p, H - (dir > 0 ? 40 : 60) * p, 60 * Math.min(1, p * 4)); X.clip(); G(A, { s: 1 - .072 * p, y: -10 * p }); X.fillStyle = `rgba(8,4,2,${.5 * p})`; X.fillRect(0, 0, W, H); X.restore(); } if (p > 0) { const y = dir * H * (1 - p); X.save(); X.translate(0, y); if (p < .999) { rr(0, dir > 0 ? 0 : -80, W, H + 80, 62 * Math.min(1, (1 - p) * 30)); X.clip(); } B(); X.restore(); } };
// um pedaco da cena cresce ate virar a cena nova. r0 = [x,y,w,h,r]
const expande = (t, t0, d, r0, B, o = {}) => { const k = inv(t0, t0 + d, t); if (k <= 0) return; if (k >= 1) return B(); const p = (o.e || E.troca)(k), x = lerp(r0[0], 0, p), y = lerp(r0[1], 0, p), w = lerp(r0[2], W, p), h = lerp(r0[3], H, p), r = lerp(r0[4], 76, Math.min(1, p * 2.2)) * (1 - inv(.86, 1, p)); X.save(); quad(cx4(x, y, w, h), r); X.clip(); G(B, { cx: 0, cy: 0, x: 0, y: 0 }); if (o.antes && p < .5) { X.save(); X.globalAlpha *= 1 - inv(.06, .5, p); o.antes(x, y, w, h); X.restore(); } X.restore(); };

// ---------- componentes ----------
function aviso(x, y, w, ic, tit, sub, o = {}) { const h = 124; painel(x, y, w, h, 34, { esc: o.esc, sombra: o.sombra || somb.noite, cor: o.cor }); X.save(); X.fillStyle = o.corI || lg(0, y + 24, 0, y + 100, '#e8644c', '#b8301b'); quad(cx4(x + 24, y + 24, 76, 76), 19); X.fill(); X.restore(); icone(ic, x + 62, y + 62, 21, { cor: '#fff', w: .19 }); TX(tit, x + 122, y + 56, 29, 650, o.esc ? '#fff6ea' : TINTA); TX(sub, x + 122, y + 92, 24, 450, o.esc ? 'rgba(255,240,222,.66)' : CINZA); TX('agora', x + w - 26, y + 54, 20, 450, o.esc ? 'rgba(255,240,222,.5)' : '#a99a8d', 'right'); }
const botao = (x, y, w, h, s, o = {}) => { X.save(); if (o.sombra) sombra(...o.sombra); X.fillStyle = o.fundo || pilulaCor(x, w, y, h); rr(x, y, w, h, h / 2); X.fill(); X.restore(); TX(s, x + w / 2 + (o.dx || 0), y + h / 2 + (o.px || 28) * .355, o.px || 28, 620, o.cor || '#fff', 'center'); };
// digito que rola na vertical ate parar em alvo: v = valor continuo
function rolo(lista, v, x, base, px, peso, cor, altura) { const i = Math.floor(v), f = v - i, n = lista.length; for (const j of [-1, 0, 1]) { const s = lista[(((i + j) % n) + n) % n], y = base + (j - f) * -altura; TX(s, x, y, px, peso, cor, 'center', -.04); } }
