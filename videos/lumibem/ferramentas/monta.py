#!/usr/bin/env python3
"""monta.py <locucao.wav> <falas.json> <duracao> <voz.wav>
Poe cada paragrafo da locucao no tempo do video, cortando no silencio, sem acelerar. falas.json = [[inicio, fim, tempo_no_video], ...] em segundos.
Depois trata a voz: grave encorpado, presenca, compressao."""
import json, os, subprocess, sys, tempfile
import numpy as np, scipy.io.wavfile as w
ent, falas, dur, sai = sys.argv[1], json.load(open(sys.argv[2])), float(sys.argv[3]), sys.argv[4]
tmp = tempfile.mkdtemp(); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', ent, '-ar', '48000', '-ac', '1', f'{tmp}/a.wav'], check=True)
sr, x = w.read(f'{tmp}/a.wav'); x = x.astype(float) / 32768; env = np.convolve(np.abs(x), np.ones(960) / 960, 'same'); o = np.zeros(int(dur * sr))
fim_ant = 0
for i, (a, b, t) in enumerate(falas):
    ia, ib = int(a * sr), int(b * sr); r0 = max(0, int((a - .25) * sr)); s0 = r0 + int(np.argmin(env[r0:ia + 1])) if a > 0 else 0
    e0 = ib + int(np.argmin(env[ib:min(len(x), ib + int(.3 * sr))])) if ib < len(x) else len(x)
    seg = x[s0:e0].copy(); n = min(480, len(seg) // 4); seg[:n] *= np.linspace(0, 1, n); seg[-n:] *= np.linspace(1, 0, n)
    st = max(0, int((t - (a - s0 / sr)) * sr)); en = min(len(o), st + len(seg))
    if t < fim_ant: print(f'AVISO: fala {i + 1} comeca antes de a anterior acabar. Corta texto ou muda o tempo.')
    if st + len(seg) > len(o): print(f'AVISO: fala {i + 1} passa do fim do video.')
    o[st:en] += seg[:en - st]; fim_ant = t + (b - a); print(i + 1, round(t, 2), 'ate', round(fim_ant, 2))
w.write(f'{tmp}/b.wav', sr, (np.clip(o, -1, 1) * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{tmp}/b.wav', '-af', 'highpass=f=65,equalizer=f=140:t=q:w=1:g=2.5,equalizer=f=3500:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=3:attack=6:release=90:makeup=4,deesser=i=0.3,alimiter=limit=0.85', '-ar', '48000', sai], check=True)
