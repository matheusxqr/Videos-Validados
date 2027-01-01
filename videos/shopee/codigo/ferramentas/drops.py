import sys,numpy as np,os
sys.path.insert(0,os.environ['WT'])
from musica import *
for p in sys.argv[1:]:
    x=load(p);o=onset(x);b,z,t0=beat(o);lo=onset(x,30,160);fr=SR/H
    # energia curta, saltos: razão entre 2 s depois e 2 s antes, alinhado em ataques
    e=np.cumsum(np.r_[0,x**2]);out=[]
    for i in np.argsort(-o)[:400]:
        t=i/fr
        if t<2 or t>len(x)/SR-3:continue
        c=int(t*SR);w=int(2*SR);r=10*np.log10(((e[c+w]-e[c])+1e-9)/((e[c]-e[c-w])+1e-9)*1);out.append((r,t))
    out.sort(reverse=True);sel=[]
    for r,t in out:
        if all(abs(t-u)>4 for _,u in sel): sel.append((r,t))
        if len(sel)==4:break
    first=next(i for i in range(len(x)) if abs(x[i])>.02)/SR
    print(p,f'bpm {b:.2f} começa {first:.3f} saltos',[(round(float(r),1),round(float(t),3)) for r,t in sel], 'beats antes:',[round((t-t0)*b/60,2) for _,t in sel])
