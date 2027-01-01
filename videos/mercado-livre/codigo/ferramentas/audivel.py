#!/usr/bin/env python3
"""audivel.py <kit> <cues.json> <musica.wav>: em 1/3 de oitava, quanto cada efeito passa da musica na melhor faixa dele. <0 = sumido; 3 a 12 = percebe sem saltar; >15 = salta."""
import json,sys,numpy as np,scipy.io.wavfile as w
kit,cs,mu=sys.argv[1],json.load(open(sys.argv[2])),sys.argv[3];sr=48000;db=lambda g:10**(g/20)
def ld(p):
    x=w.read(p)[1].astype(float)/32768;return x.mean(1) if x.ndim>1 else x
m=ld(mu);full=w.read(mu)[1].astype(float)/32768;m=m/np.abs(full).max()*.5
from scipy.signal import butter,sosfiltfilt
K=lambda x:sosfiltfilt(butter(2,250,'high',fs=sr,output='sos'),x)
R=lambda x,s:np.sqrt(np.convolve(K(x)**2,np.ones(int(s*sr))/int(s*sr),'same'))
rm=R(m,.4);n=int(.1*sr);win=np.hanning(n);f=np.fft.rfftfreq(n,1/sr);fc=200*2**(np.arange(18)/3)
B=lambda x:np.array([(np.abs(np.fft.rfft(x*win))**2)[(f>=c/2**(1/6))&(f<c*2**(1/6))].sum()+1e-9 for c in fc])
for c in cs:
    x=ld(f"{kit}/{c['sfx']}.wav")[int(c.get('de',0)*sr):int(c.get('ate',99)*sr)];pk=int(np.abs(x).argmax()) if c.get('ataque') is None else int((c['ataque']-c.get('de',0))*sr)
    i=int((c['t']+.012)*sr);g=max(rm[min(i,len(rm)-1)],.25*rm.max())*db(min(0,c.get('rel',-5)))/R(x,.05).max()
    g=min(g,np.abs(m[max(0,i-sr//2):i+sr//2]).max()*db(-4)/np.abs(x).max())
    y=np.pad(x*g,(n,n));best=-99
    a=max(0,pk-int(.02*sr));e=y[n+a:n+a+n];z=np.pad(m,(0,n))[max(0,i-pk+a):][:n]
    d=10*np.log10(B(e)/B(z));k=int(np.where(B(e)>B(e).max()*.03,d,-99).argmax());print(f"{c['t']:6.2f} {c['sfx']:13s} rel {c.get('rel'):>4}  {d[k]:+5.1f} dB em {fc[k]:.0f} Hz")
