# Overlap e fluidez (dica 3 do reel), mais composição e direção de arte

Marcas usadas: **[F n]** vem da fonte n (seção 9), **[M]** medi no reel, **[O]** opinião minha, ponto de partida para testar.
Medidas em px estão a **1080x1920** (o reel é 720x1280; multipliquei por 1,5 onde converti). "q" é quadro a 30 fps.

## 1. A essência em 5 linhas

- Amador anima uma coisa, espera parar, anima a próxima; a tela morre nos intervalos.
- Premium começa a próxima enquanto a anterior ainda assenta: atrasos curtos em vez de filas.
- A troca de cena é um movimento só, em que algo da cena velha carrega o olho até a nova.
- Sempre há um foco em movimento forte e um resto quase imperceptível (deriva, respiração, parallax).
- Fluidez não é quantidade: o reel move muito, mas apresenta uma ideia por vez, casada com a fala [M].

## 2. Fundamentos

**Os princípios de animação**
- Follow through: partes continuam depois que o corpo para. Overlapping action: tempos deslocados entre corpo e partes. Drag: a parte sai atrasada [F1, F2].
- Na parada, a ponta passa mais longe e volta; quanto mais arrasto, mais leve parece o objeto [F3].
- A ponta nunca lidera; partes rígidas e simultâneas parecem duras; a amplitude acompanha a força [F2].
- "Moving hold": quem está parado ainda se mexe um pouco, senão fica sem vida [F1].
- Ação secundária apoia a principal e não pode roubar a atenção; se precisa ser notada, dê um tempo próprio a ela [F1, F4].
- Staging: uma ideia clara por vez [F1].
- Em motion de interface, "offset & delay" é a aplicação direta: o atraso mostra relação e hierarquia [F5].

**Percepção**
- O começo de um movimento captura a atenção (Abrams e Christ, 2003; li só a citação, não o artigo) [F6]. Movimento na periferia puxa o olho mesmo sem querer [F7]. Consequência [O]: dois inícios fortes ao mesmo tempo competem; o ambiente tem de ser lento e contínuo, sem arranques.
- Stagger **não** melhora o rastreio de vários objetos: o efeito medido foi nulo ou negativo, porque se perde o "movem juntos" e a previsibilidade [F8]. Use stagger para ordem de leitura e sensação de vida; quando o olho precisa seguir itens que mudam de lugar, mova o grupo junto.
- Não espere um item terminar para começar o próximo; um só caminho de foco; poucas coisas se movendo de forma independente [F9, F10].
- Trocas com fade: esconda a mistura no pico de velocidade; no "fade through" o que sai some antes de o novo aparecer [F11].
- Entrada desacelera, saída acelera, saída é mais curta (cartão 300 ms entra, 250 sai) [F12, F13].
- Continuidade de velocidade é o que faz um movimento parecer físico; mola preserva posição e velocidade quando o alvo muda [F14].

**Leitura e fala**
- Legenda confortável: 160 a 180 palavras por minuto, cerca de 0,33 a 0,375 s por palavra; aparecer junto com o começo da fala [F15]. Isso vale para legenda; título de 2 a 5 palavras já narrado pode ser mais rápido [O].
- TikTok recomenda gancho, proposta nos primeiros 3 s, prioridade aos primeiros 6 s, chamada para ação no fim, som, 9:16 e conteúdo dentro da área segura [F16].

## 3. Receitas com números

### 3.1 Curvas e molas

| nome no código | cubic-bezier | uso |
|---|---|---|
| `EASE.entra` | 0.16, 1, 0.3, 1 | tudo que chega [O] |
| `EASE.sai` | 0.55, 0, 1, 0.45 | tudo que sai [O] |
| `EASE.move` | 0.65, 0, 0.35, 1 | de A a B, câmera, morph [O] |
| `EASE.passa` | 0.34, 1.4, 0.64, 1 | selo, pill, bola [O] |
| mola | duração 0,6 s, bounce 0,2 | exemplo da Apple; bounce 0 é o padrão seguro [F14] |

Molas e curvas com fonte mais completas estão no módulo `easing.js` da skill "Dica 1: easing".

### 3.2 Por tipo de elemento

| elemento | entrada ms (q30 / q60) | saída ms (q30 / q60) | stagger ms | amplitude | curva | base |
|---|---|---|---|---|---|---|
| letra | 170 (5 / 10) | bloco inteiro | 20 (17 a 27) | sobe 28 px, blur 10 px | entra | [M] tempos; px [O] |
| palavra | 270 (8 / 16) | bloco, 200 (6 / 12) | 90, ou tempo da fala | sobe 32 px, escala 0,96 | entra | [O], fala [M] |
| item de lista | 400 (12 / 24) | 200 a 270 | 230 a 300 | vem 500 px de lado | entra | [M] |
| conteúdo de cartão | 350 (11 / 21) | junto do cartão | 70, começa 120 após o cartão | 40 px | entra | [O] |
| tabela ou grade densa | 200 a 300 | 150 a 200 | 20, total até 500 | 8 a 16 px | entra | [F17] |
| ícone ou selo | 300 (9 / 18) | 200 (6 / 12) | 50 a 100 | escala 0 a 1 passando 1,08 | passa | [O] |
| barra, slider, gráfico | 300 a 600 (9 a 18 / 18 a 36) | junto | 70 | enche depois que o item chegou | move | [M] 330 ms no slider |
| câmera (pan ou push) | 230 a 270 (7 a 8 / 14 a 16) | é o mesmo movimento | nenhum | 1 tela inteira | move | [M] |
| painel que sobe | 270 a 300 (8 a 9 / 16 a 18) | antiga recua 6% | nenhum | 1 tela | entra | [M] tempo |
| wipe ou portal | 300 a 330 (9 a 10 / 18 a 20) | 100 a 130 de antecipação | nenhum | raio até o canto mais longe | move | [M] |
| cena encolhe e vira ícone | 200 a 330 (6 a 10 / 12 a 20) | é a própria saída | nenhum | tela até o retângulo do ícone | move | [M] |

Referências de stagger de bibliotecas: Motion usa 30 ms por caractere, 40 ms por palavra, 50 ms do centro [F18]; GSAP mostra 40 a 50 ms por caractere com duração 0,7 a 1 s [F19]; Material 1 diz no máximo 20 ms entre itens [F9]; Carbon, 20 ms com total até 500 ms [F17]. O reel usa 20 ms por letra, mas 230 a 300 ms por linha de lista porque cada linha é uma ideia narrada ou lida [M, interpretação O].

**Regra do total** [O, apoiada em F17]: `passo = min(passo_desejado, total / (n - 1))`, com total de 0,5 a 0,6 s. É o que `stagger()` faz.

### 3.3 Sobreposição entre saída e entrada

| transição | duração (q30) | quadros com as duas cenas [M] | quando usar |
|---|---|---|---|
| texto sobe e desfoca, novo entra | 6 a 8 | 3 a 6 | entre ideias da mesma cena [O] |
| cartão entra com o texto ainda cheio | 9 a 10 | 9 a 10 (a maior do reel) | quando o novo cobre o velho |
| pan (câmera) | 7 a 8 | 4 a 6 | tópicos irmãos |
| painel escuro sobe ou entra de lado | 8 a 10 | 3 a 4 | começo de um bloco numerado |
| wipe de cor | 9 a 10 | 2 a 3 | mudança de assunto |
| encolhe e vira selo "1", "2", "3", "4" | 10 | a transição toda | entrada de capítulo |
| zoom com blur | 4 a 5 | 3 | corte seco disfarçado |
| objeto passa (bola) e o novo nasce atrás | 8 a 10 | 6 a 8 | ligar duas ideias pelo mesmo objeto |

**Valor padrão** [O, a partir de M]: sobreposição de 4 q (133 ms), saída de 8 q, entrada de 10 q.

### 3.4 Transições que se encadeiam

- **Match cut**: combine forma ou direção dos dois lados; o movimento que termina a cena A começa a B. Exemplo de oficina: escala de 100 a 105% antes e depois do corte, com velocidade máxima no corte; o autor avisa que 5% já pode ser demais [F20]. No código: `corteZoom` (força 0,18 para corte energético [O]; use 0,05 para sutil [F20]).
- **Elemento compartilhado**: o reel transforma o ponto azul da curva no botão do slider (12,77 a 13,03 s) e a pasta no cartão da cena seguinte (51,10 a 51,43 s) [M]. No código: `morph`.
- **Container transform**: o retângulo vai de A a B; conteúdo velho some cedo (35%), novo aparece depois [F11, F21].
- **Portal**: a forma na cor da cena nova antecipa (encolhe 18%) e cobre a tela. No reel, a seta vira bola, incha e cobre em 8 q (3,27 a 3,57 s) [M].
- **Câmera contínua**: mesma direção em cenas seguidas, como se fosse um mural grande [O].
- Regra de fade: entrada de 92% para 100% de escala junto com a opacidade [F21].
- Em Remotion, transição **sobrepõe** as duas cenas e encurta o total; contabilize isso no cronograma [F22].

### 3.5 Movimento ambiente

| camada | velocidade de pico (px/s a 1080) | período | blur | base |
|---|---|---|---|---|
| foco (cartão parado) | ~9 | 4,5 s | 0 | [M] cartão andou 9 px em 0,87 s |
| fundo | ~26 | 9 s | 0 | [O] |
| frente desfocada (esferas) | 75 a 95 | 5 s | 8 px | [M] 75 px/s |
| zoom lento em texto parado | 1 a 3% por segundo | contínuo | 0 | [M] de -1,6% a +3% em 0,4 a 0,5 s nos trechos mais fortes; o padrão 2,5%/s é [O] |
| respiração de escala | amplitude 1,2% | 3,2 s | 0 | [O] |

Razão medida entre frente e cartão: perto de 8 para 1, com as esferas andando em sentidos opostos [M]. Texto sendo lido quase não anda: "comenta SFX" derivou 6 px em 1,6 s [M].

### 3.6 Ritmo, densidade e estrutura do reel

- Densidade [M]: picos de movimento a cada 0,55 s (mediana), no máximo 1,33 s; na cena do tema, cerca de 3,3 eventos por segundo (20 em 6,1 s).
- Cena [M]: cerca de 26 trocas em 59,8 s, mediana de 2,0 s por cena. A maior é a demonstração "sem som, com som" (36,57 a 44,1 s).
- Alvo para o motor [O, apoiado em M]: 1,5 a 3 eventos por segundo, nenhum buraco acima de 0,8 s, um foco forte por vez.
- Fala [M, transcrição por segmento, erro de ±0,2 s]: a troca começa de 0 a 0,3 s **antes** da frase, e a tipografia pousa nas palavras faladas. Exemplos: troca 9,13 e fala 9,44; 12,80 e 13,02; 25,33 e 25,6; 56,63 e 56,76.
- Estrutura [M + F16]: gancho com a dor em uma frase (0 a 3,4 s), promessa com número (3,4 a 9 s, "5 regras, a última é a mais importante"), 5 blocos numerados de 4 a 14 s (9,3 a 46,8 s), oferta (47 a 56,8 s), chamada com palavra para comentar (56,8 a 59,2 s), loop.
- Cada bloco [M]: selo com número, nome do conceito grande, demonstração visual, frase de efeito ("assim a tela nunca morre").
- Loop [M]: o avião de papel sai no fim e continua o voo no quadro 0; os últimos quadros já remontam o título de abertura. A diferença entre o último e o primeiro quadro é 1,43 contra 1,27 de um passo normal, ou seja, a emenda não aparece. Receita: tudo que é ambiente usa período divisor da duração (`periodoDeLoop`), e o objeto do loop segue uma trajetória em `t mod L`.

### 3.7 Composição e direção de arte (medido no reel)

- **Cores** [M]: fundo claro `#EFF3F7` no centro e `#DBE1E9` nos cantos (vinheta leve); azul em degradê `#3B93FD` (alto direito) → `#247AF7` → `#062BAE` (baixo esquerdo); escuro `#030819` com brilho `#0C2C70`; texto `#0F1B43`; destaque `#1D62E6` (no escuro, azul claro).
- **Alternância** [M]: claro, azul e escuro se revezam; a mudança de fundo marca o capítulo.
- **Tamanho e vazio** [M]: nas cenas claras o conteúdo pinta só 3 a 10% dos pixels; a largura útil é 65 a 80% (linhas de texto até ~83%); o centro do bloco fica em 42 a 48% da altura; os 30 a 35% de baixo ficam quase vazios, o que também livra a interface do app [O].
- **Tipografia** [M]: sem serifa geométrica, peso forte, frases curtas, **uma** palavra em azul por linha. "comenta SFX" tem caixa de ~4,3% da altura (~83 px a 1920); um bloco de duas linhas ocupa 14% da altura e 74% da largura.
- **Sombra** [F23 + M]: luz única; deslocamento vertical maior que o horizontal; quanto mais alto o objeto, maior deslocamento e blur e menor opacidade; várias camadas; sombra tingida com o matiz do fundo. `ARTE.sombra` traz 3 camadas [O].
- **Vidro** [M]: cartão translúcido com borda clara fina sobre azul, com esferas desfocadas na frente dando profundidade.
- **Profundidade** [M]: três planos (fundo com brilho, cartão nítido, esferas grandes desfocadas).

## 4. Código

Arquivo: `../scripts/overlap.js` (módulo ES, sem dependências, função pura de `t`). Teste: `node overlap.test.mjs` dentro de `scripts/` (11 testes passam em Node 22; o desenho no Canvas foi testado só com contexto falso, **não renderizei pixels**).

| bloco | funções |
|---|---|
| atrasos | `stagger`, `staggerGrade` |
| cronograma | `cronograma`, `cenasEm`, `auditar`, `trechosParados` |
| texto | `textoPorLetra`, `textoPorPalavra`, `temposDeSegmento`, `saidaTexto`, `tempoLeitura`, `desenharTexto` |
| secundário | `seguir`, `cadeia`, `assentar`, `arrasto`, `cartaoComFilhos` |
| ambiente | `respirar`, `flutuar`, `orbitar`, `empurrao`, `parallax`, `periodoDeLoop`, `tempoEmLoop` |
| foco | `focoEm`, `estiloFoco` |
| transições | `transicao`, `desenharTransicao`: `empurrar`, `painel`, `portal`, `encolher`, `morph`, `corteZoom`, `sobeDesfoca` |
| arte | `ARTE`, `comSombra` |

```js
import * as o from './overlap.js';

const plano = o.cronograma([{ id: 'gancho', inicio: 0 }, { id: 'regra1', inicio: 9.44 }], 14);
const eventos = o.stagger(4, { passo: 0.25, total: 1, t0: 10 });   // linhas da lista

function quadro(ctx, t) {
  for (const c of o.cenasEm(plano, t)) desenharCena[c.id](ctx, c.local, c.pe, c.ps);
  ctx.font = '700 96px Inter';
  o.desenharTexto(ctx, o.textoPorLetra(t, 'a tela nunca morre', { t0: 25.7 }), 540, 860, { destaque: { 2: '#1D62E6' } });
}
// troca isolada: a partir de 25,33 s, portal azul saindo de um botão
const tr = o.transicao('portal', t, { inicio: 25.33, dur: 0.33, x: 540, y: 1300 });
o.desenharTransicao(ctx, tr, cenaVelha, cenaNova, { cor: '#247AF7' });
```

Notas de integração:
- `cenasEm` devolve a mais antiga primeiro; desenhe nessa ordem para a nova cobrir a velha.
- `blur` usa `ctx.filter`, que é caro e não existe em todo navegador; para muitas letras, desfoque o bloco inteiro num canvas auxiliar [O].
- `easing.js` tem `staggered` e `letterIn` equivalentes; escolha um dos dois para texto, não misture.
- `temposDeSegmento` é estimativa por tamanho de palavra. Para sincronia fina, passe tempos reais por palavra em `textoPorPalavra({ tempos })`.
- Os pesos de `focoEm` servem para escala e opacidade (`estiloFoco`); não esmaeça texto que ainda está sendo lido.

## 5. O que o reel faz, quadro a quadro [M]

**Vídeo inteiro (1793 quadros).** No máximo 3 quadros seguidos quase idênticos (diferença média < 0,05). A maior espera visual é de 15 quadros com menos de 0,5% dos pixels mudando (27,67 a 28,17 s). 90,5% dos quadros têm diferença média ≥ 0,3; mediana 1,27. Ou seja: a tela nunca fica parada por meio segundo inteiro.

**Trocas de cena.** (início e fim em segundos; "ovl" é quantos quadros a nova aparece antes de a antiga sumir)

| s | o que acontece | ovl |
|---|---|---|
| 1,90 a 2,17 | texto sobe e desfoca, pill nova em 2,10, letras a partir de 2,17 | ~3 |
| 3,27 a 3,57 | seta vira bola, incha (3,27 a 3,37), cobre a tela; ícone fantasma em 3,43 | ~3 |
| 4,30 a 5,03 | ícone vira cartão; letras 4,30; slider 4,50 a 4,83; check 4,90 | contínuo |
| 5,00 a 5,17 | cena azul encolhe até o ícone "5" | 6 q de transição |
| 6,93 a 7,20 | wipe azul de baixo; cadeado em 7,07 | 2 a 3 |
| 9,13 a 9,47 | cena encolhe no selo "1", pulso em 9,43 | 10 q de transição |
| 11,13 a 11,43 | cartão entra com "easing" ainda cheio | 9 a 10 |
| 12,77 a 13,03 | câmera sobe; ponto da curva vira botão do slider | 4 a 5 |
| 14,73 a 14,97 | painel escuro da direita, selo "2" em 14,87 | 3 |
| 16,67 a 16,87 | pan | 4 |
| 18,57 a 19,10 | ícone sai riscando, texto sobe com blur | ~6 |
| 21,23 a 21,50 | painel escuro sobe, selo "3" em 21,40 | 3 |
| 23,47 a 23,67 | pan | 5 |
| 25,33 a 25,67 | wipe azul de baixo; bolas 25,37, vidro 25,50 | 3 |
| 27,33 a 27,67 | cena encolhe no selo "4" | 10 q de transição |
| 29,60 a 29,87 | bola entra enquanto o texto sai com blur | ~8 |
| 31,23 a 31,47 | cartão novo nasce atrás da bola | 6 a 7 |
| 32,50 a 32,87 | bola achata (antecipação até 32,67), vira fundo azul; ícone 32,83 | contínuo |
| 34,47 a 34,77 | cena encolhe num botão de áudio | 10 q de transição |
| 36,57 a 36,70 | zoom com blur; nova em 36,63 | 3 |
| 43,83 a 44,37 | cartões colapsam em bola, escurece, bola vira fundo | contínuo |
| 46,83 a 47,10 | painel sobe, pill em 46,97 | 4 |
| 51,10 a 51,43 | pasta vira retângulo, que vira a cena com contador até +100 | 9 q de transição |
| 53,07 a 53,30 | cena encolhe no cartão "CLAUDE.md" | contínuo |
| 56,63 a 56,87 | pan | 6 |
| 59,13 a 59,50 | saída com blur para baixo; o avião fica | loop |

**Cena do tema, 21,3 a 27,4 s.** 21,23 painel; 21,40 selo; 21,53 arcos do anel; 22,15 pill "over" vem da esquerda; 22,45 "lap" vem da direita (+9 q), passando por cima da primeira; 22,83 "sobreposição" (+11 q); 23,47 saída; 23,50 título; linhas firmes em 23,77, 24,00, 24,30, 24,57 (passo de 7 a 9 q), cada uma com ~12 q de entrada e um fantasma antes; 24,40 "do outro parar" junto da fala; sliders ainda mexem até ~25,1; 25,33 wipe e bolas; 25,50 vidro; 25,73 "a tela"; 26,15 a 26,50 "nunca morre"; 26,35 a 26,80 linha de batimento desenhando; 27,33 encolhe.

**Letras.** Atraso por letra: "o desfoque" 0,55 q, "a curva de velocidade" 0,65, "5 sound effects" 0,6, "um entra antes" 0,5, "não tem vida" 0,8. Ou seja, 17 a 27 ms. Cada letra leva 4 a 6 q (130 a 200 ms) para subir de 20% a 85% de opacidade. Sem pausa extra entre palavras.

**Ambiente, 26,4 a 27,3 s.** Esferas andam 63 a 69 px em 0,87 s (cerca de 75 px/s), cartão ~9 px com leve inclinação 3D.

## 6. Erros que dão cara de amador ou de IA

| erro | correção |
|---|---|
| Tudo entra junto no quadro 0 da cena | Contêiner, depois título, depois detalhes (`cartaoComFilhos`) |
| Fila: cada coisa espera a anterior parar | Próxima começa entre 30 e 70% da anterior [O] |
| Stagger longo em lista grande, último item chega atrasado | Teto de total 0,5 s [F17] |
| Mesmo atraso em tudo, ritmo de metrônomo | Passo curto dentro do grupo, passo longo entre ideias [M] |
| Fade cruzado com dois textos legíveis um sobre o outro | Fade through, ou esconder no pico de velocidade [F11] |
| Tela vazia entre cenas | Sobreposição de 4 q; `cenasEm` nunca devolve lista vazia |
| Ambiente rápido ou com arrancos disputando com o texto | Senoide lenta; texto parado anda no máximo poucos px/s [M, F7] |
| Tudo flutuando igual | Três camadas com velocidades e fases diferentes |
| Salto no loop | Períodos divisores da duração, trajetória em `t mod L` |
| Quica em tudo | Overshoot só em selo, pill e bola; texto longo sem quique [O] |
| Saída tão lenta quanto a entrada | Saída 20 a 30% mais curta [F12, F13] |
| Letra por letra em parágrafo | Letra só em título curto; texto longo por palavra ou linha [O] |
| Animação adiantada ou atrasada em relação à voz | Tipografia pousa na palavra; a troca começa antes [M, F15] |
| Enfeite (confete, partícula) sobre palavra ainda sendo lida | Disparar depois da leitura ou atrás do texto [O] |

## 7. Checklist de revisão

1. Em nenhum trecho de 0,5 s todos os quadros são iguais (`trechosParados` sobre as diferenças do render).
2. Nenhum intervalo acima de 0,8 s sem evento novo (`auditar`).
3. Em toda troca existe ao menos 1 quadro com as duas cenas ou com um elemento que liga as duas.
4. Nenhum quadro de troca é uma tela vazia de um só tom.
5. Stagger de letras entre 15 e 30 ms; total do texto até 0,6 s.
6. Em qualquer quadro pausado, dá para apontar **um** foco.
7. Cada título fica inteiro e legível por pelo menos `tempoLeitura` menos o que a fala já cobre, nunca menos de 0,8 s [O].
8. Palavra-chave na tela em até ±0,2 s da fala.
9. Nos primeiros 3 s já há a proposta [F16].
10. Último e primeiro quadro emendados: diferença parecida com a de um passo normal [M].
11. Conteúdo entre 65 e 85% da largura, centro entre 40 e 50% da altura, nada crítico na faixa de baixo.
12. No máximo uma palavra em destaque por linha.
13. Todo quadro pode ser gerado sozinho a partir de `t` (renderizar o quadro 500 direto dá o mesmo que em sequência).

## 8. Como se liga aos outros 4 temas

- **Easing**: overlap só funciona com desaceleração longa; a próxima ação começa dentro da cauda da curva, quando a anterior já andou quase tudo. Use as curvas de `easing.js`.
- **Motion blur**: pan, wipe e encolher de 7 a 10 q andam muito por quadro e precisam do borrão de 180 graus (skill "Dica 2: motion blur", `drawMotionBlur`). O blur também esconde a mistura das duas cenas.
- **Squash e stretch**: é a ação secundária pronta para a chegada (achatar e voltar); a bola que achata e vira fundo é antecipação mais transição [M].
- **Som**: cada evento do cronograma é candidato a um som; o pico do som no quadro do impacto e, no whoosh, no pico de velocidade, nunca adiantado (skill "Dica 5: efeitos sonoros"). Com 3 eventos por segundo, só os principais ganham som [O].
- O cronograma (`cronograma` + `stagger`) deve ser a fonte única dos tempos para imagem e áudio [O].

## 9. Fontes

Primárias e documentação:
- F1 [Twelve basic principles of animation](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation), Wikipedia (resume Thomas e Johnston): follow through, moving hold, staging, ação secundária.
- F2 [Animation Mentor, overlapping action](https://www.animationmentor.com/blog/follow-through-and-overlapping-action-the-12-basic-principles-of-animation/), Drew Adams: ponta não lidera, rigidez, amplitude.
- F3 [Follow Through and Overlapping Action](https://www.youtube.com/watch?v=4OxphYV8W3E), AlanBeckerTutorials (transcrição).
- F4 [Secondary Action](https://www.youtube.com/watch?v=MjBHWw1TbP4), AlanBeckerTutorials (transcrição).
- F5 [UX in Motion Manifesto](https://medium.com/ux-in-motion/creating-usability-with-motion-the-ux-in-motion-manifesto-a87a4584ddc), Issara Willenskomer: offset & delay, parallax.
- F6 [Abrams e Christ 2003, Motion onset captures attention](https://doi.org/10.1111/1467-9280.01458): só a citação.
- F7 [NN/g, animation for attention](https://www.nngroup.com/articles/animation-usability/): movimento periférico captura atenção.
- F8 [Chevalier, Dragicevic, Franconeri 2014](https://vis.cs.ucdavis.edu/vis2014papers/TVCG/papers/2241_20tvcg12-chevalier-2346424.pdf): stagger com efeito nulo ou negativo no rastreio.
- F9 [Material 1, choreography](https://m1.material.io/motion/choreography.html): 20 ms, não esperar o item anterior.
- F10 [Material 2, choreography](https://m2.material.io/design/motion/choreography.html): sequência, foco, poucos movimentos independentes.
- F11 [Material 2, motion system](https://m2.material.io/design/motion/the-motion-system.html): container transform, fade through, pico de velocidade.
- F12 [Material 2, speed](https://m2.material.io/design/motion/speed.html): durações de entrada e saída.
- F13 [NN/g, animation duration](https://www.nngroup.com/articles/animation-duration/): 100 a 500 ms, saída mais curta.
- F14 [Apple WWDC23, Animate with springs](https://developer.apple.com/videos/play/wwdc2023/10158/): continuidade de velocidade, duração e bounce.
- F15 [BBC Subtitle Guidelines](https://www.bbc.co.uk/accessibility/forproducts/guides/subtitles/): 160 a 180 ppm, sincronia com a fala.
- F16 [TikTok creative best practices](https://ads.tiktok.com/help/article/creative-best-practices): gancho, 3 s, 6 s, área segura. A página também recomenda 5 a 10 palavras por segundo em texto sobreposto, número que contradiz a BBC e que não adotei.
- F17 [IBM Carbon, choreography](https://carbondesignsystem.com/elements/motion/choreography/): 20 ms, total 500 ms.
- F18 [Motion, stagger](https://motion.dev/docs/stagger) e [text animation](https://motion.dev/docs/text-animation).
- F19 [GSAP Staggers](https://gsap.com/resources/getting-started/Staggers/) e [SplitText](https://gsap.com/docs/v3/Plugins/SplitText/).
- F20 [Ben Marriott, match cut](https://www.youtube.com/watch?v=ythBGTLjot8) (transcrição).
- F21 [Material 2, motion system](https://m2.material.io/design/motion/the-motion-system.html): escala 92% a 100%, conteúdo trocando no container.
- F22 [Remotion TransitionSeries](https://www.remotion.dev/docs/transitions/transitionseries): transição sobrepõe cenas e encurta o total.
- F23 [Josh Comeau, Designing shadows](https://www.joshwcomeau.com/css/designing-shadows/): sombra em camadas.

Também lidas, apoio geral: [Fluent 2 motion](https://fluent2.microsoft.design/motion), [Atlassian motion](https://atlassian.design/foundations/motion) (elemento maior, duração maior), [Apple HIG motion](https://developer.apple.com/design/human-interface-guidelines/motion) (evitar movimento periférico em excesso), [Remotion spring](https://www.remotion.dev/docs/spring), um vídeo de 12 princípios em motion (youtube `Cz-GcIITNrs`).

Inspiração interna: outra skill de vídeo (não vem nesta pasta) já usa "movimento a cada 0,5 s, um foco por vez" e uma transição "portal" com a cor da cena nova.

Tentadas sem sucesso: páginas de Reels da Meta e do Instagram (vieram vazias), artigo de Heer e Robertson sobre transições (404), documento no HAL (bloqueio antirrobô), tokens de motion do Material 3 (só JavaScript).

Limites da medição: overlap e atrasos foram lidos em quadros a 30 fps (erro de ±1 q); a transcrição é por frase, sem tempo por palavra; "evento" foi contado a olho na cena do tema e por pico de diferença entre quadros no resto.
