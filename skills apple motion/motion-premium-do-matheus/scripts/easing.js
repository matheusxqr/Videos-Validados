// easing.js — módulo ES puro e determinístico (tudo é função dos argumentos; sem Date, sem Math.random).
// Tempo sempre em SEGUNDOS. p = progresso 0..1. Testes: node easing.test.mjs

export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, p) => a + (b - a) * p;
export const prog = (t, t0, dur) => (dur <= 0 ? (t >= t0 ? 1 : 0) : clamp((t - t0) / dur));

/** Anima de a até b entre t0 e t0+dur com a curva ease. */
export const tween = (t, t0, dur, a, b, ease = cubicOut) => lerp(a, b, ease(prog(t, t0, dur)));

// ---------------------------------------------------------------- cubic-bezier (igual ao CSS)
export function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = s => ((ax * s + bx) * s + cx) * s;
  const Y = s => ((ay * s + by) * s + cy) * s;
  const dX = s => (3 * ax * s + 2 * bx) * s + cx;
  return p => {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    let s = p;
    for (let i = 0; i < 8; i++) {            // Newton
      const e = X(s) - p, d = dX(s);
      if (Math.abs(e) < 1e-7) return Y(s);
      if (Math.abs(d) < 1e-6) break;
      s -= e / d;
    }
    let lo = 0, hi = 1; s = p;               // bisseção de segurança
    for (let i = 0; i < 40; i++) {
      if (X(s) < p) lo = s; else hi = s;
      s = (lo + hi) / 2;
    }
    return Y(s);
  };
}

// ---------------------------------------------------------------- famílias clássicas (Penner)
export const linear = p => clamp(p);
export const powerIn = n => p => clamp(p) ** n;
export const powerOut = n => p => 1 - (1 - clamp(p)) ** n;
export const powerInOut = n => p => {
  p = clamp(p);
  return p < 0.5 ? 2 ** (n - 1) * p ** n : 1 - (2 - 2 * p) ** n / 2;
};
export const quadIn = powerIn(2), quadOut = powerOut(2), quadInOut = powerInOut(2);
export const cubicIn = powerIn(3), cubicOut = powerOut(3), cubicInOut = powerInOut(3);
export const quartIn = powerIn(4), quartOut = powerOut(4), quartInOut = powerInOut(4);
export const quintIn = powerIn(5), quintOut = powerOut(5), quintInOut = powerInOut(5);
export const sineIn = p => 1 - Math.cos((clamp(p) * Math.PI) / 2);
export const sineOut = p => Math.sin((clamp(p) * Math.PI) / 2);
export const sineInOut = p => 0.5 - Math.cos(Math.PI * clamp(p)) / 2;
export const circOut = p => Math.sqrt(1 - (clamp(p) - 1) ** 2);
export const circIn = p => 1 - Math.sqrt(1 - clamp(p) ** 2);
// expo normalizada: passa EXATAMENTE por 0 e 1 (a de Penner dá um salto de 1/1024)
const K = 1 - 2 ** -10;
export const expoOut = p => (1 - 2 ** (-10 * clamp(p))) / K;
export const expoIn = p => 1 - expoOut(1 - clamp(p));
export const expoInOut = p => { p = clamp(p); return p < 0.5 ? expoIn(2 * p) / 2 : 0.5 + expoOut(2 * p - 1) / 2; };

/** in-out assimétrico: split = fração do tempo acelerando (ex.: 0.3), k = força. Velocidade contínua. */
export const asymInOut = (split = 0.3, kIn = 3, kOut = 3) => {
  // v é contínua no ponto de junção: kIn*h/split = kOut*(1-h)/(1-split)
  const h = (kOut * split) / (kOut * split + kIn * (1 - split));
  return p => {
    p = clamp(p);
    return p < split ? h * (p / split) ** kIn : 1 - (1 - h) * ((1 - p) / (1 - split)) ** kOut;
  };
};

// ---------------------------------------------------------------- back, antecipação, overshoot
/** s (parâmetro "back") que produz o overshoot pedido (fração: 0.05 = passa 5%). s=1.70158 ≈ 10%. */
export function backParam(overshoot) {
  let lo = 0, hi = 30;
  for (let i = 0; i < 60; i++) {
    const s = (lo + hi) / 2;
    if ((4 * s ** 3) / (27 * (s + 1) ** 2) < overshoot) lo = s; else hi = s;
  }
  return lo;
}
export const backOut = (overshoot = 0.1) => {
  const s = backParam(overshoot);
  return p => { p = clamp(p) - 1; return 1 + (s + 1) * p ** 3 + s * p ** 2; };
};
export const backIn = (pull = 0.1) => { const o = backOut(pull); return p => 1 - o(1 - clamp(p)); };

/** Antecipação explícita: recua `amount` (fração do percurso) durante `split` do tempo, depois vai.
 *  Velocidade zero no fundo do recuo, então não há quina. */
export const anticipate = (amount = 0.08, split = 0.25, ease = quartInOut) => p => {
  p = clamp(p);
  return p < split
    ? -amount * sineInOut(p / split)
    : lerp(-amount, 1, ease((p - split) / (1 - split)));
};

// ---------------------------------------------------------------- molas (solução analítica fechada)
/** Apple/SwiftUI: (duração percebida s, bounce -1..1) -> {mass, stiffness, damping} */
export function springFromBounce(duration = 0.5, bounce = 0) {
  const zeta = bounce >= 0 ? 1 - bounce : 1 / (1 + bounce);
  const w = (2 * Math.PI) / duration;
  return { mass: 1, stiffness: w * w, damping: 2 * zeta * w };
}
/** WWDC18: (response s, dampingRatio) */
export const springFromResponse = (response, dampingRatio = 1) => springFromBounce(response, dampingRatio <= 1 ? 1 - dampingRatio : 1 / dampingRatio - 1);
/** Android/Compose: (dampingRatio, stiffness), massa 1 */
export const springFromRatio = (dampingRatio, stiffness, mass = 1) =>
  ({ mass, stiffness, damping: 2 * dampingRatio * Math.sqrt(stiffness * mass) });
export function springInfo({ mass = 1, stiffness = 100, damping = 10 } = {}) {
  const w = Math.sqrt(stiffness / mass), zeta = damping / (2 * Math.sqrt(stiffness * mass));
  return {
    omega: w, zeta,
    duration: (2 * Math.PI) / w,
    bounce: zeta <= 1 ? 1 - zeta : 1 / zeta - 1,
    overshoot: zeta < 1 ? Math.exp((-Math.PI * zeta) / Math.sqrt(1 - zeta * zeta)) : 0,
    peakTime: zeta < 1 ? Math.PI / (w * Math.sqrt(1 - zeta * zeta)) : Infinity,
  };
}

/** Estado exato {x, v} da mola t segundos depois de sair de x0 com velocidade v0 rumo a `to`. */
export function springState(t, spring, x0 = 0, to = 1, v0 = 0) {
  if (t <= 0) return { x: x0, v: v0 };
  const { mass = 1, stiffness = 100, damping = 10 } = spring;
  const w = Math.sqrt(stiffness / mass), z = damping / (2 * Math.sqrt(stiffness * mass));
  const y0 = x0 - to;
  let y, v;
  if (z < 1 - 1e-6) {
    const wd = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * t);
    const B = (v0 + z * w * y0) / wd, c = Math.cos(wd * t), s = Math.sin(wd * t);
    y = e * (y0 * c + B * s);
    v = e * (-z * w * (y0 * c + B * s) + wd * (B * c - y0 * s));
  } else if (z <= 1 + 1e-6) {
    const B = v0 + w * y0, e = Math.exp(-w * t);
    y = e * (y0 + B * t);
    v = e * (B - w * (y0 + B * t));
  } else {
    const q = w * Math.sqrt(z * z - 1), r1 = -z * w + q, r2 = -z * w - q;
    const c1 = (v0 - r2 * y0) / (r1 - r2), c2 = y0 - c1;
    y = c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t);
    v = c1 * r1 * Math.exp(r1 * t) + c2 * r2 * Math.exp(r2 * t);
  }
  return { x: to + y, v };
}
/** Degrau 0→1: progresso da mola t segundos após o disparo. */
export const spring = (t, sp = springFromBounce(0.5, 0)) => springState(t, sp).x;

/** Mola como curva de 0..1 (termina exatamente em 1) para usar onde se pede uma "ease". */
export function springEase(bounce = 0, eps = 0.001) {
  const sp = springFromBounce(1, bounce), T = settleTime(sp, eps);
  const f = p => (p >= 1 ? 1 : springState(clamp(p) * T, sp).x);
  f.seconds = duration => duration * T; // quanto dura de verdade uma mola de "duration" s
  return f;
}
/** Último instante em que a mola ainda está a mais de eps (fração do percurso) do alvo. */
export function settleTime(sp, eps = 0.001) {
  const d = springInfo(sp).duration;
  let last = 0;
  for (let t = 0; t <= d * 20; t += d / 500) {
    const s = springState(t, sp);
    if (Math.abs(s.x - 1) > eps || Math.abs(s.v) * d > eps * 10) last = t;
  }
  return last + d / 500;
}

/** Vários alvos no tempo, velocidade preservada em cada troca (retargeting).
 *  keys = [[t, alvo, mola?], ...] em ordem. O primeiro é o valor inicial parado. */
export function springTrack(t, keys, sp = springFromBounce(0.5, 0)) {
  let x = keys[0][1], v = 0, to = keys[0][1], t0 = keys[0][0], cur = sp;
  for (let i = 1; i < keys.length && keys[i][0] <= t; i++) {
    ({ x, v } = springState(keys[i][0] - t0, cur, x, to, v));
    [t0, to] = keys[i];
    cur = keys[i][2] ?? sp;
  }
  return springState(t - t0, cur, x, to, v);
}

// ---------------------------------------------------------------- encadear velocidade (keyframes)
/** Hermite cúbica: sai de x0 com v0 e chega em x1 com v1 (unidades por segundo). */
export function hermite(t, t0, t1, x0, x1, v0 = 0, v1 = 0) {
  const d = t1 - t0, s = clamp((t - t0) / d), s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * x0 + (s3 - 2 * s2 + s) * d * v0 + (-2 * s3 + 3 * s2) * x1 + (s3 - s2) * d * v1;
}
/** keys = [[t, valor, velocidade?], ...]. Sem velocidade: monotônica (não passa do ponto, para nos extremos). */
export function track(t, keys) {
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0;
  while (t >= keys[i + 1][0]) i++;
  const slope = j => (keys[j + 1][1] - keys[j][1]) / (keys[j + 1][0] - keys[j][0]);
  const vel = j => {
    if (keys[j][2] !== undefined) return keys[j][2];
    if (j === 0 || j === n - 1) return 0;
    const a = slope(j - 1), b = slope(j);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  return hermite(t, keys[i][0], keys[i + 1][0], keys[i][1], keys[i + 1][1], vel(i), vel(i + 1));
}
/** Velocidade numérica de qualquer função de t (para motion blur, squash, som). */
export const velocity = (fn, t, h = 1 / 600) => (fn(t + h) - fn(t - h)) / (2 * h);

// ---------------------------------------------------------------- duração × distância (heurística: ver 1-easing.md)
/** frac = distância percorrida ÷ largura do quadro (ou variação de tamanho). Raiz quadrada, com piso e teto. */
export const durationFor = (frac, base = 0.6, min = 0.25, max = 1.2) => clamp(base * Math.sqrt(Math.abs(frac) / 0.25), min, max);

// ---------------------------------------------------------------- câmera
/** Zoom puro: interpola a escala em log (velocidade percebida constante). Passe p já suavizado. */
export const zoomLerp = (a, b, p) => a * (b / a) ** p;
/** Zoom+pan ótimo (van Wijk & Nuij 2003; porte de d3-interpolate/zoom, ISC).
 *  Vistas [cx, cy, larguraVisivel]. Retorna f(p) e f.seconds (duração sugerida). */
export function zoomPan(a, b, rho = Math.SQRT2) {
  const [x0, y0, w0] = a, [x1, y1, w1] = b, dx = x1 - x0, dy = y1 - y0, d2 = dx * dx + dy * dy;
  const r2 = rho * rho, r4 = r2 * r2;
  let f, S;
  if (d2 < 1e-12) {
    S = Math.log(w1 / w0) / rho;
    f = p => [x0 + p * dx, y0 + p * dy, w0 * Math.exp(rho * p * S)];
  } else {
    const d1 = Math.sqrt(d2);
    const b0 = (w1 * w1 - w0 * w0 + r4 * d2) / (2 * w0 * r2 * d1);
    const b1 = (w1 * w1 - w0 * w0 - r4 * d2) / (2 * w1 * r2 * d1);
    const q0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), q1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
    S = (q1 - q0) / rho;
    f = p => {
      const s = p * S, ch = Math.cosh(q0);
      const u = (w0 / (r2 * d1)) * (ch * Math.tanh(rho * s + q0) - Math.sinh(q0));
      return [x0 + u * dx, y0 + u * dy, (w0 * ch) / Math.cosh(rho * s + q0)];
    };
  }
  f.seconds = (Math.abs(S) * rho) / Math.SQRT2;
  return f;
}

// ---------------------------------------------------------------- texto (letra e palavra)
/** Progresso da unidade i (letra ou palavra). total = teto do escalonamento inteiro, para frases longas. */
export function staggered(t, i, n, { t0 = 0, step = 1 / 30, dur = 0.3, total = 0.5, ease = cubicOut } = {}) {
  const s = n > 1 ? Math.min(step, total / (n - 1)) : 0;
  return ease(prog(t, t0 + i * s, dur));
}
/** Estado de uma letra que entra: alpha, deslocamento em y (fração do corpo da fonte), blur (idem), escala. */
export function letterIn(t, i, n, o = {}) {
  const p = staggered(t, i, n, o);
  return { alpha: clamp(p * 1.4), dy: (1 - p) * (o.rise ?? 0.35), blur: (1 - p) * (o.blur ?? 0.12), scale: lerp(o.from ?? 0.85, 1, p) };
}

// ---------------------------------------------------------------- presets com fonte
const B = (a, b, c, d) => cubicBezier(a, b, c, d);
export const CURVES = {
  // Material 3 (material-web tokens v0.192)
  m3Standard: B(0.2, 0, 0, 1), m3StandardDecel: B(0, 0, 0, 1), m3StandardAccel: B(0.3, 0, 1, 1),
  m3EmphasizedDecel: B(0.05, 0.7, 0.1, 1), m3EmphasizedAccel: B(0.3, 0, 0.8, 0.15),
  // IBM Carbon
  carbonStandard: B(0.2, 0, 0.38, 0.9), carbonStandardExpr: B(0.4, 0.14, 0.3, 1),
  carbonEnter: B(0, 0, 0.38, 0.9), carbonEnterExpr: B(0, 0, 0.3, 1),
  carbonExit: B(0.2, 0, 1, 0.9), carbonExitExpr: B(0.4, 0.14, 1, 1),
  // Fluent 2
  fluentDecelMax: B(0.1, 0.9, 0.2, 1), fluentDecelMin: B(0.33, 0, 0.1, 1),
  fluentAccelMax: B(0.9, 0.1, 1, 0.2), fluentEasyEase: B(0.33, 0, 0.67, 1), fluentEasyEaseMax: B(0.8, 0, 0.2, 1),
  // CSS
  cssEase: B(0.25, 0.1, 0.25, 1), cssEaseOut: B(0, 0, 0.58, 1), cssEaseInOut: B(0.42, 0, 0.58, 1),
  // Ajustadas quadro a quadro no reel de referência
  reelBall: cubicOut,                       // bolinha no trilho: 1,16 s
  reelDraw: B(0.45, 0.15, 0.14, 1),         // desenho do gráfico: 1,00 s
  reelWipe: B(0.37, 0.24, 0.15, 0.98),      // painel de troca de cena: 0,29 s
  reelShrink: B(0.44, 0.18, 0.03, 1),       // tela encolhendo até virar o selo: 0,46 s
};
/** Molas prontas. Apple: snappy/bouncy usam bounce 0.15/0.3 (WWDC23). M3: tokens do Compose. */
export const SPRINGS = {
  smooth: springFromBounce(0.5, 0), snappy: springFromBounce(0.5, 0.15), bouncy: springFromBounce(0.5, 0.3),
  m3ExpressiveFast: springFromRatio(0.6, 800), m3ExpressiveDefault: springFromRatio(0.8, 380), m3ExpressiveSlow: springFromRatio(0.8, 200),
  m3StandardFast: springFromRatio(0.9, 1400), m3StandardDefault: springFromRatio(0.9, 700), m3StandardSlow: springFromRatio(0.9, 300),
  m3Effects: springFromRatio(1, 1600),
  remotionDefault: { mass: 1, stiffness: 100, damping: 10 },
};
