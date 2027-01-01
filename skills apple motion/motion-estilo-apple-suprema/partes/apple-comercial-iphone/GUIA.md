---
name: apple-comercial-iphone
description: Aplica a gramática dos filmes oficiais de iPhone (medida quadro a quadro em 8 filmes) num reel vertical feito em Canvas 2D. Traz ritmo, palavras por tela, tamanho de texto, frase que abre espaço, texto que sobe e puxa a cena, rótulo de recurso, objeto que descobre o nome e fechamento parado. Use ao planejar ou animar anúncio com cara de comercial de iPhone, estilo Don't Blink, ou quando o vídeo está cheio, sem ritmo ou sem final.
---

# Comercial de iPhone em reel vertical

Código: [references/comercial.js](references/comercial.js). Demo: [references/demo.js](references/demo.js). Roteiro: [references/roteiro-45s.md](references/roteiro-45s.md). **M** é medido, **A** é adaptação nossa.

![Demo](assets/receitas-demo-luneta.jpg)

## Regras
1. Uma ideia por tela, de 1 a 4 palavras (M). Se a voz explica, a tela mostra só o nome da ideia.
2. A tela fica quase vazia: na metade do Don't Blink, 98% dela é um tom só (M).
3. Texto no centro. Tamanho normal 96 a 150 px; tamanho gigante só 3 vezes no vídeo (A; no 16:9 são 6,9% da altura, e 17% ou mais só em 1 de cada 10 quadros, M).
4. Semibold, sem cor no texto (M). Uma palavra em cobre por tela é adaptação da luneta.
5. Dois fundos que se trocam em corte seco. O fundo raro marca o acento: 14% do tempo de texto (M).
6. Alterna rajada e parada. Palavra a cada 0,2 a 0,3 s por até 2 s, depois 0,6 a 1,4 s sem nada mudar (M).
7. A música some 1 a 2 s antes da revelação (A; nos filmes os buracos vão de 1 a 6 s, M).
8. O objeto traz a cor e a prova; o texto só nomeia.
9. O nome final não se anima. Fica parado 1,8 a 2,4 s, corte seco, marca parada 2 s (M).

## Receitas
| Quando | Função | Valores |
|---|---|---|
| Frase cresce | `pilha(ctx, linhas, t)` | abre espaço em 0,43 s, bezier(.56,0,0,.98); a linha nova entra só depois (M). Pra cima em vez de pro lado (A) |
| Texto passa a cena pro objeto | `puxa(t, em)` | texto sobe em 0,40 s, bezier(.39,.01,.63,0); objeto parte 0,30 s depois (tempos M, chegada A) |
| Recurso com nome | `rotulo(t, em, dist)` | 0,43 s, bezier(.06,.13,.62,.85), com desfoque; parado 0,5 s ou mais (M) |
| Palavra vem e passa | `atravessa(t, em, dur)` | escala 0,35/(1-p), 0,96 s (M) |
| Ênfase | `degraus(t, em)` | três tamanhos em corte seco, o maior com fundo trocado por 3 quadros de 30 (M) |
| Lista | `linhaLista(t, em, i)` | opacidade em 0,2 s (M), 0,45 s entre linhas (A; no iPhone 13 Pro são 0,95 s) |
| Revela o nome | `descobre(t, em)` | objeto sai em 0,37 s acelerando; o nome já estava parado atrás (M) |
| Fim | `fecho(t, em)` | devolve `'nome'`, `'marca'` ou `null` |

```js
function cena(ctx, t) { // t em segundos, 1080x1920
  ctx.fillStyle = '#F6F0E9'; ctx.fillRect(0, 0, 1080, 1920);
  const m = Comercial.puxa(t, 2.0);
  if (m.textoVivo) {
    ctx.save(); ctx.translate(0, m.texto);
    Comercial.pilha(ctx, [{ s: 'Tu grava.', em: 0 }, { s: 'A gente', em: 0.75 }, { s: 'edita.', em: 1.2, cor: '#A95821' }], t, { tam: 150 });
    ctx.restore();
  }
  if (m.objetoVivo) desenhaJanela(ctx, 160, 650 + m.objeto);
}
```
Desfoque: desenha a cena em 12 instantes dentro de 1/120 s e tira a média. `Apple.subquadros`, da skill apple-motor-canvas, faz isso. O texto subindo com desfoque é pedido do Matheus: no Don't Blink o texto troca seco.

Pra troca de palavra por batida, usa a skill apple-filme-tipografico. Pra som, apple-som. Pra zona segura do Reels, apple-anuncio-vertical.

## Erros comuns
- A palavra nova entra enquanto a frase ainda anda. Na Apple, a frase para primeiro.
- `em` da próxima linha menor que 0,43 s depois da anterior: os movimentos se atropelam.
- Rajada de palavras o vídeo todo. Ela só funciona com a parada depois.
- Nome final com zoom, brilho ou letra por letra.
- Objeto do `descobre` menor que o nome: o nome vaza antes da hora.
- `atravessa` mais de 3 vezes seguidas, contagem 3, 2, 1, ou bola: cara de template, e bola é proibida.
- Copiar a câmera real do iPhone 16 com 3D pesado. A escala já dá a sensação.

## Como conferir
- Pausa em qualquer segundo: dá pra dizer a ideia em até 4 palavras?
- Vê uma folha de 1 quadro por segundo: tem telas vazias, 3 gigantes no máximo e os dois fundos.
- No pico do `puxa`, texto saindo e objeto entrando estão na tela juntos.
- Sem som, o fim fica 3,8 s ou mais quase sem movimento.
- `node --check references/comercial.js`.
