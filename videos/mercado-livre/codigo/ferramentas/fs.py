import re,glob,subprocess,os
want={'235807':'caixa_abre','364740':'papelao_abre','575290':'caixa_baque','346169':'caixa_cai','827464':'dingdong','442280':'dingdong2','716928':'sacola_papel','669920':'canetao','277312':'lapis','761665':'rabisco','391699':'luz','395125':'luminaria','370814':'dedo','323747':'caneta','521854':'camera','540080':'chapa','879804':'sino_loja','500283':'caixa_cai2'}
H=''.join(open(f).read() for f in glob.glob('/tmp/fs/*.html')); out=[]
for i,n in want.items():
    m=re.search(r'data-mp3="(https://cdn\.freesound\.org/previews/\d+/%s_\d+)-lq\.mp3"'%i,H)
    if not m: print('sem',n);continue
    t=re.search(r'data-title="([^"]*)"',H[max(0,m.start()-1500):m.start()+1500]);a=re.search(r'href="/people/([^/"]+)/sounds/%s/'%i,H)
    subprocess.run(['curl','-s','-A','Mozilla/5.0','-o',f'{n}.mp3',m[1]+'-hq.mp3'])
    out.append(f"| {n} | {a and a[1]} | https://freesound.org/s/{i}/ | CC0 1.0 |")
open('creditos.txt','w').write('\n'.join(out)+'\n');print('\n'.join(out))
