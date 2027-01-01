// Fonte unica do tempo. Batida 0 = t 0. Cenas se sobrepoem: a sobreposicao e a transicao.
export const BPM = 120, BEAT = 60 / BPM, DURATION = 21.6, b = n => n * BEAT;
export const SCENES = [
  { id: 'app', a: 0, b: 5.2 }, { id: 'eletro', a: 4.62, b: 6.25 }, { id: 'moda', a: 5.78, b: 7.98 }, { id: 'beleza', a: 7.5, b: 9.5 },
  { id: 'acess', a: 8.78, b: 10.68 }, { id: 'casa', a: 10.25, b: 12.02 }, { id: 'mergulho', a: 11.7, b: 17.4 }, { id: 'fim', a: 17, b: 21.61 },
];
