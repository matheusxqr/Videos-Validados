# De onde vêm os números

"H" é a altura da letra. Vídeos a 24 ou 30 fps: a precisão de tempo é de mais ou menos 1 quadro (0,03 a 0,04 s). Guias completos em `apple-motion/guias/01-texto-cinetico/`.

| Movimento | Fonte | Valor | Tipo |
|---|---|---|---|
| Linha sobe | NaughtyyJuan, 5j4HmfgPCDI | 142% de H; 90% em 0,20 s; 99% em cerca de 0,5 s; rastro de 65% de H no 1º quadro | medido |
| Curva da linha | idem | `0.00, 0.88, 0.04, 1.00` | lido na tela |
| Palavra por palavra | idem | 97% de H; 50% em 0,1 s, 90% em 0,43 s, 99% em 0,8 s; passo 0,067 a 0,10 s; opacidade 0,47 a 0,50 s | medido |
| Curva da palavra | idem | `0, 1, .1, 1` em 1,5 s, erro 0,15 px; começo teórico a 2,05 H, 1º quadro visível a 0,97 H | ajuste meu às medidas |
| Caixa de seleção | Aias Vein, wYbnCUqBtVs | 13% da largura no 1º quadro, 50% em 0,1 s, 79% em 0,33 s, 95% em 0,68 s, para em cerca de 1,0 s; ajuste `.05, .5, .1, 1` em 1,2 s; preenchimento 25% (dito) | medido num ícone, não numa palavra |
| Tracking fecha | idem | cerca de 8% da largura em 0,2 s, volta 1% | medido |
| Letra a letra | Smertimba, -VCxTi8sJ-s | 62% de H (77% dito), para em 0,47 s, opacidade 0,27 s, passo 0,07 s | medido |
| Letra a letra | FxPheno, 0dUc-DvhB1w | passo 0,045 s; curvas `0.31,0.06,0.18,0.87` e `0.24,0.35,0.18,0.95` | medido, lido na tela |
| Troca de frase | Camp Keyframe, VRb4_kBUOr8 | sai em 0,17 s por 1,25 H; entra em 0,30 s de -1,5 H, `0.26,1.00,0.48,1.00`; escala 1 a 1,14 e 0,64 a 1 em 0,20 s | medido, lido na tela |
| Corte com fundo | Motion By Scott, Z_HE-jfK02s | prepara 10% de H em 0,13 s; entra de 70% de H em 0,43 s; sublinhado 0,17 s | medido, só a abertura |
| Recentrar ao ganhar palavra | idem | 76 px acelerando + 36 px freando, 0,13 s de cada lado | medido, só a abertura |

Sem medida, escolha minha: `linhas` com passo de 0,1 s e duração de 0,65 s, `sai`, `palavraQueTroca`, `cresce`, `degrade` (o do tutorial de cor anda por cerca de 0,7 s), `tracking` em 0,7 s e a entrada de 0,45 s na `trocaFrase` (a medida é 0,30 s; alonguei o fim).

## Recentrar quando a frase ganha palavra

Calcula o `layout` com a frase curta e com a longa. Desloca o bloco curto pela diferença do x da 1ª palavra, com `TX.CURVA.dentroFora` em 0,26 s, e faz a palavra nova entrar no meio desse movimento (0,13 s), nunca depois.
