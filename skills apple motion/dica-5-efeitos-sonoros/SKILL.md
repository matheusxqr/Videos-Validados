---
name: "Dica 5: efeitos sonoros"
description: "Sonoriza animação: escolhe o som pelo movimento, alinha o pico no quadro do impacto, mixa em níveis certos e usa silêncio. Traz 41 sons (CC0 ou síntese própria) e o script que monta a trilha de efeitos a partir de um cues.json. Use quando o usuário disser que o vídeo está mudo, sem impacto, sem graça, com som atrasado ou fora de sincronia, barulhento, ou pedir SFX, efeito sonoro, whoosh, pop, clique ou sound design."
example-prompt: "Coloca efeitos sonoros nesse motion, sincronizados com cada movimento."
---

# Dica 5: efeitos sonoros

**Regra em uma frase:** cada movimento que importa ganha um som do seu tamanho e velocidade, com o pico no quadro do impacto, e o silêncio também é usado.

Resultado esperado: um WAV só de efeitos, sincronizado, que ajuda sem disputar com a voz. As 5 regras juntas estão na skill suprema "Motion estilo 5 dicas (suprema)".

Quem escreve isto não ouve áudio: confira por medida e peça para uma pessoa ouvir no celular.

Pesquisa com fontes e medições: [references/pesquisa.md](references/pesquisa.md). Montagem: [scripts/mix_sfx.py](scripts/mix_sfx.py). Gerador: [scripts/gera_sfx.py](scripts/gera_sfx.py). Dependências: [scripts/requirements.txt](scripts/requirements.txt). Licença de cada som: [assets/sfx/CREDITOS.md](assets/sfx/CREDITOS.md).

## Números de partida

| Sincronia e nível | Valor |
|---|---|
| Pico do som | no quadro do impacto até +33 ms; nunca antes de -15 ms |
| Whoosh | pico no instante de maior velocidade; clique, no contato |
| Final para redes | ~-14 LUFS integrado, pico real até -1 dBTP |
| Voz e efeitos (meta usada) | voz -15,5 LUFS, efeitos ~-28 LUFS |
| Densidade | até ~3 sons por segundo, a maioria textura; 1 herói a cada 10 s no máximo |
| Ataques a menos de 60 ms | viram um só |
| Pan | segue a posição na tela, até ±0,6 |
| Silêncio dramático | 2 a 3 s sem nada |

| Classe (arquivos com pico em -3 dBFS) | `ganho_db` | Sons do kit |
|---|---|---|
| Herói | -4 a -8 | `bola_quique`, `clique_ui` |
| Principal | -9 a -12 | `whoosh_macio`, `whoosh_grande`, `thump_macio`, `ding_sucesso` |
| Apoio | -13 a -17 | `pop_suave_1`, `slide_ui`, `brilho_1` |
| Textura | -18 a -25 | `tick_1`, `tecla_1`, `tique_contador` |

| Movimento | Som | Pico dentro do arquivo |
|---|---|---|
| Objeto rápido | `whoosh_curto` | 180 ms |
| Morph, troca de cartões | `whoosh_macio` | 280 ms |
| Tela inteira | `whoosh_grande` | 400 ms |
| Recolher | `whoosh_reverso` | 320 ms |
| Antes de revelar | `riser_curto` | 766 ms |
| Nascer, pousar, quicar | `pop_suave_1`, `thump_macio`, `bola_quique` | 2, 18 e 1 ms |

## Passo a passo

1. Liste os eventos da animação com o instante do impacto ou do pico de velocidade, o tamanho e o x na tela (use os mesmos números do código).
2. Corte o que é repetido e pequeno; escolha 1 a 3 heróis.
3. Escreva o `cues.json`. `t` é o instante do impacto: o script já recua o arquivo pelo pico.
4. Alterne arquivos em coisas iguais (`cartao_1`, `cartao_2`) e varie ganho e pan. Grupo escalonado: um som mais 2 ou 3 ticks, descendo 2 dB.
5. Rode o script e junte ao vídeo. Depois meça.

## Receitas

No motor v1, derive os cues dos tempos da cena, para mudar num lugar só (grave o JSON com `node` ou copie o resultado):

```js
const EVENTOS = { entraPainel: 1.95, impacto: 2.9, clique: 4.2 };
const CUES = [
  { t: EVENTOS.entraPainel + .07, som: 'whoosh_macio', ganho_db: -11, pan: 0, evento: 'painel' },
  { t: EVENTOS.impacto, som: 'bola_quique', ganho_db: -6, pan: -.2, evento: 'bola bate' },
  { t: EVENTOS.clique, som: 'clique_ui', ganho_db: -7, pan: .3, evento: 'play' },
];
```

No painel com `E.varre` (0,29 s), o pico de velocidade fica em ~25% do tempo: por isso o `+ .07`.

```bash
# <skill> é a pasta desta skill
python3 -m venv venv && venv/bin/pip install -r <skill>/scripts/requirements.txt
venv/bin/python <skill>/scripts/mix_sfx.py --dur 6 --cues cues.json --saida sfx_stem.wav
ffmpeg -i video.mp4 -i sfx_stem.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k com_som.mp4
ffmpeg -i com_som.mp4 -af ebur128=peak=true -f null -
```

Opções: `--silencio 37.2 40.2` zera o trecho (cues dentro dele são ignorados), `--ganho` mexe no total (-1,8 dB de fábrica), `--cents` e `--jitter-db` variam as repetições, sempre igual para o mesmo JSON. Sem voz nem música o stem sozinho fica baixo para rede social: acerte o total antes de entregar.

Com voz: música cai ~6,5 dB a mais durante a fala; efeito de textura sob sílaba importante cai 3 a 4 dB.

`python gera_sfx.py pasta_nova` sintetiza os 41 nomes de novo (não aceita `--help`; o argumento é a pasta). Os 5 sons CC0 do kit saem em versão sintetizada nessa pasta.

Remotion: `<Sequence from={Math.round((t - pico) * fps)}><Audio src={...} /></Sequence>`, ou o stem pronto como uma faixa só.

Sons de fora: CC0 ou síntese própria podem ir dentro de um kit; Mixkit e Sonniss servem no vídeo, mas proíbem redistribuir o arquivo.

## Erros comuns

| Sintoma | Causa | Conserto |
|---|---|---|
| Som parece adiantado | começo do arquivo posto no impacto, ou pico antes | `t` no impacto e deixar o script alinhar |
| Metralhadora | mesmo arquivo igual várias vezes | alternar variantes |
| Cansa | som em tudo | cortar textura, herói raro |
| Cara de jogo | boing, moeda | sons macios do kit |
| Some no celular | peso só no sub | usar `bola_quique` ou `thump_macio`, que têm harmônicos |
| Estalo | arquivo sem fade | entrada 1,5 ms, saída até 35 ms |
| Voz some | efeito alto nas sílabas | baixar, herói nas pausas |

## Conferência

- [ ] Todo impacto visível importante tem som, com o pico entre -15 e +33 ms do quadro.
- [ ] Nenhum som repetido toca igual duas vezes seguidas.
- [ ] A janela de silêncio está em zero no stem.
- [ ] Mix final entre -15 e -13 LUFS, pico até -1 dBTP.
- [ ] Funciona somado em mono.
- [ ] Todo arquivo novo tem origem e licença em `CREDITOS.md`.
