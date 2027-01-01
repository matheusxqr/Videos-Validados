// motionblur.js — motion blur determinístico para render quadro a quadro (Canvas 2D / DOM / ffmpeg).
// Regra: tudo é função de t (segundos). Sem Date, sem Math.random.
// Convenção: "pose(t)" devolve {x, y, scale, rot (rad), alpha} do elemento no instante t.

export const DEFAULTS = Object.freeze({ fps: 30, shutter: 180, phase: -90 });

// ---------- obturador ----------
export const exposure = (fps, shutter = 180) => (shutter / 360) / fps;          // segundos
export const blurLength = (speedPxS, fps, shutter = 180) => speedPxS * exposure(fps, shutter); // px
export const shutterFromMeasure = (blurPx, pxPerFrame) => 360 * blurPx / pxPerFrame;

// Instantes das amostras. Ponto médio de N faixas iguais dentro da janela do obturador.
// phase em graus, como no After Effects: -shutter/2 = janela centrada em t. 0 = começa em t.
export function sampleTimes(t, n, { fps = 30, shutter = 180, phase = -shutter / 2 } = {}) {
  const start = t + (phase / 360) / fps, len = exposure(fps, shutter);
  return Array.from({ length: n }, (_, i) => start + len * (i + 0.5) / n);
}

// Pesos somando 1. 'box' = obturador real (o que o reel usa). 'triangle' = cauda mais macia.
export function weights(n, kind = 'box') {
  const w = Array.from({ length: n }, (_, i) =>
    kind === 'triangle' ? 1 - Math.abs((i + 0.5) / n * 2 - 1) : 1);
  const s = w.reduce((a, b) => a + b, 0);
  return w.map(v => v / s);
}

// ---------- quanta amostra ----------
// Deslocamento máximo (px) de qualquer ponto do retângulo w x h entre duas poses.
export function maxDisplacement(a, b, w = 0, h = 0, anchor = { x: 0.5, y: 0.5 }) {
  const corner = (p, cx, cy) => {
    const s = p.scale ?? 1, r = p.rot ?? 0, x = cx * s, y = cy * s;
    return [(p.x ?? 0) + x * Math.cos(r) - y * Math.sin(r), (p.y ?? 0) + x * Math.sin(r) + y * Math.cos(r)];
  };
  let max = 0;
  for (const ux of [0, 1]) for (const uy of [0, 1]) {
    const cx = (ux - anchor.x) * w, cy = (uy - anchor.y) * h;
    const p = corner(a, cx, cy), q = corner(b, cx, cy);
    max = Math.max(max, Math.hypot(q[0] - p[0], q[1] - p[1]));
  }
  return max;
}
// Comprimento do borrão (px) deste quadro, medido ao longo de 4 pedaços (pega ida e volta).
export function blurExtent(pose, t, { w = 0, h = 0, fps = 30, shutter = 180, phase, anchor } = {}) {
  const ts = sampleTimes(t, 1, { fps, shutter, phase })[0], len = exposure(fps, shutter);
  let sum = 0, prev = pose(ts - len / 2);
  for (let i = 1; i <= 4; i++) {
    const cur = pose(ts - len / 2 + len * i / 4);
    sum += maxDisplacement(prev, cur, w, h, anchor); prev = cur;
  }
  return sum;
}
// Amostras para o fantasma sumir: uma a cada `spacing` px (2 px em borda dura; 1 px em texto fino).
export function samplesFor(extentPx, { spacing = 2, min = 1, max = 32 } = {}) {
  if (extentPx < 1) return 1;                       // parado: desenha 1 vez, nítido
  return Math.min(max, Math.max(min, Math.ceil(extentPx / spacing)));
}

// ---------- acumulação em Canvas 2D (por elemento) ----------
// Modo rápido: cada amostra é somada com 'lighter' e alpha = peso, preservando a transparência.
// É APROXIMADO: o buffer é de 8 bits e cada amostra é arredondada (pior caso perto de N/2 níveis
// de 255; conta, não medido no Chrome). Com exact: true a média é feita em ponto flutuante via
// getImageData (mais lento; o canvas precisa ser legível, sem imagem de outra origem).
// draw(ctx, t) desenha o elemento na pose do instante t (sem limpar o canvas).
export function drawMotionBlur(ctx, draw, t, opts = {}) {
  const { fps = 30, shutter = 180, phase, kind = 'box', makeCanvas, pose, size, maxSamples = 32, spacing = 2, exact = false } = opts;
  let n = opts.samples;
  if (!n) n = pose ? samplesFor(blurExtent(pose, t, { ...size, fps, shutter, phase }), { max: maxSamples, spacing }) : 8;
  if (n <= 1) { draw(ctx, t); return 1; }
  const { width, height } = ctx.canvas;
  const one = makeCanvas(width, height, 0), acc = makeCanvas(width, height, 1);
  const o = one.getContext('2d'), a = acc.getContext('2d');
  a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, width, height);
  const ts = sampleTimes(t, n, { fps, shutter, phase }), w = weights(n, kind);
  const m = ctx.getTransform();
  const sum = exact ? new Float32Array(width * height * 4) : null;
  for (let i = 0; i < n; i++) {
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, width, height); o.setTransform(m);
    o.save(); draw(o, ts[i]); o.restore();
    if (exact) { addPremultiplied(sum, o.getImageData(0, 0, width, height).data, w[i]); continue; }
    a.globalCompositeOperation = 'lighter'; a.globalAlpha = w[i];
    a.drawImage(one, 0, 0);
  }
  a.globalAlpha = 1; a.globalCompositeOperation = 'source-over';
  if (exact) {
    const img = a.createImageData(width, height);
    unpremultiply(sum, img.data); a.putImageData(img, 0, 0);
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(acc, 0, 0); ctx.restore();
  return n;
}
// Soma RGBA (não premultiplicado, como vem do getImageData) com peso, sem perder transparência.
export function addPremultiplied(sum, data, weight) {
  for (let p = 0; p < data.length; p += 4) {
    const a = data[p + 3];
    if (!a) continue;
    const k = weight * a;
    sum[p] += data[p] * k; sum[p + 1] += data[p + 1] * k; sum[p + 2] += data[p + 2] * k; sum[p + 3] += k;
  }
}
export function unpremultiply(sum, out) {
  for (let p = 0; p < sum.length; p += 4) {
    const a = sum[p + 3];
    for (let c = 0; c < 3; c++) out[p + c] = a ? Math.round(sum[p + c] / a) : 0;
    out[p + 3] = Math.round(a);
  }
  return out;
}
// Cache de canvases auxiliares para usar como makeCanvas no navegador.
export function canvasPool(create = (w, h) => new OffscreenCanvas(w, h)) {
  const m = new Map();
  return (w, h, slot) => {
    const k = `${w}x${h}:${slot}`;
    if (!m.has(k)) m.set(k, create(w, h));
    return m.get(k);
  };
}

// ---------- média de pixels (quadro inteiro, em ImageData ou RGB cru) ----------
export const SRGB_TO_LINEAR = Float64Array.from({ length: 256 }, (_, i) => {
  const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});
export function linearToSrgb8(l) {
  const c = l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055;
  return Math.max(0, Math.min(255, Math.round(c * 255)));
}
// frames: lista de Uint8(Clamped)Array do mesmo tamanho, opacos. linear=false imita o reel/AE padrão.
export function averageFrames(frames, { linear = false, kind = 'box', channels = 4 } = {}) {
  const w = weights(frames.length, kind), len = frames[0].length;
  const out = new Uint8ClampedArray(len);
  for (let p = 0; p < len; p++) {
    if (channels === 4 && p % 4 === 3) { out[p] = 255; continue; }
    let s = 0;
    for (let k = 0; k < frames.length; k++) s += w[k] * (linear ? SRGB_TO_LINEAR[frames[k][p]] : frames[k][p]);
    out[p] = linear ? linearToSrgb8(s) : Math.round(s);
  }
  return out;
}

// ---------- quadro inteiro com ffmpeg ----------
// Renderize a fps*factor; o ffmpeg faz a média das primeiras `open` amostras de cada grupo.
// shutter = 360 * open / factor. Ex.: factor 4, shutter 180 -> open 2.
export function ffmpegShutter(fps, factor, shutter = 180, { linear = false, kind = 'box' } = {}) {
  const open = Math.max(1, Math.min(factor, Math.round(factor * shutter / 360)));
  const w = weights(open, kind), min = Math.min(...w);
  const ints = w.map(v => +(v / min).toFixed(3));
  const f = [];
  if (linear) f.push('format=gbrp16le', 'zscale=tin=iec61966-2-1:t=linear');
  // tmix emite a média das últimas `open` entradas; select pega o quadro que fecha cada grupo.
  if (open > 1) f.push(`tmix=frames=${open}:weights='${ints.join(' ')}'`);
  f.push(`select='eq(mod(n\\,${factor})\\,${open - 1})'`, `setpts=N/(${fps}*TB)`);
  if (linear) f.push('zscale=tin=linear:t=iec61966-2-1');
  f.push('format=yuv420p');
  return { open, renderFps: fps * factor, shutter: 360 * open / factor, vf: f.join(',') };
}
// Só renderiza os subquadros que entram na média (economiza tempo): tempos para o quadro i.
export const subframeTimes = (i, fps, shutter = 180, n = 4) =>
  sampleTimes(i / fps, n, { fps, shutter });

// ---------- barato: direcional, radial, rotação, rastro ----------
// Velocidade por diferença central (px/s, escala/s, rad/s).
export function velocity(pose, t, dt = 1 / 240) {
  const a = pose(t - dt), b = pose(t + dt);
  const d = (k, def) => ((b[k] ?? def) - (a[k] ?? def)) / (2 * dt);
  return { vx: d('x', 0), vy: d('y', 0), vs: d('scale', 1), vr: d('rot', 0) };
}
// Cópias deslocadas de um sprite já rasterizado (nítido) ao longo de um segmento de comprimento L.
export function directionalTaps(L, angle, { spacing = 2, max = 32 } = {}) {
  const n = samplesFor(L, { spacing, max });
  return Array.from({ length: n }, (_, i) => {
    const u = n === 1 ? 0 : (i + 0.5) / n - 0.5;
    return { dx: Math.cos(angle) * L * u, dy: Math.sin(angle) * L * u, alpha: 1 / n };
  });
}
// Escala/rotação ao redor de um centro: n cópias cobrindo a variação ds / dr da janela.
export function radialTaps({ ds = 0, dr = 0, radius }, { spacing = 2, max = 32 } = {}) {
  const n = samplesFor(radius * Math.hypot(ds, dr), { spacing, max });
  return Array.from({ length: n }, (_, i) => {
    const u = n === 1 ? 0 : (i + 0.5) / n - 0.5;
    return { scale: 1 + ds * u, rot: dr * u, alpha: 1 / n };
  });
}
// Desenha um sprite (canvas/imagem) com os taps acima. (x,y) = centro na tela.
export function drawTaps(ctx, sprite, x, y, taps, makeCanvas) {
  const { width, height } = ctx.canvas;
  const acc = makeCanvas(width, height, 2), a = acc.getContext('2d');
  a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, width, height);
  a.globalCompositeOperation = 'lighter';
  for (const k of taps) {
    a.setTransform(1, 0, 0, 1, x + (k.dx ?? 0), y + (k.dy ?? 0));
    a.rotate(k.rot ?? 0); a.scale(k.scale ?? 1, k.scale ?? 1);
    a.globalAlpha = k.alpha; a.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
  }
  a.globalAlpha = 1; a.globalCompositeOperation = 'source-over';
  ctx.drawImage(acc, 0, 0);
}
// SVG: borrão SÓ no eixo x ou y (feGaussianBlur não aceita ângulo; gire um <g> pai e desgire o filho).
// sigma = L/sqrt(12) dá o mesmo desvio padrão de uma caixa de comprimento L.
export const boxSigma = L => L / Math.sqrt(12);
export function svgDirectionalFilter(id, Lx, Ly = 0) {
  return `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB">` +
    `<feGaussianBlur stdDeviation="${boxSigma(Lx).toFixed(2)} ${boxSigma(Ly).toFixed(2)}" edgeMode="none"/></filter>`;
}

// Smear: estica na direção do movimento e afina (área constante). Para 1 a 3 quadros de whip.
export function smear(vx, vy, size, { fps = 30, shutter = 180, maxStretch = 1.8 } = {}) {
  const L = Math.hypot(vx, vy) * exposure(fps, shutter);
  const sx = Math.min(maxStretch, 1 + L / size);
  return { angle: Math.atan2(vy, vx), sx, sy: 1 / sx };   // rotate(angle); scale(sx,sy); rotate(-angle)
}
// Rastro (estilo <Trail> do Remotion): poses passadas, da mais velha para a atual.
export function trail(pose, t, { layers = 5, lagFrames = 1, fps = 30, opacity = 0.5 } = {}) {
  return Array.from({ length: layers + 1 }, (_, i) => {
    const k = layers - i, p = pose(t - k * lagFrames / fps);
    return { ...p, alpha: (p.alpha ?? 1) * (k === 0 ? 1 : opacity * (1 - (k - 1) / layers)) };
  });
}

// ---------- desfoque de foco (blur in / out) ----------
export const clamp01 = x => Math.max(0, Math.min(1, x));
export const easeOutCubic = x => 1 - (1 - x) ** 3;
export const easeInCubic = x => x ** 3;
// Entrada de texto/cartão. Devolve {blur (px, sigma do ctx.filter), alpha, y, scale}.
export function blurIn(t, { start = 0, dur = 0.4, blur = 12, rise = 24, fromScale = 0.96 } = {}) {
  const p = clamp01((t - start) / dur), e = easeOutCubic(p);
  return { blur: blur * (1 - e), alpha: clamp01(p / 0.6), y: rise * (1 - e), scale: fromScale + (1 - fromScale) * e };
}
export function blurOut(t, { start = 0, dur = 0.25, blur = 12, rise = -16, toScale = 1.02 } = {}) {
  const p = clamp01((t - start) / dur), e = easeInCubic(p);
  return { blur: blur * e, alpha: 1 - e, y: rise * e, scale: 1 + (toScale - 1) * e };
}
// Entrada letra a letra (o que o reel faz nos títulos).
export const blurInLetter = (t, i, { start = 0, stagger = 1 / 30, ...o } = {}) =>
  blurIn(t, { dur: 0.23, blur: 6, rise: 6, fromScale: 1, ...o, start: start + i * stagger });
// Troca de cena por foco: cena A some borrando, cena B chega borrada. u = 0..1.
export function focusCrossfade(u, { blur = 20 } = {}) {
  const x = clamp01(u), s = x * x * (3 - 2 * x);
  return {
    a: { blur: blur * clamp01(x / 0.5), alpha: 1 - s, scale: 1 + 0.04 * s },
    b: { blur: blur * clamp01((1 - x) / 0.5), alpha: s, scale: 0.96 + 0.04 * s },
  };
}
export const cssBlur = px => (px < 0.25 ? 'none' : `blur(${px.toFixed(2)}px)`);
