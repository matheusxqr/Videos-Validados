# Mapa de sons

## Os 20 novos (síntese própria, `scripts/gera_sons.py`)
Sem gravação de terceiros, então podem ir junto com a skill. Todos: 48 kHz, 24 bits, estéreo, pico -3 dBFS, nenhuma amostra no teto, começo e fim em zero, soma em mono perde menos de 1 dB. Conferidos por medida; **ninguém ouviu**. "Centro" é o centroide do espectro: quanto menor, mais escuro.

| som | duração | pico em | centro | pra quê |
|---|---|---|---|---|
| texto_sobe_1 | 340 ms | 147 ms | 905 Hz | linha subindo (o ar vai de grave pra agudo) |
| texto_sobe_2 | 400 ms | 167 ms | 729 Hz | variante mais escura |
| texto_desce | 360 ms | 166 ms | 899 Hz | linha descendo (agudo pra grave) |
| palavra_toque_1 | 90 ms | 7 ms | 747 Hz | palavra-chave aparece |
| palavra_toque_2 | 90 ms | 5 ms | 628 Hz | variante, item de lista |
| cartao_chega_1 | 300 ms | 117 ms | 308 Hz | cartão médio encosta |
| cartao_chega_2 | 340 ms | 140 ms | 256 Hz | cartão grande, celular |
| clique_mouse_1 | 170 ms | 3 ms | 2448 Hz | apertar e soltar com 82 ms entre os dois |
| clique_mouse_2 | 170 ms | 3 ms | 2137 Hz | variante, 70 ms entre os dois |
| selecao_arrasta | 600 ms | 313 ms | 1792 Hz | marcar texto, puxar borda de clipe |
| tique_contador_1/2/3 | 50 ms | 3 a 4 ms | 774 a 1033 Hz | número andando, em rodízio |
| contador_fim | 700 ms | 127 ms | 729 Hz | duas notas; o pico é a segunda |
| notificacao_macia | 850 ms | 44 ms | 885 Hz | aviso, mensagem, pedido entregue |
| varredura_suave_1 | 700 ms | 335 ms | 727 Hz | troca de cena pra cima ou pra frente |
| varredura_suave_2 | 500 ms | 209 ms | 858 Hz | troca pra baixo ou pra trás |
| grave_chegada | 700 ms | 35 ms | 164 Hz | herói |
| janela_abre | 340 ms | 179 ms | 433 Hz | janela, folha, menu |
| pilula_encaixa | 160 ms | 6 ms | 775 Hz | pílula, botão, chave |

## O kit de 41 (`dica-5-efeitos-sonoros`)
Também em pico -3 dBFS e 48 kHz; o `mixa.py` aceita as duas pastas com dois `--sons`. A origem de cada um está nos créditos do próprio kit.

**Combinam com este estilo**
| movimento | sons do kit | ajuste |
|---|---|---|
| digitação | tecla_1, tecla_2, tecla_3 em rodízio | -18; uma a cada 2 ou 3 letras |
| painel lateral, linha deslizando | slide_ui, whoosh_macio | -16 |
| rolagem vertical, feed | swipe_vertical | -16 |
| enviar mensagem ou arquivo | enviar | -13 |
| mensagem chega | mensagem_chega | -12; não junto com `notificacao_macia` |
| chave liga | toggle_on | -13 |
| botão simples de toque | clique_ui | -12; `clique_mouse` é pra cursor |
| cartão leve | cartao_1, cartao_2, pasta_abre | -14; mais claros que os novos |
| cadeado, garantia | cadeado_fecha, cadeado_abre | -13 |
| linha se desenha | risco_traco | -18 |
| forma de onda, voz | onda_audio | -20 |
| sucesso | ding_sucesso | -13; não junto com `contador_fim` |
| puxada antes do herói | whoosh_reverso, riser_curto | -17; um por vídeo, corta seco no herói |
| impacto discreto | thump_macio | -10 |

**Com parcimônia**
| sons | por quê |
|---|---|
| whoosh_curto, whoosh_grande | mais claros e mais fortes que as varreduras novas; no máximo um no vídeo |
| brilho_1, brilho_2 | centro em 3 kHz, vira enfeite fácil |
| pop_suave_1/2/3, pop_grave, bolha | puxam pro desenho animado; só pra lista curta, -20 |
| tick_1 a tick_4, tique_contador | mais claros que os tiques novos; servem numa interface clara |
| impacto_revelar, sub_drop | cara de trailer; prefere `grave_chegada` |
| anel_pulso, bip_pulso | só se existe um aviso pulsando na tela |

**Fora**: `bola_quique` e `bola_estica`. O dono não quer bola em vídeo nenhum, e o som sozinho já sugere uma.

## Plano pra um anúncio de 45 s
Ajusta os tempos à voz pronta. Cerca de 45 a 60 marcas no total, fora os tiques.

| trecho | música | efeitos |
|---|---|---|
| 0 a 3 s, gancho | entra já com pulso | 1 `texto_sobe_1`, 1 ou 2 `palavra_toque` |
| 3 a 10 s, problema | pouca camada | `clique_mouse`, `selecao_arrasta`, teclas |
| 10 a 25 s, o serviço | pulso completo | `cartao_chega`, `pilula_encaixa`, `janela_abre`, uma `varredura_suave` |
| 25 a 34 s, prova ou preço | igual | tiques e `contador_fim`, `notificacao_macia` |
| 34 a 36 s | some por 0,8 a 1 s | nada, ou só um clique |
| 36 a 40 s, herói | volta cheia | `grave_chegada` |
| 40 a 45 s, chamada | some no último 1,5 s | 1 `clique_mouse` no botão e silêncio |
