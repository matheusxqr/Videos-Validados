#!/usr/bin/env python3
"""render.py <projeto> <saida.mp4> <duracao> [fps=60] [--job ID]
Dois navegadores em paralelo, cada um com metade do video, JPEG direto pro ffmpeg, juntos sem recodificar. So imagem: o som entra depois.
Com --job, manda progresso e quadros pro painel pelo jeans-job."""
import multiprocessing as mp, os, subprocess, sys, tempfile, time
from base import servir, abrir, jpeg, trava
def parte(i, f0, f1, fps, out, porta, feito, job):
    from playwright.sync_api import sync_playwright
    tmp, fim = f'{out}.parte{i}.tmp.mp4', f'{out}.parte{i}.mp4'
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', str(fps), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-threads', '1',
                           '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', tmp], stdin=subprocess.PIPE)
    with sync_playwright() as p:
        b, pg = abrir(p, porta)
        for n in range(f0, f1):
            d = jpeg(pg.evaluate("async t=>{await renderFrame(t);return document.getElementById('c').toDataURL('image/jpeg',.94)}", n / fps))
            ff.stdin.write(d)
            with feito.get_lock(): feito.value += 1
            if job and (n - f0) % (fps * 2) == 0:
                q = os.path.join(tempfile.gettempdir(), f'{job}-{n}.jpg'); open(q, 'wb').write(d)
                subprocess.run(['jeans-job', job, 'quadro', q, f'{n / fps:.2f}'], check=False); os.remove(q)
        b.close()
    ff.stdin.close()
    if ff.wait(): sys.exit(1)
    os.rename(tmp, fim)
if __name__ == '__main__':
    trava()
    a = sys.argv[1:]; job = None
    if '--job' in a: i = a.index('--job'); job = a[i + 1]; del a[i:i + 2]
    proj, out, dur = a[0], os.path.abspath(a[1]), float(a[2]); fps = int(a[3]) if len(a) > 3 else 60
    porta, N, ctx = servir(proj), round(dur * fps), mp.get_context('spawn'); feito = ctx.Value('i', 0); t0 = time.time()
    ps = [ctx.Process(target=parte, args=(i, x, y, fps, out, porta, feito, job)) for i, (x, y) in enumerate([(0, N // 2), (N // 2, N)])]
    [p.start() for p in ps]; antes = -1
    while any(p.is_alive() for p in ps):
        time.sleep(3)
        if feito.value != antes:
            antes = feito.value; print(f'{antes}/{N} quadros, {time.time() - t0:.0f} s', flush=True)
            if job: subprocess.run(['jeans-job', job, 'progresso', str(antes), str(N)], check=False)
    if any(p.exitcode for p in ps): sys.exit('render falhou')
    lista = out + '.txt'; open(lista, 'w').write(''.join(f"file '{out}.parte{i}.mp4'\n" for i in range(2)))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', '-movflags', '+faststart', out], check=True)
    for f in [lista, *(f'{out}.parte{i}.mp4' for i in range(2))]: os.remove(f)
    print('pronto', out)
