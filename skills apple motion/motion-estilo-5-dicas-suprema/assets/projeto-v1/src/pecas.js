// Pecas do estilo: bolas, pilulas, cartoes, icones, mao, aviao, cadeado, ondas.
const gradAzul = (x0, y0, x1, y1) => lg(x0, y0, x1, y1, '#0a38cb', [.45, '#115cf7'], [1, '#439afe']);
const pilulaCor = (x, w, y, h) => lg(x, y + h, x + w, y, '#0a3ad3', [.55, '#125df5'], [1, '#4aa1ff']);
const SOMBRA_AZ = ['rgba(55,95,236,.38)', 26, 12], SOMBRA_CL = ['rgba(90,110,173,.26)', 34, 18];
function pilula(x, y, w, h, o = {}) { X.save(); if (o.sombra !== 0) sombra(...SOMBRA_AZ); X.fillStyle = o.cor || pilulaCor(x, w, y, h); rr(x, y, w, h, o.r ?? h / 2); X.fill(); X.restore(); }
function pilulaBranca(x, y, w, h, o = {}) { X.save(); sombra('rgba(66,103,205,.16)', 18, 8); X.fillStyle = '#fdfefe'; rr(x, y, w, h, h / 2); X.fill(); semSombra(); X.lineWidth = 2.4; X.strokeStyle = o.borda || '#1e58cd'; X.stroke(); X.restore(); }
function bola(x, y, r, o = {}) { // bola lisa ou brilhante
  if (r <= .1) return; X.save(); if (o.sx || o.r) { X.translate(x, y); X.rotate(rad(o.r || 0)); X.scale(o.sx || 1, o.sy || 1); X.translate(-x, -y); }
  if (o.sombra !== 0) sombra(`rgba(45,95,242,${.34 * (o.sombra ?? 1)})`, r * .55, r * .28);
  X.fillStyle = o.cor || (o.lisa ? '#1361f7' : rg(x - r * .32, y + r * .02, r * 1.42, '#2c84ff', [.3, '#1a70fd'], [.62, '#1057ed'], [.85, '#073bca'], [1, '#0530b1'])); circ(x, y, r); X.fill(); semSombra();
  const g = o.lisa ? 0 : (o.brilho ?? 1); if (g > .01) { X.globalAlpha *= Math.min(1, g); X.save(); X.lineWidth = Math.max(1.2, r * .05); X.lineCap = 'round'; X.strokeStyle = lg(x - r * .7, 0, x + r * .9, 0, 'rgba(103,182,254,.35)', [.4, 'rgba(103,182,254,.95)'], [1, 'rgba(103,182,254,.55)']); X.beginPath(); X.arc(x, y, r * .945, rad(26), rad(132)); X.stroke(); X.restore();
    X.save(); X.translate(x - r * .16, y - r * .5); X.rotate(rad(-19)); X.scale(1, .57); X.fillStyle = lg(-r * .4, r * .5, r * .35, -r * .5, 'rgba(161,204,255,.85)', [.5, 'rgba(172,205,255,.66)'], [1, 'rgba(146,190,255,.36)']); circ(0, 0, r * .52); X.fill(); X.restore(); }
  X.restore();
}
const bolaSeta = (x, y, r, ang, a = 1) => { X.save(); sombra(...SOMBRA_AZ); X.fillStyle = lg(x - r, y + r, x + r, y - r, '#0a3ad3', [.5, '#125df5'], [1, '#3d94fc']); circ(x, y, r); X.fill(); semSombra(); X.globalAlpha *= a; X.translate(x, y); X.rotate(rad(ang)); traco('#fff', r * .105); X.beginPath(); X.moveTo(-r * .36, 0); X.lineTo(r * .36, 0); X.moveTo(r * .06, -r * .3); X.lineTo(r * .36, 0); X.lineTo(r * .06, r * .3); X.stroke(); X.restore(); };
const traco = (cor, w) => { X.strokeStyle = cor; X.lineWidth = w; X.lineCap = X.lineJoin = 'round'; };
// cartao branco / escuro / azul a partir de 4 cantos
function cartao(p, r, o = {}) {
  const [cx, cy] = centro(p), tipo = o.tipo || 'claro', ang = o.ang ?? -60; X.save();
  if (o.sombra !== 0) tipo === 'claro' ? sombra(...(o.sombra || SOMBRA_CL)) : tipo === 'escuro' ? sombra(...(o.sombra || ['rgba(2,16,72,.45)', 30, 16])) : sombra(...(o.sombra || ['rgba(64,122,251,.5)', 34, 12]));
  const y0 = Math.min(p[0][1], p[1][1]), y1 = Math.max(p[2][1], p[3][1]), x0 = p[3][0], x1 = p[1][0];
  X.fillStyle = o.cor || (tipo === 'claro' ? lg(x0, y0, x1, y1, '#fbfcfe', '#f2f5f9') : tipo === 'escuro' ? lg(cx, y0, cx, y1, '#1a2a56', [.5, '#111c3e'], [1, '#071029']) : lg(x0, y1, x1, y0, '#0b39c3', [.45, '#135ef7'], [1, '#378dfe']));
  quad(p, r); X.fill(); semSombra(); X.lineWidth = o.borda ?? 2.2; X.strokeStyle = brilho(cx, cy, ang, tipo === 'claro' ? '175,187,213' : tipo === 'escuro' ? '188,212,252' : '187,221,255', tipo === 'claro' ? .75 : .85); quad(p, r); X.stroke();
  if (tipo === 'claro') { X.save(); X.lineWidth = 2; X.strokeStyle = 'rgba(255,255,255,.9)'; X.clip(); X.stroke(); X.restore(); } X.restore();
}
function neu(x, y, r, o = {}) { // botao redondo claro com relevo
  if (r <= .2) return; X.save(); sombra(...(o.sombra || ['rgba(94,114,179,.34)', r * .6, r * .36, r * .12])); X.fillStyle = '#f3f6fa'; circ(x, y, r); X.fill(); semSombra(); X.fillStyle = lg(x - r, y - r, x + r, y + r, '#f1f4f8', '#fbfcfe'); circ(x, y, r); X.fill();
  X.lineWidth = Math.max(1.4, r * .06); X.strokeStyle = lg(x - r * .8, y - r * .8, x + r * .8, y + r * .8, 'rgba(177,186,206,.75)', [.4, 'rgba(214,221,233,.35)'], [1, '#ffffff']); circ(x, y, r - X.lineWidth / 2); X.stroke(); X.restore();
}
const AZ = '#1e5bd8';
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
  X.save(); X.translate(x, y); X.rotate(rad((o.r ?? -8) - aperta * 5)); X.scale(s * (1 - aperta * .09), s * (1 - aperta * .09)); sombra('rgba(14,30,82,.32)', 14, 9, 2);
  X.beginPath(); X.moveTo(-11, 9); X.bezierCurveTo(-11, -7, 13, -7, 13, 9); X.lineTo(13, 42); X.bezierCurveTo(14, 32, 34, 33, 34, 46); X.bezierCurveTo(37, 37, 55, 39, 55, 52); X.bezierCurveTo(59, 44, 75, 47, 75, 60); X.lineTo(75, 80); X.bezierCurveTo(75, 108, 58, 121, 34, 121); X.bezierCurveTo(12, 121, 2, 111, -9, 95); X.lineTo(-31, 66); X.bezierCurveTo(-39, 53, -22, 43, -11, 56); X.closePath();
  X.fillStyle = '#fff'; X.fill(); semSombra(); traco('#0a1331', 6.4); X.stroke(); X.lineWidth = 5.4; X.beginPath(); X.moveTo(34, 47); X.lineTo(34, 62); X.moveTo(55, 53); X.lineTo(55, 66); X.stroke(); X.restore();
}
// aviao de papel: tip=ponta, esq=cauda de cima, meio=dobra, baixo=quilha, dir=asa direita
function aviao(p, b = 0) {
  camada(() => { const poli = (c, ...q) => { X.fillStyle = c; X.beginPath(); q.forEach((k, i) => i ? X.lineTo(...k) : X.moveTo(...k)); X.closePath(); X.fill(); };
    const [tp, es, me, ba, di] = p; X.save(); sombra('rgba(35,84,226,.35)', 26, 22, -8); poli('#1053e7', tp, es, me); X.restore();
    poli(lg(...me, ...tp, '#062ea5', '#1352de'), tp, me, ba); poli(lg(...es, ...tp, '#145ef3', '#57a4ff'), tp, es, me); poli(lg(...ba, ...tp, '#1358ed', [.5, '#2578f9'], [1, '#5faaff']), tp, [lerp(me[0], ba[0], .28), lerp(me[1], ba[1], .1)], di); }, { b });
}
function cadeado(x, y, s, abre, o = {}) { // corpo 96x74, haste
  X.save(); X.translate(x, y); X.scale(s, s); const c = o.cor || '#fff', b = o.amassa || 0; X.scale(1 + b * .1, 1 - b * .1); traco(c, 17);
  X.save(); X.translate(0, -abre * 25); X.beginPath(); X.moveTo(-26, lerp(6, -8, abre)); X.lineTo(-26, -30); X.arc(0, -30, 26, PI, 0); X.lineTo(26, 6 + abre * 25); X.stroke(); X.restore();
  X.fillStyle = c; rr(-48, -5, 96, 74, 18); X.fill(); X.fillStyle = o.furo || '#1b5ae2'; circ(0, 26, 10.5); X.fill(); rr(-4.4, 26, 8.8, 23, 4.4); X.fill(); X.restore();
}
// arcos girando (selo numerado)
function arcos(x, y, r, n, rot, k, o = {}) { if (k <= 0) return; X.save(); traco(o.cor || '#9ab8ec', o.w || 5); for (let i = 0; i < n; i++) { const a0 = rad(rot + i * 360 / n), L = rad(360 / n - (o.vao || 26)) * clamp(k * 1.4 - i * .08); if (L <= 0) continue; X.strokeStyle = i === (o.vivo ?? 0) ? (o.corV || '#1764f5') : (o.cor || '#c1d3f2'); X.beginPath(); X.arc(x, y, r, a0, a0 + L); X.stroke(); } X.restore(); }
const anel = (x, y, r, cor, w = 1.6, sy = 1) => { if (r <= 0) return; X.save(); X.strokeStyle = cor; X.lineWidth = w; X.beginPath(); X.ellipse(x, y, r, r * sy, 0, 0, TAU); X.stroke(); X.restore(); };
const disco = (x, y, r, cor) => { X.fillStyle = cor; circ(x, y, r); X.fill(); };
const onda = (x, y, n, passo, w, h, t, cor, o = {}) => { X.save(); traco(cor, w); for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) / ((n - 1) / 2), env = o.env ? o.env(u, i) : 1 - .72 * Math.abs(u) ** 1.3, v = .55 + .45 * Math.sin(t * (o.vel || 9) + i * 1.9) * Math.cos(t * 5.3 - i * .83), a = Math.max(.01, h / 2 * env * v * (o.k ?? 1)); X.beginPath(); X.moveTo(x + (i - (n - 1) / 2) * passo, y - a); X.lineTo(x + (i - (n - 1) / 2) * passo, y + a); X.stroke(); } X.restore(); };
// traco de pincel afinado ao longo de uma linha: pts [[x,y,espessura]..], desenhado de k0 a k1
function pincel(pts, k0, k1, cor) { if (k1 <= k0) return; const N = 90, P2 = []; for (let i = 0; i <= N; i++) { const u = lerp(k0, k1, i / N) * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(u)), f = u - j, g = q => pts[clamp(q, 0, pts.length - 1)], cr = c => { const [a, b, d, e] = [g(j - 1)[c], g(j)[c], g(j + 1)[c], g(j + 2)[c]]; return .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f ** 3); }; P2.push([cr(0), cr(1), Math.max(.4, cr(2))]); }
  X.save(); X.fillStyle = cor; const esq = [], dir = []; P2.forEach((p, i) => { const a = P2[Math.max(0, i - 1)], b = P2[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * p[2] / 2, ny = (b[0] - a[0]) / l * p[2] / 2; esq.push([p[0] + nx, p[1] + ny]); dir.push([p[0] - nx, p[1] - ny]); }); X.beginPath();[...esq, ...dir.reverse()].forEach((p, i) => i ? X.lineTo(...p) : X.moveTo(...p)); X.closePath(); X.fill(); for (const p of [P2[0], P2[N]]) { circ(p[0], p[1], p[2] / 2); X.fill(); } X.restore(); }
// cena inteira encolhendo (ou crescendo) dentro de uma caixa. k: 0 = tela cheia, 1 = alvo [cx,cy,w,h,r]
function encolheCena(cena, k, alvo, o = {}) {
  const [cx, cy, w, h, r] = alvo, ww = lerp(W, w, k), hh = lerp(H, h, k), x = lerp(360, cx, k), y = lerp(640, cy, k), s = o.sk ?? (o.s ? lerp(1, o.s, k) : Math.max(ww / W, hh / H * .72));
  X.save(); if (o.sombra) { X.save(); sombra(...SOMBRA_AZ); X.fillStyle = '#135bf1'; rr(x - ww / 2, y - hh / 2, ww, hh, lerp(0, r, Math.min(1, k * 1.15))); X.fill(); X.restore(); }
  rr(x - ww / 2, y - hh / 2, ww, hh, lerp(0, r, Math.min(1, k * 1.15))); X.clip(); if (o.fundo) { X.save(); X.translate(x - ww / 2, y - hh / 2); X.scale(ww / W, hh / H); fundo(o.fundo); X.restore(); }
  camada(() => G(cena, { x: x - 360, y: y - 640 + (o.dy || 0) * k, s, a: null }), { b: o.bk ?? (o.b ?? 9) * E.inQuad(clamp(k * 1.6)), a: o.ak ?? 1 - clamp((k - (o.some ?? .55)) / .3) }); X.restore();
}
// cena que entra por cima com cantos redondos e borda macia. dir: 'dir' 'esq' 'baixo'
function entraCena(cena, k, dir, r = 70, o = {}) {
  if (k <= 0) return; if (k >= 1) return cena(); X.save(); const d = 1 - k; const x = dir === 'dir' ? d * W : dir === 'esq' ? -d * W : 0, y = dir === 'baixo' ? d * H : 0; const cr = r * Math.min(1, d * 6);
  X.beginPath(); if (o.arco) { const c = o.arco * Math.min(1, d * 2); X.moveTo(-10, y + c); X.quadraticCurveTo(360, y - c, 730, y + c); X.lineTo(730, H + 10); X.lineTo(-10, H + 10); X.closePath(); } else X.roundRect(x - (dir === 'esq' ? 80 : 0), y, W + 80, H + 80, cr); X.clip();
  X.translate(x * (o.par ?? 1), y * (o.par ?? 1)); if ((o.par ?? 1) > 0) { X.save(); X.translate(-x, -y); X.fillStyle = o.base || '#08235b'; X.fillRect(0, 0, W, H); X.restore(); } cena(); X.restore();
}
