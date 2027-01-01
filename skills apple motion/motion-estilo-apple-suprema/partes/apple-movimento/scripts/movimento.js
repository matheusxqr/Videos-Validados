// movimento.js: molas da Apple como função pura do tempo (segundos). Sem estado, sem bibliotecas.
// Parâmetros iguais aos do SwiftUI: dur = duração percebida (s), bounce de -1 (exclusive) a 1.
// Equivalência: dur = "response"; bounce = 1 - "damping" (damping 80% = bounce 0.2).
const TAU = Math.PI * 2;
const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mistura = (a, b, p) => a + (b - a) * p;

function fisica({ dur, bounce = 0 }) {               // pra usar em biblioteca que pede massa/rigidez/atrito
  const w = TAU / dur, z = bounce >= 0 ? 1 - bounce : 1 / (1 + bounce);
  return { mass: 1, stiffness: w * w, damping: 2 * z * w, w, z };
}

// Posição e velocidade exatas no tempo t. v0 em unidades por segundo (px/s se de/para em px).
function mola(t, de, para, preset, v0 = 0) {
  if (t <= 0) return { x: de, v: v0 };
  const { w, z } = fisica(preset), d0 = de - para;
  if (Math.abs(z - 1) < 1e-6) {                      // bounce 0: reta x exponencial
    const b = v0 + w * d0, e = Math.exp(-w * t);
    return { x: para + (d0 + b * t) * e, v: (b - w * (d0 + b * t)) * e };
  }
  if (z < 1) {                                       // bounce > 0: seno x exponencial
    const a = z * w, wd = w * Math.sqrt(1 - z * z), b = (v0 + a * d0) / wd;
    const e = Math.exp(-a * t), c = Math.cos(wd * t), s = Math.sin(wd * t);
    return { x: para + e * (d0 * c + b * s), v: e * ((b * wd - a * d0) * c - (d0 * wd + a * b) * s) };
  }
  const q = Math.sqrt(z * z - 1), r1 = -w * (z - q), r2 = -w * (z + q); // bounce < 0: duas exponenciais
  const c2 = (v0 - r1 * d0) / (r2 - r1), c1 = d0 - c2, e1 = Math.exp(r1 * t), e2 = Math.exp(r2 * t);
  return { x: para + c1 * e1 + c2 * e2, v: c1 * r1 * e1 + c2 * r2 * e2 };
}
const p01 = (t, preset) => mola(t, 0, 1, preset).x;   // progresso 0..1 (passa de 1 se houver bounce)

// Alvo que muda no meio: cada alvo novo herda posição E velocidade. alvos em ordem de tempo.
// trilha(t, 1920, [{t:0, para:900, m:PAPEL.cartao}, {t:.3, para:400, m:PAPEL.cartao}])
function trilha(t, inicial, alvos, v0 = 0) {
  let s = { x: inicial, v: v0 };
  for (let i = 0; i < alvos.length; i++) {
    const a = alvos[i];
    if (t < a.t) break;
    const fim = i + 1 < alvos.length ? Math.min(t, alvos[i + 1].t) : t;
    s = mola(fim - a.t, s.x, a.para, a.m, s.v);
  }
  return s;
}

// Onde a coisa pararia se fosse solta com velocidade v (unid/s), com o atrito da rolagem do iOS.
const projeta = (v, taxa = 0.998) => (v / 1000) * taxa / (1 - taxa);
const alvoMaisPerto = (x, v, alvos, taxa) => {
  const p = x + projeta(v, taxa);
  return alvos.reduce((m, a) => (Math.abs(a - p) < Math.abs(m - p) ? a : m));
};

// Passagem de velocidade no corte: a cena B começa andando na velocidade em que a A foi cortada.
// Devolve o deslocamento de entrada da cena B (vai a 0). recuo = de onde ela vem.
const emenda = (tB, vA, recuo, m) => mola(tB, recuo, 0, m, vA);
// Menor recuo pra emenda com bounce 0 não passar do ponto final.
const recuoMinimo = (vA, m) => Math.abs(vA) * m.dur / TAU;
// Alvo de saída: a borda é cruzada em 80% do caminho, então a cauda lenta acontece fora do quadro.
const alvoSaida = (de, foraEm) => de + (foraEm - de) / 0.8;
// Quantas subamostras de desfoque pro rastro não virar cópia fantasma (1 a cada 4 px, teto 32).
const amostras = (v, fps = 60) => Math.min(32, Math.max(1, Math.ceil(rastro(v, fps) / 4)));

// Estica na direção do movimento, com a área preservada. v em px/s, tam = tamanho em px nessa direção.
function estica(v, tam, { max = 0.06, fps = 60 } = {}) {
  const s = 1 + max * limita(Math.abs(v) / fps / tam);
  return { ao_longo: s, atraves: 1 / s };
}
// Rastro do desfoque em px (obturador 180 = meio quadro) e se o passo por quadro pisca sem desfoque.
const rastro = (v, fps = 60, obturador = 180) => Math.abs(v) / fps * obturador / 360;
const pisca = (v, tam, fps = 60) => Math.abs(v) / fps >= tam;

// Quanto passa do alvo (0..1) e quando o erro fica pra sempre abaixo de eps (partindo do repouso).
const passaDoAlvo = ({ bounce = 0 }) => bounce <= 0 ? 0 : bounce >= 1 ? 1 : Math.exp(-Math.PI * (1 - bounce) / Math.sqrt(1 - (1 - bounce) ** 2));
function assenta(preset, eps = 0.01) {
  let ult = 0; const passo = preset.dur / 1000;
  for (let i = 0; i <= 20000; i++) if (Math.abs(1 - p01(i * passo, preset)) > eps) ult = i;
  return (ult + 1) * passo;
}

// Um retângulo vira outro. A = de, B = para: {x, y, w, h, r}, x e y no canto. Tamanho e centro têm molas próprias.
// Abrindo: a mesma mola nos dois. Fechando: centro com dur 1.5x maior (medido no iPhone: 0.33 e 0.50 s).
function vira(t, A, B, mTam, mCentro = mTam) {
  const p = p01(t, mTam), q = p01(t, mCentro), w = Math.max(1, mistura(A.w, B.w, p)), h = Math.max(1, mistura(A.h, B.h, p));
  const cx = mistura(A.x + A.w / 2, B.x + B.w / 2, q), cy = mistura(A.y + A.h / 2, B.y + B.h / 2, q);
  return { x: cx - w / 2, y: cy - h / 2, w, h, r: Math.max(0, Math.min(w / 2, h / 2, mistura(A.r, B.r, limita(p)))),
    sai: 1 - limita(p / 0.35), entra: limita((p - 0.15) / 0.35) };  // opacidade do conteúdo velho e do novo
}
const maisLenta = (m, k = 1.5) => ({ dur: m.dur * k, bounce: m.bounce });

// Papéis pra vídeo 1080x1920 a 60 fps. Só dur e bounce; o deslocamento é da cena.
const PAPEL = {
  toque:    { dur: 0.15, bounce: 0.14 }, // botão afundando, cursor (interactiveSpring da Apple)
  saida:    { dur: 0.45, bounce: 0 },    // mira além da borda
  texto:    { dur: 0.55, bounce: 0 },    // palavra ou linha entrando
  cartao:   { dur: 0.60, bounce: 0 },    // cartão, janela, celular, lista
  jogado:   { dur: 0.50, bounce: 0.20 }, // cartão solto por um gesto ou cursor (80% de damping)
  destaque: { dur: 0.50, bounce: 0.15 }, // pílula, selo, confirmação ("snappy")
  forma:    { dur: 0.70, bounce: 0 },    // um elemento vira outro (zoom de cartão pra tela)
  camera:   { dur: 1.10, bounce: 0 },    // mundo inteiro andando
  sombra:   { dur: 0.60, bounce: 0 },    // sombra e opacidade nunca quicam
};
const MOV = { fisica, mola, p01, trilha, projeta, alvoMaisPerto, emenda, recuoMinimo, alvoSaida, vira, maisLenta, amostras, estica, rastro, pisca, passaDoAlvo, assenta, PAPEL, limita, mistura };
if (typeof module !== 'undefined') module.exports = MOV; else window.MOV = MOV;
