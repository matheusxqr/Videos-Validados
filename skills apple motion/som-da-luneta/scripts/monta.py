"""monta.py <projeto> : lê <projeto>/som/plano.json e grava <projeto>/musica/cama_<versão>.wav (48 kHz estéreo).
Corpo de trap escuro com queda na 1ª palavra forte, silêncio total na pausa, faixa emocional que sobe e abre na marca."""
import json, os, subprocess, sys, numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, sosfilt_zi
os.chdir(sys.argv[1]); L=json.load(open('som/plano.json')); SR=48000; D=L['duracao']; QU,CO,PA,VO,MA=[L[k] for k in ('queda','corpo_fim','para','volta','marca')]; CL=L.get('climax',[]); N=int(D*SR); T=np.arange(N)/SR
def le(i): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'musica/bruto/{i}.mp3','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(np.float64)
def lufs(x):
    e=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode(); return float(e.rsplit('I:',1)[1].split()[0])
def curva(pts): x,y=zip(*pts); return np.interp(T,x,y)
def filtro(x,fc,tipo='low'):  # filtro com corte que anda, em blocos de 10 ms, dois polos
    o=np.empty_like(x); b=480; zi=None
    for j in range(0,len(x),b):
        s=butter(2,min(21000,max(30,fc[min(j,len(fc)-1)])),tipo,fs=SR,output='sos')
        if zi is None: zi=np.stack([sosfilt_zi(s)*x[0,c] for c in range(2)],-1)
        o[j:j+b],zi=sosfilt(s,x[j:j+b],axis=0,zi=zi)
    return o
def pega(a,t0,t1,s0):  # trecho [t0,t1] do vídeo a partir de s0 da faixa
    o=np.zeros((N,2)); i,j,k=round(t0*SR),round(t1*SR),round(s0*SR); s=a[k:k+j-i]; o[i:i+len(s)]=s; return o
lin=lambda d:10**(np.asarray(d)/20)
FC=curva([(0,5.3),(1.5,5.7),(QU-.17,9.4),(QU,9.9),(CO-.1,9.9),(PA-.085,6.3),(D,6.3)])  # ln do corte do filtro
_c=[(CL[0],0),(CL[0]+.2,1.4),(CL[1],1.4),(CL[1]+.3,-.5)] if CL else []  # trecho que pesa mais, opcional
GC=curva([(0,-19),(1.4,-12),(1.55,-6),(QU-.12,-1.5),(QU,0)]+_c+[(CO,-1),(PA-.085,-4.5),(D,-4.5)])
_a=[(CL[0],-24),(CL[0]+.3,-22.8),(CL[1]+.1,-22.8)] if CL else []; _s=(MA-.5-VO)/13.1
ALVO=curva([(0,-24)]+_a+[(CO-.3,-24),(VO,-31),(VO+2.2*_s,-29.5),(VO+5.2*_s,-27),(VO+9.2*_s,-24.3),(MA-.5,-21.8),(MA,-19.8),(D,-20.5)])
def nivela(x,a,b,forca,mx=16):  # aproxima o nível lento da curva ALVO entre a e b
    i,j=round(a*SR),round(b*SR); e=(x[i:j]**2).mean(1); w=int(1.6*SR); cs=np.concatenate([[0],np.cumsum(e)]); n=len(e); I=np.arange(n); lo=np.maximum(0,I-w//2); hi=np.minimum(n,I+w//2); d=10*np.log10((cs[hi]-cs[lo])/(hi-lo)+1e-9)
    x[i:j]*=lin(np.clip((ALVO[i:j]-d)*forca,-mx,mx))[:,None]; return x
def versao(v,c0):  # c0: {corpo, queda_faixa, final, trechos:[[t0,t1,inicio_na_faixa,entra,sai],...]}
    a=le(c0['corpo']); c=pega(a,0,PA+.115,c0['queda_faixa']-QU); c=filtro(c,np.exp(FC))*lin(GC)[:,None]; c*=np.clip((PA-T)/.045,0,1)[:,None]*np.clip(T/.03,0,1)[:,None]
    b=le(c0['final']); f=np.zeros((N,2))
    for t0,t1,s0,r0,r1 in c0['trechos']: f+=pega(b,t0,min(t1,D),s0)*(np.clip((T-t0)/r0,0,1)*np.clip((t1-T)/r1,0,1))[:,None]
    q=lambda a,b:slice(round(a*SR),round(b*SR)); k=lufs(c[q(QU,CO-.3)]); m=lufs(f[q((VO+MA-.5)/2,MA-.5)]); m2=lufs(f[q(MA,D-.2)])
    c*=lin(-22.2-k); c=nivela(c,QU,CO,.55,7); g=np.where(T<MA-.04,lin(-21.7-m),lin(-19.2-m2)); g=np.convolve(np.pad(g,480,'edge'),np.ones(961)/961,'valid')
    ff=np.exp(curva([(0,6.5),(VO,6.5),(VO+1.1,9.0),(VO+(MA-VO)*.53,9.9),(MA-.5,9.9),(MA-.38,7.4),(MA-.08,7.0),(MA,9.95),(D,9.95)]))
    f=filtro(f,ff)*(g*lin(curva([(0,-3),(VO,0),(MA-.5,0),(MA-.38,-6),(MA-.08,-9),(MA,0),(D,0)])))[:,None]
    f=nivela(f,VO,MA-.4,.85); f=nivela(f,MA,D,.6); x=c+f; x[-int(.35*SR):]*=np.linspace(1,0,int(.35*SR))[:,None]**1.5
    wavfile.write(f'musica/cama_{v}.wav',SR,x.astype(np.float32)); r=lambda p,q:float(round(20*np.log10(np.sqrt((x[int(p*SR):int(q*SR)]**2).mean())+1e-7),1))
    return v,'pico',round(float(np.abs(x).max()),3),'| nível por segundo',[r(p,p+1) for p in range(int(D)-1)]
if __name__=='__main__':
    with ThreadPoolExecutor(2) as ex:
        for r in ex.map(lambda j:versao(*j),L['versoes'].items()): print(*r)
