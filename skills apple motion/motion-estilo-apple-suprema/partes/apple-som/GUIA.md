---
name: apple-som
description: Sonoriza motion no estilo dos comerciais da Apple. Traz 20 sons macios próprios (texto, cartão, clique, seleção, contador, notificação, varredura, grave), o código que transforma os eventos da animação em marcas de som no quadro certo e o mixador que deixa a voz na frente da música e dos efeitos. Use ao pôr som em reel ou anúncio feito em código, quando os efeitos estão repetidos, altos, atrasados ou faltando, ou ao casar a animação com a música.
---

# Som estilo Apple

A música carrega o ritmo, a voz manda e só alguns gestos ganham som. Os números marcados "medido" vêm de 5 filmes da apple.com; "dito" vem das aulas; o resto é ponto de partida estimado.

## Receita
1. Fecha a animação e a narração. Som se marca em cima de tempo pronto.
2. Lista os gestos que alguém ouviria se a peça fosse de verdade: clicar, encaixar, chegar, deslizar, contar. Luz, cor, opacidade e zoom lento ficam mudos.
3. Gera as marcas com `scripts/cues.js`, usando a mesma curva do desenho.
4. Corta. Fica com 1 a 2 efeitos por segundo na média e no máximo 3 em qualquer segundo.
5. Escolhe **um** momento herói e tira a música 0,8 a 1 s antes dele.
6. Mistura com `scripts/mixa.py` e confere os números que ele imprime.

## Que som em que movimento
Os nomes são arquivos de `assets/sons`. O ganho é em dB sobre arquivos com pico em -3 dBFS.

| movimento | som | ganho | onde cai o pico |
|---|---|---|---|
| linha de texto sobe | `texto_sobe_1`, `texto_sobe_2` | -17 | velocidade máxima, no mínimo 80 ms após o começo |
| linha de texto desce | `texto_desce` | -17 | igual |
| palavra-chave aparece | `palavra_toque_1/2` | -18 | quadro em que aparece |
| cartão chega | `cartao_chega_1/2` | -13 | quando fez 97% do caminho |
| item de lista | `palavra_toque_2`, `tique_contador_3` | -19 | 97% do caminho |
| clique do cursor | `clique_mouse_1/2` | -11 | quadro em que o botão afunda |
| seleção arrastada no texto | `selecao_arrasta` | -18 | meio do arrasto |
| pílula encaixa | `pilula_encaixa` | -14 | 97% do caminho |
| janela abre | `janela_abre` | -14 | 97% do caminho |
| número contando | `tique_contador_1/2/3` | -20 a -23 | quando o número muda, mínimo 85 ms entre dois |
| número final | `contador_fim` | -12 | quadro em que o valor final aparece |
| notificação | `notificacao_macia` | -11 | 97% do caminho |
| troca de cena | `varredura_suave_1` (sobe), `varredura_suave_2` (desce) | -15 | velocidade máxima da troca |
| herói (marca, oferta) | `grave_chegada` | -7 | encosta |

O kit antigo de 41 sons também entra: `references/mapa-de-sons.md` diz quais servem e quais não.

## Variedade
- **Sopro não é padrão.** Pergunta: isso empurraria ar? Texto que só aparece ganha toque seco; só linha ou tela inteira que viaja ganha sopro. Nos filmes da Apple a legenda cita "whoosh" uma vez em 2 dos 5 filmes; nos outros 3, nenhuma.
- No máximo 1 sopro a cada 4 ou 5 s, e nunca o mesmo arquivo em duas trocas seguidas.
- Alterna três materiais: ar (texto, troca), madeira ou feltro (cartão, pílula, toque) e nota (contador, notificação).
- Repetição obrigatória (tique, lista) varia altura e volume. O `mixa.py` já faz até ±25 cents e ±1 dB.
- Sequência igual desce de volume: segundo sopro 3 dB abaixo do primeiro (dito: -7 e depois -10).

## Níveis
| camada | alvo antes do ajuste final | distância da voz |
|---|---|---|
| voz | -15,5 LUFS | 0 |
| música nos vãos da fala | -24 LUFS | -8,5 |
| música durante a fala | -30,5 LUFS | -15 |
| efeitos, média | -28 a -31 LUFS | -13 a -16 |
| efeito mais forte, 0,4 s | -20 LUFS | -4 a -7 |
| final | -14 LUFS, pico real até -1 dBTP | |

A música desce 80 ms antes da fala, segura 300 ms e volta em cerca de 0,35 s. No filme do iPhone Air a música sobe tanto nos vãos que o trecho sem voz fica tão alto quanto o com voz (medido: -15,0 contra -15,3 LUFS). Nosso vão é mais baixo porque o anúncio é curto e a voz precisa chegar limpa.

## Silêncio
- Medido no Mac Studio: a música some por cerca de 1,4 s, o nível cai de -15 pra -45 LUFS e o golpe volta junto com a palavra seguinte.
- Medido no Creator Studio: 50 ms quase mudos antes do papel cair na lixeira, depois o som do papel praticamente sozinho.
- Medido no AirPods 5: a música murcha 0,4 s, de -21 a -31, e entra 19 dB mais forte no corte.
- No reel: `--silencio 39.6 40.45` e o herói em 40.5. Uma vez por vídeo. O efeito do produto continua soando no buraco.

## Batida
- Acha o andamento da música e escreve `bpm` e `fase` (segundo da primeira batida forte). Estimativa automática erra por 2x: confere na forma de onda.
- Prende na batida só o importante: entrada do título, herói, preço, final. Nos filmes medidos **não deu pra provar** que os cortes sigam a batida; a taxa de acerto ficou perto do acaso.
- Move o começo da animação, não o fim: `t0 = comecaPara(batida, dur, curva)`.
- Palavra por palavra na batida: uma palavra por tempo, entrada de 5 quadros ou menos (dito).
- Música: 85 a 125 BPM, poucas camadas, começo já com pulso, uma queda perto dos 3/4 e final que some em 1 a 2 s. Sem vocal quando tem narração.

## Código
```js
const { cuesDaCena, cuesContador, comecaPara, encaixa, outExpo, inOutCubic } = require('./scripts/cues.js');
const BPM = 120, FASE = 0.0;
const tTitulo = encaixa(2.03, BPM, FASE);               // 2.00: já caía a menos de 100 ms da batida
const eventos = [
  { tipo: 'texto_sobe', t0: comecaPara(tTitulo, .7, outExpo, 'vel'), dur: .7, curva: outExpo },
  { tipo: 'cartao', t0: 3.2, dur: .8, curva: outExpo, x: 300 },   // x em px: vira pan de até 0,4
  { tipo: 'clique', t0: 5.1, x: 800 },
  { tipo: 'troca_cena', t0: 6.4, dur: .7, curva: inOutCubic },
  { tipo: 'heroi', t0: 40.2, dur: .6, curva: outExpo },
];
const cues = [...cuesDaCena(eventos), ...cuesContador({ t0: 26, dur: 1.4, ate: 20 })].sort((a, b) => a.t - b.t);
require('fs').writeFileSync('cues.json', JSON.stringify(cues, null, 1));
```
`cuesDaCena` junta ataques a menos de 60 ms, corta o excesso pela prioridade e faz o rodízio. O contador é tratado à parte: durante a contagem deixa os outros eventos com `mudo: true`.

```bash
python scripts/mixa.py --cues cues.json --dur 45 --saida final.wav \
  --voz voz.wav --musica musica.wav --silencio 39.6 40.45 [--sons assets/sons --sons /pasta/do/kit]
```
WAV em 48 kHz, 16 ou 24 bits. Sem voz e sem música ele entrega só a trilha de efeitos.

## Erros comuns
- **Som na hora em que o arquivo começa, não no pico.** `t` é o impacto. `cartao_chega_1` tem 117 ms de ar antes de encostar; o script recua sozinho.
- **Pico adiantado.** Som antes da imagem parece defeito. Mira de 0 a 33 ms depois, nunca mais de 15 ms antes.
- **Uma palavra, um clique, o vídeo inteiro.** Só nas palavras-chave.
- **Sopro grande em movimento pequeno**, ou mais longo que o movimento. O sopro dura o mesmo que o gesto.
- **Grave que some no celular.** `grave_chegada` tem o corpo em 185 a 370 Hz por isso. Som só abaixo de 150 Hz não conta.
- **Nota fora do tom.** Os sons com nota estão na pentatônica de si maior (si, dó#, ré#, fá#, sol#). Se a música briga, usa só os sem nota ou muda as frequências em `N`, no `gera_sons.py`.
- **Som do sistema da Apple** (Siri, Apple Pay, Mensagens): não usa. A `notificacao_macia` é própria.

## Como conferir
1. O `mixa.py` tem que imprimir final entre -15 e -13 LUFS, pico real até -1 dBTP e limitador segurando menos de 4 dB. Se avisar "efeito chegando perto da voz", baixa aquela marca.
2. Confere de fora: `ffmpeg -i final.wav -af ebur128=peak=true -f null -`.
3. Conta os efeitos: mais de 2 por segundo na média, corta.
4. Vê sem som e depois ouve sem imagem. Se dá pra tirar um efeito e ninguém sente falta, tira.
5. Ouve no alto-falante do celular, volume médio. **Isso é com uma pessoa**: os 20 sons foram conferidos por medida e espectro, ninguém ouviu ainda.

## Arquivos
- `assets/sons/*.wav` e `medidas.csv`: 20 sons, 48 kHz, 24 bits, estéreo. Vista geral em `assets/os-20-sons.png`.
- `scripts/gera_sons.py` refaz os sons e as medidas; `scripts/cues.js` faz as marcas; `scripts/mixa.py` mistura.
- `references/mapa-de-sons.md`: os 20 novos, o kit de 41 e um plano de som pra 45 s.
- `references/numeros-dos-filmes.md`: o que foi medido em cada filme.
- `assets/mac-studio-silencio-antes-do-heroi.png` e `assets/creator-studio-papel-e-whoosh.png`: imagem e volume no mesmo tempo.
