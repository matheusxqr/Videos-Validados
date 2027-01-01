# Como propor uma cena pro Matheus

Uma cena por bloco, até 3 por mensagem. Ele responde "sim", "sim 1 e 3" ou corrige o item.

```
🎬 **Cena 3 · 4,8 a 7,0 s · "menos tempo"** (estimado)

Narração (5,0 a 6,6 s): "e tu gasta menos tempo editando"
Acontece: o relógio da cena 2 encolhe e vira o ponto do "i" da palavra "tempo".
Fundo: claro #f5f8fa, deriva de escala 1 a 1,04 em 2,2 s.
Texto: "menos" (peso 450) e **"tempo"** (740, degradê do acento), centro em 45% da altura; letra a letra, 160 ms cada, uma a cada 22 ms, outCubic, a partir de 5,0 s.
Objetos:
- Relógio (2D): de escala 1 a 0,12 em 420 ms (encolhe), vai pro ponto do "i"; blur radial só durante o encolhe.
- Ponteiro: continua girando linear até 5,4 s, para com mola.
Câmera: parada (só a deriva do fundo).
Transição de saída (6,8 s): painel sobe de baixo com arco, 287 ms, varre.
SFX: 4,85 s `whoosh_reverso` -14 dB · 5,27 s `pop_suave_2` -13 dB (ponto encaixa) · 6,80 s `slide_ui` -12 dB.

Fecha assim?
```

Checklist de cada cena antes de propor: começa e termina onde? qual o único foco? o que se move a cada momento? como cada coisa entra e sai? onde cai cada impacto e qual som? o texto lê em 1 segundo no celular?
