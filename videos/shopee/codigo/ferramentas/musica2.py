"""Monta a trilha de cada video a partir da faixa original: trecho certo, emenda no compasso, final de verdade. Sai som/musica/<V>.wav e <V>.json."""
import subprocess,json,numpy as np,scipy.io.wavfile as w
from scipy.signal import fftconvolve,butter,sosfilt
SR=48000
def ld(i):return np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f'som/bruto/{i}.mp3','-ac','2','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float).reshape(-1,2)
V={ # faixa, bpm, [(inicio na faixa, batidas)], virada (batida), final (batida), duracao, ganho do comeco dB, cauda artificial
 'A':(837,120,[(.099,40),(88.099,4)],16,40,22.0,7,0),
 'B':(872,112,[(66.437,42)],None,39,22.0,0,0),
 'C':(1147,118,[(10.191,36),(103.748,8)],12,39,21.6,3,0),
 'D':(158,120,[(76.037,44)],None,40,21.6,0,0)}
for k,(i,bpm,seg,vir,fim,dur,lift,cauda) in V.items():
    x=ld(i);b=60/bpm;o=np.zeros((int(dur*SR)+SR,2));p=0;X=int(.012*SR)
    for s,n in seg:                       # 6 ms antes da batida, com fusao de 12 ms na emenda
        a=max(0,int((s-.008)*SR));L=int(n*b*SR)+X;y=x[a:a+L].copy();r=np.linspace(0,1,X)[:,None]
        if p:y[:X]*=np.sqrt(r)
        y[-X:]*=np.sqrt(1-r) if len(y)==L else 1
        y=y[:len(o)-p];o[p:p+len(y)]+=y;p+=int(n*b*SR)
    if cauda:                             # ultimo ataque sozinho + reverberacao curta
        f=int(fim*b*SR);s=seg[0][0]+fim*b;a=int((s-.008)*SR);h=x[a:a+int(.42*SR)].copy();h*=np.exp(-np.arange(len(h))/SR*5)[:,None];rg=np.random.default_rng(3);n=int(1.7*SR);t=np.arange(n)/SR
        ir=sosfilt(butter(1,3800,'low',fs=SR,output='sos'),rg.normal(size=(n,2)),axis=0)*np.exp(-t*4.2)[:,None]*np.minimum(1,t/.012)[:,None];ir/=np.sqrt((ir**2).sum(0))
        z=np.stack([fftconvolve(h[:,c],ir[:,c]) for c in(0,1)],1)*.55;o[f:]=0;m=min(len(o)-f,len(z));o[f:f+m]=z[:m];o[f:f+len(h)]+=h
    o=o[:int(dur*SR)]
    if lift:
        t=np.arange(len(o))/SR;v=vir*b;g=np.interp(t,[0,v-2*b,v-.05],[lift,lift,0]);g=np.where(t>v-.05,0,g);o*=(10**(g/20))[:,None]
    F=int(.5*SR);o[-F:]*=np.cos(np.linspace(0,np.pi/2,F))[:,None]
    o*=.7/np.abs(o).max();w.write(f'som/musica/{k}.wav',SR,(o*32767).astype(np.int16))
    e=[round(float(20*np.log10(1e-6+np.sqrt((o[int(j*b*SR):int((j+1)*b*SR)]**2).mean()))),1) for j in range(int(dur/b))]
    json.dump(dict(faixa=i,bpm=bpm,batida=b,virada=vir and vir*b,final=fim*b,dur=dur,energia_db=e),open(f'som/musica/{k}.json','w'))
    print(k,'virada',vir and round(vir*b,2),'final',round(fim*b,2),'dur',dur,' '.join(f'{v:.0f}' for v in e))
