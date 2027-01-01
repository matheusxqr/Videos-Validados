// node testa.js  -> confere contraste, geometria e repetição. Sem dependência.
const S = require('./sistema.js'), ok = (c, m) => { if (!c) { console.error('FALHOU', m); process.exitCode = 1; } else console.log('ok', m); };
for (const e of [false, true]) {
  const T = S.tema(e);
  for (const f of ['fundo', 'superficie']) for (const [n, c, min] of [['texto', T.texto, 7], ['secundario', S.achata(T.texto, T.sec, T[f]), 4.5], ['verde', T.verde, 4.5], ['acentoTexto', T.acentoTexto, 4.5]]) {
    const r = S.contraste(c, T[f]); ok(r >= min, `${e ? 'escuro' : 'claro'} ${n} em ${f} ${r.toFixed(2)} >= ${min}`);
  }
  const r = S.contraste(T.sobreAcento, T.acento); ok(r >= 4.5, `${e ? 'escuro' : 'claro'} letra do botão ${r.toFixed(2)}`);
}
ok(S.raioDentro(78, 28) === 50 && S.raioDentro(40, 60, 12) === 12, 'raio concêntrico');
const a = S.entraFrase(0), b = S.entraFrase(5); ok(a.alfa === 0 && b.alfa === 1 && b.dy === 0, 'frase começa em 0 e para');
let ant = -1, sobe = true; for (let t = 0; t < 2.2; t += 1 / 240) { const v = S.entraFrase(t).alfa; if (v < ant) sobe = false; ant = v; } ok(sobe, 'opacidade nunca volta');
const p = { x: 0, y: 0, w: 100, h: 100, r: 50 }, q = { x: 0, y: -600, w: 500, h: 700, r: 60 }, z = S.brota(p, q, 1); ok(z.w === 500 && z.desfoque === 0 && z.escalaTexto === 1, 'painel assenta');
const grava = t => { const l = [], c = new Proxy({ globalAlpha: 1 }, { get: (o, k) => k in o ? o[k] : (...v) => { l.push(k + v.join()); }, set: (o, k, v) => { l.push(k + '=' + v); if (/NaN|undefined/.test(String(v))) ok(false, 'NaN em ' + k); o[k] = v; return true; } }); c.getTransform = () => ({ a: 1, b: 0 }); S.recibo(c, { y: 400, titulo: 'x', linhas: [['a', 'b']], total: ['c', 'd'] }, S.tema(), t); return l.join('|'); };
ok(grava(0.37) === grava(0.37) && !/NaN/.test(grava(0.37)), 'mesmo t, mesmo quadro, sem NaN');
