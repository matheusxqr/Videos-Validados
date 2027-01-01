# Influência do After Effects para cubic-bezier e JS

Primeiro número: influência que sai da 1ª chave. Segundo: influência que chega na 2ª. Velocidade 0 nas duas. Tudo calculado por `scripts/curvas.js`, nada medido em vídeo.
t50 = % do tempo em que metade do trajeto já foi. Pico = velocidade máxima dividida pela média (picos de 100/x dependem do passo do cálculo).

| Curva | cubic-bezier | t10 | t50 | t90 | t99 | Pico | Onde | Uso |
|---|---|---|---|---|---|---|---|---|
| 33/33 | 0.333, 0, 0.667, 1 | 20 | 50 | 80 | 94 | 1.5x | 50% | Easy Ease, deriva |
| 50/50 | 0.5, 0, 0.5, 1 | 24 | 50 | 76 | 92 | 2.0x | 50% |  |
| 75/75 | 0.75, 0, 0.25, 1 | 32 | 50 | 68 | 88 | 4.0x | 50% |  |
| 80/80 | 0.8, 0, 0.2, 1 | 33 | 50 | 67 | 87 | 5.0x | 50% | troca de lugar |
| 90/90 | 0.9, 0, 0.1, 1 | 36 | 50 | 64 | 86 | 10.0x | 50% | troca forte |
| 100/100 | 1, 0, 0, 1 | 39 | 50 | 61 | 84 | 149.5x | 50% | quase corte |
| 20/80 | 0.2, 0, 0.2, 1 | 10 | 28 | 62 | 87 | 2.5x | 17% | entrada suave |
| 10/90 | 0.1, 0, 0.1, 1 | 6 | 20 | 57 | 85 | 3.3x | 7% | entrada forte |
| 30/70 | 0.3, 0, 0.3, 1 | 15 | 35 | 66 | 88 | 2.2x | 28% | painel, câmera curta |
| 0/80 | 0, 0, 0.2, 1 | 3 | 20 | 60 | 87 | 4.8x | 0% | entrada padrão |
| 0/100 | 0, 0, 0, 1 | 1 | 13 | 52 | 83 | 35.8x | 0% | entrada extrema |
| 80/20 | 0.8, 0, 0.8, 1 | 39 | 73 | 90 | 97 | 2.5x | 83% | saída com leve freada |
| 80/0 | 0.8, 0, 1, 1 | 40 | 80 | 97 | 100 | 4.8x | 100% | saída padrão |
| 100/0 | 1, 0, 1, 1 | 48 | 88 | 99 | 100 | 35.8x | 100% | saída extrema |
| 70/90 | 0.7, 0, 0.1, 1 | 28 | 43 | 62 | 86 | 5.2x | 42% |  |
| 100/80 | 1, 0, 0.2, 1 | 41 | 58 | 69 | 88 | 10.6x | 58% |  |
| Material padrão | 0.2, 0, 0, 1 | 8 | 20 | 54 | 84 | 4.0x | 12% |  |
| Material entrada | 0.05, 0.7, 0.1, 1 | 1 | 6 | 36 | 74 | 14.0x | 0% |  |
| Material saída | 0.3, 0, 0.8, 0.15 | 41 | 81 | 97 | 100 | 4.2x | 100% |  |
| Carbon expressiva | 0.4, 0.14, 0.3, 1 | 15 | 36 | 65 | 88 | 2.2x | 33% |  |
| CSS ease-out | 0, 0, 0.58, 1 | 6 | 34 | 74 | 92 | 1.7x | 0% |  |

## Em JS
```js
const { ae, aeCss, bz } = require('../scripts/curvas.js');
const sai = ae(80, 20);          // função 0..1 -> 0..1
const css = aeCss(100, 0);       // "cubic-bezier(1, 0, 1, 1)"
const material = bz(.2, 0, 0, 1);
```
Se a chave não para (velocidade diferente de 0), `ae(s, c, vS, vC)` recebe a velocidade em múltiplos da média: `ae(33, 80, 1, 0)` já sai andando.

## Mola da Apple (duração 0,5 s)
Massa 1, rigidez (2π/dur)², amortecimento 4π(1-bounce)/dur.

| Bounce | Pico acima do alvo | Assenta em 1% |
|---|---|---|
| 0 | +0.00% | 0.53 s |
| 0.1 | +0.15% | 0.41 s |
| 0.15 | +0.63% | 0.36 s |
| 0.2 | +1.52% | 0.51 s |
| 0.3 | +4.60% | 0.52 s |
| 0.4 | +9.48% | 0.50 s |

A duração da mola não é o fim do movimento: com bounce 0 ela ainda anda um pouco depois de 0,5 s.
