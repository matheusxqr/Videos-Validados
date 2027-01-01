# API da apple.js
Tempo em segundos, medidas em px. `t` é sempre absoluto na cena, menos em `morph` e `mola().valor`, que contam do começo do movimento.

## Movimento
| função | devolve |
|---|---|
| `mola({duration,bounce})`, `mola({response,dampingFraction})`, `mola({mass,stiffness,damping})` | objeto com `valor(t,de,para,v0)`, `velocidade(...)`, `assenta(eps)`, `passagem()` |
| `suave(d,extra)`, `vivo(d,extra)`, `saltitante(d,extra)` | `.smooth`, `.snappy`, `.bouncy` com duração e bounce extra |
| `molas` | `smooth`, `snappy`, `bouncy`, `padraoAntigo`, `semImpulso`, `comImpulso` |
| `trilha(t, inicio, [[t0, alvo, mola?], ...], mola)` | valor que troca de alvo e mantém a velocidade |
| `caminho(t, [[t0,x,y,mola?], ...], mola)` | `{x,y}` do cursor |
| `projeta(pxPorSegundo, taxa)` | distância extra do arremesso |
| `bezier(x1,y1,x2,y2)`, `curva.*` | função de 0..1: `entra sai entraSai apple appleSai appleSuave appleMenu linear` |
| `fase(t, inicio, duracao)`, `limita`, `mistura` | 0..1, corte, interpolação |
| `aperto(t, tp, {fundo, segura})` | escala do botão |
| `paralaxe(p, d)` | `{y, alfa}` |

## Desfoque de movimento
`subquadros(ctx, t, (c, tt) => desenha, {n, percurso, caixa, nMax, obturador, fps})`. Tira a média de vários instantes dentro do obturador (180 graus, 1/120 s a 60 fps). Com `percurso`, escolhe sozinho de 4 a 24 instantes e pula quando está parado. Desenha em `c`, não em `ctx`. Padrão global em `Apple.config.obturador` e `Apple.config.fps`.

## Texto e números
| função | opções principais |
|---|---|
| `texto(ctx, str, x, y, t, o)` | `tamanho peso fonte cor cores alinha larguraMax entrelinha tracking entrada em sai saidaPara por de dist mola passo desfoque mascara semBorrao`. `y` é a linha de base da 1ª linha. Devolve `{w,h,esq,topo,fim}` |
| `mede(ctx, str, o)` | posição de cada pedaço, sem desenhar |
| `numeros(ctx, [[t0,'10'],[t1,'20']], x, y, t, o)` | só troca a casa que mudou |
| `rolo(ctx, valor, x, y, o)` | odômetro; `casas`, `milhar` |

`por`: `palavra`, `letra`, `linha`, `tudo`. `de`: `baixo`, `cima`. `mascara: true` corta o texto na própria linha.

## Formas e interface
| função | nota |
|---|---|
| `squircle(ctx,x,y,w,h,r,{suave,junta})` | só monta o caminho; `r` aceita `[se,sd,id,ie]` |
| `sombra(ctx, caminho, {nivel,cor,alfa,camadas})` | `baixa`, `media`, `alta` ou 0..1 |
| `cartao(ctx,{x,y,w,h,r},{nivel,fundo,borda,alfa,conteudo})` | conteúdo cortado na forma |
| `morph(t,A,B,{molaPos,molaTam,atrasoTam})` | `{x,y,w,h,r,p,saida,entrada}` |
| `pilula(ctx,texto,cx,cy,{tamanho,fundo,cor,escala,icone,w,h})` | posição é o centro |
| `janela(ctx,q,{titulo,barra,botoes,conteudo})` | `conteudo(c, area)` |
| `cursor(ctx,x,y,{tamanho,escala,tipo})` | ponta em (x,y); `seta` ou `cruz` |
| `arrasta(t,de,ate,{em,dur,r})` | `{q,cursor,p,pronto}`, só calcula |
| `tracejado(ctx,q,t,{traco,marcha,fundo})` | `marcha` em px/s; 0 fica parado |
| `desfoqueProgressivo(ctx,q,{raio,para,camadas,tinta})` | lê o que já está na tela |
| `vidro(ctx,q,{raio,saturacao,tinta,luz})` | sem refração |
