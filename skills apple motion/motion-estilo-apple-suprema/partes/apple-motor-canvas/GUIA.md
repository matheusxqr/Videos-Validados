---
name: apple-motor-canvas
description: Biblioteca apple.js pra fazer motion estilo Apple em Canvas 2D puro, com cada quadro como função do tempo. Traz molas do SwiftUI, texto que entra com desfoque de movimento, cantos contínuos, morph de cartão em botão, sombra em camadas, vidro, desfoque progressivo, números que trocam ou rolam, cursor que arrasta e janela. Use ao animar interface ou texto em código pra reel ou anúncio limpo estilo Apple.
---

# Motor Canvas estilo Apple

Carrega `scripts/apple.js` (sem dependência; `window.Apple` ou `require`). Tudo recebe `t` em segundos e devolve sempre o mesmo quadro. Nada de `requestAnimationFrame` acumulando estado.

## Passos
1. Carrega a fonte antes do primeiro quadro (`document.fonts.load`). Inter Display, pesos 600 e 700. O nome padrão é `"Inter Display"`; troca com `fonte`.
2. Escreve cada cena como `cena(ctx, t)`, com `t` contado do começo dela. Modelo pronto em `exemplo/cenas.js`.
3. Uma ideia por cena: um título, ou um componente com até um texto.
4. Move com mola. Curva só pra opacidade, cor e arraste do cursor.
5. Põe desfoque de movimento em tudo que anda mais de 1 px por quadro.
6. Confere quadros parados no início, no meio e no fim de cada movimento.

## Valores pra começar
Origem: **D** documento da Apple, **C** código da Apple, **E** escolha nossa.

| o que | valor |
|---|---|
| título entra | `suave(0.7)`, de 0,55 do corpo abaixo, 0,06 s entre palavras, opacidade em 0,22 s (E) |
| título sai | 0,32 s pra cima, 0,025 s entre palavras (E) |
| palavra de destaque letra a letra | 0,9 s no total, 0,4 s por letra, mola 0,35 s com bounce 0,55 (C) |
| cartão ou janela entra | `suave(0.7)` (E) |
| cartão vira botão | centro `suave(0.55)`, tamanho `vivo(0.55)` (E) |
| aperto de botão | escala 0,95, segura 0,12 s, volta com `vivo(0.4)` (E; a Apple usa 0,95 em C) |
| cursor arrasta | 0,75 s com `curva.apple` (E; a curva é a mais usada no CSS do apple.com) |
| `smooth` / `snappy` / `bouncy` | 0,5 s com bounce 0 / 0,15 / 0,3 (D) |
| bounce máximo em interface | 0,4 (D) |
| vidro | desfoque 20 px, saturação 180% (C, apple.com) |
| canto contínuo | suavidade 0,6 (Figma, preset de iOS) |

Começa a próxima coisa em 90% do percurso: 0,31 s na `smooth` de 0,5 e 0,43 s na `suave(0.7)`. Esperar a mola parar deixa buraco.

## Receitas
Título que sobe e sai, com uma palavra em cobre:
```js
Apple.texto(ctx, 'Teu vídeo\npronto pra\nvender.', 540, 860, t,
  { em: 0.15, sai: 1.75, tamanho: 168, cor: '#2B180A', cores: { 4: '#A95821' }, alinha: 'centro' });
// entrada: 'sobe' | 'desce' | 'foco' | 'wwdc24'
```
Cursor cria o retângulo tracejado, que vira cartão:
```js
const d = Apple.arrasta(t, [190, 640], [890, 1240], { em: 0.55, dur: 0.75, r: 56 });
const cheio = Apple.curva.sai(Apple.fase(t, 1.42, 0.22));
if (t > 0.55) Apple.tracejado(ctx, d.q, t, { cor: '#C98A42', linha: 5, marcha: 60, alfa: 1 - cheio });
if (cheio > 0) Apple.cartao(ctx, d.q, { nivel: 0.75 * cheio, alfa: cheio, corSombra: '43,24,10' });
Apple.cursor(ctx, d.cursor.x, d.cursor.y, { tamanho: 84, escala: d.cursor.escala });
```
Cartão vira botão, com desfoque na mudança de tamanho:
```js
const f = (tt) => Apple.morph(tt - 0.3, cartao, botao, { molaPos: Apple.suave(.55), molaTam: Apple.vivo(.55) });
Apple.subquadros(ctx, t, (c, tt) => Apple.cartao(c, f(tt), { nivel: 0.6 }),
  { percurso: (tt) => { const m = f(tt); return [m.w, m.h]; }, nMax: 12 });
// f(t).saida e f(t).entrada: opacidade do conteúdo velho e do novo
```
Números, desfoque progressivo e vidro (os dois últimos leem o que já foi desenhado, então vêm depois do fundo):
```js
Apple.numeros(ctx, [[0, '10'], [0.7, '20']], 540, 920, t, { tamanho: 320, alinha: 'centro' });
Apple.rolo(ctx, 2700 * Apple.curva.appleSai(Apple.fase(t, 0.3, 1.2)), 540, 1400, { tamanho: 220, alinha: 'centro' });
Apple.desfoqueProgressivo(ctx, { x: 110, y: 1130, w: 860, h: 320 }, { raio: 26, tinta: '255,253,250' });
Apple.vidro(ctx, { x: 340, y: 1270, w: 400, h: 120, r: 60 });
```
Todas as funções e opções: `references/api.md`. De onde vem cada número: `references/origem-dos-numeros.md`.

## Erros comuns
- Chamar `texto()` dentro de `subquadros()`: ele já faz o próprio desfoque. Usa `semBorrao: true` lá dentro.
- Passar `caixa` pequena em `subquadros()`: corta sombra e o que sai da área.
- Trocar o alvo no meio reiniciando a mola: dá tranco. Usa `trilha()`.
- Sombra preta sobre pergaminho: fica suja. Usa `corSombra: '43,24,10'`.
- Vidro sobre fundo liso: some. Precisa de conteúdo atrás.
- `rolo()` com mola: o último dígito fica torto na cauda. Usa `curva.appleSai`, que chega exata.
- `subquadros()` numa camada transparente tua: passa `sobreFundo: false`. No quadro com fundo pintado, o padrão já serve.
- `wwdc24` no texto inteiro: cansa. Só na palavra de destaque.
- Bola, metáfora abstrata ou efeito exagerado: proibido nos vídeos do Matheus.

## Conferir
- Antes de usar num vídeo, olha no Chrome os segundos 5,05, 6,95 e 10,2 da demonstração: o desfoque e a opacidade do cartão mudaram depois do último render. Se sobrar contorno em volta da sombra, desenha a sombra fora de `subquadros()`.
- `node scripts/testa.js` compara as molas com os números da Apple.
- Abre `exemplo/demo.html` num Chrome, ou `demo.html#parado` e chama `quadro(t)` pra um instante só.
- No quadro mais rápido, o texto borra no sentido do movimento, sem cópias separadas. Parado, fica nítido.
