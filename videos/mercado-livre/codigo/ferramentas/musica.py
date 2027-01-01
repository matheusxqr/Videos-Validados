import sys,subprocess,numpy as np
from scipy.ndimage import maximum_filter1d
SR=22050;H=256
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32)
def onset(x,lo=0,hi=11025):
    n=1024;w=np.hanning(n);k=(len(x)-n)//H
    S=np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x,n)[::H][:k]*w,axis=1))
    f=np.fft.rfftfreq(n,1/SR);S=np.log1p(20*S[:,(f>=lo)&(f<hi)])
    d=np.maximum(0,np.diff(S,axis=0)).mean(1);return np.r_[0,d]
def beat(o):
    fr=SR/H;o=o-np.convolve(o,np.ones(87)/87,'same');o=np.maximum(o,0);best=[]
    t=np.arange(len(o))/fr
    N=len(o)
    for b in np.arange(76,152,.05):
        z=abs((o*np.exp(-2j*np.pi*b/60*t)).sum())/o.sum(); z2=abs((o*np.exp(-4j*np.pi*b/60*t)).sum())/o.sum()
        best.append((z+.5*z2,b,z))
    s=max(best);b=s[1]
    ph=np.angle((o*np.exp(-2j*np.pi*b/60*t)).sum()); t0=(ph/(2*np.pi)*-1)%1*60/b  # exp(-iwt) phase -> t0=-ph/w
    return b,s[2],(-ph/(2*np.pi/60*b))%(60/b)
if __name__=='__main__':
    for p in sys.argv[1:]:
        x=load(p);o=onset(x);b,z,t0=beat(o);B=60/b*4
        lowo=onset(x,30,150)
        # tempo 1: batida do compasso com mais grave
        fr=SR/H;ks=[np.mean([lowo[max(0,int((t0+(i*4+k)*60/b)*fr)-2):int((t0+(i*4+k)*60/b)*fr)+3].max() for i in range(int((len(x)/SR-B-1)/B))]) for k in range(4)]
        bars=int((len(x)/SR-t0)/B)
        r=[20*np.log10(1e-6+np.sqrt((x[int((t0+i*B)*SR):int((t0+(i+1)*B)*SR)]**2).mean())) for i in range(bars)]
        X=np.abs(np.fft.rfft(x[:SR*90]))**2;f=np.fft.rfftfreq(min(len(x),SR*90),1/SR);cent=X[f>2500].sum()/X.sum()*100
        print(p,f'bpm={b:.2f} firme={z:.2f} t0={t0:.3f} grave={[round(float(k),2) for k in ks]} agudo%={cent:.1f}\n   '+' '.join(f'{v:.0f}' for v in r))
