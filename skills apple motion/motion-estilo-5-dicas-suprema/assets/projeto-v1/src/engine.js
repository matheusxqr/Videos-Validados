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
const COR = { navy: '#0a1642', azul: '#125ef7', claro: '#88c6ff', branco: '#fff', cinza: '#5a6785' };
const mix = (a, b, k) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = h(a), y = h(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], k))).join()})`; };
const rgba = (h, a) => `rgba(${[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join()},${a})`;

// ---------- camadas ----------
let X; const pool = [];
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

// ---------- fundos ----------
const cacheF = {};
function fundo(q) {
  if (!cacheF[q]) {
    const l = novo(1080, 1920), ant = X; X = l.x; X.scale(S, S);
    if (q === 'luz') { X.fillStyle = '#e0e4ed'; X.fillRect(0, 0, W, H); X.save(); X.translate(360, 600); X.scale(1, 1.02); X.fillStyle = rg(0, 0, 690, '#f5f8fa', [.35, '#f4f7f9'], [.62, '#eff3f6'], [.82, '#e8ecf0'], [1, '#e0e4ed']); X.fillRect(-400, -700, 800, 1500); X.restore(); }
    if (q === 'azul') { X.fillStyle = lg(0, 1270, 579, -46, '#092db3', [.2, '#0c40c9'], [.4, '#1052e1'], [.6, '#1666f3'], [.8, '#297ef7'], [1, '#3c96fd']); X.fillRect(0, 0, W, H); }
    if (q === 'noite') { X.fillStyle = '#04091a'; X.fillRect(0, 0, W, H); X.fillStyle = rg(679, 108, 748, 'rgba(12,53,133,1)', [0.2, 'rgba(12,53,133,0.77)'], [0.4, 'rgba(12,53,133,0.504)'], [0.6, 'rgba(12,53,133,0.257)'], [0.8, 'rgba(12,53,133,0.002)'], [1, 'rgba(12,53,133,0)']); X.fillRect(0, 0, W, H); X.fillStyle = rg(14, 1186, 743, 'rgba(10,47,117,0.997)', [0.2, 'rgba(10,47,117,0.736)'], [0.4, 'rgba(10,47,117,0.496)'], [0.6, 'rgba(10,47,117,0.243)'], [0.8, 'rgba(10,47,117,0.002)'], [1, 'rgba(10,47,117,0)']); X.fillRect(0, 0, W, H); }
    X = ant; cacheF[q] = l.c;
  } X.save(); X.drawImage(cacheF[q], 0, 0, W, H); X.restore();
}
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
  const g = f => f === 'grad' ? lg(0, base - px * .78, 0, base + px * .12, '#2979fa', '#1147d7') : f === 'claro' ? lg(0, base - px * .78, 0, base + px * .12, '#b0daff', '#68b0ff') : f;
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
