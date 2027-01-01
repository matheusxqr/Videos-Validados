---
name: apple-luz-e-sombra
description: Sombra suave em 3 camadas com valores exatos, varredura de luz discreta e fio de luz na borda, em Canvas 2D puro, no estilo Apple. Serve pra cartão, botão, janela e celular, de frente ou inclinado. Use quando a sombra parecer dura, preta, suja ou de template, quando o elemento não descolar do fundo, ou quando pedir brilho, reflexo, light sweep, profundidade ou acabamento premium.
---

# Luz e sombra

Uma luz só, em cima. A sombra desce, nunca vai pro lado. Se dá pra notar a sombra antes do cartão, está forte. Código testado em `references/luzsombra.js`.

## Sombra em 3 camadas
Pra quadro de 1080 px. `e` é a elevação: 0 encostado, 1 flutuando. Cor `rgb(43,24,10)`, o tom noite da paleta. Desfoque no valor de `shadowBlur`.

| Camada | Desce | Desfoque | Opacidade | e = 0,7 |
|---|---|---|---|---|
| Contato | 2 + 2e | 4 + 6e | .10 - .04e | 3,4 / 8,2 / .072 |
| Meio | 8 + 16e | 20 + 40e | .09 - .01e | 19,2 / 48 / .083 |
| Ambiente | 20 + 50e | 50 + 100e | .07 + .05e | 55 / 120 / .105 |

Multiplica tudo por `forca`:
- Cartão claro em pergaminho liso: 0,35 a 0,6.
- Sobre texto, imagem ou cor cheia: 1.

Base: na WWDC25, a sombra da Apple escurece 4% no fundo liso e 12% sobre texto (medido em vídeo). Os valores da tabela são meus, conferidos no render.

```js
ctx.drawImage(sombra(nova, w, h, r, .7, '43,24,10', .5), x - FOLGA, y - FOLGA);            // de frente
ctx.drawImage(cartao(nova, w, h, r, pintaConteudo), x - FOLGA, y - FOLGA);
sombraQuad(ctx, homografia(cantos(c, cam)), w, h, r, { e: .7, esc: cam.f / z, forca: .5 }); // inclinado
```
`cantos` e `homografia` vêm da skill `apple-camera-3d`.

## Elevação animada
Quem sobe ganha sombra mais funda e mais larga. No toque, encosta:
```js
const e = t => .7 - .5 * Math.sin(Math.PI * LIM((t - toque) / .3)); // 0,3 s, estimado
```

## Varredura de luz
- Uma passada por cartão, 0,9 s, quase uniforme, da esquerda pra direita.
- Faixa de 50% da largura, 20 graus, pico de 14%, borda em seno ao quadrado.
- Começa e termina fora do cartão.
- Entra quando o cartão já está quase parado, uns 0,2 s antes do fim da chegada.

```js
const tex2 = varredura(nova, tex, w, h, r, (t - inicio) / .9);
```
A referência medida leva 0,74 s e usa faixa de 40%, mas branca opaca. Aqui ficou o caminho, sem a força. Em cartão claro a luz quase some: use só em cartão escuro, foto ou vídeo.

## Fio de luz
`cartao` já desenha 1,5 px branco a 55% em cima, que some a 35% da altura. Sobre fundo claro, abaixa pra 30%.

## Erros comuns
- Sombra preta: suja o pergaminho.
- Uma sombra só, com muito desfoque: o cartão parece recorte.
- Sombra girando junto com o cartão. A luz é fixa.
- Luz passando em tudo, ou mais de uma vez.
- Opacidade em texto do tipo `1e-33`: o Canvas ignora a cor. Usa `toFixed(4)`.
- Sombra e motion blur recalculados a cada subquadro: guarda a sombra pronta se tamanho e elevação não mudam.

## Confere
Compara o pixel abaixo da borda com o fundo. Com `e` .7 e `forca` .5 no pergaminho, medi 6% a 5 px, 2,5% a 35 px e zero a 150 px. Se passar de 12% em qualquer ponto, está forte.

Prints em `assets/`. Estudos em `../../guias/06-camera-luz-sombra/`.
