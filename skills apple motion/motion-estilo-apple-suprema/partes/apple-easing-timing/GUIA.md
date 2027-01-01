---
name: apple-easing-timing
description: Escolhe curva e duração de cada movimento em motion Canvas 2D no estilo Apple, com números medidos em vídeos. Converte influência do After Effects (80/20, 0/100) em cubic-bezier e função JS, traz mola da Apple, escalonamento, sobreposição e pausa de leitura. Use quando pedir easing, speed graph, curva, timing, ritmo, stagger, overshoot, ou disser que o movimento está duro, lento, picado ou com cara de template.
---
# Curva e tempo no estilo Apple

Complementa `dica-1-easing`. Aqui estão a conversão do After Effects, a comparação das curvas e os tempos medidos. Código em `scripts/curvas.js` e `scripts/ritmo.js`, funções puras do tempo.

## Decide em 3 perguntas
1. **O que ele faz?** Chega: freia. Sai: acelera. Muda de lugar: os dois. Câmera de fundo: quase constante.
2. **Quanto dura?** Usa a tabela abaixo.
3. **O próximo já começou?** Se só começa quando o anterior para, está errado.

## Valores de partida
| Movimento | Duração | Curva | AE (saída/chegada) |
|---|---|---|---|
| Palavra entra | 0,40 s, passo 0,07 s | `0,0,.2,1` | 0/80 |
| Cartão entra | 0,50 s, conteúdo 0,10 s depois | mola 0,5 com bounce 0,15 | |
| Troca de lugar ou forma | 0,45 s | `.8,0,.2,1` | 80/80 |
| Câmera curta | 0,60 s | `.3,0,.3,1` | 30/70 |
| Câmera lenta | a cena toda, escala 1 a 1,03 | `.333,0,.667,1` | 33/33 |
| Clique cede | 0,23 s, encolhe 6% | seno | |
| Saída | 0,27 s | `.8,0,1,1` | 80/0 |
| Pausa de leitura | 0,30 s por palavra, mínimo 0,60 s | parado ou deriva | |

São valores recomendados: juntam medição, fala e escolha minha. A origem de cada um está em [references/tempos.md](references/tempos.md).

## After Effects para código
Velocidade 0 nas duas chaves: `cubic-bezier(saída/100, 0, 1 - chegada/100, 1)`.
- **80/20 aqui é saída 80 e chegada 20: acelera e serve pra sair.** Muito tutorial usa os mesmos números ao contrário, e um dos vídeos chama de "25/00" a curva rápida no começo. Decide pelo comportamento descrito, nunca pelo número.
- 100/0 é extremo: metade do trajeto acontece nos últimos 12% do tempo. Só pra jogar algo fora da tela.
- 100/100 é praticamente um corte no meio. Não usar em texto.

Tabela com 21 curvas: [references/curvas.md](references/curvas.md).

## Sobra (overshoot)
Bounce 0 passa 0%; 0,15 passa 0,63% do trajeto; 0,3 passa 4,6%; 0,4 passa 9,5%. Padrão: 0 pra texto e câmera, até 0,15 pra cartão. O exemplo do FLIMLION passa 25% (medido), e na minha avaliação é isso que dá cara de template.

## Código
```js
const { C, T, palavra, cartao, podeSair } = require('./scripts/ritmo.js');
const { P } = require('./scripts/curvas.js');
const frase = ['Teu', 'vídeo', 'pronto'], T0 = .2, SAI = podeSair(T0, 3);   // 1,48 s
function cena(ctx, t) {
  ctx.fillStyle = '#F6F0E9'; ctx.fillRect(0, 0, 1080, 1920);
  const cam = 1 + .03 * P(t, 0, 2.4, C.deriva);             // nunca parado de todo
  ctx.save(); ctx.translate(540, 960); ctx.scale(cam, cam); ctx.translate(-540, -960);
  ctx.font = '700 112px "Inter Display"'; ctx.textAlign = 'left'; ctx.fillStyle = '#2B180A';
  let x = 120;
  frase.forEach((w, i) => {
    const s = palavra(t, T0, i, SAI);
    ctx.globalAlpha = s.a; ctx.fillText(w, x, 760 + s.y);
    x += ctx.measureText(w + ' ').width;
  });
  const k = cartao(t, SAI + T.sai * .4);                    // entra ANTES de a frase sumir
  ctx.globalAlpha = k.a; ctx.translate(540, 1120); ctx.scale(k.e, k.e);
  ctx.fillStyle = '#A95821'; ctx.beginPath(); ctx.roundRect(-400, -230, 800, 460, 56); ctx.fill();
  ctx.restore();
}
```
No navegador, junta os dois scripts num só e tira os `require`.

## Erros comuns
- Mesma curva pra entrar e sair.
- Freia no meio porque o caminho tem 3 pontos. Usa uma curva de tempo só sobre o caminho inteiro.
- Alongar a entrada pra "ficar suave". Com 0/80, 90% do trajeto acaba em 60% do tempo; o resto já é acomodação.
- Contar a leitura desde o início da entrada. Conta de quando dá pra ler.
- Escalonar tudo. Até 4 ou 5 itens; acima disso agrupa, pra última peça não atrasar.
- Elástico em tudo. O próprio MotionXP avisa contra.

## Como conferir
1. `node scripts/comparar.js` imprime a tabela das curvas.
2. `pico(dist, dur, curva)` em `ritmo.js` dá os px por quadro. Acima de uns 40 px em 1080 de largura, liga o desfoque (limite estimado).
3. Tira 8 quadros seguidos da entrada: os passos têm que diminuir sempre. Na saída, têm que crescer.
4. Pausa em qualquer instante: alguma coisa ainda se mexe, ou é pausa de leitura de propósito.

## Referência visual
- `assets/dnyx-resultado-quadro-a-quadro.png`: sobra pequena, troca por giro e forma cobrindo a tela.
- `assets/mahdi-comparacao-parada-x-sobreposta.png`: em fila contra sobreposto.
- `assets/flimlion-entrada-giro-saida-quadro-a-quadro.png`: sobra de 25%, exemplo do que conter.
