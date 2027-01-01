// THE brand. Every brand string, colour and the symbol / wordmark drawing live here; nothing else needs to change.
export const COLORS = {
  main: '#0B6A4F', mainLight: '#138263', mainDark: '#053C2D',         // deep green scenes
  accent: '#FF6B4A', accentLight: '#FF8463', accentDark: '#EE4E2C',   // coral scene, buttons
  accentText: '#E2401C',                                              // coral dark enough for text on cream/white
  cream: '#FFF4E4', creamLight: '#FFFBF3', creamDark: '#F3E2C9',      // light scene
  pop: '#D6F24B', popDark: '#B5D32A',                                 // lime emphasis
  ink: '#06291F', white: '#FFFFFF', grey: '#6E8079', line: '#D9E2DC', page: '#F4F7F3',
  shadowOnMain: '#01170F', shadowOnCream: '#6B5A3C', shadowOnAccent: '#8E1F08',
};
export const COPY = {
  name: 'Lumibem', kicker: 'Farmácia',
  intro: ['Este crachá', 'está sem nome.'], intro2: ['Pode ser', 'o seu.'],
  field: 'NOME', typed: 'Seu nome aqui',
  work: ['Trabalhe', 'conosco'],
  jobs: [['Atendente', 'de farmácia', 'bag'], ['Atendente', 'de televendas', 'headset'], ['Auxiliar', 'administrativo', 'folder']],
  jobWords: ['farmácia', 'televendas', 'administrativo'],
  regions: ['Vale do Rio Pardo', 'Vale do Taquari'],
  cities: [['Venâncio Aires', 'RS'], ['Santa Cruz do Sul', 'RS'], ['Lajeado', 'RS'], ['Estrela', 'RS'], ['Rio Pardo', 'RS'], ['Vera Cruz', 'RS']],
  siteTitle: ['As vagas estão', 'sempre no nosso site'],
  url: 'lumibem.com.br/vagas', cta: 'Acesse e cadastre seu currículo',
  site: {
    place: 'Local', all: 'Todos', ask: 'Qual vaga você procura?', hint: 'Nome da vaga ou cargo', search: 'Buscar vagas',
    list: 'Vagas na Lumibem', open: 'Ver vaga', mode: 'Presencial',
    cards: [['Atendente de farmácia', 'Santa Cruz do Sul - RS'], ['Auxiliar administrativo', 'Lajeado - RS'], ['Atendente de televendas', 'Venâncio Aires - RS'], ['Atendente de farmácia', 'Estrela - RS'], ['Auxiliar administrativo', 'Venâncio Aires - RS']],
    talent: ['Cadastre seu currículo', 'no banco de talentos'], button: 'Cadastre seu currículo',
  },
};
/** Logo colour sets by background. */
export const LOGO = {
  onMain: { a: COLORS.accent, b: COLORS.pop, word: COLORS.creamLight, kicker: COLORS.pop, dot: COLORS.pop },
  onLight: { a: COLORS.accent, b: COLORS.main, word: COLORS.main, kicker: COLORS.accentText, dot: COLORS.accent },
};

/** Four soft-pointed light spark, radius r (path only). */
export function sparkPath(g, x, y, r, waist = .2) {
  const k = r * waist, tip = r * .1;
  for (let i = 0; i < 4; i++) {
    const c = [1, 0, -1, 0][i], s = [0, 1, 0, -1][i], nc = [0, -1, 0, 1][i], ns = [1, 0, -1, 0][i];
    const p = (a, b) => [x + c * a + nc * b, y + s * a + ns * b];
    const A = p(r * .93, -tip), T = p(r * 1.03, 0), B = p(r * .93, tip), Q = p(k, k), E = p(tip, r * .93);
    i ? g.lineTo(...A) : g.moveTo(...A);
    g.quadraticCurveTo(...T, ...B); g.quadraticCurveTo(...Q, ...E);
  }
  g.closePath();
}
/** Symbol: capsule tilted 45°, two colours, spark cut out of the seam. size = overall box. */
export function drawSymbol(g, x, y, size, { a, b }, { cut = true, gap = .05 } = {}) {
  const R = size * .232, L = size * .268, q = R * gap * 2;             // half length of straight part
  g.save(); g.translate(x, y);
  if (cut) { g.beginPath(); g.rect(-size, -size, 2 * size, 2 * size); sparkPath(g, 0, 0, R * .92, .2); g.clip('evenodd'); }
  g.rotate(Math.PI / 4);
  g.beginPath(); g.moveTo(-R, -q / 2); g.lineTo(-R, -L); g.arc(0, -L, R, Math.PI, 0); g.lineTo(R, -q / 2); g.closePath(); g.fillStyle = a; g.fill();
  g.beginPath(); g.moveTo(R, q / 2); g.lineTo(R, L); g.arc(0, L, R, 0, Math.PI); g.lineTo(-R, q / 2); g.closePath(); g.fillStyle = b; g.fill();
  g.restore();
}
/** Wordmark with the spark as the dot of the i. x,y = left baseline. Returns width. */
export function drawWord(g, x, y, size, c) {
  const [pre, post] = COPY.name.split(/i(.*)/s);
  g.font = `800 ${size}px Baloo`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.letterSpacing = -size * .025 + 'px';
  const w0 = g.measureText(pre).width, wi = g.measureText('ı').width, w = g.measureText(pre + 'ı' + (post ?? '')).width;
  g.fillStyle = c.word; g.fillText(post === undefined ? COPY.name : pre + 'ı' + post, x, y);
  if (post !== undefined) { g.beginPath(); sparkPath(g, x + w0 + wi / 2 - size * .012, y - size * .625, size * .165, .26); g.fillStyle = c.dot; g.fill(); }
  g.letterSpacing = '0px'; return w;
}
const FULL = { wordW: 0 };
/** Placement of the lockup parts for total width w, relative to its centre. */
export function logoGeom(g, w) {
  if (!FULL.wordW) { g.save(); g.font = '800 100px Baloo'; g.letterSpacing = '-2.5px'; FULL.wordW = g.measureText(COPY.name).width; g.restore(); }
  const tot = 108 + FULL.wordW, k = w / tot, x = -tot / 2;
  return { k, wordW: FULL.wordW, sym: { x: (x + 48) * k, y: 2 * k, size: 104 * k }, word: { x: (x + 108) * k, y: 32 * k, size: 100 * k }, kick: { x: (tot / 2 - 4) * k, y: -47 * k, size: 31 * k } };
}
/** Full lockup centred on (cx,cy), total width w. */
export function drawLogo(g, cx, cy, w, c, { sym = true } = {}) {
  const q = logoGeom(g, w); g.save(); g.translate(cx, cy);
  if (sym) drawSymbol(g, q.sym.x, q.sym.y, q.sym.size, c);
  g.save(); g.translate(q.word.x, q.word.y); g.scale(q.k, q.k); drawWord(g, 0, 0, 100, c); g.restore();
  g.font = `italic 800 ${q.kick.size}px Rubik`; g.textAlign = 'right'; g.fillStyle = c.kicker; g.fillText(COPY.kicker, q.kick.x, q.kick.y);
  g.restore();
}
