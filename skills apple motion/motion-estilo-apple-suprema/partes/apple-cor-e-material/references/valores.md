# Origem dos valores

Documento = texto ou tabela da Apple. Medido = lido no pixel. Calculado = conta. Decisão = escolha minha pra luneta.

## Cores do sistema (documento, HIG Color), claro / escuro em RGB
| Cor | Claro | Escuro |
|---|---|---|
| Vermelho | 255,56,60 | 255,66,69 |
| Laranja | 255,141,40 | 255,146,48 |
| Amarelo | 255,204,0 | 255,214,0 |
| Verde | 52,199,89 | 48,209,88 |
| Menta | 0,200,179 | 0,218,195 |
| Azul-petróleo | 0,195,208 | 0,210,224 |
| Ciano | 0,192,232 | 60,211,254 |
| Azul | 0,136,255 | 0,145,255 |
| Índigo | 97,85,245 | 109,124,255 |
| Roxo | 203,48,224 | 219,52,242 |
| Rosa | 255,45,85 | 255,55,95 |
| Marrom | 172,127,94 | 183,138,102 |
| Cinza | 142,142,147 | 142,142,147 |
| Cinza 2 | 174,174,178 | 99,99,102 |
| Cinza 3 | 199,199,204 | 72,72,74 |
| Cinza 4 | 209,209,214 | 58,58,60 |
| Cinza 5 | 229,229,234 | 44,44,46 |
| Cinza 6 | 242,242,247 | 28,28,30 |

## Hierarquia de texto (medido nos diagramas de Dark Mode)
| Nível | No branco | No preto | Opacidade |
|---|---|---|---|
| Primário | 000000 | FFFFFF | 100% |
| Secundário | 8A8A8E | 8D8D93 | 60% |
| Terciário | C4C4C6 | 47474A | 30% |
| Quaternário | DCDCDD | 2A2A2C | 18% |

A tinta do nível 2 em diante é #3C3C43 no claro e #EBEBF5 no escuro (fonte de terceiros, noahgilmore.com, iOS 13; bate com o pixel).

Por que a luneta usa 68% e não 60%: tinta #2B180A a 60% no pergaminho dá 4,33:1, abaixo do piso de 4,5. A 68% dá 5,59.

## Fundos
- Apple claro agrupado: #F2F2F7 com cartão branco, contraste 1,12 entre os dois. Luneta: 1,11 (calculado). Mesma lógica.
- Apple escuro: base #000000, elevado #1C1C1E, depois #2C2C2E. O mais perto é o mais claro (documento e medido).
- Separador iOS 13: 29% no claro e 60% de cinza no escuro (terceiros). Luneta 18%: decisão.

## Letra, tamanho padrão do iOS (documento), em pt e em px do quadro
| Estilo | pt | px |
|---|---|---|
| Título grande | 34/41 | 94/113 |
| Título 1 | 28/34 | 77/94 |
| Título 2 | 22/28 | 60/77 |
| Título 3 | 20/25 | 55/69 |
| Corpo | 17/22 | 47/61 |
| Nota | 13/18 | 36/50 |
| Mínimo | 11 | 30 |

Isso é tamanho de interface dentro do cartão. Frase de tela é bem maior: ver `apple-tipografia`.

## Contraste e toque (documento)
4,5:1 até 17 pt; 3:1 a partir de 18 pt ou negrito; 7:1 como meta pra letra pequena em cor própria. Controle 44x44 pt, mínimo 28x28. Folga de uns 12 pt em volta de controle com contorno e 24 pt sem.

## Sombra
- Botão do PNG do HIG, 182 px de diâmetro: máximo de 3,1% de preto, desce uns 35 px (19%), 10 a 15 px dos lados, nada em cima (medido).
- Vidro na sessão 219: perto de 3% em fundo liso (714 s) e 12% sobre texto (724 s) (medido).
- `superficie()` foi calibrada pra esses dois números: 3,5% em fundo liso e 11,8% sobre texto (medido na minha renderização, logo abaixo da borda de um botão de 182 px). O limite de 320 px no tamanho é decisão.

## Raio
- `raio de dentro = raio de fora - folga` (dito, 356 em 3:32, e medido no diagrama de 214 s).
- Cápsula: raio = metade da altura (dito).
- A Apple não publica o raio de cartão nas páginas que li. 78 px vem da skill `apple-composicao`.
- Canto suave de `forma()`: aproximação minha, começa a 1,25 r. Não é a fórmula da Apple.

## Movimento
- Frase da 356 (91,9 s): opacidade ajusta em S cúbico de 1,85 s (erro médio 1,2%); subida ajusta em (1-u)^3,25 de 2,1 s com 18 px num quadro de 540 (erro 0,14 px). A entrelinha é 73 px, então a subida é 25% dela (medido e ajustado).
- Menu da 219 (305,2 s): abre em 8 a 9 quadros de 30 fps, uns 0,3 s; o texto começa uns 1,4x maior e borrado (medido no olho, por quadro). A curva `1-(1-u)^3` é estimada.
