# Funções

Todas: `C.nome(ctx, opcoes, T)`. `x,y` é o canto de cima à esquerda em px, `u` é px por ponto. As que têm tamanho devolvem as medidas.

## botao

botao. k = pressao (0 solto, 1 apertado). estilo: cheio | suave | contorno | perigo. carregando: null ou 0..1 (volta do giro); textoCarregando troca o rotulo. Largura automatica se faltar w.

Opções: `carregando`, `cor`, `estilo`, `h`, `icone`, `k`, `r`, `tam`, `texto`, `textoCarregando`, `u`, `w`, `x`, `y`

## pilula

pilula. k = selecao (0 neutra, 1 na cor de acento)

Opções: `cor`, `h`, `icone`, `k`, `tam`, `texto`, `u`, `w`, `x`, `y`

## interruptor

interruptor. k = 0 desligado, 1 ligado. Trilho 64x28, botao 39x24, folga 2 (medido no HIG). Estica no meio do caminho.

Opções: `cor`, `k`, `u`, `x`, `y`

## slider

slider. k = valor. pega = 0..1 cresce o botao enquanto arrasta. y = centro do trilho. Devolve o ponto do botao pro cursor.

Opções: `cor`, `k`, `pega`, `rotulo`, `u`, `valor`, `w`, `x`, `y`

## segmentado

segmentado. itens de 2 a 5; k = posicao fracionada (0 = primeiro, 1 = segundo, 1.5 = entre 2o e 3o)

Opções: `h`, `itens`, `k`, `u`, `w`, `x`, `y`

## progresso

progresso em barra. k = 0..1. rotulo e valor opcionais em cima

Opções: `cor`, `h`, `k`, `rotulo`, `u`, `valor`, `w`, `x`, `y`

## progressoCircular

progressoCircular: um anel so (nunca tres concentricos). Trilho 32 pt, traco 5 (medido)

Opções: `cor`, `cx`, `cy`, `k`, `tam`, `u`

## giro

giro de espera: 8 tracos; k = volta (1 volta por segundo fica bom)

Opções: `cor`, `cx`, `cy`, `k`, `tam`

## estrelas

estrelas: so inteiras (o HIG proibe parcial). k = 0..1 acende uma por vez

Opções: `cor`, `k`, `n`, `nota`, `tam`, `u`, `vao`, `x`, `y`

## lista

lista agrupada. linhas: {titulo, detalhe, icone, cor, fim}. fim: 'seta' | 'check' | numero (interruptor 0..1). Linha 52 pt, margem 16, canto 26 (medido). k = entrada das linhas em sequencia. realce = {i, k}

Opções: `k`, `linha`, `linhas`, `realce`, `sombra`, `u`, `w`, `x`, `y`

## notificacao

notificacao. k = entrada vinda de cima (0 fora, 1 pousada; aceita mola). Altura sai do texto (ate 2 linhas).

Opções: `cor`, `dy`, `hora`, `icone`, `k`, `texto`, `titulo`, `u`, `w`, `x`, `y`

## widget

widget. tipo: 'numero' {rotulo, valor, nota} | 'barras' {rotulo, valor, barras:[0..1], destaque} | 'agenda' {rotulo, valor, itens:[{titulo,hora}]}. Tamanho padrao 158x158 pt, margem 16 (HIG). k = conteudo crescendo.

Opções: `barras`, `destaque`, `h`, `itens`, `k`, `nota`, `rotulo`, `sombra`, `tamValor`, `tipo`, `u`, `valor`, `w`, `x`, `y`

## janela

janela com barra. k = abertura (escala .94 -> 1). conteudo(ctx, x, y, w, h) ja recortado. ativa=0 apaga os controles.

Opções: `ativa`, `conteudo`, `controles`, `h`, `k`, `titulo`, `u`, `w`, `x`, `y`

## player

player. k = progresso do video. dur em s. tocando: 0 mostra play, 1 pausa (cruza no meio). controles: 0..1 opacidade dos controles. capa(ctx,x,y,w,h) desenha o quadro do video.

Opções: `capa`, `controles`, `dur`, `h`, `k`, `r`, `tamBotao`, `tocando`, `u`, `w`, `x`, `y`

## linhaDoTempo

linhaDoTempo de edicao. faixas: [{tipo:'video'|'som'|'legenda', clipes:[[ini, fim, rotulo?], ...]}], tempos 0..1. k = agulha; monta = 0..1 clipes entrando em sequencia (padrao 1).

Opções: `faixas`, `k`, `monta`, `u`, `w`, `x`, `y`

## calendario

calendario. ano, mes (1-12), marcados:[dias] acendem em sequencia com k; hoje = dia com contorno

Opções: `ano`, `hoje`, `k`, `marcados`, `mes`, `u`, `w`, `x`, `y`

## cartaoPreco

cartaoPreco. plano, preco (numero), periodo, itens[], botao, selo. k = conta o preco e acende os itens. pressao = clique no botao

Opções: `botao`, `itens`, `k`, `moeda`, `periodo`, `plano`, `preco`, `pressao`, `selo`, `u`, `w`, `x`, `y`

## folha

folha que sobe dentro de uma area (x,y,w,h). k = 0 escondida, 1 pousada (aceita mola). alt = altura; padrao 52% da area (medido). Escurece o fundo ate 20% (medido). conteudo(ctx, x, y, w, h).

Opções: `alt`, `conteudo`, `h`, `k`, `margem`, `r`, `titulo`, `u`, `w`, `x`, `y`

## busca

busca com digitacao. k = 0..1 escreve o texto letra a letra. piscar = segundos (cursor pisca so com a digitacao parada). foco 0..1 mostra o cursor. Proporcao 5.6:1 (medido).

Opções: `dica`, `foco`, `h`, `k`, `piscar`, `sombra`, `texto`, `u`, `w`, `x`, `y`

## cursorSeta

cursorSeta. (x,y) = ponta. k = clique (0 solto, 1 apertado). Seta original, sem haste.

Opções: `cor`, `k`, `tam`, `u`, `x`, `y`

## cursorMao

cursorMao de apontar. (x,y) = ponta do indicador. k = clique (o indicador encolhe)

Opções: `cor`, `k`, `tam`, `u`, `x`, `y`

## balaoChat

balaoChat. lado: 'eu' (direita, acento) | 'outro'. x = borda do lado dele. k = entrada (aceita mola). escreve 0..1 revela o texto

Opções: `cor`, `escreve`, `k`, `lado`, `max`, `tam`, `texto`, `u`, `x`, `y`

## celular

celular generico: moldura fina, sem recorte nem marca. w define tudo (proporcao 2.12). conteudo(ctx, x, y, w, h, u) recortado; u ja e a escala da tela.

Opções: `barra`, `conteudo`, `corBarra`, `h`, `hora`, `moldura`, `sombra`, `tela`, `w`, `x`, `y`

## avatares

avatares empilhados. itens: iniciais ('AB'), {iniciais, cor} ou {foto(ctx,x,y,tam)}. k = entram um por um. mais = texto final ('+40')

Opções: `borda`, `itens`, `k`, `mais`, `tam`, `u`, `x`, `y`

## botaoMensagem

botaoMensagem: balao quadradinho com telefone, desenho proprio (nao e o icone do WhatsApp). k = pressao. so_icone:true vira botao redondo

Opções: `cor`, `h`, `k`, `so_icone`, `texto`, `u`, `w`, `x`, `y`

## menu

menu. itens: textos ou {titulo, icone, perigo}. sel = indice com check. realce = {i,k}. k = abre do canto (origem 'direita'|'esquerda')

Opções: `itens`, `k`, `origem`, `realce`, `sel`, `u`, `w`, `x`, `y`

## alerta

alerta: titulo, texto e 2 botoes (principal a direita, regra do HIG). k = entrada. pressao = botao principal

Opções: `k`, `nao`, `pressao`, `sim`, `texto`, `titulo`, `u`, `w`, `x`, `y`

## barraDeAbas

barraDeAbas flutuante. itens {icone, titulo}; k = posicao fracionada da selecao

Opções: `h`, `itens`, `k`, `u`, `w`, `x`, `y`

## atividade

atividade ao vivo: cartao escuro com etapas. etapas ['Corte','Legenda','Entrega']; k = progresso geral

Opções: `cor`, `etapas`, `icone`, `k`, `texto`, `titulo`, `u`, `valor`, `w`, `x`, `y`

## Ajuda

- `mola(t, resposta, amort)`, `sai(k)`, `suave(k)`, `fase(k, a, b)`, `escalona(k, i, n, sobra)`, `mix(a, b, k)`.
- `entra(ctx, {k, dx, dy, escala, cx, cy, fimAlfa}, desenha)`: entrada pronta pra qualquer peça.
- `texto`, `quebra`, `mede`, `forma`, `superficie`, `sombra`, `selo`, `icone(ctx, nome, cx, cy, tam, cor)`.
- Ícones: check, seta, fechar, mais, lupa, play, pausa, filme, corte, calendario, relogio, legenda, som, casa, pasta, pessoa, mensagem, estrela, enviar, telefone.
