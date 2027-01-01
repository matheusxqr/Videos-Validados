# De onde saiu cada número

## Conversão
Celular de 390 pt de largura e vídeo de 1080 px: 1 pt = 2,77 px. Corpo do iOS (17 pt) vira 47 px, mínimo do iOS (11 pt) vira 30 px, título de seção do apple.com no celular (48 px de CSS) vira 133 px.

## Títulos do apple.com (medido no CSS público, 29/12/2026, peso 600)
| px | line-height | letter-spacing |
|---|---|---|
| 96 | 1,042 | -0,015em |
| 80 | 1,05 ou 1,0 | -0,015em |
| 72 | 1,0 | -0,012em |
| 64 | 1,0625 | -0,009em |
| 56 | 1,071 | -0,005em ou 0, conforme a página |
| 48 | 1,083 | -0,003em |
| 40 | 1,10 | 0 |
| 32 | 1,125 | +0,004em |
| 28 | 1,143 | +0,007em |
| 21 | 1,19 a 1,38 | +0,011em |
| 17 (SF Pro Text) | 1,235 a 1,47 | -0,022em |
| 12 (SF Pro Text) | 1,333 | -0,010em |

Na página do MacBook Air, o título de seção tem 80 px no computador, 64 até 1068 px e 48 até 734 px.

## Largura das fontes (medido, peso 600, em em, sem letterSpacing)
| Texto | SF Pro Display | Inter Display | Plus Jakarta |
|---|---|---|---|
| Seu vídeo pronto. Você só publica. | 14,98 | 15,48 | 16,70 |
| Edição que prende a atenção | 12,69 | 13,11 | 14,00 |
| 0123456789 | 6,02 | 5,79 | 5,97 |
| Altura da maiúscula | 0,71 | 0,728 | 0,745 |
| Altura do x | 0,52 | 0,516 | 0,541 |

A SF foi medida com `measureText` na página pública do apple.com; nenhum arquivo dela foi guardado. O Inter Display é 3,3% mais largo, então precisa de cerca de -0,015em a mais que a SF pra dar a mesma largura. A Jakarta é 11% mais larga.

## Conta da tabela
letterSpacing = valor da Apple no tamanho equivalente de celular, mais -0,015em. Título: 132 px = 48 de CSS, -0,003 - 0,015 = -0,018em. Gigante: 200 px = 72 de CSS, -0,012 (medido no CSS da AirPods Pro) - 0,015 = perto de -0,028em. Subtítulo: 72 px = 26 de CSS, +0,008 - 0,015 = perto de -0,010em (arredondado no olho). Corpo e legenda partem da SF Pro Text (17 px: -0,022em) e do Inter normal, e foram arredondados no olho. Número (-0,035em) é estimado.
Máximo de letras: medido com um texto de 300 letras em português. No tamanho cheio, o pior trecho de 13 letras do título deu 887 px e o de 9 letras do gigante deu 964 px, por isso existe `cabe()`.

## Acentos (Inter Display 600, em em)
Maiúscula com acento sobe 0,942; perninha desce 0,211. Soma 1,153, daí a entrelinha de 1,16 quando os dois se encontram. Minúscula com acento sobe 0,73, igual a um "b", e não pede nada.

## SF e New York no HIG (dito)
Tabela completa em `guias/17-tipografia/hig-typography.md`.
