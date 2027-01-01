"""mixa.py <projeto> V1 [V2 ...] : lê audio/narracao.wav, som/plano.json, musica/cama_<V>.wav e <V>/som/*.json do projeto e grava saida/<V>.wav.
Voz -15,4 LUFS, música recuando 2,2 dB na fala, efeitos do kit oficial com o pico em t, master -14 LUFS."""
import glob, json, pathlib, subprocess, sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt
P=pathlib.Path(sys.argv[1]).resolve(); KIT=pathlib.Path(__file__).resolve().parent.parent/'assets/kit'; L=json.load(open(P/'som/plano.json')); D,PA0,VO=L['duracao'],L['para'],L['volta']; SR=48000; N=int(D*SR); PA=butter(2,110,'high',fs=SR,output='sos'); FAM={'sub':.45,'camera':.06,'glitch':.14,'riser':.05,'clique':.16,'whoosh':.5,'erro':.35,'digitacao':.5}
def le(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(f),'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
def med(x):
    r=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128=peak=true','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode(); r=r[r.rindex('Summary'):]; return float(r.split('I:')[1].split()[0]),float(r.split('Peak:')[1].split()[0])
def tam(x): return np.pad(x[:N],((0,max(0,N-len(x))),(0,0)))
def efeitos(v):
    cs=[c for f in sorted(glob.glob(str(P/v/'som/*.json'))) for c in json.load(open(f))]; sfx=np.zeros((N,2),np.float32); mem={}; cs.sort(key=lambda c:c['t'])
    for c in cs:
        n=c['som'].replace('.wav',''); t=c['t']
        if PA0<t<VO-.05: print('  fora (silêncio):',c); continue
        if n not in mem: x=le(KIT/(n+'.wav')); mem[n]=x if 'sub_' in n else sosfiltfilt(PA,x,axis=0).astype(np.float32)
        s=mem[n].copy(); m=np.abs(s).max(1); p=int(m.argmax()); pre=round(c.get('pre',.9)*SR); alvo=10**(c['db']/20)/m.max()
        if p>pre: s=s[p-pre:]; p=pre; k=min(240,p); s[:k]*=np.linspace(0,1,k)[:,None]
        co=c.get('corta',FAM.get(n.split('_')[0]))
        if co: q=p+round(co*SR); s=s[:q]; k=max(1,min(len(s)-p,round(co*SR*.6))); s[-k:]*=np.linspace(1,0,k)[:,None]**1.5
        s*=alvo; a=round(t*SR)-p
        if a<0: s=s[-a:]; a=0
        s=s[:N-a]; sfx[a:a+len(s)]+=s
    sfx[round((PA0+.035)*SR):round((VO-.1)*SR)]*=0; return sfx,cs
def faz(v):
    voz=tam(le(P/'audio/narracao.wav')); voz*=10**((-15.4-med(voz)[0])/20); cama=tam(le(P/f'musica/cama_{v}.wav'))*10**(1.3/20); sfx,cs=efeitos(v)
    e=np.sqrt(np.convolve((voz**2).mean(1),np.ones(9600)/9600,'same')); d=np.clip((20*np.log10(e+1e-6)+38)/16,0,1); cama*=10**(-2.2*d/20)[:,None].astype(np.float32)  # recuo suave de 2,2 dB na fala
    mix=voz+cama+sfx; mix[-int(.35*SR):]*=np.linspace(1,0,int(.35*SR))[:,None]**1.5; g=10**((-14-med(mix)[0])/20)
    for _ in range(3):
        b=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',f'volume={g}:precision=float,aresample=192000,alimiter=limit=0.84:attack=2:release=60:level=0:latency=1,aresample={SR}','-f','f32le','-'],input=mix.astype(np.float32).tobytes(),capture_output=True,check=True).stdout; o=np.frombuffer(b,np.float32).reshape(-1,2)[:N]; g*=10**((-14-med(o)[0])/20)
    (P/'saida').mkdir(exist_ok=True); wavfile.write(P/f'saida/{v}.wav',SR,(np.clip(o,-1,1)*32767).astype(np.int16)); r=lambda x,a,b:round(float(20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-7)),1)
    print(v,'final',med(o),'| voz',med(voz)[0],'música',med(cama)[0],'efeitos',med(sfx)[0],'|',len(cs),'efeitos'); [print(f'  {a}-{b} voz {r(voz,a,b)} música {r(cama,a,b)} efeitos {r(sfx,a,b)}') for a,b in L.get('confere',[[0,1.5],[PA0+.1,VO-.1],[VO+.2,L['marca']-.5],[L['marca'],D-.2]])]
if __name__=='__main__': [faz(v) for v in sys.argv[2:]]
