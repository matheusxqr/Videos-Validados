import { SCENES, DURATION } from './timeline.js';
import { canvas, W, H } from './lib/gfx.js';
import { clamp } from './lib/ease.js';
import * as intro from './scenes/intro.js';
import * as jobs from './scenes/jobs.js';
import * as cities from './scenes/cities.js';
import * as site from './scenes/site.js';
import * as outro from './scenes/outro.js';
import { OPEN } from './scenes/openings.js';
const DRAW = { intro, jobs, cities, site, outro };
const g = document.getElementById('c').getContext('2d', { alpha: false, willReadFrequently: true }), back = canvas(W, H, true);

window.renderFrame = t => {
  t = clamp(t, 0, DURATION);
  const on = SCENES.filter(s => t >= s.a && t < s.b), [cur, next] = on.length ? on : [SCENES.at(-1)];
  g.save(); DRAW[cur.id].draw(g, t); g.restore();
  if (next) { back.g.save(); DRAW[next.id].draw(back.g, t); back.g.restore(); g.save(); OPEN[next.id](g, back, t, (t - next.a) / (cur.b - next.a)); g.restore(); }
};
const FONTS = ['italic 900', 'italic 800', '700', '600', '500'].map(w => `${w} 60px Rubik`).concat('800 60px Baloo');
Promise.all(FONTS.map(f => document.fonts.load(f, 'Aáçãıg?'))).then(() => {
  for (const t of [1, 3.6, 4.75, 6.6, 7.6, 8.5, 12, 17.2, 19, 20.6, 22.3, 24.2, 28]) window.renderFrame(t);   // warm every sprite cache
  window.renderFrame(+(new URLSearchParams(location.search).get('t') ?? 0)); window.READY = true;
}).catch(e => { window.ERR = String(e.stack || e); });
