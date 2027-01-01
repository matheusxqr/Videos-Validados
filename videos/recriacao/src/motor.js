// motor da versão 3. Tudo depende só de t: sem relógio, sem acaso sem semente. Curvas e durações nomeadas em NOTAS.md, seção 3.
const W = 1080, H = 1920, CREME = '#F2EBE1', TINTA = '#120E14', VERM = '#DE0420', BRANCO = '#F8F4ED';
const cv = document.getElementById('c'); let g = cv.getContext('2d', { alpha: false, willReadFrequently: true });
const tela = (w = W, h = H) => { const c = new OffscreenCanvas(w, h); c.x = c.getContext('2d', { willReadFrequently: true }); return c; };
const buf = tela(), b2 = buf.x, soma = tela();
const T = window.TEMPOS, ini = i => T[i][1], fim = i => T[i][2], q = (i, d = .05) => ini(i) - d;
let t = 0, K = null, VEL = 0;                                    // K = plano atual; VEL = maior deslocamento em meio quadro
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, u) => a + (b - a) * u, lin = (a, b, x = t) => cl((x - a) / (b - a));
const out3 = u => 1 - (1 - cl(u)) ** 3, out5 = u => 1 - (1 - cl(u)) ** 5, in3 = u => cl(u) ** 3, io = u => { u = cl(u); return u * u * (3 - 2 * u); };
const ex = u => u <= 0 ? 0 : u >= 1 ? 1 : (1 - 2 ** (-9 * u)) / (1 - 2 ** -9);      // "sobe", "pilha", "corte": pico no começo, cauda longa
const soco = (x, a = .6) => x <= 0 ? 1 + a : 1 + a * (1 - ex(x / .2)) - .032 * Math.sin(Math.PI * cl((x - .09) / .25));   // passa 3% e assenta
const quique = x => { if (x <= 0) return 0; const a = .2; if (x < a) return (x / a) ** 2; const p = (x - a) / .25; return p >= 1 ? 1 : 1 - .22 * 4 * p * (1 - p); };   // "queda": gravidade e quique de 22%
const rnd = (a, b = 0) => { let x = Math.imul((a * 7919 + b * 104729 + 13) | 0, 0x9E3779B1); x ^= x >>> 15; x = Math.imul(x, 0x85EBCA6B); x ^= x >>> 13; x = Math.imul(x, 0xC2B2AE35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
const onda = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return mix(rnd(i, s), rnd(i + 1, s), u) * 2 - 1; };
const MEIO = 1 / 120, anda = px => { px = Math.abs(px); if (px > VEL) VEL = px; };      // obturador de 180 graus a 60 fps
// ---------- arquivos
const IMG = {}, CL = window.CLIPES || {}, CACHE = new Map();
async function carrega(n) { const r = await fetch(n); if (!r.ok) throw new Error('faltou ' + n); return createImageBitmap(await r.blob()); }
async function pega(k, f, max = 26) { if (CACHE.has(k)) { const v = CACHE.get(k); CACHE.delete(k); CACHE.set(k, v); return v; } const v = await f(); CACHE.set(k, v); if (CACHE.size > max) { const o = CACHE.keys().next().value, z = CACHE.get(o); z.close?.(); CACHE.delete(o); } return v; }
const seq = (n, i, N) => { i = cl(Math.round(i), 0, N - 1); const k = `obj/${n}_${String(i).padStart(3, '0')}.webp`; return pega(k, () => carrega(k)); };
const PARADA = new Set(['C12', 'C19', 'C26', 'C27', 'C28', 'C29', 'C36']);
const nq = (id, s) => { const f = Math.floor(s * CL[id].fps), F = window.FALTA; if (F && f > CL[id].n - 1) F[id] = Math.max(F[id] || 0, f + 1); return cl(f, 0, CL[id].n - 1); };   // FALTA: usado pelo modo 'folga' pra achar filmagem que acabaria antes do plano
const quadro = (id, i) => { const k = `clipes/${id}/${String(i + 1).padStart(4, '0')}.jpg`; return pega(k, () => carrega(k)); };
const frente = (id, i) => pega(`F${id}/${i}`, async () => { const c = tela(), im = await quadro(id, i), m = await carrega(`masc/${id}/${String(i + 1).padStart(4, '0')}.webp`); c.x.drawImage(im, 0, 0, W, H); c.x.globalCompositeOperation = 'destination-in'; c.x.imageSmoothingQuality = 'high'; c.x.drawImage(m, 0, 0, W, H); m.close(); return c; });
// ---------- relevo: imagem + profundidade -> paralaxe e luz que corre (WebGL)
const GLC = new OffscreenCanvas(8, 8), gl = GLC.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); let RP; const TX = {};
function glprog(fs) { const s = (ty, x) => { const o = gl.createShader(ty); gl.shaderSource(o, '#version 300 es\n' + x); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }, P = gl.createProgram(); gl.attachShader(P, s(gl.VERTEX_SHADER, 'in vec2 p;out vec2 u;void main(){u=vec2(p.x,-p.y)*.5+.5;gl_Position=vec4(p,0,1);}')); gl.attachShader(P, s(gl.FRAGMENT_SHADER, 'precision highp float;in vec2 u;out vec4 o;' + fs)); gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P); return P; }
{ const B = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, B); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); }
RP = glprog(`uniform sampler2D a,d;uniform vec4 m;uniform vec4 l;void main(){vec2 p=u;for(int i=0;i<5;i++){float z=texture(d,p).r-.45;p=.5+(u-.5)/(1.+m.z*z)+m.xy*z;}
 vec4 c=texture(a,p);vec2 e=vec2(.012,0);vec3 n=normalize(vec3(texture(d,p-e.xy).r-texture(d,p+e.xy).r,texture(d,p-e.yx).r-texture(d,p+e.yx).r,.16));float k=dot(n,normalize(l.xyz));c.rgb*=1.+l.w*(k-.5);c.rgb=min(c.rgb,c.a);if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)c*=m.w;o=c;}`);
function textura(n, im, u) { if (!TX[n]) { TX[n] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, TX[n]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v); } gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, TX[n]); }
// gx, gy: giro (fração da largura); gz: aproximação; luz: [x, y, força]. Calculado uma vez por quadro final, os subquadros reaproveitam
function relevo(n, im, w, h, { gx = 0, gy = 0, gz = 0, luz = [0, 0, 0], borda = 1 }) {
  const f = Math.round(FT * 60); return pega(`R${n}/${f}`, async () => { if (GLC.width !== w || GLC.height !== h) { GLC.width = w; GLC.height = h; } gl.viewport(0, 0, w, h); gl.useProgram(RP); textura(n, im, 0); textura(n + '_p', IMG['z_' + n], 1); gl.uniform1i(gl.getUniformLocation(RP, 'a'), 0); gl.uniform1i(gl.getUniformLocation(RP, 'd'), 1); gl.uniform4f(gl.getUniformLocation(RP, 'm'), gx, gy, gz, borda); gl.uniform4f(gl.getUniformLocation(RP, 'l'), luz[0], luz[1], .8, luz[2]); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); const c = tela(w, h); c.x.drawImage(GLC, 0, 0); return c; });
}
let FT = 0;                                                       // tempo do quadro final
// ---------- câmera. Cada plano diz como entra (corte); o anterior sai na mesma direção
const CORTE = { seco: [0, 0, .05, 0], esq: [420, 0, 0, 0], dir: [-420, 0, 0, 0], cima: [0, 520, 0, 0], baixo: [0, -520, 0, 0], mergulho: [0, 0, -.26, 0], recuo: [0, 0, .42, 0], giro: [-120, -60, -.3, .16], nada: [0, 0, 0, 0] };
const deriva = u => mix(u, out3(u), .6);
function camera(k, o, s = k.s) {
  const u = cl(s / k.D), d = deriva(u), z = o.z || [1.04, 1.11], x = o.x || [0, 0], y = o.y || [0, 0], r = o.r || [0, 0]; const c = { x: mix(x[0], x[1], d), y: mix(y[0], y[1], d), s: mix(z[0], z[1], d), r: mix(r[0], r[1], d) };
  const E = k.ent, p = 1 - ex(s / .3); c.x += E[0] * p; c.y += E[1] * p; c.s *= 1 + E[2] * p; c.r += E[3] * p;
  const m = saida(k, s); c.x += m.x; c.y += m.y; c.s *= m.s; c.r += m.r;
  for (const [a, f] of k.imp) { const v = s + k.a - a; if (v > 0 && v < .6) { const w = Math.exp(-v * 11) * f; c.s *= 1 + .05 * w * Math.cos(v * 34); c.y += 26 * w * Math.sin(v * 52); c.x += 15 * w * Math.sin(v * 43 + 1); } }
  const t2 = k.a + s; c.x += onda(t2 * 1.7, 1) * 3; c.y += onda(t2 * 1.4, 2) * 3; c.r += onda(t2 * .9, 3) * .0018; return c;
}
function saida(k, s) { const S = k.sai, v = in3((s - (k.D - .11)) / .11); return { x: -S[0] * .42 * v, y: -S[1] * .42 * v, s: 1 - S[2] * (S[2] < 0 ? 1.15 : .42) * v, r: -S[3] * .6 * v }; }
function movel(k, o) { const a = camera(k, o), b = camera(k, o, k.s + MEIO); anda(Math.hypot(b.x - a.x, b.y - a.y) + Math.abs(b.s / a.s - 1) * 1000 + Math.abs(b.r - a.r) * 900); return a; }
const poe = (c, px = W / 2, py = H / 2) => { g.translate(W / 2 + c.x, H / 2 + c.y); g.rotate(c.r); g.scale(c.s, c.s); g.translate(-px, -py); };
function foto(k, im, o = {}, c) {                                  // cobre a tela; se a câmera passa da borda, continua espelhado
  c ||= movel(k, o); const s = Math.max(W / im.width, H / im.height), w = im.width * s, h = im.height * s; g.save(); g.globalAlpha = o.a ?? 1; poe(c); g.imageSmoothingQuality = 'medium';
  const fx = Math.abs(c.r) * H * .55, fy = Math.abs(c.r) * W * .55, X = W / 2 - w / 2, Y = H / 2 - h / 2, e = (W / 2 + c.x) / c.s + fx > w / 2 - 1, d = (W / 2 - c.x) / c.s + fx > w / 2 - 1, ci = (H / 2 + c.y) / c.s + fy > h / 2 - 1, ba = (H / 2 - c.y) / c.s + fy > h / 2 - 1;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { if ((i < 0 && !e) || (i > 0 && !d) || (j < 0 && !ci) || (j > 0 && !ba)) continue; g.save(); g.translate(X + i * w + (i ? w : 0), Y + j * h + (j ? h : 0)); g.scale(i ? -1 : 1, j ? -1 : 1); g.drawImage(im, 0, 0, w + .6, h + .6); g.restore(); }
  g.restore(); return c;
}
async function clipe(k, id, o = {}) {                              // filmagem na cadência dela, ou imagem parada em relevo; o.atras pinta entre fundo e assunto
  let im, i = 0; if (PARADA.has(id)) { const b = id === 'C27' ? IMG.C27 : await quadro(id, 0), d = deriva(k.u), G = o.g || [.03, -.03, 0, .16]; im = await relevo(id, b, 900, 1600, { gx: mix(G[0], G[1], d), gy: G[2] * d, gz: mix(0, G[3], d), luz: o.luz ? o.luz(k) : [0, 0, 0] }); }
  else { i = nq(id, (o.s0 || 0) + (o.para ? Math.min(k.s, o.para) : k.s) * (o.v || 1)); im = await quadro(id, i); }
  const c = foto(k, im, o); if (o.cor) duo(o.cor, o.ca ?? 1); if (o.esc) { g.fillStyle = `rgba(10,7,12,${o.esc})`; g.fillRect(0, 0, W, H); }
  if (o.atras) { await o.atras(c); const f = await frente(id, i); foto(k, f, { a: o.fa ?? 1 }, { ...c, s: c.s * (o.fz || 1) }); }
  return c;
}
// ---------- tinta sobre a imagem
const chapa = c => { g.fillStyle = c; g.fillRect(0, 0, W, H); };
function papel(k, o = {}) { return foto(k, IMG.papel, { z: [1.02, 1.07], ...o }); }
function duo(c, a = 1) { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, 0, W, H); g.restore(); }
function vinheta(a = .5, c = '0,0,0') { const v = g.createRadialGradient(W / 2, H * .45, 420, W / 2, H * .48, 1250); v.addColorStop(0, `rgba(${c},0)`); v.addColorStop(1, `rgba(${c},${a})`); g.fillStyle = v; g.fillRect(0, 0, W, H); }
function escurece(y0, y1, a = .6) { const v = g.createLinearGradient(0, y0, 0, y1); v.addColorStop(0, 'rgba(6,4,8,0)'); v.addColorStop(.3, `rgba(6,4,8,${a})`); v.addColorStop(.7, `rgba(6,4,8,${a})`); v.addColorStop(1, 'rgba(6,4,8,0)'); g.fillStyle = v; g.fillRect(0, y0, W, y1 - y0); }
function preto(k) { chapa(TINTA); const v = g.createRadialGradient(W * (.5 + .1 * onda(t * .7, 4)), H * .42, 80, W / 2, H * .45, 1200); v.addColorStop(0, 'rgba(66,50,64,.26)'); v.addColorStop(1, 'rgba(58,46,60,0)'); g.fillStyle = v; g.fillRect(0, 0, W, H); }
function luzR(x, y, r, cor, a) { g.save(); g.globalCompositeOperation = 'screen'; const v = g.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, `rgba(${cor},${a})`); v.addColorStop(.35, `rgba(${cor},${a * .38})`); v.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = v; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
function tarja(x, y, w, h, s = 1, c = TINTA) { g.fillStyle = c; g.beginPath(); const n = 16; for (let i = 0; i <= n; i++) g.lineTo(x + w * i / n, y + (rnd(i, s) - .5) * 5); for (let i = n; i >= 0; i--) g.lineTo(x + w * i / n, y + h + (rnd(i, s + 3) - .5) * 5); g.fill(); }
function borda(y, s, amp, inv = 1) { const p = []; for (let x = -30; x <= W + 30; x += 14) p.push([x, y + onda(x * .012, s) * amp + onda(x * .06, s + 1) * amp * .35 + (rnd(x, s) - .5) * 7]); return inv > 0 ? p : p.reverse(); }
function tira(y0, y1, s, pinta, amp = 26) { const a = borda(y0, s, amp), b = borda(y1, s + 9, amp, -1), P = d => { const c = new Path2D(); a.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1] - d - rnd(i, s) * d)); b.forEach((p, i) => c.lineTo(p[0], p[1] + d + rnd(i, s + 5) * d)); c.closePath(); return c; }; g.save(); g.fillStyle = 'rgba(30,10,10,.28)'; g.translate(0, 12); g.fill(P(9)); g.restore(); g.fillStyle = '#FBF8F3'; g.fill(P(8)); g.save(); g.clip(P(0)); pinta(); g.restore(); }
function fatias(n, s, amp) { b2.setTransform(1, 0, 0, 1, 0, 0); b2.globalAlpha = 1; b2.drawImage(cv, 0, 0); for (let i = 0; i < n; i++) { const y = rnd(i, s) * H | 0, h = 12 + rnd(i, s + 1) * 110 | 0, d = (rnd(i, s + 2) - .5) * amp; g.drawImage(buf, 0, y, W, h, d, y, W, h); } }
function mira(a, c, m, yt, yb) { g.save(); g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = 7; const l = 90; for (const [x, y, sx, sy] of [[m, yt, 1, 1], [W - m, yt, -1, 1], [m, yb, 1, -1], [W - m, yb, -1, -1]]) { g.beginPath(); g.moveTo(x + l * sx, y); g.lineTo(x, y); g.lineTo(x, y + l * sy); g.stroke(); } g.restore(); }
// ---------- texto
const FO = { s: (z, w) => `${w || 800} ${z}px IT`, r: z => `400 ${z}px IS`, i: z => `italic 400 ${z}px IS`, m: (z, w) => `${w || 500} ${z}px monospace` }, LS = { s: -.036, r: -.028, i: -.022, m: 0 };
function fonte(z, o = {}) { const f = o.f || 's'; g.font = FO[f](z, o.wt); g.letterSpacing = (z * (o.ls ?? LS[f])).toFixed(2) + 'px'; }
const larg = (s, z, o) => { fonte(z, o); return g.measureText(s).width; };
const GAP = z => z * .2, APOIO = { wt: 700 };
const quando = i => i == null ? -9 : i < 0 ? -i : ini(i) - .05;    // índice da palavra, null = já está lá, negativo = tempo
let PTS = {};                                                      // posição do ponto final vermelho do último bloco desenhado
// uma palavra. e = estilo de entrada, x0 = segundos desde a entrada
function palavra(s, x, y, z, o, x0) {
  const sy = o.sy || 1, c = o.c || BRANCO, e = o.ent || 'sobe'; if (x0 <= 0) return; const temPt = /\.$/.test(s) && o.pt !== 0, corpo = temPt ? s.slice(0, -1) : s, lw = larg(s, z, o);
  const pinta = (cor) => { g.fillStyle = cor || c; g.fillText(corpo, 0, 0); if (temPt) ponto(corpo, z, sy, o); };
  g.save(); if (o.bl) { g.shadowColor = o.bl; g.shadowBlur = 40; }
  if (e === 'sobe' || e === 'desce') { const n = s.length, lt = .012, dur = .3, D = e === 'sobe' ? 1 : -1, hh = z * sy * 1.12; fonte(z, o);
    if (x0 > dur + n * lt) { g.translate(x, y); g.scale(1, sy); pinta(); } else { g.beginPath(); g.rect(x - z * .1, y - z * sy * .98, lw + z * .24, z * sy * 1.28); g.clip(); for (let j = 0; j < n; j++) { const f = v => hh * D * (1 - ex((v - j * lt) / dur)), dy = f(x0); if (Math.abs(dy) >= hh) continue; anda(dy - f(x0 + MEIO)); const ch = s[j], xx = g.measureText(s.slice(0, j + 1)).width - g.measureText(ch).width; g.save(); g.translate(x + xx, y + dy); g.scale(1, sy); g.fillStyle = ch === '.' && temPt ? (o.pc || VERM) : c; g.fillText(ch, 0, 0); g.restore(); } } }
  else if (e === 'soco') { const f = soco(x0, o.amp), cy = y - z * sy * .36; anda((soco(x0 + MEIO, o.amp) - f) * lw * .5); g.globalAlpha *= cl(x0 / .03 + .3); g.translate(x + lw / 2, cy); g.scale(f, f); g.translate(-lw / 2, y - cy); g.scale(1, sy); pinta(); }
  else if (e === 'lado') { const f = v => 460 * (1 - ex(v / .34)), d = f(x0) * (o.dir || 1); anda(d - f(x0 + MEIO) * (o.dir || 1)); g.globalAlpha *= cl(x0 / .04); g.translate(x + d, y); g.transform(1, 0, d * .0009, sy, 0, 0); pinta(); }
  else if (e === 'cai') { const f = v => -(o.alt || 900) * (1 - quique(v)); anda(f(x0 + MEIO) - f(x0)); g.translate(x, y + f(x0)); g.scale(1, sy); pinta(); }
  else if (e === 'peso') { const p = ex(x0 / .42), w = Math.round(mix(120, o.wt || 850, p)); g.globalAlpha *= cl(x0 / .05); const o2 = { ...o, wt: w }, l2 = larg(s, z, o2); g.translate(x + (lw - l2) / 2, y); g.scale(1, sy); pinta(); }
  else if (e === 'cifra') { fonte(z, o); let xx = 0; const A = 'x7#k9%a4&z3$e1?v8*q'; g.translate(x, y); g.scale(1, sy); for (let j = 0; j < s.length; j++) { const a = j * .016, fe = .1 + j * .032, w = g.measureText(s.slice(0, j + 1)).width - g.measureText(s[j]).width; if (x0 < a) continue; const ok = x0 > fe, ch = ok ? s[j] : A[(rnd(j, Math.floor(x0 * 24)) * A.length) | 0]; g.fillStyle = ok ? c : VERM; g.fillText(ch, w, 0); } }
  else { g.translate(x, y); g.scale(1, sy); pinta(); }
  g.restore();
}
let SOLTO = 0;                                                    // 1 = o ponto já saiu voando, não desenha
function ponto(corpo, z, sy, o) { const x = g.measureText(corpo).width, m = g.getTransform(), r = z * .082, p = m.transformPoint(new DOMPoint(x + z * .135, -r)); if (o.fim) { PTS = { x: p.x, y: p.y, r: r * Math.hypot(m.a, m.b), c: o.pc || VERM }; if (SOLTO) return; } g.fillStyle = o.pc || VERM; g.fillText('.', x, 0); }
// bloco: linhas empilhadas; quando uma linha nova vem, as outras abrem espaço ("pilha"). linha = { p: [[índice, 'texto'], ...], z, cab, ... }
function bloco(L, B = {}) {
  const k = K, xs = B.x ?? W / 2, al = B.al || 'c', cabT = B.cab || 940, M = L.map(l => { let z = l.z; const cab = l.cab || cabT; const w1 = i => l.p.reduce((a, [, s]) => a + larg(s, i, l), 0) + GAP(i) * (l.p.length - 1); const l1 = w1(100) / 100; if (!z) z = cab / l1; z = Math.min(z, cab / l1); const sy = l.sy || 1, t0 = Math.min(...l.p.map(p => quando(p[0]))); return { ...l, z, sy, w: l1 * z, h: z * sy * .74 + (l.gap ?? 34), t0 }; });
  const pil = v => M.map(m => m.t0 < -5 ? 1 : ex((v - m.t0 + .06) / .32)), alt = P => M.reduce((a, m, i) => a + m.h * P[i], 0), P = pil(t), P2 = pil(t + MEIO), tot = alt(P); const top = v => B.topo != null ? B.topo : (B.y ?? 960) - v / 2; anda((alt(P2) - tot) * (B.topo != null ? 1 : .5));
  const s = saida(k, k.s); g.save(); if (!B.solto) { g.translate(W / 2 + s.x * 1.15, H / 2 + s.y * 1.15); g.rotate(s.r); g.scale(s.s, s.s); g.translate(-W / 2, -H / 2); }
  if (B.r) { g.translate(xs, B.y ?? 960); g.rotate(B.r); g.translate(-xs, -(B.y ?? 960)); }
  let y = top(tot); const R = []; M.forEach((m, i) => { const base = y + (m.h - (m.gap ?? 34)); y += m.h * P[i]; if (P[i] <= 0) return; let x = al === 'c' ? xs - m.w / 2 : al === 'r' ? xs - m.w : xs; for (const [j, w] of m.p) { const x0 = t - quando(j), lw = larg(w, m.z, m); if (x0 > 0) { const o = { c: B.c, bl: B.bl, amp: m.p.length > 1 ? .2 : .6, ...m, fim: i === M.length - 1 && B.fim !== 0 }; if (m.fx) { g.save(); m.fx({ x, y: base, z: m.z, lw, s: w, x0, o }); g.restore(); } else palavra(w, x, base, m.z, o, x0); } R.push({ x, y: base, w: lw, z: m.z, s: w }); x += lw + GAP(m.z); } });
  g.restore(); return R;
}
// ---------- pessoa recortada em relevo: gira de leve, luz corre, entra com peso
async function gente(n, cx, base, h, k, o = {}) {
  const im = IMG['p_' + n], s0 = o.s0 ?? k.s, u = deriva(cl(s0 / (o.D || k.D))), G = o.g || [.05, -.045]; const r = await relevo(n, im, im.width, im.height, { gx: mix(G[0], G[1], u), gy: .012 * onda(t * .8, cx | 0), gz: .05 + .1 * u, luz: o.luz || [mix(-1.1, .9, u), -.5, .75], borda: 0 });
  const e = v => 1 - ex(v / .36), f = v => (o.sobe ?? 260) * e(v), s = h / im.height * (1 + .04 * u), dy = f(s0); anda(f(s0 + MEIO) - dy); const m = o.solto ? { x: 0, y: 0, s: 1, r: 0 } : saida(k, k.s);
  g.save(); g.globalAlpha = o.a ?? 1; g.translate(W / 2 + m.x * 1.3, H / 2 + m.y * 1.3); g.scale(m.s ** 1.3, m.s ** 1.3); g.translate(-W / 2, -H / 2); g.translate(cx, base + dy); g.rotate((o.r || 0) + .05 * e(s0) * (o.fx || 1) + onda(t * .7, cx + 3 | 0) * .006); g.scale(s * (o.fx || 1), s); if (o.som) { g.shadowColor = 'rgba(50,22,22,.4)'; g.shadowBlur = 46; g.shadowOffsetX = 24; g.shadowOffsetY = 18; } g.imageSmoothingQuality = 'medium'; g.drawImage(r, -im.width / 2, -im.height + 4); g.restore();
}
// ---------- número da previsão e o ponto que viaja
const NP = n => ({ 9: [70, 330], 10: [70, 330], 11: [70, 330], 12: [70, 330] })[n] || [70, 1370], NZ = 150;
function numero(n, a, b, cor, pc) {                               // rola de baixo como odômetro depois que o ponto pousa
  const x0 = t - a - .1, s = in3(lin(b - .16, b)); if (x0 <= 0 || s >= 1) return; const [x, y] = NP(n), dg = String(n).padStart(2, '0'); g.save(); g.beginPath(); g.rect(x - 20, y - 158, 300, 190); g.clip(); g.translate(x, y); g.scale(.86, 1.25); g.font = FO.r(NZ); g.letterSpacing = '-3px'; let xx = 0;
  for (let i = 0; i < 2; i++) { const f = v => 150 * (1 - ex((v - i * .05) / .34)), d = f(x0) - 160 * s; anda(f(x0 + MEIO) - f(x0)); g.fillStyle = cor; g.fillText(dg[i], xx, d); xx += g.measureText(dg[i]).width; } g.restore();
  if (t > a + VOO) { g.fillStyle = pc; g.globalAlpha = 1 - s; const p = pousoN(n); g.beginPath(); g.arc(p[0], p[1], 11, 0, 7); g.fill(); g.globalAlpha = 1; }
}
const pousoN = n => { const [x, y] = NP(n); g.font = FO.r(NZ); g.letterSpacing = '-3px'; return [x + g.measureText(String(n).padStart(2, '0')).width * .86 + 14, y - 10]; };
const VOO = .17, PARTE = {};                                       // PARTE[n] = de onde o ponto sai pra chegar no número n
function viaja(n, a, c1, c2) {                                     // acelera, atravessa o corte e freia; arco pro lado de fora
  const P = PARTE[n]; if (!P || t < a - VOO - .07 || t >= a + VOO + .14) return; const [x2, y2] = pousoN(n), pos = v => { const u = cl((v - a + VOO) / (2 * VOO)), e = u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, an = -26 * Math.sin(Math.PI * cl((v - a + VOO + .07) / .1)) * (u <= 0 ? 1 : 0), mx = (P.x + x2) / 2 + (P.x > x2 ? 120 : 260), my = Math.min(P.y, y2) - 330; return [(1 - e) ** 2 * P.x + 2 * e * (1 - e) * mx + e * e * x2, (1 - e) ** 2 * P.y + 2 * e * (1 - e) * my + e * e * y2 + an, u]; };
  const p = pos(t), p2 = pos(t + MEIO); anda(Math.hypot(p2[0] - p[0], p2[1] - p[1])); const r = mix(P.r, 11, p[2]) + 17 * Math.sin(Math.PI * p[2]), sq = t > a + VOO ? 1 - .45 * Math.sin(Math.PI * lin(a + VOO, a + VOO + .14)) : 1; g.save(); g.translate(p[0], p[1] + r * (1 - sq)); g.scale(2 - sq, sq); g.fillStyle = p[2] < .5 ? c1 : c2; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore();
}
const GR = [];
function grao(a = .2) { const f = Math.round(FT * 60), p = GR[f % 3]; g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = a; g.fillStyle = p; const x = rnd(f, 71) * 640 | 0, y = rnd(f, 72) * 640 | 0; g.translate(-x, -y); g.fillRect(0, 0, W + 640, H + 640); g.globalCompositeOperation = 'screen'; g.globalAlpha = .03; g.fillRect(0, 0, W + 640, H + 640); g.restore(); }
