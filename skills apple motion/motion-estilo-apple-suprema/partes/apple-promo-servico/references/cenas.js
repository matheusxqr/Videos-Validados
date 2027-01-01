// 12 cenas de anúncio de edição de vídeo, estilo Apple. Canvas 2D 1080x1920.
// quadro(X, T, op) é função pura do tempo T em segundos. Motion blur: tira a média de 8 chamadas em T..T+1/120 (obturador 180° a 60 fps).
// op.marca = caminho "d" do lettering (guias/20-apple-com/marca.json). op.midia(i,X,x,y,w,h) desenha um trabalho real do portfólio (cobre a caixa).
// TEMPOS são estimados: troca pelos do áudio final. Cada cena começa ~0,1 s antes da palavra-gatilho.
const COR={fundo:'#F6F0E9',noite:'#2B180A',latao:'#C98A42',cobre:'#A95821',cinza:'#7A6A5E',trilho:'#F1E7DB',papel:'#FFFFFF',zap:'#1F8F4E'};
const TEMPOS=[0,3.6,8.7,10.9,13.8,16.6,18.8,21.3,23.6,28.7,35.8,40.9,45];
const lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mix=(a,b,k)=>a+(b-a)*k;
const freia=x=>1-Math.pow(1-lim(x),4), acelera=x=>Math.pow(lim(x),3), macio=x=>{x=lim(x);return x*x*(3-2*x)};
const mola=(t,d=.55)=>{if(t<=0)return 0;const x=t/d;return 1-Math.exp(-6*x)*(Math.cos(4*x)+1.5*Math.sin(4*x))}; // passa ~1% do ponto
const progresso=(t,meia=.22)=>t<=0?0:Math.min(100,Math.ceil(100-100*Math.pow(.5,t/meia)-.4)); // medido no LangEase
const clique=(t,tc)=>{const u=t-tc;if(u<0)return 1;if(u<.10)return 1-.08*(u/.10);return 1-.08*Math.exp(-14*(u-.10))*Math.cos(18*(u-.10))};
const vis=(t,a,b,ei=.18,eo=.16)=>macio((t-a)/ei)*(1-macio((t-b+eo)/eo)); // aparece em a, some até b

function ret(X,x,y,w,h,r,c){if(w<=0||h<=0)return;X.fillStyle=c;X.beginPath();X.roundRect(x,y,w,h,Math.min(r,w/2,h/2));X.fill()}
function txt(X,s,x,y,px,c=COR.noite,al='center',peso=600){X.font=`${peso} ${px}px "Inter Display", Inter, sans-serif`;X.letterSpacing=`${(px>=80?-.028:-.015)*px}px`;X.textAlign=al;X.textBaseline='alphabetic';X.fillStyle=c;X.fillText(s,x,y)}
function com(X,a,dy,f){if(a<=.002)return;X.save();X.globalAlpha*=a;X.translate(0,dy);f();X.restore()}
// texto que entra de baixo (de=1) ou de cima (de=-1): 90 px em 0,5 s, opacidade em 0,22 s; sai no lado oposto em 0,2 s
function entra(X,s,x,y,px,t,t0,t1=1e9,o={}){const de=o.de??1,k=freia((t-t0)/.5),s1=acelera((t-t1+.2)/.2);
 com(X,macio((t-t0)/.22)*(1-s1),de*90*(1-k)-de*60*s1,()=>txt(X,s,x,y,px,o.c,o.al,o.peso))}
function midia(X,i,x,y,w,h,r,op){X.save();X.beginPath();X.roundRect(x,y,w,h,Math.min(r,w/2,h/2));X.clip();
 if(op.midia)op.midia(i,X,x,y,w,h);
 else{X.fillStyle=['#D9C3A8','#CDB597','#E3D3C0','#C4A27A','#B98F62'][i%5];X.fillRect(x,y,w,h)} // marcador: troca por vídeo real
 X.restore()}
function onda(X,x,y,w,h,c,sem=1){X.fillStyle=c;const n=Math.floor(w/9);for(let i=0;i<n;i++){const v=.25+.75*Math.abs(Math.sin(i*.9*sem)*Math.sin(i*.23+sem));X.fillRect(x+i*9,y+h/2-h*v/2,5,h*v)}}
function visto(X,x,y,q,k,c){k=lim(k);X.strokeStyle=c;X.lineWidth=q*.17;X.lineCap=X.lineJoin='round';X.beginPath();X.moveTo(x-q*.42,y+q*.02);
 const a=lim(k/.4),b=lim((k-.4)/.6);X.lineTo(x-q*.42+q*.3*a,y+q*.02+q*.3*a);if(b>0)X.lineTo(x-q*.12+q*.56*b,y+q*.32-q*.68*b);if(k>0)X.stroke()}
function cursor(X,x,y,z=1){X.save();X.translate(x,y);X.scale(z,z);X.beginPath();[[0,0],[0,72],[17,57],[29,84],[42,78],[30,52],[53,51]].forEach((p,i)=>i?X.lineTo(...p):X.moveTo(...p));X.closePath();
 X.lineJoin='round';X.lineWidth=9;X.strokeStyle='#fff';X.stroke();X.fillStyle=COR.noite;X.fill();X.restore()}
// cursor anda em 0,5 s e PARA 0,18 s antes de clicar (medido)
const vai=(t,tc,de,ate)=>{const k=freia((t-(tc-.68))/.5);return[mix(de[0],ate[0],k),mix(de[1],ate[1],k)]};

// ---- UM cartão só, que muda de forma da cena 1 à 8 (centro x,y; largura; altura; raio) ----
const G=TEMPOS;
const FORMAS=[
 {t:.55,x:540,y:640,w:820,h:0,r:28},{t:.56,x:540,y:640,w:820,h:236,r:28},      // 1 clipe abre entre as palavras
 {t:G[1],x:540,y:870,w:936,h:756,r:72},                                        // 2 janela + linha do tempo
 {t:G[2],x:540,y:774,w:936,h:800,r:72},                                        // 3 orçamento
 {t:G[3],x:540,y:774,w:936,h:640,r:72},                                        // 4 calendário
 {t:G[4],x:540,y:470,w:936,h:176,r:52},                                        // 5 aviso
 {t:G[5],x:540,y:860,w:520,h:776,r:64},                                        // 6 vídeo vertical
 {t:G[6],x:540,y:900,w:936,h:420,r:72},                                        // 7 pedido
 {t:G[7],x:540,y:860,w:936,h:300,r:72},                                        // 8 entrega
];
function forma(T){const f={...FORMAS[0]};for(let i=1;i<FORMAS.length;i++){const k=mola(T-FORMAS[i].t);if(k)for(const c of ['x','y','w','h','r'])f[c]+=(FORMAS[i][c]-FORMAS[i-1][c])*k}return f}
function cartao(X,f,cor=COR.papel){if(f.h<=1)return;X.save();X.shadowColor='rgba(43,24,10,.10)';X.shadowBlur=60;X.shadowOffsetY=24;ret(X,f.x-f.w/2,f.y-f.h/2,f.w,f.h,f.r,cor);X.restore()}
function dentro(X,f,a,fn){if(a<=.002)return;X.save();X.beginPath();X.roundRect(f.x-f.w/2,f.y-f.h/2,f.w,Math.max(0,f.h),Math.min(f.r,f.w/2,Math.max(0,f.h)/2));X.clip();X.globalAlpha*=a;X.translate(f.x-f.w/2,f.y-f.h/2);fn(f.w,f.h);X.restore()}

const CENAS=[
// 1 GANCHO. "Criativos [clipe] que escalam de verdade?" O clipe abre entre as palavras e as empurra.
(X,t,D,f,op)=>{const k=mola(t-.56);
 entra(X,'Criativos',540,650-190*k,148,t,.05,D);
 dentro(X,f,vis(t,.56,D+.1),(w,h)=>{for(let i=0;i<4;i++)midia(X,i,14+i*(w-28)/4,14,(w-28)/4-4,h*.62,6,op);onda(X,20,h*.72,w-40,h*.2,COR.latao)});
 entra(X,'que escalam',540,742+160*k,148,t,.95,D);entra(X,'de verdade?',540,1059,148,t,1.6,D)},
// 2 EDIÇÃO. Janela do vídeo em cima, três faixas embaixo; a agulha anda e o vídeo da janela troca no corte.
(X,t,D,f,op)=>{entra(X,'Só com um',540,300,112,t,2.6,D);entra(X,'profissional.',540,422,112,t,2.75,D);
 com(X,vis(t,.15,2.6),0,()=>txt(X,'Edição com qualidade',540,420,68));
 dentro(X,f,vis(t,.12,D+.08),(w,h)=>{const p=lim(t/D),xs=[0,.31,.58,1],c=p<.31?0:p<.58?1:2;midia(X,c,56,56,w-112,340,28,op);
  for(let i=0;i<3;i++){const e=freia((t-.35-i*.09)/.45),x=56+(w-112)*xs[i];midia(X,i,x,436+60*(1-e),(w-112)*(xs[i+1]-xs[i])-10,104,16,op)}
  const e2=freia((t-.65)/.45);ret(X,56,564+50*(1-e2),(w-112)*.72,56,16,COR.latao);X.globalAlpha*=e2;onda(X,56,648,w-112,56,COR.cobre,2);X.globalAlpha/=e2||1;
  const ax=56+(w-112)*p;ret(X,ax-3,418,6,300,3,COR.noite);ret(X,ax-17,410,34,40,10,COR.noite)})},
// 3 ORÇAMENTO. Linhas do serviço entram e a barra de valor estica até encher. Sem inventar preço.
(X,t,D,f)=>{dentro(X,f,vis(t,.1,D+.06),(w)=>{txt(X,'Orçamento',72,118,46,COR.cinza,'left');
  ['Edição','Legenda','Ajustes'].forEach((s,i)=>{const e=freia((t-.18-i*.08)/.45);com(X,e,60*(1-e),()=>{txt(X,s,72,230+i*104,56,COR.noite,'left',500);ret(X,w-72-(170+i*50),194+i*104,170+i*50,40,20,COR.trilho);ret(X,72,262+i*104,w-144,2,1,COR.trilho)})});
  const k=freia((t-.75)/.7);ret(X,72,700,w-144,36,18,COR.trilho);ret(X,72,700,(w-144)*mix(.12,1,k),36,18,COR.cobre)});
 entra(X,'Cobrava caro.',144,1010,104,t,.95,D,{al:'left'})},
// 4 CALENDÁRIO. O dia combinado fica marcado; a marca de hoje passa por ele e vai três dias além.
(X,t,D,f)=>{dentro(X,f,vis(t,.1,D+.06),(w)=>{txt(X,'Prazo',72,118,46,COR.cinza,'left');const L=(w-144)/7,cx=i=>72+L*(i+.5);
  ['S','T','Q','Q','S','S','D'].forEach((s,i)=>txt(X,s,cx(i),208,42,COR.cinza,'center',500));
  const hoje=mix(1,6,macio((t-.45)/1.1));ret(X,cx(3)-50,242,100,100,30,COR.trilho);
  ret(X,cx(hoje)-50,242,100,100,30,hoje>3.5?COR.cobre:COR.noite);
  for(let i=0;i<7;i++)txt(X,String(10+i),cx(i),310,46,Math.abs(hoje-i)<.5?'#fff':COR.noite);
  const e=mola(t-.5);ret(X,cx(3)-126,372,252*e,68,34,COR.trilho);if(e>.6)com(X,lim((e-.6)*3),0,()=>txt(X,'combinado',cx(3),419,42,COR.noite))});
 entra(X,'Fora do prazo.',144,1034,104,t,1.45,D,{al:'left'})},
// 5 VIRADA. As duas dores viram avisos e são arrastadas para fora; entra "Acabou."
(X,t,D,f)=>{const s1=acelera((t-1.15)/.32),s2=acelera((t-1.27)/.32);const aviso=(dx,y,a,b,al,h=176,cx=1)=>{X.save();X.globalAlpha*=cx;X.translate(dx,y);cartao(X,{x:540,y:h/2,w:936,h,r:52});X.globalAlpha*=al;
   ret(X,104,36,104,104,28,COR.trilho);if(a==='Preço'){ret(X,128,78,56,20,10,COR.cobre)}else{ret(X,130,62,52,52,12,COR.cobre);ret(X,140,82,32,6,3,'#fff')}
   txt(X,a,240,74,44,COR.cinza,'left',500);txt(X,b,240,134,52,COR.noite,'left');X.restore()};
 const e=mola(t-.22);aviso(1300*s2,mix(382,590,e),'Prazo','Fora do prazo',1,176,macio((t-.22)/.18)); // o segundo sai de trás do primeiro
 aviso(1300*s1,f.y-f.h/2,'Preço','Cobrava caro',vis(t,.12,9),f.h);
 entra(X,'Acabou.',540,800,190,t,1.56,D)},
// 6 ALTO NÍVEL. Vídeo vertical real; uma linha varre do bruto para o finalizado.
(X,t,D,f,op)=>{entra(X,'Alto nível.',540,400,148,t,.55,D);
 dentro(X,f,vis(t,.08,D+.1),(w,h)=>{midia(X,op.final??3,0,0,w,h,0,op);const k=macio((t-.45)/1.1),x=w*k;X.save();X.beginPath();X.rect(x,0,w-x,h);X.clip();X.filter='saturate(.25) contrast(.8) brightness(1.08)';midia(X,op.bruto??3,0,0,w,h,0,op);X.filter='none';if(!op.midia){X.fillStyle='#DDD6CE';X.fillRect(x,0,w,h)}X.restore();
  if(k>0&&k<1)ret(X,x-3,0,6,h,3,'#fff');const c=vis(t,.3,D);X.globalAlpha*=c;ret(X,28,h-88,w-56,12,6,'rgba(255,255,255,.45)');ret(X,28,h-88,(w-56)*lim(t/D),12,6,'#fff')})},
// 7 PREÇO. O vídeo encolhe e vira a miniatura do pedido; botão recebe o clique. Preço real só se ele mandar (op.preco).
(X,t,D,f,op)=>{entra(X,'Cabe no',540,380,140,t,.55,D);entra(X,'seu bolso.',540,530,140,t,.68,D);const tc=1.75,z=clique(t,tc);
 dentro(X,f,vis(t,.12,D+.06),(w)=>{midia(X,op.final??3,56,56,132,132,28,op);txt(X,'Edição de vídeo',226,112,56,COR.noite,'left');txt(X,op.preco??'Do gancho ao arquivo final',226,170,44,COR.cinza,'left',500);
  const e=freia((t-.3)/.45);X.save();X.translate(w/2,296+70*(1-e));X.scale(z,z);ret(X,-(w-112)/2,-64,w-112,128,64,COR.noite);txt(X,'Pedir vídeo',0,18,52,'#fff');X.restore()});
 const p=vai(t,tc,[960,1330],[700,980]);com(X,vis(t,tc-.68,D),0,()=>cursor(X,p[0],p[1],mix(1,.92,(1-z)/.08)))},
// 8 ENTREGA. Linha de arquivo, barra corre até 100 e vira selo "Entregue".
(X,t,D,f,op)=>{entra(X,'Entrega com',540,400,124,t,.05,D);entra(X,'excelência.',540,536,124,t,.55,D);const n=progresso(t-.15,.12),tf=1.05;
 dentro(X,f,vis(t,.1,D+.08),(w)=>{midia(X,op.final??3,56,56,120,120,26,op);txt(X,'criativo-final.mp4',212,110,50,COR.noite,'left');
  com(X,1-macio((t-tf)/.15),0,()=>txt(X,`${n}%`,212,166,44,COR.cinza,'left',500));com(X,macio((t-tf-.08)/.18),0,()=>txt(X,'Entregue',212,166,44,COR.cobre,'left',600));
  const k=freia((t-tf)/.3),bw=w-112;ret(X,56,222,bw*(1-k),22,11,COR.trilho);ret(X,56,222,bw*n/100*(1-k),22,11,COR.latao);
  const s=mola(t-tf-.1,.4);X.save();X.translate(w-104,116);X.scale(s,s);ret(X,-42,-42,84,84,26,COR.cobre);visto(X,0,0,46,(t-tf-.2)/.22,'#fff');X.restore()})},
// 9 PROVA. +50 e +80 na mesma composição; só o algarismo rola. Trabalhos passam na faixa de baixo.
(X,t,D,f,op)=>{const tr=3.0,k=mola(t-tr,.5),a0=mola(t-.1,.5),W=250;
 com(X,vis(t,.05,D),0,()=>{X.save();X.font='600 400px "Inter Display", Inter, sans-serif';X.beginPath();X.rect(0,330,1080,400);X.clip();
  const y=v=>690+420*v;txt(X,'+',250,690+300*(1-a0),400,COR.cobre);txt(X,'5',520,y(-k)+300*(1-a0),400,COR.cobre);txt(X,'8',520,y(1-k),400,COR.cobre);txt(X,'0',800,690+300*(1-a0),400,COR.cobre);X.restore()});
 entra(X,'clientes satisfeitos',540,830,68,t,.35,tr+.05);entra(X,'vídeos',540,830,68,t,tr+.12,D);
 for(let i=0;i<5;i++){const e=freia((t-.35-i*.07)/.6);com(X,macio((t-.35-i*.07)/.25)*vis(t,0,D),120*(1-e),()=>midia(X,i,40+i*(W+24)-t*34,920,W,328,36,op))}},
// 10 ESTILOS e ANOS. Controle segmentado escolhe o estilo e o vídeo troca; depois três blocos de ano.
(X,t,D,f,op)=>{const tv=3.8,N=op.estilos??['Motion','Vlog','Vendas'],i=t<1.5?0:t<2.5?1:2,p=mola(t-1.5,.4)+mola(t-2.5,.4);
 entra(X,'+10 estilos',540,390,132,t,.1,tv);
 com(X,vis(t,.25,tv),0,()=>{ret(X,72,470,936,112,56,'#EADFD2');ret(X,80+p*307,478,306,96,48,'#fff');N.forEach((s,j)=>txt(X,s,233+j*307,542,46,COR.noite,'center',j===i?600:500));
  for(let j=0;j<3;j++){const x=540+(j-p)*640;if(x>-320&&x<1400)midia(X,j,x-290,630,580,618,56,op)}});
 entra(X,'+2 anos',540,590,190,t,tv+.05,D);entra(X,'de experiência em design',540,700,64,t,tv+.25,D);
 [0,1,2].forEach(j=>{const e=mola(t-tv-.4-j*.3,.5);if(e>0)com(X,vis(t,tv+.3,D),0,()=>{const w=j<2?380:128;ret(X,72+j*404,800,w,150,44,'#EADFD2');ret(X,72+j*404,800,w*e,150,44,j<2?COR.cobre:COR.latao);if(e>.7)txt(X,j<2?`ano ${j+1}`:'+',72+j*404+w/2,894,54,'#fff')})})},
// 11 MARCA. Única tela escura: um cartão noite cresce até cobrir; lettering; depois a promessa.
(X,t,D,f,op)=>{const k=freia(t/.5),s=acelera((t-D+.3)/.3);ret(X,mix(140,0,k),mix(700,0,k)-2000*s,mix(800,1080,k),mix(300,1920,k),mix(72,0,k)+72*s,COR.noite);
 X.save();X.translate(0,-2000*s);const m=1-macio((t-2.0)/.2);com(X,macio((t-.25)/.3)*m,80*(1-freia((t-.25)/.6)),()=>{if(op.marca){X.translate(540-330-775*660/2555,760-751*660/2555);X.scale(660/2555,660/2555);X.fillStyle=COR.fundo;X.fill(new Path2D(op.marca),'evenodd')}else txt(X,'luneta',540,760,220,COR.fundo)});
 com(X,macio((t-.5)/.3)*m,0,()=>txt(X,'Soluções Digitais',540,900,56,'#B9A998','center',500));
 entra(X,'Pra escalar',540,700,132,t,2.1,1e9,{c:COR.fundo});entra(X,'o seu negócio.',540,844,132,t,2.3,1e9,{c:COR.latao});X.restore()},
// 12 CHAMADA. Mensagem sai no chat, botão recebe o clique e fica parado até o fim.
(X,t,D)=>{entra(X,'Chame agora.',540,400,140,t,0);const m=mola(t-.55,.45),tc=1.9,z=clique(t,tc);
 if(m>0){X.save();X.translate(1008,690);X.scale(m,m);ret(X,-696,-170,696,170,56,'#DDEFD9');txt(X,'Quero criativos novos!',-648,-66,58,COR.noite,'left',500);X.restore()}
 const r=mola(t-1.0,.45);if(r>0){X.save();X.translate(72,900);X.scale(r,r);ret(X,0,-150,500,150,56,'#fff');if(t<1.45)for(let i=0;i<3;i++)ret(X,56+i*44,-80,24,12,6,Math.floor(t*6)%3===i?COR.noite:'#CDBFAE');else txt(X,'Bora. Me conta.',52,-56,58,COR.noite,'left',500);X.restore()}
 const e=freia((t-.7)/.5);com(X,macio((t-.7)/.22),90*(1-e),()=>{X.save();X.translate(540,1050);X.scale(z,z);ret(X,-440,-76,880,152,76,COR.zap);txt(X,'Chamar no WhatsApp',0,20,60,'#fff');X.restore()});
 entra(X,'ou clique no link da bio',540,1210,50,t,2.2,1e9,{c:COR.cinza,peso:500});
 const p=vai(t,tc,[980,1420],[800,1070]);com(X,vis(t,tc-.68,tc+.7),0,()=>cursor(X,p[0],p[1]))},
];
function quadro(X,T,op={}){X.fillStyle=COR.fundo;X.fillRect(0,0,1080,1920);const f=forma(T);
 let i=TEMPOS.findIndex((v,j)=>T>=v&&T<(TEMPOS[j+1]??1e9));i=Math.min(CENAS.length-1,Math.max(0,i));
 if(T<TEMPOS[8]&&i!==4){const some=i===0?macio((T-.56)/.12):1-macio((T-TEMPOS[8]+.16)/.16);X.save();X.globalAlpha=some;cartao(X,f);X.restore()}
 CENAS[i](X,T-TEMPOS[i],TEMPOS[i+1]-TEMPOS[i],f,op);}
if(typeof module!=='undefined')module.exports={quadro,CENAS,TEMPOS,COR,FORMAS,forma,mola,freia,progresso,clique,entra};
