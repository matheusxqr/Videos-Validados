---
name: apple-camera-3d
description: Câmera 2.5D em Canvas 2D puro pra reels estilo Apple. Põe cartão, janela, celular ou vídeo vertical em perspectiva por 4 cantos, move a câmera por função do tempo, desfoca por profundidade e monta galeria e carrossel de vídeos. Use quando pedir 3D, perspectiva, cartão inclinado, parallax, zoom de câmera, profundidade de campo, foco, galeria ou carrossel, ou quando a cena estiver chapada.
---

# Câmera 3D em Canvas

Uma câmera, poucos planos, movimento lento que nunca para. Código testado em `references/`:
- `camera3d.js`: projeção, cartão por 4 cantos, foco e chaves.
- `galeria.js`: cinco vídeos verticais inclinados, e o do meio vira de frente.
- `carrossel.js`: vídeos em cilindro, controlados por um ângulo só.

`galeria.js` e `carrossel.js` precisam de `../apple-luz-e-sombra/references/luzsombra.js`.

## Receita
1. Pinta o cartão numa textura com 160 px transparentes em volta (`cartao`).
2. Move a câmera, não cada cartão. `dist = f = 2400` deixa o plano `z = 0` em tamanho real.
3. Desenha do mais longe pro mais perto: sombra, depois cartão.
4. Foca num plano só. O raio do desfoque sai da profundidade.
5. O texto que se lê fica nítido e quase de frente.

```js
const nova = (w, h) => new OffscreenCanvas(w, h);
const cam = { x: 0, y: 0, z: 0, dist: 2400, f: 2400, yaw: -12 + 1.5 * t, pitch: 5, roll: 0 }; // deriva
const c = { x: 0, y: 0, z: 0, w: 700, h: 900 };                    // ry e rx giram só o cartão
const tex = cartao(nova, c.w, c.h, 56, pintaConteudo);
const z = projeta([c.x, c.y, c.z], cam)[2], esc = cam.f / z, b = raioFoco(z, zFoco) / esc;
sombraQuad(ctx, homografia(cantos(c, cam)), c.w, c.h, 56, { e: .7, esc, foco: b * esc, forca: .6 });
desenhaQuad(ctx, desfoca(tex, b, nova), cantos(c, cam, FOLGA), 1, nova);
```

## Valores
| Item | Valor | Origem |
|---|---|---|
| Inclinação de repouso | yaw 12 a 26, pitch 4 a 7, roll até 3 graus | escolhido e testado |
| Inclinação da borda na referência | uns 6 graus | medido, Motion Nations |
| Lente | 28 e 36 mm no After Effects | dito |
| Câmera entre dois enquadramentos | 1,1 s, bezier(.65,0,.15,1) | medido 1,1 s; curva ajustada por mim |
| Próximo movimento | começa com 60 a 70% do anterior feito | regra dita; número meu |
| Itens de lista | 0,07 a 0,10 s entre um e outro | dito, Bricks |
| Troca de foco | 0,6 s | estimado |
| Desfoque | abertura 60, teto de 14 px | escolhido e testado |

## Movimentos que se somam
Uma chave depois da outra dá tranco. Soma os deslocamentos:
```js
const passo = (t, ini, dur, d) => d * CAM(LIM((t - ini) / dur));
const camX = t => 12 * t + passo(t, 0, 1.1, 564) + passo(t, .7, 1.1, 564); // 12 px/s: deriva que nunca para
```

## Troca de foco
Anima um número, a distância de foco. Todas as peças respondem:
```js
const zFoco = t => MIX(zFrente, zFundo, CAM(LIM((t - 1) / .6)));
```

## Giro que emenda duas cenas
A cena velha só acelera, corta na velocidade máxima, e a nova só freia, no mesmo sentido. No máximo uma vez por vídeo. O tempo de 0,6 s por lado foi medido; ângulo e escala são meus.
```js
const giro = (t, corte, D = .6) => t < corte
  ? { cena: 0, roll: 14 * LIM(1 - (corte - t) / D) ** 3, esc: 1 + .25 * LIM(1 - (corte - t) / D) ** 3 }
  : { cena: 1, roll: -14 * (1 - LIM((t - corte) / D)) ** 3, esc: 1 - .2 * (1 - LIM((t - corte) / D)) ** 3 };
```

## Galeria e carrossel
```js
const g = criaGaleria(nova, quadros);   // quadros[i] = (x, w, h, t) => pinta o vídeo i
g.desenha(ctx, t);                      // 0 a 2,6 s anda inclinada; 2,6 a 3,7 s vira de frente; luz em 3,5 s
carrossel(ctx, nova, quadros, t);       // gira um cartão a cada 1,4 s, viagem de 0,9 s
```
Usa quadros de vídeos reais do cliente. Sem fio neon nem reflexo no chão.

## Erros comuns
- Textura sem folga: a borda serrilha e o desfoque corta.
- Cartão desfocado sem passar `nova` a `desenhaQuad`: aparece emenda da malha.
- Desfocar o texto que a voz está dizendo.
- Câmera parada depois do movimento: mantém a deriva.
- Refazer textura fixa em todo subquadro: guarda pronta e só projeta de novo. Aqui, nesta VPS carregada, um quadro levou segundos no node-canvas.

## Confere
- Quadro no começo, no pico e no fim do movimento, em tamanho real.
- Borda e texto a 200%, procurando linha ou degrau.
- Dois quadros seguidos no repouso: tem que haver diferença pequena.

Prints em `assets/`. Estudos em `../../guias/06-camera-luz-sombra/`.
