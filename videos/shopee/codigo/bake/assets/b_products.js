// CONTRATO: cada função devolve um THREE.Group centrado na origem, y pra cima, frente pro +z, maior dimensão ~500 unidades.
// Orientação: tênis de perfil com o bico pro +x; luminária de perfil com a cúpula pro +x; fone de frente (conchas em ±x); cafeteira de frente (alça da jarra pro +x).
import {THREE,mat,castAll,canvasTex,stage3d,RoundedBoxGeometry} from '../lib/kit3d.js';

const V=(x,y,z=0)=>new THREE.Vector3(x,y,z);
const GRAPHITE='#1A1E2C', CREAM='#E4DCCB', ORANGE='#E2431A', RED='#CF150F', BLUE='#2450DE', TEAL='#10BA89', BRASS='#B08A35';
const add=(g,geo,m,x=0,y=0,z=0)=>{ const o=new THREE.Mesh(geo,m); o.position.set(x,y,z); g.add(o); return o; };
const lathe=(pts,seg=40)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);
// disco/cilindro de quina arredondada, eixo y, centrado
const puck=(r,h,b,seg=40)=>{ const p=[[0,-h/2]]; for(let i=0;i<=5;i++){const a=i/5*Math.PI/2; p.push([r-b+b*Math.sin(a),-h/2+b-b*Math.cos(a)]);} for(let i=0;i<=5;i++){const a=i/5*Math.PI/2; p.push([r-b+b*Math.cos(a),h/2-b+b*Math.sin(a)]);} p.push([0,h/2]); return lathe(p,seg); };
const rod=(g,a,b,r,m)=>{ const d=b.clone().sub(a), o=add(g,new THREE.CylinderGeometry(r,r,d.length(),16),m); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize()); return o; };
const tube=(pts,r,m,g,seg=40)=>add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),seg,r,12),m);
// centra o conteúdo na origem e ajusta a maior dimensão
function finish(g,size=500){ castAll(g); g.traverse(o=>{ if(o.userData.glass) o.castShadow=o.receiveShadow=false; });
  const b=new THREE.Box3().setFromObject(g), c=b.getCenter(V(0,0)), s=b.getSize(V(0,0)), k=size/Math.max(s.x,s.y,s.z), out=new THREE.Group();
  g.position.copy(c).multiplyScalar(-k); g.scale.setScalar(k); out.add(g); return out; }

export function headphones(){
  const g=new THREE.Group(), dark=mat(GRAPHITE,{roughness:.32}), cream=mat(CREAM,{roughness:.6}), org=mat(ORANGE,{roughness:.4}), hole=mat('#2B2D38',{roughness:.8});
  const cy=-28;
  add(g,new THREE.TorusGeometry(198,15,14,56,Math.PI),dark,0,cy).scale.z=1.55;            // arco externo
  const a0=.2, li=add(g,new THREE.TorusGeometry(182,12,12,48,Math.PI-2*a0),cream,0,cy); li.rotation.z=a0; li.scale.z=1.6; // forro
  for(const s of [-1,1]) for(const p of [a0]){ const e=add(g,new THREE.SphereGeometry(12,14,10),cream,s*182*Math.cos(p),cy+182*Math.sin(p)); e.scale.z=1.6; }
  for(const s of [-1,1]){
    const c=new THREE.Group(); c.position.set(s*197,-92,0); c.rotation.z=s*-.07; c.scale.set(1,1.08,1); g.add(c);
    const ax=new THREE.Group(); ax.rotation.z=-s*Math.PI/2; c.add(ax);                       // +y local = lado de fora
    add(ax,puck(90,58,22,44),dark,0,14);                                                       // concha
    add(ax,puck(62,18,8,44),org,0,42);                                                        // disco externo
    const ring=add(ax,new THREE.TorusGeometry(57,31,18,44),cream,0,-34); ring.rotation.x=Math.PI/2; ring.scale.z=1.25; // almofada
    add(ax,puck(78,30,6,40),cream,0,-16);
    add(ax,new THREE.CylinderGeometry(36,36,4,32),hole,0,-34);
    add(g,new RoundedBoxGeometry(32,74,50,4,13),dark,s*200,-22,0);                            // haste que segura a concha
  }
  return finish(g);
}

// malha por anéis: rings[j][i] = Vector3 (anéis fechados)
function loft(rings,uv,capTop=false,capBottom=false){
  const n=rings[0].length, pos=[], uvs=[], idx=[]; const push=p=>{ pos.push(p.x,p.y,p.z); uvs.push(...(uv?uv(p):[0,0])); return pos.length/3-1; };
  rings.forEach(r=>r.forEach(push));
  for(let j=0;j<rings.length-1;j++) for(let i=0;i<n;i++){ const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n; idx.push(a,b,c,b,d,c); }
  const cap=(j,up)=>{ const m=V(0,0); rings[j].forEach(p=>m.add(p)); m.multiplyScalar(1/n); const k=push(m); for(let i=0;i<n;i++){ const a=j*n+i,b=j*n+(i+1)%n; up?idx.push(a,b,k):idx.push(a,k,b); } };
  if(capTop)cap(rings.length-1,true); if(capBottom)cap(0,false);
  const q=new THREE.BufferGeometry(); q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); q.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2)); q.setIndex(idx); q.computeVertexNormals(); return q; }

export function sneaker(){
  const g=new THREE.Group(), white=mat('#D3D3D6',{roughness:.6}), cream=mat('#E4E2DE',{roughness:.55}), org=mat(ORANGE,{roughness:.5}), blue=mat(BLUE,{roughness:.45}), inner=mat('#1B2C7E',{roughness:.9});
  const N=72, spow=(v,e)=>Math.sign(v)*Math.abs(v)**e;
  const spring=x=>x>90?((x-90)/160)**2*16:0;                                                    // bico levemente levantado
  const outline=(th,ins)=>{ const c=Math.cos(th),s=Math.sin(th), x=spow(c,.82)*(250-ins); const w=88+16*Math.sin((x+110)/250*1.5); return [x,spow(s,.8)*(w-ins)]; };
  const ringAt=(ins,y)=>Array.from({length:N},(_,i)=>{ const [x,z]=outline(-i/N*Math.PI*2,ins); return V(x,y+spring(x),z); });
  add(g,loft([[8,-86],[2,-82],[0,-76],[2,-70]].map(p=>ringAt(...p)),null,true,true),org);        // linha laranja da sola
  add(g,loft([[5,-74],[0,-68],[-2,-56],[-2,-26],[0,-14],[5,-6],[13,0],[26,2]].map(p=>ringAt(...p)),null,true,true),cream); // entressola
  const gm=mat('#C4C1BB',{roughness:.7}); { const pts=ringAt(-1,-22); const t=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),120,1.8,6,true); add(g,t,gm); } // friso
  // cabedal: cada fio vai da borda da sola até a boca, por uma Bézier
  const mouth=th=>{ const x=-143+76*Math.cos(th); return V(x,214+(x+143)*.2,56*Math.sin(th)); };
  const rings=[]; const J=22;
  for(let j=0;j<=J;j++){ const v=j/J, r=[]; for(let i=0;i<N;i++){ const th=-i/N*Math.PI*2, [x0,z0]=outline(th,19), P3=mouth(th), f=Math.max(0,Math.cos(th))**1.3; // f=1 no bico
      const P0=V(x0,-4+spring(x0),z0), P1=V(x0+6*f,85+42*f,z0*(1.04+.05*f)), P2=V(P3.x+(x0-P3.x)*(.12+.56*f),P3.y-64+f*20,P3.z*1.12+(z0-P3.z)*(.35+.2*f));
      const a=(1-v)**3,b=3*v*(1-v)**2,c=3*v*v*(1-v),d=v**3; r.push(V(0,0).addScaledVector(P0,a).addScaledVector(P1,b).addScaledVector(P2,c).addScaledVector(P3,d)); } rings.push(r); }
  // pintura em projeção lateral (x,y) -> vale para os dois lados
  const X0=-260,Y0=-20,S=520, tex=canvasTex(1024,1024,(c,w)=>{ const k=w/S; c.fillStyle='#D9D9DC'; c.fillRect(0,0,w,w); c.setTransform(k,0,0,-k,-X0*k,w+Y0*k);
    const seam=p=>{ c.strokeStyle='#B9B9BF'; c.lineWidth=1.8; c.stroke(p); };
    c.fillStyle=BLUE; let p=new Path2D('M128 -20 C126 50 122 110 130 220 L270 200 L270 -20 Z'); c.fill(p);
    p=new Path2D('M-270 -20 L-138 -20 L-142 84 L-270 84 Z'); c.fill(p);
    c.fillStyle=ORANGE; p=new Path2D('M-92 -20 L-48 -20 L-52 84 L-94 84 Z'); c.fill(p);
    seam(new Path2D('M118 -20 C116 50 112 110 120 220')); seam(new Path2D('M-62 240 C-44 178 20 130 113 112')); });
  add(g,loft(rings,p=>[(p.x-X0)/S,(p.y-Y0)/S]),mat('#ffffff',{map:tex,roughness:.55}));
  // boca: gola azul acolchoada e interior
  const mp=k=>Array.from({length:40},(_,i)=>{ const p=mouth(-i/40*Math.PI*2); return V(-143+(p.x+143)*k,p.y,p.z*k); });
  const col=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mp(1),true),72,15,12,true); add(g,col,blue,0,-2);
  add(g,loft([mp(.84).map(p=>p.setY(p.y+3)),mp(.72).map(p=>p.setY(p.y-30))],null,true),inner);
  // lingueta e puxador
  const tg=add(g,new RoundedBoxGeometry(24,88,96,6,11.9),org,-50,242,0); tg.rotation.z=.5;
  const pl=add(g,new RoundedBoxGeometry(15,60,40,4,7.4),org,-226,206,0); pl.rotation.z=.3;
  // cadarços
  const top=(x,z)=>{ let y=0; for(const q of rings) for(const p of q) if(Math.abs(p.x-x)<9&&Math.abs(p.z-z)<9) y=Math.max(y,p.y); return y; };
  for(let i=0;i<3;i++){ const x=-10+i*36; tube([-46,-30,-12,12,30,46].map(z=>V(x-Math.abs(z)*.22,top(x-Math.abs(z)*.22,z)+(Math.abs(z)>40?-3:4),z)),7.5,white,g,30); }
  const q=new THREE.Group(); g.scale.y=.78; q.add(g); return finish(q);   // proporção baixinha da referência
}

export function lamp(){
  const g=new THREE.Group(), red=mat(RED,{roughness:.42}), brass=mat(BRASS,{roughness:.38,metalness:.25});
  const J0=V(-59,-160), J1=V(-180,76), J2=V(4,200), apex=V(38,250), mid=V(112,106);
  add(g,puck(121,24,11,56),red,-59,-216);
  add(g,new THREE.CylinderGeometry(13,16,34,24),brass,-59,-190);
  rod(g,J0,J1,7.5,brass); rod(g,J1,J2,7.5,brass); rod(g,J2,V(50,192),7.5,brass);
  for(const [p,r] of [[J0,17],[J1,19]]) add(g,new THREE.SphereGeometry(r,24,18),red,p.x,p.y);
  // cúpula: +y local aponta do fundo pra boca
  const d=mid.clone().sub(apex), H=d.length(), sh=new THREE.Group(); sh.position.copy(apex); sh.quaternion.setFromUnitVectors(V(0,1,0),d.normalize()); g.add(sh);
  add(sh,lathe([[0,0],[14,0],[20,2],[25,7],[112,H-4],[114,H],[111,H+2],[108,H]],56),red);
  const inn=mat('#FFE9C4',{roughness:.7,side:THREE.DoubleSide,emissive:'#7a4a12',emissiveIntensity:.35}); add(sh,lathe([[108,H],[20,12],[0,12]],48),inn);
  add(sh,new THREE.SphereGeometry(27,24,18),mat('#FFF6DA',{emissive:'#FFE7A0',emissiveIntensity:.6}),0,H-48);
  add(sh,new THREE.CylinderGeometry(15,15,40,20),brass,0,40);
  return finish(g);
}

export function coffee(){
  const g=new THREE.Group(), teal=mat(TEAL,{roughness:.38}), dark=mat(GRAPHITE,{roughness:.45}), black=mat('#1D2030',{roughness:.35});
  // corpo em "C": perfil (z,y) extrudado na largura
  const W=320, bv=20, s=new THREE.Shape(), r=16, f=26;
  const zb=-150+bv, zf=150-bv, zc=-8-bv, yt=226-bv, yh=96+bv, yb=-205;
  s.moveTo(zb,yb); s.lineTo(zc,yb); s.lineTo(zc,yh-f); s.quadraticCurveTo(zc,yh,zc+f,yh); s.lineTo(zf-r,yh); s.quadraticCurveTo(zf,yh,zf,yh+r); s.lineTo(zf,yt-r); s.quadraticCurveTo(zf,yt,zf-r,yt); s.lineTo(zb+r,yt); s.quadraticCurveTo(zb,yt,zb,yt-r); s.closePath();
  const eg=new THREE.ExtrudeGeometry(s,{depth:W-2*bv,bevelEnabled:true,bevelSize:bv,bevelThickness:bv,bevelSegments:6,curveSegments:8}); eg.translate(0,0,-(W-2*bv)/2); eg.rotateY(-Math.PI/2);
  // (x,y,z)->(-z,y,x): a forma (z,y) fica no plano zy
  add(g,eg,teal);
  add(g,new RoundedBoxGeometry(W-34,14,262,4,6),dark,0,228,0);                                   // tampa do topo
  add(g,new RoundedBoxGeometry(W+16,38,318,4,9),dark,0,-222,4);                                  // base
  add(g,new RoundedBoxGeometry(124,18,8,3,3.9),mat('#F6E84A',{roughness:.5}),-66,158,150);       // tira amarela
  const bt=add(g,puck(25,16,5,36),mat('#A9ADB3',{roughness:.4}),92,160,152); bt.rotation.x=Math.PI/2;
  add(g,lathe([[0,-24],[20,-24],[24,-20],[36,0],[36,8]],32),black,0,92,66);                      // bico
  // jarra
  const j=new THREE.Group(); j.position.set(0,-203,66); g.add(j);
  const glass=mat('#EAF6F4',{transparent:true,opacity:.13,roughness:.06,depthWrite:false});
  const gl=(geo,y=0)=>{ const o=add(j,geo,glass,0,y); o.userData.glass=true; o.renderOrder=2; return o; };
  gl(lathe([[0,1],[84,1],[92,6],[94,14],[97,34],[101,66],[99,98],[88,124],[70,144],[60,160],[58,190],[64,204]],48));
  const rim=mat('#C9D3D6',{transparent:true,opacity:.6,roughness:.15}); const rg=add(j,puck(91,16,7,48),rim,0,10); rg.userData.glass=true;
  add(j,lathe([[0,18],[72,18],[86,24],[93,40],[97,66],[95,94],[88,110],[78,117],[0,118]],48),mat('#6A3213',{roughness:.16}));
  add(j,puck(70,20,8,44),black,0,212);
  add(j,new THREE.CylinderGeometry(59,59,12,36),black,0,200);
  tube([V(66,172),V(104,190),V(140,176),V(156,136),V(150,92),V(126,66),V(96,58)],10,black,j,44);
  for(const p of [[66,172],[96,58]]) add(j,new THREE.SphereGeometry(10,12,10),black,...p);
  // brilhos do vidro
  const hi=mat('#ffffff',{emissive:'#ffffff',emissiveIntensity:.5,transparent:true,opacity:.75});
  for(const [a,b,y] of [[-.62,-.3,92],[-.18,.05,86],[.2,.34,95]]){ const p=[]; for(let i=0;i<=5;i++){ const q=a+(b-a)*i/5; p.push(V(Math.sin(q)*101,y+i*1.4,Math.cos(q)*101)); } const o=tube(p,1.9,hi,j,10); o.userData.glass=true; o.renderOrder=3; }
  return finish(g);
}

// vitrine 2x2 (cena Z1)
export function demo(root,lt=0){
  const d=root._demo??=(()=>{ const s3=stage3d(root,{ortho:true}); const it=[headphones,sneaker,lamp,coffee].map((f,i)=>{ const g=new THREE.Group(); g.add(f()); g.position.set(i%2?265:-265,i<2?420:-420,0); s3.scene.add(g); let n=0; g.traverse(o=>{ if(o.isMesh) n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3; }); if(n>25000) throw new Error('triângulos demais: '+n); return g; }); return {s3,it}; })();
  d.it.forEach(g=>g.rotation.set(.22,[-.35,.35,.95,2.6][Math.floor(lt)%4]+(lt%1),0)); d.s3.draw();
}
