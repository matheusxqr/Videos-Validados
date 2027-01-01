# luneta | Direção de som para os três vídeos de 47 s

**A voz conduz. A bateria acelera as provas. O clique decide. A música volta mais aberta para apresentar a marca.** Na primeira pausa, tire o brilho. Na segunda, tire a música. Não faça dois silêncios iguais.

O áudio do reel não tem licença. Use o aprovado apenas para análise. Não reutilize a cama, os canais separados, samples, melodia nem trechos do MP4. Para manter a pulsação, prefira uma composição própria com canais separados. A alternativa Mixkit muda o balanço.

## O que acontece na versão A

MP4 com 1.820 quadros a 60 fps, 30,333 s. Zero no primeiro quadro do MP4. Para passar do projeto P1 ao vídeo, subtraia 206/60 s. O mapa e o gráfico já estão corrigidos.

| Tempo no vídeo (s) | Seção | Música (LUFS) | Cortes na batida / total | Plano médio (s) | O que muda |
|---|---|---:|---:|---:|---|
| 0 a 1,50 | Gancho | -40,8 | 0/1 | 0,75 | Quase sem música. Bip na frase, ar na subida da câmera, varredura na freada. Preto de dois quadros antes da foto. |
| 1,50 a 9,20 | Escala | -23,1 | 1/14 | 0,55 | Grave na primeira foto. Textura eletrônica espaçada, pulsos baixos e ataques digitais alternados. A base ganha peso perto de 7 s. |
| 9,20 a 11,57 | Retratos | -22,1 | 3/10 | 0,24 | Oito rostos de 100 ms. Obturadores fazem o papel de subdivisão. Clarão fecha a sequência. |
| 11,57 a 15,80 | Cabeça | -22,0 | 2/7 | 0,60 | Grave mais central, batida mais definida, agudos metálicos. Varredura, interferência e dados sobre a cabeça digital. |
| 15,80 a 17,80 | Suspensão | -23,6 | 0/1 | 1,00 | O agudo recua. O grave sustenta a palavra e atravessa o preto. Sem novo ataque de efeito. |
| 17,80 a 24,17 | Interface | -21,6 | 1/8 | 0,71 | Percussão volta com a edição. Cliques, erro, relógio. O ritmo visual desacelera no botão. |
| 24,17 a 25,54 | Decisão | -51,2 | 0/0 | 1,37 | A base quase zera. Voz em primeiro plano, clique seco e deslocamento de ar na expansão. |
| 25,54 a 30,33 | Assinatura | -22,0 | 1/1 | 2,40 | Pulso leve, médios largos e brilho sustentado. A montagem vira um movimento contínuo. Travamento, grave curto e bip na marca. |

**Como ler.** LUFS integrados por janela, medidos com EBU R128 em audio/cama.wav × 0,6 antes do master. O gancho sem essa redução dá -36,4 LUFS. A cama separada pode conter resíduos de efeitos. Timbres e instrumentos são interpretações, não canais isolados. No gráfico, a curva amarela usa RMS de 100 ms, não LUFS.

**Cortes.** 42 mudanças editoriais, incluindo preto e a passagem branca para a revelação. Usei a grade de estudo/cortes.json conferida com A/src/cenas. As duas entradas tipográficas finais da referência não são cortes na versão A. O plano da luneta dura 4,73 s. A média da tabela divide a seção pelos pedaços visíveis dentro dela, inclusive os 60 ms de branco antes desse plano. O corte de entrada conta na nova seção.

**Sincronia estimada.** 8 de 42 mudanças ficam a até 50 ms da semínima, contra 42 de 78 picos de efeitos a até 50 ms de uma mudança. Grade aproximada de 152 BPM, fase pelo fluxo espectral positivo da cama, início em 0,095 s e nova referência em 25,603 s após a pausa. A marcação é fraca no corpo. Não é prova de que o editor cortou no tempo. Faça o efeito seguir a imagem, não quantize todas as cenas.

## As duas pausas, quadro a quadro

1. Aos 15,73 s os filamentos dão lugar a **“diferente.”** em branco. Aos 16,43 s some a palavra. Preto total até 17,87 s, quando aparece a linha do tempo. No centro estéreo, 5 a 12 kHz caem de -43,8 para -58,2 dBFS, mas 25 a 90 Hz mudam só de -23,2 para -23,8. É uma pausa de textura, não de volume.
2. O botão **“Abrir a luneta”** já está na tela desde 22,67 s. O cursor chega e a legenda completa “sem a ferramenta certa.” A música cai em 24,17 s. Clique em 24,982 s, whoosh em 25,287 s. O botão perde o texto, cresce e vira branco em torno de 25,57 s. A volta musical começa antes de vermos o metal.
3. O branco esfria até virar o tubo dourado. A câmera recua, o tubo trava, o tripé abre e “luneta” assenta em torno de 27,17 s. Vêm o brilho, “Para influenciadores.” e o endereço.

**Por que emociona.** Primeiro há expectativa sem resposta, depois uma ação do espectador representada pelo clique. A resposta chega com luz, espaço e menos pressão física. Da interface ao final, o sub central de 25 a 90 Hz cai de -23,5 para -40,9 dBFS. Os médios de 250 Hz a 4 kHz sobem de -35,0 para -31,1. A relação lateral/central passa de -10,7 para -2,9 dB. A música parece subir mesmo ficando 0,4 LU abaixo da interface. O ouvido ganha espaço e o olhar ganha tempo.

Medição de bandas por densidade espectral de Welch no centro (L+R)/2. Lateral = (L-R)/2. O final aprovado tem espaço sem fala. Nos novos, mantenha a voz masculina no centro até o fim.

## Receita de montagem para 47 s

As porcentagens são posições na duração nova. O gancho é fixo em 1,5 s mesmo se o vídeo mudar de tamanho. Ajuste o restante à frase, não estique a voz.

| Posição (%) | Segundos | Ação de som |
|---|---|---|
| 0 a 3,2 | 0 a 1,50 | Frase legível e imagem significativa no quadro zero. Voz já presente. Bip, movimento de ar e preparação curta. |
| 3,2 a 30,4 | 1,50 a 14,30 | Entrar com grave na primeira prova. Deixar intervalos entre ataques. Reforçar o baixo na segunda metade. |
| 30,4 a 38,1 | 14,30 a 17,90 | Uma rajada curta de imagens, depois segurar o plano. Obturador no lugar de um segundo chimbal. |
| 38,1 a 52,1 | 17,90 a 24,50 | Aproximar o grave do centro, abrir chimbal e aumentar a tensão até a palavra decisiva. |
| 52,1 a 58,7 | 24,50 a 27,60 | Pausa parcial. Tirar caixa e chimbal, manter baixo e voz. Palavra isolada, depois preto ou tela limpa. |
| 58,7 a 79,8 | 27,60 a 37,50 | Voltar com a primeira ação da interface. Encaixes, falha, passagem do tempo. Mostrar o botão antes da pausa. |
| 79,8 a 84,3 | 37,50 a 39,60 | Tirar música com rampa de 30 a 60 ms. Voz limpa. Clique sugerido em 38,75 s e expansão em 39,20 s. |
| 84,3 a 100 | 39,60 a 47,00 | Abrir acordes e estéreo na luz. Assentar marca perto de 42,1 s. Deixar a última frase respirar. |

**Regra da volta.** Acompanhe o primeiro quadro claro, não espere o logotipo. Preserve o pulso e troque a massa de grave por notas mais altas e longas. Em 0,8 a 1,2 s, abra o filtro e suba o acompanhamento cerca de 2 dB a partir de uma entrada contida. Termine perto do nível do corpo. Se a fala estiver cheia, abra as laterais em vez de subir o centro. Faça a última resolução antes de 46,65 s. Desvaneça a música em 350 ms sem cortar a última sílaba.

## Música para buscar ou compor

**Perfil estimado:** eletrônica cinematográfica minimalista com linguagem de trap em meio tempo. Cerca de 152 BPM, sensação de 76, provável 4/4. Mi menor é uma hipótese, não uma exigência. O grave prolongado sugere baixo sintético tipo 808, mas não identifica a máquina. A bateria e os efeitos tecnológicos se confundem na cama. Não há identificação segura de cada golpe.

**Proposta original de produção, não transcrição.** Use 148 a 156 BPM. A 152, um compasso dura 1,579 s e um passo dura 98,7 ms. Bumbo curto e arredondado, caixa seca com palma discreta no terceiro tempo, chimbal fechado com intensidades alternadas. Baixo mono com saturação leve para aparecer no celular. Deixe o ataque do bumbo passar antes de abrir o baixo.

~~~text
Tempo      1e&a 2e&a 3e&a 4e&a
Bumbo      X... ..x. .... .X..
Caixa      .... .... X... ....
Chimbal    X.x. x.x. X..x x.x.
808        X=== ..x= ==.. .X=.
~~~

X é ataque forte, x é leve, = sustenta, ponto é silêncio. Varie a última célula a cada quatro compassos. No começo deixe só ataques espaçados e um sintetizador curto de timbre vítreo. Nos retratos retire notas do chimbal. Na primeira pausa sustente o baixo sem rearticular. Na segunda corte também retornos de reverb. No final use piano macio, camada de sintetizador quente e pulso agudo discreto no lugar do 808.

**Harmonia sugerida, original para esta direção:** corpo em mi menor, Em9 | Am7 | Cmaj7 | B7sus4. Final em sol maior relativo, Gadd9 | D/F# | Cmaj9 | G6. Um compasso por acorde. Quatro compassos finais ocupam 6,32 s. Sustente a resolução pelo segundo restante. Mantenha uma nota comum entre vozes superiores e escreva um tema novo, sem citar o reel.

Buscas em inglês: “minimal cinematic trap instrumental 152 bpm stems”, “half time tech beat dry snare no vocals”, “emotional electronic reveal warm pads felt piano”, “uplifting ambient outro no lead commercial license”.

## Alternativa com o acervo local

Em Shared/voz/luneta-apple, os tempos abaixo são **da faixa**, não do vídeo. Janelas propostas após comparar energia por banda e largura em blocos de 8 s. BPM aproximados da nota local. São alternativas de house com bumbo regular, não substitutos exatos do meio tempo. Não acelere 120 para 152. Escolha uma base por vídeo e ajuste a edição à pulsação dela.

| Faixa Mixkit | Trecho de origem (s) | Aplicação |
|---|---|---|
| Hazy After Hours, 121 BPM | 0 a 1,5 ou 112 a 115,1 | Gancho quase inaudível ou pausa parcial. A cauda mantém graves e perde agudos. |
| Hazy After Hours | 15,5 a 38,5 e 48 a 57,9 | Primeira entrada até a cabeça, depois retomada da interface. A segunda janela tem grave mais central. |
| Your Breath, 120 BPM | 15,5 a 38,5 e 48 a 57,9 | Outra base para as provas e a interface. Reduza o brilho se bater com a dicção. |
| Your Breath | 88 a 95,4 ou 144 a 151,4 | Final mais expansivo, com laterais fortes. Atenue abaixo de 90 Hz. A cópia em luneta-final/som não é outra opção musical. |
| Odd Beats 01, 117 BPM | 16,5 a 39,5 e 48 a 57,9 | Corpo e volta da bateria para uma versão menos pesada. |
| Odd Beats 01 | 0 a 1,5 e 80 a 87,4 | Gancho ambiente e assinatura leve. Na saída há pouco sub e laterais largas. Aplique a subida por automação. |
| Todas | Sem trecho | Na decisão, silencie a faixa inteira. Preserve voz, clique e ar. |

Para uma versão simples, use Odd Beats 01 em todo o vídeo, filtrando os agudos na suspensão. Para combinar faixas, confira tonalidade e afinação antes da troca. Faça as emendas no ataque mais próximo e preserve a duração de destino. Guarde nota.md, autoria e licença da faixa escolhida. Confirme direitos para o uso pretendido antes de publicar.

## Kit oficial da luneta

P1/sfx-tech/kit contém 41 sons CC0 1.0 segundo sfx-tech/kit.json, que guarda autor e origem. A versão A usa 76 eventos desse kit e dois de texto do acervo Apple. Valores abaixo são **picos individuais em dBFS**, não ganhos somados ao arquivo. As contagens são por família.

| Movimento | Família e usos | Arquivo e pico |
|---|---|---|
| Seleção, encaixe, troca de foto, botão | clique (18) | clique_2.wav de -19 a -16 nas trocas, -14 e -12 nas travas, -10 só na decisão |
| Riscos, câmera, cursor, expansão | whoosh (12) | whoosh_1.wav de -18 a -14, whoosh_4.wav de -18 a -13, whoosh_3.wav -16 no clarão ou -20 no cursor, whoosh_2.wav -12 na expansão |
| Corte digital, aproximação, falha de imagem | glitch (11) | glitch_1.wav e glitch_2.wav de -19 a -16, glitch_3.wav -19 no clarão |
| Sequência de retratos, plateia | camera (9) | camera_2.wav e camera_3.wav alternados a -17, camera_4.wav -16 na saída |
| Frase, número, marca | bip (7) | bip_2.wav -15 ou -19, bip_1.wav -17 ou -19, bip_3.wav -17 no número e -14 na marca |
| Varredura, progresso, abertura do tripé | scan (5) | scan_1.wav -15, scan_2.wav -15 ou -17, scan_3.wav -17 ou -19 |
| Acender botão, sistema ou lente (regra nova de 31/12: `powerup` só 1 vez por vídeo) | powerup (4) | powerup_2.wav -14, powerup_3.wav -17, powerup_4.wav -18 ou -17 |
| Antecipar imagem, palavra ou marca | riser (3) | riser_4.wav -13, riser_1.wav -16 |
| Primeira prova, cabeça, marca | sub (3) | sub_1.wav -11, -15 e -12 respectivamente |
| Dados e cursor de texto | digitacao (2) | digitacao_2.wav -25 ou -24 |
| Exportação trava | erro (2) | erro_1.wav -13 e erro_3.wav -22, segunda camada 20 ms depois |
| Palavra sobe, exceção fora do kit | texto_sobe (2) | texto_sobe_1.wav -18 e texto_sobe_2.wav -16. Para usar só o kit, teste whoosh_1.wav a -18. |

**Sincronia.** Marque o pico, não o começo do WAV. Clique no contato, whoosh na velocidade máxima, riser antes da virada. Nas fotos use 30 ms antes e 90 ms depois do pico. Nos retratos, 30 e 60 ms. Apague a cauda com rampa. Corte o sub da marca após 500 ms. A densidade média é 2,57 eventos/s, não uma meta. Contando o pico de 10,000 s no primeiro bloco, são 33, 21 e 24. Não preencha as pausas para atingir uma contagem.

## Mixagem e entrega

- Trabalhe em estéreo a 48 kHz. Aplique passa-altas de 110 Hz nos efeitos, exceto sub. Normalize cada pico depois do filtro. Não aplique esse corte indiscriminadamente à música.
- Referência antes do master: voz -15,4 LUFS, música -22,2 e efeitos -26,1 integrados. O fator 0,6 do P1 equivale a -4,44 dB e só vale para aquela cama. Meça a faixa nova.
- Para voz contínua, comece com a música 7 a 9 LU abaixo da voz. Se perder palavras, reduza mais 2 dB sob a frase antes de comprimir a voz. Evite que o volume bombeie entre sílabas.
- No MP4 aprovado: -14,1 LUFS, faixa dinâmica LRA 6,1 LU e pico real -1,1 dBTP. Mire -14 LUFS e no máximo -1 dBTP no AAC decodificado. Confira de novo após codificar.

### Conferência de cada vídeo

- [ ] Frase legível desde o primeiro quadro, gancho de 1,5 s e voz clara desde o início.
- [ ] Música licenciada ou própria. Nenhum áudio extraído do reel no projeto de entrega.
- [ ] Primeira pausa ainda tem chão. Segunda não tem bateria, baixo nem cauda musical.
- [ ] Clique principal único e ligado ao contato. Nenhum bip concorre com a palavra decisiva.
- [ ] A marca chega mais aberta, sem explosão de volume nem sub contínuo sob a fala.
- [ ] Conferir em mono, alto-falante de celular e fones. A assinatura não pode desaparecer em mono.
- [ ] Medir o arquivo final, conferir o último fonema e guardar créditos e licença.
