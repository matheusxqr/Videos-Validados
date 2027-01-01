/* Linha do tempo do vídeo. Tudo é função do tempo: posição em QUADROS (30 por segundo), sem relógio nem sorteio. */
(() => {
  const FPS = 30;
  const s = q => q / FPS;
  const $ = id => document.getElementById(id);
  const tl = gsap.timeline({ paused: true });

  // ---------- palavras: 14 px de baixo pra cima, desfoque de 18 px, 4,5 quadros, desacelerando ----------
  document.querySelectorAll(".p").forEach(p => {
    const q = parseFloat(p.dataset.q);
    if (q < 0) return;
    const de = +(p.dataset.de ?? 14), borrao = +(p.dataset.b ?? 18);
    tl.fromTo(p, { opacity: 0, y: de, filter: `blur(${borrao}px)` }, { opacity: 1, y: 0, filter: "blur(0px)", duration: .15, ease: "power2.out", immediateRender: true }, s(q));
  });

  // ---------- Cortella: um recorte por quadro, escala fixa 0,9812, x medido e alisado (px do canto esquerdo) ----------
  const CORTELLA = {
    a: { q0: 0, fonte: q => q + 2, y: 859.7,
      x: [-480.7, -478.2, -475.3, -471.9, -468.1, -463.9, -459.4, -454.5, -449.3, -443.8, -438.1, -432.2, -426, -419.8, -413.5, -407.1, -400.8, -394.5, -388.3, -382.3, -376.5, -371, -365.9, -361.2, -356.9, -353.1, -349.8, -346.9, -344.6, -342.6, -341, -339.8, -338.8, -337.9, -337, -336.1, -335.1, -334, -332.7, -331.3, -329.8, -328.2, -326.5, -324.9, -323.5, -322.4] },
    b: { q0: 508, fonte: q => q + 2, y: 860,
      x: [3.1, 11.2, 20, 29, 38.3, 47.6, 56.8, 65.8, 74.5, 82.7, 90.4, 97.6, 104.1, 110, 115.3, 119.9, 123.8, 127, 129.6, 131.4, 132.6, 133, 132.8, 131.8, 130.1, 127.6, 124.4, 120.6, 115.9, 110.6, 104.6, 97.8, 90.4, 82.2, 73.5, 64.1, 54.2, 43.8, 33, 22.1, 11, 0] },
    c: { q0: 640, fonte: q => Math.min(q + 3, 670), y: 859.1, // o vídeo congela no 670
      x: [7, 6.7, 6.5, 6.3, 6.1, 5.8, 5.6, 5.3, 5, 4.7, 4.4, 4, 3.7, 3.3, 2.8, 2.4, 1.9, 1.4, 0.9, 0.4, -0.2, -0.7, -1.3, -1.9, -2.5, -3.1, -3.7, -4.3, -4.9, -5.5, -6, -6.6, -7.1, -7.6, -8.1, -8.5, -8.9, -9.2, -9.4, -9.4, -9.4, -9.4, -9.4, -9.4, -9.4, -9.4, -9.4] },
  };
  document.querySelectorAll(".cortella").forEach(caixa => {
    const { q0, fonte, x, y } = CORTELLA[caixa.dataset.serie];
    x.forEach((px, i) => {
      const im = new Image();
      im.src = `material/cortella/${caixa.dataset.serie}${String(fonte(q0 + i)).padStart(3, "0")}.png`;
      caixa.append(im);
      gsap.set(im, { x: px, y, scale: .9812, transformOrigin: "0 0", visibility: "hidden" });
      tl.set(im, { visibility: "inherit" }, s(q0 + i - .02)); // inherit: some junto com a cena
      if (i < x.length - 1) tl.set(im, { visibility: "hidden" }, s(q0 + i + .98));
    });
  });

  // ---------- trocas de cena verticais: a que sai sobe e cresce (3 quadros, acelerando), a que entra vem de baixo (4 quadros, freando) ----------
  // as duas pontas são iguais: escala 1,45, 32% da altura e borrão só vertical de 130 px, com curva quadrática
  const palco = id => document.querySelector(`#${id} > .palco`);
  const LONGE = { escala: 1.45, y: 614.4, borrao: 130 };
  function vertical(id, q0, quadros, sai) {
    const el = palco(id), url = `url(#borra${id.slice(1)})`, desfoque = document.querySelector(`#borra${id.slice(1)} feGaussianBlur`);
    const longe = { scale: LONGE.escala, y: sai ? -LONGE.y : LONGE.y }, perto = { scale: 1, y: 0 };
    const b0 = { attr: { stdDeviation: "0 0" } }, b1 = { attr: { stdDeviation: `0 ${LONGE.borrao}` } };
    const t = { duration: s(quadros), ease: sai ? "power1.in" : "power1.out", immediateRender: false };
    tl.set(el, { filter: url }, s(q0 + (sai ? .02 : 0)));
    tl.fromTo(el, sai ? perto : longe, { ...(sai ? longe : perto), ...t }, s(q0));
    tl.fromTo(desfoque, sai ? b0 : b1, { ...(sai ? b1 : b0), ...t }, s(q0));
    if (!sai) tl.set(el, { filter: "none" }, s(q0 + quadros - .02));
  }
  const troca = (de, para, q) => { vertical(de, q - 3, 3, true); vertical(para, q, 4, false); };
  troca("c01", "c02", 45);
  troca("c03", "c04", 142);
  troca("c06", "c07", 324);
  troca("c09", "c10", 451);
  troca("c12", "c13", 583);

  // ---------- entrada desfocada: a cena abre de 1,05 a 1 e o desfoque vai de 26 a 0, em 4 quadros a partir do corte ----------
  function entra(id, q0) {
    const el = palco(id), t = { duration: s(4), ease: "power1.out", immediateRender: false };
    tl.fromTo(el, { scale: 1.05 }, { scale: 1, ...t }, s(q0));
    tl.fromTo(el, { filter: "blur(26px)" }, { filter: "blur(0px)", ...t }, s(q0));
    tl.set(el, { filter: "none" }, s(q0 + 3.98));
    if (el.parentNode.classList.contains("claro")) {
      const sobra = Object.assign(document.createElement("div"), { className: "sobra" });
      el.prepend(sobra);
      gsap.set(sobra, { visibility: "hidden" });
      tl.set(sobra, { visibility: "inherit" }, s(q0));
      tl.set(sobra, { visibility: "hidden" }, s(q0 + 3.98));
    }
  }
  entra("c03", 108);
  entra("c05", 213);
  entra("c06", 241);
  entra("c08", 363);
  entra("c09", 396);
  entra("c11", 508);
  entra("c12", 550);

  const expoOut = p => p >= 1 ? 1 : 1 - Math.pow(2, -10 * p); // a exponencial clássica (o GSAP 3.13 usa outra variante)

  // ---------- 01 · o círculo já entra quase cheio (0,94) e abre em 0,6 s ----------
  tl.fromTo("#c01-circulo", { scale: .94 }, { scale: 1, duration: .6, ease: "power2.out" }, 0);

  // ---------- 02 · círculo nasce do centro (0,4 s) e a vaca chega da direita (0,6 s) ----------
  gsap.set("#c02-circulo", { scale: 0 });
  tl.to("#c02-circulo", { scale: 1, duration: .4, ease: "power2.out" }, s(44.61));
  gsap.set("#c02-vaca", { x: 1000 });
  tl.to("#c02-vaca", { x: 0, duration: .6, ease: p => expoOut(p) * (p < 1 ? 1024 / 1023 : 1) }, s(44.58)); // esticada pra pousar em 0 (sem isso falta 1 px no último quadro)
  gsap.set("#c02-risco,#c14-risco", { rotation: -2 });
  // o risco cresce da esquerda; no original gira em torno do próprio meio, por isso a ponta esquerda desce 5,6 px enquanto ele estica
  tl.fromTo("#c02-risco", { scaleX: 0, y: -5.64 }, { scaleX: 1, y: 0, duration: .15, ease: expoOut }, s(89.82));

  // ---------- 03 · a foto cresce 5% em 2 s (sobre 50% 60%), treme quando "tirar." cai e o leite sobe do chão ----------
  gsap.set("#c03-zoom", { transformOrigin: "540px 1152px" }); // 1 = tamanho no quadro 126
  tl.fromTo("#c03-zoom", { scale: .96737 }, { scale: 1.01574, duration: 2, ease: "power2.out", immediateRender: false }, s(107.27));
  tl.fromTo("#c03-zoom", { y: 0 }, { y: 14.76, duration: s(35.16), ease: p => (1 - p) ** 2 * Math.cos(2 * Math.PI * p * 35.16 / 12.67), immediateRender: false }, s(127.53));
  gsap.set("#c03-leite", { opacity: 0 });
  tl.set("#c03-leite", { opacity: 1 }, s(126.04));
  tl.fromTo("#c03-leite", { y: 0 }, { y: -28.3, duration: .22, ease: "power1.in" }, s(126.04));

  // ---------- 04 · a multidão: a câmera abre de 1,651 a 0,9815 durante a cena inteira (curva cúbica), em torno de (539,6, 1189,2) na tela ----------
  gsap.set("#c04-zoom", { x: -3.72, y: -4.6, transformOrigin: "543.32px 1193.8px" });
  tl.fromTo("#c04-zoom", { scale: 1.6509 }, { scale: .98154, duration: s(71), ease: "power2.out", immediateRender: false }, s(142));

  // ---------- 05 · o balde desliza da direita (cúbica até o 225) e, no "não", tomba e balança sobre a própria base ----------
  gsap.set("#c05-balde", { transformOrigin: "458.728px 719.711px" }); // (540,1656) na tela
  tl.fromTo("#c05-balde", { x: 259.24 }, { x: 0, duration: s(12.06), ease: "power2.out", immediateRender: false }, s(213));
  // a foto foi feita com o balde a -5,53° (quadro 234): o repouso é +5,53
  tl.fromTo("#c05-balde", { rotation: 5.53 }, { rotation: 21.53, duration: s(18), ease: p => Math.exp(-1.3176 * p) * Math.cos(2 * Math.PI * p * 18 / 17.644) }, s(223.2));

  // ---------- 06 · os ponteiros vão de 8:30 a 15:30 em 52 quadros e o círculo abre junto, na mesma curva ----------
  const giro = { duration: s(52.1), ease: "power2.inOut", immediateRender: false };
  gsap.set("#c06-hora,#c06-minuto", { svgOrigin: "539.5 1366" });
  tl.fromTo("#c06-hora", { rotation: 255 }, { rotation: 465, ...giro }, s(240.99));
  tl.fromTo("#c06-minuto", { rotation: 180 }, { rotation: 180 + 360 * 7, ...giro }, s(240.99));
  tl.fromTo("#c06-circulo", { scale: .9 }, { scale: 1, ...giro }, s(240.99));
  // deu a hora, o despertador toca: o corpo inteiro vai e volta a cada quadro, 2,2° no 294 e morrendo com (1-p)³, em torno do meio do círculo
  gsap.set("#c06-corpo", { transformOrigin: "540px 1298px" });
  tl.fromTo("#c06-corpo", { rotation: 0 }, { rotation: 2.294, duration: s(30.5), immediateRender: false,
    ease: p => { const t = .5 + 30.5 * p; return -((1 - t / 86.2) ** 3.036) * Math.cos(Math.PI * t); } }, s(293.5));

  // ---------- 07 · a porteira abre as duas folhas até 63,6°, em 0,65 s ----------
  const abre = { duration: s(19.52), ease: "power2.inOut" };
  tl.fromTo("#c07-porta-e", { rotationY: 0 }, { rotationY: -63.58, ...abre }, s(337.77));
  tl.fromTo("#c07-porta-d", { rotationY: 0 }, { rotationY: 63.58, ...abre }, s(337.77));
  tl.fromTo("#c07-circulo", { y: 260 }, { y: 0, duration: s(20.76), ease: "power2.out", immediateRender: false }, s(324));
  // no original a linha "entrar num" some entre 339 e 343 e volta inteira no 344
  tl.set("#c07-entrar", { visibility: "hidden" }, s(338.98));
  tl.set("#c07-num", { visibility: "hidden" }, 0);
  tl.set("#c07-entrar,#c07-num", { visibility: "inherit" }, s(343.98));

  // cordas: ficam paradas e são reveladas de uma ponta à outra (a janela vai de 60 px fora da tela até o fim), em exponencial
  const revela = (id, q0, seg, daDireita) => tl.fromTo(id, { clipPath: daDireita ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: seg, ease: expoOut }, s(q0));

  // ---------- 08 · as duas metades da corda (a direita é a esquerda espelhada) crescem dos lados até o meio ----------
  revela("#c08-corda-e", 363.9, .3);
  revela("#c08-corda-d", 363.9, .3);
  // o círculo nasce do centro (0,4 s) e o nó estala no lugar (passa do tamanho e volta)
  tl.fromTo("#c08-circulo", { scale: 0 }, { scale: 1, duration: .4, ease: "power2.out" }, s(365.39));
  gsap.set("#c08-no", { transformOrigin: "390px 160px", visibility: "hidden" });
  tl.set("#c08-no", { visibility: "inherit" }, s(369.3));
  tl.fromTo("#c08-no", { scale: .4 }, { scale: 1, duration: s(9.52), ease: "back.out(2)", immediateRender: false }, s(369.39));

  // ---------- 09 · as pernas sobem dentro da máscara; em "pernas" o verde salta 46 px e a foto cresce 6%; depois as cordas ----------
  gsap.set("#c09-pernas", { transformOrigin: "280.015px 501.017px" }); // (535,1330) na tela
  tl.fromTo("#c09-pernas", { y: 161 }, { y: 0, duration: .5, ease: "power2.out", immediateRender: false }, s(395.95));
  tl.fromTo("#c09-verde", { x: 0, y: 0 }, { x: 46, y: -46, duration: .3, ease: expoOut }, s(419.68));
  tl.to("#c09-pernas", { scale: 1.0586, duration: .3, ease: expoOut }, s(419.68));
  revela("#c09-corda-1", 421.2, .35);
  revela("#c09-corda-2", 424.8, .35, true);

  // ---------- 10 · a bota espera escura e desfocada; em "bosta" ela bate no chão, treme e solta 33 respingos ----------
  gsap.set("#c10-bota", { transformOrigin: "619px 1757px" }); // (529,1667) na tela
  // a foto acende de 0 a 38% (power2.out, 22 quadros) por cima de um fundo que já tem luz própria: é ele que segura os pretos em ~14.
  // o zoom de espera é reto; em 483,24 o zoom, a luz e o foco chegam juntos, em 3,56 quadros
  gsap.set("#c10-bota", { opacity: 0, filter: "blur(23.4px)" });
  tl.fromTo("#c10-bota", { opacity: 0 }, { opacity: .381, duration: s(21.9), ease: "power2.out", immediateRender: false }, s(450.6));
  tl.fromTo("#c10-bota", { scale: 1.1532 }, { scale: 1.109, duration: s(32.64), ease: "none", immediateRender: false }, s(450.6));
  tl.fromTo("#c10-bota", { scale: 1.109, opacity: .381, filter: "blur(23.4px)" }, { scale: 1, opacity: 1, filter: "blur(0px)", duration: s(3.56), ease: "power1.in", immediateRender: false }, s(483.24));
  tl.set("#c10-bota", { filter: "none" }, s(486.9));
  // a tremida é uma batida só (486,2): some em exponencial, com um ritmo em x e outro em y
  const treme = (ritmo, quadros) => p => Math.exp(-.235 * quadros * p) * Math.cos(ritmo * quadros * p);
  tl.fromTo("#c10-tremor", { x: 0 }, { x: 26, duration: s(21), ease: treme(1.8834, 21), immediateRender: false }, s(486.2));
  tl.fromTo("#c10-tremor", { y: 0 }, { y: 34.6, duration: s(21), ease: treme(1.4622, 21), immediateRender: false }, s(486.2));
  // respingos: todos saem de (540,1564) no 486,23, com a mesma gravidade. [vx, vy (px por quadro), raio x, raio y, cinza]
  const PINGOS = { q0: 486.23, x: 540, y: 1564, g: 3.786, dura: 20.77, cinza: ["#1c1c1e", "#2a2a2c", "#3a3a3c"], lista: [
    [36.95, -19.98, 5.2, 6.6, 0], [-35.41, -10.62, 4.9, 7.8, 0], [-15.12, -21.97, 8.7, 11.2, 0], [-5.35, -39.75, 18, 21.2, 0], [-7.65, -25.19, 6.4, 7.6, 1],
    [14.73, -19.75, 9.9, 15.2, 0], [-31.64, -31.39, 21, 22.1, 2], [-27.99, -46.07, 12.6, 18.3, 1], [1.76, -30.09, 6.8, 10, 1], [-27.46, -8.16, 21.6, 27.2, 0],
    [44.39, -21.94, 14, 20, 1], [-28.03, -52.47, 15.4, 23, 2], [-52.47, -38.15, 11.3, 16.7, 2], [29.77, -36.84, 24.3, 32.7, 0], [-17.99, -23.4, 8.6, 11.6, 1],
    [-23.71, -41.41, 11.9, 14.7, 1], [-25.04, -33.94, 24.7, 36.6, 2], [23.21, -49.59, 4.2, 5, 2], [22.01, -27.45, 6.7, 6.8, 0], [26.45, -22.62, 4.2, 5.7, 2],
    [-27.55, -36.47, 5, 7.1, 0], [-25.11, -53.48, 4.4, 4.3, 1], [-46.01, -18.07, 21.8, 24.6, 1], [-22.6, -26.38, 12.6, 13.4, 2], [4.97, -42.65, 20.9, 28.9, 2],
    [-32.45, -20.59, 4.5, 4.3, 2], [35.59, -25.13, 14.7, 17.9, 1], [6.01, -42.9, 10.3, 14.1, 1], [-59.95, -17.68, 18.1, 21.4, 0], [26.1, -53.61, 21.4, 29.6, 1],
    [12.59, -23.7, 5.7, 7.6, 2], [27.69, -50.58, 5.6, 6.4, 1], [-4.63, -32.46, 13.7, 15.8, 0]
  ] };
  PINGOS.lista.forEach(([vx, vy, rx, ry, tom]) => {
    const el = document.createElement("i"), T = PINGOS.dura, y = vy * T + PINGOS.g * T * T / 2;
    el.style.cssText = `left:${PINGOS.x - rx}px;top:${PINGOS.y - ry}px;width:${2 * rx}px;height:${2 * ry}px;background:${PINGOS.cinza[tom]}`;
    $("c10-pingos").append(el);
    gsap.set(el, { visibility: "hidden" });
    tl.set(el, { visibility: "inherit" }, s(PINGOS.q0));
    tl.fromTo(el, { x: 0 }, { x: vx * T, duration: s(T), ease: "none", immediateRender: false }, s(PINGOS.q0));
    tl.fromTo(el, { y: 0 }, { y, duration: s(T), ease: p => (vy * T * p + PINGOS.g * T * T * p * p / 2) / y, immediateRender: false }, s(PINGOS.q0));
  });

  // ---------- 11 · o banquinho já está pendurado no canto, torto; cai girando e quica (0,75 s), e balança depois da segunda batida ----------
  gsap.set("#c11-queda", { transformOrigin: "263px 1572px" });
  tl.fromTo("#c11-queda", { y: -1506.2, rotation: -28.06 }, { y: 0, rotation: 0, duration: .75, ease: "bounce.out" }, s(521.01));
  gsap.set("#c11-banco", { transformOrigin: "271.954px 220.918px", rotation: 3.86 }); // o mesmo ponto; a foto é a do quadro 540, 3,86° antes do repouso
  tl.fromTo("#c11-banco", { rotation: 3.86 }, { rotation: 8.92, duration: s(14.6), ease: p => Math.exp(-.1693 * 14.6 * p) * Math.cos(2 * Math.PI * p * 14.6 / 10.065), immediateRender: false }, s(535.385));
  tl.fromTo("#c11-sombra i", { scaleX: 0 }, { scaleX: 1, duration: .25, ease: "power1.in" }, s(520.92)); // a sombra abre da esquerda enquanto ele cai
  // no original "sentar" some só no 511
  tl.set("#c11-sentar", { visibility: "hidden" }, s(510.98));
  tl.set("#c11-sentar", { visibility: "inherit" }, s(511.98));

  // ---------- 12 e 13 · a luz verde atrás do copo, pintada ponto a ponto com um grão fixo ----------
  // São ~90 níveis de verde pra 800 px: em degradê comum aparecem anéis. Aqui a conta é fracionária e o grão, sempre o mesmo, desmancha os degraus.
  // Parada, a luz mora dentro do .palco (o copo soma por cima). Nas trocas verticais ela passa pra trás dele, já borrada nesta conta: no borrão
  // do navegador (luz linear em 8 bits) o verde escuro só tem os níveis 0, 13, 22, 28, 34... e os anéis voltam.
  // O vão do copo, entre as paredes, também é escuro: nas trocas entra o copo sem ele (copo-vao.png) e a luz que saiu (copo-vao.js) soma aqui.
  const GRAO = 1.5, MALHA = 8; // desvio do grão, em níveis; a cor é calculada a cada 8 px e interpolada no meio
  const PRETO = [3, 3, 5], VERDE = [45, 218, 100];
  const LUZ = {
    // 12: um cone reto que acende em 0,5 s até 43% do verde
    c12: { de: 550, ate: 583, x: 541, y: 1272, rx: 352, ry: 488, sai: true,
      cores(q) { const f = .43 * (1 - (1 - Math.min(1, Math.max(0, (q - 549.75) / 15))) ** 3); return [[0, ...PRETO.map((p, i) => p + f * (VERDE[i] - p))], [1, ...PRETO]]; } },
    // 13: maior e sempre acesa [distância do centro, r, g, b]
    c13: { de: 583, ate: 640, x: 537, y: 1228, rx: 710, ry: 862, sai: false,
      cores: () => [[0, 13, 89, 41], [.3, 11, 64, 30], [.5, 6, 44, 18], [.6, 2, 36, 12], [.7, 1, 28, 9], [.8, 2, 20, 6], [.9, 2, 12, 4], [1.02, ...PRETO]] },
  };
  const linear = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
  const srgb = v => 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);
  const VAO = window.COPO_VAO, vao = Uint8Array.from(atob(VAO.luz), c => c.charCodeAt(0));
  let grao;
  function sorteiaGrao() { // mulberry32 com semente fixa: o mesmo grão em qualquer máquina, um por ponto e por cor, de distribuição triangular
    let a = 20261229;
    const u = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    grao = new Float32Array(1080 * 1920 * 3).map(() => (u() - u()) * 2.4495 * GRAO);
  }
  function luz(cena, q) {
    const L = LUZ[cena], dentro = $(cena + "-luz"), fora = $(cena + "-luz-fora"), cores = L.cores(q);
    const k = L.sai ? Math.max(0, (q - L.ate + 3) / 3) ** 2 : Math.max(0, 1 - (q - L.de) / 4) ** 2, andando = k > 1e-4; // a mesma câmera de vertical()
    dentro.style.visibility = andando ? "hidden" : "inherit";
    fora.style.visibility = $(cena + "-copo-vao").style.visibility = andando ? "inherit" : "hidden";
    $(cena + "-copo").style.visibility = dentro.style.visibility;
    const tela = andando ? fora : dentro, chave = JSON.stringify([k, cores]);
    if (tela.chave === chave) return;
    tela.chave = chave;
    if (!grao) sorteiaGrao();

    const base = andando ? [0, 0, 0] : PRETO, fim = cores.at(-1)[0], M = andando ? 4 : MALHA;
    const cor = (d, c) => { let j = 1; while (j < cores.length - 1 && d > cores[j][0]) j++; const [a, b] = [cores[j - 1], cores[j]], f = Math.min(1, (d - a[0]) / (b[0] - a[0])); return a[c + 1] + f * (b[c + 1] - a[c + 1]); };
    const dist = (x, y) => Math.hypot((x - L.x) / L.rx, (y - L.y) / L.ry);
    // andando: soma 25 pontos na vertical em luz linear (o borrão) e desfaz o zoom e a subida da câmera; o fundo, que é quase preto, some como no original
    const TAB = 1024, tab = [0, 1, 2].map(c => Float64Array.from({ length: TAB + 2 }, (_, j) => { const d = j / TAB * fim; return linear(cor(d, c)) * Math.min(1, Math.max(0, cor(d, 1) - PRETO[1]) / 9); }));
    const escala = 1 + (LONGE.escala - 1) * k, desce = (L.sai ? -1 : 1) * LONGE.y * k, pesos = Array.from({ length: 25 }, (_, i) => (i - 12) / 4).map(t => [t * LONGE.borrao * k, Math.exp(-t * t / 2)]);
    const soma = pesos.reduce((a, p) => a + p[1], 0);
    const W = 1080 / M + 2, H = 1920 / M + 2, malha = new Float32Array(W * H * 3);
    const naCena = (i, j) => [540 + (i * M - 540) / escala, 960 + (j * M - 960 - desce) / escala], doVao = andando ? luzDoVao() : null;
    function luzDoVao() { // quanto o vão do copo soma em cada nó: por coluna, o copo sobre o verde em luz linear; depois o mesmo borrão vertical
      const sigma = LONGE.borrao * k, E = new Float32Array(W * H * 3), pesa = new Float64Array(H * VAO.h), linha = r => VAO.y + (r + .5) * VAO.dy;
      for (let j = 0; j < H; j++) for (let r = 0, y = naCena(0, j)[1]; r < VAO.h; r++) pesa[j * VAO.h + r] = Math.exp(-(((linha(r) - y) / sigma) ** 2) / 2) * VAO.dy / sigma / Math.sqrt(2 * Math.PI);
      for (let i = 0; i < W; i++) {
        const x = naCena(i, 0)[0], g = (x - VAO.x) / VAO.dx - .5, a = Math.floor(g), f = g - a, le = (r, c) => c < 0 || c >= VAO.w ? 0 : vao[r * VAO.w + c];
        if (a < -1 || a >= VAO.w) continue;
        for (let r = 0; r < VAO.h; r++) {
          const h = (1 - f) * le(r, a) + f * le(r, a + 1), t = Math.min(1, dist(x, linha(r)) / fim) * TAB, n = t | 0;
          if (h) for (let c = 0; c < 3; c++) {
            const verde = tab[c][n] + (t - n) * (tab[c][n + 1] - tab[c][n]), v = srgb(verde), soma = linear(v + h * (1 - v / 255)) - verde;
            for (let j = 0; j < H; j++) E[(j * W + i) * 3 + c] += pesa[j * VAO.h + r] * soma;
          }
        }
      }
      return E;
    }
    for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < W; i++, o += 3) {
      if (!andando) { const d = dist(i * M, j * M); for (let c = 0; c < 3; c++) malha[o + c] = cor(d, c); continue; }
      const [x, y] = naCena(i, j), v = [0, 0, 0];
      for (const [dy, p] of pesos) { const t = Math.min(1, dist(x, y + dy) / fim) * TAB, a = t | 0; for (let c = 0; c < 3; c++) v[c] += p * (tab[c][a] + (t - a) * (tab[c][a + 1] - tab[c][a])); }
      for (let c = 0; c < 3; c++) malha[o + c] = srgb(v[c] / soma + doVao[o + c]);
    }

    const ctx = tela.getContext("2d"), im = ctx.createImageData(1080, 1920), D = im.data, v = [0, 0, 0];
    for (let y = 0, o = 0; y < 1920; y++) for (let x = 0; x < 1080; x++, o++) {
      const gx = (x + .5) / M, gy = (y + .5) / M, i = gx | 0, j = gy | 0, fx = gx - i, fy = gy - j, a = (j * W + i) * 3, b = a + W * 3;
      for (let c = 0; c < 3; c++) v[c] = (1 - fy) * ((1 - fx) * malha[a + c] + fx * malha[a + c + 3]) + fy * ((1 - fx) * malha[b + c] + fx * malha[b + c + 3]);
      const forca = Math.min(1, Math.max(0, (v[1] - base[1]) / 8)); // onde a luz acaba o grão também acaba: o preto fica liso
      for (let c = 0; c < 3; c++) D[o * 4 + c] = v[c] + forca * grao[o * 3 + c];
      D[o * 4 + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
  }
  // propriedade própria do GSAP: pinta pelo tempo, então qualquer salto na linha do tempo dá o mesmo quadro
  gsap.registerPlugin({ name: "luz", init(alvo, cena) { this.cena = cena; }, render(p, d) { const L = LUZ[d.cena]; luz(d.cena, Math.round((L.de - 1 + (L.ate - L.de + 1) * p) * 1000) / 1000); } });
  for (const c in LUZ) tl.to(`#${c}-luz`, { luz: c, duration: s(LUZ[c].ate - LUZ[c].de + 1), ease: "none", immediateRender: false }, s(LUZ[c].de - 1));

  // ---------- 13 · o leite sobe em linha reta por 1,75 s com o jorro caindo; a onda é uma curva só, com quatro alças que balançam a 9 rad/s ----------
  // cada alça: [x, altura parada em relação ao nível, amplitude, fase]. Quando o jorro para (635,5) a onda cai pra 30% e o nível fica
  const LEITE = { q0: 583, dura: 52.5, nivel: 1772.6, sobe: 856.5, topo: 701.5, alcas: [[305.5, 0, 8.54, -1.022], [538.5, -20.4, 12.79, .386], [538.5, 19.6, 23.4, 2.031], [771.5, -1.4, 8.71, 2.773]] };
  const onda = $("c13-onda"), jorro = $("c13-jorro");
  function leite(q) {
    const n = q - LEITE.q0, cai = n < LEITE.dura, nivel = LEITE.nivel - LEITE.sobe * Math.min(1, n / LEITE.dura);
    const p = LEITE.alcas.map(([x, y, a, f]) => `${x} ${(nivel + y + (cai ? 1 : .3) * a * Math.sin(.3 * n + f)).toFixed(3)}`);
    onda.setAttribute("d", `M${p[0]}C${p[1]} ${p[2]} ${p[3]}V1900H${LEITE.alcas[0][0]}Z`);
    jorro.setAttribute("height", cai ? (nivel - LEITE.topo).toFixed(3) : 0);
  }
  // propriedade própria do GSAP: desenha pelo tempo, então qualquer salto na linha do tempo dá o mesmo quadro
  gsap.registerPlugin({ name: "leite", init(alvo, faixa) { this.faixa = faixa; }, render(p, d) { leite(d.faixa[0] + (d.faixa[1] - d.faixa[0]) * p); } });
  tl.to("#c13-leite", { leite: [583, 640], duration: s(57), ease: "none", immediateRender: false }, s(583));

  // ---------- 14 · corte seco: texto e risco já prontos, só o círculo termina de abrir (0,35 s) ----------
  tl.fromTo("#c14-circulo", { scale: .9 }, { scale: 1, duration: .35, ease: expoOut, immediateRender: false }, s(639.57));

  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
})();
