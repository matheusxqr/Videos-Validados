#!/usr/bin/env python3
"""shot.py <projeto> 1.5 3.6 ... [--sheet folha.jpg]  -> <projeto>/frames/<t>.jpg e o tempo de desenho de cada um.
shot.py <projeto> --strip inicio passo quantos --sheet tira.jpg  -> quadros seguidos, pra julgar fluidez."""
import pathlib, subprocess, sys
from playwright.sync_api import sync_playwright
from base import servir, abrir, jpeg
a = sys.argv[1:]; proj = pathlib.Path(a.pop(0)); folha = None
if '--sheet' in a: i = a.index('--sheet'); folha = a[i + 1]; del a[i:i + 2]
if '--strip' in a: i = a.index('--strip'); t0, dt, n = float(a[i + 1]), float(a[i + 2]), int(a[i + 3]); a = [f'{t0 + k * dt:.4g}' for k in range(n)]
ts = [float(x) for x in a] or [1.5]; out = proj / 'frames'; out.mkdir(exist_ok=True); arqs, tot = [], 0
with sync_playwright() as p:
    b, pg = abrir(p, servir(proj))
    for t in ts:
        ms, d = pg.evaluate("""async t=>{const c=document.getElementById('c'),a=performance.now();await renderFrame(t);c.getContext('2d').getImageData(0,0,1,1);const ms=performance.now()-a;return [ms,c.toDataURL('image/jpeg',.92)]}""", t)
        f = out / f'{t:g}.jpg'; f.write_bytes(jpeg(d)); arqs.append(str(f)); tot += ms; print(f'{t:7.3f}s  {ms:6.1f} ms')
    b.close()
print(f'media {tot / len(ts):.1f} ms')
if folha: subprocess.run(['montage', '-label', '%t', *arqs, '-tile', f'{min(len(arqs), 6)}x', '-geometry', '360x640+4+4', folha], check=True)
