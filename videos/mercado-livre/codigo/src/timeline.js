// Fonte unica do tempo. Batida 0 = t 0. Cenas se sobrepoem so onde a transicao precisa das duas.
export const BPM = 112, BEAT = 60 / BPM, DURATION = 22, b = n => n * BEAT;
export const SCENES = [
  { id: 'busca', a: 0, b: b(6.42) },
  { id: 'fone', a: b(5.82), b: b(8.5) },
  { id: 'tenis', a: b(8), b: b(10.12) },
  { id: 'luminaria', a: b(9.62), b: b(12.12) },
  { id: 'cafeteira', a: b(11.6), b: b(14.95) },
  { id: 'tudo', a: b(14.3), b: b(18.3) },
  { id: 'caixa', a: b(18.3), b: b(24.85) },
  { id: 'porta', a: b(24.85), b: b(31) },
  { id: 'final', a: b(31), b: 22.01 },
];
// Quais sequencias 3D ficam na memoria em cada trecho
export const NEED = [
  [['s_fone', 's_tenis', 's_lum', 's_cafe'], 0, b(22.2)],
  [['c_fone', 'c_tenis', 'c_lum', 'c_cafe'], 0, b(5)],
  [['h_fone'], b(5.75), b(8.5)], [['h_tenis'], b(7.4), b(10.15)], [['h_lum'], b(9.5), b(12.66)], [['h_lumf'], b(12.5), b(14.95)], [['h_cafe'], b(11.55), b(14.95)],
  [['planta'], b(24.8), b(31)],
];
