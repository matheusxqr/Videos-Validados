// Vídeos que aparecem dentro das telas do reel. Pra trocar um vídeo, muda só aqui.
//   { seq: 'a0' }  = v/a0-01.jpg ... v/a0-60.jpg (60 quadros de 810x1440 a 30 fps, toca e volta)
//   { folha: 'h1' } = v/h1.jpg (10x6 quadros de 432x768)
// ffmpeg -ss INICIO -t 2 -i video.mp4 -vf "fps=30,scale=810:1440:force_original_aspect_ratio=increase,crop=810:1440" -q:v 3 v/a0-%02d.jpg
const VIDEOS = {
  gancho: { seq: 'a0' },   // abertura em tela cheia; é o mesmo que cai no programa de edição
  mockups: [               // posição 0 a 4, na ordem usada pelas cenas (vitrine: 3, 1, 0, 2, 4)
    { seq: 'a0' },
    { folha: 'h1', de: 12, ate: 44 },
    { seq: 'a1' },
    { seq: 'a2' },
    { folha: 'h4' },
  ],
};
