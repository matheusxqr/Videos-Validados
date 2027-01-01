# Motion blur (dica 2 do reel): pesquisa para a skill de motion design

Código: `../scripts/motionblur.js` (teste: `node motionblur.test.mjs` dentro de `scripts/`). Marcação usada no texto: **[fonte Sn]** (lista na seção 9), **[medido]** (tirei dos quadros do reel), **[conta]** (aritmética ou fórmula) e **[opinião]** (minha recomendação, a validar no olho).

## 1. A essência em 5 linhas

1. Borrão é a distância que a coisa anda enquanto o "obturador" está aberto: `px = velocidade (px/s) x (ângulo/360) / fps`.
2. Padrão: 180 graus, ou seja, o borrão mede metade do passo entre dois quadros. O reel faz isso nos movimentos grandes [medido].
3. Amador: ou tudo é nítido (o rápido pula e "trava") ou tudo leva `filter: blur()` e vira mingau. Premium: borrão proporcional à velocidade, na direção dela, e zero quando para.
4. Texto de leitura fica nítido. Borra o que voa, encolhe, cresce ou gira rápido.
5. Motion blur (direção) e desfoque de foco (blur in/out, redondo) são coisas diferentes; o reel usa os dois, cada um no seu lugar [medido].

## 2. Fundamentos

### Percepção
- Foto de câmera já vem borrada e o olho também tem "motion smear"; sem borrão, a sequência pode estrobar (imagens duplas, trajetória que não se lê como contínua) [fonte S24, Navarro et al., citando Glassner e Burr].
- Exposição longa com buracos entre quadros também gera imagem dupla; o que importa é cobrir o intervalo do obturador com amostras suficientes [fonte S24].
- O modelo da "janela de visibilidade" (Watson e Ahumada) diz que a visibilidade dos artefatos de taxa de quadros depende juntos de velocidade, fps, duração da exposição, tempo que a tela segura o quadro, contraste e brilho [fonte S23]. Não existe um fps ou um ângulo que resolva tudo.

### Física do obturador
- Exposição em segundos = `(ângulo / 360) / fps` [fonte S1, S10]. Em 30 fps: 180 graus = 1/60 s; 360 = 1/30 s. Em 60 fps: 180 = 1/120 s [conta].
- 180 graus é o padrão de cinema (1/48 s a 24 fps). Ângulo maior fica arrastado, menor fica picotado [fonte S10, S9].
- Referência de câmera: pan de no máximo 1 largura de imagem a cada 7 s, para 24 fps e 180 graus [fonte S9]. Motion design passa muito disso (o reel chega a ~187 px/quadro numa largura de 720 [medido]), então o borrão deixa de ser enfeite.
- Fase: no After Effects, ângulo 180 com fase -90 centraliza o borrão na posição do quadro; fase 0 faz o borrão ficar só de um lado [fonte S8, S18]. Regra: `fase = -ângulo/2`.

### Por que 30 e 60 fps pedem quantidades diferentes
Objeto a 3000 px/s [conta]:

| fps | passo entre quadros | borrão a 180 | borrão a 360 |
|---|---|---|---|
| 30 | 100 px | 50 px | 100 px |
| 60 | 50 px | 25 px | 50 px |

- Em 60 fps o passo já é metade, então o mesmo ângulo dá metade do borrão, e os rastros ficam mais curtos [fonte S18].
- Para um 60 fps ter a mesma "cara" de borrão de um 30 fps a 180, use 360 [conta]. Recomendo 180 nos dois e só subir em 60 se o cliente quiser o look de 30 [opinião].
- Nunca converta um render com borrão para outro fps: os rastros mudam de tamanho (59,94 campos para 24p alonga 2 a 2,5 vezes) [fonte S18]. Renderize o borrão no fps final.

### Amostragem temporal
- O borrão sintético é a média de N instantes dentro da janela. Poucas amostras = "fantasmas" (cópias separadas). Com 2 amostras se vê cópia dupla [fonte S8].
- Regra prática: cerca de 1 amostra a cada 2 px de borrão (o HyperFrames usa isso, com mínimo de 32 no motor de página e faixa 2 a 64) [fonte S5]. Para texto fino ou linha de 1 a 2 px, 1 amostra por px [opinião].
- Números de referência: Remotion usa 10 por padrão e recomenda 5 a 10 [fonte S1, S2]; o HTML-in-Canvas do Remotion usa 8 (1 a 64) [busca: docs do Remotion]; no HyperFrames, 16 cópias ficaram iguais a 32 no olho e 8 diferiram em conteúdo girando [fonte S5]; After Effects tem "amostras por quadro" (mínimo, até 64, para 3D e formas) e "limite adaptativo" (até 256, para camadas 2D) [fonte S7, S8, S18].
- Peso **caixa** (todas iguais) é o obturador real e é o que o reel mostra: a rampa da borda é uma reta [medido]. Peso **triangular** tem cauda macia; serve para rastro estilizado [opinião]. O artigo de survey compara caixa com filtro que enfatiza o fim do movimento [fonte S24].

### Luz linear contra sRGB
- Fisicamente a luz soma em espaço linear; borrão e desfoque ficam mais bonitos com gama 1.0 [fonte S11, Maschwitz; S13]. Misturar em sRGB escurece a transição entre cores saturadas [fonte S12].
- Exemplo: média de branco e preto = 128 em sRGB, 188 em linear [conta, testado].
- O reel mistura em sRGB (o meio da rampa de 242 para 8 é ~125) [medido]. Para interface plana, fique em sRGB: é mais barato e é o look dos apps de edição [opinião]. Use linear quando houver luz brilhante sobre fundo escuro (brilhos, faíscas, texto neon).

## 3. Receitas com números

### Obturador
| Situação | Ângulo | Fase | Peso | Origem |
|---|---|---|---|---|
| Padrão (entradas, escala de cena, wipe) | 180 | -90 | caixa | [medido] no reel |
| Whip curto, energia | 270 a 360 | -135 a -180 | caixa | [opinião] |
| Movimento "UI sutil" do HyperFrames | 240 | centrada | caixa | [fonte S5] |
| "Forte" do HyperFrames (64 amostras) | 720 | centrada | caixa | [fonte S5, S6] |
| Seco, staccato | 45 a 90 | centrada | caixa | [opinião] |

### Quanto borra uma animação (fórmula que substitui adivinhação)
Para deslocamento D (px) e duração T (s), o pico de velocidade é `k x D / T` [conta]:

| Curva | cubic-bezier aproximado | k no pico | Onde é o pico |
|---|---|---|---|
| linear | (0, 0, 1, 1) | 1 | sempre |
| easeOutCubic (entrada) | (0.33, 1, 0.68, 1) | 3 | no início |
| easeInCubic (saída) | (0.32, 0, 0.67, 0) | 3 | no fim |
| easeInOutCubic (morph) | (0.65, 0, 0.35, 1) | 3 | no meio |
| easeInOutExpo (whip) | (0.87, 0, 0.13, 1) | 6,9 | no meio |

Borrão no pico (px) = `k x D / T x (ângulo/360) / fps`.

### Por elemento

| Elemento | Movimento | Duração (quadros 30 / 60) | Pico de borrão a 30 fps, 180 [conta] | Técnica | Amostras |
|---|---|---|---|---|---|
| Texto, título | sobe 24 px, easeOut, alpha 0 a 1 | 400 ms (12 / 24) | 3 px | só blur de foco 12 para 0 (`blurIn`) | 1 |
| Texto letra a letra | 6 px, stagger 33 ms | 230 ms (7 / 14) | ~1 px | `blurInLetter` (foco 6 para 0) | 1 |
| Texto entrando de lado (whip) | 300 px, easeOut | 400 ms (12 / 24) | 38 px | temporal ou `directionalTaps` | 19 |
| Cartão entrando | 600 px, easeOut | 500 ms (15 / 30) | 60 px | temporal, 180 | 30 |
| Cartão morph (tamanho e posição) | 400 px, easeInOut | 600 ms (18 / 36) | 33 px | temporal (a forma muda, cópia de sprite não serve) | 17 |
| Ícone em "pop" | escala 0 a 1, 120 px | 300 ms (9 / 18) | borda (raio 60 px) a 10 px | temporal ou `radialTaps` | 5 |
| Ícone girando 1 volta | raio 60 px, easeInOut | 600 ms (18 / 36) | 31 px na borda | temporal ou `radialTaps` | 16 |
| Câmera pan/whip | 720 px, easeInOutExpo | 400 ms (12 / 24) | 208 px | quadro inteiro, ffmpeg 8x, ou 270 graus com taps | 64 ou mais |
| Cena encolhe (zoom out) | borda anda 500 px, easeInOut | 330 ms (10 / 20) | 76 px | temporal da cena rasterizada (1 sprite) | 38 (`maxSamples: 64`) |
| Troca de cena por foco | blur 0 a 20 e volta | 400 ms (6+6 / 12+12) | não é direcional | `focusCrossfade` | 1 por cena |

As durações de blur in/out, morph e troca vêm da ordem de grandeza do reel (seção 5); os deslocamentos são exemplos [opinião].

### Blur in / blur out (foco)
- Entrada: 0,4 s, `easeOutCubic`, sigma 12 para 0, opacidade cheia aos 60% do tempo, sobe 24 px, escala 0,96 para 1 [opinião, implementado em `blurIn`].
- Saída: 0,25 s, `easeInCubic`, sigma 0 para 12, sobe 16 px, escala 1,02 [opinião, `blurOut`]. Saída mais curta que entrada.
- Troca de cena: pico de sigma ~20 no meio, A some enquanto B chega borrada, crossfade no pico [medido no reel, ~400 ms; `focusCrossfade`].

### Molas
O borrão sai sozinho de qualquer `pose(t)`. Mola determinística em forma fechada (sem simular passo a passo):

```js
// 0 -> 1 com mola subamortecida. f em Hz, z = amortecimento (0..1, menor que 1).
export const spring = (t, { f = 2.2, z = 0.7 } = {}) => {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
};
```
`f = 2.2, z = 0.7` é ponto de partida [opinião]; o ajuste fino é do pesquisador de easing.

### Smear e rastro
- **Smear** (desenho alongado entre duas poses) e **múltiplos** são os dois recursos da animação desenhada; o termo está no Animator's Survival Kit de Richard Williams [fonte S16, e busca na Wikipedia]. Use por 1 a 3 quadros num whip. `smear()` estica até 1,8x e afina para manter a área [opinião].
- **Rastro** (cópias de posições passadas) não é motion blur: o `<Trail>` do Remotion repete layers atrasados com opacidade decrescente [fonte S3, S4]. É estilo "velocidade", para saída de ícone ou bola.

## 4. Código

Tudo é função de `t`. Contrato: `pose(t)` devolve `{x, y, scale, rot, alpha}`; `draw(ctx, t)` desenha sem limpar o canvas. Testado com node (matemática, filtros do ffmpeg e lógica com canvas falso). **As funções que desenham (`drawMotionBlur`, `drawTaps`, `canvasPool`, `ctx.filter`) não foram rodadas num navegador** (a VPS estava com carga 10 e outros agentes renderizando).

### 4.1 Qual opção usar
1. Parado ou abaixo de 1 px: desenha uma vez. `samplesFor` já devolve 1.
2. Sprite rígido só transladando: `directionalTaps` + `drawTaps` (rasteriza 1 vez, copia N).
3. Sprite rígido escalando ou girando: `radialTaps` + `drawTaps`.
4. Conteúdo que muda de forma (morph, contador, desenho de traço) ou vários movimentos juntos: `drawMotionBlur` (redesenha N vezes).
5. Cena inteira em movimento (câmera): quadro inteiro (4.4).
6. Entrada/saída por foco: `blurIn`, `blurOut`, `focusCrossfade` com `cssBlur`.

### 4.2 Por elemento, Canvas 2D

```js
import { canvasPool, drawMotionBlur, drawTaps, directionalTaps, velocity, exposure } from './motionblur.js';
const pool = canvasPool();                    // OffscreenCanvas reaproveitado
const pose = t => ({ x: 360 + 600 * (1 - easeOut((t - 1) / 0.5)), y: 640 });
function drawCard(ctx, t) { const p = pose(t); ctx.drawImage(cardSprite, p.x - 160, p.y - 90); }

// preciso (redesenha): amostras saem da velocidade
drawMotionBlur(ctx, drawCard, t, { pose, size: { w: 320, h: 180 }, makeCanvas: pool });
// exato em cor (ponto flutuante, mais lento): { ..., exact: true }

// barato (cópia de sprite)
const v = velocity(pose, t), L = Math.hypot(v.vx, v.vy) * exposure(30, 180);
const p = pose(t);
drawTaps(ctx, cardSprite, p.x, p.y, directionalTaps(L, Math.atan2(v.vy, v.vx)), pool);
```
(`easeOut` é a tua curva, com clamp de 0 a 1.)

Aviso de precisão: o modo rápido soma em 8 bits e arredonda cada amostra; com muitas amostras a cor pode sair alguns níveis diferente [conta]. Se aparecer degrau ou o fundo "piscar" quando o borrão liga, use `exact: true` ou o caminho do ffmpeg.

### 4.3 DOM / CSS / SVG
- `filter: blur(Npx)` e `ctx.filter` são desfoque redondo (foco), aproximado por três caixas [fonte S14, S15]. Servem para blur in/out, não para direção.
- Direção em SVG: `feGaussianBlur stdDeviation="x y"` borra só nos eixos [fonte S14]; `svgDirectionalFilter(id, Lx, Ly)` usa sigma = L/raiz(12), mesmo desvio padrão de uma caixa de comprimento L [conta]. Para diagonal, gire o grupo pai e desgire o filho. É gaussiano, então a cara é mais mole que a de obturador.
- DOM puro temporal: empilhar N clones com `mix-blend-mode: plus-lighter` e `filter: opacity(1/N)` num grupo isolado é o que o `CameraMotionBlur` do Remotion faz [fonte S2]; a própria documentação diz que estraga cores e não recomenda mais [fonte S1].
- Atenção: nota de outro bot diz que `filter: blur` do CSS quebrou o renderizador de motion blur dele (simulou o vidro por fora). Não combine sem testar.

### 4.4 Quadro inteiro (supersampling temporal)
Renderize a `fps x fator` e faça a média só das amostras com obturador aberto. A 180 graus, metade do trabalho é jogado fora, então renderize só as que entram:

```js
import { subframeTimes, ffmpegShutter } from './motionblur.js';
// render direto do quadro i: só os instantes dentro da janela centrada
const ts = subframeTimes(i, 30, 180, 8);          // 8 instantes
// ou: PNGs em sequência a 30*fator e o ffmpeg faz a média
const { renderFps, vf } = ffmpegShutter(30, 8, 180, { linear: false });
// ffmpeg -framerate 240 -i f%06d.png -vf "<vf>" -c:v libx264 -crf 18 -pix_fmt yuv420p out.mp4
```
- `ffmpegShutter` usa `tmix` + `select` (testado no ffmpeg 7.0.2 com fatores 2, 4 e 8, sRGB e linear) [fonte S17].
- A janela dele começa em t (fase 0), não é centrada: com 180 graus o borrão fica meio quadro "atrasado" em relação ao áudio e aos cortes (~8 ms a 30 fps). Se importar, comece o render em `-exposição/2`.
- Não borre através de um corte seco: a janela mistura as duas cenas. Ponha o corte na borda do quadro ou desligue o borrão nesses quadros.
- `averageFrames(frames, {linear})` faz a mesma média em JS (puro, sem ffmpeg).

| Fator | Borrão máximo sem fantasma (2 px por amostra, 180) [conta] | Custo de render |
|---|---|---|
| 2x (1 amostra aberta) | nenhum: não é motion blur, só descarta | 2x |
| 4x (2 abertas) | ~4 px | 4x (2x se renderizar só as abertas) |
| 8x (4 abertas) | ~8 px | 8x (4x) |
| 16x (8 abertas) | ~16 px | 16x (8x) |
| 64x (32 abertas) | ~64 px | 64x (32x) |

Conclusão: 2x a 8x no quadro inteiro **não basta** para os movimentos deste estilo (50 a 110 px); vira cópias visíveis em borda dura [conta]. Use por elemento com amostras adaptativas, e quadro inteiro só nos trechos de câmera, renderizando muitas subamostras **apenas nesses quadros** [opinião].

### 4.5 Custo
- Não medi tempo de render no nosso Chrome; meça antes de prometer prazo.
- Modelo: custo do quadro ≈ custo base + soma, para cada elemento em movimento, de N x custo de desenhar aquele elemento [conta]. Parado custa 1x, então o borrão adaptativo só pesa nos poucos quadros rápidos.
- `drawMotionBlur` compõe dois canvases do tamanho da tela por amostra. Para elemento pequeno, vale recortar num canvas menor [opinião].
- `exact: true` lê e soma 720 x 1280 x 4 = 3,7 milhões de valores por amostra [conta]: só para poucos quadros ou recorte pequeno.
- Referência externa: nos filmes 1080p do HyperFrames, o borrão por filtro custou 2,0 a 2,9x a CPU sem borrão [fonte S5]. Outra máquina e outro motor; serve só de ordem de grandeza.
- VPS de 2 núcleos: um render por vez.

### 4.6 O que as ferramentas fazem e como imitar
| Ferramenta | O que faz | Imitação determinística |
|---|---|---|
| Motion blur nativo do After Effects | subamostra a transformação da camada; ângulo, fase, amostras [S7] | `drawMotionBlur` |
| CC Force Motion Blur | versão por amostras, mais rápida e menos precisa, com ângulo próprio; pega o que o nativo não pega [S8] | quadro inteiro (4.4) |
| RSMB (RE:Vision) e Pixel Motion Blur | estimam vetores de movimento por pixel e borram ao longo deles [S8, S18; princípio em S13] | não precisa: conhecemos a velocidade pela `pose(t)`; use `directionalTaps` |
| Remotion `<CameraMotionBlur>` | N cópias somadas, 180 e 10 por padrão [S1, S2] | `drawMotionBlur` |
| Remotion `<Trail>` | rastro de posições passadas [S3, S4] | `trail()` |
| Remotion HTML-in-Canvas | acumulação em canvas, 180 centrado, 8 amostras [busca] | `drawMotionBlur` |
| HyperFrames `data-motion-blur` | nível filtro (cópias em SVG no caminho; giro e zoom só suavizados) ou nível captura (radial e giro reais); ângulo padrão 240 [S5] | `directionalTaps` = filtro; `drawMotionBlur` = captura |
| HyperFrames componente `data-hf-motion-blur` | 720 graus, fase -360, 16 amostras, N+1 cópias a 1/N [S6] | `drawMotionBlur` com `shutter: 720` |

## 5. O que o reel faz (medido quadro a quadro, 30 fps, 720x1280)

Método: perfil de borda nos quadros extraídos; largura da rampa entre 10% e 90% dividida por 0,8 = comprimento do borrão; ângulo = 360 x borrão / deslocamento por quadro. Margem de erro grosseira: uns 20 graus.

| Tempo (s) | O que acontece | Números |
|---|---|---|
| 3,30 a 3,55 | círculo azul cresce do botão até encher a tela | borda macia proporcional à velocidade de crescimento (radial), 7 a 8 quadros. Não consegui medir o ângulo com confiança |
| 3,50 a 4,80 | feixes de luz em camadas | degraus desenhados de propósito; não é motion blur |
| 4,20 a 4,35 | quadrado escuro vira cartão largo | borrão leve no morph; feixe gira ~90 graus com cópias fantasmas |
| 4,30 a 4,50 | "editado por Claude" | letras entram uma a uma |
| 4,90 a 5,17 | cena encolhe | borda esquerda x = 3, 14, 37, 82, 154; rampas de 3, 6, 13, 24, 31 px; ângulo 159 a 192 |
| 9,13 a 9,47 | cena encolhe (dica 1) | nítido em 9,13; borda direita x = 711, 686, 634, ~544, 381, 308, 264, 237, 217, 203; pico ~126 px/quadro e ~39 px de borrão; ângulo ~164 a 186 (no pico li 111 a 119, provável corte do limiar); geral ~180 |
| 14,73 a 14,93 | painel escuro varre a tela | x = 716, 648, 492, 274, 149, 79, 38, 15; até ~187 px/quadro; rampas de 60, 108, 90 px; ângulo 162 a 208; rampa **reta** em sRGB (242 para 8), sem degraus: caixa, muitas amostras |
| 15,6 a 16,0 | "motion blur" entra pela esquerda | borrão horizontal, nítido por volta de 16,0; o anel com o "2" fica nítido (borrão por elemento) |
| 16,7 a 16,9 | passa para "o desfoque" | cena desliza com borrão e foco |
| 17,0 a 18,0 | ícone deriva devagar | nítido, com brilho |
| 18,5 a 18,9 | ícone sai pela direita | risco de luz horizontal **desenhado** (linhas com gradiente) |
| 18,9 a 19,1 | troca de conteúdo | crossfade com desfoque de foco |
| 19,1 a 19,4 | títulos | letra a letra, foco + fade |
| 19,5 a 20,4 | demo "sem blur" | bola com cópias fantasmas discretas |
| 20,5 a 21,2 | demo "com blur" | rastro horizontal longo que continua com a bola parada: **estilizado**, não físico |
| 56,57 a 56,87 | cartão novo entra pela direita | cena antiga desfoca: sigma 0; 0; 0,5; 0,8; 0,8; 1,4; 2,5; 5,1; 5,9; 4,3 (desde 56,55); ~8 quadros (270 ms); título começa durante |
| 59,10 a 59,57 | transição final por foco | sigma desde 59,13: 0,5; 0,7; 2; 3,7; 6,8; 17,5; 20+ (pico 59,33 a 59,43); 10,4; 6,6; 4,6; 3,7. ~6 quadros saindo e 6 a 7 chegando (~400 ms); o avião de papel fica nítido por cima e liga as duas cenas |

Os sigmas são estimativa (a opacidade baixa infla o valor no pico).

**Resumo do estilo:** obturador ~180, caixa, média em sRGB, só no que é grande e rápido; texto de leitura nítido; troca de cena por foco; riscos exagerados só quando o efeito é o assunto.

## 6. Erros com cara de amador ou de IA

| Erro | Como se vê | Conserto |
|---|---|---|
| Sem borrão nenhum em movimento de mais de ~30 px/quadro | pulos, "travado" | 180 graus por elemento |
| `blur()` redondo fingindo motion blur | objeto incha nas quatro direções | borrão direcional (taps ou temporal) |
| Borrão fixo (mesmo valor a animação inteira) | continua borrado ao parar | derivar de `pose(t)`; parado = 0 |
| Poucas amostras | escadinha de fantasmas | 1 por 2 px, até 64 |
| Rastro de "cometa" em tudo | parece template | `trail` só como efeito intencional |
| Texto de leitura borrado | ilegível [fonte S18] | borrão só nos primeiros quadros; nítido por 1 s ou mais |
| Elemento estático borrado junto (borrão no quadro todo por engano) | tela mole | por elemento |
| Misturar cena antiga e nova num corte seco | quadro fantasma | cortar na borda do quadro |
| Bola que perde o "peso" no contato | impacto some [fonte S8, Tietjen] | ângulo menor ou nítido nos 1 a 2 quadros do impacto |
| Cópias que escurecem o objeto (source-over com 1/N) | objeto translúcido | soma 'lighter' premultiplicada ou média real |
| Halo ou borda cortada | borrão com aresta reta | sprite e filtro com folga (margem maior que L/2) |
| Borrar e depois mudar o fps | rastro errado | borrar no fps final |
| `tmix` sem `select` | vídeo continua em 240 fps e fantasma contínuo | `ffmpegShutter` |

## 7. Checklist de revisão (sim ou não)

1. Pause no quadro mais rápido: há borrão na direção do movimento?
2. O comprimento fica perto de metade do passo entre quadros (0,4 a 0,6 a 180)?
3. Há cópias separadas visíveis? (Tem que ser não.)
4. O primeiro e o último quadro de cada movimento estão nítidos quando a coisa para?
5. Todo texto a ser lido fica nítido por tempo suficiente?
6. O que está parado está nítido enquanto o resto se move?
7. Zoom borra radialmente (centro nítido, borda mole) e giro borra em arco?
8. A cor do objeto parado é igual com o borrão ligado e desligado?
9. Nenhum quadro mistura duas cenas num corte seco?
10. Blur out é mais curto que blur in?
11. Rastros e smears aparecem só onde são intenção, por poucos quadros?
12. O render usa o fps final, um por vez, com tempo medido?

## 8. Ligação com os outros 4 temas

- **Easing (dica 1):** a curva define o borrão. Ease bom faz o borrão aparecer no meio ou no começo e sumir sozinho no fim. Curva com k alto (expo) precisa de mais amostras.
- **Overlap (arraste):** como cada peça tem sua própria `pose(t)` atrasada, cada uma borra no seu momento; aplique o borrão por peça, não no grupo.
- **Squash e stretch:** o smear é o parente exagerado do stretch. Não some os dois no máximo no mesmo quadro: stretch desenhado já carrega parte da sensação de velocidade, então reduza o ângulo [opinião]. No impacto, squash nítido.
- **Som:** o whoosh deve ter o pico no quadro de maior velocidade, que é o de maior borrão; o impacto cai no primeiro quadro nítido [opinião]. `velocity(pose, t)` serve para achar esse instante e posicionar o som.

## 9. Fontes

| # | Fonte | Autor | O que tirei |
|---|---|---|---|
| S1 | https://www.remotion.dev/docs/motion-blur | Remotion | ângulo, exposição, aviso sobre cores |
| S2 | https://github.com/remotion-dev/remotion (CameraMotionBlur.tsx, raw) | Remotion | plus-lighter, padrões 180 e 10 |
| S3 | https://github.com/remotion-dev/remotion (Trail.tsx, raw) | Remotion | fórmula de opacidade do rastro |
| S4 | https://www.remotion.dev/docs/motion-blur/trail | Remotion | parâmetros do Trail |
| S5 | https://hyperframes.heygen.com/guides/motion-blur | HeyGen | ângulo 240, amostras, níveis, custo |
| S6 | HyperFrames registry, componente motion-blur.html | HeyGen | 720 graus, 16 amostras |
| S7 | https://helpx.adobe.com/after-effects/using/assorted-animation-tools.html | Adobe | amostras, limite adaptativo |
| S8 | https://zuhuri.com/learn/stories/motion-blur-rules/ | Zuhuri | fase, CC Force, RSMB, fantasmas, bola |
| S9 | https://www.reddigitalcinema.com/red-101/camera-panning-speed | RED | regra dos 7 s |
| S10 | https://www.reddigitalcinema.com/red-101/shutter-angle-tutorial | RED | ângulo e aparência |
| S11 | https://prolost.com/blog/aces | Stu Maschwitz | borrão em luz linear |
| S12 | https://ninedegreesbelow.com (artigo sobre blur e gama linear) | Elle Stone | escurecimento em sRGB |
| S13 | GPU Gems 3, cap. 27 (motion blur em pós) | NVIDIA | velocidade por pixel e média |
| S14 | https://www.w3.org/TR/filter-effects-1/ | W3C | gaussiano por 3 caixas, stdDeviation x y |
| S15 | MDN, CanvasRenderingContext2D.filter | MDN | filtro de canvas |
| S16 | cartoonresearch.com (história do termo smear) | Cartoon Research | smear, Ken Harris, Williams |
| S17 | https://ffmpeg.org/ffmpeg-filters.html (tmix) | FFmpeg | tmix |
| S18 | https://www.provideocoalition.com/motion_blur/ | Chris e Trish Meyer | fase, fps, legibilidade |
| S20 | Wikipedia, Rotary disc shutter | Wikipedia | conceito de obturador rotativo |
| S22 | https://www.w3.org/TR/compositing-1/ | W3C | operador de soma |
| S23 | https://ntrs.nasa.gov/api/citations/20130013545/downloads/20130013545.pdf | Andrew B. Watson, NASA | janela de visibilidade (slides, leitura parcial) |
| S24 | https://graphics.unizar.es/papers/Navarro_motionblur.pdf | Navarro, Serón, Gutierrez | por que borrar, filtro temporal, acumulação |

Falharam: School of Motion "how to add motion blur" (página veio vazia; a citação de Zak Tietjen chegou via S8) e Material Design 3 "transition patterns" (veio vazia). O Animator's Survival Kit não foi lido direto. Não assisti a vídeos do YouTube sobre o tema.
