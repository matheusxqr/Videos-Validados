import { W, H, TAU, grad, fillRR } from '../lib/gfx.js';
import { clamp, prog, lerp, cubicIn, cubicOut, expoOut, sineInOut, inOut, track, spring, squash, drift, kick, backOut } from '../lib/ease.js';
import { sprite } from '../lib/sprites.js';
import { COLORS as C } from '../brand.js';
import { burst, ring } from '../props/fx.js';
import { shade, balls, ball, drop, glow, memo } from '../props/kit.js';
import { phone } from '../props/phone.js';
import { appCam, field, fone, keys, TAP } from '../props/shared.js';
const FL = 1500, T0 = 2, BW = 910, K = BW / 802;
const tilt = t => { const p = prog(t, .88, .97), e = 1 - (1 - p) ** 4; return p >= 1 ? 0 : 1 - e; };
function bagPose(t) {
  const d = drop(t, .25, 900, .55, 96); let { y, sx, sy } = d;
  if (t > .56) { const s = track(t, [[.56, 0], [.8, -.2, inOut], [.9, .16, cubicOut], [1.1, 0, sineInOut]]); ({ sx, sy } = squash(s)); y = -Math.max(0, Math.sin(Math.PI * prog(t, .88, .28))) * 70; }
  const f = Math.min(4, Math.round(track(t, [[0, 0], [.2, 2.6], [.34, 4]]))); return { y, sx, sy, f, rot: track(t, [[0, -.16], [.25, .02], [.5, 0]]) + kick(t - .25, .03, 2.4, 5) };
}
export function draw(g, t) {
  const dn = cubicIn(prog(t, 1.0, .46)) * 1500, z = prog(t, 2.2, .75), bw = expoOut(prog(t, 1, .8));
  // fundo: parede, disco de luz e sacolas de luz ao longe
  g.fillStyle = grad(g, 0, 0, 0, H, [[0, '#F4603C'], [.55, '#EE4D2D'], [1, '#D93C18']]); g.fillRect(0, 0, W, H); glow(g, 420, 640 + dn * .08, 1000, '#FF9A6E', .75);
  g.fillStyle = 'rgba(255,196,160,.20)'; const cy = 900 + dn * .05 - z * 60; for (const r of [640, 470]) { g.beginPath(); g.arc(540, cy, r * (1 + .02 * Math.exp(-7 * (t % .5))) * (1 + z * .25), 0, TAU); g.fill(); }
  if (dn < 900) { g.fillStyle = grad(g, 0, FL - 200 + dn, 0, H + dn, [[0, '#F0532F'], [.4, '#F76E47'], [1, '#E44A22']]); g.beginPath(); g.moveTo(0, FL - 150 + dn); g.quadraticCurveTo(540, FL - 230 + dn, W, FL - 150 + dn); g.lineTo(W, H + dn + 10); g.lineTo(0, H + dn + 10); g.fill(); }
  balls(g, t, [[120, 560 + dn * .3, 46, '#FF7A4B', .5], [955, 430 + dn * .3, 70, '#FFD9BD', .6], [900, 1330 + dn * .5, 36, '#FFF1E2', .7]], 0);
  const q = bagPose(t), by = FL + q.y + dn, bag = l => { g.save(); g.translate(540, by); g.rotate(q.rot); g.scale(q.sx, q.sy); sprite(g, 'bag_' + l, q.f / 4, 0, -382 * K, { w: BW }); g.restore(); };
  if (dn < 1400) { const k = clamp(1 + (q.y) / 900); shade(g, 540, FL - 26 + dn, 620 * lerp(.6, 1, k), 120 * lerp(.6, 1, k), .62 * k * k); bag('b'); }
  const conf = () => {
  burst(g, t, .25, 540, FL - 20, { n: 14, seed: 4, power: 900, life: .6, size: 30, cols: ['#FFF1E2', '#FFB38A', '#FF8A5C'], sy: .2, arc: -Math.PI, grav: 900, spread: 260 });
  burst(g, t, .9, 540, 760, { n: 18, seed: 9, power: 1150, life: .75, size: 38, cols: ['#FFF1E2', '#FFD0AE', '#FF9A6E'], arc: -Math.PI, grav: 1500 });
  };
  // celular
  const P = ph => phone(g, ph, t, T0);
  if (t > .87) {
    const e = tilt(t), ph = t < 2.2 ? { x: 540, y: track(t, [[.87, 1090], [1.16, 640, cubicOut], [1.62, 1000, sineInOut], [2.2, 985]]), s: track(t, [[.87, .4], [1.5, 1.03, cubicOut]]), ry: e * Math.PI * 3, rx: -e * .5, rz: e * .34 } : appCam(t);
    if (t < 1.06) { P(ph); bag('f'); conf(); } else { if (dn < 1400) bag('f'); conf(); shade(g, 540, ph.y + 800 * ph.s, 520 * ph.s, 60, .4 * prog(t, 1.45, .3)); P(ph); }
  } else { bag('f'); conf(); }
  if (t > 2.05) {
    if (t < 4.62) fone(g, t);
    g.save(); g.globalAlpha = expoOut(prog(t, 2.05, .35)); if (t < 4.62) field(g, t); g.restore();
    tap(g, t);
  }
  balls(g, t, [[70, 1700 + dn * 1.2 - z * 90, 120, '#FF6A3C', 1.4, 9], [1035, 1500 + dn * 1.3 + z * 420, 86, '#FFD0AE', 1.6, 7], [1010, 250 + dn * .8 - z * 190, 60, '#FF8A5C', 1.3, 6]]);
}
/** Dedo: bolinha de vidro que chega, aperta e solta. */
export function tap(g, t) {
  const p = prog(t, 4.08, .4), o = prog(t, TAP + .06, .16); if (p <= 0 || o >= 1) return; const e = inOut(p), x = lerp(1180, 922, e), y = lerp(1180, 552, e) - Math.sin(Math.PI * e) * -60, s = 1 - .22 * Math.exp(-(((t - TAP) / .05) ** 2)) + o * .4;
  ring(g, t, TAP, 922, 552, { r0: 60, r1: 210, d: .45, color: '#FFF1E2', lw: 26 });
  g.save(); g.globalAlpha = 1 - o; shade(g, x, y + 20, 84, 84, .45); g.translate(x, y); g.scale(s, s); g.fillStyle = 'rgba(255,255,255,.62)'; g.beginPath(); g.arc(0, 0, 52, 0, TAU); g.fill(); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke(); g.restore();
}
