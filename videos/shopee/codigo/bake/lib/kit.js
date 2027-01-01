// Kit comum. TUDO é função pura do tempo: nada de Math.random, Date, CSS animation/transition, setTimeout.
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,p)=>a+(b-a)*p;
export const ease={lin:x=>x,outCubic:x=>1-(1-x)**3,outQuart:x=>1-(1-x)**4,outExpo:x=>x>=1?1:1-2**(-10*x),inCubic:x=>x**3,inQuart:x=>x**4,
 inOutCubic:x=>x<.5?4*x**3:1-(-2*x+2)**3/2,inOutQuart:x=>x<.5?8*x**4:1-(-2*x+2)**4/2,
 outBack:(x,s=1.70158)=>1+(s+1)*(x-1)**3+s*(x-1)**2,inBack:(x,s=1.70158)=>(s+1)*x**3-s*x*x,
 spring:(x,b=6,w=11)=>x<=0?0:1-Math.exp(-b*x)*Math.cos(w*x)}; // spring: x em segundos
// tween(t, inicio, duração, de, para, easing) -> valor já limitado nas pontas
export const tw=(t,t0,d,a=0,b=1,e=ease.outCubic)=>lerp(a,b,e(clamp((t-t0)/d)));
// keys(t,[[tempo,valor,easingAtéAqui],...]) interpola números ou arrays
export function keys(t,k){ if(t<=k[0][0])return k[0][1]; for(let i=1;i<k.length;i++){ if(t<k[i][0]){ const p=(k[i][2]||ease.inOutCubic)(clamp((t-k[i-1][0])/(k[i][0]-k[i-1][0]))),a=k[i-1][1],b=k[i][1]; return Array.isArray(a)?a.map((v,j)=>lerp(v,b[j],p)):lerp(a,b,p);} } return k[k.length-1][1]; }
export const rng=(seed=1)=>()=>{ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; };
export function css(el,o){ for(const k in o){ if(k.startsWith('--')) el.style.setProperty(k,o[k]); else el.style[k]=typeof o[k]==='number'&&!/opacity|zIndex|fontWeight|lineHeight|flex|scale/i.test(k)?o[k]+'px':o[k]; } return el; }
export function el(parent,tag='div',style={},html=''){ const e=/^(svg|path|g|circle|ellipse|rect|line|polyline|polygon|defs|linearGradient|radialGradient|stop|clipPath|mask|text|use|filter)$/.test(tag)?document.createElementNS('http://www.w3.org/2000/svg',tag):document.createElement(tag); if(html)e.innerHTML=html; css(e,style); parent.append(e); return e; }
export const attr=(e,o)=>{ for(const k in o)e.setAttribute(k,o[k]); return e; };
export const xf=(e,{x=0,y=0,s=1,sx,sy,r=0,o=1,b=0,z=''}={})=>{ e.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${sx??s},${sy??s}) ${z}`; e.style.opacity=o; e.style.filter=b>.05?`blur(${b}px)`:'none'; };
// Texto cinético por letra. style precisa de left/top/fontSize etc. center:true centraliza em left.
// const k=ktext(el,'O tênis.',{...}); k.in(t,t0,{stagger,dur,y,blur}) ; k.out(t,t0,{...}). Sempre chame in e depois out no render.
export function ktext(parent,text,style={},{center=false,by='char',html}={}){ const box=el(parent,'div',{lineHeight:1.05,...style}); box.className='kt'; if(center)box.style.transform='translateX(-50%)';
  const parts=html||[[text,{}]], sp=[]; for(const [tx,st] of parts){ const toks=by==='char'?[...tx]:tx.split(/(\s+)/).filter(Boolean); for(const c of toks){ if(c==='\n'){el(box,'br');continue;} const s=el(box,'span',st); s.textContent=c; sp.push(s);} }
  return {box,sp,in(t,t0,{stagger=.022,dur=.38,y=40,blur=12,x=0,r=0,e=ease.outCubic}={}){ sp.forEach((s,i)=>{ const p=e(clamp((t-t0-i*stagger)/dur)); s.style.opacity=clamp(p*1.4); s.style.transform=`translate(${x*(1-p)}px,${y*(1-p)}px) rotate(${r*(1-p)}deg)`; s.style.filter=p<.98?`blur(${blur*(1-p)}px)`:'none'; }); },
   out(t,t0,{stagger=.008,dur=.22,y=-30,blur=12,x=0}={}){ if(t<t0)return; sp.forEach((s,i)=>{ const p=ease.inCubic(clamp((t-t0-i*stagger)/dur)); s.style.opacity=1-p; s.style.transform=`translate(${x*p}px,${y*p}px)`; s.style.filter=p>.02?`blur(${blur*p}px)`:'none'; }); }}; }
// desenha path SVG progressivamente: p 0..1
export const draw=(path,p)=>{ const L=path._L??=path.getTotalLength(); path.style.strokeDasharray=`${L} ${L}`; path.style.strokeDashoffset=L*(1-clamp(p)); path.style.visibility=p<=0?'hidden':'visible'; };
export const circleReveal=(e,cx,cy,r)=>{ e.style.clipPath=`circle(${Math.max(0,r)}px at ${cx}px ${cy}px)`; };
