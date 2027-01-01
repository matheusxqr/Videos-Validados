---
name: "Dica 2: motion blur"
description: "Põe desfoque de movimento certo em animações em código: proporcional à velocidade, na direção dela e zero quando para, com obturador de 180 graus. Use quando o usuário disser que o movimento rápido está pulando, travado, picotado, duro, com cópias fantasmas, borrado demais, texto ilegível, ou pedir motion blur, rastro, blur in e out ou transição desfocada em Canvas, Remotion, CSS ou ffmpeg."
example-prompt: "O painel entra pulando, parece travado. Põe motion blur sem borrar o texto."
---

# Dica 2: motion blur

**Regra em uma frase:** o borrão mede metade do passo entre dois quadros (180 graus), só no que corre, e some quando para.

Resultado esperado: o rápido lê como contínuo, o texto de leitura fica nítido e não se veem cópias separadas. As 5 regras juntas estão na skill suprema "Motion estilo 5 dicas (suprema)".

Pesquisa com fontes e medições: [references/pesquisa.md](references/pesquisa.md). Módulo por elemento e para ffmpeg: [scripts/motionblur.js](scripts/motionblur.js), teste em [scripts/motionblur.test.mjs](scripts/motionblur.test.mjs) (`node motionblur.test.mjs`). As funções de desenho do módulo não foram rodadas num navegador.

`borrão em px = velocidade (px/s) x (ângulo / 360) / fps`

## Números de partida

Medidos no reel (30 fps, 720x1280):

| Momento | Deslocamento | Borrão | Ângulo |
|---|---|---|---|
| Painel varrendo a tela (14,73 s) | até ~187 px/quadro | 60 a 108 px | 162 a 208 |
| Cena encolhendo (4,90 s) | borda em 3, 14, 37, 82, 154 | 3 a 31 px | 159 a 192 |
| Cena encolhendo (9,13 s) | pico ~126 px/quadro | ~39 px | ~180 |
| Troca por foco (59,1 s) | não é direcional | sigma até 20+ | ~400 ms no total |

A rampa da borda é reta: média simples (peso caixa) em sRGB. Texto de leitura fica nítido.

| Uso | Valor |
|---|---|
| Padrão | 180 graus, centrado no quadro |
| Whip curto | 270 a 360 |
| Amostras | 1 a cada 2 px de borrão, até 64 |
| Blur in (foco) | 0,4 s, sigma 12 para 0, sobe 24 px, escala 0,96 para 1 |
| Blur out | 0,25 s, sigma 0 para 12, sobe 16 px |
| Troca de cena por foco | ~0,4 s, pico de sigma ~20 no meio |

## Passo a passo numa cena

1. Ache os trechos em que algo anda mais de ~30 px por quadro, encolhe, cresce ou gira rápido.
2. Abra uma janela em `MB` para cada um: `[início, fim, subquadros]`. Fora dela o quadro é desenhado uma vez.
3. Escolha os subquadros: 4 a 6 para movimento médio, 8 a 12 para troca de cena, 20 a 24 só em explosão de tela. A regra ideal é 1 amostra a cada 2 px de borrão (um painel com 100 px de borrão pediria 50), mas no motor v1 cada amostra custa um quadro inteiro: suba só onde aparecer escadinha.
4. Texto que entra usa desfoque de foco (`T` com `ent:'foco'` ou `camada`), não rastro.
5. Contador ou texto que troca dentro de uma janela: use `window.TQ` (tempo do quadro), senão sai fantasma.
6. Não deixe a janela atravessar um corte seco: ela mistura as duas cenas.

## Receitas no motor v1 (Canvas)

O motor faz a média de N quadros inteiros dentro de `OBT`. O que está parado continua igual; o custo é o quadro inteiro vezes N. `OBT = 1/60` em `engine.js` vale 180 graus a 30 fps e 360 a 60 fps. Para 180 graus num render a 60 fps, troque para `1/120` nesse arquivo.
No estilo da v1 (suprema), mantenha `1/60` também a 60 fps: é o borrão da referência.

```js
// janelas em main.js: só onde algo corre
const MB = [[.3, 1.4, 4], [1.95, 2.24, 12], [3.95, 4.3, 10]];
```

```js
// painel que varre a tela: a curva cria a velocidade, a janela MB cria o borrão
function cenaPainel(t) {
  fundo('luz');
  entraCena(() => fundo('noite'), P(t, 1.95, 2.24, E.varre), 'dir', 0, { par: 0 });
}
```

```js
// desfoque de foco: entra em 0,4 s e sai em 0,25 s (não é motion blur)
function cenaFoco(t) {
  const e = P(t, .2, .6), s = P(t, 2, 2.25, E.inCubic);
  camada(() => G(() => neu(360, 640, 120), { y: 24 * (1 - e) - 16 * s, s: lerp(.96, 1, e) }),
    { b: 12 * (1 - e) + 12 * s, a: P(t, .2, .44) * (1 - s) });
}
```

```js
// troca de cena por foco: A desfoca e some, B chega borrada, pico no meio
function trocaFoco(t, a, b, ini) {
  const u = P(t, ini, ini + .4, E.lin), pico = 20;
  camada(a, { b: pico * clamp(u * 2), a: 1 - P(u, .35, .65, E.lin) });
  camada(b, { b: pico * clamp(2 - u * 2), a: P(u, .35, .65, E.lin) });
}
```

`camada` borra em px do espaço 720. Desfoque grande (`X.filter`) é lento: acima de 7 px o motor já desenha em resolução menor.

## Fora do motor v1

- Por elemento em outro Canvas: `drawMotionBlur(ctx, draw, t, {pose, size, makeCanvas})` de `scripts/motionblur.js`, com amostras tiradas da velocidade.
- Remotion: `<CameraMotionBlur shutterAngle={180} samples={10}>` de `@remotion/motion-blur`. A própria documentação avisa que pode estragar cores.
- ffmpeg: `ffmpegShutter(30, 8, 180)` devolve o filtro `tmix` com `select` para quadros renderizados a 240 fps. Fator 8 só cobre ~8 px sem fantasma.
- CSS: `filter: blur()` é redondo, serve para foco e não para direção.

## Erros comuns

| Sintoma | Causa | Conserto |
|---|---|---|
| Pula ou parece travado | sem borrão acima de ~30 px/quadro | janela em `MB` ou borrão por elemento |
| Objeto incha para todos os lados | `blur()` redondo fingindo movimento | média de subquadros |
| Continua borrado parado | borrão com valor fixo | derivar do movimento; parado é zero |
| Escadinha de cópias | poucos subquadros | mais subquadros ou menos velocidade |
| Texto ilegível | borrão no texto de leitura | nítido por 1 s ou mais |
| Quadro fantasma no corte | janela atravessa corte seco | terminar a janela na borda do quadro |
| Contador duplicado | valor lido do tempo do subquadro | `window.TQ` |
| Rastro errado depois de converter | borrou e mudou o fps | borrar no fps final |

## Conferência quadro a quadro

- [ ] No quadro mais rápido há borrão na direção do movimento, entre 0,4 e 0,6 do passo por quadro.
- [ ] Nenhuma cópia separada visível.
- [ ] O primeiro e o último quadro de cada movimento ficam nítidos quando a coisa para.
- [ ] Todo texto de leitura está nítido; o que está parado também.
- [ ] A cor do objeto parado é igual com o borrão ligado e desligado (`?semblur`).
- [ ] Nenhum quadro mistura duas cenas num corte seco.
- [ ] Rastros desenhados só onde são o assunto, por poucos quadros.
- [ ] Render no fps final, um por vez.
