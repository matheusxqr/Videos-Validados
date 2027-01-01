---
name: "Dica 1: easing"
description: "Corrige a curva de velocidade de animações em código: entrada, saída, troca de cena, mola e câmera, com números medidos quadro a quadro. Use quando o usuário disser que o movimento está duro, travado, robótico, linear, sem vida, brusco, lento demais, com cara de template ou de IA, ou pedir easing, ease out, curva, mola ou suavizar a animação em Canvas, GSAP, Remotion ou CSS."
example-prompt: "A entrada dos cartões está dura, parece slide. Ajusta o easing."
---

# Dica 1: easing

**Regra em uma frase:** quem entra freia, quem sai acelera e é mais curto, quem muda de lugar arranca rápido e assenta longo.

Resultado esperado: nenhum movimento em linha reta no tempo, chegada sem quique por padrão e algo novo entrando antes de o anterior parar. As 5 regras juntas estão na skill suprema "Motion estilo 5 dicas (suprema)".

Pesquisa com fontes e medições: [references/pesquisa.md](references/pesquisa.md). Módulo com mais curvas, molas e zoom: [scripts/easing.js](scripts/easing.js), teste em [scripts/easing.test.mjs](scripts/easing.test.mjs) (`node easing.test.mjs`).

## Números de partida

Medidos no reel de referência (30 fps, 720x1280):

| Movimento | Duração | Curva | No motor v1 |
|---|---|---|---|
| Bolinha num trilho | 1,16 s (35 q) | ease out cúbico | `E.outCubic` |
| Linha de gráfico desenhando | 1,00 s (30 q) | .45,.15,.14,1 | `E.traca` |
| Painel que cobre a tela | 0,29 s (9 q) | .37,.24,.15,.98 | `E.varre` |
| Tela encolhendo até virar selo | 0,46 s (14 q) | .44,.18,.03,1.06 | `E.encolhe` |
| Letra por letra | passo de ~20 ms | | `T()` |

O painel anda por quadro 62, 157, 216, 131, 72, 42, 24, 12, 4 px: acelera em 3 quadros e freia em 6. Nas trocas de cena o pico de velocidade fica em 25 a 30% do tempo, não no meio.

Pontos de partida para o resto (ajuste no olho):

| Elemento | Duração | Curva ou mola | Amplitude |
|---|---|---|---|
| Palavra | 350 a 450 ms, passo 60 a 90 ms | `bz(.05,.7,.1,1)` | escala 0,85 a 1 |
| Ícone, selo | 350 a 500 ms | `E.outBack` ou mola com quique | escala 0,6 a 1 |
| Cartão | 450 a 600 ms | `E.outQuint` | 20 a 35% da largura |
| Saída de qualquer coisa | 60 a 75% da entrada | `bz(.3,0,.8,.15)` | |
| Câmera lenta | 2 a 5 s | `E.ioSine` | escala 1 a 1,06 |

Quique: zero em texto, dado, câmera e alpha; 0 a 1,5% em cartão; 5 a 10% em ícone, selo e botão.

## Passo a passo numa cena

1. Liste o que se mexe e marque cada item: entra, sai, muda de lugar ou é ambiente.
2. Escolha a curva pela função (tabelas acima). Não use a mesma curva nem a mesma duração em tudo.
3. Entrada com `E.outCubic` ou `E.outQuint`; saída acelerando e mais curta; de A a B com curva assimétrica (`E.traca`).
4. Dispare o próximo quando o atual chegar a 70 a 90% do caminho, sem esperar assentar. Com `E.outCubic`, 90% acontece em 54% do tempo.
5. Curva muito forte (expo, emphasized) pula no primeiro quadro: junte alpha ou motion blur.
6. Posição que vem de várias chaves: use `trilha` sem curva, que passa pelas chaves sem parar em cada uma.

## Receitas no motor v1 (Canvas)

O motor desenha em 720x1280. `P(t,inicio,fim,curva)` devolve o progresso de 0 a 1.

```js
// cartão entra freando, fica, sai acelerando (saída mais curta)
const SAI = bz(.3, 0, .8, .15);
function cenaCartao(t) {
  const entra = P(t, .2, .75, E.outQuint), sai = P(t, 2.4, 2.75, SAI);
  const x = lerp(W + 250, 360, entra) - 700 * sai;
  cartao(cantos(x, 640, 440, 260), 36);
}
```

```js
// ícone com um quique curto; alpha sem quique
function cenaSelo(t) {
  const s = lerp(.6, 1, mola(t - .3, 2.4, .65)); // f em Hz, z = amortecimento (1 = sem passar)
  G(() => neu(360, 640, 90), { s, a: P(t, .3, .45) });
}
```

```js
// quadros-chave sem parar no meio; título com escalonamento pronto do motor
function cenaBola(t) {
  const x = trilha([[0, 120], [.5, 420], [1.1, 560]], t);
  bola(x, 800, 38);
  T(t, 'entra **rápido**', 120, 600, 400, { de: .2 });
}
```

```js
// zoom de câmera lento: interpola a escala em log, senão parece acelerar
function cenaZoom(t) {
  const s = Math.pow(1.06, P(t, 0, 4, E.ioSine));
  G(() => T(t, 'sem pressa', 120, 600, 660, { de: -9 }), { s });
}
```

## Fora do motor v1

- CSS: `animation-timing-function: cubic-bezier(.37,.24,.15,.98)`.
- GSAP: `power2.out` é o cúbico, `power4.out` o quinto; curva medida com `CustomEase.create("varre", "M0,0 C0.37,0.24 0.15,0.98 1,1")`.
- Remotion: `interpolate(frame, [a, b], [x0, x1], {easing: Easing.bezier(.37,.24,.15,.98), extrapolateLeft: "clamp", extrapolateRight: "clamp"})`. Em `spring()`, sempre passe `config`: o padrão (massa 1, rigidez 100, amortecimento 10) passa 16% do ponto.

## Erros comuns

| Sintoma | Causa | Conserto |
|---|---|---|
| Parece slide de apresentação | linear ou `ease` padrão em tudo | curva por função |
| Objeto "bate" e para | ease in numa entrada | ease out |
| Tudo com o mesmo ritmo | mesma duração para texto, painel e trajeto | texto 0,3 s, painel 0,3 s, trajeto de leitura 1 s |
| Tudo quicando | mola com pouco amortecimento | `z` = 1 por padrão, quique só no destaque |
| Pulo no fim | mola cortada antes de assentar | deixe a função rodar além da duração |
| Cena morta depois da freada | nada entra em seguida | sobreponha a próxima entrada ou deriva de 1 a 1,02 |
| Engasga a cada chave | parar e rearrancar em cada keyframe | `trilha` sem curva |
| Treme no fim da freada | posição arredondada para pixel inteiro | desenhar em subpixel |

## Conferência quadro a quadro

- [ ] Na entrada, o passo entre os quadros 1 e 2 é maior que entre os dois últimos.
- [ ] Na saída, o contrário, e ela dura no máximo 75% da entrada.
- [ ] Nenhuma posição ou escala linear (só rotação, progresso e deriva).
- [ ] No último quadro o valor é o alvo (erro menor que 0,5 px).
- [ ] O próximo elemento já começou quando o atual está em 90%.
- [ ] Nenhum trecho de 0,5 s com tudo parado, fora pausa de leitura.
- [ ] Todo texto fica parado e legível por pelo menos 0,6 s antes de sair.
