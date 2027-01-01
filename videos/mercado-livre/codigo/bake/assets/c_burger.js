// CONTRATO
//  burgerIcon(size) -> <canvas> quadrado (size px CSS, 2x internos) com o hambúrguer completo, fundo transparente.
//  burgerLayers(res=1.25) -> {bottom,lettuce,tomato,patty,cheese,bacon,top}, cada um = {c,w,h,cx,cy}
//     c  = <canvas> já pintado (w*res x h*res pixels)      w,h = tamanho lógico em px do palco 1080x1920
//     cx,cy = âncora: posição do CENTRO da camada em relação ao centro do prato (540,1628) com o lanche montado.
//     Desenhar: x.drawImage(l.c, X-l.w/2, Y-l.h/2, l.w, l.h). Resultado em cache por `res`: não modifique os canvases.
//  drawBurger(x, layers, names?) desenha as camadas empilhadas com sombra de contato, origem = centro do prato.
//  ORDER = ordem de empilhamento, de baixo para cima.
// Técnica: cada camada é um relevo (altura + cor + brilho + máscara) por pixel, iluminado com difusa, especular e oclusão.
import {rng} from '../lib/kit.js';
export const ORDER=['bottom','lettuce','tomato','patty','cheese','bacon','top'];

const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,p)=>a+(b-a)*p, ss=(a,b,x)=>{ x=cl((x-a)/(b-a)); return x*x*(3-2*x); };
const HX={}, hex=h=>HX[h]??=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const m3=(a,b,p)=>[a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p,a[2]+(b[2]-a[2])*p];
const PT=(()=>{ const r=rng(77),a=new Float32Array(65536); for(let i=0;i<65536;i++)a[i]=r(); return a; })();
const h2=(i,j)=>PT[((i&255)|((j&255)<<8))];
function vn(x,y){ const i=Math.floor(x),j=Math.floor(y); let u=x-i,v=y-j; u=u*u*(3-2*u); v=v*v*(3-2*v); const a=h2(i,j),b=h2(i+1,j),c=h2(i,j+1),d=h2(i+1,j+1); return a+(b-a)*u+(c-a+(a-b-c+d)*u)*v; }
const fbm=(x,y,o=4)=>{ let s=0,a=.5,n=0; for(let k=0;k<o;k++){ s+=a*vn(x,y); n+=a; a*=.5; const t=x*1.62+y*1.18+7.3; y=-x*1.18+y*1.62+3.1; x=t; } return s/n; };
// worley: [distância ao mais próximo, ao segundo, id] (vetor compartilhado: leia antes de chamar de novo)
const W=[0,0,0]; function wor(x,y){ const i=Math.floor(x),j=Math.floor(y); let a=9,b=9,id=0; for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){ const X=i+p,Y=j+q,dx=X+h2(X,Y)-x,dy=Y+h2(X+91,Y+37)-y,d=dx*dx+dy*dy; if(d<a){b=a;a=d;id=h2(X+13,Y+59);}else if(d<b)b=d; } W[0]=Math.sqrt(a);W[1]=Math.sqrt(b);W[2]=id; return W; }

const L=(()=>{ const v=[-.38,-.62,.69],n=Math.hypot(...v); return v.map(a=>a/n); })(), Hv=(()=>{ const v=[L[0],L[1],L[2]+1],n=Math.hypot(...v); return v.map(a=>a/n); })(), F=[.62,-.3,.72];
// f(x,y,o): coordenadas locais (origem no centro); preenche o.a (alfa) o.h (altura px) o.c (cor) o.g (brilho 0..1) o.p (expoente) o.o (oclusão) o.e (translucidez)
function paint(w,h,res,f,after){ const Wd=Math.round(w*res),Hd=Math.round(h*res),N=Wd*Hd,A=new Float32Array(N),H=new Float32Array(N),G=new Float32Array(N),P=new Float32Array(N),O=new Float32Array(N),E=new Float32Array(N),C=new Float32Array(N*3),o={};
  for(let j=0,k=0;j<Hd;j++)for(let i=0;i<Wd;i++,k++){ o.a=0;o.h=0;o.g=.2;o.p=24;o.o=1;o.e=0;o.c=null; f((i+.5)/res-w/2,(j+.5)/res-h/2,o); A[k]=o.a;H[k]=o.h;G[k]=o.g;P[k]=o.p;O[k]=o.o;E[k]=o.e; if(o.c){C[k*3]=o.c[0];C[k*3+1]=o.c[1];C[k*3+2]=o.c[2];} }
  if(after)after({Wd,Hd,A,H,G,P,O,C,E,w,h,res});
  const c=document.createElement('canvas'); c.width=Wd;c.height=Hd; const x=c.getContext('2d'),im=x.createImageData(Wd,Hd),D=im.data;
  for(let j=0,k=0;j<Hd;j++)for(let i=0;i<Wd;i++,k++){ const a=A[k]; if(a<=0)continue;
    const l=i>0&&A[k-1]>0?H[k-1]:H[k],r=i<Wd-1&&A[k+1]>0?H[k+1]:H[k],u=j>0&&A[k-Wd]>0?H[k-Wd]:H[k],d=j<Hd-1&&A[k+Wd]>0?H[k+Wd]:H[k];
    let nx=(l-r)*res/2,ny=(u-d)*res/2,nz=1; const q=1/Math.hypot(nx,ny,nz); nx*=q;ny*=q;nz*=q;
    const df=Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]),fl=Math.max(0,nx*F[0]+ny*F[1]+nz*F[2]),wr=E[k]*Math.max(0,.5-.5*(nx*L[0]+ny*L[1])),sp=G[k]*Math.pow(Math.max(0,nx*Hv[0]+ny*Hv[1]+nz*Hv[2]),P[k]),oc=O[k], up=.5-.5*ny;
    const kd=(.43+.10*up+.66*df+.15*fl+wr*.4)*oc, s=sp*(.35+.65*oc), fr=G[k]*.10*Math.pow(1-nz,3)*oc;
    for(let t=0;t<3;t++){ const al=C[k*3+t]; let v=al*kd*(t===0?1.10:t===2?.90:1)+(s+fr)*(t===2?.86:t===1?.95:1); v=v>.8?.8+.2*(1-Math.exp(-(v-.8)/.2)):v; D[k*4+t]=v*255; }
    D[k*4+3]=a*255; }
  x.putImageData(im,0,0); return c; }
const dome=v=>Math.sqrt(Math.max(0,1-v)); // v = quadrado do raio normalizado
const se=(x,y,a,b,n)=>Math.pow(Math.pow(Math.abs(x/a),n)+Math.pow(Math.abs(y/b),n),1/n);
// carimbo elíptico em relevo sobre os buffers
function blob(B,x,y,rx,ry,ang,h,c,k=1,g=.3,sh=0){ const {Wd,Hd,A,H,C,G,O,res}=B,X=(x+B.w/2)*res,Y=(y+B.h/2)*res,R=Math.ceil(Math.max(rx,ry)*res*1.7)+2,ca=Math.cos(ang),sa=Math.sin(ang); for(let j=Math.max(0,Y-R|0);j<Math.min(Hd,Y+R);j++)for(let i=Math.max(0,X-R|0);i<Math.min(Wd,X+R);i++){ const n=j*Wd+i; if(A[n]<=0)continue; const dx=(i+.5-X)/res,dy=(j+.5-Y)/res,u=(dx*ca+dy*sa)/rx,v=(-dx*sa+dy*ca)/(ry*(1-.28*cl(u,-1,1))),d=Math.sqrt(u*u+v*v); if(sh&&d>1){ const u2=((dx-1.6)*ca+(dy-2.4)*sa)/rx,v2=(-(dx-1.6)*sa+(dy-2.4)*ca)/ry; O[n]*=1-sh*ss(1.45,.75,Math.sqrt(u2*u2+v2*v2)); } if(d>1.05)continue; const m=ss(1.05,.85,d)*k; H[n]+=h*Math.sqrt(Math.max(0,1-d*d))*k; for(let t=0;t<3;t++)C[n*3+t]=mix(C[n*3+t],c[t],m); G[n]=mix(G[n],g,m); if(sh)O[n]=mix(O[n],1,m); } }

/* ---------- pão de baixo ---------- */
function bottomBun(res){ const w=570,h=344,ry=122,fy=-42;
  return paint(w,h,res,(x,y,o)=>{ const wob=(fbm(x*.02+5,y*.02,3)-.5)*5, r=y<fy?se(x,y-fy,275,ry+8,2.05):se(x,y-fy,275,208,2.25); const d=(1-r)*170+wob*.6; o.a=ss(-.6,1,d); if(o.a<=0)return;
    const ex=x/264,ey=(y-fy+2)/ry, er=Math.sqrt(ex*ex+ey*ey)+(fbm(x*.03,y*.045,3)-.5)*.035, face=ss(1.005,.985,er);
    const v=(y-fy)/208, z=dome(r*r); const nb=fbm(x*.012,y*.03+9,4), fine=fbm(x*.12,y*.12,3);
    let c=m3(hex('#EA6A16'),hex('#D23A0C'),ss(.08,.42,v+(nb-.5)*.4)); c=m3(c,hex('#F6A050'),ss(.66,1.0,v+(nb-.5)*.2)); c=m3(c,hex('#A02A06'),.35*ss(.5,.8,nb)); c=c.map(q=>q*(.9+.2*fine));
    const rim=ss(1.10,1.0,er); c=m3(c,hex('#F3B45A'),rim*.75);
    let H=z*78+fine*.8+nb*5+rim*3, g=.40,p=26, oc=mix(.86,1,ss(0,.35,z));
    if(face>0){ const t=fbm(x*.011+2,y*.024+4,5), t2=fbm(x*.045,y*.09,4); wor(x*.085,y*.16); const po=ss(.28,.08,W[0])*ss(.62,.9,W[2]); wor(x*.2+9,y*.36); const po2=ss(.26,.05,W[0])*ss(.72,.95,W[2]);
      const ring=ss(.62,.86,er)*ss(1,.9,er); let tq=ss(.40,.66,t*.72+t2*.34-.03); tq=cl(tq*(1-ring*.45)); let f=m3(hex('#F3BE5E'),hex('#DD8A26'),tq*.9); f=m3(f,hex('#A8500F'),ss(.56,.80,t*.55+t2*.5)*.6); f=m3(f,hex('#A8500F'),po*.20+po2*.10); f=m3(f,hex('#FFDD90'),.22*ss(.55,.8,fbm(x*.09+40,y*.2,3))); f=m3(f,hex('#8A3A0A'),ss(.955,1,er)*.62);
      const fh=(t2-.5)*4-po*1.4-po2*.6+(fbm(x*.2,y*.35,3)-.5)*.8+ss(.9,1,er)*4; c=m3(c,f,face); H=mix(H,60+fh,face); g=mix(g,.10+.12*t2,face); p=mix(p,14,face); oc=mix(oc,1-po*.35,face); }
    o.c=c;o.h=H;o.g=g;o.p=p;o.o=oc; },
  B=>{ const R=rng(5); for(let i=0;i<70;i++){ const a=R()*Math.PI*1.1-.05*Math.PI,x=Math.cos(a)*(262+R()*8),y=-42+Math.sin(a)*(119+R()*10); blob(B,x,y,1+R()*2.4,1+R()*1.6,R()*3,3,[1,.86,.55],.8,.7); } }); }

/* ---------- alface ---------- */
const lin=(x,k)=>{ if(x<=k[0][0])return k[0][1]; for(let i=1;i<k.length;i++)if(x<k[i][0]){ const p=ss(k[i-1][0],k[i][0],x); return mix(k[i-1][1],k[i][1],p);} return k[k.length-1][1]; };
function lettuce(res){ const w=712,h=296, T=[[-338,-2],[-300,-16],[-230,-14],[-120,-50],[0,-80],[90,-104],[180,-114],[262,-136],[304,-112],[332,-44],[340,16]], Bt=[[-338,8],[-300,44],[-220,104],[-110,126],[0,118],[70,118],[160,120],[250,114],[312,76],[340,26]];
  return paint(w,h,res,(x,y,o)=>{ const g=ss(-270,60,x), amp=mix(2.5,11,g); // borda crespa: ruído em várias escalas
    const wx=x+(fbm(x*.05,y*.05,3)-.5)*30*g, wy=y+(fbm(x*.05+31,y*.05+8,3)-.5)*30*g;
    const e1=(fbm(x*.045+3,y*.045,2)-.5)*amp*3.4+(vn(x*.11,y*.11)-.5)*amp*1.3+(vn(x*.24+7,y*.24)-.5)*amp*.35;
    const top=lin(x,T),bot=lin(x,Bt); let d=Math.min(y-top,bot-y); const ex=Math.min(x+338,338-x); d=Math.min(d,ex*.9)+e1; o.a=ss(-.5,1.2,d); if(o.a<=0)return;
    const V=cl((y-top)/(bot-top)), lo=fbm(x*.008+4,y*.010,2)-.5, lo2=fbm(x*.017+11,y*.019+3,2)-.5;
    // dobras compridas na diagonal + ondas largas na borda direita
    const fp=(x*.50+y*.98)/58+lo*1.25+lo2*.35, fold=.5+.5*Math.sin(fp*Math.PI*2*.62), sharp=Math.pow(fold,1.5);
    const th=Math.atan2(y*1.5,x-30), rim=ss(80,6,d)*ss(-60,150,x), wav=.5+.5*Math.sin(th*15+lo2*8+d*.05);
    const vein=ss(.10,.0,Math.abs(((fp*1.9+lo2*.8)%1+1)%1-.5))*ss(8,40,d)*(1-rim);
    const hh=mix(sharp,wav,rim*.8);
    const fr=fbm(x*.045,y*.05,3), H=sharp*15*(1-rim*.6)+wav*15*rim+lo2*10+(fr-.5)*mix(9,17,rim)+ss(0,20,d)*9+Math.sin(V*3.1)*16+vein*1.6;
    const lum=cl(.10+.62*hh+lo2*.4+(fr-.5)*.7+.10*(1-V)), deep=ss(.34,.02,hh)*mix(.45,.85,g);
    let c=m3(hex('#4FA512'),hex('#A6DD26'),lum); c=m3(c,hex('#CBEE52'),ss(.62,1,lum)*.6); c=m3(c,hex('#1B5E0A'),deep*.72); c=m3(c,hex('#BFE548'),(1-g)*.55); c=m3(c,hex('#D9F088'),vein*.5); c=m3(c,hex('#DDF07C'),ss(7,1,d)*.5); c=m3(c,hex('#EEF3C4'),ss(-262,-325,x)*.9); c=m3(c,hex('#2A7C0E'),ss(20,300,x)*(.30+.35*ss(.4,1,V))*(1-hh*.6));
    o.c=c;o.h=H;o.g=.20;o.p=18;o.e=.35;o.o=(1-deep*.22)*mix(1,.86,ss(.7,1,V)*g); }); }

/* ---------- tomate ---------- */
function tomato(res){ const w=536,h=262, S=[{x:122,y:-2,a:143,b:106,r:.26,s:3,th:22,ph:.5},{x:-112,y:-1,a:152,b:107,r:-.36,s:19,th:24,ph:.1}];
  const slice=(q,x,y,o)=>{ const ca=Math.cos(q.r),sa=Math.sin(q.r),tr=(px,py)=>{ const dx=px-q.x,dy=py-q.y; return [(dx*ca+dy*sa)/q.a,(-dx*sa+dy*ca)/q.b]; };
    const [u,v]=tr(x,y), r=Math.hypot(u,v)+(vn(x*.02+q.s,y*.02)-.5)*.03; const [u2,v2]=tr(x-3,y-q.th), rb=Math.hypot(u2,v2)+(vn(x*.02+q.s,y*.02)-.5)*.03; const a=Math.max(ss(1.004,.992,r),ss(1.004,.992,rb)); if(a<=0)return 0;
    let c,H,g=.5,p=40,oc=1; if(r>.995){ const k=ss(1,.86,rb); c=m3(hex('#E0141A'),hex('#F02A2C'),k); H=35-ss(.86,1,rb)*24+ss(1.0,1.06,r)*2; g=.75;p=60; oc=mix(.9,1.08,k); }
    else { const th=Math.atan2(v,u)+q.ph, n=6, sec=(th/(Math.PI*2)*n+50+(vn(u*2+q.s,v*2)-.5)*.35)%1, ad=Math.abs(sec-.5)*2; // 0 no meio do lóculo, 1 na parede
      const wob=(fbm(u*4+q.s,v*4,3)-.5)*.16, rr=r+wob*.6, cav=ss(.80,.60,ad+wob*1.6-(rr-.5)*.25)*ss(.27,.37,rr)*ss(.80,.72,rr);
      const core=ss(.34,.08,rr), ray=ss(.45,1,ad)*ss(.70,.2,rr), fib=fbm(Math.cos(th)*7+20,Math.sin(th)*7+r*3,3);
      c=m3(hex('#DE2A2A'),hex('#F0544A'),ss(.35,.7,fbm(u*7+q.s,v*7,4))*.7); c=m3(c,hex('#F79A86'),cl(ray*.62+core*.75)*(.65+.5*fib)); c=m3(c,hex('#FBD0B8'),ss(.17,.03,rr)*.6);
      wor(u*9.5+q.s,v*9.5); const w0=W[0],sd=ss(.30,.18,w0)*ss(.2,.4,W[2]); let gel=m3(hex('#A80E12'),hex('#D92A1E'),fbm(u*9,v*9+q.s,3)); gel=m3(gel,hex('#EDA04E'),sd*.85); gel=m3(gel,hex('#7C0508'),ss(.22,.30,w0)*ss(.44,.34,w0)*.7); c=m3(c,gel,cav);
      c=m3(c,hex('#D8141A'),ss(.85,.92,r)); c=m3(c,hex('#F0484A'),ss(.965,.985,r)*ss(1,.985,r)*.25);
      H=40+(fbm(u*9+3,v*9+q.s,3)-.5)*3*(1-cav)-cav*5+cav*sd*6+cav*(fbm(u*14,v*14,2)-.5)*7+ss(.80,.9,r)*2.5-ss(.96,1,r)*4; g=mix(.34,.95,cav); p=mix(34,70,cav); oc=1-cav*.12*(1-sd); }
    o.c=c;o.h=H;o.g=g;o.p=p;o.o=oc; return a; };
  return paint(w,h,res,(x,y,o)=>{ const a=slice(S[1],x,y,o); if(a>=1){o.a=1;return;} const t={e:0}, b=slice(S[0],x,y,t); if(b>0){ const s=S[1],ca=Math.cos(s.r),sa=Math.sin(s.r),dx=x-s.x-12,dy=y-s.y-10,r=Math.hypot((dx*ca+dy*sa)/s.a,(-dx*sa+dy*ca)/s.b); const sh=ss(1.14,.98,r)*.55; if(a>0){ o.c=m3(t.c,o.c,a); } else Object.assign(o,t); o.o*=1-sh*(1-a); } o.a=Math.max(a,b); }); }

/* ---------- carne ---------- */
function patty(res){ const w=566,h=330;
  return paint(w,h,res,(x,y,o)=>{ const n0=(fbm(x*.022+1,y*.022,3)-.5)*26+(fbm(x*.09,y*.09+4,2)-.5)*11; const r=y<-10?se(x,y+10,276,146,2.5):se(x,y+10,276,166,2.55); const d=(1-r)*165+n0*.75-3; o.a=ss(-.7,.9,d); if(o.a<=0)return;
    const z=dome(cl(r*r)); const rimY=14-26*Math.pow(x/276,2)+(fbm(x*.018+8,2,3)-.5)*34; const top=ss(20,-20,y-rimY); // 1 = face de cima
    // grumos de carne moída; na lateral ficam alongados na vertical
    const wx=x+(fbm(x*.03,y*.03,3)-.5)*34, wy=y+(fbm(x*.03+17,y*.03+5,3)-.5)*34;
    wor(wx*.040,wy*.029); const l1=1-W[0],id=W[2],g1=W[1]-W[0]; wor(wx*.080+4,wy*.060); const l2=1-W[0],g2=W[1]-W[0]; const f=fbm(wx*.10,wy*.07,4), f2=fbm(x*.4,y*.34,2);
    const crease=ss(17,2,Math.abs(x+18+(vn(y*.05,4)-.5)*22))*ss(0,60,y-rimY+14);
    // marcas da grelha
    const gy=(y+x*.13+(fbm(x*.018,y*.02+9,3)-.5)*17+30), per=37, gp=((gy/per)%1+1)%1, bar=ss(.30,.10,Math.abs(gp-.5))*top*ss(.12,.42,fbm(x*.03+4,y*.05,3)); const char=cl(ss(26,0,Math.abs(y-rimY-2))*ss(.30,.55,fbm(x*.03,y*.05+2,3))*.95);
    let c=m3(hex('#9C3516'),hex('#D8663A'),cl(l1*.75+(id-.5)*.7)); c=m3(c,hex('#EE9A62'),ss(.50,.78,f)*.6*(1-top*.35)); c=m3(c,hex('#74240E'),ss(.55,.30,f)*.5); c=m3(c,hex('#D24A24'),ss(.72,.95,id)*.45); c=m3(c,hex('#4A160A'),top*.42); c=m3(c,hex('#4A1608'),ss(.13,.0,g1)*.5+ss(.10,0,g2)*.2); c=m3(c,hex('#1E0A05'),cl(bar*.86+char*.70)); c=m3(c,hex('#360E06'),crease*.75); c=c.map(q=>q*(.86+.3*f2));
    o.c=c; o.h=z*105+Math.sqrt(Math.max(0,l1))*18+l2*5+f*9+f2*.4-crease*17-bar*7+top*4; o.g=.75+.6*ss(.42,.7,fbm(x*.05+60,y*.05,3))-bar*.15; o.p=32; o.o=cl(mix(.62,1,ss(0,.18,g1))*.55+.45*mix(.70,1,ss(0,.2,g2)))*mix(.74,1,ss(0,.42,z))*(1-.25*ss(90,165,y))*1.12; },
  B=>{ const R=rng(31); for(let i=0;i<150;i++){ const a=R()*6.28,q=Math.sqrt(R()),x=Math.cos(a)*q*255,y=-10+Math.sin(a)*q*140; blob(B,x,y,1.4+R()*3.6,1+R()*2,R()*3,2.6,[.86,.50,.30],.38,1); } }); }

/* ---------- queijo ---------- */
function cheese(res){ const w=560,h=344, B=[[-274,-32],[-240,-14],[-200,-42],[-150,-8],[-105,30],[-66,54],[-42,82],[-29,130],[-18,150],[-7,128],[6,76],[34,42],[84,18],[130,22],[168,-8],[206,-40],[240,-16],[274,-36]];
  return paint(w,h,res,(x,y,o)=>{ const top=-164+34*Math.pow(Math.abs(x)/272,3.2)+(fbm(x*.012,3,2)-.5)*8, bot=lin(x,B)+(vn(x*.05,1)-.5)*5; const dx=272-Math.abs(x)+Math.sin(y*.05)*2.5; const dt=y-top, db=bot-y; const m=(a,b,k)=>{ const q=Math.max(k-Math.abs(a-b),0)/k; return Math.min(a,b)-q*q*k*.25; }; const d=m(m(dt,db,26),dx,46); o.a=ss(-.4,1.1,d); if(o.a<=0)return;
    const face=ss(-128,-92,y+Math.pow(x/272,2)*26); // aba dobrando para a frente
    const wx=x+(fbm(x*.010+2,y*.012,2)-.5)*90, wy=y+(fbm(x*.010,y*.012+6,2)-.5)*50; const fold=fbm(wx*.011,wy*.014,2), wave=Math.sin(wx*.034+fold*7+wy*.012);
    const lip=ss(38,6,db)*ss(0,6,db); // gota grossa na beira
    const R=24,e=d<R?Math.sqrt(Math.max(0,1-Math.pow(1-Math.max(0,d)/R,2))):1;
    o.h=e*24+face*(wave*8+fold*27)*(1-.65*ss(-20,50,y))-ss(-150,-80,y)*30+lip*5+fbm(x*.03,y*.03,2)*4+(1-face)*4;
    let c=m3(hex('#E88E12'),hex('#F6A526'),cl(fold*1.3-.25+wave*.12)); c=m3(c,hex('#E08410'),ss(.55,.30,fold)*.55); c=m3(c,hex('#D9780C'),ss(10,0,d)*.5); c=m3(c,hex('#FDBB3C'),(1-face)*.45); o.c=c; o.g=.32; o.p=30; o.e=.4; o.o=mix(.86,1,ss(0,20,d)); }); }

/* ---------- bacon ---------- */
function bacon(res){ const w=640,h=232;
  const strip=(x,y,s,o)=>{ const c0=s.y+Math.sin(x*.021+s.p)*5+Math.sin(x*.052+s.p*2)*3.2, hw=43+(vn(x*.028+s.p,5)-.5)*15; const endx=304+(vn(y*.06,s.p)-.5)*16; const v=(y-c0)/hw; let d=Math.min(hw-Math.abs(y-c0),endx-Math.abs(x)); const rr=30, qx=Math.abs(x)-(endx-rr), qy=Math.abs(y-c0)-(hw-rr); if(qx>0&&qy>0)d=rr-Math.hypot(qx,qy); d+=(fbm(x*.07+s.p,y*.07,3)-.5)*11; const a=ss(-.5,1.1,d); if(a<=0)return 0;
    const wv=v+(fbm(x*.013+s.p,y*.02,3)-.5)*1.5+Math.sin(x*.03+s.p)*.10, n=fbm(x*.05+s.p*3,y*.07,4), n2=fbm(x*.16,y*.2+s.p,3); const fat=cl(ss(.20,.05,Math.abs(wv+.12))+ss(.17,.04,Math.abs(wv-.55))*.9+ss(.12,.03,Math.abs(wv+.72))*.6)*ss(.30,.52,n+.10);
    let c=m3(hex('#A3260F'),hex('#D9531F'),ss(.35,.7,n)); c=m3(c,hex('#5A0F07'),ss(.5,.28,n2)*.7); c=m3(c,m3(hex('#E58A45'),hex('#FAC98A'),n2),fat*.92); c=m3(c,hex('#4E0E06'),ss(9,0,d)*.65); c=m3(c,hex('#E2762E'),ss(.62,.8,n2)*.35);
    const rip=Math.sin(x*.052+s.p*2+v*.9)+.6*Math.sin(x*.105+s.p+v*1.5); const R=15,e=d<R?Math.sqrt(Math.max(0,1-Math.pow(1-Math.max(0,d)/R,2))):1; wor(x*.05+s.p,y*.075);
    o.c=c;o.h=e*13+rip*7.5+n*13+n2*4+fat*4+(1-W[0])*8;o.g=.78;o.p=34;o.e=.15;o.o=mix(.55,1,ss(0,13,d))*(.82+.18*ss(-1.2,.6,rip)); return a; };
  const S=[{y:-58,p:1.1},{y:55,p:4.3}];
  return paint(w,h,res,(x,y,o)=>{ const a=strip(x,y,S[0],o); if(a>=1){o.a=1;return;} const t={g:0,p:20,o:1,e:0},b=strip(x,y,S[1],t); if(b>a)Object.assign(o,t); o.a=Math.max(a,b); }); }

/* ---------- pão de cima ---------- */
function topBun(res){ const w=552,h=412, cy=48, RX=267,RT=246,RB=150;
  return paint(w,h,res,(x,y,o)=>{ const dy=y-cy, r=dy<0?se(x,dy,RX,RT,2.12):se(x,dy,RX,RB,2.35); const low=ss(20,140,dy); const d=(1-r)*200+(fbm(x*.03,y*.03,3)-.5)*(3+low*13); o.a=ss(-.6,1,d); if(o.a<=0)return;
    const z=dome(cl(r*r)), n=fbm(x*.010+3,y*.012,4), st=fbm(x*.013+5,y*.010+2,2);
    // transição casca -> miolo, com fibras verticais
    const line=62-46*Math.pow(x/267,2)+(st-.5)*34+(vn(x*.045,1)-.5)*9; const cr=ss(-30,26,dy-line);
    const v=(dy+RT)/RT+(n-.5)*.16+Math.pow(Math.abs(x)/267,3)*.16; let c=m3(hex('#7A1E02'),hex('#A03204'),ss(.10,.60,v)); c=m3(c,hex('#BE4C06'),ss(.60,1.0,v)); c=m3(c,hex('#E08A24'),ss(.95,1.26,v)); c=m3(c,hex('#F0C476'),ss(-44,6,dy-line)*.7);
    let H=z*135+n*2,g=.40,p=22,oc=mix(.66,1,ss(0,.5,z));
    if(cr>0){ const soft=fbm(x*.022,y*.030,3), por=fbm(x*.07,y*.09,2); let k=m3(hex('#DFC084'),hex('#F0DBA6'),soft); k=m3(k,hex('#DDB870'),ss(.46,.28,soft)*.35); k=m3(k,hex('#E0B468'),ss(.8,1.0,r)*.4); c=m3(c,k,cr); H=mix(H,z*100+30+soft*10+por*1.6,cr); g=mix(g,.03,cr);o.e=.12*cr; oc=mix(oc,mix(.80,1.10,ss(.02,.5,z)),cr); }
    // reflexo largo e macio no alto + dois reflexos laterais discretos
    const G=(X,Y,a,b)=>Math.exp(-(Math.pow((x-X)/a,2)+Math.pow((dy-Y)/b,2))); const wm=(G(-50,-168,105,26)*.26+G(-172,-30,40,34)*.42+G(174,-58,42,36)*.48)*(1-cr); c=m3(c,hex('#FFD79A'),cl(wm));
    o.c=c;o.h=H;o.g=g;o.p=p;o.o=oc; },
  B=>{ const R=rng(12),pt=[]; let t=0; while(pt.length<150&&t++<6000){ const a=R()*6.283,q=Math.pow(R(),.6),X=Math.cos(a)*q,Y=Math.sin(a)*q;
      const x=X*222,y=-104+Y*88-26*(1-X*X)*.8; if(pt.some(s=>Math.hypot(s[0]-x,(s[1]-y)*1.5)<11.5))continue; if(R()<q*q*.35)continue; pt.push([x,y,X,Y]); }
    pt.sort((a,b)=>a[1]-b[1]); for(const [x,y,X,Y] of pt){ const f=mix(.62,1.05,cl((Y+1)/2)), an=R()*3.14, sx=1-.35*Math.abs(X)**3; blob(B,x,y,5.3*f*(.9+R()*.25)*sx,2.9*f*(.9+R()*.2),an*.8+X*.6-.6,2.2,m3([.86,.56,.24],[.98,.76,.42],R()),.9,.26,.26); } }); }

const cache={}; const POS={bottom:[0,-126],lettuce:[0,-230],tomato:[0,-279],patty:[0,-356],cheese:[2,-388],bacon:[-1,-455],top:[0,-568]};
export function burgerLayers(res=1.25){ if(cache[res])return cache[res]; const f={bottom:[bottomBun,570,344],lettuce:[lettuce,712,296],tomato:[tomato,536,262],patty:[patty,566,330],cheese:[cheese,560,344],bacon:[bacon,640,232],top:[topBun,552,412]},o={}; for(const k in f)o[k]={c:f[k][0](res),w:f[k][1],h:f[k][2],cx:POS[k][0],cy:POS[k][1]}; return cache[res]=o; }
// sombra de contato: escurece só o que já está desenhado embaixo da camada
export function contactShadow(x,l,X,Y,a=.5,dy=16,blur=12){ if(a<=0)return; x.save(); x.globalCompositeOperation='source-atop'; x.globalAlpha=a; const far=4000, k=x.getTransform().a; x.shadowColor='rgba(48,14,0,1)'; x.shadowBlur=blur*k; x.shadowOffsetX=far*k; x.shadowOffsetY=dy*k; x.drawImage(l.c,X-l.w/2-far,Y-l.h/2,l.w,l.h); x.restore(); }
export function drawBurger(x,ls,names=ORDER){ for(const n of names){ const l=ls[n]; if(n!=='bottom')contactShadow(x,l,l.cx,l.cy); x.drawImage(l.c,l.cx-l.w/2,l.cy-l.h/2,l.w,l.h); } }
// ícone: mesma pilha, mais achatada e larga (como o lanche da carta na cena C5)
export function burgerIcon(size=140){ const c=document.createElement('canvas'); c.width=c.height=Math.round(size*2); c.style.width=c.style.height=size+'px'; const x=c.getContext('2d'); x.imageSmoothingQuality='high'; const s=size*2/720, ls=burgerLayers(.6), H=.80, Y={bottom:-90,lettuce:-158,tomato:-196,patty:-240,cheese:-262,bacon:-318,top:-395}; x.translate(size,size); x.scale(s,s); x.translate(0,258);
  for(const n of ORDER){ const l=ls[n],q={...l,h:l.h*H}; if(n!=='bottom')contactShadow(x,q,l.cx,Y[n],.42,10,10); x.drawImage(l.c,l.cx-l.w/2,Y[n]-q.h/2,l.w,q.h); } return c; }
