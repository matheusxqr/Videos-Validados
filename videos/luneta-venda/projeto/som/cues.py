# Efeitos do reel: os mesmos sons e volumes da v1, deslocados junto com cada cena. t = pico do som.
import json, os
C = []; c = lambda t, s, g, p=0, e='': C.append(dict(t=round(t, 3), som=s, ganho_db=g, pan=p, evento=e, tipo='', material='', intensidade=1))
# A
c(.13,'whoosh_curto',-12,-.5,'aviao'); c(.27,'pop_suave_3',-14,-.4,'aviao vira bola')
for t,g,p in ((.533,-11,-.3),(.86,-13,-.1),(1.2,-13,.2)): c(t,'bola_quique',g,p,'bola quica')
c(1.38,'tick_2',-20,-.2); c(1.55,'tick_4',-20); c(1.97,'risco_traco',-16,.1,'pincelada'); c(2.5,'swipe_vertical',-10,0,'sai por cima')
# B
c(2.72,'pop_suave_1',-12,-.3,'pilula'); c(2.85,'tick_1',-21,-.1); c(3.12,'slide_ui',-15,.3,'pilula branca'); c(3.22,'tick_3',-21); c(3.80,'pop_suave_2',-14,.35,'bola'); c(3.99,'whoosh_grande',-9,.2,'iris')
# C
c(4.15,'tick_2',-22); c(4.42,'whoosh_macio',-13,-.2,'fileiras'); c(4.62,'tick_1',-21); c(5.25,'tick_3',-21); c(5.58,'tick_4',-20)
# D
c(6.38,'whoosh_reverso',-10,0,'encolhe no simbolo'); c(6.55,'thump_macio',-10)
for t,s,p in ((6.78,'pop_suave_1',0),(6.85,'pop_suave_2',.4),(6.92,'pop_suave_3',.3),(6.98,'pop_suave_1',-.25),(7.05,'pop_suave_2',-.45)): c(t,s,-16,p,'icone orbital')
c(7.18,'tick_4',-21); c(7.4,'brilho_2',-19,.1,'nome luneta')
# E
c(8.83,'whoosh_grande',-9,0,'cobre sobe'); c(9.03,'tick_1',-22); c(9.1,'anel_pulso',-18); c(9.6,'tick_3',-22); c(9.7,'thump_macio',-10,0,'selo carimba'); c(9.76,'ding_sucesso',-13,.2,'check')
# F
c(10.43,'whoosh_reverso',-10,-.25,'encolhe na moeda'); c(10.63,'pop_grave',-10,-.4,'moeda'); c(10.9,'pop_suave_1',-15,.1); c(11.12,'whoosh_curto',-12,.2); c(11.2,'thump_macio',-9,.1,'baixo'); c(11.9,'whoosh_curto',-11,-.3,'sai pela esquerda')
# G
c(12.18,'slide_ui',-12,-.2,'bolinha no trilho')
for i,(t,p) in enumerate(((12.25,-.25),(12.317,-.1),(12.383,0),(12.45,.1),(12.517,.18),(12.583,.24),(12.717,.3),(12.85,.33))): c(t,'tique_contador',-18-i,p,'fantasma freando')
c(12.93,'ding_sucesso',-14,.35,'chegou'); c(13.13,'pop_suave_2',-13,0,'entregue'); c(13.9,'whoosh_grande',-9,.2,'iris')
# H
c(14.08,'tick_2',-21); c(14.25,'anel_pulso',-19); c(14.7,'pop_grave',-13,0,'tile')
for t in (14.78,14.9,15.02,15.14,15.26,15.38,15.5,15.6): c(t+.05,'tique_contador',-17,0,'icone troca')
c(15.82,'impacto_revelar',-9,0,'empresas'); c(15.86,'brilho_1',-17,.15); c(16.4,'whoosh_reverso',-10,0,'encolhe'); c(16.55,'pop_grave',-14)
# I
for i,t in enumerate((16.64,17.54,18.38,19.12)): c(t+.1,'slide_ui',-20,.45,'cartao desliza'); c(t+.2,('cartao_1','cartao_2')[i%2],-12,0,'encaixa'); c(t+.48,('pop_suave_1','pop_suave_2','pop_suave_3','pop_suave_1')[i],-16,.3,'check')
# J
c(20.36,'swipe_vertical',-9,.4,'escuro entra'); c(20.63,'thump_macio',-9,0,'pino crava'); c(20.635,'sub_drop',-15); c(20.7,'anel_pulso',-16); c(20.75,'tick_1',-22)
c(21.6,'whoosh_macio',-9,0,'mapa abre'); c(21.55,'tick_3',-22)
for i,t in enumerate((21.8,21.9,22.0,22.1,22.32,22.42)): c(t,('pop_suave_1','pop_suave_2','pop_suave_3')[i%3],-20,(-.4,.3,.1,-.2,.45,0)[i],'cidade')
c(22.2,'impacto_revelar',-12,0,'Brasil'); c(22.24,'brilho_2',-16,.1); c(22.95,'swipe_vertical',-9,0,'sai por cima')
# K
c(23.14,'tick_1',-21); c(23.5,'pop_suave_1',-13,-.45,'seta'); c(23.54,'pop_suave_3',-13,.45,'seta'); c(23.64,'slide_ui',-12,0,'pilula aperta')
# L
c(24.11,'whoosh_curto',-10,.4,'cartao entra'); c(24.51,'risco_traco',-17,0,'pincelada')
for i in range(4): c(24.58+i*.07,('pop_suave_1','pop_suave_2','pop_suave_3','pop_suave_2')[i],-19,-.3+.2*i,'video no perfil')
c(24.83,'cartao_1',-15,-.1,'botao'); c(25.0,'tick_2',-20,.4); c(25.24,'tick_4',-22); c(25.76,'tick_3',-22); c(26.0,'clique_ui',-5,.05,'toca no link'); c(26.23,'enviar',-10,.2,'mensagem vai'); c(26.58,'mensagem_chega',-10,-.2,'resposta'); c(27.34,'whoosh_curto',-10,.3,'aviao decola'); c(27.64,'whoosh_macio',-11,-.1,'volta ao inicio')
os.chdir(os.path.dirname(os.path.abspath(__file__))); C.sort(key=lambda x: x['t']); json.dump(C, open('cues.json', 'w'), indent=0, ensure_ascii=False); print(len(C), 'efeitos')
F = [(0,3.5,.08),(3.9,6.1,.08),(6.35,8.3,.40),(8.35,10.1,.42),(10.15,10.95,.68),(11.05,12.8,.84),(13.22,15.55,.72),(15.6,19.1,1.02),(19.3,21.4,1.25),(21.6,22.55,1.25),(22.68,23.55,1.35),(23.73,25.07,1.45)]
json.dump(dict(dur=28.0167, saida='mix.wav', voz='../voz/take2.wav', falas=[dict(inicio=a, fim=b, alvo=round(a+o,3)) for a,b,o in F], sfx='sfx_stem.wav', sfx_db=3, sfx_sob_voz_db=-2, musica='../../sfx/musica/serene-view_443.mp3', musica_ini=15.5, musica_lufs=-27, duck_db=-6), open('mix.json','w'), indent=1)
