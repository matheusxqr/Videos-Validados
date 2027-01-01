# Sons do video 2. O PICO de cada som cai em t (meio do movimento, contato ou clique). 1 a 2 por segundo.
import json
C=[]
def s(t,som,g,pan=0): C.append(dict(t=round(t,3),som=som,ganho_db=g,pan=pan))
a,b='texto_sobe_1','texto_sobe_2'
# gancho
s(.62,'varredura_suave_1',-14,0); s(1.2,a,-17,-.15); s(1.96,'varredura_suave_2',-14); s(2.12,'grave_chegada',-13); s(2.42,b,-17,.1)
s(2.84,'clique_mouse_1',-10,-.15); s(3.12,'selecao_arrasta',-14,0); s(3.38,'clique_mouse_2',-13,.2)
# conversa
s(4.0,'varredura_suave_1',-12); s(4.3,'cartao_chega_2',-13,.15); s(5.1,'enviar',-15,.2); s(6.78,'palavra_toque_1',-17,-.2); s(7.6,a,-19)
s(9.2,'notificacao_macia',-13,-.2); s(10.44,'cartao_chega_1',-16,-.15); s(11.28,'cartao_chega_2',-15,-.15); s(12.04,'notificacao_macia',-12,-.15)
s(13.62,'janela_abre',-14); s(14.2,'clique_mouse_1',-11,.2); s(14.38,'slide_ui',-16,.1); s(14.56,'pilula_encaixa',-15,.25); s(14.78,'varredura_suave_2',-13,-.1); s(14.98,'pasta_abre' if 0 else 'pop_grave',-13); s(15.12,b,-17)
# clipe em tela cheia
s(15.68,'whoosh_grande',-10); s(15.9,'grave_chegada',-9); s(16.74,'swipe_vertical',-14); s(17.26,'varredura_suave_1',-14); s(17.7,'palavra_toque_2',-16); s(17.92,'swipe_vertical',-18,.1)
s(18.62,'varredura_suave_2',-13,-.15); s(18.82,'cartao_chega_1',-14); s(19.16,'clique_mouse_1',-11,.25)
for i in range(6): s(19.24+i*.075,f'tique_contador_{i%3+1}',-21+i*.4,.25-i*.09)
s(19.84,'clique_mouse_2',-14,-.1); s(20.52,'janela_abre',-15); s(21.02,a,-18); s(21.2,'ding_sucesso',-14,.2)
# provas
s(21.94,'varredura_suave_2',-14)
for i in range(7): s(22.3+.72*(1-(1-i/7)**.5),f'tique_contador_{i%3+1}',-20,(-1)**i*.15)
s(23.2,'contador_fim',-12); s(24.56,'swipe_vertical',-15,0)
for i in range(6): s(24.8+i*.14,f'tique_contador_{i%3+1}',-20,(-1)**i*.15)
s(25.86,'contador_fim',-12); s(26.76,'swipe_vertical',-15,.1)
for i in range(7): s(27.0+.86*(i/7)**1.3,f'tique_contador_{(i+1)%3+1}',-19,-.1)
s(27.98,'pilula_encaixa',-12,-.1); s(30.06,'swipe_vertical',-15,0)
for i in range(6): s(30.34+i*.1,('tick_2','tick_3')[i%2],-20,-.25+i*.1)
s(31.02,'contador_fim',-13); s(32.4,'varredura_suave_1',-13); s(33.05,'cartao_chega_2',-14); s(33.8,'whoosh_macio',-13)
# marca (silencio antes)
s(34.76,'grave_chegada',-6); s(34.9,'brilho_1',-19); s(36.5,a,-17); s(36.78,b,-17,.1); s(37.0,'clique_mouse_1',-11,-.25); s(37.44,'selecao_arrasta',-13); s(37.88,'clique_mouse_2',-13,.25)
s(38.68,'varredura_suave_1',-13); s(38.98,'pilula_encaixa',-12); s(39.2,a,-18,-.1); s(40.22,'clique_mouse_1',-9); s(40.3,'enviar',-17,.15); s(40.68,b,-19); s(41.42,'clique_mouse_2',-10,.15); s(41.5,'risco_traco',-20,.1); s(41.95,'grave_chegada',-14)
json.dump(sorted(C,key=lambda c:c['t']),open('cues.json','w'),indent=0); print(len(C),'efeitos')
F=[[0,2.62,.2],[3.46,12.30,4.01],[12.87,14.95,13.62],[15.55,20.42,16.8],[21.12,23.05,22.67],[23.42,24.68,25.17],[25.22,28.18,27.17],[28.47,30.56,30.52],[31.17,34.96,34.57],[35.38,37.95,39.13]]
json.dump(dict(dur=45,saida='mix.wav',voz='take1.wav',falas=[dict(inicio=x,fim=y,alvo=z) for x,y,z in F],sfx='sfx_stem.wav',sfx_db=2,sfx_sob_voz_db=-2,musica='musica-2-your-breath.mp3',musica_ini=0,musica_lufs=-24,duck_db=-5,musica_muda=[[33.6,34.55]]),open('mix.json','w'),indent=1)
