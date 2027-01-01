import {continueRender, delayRender, staticFile} from 'remotion';

let pronto = false;
export const carregarFontes = () => {
  if (pronto || typeof document === 'undefined') return;
  pronto = true;
  const h = delayRender('fontes');
  const a = new FontFace('Anybody', `url(${staticFile('fontes/Anybody.ttf')})`, {weight: '100 900', stretch: '50% 150%'});
  const b = new FontFace('Archivo', `url(${staticFile('fontes/Archivo.ttf')})`, {weight: '100 900', stretch: '62% 125%'});
  Promise.all([a.load(), b.load()])
    .then((fs) => {
      fs.forEach((f) => document.fonts.add(f));
      continueRender(h);
    })
    .catch((e) => {
      console.error('fonte', e);
      continueRender(h);
    });
};
carregarFontes();
