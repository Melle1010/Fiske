# Båtarna i de andra världarna (Nordamerika, Amazonas, Afrika och Korallhavet), ritade med samma verktyg som Nordens (rita_varianter.py):
# höjdkarta och material i cm, fören åt höger, båtens mitt i origo. Här ritas bara det som ligger ner i båten: skrov, durk, toftar och däck.
# Allt som har luft under sig (tak, master, ratt, motor, räcken) byggs i 3D av beskrivningen i prototyp/varldar/<värld>/batar.js.
#
# Ytorna sparas av batdesign/verktyg/rita_ytor.py <värld>. Prova en båt snabbt, med inbakat ljus:  python3 bat/varldsbatar.py na_bat1 [utmapp]
#
# En båt är en funktion som får ritverktygen (R) och lämnar tillbaka:
#   s      var båten finns          din    cm in från kanten           farga  där spelarens färg ska sitta
#   topp   relingens höjd som funktion av x (63 = som i Norden)       skrov  fler skrov än ett: [(mask, x, y), ...], med en punkt mitt i varje
# Varje båt ska ha en plats att sitta på vid x = -9 (ungefär 44 cm hög) med golv framför, för där sitter gubben när han fiskar.
import os, sys
import numpy as np
from types import SimpleNamespace
HAR = os.path.dirname(os.path.abspath(__file__))
KARNA = open(os.path.join(HAR, 'rita_varianter.py'), encoding='utf-8').read().split('# =====')[0]


def verktyg(x0=-310, x1=250, y=100):
    a = KARNA.index('X0, X1, Y0, Y1 ='); b = KARNA.index('\n', a)
    g = {'__name__': 'ritning', '__file__': os.path.join(HAR, 'x.py')}
    argv, sys.argv = sys.argv, ['x', 'A', '/tmp']
    exec(compile(KARNA[:a] + f'X0, X1, Y0, Y1 = {x0}, {x1}, {-y}, {y}' + KARNA[b:], 'rita_varianter.py', 'exec'), g)
    sys.argv = argv
    R = SimpleNamespace(**{k: v for k, v in g.items() if not k.startswith('__')}); R.g = g
    return R


# ---------- material ----------
def virke(R, mork, ljus, seed, grov=1., tvars=False, ringar=.3):
    """Trä: ådring längs båten (eller tvärs), från mörkt till ljust."""
    a, b, f = (1.1 * grov, 70, 1.3) if tvars else (70, 1.1 * grov, 1.3)
    korn = R.fbm(a, b, seed)
    if tvars: adr = np.sin((R.X * f + R.fbm(6, 40, seed + 1) * 12) * 1.7 / grov) * .5 + .5; stort = R.fbm(20, 90, seed + 2)
    else: adr = np.sin((R.Y * f + R.fbm(40, 6, seed + 1) * 12) * 1.7 / grov) * .5 + .5; stort = R.fbm(90, 20, seed + 2)
    return R.mix(R.full(R.srgb(*mork)), R.srgb(*ljus), np.clip(.45 * korn + ringar * adr + .25 * stort, 0, 1)) * (.9 + .1 * R.fbm(25, 25, seed + 3))[..., None]


def malat(R, farg, seed, slitet=.12):
    """Målad yta: nästan jämn, lite fläckig och sliten."""
    f = R.fbm(35, 35, seed); k = R.fbm(6, 6, seed + 1)
    return R.full(R.srgb(*farg)) * (1 - slitet * np.clip(f - .35, 0, 1) * 1.6 - slitet * .35 * np.clip(k - .5, 0, 1))[..., None]


def plankor(R, mask, h, bredd, farg, seed=1, tvars=False, langd=0, fog=.45, valv=.35, ks=.45, sh=45, f0=.05, spring=.45):
    """Plankor med springor: h = höjd, langd = var plankorna skarvas (0 = hela)."""
    u, v = (R.Y, R.X) if tvars else (R.X, R.Y)
    i = np.floor((v + 500) / bredd); p = (v + 500) % bredd
    ton = R.rng(seed).random(400)[i.astype(int) % 400]
    k = np.minimum(p, bredd - p)
    if langd:
        q = (u + 700 + (i % 3) * langd * .37) % langd; k = np.minimum(k, np.minimum(q, langd - q))
        ton = R.rng(seed + 1).random(4000)[((i * 31 + np.floor((u + 700 + (i % 3) * langd * .37) / langd)).astype(int)) % 4000]
    f = farg * (.86 + .22 * ton)[..., None]
    h = np.broadcast_to(np.asarray(h, np.float32), R.X.shape)
    m = mask & (k > fog)
    R.lagg(m, h + valv * R.ss(fog, fog + 1.6, k), f, ks, sh, f0, alltid=True)
    R.lagg(mask & ~m, h - .5, f * spring, .1, 10, .01, alltid=True)
    return k


def bank(R, s, din, x0, x1, h, farg, marg=5, kant=1.6, tj=3.5, ks=.6, sh=60, f0=.05, bredd=None):
    """Toft tvärs över båten."""
    m = s & (R.X > x0) & (R.X < x1) & (din > marg)
    if bredd: m &= np.abs(R.Y) < bredd
    k = np.minimum(np.minimum(R.X - x0, x1 - R.X), (din - marg) if not bredd else np.minimum(din - marg, bredd - np.abs(R.Y)))
    R.lagg(m, h - 2.2 + 2.2 * np.sqrt(np.clip(k / kant, 0, 1)), farg, ks, sh, f0, tj=tj)
    return m


def surrning(R, mask, x, bredd, hojd, farg, antal=5, seed=1):
    """Rep lindat runt en list eller stång (mask) vid x: en rad av tunna varv tvärs över."""
    d = R.X - x; m = (np.abs(d) < bredd / 2) & mask
    v = np.abs(((d + bredd / 2) / bredd * antal) % 1 - .5) * 2
    R.lagg(m, np.asarray(hojd) + .7 * np.sqrt(np.clip(1 - v ** 2, 0, 1)), farg * (.8 + .3 * R.brus(.6, 2, seed))[..., None], .15, 14, .02, alltid=True)
    return m


def rand(R, din, kant, topp, hojd=4.5):
    """Relingens rundade överkant: höjden för de yttersta kant cm."""
    return topp - hojd + hojd * np.sqrt(np.clip(1 - ((din - kant / 2) / (kant / 2)) ** 2, 0, 1))


REP = (206, 186, 146)

# ---------- Nordamerika ----------
def na_bat1():      # björkkanot: spant och spjälor av ceder, bark på utsidan, reling surrad med rötter
    R = verktyg(-255, 255, 100); X, Y = R.X, R.Y; LX = 226
    u = np.abs(X / LX); hb = lambda x: 45 * np.clip(1 - np.abs(x / LX) ** 2.25, 0, 1) ** .86
    topp = lambda x: 56 + 7 * np.abs(x / LX) ** 2 + 25 * np.clip((np.abs(x / LX) - .62) / .38, 0, 1) ** 2.2
    s, din = R.skrov(hb, -LX, LX, 1.2); T = topp(X)
    v = np.clip(np.abs(Y) / np.maximum(hb(X) - 3.2, 1), 0, 1); botten = 15 + 26 * np.clip((u - .72) / .28, 0, 1) ** 2
    skal = botten + (T - 3 - botten) * v ** 3.2
    ceder = virke(R, (150, 96, 52), (206, 154, 96), 5); spjal = virke(R, (168, 118, 68), (214, 168, 110), 15)
    # tunna spjälor på längden, och spant tätt tvärs över
    bredd = 7.5; p = (Y + 200) % bredd; sp = R.rng(3).random(60)[np.floor((Y + 200) / bredd).astype(int) % 60]
    R.lagg(s, skal - .5 * (np.minimum(p, bredd - p) < .35), spjal * (.8 + .3 * sp)[..., None], .4, 40, .04, alltid=True)
    q = (X + 400) % 11.5 - 5.75; ton = R.rng(4).random(80)[np.floor((X + 400) / 11.5).astype(int) % 80]
    R.lagg(s & (np.abs(q) < 3.6) & (u < .93), skal + .9 * np.sqrt(np.clip(1 - (q / 3.6) ** 4, 0, 1)), ceder * (.84 + .28 * ton)[..., None], .5, 50, .045, alltid=True)
    # barken slutar i spetsarna: små däck av bark
    bark = virke(R, (186, 152, 112), (226, 200, 160), 25, 3)
    m = s & (u > .845); R.lagg(m, T - 2.4 + 1.6 * (1 - v ** 2), bark, .25, 20, .03, alltid=True)
    m = s & (np.abs(u - .845) < .008); R.lagg(m, T - .6, ceder * .7, .4, 40, .04, alltid=True)
    # relingen: två lister med rotsurrning
    lis = virke(R, (120, 74, 40), (176, 122, 74), 35)
    R.lagg(s & (din < 3.4), rand(R, din, 3.4, T, 3), lis, .5, 50, .05, alltid=True)
    rot = R.full(R.srgb(96, 56, 32))
    for x in np.arange(-190, 191, 19.):
        m = s & (np.abs(X - x) < 3.2) & (din < 4.2); k = np.abs(((X - x) / 1.3) % 1 - .5) * 2
        R.lagg(m, rand(R, np.minimum(din, 3.4), 3.4, T, 3) + .5 + .4 * np.sqrt(np.clip(1 - k ** 2, 0, 1)), rot * (.8 + .3 * R.brus(.6, 2, 9))[..., None], .2, 18, .02, alltid=True)
    # tvärslåar, sitsen av flätat läder och en låg lastbrygga bak
    for x in (-88, 62):
        b = 3.4 + 1.8 * (np.abs(Y) / np.maximum(hb(X), 1)) ** 2; m = s & (np.abs(X - x) < b) & (din > 2)
        R.lagg(m, topp(x) - 5 + 1.6 * np.sqrt(np.clip(1 - (np.abs(X - x) / b) ** 2, 0, 1)), virke(R, (140, 88, 48), (190, 134, 82), 45, tvars=True), .6, 60, .05, tj=3)
    m = s & (np.abs(X + 9) < 14) & (din > 2); ram = (np.abs(X + 9) > 11) | (din < 5)
    R.lagg(m & ram, 44 + 1.2 * np.sqrt(np.clip((14 - np.abs(X + 9)) / 1.2, 0, 1)), virke(R, (128, 78, 42), (178, 122, 74), 55, tvars=True), .6, 60, .05, tj=3)
    fl = np.where((np.floor(X / 2.2) + np.floor(Y / 2.2)) % 2 > 0, np.abs((X / 2.2) % 1 - .5), np.abs((Y / 2.2) % 1 - .5))
    R.lagg(m & ~ram, 43 + .8 * np.sqrt(np.clip(1 - (fl * 2) ** 2, 0, 1)), R.full(R.srgb(214, 178, 126)) * (.86 + .2 * R.brus(2, 2, 7))[..., None], .3, 25, .03, tj=2)
    for x0, x1 in ((-184, -112), (98, 142)):
        m = s & (X > x0) & (X < x1) & (v < .93); plankor(R, m, np.where(X < 0, 40, 41), 12, virke(R, (146, 94, 54), (196, 142, 88), 65, tvars=True), 6, tvars=True)
    farga = s & (din >= 3.4) & (u < .845) & (R.Hg > 30) & (v > .55) & ~((np.abs(X + 9) < 14.5)) & ~(((X > -185) & (X < -111)) | ((X > 97) & (X < 143)))
    return R, dict(s=s, din=din, farga=farga | (s & (u > .853) & (din >= 3.4)), topp=topp)


# ---------- Amazonas ----------
def am_bat1():      # stockbåt: urholkad ur en enda stock, med hackmärken efter yxan
    R = verktyg(-255, 255, 100); X, Y = R.X, R.Y; LX = 214
    hb = lambda x: 41 * np.clip(1 - np.abs(x / LX) ** 3.4, 0, 1) ** .62
    topp = lambda x: 57 + 9 * np.abs(x / LX) ** 2.4
    s, din = R.skrov(hb, -LX, LX, 14); T = topp(X)
    # hackmärkena: små skålade fält på längden
    r = R.rng(12); hack = np.full(X.shape, 9, np.float32); fas = np.zeros(X.shape, np.float32)
    for i in range(560):
        x, y = r.uniform(-LX, LX), r.uniform(-42, 42); a, b = r.uniform(7, 15), r.uniform(2.6, 5)
        i0, i1 = int(max(0, (x - a - R.X0) * R.P)), int(min(R.W, (x + a - R.X0) * R.P)); j0, j1 = int(max(0, (y - b + 100) * R.P)), int(min(R.H, (y + b + 100) * R.P))
        d = ((X[j0:j1, i0:i1] - x) / a) ** 2 + ((Y[j0:j1, i0:i1] - y) / b) ** 2; bit = hack[j0:j1, i0:i1]; m = (d < bit) & (d < 1)
        bit[m] = d[m]; fas[j0:j1, i0:i1][m] = r.uniform(-1, 1) * .5 + (Y[j0:j1, i0:i1][m] - y) / b * .5
    tra = virke(R, (104, 52, 26), (170, 98, 54), 5, 1.5); inne = virke(R, (138, 80, 44), (194, 128, 78), 15, 1.6)
    d2 = din - 6.5; botten = 16 + 9 * np.clip((np.abs(X / LX) - .6) / .4, 0, 1) ** 2
    skal = botten + (T - 4 - botten) * (1 - R.ss(0, 21, d2)) ** 1.25
    R.lagg(s & (din >= 6.5), skal - .75 * (1 - np.clip(hack, 0, 1)) , inne * (.9 + .16 * fas)[..., None], .35, 28, .035, alltid=True)
    # tjocka kanter, och massiva ändar att stå på
    m = s & (din < 6.5); R.lagg(m, rand(R, din, 6.5, T, 3) + .3 * R.fbm(14, 2, 31), tra, .4, 35, .04, alltid=True)
    ande = s & (np.abs(X) > 164 + .004 * Y ** 2)
    R.lagg(ande, T - 1.2 - .5 * (1 - np.clip(hack, 0, 1)), tra * (1.04 + .12 * fas)[..., None], .4, 35, .04, alltid=True)
    # sprickor i ändarna, som i riktigt virke
    for sx, y in ((1, 5), (1, -13), (-1, -4), (-1, 11)):
        d, t = R.kapsel(sx * 168, y, sx * 207, y * .55); m = (d < .55 * t) & s; R.Hg[m] -= 1.5; R.A[m] *= .35
    bra = virke(R, (120, 66, 34), (178, 112, 64), 45, tvars=True)
    for x0, x1, h in ((-23, 6, 44), (-140, -104, 43), (92, 124, 43)): bank(R, s, din, x0, x1, h, bra, 4.5)
    farga = s & (din >= 6.5) & (d2 < 22) & ~ande & (R.Hg > 20)
    for x0, x1 in ((-23.5, 6.5), (-140.5, -103.5), (91.5, 124.5)): farga &= ~((X > x0) & (X < x1))
    return R, dict(s=s, din=din, farga=farga, topp=topp)


# ---------- Afrika ----------
def af_bat1():      # mokoro: lång och smal, grånat trä, vassmatta på golvet
    R = verktyg(-262, 262, 100); X, Y = R.X, R.Y; LX = 244
    hb = lambda x: 36 * np.clip(1 - np.abs(x / LX) ** 2.05, 0, 1) ** .78
    topp = lambda x: 55 + 15 * np.abs(x / LX) ** 3.2
    s, din = R.skrov(hb, -LX, LX, 2.2); T = topp(X)
    v = np.clip(np.abs(Y) / np.maximum(hb(X) - 3.6, 1), 0, 1); u = np.abs(X / LX); botten = 15 + 26 * np.clip((u - .7) / .3, 0, 1) ** 1.7
    skal = botten + (T - 3 - botten) * v ** 2.6
    tra = virke(R, (92, 82, 72), (158, 142, 124), 5, 1.2, ringar=.42); inne = virke(R, (112, 92, 72), (172, 148, 118), 15, 1.2, ringar=.42)
    R.lagg(s, skal + .25 * R.fbm(24, 3, 21), inne * (.88 + .2 * R.fbm(40, 5, 22))[..., None], .3, 24, .03, alltid=True)
    R.lagg(s & (din < 3.6), rand(R, din, 3.6, T, 3), tra * 1.05, .35, 30, .035, alltid=True)
    ande = s & (u > .8); R.lagg(ande, T - 1.6 + 1.2 * (1 - v ** 2), tra, .35, 30, .035, alltid=True)
    # mattan: stråna ligger tvärs över och hålls ihop av snören
    m = s & (np.abs(X) < 150) & (v < .56); st = (X + 300) % 1.7; ton = R.rng(6).random(300)[np.floor((X + 300) / 1.7).astype(int) % 300]
    R.lagg(m, 17.5 + .7 * np.sqrt(np.clip(1 - ((st - .85) / .85) ** 2, 0, 1)), R.mix(R.full(R.srgb(150, 128, 74)), R.srgb(206, 184, 122), ton * .7 + .3 * R.fbm(3, 14, 23)), .2, 16, .02)
    for y in (-11, 0, 11): R.lagg(m & (np.abs(Y - y) < .5), 18.6, R.srgb(92, 70, 40), .1, 10, .01, alltid=True)
    bra = virke(R, (116, 84, 54), (170, 130, 88), 45, tvars=True)
    for x0, x1, h in ((-22, 5, 43.5), (-158, -122, 43), (108, 138, 43)): bank(R, s, din, x0, x1, h, bra, 3)
    # rep runt fören, till att dra upp den med
    for x in (212, 215): surrning(R, s, x, 2.6, T + .1, R.full(R.srgb(*REP)), 2)
    farga = s & (din >= 3.6) & (u < .8) & (v > .5) & (R.Hg > 22)
    for x0, x1 in ((-22.5, 5.5), (-158.5, -121.5), (107.5, 138.5)): farga &= ~((X > x0) & (X < x1))
    return R, dict(s=s, din=din, farga=farga | (ande & (din >= 3.6) & (np.abs(X - 213.5) > 4)), topp=topp)


# ---------- Korallhavet ----------
def ko_bat1():      # utriggare: smalt skrov med höga stävar, och en flottör på två böjda armar (armarna byggs i 3D)
    R = verktyg(-260, 260, 125); X, Y = R.X, R.Y; LX = 224
    hb = lambda x: 35 * np.clip(1 - np.abs(x / LX) ** 2.3, 0, 1) ** .74
    topp = lambda x: 57 + 5 * np.abs(x / LX) ** 2 + 22 * np.clip((np.abs(x / LX) - .66) / .34, 0, 1) ** 1.8
    s, din = R.skrov(hb, -LX, LX, 2.2); T = topp(X); u = np.abs(X / LX)
    v = np.clip(np.abs(Y) / np.maximum(hb(X) - 4.2, 1), 0, 1); botten = 15 + 26 * np.clip((u - .72) / .28, 0, 1) ** 1.7
    tra = virke(R, (112, 58, 30), (176, 104, 58), 5, 1.2); lis = virke(R, (190, 146, 92), (228, 190, 134), 35)
    R.lagg(s, botten + (T - 4 - botten) * v ** 2.8, tra, .5, 45, .045, alltid=True)
    R.lagg(s & (din < 4.2), rand(R, din, 4.2, T, 3.2), lis, .6, 60, .05, alltid=True)
    # täckta spetsar med vågbrytare, i ljust virke
    ande = s & (u > .66) & (din >= 4.2); R.lagg(ande, T - 1.4 + 1.8 * (1 - v ** 2), tra * 1.12, .6, 60, .05, alltid=True)
    kil = s & (np.abs(u - .67 - .0016 * np.abs(Y)) < .016) & (din >= 2); R.lagg(kil, T + 4.5, lis, .6, 60, .05, alltid=True)
    # bottenplankor, tofter och en flätad matta på akterbänken
    m = s & (np.abs(X) < 140) & (v < .5); plankor(R, m, 18, 9, virke(R, (176, 128, 78), (220, 176, 118), 25), 8)
    bra = virke(R, (188, 142, 88), (226, 186, 130), 45, tvars=True)
    for x0, x1, h in ((-22, 5, 44), (-138, -98, 44), (86, 122, 44)): bank(R, s, din, x0, x1, h, bra, 3.4)
    # flottören: en slät stam som spetsar till i ändarna
    fx = lambda x: 11.5 * np.clip(1 - np.abs((x - 6) / 152) ** 3, 0, 1) ** .6; Yf = Y + 98
    fl = np.abs(Yf) < fx(X); q = np.clip(np.abs(Yf) / np.maximum(fx(X), .5), 0, 1)
    R.lagg(fl, 11 + 21 * np.sqrt(np.clip(1 - q ** 2, 0, 1)) * np.clip(fx(X) / 11.5, .2, 1), lis * 1.02, .6, 60, .05)
    alla = s | fl; dinf = R.edt(fl)
    farga = (s & (din >= 4.2) & (v > .5) & (R.Hg > 22) & (u < .66)) | ande | (fl & (np.abs(np.abs(X + 3) - 65) > 5.5))
    for x0, x1 in ((-22.5, 5.5), (-138.5, -97.5), (85.5, 122.5), (-74, -62), (56, 68)): farga &= ~((X > x0) & (X < x1) & s)
    return R, dict(s=alla, din=np.where(s, din, dinf), farga=farga & ~kil, topp=topp, skrov=[(s, 0, 0), (fl, 6, -98)], topp2=lambda x: 21 + 0 * np.asarray(x))


BATAR = {'nordamerika': ['na_bat1'], 'amazonas': ['am_bat1'], 'afrika': ['af_bat1'], 'korallhavet': ['ko_bat1']}


# ---------- virket till skrovens utsidor (3,4 x 0,84 m, som img/batstil/tra.webp) ----------
def virken():
    ut = {}
    R = verktyg(-20, 340, 52); X, Y = R.X, R.Y
    # björkbark: gräddvit med korta mörka streck, och skarvar som är tätade med svart harts
    b = R.mix(R.full(R.srgb(214, 190, 150)), R.srgb(244, 232, 206), np.clip(R.fbm(26, 9, 3) * 1.3 - .15, 0, 1)); r = R.rng(5)
    for i in range(420):
        x, y, l = r.uniform(-20, 340), r.uniform(-50, 50), r.exponential(3.4) + .8; d, t = R.kapsel(x, y, x + l, y + r.uniform(-.3, .3))
        b[d < r.uniform(.12, .42)] = R.srgb(120, 84, 58) if i % 3 else R.srgb(78, 52, 38)
    for i in range(9):
        d = np.hypot((X - r.uniform(-20, 340)) / r.uniform(6, 16), (Y - r.uniform(-40, 40)) / r.uniform(2, 5)); b *= (1 - .3 * np.clip(1 - d, 0, 1))[..., None]
    for x in (62, 178, 296):
        z = x + 1.6 * np.sin(Y * .35 + x); m = np.abs(X - z) < 1.5 + .7 * R.fbm(2, 2, 8); b[m] = R.srgb(38, 28, 24)
        for y in np.arange(-48, 48, 3.4):
            for q in (-1, 1): d, _ = R.kapsel(x + q * 1.8, y, x + q * 4.2, y + .8); b[d < .35] = R.srgb(120, 78, 44)
    ut['bark'] = b
    ut['stock'] = virke(R, (92, 44, 22), (164, 92, 50), 5, 2.2) * (.82 + .3 * R.fbm(30, 4, 9))[..., None]
    ut['mokoro'] = virke(R, (92, 80, 70), (162, 144, 124), 5, 1.4, ringar=.45) * (.86 + .24 * R.fbm(50, 4, 9))[..., None]
    ut['sotrod'] = virke(R, (112, 58, 30), (176, 104, 58), 5, 1.2)
    return R, ut


if __name__ == '__main__':
    namn = sys.argv[1]; ut = sys.argv[2] if len(sys.argv) > 2 else '/tmp'
    R, b = globals()[namn]()
    R.g['ALFA'][...] = b['s']; R.g['UT'] = ut; R.belys(namn + '.png')
