// Videos ficticios que passam na tela: fachada com frontao e colunas (as ruinas do topo do site), com a interface de video por cima.
import { COLORS as C, playPath } from '../brand.js';
import { rr, fillRR, grad, text } from '../lib/gfx.js';
import { icon } from './icons.js';
export const KIND = {
  pao: { sky: ['#F7DDB0', '#D99A5B'], wall: '#FAF6F2', roof: C.accent, dark: '#5E210B', glass: '#5A3A22', cap: 'Pão saindo agora' },
  tesoura: { sky: ['#D5DBC3', '#8E9A78'], wall: '#F6F0E9', roof: C.olive, dark: '#363E2B', glass: '#3C4632', cap: 'Corte novo hoje' },
  pata: { sky: ['#A9D0D6', '#2F7C90'], wall: '#FAF6F2', roof: C.sky, dark: '#08303F', glass: '#1E5F73', cap: 'Dia de banho e tosa' },
};
export function store(g, kind, t, { ui = 1, prog = 0 } = {}) {
  const k = KIND[kind], b = t * Math.PI * 2, z = 1 + .035 * Math.sin(b * .5);
  g.fillStyle = grad(g, 0, 0, 0, 1320, [[0, k.sky[0]], [1, k.sky[1]]]); g.fillRect(0, 0, 640, 1320);
  g.fillStyle = 'rgba(255,248,236,.6)'; for (const [x, y, s] of [[110, 200, 1], [500, 170, .8]]) { const X = x + Math.sin(b * .25 + x) * 18; g.beginPath(); g.arc(X, y, 34 * s, 0, 7); g.arc(X + 40 * s, y - 14 * s, 44 * s, 0, 7); g.arc(X + 86 * s, y, 32 * s, 0, 7); g.fill(); }
  g.save(); g.translate(320, 960); g.scale(z, z); g.translate(-320, -960);
  g.fillStyle = 'rgba(43,24,10,.18)'; g.fillRect(-60, 1000, 760, 400);
  fillRR(g, 96, 540, 448, 450, 6, k.wall); g.fillStyle = 'rgba(43,24,10,.10)'; g.fillRect(96, 560, 448, 26);
  // frontao com o icone
  g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = k.roof; g.lineWidth = 26; g.beginPath(); g.moveTo(70, 500); g.lineTo(320, 292); g.lineTo(570, 500); g.closePath(); g.stroke(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(58, 492); g.lineTo(320, 280); g.lineTo(320, 304); g.lineTo(86, 500); g.fill(); fillRR(g, 50, 496, 540, 54, 10, k.dark);
  g.save(); g.translate(320, 432 + Math.sin(b) * 5); g.rotate(Math.sin(b * .5) * .08); g.beginPath(); g.arc(0, 0, 74, 0, 7); g.fillStyle = C.creamLight; g.fill(); g.lineWidth = 7; g.strokeStyle = C.pop; g.stroke(); icon(g, kind, .74); g.restore();
  // janela em arco e porta
  const arch = (x, y, w, h) => { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); };
  arch(166, 640, 204, 262); g.fillStyle = grad(g, 0, 640, 0, 902, [[0, k.sky[0]], [1, C.creamDark]]); g.fill(); g.save(); g.clip(); g.translate(268, 806 - Math.abs(Math.sin(b)) * 34); g.rotate(Math.sin(b) * .12); icon(g, kind, 1.16); g.restore();
  arch(166, 640, 204, 262); g.lineWidth = 12; g.strokeStyle = k.dark; g.stroke(); fillRR(g, 148, 896, 240, 24, 6, k.dark);
  arch(404, 690, 96, 300); g.fillStyle = k.roof; g.fill(); arch(420, 708, 64, 130); g.fillStyle = k.glass; g.fill(); g.fillStyle = C.pop; g.beginPath(); g.arc(480, 880, 8, 0, 7); g.fill();
  for (const x of [84, 512]) { g.fillStyle = grad(g, x, 0, x + 44, 0, [[0, '#FFFDF8'], [.5, '#EBE0D3'], [1, '#C4AB91']]); g.fillRect(x, 566, 44, 414); g.fillStyle = 'rgba(90,58,28,.2)'; for (const d of [12, 22, 32]) g.fillRect(x + d, 580, 3, 386); fillRR(g, x - 10, 548, 64, 24, 5, C.creamDark); fillRR(g, x - 10, 972, 64, 28, 5, C.creamDark); }
  fillRR(g, 56, 996, 528, 26, 5, '#D9C4AC'); g.restore();
  if (ui > 0) {
    g.save(); g.globalAlpha = ui; g.fillStyle = grad(g, 0, 960, 0, 1320, [[0, 'rgba(20,10,4,0)'], [.5, 'rgba(20,10,4,.74)'], [1, 'rgba(20,10,4,.92)']]); g.fillRect(0, 960, 640, 360);
    text(g, k.cap, 52, 1100, { size: 46, weight: 700 }); fillRR(g, 52, 1132, 536, 10, 5, 'rgba(255,255,255,.35)'); fillRR(g, 52, 1132, Math.max(10, 536 * prog), 10, 5, C.pop); g.fillStyle = '#fff'; g.beginPath(); g.arc(52 + 536 * prog, 1137, 13, 0, 7); g.fill(); g.restore();
  }
}
export function tabbar(g, press = 0) {
  g.fillStyle = C.creamLight; g.fillRect(0, 1186, 640, 140); g.fillStyle = '#B79F87';
  playPath(g, 128, 1240, 26); g.fill(); g.beginPath(); g.arc(512, 1228, 14, 0, 7); g.fill(); g.beginPath(); g.arc(512, 1266, 24, Math.PI, 0); g.fill();
  const r = 56 * (1 - .18 * press); g.beginPath(); g.arc(320, 1232, r, 0, 7); g.fillStyle = C.sky; g.fill(); g.lineWidth = 7; g.strokeStyle = C.pop; g.stroke(); fillRR(g, 320 - 25, 1227, 50, 10, 5, '#fff'); fillRR(g, 315, 1207, 10, 50, 5, '#fff');
}
