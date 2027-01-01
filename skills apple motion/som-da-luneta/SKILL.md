---
name: Som da luneta
description: "Monta a trilha e os efeitos de um vídeo da luneta no padrão aprovado pelo Matheus: trap escuro no corpo, uma cena em que a música para de vez e outra música no fim que sobe até a marca, com o kit oficial de efeitos tecnológicos. Traz os 41 sons, as faixas testadas e os scripts que montam a cama e mixam em -14 LUFS. Use em todo vídeo da luneta e quando pedirem música, trilha, efeito sonoro ou som no estilo da luneta."
example-prompt: Coloca a música e os efeitos nesse vídeo novo da luneta, no mesmo padrão do último.
---

# Som da luneta

Resultado: um WAV pronto pra juntar ao vídeo, com voz clara, efeitos presos na imagem e a música contando a mesma história que a fala.

## O que o Matheus já decidiu
1. Os 41 efeitos de `assets/kit` são os oficiais em **todos** os vídeos da luneta. Não troca por outro pacote. Origem de cada som em `assets/kit.json` (CC0).
2. A trilha tem três partes: corpo com batida, **uma cena em que a música para** e **outra música no fim, que vai subindo** pra emocionar quem assiste.
3. O gancho dura 1,5 segundo. A frase está legível e a voz já fala no primeiro quadro.
4. O `powerup` (o que sobe em "uuuh") aparece **no máximo 1 vez por vídeo**. Ele cansou de ouvir repetido.
5. Um pouco de J-cut e L-cut em todo vídeo, de 2 a 4 no total.

A música do vídeo aprovado não tem licença. Serve só de referência: não usa o áudio, a melodia nem trechos dela.

## Onde cada virada cai
| Momento | Música | Regra |
|---|---|---|
| Gancho, 0 a 1,5 s | quase inaudível, abafada | bip na frase, ar no movimento, subida curta |
| Até a primeira palavra forte | grave chega, ainda filtrada | a batida cai **em cima** da palavra |
| Corpo | trap escuro, 144 a 152 BPM | sobe 1,2 dB no trecho que prova o serviço |
| Antes da pausa, 2 a 3 s | o filtro fecha | tira o brilho antes de tirar o som |
| Pausa, 1,5 a 3 s | silêncio total | nenhum efeito, nem cauda. Só a voz com a frase que mais dói |
| Volta | piano ou sintetizador macio, sem grave | entra baixinho e sobe por 10 s ou mais |
| Meio segundo antes da marca | respiro | o clique do botão fica sozinho |
| Marca | a segunda faixa abre inteira | ponto alto da faixa cai no quadro da marca |

A frase da pausa é a que toca na dor. A volta começa na frase que mostra a saída.

## Passo a passo
1. Transcreve a narração com tempo por palavra e marca os cinco tempos: `queda`, `corpo_fim`, `para`, `volta`, `marca`.
2. Escolhe um par de faixas em `references/faixas.md`. Em versões do mesmo vídeo, um par diferente pra cada uma. Faixa nova: `python scripts/mede.py <projeto> 411` mostra BPM e energia a cada 2 s, pra achar a queda e o ponto alto.
3. Na pasta do projeto, cria `som/plano.json` igual a `references/plano-exemplo.json`. `queda_faixa` é o segundo da faixa que cai na `queda`. Em `trechos`, o terceiro número é onde a faixa final começa: ponto alto da faixa menos (`marca` menos `volta`).
4. `python scripts/monta.py <projeto>` grava as camas. Olha os níveis por segundo: a pausa dá -140 e o final sobe sem degrau.
5. Escreve os efeitos em `<versão>/som/*.json`: `{"t": 27.72, "som": "clique_2", "db": -10, "motivo": "clique em excluir"}`. `t` é o quadro do contato ou da velocidade máxima, porque o script põe o pico do som ali. `corta` encurta a cauda em segundos.
6. `python scripts/mixa.py <projeto> V1` grava `saida/V1.wav` e mostra as medidas.
7. Se a cena mudou de tempo, muda o efeito junto. Confere de novo no MP4.

## Que som usar em quê
| Movimento | Som | Pico (dBFS) |
|---|---|---|
| encaixe, troca, seleção | clique | -19 a -14 |
| clique que decide | clique_2 | -10, uma vez por vídeo |
| peça que atravessa a tela | whoosh | -20 a -14 |
| corte digital, falha | glitch | -19 a -16 |
| fotos em sequência | camera | -17 |
| frase, número, marca | bip | -19 a -14 |
| gráfico, barra, varredura | scan | -19 a -15 |
| ligar chave, acender | clique ou scan; `powerup` só 1 vez no vídeo inteiro | -18 a -14 |
| puxar a próxima virada | riser | -17 a -13 |
| primeira batida, marca | sub | -15 a -11 |
| texto digitado | digitacao | -25 |
| recusa, erro | erro | -22 a -13 |

Cerca de 2 efeitos por segundo no corpo. No final emocional, metade disso e mais baixos. Repetir o mesmo arquivo duas vezes seguidas soa falso: alterna o número.

## J-cut e L-cut
- **J-cut**: o som da próxima cena entra antes da imagem dela. **L-cut**: o som da cena anterior continua depois do corte.
- Ambiente (rua, tropa, multidão, mar): 0,5 a 2 s de sobra, com entrada e saída suaves. Efeito curto: 0,07 a 0,2 s antes do corte.
- Funciona melhor quando a cena muda de mundo, por exemplo da batalha pro escritório. Nunca deixa o ambiente entrar na pausa total.

## Conferência
- voz perto de -15,4 LUFS, música 7 a 9 abaixo dela, efeitos perto de -26
- final em -14 LUFS, pico até -1 dBTP medido no MP4, não só no WAV
- nada soa na pausa, e a última sílaba sai inteira
- crédito e licença das faixas no `CREDITOS.md` da entrega
- quem só mediu e não ouviu diz isso ao entregar

Leitura completa do vídeo aprovado, com tempos e gráfico: `references/direcao.md`, `references/mapa.json`, `references/grafico.png`. Abre quando for compor, fugir da estrutura ou explicar uma escolha.
