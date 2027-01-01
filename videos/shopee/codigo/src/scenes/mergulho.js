import { W, H, TAU, grad } from '../lib/gfx.js';
import { clamp, prog, lerp, cubicIn, cubicOut, expoOut, inOut, sineInOut, spring, kick, drift, track, squash, bump } from '../lib/ease.js';
import { sprite } from '../lib/sprites.js';
import { COLORS as C } from '../brand.js';
import { burst } from '../props/fx.js';
import { shade, fallShade, balls, studio, prod, drop, ALL, glow } from '../props/kit.js';
import { box, BXH } from '../props/box.js';
import { HXY, SWEEP } from './casa.js';
export const BLOW = 17, HIT = i => 12.5 + i * .25, FL2 = 1500;
const DEP = .46, ORDER = ['headphones', 'handbag', 'lipstick', 'watch', 'sneaker', 'perfume', 'lamp', 'plant'], SZ = { headphones: 330, sneaker: 340, handbag: 330, lipstick: 330, perfume: 300, watch: 340, lamp: 350, plant: 300 };
/** Caixa: posicao, volta e tremor. */
export function boxPose(t) {
  const inn = 1 - cubicOut(prog(t, 14.52, .34)), hop = prog(t, 15.68, .32), up = hop > 0 && hop < 1 ? Math.sin(Math.PI * hop) * 330 : 0, h2 = prog(t, 16.25, .25), up2 = h2 > 0 && h2 < 1 ? Math.sin(Math.PI * h2) * 60 : 0;
  let s = -.12 * Math.exp(-10 * Math.max(0, t - 15)) * (t > 15 ? Math.cos(TAU * 3.2 * (t - 15)) : 0) - (t > 15.5 ? .05 * Math.exp(-12 * (t - 15.5)) : 0);
  if (t > 15.52 && t < 15.7) s -= .13 * Math.sin(Math.PI * prog(t, 15.52, .2)); if (hop > 0 && hop < 1) s = .08 * Math.sin(Math.PI * hop);
  if (t >= 16) s = -.17 * Math.exp(-9 * (t - 16)) * Math.cos(TAU * 3.2 * (t - 16)); if (t >= 16.5) s += -.08 * Math.exp(-9 * (t - 16.5)) * Math.cos(TAU * 3 * (t - 16.5));
  const pre = inOut(prog(t, 16.62, .36)); s -= pre * .17; if (t >= BLOW) s = .26 * Math.exp(-7 * (t - BLOW)) * Math.cos(TAU * 2.6 * (t - BLOW));
  const q = squash(clamp(s, -.3, .3)), sh = t > 16.45 && t < BLOW ? prog(t, 16.45, .5) ** 2 : 0, z = 1.12 * (1 + .05 * inOut(prog(t, 16, 1)));
  return { ...q, x: 540 + inn * 0 + Math.sin(t * 61) * 13 * sh, fl: FL2 + inn * 1250 - up - up2, s: z, ry: -.38 + inOut(hop) * TAU, rx: -.36 - up * .0004, rz: Math.sin(t * 47) * .022 * sh + (hop < 1 ? Math.sin(Math.PI * hop) * -.1 : 0), up: up + up2, inn };
}
export function flaps(t) { const c = (a, d) => 1 - cubicIn(prog(t, a, d)), o = (a) => t < BLOW ? 0 : 1 * clamp(spring(t - BLOW - a, 2.6, .55), 0, 1.2); const s = c(15.12, .22), f = c(15.26, .24); return t < BLOW ? [f, f, s * .96, s * .96] : [o(0), o(.0), o(.02), o(.02)]; }
/** Desenha a caixa apoiada no piso com o conteudo dentro. */
export function theBox(g, t, inner, dy = 0, o) { const q = boxPose(t); if (q.inn < .98) { shade(g, 540, FL2 - 30 + q.inn * 1250 + dy, 560 * (1 - q.up / 900), 120 * (1 - q.up / 900), .6 * (1 - q.up / 500)); g.save(); g.translate(q.x, q.fl + dy); g.rotate(q.rz); g.scale(q.sx, q.sy); box(g, { x: 0, y: -BXH / 2 * q.s - 60, s: q.s, rx: q.rx, ry: q.ry }, flaps(t), inner, o); g.restore(); } return q; }
/** Sacola gigante. */
function bagPose(t) {
  const up = spring(t - 11.72, 1.9, .72), i = Math.floor((t - 12.5) / .25 + 1e-6), e = t - HIT(i), hit = i >= 0 && t < 14.8 ? Math.exp(-13 * (i > 7 ? t - HIT(7) : e)) : 0;
  let s = -.075 * hit, y = 0, k = 1, x = 540, fl = 1700;
  if (t > 14.3) { s += track(t, [[14.3, 0], [14.5, -.22, inOut], [14.58, .14, cubicOut], [14.8, .05], [15, .1], [15.001, -.1], [15.1, 0]]); const j = prog(t, 14.54, .46); k = lerp(1, .66, inOut(prog(t, 14.5, .4))); fl = lerp(1700, FL2 - 60, prog(t, 14.54, .46)); y = j < 1 ? -4 * 700 * (j ** .8) * (1 - j ** .8) * 1 : 0; if (t > 15.1) { const c = inOut(prog(t, 15.08, .28)); y += 6 * c; s -= .3 * c; }; }
  return { x, y: fl + y + (1 - up) * 1300, k, ...squash(s), hit, rot: (i % 2 ? 1 : -1) * .012 * hit + (t > 14.54 && t < 15 ? Math.sin(Math.PI * prog(t, 14.54, .46)) * -.12 : 0), up };
}
const RX = 372, RY = 120, CY = 520;
function flyer(i, t) { // posicao do produto i: roda, depois arco para dentro
  const hit = HIT(i), dep = hit - DEP, th = u => Math.PI / 2 + Math.PI * (u - dep), inn = backIn(prog(t, 11.74 + ((i * 3) % 8) * .03, .46)); if (inn <= 0) return null;
  const at = u => { const a = th(u); return [540 + Math.cos(a) * RX * (1 + (1 - inn) * 1.4), CY + Math.sin(a) * RY - (1 - inn) * 500, .86 + .2 * Math.sin(a)]; };
  if (t < dep) { const [x, y, k] = at(t); return { x, y: y + drift(t, i, .5) * 8, k: k * (.4 + .6 * inn), z: Math.sin(th(t)), rot: drift(t, i + 9, .4) * .06, st: 0 }; }
  const p = prog(t, dep, DEP), [x0, y0, k0] = at(dep), yt = 960; if (t > hit + .14) return null; const o = clamp((t - hit) / .14);
  const y = p < .42 ? lerp(y0, 250, 1 - (1 - p / .42) ** 2) : lerp(250, yt, ((p - .42) / .58) ** 2) + o * 420; return { x: 540 + Math.sin(Math.PI * p) * (i % 2 ? 60 : -60), y, k: k0 * (1 - .12 * p), z: 2, inside: p > .4, rot: (i % 2 ? 1 : -1) * (.5 * p), st: p > .5 ? .1 * p : 0, o };
}
const backIn = p => p <= 0 ? 0 : p >= 1 ? 1 : 1 - (1 - p) ** 3;
export function draw(g, t) {
  const cam = inOut(prog(t, 14.45, .5)); g.save(); const zz = 1 + .035 * inOut(prog(t, 12.4, 1.8)) * (1 - cam) + .05 * cubicIn(prog(t, 16.4, .6)); g.translate(540, 1000); g.scale(zz, zz); g.translate(-540, -1000);
  studio(g, 'me', { wall: '#FFEBD9', wall2: '#FFDBBF', floor: '#FFE6D2', floor2: '#FFC59B', light: '#FFFFFF', la: .85 });
  const pk = .02 * Math.exp(-7 * (t % .5)), dy = cam * -40; [[560, '#FFD3B2'], [430, '#FFC198'], [300, '#FFAF80']].forEach(([r, c], i) => { const e = spring(t - 11.66 - i * .04, 2, .7) * (1 + pk * (i + 1) + (t > 16.4 ? .05 * prog(t, 16.4, .6) : 0)); g.fillStyle = c; g.beginPath(); g.arc(540 + drift(t, i, .14) * 6, 860 + dy, r * e, 0, TAU); g.fill(); });
  balls(g, t, [[88, 1300, 52, '#F2582F', .7], [1000, 1250, 44, '#FFFDF9', .7], [150, 330, 36, '#FF8A5C', .5], [960, 300, 50, '#FFFDF9', .5]]);
  const q = bagPose(t), K = 1, layer = l => { g.save(); g.translate(q.x, q.y); g.rotate(q.rot); g.scale(q.sx * q.k, q.sy * q.k); sprite(g, 'mouth_' + l, 0, 0, -394, { w: 960 }); g.restore(); };
  const fs = t < 14.9 ? ORDER.map((k, i) => [k, flyer(i, t)]).filter(v => v[1]) : [], put = ([k, f]) => prod(g, k, f.z > 1 ? 0 : 0, f.x, f.y, { px: SZ[k] * f.k, rot: f.rot, ...squash(f.st) });
  const boxed = t > 14.52, inBox = t >= 14.93;
  if (!boxed || !inBox) { const h = clamp((1640 - q.y) / 600); if (t < 14.95) shade(g, 540, lerp(1690, FL2, cam), 600 * q.k * q.up, 110 * q.k, .6 * (1 - h) * q.up ** 3); }
  if (boxed && !inBox) theBox(g, t);
  if (!inBox) { fs.filter(v => v[1].z <= 0).sort((a, b) => a[1].z - b[1].z).forEach(put); layer('b'); fs.filter(v => v[1].inside).forEach(put); layer('f'); fs.filter(v => v[1].z > 0 && !v[1].inside).sort((a, b) => a[1].z - b[1].z).forEach(put); }
  else theBox(g, t, t < 15.5 ? () => { const p = boxPose(t); g.save(); g.scale(1 / p.sx, 1 / p.sy); g.translate(-p.x, -p.fl); layer('b'); layer('f'); g.restore(); } : null);
  for (let i = 0; i < 8; i++) burst(g, t, HIT(i), 540, 985, { n: 8, seed: 70 + i, power: 760, life: .5, size: 24, cols: [C.orange, '#FF9A6E', '#FFFDF9'], arc: -Math.PI, sy: .7, spread: 180, grav: 1300 });
  const dust = { n: 16, power: 1000, life: .55, size: 30, cols: [C.orange, '#FF9A6E', '#FFFDF9'], arc: -Math.PI, sy: .22, spread: 330, grav: 1000 }; burst(g, t, 15, 540, FL2 - 20, { ...dust, seed: 80 }); burst(g, t, 16, 540, FL2 - 10, { ...dust, seed: 81, cols: ['#FFFDF9', '#FFF1E2'] });
  g.restore();
  balls(g, t, [[1050, 1800 - cam * 60, 124, '#FF8A5C', 1.5, 9], [20, 1740 - cam * 90, 90, '#FFFDF9', 1.4, 7]]);
}
/** A luz da luminaria abre o leque ate tomar a tela. */
export function open(g, back, t) {
  const p = prog(t, SWEEP, .27), e = p * p * (3 - 2 * p), [hx, hy] = HXY, a0 = Math.PI * .5 + .36, fan = (m, w) => { const h = lerp(.5, Math.PI, clamp(m)) , R = 2400 * clamp(p / .36) ** 1.3 + 90; g.beginPath(); g.moveTo(hx - 150, hy - 46); g.lineTo(hx + 138, hy + 74); for (let i = 0; i <= 24; i++) { const a = a0 - h + 2 * h * i / 24; g.lineTo(hx + Math.cos(a) * R, hy + Math.sin(a) * R); } g.closePath(); };
  if (p <= 0) return; if (p >= 1) { g.drawImage(back, 0, 0); return; }
  [[.16, '#FF9A6E'], [.09, '#FFFDF9']].forEach(([l, c]) => { fan(e * 1 + l * Math.min(1, p * 4)); g.fillStyle = c; g.fill('nonzero'); });
  g.save(); fan(e); g.clip(); g.drawImage(back, 0, 0); g.restore();
}
