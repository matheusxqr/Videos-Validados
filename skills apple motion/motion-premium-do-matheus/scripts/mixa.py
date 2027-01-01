#!/usr/bin/env python3
"""mixa.py config.json   voz + efeitos + musica -> mix.wav 48 kHz, -14 LUFS, pico abaixo de -1 dB.
config: {"dur": 59.88, "saida": "mix.wav", "voz": "voz.wav",
 "falas": [{"inicio": 0.1, "fim": 2.3, "alvo": 0.0}, ...],   inicio/fim no arquivo de voz, alvo no video (vazio = voz como esta)
 "sfx": "sfx_stem.wav", "sfx_db": 3, "sfx_sob_voz_db": -2,
 "musica": "trilha.mp3", "musica_ini": 0, "musica_lufs": -27, "duck_db": -6, "musica_muda": [[36.95, 40.2]]}
Fala que passaria da proxima comeca um pouco antes; nunca acelera a voz. "voz", "sfx" e "musica" sao opcionais."""
import json, os, subprocess, sys
import numpy as np, scipy.io.wavfile as WV
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import lfilter
R = 48000; C = json.load(open(sys.argv[1])); os.chdir(os.path.dirname(os.path.abspath(sys.argv[1]))); D = C['dur']; N = round(R * D); t = np.arange(N) / R
db = lambda g: 10 ** (np.asarray(g) / 20); r = lambda a, b: np.clip((t - a) / (b - a), 0, 1)
def le(p, af='anull', ss=0):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(ss), '-i', p, '-af', af, '-ac', '2', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, 2).astype(float)
def cabe(x): x = x[:N]; return np.vstack([x, np.zeros((N - len(x), 2))])
def med(x):
    s = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(R), '-ac', '2', '-i', '-', '-af', 'ebur128=peak=true', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode().split('Summary:')[1]
    return float(s.split('I:')[1].split('LUFS')[0]), float(s.split('Peak:')[1].split('dBFS')[0])
voz = np.zeros((N, 2))
if C.get('voz'):
    v = le(C['voz'], 'highpass=f=65,equalizer=f=140:t=q:w=1:g=2.5,equalizer=f=3500:t=q:w=1:g=2,acompressor=threshold=-22dB:ratio=3:attack=8:release=120:makeup=1'); F = C.get('falas') or []
    if not F: voz = cabe(v)
    else:
        env = np.convolve(np.abs(v).max(1), np.ones(480) / 480, 'same')
        def corta(a, b): i, j = max(0, int(a * R)), int(b * R); return i + int(env[i:max(j, i + 480)].argmin())
        cort = [0] + [corta(F[i]['fim'] - .05, F[i + 1]['inicio'] + .05) for i in range(len(F) - 1)] + [len(v)]
        ini = [f['alvo'] for f in F]; dur = [f['fim'] - f['inicio'] for f in F]
        for i in range(len(F) - 1, -1, -1): ini[i] = min(ini[i], (ini[i + 1] if i < len(F) - 1 else D - .1) - .1 - dur[i])
        for i, f in enumerate(F):
            c = v[cort[i]:cort[i + 1]].copy(); k = min(384, len(c) // 2); c[:k] *= np.linspace(0, 1, k)[:, None]; c[-k:] *= np.linspace(1, 0, k)[:, None]
            p = int((ini[i] - (f['inicio'] - cort[i] / R)) * R)
            if p < 0: c, p = c[-p:], 0
            c = c[:N - p]; voz[p:p + len(c)] += c; print(f"fala {i + 1}: {ini[i]:.2f} a {ini[i] + dur[i]:.2f} s ({ini[i] - f['alvo']:+.2f})")
            if ini[i] < f['alvo'] - .3: print('  AVISO: adiantou mais de 0,3 s. Encurte o texto ou aumente a cena.')
    voz *= db(-15.5 - med(voz)[0])
e = np.convolve(np.abs(voz).max(1), np.ones(2400) / 2400, 'same'); g = (e > .02).astype(float)
g = np.maximum.reduce([np.roll(g, s) for s in range(-int(.06 * R), int(.25 * R), 1200)]); k = np.exp(-1 / (.07 * R)); g = lfilter([1 - k], [1, -k], g)
o = voz.copy()
if C.get('sfx'): o += cabe(le(C['sfx'])) * db(C.get('sfx_db', 3) + C.get('sfx_sob_voz_db', -2) * g)[:, None]
if C.get('musica'):
    m = cabe(le(C['musica'], ss=C.get('musica_ini', 0))); m *= db(C.get('musica_lufs', -27) - med(m)[0]); a = r(0, .25) * (1 - r(D - .5, D - .02))
    for x, y in C.get('musica_muda', []): a = a * (1 - r(x, x + .4) + r(y, y + .3))
    o += m * (a * db(C.get('duck_db', -6) * g))[:, None]
n = 2 * int(.004 * R) + 1  # limitador com antecipacao de 4 ms
for _ in range(3):
    o2 = o * db(C.get('lufs', -14) - med(o)[0]); lim = uniform_filter1d(minimum_filter1d(np.minimum(1, db(-2.4) / np.maximum(np.abs(o2).max(1), 1e-9)), n), n); o = o2 * lim[:, None]
s = C.get('saida', 'mix.wav'); WV.write(s, R, np.rint(np.clip(o, -1, 1) * 32767).astype(np.int16)); print(s, 'LUFS e pico:', med(o), '| reducao maxima do limitador %.1f dB' % (20 * np.log10(lim.min())))
