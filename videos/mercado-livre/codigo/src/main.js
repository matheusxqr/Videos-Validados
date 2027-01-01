import { SCENES, DURATION } from './timeline.js';
import { canvas, W, H } from './lib/gfx.js';
import { clamp } from './lib/ease.js';
import { FACE, WEIGHTS } from './brand.js';
import { loadSprites, ensure } from './lib/sprites.js';
const g = document.getElementById('c').getContext('2d', { alpha: false, willReadFrequently: true }), back = canvas(W, H, true), M = {};
g.imageSmoothingQuality = back.g.imageSmoothingQuality = 'medium';
// Cada cena: src/scenes/<id>.js exporta draw(g,t) e, se ha sobreposicao, open(g, proxima, t, p) que faz a transicao (g ja tem a cena anterior).
// renderFrame e assincrona: espera so as sequencias 3D do trecho; as do trecho seguinte carregam em segundo plano.
window.renderFrame = async t => {
  t = clamp(t, 0, DURATION); await ensure(t); const on = SCENES.filter(s => t >= s.a && t < s.b), [cur, next] = on.length ? on : [SCENES.at(-1)];
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.save(); M[cur.id].draw(g, t); g.restore();
  if (next) { back.g.save(); M[next.id].draw(back.g, t); back.g.restore(); g.save(); M[next.id].open(g, back, t, (t - next.a) / (cur.b - next.a)); g.restore(); }
};
(async () => {
  await Promise.all(WEIGHTS.map(w => document.fonts.load(`${w} 60px ${FACE}`, 'Aáçã?')));
  await loadSprites(); for (const s of SCENES) M[s.id] = await import(`./scenes/${s.id}.js`);
  for (const s of SCENES) await window.renderFrame((s.a + s.b) / 2);
  await window.renderFrame(+(new URLSearchParams(location.search).get('t') ?? 0)); window.READY = true;
})().catch(e => { window.ERR = String(e.stack || e); });
