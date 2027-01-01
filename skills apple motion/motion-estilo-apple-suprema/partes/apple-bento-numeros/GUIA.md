---
name: apple-bento-numeros
description: Mostra números e provas no jeito Apple em Canvas 1080x1920, cada número num componente de interface diferente (odômetro com fichas, galeria rolando, seletor de rolo, régua) e todos juntos num bento final, com curvas medidas nos keynotes. Traz também gráfico de barras e número gigante. Use quando o vídeo falar quantos clientes, vídeos, estilos, anos ou resultados, ou pedir contador, bento, prova social em número ou comparativo.
---
# Números e bento no jeito Apple

Código pronto: `scripts/bento-numeros.js`. Função pura do tempo, sem dependência. Medidas e fontes: `references/medidas.md`.

![bento final](assets/1-bento-final.jpg)

## Usar
```js
// navegador: <script src="bento-numeros.js"></script>   ·   Node: const B = require('.../bento-numeros.js')
// carrega antes Inter Display 500, 600 e 700 (OFL)
BentoNumeros.desenha(ctx, t, {
  fps: 60,                                                  // prende o texto contado ao quadro
  tempo: { entra: [0, 1.9, 3.8, 5.9], bento: 8.0 },         // segundos; troca pelos da narração
  capa: (c, i, x, y, w, h) => c.drawImage(capas[i % capas.length], x, y, w, h), // miniaturas reais 9:16
});
```
`entra[i]` é quando a câmera sai pro cartão. O valor final fica parado na tela depois de 1,15 s (clientes), 1,5 s (vídeos), 1,4 s (estilos) e 1,1 s (anos), calculado no código: `entra = instante em que a palavra do número é dita - esse tempo`. Deixa pelo menos 1,9 s entre um cartão e outro. `bento` cai 0,3 a 0,6 s depois do começo da frase de fechamento, como nos keynotes.

Sem `capa`, a galeria desenha miniaturas de mentira. **Antes de entregar, troca pelas do portfólio.**

## As quatro receitas
| Prova | Componente | Movimento | O "+" |
|---|---|---|---|
| 50 clientes | odômetro e grade de 50 fichas; cada ficha acende quando a conta passa por ela | mola de 0,80 s; unidade dá uma volta, 60 ms atrás | 0,55 s |
| 80 vídeos | galeria de celular, 4 colunas, rola 80 capas até a última; o número lê a rolagem | mola de 1,15 s | 0,70 s |
| 10 estilos | seletor de rolo do iOS, de 1 a 10, faixa de seleção fixa | mola de 1,0 s; 0,86 rad entre linhas | 0,60 s |
| 2 anos | régua de 24 meses correndo sob agulha fixa; o dígito gira junto | mola de 1,0 s | 0,60 s |

Mola sem quique: `1-(1+wt)e^(-wt)`, `w=2π/resp`. Chega a 90% em 0,62·resp e a 99% em 1,06·resp.

- Cartão entra 70 px de baixo, 0,96 a 1, mola 0,60 s, opacidade 0,18 s. O número começa 0,10 s depois, com o cartão ainda andando.
- Câmera entre cartões: mola 0,72 s. O anterior apaga em 0,22 s, pra ter um assunto por vez.
- Bento: câmera recua em 1,6 s com `cubic-bezier(.17,.39,0,.91)` no zoom logarítmico. Os outros cartões voltam 0,35 s depois, 0,10 s entre eles, do mais perto pro mais longe, com opacidade reta de 0,45 s, vindo 60 px de fora.
- Grade: margem 60, vão 24, raio 48 (raio = 2 vãos, como no keynote).

## Extras
- `numeroGigante(ctx, t, '+50', 'clientes satisfeitos')`: cai inteiro no lugar, sem contar, em 0,93 s. Um por vídeo, no número mais forte. Não pinta o fundo.
- `barras(ctx, t, [{nome, detalhe, valor, rotulo}])`: 0,78 s por barra, 0,167 s entre elas, só a primeira colorida. **Só com dado real.** Não pinta o fundo.

## Regras
1. Um número por tela até o bento. O bento só repete o que já foi mostrado.
2. Quem conta é um objeto (galeria, régua, rolo). Contador solto no meio da tela tem cara de template.
3. O "+" entra depois que o número quase parou, na cor de destaque.
4. Destaque numa cor só: latão no que importa, resto neutro.
5. O número escrito tem que bater com o falado: "mais de 50" é 50 com "+", nunca 51.
6. Nenhuma peça redonda solta: fichas são quadradas de canto arredondado.

## Erros comuns
- **Dois números misturados no borrão:** o texto contado muda dentro do quadro. Passa o `fps` certo; `dq` já prende o texto.
- **Degraus na galeria:** 8 subquadros não bastam. Usa 16, e 24 nos trechos rápidos (2,1 a 2,9 s no tempo padrão).
- **Máscara do odômetro aparece no fade:** não usa `globalAlpha` no cartão; pinta um véu da cor do fundo por cima.
- **Recuo dispara no começo:** o zoom foi interpolado reto. Usa potência: `z0 ** (1 - q)`.
- **Número treme ao contar:** dá a cada dígito a largura do "0".
- **Render lento:** ~0,2 s por quadro sem borrão na VPS carregada; com 16 subquadros, ~3,4 s.

## Conferir
1. `node --check scripts/bento-numeros.js`.
2. Renderiza os instantes `entra[i] + 0,3 / 0,7 / 1,5` e `bento + 0 / 0,4 / 0,8 / 1,2 / 2`, e compara com `assets/2-quatro-numeros.jpg` e `assets/3-recuo-pro-bento.jpg`.
3. Parado: 50 fichas acesas, última linha da galeria inteira, rolo no 10, agulha no mês 24.
4. Vê a 360 px de largura: número e legenda têm que ler no celular.
