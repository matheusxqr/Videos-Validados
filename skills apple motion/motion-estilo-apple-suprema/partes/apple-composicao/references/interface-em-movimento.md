# Interface em movimento, com os números do código da Apple

Lido no JS e no CSS públicos de [iphone-18-pro](https://www.apple.com/iphone-18-pro/) em 28 e 29/12/2026. Não medi quadro a quadro: os valores são os que o código manda usar. Código pronto em [interface.js](interface.js).

![Sete instantes de quatro receitas](../assets/receitas-interface-em-movimento.png)

| Movimento | Onde a Apple usa | Valores da Apple | No vídeo |
|---|---|---|---|
| Bloco de texto entra | títulos e parágrafos | sobe 30 px em 0,7 s, opacidade 0,9 s, easeInOutQuad, 0,15 s entre itens | 83 px |
| Pílula abre | barra flutuante de preço e botão | sobe 180 px; abre a largura em 0,5 s; texto em 0,52 s; mola 100/20 | sobe 500 px, texto em 0,65 s |
| Painel sobe | detalhe de um cartão | da base até o lugar em 0,8 s, easeInOutCubic; fundo desfoca 20 px e ganha véu de 48% juntos | desfoque 55 px |
| Carrossel troca | "Comece pelos destaques" | 0,5 s, easeInOutQuad; cada cartão fica 6,15 s | passo 832 px; fica 0,9 a 1,5 s |
| Barra enche | gráfico de desempenho | corre de -100% a 0 em 1,2 s, easeOutCubic; espera 0,5 s, 0,1 s entre barras | igual, espera menor |
| Cartão muda de tamanho | visualizador do produto | mola 0,5 s, quique 0,16 | igual |
| Conteúdo troca dentro dele | visualizador do produto | sai em 0,2 s; entra 24 px em 0,42 s, com 0,2 s de atraso na opacidade | 66 px |
| Seção vira tela cheia | visualizador do produto | margem de 6,25% da largura e raio vão a zero juntos | 68 px e raio 78 a zero |

O quique alto (0,42) aparece só na expansão do tour do produto. Ele passa 11% do alvo; pra este dono é demais. Fica em 0,16 (passa 0,8%) ou 0.

## O que copiar da lógica
- **A forma muda antes, o texto entra depois.** Na pílula e no cartão, o texto espera uns 0,2 s. Assim nunca se vê letra espremida.
- **Fundo e painel dividem o mesmo relógio.** O desfoque do fundo e a subida têm duração e curva iguais. Por isso parece uma coisa só.
- **Mola pro que o dedo tocaria** (pílula, cartão). **Curva pro que a página comanda** (texto, carrossel, painel).
- **Sair é mais rápido que entrar:** 0,2 a 0,3 s contra 0,42.

## Uso
```js
const {pilula,painel,carrossel,barra,cartao}=require('./interface.js');
const p=pilula(t-t0);                      // t0 = um pouco antes de "WhatsApp"
retangulo(540-p.w/2, 730+p.y, p.w, p.h, 75, '#A95821');
ctx.globalAlpha=p.aTexto; texto('Chamar no WhatsApp', 540, 825+p.y);
```
Recorta o texto na forma (`clip`) durante a abertura.

## Cuidados
- A pílula da Apple nasce de um quadrado que vira disco. **Aqui ela começa como pílula curta de 260 px**, porque bolinha é proibida.
- A mola da duração e quique segue a convenção do SwiftUI (amortecimento = 1 - quique). O código da página usa os mesmos nomes; não conferi a conta interna dela.
- Barra só com dado real e na mesma unidade. Não põe "50 clientes" e "80 vídeos" como barras do mesmo gráfico.
