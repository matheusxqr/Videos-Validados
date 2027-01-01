# folha.py SAIDA.png [p ...] : folha de amostra (claro + escuro); mais de um p gera SAIDA_p.png. Rodar dentro de flock /tmp/apple-pesado.lock
import sys, pathlib
from playwright.sync_api import sync_playwright
d = pathlib.Path(__file__).resolve().parent; saida = sys.argv[1]; ps = [float(v) for v in sys.argv[2:]] or [1]
html = f"""<meta charset=utf-8><style>@font-face{{font-family:Inter;src:url('{(d/'fontes/Inter-opsz-wght.ttf').as_uri()}');font-weight:100 900}}body{{margin:0}}canvas{{display:block}}</style>
<canvas id=c width=3000 height=4060></canvas><script src="{(d/'componentes.js').as_uri()}"></script><script src="{(d/'amostra.js').as_uri()}"></script>
<script>window.pronto=(async p=>{{await Promise.all([450,500,600].map(w=>document.fonts.load(w+' 40px Inter')));const x=c.getContext('2d'),C=Componentes,S=Amostra;
['luneta','lunetaEscuro'].forEach((n,i)=>{{const T=C.tema(n,{{fonte:'Inter'}});S.desenha(x,C,T,i*1500,0,p);S.desenha2(x,C,T,i*1500,2640,p)}});return document.fonts.check('600 40px Inter')}})</script>"""
tmp = pathlib.Path('/tmp/hig18/folha18.html'); tmp.parent.mkdir(exist_ok=True); tmp.write_text(html)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
    g = b.new_page(viewport={'width': 3000, 'height': 4060}); g.on('pageerror', lambda e: print('ERRO', e))
    g.goto(tmp.as_uri())
    for p in ps:
        print('p', p, 'fonte', g.evaluate('p => pronto(p)', p)); g.locator('canvas').screenshot(path=saida if len(ps) == 1 else saida.replace('.png', f'_{p}.png'))
    b.close()
