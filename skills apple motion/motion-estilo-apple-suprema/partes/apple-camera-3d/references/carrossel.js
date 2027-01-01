// carrossel.js: N cartões verticais num cilindro. ang(t) em graus é o único controle.
// Navegador: carregue antes camera3d.js e luzsombra.js e apague as 2 linhas de require.
const { LIM, CAM, projeta, cantos, homografia, desenhaQuad, desfoca, raioFoco } = require('./camera3d.js');
const { FOLGA, sombraQuad, cartao } = require('../../apple-luz-e-sombra/references/luzsombra.js');

// para em cada cartão: um passo a cada `ritmo` s, viagem de `dur` s; -ang(t) traz o cartão seguinte pra frente
const angPassos = (t, n, ritmo = 1.4, dur = .9) => { let a = 0; for (let i = 0; i < n; i++) a += 360 / n * CAM(LIM((t - .6 - i * ritmo) / dur)); return -a; };

function carrossel(ctx, nova, quadros, t, { w = 520, h = 924, r = 46, raio = 640, ang = angPassos(t, quadros.length), forca = .6 } = {}) {
  const n = quadros.length, cam = { x: 0, y: 0, z: 0, dist: 2400, f: 2400, yaw: 0, pitch: 4, roll: 0 };
  quadros.map((q, i) => {
    const g = i * 360 / n + ang, a = g * Math.PI / 180;
    const c = { x: Math.sin(a) * raio, y: 0, z: raio * (1 - Math.cos(a)), w, h, ry: -g };
    return { q, c, frente: Math.cos(a), z: projeta([c.x, c.y, c.z], cam)[2] };
  }).filter(o => o.frente > .3).sort((a, b) => b.z - a.z).forEach(o => {  // só a metade da frente, longe primeiro
    const alfa = LIM((o.frente - .3) / .18), esc = cam.f / o.z, b = raioFoco(o.z, 2400, 30, 8) / esc;
    sombraQuad(ctx, homografia(cantos(o.c, cam)), w, h, r, { e: .7, esc, foco: b * esc, forca: alfa * forca });
    desenhaQuad(ctx, desfoca(cartao(nova, w, h, r, (x, W, H) => o.q(x, W, H, t)), b, nova), cantos(o.c, cam, FOLGA), alfa, nova);
  });
}
if (typeof module !== 'undefined') module.exports = { carrossel, angPassos };
