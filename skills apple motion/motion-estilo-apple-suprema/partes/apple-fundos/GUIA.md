---
name: apple-fundos
description: Fundos estilo Apple em Canvas 2D 1080x1920, função pura do tempo, sem banding em vídeo 8 bits. Traz pergaminho (claro quente), noite (escuro quente) e cobre (degradê), transição entre eles, halo atrás de cartão, brilho de borda, fio de luz, texto aceso por trás e blur progressivo. Use quando pedir fundo, degradê, luz, glow, grão, vinheta ou clima premium, ou quando o fundo tiver degrau, estiver chapado, cinza ou chamativo.
---

# Fundos e luz estilo Apple

O fundo é luz de estúdio, não enfeite: quase liso, centro um pouco mais claro, movimento que mal se nota. Nada de forma reconhecível no fundo, e nunca círculo ou bolinha.

![receitas](assets/receitas.jpg)

## Uso
Carrega `scripts/fundos.js` e `scripts/luz.js`.

```js
const F = criaFundos(1080, 1920);                    // uma vez só
function quadro(ctx, t) {
  const k = Math.min(1, Math.max(0, (t - 4) / .9));  // linear: a função já suaviza
  F.pinta(ctx, t, { de: 'pergaminho', para: 'noite', k, modo: 'sobe' });
}
```
Depois da transição, mantém `k: 1` ou passa a chamar `{ de: 'noite' }`: o resultado é o mesmo fundo.

### No engine do editor
`putImageData` ignora escala e apaga o que havia. Então pinta uma vez por quadro num canvas à parte e copia em cada subquadro, em pixels reais:

```js
const cf = document.createElement('canvas'); cf.width = 1080; cf.height = 1920;
const cfx = cf.getContext('2d'); let ultimo = null;
function fundoApple(X, tQuadro, o) {                 // tQuadro = tempo do quadro, não do subquadro
  if (tQuadro !== ultimo) { F.pinta(cfx, tQuadro, o); ultimo = tQuadro; }
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(cf, 0, 0); X.restore();
}
```
Sem isso, cada subquadro custa mais uns 10 a 20 ms. Esta integração não foi testada dentro do engine, só fora dele.

## Receitas
| Nome | Base | Luz | Canto | Movimento |
|---|---|---|---|---|
| `pergaminho` | #F6F0E9 | #FCF9F5 em cima, #F1E3D2 embaixo à direita | #EBE1D5 a 55% | até 3% da largura, 11 e 14 s |
| `noite` | #2B180A | #40250F em cima, #341D0C embaixo à esquerda | #150B04 a 85% | até 3,5%, 12 e 15 s |
| `cobre` | #A95821 | #C98A42 em cima à direita, #B4652A no meio, #6B3310 embaixo | #7E3E14 a 60% | até 5%, 12 a 15 s |

Grão: desvio de 1,6 nível de 255, diferente em cada canal. Parado em pergaminho e noite, 10 trocas por segundo no cobre, 30 durante a transição.

**Cor de texto:** no pergaminho, `#2B180A` pra tudo e `#A95821` só em letra grande; latão nunca. Na noite, `#F6F0E9` pra tudo e `#C98A42` pra destaque. No cobre, `#F6F0E9` só em letra grande, longe do canto claro de cima à direita.

## Transição
- `modo: 'sobe'`, 0,8 a 1,0 s, é a padrão. `'desce'`, `'diagonal'` e `'tudo'` também existem.
- A frente ocupa 60% da tela, então parece a luz mudando, não uma cortina.
- `calor: .35` esquenta o meio do caminho. Sem ele, claro com escuro vira cinza.
- O texto velho sai antes da frente chegar nele, ou o contraste some.

## Luz
**Halo atrás de cartão** (`forca` .15 a .18 no claro, .18 a .25 no escuro):
```js
F.pinta(ctx, t, { de: 'pergaminho', halos: [{ x: 540, y: 900, w: 760, h: 420, r: 44, cor: '#C98A42', forca: .16, alcance: 220 }] });
```
**Brilho de borda**, uma vez no vídeo, 1 a 2 s:
```js
F.pinta(ctx, t, { de: 'noite', borda: { cores: ['#C98A42', '#A95821', '#E9C48F'], alcance: 110, forca: .25, periodo: 8 } });
```
**Fio de luz** no cartão escuro, com os alfas do CSS do apple.com:
```js
fioDeLuz(ctx, 160, 690, 760, 420, 44, { esp: 1.5, forca: .8, giro: .2 * Math.sin(t * .6) });
```
**Texto aceso por trás**, pra UMA palavra na noite. Medido na Apple: acende em 0,20 s, cai pra 55% em 1,2 s, apaga em 0,3 s; a luz anda 58% da palavra em 0,86 s; o halo cai como e^(-d/95 px).
```js
const f = pulsoDeLuz(t, .1, 1.7), u = Math.min(1, Math.max(0, (t - .1) / .86)), luz = 390 + 300 * u * u * (3 - 2 * u);
F.pinta(ctx, t, { de: 'noite', halos: [{ x: luz, y: 940, w: 200, h: 90, cor: '#C98A42', forca: .35 * f, alcance: 240, cauda: true }] });
ctx.font = '800 150px "Inter Display"'; ctx.textAlign = 'center';
textoAceso(ctx, 'luneta', 540, 990, { luz, forca: f });
```
Mede a palavra com `measureText` e mantém `luz` dentro dela, senão o halo aparece solto como uma barra.

![referência medida](assets/luz-atras-do-texto.jpg)

**Blur progressivo** na ponta de uma lista, faixa de até 300 px (em px reais), antes do texto da frente:
```js
blurProgressivo(ctx, { y: 1620, h: 300, lado: 'baixo' });
```

## Erros comuns
- `createRadialGradient` em fundo grande: arredonda antes do grão e faz degrau.
- Grão por cima da imagem pronta, ou grão fraco (1,0): o degrau volta no vídeo.
- Cobrir a tela com camada semitransparente: apaga o grão embaixo.
- Halo, borda, fio e texto aceso juntos. Usa um por cena.
- Fundo mais rápido que ciclos de 11 s: rouba atenção do texto.
- Escalar o canvas do fundo depois de pintado: borra o grão.

## Melhora no render
O `render.py` atual perde parte do grão na conversão pra YUV de 8 bits. Troca o filtro por:
```text
scale=flags=accurate_rnd+full_chroma_int+bicubic,format=gbrpf32le,scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+bicubic,format=yuv420p
```
O degrau cai de 0,155 pra 0,088 na noite. Mandar PNG em vez de JPEG também ajuda. Nada disso foi aplicado: é sugestão.

## Como conferir
1. Tira um quadro do MP4 **final** em PNG e olha em 100%, nunca reduzido.
2. Aumenta o contraste pra caçar degrau: `ffmpeg -ss 3 -i final.mp4 -frames:v 1 -vf "eq=contrast=6" q.png`. Grão fino é certo; faixas são erro.
3. Compara 2 quadros com 3 s de distância: a mudança quase não se nota.
4. Tira 5 quadros da transição: nenhum meio cinza, nenhum texto sem contraste.

Medições completas em [references/banding-medicoes.md](references/banding-medicoes.md).
