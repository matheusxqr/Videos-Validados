# 1. Easing: a curva de velocidade

Código pronto: `../scripts/easing.js` (testes: `node easing.test.mjs` dentro de `scripts/`, 12 ok; `--tabela` regera os números da seção 3).
Medição do reel feita quadro a quadro, com a posição de cada peça lida em pixel e a curva ajustada por mínimos quadrados (os scripts de medição não vêm nesta pasta).

Legenda de origem: **[F]** fonte (número da seção 9), **[M]** medido no reel ou calculado pelo meu código, **[O]** opinião minha.

## 1. A essência em 5 linhas

1. Amador anima com duração e curva padrão em tudo (linear, `ease`, ease-in-out fraco). Premium escolhe a curva pela função: entrar, sair, ir de A a B, trocar de cena, câmera. [O]
2. Quem entra freia (ease-out forte), quem sai acelera (ease-in, mais curto), quem já está na tela e muda de lugar faz in-out assimétrico, com pouco tempo acelerando e muito freando. [F 3, 4, 14][O]
3. No reel, as trocas de cena não são ease-in-out simétrico: o pico de velocidade fica em 25 a 30% do tempo e o resto é assentamento longo. [M]
4. Velocidade não dá salto. Um movimento novo começa com a velocidade que o anterior tinha (mola analítica ou Hermite). [F 9]
5. Se o gráfico de velocidade tem quina, degrau ou platô morto, o olho vê. Confira a velocidade, não só a posição. [F 9, 20]

## 2. Fundamentos

**Slow in / slow out.** Coisas reais levam tempo para acelerar e frear; por isso se desenham mais quadros perto das pontas e menos no meio [F 16]. Na tela, o "espaçamento" entre quadros é a velocidade: `timing` é quando as chaves acontecem, `spacing` é o vão entre posições [F 23]. O reel mostra isso literalmente: a bolinha deixa cópias a intervalos iguais de tempo que se amontoam no fim [M 13,0 a 14,2 s].

**Gráfico de valor contra gráfico de velocidade.** O de valor mostra a posição no tempo (inclinação = velocidade). O de velocidade mostra a derivada: onde está o pico, se há salto, se há parada no meio [F 20, 23]. O cubic-bezier do CSS é um gráfico de valor: x = tempo, y = progresso [F 17]. O gráfico "ease out" do reel é de valor, apesar de a narração falar em "curva de velocidade". Para revisar, plote `velocity(fn, t)`. [M]

**Ease out, in-out, in.** [F 4, 13, 14, 19]

| Situação | Curva | Por quê |
|---|---|---|
| Entra na tela | ease-out | começa rápido (parece responder na hora) e dá tempo de ler a chegada [F 14] |
| Sai da tela de vez | ease-in (accelerate) | ganha velocidade indo embora, não precisa parar [F 4] |
| Sai mas fica "ali do lado" | standard (freia) | sugere que dá para chamar de volta [F 4] |
| Visível do começo ao fim (mover, expandir, reordenar) | standard / in-out | parte e chega em repouso [F 4] |
| Rotação contínua, barra de progresso | linear | velocidade constante é o certo [F 6, 9] |
| Segue dedo ou gesto, pode ser interrompido | mola | herda a velocidade [F 9, 10] |

**Molas.** São um oscilador amortecido com solução fechada, em três regimes: subamortecido (ζ<1, passa e volta), crítico (ζ=1) e superamortecido (ζ>1, cauda longa) [F 9, 21]. Mantêm posição e velocidade contínuas, mesmo quando o alvo muda no meio; a curva bezier não tem como receber velocidade inicial [F 9]. A cauda é longa e suave, sem um instante em que o objeto "acaba" [F 9]. A Apple recomenda começar sem overshoot e só usar quando o gesto traz impulso: no app Música, toque usa damping 100% e arrasto usa 80% [F 10].

**Duração percebida contra assentamento.** Em mola, `duration` é o ritmo percebido; o tempo até parar de verdade ("settling") é maior e imprevisível, então não espere por ele para disparar a próxima coisa [F 9]. Com duration 1 s e bounce 0: 90% do caminho em 0,62 s, 1% em 1,06 s, 0,1% em 1,47 s [M].

**Duração contra distância.** Quanto maior o objeto ou o percurso, mais tempo; a relação não é linear [F 4, 6, 13]. Saída é mais curta que entrada: 300 ms entra e 200 a 250 ms sai [F 13, 14].

**Antecipação, overshoot, assentamento.** Antecipação é um movimento contrário curto que avisa a ação [F 16]; overshoot é passar do ponto e voltar; os dois pertencem a "follow through" e peso [F 16, 23]. Em gráfico de valor: antecipação é a curva ir abaixo de zero antes de subir, overshoot é passar de 1 [F 23, 27].

## 3. Receitas com números

### 3.1 Qual curva usar (pontos de partida para vídeo)

As durações da tabela são [O], calibradas pelo reel [M] e acima das de interface (100 a 500 ms) [F 13, 14], porque no vídeo o espectador assiste, não espera resposta de clique.

| Elemento | Entrada | ms | q30 | q60 | Curva ou mola | Amplitude |
|---|---|---|---|---|---|---|
| Letra | sobe + alpha + blur | 250-350 | 8-10 | 15-21 | `cubicOut`; passo 20-40 ms por letra | y 0,35 do corpo |
| Palavra | idem | 350-450 | 10-13 | 21-27 | `m3EmphasizedDecel`; passo 60-90 ms | y 0,35; escala 0,85 a 1 |
| Frase longa | escalonamento com teto | total ≤ 500 | ≤15 | ≤30 | `staggered(..., total: 0.5)` | |
| Ícone, selo | pop | 350-500 | 10-15 | 21-30 | `SPRINGS.bouncy` ou `backOut(0.1)` | escala 0,6 a 1 |
| Cartão | desliza do lado | 450-600 | 14-18 | 27-36 | `quintOut` ou `SPRINGS.snappy` | 20-35% da largura |
| Bolinha, medidor, gráfico desenhando | A até B | 1000-1200 | 30-36 | 60-72 | `cubicOut` ou `reelDraw` | |
| Painel de troca de cena | cobre a tela | 280-330 | 9-10 | 17-20 | `reelWipe` | 100% da largura |
| Cena encolhe em objeto | morph | 450-500 | 14-15 | 27-30 | `reelShrink` | |
| Saída de qualquer coisa | vai embora | 60-75% da entrada | | | `m3EmphasizedAccel` ou `carbonExit` | |
| Câmera push-in lento | escala em log | 2000-5000 | 60-150 | 120-300 | `sineInOut` + `zoomLerp` | 1 a 1,06 |
| Câmera reenquadra | zoom + pan | 600-1200 | 18-36 | 36-72 | `zoomPan(a,b)` + `quintInOut` | |

### 3.2 Curvas de estúdios e design systems

| Sistema | Papel | cubic-bezier | Fonte |
|---|---|---|---|
| Material 3 | emphasized decelerate (entrada) | 0.05, 0.7, 0.1, 1 | [F 1] |
| Material 3 | emphasized accelerate (saída) | 0.3, 0, 0.8, 0.15 | [F 1] |
| Material 3 | emphasized (token web) e standard | 0.2, 0, 0, 1 | [F 1] |
| Material 3 | standard decelerate / accelerate | 0,0,0,1 / 0.3,0,1,1 | [F 1] |
| Material (legado) | legacy | 0.4, 0, 0.2, 1 | [F 1] |
| IBM Carbon | standard productive / expressive | 0.2,0,0.38,0.9 / 0.4,0.14,0.3,1 | [F 4] |
| IBM Carbon | entrance productive / expressive | 0,0,0.38,0.9 / 0,0,0.3,1 | [F 4] |
| IBM Carbon | exit productive / expressive | 0.2,0,1,0.9 / 0.4,0.14,1,1 | [F 4] |
| Fluent 2 | decelerate max / mid / min | 0.1,0.9,0.2,1 / 0,0,0,1 / 0.33,0,0.1,1 | [F 5] |
| Fluent 2 | accelerate max / mid / min | 0.9,0.1,1,0.2 / 1,0,1,1 / 0.8,0,0.78,1 | [F 5] |
| Fluent 2 | easyEase / easyEaseMax | 0.33,0,0.67,1 / 0.8,0,0.2,1 | [F 5] |
| CSS | ease / in / out / in-out | .25,.1,.25,1 / .42,0,1,1 / 0,0,.58,1 / .42,0,.58,1 | [F 17] |
| Penner | back | c = 1.70158 (≈10% de overshoot) | [F 19] |

Durações dos sistemas: M3 short 50-200, medium 250-400, long 450-600, extra-long 700-1000 ms [F 1]. Carbon 70, 110, 150, 240, 400, 700 ms [F 4]. Fluent 50, 100, 150, 200, 250, 300, 400, 500 ms [F 5].

A Apple não publica cubic-bezier para isso: o padrão do SwiftUI é mola [F 9].

### 3.3 Como cada curva se comporta [M, calculado com easing.js]

| Curva | Pico de velocidade (x a média) | Pico em | 50% do caminho em | 90% em |
|---|---|---|---|---|
| linear | 1,0 | | 50% | 90% |
| css ease-out | 1,7 | 0% | 34% | 74% |
| quadOut | 2,0 | 0% | 29% | 68% |
| cubicOut | 3,0 | 0% | 21% | 54% |
| quartOut | 4,0 | 0% | 16% | 44% |
| quintOut | 5,0 | 0% | 13% | 37% |
| expoOut | 6,9 | 0% | 10% | 33% |
| cubicInOut | 3,0 | 50% | 50% | 71% |
| quintInOut | 5,0 | 50% | 50% | 64% |
| m3 standard | 4,0 | 12% | 20% | 54% |
| m3 emphasized decelerate | 13,9 | 0% | 6% | 36% |
| fluent decelerate max | 9,0 | 0% | 8% | 32% |
| reelDraw | 3,1 | 30% | 33% | 59% |
| reelWipe | 2,8 | 25% | 29% | 59% |
| reelShrink | 3,9 | 26% | 28% | 54% |

Leitura: com `m3EmphasizedDecel` o primeiro quadro já salta. Use só com motion blur ou com alpha entrando junto. [O]

### 3.4 Molas

Fórmulas (massa 1) [F 9, 8, 12]:
`stiffness = (2π/duration)²`, `ζ = 1 - bounce` (bounce ≥ 0) ou `1/(1 + bounce)` (bounce < 0), `damping = 2·ζ·√stiffness`.
Conferido com o exemplo da Apple: duration 0,5 e bounce 0,3 dão (1, 157,9, 17,6) [F 11][M].
Aviso: a transcrição da sessão WWDC23 traz a fórmula de damping embaralhada ("1 − 4π × bounce ÷ duration"); o correto é `(1 − bounce)·4π/duration`.

Solução fechada (y = x − alvo, ω = √(k/m), ζ = c/2√(km)) [F 21, 22]:
- ζ<1: `y = e^(-ζωt)·(y0·cos(ωd t) + (v0+ζω y0)/ωd · sin(ωd t))`, com `ωd = ω√(1−ζ²)`.
- ζ=1: `y = e^(-ωt)·(y0 + (v0+ω y0)·t)`.
- ζ>1: `y = c1·e^(r1 t) + c2·e^(r2 t)`, `r = -ζω ± ω√(ζ²−1)`.

| bounce (duration 1 s) | ζ | overshoot | pico | 90% em | assenta 1% | assenta 0,1% |
|---|---|---|---|---|---|---|
| -0,3 | 1,43 | 0 | | 0,97 s | 1,87 s | 2,76 s |
| 0 | 1,00 | 0 | | 0,62 s | 1,06 s | 1,47 s |
| 0,15 | 0,85 | 0,6% | 0,95 s | 0,51 s | 0,78 s | 1,39 s |
| 0,3 | 0,70 | 4,6% | 0,70 s | 0,42 s | 1,05 s | 1,64 s |
| 0,4 | 0,60 | 9,5% | 0,63 s | 0,38 s | 1,08 s | 1,70 s |

[M] Tudo escala linear com a duration (duration 0,5 é metade desses tempos).

| Preset | Parâmetros | Origem | overshoot | assenta 0,1% |
|---|---|---|---|---|
| smooth / snappy / bouncy | 0,5 s; bounce 0 / 0,15 / 0,3 | [F 9] | 0 / 0,6 / 4,6% | 0,74 / 0,70 / 0,82 s |
| M3 expressive fast | ζ 0,6, k 800 | [F 2] | 9,5% | 0,38 s |
| M3 expressive default / slow | ζ 0,8, k 380 / 200 | [F 2] | 1,5% | 0,44 / 0,61 s |
| M3 standard fast / default / slow | ζ 0,9, k 1400 / 700 / 300 | [F 2] | 0,2% | 0,22 / 0,32 / 0,48 s |
| M3 efeitos (cor, alpha) | ζ 1, k 1600 | [F 2] | 0 | 0,23 s |
| Remotion padrão | m 1, k 100, c 10 | [F 7] | 16,3% | 1,31 s |

- Faixas de bounce da Apple: 0 é o padrão seguro; 0,15 quase não parece mola; 0,3 já é perceptível; acima de 0,4 tende a exagero em UI [F 9].
- O padrão do Remotion passa 16% do ponto. É a "cara de Remotion": sempre configure. [M][O]
- Alpha e cor nunca passam do ponto: M3 separa mola "spatial" (pode passar) de "effects" (ζ=1) [F 2].

### 3.5 Duração contra distância [O]

`durationFor(frac) = clamp(0,6·√(frac/0,25), 0,25, 1,2)`, com `frac` = percurso ÷ largura do quadro. Exemplos: 6% dá 0,29 s; 25% dá 0,60 s; 55% dá 0,89 s; 100% dá 1,2 s. A raiz é escolha minha, coerente com "não linear" do Carbon [F 4]; não achei a fórmula oficial deles. Exceção medida: o painel de cena cruza 100% em 0,29 s, porque é corte disfarçado, não objeto a ser acompanhado [M].

### 3.6 Antecipação e overshoot

| Uso | Antecipação | Overshoot |
|---|---|---|
| Texto corrido, dado, gráfico | 0 | 0 |
| Cartão, painel | 0 | 0 a 1,5% (bounce 0,15 a 0,2) |
| Ícone, selo, botão, número de destaque | 4-8% por 100-150 ms | 5 a 10% (bounce 0,3 a 0,4) |
| Coisa arremessada | 8-12% | 10% |

Valores [O] sobre a matemática [M]. `backOut(0.05)` dá exatamente 5%; `anticipate(0.08, 0.25)` recua 8% no primeiro quarto.

### 3.7 Câmera

- Escala se interpola em log (`a·(b/a)^p`); linear na escala parece acelerar ao abrir e frear ao fechar. A otimização de van Wijk e Nuij parte disso: `w(s) = w0·e^(ρs)` [F 24].
- Entre dois enquadramentos distantes, o caminho ótimo afasta, desloca e aproxima (`zoomPan`). No teste de usuários do artigo, ρ médio 1,42 e V 0,9; o d3 usa ρ = √2 [F 24, 25].
- Câmera não usa overshoot [O]. Curva `sineInOut` ou `quintInOut`; para drift contínuo, linear bem lento é aceitável desde que não pare no meio da cena [O].

## 4. Código (colar no motor)

Arquivo completo: `../scripts/easing.js`. API:

```js
clamp, lerp, prog(t,t0,dur), tween(t,t0,dur,a,b,ease)
cubicBezier(x1,y1,x2,y2) -> ease                  // igual ao CSS
linear, {quad,cubic,quart,quint}{In,Out,InOut}, sine*, circ*, expo*
asymInOut(split=0.3,kIn=3,kOut=3)                 // in-out com o pico onde tu quiser
backOut(overshoot), backIn(pull), backParam(overshoot)
anticipate(amount=0.08, split=0.25, ease)
springFromBounce(duration,bounce), springFromResponse(response,ratio), springFromRatio(ratio,k)
springInfo(sp), springState(t,sp,x0,to,v0)->{x,v}, spring(t,sp), springEase(bounce), settleTime(sp,eps)
springTrack(t, [[t0,v0],[t1,alvo,mola?],...], sp)->{x,v}   // troca de alvo sem salto de velocidade
hermite(t,t0,t1,x0,x1,v0,v1), track(t,[[t,valor,vel?],...]), velocity(fn,t)
durationFor(frac), zoomLerp(a,b,p), zoomPan(a,b,rho)->f(p), f.seconds
staggered(t,i,n,{t0,step,dur,total,ease}), letterIn(t,i,n,{rise,blur,from}), CURVES, SPRINGS
```

Exemplos:

```js
import * as E from './easing.js';

// cartão entra, fica, sai (saída mais curta e acelerando)
const x = t < 3 ? E.tween(t, 1.0, 0.55, W * 1.1, W * 0.5, E.quintOut)
                : E.tween(t, 3.0, 0.35, W * 0.5, -W * 0.4, E.CURVES.m3EmphasizedAccel);

// objeto que muda de alvo no meio do caminho
const { x: px, v } = E.springTrack(t, [[0, 0], [0.5, 300], [0.9, 120]], E.SPRINGS.snappy);
// v (px/s) alimenta motion blur, squash e volume do whoosh

// título letra por letra
[...'entra rápido'].forEach((ch, i, a) => {
  const s = E.letterIn(t, i, a.length, { t0: 13.0, step: 0.02, dur: 0.3 });
  // ctx.globalAlpha = s.alpha; y = base + s.dy * fontPx; filter = `blur(${s.blur * fontPx}px)`
});

// zoom de uma região para outra ([cx, cy, larguraVisivel])
const cam = E.zoomPan([360, 640, 720], [520, 400, 240]);
const [cx, cy, w] = cam(E.quintInOut(E.prog(t, 5, cam.seconds)));
const k = 720 / w; // ctx.setTransform(k, 0, 0, k, 360 - cx * k, 640 - cy * k)
```

Regras de uso:
- Nada de `spring` integrada quadro a quadro: a solução fechada permite pular para qualquer `t` e renderizar em paralelo. O Remotion integra passo a passo com cache [F 7]; aqui não precisa.
- `expoOut` daqui é normalizada (vai exatamente de 0 a 1); a de Penner tem um salto de 1/1024 na ponta [F 19][M].
- `track` sem velocidade explícita para nos extremos e não ultrapassa as chaves; dê a velocidade na chave para passar "voando" por ela.

## 5. O que o reel faz (medido a 30 fps, quadro de 720x1280)

Método: rastreio por cor azul saturada com numpy (posição do miolo da bolinha, borda do painel, largura do retângulo) e ajuste por mínimos quadrados de t0, duração e curva. Erro em RMS. [M]

| # | Movimento | Tempo | Percurso | Melhor curva nomeada (erro) | Bezier livre (erro) | Melhor mola (erro) |
|---|---|---|---|---|---|---|
| A | Bolinha no trilho | 13,05 a 14,20 s | 394 px (55% da largura) | cubicOut, 1162 ms (0,45 px; 0,11%) | .32,.93,.60,1.00, 1152 ms (0,13 px) | 1,07 s, bounce -0,09 (2,7 px) |
| B | Bolinha desenhando o gráfico (x) | 11,58 a 12,58 s | 359 px | easeInOutQuart, 1457 ms (2,1 px; 0,6%) | **.45,.15,.14,1.00, 1003 ms (0,21 px)** | 0,93 s, bounce 0,13 (4,8 px) |
| C | Painel escuro da troca de cena | 14,71 a 14,99 s | 720 px (100%) | easeInOutQuart, 476 ms (3,2 px) | **.37,.24,.15,.98, 287 ms (0,10 px)** | 0,29 s, bounce 0,12 (7,7 px) |
| D | Tela azul encolhendo até virar o selo "1" | 9,15 a 9,61 s | largura 719 a ~105 px | ios sheet, 581 ms (6,8 px) | **.44,.18,.03,1.06, 461 ms (1,1 px; 0,18%)** | 0,38 s, bounce 0,26 (11 px) |

Em `CURVES.reelShrink` o y2 foi limitado a 1 (sem passar do ponto); com isso o erro de D sobe de 1,1 para 2,25 px.

Posições da bolinha A por quadro a partir de 13,03 s (px): 165, 181, 212, 243, 271, 297, 322, 346, 367, 387, 407, 424, 440, 454, 468, 480, 491, 501, 509, 517, 524, 530, 535, 540, 544, 547, 550, 552, 554, 555, 556, 557, 558, 558, 559, 559.
Painel C (borda esquerda): 720, 658, 501, 285, 154, 82, 40, 16, 4, 0. Passos de 62, 157, 216, 131, 72, 42, 24, 12, 4: acelera em 3 quadros e freia em 6.

Conclusões:
- A é `cubicOut` de livro, mais longa do que uma UI usaria (1,16 s), com 90% do caminho em ~0,63 s e um rabo de meio segundo. É o "entra rápido e freia".
- B, C e D têm o mesmo caráter: arranque curto, pico em 25 a 30% do tempo, freada longa. Nenhuma curva simétrica nem mola bate tão bem quanto a bezier assimétrica. Uma mola partindo do repouso sobe mais brusco do que o medido.
- O reel não mostrou overshoot perceptível nesses quatro movimentos.
- A bolinha A estica até 98x72 px no pico (razão 1,36, contra 74x74 parada) e volta a círculo ao frear. A velocidade de pico é ~31 px por quadro (930 px/s).
- Transições: 9,15 s a cena encolhe e vira o próximo elemento; 11,13 a 11,45 s o cartão do gráfico entra da direita enquanto "easing" sai pela esquerda, ainda desfocados; 12,83 a 13,0 s troca por blur com subida; 14,71 s painel em 0,29 s. Sempre há algo novo entrando antes de o anterior parar.
- Texto entra letra por letra. Estimativa visual nas folhas de quadros (não ajustada): ~20 ms por letra em "a curva de velocidade" (11,33 a 11,73 s) e em "entra rápido" (13,0 a 13,17 s), ~40 ms em "easing" (10,13 a 10,37 s).
- Entrada do cartão do gráfico, só a cauda (11,33 a 11,53 s, x da bolinha parada no cartão): 255, 233, 216, 204, 196, 191, 190. Freada até zero em 6 quadros.

## 6. Erros que dão cara de amador ou de IA

| Erro | Conserto |
|---|---|
| `linear` em posição ou escala [F 9] | ease-out na entrada; linear só em rotação, progresso e drift lento |
| `ease`/`easeInOut` padrão em tudo | curva por função (seção 2); entradas com cubic/quint out |
| ease-in em entrada (objeto "bate" parado) | inverter para ease-out [F 14] |
| Mesma duração para tudo | `durationFor`; texto 0,3 s, painel 0,3 s, trajeto de leitura 1 s |
| Saída tão lenta quanto a entrada | 60 a 75% da entrada [F 13, 14] |
| Tudo quicando; mola padrão do Remotion (16% de overshoot) | bounce 0 por padrão, 0,15 a 0,3 só no destaque [F 9, 10] |
| Alpha ou cor com overshoot | ζ = 1 para efeitos [F 2] |
| Parar e rearrancar em cada keyframe | `track` com velocidade ou `springTrack` |
| Cortar a mola na duration (dá um pulo no fim) | usar `settleTime` ou `springEase`, que termina em 1 |
| Esperar a mola assentar para disparar o próximo | disparar em 70 a 90% do caminho [F 9][O] |
| Fim morto: cena parada 1 s depois da freada | sobrepor a próxima entrada ou pôr drift de escala 1 a 1,02 |
| Zoom interpolado linear na escala | `zoomLerp` ou `zoomPan` [F 24] |
| `expoOut`/emphasized sem blur: 1º quadro "teleporta" | motion blur ou alpha junto, ou descer para quartOut |
| Letra por letra em frase longa levando 2 s | teto de 0,5 s no escalonamento |
| `Math.random`/`Date` ou mola integrada com dt variável | funções puras de t |
| Arredondar posição para pixel inteiro no fim da freada (treme) | desenhar em subpixel |

## 7. Checklist de revisão

- [ ] Nenhuma propriedade espacial com curva linear (exceto rotação, progresso, drift).
- [ ] Em cada entrada: o passo entre os quadros 1 e 2 é maior que entre os dois últimos.
- [ ] Em cada saída: o contrário, e duração ≤ 75% da entrada correspondente.
- [ ] `velocity(fn,t)` plotada não tem salto maior que 20% do pico entre quadros vizinhos, fora do 1º quadro de um ease-out. [O]
- [ ] Trocas de cena duram 0,25 a 0,5 s e têm o pico de velocidade entre 20 e 40% do tempo (referência reel).
- [ ] Overshoot ≤ 10%; zero em texto, dado, câmera e alpha.
- [ ] No último quadro da animação o valor é exatamente o alvo (erro < 0,5 px).
- [ ] No quadro em que um elemento chega a 90%, o próximo já começou.
- [ ] Nenhum quadro de 0,5 s ou mais com tudo parado, salvo pausa de leitura intencional. [O]
- [ ] Todo texto está legível e parado por pelo menos 0,6 s antes de sair. [O]
- [ ] Renderizar o quadro N isolado dá a mesma imagem que dentro da sequência.

## 8. Como conversa com os outros temas

- **Motion blur:** o borrão é proporcional à velocidade. Passe `velocity()` ou `springState().v`; o pico de um quintOut é 5 vezes a média, é ali que o blur aparece. Sem blur, curvas muito fortes estroboscopam.
- **Overlap:** o easing define quando há "vaga" para o próximo. Com cubicOut, 90% do caminho está em 54% do tempo: o próximo pode entrar ali. `staggered` é o overlap de letras.
- **Squash e stretch:** deforme pela velocidade (reel: 1,36 no eixo do movimento no pico) e volte a 1 junto com a freada. O overshoot da mola pode virar um amasso curto na chegada. Preservar área é assunto do outro pesquisador; no reel a altura quase não mudou (72 contra 74 px).
- **Som:** o whoosh acompanha a velocidade, então o pico do som cai no pico da curva (25 a 30% do tempo nas transições), não no meio. O clique ou "pop" cai quando o movimento chega visualmente, perto de 90% em ease-out ou no `peakTime` da mola com overshoot, não no assentamento. [O]

## 9. Fontes

| # | Autor e link | O que tirei |
|---|---|---|
| 1 | Google, tokens do material-web: https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-sys-motion.scss | curvas e durações do M3 |
| 2 | AndroidX, tokens Compose: https://github.com/androidx/androidx/tree/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens (ExpressiveMotionTokens, StandardMotionTokens) | molas do M3, spatial contra effects |
| 3 | Google, Material 2 Speed: https://m2.material.io/design/motion/speed.html | duração por área, saída mais curta |
| 4 | IBM Carbon: https://carbondesignsystem.com/elements/motion/overview/ | curvas, durações, quando usar cada easing |
| 5 | Microsoft, tokens Fluent: https://github.com/microsoft/fluentui/tree/master/packages/tokens/src/global (curves.ts, durations.ts) | curvas e durações |
| 6 | Fluent 2 Motion: https://fluent2.microsoft.design/motion | tamanho e distância, linear só em rotação |
| 7 | Remotion, spring-utils.ts: https://raw.githubusercontent.com/remotion-dev/remotion/main/packages/core/src/spring/spring-utils.ts e https://www.remotion.dev/docs/spring | padrões m1 k100 c10, integração por quadro |
| 8 | Motion (Framer), spring.ts e docs: https://github.com/motiondivision/motion , https://motion.dev/docs/react-transitions | bounce para ζ, bounce negativo, visualDuration |
| 9 | Apple, WWDC23 "Animate with springs": https://developer.apple.com/videos/play/wwdc2023/10158/ | duration + bounce, continuidade, presets, assentamento |
| 10 | Apple, WWDC18 "Designing Fluid Interfaces": https://developer.apple.com/videos/play/wwdc2018/803/ | damping + response, overshoot só com impulso, projeção de momento |
| 11 | Apple, documentação Spring: https://developer.apple.com/documentation/swiftui/spring | exemplos numéricos de conversão |
| 12 | Josh Comeau: https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/ | intuição de massa, tensão, atrito |
| 13 | Page Laubheimer (NN/g): https://www.nngroup.com/articles/animation-duration/ | 100 a 500 ms em UI, entrada contra saída |
| 14 | Emil Kowalski: https://emilkowal.ski/ui/great-animations | ease-out por padrão, abaixo de 300 ms em UI, interrupção |
| 16 | Wikipedia, 12 princípios (resume Thomas e Johnston): https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation | slow in/out, antecipação, follow through |
| 17 | MDN easing-function: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/easing-function | valores dos keywords CSS |
| 18 | GSAP Eases: https://gsap.com/docs/v3/Eases/ | famílias power, back, elastic, CustomEase |
| 19 | easings.net (código): https://raw.githubusercontent.com/ai/easings.net/master/src/easings/easingsFunctions.ts | fórmulas de Penner, constantes do back |
| 20 | School of Motion, graph editor: https://www.schoolofmotion.com/blog/graph-editor-after-effects | gráfico de valor contra velocidade |
| 21 | Ryan Juckett, Damped Springs: https://www.ryanjuckett.com/damped-springs/ | solução fechada nos três regimes |
| 22 | Daniel Holden, Spring-It-On: https://theorangeduck.com/page/spring-roll-call | mola exata, meia-vida, continuidade de velocidade |
| 23 | MotionXP, "After Effects Easing...like a pro" (transcrição): https://youtu.be/HpVtzOtaHlg | timing contra spacing, gravidade, anticipation e overshoot no gráfico de valor |
| 24 | van Wijk e Nuij, "Smooth and efficient zooming and panning": https://vanwijk.win.tue.nl/zoompan.pdf | zoom ótimo, ρ e V |
| 25 | d3-interpolate zoom: https://d3js.org/d3-interpolate/zoom e src/zoom.js no GitHub | implementação portada em `zoomPan` |
| 26 | NaughtyyJuan, "The Ultimate Apple Style Animation Guide" (transcrição): https://youtu.be/5j4HmfgPCDI | receita popular "estilo Apple": texto subindo com máscara, palavra por palavra, movimento sutil e rápido |
| 27 | Biblioteca de easing de outra skill interna (não vem nesta pasta) | já tinha spring, track e squash; `easing.js` é mais completo e tem interface diferente |

Tentado e não obtido: a fórmula oficial de duração dinâmica do Carbon (o pacote `@ibm/motion` 0.4.0 não existe no unpkg e o repositório não mostrou o código na listagem). Não li os livros (Thomas e Johnston, "Animator's Survival Kit"); o que vem deles é por resumo. Não medi a curva do escalonamento de letras nem as entradas de 0 a 9 s além do encolhimento de 9,15 s.

Limite da medição: 30 fps e compressão do vídeo; com 10 a 12 quadros (C e D) várias beziers quase equivalentes dariam erro parecido, então vale o caráter (pico cedo, cauda longa) mais que a segunda casa decimal.
