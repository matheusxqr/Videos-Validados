# De onde vem cada número

| número | origem |
|---|---|
| smooth, snappy, bouncy: 0,5 s com 0 / 0,15 / 0,3 | documentação do SwiftUI e WWDC23 10158 |
| fórmulas de rigidez e amortecimento | WWDC23 10158; conferidas com 157,9 / 17,6 e 0,63 s / 0,5 da documentação |
| bounce negativo | correção nossa, sem exemplo da Apple pra conferir |
| 100% no toque, 80% no arremesso | WWDC18 803; a resposta de 0,4 s é nossa |
| entrada `wwdc24` | código da WWDC24 10151. `dist` 0,21 e a altura de linha 1,2 são aproximação da Inter |
| `curva.apple*` | contagem no CSS do apple.com em 29/12/2026 |
| vidro 20 px e 180% | CSS do apple.com; brilho a −60° do artigo do kube.io |
| cantos | código do figma-squircle, suavidade 0,6 |
| `sobe`, `desce`, `foco`, sombras, morph, `numeros`, `aperto` | escolhas nossas, não medidas em comercial da Apple |

Guias com link e detalhe: `../../../guias/10-apple-em-codigo/`.
