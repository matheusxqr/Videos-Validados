---
name: apple-texto-cinetico
description: Anima texto no estilo Apple em Canvas 2D, com números medidos quadro a quadro: palavra por palavra, linha por linha com máscara, troca de frase, palavra que troca, palavra que cresce, degradê, tracking que fecha, sublinhado e caixa de seleção, tudo com motion blur vertical. Use quando pedir lettering, texto cinético, frase entrando ou trocando, headline animada, ou quando o texto parecer duro, borrado demais, com pulo ou cara de template.
---

# Texto cinético estilo Apple

Código pronto em `references/texto-cinetico.js` (`window.TX`), função pura do tempo. De onde veio cada número: `references/medidas.md`.

## Escolha uma receita por frase

| A frase precisa | Função | Valores |
|---|---|---|
| Ser lida no ritmo da voz | `TX.palavras` | `dist` 2,05 com `(0,1,.1,1)` em 1,5 s: no 1º quadro visível falta 0,97 da altura da letra, e 90% disso some em 0,43 s, opacidade linear 0,48 s, passo 0,08 s |
| Bater como título | `TX.linhas` | máscara, `(0,.88,.04,1)` em 0,65 s, passo 0,1 s |
| Dar lugar a outra | `TX.trocaFrase` | saída acelera 0,17 s por 1,25 altura; corte; entrada freia 0,45 s vindo de 1,5 altura, na mesma direção |
| Trocar com o fundo | `TX.trocaFrase` com `corteForte: true` | a velha anda só 10%, fundo e frase mudam no mesmo quadro, a nova entra de 70% |
| Mudar só uma palavra | `TX.palavraQueTroca` | 0,5 s, janela na altura da linha; devolve a largura animada |
| Virar a próxima cena | `TX.cresce` | escala exponencial em 0,6 s |
| Destacar sem mover | `TX.degrade`, `TX.sublinhado` | 1,4 s; 0,17 s |
| Assinar a marca | `TX.tracking` | fecha de +0,12 em até 0,7 s |
| Mostrar que é edição | `TX.caixa` | caixa puxada pelo cursor, `(.05,.5,.1,1)` em 1,2 s, já com as quatro alças |

## Uso

```js
const lay = TX.layout(ctx, 'Seu próximo\nvídeo', { tam: 150, peso: 700, familia: '"Plus Jakarta Sans"', x: 540, y: 900 });
TX.palavras(ctx, lay, t - 1.2, { cor: '#2B180A', cores: { 2: '#A95821' } });   // t em segundos
```

Espera `document.fonts.load(...)` antes do primeiro `layout`. Guarda o `layout`: medir a cada quadro é lento.

## Regras

1. **Desloca em altura de letra, não em px fixo.** Perto de 1 altura. Mais que 1,5 só na troca com corte.
2. **A velocidade mora no começo.** Quase todo o caminho nos primeiros 0,2 a 0,4 s e um final longo e lento. Sem passar do ponto.
3. **Opacidade é mais lenta que a posição** na palavra por palavra e é linear. Aos 0,23 s a posição está em 76% e a opacidade em 52%.
4. **Desfoque só no eixo do movimento e só enquanto anda.** `TX.borrado` soma 15 instantes de meio quadro. Nunca `filter: blur()` em texto parado.
5. **Na troca, as duas frases andam pro mesmo lado.** O olho segue uma e chega na outra.
6. **Uma ideia na tela por vez**, 1 a 4 palavras quando for no ritmo da voz. Passo de 0,08 s só pra frase dita de uma vez; com narração, cada palavra começa no tempo dela.
7. **Frase curta continua viva**: escala de 1 a 1,03 linear enquanto está na tela.
8. Fonte: Inter Display ou Plus Jakarta Sans, peso 600 a 700, tracking de -0,03 a -0,04. SF Pro não: a licença é só pra plataformas da Apple.

## Erros comuns

- Mesmo tempo e curva de saída e entrada: a saída tem que ser bem mais curta e acelerar.
- Máscara justa corta o til e a perna do "g". A janela vai de 0,95 acima a 0,29 abaixo da linha de base.
- Escala linear em palavra que cresce: dispara no começo e parece frear. Usa exponencial.
- Número de subquadros que não divide 255 deixa o texto parado levemente transparente. Usa 5, 15, 17 ou 51.
- Letra por letra em frase inteira cansa. Guarda pra uma palavra ou pro nome da marca.
- Três efeitos na mesma frase. Escolhe um movimento e, no máximo, um destaque.

## Conferir

Extrai os 12 primeiros quadros da entrada e olha: o 1º tem rastro vertical, no 12º (0,2 s) a linha já está em 90% ou mais, no parado a borda da letra está nítida, e nenhum quadro fica vazio na troca. Depois assiste sem som em tamanho de celular: dá pra ler cada frase uma vez e meia?
