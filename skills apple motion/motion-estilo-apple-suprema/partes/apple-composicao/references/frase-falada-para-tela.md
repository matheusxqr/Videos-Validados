# Da frase falada pro texto de tela, em português

A voz conta. A tela só mostra a palavra que decide. Se a tela repete a frase inteira, vira legenda.

## O que a Apple faz (medido no texto das páginas, 28 e 29/12/2026)
Contei os títulos h1 a h3 sem repetição, rodapé incluído.

| Página | Títulos | Mediana | 9 em cada 10 têm até | Exclamações |
|---|---|---|---|---|
| br/iphone-18-pro | 95 | 4 palavras, 25 letras | 7 palavras | 0 |
| br/iphone-air | 96 | 4 palavras, 26,5 letras | 10 palavras | 0 |
| br/airpods-pro | 63 | 4 palavras, 27 letras | 8 palavras | 0 |
| br/os/ios | 54 | 5 palavras, 28,5 letras | 8 palavras | 0 |
| br/apple-intelligence | 71 | 5 palavras, 27 letras | 9 palavras | 0 |

- **Ponto final em título.** De 51% a 69% dos títulos brasileiros terminam em ponto. Ele dá peso e separa ideias curtas: "Mais pessoal. Mais poderosa."
- **Frase picada em blocos.** "Finíssimo. Levíssimo. E incrivelmente resistente." Cada bloco pode ser uma entrada na tela.
- **Pergunta e resposta seca.** "Vale trocar? Com certeza."
- **O português é adaptado, não traduzido.** "There's a new Pro in charge." virou "Um Pro reenergizado." Reescreve até soar daqui.
- **Fala do cotidiano com moderação.** "Tá na mão", "Vai que você precisa".

## Regras
1. **Uma ideia por tela, de 1 a 4 palavras.** Até 6 só no gancho. Máximo de 3 linhas e uns 13 caracteres por linha em 148 px.
2. **Corta nesta ordem:** o que a voz já resolve ("por muito tempo", "muitas vezes"), depois conectivos ("mas", "e", "que"), depois verbo de ligação ("são", "é"). Fica substantivo, número ou verbo forte.
3. **Não promete mais que a fala.** "Mais de cinquenta" vira "+50", nunca "50" nem "centenas". "Muitas vezes atrasava" não vira "sempre atrasa".
4. **Número sempre em algarismo e sozinho**, com a unidade embaixo: "+50" e "clientes satisfeitos".
5. **Quebra por sentido.** Nunca deixa no fim da linha: artigo, preposição, "que", "e", "não", nem o número longe da unidade. Certo: "Criativos / que escalam / de verdade?". Errado: "Criativos que / escalam de / verdade?".
6. **Usa a mesma palavra que a voz diz**, pra ouvido e olho baterem. Trocar por sinônimo só quando encurta muito.
7. **Entra junto com a palavra-gatilho**, até 0,1 s antes dela. Não entra no começo da frase. (Regra de edição, estimada, não vem da Apple.)
8. **Tempo de leitura:** parado por `max(0,8 s; letras / 15)`. O guia da Netflix pra português do Brasil aceita até 17 letras por segundo; 15 dá folga.
9. **Ponto final sim, exclamação não.** Rótulo dentro de cartão, legenda de número e botão ficam sem ponto.
10. **Uma palavra em destaque por tela**, em cobre ou latão, ou nenhuma. Sem itálico, sublinhado nem CAIXA ALTA.
11. **Tela sem texto também vale.** Se o vídeo do portfólio está na tela, deixa ele falar.

## Aplicado ao roteiro
107 palavras. **Os tempos são estimados** (divisão proporcional às letras, em 45 s). Troca pelos do áudio final, usando a palavra-gatilho. Os números de layout são os de [composicao-vertical.md](composicao-vertical.md).

| Tempo | A voz diz | A tela mostra | Gatilho | Layout |
|---|---|---|---|---|
| 0,0 a 3,6 | Você precisa de criativos que escalam de verdade? | Criativos / que escalam / de verdade? | cada linha na sua palavra | 1 |
| 3,6 a 8,7 | Por muito tempo, criativos editados com qualidade dependiam de um profissional | Sobrelinha "Edição com qualidade", título "Só com um / profissional." | "profissional" | 2, objeto apagado |
| 8,7 a 10,9 | que muitas vezes cobrava caro, | Preço / Cobrava caro | "caro" | 6, cartão de cima |
| 10,9 a 13,8 | e muitas vezes entregava fora do prazo. | Prazo / Fora do prazo | "fora" | 6, cartão de baixo |
| 13,8 a 16,6 | Mas agora os seus problemas acabaram. | Caro. / Atrasado. / Acabou. | "acabaram" | 3 |
| 16,6 a 18,8 | Vídeos com edição de alto nível, | Alto nível. | "alto" | 2, com vídeo real rodando |
| 18,8 a 21,3 | por um preço que cabe no seu bolso, | Cabe no / seu bolso. | "cabe" | 1 |
| 21,3 a 23,6 | e uma entrega com excelência. | Entrega com / excelência. | "entrega" | 5 |
| 23,6 a 26,7 | São mais de cinquenta clientes satisfeitos. | +50 / clientes satisfeitos | "cinquenta" | 7 |
| 26,7 a 28,7 | Mais de oitenta vídeos. | +80 / vídeos | "oitenta" | 7, só o número rola |
| 28,7 a 32,5 | Mais de dez estilos de edição validados no portfólio. | +10 estilos. | "dez" | 9, com trabalhos reais |
| 32,5 a 35,8 | E mais de dois anos de experiência em design. | +2 / anos em design | "dois" | 8, os quatro números juntos |
| 35,8 a 37,7 | A Luneta Soluções Digitais | luneta | "Luneta" | 11 |
| 37,7 a 40,9 | veio pra escalar o seu negócio na internet. | Pra escalar / o seu negócio. | "escalar" | 4 |
| 40,9 a 43,0 | Chame agora mesmo no WhatsApp, | Chame agora. / [Chamar no WhatsApp] | "Chame", botão em "WhatsApp" | 12 |
| 43,0 a 45,0 | ou clique no link da bio. | ou clique no link da bio | "link" | 12, mesma tela |

### Decisões que valem explicação
- **"Só com um profissional." usa "dependiam de"**: "só com" diz o mesmo em duas palavras. Se quiser colado na voz, usa "Dependia de / um profissional.".
- **"Atrasado" resume "fora do prazo"** no layout 3, porque a frase completa já apareceu no cartão anterior.
- **"+50" e "+80" ficam na mesma composição.** Só o número e a legenda trocam; são duas falas curtas e trocar de cena daria pressa.
- **"+2" sozinho parece pouco.** Por isso entra fechando os quatro números, no cartão escuro.
- **A tela mostra só "luneta".** A voz diz o nome inteiro, mas a marca aparece sempre só como "luneta".
- **O nome da marca tem tela só dele.** É a única tela escura, então o olho entende que mudou o assunto.
- **Botão e link não competem.** WhatsApp é botão; a bio é uma linha de texto.

### Se precisar cortar mais
Tira nesta ordem: a tela "Só com um profissional.", depois "Entrega com excelência.", depois "Pra escalar o seu negócio.". A voz continua e a tela anterior segura.

## Conferência
Tira o som e lê só as telas em ordem. Tem que dar pra entender: "Criativos que escalam? Caro, atrasado, acabou. Alto nível, cabe no bolso. +50, +80, +10, +2. Luneta. Chame agora." Depois ouve sem olhar. Se os dois lados funcionam sozinhos, a divisão está certa.

## Fontes
- Títulos: HTML público de apple.com e apple.com/br, baixado em 28 e 29/12/2026.
- Leitura: [guia da Netflix pra português do Brasil](https://partnerhelp.netflixstudios.com/hc/en-us/articles/215600497-Portuguese-Brazil-Timed-Text-Style-Guide), visto pelo trecho da busca, não abri a página inteira.
