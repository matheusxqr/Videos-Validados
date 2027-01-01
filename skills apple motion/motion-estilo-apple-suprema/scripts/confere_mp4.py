import subprocess,sys,numpy as np
w,h=108,192
r=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf',f'scale={w}:{h}:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout
f=np.frombuffer(r,np.uint8).reshape(-1,h,w).astype(np.float32); d=np.abs(np.diff(f,axis=0)).mean((1,2)); print(len(f),'max',d.max())
print('saltos',[(round((i+1)/60,3),round(float(d[i]),1)) for i in range(len(d)) if d[i]>6 and d[i]>3*np.median(d[max(0,i-4):i+5])])
print("top",sorted([(round(float(x),1),round((i+1)/60,2)) for i,x in enumerate(d)])[-8:])
run=0
for i,x in enumerate(list(d)+[9]):
    if x<.02: run+=1
    else:
        if run>40: print('parado',round((i-run)/60,2),round(i/60,2))
        run=0
print('quase preto',[round(i/60,2) for i in range(len(f)) if f[i].mean()<6][:5])
