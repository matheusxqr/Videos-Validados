---
name: apple-vidro
description: Faz vidro estilo Liquid Glass em Canvas 2D sem WebGL, com desfoque do fundo, borda que entorta a imagem de verdade, fio de luz em dois cantos opostos, espessura e sombra, em fundo claro e escuro. Use pra cápsula, barra ou botão flutuante de vidro em reel ou anúncio estilo Apple, ou quando o vidro parece só um retângulo transparente, fica cinza e sujo, ou o texto em cima não dá pra ler.
---

# Vidro barato em Canvas

Código: `references/vidro.js` (`window.Vidro` ou `require`). Exemplo claro e escuro: `references/demo.js`. Pra um vidro fosco simples, sem borda que entorta, `apple-motor-canvas` já tem `Apple.vidro`.

## Receita (de baixo pra cima)
1. **Sombra só do lado de fora:** 16% no claro, 30% no escuro. Nunca preta pura no claro.
2. **Cópia do fundo**, pela metade do tamanho, borrada 18 px. Uma vez por quadro, pra todas as peças.
3. **Borda que entorta:** 14 anéis de fora pra dentro, cada um com o fundo um pouco menos esticado. Desvio de 26 px na borda, zero no fim do bisel de até 44 px. O miolo aumenta 4%.
4. **Tinta:** branco quente a 50% no claro, noite a 45% no escuro, quando tem texto em cima. Sem texto, 12 a 16%.
5. **Espessura:** traço escuro de 12 px, borrado 6 px, por dentro.
6. **Luz:** fio de 2 px mais um brilho mole de 9 px, fortes em cima à esquerda e embaixo à direita, quase nada no meio.
7. **Conteúdo** nítido por cima de tudo.

O que mais convence é a borda entortar. Blur com transparência, sozinho, é o que o olho lê como falso (dito em dois tutoriais e na WWDC25).

## Valores
| O que | Valor | Origem |
|---|---|---|
| perfil da borda | `(1-(1-x)^4)^(1/4)`, índice 1,5 | documento (kube.io) |
| aumento do fundo | 8 a 10% nos tutoriais, 4% aqui | dito; escolha |
| blur do fundo | 17 px e 40 px (quadro 4K) | dito em dois tutoriais |
| tinta branca | 12% | dito |
| fio de luz | duas direções opostas | dito em três tutoriais e visto no vidro da Apple |
| sombra | 3% em fundo liso, 12% sobre texto | medido por outro agente (WWDC25) |
| aparecer | 0,35 s, lente e tamanho juntos, texto nítido em 0,30 s | medido no menu da Apple; ajuste nosso |
| pílula abrindo | 0,37 s até parar | medido |

## Código
```js
function cena(ctx, t) {
  pagina(ctx, t);                                          // 1. tudo que fica atrás
  const cop = Vidro.copia(ctx.canvas, { blur: 18 });       // 2. uma cópia por quadro
  const n = Vidro.surge(t - 0.2);                          // 0 a 1 em 0,35 s
  Vidro.vidro(ctx, cop, { x: 160, y: 894, w: 760, h: 172, r: 86 }, {
    nivel: n, fundoClaro: true, tinta: [255, 253, 250, 0.5], sombra: 0.16, luz: Vidro.luzAnda(t - 0.2) });
  // escuro: fundoClaro:false, tinta:[43,24,10,.45], sombra:.3, corSombra:'10,5,2'
  rotulo(ctx, 'Pronto pra postar');                        // 3. texto nítido, por último
}
```
- Fora do navegador, passa `{ tela: (w, h) => novoCanvas }` em `copia`.
- **Toque:** `press` de 0 a 1 clareia a peça; junto, escala 0,96.
- Pra abrir ou mudar de tamanho, usa as molas de `apple-morph` no `q`.

![Cápsula no claro e no escuro](assets/teste-capsula-claro-e-escuro.png)
![Vidro da Apple e o recriado](assets/ref-vidro-da-apple-vs-recriado.png)

Referência de luz em só um pedaço da borda: `assets/ref-pilula-cinco-camadas.png`.

## Quando usar
Só no que flutua por cima do conteúdo: cápsula de ação, barra, aviso. Um por tela. Cartão, preço e lista ficam opacos. Nunca vidro sobre vidro (WWDC25).

## Erros comuns
- **Fundo liso atrás:** o vidro some. Põe texto grande, foto ou cor passando por baixo.
- **Parar em cima de letra grande:** o rótulo briga com ela. O fundo passa por trás, mas para com cor lisa embaixo.
- **Copiar o fundo depois do vidro:** ele borra a si mesmo. Cópia sempre antes.
- **Borda branca igual em volta:** cara de template. A luz tem direção.
- **Fio branco no claro:** some. `fundoClaro: true` põe um fio escuro de 16% por fora.
- **Fade puro na entrada:** usa `nivel`, que traz a lente junto.
- **Dentro de `subquadros` com 8 amostras:** refaz a cópia 8 vezes. Se o vidro está parado, desenha uma vez só.

## Conferir
1. Uma linha reta passando por trás tem que quebrar perto da borda e ficar reta no miolo.
2. Reduz o quadro pra 360 px de largura: o rótulo ainda lê.
3. Custo: 1,2 s por quadro 1080x1920 numa VPS de 2 vCPU sobrecarregada, sem placa de vídeo (medido uma vez; no Chrome não medi).
