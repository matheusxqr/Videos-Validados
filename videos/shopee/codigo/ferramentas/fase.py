"""fase.py <mp3> <bpm aprox>: ajusta BPM fino e fase das batidas na faixa toda (ataque grave) e mostra a energia por batida no fim da faixa."""
import sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from musica import *
x=load(sys.argv[1]);bpm=float(sys.argv[2]);fr=SR/H;o=onset(x,30,160)+.5*onset(x);n=len(o);best=(0,)
o=np.minimum(o,np.percentile(o,98))
for B in np.arange(bpm-.6,bpm+.601,.02):
    p=60/B*fr
    for ph in np.arange(0,p,1.):
        i=np.arange(ph,n-3,p).astype(int);v=(o[i]+o[i+1]+o[i-1 if False else i+2]).mean()
        if v>best[0]:best=(v,B,ph/fr)
v,B,ph=best;b=60/B;T=len(x)/SR;print(f'{sys.argv[1]} bpm {B:.2f} fase {ph:.3f}s dur {T:.2f}')
k0=int((T-ph)/b)-26
print('fim:',' '.join(f'{ph+k*b:.2f}:{20*np.log10(1e-6+np.sqrt((x[int((ph+k*b)*SR):int((ph+(k+1)*b)*SR)]**2).mean())):.0f}' for k in range(k0,int((T-ph)/b)+1)))
