// galeria.js: 5 vídeos verticais em perspectiva, câmera anda, foco segue, luz passa no do meio, e ele vira de frente.
// Uso: const g = criaGaleria(nova, quadros); g.desenha(ctx, t). nova(w,h) cria canvas; quadros[i](x,w,h,t) pinta o vídeo i.
// Navegador: carregue antes camera3d.js e luzsombra.js e apague as 2 linhas de require.
const { MIX, LIM, SAI, CAM, chaves, projeta, cantos, homografia, desenhaQuad, desfoca, raioFoco } = require('./camera3d.js');
const { FOLGA, sombraQuad, cartao, varredura } = require('../../apple-luz-e-sombra/references/luzsombra.js');

function criaGaleria(nova, quadros, { w = 500, h = 889, r = 44, vao = 64, forca = .6 } = {}) {
  const n = quadros.length, meio = (n - 1) / 2, F = 2400;
  return { desenha(ctx, t) {
    // 0 a 2,6 s: anda de lado, inclinada. 2,6 a 3,7 s: gira de frente e chega perto do cartão do meio.
    const cam = chaves([
      { t: 0,   v: { x: -430, y: 0, z: 0, dist: 3000, f: F, yaw: -26, pitch: 7, roll: -3 } },
      { t: 2.6, v: { x: -60,  y: 0, z: 0, dist: 2700, f: F, yaw: -21, pitch: 5, roll: -2 }, e: k => k },
      { t: 3.7, v: { x: 0,    y: 0, z: 0, dist: 1750, f: F, yaw: 0,   pitch: 0, roll: 0 }, e: CAM },
    ], t);
    const lista = quadros.map((q, i) => {
      const ent = SAI((t - .08 * i) / .9), c = { x: (i - meio) * (w + vao), y: MIX(420, 0, ent), z: 0, w, h };
      return { i, q, c, ent, z: projeta([c.x, c.y, c.z], cam)[2] };
    }).sort((a, b) => b.z - a.z);                  // longe primeiro
    const zFoco = lista.find(o => o.i === Math.round(meio)).z;
    for (const o of lista) {
      if (o.ent <= 0) continue;
      const alfa = LIM(o.ent * 2.5), esc = cam.f / o.z, b = raioFoco(o.z, zFoco, 60) / esc;
      let tex = cartao(nova, w, h, r, (x, W, H) => o.q(x, W, H, t));
      if (o.i === Math.round(meio)) tex = varredura(nova, tex, w, h, r, (t - 3.5) / .9);
      const q = cantos(o.c, cam, FOLGA);
      sombraQuad(ctx, homografia(cantos(o.c, cam)), w, h, r, { e: .8, esc, foco: b * esc, forca: alfa * forca });
      desenhaQuad(ctx, desfoca(tex, b, nova), q, alfa, nova);
    }
  } };
}
if (typeof module !== 'undefined') module.exports = { criaGaleria };
