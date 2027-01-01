// Demo de 6 s com 3 cenas. Troque pelo teu roteiro. Cada cena e funcao pura de t (segundos do video inteiro).
// Espaco de desenho 720x1280. Tempos no topo de cada cena, pra casar com a voz e com os cues de som.
const Q = [.62, 1.0, 1.32]; // quiques da bola: usar os mesmos tempos em cues.json
function gancho(t) {
  const vida = 1 + .02 * t / 2, sai = inv(1.86, 2.12, t);          // nada fica parado: a cena cresce 1% por segundo
  camada(() => G(() => {
    T(t, TX.gancho[0], 190, 530, 520, { de: 0 });
    T(t, TX.gancho[1], 96, 624, 618, { de: .3, esc: .02 });
    const k = P(t, 1.3, 1.72, E.traca); pincel([[100, 652, 2], [260, 646, 9], [430, 652, 10], [624, 644, 2]], 0, k, lg(100, 0, 624, 0, '#5ab0fe', '#145ced'));
  }, { s: vida, y: -26 * E.inQuad(sai) }), { b: 14 * sai, a: 1 - E.inQuad(sai) });
  if (t > .2 && t < 1.95) {                                          // bola: queda por gravidade, amassa em 1 quadro, volta com mola
    const chao = 850, xs = [[.2, 90], [Q[0], 200], [Q[1], 360], [Q[2], 500], [1.95, 800]], x = trilha(xs.map(([a, b]) => [a, b, E.lin]), t);
    let y = chao, sx = 1, sy = 1; const pts = [.2 - .02, ...Q, 1.95];
    for (let i = 0; i < pts.length - 1; i++) if (t >= pts[i] && t < pts[i + 1]) { const u = inv(pts[i], pts[i + 1], t), alt = i ? [0, 190, 120, 260][i] : 0; y = i ? chao - alt * 4 * u * (1 - u) : lerp(430, chao, u * u); const v = Math.abs(i ? 1 - 2 * u : u); sy = 1 + .16 * v * v; sx = 1 / sy; }
    for (const q of Q) { const d = t - q; if (d >= 0 && d < .4) { const e = Math.exp(-13 * d) * Math.cos(14 * d); sy *= 1 - .42 * e; sx *= 1 + .36 * e; } }
    camada(() => bola(x, y + 36 * (1 - sy), 38, { sx, sy }), { a: inv(.2, .28, t) });
    for (const q of Q) { const d = t - q; if (d > 0 && d < .55) anel(trilha(xs.map(([a, b]) => [a, b, E.lin]), q), 890, 30 + 130 * E.outCubic(d / .55), `rgba(54,113,246,${.45 * (1 - d / .55)})`, 2, .16); }
  }
}
function dado(t) {
  fundo('azul'); const d = t - 2.1, r = 210 + 60 * E.outCubic(inv(0, 2, d)); // aneis crescem sem parar
  anel(360, 520, r, 'rgba(255,255,255,.16)', 2); anel(360, 520, r * 1.42, 'rgba(255,255,255,.1)', 2);
  const s = pop(t, 2.32, 2.5, .5), wob = Math.sin(t * 2.3) * 2.2, tq = t - 3.45, salto = tq > 0 ? Math.exp(-5.5 * tq) * Math.sin(13 * tq) : 0; // 3.45: segundo evento, a cena nao morre depois do texto
  if (s > 0) G(() => { cartao(cantos(360, 520, 250, 250, { r: wob, px: .03 * Math.sin(t * 3), py: .025 * Math.cos(t * 2.6) }), 64, { ang: t * 130 }); num(TX.num, 360, 520, 150, '#135df5', 740); }, { cx: 360, cy: 520, s: s * (1 + .16 * salto) });
  for (const i of [0, 1]) { const k = inv(3.45 + i * .1, 4.1 + i * .1, t); if (k > 0 && k < 1) anel(360, 520, 150 + 230 * E.outCubic(k), `rgba(255,255,255,${.55 * (1 - k)})`, 3); }
  T(t, TX.dado[0], 200, 520, 800, { de: 2.62, tema: 'azul', cor: '#cde1ff' }); T(t, TX.dado[1], 120, 600, 890, { de: 2.86, tema: 'azul' });
  const lado = [[118, 330, 34, 2.5], [610, 380, 26, 2.6], [596, 660, 40, 2.72]]; for (const [x, y, q, a] of lado) { const p = pop(t, a, 2.4, .5); bola(x + (x - 360) * .16 * salto, y + 9 * Math.sin(t * 1.7 + x) + (y - 520) * .16 * salto, q * p); }
}
function cta(t) {
  fundo('noite'); const v = 1 + .012 * (t - 4);
  G(() => {
    T(t, TX.cta[0], 230, 490, 470, { de: 4.14, tema: 'noite' }); T(t, TX.cta[1], 110, 610, 590, { de: 4.34, tema: 'noite', esc: .03 });
    const s = pop(t, 4.75, 2.6, .55), cl = 5.2, ap = t < cl ? inv(cl - .05, cl, t) : 1 - inv(cl, cl + .06, t); // clique: 3 quadros desce, 3 sobe
    if (s > 0) G(() => { pilula(190, 690, 340, 96); X.fillStyle = '#fff'; X.font = fonte(36, 650); X.textAlign = 'center'; X.fillText(TX.perfil, 360, 751); }, { cx: 360, cy: 738, s: s * (1 - .09 * ap) });
    for (const i of [0, 1]) { const u = inv(cl + i * .09, cl + .6 + i * .09, t); if (u > 0 && u < 1) anel(470, 752, 20 + 120 * E.outCubic(u), `rgba(145,198,255,${.6 * (1 - u)})`, 2.4); }
    if (t > 4.8) mao(trilha([[4.8, 640], [5.12, 470]], t), trilha([[4.8, 1010], [5.12, 752]], t), .8, ap);
  }, { s: v });
}
