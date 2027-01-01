// CONTRATO: bottleSVG({w}) -> string <svg> do frasco conta-gotas verde "KOVA" em pé, proporção 1:2.6, fundo transparente.
// Ids únicos por chamada (contador), pode repetir à vontade na mesma página.
let n=0;
export const bottleSVG=({w=120}={})=>{ const k='abt'+(++n)+'_', u=i=>`url(#${k}${i})`;
const body='M29 96 H71 Q73 96 73.4 99 C74 105 90 104 91 117 V244 Q91 256 79 256 H21 Q9 256 9 244 V117 C10 104 26 105 26.6 99 Q27 96 29 96Z';
return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w*2.6}" viewBox="0 0 100 260" style="display:block;overflow:visible"><defs>
<linearGradient id="${k}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DCE8C4"/><stop offset=".2" stop-color="#BFD79A"/><stop offset=".42" stop-color="#8DB65A"/><stop offset=".7" stop-color="#4F8430"/><stop offset="1" stop-color="#1F4A18"/></linearGradient>
<linearGradient id="${k}e" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#17380F" stop-opacity=".75"/><stop offset=".07" stop-color="#2A5A1C" stop-opacity=".3"/><stop offset=".16" stop-color="#fff" stop-opacity=".12"/><stop offset=".5" stop-color="#E9FFB8" stop-opacity=".16"/><stop offset=".84" stop-color="#204F14" stop-opacity=".12"/><stop offset=".94" stop-color="#17380F" stop-opacity=".45"/><stop offset="1" stop-color="#0F2A0A" stop-opacity=".8"/></linearGradient>
<radialGradient id="${k}c" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#D8F27A" stop-opacity=".6"/><stop offset="1" stop-color="#9CCB4A" stop-opacity="0"/></radialGradient>
<linearGradient id="${k}r" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0B0E0C"/><stop offset=".2" stop-color="#3A423D"/><stop offset=".3" stop-color="#8A958E"/><stop offset=".4" stop-color="#2B312D"/><stop offset=".75" stop-color="#121613"/><stop offset=".9" stop-color="#454D48"/><stop offset="1" stop-color="#090B0A"/></linearGradient>
<linearGradient id="${k}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity=".08"/></linearGradient>
<linearGradient id="${k}p" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#2F5A22" stop-opacity=".45"/></linearGradient>
<clipPath id="${k}k"><path d="${body}"/></clipPath><filter id="${k}b" x="-60%" y="-20%" width="220%" height="140%"><feGaussianBlur stdDeviation="1.3"/></filter></defs>
<path d="${body}" fill="${u('g')}"/>
<g clip-path="${u('k')}">
<rect x="46" y="92" width="8" height="136" fill="${u('p')}"/><path d="M46 226h8l-2.4 12h-3.2z" fill="#E8F7C8" opacity=".35"/>
<path d="M9 131 Q50 137 91 131 V256 H9Z" fill="#6FA03A" opacity=".28"/><path d="M9 131 Q50 137 91 131" fill="none" stroke="#F4FFD8" stroke-width="1.1" opacity=".75"/><path d="M9 132.6 Q50 138.6 91 132.6" fill="none" stroke="#2F5F1E" stroke-width=".8" opacity=".4"/>
<ellipse cx="52" cy="205" rx="34" ry="42" fill="${u('c')}"/>
<rect x="9" y="96" width="82" height="160" fill="${u('e')}"/>
<path d="M9 240 Q50 249 91 240 V256 H9Z" fill="#12300D" opacity=".5"/><path d="M16 247 Q50 254 84 247" fill="none" stroke="#C9EE8A" stroke-width="1.4" opacity=".55"/>
<rect x="15" y="117" width="6" height="122" rx="3" fill="${u('w')}" filter="${u('b')}"/><rect x="16.5" y="119" width="2.4" height="104" rx="1.2" fill="${u('w')}"/>
<rect x="82" y="122" width="3" height="106" rx="1.5" fill="${u('w')}" opacity=".65"/><rect x="73" y="118" width="6" height="60" rx="3" fill="#fff" opacity=".2" filter="${u('b')}"/>
<path d="M27 103 C24 108 14 107 13 116" fill="none" stroke="#fff" stroke-width="1.8" opacity=".85" stroke-linecap="round"/><path d="M73 103 C77 108 86 107 87 116" fill="none" stroke="#fff" stroke-width="1" opacity=".55"/>
</g>
<g fill="#fff" text-anchor="middle" font-family="Poppins"><text x="51.5" y="160" font-size="19" font-weight="500" letter-spacing="1.8">KOVA</text><text x="50" y="205" font-size="7" font-weight="500" letter-spacing=".5">body oil</text><text x="50" y="213" font-size="3.6" opacity=".85">nutrição e brilho</text><text x="50" y="230" font-size="3.6" opacity=".85">30 ml · 1 fl oz</text></g><rect x="40" y="219" width="20" height=".6" fill="#fff" opacity=".7"/>
<path d="M39 48 C39 40 38 32 38 18 Q38 2 50 2 Q62 2 62 18 C62 32 61 40 61 48Z" fill="${u('r')}"/><path d="M42.5 12 Q43 7 47 5.5" stroke="#fff" stroke-width="1.6" fill="none" opacity=".65" stroke-linecap="round"/>
<rect x="34" y="46" width="32" height="7" rx="2.5" fill="${u('r')}"/>
<rect x="28" y="52" width="44" height="42" rx="3" fill="${u('r')}"/><g stroke="#000" stroke-width=".7" opacity=".45">${Array.from({length:14},(_,i)=>`<path d="M${30.5+i*3} 56V90"/>`).join('')}</g><rect x="28" y="52" width="44" height="1.5" rx=".7" fill="#B8C2BB" opacity=".6"/>
<rect x="27" y="92" width="46" height="5" rx="1.6" fill="${u('r')}"/><rect x="27" y="96.5" width="46" height="1.6" fill="#17330F" opacity=".35"/>
</svg>`; };
