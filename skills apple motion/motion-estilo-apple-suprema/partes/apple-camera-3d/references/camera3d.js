// camera3d.js: câmera, cartão em perspectiva e foco em Canvas 2D puro. Tudo é função de t (segundos).
// Mundo: x direita, y baixo, z pra longe. Unidade = px do quadro 1080x1920. Plano z=0 sai 1:1 quando dist = f.
const LIM = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const MIX = (a, b, k) => a + (b - a) * k;
const RAD = Math.PI / 180;

// cubic-bezier igual ao CSS, resolvida por bisseção (determinística)
function bez(x1, y1, x2, y2) {
  const c = (a, b, s) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  return x => { x = LIM(x); let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; c(x1, x2, m) < x ? a = m : b = m; } return c(y1, y2, (a + b) / 2); };
}
const SAI = bez(.16, 1, .3, 1);     // entrada de objeto
const CAM = bez(.65, 0, .15, 1);    // câmera entre dois enquadramentos

// chaves: [{t, v, e?}], v = número ou objeto de números; e = curva que CHEGA nessa chave
function chaves(ks, t) {
  if (t <= ks[0].t) return ks[0].v;
  for (let i = 1; i < ks.length; i++) if (t < ks[i].t) {
    const a = ks[i - 1], b = ks[i], k = (b.e || CAM)((t - a.t) / (b.t - a.t));
    if (typeof a.v === 'number') return MIX(a.v, b.v, k);
    const o = {}; for (const n in a.v) o[n] = MIX(a.v[n], b.v[n], k); return o;
  }
  return ks[ks.length - 1].v;
}

function gira([x, y, z], rx, ry, rz) { // graus; ordem Z, X, Y
  let c = Math.cos(rz * RAD), s = Math.sin(rz * RAD); [x, y] = [x * c - y * s, x * s + y * c];
  c = Math.cos(rx * RAD); s = Math.sin(rx * RAD); [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(ry * RAD); s = Math.sin(ry * RAD); [x, z] = [x * c + z * s, -x * s + z * c];
  return [x, y, z];
}

// cam = {x,y,z (alvo), dist, f, yaw, pitch, roll}. Devolve [xTela, yTela, profundidade]
function projeta(p, cam, W = 1080, H = 1920) {
  let v = [p[0] - cam.x, p[1] - cam.y, p[2] - cam.z];
  v = gira(v, 0, -cam.yaw, 0); v = gira(v, -cam.pitch, 0, 0); v = gira(v, 0, 0, -cam.roll);
  const z = Math.max(1, v[2] + cam.dist), k = cam.f / z;
  return [W / 2 + v[0] * k, H / 2 + v[1] * k, z];
}

// 4 cantos de um cartão: c = {x,y,z,w,h,rx,ry,rz}, folga = margem transparente da textura (px do cartão)
function cantos(c, cam, folga = 0, dx = 0, dy = 0, dz = 0) {
  const a = c.w / 2 + folga, b = c.h / 2 + folga;
  return [[-a, -b], [a, -b], [a, b], [-a, b]].map(([x, y]) => {
    const p = gira([x, y, 0], c.rx || 0, c.ry || 0, c.rz || 0);
    return projeta([p[0] + c.x + dx, p[1] + c.y + dy, p[2] + (c.z || 0) + dz], cam);
  });
}

// homografia quadrado unitário -> 4 cantos (ordem: SE, SD, ID, IE)
function homografia(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3;
  const d = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / d, h = (dx1 * sy - sx * dy1) / d;
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, e = y1 - y0 + g * y1, f = y3 - y0 + h * y3;
  return (u, v) => { const w = g * u + h * v + 1; return [(a * u + b * v + x0) / w, (e * u + f * v + y0) / w]; };
}

// Desenha img esticada nos 4 cantos com perspectiva correta. A malha cresce só o quanto precisa (erro < 0,25 px).
// A textura PRECISA ter pelo menos 4 px transparentes em volta: é isso que deixa a borda sem serrilhado.
// Passe `nova` quando a textura estiver desfocada ou semitransparente: monta fora da tela com 'copy' e some a emenda.
function desenhaQuad(ctx, img, q, alfa = 1, nova = null) {
  if (nova) {
    const X = q.map(p => p[0]), Y = q.map(p => p[1]), cw = ctx.canvas.width, ch = ctx.canvas.height;
    const x0 = Math.max(0, Math.floor(Math.min(...X)) - 2), y0 = Math.max(0, Math.floor(Math.min(...Y)) - 2);
    const x1 = Math.min(cw, Math.ceil(Math.max(...X)) + 2), y1 = Math.min(ch, Math.ceil(Math.max(...Y)) + 2);
    if (x1 <= x0 || y1 <= y0) return;               // fora do quadro
    const c = nova(x1 - x0, y1 - y0), o = c.getContext('2d'); o.globalCompositeOperation = 'copy';
    desenhaQuad(o, img, q.map(p => [p[0] - x0, p[1] - y0]));
    ctx.save(); ctx.globalAlpha *= alfa; ctx.drawImage(c, x0, y0); ctx.restore(); return;
  }
  const area = (q[1][0] - q[0][0]) * (q[3][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[3][0] - q[0][0]);
  if (area <= 0 || alfa <= 0) return;              // de costas ou de perfil: não desenha
  const P = homografia(q), W = img.width, H = img.height;
  const m = P(.5, .5), md = [0, 1].map(i => (q[0][i] + q[1][i] + q[2][i] + q[3][i]) / 4);
  const tw = Math.hypot(q[0][0] + q[2][0] - q[1][0] - q[3][0], q[0][1] + q[2][1] - q[1][1] - q[3][1]);
  const n = LIM(Math.ceil(Math.sqrt(4 * Math.hypot(m[0] - md[0], m[1] - md[1]) + tw)), 1, 28);
  ctx.save(); ctx.globalAlpha *= alfa; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = P(i / n, j / n), b = P((i + 1) / n, j / n), c = P((i + 1) / n, (j + 1) / n), d = P(i / n, (j + 1) / n);
    const ex = [(b[0] - a[0] + c[0] - d[0]) / 2, (b[1] - a[1] + c[1] - d[1]) / 2];
    const ey = [(d[0] - a[0] + c[0] - b[0]) / 2, (d[1] - a[1] + c[1] - b[1]) / 2];
    const cx = (a[0] + b[0] + c[0] + d[0]) / 4, cy = (a[1] + b[1] + c[1] + d[1]) / 4;
    ctx.save();
    if (n > 1) {                                   // recorte um pouco maior esconde a emenda (borda desfocada: passe `nova`)
      ctx.beginPath();
const lx = 1.2 / (Math.hypot(...ex) || 1), ly = 1.2 / (Math.hypot(...ey) || 1);   // 1,2 px pra fora em cada eixo da célula
      [[a, -1, -1], [b, 1, -1], [c, 1, 1], [d, -1, 1]].forEach(([p, u, v], k) => ctx[k ? 'lineTo' : 'moveTo'](p[0] + u * lx * ex[0] + v * ly * ey[0], p[1] + u * lx * ex[1] + v * ly * ey[1]));
      ctx.closePath(); ctx.clip();
    }
    const sw = W / n, sh = H / n;
    ctx.transform(ex[0] / sw, ex[1] / sw, ey[0] / sh, ey[1] / sh, cx - (ex[0] + ey[0]) / 2, cy - (ex[1] + ey[1]) / 2);
    // sobra de textura em volta da célula: tem que cobrir o recorte maior mesmo com o cartão quase de perfil
    const mx = 2 + 2 * sw / Math.max(.5, Math.hypot(...ex)), my = 2 + 2 * sh / Math.max(.5, Math.hypot(...ey));
    const x = Math.max(0, i * sw - mx), y = Math.max(0, j * sh - my), w = Math.min(W, (i + 1) * sw + mx) - x, h = Math.min(H, (j + 1) * sh + my) - y;
    ctx.drawImage(img, x, y, w, h, x - i * sw, y - j * sh, w, h);
    ctx.restore();
  }
  ctx.restore();
}

// desfoque que não depende de ctx.filter: encolhe e volta em potências de 2 (parecido com gaussiano)
function desfoca(img, raio, nova) {
  if (raio < .4) return img;
  const niveis = Math.max(1, Math.ceil(Math.log2(raio * 1.2))), red = Math.pow(raio * 1.2 + 1, 1 / niveis);
  let a = img; const tam = [[img.width, img.height]];
  for (let i = 0; i < niveis; i++) tam.push([Math.max(2, Math.round(tam[i][0] / red)), Math.max(2, Math.round(tam[i][1] / red))]);
  const passo = (w, h) => { const c = nova(w, h), x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(a, 0, 0, w, h); a = c; };
  for (let i = 1; i <= niveis; i++) passo(...tam[i]);
  for (let i = niveis - 1; i >= 0; i--) passo(...tam[i]);
  return a;
}

// raio do desfoque (px de tela): zero no foco, cresce com a distância. abertura 0 = tudo nítido
const raioFoco = (z, zFoco, abertura = 60, teto = 14) => Math.min(teto, Math.max(0, abertura * Math.abs(1 - zFoco / z) - .6));

if (typeof module !== 'undefined') module.exports = { LIM, MIX, bez, SAI, CAM, chaves, gira, projeta, cantos, homografia, desenhaQuad, desfoca, raioFoco };
