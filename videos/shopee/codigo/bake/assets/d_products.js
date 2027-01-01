// CONTRATO: cada função devolve THREE.Group centrado, y pra cima, frente +z, maior dimensão ~500. Linha laranja/branco/grafite.
// POSE[nome] = [rx,ry,rz] do ângulo 3/4 "de foto" visto na referência. Uso: const g=headphones(); const h=new THREE.Group(); h.add(g); h.rotation.set(...POSE.headphones);
// Tênis: bico para -x, com um giro de -0.36 em y já embutido (o POSE compensa). Fone: arco no plano xy, conchas em ±x. Vidro do perfume não projeta sombra.
import {THREE,mat,castAll,canvasTex,stage3d,RoundedBoxGeometry} from '../lib/kit3d.js';
import {rng,clamp,keys,ease} from '../lib/kit.js';
export const POSE={headphones:[.1,.78,.04],sneaker:[.2,.64,.03],lipstick:[.1,.42,0],perfume:[.14,-.3,0],handbag:[.12,.38,.03],watch:[.14,-.68,.05],lamp:[.24,.22,0],plant:[.16,0,0]};
const OR='#DB4E0B',OR2='#B83A08',WH='#F7F4EF',GR='#4B4E52',DK='#25272A',GOLD='#E2B461';
const V=(x,y,z)=>new THREE.Vector3(x,y,z), S=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);}, kl=(x,k)=>keys(x,k.map(q=>[q[0],q[1],ease.lin]));
const add=(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o;};
const box=(w,h,d,r=6,s=3)=>new RoundedBoxGeometry(w,h,d,s,Math.min(r,w/2-.1,h/2-.1,d/2-.1));
let _go;const goldTex=()=>_go??=canvasTex(512,8,(c,w,h)=>{const a=c.createLinearGradient(0,0,w,0);for(let i=0;i<=4;i++){const o=i/4;[[0,'#B07A2E'],[.05,'#F6DDA6'],[.09,'#FFF6DC'],[.13,'#E8BE73'],[.19,'#A86F28']].forEach(([d,k])=>{if(o+d<=1)a.addColorStop(o+d,k);});}c.fillStyle=a;c.fillRect(0,0,w,h);});
const gold=()=>mat('#fff',{map:goldTex(),metalness:.35,roughness:.25,envMapIntensity:1.1});
const goldP=(c='#E9BC6C')=>mat(c,{metalness:.4,roughness:.24,envMapIntensity:1.3});
const metal=(c='#8E9296')=>mat(c,{metalness:.85,roughness:.28,envMapIntensity:1.7});
// malha por anéis de pontos [x,y,z]; orienta sozinha para fora
function loft(rings,{closed=true,loop=false,caps=true,uv=null}={}){
  const m=rings.length,n=rings[0].length,P=[],U=[],I=[];
  rings.forEach((r,i)=>r.forEach((p,j)=>{P.push(...p);U.push(...(uv?uv(p,j/(n-1),i/(m-1)):[j/(n-1),i/(m-1)]));}));
  for(let i=0;i<(loop?m:m-1);i++)for(let j=0;j<(closed?n:n-1);j++){const a=i*n+j,b=i*n+(j+1)%n,c=((i+1)%m)*n+j,d=((i+1)%m)*n+(j+1)%n;I.push(a,b,d,a,d,c);}
  if(closed&&!loop&&caps)for(const e of [0,m-1]){const r=rings[e],c=[0,1,2].map(k=>r.reduce((s,p)=>s+p[k],0)/n),o=P.length/3;for(const p of [c,...r]){P.push(...p);U.push(...(uv?uv(p,0,0):[.5,.5]));}
    for(let j=0;j<n;j++){const a=o+1+j,b=o+1+(j+1)%n;e?I.push(o,a,b):I.push(o,b,a);}}
  if(closed){let v=0;for(let i=0;i<I.length;i+=3){const [a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3];v+=P[a]*(P[b+1]*P[c+2]-P[b+2]*P[c+1])-P[a+1]*(P[b]*P[c+2]-P[b+2]*P[c])+P[a+2]*(P[b]*P[c+1]-P[b+1]*P[c]);}
    if(v<0)for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;}
const rr=(w,h,r,n=4)=>{const o=[];[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]].forEach(([sx,sy,q])=>{for(let i=0;i<=n;i++){const a=(q+i/n)*Math.PI/2;o.push([sx*(w/2-r)+r*Math.cos(a),sy*(h/2-r)+r*Math.sin(a)]);}});return o;};
// varre uma seção [a,b] por um caminho plano; B = normal do plano; a segue a normal da curva, b segue B
function sweep(pts,sec,B,{loop=false,uv=null}={}){const m=pts.length;return loft(pts.map((p,i)=>{const t=pts[loop?(i+1)%m:Math.min(m-1,i+1)].clone().sub(pts[loop?(i-1+m)%m:Math.max(0,i-1)]).normalize(),N=B.clone().cross(t).normalize();
  return sec(i/(loop?m:m-1),i).map(([a,b])=>p.clone().addScaledVector(N,a).addScaledVector(B,b).toArray());}),{loop,uv});}
const arc=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const tube=(pts,r,seg=20,rad=8,closed=false)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed),seg,r,rad,closed);
let _gr;const grain=()=>{if(!_gr){_gr=canvasTex(256,256,(c,w,h)=>{const r=rng(7);c.fillStyle='#808080';c.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const v=90+r()*90|0;c.fillStyle=`rgba(${v},${v},${v},.5)`;c.beginPath();c.arc(r()*w,r()*h,1+r()*2.6,0,7);c.fill();}});_gr.wrapS=_gr.wrapT=THREE.RepeatWrapping;_gr.colorSpace=THREE.NoColorSpace;}return _gr;};
const pbr=(c,o={})=>mat(c,{roughness:.5,...o});
// vidro: transparente de frente e denso na borda (fresnel)
function glass(c,a0,a1,o={}){const m=mat(c,{roughness:.04,transparent:true,depthWrite:false,envMapIntensity:1.7,...o});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float fr=pow(1.-abs(dot(normal,geometryViewDir)),2.2);diffuseColor.a=clamp(mix(${a0.toFixed(3)},${a1.toFixed(3)},fr)+max(0.,dot(totalEmissiveRadiance+reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.33))-.25)*.8,0.,1.);\n#include <opaque_fragment>`);};m.customProgramCacheKey=()=>'gl'+a0+a1;return m;}
function done(g,size=500,cy=null){castAll(g);g.traverse(o=>{if(o.isMesh&&o.material.transparent){o.castShadow=false;o.receiveShadow=false;}});g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g,true),d=b.getSize(V()),c=b.getCenter(V()),k=size/Math.max(d.x,d.y,d.z);if(cy!=null)c.y=cy;g.scale.setScalar(k);g.position.copy(c).multiplyScalar(-k);const o=new THREE.Group();o.add(g);return o;}

export function headphones(){const g=new THREE.Group(),re=pbr(OR2,{roughness:.42}),or=pbr(OR,{roughness:.38}),wh=pbr(WH,{roughness:.35}),gr=pbr('#47484A',{roughness:.78,bumpMap:grain(),bumpScale:.8}),dk=pbr('#1F2123',{roughness:.95}),Z=V(0,0,1);
  const P=(t,rx,ry)=>{const a=Math.PI*(1-t);return V(rx*Math.cos(a),30+ry*Math.sin(a),0);};
  const band=(a,b,rx,ry,th,w,m,r)=>add(g,sweep(arc(44,t=>P(a+(b-a)*t,rx,ry)),t=>{const e=.82+.18*Math.sin(Math.PI*t);return rr(th*e,w*e,r);},Z),m);
  band(.085,.915,200,222,16,78,or,7); band(.1,.9,186,206,24,66,pbr('#3F3C3B',{roughness:.8,bumpMap:grain(),bumpScale:.6}),11);           // casco laranja + forro
  band(.07,.115,197,219,21,76,re,7); band(.885,.93,197,219,21,76,re,7);
  for(const s of [-1,1]){
    add(g,sweep([V(s*197,70,0),V(s*203,30,0),V(s*201,-10,0),V(s*190,-50,0)],t=>rr(11,38-10*Math.sin(Math.PI*t),5),Z),wh);
    add(g,sweep([V(s*201,84,0),V(s*209,40,0),V(s*208,0,0),V(s*198,-44,0)],()=>rr(5,24,2.4),Z),or);
    const c=new THREE.Group();c.position.set(s<0?-130:152,-84,0);c.scale.setScalar(1.06);c.rotation.set(0,s<0?.2:-.13,s*-.12);g.add(c);
    const L=(pts,m)=>{const q=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),44);const o=add(c,q,m);o.rotation.z=-s*Math.PI/2;o.scale.set(1.1,1,.96);return o;}; // eixo +y do torno = pra fora
    L([[96,2],[105,6],[109,14],[109,24],[106,33],[100,37]],or);
    if(s<0)L([[100,34],[104,36],[104,48],[100,52],[93,53]],wh);else L([[100,34],[96,40],[80,46],[50,49],[0,50]],or);
    if(s<0)L([[94,50],[93,57],[83,64],[62,69],[34,71],[0,72]],or);
    L([[0,-4],[56,-6],[66,-16]],dk);
    const cu=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI*2;cu.push([84+27*Math.cos(a),(s<0?-29:-26)+(s<0?41:36)*Math.sin(a)+4*Math.cos(a)]);}L(cu,gr);
  }
  return done(g);}

export function sneaker(){const g=new THREE.Group(),lerp=(a,b,t)=>a+(b-a)*t;
  const W=x=>kl(x,[[-250,86],[-150,90],[-60,82],[40,70],[150,69],[250,66]])*Math.sqrt(1-(1-clamp((x+246)/118))**2)*Math.sqrt(1-(1-clamp((246-x)/66))**2);
  const hk=[[-246,56],[-238,78],[-222,95],[-190,110],[-145,125],[-100,148],[-50,183],[0,219],[45,243],[85,246],[122,230],[156,210],[184,185],[202,178],[219,202],[231,230],[241,229],[251,200],[262,180]],hf=hk.map(([x,y])=>[x,y+17*S(150,185,x)*(1-S(210,234,x))]);
  const H=(x,k=hk)=>[-12,-6,0,6,12].reduce((q,d)=>q+kl(x+d,k),0)/5, sole=x=>lerp(50,74,S(-200,246,x)), B=x=>sole(x)-12, bend=(x,y)=>y+20*clamp((-x-100)/146)**2;
  const E=.72,op=x=>S(104,136,x);
  const xs=[];for(let i=0;i<=72;i++)xs.push(-243.5*Math.cos(Math.PI*i/72));
  const pt=(x,s,sg)=>{ // s 0..1 parede externa, 1..2 topo/interior
    const w=Math.max(.5,W(x)-5),base=B(x),h=H(x,sg<0?hf:hk)-base,o=op(x),f=(s<=1?s*.66:.66+(s-1)*.34)*Math.PI/2;let z=w*Math.cos(f)**E,y=h*Math.sin(f)**E;
    const wr=w*.76;let z2,y2;if(s<=1){z2=w+(wr-w)*s**1.4+6*Math.min(1,w/40)*Math.sin(Math.PI*s);y2=h*s;}else{const q=s-1;z2=q<.4?wr-20*(q/.4):(wr-20)*(1-(q-.4)/.6);y2=q<.4?h+8*Math.sin(Math.PI*Math.min(1,q/.34)*.9):h+2.5-(h-30)*(1-(1-clamp((q-.4)/.35))**2);}
    if(z2<0)z2=0;return [z+(z2-z)*o,base+y+(y2-y)*o];};
  const paint=canvasTex(1536,960,(c,w,h)=>{const k=w/512,X=x=>(x+256)*k,Y=y=>h-y*k;
    const rnd=(p,col)=>{const n=p.length;c.beginPath();const m=[(p[0][0]+p[n-1][0])/2,(p[0][1]+p[n-1][1])/2];c.moveTo(X(m[0]),Y(m[1]));for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];c.arcTo(X(a[0]),Y(a[1]),X((a[0]+b[0])/2),Y((a[1]+b[1])/2),(a[2]??8)*k);}c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='rgba(120,40,10,.4)';c.lineWidth=1.3*k;c.stroke();};
    const crv=(p,f)=>{c.beginPath();c.moveTo(X(p[0][0]),Y(p[0][1]));for(const q of p.slice(1))q.length===6?c.bezierCurveTo(X(q[0]),Y(q[1]),X(q[2]),Y(q[3]),X(q[4]),Y(q[5])):c.lineTo(X(q[0]),Y(q[1]));if(f){c.closePath();c.fillStyle=f;c.fill();}c.strokeStyle='rgba(120,40,10,.4)';c.lineWidth=1.3*k;c.stroke();};
    const WU='#EFECE6';c.fillStyle=OR;c.fillRect(0,0,w,h);
    // gáspea branca: contorno em S, com a ponta descendo até a sola
    crv([[-262,112],[-215,116,-165,108,-130,95],[-106,85,-80,63,-60,64],[-53,67,-70,96,-78,122],[-84,142,-84,170,-96,196],[-110,240],[-262,240]],WU);
    rnd([[5,150,8],[92,186,7],[163,112,8],[139,72,5],[133,40,3],[38,40,3],[40,70,6]],WU);
    // gola cinza e aplique branco do calcanhar
    crv([[140,262],[156,216,176,186,198,170],[212,160,232,162,262,170],[262,300]],'#62656A');
    crv([[205,166],[222,160,246,160,262,168],[262,142],[246,140,226,142,208,152]],WU);
    const st=p=>{c.beginPath();c.moveTo(X(p[0][0]),Y(p[0][1]));for(const q of p.slice(1))c.bezierCurveTo(X(q[0]),Y(q[1]),X(q[2]),Y(q[3]),X(q[4]),Y(q[5]));c.setLineDash([2.6*k,2*k]);c.lineWidth=.9*k;c.strokeStyle='rgba(255,205,170,.6)';c.stroke();c.setLineDash([]);};
    st([[-55,62],[-45,80,-60,106,-70,128],[-76,146,-76,172,-87,196]]);st([[-262,106],[-215,110,-165,102,-132,89],[-110,79,-94,66,-74,60]]);
    st([[124,236],[146,204,166,182,186,164],[196,154,202,148,208,136]]);st([[-46,146],[0,178,50,206,108,212]]);
    c.fillStyle='rgba(70,60,55,.35)';for(let i=0;i<4;i++)for(let j=0;j<5;j++){c.beginPath();c.arc(X(-176+j*15+i*5),Y(122+j*6+i*8),1.4*k,0,7);c.fill();}
  });
  const uv=p=>[(p[0]+256)/512,p[3]/320],side=(sg,a,b,m,x0,x1)=>{const R=xs.filter(x=>x>=x0&&x<=x1).map(x=>{const r=[];for(let i=0;i<=11;i++){const [z,y]=pt(x,a+(b-a)*i/11,sg);r.push([x,bend(x,y),sg*z,y]);}return r;});
    const q=loft(R.map(r=>r.map(p=>p.slice(0,3))),{closed:false}),u=q.attributes.uv;let k=0;for(const r of R)for(const p of r){const [a,b]=uv(p);u.setXY(k++,a,b);}add(g,q,m);};
  const D={side:THREE.DoubleSide},up=pbr('#fff',{map:paint,roughness:.55,...D,bumpMap:grain(),bumpScale:.35}),li=pbr('#62656A',{roughness:.95,...D}),dk=pbr('#2C2E31',{roughness:1,...D});
  const cut=xs.find(x=>x>112);for(const s of [-1,1]){side(s,0,1,up,-250,250);side(s,1,2,up,-250,cut);side(s,1,1.34,li,cut,250);side(s,1.34,2,dk,cut,250);}
  // solado: mais fino na frente, lateral levemente côncava
  const foot=(f,o,c=0)=>{const n=40,r=[],P=(a,sg)=>{const x=-sg*246*Math.cos(a),q=Math.min(1,Math.sin(a)*2.5),X=x-sg*o*Math.cos(a);return [X,bend(x,typeof f==='number'?f:f(x)),sg*(W(x)+o*q)];};for(let i=0;i<n;i++)r.push(P(i/n*Math.PI,1));for(let i=0;i<n;i++)r.push(P(i/n*Math.PI,-1));return r;};
  const at=q=>x=>13+(sole(x)-13)*q;
  add(g,loft([foot(0,-4),foot(3,3),foot(11,5.5),foot(14,4)]),pbr(OR2,{roughness:.6}));
  add(g,loft([foot(13.5,3),foot(at(.06),6),foot(at(.4),5),foot(at(.75),5),foot(at(.93),4),foot(at(1),0),foot(at(1),-8)]),pbr('#F1EEE8',{roughness:.5}));
  add(g,loft([foot(at(.8),4.6),foot(at(.83),5.4),foot(at(.86),4.4)],{caps:false}),pbr('#D8D2C8'));
  // língua acolchoada baixa, arredondada
  const hq=x=>{const t=clamp((x-44)/122);return Math.sin(Math.PI*clamp(t**.82*.96+.02));},ht=x=>lerp(224,188,clamp((x-44)/122)**2)+54*hq(x)**.9,hz=x=>(40+4*clamp((x-44)/122))*(.35+.65*hq(x)**.4);
  add(g,loft(arc(24,t=>{const x=44+122*t,top=ht(x),bot=lerp(190,150,t),w=hz(x);return arc(23,k=>k).map(k=>{const a=k*23/24*Math.PI*2,c=Math.cos(a),n=Math.sin(a);return [x,(top+bot)/2+(top-bot)/2*Math.sign(n)*Math.abs(n)**.7,w*Math.sign(c)*Math.abs(c)**.7];});})),pbr(OR,{roughness:.6}));
  const sy=(x,z)=>{const w=W(x)-5,q=clamp(Math.abs(z)/w,0,.995),b=B(x);let y=b+(H(x)-b)*(1-q**(2/E))**(E/2);const u=Math.abs(z)/hz(x);if(x>44&&u<1){const t=clamp((x-44)/122),bo=lerp(190,150,t),c=u**(1/.7);y=Math.max(y,Math.min(y+9,(ht(x)+bo)/2+(ht(x)-bo)/2*(1-c*c)**.35));}return bend(x,y);};
  const lw=pbr('#F6F4F0',{roughness:.75}),gap=pbr('#7A2C0C',{roughness:.9});
  const lace=(x,dx,zz,w,h,up,m)=>{const p=[];for(let j=0;j<=14;j++){const u=j/14*2-1,X=x+(u-1)/2*dx,z=u*zz;p.push(V(X,sy(X,z)+up,z));}add(g,sweep3(p,w,h),m);};
  for(let i=0;i<8;i++){const x=-48+i*20;lace(x,50,56-i*.8,7.4,3.6,2.6,lw);if(i<7)lace(x+8,46,40,3,1.4,.8,gap);}
  for(const o of [...g.children])o.position.x-=22;const q=new THREE.Group(),b=new THREE.Group();b.add(...g.children);b.rotation.set(0,-.36,.015);q.add(b);return done(q,480,137);}
// fita chata seguindo pontos 3D livres (cadarço)
function sweep3(p,w,h){return loft(p.map((q,i)=>{const t=p[Math.min(p.length-1,i+1)].clone().sub(p[Math.max(0,i-1)]).normalize(),b=V(1,0,0).addScaledVector(t,-t.x).normalize(),n=t.clone().cross(b);return arc(7,k=>k).map(k=>{const a=k*7/8*Math.PI*2;return q.clone().addScaledVector(b,w*Math.cos(a)).addScaledVector(n,h*Math.sin(a)).toArray();});}));}

export function lipstick(){const g=new THREE.Group(),or=pbr('#D44709',{roughness:.2,envMapIntensity:1.5});
  const oct=(w,c)=>{const a=w/2,b=a-c;return [[a,-b],[a,b],[b,a],[-b,a],[-a,b],[-a,-b],[-b,-a],[b,-a]];};
  const prism=(w,h,c,m,x,y,ry=0)=>{const e=3,q=loft([[0,e],[e,0],[h-e,0],[h,e]].map(([yy,i])=>oct(w-2*i,c).map(([a,b])=>[a,yy,b])));const o=add(g,q.toNonIndexed(),m,x,y,0,0,ry);o.geometry.computeVertexNormals();return o;};
  prism(124,214,17,or,0,0); prism(112,8,14,pbr(OR2),0,212);
  const go=gold();add(g,new THREE.CylinderGeometry(47,47,104,40),go,0,268);add(g,new THREE.TorusGeometry(47,3,8,40),go,0,222,0,Math.PI/2);add(g,new THREE.TorusGeometry(46,2.6,8,40),go,0,319,0,Math.PI/2);
  add(g,new THREE.CylinderGeometry(42,42,2,40),pbr('#7A4B17',{metalness:.8}),0,321);
  // bala chanfrada
  const R=38,rings=[],N=40;for(const y of [318,345,372])rings.push(arc(N-1,k=>{const a=k*(N-1)/N*2*Math.PI;return [R*Math.cos(a),y,R*Math.sin(a)];}));
  for(let i=0;i<=22;i++){const q=1-i/22;rings.push(arc(N-1,k=>{const a=k*(N-1)/N*2*Math.PI,x=R*q*Math.cos(a),z=R*q*Math.sin(a),o=372+92*Math.sqrt(Math.max(0,1-q**2.3)),p=428-x*1.15-z*.42;const d=o-p;return [x,d>0?p-Math.max(0,3-d)*.3:o-Math.max(0,3+d)*.3,z];}));}
  add(g,loft(rings,{caps:false}),pbr('#C41E10',{roughness:.3,envMapIntensity:1.2}));
  prism(128,150,17,or,168,0,.12); // tampa
  add(g,box(106,3,106,1.4),pbr('#C63C0E'),168,150.4,0,0,.12);
  return done(g);}

export function perfume(){const g=new THREE.Group();
  const lg=(c,x0,y0,x1,y1,st)=>{const a=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,k])=>a.addColorStop(o,k));return a;};
  const liq=canvasTex(768,768,(c,w,h)=>{const R=(f,x=0,y=0,W=w,H=h)=>{c.fillStyle=f;c.fillRect(x*w,y*h,W===w?w:W*w,H===h?h:H*h);};
    R(lg(c,0,0,0,h,[[0,'#BC4C04'],[.1,'#C95C08'],[.6,'#D26A0A'],[1,'#BA5004']]));
    R(lg(c,0,0,w,0,[[0,'rgba(240,120,50,.9)'],[.025,'rgba(255,170,110,.8)'],[.045,'rgba(150,44,2,.75)'],[.075,'rgba(196,72,6,.6)'],[.1,'rgba(255,176,84,.55)'],[.125,'rgba(230,120,20,.1)'],[.5,'rgba(240,140,20,.2)'],[.86,'rgba(220,110,14,0)'],[.885,'rgba(150,44,2,.7)'],[.92,'rgba(214,80,8,.75)'],[.95,'rgba(255,170,100,.65)'],[.975,'rgba(190,60,4,.8)'],[1,'rgba(236,120,50,.9)']]));
    R(lg(c,0,0,0,h,[[0,'rgba(255,180,120,.55)'],[.035,'rgba(236,120,50,.7)'],[.05,'rgba(140,40,2,.7)'],[.075,'rgba(170,56,4,0)'],[.92,'rgba(160,50,2,0)'],[1,'rgba(150,44,2,.75)']]));});
  add(g,box(284,290,108,18,4),mat('#fff',{map:liq,roughness:.16,emissive:'#fff',emissiveMap:liq,emissiveIntensity:.08,envMapIntensity:.5}),0,188,0);
  add(g,box(298,336,122,22,5),glass('#FFE2C4',.04,.42),0,168,0).renderOrder=2;
  add(g,box(276,26,104,10,3),glass('#FFF4E6',.16,.5),0,22,0).renderOrder=1;
  const go=gold();add(g,new THREE.CylinderGeometry(41,43,26,40),go,0,344);for(const y of [336,355])add(g,new THREE.TorusGeometry(42,3,8,40),go,0,y,0,Math.PI/2);
  add(g,new THREE.CylinderGeometry(33,33,68,36),mat('#F7BE74',{map:goldTex(),metalness:.35,roughness:.16}),0,392);
  // tampa: bloco de vidro com reflexos verticais suaves
  const ref=canvasTex(512,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle=lg(c,0,0,w,0,[[0,'rgba(150,112,72,.75)'],[.035,'rgba(190,150,106,.65)'],[.08,'rgba(255,255,255,.85)'],[.13,'rgba(198,160,116,.4)'],[.18,'rgba(255,255,255,.55)'],[.27,'rgba(255,255,255,.1)'],[.34,'rgba(214,172,120,.35)'],[.42,'rgba(255,255,255,.12)'],[.62,'rgba(255,255,255,.12)'],[.7,'rgba(255,255,255,.6)'],[.78,'rgba(205,170,128,.25)'],[.86,'rgba(255,255,255,.85)'],[.9,'rgba(138,96,56,.75)'],[.95,'rgba(255,255,255,.8)'],[1,'rgba(150,112,72,.8)']]);c.fillRect(0,0,w,h);
    c.fillStyle=lg(c,0,0,0,h,[[0,'rgba(255,255,255,.9)'],[.1,'rgba(255,255,255,.35)'],[.2,'rgba(255,255,255,0)'],[.8,'rgba(190,150,105,0)'],[.93,'rgba(160,116,72,.6)'],[1,'rgba(196,156,112,.8)']]);c.fillRect(0,0,w,h);});
  const cg=box(166,84,104,17,4);add(g,cg,mat('#fff',{map:ref,transparent:true,opacity:.6,depthWrite:false,side:THREE.BackSide,roughness:.1}),0,398).renderOrder=2;
  add(g,cg,mat('#fff',{map:ref,transparent:true,opacity:.72,depthWrite:false,roughness:.05,envMapIntensity:1.2}),0,398).renderOrder=4;
  return done(g,488);}

export function handbag(){const g=new THREE.Group(),le={roughness:.5,bumpMap:grain(),bumpScale:.45},or=pbr(OR,le),pi=pbr('#A83210',{roughness:.5}),go=goldP();
  const Y0=0,Y1=290,rc=y=>y<30?26*(1-Math.sqrt(1-((30-y)/30)**2)):0,hw=y=>226-36*(y/Y1)**1.15-rc(y),hd=y=>78-40*(Math.max(0,y)/Y1)**1.25-(y<16?(16-y)*.5:0);
  const tex=canvasTex(1024,700,(c,w,h)=>{c.fillStyle=OR;c.fillRect(0,0,w,h);let a=c.createLinearGradient(0,0,0,h);a.addColorStop(0,'rgba(150,30,0,.2)');a.addColorStop(.5,'rgba(255,150,80,.1)');a.addColorStop(1,'rgba(150,30,0,.25)');c.fillStyle=a;c.fillRect(0,0,w,h);
    });
  const om=pbr('#fff',{...le,map:tex});
  const bul=(a,t)=>11*(1-a*a)*Math.sin(Math.PI*clamp(t))**.8*S(232,130,t*Y1);
  const panel=s=>{const R=arc(20,t=>{const y=Y0+(Y1-Y0)*t**1.25,w=hw(y),d=hd(y),L=[];for(let i=0;i<=12;i++){const a=i/6-1;L.push([a*w,y,s*(d+7+bul(a,y/Y1)-(Math.abs(a)>.99?5:0))]);}for(let i=12;i>=0;i--)L.push([(i/6-1)*w,y,s*(d-6)]);return L;});add(g,loft(R,{uv:p=>[(p[0]+226)/452,p[1]/Y1]}),om);};
  panel(1);panel(-1);
  add(g,loft(arc(14,t=>{const y=6+(Y1-2)*t;return rr(2*hw(y)-14,2*hd(y)*(y>262?Math.sqrt(1-((y-262)/34)**2)+.02:1),Math.min(6,hd(y)*.15)).map(([a,b])=>[a,y,b]);})),pbr('#E9E3DA',{roughness:.7})); // fole claro
  for(const s of [-1,1])for(const f of [-1,1])add(g,tube(arc(16,t=>{const y=1+(Y1-8)*t**1.4;return V(s*(hw(y)-1),y,f*(hd(y)+2));}),4.2,24,8),pi);
  add(g,box(384,8,140,4),pi,0,2,0);
  // aba: folha dobrada sobre o topo
  const pp=[];for(const y of [236,256,272])pp.push(V(0,y,-hd(y)-13));for(let i=0;i<=16;i++){const a=Math.PI*(1-i/16);pp.push(V(0,272+36*Math.sin(a)**.8,(hd(272)+13)*Math.cos(a)));}for(let y=258;y>=84;y-=12)pp.push(V(0,y,hd(y)+13+(272-y>40?Math.min(1,(232-y)/90):0)*9));
  const cl=[0];pp.forEach((p,i)=>{if(i)cl.push(cl[i-1]+p.distanceTo(pp[i-1]));});const path=q=>{let i=1;while(i<pp.length-1&&cl[i]<q)i++;return pp[i-1].clone().lerp(pp[i],(q-cl[i-1])/(cl[i]-cl[i-1]));};
  const LM=cl[cl.length-1]-26,Lf=u=>LM-10*u*u-118*(1-Math.sqrt(Math.max(0,1-Math.abs(u)**3.4))),fw=y=>hw(y)+5;
  const sheet=o=>arc(38,v=>arc(36,k=>{const u=Math.sin((k-.5)*Math.PI),q=Lf(u)*v,p=path(q),p2=path(q+2),n=V(1,0,0).cross(p2.clone().sub(p)).normalize().multiplyScalar(-o);p.x=u*fw(Math.min(p.y,Y1));return p.add(n).toArray();}));
  const ft=canvasTex(1024,1024,(c,w,h)=>{c.fillStyle='#DD510D';c.fillRect(0,0,w,h);const a=c.createLinearGradient(0,0,0,h);a.addColorStop(0,'rgba(150,40,0,.1)');a.addColorStop(.45,'rgba(255,160,90,.16)');a.addColorStop(1,'rgba(140,34,0,.16)');c.fillStyle=a;c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,205,165,.45)';c.lineWidth=2.4;c.setLineDash([9,7]);c.strokeRect(22,-20,w-44,h-4);});
  const sm=pbr('#fff',{...le,map:ft,side:THREE.DoubleSide}),fl=sheet(0);const flipY=(p,a,b)=>[a,1-b];
  add(g,loft(fl,{closed:false,uv:flipY}),sm);add(g,loft(sheet(-6),{closed:false}),pbr('#B8380F',{side:THREE.DoubleSide}));
  const rim=[...fl.map(r=>r[0]),...fl[fl.length-1].slice(1,-1),...fl.map(r=>r[r.length-1]).reverse()].map(p=>V(...p));add(g,tube(rim,3.6,150,7),pi);
  // fecho
  const cz=hd(122)+31;add(g,box(50,82,12,6),go,0,122,cz,-.13);add(g,box(34,62,5,3),goldP('#F6DA9C'),0,122,cz+7,-.13);
  // alça e argolas
  add(g,sweep(arc(36,t=>{const a=Math.PI*(1-t);return V(108*Math.cos(a),322+118*Math.sin(a)**.85,0);}),t=>rr(17,24,8),V(0,0,1)),or);
  add(g,sweep(arc(36,t=>{const a=Math.PI*(1-t);return V(118*Math.cos(a),322+128*Math.sin(a)**.85,0);}),t=>rr(3,4,1.4,2),V(0,0,1)),pi);
  for(const s of [-1,1]){add(g,new THREE.TorusGeometry(15,4,8,24),go,s*108,320,0);add(g,box(34,12,40,4),go,s*108,311,0);}
  return done(g);}

export function watch(){const g=new THREE.Group(),al=metal('#D5D7D8'),st=pbr(OR,{roughness:.52});
  // pulseira: laço completo no plano yz
  const X=V(1,0,0),pts=arc(63,k=>k).map(k=>{const a=k*63/64*Math.PI*2,c=Math.cos(a),s=Math.sin(a);return V(0,178*Math.sign(s)*Math.abs(s)**.86,-118+132*Math.sign(c)*Math.abs(c)**.8);});
  const front=t=>{const a=Math.min(t,1-t);return a;}; 
  add(g,sweep(pts,t=>rr(17,96+44*S(.27,.12,front(t))-0,7).map(([a,b])=>[a,b]),X,{loop:true}),st);
  // passador e segunda camada
  const at=(k)=>{const a=k*Math.PI*2,c=Math.cos(a),s=Math.sin(a);return V(0,178*Math.sign(s)*Math.abs(s)**.86,-118+132*Math.sign(c)*Math.abs(c)**.8);};
  add(g,sweep(arc(16,t=>at(.6+.2*t)),t=>rr(27,88,6),X),pbr('#D54A0A',{roughness:.5}));
  add(g,sweep(arc(4,t=>at(.785+.045*t)),t=>rr(36,106,7),X),pbr(OR2,{roughness:.5}));
  const hole=pbr('#8E2A08',{roughness:.9});for(let i=0;i<9;i++){const k=i<5?.3+i*.034:.62+(i-5)*.034,p=at(k),t=at(k+.004).sub(at(k-.004)).normalize(),n=V(1,0,0).cross(t);for(const o of [-1,1]){const m=add(g,new THREE.CylinderGeometry(8,8,1.6,14),hole);const d=i<5?8.6:13.8;m.position.copy(p).addScaledVector(n,o*d);m.quaternion.setFromUnitVectors(V(0,1,0),n);m.scale.set(1.35,1,.8);}}
  // caixa
  const sq=(w,h,r,z)=>rr(w,h,r,8).map(([a,b])=>[a,b,z]);
  add(g,loft([sq(168,208,46,-12),sq(188,228,54,-6),sq(196,236,58,6),sq(196,236,58,20),sq(190,230,55,28),sq(180,220,50,31)]),al,0,0,8);
  const sc=canvasTex(512,640,(c,w,h)=>{c.fillStyle='#0E1012';c.fillRect(0,0,w,h);const a=c.createLinearGradient(0,0,w,h);a.addColorStop(0,'rgba(120,130,135,.5)');a.addColorStop(.42,'rgba(70,78,82,.28)');a.addColorStop(.43,'rgba(30,34,36,.1)');a.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=a;c.fillRect(0,0,w,h);});
  add(g,loft([sq(180,220,51,30),sq(177,217,50,36),sq(170,210,47,40),sq(158,198,41,42)],{uv:p=>[p[0]/180+.5,p[1]/220+.5]}),mat('#fff',{map:sc,roughness:.07,envMapIntensity:.9}),0,0,8);
  const cr=add(g,new THREE.CylinderGeometry(19,19,13,28),al,103,42,20,0,0,Math.PI/2);add(g,new THREE.CylinderGeometry(12,12,2,24),pbr(OR),110,42,20,0,0,Math.PI/2);
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2;add(g,box(10,2,2,.6,1),metal('#8B8F92'),103,42+19*Math.cos(a),20+19*Math.sin(a),-a);}
  add(g,box(7,56,14,3),al,98,-36,20);
  for(const s of [-1,1])add(g,sweep([V(0,s*104,10),V(0,s*122,2),V(0,s*142,-14)],t=>rr(20,150-14*t,8),X),st);
  return done(g);}

export function lamp(){const g=new THREE.Group(),or=pbr(OR,{roughness:.36,envMapIntensity:1.1}),gr=metal('#6E7276'),dk=pbr('#5A2410');
  const lat=(p,m,o)=>{const q=new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(a[0],a[1])),48);const e=add(g,q,m);if(o)o.add(e);return e;};
  lat([[0,0],[96,0],[104,4],[106,12],[106,24],[101,31],[92,34],[0,35]],or);
  add(g,new THREE.CylinderGeometry(14,14,5,24),dk,-34,36,34);add(g,new THREE.CylinderGeometry(10,10,5,24),pbr('#2B2B2D'),-34,38,34);
  const A=V(48,44,0),B=V(118,238,0),C=V(38,392,0);
  const rod=(a,b,r,z)=>{const d=b.clone().sub(a),o=add(g,new THREE.CylinderGeometry(r,r,d.length(),14),gr);o.position.copy(a).add(b).multiplyScalar(.5);o.position.z=z;o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());};
  rod(A,B,6,0);rod(B,C,6,0);rod(A.clone().add(V(15,4,0)),B.clone().add(V(15,-6,0)),2.6,0);
  const jt=(p,r,l)=>{add(g,new THREE.CylinderGeometry(r,r,l,28),or,p.x,p.y,p.z,Math.PI/2);add(g,new THREE.CylinderGeometry(r*.45,r*.45,l+7,18),gr,p.x,p.y,p.z,Math.PI/2);};
  add(g,new THREE.CylinderGeometry(17,21,24,24),or,48,42);jt(V(52,58,0),16,34);jt(B,20,36);jt(C,15,34);
  // cúpula com interior aceso
  const h=new THREE.Group();h.position.set(-28,352,0);h.rotation.set(-.42,0,-.5);g.add(h);const pr=[],pi=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI/2;pr.push([112*Math.sin(a),88*Math.cos(a)-26]);pi.push([106*Math.sin(a),82*Math.cos(a)-26]);}
  pr.push([112,-34],[107,-35]);lat(pr.reverse(),or,h);
  const gl=canvasTex(8,256,(c,w,hh)=>{const a=c.createLinearGradient(0,0,0,hh);a.addColorStop(0,'#FFFDEB');a.addColorStop(.5,'#FFF6D2');a.addColorStop(1,'#F6E3AE');c.fillStyle=a;c.fillRect(0,0,w,hh);});
  const inn=lat(pi,new THREE.MeshBasicMaterial({map:gl,side:THREE.DoubleSide}),h);inn.position.y=-7;
  add(h,new THREE.SphereGeometry(33,20,14),new THREE.MeshBasicMaterial({color:'#FFFFF6'}),0,-2,0);
  add(h,new THREE.CylinderGeometry(23,28,34,28),or,0,72,0);add(h,new THREE.CylinderGeometry(17,23,8,28),pbr(OR2),0,92,0);
  return done(g);}

export function plant(){const g=new THREE.Group(),r=rng(11);
  const lat=(p,m)=>add(g,new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(a[0],a[1])),44),m);
  lat([[0,0],[62,0],[78,8],[92,24],[103,46]],pbr(OR,{roughness:.42}));
  lat([[103,46],[113,76],[118,112],[118,146],[114,150],[108,148],[106,132]],pbr('#FBFAF7',{roughness:.38}));
  lat([[107,132],[60,138],[0,140]],pbr('#4A3527',{roughness:1}));
  const tx=canvasTex(128,512,(c,w,h)=>{const a=c.createLinearGradient(0,0,w,0);a.addColorStop(0,'#2C7A2B');a.addColorStop(.3,'#4FA03A');a.addColorStop(.47,'#8CC75A');a.addColorStop(.5,'#D6EBA6');a.addColorStop(.53,'#7DBB4E');a.addColorStop(.75,'#3F9434');a.addColorStop(1,'#246B28');c.fillStyle=a;c.fillRect(0,0,w,h);
    c.strokeStyle='rgba(200,232,150,.38)';c.lineWidth=2;for(let y=-60;y<h+60;y+=17){c.beginPath();c.moveTo(0,y-46);c.quadraticCurveTo(w*.3,y-12,w/2,y);c.quadraticCurveTo(w*.7,y-12,w,y-46);c.stroke();}
    const b=c.createLinearGradient(0,0,0,h);b.addColorStop(0,'rgba(190,230,110,.3)');b.addColorStop(.6,'rgba(0,0,0,0)');b.addColorStop(1,'rgba(8,50,16,.6)');c.fillStyle=b;c.fillRect(0,0,w,h);});
  const ms=['#FFFFFF','#DDEFD0','#C6DDB8'].map(c=>pbr(c,{map:tx,roughness:.36,side:THREE.DoubleSide,envMapIntensity:1.1}));
  const leaf=(az,el,L,W,droop,m,tw)=>{const p=V(0,0,0),R=[],n=14;let a=el;for(let i=0;i<=n;i++){const t=i/n,w=W*Math.sin(Math.PI*Math.min(1,.05+.95*t**.8))**.85*(1-.25*t)+(t<.2?3:0)*(1-t),nx=-Math.sin(a),ny=Math.cos(a);
      R.push(arc(6,k=>k).map(k=>{const u=k*2-1,f=Math.abs(u)*w*.32+Math.sin(t*9+u*2)*1.6*Math.abs(u);const s=u*w*Math.cos(tw*t),v=u*w*Math.sin(tw*t);return [p.x+nx*(f+v),p.y+ny*(f+v),s];}));
      a=el-droop*t**1.4;p.x+=Math.cos(a)*L/n;p.y+=Math.sin(a)*L/n;}
    const o=add(g,loft(R,{closed:false}),m,Math.cos(az)*22,136,Math.sin(az)*22,0,-az);return o;};
  for(let k=0;k<3;k++){const n=[9,7,5][k];for(let i=0;i<n;i++)leaf((i+r()*.5+k*.37)/n*Math.PI*2,[.62,1.02,1.36][k]+r()*.14,[215,232,238][k]*(.9+r()*.2),[42,46,38][k]*(.9+r()*.2),[1.25,1.05,.5][k]+r()*.25,ms[(i+k)%3],(r()-.5)*.9);}
  return done(g);}

export const ALL={headphones,sneaker,lipstick,perfume,handbag,watch,lamp,plant};
export function demo(root,lt){ if(!root._d){const s3=stage3d(root,{ortho:true}),it=Object.entries(ALL).map(([k,f],i)=>{const h=new THREE.Group();h.add(f());h.scale.setScalar(.88);h.position.set(i%2?265:-265,715-(i>>1)*475,0);s3.scene.add(h);let n=0;h.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});if(n>25000)throw new Error(k+' '+n);return[h,POSE[k]];});root._d={s3,it};}
  const z=lt>=3.09?Math.round(lt*10-31):-1; // lt 3.1, 3.2 ... 3.8: close de cada produto
  root._d.it.forEach(([h,p],i)=>{h.visible=z<0||i===z;h.position.set(z>=0?0:i%2?265:-265,z>=0?0:715-(i>>1)*475,0);h.scale.setScalar(z>=0?2:.88);h.rotation.set(p[0],p[1]+(z<0?lt*1.1:0),p[2]);}); root._d.s3.draw(); }
