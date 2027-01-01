# Medidas e de onde vieram
Todos os keynotes: podcast oficial "Apple Events", 29,97 qps, medidos em 960x540. Dobra os pixels pra ter 1920.

| Movimento | Fonte | Curva | Duração | Tipo |
|---|---|---|---|---|
| Recuo pro bento, AirPods Pro 3 | 09/2025, 12:17,35 | bezier(.17,.39,0,.91), zoom log | 2,47 s | medido, erro 0,4% |
| Recuo pro bento, iPhone 17 | 09/2025, 39:47,4 | bezier(.20,.53,0,.92), zoom log | 1,62 s | medido, erro 1,2% |
| Ladrilhos do bento | 09/2025 | opacidade reta | 0,6 s cada, 0,1 s entre eles, primeiro em 0,55 s | medido |
| Barra de gráfico | 09/2024, 45:53,4 | bezier(.54,.61,0,.95) | 0,78 s, 0,167 s entre elas | medido, erro 0,08% |
| Rótulo da barra | 09/2024 | opacidade acelerando | 0,33 s, 0,4 s depois da barra | medido |
| Número gigante | 05/2024, ~18:25,5 | bezier(.53,.34,.01,1), escala log 5,3 a 1 | 0,93 s | medido, erro 0,1% |
| Legenda do número gigante | 05/2024 | opacidade | 0,33 s, 0,2 s depois do número | medido |
| Dígitos do NumberFlow | código aberto | equivale a mola 0,61 s | 900 ms; opacidade 450 ms | lido no código; equivalência calculada |

Layout do bento (AirPods, 960): vão 8, margem ~7, raio ~16 (estimado), 14 ladrilhos.

**Escolha minha, não medida na Apple:** as molas de cada contador (0,80, 1,15, 1,0 e 1,0), a câmera entre cartões (0,72), o "+", a entrada dos cartões, e o encurtamento do retorno (0,35 e 0,45 s) porque são só 4 ladrilhos.

Prints: `../assets/4-apple-bento-abrindo.jpg`, `../assets/5-apple-barras.jpg`, `../assets/6-apple-numero-gigante.jpg`.
Guias completos: `guias/08-bento-e-numeros/` na raiz de apple-motion.
