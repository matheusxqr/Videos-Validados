---
name: apple-promo-servico
description: Monta anúncio vertical que vende um SERVIÇO (edição de vídeo, agência, design) com cara de comercial da Apple, em Canvas 2D 1080x1920 a 60 fps. Traz 12 cenas prontas com linha do tempo, orçamento, calendário, avisos, arquivo entregue, portfólio, chat e botão do WhatsApp, com tempos e código. Use quando pedir promo de agência, anúncio de serviço, vídeo estilo Apple com interface, ou quando a cena estiver abstrata ou com cara de template.
---
# Promo de serviço no estilo Apple

## Ideia central
1. **Um cartão só, que muda de forma.** Clipe vira janela de edição, vira orçamento, calendário, aviso, vídeo, pedido e arquivo entregue. Nada de cartão novo a cada frase.
2. **A tela mostra o que a voz diz.** "Fora do prazo" é uma data que passa do combinado; "alto nível" é o vídeo bruto virando finalizado. Se precisar explicar a imagem, troca.
3. **O vídeo do cliente é o objeto que continua.** Ele aparece no clipe, na janela, na miniatura do pedido, no arquivo e no portfólio.
4. De 2 a 5 palavras por tela. Uma ação por vez.

## Usar
Código em `references/cenas.js`; descrição cena a cena em `references/12-cenas.md`; aparência em `assets/previa-12-cenas-luneta.png`.
```js
const op = {
  marca: dDoLettering,                       // "d" de guias/20-apple-com/marca.json
  midia: (i, X, x, y, w, h) => {},           // desenha o quadro do vídeo i cobrindo a caixa
  final: 3, bruto: 4,                        // índices do MESMO trecho, editado e sem edição
  estilos: ['Motion', 'Vlog', 'Vendas'],     // trocar pelos nomes reais
  preco: undefined                           // só preencher com preço aprovado
};
function comBlur(X, T, rascunho, R, N = 8) { // rascunho = outro canvas do mesmo tamanho; R = contexto dele
  for (let s = 0; s < N; s++) {
    quadro(R, T + s / N / 120, op);
    X.globalAlpha = 1 / (s + 1); X.drawImage(rascunho, 0, 0);
  }
  X.globalAlpha = 1;
}
```
1. Troca `TEMPOS` pelos da voz pronta. Cada cena abre ~0,1 s antes da palavra-gatilho.
2. Confere os tempos internos (`2.6`, `tr=3.0`, `tv=3.8`, `tc`), que também seguem a fala.
3. Sem `op.midia` aparecem blocos bege. São marcadores: **não publicar assim**.

## Valores
| Movimento | Valor | Origem |
|---|---|---|
| Cartão muda de forma | mola 0,55 s, passa ~1% | ajustado a partir do Amir |
| Texto entra | 90 px em 0,5 s, `1-(1-x)^4`, opacidade em 0,22 s | escolha própria |
| Texto sai | 60 px em 0,2 s, acelerando, lado oposto | escolha própria |
| Atraso entre linhas | 0,08 a 0,17 s | Ecomflow, 0,17 medido entre palavras |
| Cursor | chega em 0,5 s, espera 0,18 s, clica | LangEase, medido |
| Clique | cai 8% em 0,10 s e volta em mola | tempo medido; 15% reduzido para 8% |
| Barra até 100 | o que falta cai à metade a cada 0,22 s (0,12 na cena 8, por ser curta) | LangEase, medido |
| Chamada final parada | pelo menos 2,2 s, ideal 4 s | Ecomflow, ~4,5 medido |

Fundo #F6F0E9, texto #2B180A, destaque #A95821, latão #C98A42 só em barra ou sobre fundo escuro. Inter Display 600; títulos de 104 a 190 px, texto de interface nunca abaixo de 42 px. Tudo entre x 65 a 1015 e y 269 a 1248. Uma única tela escura, a da marca.

## Erros comuns
- Tela cheia de menus de programa. Bastam janela, três faixas e agulha.
- Cartão vazio por mais de ~0,15 s na troca. O conteúdo novo começa antes de o cartão parar.
- Sombra que some e volta na troca de cena: usa sempre a função `cartao`.
- Dois textos se cruzando: o que sai deixa a área antes de o outro passar de 50%.
- Clique sem a pausa de 0,18 s parece robô.
- Preço, prazo ou nome de cliente inventado.
- `ctx.filter` pesa no render: já fica só na cena 6; se travar, prepara a versão sem cor antes.
- Objeto redondo solto na tela, confete, vidro com reflexo, celular girando.

## Conferir
1. `node --check references/cenas.js`.
2. Folha com um quadro por cena e outra a cada 0,07 s em volta de cada item de `TEMPOS`: não pode ter tela vazia nem texto cruzado.
3. Ver sem som: a história precisa ser entendida.
4. Ver a 25% do tamanho: todo título legível.
