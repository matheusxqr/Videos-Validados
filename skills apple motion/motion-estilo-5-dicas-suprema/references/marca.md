# Trocar a identidade sem perder o estilo

1. Pega a identidade oficial: cores, fonte, logo em vetor e regras de uso. Se não achar, pergunta. Nunca desenha um logo aproximado.
2. Monta `paleta.json` do mais escuro ao mais claro: `{"rampa": ["#160c06", "...", "#f3e0c8"], "neutro": "#F6F0E9"}`. A rampa precisa de 6 a 9 tons da mesma família; `neutro` é o fundo claro.
3. Roda `python scripts/recolore.py assets/projeto-v1/src meu/src paleta.json`. Ele troca só os azuis e guarda a claridade de cada cor, então contraste, brilho e sombra ficam iguais. Copia `video.html` e `fonts/` à mão: o script só grava os `.js`.
4. Roda uma vez, sobre a origem limpa. Rodar de novo sobre arquivo já editado estraga as cores novas.
5. Confere uma folha com fundo claro, fundo de cor e fundo escuro. Texto pequeno precisa continuar lendo.
6. Logo: usa os caminhos do SVG em `Path2D`, uma cor por fundo conforme a regra da marca. Letra por letra pode entrar com `trilha(SALTO, q)`; o logo não amassa nem estica.
7. Fonte da interface: mantém a Plus Jakarta Sans, que casa com os tamanhos medidos, salvo se a marca exigir outra. Se trocar, confere a largura de todos os textos.

Os nomes internos (`'azul'`, `COR.navy`) continuam iguais depois da troca: são papéis, não cores.
