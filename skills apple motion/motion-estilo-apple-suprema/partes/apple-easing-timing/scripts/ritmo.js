// Tempos prontos por tipo de movimento. Origem de cada número em references/tempos.md
const { ae, mola, P } = require('./curvas.js');
const C = {
  entra: ae(0, 80),    // 0,0,.2,1    texto e cartão chegando
  sai: ae(80, 0),      // .8,0,1,1    deixando a tela
  move: ae(80, 80),    // .8,0,.2,1   troca de lugar dentro da tela
  macia: ae(30, 70),   // .3,0,.3,1   painel grande, câmera curta
  deriva: ae(33, 33)   // .333,0,.667,1  câmera lenta que nunca para
};
const T = { palavra: .40, passoPalavra: .07, cartao: .50, conteudo: .10, sai: .27, camera: .60, clique: .23, porPalavra: .30, leituraMin: .60 };
// Quanto a frase fica parada depois de legível (s)
const leitura = nPalavras => Math.max(T.leituraMin, nPalavras * T.porPalavra);
// Palavra i de uma frase: {y, a} em px e opacidade. Sai toda junta em tSai.
function palavra(t, t0, i, tSai = Infinity, desl = 60) {
  const ini = t0 + i * T.passoPalavra, p = P(t, ini, T.palavra, C.entra), s = P(t, tSai, T.sai, C.sai);
  return { y: desl * (1 - p) - desl * s, a: P(t, ini, T.palavra * .5) * (1 - s) };
}
// Cartão: escala com sobra mínima (pico de +0,63% do trajeto com bounce .15)
const cartao = (t, t0, de = .86) => ({ e: de + (1 - de) * mola(t - t0, T.cartao, .15), a: P(t, t0, .12) });
// Quando a frase inteira está legível e quando pode sair
const legivel = (t0, n) => t0 + (n - 1) * T.passoPalavra + T.palavra * .6;
const podeSair = (t0, n) => legivel(t0, n) + leitura(n);
// Pico em px por quadro: serve pra saber se o movimento precisa de desfoque
function pico(dist, dur, e, fps = 60) {
  let m = 0; const n = Math.round(dur * fps);
  for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(e((i + 1) / n) - e(i / n)) * dist);
  return m;
}
if (typeof module !== 'undefined') module.exports = { C, T, leitura, palavra, cartao, legivel, podeSair, pico };
