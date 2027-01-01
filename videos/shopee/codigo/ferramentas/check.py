#!/usr/bin/env python3
"""check.py <projeto> <duracao> [fps=10] [minimo=0.6]
Acha meio segundo parado, batida (0,5 s) sem movimento, salto de um quadro so e quadro lento, sem renderizar o video."""
import base64, sys
import numpy as np
from playwright.sync_api import sync_playwright
from base import servir, abrir
proj, dur = sys.argv[1], float(sys.argv[2]); fps = float(sys.argv[3]) if len(sys.argv) > 3 else 10; thr = float(sys.argv[4]) if len(sys.argv) > 4 else .6
F, D = [], []
with sync_playwright() as p:
    b, pg = abrir(p, servir(proj))
    for i in range(int(dur * fps)):
        ms, d = pg.evaluate("""async t=>{const c=document.getElementById('c'),a=performance.now();await renderFrame(t);c.getContext('2d').getImageData(0,0,1,1);const ms=performance.now()-a;
          const s=window._s??=Object.assign(document.createElement('canvas'),{width:135,height:240}),g=s.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0,135,240);
          const p=g.getImageData(0,0,135,240).data;let o='';for(let i=0;i<p.length;i+=4)o+=String.fromCharCode((p[i]*3+p[i+1]*5+p[i+2]*2)/10);return [ms,btoa(o)]}""", i / fps)
        F.append(np.frombuffer(base64.b64decode(d), np.uint8).astype(float)); D.append(ms)
    b.close()
d = np.abs(np.diff(np.array(F), axis=0)); m = d.mean(1); act = (d > 12).mean(1) * 100; w = int(round(fps / 2))
salto = [i / fps for i in range(1, len(m) - 1) if m[i] > 4 and m[i] > 2.6 * max(m[i - 1], m[i + 1])]
parado = [i / fps for i in range(len(m) - w + 1) if m[i:i + w].max() < thr]
fraca = [k / 2 for k in range(int(dur * 2)) if act[max(0, int(k * w - .1 * fps)):int(k * w + .3 * fps) + 1].max(initial=0) < 1]
print('desenho: media %.0f ms, pior %.0f ms em %.2f s' % (np.mean(D), max(D), np.argmax(D) / fps))
print('meio segundo parado:', parado or 'nenhum'); print('batida sem movimento:', fraca or 'nenhuma'); print('salto de um quadro:', salto or 'nenhum')
