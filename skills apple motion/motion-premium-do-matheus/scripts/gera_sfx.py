from pathlib import Path
import wave, csv, json
import numpy as np
from scipy import signal
from scipy.io import wavfile

# uso: python gera_sfx.py <pasta de saida nova>
import sys
root=Path(sys.argv[1] if len(sys.argv)>1 else 'sfx_gerado').resolve(); root.mkdir(parents=True,exist_ok=True)
R=48000
rng=np.random.default_rng(247)
B=440*2**(-34/12)
def note(k): return B*2**(k/12)
def filt(x,f,kind='lowpass',order=3):
    return signal.sosfilt(signal.butter(order,f,btype=kind,fs=R,output='sos'),x)
def noise(n,l,h):
    y=filt(rng.standard_normal(n),[l,h],'bandpass')
    return y/y.std()
def ramp(x): return .5-.5*np.cos(np.pi*np.clip(x,0,1))
def start(name,d):
    global t,x,N,D,label
    label,D=name,d
    N=round(d*R)
    t=np.arange(N)/R
    x=np.zeros(N)
def osc(f): return np.sin(2*np.pi*np.cumsum(np.broadcast_to(f,t.shape))/R)
def hit(k,a,tau,delay=0,g=.035,attack=.0016):
    u=np.maximum(t-delay,0)
    phase=note(k)*(u+g*.009*(1-np.exp(-u/.009)))
    x[:]+=a*np.sin(2*np.pi*phase)*ramp(u/attack)*np.exp(-u/tau)
def tap(a,l,h,tau=.002,delay=0):
    u=np.maximum(t-delay,0)
    x[:]+=a*noise(N,l,h)*ramp(u/.0012)*np.exp(-u/tau)
def air(l,h,reverse=False):
    v=t/D
    if reverse: v=1-v
    return sum(noise(N,l*(h/l)**(j/4),l*(h/l)**((j+2)/4))*np.exp(-12*(v-j/2)**2) for j in range(3))
import zipfile
revised=dict(whoosh_curto=8640,whoosh_macio=13440,whoosh_grande=19200,
             swipe_vertical=10560,bola_estica=8640,riser_curto=36768,
             brilho_1=270,brilho_2=250,ding_sucesso=244)
rows=[]
def save(wet=.085,rt=.24,peak=None,revision=False):
    dry=filt(filt(x,24,'highpass',2),7800,order=5)
    def room():
        u=np.arange(round(rt*R))/R
        ir=noise(len(u),330,2200)*np.exp(-6.91*u/rt)*ramp(u/.009)
        y=signal.fftconvolve(dry,ir)[:N]
        return filt(y,310,'highpass',6)
    tail=np.array([room(),room()])
    tail*=wet*np.max(abs(dry))/np.max(abs(tail))
    y=dry+tail
    # Move the envelope crest by translating the waveform, preserving pitch.
    if peak:
        p=round(peak*R)
        shift=p-np.argmax(abs(y).max(axis=0))
        y=np.roll(y,shift,axis=1)
        if shift>0: y[:,:shift]=0
        if shift<0: y[:,shift:]=0
    else:
        m=np.argmax(abs(y).max(axis=0))/R
        if m>.012:
            y*=1+1.6*np.exp(-((t-.005)/.004)**2)
    w=ramp(t/.0015)*ramp((t[-1]-t)/(.012 if revision and label=="riser_curto" else min(.035,D*.16)))
    y*=w
    # Smooth DC correction, then balance the last quantization units.
    y-=y.sum(axis=1)[:,None]*w/w.sum()
    target=round(2**23*10**(-3/20))
    q=np.rint(y*target/np.max(abs(y))).astype(np.int64)
    for ch in q:
        err=int(ch.sum())
        ids=np.flatnonzero((w>.99)&(abs(ch)<target-1))
        ch[rng.choice(ids,abs(err),replace=False)]-=np.sign(err)
    path=root/(label+'.wav')
    # Consume the original random sequence without replacing existing masters.
    if not revision and label in revised:
        return
    if revision or not path.exists():
        with wave.open(str(path),'wb') as out:
            out.setparams((2,3,R,N,'NONE',''))
            out.writeframes(q.T.astype('<i4',order='C').view('u1').reshape(-1,4)[:,:3].tobytes())
    with wave.open(str(path)) as check:
        assert check.getsampwidth()==3
    rate,z=wavfile.read(path)
    assert rate==R and z.shape==(N,2) and not z[[0,-1]].any() and not z.sum(axis=0).any()
    a=z.astype(float)/2**31
    db=20*np.log10(abs(a).max())
    pos=np.argmax(abs(a).max(axis=1))/R
    spec=abs(np.fft.rfft(a,axis=0)).mean(axis=1)
    cen=np.average(np.fft.rfftfreq(N,1/R),weights=spec)
    assert abs(db+3)<.00001 and (abs(pos-peak)<.001 if peak else pos<=.012),(label,pos)
    if revision: assert round(pos*R)==revised[label],(label,pos)
    rows.append([label,N/rate,round(db,6),round(pos*1000,2),round(cen),0,0,0])
    print(label,round(pos*1000,2),round(cen))

for name,d,p,l,h,rev in [
 ('whoosh_curto',.35,.18,400,3000,0),('whoosh_macio',.6,.28,145,1950,0),
 ('whoosh_grande',.9,.4,85,2300,0),('whoosh_reverso',.45,.32,180,3500,1),
 ('swipe_vertical',.5,.22,260,3200,1),('slide_ui',.22,.08,690,4100,0),
 ('bola_estica',.3,.18,210,1150,0),('riser_curto',.8,.766,170,3600,0),
 ('enviar',.35,.12,390,2900,0),('onda_audio',1.2,.4,180,950,0),
 ('risco_traco',.4,.2,850,4700,0)]:
    start(name,d)
    v=t/d
    env=np.where(t<p,ramp(t/p),ramp((d-t)/(d-p)))
    x=air(l,h,rev)
    if name=='whoosh_grande': x+=1.1*osc(B)+.6*osc(B*2)
    if name=='swipe_vertical': x+=.45*noise(N,510,680)
    if name=='bola_estica': x=.36*x+osc(note(24)*(1-.08*np.exp(-t/.09)))+.22*osc(note(31))
    if name=='riser_curto': x=.68*x+sum(.43*osc(note(k))*ramp((v-j*.19)/.36) for j,k in enumerate([12,19,24,31]))
    if name=='enviar': x+=.48*osc(note(38))*(1-v)+.55*osc(note(43))*v
    if name=='onda_audio': x=(.12*x+osc(note(24))+.53*osc(note(31))+.31*osc(note(36)))*(1+.14*np.cos(2*np.pi*5*t))
    if name=='risco_traco': x*=1+.26*np.sin(2*np.pi*(19*t+32*t*t))+.12*noise(N,35,110)
    x*=env**(3 if name=='riser_curto' else 1.5)
    save(.07,.22,p)

for j,(k,d) in enumerate([(36,.14),(40,.13),(43,.12),(24,.25),(31,.25)]):
    start(['pop_suave_1','pop_suave_2','pop_suave_3','pop_grave','bolha'][j],d)
    hit(k,1,d*.17,g=-.17 if j==4 else .10)
    hit(k+12,.19,.009,g=.06)
    tap(.22,440,2150)
    save()
for j,name in enumerate(['tick_'+str(i) for i in range(1,5)]+['tecla_1','tecla_2','tecla_3','tique_contador']):
    key=4<=j<=6
    start(name,[.04,.044,.038,.046,.06,.06,.06,.035][j])
    k=[48,50,52,48,36,38,40,43][j]
    tap(.71,480 if key else 950,3300+j*110,.0025)
    hit(k,.68,.008 if key else .004)
    hit(k-12,.4,.006)
    if key: tap(.095,510,1600,.002,.017)
    save(.023,.15)
for name,d,k,k2,delay in [('clique_ui',.09,40,47,.045),('toggle_on',.18,48,55,.048),
 ('ding_sucesso',.9,43,48,.08),('mensagem_chega',.6,40,43,.095),
 ('cadeado_abre',.3,35,47,.061),('cadeado_fecha',.3,43,31,.032)]:
    start(name,d)
    lock=name.startswith('cadeado')
    tau=.022 if lock else d*.134
    for dt,key,a in [(0,k,1),(delay,k2,.68)]:
        tap(a*(.62 if lock else .2),630,3900,.0024,dt)
        hit(key,a,tau,dt,.012)
        hit(key+12,.16*a,tau*.35,dt)
        if lock:
            hit(key+19,.23*a,.016,dt)
            tap(.14,880,3100,.003,dt+.012)
    save(.12,.38 if d>.4 else .18)
for name,d in [('thump_macio',.3),('bola_quique',.35),('sub_drop',.5),('impacto_revelar',1.4)]:
    start(name,d)
    tap(.48,180,1750,.003)
    if name=='sub_drop':
        f=45+45*(1-t/d)**2
        x+=(osc(f)+.25*osc(2*f))*np.exp(-t/.16)
    else:
        hit(0,1,.22 if d>1 else .061,g=.13)
        hit(12,.72,.055,g=.12)
        hit(24,.39,.018)
        if name=='bola_quique':
            tap(.45,350,2050,.0035)
            hit(19,.49,.033,g=.15)
        if d>1:
            for k in [24,28,31,38,45]: hit(k,.24,.29,.003,0,.021)
    save(.15 if d>1 else .065,.58 if d>1 else .21)
for name,d,k in [('brilho_1',.8,47),('brilho_2',1,40),('anel_pulso',.7,31),('bip_pulso',.25,48)]:
    start(name,d)
    tap(.16,600,2600)
    hit(k,1,d*.174,g=.004,attack=.003)
    hit(k+12,.15,d*.092,g=0)
    if d>.3:
        hit(k+7,.27,d*.22,.009,0,.039)
        hit(k+16,.09,d*.12,.032,0,.024)
    save(.16,.48)
for j,name in enumerate(['cartao_1','cartao_2','pasta_abre']):
    start(name,.3 if j==2 else .18)
    tap(.65,280,2700,.003)
    hit([24,26,31][j],.84,.021)
    hit([43,40,38][j],.32,.009)
    tap(.21,480,2100,.004,.014+j*.004)
    if j==2: x+=.19*air(390,3300)*np.sin(np.pi*t/D)**2
    save(.064,.18)
# Each edited master has a separate noise stream.
for i,(name,p_sample) in enumerate(revised.items()):
    rng=np.random.default_rng(1047+i)
    p=p_sample/R
    d=[.35,.6,.9,.5,.3,.8,.8,1.,.9][i]
    start(name,d)
    c=np.minimum(t/p,1)
    env=np.where(t<p,ramp(c),ramp((d-t)/(d-p)))
    if i<4:
        # Mid band follows motion. The high band opens only around contact.
        low,mid,top,gain=[(430,2250,6100,.47),(190,1480,5800,.31),
                          (210,1360,5000,.41),(540,1900,5950,.35)][i]
        body=air(low,mid,i==3)
        if i==2:
            body+=.68*noise(N,240,640)+.15*osc(B)+.14*osc(2*B)
        if i==3:
            body+=.86*noise(N,850,1170)*ramp(c)
        x=env*(body+gain*env**2*noise(N,mid,top)+.105*env**4*noise(N,4300,top))
        save(.065,.23,p,True)
    elif i==4:
        f=note(24)*2**(7*(.6*c+.4*c*c)/12)
        x=(.19*ramp(t/.015)+.81*env)*(osc(f)+.27*osc(2*f)+.054*osc(3*f)+.009*noise(N,450,1400))
        x*=np.where(t<p,1,ramp((d-t)/(d-p)))
        save(.032,.17,p,True)
    elif i==5:
        shape=(.14*ramp(t/.065)+.86*c**1.6)*ramp((d-t)/.034)
        x=shape*(.73*air(210,5100)+.35*noise(N,520,1580)+
                 sum(.35*osc(note(k))*ramp((c-j*.18)/.24) for j,k in enumerate([12,19,24,31])))
        x*=1+.85*np.exp(-((t-p)/.012)**2)
        save(.055,.22,p,True)
    elif i in (6,7):
        keys=[67,74,62,76,69,79] if i==6 else [64,69,62,72,67,76]
        times=[0,.022,.049,.066,.098,.123] if i==6 else [0,.032,.068,.087,.119,.156]
        for j,(k,dt) in enumerate(zip(keys,times)):
            hit(k,[1,.29,.31,.15,.21,.11][j],d*[.104,.064,.16,.058,.125,.078][j],dt,0,.005 if not j else .013)
        x+=.021*noise(N,3900,7200)*ramp(t/.005)*np.exp(-t/.048)
        save(.072,.39,p,True)
    else:
        for dt,k,a in [(0,43,1),(.08,48,.73)]:
            hit(k,a,.09 if not dt else .147,dt,0,.0048)
            hit(k+12,.23*a,.053,dt,0,.004)
            hit(k+24,.41*a,.035,dt,0,.004)
            tap(.19*a,2300,6100,.004,dt)
        save(.095,.36,p,True)
with (root/'medidas.csv').open('w') as out:
    writer=csv.writer(out)
    writer.writerow(['nome','s','dBFS','pico_ms','centroide_Hz','inicio_LR','fim_LR','DC_LR'])
    writer.writerows(rows)

