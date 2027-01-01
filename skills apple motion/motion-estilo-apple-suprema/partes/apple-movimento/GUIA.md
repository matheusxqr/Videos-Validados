---
name: apple-movimento
description: Sistema de movimento estilo Apple pra vídeo em código, tirado das sessões da WWDC e do HIG. Traz presets de mola por papel (texto, cartão, câmera, saída, destaque), regras de continuidade entre cenas, quando não usar bounce e funções JS puras do tempo, testadas. Use pra decidir duração e bounce, emendar cenas sem perder velocidade, mudar um movimento no meio, transformar botão em janela, ou quando a animação para e recomeça, quica demais ou cada coisa se move de um jeito.
---

# Sistema de movimento estilo Apple

Código: `scripts/movimento.js` (`require` ou `window.MOV`). Teste: `node scripts/movimento.test.js`. Cena completa de 3,2 s: `scripts/exemplo.js`, quadros em `assets/exemplo-do-sistema.jpg`. De onde veio cada número: `references/numeros.md`.

A mola tem dois números. `dur` é o tempo que o movimento parece levar, em segundos. `bounce` é quanto passa do alvo: 0 não passa. Escolhe `dur` primeiro, depois `bounce`. Na dúvida, `bounce: 0`.

## 1. Tabela por papel
As durações são escolha minha pra vídeo vertical, a partir do padrão de 0,5 s da Apple. As colunas de tempo são calculadas.

| Papel (`PAPEL.x`) | dur | bounce | 90% do caminho em | Usa em |
|---|---|---|---|---|
| `toque` | 0,15 | 0,14 | 0,08 s | botão afundando, cursor apertando |
| `saida` | 0,45 | 0 | 0,28 s | o que vai embora |
| `texto` | 0,55 | 0 | 0,34 s | linha ou palavra entrando |
| `cartao` | 0,60 | 0 | 0,37 s | cartão, janela, celular, lista |
| `jogado` | 0,50 | 0,20 | 0,24 s | só o que foi arrastado e solto |
| `destaque` | 0,50 | 0,15 | 0,25 s | selo, pílula, confirmação; um por cena |
| `forma` | 0,70 | 0 | 0,43 s | botão vira janela, cartão vira tela |
| `camera` | 1,10 | 0 | 0,68 s | a cena inteira andando |
| `sombra` | 0,60 | 0 | 0,37 s | sombra, opacidade, cor, desfoque |

Referência real: o iPhone abre um app com `dur` 0,37 e bounce 0 (medido). Em vídeo uso cerca do dobro porque quem vê não tocou na tela e precisa entender o que mudou. Pra ritmo rápido, multiplica todas as durações pelo mesmo fator (até 0,7), nunca uma só.

## 2. Quando NÃO usar bounce
- Texto, sombra, opacidade, cor, desfoque, canto arredondado: sempre 0. Se um cartão quica, a sombra dele continua em 0.
- Câmera, tela cheia, saída e qualquer coisa que só apareceu ou foi clicada: 0.
- Bounce só quando havia impulso (arrastou e soltou) ou num destaque pequeno. 0,15 é discreto, 0,3 já se nota, acima de 0,4 não usa.
- Quanto passa do alvo: 0,15 passa 0,6%; 0,2 passa 1,5%; 0,3 passa 4,6%; 0,4 passa 9,5%. Num trajeto de 1000 px, 0,4 são 95 px.

## 3. Continuidade dentro da cena
1. **Mudou de destino no meio: `trilha`.** O alvo novo herda posição e velocidade. Nunca começa uma animação nova do zero.
   ```js
   const x = trilha(t, 1180, [{ t: .7, para: 640, m: PAPEL.cartao }, { t: 1.24, para: 1240, m: PAPEL.cartao }]).x;
   ```
2. **A próxima coisa começa em 90% da anterior**, ou seja, em `0,62 × dur`. Esperar parar abre buraco. Linhas do mesmo texto: 0,06 a 0,08 s entre elas.
3. **Cada propriedade termina no seu tempo.** Fechando um app, o tamanho usa `dur` 0,33 e o centro 0,50 (medido): ele encolhe primeiro e viaja depois.
   ```js
   const abre  = vira(t, botao, janela, PAPEL.forma);                             // tamanho e centro juntos
   const fecha = vira(t, janela, botao, PAPEL.saida, maisLenta(PAPEL.saida));     // centro 1,5x mais lento
   ```
4. **Entrou por um lado, volta pelo mesmo lado.** Sair pelo outro lado quer dizer "foi enviado". Usa só pra isso.
5. **Botão vira janela:** o conteúdo velho some nos primeiros 35% do crescimento, o novo aparece logo em cima, e o fundo escurece e desfoca junto. Conteúdo novo cresce na mesma escala da janela.
6. **Se a posição não conta nada, troca por fade.** Não faz um elemento atravessar a tela só pra mudar de lugar.
7. **Movimento que fica rodando:** `easeInOut`, 1 s por etapa, amplitude pequena. Nunca vaivém lento de uns 5 s em coisa grande: o HIG avisa que incomoda.

## 4. Continuidade entre cenas
Corta no meio do movimento e a cena nova começa na mesma velocidade e direção:
```js
const v = mola(CORTE - T_SAI, 0, -1920, PAPEL.camera).v;          // velocidade da cena A no corte
const y = emenda(t - CORTE, v, recuoMinimo(v, PAPEL.camera), PAPEL.camera).x; // deslocamento da cena B, termina em 0
```
- Corta perto do pico de velocidade: `0,16 × dur` depois de a saída começar (0,18 s com `camera`), ou até uns 0,06 s depois.
- `recuoMinimo` dá a menor distância de onde a B pode vir sem passar do ponto. Menos que isso, ela vai e volta.
- A cena B aparece já andando, com desfoque, na cor dela.
- Saída sem corte: mira além da borda com `alvoSaida(de, foraDaTela)`. A cauda lenta acontece fora do quadro.
- Uma direção por bloco do vídeo. Mudar o eixo marca mudança de assunto.

## 5. Desfoque
- Rastro = velocidade ÷ fps ÷ 2 (obturador 180 graus): `rastro(v)`. Subamostras: `amostras(v)`, uma a cada 4 px, teto de 32.
- Se o passo entre dois quadros chega ao tamanho do objeto (`pisca(v, tam)`), ele parece piscar. Aumenta `dur` ou o desfoque.
- As subamostras nunca atravessam o corte: limita o tempo em `CORTE - 1e-4`.
- `estica` existe, mas no máximo 6%, e nunca em texto.

| Movimento | px por quadro no pico | rastro | subamostras |
|---|---|---|---|
| texto sobe 120 px | 8 | 4 px | 2 |
| cartão anda 1200 px | 77 | 38 px | 10 |
| câmera anda 1920 px | 67 | 34 px | 9 |

## 6. Erros comuns
- Copiar a fórmula da página da Apple. A conversão de bounce pra atrito está publicada errada (19:28 da sessão 10158). A certa, com massa 1: rigidez `(2π/dur)²`, atrito `4π(1 − bounce)/dur`. É o que `fisica()` devolve.
- Cortar a mola em `t = dur`. Ali ela está em 98,6% e dá um tranco. Deixa ir até `1,1 × dur` ou não corta.
- `ease-in-out` em tudo. Curva fixa não herda velocidade, então serve só pra opacidade e movimento de fundo.
- Tudo com a mesma duração e parando no mesmo quadro.
- Mais de um elemento quicando por cena.

## 7. Como conferir
1. Roda o teste. Ele compara com simulação física e checa posição e velocidade contínuas na troca de alvo.
2. No corte, imprime a velocidade dos dois lados. Tem que dar igual (no exemplo, −3922 e −3922 px/s).
3. Tira 6 quadros seguidos em volta de cada troca. Nenhum pode ter o objeto parado, vazio ou duplicado.
4. Lista os `bounce` usados. Se algum for acima de 0,2 ou estiver em texto, sombra ou câmera, corrige.
