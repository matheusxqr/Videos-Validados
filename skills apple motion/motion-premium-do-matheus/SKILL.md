---
name: Motion premium do Matheus
description: Cria motion design premium, fluido e sincronizado em código (Canvas
  2D, 1080x1920, 60 fps), com easing, motion blur, overlap, squash and stretch e
  efeitos sonoros medidos num reel de referência. Use pra reels e vídeos
  explicativos animados, pra recriar um vídeo de motion 1:1 e pra consertar
  animação travada, dura ou sem vida.
example-prompt: Faz um reel de 30 segundos em motion explicando meu produto, no
  estilo azul do vídeo das cinco regras, com narração e efeitos sonoros.
---

# Motion premium

Resultado: um MP4 vertical 1080x1920 a 60 fps em que nada para, cada coisa tem peso, cada movimento importante tem som e a tela acompanha a fala. Tudo é função do tempo, então qualquer quadro sai igual toda vez.

## As cinco regras
1. **Easing.** Entra rápido e freia. Saída é curva de entrada invertida e mais curta. Linear só pra giro e deriva.
2. **Motion blur.** Só em quem corre e só enquanto corre. Texto de leitura fica nítido.
3. **Overlap.** O próximo começa com 70 a 90% do anterior percorrido. Cena nova aparece antes de a velha sumir. Entre eventos, deriva lenta.
4. **Squash and stretch.** Amassa em 1 quadro no impacto, volta com mola. Texto de leitura, logo e câmera não deformam.
5. **Som.** O pico do som cai no quadro do impacto, de 0 a 33 ms depois, nunca antes.

## Números de partida
| O quê | Duração | Curva |
|---|---|---|
| Letra entrando | 130 a 200 ms cada, uma a cada 17 a 27 ms | `E.outCubic` + salto da linha (`T`) |
| Palavra ou linha | 350 a 450 ms, frase toda até 500 ms de escada | saída forte |
| Ícone, bolinha, selo | 350 a 500 ms | `mola(t, 2.3 a 3.4, .5)` |
| Cartão | 450 a 600 ms, passa do ponto até 10% | `mola(t, 2.4, .55)` |
| Painel que troca a cena | 287 ms | `E.varre` |
| Cena que encolhe em selo | 380 a 460 ms | `KENC` ou `E.encolhe` |
| Linha se desenhando | cerca de 1 s | `E.traca` |
| Saída com desfoque | 180 a 400 ms, 60 a 75% da entrada | `E.inQuad` |
| Deriva da cena parada | 2 a 5 s, escala 1 a 1,06 | linear ou seno |
| Clique | 3 quadros a 30 fps descendo até .91, 3 subindo | |

Ritmo: cena nova a cada 2 s em média, 1,5 a 3 eventos por segundo, nenhum buraco acima de 0,8 s, um foco forte por vez. A cena muda até 0,3 s antes da frase falada.

## Gancho inicial
- Todo gancho inicial dura 1,5 s, com a frase legível já no primeiro quadro. Não estenda nem encurte sem pedido, porque o ritmo do vídeo inteiro é calculado a partir dele.

## Fundo com imagens que passam atrás do conteúdo
- Nas faixas de cima e de baixo, use a própria imagem ampliada, desfocada e bem escura (opacidade alta, perto de 70 a 80%). Não use preto chapado, porque cobre o vídeo e some com a imagem.
- Mantenha o meio nítido e igual ao resto da cena, porque o conteúdo principal precisa ler bem.
- Aplique a mesma regra no começo e nas imagens que passam atrás do elemento final.

## Fluxo
1. **Roteiro e formato.** Fecha as frases, a duração e onde vai publicar. Estrutura que funciona: gancho com dor (0 a 3 s), promessa com número, blocos numerados, frase final com ação, fim que emenda no começo. Se for copiar um vídeo, lê antes `references/recriar-1a1.md`.
2. **Voz primeiro.** Gera a narração, transcreve com tempos e monta o cronograma: por frase, início, fim, cena, evento forte. Nunca acelera a voz pra caber: encurta o texto.
3. **Projeto.** Copia `assets/projeto` pra tua pasta. Texto de tela em `src/textos.js`, cenas em `src/cenas.js`, montagem e janelas de desfoque em `src/main.js`. API em `references/motor.md`.
4. **Quadro-chave antes de animar.** Desenha o momento cheio de cada cena, confere com `shot.py`, só depois anima entrada, vida e saída.
5. **Passe de movimento, nesta ordem:** poses e tempos, curvas, sobreposição, deformação, deriva, desfoque. O desfoque entra por último porque pesa no render.
6. **Conferência de movimento.** `check.py` aponta meio segundo parado, batida sem movimento e salto de um quadro. Olha tiras com `shot.py --strip` nas transições. Salto de um quadro em troca de cena por painel é esperado; em objeto é erro.
7. **Som.** Lista os eventos em `cues.json` com os mesmos tempos das cenas, gera com `mix_sfx.py`, mistura com `mixa.py`. Kit pronto em `assets/sfx`. Efeitos tech (cliques, bips, glitches, obturador) entram no tempo dos cortes e da interface. A música de fundo fica cerca de 40% mais baixa que a voz.
8. **Render e entrega.** `render.py`, junta o som com ffmpeg e confere o arquivo final, não o projeto.

```bash
pip install -r scripts/requirements.txt          # num venv; precisa também de ffmpeg, ImageMagick e Chrome (CHROME=/caminho)
python scripts/shot.py meu 0.6 1.2 --sheet folha.jpg
python scripts/shot.py meu --strip 1.9 0.0333 12 --sheet tira.jpg
python scripts/check.py meu 30
python scripts/mix_sfx.py --dur 30 --cues meu/cues.json --saida meu/sfx.wav
python scripts/mixa.py meu/mix.json              # formato no topo do arquivo
python scripts/render.py meu meu/video.mp4 30 60
ffmpeg -i meu/video.mp4 -i meu/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart meu/final.mp4
```
O render abre 2 navegadores e retoma de onde parou se rodar de novo; mudou cena, apaga antes a pasta `video.mp4.partes`. Roda um por vez, em segundo plano, e não abre outro Chrome pesado junto.

## Quando abrir cada referência
| Situação | Arquivo |
|---|---|
| Movimento duro, robótico ou mole | `references/1-easing.md` |
| Rápido parece travado, ou o desfoque suja o texto | `references/2-motion-blur.md` |
| Tela morta, tudo entra junto, transição seca | `references/3-overlap.md` |
| Sem peso, sem impacto, borracha demais | `references/4-squash-stretch.md` |
| Escolher, sincronizar, gerar ou mixar som | `references/5-sfx.md` |
| Cor, tipo, composição e linguagem do reel | `references/estilo-reel.md` |
| Função do motor, peça pronta, armadilha técnica | `references/motor.md` |
| Copiar um vídeo existente | `references/recriar-1a1.md` |
| Ver uma técnica aplicada num vídeo inteiro | `assets/exemplo-reel/` (cenas reais, só pra consultar) |

`scripts/easing.js`, `motionblur.js`, `overlap.js` e `squash.js` são módulos soltos pra usar em Remotion, GSAP ou HTML. O motor do projeto já tem o equivalente.

## Limites
- O estilo azul é o ponto de partida, não obrigação. Com marca própria, troca cor, fonte e peças e mantém os números de movimento.
- Um reel de outra pessoa se recria pra estudo. Antes de publicar, texto, arroba e identidade têm que ser do dono do vídeo novo. Os textos de `assets/exemplo-reel` são de terceiro.
- Marcas de terceiros que aparecem em fotos ou imagens não são removidas, recortadas nem borradas por iniciativa própria. Se algum elemento puder atrapalhar a publicação (anúncio, política da plataforma), mostra o quadro e o tempo ao Matheus e deixa ele decidir, porque ele pode manter a marca mesmo assim.
- Som dentro desta skill é só síntese própria ou CC0. Música e efeito de banco com licença mais restrita entram no vídeo, nunca aqui.
- Nada de `Math.random`, relógio ou estado entre quadros: quebra o render em paralelo.
- Antes de publicar, confirme a licença da música de fundo. Não use trilha sem licença no vídeo final.

## Exemplos dos trabalhos do Matheus
Quando precisar mostrar exemplos dos trabalhos do Matheus, usar os vídeos do portfólio oficial https://aluneta.pages.dev/ e os arquivos originais correspondentes (achar o original em Shared/Videos/meus ou na pasta do portfólio).

O mapa de cada vídeo do site pro original, com as marcas de terceiros marcadas, está em `/var/lib/openbot/OpenBot/Shared/ofertas/super-swarm-3012/W1-05/portfolio-map.md` (30/12/2026). Se o site mudou depois disso, confere de novo.

## Só está pronto quando
- [ ] `ffprobe` no arquivo final mostra 1080x1920, 60 fps, duração certa e áudio.
- [ ] Quadros tirados do MP4 final batem com a cena, inclusive nas emendas (o render junta pedaços de 5 s).
- [ ] `check.py` sem parada que não seja intencional.
- [ ] Nenhum texto cortado, colado ou com fantasma. Texto principal lê num celular.
- [ ] Cada evento forte tem som no quadro certo; nem todo evento precisa de som.
- [ ] Volume perto de -14 LUFS, pico até -1 dB, voz transcrita de novo no arquivo final sem perder frase.
- [ ] A entrega diz o que ninguém ouviu ou não deu pra conferir, e lista as licenças.
