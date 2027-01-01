# alinhamento forçado letra a letra (wav2vec2 português, local). uso: alinhar.py <take.wav> <tempos.json> <saida.json>
import sys,json,re,subprocess,glob,os,numpy as np,torch,torchaudio
from types import SimpleNamespace as NS
from torchaudio.models.wav2vec2.utils import import_huggingface_model
W,J,S=sys.argv[1:4];torch.set_num_threads(2);R=glob.glob(os.path.expanduser('~/.cache/huggingface/hub/models--jonatasgrosman--wav2vec2-large-xlsr-53-portuguese/snapshots/*/pytorch_model.bin'))[0];R=os.path.dirname(R)
sd=torch.load(R+'/pytorch_model.bin',map_location='cpu',weights_only=True,mmap=True)
sub=lambda p:NS(state_dict=lambda:{k[len(p):]:v for k,v in sd.items() if k.startswith(p)})
class Wav2Vec2ForCTC:config=NS(**json.load(open(R+'/config.json')));lm_head=sub('lm_head.');wav2vec2=NS(**{k:sub(f'wav2vec2.{k}.') for k in('feature_extractor','feature_projection','encoder')})
m=import_huggingface_model(Wav2Vec2ForCTC()).eval();V=json.load(open(R+'/vocab.json'));B=V['<pad>']
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',W,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True,check=True).stdout,'<f4').copy();j=json.load(open(J));P=j['palavras']
F={'2027':'dois mil e vinte e sete','IA':'ia','OpenAI':'oupen eiai','Grok':'grok','Starship':'estarchip','data':'deita','center':'center','print':'print','Gemini':'geminai'}
nor=lambda w:F.get(re.sub(r'[.,:]','',w),re.sub(r'[.,:]','',w)).lower()
def al(e,ws):
    ids=[];dono=[]
    for i,w in enumerate(ws):
        if i:ids.append(V['|']);dono.append(-1)
        for c in w.replace(' ','|'):ids.append(V[c]);dono.append(i)
    a,s=torchaudio.functional.forced_align(e[None],torch.tensor([ids]),blank=B);sp=torchaudio.functional.merge_tokens(a[0],s[0].exp(),blank=B);t={}
    for z,d in zip(sp,dono):
        if d>=0:t.setdefault(d,[z.start,z.end]);t[d][1]=z.end
    return float(s.sum()),t
VAR={'obra':(['parar','obra'],['parar','a','obra']),'nota':(['dá','a','nota'],['dá','nota']),'falha':(['acha','a','falha'],['acha','falha'])}
L={}
for i,p in enumerate(P):L.setdefault(p['linha'],[]).append(i)
for l,I in L.items():
    a=max(0,P[I[0]]['inicio']-.12);b=min(len(x)/16000,P[I[-1]]['fim']+.12);s=x[int(a*16000):int(b*16000)];s=(s-s.mean())/(s.std()+1e-7)
    with torch.inference_mode():e=torch.log_softmax(m(torch.tensor(s)[None])[0][0],-1)
    ws=[nor(P[i]['palavra']) for i in I];q=len(s)/16000/len(e);sc,t=al(e,ws);g=''.join({v:k for k,v in V.items()}[int(k)] for k in torch.unique_consecutive(e.argmax(-1)) if int(k)!=B);print(l,'ouviu:',g.replace('|',' '))
    for d,i in enumerate(I):P[i]['ctc']=[round(a+t[d][0]*q,3),round(a+t[d][1]*q,3)]
    for k,(u,v) in VAR.items():
        for n in range(len(ws)):
            if ws[n:n+len(u)]==u:print('   ',k,'texto certo',round(sc,2),'| variante',' '.join(v),round(al(e,ws[:n]+v+ws[n+len(u):])[0],2))
json.dump(j,open(S,'w'),ensure_ascii=False)
