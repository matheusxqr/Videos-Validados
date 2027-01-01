// b0 a b6: a busca. Digita colado na camera, clica, e o campo se abre e vira o celular.
import { W, H, rr, look, softShadow, layout, onPlane } from '../lib/gfx.js';
import { clamp, lerp, prog, smooth, spring, kick, drift, sineInOut, cubicOut, cubicIn, inOut, bump, backOut } from '../lib/ease.js';
import { b } from '../timeline.js';
import { sprite, spin } from '../lib/sprites.js';
import { yellow, soft, SH, GL } from '../props/world.js';
import { drawField, paintPhone, phoneTex, drawPhone, drawCursor, FIELD, CARDS, PROD, PW, PH, QUERY } from '../props/ui.js';
import { ring, twinkle } from '../props/fx.js';
const FY = 880, FW = 940, FH = 164, CLICK = b(4), OPEN = b(4.14), S1 = .86, SC = FW / FIELD.w;
const LAND = [5, 5.25, 5.5, 5.72].map(b), DUR = .4;
// argila: posicao, tamanho, profundidade (k), giro de base
const CLAY = [[232, 470, 640, .72, -.3], [262, 1378, 620, .86, .32], [858, 440, 640, .8, -.28], [846, 1420, 600, .94, .25]];
const KEYS = [.0, .06, .16, .25, .34, .54, .6, .66, .73, .84, 1.07, 1.12, 1.17, 1.22, 1.27, 1.32, 1.38].map(x => x); // uma letra por tecla
const typed = t => { let n = 1; for (const k of KEYS) if (t >= k) n++; return Math.min(QUERY.length, n); };
const open = t => { const p = clamp((t - OPEN) / .5); return p <= 0 ? 0 : 1 - (1 - p ** 1.35) ** 3.4; };
const cam = t => { const [x, y, z] = smooth(t, [[-.4, [-262, -84, 2.02]], [0, [-236, -84, 1.86]], [b(1), [-128, -82, 1.52]], [b(2), [16, -60, 1.24]], [b(3), [0, -28, 1]], [b(3.95), [6, -20, 1.045]], [b(4.6), [0, 0, 1]], [b(7), [0, 0, 1.03]]]); return { x: x + 5 * drift(t, 5, .4), y: y + 6 * drift(t, 8, .35), z: z - bump(t, CLICK, .22) * .018, r: .006 * drift(t, 2, .2) }; };
/** Pose do celular (centro) depois de aberto. */
export function pose(t) {
  const hit = LAND.reduce((a, l, i) => a + kick(t - l, 1, 2.6, 8) * (i % 2 ? 1 : -1), 0), hy = LAND.reduce((a, l) => a + kick(t - l, 1, 2.8, 8), 0), k = clamp((t - b(4.8)) / .3);
  return { x: W / 2, y: 966 + 11 * hy, s: S1, ry: (.02 * hit + .035 * drift(t, 4, .3)) * k, rx: (.012 * hy + .02 * drift(t, 9, .24)) * k, rz: .006 * drift(t, 6, .2) * k };
}
export const cardAt = (t, i) => { const q = pose(t), c = CARDS[i]; return [q.x + (c.px - 430) * q.s, q.y + (c.py - 900) * q.s, q.s]; };
export const THUMB = 322, TW = [318, 326, 330, 276], YAW = [-.32, -.4, -.4, -.38];
export const thumbYaw = (i, t) => YAW[i] + .16 * drift(t, i * 3 + 1, .32);
const fieldPos = t => { const e = open(t); return { e, s: lerp(SC, S1, e), cx: W / 2, cy: lerp(FY, pose(t).y + (199 - 900) * S1, e) }; };
function clayPos(t, i) {
  const [x, y, w, k, yaw] = CLAY[i], beat = [b(0), b(1), b(2), CLICK].reduce((a, q) => a + bump(t, q + i * .03, .34) * .05, 0), out = kick(t - CLICK - .02, 46, 1.6, 5), a = Math.atan2(y - FY, x - W / 2);
  return { x: x + 13 * drift(t, i * 2 + 1, .3) + Math.cos(a) * out, y: y + 17 * drift(t, i * 2 + 7, .26) + Math.sin(a) * out, w: w * (1 + beat), k, yaw: yaw + .26 * drift(t, i + 3, .22), rot: .07 * drift(t, i + 11, .2) };
}
function product(g, t, i) {
  const q = clayPos(t, i), col = clamp((t - CLICK - .05 - i * .035) / .16), a = LAND[i] - DUR, p = clamp((t - a) / DUR); if (t >= LAND[i]) return;
  const e = p ** 2 * (1.7 - .7 * p), [cx, cy, s] = cardAt(LAND[i], i), x = lerp(q.x, cx, e), y = lerp(q.y, cy, e) - Math.sin(Math.PI * p) * 150, w = lerp(q.w, TW[i] * s, e) * (1 + .1 * Math.sin(Math.PI * p)), ty = thumbYaw(i, LAND[i]);
  const yaw = p > 0 ? lerp(clamp(q.yaw, -.6, .6), ty + Math.PI * 2 * (i % 2 ? -1 : 1), p ** 1.5) : clamp(q.yaw, -.6, .6), rot = q.rot * (1 - p);
  const st = .16 * Math.sin(Math.PI * p) * p, o = { w, rot, sx: 1 - st * .5, sy: 1 + st };
  soft(g, x + 46 * (1 - e * .8), y + w * .43, w * .42, w * .13, SH, .3 * (1 - e * .6));
  if (col < 1) sprite(g, 'c_' + PROD[i], (yaw + .6) / 1.2, x, y, o); if (col > 0) spin(g, 's_' + PROD[i], yaw, x, y, { ...o, a: col });
}
export function phoneProps(t) {
  return {
    n: 99, field: false, cards: CARDS.map((_, i) => { const k = backOut(prog(t, b(4.42) + i * .045, .3), 1.4), q = kick(t - LAND[i], 1, 3, 9); return { k, a: clamp(k * 3), sx: 1 + .07 * q, sy: 1 - .09 * q, dy: 12 * q }; }),
    thumb: (g, i) => { if (t < LAND[i]) return; const q = kick(t - LAND[i], 1, 3.2, 9); spin(g, 's_' + PROD[i], thumbYaw(i, t), 0, -49 + 8 * q, { w: TW[i], sx: 1 + .14 * q, sy: 1 - .17 * q }); },
  };
}
export function draw(g, t) {
  const c = cam(t); yellow(g, t, { dx: -c.x * .25, dy: -c.y * .2 });
  const L = (k, f) => { g.save(); look(g, c, k); f(); g.restore(); };
  for (const i of [0, 2, 1, 3]) if (t < OPEN) L(lerp(CLAY[i][3], 1, clamp((t - CLICK) / (OPEN - CLICK))), () => product(g, t, i));
  L(1, () => {
    const f = fieldPos(t), press = bump(t, CLICK - .035, .2), e = f.e, fh = lerp(FH / SC, FIELD.h, e), ps = pose(t), after = t > b(4.14) + .5;
    const bounce = 1 - .022 * press + (t < b(4) ? .012 * [b(1), b(2)].reduce((a, q) => a + bump(t, q, .25), 0) : 0);
    if (after) { const s = phoneProps(t); s.field = true; drawPhone(g, ps, s, { shadow: .32 }); }
    else {
      const s = f.s, ox = -430 * s * e - 433 * s * (1 - e), oy = -199 * s, eh = clamp(e * 1.0) ** 1.15, R = [lerp(FIELD.x, 0, e), lerp(199 - fh / 2, 0, e), lerp(FIELD.w, PW, e), lerp(fh, PH, eh), lerp(fh / 2, 136, e)];
      softShadow(g, { color: '#8a6a00', alpha: .34, blur: lerp(26, 34, e), dx: 22, dy: lerp(38, 54, e) }, q => { q.save(); q.translate(f.cx, f.cy); q.scale(s, s); q.translate(ox / s, oy / s); rr(q, ...R); q.fill(); q.restore(); });
      g.save(); g.translate(f.cx, f.cy); g.scale(bounce, bounce);
      g.translate(ox, oy); g.scale(s, s);
      if (e > .002) { g.save(); rr(g, ...R); g.clip(); g.drawImage(phoneTex(phoneProps(t)), 0, 0); g.strokeStyle = '#1c1d42'; g.lineWidth = 56 * clamp(e * 2.2); rr(g, ...R); g.stroke(); g.strokeStyle = '#5a5fb8'; g.lineWidth = 9; g.globalAlpha = clamp(e * 3) * .6; g.stroke(); g.restore(); }
      const caret = t < CLICK ? (t < 1.5 ? 1 : ((t - 1.5) % .53 < .27 ? 1 : 0)) : 0; drawField(g, { x: 146, y: 199 - fh / 2, w: FIELD.w, h: fh, n: typed(t), caret, press }); g.restore();
    }
    const lx = W / 2 + FW / 2 - FH / 2, ly = FY; if (t < CLICK + .7) { ring(g, t, CLICK, lx, ly, { r0: 60, r1: 190, d: .22, color: '#3483FA', lw: 34 }); }
  });
  for (const i of [0, 1, 2, 3]) if (t >= OPEN) L(1, () => product(g, t, i));
  L(1, () => { // seta do mouse
    if (t < b(2.7) || t > b(5.1)) return; const lx = W / 2 + FW / 2 - FH / 2 + 4, ly = FY + 8, [x, y, r] = smooth(t, [[b(2.7), [1190, 1900, .5]], [b(3.2), [1010, 1290, .22]], [b(3.75), [lx + 8, ly + 26, -.03]], [CLICK - .02, [lx, ly, 0]], [CLICK + .16, [lx + 6, ly + 10, 0]], [b(5.05), [1240, 1720, .5]]]);
    drawCursor(g, x, y, 1.02 * (1 - .15 * bump(t, CLICK - .05, .22)), r);
  });
}
