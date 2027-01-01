// node teste.js : roda tudo num ctx falso, 4 temas, k de 0 a 1 e um pouco fora; acusa NaN, save/restore solto e quadro nao repetivel
const C = require('./componentes.js'), S = require('./amostra.js');
function falso(reg) {
  let prof = 0; const pilha = []; const st = { globalAlpha: 1, letterSpacing: '0px', fontVariantNumeric: 'normal' };
  return new Proxy(st, {
    has: () => true,
    get(t, n) {
      if (n === '_prof') return prof;
      if (n in t) return t[n];
      if (n === 'getTransform') return () => ({ a: 1, b: 0 });
      return (...a) => {
        for (const v of a) if (typeof v === 'number' && !Number.isFinite(v)) throw new Error(`NaN em ${String(n)}(${a})`);
        if (n === 'arc' && a[2] < 0) throw new Error('raio negativo');
        reg.push(n + a.join());
        if (n === 'save') { prof++; pilha.push({ ...t }); }
        if (n === 'restore') { prof--; Object.assign(t, pilha.pop()); }
        if (n === 'measureText') return { width: a[0].length * 0.55 * parseFloat(t.font.split(' ')[1]) };
        if (n === 'createLinearGradient') return { addColorStop() {} };
      };
    },
    set(t, n, v) { if (typeof v === 'number' && !Number.isFinite(v) || /NaN|undefined/.test(String(v))) throw new Error(`valor ruim em ${n}: ${v}`); t[n] = v; reg.push(n + v); return true; },
  });
}
let n = 0;
for (const nome of ['claro', 'escuro', 'luneta', 'lunetaEscuro']) for (const p of [0, 0.001, 0.13, 0.5, 0.87, 1]) for (const f of ['desenha', 'desenha2']) {
  const r = [0, 1].map(() => { const g = [], x = falso(g); S[f](x, C, C.tema(nome), 0, 0, p); if (x._prof) throw new Error('save/restore solto'); return g.join('|'); });
  if (r[0] !== r[1]) throw new Error('nao repetivel'); n++;
}
const T = C.tema('luneta'), x = falso([]);
for (const i of Object.keys(C.ICONES)) C.icone(x, i, 0, 0, 24, '#000');
for (const k of [-0.05, 1.08]) { C.interruptor(x, { x: 0, y: 0, k }, T); C.botao(x, { x: 0, y: 0, texto: 'a', k }, T); C.notificacao(x, { x: 0, y: 0, k, titulo: 'a' }, T); C.folha(x, { x: 0, y: 0, w: 900, h: 1500, k }, T); C.balaoChat(x, { x: 0, y: 0, k, texto: 'oi' }, T); }
C.alerta(x, { x: 0, y: 0, titulo: 'a', texto: 'b' }, T);
const ok = (c, m) => { if (!c) throw new Error(m); };
for (const [a, m, d] of [[2024, 2, 29], [2026, 12, 29], [2027, 1, 1]]) ok(C.diaSemana(a, m, d) === new Date(Date.UTC(a, m - 1, d)).getUTCDay(), 'dia da semana');
ok(Math.abs(C.mola(2) - 1) < 1e-3 && C.mola(0) === 0, 'mola'); ok(C.tema('lunetaEscuro').sobreAcento !== '#ffffff', 'contraste');
let pico = 0, tp = 0; for (let t = 0; t < 1; t += 0.001) if (C.mola(t) > pico) { pico = C.mola(t); tp = t; }
for (const n2 of ['luneta', 'lunetaEscuro']) { const q = C.tema(n2); console.log(n2, 'contraste texto/acento', C.contraste(q.acento, q.sobreAcento).toFixed(2)); }
console.log(`ok: ${n} quadros, ${Object.keys(C.ICONES).length} icones; mola padrao passa ${((pico - 1) * 100).toFixed(1)}% em ${tp.toFixed(3)} s`);
