# Båtarna i de andra världarna (Nordamerika, Amazonas, Afrika, Korallhavet och Urtiden), ritade med samma verktyg som Nordens (rita_varianter.py):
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


# ---------- hela båtar: samma steg för alla, så att en båt blir några rader ----------
def halvbredd(b, x0, x1, bog, p=2., q=1., akter=.8, xa=-60, pa=2.):
    """Båtens halva bredd: b mitt på, från x = bog smalnar den av mot fören (p, q = hur runt), och från xa bakåt till akter * b längst bak."""
    def f(x):
        fram = np.clip(1 - np.clip((x - bog) / (x1 - bog), 0, 1) ** p, 0, 1) ** q; bak = 1 - (1 - akter) * np.clip((xa - x) / (xa - x0), 0, 1) ** pa
        return b * fram * bak
    return f


def insida(R, s, din, T, kant, golv, bredd, farg, ks=.5, sh=45, f0=.05, form=1.3):
    """Insidan från relingen ner till golvet. bredd = hur långt in väggen når, form = hur krökt den är."""
    v = np.clip((din - kant) / bredd, 0, 1); golv = np.asarray(golv, np.float32)
    R.lagg(s & (din >= kant), golv + (T - 3 - golv) * (1 - R.ss(0, 1, v)) ** form, farg, ks, sh, f0, alltid=True)


def dack(R, m, h, typ, farg, seed=1, kant=1.1, lyft=True):
    """Ett däck eller golv: teak, planka, matta, halk (räfflad plast), durk (mönstrad plåt), plat, slat."""
    X, Y = R.X, R.Y; h = np.broadcast_to(np.asarray(h, np.float32), X.shape); ks, sh, f0 = .15, 14, .03; f = R.full(R.srgb(*farg)) * (.93 + .1 * R.fbm(30, 30, seed))[..., None]; dh = np.zeros(X.shape, np.float32)
    if typ in ('teak', 'planka'):
        b, fog = (5.4, .42) if typ == 'teak' else (11, .5); tra = virke(R, tuple(c * .78 for c in farg), farg, seed, ringar=.25); i = np.floor((Y + 500) / b); p = (Y + 500) % b; k = np.minimum(p, b - p); ton = R.rng(seed).random(400)[i.astype(int) % 400]
        f = tra * (.9 + .15 * ton)[..., None]; springa = k < fog; f = np.where(springa[..., None], R.srgb(34, 30, 28), f); dh = -.45 * springa.astype(np.float32); ks, sh, f0 = (.3, 30, .04) if typ == 'teak' else (.4, 40, .045)
    elif typ == 'matta': n = R.brus(.45, .45, seed); f = f * (.78 + .36 * n)[..., None]; dh = .5 * n; ks, sh, f0 = .03, 6, .01
    elif typ == 'halk': u = np.minimum(np.abs((X + Y) / 2.6 % 1 - .5), np.abs((X - Y) / 2.6 % 1 - .5)); dh = .35 * R.ss(.06, .2, u); f = f * (.94 + .08 * R.ss(.06, .2, u))[..., None]; ks, sh, f0 = .25, 26, .04
    elif typ == 'durk':
        a, b = (X + 500) % 5 - 2.5, (Y + 500) % 5 - 2.5; vand = (np.floor((X + 500) / 5) + np.floor((Y + 500) / 5)) % 2 > 0; u, v = np.where(vand, a + b, a - b) * .707, np.where(vand, a - b, a + b) * .707
        knopp = np.clip(1 - np.hypot(u / 2.1, v / .62), 0, 1); dh = .55 * np.sqrt(knopp); f = f * (.94 + .16 * (knopp > 0) + .05 * R.brus(30, .4, seed))[..., None]; ks, sh, f0 = .9, 55, .5
    elif typ == 'plat': f = f * (.95 + .09 * R.brus(40, .35, seed))[..., None]; ks, sh, f0 = .9, 60, .5
    else: ks, sh, f0 = .6, 60, .05
    d = R.edt(m) if kant else None; h = h + dh - (kant * (1 - np.sqrt(np.clip(1 - (1 - np.clip(d / kant, 0, 1)) ** 2, 0, 1))) if kant else 0)
    R.lagg(m, h, f, ks, sh, f0, alltid=True)
    return m


def lucka(R, x0, x1, y0, y1, r=4, djup=.7, grepp=True):
    """En lucka i däcket: en smal skåra runt om, och ett handtag."""
    d = R.rundad_rekt(x0, x1, y0, y1, r); m = np.abs(d) < .45; R.Hg[m] -= djup; R.A[m] *= .35
    if grepp: q, _ = R.kapsel(x0 + 5, (y0 + y1) / 2 - 3, x0 + 5, (y0 + y1) / 2 + 3); m = q < 1.1; R.A[m] = R.srgb(190, 194, 198); R.KS[m] = 1; R.F0[m] = .5


def dyna(R, x0, x1, y0, y1, h, farg, r=5, rader=0, tj=9, seed=3):
    """En sittdyna med sömmar. rader = antal sömmar tvärs över."""
    d = R.rundad_rekt(x0, x1, y0, y1, r); m = d < 0; hojd = h - tj * .45 * (1 - np.sqrt(np.clip(1 - (1 - np.clip(-d / 4.5, 0, 1)) ** 2, 0, 1)))
    if rader: v = (R.Y - y0) / (y1 - y0) * (rader + 1); s = np.abs((v + .5) % 1 - .5) * (y1 - y0) / (rader + 1); hojd = hojd - .9 * np.exp(-(s / .8) ** 2) * (np.abs(R.Y - (y0 + y1) / 2) < (y1 - y0) / 2 - 4)
    R.lagg(m, hojd, R.full(R.srgb(*farg)) * (.95 + .08 * R.fbm(1.2, 1.2, seed))[..., None], .28, 22, .04, alltid=True)
    som = np.abs(d + 1.7) < .22; R.A[som] *= .7
    return m


def block(R, m, h, farg, ks=.6, sh=60, f0=.05, kant=2.):
    """En låda eller upphöjning med rundade kanter."""
    d = np.clip(R.edt(m) / kant, 0, 1); R.lagg(m, h - kant * (1 - np.sqrt(np.clip(1 - (1 - d) ** 2, 0, 1))), farg, ks, sh, f0, alltid=True)
    return m


def brunnvagg(R, m, d, topp, golv, farg, b=2.6, **yta):
    """Väggen runt en nedsänkt sittbrunn: lutar lite och har samma färg hela vägen ner. Annars blir kanten taggig i 3D-vyn. d = avstånd in från kanten."""
    k = m & (d < b + 1); R.lagg(k, golv + (topp - golv) * (1 - np.clip(d / b, 0, 1)), farg, yta.get('ks', .9), yta.get('sh', 100), yta.get('f0', .07), alltid=True)
    return k


def inom(R, x0, x1, y0=None, y1=None):
    m = (R.X > x0) & (R.X < x1)
    if y0 is not None: m &= (R.Y > y0) & (R.Y < (y1 if y1 is not None else -y0))
    return m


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


def na_bat2():      # driftbåt: bred och utfälld, plattbottnad, och båda ändarna höga för att rida på forsarna
    R = verktyg(-260, 260, 100); X, Y = R.X, R.Y; hb = halvbredd(84, -200, 226, 10, 1.9, .82, .36, -10, 2.1)
    topp = lambda x: 55 + 34 * np.clip((x + 10) / 236, 0, 1) ** 2 + 20 * np.clip((-x - 10) / 190, 0, 1) ** 2
    s, din = R.skrov(hb, -200, 226, 3); T = topp(X); golv = 16 + 22 * np.clip((X - 60) / 166, 0, 1) ** 2 + 13 * np.clip((-X - 80) / 120, 0, 1) ** 2
    ceder = virke(R, (166, 108, 60), (218, 160, 102), 5); insida(R, s, din, T, 5, golv, 24, ceder, form=1.05)
    for x in np.arange(-180, 200, 34.): R.lagg(s & (np.abs(X - x) < 2) & (din > 5) & (din < 30), R.Hg + 1.6, ceder * .82, .4, 40, .04, alltid=True)      # spanten
    botten = s & (din > 27) & (X < 168); dack(R, botten, golv + .6, 'planka', (206, 164, 112), 8, kant=0)
    R.lagg(s & (din < 5), rand(R, din, 5, T, 3.4), virke(R, (118, 66, 34), (176, 108, 60), 35), .7, 80, .05, alltid=True)
    farga = s & (din >= 5) & (din < 27) & (X < 172) & (X > -172)
    bra = virke(R, (150, 92, 48), (206, 146, 90), 45, tvars=True)
    for x0, x1, h, k in ((-24, 6, 44, 9), (-150, -112, 47, 5), (104, 140, 50, 5)): bank(R, s, din, x0, x1, h, bra, k); farga &= ~inom(R, x0 - .5, x1 + .5)
    dyna(R, -22, 4, -24, 24, 47.5, (54, 92, 74), 6, 0); dyna(R, -146, -116, -26, 26, 50.5, (54, 92, 74), 6, 0)
    m = s & (X > 172) & (din >= 5); dack(R, m, T - 2.5, 'planka', (214, 156, 96), 9); m = s & (X < -172) & (din >= 5); dack(R, m, T - 2.5, 'planka', (214, 156, 96), 10)
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def na_bat3():      # bassbåt: låg och bred med glittrande lack, stora däck med matta att kasta från
    R = verktyg(-296, 264, 100); X, Y = R.X, R.Y; hb = halvbredd(85, -202, 232, 30, 2.5, .92, .9, -40, 2)
    topp = lambda x: 50 + 10 * np.clip((x - 20) / 212, 0, 1) ** 2; s, din = R.skrov(hb, -202, 232, 9); T = topp(X)
    glitter = lambda f, seed: R.full(R.srgb(*f)) * (.72 + .9 * R.brus(.35, .35, seed) ** 6 * 2.2 + .22 * R.brus(.8, .8, seed + 1))[..., None]
    rod, svart = glitter((168, 20, 30), 5), glitter((36, 38, 46), 8); farg = np.where((np.abs(np.abs(Y) - (hb(X) - 7)) < 4.6)[..., None], svart, rod)
    insida(R, s, din, T, 0, 17, 1, rod, .9, 120, .08); R.lagg(s & (din < 13), T - .4 - 3.5 * (1 - np.sqrt(np.clip(1 - (1 - np.clip(din / 4, 0, 1)) ** 2, 0, 1))), farg, 1.1, 140, .09, alltid=True)
    gra = (92, 98, 106); inne = s & (din > 13); fram = inne & (X > 62); bak = inne & (X < -112); mitt = inne & ~fram & ~bak
    dack(R, mitt, 17, 'matta', (74, 80, 88), 11, kant=0); dack(R, fram, T - 3.2, 'matta', gra, 12); dack(R, bak, T - 3.2, 'matta', gra, 13)
    for a in ((78, 116, -44, -6), (78, 116, 6, 44), (124, 160, -30, 30), (-150, -120, -58, -20), (-150, -120, 20, 58), (-186, -158, -40, 40)): lucka(R, *a)
    vagg = brunnvagg(R, mitt, din - 13, T - 4, 17, rod, sh=120, f0=.08)
    lada = mitt & (X < -62); block(R, lada, 34, rod, .9, 120, .08); block(R, mitt & inom(R, -24, 7, -26, 26), 35, svart, .6, 60, .05)      # bänken där man fiskar
    dyna(R, -23, 6, -25, 25, 44, (196, 200, 206), 6, 1); dyna(R, -106, -70, -58, -14, 42, (196, 200, 206), 7, 2); dyna(R, -106, -70, 14, 58, 42, (196, 200, 206), 7, 2)
    farga = s & (din < 13) & (np.abs(np.abs(Y) - (hb(X) - 7)) >= 4.6) | lada & (R.Hg < 34.4) | vagg & (X > -62)
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def na_bat4():      # träskbåt: platt som en bricka, tvär uppböjd för och låga kanter, propellern sitter i en bur bak
    R = verktyg(-260, 260, 100); X, Y = R.X, R.Y; hb = lambda x: 80 - 7 * np.clip((x - 120) / 100, 0, 1) ** 2; topp = lambda x: 38 + 30 * np.clip((x - 96) / 120, 0, 1) ** 1.7
    s, din = R.skrov(hb, -206, 214, 12); T = topp(X); golv = 16 + 36 * np.clip((X - 104) / 110, 0, 1) ** 1.7; alu = R.full(R.srgb(188, 192, 196)) * (.94 + .1 * R.brus(50, .4, 5))[..., None]
    insida(R, s, din, T, 5, golv, 5, alu, .9, 60, .5); R.lagg(s & (din < 5), rand(R, din, 5, T, 3), alu * 1.04, 1, 70, .5, alltid=True)
    dack(R, s & (din > 9), golv, 'durk', (168, 172, 176), 7, kant=0)
    for y in (-46, 0, 46): R.lagg(s & (np.abs(Y - y) < 2.2) & (X > 100) & (din > 9), golv + 2.6, alu, .9, 60, .5, alltid=True)      # stag i den uppböjda fören
    gron = R.full(R.srgb(86, 104, 58)) * (.92 + .12 * R.fbm(12, 12, 9))[..., None]
    b1 = block(R, s & inom(R, -24, 6, -56, 56), 38, gron, .4, 30, .04); b2 = block(R, s & inom(R, -196, -120, -48, 48), 28, gron, .4, 30, .04); b3 = block(R, s & inom(R, 62, 86, -56, 56), 36, gron, .4, 30, .04)
    dyna(R, -22, 4, -54, 54, 44, (52, 56, 60), 5, 3); dyna(R, 64, 84, -54, 54, 42, (52, 56, 60), 5, 3)
    return R, dict(s=s, din=din, farga=(s & (din < 9)) | ((b1 | b2 | b3) & (R.Hg < 38.5)), topp=topp)


def na_bat5():      # laxtrålare: rejäl arbetsbåt med hög för, styrhytten står långt fram och däcket är öppet bakåt
    R = verktyg(-260, 260, 100); X, Y = R.X, R.Y; hb = halvbredd(86, -204, 236, 40, 2.3, .88, .82, -70, 2.2)
    topp = lambda x: 62 + 38 * np.clip((x - 20) / 216, 0, 1) ** 1.8 + 4 * np.clip((-x - 80) / 120, 0, 1); s, din = R.skrov(hb, -204, 236, 14); T = topp(X)
    vit = malat(R, (236, 236, 228), 5); bla = malat(R, (38, 92, 138), 15); insida(R, s, din, T, 6, 18, 5, vit)
    R.lagg(s & (din < 6), rand(R, din, 6, T, 3.6), virke(R, (124, 74, 40), (180, 116, 68), 35), .6, 60, .05, alltid=True)
    golv = s & (din > 10) & (X < 58); dack(R, golv, 18, 'planka', (176, 146, 108), 8, kant=0); fram = s & (din >= 6) & (X >= 52); dack(R, fram, T - 12, 'planka', (196, 162, 118), 9)
    # lastluckan med is och lådor för laxen, och en låg bänk mitt i båten
    a = block(R, s & inom(R, -126, -64, -50, 50), 40, bla, .5, 50, .05); dack(R, s & inom(R, -122, -68, -46, 46), 41.5, 'planka', (206, 170, 122), 10); b = block(R, s & inom(R, -24, 7, -34, 34), 41, bla, .5, 50, .05); dyna(R, -22, 5, -31, 31, 44.5, (226, 208, 160), 5, 2)
    c = block(R, s & (din > 6) & (X < -168), 44, bla, .5, 50, .05); lucka(R, -196, -174, -36, 36, 4)
    return R, dict(s=s, din=din, farga=(s & (din >= 6) & (din < 11) & (X < 52)) | ((a | b | c) & (R.Hg < 41.2)) | c, topp=topp)


def na_bat6():      # Mississippiångaren: låg och bred med runda hörn, öppet fördäck. Det röda skovelhjulet sitter bak
    R = verktyg(-262, 262, 100); X, Y = R.X, R.Y; hb = halvbredd(86, -150, 234, 96, 2.2, .7, .97, -40, 2)
    topp = lambda x: 40 + 8 * np.clip((x - 60) / 174, 0, 1) ** 2; s, din = R.skrov(hb, -150, 234, 16); T = topp(X)
    vit = malat(R, (244, 242, 234), 5, .06); R.lagg(s, T - 1, vit, .5, 50, .05, alltid=True); R.lagg(s & (din < 6), rand(R, din, 6, T, 3), vit, .6, 60, .05, alltid=True)
    dack(R, s & (din > 6), T - 3, 'teak', (206, 160, 106), 8)
    ram = R.rundad_rekt(-60, 178, -58, 58, 26); m = s & (np.abs(ram) < 1.6); R.A[m] = R.srgb(150, 40, 36)      # en röd rand i däcket
    b = block(R, s & inom(R, -24, 6, -34, 34), 41, malat(R, (168, 40, 38), 15, .08), .6, 60, .05); dyna(R, -23, 5, -33, 33, 44.5, (240, 226, 190), 7, 3)
    for x0, x1, y0, y1 in ((118, 158, -26, 26),): lucka(R, x0, x1, y0, y1, 5)
    return R, dict(s=s, din=din, farga=(b & (R.Hg < 41.2)) | m | (s & (din < 6)), topp=topp)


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


def am_bat2():      # plankbåt: smal och lång med platt botten, målad i alla färger. Motorn sitter på en lång stång bak
    R = verktyg(-300, 250, 100); X, Y = R.X, R.Y; hb = halvbredd(57, -192, 232, 0, 2., .95, .66, -20, 2)
    topp = lambda x: 55 + 27 * np.clip((x - 20) / 212, 0, 1) ** 2 + 5 * np.clip((-x - 40) / 150, 0, 1) ** 2; s, din = R.skrov(hb, -192, 232, 2.5); T = topp(X); golv = 16 + 24 * np.clip((X - 90) / 142, 0, 1) ** 1.8
    turk = malat(R, (64, 158, 160), 5, .3); gul = malat(R, (236, 184, 56), 15, .25); insida(R, s, din, T, 4.4, golv, 13, turk, .4, 40, .045, .8)
    for x in np.arange(-176, 190, 30.5): R.lagg(s & (np.abs(X - x) < 2) & (din > 4.4) & (din < 17), R.Hg + 1.8, gul, .4, 40, .045, alltid=True)      # spanten
    m = s & (din > 15) & (X < 160); plankor(R, m, golv + .6, 12, virke(R, (120, 82, 52), (180, 134, 90), 8), 4, langd=170)
    R.lagg(s & (din < 4.4), rand(R, din, 4.4, T, 3), gul, .5, 50, .05, alltid=True); farga = s & (din >= 4.4) & (din < 15.5) & (X < 160)
    rod = malat(R, (196, 58, 46), 25, .3); bla = malat(R, (44, 94, 158), 35, .3)
    for x0, x1, h, f in ((-24, 6, 44, rod), (-128, -98, 45, bla), (84, 114, 46, bla)): bank(R, s, din, x0, x1, h, f, 4, ks=.4, sh=40); farga &= ~inom(R, x0 - .5, x1 + .5)
    m = s & (X > 160) & (din >= 4.4); dack(R, m, T - 2.4, 'planka', (202, 70, 54), 9); m = s & (X < -162) & (din >= 4.4); dack(R, m, T - 2.4, 'planka', (52, 104, 164), 10)
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def am_bat3():      # flodkanot: ännu längre, med bänkar längs sidorna där soltaket sitter
    R = verktyg(-280, 262, 100); X, Y = R.X, R.Y; hb = halvbredd(64, -212, 248, 24, 1.75, .9, .5, -90, 2.2)
    topp = lambda x: 54 + 32 * np.clip((x - 40) / 208, 0, 1) ** 2 + 4 * np.clip((-x - 120) / 90, 0, 1); s, din = R.skrov(hb, -212, 248, 3); T = topp(X); golv = 17 + 28 * np.clip((X - 120) / 128, 0, 1) ** 1.7
    tra = virke(R, (142, 76, 38), (200, 124, 70), 5); insida(R, s, din, T, 5, golv, 11, tra, .5, 50, .05, .9); R.lagg(s & (din < 5), rand(R, din, 5, T, 3.2), malat(R, (240, 236, 222), 15, .15), .5, 60, .05, alltid=True)
    m = s & (din > 13) & (X < 176); x = (X + 400) % 9; ljus = virke(R, (176, 128, 78), (222, 178, 122), 25, tvars=True); R.lagg(m & (x > .7), golv + 1.4, ljus * (.86 + .2 * R.rng(5).random(90)[np.floor((X + 400) / 9).astype(int) % 90])[..., None], .4, 40, .04, alltid=True); R.lagg(m & (x <= .7), golv, ljus * .25, .1, 10, .01, alltid=True)
    vag = s & (din > 5) & (din < 26) & (X > -164) & (X < -66); block(R, vag, 43, tra, .5, 50, .05)
    d = s & (din > 7) & (din < 24) & (X > -161) & (X < -69); R.lagg(d, 47 - 3.5 * (1 - np.clip(R.edt(d) / 4, 0, 1)) ** 2, R.full(R.srgb(232, 120, 52)) * (.95 + .08 * R.fbm(1.2, 1.2, 3))[..., None], .28, 22, .04, alltid=True)
    for i in range(1, 4): k = d & (np.abs(X + 161 - i * 23) < .5); R.Hg[k] -= .8; R.A[k] *= .6
    farga = s & (din >= 5) & (din < 13.5) & (X < 176) & ~vag
    for x0, x1, h in ((-24, 6, 44), (94, 122, 46)): bank(R, s, din, x0, x1, h, virke(R, (150, 84, 42), (206, 132, 76), 45, tvars=True), 5); farga &= ~inom(R, x0 - .5, x1 + .5)
    dyna(R, -22, 4, -26, 26, 47, (232, 120, 52), 5, 0); m = s & (din >= 5) & (X > 176); dack(R, m, T - 2.4, 'planka', (196, 122, 70), 9); m = s & (din >= 5) & (X < -176); dack(R, m, T - 4, 'planka', (196, 122, 70), 10)
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def am_bat4():      # forsbåt: en stor uppblåst tub runt om, med tuber att sitta på och en upplyft för och akter
    R = verktyg(-285, 245, 100); X, Y = R.X, R.Y; u = lambda x: np.clip(np.abs(x) / 208, 0, 1); hb = lambda x: 73 * np.clip(1 - u(x) ** 4.6, 0, 1) ** .5; topp = lambda x: 58 + 30 * np.clip((x - 60) / 148, 0, 1) ** 1.8 + 18 * np.clip((-x - 80) / 128, 0, 1) ** 1.8
    s, din = R.skrov(hb, -208, 208, 30); T = topp(X); gul = R.full(R.srgb(238, 154, 32)) * (.94 + .1 * R.fbm(30, 30, 5))[..., None]; svart = R.full(R.srgb(44, 48, 54)); gra = R.full(R.srgb(120, 128, 136)) * (.92 + .12 * R.fbm(20, 20, 7))[..., None]
    golv = 18 + .55 * (T - 58); v = np.abs(((Y + 200) / 13) % 1 - .5) * 2; R.lagg(s & (din > 20), golv + 3.4 * np.sqrt(np.clip(1 - v ** 2, 0, 1)), gra, .25, 22, .035, alltid=True)      # golvet: långa uppblåsta kanaler
    tub = s & (din < 33); R.lagg(tub, np.maximum(T - 24 * (1 - np.sqrt(np.clip(1 - np.clip((din - 3) / 30, 0, 1) ** 2, 0, 1))), golv), gul, .35, 34, .045, alltid=True)
    for x in (-150, -62, 62, 150): som = tub & (np.abs(X - x) < 5.5); R.Hg[som] += .5; R.A[som] = svart[som]      # band av gummi runt tuben
    farga = tub & (np.abs(np.abs(X) - 150) > 6) & (np.abs(np.abs(X) - 62) > 6)
    for x, r, h in ((-9, 17, 44), (-112, 17, 46), (100, 17, 46)):
        m = s & (np.abs(X - x) < r) & (din > 24); t = h - 15 * (1 - np.sqrt(np.clip(1 - ((X - x) / r) ** 2, 0, 1))); m &= t > R.Hg; R.lagg(m, t, gul, .35, 34, .045, alltid=True); farga |= m
        k = m & (np.abs(np.abs(Y) - 22) < 3.4); R.Hg[k] += .5; R.A[k] = svart[k]; farga &= ~k
    for q in (-1, 1): k = s & (np.abs(din - 14) < 3.6) & (np.abs(X) < 52) & (np.sign(Y) == q); R.A[k] = R.srgb(60, 64, 70); farga &= ~k
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def am_bat5():      # flodbåt: bred och låg, med ett helt litet hus av palmblad bak
    R = verktyg(-262, 262, 100); X, Y = R.X, R.Y; hb = halvbredd(84, -210, 236, 40, 2.1, .85, .84, -80, 2.2)
    topp = lambda x: 50 + 34 * np.clip((x - 50) / 186, 0, 1) ** 1.9 + 4 * np.clip((-x - 120) / 90, 0, 1); s, din = R.skrov(hb, -210, 236, 8); T = topp(X); golv = 18 + 0 * X
    tra = virke(R, (120, 78, 44), (180, 130, 84), 5); insida(R, s, din, T, 6, golv, 7, malat(R, (74, 146, 118), 25, .35), .35, 40, .045, .9); R.lagg(s & (din < 6), rand(R, din, 6, T, 3.6), tra, .5, 50, .05, alltid=True)
    m = s & (din > 11) & (X < 128); plankor(R, m, 18.6, 13, virke(R, (150, 108, 70), (206, 164, 116), 8), 4, langd=190); fram = s & (din >= 6) & (X >= 122); dack(R, fram, T - 5, 'planka', (196, 148, 98), 9)
    farga = s & (din >= 6) & (din < 11.5) & (X < 122)
    # bänken, en flätad matta under taket och lådor längs sidan
    b = block(R, s & inom(R, -24, 7, -44, 44), 41, tra, .5, 50, .05); fl = np.where((np.floor(X / 2.4) + np.floor(Y / 2.4)) % 2 > 0, np.abs((X / 2.4) % 1 - .5), np.abs((Y / 2.4) % 1 - .5)); m = s & inom(R, -22, 5, -42, 42); R.lagg(m, 43.2 + .8 * np.sqrt(np.clip(1 - (fl * 2) ** 2, 0, 1)), R.full(R.srgb(222, 190, 132)) * (.86 + .2 * R.brus(2, 2, 7))[..., None], .3, 25, .03, alltid=True)
    m = s & inom(R, -176, -66, -34, 34); rnd = np.floor((Y + 100) / 5.5) % 4; R.lagg(m, 20 + .6 * np.sqrt(np.clip(1 - (fl * 2) ** 2, 0, 1)), np.where((rnd < 1)[..., None], R.srgb(176, 58, 42), np.where((rnd < 2)[..., None], R.srgb(230, 200, 130), np.where((rnd < 3)[..., None], R.srgb(44, 104, 112), R.srgb(230, 200, 130)))) * (.86 + .2 * R.brus(2, 2, 17))[..., None], .2, 18, .03, alltid=True)
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def am_bat6():      # regnskogskryssare: djup och trygg i plåt, med hytten bak och ett stort däck fram
    R = verktyg(-262, 264, 100); X, Y = R.X, R.Y; hb = halvbredd(86, -208, 240, 54, 2.5, .86, .92, -60, 2)
    topp = lambda x: 58 + 36 * np.clip((x - 10) / 230, 0, 1) ** 1.7; s, din = R.skrov(hb, -208, 240, 12); T = topp(X); gron = malat(R, (58, 92, 62), 5, .1); sand = malat(R, (222, 206, 164), 15, .1)
    insida(R, s, din, T, 6, 18, 4, sand); R.lagg(s & (din < 6), rand(R, din, 6, T, 3.4), malat(R, (44, 48, 46), 25, .1), .5, 50, .05, alltid=True)
    m = s & (din > 9) & (X < 118); dack(R, m, 18, 'durk', (150, 156, 150), 7, kant=0); fram = s & (din >= 6) & (X >= 112); dack(R, fram, T - 7, 'halk', (74, 108, 78), 9); lucka(R, 138, 176, -24, 24, 5)
    b = block(R, s & inom(R, -24, 7, -36, 36), 40, gron, .5, 50, .05); dyna(R, -23, 6, -35, 35, 44.5, (206, 172, 108), 6, 3); farga = b & (R.Hg < 40.5)
    # bänkar längs sidorna fram, med lock
    for q in (-1, 1): k = s & (din > 6) & (din < 30) & (X > 30) & (X < 106) & (np.sign(Y) == q); block(R, k, 40, gron, .5, 50, .05); farga |= k; d = s & (din > 9) & (din < 27) & (X > 33) & (X < 103) & (np.sign(Y) == q); R.lagg(d, 43 - 2 * (1 - np.clip(R.edt(d) / 3, 0, 1)) ** 2, R.srgb(206, 172, 108), .28, 22, .04, alltid=True); farga &= ~d
    return R, dict(s=s, din=din, farga=farga | (s & (din >= 6) & (din < 9.5) & (X < 112)), topp=topp)


def am_bat7():      # El Dorado: båten av guld ur sagan, med höga stävar och turkosa stenar
    R = verktyg(-262, 262, 100); X, Y = R.X, R.Y; LX = 232; hb = lambda x: 81 * np.clip(1 - np.abs(x / LX) ** 2.7, 0, 1) ** .72; topp = lambda x: 56 + 6 * np.abs(x / LX) ** 2 + 56 * np.clip((np.abs(x / LX) - .52) / .48, 0, 1) ** 2
    s, din = R.skrov(hb, -LX, LX, 4); T = topp(X); u = np.abs(X / LX); guld = R.full(R.srgb(240, 184, 62)) * (.88 + .2 * R.fbm(18, 18, 5))[..., None]; morkt = R.srgb(150, 88, 24); turk = R.srgb(28, 160, 156); golv = 18 + 38 * np.clip((u - .56) / .44, 0, 1) ** 1.6
    insida(R, s, din, T, 6, golv, 12, guld, 1.2, 80, .7, .9); R.lagg(s & (din < 6), rand(R, din, 6, T, 4), guld * 1.04, 1.3, 110, .75, alltid=True)
    # golvet: guldplattor i trappmönster, med turkosa stenar i mitten
    m = s & (din > 16) & (u < .74); px, py = (X + 300) % 24 - 12, (Y + 12) % 24 - 12; r = np.maximum(np.abs(px), np.abs(py)); h = 18.6 + .9 * (r < 10.6) + .9 * (r < 7) + .7 * (r < 3.4); f = np.where((r > 11.4)[..., None], morkt, guld * np.where(r < 7, 1.06, .94)[..., None]); R.lagg(m, h, f, 1, 70, .65, alltid=True)
    sten = m & (r < 3); R.lagg(sten, 21.2 + .9 * np.sqrt(np.clip(1 - (r / 3) ** 2, 0, 1)), R.full(turk) * (.8 + .4 * R.fbm(2, 2, 9))[..., None], 1, 120, .08, alltid=True)
    # en rad stenar runt insidan
    b = np.abs(din - 11); vag = (np.arctan2(Y / 81, X / LX) * 34) % 1; m = s & (b < 2.6) & (u < .8) & (np.abs(vag - .5) < .3); R.lagg(m, R.Hg + 1.6, R.full(turk), 1, 120, .08, alltid=True); farga = s & (din >= 6) & (din < 16) & (u < .8) & ~m
    ande = s & (u > .8) & (din >= 6); q = np.abs(((u - .8) * 40) % 1 - .5) * 2; R.lagg(ande, T - 3 + .8 * q, guld * (.86 + .2 * q)[..., None], 1.1, 90, .7, alltid=True)
    b = block(R, s & inom(R, -26, 8, -46, 46), 40, guld, 1.2, 90, .7); farga |= b; dyna(R, -23, 5, -43, 43, 44.5, (24, 132, 134), 6, 3); farga &= ~inom(R, -23.2, 5.2, -43.2, 43.2)
    # trappan upp till tronen bak
    for i, (x0, y0) in enumerate(((-66, 56), (-82, 50), (-98, 44))): k = s & (X < x0) & (X > -168) & (np.abs(Y) < y0) & (din > 8); block(R, k, 26 + 8 * i, guld * (.94 + .04 * i), 1.2, 90, .7, 1.4); farga &= ~k; l = k & (np.abs(X - x0 + 3) < .9); R.A[l] = turk
    dyna(R, -160, -122, -30, 30, 50, (176, 34, 46), 6, 2)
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


def buntar(R, m, h, bredd, farg, seed, tvars=False, tjock=3.2, band=()):
    """Buntar av vass bredvid varandra, med strån på längden och rep runt om vid x i band."""
    v = (R.X if tvars else R.Y) + 500; i = np.floor(v / bredd).astype(int); q = np.abs((v / bredd) % 1 - .5) * 2; ton = R.rng(seed).random(500)[i % 500]
    stra = R.brus(.5, 60, seed) if tvars else R.brus(60, .5, seed); f = farg * (.72 + .5 * stra + .12 * ton)[..., None] * (.55 + .45 * np.sqrt(np.clip(1 - q ** 2, 0, 1)))[..., None]
    h = np.asarray(h, np.float32) + tjock * np.sqrt(np.clip(1 - q ** 2, 0, 1)) + .5 * stra; R.lagg(m, h, f, .2, 16, .025, alltid=True)
    for x in band: k = m & (np.abs(R.X - x) < 1.5); R.lagg(k, R.Hg - .9 + .5 * np.abs(((R.Y / 1.1) % 1) - .5), R.full(R.srgb(126, 94, 54)) * (.8 + .3 * R.brus(.6, 2, seed + 3))[..., None], .15, 14, .02, alltid=True)


def af_bat2():      # papyrusbåt: tjocka buntar av vass som binds ihop, med fören böjd uppåt och tvär akter
    R = verktyg(-280, 262, 100); X, Y = R.X, R.Y; hb = halvbredd(66, -196, 236, -10, 2.2, .82, .84, -80, 2)
    topp = lambda x: 56 + 58 * np.clip((x - 50) / 186, 0, 1) ** 2.2 + 8 * np.clip((-x - 100) / 96, 0, 1); s, din = R.skrov(hb, -196, 236, 10); T = topp(X); golv = 25 + 50 * np.clip((X - 70) / 166, 0, 1) ** 2
    vass = R.mix(R.full(R.srgb(176, 146, 82)), R.srgb(224, 198, 132), R.fbm(40, 12, 5)); band = np.arange(-176, 220, 33.)
    v = np.clip(din / 24, 0, 1); buntar(R, s, golv, 15, vass, 7, band=band)
    # den tjocka bunten längs kanten
    kant = s & (din < 23); r = np.clip(1 - ((din - 9) / 14) ** 2, 0, 1); stra = R.brus(26, .6, 11); f = vass * (.76 + .5 * stra)[..., None]; h = np.maximum(golv, T - 21 + 21 * np.sqrt(r)) + .5 * stra; R.lagg(kant, h, f, .2, 16, .025, alltid=True)
    for x in band: k = kant & (np.abs(X - x - .12 * np.abs(Y)) < 1.9); R.lagg(k, R.Hg + .7, R.full(R.srgb(126, 94, 54)) * (.8 + .3 * R.brus(2, .6, 13))[..., None], .15, 14, .02, alltid=True)
    farga = kant.copy()
    for x in band: farga &= ~(np.abs(X - x - .12 * np.abs(Y)) < 2.1)
    # tre buntar tvärs över att sitta på
    for x, q in ((-9, 16), (-112, 17), (92, 15)):
        m = s & (np.abs(X - x) < q) & (din > 14) & (X < 150); h = 26 + 18 * np.sqrt(np.clip(1 - ((X - x) / q) ** 2, 0, 1)); st = R.brus(.6, 50, 15); m &= h > R.Hg; R.lagg(m, h + .5 * st, vass * (.8 + .45 * st)[..., None], .2, 16, .025, alltid=True)
        for y in (-30, 0, 30): k = m & (np.abs(Y - y) < 1.7); R.lagg(k, R.Hg + .7, R.full(R.srgb(150, 60, 40)), .15, 14, .02, alltid=True)
    dyna(R, -22, 4, -20, 20, 46, (170, 62, 40), 6, 0, 5)
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def dhowtra(R, seed=5): return virke(R, (112, 68, 38), (178, 118, 72), seed, 1.1)


def af_bat3():      # segeldhow: smäcker båt av teak med lång lutande för. Segel och mast byggs i 3D
    R = verktyg(-262, 270, 100); X, Y = R.X, R.Y; hb = halvbredd(74, -204, 250, 0, 1.8, .86, .74, -60, 2)
    topp = lambda x: 56 + 34 * np.clip((x - 10) / 240, 0, 1) ** 1.9 + 14 * np.clip((-x - 70) / 134, 0, 1) ** 1.7; s, din = R.skrov(hb, -204, 250, 4); T = topp(X); golv = 17 + 20 * np.clip((X - 120) / 130, 0, 1) ** 2
    tra = dhowtra(R); insida(R, s, din, T, 5.5, golv, 17, tra, .45, 45, .045, 1.)
    for x in np.arange(-186, 190, 21.): R.lagg(s & (np.abs(X - x) < 3) & (din > 5.5) & (din < 24), R.Hg + 2.2, tra * .8, .4, 40, .04, alltid=True)
    m = s & (din > 20) & (X < 150); plankor(R, m, golv + 1, 11, virke(R, (150, 104, 62), (206, 158, 104), 8), 4, langd=180); R.lagg(s & (din < 5.5), rand(R, din, 5.5, T, 3.6), tra * .86, .6, 60, .05, alltid=True)
    ljus = virke(R, (164, 112, 64), (216, 164, 106), 45, tvars=True); farga = s & (din >= 5.5) & (din < 20) & (X < 150)
    for x0, x1, h in ((-25, 7, 44), (82, 108, 47)): bank(R, s, din, x0, x1, h, ljus, 5); farga &= ~inom(R, x0 - .5, x1 + .5)
    m = s & (din >= 5.5) & (X > 150); dack(R, m, T - 4, 'planka', (196, 142, 88), 9); m = s & (din >= 5.5) & (X < -140); dack(R, m, 50, 'planka', (196, 142, 88), 10); farga &= X > -140
    d = R.rundad_rekt(-22, 4, -34, 34, 5); fl = np.where((np.floor(X / 2.4) + np.floor(Y / 2.4)) % 2 > 0, np.abs((X / 2.4) % 1 - .5), np.abs((Y / 2.4) % 1 - .5)); R.lagg(d < 0, 44.4 + .7 * np.sqrt(np.clip(1 - (fl * 2) ** 2, 0, 1)), R.full(R.srgb(220, 188, 130)) * (.86 + .2 * R.brus(2, 2, 7))[..., None], .3, 25, .03, alltid=True)
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def af_bat4():      # safaribåt: bred och platt med rundad för, sittrader i trappsteg bak så att alla ser flodhästarna
    R = verktyg(-290, 250, 100); X, Y = R.X, R.Y; hb = halvbredd(83, -204, 222, 120, 2.6, .5, .97, -100, 2)
    topp = lambda x: 46 + 14 * np.clip((x - 60) / 162, 0, 1) ** 1.7; s, din = R.skrov(hb, -204, 222, 9); T = topp(X); kaki = malat(R, (196, 172, 122), 5, .1); golv = 17 + 14 * np.clip((X - 130) / 92, 0, 1) ** 1.5
    insida(R, s, din, T, 6, golv, 4, kaki); R.lagg(s & (din < 6), rand(R, din, 6, T, 3.4), malat(R, (58, 46, 36), 15, .1), .5, 50, .05, alltid=True); dack(R, s & (din > 9), golv, 'planka', (190, 150, 104), 7, kant=0)
    def zebra(m, h, seed):
        w = np.sin(X * .34 + 5.5 * R.fbm(26, 26, seed) + .05 * Y) ; f = np.where((w > .05)[..., None], R.srgb(240, 234, 220), R.srgb(38, 34, 32)); d = np.clip(R.edt(m) / 4.5, 0, 1); R.lagg(m, h - 3.6 * (1 - np.sqrt(np.clip(1 - (1 - d) ** 2, 0, 1))), R.full(f), .15, 14, .03, alltid=True)
    bas = np.zeros_like(s)
    for x0, x1, y0, h in ((-24, 7, 46, 40), (-108, -72, 60, 48), (-150, -114, 60, 58), (-190, -156, 58, 66)):
        k = block(R, s & inom(R, x0, x1, -y0, y0) & (din > 8), h, kaki, .5, 50, .05); bas |= k; zebra(s & inom(R, x0 + 1.5, x1 - 1.5, -y0 + 2, y0 - 2) & (din > 10), h + 4.5, int(-x0) + 40)
    for x0, x1, y0 in ((-23, 6, 45), (-107, -73, 59), (-149, -115, 59), (-189, -157, 57)): bas &= ~inom(R, x0, x1, -y0, y0)
    lucka(R, 150, 182, -20, 20, 5)
    return R, dict(s=s, din=din, farga=bas | (s & (din >= 6) & (din < 9.5)), topp=topp)


def af_bat5():      # flodpråm: en stor rostig låda av plåt, tvär både fram och bak, full med last
    R = verktyg(-262, 262, 100); X, Y = R.X, R.Y; hb = lambda x: 86 - 10 * np.clip((np.abs(x + 2) - 150) / 74, 0, 1) ** 2; topp = lambda x: 54 + 12 * np.clip((x - 110) / 118, 0, 1) ** 1.6 + 4 * np.clip((-x - 150) / 60, 0, 1)
    s, din = R.skrov(hb, -212, 228, 7); T = topp(X); rost = np.clip(R.fbm(26, 26, 5) * 1.5 - .42 + .5 * R.brus(3, 3, 6) * R.fbm(12, 12, 7), 0, 1); rod = R.srgb(150, 66, 46); f = lambda farg: R.mix(R.full(R.srgb(*farg)), R.srgb(112, 62, 34), rost * .85) * (.86 + .24 * R.brus(2, 2, 8))[..., None]
    insida(R, s, din, T, 8, 18, 3, f((150, 66, 46)), .3, 26, .1); R.lagg(s & (din < 8), rand(R, din, 8, T, 2.4), f((58, 60, 62)), .4, 36, .2, alltid=True)
    m = s & (din > 10); dack(R, m, 18, 'durk', (132, 116, 102), 7, kant=0); k = m; R.A[k] = R.mix(R.A[k], R.srgb(120, 66, 36), np.clip(rost[k] * .9, 0, .8)); R.KS[k] *= 1 - .7 * rost[k]; R.F0[k] = .5 - .4 * rost[k]
    for x in np.arange(-186, 200, 42.): q = s & (np.abs(X - x) < 1.6) & (din > 8) & (din < 15); R.lagg(q, 44, f((150, 66, 46)), .3, 26, .1, alltid=True)      # stag längs sidorna
    fram = s & (din >= 8) & (X > 148); dack(R, fram, T - 8, 'durk', (140, 124, 110), 9); b = block(R, s & inom(R, -25, 8, -40, 40), 41, f((178, 132, 54)), .3, 30, .1); sack = R.rundad_rekt(-22, 5, -37, 37, 6); R.lagg(sack < 0, 45 - 3 * (1 - np.clip(-sack / 5, 0, 1)) ** 2 + .8 * R.fbm(9, 9, 12), R.full(R.srgb(206, 178, 128)) * (.8 + .3 * R.brus(.8, .8, 13))[..., None], .1, 12, .02, alltid=True)
    kant = np.abs(R.rundad_rekt(-66, 140, -66, 66, 3)) < 2.2; k = kant & (R.Hg < 20) & s; R.A[k] = np.where((np.floor((X + Y) / 9) % 2 > 0)[..., None], R.srgb(214, 168, 46), R.srgb(44, 42, 40))[k]
    return R, dict(s=s, din=din, farga=b & (R.Hg < 41.5) | (s & (din >= 8) & (din < 10.5)), topp=topp)


def af_bat6():      # motordhow: stor träbåt med högt snidat akterdäck, målad i grönt, rött och vitt
    R = verktyg(-262, 272, 100); X, Y = R.X, R.Y; hb = halvbredd(85, -210, 250, 20, 1.95, .85, .86, -60, 2)
    topp = lambda x: 58 + 40 * np.clip((x - 10) / 240, 0, 1) ** 1.8 + 24 * R.ss(66, 116, -x); s, din = R.skrov(hb, -210, 250, 5); T = topp(X); tra = dhowtra(R); vit = malat(R, (238, 230, 210), 15, .15)
    golv = 18 + 0 * X; insida(R, s, din, T, 6.5, golv, 8, tra, .45, 45, .045, 1.); R.lagg(s & (din < 6.5), rand(R, din, 6.5, T, 4), vit, .5, 50, .05, alltid=True)
    m = s & (din > 13) & (X < 140); dack(R, m, 18.6, 'planka', (196, 146, 94), 7, kant=0); fram = s & (din >= 6.5) & (X >= 128); dack(R, fram, T - 8, 'planka', (206, 156, 102), 9); akter = s & (din >= 6.5) & (X < -78); dack(R, akter, 66, 'planka', (206, 156, 102), 10)
    lucka(R, 160, 192, -18, 18, 4); farga = s & (din >= 6.5) & (din < 13.5) & (X > -78) & (X < 128)
    # ett trappsteg upp till akterdäcket, och bänken med vävda kuddar
    block(R, s & inom(R, -92, -58, -20, 20), 40, tra * 1.15, .5, 50, .05)
    b = block(R, s & inom(R, -25, 8, -48, 48), 40.5, malat(R, (32, 112, 88), 25, .15), .5, 50, .05); farga |= b; farg = [(188, 52, 40), (232, 176, 60), (36, 104, 132)]
    for i, y in enumerate((-30, 0, 30)): dyna(R, -23, 6, y - 14.6, y + 14.6, 45, farg[i], 5, 0, 8); farga &= ~inom(R, -23, 6, y - 14.6, y + 14.6)
    # snidad list runt akterdäcket
    q = np.abs(din - 11); m = akter & (q < 2.4); R.lagg(m, 67.4 + .9 * np.sin(R.X * .9) * np.sin(R.Y * .9), R.full(R.srgb(214, 164, 74)), .6, 50, .2, alltid=True); k = akter & (din < 9); R.A[k] = R.srgb(224, 214, 190)      # väggen upp till relingen är vit
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def af_bat7():      # sjöräddningsbåt: snabb och djup med en stötdämpande tub runt om
    R = verktyg(-300, 256, 100); X, Y = R.X, R.Y; hb = halvbredd(76, -204, 230, 30, 2.4, .86, .95, -80, 2)
    topp = lambda x: 60 + 22 * np.clip((x - 40) / 190, 0, 1) ** 1.7; s, din = R.skrov(hb, -204, 230, 11); T = topp(X); gra = R.full(R.srgb(62, 68, 76)) * (.94 + .1 * R.fbm(30, 30, 5))[..., None]; orange = malat(R, (236, 92, 30), 15, .05)
    dackm = s & (din > 20); dack(R, dackm, 18 + 0 * X, 'halk', (196, 202, 206), 7, kant=0); fram = s & (din > 16) & (X > 96); dack(R, fram, T - 14, 'halk', (236, 96, 34), 9)
    tub = s & (din < 24); r = np.clip((din - 2) / 22, 0, 1); R.lagg(tub, np.maximum(T - 20 * (1 - np.sqrt(np.clip(1 - r ** 2, 0, 1))), np.where(X > 96, T - 14, 18)), gra, .35, 34, .045, alltid=True)
    k = s & (din >= 21) & (din < 26.5) & (X < 96); R.A[k] = gra[k]
    for x in np.arange(-180, 200, 38.): k = tub & (np.abs(X - x) < 1.1); R.Hg[k] -= .5; R.A[k] *= .6
    vit = R.srgb(236, 238, 236); k = tub & (np.abs(din - 12) < 2) & (np.abs(X + 20) < 130); R.A[k] = vit      # reflexrand
    b = block(R, s & inom(R, -25, 8, -34, 34), 39, orange, .8, 90, .06); dyna(R, -23, 6, -32, 32, 45, (52, 58, 66), 6, 1); farga = b & (R.Hg < 39.5); c = block(R, s & inom(R, -196, -162, -44, 44) & (din > 16), 44, orange, .8, 90, .06); lucka(R, -190, -168, -38, 38, 4); lucka(R, 118, 158, -24, 24, 5)
    return R, dict(s=s, din=din, farga=farga | c | (fram & (din > 24.5)), topp=topp)


def af_bat8():      # faraos båt: slank som en månskära i cederträ, med guld och blå färg
    R = verktyg(-268, 276, 100); X, Y = R.X, R.Y; LX = 238; hb = lambda x: 80 * np.clip(1 - np.abs(x / LX) ** 2.35, 0, 1) ** .8; topp = lambda x: 56 + 5 * np.abs(x / LX) ** 2 + 78 * np.clip((np.abs(x / LX) - .5) / .5, 0, 1) ** 2.3
    s, din = R.skrov(hb, -LX, LX, 3); T = topp(X); u = np.abs(X / LX); ceder = virke(R, (150, 88, 46), (212, 146, 86), 5); guld = R.full(R.srgb(240, 188, 70)) * (.9 + .16 * R.fbm(18, 18, 6))[..., None]; bla = malat(R, (30, 66, 150), 7, .08); golv = 18 + 46 * np.clip((u - .52) / .48, 0, 1) ** 1.8
    insida(R, s, din, T, 6, golv, 12, bla, .6, 60, .05, .9); R.lagg(s & (din < 6), rand(R, din, 6, T, 4), guld, 1.2, 100, .7, alltid=True); m = s & (din > 15) & (u < .7); dack(R, m, golv + .8, 'teak', (206, 152, 96), 8, kant=0)
    # ränder av guld på insidan, och en matta i mitten med solar
    w = (X + 300) % 15; k = s & (din > 6) & (din < 15) & (w < 5) & (u < .74); R.lagg(k, R.Hg + .8, guld, 1.1, 90, .7, alltid=True); farga = s & (din >= 6) & (din < 15.5) & (u < .7) & (w >= 5.2)
    m = s & inom(R, 14, 128, -30, 30); d = -R.rundad_rekt(14, 128, -30, 30, 2); f = np.where((d < 3)[..., None], R.srgb(214, 160, 52), np.where((d < 7)[..., None], R.srgb(30, 66, 150), np.where((d < 9)[..., None], R.srgb(236, 226, 200), R.srgb(170, 44, 38)))); R.lagg(m, 20.2 + .3 * R.brus(.7, .7, 9), R.full(f) * (.84 + .24 * R.brus(.8, .8, 10))[..., None], .1, 12, .02, alltid=True)
    for x in (42, 71, 100): r = np.hypot(X - x, Y); a = np.arctan2(Y, X - x); k = (r < 6.4) | ((r < 13) & (np.abs(((a / 6.2832 * 12) % 1) - .5) < .5 - r / 30)); R.A[k & m] = R.srgb(236, 184, 70)
    ande = s & (u > .7) & (din >= 6); q = np.abs(((u - .7) * 26) % 1 - .5) * 2; f = np.where((((u - .7) * 13) % 1 < .5)[..., None], guld, bla); R.lagg(ande, T - 3.4 + .8 * q, f, .9, 80, .4, alltid=True)
    b = block(R, s & inom(R, -26, 8, -46, 46), 40, guld, 1.2, 90, .7); farga |= b; dyna(R, -23, 5, -43, 43, 44.5, (30, 66, 150), 6, 3); farga &= ~inom(R, -23.2, 5.2, -43.2, 43.2)
    k = block(R, s & inom(R, -166, -62, -56, 56) & (din > 9), 27, ceder * 1.1, .6, 60, .05); l = k & (np.abs(np.abs(R.rundad_rekt(-162, -66, -52, 52, 3)) - 1) < 1); R.A[l] = R.srgb(236, 184, 70); dyna(R, -156, -120, -30, 30, 50, (170, 40, 38), 6, 2)
    return R, dict(s=s, din=din, farga=farga, topp=topp)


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
    dinf = R.edt(fl)      # ytterst går ytan ner under kanten, annars syns vattnet mellan dem
    R.lagg(fl, np.where(dinf > 3.4, np.maximum(11 + 21 * np.sqrt(np.clip(1 - q ** 2, 0, 1)) * np.clip(fx(X) / 11.5, .2, 1), 20.3), 15), lis * 1.02, .6, 60, .05, alltid=True)
    alla = s | fl
    farga = (s & (din >= 4.2) & (v > .5) & (R.Hg > 22) & (u < .66)) | ande | (fl & (np.abs(np.abs(X + 3) - 65) > 5.5))
    for x0, x1 in ((-22.5, 5.5), (-138.5, -97.5), (85.5, 122.5), (-74, -62), (56, 68)): farga &= ~((X > x0) & (X < x1) & s)
    return R, dict(s=alla, din=np.where(s, din, dinf), farga=farga & ~kil, topp=topp, skrov=[(s, 0, 0), (fl, 6, -98)], topp2=lambda x: 21 + 0 * np.asarray(x))


def bamburor(R, m, h, bredd, seed, tvars=False, led=38):
    """Bamburör bredvid varandra med leder."""
    u, v = (R.Y, R.X) if tvars else (R.X, R.Y); v = v + 500; i = np.floor(v / bredd).astype(int); q = np.abs((v / bredd) % 1 - .5) * 2; r = R.rng(seed); ton, fas = r.random(500)[i % 500], r.random(500)[(i + 7) % 500] * led
    k = np.abs(((u + 500 + fas) / led) % 1 - .5) * led; f = R.mix(R.full(R.srgb(186, 150, 78)), R.srgb(226, 200, 130), np.clip(.5 * ton + .6 * (R.brus(.6, 40, seed) if tvars else R.brus(40, .6, seed)), 0, 1)) * (.5 + .5 * np.sqrt(np.clip(1 - q ** 2, 0, 1)))[..., None]
    f = np.where((k < .8)[..., None], f * .5, np.where((k < 2)[..., None], np.clip(f * 1.12, 0, 1), f)); R.lagg(m, np.asarray(h, np.float32) + bredd * .46 * np.sqrt(np.clip(1 - q ** 2, 0, 1)) + .5 * np.exp(-(k / 1.2) ** 2), f, .5, 55, .05, alltid=True)


def rev(R, m, h, seed=3):
    """Korallrevet under en glasbotten: ljust vatten, koraller och små fiskar."""
    X, Y = R.X, R.Y; dj = np.clip(R.fbm(60, 45, seed) * 1.5 - .3, 0, 1); f = R.mix(R.full(R.srgb(16, 118, 160)), R.srgb(96, 214, 206), dj); r = R.rng(seed)
    x0, x1, y0, y1 = X[m].min(), X[m].max(), Y[m].min(), Y[m].max(); farger = [(238, 112, 126), (246, 170, 84), (176, 112, 202), (240, 214, 128), (92, 176, 120), (226, 84, 96)]
    for i in range(int((x1 - x0) * (y1 - y0) / 150)):      # koraller: hjärnor, solfjädrar och knippen
        x, y, q = r.uniform(x0, x1), r.uniform(y0, y1), r.uniform(3, 8.5); d = np.hypot(X - x, Y - y); a = np.arctan2(Y - y, X - x); typ = i % 3
        rand = q * (1 + (.16 * np.sin(a * r.integers(5, 9) + i) if typ == 0 else .34 * np.abs(np.sin(a * r.integers(3, 6) + i)) - .1 if typ == 1 else .08 * np.sin(a * 3))); k = d < rand; w = np.clip(1 - d / np.maximum(rand, .1), 0, 1)
        c = R.srgb(*farger[r.integers(0, 6)]) * (.55 + .65 * np.sqrt(w))[..., None]; c = c * (.86 + .2 * (np.sin(d * 3.2 + 2 * np.sin(a * 6)) > 0))[..., None] if typ == 0 else c * (.82 + .3 * (np.abs(np.sin(a * 11)) > .5))[..., None] if typ == 1 else c * (.8 + .35 * R.brus(.7, .7, i % 7))[..., None]
        s = np.hypot(X - x - 1.5, Y - y - 1.8) < rand; f[s] *= .72; f[k] = c[k]
    f = R.mix(f, R.srgb(24, 132, 172), .34 + .22 * (1 - dj))      # vattnet emellan
    for i in range(int((x1 - x0) / 6)):      # fiskarna
        x, y, v, l = r.uniform(x0, x1), r.uniform(y0, y1), r.uniform(-.6, .6) + (np.pi if i % 2 else 0), r.uniform(2.6, 4.4); u, w = (X - x) * np.cos(v) + (Y - y) * np.sin(v), -(X - x) * np.sin(v) + (Y - y) * np.cos(v)
        k = ((u / l) ** 2 + (w / (l * .42)) ** 2 < 1) | ((u < -l * .7) & (u > -l * 1.5) & (np.abs(w) < (-u - l * .6) * .62)); c = [(255, 214, 64), (70, 130, 240), (250, 128, 50), (240, 244, 250)][i % 4]; f[np.roll(k, (6, 5), (0, 1))] *= .7; f[k] = R.srgb(*c); f[k & (np.abs(u - l * .2) < l * .14)] = R.srgb(30, 40, 60) if i % 4 != 1 else R.srgb(250, 220, 80)
    ljus = R.fbm(9, 7, seed + 4); f = f * (.9 + .5 * np.clip(ljus - .62, 0, 1) * 2)[..., None]; R.lagg(m, h, f, 1., 160, .07, alltid=True)


def ko_bat2():      # bambuflotte: tjocka rör surrade tätt ihop, med tvärslåar och en bänk
    R = verktyg(-286, 250, 100); X, Y = R.X, R.Y; hb = lambda x: 78 + 0 * x; topp = lambda x: 37 + 0 * np.asarray(x); s, din = R.skrov(hb, -206, 212, 5); bamburor(R, s, 27, 13, 5)
    rep = R.full(R.srgb(150, 112, 66)); stang = np.zeros_like(s)
    for x in (-184, -96, 62, 176):      # tvärslåar med surrning vid varje rör
        m = s & (np.abs(X - x) < 5); q = np.abs(X - x) / 5; k = np.abs(((Y + 500) / 40) % 1 - .5) * 40; f = R.mix(R.full(R.srgb(170, 128, 64)), R.srgb(214, 178, 108), R.brus(.6, 40, 9)) * np.where(k < 1, .55, 1)[..., None]; R.lagg(m, 34 + 5 * np.sqrt(np.clip(1 - q ** 2, 0, 1)), f, .5, 55, .05, alltid=True); stang |= m
        for y in np.arange(-65, 66, 26): z = s & (np.abs(np.abs(X - x) + np.abs(Y - y) * .55 - 3.4) < 1.9) & (np.abs(Y - y) < 6.4); R.lagg(z, np.maximum(R.Hg, 32) + 1.3, rep * (.75 + .4 * (np.sin((X - Y) * 3) > 0))[..., None], .15, 14, .02, alltid=True)
    b = s & inom(R, -25, 8, -46, 46); R.lagg(b, 34, R.full(R.srgb(110, 80, 40)), .2, 20, .03, alltid=True); bamburor(R, b, 40.5, 6.6, 11, tvars=True); m = s & inom(R, -23, 6, -26, 26); fl = np.where((np.floor(X / 2.4) + np.floor(Y / 2.4)) % 2 > 0, np.abs((X / 2.4) % 1 - .5), np.abs((Y / 2.4) % 1 - .5)); mork = (np.abs(np.abs(Y) - 20) < 2.4) | (np.abs(X + 8.5) < 1.6)
    R.lagg(m, 44 + .7 * np.sqrt(np.clip(1 - (fl * 2) ** 2, 0, 1)), np.where(mork[..., None], R.srgb(28, 128, 132), R.srgb(230, 200, 140)) * (.86 + .2 * R.brus(2, 2, 7))[..., None], .3, 25, .03, alltid=True)
    farga = s & (np.abs(np.abs(Y) - 71.5) < 6.2) & ~stang | (b & ~m)
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def ko_bat3():      # katamaran: två slanka skrov med däck mellan sig, och ett nät att ligga på längst fram
    R = verktyg(-262, 262, 100); X, Y = R.X, R.Y; hb = lambda x: 21 * np.clip(1 - np.clip((x + 20) / 254, 0, 1) ** 2.2, 0, 1) ** .8 * (1 - .42 * np.clip((-x - 20) / 188, 0, 1) ** 2); topp = lambda x: 54 + 12 * np.clip((x - 20) / 214, 0, 1) ** 1.7; MY = 63
    sk, din = {}, {}
    for q in (-1, 1): sk[q] = (X > -208) & (X < 234) & (np.abs(Y - q * MY) < hb(X)); sk[q] = np.asarray(sk[q]); din[q] = R.edt(sk[q])
    skr = sk[-1] | sk[1]; mitt = (np.abs(Y) < MY) & (X > -166) & (X < 154) & ~skr; s = skr | mitt; T = topp(X); d = np.maximum(din[-1], din[1]); vit = malat(R, (244, 246, 244), 5, .05)
    R.lagg(skr, T - 1.2 - 2.4 * (1 - np.sqrt(np.clip(1 - (1 - np.clip(d / 5, 0, 1)) ** 2, 0, 1))), vit, .8, 90, .06, alltid=True)
    for q in (-1, 1):      # teak på skroven, och runda luckor
        m = sk[q] & (d > 6.5) & (X > -196) & (X < 176); dack(R, m, T - .8, 'teak', (206, 158, 106), 7, kant=0)
        for x in (-120, 80, 150): r = np.hypot(X - x, Y - q * MY); k = r < 8; R.lagg(k, topp(x) + .6 - 1.4 * (r > 6.6), np.where((r > 6.6)[..., None], R.srgb(210, 214, 216), R.srgb(60, 110, 130)), 1, 130, .1, alltid=True)
    hyll = mitt & (X < 44); golv = hyll & (np.abs(Y) < 45) & (X > -148) & (X < 32); R.lagg(hyll, 50 + 0 * X, vit, .8, 90, .06, alltid=True); dack(R, golv, 20, 'teak', (206, 158, 106), 8, kant=0)
    b = block(R, golv & inom(R, -25, 8, -45, 45), 40, vit, .8, 90, .06); turk = (34, 150, 170); dyna(R, -23, 6, -43, 43, 45, turk, 6, 3); b2 = block(R, golv & (X < -112), 40, vit, .8, 90, .06); dyna(R, -145, -115, -43, 43, 45, turk, 6, 3)
    nat = mitt & (X >= 44); u, v = np.abs(((X + Y) / 5) % 1 - .5) * 5, np.abs(((X - Y) / 5) % 1 - .5) * 5; tr = np.minimum(u, v); kant = (R.edt(nat) < 3.4); f = np.where((tr < .55)[..., None], R.srgb(236, 240, 240), R.srgb(18, 74, 100)); f = np.where(kant[..., None], R.srgb(244, 246, 244), f); R.lagg(nat, 47 + .5 * (tr < .55) + 1.2 * kant - 2.2 * np.sin(np.pi * np.clip((X - 44) / 110, 0, 1)), f, .2, 20, .03, alltid=True)
    m = mitt & (np.abs(X - 48) < 4.5); block(R, m, 53, vit, .8, 90, .06); m = mitt & (X > 145); block(R, m, 53, vit, .8, 90, .06)
    farga = (skr & (d <= 6.5)) | (b & (R.Hg < 40.5)) | (b2 & (R.Hg < 40.5)) | (hyll & ~golv)
    return R, dict(s=s, din=np.where(skr, d, R.edt(s)), farga=farga, topp=topp, skrov=[(sk[-1], 0, -MY), (sk[1], 0, MY)], kontur=s)


def ko_bat4():      # glasbottenbåt: bred och lugn, med stora rutor i golvet där man ser rätt ner på revet
    R = verktyg(-286, 244, 100); X, Y = R.X, R.Y; hb = halvbredd(85, -208, 228, 100, 2.3, .66, .95, -60, 2); topp = lambda x: 50 + 16 * np.clip((x - 60) / 168, 0, 1) ** 1.7; s, din = R.skrov(hb, -208, 228, 14); T = topp(X); vit = malat(R, (246, 246, 240), 5, .05); turk = malat(R, (46, 176, 180), 7, .05)
    insida(R, s, din, T, 6, 18, 4, vit); R.lagg(s & (din < 6), rand(R, din, 6, T, 3.4), vit, .7, 70, .05, alltid=True); dack(R, s & (din > 9) & (X < 174), 18, 'slat', (232, 238, 234), 7, kant=0); fram = s & (din >= 6) & (X >= 168); dack(R, fram, T - 6, 'teak', (212, 166, 112), 9)
    b1 = s & (din > 6) & (din < 30) & (X > -196) & (X < 160); block(R, b1, 40, turk, .7, 70, .05); d = s & (din > 9) & (din < 27.5) & (X > -193) & (X < 157) & (np.abs(X + 9) > 24); R.lagg(d, 44 - 3 * (1 - np.clip(R.edt(d) / 4, 0, 1)) ** 2, R.full(R.srgb(250, 240, 214)), .3, 24, .04, alltid=True)
    for x in np.arange(-180, 157, 24): k = d & (np.abs(X - x) < .5); R.Hg[k] -= .8; R.A[k] *= .7
    farga = b1 & ~d
    for x0, x1 in ((28, 146), (-172, -44)):      # karmarna och glaset
        k = R.rundad_rekt(x0, x1, -40, 40, 10); m = s & (k < 0); R.lagg(m, 22, R.full(R.srgb(224, 230, 232)), .9, 70, .4, alltid=True); g = s & (k < -5); rev(R, g, 19.5, 3 if x0 > 0 else 8); l = g & (np.abs(((X - x0) / (x1 - x0) * 3) % 1 - .5) > .485); R.lagg(l, 21.4, R.srgb(224, 230, 232), .9, 70, .4, alltid=True)
    b = block(R, s & inom(R, -26, 8, -54, 54), 40, turk, .7, 70, .05); farga |= b; dyna(R, -24, 6, -52, 52, 45, (250, 240, 214), 6, 3); farga &= ~inom(R, -24, 6, -52, 52)
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def ko_bat5():      # pärldykarbåt: gammaldags båt i vitt och turkost, med ett stort arbetsdäck
    R = verktyg(-262, 270, 100); X, Y = R.X, R.Y; hb = halvbredd(81, -204, 238, 10, 2.1, .86, .7, -70, 2.2); topp = lambda x: 58 + 32 * np.clip((x - 10) / 228, 0, 1) ** 1.9 + 10 * np.clip((-x - 90) / 114, 0, 1) ** 1.6; s, din = R.skrov(hb, -204, 238, 6); T = topp(X)
    vit = malat(R, (242, 240, 228), 5, .1); turk = malat(R, (56, 156, 158), 7, .14); insida(R, s, din, T, 6, 19, 6, turk); R.lagg(s & (din < 6), rand(R, din, 6, T, 3.8), virke(R, (118, 66, 36), (182, 112, 64), 35), .7, 70, .05, alltid=True)
    golv = s & (din > 11) & (X < 84) & (X > -96); dack(R, golv, 19.4, 'planka', (202, 164, 116), 7, kant=0); fram = s & (din >= 6) & (X >= 78); dack(R, fram, T - 9, 'planka', (212, 172, 122), 9); akter = s & (din >= 6) & (X <= -90); dack(R, akter, T - 14, 'planka', (212, 172, 122), 10); farga = s & (din >= 6) & (din < 11.6) & (X < 78) & (X > -90)
    # en stjärna av pärlemor i fördäcket
    r, a = np.hypot(X - 136, Y), np.arctan2(Y, X - 136); st = np.where(np.abs(((a / 6.2832 * 8) % 1) - .5) * 2 > r / 24, 1, 0); k = fram & (r < 25); parl = R.mix(R.full(R.srgb(196, 226, 230)), R.srgb(244, 214, 232), R.fbm(5, 5, 9)); R.A[k & (r > 22.6)] = R.srgb(56, 40, 32); m = k & (st > 0) & (r < 22); R.A[m] = parl[m]; R.KS[m] = 1; R.SH[m] = 130
    b = block(R, s & inom(R, -25, 8, -44, 44), 40, vit, .5, 50, .05); farga |= b; dyna(R, -23, 6, -42, 42, 45, (216, 112, 76), 6, 2); farga &= ~inom(R, -23, 6, -42, 42); lucka(R, -166, -130, -22, 22, 4)
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def ko_bat6():      # hajburbåt: grov arbetsbåt i plåt, med plats för buren på akterdäcket
    R = verktyg(-262, 262, 100); X, Y = R.X, R.Y; hb = halvbredd(87, -210, 236, 60, 2.6, .84, .97, -80, 2); topp = lambda x: 58 + 34 * np.clip((x - 10) / 226, 0, 1) ** 1.7; s, din = R.skrov(hb, -210, 236, 10); T = topp(X); gra = malat(R, (212, 218, 222), 5, .08); gul = (240, 188, 40)
    insida(R, s, din, T, 7, 18, 3, gra); R.lagg(s & (din < 7), rand(R, din, 7, T, 3), malat(R, (34, 40, 48), 9, .06), .5, 50, .05, alltid=True); m = s & (din > 10) & (X < 64); dack(R, m, 18, 'halk', (108, 120, 130), 7, kant=0); fram = s & (din >= 7) & (X >= 58); dack(R, fram, T - 10, 'halk', (120, 132, 142), 9)
    rut = np.abs(R.rundad_rekt(-200, -84, -58, 58, 4)) < 3; k = rut & m; R.A[k] = np.where((np.floor((X + Y) / 10) % 2 > 0)[..., None], R.srgb(*gul), R.srgb(36, 38, 42))[k]; inre = m & (R.rundad_rekt(-200, -84, -58, 58, 4) < -3); k = inre & (np.abs(((X + 400) / 12) % 1 - .5) < .18) & (np.abs(((Y + 400) / 12) % 1 - .5) < .3); R.Hg[k] += .7; R.A[k] *= 1.2
    b = block(R, s & inom(R, -25, 8, -40, 40), 40, malat(R, gul, 11, .06), .5, 50, .05); dyna(R, -23, 6, -38, 38, 45, (44, 50, 58), 6, 2); farga = b & (R.Hg < 40.5)
    for q in (-1, 1): k = block(R, s & (din > 7) & (din < 27) & (X > -60) & (X < 52) & (np.abs(X + 9) > 26) & (np.sign(Y) == q), 36, gra, .5, 50, .05); lucka(R, 20, 48, min(q * 62, q * 78), max(q * 62, q * 78), 2); farga |= k
    return R, dict(s=s, din=din, farga=farga | (s & (din >= 7) & (din < 10.5) & (X < 58)), topp=topp)


def ko_bat7():      # sportfiskare: hög utfälld för, lågt akterdäck och en stol mitt på däcket för de riktigt stora fiskarna
    R = verktyg(-262, 270, 100); X, Y = R.X, R.Y; hb = halvbredd(86, -208, 244, 30, 2.15, .86, .93, -80, 2); topp = lambda x: 56 + 40 * np.clip((x - 0) / 244, 0, 1) ** 1.6; s, din = R.skrov(hb, -208, 244, 10); T = topp(X); vit = malat(R, (248, 249, 248), 5, .04)
    insida(R, s, din, T, 11, 18, 3, vit, .8, 90, .06); teak = virke(R, (166, 112, 66), (214, 162, 108), 35); R.lagg(s & (din < 11), T - 2.4 * (1 - np.sqrt(np.clip(1 - (1 - np.clip(din / 4, 0, 1)) ** 2, 0, 1))), vit, .9, 100, .07, alltid=True); m = s & (din > 2.6) & (din < 9) & (X < 66); R.lagg(m, T + .3, teak, .5, 50, .05, alltid=True)
    golv = s & (din > 14) & (X < 62); dack(R, golv, 18, 'teak', (210, 160, 106), 7, kant=0); fram = s & (din >= 11) & (X >= 58); R.lagg(fram, T - 2 + 5 * np.clip(1 - (Y / 60) ** 2, 0, 1) * np.clip((din - 11) / 20, 0, 1), vit, .9, 100, .07, alltid=True); lucka(R, 176, 206, -15, 15, 5)
    marin = malat(R, (22, 52, 96), 11, .05); r = np.hypot((X + 8.5) / 1.0, Y / 1.0); k = s & (r < 34) & (r > 30); R.A[k] = R.srgb(60, 40, 26); b = block(R, s & (R.rundad_rekt(-24, 7, -25, 25, 8) < 0), 39, marin, .7, 70, .05); dyna(R, -22.5, 5.5, -23.5, 23.5, 45, (244, 244, 240), 7, 2)
    c = block(R, s & (din > 11) & (X < -168), 42, marin, .8, 90, .06); lucka(R, -192, -172, -44, 44, 4); farga = (b & (R.Hg < 39.5)) | c | (s & (din >= 11) & (din < 14.5) & (X < 58))
    for q in (-1, 1): k = block(R, s & (din > 11) & (din < 28) & (X > 22) & (X < 60) & (np.sign(Y) == q), 46, marin, .8, 90, .06); farga |= k
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def ko_bat8():      # yacht: lång och låg som en pil, med badtunna i fören och solsängar
    R = verktyg(-262, 270, 100); X, Y = R.X, R.Y; hb = halvbredd(85, -210, 250, -20, 1.85, .84, .9, -90, 2); topp = lambda x: 54 + 24 * np.clip((x + 10) / 260, 0, 1) ** 1.5; s, din = R.skrov(hb, -210, 250, 14); T = topp(X); vit = malat(R, (250, 250, 248), 5, .03)
    insida(R, s, din, T, 9, 19, 3, vit, .9, 110, .07); R.lagg(s & (din < 9), T - 2.4 * (1 - np.sqrt(np.clip(1 - (1 - np.clip(din / 4, 0, 1)) ** 2, 0, 1))), vit, 1, 120, .07, alltid=True); golv = s & (din > 12) & (X < 60); dack(R, golv, 19, 'teak', (216, 168, 114), 7, kant=0); fram = s & (din >= 9) & (X >= 54); dack(R, fram, T - 4, 'teak', (216, 168, 114), 9)
    b = block(R, s & inom(R, -27, 9, -56, 56), 39, vit, .8, 90, .06); dyna(R, -25, 7, -54, 54, 45, (232, 224, 208), 8, 3); farga = b & (R.Hg < 39.5)
    r = np.hypot(X - 112, Y); k = s & (r < 33); R.lagg(k, topp(112) + 4 - 3 * np.clip((r - 30) / 3, 0, 1) ** 2, vit, .9, 110, .07, alltid=True); farga |= k & (r > 26); v = R.fbm(6, 6, 9); k = s & (r < 26); R.lagg(k, topp(112) - 2 + .6 * v, R.mix(R.full(R.srgb(40, 168, 196)), R.srgb(178, 240, 240), np.clip(v * 1.4 - .3, 0, 1) ** 1.5), 1, 160, .09, alltid=True)
    for q in (-1, 1): dyna(R, 156, 196, min(q * 3, q * 22), max(q * 3, q * 22), topp(176) + 1, (232, 224, 208), 6, 0); farga |= False
    mor = (np.abs(din - 10.5) < .8) & s & (X > -200); R.A[mor] = R.srgb(28, 34, 44); return R, dict(s=s, din=din, farga=farga | (s & (din >= 9) & (din < 12) & (X < 54)), topp=topp)


def ko_bat9():      # djuphavsbåten: rund som en ubåt, med lysande linjer i däcket. Glaskupolen och strålkastarna byggs i 3D
    R = verktyg(-270, 262, 100); X, Y = R.X, R.Y; hb = lambda x: 82 * np.clip(1 - np.abs((x - 6) / 222) ** 3.6, 0, 1) ** .56 * (1 - .1 * np.clip((-x) / 216, 0, 1)); topp = lambda x: 52 + 0 * np.asarray(x); s, din = R.skrov(hb, -216, 228, 10); T = topp(X); gul = malat(R, (246, 190, 44), 5, .05); mork = malat(R, (34, 50, 66), 7, .06)
    R.lagg(s, 52 - 7 * (1 - np.sqrt(np.clip(1 - (1 - np.clip(din / 14, 0, 1)) ** 2, 0, 1))), gul, .9, 100, .07, alltid=True); brunn = s & (R.rundad_rekt(-66, 52, -60, 60, 18) < 0); R.lagg(brunn, 18, mork, .4, 40, .05, alltid=True); dack(R, brunn, 18, 'halk', (52, 74, 92), 7, kant=0); vagg = brunnvagg(R, brunn, -R.rundad_rekt(-66, 52, -60, 60, 18), 50, 18, gul)
    akter = s & (din > 15) & (X < -72); dack(R, akter, 53, 'halk', (44, 62, 80), 9); cy = R.srgb(96, 240, 255); d = R.rundad_rekt(-66, 52, -60, 60, 18); k = s & (np.abs(d - 4) < 1.3); R.A[k] = cy; k2 = s & (np.abs(din - 11.5) < 1.2); R.A[k2] = cy
    r = np.hypot(X - 128, Y); k = s & (r < 62) & (din > 13.5); R.lagg(k, 54.5 - 2 * np.clip((r - 58) / 4, 0, 1) ** 2, R.full(R.srgb(214, 222, 228)), .9, 80, .4, alltid=True); k = s & (r < 52); R.lagg(k, 40, mork, .4, 40, .05, alltid=True); l = s & (r < 52) & (np.abs(r - 44) < 1.2); R.A[l] = cy
    for i in range(12): a = i / 12 * 6.2832 + .26; q = np.hypot(X - 128 - 57 * np.cos(a), Y - 57 * np.sin(a)); m = s & (q < 2.2) & (r < 62) & (din > 13.5); R.lagg(m, 56, R.srgb(120, 130, 138), .9, 80, .5, alltid=True)
    b = block(R, s & inom(R, -26, 8, -42, 42), 40, gul, .9, 100, .07); dyna(R, -24, 6, -40, 40, 45, (30, 40, 52), 7, 2); dyna(R, 118, 142, -20, 20, 52, (30, 40, 52), 6, 0); farga = (b & (R.Hg < 40.5)) | vagg & (R.Hg < 51) & (R.Hg > 18.5) & ~b | (s & ~brunn & ~akter & ~k2 & (r > 62) & (np.abs(d - 4) > 1.3))
    return R, dict(s=s, din=din, farga=farga, topp=topp)


# ---------- Urtiden ----------
def benyta(R, seed, farg=(236, 224, 196)):
    """Gammalt ben: gulvitt med små sprickor och mörkare fläckar."""
    return R.mix(R.full(R.srgb(196, 172, 126)), R.srgb(*farg), np.clip(R.fbm(18, 9, seed) * 1.5 - .1, 0, 1)) * (.9 + .14 * R.brus(9, .7, seed + 1))[..., None]


def fjallhud(R, mork, ljus, seed, stor=5.):
    """Reptilhud: runda fjäll i olika toner. Ger färgen och hur mycket fjällen buktar."""
    X, Y = R.X, R.Y; rad = np.floor(Y / (stor * .86)).astype(int); u = X / stor + .5 * (rad % 2); i = np.floor(u).astype(int); d = np.hypot((u - i - .5) * 1.0, (Y / (stor * .86) - rad - .5) * .92); ton = R.rng(seed).random(4096)[(i * 37 + rad * 101) % 4096]; b = np.clip(1 - (d / .56) ** 2, 0, 1)
    f = R.mix(R.full(R.srgb(*mork)), R.srgb(*ljus), np.clip(.45 * ton + .7 * R.fbm(40, 30, seed) - .12, 0, 1)) * (.62 + .44 * b)[..., None]
    return f, .8 * np.sqrt(b)


def blad(R, m, h, seed, farger=((58, 104, 40), (96, 146, 58), (132, 170, 74)), n=260, L=26, B=5):
    """Ett lager ormbunksblad över ytan m: blad i olika riktningar, med mittnerv och småblad."""
    X, Y = R.X, R.Y; r = R.rng(seed); x0, x1, y0, y1 = X[m].min(), X[m].max(), Y[m].min(), Y[m].max(); R.lagg(m, h, R.full(R.srgb(64, 74, 34)), .15, 14, .02, alltid=True)
    for i in range(n):
        x, y, v, l = r.uniform(x0, x1), r.uniform(y0, y1), r.normal(0, .7) + (np.pi if i % 2 else 0), L * r.uniform(.7, 1.2); u, w = (X - x) * np.cos(v) + (Y - y) * np.sin(v), -(X - x) * np.sin(v) + (Y - y) * np.cos(v); t = u / l
        k = m & (t > 0) & (t < 1) & (np.abs(w) < B * np.clip(1 - t, 0, 1) ** .7 * (.45 + .55 * np.abs(np.sin((u - np.abs(w) * .7) * 1.25)))); R.lagg(k, h + 1.1 + .6 * r.random() - .10 * np.abs(w), R.full(R.srgb(*farger[i % len(farger)])) * (.8 + .3 * r.random() - .3 * (np.abs(w) < .35))[..., None], .3, 26, .04, alltid=True)


def ur_bat1():      # stockbåt: en urholkad fjällträdsstam, huggen med stenyxa
    R = verktyg(-255, 255, 100); X, Y = R.X, R.Y; u = X / 222; hb = lambda x: 44 * np.clip(1 - np.abs(x / 222) ** 5, 0, 1) ** .42 * (1 + .035 * np.sin(x * .045 + 1)); topp = lambda x: 58 + 7 * np.abs(np.asarray(x) / 222) ** 4; s, din = R.skrov(hb, -222, 222, 12); T = topp(X)
    ved = virke(R, (150, 98, 54), (214, 166, 108), 5, 1.6, ringar=.5); hugg = R.fbm(9, 7, 11); v = np.clip(np.abs(Y) / np.maximum(hb(X) - 6, 1), 0, 1); botten = 15 + 34 * np.clip((np.abs(u) - .70) / .16, 0, 1) ** 1.4
    R.lagg(s, np.minimum(botten + (T - 2 - botten) * v ** 4 + 1.4 * hugg, T - .4), ved * (.78 + .36 * hugg)[..., None], .3, 24, .035, alltid=True)
    # ändarna: årsringar i den massiva veden
    a = np.abs(u) > .855; r = np.hypot((np.abs(X) - 216) * .9, Y); ring = np.sin(r * 1.35 + 4 * R.fbm(16, 16, 9)) * .5 + .5; R.lagg(s & a, T - 1.6 + .3 * ring, R.mix(R.full(R.srgb(164, 104, 56)), R.srgb(222, 176, 116), ring), .3, 30, .04, alltid=True)
    # barken runt kanten, med fjällträdets rutor
    d1, d2 = np.abs(((X + Y * 1.4) / 7) % 1 - .5), np.abs(((X - Y * 1.4) / 7) % 1 - .5); ruta = np.clip(np.minimum(d1, d2) * 5, 0, 1); bark = R.mix(R.full(R.srgb(58, 40, 28)), R.srgb(136, 104, 72), ruta) * (.8 + .3 * R.fbm(14, 8, 21))[..., None]; k = s & (din < 5.6); R.lagg(k, rand(R, din, 5.6, T, 3.6) + .8 * ruta, bark, .15, 14, .03, alltid=True)
    for x0, x1, f in ((-22, 5, 1.), (-138, -112, .92), (92, 116, .95)): bank(R, s, din, x0, x1, 44, virke(R, (138, 90, 50), (206, 160, 104), int(x0) + 300, 1.4) * f, 4)
    m = s & inom(R, -20, 3, -17, 17); mossa = R.fbm(3, 3, 31); R.lagg(m, 45.2 + 1.1 * mossa, R.mix(R.full(R.srgb(58, 88, 30)), R.srgb(140, 170, 68), mossa), .1, 10, .02, alltid=True)
    farga = s & (din < 5.6) | (s & (np.abs(X + 125) < 13) & (din > 4) & (R.Hg > 41)) | (s & (np.abs(X - 104) < 12) & (din > 4) & (R.Hg > 41))
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def ur_bat2():      # ormbunksflotte: jättefräkenstammar surrade ihop, med ett täcke av ormbunksblad
    R = verktyg(-286, 250, 100); X, Y = R.X, R.Y; hb = lambda x: 78 + 0 * x; topp = lambda x: 38 + 0 * np.asarray(x); s, din = R.skrov(hb, -206, 214, 6); B = 19.5
    w = Y + 78; i = np.clip(np.floor(w / B), 0, 7).astype(int); q = np.abs((w / B) % 1 - .5) * 2; fas = R.rng(4).random(8)[i] * 46; led = np.abs(((X + 500 + fas) / 46) % 1 - .5) * 46; rib = np.abs(((np.arcsin(np.clip(q, 0, 1)) * 5.2) % 1) - .5) * 2; ton = R.rng(7).random(8)[i]
    f = R.mix(R.full(R.srgb(104, 126, 58)), R.srgb(172, 184, 104), np.clip(.55 * ton + .6 * R.fbm(60, 5, 5) - .05, 0, 1)) * (.55 + .5 * np.sqrt(np.clip(1 - q ** 2, 0, 1)) - .10 * rib)[..., None]; f = np.where((led < 1.1)[..., None], R.srgb(54, 44, 24), np.where((led < 3.6)[..., None], R.srgb(206, 190, 130) * .9, f)); R.lagg(s, 26 + B * .5 * np.sqrt(np.clip(1 - q ** 2, 0, 1)) + .9 * np.exp(-(led / 2.4) ** 2) + .3 * rib, f, .35, 34, .045, alltid=True)
    rep = R.full(R.srgb(146, 104, 58)); stang = np.zeros_like(s)
    for x in (-188, -100, 66, 182):
        m = s & (np.abs(X - x) < 5.4); q2 = np.abs(X - x) / 5.4; R.lagg(m, 36 + 5 * np.sqrt(np.clip(1 - q2 ** 2, 0, 1)), virke(R, (92, 60, 34), (156, 110, 66), int(x) + 400, tvars=True), .35, 34, .04, alltid=True); stang |= m
        for y in np.arange(-78 + B / 2, 78, B): z = s & (np.abs(np.abs(X - x) + np.abs(Y - y) * .6 - 4.6) < 2.1) & (np.abs(Y - y) < 8); R.lagg(z, np.maximum(R.Hg, 34) + 1.5, rep * (.72 + .42 * (np.sin((X - Y) * 2.8) > 0))[..., None], .15, 14, .02, alltid=True)
    blad(R, s & (R.rundad_rekt(-94, -34, -62, 62, 12) < 0), 37, 5, n=150); blad(R, s & (R.rundad_rekt(72, 176, -58, 58, 14) < 0), 37, 8, n=230)
    b = s & inom(R, -25, 8, -44, 44); R.lagg(b, 40 + 4 * np.sqrt(np.clip(1 - ((X + 8.5) / 16.5) ** 2, 0, 1)), virke(R, (104, 66, 38), (170, 120, 72), 91, tvars=True), .4, 40, .04, alltid=True); m = s & inom(R, -21, 4, -24, 24); mossa = R.fbm(3, 3, 31); R.lagg(m, 44.6 + 1.2 * mossa, R.mix(R.full(R.srgb(62, 96, 32)), R.srgb(148, 178, 72), mossa), .1, 10, .02, alltid=True)
    farga = (s & (np.abs(np.abs(Y) - 68.5) < 9) & ~stang) | (b & ~m)
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def ur_bat3():      # revbensbåten: ett skelett av ben med spänd hud mellan revbenen
    R = verktyg(-262, 270, 100); X, Y = R.X, R.Y; hb = halvbredd(70, -206, 232, -10, 2.0, .92, .52, -50, 2.); topp = lambda x: 56 + 26 * np.clip((x - 40) / 192, 0, 1) ** 1.8 + 12 * np.clip((-x - 80) / 126, 0, 1) ** 1.8; s, din = R.skrov(hb, -206, 232, 4); T = topp(X); v = np.clip(np.abs(Y) / np.maximum(hb(X) - 4, 1), 0, 1); botten = 15 + 24 * np.clip((np.abs(X - 12) - 130) / 90, 0, 1) ** 1.6; skal = botten + (T - 3 - botten) * v ** 2.7
    hud = R.mix(R.full(R.srgb(150, 98, 58)), R.srgb(222, 178, 122), np.clip(R.fbm(34, 26, 5) * 1.3 - .15, 0, 1)) * (.9 + .12 * R.fbm(2, 2, 6))[..., None]; q = (X + 400) % 25 - 12.5; R.lagg(s, skal + 1.6 * np.cos(q / 25 * 6.2832) * -1 * .6, hud, .3, 26, .035, alltid=True); ben = benyta(R, 9)
    R.lagg(s & (np.abs(q) < 4.4) & (np.abs(X - 10) < 196), skal + 3.6 * np.sqrt(np.clip(1 - (q / 4.4) ** 2, 0, 1)), ben, .5, 50, .05, alltid=True)
    # ryggraden längs botten: kotor
    q2 = (X + 400) % 12.5 - 6.25; kota = s & (np.abs(X - 6) < 176) & ((np.abs(q2) / 5) ** 3 + (np.abs(Y) / 9.5) ** 3 < 1); R.lagg(kota, botten + 6 - .05 * Y ** 2, ben * .98, .5, 50, .05, alltid=True)
    R.lagg(s & (din < 5), rand(R, din, 5, T, 4), ben, .55, 55, .05, alltid=True)
    for x in np.arange(-187.5, 210, 25): surrning(R, s & (din < 5.4), x, 6, rand(R, np.minimum(din, 5), 5, T, 4) + .6, R.full(R.srgb(112, 66, 36)), 4, 5)
    m = bank(R, s, din, -25, 8, 44, ben, 5, 3); fall = s & inom(R, -23, 6, -34, 34); R.lagg(fall, 45.4 + .7 * R.fbm(1.2, 3, 8), R.mix(R.full(R.srgb(120, 66, 34)), R.srgb(196, 128, 72), R.fbm(9, 7, 8)) * (.75 + .4 * (np.sin(Y * .42 + 1.4 * np.sin(X * .3)) > -.2))[..., None], .12, 12, .02, alltid=True); m2 = bank(R, s, din, -136, -108, 45, ben, 5, 3); fd = s & (din >= 5) & (X > 158); R.lagg(fd, T - 3, hud * .94, .3, 26, .035, alltid=True)
    farga = (s & (din >= 5) & (np.abs(q) >= 4.4) & ~kota & ~m & ~m2 & ~fall) | fd
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def ur_bat4():      # trilobitbåten: rygg av leder och en stor huvudsköld i fören
    R = verktyg(-270, 262, 100); X, Y = R.X, R.Y; hb = lambda x: 84 * np.where(x > 96, np.clip(1 - (np.clip(x - 96, 0, None) / 134) ** 2.2, 0, 1) ** .5, 1 - .34 * np.clip((96 - x) / 306, 0, 1) ** 1.7); topp = lambda x: 56 + 0 * np.asarray(x); s, din = R.skrov(hb, -210, 230, 10); T = topp(X); skal = R.mix(R.full(R.srgb(92, 52, 26)), R.srgb(188, 124, 68), np.clip(R.fbm(30, 20, 5) * 1.3 - .1, 0, 1)) * (.92 + .12 * R.fbm(2, 2, 6))[..., None]
    dom = np.clip(din / 34, 0, 1); hojd = 48 + 12 * np.sqrt(np.clip(1 - (1 - dom) ** 2, 0, 1)); led = ((X + 500) % 21) / 21; akt = s & (X < 84); R.lagg(s, hojd, skal, .6, 60, .055, alltid=True); R.lagg(akt, hojd - 5.5 * led ** 2.2, skal * (1 - .5 * np.exp(-((led - 1) / .07) ** 2) - .5 * np.exp(-(led / .05) ** 2))[..., None], .6, 60, .055, alltid=True)
    mitt = s & (np.abs(np.abs(Y) - hb(X) * .40) < 2) & (X < 84); R.A[mitt] *= .45; R.Hg[mitt] -= 2
    brunn = s & (R.rundad_rekt(-118, 64, -46, 46, 16) < 0); golv = virke(R, (120, 78, 44), (186, 134, 84), 7); R.lagg(brunn, 18, golv, .4, 40, .04, alltid=True); dack(R, brunn, 18, 'planka', (178, 128, 80), 7, kant=0); brunnvagg(R, brunn, -R.rundad_rekt(-118, 64, -46, 46, 16), 57, 18, skal * .9)
    # huvudskölden: en upphöjd glabella med fåror och en kant runt om
    g = ((X - 146) / 58) ** 2 + (Y / 30) ** 2; k = s & (g < 1) & (X > 80); R.lagg(k, 58 + 12 * np.sqrt(np.clip(1 - g, 0, 1)), skal * 1.12, .7, 70, .06, alltid=True)
    for x in (108, 124, 140): f = k & (np.abs(np.abs(Y) - 20 - .25 * (X - x)) < 9) & (np.abs(X - x - .4 * (np.abs(Y) - 20)) < 1.2); R.Hg[f] -= 1.8; R.A[f] *= .5
    pr = s & (din > 6) & (din < 8.5) & (X > 70); R.Hg[pr] -= 1.5; R.A[pr] *= .55; r = R.rng(3)
    for i in range(130):
        x, y = r.uniform(84, 224), r.uniform(-80, 80); d = np.hypot(X - x, Y - y); m = s & (d < 1.7) & (din > 9); R.Hg[m] += 1.1 * np.sqrt(np.clip(1 - (d[m] / 1.7) ** 2, 0, 1)); R.A[m] = np.clip(R.A[m] * 1.35, 0, 1)
    b = block(R, brunn & inom(R, -26, 8, -44, 44), 40, skal * 1.05, .6, 60, .05); dyna(R, -24, 6, -42, 42, 45, (222, 178, 112), 7, 3); b2 = block(R, brunn & inom(R, -118, -92, -46, 46), 40, skal * 1.05, .6, 60, .05); dyna(R, -116, -94, -40, 40, 45, (222, 178, 112), 6, 3)
    farga = (s & ~brunn) | (b & (R.Hg < 40.5)) | (b2 & (R.Hg < 40.5))
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def ur_bat5():      # ammonitbåten: insidan är av pärlemor och däcket har skalets ribbor
    R = verktyg(-262, 270, 100); X, Y = R.X, R.Y; hb = halvbredd(82, -206, 238, 10, 2.1, .7, .86, -60, 2.); topp = lambda x: 56 + 26 * np.clip((x - 10) / 228, 0, 1) ** 1.8; s, din = R.skrov(hb, -206, 238, 18); T = topp(X)
    f1 = R.fbm(46, 34, 5); f2 = R.fbm(30, 40, 8); parl = R.mix(R.mix(R.full(R.srgb(236, 226, 232)), R.srgb(160, 214, 214), np.clip(f1 * 1.8 - .5, 0, 1)), R.srgb(232, 172, 206), np.clip(f2 * 2 - .8, 0, 1)); insida(R, s, din, T, 8, 18, 9, parl, 1., 130, .09); R.lagg(s & (din < 8), rand(R, din, 8, T, 4.6), R.mix(R.full(R.srgb(176, 92, 48)), R.srgb(240, 200, 144), (np.sin(X * .42) > 0) * .8), .7, 70, .06, alltid=True)
    golv = s & (din > 17) & (X < 78); dack(R, golv, 18, 'slat', (222, 210, 206), 7, kant=0); v = np.arctan2(Y, X + 6); r = np.hypot(X + 6, Y); fram = s & (din >= 8) & (X >= 72); w = np.sin((np.hypot(X - 262, Y * .9)) * .30) * .5 + .5; ribb = R.mix(R.full(R.srgb(168, 84, 42)), R.srgb(246, 214, 164), w ** 1.4) * (.9 + .14 * R.fbm(6, 6, 9))[..., None]; R.lagg(fram, T - 5 + 2.4 * w, ribb, .8, 90, .07, alltid=True); akt = s & (din >= 8) & (X < -98); R.lagg(akt, 50 + 2.0 * (np.sin(X * .32) * .5 + .5), R.mix(R.full(R.srgb(168, 84, 42)), R.srgb(246, 214, 164), (np.sin(X * .32) * .5 + .5) ** 1.4), .8, 90, .07, alltid=True)
    b = block(R, s & inom(R, -26, 8, -50, 50), 40, parl, 1., 120, .09); dyna(R, -24, 6, -48, 48, 45, (228, 118, 104), 8, 4); farga = fram | akt | (b & (R.Hg < 40.5))
    for q in (-1, 1): k = block(R, s & (din > 9) & (din < 26) & (X > 24) & (X < 72) & (np.sign(Y) == q), 38, parl, 1., 120, .09); dyna(R, 28, 68, min(q * 56, q * 67), max(q * 56, q * 67), 42, (228, 118, 104), 5, 0)
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def ur_bat6():      # flygödlan: en smal seglare i ljust trä med mörka inläggningar
    R = verktyg(-262, 270, 100); X, Y = R.X, R.Y; hb = halvbredd(70, -210, 244, -20, 1.75, .95, .66, -60, 2.); topp = lambda x: 56 + 28 * np.clip((x - 0) / 244, 0, 1) ** 1.9; s, din = R.skrov(hb, -210, 244, 4); T = topp(X); tra = virke(R, (150, 86, 46), (212, 150, 92), 35); ljus = (222, 184, 130)
    insida(R, s, din, T, 7, 18, 5, virke(R, (176, 124, 76), (226, 184, 132), 12)); R.lagg(s & (din < 7), rand(R, din, 7, T, 3.6), tra, .8, 90, .06, alltid=True); golv = s & (din > 11) & (X < 64) & (X > -108); dack(R, golv, 18, 'teak', ljus, 7, kant=0); fram = s & (din >= 7) & (X >= 58); dack(R, fram, T - 4, 'teak', ljus, 9, kant=0); akt = s & (din >= 7) & (X <= -102); dack(R, akt, T - 5, 'teak', ljus, 11, kant=0)
    # en utbredd vinge inlagd i fördäcket
    for q in (-1, 1):
        for i in range(4): a = .28 + i * .36; d, _ = R.kapsel(206, q * 2, 206 - 118 * np.cos(a * .62), q * 78 * np.sin(a)); m = fram & (d < 1.5 - .2 * i); R.A[m] = R.srgb(70, 34, 20)
        m = fram & (np.hypot((X - 206) / 104, Y / 62) < 1) & (np.sign(Y) == q); R.A[m] *= R.srgb(250, 206, 186) ** .5
    b = block(R, s & inom(R, -25, 8, -46, 46), 40, tra, .7, 80, .06); dyna(R, -23, 6, -44, 44, 45, (196, 74, 52), 7, 3); farga = (b & (R.Hg < 40.5)); mor = s & (np.abs(din - 9) < 1.1); R.A[mor] = R.srgb(76, 38, 24); farga |= mor
    for q in (-1, 1): k = block(R, s & (din > 7) & (din < 23) & (X > -100) & (X < -40) & (np.sign(Y) == q), 39, tra, .7, 80, .06); farga |= k
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def ur_bat7():      # expeditionsbåten: fyrkantig arbetsbåt i plåt, med lastdäck för allt man hittar
    R = verktyg(-286, 254, 100); X, Y = R.X, R.Y; hb = lambda x: 86 * np.clip(1 - .42 * np.clip((x - 120) / 114, 0, 1) ** 1.8, 0, 1); topp = lambda x: 58 + 24 * np.clip((x - 40) / 194, 0, 1) ** 1.5; s, din = R.skrov(hb, -208, 234, 16); T = topp(X); sand = malat(R, (196, 176, 128), 5, .16); oliv = malat(R, (92, 104, 62), 7, .14)
    insida(R, s, din, T, 7, 18, 3, sand, .4, 40, .05); R.lagg(s & (din < 7), rand(R, din, 7, T, 3), malat(R, (40, 42, 40), 9, .08), .4, 40, .05, alltid=True); golv = s & (din > 10) & (X < 82); dack(R, golv, 18, 'durk', (132, 136, 136), 7, kant=0); fram = s & (din >= 7) & (X >= 76); dack(R, fram, T - 8, 'halk', (92, 104, 62), 9)
    # varningsränder runt lastrummet, och ett fotspår i fördäcket
    ram = R.rundad_rekt(-198, -84, -60, 60, 5); k = golv & (np.abs(ram) < 3.2); R.A[k] = np.where((np.floor((X + Y) / 9) % 2 > 0)[..., None], R.srgb(240, 182, 42), R.srgb(36, 36, 34))[k]; r = np.hypot(X - 146, Y); k = fram & (r < 42) & (r > 38.5); R.A[k] = R.srgb(240, 182, 42)
    for x0, y0, x1, y1, b0 in ((126, 0, 146, 0, 7.5), (143, 0, 175, 0, 5), (139, 3, 163, 19, 4.4), (139, -3, 163, -19, 4.4)): q, t = R.kapsel(x0, y0, x1, y1); m = fram & (q < b0 * (1 - .72 * t ** 2)); R.A[m] = R.srgb(240, 182, 42)      # ett fotspår med tre tår
    b = block(R, s & inom(R, -25, 8, -40, 40), 40, oliv, .5, 50, .05); dyna(R, -23, 6, -38, 38, 45, (122, 82, 50), 6, 2); farga = b & (R.Hg < 40.5)
    for q in (-1, 1): k = block(R, s & (din > 7) & (din < 26) & (X > 22) & (X < 74) & (np.sign(Y) == q), 38, oliv, .5, 50, .05); lucka(R, 28, 68, min(q * 63, q * 77), max(q * 63, q * 77), 2); farga |= k
    return R, dict(s=s, din=din, farga=farga | (fram & (din < 13)), topp=topp)


def ur_bat8():      # långhalsen: en båt formad som en simmande svanödla, med ett däck på ryggen
    R = verktyg(-270, 270, 100); X, Y = R.X, R.Y; hb = lambda x: 86 * np.clip(1 - np.abs((x - 8) / 226) ** 2.5, 0, 1) ** .78; topp = lambda x: 60 + 14 * np.clip((np.abs(np.asarray(x) - 8) - 90) / 136, 0, 1) ** 1.7; s, din = R.skrov(hb, -218, 234, 8); T = topp(X); hud, bukt = fjallhud(R, (44, 92, 96), (126, 176, 158), 5); d = np.clip(din / 30, 0, 1)
    rygg = T - 10 + 16 * np.sqrt(np.clip(1 - (1 - d) ** 2, 0, 1)); R.lagg(s, rygg + bukt, hud, .55, 55, .055, alltid=True); brunn = s & (R.rundad_rekt(-128, 78, -54, 54, 26) < 0); dack(R, brunn, 18, 'planka', (200, 158, 104), 7, kant=0); brunnvagg(R, brunn, -R.rundad_rekt(-128, 78, -54, 54, 26), 66, 18, virke(R, (122, 74, 40), (184, 128, 76), 15)); k = s & (np.abs(R.rundad_rekt(-128, 78, -54, 54, 26) - 2.2) < 2.6); R.lagg(k, 68, virke(R, (112, 66, 36), (178, 120, 70), 25), .6, 60, .05, alltid=True)
    b = block(R, brunn & inom(R, -26, 8, -52, 52), 40, virke(R, (122, 74, 40), (184, 128, 76), 19), .6, 60, .05); dyna(R, -24, 6, -50, 50, 45, (232, 196, 112), 8, 4); b2 = block(R, brunn & inom(R, -128, -98, -54, 54), 40, virke(R, (122, 74, 40), (184, 128, 76), 19), .6, 60, .05); dyna(R, -124, -100, -40, 40, 45, (232, 196, 112), 7, 3)
    return R, dict(s=s, din=din, farga=s & ~brunn & ~k, topp=topp)


def ur_bat9():      # tyrannobåten: bred och tung med hud av fjäll, benvita beslag och ett öppet gap i fören
    R = verktyg(-286, 254, 100); X, Y = R.X, R.Y; hb = halvbredd(88, -208, 236, 40, 2.8, .7, .92, -60, 2.); topp = lambda x: 58 + 30 * np.clip((x - 0) / 236, 0, 1) ** 1.7; s, din = R.skrov(hb, -208, 236, 14); T = topp(X); hud, bukt = fjallhud(R, (88, 28, 18), (190, 84, 48), 5, 5.6); ben = benyta(R, 9); svart = malat(R, (40, 32, 30), 9, .08)
    insida(R, s, din, T, 11, 18, 4, svart); R.lagg(s & (din < 11), T - 2 - 2.6 * (1 - np.sqrt(np.clip(1 - (1 - np.clip(din / 6, 0, 1)) ** 2, 0, 1))) + .7 * bukt, hud, .5, 50, .05, alltid=True); golv = s & (din > 15) & (X < 70); dack(R, golv, 18, 'planka', (112, 70, 46), 7, kant=0); fram = s & (din >= 11) & (X >= 64); R.lagg(fram, T - 1 + 7 * np.clip(1 - (Y / 62) ** 2, 0, 1) * np.clip((din - 11) / 26, 0, 1) + bukt, hud, .5, 50, .05, alltid=True)
    # mörka tvärränder över huden
    rander = (np.sin(X * .13 + 1.2 * np.sin(np.abs(Y) * .07)) > .55) & (R.Hg > 30) & s & ((din < 11) | fram); R.A[rander] *= .46
    b = block(R, s & inom(R, -26, 8, -50, 50), 40, ben, .55, 55, .05); dyna(R, -24, 6, -47, 47, 45, (52, 40, 38), 8, 4); farga = ((s & (din < 11)) | fram) & ~rander
    for q in (-1, 1): k = block(R, s & (din > 11) & (din < 30) & (X > -196) & (X < -70) & (np.sign(Y) == q), 44, svart, .5, 50, .05); lucka(R, -186, -132, min(q * 58, q * 70), max(q * 58, q * 70), 2)
    return R, dict(s=s, din=din, farga=farga, topp=topp)


def ur_bat10():      # tidsmaskinen: mässing och nötträ, med lysande ringar i däcket
    R = verktyg(-275, 262, 100); X, Y = R.X, R.Y; hb = lambda x: 86 * np.clip(1 - np.abs((x - 6) / 226) ** 3.1, 0, 1) ** .6; topp = lambda x: 56 + 12 * np.clip((np.abs(np.asarray(x) - 6) - 80) / 146, 0, 1) ** 1.6; s, din = R.skrov(hb, -218, 230, 10); T = topp(X); mass = R.mix(R.full(R.srgb(170, 112, 48)), R.srgb(250, 206, 122), np.clip(.4 + .5 * R.fbm(40, 40, 5) + .16 * R.brus(30, .4, 6), 0, 1)); not_ = virke(R, (66, 34, 20), (132, 74, 42), 35); lys = R.srgb(120, 236, 255)
    R.lagg(s, T - 5 * (1 - np.sqrt(np.clip(1 - (1 - np.clip(din / 12, 0, 1)) ** 2, 0, 1))), mass, 1., 110, .45, alltid=True); d = s & (din > 13); dack(R, d, T - 1.4, 'teak', (128, 74, 44), 9, kant=0); brunn = s & (R.rundad_rekt(-74, 58, -58, 58, 24) < 0); dack(R, brunn, 18, 'teak', (128, 74, 44), 7, kant=0); kant_ = R.rundad_rekt(-74, 58, -58, 58, 24); brunnvagg(R, brunn, -kant_, 57, 18, not_); k = s & (np.abs(kant_ - 3) < 3.4); R.lagg(k, 58.5, mass, 1., 110, .45, alltid=True); k = s & (np.abs(kant_ - 9) < 1.3); R.A[k] = lys
    # kugghjul i mässing runt en lysande kärna i för och akter, och urtavlan i golvet
    for cx in (142, -142):
        r, a = np.hypot(X - cx, Y), np.arctan2(Y, X - cx); m = s & (r < 44 + 3.4 * (np.sin(a * 22) > 0)); R.lagg(m, topp(cx) + 1.6, mass, 1., 110, .45, alltid=True); m = s & (r < 37); R.lagg(m, topp(cx) - .6, not_, .6, 60, .05, alltid=True); m = s & (np.abs(r - 31) < 1.3); R.A[m] = lys; m = s & (r < 26) & (np.abs(np.sin(a * 3)) < 4.4 / np.maximum(r, 4.4)); R.lagg(m, topp(cx) + 1, mass, 1., 110, .45, alltid=True); m = s & (r < 13); R.lagg(m, topp(cx) + 1.8, mass, 1., 110, .45, alltid=True); m = s & (r < 8.6); R.A[m] = lys
    r, a = np.hypot(X - 33, Y), np.arctan2(Y, X - 33); m = brunn & (r < 23); R.A[m] = R.srgb(244, 234, 206); m = brunn & (np.abs(r - 23) < 1.4); R.A[m] = mass[m]; m = brunn & (r < 21) & (r > 16) & (np.abs(np.sin(a * 6)) < .10); R.A[m] = R.srgb(40, 26, 20)
    for v, l in ((.6, 18), (2.3, 12)): q, _ = R.kapsel(33, 0, 33 + l * np.cos(v), l * np.sin(v)); m = brunn & (q < 1); R.A[m] = R.srgb(40, 26, 20)
    b = block(R, s & inom(R, -27, 9, -46, 46), 40, not_, .7, 80, .06); dyna(R, -25, 7, -44, 44, 45, (134, 30, 40), 8, 4); farga = (s & (din < 12)) | (b & (R.Hg < 40.5))
    return R, dict(s=s, din=din, farga=farga, topp=topp)


BATAR = {'nordamerika': [f'na_bat{i}' for i in range(1, 7)], 'amazonas': [f'am_bat{i}' for i in range(1, 8)], 'afrika': [f'af_bat{i}' for i in range(1, 9)], 'korallhavet': [f'ko_bat{i}' for i in range(1, 10)], 'urtiden': [f'ur_bat{i}' for i in range(1, 11)]}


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
    # vass: strån på längden och rep runt om (buntarna sitter i skrovets form, sida: 'vass')
    ut['vass'] = R.mix(R.full(R.srgb(150, 120, 62)), R.srgb(230, 206, 142), np.clip(.75 * R.brus(50, .42, 3) + .35 * R.fbm(60, 6, 4) - .05, 0, 1)); rep = (X + 400) % 33
    m = rep < 3.2; ut['vass'][m] = (R.full(R.srgb(120, 88, 50)) * (.6 + .6 * np.abs(np.sin((X + Y) * 2.6)))[..., None])[m]
    ut['sotrod'] = virke(R, (112, 58, 30), (176, 104, 58), 5, 1.2)
    # fjällträd: barken är full av snedställda rutor, en för varje blad som har fallit av
    d1, d2 = np.abs(((X + Y * 1.5) / 11) % 1 - .5), np.abs(((X - Y * 1.5) / 11) % 1 - .5); ruta = np.clip(np.minimum(d1, d2) * 4.2, 0, 1); arr = np.clip(1 - np.hypot(np.minimum(d1, d2) - .5, np.maximum(d1, d2) - .5) * 5, 0, 1)
    ut['fjalltrad'] = R.mix(R.full(R.srgb(52, 36, 26)), R.srgb(150, 118, 84), ruta) * (.78 + .34 * R.fbm(40, 12, 21))[..., None] * (1 - .5 * arr)[..., None]
    return R, ut


if __name__ == '__main__':
    namn = sys.argv[1]; ut = sys.argv[2] if len(sys.argv) > 2 else '/tmp'
    R, b = globals()[namn]()
    R.g['ALFA'][...] = b['s']; R.g['UT'] = ut; R.belys(namn + '.png')
