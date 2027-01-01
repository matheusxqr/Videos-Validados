# Formato do storyboard.json

O JSON é a fonte da verdade. O `.md` e o `cues.json` saem dele pelo `scripts/storyboard.py`. Tempos em segundos com até 3 casas, posições em pixels de 1080x1920 (x=540 é o centro, y=0 é o topo). Exemplo completo e válido: `exemplo.json` nesta pasta.

```json
{
  "titulo": "Nome do vídeo",
  "duracao_s": 30,
  "formato": "1080x1920", "fps": 60,
  "publica": "Reels e Shorts",
  "tempos": "estimados",            // "estimados" (pela fala) ou "medidos" (da voz real)
  "visual": {
    "estilo": "minimalista premium, comercial da Apple",
    "fundos": {"claro": "#f5f8fa", "escuro": "#05070d"},
    "acento": "#2979fa",
    "texto": "#0a1642",
    "fonte": "Plus Jakarta Sans", "pesos": "450 normal, 740 destaque",
    "notas": "uma palavra destacada por linha; sombras coloridas, nunca preto puro"
  },
  "musica": {"clima": "...", "bpm": 100, "entra_s": 0, "sai_s": 30, "nivel_db": -22, "notas": "abaixa 6 dB sob a fala"},
  "narracao": {"voz": "masculina calma pt-BR", "texto": "fala inteira"},
  "cenas": [
    {
      "id": 1, "nome": "gancho",
      "inicio": 0.0, "fim": 2.4,
      "acontece": "frase curta do que o espectador vê",
      "fala": {"texto": "...", "inicio": 0.2, "fim": 2.1},
      "fundo": "claro, deriva de escala 1 a 1,04",
      "camera": {"movimento": "parada|push in|pan|orbita (3D)", "de": "", "para": "", "curva": "", "inicio": 0, "fim": 0},
      "textos": [
        {"texto": "o teu motion", "destaque": false, "y": 860,
         "entra": 0.2, "sai": 2.2, "animacao": "letra a letra 160 ms, passo 22 ms, outCubic", "saida": "blur pra cima 260 ms inQuad"}
      ],
      "objetos": [
        {"nome": "bolinha azul", "tipo": "2D",          // "2D" ou "3D"
         "entra": 0.5, "sai": 2.3,
         "movimento": "de (540,-80) cai até (540,900) e quica 2x",
         "curva": "inQuad na queda, mola 3/.5 no quique",
         "blur": "vertical só na queda", "squash": "1 quadro no impacto, volta com mola",
         "saida": "encolhe pro ponto do i, 380 ms"}
      ],
      "eventos": [{"t": 0.95, "o_que": "bolinha bate no texto"}],
      "transicao": {"tipo": "painel com arco de baixo", "inicio": 2.25, "dur": 0.287, "curva": "varre"},
      "proposto": false
    }
  ],
  "sfx": [
    {"t": 0.967, "som": "bola_quique", "ganho_db": -11, "pan": 0, "evento": "bolinha bate no texto", "tipo": "impacto", "intensidade": 3}
  ]
}
```

Regras que o script confere:
- Cenas em ordem; a próxima pode começar antes da anterior acabar (overlap), mas não pode haver buraco entre elas.
- Entre eventos consecutivos (eventos, entradas e saídas de texto e objeto, transições), nenhum buraco acima de 0,8 s.
- `sfx[].t` dentro do vídeo, `som` existe no kit ou o item usa `"som_externo": "descrição"` no lugar de `som`.
- Som de impacto fica de 0 a 33 ms depois de um evento listado na mesma cena.
- Texto com `y` acima de 1344 (os 30% de baixo) é avisado.

`sfx` sai idêntico em `cues.json`, no formato que o `mix_sfx.py` do Motion premium lê (`t`, `som`, `ganho_db`, `pan`, `evento`, `tipo`, `intensidade`). `tipo`: movimento, aparicao, impacto, transicao, texto, clique, marca.

## Kit de sons (assets/sfx do Motion premium)
anel_pulso, bip_pulso, bola_estica, bola_quique, bolha, brilho_1, brilho_2, cadeado_abre, cadeado_fecha, cartao_1, cartao_2, clique_ui, ding_sucesso, enviar, impacto_revelar, mensagem_chega, onda_audio, pasta_abre, pop_grave, pop_suave_1, pop_suave_2, pop_suave_3, risco_traco, riser_curto, slide_ui, sub_drop, swipe_vertical, tecla_1, tecla_2, tecla_3, thump_macio, tick_1, tick_2, tick_3, tick_4, tique_contador, toggle_on, whoosh_curto, whoosh_grande, whoosh_macio, whoosh_reverso.

Níveis de partida: impacto -11 a -8 dB, aparição -14 a -12, texto e tique -18 a -14, whoosh -14 a -10. Silêncio antes de um momento forte vale mais que mais um som.
