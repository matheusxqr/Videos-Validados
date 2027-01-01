---
name: storyboard-motion
description: Monta o storyboard visual segundo a segundo dos vídeos de motion do
  Matheus (só motion, vertical, minimalista estilo comercial da Apple). Começa
  analisando o vídeo de referência dele e entrevista ele cena por cena com
  proposta pronta pra aprovar ou corrigir; entrega storyboard.md e
  storyboard.json que o Editor Motion segue sem perguntar nada. Use em
  'storyboard', 'monta o storyboard do vídeo', 'roteiro visual', 'planeja o
  motion de...'.
example-prompt: Monta o storyboard de um motion de 30 segundos explicando como
  funciona o meu app de música.
---

# storyboard-motion

Resultado: uma pasta `Shared/Videos/meus/AAAA-MM-DD nome-do-video/` com `storyboard.json` (fonte da verdade), `storyboard.md` (leitura) e `cues.json` (sons), gerados pelo script a partir do JSON. Quem executa é o bot **Editor Motion** com a skill "Motion premium do Matheus" (Canvas 2D, 1080x1920, 60 fps). Roteiro falado puro é outra skill (`roteiro-shorts-humano`); aqui é o que se vê e se ouve, segundo a segundo.

Os vídeos são **só motion**, sem o Matheus filmado. Estilo padrão: vertical, conteúdo centralizado, minimalista e premium como comercial da Apple (fundo limpo, muito espaço, uma cor de acento, lettering animado, motion blur em quem corre).

## Fluxo

1. **Ler o que ele trouxe.** Ideia solta, fala pronta ou vídeo de referência (assiste com a skill `watch`). Pula toda pergunta que isso já responde. Confere no MegaBrain (`mb busca`) se o vídeo ou a marca já têm decisões.
2. **Analisar a referência antes de propor cena.** Se há vídeo de referência, anota: componentes de interface (cartões, botões, janelas, campos, linha do tempo), sequência das cenas, cores, fontes e pesos, ritmo e easing. Põe esse resumo em bloco curto no início do `storyboard.md`. Motivo: proposta feita sem isso sai genérica e o Matheus rejeita; cada elemento novo tem que parecer com os da referência.
3. **Geral, numa rodada** (AskUserQuestion, recomendação primeiro): duração, onde publica, a fala (se não veio, escreve com a skill `roteiro-shorts-humano` e mostra), visual (propõe fundo, cor de acento, fonte e pesos estilo Apple; ele aprova ou troca), música (clima, BPM, entra e sai).
4. **Quebrar em cenas.** Uma cena nova a cada 2 s em média (1,5 a 3 s), um foco forte por vez. Tempos estimados pela fala: 2,5 palavras por segundo, mais 0,3 s de respiro entre frases. A cena muda até 0,3 s antes da frase que ela ilustra.
5. **Escolher os elementos.** Usa interface real e minimalista (cartão, botão, janela, player, linha do tempo, notificação, chat, selo de texto), parecida com a da referência. Não usa metáfora abstrata, forma que quica, ponto ou bolinha, nem foto redonda ou play redondo. Motivo: ele rejeitou esses elementos por não combinarem com o estilo, e nada disso aparece nem como transição.
6. **Cena por cena, proposta + ajuste.** Mostra a proposta completa da cena (modelo em `references/modelo-cena.md`) e pergunta "fecha assim?". Até 3 cenas por mensagem pra não cansar. Ele diz sim ou corrige só o item. Cada cena cobre: o que acontece, início e fim, 2D ou 3D, cada objeto (de onde vem, pra onde vai, curva, duração, blur, como sai), câmera, texto na tela (palavra em destaque, posição, animação), fundo, transição de saída, SFX com o instante do impacto, trecho da narração.
7. **Escrever o JSON** no formato de `references/formato-json.md`, com os números de partida do Motion premium (tabela abaixo). Tudo que ele aprovou entra literal; o que tu completou leva `"proposto": true` só se ele não viu.
8. **Gerar e conferir:** `python3 scripts/storyboard.py <pasta>/storyboard.json`. O script escreve o `.md` e o `cues.json` e aponta problema (buraco acima de 0,8 s, cena sem evento, som fora do kit, som antes do impacto, texto na faixa de baixo, tempo fora do vídeo). Corrige até sair sem erro.
9. **Mostrar e aprovar.** Manda o caminho do `storyboard.md` e 2 frases (duração, número de cenas, o que pode mudar). Aprovou: manda direto pro Editor Motion com `openbot.send_message` (mensagem que se entende sozinha: caminho da pasta, "segue o storyboard.json; os tempos são estimados, reajusta depois da voz mantendo ordem e proporções; usa Motion premium e Dicas 1 a 5", e o que ele não deve fazer: postar). Avisa o Matheus em 1 linha que foi.
10. **Registrar:** `mb fim "storyboard <nome>" --aprendi "..."` e, se ele corrigiu algo que vai se repetir (cor preferida, transição que ele odeia, elemento que ele rejeitou), `mb aprendi`.

## Números de partida (do Motion premium)
| O quê | Duração | Curva |
|---|---|---|
| Letra entrando | 130 a 200 ms, uma a cada 17 a 27 ms | outCubic |
| Palavra ou linha | 350 a 450 ms | saída forte |
| Ícone, selo | 350 a 500 ms | mola |
| Cartão | 450 a 600 ms | mola que chega sem passar do ponto |
| Painel que troca a cena | 287 ms | varre |
| Saída com desfoque | 60 a 75% da entrada | inQuad |
| Deriva da cena parada | 2 a 5 s, escala 1 a 1,06 | linear |

Regras: entra rápido e freia; blur só enquanto corre e nunca em texto de leitura parado; o próximo começa com 70 a 90% do anterior percorrido; nada quica: sem squash, sem oscilação em objeto, texto ou câmera, porque ele rejeitou formas que quicam; pico do som de 0 a 33 ms depois do impacto. Texto fica entre 40 e 50% da altura, os 30% de baixo livres pra interface do Instagram.

## Padrão de qualidade
- **Bom:** "1,20 s: a pílula azul sobe de y=1400 até y=960 em 450 ms, mola 2,4/.55, blur vertical só nos primeiros 300 ms; 1,62 s impacto, `pop_suave_2` -14 dB em 1,63 s."
- **Ruim:** "a pílula aparece de forma elegante com um som legal." Se o editor teria que perguntar algo, a cena não está pronta.
- Cada segundo do vídeo tem algo se movendo (nem que seja a deriva do fundo).
- Só sons do kit (lista em `references/formato-json.md`). Som fora do kit vai como `"som_externo"` com descrição, nunca inventado.

## Limites
- Não posta, não publica, não gasta crédito (voz, imagem, música paga) e não apaga nada. Mandar pro Editor Motion é o único envio, e só depois do ok do storyboard.
- Não inventa tempo medido: tempo estimado é marcado como estimado.
- Marca, texto e arroba de vídeo de referência de terceiros não entram no storyboard final.

## Pronto quando
- [ ] Ele aprovou todas as cenas e o storyboard inteiro.
- [ ] A análise do vídeo de referência está no `storyboard.md`, e os elementos novos são de interface real, sem bolinha nem quique.
- [ ] `storyboard.py` roda sem erro e gerou `.md` e `cues.json`.
- [ ] Toda cena tem início, fim, objetos com entrada e saída, texto, transição e pelo menos um evento.
- [ ] Foi pro Editor Motion e o MegaBrain foi atualizado.
