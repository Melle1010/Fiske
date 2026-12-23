# Ritar den gyllene tärningen till Lyckopriser (prototyp/lycka.js) och sparar prototyp/img/tarning.webp: ett varv i RUTOR bilder, SPALTER i bredd.
# Tärningen räknas fram som en rundad kub med gropar (avståndsfunktion och strålar), så ljus, blänk och kanter blir rätt i varje vinkel.
# Den snurrar runt axeln genom 2 och 5, så varje kvarts varv visar en ny sida rakt fram: 1, 3, 6 och 4. Kör: python3 lycka/rita_tarning.py (cirka 20 s)
import os
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image

RUTOR, SPALTER, STORLEK, TATT = 36, 6, 120, 3          # TATT = strålar per bildpunkt på var ledd
RUND, HALV = .30, 1.0                                  # hörnens radie och halva sidan
PRICK, DJUP = .205, .105                               # prickens radie på ytan och hur djup gropen är
GIR, LUTA = np.radians(-27), np.radians(25)            # sedd lite från sidan och ovanifrån
UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'prototyp', 'img', 'tarning.webp')

a = .47
LAGE = {1: [(0, 0)], 2: [(-a, -a), (a, a)], 3: [(-a, -a), (0, 0), (a, a)], 4: [(-a, -a), (a, -a), (-a, a), (a, a)], 5: [(-a, -a), (a, -a), (0, 0), (-a, a), (a, a)], 6: [(-a, -a), (a, -a), (-a, 0), (a, 0), (-a, a), (a, a)]}
KR = (PRICK ** 2 + DJUP ** 2) / (2 * DJUP)             # gropen är en bit av ett klot med den här radien
def prickar():
    ut = []
    for sida, (n, u, v) in {1: ((0, 0, 1), (1, 0, 0), (0, 1, 0)), 6: ((0, 0, -1), (0, 1, 0), (1, 0, 0)), 3: ((0, 1, 0), (1, 0, 0), (0, 0, 1)), 4: ((0, -1, 0), (1, 0, 0), (0, 0, 1)), 2: ((1, 0, 0), (0, 0, 1), (0, 1, 0)), 5: ((-1, 0, 0), (0, 0, 1), (0, 1, 0))}.items():
        for p, q in LAGE[sida]:
            ut.append(np.array(n, float) * (HALV + KR - DJUP) + np.array(u, float) * p + np.array(v, float) * q)
    return np.array(ut)
PRICKAR = prickar()

def kub(p):
    q = np.abs(p) - (HALV - RUND); return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - RUND
def klot(p):
    d = np.full(p.shape[0], 9.)
    for c in PRICKAR: d = np.minimum(d, np.linalg.norm(p - c, axis=-1) - KR)
    return d
def mjukmax(x, y, k=.035):
    h = np.clip(.5 + .5 * (x - y) / k, 0, 1); return y + (x - y) * h + k * h * (1 - h)
def avstand(p): return mjukmax(kub(p), -klot(p))

def rot(x=0., y=0.):
    cx, sx, cy, sy = np.cos(x), np.sin(x), np.cos(y), np.sin(y)
    return np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
def mix(a, b, k): return a + (b - a) * k[..., None]
def trappa(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def farg(h): return (np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255) ** 2.2

def studio(r):       # det som speglas: mörkt golv, ljus himmel, en stor mjuk lampa uppe till vänster och en smal till höger
    himmel = mix(farg('#2e1503'), farg('#e8c070'), trappa(-.35, .30, r[:, 1])); himmel = mix(himmel, farg('#fff6de'), trappa(.35, .95, r[:, 1]))
    lampa = trappa(.80, .93, r @ (np.array([-.42, .68, .60]) / np.linalg.norm([-.42, .68, .60]))); smal = trappa(.93, .985, r @ (np.array([.80, .18, .57]) / np.linalg.norm([.80, .18, .57])))
    return himmel + lampa[:, None] * 2.8 + smal[:, None] * 1.6

def ruta(nr):
    n = STORLEK * TATT; V = rot(LUTA, GIR); M = V @ rot(2 * np.pi * nr / RUTOR)         # tärningens rymd till kamerans
    y, x = np.mgrid[0:n, 0:n]; s = 1.86; X = (x + .5) / n * 2 * s - s; Y = s - (y + .5) / n * 2 * s
    oga = np.array([0, 0, 11.]); rikt = np.stack([X, Y, np.zeros_like(X)], -1).reshape(-1, 3) - oga; rikt /= np.linalg.norm(rikt, axis=1, keepdims=True)
    o, d = oga @ M, rikt @ M; t = np.full(n * n, 11 - 2.1); lever = np.ones(n * n, bool); traff = np.zeros(n * n, bool)
    for _ in range(70):
        i = np.flatnonzero(lever)
        if not len(i): break
        h = avstand(o + d[i] * t[i, None]); t[i] += h * .9; traff[i[h < .0012]] = True; lever[i[(h < .0012) | (t[i] > 13.2)]] = False
    i = np.flatnonzero(traff); p = o + d[i] * t[i, None]; e = .004
    N = np.stack([avstand(p + np.eye(3)[k] * e) - avstand(p - np.eye(3)[k] * e) for k in range(3)], -1); N /= np.linalg.norm(N, axis=1, keepdims=True)
    skugga = np.clip(1 - sum((s_ - avstand(p + N * s_)) * w for s_, w in ((.06, 3.2), (.14, 1.6), (.3, .5))), .25, 1)
    prick = trappa(.012, -.012, klot(p) - .004)
    Nk, dk = N @ M.T, d[i] @ M.T; L = np.array([-.45, .75, .62]); L /= np.linalg.norm(L); R = dk - 2 * (Nk * dk).sum(1)[:, None] * Nk; kant = 1 - np.clip(-(Nk * dk).sum(1), 0, 1); f = .06 + .94 * kant ** 5
    ljus = np.clip(Nk @ L, 0, 1); runt = .5 + .5 * Nk[:, 1]
    guld = mix(farg('#d58a00'), farg('#ffcb22'), np.clip(ljus * 1.1 + runt * .1, 0, 1)); kropp = guld * (.34 + .26 * runt + .52 * ljus)[:, None] + farg('#ffcf4a') * studio(R) * .34 + studio(R) * f[:, None] * .6
    kropp = mix(kropp, farg('#6b3600'), trappa(.60, 1, kant) * .75)                       # mörkare ytterkant, så att den syns mot både vitt och guld
    vit = farg('#fffaf0') * (.50 + .28 * runt + .55 * ljus)[:, None] + studio(R) * .05
    C = np.zeros((n * n, 4)); C[i, :3] = mix(kropp, vit, prick) * skugga[:, None]; C[i, 3] = 1
    C = C.reshape(STORLEK, TATT, STORLEK, TATT, 4).mean((1, 3)); alfa = C[..., 3:]; rgb = np.clip(C[..., :3] / np.maximum(alfa, 1e-6), 0, None); m = rgb.max(-1, keepdims=True); rgb = rgb / np.maximum(m, 1e-6) * (1 - np.exp(-m * 1.7)); rgb += (1 - rgb) * np.clip(m - 1.1, 0, 1.6) / 2      # behåller guldtonen, och de starkaste blänken går mot vitt
    return np.concatenate([np.clip(rgb, 0, 1) ** (1 / 2.2), alfa], -1)

if __name__ == '__main__':
    with ProcessPoolExecutor() as p: bilder = list(p.map(ruta, range(RUTOR)))
    rader = [np.concatenate(bilder[i:i + SPALTER], 1) for i in range(0, RUTOR, SPALTER)]
    Image.fromarray((np.concatenate(rader, 0) * 255 + .5).astype(np.uint8), 'RGBA').save(UT, quality=86, method=6, alpha_quality=90); print(UT, os.path.getsize(UT) // 1024, 'kB')
