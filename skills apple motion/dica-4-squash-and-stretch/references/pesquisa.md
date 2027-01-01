# 4. Squash e stretch: amassar e esticar para dar peso

Marcas: **[F#]** está na fonte (seção 9), **[M]** eu medi no reel, **[C]** conta ou código meu, **[O]** opinião ou ponto de partida meu.
Unidades: px do vídeo de 720x1280. Para 1080 de largura, multiplique distâncias, velocidades e gravidade por 1,5.
sx = escala horizontal, sy = escala vertical, D = diâmetro.

## 1. A essência em 5 linhas

1. A forma muda para contar **material, velocidade e peso**; o volume (ou a área) se mantém [F1, F2].
2. O peso vem primeiro do **tempo e do espaçamento** (gravidade, aceleração, demora para parar) e só depois da deformação [F1].
3. Amador deforma o tempo todo, pelo centro, na mesma medida em tudo e com curva linear.
4. Premium deforma **pouco tempo e com causa**: estica quando está rápido, amassa no contato, assenta numa mola, com a base presa no piso [F1, F5, M].
5. Quanto mais rígido o material, menos deforma; vidro e metal quase nada [F1, F5].

## 2. Fundamentos

| Fato | Por que importa | Fonte |
|---|---|---|
| "Por mais amassado ou esticado, o volume continua constante." Sem os lados compensarem, o objeto parece encolher ou inflar | regra de ouro; sx sai de sy, nunca é animado solto | F1, F2, F3, F4 |
| Deformar muito diz "mole"; deformar pouco diz "duro". Partes de materiais diferentes respondem diferente | é assim que se escolhe a amplitude | F1, F4, F5 |
| Esticar resolve o estroboscópio: se as posições de quadros vizinhos não se sobrepõem, o olho vê cópias separadas; esticar até sobrepor devolve a continuidade. Motion blur é a solução mais realista, o stretch é a alternativa | alonga proporcional à velocidade, e não somado ao máximo com o blur | F1 |
| O alongamento segue a direção do movimento; em computador isso pede girar o eixo da escala | bola em diagonal estica na diagonal | F1 |
| "Mais que qualquer outro princípio, o tempo define o peso." Objeto pesado acelera e freia devagar; o efeito depende do espaçamento e não do desenho | esfera bonita com tempo errado não pesa | F1 |
| A queda não deve esticar desde o começo: forma quase normal no início, máximo logo antes de bater | stretch = f(velocidade), nunca uma escala fixa na queda | F5 |
| Antecipação prepara o olho; quanto maior o preparo, mais rápida pode ser a ação; antecipação exagerada vende peso | agachar antes de saltar ou de atirar um objeto | F1 |
| Uma ideia de cada vez na tela: o olho vai para o que se move na cena parada | um impacto por vez; o resto quieto | F1 |
| Para Thomas e Johnston é o princípio "de longe o mais importante"; o teste clássico é a bola e o saco de farinha meio cheio | origem (citados via F2; não li o livro) | F2 |

**Física da bola** [C]: queda `y = y0 + g·t²/2`; velocidade no impacto `v = raiz(2·g·h)`; primeira queda `raiz(2h/g)`; voo entre quiques `2v/g`.
Restituição `e` = velocidade depois / antes; a **altura** do quique volta `e²`, e a **duração** do voo cai por `e` [F6, F7].
`e` medidos: golfe 0,86; sinuca 0,80; borracha 0,83; tênis 0,71; plástico oco 0,69; bola de gude 0,66; madeira 0,60; aço 0,60 [F6]. Pingue-pongue 0,89 a 0,92 [F7]. FIBA 0,76 a 0,78 [F8].
A bola deforma mais quanto mais rápido bate [F8].

**Mola** [C]: `ω` = rigidez (rad/s), `ζ` = amortecimento. Overshoot = `exp(-π·ζ/raiz(1-ζ²))`: ζ 0,18 passa 56%; 0,31 passa 36%; 0,38 passa 27%; 0,6 passa 9,5%; 0,8 passa 1,5%. Assenta em 2% em cerca de `4/(ζ·ω)` segundos.
Framer Motion e Remotion (massa 1): `stiffness = ω²`, `damping = 2·ζ·ω`. No modelo da Apple, `ζ = 1 - bounce` para bounce maior ou igual a 0 [C a partir de F9; a fórmula saiu truncada na extração da página].

## 3. Receitas com números

Quadros arredondados. "Amassar" é o sy mínimo; sx vem da conservação.

### 3.1 Por material (bola ou corpo)

| Material | sy mínimo | stretch máximo | e | mola ω / ζ | stiffness / damping | assenta (ms; q30; q60) |
|---|---|---|---|---|---|---|
| Gelatina | 0,70 | 1,36 | 0,40 | 16 / 0,18 | 256 / 5,8 | 1400; 42; 83 |
| Borracha (bola do reel) | 0,65 | 1,42 | 0,80 | 14 / 0,38 | 196 / 10,6 | 750; 23; 45 |
| Bola dura (couro, plástico) | 0,90 | 1,12 | 0,75 | 30 / 0,60 | 900 / 36 | 220; 7; 13 |
| Metal | 0,98 | 1,00 | 0,35 | 45 / 0,80 | 2025 / 72 | 110; 3; 7 |
| Vidro | 1,00 | 1,00 | 0,55 | 40 / 1,00 | 1600 / 80 | 100; 3; 6 |
| Cartão de interface | 0,95 | 1,06 | 0 | 22 / 0,65 | 484 / 28,6 | 280; 8; 17 |
| Texto de título | 0,55 (entrada) | sx 1,45 | 0 | 10,3 / 0,38 | 106 / 7,8 | 670; 20; 40 [M] |

Os valores são `MATERIAIS` em `squash.js`. Texto e borracha vêm do reel [M]; os demais são pontos de partida [O] coerentes com "rígido deforma menos" [F1, F5]. Vidro e metal mostram peso com som, brilho que corre, sombra e a superfície que reage, sem deformar [O].

### 3.2 Por gesto e elemento

| Gesto | Duração ms (q30; q60) | Curva ou mola | Amplitude |
|---|---|---|---|
| Queda livre | `raiz(2h/g)`; h 270 px = 230 (7; 14) | quadrática exata: `cubic-bezier(.333,0,.667,.333)` | g 10000 px/s² [M] |
| Subida do quique | `v/g` | `cubic-bezier(.333,.667,.667,1)` | altura x e² |
| Contato de bola pesada | 200 a 233 (6 a 7; 12 a 14) | mola ω 14 ζ 0,38 | sy 0,54 a 0,69 [M] |
| Contato seco (bola dura) | 33 a 66 (1 a 2; 2 a 4) | direto | sy 0,9 [O] |
| Antecipação antes de cair ou saltar | 270 (8; 16) | seno² (`antecipacao`) | sy 0,87; sobe 0,17 D [M] |
| Disparo depois da antecipação | 330 (10; 20) | potência 2,7 (ease-in forte) | stretch até h/w 2,1 [M] |
| Título que "amassa" ao entrar | 670 (20; 40) | ω 10,3 ζ 0,38 | sx 1,45, depois 0,86, depois 1,00 [M] |
| Palavra que leva o amasso, base fixa | 640 (19; 38) | 3 poses | sy 0,4, 1,27, 1,0; sx 1,09, 0,88, 1,0 [M] |
| Cartão que leva pancada | 0 para descer, 500 para assentar (15; 30) | ω 14 ζ 0,31 | desce 34 px, volta -12; inclina 2° [M, C] |
| Aperto de botão | 100 + 100 (3+3; 6+6) | ease-out quad | escala 0,91 sem overshoot [M] |
| Aperto discreto de produto real | 125 a 160 (4 a 5; 8 a 10) | ease-out | escala 0,97 [F10] |
| Ícone ou SVG no hover | ida 150 (5; 9), volta por mola | stiffness 300, damping 12 | estica a haste, não o ícone inteiro [F11] |
| Morph de ícone em cartão | 233 (7; 14) + cauda 400 (12; 24) | ease-in-out quint | 184x188 para 512x268; pico ~100 px/q [M] |
| Anel de impacto | 500 a 700 (15 a 21; 30 a 42) | ease-out potência 2,4 | largura de 1,9 D a 5 D; altura 14 a 16% da largura [M] |
| Poeira | 450 (14; 27) | arrasto exponencial | 8 a 12 grãos de 2 a 6 px [O] |
| Câmera | 0 por padrão; impacto herói até 400 (12; 24) | cosseno amortecido | até 6 px; o reel não treme [O, M] |
| Cena de transição | bola vira cor chapada e cresce até cobrir a tela | ease-in | 260 ms no reel (3,27 a 3,53 s) [M] |

### 3.3 Conservação: qual expoente k (`sx = sy^-k`)

| Caso | k | Observação |
|---|---|---|
| Forma chapada (cartão, texto, disco) | 1,0 | conserva área; é a regra segura [F1] |
| Bola 3D amassada no piso | 0,6 a 0,8 | o reel mede sx·sy de 0,79 a 0,93 no impacto [M]; k 0,5 é o volume teórico de sólido de revolução [C] |
| Bola 3D esticada no ar | 1,0 | reel: sx 0,69, sy 1,39 (produto 0,96) [M] |

### 3.4 Teto em interface premium [O, apoiado em F10, F11]

- Texto de leitura, tabela, formulário: **sem** squash.
- Botão, chip, toggle: escala uniforme 0,97 (0,91 em vídeo, onde o gesto precisa ser visto [M]).
- Cartão: no máximo 5% de eixo desigual, só ao pousar. Deforme o fundo e deixe o conteúdo só transladar.
- Logo do cliente: nunca deformar.
- Deformação grande (30 a 50%) fica para o "personagem" da peça: a bola, a palavra-tema, um ícone herói. Um por cena.
- Evitar cara infantil: ζ de 0,6 para cima, um único overshoot, nada de olhos ou boca, mesma cor e material antes e depois.

## 4. Código

Arquivo: `../scripts/squash.js` (ES module, sem dependências, tudo função de t). Teste: `node squash.test.mjs` dentro de `scripts/`, imprime `ok` (determinismo, bola não atravessa o piso, sem NaN, área constante, restituição, limites das molas, morph, metaball, superelipse, desenho com contexto falso).

| Função | Faz |
|---|---|
| `volume(sy,k)` | devolve sx e sy conservando área (k=1) ou volume |
| `mola(t,{de,para,v0,omega,zeta})` | mola fechada, três regimes |
| `criarBola(opções)` | `{estado(t), impactos, fim}`: queda, quiques, contato, stretch, âncora na base |
| `antecipacao`, `esticarPorVelocidade` | agachar antes; stretch para qualquer trajetória |
| `textoElastico`, `textoElasticoLetra` | amasso de título, com cascata de 1 quadro por letra |
| `aperto`, `pancada` | clique de botão; cartão que leva o impacto |
| `anel`, `poeira`, `tremor`, `sombra` | efeitos de impacto |
| `superelipse`, `morph`, `metaball` | squircle, transformação de cartão, gosma |
| `transformar`, `desenharEsfera`, `desenharBola` | escala num eixo sem girar a luz; esfera azul em Canvas 2D |

### 4.1 Uso

```js
import { criarBola, desenharBola, textoElastico, aperto, pancada } from './squash.js';

const bola = criarBola({ x0: 360, y0: 420, chao: 754, R: 64, material: 'borracha' });
const hit = bola.impactos[0].t;               // o mesmo instante vai para o som

export function quadro(ctx, t) {              // t em segundos = quadro / fps
  ctx.fillStyle = '#f0f4f8'; ctx.fillRect(0, 0, 720, 1280);

  const c = pancada(t, { inicio: hit });      // o piso (cartão) sente o golpe
  ctx.save(); ctx.translate(360, 790 + c.dy); ctx.rotate(c.rot);
  ctx.fillStyle = '#fff'; ctx.fillRect(-260, -36, 520, 200); ctx.restore();

  const s = textoElastico(t, { inicio: 1.0 });
  ctx.save(); ctx.translate(360, 300); ctx.scale(s.sx, s.sy);   // origem na linha de base
  ctx.globalAlpha = s.alfa; ctx.fillStyle = '#0b1530';
  ctx.font = '800 96px Inter'; ctx.textAlign = 'center'; ctx.fillText('squash', 0, 0); ctx.restore();

  desenharBola(ctx, bola, t);                 // sombra, anéis, poeira, esfera
}
```

### 4.2 Ponto de ancoragem

| Situação | Âncora | Canvas | DOM/CSS |
|---|---|---|---|
| Bola no piso | ponto de contato | centro em `chao - R*sy` | `transform-origin: 50% 100%` [F12] |
| Palavra que amassa | linha de base | `translate(x, base); scale` | `transform-origin: bottom` |
| Objeto no ar | centro, no eixo da velocidade | `transformar(..., angulo)` | rotate, scale, rotate inverso |
| Botão | centro | escala uniforme | padrão |
| Pendurado ou puxado | o ponto que segura | translate até ele | `transform-origin: top` |

### 4.3 Esfera azul com volume (Canvas 2D)

Camadas, de trás para frente. Cores amostradas na bola do reel aos 30,9 s [M]; o desenho é meu.

1. **Sombra de contato** no piso: elipse radial; fica menor e mais fraca quando a bola sobe (`sombra(altura,R)`: alfa 0,30 a 0,07).
2. **Halo azul** logo abaixo da bola: radial centrado em `(0, 0,55R)`, raio 1,45R, alfa 0,26 para 0.
3. **Corpo**: `createRadialGradient` com foco em `(-0,35R, -0,45R)` e círculo externo de 1,22R [F13]. Paradas: 0 `#76affe`, 0,28 `#2d7ef9`, 0,52 `#105fec`, 0,76 `#083dc1`, 1 `#0130a5`.
4. **Luz de rebate**: arco fino de raio 0,91R, largura 0,045R, de 0,14π a 0,86π, pontas esmaecidas (`#4c80d3`).
5. **Brilho especular**: elipse de raio 0,46R achatada a 0,6, inclinada -0,38 rad, em `(-0,20R, -0,55R)`, do `#d7ecff` 92% ao 25%.

Ao esticar na diagonal, a forma gira com a velocidade, mas a luz continua vindo do alto à esquerda (`transformar` gira, escala e desgira).

### 4.4 Gelatina, gooey e squircle

- **Squircle**: `superelipse(cx,cy,a,b,n)` com n 4 a 5 [F14]. O canto contínuo da Apple não é exatamente uma superelipse, segundo o time do Figma [F15].
- **Metaball vetorial**: `metaball(...)` segue o algoritmo de Hiroyuki Sato usado no Paper.js, com v 0,5 e fator de alça 2,4 [F16]. Determinístico e nítido.
- **Gooey em SVG/DOM**: `feGaussianBlur stdDeviation="10"` + `feColorMatrix` com última linha `0 0 0 18 -7`, depois `feComposite atop` para manter o conteúdo nítido [F17]. Filtro em elemento DOM falha em alguns navegadores, em especial Safari [F17].
- **Gelatina num cartão**: `sy = mola(t,{de:0.88,para:1,omega:16,zeta:0.18})`, `sx = 1/sy`, âncora na base. Só em peça lúdica [O].

### 4.5 GSAP e bibliotecas

- GSAP `CustomBounce` cria duas curvas casadas: a da posição e a do squash (`squash` controla quanto tempo "gruda" no chão; `strength` padrão 0,7); o exemplo usa `scaleX 1.4, scaleY 0.6` com origem na base [F12].
- Remotion `spring()`: padrão massa 1, rigidez 100, amortecimento 10 (ζ 0,5) [F18, C]. Motion: `bounce` padrão 0,25, `duration` 0,3 s para tween [F19].

## 5. O que o reel faz (30 fps, medido por cor, quadro a quadro)

Os dados brutos e os scripts de medição não vêm nesta pasta. O reel serve só para medir.

### 5.1 Abertura (0 a 1,5 s): a bola nas letras de "motion"

- Aos 0,27 s o avião de papel vira um ponto azul; a bola chapada tem cerca de 83 px.
- Contatos em 0,52, 0,80 e 1,07 s: um a cada 8 quadros (0,27 s).
- Velocidade horizontal constante: 18 px por quadro (540 px/s).
- Arco de 0,53 a 0,80 é parábola quase perfeita: g = 9981 px/s² (erro 0,8 px).
- Forma: 0,40 s w79 h88; contato 0,533 s w96 h74; 0,80 s w100 h62 (sx 1,2, sy 0,75); 1,067 s w100 h66.
- Cada contato **empurra a letra para baixo**: o alvo do golpe reage.

### 5.2 Cena do tema (27,4 a 32,9 s)

- **"squash"** entra aos 28,23 s com w554 h37 (sx 1,45, sy cerca de 0,37). Largura: 554, 552, 525, 488, 448, 408, 376, 354, 338, 330, 331, 338, 346, 358, 366, 374, 380, 384, 386. Mínimo sx 0,86 aos 28,53; assenta aos 28,9. Mola ajustada: ω 10,3, ζ 0,38.
- **"& stretch"** entra aos 28,6 alto e estreito, a deformação **oposta** à da primeira palavra.
- **"amassa"** (29,93 a 30,57): base imóvel (y 936); altura 16, 51, 40; largura 294, 239, 271.
- **"estica"**: 30,67 s w126 h68, abre até w241 h42 (31,0), fica w205 h62 (31,2).
- **Bola grande, D 208**: queda de 29,90 a 30,10 com g = 10082 px/s² (erro 1,2); h/w 1,15, 1,22, 1,32, 1,41, 1,55, 1,71, 1,92.
  - 30,133 s: de h/w 1,92 para 0,37 **em um quadro** (w302 h113, sx 1,45, sy 0,54).
  - Altura/D depois: 0,54, 0,71, 0,87, 0,99, 1,06, 1,10, 1,10. Base presa por 7 quadros.
  - Decolagem 30,367 s: w144 h289 (sx 0,69, sy 1,39); h/w volta a 1,02 no topo (30,77 s).
  - Subida por quadro: 27,5, 26, 26, 25,5, 23,5, 22, 19,5, 17, 12,5, 10, 5, 2,5 px. Redonda no topo, depois flutua até 31,2 s.
- **Terceira queda, D 164**, no cartão "dá o peso": g = 14657 px/s² (mais rápida); impacto 31,867 s w218 h106; sobe logo depois.
  - O **cartão** leva o golpe: texto desce 34 px num quadro e segue 27, 17, 7, -2, -8, -12, -12, -10, -7, -3, +1, +3, +5 (ω 13,9, ζ 0,31). Inclina um pouco.
- Aos 32,6 s a bola fica azul chapada e cresce até virar a transição.

### 5.3 "Olha sem" e "agora com" (37 a 44 s)

- D 128. Antecipação 37,37 a 37,53: sy 0,87, sx 1,09, sobe 22 px (0,17 D); 5 quadros indo, 4 voltando.
- Queda **não é parábola**: centros 405, 406, 415, 430, 441, 455, 476, 506, 544, 595, 668 (potência 2,67). É um ease-in exagerado, mais suspense no começo.
- h/w na queda: 1,00, 1,07, 1,11, 1,23, 1,39, 1,67, 2,02, 2,15.
- Impacto 37,80 s: w173 h88 (sx 1,35, sy 0,69). Altura/D: 0,69, 0,83, 0,95, 1,05, 1,09, 1,125, 1,12, 1,125, 1,05, 1,02, 1,00. Largura/D: 1,35, 1,22, 1,06, 0,94, 0,88, 0,875, 0,88, 0,91, 0,95, 0,98, 1,01. Ajuste: ω 13,8, ζ 0,38.
- A repetição com som (41,13 a 41,97) é a mesma animação 3,77 s depois: sy 0,87 na antecipação, w173 h90 no impacto, ω 14,2, ζ 0,39. A bola grande deu ω 15,0, ζ 0,50.
- **Anéis**: duas elipses chatas concêntricas; largura 242, 306, 363, 411, 455, 494, 527, 555, 580, 600, 617, 630, 642, 648 px; altura 70 a 89; somem em 0,5 a 0,7 s. Cor de `#8396c8` a `#c5d1e8`.
- **Sombra**: elipse cinza pequena no piso com a bola alta, escurece quando ela chega; mais um halo azul claro sob a bola.
- **Câmera**: não treme (textos parados continuam parados).
- **Clique no cartão** (39,2 a 39,4): largura 196, 184, 180, 178, 184, 192, 195 (0,91). A mão encolhe junto (103 para 94). O cursor entra com ease-out (38,8 a 39,1); depois vêm o check e um anel fino.

### 5.4 Morph (3,3 a 4,9 s)

- Ponto azul cresce e cobre a tela (3,27 a 3,53).
- Ícone de terminal 184x187 vira cartão 512x268. Largura de 4,10 a 4,40: 186, 189, 205, 244, 331, 433, 474, 489, 496, 500; chega a 512 aos 4,8.
- Movimento principal em 7 a 8 quadros, pico ~100 px/quadro; cauda lenta de 0,4 s. O conteúdo velho some antes e o novo é digitado depois.

### 5.5 Regras tiradas do reel [C, O]

1. Stretch cresce com a velocidade; no contato a troca para squash é seca (1 quadro).
2. A recuperação do squash é sempre a mesma mola (ω ~14, ζ ~0,38).
3. Quem apanha também se mexe (letra, cartão).
4. Peso = antecipação + ease-in + squash + anel + sombra + som, sem tremer a câmera.
5. A gravidade é fixa em px (~10000), não proporcional ao tamanho; a bola grande parece mais leve e flutua no topo.

## 6. Erros de amador ou de IA, e o conserto

| Erro | Conserto |
|---|---|
| Escala uniforme pulsando e chamada de squash | sx e sy em sentidos opostos |
| Só um eixo muda (parece encolher) | `volume(sy,k)` [F1] |
| Escala pelo centro, bola "flutua" ou fura o piso | âncora na base: `y = chao - R*sy` |
| Stretch fixo durante toda a queda | proporcional à velocidade, ~0 no topo [F5] |
| Stretch na vertical com movimento em diagonal | girar o eixo pela velocidade [F1] |
| A luz da esfera gira junto com o stretch | rotate, scale, rotate inverso |
| Queda e subida com ease-in-out ou linear | ease-in na queda, ease-out na subida |
| Quiques com a mesma altura ou o mesmo intervalo | altura x e², duração x e |
| Quica para sempre | parar quando o quique for menor que 4% de D |
| `ease: bounce` pronto, sem contato nem deformação | contato explícito e duas curvas casadas [F12] |
| Vidro, metal ou logo gelatinosos | material rígido: amplitude 0 a 2% [F1] |
| Tudo quica na interface | um herói por cena; resto ζ maior que 0,6 [O] |
| Texto ilegível oscilando | assentar em até 0,7 s; oscilar só em título curto |
| Impacto sem consequência | anel, sombra, alvo que cede, som no mesmo quadro |
| Tremor de câmera em todo impacto | zero por padrão |
| Stretch máximo somado a motion blur máximo | reduzir um dos dois [F1, O] |
| Animação com `setTimeout`, `Date.now` ou `Math.random` | tudo função de t; `hash(n)` para variar |
| Esfera com gradiente central e ponto branco duro | foco deslocado, borda escura, rebate, brilho inclinado |

## 7. Checklist de revisão

Cada item se confere num quadro ou num número.

1. No quadro de máximo squash, sx·sy entre 0,8 (bola 3D) e 1,05.
2. No contato, a base do objeto está no piso com erro de até 2 px em todos os quadros.
3. Nenhum quadro em que a forma atravesse o piso ou a borda que a segura.
4. Nos quadros do topo do arco, h/w entre 0,97 e 1,05.
5. O maior h/w da queda está no último quadro antes do contato.
6. h/w máximo até ~2,1 em objeto herói; até 1,06 em interface.
7. Em diagonal, o eixo longo está a menos de 10° do vetor entre os centros vizinhos.
8. Do impacto ao repouso (erro menor que 2%) há no máximo 2 oscilações visíveis em borracha, 1 em interface.
9. Altura do segundo quique / primeira queda = e² (0,64 para borracha 0,8).
10. Há pelo menos 1 quadro (30 fps) claramente amassado.
11. Antecipação antes de todo disparo sem causa externa: 6 a 10 quadros a 30 fps.
12. Brilho especular no mesmo canto em todos os quadros.
13. Som do impacto no mesmo quadro do squash, nunca antes.
14. No quadro parado final, sx = sy = 1 (erro menor que 0,5%).
15. Renderizar o mesmo quadro duas vezes dá a mesma imagem.

## 8. Como conversa com os outros temas

- **Easing** (skill "Dica 1: easing"): o squash é a consequência visível da curva. Ease-in na queda, mola no assentamento. Se a velocidade é zero, o stretch é zero.
- **Motion blur** (skill "Dica 2: motion blur"): os dois comunicam velocidade [F1]. Stretch acima de 1,2: reduzir o ângulo do obturador. No quadro do squash, nítido.
- **Overlap** (skill "Dica 3: overlap"): partes moles atrasam e deformam mais que as pesadas e rígidas [F1]. Forma primeiro, conteúdo 1 a 2 quadros depois; letras em cascata de 1 quadro.
- **Som** (skill "Dica 5: efeitos sonoros"): `bola.impactos` dá o instante, a velocidade e o amasso: ganho pela velocidade, grave pelo tamanho, subida curta de afinação no stretch [O].
- **Entre si**: a sequência completa é antecipação (easing), queda (ease-in + stretch ou blur), contato (squash + som + anel), reação do alvo (overlap), assentamento (mola).

## 9. Fontes

| # | Link | Autor | O que tirei |
|---|---|---|---|
| F1 | https://courses.cs.washington.edu/courses/cse458/26au/resources/lasseter.pdf (DOI 10.1145/37402.37407) | John Lasseter, SIGGRAPH 1987 | volume, rigidez, estroboscópio, direção, peso por tempo, antecipação, encenação, atraso de partes |
| F2 | https://en.wikipedia.org/wiki/Squash_and_stretch | Wikipedia | citação de Thomas e Johnston, saco de farinha, volume |
| F3 | https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation | Wikipedia | função: peso e flexibilidade |
| F4 | https://www.animationmentor.com/blog/squash-and-stretch-the-12-basic-principles-of-animation/ | Animation Mentor | poses contrastantes; pouco S&S em bola dura |
| F5 | https://www.youtube.com/watch?v=uDqjIdI4bF4 (transcrição) | Alan Becker | amplitude diz o material; não esticar no começo da queda |
| F6 | https://hypertextbook.com/facts/2006/restitution.shtml | The Physics Factbook | restituição medida por material |
| F7 | https://en.wikipedia.org/wiki/Coefficient_of_restitution | Wikipedia | definição; pingue-pongue (ITTF) |
| F8 | https://en.wikipedia.org/wiki/Bouncing_ball | Wikipedia | física do quique, deformação com a velocidade, FIBA |
| F9 | https://developer.apple.com/videos/play/wwdc2023/10158/ | Apple, "Animate with springs" | duration e bounce, conversão para rigidez |
| F10 | https://emilkowal.ski/ui/7-practical-animation-tips | Emil Kowalski | botão 0,97, 125 a 160 ms |
| F11 | https://www.joshwcomeau.com/animation/squash-and-stretch/ | Josh W. Comeau | squash em SVG, mola 300/12, volta após 150 ms |
| F12 | https://gsap.com/docs/v3/Eases/CustomBounce | GSAP | curvas casadas de quique e squash, origem na base |
| F13 | https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/createRadialGradient | MDN | gradiente de dois círculos, coordenadas |
| F14 | https://en.wikipedia.org/wiki/Superellipse | Wikipedia | fórmula e expoente |
| F15 | https://www.figma.com/blog/desperately-seeking-squircles/ | Daniel Furse, Figma | canto contínuo e limite da superelipse |
| F16 | https://varun.ca/writing/metaballs/ | Varun (varun.ca) | metaball vetorial (Sato, Paper.js) |
| F17 | https://css-tricks.com/gooey-effect/ | Lucas Bebber | filtro gooey e limitações |
| F18 | https://www.remotion.dev/docs/spring | Remotion | padrões do spring |
| F19 | https://motion.dev/docs/react-transitions | Motion | bounce e duration |
| F20 | https://m3.material.io (valores via materialpalette.com/motion) | compilação de terceiros do Material 3 | molas expressivas: rápida ζ 0,6 rigidez 800, padrão 0,8/380, lenta 0,8/200; efeitos ζ 1 |
| F21 | https://github.com/GetStream/swiftui-spring-animations | GetStream | bounce ~15% enxuto, ~40% lúdico |

**Tentei e não serviu**: cópia do artigo de Lasseter em site da Ohio State (erro), Scribd (bloqueio de cliente, só trecho), School of Motion e Angry Animator (página não encontrada ou erro), transcrição de um vídeo sobre espaçamento da bola (404). **Não li** os livros de Thomas e Johnston (The Illusion of Life) nem de Richard Williams (The Animator's Survival Kit); nada aqui é atribuído a Williams, e Thomas e Johnston aparecem só como citados em F1, F2 e F5.
