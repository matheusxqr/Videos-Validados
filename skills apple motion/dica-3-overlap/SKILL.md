---
name: "Dica 3: overlap"
description: "Faz as animações se sobreporem: o próximo entra antes de o anterior parar, com escalonamento, partes que atrasam, transições que ligam cenas e fundo que nunca morre. Use quando o usuário disser que o vídeo está travado, em fila, um de cada vez, com buracos, tela parada ou vazia entre cenas, corte seco, tudo entrando junto, sem fluidez ou sem vida, ou pedir overlap, stagger ou follow through."
example-prompt: "Cada cena espera a outra acabar e a tela fica morta. Encadeia melhor."
---

# Dica 3: overlap

**Regra em uma frase:** a próxima coisa começa enquanto a anterior ainda assenta, com um só foco forte por vez.

Resultado esperado: nenhuma fila e nenhuma tela vazia, ordem de leitura clara e movimento ligado à fala. As 5 regras juntas estão na skill suprema "Motion estilo 5 dicas (suprema)".

Pesquisa com fontes e medições: [references/pesquisa.md](references/pesquisa.md). Módulo com cronograma, stagger, texto, ambiente e transições: [scripts/overlap.js](scripts/overlap.js), teste em [scripts/overlap.test.mjs](scripts/overlap.test.mjs) (`node overlap.test.mjs`). O desenho do módulo só foi testado com contexto falso.

## Números de partida

Medidos no reel (30 fps):

| O quê | Valor |
|---|---|
| Atraso entre letras | 17 a 27 ms; cada letra leva 130 a 200 ms para aparecer |
| Linhas de lista narradas | uma a cada 230 a 300 ms (7 a 9 q), ~12 q de entrada cada |
| Quadros com as duas cenas | 3 a 10, conforme a transição |
| Antecedência da troca sobre a fala | 0 a 0,3 s |
| Espera entre picos de movimento | mediana 0,55 s, no máximo 1,33 s |
| Demora entre duas palavras que se cruzam | 9 a 11 q |

Ponto de partida (a ajustar): sobreposição de 4 q (133 ms), saída de 8 q, entrada de 10 q. Conteúdo de cartão começa 120 ms depois do cartão e segue a cada 70 ms. Lista longa: `passo = min(passo, 0,5 s / (n - 1))`.

| Transição | Duração (q a 30 fps) | Quadros com as duas cenas |
|---|---|---|
| Texto sobe e desfoca, novo entra | 6 a 8 | 3 a 6 |
| Painel escuro sobe ou entra de lado | 8 a 10 | 3 a 4 |
| Wipe de cor | 9 a 10 | 2 a 3 |
| Cartão entra com o texto ainda cheio | 9 a 10 | 9 a 10 |
| Cena encolhe e vira selo | 10 | a transição toda |

Ambiente, em px do motor (720): cartão parado anda no máximo ~6 px/s, esferas desfocadas na frente ~50 px/s, zoom lento de 1 a 3% por segundo em texto parado. O `overlap.js` usa px de 1080: divida por 1,5 no motor v1.

## Passo a passo numa cena

1. Escreva os tempos num só lugar (cenas e eventos); imagem e som saem dele.
2. Ordem dentro da cena: contêiner, depois título, depois detalhes.
3. Comece cada entrada entre 30 e 70% da anterior.
4. Na troca, a cena nova começa antes de a velha sumir: os intervalos de `cena(a, b, fn)` se cruzam.
5. Escolha o que liga as duas cenas: painel, wipe, objeto que continua ou a tela que encolhe.
6. Ponha deriva lenta no que está parado e confira que nada acima de 0,8 s fica sem evento novo.
7. Com narração, a troca começa antes da frase e a palavra pousa quando é falada.

## Receitas no motor v1 (Canvas)

```js
// cartão, depois título, depois linhas: cada um começa com o anterior ainda andando
function cenaLista(t) {
  const k = 1 - P(t, 0, .4, E.outQuint);
  cartao(cantos(360 + 350 * k, 700, 560, 520), 36);
  T(t, 'três **passos**', 130, 590, 560, { de: .12 });
  const linhas = ['abre', 'ajusta', 'publica'], passo = Math.min(.25, .5 / (linhas.length - 1));
  linhas.forEach((l, i) => T(t, l, 220, 500, 690 + 100 * i, { de: .3 + i * passo, ent: 'dir' }));
}
```

```js
// troca de cena: intervalos cruzados em main.js, a de baixo sobe por cima com arco
function telaA(t) { fundo('luz'); T(t, 'um entra', 140, 580, 640, { ate: 1.9 }); }
function telaB(t) { fundo('noite'); T(t, 'antes', 200, 520, 640, { de: 2.05, tema: 'noite' }); }
cena(0, 2.2, telaA);
cena(1.95, 4, t => entraCena(() => telaB(t), P(t, 1.95, 2.24, E.varre), 'baixo', 0, { arco: 46, par: 0 }));
```

```js
// a cena inteira encolhe até virar um selo da próxima
function trocaSelo(t, velha) {
  fundo('luz');
  encolheCena(velha, P(t, 0, .46, E.encolhe), [360, 300, 120, 120, 60], { fundo: 'azul' });
}
```

```js
// ambiente: nada parado; período diferente por camada
function fundoVivo(t) {
  const flutua = (amp, per, fase) => amp * Math.sin(TAU * t / per + fase);
  bola(120 + flutua(40, 5, 0), 300 + flutua(20, 5, 1), 46, { cor: 'rgba(60,140,255,.35)' });
  G(() => cartao(cantos(360, 700, 480, 300), 36), { x: flutua(4, 4.5, 2), y: flutua(3, 4.5, 3) });
}
```

Peça secundária que atrasa: desenhe a parte com a mesma função de posição em `t - 1.5/30`. Vídeo em loop: use períodos que dividem a duração inteira.

## Fora do motor v1

- GSAP: `stagger: 0.02` por letra; na timeline, posição `"-=0.133"` para começar antes do fim.
- Remotion: `<TransitionSeries>` sobrepõe as duas cenas e encurta o total, conte isso nos tempos; para itens, `<Sequence from={i * passo}>`.
- CSS: `animation-delay: calc(var(--i) * 20ms)` com `animation-fill-mode: both`.

## Erros comuns

| Sintoma | Causa | Conserto |
|---|---|---|
| Tudo pula junto na tela | tudo começa no quadro 0 da cena | contêiner, título, detalhes |
| Cara de fila | cada item espera o anterior parar | começar em 30 a 70% do anterior |
| Último item da lista chega tarde | stagger longo em lista grande | total de no máximo 0,5 s |
| Ritmo de metrônomo | mesmo atraso em tudo | passo curto no grupo, longo entre ideias |
| Dois textos legíveis embaralhados | fade cruzado | o velho sai antes, ou troca no pico de velocidade |
| Tela vazia entre cenas | intervalos das cenas não se cruzam | sobrepor 4 q |
| Palavra some seco na troca | a cena nova cobriu o texto que saía | desenhar o texto também na frente da cena nova |
| Fundo disputa com o texto | ambiente rápido ou com arranco | senoide lenta |

## Conferência quadro a quadro

- [ ] Em toda troca há quadro com as duas cenas ou um elemento que liga as duas.
- [ ] Nenhum quadro de troca é uma tela de um tom só.
- [ ] Nenhum trecho de 0,5 s com quadros iguais (`trechosParados`).
- [ ] Nenhum buraco acima de 0,8 s sem evento novo (`auditar`).
- [ ] Pausando em qualquer quadro dá para apontar um foco.
- [ ] Letras com 15 a 30 ms entre si; o título inteiro em até 0,6 s.
- [ ] Título fica legível por pelo menos 0,8 s.
- [ ] Palavra-chave na tela a até 0,2 s da fala.
