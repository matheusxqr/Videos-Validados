import * as THREE from 'three'; import {RoomEnvironment} from './RoomEnvironment.js'; export {THREE}; export {RoundedBoxGeometry} from './RoundedBoxGeometry.js';
// ambiente pré-calculado (lib/env.bin = PMREM do RoomEnvironment, 768x1024 RGBA16F): economiza ~5 s por página
const envBin=await fetch('lib/env.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
let R=null,env=null; const PV=Math.min(1,+(new URLSearchParams(location.search).get('pv')||1)); // PV<1 só na prévia: 3D em resolução menor
function renderer(){ if(!R){ R=new THREE.WebGLRenderer({antialias:PV>.9,alpha:true,preserveDrawingBuffer:true}); R.setPixelRatio(1); R.shadowMap.enabled=true; R.shadowMap.type=PV>.9?THREE.PCFSoftShadowMap:THREE.PCFShadowMap; R.toneMapping=THREE.NoToneMapping; if(envBin&&envBin.byteLength===768*1024*8){ env=new THREE.DataTexture(new Uint16Array(envBin),768,1024,THREE.RGBAFormat,THREE.HalfFloatType,THREE.CubeUVReflectionMapping,THREE.ClampToEdgeWrapping,THREE.ClampToEdgeWrapping,THREE.LinearFilter,THREE.LinearFilter); env.generateMipmaps=false; env.needsUpdate=true; }
  else { const p=new THREE.PMREMGenerator(R); env=p.fromScene(new RoomEnvironment(),.04).texture; } } return R; }
// Palco 3D com canvas 2D próprio (um único contexto WebGL compartilhado). Unidade: com ortho, 1 unidade = 1px do palco, origem no centro, y pra cima.
// const s3=stage3d(el,{w,h,left,top,ortho:true}); s3.scene.add(obj); s3.draw() no render.
export function stage3d(parent,{w=1080,h=1920,left=0,top=0,ortho=false,fov=30,dist=null,envI=.55,sun=[-300,700,600],sunI=2.2,amb=.9,shadow=true,res=1}={}){
  res*=PV; const r=renderer(), cv=document.createElement('canvas'); cv.width=Math.round(w*res); cv.height=Math.round(h*res); Object.assign(cv.style,{position:'absolute',left:left+'px',top:top+'px',width:w+'px',height:h+'px'}); parent.append(cv);
  const scene=new THREE.Scene(); scene.environment=env; scene.environmentIntensity=envI;
  const D=dist??(h/2)/Math.tan(fov*Math.PI/360); // perspectiva: no plano z=0, 1 unidade = 1px também
  const camera=ortho?new THREE.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,8000):new THREE.PerspectiveCamera(fov,w/h,D*.05,D*4); camera.position.z=ortho?3000:D;
  scene.add(new THREE.AmbientLight(0xffffff,amb)); const L=new THREE.DirectionalLight(0xffffff,sunI); L.position.set(...sun); L.castShadow=shadow; L.shadow.mapSize.set(PV<.9?768:2048,PV<.9?768:2048); Object.assign(L.shadow.camera,{left:-1000,right:1000,top:1200,bottom:-1200,near:.1,far:5000}); L.shadow.radius=6; L.shadow.bias=-.0006; scene.add(L,L.target);
  const ctx=cv.getContext('2d');
  return {scene,camera,canvas:cv,light:L,draw(){ r.setSize(w*res,h*res,false); r.setClearColor(0,0); r.render(scene,camera); ctx.clearRect(0,0,cv.width,cv.height); ctx.drawImage(r.domElement,0,0); }}; }
export const mat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.45,metalness:0,...o});
export const castAll=g=>{ g.traverse(o=>{ if(o.isMesh){o.castShadow=true;o.receiveShadow=true;} }); return g; };
export function canvasTex(w,h,fn){ const c=document.createElement('canvas'); c.width=w;c.height=h; fn(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
// Miniatura estática de um objeto 3D -> <canvas>. still(headphones(),{size:300,rx:.2,ry:-.5,fit:500})
export function still(group,{size=300,rx=.15,ry=-.45,rz=0,fit=560,shadow=false}={}){ const h=document.createElement('div'); const s=stage3d(h,{w:fit,h:fit,ortho:true,shadow,res:size/fit*1.5}); const g=new THREE.Group(); g.add(group); g.rotation.set(rx,ry,rz); s.scene.add(g); s.draw(); const c=s.canvas; c.remove(); Object.assign(c.style,{position:'static',width:size+'px',height:size+'px'}); return c; }
