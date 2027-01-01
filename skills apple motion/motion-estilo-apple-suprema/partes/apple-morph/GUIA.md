---
name: apple-morph
description: Transforma uma forma de interface em outra em Canvas 2D, sem corte - botão que vira cartão, linha que vira player, tela que é engolida por uma pílula, ilha que abre. Traz molas ajustadas em quadros medidos, antecipação, cor adiantada e troca de conteúdo com blur e fade. Use ao ligar dois estados de interface em reel ou anúncio estilo Apple, ou quando o morph estica o canto, deforma o texto ou mostra dois textos juntos.
---

# Morph de interface

Código: `references/morph.js` (`window.Morph` ou `require`). Três cenas prontas: `references/demo.js`. Medidas de origem: `guias/03-morph-e-vidro/` na pasta do estudo.

## Receita
1. **Uma forma só.** Interpola largura, altura, raio, posição e cor do retângulo. Nunca `scale` na forma: deforma o canto.
2. **Encolhe 3% em 0,10 s antes** (medido). Só quando algo foi clicado ou apertado.
3. **Dispara a mola.** Altura e largura podem ter molas diferentes; a altura chega primeiro.
4. **A cor corre na frente:** 80% trocada em 0,13 s (medido). O olho lê "virou outra coisa" antes de a forma parar.
5. **Conteúdo velho some em 0,10 s**, com blur 0 a 18 px. **O novo começa em 0,13 s** e fica nítido em 0,27 s. Desenhado em tamanho final, recortado pela forma, nunca esticado.
6. **Um elemento atravessa** quando dá: capa, ícone ou foto viaja com a mesma mola, por cima de tudo.

## Valores
| O que | Valor | Origem |
|---|---|---|
| ilha do iPhone de verdade | 0,33 s, sem sobra visível | medido |
| menu da Apple nascendo do botão | 0,3 s, texto borrado nos 4 a 5 primeiros quadros | medido (WWDC25) |
| balão que vira player | pico em 0,30 s, passa 12% do percurso, para em 0,63 s | medido |
| pílula de vidro que abre | pico em 0,20 s, passa 7%, para em 0,37 s | medido |
| ilha de tutorial | sobe 29% na altura e 24 px, depois alarga em 0,53 s | medido |
| widget que vira player | 0,35 s de movimento principal, sem sobra | medido |
| **padrão pro anúncio** | `calma`: 0,44 s, sem sobra | escolha |
| com um pouco de vida | `viva`: 0,52 s, passa 2,8% | escolha |

A Apple de verdade quase não passa do ponto. Tutorial exagera. Num anúncio limpo, fica entre 0 e 3%.

## Código
```js
const M = Morph, T0 = 0.6; // instante do clique
const botao  = { x: 540, y: 1180, w: 560, h: 140, r: 70, cor: [169, 88, 33] };   // x,y = CENTRO
const cartao = { x: 540, y: 960,  w: 936, h: 700, r: 78, cor: [255, 253, 250] };
function cena(ctx, t) {
  ctx.fillStyle = '#F6F0E9'; ctx.fillRect(0, 0, 1080, 1920);
  let f = M.cadeia([{ t: 0, forma: botao }, { t: T0, forma: cartao, mola: M.MOLAS.viva, molaH: M.MOLAS.calma }], t);
  f = M.antecipa(f, t, T0);
  const k = M.conteudo(t - T0);
  M.forma(ctx, f, { alfa: 0.14 });
  M.dentro(ctx, f, k.velho, g => rotuloDoBotao(g));   // (0,0) = centro da forma
  M.dentro(ctx, f, k.novo,  g => conteudoDoCartao(g));
}
M.subquadros(ctx, t, cena, { n: 8 }); // desfoque de movimento
```
- **Vários estados:** mais itens na lista de `cadeia`. O alvo pode mudar no meio sem tranco.
- **Pílula que recebe algo:** `const q = M.tranco(t - tBatida); p.h *= 1 + .29*q; p.y -= 26*q;` e abre 0,07 s depois.
- **Tela que some na pílula:** encolhe em 0,36 a 0,40 s, com blur subindo de 0 a 40 px e opacidade caindo; a pílula é desenhada por cima.

![Botão vira cartão](assets/teste-botao-vira-cartao.png)
![Tela vira pílula](assets/teste-tela-vira-pilula.png)

Também em `assets/`: `teste-linha-vira-player.png` e as referências `ref-balao-vira-player.png` e `ref-ilha-real-expande.jpg`.

## Erros comuns
- **Dois textos legíveis ao mesmo tempo:** o novo entrou cedo. Respeita o vão de 0,03 s.
- **Cartão vazio por tempo demais:** acima de 0,08 s parece defeito.
- **Texto que estica:** foi desenhado com a escala da forma. Usa `dentro`.
- **Raio maior que meia altura:** `cadeia` já trava em `min(w,h)/2`.
- **Partir de um círculo vazio:** vira a bolinha que o dono proibiu. Parte de cápsula com texto.
- **Câmera e morph juntos no pico:** ninguém entende. Começa a câmera quando a forma passar de 90%.
- **Morph em toda cena:** dois ou três por vídeo. O resto é entrada simples.

## Conferir
1. `node references/testa.js`.
2. Vê os quadros em T0 - 0,01, +0,03, +0,07, +0,10, +0,15, +0,22 e +0,60: uma forma só, um texto só.
3. Pausa no quadro mais rápido: o canto continua redondo e o borrão não mostra cópias.
