# Tre enkla men realistiska båtar uppifrån: enkla former, rika material (trä, gelcoat, aluminium).
# Samma metod som rita_bat.py: höjdkarta + material, belyst med normaler, mjuka skuggor,
# ambient ocklusion och glans. Samma bildformat (510 x 200 cm, fören åt höger, mitt 272 cm in).
# Kör: python3 rita_varianter.py A|B|C|D|E|F [utmapp]
# D = snabbåt (röd plastbåt, stor motor), E = fiskebåt (grönmålad aluminium), F = mahognybåt (blank mahogny, kromad motor)
import sys, os
import numpy as np
from scipy import ndimage as ndi
from PIL import Image

VAR0 = sys.argv[1] if len(sys.argv) > 1 else 'A'
VAR = {'D': 'B', 'E': 'C', 'F': 'A'}.get(VAR0, VAR0)   # de nya båtarna bygger på samma former
UT = sys.argv[2] if len(sys.argv) > 2 else os.path.dirname(os.path.abspath(__file__))
P = 6
X0, X1, Y0, Y1 = (-300 if VAR0 in 'CDEF' else -272), 238, -100, 100   # C har stor motor och behöver mer plats bak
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
def edt(m): return ndi.distance_transform_edt(m).astype(np.float32) / P
def mix(a, b, t): return a + (b - a) * np.asarray(t, np.float32)[..., None]
def full(c): return np.broadcast_to(np.asarray(c, np.float32), (H, W, 3)).copy()
def rundad_rekt(x0, x1, y0, y1, r):
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    qx = np.abs(X - cx) - ((x1 - x0) / 2 - r); qy = np.abs(Y - cy) - ((y1 - y0) / 2 - r)
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r
def kapsel(ax, ay, bx, by):
    dx, dy = bx - ax, by - ay
    t = np.clip(((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy), 0, 1)
    return np.hypot(X - ax - t * dx, Y - ay - t * dy), t
def rund(d, r): return np.sqrt(np.clip(1 - (d / r) ** 2, 0, 1))

Hg = np.full((H, W), -1e4, np.float32); BT = np.full((H, W), -1e4, np.float32)
A = np.zeros((H, W, 3), np.float32); KS = np.zeros((H, W), np.float32)
SH = np.ones((H, W), np.float32); F0 = np.zeros((H, W), np.float32)
ALFA = np.zeros((H, W), bool)

def lagg(mask, h, farg, ks=.1, sh=10, f0=.02, alltid=False, tj=None):
    h = np.broadcast_to(np.asarray(h, np.float32), Hg.shape)
    m = mask & (alltid | (h > Hg))
    Hg[m] = h[m]; BT[m] = -1e4 if tj is None else h[m] - tj
    f = np.asarray(farg, np.float32); A[m] = f[m] if f.ndim == 3 else f
    for arr, v in ((KS, ks), (SH, sh), (F0, f0)):
        arr[m] = np.broadcast_to(np.asarray(v, np.float32), Hg.shape)[m]
    return m

def skrov(halvbredd, x0, x1, r):
    s0 = (np.abs(Y) < halvbredd(X)) & (X > x0) & (X < x1)
    s = edt(~(edt(s0) > r)) < r
    return s, edt(s)

def motor(farg_kapa, farg_detalj, langd=44, bredd=30, x_fram=-206, hojd=40):
    hals = rundad_rekt(x_fram - 13, x_fram + 2, -7, 7, 3)
    lagg(hals < 0, 60 + 2 * np.clip(-hals / 3, 0, 1), srgb(55, 58, 62), .6, 50, .1)
    mx = x_fram - 8 - langd / 2
    u = (X - mx) / np.where(X < mx, langd * .55, langd * .45)
    v = Y / (bredd / 2 - 2 * np.clip((mx - X) / langd, 0, 1))
    rk = (np.abs(u) ** 2.6 + np.abs(v) ** 2.6) ** (1 / 2.6)
    k = rk < 1
    skarv = (rk > .88) & (rk < .92)
    f = np.where(skarv[..., None], farg_kapa * .35, full(farg_kapa))
    lagg(k, 64 + hojd * np.clip(1 - rk ** 2.2, 0, 1) ** .55 - .6 * skarv, f, 1.0, 140, .07)
    d, t = kapsel(x_fram - 10, 2, x_fram + 40, 10)
    rad = 2.3
    lagg(d < rad, 74 + 2 * rund(d, rad) * rad, np.where((t > .7)[..., None], full(farg_detalj), full(srgb(30, 32, 35))), .6, 60, .06, tj=5)
    return k | (hals < 0)

def belys(namn):
    ute = ~ALFA
    Hg[ute] = 0
    L = np.array([-.42, -.52, .74], np.float32); L /= np.linalg.norm(L)
    Hv = L + np.array([0, 0, 1], np.float32); Hv /= np.linalg.norm(Hv)
    Hs = ndi.gaussian_filter(Hg, .35 * P)
    gy, gx = np.gradient(Hs, 1 / P)
    N = np.dstack([-gx, -gy, np.ones_like(gx)]); N /= np.linalg.norm(N, axis=2, keepdims=True)
    ndl = np.clip(N @ L, 0, 1); ndh = np.clip(N @ Hv, 0, 1); ndv = N[..., 2]
    lxy = np.hypot(L[0], L[1]); dx, dy = L[0] / lxy, L[1] / lxy; tanE = L[2] / lxy
    sk = np.zeros((H, W), np.float32)
    for i in range(1, 120):
        dd = i * .8
        ox, oy = int(round(dx * dd * P)), int(round(dy * dd * P))
        s_ = np.roll(Hg, (-oy, -ox), axis=(0, 1)); b_ = np.roll(BT, (-oy, -ox), axis=(0, 1))
        stig = Hg + dd * tanE
        sk = np.maximum(sk, np.minimum(s_ - stig, stig - b_) / (.6 + .14 * dd))
    skugga = 1 - np.clip(sk, 0, 1)
    def blur4(a, sig):
        b = ndi.gaussian_filter(a[::4, ::4], sig * P / 4)
        return ndi.zoom(b, 4, order=1)[:H, :W]
    ao = np.ones((H, W), np.float32)
    for sig, k in ((1.5, .045), (6, .022), (18, .011)):
        ao -= k * np.clip((ndi.gaussian_filter(Hg, sig * P) if sig < 2 else blur4(Hg, sig)) - Hg, 0, None)
    ao = np.clip(ao, .22, 1) ** 1.2
    sol = np.array([1.0, .96, .88], np.float32) * 2.6
    himmel = np.array([.62, .74, .95], np.float32) * .5
    lin = A * (himmel * ao[..., None] * (.5 + .5 * ndv[..., None]) + sol * (ndl * skugga)[..., None])
    lin += (KS * ndh ** SH * (SH + 8) / 60 * skugga)[..., None] * sol * .55
    fres = F0 + (1 - F0) * (1 - ndv) ** 5
    # himmelsreflex: ljusare mot ljuset, mörkare bort från det (ger runda former volym)
    hv = np.clip(.65 + .35 * (N[..., 0] * L[0] + N[..., 1] * L[1]) / max(lxy, 1e-3) * (1 - ndv) * 4, .3, 1.2)
    lin += (np.clip(fres * KS, 0, 1) * ao * .45 * hv)[..., None] * np.array([.75, .85, 1.0], np.float32)
    x = lin * .56
    tm = np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1)
    rgb = (tm ** (1 / 2.2) * 255).astype(np.uint8)
    alfa = (ALFA * 255).astype(np.uint8)
    pm = np.dstack([rgb * ALFA[..., None], alfa]).astype(np.uint8)
    # HOG=1: full upplösning (6 px/cm) för 3D-vyn, plus höjdkartan (1 px/cm, 16 bitar: (cm + 50) * 100)
    hog = os.environ.get('HOG') == '1'
    if hog:
        hk = ndi.zoom(np.where(ALFA, Hg, -50), 1 / P, order=1)
        Image.fromarray(np.clip((hk + 50) * 100, 0, 65535).astype(np.uint16)).save(os.path.join(UT, namn.replace('.png', '-hojd.png')))
    arr = np.asarray(Image.fromarray(pm, 'RGBA') if hog else Image.fromarray(pm, 'RGBA').reduce(2)).astype(np.float32)
    a = np.maximum(arr[..., 3:4], 1)
    arr[..., :3] = np.clip(arr[..., :3] * 255 / a, 0, 255)
    ut = Image.fromarray(arr.astype(np.uint8), 'RGBA')
    ut.save(os.path.join(UT, namn)); print('sparad', namn, ut.size)

# =====================================================================================
if VAR == 'A':
    # Träeka: lackad furu, klinkbyggd (överlappande bordplankor), två toftar, åror i båten.
    def hb(x):
        x = np.asarray(x, np.float32)
        t = np.clip((x + 10) / 225, 0, 1)
        bak = 80 - ((-10 - x) / 190) ** 2 * 22
        return np.where(x < -10, bak, 80 * np.clip(1 - t ** 2.1, 0, 1) ** .6)
    s, din = skrov(hb, -200, 218, 10)
    ALFA |= s
    korn = fbm(70, 1.1, 5)
    adr = np.sin((Y * 1.3 + fbm(40, 6, 6) * 12) * 1.7) * .5 + .5
    if VAR0 == 'F':   # mörk, rödbrun mahogny
        lack = mix(full(srgb(92, 34, 18)), srgb(150, 66, 36), np.clip(.45 * korn + .3 * adr + .25 * fbm(90, 20, 7), 0, 1))
    else:
        lack = mix(full(srgb(138, 96, 60)), srgb(194, 150, 100), np.clip(.45 * korn + .3 * adr + .25 * fbm(90, 20, 7), 0, 1))
    lack *= (.9 + .1 * fbm(25, 25, 8))[..., None]
    mork = mix(full(srgb(78, 44, 26)), srgb(120, 72, 42), np.clip(.6 * fbm(60, 1, 9) + .4 * korn, 0, 1))
    # reling (mörk mahogny, kraftigt rundad)
    m = s & (din < 7)
    lagg(m, 58 + 5 * rund(din - 3.5, 3.5), mork, .7, 70, .06, alltid=True)
    # insidan: mjuk skål med klinkbordsplankor
    m = s & (din >= 7)
    d2 = din - 7
    djup = 60 - 42 * ss(0, 34, d2)
    bord = 8.5
    f = (d2 % bord) / bord
    steg = np.where(d2 < 34, 1.1 * (1 - f) - .25 * ss(.0, .08, f), 0)
    spr = (d2 < 34) & (f < .05)
    lagg(m, djup + steg, np.where(spr[..., None], lack * .6, lack), .55, 55, .05, alltid=True)
    # spant (revben) tvärs över, enkla och få
    for sx in np.arange(-170, 190, 32):
        sp = s & (din > 8) & (np.abs(X - sx) < 2)
        lagg(sp, 19 + 1.5 * rund(X - sx, 2), lack * .75, .5, 40, .05)
    # durkbräder i botten
    tilj = s & (din > 30) & (X > -175) & (X < 175)
    py = (Y + 100) % 11
    lagg(tilj & (py > .8), 20 + .3 * ss(.8, 2, py) * ss(.8, 2, 11 - py), lack * 1.08, .45, 45, .05)
    # toftar och akterbänk
    for x0, x1 in ((-188, -150), (-22, 4), (96, 118)):
        bm = s & (X > x0) & (X < x1) & (din > 5)
        k = np.minimum(np.minimum(X - x0, x1 - X), din - 5)
        grn = fbm(1, 60, int(x0) + 300)
        bf = mix(full(srgb(112, 68, 40)), srgb(160, 108, 66), np.clip(.6 * grn + .4 * fbm(8, 40, 11), 0, 1))
        lagg(bm, 44 + 2.2 * np.sqrt(np.clip(k / 1.6, 0, 1)) + .1 * grn, bf, .6, 60, .05, tj=3.5)
    # åror längs sidorna
    for sg in (1, -1):
        d, t = kapsel(-130, sg * 50, 110, sg * 36)
        rad = 2.1
        aror = not os.environ.get('UTAN_AROR') and VAR0 != 'F'   # UTAN_AROR=1: årorna är i gubbens händer (rodd)
        lagg((d < rad) & (t < .76) & aror, 47 + rad * rund(d, rad), lack * 1.15, .65, 70, .06, tj=4.2)
        bb = 1.8 + 5.5 * ss(.73, .8, t)
        lagg((t >= .73) & (d < bb) & aror, 47.2 + .8 * (1 - d / 7.3), lack * 1.15, .6, 70, .06, tj=2)
        ox = -9; oy = sg * (hb(ox) - 4)
        dl = np.hypot(X - ox, Y - oy)
        lagg((dl < 2.3) & (dl > 1.1) & aror, 64 + .6 * rund(dl - 1.7, .6), srgb(176, 136, 60), 1.2, 110, .6)
    if VAR0 == 'F':
        ALFA |= motor(srgb(205, 210, 216), srgb(60, 62, 66), 66, 44, -202, 56)
        belys('bat-variant-6-mahogny.png'); sys.exit()
    belys('bat-variant-1-traeka-utan-aror.png' if os.environ.get('UTAN_AROR') else 'bat-variant-1-traeka.png')

elif VAR == 'B':
    # Vit plastbåt: blank gelcoat, ljusgrå halkfri durk, gjutna bänkar, liten svart utombordare.
    def hb(x):
        x = np.asarray(x, np.float32)
        bak = 84 - (-40 - x) ** 2 * 7 / 25600
        t = np.clip((x + 40) / 260, 0, 1)
        return np.where(x < -40, bak, 84 * np.clip(1 - t ** 2.2, 0, 1) ** .62)
    s, din = skrov(hb, -202, 222, 12)
    ALFA |= s
    orange = brus(.5, .5, 20) - .5                       # gelcoatens apelsinskal
    smuts = fbm(40, 40, 21)
    if VAR0 == 'D':   # röd gelcoat
        vit = mix(full(srgb(196, 30, 34)), srgb(150, 22, 26), np.clip(smuts - .35, 0, 1) * .8)
    else:
        vit = mix(full(srgb(236, 236, 232)), srgb(200, 200, 194), np.clip(smuts - .35, 0, 1) * .8)
    # mörkgrå gummilist + bred, rundad reling
    m = s & (din < 2.4)
    lagg(m, 55 + 3 * rund(din - 1.2, 1.2), srgb(60, 64, 70), .25, 25, .03)
    m = s & (din >= 2.4)
    rel = 58 + 5 * np.sqrt(np.clip(1 - ((din - 2.4) / 9) ** 2, 0, 1)) * (din < 11.4)
    d2 = din - 11.4
    skal = 63 - 47 * (1 - np.cos(np.pi * ss(0, 22, d2))) / 2
    hh = np.where(din < 11.4, 58 + 5 * np.sin(np.clip((din - 2.4) / 9, 0, 1) * np.pi / 2 + np.pi / 2 * 0) ** 0, skal)
    hh = np.where(din < 6, 58 + 5 * rund(6 - din, 3.6), np.where(din < 11.4, 63, skal))
    lagg(m, hh + .04 * orange, vit, .7, 90, .06, alltid=True)
    # halkfri durk
    durk = s & (din > 24)
    korn = brus(.35, .35, 22)
    gra = mix(full(srgb(170, 174, 175)), srgb(140, 144, 146), np.clip(.5 * korn + .5 * fbm(30, 30, 23), 0, 1))
    lagg(durk, 16.2 + .25 * korn, gra, .15, 15, .02, alltid=True)
    # gjutna bänkar och fördäck (samma vita material, mjuka kanter)
    for x0, x1 in ((-202, -148), (-14, 18)):
        b = np.minimum(np.minimum(X - x0, x1 - X), din - 6)
        bm = s & (X > x0 - 10) & (X < x1 + 10) & (din > 6)
        lagg(bm, 16 + 28 * ss(-8, 4, b) + 2 * ss(2, 6, b), vit, .7, 90, .06)
    e = X - (130 + .005 * Y ** 2)
    lagg(s & (din > 6), 16 + 46 * ss(-10, 6, e) + .03 * np.clip(e, 0, None), vit, .7, 90, .06)
    # lucka i fördäcket (bara en fog)
    lu = np.abs(rundad_rekt(150, 186, -17, 17, 5)) < .35
    Hg[lu & s] -= .8; A[lu & s] *= .7
    if VAR0 == 'D':
        ALFA |= motor(srgb(18, 20, 23), srgb(200, 200, 205), 68, 46, -204, 58)
        belys('bat-variant-4-snabbat.png')
    else:
        ALFA |= motor(srgb(18, 20, 23), srgb(50, 52, 56), 50, 34, -202, 42)
        belys('bat-variant-2-plastbat.png')

else:
    # Aluminiumbåt: borstad aluminium, nitade sömmar, tre bänkar, grå utombordare.
    def hb(x):
        x = np.asarray(x, np.float32)
        t = np.clip((x - 20) / 200, 0, 1)
        return np.where(x < 20, 82 - 2 * ((20 - x) / 220) ** 2, 82 * np.clip(1 - t ** 2.6, 0, 1) ** .7)
    s, din = skrov(hb, -200, 220, 9)
    ALFA |= s
    borst = fbm(60, .25, 30, 3)
    flack = fbm(30, 30, 31)
    if VAR0 == 'E':   # grönmålad arbetsbåt
        alu = mix(full(srgb(34, 84, 56)), srgb(52, 108, 74), np.clip(.35 * borst + .65 * flack, 0, 1))
    else:
        alu = mix(full(srgb(96, 100, 104)), srgb(132, 136, 140), np.clip(.55 * borst + .45 * flack, 0, 1))
    alu *= (1 - .18 * np.clip(fbm(14, 14, 32) - .55, 0, 1) * 3)[..., None]        # matta oxidfläckar
    # reling: rundad strängpressad list
    m = s & (din < 5)
    lagg(m, 59 + 4 * rund(din - 2.5, 2.5), alu * 1.05, 1.4, 70, .55, alltid=True)
    # insidan: platt botten och raka sidor, mjukt avrundat
    d2 = din - 5
    sida = 63 - 47 * ss(0, 16, d2)
    m = s & (din >= 5)
    # pressade längsgående förstärkningar i botten
    rib = np.where(din > 22, .9 * (np.cos(Y * 2 * np.pi / 16) > .75), 0)
    lagg(m, sida + rib + .05 * borst, alu * .92, 1.0, 45, .45, alltid=True)
    # nitrader längs sidan och vid bänkarna
    nitar = np.zeros((H, W), bool)
    for dn in (9.5,):
        rad_ = np.abs(din - dn) < .9
        nitar |= rad_ & (np.abs(((X + 300) % 7) - 3.5) < .9)
    # bänkar (aluminium med nitkant)
    for x0, x1 in ((-192, -150), (-25, 5), (95, 120)):
        bm = s & (X > x0) & (X < x1) & (din > 5)
        k = np.minimum(np.minimum(X - x0, x1 - X), din - 5)
        lagg(bm, 42 + 3 * np.sqrt(np.clip(k / 2.5, 0, 1)) + .05 * borst, alu * 1.03, 1.2, 60, .5, tj=4)
        for xx in (x0 + 2.2, x1 - 2.2):
            nitar |= bm & (np.abs(X - xx) < .8) & (np.abs(((Y + 300) % 7) - 3.5) < .8)
    Hg[nitar & s] += .45; KS[nitar & s] = 1.6; SH[nitar & s] = 120
    # akterspegel
    lagg(s & (X < -188) & (din >= 5), 61 + 1.5 * ss(-200, -194, X), alu * .95, 1.2, 60, .5)
    if VAR0 == 'E':
        ALFA |= motor(srgb(232, 232, 226), srgb(40, 42, 46), 68, 46, -204, 58)
        belys('bat-variant-5-fiskebat.png')
    else:
        ALFA |= motor(srgb(70, 74, 80), srgb(40, 42, 46), 68, 46, -204, 58)
        belys('bat-variant-3-aluminium.png')
