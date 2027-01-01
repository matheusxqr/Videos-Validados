'use strict';
// Transforma os eventos da animação em marcas de som (cues.json). Tudo é conta pura: mesmo evento, mesma marca.
// Tempo em segundos. `t` da marca = instante do IMPACTO (o mixa.py recua o arquivo até o pico cair ali).

// Curvas: usa a MESMA função do desenho, senão o pico do som sai do lugar.
const outExpo = u => u >= 1 ? 1 : (1 - Math.pow(2, -10 * u)) / (1 - Math.pow(2, -10));
const outCubic = u => 1 - Math.pow(1 - u, 3);
const inOutCubic = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;

// Fração (0 a 1) em que a curva anda mais rápido: é onde o ar faz barulho.
function velMax(curva, n = 400) {
  let m = -1, em = 0;
  for (let i = 0; i < n; i++) { const v = Math.abs(curva((i + 1) / n) - curva(i / n)); if (v > m + 1e-9) { m = v; em = (i + .5) / n; } }
  return em;
}
// Fração em que a curva já percorreu `p` do caminho: é onde o cartão "encosta" pro olho.
function chegou(curva, p = .97, n = 1000) { for (let i = 0; i <= n; i++) if (curva(i / n) >= p) return i / n; return 1; }

// evento.tipo -> sons que servem, em rodízio (nunca o mesmo arquivo duas vezes seguidas), ganho e onde bate.
// onde: 'inicio' (toque), 'vel' (velocidade máxima), 'chega' (encosta), 'meio'
const MAPA = {
  texto_sobe:   { sons: ['texto_sobe_1', 'texto_sobe_2'], g: -17, onde: 'vel' },
  texto_desce:  { sons: ['texto_desce'], g: -17, onde: 'vel' },
  palavra:      { sons: ['palavra_toque_1', 'palavra_toque_2'], g: -18, onde: 'inicio' },
  cartao:       { sons: ['cartao_chega_1', 'cartao_chega_2'], g: -13, onde: 'chega' },
  lista:        { sons: ['palavra_toque_2', 'tique_contador_3', 'palavra_toque_1'], g: -19, onde: 'chega' },
  clique:       { sons: ['clique_mouse_1', 'clique_mouse_2'], g: -11, onde: 'inicio' },
  selecao:      { sons: ['selecao_arrasta'], g: -18, onde: 'meio' },
  pilula:       { sons: ['pilula_encaixa'], g: -14, onde: 'chega' },
  janela:       { sons: ['janela_abre'], g: -14, onde: 'chega' },
  notificacao:  { sons: ['notificacao_macia'], g: -11, onde: 'chega' },
  contador_fim: { sons: ['contador_fim'], g: -12, onde: 'inicio' },
  troca_cena:   { sons: ['varredura_suave_1', 'varredura_suave_2'], g: -15, onde: 'vel' },
  heroi:        { sons: ['grave_chegada'], g: -7, onde: 'chega' },
};
const PRIORIDADE = { heroi: 9, clique: 8, notificacao: 7, contador_fim: 7, cartao: 6, pilula: 5, janela: 5, troca_cena: 4, texto_sobe: 3, texto_desce: 3, selecao: 3, lista: 2, palavra: 1, tique: 0 };

const prende = (v, a, b) => Math.min(b, Math.max(a, v));

// eventos: [{ tipo, t0, dur, curva, x (centro na tela, px), ganho (ajuste em dB), mudo }]
function cuesDaCena(eventos, { largura = 1080, junta = .06, porSegundo = 3 } = {}) {
  const usados = {}, marcas = [];
  for (const e of [...eventos].sort((a, b) => a.t0 - b.t0)) {
    if (e.mudo) continue;
    const m = MAPA[e.tipo]; if (!m) throw new Error('tipo sem som: ' + e.tipo);
    const c = e.curva || outExpo, d = e.dur || 0;
    const f = m.onde === 'vel' ? velMax(c) : m.onde === 'chega' ? chegou(c) : m.onde === 'meio' ? .5 : 0;
    // curva que já sai no máximo (outExpo): o pico do ar espera 80 ms, senão se ouve antes de ver mexer
    const atraso = m.onde === 'vel' ? Math.max(d * f, .08) : d * f;
    marcas.push({ t: e.t0 + atraso, tipo: e.tipo, x: e.x, ganho: m.g + (e.ganho || 0) });
  }
  marcas.sort((a, b) => a.t - b.t);
  // 1) dois ataques a menos de 60 ms viram um só: fica o mais importante
  const sozinhas = [];
  for (const k of marcas) {
    const u = sozinhas[sozinhas.length - 1];
    if (u && k.t - u.t < junta) { if (PRIORIDADE[k.tipo] > PRIORIDADE[u.tipo]) sozinhas[sozinhas.length - 1] = k; } else sozinhas.push(k);
  }
  // 2) no máximo `porSegundo` marcas em qualquer janela de 1 s: sai a menos importante
  let i = 0;
  while (i < sozinhas.length) {
    const jan = sozinhas.filter(k => k.t >= sozinhas[i].t && k.t < sozinhas[i].t + 1);
    if (jan.length <= porSegundo) { i++; continue; }
    const fora = jan.reduce((a, b) => PRIORIDADE[b.tipo] <= PRIORIDADE[a.tipo] ? b : a);
    sozinhas.splice(sozinhas.indexOf(fora), 1);
  }
  return sozinhas.map(k => {
    const s = MAPA[k.tipo].sons, n = usados[k.tipo] = (usados[k.tipo] ?? -1) + 1;
    const pan = k.x === undefined ? 0 : prende((k.x / largura - .5) * .8, -.4, .4);
    return { t: +k.t.toFixed(4), som: s[n % s.length], ganho_db: +k.ganho.toFixed(1), pan: +pan.toFixed(2), evento: k.tipo };
  });
}

// Contador: um tique cada vez que o número anda, com intervalo mínimo, e as notas de chegada no fim.
// A última nota (pico do arquivo) cai exatamente quando o número final aparece.
function cuesContador({ t0, dur, de = 0, ate, curva = outCubic, minimo = .085, ganho = -20 }) {
  const out = [], n = Math.round(dur * 240); let ult = -1, k = 0, antes = de;
  for (let i = 1; i <= n; i++) {
    const u = i / n, v = Math.round(de + (ate - de) * curva(u)), t = t0 + u * dur;
    if (v !== antes && t - ult >= minimo && t < t0 + dur - .16) {
      out.push({ t: +t.toFixed(4), som: 'tique_contador_' + (k++ % 3 + 1), ganho_db: +(ganho - 3 * u).toFixed(1), pan: 0, evento: 'tique ' + v }); ult = t;
    }
    antes = v;
  }
  out.push({ t: +(t0 + dur * chegouValor(de, ate, curva)).toFixed(4), som: 'contador_fim', ganho_db: -12, pan: 0, evento: 'contador_fim' });
  return out;
}
function chegouValor(de, ate, curva, n = 2000) { for (let i = 0; i <= n; i++) if (Math.round(de + (ate - de) * curva(i / n)) === ate) return i / n; return 1; }

// Batida: fase = segundo da primeira batida. Só puxa pra batida o que já caía perto (não estica cena à força).
const batida = (n, bpm, fase = 0) => fase + n * 60 / bpm;
function encaixa(t, bpm, fase = 0, folga = .10) {
  const b = batida(Math.round((t - fase) * bpm / 60), bpm, fase); return Math.abs(b - t) <= folga ? b : t;
}
// Em que t0 começar pra o impacto (e não o começo) cair na batida.
function comecaPara(tImpacto, dur, curva, onde = 'chega') { return tImpacto - (onde === 'vel' ? Math.max(dur * velMax(curva), .08) : dur * chegou(curva)); }

if (typeof module !== 'undefined') module.exports = { outExpo, outCubic, inOutCubic, velMax, chegou, MAPA, cuesDaCena, cuesContador, batida, encaixa, comecaPara };
