"""Servidor local + navegador, usado por shot.py, check.py e render.py. O projeto tem src/video.html com renderFrame(t) e READY."""
import base64, fcntl, functools, http.server, os, pathlib, sys, threading
CHROME = '/usr/bin/google-chrome'
FLAGS = ['--no-sandbox', '--disable-gpu', '--disable-background-networking', '--disable-component-update']
class Quieto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def servir(projeto):
    src = pathlib.Path(projeto).resolve() / 'src'
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quieto, directory=str(src)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv.server_port
_tr = None
def trava():
    """So um navegador pesado por vez na VPS: espera a vez. Solta sozinho quando o processo acaba."""
    global _tr
    if _tr or os.environ.get('JEANS_TRAVA'): return
    _tr = open('/tmp/jeans-v2-chrome.lock', 'w'); fcntl.flock(_tr, fcntl.LOCK_EX); os.environ['JEANS_TRAVA'] = '1'
def abrir(p, porta, w=1080, h=1920):
    trava()
    b = p.chromium.launch(executable_path=CHROME, args=FLAGS)
    pg = b.new_page(viewport={'width': w, 'height': h})
    pg.on('pageerror', lambda e: print('ERRO NA PAGINA', e, flush=True))
    pg.goto(f'http://127.0.0.1:{porta}/video.html')
    pg.wait_for_function('window.READY===true||window.ERR', timeout=120000)
    erro = pg.evaluate('window.ERR||null')
    if erro: sys.exit(erro)
    return b, pg
def jpeg(d): return base64.b64decode(d.split(',')[1])
