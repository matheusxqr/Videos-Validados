#!/usr/bin/env python3
"""compara.py <projeto> <original.mp4> <saida.jpg> t1 t2 ...   original em cima, recriado embaixo, nos mesmos instantes."""
import io, pathlib, subprocess, sys
from PIL import Image, ImageDraw
proj, ref, out, *ts = sys.argv[1:]; proj = pathlib.Path(proj)
subprocess.run([sys.executable, str(pathlib.Path(__file__).with_name('shot.py')), str(proj), *ts], check=True)
cols = min(len(ts), 8); W = min(330, 1900 // cols); H = W * 16 // 9; lin = -(-len(ts) // cols); im = Image.new('RGB', (cols * (W + 4), lin * (2 * H + 24)), '#f0f')
for i, t in enumerate(ts):
    q = subprocess.run(['ffmpeg', '-v', 'error', '-ss', t, '-i', ref, '-frames:v', '1', '-f', 'image2pipe', '-vf', 'scale=flags=accurate_rnd+full_chroma_int', '-c:v', 'png', '-'], capture_output=True, check=True).stdout
    x, y = i % cols * (W + 4), i // cols * (2 * H + 24)
    im.paste(Image.open(io.BytesIO(q)).convert('RGB').resize((W, H)), (x, y + 14)); im.paste(Image.open(proj / f'frames/{float(t):g}.jpg').resize((W, H)), (x, y + 16 + H)); ImageDraw.Draw(im).text((x + 3, y + 1), t, fill='white')
im.save(out, quality=88); print(out)
