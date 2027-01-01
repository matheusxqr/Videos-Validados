// CONTRATO (caixa de papelão da marca, motion B)
//   await preloadBox()            chame no setup ANTES (ou depois) de makeBox: carrega o selo do aperto de mãos. Sem isso sai um oval simples.
//   makeBox({w=520,h=400,d=420,color='papelao',lite=false}) -> {group,setFlaps(p),w,h,d}
//     group: centrado na origem, frente (+z) com selo oval + fita; costas iguais à frente; laterais com código de barras e setas.
//     setFlaps(p): p=0 fechada com fita amarela, p=1 as 4 abas abertas pra fora (as da frente/trás saem antes das laterais). Aceita passar um pouco de 1.
//     color: 'papelao' (padrão) | 'amarelo' | qualquer cor CSS. lite:true = caixa sempre fechada numa malha só (use para as caixinhas em quantidade: B6, chuva de caixas).
//     Texturas ficam em cache: criar várias caixas da mesma cor e proporção é barato.
//   Pose: use group.rotation.order='ZXY' e rotation.set(inclinação, giro, tombo). Inclinação + mostra a tampa; giro + mostra a lateral esquerda.
//   boxPoseB4(t) -> {x,y,s,pitch,yaw,roll}: pose da caixa grande na cena B4 (t global, 12.9..15.95), para B3 e B5 emendarem sem pulo.
//     Vale para stage3d(root,{fov:BOX_FOV}) e caixa padrão 520x400x420: position.set(x,y,0), scale.setScalar(s), rotação ZXY em radianos.
import {THREE,mat,castAll,canvasTex} from '../lib/kit3d.js';
import {clamp,rng} from '../lib/kit.js';
import {handshakeSVG} from './ml_handshake.js';

const COLORS={papelao:'#D8A650',amarelo:'#FFE000'}, INK='#2D3277';
let seal=null, loading=null;
const live=[];   // texturas já criadas que precisam ser repintadas quando o selo chegar
export async function preloadBox(){
  loading??=(async()=>{ let s=handshakeSVG({w:900}); if(!/xmlns=/.test(s)) s=s.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"');
    const im=new Image(); im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s); await im.decode(); seal=im;
    for(const r of live) r(); })();
  return loading; }

const shade=(hex,k)=>'#'+new THREE.Color(hex).multiplyScalar(1).getHexString().replace(/../g,h=>Math.round(clamp(parseInt(h,16)*k,0,255)).toString(16).padStart(2,'0'));
const isYellow=c=>{ const k=new THREE.Color(c); const h={}; k.getHSL(h); return h.h>.13&&h.s>.8; };
function card(c,W,H,color,k,seed){ const r=rng(seed); c.fillStyle=shade(color,k); c.fillRect(0,0,W,H);
  for(let x=0;x<W;x+=7){ c.fillStyle=`rgba(90,50,10,${.018+.022*r()})`; c.fillRect(x,0,3,H); }                       // ondulado
  for(let i=0;i<900;i++){ c.fillStyle=r()<.5?`rgba(255,235,200,${.09*r()})`:`rgba(80,45,10,${.1*r()})`; c.fillRect(r()*W,r()*H,2+r()*16,1+r()); } // fibras
}
const edges=(c,W,H)=>{ let g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgba(255,240,210,.10)'); g.addColorStop(.5,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(90,45,0,.13)'); c.fillStyle=g; c.fillRect(0,0,W,H);
  c.strokeStyle='rgba(110,65,15,.28)'; c.lineWidth=5; c.strokeRect(0,0,W,H); };
function tape(c,W,color,y0,y1,end){ const tw=W*.16,x=W/2-tw/2, a=isYellow(color)?'#FFF27A':'#FFE600';
  c.save(); c.shadowColor='rgba(90,50,0,.35)'; c.shadowBlur=8; c.shadowOffsetY=2; c.fillStyle=a; c.fillRect(x,y0,tw,y1-y0); c.restore();
  const g=c.createLinearGradient(x,0,x+tw,0); g.addColorStop(0,'rgba(255,255,255,.0)'); g.addColorStop(.25,'rgba(255,255,255,.28)'); g.addColorStop(.5,'rgba(255,255,255,0)'); g.addColorStop(1,'rgba(200,150,0,.16)'); c.fillStyle=g; c.fillRect(x,y0,tw,y1-y0);
  if(end){ c.fillStyle='rgba(160,115,0,.3)'; c.fillRect(x,y1-3,tw,3); } }
const PAINT={
  front(c,W,H,col){ card(c,W,H,col,1,11); edges(c,W,H); tape(c,W,col,0,H*.2,true);
    const w=W*.51,h=w/2.0,cx=W/2,cy=H*.555; // na caixa o selo é impresso mais achatado, com sombra azul por baixo
    c.fillStyle=INK; c.beginPath(); c.ellipse(cx-w*.006,cy+h*.045,w*.485,h*.485,0,0,7); c.fill();
    if(seal) c.drawImage(seal,cx-w/2,cy-h/2,w,h);
    else { c.fillStyle='#FFE600'; c.strokeStyle=INK; c.lineWidth=W*.012; c.beginPath(); c.ellipse(cx,cy,w/2,h/2,0,0,7); c.fill(); c.stroke(); } },
  side(c,W,H,col){ card(c,W,H,col,.94,23); edges(c,W,H);
    const x=W*.13,y=H*.75,w=W*.31,h=H*.17; c.save(); c.shadowColor='rgba(70,35,0,.35)'; c.shadowBlur=6; c.shadowOffsetY=2; c.fillStyle='#FFFDF6'; c.fillRect(x,y,w,h); c.restore();
    const r=rng(5); c.fillStyle='#22232E'; let p=x+w*.12; while(p<x+w*.86){ const b=2+r()*6; c.fillRect(p,y+h*.16,b,h*.52); p+=b+2+r()*6; } for(let i=0;i<9;i++) c.fillRect(x+w*(.14+i*.082),y+h*.76,w*.045,h*.09);
    c.strokeStyle=c.fillStyle='#4A2438'; c.lineWidth=W*.0085; const by=H*.92, ty=H*.78;
    for(const ax of [W*.70,W*.79]){ c.beginPath(); c.moveTo(ax,by-H*.025); c.lineTo(ax,ty+H*.02); c.stroke(); c.beginPath(); c.moveTo(ax,ty-H*.012); c.lineTo(ax-W*.022,ty+H*.034); c.lineTo(ax+W*.022,ty+H*.034); c.fill(); }
    c.fillRect(W*.66,by,W*.17,W*.0085); },
  flap(c,W,H,col){ card(c,W,H,col,.95,31); c.strokeStyle='rgba(100,58,12,.4)'; c.lineWidth=5; c.strokeRect(0,0,W,H); tape(c,W,col,0,H); },
  plain(c,W,H,col){ card(c,W,H,col,.95,37); c.strokeStyle='rgba(100,58,12,.3)'; c.lineWidth=4; c.strokeRect(0,0,W,H); },
  top(c,W,H,col){ card(c,W,H,col,.95,41); c.fillStyle='rgba(95,52,10,.42)'; c.fillRect(0,H/2-2,W,4); c.fillStyle='rgba(255,240,205,.3)'; c.fillRect(0,H/2+2,W,3); c.strokeStyle='rgba(100,58,12,.3)'; c.lineWidth=4; c.strokeRect(0,0,W,H); tape(c,W,col,0,H); },
  inner(c,W,H,col){ card(c,W,H,col,.78,53); const g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgba(70,35,5,0)'); g.addColorStop(1,'rgba(60,28,0,.5)'); c.fillStyle=g; c.fillRect(0,0,W,H); },
  flapIn(c,W,H,col){ card(c,W,H,col,.9,59); },
};
const cache=new Map();
function M(kind,color,ratio){ const key=kind+color+ratio.toFixed(2); if(cache.has(key)) return cache.get(key);
  const W=768,H=Math.round(clamp(W/ratio,128,1536)); let cx; const tex=canvasTex(W,H,c=>{cx=c;PAINT[kind](c,W,H,color);});
  if(kind==='front') live.push(()=>{ cx.clearRect(0,0,W,H); PAINT.front(cx,W,H,color); tex.needsUpdate=true; });
  const m=mat('#ffffff',{map:tex,roughness:.82}); cache.set(key,m); return m; }

export function makeBox({w=520,h=400,d=420,color='papelao',lite=false}={}){
  const col=COLORS[color]||color, group=new THREE.Group();
  const front=M('front',col,w/h), side=M('side',col,d/h);
  if(lite){ const pl=M('plain',col,w/d); group.add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),[side,side,M('top',col,w/d),pl,front,front])); castAll(group); return {group,setFlaps(){},w,h,d}; }
  const th=Math.max(3,h*.018), edge=cache.get('e'+col)||mat(shade(col,.86),{roughness:.9}); cache.set('e'+col,edge);
  const inn=M('inner',col,w/h), fin=M('flapIn',col,2*w/d), plain=M('plain',col,w/d);
  const add=(p,bw,bh,bd,mats,x,y,z)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),mats); m.position.set(x,y,z); p.add(m); return m; };
  const H=h-th; // paredes; as abas fecham o último th
  // ordem dos materiais: +x -x +y -y +z -z
  add(group,w,H,th,[side,side,edge,edge,front,inn],0,-th/2,d/2-th/2);
  add(group,w,H,th,[side,side,edge,edge,inn,front],0,-th/2,-d/2+th/2);
  add(group,th,H,d-2*th,[side,inn,edge,edge,edge,edge],w/2-th/2,-th/2,0);
  add(group,th,H,d-2*th,[inn,side,edge,edge,edge,edge],-w/2+th/2,-th/2,0);
  // tampa fina por fora das laterais: a textura inteira (etiqueta) cobre a face toda, sem emenda nas quinas
  for(const s of [1,-1]){ const m=new THREE.Mesh(new THREE.PlaneGeometry(d,H),side); m.rotation.y=s*Math.PI/2; m.position.set(s*(w/2+.4),-th/2,0); group.add(m); }
  add(group,w-2*th,th,d-2*th,[edge,edge,inn,plain,edge,edge],0,-h/2+th/2,0);
  const pivot=(x,y,z)=>{ const g=new THREE.Group(); g.position.set(x,y,z); group.add(g); return g; };
  const flapM=M('flap',col,2*w/d), y=h/2-th/2, sl=Math.min(w/2,d/2)*.96;
  const F=pivot(0,y,d/2),B=pivot(0,y,-d/2),Rr=pivot(w/2,y-th,0),Ll=pivot(-w/2,y-th,0);
  add(F,w,th,d/2-.8,[edge,edge,flapM,fin,edge,edge],0,0,-d/4-.4);
  add(B,w,th,d/2-.8,[edge,edge,flapM,fin,edge,edge],0,0,d/4+.4);
  add(Rr,sl,th,d-2*th-2,[edge,edge,plain,fin,edge,edge],-sl/2,0,0);
  add(Ll,sl,th,d-2*th-2,[edge,edge,plain,fin,edge,edge],sl/2,0,0);
  castAll(group);
  const io=x=>x*x*(3-2*x);
  function setFlaps(p){ const over=Math.max(0,p-1), a=io(clamp(p/.8))+over, b=io(clamp((p-.2)/.8))+over;
    F.rotation.x=a*2.2; B.rotation.x=-a*2.05; Rr.rotation.z=-b*2.25; Ll.rotation.z=b*2.25;
    const up=clamp(b*4); Rr.position.y=Ll.position.y=y-th*(1-up); }
  setFlaps(0);
  return {group,setFlaps,w,h,d};
}

// curva suave (Hermite monótona) por [tempo, número|array]; exportada para as cenas que seguirem trilhas medidas
export function smooth(t,k){ const n=k.length; if(t<=k[0][0])return k[0][1]; if(t>=k[n-1][0])return k[n-1][1]; let i=1; while(t>=k[i][0])i++; i--;
  const h=k[i+1][0]-k[i][0],u=(t-k[i][0])/h, at=(j,c)=>Array.isArray(k[j][1])?k[j][1][c]:k[j][1], sl=(j,c)=>(at(j+1,c)-at(j,c))/(k[j+1][0]-k[j][0]);
  const m=(j,c)=>{ if(j===0||j===n-1)return j?sl(n-2,c):sl(0,c); const a=sl(j-1,c),b=sl(j,c); return a*b<=0?0:2*a*b/(a+b); };
  const f=c=>{ const u2=u*u,u3=u2*u; return (2*u3-3*u2+1)*at(i,c)+(u3-2*u2+u)*h*m(i,c)+(3*u2-2*u3)*at(i+1,c)+(u3-u2)*h*m(i+1,c); };
  return Array.isArray(k[0][1])?k[0][1].map((_,c)=>f(c)):f(0); }
export const BOX_FOV=30;
// medido na referência: [t,[x,y,escala,inclinação°,giro°,tombo°]] (entre 14.25 e 14.63 ela dá uma cambalhota inteira pra frente)
const POSE=[[12.9,[8,-99,1.278,18.1,11.5,.5]],[13.05,[5,-102,1.29,17.4,13.4,.5]],[13.2,[2,-106,1.337,16.5,17.6,.5]],[13.5,[0,-112,1.429,14.6,29.6,0]],[13.9,[1,-118,1.489,11.8,42.1,0]],[14.1,[1,-117,1.483,11.9,45.6,0]],[14.2,[3,-113,1.444,13.8,59.2,1]],
 [14.267,[3,-106,1.39,22,71,-1]],[14.3,[3,-101,1.345,33,78,-2.4]],[14.333,[2,-98,1.31,52,83,-3]],[14.367,[1,-96,1.27,77,87,-2.5]],[14.4,[0,-95,1.235,106,91,-.5]],[14.433,[0,-94,1.21,145,96,1]],[14.467,[0,-94,1.19,209,101,-3]],[14.5,[0,-94,1.175,262,107,-7]],[14.533,[0,-95,1.165,313,113,-8]],[14.567,[1,-95,1.16,344,118.5,-8]],[14.6,[2,-96,1.158,362,123.5,-7.8]],[14.633,[2,-96,1.16,372,128.3,-7.7]],
 [14.7,[1,-97,1.167,376.8,139,-7.8]],[14.867,[3,-102,1.185,376.2,167,-6.6]],[14.967,[2,-107,1.21,376,181,-1.8]],[15.033,[0,-110,1.225,378.6,192,1.5]],[15.2,[6,-116,1.285,383.8,223.4,4.6]],[15.4,[4,-124,1.375,387.6,256,2]],[15.5,[0,-130,1.385,386.6,270.6,-.5]],[15.6,[-2,-137,1.39,381,286,-2.7]],[15.7,[-5,-144,1.385,374,302,-4.3]],[15.8,[-2,-148,1.37,366.7,321.7,-4.8]],[15.867,[1,-160,1.35,363.1,333,-3.5]],[15.9,[3,-187,1.31,362,340,-2.4]],[15.933,[5,-235,1.245,361.3,346,-1.6]],[15.967,[6,-326,1.092,360.8,350,-1.6]]];
export function boxPoseB4(t){ const [x,y,s,p,g,r]=smooth(t,POSE),k=Math.PI/180; return {x,y,s,pitch:p*k,yaw:g*k,roll:r*k}; }
