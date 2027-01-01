---
name: apple-janelas-macos
description: Anima janelas de computador em Canvas 2D como nos filmes de Mac, com tempos medidos quadro a quadro. Traz janela abrindo e guardando do canto (genie), cascata, troca de mesa, visão geral, digitação com cursor e seleção, campo que vira balão, caixa que cresce com o texto e linha do tempo de edição. Use quando pedirem janela, tela de Mac, cursor, digitação, prompt, mensagem enviada ou timeline em reel ou anúncio.
---

# Janelas de computador

Biblioteca pronta: `janelas.js` (`require` ou `window.Janelas`, aqui `J`). Tudo é função do tempo em segundos. Tela 1080x1920.
Tabela completa do que foi medido: `references/medicoes.md`.

## Ideia
A janela não ilustra a frase, ela carrega a frase. Uma mensagem curta por janela, conteúdo grande, e um gesto de computador (abrir, guardar, enviar, trocar) faz o papel do corte.

## Valores
| Gesto | Tempo | Curva | Origem |
|---|---|---|---|
| Abrir do canto | 0,42 s | topo chega em 62% do tempo, base solta por último | tempo medido, forma ajustada a olho |
| Guardar | 0,33 s | o inverso | medido |
| Cascata | uma nova a cada 0,27 s | mesmas curvas | medido 0,25 a 0,33 |
| Troca de mesa | 0,58 s | outCubic com um quadro de arranque | medido |
| Visão geral | 0,26 + 0,42 parada + 0,26 | outCubic | parada medida; ida e volta no filme são 0,17 |
| Digitar | 0,07 s por letra | constante | medido 0,06 a 0,08 |
| Seleção | 0,25 s | quase linear | medido |
| Campo vira balão | 0,25 + 0,18 s | encolhe até 0,8 e assenta em 1 | medido |
| Caixa cresce | 0,12 s por linha | outCubic | estimado; filme: 7 linhas em 0,85 s |
| Clipe nasce na linha do tempo | um a cada 0,083 s, assenta em 0,17 s | outCubic | mais lento que o filme (0,04 a 0,08) |
| Recuo da linha do tempo | 0,42 s | outCubic no logaritmo da escala | medido perto de 0,4 |

Janela pro vertical: 920 de largura, x = 80, canto 28, barra 72, letra interna de 90 a 110 px. No máximo três janelas legíveis por vez.

## Código
Pinta cada janela uma vez num canvas próprio, fora do laço de quadros, e depois só deforma.
```js
function pintaJanela(novoCanvas, titulo, l1, l2) {
  const a = novoCanvas(920, 760), c = a.getContext('2d');
  J.janela(c, 0, 0, 920, 760, { sombra: false, titulo, dentro: (c, w, h) => {
    c.textAlign = 'center'; c.font = '600 104px "Inter Display"';
    c.fillStyle = '#2B180A'; c.fillText(l1, w / 2, h / 2 - 10);
    c.fillStyle = '#A95821'; c.fillText(l2, w / 2, h / 2 + 110);
  } });
  return a;
}
```
Abrir do canto inferior:
```js
J.genie(c, img, 80, 520, 920, 760, 860, 1800, J.genieAbre(t, 0.02));
```
Três benefícios guardam em cascata e revelam o fechamento, que já estava atrás:
```js
c.fillStyle = '#2B180A'; c.font = '600 140px "Inter Display"'; c.textAlign = 'center';
c.fillText('Tudo pronto.', 540, 960);
for (let i = 2; i >= 0; i--) J.genie(c, imgs[i], 80, 440 + i * 70, 920, 760, 540, 1840, J.cascata(t, 0.1, i));
```
Troca de mesa e visão geral:
```js
const p = J.trocaMesa(t, 1.0);
[0, 1].forEach(i => c.drawImage(imgs[i], 80 + (i - p) * 1120, 560));
const v = J.visaoGeral(t, 3.0);                                  // 0 aberta, 1 na grade
for (let i = 3; i >= 0; i--) {                                   // a janela 0 fica por cima
  const r = J.entre({ x: 80, y: 580, w: 920, h: 760 },
    { x: 90 + (i % 2) * 465, y: 580 + Math.floor(i / 2) * 400, w: 435, h: 359 }, v);
  c.drawImage(grade[i], r.x, r.y, r.w, r.h);
}
```
Pedido enviado, com o mesmo texto do começo ao fim:
```js
J.campoViraBalao(c, t, 0.05, { x: 70, y: 1500, w: 940, h: 120 }, { x: 430, y: 1330, w: 580, h: 120 }, 'Quero 10 vídeos', 58);
J.caixaQueCresce(c, ['Corta os silêncios,', 'põe legenda, sobe o som', 'e entrega vertical.'], t, 0.05, { corpo: 68, letra: 0.034 });
```
Linha do tempo que se monta e recua pra mostrar o projeto inteiro:
```js
const r = J.prog(t, 0.85, 0.42, J.E.outCubic);
J.linhaDoTempo(c, { clipes: [{ trilha: 0, ini: 0, dur: 1.3, nome: 'Gancho' }, { trilha: 1, ini: 0.2, dur: 2.4, nome: 'Voz', cor: '#E3C39A', onda: 1 }],
  t, y: 720, zoom: J.recuoZoom(t, 0.85, 330, 140), escala: J.mix(1, 0.62, r), meio: J.mix(1.6, 3.35, r), agulha: 0.3 + t * 2 });
```

## Erros comuns
- Texto pequeno dentro da janela. No celular ninguém lê menos de 40 px; título interno acima de 90.
- Abrir a janela com fade e escala ao mesmo tempo. Escolhe um gesto.
- Apagar a janela antes de a cena de trás existir. A cena nova é desenhada primeiro, por baixo.
- Janela clara em fundo claro sem contorno: some na sobreposição. `janela` já desenha uma linha fina.
- Seleção ou cursor sem motivo. O cursor só aparece se vai clicar ou digitar algo.
- Usar marca, ícone ou letra da Apple. Os três botões ficam na cor da marca do vídeo.
- Botões da barra são pequenos detalhes parados; nunca anima eles.

## Como conferir
1. Folha de 16 quadros do gesto: a janela tem que ser reconhecível em pelo menos metade deles.
2. No genie, os quadros do meio mostram topo largo e base fina presa no canto.
3. Frase completa parada por pelo menos 0,8 s depois da última letra.
4. Desfoque: os filmes não mostram borrão visível no genie. Aplica subquadros só na troca de mesa e no recuo.

Prints: `assets/ref-genie-macbook-air.jpg` (filme) e `assets/render-*.png` (saída desta biblioteca). Skills vizinhas: `apple-transicoes`, `apple-componentes`, `apple-motor-canvas`.
