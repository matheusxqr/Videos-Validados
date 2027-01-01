// tipo.js: escala tipográfica pra 1080x1920. Funções puras, Canvas 2D (Chrome 99+ e skia-canvas).
const TIPO = {
  gigante:   { px: 200, peso: 600, ls: -0.028, lh: 1.04, max: 9, fam: 'Inter Display' },
  titulo:    { px: 132, peso: 600, ls: -0.018, lh: 1.08, max: 13, fam: 'Inter Display' },
  subtitulo: { px: 72,  peso: 600, ls: -0.010, lh: 1.16, max: 25, fam: 'Inter Display' },
  corpo:     { px: 48,  peso: 500, ls: -0.015, lh: 1.35, max: 36, fam: 'Inter' },
  legenda:   { px: 34,  peso: 500, ls: -0.005, lh: 1.30, max: 48, fam: 'Inter' },
  numero:    { px: 260, peso: 600, ls: -0.035, lh: 1.00, max: 6,  fam: 'Inter Display' },
};
// Fonte primeiro, letterSpacing depois. Em px, porque o valor NÃO acompanha a troca de fonte.
function usa(c, e) {
  c.font = `${e.peso} ${e.px}px "${e.fam}"`;
  c.letterSpacing = (e.px * e.ls).toFixed(3) + 'px';
  c.fontKerning = 'normal';
  if ('textRendering' in c) c.textRendering = 'geometricPrecision';
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
}
// measureText conta o espaço depois da última letra: tira, senão o centro fica torto.
const larg = (c, s, e) => { usa(c, e); return s ? c.measureText(s).width - e.px * e.ls : 0; };
// Diminui até caber. Nunca aperta o tracking pra caber.
function cabe(c, linhas, e, w = 920) {
  const m = Math.max(...linhas.map(l => larg(c, l, e)));
  return m <= w ? e : { ...e, px: Math.floor(e.px * w / m) };
}
// Acento de maiúscula embaixo de perninha (g j p q y ç , ;) pede 1.16.
const ACMAI = /[ÁÀÂÃÉÊÍÓÔÕÚÜ]/, DESC = /[gjpqyç,;Ç]/;
const entrelinha = (ls, e) => ls.some((l, i) => i && ACMAI.test(l) && DESC.test(ls[i - 1])) ? Math.max(1.16, e.lh) : e.lh;
// Quebra por palavra na largura w, sem deixar palavra curta sozinha no fim.
function quebra(c, txt, e, w = 920) {
  const L = []; let a = '';
  for (const p of txt.split(' ')) { const t = a ? a + ' ' + p : p; if (a && larg(c, t, e) > w) { L.push(a); a = p; } else a = t; }
  L.push(a);
  const n = L.length;
  if (n > 1 && L[n - 1].length <= 4) { const v = L[n - 2].split(' '); if (v.length > 1) { L[n - 1] = v.pop() + ' ' + L[n - 1]; L[n - 2] = v.join(' '); } }
  return L;
}
// Desenha o bloco; y é a linha de base da 1ª linha. Devolve o y da última.
function bloco(c, linhas, x, y, e, cor, al = 'center') {
  const h = e.px * entrelinha(linhas, e);
  linhas.forEach((l, i) => { const w = larg(c, l, e); c.fillStyle = cor; c.fillText(l, al === 'center' ? x - w / 2 : x, y + i * h); });
  return y + (linhas.length - 1) * h;
}
// x de cada letra ou palavra respeitando o kerning (pra animar por parte sem o texto "abrir").
function posicoes(c, s, e, por = 'palavra') {
  usa(c, e); const P = por === 'letra' ? [...s] : s.match(/\S+\s*/g) || []; let pre = '';
  return P.map(p => { const x = c.measureText(pre + p).width - c.measureText(p).width; pre += p; return { s: p, x }; });
}
// Contador: cada algarismo ocupa a casa do mais largo, então o número não treme.
function numero(c, s, x, y, e, cor, al = 'center') {
  usa(c, e); const casa = Math.max(...[...'0123456789'].map(d => c.measureText(d).width));
  const W = [...s].map(d => /\d/.test(d) ? casa : c.measureText(d).width), t = W.reduce((a, b) => a + b, 0) - e.px * e.ls;
  let X = al === 'center' ? x - t / 2 : x; c.fillStyle = cor;
  [...s].forEach((d, i) => { const w = c.measureText(d).width; c.fillText(d, X + (W[i] - w) / 2, y); X += W[i]; });
  return t;
}
if (typeof module !== 'undefined') module.exports = { TIPO, usa, larg, cabe, entrelinha, quebra, bloco, posicoes, numero };
