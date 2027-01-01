#!/usr/bin/env python3
"""sprites.py <projeto> [nome ...]   Assa objetos 3D (three.js) em sequencias WebP com transparencia.
Le <projeto>/bake/bake.js, que exporta JOBS = {nome: {n: quadros, q?: qualidade .9, setup: async()=>estado, draw: (estado, i, n)=>canvas}}.
Sai em <projeto>/src/sprites/<nome>_000.webp ... e <projeto>/src/sprites/index.json {nome:{n,w,h}}.
A pasta bake/ tem lib/ (three, kit3d) e assets/ dos originais ao lado."""
import base64, functools, http.server, json, pathlib, sys, threading, time
from playwright.sync_api import sync_playwright
from base import CHROME, trava
proj = pathlib.Path(sys.argv[1]).resolve(); bake = proj / 'bake'; out = proj / 'src/sprites'; out.mkdir(parents=True, exist_ok=True); so = sys.argv[2:]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.split('?')[0] == '/':
            b = b'''<!doctype html><meta charset=utf-8><link rel=stylesheet href="lib/base.css"><script type="importmap">{"imports":{"three":"./lib/three.module.js"}}</script><body><script type="module">
try{ const m=await import('./bake.js'); window.J=m.JOBS; await Promise.all([...document.fonts].map(f=>f.load().catch(()=>0))); window.READY=true }catch(e){ window.ERR=String(e.stack||e) }</script>'''
            self.send_response(200); self.send_header('Content-Type', 'text/html'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
        else: super().do_GET()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(bake))); threading.Thread(target=srv.serve_forever, daemon=True).start()
idx = out / 'index.json'; I = json.loads(idx.read_text()) if idx.exists() else {}
trava()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--disable-gpu-compositing', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--force-color-profile=srgb'])
    pg = b.new_page(); pg.on('pageerror', lambda e: print('ERRO', e, flush=True)); pg.on('console', lambda m: m.type == 'error' and print('CONSOLE', m.text, flush=True))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.wait_for_function('window.READY===true||window.ERR', timeout=120000)
    e = pg.evaluate('window.ERR||null')
    if e: sys.exit(e)
    for nome in so or pg.evaluate('Object.keys(J)'):
        t0 = time.time(); n = pg.evaluate("async k=>{window.S=await J[k].setup();return J[k].n}", nome)
        for i in range(n):
            d, w, h = pg.evaluate("async([k,i])=>{const c=await J[k].draw(S,i,J[k].n);return [c.toDataURL('image/webp',J[k].q??.9),c.width,c.height]}", [nome, i])
            (out / f'{nome}_{i:03d}.webp').write_bytes(base64.b64decode(d.split(',')[1]))
        I[nome] = {'n': n, 'w': w, 'h': h}; idx.write_text(json.dumps(I)); print(nome, n, 'quadros', f'{w}x{h}', f'{time.time() - t0:.0f} s', flush=True)
    b.close()
