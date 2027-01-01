// Cenas de exemplo (cores da luneta) e folha de quadros das 17 transições. Abre demo.html por um servidor local.
const PERG = '#F6F0E9', NOITE = '#2B180A', LATAO = '#C98A42', COBRE = '#A95821', F = (px, w = 700) => `${w} ${px}px PJS`;
const txt = (c, s, x, y, px, cor, w = 700, al = 'center') => { c.font = F(px, w); c.letterSpacing = -.04 * px + 'px'; c.textAlign = al; c.fillStyle = cor; c.fillText(s, x, y); c.letterSpacing = '0px'; };
const caixa = (c, R, cor, sombra = 1) => { c.save(); if (sombra) { c.shadowColor = 'rgba(43,24,10,.16)'; c.shadowBlur = 60; c.shadowOffsetY = 20; } c.fillStyle = cor; c.beginPath(); c.roundRect(R.x, R.y, R.w, R.h, R.r); c.fill(); c.restore(); };
const CARTAO = { x: 190, y: 860, w: 700, h: 440, r: 56 }, BOTAO = { x: 290, y: 1420, w: 500, h: 150, r: 75 }, ALVO = { x: 90, y: 300, w: 900, h: 566, r: 56 }, MINI = { x: 270, y: 420, w: 540, h: 960, r: 64 };
const fundo = (c, cor) => { c.fillStyle = cor; c.fillRect(0, 0, W0, H0); }, W0 = 1080, H0 = 1920;
// peça que viaja: um cartão de vídeo com linha do tempo
const peca = (c, R) => { caixa(c, R, '#fff'); const s = R.w / 700; c.save(); c.translate(R.x, R.y); c.scale(s, s); c.fillStyle = '#EADFD2'; c.beginPath(); c.roundRect(40, 40, 620, 270, 32); c.fill(); c.fillStyle = NOITE; c.beginPath(); c.moveTo(325, 135); c.lineTo(325, 215); c.lineTo(392, 175); c.fill(); c.fillStyle = '#EADFD2'; c.beginPath(); c.roundRect(40, 355, 620, 20, 10); c.fill(); c.fillStyle = LATAO; c.beginPath(); c.roundRect(40, 355, 260, 20, 10); c.fill(); c.restore(); };
const titA = (c, cor = NOITE) => { txt(c, 'Teu vídeo', 540, 470, 150, cor); txt(c, 'parado aí?', 540, 630, 150, cor); };
const bot = c => { caixa(c, BOTAO, COBRE, 0); txt(c, 'Editar agora', 540, 1512, 54, PERG, 600); };
const A = c => { fundo(c, PERG); titA(c); peca(c, CARTAO); bot(c); };
const Asem = c => { fundo(c, PERG); titA(c); bot(c); };
const B = (cor, tx) => (c, v = 1) => { fundo(c, cor); c.globalAlpha = v; const y = 40 * (1 - v); txt(c, 'Pronto', 540, 900 + y, 190, tx); txt(c, 'em 24 horas.', 540, 1060 + y, 120, tx, 500); c.globalAlpha = 1; };
const Bn = B(NOITE, PERG), Bc = B(COBRE, PERG), Bp = B(PERG, NOITE);
const Aesc = c => { fundo(c, NOITE); titA(c, PERG); peca(c, CARTAO); bot(c); };
const Bsem = c => { fundo(c, '#EFE4D6'); txt(c, 'A gente edita.', 540, 1130, 130, NOITE); txt(c, 'Tu só grava.', 540, 1290, 130, COBRE); };
const Brec = c => { fundo(c, '#EFE4D6'); txt(c, 'No teu feed.', 540, 1620, 130, NOITE); caixa(c, MINI, PERG); c.save(); c.beginPath(); c.roundRect(MINI.x, MINI.y, MINI.w, MINI.h, MINI.r); c.clip(); c.translate(MINI.x, MINI.y); c.scale(.5, .5); A(c); c.restore(); };
const pal = (c, d) => txt(c, 'luneta', 540, 1000, 230, d ? PERG : NOITE), Ap = c => { fundo(c, PERG); txt(c, 'uma agência chamada', 540, 740, 72, NOITE, 500); }, Bpal = (c, v = 1) => { fundo(c, COBRE); c.globalAlpha = v; txt(c, 'edita por ti', 540, 1150 + 40 * (1 - v), 84, PERG, 500); c.globalAlpha = 1; };
const Al = c => { fundo(c, PERG); txt(c, 'luneta', 540, 1040, 270, NOITE, 800); };
const linhas = ['Corte', 'Legenda', 'Cor', 'Som'], itB = linhas.map((s, i) => c => { const R = { x: 120, y: 420 + i * 270, w: 840, h: 220, r: 48 }; caixa(c, R, '#fff'); txt(c, s, 190, R.y + 135, 78, NOITE, 600, 'left'); });
const CASOS = {
  empurraoY: [A, Bn, {}], cobreX: [A, Bn, {}], cartaoAbre: [A, Bn, { de: CARTAO }], zoomLetra: [Al, Bn, null], botaoAbre: [A, Bc, { de: BOTAO, cor: COBRE }], corteMov: [A, Bp, { fundo: PERG }],
  compartilhado: [Asem, Bsem, { de: CARTAO, para: ALVO, peca }], cameraCartoes: [A, Bn, {}], inverte: [A, Aesc, {}], dissolve: [A, Bn, {}], folha: [A, Bp, {}], recuo: [A, Brec, { para: MINI }],
  eixoZ: [A, Bp, { fundo: PERG }], palavraFica: [Ap, Bpal, { palavra: pal, cy: 940 }], escada: [c => { fundo(c, PERG); titA(c); peca(c, CARTAO); bot(c); }, c => { fundo(c, PERG); itB.forEach(f => f(c)); }, { fundo: PERG, itensA: [titA, c => peca(c, CARTAO), bot], itensB: itB }],
  formaCorte: [c => { fundo(c, PERG); titA(c); }, c => { fundo(c, PERG); titA(c); }, { de: { x: 190, y: 1050, w: 700, h: 170, r: 85 }, para: { x: 240, y: 800, w: 600, h: 780, r: 85 },
    pecaA: (c, R) => { caixa(c, R, COBRE); txt(c, 'Enviar vídeo', R.x + R.w / 2, R.y + R.h / 2 + 24, 70, PERG, 600); }, pecaB: (c, R) => { caixa(c, R, '#fff'); txt(c, 'Recebido', R.x + R.w / 2, R.y + R.h / 2 + 24, 90, NOITE, 700); } }],
  clipeAbre: [c => fundo(c, PERG), Bc, { de: { x: 290, y: 800, w: 500, h: 300, r: 48 }, antes: c => txt(c, 'Edita o teu', 540, 700, 150, NOITE), depois: c => txt(c, 'vídeo.', 540, 1270, 150, NOITE) }],
};
async function pronto() { await new FontFace('PJS', 'url(pjs.woff2)', { weight: '200 800' }).load().then(f => document.fonts.add(f)); // acha a haste do "l" pra atravessar
  const c = document.createElement('canvas').getContext('2d'); c.font = F(270, 800); c.letterSpacing = 0; const w = c.measureText('luneta').width, l = c.measureText('l').width; CASOS.zoomLetra[0] = q => { fundo(q, PERG); q.font = F(270, 800); q.textAlign = 'center'; q.fillStyle = NOITE; q.fillText('luneta', 540, 1040); }; CASOS.zoomLetra[2] = { texto: 'luneta', fonte: F(270, 800), x: 540, y: 1040, p: [540 - w / 2 + l / 2, 940], traco: 40, fundo: PERG }; }
function quadroDemo(ctx, nome, k) { const [a, b, o] = CASOS[nome]; TR.quadro(ctx, nome, k * TR.dur(nome), a, b, o); }
// folha: uma linha por transição, n quadros do começo ao fim
function folha(nomes, n = 9) { const s = document.getElementById('s') || document.body.appendChild(Object.assign(document.createElement('canvas'), { id: 's' })); s.width = 1266; s.height = 714; s.style.cssText = 'position:fixed;left:0;top:0'; const x = s.getContext('2d'), f = document.createElement('canvas'); f.width = 1080; f.height = 1920; const g = f.getContext('2d'), lh = 714 / nomes.length, h = lh - 20, w = h * 9 / 16, erros = []; x.fillStyle = '#777'; x.fillRect(0, 0, 1266, 714); x.imageSmoothingQuality = 'high';
  nomes.forEach((q, j) => { const t0 = performance.now(); for (let i = 0; i < n; i++) { const k = i / (n - 1); try { g.reset(); quadroDemo(g, q, k); x.drawImage(f, i * 1266 / n + 2, j * lh + 2, w, h); } catch (e) { erros.push(q + ': ' + e.message); } x.fillStyle = '#fff'; x.font = '13px sans-serif'; x.fillText((i ? '' : q + ' ') + Math.round(k * TR.dur(q) * 1000) + ' ms', i * 1266 / n + 2, j * lh + h + 16); } erros.push(q + ' ' + Math.round((performance.now() - t0) / n) + ' ms/quadro'); }); return erros; }
