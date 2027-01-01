#!/usr/bin/env python3
"""mix2.py <pasta_sons> <cues.json> <musica.wav> <dur> <mix.wav>
A musica conduz. Cada efeito e nivelado pela energia da propria musica no instante em que toca, entao nunca salta acima dela.
cue: {"t": instante do impacto, "sfx": nome, "rel": dB em relacao a musica ali (padrao -5, teto 0), "pan": 0, "de": s, "ate": s (recorte do arquivo), "ataque": s (qual ponto do arquivo cai em t; padrao = pico), "agudo": corte de agudos em Hz}
O pico cai 12 ms depois de t. Sai em -14 LUFS e pico real ate -1,5 dB. Lista quanto cada efeito ficou abaixo da musica."""
import json, os, subprocess, sys, tempfile
import numpy as np, scipy.io.wavfile as w
from scipy.signal import butter, sosfiltfilt, resample_poly
pasta, cues, mus, dur, sai = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3], float(sys.argv[4]), sys.argv[5]
sr, N = 48000, int(float(sys.argv[4]) * 48000); db = lambda g: 10 ** (g / 20); tmp = tempfile.mkdtemp()
def ler(p):
    s, x = w.read(p); assert s == sr, p; x = x.astype(float) / 32768; return np.stack([x, x], 1) if x.ndim == 1 else x
def K(x): return sosfiltfilt(butter(2, 250, 'high', fs=sr, output='sos'), x, axis=0)      # onde o ouvido percebe o efeito: sem o grave da musica
def rms(x, s=.05):
    k = int(s * sr); return np.sqrt(np.convolve((K(x) ** 2).mean(1), np.ones(k) / k, 'same'))
def lufs(x):
    p = f'{tmp}/m.wav'; w.write(p, sr, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[1]
    return float(e.split('I:')[1].split('LUFS')[0]), float(e.split('Peak:')[1].split('dBFS')[0])
NB = int(.1 * sr); WN = np.hanning(NB); FQ = np.fft.rfftfreq(NB, 1 / sr); FC = 200 * 2 ** (np.arange(18) / 3)
def bandas(x): e = np.abs(np.fft.rfft(x.mean(1) * WN)) ** 2; return np.array([e[(FQ >= c / 2 ** (1 / 6)) & (FQ < c * 2 ** (1 / 6))].sum() + 1e-12 for c in FC])
def contraste(x, pk, i):      # quanto o efeito passa da musica na faixa em que ele mais aparece (musica com piso: agudo ausente nao vira silencio total)
    a = max(0, pk - int(.02 * sr)); q = lambda y, j: np.pad(y, ((0, 2 * NB), (0, 0)))[max(0, j):max(0, j) + NB]
    e, z = bandas(q(x, a)), np.maximum.reduce([bandas(q(m, i - pk + a + d)) for d in (0, NB // 2)]); z = np.maximum(z, z.max() * db(-2 * 18)); return float(10 * np.log10((e / z)[e > e.max() * .03].max()))
m = ler(mus)[:N]; m = np.vstack([m, np.zeros((N - len(m), 2))]); m = m / np.abs(m).max() * .5; rm = rms(m, .4); s = np.zeros((N + 4 * sr, 2))
for c in cues:
    x = ler(f"{pasta}/{c['sfx']}.wav"); a, z = int(c.get('de', 0) * sr), int(c.get('ate', 99) * sr); x = x[a:z].copy(); f = min(len(x) // 3, int(.03 * sr)); x[-f:] *= np.linspace(1, 0, f)[:, None]; x[:48] *= np.linspace(0, 1, 48)[:, None]
    if c.get('agudo'): x = sosfiltfilt(butter(2, c['agudo'], 'low', fs=sr, output='sos'), x, axis=0)
    pk = int(np.abs(x).max(1).argmax()) if c.get('ataque') is None else int(c['ataque'] * sr) - a
    i = int((c['t'] + .012) * sr); alvo = max(rm[min(i, N - 1)], .25 * rm.max()); rel = min(0, c.get('rel', -5)); g = alvo * db(rel) / rms(x).max()
    g = min(g, np.abs(m[max(0, i - sr // 2):i + sr // 2]).max() * db(-4) / np.abs(x).max())      # estalo curto tambem nao passa do pico da musica
    d0 = contraste(x * g, pk, i); quer = 6 + (rel + 5) * .9; g *= db(min(14, max(-16, quer - d0)))      # audivel sem saltar: rel -9 = +2,4 dB, -5 = +6, -2 = +8,7
    g = min(g, np.abs(m[max(0, i - sr // 2):i + sr // 2]).max() * db(-3) / np.abs(x).max()); d1 = contraste(x * g, pk, i)
    pan = c.get('pan', 0); x = x * g * np.array([1 - max(0, pan), 1 + min(0, pan)]); st = i - pk
    if st < 0: x, st = x[-st:], 0
    en = min(len(s), st + len(x)); s[st:en] += x[:en - st]; print(f"  {c['t']:6.2f}s {c['sfx']:14s} contraste {d0:+5.1f} -> {d1:+5.1f} dB, pico {20*np.log10(np.abs(x).max()+1e-9):.0f}")
o = m + s[:N]; I, P = lufs(o); o *= db(-14 - I)
for _ in range(3):                                                                      # limitador suave de pico real
    u = np.abs(resample_poly(o, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)[:N]; g = np.minimum(1, db(-2.6) / np.maximum(u, 1e-9)); k = int(.004 * sr)
    from scipy.ndimage import minimum_filter1d
    g = np.convolve(minimum_filter1d(g, 2 * k + 1), np.hanning(2 * k + 1) / np.hanning(2 * k + 1).sum(), 'same'); o *= g[:, None]; I, P = lufs(o); o *= db(min(1.0, -14 - I))
I, P = lufs(o)
if P > -2.3: o *= db(-2.3 - P); I, P = lufs(o)
w.write(sai, sr, (np.clip(o, -1, 1) * 32767).astype(np.int16)); print(len(cues), f'efeitos; {I:.1f} LUFS, pico {P:.1f} dBTP ->', sai)
