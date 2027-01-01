# Tempos por tipo de movimento e de onde vêm

**Medido** = lido no quadro (vídeo a 30 qps, erro de pelo menos ±0,03 s). **Dito** = fala do autor em quadros da composição. **Estimado** = escolha minha. Guias em `guias/04-easing-e-timing/`.

| Tipo | Medido | Dito | Documento | Recomendado (estimado) |
|---|---|---|---|---|
| Texto entra | nome e mensagem ~0,20 s cada, ~0,17 s depois do ícone (FLIMLION); palavras em 0,16 s (Creator Studio, guia do agente 05) | palavra acende em 6 a 8 q (dnyx); opacidade em 5 q (Mhd Labs) | Material 50 a 1000 ms | 0,40 s com passo de 0,07 s |
| Cartão entra | 0,40 s, 95% em 0,27 s, assenta ~0,47 s (dnyx); assenta ~0,60 s (FLIMLION) | 5 q (dnyx); 10 q (Mhd Labs) | mola Apple 0,5 s | 0,50 s |
| Conteúdo depois do cartão | 0,07 a 0,13 s (dnyx); 0,23 s (FLIMLION) | 4 q (dnyx) | | 0,10 s |
| Sobra | 18% do trajeto visível (dnyx); 25% do tamanho (FLIMLION) | 110 e volta a 100 em 4 q (MotionXP) | bounce 0,15 = 0,63% | até 0,15 de bounce |
| Giro ou troca de forma | ~0,45 s (dnyx); 0,25 s e assenta em ~0,65 s (FLIMLION) | 6 q (dnyx) | | 0,45 s |
| Clique | 0,23 s, cede 7% (FLIMLION) | cai a 90% (FLIMLION); 10 + 10 q (Mhd Labs) | | 0,23 s, 6% |
| Câmera | não medi câmera nos meus vídeos; 0,33 s de viagem e 0,25 s assentando (guia do agente 05); 0,17 s e 0,7 s em filmes da Apple (guias do agente 13) | conjunto viaja 40 + 40 q (Mhd Labs) | | 0,60 s curta; a cena toda na lenta |
| Saída | 0,13 s de colapso após 0,33 s de antecipação (FLIMLION); forma cobre a tela em 0,23 s (dnyx); palavras saem em ~0,13 s (Creator Studio, agente 15) | 8 a 10 q (dnyx); 40 q pro conjunto (Mhd Labs) | Carbon acelera ao sair; `dica-1-easing` usa 60 a 75% da entrada | 0,27 s |
| Pausa de leitura | ~0,30 s com 1 palavra (dnyx); preço parado pelo menos 0,6 s (Creator Studio, agente 15); ~2 s por benefício (Apple Watch, agente 12) | | | 0,30 s por palavra, mínimo 0,60 s |

A pausa de leitura é o número mais fraco: uma medição minha e duas de colegas. Testa com alguém lendo no celular.

## Sobreposição
- O segundo começa no meio do primeiro (dito, MahdiEdits).
- Texto novo entra antes de o cartão assentar (medido, FLIMLION: giro em 2,02 s, texto em 2,35 s, repouso em ~2,67 s).
- Repetições encurtam: espaço de 10, 5 e 1 q (dito, Mhd Labs).

## Orçamento de uma cena de 3 palavras (estimado)
0,20 s de respiro, palavras legíveis em 0,58 s, leitura até 1,48 s, cartão entra em 1,59 s, frase some em 1,75 s. Em 45 s cabem de 18 a 22 cenas desse tamanho; deixa 2 ou 3 mais longas pra oferta e contato.
