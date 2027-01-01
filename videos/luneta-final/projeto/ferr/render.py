#!/usr/bin/env python3
"""render.py <projeto> <saida.mp4> <duracao> [fps=60] [--de Q0 --ate Q1]
Dois navegadores em paralelo, trechos de 5 s, JPEG direto pro ffmpeg, juntos sem recodificar. So imagem: o som entra depois.
Se cair no meio, roda de novo: trecho pronto em <saida>.partes/ e reaproveitado. Mudou a cena? Apaga essa pasta antes."""
import multiprocessing as mp, os, pathlib, shutil, subprocess, sys, time
from base import servir, abrir, jpeg
FF = ['-vf', 'scale=flags=accurate_rnd+full_chroma_int+bicubic,format=gbrpf32le,scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+bicubic,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-threads', '1', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709']
def trabalha(fila, fps, porta, feito):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b, pg = abrir(p, porta)
        while (x := fila.get()) is not None:
            f0, f1, fim = x; tmp = fim + '.tmp.mp4'
            ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', str(fps), '-i', '-', *FF, tmp], stdin=subprocess.PIPE)
            for n in range(f0, f1):
                try: d = pg.evaluate("async t=>{await renderFrame(t);return document.getElementById('c').toDataURL('image/jpeg',.96)}", n / fps)
                except Exception as e: ff.kill(); sys.exit(f'ERRO no quadro {n} ({n / fps:.3f} s): {e}')
                ff.stdin.write(jpeg(d))
                with feito.get_lock(): feito.value += 1
            ff.stdin.close()
            if ff.wait(): sys.exit('ffmpeg falhou')
            os.rename(tmp, fim)
        b.close()
if __name__ == '__main__':
    a = sys.argv[1:]; lim = {}
    for k in ('--de', '--ate'):
        if k in a: i = a.index(k); lim[k] = int(a[i + 1]); del a[i:i + 2]
    proj, out, dur = a[0], os.path.abspath(a[1]), float(a[2]); fps = int(a[3]) if len(a) > 3 else 60
    Q0, Q1 = lim.get('--de', 0), lim.get('--ate', round(dur * fps)); passo = fps * 5; pasta = pathlib.Path(out + '.partes'); pasta.mkdir(exist_ok=True)
    partes = [(x, min(x + passo, Q1), str(pasta / f'{x:06d}-{min(x + passo, Q1):06d}.mp4')) for x in range(Q0, Q1, passo)]
    falta = [x for x in partes if not os.path.exists(x[2])]; N = sum(y - x for x, y, _ in falta)
    porta, ctx = servir(proj), mp.get_context('spawn'); feito = ctx.Value('i', 0); fila = ctx.Queue(); t0 = time.time()
    for x in falta: fila.put(x)
    ps = [ctx.Process(target=trabalha, args=(fila, fps, porta, feito)) for _ in range(2 if falta else 0)]
    for p in ps: fila.put(None); p.start()
    antes = -1
    while any(p.is_alive() for p in ps):
        time.sleep(1)
        if any(p.exitcode for p in ps): [p.terminate() for p in ps]; sys.exit('render falhou: conserta a cena e roda de novo, os trechos prontos ficam')
        if feito.value // 60 != antes: antes = feito.value // 60; print(f'{feito.value}/{N} quadros, {time.time() - t0:.0f} s', flush=True)
    if any(p.exitcode for p in ps): sys.exit('render falhou')
    lista = pasta / 'lista.txt'; lista.write_text(''.join(f"file '{x[2]}'\n" for x in partes))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lista), '-c', 'copy', '-movflags', '+faststart', out], check=True)
    shutil.rmtree(pasta); print('pronto', out)
