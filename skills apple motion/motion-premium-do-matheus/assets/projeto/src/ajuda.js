// Ajudas de cena: encolher tela cheia, sair de lado, pop com mola, letras soltas, selo e numero
const KENC = [[0, 0], [.033, .011], [.067, .05], [.1, .136], [.133, .3], [.167, .566], [.2, .76], [.233, .87], [.267, .93], [.32, .98], [.38, 1]]; // encolher de tela cheia a selo, medido
const encolheK = (t, t0) => trilha(KENC, t - t0);
const saiLado = (fn, t, t0, d, dx, dy, b = 13) => { const k = inv(t0, t0 + d, t); if (k >= 1) return; const e = E.inQuad(k); k <= 0 ? fn() : camada(() => G(fn, { x: dx * e, y: dy * e }), { b: b * e, a: 1 - E.inCubic(k) }); };
const pop = (t, t0, f = 3.2, z = .5) => Math.max(0, mola(t - t0, f, z));
function letrasSoltas(txt, x0, x1, base, fn, o = {}) { const m = medir('**' + txt + '**', x0, x1, o); X.save(); X.fontKerning = 'none'; for (const l of m.L) { const f = fn(l.i, l); X.save(); X.translate(l.x + l.w / 2 + (f.x || 0), base + (f.y || 0)); X.scale(f.sx ?? 1, f.sy ?? 1); X.globalAlpha *= f.a ?? 1; X.font = fonte(m.px, 800); X.fillStyle = o.cor ? o.cor(m.px) : lg(0, -m.px * .78, 0, m.px * .12, '#2979fa', '#1147d7'); X.fillText(l.c, -l.w / 2, 0); X.restore(); } X.restore(); }
const selo = (n, x, y, r, s, rot = 0) => G(() => { bola(x, y, r, { cor: lg(x - r, y + r, x + r, y - r, '#0a3acf', [.5, '#125ef7'], [1, '#4299fd']), brilho: 0 }); num(n, x, y, r); }, { cx: x, cy: y, s, r: rot });
const num = (n, x, y, r, cor = '#fff', peso = 700, k = .92) => { X.save(); X.font = fonte(r * k, peso); X.fillStyle = cor; X.textAlign = 'center'; X.fillText(n, x, y + r * k * .355); X.restore(); };
