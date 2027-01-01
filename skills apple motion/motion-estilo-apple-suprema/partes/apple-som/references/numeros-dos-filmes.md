# O que foi medido nos filmes da Apple

Filmes de produto em 16:9 tirados da apple.com. LUFS pela BS.1770, conta própria. Andamento por autocorrelação do ataque: o número entre parênteses é a confiança (1 seria perfeito). Cortes por diferença de quadros em miniatura; dissolve pode ter escapado.

| filme | duração | volume | pico de amostra | andamento | ataques/s | cortes | plano mediano |
|---|---|---|---|---|---|---|---|
| Mac mini | 38,0 s | -16,1 LUFS | -4,4 dBFS | incerto (0,14) | 2,8 | 25 | 0,38 s |
| Creator Studio | 30,0 s | -16,1 | -0,8 | 120 (0,47) | 3,5 | 12 | 1,96 s |
| AirPods 5 | 44,6 s | -16,0 | -1,4 | 87 ou 174 (0,73) | 5,0 | 17 | 2,10 s |
| Mac Studio | 77,6 s | -15,6 | -1,0 | 89 ou 178 (0,51) | 4,0 | 77 | 0,60 s |
| iPhone Air | 144,7 s | -15,0 | 0,0 | incerto (0,18) | 3,2 | 40 | 2,67 s |

"Ataques" somam música e efeitos: não é a quantidade de efeitos.

## Efeitos citados na legenda oficial
| filme | efeitos citados | exemplos |
|---|---|---|
| Creator Studio | 3 em 30 s | clique 15,0; papel 21,9; whoosh 25,3 |
| AirPods 5 | 8 em 45 s | tons do produto 11,0, 15,3, 31,6, 34,5; teclas e Siri 25,4; cliques e estalo 39,7 |
| Mac Studio | 6 em 78 s | teclas 18,7 e 44,6; clique 35,9; bipes 50,9; whoosh 52,4; cliques 58,6 |
| Mac mini | 7 em 38 s | choque e peças caindo 5,0; esforço 6,2 e 10,8; motor e pneus 13,4; estrondo 29,1. Tudo piada da cena |
| iPhone Air | 3 em 145 s | peças caindo 61,6; obturador 87,4 e 90,9 |

A legenda só cita o que importa pra entender, então pode haver efeito sem citação. Ainda assim aponta pro mesmo lado: som de produto e de gesto, quase nenhum sopro.

## Corte e batida
Cortes a até 42 ms da grade, contra o que o acaso daria:

| filme | acerto | acaso |
|---|---|---|
| Creator Studio, 1/4 de tempo | 42% | 34% |
| Mac Studio, primeira parte | 57% | 50% |
| Mac Studio, segunda parte | 43% | 49% |
| AirPods 5 | 47% | 49% |

Não prova sincronia nem prova que ela não existe: o andamento é estimado e o detector de cortes é simples. No Creator Studio, entre 24 e 27 s, os golpes caem a cada 0,5 s e cada frase nova ocupa uns 2 golpes. Aí o casamento é visível.

## Quedas de volume (janelas de 50 e 100 ms)
| filme | quando | o que acontece |
|---|---|---|
| Mac Studio | 19,7 a 21,0 s | -15 cai pra -29, depois até -45; volta a -17 em 0,1 s, com a tela "TRAIN" logo depois |
| Creator Studio | 22,05 s | 50 ms em -50; depois só o papel, entre -19 e -28 |
| Creator Studio | 16,4 a 16,6 s | -14 cai pra -44 e volta a -10 perto da troca pra "Prompt it." |
| AirPods 5 | 9,8 a 10,1 s | -22 murcha até -31 e entra em -12 junto da cena azul |
| AirPods 5 | 25,4 a 26,6 s | música uns 8 dB mais baixa enquanto a Siri aparece e as letras são digitadas |
| Mac Studio | 51,3 a 53,5 s | música uns 10 dB mais baixa pros bipes e o whoosh |

Finais: Mac Studio murcha em cerca de 1 s e deixa 1,5 s mudo; AirPods e iPhone Air murcham em 1,5 a 2 s.
