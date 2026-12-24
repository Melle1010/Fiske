# Bygger fåglarna på kartan (svan, svanunge och mås) i Blender och tar bilder av dem rakt uppifrån, en bild för varje läge i varje rörelse.
# Allt ritas två gånger, med solen från fågelns vänstra och högra sida. Spelet (liv.js) blandar de två efter hur fågeln är vänd, så ljuset stämmer.
# Kör: python faglar/rita_faglar.py            alla rörelser (cirka fyra minuter), och sedan packas de ihop till prototyp/img/faglar.webp och prototyp/faglar.js
#      python faglar/rita_faglar.py fly,simma  bara några. Sist: python faglar/rita_faglar.py packa      (behöver bpy, numpy och Pillow)
#      python faglar/rita_faglar.py varld=afrika [simma,flyga | packa]      fåglarna i en annan värld (sist i filen), till prototyp/img/varldar/<id>/faglar.webp och prototyp/varldar/<id>/faglar.js
import json, math, os, sys, tempfile
import numpy as np
HAR = os.path.dirname(os.path.abspath(__file__)); SPEL = os.path.join(HAR, '..', 'prototyp'); VARLD = next((a[6:] for a in sys.argv if a.startswith('varld=')), None); sys.argv = [a for a in sys.argv if not a.startswith('varld=')]; TMP = os.path.join(tempfile.gettempdir(), 'faglar' + (VARLD or '')); os.makedirs(TMP, exist_ok=True)
R = math.radians; V = lambda *a: np.array(a, float); norm = lambda v: v / (np.linalg.norm(v) or 1)
sstep = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a)))); mix = lambda a, b, t: a + (b - a) * t

# ---------------- formerna: allt läggs i en lista med punkter, ytor och färger ----------------
class Form:
    def __init__(s): s.v, s.f, s.c = [], [], []
    def rutnat(s, P, C, sluten=False):      # P: rader av punkter. sluten = varje rad går runt
        n0 = len(s.v); h, b = len(P), len(P[0])
        for i in range(h):
            for j in range(b): s.v.append(tuple(P[i][j])); s.c.append(tuple(C(i / (h - 1), j / max(1, b - 1), P[i][j]) if callable(C) else C))
        for i in range(h - 1):
            for j in range(b if sluten else b - 1): k = (j + 1) % b; s.f.append((n0 + i * b + j, n0 + i * b + k, n0 + (i + 1) * b + k, n0 + (i + 1) * b + j))
    def ror(s, mitt, rad, farg, n=14, platt=1):      # ett rör längs en linje
        P = []; m = [np.array(q, float) for q in mitt]
        for i, p in enumerate(m):
            t = norm(m[min(i + 1, len(m) - 1)] - m[max(i - 1, 0)]); a = norm(np.cross(t, V(0, 0, 1)) if abs(t[2]) < .97 else np.cross(t, V(0, 1, 0))); b = np.cross(a, t)
            P.append([p + rad[i] * (a * math.cos(q) + b * math.sin(q) * platt) for q in np.linspace(0, 2 * math.pi, n, endpoint=False)])
        s.rutnat(P, farg, True)
    def klot(s, p, r, farg, riktning=V(1, 0, 0)):
        x = norm(riktning); y = norm(np.cross(V(0, 0, 1), x)) if abs(x[2]) < .97 else V(0, 1, 0); z = np.cross(x, y); P = []
        for a in np.linspace(0, math.pi, 10): P.append([p + x * r[0] * math.cos(a) + (y * r[1] * math.cos(q) + z * r[2] * math.sin(q)) * math.sin(a) for q in np.linspace(0, 2 * math.pi, 14, endpoint=False)])
        s.rutnat(P, farg, True)
    def kropp(s, prof, farg, n=26, ludd=0):      # skrov: (x, halv bredd, undersida, ovansida)
        A = np.array(prof, float); u = np.linspace(0, 1, len(A)); U = np.linspace(0, 1, 34); K = [np.interp(U, u, A[:, k]) for k in range(4)]
        for _ in range(3): K = [np.concatenate([k[:1], (k[:-2] + 2 * k[1:-1] + k[2:]) / 4, k[-1:]]) for k in K]
        rng = np.random.default_rng(5); P = []
        for x, w, z0, z1 in zip(*K): P.append([V(x, w * math.cos(q), (z0 + z1) / 2 + (z1 - z0) / 2 * math.sin(q)) + (rng.normal(size=3) * ludd if ludd else 0) for q in np.linspace(0, 2 * math.pi, n, endpoint=False)])
        s.rutnat(P, farg, True)
    def fjader(s, rot, rikt, nrm, langd, bredd, farg, boj=0, spets=.55, m=9, valv=.1):      # en fjäder: smal vid roten, bred, med rundad spets. boj = hur mycket den böjs längs normalen
        sida = norm(np.cross(nrm, rikt)); P = []
        for t in np.linspace(0, 1, m):
            w = bredd / 2 * (.55 + .45 * sstep(0, .3, t)) * (math.sqrt(max(0, 1 - ((t - spets) / (1 - spets)) ** 2)) if t > spets else 1); c = rot + rikt * langd * t + nrm * boj * t * t
            P.append([c + sida * w * k + nrm * (valv * bredd * (1 - k * k)) for k in (-1, -.5, 0, .5, 1)])
        s.rutnat(P, farg)
bez = lambda P, n=22: [sum(math.comb(len(P) - 1, k) * (1 - t) ** (len(P) - 1 - k) * t ** k * P[k] for k in range(len(P))) for t in np.linspace(0, 1, n)]
def kurva(P, n=24):      # mjuk linje genom punkterna
    P = [np.array(p, float) for p in P]; Q = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; ut = []
    for i in range(len(P) - 1):
        a, b, c, d = Q[i:i + 4]
        for t in np.linspace(0, 1, n // (len(P) - 1), endpoint=False): ut.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return ut + [P[-1]]

# ---------------- en utbredd vinge ----------------
# sl = armens lutning, sh = handens lutning (grader uppåt), vik = 0 utbredd till 1 hopfälld, flex = hur mycket fjäderspetsarna böjs
def vinge(F, D, s, sl, sh, vik=0, flex=0, bak=0):
    x0, y0, z0 = D['axel']; ax = V(x0, s * y0, z0); az1, az2 = R(mix(D['svep'][0], -62, vik) - bak * .4), R(mix(D['svep'][1], -80, vik) - bak); L1, L2 = D['arm'], D['hand'] * mix(1, .75, vik)
    d1 = V(math.sin(az1) * math.cos(R(sl)), s * math.cos(az1) * math.cos(R(sl)), math.sin(R(sl))); d2 = V(math.sin(az2) * math.cos(R(sh)), s * math.cos(az2) * math.cos(R(sh)), math.sin(R(sh)))
    p1 = ax + d1 * L1; N = D['n']; ben = lambda u: ax + d1 * L1 * (u / .5) if u < .5 else p1 + d2 * L2 * ((u - .5) / .5)
    def bas(u):
        d = norm(d1 * (1 - sstep(.35, .65, u)) + d2 * sstep(.35, .65, u)); c = norm(V(-1, 0, -.10) - d * np.dot(V(-1, 0, -.10), d)) if vik < .98 else V(-1, 0, 0); n = np.cross(c, d) * s; return d, c, (n if n[2] > 0 else -n)
    for rad, (del_l, hojd, brett) in enumerate(((1, 0, 1), (.56, .10, 1.15), (.38, .18, 1.2), (.22, .25, 1.3))):
        for i in range(N):
            u = (i + .5) / N; d, c, n = bas(u); a = R(mix(mix(4, D['spets'], sstep(.46, 1, u) ** .8), 6, vik)); r = norm(c * math.cos(a) + d * math.sin(a))
            l = np.interp(u, *D['langd']) * (del_l if rad else 1) * (1 if rad == 0 else mix(1, .82, sstep(.6, 1, u))); b = D['bredd'] * brett * mix(1, D.get('smal', .85), sstep(.6, 1, u))
            F.fjader(ben(u) + n * (hojd + .012 * i * (1 if u > .5 else -1)) * D['tjock'], r, n, l, b, (lambda t, k, p, u=u, rad=rad: D['farg'](u, t, k, rad)), boj=-.05 * l + flex * sstep(.4, 1, u) * l, spets=D.get('rund', .6))
    m = [ben(u) for u in np.linspace(0, .97, 16)]; F.ror(m, [D['tjock'] * mix(1, .32, i / 15) for i in range(16)], lambda i, j, p: D['farg'](i, 0, 0, 3), platt=.8)

# ---------------- hopfälld vinge på ryggen: rader av fjädrar som ligger som takpannor ----------------
def pavingen(F, D, s, lyft=0):
    x0, x1, inne, ute, topp = D['x0'], D['x1'], D['inne'], D['ute'], D['topp']
    def yta(u, v):
        w = np.interp(u, *ute); y = mix(np.interp(u, *inne), w, v); z = np.interp(u, *topp) + D['bukt'] * math.sin(math.pi * (.18 + .72 * v)) - .9 * D['bukt'] * v * v
        return V(mix(x0, x1, u), s * (y + lyft * .55 * v), z + lyft * (1.5 * math.sin(math.pi * min(1, u * 1.1)) * (.5 + .5 * v)))
    for u0, ul, n, b in D['rader']:
        for k in range(n):
            v = (k + .5) / n; p, q = yta(u0, v), yta(min(1, u0 + ul), v * .92 + .03); e = yta(u0, min(1, v + .05)) - yta(u0, max(0, v - .05)); r = q - p; l = np.linalg.norm(r); r = r / l; nn = norm(np.cross(r, e)); nn = nn if nn[2] > 0 else -nn
            F.fjader(p + nn * .02, norm(r + nn * .05), nn, l, b * np.linalg.norm(e) / .1 / n * 1.25, (lambda t, kk, pp, u0=u0, ul=ul: D['farg'](u0 + ul * t, t)), boj=.012 * l, spets=.6, valv=.05)

# ---------------- svanen ----------------
VIT = (.93, .93, .92); skift = lambda c, k: tuple(q * k for q in c)
SVANVINGE = dict(axel=(3.2, 1.2, 2.5), arm=4.6, hand=4.5, svep=(10, -8), n=26, tjock=.42, spets=68, bredd=1.0, langd=([0, .3, .5, .72, 1], [5.6, 5.0, 4.8, 5.3, 4.2]), rund=.62, farg=lambda u, t, k, rad: skift(VIT, (.90 + .10 * t) * (1 - .10 * abs(k - .5) * 2 * (rad == 0))))
SVANRYGG = dict(x0=3.7, x1=-7.1, inne=([0, .3, .7, 1], [.45, .10, .02, -.15]), ute=([0, .15, .42, .75, 1], [1.9, 3.0, 3.3, 2.3, .6]), topp=([0, .2, .5, .8, 1], [2.3, 2.8, 3.0, 2.6, 2.1]), bukt=1.25,
    rader=[(.62, .38, 3, 1.1), (.50, .42, 4, 1.05), (.40, .40, 5, 1), (.31, .30, 5, 1), (.23, .24, 6, 1), (.16, .20, 6, 1), (.09, .18, 6, 1), (.02, .17, 5, 1)], farg=lambda u, t: skift(VIT, .80 + .20 * sstep(.1, .8, t)))
HALS = {      # halsens punkter och åt vilket håll näbben pekar
    'fram': [(3.6, 0, 1.4), (5.4, 0, 2.6), (6.3, 0, 4.4), (6.9, 0, 6.0), (8.2, 0, 6.7), (1, 0, -.22)],
    'framat': [(3.7, 0, 1.4), (5.8, 0, 2.5), (7.0, 0, 4.1), (7.8, 0, 5.6), (9.2, 0, 6.2), (1, 0, -.2)],
    'sida': [(3.6, 0, 1.4), (5.3, .15, 2.6), (6.0, .6, 4.5), (6.1, 1.5, 6.1), (6.5, 2.9, 6.8), (.36, .93, -.2)],
    'dopp': [(3.8, 0, 1.0), (6.0, 0, 1.9), (7.7, 0, 1.5), (8.7, 0, .1), (9.1, 0, -1.4), (.35, 0, -.95)],
    'putsa': [(3.4, 0, 1.7), (4.4, .9, 3.4), (3.6, 2.1, 4.6), (1.9, 2.3, 4.7), (.5, 1.7, 4.3), (-.85, -.5, -.35)],
    'arg': [(3.5, 0, 1.6), (4.7, 0, 3.0), (4.1, 0, 4.6), (3.7, 0, 5.8), (4.9, 0, 6.6), (1, 0, -.45)],
    'flyga': [(4.1, 0, 1.5), (6.2, 0, 1.9), (8.4, 0, 2.05), (10.2, 0, 2.2), (11.7, 0, 2.3), (1, 0, -.06)],
    'upp': [(3.9, 0, 1.6), (5.2, 0, 3.2), (6.0, 0, 5.2), (6.6, 0, 7.0), (7.9, 0, 7.6), (1, 0, -.12)],
}
hals = lambda a, b=None, t=0: [mix(V(*p), V(*q), t) for p, q in zip(HALS[a], HALS[b or a])]
A = {}      # det som är annorlunda på en annan fågel än svanen (i de andra världarna)
def svanhals(F, H, unge=False):
    *P, r = H; r = norm(r); K = kurva(P, 28); n = len(K); vit = (A.get('hals') or (lambda i, j, p: skift(VIT, .97))) if not unge else UNGF
    F.ror(K, [np.interp(i / (n - 1), [0, .18, .5, .85, 1], [1.6, *(q * A.get('tjock', 1) for q in (1.08, .74, .64, .66))]) for i in range(n)], vit); h = P[-1]
    F.klot(h + r * .25, (1.15, .82, .8), (A.get('huvud') if not unge else None) or vit, r)
    ned = norm(np.cross(r, np.cross(V(0, 0, 1), r)))      # uppåt för huvudet
    F.ror([h + r * k * A.get('nabbl', 1) - ned * A.get('nabbkrok', 0) * k * k for k in (.95, 1.3, 1.8, 2.35, 2.75)], [q * A.get('nabbt', 1) for q in (.60, .55, .48, .47, .2)], A['nabb'] if A and not unge else (lambda i, j, p: (.035, .03, .03) if i < .16 or i > .93 else (.83, .23, .03)) if not unge else (.10, .10, .12), platt=.7)
    if not unge and not A: F.klot(h + r * 1.05 + ned * .38, (.42, .3, .3), (.03, .03, .03), r)
    y = norm(np.cross(V(0, 0, 1), r))
    for s in (1, -1): F.klot(h + r * .72 + y * s * .64 + ned * .18, (.17, .15, .17), (.02, .02, .02))
    if A.get('kind') and not unge:
        for s in (1, -1): F.klot(h - r * .16 + y * s * .50 - ned * .10, (.56, .38, .62), A['kind'], r)      # kanadagåsens vita kind, eller ankans röda hud
SVANKROPP = [(-7.7, .12, 1.7, 1.9), (-7.0, .95, 1.1, 2.0), (-5.6, 2.0, .1, 2.2), (-3, 2.9, -.9, 2.5), (0, 3.2, -1.1, 2.7), (2.4, 2.85, -1.0, 2.6), (4, 2.0, -.5, 2.3), (5, 1.0, .2, 1.9), (5.4, .1, .9, 1.3)]
def svan(h, vingar=None, lyft=0, nig=0, stjart=0, flyger=False):
    F = Form(); F.kropp([(x, w * (.80 if flyger else 1), a, b) for x, w, a, b in SVANKROPP], A.get('kropp', VIT)); svanhals(F, h)
    if vingar is None:
        for s in (1, -1): pavingen(F, SVANRYGG, s, lyft)
    else:
        for s in (1, -1): vinge(F, SVANVINGE, s, **vingar)
    for k in np.linspace(-1, 1, 9): a = R(k * (10 + 26 * stjart)); F.fjader(V(-5.9, k * .5, 1.9), V(-math.cos(a), math.sin(a), .02), V(0, 0, 1), 2.3 + .5 * stjart - .5 * abs(k), .75, A.get('stjart', skift(VIT, .95)))
    if flyger:
        for s in (1, -1):
            if 'ben' in A: F.ror([V(-5.5, s * .55, .7), V(-8.2, s * .42, .9), V(-10.0, s * .42, .95), V(-10.9, s * .5, .95)], [.24, .2, .2, .42], A['ben'], platt=.6)
            else: F.ror([V(-5.5, s * .75, .7), V(-7.6, s * .7, .9), V(-9.2, s * .75, .95)], [.2, .2, .42], (.05, .05, .055), platt=.35)
    if nig: c, q = math.cos(R(nig)), math.sin(R(nig)); F.v = [((x + 4) * c - z * q - 4, y, (x + 4) * q + z * c) for x, y, z in F.v]      # kroppen reser sig, med stjärten kvar i vattnet
    return F
def vingslag(fas, storst, hand, mitt=5, slapp=55): return dict(sl=mitt + storst * math.sin(fas), sh=mitt + storst * .75 * math.sin(fas) + hand * math.sin(fas - R(slapp)), flex=-.16 * math.cos(fas), bak=16 * max(0, math.cos(fas)))

# ---------------- ungen: dunig och silvergrå ----------------
_slump = np.random.default_rng(3); _brus = _slump.random(512)
UNGFARG = (.74, .71, .66)
UNGF = lambda i, j, p: tuple(np.array(UNGFARG) * (.92 + .14 * _brus[int(abs(p[0] * 37 + p[1] * 91 + p[2] * 53)) % 512]) * (1.12 if p[2] > 3.6 else 1))
UNGHALS = {k: [tuple(np.array(p) * (.92, .8, .66) + (-.3, 0, .15)) for p in v[:-1]] + [v[-1]] for k, v in HALS.items()}
def unge(a, b=None, t=0, gung=0):
    F = Form(); F.kropp([(-6.4, .3, 1.2, 2.1), (-5.4, 1.4, .5, 2.6), (-3, 2.5, -.7, 3.2), (0, 2.95, -1, 3.4), (2.4, 2.5, -.9, 3.0), (4, 1.6, -.3, 2.4), (4.7, .3, .6, 1.6)], UNGF, n=60, ludd=.05)
    H = [mix(V(*p), V(*q), t) for p, q in zip(UNGHALS[a], UNGHALS[b or a])]; H = [p * 1 for p in H]; svanhals(F, H, True)
    for s in (1, -1):
        P = [[V(mix(2.6, -3.8, u), s * mix(1.1, 1.1 + 1.6 * max(0, math.sin(math.pi * u)) ** .6, v), 3.15 - .55 * u + .3 * math.sin(math.pi * v) - .8 * v * v) for v in np.linspace(0, 1, 8)] for u in np.linspace(0, 1, 14)]
        F.rutnat(P, lambda i, j, p: skift(UNGF(i, j, p), .9))
    return F

# ---------------- måsen (gråtrut) ----------------
GRA, SVART = (.44, .50, .56), (.025, .025, .03)
def masfarg(u, t, k, rad):
    if rad: return VIT if u < .04 else (skift(GRA, 1.06) if rad < 3 else skift(GRA, 1.18))
    if u > .74:      # de svarta spetsarna, med en vit prick längst ut
        g = mix(.78, .22, sstep(.74, .97, u)); return VIT if t > .93 else SVART if t > g else GRA
    return VIT if t > .80 else GRA
MASVINGE = dict(axel=(1.15, .5, .75), arm=2.6, hand=3.1, svep=(20, -14), n=24, tjock=.17, spets=79, bredd=.46, smal=.75, langd=([0, .3, .5, .75, 1], [2.0, 1.85, 1.8, 2.25, 2.4]), rund=.5, farg=masfarg)
MASRYGG = dict(x0=1.3, x1=-3.9, inne=([0, .3, .7, 1], [.2, .05, .03, .05]), ute=([0, .2, .5, .78, 1], [.66, 1.0, .9, .36, .06]), topp=([0, .2, .5, .8, 1], [.95, 1.1, 1.05, .85, .72]), bukt=.34,
    rader=[(.60, .40, 2, .9), (.48, .40, 3, 1), (.38, .36, 4, 1), (.28, .28, 4, 1), (.19, .24, 5, 1), (.10, .20, 5, 1), (.02, .18, 4, 1)], farg=lambda u, t: (SVART if u < .955 else VIT) if u > .74 else VIT if .66 < u < .70 else skift(GRA, .85 + .3 * t))
M = {}       # samma sak för måsen
def mas(vingar=None, huvud=0, roll=0, M=None):
    M = globals()['M'] if M is None else M; HUV = M.get('huvud', VIT)
    F = Form(); F.kropp([(-2.5, .1, .45, .6), (-1.9, .45, .2, .75), (-.9, .78, -.15, .95), (.3, .9, -.3, 1.05), (1.3, .72, -.2, 1.1), (1.9, .55, .1, 1.2), (2.3, .5, .35, 1.25)], M.get('kropp') or (lambda i, j, p: skift(GRA, 1.1) if -1.1 < p[0] < 1.25 and p[2] > .5 else VIT))
    a = R(huvud); r = V(math.cos(a), math.sin(a), -.1); h = V(2.35, .15 * math.sin(a), .98); F.klot(h + r * .1, (.66, .52, .5), HUV, r); nl, nt, nk = M.get('nabbform', (1, 1, 0))
    F.ror([h + r * (.62 + (k - .62) * nl) + V(0, 0, -nk) * (k - .62) ** 2 for k in (.62, .85, 1.1, 1.3)], [q * nt for q in (.17, .16, .15, .05)], M.get('nabb') or (lambda i, j, p: (.86, .55, .03) if i < .6 or i > .75 else (.72, .10, .02)), platt=1.1); y = norm(np.cross(V(0, 0, 1), r))
    for s in (1, -1): F.klot(h + r * .42 + y * s * .38 + V(0, 0, .16), (.09, .08, .09), (.02, .02, .02))
    if 'extra' in M: M['extra'](F, h, r)
    for k in np.linspace(-1, 1, 9): q = R(k * (M.get('spret', 30) if vingar else 8)); F.fjader(V(-1.7, k * .22, .58), V(-math.cos(q), math.sin(q), 0), V(0, 0, 1), M['stjartl'](abs(k)) if 'stjartl' in M else 1.75 - .12 * abs(k), .42, M['stjart'] if 'stjart' in M else VIT)
    for s in (1, -1):
        if vingar: vinge(F, M.get('vinge', MASVINGE), s, **vingar)
        else: pavingen(F, MASRYGG, s)
    if roll: c, q = math.cos(R(roll)), math.sin(R(roll)); F.v = [(x, y * c - (z - .7) * q, y * q + (z - .7) * c + .7) for x, y, z in F.v]
    return F

# ---------------- rörelserna: namn -> (sida i bildpunkter, hur många mått rutan är bred, vatten, bilderna) ----------------
T = 2 * math.pi; mjuk = lambda i, n: sstep(0, 1, i / (n - 1))
VIKT = dict(sl=6, sh=2, vik=.86)
FLAX = [dict(sl=mix(6, 20, k), sh=mix(2, 24, k), vik=mix(.86, 0, k)) for k in (0, .3, .62)]
FLYTT = {'simma': 1.6, 'titta': 1.6, 'dopp': 1.6, 'putsa': 1.6, 'arg': 1.6, 'oppna': 1.5, 'flaxa': 1.5, 'flyga': 2.4, 'usimma': 1.4, 'utitta': 1.4, 'udopp': 1.4}      # så långt fram ligger rutans mitt, i samma mått som modellerna
ROR = {
    'simma': (132, 22, 1, lambda: [svan(hals('fram', 'framat', .5 - .5 * math.cos(T * i / 12))) for i in range(12)]),
    'titta': (132, 22, 1, lambda: [svan(hals('fram', 'sida', mjuk(i + 1, 8))) for i in range(7)]),
    'dopp': (132, 22, 1, lambda: [svan(hals('fram', 'dopp', mjuk(i + 1, 9))) for i in range(8)]),
    'putsa': (132, 22, 1, lambda: [svan(hals('fram', 'putsa', mjuk(i + 1, 9))) for i in range(8)]),
    'arg': (132, 22, 1, lambda: [svan(hals('fram', 'arg', mjuk(i + 1, 6)), lyft=mjuk(i + 1, 6)) for i in range(5)]),
    'oppna': (156, 27, 1, lambda: [svan(hals('fram', 'upp', k), vingar=v, nig=22 * k) for k, v in zip((.3, .6, .85), FLAX)]),
    'flaxa': (156, 27, 1, lambda: [svan(hals('upp'), vingar=vingslag(T * i / 12, 40, 22, 12), nig=26, stjart=.6) for i in range(12)]),
    'flyga': (156, 27, 0, lambda: [svan(hals('flyga'), vingar=vingslag(T * i / 16, 30, 18, 7), stjart=.4, flyger=True) for i in range(16)]),
    'usimma': (76, 18.5, 1, lambda: [unge('fram', 'framat', .5 - .5 * math.cos(T * i / 8)) for i in range(8)]),
    'utitta': (76, 18.5, 1, lambda: [unge('fram', 'sida', mjuk(i + 1, 6)) for i in range(5)]),
    'udopp': (76, 18.5, 1, lambda: [unge('fram', 'dopp', mjuk(i + 1, 6)) for i in range(5)]),
    'mflyga': (112, 16, 0, lambda: [mas(vingslag(T * i / 16, 30, 24, 6)) for i in range(16)]),
    'mglida': (112, 16, 0, lambda: [mas(dict(sl=11, sh=-3, flex=.05), roll=-r) for r in (0, 9, 18, 27, 36)]),
    'msitta': (72, 9, 1, lambda: [mas(huvud=70 * mjuk(i, 6)) for i in range(6)]),
}

# ---------------- fåglarna i de andra världarna: samma rörelser, men andra former och färger ----------------
# MATT = världsenheter per mått i modellerna (hur stora de är på kartan): stor = den som simmar, unge, mas = den i luften, k = den som bara seglar högt upp
MATT = {}
def _prick(p, k=1.): return _brus[int(abs(p[0] * 37 + p[1] * 91 + p[2] * 53) * k) % 512]
def halsen(s, z=1.):      # kortare eller längre hals
    for k, v in HALS.items(): b0 = np.array(v[0]); HALS[k] = [tuple(b0 + (np.array(p) - b0) * (s, s, s * z)) for p in v[:-1]] + [v[-1]]
if VARLD == 'nordamerika':      # kanadagås med gula ungar, och samma gråtrut som i Norden
    BRUN, HSV = (.30, .235, .175), (.028, .026, .026); halsen(.86, .95); MATT = dict(stor=9.6, unge=5.9, mas=13.5)
    A.update(tjock=.98, hals=lambda i, j, p: HSV if i > .13 else skift((.62, .55, .46), 1), huvud=HSV, kind=(.93, .93, .90), nabb=lambda i, j, p: (.04, .038, .04), nabbt=.82, nabbl=.86, ben=(.05, .05, .05),
        kropp=lambda i, j, p: (.86, .84, .80) if p[0] < -5.6 else skift((.50, .42, .33), .9 + .2 * _prick(p)) if p[0] < 2.6 else (.64, .57, .48), stjart=lambda t, k, p: HSV if t > .18 else (.92, .92, .90))
    SVANVINGE['farg'] = lambda u, t, k, rad: skift(BRUN, .55 + .25 * t) if rad == 0 and u > .5 else skift(BRUN, (.92 + .30 * t) * (1.5 if t > .90 else 1) * (1 - .12 * abs(k - .5) * 2))
    SVANRYGG['farg'] = lambda u, t: skift(BRUN, .30) if u > .93 else skift(BRUN, 1.75) if t > .84 else skift(BRUN, .70 + .42 * sstep(.1, .8, t)); UNGFARG = (.80, .66, .20)
elif VARLD == 'amazonas':      # myskanka (svart med grön glans, röd hud i ansiktet och vitt på vingen), och ara i luften
    SV = (.040, .052, .046); halsen(.66, .9); MATT = dict(stor=8.8, unge=5.4, mas=12.5)
    A.update(tjock=1.12, hals=lambda i, j, p: skift((.050, .046, .048), .8 + .5 * _prick(p)), huvud=(.055, .048, .05), kind=(.62, .06, .05), nabb=lambda i, j, p: (.10, .05, .05) if .28 < i < .6 else (.72, .46, .42), nabbt=.92, nabbl=.92, ben=(.05, .05, .05),
        kropp=lambda i, j, p: skift((.055, .046, .042), .8 + .5 * _prick(p)), stjart=lambda t, k, p: skift((.05, .085, .070), .7 + .5 * t))
    SVANVINGE['farg'] = lambda u, t, k, rad: (.90, .90, .88) if rad and u < .62 else skift((.045, .095, .080), .7 + .7 * t)
    SVANRYGG['farg'] = lambda u, t: skift((.050, .115, .095), .55 + .75 * sstep(.1, .9, t)) if u > .30 else skift((.075, .062, .085), .6 + .7 * t); UNGFARG = (.62, .47, .16)
    ROD, GUL, BLA = (.70, .035, .018), (.86, .55, .03), (.03, .13, .52)
    M.update(kropp=lambda i, j, p: skift(ROD, .85 + .3 * _prick(p)) if p[0] > -1.3 else (.10, .36, .68), huvud=ROD, nabb=lambda i, j, p: (.88, .82, .70) if i < .72 and p[2] > .8 else (.05, .045, .045), nabbform=(.85, 1.9, 1.2), spret=16, stjartl=lambda k: 5.2 - 3.0 * k ** .7, stjart=lambda t, k, p: skift(ROD, .8 + .3 * t) if abs(p[1]) < .42 or t < .5 else BLA,
        extra=lambda F, h, r: [F.klot(h + r * .36 + V(0, s * .36, .05), (.24, .12, .22), (.90, .84, .80), r) for s in (1, -1)])
    M['vinge'] = dict(MASVINGE, arm=2.1, hand=2.35, svep=(14, -20), spets=70, bredd=.56, smal=.9, langd=([0, .3, .5, .75, 1], [2.3, 2.3, 2.25, 2.35, 2.2]), rund=.55, farg=lambda u, t, k, rad: skift(BLA, .7 + .5 * t) if rad == 0 else (skift(BLA, 1.15) if t > .72 else GUL) if rad == 1 else skift(ROD, .85 + .3 * t))
elif VARLD == 'afrika':      # flamingo med grå ungar, och helig ibis i luften
    ROSA, KORALL = (.90, .50, .46), (.80, .20, .17); halsen(1.10, 1.05); MATT = dict(stor=9.4, unge=5.6, mas=13); FSV = (.03, .026, .028)
    A.update(tjock=.68, hals=lambda i, j, p: skift((.93, .50, .46), .94 + .1 * i), huvud=(.93, .52, .48), nabb=lambda i, j, p: FSV if i > .52 else (.93, .72, .66), nabbkrok=.16, nabbt=.86, ben=(.86, .30, .30),
        kropp=lambda i, j, p: skift((.92, .47, .44), .95 + .08 * _prick(p)), stjart=(.92, .48, .45))
    SVANVINGE['farg'] = lambda u, t, k, rad: FSV if rad == 0 else skift(KORALL if rad < 2 else mix(np.array(KORALL), np.array(ROSA), .55), .85 + .25 * t)
    SVANRYGG['farg'] = lambda u, t: skift(FSV, 1.3) if u > .94 else tuple(mix(np.array(KORALL), np.array((.94, .47, .44)), sstep(.15, .75, t)) * (.88 + .14 * t)); UNGFARG = (.60, .58, .56)
    IV = (.93, .92, .89)
    M.update(kropp=lambda i, j, p: IV if p[0] < 1.55 else (.035, .033, .035), huvud=(.035, .033, .035), nabb=lambda i, j, p: (.045, .042, .045), nabbform=(3.0, .80, .22), spret=20, stjart=IV, stjartl=lambda k: 1.5 - .1 * k,
        extra=lambda F, h, r: (F.ror([V(1.5, 0, .85), V(2.05, 0, .95), h], [.42, .33, .34], (.035, .033, .035)), [F.ror([V(-1.6, s * .22, .45), V(-3.1, s * .2, .5), V(-3.9, s * .24, .5)], [.09, .08, .15], (.05, .045, .045), platt=.6) for s in (1, -1)]))
    M['vinge'] = dict(MASVINGE, arm=2.35, hand=2.5, svep=(12, -10), spets=66, bredd=.56, smal=.92, langd=([0, .3, .5, .75, 1], [2.15, 2.1, 2.0, 2.1, 1.9]), rund=.58, farg=lambda u, t, k, rad: skift(IV, .92 + .08 * t) if rad or t < .84 else (.03, .045, .05))
elif VARLD == 'korallhavet':      # tärna på vattnet och efter båten, och fregattfågeln som seglar högt upp. Ingen simmar med ungar här
    MATT = dict(mas=9.5, k=17); LG = (.66, .70, .74); SVA = (.03, .028, .032)
    def tarna(u, t, k, rad): return (LG if t < .9 else VIT) if rad else (skift(LG, .62) if u > .80 and t > .35 else LG if t < .88 else VIT)
    M.update(kropp=lambda i, j, p: skift(LG, 1.06) if -1.1 < p[0] < 1.25 and p[2] > .5 else VIT, huvud=lambda i, j, p: SVA if p[2] > 1.06 else VIT, nabb=lambda i, j, p: (.86, .24, .03) if i < .8 else SVA, nabbform=(1.5, .75, 0), spret=26, stjartl=lambda k: 1.5 + 1.9 * k ** 2)
    M['vinge'] = dict(MASVINGE, arm=2.5, hand=3.5, svep=(24, -24), bredd=.40, smal=.7, langd=([0, .3, .5, .75, 1], [1.7, 1.55, 1.5, 1.9, 2.6]), farg=tarna); MASRYGG['farg'] = lambda u, t: skift(LG, .42) if u > .80 else skift(LG, .90 + .2 * t)
    FB = (.045, .040, .045); FREGATT = dict(kropp=lambda i, j, p: skift(FB, .8 + .5 * _prick(p)), huvud=FB, nabb=lambda i, j, p: (.62, .58, .54), nabbform=(2.3, .85, .28), spret=24, stjart=lambda t, k, p: skift(FB, .8 + .4 * t), stjartl=lambda k: 1.5 + 2.6 * k ** 1.6,
        vinge=dict(MASVINGE, arm=3.2, hand=4.3, svep=(34, -30), tjock=.15, bredd=.50, smal=.72, langd=([0, .3, .5, .75, 1], [1.9, 1.75, 1.6, 2.0, 2.9]), farg=lambda u, t, k, rad: skift((.17, .13, .10), .8 + .5 * t) if rad in (1, 2) and u < .5 else skift(FB, .75 + .5 * t)),
        extra=lambda F, h, r: F.klot(h - r * .12 + V(0, 0, -.34), (.50, .46, .36), (.72, .03, .02), r))
    ROR = {k: v for k, v in ROR.items() if k[0] == 'm'}; ROR['msitta'] = (88, 11, *ROR['msitta'][2:]); ROR['kflyga'] = (152, 21.7143, 0, lambda: [mas(vingslag(T * i / 16, 24, 26, 6), M=FREGATT) for i in range(16)]); ROR['kglida'] = (152, 21.7143, 0, lambda: [mas(dict(sl=9, sh=-7, flex=.05), roll=-r, M=FREGATT) for r in (0, 9, 18, 27, 36)])
elif VARLD == 'urtiden':      # inga fåglar än: små flygödlor med lång svans efter båten, och jättarna som seglar högt upp. Vingen är en hud mellan ett långt finger och benen
    MATT = dict(mas=13, k=22)
    def flyghud(F, D, s, sl, sh, vik=0, flex=0, bak=0):      # samma mått som i vinge(): sl och sh = armens och fingrets lutning, bak = hur mycket den dras bakåt
        ax = V(D['axel'][0], s * D['axel'][1], D['axel'][2]); az1, az2 = R(D['svep'][0] - bak * .4), R(D['svep'][1] - bak); d = lambda az, l: V(math.sin(az) * math.cos(R(l)), s * math.cos(az) * math.cos(R(l)), math.sin(R(l))); p1 = ax + d(az1, sl) * D['arm']; n, m, k = 34, 13, D['arm'] / (D['arm'] + D['hand'])
        def ben(u): return ax + (p1 - ax) * (u / k) if u < k else p1 + d(az2, sh) * D['hand'] * (u - k) / (1 - k) + V(-1, 0, 0) * D['boj'] * ((u - k) / (1 - k)) ** 2
        fot = V(*D['fot']) * (1, s, 1); P = []
        for i in range(n):
            u = i / (n - 1); a = ben(u); slut = ben(1.); e = mix(fot, slut, u ** .82); e = e + V(D['djup'] * math.sin(math.pi * min(1, u * 1.05)) ** 1.2, 0, 0) + V(0, 0, flex * D['hand'] * 1.4 * sstep(.2, 1, u) * (1 - u) * 2); P.append([a + (e - a) * v + V(0, 0, D['valv'] * math.sin(math.pi * v) * (1 - .7 * u)) for v in np.linspace(0, 1, m)])
        F.rutnat(P, lambda i, j, p: D['farg'](i, j, p)); B_ = [ben(u) + V(.02, 0, .03) for u in np.linspace(0, .985, 22)]; F.ror(B_, [D['tjock'] * mix(1, .24, sstep(.1, 1, i / 21)) * (1.25 if abs(i / 21 - k) < .035 else 1) for i in range(22)], lambda i, j, p: D['arm_f'], platt=.9)
        for a in (-24, 4, 30): r = d(az1 + R(62 + a), 4) ; F.ror([p1, p1 + r * D['klo'] * .6, p1 + r * D['klo'] + V(0, 0, -.05)], [D['tjock'] * .42, D['tjock'] * .34, .01], lambda i, j, p: D['arm_f'] if i < .6 else (.05, .045, .04))      # tre små fingrar med klor
        F.ror([V(D['fot'][0] + D['lar'], s * .28, D['fot'][2] + .12), mix(V(D['fot'][0] + D['lar'], s * .28, .5), fot, .5) + V(0, s * .1, .06), fot], [D['tjock'] * .8, D['tjock'] * .55, D['tjock'] * .3], lambda i, j, p: D['arm_f'])
    def flygodla(S, roll=0, **vingar):
        F = Form(); F.kropp(S['kropp'], S['farg'], ludd=.03); [flyghud(F, S['vinge'], s, **vingar) for s in (1, -1)]; S['huvud'](F); S.get('svans', lambda F: 0)(F)
        if roll: c, q = math.cos(R(roll)), math.sin(R(roll)); F.v = [(x, y * c - (z - .7) * q, y * q + (z - .7) * c + .7) for x, y, z in F.v]
        return F
    # den lilla (Rhamphorhynchus): brun päls, gulbrun hud med mörka tvärband, tänder i näbben och en ruter längst ut på svansen
    PALS, HUD_, MORK = (.34, .19, .095), np.array((.66, .40, .20)), np.array((.20, .095, .050))
    def lhud(u, v, p): b = max(0, math.sin(u * 27 + .8 * math.sin(v * 5))) ** 2 * sstep(.25, .8, v); k = 1 - .20 * abs(math.sin(u * 90 + v * 7)) * v; return tuple(mix(HUD_, MORK, .62 * b + .30 * sstep(.86, 1, v) + .18 * (v < .06)) * k * (.92 + .16 * _prick(p)))
    def lhuvud(F): h = V(2.75, 0, 1.02); F.ror([V(1.5, 0, .82), V(2.15, 0, .98), h], [.44, .30, .34], lambda i, j, p: skift(PALS, .9 + .3 * _prick(p))); F.klot(h + V(.18, 0, .02), (.60, .37, .36), skift(PALS, 1.15)); F.ror([h + V(.5, 0, 0), h + V(1.15, 0, -.04), h + V(1.95, 0, .02)], [.25, .16, .03], lambda i, j, p: (.72, .50, .26) if i < .7 else (.10, .06, .04), platt=.9); [F.klot(h + V(.22, s * .31, .14), (.11, .07, .11), (.02, .015, .01)) for s in (1, -1)]; [F.ror([h + V(.75 + .22 * i, s * (.17 - .02 * i), -.04), h + V(.98 + .22 * i, s * (.34 - .03 * i), -.10)], [.045, .008], (.92, .88, .76)) for i in range(4) for s in (1, -1)]
    def lsvans(F): F.ror([V(-1.6, 0, .55), V(-3.0, 0, .60), V(-5.6, 0, .62)], [.17, .09, .05], skift(PALS, .8)); q = [(-5.0, 0), (-5.75, .46), (-6.7, 0)]; P = [[V(mix(-4.95, -6.75, u), s * .46 * math.sin(math.pi * u ** 1.15) , .64) for s in (-1, -.5, 0, .5, 1)] for u in np.linspace(0, 1, 9)]; F.rutnat(P, lambda i, j, p: tuple(mix(np.array((.74, .22, .08)), MORK, abs(j - .5) * .9)))
    LITEN = dict(kropp=[(-2.0, .1, .40, .62), (-1.4, .38, .18, .82), (-.4, .60, .0, 1.02), (.7, .68, -.05, 1.12), (1.5, .46, .15, 1.05), (1.9, .25, .4, .95)], farg=lambda i, j, p: skift(PALS, (.75 + .45 * _prick(p)) * (1.15 if p[2] > .9 else 1)), huvud=lhuvud, svans=lsvans,
        vinge=dict(axel=(1.05, .45, .85), arm=1.9, hand=4.6, svep=(24, -12), boj=.9, fot=(-2.0, .62, .55), lar=.7, djup=1.05, valv=.22, tjock=.15, klo=.55, farg=lhud, arm_f=(.38, .21, .11)))
    # jätten (Pteranodon): ljus päls, grå vingar med ljus framkant, lång näbb utan tänder och en stor röd kam bakåt
    LJ, GRA_, MOR = (.74, .66, .54), np.array((.40, .345, .305)), np.array((.135, .110, .105))
    def shud(u, v, p): k = 1 - .16 * abs(math.sin(u * 75 + v * 5)) * v; return tuple(mix(mix(np.array((.62, .52, .43)), GRA_, sstep(.0, .35, v)), MOR, .75 * sstep(.55, 1, v) * (.5 + .5 * u) + .55 * sstep(.75, 1, u)) * k * (.92 + .16 * _prick(p)))
    def shuvud(F):
        h = V(3.7, 0, 1.15); F.ror([V(1.6, 0, .85), V(2.6, 0, 1.05), h], [.52, .32, .38], lambda i, j, p: skift(LJ, .9 + .2 * _prick(p))); F.klot(h + V(.1, 0, .02), (.78, .42, .42), skift(LJ, 1.05)); F.ror([h + V(.55, 0, .02), h + V(1.7, 0, -.02), h + V(3.6, 0, -.02)], [.34, .21, .03], lambda i, j, p: (.90, .66, .26) if i < .55 else (.30, .17, .10), platt=.95)
        F.ror([h + V(.35, 0, .30), h + V(-.9, 0, .62), h + V(-2.3, 0, .92), h + V(-3.0, 0, .98)], [.24, .27, .16, .02], lambda i, j, p: tuple(mix(np.array((.82, .16, .06)), np.array((.30, .05, .06)), sstep(.3, 1, i))), platt=1.7); [F.klot(h + V(.30, s * .36, .14), (.12, .07, .12), (.02, .015, .01)) for s in (1, -1)]
    STOR = dict(kropp=[(-2.1, .1, .40, .62), (-1.5, .42, .15, .85), (-.4, .74, -.1, 1.10), (.8, .86, -.15, 1.25), (1.7, .56, .15, 1.15), (2.1, .3, .4, 1.0)], farg=lambda i, j, p: skift(LJ, (.72 + .34 * _prick(p)) * (1.1 if p[2] > .95 else 1)), huvud=shuvud, svans=lambda F: F.ror([V(-1.9, 0, .55), V(-2.6, 0, .55)], [.18, .03], skift(LJ, .8)),
        vinge=dict(axel=(1.2, .55, .95), arm=3.0, hand=6.9, svep=(26, -15), boj=1.5, fot=(-2.5, .75, .55), lar=.9, djup=1.55, valv=.30, tjock=.20, klo=.62, farg=shud, arm_f=(.66, .55, .43)))
    ROR = {'mflyga': (112, 16, 0, lambda: [flygodla(LITEN, **vingslag(T * i / 16, 28, 22, 6)) for i in range(16)]), 'mglida': (112, 16, 0, lambda: [flygodla(LITEN, sl=9, sh=-4, flex=.04, roll=-r) for r in (0, 9, 18, 27, 36)]),
        'kflyga': (196, 23, 0, lambda: [flygodla(STOR, **vingslag(T * i / 16, 20, 20, 6)) for i in range(16)]), 'kglida': (196, 23, 0, lambda: [flygodla(STOR, sl=7, sh=-5, flex=.04, roll=-r) for r in (0, 9, 18, 27, 36)])}
if VARLD in ('amazonas', 'afrika'): del ROR['msitta']      # aror och ibisar lägger sig inte på vattnet

def rita(namn):
    import bpy
    from mathutils import Vector
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection
    m = bpy.data.materials.new('fjader'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'farg'; nt.links.new(a.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .62
    vat = bpy.data.materials.new('vatten'); vat.use_nodes = True; h = vat.node_tree.nodes.new('ShaderNodeHoldout'); vat.node_tree.links.new(h.outputs[0], vat.node_tree.nodes['Material Output'].inputs[0])
    me = bpy.data.meshes.new('v'); me.from_pydata([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [], [(0, 1, 2, 3)]); me.materials.append(vat); vatten = bpy.data.objects.new('v', me); col.objects.link(vatten)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .78, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .50
    l = bpy.data.lights.new('sol', 'SUN'); l.energy = 2.75; l.angle = R(4); l.color = (1, .95, .86); sol = bpy.data.objects.new('sol', l); col.objects.link(sol)
    c = bpy.data.cameras.new('k'); c.type = 'ORTHO'; c.clip_end = 200; k = bpy.data.objects.new('k', c); k.location = (FLYTT.get(namn, 0), 0, 60); k.rotation_euler = (0, 0, 0); col.objects.link(k); sc.camera = k
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 72; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 3; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.use_persistent_data = True; sc.cycles.filter_width = 1.2
    sida, matt, ivatten, gor = ROR[namn]; sc.render.resolution_x = sc.render.resolution_y = sida; c.ortho_scale = matt; vatten.hide_render = not ivatten
    for i, F in enumerate(gor()):
        me = bpy.data.meshes.new('f'); me.from_pydata(F.v, [], F.f); me.materials.append(m); at = me.color_attributes.new('farg', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.array([(*q, 1) for q in F.c], np.float32).ravel()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o = bpy.data.objects.new('f', me); col.objects.link(o)
        for s, y in (('v', 1), ('h', -1)): sol.rotation_euler = Vector((.10, y, 1.15)).to_track_quat('Z', 'Y').to_euler(); sc.render.filepath = os.path.join(TMP, f'{namn}-{i}-{s}.png'); bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(o)
if __name__ == '__main__':
    vad = sys.argv[1] if len(sys.argv) > 1 else ','.join(ROR)
    if vad != 'packa':
        for n in vad.split(','): rita(n); print(n, flush=True)
    if vad == 'packa' or len(sys.argv) < 2:      # varje bild beskärs, och läggs rad för rad på ett enda ark
        from PIL import Image
        bilder = []
        for n, (sida, matt, _, gor) in ROR.items():
            i = 0
            while os.path.exists(os.path.join(TMP, f'{n}-{i}-v.png')):
                par = [Image.open(os.path.join(TMP, f'{n}-{i}-{s}.png')) for s in 'vh']; b = [p.getchannel('A').point(lambda a: 255 if a > 6 else 0).getbbox() for p in par]; b = (min(q[0] for q in b), min(q[1] for q in b), max(q[2] for q in b), max(q[3] for q in b))
                if n in ('simma', 'titta', 'dopp', 'putsa', 'arg', 'oppna', 'flaxa'): par = [Image.merge('RGBA', [k.point(lambda q: int(255 * (q / 255) ** .72 + .5)) for k in p.split()[:3]] + [p.getchannel('A')]) for p in par]      # lite ljusare skuggor på ryggen, annars ser svanarna grå ut
                bilder += [(n, i, s, p.crop(b), b[0] - sida / 2 + FLYTT.get(n, 0) * sida / matt, b[1] - sida / 2) for s, p in enumerate(par)]; i += 1
        B = 1536; x = y = rad = 0; plats = {}
        for q in sorted(bilder, key=lambda q: (-q[3].height, q[0], q[1], q[2])):
            w, h = q[3].size
            if x + w > B: x, y, rad = 0, y + rad + 2, 0
            plats[q[:3]] = (x, y); rad = max(rad, h); x += w + 2
        ark = Image.new('RGBA', (B, y + rad)); ut = {n: dict(px=round(R_[0] / R_[1], 4), b=[]) for n, R_ in ROR.items()}
        for n, i, s, p, dx, dy in bilder: ark.paste(p, plats[n, i, s]); (ut[n]['b'].append([*p.size, round(dx, 1), round(dy, 1), *plats[n, i, s]]) if s == 0 else ut[n]['b'][-1].extend(plats[n, i, s]))
        fil = os.path.join(SPEL, 'img', *(['varldar', VARLD] if VARLD else []), 'faglar.webp'); ark.save(fil, quality=86, method=6, alpha_quality=90, exact=False)
        if VARLD:
            with open(os.path.join(SPEL, 'varldar', VARLD, 'faglar.js'), 'w') as f:
                f.write(f"// Görs av faglar/rita_faglar.py varld={VARLD}. Var på img/varldar/{VARLD}/faglar.webp varje bild ligger, som i fagelark.js. matt = världsenheter per mått i modellerna\nVARLD.lagg('{VARLD}', {{ fagelark: {{\n  matt: {json.dumps(MATT)},\n" + ''.join(f"  {n}: {{ px: {d['px']}, b: {json.dumps(d['b'], separators=(',', ':'))} }},\n" for n, d in ut.items()) + '} });\n')
        else:
         with open(os.path.join(SPEL, 'fagelark.js'), 'w') as f:
            f.write('// Görs av faglar/rita_faglar.py. Var på img/faglar.webp varje bild av fåglarna ligger. px = bildpunkter per mått i modellen.\n// Varje bild: [bredd, höjd, vänsterkant och överkant räknat från fågelns mitt, x och y med solen från vänster, x och y med solen från höger]\n')
            f.write('window.FAGELARK = {\n' + ''.join(f"  {n}: {{ px: {d['px']}, b: {json.dumps(d['b'], separators=(',', ':'))} }},\n" for n, d in ut.items()) + '};\n')
        print(ark.size, os.path.getsize(fil) // 1024, 'kB', sum(len(d['b']) for d in ut.values()), 'bilder')
