import { SCENES, DURATION } from './timeline.js';
import { canvas, W, H } from './lib/gfx.js';
import { clamp } from './lib/ease.js';
import { FACE, LOGO, WEIGHTS } from './brand.js';
import { loadSprites } from './lib/sprites.js';
const g = document.getElementById('c').getContext('2d', { alpha: false, willReadFrequently: true }), back = canvas(W, H, true), M = {};
// Cada cena: src/scenes/<id>.js exporta draw(g,t) e, se nao for a primeira, open(g, proxima, t, p) que faz a transicao de entrada (g ja tem a cena anterior).
window.renderFrame = t => {
  t = clamp(t, 0, DURATION); const on = SCENES.filter(s => t >= s.a && t < s.b), [cur, next] = on.length ? on : [SCENES.at(-1)];
  g.save(); M[cur.id].draw(g, t); g.restore();
  if (next) { back.g.save(); M[next.id].draw(back.g, t); back.g.restore(); g.save(); M[next.id].open(g, back, t, (t - next.a) / (cur.b - next.a)); g.restore(); }
};
(async () => {
  await Promise.all([FACE, LOGO].flatMap(f => WEIGHTS.map(w => document.fonts.load(`${w} 60px ${f}`, 'Aáçã?★'))));
  await loadSprites(); for (const s of SCENES) M[s.id] = await import(`./scenes/${s.id}.js`);
  for (const s of SCENES) for (const f of [.2, .5, .8]) window.renderFrame(s.a + (s.b - s.a) * f);
  window.renderFrame(+(new URLSearchParams(location.search).get('t') ?? 0)); window.READY = true;
})().catch(e => { window.ERR = String(e.stack || e); });
