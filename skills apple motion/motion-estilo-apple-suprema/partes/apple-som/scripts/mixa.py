#!/usr/bin/env python3
"""Junta efeitos (cues.json), voz e música num WAV pronto, com a voz sempre na frente.

uso: python mixa.py --cues cues.json --dur 45 --saida final.wav --sons ../assets/sons [--sons outro/kit]
                    [--voz voz.wav] [--musica musica.wav] [--silencio 20.0 20.9] [--fecho 1.5]

Os WAV são 48 kHz (converte antes: ffmpeg -i x.mp3 -ar 48000 -ac 2 x.wav). Precisa de numpy.
cues.json: lista de {"t": segundo do impacto, "som": nome sem .wav, "ganho_db": -12, "pan": 0, "evento": "o que é"}
`t` é o quadro do IMPACTO: o script começa o arquivo antes, pra o pico cair em cima.
"""
import argparse, json, wave
from pathlib import Path
import numpy as np

R = 48000
db = lambda v: 10 ** (v / 20)

def le(p):
    with wave.open(str(p), 'rb') as w:
        assert w.getframerate() == R, f'{p}: precisa ser 48 kHz'
        ch, sw, b = w.getnchannels(), w.getsampwidth(), w.readframes(w.getnframes())
    if sw == 3:
        u = np.frombuffer(b, np.uint8).reshape(-1, 3).astype(np.int32)
        v = u[:, 0] | u[:, 1] << 8 | u[:, 2] << 16; v = np.where(v >= 1 << 23, v - (1 << 24), v) / 2 ** 23
    else:
        assert sw == 2, f'{p}: usa 16 ou 24 bits'; v = np.frombuffer(b, '<i2') / 2 ** 15
    v = v.reshape(-1, ch)
    return v[:, :2] if ch >= 2 else np.repeat(v, 2, 1)

def grava(p, x):
    q = np.rint(np.clip(x, -1, 1 - 2 ** -23) * (2 ** 23 - 1)).astype('<i4')
    with wave.open(str(p), 'wb') as w:
        w.setparams((2, 3, R, len(q), 'NONE', '')); w.writeframes(q.reshape(-1, 1).view(np.uint8)[:, :3].tobytes())

def pesa(x):
    """Peso K da BS.1770, feito por FFT."""
    n = len(x) + R; z = np.exp(-2j * np.pi * np.fft.rfftfreq(n))
    h = (1.53512485958697 - 2.69169618940638 * z + 1.19839281085285 * z ** 2) / (1 - 1.69065929318241 * z + .73248077421585 * z ** 2)
    h = h * (1 - 2 * z + z ** 2) / (1 - 1.99004745483398 * z + .99007225036621 * z ** 2)
    return np.fft.irfft(np.fft.rfft(x, n, axis=0) * h[:, None], n, axis=0)[:len(x)]

def janelas(x, jan=.4, passo=.1):
    c = np.r_[0, np.cumsum((pesa(x) ** 2).sum(1))]; j, p = round(jan * R), round(passo * R); i = np.arange(0, max(1, len(x) - j + 1), p)
    return -.691 + 10 * np.log10((c[np.minimum(i + j, len(x))] - c[i]) / j + 1e-12)

def lufs(x):
    l = janelas(x); l = l[l > -70]
    if not len(l): return -99.0
    p = 10 ** (l / 10); return float(10 * np.log10(p[l > 10 * np.log10(p.mean()) - 10].mean()))

def pico_real(x):
    m = 0.0
    for i in range(0, len(x), R * 5):
        s = x[max(0, i - 64):i + R * 5 + 64]; m = max(m, np.abs(np.fft.irfft(np.fft.rfft(s, axis=0), len(s) * 4, axis=0) * 4).max())
    return 20 * np.log10(m + 1e-12)

def caber(x, n):
    return np.pad(x[:n], ((0, max(0, n - len(x))), (0, 0)))

def suave(alvo, ataque, solta, passo=48):
    """Sobe e desce em rampa exponencial; `alvo` em dB, 1 valor por ms."""
    y = np.empty(len(alvo)); v = alvo[0]
    for i, a in enumerate(alvo):
        v += (a - v) * (1 - np.exp(-.001 / (ataque if a < v else solta))); y[i] = v
    return y

def abaixa(voz, n, queda, ataque=.06, segura=.30, solta=.35, antecipa=.08):
    """Curva (dB) da música: cai `queda` dB na fala, começando `antecipa` s antes dela."""
    l = janelas(np.pad(voz, ((0, R), (0, 0))), .05, .001); fala = l > max(-45, lufs(voz) - 18)
    m = n // 48 + 1; f = np.zeros(m, bool); a, s = round(antecipa * 1000), round(segura * 1000)
    for i in np.flatnonzero(fala[:m]): f[max(0, i - a):i + s] = True
    y = suave(np.where(f, -queda, 0.0), ataque, solta); return np.interp(np.arange(n), np.arange(m) * 48, y)

def hash01(i, k):
    h = ((i + 1) * 374761393 + (k + 1) * 668265263) & 0xffffffff; h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff
    return (h ^ (h >> 16)) / 2 ** 31 - 1

def efeitos(cues, pastas, n, cents=25, jitter=1.0):
    y = np.zeros((n, 2)); cache = {}; vezes = {}; ultimo = {}
    for i, c in enumerate(sorted(cues, key=lambda c: c['t'])):
        som = c['som']
        if som not in cache:
            p = next((Path(d) / f'{som}.wav' for d in pastas if (Path(d) / f'{som}.wav').exists()), None)
            assert p, f'som não existe em {pastas}: {som}'; cache[som] = le(p)
        s = cache[som]; k = vezes[som] = vezes.get(som, -1) + 1
        taxa = 2 ** (hash01(i, 0) * cents / 1200) if k else 1.0
        pk = int(np.abs(s).max(1).argmax()); antes = int(pk / taxa); pos = pk + np.arange(-antes, int((len(s) - 1 - pk) / taxa) + 1) * taxa
        z = np.stack([np.interp(pos, np.arange(len(s)), s[:, h]) for h in (0, 1)], 1); pan = c.get('pan', 0)
        z *= db(c.get('ganho_db', -13) + (hash01(i, 1) * jitter if k else 0)) * np.array([min(1, 1 - pan), min(1, 1 + pan)])
        ini = round(c['t'] * R) - antes; de, ate = max(0, -ini), min(len(z), n - ini)
        if ate > de: y[ini + de:ini + ate] += z[de:ate]
        if som in ultimo and c['t'] - ultimo[som] < 1.0 and not som.startswith('tique'): print(f"  aviso: {som} repete em {c['t'] - ultimo[som]:.2f} s ({c['t']:.2f} s): troca pela variante")
        ultimo[som] = c['t']
    return y

def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); A = a.add_argument
    A('--cues', required=True); A('--dur', type=float, required=True); A('--saida', required=True); A('--sons', action='append')
    A('--voz'); A('--musica'); A('--silencio', type=float, nargs=2, action='append', default=[]); A('--fecho', type=float, default=1.5)
    A('--lufs-voz', type=float, default=-15.5); A('--lufs-musica', type=float, default=-24.0, help='música sozinha, nos vãos da fala')
    A('--queda', type=float, default=6.5, help='quanto a música desce na fala (dB)'); A('--ganho-efeitos', type=float, default=0.0); A('--alvo', type=float, default=-14.0)
    o = a.parse_args(); n = round(o.dur * R); cues = json.loads(Path(o.cues).read_text())
    pastas = o.sons or [Path(__file__).resolve().parent.parent / 'assets/sons']
    fx = efeitos(cues, pastas, n) * db(o.ganho_efeitos); voz = mus = np.zeros((n, 2))
    if o.voz: voz = caber(le(o.voz), n); voz = voz * db(o.lufs_voz - lufs(voz))
    if o.musica: mus = caber(le(o.musica), n); mus = mus * db(o.lufs_musica - lufs(mus))
    if o.voz and o.musica: mus = mus * db(abaixa(voz, n, o.queda))[:, None]
    t = np.arange(n) / R; ramp = lambda x: .5 - .5 * np.cos(np.pi * np.clip(x, 0, 1))
    for i, f in o.silencio: mus = mus * np.maximum(ramp((i - t) / .05), ramp((t - f) / .008))[:, None]   # só a música some; produto e voz ficam
    mus = mus * ramp((o.dur - t) / o.fecho)[:, None]; fim = ramp((o.dur - t) / .03)[:, None]
    mix = (voz + mus + fx) * fim; ganho = o.alvo - lufs(mix) if (o.voz or o.musica) else 0.0; mix = mix * db(ganho)
    # limitador com antecipação: segura só os picos acima de -1,5 dBFS
    teto = db(-1.5); bl = 48; m = -(-n // bl); pk = np.abs(np.pad(mix, ((0, m * bl - n), (0, 0)))).max(1).reshape(m, bl).max(1); g = np.minimum(1, teto / np.maximum(pk, 1e-9))
    g = np.min([np.roll(g, k) for k in range(-6, 7)], 0); nuc = np.hanning(11)[1:-1]; g = np.convolve(np.pad(g, 4, mode='edge'), nuc / nuc.sum(), 'valid')
    corte = -20 * np.log10(g.min()); mix = mix * np.interp(np.arange(n), np.arange(m) * bl + bl / 2, g)[:, None]
    excesso = pico_real(mix) + 1.0
    if excesso > 0: mix *= db(-excesso)
    grava(o.saida, mix); esc = db(ganho); ativo = lambda x: float(np.max(janelas(x * esc)))
    print(f"{o.saida}: {n / R:.2f} s, {len(cues)} efeitos ({len(cues) / o.dur:.1f}/s)")
    print(f"  final {lufs(mix):.1f} LUFS, pico real {pico_real(mix):.1f} dBTP, limitador segurou no máximo {corte:.1f} dB")
    if o.voz: print(f"  voz {lufs(voz * esc):.1f} LUFS")
    if o.musica: print(f"  música {lufs(mus * esc):.1f} LUFS (média com as quedas)")
    print(f"  efeitos {lufs(fx * esc):.1f} LUFS, trecho mais forte de 0,4 s: {ativo(fx):.1f}")
    if o.voz and ativo(fx) > lufs(voz * esc) - 2: print('  aviso: tem efeito chegando perto da voz; baixa o ganho da marca mais forte')

if __name__ == '__main__': main()
