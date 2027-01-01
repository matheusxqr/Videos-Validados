# Medições: degrau, tempo e contraste

Métrica **degrau** (minha): desvio, em níveis de 0 a 255, entre a luminância do quadro e a ideal em float, depois de média de 25x25 px. Menor é melhor. Trecho de 1080x960, 24 quadros. Quadros de transição não foram medidos, só olhados.

## Grão, imagem crua de 8 bits
| | noite | pergaminho | cobre |
|---|---|---|---|
| Sem grão | 0,202 | 0,251 | 0,177 |
| Grão cinza 1,6 | 0,076 | 0,082 | 0,067 |
| Grão por canal 1,6 | 0,056 | 0,058 | 0,055 |

Grão 1,0 a 1,1 não segura no vídeo; 2,4 não melhora.

## Caminho do render.py atual (JPEG 96, conversão pra YUV 8 bits)
| | noite | pergaminho | cobre |
|---|---|---|---|
| Sem grão | 0,349 | não medido | não medido |
| Grão cinza | 0,285 | 0,278 | 0,200 |
| Grão por canal | 0,155 | 0,160 | 0,113 |
| Por canal e passo em float | 0,088 | 0,094 | 0,092 |

A perda vem do arredondamento na conversão, não do JPEG: qualidade 100 quase não ajuda (0,260 na noite, com grão cinza).

## Depois do x264 crf 17
| Fundo | PNG ou cru | JPEG 96 | Bitrate cru |
|---|---|---|---|
| noite | 0,098 | 0,166 | 2,7 Mb/s |
| pergaminho | 0,080 | 0,168 | 2,1 Mb/s |
| cobre, grão a 10 fps | 0,069 | 0,127 | 10,1 Mb/s |

Simulando a rede social (crf 23, teto de 4 Mb/s): 0,140, 0,151 e 0,117 no cru; 0,190, 0,197 e 0,154 no JPEG. Grão trocando a 30 fps custa 16 Mb/s.

## Tempo por quadro 1080x1920, Chrome real na VPS ocupada (mínimo / mediana)
| Caso | ms |
|---|---|
| pergaminho | 10,5 / 16,3 |
| noite | 9,4 / 18,3 |
| cobre | 10,5 / 21,0 |
| transição | 11,2 / 15,9 |
| tudo ligado | 10,9 / 19,1 |
| blurProgressivo 300 px | 18,8 / 27,1 |
| blurProgressivo 600 px | 38,4 / 54,7 |

## Contraste na área de texto, ao longo de 30 s
| Fundo | Cor do texto | Razão |
|---|---|---|
| pergaminho | #2B180A | 14,0 a 16,2 |
| pergaminho | #A95821 | 4,2 a 4,9 |
| pergaminho | #C98A42 | 2,4 a 2,8 |
| noite | #F6F0E9 | 12,5 a 15,7 |
| noite | #C98A42 | 4,8 a 6,1 |
| noite | #A95821 | 2,8 a 3,5 |
| cobre | #F6F0E9 | 2,6 a 6,7 |
| cobre | #2B180A | 2,2 a 5,7 |
