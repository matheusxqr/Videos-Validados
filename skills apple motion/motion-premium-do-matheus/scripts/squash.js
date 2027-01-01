// squash.js: squash e stretch determinístico para Canvas 2D (ES module, sem dependências).
// Tudo é função de t (segundos). Sem Date, sem Math.random. Eixo y para BAIXO.
// Números padrão vêm da medição do reel (30 fps, 720x1280); ver 4-squash-stretch.md seção 5.

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, p) => a + (b - a) * p;
export const easeOut = (p, n = 3) => 1 - Math.pow(1 - clamp(p), n);
export const easeInOut = p => { p = clamp(p); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
// ruído determinístico 0..1 a partir de um inteiro
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------- volume ----------
// k = 1: conserva ÁREA (forma 2D chapada: cartão, texto, círculo flat).
// k = 0.5: conserva VOLUME de um sólido de revolução (bola 3D "realista", mais discreto).
export const volume = (sy, k = 1) => ({ sx: Math.pow(sy, -k), sy });

// ---------- mola fechada ----------
// Resposta de uma mola amortecida: parte de `de` com velocidade v0 e vai para `para`.
export function mola(t, { de = 0, para = 1, v0 = 0, omega = 14, zeta = 0.38 } = {}) {
  if (t <= 0) return de;
  const x0 = de - para;
  if (zeta < 1) {
    const wd = omega * Math.sqrt(1 - zeta * zeta);
    const b = (v0 + zeta * omega * x0) / wd;
    return para + Math.exp(-zeta * omega * t) * (x0 * Math.cos(wd * t) + b * Math.sin(wd * t));
  }
  if (zeta === 1) return para + Math.exp(-omega * t) * (x0 + (v0 + omega * x0) * t);
  const s = omega * Math.sqrt(zeta * zeta - 1), r1 = -zeta * omega + s, r2 = -zeta * omega - s;
  const c1 = (v0 - r2 * x0) / (r1 - r2);
  return para + c1 * Math.exp(r1 * t) + (x0 - c1) * Math.exp(r2 * t);
}
// conversão para Framer Motion / Remotion (massa 1)
export const molaParaRigidez = (omega, zeta, massa = 1) => ({ stiffness: omega * omega * massa, damping: 2 * zeta * omega * massa, mass: massa });

// ---------- materiais ----------
// amp = deformação máxima em sy (0.35 = achata até 65% da altura). e = restituição (altura volta e²).
export const MATERIAIS = {
  borracha: { amp: 0.35, omega: 14, zeta: 0.38, e: 0.80, esticar: 0.050 }, // bola do reel
  gelatina: { amp: 0.30, omega: 16, zeta: 0.18, e: 0.40, esticar: 0.030 },
  bola_dura: { amp: 0.10, omega: 30, zeta: 0.60, e: 0.75, esticar: 0.015 },
  vidro: { amp: 0.00, omega: 40, zeta: 1.00, e: 0.55, esticar: 0.000 },
  metal: { amp: 0.02, omega: 45, zeta: 0.80, e: 0.35, esticar: 0.000 },
  cartao_ui: { amp: 0.05, omega: 22, zeta: 0.65, e: 0.00, esticar: 0.006 },
  texto: { amp: 0.45, omega: 10.3, zeta: 0.38, e: 0.00, esticar: 0.000 }, // título "squash"
};

// ---------- bola com física fechada ----------
// Solta do repouso (ou v0) em (x0,y0 = centro), quica no chão `chao` (y do piso).
// g em px/s²: no reel ≈ 10000 px/s² em 720 px de largura (≈ 13.9 * largura).
// contato = segundos parada no chão enquanto a forma amassa e volta (reel: 0.2 s = 6 quadros;
// para quique seco use 1/30).
export function criarBola({ x0 = 360, y0 = 420, chao = 754, R = 64, vx = 0, v0 = 0, g = 10000,
  t0 = 0, contato = 0.2, material = 'borracha', e, amp, quiques = 4 } = {}) {
  const m = { ...MATERIAIS[material] };
  if (e !== undefined) m.e = e;
  if (amp !== undefined) m.amp = amp;
  const D = 2 * R, yc = chao - R, h0 = Math.max(0, yc - y0);
  const segs = [], impactos = [];
  const vImp = Math.sqrt(v0 * v0 + 2 * g * h0);
  let t = t0, v = vImp, dur = (vImp - v0) / g;
  segs.push({ tipo: 'voo', t, dur, y: y0, v: v0 }); t += dur;
  for (let i = 0; i < quiques && v > 0; i++) {
    // amassado proporcional à velocidade em "diâmetros por segundo", com teto do material
    const A = Math.min(m.amp, 0.025 * v / D);
    impactos.push({ t, v, A, x: x0 + vx * (t - t0), y: chao });
    segs.push({ tipo: 'chao', t, dur: contato, A }); t += contato;
    v *= m.e;
    if (v * v / (2 * g) < 0.04 * D || i === quiques - 1) break; // quique invisível: para
    dur = 2 * v / g;
    segs.push({ tipo: 'voo', t, dur, y: yc, v: -v }); t += dur;
  }
  const fim = t;

  function estado(tt) {
    if (tt < t0) return { x: x0, y: y0, sx: 1, sy: 1, angulo: 0, vy: v0, R, chao, fase: 'antes' };
    const x = x0 + vx * (Math.min(tt, fim) - t0);
    for (const s of segs) {
      if (tt >= s.t + s.dur) continue;
      const u = tt - s.t;
      if (s.tipo === 'voo') {
        const vy = s.v + g * u, y = s.y + s.v * u + 0.5 * g * u * u;
        const vel = Math.hypot(vx, vy);
        const along = 1 + Math.min(1.2 * m.amp, m.esticar * vel / D);
        // perto do chão o alongamento não pode atravessar o piso
        const f = volume(along);
        const vert = Math.abs(vy) >= Math.abs(vx);
        const meia = R * (vert ? f.sy : f.sx);
        return { x, y: Math.min(y, chao - meia), sx: f.sx, sy: f.sy, angulo: vel > 1 ? Math.atan2(vy, vx) - Math.PI / 2 : 0, vy, R, chao, fase: 'voo' };
      }
      return noChao(x, u, s.A);
    }
    // depois do último quique a mola continua assentando
    const u = impactos.length ? tt - impactos[impactos.length - 1].t : 0;
    return noChao(x, u, impactos.length ? impactos[impactos.length - 1].A : 0);
  }
  function noChao(x, u, A) {
    const sy = mola(u, { de: 1 - A, para: 1, omega: m.omega, zeta: m.zeta });
    const f = volume(sy);
    // âncora na base: o ponto de contato fica preso no piso
    return { x, y: chao - R * f.sy, sx: f.sx, sy: f.sy, angulo: 0, vy: 0, R, chao, fase: 'chao' };
  }
  return { estado, impactos, fim };
}

// ---------- antecipação ----------
// Agacha antes de disparar. Medido no reel: 0.27 s, sy até 0.87 e sobe 0.17 diâmetro.
export function antecipacao(t, { inicio = 0, dur = 0.27, amp = 0.13 } = {}) {
  const p = (t - inicio) / dur;
  const q = p <= 0 || p >= 1 ? 0 : Math.sin(Math.PI * p) ** 2;
  return { ...volume(1 - amp * q, 0.7), q };
}

// ---------- alongar pela velocidade para qualquer trajetória ----------
// pos(t) -> {x,y}. tamanho = diâmetro em px. Devolve escala no eixo do movimento.
export function esticarPorVelocidade(pos, t, { tamanho = 100, k = 0.05, max = 0.6, dt = 1 / 120 } = {}) {
  const a = pos(t - dt), b = pos(t + dt);
  const vx = (b.x - a.x) / (2 * dt), vy = (b.y - a.y) / (2 * dt);
  const along = 1 + Math.min(max, k * Math.hypot(vx, vy) / tamanho);
  return { along, perp: 1 / along, angulo: Math.atan2(vy, vx) };
}

// ---------- texto ----------
// "squash" do reel: entra com sx 1.45 / sy 0.37 e assenta em ~0.7 s (sx passa por 0.86).
export function textoElastico(t, { inicio = 0, amp = 0.55, omega = 10.3, zeta = 0.38 } = {}) {
  const u = t - inicio;
  if (u <= 0) return { sx: 1 + 0.8 * amp, sy: 1 - amp, alfa: 0 };
  const sy = mola(u, { de: 1 - amp, para: 1, omega, zeta });
  return { sx: 1 + 0.8 * (1 - sy), sy, alfa: clamp(u / 0.1) };
}
// Letras em cascata: chame com o índice. 1 quadro entre letras.
export const textoElasticoLetra = (t, i, o = {}) => textoElastico(t, { ...o, inicio: (o.inicio || 0) + i * (o.atraso ?? 1 / 30) });

// ---------- aperto de botão / clique ----------
// Reel: cartão desce a 0.91 em 3 quadros e volta em 3 quadros.
export function aperto(t, { inicio = 0, desce = 0.1, segura = 0, volta = 0.1, fundo = 0.91 } = {}) {
  const u = t - inicio;
  if (u <= 0) return 1;
  if (u < desce) return lerp(1, fundo, easeOut(u / desce, 2));
  if (u < desce + segura) return fundo;
  return lerp(fundo, 1, easeOut((u - desce - segura) / volta, 2));
}

// ---------- chapa que leva uma pancada (ficha "dá o peso") ----------
// Desce `queda` px no quadro do impacto e volta como mola (overshoot ~35%).
export function pancada(t, { inicio = 0, queda = 34, omega = 14, zeta = 0.31, giro = 0.035 } = {}) {
  if (t < inicio) return { dy: 0, rot: 0 };
  const r = mola(t - inicio, { de: 1, para: 0, omega, zeta });
  return { dy: queda * r, rot: giro * r };
}

// ---------- impacto: anel, poeira, câmera, sombra ----------
export function anel(t, { inicio = 0, dur = 0.5, r0 = 120, r1 = 330, achatar = 0.16, alfa = 0.4 } = {}) {
  const p = (t - inicio) / dur;
  if (p < 0 || p > 1) return null;
  const rx = lerp(r0, r1, easeOut(p, 2.4));
  return { rx, ry: rx * achatar, alfa: alfa * (1 - p * p), linha: lerp(3.5, 1, p) };
}
export function poeira(t, { inicio = 0, n = 10, x = 0, y = 0, v = 320, g = 900, dur = 0.45, semente = 1 } = {}) {
  const u = t - inicio;
  if (u < 0 || u > dur) return [];
  return Array.from({ length: n }, (_, i) => {
    const lado = i % 2 ? 1 : -1, a = 0.08 + 0.5 * hash(semente + i), s = v * (0.5 + hash(semente + 31 + i));
    const d = (1 - Math.exp(-6 * u)) / 6; // arrasto
    return { x: x + lado * Math.cos(a) * s * d, y: y - Math.sin(a) * s * d + 0.5 * g * u * u * 0.3,
      r: (2 + 4 * hash(semente + 61 + i)) * (1 - u / dur), alfa: 0.35 * (1 - u / dur) };
  });
}
// tremor curto e amortecido; use só em impacto "pesado" (o reel NÃO treme a câmera).
export function tremor(t, { inicio = 0, amp = 6, freq = 18, decai = 14 } = {}) {
  const u = t - inicio;
  if (u < 0 || u > 0.4) return { x: 0, y: 0 };
  const e = amp * Math.exp(-decai * u);
  return { x: 0.35 * e * Math.sin(2 * Math.PI * freq * 1.3 * u), y: e * Math.cos(2 * Math.PI * freq * u) };
}
// altura = distância da base do objeto ao piso em px
export function sombra(altura, R) {
  const p = clamp(altura / (6 * R));
  return { rx: R * lerp(0.95, 0.45, p), ry: R * lerp(0.17, 0.08, p), alfa: lerp(0.30, 0.07, p) };
}

// ---------- formas ----------
// Superelipse |x/a|^n + |y/b|^n = 1. n=2 elipse, n≈4-5 squircle, n grande retângulo.
export function superelipse(cx, cy, a, b, n = 4, passos = 96) {
  return Array.from({ length: passos }, (_, i) => {
    const th = 2 * Math.PI * i / passos, c = Math.cos(th), s = Math.sin(th);
    return [cx + a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), cy + b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)];
  });
}
export function tracar(ctx, pts) {
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
}
// morph de cartão medido no reel (ícone 184x188 -> cartão 512x268): a largura anda rápido no meio.
export function morph(t, { inicio = 0, dur = 0.3, de, para, assentar = 0.04 } = {}) {
  const u = (t - inicio) / dur;
  const rapido = u <= 0 ? 0 : u >= 1 ? 1 : (u < .5 ? 16 * u ** 5 : 1 - Math.pow(-2 * u + 2, 5) / 2);
  const cauda = easeOut((t - inicio - dur) / 0.4, 3);
  const p = rapido * (1 - assentar) + cauda * assentar;
  const o = {}; for (const k in de) o[k] = lerp(de[k], para[k], p);
  o.p = p; return o;
}
// ponte "gooey" entre dois círculos (algoritmo metaball de Hiroyuki Sato / Paper.js).
// Devolve null se não há ligação. Desenhe os dois círculos e depois a ponte na mesma cor.
export function metaball(c1, r1, c2, r2, { v = 0.5, alcance = 2.4, alca = 2.4 } = {}) {
  const d = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]);
  if (r1 <= 0 || r2 <= 0 || d > (r1 + r2) * alcance || d <= Math.abs(r1 - r2)) return null;
  const ac = x => Math.acos(clamp(x, -1, 1));
  const u1 = d < r1 + r2 ? ac((r1 * r1 + d * d - r2 * r2) / (2 * r1 * d)) : 0;
  const u2 = d < r1 + r2 ? ac((r2 * r2 + d * d - r1 * r1) / (2 * r2 * d)) : 0;
  const ang = Math.atan2(c2[1] - c1[1], c2[0] - c1[0]), max = ac((r1 - r2) / d);
  const a1 = ang + u1 + (max - u1) * v, a2 = ang - u1 - (max - u1) * v;
  const a3 = ang + Math.PI - u2 - (Math.PI - u2 - max) * v, a4 = ang - Math.PI + u2 + (Math.PI - u2 - max) * v;
  const P = (c, a, r) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  const p1 = P(c1, a1, r1), p2 = P(c1, a2, r1), p3 = P(c2, a3, r2), p4 = P(c2, a4, r2);
  const k = Math.min(v * alca, Math.hypot(p1[0] - p3[0], p1[1] - p3[1]) / (r1 + r2)) * Math.min(1, 2 * d / (r1 + r2));
  const H = Math.PI / 2;
  return { p1, p2, p3, p4, h1: P(p1, a1 - H, r1 * k), h2: P(p2, a2 + H, r1 * k), h3: P(p3, a3 + H, r2 * k), h4: P(p4, a4 - H, r2 * k) };
}
export function desenharMetaball(ctx, m) {
  if (!m) return;
  ctx.beginPath(); ctx.moveTo(...m.p1);
  ctx.bezierCurveTo(...m.h1, ...m.h3, ...m.p3); ctx.lineTo(...m.p4);
  ctx.bezierCurveTo(...m.h4, ...m.h2, ...m.p2); ctx.closePath(); ctx.fill();
}

// ---------- desenho ----------
// aplica escala no eixo `angulo` (0 = vertical é sy) sem girar a iluminação do conteúdo
export function transformar(ctx, x, y, sx, sy, angulo = 0) {
  ctx.translate(x, y); ctx.rotate(angulo); ctx.scale(sx, sy); ctx.rotate(-angulo);
}
// esfera azul brilhante. Cores amostradas do reel (bola de R=104 em 30.9 s).
export const AZUL = { luz: '#76affe', meio: '#2d7ef9', base: '#105fec', sombra: '#083dc1', borda: '#0130a5', rebate: '#4c80d3', brilho: '#b2d6fc', halo: '30,80,220' };
export function desenharEsfera(ctx, { x, y, R, sx = 1, sy = 1, angulo = 0, cor = AZUL, halo = true, alfa = 1 }) {
  ctx.save(); ctx.globalAlpha *= alfa;
  // 1. halo colorido abaixo (sombra solta, dá flutuação)
  if (halo) {
    ctx.save(); transformar(ctx, x, y, sx, sy, angulo);
    const h = ctx.createRadialGradient(0, R * 0.55, R * 0.4, 0, R * 0.55, R * 1.45);
    h.addColorStop(0, `rgba(${cor.halo},0.26)`); h.addColorStop(1, `rgba(${cor.halo},0)`);
    ctx.fillStyle = h; ctx.beginPath(); ctx.arc(0, R * 0.55, R * 1.45, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
  }
  transformar(ctx, x, y, sx, sy, angulo);
  ctx.beginPath(); ctx.arc(0, 0, R, 0, 2 * Math.PI); ctx.clip();
  // 2. corpo: luz do alto à esquerda, borda escura embaixo à direita
  const g = ctx.createRadialGradient(-0.35 * R, -0.45 * R, 0, -0.1 * R, -0.12 * R, 1.22 * R);
  [[0, cor.luz], [0.28, cor.meio], [0.52, cor.base], [0.76, cor.sombra], [1, cor.borda]].forEach(s => g.addColorStop(...s));
  ctx.fillStyle = g; ctx.fillRect(-R, -R, 2 * R, 2 * R);
  // 3. luz de rebate: arco fino perto da base, com as pontas esmaecidas
  const b = ctx.createLinearGradient(-0.85 * R, 0, 0.85 * R, 0);
  b.addColorStop(0, 'rgba(150,195,255,0)'); b.addColorStop(0.18, 'rgba(150,195,255,0.75)');
  b.addColorStop(0.6, 'rgba(120,170,255,0.45)'); b.addColorStop(1, 'rgba(150,195,255,0.7)');
  ctx.strokeStyle = b; ctx.lineWidth = 0.045 * R; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -0.02 * R, 0.91 * R, 0.14 * Math.PI, 0.86 * Math.PI); ctx.stroke();
  // 4. brilho especular: elipse grande e inclinada no alto à esquerda
  ctx.save(); ctx.translate(-0.20 * R, -0.55 * R); ctx.rotate(-0.38); ctx.scale(1, 0.60);
  const s = ctx.createLinearGradient(0, -0.46 * R, 0, 0.46 * R);
  s.addColorStop(0, 'rgba(215,236,255,0.92)'); s.addColorStop(1, 'rgba(150,200,255,0.25)');
  ctx.fillStyle = s; ctx.beginPath(); ctx.arc(0, 0, 0.46 * R, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
  ctx.restore();
}
export function desenharSombra(ctx, x, chao, altura, R, rgb = '20,40,90') {
  const s = sombra(altura, R);
  ctx.save(); ctx.translate(x, chao); ctx.scale(1, s.ry / s.rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s.rx * 1.3);
  g.addColorStop(0, `rgba(${rgb},${s.alfa})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s.rx * 1.3, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
}
export function desenharAnel(ctx, x, y, a, rgb = '70,110,220') {
  if (!a) return;
  ctx.save(); ctx.strokeStyle = `rgba(${rgb},${a.alfa})`; ctx.lineWidth = a.linha;
  ctx.beginPath(); ctx.ellipse(x, y, a.rx, a.ry, 0, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
}
// cena completa: sombra -> anéis -> poeira -> bola
export function desenharBola(ctx, bola, t) {
  const b = bola.estado(t);
  desenharSombra(ctx, b.x, b.chao, Math.max(0, b.chao - (b.y + b.R * b.sy)), b.R);
  bola.impactos.forEach((i, n) => {
    const f = i.A / 0.35;
    if (f < 0.25) return;
    desenharAnel(ctx, i.x, i.y, anel(t, { inicio: i.t, r0: 1.9 * b.R, r1: 5 * b.R * f }));
    desenharAnel(ctx, i.x, i.y, anel(t, { inicio: i.t + 2 / 30, r0: 1.4 * b.R, r1: 4.2 * b.R * f }));
    for (const p of poeira(t, { inicio: i.t, x: i.x, y: i.y, semente: n + 1 })) {
      ctx.fillStyle = `rgba(90,120,190,${p.alfa * f})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 2 * Math.PI); ctx.fill();
    }
  });
  desenharEsfera(ctx, b);
  return b;
}
