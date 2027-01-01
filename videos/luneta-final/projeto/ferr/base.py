"""Servidor local + navegador, usado por shot.py, check.py e render.py. O projeto tem src/video.html com renderFrame(t) e READY."""
import base64, functools, http.server, os, pathlib, sys, threading
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
FLAGS = ['--no-sandbox', '--disable-gpu', '--disable-background-networking', '--disable-component-update']
class Quieto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def servir(projeto):
    src = pathlib.Path(projeto).resolve() / 'src'
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quieto, directory=str(src)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv.server_port
def abrir(p, porta, w=1080, h=1920):
    b = p.chromium.launch(executable_path=CHROME, args=FLAGS)
    pg = b.new_page(viewport={'width': w, 'height': h})
    erros = []; pg.on('pageerror', lambda e: (erros.append(str(e)), print('ERRO NA PAGINA', e, flush=True)))
    pg.goto(f'http://127.0.0.1:{porta}/video.html')
    if erros: sys.exit('parei: erro de codigo ao carregar a pagina')
    pg.wait_for_function('window.READY===true||window.ERR', timeout=40000)
    erro = pg.evaluate('window.ERR||null')
    if erro: sys.exit(erro)
    return b, pg
def jpeg(d): return base64.b64decode(d.split(',')[1])
