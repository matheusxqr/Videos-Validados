#!/usr/bin/env python3
"""Lê cues.json e gera um WAV só de efeitos, com o PICO de cada som no instante t.

uso: python mix_sfx.py --dur 59.883 --cues cues.json --saida sfx_stem.wav [--silencio 37.2 40.2] [--ganho -1.8] [--cents 25] [--jitter-db 1]
"""
import argparse, json, wave
from pathlib import Path
import numpy as np

R = 48000
FADE = 0.03
AQUI = Path(__file__).resolve().parent

def le(p):
    with wave.open(str(p), 'rb') as w:
        assert w.getframerate() == R, p
        ch, sw, b = w.getnchannels(), w.getsampwidth(), w.readframes(w.getnframes())
    if sw == 3:
        u = np.frombuffer(b, np.uint8).reshape(-1, 3).astype(np.int32)
        v = u[:, 0] | u[:, 1] << 8 | u[:, 2] << 16
        v = np.where(v >= 1 << 23, v - (1 << 24), v) / 2**23
    else:
        v = np.frombuffer(b, '<i2') / 2**15
    v = v.reshape(-1, ch)
    return v if ch == 2 else np.repeat(v, 2, 1)

def ruido(i, k):
    """Hash determinístico em [-1, 1): o mesmo cues.json dá o mesmo arquivo."""
    h = ((i + 1) * 374761393 + (k + 1) * 668265263) & 0xffffffff
    h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff
    return (h ^ (h >> 16)) / 2**31 - 1

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--cues', required=True)
    ap.add_argument('--kit', default=AQUI.parent / 'assets/sfx')
    ap.add_argument('--saida', default='sfx_stem.wav')
    ap.add_argument('--dur', type=float, required=True, help='duração do vídeo em segundos')
    ap.add_argument('--silencio', type=float, nargs=2, default=(-9, -8), help='trecho sem nenhum efeito')
    ap.add_argument('--ganho', type=float, default=-1.8, help='ganho geral em dB (-1,8 deixa o stem em ~-28 LUFS)')
    ap.add_argument('--cents', type=float, default=25.0)
    ap.add_argument('--jitter-db', type=float, default=1.0)
    a = ap.parse_args(); DUR, SILENCIO = a.dur, a.silencio
    cues = json.loads(Path(a.cues).read_text())
    n = round(DUR * R)
    mix = np.zeros((n, 2))
    cache, vezes = {}, {}
    for i, c in enumerate(cues):
        if SILENCIO[0] <= c['t'] <= SILENCIO[1]:
            print(f"ignorado (cai no silêncio): {c['t']} {c['som']}")
            continue
        s = cache.setdefault(c['som'], le(Path(a.kit) / f"{c['som']}.wav"))
        k = vezes[c['som']] = vezes.get(c['som'], -1) + 1
        repetido = sum(x['som'] == c['som'] for x in cues) > 1
        cents = ruido(i, 0) * a.cents if repetido else 0.0
        jit = ruido(i, 1) * a.jitter_db if repetido and k else 0.0
        taxa = 2 ** (cents / 1200)
        pico = int(np.abs(s).max(1).argmax())
        # reamostra com o pico caindo exatamente numa amostra inteira
        antes, depois = int(pico / taxa), int((len(s) - 1 - pico) / taxa)
        pos = pico + np.arange(-antes, depois + 1) * taxa
        y = np.stack([np.interp(pos, np.arange(len(s)), s[:, ch]) for ch in (0, 1)], 1)
        assert abs(int(np.abs(y).max(1).argmax()) - antes) <= 2, c
        pan = c.get('pan', 0.0)
        y *= 10 ** ((c.get('ganho_db', -12) + jit + a.ganho) / 20) * np.array([min(1, 1 - pan), min(1, 1 + pan)])
        ini = round(c['t'] * R) - antes
        de, ate = max(0, -ini), min(len(y), n - ini)
        mix[ini + de:ini + ate] += y[de:ate]
    t = np.arange(n) / R
    ramp = lambda x: .5 - .5 * np.cos(np.pi * np.clip(x, 0, 1))
    porta = np.maximum(ramp((SILENCIO[0] - t) / FADE), ramp((t - SILENCIO[1]) / FADE))
    mix *= porta[:, None]
    mix[-480:] *= ramp(np.linspace(1, 0, 480))[:, None]
    pk = np.abs(mix).max()
    teto = 10 ** (-1.5 / 20)
    if pk > teto:
        mix *= teto / pk
        print(f'stem reduzido em {20 * np.log10(pk / teto):.1f} dB para o pico ficar em -1,5 dBFS')
    q = np.rint(mix * (2**23 - 1)).astype('<i4')
    with wave.open(str(a.saida), 'wb') as w:
        w.setparams((2, 3, R, n, 'NONE', ''))
        w.writeframes(q.reshape(-1, 1).view(np.uint8)[:, :3].tobytes())
    print(f'{a.saida}: {n / R:.3f} s, {len(cues)} marcas, pico {20 * np.log10(np.abs(mix).max()):.1f} dBFS')

if __name__ == '__main__':
    main()
