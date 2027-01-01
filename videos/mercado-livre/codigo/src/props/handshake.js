// CONTRATO (todas devolvem string <svg>; sem estilos externos, overflow visível):
//  handshakeSVG({w=300, bg='#FFE600', hand='#fff', line='#2D3277', sw=1}) -> selo oval com aperto de mãos. Proporção 1.55:1 (altura = w/1.55), centro = centro do oval.
//      sw engrossa/afina o contorno. Versão "só linha" para caixa amarela: hand igual a bg.
//  shakeSVG({w=1640})    -> mãos apertadas com antebraços compridos. viewBox -60 150 820 300. Com w=1640 fica na escala da cena (2x): o palco x=0..1080 corresponde a viewBox x=0..540.
//      Âncora: centro do aperto em (274,336) do viewBox = 40,7% / 62% da caixa. Pivô natural da sacudida: (565,300) = 76,2% / 50%.
//  handRightSVG({w=960}) -> mão aberta que entra pela DIREITA (dedos apontam p/ esquerda). viewBox 290 170 480 230. Ponta do dedo médio em (303,325) = 2,7% / 67,4%.
//  handLeftSVG({w=960})  -> espelhada, entra pela ESQUERDA, polegar atrás da palma. viewBox -220 170 480 230. Ponta do dedo médio em (247,325) = 97,3% / 67,4%.
//  Em Canvas 2D (mesmas unidades dos viewBox): paintLogo(ctx,{cx,cy,w,h?,bg,hand,line,sw}), paintShake(ctx,o), paintHandR(ctx,o), paintHandL(ctx,o); o={hand,line,sw,shadow:'#cor'} (shadow = só silhueta).
const NAVY='#2D3277';
// silhueta do aperto: braço esquerdo / polegar / braço direito / dedos / nós
const armsLong={a:'M-160 134L0 195L100 232C125 242 140 252 160 259',b:'L540 241L860 153V245L540 326C480 334 430 346 384 358',c:'C150 331 130 323 100 315L0 283L-160 232Z'};
const armsLogo={a:'M20 262L90 262C120 262 140 262 160 262',b:'L450 252L540 222V310C480 322 430 340 384 356',c:'C150 338 120 334 90 331L20 322Z'};
const body=A=>`${A.a}C180 267 202 268 224 264C242 250 262 246 281 246C314 246 338 263 360 271C378 278 398 277 416 272${A.b}C390 372 385 385 372 388C366 390 361 390 356 389C353 402 341 409 328 407C323 418 314 422 301 419C294 428 280 429 271 421C260 428 243 425 238 411C226 412 215 405 212 394C199 395 189 387 186 374C173 375 163 365 165 352C164 347 165 344 166 341${A.c}`;
const S_LINES=['M232 260C221 271 207 282 205 290C203 302 218 306 231 304C250 300 262 278 283 277C297 277 305 286 313 294L383 360','M166 341C174 336 185 338 193 345C206 342 216 346 224 355C238 355 246 364 249 379C264 384 274 398 271 421'];
const S_NICKS='M193 345L191 353M212 394L209 387M238 411L235 403M186 374L185 368';
const S_WEDGE='M324 350C326 348 328 349 329 351L361 384L354 394ZM303 377C305 375 307 376 308 378L333 402L326 411ZM283 396C285 394 287 395 288 397L306 414L299 423Z';
// mão aberta (direita)
const FING='C390 268 355 277 334 286C323 291 318 299 320 308C308 311 302 321 305 331C306 337 311 341 317 343C315 357 322 366 335 365C340 365 344 364 347 361C344 378 354 389 367 386C400 379 428 361 450 360C480 362 500 356 516 348C530 341 536 337 548 332L880 214V132L548 251C528 258 508 259 490 257';
const R_BODY=`M426 265${FING}C480 238 470 224 450 217C435 212 420 210 408 210C391 210 385 224 389 237C392 249 412 252 432 259L426 265Z`;
const R_WEB='M412 250L458 259L424 268L418 262Z';
const L_BODY=`M426 265${FING}C470 250 446 254 426 265Z`;
const L_THUMB='M490 258C477 236 466 223 446 218C432 213 420 210 408 210C391 210 385 224 389 237C393 249 408 250 422 254L440 275Z';
const H_SLITS='M414 291C390 292 360 299 326 309L327 312C360 303 390 297 414 295ZM416 315C388 316 350 326 313 337L317 344C352 332 390 323 416 319ZM425 338C398 339 374 349 340 356L347 366C376 357 400 346 425 342Z';
const P=(d,f,s,w)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const shakeInner=(A,h,l,k)=>P(body(A),h,l,8*k)+S_LINES.map(d=>P(d,'none',l,9.5*k)).join('')+P(S_NICKS,'none',l,5*k)+P(S_WEDGE,l,'none',0);
const svg=(w,vb,inner)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w*vb[3]/vb[2]}" viewBox="${vb.join(' ')}" style="display:block;overflow:visible">${inner}</svg>`;
let uid=0;
const LS=.64,LW=248,LH=160;
export const handshakeSVG=({w=300,bg='#FFE600',hand='#fff',line=NAVY,sw=1}={})=>{ const id='mlhs'+(uid++); return svg(w,[0,0,LW,LH],`<defs><clipPath id="${id}"><ellipse cx="124" cy="80" rx="121.5" ry="77.5"/></clipPath></defs><ellipse cx="124" cy="80" rx="121.5" ry="77.5" fill="${bg}"/><g clip-path="url(#${id})"><g transform="translate(124 80) scale(${LS}) translate(-274 -336)">${shakeInner(armsLogo,hand,line,.8*sw)}</g></g><ellipse cx="124" cy="80" rx="121.5" ry="77.5" fill="none" stroke="${line}" stroke-width="${4.6*sw}"/>`); };
export const shakeSVG=({w=1640,hand='#fff',line=NAVY,sw=1}={})=>svg(w,[-60,150,820,300],shakeInner(armsLong,hand,line,sw));
const rIn=(h,l,k)=>P(R_BODY,h,l,8*k)+P(R_WEB,l,'none',0)+P(H_SLITS,l,'none',0), lIn=(h,l,k)=>`<g transform="translate(550 0) scale(-1 1)">${P(L_THUMB,h,l,8*k)+P(L_BODY,h,l,8*k)+P(H_SLITS,l,'none',0)}</g>`;
export const handRightSVG=({w=960,hand='#fff',line=NAVY,sw=1}={})=>svg(w,[290,170,480,230],rIn(hand,line,sw));
export const handLeftSVG=({w=960,hand='#fff',line=NAVY,sw=1}={})=>svg(w,[-220,170,480,230],lIn(hand,line,sw));
// ---- Canvas 2D ----
const pc={}, p2=d=>pc[d]??=new Path2D(d);
const go=(c,d,f,s,w)=>{ c.lineJoin=c.lineCap='round'; if(f){c.fillStyle=f;c.fill(p2(d));} if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p2(d));} };
const pShake=(c,A,h,l,k,sh)=>{ if(sh)return go(c,body(A),sh,sh,8); go(c,body(A),h,l,8*k); S_LINES.forEach(d=>go(c,d,0,l,9.5*k)); go(c,S_NICKS,0,l,5*k); go(c,S_WEDGE,l); };
export const paintShake=(c,{hand='#fff',line=NAVY,sw=1,shadow}={})=>pShake(c,armsLong,hand,line,sw,shadow);
export const paintHandR=(c,{hand='#fff',line=NAVY,sw=1,shadow}={})=>{ if(shadow)return go(c,R_BODY,shadow,shadow,8); go(c,R_BODY,hand,line,8*sw); go(c,R_WEB,line); go(c,H_SLITS,line); };
export const paintHandL=(c,{hand='#fff',line=NAVY,sw=1,shadow}={})=>{ c.save(); c.translate(550,0); c.scale(-1,1); if(shadow){go(c,L_THUMB,shadow,shadow,8);go(c,L_BODY,shadow,shadow,8);} else {go(c,L_THUMB,hand,line,8*sw); go(c,L_BODY,hand,line,8*sw); go(c,H_SLITS,line);} c.restore(); };
export const paintLogo=(c,{cx=0,cy=0,w=300,h=w/1.55,bg='#FFE600',hand='#fff',line=NAVY,sw=1}={})=>{ c.save(); c.translate(cx,cy); c.scale(w/LW,h/LH); const e=()=>{c.beginPath();c.ellipse(0,0,121.5,77.5,0,0,Math.PI*2);}; e(); c.fillStyle=bg; c.fill(); c.save(); e(); c.clip(); c.scale(LS,LS); c.translate(-274,-336); pShake(c,armsLogo,hand,line,.8*sw); c.restore(); e(); c.strokeStyle=line; c.lineWidth=4.6*sw; c.stroke(); c.restore(); };
