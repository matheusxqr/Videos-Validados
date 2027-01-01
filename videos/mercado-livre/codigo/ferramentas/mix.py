#!/usr/bin/env python3
"""mix.py <pasta_dos_sons> <cues.json> <musica.wav> <duracao> <mix.wav> [voz.wav]
Voz na frente, musica abaixa sozinha quando ele fala, pico de cada efeito cai no instante do cue. Sai em -14 LUFS, pico -1,5 dB.
cues.json = [{"t": instante do impacto, "sfx": nome sem .wav, "gain_db": -12, "pan": 0}, ...]"""
import json, os, subprocess, sys, tempfile
import numpy as np, scipy.io.wavfile as w
from scipy.signal import lfilter
pasta, cues, mus, dur, sai = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3], float(sys.argv[4]), sys.argv[5]; voz = sys.argv[6] if len(sys.argv) > 6 else None
sr, tmp = 48000, tempfile.mkdtemp(); N = int(dur * sr); db = lambda g: 10 ** (g / 20)
def ler(p):
    s, x = w.read(p); assert s == sr, f'{p} precisa estar em 48 kHz'; x = x.astype(float) / 32768; return np.stack([x, x], 1) if x.ndim == 1 else x
def tam(x): return x[:N] if len(x) >= N else np.vstack([x, np.zeros((N - len(x), 2))])
def lufs(x):
    p = f'{tmp}/m.wav'; w.write(p, sr, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    return float(subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Integrated loudness:')[1].split('I:')[1].split('LUFS')[0])
def nivela(x, alvo):                                                     # mede com folga pra nao estourar
    pico = np.abs(x).max() or 1; y = x / pico * .5; return y * db(alvo - lufs(y))
m = nivela(tam(ler(mus)), -19 if voz else -16); f = int(1.6 * sr); m[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.3
if voz:
    v = nivela(tam(ler(voz)), -15.5); e = np.convolve(np.abs(v).max(1), np.ones(2400) / 2400, 'same'); g = (e > .02).astype(float)
    g = np.maximum.reduce([np.roll(g, s) for s in range(-int(.06 * sr), int(.25 * sr), 1200)]); k = np.exp(-1 / (.07 * sr)); g = lfilter([1 - k], [1, -k], g)
else: v, g = np.zeros((N, 2)), np.zeros(N)
s = np.zeros((N + sr * 3, 2))
for c in cues:
    x = ler(os.path.join(pasta, c['sfx'] + '.wav')); pan = float(c.get('pan') or 0); st = int(c['t'] * sr) - int(np.abs(x).max(1).argmax())
    if st < 0: x, st = x[-st:], 0
    en = min(len(s), st + len(x)); s[st:en] += (x * db(float(c.get('gain_db', -12)) + .5) * np.array([1 - max(0, pan), 1 + min(0, pan)]))[:en - st]
o = v + m * db(-6.5 * g)[:, None] + s[:N] * db(-2.5 * g)[:, None]
w.write(f'{tmp}/mix.wav', sr, (np.clip(o * .5, -1, 1) * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{tmp}/mix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000', '-t', str(dur), sai], check=True)
print(len(cues), 'efeitos; mix em', sai, '| juntar: ffmpeg -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart final.mp4')
