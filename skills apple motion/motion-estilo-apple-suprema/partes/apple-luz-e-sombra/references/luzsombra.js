// luzsombra.js: sombra em camadas, varredura de luz e borda acesa. Canvas 2D puro, função de t.
// Todas as texturas têm a mesma FOLGA transparente em volta, pra cartão e sombra usarem os mesmos cantos.
const FOLGA = 160;

function rr(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }

// SOMBRA em 3 camadas, pra cartão de frente (px pra quadro de 1080). e = elevação: 0 encostado, 1 flutuando.
// y = descida, b = shadowBlur do Canvas (desvio padrão = b/2), a = opacidade, enc = encolhe a silhueta
const CAMADAS = e => [
  { y: 2 + 2 * e,   b: 4 + 6 * e,    a: .10 - .04 * e, enc: 0 },   // contato
  { y: 8 + 16 * e,  b: 20 + 40 * e,  a: .09 - .01 * e, enc: 2 },   // meio
  { y: 20 + 50 * e, b: 50 + 100 * e, a: .07 + .05 * e, enc: 14 },  // ambiente
];
// cor: tom escuro da própria paleta, nunca preto puro. RGB em texto, ex. '43,24,10'
function sombra(nova, w, h, r, e = .6, cor = '43,24,10', forca = 1) {
  const c = nova(w + FOLGA * 2, h + FOLGA * 2), x = c.getContext('2d'), LONGE = 6000;
  for (const s of CAMADAS(e)) {                    // forma fora da tela: só a sombra dela aparece
    x.save(); x.shadowColor = `rgba(${cor},${(s.a * forca).toFixed(4)})`; x.shadowBlur = s.b; x.shadowOffsetX = LONGE; x.shadowOffsetY = s.y;
    x.fillStyle = '#000'; rr(x, FOLGA + s.enc - LONGE, FOLGA + s.enc, w - 2 * s.enc, h - 2 * s.enc, Math.max(1, r - s.enc)); x.fill(); x.restore();
  }
  return c;
}

// SOMBRA DE CARTÃO INCLINADO: P = homografia(cantos(c, cam)) SEM folga; esc = cam.f / z do cartão.
// Desenha a silhueta já projetada fora da tela, então não tem malha nem emenda. A luz fica sempre em cima, na tela.
function sombraQuad(ctx, P, w, h, r, { e = .6, cor = '43,24,10', forca = 1, esc = 1, foco = 0 } = {}) {
  const LONGE = 6000;
  for (const s of CAMADAS(e)) {
    const E = s.enc, R = Math.max(1, r - E);
    ctx.save(); ctx.shadowColor = `rgba(${cor},${(s.a * forca).toFixed(4)})`; ctx.shadowBlur = s.b * esc + foco * 2; ctx.shadowOffsetX = LONGE; ctx.shadowOffsetY = s.y * esc;
    ctx.fillStyle = '#000'; ctx.beginPath();
    [[w - E - R, E + R, -90], [w - E - R, h - E - R, 0], [E + R, h - E - R, 90], [E + R, E + R, 180]].forEach(([cx, cy, a0]) => {
      for (let i = 0; i <= 8; i++) { const a = (a0 + i * 11.25) * Math.PI / 180, q = P((cx + R * Math.cos(a)) / w, (cy + R * Math.sin(a)) / h); ctx.lineTo(q[0] - LONGE, q[1]); }
    });
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
}

// CARTÃO: desenha(x, w, h) pinta o conteúdo já recortado no canto arredondado
function cartao(nova, w, h, r, desenha, borda = 'rgba(255,255,255,.55)') {
  const c = nova(w + FOLGA * 2, h + FOLGA * 2), x = c.getContext('2d');
  x.translate(FOLGA, FOLGA); x.save(); rr(x, 0, 0, w, h, r); x.clip(); desenha(x, w, h); x.restore();
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, borda); g.addColorStop(.35, 'rgba(255,255,255,0)');
  x.strokeStyle = g; x.lineWidth = 1.5; rr(x, .75, .75, w - 1.5, h - 1.5, r - .75); x.stroke();  // fio de luz em cima
  return c;
}

// VARREDURA: k de 0 a 1 atravessa o cartão. Devolve textura nova; a original não muda.
// larg = largura da faixa (fração do cartão), pico = opacidade máxima, ang = graus
function varredura(nova, tex, w, h, r, k, { larg = .5, pico = .14, ang = 20, cor = '255,255,255' } = {}) {
  if (k <= 0 || k >= 1) return tex;
  const c = nova(tex.width, tex.height), x = c.getContext('2d'); x.drawImage(tex, 0, 0);
  x.translate(FOLGA, FOLGA); rr(x, 0, 0, w, h, r); x.clip();
  const a = ang * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), meio = w * larg / 2, L = w * dx + h * dy;
  const p = -meio + (L + 2 * meio) * k;            // começa e termina totalmente fora do cartão
  const g = x.createLinearGradient((p - meio) * dx, (p - meio) * dy, (p + meio) * dx, (p + meio) * dy);
  for (let i = 0; i <= 12; i++) { const u = i / 12; g.addColorStop(u, `rgba(${cor},${(pico * Math.sin(Math.PI * u) ** 2).toFixed(4)})`); } // queda em seno², sem borda dura
  x.fillStyle = g; x.fillRect(0, 0, w, h); return c;
}

// brilho que responde à inclinação: a luz é fixa, o cartão gira. ry e rx em graus. Soma por cima do conteúdo.
function luzDaInclinacao(x, w, h, ry, rx, pico = .16) {
  const cx = w * (.5 + ry / 30), cy = h * (.1 + rx / 40), g = x.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * .8);
  g.addColorStop(0, `rgba(255,255,255,${pico})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
}

if (typeof module !== 'undefined') module.exports = { FOLGA, rr, CAMADAS, sombra, sombraQuad, cartao, varredura, luzDaInclinacao };
