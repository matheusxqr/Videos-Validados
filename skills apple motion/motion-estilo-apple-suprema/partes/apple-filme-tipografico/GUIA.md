---
name: apple-filme-tipografico
description: Monta vídeo ou abertura que se sustenta só com frase, linha, retângulo, interface e silêncio, como Intention, Don't Blink, Wonderful Tools e as aberturas de evento da Apple, em Canvas 2D. Frase dita palavra por palavra, palavra que fica enquanto o resto troca, contagem, câmera que atravessa o título, citação, crédito, traço que desenha e tela que inverte. Use quando pedirem filme de texto, abertura, manifesto, fecho ou vídeo minimalista.
---

# Filme tipográfico

Biblioteca: `filme.js` (`require` ou `window.Filme`). Toda função recebe `(ctx, opções, t)`, em segundos, e é função pura do tempo. Medidas e origem de cada número: `references/medicoes.md`.

## Regras
1. **Uma ideia por tela.** Uma frase, ou uma frase e uma forma.
2. **Texto pequeno e sempre no mesmo lugar.** Só a palavra de destaque cresce, 2 a 3 vezes. No vertical, frase de 45 a 80% da largura, corpo mínimo de 56 px.
3. **Duas cores que se invertem.** Na luneta: pergaminho #F6F0E9 e noite #2B180A. Latão #C98A42 em um só detalhe por cena.
4. **Entrada mansa, saída seca.** Acende em 0,33 a 0,5 s; apaga em corte ou em 0,2 s.
5. **Algo fica de uma cena pra outra:** uma palavra, a linha, a silhueta ou o ponto do olhar.
6. **Um trecho rápido por vídeo** (palavras de 0,2 s, por 2 a 4 s), seguido de uma parada de 1 a 1,4 s.
7. **Tela vazia de 0,5 a 0,6 s** antes da assinatura, com o som caindo junto.
8. Nada de bola, ponto quicando, metáfora abstrata ou brilho sem motivo.

## Receitas
| Quero | Função | Valores medidos |
|---|---|---|
| Frase no ritmo da voz | `fraseDita` | palavra acende em 0,5 s, próxima 0,17 s depois; apaga da esquerda a cada 0,25 s e o resto recentraliza |
| Trocar a frase sem perder o olho | `trocaMantendo` | sai em 0,20 s, entra em 0,40 s, palavra em comum 100% |
| Frase nasce de um corte | `abreDoCentro` | 60 a 100% da largura em 0,65 s |
| Palavras na batida | `cartoes` | 0,17 a 0,33 s cada, corte seco, cartão invertido só no destaque |
| Contagem | `contagem` | 0,53 s por número, escala e^(-11t), inverte a cada um |
| Entrar no título | `atravessaTitulo` | segura 1,35 s crescendo 4,5%; atravessa em ~0,7 s (curva estimada) |
| Citação | `citacao` | acende em 0,33 s, autor 4,5 s depois, corte e 0,6 s de preto |
| Crédito | `credito` | etiqueta, +0,5 s, +0,2 s, tudo em corte |
| Preço no palco | `escalaPalco` | 0,43 s, passa 18% (hoje usa 0 a 6%) |
| Moldura | `retanguloTraco` | 4 lados juntos, 1,3 s |
| Linha que simplifica | `linhaGira` | cresce em 0,5 s, gira 90 graus em 0,94 s acelerando |
| Mudar de assunto | `viradaDiagonal` | 0,33 s, 25 graus |
| Forma desenhada por fita | `fita` | velocidade constante, ponta redonda |
| Botão vira barra | `pilulaAbre` | mola w=10, 0,6 s, itens a cada 0,08 s |
| Trocar cartão | `viraDeLado` | fecha em 0,13 s, abre até 0,65 s |
| Interface e objeto na mesma forma | `metades` | corte seco, ~2 s por par |

```js
const F = window.Filme, W = 1080, H = 1920, claro = '#F6F0E9', escuro = '#2B180A';
function quadro(ctx, t) {                                   // 9 s de filme só com texto e linha
  F.fundo(ctx, W, H, claro, '#EDE5DC');
  const f = n => '600 ' + n + 'px "Inter Display"';
  if (t < 3.4) F.fraseDita(ctx, { texto: 'o que você quer que sintam?', x: 540, y: 960, t0: .2, sai: 1.7, cor: escuro, fonte: f(64) }, t);
  else if (t < 6.4) F.trocaMantendo(ctx, { antes: ['você', 'grava', 'aqui'], depois: ['quem', 'grava', 'cresce'], x: 540, y: 960, t0: 4.8, cor: escuro, fonte: f(84) }, t);
  F.viradaDiagonal(ctx, { t0: 6.4, W, H, cor: escuro }, t); // depois dela a tela fica vazia por 0,6 s
  if (t > 7.3) { ctx.globalAlpha = F.lim((t - 7.3) / .5); ctx.fillStyle = claro; ctx.font = f(150); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('luneta', 540, 960); ctx.globalAlpha = 1; }
}
```

## Com narração
A voz manda. Põe o início de cada palavra no tempo real da fala, 0,05 a 0,1 s antes (escolha minha, não medido). `passo` fixo só serve sem voz.

## Erros comuns
- Animar o texto e a forma juntos. Um dos dois fica parado.
- Todo cartão invertido: perde o destaque. Um a cada 5 ou 6.
- Pílula com `w0` igual a `h` vira círculo. Usa `w0` de pelo menos 1,5 vez `h`.
- `trocaMantendo` com palavra do meio diferente em `antes` e `depois`.
- `atravessaTitulo` com `furo` em cima da letra: a tela enche de cor. Isso serve só se a cena seguinte tiver esse fundo; senão mira num vão.
- Linha com menos de 3 px no vertical some na compressão.
- Fonte não carregada na hora de medir: chama `document.fonts.load` antes do primeiro quadro.
- Frase acima de 5 palavras por linha: quebra antes, as funções desenham uma linha só.

## Conferir
1. `node --check filme.js`.
2. Tira quadros de 0,1 em 0,1 s e olha em folha, como `assets/receitas-testadas-em-canvas.png`.
3. Vê sem som: a frase se lê inteira? Vê pequeno, do tamanho de um celular.
4. Conta: máximo de 1 truque de profundidade e 1 trecho rápido no vídeo.
