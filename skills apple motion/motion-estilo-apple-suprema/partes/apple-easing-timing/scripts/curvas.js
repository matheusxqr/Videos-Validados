// Easing em funções puras do tempo. AE -> cubic-bezier, comparação e mola da Apple.
// Influência AE com velocidade 0 nas duas chaves: bezier(out/100, 0, 1 - in/100, 1)
function bz(x1, y1, x2, y2) {
  const f = (a, b, u) => ((1 - 3 * b + 3 * a) * u + (3 * b - 6 * a)) * u * u + 3 * a * u;
  return p => {
    if (p <= 0) return 0; if (p >= 1) return 1;
    let lo = 0, hi = 1, u = p;
    for (let i = 0; i < 40; i++) { const x = f(x1, x2, u); if (x < p) lo = u; else hi = u; u = (lo + hi) / 2; }
    return f(y1, y2, u);
  };
}
// saida = influência que SAI da 1ª chave (%), chegada = influência que ENTRA na 2ª (%)
// vS, vC = velocidade da chave em múltiplos da velocidade média (0 = parado, padrão)
const ae = (saida, chegada, vS = 0, vC = 0) =>
  bz(saida / 100, vS * saida / 100, 1 - chegada / 100, 1 - vC * chegada / 100);
const aeCss = (s, c) => `cubic-bezier(${+(s / 100).toFixed(3)}, 0, ${+(1 - c / 100).toFixed(3)}, 1)`;
// Mola da Apple (WWDC23 10158): dur = duração percebida em s, bounce 0..<1. Devolve 0..1 (passa de 1 com bounce)
function mola(t, dur = .5, bounce = 0) {
  if (t <= 0) return 0;
  const w = 2 * Math.PI / dur, z = 1 - bounce;
  if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const d = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t));
}
const P = (t, ini, dur, e = p => p) => e(Math.min(1, Math.max(0, (t - ini) / dur)));
function perfil(e) {
  const N = 2000, inv = a => { for (let i = 0; i <= N; i++) if (e(i / N) >= a) return i / N; };
  let vm = 0, pv = 0; for (let i = 0; i < N; i++) { const v = (e((i + 1) / N) - e(i / N)) * N; if (v > vm) { vm = v; pv = i / N; } }
  return { t10: inv(.1), t50: inv(.5), t90: inv(.9), t99: inv(.99), picoVel: vm, picoEm: pv, em25: e(.25), em50: e(.5), em75: e(.75) };
}
if (typeof module !== 'undefined') module.exports = { bz, ae, aeCss, mola, P, perfil };
