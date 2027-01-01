// transicoes.js: 17 trocas de cena em Canvas 2D puro. Tudo é função do tempo. Palco 1080x1920.
// Uso: TR.quadro(ctx, 'empurraoY', t - inicio, cenaA, cenaB, opcoes)
// cena = (c, vis) => { desenha a cena inteira, fundo incluído }. vis (0 a 1) = quanto do CONTEÚDO já aparece; o fundo é sempre cheio.
const W = 1080, H = 1920;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
const inv = (a, b, x) => clamp((x - a) / (b - a)), suave = k => k * k * (3 - 2 * k);
const bz = (x1, y1, x2, y2) => { const B = (a, b, u) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3; return x => { if (x <= 0) return 0; if (x >= 1) return 1; let l = 0, h = 1; for (let i = 0; i < 22; i++) { const m = (l + h) / 2; B(x1, x2, m) < x ? l = m : h = m; } return B(y1, y2, (l + h) / 2); }; };
const C = {
  viagem: bz(.65, 0, .1, 1),    // sai e chega macio, chegada longa: empurrão, câmera
  padrao: bz(.2, 0, 0, 1),      // Material "standard": arranca rápido, freia longo
  entra: bz(.05, .7, .1, 1),    // Material "emphasized decelerate"
  sai: bz(.3, 0, .8, .15),      // Material "emphasized accelerate"
};
// mola do SwiftUI (duration, bounce). bounce 0 = sem passar do ponto. Normalizada pra fechar em 1 no fim da janela.
const mola = (t, d = .5, b = 0) => { if (t <= 0) return 0; const w = 2 * Math.PI / d, z = 1 - b; if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t); const v = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(v * t) + z * w / v * Math.sin(v * t)); };
const molaFim = (t, D, d) => t >= D ? 1 : mola(t, d) / mola(D, d);

// ---------- camadas ----------
const criar = (w, h) => { if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const guarda = {}; // uma camada por nome, reaproveitada
const camada = (id, w = W, h = H) => { const g = guarda[id] || (guarda[id] = (c => ({ c, x: c.getContext('2d') }))(criar(w, h))); g.x.setTransform(1, 0, 0, 1, 0, 0); g.x.globalAlpha = 1; g.x.filter = 'none'; g.x.globalCompositeOperation = 'source-over'; g.x.clearRect(0, 0, w, h); return g; };
const foto = (id, cena, vis = 1) => { const g = camada(id); g.x.save(); cena(g.x, vis); g.x.restore(); return g.c; };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); };
const pinta = (c, img, o = {}) => { c.save(); c.globalAlpha *= clamp(o.a ?? 1); c.translate(W / 2 + (o.x || 0), H / 2 + (o.y || 0)); c.scale(o.s ?? 1, o.s ?? 1); c.drawImage(img, -W / 2, -H / 2, W, H); c.restore(); };
const veu = (c, a) => { if (a > .002) { c.fillStyle = `rgba(0,0,0,${a})`; c.fillRect(0, 0, W, H); } };
// desfoque gaussiano barato: roda a 1/4 do tamanho quando é grande. A imagem tem que ser opaca até a borda.
const desfoca = (id, img, px) => { if (px < .4) return img; const k = px > 6 ? 4 : 1, g = camada(id + k, W / k, H / k), m = px * 2 / k; g.x.filter = `blur(${px / k}px)`; g.x.drawImage(img, -m, -m, W / k + 2 * m, H / k + 2 * m); g.x.filter = 'none'; return g.c; };
const ret = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k), r: lerp(a.r || 0, b.r || 0, k) });
const TELA = { x: 0, y: 0, w: W, h: H, r: 0 };
// põe a imagem dentro da janela R: presa no topo, escala pela largura
const naJanela = (c, img, R, a = 1, f = TELA) => { const s = R.w / f.w; c.save(); c.globalAlpha *= clamp(a); c.drawImage(img, f.x, f.y, f.w, f.h, R.x, R.y, R.w, f.h * s); c.restore(); };

// ---------- cardápio ---------- cada item: dur (s), prep (1 vez por quadro) e desenho (1 vez por subquadro)
const T = {
  // 1. As duas cenas são uma folha só que sobe (dir 1) ou desce (dir -1)
  empurraoY: { dur: .6, vel: 1, desenha(c, t, D, a, b, o) { const y = C.viagem(t / D) * H * (o.dir ?? 1), s = Math.sign(o.dir ?? 1); pinta(c, a, { y: -y }); pinta(c, b, { y: s * H - y }); } },
  // 2. B cobre A vindo do lado; A recua só 30% e escurece
  cobreX: { dur: .55, vel: 1, desenha(c, t, D, a, b, o) { const k = C.viagem(t / D), s = o.dir ?? 1, x = s * W * (1 - k); pinta(c, a, { x: -s * W * .3 * k }); veu(c, .22 * k); c.save(); c.shadowColor = `rgba(0,0,0,${.28 * (1 - k)})`; c.shadowBlur = 60; c.fillRect(x, 0, W, H); c.restore(); pinta(c, b, { x }); } },
  // 3. Um cartão da cena A cresce até virar a cena B. o.de = {x,y,w,h,r}
  cartaoAbre: { dur: .7, desenha(c, t, D, a, b, o) { const k = molaFim(t, D, .5), R = ret(o.de, TELA, k); R.r = lerp(o.de.r || 0, 0, inv(.75, 1, k)); pinta(c, a); veu(c, .3 * k); const sb = Math.sin(Math.PI * k); if (sb > .02) { c.save(); c.shadowColor = `rgba(0,0,0,${.3 * sb})`; c.shadowBlur = 70; c.shadowOffsetY = 26; rr(c, R.x, R.y, R.w, R.h, R.r); c.fill(); c.restore(); } c.save(); rr(c, R.x, R.y, R.w, R.h, R.r); c.clip(); naJanela(c, b, R); naJanela(c, a, R, 1 - inv(0, .25, k), o.de); c.restore(); } },
  // 4. A câmera atravessa uma letra: a letra é uma janela pra cena B.
  // o = {texto, fonte, x, y (base, textAlign center), p:[px,py] ponto no meio de uma haste, traco: largura da haste, fundo: cor de A, resto(c, a)}
  zoomLetra: { dur: .9, vivo: 1, visB: k => suave(inv(.62, 1, k)), desenha(c, t, D, a, b, o) { const k = t / D, z = C.viagem(k), S = Math.pow(1.25 * W / o.traco, z), m = suave(inv(0, .6, k)), px = lerp(o.p[0], W / 2, m), py = lerp(o.p[1], H / 2, m); c.drawImage(b, 0, 0); if (k > .985) return; const g = camada('letra'), x = g.x; x.fillStyle = o.fundo; x.fillRect(0, 0, W, H); x.setTransform(S, 0, 0, S, px - o.p[0] * S, py - o.p[1] * S); if (o.resto) o.resto(x, 1 - inv(0, .3, k)); x.globalCompositeOperation = 'destination-out'; x.font = o.fonte; x.textAlign = 'center'; x.fillStyle = '#000'; x.fillText(o.texto, o.x, o.y); c.drawImage(g.c, 0, 0); } },
  // 5. O botão é apertado e a cor dele toma a tela. o = {de, cor}. O fundo de B tem que ser o.cor
  botaoAbre: { dur: .75, visB: k => suave(inv(.5, .95, k)), desenha(c, t, D, a, b, o) { const ap = .1, e = o.de; pinta(c, a); if (t < ap) { const s = 1 - .05 * suave(t / ap); botao(c, a, e, s, 1, o.cor); return; } const k = molaFim(t - ap, D - ap, .5), R = ret(e, TELA, k); R.r = lerp(e.r, 0, inv(.7, 1, k)); c.save(); rr(c, R.x, R.y, R.w, R.h, R.r); c.clip(); c.fillStyle = o.cor; c.fillRect(0, 0, W, H); if (k > .3) c.drawImage(b, 0, 0); c.restore(); if (k < .2) botao(c, a, e, lerp(.95, 1.1, k / .2), 1 - k / .2, o.cor, 1); } },
  // 6. A acelera, corta no pico da velocidade, B freia. o = {eixo:'y'|'x'|'z', dir, fundo}
  corteMov: { dur: .5, vel: 1, desenha(c, t, D, a, b, o) { const cc = D * .4, e = o.eixo || 'y', s = o.dir ?? 1, L = e === 'x' ? W : H; c.fillStyle = o.fundo || '#fff'; c.fillRect(0, 0, W, H); const antes = t < cc, u = antes ? t / cc : (t - cc) / (D - cc), q = antes ? u ** 3 : (1 - u) ** 3 * (1 - u); if (e === 'z') pinta(c, antes ? a : b, { s: antes ? 1 + .5 * q : 1 - .28 * q }); else pinta(c, antes ? a : b, { [e]: antes ? -s * L * .35 * q : s * L * .35 * q }); } },
  // 7. Uma peça fica e viaja de o.de pra o.para; o resto troca. o.peca(c, R, k). Cenas A e B desenhadas SEM a peça
  compartilhado: { dur: .7, desenha(c, t, D, a, b, o) { const k = t / D, ka = suave(inv(0, .35, k)), kb = C.entra(inv(.3, 1, k)); pinta(c, a, { s: 1 - .03 * ka }); if (k > .15) pinta(c, b, { a: suave(inv(.15, .55, k)), s: 1.03 - .03 * kb }); const kx = molaFim(t, D, .55), ky = molaFim(t, D, .45), R = ret(o.de, o.para, kx); R.y = lerp(o.de.y, o.para.y, ky); o.peca(c, R, kx); } },
  // 8. A câmera recua, as cenas viram cartões lado a lado, anda e pousa. o = {eixo, dir, mesa}
  cameraCartoes: { dur: 1.0, vel: 1, desenha(c, t, D, a, b, o) { const k = t / D, z = suave(inv(0, .4, k)) * (1 - suave(inv(.6, 1, k))), p = C.viagem(inv(.12, .88, k)), s = 1 - .24 * z, e = o.eixo || 'x', d = o.dir ?? 1, L = (e === 'x' ? W : H) + 90; c.fillStyle = o.mesa || '#e9e3db'; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.scale(s, s); [[a, 0], [b, 1]].forEach(([im, i]) => { const q = d * L * (i - p), x = e === 'x' ? q : 0, y = e === 'x' ? 0 : q; c.save(); c.translate(x - W / 2, y - H / 2); if (z > .002) { c.save(); c.shadowColor = `rgba(43,24,10,${.22 * z})`; c.shadowBlur = 70; c.shadowOffsetY = 24; rr(c, 0, 0, W, H, 64 * z); c.fill(); c.restore(); rr(c, 0, 0, W, H, 64 * z); c.clip(); } c.drawImage(im, 0, 0); c.restore(); }); c.restore(); } },
  // 9. Claro vira escuro: uma borda reta sobe e o texto troca de cor quando ela passa. A e B têm o MESMO layout
  inverte: { dur: .65, vel: 1, desenha(c, t, D, a, b, o) { const k = C.viagem(t / D), d = o.dir ?? 1; c.drawImage(a, 0, 0); c.save(); c.beginPath(); d > 0 ? c.rect(0, H * (1 - k), W, H) : c.rect(0, 0, W, H * k); c.clip(); c.drawImage(b, 0, 0); c.restore(); } },
  // 10. A desfoca e some, B nasce desfocada e foca. Sem piscar: A fica opaca embaixo
  dissolve: { dur: .6, nub: 1, visB: k => suave(inv(.42, .85, k)), desenha(c, t, D, a, b, o) { const k = t / D, m = o.px ?? 28, ka = inv(0, .6, k), kb = inv(.25, 1, k); pinta(c, desfoca('da', a, m * ka * ka), { s: 1 + .04 * ka * ka }); if (kb > 0) pinta(c, desfoca('db', b, m * (1 - C.entra(kb))), { a: suave(inv(.2, .5, k)), s: 1.05 - .05 * C.entra(kb) }); } },
  // 11. B sobe como folha por cima; A recua, arredonda e escurece
  folha: { dur: .65, vel: 1, desenha(c, t, D, a, b, o) { const k = molaFim(t, D, .5); c.fillStyle = o.mesa || '#120a04'; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.scale(1 - .08 * k, 1 - .08 * k); c.translate(-W / 2, -H / 2); rr(c, 0, 0, W, H, 60 * inv(0, .3, k)); c.clip(); c.drawImage(a, 0, 0); veu(c, .3 * k); c.restore(); c.save(); rr(c, 0, H * (1 - k), W, H + 80, 60 * (1 - inv(.8, 1, k))); c.clip(); pinta(c, b, { y: H * (1 - k) }); c.restore(); } },
  // 12. A cena A inteira encolhe e vira um cartão dentro de B. o.para = {x,y,w,h,r}
  recuo: { dur: .8, desenha(c, t, D, a, b, o) { const k = molaFim(t, D, .6), R = ret(TELA, o.para, k); R.r = lerp(0, o.para.r, inv(0, .3, k)); pinta(c, b, { s: 1.12 - .12 * k }); c.save(); if (k < .98) { c.shadowColor = `rgba(43,24,10,${.25 * (1 - k)})`; c.shadowBlur = 80; } rr(c, R.x, R.y, R.w, R.h, R.r); c.fill(); c.restore(); c.save(); rr(c, R.x, R.y, R.w, R.h, R.r); c.clip(); naJanela(c, b, R, 1, o.para); naJanela(c, a, R, 1 - inv(.6, .9, k)); c.restore(); } },
  // 13. Um nível pra dentro: A passa por nós (cresce e some), B chega do fundo
  eixoZ: { dur: .5, desenha(c, t, D, a, b, o) { const k = t / D, e = C.padrao(k), f = o.fundo; if (f) { c.fillStyle = f; c.fillRect(0, 0, W, H); } pinta(c, a, { s: 1 + .1 * e, a: f ? 1 - inv(0, .3, k) : 1 }); pinta(c, b, { s: .9 + .1 * e, a: f ? inv(.3, .75, k) : inv(.15, .6, k) }); } },
  // 14. A palavra não sai do lugar, cresce até o.zoom (1.15) com o pico no corte, e tudo em volta troca em 1 quadro. o.palavra(c, lado) com lado 0 em A e 1 em B
  palavraFica: { dur: .5, desenha(c, t, D, a, b, o) { const cc = D * .3, d = t < cc ? 0 : 1; c.drawImage(d ? b : a, 0, 0); c.save(); c.translate(o.cx ?? W / 2, o.cy ?? H / 2); const s = zoomPalavra(t / D, o.zoom); c.scale(s, s); c.translate(-(o.cx ?? W / 2), -(o.cy ?? H / 2)); o.palavra(c, d); c.restore(); }, visB: k => C.entra(inv(.3, 1, k)) },
  // 17. Uma forma vira outra sem morph: a velha estica 15% rumo à nova, corta no pico, a nova chega de 15% menos.
  // o = {de, para, pecaA(c, R), pecaB(c, R), estica}. Cenas A e B SEM a peça e com o mesmo fundo
  formaCorte: { dur: .5, desenha(c, t, D, a, b, o) { const cc = D * .4, e = o.estica ?? .15, antes = t < cc, u = antes ? t / cc : (t - cc) / (D - cc), k = antes ? e * u ** 3 : 1 - e * (1 - u) ** 3; c.drawImage(antes ? a : b, 0, 0); (antes ? o.pecaA : o.pecaB)(c, ret(o.de, o.para, k)); }, visB: k => C.entra(inv(.4, 1, k)) },
  // 15. As peças de A sobem em escada e as de B vêm atrás. o = {fundo, itensA:[fn(c)], itensB:[fn(c)], passo}
  escada: { dur: .85, vel: 1, vivo: 1, desenha(c, t, D, a, b, o) { const e = o.passo ?? .04, d = .42, dA = .34; c.fillStyle = o.fundo; c.fillRect(0, 0, W, H); const poe = (f, y, al) => { c.save(); c.globalAlpha = al; c.translate(0, y); f(c); c.restore(); }; o.itensA.forEach((f, i) => { const k = inv(i * e, i * e + dA, t); if (k < 1) poe(f, -H * .62 * C.sai(k), 1 - inv(.7, 1, k)); }); o.itensB.forEach((f, i) => { const n = Math.max(1, o.itensB.length - 1), i0 = .3 + i * Math.min(e, (D - d - .3) / n), k = inv(i0, i0 + d, t); if (k > 0) poe(f, H * .55 * (1 - C.entra(k)), inv(0, .15, k)); }); } },
  // 16. Um clipe mora no meio da frase, empurra as palavras pra fora e vira a tela. A = só o fundo.
  // o = {de: retângulo do clipe, antes(c), depois(c): palavras de cada lado, eixo: 'x' (mesma linha) ou 'y' (linha de cima e de baixo)}
  clipeAbre: { dur: .7, desenha(c, t, D, a, b, o) { c.drawImage(a, 0, 0); const k = molaFim(t, D, .5), R = ret(o.de, TELA, k), e = o.eixo || 'y', al = 1 - inv(.02, .18, t), d = o.de; R.r = lerp(o.de.r, 0, inv(.75, 1, k)); if (al > 0) [[o.antes, -1], [o.depois, 1]].forEach(([f, s]) => { if (!f) return; c.save(); c.globalAlpha *= al; e === 'x' ? c.translate(s < 0 ? R.x - d.x : R.x + R.w - d.x - d.w, 0) : c.translate(0, s < 0 ? R.y - d.y : R.y + R.h - d.y - d.h); f(c); c.restore(); }); noClipe(c, b, R); } },
};
// cena B dentro do clipe, centralizada e cobrindo tudo
function noClipe(c, b, R) { const s = Math.max(R.w / W, R.h / H); c.save(); rr(c, R.x, R.y, R.w, R.h, R.r); c.clip(); c.drawImage(b, R.x + (R.w - W * s) / 2, R.y + (R.h - H * s) / 2, W * s, H * s); c.restore(); }
// 0 a 1 com velocidade contínua e pico em k = .3 (o instante do corte)
const zoomPalavra = (k, z = 1.15) => 1 + (z - 1) * (k < .3 ? .3 * (k / .3) ** 3 : 1 - .7 * ((1 - k) / .7) ** 3);
// botão isolado (recorte de A) com escala; sobre = desenha por cima da cor que cresce
function botao(c, a, e, s, al, cor, sobre) { const cx = e.x + e.w / 2, cy = e.y + e.h / 2; c.save(); c.globalAlpha *= clamp(al); c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy); rr(c, e.x, e.y, e.w, e.h, e.r); c.clip(); c.drawImage(a, e.x, e.y, e.w, e.h, e.x, e.y, e.w, e.h); c.restore(); }

// ---------- quadro final com desfoque de movimento ----------
// obt = tempo de obturador. 1/120 = 180 graus a 60 fps; 1/60 = cara de 30 fps, mais macio.
function quadro(ctx, nome, t, A, B, o = {}) {
  const it = T[nome]; if (!it) throw new Error('transição desconhecida: ' + nome); const D = o.dur ?? it.dur;
  if (t <= 0) { ctx.save(); A(ctx, 1); ctx.restore(); if (nome === 'compartilhado') o.peca(ctx, { ...o.de }, 0); if (nome === 'palavraFica') o.palavra(ctx, 0); if (nome === 'formaCorte') o.pecaA(ctx, { ...o.de }); if (nome === 'clipeAbre') { o.antes?.(ctx); o.depois?.(ctx); noClipe(ctx, foto('B', B, 1), o.de); } return; }
  if (t >= D) { ctx.save(); B(ctx, 1); ctx.restore(); if (nome === 'compartilhado') o.peca(ctx, { ...o.para }, 1); if (nome === 'formaCorte') o.pecaB(ctx, { ...o.para }); if (nome === 'palavraFica') { const z = o.zoom ?? 1.15, x = o.cx ?? W / 2, y = o.cy ?? H / 2; ctx.save(); ctx.translate(x, y); ctx.scale(z, z); ctx.translate(-x, -y); o.palavra(ctx, 1); ctx.restore(); } return; }
  const visB = it.visB ? it.visB(t / D) : 1, a = foto('A', A), b = foto('B', B, visB);
  const obt = o.obt ?? 1 / 120, N = it.nub ? 1 : (o.sub ?? (it.vel ? 16 : 8)), m = camada('sub');
  for (let i = 0; i < N; i++) { // média exata: o quadro i entra com peso 1/(i+1)
    const ts = clamp(t + (N > 1 ? (i + .5) / N - .5 : 0) * obt, 1e-5, D - 1e-5), corte = nome === 'corteMov' || nome === 'formaCorte' ? D * .4 : nome === 'palavraFica' ? D * .3 : 0;
    const tt = corte && (ts < corte) !== (t < corte) ? (t < corte ? corte - 1e-5 : corte) : ts; // nunca mistura os dois lados de um corte
    m.x.save(); m.x.globalAlpha = 1; it.desenha(m.x, tt, D, a, b, o); m.x.restore(); ctx.save(); ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(m.c, 0, 0); ctx.restore();
  }
}
const TR = { quadro, lista: Object.keys(T), dur: n => T[n].dur, T, C, mola, bz };
if (typeof module !== 'undefined') module.exports = TR; if (typeof window !== 'undefined') window.TR = TR;
