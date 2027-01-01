# Estilo do reel das cinco regras

Medido no vídeo original de 59,9 s e aplicado na recriação. As cores e tamanhos estão no espaço 720x1280 do motor.

## Cor
| Uso | Valor |
|---|---|
| Fundo claro | `#f5f8fa` no centro até `#e0e4ed` nos cantos: `fundo('luz')` |
| Fundo azul | `#092db3` embaixo à esquerda até `#3c96fd` em cima à direita: `fundo('azul')` |
| Fundo escuro | `#05091a` com dois brilhos azuis: `fundo('noite')` |
| Texto no claro | `#0a1642`, destaque em degradê vertical `#2979fa` a `#1147d7` |
| Texto no escuro | branco, destaque `#b0daff` a `#68b0ff` |
| Texto no azul | branco nos dois pesos |

Alterna claro, azul e escuro entre cenas. A troca de fundo já conta como evento.

## Texto
- Plus Jakarta Sans, peso 450 no normal e 740 no destaque, tracking -.042. Uma palavra destacada por linha.
- Largura útil de 65 a 85% da tela, centro entre 40 e 50% da altura, os 30% de baixo livres pra interface do Instagram.
- Nome do conceito grande, demonstração visual no meio, frase curta de fechamento.

## Peças
- Pílula azul com degradê horizontal e sombra azul. Pílula branca com borda azul fina.
- Cartão branco com sombra suave e um brilho que corre pela borda (`cartao(..., {ang: t * 130})`). Canto contínuo, balanço de 2 a 4 graus.
- Esferas azuis brilhantes. Na frente, duas ou três grandes e desfocadas dão profundidade e andam mais rápido (cerca de 75 px/s contra 9 px/s do cartão, em 1080).
- Anéis finos que crescem sem parar atrás do objeto principal.
- Mão de clique, avião de papel, cadeado, onda de som e pincel de sublinhado já estão em `pecas.js`.

## Transições usadas
| Transição | Como | Exemplo no código |
|---|---|---|
| Objeto engole a tela | círculo cresce até cobrir tudo e revela a cena nova | fim da `cena2` |
| Cena vira selo | tela cheia encolhe até o ícone numerado | `encolheCena` + `KENC` em `main.js` |
| Painel com arco | cena nova sobe por cima com borda curva | `entraCena(..., 'baixo', 0, {arco: 46, par: 0})` |
| Saída de lado com foco | conteúdo escapa e desfoca, sem sumir seco | `saiLado` |
| Volta ao começo | o avião de papel fecha o último quadro e abre o primeiro | `cena27` e `cena1` |

## Ritmo medido
- Cerca de 26 trocas de cena em 59,8 s, mediana de 2 s por cena.
- Um pico de movimento a cada 0,55 s na mediana, no máximo 1,33 s.
- No máximo 3 quadros quase iguais seguidos.
- Gancho até 3,4 s, promessa até 9 s, cinco blocos até 46,8 s, oferta até 56,8 s, chamada pra comentar até 59,2 s.

## O que faz parecer caro
1. A forma de uma cena vira o começo da outra.
2. O fundo e os anéis andam enquanto o texto é lido.
3. O erro é mostrado antes do certo: sem desfoque e com desfoque, sem som e com som.
4. O silêncio de quase 3 s antes do "agora, com" aumenta o impacto do som que volta.
5. Sombra colorida da mesma família do objeto, nunca preta pura.
