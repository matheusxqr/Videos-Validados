# Motor do projeto

`window.renderFrame(t)` desenha o instante `t` no canvas `#c`. `window.READY` libera o render, `window.ERR` guarda o erro. Desenho em 720x1280, saída multiplicada por 1,5.

## engine.js
| Função | Uso |
|---|---|
| `P(t, a, b, curva)` | progresso 0 a 1 entre dois instantes |
| `inv(a, b, t)`, `lerp`, `clamp` | base |
| `E.*` | curvas; `E.varre`, `E.traca`, `E.encolhe` foram ajustadas ao reel; `bz(x1,y1,x2,y2)` cria outra |
| `mola(t, hz, amort)` | 0 a 1 com mola; `amort` .5 passa do ponto, 1 não passa |
| `treme(t, hz, queda)` | vibração que morre |
| `trilha([[t, v, curva?], ...], t)` | quadros-chave; `v` pode ser lista; sem curva passa liso pelos pontos |
| `camada(fn, {b, a})` | desenha com desfoque `b` e opacidade `a` |
| `G(fn, {x, y, s, sx, sy, r, cx, cy, a})` | grupo transformado em torno de `cx, cy` |
| `T(t, texto, x0, x1, base, {de, ate, tema, ent, sai, amp, esc})` | texto que cabe exatamente entre `x0` e `x1`; `**destaque**` |
| `cantos` + `quad` / `cartao` | caixa com giro e falso 3D |
| `fundo('luz' / 'azul' / 'noite')` | fundos em cache |
| `sombra`, `semSombra`, `lg`, `rg`, `brilho` | sombra, degradês, luz na borda |

`T`: `tema` acompanha o fundo. `ent` pode ser `cai`, `sobe`, `esq`, `dir`, `foco`, `nada`. `esc` é o atraso entre letras em segundos. `amp` reduz o salto (use .1 a .3 em texto pequeno).

## pecas.js e ajuda.js
`pilula`, `pilulaBranca`, `bola`, `bolaSeta`, `cartao`, `neu`, `icone(nome, x, y, r, {cor, w, k})`, `mao`, `aviao`, `cadeado`, `arcos`, `anel`, `disco`, `onda`, `pincel`, `encolheCena`, `entraCena`, `pop`, `selo`, `num`, `letrasSoltas`, `saiLado`, `encolheK`. Ícones em `ICO`.

## Montagem
`cena(inicio, fim, fn)` empilha: a última registrada fica na frente. Sobrepõe a cena nova sobre a velha por 100 a 300 ms.

`MB = [[inicio, fim, subquadros]]` liga a média de subquadros do quadro inteiro dentro de 1/60 s. 4 a 6 pra movimento médio, 8 a 12 pra troca de cena, 20 a 24 só pra explosão de tela. Cada subquadro custa um desenho inteiro.

## Armadilhas já pagas
- Contador ou texto que troca dentro de uma janela `MB` sai fantasma. Usa `window.TQ` (tempo do quadro) pra escolher o valor.
- Subquadros de menos viram cópias visíveis. Sobe o número ou desenha um rastro em degradê.
- Rastro longo de luz não é desfoque de movimento: desenha com degradê.
- `X.filter` com desfoque grande em 1080p é lento. `camada` já reduz a resolução acima de 7 px.
- Fonte precisa ser local. O motor espera a fonte carregar antes de liberar.
- Ao cancelar um render, mata também os processos filhos do Chrome e do ffmpeg.
- `ffmpeg` da VPS não tem `drawtext`: texto se desenha no canvas.
