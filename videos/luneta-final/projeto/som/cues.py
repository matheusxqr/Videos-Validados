# Sons da versao final. O pico de cada som cai em t (contato, clique ou meio do movimento).
import json
C = []
def s(t, som, g, pan=0, ev=''): C.append(dict(t=round(t, 3), som=som, ganho_db=g, pan=pan, evento=ev))
a, b = 'texto_sobe_1', 'texto_sobe_2'
# 1. abertura
s(.62, 'varredura_suave_1', -14); s(1.2, a, -17, -.15); s(1.96, 'varredura_suave_2', -14); s(2.12, 'grave_chegada', -13); s(2.42, b, -17, .1)
s(2.84, 'clique_mouse_1', -10, -.15); s(3.12, 'selecao_arrasta', -14); s(3.38, 'clique_mouse_2', -13, .2); s(3.68, 'whoosh_curto', -21, .4, 'mouse vai embora')
# 2. o jeito antigo
s(3.86, 'whoosh_grande', -14, 0, 'noite sobe'); s(4.2, 'grave_chegada', -15, 0, 'video pousa'); s(5.5, 'janela_abre', -13, 0, 'janela do editor'); s(5.86, 'cartao_1', -17, 0, 'janela assenta')
s(6.7, 'brilho_1', -17, .1, 'video ganha cor'); s(7.2, 'mensagem_chega', -13, 0, 'alerta desce'); s(8.27, 'clique_mouse_1', -9, .2, 'clica em chamar'); s(8.5, 'varredura_suave_1', -14, .1, 'editor sai'); s(8.84, 'cartao_2', -15, 0, 'orcamento entra')
for i in range(12): s(8.98 + i * .073, 'tique_contador', -24 + i * .35, (-1) ** i * .15, 'digitos rolando')
for i, t in enumerate([9.94, 10.04, 10.14]): s(t, f'tecla_{i + 1}', -13, -.2 + i * .15, 'letra trava')
s(10.26, 'cadeado_fecha', -8, .15, 'caro'); s(10.26, 'sub_drop', -13, 0, 'caro')
s(10.6, 'varredura_suave_2', -13, 0, 'troca pro calendario');
for i, t in enumerate([11.0, 11.5, 12.0]): s(t, ('pop_suave_3', 'pop_suave_2', 'pop_suave_1')[i], -13, .1, 'prazo escorrega')
s(12.49, 'pop_grave', -9, .1, 'fora do prazo')
for i, t in enumerate([13.24, 13.48, 13.73]): s(t, ('notificacao_macia', 'mensagem_chega', 'notificacao_macia')[i], -13 + i, (-.2, .2, 0)[i], 'notificacao cai')
s(14.92, 'riser_curto', -17, 0, 'sobe pra virada'); s(15.12, 'whoosh_grande', -9, 0, 'cortina de luz'); s(15.24, 'impacto_revelar', -10, 0, 'acabaram')
# 4. o jeito novo
s(16.86, 'swipe_vertical', -15, 0, 'vitrine sobe'); s(17.95, 'slide_ui', -11, .25, 'vitrine gira'); s(18.02, 'cartao_1', -14, .1, 'encaixa')
s(18.76, 'whoosh_macio', -18, 0, 'sai a vitrine'); s(19.86, 'slide_ui', -16, 0, 'cartao desce'); s(20.18, 'pilula_encaixa', -10, 0, 'cartao no bolso'); s(20.18, 'cartao_2', -13, 0, 'cartao no bolso')
s(20.88, 'whoosh_curto', -19, -.1, 'atividade entra'); s(21.3, 'tick_1', -15, -.3, 'edicao ok'); s(21.64, 'tick_3', -14, 0, 'revisao ok'); s(21.94, 'ding_sucesso', -12, .25, 'entregue')
# 5. provas
s(22.62, 'whoosh_reverso', -14, 0, 'icone vira a tela')
for i in range(11): s(22.92 + .9 * (1 - (1 - i / 11) ** .5), 'tique_contador', -22, (-1) ** i * .2, 'numero sobe')
s(23.72, 'contador_fim', -12, 0, 'trava em 50')
for i in range(6): s(24.42 + i * .055, ('tick_4', 'tick_2')[i % 2], -19 + i * .4, -.4 + i * .16, 'onda acende')
s(25.38, 'swipe_vertical', -10, 0, 'chicote'); s(25.95, 'whoosh_macio', -13, 0, 'camera recua'); s(26.46, 'sub_drop', -13, 0, 'parede completa')
s(27.62, 'swipe_vertical', -11, .1, 'chicote')
for i in range(9): s(27.98 + 1.28 * (i / 9) ** 1.7, 'tick_2', -20 + i * .5, 0, 'seletor gira')
s(29.35, 'toggle_on', -9, .1, 'estilo escolhido'); s(31.06, 'whoosh_grande', -13, 0, 'folha desce')
s(31.35, 'risco_traco', -14, -.2, 'desenha'); s(31.8, 'risco_traco', -16, .2, 'desenha')
for i in range(8): s(31.2 + i * .13, 'tick_3', -23, -.35 + i * .09, 'ancora')
s(33.05, 'brilho_2', -13, 0, 'ganha cor')
s(33.86, 'whoosh_macio', -12, 0, 'tudo sobe')
# 6. marca (silencio antes) e chamada
s(34.76, 'grave_chegada', -6); s(34.9, 'brilho_1', -19); s(36.5, a, -17); s(36.78, b, -17, .1); s(37.0, 'clique_mouse_1', -11, -.25); s(37.44, 'selecao_arrasta', -13); s(37.88, 'clique_mouse_2', -13, .25); s(38.2, 'whoosh_curto', -21, .4, 'mouse vai embora')
s(38.68, 'varredura_suave_1', -13); s(38.98, 'pilula_encaixa', -12); s(39.2, a, -18, -.1); s(40.22, 'clique_mouse_1', -9); s(40.3, 'enviar', -17, .15); s(40.68, b, -19); s(41.42, 'clique_mouse_2', -10, .15); s(41.5, 'risco_traco', -20, .1); s(41.8, 'whoosh_curto', -20, .4, 'mouse vai embora')
# 7. assinatura
s(42.1, 'swipe_vertical', -14, 0, 'chamada sobe'); s(42.32, 'impacto_revelar', -14, 0, 'icone chega'); s(42.7, 'brilho_2', -17, .1, 'nome')
json.dump(sorted(C, key=lambda c: c['t']), open('cues.json', 'w'), indent=0); print(len(C), 'efeitos')
F = [[0,2.62,.2],[3.46,9.65,4.35],[9.82,12.26,10.89],[12.87,14.92,13.85],[15.55,17.15,16.9],[17.26,18.95,18.81],[19.1,20.4,20.9],[21.12,23.05,23.02],[23.42,24.7,25.62],[25.22,28.14,27.72],[28.36,30.55,31.11],[31.17,34.96,34.57],[35.38,37.95,39.13]]
json.dump(dict(dur=44.6, saida='mix.wav', voz='take1.wav', falas=[dict(inicio=x, fim=y, alvo=z) for x, y, z in F], sfx='sfx_stem.wav', sfx_db=2, sfx_sob_voz_db=-2, musica='musica-2-your-breath.mp3', musica_ini=0, musica_lufs=-24, duck_db=-5, musica_muda=[[33.6, 34.55]]), open('mix.json', 'w'), indent=1)
