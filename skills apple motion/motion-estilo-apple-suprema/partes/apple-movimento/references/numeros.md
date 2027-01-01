# De onde vem cada número

**Documento** = página da Apple. **Dito** = fala do vídeo. **Slide** = lido na tela. **Medido** = quadro a quadro, com ajuste de curva. **Calculado** = conta da mola. **Escolha** = decisão minha pra vídeo.

| Número | Valor | Origem |
|---|---|---|
| `smooth`, `snappy`, `bouncy` | 0,5 s com bounce 0 / 0,15 / 0,3 | documento, SwiftUI Animation |
| `spring` antigo | response 0,5, damping 0,825 | documento |
| `interactiveSpring` | response 0,15, damping 0,86 | documento; virou `toque` |
| padrão desde o iOS 17 | response 0,55, damping 1,0 | documento; mesma `dur` de `texto` |
| Gesto com impulso | damping 80%, igual a bounce 0,2 | dito, 803 em 37:42; virou `jogado` |
| Cuidado acima de 0,4 | bounce | dito, 10158 em 21:26 |
| Abrir app no iPhone | dur 0,37, bounce 0 (erro médio 1,6%) | medido, 10158 em 8:07, 13 quadros. Com bounce livre o ajuste dá 0,04, indistinguível de 0 |
| A mesma abertura em câmera lenta | dur 3,24 no vídeo, bounce 0 (erro médio 0,7%); 8,8x mais lenta | medido, 10158 em 8:14, 10 quadros |
| Fechar app: tamanho | dur 2,89 no vídeo, cerca de 0,33 real | medido em 8:19, 9 quadros; o valor real supõe a mesma lentidão da abertura |
| Fechar app: centro | dur 4,4 no vídeo, cerca de 0,50 real | idem |
| Célula vira tela | dur 0,74 no vídeo, cerca de 0,37 real | medido, 10145 em 2:59, 6 quadros; o vídeo avisa em 0:28 que as animações estão na metade da velocidade |
| Movimento de fundo | easeInOut, 1 s | dito, 10157 em 5:25 |
| Vaivém a evitar | perto de 0,2 Hz | documento, HIG Motion (trecho de visionOS) |
| Projeção do impulso | (v/1000) × taxa/(1 − taxa) | slide, 803 em 46:15; taxa 0,998 é valor conhecido do UIKit, não vi escrito na página |
| 50%, 90%, 99% com bounce 0 | 0,267 / 0,619 / 1,06 × dur | calculado |
| Pico de velocidade com bounce 0 | 2,31 × distância ÷ dur, em 0,16 × dur | calculado |
| 0,45 / 0,55 / 0,60 / 0,70 / 1,10 s dos papéis, 6% de `estica`, 1 subamostra a cada 4 px | | escolha |

## Fórmula publicada com erro
A 10158 mostra o atrito como `1 - 4π × bounce ÷ duration`. Com bounce 0 isso dá atrito 1, que balança muito, e contradiz a própria sessão (bounce 0 não passa do alvo). O certo é `4π × (1 − bounce) ÷ duration`; pra bounce negativo, `4π ÷ (duration × (1 + bounce))`. Conferido contra simulação numérica no teste.
