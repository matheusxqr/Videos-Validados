"""dobra.py <mp3> <bpm> <s0> <s1>: dobra o trecho pela batida, com 1 ms de resolucao, e acha o instante do ataque (fase exata, em s, modulo batida)."""
import subprocess,sys,numpy as np
from scipy.signal import butter,sosfilt
p,B,a,z=sys.argv[1],*map(float,sys.argv[2:5]);SR=48000
x=np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
for nome,f in(('grave',butter(2,[40,180],'band',fs=SR,output='sos')),('agudo',butter(2,2500,'high',fs=SR,output='sos'))):
    y=np.abs(sosfilt(f,x));e=np.convolve(y,np.ones(96)/96,'same')[::48];b=60000/B
    for m in(1,4):
        L=int(b*m);P=np.zeros(L);k=0;t=np.ceil(a*1000/(b*m))*b*m
        while t+L<z*1000 and int(t)+L<len(e):P+=e[int(t):int(t)+L];t+=b*m;k+=1
        d=np.roll(P,-8)-P;i=np.argsort(-d)[:1];pk=[]
        dd=d.copy()
        for _ in range(4 if m>1 else 2):
            j=int(dd.argmax());pk.append((j+4,round(dd[j]/P.max(),2)));dd[np.arange(j-60,j+61)%L]=0
        print(p[-7:],nome,f'dobra {m} batida(s), {k}x:',pk,'ms')
