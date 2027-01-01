// Cenas trazidas da versão 1 (espaço 720x1280, escala 1,5), com fundo, sombra, tipografia e vídeo da versão 2.
// Tudo fica dentro de V1 pra não brigar com o espaço 1080x1920 das outras cenas. V1.desenha(X, fn) desenha uma cena no contexto X.
const V1 = (EXT => {
// Motor de motion em Canvas 2D. Tudo e funcao pura de t (segundos). Espaco de desenho 720x1280, saida 1080x1920.
const W = 720, H = 1280, S = 1.5, PI = Math.PI, TAU = PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
const inv = (a, b, t) => clamp((t - a) / (b - a)), rad = g => g * PI / 180;
const E = {
  lin: x => x, inQuad: x => x * x, outQuad: x => 1 - (1 - x) ** 2, inCubic: x => x ** 3, outCubic: x => 1 - (1 - x) ** 3, outQuart: x => 1 - (1 - x) ** 4,
  outQuint: x => 1 - (1 - x) ** 5, inQuart: x => x ** 4, outExpo: x => x >= 1 ? 1 : 1 - 2 ** (-10 * x), inExpo: x => x <= 0 ? 0 : 2 ** (10 * x - 10),
  io: x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, ioSine: x => -(Math.cos(PI * x) - 1) / 2, ioQuint: x => x < .5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2,
  outBack: (x, s = 1.70158) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2,
};
// progresso com curva: P(t, inicio, fim, curva)
const P = (t, a, b, e = E.outCubic) => e(inv(a, b, t));
// mola amortecida 0 -> 1. f = Hz, z = amortecimento (1 = sem passar do ponto)
const mola = (t, f = 3, z = .45) => { if (t <= 0) return 0; const w = TAU * f; if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t); const d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); };
// vibracao que morre: treme(t) = 0 em t<=0
const treme = (t, f = 4, d = 7) => t <= 0 ? 0 : Math.exp(-d * t) * Math.sin(TAU * f * t);
// trilha de quadros-chave [[t, v | [v..], curva?], ...]; sem curva = Catmull-Rom monotona (passa pelos pontos medidos)
function trilha(ks, t) {
  const n = ks.length; if (t <= ks[0][0]) return ks[0][1]; if (t >= ks[n - 1][0]) return ks[n - 1][1];
  let i = 0; while (ks[i + 1][0] < t) i++;
  const [ta, a] = ks[i], [tb, b, cv] = ks[i + 1], h = tb - ta, x = (t - ta) / h;
  const um = (a, b, p, n0) => { if (cv) return lerp(a, b, cv(x)); const d = (b - a) / h, m0 = p == null ? d : tan((a - p) / (ta - ks[i - 1][0]), d), m1 = n0 == null ? d : tan(d, (n0 - b) / (ks[i + 2][0] - tb)); const x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * a + (x3 - 2 * x2 + x) * h * m0 + (-2 * x3 + 3 * x2) * b + (x3 - x2) * h * m1; };
  const p = i > 0 ? ks[i - 1][1] : null, q = i + 2 < n ? ks[i + 2][1] : null;
  return Array.isArray(a) ? a.map((v, k) => um(v, b[k], p && p[k], q && q[k])) : um(a, b, p, q);
}
const tan = (d0, d1) => d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1);

// ---------- cores ----------
const COR = { navy: '#281609', azul: '#a75620', claro: '#e4b685', branco: '#fff', cinza: '#75635a' };
const mix = (a, b, k) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = h(a), y = h(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], k))).join()})`; };
const rgba = (h, a) => `rgba(${[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join()},${a})`;

// ---------- camadas ----------
let X = null; const pool = [];
const novo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); return { c, x }; };
const pega = (w, h) => { const i = pool.findIndex(l => l.c.width === w && l.c.height === h); if (i >= 0) { const l = pool.splice(i, 1)[0]; l.x.reset(); return l; } return novo(w, h); };
const solta = l => pool.push(l);
const G = (fn, o = {}) => { // grupo com transformacao em torno de (cx,cy)
  X.save(); if (o.a != null) X.globalAlpha *= clamp(o.a); const cx = o.cx ?? 360, cy = o.cy ?? 640;
  X.translate(cx + (o.x || 0), cy + (o.y || 0)); if (o.r) X.rotate(rad(o.r)); if (o.kx) X.transform(1, 0, o.kx, 1, 0, 0); if (o.ky) X.transform(1, o.ky, 0, 1, 0, 0);
  const s = o.s ?? 1; X.scale(s * (o.sx ?? 1), s * (o.sy ?? 1)); X.translate(-cx, -cy); fn(); X.restore();
};
// desenha fn numa camada e devolve borrada (gauss, px do espaco 720), com alpha. Borrao grande roda em resolucao menor.
function camada(fn, { b = 0, a = 1, forca = false } = {}) {
  if (a <= .004) return; if (b < .25 && a >= .996 && !forca) return fn();
  const k = b > 16 ? 4 : b > 7 ? 2 : 1, w = 1080 / k, h = 1920 / k, l = pega(w, h), ant = X, m = X.getTransform();
  X = l.x; X.setTransform(m.a / k, m.b / k, m.c / k, m.d / k, m.e / k, m.f / k); fn(); X = ant;
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha *= clamp(a); if (b >= .25) X.filter = `blur(${b * S / k}px)`;
  if (k > 1) { const l2 = pega(w, h); l2.x.filter = X.filter; l2.x.drawImage(l.c, 0, 0); X.filter = 'none'; X.imageSmoothingQuality = 'high'; X.drawImage(l2.c, 0, 0, 1080, 1920); solta(l2); } else X.drawImage(l.c, 0, 0);
  X.restore(); solta(l);
}
// ---------- formas ----------
const rr = (x, y, w, h, r) => { X.beginPath(); X.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); };
const circ = (x, y, r) => { X.beginPath(); X.arc(x, y, Math.max(0, r), 0, TAU); };
// caixa por 4 cantos (TL TR BR BL) com raio: serve pra cartao reto, torto e em perspectiva. Canto continuo tipo squircle.
function quad(p, r) {
  X.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = p[(i + 3) % 4], b = p[i], c = p[(i + 1) % 4], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const ra = Math.min(r * 1.22, la / 2), rc = Math.min(r * 1.22, lc / 2), q = .36;
    const A = [b[0] + (a[0] - b[0]) * ra / la, b[1] + (a[1] - b[1]) * ra / la], C = [b[0] + (c[0] - b[0]) * rc / lc, b[1] + (c[1] - b[1]) * rc / lc];
    i ? X.lineTo(...A) : X.moveTo(...A); X.bezierCurveTo(lerp(b[0], A[0], q), lerp(b[1], A[1], q), lerp(b[0], C[0], q), lerp(b[1], C[1], q), ...C);
  } X.closePath();
}
// cantos de um retangulo com giro + balanco 3D sutil (o "respiro" dos cartoes)
const cantos = (cx, cy, w, h, o = {}) => { const a = rad(o.r || 0), px = o.px || 0, py = o.py || 0; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const x = i * w / 2 * (1 + j * py), y = j * h / 2 * (1 + i * px); return [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]; }); };
const centro = p => [(p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4, (p[0][1] + p[1][1] + p[2][1] + p[3][1]) / 4];
const sombra = (cor, b, y = 0, x = 0) => { X.shadowColor = cor; X.shadowBlur = b * S; X.shadowOffsetY = y * S; X.shadowOffsetX = x * S; };
const semSombra = () => { X.shadowColor = 'transparent'; X.shadowBlur = 0; X.shadowOffsetX = X.shadowOffsetY = 0; };
const lg = (x0, y0, x1, y1, ...c) => { const g = X.createLinearGradient(x0, y0, x1, y1); c.forEach((k, i) => Array.isArray(k) ? g.addColorStop(k[0], k[1]) : g.addColorStop(i / (c.length - 1), k)); return g; };
const rg = (x, y, r, ...c) => { const g = X.createRadialGradient(x, y, 0, x, y, r); c.forEach((k, i) => Array.isArray(k) ? g.addColorStop(k[0], k[1]) : g.addColorStop(i / (c.length - 1), k)); return g; };
// brilho que corre pela borda
function brilho(cx, cy, ang, cor = '255,255,255', forte = .9) { const g = X.createConicGradient(rad(ang), cx, cy);[[0, 1], [.09, .15], [.2, 0], [.42, 0], [.5, .75], [.6, .1], [.75, 0], [.9, .1], [1, 1]].forEach(([p, a]) => g.addColorStop(p, `rgba(${cor},${a * forte})`)); return g; }

// ---------- fundos: os mesmos da versão 2 ----------
let fundo = q => EXT.fundo(X, { luz: 'pergaminho', noite: 'noite', azul: 'cobre' }[q]);
// ---------- texto ----------
const fonte = (px, peso) => `${peso} ${px}px PJS`;
const PRETO = 450, NEGRITO = 740, TRK = -.042, ESP = .07, cacheT = new Map();
// segs: 'texto **negrito**'. Ajusta o corpo pra tinta caber exatamente entre x0 e x1.
function medir(txt, x0, x1, { peso = PRETO, forte = NEGRITO, trk = TRK, px = 0 } = {}) {
  const ch = [txt, x0, x1, peso, forte, trk, px].join('|'); let m = cacheT.get(ch); if (m) return m;
  const m0 = medX, partes = []; txt.split('**').forEach((s, i) => s && partes.push([s, i % 2 ? forte : peso, i % 2]));
  const faz = px => { let x = 0, esp = 0; const L = []; let ini = null, fim = 0; for (const [s, w, b] of partes) { m0.font = fonte(px, w); m0.letterSpacing = trk * px + 'px'; const cs = [...s]; let ac = ''; for (const c of cs) { const tot = m0.measureText(ac + c), w1 = m0.measureText(c).width; const xi = x + tot.width - w1; L.push({ c, x: xi + esp, w: w1, peso: w, b }); if (c === ' ') esp += ESP * px; ac += c; } const mt = m0.measureText(s); if (ini == null) ini = -mt.actualBoundingBoxLeft; fim = x + esp + mt.actualBoundingBoxRight; x += mt.width; } return { L, ini, fim, px }; };
  let r = faz(100), corpo = px || 100 * (x1 - x0) / (r.fim - r.ini); r = faz(corpo); if (!px) { corpo *= (x1 - x0) / (r.fim - r.ini); r = faz(corpo); }
  const dx = px && x1 != null && x0 == null ? x1 - r.fim : px && x1 != null ? (x0 + x1) / 2 - (r.ini + r.fim) / 2 : x0 - r.ini; r.L.forEach(l => l.x += dx); r.x0 = r.ini + dx; r.x1 = r.fim + dx; r.L = r.L.filter(l => l.c !== ' ').map((l, i) => (l.i = i, l)); cacheT.set(ch, r); return r;
}
const medX = document.createElement('canvas').getContext('2d');
// salto da linha inteira, medido quadro a quadro no original
const SALTO = [[0, -118], [.033, -100], [.067, -83], [.1, -64], [.133, -33], [.167, -8], [.2, 3], [.233, 10], [.267, 11], [.3, 6], [.333, -5], [.37, -10], [.43, -10], [.467, -8], [.5, -2], [.533, 0]];
/* T(t, texto, x0, x1, base, {de, ate, ...})
   de = inicio da entrada; ate = inicio da saida. ent: 'cai' (padrao, salto de cima), 'sobe', 'lado', 'foco', 'dir', 'esq', 'nada'.
   sai: 'cima' (padrao), 'baixo', 'esq', 'dir', 'foco', 'nada'. cor/corF = cor do leve / do negrito. */
function T(t, txt, x0, x1, base, o = {}) {
  const { de = -9, ate = 99, ent = 'cai', sai = 'cima', dur = .19, esc = .024, saiD = .18, tema = 'luz', amp = 1, saiPx = 60 } = o;
  if (t < de || t > ate + saiD + .02) return; const m = medir(txt, x0, x1, o), px = m.px, q = t - de;
  const cl = o.cor || (tema === 'luz' ? COR.navy : '#fff'), cf = o.corF || (tema === 'luz' ? 'grad' : tema === 'noite' ? 'claro' : '#fff');
  let dy = 0, dx = 0, b = 0, a = 1, sx = 1;
  if (ent === 'cai') dy = trilha(SALTO, q) * amp; if (ent === 'sobe') dy = -trilha(SALTO, q) * amp * .6;
  if (ent === 'esq' || ent === 'dir') { const k = 1 - mola(q, 2.6, .72); dx = (ent === 'dir' ? 1 : -1) * k * (o.dist || 420); a = inv(0, .12, q); }
  if (ent === 'foco') { const k = 1 - P(q, 0, .3, E.outCubic); b += k * 14; a *= 1 - k; }
  if (t > ate) { const k = inv(ate, ate + saiD, t), e = E.inQuad(k); b += e * (o.saiB ?? 12); a *= 1 - E.inCubic(k); if (sai === 'cima') dy -= e * saiPx; if (sai === 'baixo') dy += e * saiPx; if (sai === 'esq') dx -= e * 260; if (sai === 'dir') dx += e * 260; }
  const g = f => f === 'grad' ? lg(0, base - px * .78, 0, base + px * .12, '#b66c2f', '#914018') : f === 'claro' ? lg(0, base - px * .78, 0, base + px * .12, '#eecfaa', '#d99e64') : f;
  const letra = ent === 'cai' || ent === 'sobe' || ent === 'lado', fim = m.L.length * esc + dur;
  const pinta = () => {
    X.save(); X.translate(dx, dy); X.textBaseline = 'alphabetic'; X.letterSpacing = '0px'; if (o.sombra) sombra(...o.sombra);
    if (o.tr) o.tr(m);
    for (const l of m.L) {
      X.font = fonte(px, l.peso); X.fillStyle = g(l.b ? cf : cl); X.fontKerning = 'none';
      if (!letra || q > fim) { X.fillText(l.c, l.x, base); continue; }
      const k = inv(l.i * esc, l.i * esc + dur, q); if (k <= 0) continue; const e = E.outCubic(k), s = lerp(.42, 1, e), cx = l.x + l.w / 2;
      X.save(); X.globalAlpha *= clamp(k * 1.25); const bl = (1 - e) * px * .055; if (bl > .4) X.filter = `blur(${bl * S}px)`;
      X.translate(cx + (1 - e) * px * .5, base); X.scale(s, s); X.translate(0, -base); X.fillText(l.c, -l.w / 2, base); X.restore();
    } X.restore();
  };
  camada(pinta, { b, a }); return m;
}
// ---------- desfoque de movimento: media exata de N sub-quadros do quadro inteiro (obturador de 180 graus a 30 fps) ----------
const OBT = 1 / 60;
const bz = (x1, y1, x2, y2) => { const B = (a, b, u) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3; return x => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; B(x1, x2, m) < x ? lo = m : hi = m; } return B(y1, y2, (lo + hi) / 2); }; };
// curvas medidas no reel (quadro a quadro)
E.varre = bz(.37, .24, .15, .98); E.traca = bz(.45, .15, .14, 1); E.encolhe = bz(.44, .18, .03, 1.06);
// Pecas do estilo: bolas, pilulas, cartoes, icones, mao, aviao, cadeado, ondas.
const gradAzul = (x0, y0, x1, y1) => lg(x0, y0, x1, y1, '#853413', [.45, '#a65520'], [1, '#c98942']);
const pilulaCor = (x, w, y, h) => lg(x, y + h, x + w, y, '#893815', [.55, '#a65520'], [1, '#cd8f4c']);
const SOMBRA_AZ = ['rgba(164,90,43,.38)', 26, 12], SOMBRA_CL = ['rgba(140,105,85,.26)', 34, 18];
function pilula(x, y, w, h, o = {}) { X.save(); if (o.sombra !== 0) sombra(...SOMBRA_AZ); X.fillStyle = o.cor || pilulaCor(x, w, y, h); rr(x, y, w, h, o.r ?? h / 2); X.fill(); X.restore(); }
function pilulaBranca(x, y, w, h, o = {}) { X.save(); sombra('rgba(151,96,64,.16)', 18, 8); X.fillStyle = '#fffefc'; rr(x, y, w, h, h / 2); X.fill(); semSombra(); X.lineWidth = 2.4; X.strokeStyle = o.borda || '#914e2c'; X.stroke(); X.restore(); }
function bola(x, y, r, o = {}) { // bola lisa ou brilhante
  if (r <= .1) return; X.save(); if (o.sx || o.r) { X.translate(x, y); X.rotate(rad(o.r || 0)); X.scale(o.sx || 1, o.sy || 1); X.translate(-x, -y); }
  if (o.sombra !== 0) sombra(`rgba(166,89,38,${.34 * (o.sombra ?? 1)})`, r * .55, r * .28);
  X.fillStyle = o.cor || (o.lisa ? '#a95822' : rg(x - r * .32, y + r * .02, r * 1.42, '#bc7635', [.3, '#b2652a'], [.62, '#a04f1e'], [.85, '#863514'], [1, '#732d14'])); circ(x, y, r); X.fill(); semSombra();
  const g = o.lisa ? 0 : (o.brilho ?? 1); if (g > .01) { X.globalAlpha *= Math.min(1, g); X.save(); X.lineWidth = Math.max(1.2, r * .05); X.lineCap = 'round'; X.strokeStyle = lg(x - r * .7, 0, x + r * .9, 0, 'rgba(220,162,106,.35)', [.4, 'rgba(220,162,106,.95)'], [1, 'rgba(220,162,106,.55)']); X.beginPath(); X.arc(x, y, r * .945, rad(26), rad(132)); X.stroke(); X.restore();
    X.save(); X.translate(x - r * .16, y - r * .5); X.rotate(rad(-19)); X.scale(1, .57); X.fillStyle = lg(-r * .4, r * .5, r * .35, -r * .5, 'rgba(231,193,149,.85)', [.5, 'rgba(232,196,155,.66)'], [1, 'rgba(225,178,130,.36)']); circ(0, 0, r * .52); X.fill(); X.restore(); }
  X.restore();
}
const bolaSeta = (x, y, r, ang, a = 1) => { X.save(); sombra(...SOMBRA_AZ); X.fillStyle = lg(x - r, y + r, x + r, y - r, '#893815', [.5, '#a65520'], [1, '#c4843f']); circ(x, y, r); X.fill(); semSombra(); X.globalAlpha *= a; X.translate(x, y); X.rotate(rad(ang)); traco('#fff', r * .105); X.beginPath(); X.moveTo(-r * .36, 0); X.lineTo(r * .36, 0); X.moveTo(r * .06, -r * .3); X.lineTo(r * .36, 0); X.lineTo(r * .06, r * .3); X.stroke(); X.restore(); };
const traco = (cor, w) => { X.strokeStyle = cor; X.lineWidth = w; X.lineCap = X.lineJoin = 'round'; };
// cartao branco / escuro / azul a partir de 4 cantos
function cartao(p, r, o = {}) {
  const [cx, cy] = centro(p), tipo = o.tipo || 'claro', ang = o.ang ?? -60; X.save();
  if (o.sombra !== 0) tipo === 'claro' ? sombra(...(o.sombra || SOMBRA_CL)) : tipo === 'escuro' ? sombra(...(o.sombra || ['rgba(37,20,9,.45)', 30, 16])) : sombra(...(o.sombra || ['rgba(184,112,50,.5)', 34, 12]));
  const y0 = Math.min(p[0][1], p[1][1]), y1 = Math.max(p[2][1], p[3][1]), x0 = p[3][0], x1 = p[1][0];
  X.fillStyle = o.cor || (tipo === 'claro' ? lg(x0, y0, x1, y1, '#fefcf9', '#f9f4ed') : tipo === 'escuro' ? lg(cx, y0, cx, y1, '#3e261d', [.5, '#2a1b12'], [1, '#1a0f08']) : lg(x0, y1, x1, y0, '#833212', [.45, '#a75620'], [1, '#c17e3a']));
  quad(p, r); X.fill(); semSombra(); X.lineWidth = o.borda ?? 2.2; X.strokeStyle = brilho(cx, cy, ang, tipo === 'claro' ? '201,183,166' : tipo === 'escuro' ? '234,206,172' : '239,212,180', tipo === 'claro' ? .75 : .85); quad(p, r); X.stroke();
  if (tipo === 'claro') { X.save(); X.lineWidth = 2; X.strokeStyle = 'rgba(255,255,255,.9)'; X.clip(); X.stroke(); X.restore(); } X.restore();
}
function neu(x, y, r, o = {}) { // botao redondo claro com relevo
  if (r <= .2) return; X.save(); sombra(...(o.sombra || ['rgba(145,109,87,.34)', r * .6, r * .36, r * .12])); X.fillStyle = '#faf5ef'; circ(x, y, r); X.fill(); semSombra(); X.fillStyle = lg(x - r, y - r, x + r, y + r, '#f9f3ec', '#fefcf9'); circ(x, y, r); X.fill();
  X.lineWidth = Math.max(1.4, r * .06); X.strokeStyle = lg(x - r * .8, y - r * .8, x + r * .8, y + r * .8, 'rgba(197,183,170,.75)', [.4, 'rgba(227,219,209,.35)'], [1, '#ffffff']); circ(x, y, r - X.lineWidth / 2); X.stroke(); X.restore();
}
const AZ = '#97522b';
// icones desenhados em caixa -1..1, com escala r
const ICO = {
  curva: () => { X.beginPath(); X.moveTo(-.62, .66); X.bezierCurveTo(-.45, -.1, -.25, -.55, .66, -.6); X.stroke(); },
  onda: (t = 0) => { [.26, .52, 1, .7, .42, .2].forEach((h, i) => { const a = h * (.8 + .2 * Math.sin(t * 7 + i * 1.7)); X.beginPath(); X.moveTo(-.8 + i * .32, -a * .85); X.lineTo(-.8 + i * .32, a * .85); X.stroke(); }); },
  camadas: () => { X.beginPath(); X.moveTo(0, -.85); X.lineTo(.85, -.36); X.lineTo(0, .12); X.lineTo(-.85, -.36); X.closePath(); X.stroke(); for (const d of [.36, .72]) { X.beginPath(); X.moveTo(-.85, -.36 + d); X.lineTo(0, .12 + d); X.lineTo(.85, -.36 + d); X.stroke(); } },
  borrao: () => { X.beginPath(); X.moveTo(-.7, -.42); X.lineTo(-.12, -.42); X.moveTo(-.9, 0); X.lineTo(-.18, 0); X.moveTo(-.7, .42); X.lineTo(-.12, .42); X.stroke(); X.beginPath(); X.arc(.48, 0, .44, 0, TAU); X.stroke(); },
  amassa: () => { X.beginPath(); X.moveTo(-.85, .62); X.bezierCurveTo(-.7, .02, .7, .02, .85, .62); X.closePath(); X.stroke(); X.beginPath(); X.moveTo(0, -.85); X.lineTo(0, -.18); X.moveTo(-.26, -.44); X.lineTo(0, -.18); X.lineTo(.26, -.44); X.stroke(); },
  T: () => { X.beginPath(); X.moveTo(-.66, -.5); X.lineTo(-.66, -.78); X.lineTo(.66, -.78); X.lineTo(.66, -.5); X.moveTo(0, -.78); X.lineTo(0, .78); X.moveTo(-.3, .78); X.lineTo(.3, .78); X.stroke(); },
  play: () => { X.beginPath(); X.moveTo(-.42, -.66); X.lineTo(.7, 0); X.lineTo(-.42, .66); X.closePath(); X.fill(); X.stroke(); },
  check: (k = 1) => { X.beginPath(); X.moveTo(-.55, .05); const a = Math.min(1, k * 2.6); X.lineTo(lerp(-.55, -.15, a), lerp(.05, .45, a)); if (k > .385) { const b = (k - .385) / .615; X.lineTo(lerp(-.15, .6, b), lerp(.45, -.42, b)); } X.stroke(); },
  cartao: () => { rr(-.8, -.62, 1.6, 1.24, .28); X.stroke(); X.beginPath(); X.moveTo(-.8, -.16); X.lineTo(.8, -.16); X.stroke(); },
  imagem: () => { rr(-.72, -.72, 1.44, 1.44, .3); X.stroke(); X.beginPath(); X.arc(-.24, -.24, .15, 0, TAU); X.stroke(); X.beginPath(); X.moveTo(-.6, .6); X.lineTo(.14, -.06); X.lineTo(.7, .46); X.stroke(); },
  botao: () => { rr(-.85, -.42, 1.7, .84, .42); X.stroke(); X.beginPath(); X.moveTo(-.34, 0); X.lineTo(.34, 0); X.stroke(); },
  teclado: () => { rr(-.8, -.6, 1.6, 1.2, .14); X.stroke(); X.save(); X.fillStyle = X.strokeStyle; for (const i of [-.42, 0, .42]) { circ(i, -.2, .11); X.fill(); } X.restore(); X.beginPath(); X.moveTo(-.36, .24); X.lineTo(.36, .24); X.stroke(); },
  mouse: () => { rr(-.5, -.82, 1, 1.64, .5); X.stroke(); X.beginPath(); X.moveTo(0, -.42); X.lineTo(0, -.12); X.stroke(); },
  som: (k = 1) => { X.beginPath(); X.moveTo(-.85, -.26); X.lineTo(-.5, -.26); X.lineTo(-.06, -.66); X.lineTo(-.06, .66); X.lineTo(-.5, .26); X.lineTo(-.85, .26); X.closePath(); X.stroke(); X.save(); X.globalAlpha *= k; X.beginPath(); X.arc(-.06, 0, .5, -.75, .75); X.stroke(); X.beginPath(); X.arc(-.06, 0, .9, -.75, .75); X.stroke(); X.restore(); },
  mudo: () => { X.beginPath(); X.moveTo(-.85, -.26); X.lineTo(-.5, -.26); X.lineTo(-.06, -.66); X.lineTo(-.06, .66); X.lineTo(-.5, .26); X.lineTo(-.85, .26); X.closePath(); X.stroke(); X.beginPath(); X.moveTo(.34, -.28); X.lineTo(.9, .28); X.moveTo(.9, -.28); X.lineTo(.34, .28); X.stroke(); },
  prompt: () => { X.beginPath(); X.moveTo(-.8, -.6); X.lineTo(-.18, 0); X.lineTo(-.8, .6); X.moveTo(.12, .62); X.lineTo(.86, .62); X.stroke(); },
  arquivo: () => { X.beginPath(); X.moveTo(-.62, -.85); X.lineTo(.2, -.85); X.lineTo(.66, -.38); X.lineTo(.66, .85); X.lineTo(-.62, .85); X.closePath(); X.stroke(); X.beginPath(); X.moveTo(.18, -.82); X.lineTo(.18, -.36); X.lineTo(.62, -.36); X.moveTo(-.28, .1); X.lineTo(.3, .1); X.moveTo(-.28, .44); X.lineTo(.3, .44); X.stroke(); },
  pasta: () => { X.beginPath(); X.moveTo(-.85, .62); X.lineTo(-.85, -.6); X.lineTo(-.22, -.6); X.lineTo(.02, -.32); X.lineTo(.85, -.32); X.lineTo(.85, .62); X.closePath(); X.stroke(); },
  envia: () => { X.beginPath(); X.moveTo(.82, -.8); X.lineTo(-.86, -.18); X.lineTo(-.14, .12); X.lineTo(.2, .84); X.closePath(); X.stroke(); X.beginPath(); X.moveTo(.8, -.78); X.lineTo(-.14, .12); X.stroke(); },
};
function icone(n, x, y, r, o = {}) { if (r < .3) return; X.save(); X.translate(x, y); if (o.r) X.rotate(rad(o.r)); X.scale(r, r); traco(o.cor || AZ, o.w ?? .16); X.fillStyle = o.cor || AZ; ICO[n](o.k); X.restore(); }
// mao de clique (ponta do dedo em x,y)
function mao(x, y, s = 1, aperta = 0, o = {}) {
  X.save(); X.translate(x, y); X.rotate(rad((o.r ?? -8) - aperta * 5)); X.scale(s * (1 - aperta * .09), s * (1 - aperta * .09)); sombra('rgba(53,29,16,.32)', 14, 9, 2);
  X.beginPath(); X.moveTo(-11, 9); X.bezierCurveTo(-11, -7, 13, -7, 13, 9); X.lineTo(13, 42); X.bezierCurveTo(14, 32, 34, 33, 34, 46); X.bezierCurveTo(37, 37, 55, 39, 55, 52); X.bezierCurveTo(59, 44, 75, 47, 75, 60); X.lineTo(75, 80); X.bezierCurveTo(75, 108, 58, 121, 34, 121); X.bezierCurveTo(12, 121, 2, 111, -9, 95); X.lineTo(-31, 66); X.bezierCurveTo(-39, 53, -22, 43, -11, 56); X.closePath();
  X.fillStyle = '#fff'; X.fill(); semSombra(); traco('#1f130a', 6.4); X.stroke(); X.lineWidth = 5.4; X.beginPath(); X.moveTo(34, 47); X.lineTo(34, 62); X.moveTo(55, 53); X.lineTo(55, 66); X.stroke(); X.restore();
}
// aviao de papel: tip=ponta, esq=cauda de cima, meio=dobra, baixo=quilha, dir=asa direita
function aviao(p, b = 0) {
  camada(() => { const poli = (c, ...q) => { X.fillStyle = c; X.beginPath(); q.forEach((k, i) => i ? X.lineTo(...k) : X.moveTo(...k)); X.closePath(); X.fill(); };
    const [tp, es, me, ba, di] = p; X.save(); sombra('rgba(155,78,34,.35)', 26, 22, -8); poli('#9c4c1c', tp, es, me); X.restore();
    poli(lg(...me, ...tp, '#6b2a14', '#974a20'), tp, me, ba); poli(lg(...es, ...tp, '#a55622', '#d09352'), tp, es, me); poli(lg(...ba, ...tp, '#a1501f', [.5, '#b56b2f'], [1, '#d5985b']), tp, [lerp(me[0], ba[0], .28), lerp(me[1], ba[1], .1)], di); }, { b });
}
function cadeado(x, y, s, abre, o = {}) { // corpo 96x74, haste
  X.save(); X.translate(x, y); X.scale(s, s); const c = o.cor || '#fff', b = o.amassa || 0; X.scale(1 + b * .1, 1 - b * .1); traco(c, 17);
  X.save(); X.translate(0, -abre * 25); X.beginPath(); X.moveTo(-26, lerp(6, -8, abre)); X.lineTo(-26, -30); X.arc(0, -30, 26, PI, 0); X.lineTo(26, 6 + abre * 25); X.stroke(); X.restore();
  X.fillStyle = c; rr(-48, -5, 96, 74, 18); X.fill(); X.fillStyle = o.furo || '#9c5126'; circ(0, 26, 10.5); X.fill(); rr(-4.4, 26, 8.8, 23, 4.4); X.fill(); X.restore();
}
// arcos girando (selo numerado)
function arcos(x, y, r, n, rot, k, o = {}) { if (k <= 0) return; X.save(); traco(o.cor || '#d4af8c', o.w || 5); for (let i = 0; i < n; i++) { const a0 = rad(rot + i * 360 / n), L = rad(360 / n - (o.vao || 26)) * clamp(k * 1.4 - i * .08); if (L <= 0) continue; X.strokeStyle = i === (o.vivo ?? 0) ? (o.corV || '#a95b25') : (o.cor || '#e4ceb5'); X.beginPath(); X.arc(x, y, r, a0, a0 + L); X.stroke(); } X.restore(); }
const anel = (x, y, r, cor, w = 1.6, sy = 1) => { if (r <= 0) return; X.save(); X.strokeStyle = cor; X.lineWidth = w; X.beginPath(); X.ellipse(x, y, r, r * sy, 0, 0, TAU); X.stroke(); X.restore(); };
const disco = (x, y, r, cor) => { X.fillStyle = cor; circ(x, y, r); X.fill(); };
const onda = (x, y, n, passo, w, h, t, cor, o = {}) => { X.save(); traco(cor, w); for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) / ((n - 1) / 2), env = o.env ? o.env(u, i) : 1 - .72 * Math.abs(u) ** 1.3, v = .55 + .45 * Math.sin(t * (o.vel || 9) + i * 1.9) * Math.cos(t * 5.3 - i * .83), a = Math.max(.01, h / 2 * env * v * (o.k ?? 1)); X.beginPath(); X.moveTo(x + (i - (n - 1) / 2) * passo, y - a); X.lineTo(x + (i - (n - 1) / 2) * passo, y + a); X.stroke(); } X.restore(); };
// traco de pincel afinado ao longo de uma linha: pts [[x,y,espessura]..], desenhado de k0 a k1
function pincel(pts, k0, k1, cor) { if (k1 <= k0) return; const N = 90, P2 = []; for (let i = 0; i <= N; i++) { const u = lerp(k0, k1, i / N) * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(u)), f = u - j, g = q => pts[clamp(q, 0, pts.length - 1)], cr = c => { const [a, b, d, e] = [g(j - 1)[c], g(j)[c], g(j + 1)[c], g(j + 2)[c]]; return .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f ** 3); }; P2.push([cr(0), cr(1), Math.max(.4, cr(2))]); }
  X.save(); X.fillStyle = cor; const esq = [], dir = []; P2.forEach((p, i) => { const a = P2[Math.max(0, i - 1)], b = P2[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * p[2] / 2, ny = (b[0] - a[0]) / l * p[2] / 2; esq.push([p[0] + nx, p[1] + ny]); dir.push([p[0] - nx, p[1] - ny]); }); X.beginPath();[...esq, ...dir.reverse()].forEach((p, i) => i ? X.lineTo(...p) : X.moveTo(...p)); X.closePath(); X.fill(); for (const p of [P2[0], P2[N]]) { circ(p[0], p[1], p[2] / 2); X.fill(); } X.restore(); }
// cena inteira encolhendo (ou crescendo) dentro de uma caixa. k: 0 = tela cheia, 1 = alvo [cx,cy,w,h,r]
function encolheCena(cena, k, alvo, o = {}) {
  const [cx, cy, w, h, r] = alvo, ww = lerp(W, w, k), hh = lerp(H, h, k), x = lerp(360, cx, k), y = lerp(640, cy, k), s = o.sk ?? (o.s ? lerp(1, o.s, k) : Math.max(ww / W, hh / H * .72));
  X.save(); if (o.sombra) { X.save(); sombra(...SOMBRA_AZ); X.fillStyle = '#a45320'; rr(x - ww / 2, y - hh / 2, ww, hh, lerp(0, r, Math.min(1, k * 1.15))); X.fill(); X.restore(); }
  rr(x - ww / 2, y - hh / 2, ww, hh, lerp(0, r, Math.min(1, k * 1.15))); X.clip(); if (o.fundo) { X.save(); X.translate(x - ww / 2, y - hh / 2); X.scale(ww / W, hh / H); fundo(o.fundo); X.restore(); }
  camada(() => G(cena, { x: x - 360, y: y - 640 + (o.dy || 0) * k, s, a: null }), { b: o.bk ?? (o.b ?? 9) * E.inQuad(clamp(k * 1.6)), a: o.ak ?? 1 - clamp((k - (o.some ?? .55)) / .3) }); X.restore();
}
// cena que entra por cima com cantos redondos e borda macia. dir: 'dir' 'esq' 'baixo'
function entraCena(cena, k, dir, r = 70, o = {}) {
  if (k <= 0) return; if (k >= 1) return cena(); X.save(); const d = 1 - k; const x = dir === 'dir' ? d * W : dir === 'esq' ? -d * W : 0, y = dir === 'baixo' ? d * H : 0; const cr = r * Math.min(1, d * 6);
  X.beginPath(); if (o.arco) { const c = o.arco * Math.min(1, d * 2); X.moveTo(-10, y + c); X.quadraticCurveTo(360, y - c, 730, y + c); X.lineTo(730, H + 10); X.lineTo(-10, H + 10); X.closePath(); } else X.roundRect(x - (dir === 'esq' ? 80 : 0), y, W + 80, H + 80, cr); X.clip();
  X.translate(x * (o.par ?? 1), y * (o.par ?? 1)); if ((o.par ?? 1) > 0) { X.save(); X.translate(-x, -y); X.fillStyle = o.base || '#3c2012'; X.fillRect(0, 0, W, H); X.restore(); } cena(); X.restore();
}

const { NOME_D, PEC, G2 } = EXT;
// Kit de interface estilo Apple do reel da luneta. Tudo funcao pura de t. Sem bolinha: indicador, avatar e alca sao quadrados de canto continuo.
const VERDE = '#1FA34A', VERDE_V = '#34C759', TINTA = '#1d120a', CINZA = '#8b7a6d', VERM = '#d2402a';
const FI = (px, w) => `${w} ${px}px Inter`, medI = document.createElement('canvas').getContext('2d'), cacheI = new Map();
E.ios = bz(.32, .72, 0, 1); E.sai = bz(.5, 0, .9, .45); E.troca = bz(.76, 0, .18, 1); E.arrasta = bz(.5, .05, .2, 1);
const GRAD = { cobre: ['#c27a38', '#8f3d17'], claro: ['#f6dcbc', '#dfa56c'], verde: ['#35c25f', '#128a3a'], vermelho: ['#e8553d', '#b32a17'] };

// ---------- texto ----------
// frase com **destaque**: mede palavra por palavra, com kerning de verdade
function frase(s, px, o = {}) {
  const { peso = 600, forte = 700, trk = -.038, max = 620 } = o, ch = [s, px, peso, forte, trk, max].join('|'); if (cacheI.has(ch)) return cacheI.get(ch);
  const faz = px => { let x = 0; const L = []; medI.letterSpacing = trk * px + 'px'; s.split('**').forEach((p, i) => p.split(/( )/).forEach(w => { if (!w) return; medI.font = FI(px, i % 2 ? forte : peso); const l = medI.measureText(w).width; if (w !== ' ') L.push({ s: w, x, w: l, b: i % 2, peso: i % 2 ? forte : peso }); x += w === ' ' ? l * .92 : l; })); return { L, w: x + trk * px * -1, px }; };
  let r = faz(px); if (r.w > max) r = faz(px * max / r.w); cacheI.set(ch, r); return r;
}
/* FR(t, texto, x, base, px, {...}): cada palavra entra na vertical com mola sem quique, desfoque e alfa.
   al 'c'|'l'|'r'; de = inicio (ou des = [t por palavra]); esc = escalonamento; ate = saida; dir 1 = vem de baixo, -1 = de cima; sai idem */
function FR(t, s, x, base, px, o = {}) {
  const { al = 'c', de = -9, esc = .045, ate = 99, dir = 1, sai = 1, dist, f = 2.1, z = .92, cor = TINTA, corF = 'cobre' } = o; const m = frase(s, px, o); px = m.px;
  if (t < (o.des ? o.des[0] : de) - .02 || t > ate + .5) return m; const x0 = al === 'c' ? x - m.w / 2 : al === 'r' ? x - m.w : x, D = dist ?? clamp(px * 1.25, 46, 150), n = m.L.length; m.x0 = x0;
  m.L.forEach((l, i) => {
    const d = o.des ? o.des[Math.min(i, o.des.length - 1)] : de + i * esc, q = t - d; if (q <= 0) return; const k = mola(q, f, z), e = E.sai(inv(ate + i * .018, ate + i * .018 + .26, t)); if (e >= 1) return;
    const y = dir * D * (1 - k) - sai * D * 1.25 * e, b = 7 * clamp(1 - k) + 12 * e, a = inv(0, .13, q) * (1 - e);
    camada(() => { X.font = FI(px, l.peso); X.letterSpacing = (o.trk ?? -.038) * px + 'px'; X.textBaseline = 'alphabetic'; X.fontKerning = 'normal'; const c = l.b ? corF : cor, g = GRAD[c]; X.fillStyle = g ? lg(0, base + y - px * .76, 0, base + y + px * .12, ...g) : c; X.fillText(l.s, x0 + l.x, base + y); X.letterSpacing = '0px'; }, { b: b < .3 ? 0 : b, a });
  }); return m;
}
const TX = (s, x, y, px, w, cor, al = 'left', trk = -.02) => { X.save(); X.font = FI(px, w); X.letterSpacing = trk * px + 'px'; X.textAlign = al; X.textBaseline = 'alphabetic'; X.fillStyle = cor; X.fillText(s, x, y); X.restore(); };
const larg = (s, px, w, trk = -.02) => { medI.font = FI(px, w); medI.letterSpacing = trk * px + 'px'; return medI.measureText(s).width; };

// ---------- blocos ----------
// bloco inteiro que entra e sai na vertical
function BL(t, de, fn, o = {}) {
  const { dist = 420, dir = 1, f = 1.75, z = .86, ate = 99, sai = 1, saiD = .34, saiDist = 900, cx = 360, cy = 640, s0 = 1, bl = 9 } = o; if (t < de || t > ate + saiD) return;
  const q = t - de, k = mola(q, f, z), e = E.sai(inv(ate, ate + saiD, t)); camada(() => G(fn, { cx, cy, y: dir * dist * (1 - k) - sai * saiDist * e, s: lerp(s0, 1, k) }), { a: inv(0, .12, q) * (1 - inv(.72, 1, e)), b: bl * clamp(1 - k) ** 1.5 + 8 * e });
}
const cx4 = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const somb = { luz: ['rgba(43,24,10,.20)', 60, 24], noite: ['rgba(0,0,0,.46)', 60, 27], cobre: ['rgba(60,20,4,.36)', 44, 22] };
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
  const w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return; X.save(); X.globalAlpha *= o.a ?? 1; X.fillStyle = `rgba(52,199,89,${o.enche ?? .1})`; X.fillRect(x0, y0, w, h); X.strokeStyle = o.cor || VERDE; X.lineWidth = o.w ?? 4.2; X.setLineDash([15, 10]); X.lineDashOffset = -t * 26; X.lineCap = 'butt'; X.strokeRect(x0, y0, w, h); X.setLineDash([]);
  const k = o.alcas ?? 1; if (k > .01) for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) { const l = 15 * k; X.fillStyle = '#fff'; X.lineWidth = 3.4; X.fillRect(x - l / 2, y - l / 2, l, l); X.strokeRect(x - l / 2, y - l / 2, l, l); } X.restore();
}

// ---------- videos ----------
const im = n => { const i = new Image(); i.src = `v/${n}.jpg`; return i; }, SV = [0, 1, 2, 3, 4, 5, 6, 7].map(i => im('s' + i)), MURO = im('muro');
// vídeo dos mockups: i = posição em VIDEOS.mockups (videos.js)
const heroi = (i, q, x, y, w, h) => EXT.video(X, VIDEOS.mockups[i], q, x, y, w, h);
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

// Cenas do reel "criativos que escalam". Tempos = segundos do video, casados com a narracao (som/tempos.json).
Object.assign(ICO, {
  loja: () => { X.beginPath(); X.moveTo(-.66, -.1); X.lineTo(-.66, .8); X.lineTo(.66, .8); X.lineTo(.66, -.1); X.moveTo(-.66, -.78); X.lineTo(.66, -.78); X.lineTo(.88, -.3); X.bezierCurveTo(.88, .1, .3, .1, .3, -.28); X.bezierCurveTo(.3, .1, -.3, .1, -.3, -.28); X.bezierCurveTo(-.3, .1, -.88, .1, -.88, -.3); X.closePath(); X.moveTo(-.2, .8); X.lineTo(-.2, .36); X.lineTo(.2, .36); X.lineTo(.2, .8); X.stroke(); },
  talher: () => { X.beginPath(); X.moveTo(-.42, -.85); X.lineTo(-.42, .85); X.moveTo(-.72, -.85); X.lineTo(-.72, -.4); X.bezierCurveTo(-.72, -.02, -.12, -.02, -.12, -.4); X.lineTo(-.12, -.85); X.moveTo(.46, .85); X.lineTo(.46, -.85); X.bezierCurveTo(.86, -.7, .86, -.05, .72, .12); X.lineTo(.46, .12); X.stroke(); },
  sacola: () => { X.beginPath(); X.moveTo(-.68, -.36); X.lineTo(.68, -.36); X.lineTo(.8, .85); X.lineTo(-.8, .85); X.closePath(); X.stroke(); X.beginPath(); X.moveTo(-.34, -.06); X.lineTo(-.34, -.46); X.bezierCurveTo(-.34, -.98, .34, -.98, .34, -.46); X.lineTo(.34, -.06); X.stroke(); },
  cruz: () => { const a = .28, b = .82; X.beginPath(); [[-a, -b], [a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a]].forEach((p, i) => i ? X.lineTo(...p) : X.moveTo(...p)); X.closePath(); X.stroke(); },
  casa: () => { X.beginPath(); X.moveTo(-.86, -.04); X.lineTo(0, -.8); X.lineTo(.86, -.04); X.moveTo(-.62, -.2); X.lineTo(-.62, .78); X.lineTo(.62, .78); X.lineTo(.62, -.2); X.moveTo(-.18, .78); X.lineTo(-.18, .28); X.lineTo(.18, .28); X.lineTo(.18, .78); X.stroke(); },
  xicara: () => { X.beginPath(); X.moveTo(-.7, -.24); X.lineTo(.46, -.24); X.lineTo(.46, .3); X.bezierCurveTo(.46, .9, -.7, .9, -.7, .3); X.closePath(); X.moveTo(.46, -.08); X.bezierCurveTo(1, -.12, 1, .46, .46, .4); X.moveTo(-.34, -.82); X.lineTo(-.34, -.54); X.moveTo(.1, -.82); X.lineTo(.1, -.54); X.stroke(); },
  link: () => { for (const s of [1, -1]) { X.save(); X.rotate(rad(-45)); X.scale(s, s); X.beginPath(); X.moveTo(.26, -.4); X.lineTo(.5, -.4); X.bezierCurveTo(1.04, -.4, 1.04, .4, .5, .4); X.lineTo(.26, .4); X.moveTo(0, 0); X.lineTo(.4, 0); X.stroke(); X.restore(); } },
  relogio: () => { rr(-.8, -.8, 1.6, 1.6, .46); X.stroke(); X.beginPath(); X.moveTo(0, -.44); X.lineTo(0, .06); X.lineTo(.36, .28); X.stroke(); },
  preco: () => { X.beginPath(); X.moveTo(-.8, -.1); X.lineTo(-.8, -.8); X.lineTo(-.1, -.8); X.lineTo(.82, .12); X.lineTo(.12, .82); X.closePath(); X.stroke(); X.beginPath(); X.moveTo(-.42, -.42); X.lineTo(-.4, -.4); X.stroke(); },
  tesoura: () => { rr(-.84, -.5, 1.68, 1, .2); X.stroke(); X.beginPath(); X.moveTo(-.28, -.5); X.lineTo(-.28, .5); X.moveTo(.28, -.5); X.lineTo(.28, .5); X.stroke(); },
  pessoa: () => { rr(-.34, -.86, .68, .74, .34); X.stroke(); X.beginPath(); X.moveTo(-.78, .82); X.bezierCurveTo(-.74, .02, .74, .02, .78, .82); X.closePath(); X.stroke(); },
  chat: () => { X.beginPath(); X.moveTo(-.4, .5); X.lineTo(-.6, .86); X.lineTo(.02, .56); X.stroke(); rr(-.88, -.76, 1.76, 1.3, .5); X.stroke(); },
  cadeadinho: () => { rr(-.6, -.12, 1.2, .94, .2); X.fill(); X.beginPath(); X.moveTo(-.34, -.1); X.lineTo(-.34, -.44); X.bezierCurveTo(-.34, -.92, .34, -.92, .34, -.44); X.lineTo(.34, -.1); X.stroke(); },
});
const RAMO = ['loja', 'talher', 'sacola', 'cruz', 'casa', 'xicara'];

// ================= 2. Por muito tempo... o jeito antigo (noite)
function editor(t, q) { // janela do programa de edicao. q = qualidade (0 cinza, 1 cor viva)
  const x = 60, y = 372, w = 600, h = 720; painel(x, y, w, h, 40, { esc: 1, sombra: somb.noite, cor: lg(0, y, 0, y + h, '#33211a', '#1c110b') });
  icone('tesoura', x + 46, y + 40, 14, { cor: '#dfa56c', w: .2 }); TX('criativo-final', x + 72, y + 49, 24, 600, '#fbeedd'); botao(x + w - 142, y + 18, 118, 44, 'Exportar', { px: 21, fundo: 'rgba(255,236,214,.13)', cor: '#fbeedd' });
  X.fillStyle = 'rgba(0,0,0,.32)'; X.fillRect(x, y + 80, w, 396);
  const vx = 256, vy = y + 90, vw = 208, vh = 370; if (t > EXT.POUSO) tela(vx, vy, vw, vh, 18, (a, b, c, d) => { X.save(); X.filter = 'grayscale(1) contrast(.7) brightness(.75)'; heroi(0, window.TQ + .3, a, b, c, d); X.restore(); if (q > 0) { X.save(); X.beginPath(); X.rect(a, b + d * (1 - q), c, d * q + 2); X.clip(); heroi(0, window.TQ + .3, a, b, c, d); X.restore(); if (q < 1) { X.fillStyle = '#fff'; X.fillRect(a, b + d * (1 - q) - 1.5, c, 3); } } }, { sombra: 0 });
  ['T', 'curva', 'onda', 'camadas'].forEach((n, i) => { const yy = y + 134 + i * 92, on = i === (Math.floor(t * 1.4) % 4); X.fillStyle = on ? 'rgba(201,138,66,.95)' : 'rgba(255,236,214,.09)'; quad(cx4(x + 40, yy - 32, 64, 64), 18); X.fill(); icone(n, x + 72, yy, 17, { cor: on ? '#fff' : 'rgba(255,240,222,.7)', w: .19, k: n === 'onda' ? t : undefined }); });
  for (let i = 0; i < 5; i++) { const yy = y + 122 + i * 70, v = .35 + .55 * (.5 + .5 * Math.sin(t * (1.1 + i * .3) + i * 2)); X.fillStyle = 'rgba(255,236,214,.4)'; rr(x + 446, yy, 54 + (i * 23) % 40, 8, 4); X.fill(); X.fillStyle = 'rgba(255,236,214,.12)'; rr(x + 446, yy + 22, 116, 10, 5); X.fill(); X.fillStyle = '#c98a42'; rr(x + 446, yy + 22, 116 * v, 10, 5); X.fill(); }
  // linha do tempo
  const ty = y + 500, off = -(t - 5) * 46; X.save(); quad(cx4(x + 2, y + 2, w - 4, h - 4), 38); X.clip(); [[0, 190], [198, 130], [336, 250], [594, 170], [772, 200]].forEach(([a, l], i) => { const xx = x + 40 + a + off; X.save(); rr(xx, ty, l, 78, 14); X.clip(); X.fillStyle = '#5a3a26'; X.fillRect(xx, ty, l, 78); for (let j = 0; j < l; j += 46) heroi(i % 5, i + j * .02, xx + j, ty, 46, 82); X.restore(); X.strokeStyle = 'rgba(255,240,222,.25)'; X.lineWidth = 1.5; rr(xx, ty, l, 78, 14); X.stroke(); });
  X.fillStyle = 'rgba(201,138,66,.3)'; rr(x + 40 + off, ty + 90, 640, 34, 10); X.fill(); TX('texto', x + 56 + off, ty + 114, 20, 600, '#f3cfa4'); X.fillStyle = 'rgba(52,199,89,.2)'; rr(x + 40 + off, ty + 136, 900, 52, 12); X.fill(); X.fillStyle = '#5fce7c'; for (let i = 0; i < 120; i++) { const a = 4 + 19 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .53)); X.fillRect(x + 50 + off + i * 7.3, ty + 162 - a, 3.4, a * 2); } X.restore();
  X.fillStyle = '#fff'; X.fillRect(358.5, ty - 14, 3, 214); X.beginPath(); X.moveTo(349, ty - 24); X.lineTo(371, ty - 24); X.lineTo(371, ty - 12); X.lineTo(360, ty - 2); X.lineTo(349, ty - 12); X.closePath(); X.fill();
}
const SL = [9.86, 9.96, 10.06, 10.16];
const SUAVE = '#8A7564', SUAVE_N = 'rgba(255,246,234,.64)';
function c2(t) {
  fundo('noite'); const N = { cor: '#fff8ee', corF: 'claro' }, A = { cor: SUAVE_N };
  FR(t, 'Por muito', 360, 262, 122, { ...N, des: [4.3, 4.46], ate: 5.1 }); FR(t, 'tempo,', 360, 384, 122, { ...N, de: 4.72, ate: 5.12 });
  FR(t, 'criativos editados', 360, 222, 60, { ...A, des: [5.24, 5.62], ate: 6.86 }); FR(t, 'com **qualidade**', 360, 326, 100, { ...N, des: [6.2, 6.4], ate: 6.88 });
  FR(t, 'dependiam de um', 360, 222, 60, { ...A, des: [6.95, 7.66, 7.74], ate: 8.42 }); FR(t, '**profissional**', 360, 328, 112, { ...N, de: 7.92, ate: 8.44 });
  // janela do editor sobe, recua quando o alerta desce
  const re = mola(t - 7.02, 2, .95); BL(t, 5.2, () => { G(() => editor(t, E.troca(inv(6.4, 7, t))), { cy: 730, s: 1 - .06 * re }); if (re > 0) { X.fillStyle = `rgba(16,8,4,${.55 * re})`; G(() => { quad(cx4(58, 370, 604, 724), 42); X.fill(); }, { cy: 730, s: 1 - .06 * re }); } }, { dist: 900, f: 1.5, ate: 8.4 });
  BL(t, 7.08, () => { // alerta do sistema
    const x = 120, y = 520, w = 480, h = 372; painel(x, y, w, h, 46, { sombra: somb.noite }); X.fillStyle = lg(0, y + 34, 0, y + 124, '#7a5a44', '#4a3223'); quad(cx4(315, y + 34, 90, 90), 22); X.fill(); icone('pessoa', 360, y + 78, 24, { cor: '#fff', w: .17 }); TX('Precisa de um profissional', 360, y + 172, 31, 680, TINTA, 'center', -.03); TX('Só ele consegue editar este vídeo.', 360, y + 212, 24, 430, CINZA, 'center');
    const ap = inv(8.22, 8.28, t) * (1 - inv(8.33, 8.43, t)); botao(x + 26, y + 268, 204, 76, 'Cancelar', { px: 27, fundo: '#efe6dc', cor: '#5b4637' }); G(() => botao(x + 250, y + 268, 204, 76, 'Chamar', { px: 27 }), { cx: x + 352, cy: y + 306, s: 1 - .06 * ap });
  }, { dir: -1, dist: 760, f: 1.9, z: .8, ate: 8.42 });
  if (t > 7.6 && t < 8.75) { const k = E.ios(inv(7.62, 8.14, t)), s = E.sai(inv(8.42, 8.74, t)); seta(lerp(760, 486, k), lerp(1130, 838, k) - 800 * s, 1.1, inv(8.21, 8.27, t) * (1 - inv(8.33, 8.42, t))); }
  // orçamento: os digitos rolam e nunca param num numero, param na palavra
  FR(t, 'que muitas vezes', 360, 240, 60, { ...A, des: [8.42, 8.68, 9], ate: 10.48 }); FR(t, '**cobrava**', 360, 358, 124, { ...N, de: 9.36, ate: 10.5 });
  BL(t, 8.6, () => {
    const x = 78, y = 430, w = 564, h = 560; painel(x, y, w, h, 50, { sombra: somb.noite }); X.fillStyle = lg(0, y + 34, 0, y + 100, '#c98a42', '#a95821'); quad(cx4(x + 36, y + 36, 68, 68), 17); X.fill(); icone('arquivo', x + 70, y + 70, 18, { cor: '#fff', w: .18 }); TX('Orçamento', x + 124, y + 83, 36, 680, TINTA, 'left', -.03);
    ['Edição', 'Ajustes', 'Urgência'].forEach((s, i) => { const yy = y + 172 + i * 62, k = E.ios(inv(8.95 + i * .13, 9.45 + i * .13, t)); TX(s, x + 40, yy, 27, 500, '#6f5c4e'); X.fillStyle = '#eadfd3'; rr(x + w - 40 - (120 + i * 46) * k, yy - 19, (120 + i * 46) * k, 20, 10); X.fill(); }); X.fillStyle = '#eee4d9'; X.fillRect(x + 40, y + 332, w - 80, 2);
    TX('Total', x + 40, y + 384, 27, 600, '#6f5c4e'); const px = 150, yb = y + 514, cor = mix('#1d120a', '#c8351f', inv(9.8, 10.1, t)); TX('R$', x + 40, yb, 74, 700, cor); X.save(); X.beginPath(); X.rect(x + 140, yb - 128, w - 150, 160); X.clip();
    const fim = ['c', 'a', 'r', 'o'], X0 = [212, 302, 377, 456]; fim.forEach((c, i) => { const T0 = SL[i], q = t - 8.75; if (t < T0) { const v = i * 3.7 + q * (9 + i * 2.6) + q * q * 4; rolo([...'0123456789'], v, x + X0[i] - 6, yb, px * .9, 700, cor, 150); } else { const k = mola(t - T0, 3, .78); TX(String(Math.floor(i * 3.7 + 33) % 10), x + X0[i] - 6, yb + 150 * k, px * .9, 700, cor, 'center', -.04); TX(c, x + X0[i], yb - 150 * (1 - k), px, 760, cor, 'center', -.04); } }); X.restore();
  }, { dist: 900, f: 1.6, ate: 10.46, cy: 710 });
  // calendario: a entrega escorrega de semana em semana ate sair do mes
  FR(t, 'e muitas vezes', 360, 214, 60, { ...A, des: [10.62, 10.92, 11.32], ate: 12.32 }); FR(t, 'entregava', 360, 320, 112, { ...N, de: 11.78, ate: 12.34 });
  FR(t, 'fora do **prazo**', 360, 296, 104, { ...N, des: [12.4, 12.74, 12.88], corF: 'vermelho', ate: 13.6 });
  const pr = mola(t - 13.2, 2, .95);
  BL(t, 10.62, () => G(() => {
    const x = 60, y = 400, w = 600, h = 640; painel(x, y, w, h, 50, { sombra: somb.noite }); TX('Entrega do vídeo', x + 40, y + 74, 36, 680, TINTA, 'left', -.03); ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].forEach((d, i) => TX(d, x + 63 + i * 79, y + 134, 22, 600, '#b3a395', 'center'));
    const cel = (d) => { const i = d + 1; return [x + 63 + (i % 7) * 79, y + 190 + Math.floor(i / 7) * 88]; }, H4 = [[10.93, 4], [11.42, 11], [11.92, 18], [12.41, 25]];
    for (let d = 1; d <= 30; d++) { const [a, b] = cel(d); TX(String(d), a, b + 11, 30, 520, '#4b3a2e', 'center'); }
    for (let i = 0; i < 4; i++) { const [T0, d] = H4[i], [a, b] = cel(d); if (t < T0) continue; const prox = i < 3 ? H4[i + 1][0] : 13.02; if (t > prox) { const k = E.ios(inv(prox, prox + .24, t)); X.save(); traco('#d2402a', 5); X.beginPath(); X.moveTo(a - 24, b + 24); X.lineTo(a - 24 + 48 * k, b + 24 - 48 * k); X.stroke(); X.restore(); } }
    let py = null, px = 0, al = 1; const pos = H4.map(h => cel(h[1])); px = pos[0][0]; py = pos[0][1]; for (let i = 1; i < 4; i++) { const k = mola(t - H4[i][0], 2.6, .78); px += (pos[i][0] - pos[i - 1][0]) * k; py += (pos[i][1] - pos[i - 1][1]) * k; } const z = mola(t - H4[0][0], 3, .7), verm = inv(12.52, 12.7, t), cai = E.sai(inv(12.9, 13.25, t)); py += 260 * cai;
    let i = 3; while (i > 0 && t < H4[i][0] + .08) i--; X.save(); X.beginPath(); X.rect(x, y, w, h - 4); X.clip(); G(() => { X.save(); sombra('rgba(160,70,20,.4)', 16, 8); X.fillStyle = mix('#a95821', '#d2402a', verm); quad(cx4(px - 36, py - 36, 72, 72), 21); X.fill(); X.restore(); TX(String(H4[i][1]), px, py + 11, 31, 700, '#fff', 'center'); }, { cx: px, cy: py, s: z }); X.restore();
  }, { cy: 720, s: 1 - .07 * pr }), { dist: 900, f: 1.6, ate: 15.0, sai: -1, saiD: .001 });
}

// ================= 3. Mas agora os seus problemas acabaram
const AV3 = [[13.14, 'relogio', 'Entrega adiada', 'Novo prazo: sem previsão'], [13.39, 'preco', 'Valor atualizado', 'O orçamento aumentou'], [13.64, 'arquivo', 'Vídeo incompleto', 'Faltou a última versão']], Y3 = [452, 596, 740], LIMPA = 14.95;
function c3(t) { // desenhado por cima da cena 2
  const esc = inv(13.16, 13.66, t); X.fillStyle = `rgba(14,7,3,${.62 * esc})`; X.fillRect(0, 0, W, H);
  FR(t, 'Mas agora os seus', 360, 250, 60, { cor: SUAVE_N, des: [13.8, 13.94, 14.3, 14.5], ate: 14.96 }); FR(t, '**problemas**', 360, 374, 128, { corF: 'claro', de: 14.64, ate: 15.04 });
  AV3.forEach(([d, ic, a, b], i) => { const q = t - d; if (q <= 0) return; const k = mola(q, 1.9, .82), L = LIMPA + i * .055, e = E.sai(inv(L, L + .36, t)); let em = 0; for (let j = i + 1; j < 3; j++) em += treme(t - AV3[j][0] - .12, 1.8, 6) * 9; const zz = 1 + .025 * treme(t - 14.66 - i * .04, 3, 7); if (e < 1) camada(() => G(() => aviso(62, Y3[i] + 60, 596, ic, a, b), { cx: 360, cy: Y3[i] + 122, y: -900 * (1 - k) + em - 1300 * e, s: zz }), { b: 8 * clamp(1 - k) + 6 * e }); });
}
// a luz volta de baixo pra cima e leva tudo embora
const LUZ3 = 14.98;
function c3b(t) { fundo('luz'); FR(t, '**acabaram.**', 360, 690, 150, { de: 15.12, ate: 16.44, f: 1.7, dist: 520, max: 624 }); }

// ================= 4. Vídeos com edição de alto nível, preço no bolso, entrega
const ORD4 = [3, 1, 0, 2, 4];
function c4(t) {
  if (t < 16.9 && t < 16.62) return; const saiu = 18.66;
  FR(t, 'Vídeos com edição de', 360, 204, 58, { cor: SUAVE, des: [16.8, 17.16, 17.28, 17.6], ate: saiu }); FR(t, '**alto nível**', 360, 326, 132, { des: [17.76, 17.94], ate: saiu + .02 });
  if (t < saiu + .5) { // vitrine em perspectiva: gira uma posicao em "alto nivel"
    const anda = (t - 17.2) * .1 + E.troca(inv(17.65, 18.25, t)), it = ORD4.map((v, i) => ({ v, i, p: i - 1.35 - anda })).filter(o => o.p > -2.6 && o.p < 2.9).sort((a, b) => Math.abs(b.p) - Math.abs(a.p));
    for (const o of it) { const q = t - 16.68 - Math.abs(o.i - 1.3) * .075, k = mola(q, 1.55, .86); if (q <= 0) continue; const s = clamp(Math.abs(o.p)), sg = Math.sign(o.p), x = 360 + sg * (Math.min(1, s) * 232 + Math.max(0, Math.abs(o.p) - 1) * 120), z = lerp(1, .78, Math.min(1, Math.abs(o.p))) * (1 - .1 * clamp(Math.abs(o.p) - 1)), e = E.sai(inv(saiu + s * .05, saiu + .36 + s * .05, t)); if (e >= 1) continue;
      const yv = 752 + 1050 * (1 - k) - 1250 * e; camada(() => { X.fillStyle = 'rgba(43,24,10,.8)'; quad(cx4(x - 150 * z * lerp(1, .7, s), yv - 270 * z, 300 * z * lerp(1, .7, s), 640 * z), 60); X.fill(); }, { b: 34, a: .3 * lerp(1, .5, s) });
      camada(() => perspectiva(x, yv, 372 * z, 661 * z, -sg * 46 * Math.min(1, Math.abs(o.p)), (a, b, c, d) => { tela(a, b, c, d, 40 * z, (...r) => heroi(o.v, window.TQ - 16.6 + o.i * .7, ...r), { sombra: 0 }); if (s > .02) { X.fillStyle = `rgba(40,20,8,${.26 * s})`; quad(cx4(a, b, c, d), 40 * z); X.fill(); } }), { b: 5 * clamp(1 - k) }); }
  }
  // preço que cabe no bolso: o cartao desce e entra na carteira
  const C = 20.72; FR(t, 'por um preço que cabe', 360, 222, 58, { cor: SUAVE, des: [18.7, 18.8, 18.94, 19.16, 19.36], ate: C }); FR(t, 'no seu **bolso**', 360, 346, 118, { des: [19.68, 19.82, 19.96], ate: C + .02 });
  BL(t, 18.8, () => {
    const x = 110, y = 640, w = 500, h = 372, des = E.troca(inv(19.56, 20.2, t)), ba = t > 20.14 ? Math.exp(-8 * (t - 20.14)) * Math.sin(TAU * 2.4 * (t - 20.14)) : 0;
    G(() => { painel(x, y, w, h, 54, { cor: lg(0, y, 0, y + h, '#2a170d', '#1a0d06'), sombra: ['rgba(90,50,24,.36)', 50, 28], borda: 0 });
      const cy = lerp(448, 588, des); painel(x + 30, cy, w - 60, 280, 34, { cor: lg(x, cy + 280, x + w, cy, '#833212', [.5, '#a95821'], [1, '#cf9149']), sombra: ['rgba(50,18,4,.4)', 22, 12], fio: 'rgba(255,232,206,.5)' }); simbolo(x + 84, cy + 54, 24, '#F6F0E9'); TX('Seu vídeo', x + 126, cy + 66, 33, 660, '#fff8ee', 'left', -.03); X.fillStyle = 'rgba(255,240,222,.85)'; rr(x + w - 134, cy + 38, 72, 32, 9); X.fill(); X.fillStyle = 'rgba(131,50,18,.35)'; for (let i = 1; i < 4; i++) X.fillRect(x + w - 134 + i * 18, cy + 38, 2, 32);
      X.save(); sombra('rgba(20,8,2,.5)', 20, -6); X.fillStyle = lg(0, y + 90, 0, y + h, '#4a2b1a', '#2b180d'); X.beginPath(); X.moveTo(x, y + 128); X.quadraticCurveTo(x, y + 96, x + 34, y + 96); X.lineTo(x + 150, y + 96); X.bezierCurveTo(x + 196, y + 96, x + 190, y + 146, x + 236, y + 146); X.lineTo(x + w - 236, y + 146); X.bezierCurveTo(x + w - 190, y + 146, x + w - 196, y + 96, x + w - 150, y + 96); X.lineTo(x + w - 34, y + 96); X.quadraticCurveTo(x + w, y + 96, x + w, y + 128); X.lineTo(x + w, y + h - 60); X.quadraticCurveTo(x + w, y + h, x + w - 60, y + h); X.lineTo(x + 60, y + h); X.quadraticCurveTo(x, y + h, x, y + h - 60); X.closePath(); X.fill(); X.restore();
      X.save(); X.setLineDash([13, 10]); X.lineWidth = 2.6; X.strokeStyle = 'rgba(233,190,142,.5)'; rr(x + 22, y + 168, w - 44, h - 190, 38); X.stroke(); X.restore(); simbolo(360, y + 266, 34, 'rgba(233,190,142,.55)'); }, { cx: 360, cy: y + h, sy: 1 - .05 * ba, sx: 1 + .02 * ba, y: 14 * ba });
  }, { dist: 900, f: 1.6, ate: C });
  // entrega: atividade ao vivo que se completa em "excelência"
  FR(t, 'e uma entrega', 360, 330, 60, { cor: SUAVE, des: [20.8, 20.9, 21.02] }); FR(t, 'com **excelência**', 360, 444, 104, { des: [21.4, 21.58] });
  BL(t, 20.86, () => vivo(t), { dist: 760, f: 1.7 });
}
const FEITO = 21.91;
function vivo(t) { const x = 54, y = 560, w = 612, h = 300, k = [inv(20.95, 21.3, t), E.io(inv(21.24, 21.66, t)), E.io(inv(21.56, FEITO, t))], ok = mola(t - FEITO, 3, .62), pul = .03 * treme(t - FEITO, 2.6, 7);
  G(() => { painel(x, y, w, h, 58, { esc: 1, sombra: ['rgba(60,34,16,.42)', 50, 28] }); app(x + 84, y + 84, 88, { sombra: 0 }); TX('Seu vídeo', x + 150, y + 78, 36, 680, '#fff8ee', 'left', -.03); const f = inv(FEITO - .02, FEITO + .14, t); if (f < 1) { X.save(); X.globalAlpha *= 1 - f; TX('Quase pronto', x + 150, y + 116 - 22 * f, 26, 480, 'rgba(255,240,222,.62)'); X.restore(); } if (f > 0) { X.save(); X.globalAlpha *= f; TX('Entregue no prazo', x + 150, y + 116 + 22 * (1 - f), 26, 600, '#5fdc82'); X.restore(); }
    if (ok > 0) G(() => { X.fillStyle = lg(0, y + 50, 0, y + 120, '#43d468', '#22a549'); quad(cx4(x + w - 118, y + 50, 70, 70), 20); X.fill(); icone('check', x + w - 83, y + 85, 20, { cor: '#fff', w: .26, k: inv(FEITO + .02, FEITO + .24, t) }); }, { cx: x + w - 83, cy: y + 85, s: ok });
    const L = 166, V = 17; ['Edição', 'Revisão', 'Entrega'].forEach((s, i) => { const xx = x + 40 + i * (L + V), yy = y + 186; X.fillStyle = 'rgba(255,236,214,.16)'; rr(xx, yy, L, 16, 8); X.fill(); if (k[i] > 0) { X.fillStyle = f > 0 ? mix('#d99a50', '#34c759', f) : '#d99a50'; X.save(); rr(xx, yy, L, 16, 8); X.clip(); X.fillRect(xx, yy, L * k[i], 16); X.restore(); } TX(s, xx, yy + 58, 25, 560, k[i] >= 1 ? '#fff8ee' : 'rgba(255,240,222,.5)'); }); }, { cx: 360, cy: y + h / 2, s: 1 + pul });
}

// ================= 5. provas: +50, +80, +10, +2 anos, resumo
function c5a(t) { // cobre: cinquenta negocios, um azulejo pra cada
  fundo('azul'); const v = 50 * E.ios(inv(22.86, 23.95, t)), px = 300, b = 512, dz = Math.floor(v / 10), un = v % 10, vd = dz + clamp((un - 9) / 1), pos = (s) => s;
  camada(() => { X.save(); X.beginPath(); X.rect(0, b - 262, W, 316); X.clip(); TX('+', 172, b - 12, px * .8, 700, '#ffeedb', 'center'); rolo([...'0123456789'], vd, 332, b, px, 760, '#fff', 300); rolo([...'0123456789'], un, 520, b, px, 760, '#fff', 300); X.restore(); }, { a: inv(22.78, 22.92, t) });
  FR(t, 'clientes satisfeitos', 360, 632, 72, { cor: '#fff', des: [23.92, 24.34] });
  for (let i = 0; i < 50; i++) { const c = i % 10, l = Math.floor(i / 10), T0 = 23.02 + i * .0185, k = mola(t - T0, 2.3, .8); if (k <= 0) continue; const x = 81 + c * 62, y = 736 + l * 62, on = E.ios(inv(24.36 + (c + (4 - l)) * .03, 24.6 + (c + (4 - l)) * .03, t)); G(() => { X.fillStyle = mix('#8a451f', '#fff6ea', on); X.globalAlpha *= lerp(.62, 1, on) * inv(0, .1, t - T0); quad(cx4(x - 26, y - 26, 52, 52), 15); X.fill(); icone(RAMO[(i * 7 + l) % 6], x, y, 14, { cor: mix('#ffe9d0', '#9c4c1c', on), w: .19 }); }, { cx: x, cy: y, y: 320 * (1 - k), s: 1 + .1 * Math.sin(PI * on) }); }
}
// 80 quadros diferentes: 63 da biblioteca (sem os que cairam no meio de uma transicao) + 17 da V1
const FORA = [1, 3, 5, 8, 10, 12, 20, 21, 32, 49, 54, 56, 57, 62, 66, 70, 71];
const PAREDE = [...Array(80).keys()].filter(i => !FORA.includes(i)).map(i => [-1, i]).concat([[0, 50], [1, 30], [2, 44], [3, 30], [4, 20], [4, 50], [5, 54], [6, 30], [7, 10], [7, 45], [1, 4], [1, 54], [5, 17], [0, 10], [5, 9], [3, 12], [6, 54]]);
const Z80 = [25.44, 26.42];
function c5b(t) { // recuo de camera: de um video pra parede com 80
  X.fillStyle = '#120904'; X.fillRect(0, 0, W, H); const p = E.troca(inv(Z80[0], Z80[1] + .12, t)), z0 = 11.62, z = Math.exp(lerp(Math.log(z0), Math.log(1), p)) * (1 - .012 * inv(26.5, 27.6, t)), tw = 62, th = 110.2, gp = 9, gx = 360 - (10 * tw + 9 * gp) / 2, gy = 296, ci = 4, cj = 3, cx = gx + ci * (tw + gp) + tw / 2, cy = gy + cj * (th + gp) + th / 2;
  // o ponto fixo da camera desliza do video central pro meio da parede
  const w = (z - 1) / (z0 - 1), ox = lerp(0, 360 - cx, w), oy = lerp(0, 640 - cy, w);
  X.save(); X.translate(cx + ox, cy + oy); X.scale(z, z); X.translate(-cx, -cy);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 10; i++) { const x = gx + i * (tw + gp), y = gy + j * (th + gp), sx = cx + ox + (x - cx) * z, sy = cy + oy + (y - cy) * z; if (sx > W || sy > H || sx + tw * z < 0 || sy + th * z < 0) continue; const n = j * 10 + i; X.save(); rr(x, y, tw, th, 9 * Math.min(1, (z0 - z) / 2 + .02)); X.clip(); if (i === ci && j === cj) heroi(0, window.TQ, x, y, tw, th); else { const q = PAREDE[(n * 37 + 11) % 80]; if (q[0] < 0) { X.imageSmoothingQuality = 'high'; X.drawImage(MURO, (q[1] % 16) * 180 + 1, (q[1] >> 4) * 320 + 1, 178, 318, x, y, tw, th); } else sprite(q[0], q[1], x, y, tw, th); } X.restore(); } X.restore();
  const a = inv(.72, 1, p); if (a > 0) { X.fillStyle = lg(0, 0, 0, 330, `rgba(18,9,4,${a})`, [.8, `rgba(18,9,4,${.9 * a})`], [1, 'rgba(18,9,4,0)']); X.fillRect(0, 0, W, 330); } FR(t, '+80 **vídeos**', 360, 232, 138, { cor: '#fff8ee', corF: 'claro', des: [25.98, 26.36], f: 1.9, dir: -1 });
}
const ESTILOS = ['Depoimento', 'Lettering', 'Cardápio', 'Imóvel', 'Antes e depois', 'Produto', 'Oferta', 'Talking head', 'Educativo', 'UGC', 'Motion design', 'Institucional', 'Tutorial', 'Bastidores'], ALVO = 10;
function c5c(t) { // seletor do iOS com os estilos
  fundo('luz'); FR(t, '+10', 360, 300, 220, { de: 27.86, peso: 720, f: 1.8 }); FR(t, '**estilos** de edição', 360, 396, 74, { des: [28.24, 28.7, 28.84] });
  BL(t, 27.72, () => {
    const x = 70, y = 470, w = 580, h = 560, cy = y + h / 2; painel(x, y, w, h, 56); const band = mola(t - 29.3, 2.6, .7), v = ALVO - 9 * (1 - E.ios(inv(27.86, 29.32, t))) + 0; X.fillStyle = mix('#f1e8de', '#a95821', clamp(band)); quad(cx4(x + 26, cy - 46, w - 52, 92), 26); X.fill();
    X.save(); quad(cx4(x, y, w, h), 56); X.clip(); for (let i = Math.floor(v) - 4; i <= v + 4; i++) { const d = i - v, an = d * 21, c = Math.cos(rad(an)); if (Math.abs(an) > 84) continue; const yy = cy + 250 * Math.sin(rad(an)), s = ESTILOS[((i % 14) + 14) % 14], me = Math.max(0, 1 - Math.abs(d) * 1.6); G(() => TX(s, 360 - 22 * clamp(band) * me, yy + 15, 45, 640, me > .5 ? mix('#1d120a', '#fff8ee', clamp(band)) : `rgba(29,18,10,${.08 + .5 * c ** 2.4})`, 'center', -.03), { cx: 360, cy: yy, sy: c, s: .9 + .1 * c }); } X.restore();
    if (band > 0) G(() => icone('check', 566, cy, 19, { cor: '#fff', w: .25, k: inv(29.36, 29.6, t) }), { cx: 566, cy, s: band });
  }, { dist: 820, f: 1.6 });
}
const P2 = G2.p.map(d => new Path2D(d)), E2 = 290 / G2.upm;
function c5d(t) { // "+2" vira desenho vetorial, com pontos de ancora, e depois ganha cor em "design"
  fundo('noite'); const sai = E.sai(inv(33.64, 34.02, t)); if (sai >= 1) return; camada(() => G(() => {
  const x = 360 - G2.w * E2 * .5 - 0, b = 590, tr = E.troca(inv(31.02, 32.4, t)), en = E.ios(inv(32.9, 33.26, t)), aa = inv(30.98, 31.1, t);
  X.save(); X.globalAlpha *= aa; X.save(); X.translate(x, b); X.scale(E2 * 1.25, E2 * 1.25); X.translate(-G2.w * .1, 0);
  if (en > 0) { X.save(); X.beginPath(); X.rect(-500, 300 - 3000 * en, 6000, 3000); X.clip(); P2.forEach(p => { X.fillStyle = lg(0, -G2.upm * .75, 0, 0, '#ffe6c8', '#d08c4b'); X.fill(p); }); X.restore(); }
  P2.forEach(p => { X.strokeStyle = '#eec796'; X.lineWidth = 3.2 / E2; X.setLineDash([7600 * tr, 20000]); X.globalAlpha *= 1 - .7 * en; X.stroke(p); }); X.setLineDash([]); X.restore();
  const Q = ([a, c]) => [x + (a - G2.w * .1) * E2 * 1.25, b + c * E2 * 1.25]; G2.a.forEach((a, i) => { const k = mola(t - 31.12 - i * .046, 3.4, .7) * (1 - E.sai(inv(32.84, 33.08, t))); if (k <= .01) return; const [px, py] = Q(a), l = 13 * k; X.fillStyle = '#1a0d06'; X.strokeStyle = '#34C759'; X.lineWidth = 3; X.fillRect(px - l / 2, py - l / 2, l, l); X.strokeRect(px - l / 2, py - l / 2, l, l); }); X.restore();
  FR(t, 'anos', 360, 724, 124, { cor: '#fff8ee', de: 31.78 }); FR(t, 'de experiência', 360, 832, 74, { cor: 'rgba(255,248,238,.86)', des: [32.2, 32.3] }); FR(t, 'em **design**', 360, 926, 84, { cor: 'rgba(255,248,238,.86)', corF: 'claro', des: [32.72, 32.88] });
  }, { y: -1130 * sai }), { b: 13 * sai, forca: sai > 0 });
}

// ================= final: o símbolo da luneta sobe girando e o nome sobe letra por letra
// os avisos continuam na frente enquanto a folha clara sobe por trás deles
function c3topo(t) { AV3.forEach(([d, ic, a, b], i) => { const L = LIMPA + i * .055, e = E.sai(inv(L, L + .36, t)); if (e < 1) camada(() => G(() => aviso(62, Y3[i] + 60, 596, ic, a, b), { y: -1300 * e }), { b: 6 * e }); }); }
function assina(t, FIM) {
  const q = t - FIM; if (q <= 0) return; const k = mola(q, 1.6, .84);
  camada(() => G(() => app(360, 560, 250, { giro: 40 * (1 - mola(q - .1, 1.5, .85)), abre: mola(q - .1, 1.9, .75), sombra: ['rgba(120,60,20,.34)', 70, 30] }), { y: 900 * (1 - k) }), { b: 8 * clamp(1 - k) });
  nome(t, 360, 862, 430, FIM + .2);
}

return { desenha: (x, fn) => { const ant = X; X = x; X.save(); X.setTransform(S, 0, 0, S, 0, 0); fn(); X.restore(); X = ant; }, c2, c3, c3b, c4, c5a, c5b, c5c, c5d, c3topo, assina, folhaSobe, chicote, expande, app, rr, G, camada, clamp, lerp, inv, mola, E, W, H, LUZ3, imgs: [...SV, MURO], ctx: () => X };
})(FORA_V1);
