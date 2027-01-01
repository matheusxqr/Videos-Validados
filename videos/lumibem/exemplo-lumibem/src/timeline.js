// Single source of truth for time: absolute seconds of the final video. 120 BPM, beat = 0.5 s. See motion.md for the beat map.
export const DURATION = 29, FPS = 30, BEAT = .5;
/** Scene windows. A scene starts at `a` while the previous one is still running: that overlap is the expansion. */
export const SCENES = [
  { id: 'intro',  a: 0,     b: 3.9 },
  { id: 'jobs',   a: 3.42,  b: 8.86 },
  { id: 'cities', a: 8.4,   b: 17.5 },
  { id: 'site',   a: 17.0,  b: 22.6 },
  { id: 'outro',  a: 22.1, b: 29.01 },
];
export const CUE = {
  intro: {
    l1: [['Este', .28], ['crachá', .5]], l2: [['está', .95], ['sem', 1.22]], nome: 1.5, out: 2.0,
    push: 1.98, l3: [['Pode', 2.22], ['ser', 2.5]], o: 2.94, seu: 3.05, type: [2.25, 3.0], lift: 3.24, open: 3.42,
  },
  jobs: {
    l1: 3.78, l2: 4.36, under: 4.62, spin: [4.45, 5.08], out: 5.04, l3: [['Tem', 5.12], ['vaga', 5.32]],
    pager: 5.0, leap: 5.52, land: 5.96, word: [5.94, 6.74, 7.66], whip: [6.42, 6.86], flip: [7.32, 7.84], fuse: 8.0, open: 8.4,
  },
  cities: {
    l1: [['Estamos', 8.8], ['em', 9.3]], snap: 9.0, six: 9.6, cid: 9.8, header: [10.06, 10.5], map: 10.1,
    reg: [10.42, 11.52], pins: [10.8, 11.05, 11.62, 11.8, 11.3, 10.55], table: [11.86, 12.3],
    rows: [12.12, 13.14, 14.16, 15.04, 15.7, 16.52], nod: [12.5, 13.5, 14.5, 15.44], ripple: 16.92, split: 17.0,
  },
  site: {
    l1: [['As', 17.25], ['vagas', 17.42], ['estão', 17.78]], l2: [['sempre', 18.12], ['no', 18.62], ['nosso', 18.86], ['site', 19.05]], out1: 19.68,
    rise: 17.12, land: 17.55, type: [17.9, 18.5], go: 18.52, page: [18.86, 19.24], scroll1: [19.45, 19.98], entre: 19.83, escolha: [['escolha', 20.37], ['a sua', 20.62]], out2: 21.14,
    lift: 20.38, drop: 20.98, scroll2: [21.0, 21.48], cadastre: [['cadastre', 21.27], ['seu', 21.66]], curriculo: 21.79, dot: 21.44, tap: 21.95, open: 22.1,
  },
  outro: {
    caps: 22.24, snap: 22.9, kicker: 22.88, word: 23.2, dot: 23.5, drop: 24.0, l1: [['O próximo', 24.22], ['nome', 24.88]], flip: [24.34, 24.74], wake: 24.7, type: [24.78, 25.3],
    l2: [['no', 25.28], ['crachá', 25.44]], roll: [25.62, 26.12], l3: [['pode', 25.72], ['ser', 25.98]], o: 26.16, seu: 26.28, under: 26.52,
    pill: [26.72, 27.06], url: 26.96, cta: [['Acesse', 27.45], ['e cadastre', 27.58], ['seu currículo', 27.76]], chips: [27.96, 28.1, 28.24], last: 28.5,
  },
};
