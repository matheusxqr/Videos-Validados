const {bz,ae,aeCss,mola,perfil}=require('./curvas.js');
const L=[];for(const [a,b] of [[33.33,33.33],[50,50],[75,75],[80,80],[90,90],[100,100],[20,80],[10,90],[30,70],[0,80],[0,100],[80,20],[80,0],[100,0],[70,90],[100,80]])L.push([`AE ${a}/${b}`,aeCss(a,b),ae(a,b)]);
for(const [n,c] of [['Material standard',[.2,0,0,1]],['Material emph. entra',[.05,.7,.1,1]],['Material emph. sai',[.3,0,.8,.15]],['Carbon expressiva',[.4,.14,.3,1]],['CSS ease-out',[0,0,.58,1]]])L.push([n,`cubic-bezier(${c})`,bz(...c)]);
for(const b of [0,.15,.3])L.push([`mola .5s bounce ${b} (janela 1s)`,'-',p=>mola(p,.5,b)]);
for(const [n,c,e] of L){const q=perfil(e);const pc=x=>x===undefined?'-':Math.round(x*100)+'%';console.log(`| ${n} | \`${c}\` | ${pc(q.t10)} | ${pc(q.t50)} | ${pc(q.t90)} | ${pc(q.t99)} | ${q.picoVel.toFixed(1)}x em ${pc(q.picoEm)} |`)}
for(const b of [0,.05,.1,.15,.2,.3,.4]){let m=0,tm,s;for(let t=0;t<5;t+=.001){const v=mola(t,.5,b);if(v>m){m=v;tm=t}if(Math.abs(v-1)>.01)s=t}console.log(b,'pico',((m-1)*100).toFixed(2)+'%',b?tm.toFixed(2):'','assenta1%',s.toFixed(2))}
