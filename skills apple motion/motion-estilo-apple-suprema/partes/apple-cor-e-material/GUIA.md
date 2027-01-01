---
name: apple-cor-e-material
description: Sistema de cor, superfície, raio de canto, sombra e hierarquia em Canvas 2D 1080x1920, com valores das Human Interface Guidelines da Apple e da WWDC25 traduzidos pra paleta quente da luneta, claro e escuro. Use ao escolher cor de fundo, cartão, separador, texto secundário, destaque ou verde de preço, ao encaixar um elemento arredondado dentro de outro, ou quando a tela parecer pesada, sem contraste, colorida demais ou com sombra de template.
---

# Cor, superfície e raio no jeito da Apple

Código: `scripts/sistema.js` (funções puras do tempo). Origem de cada número: `references/valores.md`. Layout de tela fica em `apple-composicao`; peças prontas, em `apple-componentes`.

## Receita

1. `const T = Sistema.tema()` no claro, `tema(true)` no escuro. Não mistura os dois na mesma tela.
2. Fundo liso, um cartão, uma frase. Hierarquia vem de posição, tamanho e vazio. Cor entra por último.
3. **Um acento por tela**, no fundo do botão principal. Todo o resto é a tinta em 100%, 68% ou 18%.
4. **Verde só no resultado**: o total, o preço final ou o "entregue". Nunca no botão junto.
5. Canto de dentro = canto de fora menos a folga.
6. Sombra que quase não se vê: 3% em fundo liso.

## Tokens da luneta

| Papel | Claro | Escuro |
|---|---|---|
| Fundo | #F6F0E9 | #2B180A |
| Superfície (cartão) | #FFFDFA | #3A2413 |
| Superfície por cima de outra | #FFFDFA | #4A3120 |
| Texto primário | #2B180A | #F6F0E9 |
| Texto secundário | tinta 68% | tinta 68% |
| Terciário, só enfeite ou desativado | tinta 45% | tinta 45% |
| Separador, 2 px | tinta 18% | tinta 18% |
| Acento, fundo do botão | #A95821, letra #FFFDFA | #C98A42, letra #2B180A |
| Acento em letra | #A95821, só 55 px ou mais | #E0A65E |
| Verde do resultado | #25763F | #6FCF8B |

Contraste calculado: todo texto acima de 4,5:1; primário a partir de 12,9:1. Latão #C98A42 em letra no claro dá 2,6: proibido. O verde da Apple (#34C759) no pergaminho dá 1,96: também não serve pra letra.

## Medidas em 1080x1920

- 1 pt do iPhone de 393 pt = 2,75 px. `Sistema.pt(17)` dá 47.
- Texto normal 47 px, rodapé de cartão 36, piso absoluto 30.
- Botão: 121 px de altura no mínimo, cápsula, raio 60,5.
- Cartão: x 72, largura 936, raio 78, recuo 72.
- Elemento arredondado a 28 px da borda do cartão: raio 78 - 28 = 50.
- Folha em cima de conteúdo: escurece atrás com 35% de preto.

## Código

```js
const S = Sistema, T = S.tema();
function quadro(ctx, t) {
  ctx.fillStyle = T.fundo; ctx.fillRect(0, 0, 1080, 1920);
  S.recibo(ctx, { y: 470, titulo: 'Pacote de 10 vídeos',
    linhas: [['10 vídeos avulsos', 'R$ 600'], ['Desconto do pacote', '− R$ 100']],
    total: ['Total', 'R$ 500'] }, T, t - 0.2);
}
// cartão com imagem encaixada
S.superficie(ctx, 72, 400, 936, 700, 78, T);
S.forma(ctx, 100, 428, 880, 400, S.raioDentro(78, 28)); ctx.fill();
// frase da WWDC25: S cúbico na opacidade, subida de 25% da entrelinha
const e = S.entraFrase(t, { dur: 0.8, alturaLinha: 150 });
ctx.globalAlpha = e.alfa; ctx.translate(0, e.dy);
// painel que nasce do botão, em 0,3 s
const o = S.brota({x:72,y:1100,w:420,h:121,r:60}, {x:72,y:560,w:936,h:661,r:78}, t);
```

![Recibo entrando, claro e escuro](assets/teste-recibo-luneta.png)

No `brota`, usa `o.desfoque` com `ctx.filter = 'blur(Npx)'` só no conteúdo. Parte de uma cápsula com texto: começando de um círculo vazio, vira a bolinha que o dono proibiu.

## Erros comuns

- **Tudo no acento.** Se tudo tem cor, nada chama. Deixa um.
- **Raio igual dentro e fora.** O canto fica grosso ou espremido. Subtrai a folga.
- **Sombra de 20% ou 30%.** Usa `S.superficie`. `sobreTexto: 1` (12%) só quando passa conteúdo por baixo.
- **Vidro em tudo.** Vidro é pra controle que flutua. Cartão, lista e preço ficam opacos. Nunca vidro sobre vidro.
- **Preto puro ou branco puro** perto da paleta quente.
- **Escuro por inversão.** No escuro, o que está mais perto fica mais claro; a sombra quase não ajuda.
- **Cor como única pista.** O total também é maior e mais gordo, não só verde.

## Como conferir

1. `node scripts/testa.js`: contraste, raio e repetição do quadro.
2. Tira a cor do quadro (`convert q.png -colorspace Gray`): a ordem de leitura tem que continuar a mesma.
3. Reduz pra 360 px de largura e lê o texto secundário.
4. Conta os elementos no acento: tem que dar 1.
