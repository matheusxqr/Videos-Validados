// Phone with a scrolling job site. Page and chrome are baked; each frame copies them to a screen canvas and warps it.
import { COLORS as C, COPY, LOGO, drawLogo, drawSymbol } from '../brand.js';
import { bake, canvas, rr, fillRR, grad, text, warp, planeRR, projector, softShadow, TAU } from '../lib/gfx.js';
import { clamp, sineInOut } from '../lib/ease.js';
import { pin } from './icons.js';
export const PH = { w: 800, h: 1720, r: 128, bez: 26, bar: 178 };        // origin = top centre of the body
const SS = 1.15, SW = PH.w - PH.bez * 2, SHH = 1420, S = COPY.site, soft = 'rgba(8,48,36,';
export const PAGE = { button: 0, end: 0 };

function shadowCard(g, x, y, w, h, r) {
  g.save(); g.shadowColor = soft + '.14)'; g.shadowBlur = 26 * SS; g.shadowOffsetY = 8 * SS; fillRR(g, x, y, w, h, r, '#fff'); g.restore();
}
function button(g, x, y, w, h, s, size, c = C.main) { fillRR(g, x, y, w, h, h / 2, c); text(g, s, x + w / 2, y + h / 2 + size * .35, { size, weight: 600, italic: false, align: 'center', color: '#fff' }); }
const up = { italic: false };
let page, shell, scr;
function buildPage() {
  const M = 34, cw = SW - M * 2, cardH = 186, pitch = 208, y0 = 850, yT = y0 + 5 * pitch + 14, H = yT + 330 + 420;
  PAGE.button = yT + 214; PAGE.end = yT + 330 + 420; PAGE.card = { x: M - 8, y: y0, w: cw + 16, h: cardH, pitch };
  return bake(SW, H, SS, g => {
    g.fillStyle = C.page; g.fillRect(0, 0, SW, H);
    g.fillStyle = '#fff'; g.fillRect(0, 0, SW, 100);
    fillRR(g, M - 6, 16, 68, 68, 20, C.main); drawSymbol(g, M + 28, 50, 52, LOGO.onMain);
    g.strokeStyle = C.ink; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); for (const y of [38, 50, 62]) { g.moveTo(SW - M - 34, y); g.lineTo(SW - M - 2, y); } g.stroke();
    g.fillStyle = grad(g, 0, 100, SW, 450, [[0, '#118A67'], [1, C.main]]); g.beginPath(); g.roundRect(0, 100, SW, 352, [0, 0, 60, 60]); g.fill();
    g.save(); g.globalAlpha = .07; g.beginPath(); g.rect(0, 100, SW, 340); g.clip(); g.translate(560, 250); g.rotate(-Math.PI / 4); fillRR(g, -300, -90, 600, 180, 90, '#fff'); g.restore();
    drawLogo(g, SW / 2, 214, 440, LOGO.onMain);
    shadowCard(g, M - 8, 322, cw + 16, 424, 40);
    text(g, S.place, M + 22, 374, { ...up, size: 27, weight: 500, color: C.ink });
    rr(g, M + 20, 392, cw - 40, 80, 40); g.strokeStyle = C.line; g.lineWidth = 3; g.stroke(); pin(g, M + 58, 432, 20, C.accent, '#fff');
    fillRR(g, M + 90, 408, 120, 48, 24, C.pop); text(g, S.all, M + 150, 441, { ...up, size: 26, weight: 600, color: C.ink, align: 'center' });
    text(g, S.ask, M + 22, 520, { ...up, size: 27, weight: 500, color: C.ink });
    rr(g, M + 20, 538, cw - 40, 80, 40); g.strokeStyle = C.line; g.lineWidth = 3; g.stroke();
    g.strokeStyle = C.grey; g.lineWidth = 4.5; g.beginPath(); g.arc(M + 56, 575, 12, 0, TAU); g.moveTo(M + 65, 584); g.lineTo(M + 74, 593); g.stroke();
    text(g, S.hint, M + 92, 587, { ...up, size: 27, weight: 500, color: C.grey });
    button(g, M + 20, 640, cw - 40, 82, S.search, 30, C.accentText);
    text(g, S.list, M, 818, { ...up, size: 38, weight: 700, color: C.ink, track: -.5 });
    S.cards.forEach(([a, b], i) => {
      const y = y0 + i * pitch; shadowCard(g, M - 8, y, cw + 16, cardH, 34);
      text(g, a, M + 20, y + 48, { ...up, size: 31, weight: 700, color: C.ink, track: -.3 });
      pin(g, M + 33, y + 82, 16, C.accent, '#fff'); text(g, b, M + 58, y + 91, { ...up, size: 26, weight: 500, color: C.grey });
      fillRR(g, SW - M - 176, y + 60, 156, 44, 22, '#E9F7C0'); text(g, S.mode, SW - M - 98, y + 90, { ...up, size: 23, weight: 600, color: '#0B5D46', align: 'center' });
      button(g, M + 18, y + 116, cw - 36, 54, S.open, 27);
    });
    g.fillStyle = '#fff'; g.fillRect(0, yT, SW, 330);
    S.talent.forEach((s, i) => text(g, s, SW / 2, yT + 70 + i * 48, { ...up, size: 39, weight: 700, color: C.ink, align: 'center', track: -.5 }));
    g.fillStyle = grad(g, 0, yT + 330, 0, H, [[0, '#0F7F5F'], [1, C.mainDark]]); g.fillRect(0, yT + 330, SW, 420); drawLogo(g, SW / 2, yT + 466, 430, LOGO.onMain);
  });
}
function buildShell() {                                                  // bezel with a transparent screen, only the visible part
  return bake(PH.w, SHH + PH.bez, SS, g => {
    g.rect(0, 0, PH.w, PH.h); g.fillStyle = grad(g, 0, 0, PH.w, 0, [[0, '#39413F'], [.012, '#0A0D0C'], [.5, '#060808'], [.988, '#0A0D0C'], [1, '#39413F']]); g.fill();
    rr(g, 5, 5, PH.w - 10, PH.h, PH.r - 5); g.strokeStyle = 'rgba(190,210,204,.35)'; g.lineWidth = 2.5; g.stroke();
    g.globalCompositeOperation = 'destination-out'; rr(g, PH.bez, PH.bez, SW, PH.h, PH.r - PH.bez); g.fill(); g.globalCompositeOperation = 'source-over';
    fillRR(g, PH.w / 2 - 112, 54, 224, 62, 31, '#050606'); g.fillStyle = '#12201F'; g.beginPath(); g.arc(PH.w / 2 + 78, 85, 13, 0, TAU); g.fill(); g.fillStyle = '#24424A'; g.beginPath(); g.arc(PH.w / 2 + 75, 82, 5, 0, TAU); g.fill();
  });
}
/** st: {scroll, page 0..1, chars, caret, load 0..1, press 0..1, pulse} */
function screen(st) {
  scr ??= canvas(PH.w * SS, (SHH + PH.bez) * SS); page ??= buildPage(); shell ??= buildShell();
  const g = scr.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, scr.width, scr.height); g.setTransform(SS, 0, 0, SS, 0, 0);
  g.fillStyle = '#fff'; g.fillRect(PH.bez - 2, PH.bez - 2, SW + 4, SHH + 40);
  const top = PH.bez + PH.bar, SYM = 690, vis = SHH - PH.bar;
  if (st.page < 1) {
    const k = 1 + .10 * st.pulse + st.page * 1.2; g.save(); g.translate(PH.w / 2, SYM); g.rotate(st.spin ?? 0); drawSymbol(g, 0, 0, 250 * k * (st.sym ?? 1), { a: C.accent, b: C.main }); g.restore();
  }
  if (st.page > 0) {                                                     // the loader symbol opens like an iris into the page
    const n = Math.abs(st.vs ?? 0) > 12 ? 5 : 1; g.save();
    if (st.page < 1) {
      const R = 40 + 1180 * st.page; g.lineWidth = 60 * (1 - st.page) + 8; g.strokeStyle = C.pop; g.beginPath(); g.arc(PH.w / 2, SYM, R + 14, 0, TAU); g.stroke();
      g.beginPath(); g.arc(PH.w / 2, SYM, R, 0, TAU); g.clip();
    }
    for (let i = 0; i < n; i++) {
      const sc = clamp(st.scroll + (n > 1 ? (i / (n - 1) - .5) * st.vs : 0), 0, PAGE.end - vis); g.globalAlpha = 1 / (i + 1);
      g.drawImage(page, 0, sc * SS, SW * SS, vis * SS, PH.bez, top, SW, vis); drawCta(g, top + PAGE.button - sc, 1 - .05 * st.press + .03 * (st.cta ?? 0), st.press, 1 / (i + 1));
    }
    g.globalAlpha = 1; g.restore();
  }
  g.fillStyle = '#fff'; g.fillRect(0, 0, PH.w, top - 6); if (st.scroll > 2) { g.fillStyle = grad(g, 0, top - 6, 0, top + 14, [[0, soft + '.16)'], [1, soft + '0)']]); g.fillRect(0, top - 6, PH.w, 20); }
  text(g, '9:41', PH.bez + 66, 96, { ...up, size: 28, weight: 600, color: C.ink });
  rr(g, PH.w - PH.bez - 104, 74, 44, 22, 8); g.strokeStyle = C.ink; g.lineWidth = 3; g.stroke(); fillRR(g, PH.w - PH.bez - 99, 79, 28, 12, 4, C.ink); fillRR(g, PH.w - PH.bez - 57, 80, 4, 10, 2, C.ink);
  fillRR(g, PH.bez + 22, 126, SW - 44, 66, 33, '#EDF2EE');
  const lx = PH.bez + 58; g.strokeStyle = C.main; g.lineWidth = 4.5; g.beginPath(); g.arc(lx, 153, 8, Math.PI, 0); g.stroke(); fillRR(g, lx - 13, 153, 26, 21, 6, C.main);
  const s = COPY.url.slice(0, st.chars); text(g, s, lx + 30, 171, { ...up, size: 34, weight: 500, color: C.ink });
  if (st.caret) { const tw = g.measureText(s).width; fillRR(g, lx + 33 + tw, 142, 4, 36, 2, C.accent); }
  if (st.load > 0 && st.load < 1) fillRR(g, PH.bez, top - 10, SW * st.load, 7, 3.5, C.accent);
  // chrome goes on top in three pieces (top, left, right): blitting the whole transparent shell would double the cost
  const part = (x, y, w, h) => g.drawImage(shell, x * SS, y * SS, w * SS, h * SS, x, y, w, h), e = 40, T = 140;
  part(0, 0, PH.w, T); part(0, T, e, SHH + PH.bez - T); part(PH.w - e, T, e, SHH + PH.bez - T);
  return scr;
}
function drawCta(g, cy, k, press, alpha = 1) {
  if (cy > SHH + 80) return; const w = (SW - 100) * k, h = 96 * k; g.globalAlpha = alpha;
  button(g, PH.w / 2 - w / 2, cy - h / 2, w, h, S.button, 33 * k, press > .02 ? '#B92F10' : C.accentText); g.globalAlpha = 1;
}
/** Position of the CTA button in phone units for a given scroll. */
export const ctaAt = scroll => [90, PH.bez + PH.bar + PAGE.button - scroll];
export function drawPhone(g, pose, st, shadow) {
  const P = projector({ f: 3600, ...pose }), out = (q, z = 0, e = 0) => planeRR(q, P, -PH.w / 2 - e, -e, PH.w + 2 * e, PH.h, PH.r + e, z, 12);
  if (shadow) softShadow(g, shadow, q => { q.beginPath(); out(q); q.fill(); });
  for (let z = -78; z <= 0; z += 6) {                                    // side frame, hollow for speed
    g.beginPath(); out(g, z, z > -72 && z < -6 ? 3 : 0); planeRR(g, P, -PH.w / 2 + 70, 90, PH.w - 140, PH.h, 40, z, 3); g.fillStyle = z < -66 ? '#1A2220' : z < -54 ? '#6F7E79' : z < -12 ? '#2A3331' : '#8A9A95'; g.fill('evenodd');
  }
  g.save(); g.beginPath(); out(g); g.clip(); warp(g, screen(st), P, -PH.w / 2, 0, PH.w, SHH + PH.bez, Math.min(32, 8 + Math.ceil(Math.abs(pose.ry) * 70)), 6);
  if (st.flood > 0) { g.globalAlpha = st.flood; g.fillStyle = C.pop; g.fillRect(-400, -400, 1900, 2900); g.globalAlpha = 1; }
  g.restore();
  g.beginPath(); out(g); g.strokeStyle = 'rgba(200,220,214,.5)'; g.lineWidth = 2; g.stroke();
  return P;
}
export const pulse = t => sineInOut((t * 1.25) % 1 < .5 ? ((t * 1.25) % 1) * 2 : 2 - ((t * 1.25) % 1) * 2);

/** Copy of one job card centred on (0,0), phone units. */
export function drawPageCard(g, i) {
  const c = PAGE.card; page ??= buildPage();
  g.save(); rr(g, -c.w / 2, -c.h / 2, c.w, c.h, 34); g.clip(); g.drawImage(page, c.x * SS, (c.y + i * c.pitch) * SS, c.w * SS, c.h * SS, -c.w / 2, -c.h / 2, c.w, c.h); g.restore();
}
