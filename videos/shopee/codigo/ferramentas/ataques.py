import sys,numpy as np,scipy.io.wavfile as w
for p in sys.argv[1:]:
    s,x=w.read(p);x=x.astype(float)/32768;x=x if x.ndim>1 else x[:,None];m=np.abs(x).max(1);k=int(.01*s);e=np.sqrt(np.convolve(m**2,np.ones(k)/k,'same'));pk=e.max()
    at=[];i=0
    while i<len(e):
        if e[i]>.25*pk and (i<k*3 or e[i-3*k:i-k].max(initial=0)<.45*e[i]): at.append((round(i/s,2),round(e[i:i+4*k].max()/pk,2)));i+=int(.08*s)
        i+=k//2
    print(p.split('/')[-1],f'{len(x)/s:.2f}s pico {m.argmax()/s:.3f} rmsmax {20*np.log10(pk):.0f}dB ataques',at[:14])
