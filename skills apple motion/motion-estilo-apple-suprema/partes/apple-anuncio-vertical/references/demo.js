// Demo de 13,5 s das receitas. desenha(c,t,{guia}) é função pura do tempo.
(function(raiz){
'use strict';
const A=typeof require!=='undefined'?require('./anuncio-vertical.js'):raiz.AV;
const PERG='#F6F0E9',NOITE='#2B180A',LATAO='#C98A42',COBRE='#A95821',BRANCO='#FFFFFF';
const fundo=(c,cor)=>{c.fillStyle=cor;c.fillRect(0,0,1080,1920);};

function celular(c,x,y,w,miolo){          // aparelho genérico, sangra embaixo
  const h=w*2.05;
  A.ret(c,x,y,w,h,w*.15,NOITE);
  c.save();c.beginPath();c.roundRect(x+22,y+22,w-44,h-44,w*.13);c.clip();
  c.fillStyle=BRANCO;c.fillRect(x,y,w,h);miolo&&miolo(c,x+22,y+22,w-44);c.restore();
}
function listaVideos(c,x,y,w){
  A.texto(c,'Meus vídeos',x+56,y+130,60,NOITE);
  ['Aula 04.mp4','Depoimento.mp4'].forEach((s,i)=>{
    const yy=y+190+i*150;
    A.ret(c,x+40,yy,w-80,126,34,PERG);A.ret(c,x+62,yy+21,84,84,20,i===1?LATAO:'#E2D4C4');
    A.texto(c,s,x+176,yy+78,42,NOITE,{tr:-.015});
  });
}
// Cena 1, 0 a 3,2: gancho pronto antes de 0,6 s.
function gancho(c,t){fundo(c,PERG);A.titulo(c,['Tu grava.','A gente edita.','Pronto pra','postar.'],t,{dest:1,sai:2.42});}
// Cena 2, 3,1 a 6,3: celular chega, texto persegue, clique.
function passo(c,t){
  fundo(c,PERG);
  const x=100+A.chegaLado(t).dx+A.empurrao(t-1.9);
  ['Manda o vídeo','do jeito que está.'].forEach((s,i)=>A.texto(c,s,98+A.chegaTexto(t,i).dx,400+i*104,96,i?COBRE:NOITE));
  celular(c,x,620,880,(q,a,b,w)=>{
    listaVideos(q,a,b,w);
    const p=A.empurrao(t-1.9,{px:.035,dur:.22});       // botão aperta 3,5%
    q.save();q.translate(a+w/2,b+540);q.scale(1+p,1+p);
    A.ret(q,-w/2+40,-66,w-80,132,66,COBRE);A.texto(q,'Enviar',0,20,54,BRANCO,{alinha:'center'});q.restore();
  });
}
// Cena 3, 6,3 a 9: botão vira folha.
function folha(c,t){
  fundo(c,PERG);A.titulo(c,['Escolhe','o formato.'],t,{px:112,passo:120,y:390});
  const f=A.botaoFolha(t-.8,{x:290,y:900,w:500,h:140,r:70},{x:72,y:620,w:936,h:600,r:78});
  A.ret(c,f.x,f.y,f.w,f.h,f.r,t<.8?COBRE:mistura(COBRE,BRANCO,A.lim((t-.8)/.2)));
  if(f.rotulo>0) A.texto(c,'Ver formatos',540,988,56,BRANCO,{alinha:'center',a:f.rotulo});
  ['Vídeo avulso','10 vídeos por mês','20 vídeos por mês'].forEach((s,i)=>{
    const a=A.lim(f.conteudo*1.4-i*.2); if(a<=0) return;
    A.texto(c,s,144,760+i*170,60,i===1?COBRE:NOITE,{a});
    if(i<2){c.save();c.globalAlpha=a;c.fillStyle='#E9DDD0';c.fillRect(144,810+i*170,792,3);c.restore();}
  });
}
function mistura(a,b,k){const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const p=h(a),q=h(b);return 'rgb('+p.map((v,i)=>Math.round(A.mix(v,q[i],k)))+')';}
// Cena 4, 9 a 12: faixas cobrem e viram recapitulação.
function faixas(c,t){
  [COBRE,LATAO,PERG].forEach((cor,i)=>{const y=A.faixaSobe(t,i);if(y<1920){c.fillStyle=cor;c.fillRect(0,y,1080,1920-y);}});
  const cor=[PERG,LATAO,NOITE],tx=[NOITE,NOITE,PERG];
  ['Manda.','Aprova.','Posta.'].forEach((s,i)=>{
    const f=A.FAIXAS[i],dy=A.recap(t-.45,i); if(dy>=1920-f.y) return;
    c.fillStyle=cor[i];c.fillRect(0,f.y+dy,1080,f.h+(i<2?2:0));
    A.texto(c,s,98,f.cy+dy+42,124,tx[i]);
  });
}
// Cena 5: chamada final parada.
function final(c,t){
  fundo(c,NOITE);
  A.titulo(c,['Manda o','primeiro vídeo.'],t,{px:124,passo:136,y:560,cor:PERG,corDest:LATAO,dest:1});
  const e=A.tituloEntra(t-.35,0);
  c.save();c.globalAlpha=e.a;A.ret(c,98,800+e.dy,620,150,75,LATAO);c.restore();
  A.texto(c,'Chama a luneta',98+310,893+e.dy,60,NOITE,{alinha:'center',a:e.a});
}
function desenha(c,t,{guia=false}={}){
  if(t<3.1) gancho(c,t);
  else if(t<6.3) passo(c,t-3.1);
  else if(t<9) folha(c,t-6.3);
  else if(t<12){folha(c,2.7);faixas(c,t-9);}
  else {                                   // cortina: a nova desce por cima
    faixas(c,3);const y=A.cortina(t-12,{dur:.7})-1920;
    c.save();c.beginPath();c.rect(0,y,1080,1920);c.clip();c.translate(0,y);final(c,t-12.25);c.restore();
  }
  if(guia){c.save();c.strokeStyle='#E0115F';c.lineWidth=5;c.setLineDash([22,14]);c.strokeRect(65,269,950,979);c.restore();}
}
const api={desenha,dur:14.5};
if(typeof module!=='undefined'&&module.exports) module.exports=api; else raiz.DEMO=api;
})(typeof window!=='undefined'?window:globalThis);
