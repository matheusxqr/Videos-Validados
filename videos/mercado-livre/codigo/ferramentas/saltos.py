# acha objeto que some ou pula: diferença entre quadros vizinhos muito acima da vizinhança
import sys,subprocess as S,numpy as np
w,h=135,240
b=S.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf',f'scale={w}:{h}:flags=area','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout
f=np.frombuffer(b,np.uint8).reshape(-1,h,w).astype(np.float32)
d=np.array([np.abs(f[i+1]-f[i]).mean() for i in range(len(f)-1)])
r=[]
for i in range(len(d)):
    n=np.r_[d[max(0,i-5):i],d[i+1:i+6]];r.append(d[i]/(np.sort(n)[-2]+.35))
for i in np.argsort(r)[::-1][:14]: print(f'{(i+1)/60:.3f}s x{r[i]:.1f} dif {d[i]:.1f}',end=' | ')
print()
