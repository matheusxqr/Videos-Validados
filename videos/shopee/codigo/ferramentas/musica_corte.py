#!/usr/bin/env python3
"""musica_corte.py <mp3> <saida.wav> <beats.json> <bpm> <t0 da batida 0 no video, em s do original> <dur> [virada=batida]
Corta a faixa comecando exatamente na batida, com fade no fim; mede as batidas de verdade e grava a grade."""
import json,os,subprocess,sys,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from musica import *
mp3,sai,bj,bpm,t0,dur=sys.argv[1],sys.argv[2],sys.argv[3],*map(float,sys.argv[4:7])
subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',f'{t0:.4f}','-t',str(dur),'-i',mp3,'-af',f'afade=t=in:d=0.004,afade=t=out:st={dur-1.1}:d=1.1:curve=qsin','-ar','48000','-ac','2',sai],check=True)
x=load(sai);o=onset(x);lo=onset(x,30,160);fr=SR/H;b=60/bpm;L=[]
for i in range(int(dur/b)):
    c=int(i*b*fr);a=max(0,c-6);j=a+int(o[a:c+8].argmax());L.append((j/fr+.012-i*b))
print('desvio medio da grade %.0f ms, espalhamento %.0f ms'%(np.median(L)*1000,np.std(L)*1000))
e=[float(20*np.log10(1e-6+np.sqrt((x[int(i*b*SR):int((i+1)*b*SR)]**2).mean()))) for i in range(int(dur/b))]
json.dump({'bpm':bpm,'batida':b,'compasso':4*b,'batidas':[round(i*b,3) for i in range(int(dur/b)+1)],'energia_db':[round(v,1) for v in e],'ataque_grave':[round(float(lo[max(0,int(i*b*fr)-2):int(i*b*fr)+4].max(initial=0)),2) for i in range(int(dur/b))]},open(bj,'w'))
print(' '.join(f'{v:.0f}' for v in e))
