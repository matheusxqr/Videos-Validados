// Anúncio vertical 1080x1920. Tudo é função pura do tempo, em segundos.
// "medido" = lido quadro a quadro nos Shorts da Apple; "adaptado" = decisão nossa.
(function(raiz){
'use strict';
const lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const mix=(a,b,k)=>a+(b-a)*k;

function bezier(x1,y1,x2,y2){
  const B=(a,b,s)=>3*(1-s)*(1-s)*s*a+3*(1-s)*s*s*b+s*s*s;
  return x=>{
    x=lim(x); if(x===0||x===1) return x;
    let lo=0,hi=1;
    for(let i=0;i<24;i++){const m=(lo+hi)/2; B(x1,x2,m)<x?lo=m:hi=m;}
    return B(y1,y2,(lo+hi)/2);
  };
}
const C={
  sobe:bezier(0,.1,.3,.9),     // título entrando (medido)
  sai:bezier(.8,0,.65,1),      // saída que acelera (medido)
  assenta:bezier(.2,0,0,1),    // recap assentando (medido)
  faixa:bezier(.7,.2,.5,.8),  // faixa cobrindo a tela (medido)
  troca:bezier(.65,0,.35,1)    // ida e volta suave (adaptado)
};

// Áreas em 1080x1920
const ZONA={x0:65,x1:1015,y0:269,y1:1248};   // orientação da Meta para anúncio
const TEXTO={x0:98,x1:982,y0:298,y1:1200};   // margem medida na Apple, dentro da zona

// 1. Linha entra de baixo pra cima; sentido -1 faz vir de cima.
function tituloEntra(t,i=0,{desloc=57,dur=.3,atraso=.067,sentido=1}={}){
  const k=C.sobe((t-i*atraso)/dur);
  return {dx:0,dy:sentido*desloc*(1-k),a:lim(k)};
}
// 2. Linha sai pra esquerda acelerando, uma depois da outra.
function tituloSai(t,i=0,{dist=1000,dur=.45,atraso=.067}={}){
  return {dx:-dist*C.sai((t-i*atraso)/dur),dy:0,a:1};
}
// 3. Chega pela lateral e freia sozinho (o que falta cai 15,5% a cada 1/30 s).
function chegaLado(t,{dist=1080,razao=.845,corte=.9}={}){
  if(t<=0) return {dx:dist,dy:0,a:1};
  if(t>=corte) return {dx:0,dy:0,a:1};
  const f=Math.pow(razao,30*t), fim=Math.pow(razao,30*corte);
  return {dx:dist*(f-fim)/(1-fim),dy:0,a:1};
}
// Texto que persegue o celular: mais lento e 0,27 s depois.
const chegaTexto=(t,i=0)=>chegaLado(t-.27-i*.067,{dist:940,razao:.87,corte:1.2});

// 4. Empurrão de clique: 24 px e volta em 0,22 s.
function empurrao(t,{px=24,dur=.22}={}){
  return t<=0||t>=dur?0:-px*Math.sin(Math.PI*t/dur);
}
// 5. Botão vira folha. Devolve retângulo, raio e o quanto o conteúdo já apareceu.
function botaoFolha(t,bot,folha,{dur=.3,espera=.1,rev=.3}={}){
  const k=C.assenta(t/dur);
  return {x:mix(bot.x,folha.x,k),y:mix(bot.y,folha.y,k),w:mix(bot.w,folha.w,k),h:mix(bot.h,folha.h,k),
    r:mix(bot.r,folha.r,k),rotulo:1-lim(t/.1),conteudo:lim((t-dur-espera)/rev)};
}
// 6. Uma faixa cobre a tela de baixo pra cima. Topo da faixa i.
function faixaSobe(t,i=0,{dur=.267,atraso=.067}={}){
  const u=t-i*atraso;
  return u<=0?1920:1920*(1-C.faixa((u+.017)/dur));
}
// 7. Três faixas de recapitulação. Limites adaptados: todo texto acima de y 1248.
const FAIXAS=[{y:0,h:595,cy:430},{y:595,h:330,cy:760},{y:925,h:995,cy:1090}];
function recap(t,i){ return (1920-FAIXAS[i].y)*(1-C.assenta((t-i*.17)/.6)); }
// 8. Cortina vertical: a cena nova empurra a velha pra baixo.
function cortina(t,{dur=1.1}={}){ return 1920*C.troca(t/dur); }

// Motion blur: média de n instantes com obturador de 180 graus.
function comBlur(ctx,t,desenha,tela,{n=8,fps=60,obturador=.5}={}){
  const a=tela.getContext('2d'),W=ctx.canvas.width,H=ctx.canvas.height;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  for(let k=0;k<n;k++){
    a.setTransform(1,0,0,1,0,0);a.globalAlpha=1;a.clearRect(0,0,W,H);
    desenha(a,t+(k/n)*obturador/fps);
    ctx.globalAlpha=1/(k+1);ctx.drawImage(tela,0,0);
  }
  ctx.restore();
}

function ret(c,x,y,w,h,r,cor){c.fillStyle=cor;c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));c.fill();}
function texto(c,s,x,y,px,cor,{peso=600,alinha='left',a=1,tr=-.028}={}){
  c.save();c.globalAlpha*=a;c.fillStyle=cor;c.textAlign=alinha;c.textBaseline='alphabetic';
  c.font=peso+' '+px+'px "Inter Display","Inter",sans-serif';
  if('letterSpacing' in c) c.letterSpacing=(tr*px)+'px';
  c.fillText(s,x,y);c.restore();
}
// Título em linhas. entra/sai em segundos de cena; dest = índice da linha em cor.
function titulo(c,linhas,t,{x=98,y=410,px=138,passo=148,entra=0,sai=1e9,cor='#2B180A',corDest='#A95821',dest=-1,sentido=1}={}){
  linhas.forEach((s,i)=>{
    const ordem=sentido>0?i:linhas.length-1-i;
    const e=tituloEntra(t-entra,ordem,{sentido}),o=t>=sai?tituloSai(t-sai,i):{dx:0};
    if(e.a>0) texto(c,s,x+o.dx,y+i*passo+e.dy,px,i===dest?corDest:cor,{a:e.a});
  });
}
const api={lim,mix,bezier,C,ZONA,TEXTO,FAIXAS,tituloEntra,tituloSai,chegaLado,chegaTexto,empurrao,botaoFolha,faixaSobe,recap,cortina,comBlur,ret,texto,titulo};
if(typeof module!=='undefined'&&module.exports) module.exports=api; else raiz.AV=api;
})(typeof window!=='undefined'?window:globalThis);
