---
name: apple-celular-3d
description: Desenha um celular genérico em perspectiva, com espessura, moldura e tela viva, em Canvas 2D puro, sem modelo 3D nem plugin. Traz a sequência de anúncio pronta - sobe girando, a câmera chega na tela, inclina pro outro lado. Use quando pedirem mockup de iPhone, celular em 3D, app na tela do celular ou celular girando num reel, ou quando o celular parece figurinha chapada.
---

# Celular em 3D no Canvas

Código: `references/celular.js` (`window.Celular` ou `require`). Exemplo com app e poses: `references/demo.js`. Celular de frente, sem giro: `apple-componentes` já tem `celular`.

## Receita
1. **Desenha a tela num canvas à parte**, em 2x (`largura = 2*L*0.936`, `altura = 2*L*(Celular.PROP-0.064)`). A interface anima lá dentro, com o mesmo `t`.
2. **Entra de baixo em 0,9 s**, virado de lado (`ry` -52 graus) até -20, freando no fim.
3. **Segura 0,8 s** quase parado, girando uns 3 graus. Os cartões do app entram aqui.
4. **Chega perto em 0,8 s:** `z` de 0 a -900 (1,5x maior) e o giro troca de lado, de -17 pra +16.
5. **Segura** com deriva lenta enquanto a pessoa lê.
6. Desfoque de movimento nos trechos rápidos, zero parado.

## Valores
| O que | Valor | Origem |
|---|---|---|
| cinco propriedades com quadro-chave | posição, distância, giro em X, Y e Z | dito |
| intervalo entre poses | 1 s, depois "quase outro segundo" e 0,5 s | dito |
| subida até parar | 0,5 s, com a curva íngreme | medido na prévia do programa, que pode não rodar em tempo real |
| aproximação | menos de 0,2 s entre longe e perto | medido na mesma prévia |
| balão na tela | aparece quando a câmera chega nele | dito e visto |
| giro parado | até 20 graus em Y, 8 em X, 3 em Z | escolha, pra tela continuar legível |
| espessura | 10% da largura; canto 16,5% | escolha |

A referência gira o celular inteiro e troca de ângulo a cada segundo. Pro estilo limpo, usa no máximo três poses.

## Código
```js
const C = Celular, L = 560;
const POSES = [
  { t: 0.0, p: { x: 540, y: 2700, z: 500,  rx: 14, ry: -52, rz: 6 } },
  { t: 0.9, p: { x: 540, y: 1000, z: 0,    rx: 5,  ry: -20, rz: 2 }, e: C.CHEGA },
  { t: 1.7, p: { x: 540, y: 1000, z: 0,    rx: 5,  ry: -17, rz: 2 }, e: x => x },
  { t: 2.5, p: { x: 560, y: 1130, z: -900, rx: 8,  ry: 16,  rz: -3 }, e: C.CAMERA },
];
function cena(ctx, t) {
  ctx.fillStyle = '#F6F0E9'; ctx.fillRect(0, 0, 1080, 1920);
  C.celular(ctx, telaDoApp(t), L, C.tomada(POSES, t, 0)); // 0 = sem deriva extra
}
```
![Sobe, segura e chega](assets/teste-sobe-e-chega.png)

Referência: `assets/ref-sobe-girando.jpg`.

## Erros comuns
- **Tela vazia na subida:** já deixa o título do app lá; os cartões entram quando o celular para.
- **Texto miúdo:** no celular longe, corpo de 54 px no canvas 2x vira uns 27 na tela. Texto que importa aparece só depois de aproximar.
- **Cópias em vez de borrão:** na subida, 8 subquadros mostram degraus. Usa 24 nos primeiros 0,3 s e 8 no resto.
- **Giro acima de 60 graus:** só aparece a lateral. As costas não têm desenho.
- **Logo, câmera ou nome da Apple:** não usa. O celular é genérico.
- **Celular em toda cena:** uma vez por vídeo, no momento da prova.

## Conferir
1. Vê os quadros 0,2, 0,6, 1,9, 2,1 e 2,5: a lateral troca de lado junto com o giro.
2. Amplia um canto a 100%: a curva é lisa e a tela não tem linha de costura.
3. Texto da tela lido em 360 px de largura no quadro parado.
