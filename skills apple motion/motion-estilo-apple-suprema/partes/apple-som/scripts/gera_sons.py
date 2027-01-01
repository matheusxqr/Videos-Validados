#!/usr/bin/env python3
"""Sintetiza os 20 sons macios da skill apple-som (síntese própria, semente fixa) e mede cada um.

uso: python gera_sons.py [pasta_de_saida]     precisa só de numpy
"""
import sys, wave, csv
from pathlib import Path
import numpy as np

R = 48000
SAIDA = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / 'assets/sons'
RNG = np.random.default_rng(715)
# Pentatônica de si maior, a mesma do kit de 41 sons
N = dict(Fs2=92.50, B2=123.47, Fs3=185.0, B3=246.94, Cs4=277.18, Ds4=311.13, Fs4=369.99, Gs4=415.30,
         B4=493.88, Cs5=554.37, Ds5=622.25, Fs5=739.99, B5=987.77)

def eixo(d): return np.arange(round(d * R)) / R

def svf(x, fc, q):
    """Passa-faixa de estado variável: o centro fc (Hz, por amostra) anda junto com o movimento."""
    g = np.tan(np.pi * np.clip(fc, 30, 16000) / R); k = 1 / q
    a = 1 / (1 + g * (g + k)); s1 = s2 = 0.0; y = np.empty(len(x))
    for i in range(len(x)):
        v1 = a[i] * (s1 + g[i] * (x[i] - s2)); v2 = s2 + g[i] * v1
        s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; y[i] = v1 * k
    return y

def filtro(x, lo=None, hi=None, ordem=2):
    """Corte sem fase com cara de Butterworth, por FFT com folga nas pontas."""
    n = len(x) + 2 * R // 10; X = np.fft.rfft(x, n); f = np.fft.rfftfreq(n, 1 / R) + 1e-9
    h = np.ones_like(f)
    if lo: h /= np.sqrt(1 + (lo / f) ** (2 * ordem))
    if hi: h /= np.sqrt(1 + (f / hi) ** (2 * ordem))
    return np.fft.irfft(X * h, n)[:len(x)]

def sino(t, pico, d, a=2.0, b=2.0):
    """Volume que sobe até `pico` e desce até `d`; a e b são a potência de cada lado (velocidade do objeto)."""
    return np.where(t < pico, np.sin(np.pi / 2 * np.clip(t / pico, 0, 1)) ** a,
                    np.cos(np.pi / 2 * np.clip((t - pico) / (d - pico), 0, 1)) ** b)

def ar(d, pico, f0, f1, q=.8, a=2.0, b=2.0, largura=.35, hi=6500):
    """Ar deslocado: ruído rosado com o centro indo de f0 a f1; L e R quase iguais (soma bem em mono)."""
    t = eixo(d); u = np.clip(t / d, 0, 1); fc = f0 * (f1 / f0) ** (u * u * (3 - 2 * u))
    def rosa():
        n = len(t); X = np.fft.rfft(RNG.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / R); f[0] = f[1]
        return np.fft.irfft(X / np.sqrt(f), n)
    m, lado = rosa(), rosa(); e = sino(t, pico, d, a, b)
    c = [filtro(svf(m + s * largura * lado, fc, q) * e, 90, hi) for s in (1, -1)]
    return np.stack(c, 1)

def modos(d, t0, lista, ataque=.002):
    """Corpo batido: soma de senos amortecidos (freq, ganho, queda em s) que começa em t0."""
    t = eixo(d); u = t - t0; y = np.zeros(len(t)); on = u >= 0
    for i, (f, g, tau) in enumerate(lista):
        y[on] += g * np.sin(2 * np.pi * f * u[on] + .3 * i) * np.exp(-u[on] / tau)
    y *= np.where(on, 1 - np.exp(-np.clip(u, 0, None) / ataque), 0)
    return np.repeat(y[:, None], 2, 1)

def grao(d, t0, dur, lo, hi, g=1.0):
    """Atrito curto: um sopro de ruído filtrado de `dur` segundos."""
    t = eixo(d); u = t - t0; e = np.where((u >= 0) & (u < dur), np.sin(np.pi * np.clip(u / dur, 0, 1) ** .5) ** 2, 0)
    y = filtro(RNG.standard_normal(len(t)), lo, hi) * e
    return np.repeat((g * y / (np.abs(y).max() + 1e-9))[:, None], 2, 1)

def sala(x, cauda=.12, g=.16, d_extra=0.0):
    """Sala pequena e escura: resposta de ruído com queda exponencial."""
    x = np.pad(x, ((0, round(d_extra * R)), (0, 0))); n = round(cauda * 3 * R); t = np.arange(n) / R
    out = x.copy()
    for ch in (0, 1):
        r = filtro(RNG.standard_normal(n) * np.exp(-t / cauda), 200, 3500); r /= np.sqrt((r ** 2).sum())
        m = len(x) + n; out[:, ch] += g * np.fft.irfft(np.fft.rfft(x[:, ch], m) * np.fft.rfft(r, m), m)[:len(x)]
    return out

def norma(x, g=1.0): return g * x / np.abs(x).max()

def fecha(x, pico_db=-3.0, entra=.001, sai=.02):
    x = np.stack([filtro(x[:, c], 45, 9000) for c in (0, 1)], 1); x = x - x.mean(0)
    n, m = round(entra * R), round(sai * R)
    x[:n] *= (.5 - .5 * np.cos(np.pi * np.arange(n) / n))[:, None]
    x[-m:] *= (.5 + .5 * np.cos(np.pi * np.arange(1, m + 1) / m))[:, None]
    return norma(x, 10 ** (pico_db / 20))

def tique(f, d=.05):
    return fecha(norma(modos(d, .001, [(f, 1, .007), (f * 2.41, .35, .004), (f * .5, .3, .009)], .0006)) + grao(d, .001, .004, 1500, 5000, .22), sai=.012)

def toque(f, d=.09):
    return fecha(norma(modos(d, .002, [(f, 1, .016), (f * 1.5, .3, .010), (f * 2.76, .12, .006)], .0018)) + grao(d, .002, .010, 500, 2600, .22), sai=.03)

def cartao(f, d=.30, t0=.11, corpo=1.0):
    return fecha(norma(ar(d, t0 - .01, 500, 1500, .7, 2.5, 5.0), .30)
                 + norma(modos(d, t0, [(f, 1, .040), (f * 2, .45, .028), (f * 3.3, .16, .014)], .003), corpo)
                 + grao(d, t0, .014, 600, 2800, .16), sai=.05)

def mouse(f, folga=.082, d=.17):
    aperta = norma(modos(d, .002, [(f, 1, .0045), (f * 1.9, .5, .003), (330, .5, .010)], .0004)) + grao(d, .002, .003, 1200, 5500, .3)
    solta = norma(modos(d, folga, [(f * 1.22, 1, .0035), (f * 2.3, .4, .0025)], .0004), .38) + grao(d, folga, .002, 1500, 5500, .12)
    return fecha(aperta + solta, sai=.02)

def nota(d, t0, f, g=1.0, tau=.16):
    """Tecla de madeira com feltro: fundamental, oitava dupla fraca e ataque de 4 ms."""
    return norma(modos(d, t0, [(f, 1, tau), (f * 2, .16, tau * .6), (f * 3.98, .07, tau * .25)], .004), g)

def arrasta(d=.60):
    """Texto sendo marcado: grãos finos que apressam e acalmam junto com a seleção."""
    x = norma(ar(d, .28, 900, 1700, .9, 1.4, 1.6, .2, 4500), .5); t = eixo(d)
    k = 0; p = .03
    while p < d - .06:
        v = np.sin(np.pi * p / d); x += grao(d, p, .012, 900, 3600, (.25 + .4 * v) * (.8 + .2 * RNG.random())); p += .052 - .024 * v; k += 1
    return fecha(x * sino(t, .28, d, .8, 1.0)[:, None], sai=.05)

def grave(d=.70, t0=.004):
    """Chegada do herói: fundamental em fá# e harmônicos em 185/247/370 Hz, que o alto-falante do celular toca."""
    x = norma(modos(d, t0, [(N['Fs2'], .50, .15), (N['Fs3'], 1, .11), (N['B3'], .62, .09), (N['Fs4'], .55, .07)], .006))
    return fecha(sala(x + grao(d, t0, .02, 300, 1400, .10), .14, .10), sai=.15)

def janela(d=.34, t0=.17):
    return fecha(norma(ar(d, .13, 380, 1250, .8, 1.8, 2.4), .62) + norma(modos(d, t0, [(N['B3'], 1, .035), (N['Fs4'], .5, .03)], .004), .75), sai=.06)

def pilula(d=.16):
    return fecha(norma(modos(d, .003, [(N['Cs4'] * 2, 1, .020), (N['Gs4'] * 2, .32, .014)], .002))
                 + norma(modos(d, .034, [(N['Gs4'] * 2, 1, .026)], .002), .40) + grao(d, .003, .006, 900, 3200, .15), sai=.04)

SONS = {
    'texto_sobe_1': lambda: fecha(ar(.34, .15, 340, 2000, 2.2)),
    'texto_sobe_2': lambda: fecha(ar(.40, .18, 300, 1500, 2.0, 1.6, 2.2)),
    'texto_desce': lambda: fecha(ar(.36, .16, 1900, 320, 2.2)),
    'palavra_toque_1': lambda: toque(N['Fs4'] * 2),
    'palavra_toque_2': lambda: toque(N['Ds4'] * 2),
    'cartao_chega_1': lambda: cartao(N['B3']),
    'cartao_chega_2': lambda: cartao(N['Fs3'], .34, .13),
    'clique_mouse_1': lambda: mouse(1850),
    'clique_mouse_2': lambda: mouse(1620, .070),
    'selecao_arrasta': arrasta,
    'tique_contador_1': lambda: tique(N['B4'] * 2),
    'tique_contador_2': lambda: tique(N['Cs5'] * 2),
    'tique_contador_3': lambda: tique(N['Gs4'] * 2),
    'contador_fim': lambda: fecha(sala(nota(.70, .004, N['B4'], .72, .12) + nota(.70, .110, N['Fs5'], 1, .15), .14, .14), sai=.15),
    'notificacao_macia': lambda: fecha(sala(nota(.85, .004, N['Fs5'], 1, .13) + nota(.85, .095, N['Ds5'], .55, .14) + nota(.85, .190, N['B5'], .60, .17), .18, .16), sai=.2),
    'varredura_suave_1': lambda: fecha(ar(.70, .34, 260, 1500, 1.7, 1.8, 2.0, .45, 5000), sai=.05),
    'varredura_suave_2': lambda: fecha(ar(.50, .21, 1600, 300, 1.7, 1.6, 2.2, .45, 5000), sai=.05),
    'grave_chegada': grave,
    'janela_abre': janela,
    'pilula_encaixa': pilula,
}

def mede(x):
    a = np.abs(x).max(1); p = a.max(); m = x.mean(1); X = np.abs(np.fft.rfft(m * np.hanning(len(m)), 1 << 17)) ** 2
    f = np.fft.rfftfreq(1 << 17, 1 / R); up = np.fft.irfft(np.fft.rfft(x, axis=0), len(x) * 4, axis=0) * 4; db = lambda v: 20 * np.log10(v + 1e-12)
    meio = lambda v: np.sqrt((v ** 2).mean())
    return dict(dur_s=round(len(x) / R, 3), pico_dbfs=round(db(p), 2), pico_real_dbtp=round(db(np.abs(up).max()), 2), pico_ms=round(a.argmax() / R * 1000, 1),
                subida_ms=round(max(0, a.argmax() - np.argmax(a > p * .1)) / R * 1000, 1), centroide_hz=round(float((X * f).sum() / X.sum())),
                abaixo_150hz_pct=round(100 * float(X[f < 150].sum() / X.sum()), 1), soma_mono_db=round(db(meio(m) / np.sqrt((x ** 2).mean())), 2),
                comeco_dbfs=round(db(a[0]), 1), fim_dbfs=round(db(a[-1]), 1), dc=round(float(abs(x.mean())), 7), amostras_no_teto=int((a >= .9999).sum()))

def main():
    SAIDA.mkdir(parents=True, exist_ok=True); linhas = []
    for nome, faz in SONS.items():
        q = np.rint(faz() * (2 ** 23 - 1)).astype('<i4')
        with wave.open(str(SAIDA / f'{nome}.wav'), 'wb') as w:
            w.setparams((2, 3, R, len(q), 'NONE', '')); w.writeframes(q.reshape(-1, 1).view(np.uint8)[:, :3].tobytes())
        m = mede(q / 2 ** 23); linhas.append(dict(som=nome, **m)); print(nome.ljust(20), *m.values(), sep='\t')
        assert m['pico_dbfs'] <= -2.9 and m['pico_real_dbtp'] < -2 and m['amostras_no_teto'] == 0, nome
        assert m['comeco_dbfs'] < -60 and m['fim_dbfs'] < -60 and m['dc'] < 1e-3 and m['soma_mono_db'] > -1.5, nome
    with open(SAIDA / 'medidas.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, linhas[0]); w.writeheader(); w.writerows(linhas)
    print(len(linhas), 'sons conferidos')

if __name__ == '__main__': main()
