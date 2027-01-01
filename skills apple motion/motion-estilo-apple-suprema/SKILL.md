---
name: "Motion estilo Apple (suprema)"
description: "Cria reel ou anúncio vertical inteiro no estilo dos comerciais da Apple, minimalista, com interface de verdade, texto que sobe com motion blur e som macio, em Canvas 2D a 60 fps. Reúne 24 guias medidos quadro a quadro em filmes, keynotes, HIG e tutoriais, mais um projeto completo de exemplo. Use quando pedirem vídeo estilo Apple, premium, limpo, promo de app ou de serviço, ou consertar motion com cara de template."
example-prompt: "Faz um reel de 40 segundos estilo Apple pra minha marca, com esse roteiro e essa narração."
---

# Motion estilo Apple

Resultado: MP4 1080x1920 a 60 fps, com voz, música e efeitos, em que cada fala aparece como uma frase curta e um elemento de interface real.

## Regras que valem sempre
1. Uma ideia por tela: uma frase de até 4 palavras e no máximo um componente. A fala diz o resto.
2. Nunca bolinha, metáfora abstrata ou enfeite. Janela, conversa, lista, cartão, cursor, botão, régua e número contam a história.
3. Texto entra de baixo pra cima ou de cima pra baixo, palavra por palavra, com motion blur. Sai mais rápido do que entrou.
4. O elemento de uma cena vira o da próxima: clipe vira anexo da conversa, painel vira linha da lista, cartão vira miniatura, seleção vira botão.
5. A próxima coisa começa em 90% do percurso da anterior. Pausa só pra ler ou antes da marca.
6. Dois fundos (claro quente e escuro quente) e uma cor de destaque. Verde só em seleção, sucesso e chamada.
7. Nada da Apple em cena: nem logo, nem SF Pro, nem anéis, nem imagem dos filmes. Usa Inter.
8. Número, preço, cliente e prazo só o que a pessoa passou.

## Fluxo
1. **Voz primeiro.** Transcreve com tempo por palavra. Cada frase vira uma cena de 1,5 a 4 s. Nunca acelera a voz, só muda as pausas.
2. **Roteiro visual.** Uma linha por cena: frase na tela, componente, como entra, como vira a próxima. Lê `partes/apple-promo-servico/GUIA.md` pra serviço, `partes/apple-promo-de-app/GUIA.md` pra app e `partes/apple-anuncio-vertical/GUIA.md` pro gancho e a chamada.
3. **Base.** Copia `assets/projeto-exemplo` e troca as cenas em `src/cenas.js` e a ordem em `src/main.js`. Os clipes `src/v/a0-01.jpg` a `a2-60.jpg` não vêm juntos: gera com `ffmpeg -ss INICIO -i video.mp4 -frames:v 60 -vf fps=30,scale=810:1440 -q:v 3 src/v/a0-%02d.jpg`.
4. **Olha antes de renderizar.** `ferr/shot.py . 1.5 3.6 9 --sheet folha.jpg` e, nas trocas de cena, `--strip INICIO 0.1 16`. Procura palavra em cima de palavra, tela vazia, pedaço que ficou pra trás e texto perto da borda.
5. **Renderiza.** `ferr/render.py . video.mp4 DURACAO 60`. Continua de onde parou; se mudou cena, apaga a pasta `.partes`.
6. **Som.** O pico de cada efeito cai no meio do movimento ou no clique. Modelo em `assets/projeto-exemplo/som/cues.py`, com os sons de `partes/apple-som/assets/sons`. Depois `scripts/mix_sfx.py` e `scripts/mixa.py`. A virada da música cai na virada do texto, e a música cala um instante antes da marca.
7. **Confere o MP4.** `scripts/confere_mp4.py video.mp4` mostra saltos, trechos parados e tela preta. Mede -14 LUFS e transcreve de novo pra ver se a voz ficou inteira.

## Qual parte abrir
Abre só o que a cena precisa. Cada guia traz valores, código em `scripts/` e imagem em `references/` ou `assets/`.

| Preciso de | Abre |
|---|---|
| layout, tamanho e corte do texto | `partes/apple-composicao/GUIA.md`, `partes/apple-tipografia/GUIA.md` |
| entrada, saída e troca de frase | `partes/apple-texto-cinetico/GUIA.md` |
| frase gigante que enche a tela | `partes/apple-frase-em-bloco/GUIA.md` |
| vídeo quase só de texto | `partes/apple-filme-tipografico/GUIA.md` |
| ritmo de filme de iPhone | `partes/apple-comercial-iphone/GUIA.md` |
| botão, lista, conversa, cursor, calendário, player | `partes/apple-componentes/GUIA.md` |
| janela de computador, digitação, linha do tempo | `partes/apple-janelas-macos/GUIA.md` |
| celular em perspectiva | `partes/apple-celular-3d/GUIA.md` |
| números e provas | `partes/apple-bento-numeros/GUIA.md` |
| curva e duração | `partes/apple-easing-timing/GUIA.md`, `partes/apple-movimento/GUIA.md` |
| troca de cena | `partes/apple-transicoes/GUIA.md`, `partes/apple-morph/GUIA.md` |
| câmera, perspectiva, carrossel | `partes/apple-camera-3d/GUIA.md` |
| cor, raio, camada | `partes/apple-cor-e-material/GUIA.md` |
| fundo e brilho sem faixas | `partes/apple-fundos/GUIA.md` |
| sombra e fio de luz | `partes/apple-luz-e-sombra/GUIA.md` |
| vidro | `partes/apple-vidro/GUIA.md` |
| motor pronto, sem usar o do exemplo | `partes/apple-motor-canvas/GUIA.md` |
| som | `partes/apple-som/GUIA.md` |

## Números de partida
| O quê | Valor |
|---|---|
| texto entra | 0,5 a 0,7 s, 0,06 s entre palavras |
| texto sai | 0,24 a 0,32 s |
| painel vira outro painel | 0,5 a 0,6 s |
| cursor arrasta | 0,35 a 0,85 s, com clique 0,02 a 0,16 s antes |
| cursor entra e sai | vem de fora da tela em 0,4 a 0,5 s e, depois do último clique, acelera pra fora em 0,4 s; nunca some parado no lugar |
| fundo claro vira escuro | 0,7 s, onda de baixo pra cima com passagem em cobre |
| marca | 0,7 s de silêncio antes, pelo menos 1,5 s na tela |
| última tela | 2,5 s parada com a chamada legível |

## Erros já vistos
- Palavra nova nascendo em cima da antiga quando o bloco sobe: começa a nova abaixo da antiga e faz as duas subirem juntas.
- Objeto rápido com cópias visíveis no desfoque: aumenta os subquadros (12 a 24), não o borrão.
- Cinza no meio da troca de claro pra escuro: passa por uma cor da paleta.
- Desenho dentro de retorno de função que troca o contexto: guarda e devolve o contexto antigo, senão a peça fica pra trás na saída.
- Quadro em faixas nos degradês: converte em ponto flutuante antes do yuv420p, como em `ferr/render.py`.

## Limites
Os guias foram medidos em quadros e testados em imagem parada. O que está em `assets/projeto-exemplo` rodou num vídeo inteiro. Imagens de referência servem pra consulta e não entram em vídeo.
