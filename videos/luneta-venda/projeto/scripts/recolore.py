#!/usr/bin/env python3
"""recolore.py pasta_origem pasta_destino [paleta.json]   troca o azul da v1 pela rampa da marca, mantendo a claridade de cada cor (contraste igual).
paleta.json: {"rampa": ["#escuro", ..., "#claro"], "neutro": "#fundo claro"}  (a rampa vai do mais escuro ao mais claro)"""
import json, re, sys, os, numpy as np
P = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else {"rampa": ["#160c06", "#2B180A", "#5e2410", "#823112", "#A95821", "#C98A42", "#DDA36C", "#EBC79C", "#f3e0c8"], "neutro": "#F6F0E9"}
M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
M2 = np.array([[.2104542553, .793617785, -.0040720468], [1.9779984951, -2.428592205, .4505937099], [.0259040371, .4072456426, -.4328 + .0]])
M2[2] = [.0259040371, .7827717662, -.808675766]; M2[2] = [.0259040371, .7827717662, -.8086757660]
lab = lambda c: M2 @ np.cbrt(M1 @ np.where((c := np.array(c) / 255) <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4))
def rgb(l):
    v = np.clip(np.linalg.inv(M1) @ (np.linalg.inv(M2) @ l) ** 3, 0, 1); return [int(round(x)) for x in 255 * np.where(v <= .0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - .055)]
hx = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
R = sorted((lab(hx(h)) for h in P['rampa']), key=lambda l: l[0]); Ls = [r[0] for r in R]; N = lab(hx(P['neutro']))
AZ = [lab(hx(h)) for h in ('#04091a', '#0a1642', '#092db3', '#125ef7', '#3c96fd', '#88c6ff', '#b0daff', '#e0efff')]; aL = [a[0] for a in AZ]; aC = [np.hypot(*a[1:]) for a in AZ]
def troca(c):
    l = lab(c); C = np.hypot(l[1], l[2]); h = np.degrees(np.arctan2(l[2], l[1])) % 360
    if min(c) >= 254 or not (C < .02 or 215 < h < 300): return list(c)
    alvo = np.array([np.interp(l[0], Ls, [r[k] for r in R]) for k in (1, 2)]); k = min(1, C / np.interp(l[0], aL, aC)); ab = alvo * k
    if l[0] > .8 and np.hypot(*ab) < np.hypot(*N[1:]): ab = N[1:] * min(1, (1 - l[0]) / .04 + .15)
    return rgb([l[0], *ab])
if __name__ == '__main__':
    a, b = sys.argv[1:3]; os.makedirs(b, exist_ok=True)
    for f in os.listdir(a):
        if not f.endswith('.js'): continue
        s = open(f'{a}/{f}').read()
        s = re.sub(r'#([0-9a-fA-F]{6})\b', lambda m: '#%02x%02x%02x' % tuple(troca(hx(m[0]))), s)
        s = re.sub(r"(rgba?\(|['\"`])(\d+), ?(\d+), ?(\d+)(?=[,'\"`)])", lambda m: m[1] + ','.join(map(str, troca([int(m[i]) for i in (2, 3, 4)]))), s)
        open(f'{b}/{f}', 'w').write(s)
    for h in ('#0a1642', '#092db3', '#125ef7', '#3c96fd', '#88c6ff', '#b0daff', '#f5f8fa', '#e0e4ed', '#04091a'): print(h, '#%02x%02x%02x' % tuple(troca(hx(h))))
