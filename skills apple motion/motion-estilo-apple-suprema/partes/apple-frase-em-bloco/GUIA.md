---
name: apple-frase-em-bloco
description: Faz a frase ocupar a tela como nos filmes de Mac Studio, MacBook Air, AirPods e Apple Watch, em Canvas 2D. Bloco com todas as linhas na mesma largura, palavra que entra na batida e engorda, rolagem por batida, espaçamento que fecha, varredura letra a letra, texto que sai de trás do produto e zoom até a frase. Use quando pedirem texto grande, número forte, headline na batida, letra que acende ou texto que reage ao produto.
---

# Frase em bloco

Biblioteca pronta: `bloco.js` (`require` ou `window.Bloco`, aqui `K`). Tela 1080x1920, tempo em segundos. Medidas: `references/medicoes.md`.

## Qual usar
| Situação | Receita | Valores |
|---|---|---|
| Número ou promessa forte | `montaBloco` + `desenhaBloco` | palavra seca na batida, engorda 0,2 s, luz corre 0,45 s |
| Lista curta de serviços | `rolagem` | uma linha por batida, 0,25 s, outExpo, 81% do caminho no 1º quadro do filme |
| Fechar uma ideia de ordem ou encaixe | `fraseQueFecha` | palavra a cada 0,07 s, segura 0,1 s, fecha 16,5% em 0,27 s, outQuad |
| Frase calma em fundo limpo | `varredura` | 0,033 s por letra, rampa de 5 letras, sem deslocar |
| Texto ligado a um cartão | `saiDeTras` | 0,38 s, outExpo, sem fade |
| Ir de uma tela até o preço | `zoomAteFrase` | 0,52 s, outQuad no logaritmo, segura 0,45 s |

Usa no máximo três dessas num reel de 45 s. O padrão do dono (texto subindo ou descendo com desfoque) está em `apple-texto-cinetico`; estas são o contraste.

## Código
```js
const b = K.montaBloco(c, [['10'], ['VÍDEOS'], ['POR', 'MÊS']], 920);
K.desenhaBloco(c, b, 80, 960 - b.altura / 2, t, [0, 0.25, 0.5, 0.62]);   // uma batida por palavra
```
```js
const y = K.rolagem(t, [0.1, 0.4, 0.7], [260, 260, 260]);
c.font = '700 220px "Inter Display"'; c.textAlign = 'left'; c.fillStyle = '#2B180A';
['Corte', 'Legenda', 'Som', 'Entrega'].forEach((s, i) => c.fillText(s, 90, 980 + i * 260 - y));
```
```js
K.fraseQueFecha(c, 'Tudo no lugar certo.', 540, 980, 104, t, 0.05);      // devolve o fim do gesto
```
```js
K.varredura(c, 'Edição que segura.', 90, 980, 104, t, 0);
```
```js
c.font = '600 96px "Inter Display"'; c.textAlign = 'left'; c.fillStyle = '#2B180A';
K.saiDeTras(c, t, 0.05, 430, (c, dx) => c.fillText('No ritmo', 560 + dx, 980), c => cartao(c));  // cartão opaco, por cima
```
```js
c.save();
K.zoomAteFrase(c, t, 0.05, { x: 540, y: 1000 }, 4.4);                    // foco = centro da frase
desenhaTela(c);
c.restore();
```

## Regras
- Duas a quatro linhas. A palavra mais curta vira a maior: coloca nela o número ou o verbo.
- O bloco nasce já na posição final da frase inteira. Palavra nova não empurra a antiga.
- Batidas de 0,12 a 0,37 s entre palavras e 0,4 s ou mais de bloco completo. O filme corta em 0,42 s; pra quem lê pela primeira vez, usa 0,8 s.
- Uma cor de destaque por bloco, só na palavra que importa.
- No zoom, mantém a letra em curva, nunca em imagem ampliada: o texto é redesenhado na escala nova.

## Erros comuns
- Somar entrada seca, engrossar, subir e desfocar na mesma palavra. A entrada seca é a graça.
- Esticar a letra pra caber na largura. O tamanho muda, a proporção não.
- Escala linear no zoom: parece frear no meio. Usa o logaritmo.
- Em `saiDeTras`, texto mais largo que o cartão aparece do outro lado. A largura do texto tem que ser menor que a do cartão e `dist` maior que a largura do texto.
- Espaçamento aberto estourando a tela. `fraseQueFecha` limita em 940 px, mas a frase tem que ser curta.

## Como conferir
1. Congela em cada batida: a frase parcial ainda está alinhada e dentro das margens de 80 px.
2. A pilha rolando para no quadro da batida seguinte, nunca depois.
3. O bloco completo se lê num celular com o braço esticado.
4. `engrossa` acima de 0,02 fecha o furo de letras como A e E; fica em 0,012.

Prints: `assets/ref-*.jpg` (filmes) e `assets/render-*.png` (saída desta biblioteca).
