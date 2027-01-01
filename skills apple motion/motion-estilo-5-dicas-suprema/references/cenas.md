# Catálogo das cenas da v1

Código em `assets/projeto-v1/src/cenas1.js`, `cenas2.js`, `cenas3.js`; montagem em `main.js`. Folha com as imagens: `assets/folha-v1.jpg` (um quadro a cada 1,5 s, da esquerda pra direita). Tempos em segundos no relógio da v1.

| Cena | Tempo | O que acontece | Serve pra dizer |
|---|---|---|---|
| `cena1` | 0 a 2,13 | avião vira bolinha, quica nas letras do título e risca o sublinhado; sai por cima | pergunta ou dor de abertura |
| `cena2` | 1,95 a 3,56 | pílula colorida entra da esquerda, pílula branca da direita, a bola do botão cresce e engole a tela | resposta curta, "pro seu negócio?" |
| `cena3` | 3,56 a 4,93 | tela de cor com faixas de luz que giram e viram um cartão escuro com barra e check | autoria, "feito por" |
| `cena4` | 4,93 a 7,3 | a tela encolhe num ícone com órbita de ícones | marca, promessa, "cinco regras" |
| `cena5` | 6,9 a 9,1 | cor sobe com arco, objeto central com anéis fecha com batida | garantia, qualidade, "a mais importante" |
| `cena6` | 9,1 a 11,48 | a tela encolhe num disco à esquerda, palavra grande ao lado | item numerado, preço |
| `cena7` | 11,1 a 13,01 | cartão com gráfico que se desenha | dado, resultado, evolução |
| `cena8` | 12,82 a 14,99 | bolinha dispara no trilho e freia deixando rastros, pílula de confirmação | prazo, velocidade, antes e depois |
| `cena9` a `cena11` | 14,7 a 21,5 | painel escuro varre, palavra voa com borrão, chave liga o efeito | comparação com e sem |
| `cena12` | 21,3 a 23,6 | duas pílulas se encaixam uma na outra | duas coisas que se juntam |
| `cena13` | 23,6 a 25,6 | lista que desliza item por item, cada um com encaixe | tipos, itens, passos |
| `cena14` | 25,5 a 27,5 | cor com esferas e linha de batimento | continuidade, "nunca para" |
| `cena15` a `cena17` | 27,4 a 32,9 | palavra amassa e estica, bola quica e entorta um cartão | peso, impacto |
| `cena18` | 32,7 a 34,8 | tela de cor, cadeado abre, palavra gigante cai em escala | revelação da palavra principal |
| `cena19` | 34,6 a 36,8 | a tela encolhe num disco com onda | som, ritmo |
| `cena20`, `cena21` | 36,7 a 44,5 | bola quicando sem som e com som; clique no play; escuro engole a tela | demonstração com silêncio |
| `cena22` | 44,3 a 47 | noite, linha pontilhada ganha vida; sai por cima | frase dramática |
| `cena23` | 46,9 a 48,2 | duas setas espremem a pílula | encurtar, apertar, "não perca tempo" |
| `cena24` | 48,1 a 51,4 | pasta solta ícones | pacote, kit |
| `cena25` | 51,3 a 53,2 | fileiras inclinadas de cartões correndo em sentidos opostos e um contador que sobe no meio | portfólio (troca os cartões por vídeos), quantidade, "tudo isso fomos nós" |
| `cena26` | 53,2 a 56,8 | cartão de arquivo, lista marcada, terminal | processo, entrega |
| `cena27` | 56,5 a 59,88 | painel de conversa, toque, mensagem vai e volta, tudo cai e o avião volta ao começo | chamada pra ação e emenda com o início |

## Transições da v1 (com a função)

| Transição | Janela | Função |
|---|---|---|
| Sobe e sai por cima | 0,18 s | posição em `trilha`, 1280 px |
| Bola engole a tela (íris) | 0,29 s | `iris` em `assets/exemplo-marca/reel.js` |
| Tela encolhe em ícone, disco ou selo | 0,38 a 0,46 s | `encolheCena` + `encolheK` |
| Cor sobe com arco | 0,38 s | `entraCena(..., 'baixo', 0, {arco: 46, par: 0})` |
| Painel varre de lado | 0,287 s | `entraCena(..., 'dir', 60, {par: 0})` com `E.varre` |
| Sai de lado desfocando | 0,35 s | `saiLado` ou `trilha` com `camada({b})` |
| Tudo cai e o começo volta | 0,3 s caindo, 0,38 s subindo | fim da `cena27` |

Não repete a mesma transição duas vezes seguidas. A ordem que funciona: sai por cima, íris, encolhe, sobe com arco, encolhe, sai de lado, íris, encolhe, varre, sai por cima, desfoca, cai.
