---
name: apple-promo-de-app
description: Anima promo de app ou serviço no estilo Apple em Canvas 2D: pílula que abre, botão apertado que vira cartão, cursor com clique, câmera que entra na interface, cena que encolhe e vira janela entre palavras, texto por palavra. Traz medidas quadro a quadro de 6 vídeos, a estrutura gancho, prova e chamada e código pronto. Use em anúncio de app, SaaS, agência ou serviço, e quando a interface aparece seca, em fila ou sem ligação entre cenas.
---

# Promo de app e serviço no estilo Apple

Regra central: **uma forma só atravessa o vídeo e muda de tamanho.** Cada cena nasce da anterior por um clique ou uma troca de forma, não por corte.

## Receita
1. Escreve a sequência como estados de um objeto: pílula, cartão, janela, botão. Um estado novo a cada 1 a 1,3 s (medido no anúncio vertical); com narração, 1,5 a 3 s.
2. Largura e altura saem de `P.estados`. Muda **tamanho**, nunca escala: canto e texto não deformam.
3. A cada troca: o conteúdo velho some em 0,10 s, o novo entra 0,10 s depois do início da troca.
4. Todo clique segue a ordem: cursor chega, espera, aperta, forma muda **enquanto o botão volta**.
5. Texto entra por palavra, de baixo ou de cima, com desfoque de movimento por subquadros.
6. Entre as trocas a tela descansa pelo menos 0,45 s. O movimento é curto; o resto é leitura.
7. Uma peça e uma frase por tela. Um acento de cor só, no que é clicável.

Estrutura de 45 s pronta: `references/estrutura-45s.md`. Peças e tempos: `references/pecas-e-medidas.md`.

## Valores
| O quê | Valor | Origem |
|---|---|---|
| Troca de forma | reta de 0,17 s, depois sobra que morre; parada em ~0,9 s | medido |
| Sobra | `amp` .06, `freq` 1,8, `queda` 5 dá ~19% de passagem no modelo. **Para a luneta usa .035 (~11%)** | dito / calculado / escolha |
| Palavras | 0,05 s entre elas, frequência 2,1, queda 8 | dito |
| Distância do texto | 30 a 100 px em 1080p; em 1080x1920 com corpo 136 usa 90 | dito / escolha |
| Aperto do botão | -7% em 0,09 s, volta em 0,09 s | medido |
| Cursor | 0,33 a 0,5 s freando; espera 0,2 a 0,4 s antes do clique | medido |
| Câmera entra | 0,35 s, 1,5 vez, a inclinação zera junto | medido |
| Cartão se destaca | sobe em 0,46 s; o resto some em 0,20 s | medido |
| Cena vira janela | 73% do caminho em 0,26 s, deriva até ~0,75 s | medido |
| Destaque desce na lista | um item a cada 0,15 s | medido |
| Marca no fim | ~4 s em 33 s (12%) | medido |
| Curva sem sobra | `cubic-bezier(.2, 0, 0, 1)` | lido na tela do tutorial |

## Código
`scripts/promo-app.js` (funções), `scripts/demo.js` (8 s completos em 1080x1920), `scripts/teste.js`.

```js
const P = PromoApp, o = {amp: .035};
function quadro(ctx, t) {
  ctx.fillStyle = '#F6F0E9'; ctx.fillRect(0, 0, 1080, 1920);
  P.frase(ctx, 'Manda o', 540, 560, t, .1, {tam: 136, tSai: 1.95});       // sai antes de o cartão chegar; dy: 90 de baixo, -90 de cima
  const w = P.estados(t, [[0, 250], [.67, 720], [2.07, 900]], o);         // [quando, valor]
  const h = P.estados(t, [[0, 164], [2.07, 700]], o);
  const s = P.aperto(t, 1.95), m = P.troca(t, 2.07);                       // clique .12 s antes da troca
  ctx.save(); ctx.translate(540, 1040); ctx.scale(s, s);
  P.caixa(ctx, 0, 0, w, h, P.mix(90, 56, P.fase(t, 2.07, .2)), '#A95821');
  // desenha o conteúdo velho com alfa m.velho e o novo com alfa m.novo, dentro de um clip da caixa
  ctx.restore();
}
P.comDesfoque(ctx, quadro, t, {n: 8, novaTela: (w, h) => new OffscreenCanvas(w, h)}); // 180 graus
```
`estados` aceita trocas em sequência: cada uma parte do valor real daquele instante, então não há salto se a anterior não assentou.

## Erros comuns
- **Parece quique**: `amp` alto, ou troca de tamanho grande com o mesmo `amp` (a sobra cresce com a distância). Em salto maior que 500 px usa `amp` .02 a .035.
- **Pílula nascendo de círculo**: os tutoriais fazem; aqui é proibido. Começa em 250x164 ou maior.
- **Texto velho por cima do novo**: faltou `troca` ou o clip.
- **Clique sem peso**: a forma só mudou depois de o botão parar. Troca começa 0,12 s após o início do aperto.
- **Cena em fila**: a frase nova começa 0,06 a 0,15 s depois do início da troca, não no fim.
- **Texto rápido demais**: 0,05 s por palavra é entrada. A frase ainda precisa ficar parada o tempo de ler.
- Não copiar dos exemplos: confete, estrela, flor, círculo que cai, celulares em roda, borda neon.

## Como conferir
1. `node scripts/teste.js` tem que terminar em `ok`.
2. Gera quadros em t = troca + 0,05 / 0,10 / 0,17 / 0,25 / 0,45. A caixa tem que estar borrada nos dois primeiros, passar um pouco no de 0,25 e estar nítida no de 0,45.
3. Pausa em qualquer instante: no máximo uma peça e uma frase disputando o olho.
4. Tira o som: dá para contar gancho, prova e chamada só vendo?

Exemplos em `assets/`: `2lx2` (anúncio vertical), `e8PB` e `cpQz` (pílula vira cartão), `Sgmu` (clique), `demo-folha` (o código daqui).
