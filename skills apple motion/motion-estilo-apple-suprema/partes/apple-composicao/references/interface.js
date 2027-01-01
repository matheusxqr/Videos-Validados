// Movimentos de interface lidos no código público de apple.com (iphone-18-pro, 28 e 29/12/2026).
// Tudo é função pura do tempo. t em segundos desde o início do gesto. Distâncias já em 1080x1920 (px CSS x 2,77).
const lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mix=(a,b,p)=>a+(b-a)*p;
const quad=x=>{x=lim(x);return x<.5?2*x*x:1-2*(1-x)**2};      // easeInOutQuad: títulos e carrossel
const cubIO=x=>{x=lim(x);return x<.5?4*x**3:1-4*(1-x)**3};    // easeInOutCubic: painel
const cubO=x=>1-(1-lim(x))**3;                                // easeOutCubic: barras de gráfico
// mola de 0 a 1. k = rigidez, c = amortecimento, massa 1 (Apple: 100/20 sem passar; 100/14 passa pouco)
function mola(t,k=100,c=20){
  if(t<=0)return 0;
  const w=Math.sqrt(k),z=c/(2*w);
  if(z>=1-1e-6)return 1-(1+w*t)*Math.exp(-w*t);
  const d=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*t)*(Math.cos(d*t)+z*w/d*Math.sin(d*t));
}
// mola por duração e quique (convenção do SwiftUI: amortecimento = 1 - quique)
const molaD=(t,dur=.5,q=0)=>mola(t,(2*Math.PI/dur)**2,4*Math.PI*(1-q)/dur);

// 1. Pílula: sobe, abre pros lados, depois mostra o texto. Começa curta, nunca redonda. Texto em 0,65 s (na Apple, 0,52) pra não aparecer cortado.
function pilula(t,{w=700,h=150,w0=260,sobe=500}={}){
  return {y:sobe*(1-mola(t-.03)), w:mix(w0,w,mola(t-.5)), h, aTexto:mola(t-.65)};
}
// 2. Painel que sobe da base com o fundo desfocando junto. Fechar = mesma função com (dur - t).
function painel(t,{dur=.8,altura=1920,blur=55,veu=.48}={}){
  const p=cubIO(t/dur);return {y:altura*(1-p), blur:blur*p, veu:veu*p};
}
// 3. Carrossel: troca de cartão. passo = largura do cartão + vão.
const carrossel=(t,de,para,{passo=832,dur=.5}={})=>-passo*mix(de,para,quad(t/dur));
// 4. Barra de gráfico i: corre da esquerda pra direita dentro da máscara.
function barra(t,i,{espera=.5,passo=.1,dur=1.2}={}){
  const p=cubO((t-espera-i*passo)/dur);return {x:-(1-p), a:p};   // x em fração da largura
}
// 5. Cartão que muda de tamanho (A e B = {x,y,w,h,r}) e troca de conteúdo sem corte.
function cartao(t,A,B,{dur=.5,q=.16}={}){
  const p=molaD(t,dur,q),o={};for(const k of ['x','y','w','h','r'])o[k]=mix(A[k],B[k],p);
  o.sai={a:1-lim(t/.2),dy:66*lim(t/.3)};                         // conteúdo velho: 24 px CSS
  const e=1-(1-lim(t/.42))**2;o.entra={a:lim((t-.2)/.42),dy:66*(1-e)}; // conteúdo novo
  return o;
}
if(typeof module!=='undefined')module.exports={quad,cubIO,cubO,mola,molaD,pilula,painel,carrossel,barra,cartao};
