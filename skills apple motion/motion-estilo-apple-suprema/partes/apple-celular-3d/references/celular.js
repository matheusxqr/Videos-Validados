// celular.js: celular genérico em perspectiva, com espessura, em Canvas 2D puro. Sem modelo 3D, sem marca. Função pura da pose.
// pose = {x, y, z, rx, ry, rz}: centro em px do quadro, z pra longe, ângulos em graus. L = largura em px quando z = 0.
(function (raiz) {
  const LIM = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), MIX = (a, b, k) => a + (b - a) * k, RAD = Math.PI / 180;
  const PROP = 2.05, FOCO = 2600;

  function gira([x, y, z], p) { // Z, depois X, depois Y
    let c = Math.cos((p.rz || 0) * RAD), s = Math.sin((p.rz || 0) * RAD); [x, y] = [x * c - y * s, x * s + y * c];
    c = Math.cos((p.rx || 0) * RAD); s = Math.sin((p.rx || 0) * RAD); [y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos((p.ry || 0) * RAD); s = Math.sin((p.ry || 0) * RAD); return [x * c + z * s, y, -x * s + z * c];
  }
  function proj(v, p) { const [x, y, z] = gira(v, p), k = FOCO / Math.max(50, FOCO + z + (p.z || 0)); return [p.x + x * k, p.y + y * k]; }
  // contorno de retângulo arredondado no plano z
  function contorno(w, h, r, z, n = 22) {
    const o = [];
    for (const [cx, cy, a0] of [[w / 2 - r, -h / 2 + r, -90], [w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90], [-w / 2 + r, -h / 2 + r, 180]])
      for (let i = 0; i <= n; i++) { const a = (a0 + 90 * i / n) * RAD; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a), z]); }
    return o;
  }
  function casco(ps) { // envoltória convexa: a silhueta exata do corpo com espessura
    ps = ps.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const meia = l => { const s = []; for (const p of l) { while (s.length > 1 && cr(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } s.pop(); return s; };
    return meia(ps).concat(meia(ps.slice().reverse()));
  }
  const linha = (ctx, ps) => { ctx.beginPath(); ps.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };

  function triangulo(ctx, img, s, d) { // textura afim, com 0,7 px de sobra pra não abrir costura
    const [[u0, v0], [u1, v1], [u2, v2]] = s, [[x0, y0], [x1, y1], [x2, y2]] = d, D = (u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0);
    const a = ((x1 - x0) * (v2 - v0) - (x2 - x0) * (v1 - v0)) / D, c = ((x2 - x0) * (u1 - u0) - (x1 - x0) * (u2 - u0)) / D;
    const b = ((y1 - y0) * (v2 - v0) - (y2 - y0) * (v1 - v0)) / D, e = ((y2 - y0) * (u1 - u0) - (y1 - y0) * (u2 - u0)) / D;
    const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, inc = ([x, y]) => { const l = Math.hypot(x - cx, y - cy) || 1; return [x + (x - cx) / l * 1.2, y + (y - cy) / l * 1.2]; };
    ctx.save(); linha(ctx, d.map(inc)); ctx.clip(); ctx.transform(a, b, c, e, x0 - a * u0 - c * v0, y0 - b * u0 - e * v0); ctx.drawImage(img, 0, 0); ctx.restore();
  }

  /* tela = canvas já desenhado (use 2x a largura L pra ficar nítido no zoom), proporção 1 : (PROP*L-2*m)/(L-2*m) */
  function celular(ctx, tela, L, p, o = {}) {
    const { corpo = ['#1B0F06', '#6B4A30', '#24140A'], sombra = 0.22, corSombra = '43,24,10', ilha = true, luz = 0.10 } = o;
    const H = L * PROP, R = L * 0.165, E = L * 0.10, m = L * 0.032, P = v => proj(v, p);
    const frente = contorno(L, H, R, -E / 2).map(P), tras = contorno(L, H, R, E / 2).map(P), sil = casco(frente.concat(tras));
    if (sombra > 0) { ctx.save(); ctx.shadowColor = `rgba(${corSombra},${sombra})`; ctx.shadowBlur = L * 0.18; ctx.shadowOffsetY = L * 0.09; ctx.fillStyle = corpo[0]; linha(ctx, sil); ctx.fill(); ctx.restore(); }
    const e = P([-L / 2, 0, 0]), d = P([L / 2, 0, 0]), g = ctx.createLinearGradient(e[0], e[1], d[0] + 0.01, d[1]);
    g.addColorStop(0, corpo[1]); g.addColorStop(0.12, corpo[0]); g.addColorStop(0.5, corpo[2]); g.addColorStop(0.9, corpo[0]); g.addColorStop(1, corpo[1]);
    ctx.fillStyle = g; linha(ctx, sil); ctx.fill();                                     // lateral
    if (gira([0, 0, -1], p)[2] >= 0) return;                                            // de costas: só a silhueta
    ctx.fillStyle = '#080503'; linha(ctx, frente); ctx.fill();
    ctx.strokeStyle = 'rgba(255,236,214,.42)'; ctx.lineWidth = Math.max(1, L * 0.004); linha(ctx, frente); ctx.stroke(); // fio de metal
    const w = L - 2 * m, h = H - 2 * m, z = -E / 2, borda = contorno(w, h, R - m, z).map(P);
    ctx.save(); linha(ctx, borda); ctx.clip();
    const giro = Math.max(Math.abs(p.rx || 0), Math.abs(p.ry || 0)), nx = giro < 0.5 ? 1 : 8, ny = giro < 0.5 ? 1 : 14, G = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) G.push(P([-w / 2 + w * i / nx, -h / 2 + h * j / ny, z]));
    const U = tela.width / nx, V = tela.height / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const k = j * (nx + 1) + i, a = [i * U, j * V], b = [a[0] + U, a[1]], c = [a[0] + U, a[1] + V], f = [a[0], a[1] + V];
      triangulo(ctx, tela, [a, b, c], [G[k], G[k + 1], G[k + nx + 2]]); triangulo(ctx, tela, [a, c, f], [G[k], G[k + nx + 2], G[k + nx + 1]]);
    }
    if (luz > 0) { // reflexo largo e fraco que anda com o giro
      const s = LIM(0.5 + (p.ry || 0) / 60, -0.4, 1.4), q0 = P([-w / 2, -h / 2, z]), q1 = P([w / 2, h / 2, z]), l = ctx.createLinearGradient(q0[0], q0[1], q1[0], q1[1]);
      const pos = [s - 0.28, s, s + 0.28].map(v => LIM(v)); l.addColorStop(pos[0], 'rgba(255,255,255,0)'); l.addColorStop(pos[1], `rgba(255,255,255,${luz * LIM(giro / 12)})`); l.addColorStop(pos[2], 'rgba(255,255,255,0)');
      ctx.fillStyle = l; linha(ctx, borda); ctx.fill();
    }
    ctx.restore();
    if (ilha) { const iw = L * 0.29, ih = L * 0.085; ctx.fillStyle = '#080503'; linha(ctx, contorno(iw, ih, ih / 2, z).map(([a, b, c]) => P([a, b - h / 2 + L * 0.075, c]))); ctx.fill(); }
  }

  // cubic-bezier do CSS por bisseção
  const bez = (x1, y1, x2, y2) => { const c = (a, b, s) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
    return x => { x = LIM(x); let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; c(x1, x2, m) < x ? a = m : b = m; } return c(y1, y2, (a + b) / 2); }; };
  const CHEGA = bez(0.16, 1, 0.3, 1), CAMERA = bez(0.65, 0, 0.15, 1);
  /* poses: [{t, p:{x,y,z,rx,ry,rz}, e?}]; e = curva que CHEGA nessa pose. deriva mantém o celular vivo parado (graus por s em ry). */
  function tomada(ks, t, deriva = 0.8) {
    let a = ks[0], b = ks[0], k = 0;
    for (let i = 1; i < ks.length && t > ks[i - 1].t; i++) { a = ks[i - 1]; b = ks[i]; k = (b.e || CAMERA)((t - a.t) / (b.t - a.t)); }
    const o = {}; for (const n of ['x', 'y', 'z', 'rx', 'ry', 'rz']) o[n] = MIX(a.p[n] || 0, b.p[n] || 0, k);
    o.ry += deriva * (t - ks[0].t); return o;
  }
  const C = { celular, tomada, proj, CHEGA, CAMERA, PROP };
  if (typeof module !== 'undefined') module.exports = C; else raiz.Celular = C;
})(typeof window !== 'undefined' ? window : globalThis);
