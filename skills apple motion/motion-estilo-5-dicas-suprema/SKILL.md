---
name: "Motion estilo 5 dicas (suprema)"
description: "Edita um reel vertical inteiro no estilo do vídeo 5 dicas v1: mesmas cenas, transições, ritmo e easing, com texto, narração e cores da marca do vídeo novo. Traz o projeto completo da v1, o recolorizador, 41 efeitos e os scripts de render. Use quando o usuário pedir vídeo no estilo das 5 dicas, das cinco regras ou da v1, ou um motion premium e fluido de venda, anúncio ou explicação pra uma marca."
example-prompt: "Faz um reel de venda pra minha marca no estilo do 5 dicas v1, com as minhas cores e essa narração."
---

# Motion no estilo 5 dicas v1

Resultado: MP4 1080x1920 a 60 fps que parece irmão da v1, só que com o assunto e a identidade do vídeo novo. A base é sempre `assets/projeto-v1`: adapta cena pronta, não inventa outro estilo.

## O que define o estilo
1. Fundo claro, cor e escuro se alternam; quase nunca duas telas claras iguais seguidas sem uma transição forte no meio.
2. Uma cena a cada 2 s, com um objeto principal no meio e uma frase curta. Uma palavra destacada por linha.
3. A forma de uma cena vira o começo da outra: bola engole, tela encolhe em ícone, cor sobe com arco.
4. Tudo entra rápido e assenta devagar. Anéis, brilho da borda e deriva seguem andando enquanto se lê.
5. O último quadro emenda no primeiro.

## Fluxo
1. **Narração pronta ou gerada primeiro.** Transcreve com tempo por palavra. A voz nunca é acelerada; pode ganhar respiro entre frases, cortando só no silêncio.
2. **Cada frase escolhe uma cena da v1.** Usa a coluna "serve pra dizer" de [references/cenas.md](references/cenas.md). Frase de 1 a 3 s, uma cena; lista falada, um item por palavra.
3. **Cor e marca.** Segue [references/marca.md](references/marca.md) e `scripts/recolore.py`.
4. **Cada cena nova copia os números da antiga.** Escreve `const DX = inicioNovo - inicioAntigo` e, dentro da cena, `const t = tt - DX`. As chaves de `trilha` ficam iguais às da v1; muda texto, ícone e largura. É isso que preserva ritmo e easing. Exemplo inteiro: `assets/exemplo-marca/reel.js` e `main.js`.
5. **Batida na palavra.** O impacto visual (carimbo, palavra gigante, pino, clique) cai na palavra falada, com até 0,2 s de diferença. A cena troca de 0 a 0,3 s antes da frase.
6. **Montagem em `main.js`.** `cena(inicio, fim, fn)`: a última registrada fica na frente. A cena velha continua até a nova cobrir a tela inteira, senão aparece um buraco preto. Leva junto as janelas `MB` da transição, deslocadas pelo mesmo `DX`.
7. **Som.** Desloca também os efeitos de `assets/projeto-v1/cues-v1.json` pelo `DX` da cena. Tabela abaixo. Exemplo: `assets/exemplo-marca/cues.py`.
8. **Confere, renderiza, confere o arquivo final.**

```bash
pip install -r scripts/requirements.txt       # num venv; precisa de ffmpeg, ImageMagick e Chrome (CHROME=/caminho)
python scripts/recolore.py assets/projeto-v1/src meu/src paleta.json
cp -r assets/projeto-v1/src/{video.html,fonts} meu/src/
python scripts/shot.py meu 0.6 1.2 2.4 --sheet folha.jpg
python scripts/shot.py meu --strip 1.9 0.0333 12 --sheet tira.jpg
python scripts/check.py meu DURACAO
python scripts/mix_sfx.py --dur DURACAO --cues meu/cues.json --saida meu/sfx_stem.wav
python scripts/mixa.py meu/mix.json
python scripts/render.py meu meu/video.mp4 DURACAO 60
ffmpeg -i meu/video.mp4 -i meu/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart meu/final.mp4
```
Render em segundo plano e um por vez. Mudou cena, apaga antes a pasta `video.mp4.partes`. Pra refazer só um trecho, apaga só os pedaços daqueles quadros.

## Som por movimento (volumes da v1)
| Movimento | Som e ganho |
|---|---|
| Bola quica no título | `bola_quique` -11, depois -13 |
| Texto entra | `tick_1` a `tick_4`, -20 a -22 |
| Pílula nasce / desliza | `pop_suave_1` -12 / `slide_ui` -15 |
| Tela sai por cima ou painel varre | `swipe_vertical` -9 |
| Bola engole a tela, cor sobe | `whoosh_grande` -9 |
| Tela encolhe e assenta | `whoosh_reverso` -10, 0,17 a 0,2 s depois `thump_macio` ou `pop_grave` -10 |
| Item de lista | `slide_ui` -20 e, 0,1 s depois, `cartao_1` ou `cartao_2` -12 |
| Palavra gigante | `impacto_revelar` -9 e `brilho_1` -17 |
| Clique, envio, resposta | `clique_ui` -5, `enviar` -10, `mensagem_chega` -10 |

Mistura: voz -15,5 LUFS, efeitos +3 dB (2 a menos sob a voz), música discreta a -27 LUFS com 6 dB a menos sob a voz, final -14 LUFS.

## Regras que evitam retrabalho
- O pedido é "no estilo da v1": não inventa cenas de outra linguagem nem reaproveita uma versão que a pessoa rejeitou.
- Desfoque é 1/60 s por quadro (`OBT`), como na v1. A dica 2 sugere 1/120 pra 180 graus a 60 fps: aqui não muda, porque deixa o movimento mais seco que a referência.
- O quadro do impacto começa logo depois da batida (instante + 0,0001), senão o objeto aparece duplicado.
- Texto que sai junto com a troca é desenhado também na frente da cena nova, senão some seco.
- Palavra grande que cai em escala precisa de folga da linha de cima enquanto ainda está maior.
- Mapa, foto ou grade respeita 40 px de margem lateral no espaço 720.
- Vídeo dentro de cartão: folha de quadros em JPG (56 quadros a 20 fps, 280x498) desenhada pelo tempo. Nunca a tag `video`.
- Os textos e a arroba de `assets/projeto-v1` são de terceiro: servem de estudo, nunca entram no vídeo novo.
- Mostra no vídeo só dado confirmado: preço, prazo, cliente e cidade vêm da pessoa ou da marca.
- Som deste pacote é CC0 ou síntese própria. Música entra por vídeo, com a licença anotada.

## Aprofundar uma dica
Abre a skill da dica quando o problema for só aquele: "Dica 1: easing" (movimento duro), "Dica 2: motion blur" (rápido travado ou sujo), "Dica 3: overlap" (buraco, fila, troca seca), "Dica 4: squash and stretch" (sem peso), "Dica 5: efeitos sonoros" (som). Funções do motor: [references/motor.md](references/motor.md).

## Só está pronto quando
- [ ] Folha do vídeo novo ao lado de `assets/folha-v1.jpg` parece da mesma família, só com outra marca.
- [ ] Nenhuma tela preta ou vazia nas trocas: olhou uma tira de cada transição.
- [ ] `check.py` sem parada ou salto que não seja troca de cena.
- [ ] Cada palavra-chave aparece na tela a até 0,2 s da fala.
- [ ] Último quadro e primeiro quadro emendam.
- [ ] `ffprobe` do final: 1080x1920, 60 fps, duração e áudio certos; volume perto de -14 LUFS, pico até -1 dB.
- [ ] Final transcrito de novo sem perder frase.
- [ ] A entrega diz o que ninguém ouviu ou não conferiu e lista as licenças.
