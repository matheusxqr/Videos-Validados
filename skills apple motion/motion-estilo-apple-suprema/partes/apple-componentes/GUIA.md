---
name: apple-componentes
description: Desenha elementos de interface minimalistas em Canvas 2D (botão, interruptor, lista, notificação, widget, janela, player, linha do tempo, calendário, preço, folha, busca, cursor, chat, celular, estrelas, WhatsApp) com medidas estudadas no HIG da Apple e desenho original. Use quando um reel ou anúncio em código precisar de interface de verdade, estilo comercial da Apple, tela de app, notificação, clique de cursor ou cartão de preço em vez de texto solto ou metáfora.
---

# Componentes de interface em Canvas 2D

Biblioteca pronta: `scripts/componentes.js`. Funções puras: o mesmo parâmetro dá o mesmo quadro, então serve pra desfoque por subquadros.

## Receita

1. Página com `<meta charset="utf-8">` (sem isso o acento quebra). Carrega a fonte (`scripts/fontes/Inter-opsz-wght.ttf`, licença OFL) e espera `document.fonts.load('600 40px Inter')` antes do primeiro quadro.
2. Cria o tema: `C.tema('luneta')`, `'lunetaEscuro'`, `'claro'`, `'escuro'`, ou `C.tema('luneta', {acento:'#C98A42', fonte:'Inter'})`. A cor do texto sobre o acento sai sozinha pelo contraste.
3. Escolhe **um** componente por tela, com 80 a 90% da largura, mais uma frase. O resto fica vazio.
4. Anima passando `k`. Toda peça aceita `u` (px por ponto): 2,5 é o padrão em 1080 de largura; 3 a 3,4 quando a peça é a estrela da cena.

```js
const C = Componentes, T = C.tema('luneta', {fonte: 'Inter'});
function quadro(ctx, t) {                       // t em segundos
  ctx.fillStyle = T.fundo; ctx.fillRect(0, 0, 1080, 1920);
  C.notificacao(ctx, {x: 65, y: 820, w: 950, u: 2.7, k: C.mola(t - 0.2), dy: 160,
    icone: 'filme', titulo: 'Vídeo pronto', texto: 'Teu reel chegou.', hora: 'agora'}, T);
}
```

Clique com cursor, tudo na mesma conta:

```js
const anda = C.sai((t - 0.2) / 0.6);
const k = t < 0.9 ? 0 : t < 0.99 ? (t - 0.9) / 0.09 : 1 - C.mola(t - 0.99, 0.35, 0.7);
C.botao(ctx, {x: 90, y: 1400, w: 900, h: 150, texto: 'Quero editar', k}, T);
C.cursorSeta(ctx, {x: C.mix(1000, 700, anda), y: C.mix(1800, 1490, anda), tam: 90, k}, T);
```

## Valores

| O quê | Valor | Origem |
|---|---|---|
| Mola de folha, notificação e janela | resposta 0,5, amortecimento 0,825 (passa 1,0% em 0,44 s) | dito / calculado |
| Mola de interruptor e menu | 0,35 / 0,825 | estimado |
| Pressão do botão | escala 0,955, desce em 0,09 s | estimado |
| Itens em sequência | 60 a 70% de sobreposição (`C.escalona`) | estimado |
| Linha de lista, canto, recuo | 52, 26 e 16 pt | medido |
| Interruptor | trilho 64x28, cápsula 39x24, folga 2 pt | medido |
| Folha | 52% da altura, fundo com 20% de preto | medido |
| Widget pequeno | 158x158 pt, margem 16 | dito |
| Busca | cerca de 5,6:1 | medido |

Tudo com a origem em `references/medidas.md`. Todas as funções e parâmetros em `references/api.md`.

## Regras

- Nada de bolinha. Botões internos são cápsulas, a agulha tem cabeça quadrada, e não existe indicador de "digitando" com pontinhos.
- Nada de anéis de atividade: a Apple proíbe usar fora do contexto deles e em marketing. Usa um anel só ou barra em etapas.
- Sem logo, ícone ou fonte SF da Apple. `botaoMensagem` é desenho próprio, não o símbolo do WhatsApp.
- Preço, nota e prazo só com dado real do cliente.
- Texto dentro da peça: no mínimo 30 px no canvas de 1080 pra ler no celular. O `u` resolve isso.

## Erros comuns

- **Peça pequena demais**: aumentou `w` mas não o `u`. Os dois andam juntos.
- **Sombra some ou explode ao dar zoom**: usa `C.sombra` ou `C.superficie`, que corrigem a escala do ctx.
- **Fonte errada no primeiro quadro**: faltou esperar a fonte.
- **Duas coisas andando ao mesmo tempo**: o cursor chega, o botão responde, aí a próxima peça entra.
- **k animado linear**: passa por `C.mola`, `C.sai` ou `C.suave`. Só `progresso` e `busca` ficam bem quase lineares.
- **Peça estática**: enquanto o texto é lido, algo dela precisa andar (barra, preço, interruptor), não a câmera à toa.

## Como conferir

1. `node scripts/teste.js` (4 temas, NaN, quadro repetível, save/restore).
2. `flock /tmp/apple-pesado.lock <python com playwright> scripts/folha.py /tmp/folha.png 0.35 1` e abre as duas imagens: o meio do movimento também precisa estar bonito.
3. Reduz um quadro pra 360 px de largura: se não der pra ler, sobe o `u`.

Veja `assets/amostra-claro.jpg`, `assets/amostra-escuro.jpg` e `assets/amostra-meio-do-movimento.jpg`.
