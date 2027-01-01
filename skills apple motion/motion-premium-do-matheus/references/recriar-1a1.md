# Recriar um vídeo de motion 1:1

Objetivo: mesmo desenho, mesmo tempo e mesmo movimento, sem usar pixel nem áudio do original.

1. **Abre o original.** `ffprobe` pra fps e duração. Extrai todos os quadros: `ffmpeg -i ref.mp4 -vf scale=flags=accurate_rnd+full_chroma_int ref/f/%04d.png`. PNG, nunca JPG: o JPG do ffmpeg ignora a matriz bt709 e desvia o azul em até 9 níveis. Transcreve com tempos.
2. **Mapa de cenas.** Folhas de contato a 2 quadros por segundo, depois tiras quadro a quadro em cada troca. Anota início, fim, fundo, textos literais, objetos e o que liga uma cena na outra.
3. **Mede, não chuta.** Posição, largura, giro e opacidade por quadro. Cor lida em pixel de área lisa, no PNG. Fundo em degradê: ajusta por mínimos quadrados na mediana de vários quadros. Largura do texto medida de tinta a tinta, porque `T` usa isso.
4. **Escreve os tempos como `trilha`.** Os pontos medidos passam direto. Curva pronta só quando ela erra menos de 2 px contra a medição.
5. **Quadro parado primeiro.** Cada cena no momento cheio, lado a lado com `compara.py`. Depois a entrada e a saída a cada quadro.
6. **Corrige pela ordem do que mais aparece:** composição, tempo, cor, sombra, brilho.
7. **Separa o que é teu.** Texto e arroba em `textos.js`, pra trocar sem mexer nas cenas.

```bash
python scripts/compara.py meu ref.mp4 lado.jpg 0.5 1.2 2.1 3.4
```

## Lições
- Tempo lido em folha de contato sai de 15 a 35 ms adiantado. Confere no quadro exato antes de travar a tabela.
- Original a 30 fps tem o desfoque dentro do quadro. Renderizar a 60 fps deixa mais liso, mas a comparação precisa ser no instante do quadro original.
- Salto num quadro só pode ser do original. Olha se ele também tem antes de "consertar".
- Nas partes calmas o original também quase para. Iguala a calma dele, não inventa movimento.
- Confere a cor no MP4 final, em pontos lisos, contra o original. Sem `accurate_rnd` o ffmpeg escurece tudo de 2 a 4 níveis (o `render.py` já usa).
- Som novo: os eventos vêm da tela, não da separação do áudio original.
- A diferença que sobra costuma estar em brilho de esfera, ícone de terceiro e alguns milissegundos. Diz isso na entrega.
