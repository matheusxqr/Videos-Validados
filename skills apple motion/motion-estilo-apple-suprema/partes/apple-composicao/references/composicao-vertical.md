# Composição vertical 1080x1920 no jeito do apple.com

Doze telas prontas, com medida e código. Todos os desenhos são nossos, nas cores da luneta.

![As 12 telas](../../../prints/20-apple-com/layouts/00-todos.png)

- Medidas de cada tela em dado puro: [layouts.json](layouts.json)
- Desenho em Canvas: [layouts.js](layouts.js), com `desenha(ctx, layout, t, {grupos, marca})`
- Pra redesenhar os PNG: [gera_layouts.py](../../../guias/20-apple-com/gera_layouts.py)
- Texto de cada tela: [frase-falada-para-tela.md](frase-falada-para-tela.md)

**Origem dos números.** "Apple" quer dizer que está no CSS ou no JS público das páginas. "Nosso" quer dizer que eu escolhi ao passar pra 1080x1920. Se o motor desenha em 720x1280, multiplica tudo por 2/3.

## 1. Área livre
| Borda | Reserva | Em px |
|---|---|---|
| Topo | 14% | 269 |
| Base | 35% | 672 |
| Lados | 6% | 65 |

Texto e botão ficam em x de 65 a 1015 e y de 269 a 1248, com centro óptico em y 758. O fundo e os objetos podem passar. É a reserva da Meta pra anúncio 9:16, lida no trecho da busca ([página da Meta](https://www.facebook.com/business/help/980593475366490)), que eu não abri inteira.

Num reel orgânico dá pra descer tudo uns 130 px (nosso, estimado). Pra anúncio, não desce.

## 2. Escala: do celular da Apple pro vídeo
A página da Apple no celular tem 390 px de largura. Pra virar 1080, multiplica por 2,77.

| Papel | Apple no celular | Vezes 2,77 | No vídeo (nosso) |
|---|---|---|---|
| Título de abertura | 40 px, peso 600 | 111 | 124 a 176 |
| Título de seção | 32 px, entrelinha 1,125 | 89 | 96 |
| Sobrelinha | 17 px, peso 600 | 47 | 44 a 46 |
| Texto corrido | 17 px, entrelinha 1,47 | 47 | 52 a 56 |
| Número de destaque | 64 px, entrelinha 1 | 177 | 150 em grade, 440 sozinho |
| Legenda miúda | 12 px | 33 | não usa |
| Raio do cartão | 28 px | 78 | 78 |
| Vão entre cartões | 20 px (grade) | 55 | 32 |
| Deslocamento da entrada | 30 px | 83 | 83 |

O vídeo pede título maior que o da página: a pessoa lê em 1 s e não pode voltar. O mínimo legível que uso é 42 px.

**Tracking** (Apple, por tamanho no CSS): 80 px, -0,015 em; 64 px, -0,009; 48 px, -0,003; 32 px, +0,004. Quanto maior a letra, mais fechada. Os valores são da SF Pro. Na Inter Display uso -0,028 em nos títulos, -0,015 nos textos e -0,05 no número de 440 px (nosso, no olho).

## 3. Ritmo claro e escuro
Apple: alterna branco, #F5F5F7 e preto ou #1D1D1F. A seção clara troca de fundo com 112 px de respiro no celular e 144 no desktop.

No anúncio de 45 s (nosso):
1. Claro o vídeo inteiro.
2. **Uma tela escura**, a da marca (tela 11), e volta pro claro na chamada.
3. Dentro de uma tela clara, no máximo um cartão escuro, no item mais importante (tela 8).
4. Troca de fundo em 0,25 s linear (Apple: `background-color` 250 ms) ou por uma forma que cobre a tela. Nunca pisca.

## 4. Cor
| Par | Contraste | Uso |
|---|---|---|
| Noite #2B180A em pergaminho #F6F0E9 | 15,0 | título |
| Cobre #A95821 em pergaminho | 4,5 | número, sobrelinha |
| Cinza quente #7A6A5E em pergaminho | 4,6 | texto secundário |
| Branco em cobre | 5,1 | botão |
| Latão #C98A42 em noite | 5,8 | destaque no escuro |
| Cinza #B9A998 em noite | 7,4 | apoio no escuro |
| **Latão em pergaminho** | **2,6** | **não usa em texto**, só em forma |

Na Apple, texto secundário é #6E6E73 em #F5F5F7 (4,7) e o azul #0071E3 fica quase só em botão e link. Aqui o cobre faz esse papel: um destaque por tela.

## 5. Entrada
Apple (classe `StaggeredFadeIn`, lida no JS de iphone-18-pro e airpods-pro):

| O que | Valor |
|---|---|
| Sobe | 30 px (83 no vídeo) em 0,7 s |
| Aparece | 0 a 100% em 0,9 s |
| Curva | easeInOutQuad nas duas |
| Entre itens | 0,15 s |
| Dispara | quando o topo do bloco chega a 85% da altura da tela |

A opacidade termina 0,2 s **depois** de a letra parar. É isso que deixa macio. Não tem desfoque na página; o motion blur é gosto do dono, e com 83 px em 0,7 s ele fica discreto.

Em fala corrida, 0,9 s pesa. Usa `durY .5`, `durA .4` e a curva `ENTRA` (nosso). Um cartão e o texto dele são o mesmo grupo e sobem juntos.

## 6. As 12 telas
`b` é a linha de base do texto. Peso 600, salvo indicação.

### 1. Frase central
Pra gancho, virada.

![](../../../prints/20-apple-com/layouts/01-medidas.png)

- Título 148 px, peso 600, entrelinha 1,06
- Tracking -0,028 em
- Bases em 650, 807 e 964
- Centro óptico em y 758 (meio da área livre)
- 3 linhas no máximo, nada mais na tela
- Entrada: Uma linha por palavra falada: grupos 0, 1, 2.

### 2. Sobrelinha + título + objeto
Pra apresentar o serviço.

![](../../../prints/20-apple-com/layouts/02-medidas.png)

- Sobrelinha 46 px, cobre, base 370
- Título 148 px, base 512
- Objeto 936x526 (16:9), x 72, y 620, raio 78
- Distância título-objeto: 108 px
- Objeto entra 0,15 s depois do título
- Entrada: Sobrelinha e título juntos (0), objeto depois (1).

### 3. Dois tons
Pra problema: apagado x forte.

![](../../../prints/20-apple-com/layouts/03-medidas.png)

- 176 px, alinhado à esquerda em x 72
- Bases 610, 800 e 990 (passo 190)
- Frases já ditas caem pra 55% de opacidade
- Só 1 linha forte por vez
- Entrada: Cada linha entra na sua palavra; a anterior apaga em 0,2 s.

### 4. Título + celular sangrando
Pra mostrar o vídeo pronto.

![](../../../prints/20-apple-com/layouts/04-medidas.png)

- Título 124 px, bases 390 e 524
- Celular 640x1390, x 220, y 640, raio 104
- Moldura 18 px, tela com raio 88
- Sai 110 px pela borda de baixo
- O que importa na tela fica acima de y 1248
- Entrada: Título (0), celular (1). O celular sobe mais: 160 px.

### 5. Cartão único
Pra explicar uma coisa só.

![](../../../prints/20-apple-com/layouts/05-medidas.png)

- Cartão 936x948, x 72, y 300, raio 78
- Recuo interno 72 px
- Sobrelinha 44, título 96 (bases 528 e 632)
- Linha do tempo: 3 faixas de 96, vão 24
- Sem sombra: branco sobre pergaminho já separa
- Entrada: Cartão inteiro num grupo. Só a agulha da linha do tempo anda.

### 6. Dois cartões empilhados
Pra duas dores ou duas vantagens.

![](../../../prints/20-apple-com/layouts/06-medidas.png)

- Cartões 936x458, vão 32, raio 78
- y 300 e y 790, fim em 1248
- Rótulo 44 cinza, título 96
- Um desenho de interface por cartão
- Segundo entra 0,15 s depois do primeiro
- Entrada: Cartão de cima (0), de baixo (1), cada um com o seu texto.

### 7. Número gigante
Pra prova: +50 clientes.

![](../../../prints/20-apple-com/layouts/07-medidas.png)

- Número 440 px, tracking -0,05 em, base 830
- Legenda 68 px, base 964
- Relação número/legenda 6,5 para 1
- Uma cor só no número
- Dígitos rolam, legenda entra depois
- Entrada: Número (0), legenda (1).

### 8. Quatro provas
Pra resumo dos números.

![](../../../prints/20-apple-com/layouts/08-medidas.png)

- Cartões 452x388, vão 32, raio 64
- x 72 e 556, y 440 e 860, fim em 1248
- Número 150, legenda 42, recuo 48
- Um cartão escuro marca o último
- Entram de cima pra baixo, 0,08 s de atraso
- Entrada: Título (0), cartões 1 a 4. Atraso 0,08.

### 9. Carrossel de destaques
Pra portfólio, vários estilos.

![](../../../prints/20-apple-com/layouts/09-medidas.png)

- Cartão central 800x700, x 140, vão 32
- Vizinhos aparecem 108 px de cada lado
- Marcador em traços: ativo 88x12, outros 30x12, vão 16
- Passo do carrossel: 832 px
- Tudo o que é lido fica no cartão central
- Entrada: Título (0), carrossel (1). Depois anda 832 px por troca.

### 10. Lista com foco
Pra itens falados em sequência.

![](../../../prints/20-apple-com/layouts/10-medidas.png)

- Painel 936x584, y 440, raio 78
- 3 linhas de 184 px, ícone 120, raio 30
- Texto 56 px em x 284
- Item falado 100%, outros 38%
- O foco troca na palavra falada
- Entrada: Painel inteiro num grupo. O foco troca só a opacidade, em 0,2 s.

### 11. Assinatura noturna
Pra nome da marca.

![](../../../prints/20-apple-com/layouts/11-medidas.png)

- Fundo noite, única tela escura do meio
- Lettering oficial com 640 px, base 800
- Só o nome, sem linha de apoio
- Ocupa menos de 15% da tela
- Segura 1,2 s parado (estimado)
- Entrada: Um bloco só.

### 12. Chamada final
Pra WhatsApp e link da bio.

![](../../../prints/20-apple-com/layouts/12-medidas.png)

- Título 136 px, base 600
- Botão 700x150, x 190, y 730, raio 75
- Texto do botão 56 px, peso 600
- Segunda opção 52 px, sem botão, base 990
- Um botão só: a segunda opção é texto
- Entrada: Título (0), botão (1), segunda opção (2).

## 7. Código
```js
const {desenha, ENTRA} = require('./layouts.js');
const {layouts} = require('./layouts.json');
const tela = layouts[7];                       // Quatro provas
const grupos = [0, 1,1,1, 2,2,2, 3,3,3, 4,4,4]; // título, depois cada cartão com número e legenda
desenha(ctx, tela, t, {grupos, atraso:.08, durY:.5, durA:.4, curva:ENTRA});
```
`t` é o tempo desde o começo da tela. O motion blur vem do motor, pela média de subquadros. Cada item recebe a opacidade sozinho; se o número aparecer através do cartão escuro na entrada, desenha o cartão inteiro numa camada e aplica a opacidade nela. O arquivo pinta o fundo inteiro: em transição, desenha cada tela numa camada.

## 8. Erros comuns
- **Encher a tela.** Uma ideia só. Se precisa de duas, são duas telas.
- **Centralizar em y 960.** Fica atrás da interface do anúncio. O centro é 758.
- **Tudo com cartão.** Na Apple, o título fica solto no fundo e só o detalhe vai no cartão.
- **Sombra em cartão claro.** Branco sobre pergaminho já separa.
- **Raio interno igual ao externo.** Raio de dentro = raio de fora menos o recuo.
- **Latão em letra pequena no claro.** Não dá pra ler.

## 9. Como conferir
1. `python3 gera_layouts.py <Inter.ttf> <pasta> layouts.json` avisa se algum texto sair da área livre.
2. Vê o quadro com 200 px de largura. Se não lê, aumenta a letra ou corta palavra.
3. Conta as cores de destaque: uma.
