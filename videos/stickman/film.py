#!/usr/bin/env python3
"""11 · Stickman no papel — "Quando os planos mudam" (Tiago 4:15). 480x854, 30 fps, 45 s.
Mesmas animações, tempos, câmera e sincronia do 05 (vagalumes v2), com o visual do 09 (linha única):
papel creme com textura (presa ao papel, anda com a câmera), traço de tinta #1D1A17 desenhado à mão
(espessura levemente irregular, tremor sutil de caneta, sem glow), um só acento dourado-ocre (o fio dourado do 09:
a ponta-guia que era o vagalume, o sol, os tiques), legenda Fredoka 700 em tinta com marca-texto amarelo.

  python film.py still 1.5 9.6 ...         → stills/s_XX.XX.jpg
  python film.py render 0 45 out/video.mp4
"""
import os, sys, math, json, subprocess
import numpy as np
from scipy.ndimage import gaussian_filter, zoom as ndzoom
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
R = os.path.abspath(os.path.join(HERE, '..', '..'))
PAL = json.load(open(os.path.join(R, 'comum', 'palavras.json')))
F_CAP = os.path.join(HERE, 'fonts', 'fredoka.ttf')            # Fredoka variável → peso 700
F_DOT = F_CAP
F_SCR = os.path.join(HERE, 'fonts', 'Sacramento-Regular.ttf')  # "Tiago 4:15" e "continua..." (escrita à mão)

W, H, FPS, DUR = 480, 854, 30, 45.0
SS = 2
GROUND = 712.0
PAPER = np.array([244, 239, 228], np.float32) / 255     # papel creme do 09
INK = np.array([29, 26, 23], np.float32) / 255          # #1D1A17
OCHRE = np.array([184, 134, 34], np.float32) / 255      # o fio dourado do 09 (destaque único)
SHADOW = np.array([64, 52, 40], np.float32) / 255
rng0 = np.random.default_rng(415)

# ------------------------------------------------------------------ util
def c01(x): return np.clip(x, 0.0, 1.0)
def sstep(a, b, x):
    u = c01((x - a) / (b - a)); return u * u * (3 - 2 * u)
def e_io(u): return u * u * u * (u * (u * 6 - 15) + 10)
def e_out(u): return 1 - (1 - u) ** 3
def e_back(u, s=1.25):
    u = u - 1; return 1 + (s + 1) * u ** 3 + s * u ** 2
def key(t, ks, ease=e_io):
    if t <= ks[0][0]: return np.asarray(ks[0][1], float)
    for (t0, a), (t1, b) in zip(ks, ks[1:]):
        if t <= t1:
            u = float(ease(c01((t - t0) / max(t1 - t0, 1e-6))))
            return np.asarray(a, float) + (np.asarray(b, float) - np.asarray(a, float)) * u
    return np.asarray(ks[-1][1], float)
def hop(t, t0, d, h): return h * math.sin(math.pi * float(c01((t - t0) / d)))

# tempos da voz
T = {w: None for w in []}
T_VOCE, T_PLANOS, T_OK, T_MAS, T_MUDAR = .17, 1.01, 1.87, 2.69, 4.43
T_TIAGO, T_15, T_LEMOS, T_SE, T_SENHOR, T_QUISER = 5.49, 7.71, 8.21, 9.19, 9.43, 10.23
T_ESE, T_ISTO, T_AQUILO, T_CONTEXTO, T_FUTURO, T_COMOSE, T_CONTROLAR = 11.63, 13.49, 14.76, 15.60, 19.42, 20.32, 21.28
T_PODEMOS, T_PLANEJAR, T_ORGANIZAR, T_COMPR, T_TRABALHAR, T_NOSSOS, T_OBJ = 22.82, 23.40, 24.50, 25.08, 26.20, 27.20, 27.60
T_CERTO, T_TAMBEM, T_CIRC, T_FORA, T_ALCANCE = 28.80, 30.14, 32.96, 33.92, 34.98
T_OLHE, T_REALIZAR, T_AQUI, T_PENDENTE, T_FIM = 36.08, 37.34, 38.16, 40.50, 41.87

# ------------------------------------------------------------------ geometria auxiliar
def resample(pts, n, closed=False):
    p = np.asarray(pts, float)
    if closed: p = np.vstack([p, p[:1]])
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    if d[-1] < 1e-6: return np.repeat(p[:1], n, 0)
    s = np.linspace(0, d[-1], n)
    return np.stack([np.interp(s, d, p[:, 0]), np.interp(s, d, p[:, 1])], 1)

def circle(c, r, n=48, a0=-math.pi / 2):
    a = a0 + np.linspace(0, 2 * math.pi, n)
    return np.stack([c[0] + r * np.cos(a), c[1] + r * np.sin(a)], 1)

def rect(x0, y0, x1, y1, rad=6):
    pts = []
    for (cx, cy, a0) in ((x1 - rad, y0 + rad, -90), (x1 - rad, y1 - rad, 0), (x0 + rad, y1 - rad, 90), (x0 + rad, y0 + rad, 180)):
        for a in np.linspace(a0, a0 + 90, 5):
            pts.append((cx + rad * math.cos(math.radians(a)), cy + rad * math.sin(math.radians(a))))
    pts.append(pts[0]); return np.array(pts)

def quad(a, c, b, n=14):
    u = np.linspace(0, 1, n)[:, None]
    return (1 - u) ** 2 * a + 2 * (1 - u) * u * c + u * u * b

# ------------------------------------------------------------------ OBJETO que se transforma (M traços × N pontos)
M, N = 10, 44

def pack(strokes, anchor):
    """strokes: [(pts, closed, accent, trim, bright)] → dict de arrays (M,N,2) etc. Traços que faltam viram pontos degenerados (nascem de um ponto)."""
    P = np.zeros((M, N, 2)); A = np.zeros(M); TR = np.ones(M); B = np.zeros(M)
    for i in range(M):
        if i < len(strokes):
            pts, closed, acc, tr, br = strokes[i]
            P[i] = resample(pts, N, closed); A[i] = acc; TR[i] = tr; B[i] = br
        else:
            P[i] = np.asarray(anchor, float); TR[i] = 0; B[i] = 0
    return dict(P=P, A=A, TR=TR, B=B)

def sh_agenda(cx, cy, w, h, t=0, shake=0.0):
    x0, x1, y0, y1 = cx - w / 2, cx + w / 2, cy - h / 2, cy + h / 2
    hy = y0 + h * .24
    s = [(rect(x0, y0, x1, y1, 6 * w / 200), False, 0, 1, .9),
         ([(x0, hy), (x1, hy)], False, 0, 1, .9),
         ([(x0 + w / 3, hy), (x0 + w / 3, y1)], False, 0, 1, .6),
         ([(x0 + 2 * w / 3, hy), (x0 + 2 * w / 3, y1)], False, 0, 1, .6),
         ([(x0, hy + (y1 - hy) / 2), (x1, hy + (y1 - hy) / 2)], False, 0, 1, .6),
         (circle((x0 + w * .28, y0), w * .045, 16), False, 0, 1, .9),
         (circle((x0 + w * .72, y0), w * .045, 16), False, 0, 1, .9)]
    if shake:
        j = shake * np.array([math.sin(t * 61), math.cos(t * 47)])
        s = [(np.asarray(p, float) + j * (1 + .4 * k), c, a, tr, b) for k, (p, c, a, tr, b) in enumerate(s)]
    return pack(s, (cx, cy))

def agenda_cells(cx, cy, w, h):
    x0, y0 = cx - w / 2, cy - h / 2; hy = y0 + h * .24; ch = (cy + h / 2 - hy) / 2
    return [(x0 + w / 6 + (k % 3) * w / 3, hy + ch / 2 + (k // 3) * ch) for k in range(6)]

SUN1 = (334.0, GROUND, 44.0)
SUN2 = (58.0, GROUND, 40.0)
def sh_sun(cx, cy, r, t, glow=1.0):
    s = [(circle((cx, cy), r, 56), False, 1, 1, .95)]          # o sol é o acento ocre (como o sol do "Senhor" no 09)
    for k, a in enumerate((-150, -120, -90, -60, -30)):
        a = math.radians(a + 4 * math.sin(.6 * t + k)); L = 12 + 4 * math.sin(1.3 * t + k * 1.7)
        r0 = r + 12
        s.append(([(cx + r0 * math.cos(a), cy + r0 * math.sin(a)), (cx + (r0 + L) * math.cos(a), cy + (r0 + L) * math.sin(a))], False, 1, 1, .75 * glow))
    return pack(s, (cx, cy))

CLK = (240.0, 250.0, 80.0)
def clock_angles(t):
    sp = 26.0 * float(e_io(c01((t - (T_CONTROLAR + .1)) / 1.5)))
    return .35 + sp, 2.2 + sp / 12
def sh_clock(t):
    cx, cy, r = CLK; am, ah = clock_angles(t)
    s = [(circle((cx, cy), r, 56), False, 0, 1, .95)]
    for k in range(4):
        a = k * math.pi / 2
        s.append(([(cx + (r - 16) * math.sin(a), cy - (r - 16) * math.cos(a)), (cx + (r - 6) * math.sin(a), cy - (r - 6) * math.cos(a))], False, 0, 1, .8))
    s.append(([(cx, cy), (cx + 60 * math.sin(am), cy - 60 * math.cos(am))], False, 0, 1, 1.0))
    s.append(([(cx, cy), (cx + 38 * math.sin(ah), cy - 38 * math.cos(ah))], False, 0, 1, 1.0))
    return pack(s, (cx, cy))

LIST_Y = (190.0, 252.0, 314.0)
def sh_list(t):
    s = []
    for i, y in enumerate(LIST_Y):
        tc = T_PLANEJAR + .25 + .32 * i
        s.append((rect(110, y - 15, 140, y + 15, 5), False, 0, 1, .9))
        s.append(([(160, y), (370 - 46 * i, y)], False, 0, 1, .7))
        s.append(([(116, y), (124, y + 8), (142, y - 14)], False, 1, float(e_out(c01((t - tc) / .16))), 1.2))
    return pack(s, (240, 250))

STX = (262.0, 302.0, 342.0, 424.0)       # degraus: 262-302 (28), 302-342 (56), 342-424 (84)
STR = 28.0
def sh_stairs(t):
    x0, x1, x2, x3 = STX; g = GROUND
    prof = [(x0, g), (x0, g - STR), (x1, g - STR), (x1, g - 2 * STR), (x2, g - 2 * STR), (x2, g - 3 * STR), (x3, g - 3 * STR), (x3, g)]
    s = [(prof, False, 0, 1, .95),
         ([(x1, g - STR), (x1, g)], False, 0, 1, .45),
         ([(x2, g - 2 * STR), (x2, g)], False, 0, 1, .45)]
    return pack(s, ((x0 + x3) / 2, g - 40))

def sh_blown(t):
    s = sh_stairs(t); P = s['P'].copy(); c = np.array([340.0, 660.0])
    for i in range(M):
        a = .9 + .25 * i; Rm = np.array([[math.cos(a), -math.sin(a)], [math.sin(a), math.cos(a)]])
        P[i] = (P[i] - c) @ Rm.T * .7 + c + np.array([470 + 40 * i, -230 - 25 * i])
    s['P'] = P; return s

def sh_hands(t):
    hp = PERSON.hands_mid(t); cx, cy = hp[0], hp[1] - 12
    return sh_agenda(cx, cy, 46, 38)

def sh_agenda_big(t, phase):
    sh = .6 * float(sstep(T_MAS, T_MUDAR, t)) * (1 + 2.0 * float(sstep(3.9, T_MUDAR, t))) if phase == 1 else 0
    return sh_agenda(240, 248, 210, 176, t, shake=sh)

def sh_sun1(t): return sh_sun(*SUN1, t)
def sh_sun2(t): return sh_sun(*SUN2, t)
def sh_sun0(t): return pack([], (SUN2[0], SUN2[1]))

# --- transições "limpas" (render final): o objeto se move como corpo rígido e muda de forma pelo contorno,
#     em vez de cada traço voar até um traço diferente (era o que virava rabisco no meio).
def polar_outline(c, hw, hh, rc, m, rot, n=N):
    """contorno amostrado por ângulo: retângulo (hw, hh) → círculo (rc) com m 0→1, girado de rot."""
    th = -math.pi / 2 + np.linspace(0, 2 * math.pi, n)
    ct, st = np.abs(np.cos(th)), np.abs(np.sin(th))
    rr = np.minimum(hw / np.maximum(ct, 1e-6), hh / np.maximum(st, 1e-6))
    R = rr * (1 - m) + rc * m
    return np.stack([c[0] + R * np.cos(th + rot), c[1] + R * np.sin(th + rot)], 1)

ROLL0, ROLL_D = T_MUDAR - .02, 1.0       # agenda → embola → rola → sol se pondo (4,41–5,41 s)
def roll_center(u):
    # a rajada joga a agenda para a direita (cai por fora da legenda), ela quica e rola de volta até o lugar do sol
    x = 240 + 165 * float(e_out(c01(u / .42))) - (240 + 165 - SUN1[0]) * float(e_io(c01((u - .6) / .22)))
    y = 248 + (GROUND - SUN1[2] - 248) * float(c01((u - .1) / .48)) ** 2
    y += -24 * math.sin(math.pi * float(c01(u / .3)))               # a rajada levanta um pouco
    y += -12 * math.sin(math.pi * float(c01((u - .58) / .16)))      # quique ao tocar o chão
    y += SUN1[2] * float(e_io(c01((u - .8) / .2)))                 # afunda no horizonte
    return np.array([x, y])

def sh_roll(t):
    if t >= ROLL0 + ROLL_D: return sh_sun1(t)
    u = float(c01((t - ROLL0) / ROLL_D))
    c = roll_center(u)
    c = c + 1.8 * (1 - float(c01(u / .1))) * np.array([math.sin(t * 61), math.cos(t * 47)])
    m = float(e_io(c01((u - .04) / .46)))
    sc = 1 - .5 * float(e_io(c01(u / .45)))
    rot = 1.5 * math.pi * float(e_out(c01(u / .55))) - (240 + 165 - SUN1[0]) / SUN1[2] * float(e_io(c01((u - .6) / .22)))
    P = np.zeros((M, N, 2)); A = np.zeros(M); TR = np.zeros(M); B = np.zeros(M)
    P[:] = c
    P[0] = polar_outline(c, 105 * sc, 88 * sc, SUN1[2], m, rot)
    TR[0] = 1; B[0] = .9 + .05 * u; A[0] = m          # a agenda (tinta) vira sol (ocre) enquanto embola
    if u < .78:     # linhas internas da agenda: giram junto e se recolhem (embola)
        ag = sh_agenda(240, 248, 210, 176)
        Rm = np.array([[math.cos(rot), -math.sin(rot)], [math.sin(rot), math.cos(rot)]])
        k = 1 - float(e_io(c01(u / .3)))
        for i in range(1, 7):
            P[i] = (ag['P'][i] - np.array([240.0, 248.0])) * sc @ Rm.T + c
            TR[i] = k; B[i] = ag['B'][i] * (.4 + .6 * k)
    else:           # raios do sol nascem do anel, um a um
        su = sh_sun(c[0], c[1], SUN1[2], t)
        for i in range(1, 6):
            P[i] = su['P'][i]; B[i] = su['B'][i]; A[i] = 1
            TR[i] = float(e_out(c01((u - .78 - .025 * (i - 1)) / .12)))
    return dict(P=P, A=A, TR=TR, B=B)
sh_roll.full = True

RISE0, RISE_D = T_OLHE + .55, 1.1        # o sol nasce à esquerda (36,63–37,73 s): sobe de trás do horizonte
def sh_rise(t):
    if t < RISE0: return pack([], (SUN2[0], GROUND + 80))
    u = float(c01((t - RISE0) / RISE_D))
    cy = GROUND + (SUN2[2] + 8) * (1 - float(e_out(c01(u / .6))))
    su = sh_sun(SUN2[0], cy, SUN2[2], t)
    for i in range(1, 6):
        su['TR'][i] = float(e_out(c01((u - .5 - .06 * (i - 1)) / .2)))
    return su
sh_rise.full = True

# atos do objeto: (t0, estado, dur, escalonamento entre traços, onda ao longo do traço, arco)
OBJ_ACTS = [
    (0.0, sh_hands, 0, 0, 0, 0),
    (T_PLANOS - .02, lambda t: sh_agenda_big(t, 1), .62, .10, .10, .18),
    (ROLL0, sh_roll, ROLL_D, 0, 0, 0),
    (T_COMOSE + .25, sh_clock, .85, .18, .12, .3),
    (T_PLANEJAR - .06, sh_list, .42, .12, .08, .25),
    (T_ORGANIZAR - .06, lambda t: sh_agenda_big(t, 2), .42, .10, .08, .25),
    (T_TRABALHAR - .06, sh_stairs, .62, .14, .10, .2),
    (T_CIRC - .02, sh_blown, .9, .2, .15, .12),
    (35.4, sh_rise, RISE_D, 0, 0, 0),
]

def obj_blend(a, b, t, t0, dur, stag, along, arc):
    i = np.arange(M)[:, None]; j = np.arange(N)[None, :]
    u = c01((t - t0 - stag * i / M - along * j / N) / dur)
    e = e_io(u); bump = np.sin(math.pi * e)
    d = b['P'] - a['P']; perp = np.stack([-d[..., 1], d[..., 0]], -1)
    P = a['P'] + d * e[..., None] + perp * (arc * bump)[..., None]
    us = c01((t - t0 - stag * np.arange(M) / M - along * .5) / dur); es = e_io(us)
    out = dict(P=P, A=a['A'] + (b['A'] - a['A']) * es, TR=a['TR'] + (b['TR'] - a['TR']) * es,
               B=(a['B'] + (b['B'] - a['B']) * es) * (1 + .35 * np.sin(math.pi * es)))
    # traço que nasce de um ponto degenerado: aparece com o comprimento já crescendo; o que some, encolhe
    return out

def obj_state(t):
    def ev(k):
        t0, fn, dur, stag, along, arc = OBJ_ACTS[k]
        if k == 0 or getattr(fn, 'full', False): return fn(t)
        if t >= t0 + dur + stag + along: return fn(t)
        return obj_blend(ev(k - 1), fn(t), t, t0, dur, stag, along, arc)
    k = 0
    for i, a in enumerate(OBJ_ACTS):
        if t >= a[0]: k = i
    return ev(k)

def sun_clip(t):
    """peso do recorte no horizonte (sol se pondo)"""
    return float(sstep(T_MUDAR + .6, T_MUDAR + .78, t) * (1 - sstep(T_COMOSE + .2, T_COMOSE + .6, t))
                 + sstep(35.45, 35.6, t))

def sun_amt(t):
    return float(sstep(T_MUDAR + .4, T_MUDAR + 1.2, t) * (1 - sstep(T_COMOSE + .2, T_COMOSE + .7, t)) + sstep(T_OLHE, T_OLHE + 1.2, t))

# ------------------------------------------------------------------ PESSOA (palito, um traço só, curvas contínuas)
TH, SH_, TOR, HR, UA, FA = 42.0, 42.0, 56.0, 15.0, 33.0, 33.0

def P_(**kw):
    p = dict(lean=0.0, tilt=0.0, aN=(.14, .22), aF=(-.12, .2), lN=(.07, .05), lF=(-.08, .06), swing=1.0)
    p.update(kw); return p

STAND = P_()
HOLD = P_(aN=(.55, 1.35), aF=(.42, 1.45), tilt=-.12, swing=0)
OKP = P_(aN=(1.15, 1.35), aF=(-.1, .2), tilt=.12)
WORRY = P_(aN=(.62, 1.4), aF=(.5, 1.5), tilt=-.28, lean=-.04, swing=0)
STUMB = P_(lean=-.42, tilt=-.35, aN=(2.5, .5), aF=(-2.2, -.4), lN=(1.0, .3), lF=(-.15, .25), swing=0)
LOOKU = P_(tilt=.42, lean=-.06, aN=(.2, .25))
OPEN = P_(tilt=.30, aN=(1.95, .1), aF=(-1.95, -.1), lean=-.04)
POINT = P_(aN=(1.62, .05), tilt=.05, lean=.03)
THINK = P_(aN=(.45, 2.55), aF=(.3, 1.2), tilt=.18, swing=0)
CMD = P_(aN=(2.5, .12), tilt=.45, lean=.02)
DIZZY = P_(aN=(1.2, .6), aF=(-1.4, -.4), lean=-.12, tilt=-.2)
PRES1 = P_(aN=(2.25, .25), tilt=.32)
PRES2 = P_(aF=(2.25, .25), aN=(-.2, .2), tilt=.32)
CHEER = P_(aN=(2.75, .15), aF=(-2.75, -.15), tilt=.3)
FALL = P_(lean=-.3, tilt=-.2, aN=(2.3, .6), aF=(-2.0, -.5), lN=(.8, 1.0), lF=(.4, 1.2), swing=0)
LAND = P_(lean=.32, tilt=-.1, lN=(1.05, 1.9), lF=(.75, 1.7), aN=(.7, .6), aF=(.5, .6), swing=0)
REACH = P_(aN=(2.95, .05), aF=(.4, .4), tilt=.55, lean=-.05)
LOOKB = P_(tilt=-.08, aN=(.12, .2))
WALKP = P_()

POSES = [(0, HOLD), (T_PLANOS - .05, HOLD), (T_PLANOS + .2, LOOKU), (T_OK - .1, OKP), (T_MAS - .1, OKP), (T_MAS + .2, WORRY),
         (T_MUDAR, WORRY), (T_MUDAR + .12, STUMB), (T_MUDAR + .55, STUMB), (T_MUDAR + 1.0, STAND),
         (T_TIAGO + .1, STAND), (T_TIAGO + .5, LOOKU), (8.1, LOOKU), (8.3, STAND), (T_SENHOR, STAND), (T_SENHOR + .5, LOOKU),
         (T_QUISER, LOOKU), (T_QUISER + .35, OPEN), (T_ESE, OPEN), (T_ESE + .4, STAND),
         (T_ISTO - .1, STAND), (T_ISTO + .12, POINT), (T_AQUILO - .3, POINT), (T_AQUILO - .1, STAND), (T_AQUILO + .12, POINT),
         (T_CONTEXTO, POINT), (T_CONTEXTO + .5, THINK), (T_FUTURO, THINK), (T_FUTURO + .4, LOOKU), (T_CONTROLAR - .15, LOOKU),
         (T_CONTROLAR + .1, CMD), (21.9, CMD), (22.15, DIZZY), (22.7, DIZZY), (T_PODEMOS + .05, STAND),
         (T_PLANEJAR - .08, STAND), (T_PLANEJAR + .1, PRES1), (T_ORGANIZAR - .08, PRES1), (T_ORGANIZAR + .1, PRES2),
         (T_COMPR + .3, PRES2), (T_COMPR + .6, PRES1), (T_TRABALHAR - .1, PRES1), (T_TRABALHAR + .2, WALKP),
         (T_CERTO - .1, WALKP), (T_CERTO + .1, CHEER), (29.9, CHEER), (30.4, LOOKU), (T_CIRC, LOOKU),
         (T_CIRC + .1, FALL), (33.2, FALL), (33.32, LAND), (33.55, LAND), (33.9, LOOKU), (34.15, LAND), (34.3, REACH),
         (35.6, REACH), (36.0, STAND), (T_OLHE + .3, LOOKB), (40.2, LOOKB), (40.6, LOOKU), (T_FIM, STAND), (45, WALKP)]

FACE = [(0, 1), (T_ISTO - .2, 1), (T_ISTO + .05, -1), (T_AQUILO - .25, -1), (T_AQUILO, 1), (T_OLHE + .05, 1), (T_OLHE + .4, -1),
        (T_PENDENTE - .25, -1), (T_PENDENTE + .1, 1), (45, 1)]

XK = [(0, 34), (T_PLANOS - .05, 150), (T_MUDAR + .05, 150), (T_MUDAR + .6, 118), (5.45, 118), (7.6, 240), (T_TRABALHAR + .15, 240),
      (27.9, 384), (T_CIRC + .1, 384), (33.3, 368), (T_FIM + .1, 368), (45, 560)]

def ground_at(x, t):
    ws = 1.0 if t < T_CIRC + .05 else (1 - float(c01((t - T_CIRC - .05) / .32)) ** 2)
    pres = float(sstep(T_TRABALHAR + .1, T_TRABALHAR + .6, t))
    h = 0.0
    for xa, lv in ((STX[0], 1), (STX[1], 2), (STX[2], 3)):
        h = max(h, lv * STR * float(sstep(xa - 6, xa + 6, x)))
    if x > STX[3] + 4: h = 0.0
    return GROUND - h * ws * pres

def mixpose(a, b, u):
    out = {}
    for k in a:
        if isinstance(a[k], tuple): out[k] = tuple(x + (y - x) * u for x, y in zip(a[k], b[k]))
        else: out[k] = a[k] + (b[k] - a[k]) * u
    return out

def pose_at(t):
    ks = POSES
    if t <= ks[0][0]: return dict(ks[0][1])
    for (t0, a), (t1, b) in zip(ks, ks[1:]):
        if t <= t1:
            u = float(c01((t - t0) / max(t1 - t0, 1e-6)))
            return mixpose(a, b, float(e_back(u, .9)) if t1 - t0 < .8 else float(e_io(u)))
    return dict(ks[-1][1])

class Person:
    def x_at(self, t): return float(key(t, XK))
    def face(self, t): return float(key(t, FACE))
    def air(self, t):
        a = hop(t, T_MUDAR + .1, .45, 14) + hop(t, T_CERTO + .05, .42, 30) + hop(t, 34.2, .62, 46)
        for tb in (T_PLANEJAR, T_ORGANIZAR, T_COMPR): a += hop(t, tb - .05, .2, 7)
        # sobe os degraus com pulinhos
        for xs in STX[:3]:
            pass
        return a

    def joints(self, t):
        # follow-through: antebraço e cabeça chegam depois
        p = pose_at(t); pl = pose_at(t - .07); ph = pose_at(t - .09)
        f = self.face(t); x = self.x_at(t)
        v = (self.x_at(t + .02) - self.x_at(t - .02)) / .04
        w = float(c01(abs(v) / 45))
        ph_ = x / 15.0
        wobble = 0.0
        if 22.1 < t < 22.8: wobble = .25 * math.sin(14 * t) * float(sstep(22.1, 22.3, t) * (1 - sstep(22.55, 22.8, t)))
        lean = p['lean'] + .08 * w + wobble; tilt = ph['tilt'] + .5 * wobble
        breath = .02 * math.sin(2 * math.pi * .35 * t)
        legs = {}
        for side, sgn in (('N', 1), ('F', -1)):
            th, kn = p['l' + side]
            wt = .48 * math.sin(ph_ + (0 if sgn > 0 else math.pi))
            wk = .1 + .7 * max(0.0, math.sin(ph_ + 1.4 + (0 if sgn > 0 else math.pi)))
            th = th + (wt - th) * w; kn = kn + (wk - kn) * w
            legs[side] = (th, kn)
        arms = {}
        for side, sgn in (('N', 1), ('F', -1)):
            ua, _ = p['a' + side]; _, eb = pl['a' + side]
            sw = p['swing'] * w
            ua = ua + (-.38 * math.sin(ph_ + (0 if sgn > 0 else math.pi)) - ua) * sw
            eb = eb + (.35 - eb) * sw
            arms[side] = (ua + breath, eb)
        def dv(a): return np.array([f * math.sin(a), math.cos(a)])
        hip0 = np.zeros(2); feet = {}
        for s, (th, kn) in legs.items():
            k_ = hip0 + TH * dv(th); feet[s] = (k_, k_ + SH_ * dv(th - kn))
        drop = max(feet['N'][1][1], feet['F'][1][1])
        g = ground_at(x, t)
        hip = np.array([x, g - drop - self.air(t)])
        J = dict(hip=hip, face=f)
        for s in ('N', 'F'):
            J['knee' + s] = hip + feet[s][0]; J['foot' + s] = hip + feet[s][1]
        up = np.array([f * math.sin(lean), -math.cos(lean)])
        J['neck'] = hip + TOR * up
        J['spc'] = hip + TOR * .5 * up + np.array([f * 3.0, 0])
        sh = hip + (TOR - 5) * up
        hd = lean - .6 * tilt
        J['head'] = J['neck'] + (HR + 2) * np.array([f * math.sin(hd) * .9, -math.cos(hd)])
        J['tilt'] = hd
        for s in ('N', 'F'):
            ua, eb = arms[s]
            el = sh + UA * dv(ua + lean); hn = el + FA * dv(ua + eb + lean)
            J['sh' + s] = sh; J['elb' + s] = el; J['hand' + s] = hn
        return J

    def hands_mid(self, t):
        J = self.joints(t); return (J['handN'] + J['handF']) / 2

    def strokes(self, t):
        J = self.joints(t); out = []
        def limb(a, j, b):
            m = (a + b) / 2; c = m + (j - m) * 1.6
            return quad(a, c, b)
        out.append((limb(J['hip'], J['kneeF'], J['footF']), .72))
        out.append((limb(J['shF'], J['elbF'], J['handF']), .72))
        out.append((quad(J['hip'], J['spc'], J['neck']), 1.0))
        out.append((limb(J['hip'], J['kneeN'], J['footN']), 1.0))
        out.append((limb(J['shN'], J['elbN'], J['handN']), 1.0))
        out.append((circle(J['head'], HR, 30), 1.0))
        return out, J

PERSON = Person()

# ------------------------------------------------------------------ vagalume (luz-guia, cor de destaque)
TITLE_X, TITLE_Y = 34.0, 150.0
def mask_text(s, size, font=F_SCR):
    f = ImageFont.truetype(font, size * SS)
    img = Image.new('L', (W * SS, H * SS), 0); d = ImageDraw.Draw(img)
    bb = d.textbbox((0, 0), s, font=f)
    d.text((TITLE_X * SS - bb[0], TITLE_Y * SS - (bb[1] + bb[3]) / 2), s, font=f, fill=255, stroke_width=1, stroke_fill=255)   # um pouco mais de tinta: lê no celular
    a = np.asarray(img, np.float32) / 255
    return a.reshape(H, SS, W, SS).mean((1, 3)), (bb[2] - bb[0]) / SS
TXT_T, TXT_T_W = mask_text('Tiago 4:15', 66)
TXT_C, TXT_C_W = mask_text('continua...', 64)
WR_T = (T_TIAGO + .02, T_15 + .35)        # escrita do título
WR_C = (T_FIM + .35, T_FIM + 1.9)

def write_front(t, wr, wdt):
    return TITLE_X - 6 + (wdt + 12) * float(c01((t - wr[0]) / (wr[1] - wr[0])))

STAR_C = np.array([392.0, 252.0])
def star_pos(t):
    u = float(e_io(c01((t - T_FORA) / 2.2)))
    return STAR_C + np.array([12.0, -150.0]) * u, 1 - .5 * u

def firefly(t):
    J = PERSON.joints(t)
    cells = agenda_cells(240, 248, 210, 176)
    if t < T_PLANOS:
        p = J['handN'] + np.array([22 + 6 * math.sin(3 * t), -40 + 5 * math.sin(2.3 * t)])
    elif t < 2.45:
        ts = [T_PLANOS + .35 + .17 * k for k in range(5)]
        pts = [cells[k] for k in (0, 1, 2, 4, 5)]
        if t < ts[0]:
            a = J['handN'] + np.array([22, -40]); u = float(e_io(c01((t - T_PLANOS) / .35))); p = a + (np.array(pts[0]) - a) * u
        else:
            p = np.array([np.interp(t, ts, [q[0] for q in pts]), np.interp(t, ts, [q[1] for q in pts])])
    elif t < T_MUDAR:
        p = np.array([360.0 + 8 * math.sin(2 * t), 150 + 6 * math.cos(1.7 * t)])
    elif t < WR_T[0]:
        u = float(e_io(c01((t - T_MUDAR) / (WR_T[0] - T_MUDAR))))
        a = np.array([360.0, 150]); b = np.array([TITLE_X - 6, TITLE_Y])
        p = a + (b - a) * u + np.array([90 * math.sin(math.pi * u), -60 * math.sin(math.pi * u)])
    elif t < WR_T[1] + .1:
        p = np.array([write_front(t, WR_T, TXT_T_W), TITLE_Y + 16 * math.sin(9 * t)])
    elif t < T_SENHOR:
        u = float(e_io(c01((t - WR_T[1] - .1) / .8)))
        a = np.array([TITLE_X + TXT_T_W + 6, TITLE_Y]); b = np.array([SUN1[0], SUN1[1] - SUN1[2] - 34])
        p = a + (b - a) * u + np.array([1.5 * math.sin(.8 * t), 1.5 * math.cos(.7 * t)])
    elif t < T_ISTO - .1:
        u = float(e_io(c01((t - T_SENHOR - .1) / 1.0)))
        a = np.array([SUN1[0], SUN1[1] - SUN1[2] - 34]); b = J['head'] + np.array([-30, -36])
        p = a + (b - a) * u + np.array([0, -50 * math.sin(math.pi * u)]) + np.array([4 * math.sin(2 * t), 3 * math.cos(1.6 * t)]) * u
    elif t < T_CONTEXTO + .2:
        hb, bb = np.array(ICON_ISTO[:2]), np.array(ICON_AQUILO[:2])
        a = J['head'] + np.array([-30, -36])
        if t < T_AQUILO:
            u = float(e_io(c01((t - T_ISTO + .1) / .45))); p = a + (hb - np.array([0, 40]) - a) * u
        else:
            u = float(e_io(c01((t - T_AQUILO) / .55))); p = hb - np.array([0, 40]) + (bb - np.array([0, 40]) - hb + np.array([0, 40])) * u
            p = p + np.array([0, -40 * math.sin(math.pi * u)])
        p = p + np.array([3 * math.sin(2.4 * t), 3 * math.cos(1.9 * t)])
    elif t < T_PLANEJAR + .1:
        u = float(e_io(c01((t - T_CONTEXTO - .2) / 1.2)))
        a = np.array(ICON_AQUILO[:2]) - np.array([0, 40]); b = J['head'] + np.array([34, -34])
        p = a + (b - a) * u + np.array([5 * math.sin(1.4 * t), 4 * math.cos(1.1 * t)])
        if t > T_CONTROLAR:
            am, _ = clock_angles(t); tip = np.array([CLK[0] + 64 * math.sin(am), CLK[1] - 64 * math.cos(am)])
            v = float(sstep(T_CONTROLAR, T_CONTROLAR + .25, t) * (1 - sstep(22.6, 23.1, t)))
            p = p + (tip - p) * v
    elif t < T_ORGANIZAR + .1:
        k = int(c01((t - T_PLANEJAR - .25) / .32) * 2.999) if t > T_PLANEJAR + .25 else 0
        y = LIST_Y[min(2, max(0, int((t - T_PLANEJAR - .1) / .32)))]
        p = np.array([130.0 + 6 * math.sin(8 * t), y - 4])
    elif t < T_TRABALHAR:
        ts = [T_COMPR + .02 + .16 * k for k in range(5)]
        cs = agenda_cells(240, 248, 210, 176); sel = [cs[k] for k in COMP_CELLS]
        if t < ts[0]:
            p = np.array([130.0, LIST_Y[2]]) + (np.array(sel[0]) - np.array([130.0, LIST_Y[2]])) * float(e_io(c01((t - T_ORGANIZAR - .1) / .45)))
        else:
            p = np.array([np.interp(t, ts, [q[0] for q in sel]), np.interp(t, ts, [q[1] for q in sel])])
    elif t < T_OLHE:
        sp, sc = star_pos(t)
        a = np.array(agenda_cells(240, 248, 210, 176)[COMP_CELLS[-1]])
        u = float(e_io(c01((t - T_TRABALHAR) / .9)))
        p = a + (sp - a) * u
    elif t < T_FIM + .2:
        sp, _ = star_pos(T_OLHE)
        u = float(e_io(c01((t - T_OLHE) / 1.4)))
        b = J['head'] + np.array([-34, -30])
        p = sp + (b - sp) * u + np.array([-60 * math.sin(math.pi * u), 0]) + np.array([3 * math.sin(2 * t), 3 * math.cos(1.7 * t)]) * u
    elif t < WR_C[0]:
        u = float(e_io(c01((t - T_FIM - .2) / (WR_C[0] - T_FIM - .2))))
        a = J['head'] + np.array([-34, -30]); b = np.array([TITLE_X - 6, TITLE_Y])
        p = a + (b - a) * u
    else:
        p = np.array([write_front(t, WR_C, TXT_C_W), TITLE_Y + 10 * math.sin(9 * t)])
        if t > WR_C[1]: p = np.array([TITLE_X + TXT_C_W + 18, TITLE_Y - 22 + 4 * math.sin(2 * t)])
    return p

COMP_CELLS = (0, 2, 3, 4, 5)
ICON_ISTO = (96.0, 560.0)
ICON_AQUILO = (384.0, 560.0)

def icon_house(c, s):
    x, y = c
    return [[(x - 18 * s, y + 16 * s), (x - 18 * s, y - 4 * s), (x, y - 20 * s), (x + 18 * s, y - 4 * s), (x + 18 * s, y + 16 * s), (x - 18 * s, y + 16 * s)],
            [(x - 5 * s, y + 16 * s), (x - 5 * s, y + 4 * s), (x + 5 * s, y + 4 * s), (x + 5 * s, y + 16 * s)]]
def icon_case(c, s):
    x, y = c
    return [list(rect(x - 20 * s, y - 8 * s, x + 20 * s, y + 16 * s, 4 * s + .1)),
            [(x - 7 * s, y - 8 * s), (x - 7 * s, y - 15 * s), (x + 7 * s, y - 15 * s), (x + 7 * s, y - 8 * s)]]

# ------------------------------------------------------------------ câmera
CAM = [(0, (150, 486, 1.35)), (T_PLANOS - .05, (150, 486, 1.35)), (T_PLANOS + .6, (240, 427, 1.0)), (T_MAS, (240, 427, 1.0)),
       (T_MUDAR - .05, (240, 438, 1.04)), (T_MUDAR + .45, (282, 430, 1.0)), (5.6, (282, 430, 1.0)), (7.7, (240, 427, 1.0)),
       (T_ESE, (240, 427, 1.0)), (T_ESE + .5, (240, 452, 1.06)), (T_CONTEXTO, (240, 452, 1.06)), (T_COMOSE, (240, 472, 1.14)),
       (T_COMOSE + .7, (240, 427, 1.0)), (T_PODEMOS, (240, 427, 1.0)),
       (T_PLANEJAR - .05, (240, 427, 1.0)), (T_PLANEJAR + .18, (236, 430, 1.05)), (T_ORGANIZAR - .05, (236, 430, 1.03)),
       (T_ORGANIZAR + .18, (244, 427, 1.08)), (T_TRABALHAR - .05, (244, 427, 1.04)), (T_TRABALHAR + .5, (280, 420, 1.0)),
       (27.9, (318, 372, 1.04)), (T_CERTO, (318, 360, 1.04)), (T_CERTO + .2, (322, 336, 1.06)), (30.2, (318, 356, 1.04)),
       (T_CIRC, (318, 378, 1.0)), (33.5, (318, 427, 1.0)), (T_FORA, (318, 427, 1.0)), (35.2, (330, 372, 1.0)), (T_OLHE, (330, 372, 1.0)),
       (T_OLHE + 1.3, (262, 462, .86)), (45, (262, 462, .86))]

def camera(t):
    cx, cy, z = key(t, CAM)
    sk = 0.0
    for t0, a in ((T_MUDAR, 7), (T_CIRC, 6), (T_CONTROLAR + .3, 2.5)):
        if t0 <= t < t0 + .6: sk += a * math.exp(-(t - t0) / .14)
    return np.array([cx + sk * math.sin(t * 71), cy + sk * math.cos(t * 53)]), z

def to_scr(p, C, z):
    p = np.asarray(p, float)
    return (p - C) * z + np.array([W / 2, H / 2])

# ------------------------------------------------------------------ fundo: papel creme do 09 (manchas + fibras + grão), preso ao papel
def _h1(n): n = np.sin(n * 127.1 + 311.7) * 43758.5453; return n - np.floor(n)
def vnoise(x):
    x = np.asarray(x, float); i = np.floor(x); f = x - i; u = f * f * (3 - 2 * f)
    return _h1(i) + (_h1(i + 1) - _h1(i)) * u

TEX_O = np.array([-170.0, -170.0])       # canto do papel no mundo (1 px de textura = 1 unidade do mundo)
TEX_W, TEX_H = 960, 1320
def make_paper():
    rg = np.random.default_rng(11)
    def smooth_noise(cells_y, cells_x, sig):
        a = rg.normal(size=(cells_y, cells_x)).astype(np.float32)
        a = ndzoom(a, (TEX_H / cells_y, TEX_W / cells_x), order=3)[:TEX_H, :TEX_W]
        a = gaussian_filter(a, sig); return a / (a.std() + 1e-6)
    mottle = .042 * smooth_noise(13, 10, 30) + .026 * smooth_noise(40, 30, 8)
    fib = Image.new('L', (TEX_W, TEX_H), 128); d = ImageDraw.Draw(fib)
    for _ in range(5200):
        x, y = rg.random() * TEX_W, rg.random() * TEX_H
        L, a, bend = 5 + rg.random() * 26, rg.random() * 2 * math.pi, (rg.random() - .5) * .9
        pts = [(x + math.cos(a + bend * (1 - k / 4)) * L * k / 4, y + math.sin(a + bend * (1 - k / 4)) * L * k / 4) for k in range(5)]
        v = 128 + int(18 + rg.random() * 26) if rg.random() < .6 else 128 - int(8 + rg.random() * 14)
        d.line(pts, fill=v, width=1)
    fib = gaussian_filter(np.asarray(fib, np.float32), .55)
    fine = gaussian_filter(rg.normal(size=(TEX_H, TEX_W)).astype(np.float32), .7)
    tex = .5 + mottle + (fib - 128) / 255 * .75 + .05 * fine
    return np.clip(tex, 0, 1).astype(np.float32)
PAPER_TEX = Image.fromarray(make_paper(), 'F')

def paper_sample(C, z):
    a = 1 / z
    data = (a, 0, -W / 2 * a + C[0] - TEX_O[0], 0, a, -H / 2 * a + C[1] - TEX_O[1])
    return np.asarray(PAPER_TEX.transform((W, H), Image.AFFINE, data, resample=Image.BILINEAR), np.float32)

_YY, _XX = np.mgrid[0:H, 0:W].astype(np.float32)
_VIG = c01((np.hypot(_XX - W / 2, _YY - H / 2) - H * .35) / (H * .70)) ** 1.4
VIG_COL = np.array([90, 70, 50], np.float32) / 255

def background(t, C, z):
    tex = paper_sample(C, z)
    bg = PAPER[None, None] + (tex - .5)[..., None] * np.array([.16, .16, .17], np.float32)
    return bg, tex

def pen_shadow(tip, z, alpha):
    """sombra diagonal suave da caneta acima do papel (como no 09): uma cunha borrada da ponta para baixo-direita."""
    if alpha <= .005: return None
    k = 1.25 * z; dx, dy = .56, .83; nx, ny = -dy, dx
    L, w0, w1, off = 560 * k, 1.2 * k + 1.5, 18 * k, 7 * max(1, k * .4)
    x, y = tip / 2
    im = Image.new('L', (W // 2, H // 2), 0); d = ImageDraw.Draw(im)
    poly = [(x + (dx * off + nx * w0) / 2, y + (dy * off + ny * w0) / 2), (x + (dx * L + nx * w1) / 2, y + (dy * L + ny * w1) / 2),
            (x + (dx * L - nx * w1) / 2, y + (dy * L - ny * w1) / 2), (x + (dx * off - nx * w0) / 2, y + (dy * off - ny * w0) / 2)]
    d.polygon(poly, fill=255)
    m = gaussian_filter(np.asarray(im, np.float32) / 255, (3 + 2.2 * k) / 2)
    m = np.repeat(np.repeat(m, 2, 0), 2, 1)
    return m * alpha

# ------------------------------------------------------------------ legenda (palavra-chave da frase em amarelo)
KEYW = {'planos', 'mudar', 'tiago', '15', 'senhor', 'vivermos', 'isto', 'aquilo', 'segurança', 'futuro', 'controlar',
        'planejar', 'organizar', 'compromissos', 'trabalhar', 'objetivos', 'certo', 'reconhecer', 'circunstâncias',
        'alcance', 'realizar', 'pendente'}
def norm(w): return w.lower().strip('.,:?!;')
def build_groups():
    ws = PAL['palavras']; groups = []; cur = []; chars = 0
    for w in ws:
        txt = w['w']
        if cur and (chars + len(txt) > 15 or len(cur) >= 3): groups.append(cur); cur = []; chars = 0
        cur.append(w); chars += len(txt) + 1
        if txt[-1] in '.,:?!' or txt == 'lemos': groups.append(cur); cur = []; chars = 0
    if cur: groups.append(cur)
    out = []
    for i, gr in enumerate(groups):
        t0 = gr[0]['s'] - .04
        nxt = groups[i + 1][0]['s'] - .04 if i + 1 < len(groups) else 99
        out.append(dict(words=gr, t0=t0, t1=min(nxt, gr[-1]['e'] + .45)))
    return out
GROUPS = build_groups()
CAP_Y = 436
CAP_SIZE, CAP_LH = 35, 46
YEL = (255, 224, 26)                    # #FFE01A, marca-texto do 09
_CF = []
def capfont():
    if not _CF:
        f = ImageFont.truetype(F_CAP, CAP_SIZE * SS)
        try: f.set_variation_by_axes([700])
        except Exception: pass
        _CF.append(f)
    return _CF[0]

def _hash(s):
    h = 7
    for ch in s: h = (h * 31 + ord(ch)) % 9973
    return h / 9973

def _qbez(a, c, b, n=10):
    u = np.linspace(0, 1, n)[:, None]; a, c, b = (np.asarray(v, float) for v in (a, c, b))
    return (1 - u) ** 2 * a + 2 * (1 - u) * u * c + u * u * b

def highlighter_poly(x, yc, wd, key, sc):
    """traço de marca-texto feito à mão (inclinação leve, pontas de feltro), igual ao subs.js do 09. Coordenadas já em SS."""
    r = _hash(key); tilt = (r - .5) * .05; h = CAP_SIZE * .8 * sc; pad = 6 * sc
    x0, x1 = x - pad, x + wd + pad; yc = yc + CAP_SIZE * .04 * sc; e = sc
    top = _qbez((x0 + 3 * e, yc - h / 2 + e), ((x0 + x1) / 2, yc - h / 2 - 2 * e + r * 3 * e), (x1 - 2 * e, yc - h / 2 + 2 * e))
    rt = _qbez((x1 - 2 * e, yc - h / 2 + 2 * e), (x1 + 4 * e, yc), (x1, yc + h / 2 - e))
    bot = _qbez((x1, yc + h / 2 - e), ((x0 + x1) / 2, yc + h / 2 + 2 * e - r * 3 * e), (x0, yc + h / 2))
    lf = _qbez((x0, yc + h / 2), (x0 - 4 * e, yc), (x0 + 3 * e, yc - h / 2 + e))
    P = np.vstack([top, rt, bot, lf]); cx = (x0 + x1) / 2
    Rm = np.array([[math.cos(tilt), -math.sin(tilt)], [math.sin(tilt), math.cos(tilt)]])
    P = (P - [cx, yc]) @ Rm.T + [cx, yc]
    streak = [(x0 + 4 * e, yc + h * .22), (x1 - 4 * e, yc + h * .22), (x1 - 4 * e, yc + h * .34), (x0 + 4 * e, yc + h * .34)]
    streak = (np.asarray(streak) - [cx, yc]) @ Rm.T + [cx, yc]
    return [tuple(p) for p in P], [tuple(p) for p in streak]

def caption_layer(t):
    """legenda do 09 sobre os grupos/tempos/posição do 05: Fredoka 700 em tinta, cada palavra escrita da esquerda para
    a direita no seu tempo exato, palavra-chave sobre o marca-texto amarelo, halo de papel atrás (traço não cruza letra).
    Devolve (y0, halo, yel, ink) em faixa de tela, ou None."""
    g = next((g for g in GROUPS if g['t0'] <= t < g['t1']), None)
    if g is None: return None
    f = capfont(); sc = SS
    words = [w['w'] for w in g['words']]
    tmp = ImageDraw.Draw(Image.new('L', (8, 8)))
    sp = tmp.textlength(' ', font=f); wl = [tmp.textlength(w, font=f) for w in words]
    lines = [list(range(len(words)))]
    if sum(wl) + sp * (len(words) - 1) > (W - 70) * sc: lines = [list(range(len(words) - 1)), [len(words) - 1]]
    fade = 1 - float(sstep(g['t1'] - .08, g['t1'], t))
    y0s = int(CAP_Y - CAP_LH * len(lines) / 2 - 40); hs = int(CAP_LH * len(lines) + 80)
    SW, SH_ = W * sc, hs * sc
    halo = Image.new('L', (SW, SH_), 0); yel = Image.new('L', (SW, SH_), 0); strk = Image.new('L', (SW, SH_), 0)
    ink = Image.new('L', (SW, SH_), 0)
    dh, dy, ds, di = ImageDraw.Draw(halo), ImageDraw.Draw(yel), ImageDraw.Draw(strk), ImageDraw.Draw(ink)
    clipm = Image.new('L', (SW, SH_), 0); dc = ImageDraw.Draw(clipm)
    for li, ln in enumerate(lines):
        lw = sum(wl[i] for i in ln) + sp * (len(ln) - 1); x = (SW - lw) / 2
        yc = (CAP_Y - CAP_LH * len(lines) / 2 + CAP_LH * (li + .5) - y0s) * sc
        for i in ln:
            w = g['words'][i]
            wr = float(c01((t - w['s']) / .16)); wr = wr * wr * (3 - 2 * wr)
            if wr > 0:
                dc.rectangle((x - 12 * sc, yc - CAP_SIZE * sc, x - 12 * sc + (wl[i] + 24 * sc) * wr, yc + CAP_SIZE * sc), fill=255)
                dh.text((x, yc), words[i], font=f, fill=255, anchor='lm', stroke_width=8 * sc, stroke_fill=255)
                if norm(words[i]) in KEYW:
                    poly, st = highlighter_poly(x, yc, wl[i], words[i], sc)
                    dy.polygon(poly, fill=255); ds.polygon(st, fill=255)
                di.text((x, yc), words[i], font=f, fill=255, anchor='lm')
            x += wl[i] + sp
    def dn(im, blur=0):
        a = np.asarray(im, np.float32) / 255
        if blur: a = gaussian_filter(a, blur)
        return a.reshape(hs, sc, W, sc).mean((1, 3))
    cm = dn(clipm) * fade
    return y0s, hs, np.clip(dn(halo, 4 * sc) * 1.6, 0, 1) * .95 * cm, dn(yel) * cm, dn(strk) * cm * .18, dn(ink) * cm

def apply_caption(img, t):
    c = caption_layer(t)
    if c is None: return img
    y0, hs, halo, yel, strk, ink = c
    ya, yb = max(0, y0), min(H, y0 + hs); s = slice(ya - y0, yb - y0)
    reg = img[ya:yb]
    for a, col in ((halo, PAPER), (yel, np.array(YEL, np.float32) / 255), (strk, np.array([201, 164, 0], np.float32) / 255), (ink, INK)):
        a = a[s][..., None]; reg = reg * (1 - a) + col * a
    img[ya:yb] = reg
    return img

# ------------------------------------------------------------------ desenho: traço de tinta à mão (espessura irregular + tremor sutil de caneta)
INK_W = .74          # traço de luz grosso do 05 → traço de caneta (mesma proporção entre pessoa, objeto e chão)
TREM = .75           # tremor em unidades do mundo (sutil): fixo ao longo do traço, não "ferve" de um quadro para o outro

class Canvas:
    def __init__(self, C, z):
        self.C, self.z = C, z; self.ops = []
    def line(self, pts, width, b, acc=0.0, world=True, sid=0):
        P = np.asarray(pts, float)
        if len(P) < 2 or b <= .004: return
        p = to_scr(P, self.C, self.z) if world else P.copy()
        zz = self.z if world else 1.0
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
        if s[-1] < .4: return
        # normais na tela
        dd = np.gradient(p, axis=0); ln = np.linalg.norm(dd, axis=1, keepdims=True) + 1e-9
        nrm = np.stack([-dd[:, 1], dd[:, 0]], 1) / ln
        ph = sid * 13.7
        tr = (vnoise(s / 9.0 + ph) - .5) * 1.4 + (vnoise(s / 3.7 + 40 + ph) - .5) * .55
        q = p + nrm * (tr * TREM * zz)[:, None]
        op = min(1.0, b); boost = 1 + .35 * min(1.0, max(0.0, b - 1))
        wv = width * INK_W * zz * boost * (1 + .24 * (vnoise(s / 3.1 + 7 + ph * .7) - .5))
        wv = wv * (1.06 - .06 * c01(s / 3)) * (.68 + .32 * c01((s[-1] - s) / 5))     # caneta: pousa um pouco mais grossa, sai afinando
        self.ops.append((op, acc, 'L', q, wv))
    def dot(self, c, r, b, acc=1.0, world=True):
        p = to_scr(np.asarray(c, float)[None], self.C, self.z)[0] if world else np.asarray(c, float)
        rr = r * (self.z if world else 1)
        if rr < .15 or b <= .004: return
        self.ops.append((min(1.0, b), acc, 'D', p, rr))
    def arrays(self):
        L = Image.new('L', (W * SS, H * SS), 0); A = Image.new('L', (W * SS, H * SS), 0)
        dL, dA = ImageDraw.Draw(L), ImageDraw.Draw(A)
        for op, acc, kind, q, w in sorted(self.ops, key=lambda o: o[0]):
            for d, amt in ((dL, 1 - acc), (dA, acc)):
                if amt <= .01: continue
                v = int(round(255 * op * amt))
                if kind == 'D':
                    x, y = q * SS; r = w * SS
                    d.ellipse((x - r, y - r, x + r, y + r), fill=v); continue
                Q = q * SS; R = np.maximum(w * SS / 2, .55)
                for i in range(len(Q) - 1):
                    a, bq = Q[i], Q[i + 1]; dv = bq - a; l = math.hypot(dv[0], dv[1])
                    if l > 1e-6:
                        n = np.array([-dv[1], dv[0]]) / l
                        d.polygon([tuple(a + n * R[i]), tuple(bq + n * R[i + 1]), tuple(bq - n * R[i + 1]), tuple(a - n * R[i])], fill=v)
                for i in range(len(Q)):
                    x, y = Q[i]; r = R[i]
                    d.ellipse((x - r, y - r, x + r, y + r), fill=v)
        def dn(im): return np.asarray(im, np.float32).reshape(H, SS, W, SS).mean((1, 3)) / 255
        return dn(L), dn(A)

def trim_pts(P, tr):
    if tr >= .999: return P
    if tr <= .001: return P[:1]
    k = tr * (len(P) - 1); i = int(k); f = k - i
    end = P[i] + (P[min(i + 1, len(P) - 1)] - P[i]) * f
    return np.vstack([P[:i + 1], end[None]])

def render(t, fi=0, caption=True):
    C, z = camera(t)
    cv = Canvas(C, z)
    # linha do chão (se desenha no começo); no fim, segue até a borda
    tr0 = float(e_out(c01(t / .9)))
    gx = -120 + 740 * tr0
    cv.line(np.array([[-120, GROUND], [gx, GROUND]]), 2.4, .82, sid=1)
    # pulso ao longo do chão (agora um fio ocre): do sol até os pés ("Senhor") e do começo do caminho até os pés ("realizar até aqui")
    xp = PERSON.x_at(t)
    for (ta, tb, xa, xb) in ((T_SENHOR + .05, T_QUISER + .1, SUN1[0] - SUN1[2], None), (T_REALIZAR - .05, T_AQUI + .3, -40.0, None)):
        if ta <= t <= tb + .6:
            xe = xp if xb is None else xb
            u = float(e_io(c01((t - ta) / (tb - ta)))); head = xa + (xe - xa) * u
            fade = 1 - float(c01((t - tb) / .6))
            a0, a1 = sorted([head, head + (60 if xe < xa else -60)])
            if ta > 30: a0 = xa
            cv.line(np.array([[a0, GROUND - 1.5], [a1, GROUND - 1.5]]), 4.2, 1.0 * fade, acc=1.0, sid=2)
    # marcos no caminho (fim): atrás ganham o ponto ocre com o pulso; à frente ficam vazios (pendente)
    if t > T_OLHE + .2:
        ap = float(sstep(T_OLHE + .2, T_OLHE + 1.0, t))
        for k, nx in enumerate((128.0, 188.0, 248.0, 308.0)):
            head = -40 + (xp + 40) * float(e_io(c01((t - T_REALIZAR + .05) / (T_AQUI + .35 - T_REALIZAR))))
            lit = head >= nx
            cv.line(circle((nx, GROUND), 5.5, 18), 2.4, .9 * ap, sid=10 + k)
            if lit: cv.dot((nx, GROUND), 4.2, 1.0, acc=1.0)
        for k, nx in enumerate((432.0, 500.0, 568.0)):
            pp = .45 + .35 * float(sstep(T_PENDENTE - .2, T_PENDENTE + .3, t)) * (.5 + .5 * math.sin(5 * t - k))
            cv.line(circle((nx, GROUND), 5.5, 18), 2.4, pp * ap, sid=20 + k)
    # objeto que se transforma
    S = obj_state(t); clip = sun_clip(t)
    sa = sun_amt(t)
    for i in range(M):
        b = S['B'][i]; tr = S['TR'][i]
        if b < .01 or tr < .01: continue
        P = S['P'][i].copy()
        if clip > 0:
            below = P[:, 1] > GROUND
            P[below, 1] = P[below, 1] + (GROUND - P[below, 1]) * clip
            if below.all() and clip > .9: continue
        P = trim_pts(P, tr)
        if np.ptp(P[:, 0]) + np.ptp(P[:, 1]) < .8: continue
        fl = 1 + 1.4 * math.exp(-((t - T_SENHOR - .05) / .16) ** 2) * sa
        cv.line(P, 3.4, min(1.0, b * 1.12) * (1 + .5 * (fl - 1)), acc=float(S['A'][i]), sid=30 + i)
    # compromissos (pontos ocre nas células)
    cells = agenda_cells(240, 248, 210, 176)
    if T_PLANOS + .3 < t < T_MUDAR + .25:
        for n, k in enumerate((0, 1, 2, 4, 5)):
            tl = T_PLANOS + .35 + .17 * n
            if t >= tl:
                s = float(e_back(c01((t - tl) / .2), 2.0))
                jit = .6 * float(sstep(T_MAS, T_MUDAR, t)) * np.array([math.sin(t * 50 + n), math.cos(t * 43 + n)])
                gone = 1 - float(c01((t - T_MUDAR) / .2))
                cv.dot(np.array(cells[k]) + jit * 3, 5.5 * s, 1.0 * gone, acc=1.0)
    if T_COMPR - .05 < t < T_TRABALHAR + .3:
        for n, k in enumerate(COMP_CELLS):
            tl = T_COMPR + .02 + .16 * n
            if t >= tl:
                s = float(e_back(c01((t - tl) / .2), 2.0)) * (1 - float(c01((t - T_TRABALHAR) / .25)))
                cv.dot(cells[k], 5.5 * s, 1.0, acc=1.0)
    # isto / aquilo: dois ícones que saltam
    for (c, t0, fn) in ((ICON_ISTO, T_ISTO, icon_house), (ICON_AQUILO, T_AQUILO, icon_case)):
        if t0 - .05 < t < T_CONTEXTO + .5:
            s = float(e_back(c01((t - t0) / .3), 2.2)) * (1 - float(e_io(c01((t - T_CONTEXTO) / .4))))
            if s > .02:
                for j, st in enumerate(fn(c, s)): cv.line(np.array(st, float), 3.0, .95, sid=50 + j)
    # vento (traços que passam) na mudança e nas circunstâncias
    for (t0, ys, dirn) in ((T_MUDAR - .08, (170, 230, 300, 360), 1), (T_CIRC - .08, (520, 590, 650), 1)):
        if t0 < t < t0 + .9:
            for k, y in enumerate(ys):
                u = (t - t0 - .07 * k) / .6
                if 0 < u < 1:
                    xs = np.linspace(-80, 560, 60)
                    pts = np.stack([xs, y + 10 * np.sin(xs / 60 + k) - 16 * (xs > 300) * np.sin((xs - 300) / 80) ** 2], 1)
                    a, b = c01(u * 1.6 - .5), c01(u * 1.6)
                    i0, i1 = int(a * 59), int(b * 59)
                    if i1 - i0 >= 2: cv.line(pts[i0:i1 + 1], 2.0, .6, sid=60 + k)
    # estrela-meta (o objetivo) e o "Tudo certo!"
    if t > T_TRABALHAR + .3:
        sp, sc = star_pos(t)
        a_in = float(e_back(c01((t - T_TRABALHAR - .35) / .35), 2.0))
        r1, r2 = 19 * sc * a_in, 8 * sc * a_in
        if r1 > .5:
            ang = -math.pi / 2 + .15 * math.sin(t * .9) + np.arange(11) * math.pi / 5
            rr = np.where(np.arange(11) % 2 == 0, r1, r2)
            pts = np.stack([sp[0] + rr * np.cos(ang), sp[1] + rr * np.sin(ang)], 1)
            fade_far = 1 - .35 * float(sstep(T_FORA, T_OLHE, t))
            cv.line(pts, 2.8, fade_far, sid=70)
        if T_CERTO - .05 < t < T_CERTO + .9:
            u = float(e_out(c01((t - T_CERTO + .05) / .7)))
            for k in range(8):
                a = k * math.pi / 4 + .2
                p0 = sp + (26 + 34 * u) * np.array([math.cos(a), math.sin(a)]); p1 = sp + (26 + 34 * u + 14 * (1 - u)) * np.array([math.cos(a), math.sin(a)])
                cv.line(np.array([p0, p1]), 3.0, 1.0 * (1 - u) ** .6, acc=1.0, sid=71 + k)
    # pessoa
    pop = float(e_back(c01((t - 0.0) / .35), 1.6))
    strokes, J = PERSON.strokes(t)
    for k, (pts, b) in enumerate(strokes):
        cv.line(pts, 5.0, min(1.0, .2 + b) * pop, sid=80 + k)
    # a ponta-guia (era o vagalume): uma gota de tinta ocre, com a sombra diagonal da caneta sobre o papel
    g = firefly(t)
    cv.dot(g, 4.0, 1.0, acc=1.0)
    Lr, Ar = cv.arrays()
    # textos escritos pela ponta-guia (Sacramento, tinta)
    txt = np.zeros((H, W), np.float32)
    for (m, wdt, wr, out_t) in ((TXT_T, TXT_T_W, WR_T, T_CONTEXTO), (TXT_C, TXT_C_W, WR_C, 99)):
        if wr[0] <= t < out_t + .6:
            front = write_front(t, wr, wdt)
            xs = np.arange(W, dtype=np.float32)[None, :]
            rev = c01((front - xs) / 10)
            fade = 1 - float(c01((t - out_t) / .5))
            txt = np.maximum(txt, m * rev * .92 * fade)
    Lr = np.maximum(Lr, txt)
    bg, tex = background(t, C, z)
    img = bg
    gs = to_scr(np.asarray(g)[None], C, z)[0]
    shd = pen_shadow(gs, z, .075)
    if shd is not None: img = img * (1 - shd[..., None]) + SHADOW * shd[..., None]
    # tinta: borda que embebe levemente no papel + o "dente" do papel aparecendo no traço
    tooth = 1 - .22 * c01((tex - .56) / .3)
    aL = np.clip(Lr + .2 * gaussian_filter(Lr, 1.0) * (Lr < .5), 0, 1) * .97 * tooth
    aA = np.clip(Ar + .15 * gaussian_filter(Ar, 1.0) * (Ar < .5), 0, 1) * tooth
    img = img * (1 - aL[..., None]) + INK * aL[..., None]
    img = img * (1 - aA[..., None]) + OCHRE * aA[..., None]
    img = img * (1 - .11 * _VIG[..., None] * (1 - VIG_COL))
    rg = np.random.default_rng(fi * 7 + 3)
    img = img + (rg.random((H, W, 1)).astype(np.float32) - .5) / 255 * 2.0
    if caption: img = apply_caption(img, t)
    img = img * (1 - .8 * float(sstep(44.3, 45.0, t)))      # papel não escurece aos poucos (fica sujo): só um respiro escuro no fim, como no 09
    return (np.clip(img, 0, 1) * 255 + .5).astype(np.uint8)


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'render'
    if cmd == 'still':
        sd = os.environ.get('STILLS', os.path.join(HERE, 'stills')); os.makedirs(sd, exist_ok=True)
        for ts in sys.argv[2:]:
            t = float(ts); Image.fromarray(render(t, int(round(t * FPS)))).save(os.path.join(sd, 's_%05.2f.jpg' % t), quality=90)
        print('ok', len(sys.argv) - 2); return
    if cmd == 'render':
        a, b, out = float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
        scale = os.environ.get('SCALE')        # ex.: SCALE=136:240 para teste em 240p
        os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
        vf = ['-vf', 'scale=%s' % scale] if scale else []
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H),
                               '-r', str(FPS), '-i', '-'] + vf + ['-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', out],
                              stdin=subprocess.PIPE)
        for fi in range(int(round(a * FPS)), int(round(b * FPS))):
            ff.stdin.write(render(fi / FPS, fi).tobytes())
            if fi % 150 == 0: print('frame', fi, flush=True)
        ff.stdin.close(); ff.wait(); print('wrote', out)

if __name__ == '__main__':
    main()
