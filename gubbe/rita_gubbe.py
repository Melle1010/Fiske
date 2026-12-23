# Fiskargubben sedd rakt uppifrån, i samma stil som båtarna (rita_varianter.py i bat/):
# enkla former, men höjdkarta + material belyst med normaler, mjuka skuggor, ambient ocklusion och glans.
# Gubben tittar åt höger (+X). Hans högra hand är nedåt i bilden (+Y).
# Skala: 3 px per cm i den färdiga bilden, samma som båten.
# Kör: python3 rita_gubbe.py A|B|C STATE [utmapp]
#   A = Sydväst (gul oljerock), B = Keps och flytväst, C = Mössa och rutig jacka
#   STATE = sitter, ror, siktar, kastar, vantar, drillar, fangst, och paddla0, paddla, paddla2 (de första båtarna i de andra världarna)
# Med UTAN_SPO=1 ritas gubben utan spö, plus ett lager med det som ska ligga ovanpå spöet (händer och ärmar): gubbe-C-siktar-over.png.
# Spöet i spelet är en egen bild per spö (img/gubbe/spo/, tas av spon/bilder.cjs) som läggs mellan de två.
import sys, os, json
import numpy as np
from scipy import ndimage as ndi
from PIL import Image

VAR = sys.argv[1] if len(sys.argv) > 1 else 'A'
STATE = sys.argv[2] if len(sys.argv) > 2 else 'sitter'
UT = sys.argv[3] if len(sys.argv) > 3 else os.path.dirname(os.path.abspath(__file__))
FISK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fiskar', 'png', '01_abborre.png')
if not os.path.exists(FISK): FISK = '/mnt/project-files/fiskar/png/01_abborre.png'
P = 6

# Bildytan per state (cm, gubbens mittpunkt = 0,0). Mittpunkten är densamma i alla states.
YTOR = {
    'sitter':  (-45, 75, -45, 45),
    'ror':     (-60, 75, -175, 175),
    'ror0':    (-80, 80, -175, 175),
    'ror2':    (-60, 75, -175, 175),
    'siktar':  (-170, 60, -50, 95),
    'kastar':  (-45, 235, -50, 60),
    'vantar':  (-45, 240, -50, 70),
    'drillar': (-50, 220, -50, 120),
    'fangst':  (-45, 70, -50, 50),
    'paddla0': (-50, 100, -60, 110), 'paddla': (-50, 100, -60, 110), 'paddla2': (-50, 100, -60, 110),
}
X0, X1, Y0, Y1 = YTOR[STATE]
W, H = (X1 - X0) * P, (Y1 - Y0) * P
xs = (X0 + (np.arange(W) + .5) / P).astype(np.float32)
ys = (Y0 + (np.arange(H) + .5) / P).astype(np.float32)
X, Y = np.meshgrid(xs, ys)

def rng(s): return np.random.default_rng(s)
def brus(cx, cy, seed):
    gw, gh = int((X1 - X0) / cx) + 3, int((Y1 - Y0) / cy) + 3
    g = rng(seed).random((gh, gw)).astype(np.float32)
    return ndi.zoom(g, (H / gh, W / gw), order=3)[:H, :W]
def fbm(cx, cy, seed, okt=4):
    s, a, n = 0, .5, 0
    for i in range(okt):
        s = s + a * brus(cx / 2 ** i, cy / 2 ** i, seed + i); n += a; a *= .5
    return s / n
def ss(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)
def srgb(*c): return (np.array(c, np.float32) / 255) ** 2.2
def mix(a, b, t): return a + (b - a) * np.asarray(t, np.float32)[..., None]
def full(c): return np.broadcast_to(np.asarray(c, np.float32), (H, W, 3)).copy()
def rund(d, r): return np.sqrt(np.clip(1 - (d / r) ** 2, 0, 1))

Hg = np.full((H, W), -1e4, np.float32); BT = np.full((H, W), -1e4, np.float32)
A = np.zeros((H, W, 3), np.float32); KS = np.zeros((H, W), np.float32)
SH = np.ones((H, W), np.float32); F0 = np.zeros((H, W), np.float32)
ALFA = np.zeros((H, W), bool); HAND = np.zeros((H, W), bool)

def lagg(mask, h, farg, ks=.1, sh=10, f0=.02, tj=None, hand=False):
    h = np.broadcast_to(np.asarray(h, np.float32), Hg.shape)
    m = mask & (h > Hg)
    Hg[m] = h[m]; BT[m] = -1e4 if tj is None else h[m] - tj
    f = np.asarray(farg, np.float32); A[m] = f[m] if f.ndim == 3 else f
    for arr, v in ((KS, ks), (SH, sh), (F0, f0)):
        arr[m] = np.broadcast_to(np.asarray(v, np.float32), Hg.shape)[m]
    ALFA[m] = True; HAND[m] = hand
    return m

def bbox(m, *pts, pad=0):
    """Begränsa beräkningen till rutan runt punkterna (snabbare)."""
    xs_ = [p[0] for p in pts]; ys_ = [p[1] for p in pts]
    return (X > min(xs_) - pad) & (X < max(xs_) + pad) & (Y > min(ys_) - pad) & (Y < max(ys_) + pad) & m

def lem(a, b, ra, rb, farg, ks=.15, sh=12, f0=.03, tj=None, hand=False):
    """Rundad cylinder i 3D mellan a=(x,y,z) och b, radie ra -> rb."""
    ax, ay, az = a; bx, by, bz = b
    dx, dy = bx - ax, by - ay
    L2 = max(dx * dx + dy * dy, 1e-6)
    t = np.clip(((X - ax) * dx + (Y - ay) * dy) / L2, 0, 1)
    d = np.hypot(X - ax - t * dx, Y - ay - t * dy)
    r = ra + (rb - ra) * t
    m = bbox(d < r, a, b, pad=max(ra, rb) + 1)
    z = az + (bz - az) * t
    return lagg(m, z + r * rund(d, np.maximum(r, 1e-3)), farg, ks, sh, f0, tj, hand)

def klot(c, r, farg, ks=.15, sh=12, f0=.03, hand=False, platt=1.0):
    cx, cy, cz = c
    d = np.hypot(X - cx, Y - cy)
    return lagg(d < r, cz + platt * r * rund(d, r), farg, ks, sh, f0, None, hand)

# ---------------------------------------------------------------- material per variant
def tyg(bas, morkt, skala=6, seed=1, veck=.5):
    n = np.clip(.6 * fbm(skala, skala, seed) + .4 * brus(.6, .6, seed + 9), 0, 1)
    v = np.sin((X * .9 + Y * .4 + 14 * fbm(30, 30, seed + 20)) * .5) * .5 + .5   # mjuka veck
    return mix(full(srgb(*bas)), srgb(*morkt), np.clip(.55 * n + veck * .45 * v, 0, 1))

HUD = mix(full(srgb(226, 170, 136)), srgb(196, 138, 108), fbm(4, 4, 90))
if VAR == 'A':     # gul oljerock, gul sydväst, mörkgröna stövlar, gula byxor
    JACKA = tyg((236, 186, 30), (196, 140, 14), 5, 1, .7); JKS, JSH = .9, 70
    ARM = JACKA; AKS, ASH = JKS, JSH
    BYXA = tyg((226, 172, 26), (180, 128, 12), 5, 3, .6); BKS = .8
    STOVEL = srgb(38, 58, 40)
elif VAR == 'B':   # orange flytväst över mörkgrön fleece, marinblå keps, jeans
    JACKA = tyg((236, 108, 30), (196, 74, 18), 4, 11, .35); JKS, JSH = .5, 40
    ARM = tyg((52, 76, 58), (34, 52, 40), 1.2, 13, .3); AKS, ASH = .05, 6
    BYXA = mix(full(srgb(64, 90, 130)), srgb(40, 58, 92), np.clip(.5 * fbm(3, 3, 15) + .5 * (np.sin((X + Y) * 4) * .5 + .5) * .4, 0, 1)); BKS = .1
    STOVEL = srgb(90, 60, 36)
else:              # röd-svart rutig yllejacka, grå stickad mössa med tofs, bruna byxor
    rut_x = (np.sin(X * 2 * np.pi / 9) > .25); rut_y = (np.sin(Y * 2 * np.pi / 9) > .25)
    rod = srgb(168, 34, 30); svart = srgb(34, 24, 24); mork = srgb(98, 20, 20)
    R = np.where((rut_x & rut_y)[..., None], full(svart), np.where((rut_x | rut_y)[..., None], full(mork), full(rod)))
    ludd = brus(.4, .4, 21)
    JACKA = R * (.82 + .3 * ludd)[..., None] * (.9 + .15 * fbm(20, 20, 22))[..., None]; JKS, JSH = .04, 5
    ARM = JACKA; AKS, ASH = JKS, JSH
    BYXA = tyg((120, 92, 62), (88, 64, 42), 3, 25, .4); BKS = .1
    STOVEL = srgb(30, 30, 32)

# ---------------------------------------------------------------- kroppsdelar
def torso(tx, z0, bred=23, djup=14):
    u = (X - tx) / djup; v = Y / bred
    r = (np.abs(u) ** 2.4 + np.abs(v) ** 2.4) ** (1 / 2.4)
    m = r < 1
    h = z0 + 12 * np.clip(1 - r ** 2, 0, 1) ** .5 + 1.5 * fbm(8, 8, 40)
    lagg(m, h, JACKA, JKS, JSH, .04)
    if VAR == 'B':   # flytvästens remmar och spännen över bröstet, krage bakom nacken
        for yy in (-9, 9):
            rem = m & (np.abs(Y - yy) < 1.6) & (X > tx + 2)
            Hg[rem] += .5; A[rem] = srgb(28, 30, 34); KS[rem] = .2
        sp = m & (np.abs(X - tx - 9) < 1.6) & (np.abs(Y) < 11)
        Hg[sp] += .6; A[sp] = srgb(24, 26, 30); KS[sp] = .2
        kr = ((X - tx + 4) / 10) ** 2 + (Y / 15) ** 2
        lagg(kr < 1, z0 + 15 + 4 * np.sqrt(np.clip(1 - kr, 0, 1)), JACKA * 1.05, JKS, JSH)
    if VAR == 'A':   # luva som ligger nedfälld bakom nacken
        kr = ((X - tx + 8) / 9) ** 2 + (Y / 13) ** 2
        lagg(kr < 1, z0 + 14 + 3 * np.sqrt(np.clip(1 - kr, 0, 1)), JACKA * .92, JKS, JSH)
    if VAR == 'C':   # krage
        kr = ((X - tx + 3) / 9) ** 2 + (Y / 13) ** 2
        lagg((kr < 1) & (kr > .45), z0 + 14 + 2.5 * np.sqrt(np.clip(1 - kr, 0, 1)), JACKA * .8, JKS, JSH)

def huvud(hx, z0):
    # ansikte (syns bara längst fram under hattbrättet), sedan huvudbonad
    klot((hx + 4, 0, z0 - 4), 9.5, HUD, .2, 14, .03)
    if VAR == 'A':   # sydväst: rund kulle, brätte som är längre bak
        u = (X - hx + 3) / 19; v = Y / 17
        rr = np.hypot(u, v)
        bratte = rr < 1
        lagg(bratte, z0 + 6 - 3 * rr ** 2 + .6 * ss(.85, .97, rr) * (1 - ss(.97, 1, rr)), srgb(236, 190, 34) * (.92 + .1 * fbm(3, 3, 50))[..., None], 1.0, 80, .05, tj=1.2)
        d = np.hypot(X - hx, Y)
        lagg(d < 10.5, z0 + 6 + 8 * rund(d, 10.5) ** .7, srgb(240, 194, 38) * (.95 + .08 * fbm(3, 3, 51))[..., None], 1.0, 80, .05)
        som = (np.abs(Y) < .5) & (d < 10)
        Hg[som] -= .25
    elif VAR == 'B':  # keps med skärm framåt, knapp på toppen
        d = np.hypot(X - hx, Y)
        kp = mix(full(srgb(30, 44, 78)), srgb(20, 30, 56), fbm(2, 2, 60))
        sk = (((X - hx - 9) / 11) ** 2 + (Y / 9.5) ** 2 < 1) & (X > hx + 2)
        lagg(sk, z0 + 5 - .25 * (X - hx - 2), kp * .85, .3, 20, .04, tj=1)
        h = z0 + 4 + 9 * rund(d, 10.2) ** .6
        for k in range(6):   # sömmar mellan panelerna
            a = k * np.pi / 3
            som = np.abs(np.cos(a) * (Y) - np.sin(a) * (X - hx)) < .35
            h = h - .5 * (som & (d < 10))
        lagg(d < 10.2, h, kp, .25, 18, .04)
        klot((hx, 0, z0 + 12.8), 1.3, kp * .7, .3, 20)
    else:            # stickad mössa: ränder ut från toppen, uppvikt kant, tofs
        d = np.hypot(X - hx, Y)
        ang = np.arctan2(Y, X - hx)
        rib = np.cos(ang * 46) * .5 + .5
        mf = mix(full(srgb(150, 150, 146)), srgb(104, 104, 102), np.clip(.5 * rib + .5 * fbm(1.5, 1.5, 70), 0, 1))
        kant = (d > 8.2)
        h = z0 + 4 + 10 * rund(d, 10.8) ** .65 + .45 * rib + 1.2 * kant * rund(d - 9.5, 1.3)
        lagg(d < 10.8, h, mf * np.where(kant, .9, 1.0)[..., None], .05, 6, .03)
        tofs = fbm(.6, .6, 71)
        dt = np.hypot(X - hx + 1, Y)
        lagg(dt < 4.2 + 1.2 * tofs, z0 + 14 + 3.5 * rund(dt, 5.4) + 1.5 * tofs, mix(full(srgb(170, 40, 36)), srgb(120, 24, 22), tofs), .05, 6, .03)

def arm(sida, axel, armbage, hand):
    s = sida
    lem(axel, armbage, 5.8, 5.0, ARM, AKS, ASH, .04, tj=8)
    lem(armbage, hand, 5.0, 4.4, ARM, AKS, ASH, .04, tj=8)
    # mudd vid handleden
    dx, dy, dz = hand[0] - armbage[0], hand[1] - armbage[1], hand[2] - armbage[2]
    L = max(np.hypot(dx, dy), 1e-3)
    mud = (hand[0] - dx / L * 2.5, hand[1] - dy / L * 2.5, hand[2] - dz * 2.5 / L)
    lem(mud, (hand[0] - dx / L * .2, hand[1] - dy / L * .2, hand[2]), 4.6, 4.4, ARM * .8, AKS, ASH, .04, tj=6)
    hx, hy, hz = hand
    klot((hx + dx / L * 2.5, hy + dy / L * 2.5, hz), 4.4, HUD, .25, 16, .03, hand=True, platt=.8)

def ben_sittande():
    for s in (-1, 1):
        lem((-4, s * 10, 50), (40, s * 13, 58), 8.2, 7.2, BYXA, BKS, 10, .03)
        klot((40, s * 13, 56), 7.6, BYXA, BKS, 10)
        u = (X - 52) / 8; v = (Y - s * 14) / 5.6
        rr = np.hypot(u, v)
        lagg(rr < 1, 24 + 6 * np.sqrt(np.clip(1 - rr ** 2, 0, 1)), STOVEL * (.9 + .15 * fbm(2, 2, 80))[..., None], .6, 40, .05)

def fotter_staende(fx=10):
    for s in (-1, 1):
        u = (X - fx - 6) / 10; v = (Y - s * 12) / 5.8
        rr = np.hypot(u, v)
        lagg(rr < 1, 24 + 8 * np.sqrt(np.clip(1 - rr ** 2, 0, 1)), STOVEL * (.9 + .15 * fbm(2, 2, 81))[..., None], .6, 40, .05)
        lem((fx, s * 12, 30), (fx - 6, s * 11, 60), 7.5, 8.5, BYXA, BKS, 10)

SPO = srgb(40, 44, 52); KORK = srgb(176, 132, 84)
def spo(punkter, tjock=(1.3, .45)):
    """Spöet som en kedja av punkter (x,y,z) från handtaget till toppen."""
    n = len(punkter) - 1
    L = [np.hypot(punkter[i + 1][0] - punkter[i][0], punkter[i + 1][1] - punkter[i][1]) for i in range(n)]
    tot = sum(L); acc = 0
    for i in range(n):
        r0 = tjock[0] + (tjock[1] - tjock[0]) * acc / tot
        acc += L[i]
        r1 = tjock[0] + (tjock[1] - tjock[0]) * acc / tot
        lem(punkter[i], punkter[i + 1], r0, r1, SPO, 1.3, 90, .08, tj=3)

UTAN_SPO = bool(os.environ.get('UTAN_SPO')); LINJE = []     # LINJE: punkter längs spöet, för att veta vad som ligger ovanpå det
def rakt_spo(bak, topp, korklangd=26):
    bx, by, bz = bak; tx, ty, tz = topp
    if UTAN_SPO: LINJE.extend([bak, topp]); return
    L = np.hypot(tx - bx, ty - by)
    ux, uy, uz = (tx - bx) / L, (ty - by) / L, (tz - bz) / L
    p = lambda s: (bx + ux * s, by + uy * s, bz + uz * s)
    lem(p(0), p(korklangd), 1.9, 1.7, KORK * (.9 + .15 * fbm(1, 1, 85))[..., None], .3, 15, .03, tj=4)
    spo([p(korklangd), topp])
    # rulle (haspelrulle under spöet, syns lite åt sidan)
    rx, ry, rz = p(korklangd * .55)
    klot((rx - uy * 3, ry + ux * 3, rz - 2), 3.4, srgb(60, 64, 70), 1.2, 80, .2)
    klot((rx - uy * 3, ry + ux * 3, rz + 0.5), 1.6, srgb(170, 172, 176), 1.4, 100, .5)
    return p

def lina(a, b):
    lem(a, b, .3, .3, srgb(235, 235, 225), .4, 30, .04, tj=1)

def ara(hand, lagare, langd_ut, s):
    hx, hy, hz = hand; lx, ly, lz = lagare
    dx, dy = lx - hx, ly - hy; L = np.hypot(dx, dy); ux, uy = dx / L, dy / L
    ve = (hx + ux * (L + langd_ut), hy + uy * (L + langd_ut), lz - 25)
    tra = srgb(176, 128, 80) * (.9 + .15 * fbm(30, 1, 95))[..., None]
    lem((hx - ux * 6, hy - uy * 6, hz), lagare, 2.0, 2.4, tra * 1.1, .6, 60, .05, tj=4)
    lem(lagare, ve, 2.4, 2.2, tra, .6, 60, .05, tj=4)
    # årblad
    bx0 = ve[0] - ux * 45; by0 = ve[1] - uy * 45
    t = np.clip(((X - bx0) * ux + (Y - by0) * uy) / 50, 0, 1)
    d = np.abs(-(X - bx0) * uy + (Y - by0) * ux)
    bl = ((X - bx0) * ux + (Y - by0) * uy > 0) & ((X - bx0) * ux + (Y - by0) * uy < 50) & (d < 3 + 5 * ss(0, .35, t))
    lagg(bl, lz - 26 + 1.2 * rund(d, 8), tra * 1.05, .6, 60, .05, tj=2)
    # årtull (mässing)
    klot((lx, ly, lz - 1), 2.6, srgb(176, 136, 60), 1.2, 110, .6)

def paddel(grepp, spets, bredd):
    """Paddeln på höger sida: från handen överst (grepp) snett ut över relingen och ner i vattnet (spets)."""
    G, S = np.array(grepp, float), np.array(spets, float); p = lambda t: tuple(G + (S - G) * t)
    tra = srgb(186, 136, 84) * (.9 + .15 * fbm(30, 1, 95))[..., None]
    lem(p(-.05), p(.75), 1.7, 1.7, tra, .6, 60, .05, tj=4)
    klot(p(-.04), 3.2, tra, .6, 60, .05)
    dx, dy = S[0] - G[0], S[1] - G[1]; L = np.hypot(dx, dy); ux, uy = dx / L, dy / L; bl = L * .4      # bladet ses snett uppifrån, så det är kortare än det är
    u = ((X - S[0]) * ux + (Y - S[1]) * uy) / bl + 1; d = np.abs(-(X - S[0]) * uy + (Y - S[1]) * ux)
    b = bredd * ss(-.06, .45, u) * np.sqrt(np.clip(1 - np.clip((u - .72) / .28, 0, 1) ** 2, 0, 1)) + 1.4 * ss(.3, 0, u)
    m = (u > -.05) & (u < 1) & (d < b); z = S[2] + 14 * (1 - u)      # flackare än på riktigt, så att bladet inte blir mörkt
    lagg(m, z + 1.8 * rund(np.minimum(d, b), np.maximum(b, .1)) + .8 * rund(d, 1.6), tra * 1.06, .6, 60, .05, tj=2)

# ---------------------------------------------------------------- poser
U = 42   # hur mycket högre överkroppen är när han står
FISK_POS = None
if STATE == 'sitter':
    ben_sittande()
    torso(0, 84)
    for s in (-1, 1): arm(s, (0, s * 20, 94), (14, s * 25, 80), (32, s * 14, 68))
    huvud(1, 104)
elif STATE in ('ror', 'ror0', 'ror2'):
    # tre lägen i ett årtag. Årtullarna sitter 6 cm framför gubbens mitt (x = 6).
    # ror0 = isättet (lutar fram, händerna långt fram), ror = mitten, ror2 = avslutet (lutar bak, händerna mot bröstet)
    lut, hx, hy, ex, ey = {'ror0': (6, 50, 22, 30, 32), 'ror': (0, 30, 15, 16, 31), 'ror2': (-6, 12, 18, 0, 32)}[STATE]
    ben_sittande()
    torso(-2 + lut, 84)
    for s in (-1, 1):
        ara((hx, s * hy, 84), (6, s * 80, 64), 92, s)
        arm(s, (-2 + lut, s * 20, 94), (ex, s * ey, 86), (hx, s * hy, 84))
    huvud(-1 + lut, 104)
elif STATE in ('paddla0', 'paddla', 'paddla2'):
    # paddlar på höger sida, vänd framåt. paddla0 = isättet (lutar fram), paddla = mitten, paddla2 = avslutet
    lut, grepp, spets, b, va, ha = {
        'paddla0': (6, (40, 6, 116), (78, 60, 26), 7.5, (22, -20, 104), (34, 36, 86)),
        'paddla':  (1, (28, 14, 122), (32, 74, 24), 5.2, (12, -16, 108), (12, 38, 90)),
        'paddla2': (-3, (22, 12, 114), (-26, 62, 28), 7.5, (6, -18, 104), (-16, 36, 92))}[STATE]
    G, S_ = np.array(grepp, float), np.array(spets, float); nere = tuple(G + (S_ - G) * .5)
    ben_sittande()
    torso(-2 + lut, 84)
    paddel(grepp, spets, b)
    arm(-1, (-2 + lut, -20, 94), va, tuple(G))
    arm(1, (-2 + lut, 20, 94), ha, nere)
    huvud(1 + lut, 104)
elif STATE == 'siktar':
    fotter_staende(6)
    torso(-5, 84 + U)
    p = rakt_spo((10, 16, 128), (-160, 82, 220))
    arm(-1, (-5, -20, 94 + U), (14, -6, 118), (6, 18, 132))
    arm(1, (-5, 20, 94 + U), (-12, 38, 128), (-22, 28, 150))
    huvud(-3, 104 + U)
elif STATE == 'kastar':
    fotter_staende(8)
    torso(5, 84 + U)
    p = rakt_spo((20, 6, 120), (228, 26, 118))
    arm(-1, (5, -20, 94 + U), (20, -12, 122), (24, 6, 122))
    arm(1, (5, 20, 94 + U), (24, 24, 124), (42, 10, 124))
    huvud(8, 104 + U)
elif STATE == 'vantar':
    ben_sittande()
    torso(0, 84)
    p = rakt_spo((20, 6, 72), (234, 44, 150))
    arm(-1, (0, -20, 94), (20, -16, 82), (46, 10, 80))
    arm(1, (0, 20, 94), (12, 28, 82), (30, 10, 76))
    huvud(2, 104)
elif STATE == 'drillar':
    fotter_staende(10)
    torso(-8, 84 + U)
    # handtaget mot magen, spöet böjt mot fisken som drar åt sidan
    P0, P1, P2 = np.array([26, 16, 140.]), np.array([120, 26, 200.]), np.array([168, 70, 165.])
    pts = [tuple((1 - t) ** 2 * P0 + 2 * (1 - t) * t * P1 + t * t * P2) for t in np.linspace(0, 1, 14)]
    if UTAN_SPO: LINJE = [(0, 12, 120)] + pts
    else:
        lem((0, 12, 120), (26, 16, 140), 1.9, 1.7, KORK, .3, 15, .03, tj=4)
        klot((12, 19, 128), 3.4, srgb(60, 64, 70), 1.2, 80, .2)
        klot((12, 19, 131), 1.6, srgb(170, 172, 176), 1.4, 100, .5)
        spo(pts)
        lina(pts[-1], (215, 118, 60))
    arm(-1, (-8, -20, 94 + U), (14, -16, 128), (38, 12 if UTAN_SPO else 10, 146))
    arm(1, (-8, 20, 94 + U), (-2, 34, 124), (16, 18, 136))
    huvud(-6, 104 + U)
elif STATE == 'fangst':
    fotter_staende(6)
    torso(0, 84 + U)
    for s in (-1, 1): arm(s, (0, s * 20, 94 + U), (18, s * 28, 120), (32, s * 15, 128))
    huvud(1, 104 + U)
    FISK_POS = (34, 0)

# ---------------------------------------------------------------- belysning (samma som båtarna)
def belys():
    Hg[~ALFA] = 0
    L = np.array([-.42, -.52, .74], np.float32); L /= np.linalg.norm(L)
    Hv = L + np.array([0, 0, 1], np.float32); Hv /= np.linalg.norm(Hv)
    Hs = ndi.gaussian_filter(Hg, .3 * P)
    gy, gx = np.gradient(Hs, 1 / P)
    N = np.dstack([-gx, -gy, np.ones_like(gx)]); N /= np.linalg.norm(N, axis=2, keepdims=True)
    ndl = np.clip(N @ L, 0, 1); ndh = np.clip(N @ Hv, 0, 1); ndv = N[..., 2]
    lxy = np.hypot(L[0], L[1]); dx, dy = L[0] / lxy, L[1] / lxy; tanE = L[2] / lxy
    sk = np.zeros((H, W), np.float32)
    for i in range(1, 90):
        dd = i * .8
        ox, oy = int(round(dx * dd * P)), int(round(dy * dd * P))
        s_ = np.roll(Hg, (-oy, -ox), axis=(0, 1)); b_ = np.roll(BT, (-oy, -ox), axis=(0, 1))
        stig = Hg + dd * tanE
        sk = np.maximum(sk, np.minimum(s_ - stig, stig - b_) / (.6 + .14 * dd))
    skugga = 1 - .85 * np.clip(sk, 0, 1)
    ao = np.ones((H, W), np.float32)
    for sig, k in ((1.2, .05), (4, .025)):
        ao -= k * np.clip(ndi.gaussian_filter(Hg, sig * P) - Hg, 0, None)
    ao = np.clip(ao, .3, 1) ** 1.2
    sol = np.array([1.0, .96, .88], np.float32) * 2.6
    himmel = np.array([.62, .74, .95], np.float32) * .5
    lin = A * (himmel * ao[..., None] * (.5 + .5 * ndv[..., None]) + sol * (ndl * skugga)[..., None])
    lin += (KS * ndh ** SH * (SH + 8) / 60 * skugga)[..., None] * sol * .55
    fres = F0 + (1 - F0) * (1 - ndv) ** 5
    hv = np.clip(.65 + .35 * (N[..., 0] * L[0] + N[..., 1] * L[1]) / max(lxy, 1e-3) * (1 - ndv) * 4, .3, 1.2)
    lin += (np.clip(fres * KS, 0, 1) * ao * .45 * hv)[..., None] * np.array([.75, .85, 1.0], np.float32)
    x = lin * .56
    tm = np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1)
    return (tm ** (1 / 2.2) * 255).astype(np.uint8)

rgb = belys()
alfa = ALFA.copy()
def spara(rgb_, alfa_, namn_):
    pm = np.dstack([rgb_ * alfa_[..., None], (alfa_ * 255).astype(np.uint8)]).astype(np.uint8)
    arr = np.asarray(Image.fromarray(pm, 'RGBA').reduce(2)).astype(np.float32)
    a = np.maximum(arr[..., 3:4], 1)
    arr[..., :3] = np.clip(arr[..., :3] * 255 / a, 0, 255)
    Image.fromarray(arr.astype(np.uint8), 'RGBA').save(os.path.join(UT, namn_))
if UTAN_SPO and LINJE:
    # det som ligger högre än spöet, i närheten av det
    over = np.zeros((H, W), bool)
    for (ax, ay, az), (bx, by, bz) in zip(LINJE, LINJE[1:]):
        dx, dy = bx - ax, by - ay
        t_ = np.clip(((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy), 0, 1)
        over |= (np.hypot(X - ax - t_ * dx, Y - ay - t_ * dy) < 11) & (Hg > az + (bz - az) * t_)
    spara(rgb, over & ALFA, f'gubbe-{VAR}-{STATE}-over.png')
if FISK_POS is not None and os.environ.get('LAGER'):
    spara(rgb, alfa, f'gubbe-{VAR}-{STATE}-utan-fisk.png')
    spara(rgb, HAND, f'gubbe-{VAR}-{STATE}-hander.png')
if FISK_POS is not None:
    # abborren hålls upp tvärs över, med händerna ovanpå
    f = Image.open(FISK).convert('RGBA')
    fl = 40 * P
    f = f.resize((fl, int(f.height * fl / f.width)), Image.LANCZOS).rotate(90, expand=True)
    fa = np.asarray(f).astype(np.float32)
    cx = int((FISK_POS[0] - X0) * P); cy = int((FISK_POS[1] - Y0) * P)
    x0, y0 = cx - fa.shape[1] // 2, cy - fa.shape[0] // 2
    reg = (slice(y0, y0 + fa.shape[0]), slice(x0, x0 + fa.shape[1]))
    a = fa[..., 3:] / 255 * (~HAND[reg])[..., None]
    rgb[reg] = (rgb[reg] * (1 - a) + fa[..., :3] * a).astype(np.uint8)
    alfa[reg] |= a[..., 0] > .5
pm = np.dstack([rgb * alfa[..., None], (alfa * 255).astype(np.uint8)]).astype(np.uint8)
arr = np.asarray(Image.fromarray(pm, 'RGBA').reduce(2)).astype(np.float32)
a = np.maximum(arr[..., 3:4], 1)
arr[..., :3] = np.clip(arr[..., :3] * 255 / a, 0, 255)
namn = f'gubbe-{VAR}-{STATE}.png'
Image.fromarray(arr.astype(np.uint8), 'RGBA').save(os.path.join(UT, namn))
# mittpunkten (där gubben ska placeras och rotera kring), i pixlar i den färdiga bilden
print(json.dumps({'fil': namn, 'mitt_px': [-X0 * 3, -Y0 * 3], 'storlek': [W // 2, H // 2]}))
