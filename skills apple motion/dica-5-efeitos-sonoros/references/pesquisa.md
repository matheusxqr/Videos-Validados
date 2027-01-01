# 5. Efeitos sonoros: o som do que se mexe

Marcas usadas: **[F n]** vem da fonte n (seção 9); **[M]** medi no reel ou nos meus arquivos; **[O]** é escolha minha, sem fonte.
Aviso: eu não ouço áudio. Tudo que é "do reel" saiu de medida (nível, ataques, espectro) e de quadros.

## 1. Essência em 5 linhas
- Cada movimento que importa ganha um som do tamanho, do material e da velocidade dele. Movimento pequeno e repetido ganha som quase nenhum.
- O que se alinha com a imagem é o **pico** do som no quadro do impacto, não o começo do arquivo. Na dúvida, um quadro atrasado, nunca um adiantado [F1, F2].
- Coesão vem de um tom comum, um mesmo ambiente curto e uma paleta pequena; vida vem de variar afinação e volume nas repetições [F4, F6].
- Silêncio é ferramenta: tira tudo por 2 a 3 s e a volta dos sons vira o argumento (o reel faz isso) [M, F3].
- A voz manda. Efeito aparece, não disputa; música quase não se nota [F9].

## 2. Fundamentos, com fonte

### 2.1 Camadas de um som
| Camada | Função | Duração típica [O] |
|---|---|---|
| Ataque (transiente) | diz QUANDO; é por ele que o ouvido localiza o evento [F12] | 1 a 8 ms |
| Corpo | diz O QUE e o material (tom ou banda de ruído) | 20 a 300 ms |
| Cauda | diz o TAMANHO e o espaço; cauda longa soa grande e lenta [F4] | 50 ms a 1 s |
| Sub | peso; abaixo de ~60 Hz celular quase não toca, então nunca sozinho [F12] | 150 a 500 ms |

Impacto convincente = sub (peso) + médio seco (pancada) + brilho/ruído curto (detalhe) [F12]. Transição completa = whoosh (movimento) + impacto (peso) + riser por baixo + ambiência [F11]; em motion de interface, quase sempre bastam duas [O].

### 2.2 Vocabulário
| Nome | Quando | Como nasce |
|---|---|---|
| whoosh | algo atravessa ou transiciona | ruído com filtro varrendo + envelope subir-pico-cauda [F12, F13, F14] |
| pop | algo nasce | senoide curta com queda de afinação + ataque de ruído [O] |
| tick / tecla | letra, item, contador | clique de 30 a 60 ms [O] |
| thump | algo pousa | grave com 2 ou 3 harmônicos [O] |
| riser | antecipa revelação; termina no quadro da revelação [F12] | afinação/volume subindo |
| sub drop | peso de um golpe grande | senoide caindo de ~90 para ~45 Hz [O] |
| clique de UI | toque, botão | duas batidas curtas (aperta e solta) [O] |
| brilho | sucesso, destaque | parciais afinados, decaimento de 0,5 a 1 s [O] |

Princípio de whoosh em três tempos (acúmulo, pico, cauda): o pico cai na maior aproximação ou no corte [F13]. Ruído marrom soa mais pesado que branco; variar com aleatoriedade evita o efeito "metralhadora" [F13]. Objeto pequeno: corta o grave; impacto grande: empilha grave [F13].

### 2.3 Sincronia
- Recomendação ITU-R BT.1359-1: o espectador **detecta** som ~45 ms adiantado ou ~125 ms atrasado; **rejeita** acima de ~90 ms adiantado ou ~185 ms atrasado; em cinema a tolerância é ~±22 ms [F2].
- EBU R37: +40 / -60 ms (adiantado / atrasado). ATSC IS-191: adiantado até 15 ms, atrasado até 45 ms [F1].
- Essas medidas são de fala e programa de TV, não de efeito em motion [F12]. Uso como teto.
- Regra da casa [O]: pico em `t` (0 ms) ou até +33 ms (1 quadro a 30 fps). Nunca antes de -15 ms.
- Ataque que antecede o movimento (whoosh): o arquivo começa antes, o pico cai no instante de maior velocidade [F11, F13]. Clique cai no quadro do contato [F11].
- Áudio tem 1.600 amostras por quadro a 30 fps e 800 a 60 fps [F12]: monta o efeito por amostra, não por quadro.

### 2.4 Volume
- Entrega para YouTube, TikTok e Instagram: ~-14 LUFS integrado e pico real até -1 dBTP; os valores das redes são aproximados e não publicados [F8]. EBU R128 é -23 (TV), podcast Apple -16 [F8].
- Meta da casa (padrão de outra skill interna de vídeo): voz -15,5 LUFS, efeitos ~-28 LUFS, total -14 LUFS, pico -1,5 dB.
- LUFS integrado engana em efeito curto (quase tudo é silêncio). Para cada arquivo, normaliza o **pico** e define o ganho por hierarquia [O]; só o mix final se mede em LUFS.
- Hierarquia (ganho sobre arquivo com pico em -3 dBFS) [O, apoiado em F5]:

| Classe | Ganho | Exemplo |
|---|---|---|
| herói (1 a 3 por vídeo) | -4 a -8 dB | bola bate no chão, clique no play |
| principal | -9 a -12 dB | cartão abre, tela troca |
| apoio | -13 a -17 dB | pop, slide, brilho pequeno |
| textura | -18 a -25 dB | tecla, contador, letra |

Som mais brilhante parece mais alto: o que é secundário deve ser mais abafado [F4]. O ouvido é muito sensível perto de 4 kHz e a fala ocupa 1 a 5 kHz [F7].

### 2.5 Tom comum
- Sons próximos no tempo no mesmo tom ou em tom complementar; ligar e desligar usam direções opostas [F5]. Motivo subindo = começo ou positivo; descendo = fechamento [F4].
- Tonal para mudança de estado; atonal funciona melhor para transição de movimento e tátil [F4].
- Escolha deste kit [O]: pentatônica de Si maior (B, C#, D#, F#, G#), grave em B1 61,7 Hz e B2 123,5 Hz, porque o pad do original fica em ~247 Hz (B3) [M]. Na pentatônica não há semitom, então dois sons sobrepostos não brigam.

### 2.6 Variação, silêncio, densidade
- Som repetido: pequenas mudanças de timbre [F5]; sortear afinação e volume na hora de tocar, em vez de ter muitos arquivos [F6]. Aqui: ±25 cents e ±1 dB, determinístico [O].
- Silêncio é tão importante quanto som; som decorativo com parcimônia; o frequente é sutil e simples, o herói é raro [F3].
- Nem todo elemento precisa de som; bater em tudo cansa [F12].
- Som de interface não passa mais de 0,3 s além da animação [F10]. Quanto mais frequente, mais discreto, curto e quente [F10].
- Kit pequeno e consistente, poucos sons e distinguíveis [F16]. Biblioteca pessoal de 10 a 15 whooshes, risers e impactos resolve a maioria [F12].
- Densidade [O]: até ~3 sons por segundo em trecho de lista, desde que a maioria seja textura; no máximo 1 herói a cada 10 s; dois ataques a menos de 60 ms viram um só (escolhe o maior).

### 2.7 Estéreo
- Pan segue a posição na tela, com limite ±0,6 [O]; no mapa do reel o maior é 0,6 [M].
- Grave no centro (abaixo de 150 Hz, mono) e largura só na cauda [O]. Celular costuma somar os canais, então o mix tem que funcionar em mono [O, apoiado em F10].
- O original é quase mono: canal lateral ~35,6 dB abaixo, com um pouco mais de largura em 5 a 6 s, 20,5 a 21,7 s e 33,5 a 34,7 s [M].

### 2.8 Ducking sob a voz
| Parâmetro | Vídeo social [F9] | Meu padrão aqui [O, outra skill interna] |
|---|---|---|
| quanto a música cai durante a fala | 10 a 15 dB | música ~9 dB abaixo da voz e mais 6,5 dB na fala |
| distância voz-música | 15 a 25 dB (WCAG 1.4.7 pede 20) | ~15,5 dB |
| ataque | 10 a 50 ms | 120 ms com antecipação |
| soltura | 300 a 600 ms | 350 ms de espera + 600 ms |
Os números de [F9] são aproximados. Não abaixar efeito que conta a história [F9]; efeito de textura sob sílaba importante cai 3 a 4 dB [O]. No ffmpeg existe `sidechaincompress` (threshold, ratio, attack, release) [M, `ffmpeg -h filter=sidechaincompress`].

### 2.9 Onde achar som (licença conferida na página)
| Fonte | Licença | Serve para vídeo | Serve para DENTRO de uma skill/kit |
|---|---|---|---|
| síntese própria (numpy) | nossa | sim | sim |
| Freesound, só filtro CC0 | domínio público [F17] | sim | sim; conferir a licença de cada arquivo |
| Kenney Interface Sounds | CC0, 100 arquivos [F15] | sim | sim |
| Mixkit SFX | grátis, uso comercial em vídeo [F18] | sim | **não**: proíbe redistribuir o item solto, em ferramenta ou modelo [F18] |
| Sonniss GDC | royalty-free, sem crédito [F19, F20] | sim | **não**: proíbe redistribuir como som, mesmo modificado, e uso em IA [F19] |
| Pixabay | não conferi (bloqueia a VPS) | ? | ? |

CC0 permite uso comercial sem pedir, sem garantia [F17].

## 3. Receitas com números

Quadros arredondados. Pico = instante, dentro do arquivo, que se alinha com o impacto. Valores [O] salvo nota; a coluna "kit" é o que medi nos WAVs sintetizados [M].

| Som | Duração ms (q30 / q60) | Pico ms kit | Centroide Hz kit | Filtro / afinação | Ganho dB | Uso no reel |
|---|---|---|---|---|---|---|
| whoosh_curto | 350 (11/21) | 180 | 2693 | ruído 400 a 3000 | -11 a -14 | objeto rápido |
| whoosh_macio | 600 (18/36) | 280 | 2083 | ruído 145 a 1950 | -10 a -14 | morph, troca de cartões |
| whoosh_grande | 900 (27/54) | 400 | 1955 | 85 a 2300 + B | -9 | tela inteira |
| whoosh_reverso | 450 (14/27) | 320 | 1418 | 180 a 3500 invertido | -11 | recolher |
| riser_curto | 800 (24/48) | 766 | 2773 | degraus B, F#, B | -10 a -14 | antes de revelar |
| pop_suave 1/2/3 | 120 a 140 (4/8) | 1,6 a 2,3 | 731 a 968 | notas B, D#, F#; queda 10% | -12 a -16 | nascer |
| pop_grave | 250 (8/15) | 4,7 | 519 | B uma oitava abaixo | -11 | objeto maior |
| tick 1 a 4 | 38 a 46 (1/3) | 1,4 a 2,0 | 1836 a 2320 | 950 a 3300 | -18 a -23 | palavra, item |
| tecla 1 a 3 | 60 (2/4) | 2,8 a 11 | 2917 a 2967 (gravação CC0) | 480 a 3300, soltura a 17 ms | -19 a -23 | digitação |
| tique_contador | 35 (1/2) | 2,0 | 2435 | como tick | -20 a -25 | contador |
| clique_ui | 90 (3/5) | 2,0 | 1210 | 2 batidas a 45 ms | -5 a -12 | toque |
| thump_macio | 300 (9/18) | 18 | 1230 (gravação CC0) | B1 + B2 + B3 | -9 a -13 | pouso |
| bola_quique | 350 (11/21) | 1,4 | 650 | B1 + oitavas | -4 a -13 | bola |
| sub_drop | 500 (15/30) | 1,3 | 424 | 90 para 45 Hz | -9 | junto do golpe grande |
| impacto_revelar | 1400 (42/84) | 1,8 | 527 | grave + acorde | -6 a -9 | revelação |
| brilho 1/2 | 800 / 1000 | 5,6 / 5,2 | 3436 / 2984 | 5 a 7 parciais de 2 a 7 kHz, escalonados | -14 a -18 | destaque |
| ding_sucesso | 900 (27/54) | 5,1 | 1870 | 2 notas subindo | -9 | confirmação |

Arquivo: 48 kHz, 24 bits, pico -3 dBFS, sem DC, fade de entrada 1 a 2 ms e final em zero [O; "apara o silêncio" é F5].
Envelope de whoosh: subida em cosseno até o pico, descida em cosseno, expoente 1,5 (riser: 3).
O centroide ficou entre ~420 e ~3900 Hz no kit final [M], quase nada acima de 5 kHz: macio de propósito; se faltar presença no celular, subir 2 dB em 2 a 4 kHz só no herói [O].

## 4. Código

### 4.1 JavaScript puro, determinístico (colar no motor)
Testado com node.

```js
// Som do motion: funções puras. t, pico e durações em segundos, ganhos em dB.
const db = d => Math.pow(10, d / 20);
const clamp = x => Math.min(1, Math.max(0, x));
const rampa = x => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x));

// Hash determinístico em [-1, 1): a variação não muda entre renders.
function ruido(i, k = 0) {
  let h = (Math.imul(i + 1, 374761393) + Math.imul(k + 1, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
}
// Variação por repetição: taxa de leitura (afinação) e ganho.
const variacao = (i, cents = 25, dB = 1.0) =>
  ({ taxa: Math.pow(2, ruido(i, 0) * cents / 1200), ganho: db(ruido(i, 1) * dB) });

// Onde começar o arquivo para o PICO cair em tImpacto.
const inicio = (tImpacto, picoArquivo, taxa = 1) => tImpacto - picoArquivo / taxa;

// Envelope de whoosh: sobe até o pico p, desce até d.
const envWhoosh = (t, p, d, exp = 1.5) =>
  t < 0 || t > d ? 0 : Math.pow(t < p ? rampa(t / p) : rampa((d - t) / (d - p)), exp);

// Pan de potência constante, pan em [-1, 1].
const pan = v => [Math.cos((v + 1) * Math.PI / 4), Math.sin((v + 1) * Math.PI / 4)];

// Ganho (linear) da trilha em t, dados os trechos de fala [[ini, fim], ...].
function duck(t, falas, { abaixaDb = 6.5, ataque = 0.12, segura = 0.35, solta = 0.6 } = {}) {
  let a = 0;
  for (const [i, f] of falas) {
    if (t < i - ataque || t > f + segura + solta) continue;
    const v = t < i ? rampa((t - i + ataque) / ataque)
      : t <= f + segura ? 1 : 1 - rampa((t - f - segura) / solta);
    a = Math.max(a, v);
  }
  return db(-abaixaDb * a);
}

// Porta de silêncio: 0 dentro de [a, b], com fade para não estalar.
const porta = (t, a, b, fade = 0.03) =>
  t <= a - fade || t >= b + fade ? 1 : t < a ? rampa((a - t) / fade) : t > b ? rampa((t - b) / fade) : 0;

if (typeof module !== 'undefined') module.exports = { db, ruido, variacao, inicio, envWhoosh, pan, duck, porta };
```

Uso: `const {taxa, ganho} = variacao(i); src.playbackRate.value = taxa; src.start(inicio(cue.t, pico[cue.som], taxa)); g.gain.value = db(cue.ganho_db) * ganho;`. Em render offline, soma as amostras a partir de `Math.round(inicio(...) * 48000)`.
Se o pico fica depois de `cue.t` no começo do vídeo, o início dá negativo: corta a cabeça do arquivo, não empurra o pico.

### 4.2 Síntese em numpy
Executado com Python, numpy e scipy; os oito geram WAV com pico em -3 dBFS, começando e terminando em zero [M]. Salvar com `scipy.io.wavfile.write` (int16 ou int32).

```python
import numpy as np
from scipy import signal
R = 48000
rng = np.random.default_rng(1)                       # semente fixa: mesmo som sempre
T = lambda d: np.arange(int(round(d*R)))/R
ramp = lambda x: .5-.5*np.cos(np.pi*np.clip(x, 0, 1))
filt = lambda x, f, tipo='lowpass', o=3: signal.sosfilt(signal.butter(o, f, tipo, fs=R, output='sos'), x)
ruido = lambda n, lo, hi: filt(rng.standard_normal(n), [lo, hi], 'bandpass')
sino = lambda f, t: np.sin(2*np.pi*np.cumsum(np.broadcast_to(f, t.shape))/R)

def fecha(x, pico_db=-3, lp=8000):
    x = filt(filt(x, 24, 'highpass', 2), lp, o=5)
    t = np.arange(len(x))/R
    x *= ramp(t/.0015)*ramp((t[-1]-t)/min(.035, t[-1]*.16))   # sem estalo nas pontas
    return x*10**(pico_db/20)/np.abs(x).max()

def whoosh(d=.6, p=.28, lo=145, hi=1950):            # corpo = ruído em 3 bandas que varrem
    t = T(d); v = t/d
    x = sum(ruido(len(t), lo*(hi/lo)**(j/4), lo*(hi/lo)**((j+2)/4))*np.exp(-12*(v-j/2)**2) for j in range(3))
    return fecha(x*np.where(t < p, ramp(t/p), ramp((d-t)/(d-p)))**1.5)

def pop(d=.13, f=739.99):                            # corpo senoidal + ataque de ruído
    t = T(d)
    queda = f*(1+.10*np.exp(-t/.009))                # afinação cai 10% nos primeiros ms
    corpo = sino(queda, t)*np.exp(-t/(d*.17))
    ataque = .22*ruido(len(t), 440, 2150)*np.exp(-t/.002)
    return fecha(corpo*ramp(t/.0016)+ataque)

def tick(d=.04, f=987.77):
    t = T(d)
    return fecha(.7*ruido(len(t), 950, 3300)*np.exp(-t/.0025)+.68*sino(f, t)*np.exp(-t/.004))

def clique(f1=659.25, f2=987.77, gap=.045, d=.09):   # duas batidas: aperta e solta
    t = T(d); x = 0*t
    for dt, f, a in ((0, f1, 1), (gap, f2, .68)):
        u = np.maximum(t-dt, 0)
        x += a*(sino(f, u)*np.exp(-u/.012)+.2*ruido(len(t), 630, 3900)*np.exp(-u/.0024))*ramp(u/.0012)
    return fecha(x)

def thump(d=.3, f=61.74):                            # B1 + oitavas para soar em celular
    t = T(d); x = 0*t
    for mult, a, tau in ((1, 1, .061), (2, .72, .055), (4, .39, .018)):
        x += a*np.sin(2*np.pi*f*mult*(t+.00117*(1-np.exp(-t/.009))))*np.exp(-t/tau)
    return fecha(x*ramp(t/.0016)+.48*ruido(len(t), 180, 1750)*np.exp(-t/.003))

def sub_drop(d=.5):
    t = T(d); f = 45+45*(1-t/d)**2                   # 90 Hz -> 45 Hz
    return fecha((sino(f, t)+.25*sino(2*f, t))*np.exp(-t/.16))

def riser(d=.8, notas=(493.88, 739.99, 987.77)):     # entra em degraus, pico no fim
    t = T(d); x = .68*whoosh(d, d-.034, 170, 3600)
    for j, f in enumerate(notas):
        x += .3*sino(f, t)*ramp((t/d-j*.19)/.36)*ramp(t/(d-.034))**3*ramp((d-t)/.034)
    return fecha(x)

def brilho(d=.8, f=987.77):                          # sino curto: fundamental, quinta, oitava
    t = T(d); x = 0*t
    for mult, a, tau, atraso in ((1, 1, .14, 0), (1.5, .27, .17, .039), (2, .15, .07, 0)):
        u = np.maximum(t-atraso, 0)
        x += a*sino(f*mult, u)*np.exp(-u/tau)*ramp(u/.003)
    return fecha(x)
```

O gerador dos sons sintetizados (ambiente curto, 24 bits) está em `../scripts/gera_sfx.py`; `../scripts/mix_sfx.py` monta o stem (-28 LUFS, pico -7,7 dBFS [M]).

### 4.3 Medir e conferir
```bash
ffmpeg -i mix.wav -af ebur128=peak=true -f null -      # LUFS integrado e pico real [F8]
ffmpeg -i som.wav -lavfi showspectrumpic=s=800x400 esp.png
```

## 5. O que o reel faz, medido

### 5.1 Áudio original
| Medida | Valor [M] |
|---|---|
| duração | 59,883 s, 48 kHz, estéreo |
| RMS / pico | -17,2 dBFS / 0,0 dBFS (encosta no teto) |
| lateral vs. centro | -35,6 dB |
| silêncio "olha sem" | zero digital de ~37,5 a ~40,2 s (sai a voz, a música e os efeitos) |
| fundo musical | pad/drone muito discreto em ~246 Hz (B3), harmônicos 494, 741, 988, 1482 Hz; às vezes ~262 Hz; golpes graves ~47 a 69 Hz |
| nível do fundo | nas pausas da voz, faixa 235 a 258 Hz em ~-41 a -45 dBFS |
| BPM | indeterminável: sem pulso claro (autocorrelação máx. ~0,14) |
| some | 37,3 a 40,2 s; em 41 a 44 s o pico de 246 Hz não aparece entre os principais (incerto) |
| clima | ambiente calmo (inferido do espectro, não ouvido) |

### 5.2 Ataques que batem com a imagem
Ataques fortes no original em 2,50; 4,29; 11,31; 22,29; 23,59; 24,13; 30,22; 31,83; 40,35; 41,37; 42,26; 43,14; 47,65; 49,48; 52,18; 55,38; 58,04 s [M]. Como a voz também gera ataque, servem de apoio e não provam um efeito.

### 5.3 Meu mapa de cues do reel (o arquivo não vem nesta pasta)
É o que **deve** soar, tirado dos quadros; não é transcrição dos efeitos do original.
- 185 marcas: 52 movimento, 38 aparição, 30 impacto, 29 transição, 23 texto, 9 clique, 4 marca [M].
- Intervalo mediano 0,2 s; 10% a 90% entre 0,067 e 0,8 s. Ganhos de -25 a -4 dB, mediana -13 [M].
- 41 nomes de som; `tique_contador` é o mais repetido (22 vezes).
- Último som antes do silêncio: 36,80 s. Primeiro depois: 40,267 s. Nada entre 37,2 e 40,25.
- O mesmo gesto aparece mudo e depois com som: impacto da bola em 37,77 s (mudo) e 41,57 s (com som), deslocamento de 3,8 s [M].

Trecho "agora com" (41 a 44 s), que é a aula em si:

| t (s) | Quadro 30 | Evento | Som | dB |
|---|---|---|---|---|
| 40,267 | 1208 | alto-falante liga | toggle_on | -8 |
| 40,700 | 1221 | bola sobe esticada | bola_estica | -11 |
| 41,200 | 1236 | amassa no alto | bola_quique | -11 |
| 41,470 | 1244 | despenca | whoosh_curto | -11 |
| 41,567 | 1247 | bate no chão | bola_quique + sub_drop (41,575) | -4 / -9 |
| 41,660 | 1250 | ondas no chão | anel_pulso | -16 |
| 42,067 | 1262 | vira cartões | whoosh_macio | -12 |
| 42,267 a 42,533 | 1268 a 1276 | três cartões | cartao_1, 2, 1 (pan -0,4; 0; +0,4) | -9, -8, -11 |
| 43,133 | 1294 | dedo no play | clique_ui | -5 |
| 43,333 | 1300 | check | ding_sucesso | -9 |
| 43,870 | 1316 | recolhem | whoosh_reverso | -11 |
| 44,350 | 1331 | círculo engole a tela | whoosh_grande | -9 |

Lições: a escada de volume sobe até o golpe e até o clique; três cartões iguais alternam arquivo, volume e pan; o silêncio antes é o que dá valor [M + O].

## 6. Erros de amador e de IA, e conserto
| Erro | Conserto |
|---|---|
| alinhar o começo do arquivo no impacto | alinhar o pico (`inicio()`) |
| som adiantado | 0 a +1 quadro [F2] |
| mesmo pop 10 vezes | 3 variantes + jitter [F5, F6] |
| som em tudo | cortar textura; herói raro [F3, F12] |
| boing, moeda, "level up" | material de interface: senoide macia, ruído filtrado [O] |
| agudo áspero, ruído branco cru | passa-baixa ~8 kHz; corpo abaixo de 4 kHz [O] |
| peso só no sub | harmônicos em 120 a 500 Hz [F12, F10] |
| estalo no começo ou fim | fade 1,5 ms na entrada, até 35 ms na saída |
| reverb em tudo | ambiente curto (0,2 a 0,6 s) e pouco [F4] |
| cauda vazando no silêncio | porta por cima do stem (`porta()`) |
| sons em tons aleatórios | uma escala só [F5] |
| efeito brigando com a voz | ganho menor nas sílabas, herói nas pausas [F9, F7] |
| juntar só LUFS e ignorar pico | medir os dois [F8] |
| usar o áudio do reel de referência no kit | proibido: só se mede |

## 7. Checklist (sim ou não)
1. Todo impacto visível de intensidade 3 ou mais tem som?
2. Pico de cada som dentro de -15 a +33 ms do quadro?
3. Nenhum arquivo começa ou termina fora de zero?
4. Nenhum som repetido toca igual duas vezes seguidas?
5. Janela de silêncio em zero digital (conferida no stem)?
6. Mix final entre -15 e -13 LUFS e pico real até -1 dBTP?
7. Fala inteligível com o stem ligado (ouvir no celular: precisa de gente)?
8. Funciona somado em mono?
9. Cada arquivo tem origem e licença em `CREDITOS.md`, e nada proíbe redistribuir?
10. No máximo 1 herói a cada 10 s?

## 8. Conversa com os outros 4 temas
- **Easing:** o envelope do whoosh segue a velocidade. Pico do som no instante de maior velocidade (derivada máxima da curva); impacto no fim da curva de entrada. Com overshoot, o som cai no primeiro toque no alvo, não no repouso [O].
- **Motion blur:** quanto mais rasto, mais rápido: whoosh mais curto e mais brilhante. Sem blur e lento, muitas vezes sem som [O].
- **Overlap / follow-through:** um som pelo grupo mais 2 ou 3 ticks no escalonamento (60 a 120 ms), descendo 2 dB a cada um; não um som por letra em palavra grande [O].
- **Squash e stretch:** esticar = subida de afinação curta (`bola_estica`); amassar = transiente + grave no quadro de maior amassamento; quiques sucessivos mais baixos e um pouco mais agudos [O].
- **Som:** o motor exporta uma lista de eventos (`t` do impacto, velocidade, tamanho, x na tela) e o áudio nasce dela: ganho por tamanho, pan por x, duração pela duração da animação [F10].

## 9. Fontes
| n | Fonte | Autor | O que tirei |
|---|---|---|---|
| 1 | [Audio-to-video synchronization](https://en.wikipedia.org/wiki/Audio-to-video_synchronization) | Wikipedia | EBU R37, ATSC IS-191, cinema |
| 2 | [ITU-R BT.1359-1](https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-E.pdf) | ITU | detecção e aceitação de dessincronia |
| 3 | [Applying sound to UI](https://m2.material.io/design/sound/applying-sound-to-ui.html) | Google Material | silêncio, herói raro |
| 4 | [Sound attributes](https://m2.material.io/design/sound/sound-attributes.html) | Google Material | brilho, tonal x atonal, motivo, cauda |
| 5 | [Sound choreography](https://m2.material.io/design/sound/sound-choreography.html) | Google Material | hierarquia, tom, variação, ducking |
| 6 | [Playing audio](https://developer.apple.com/design/human-interface-guidelines/playing-audio) | Apple | variar afinação e volume ao tocar |
| 7 | [Approaching UI audio](https://www.audiokinetic.com/en/community/blog/approaching-ui-audio-ui-design-perspective-1/) | Joseph Marchuk | paleta, transiente, faixa da fala e 4 kHz |
| 8 | [What is LUFS](https://voicefinder.io/en/blog/what-is-lufs) | Pablo Giménez | alvos por plataforma, medir no ffmpeg |
| 9 | [Audio ducking](https://voicefinder.io/en/blog/audio-ducking) | Pablo Giménez | profundidade, ataque, soltura |
| 10 | [Sound advice: UX sounds](https://uxdesign.cc/sound-advice-a-quick-guide-to-designing-ux-sounds-29e0aeca5f63) | Leo Foureaux | duração vs. animação, alto-falante de celular |
| 11 | [Reel sobre camadas de transição](https://www.instagram.com/reel/Dbj0qHBB6kC/) | gakuyen | 4 camadas, variação por afinação |
| 12 | [Sound design for video](https://infinitecreation.io/tutorial-sound-design-video) | Infinite Creation | whoosh, riser, impacto, quadros e amostras |
| 13 | [Whoosh sound design](https://aishasound.com/blog/whoosh-sound-design-a-practical-guide) | Borys Oliiynyk | acúmulo-pico-cauda, ruído, Doppler |
| 14 | [Whoosh tutorial](https://sound.krotosaudio.com/whoosh-sound-effects/) | JJ Lyon | ruído + senoide grave, automação, inversão |
| 15 | [Interface Sounds](https://kenney.nl/assets/interface-sounds) | Kenney | CC0, 100 sons |
| 16 | [Earcons](https://developers.google.com/assistant/conversation-design/earcons) | Google | conjunto pequeno e coerente |
| 17 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Creative Commons | termos do domínio público |
| 18 | [Licença SFX Mixkit](https://mixkit.co/license/modal/sfxFree/) | Mixkit | permite vídeo, proíbe redistribuir |
| 19 | [Licença GDC Bundle](https://sonniss.com/gdc-bundle-license/) | Sonniss | restrições de redistribuição e IA |
| 20 | [Arquivo GameAudioGDC](https://sonniss.com/gameaudiogdc/) | Sonniss | tamanho e anos dos pacotes |

Falharam ou vieram vazias: reddit r/MotionDesign (403); documentação de `sidechaincompress` em ffmpeg.org (conteúdo vazio, usei a ajuda local); FAQ do Freesound (só metadados); busca por "AES TD1008" (sem resultado); Pixabay (bloqueia a VPS).
