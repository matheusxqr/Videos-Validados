---
name: apple-anuncio-vertical
description: Monta anúncio vertical curto (15 a 60 s, 1080x1920) com cara de Short da Apple em Canvas 2D. Traz gancho legível no primeiro meio segundo, uma ideia por tela, zona segura do Reels, estrutura de 45 s, recapitulação em 3 faixas, botão que vira folha e chamada final, com tempos medidos quadro a quadro. Use quando pedirem anúncio, reel de venda, estrutura de vídeo curto, gancho, posição de texto ou legenda, ou chamada final.
---

# Anúncio vertical curto

Código pronto em [references/anuncio-vertical.js](references/anuncio-vertical.js). Demo de 14,5 s em [references/demo.js](references/demo.js); `demo.html#guia` mostra a zona segura. Roteiro e layout em [references/estrutura-45s.md](references/estrutura-45s.md).

![Demo](assets/receita-demo-luneta-zona-segura.jpg)

## Regras
1. O gancho começa a entrar no quadro 1 e está pronto em 0,55 s.
2. Uma frase e um objeto por tela. Uma palavra na segunda cor.
3. Tudo que se lê fica em x 65 a 1015 e y 269 a 1248. Texto começa em x 98, y 298.
4. O objeto chega; a frase vem 0,27 s depois.
5. Antes de pedir, recapitula: 3 faixas, 1 palavra cada, 2,3 s paradas.
6. A chamada final termina com 3 s de tela parada (adaptado; na Apple o logo fica de 0,7 a 2 s).
7. Sem bola nem metáfora. Não usa os três pontos nem o círculo que a Apple mostra nesses vídeos.

## Receitas
| Movimento | Função | Valores | Origem |
|---|---|---|---|
| Título sobe | `tituloEntra(t,i)` | 57 px, 0,3 s, 0,067 s por linha, bezier(0,.1,.3,.9) | medido |
| Título sai | `tituloSai(t,i)` | 1000 px à esquerda, 0,45 s, 0,067 s por linha, bezier(.8,0,.65,1) | medido |
| Celular chega | `chegaLado(t)` | o que falta cai 15,5% por 1/30 s, para em 0,9 s | medido |
| Texto persegue | `chegaTexto(t,i)` | atraso de 0,27 s, cai 13% por 1/30 s | medido |
| Clique | `empurrao(t)` | 24 px e volta em 0,22 s | medido |
| Botão vira folha | `botaoFolha(t,bot,folha)` | cresce em 0,3 s, conteúdo depois | tempo medido, curva adaptada |
| Faixa cobre a tela | `faixaSobe(t,i)` | 0,267 s, 0,067 s entre cores | medido |
| Recapitulação | `recap(t,i)` | 0,6 s, bezier(.2,0,0,1), 0,17 s entre faixas | medido |
| Cortina | `cortina(t)` | 1920 px, 1,1 s | tempo medido, curva estimada |

```js
// t em segundos dentro da cena; ctx com 1080x1920
function cena(c, t) {
  c.fillStyle = '#F6F0E9'; c.fillRect(0, 0, 1080, 1920);
  AV.titulo(c, ['Tu grava.', 'A gente edita.'], t, { dest: 1, sai: 2.4 });
}
const tela = document.createElement('canvas'); tela.width = 1080; tela.height = 1920;
AV.comBlur(ctx, t, cena, tela, { n: 12 }); // obturador de 180 graus
```

O motion blur é pedido do Matheus. Nos Shorts gráficos da Apple não vi desfoque: eles usam movimento nítido a 30 quadros por segundo.

## Erros comuns
- Cortar antes de a última linha sair. Com 4 linhas, a saída leva 0,65 s.
- Copiar as faixas de 640 px: a terceira fica atrás da interface do Reels. Usa `FAIXAS`.
- Botão dentro do celular abaixo de y 1248.
- `comBlur` sem fundo opaco na cena: a média fica errada.
- Latão em letra sobre pergaminho: contraste baixo. Usa cobre no claro e latão no escuro.

## Como conferir
1. `node --check` nos dois arquivos.
2. Congela em 0,55 s: dá pra ler o gancho inteiro?
3. Liga a guia e olha cada tela parada: nenhuma letra fora do tracejado.
4. Mede a largura das linhas com a fonte final. A demo foi vista com fonte substituta, sem Inter Display instalada.
5. Olha o quadro anterior e o seguinte de cada corte.
