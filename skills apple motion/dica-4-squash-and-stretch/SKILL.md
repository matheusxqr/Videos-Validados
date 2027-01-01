---
name: "Dica 4: squash and stretch"
description: "Dá peso e material a objetos animados: estica na velocidade, amassa no contato e assenta numa mola, sem mudar o volume. Use quando o usuário disser que a animação está sem peso, dura, flutuando, leve demais, parece figurinha colada, a bola não quica direito, o impacto não bate ou o botão não responde ao clique, ou pedir squash, stretch, quique, bounce, elástico ou amassar e esticar."
example-prompt: "A bola cai e para, sem peso nenhum. Faz ela quicar de verdade."
---

# Dica 4: squash and stretch

**Regra em uma frase:** estica quando corre, amassa só no contato, volta numa mola, com a base presa no piso e um eixo compensando o outro.

Resultado esperado: o objeto pesa, o material se entende e a interface não vira gelatina. As 5 regras juntas estão na skill suprema "Motion estilo 5 dicas (suprema)".

Pesquisa com fontes e medições: [references/pesquisa.md](references/pesquisa.md). Módulo com bola, materiais, antecipação e esfera: [scripts/squash.js](scripts/squash.js), teste em [scripts/squash.test.mjs](scripts/squash.test.mjs) (`node squash.test.mjs`). O desenho do módulo só foi testado com contexto falso.

## Números de partida

Medidos no reel (30 fps, px de 720x1280, os mesmos do motor v1):

| Gesto | Tempo | Forma |
|---|---|---|
| Queda | gravidade ~10000 px/s² | alonga aos poucos, altura sobre largura até ~2,1 no último quadro |
| Contato | troca em 1 quadro, fica preso ~7 q | largura 1,35, altura 0,69 |
| Recuperação | mola ω 14 rad/s, amortecimento 0,38 (no motor: `mola(u, 2.23, .38)`) | passa do ponto e volta |
| Antecipação | 0,27 s | altura 0,87, largura 1,09, sobe 0,17 do diâmetro |
| Título que amassa ao entrar | ~0,67 s, `mola(u, 1.64, .38)` | entra em largura 1,45, passa por 0,86 |
| Cartão que leva pancada | desce em 1 quadro, assenta em 0,5 s | desce 34 px, amortecimento 0,31 |
| Clique em cartão | 3 q descendo, 3 q voltando | escala 0,91 |
| Anel de impacto | 0,5 a 0,7 s | elipse chata, altura 14 a 16% da largura |

Por material (ponto de partida, fora borracha e texto):

| Material | Altura mínima | Mola (ω, amortecimento) |
|---|---|---|
| Gelatina | 0,70 | 16, 0,18 |
| Borracha | 0,65 | 14, 0,38 |
| Bola dura | 0,90 | 30, 0,60 |
| Cartão de interface | 0,95 | 22, 0,65 |
| Metal e vidro | 0,98 a 1 | peso pelo som, sombra e superfície que reage |

`f` do motor é ω dividido por 6,283. Forma chapada: `sx = 1/sy`. Bola 3D amassada: `sx = sy^-0,7`.

## Passo a passo numa cena

1. Escolha um herói por cena; só ele deforma muito (30 a 50%).
2. Acerte o tempo antes da forma: queda quadrática, subida desacelerando, cada quique com altura menor (restituição² da anterior).
3. Se o disparo não tem causa externa, ponha antecipação de 6 a 10 q.
4. No contato, amasse com a base no piso: `centroY = chao - R * sy`.
5. Faça o alvo reagir (cartão desce, letra afunda), mais anel e sombra. Câmera não treme.
6. Use o mesmo instante do impacto para o som.

## Receitas no motor v1 (Canvas)

```js
// bola: queda, contato, mola. Base sempre no piso
const CHAO = 900, R = 64, H0 = 400, TI = Math.sqrt(2 * H0 / 10000); // ~0,28 s
function cenaBola(t) {
  let sy, y;
  if (t < TI) { sy = 1 + .42 * (t / TI) ** 2; y = CHAO - R * sy - H0 * (1 - (t / TI) ** 2); }
  else { sy = lerp(.69, 1, mola(t - TI, 2.23, .38)); y = CHAO - R * sy; }
  bola(360, y, R, { sx: Math.pow(sy, -.8), sy });
  const d = t - TI;
  if (d > 0 && d < .6) anel(360, CHAO, lerp(1.9, 5, E.outCubic(d / .6)) * R, `rgba(90,110,173,${.5 * (1 - d / .6)})`, 3, .15);
}
```

```js
// título que amassa ao entrar, preso na linha de base
function cenaTitulo(t) {
  const u = t - .2, sy = lerp(.45, 1, mola(u, 1.64, .38)), sx = 1 + .8 * (1 - sy);
  G(() => T(t, '**squash**', 110, 610, 640, { ent: 'nada' }), { sx, sy, cy: 640, a: clamp(u / .1) });
}
```

```js
// cartão leva a pancada no quadro do impacto (TI da bola)
function cenaPancada(t, ti = .28) {
  const r = t < ti ? 0 : 1 - mola(t - ti, 2.23, .31);
  G(() => cartao(cantos(360, 1000, 520, 200), 36), { y: 34 * r, r: 2 * r });
}
```

```js
// clique: desce em 0,1 s e volta em 0,1 s
function cenaClique(t, cl = .5) {
  const ap = t < cl ? inv(cl - .1, cl, t) : 1 - inv(cl, cl + .1, t);
  G(() => cartao(cantos(360, 640, 400, 200), 36), { s: 1 - .09 * ap });
}
```

Movimento em diagonal: estique no eixo da velocidade. No motor, `G` com `r` gira o brilho junto; `transformar` de `squash.js` gira, escala e desgira.

## Fora do motor v1

- GSAP: `CustomBounce` cria a curva da posição e a do squash; exemplo com `scaleX 1.4, scaleY 0.6` e origem na base.
- Remotion e Motion: `stiffness = ω²`, `damping = 2 * amortecimento * ω`, massa 1 (borracha: 196 e 10,6).
- CSS: `transform-origin: 50% 100%` e `scale(sx, sy)` nos keyframes.
- Interface de produto: só escala uniforme de 0,97 em botão, 125 a 160 ms; texto de leitura e logo sem deformar.

## Erros comuns

| Sintoma | Causa | Conserto |
|---|---|---|
| Objeto pulsa e não pesa | escala uniforme | sx e sy em sentidos opostos |
| Parece encolher | só um eixo muda | compensar o outro |
| Flutua ou fura o piso | escala pelo centro | âncora na base |
| Borracha esticada a queda inteira | stretch fixo | proporcional à velocidade |
| Queda sem força | ease in e out ou linear | ease in caindo, ease out subindo |
| Quique infinito e igual | sem perda | altura menor a cada vez, parar abaixo de 4% do diâmetro |
| Cara infantil | tudo quica, amortecimento baixo | um herói, resto acima de 0,6 |
| Mingau | stretch máximo mais motion blur máximo | reduzir um dos dois |

## Conferência quadro a quadro

- [ ] No amasso máximo, largura vezes altura (relativas) entre 0,8 e 1,05.
- [ ] A base fica no piso (até 2 px) em todos os quadros do contato.
- [ ] No topo do arco a bola é redonda; a mais alongada é a do último quadro antes do contato.
- [ ] Pelo menos 1 quadro claramente amassado.
- [ ] Brilho no mesmo canto em todos os quadros.
- [ ] Som no mesmo quadro do amasso, nunca antes.
- [ ] No quadro final, sx = sy = 1.
