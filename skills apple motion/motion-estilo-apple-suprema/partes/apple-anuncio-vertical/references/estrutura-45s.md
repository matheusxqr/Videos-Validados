# Estrutura de 45 s e regras de layout

## De onde vem
Os Shorts de instrução da Apple (15 a 26 s) seguem título, passos, feito, recapitulação e assinatura. Os de produto (cerca de 11 s) seguem situação, frase, nome, pausa e logo. Os 45 s abaixo são **adaptação nossa** dessas duas formas; a Apple não tem um vídeo assim entre os que vi.

| Tempo | Tela | O que o olho vê | Receita |
|---|---|---|---|
| 0,0 a 3,6 | Gancho | título em até 4 linhas, legível antes de 0,6 s | `titulo` |
| 3,6 a 8,4 | Problema | uma interface só, com a coisa parada | `chegaLado` |
| 8,4 a 12,0 | Promessa | uma frase no centro | corte seco |
| 12,0 a 17,5 | Passo 1 | celular e frase de 2 linhas | `chegaLado`, `empurrao` |
| 17,5 a 23,0 | Passo 2 | botão que vira folha | `botaoFolha` |
| 23,0 a 28,0 | Passo 3 | vídeo pronto no celular | `cortina` |
| 28,0 a 31,5 | Prova | a edição em tela cheia, sem texto | câmera aproxima 0,7 s |
| 31,5 a 36,0 | Recapitulação | 3 faixas, 1 palavra cada, 2,3 s paradas | `faixaSobe`, `recap` |
| 36,0 a 40,0 | Preço | número grande e uma linha | `titulo` |
| 40,0 a 45,0 | Chamada | frase, botão e nome, com 3 s parados no fim | `titulo` |

O texto vem do roteiro aprovado pelo Matheus. As frases da demo são só exemplo. Se a narração passar de 45 s, estica a prova e os passos; nunca encurta a recapitulação nem a chamada.

## Uma ideia por tela
- Uma frase de até 5 palavras por linha e um objeto. A Apple nunca mostra dois recados ao mesmo tempo nos vídeos que vi.
- Uma palavra na segunda cor, a que carrega a ação.
- O objeto entra primeiro; o texto o persegue 0,27 s depois.
- Tempo parado: pelo menos 1 s por frase curta. Na Apple, passos ficam de 1,8 a 4 s.

## Medidas de layout
| Item | Valor | Origem |
|---|---|---|
| Zona livre em anúncio | x 65 a 1015, y 269 a 1248 | Meta, por fonte de terceiro |
| Margem esquerda do texto | 98 | medido |
| Topo do título | 298 | medido |
| Título de gancho | 138 px, passo 148 | passo medido, corpo estimado |
| Frase de passo | 96 px, passo 104 | estimado, passo medido perto de 100 |
| Celular | 880 de largura, topo 620, sangra embaixo | medido |
| Frase central | centro em y 957 | medido |
| Letra mínima | 42 px | adaptado |
| Conteúdo das faixas | centros em y 430, 760 e 1090 | adaptado: original usa 3 faixas de 640 |
| Botão final | 620x150, raio 75, base até y 1248 | adaptado |

- Legenda falada: até 2 linhas, 56 px, linha de base em até y 1200. Se a frase da tela já é a fala, não repete legenda.
- Abaixo de y 1248 só fundo, corpo do celular ou cor. Nada que precise ser lido.
