// fundos.js: fundos no estilo Apple em Canvas 2D, função pura de t, sem banding em 8 bits.
// Ideia: a cor é calculada em PONTO FLUTUANTE numa malha pequena (célula de 24 px), interpolada por linha, e o grão
// (diferente em cada canal, pra cor também não fazer degrau) entra ANTES de arredondar pra 8 bits. createRadialGradient arredonda antes, por isso faz degrau.
// Uso: const F = criaFundos(1080, 1920); F.pinta(ctx, t, { de: 'pergaminho' });
// Grão parado em pergaminho e noite (medido: 1/8 do bitrate do animado); troca 10x por segundo no cobre, que tem degradê
// mais forte, e 30x durante a transição. o.fpsGrao manda em tudo isso.
//      F.pinta(ctx, t, { de: 'pergaminho', para: 'noite', k: P(t, 4, 4.9), modo: 'sobe' });
(function (raiz) {
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, suave = v => { v = clamp(v); return v * v * v * (v * (v * 6 - 15) + 10); };
  // Luzes: [x, y, raioX, raioY, cor, peso, respiroX, respiroY, período s, fase]. x, raioX e respiroX em fração da largura; y, raioY, respiroY da altura.
  const RECEITAS = {
    pergaminho: { base: '#F6F0E9', vinheta: ['#EBE1D5', .55], grao: 1.6, luzes: [
      [.50, .36, .62, .34, '#FCF9F5', 1.0, .030, .012, 11, 0],
      [.88, .92, .50, .26, '#F1E3D2', .55, .025, .015, 14, 2.1]] },
    noite: { base: '#2B180A', vinheta: ['#150B04', .85], grao: 1.6, luzes: [
      [.50, .30, .60, .30, '#40250F', 1.0, .035, .015, 12, 0],
      [.12, .95, .55, .24, '#341D0C', .60, .030, .015, 15, 1.7]] },
    cobre: { base: '#A95821', vinheta: ['#7E3E14', .60], grao: 1.6, fpsGrao: 10, luzes: [
      [.78, .12, .62, .34, '#C98A42', 1.0, .050, .025, 12, 0],
      [.15, .52, .55, .28, '#B4652A', .70, .045, .030, 15, 1.9],
      [.60, .98, .75, .30, '#6B3310', .85, .050, .020, 13, 4.0]] },
  };
  function criaFundos(W, H, cel = 24) {
    const NX = Math.ceil(W / cel) + 1, NY = Math.ceil(H / cel) + 1, N = NX * NY, TAU = Math.PI * 2;
    const A = new Float32Array(N * 3), B = new Float32Array(N * 3), linha = new Float32Array(NX * 3);
    const T = 256, ruido = new Float32Array(T * T); // TPDF: soma de 2 uniformes, desvio 1
    { let s = 20260; const r = () => { s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
      for (let i = 0; i < T * T; i++) ruido[i] = (r() + r() - 1) * 2.449; }
    let img = null;
    function campo(R, t, out) {
      const b = hex(R.base), v = hex(R.vinheta[0]), vf = R.vinheta[1], L = R.luzes.map(l => {
        const f = TAU * t / l[8] + l[9]; return { x: l[0] + l[6] * Math.sin(f), y: l[1] + l[7] * Math.cos(f * .83), rx: l[2], ry: l[3], c: hex(l[4]), p: l[5] }; });
      for (let j = 0, o = 0; j < NY; j++) for (let i = 0; i < NX; i++, o += 3) {
        const x = i * cel / W, y = j * cel / H; let r = b[0], g = b[1], a = b[2];
        for (const l of L) { const dx = (x - l.x) / l.rx, dy = (y - l.y) / l.ry, w = l.p * Math.exp(-(dx * dx + dy * dy) * 1.6); r += (l.c[0] - r) * w; g += (l.c[1] - g) * w; a += (l.c[2] - a) * w; }
        const ex = (x - .5) / .72, ey = (y - .46) / .68, w = vf * suave((Math.sqrt(ex * ex + ey * ey) - .45) / .75);
        out[o] = r + (v[0] - r) * w; out[o + 1] = g + (v[1] - g) * w; out[o + 2] = a + (v[2] - a) * w;
      }
    }
    // halos: [{x,y,w,h,r,cor,forca,alcance}] em px; luz que vaza de trás de um cartão, já dentro do campo (sem filter: blur).
    // cauda: true queda exponencial medida atrás das letras no filme da Siri (2PW5y3zAvPE): 0.69·e^(-d/95 px); alcance 240 dá 96 px
    function halo(out, h) {
      const c = hex(h.cor), al = h.alcance || 220, r = h.r || 40;
      for (let j = 0, o = 0; j < NY; j++) for (let i = 0; i < NX; i++, o += 3) {
        const qx = Math.abs(i * cel - h.x) - h.w / 2 + r, qy = Math.abs(j * cel - h.y) - h.h / 2 + r;
        const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r, k = Math.max(d, 0) / al, w = (h.forca ?? .35) * (h.cauda ? Math.exp(-k * 2.5) : Math.exp(-k * k * 2.2));
        for (let q = 0; q < 3; q++) out[o + q] += (c[q] - out[o + q]) * w;
      }
    }
    // bordas: brilho largo na moldura da tela, com 3+ cores que giram devagar
    function borda(out, b, t) {
      const cs = b.cores.map(hex), n = cs.length, al = b.alcance || 130, per = b.periodo || 8;
      for (let j = 0, o = 0; j < NY; j++) for (let i = 0; i < NX; i++, o += 3) {
        const x = i * cel, y = j * cel, dx = Math.min(x, W - x), dy = Math.min(y, H - y), m = 90, u = Math.max(m - dx, 0), v = Math.max(m - dy, 0);
        const d = Math.max(0, dx < m && dy < m ? m - Math.hypot(u, v) : Math.min(dx, dy)), w = (b.forca ?? .5) * Math.exp(-(d / al) * (d / al) * 2.2); if (w < .002) continue;
        const f = ((Math.atan2(y / H - .5, x / W - .5) / TAU + t / per) % 1 + 1) % 1 * n, a = Math.floor(f) % n, e = (a + 1) % n, z = suave(f - Math.floor(f));
        for (let q = 0; q < 3; q++) out[o + q] += (cs[a][q] + (cs[e][q] - cs[a][q]) * z - out[o + q]) * w;
      }
    }
    // k por ponto: 0 = fundo A, 1 = fundo B. A frente é larga (60% da tela), então parece a luz mudando, não um wipe.
    // calor: no meio do caminho entre claro e escuro a média em RGB fica cinza; puxa um pouco pro cobre, só ali.
    function mistura(k, modo, calor) {
      const f = .6, q = [185, 104, 46];
      for (let j = 0, o = 0; j < NY; j++) for (let i = 0; i < NX; i++, o += 3) {
        const x = i * cel / W, y = j * cel / H, d = modo === 'sobe' ? 1 - y : modo === 'desce' ? y : modo === 'diagonal' ? (x * .4 + 1 - y) / 1.4 : 0;
        const w = modo === 'tudo' || !modo ? suave(k) : suave((k * (1 + f) - d) / f);
        A[o] += (B[o] - A[o]) * w; A[o + 1] += (B[o + 1] - A[o + 1]) * w; A[o + 2] += (B[o + 2] - A[o + 2]) * w;
        const m = 4 * w * (1 - w) * calor; for (let c = 0; c < 3; c++) A[o + c] += (q[c] - A[o + c]) * m;
      }
    }
    function calcula(t, o) {
      const R = RECEITAS[o.de]; campo(R, t, A); let g = R.grao; const k = clamp(o.k || 0);
      if (o.para && k > 0) { const Q = RECEITAS[o.para]; campo(Q, t, B); mistura(k, o.modo, o.calor ?? .35); g += (Q.grao - g) * k; }
      for (const h of o.halos || []) halo(A, h); if (o.borda) borda(A, o.borda, t);
      return o.grao ?? g;
    }
    function pinta(ctx, t, o) {
      const g = calcula(t, o), k = clamp(o.k || 0), R = RECEITAS[o.para && k >= 1 ? o.para : o.de];
      const fps = o.fpsGrao ?? (o.para && k > 0 && k < 1 ? 30 : R.fpsGrao || 0); img = img || ctx.createImageData(W, H);
      const d = img.data, q = fps ? Math.floor(t * fps + 1e-6) : 0, ox = Math.imul(q + 1, 73) & 255, oy = Math.imul(q + 1, 151) & 255, p0 = 1 / cel, cr = o.croma ?? 1;
      for (let y = 0, i = 0; y < H; y++) {
        const j = y / cel | 0, fy = y * p0 - j, a = j * NX * 3, b = a + NX * 3, lr = (y + oy & 255) << 8, lb = (y + oy + 137 & 255) << 8;
        for (let c = 0; c < NX * 3; c++) linha[c] = A[a + c] + (A[b + c] - A[a + c]) * fy + .5;
        for (let cx = 0, x = 0; x < W; cx += 3) {
          let r = linha[cx], v = linha[cx + 1], z = linha[cx + 2]; const dr = (linha[cx + 3] - r) * p0, dv = (linha[cx + 4] - v) * p0, dz = (linha[cx + 5] - z) * p0, fim = Math.min(x + cel, W);
          for (; x < fim; x++, i += 4) { const n = ruido[lr | x + ox & 255] * g, m = ruido[lb | x + ox + 91 & 255] * g * cr; d[i] = r + n + m | 0; d[i + 1] = v + n | 0; d[i + 2] = z + n - m | 0; d[i + 3] = 255; r += dr; v += dv; z += dz; }
        }
      }
      ctx.putImageData(img, 0, 0);
    }
    // luminância ideal (float), só pra teste de banding
    const ideal = (t, o) => { calcula(t, o); const L = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = x / cel | 0, j = y / cel | 0, u = x / cel - i, v = y / cel - j, p = (j * NX + i) * 3, s = p + NX * 3; let l = 0;[.2126, .7152, .0722].forEach((k, c) => { l += k * ((A[p + c] * (1 - u) + A[p + 3 + c] * u) * (1 - v) + (A[s + c] * (1 - u) + A[s + 3 + c] * u) * v); }); L[y * W + x] = l; } return L; };
    return { pinta, ideal, RECEITAS };
  }
  raiz.criaFundos = criaFundos; if (typeof module !== 'undefined') module.exports = { criaFundos };
})(typeof window !== 'undefined' ? window : globalThis);
