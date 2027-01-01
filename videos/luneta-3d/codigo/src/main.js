import { SCENES, DURATION } from './timeline.js';
import { canvas, W, H } from './lib/gfx.js';
import { clamp, inOut, lerp } from './lib/ease.js';
import { portal } from './props/fx.js';
import { COLORS as C } from './brand.js';
import * as s1 from './scenes/s1.js'; import * as s2 from './scenes/s2.js'; import * as s3 from './scenes/s3.js'; import * as s4 from './scenes/s4.js';
const DRAW = { s1, s2, s3, s4 }, AT = { s2: t => s1.discAt(t), s3: t => s2.playAt(t), s4: t => s3.plusAt(t) }, COR = { s2: C.main, s3: C.cream, s4: C.sky }, RIMS = { s2: [C.pop, C.creamLight], s3: [C.accent, C.pop], s4: ['#5E370C', '#FFE9B8', C.pop, '#A8701F', C.mainDark] };
const g = document.getElementById('c').getContext('2d', { alpha: false, willReadFrequently: true }), back = canvas(W, H, true);
const lead = p => inOut(clamp(p * 1.18)), lag = p => inOut(clamp((p - .08) / .92));
window.renderFrame = t => {
  t = clamp(t, 0, DURATION); const on = SCENES.filter(s => t >= s.a && t < s.b), [cur, next] = on.length ? on : [SCENES.at(-1)];
  g.save(); DRAW[cur.id].draw(g, t); g.restore(); if (!next) return;
  back.g.save(); DRAW[next.id].draw(back.g, t); back.g.restore();
  const p = (t - next.a) / (cur.b - next.a), a = AT[next.id](t); g.save();
  portal(g, back, p, q => ({ cx: lerp(a.x, 540, lead(q)), cy: lerp(a.y, 960, lag(q)), w: lerp(a.r * 2, 2500, lead(q)), h: next.id === 's4' ? lerp(a.r * 2, 2500, lead(q)) : lerp(a.r * 2, 2700, lag(q) ** 1.15), r: 1400, rot: 0 }), { rims: RIMS[next.id], lead: next.id === 's4' ? .022 : .04, veil: { color: COR[next.id], a: 1 - inOut(clamp((p - .3) / .35)) } }); g.restore();
};
const FONTS = ['700 60px Lora', 'italic 700 60px Lora', '700 60px Geist', '600 60px Geist', '500 60px Geist'];
Promise.all(FONTS.map(f => document.fonts.load(f, 'AáçãÍóg?!'))).then(() => { for (const t of [.5, 1.9, 3.1, 4.2, 6.5, 8.6]) window.renderFrame(t); window.READY = true; }).catch(e => { window.ERR = String(e.stack || e); });
