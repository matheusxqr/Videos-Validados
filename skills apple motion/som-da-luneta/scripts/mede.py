"""mede.py <projeto> 411 399 ... : BPM e energia grave/médio/agudo a cada 2 s das faixas em musica/bruto."""
import os,subprocess,sys,numpy as np
from concurrent.futures import ThreadPoolExecutor
def le(p,sr=22050): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def um(i):
    a=le(f'musica/bruto/{i}.mp3'); sr=22050; n=2048; h=512; w=np.hanning(n)
    fr=np.lib.stride_tricks.sliding_window_view(a,n)[::h]; S=np.abs(np.fft.rfft(fr*w))**2; f=np.fft.rfftfreq(n,1/sr); fps=sr/h
    B=[S[:,(f>=lo)&(f<hi)].sum(1) for lo,hi in ((20,120),(120,1500),(1500,9000))]
    L=lambda x:10*np.log10(x.mean()+1e-9)-52
    k=int(round(2*fps)); lin=[[int(round(L(b[j:j+k]))) for b in B] for j in range(0,min(len(B[0]),int(100*fps)),k)]
    # tempo: autocorrelação do fluxo, com refinamento
    fl=np.maximum(0,np.diff(np.log(S+1e-6),axis=0)).sum(1); fl-=fl.mean(); F=np.abs(np.fft.rfft(fl*np.hanning(len(fl)),1<<19)); ff=np.fft.rfftfreq(1<<19,1/fps)*60; m=(ff>60)&(ff<180); o=np.argsort(F*m)[::-1][:400]; bp=[]
    for q in o:
        if all(abs(ff[q]-z)>2 for z in bp): bp.append(round(float(ff[q]),2))
        if len(bp)>3: break
    return i,len(a)/sr,bp,lin
os.chdir(sys.argv[1])
with ThreadPoolExecutor(2) as ex:
    for i,d,bp,l in ex.map(um,sys.argv[2:]): print(i,round(d),bp); [print('  ',t*2,' '.join('/'.join(map(str,x)) for x in l[t:t+12])) for t in range(0,len(l),12)]
