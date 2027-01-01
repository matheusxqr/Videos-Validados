---
name: apple-transicoes
description: Cardápio de 17 trocas de cena estilo Apple em Canvas 2D puro, função do tempo, com desfoque de movimento real. Tem empurrão vertical, cartão ou botão que vira a tela, zoom por dentro de uma letra, corte no movimento, elemento compartilhado, câmera entre cartões, claro vira escuro, dissolve com blur e clipe que abre na frase. Use ao ligar cenas em reel ou anúncio limpo, ou quando a troca está seca, repetida ou com cara de template.
---

# Transições estilo Apple

Código em `references/transicoes.js` (sem dependência, `window.TR` ou `require`). Exemplo de todas em `references/demo.js` e `demo.html`. Quadros em `assets/cardapio-1.png` a `cardapio-4.png`. Referências medidas: `assets/cartao-abre-apple-33ms.png` (Apple) e `assets/forma-corta-no-pico-33ms.jpg` (MahdiEdits).

## Regras
1. **Não repete.** Cada troca do vídeo usa um nome diferente do cardápio. Se faltar opção, muda eixo ou direção, e nunca duas parecidas seguidas.
2. **Escolhe pelo que as cenas têm em comum**, nesta ordem: mesma peça nas duas → `compartilhado`; um cartão, botão ou clipe que já é a cena seguinte em miniatura → `cartaoAbre`, `botaoAbre`, `clipeAbre`; mesma palavra → `palavraFica`; duas formas diferentes no mesmo lugar → `formaCorte`; mesmo layout → `inverte`; nada em comum → `empurraoY`, `corteMov`, `dissolve`.
3. **Uma forte pra cada duas discretas.** Fortes: `zoomLetra`, `cameraCartoes`, `clipeAbre`, `cartaoAbre`. Discretas: `corteMov`, `formaCorte`, `eixoZ`, `palavraFica`, `dissolve`, `inverte`.
4. **O movimento atravessa a troca.** A velocidade não zera nem inverte na emenda. Se a cena A saiu subindo, a B chega subindo.
5. **Texto lido primeiro.** A troca só começa depois de a frase ter ficado parada o bastante pra ler. Ela não come o tempo de leitura.
6. **Proibido:** bola ou bolinha, giro de tela, estilhaço, glitch, clarão, forma abstrata atravessando a tela.

## Cardápio
"Dura" é o valor padrão do código, escolhido por mim pra tela vertical cheia. "Base" é de onde veio, com o que foi medido no quadro, dito no vídeo ou escrito em documento.

| Nome | Dura | O que se vê | Quando usar | Base |
|---|---|---|---|---|
| `empurraoY` | 0,60 s | as duas cenas são uma folha que sobe 1920 px | padrão da marca: próxima ideia; combina com texto vertical | medido (Marketing Demons): viagem em 0,33 s, mais 0,25 s assentando; as duas cenas aparecem juntas no meio |
| `cobreX` | 0,55 s | B entra pela direita por cima; A recua 30% e escurece | passo seguinte, "avançar" | dito (WWDC24): a tela nova desliza da borda direita |
| `cartaoAbre` | 0,70 s | um cartão cresce até virar a cena | mostrar por dentro o que era miniatura | medido (Apple, WWDC24): cresce em 0,47 s na tela, conteúdo troca nos primeiros 0,20 s, sombra forte no meio do voo |
| `botaoAbre` | 0,75 s | botão aperta 0,10 s, a cor dele toma a tela | depois de um toque, chamada final | documento: botão que vira tela; aperto estimado |
| `clipeAbre` | 0,70 s | clipe no meio da frase empurra as palavras e vira a tela | "edita o teu [vídeo]" | medido (Apple): palavras 0,16 s, clipe 0,20 s |
| `zoomLetra` | 0,90 s | a câmera entra na haste de uma letra | revelar a marca; 1 vez por vídeo | estimado |
| `corteMov` | 0,50 s | A acelera, corta em 0,20 s, B freia | ritmo rápido, lista de benefícios | medido (Apple): 0,33 s acelera, corta em 1 quadro, 0,13 s assenta |
| `compartilhado` | 0,70 s | uma peça viaja, o resto troca | mesma peça com função nova | dito (WWDC24): os mesmos elementos continuam na tela |
| `cameraCartoes` | 1,00 s | recua pra 76%, anda, pousa | capítulos, "e tem mais" | dito (Marketing Demons): só posição e escala, um começo e um fim; tempo estimado |
| `inverte` | 0,65 s | borda reta sobe e tudo troca de cor | virada de tom: problema → solução | estimado |
| `dissolve` | 0,60 s | A desfoca 28 px, B foca | respiro, mudança de assunto calma | documento: a velha some antes de a nova aparecer |
| `folha` | 0,65 s | B sobe como folha; A encolhe 8% e escurece | detalhe por cima da ideia | medido (House of Mation): celular cobre em 0,6 s |
| `recuo` | 0,80 s | a cena inteira vira cartão dentro de outra | "isso aqui, no teu feed" | medido (VortexEdixx): o fundo liso era um cartão e recua até ~60% em 1 s; outro agente mediu cena virando janela em 0,26 s |
| `eixoZ` | 0,50 s | A cresce 10% e some, B vem de 90% | entrar num detalhe | documento: eixo Z, 0,30 s |
| `formaCorte` | 0,50 s | a forma velha estica 15% rumo à nova, corta em 0,20 s, a nova assenta | botão vira cartão, pílula vira janela | dito (MahdiEdits): 10 a 20% de cada lado, pico no corte; medido: 0,13 s antes, 0,20 s depois |
| `palavraFica` | 0,50 s | a palavra fica no centro e cresce até 115%, o fundo troca em 1 quadro | nome da marca, palavra-chave | dito (MahdiEdits): zoom de 115% com pico no corte; medido: cortes de 1 quadro na Apple |
| `escada` | 0,85 s | peças saem uma a uma, as novas vêm atrás (0,04 s entre elas) | listas e cartões | estimado |

## Uso
```js
// cena = (c, vis) => {}  desenha TUDO, fundo cheio incluído. vis (0 a 1) = quanto do conteúdo já aparece.
const INI = 4.2;
if (t < INI) cenaA(ctx, 1);
else if (t < INI + TR.dur('empurraoY')) TR.quadro(ctx, 'empurraoY', t - INI, cenaA, cenaB, { dir: 1 });
else cenaB(ctx, 1);
```
Opções de cada uma:
```js
empurraoY {dir:1|-1}   cobreX {dir:1|-1}   inverte {dir:1|-1}   dissolve {px:28}   folha {mesa:cor}   eixoZ {fundo:cor}
cartaoAbre {de:{x,y,w,h,r}}            // retângulo do cartão na cena A
botaoAbre  {de:{x,y,w,h,r}, cor}       // o fundo da cena B TEM que ser a mesma cor
clipeAbre  {de, antes(c), depois(c), eixo:'y'|'x'}   // cena A = só o fundo; a biblioteca desenha as palavras e o clipe
zoomLetra  {texto, fonte, x, y, p:[px,py], traco, fundo, resto(c,a)}  // p = meio de uma haste reta (l, n, t); fundo de B = cor da letra
corteMov   {eixo:'y'|'x'|'z', dir, fundo}   // A e B com o mesmo fundo
compartilhado {de, para, peca(c,R,k)}  // A e B desenhadas SEM a peça
recuo      {para:{x,y,w,h,r}}          // w:h = 9:16; a cena B já traz a miniatura de A nesse lugar
cameraCartoes {eixo:'x'|'y', dir, mesa}
palavraFica {palavra(c,lado), cx, cy, zoom:1.15}  // lado 0 = cor em A, 1 = em B; A e B SEM a palavra. Depois da troca, segue desenhando a palavra na escala zoom
formaCorte {de, para, pecaA(c,R), pecaB(c,R), estica:.15}  // A e B SEM a peça, mesmo fundo
escada     {fundo, itensA:[fn], itensB:[fn], passo:.04}
// todas: dur (s), obt (obturador), sub (subquadros)
```
Curva da viagem: `cubic-bezier(.65,0,.1,1)`. Crescimentos usam mola sem sobra: `1 - e^(-wt)(1 + wt)`, `w = 2π/0,5`.

Desfoque: média de 16 subquadros nas que andam rápido e 8 nas outras. `obt` 1/120 é o padrão (180 graus a 60 fps); 1/60 borra o dobro, mais macio, e foi o usado nas imagens de `assets/`. No pico, `empurraoY` anda 244 px por quadro (calculado), então com `obt` 1/60 usa `sub: 28`. Se a transição já é desenhada dentro de outro laço de subquadros, passa `sub: 1`, senão borra duas vezes.

## Ordem pronta pra anúncio de 45 s (sugestão)
abre com `clipeAbre` → `corteMov` → `inverte` (dor vira solução) → `compartilhado` → `escada` → `recuo` → `eixoZ` → `cameraCartoes` → `palavraFica` com a marca → `botaoAbre` na chamada.

## Erros comuns
- **Buraco preto ou branco:** a cena não pinta o fundo inteiro. Fundo sempre cheio, em qualquer `vis`.
- **Pulo no fim:** a cena B não está igual ao último quadro da troca. As entradas de texto de B têm que estar prontas, ou começar só depois.
- **Peça que some ou dobra em `compartilhado`, `formaCorte`, `palavraFica`:** antes e depois da troca quem desenha a peça és tu, em cima da cena. Se dobrou, ela foi desenhada também em A ou B.
- **Fantasma em corte:** subquadros dos dois lados misturados. A biblioteca já trava isso; não faz média por fora em volta do corte.
- **Cópias da letra em vez de borrão:** subquadros de menos. A distância entre dois subquadros tem que ficar abaixo de ~9 px; sobe `sub`.
- **Tudo com zoom:** no máximo duas trocas de crescer seguidas no vídeo inteiro.
- **Troca lenta:** acima de 1 s vira espera. Se precisa de calma, deixa a cena parada mais tempo.

## Como conferir
1. Tira 10 quadros por troca (0% a 100%) e olha lado a lado: `folha(['empurraoY'], 10)` no `demo.html`, servido por um servidor local.
2. O quadro de 0% tem que ser igual à cena A e o de 100% igual à cena B.
3. Vê o quadro de 40 a 60%: dá pra entender de onde veio e pra onde vai? Se tem dois textos legíveis um em cima do outro, atrasa o de B.
4. Lista os nomes usados no vídeo. Nome repetido, troca.
5. Assiste em tamanho de celular, com som. O pico do som cai no pico da velocidade: a 39% de `empurraoY` (0,24 s) e no corte em `corteMov`.
