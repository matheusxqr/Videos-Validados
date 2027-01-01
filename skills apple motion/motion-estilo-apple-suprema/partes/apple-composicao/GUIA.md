---
name: apple-composicao
description: Compõe telas verticais 1080x1920 no jeito minimalista do apple.com, com 12 layouts prontos (frase, número gigante, cartões, celular, lista, carrossel, marca, chamada), área livre de anúncio, escala de letra, cor e entrada, e corta a fala em texto curto de tela em português. Use ao montar storyboard, cena ou texto de reel e anúncio em motion, ou quando a tela estiver cheia, pequena, torta, com cara de template ou com o texto repetindo a narração.
---

# Composição de tela no jeito da Apple

Uma ideia por tela. Letra grande, muito vazio, uma cor de destaque.

## Passo a passo
1. **Corta a fala.** Uma tela por ideia, de 1 a 4 palavras. Regras e exemplo completo em [references/frase-falada-para-tela.md](references/frase-falada-para-tela.md).
2. **Escolhe a tela** na tabela. Não repete a mesma duas vezes seguidas, a não ser que só troque o conteúdo (de +50 pra +80).
3. **Desenha** com [references/layouts.js](references/layouts.js) e [references/layouts.json](references/layouts.json).
4. **Liga cada entrada à palavra falada**, até 0,1 s antes dela.
5. **Confere** pela lista do fim.

## As 12 telas
![As 12 telas](assets/12-telas.png)

| Nº | Tela | Quando |
|---|---|---|
| 1 | Frase central, 148 px | gancho, virada |
| 2 | Sobrelinha, título e objeto | mostrar o serviço |
| 3 | Dois tons, 176 px | lista de dores que acaba |
| 4 | Título e celular sangrando | vídeo pronto na mão |
| 5 | Cartão único | uma coisa com detalhe |
| 6 | Dois cartões | duas dores, duas vantagens |
| 7 | Número gigante, 440 px | prova |
| 8 | Quatro provas | resumo dos números |
| 9 | Carrossel | portfólio, estilos |
| 10 | Lista com foco | itens em sequência |
| 11 | Assinatura escura | nome da marca |
| 12 | Chamada final | botão e segunda opção |

Medida de cada uma: [references/composicao-vertical.md](references/composicao-vertical.md).

## Valores fixos (1080x1920)
Multiplica por 2/3 se o motor usa 720x1280.

- **Área livre em anúncio:** x 65 a 1015, y 269 a 1248, centro em y 758.
- **Margem dos cartões:** 72. Largura 936. Raio 78. Vão 32. Recuo interno 72.
- **Letra:** Inter Display, peso 600. Título 124 a 176, título com cartão 96, texto 56, rótulo 44, mínimo 42.
- **Entrelinha do título:** 1,06. **Tracking:** título -0,028 em, texto -0,015, número -0,05.
- **Cor:** fundo #F6F0E9, texto #2B180A, destaque #A95821, texto fraco #7A6A5E, cartão #FFFFFF. Latão #C98A42 só no escuro ou em forma: em letra no claro o contraste é 2,6.
- **Escuro:** uma tela por vídeo, a da marca.

## Entrada
Valores lidos no código da Apple: sobe 30 px (83 em 1080) em 0,7 s, aparece em 0,9 s, easeInOutQuad, 0,15 s entre blocos.

```js
const lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const quad=x=>{x=lim(x);return x<.5?2*x*x:1-2*(1-x)**2};
// t = segundos desde a entrada; i = ordem do bloco
function entrada(t,i=0,{atraso=.15,durY=.7,durA=.9,desloc=83,curva=quad}={}){
  const u=t-atraso*i;
  return {dy:desloc*(1-curva(lim(u/durY))), a:quad(u/durA)};
}
```

- Fala corrida: `durY .5`, `durA .4`, atraso `.08`.
- O motion blur vem do motor (média de subquadros). A página da Apple não usa desfoque no texto.
- Cartão e conteúdo são um bloco só. Título e legenda são dois.
- Saída: 24 px e 0,3 s, mais curta que a entrada (Apple, `content-offset`).

## Uso
```js
const {desenha,ENTRA}=require('./references/layouts.js');
const {layouts}=require('./references/layouts.json');
const {d}=require('./references/marca.json');       // só a tela 11 usa
desenha(ctx,layouts[6],t,{grupos:[0,1],durY:.5,durA:.4,atraso:.08,curva:ENTRA});
```
`grupos` diz a que bloco cada item pertence, na ordem de `itens`.

## Interface que se mexe
Funções prontas em [references/interface.js](references/interface.js), valores e cuidados em [references/interface-em-movimento.md](references/interface-em-movimento.md).

| Função | Gesto | Números da Apple |
|---|---|---|
| `pilula(t)` | botão sobe, abre e só então mostra o texto | mola 100/20, largura abre em 0,5 s |
| `painel(t)` | cartão sobe da base e o fundo desfoca junto | 0,8 s, easeInOutCubic, 20 px de desfoque |
| `carrossel(t,de,para)` | troca de cartão | 0,5 s, easeInOutQuad |
| `barra(t,i)` | faixa enche da esquerda pra direita | 1,2 s, easeOutCubic, 0,1 s entre faixas |
| `cartao(t,A,B)` | cartão muda de tamanho e troca o conteúdo | mola 0,5 s, quique 0,16 |

![Receitas em sete instantes](assets/receitas-interface-em-movimento.png)

A forma muda antes e o texto entra uns 0,2 s depois. Um gesto de entrada pro vídeo todo.

## Erros comuns
- Centro em y 960: a interface do anúncio cobre. Usa 758.
- Escrever a fala inteira na tela. Vira legenda.
- "Mais de cinquenta" virar "50". É "+50".
- Dois destaques de cor na mesma tela.
- Sombra, contorno ou degradê pra "encher". Se está vazio, a letra está pequena.
- Marcador redondo no carrossel. Usa traço: ativo 88x12, outros 30x12.
- Artigo, preposição ou "que" sozinho no fim da linha.

## Conferir
1. Reduz o quadro pra 200 px de largura e lê.
2. Tira o som e lê só as telas. A história tem que fechar.
3. Texto dentro da área livre, no máximo 3 linhas.
4. Cada tela fica parada `max(0,8 s; letras / 15)`.

## Como é na Apple (print de estudo, não copiar)
- [Número com legenda e parágrafo com um trecho forte](assets/apple-numero-no-celular.png)
- [Três cartões no meio da entrada](assets/apple-cartoes-entrando.png): 67%, 38% e 17% de opacidade, 10 px de diferença entre eles.
