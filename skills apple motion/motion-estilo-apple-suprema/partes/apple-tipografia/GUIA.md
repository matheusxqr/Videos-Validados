---
name: apple-tipografia
description: Escala tipográfica estilo Apple pra vídeo vertical 1080x1920 em Canvas 2D, com Inter Display e Inter (fontes livres) no lugar da SF Pro. Traz px, peso, letterSpacing em em, entrelinha e máximo de letras por linha pra título gigante, título, subtítulo, corpo, legenda e número, mais código pronto e regras de acento do português. Use ao escrever qualquer texto na tela de um motion, ou quando o texto parecer frouxo, apertado, torto, pequeno, tremendo ou com acento batendo.
---

# Tipografia estilo Apple em Canvas

## Tabela (margem de 80 px, largura útil de 920 px)
| Uso | Fonte | px | Peso | letterSpacing | Entrelinha | Máx. letras por linha | Máx. linhas |
|---|---|---|---|---|---|---|---|
| Título gigante | Inter Display | 200 (160 a 240) | 600 | -0,028em | 1,04 | 9 | 2 |
| Título | Inter Display | 132 (112 a 150) | 600 | -0,018em | 1,08 | 13 | 3 |
| Subtítulo | Inter Display | 72 (60 a 84) | 600 | -0,010em | 1,16 | 25 | 2 |
| Corpo | Inter | 48 (44 a 52) | 500 | -0,015em | 1,35 | 36 | 3 |
| Legenda | Inter | 34 (mínimo 30) | 500 | -0,005em | 1,30 | 48 | 2 |
| Número | Inter Display | 260 (200 a 360) | 600 | -0,035em | 1,00 | 6 | 1 |

O máximo de letras é conservador. Em frase com muita letra larga (m, w, maiúsculas), usa `cabe()`, que diminui o px até caber. Origem de cada número: `references/origem-dos-numeros.md`.

## Regras
1. No máximo 2 tamanhos por tela e um peso só nos títulos (600). A hierarquia vem de tamanho e cor.
2. Título de 2 a 5 palavras com ponto final. Só a primeira letra maiúscula, nunca tudo em maiúscula.
3. Quanto maior o texto, mais apertado o letterSpacing. Nunca aperta pra caber: diminui o px.
4. Entrelinha de título entre 1,04 e 1,08. Se uma linha com g, j, p, q, y, ç ou vírgula tem embaixo uma maiúscula com acento (É, Á, Ã), usa 1,16. O `bloco()` já faz isso.
5. Cor no pergaminho: noite pra título (contraste 15,0) e cobre pra apoio (4,5). Latão no pergaminho dá 2,6 e não serve pra texto; no fundo noite dá 5,8 e serve.
6. Nada abaixo de 30 px.

## Fontes
Em `apple-motion/fontes/` com a licença OFL: `inter-4.1/` (InterDisplay 400 a 700, Inter 400 a 600) e `plus-jakarta-sans/`.
```css
@font-face{font-family:"Inter Display";src:url(fonts/InterDisplay-SemiBold.woff2) format("woff2");font-weight:600}
@font-face{font-family:"Inter";src:url(fonts/Inter-Medium.woff2) format("woff2");font-weight:500}
```
Antes do primeiro quadro, senão ele sai na fonte reserva:
```js
await Promise.all([document.fonts.load('600 200px "Inter Display"', 'ção'), document.fonts.load('500 48px "Inter"', 'ção')]);
```

## Código
`scripts/tipo.js` tem `TIPO, usa, larg, cabe, entrelinha, quebra, bloco, posicoes, numero`.
```js
const e = cabe(ctx, ['Você', 'grava.'], TIPO.gigante);
bloco(ctx, ['Você', 'grava.'], 540, 930, e, '#2B180A');        // centralizado em x=540
numero(ctx, String(Math.round(48 * p)) + 'h', 540, 960, TIPO.numero, '#F6F0E9'); // p de 0 a 1
```
Animar por palavra ou letra: pega o x em `posicoes()`, que mantém o kerning. O y de cada parte é função do tempo.
```js
const e = TIPO.titulo, s = 'Edição pronta.', x0 = 540 - larg(ctx, s, e) / 2;
posicoes(ctx, s, e, 'palavra').forEach((w, i) => {
  const u = Math.min(1, Math.max(0, (t - 0.07 * i) / 0.6)), k = 1 - Math.pow(1 - u, 4);
  usa(ctx, e); ctx.globalAlpha = Math.min(1, u * 3); ctx.fillStyle = '#2B180A';
  ctx.fillText(w.s, x0 + w.x, 960 + 90 * (1 - k));
});
ctx.globalAlpha = 1;
```
(0,07 s, 0,6 s e 90 px são estimados; pega os medidos nas skills de movimento. O desfoque vem dos subquadros.)

## letterSpacing no Canvas
- Define `font` primeiro e `letterSpacing` depois, a cada troca de tamanho. Em px o valor antigo continua valendo na fonte nova (testado no Chrome 156).
- `ctx.letterSpacing = '-0.02em'` funciona no Chrome; os scripts usam px pra não depender da ordem.
- `measureText` conta o espaço depois da última letra. Pra centralizar, desconta `px * em`.
- Desenhar letra a letra somando larguras perde o kerning: em "Tá pronto. Ação!" a 132 px sobram 21 px. Usa `posicoes()`.
- Pra texto que cresce ou encolhe, usa `ctx.scale` com o tamanho fixo em vez de mudar o px a cada quadro.
- No Inter Display o "1" tem 0,76 e o "4" 1,29 (em relação a 100 px: 76 e 129). Contador sem casa fixa treme; `numero()` resolve.

## Conferir
1. Lê a tela a 390 px de largura (tamanho de celular).
2. Testa com `Ligação`, `É você`, `às três`, `R$ 1.497,00`.
3. Vê se nenhum acento encosta na linha de cima e se nenhum texto passa de x=80 a x=1000.

Imagens em `assets/`: folha4 (escala), folha5 (três telas), folha1 (comparação), folha2 (letterSpacing), folha3 (entrelinha), creator-studio-geral (anúncio da Apple).
