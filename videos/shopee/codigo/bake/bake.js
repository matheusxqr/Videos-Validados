import {THREE,stage3d,mat,castAll,canvasTex} from './lib/kit3d.js';
import * as P from './assets/d_products.js';
import {S_PATH} from './assets/d_bag.js';
const D2R=Math.PI/180;
// quadros prontos, cortados simetricamente em torno do centro (o centro do objeto fica no centro da imagem)
function trim(frames){ let hx=2,hy=2; const w=frames[0].width,h=frames[0].height;
  for(const c of frames){ const d=c.getContext('2d').getImageData(0,0,w,h).data; for(let y=0;y<h;y++)for(let x=0;x<w;x++) if(d[(y*w+x)*4+3]>6){ hx=Math.max(hx,Math.abs(x+.5-w/2)); hy=Math.max(hy,Math.abs(y+.5-h/2)); } }
  hx=Math.min(w/2,Math.ceil(hx)+2); hy=Math.min(h/2,Math.ceil(hy)+2);
  return frames.map(c=>{ const o=document.createElement('canvas'); o.width=hx*2;o.height=hy*2; o.getContext('2d').drawImage(c,hx-w/2,hy-h/2); return o; }); }
const snap=s=>{ s.draw(); const o=document.createElement('canvas'); o.width=s.canvas.width;o.height=s.canvas.height; o.getContext('2d').drawImage(s.canvas,0,0); return o; };
// SS: rende no dobro e reduz (serrilhado)
const half=c=>{ const o=document.createElement('canvas'); o.width=c.width/2;o.height=c.height/2; const g=o.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(c,0,0,o.width,o.height); return o; };
export const LOW=Array.from({length:21},(_,i)=>-96+i*6), HI=[-6,-2.5,0];
const SIZE={headphones:840,sneaker:800,handbag:760,lipstick:800,perfume:680,watch:860,lamp:800,plant:620};
const POSE={...P.POSE,headphones:[.1,.72,.03],lamp:[.2,.22,0],plant:[.16,.1,0]};
function product(k,px,rels,opt={}){ return {n:rels.length,q:.92,setup:async()=>{ const S=Math.ceil(px*1.5/2)*2,s=stage3d(document.body,{w:S,h:S,fov:22,res:2,envI:.6,sun:[-420,800,700],sunI:2.1,amb:.85,...opt.st});
    Object.assign(s.light.shadow.camera,{left:-600,right:600,top:600,bottom:-600}); s.light.shadow.radius=5;
    const g=new THREE.Group(), m=P[k](); g.add(m); g.scale.setScalar(px/500); s.scene.add(g); opt.tweak?.(m,s); const [rx,ry,rz]=POSE[k];
    return trim(rels.map(a=>{ if(Array.isArray(a)) g.rotation.set(...a); else g.rotation.set(rx,ry+a*D2R,rz); return half(snap(s)); })); }, draw:(S,i)=>S[i]}; }

/* ---------- sacola aberta, em duas camadas ---------- */
const BW=380,BB=342,BH=640,BD=310,TH=9;
function openBag(){ const g=new THREE.Group(), parts={}, white=mat('#FAF1E7',{roughness:.75}), T=BH/2, r=46;
  const plate=()=>{ const s=new THREE.Shape(); s.moveTo(-BW,T); s.lineTo(BW,T); s.lineTo(BB+3,-T+r); s.quadraticCurveTo(BB,-T,BB-r,-T); s.lineTo(-BB+r,-T); s.quadraticCurveTo(-BB,-T,-BB-3,-T+r); s.closePath(); const q=new THREE.ExtrudeGeometry(s,{depth:TH,bevelEnabled:true,bevelThickness:3,bevelSize:3,bevelSegments:3,curveSegments:12}); return q; };
  const hand=()=>{ const h=new THREE.Shape(),a=176,b=196,w=34; h.moveTo(-a,-50); h.lineTo(-a,0); h.absellipse(0,0,a,b,Math.PI,0,true); h.lineTo(a,-50); h.lineTo(a-w,-50); h.lineTo(a-w,0); h.absellipse(0,0,a-w,b-w,0,Math.PI,false); h.lineTo(-a+w,-50); h.closePath(); const q=new THREE.ExtrudeGeometry(h,{depth:9,bevelEnabled:true,bevelThickness:3,bevelSize:3,bevelSegments:3,curveSegments:40}); q.translate(0,T,0); return q; };
  const f=new THREE.Group(), b=new THREE.Group(), L=new THREE.Group(), R=new THREE.Group(); parts.f=f;parts.b=b;parts.l=L;parts.r=R; g.add(f,b,L,R);
  let m=new THREE.Mesh(plate(),white); m.position.z=BD/2-TH; f.add(m); m=new THREE.Mesh(plate(),white); m.position.z=-BD/2; b.add(m);
  m=new THREE.Mesh(hand(),white); m.position.z=BD/2-TH-13; f.add(m); m=new THREE.Mesh(hand(),white); m.position.z=-BD/2+TH+4; b.add(m);
  // laterais com o fundo
  const strip=sg=>{ const o=[[BW,T],[BB+3,-T+r],[BB+1,-T+r*.45],[BB-r*.4,-T+3],[BB-r,-T],[0,-T]], s=new THREE.Shape(); o.forEach(([x,y],i)=>i?s.lineTo(x*sg,y):s.moveTo(x*sg,y)); o.reverse().forEach(([x,y])=>s.lineTo(Math.max(0,x-TH)*sg,y===-T?y+TH:Math.min(y+(y<-T+10?TH:0),T))); s.closePath(); const q=new THREE.ExtrudeGeometry(s,{depth:BD-2*TH,bevelEnabled:false,curveSegments:8}); q.translate(0,0,-BD/2+TH); return q; };
  L.add(new THREE.Mesh(strip(-1),white)); R.add(new THREE.Mesh(strip(1),white));
  // sombra de dentro
  const tex=canvasTex(8,256,(c,w,h)=>{ const a=c.createLinearGradient(0,0,0,h); a.addColorStop(0,'rgba(150,60,20,.22)'); a.addColorStop(.3,'rgba(130,45,14,.72)'); a.addColorStop(1,'rgba(90,24,6,.95)'); c.fillStyle=a; c.fillRect(0,0,w,h); });
  const im=new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide,depthWrite:false});
  const quad=(p)=>{ const q=new THREE.BufferGeometry(); q.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3)); q.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,1,0,0,0],2)); q.setIndex([0,1,2,0,2,3]); const e=new THREE.Mesh(q,im); e.userData.no=1; return e; };
  const zb=-BD/2+TH+5, zf=BD/2-TH-5, i=TH+3; b.add(quad([[-BW+i,T-2,zb],[BW-i,T-2,zb],[BB-i,-T+40,zb],[-BB+i,-T+40,zb]]));
  L.add(quad([[-BW+i,T-2,zb],[-BW+i,T-2,zf],[-BB+i,-T+40,zf],[-BB+i,-T+40,zb]])); R.add(quad([[BW-i,T-2,zb],[BW-i,T-2,zf],[BB-i,-T+40,zf],[BB-i,-T+40,zb]]));
  // S em relevo
  const e=document.createElementNS('http://www.w3.org/2000/svg','path'); e.setAttribute('d',S_PATH); const Ln=e.getTotalLength(), pts=[], k=7.6;
  for(let j=0;j<=48;j++){ const q=e.getPointAtLength(Ln*j/48); pts.push(new THREE.Vector3((q.x-51)*k*1.08,-(q.y-68.4)*k,0)); }
  const or=mat('#EE4D2D',{roughness:.45}), S=new THREE.Group(), Rr=17; S.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),120,Rr,16),or));
  for(const q of [pts[0],pts[48]]){ const m=new THREE.Mesh(new THREE.SphereGeometry(Rr,20,16),or); m.position.copy(q); S.add(m); } S.scale.z=.55; S.position.z=BD/2+3; f.add(S);
  castAll(g); g.traverse(o=>{ if(o.userData.no){o.castShadow=o.receiveShadow=false;} }); return {g,parts}; }
const ghost=(grp,on)=>grp.traverse(o=>{ if(o.isMesh){ o.material=o.userData.m??=o.material; if(!on){ o.material=o.userData.h??=Object.assign(o.userData.m.clone(),{colorWrite:false,depthWrite:false}); } } });
function bagJob(yaws,pitch,w,layer){ return {n:yaws.length,q:.93,setup:async()=>{ const Z=w/(BW*2),s=stage3d(document.body,{w:Math.ceil(w*1.7/2)*2,h:Math.ceil(w*1.7/2)*2,fov:24,res:2,envI:.45,sun:[-420,620,1250],sunI:1.75,amb:.98});
    Object.assign(s.light.shadow.camera,{left:-900,right:900,top:900,bottom:-900}); s.light.shadow.radius=7; s.light.shadow.bias=-.002; s.light.shadow.normalBias=2; const {g,parts}=openBag(), h=new THREE.Group(); h.add(g); h.scale.setScalar(Z); s.scene.add(h);
    const all=[]; for(const ly of ['f','b']) for(const y of yaws){ h.rotation.set(pitch,y*D2R,0); const F={f:1,b:0,l:y>7,r:y<-7}; for(const k in parts) ghost(parts[k],ly==='f'?F[k]:!F[k]); all.push(half(snap(s))); }
    const t=trim(all); return layer==='f'?t.slice(0,yaws.length):t.slice(yaws.length); }, draw:(S,i)=>S[i]}; }

/* ---------- sacola do logo, S vazado ---------- */
function sOutline(H,w){ const e=document.createElementNS('http://www.w3.org/2000/svg','path'); e.setAttribute('d',S_PATH); const L=e.getTotalLength(), k=H/51.6, n=80, a=[], b=[], at=u=>{ const q=e.getPointAtLength(L*Math.min(1,Math.max(0,u))); return new THREE.Vector2((q.x-51)*k*1.1,-(q.y-68.4)*k); };
  const P=u=>[at(u),at(u+.004).sub(at(u-.004)).normalize()]; for(let i=0;i<=n;i++){ const [p,q]=P(i/n); a.push(new THREE.Vector2(p.x-q.y*w/2,p.y+q.x*w/2)); b.push(new THREE.Vector2(p.x+q.y*w/2,p.y-q.x*w/2)); }
  const cap=([o,t],s)=>[2,1,0,-1,-2].map(k=>{ const an=k*Math.PI/6, dx=t.x*s,dy=t.y*s, c1=Math.cos(an),s1=Math.sin(an); return new THREE.Vector2(o.x+(dx*c1-dy*s1)*w/2,o.y+(dx*s1+dy*c1)*w/2); });
  return [...a,...cap(P(1),1),...b.reverse(),...cap(P(0),-1)]; }
function logoBag(depth){ const m=mat('#EFEAE3',{roughness:.5,emissive:'#F4EFE6',emissiveIntensity:.18}),g=new THREE.Group(), W=265,B=243,T=230,r=46,q=9,s=new THREE.Shape();
  s.moveTo(-W+q,T); s.lineTo(W-q,T); s.quadraticCurveTo(W,T,W-.5,T-q); s.lineTo(B+2,-T+r); s.quadraticCurveTo(B-2,-T,B-r,-T); s.lineTo(-B+r,-T); s.quadraticCurveTo(-B+2,-T,-B-2,-T+r); s.lineTo(-W+.5,T-q); s.quadraticCurveTo(-W,T,-W+q,T);
  const h=new THREE.Path(); h.setFromPoints(sOutline(288,30)); s.holes.push(h); const o={depth,bevelEnabled:true,bevelSize:3,bevelThickness:4,bevelSegments:2,curveSegments:14}, geo=new THREE.ExtrudeGeometry(s,o); geo.translate(0,0,-depth/2); g.add(new THREE.Mesh(geo,m));
  const a=new THREE.Shape(), ro=[132,146], ri=[100,114]; a.moveTo(-ro[0],-8); for(let i=0;i<=40;i++){ const k=Math.PI*(1-i/40); a.lineTo(Math.cos(k)*ro[0],Math.sin(k)*ro[1]); } a.lineTo(ro[0],-8); a.lineTo(ri[0],-8); for(let i=0;i<=40;i++){ const k=Math.PI*i/40; a.lineTo(Math.cos(k)*ri[0],Math.sin(k)*ri[1]); } a.lineTo(-ri[0],-8); a.closePath();
  const d2=depth*.8, ge=new THREE.ExtrudeGeometry(a,{...o,depth:d2}); ge.translate(0,T,-d2/2); g.add(new THREE.Mesh(ge,m)); return castAll(g); }
const SPIN=Array.from({length:26},(_,i)=>-450*(1-i/25)**2);
const JOBS={};
for(const [k,px] of Object.entries(SIZE)){ JOBS[k+'_l']=product(k,Math.round(px*.41),LOW); JOBS[k+'_h']=product(k,px,HI); }
const W0=POSE.watch; JOBS.watch_f=product('watch',860,[.2,.42,.64,.82,.93,1].map(e=>W0.map(v=>v*(1-e))));
const solo=m=>{ let k=[]; m.traverse(o=>o.isMesh&&k.push(o)); k.slice(-2).forEach(o=>o.visible=false); };
JOBS.stick=product('lipstick',800,[0],{tweak:solo});
const cap=m=>{ let k=[]; m.traverse(o=>o.isMesh&&k.push(o)); k.slice(0,-2).forEach(o=>o.visible=false); }; JOBS.cap=product('lipstick',800,[0],{tweak:cap});
const dark={envI:.05,sunI:.5,amb:.06,sun:[700,500,-500]}, off=m=>m.traverse(o=>{ if(o.isMesh&&o.material.isMeshBasicMaterial){ o.material=mat('#8A5A3C',{roughness:.8,side:THREE.DoubleSide}); } });
JOBS.lamp_d=product('lamp',800,[0],{st:dark,tweak:off}); JOBS.plant_d=product('plant',620,[0],{st:dark});
export const YAW=[24,6,-8,-16,-20];
JOBS.bag_f=bagJob(YAW,.36,700,'f'); JOBS.bag_b=bagJob(YAW,.36,700,'b');
JOBS.mouth_f=bagJob([0],.56,900,'f'); JOBS.mouth_b=bagJob([0],.56,900,'b');
JOBS.spin={n:26,q:.92,setup:async()=>{ const s=stage3d(document.body,{w:640,h:780,fov:22,res:2,envI:.5,sun:[-700,700,900],sunI:1.6,amb:.65}); const g=new THREE.Group(),m=logoBag(62); m.position.y=-73; g.add(m); g.scale.setScalar(.8); s.scene.add(g); return trim(SPIN.map(a=>{ g.rotation.set(0,a*D2R,0); return half(snap(s)); })); },draw:(S,i)=>S[i]};
export {JOBS};
