// CONTRATO: makePhone(parent) -> {root,set({x,y,s,rx,ry,rz}),search(texto,caret01),home(p),items([a,b,c,d])}
// Celular do app amarelo em DOM/CSS 3D, tamanho nativo 860x1800, (x,y)=centro no palco 1080x1920, s=escala.
// home(p): 1 = tela inicial (atalhos + banner azul do aperto de mãos), 0 = grade de 4 produtos. items: visibilidade 0..1 de [fone,tênis,luminária,cafeteira] na grade.
// Extras: focus(p) campo de busca ativo (0 = "Buscar no Mercado Livre" cinza, 1 = contorno + lupa azul; padrão 1); press(p) lupa pressionada 0..1.
// grid({chips,cards,labels:[4],nav}) opacidades das partes da grade (padrão tudo 1).
// ry>0 mostra a lateral esquerda; ry<0 mostra a direita. Pode aplicar opacity/filter em root (a espessura é 2D, não achata).
import {el,clamp,lerp} from '../lib/kit.js';
import {still,THREE} from '../lib/kit3d.js';
import {handshakeSVG} from './ml_handshake.js';
import {headphones,sneaker,lamp,coffee} from './b_products.js';
const NAVY='#2D3277', INK='#2b2c3d', F='Figtree';
const svg=(w,h,vb,body)=>`<svg width="${w}" height="${h}" viewBox="${vb}" fill="none" stroke-linecap="round" stroke-linejoin="round" style="display:block">${body}</svg>`;
const CART=(c,w=3)=>`<path d="M4 7h6l5 23h20l5-16H12" stroke="${c}" stroke-width="${w}"/><circle cx="18" cy="38" r="3" fill="${c}"/><circle cx="32" cy="38" r="3" fill="${c}"/>`;
const HOUSE=c=>`<path d="M22 4 41 22H35V40H9V22H3Z" fill="${c}" stroke="${c}" stroke-width="3"/>`;
export function makePhone(parent){
 const D=52; // espessura
 const root=el(parent,'div',{position:'absolute',left:0,top:0,width:860,height:1800,transformOrigin:'50% 50%'});
 const shells=[]; const N=5;
 for(let i=N;i>=1;i--){ const e=el(root,'div',{position:'absolute',inset:'0',borderRadius:'136px',background:i===N?'#191a4e':i===1?'#4b50b8':'linear-gradient(180deg,#3d3f96,#26276e 30%,#22236a)'}); shells.push([e,i/N]);
  if(i===3) for(const [sd,y,h] of [['left',330,56],['left',455,118],['left',600,118],['right',500,190]]) el(e,'div',{position:'absolute',[sd]:-10,top:y,width:20,height:h,borderRadius:'8px',background:'linear-gradient(180deg,#3b3d98,#20215f)'}); }
 const body=el(root,'div',{position:'absolute',inset:'0',borderRadius:'136px',background:'linear-gradient(120deg,#4a4e9c,#23244f 12%,#1c1d42 60%,#34377e)',boxShadow:'inset 0 0 0 2px #5a5fb8'});
 el(body,'div',{position:'absolute',inset:'7px',borderRadius:'129px',background:'#0e0e1c'});
 const scr=el(body,'div',{position:'absolute',left:28,top:28,width:804,height:1744,borderRadius:'108px',overflow:'hidden',background:'#F6F6F3'});
 const S=el(scr,'div',{position:'absolute',left:-28,top:-28,width:860,height:1800,fontFamily:F,color:INK});
 const T=(p,txt,x,y,fs,o={},c=true)=>el(p,'div',{position:'absolute',left:x,top:y,fontSize:fs,lineHeight:1,whiteSpace:'nowrap',transform:`translate(${c?-50:0}%,-50%)`,...o},txt);
 el(S,'div',{position:'absolute',left:0,top:0,width:860,height:530,background:'linear-gradient(180deg,#FFE600 0,#FFE600 78%,rgba(255,236,60,.75) 87%,rgba(255,246,170,.3) 95%,rgba(255,250,220,0) 100%)'});
 // --- barra de status
 T(S,'9:41',171,99,34,{fontWeight:600,color:'#26263a'});
 el(S,'div',{position:'absolute',left:309,top:63,width:242,height:70,borderRadius:'35px',background:'#0a0a14'});
 el(S,'div',{position:'absolute',left:499,top:85,width:26,height:26,borderRadius:'50%',background:'radial-gradient(circle at 40% 40%,#2f3a9a,#141643 55%,#0b0b1c)'});
 el(S,'div',{position:'absolute',left:626,top:81},svg(54,32,'0 0 54 32',[0,1,2,3].map(i=>`<rect x="${i*13}" y="${22-i*7}" width="8.5" height="${10+i*7}" rx="2.5" fill="#26263a"/>`).join('')));
 el(S,'div',{position:'absolute',left:702,top:83},svg(66,30,'0 0 66 30','<rect x="1.5" y="1.5" width="56" height="27" rx="8" stroke="#26263a" stroke-width="3"/><rect x="3" y="3" width="53" height="24" rx="6" fill="#26263a"/><path d="M62 11v8" stroke="#26263a" stroke-width="4"/>'));
 // --- busca
 el(S,'div',{position:'absolute',left:55,top:168,width:62,height:62,borderRadius:'50%',background:'#fff',overflow:'hidden'},svg(62,62,'0 0 62 62',`<circle cx="31" cy="24" r="9.5" stroke="${NAVY}" stroke-width="3.6"/><path d="M14 52c1-11 8-16 17-16s16 5 17 16" stroke="${NAVY}" stroke-width="3.6"/>`));
 el(S,'div',{position:'absolute',left:757,top:174},svg(52,52,'0 0 46 46',CART(INK,3)));
 const pill=el(S,'div',{position:'absolute',left:146,top:158,width:574,height:82,borderRadius:'41px',background:'#fff'});
 const ring=el(pill,'div',{position:'absolute',inset:'0',borderRadius:'41px',border:`4px solid ${NAVY}`});
 const ph=T(pill,'Buscar no Mercado Livre',34,41,33,{color:'#a9a9b4'},false);
 const lens=c=>svg(40,40,'0 0 40 40',`<circle cx="17" cy="17" r="10.5" stroke="${c}" stroke-width="4.6"/><path d="M25 25l8.5 8.5" stroke="${c}" stroke-width="5"/>`);
 const gray=el(pill,'div',{position:'absolute',left:513,top:21},lens('#8e8e9c'));
 const btn=el(pill,'div',{position:'absolute',left:500,top:9,width:64,height:64,borderRadius:'50%',background:'radial-gradient(circle at 40% 30%,#4a9bff,#2B7DEB 70%)',display:'flex',alignItems:'center',justifyContent:'center'},lens('#fff'));
 const q=T(pill,'',34,40,38.5,{fontWeight:500,color:'#33344a',whiteSpace:'pre'},false);
 const qt=el(q,'span'), car=el(q,'span',{display:'inline-block',width:3.5,height:42,marginLeft:4,marginBottom:-8,background:'#4a5aa8'});
 // --- abas
 [['Tudo',94],['Moda',217],['Casa',328],['Celulares',468],['Beleza',616],['Esportes',752]].forEach(([s,x],i)=>T(S,s,x,290,30,{fontWeight:i?500:800,color:i?'#4b4a3c':'#26263a'}));
 el(S,'div',{position:'absolute',left:58,top:317,width:72,height:6,borderRadius:'3px',background:'#26263a'});
 // --- tela inicial
 const H=el(S,'div',{position:'absolute',inset:'0'});
 const ico=[`<text x="24" y="37" text-anchor="middle" font-family="${F}" font-weight="700" font-size="40" fill="${NAVY}">%</text>`,
  '<rect x="0" y="8" width="48" height="33" rx="5" fill="#2B8CF0"/><rect x="0" y="8" width="48" height="8" rx="4" fill="#4aa3fa"/><circle cx="0" cy="25" r="4.5" fill="#fff"/><circle cx="48" cy="25" r="4.5" fill="#fff"/>',
  '<path d="M14 16v-3a10 10 0 0 1 20 0v3" stroke="#E09A00" stroke-width="4"/><path d="M6 15H42V41a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4Z" fill="#F8B90B"/>',
  `<path d="M24 2 47 24H40V45H8V24H1Z" fill="${NAVY}" stroke="${NAVY}" stroke-width="2"/>`,
  '<g fill="#2B7DEB"><circle cx="9" cy="24" r="4.6"/><circle cx="24" cy="24" r="4.6"/><circle cx="39" cy="24" r="4.6"/></g>'];
 ['Ofertas','Cupons','Moda','Casa','Mais'].forEach((s,i)=>{ const x=132+i*150.5; el(H,'div',{position:'absolute',left:x-46,top:357,width:92,height:92,borderRadius:'50%',background:'#fff',boxShadow:'0 5px 12px rgba(190,150,0,.22)',display:'flex',alignItems:'center',justifyContent:'center'},svg(50,50,'0 0 48 48',ico[i])); T(H,s,x,472,25,{fontWeight:500,color:'#4a4a50'}); });
 const ban=el(H,'div',{position:'absolute',left:0,top:513,width:860,height:420,background:'linear-gradient(180deg,#2F39B0,#2B35A8)'});
 el(ban,'div',{position:'absolute',left:273,top:71},handshakeSVG({w:314}));
 T(ban,'Tudo em um só lugar',430,357,47,{fontWeight:800,color:'#fff',letterSpacing:'-.01em'});
 for(const x of [52,440]) for(const y of [968,1360]){ const c=el(H,'div',{position:'absolute',left:x,top:y,width:368,height:372,borderRadius:'22px',background:'#fff',boxShadow:'0 3px 12px rgba(40,40,70,.07)'}); el(c,'div',{position:'absolute',left:14,top:14,width:340,height:250,borderRadius:'14px',background:'#EFEFEC'}); el(c,'div',{position:'absolute',left:18,top:290,width:200,height:16,borderRadius:'8px',background:'#E3E3E0'}); el(c,'div',{position:'absolute',left:18,top:324,width:120,height:14,borderRadius:'7px',background:'#ECECE9'}); }
 // --- grade
 const G=el(S,'div',{position:'absolute',inset:'0'});
 const chips=[],cards=[],labels=[];
 [['Filtrar',62,128],['Ordenar',214,148],['Categorias',386,186]].forEach(([s,x,w])=>{ const c=el(G,'div',{position:'absolute',left:x,top:368,width:w,height:60,borderRadius:'30px',background:'#fff',boxShadow:'0 3px 8px rgba(170,130,0,.18)'}); T(c,s,w/2,30,28,{fontWeight:600,color:'#3a3a4c'}); chips.push(c); });
 const mk=[[headphones,{rx:.12,ry:-.45},300,34,8],[sneaker,{rx:.2,ry:-.3,rz:-.06},356,24,-24],[lamp,{rx:.3,ry:-.2},290,60,0],[coffee,{rx:.15,ry:-.45},244,28,0]], thumbs=[];
 ['Fone','Tênis','Luminária','Cafeteira'].forEach((s,i)=>{ const c=el(G,'div',{position:'absolute',left:i%2?437:49,top:i<2?520:996,width:374,height:456,borderRadius:'24px',background:'#fff',boxShadow:'0 3px 14px rgba(40,40,70,.09)'});
  el(c,'div',{position:'absolute',left:12,top:12,width:350,height:334,borderRadius:'16px',background:'linear-gradient(180deg,#F1F1EE,#ECECE8)'});
  cards.push(c); const lb=el(c,'div',{position:'absolute',left:0,top:0,width:374,height:456}); labels.push(lb); T(lb,s,24,378,31,{fontWeight:700},false); el(lb,'div',{position:'absolute',left:24,top:408,width:186,height:13,borderRadius:'7px',background:'#E2E2DF'});
  el(lb,'div',{position:'absolute',left:304,top:372,width:50,height:50,borderRadius:'50%',background:'#F0F0F4',display:'flex',alignItems:'center',justifyContent:'center'},svg(30,30,'-2 1 44 44',CART('#6670b8',3.8)));
  const [f,r,sz,ox,oy]=mk[i], w=el(c,'div',{position:'absolute',left:187-sz/2+ox,top:180-sz/2+oy,width:sz,height:sz}); el(w,'div',{position:'absolute',left:'22%',top:'80%',width:'56%',height:'7%',borderRadius:'50%',background:'rgba(40,40,60,.16)',filter:'blur(8px)'}); const o3=f(); if(i===1){ const b=new THREE.Box3().setFromObject(o3); o3.scale.y*=Math.min(1,.54*(b.max.x-b.min.x)/(b.max.y-b.min.y)); } const cv=still(o3,{size:sz,...r}); cv.style.position='absolute'; w.append(cv); thumbs.push(w); });
 // --- barra inferior
 const nav=el(G,'div',{position:'absolute',left:0,top:1592,width:860,height:208,background:'#fff',boxShadow:'0 -2px 12px rgba(40,40,70,.07)'});
 [['Início',145,HOUSE('#2B7DEB')],['Categorias',341,`<g fill="${INK}"><rect x="5" y="5" width="14" height="14" rx="3"/><rect x="25" y="5" width="14" height="14" rx="3"/><rect x="5" y="25" width="14" height="14" rx="3"/><rect x="25" y="25" width="14" height="14" rx="3"/></g>`],['Carrinho',537,CART(INK,3.4)],['Mais',731,`<path d="M7 10H37M7 22H37M7 34H37" stroke="${INK}" stroke-width="3.6"/>`]].forEach(([s,x,b],i)=>{ el(nav,'div',{position:'absolute',left:x-25,top:28},svg(50,50,'0 0 44 44',b)); T(nav,s,x,102,24,{fontWeight:600,color:i?'#55556a':'#2B7DEB'}); });
 el(S,'div',{position:'absolute',left:308,top:1744,width:244,height:9,borderRadius:'5px',background:'#1d1d2c'});
 // reflexo suave do vidro
 const glare=el(scr,'div',{position:'absolute',inset:'0',background:'linear-gradient(115deg,rgba(255,255,255,.16),rgba(255,255,255,0) 32%)'});
 const P={root,
  set({x=540,y=960,s=1,rx=0,ry=0,rz=0}={}){ root.style.transform=`translate(${x-430}px,${y-900}px) scale(${s}) perspective(3000px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`;
   const dx=-Math.sin(ry*Math.PI/180)*D, dy=Math.sin(rx*Math.PI/180)*D; for(const [e,k] of shells) e.style.transform=`translate(${dx*k}px,${dy*k}px)`; glare.style.transform=`translateX(${ry*6}px)`; },
  search(t='',c=0){ qt.textContent=t; car.style.opacity=c; },
  focus(p){ ring.style.opacity=p; ph.style.opacity=1-p; gray.style.opacity=1-p; btn.style.opacity=p; btn._p=p; P.press(0); },
  press(p){ btn.style.transform=`scale(${lerp(.6,1,btn._p??1)*(1-.16*p)})`; },
  home(p){ p=clamp(p); H.style.opacity=p; H.style.visibility=p>0?'visible':'hidden'; G.style.opacity=1-p; G.style.visibility=p<1?'visible':'hidden'; },
  grid({chips:a=1,cards:b=1,labels:c=[1,1,1,1],nav:d=1}={}){ chips.forEach(e=>e.style.opacity=a); cards.forEach(e=>{e.style.background=`rgba(255,255,255,${b})`;e.firstChild.style.opacity=b;e.style.boxShadow=`0 3px 14px rgba(40,40,70,${.09*b})`;}); labels.forEach((e,i)=>e.style.opacity=c[i]); nav.style.opacity=d; },
  items(a){ a.forEach((v,i)=>{ thumbs[i].style.opacity=clamp(v*3); thumbs[i].style.transform=`scale(${lerp(.15,1,Math.max(0,v))})`; }); }};
 P.set(); P.focus(1); P.search('o que você procura',0); P.home(0); P.items([1,1,1,1]); return P; }
