// Desenha qualquer um dos 12 layouts num Canvas 2D 1080x1920. Função pura: (ctx, layout, t, op).
// ctx.scale(2/3,2/3) antes, se o motor usa 720x1280. MARCA = caminho SVG do lettering (guias/20-apple-com/marca.json).
const lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const bez=(x1,y1,x2,y2)=>{const f=(a,b,u)=>3*a*u*(1-u)**2+3*b*u*u*(1-u)+u**3;return x=>{if(x<=0)return 0;if(x>=1)return 1;let a=0,b=1,u=x;for(let i=0;i<24;i++){f(x1,x2,u)<x?a=u:b=u;u=(a+b)/2}return f(y1,y2,u)}};
const quad=x=>{x=lim(x);return x<.5?2*x*x:1-2*(1-x)**2}; // easeInOutQuad: a curva que o JS da Apple usa nos títulos (medida no código)
const ENTRA=bez(.28,.11,.32,1);      // curva do CSS da Apple, ataque mais rápido: opção pra fala corrida
// valores da Apple (classe StaggeredFadeIn): 30 px, 0,7 s no y, 0,9 s na opacidade, 0,15 s entre itens. 30 px CSS no celular = 83 px em 1080.
function entrada(t,i=0,o={}){const at=(o.atraso??.15)*i,c=o.curva??quad,y=c((t-at)/(o.durY??.7)),a=quad((t-at)/(o.durA??.9));return{dy:(o.desloc??83)*(1-y),a:a}}
function caixa(X,x,y,w,h,r){X.beginPath();X.roundRect(x,y,w,h,Math.min(r,w/2,h/2))}
function item(X,it,marca){
 X.globalAlpha*=it.a??1;X.fillStyle=X.strokeStyle=it.cor;
 if(it.k==='ret'){caixa(X,it.x,it.y,it.w,it.h,it.r);X.fill()}
 else if(it.k==='lin'){X.lineWidth=it.esp;X.beginPath();it.pts.forEach((p,i)=>i?X.lineTo(...p):X.moveTo(...p));X.stroke()}
 else if(it.k==='tri'){const q=it.l;X.beginPath();X.moveTo(it.x-q*.42,it.y-q*.5);X.lineTo(it.x-q*.42,it.y+q*.5);X.lineTo(it.x+q*.5,it.y);X.fill()}
 else if(it.k==='marca'){const z=it.w/2555;X.translate(it.x-it.w/2-775*z,it.y-751*z);X.scale(z,z);marca&&X.fill(new Path2D(marca),'evenodd')}
 else{X.font=`${it.peso} ${it.px}px "Inter Display", Inter, sans-serif`;X.letterSpacing=`${it.trk*it.px}px`;X.textAlign='left';X.textBaseline='alphabetic';
  const w=X.measureText(it.s).width-it.trk*it.px;X.fillText(it.s,it.al==='c'?it.x-w/2:it.x,it.y)}
}
// grupos: índice de grupo por item. Itens do mesmo cartão andam juntos (sem isso, texto e cartão se separam).
function desenha(X,L,t=99,{grupos,marca,...o}={}){
 X.fillStyle=L.fundo;X.fillRect(0,0,1080,1920);
 L.itens.forEach((it,i)=>{const e=entrada(t,grupos?grupos[i]:0,o);if(e.a<=0)return;X.save();X.globalAlpha=e.a;X.translate(0,e.dy);item(X,it,marca);X.restore()});
}
if(typeof module!=='undefined')module.exports={bez,quad,ENTRA,entrada,desenha};
