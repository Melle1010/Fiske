"""Formerna: tre=('ammonit', dict(...)) i en världs arter bygger ett djur med ammonit(...) här. Varje funktion bygger djuret och ger tillbaka hur det ska fotas: dict(hojd=grader uppifrån, vrid=...)."""
from verktyg import *
L_ = np.linspace; np.seterr(invalid='ignore')


# ================= havsreptiler =================
def monsterband(n, farg, styrka=.6, bredd=.5): return lambda P, t, s, w: [(farg, styrka * trappa(1 - bredd, 1.0 - bredd * .4, .5 + .5 * np.cos(t * n * 6.283 + .8 * brus(P, .2, 7))) * trappa(-.5, .2, s))] if n else []
def flackig(farg, st=.55, skala=.09, trosk=.25): return lambda P, t, s, w: [(farg, st * trappa(trosk, trosk + .25, molnbrus(P, skala, 3)) * trappa(-.7, .1, s))]
def morkna(c, k): return '#' + ''.join(f'{int(max(0, min(255, int(c[i:i+2], 16) * k))):02x}' for i in (1, 3, 5))
def ljusna(c, k): return '#' + ''.join(f'{int(int(c[i:i+2], 16) + (255 - int(c[i:i+2], 16)) * k):02x}' for i in (1, 3, 5))


def kaftar(x0, z0, l, w, h, farg, buk, gap=7, tand=14, tl=.012, under=1.0, bakat=.0, mat=None, inne='#5a1c20', tjock=1.0, spets=.35, uppat=0, bred=0):
    """övre och undre käke från (x0, z0) och framåt, med tänder. w, h = bredd och höjd vid roten, gap = grader öppet"""
    g = math.radians(gap); u = lambda q: (x0 + l * q, 0, z0 + l * q * uppat); P = [u(q) for q in (-.12, .15, .5, .82, 1)]; ror(P, [(w, h, h * .28), (w * .86, h * .8, h * .26), (w * .6, h * .48, h * .22), (w * (.42 + spets * .3), h * .32, h * .2), (w * spets, h * .22, h * .16)] if not bred else [(w, h, h * .28), (w * .95, h * .92, h * .26), (w * .84, h * .76, h * .22), (w * .74, h * .6, h * .2), (w * spets * .85, h * .4, h * .16)], farg, mat, rund=(0, .7), n=70)
    n = lambda q: (x0 + l * under * q * math.cos(g), 0, z0 - h * .30 + (uppat * l * q) - l * under * q * math.sin(g)); ror([n(q) for q in (-.14, .15, .5, .82, 1)], [(w * .94, h * .2, h * .52 * tjock), (w * .82, h * .18, h * .42 * tjock), (w * .56, h * .15, h * .27 * tjock), (w * (.38 + spets * .3), h * .13, h * .2), (w * spets * .95, h * .1, h * .14)], buk, mat, rund=(0, .7), n=70)
    if gap > 2: ror([(x0 - l * .1, 0, z0 - h * .12), (x0 + l * .5, 0, z0 - h * .2 - l * .25 * math.sin(g))], [(w * .8, h * .12, h * .12), (w * .3, h * .05, h * .05)], flat(inne), hud('mun', blank=.2), n=12)
    if tand:
        W = lambda q: w * (.93 - (.22 if bred else .48) * q) * .92
        for i in range(tand):
            q = .06 + .9 * i / (tand - 1); X, _, Z = u(q)
            for s in (-1, 1): kon((X, s * W(q), Z - h * .16), (.1, s * .1, -1), tl * (1.25 if i % 3 == 0 else .85), tl * .22)
            if q * under < 1.01: X, _, Z = n(q); [kon((X + l * .02, s * W(q) * .92, Z + h * .08), (.1, s * .1, 1), tl * (1.1 if i % 3 == 1 else .8), tl * .2) for s in (-1, 1)]


def fiskodla(f, nos=1.0, under=1.0, smal=1.0, lang=1.0, rygg=1.0, stjart=1.0, oga_=1.0, flak=0, kontrast=0, oga=None):
    oga_ = oga or oga_; m = hud(blank=.34, knottra=.07, skala=40, coat=.3); mo = (lambda P, t, s, w: [(f[0], .9 * trappa(.05, .2, s))]) if kontrast else flackig(f[0], .35, .16)
    F = motfarg(f, mo); k = smal; X = lambda x: x * lang; nl = .25 * nos
    ror([(X(-1.0), 0, -.045), (X(-.9), 0, -.02), (X(-.74), 0, 0), (X(-.52), 0, .005), (X(-.3), 0, 0), (X(-.14), 0, 0), (-.03, 0, -.002), (.045, 0, -.006)], [(.007, .014, .014), (.012, .022, .022), (.03 * k, .042 * k, .042 * k), (.072 * k, .088 * k, .092 * k), (.095 * k, .112 * k, .118 * k), (.084 * k, .096 * k, .094 * k), (.058 * k, .062 * k, .054 * k), (.036 * k, .034 * k, .028 * k)], F, m, rund=(.5, .9), n=220, m=72)
    kaftar(.035, .002, nl, .031 * k, .042 * k, F, F, gap=5 if nos > .6 else 3, tand=round(18 * nos), tl=.011, under=under, mat=m, spets=.22)
    _oga((.012, -.043 * k, .012), .0215 * oga_ * min(1.1, k), f)
    fk = motfarg((f[0], morkna(f[0], 1.15), f[1]))
    if rygg: paddel((X(-.33), 0, .1 * k), (-.35, 0, 1), .13 * rygg, .12 * rygg, fk, m, normal=(0, 1, 0), svep=.55, tjock=.1, profil=[(0, 1.25), (.3, .95), (.65, .6), (.9, .3), (1, .12)])
    if stjart: h = .2 * stjart; [paddel((X(-.96), 0, -.03), (-.28, 0, s), h * (1 if s > 0 else 1.05), .085 * stjart ** .5, fk, m, normal=(0, 1, 0), svep=.55, tjock=.1, profil=[(0, 1.1), (.3, .95), (.65, .62), (.9, .3), (1, .1)]) for s in (1, -1)]
    else: pass
    for s in (-1, 1): paddel((-.13, s * .07 * k, -.045 * k), (-.25, s * .55, -.75), .19 * (1 + .25 * flak), .085, fk, m, normal=(-.1, s * .75, .55), svep=.6, tjock=.09); paddel((X(-.63), s * .045 * k, -.05 * k), (-.35, s * .5, -.7), .09 * (1 + .8 * flak), .045, fk, m, normal=(0, s * .75, .55), svep=.7, tjock=.1)
    return dict(hojd=10, vrid=8)


def _oga(p, r, f, iris=('#f0c860', '#a86a1c', '#2a1606'), slits=0, blick=(.1, -1, .14)):
    import verktyg; kula(A(p) + A((0, r * .25, 0)), r * 1.32, morkna(f[0], .62), hud(blank=.4)); verktyg.oga(p, r, iris, blick, slits=slits); return p
def bada_ogon(x, y, z, r, f, **k): _oga((x, -y, z), r, f, **k); kula((x, y, z), r, '#140c06', hud('oga', blank=.05, knottra=0, coat=1))


def svanodla(f, hals=.4, huvud=1.0, nos=1.0, flackar=0, lysande=0, F_=None, m_=None, saga=False):
    """plesiosaurier. hals = halsens del av hela längden"""
    m = m_ or hud(blank=.36, knottra=.1, skala=45, coat=.28); mo = flackig(ljusna(f[1], .5) if flackar else f[0], .5 if flackar else .4, .1); F0 = motfarg(f, mo); F = F_ or F0
    if lysande: F = lambda P, t, s, w: F0(P, t, s, w) + trappa(.55, .8, brus(P, .035, 9))[..., None] * lin('#3cc8e8') * .8
    kr = 1 - hals; b = kr * .34; x0 = 0; H = hals; r = .035 + .03 * (1 - hals); hw = .021 * huvud
    halsz = lambda q: .16 * hals * math.sin(q * 2.2) + .10 * hals * q
    P = [(-kr * 1.0, 0, -.02), (-kr * .8, 0, -.005), (-kr * .58, 0, 0), (-kr * .34, 0, 0), (-kr * .12, 0, .005), (.02, 0, .015)] + [(H * q, 0, halsz(q) + .012) for q in (.22, .45, .7, .9)] + [(H * .985, 0, halsz(.985) + .012)]
    R = [(.006, .006, .006), (.022, .024, .022), (b * .32, b * .24, b * .22), (b * .5, b * .34, b * .34), (b * .4, b * .3, b * .3), (r * 1.1, r * 1.1, r * 1.1)] + [(r * k,) * 3 for k in (.82, .66, .54, .46)] + [(hw * .75, hw * .75, hw * .7)]
    ror(P, R, F, m, n=260, m=64, rund=(.5, 1)); hx, hz = H * .99, halsz(.99) + .012; ror([(hx - .015, 0, hz), (hx + .02 * huvud, 0, hz + .003), (hx + .05 * huvud, 0, hz)], [(hw * .8, hw * .8, hw * .7), (hw * 1.12, hw * .95, hw * .7), (hw * .9, hw * .7, hw * .5)], F, m, n=60)
    kaftar(hx + .038 * huvud, hz - .002, .07 * huvud * nos, hw * .98, hw * .82, F, F, gap=9, tand=10, tl=.017 * huvud, mat=m, spets=.4); _oga((hx + .034 * huvud, -hw * .92, hz + hw * .42), .0062 * huvud ** .6 * 1.25, f)
    fk = motfarg((f[0], f[0], f[1]))
    for s in (-1, 1): paddel((-kr * .15, s * b * .36, -b * .12), (-.28, s * .75, -.55), .36 * kr ** .8, .095, fk, m, normal=(0, s * .5, .85), svep=.4, tjock=.09); paddel((-kr * .52, s * b * .3, -b * .12), (-.45, s * .72, -.5), .33 * kr ** .8, .09, fk, m, normal=(0, s * .5, .85), svep=.4, tjock=.09)
    return dict(hojd=16, vrid=12, saga=saga)


def mosasaur(f, huvud=1.0, nos=1.0, lang=1.0, kort=0, saga=False):
    m = hud(fjall=.3, blank=.32, knottra=.1, skala=120, coat=.4); F = motfarg(f, lambda P, t, s, w: [(f[0], .75 * trappa(.0, .35, np.sin(t * 58 + 2 * brus(P, .15, 4))) * trappa(-.15, .5, s))]); k = huvud; X = lambda x: x * lang
    ror([(X(-1.08), 0, -.09), (X(-.98), 0, -.05), (X(-.84), 0, -.01), (X(-.64), 0, .012), (X(-.42), 0, 0), (X(-.22), 0, 0), (-.06, 0, .004), (.02, 0, .006)], [(.004, .014, .012), (.009, .03, .024), (.018, .042, .034), (.038, .054, .048), (.066, .066, .068), (.068, .064, .066), (.05 * k, .047 * k, .045 * k), (.04 * k, .036 * k, .032 * k)], F, m, n=260, m=64, rund=(.6, .8))
    kaftar(.01, .004, .17 * k * nos * (.78 if kort else 1), .038 * k, .044 * k, F, F, gap=13, tand=13, tl=.021 * k, mat=m, spets=.42, tjock=1.25); _oga((.028, -.0375 * k, .02 * k), .0088 * k, f)
    fk = motfarg((f[0], f[0], f[1])); paddel((X(-1.03), 0, -.08), (-.55, 0, -.8), .15, .075, fk, m, normal=(0, 1, 0), svep=.5, tjock=.08); paddel((X(-.97), 0, -.035), (-.7, 0, .75), .11, .1, fk, m, normal=(0, 1, 0), svep=.5, tjock=.07, profil=[(0, 1.2), (.4, .8), (.8, .4), (1, .1)])
    for s in (-1, 1): paddel((-.13, s * .05, -.035), (-.35, s * .7, -.6), .15, .068, fk, m, normal=(0, s * .6, .8), svep=.55, tjock=.09); paddel((X(-.55), s * .035, -.035), (-.45, s * .65, -.6), .12, .055, fk, m, normal=(0, s * .6, .8), svep=.55, tjock=.09)
    return dict(hojd=13, vrid=12, saga=saga)


def langhals(f, hals=.3, svans=.4, lem='paddel', huvud=1.0, band=8, tander=0, hammare=0, tjock=1.0, kam=0, stel=0):
    """notosaurier, tanystropheus och andra långa ödlor"""
    m = hud(fjall=.35, blank=.4, knottra=.1, skala=130, coat=.3); F = motfarg(f, monsterband(band, morkna(f[0], .8), .8, .55) if band else flackig(f[0], .5, .09)); kr = 1 - hals - svans; r = .058 * tjock * (kr / .34) ** .5; H = hals; hw = .026 * huvud
    z = (lambda q: .02 * q + .06 * hals * q) if stel else (lambda q: .22 * hals * math.sin(q * 1.9)); rn = min(r * .55, .034 * tjock)
    P = [(-kr - svans, 0, .03), (-kr - svans * .7, 0, -.015), (-kr - svans * .35, 0, -.012), (-kr, 0, 0), (-kr * .55, 0, .004), (-kr * .1, 0, .002)] + ([(H * q, 0, z(q)) for q in ((.12, .35, .6, .85, .98) if H > .2 else (.4, .95))])
    R = [(.004, .005, .004), (.012, .02, .014), (.024 * tjock, .034 * tjock, .026 * tjock), (r * .72, r * .7, r * .7), (r, r * .88, r * .92), (r * .74, r * .74, r * .74)] + ([(rn * k,) * 3 for k in (1.0, .78, .66, .58, .56)] if H > .2 else [(rn * 1.1,) * 3, (rn * .9,) * 3])
    ror(P, R, F, m, n=260, m=56, rund=(.6, .9), form=(lambda t, a: .05 * np.cos(t * 90) * (np.sin(a) > .3)) if kam else None); hx, hz = H * (.98 if H > .2 else .95), z(.98); b = 1.7 if hammare else 1
    ror([(hx - .012, 0, hz), (hx + .022 * huvud, 0, hz + .004), (hx + .055 * huvud, 0, hz + .001)], [(hw * .75, hw * .72, hw * .62), (hw * 1.08, hw * .86, hw * .66), (hw * .86, hw * .6, hw * .5)], F, m, n=50)
    if hammare: ror([(hx + .05 * huvud, 0, hz - .004), (hx + .085 * huvud, 0, hz - .01)], [(hw * .8, hw * .5, hw * .5), (hw * 1.9, hw * .42, hw * .42)], F, m, n=30, rund=(0, .5)); [kon((hx + .098 * huvud, y * hw * 1.7, hz - .012 - hw * .2), (.3, 0, -1), .012, .0022) for y in L_(-1, 1, 21)]
    else: kaftar(hx + .042 * huvud, hz, .065 * huvud * (1.2 if tander == 2 else .9), hw * .9, hw * .72, F, F, gap=10 if tander else 3, tand=9 if tander else 0, tl=.014 * huvud * (1.3 if tander == 2 else 1), mat=m, spets=.45)
    _oga((hx + .03 * huvud, -hw * .93, hz + hw * .42), .0066 * huvud ** .5, f, slits=1)
    if kam: [kon((x, 0, np.interp(x, [p[0] for p in P[:6]], [p[2] + q[1] * .93 for p, q in zip(P[:6], R[:6])])), (-.3, 0, 1), .03, .011, morkna(f[0], .8)) for x in L_(-kr - svans * .75, -kr * .1, 34)]
    fk = motfarg((f[0], f[1], f[1]))
    for s in (-1, 1):
        for x, k in ((-kr * .14, 1.0), (-kr * .86, 1.05)):
            y = s * r * .62; q = .5 * kr ** .5 * k * (.8 if lem == 'fot' else .72)
            if lem == 'paddel': paddel((x, y, -r * .3), (-.4, s * .75, -.5), .26 * kr ** .5 * k, .062, fk, m, normal=(0, s * .5, .85), svep=.35, tjock=.12)
            else: g = .3 * kr ** .5 * k; ben([(x, y * .8, -r * .1), (x - .02, y + s * g * .32, -r * .35 - g * .06), (x + g * .18 * (1 if x > -kr / 2 else -1), y + s * g * .42, -r * .5 - g * .42)], [r * .34, r * .24, r * .15], fk, fot=1, tar=5, tl=.045 * kr ** .3)
    return dict(hojd=20 if lem == 'fot' else 16, vrid=10)


def krokodil(f, nos=1.0, smal=1.0, slat=0, tand=1.0, sim=0, bula=0, huvud=1.28):
    """krokodiler, fytosaurier och andra med långa käkar. smal = nosens bredd, bula = nostippens knöl"""
    m = hud(fjall=.8 * (1 - .7 * bool(slat)), blank=.45, knottra=.15, skala=75, coat=.35); F = motfarg(f, flackig(morkna(f[0], .7), .55, .08)); kn = 0 if slat == 1 else 1
    ror([(-.98, 0, -.03), (-.82, 0, -.028), (-.62, 0, -.014), (-.44, 0, 0), (-.26, 0, .002), (-.1, 0, 0), (0, 0, .004), (.045, 0, .008)], [(.004, .008, .006), (.012, .028, .018), (.028, .038, .03), (.062, .046, .048), (.078, .054, .06), (.058, .046, .048), (.046 * huvud, .036 * huvud, .036), (.044 * huvud, .031 * huvud, .029)], F, m, n=240, m=64, rund=(.5, .7), exp=2.3)
    u = huvud; l = .21 * nos * u ** .6; w = .04 * (.45 + .55 * smal) * u; kaftar(.035, .006, l, w, .034 * u ** .8, F, F, gap=11, tand=round(16 * nos), tl=.0145 * tand * u ** .5, mat=m, spets=.42 if smal > .7 else .3, tjock=1.0)
    if bula: kula((.035 + l * .97, 0, .016), .0165 * bula ** .3, F_kula(f), m, skal=(1.1, 1.1, .9))
    ror([(.015, 0, .018 * u), (.045, 0, .031 * u), (.08, 0, .021 * u)], [(.032 * u, .014, .012), (.037 * u, .0145, .012), (.024 * u, .009, .009)], F, m, n=30); _oga((.05, -.0305 * u, .033 * u), .0092, f, iris=('#f4d860', '#b08a1c', '#2a1c06'), slits=1)
    if kn:
        for i in range(34):      # ryggplåtarna
            q = i / 33; x = -.06 - .84 * q; r = np.interp(x, [-.9, -.82, -.62, -.44, -.26, -.06], [.02, .028, .038, .044, .05, .04]); z = np.interp(x, [-.98, -.82, -.62, -.44, -.26, 0], [-.03, -.028, -.014, 0, .002, .004]) + r
            for y in ((-.6, -.2, .2, .6) if q < .5 else (-.25, .25) if q < .72 else (0,)): kon((x, y * .055, z - .004 - abs(y) * .018), (-.5, y * .5, 1), .017 if q < .5 else .024, .0085, morkna(f[0], .85), m)
    fk = motfarg((f[0], f[1], f[1]))
    for s in (-1, 1):
        for x, k in ((-.11, .9), (-.42, 1.1)):
            if sim: paddel((x, s * .04, -.025), (-.5, s * .7, -.4), .12 * k, .04, fk, m, normal=(0, s * .4, .9), svep=.3, tjock=.14)
            else: ben([(x, s * .045, -.012), (x - .02 * k, s * (.09 * k + .02), -.03), (x + .03 * (1 if x > -.3 else .2), s * (.105 * k + .02), -.03 - .062 * k)], [.024 * k, .018 * k, .011 * k], fk, fot=1, tar=4, tl=.032 * k)
    return dict(hojd=22, vrid=10)
def F_kula(f): return lambda N: mix(f[1], f[0], trappa(-.3, .7, N[..., 2]))


def havskrokodil(f, nos=1.0):
    m = hud(blank=.3, knottra=.06, skala=50, coat=.5); F = motfarg(f, flackig(f[0], .4, .1)); ror([(-1.02, 0, -.1), (-.92, 0, -.05), (-.78, 0, -.008), (-.56, 0, .004), (-.3, 0, 0), (-.12, 0, 0), (0, 0, .004), (.04, 0, .006)], [(.004, .008, .008), (.008, .02, .02), (.018, .032, .028), (.044, .046, .046), (.062, .054, .058), (.048, .044, .045), (.04, .035, .034), (.034, .028, .026)], F, m, n=240, m=64)
    kaftar(.03, .004, .2 * nos, .032, .033, F, F, gap=9, tand=16, tl=.013, mat=m, spets=.28); _oga((.045, -.0335, .018), .0095, f); fk = motfarg((f[0], f[0], f[1]))
    paddel((-.985, 0, -.085), (-.5, 0, -.8), .12, .06, fk, m, normal=(0, 1, 0), svep=.4, tjock=.08); paddel((-.93, 0, -.04), (-.6, 0, .85), .1, .07, fk, m, normal=(0, 1, 0), svep=.5, tjock=.08)
    for s in (-1, 1): paddel((-.1, s * .042, -.03), (-.4, s * .7, -.55), .09, .045, fk, m, normal=(0, s * .5, .85), svep=.5, tjock=.1); paddel((-.5, s * .035, -.03), (-.6, s * .65, -.5), .15, .052, fk, m, normal=(0, s * .5, .85), svep=.4, tjock=.1)
    return dict(hojd=12, vrid=10)


def groddjur(f, huvud=1.4, bred=1.0, galar=0, lang=1.0, lem=1.0, prickar=0):
    """stora groddjur med platta huvuden (Mastodonsaurus, Gerrothorax)"""
    m = hud(blank=.32, knottra=.3, skala=60, coat=.35, genom=.08); F = motfarg(f, flackig(ljusna(f[1], .4) if prickar else morkna(f[0], .7), .6, .055 if prickar else .1)); h = huvud * .17; b = bred; X = lambda x: x * lang
    ror([(X(-.82), 0, -.01), (X(-.66), 0, -.008), (X(-.46), 0, 0), (X(-.26), 0, 0), (X(-.08), 0, 0), (0, 0, 0)], [(.004, .012, .01), (.012, .036, .026), (.04, .044, .036), (.085 * b, .05, .045), (.082 * b, .048, .042), (.07 * b, .042, .036)], F, m, n=200, m=64)
    hw = h * .62 * b; ror([(-.03, 0, .002), (.03, 0, .006), (h * .45, 0, .006), (h * .85, 0, .002), (h * 1.22, 0, -.004)], [(hw * .82, .042, .016), (hw, .046, .016), (hw * .93, .042, .014), (hw * .7, .031, .012), (hw * .3, .018, .01)], F, m, n=110, m=72, rund=(.3, .8), exp=2.4)
    g = .06; ror([(-.02, 0, -.018), (.03, 0, -.022), (h * .45, 0, -.03), (h * .85, 0, -.038), (h * 1.18, 0, -.045)], [(hw * .8, .008, .02), (hw * .98, .008, .022), (hw * .92, .008, .02), (hw * .68, .007, .015), (hw * .28, .006, .01)], motfarg((f[1], f[2], f[2])), m, n=110, m=72, rund=(.3, .8), exp=2.4)
    for i in range(22):
        a = -1.25 + 2.5 * i / 21; X_ = .04 + h * 1.17 * math.cos(a) ** .8; Y = hw * .97 * math.sin(a); kon((X_, Y, -.012), (0, 0, -1), .013, .0032); kon((X_ - .004, Y * .97, -.03), (0, 0, 1), .01, .003)
    ze = .042; [_oga((h * .5, s * hw * .42, ze), .0125, f, blick=(.2, -.75, .7)) for s in (-1, 1)]
    if galar:
        for s in (-1, 1):
            for i in range(3): p = (-.03 - i * .022, s * (hw * .74 - i * .012), .012); [ror([p, A(p) + A((-.03 - .012 * j, s * (.045 + .004 * j), .02 * (j - 1))), A(p) + A((-.075 - .01 * j, s * (.07 + .008 * j), .024 * (j - 1)))], [.006, .0055, .0015], flat('#d0483c'), hud(blank=.25, genom=.3), n=20, m=10) for j in range(3)]
    fk = motfarg((f[0], f[1], f[1]))
    for s in (-1, 1):
        for x, k in ((X(-.07), .85), (X(-.42), 1.0)): k *= lem; ben([(x, s * .06 * b, -.008), (x - .025, s * (.06 * b + .055 * k), -.018), (x + .02, s * (.065 * b + .085 * k), -.052)], [.021 * k ** .5, .016 * k ** .5, .01 * k ** .5], fk, fot=1, tar=4, tl=.03 * k)
    return dict(hojd=30, vrid=12)


def salamander(f, galar=1, stor=0):
    m = hud(blank=.3, knottra=.2, skala=60, coat=.4, genom=.1); F = motfarg(f, flackig(morkna(f[0], .7), .55, .07)); ror([(-.62, 0, -.004), (-.5, 0, -.004), (-.34, 0, 0), (-.18, 0, 0), (-.05, 0, 0), (0, 0, .002)], [(.003, .012, .01), (.009, .032, .024), (.026, .03, .024), (.04, .032, .028), (.036, .03, .026), (.032, .026, .022)], F, m, n=180, m=56)
    ror([(-.01, 0, 0), (.04, 0, .003), (.085, 0, .001), (.115, 0, -.003)], [(.034, .028, .022), (.05, .031, .022), (.044, .024, .018), (.022, .013, .012)], F, m, n=70, m=56, rund=(.4, .8)); ror([(.02, 0, -.013), (.118, 0, -.009)], [(.046, .002, .004), (.022, .002, .003)], flat(morkna(f[0], .4)), m, n=20, exp=2.4); [_oga((.075, s * .032, .021), .0085, f, blick=(.25, -.8, .55)) for s in (-1, 1)]
    if galar:
        for s in (-1, 1):
            for i in range(3):
                p = A((-.004 - i * .013, s * .034, .012 - i * .003)); e = p + A((-.06 - i * .012, s * .035, .03 - .022 * i)); ror([p, (p + e) / 2 + A((0, s * .01, .008)), e], [.005, .004, .0014], flat('#c8403c'), hud(blank=.25, genom=.3), n=20, m=10)
                for j in range(9): q = .15 + .1 * j; c = p + (e - p) * q; [kon(c, (-.2, s * .3, v), .017 * (1 - q * .5), .0014, '#e0685c') for v in (-1, 1)]
    fk = motfarg((f[0], f[1], f[1]))
    for s in (-1, 1):
        for x in (-.05, -.3): k = 1 + .25 * stor; ben([(x, s * .03, -.008), (x - .012, s * .062 * k, -.012), (x + .018, s * .078 * k, -.038)], [.012 * k, .0095 * k, .0062 * k], fk, fot=1, tar=4 if stor < 1 else 7, tl=.022 * k)
    return dict(hojd=28, vrid=12)


def bumerang(f):
    m = hud(blank=.25, knottra=.15, skala=60, coat=.6); F = motfarg(f, flackig(morkna(f[0], .7), .55, .08)); ror([(-.6, 0, -.004), (-.46, 0, 0), (-.28, 0, 0), (-.1, 0, 0), (0, 0, 0)], [(.004, .01, .008), (.02, .024, .018), (.055, .03, .026), (.05, .03, .026), (.045, .026, .022)], F, m, n=160)
    for s in (-1, 1): ror([(.1, 0, .002), (.075, s * .06, .002), (.01, s * .13, .0), (-.07, s * .185, -.004), (-.13, s * .2, -.01)], [(.04, .028, .02), (.052, .026, .018), (.045, .02, .014), (.028, .014, .01), (.008, .006, .005)], F, m, upp=(0, 0, 1), n=90, rund=(.5, .8)); _oga((.105, s * .03, .025), .0085, f, blick=(.25, -.75, .6))
    ror([(.12, -.045, -.008), (.142, 0, -.008), (.12, .045, -.008)], [.003] * 3, flat(morkna(f[0], .35)), m, n=20, m=10); fk = motfarg((f[0], f[1], f[1]))
    for s in (-1, 1):
        for x in (-.09, -.3): ben([(x, s * .045, -.008), (x - .015, s * .085, -.012), (x + .012, s * .1, -.034)], [.013, .01, .0065], fk, fot=1, tar=4, tl=.022)
    return dict(hojd=42, vrid=12)


def tiktaalik(f):
    m = hud(fjall=.7, blank=.35, knottra=.12, skala=110, coat=.4); F = motfarg(f, flackig(morkna(f[0], .7), .55, .08)); ror([(-.78, 0, -.004), (-.62, 0, 0), (-.42, 0, 0), (-.2, 0, 0), (-.05, 0, 0), (.0, 0, .002)], [(.004, .012, .01), (.02, .03, .024), (.05, .04, .034), (.064, .044, .04), (.058, .04, .036), (.05, .034, .03)], F, m, n=220, m=60)
    ror([(-.01, 0, .002), (.05, 0, .006), (.12, 0, .003), (.19, 0, -.004)], [(.05, .032, .022), (.066, .036, .022), (.052, .026, .018), (.02, .012, .011)], F, m, n=90, m=60, rund=(.4, .8), exp=2.3); ror([(.03, 0, -.014), (.192, 0, -.01)], [(.062, .002, .004), (.021, .002, .003)], flat(morkna(f[0], .4)), m, n=20, exp=2.4)
    [_oga((.085, s * .022, .036), .0095, f, blick=(.2, -.7, .7)) for s in (-1, 1)]; fk = motfarg((f[0], f[1], f[1])); g = motfarg((morkna(f[0], 1.1), ljusna(f[1], .1), f[1]), lambda P, t, s, w: [(morkna(f[0], .7), .5 * trappa(.2, .8, np.cos(w * 26)) * trappa(.3, .6, t))])
    for s in (-1, 1): ror([(-.09, s * .05, -.012), (-.1, s * .1, -.025), (-.085, s * .135, -.042)], [.026, .022, .016], fk, m, n=40, m=24); paddel((-.088, s * .125, -.04), (.15, s * .8, -.35), .1, .11, g, m, normal=(0, s * .35, .9), svep=.35, tjock=.05, profil=[(0, .4), (.4, .85), (.8, 1), (1, .7)]); paddel((-.5, s * .035, -.015), (-.5, s * .8, -.3), .11, .06, g, m, normal=(0, s * .35, .9), svep=.35, tjock=.07)
    paddel((-.7, 0, .006), (-.75, 0, .6), .13, .11, g, m, normal=(0, 1, 0), svep=.3, tjock=.05); paddel((-.7, 0, -.006), (-.75, 0, -.5), .1, .09, g, m, normal=(0, 1, 0), svep=.3, tjock=.05); return dict(hojd=26, vrid=12)


def skoldpadda(f, skal=None, lem='sim', hals=1.0, platt=1.0, bredskal=1.0, stor=0, nabb=0, snabel=0, ruta=0):
    """sköldpaddor: skal med plåtar, simfötter eller fötter"""
    m = hud(fjall=.4, blank=.4, knottra=.12, skala=110, coat=.3); F = motfarg(f, flackig(morkna(f[0], .75), .6, .05)); sk = [lin(c) for c in skal]; nx, ny = 150, 130; u = L_(0, 1, nx)[:, None]; v = L_(-1, 1, ny)[None]
    x = .2 - .46 * u; kon_ = np.sin(np.pi * np.clip(u, 0, 1) ** .82) ** .62 * (1 - .12 * u); Y = .185 * bredskal * kon_ * v; r = np.clip(np.sqrt(np.clip(1 - v ** 2, 0, 1)), 0, 1); Z = .105 * platt * kon_ ** .8 * r ** .8 * (1 - .15 * (u - .45) ** 2)
    cent = []      # plåtarna: mitten, sidorna och kanten
    for i in range(5): cent.append((.155 - i * .083, 0))
    for i in range(4): cent += [(.112 - i * .085, s * .098 * bredskal) for s in (-1, 1)]
    for i in range(24): a = 2 * math.pi * (i + .5) / 24; cent.append((-.03 + .245 * math.cos(a), .2 * bredskal * math.sin(a) * (1 if math.cos(a) > -.3 else .92)))
    D = np.sort(np.stack([np.hypot(x - cx, (Y - cy) / 1.0) for cx, cy in cent]), 0); sp = D[1] - D[0]; ran = trappa(0, .011, sp); Z = Z - .0045 * (1 - ran); tn = np.broadcast_to(D[0], Y.shape); ring = .5 + .5 * np.cos(tn * 520); V = np.stack([np.broadcast_to(x, Y.shape), Y, Z + (.012 * trappa(.75, 1, abs(v)) * 0)], -1); c = sk[1] + (sk[2] - sk[1]) * (trappa(.03, .0, tn) * .8)[..., None]; c = c + (sk[0] - c) * (.35 * ring * trappa(.01, .04, tn) + .5 * trappa(.0, .8, abs(np.broadcast_to(v, Y.shape))) * .4 + .25 * trappa(.2, .6, molnbrus(V, .06, 8)))[..., None]; c = c * (.35 + .65 * ran)[..., None]
    nat(V, c, hud(blank=.28 if not stor else .45, knottra=.12, skala=70, coat=.5), sluten=False); W = V.copy(); W[..., 2] = -.032 * kon_ * r ** .5; nat(W[:, ::-1], np.broadcast_to(lin(f[2]), W.shape), m, sluten=False)
    th = L_(0, 2 * math.pi, 120); i = L_(0, 1, 60); kant = np.r_[V[:, 0], V[::-1, -1]]; ror(kant[::6], [(.0075, .006, .006)] * len(kant[::6]), lambda P, t, s, w: np.broadcast_to(sk[1] * .8, P.shape), m, n=200, m=12, rund=(0, 0))
    h = .085 * hals; hz = .02 + .03 * (hals - 1); ror([(.14, 0, .008), (.2, 0, .01 + hz * .4), (.2 + h, 0, hz)], [(.04, .03, .026), (.028, .025, .022), (.026, .024, .021)], F, m, n=60); X0 = .2 + h
    ror([(X0 - .015, 0, hz), (X0 + .03, 0, hz + .006), (X0 + .075, 0, hz), (X0 + .108, 0, hz - .008)], [(.026, .025, .02), (.036, .034, .024), (.03, .026, .02), (.013, .013, .014)], F, m, n=80, m=48, rund=(.5, .7)); ror([(X0 + .03, 0, hz - .013), (X0 + .113, 0, hz - .011)], [(.0345, .0018, .003), (.0125, .002, .003)], flat(morkna(f[0], .4)), m, n=16); [_oga((X0 + .058, s * .0275, hz + .0135), .0082, f) for s in (-1, 1)]
    if nabb: kon((X0 + .1, 0, hz - .002), (.75, 0, -.7), .034, .013, '#c8b88a')
    if snabel: ror([(X0 + .09, 0, hz - .006), (X0 + .2, 0, hz - .012)], [(.017, .014, .013), (.0115, .0105, .0105)], F, m, n=30, rund=(.3, 0)); ror([(X0 + .192, 0, hz - .0115), (X0 + .203, 0, hz - .0122)], [.0088, .0088], flat('#1c0c0c'), m, n=6, rund=(0, .1))
    fk = motfarg((f[0], f[1], f[1]), lambda P, t, s, w: [(morkna(f[0], .7), .75 * trappa(.1, .35, brus(P, .022, 6)))])
    for s in (-1, 1):
        if lem == 'sim': paddel((.12, s * .13 * bredskal, -.005), (.12, s * .9, -.32), .3, .1, fk, m, normal=(0, s * .3, .95), svep=.55, tjock=.09, profil=[(0, .6), (.2, .85), (.45, 1), (.75, .66), (1, .16)]); paddel((-.17, s * .1 * bredskal, -.01), (-.65, s * .65, -.25), .15, .08, fk, m, normal=(0, s * .25, .95), svep=.2, tjock=.1)
        else:
            for x, a in ((.11, .5), (-.15, -.55)): ben([(x, s * .1 * bredskal, -.008), (x + a * .06, s * .185 * bredskal, -.015), (x + a * .09, s * .225 * bredskal, -.042)], [.026, .021, .015], fk, fot=1, tar=5, tl=.032, mat=m)
    kon((-.255, 0, .0), (-1, 0, -.1), .07 if lem != 'sim' else .035, .014, f[1], m); return dict(hojd=32, vrid=14)


def val(f, lang=1.0, nos=1.0, smal=1.0, huvud=1.0, bete=0):
    """tidiga valar: Basilosaurus, Dorudon, Perucetus"""
    m = hud(blank=.34, knottra=.06, skala=34, coat=.3); F = motfarg(f, flackig(f[0], .35, .15)); k = smal; X = lambda x: x * lang; hu = huvud
    ror([(X(-.96), 0, .01), (X(-.84), 0, .012), (X(-.64), 0, .006), (X(-.4), 0, 0), (X(-.18), 0, 0), (-.04, 0, 0), (.03, 0, 0)], [(.012, .01, .01), (.02 * k, .028 * k, .026 * k), (.05 * k, .056 * k, .056 * k), (.08 * k, .084 * k, .088 * k), (.08 * k, .08 * k, .084 * k), (.058 * hu, .056 * hu, .054 * hu), (.046 * hu, .044 * hu, .038 * hu)], F, m, n=240, m=64)
    if nos > .3: kaftar(.018, .0, .17 * nos * hu ** .5, .04 * hu, .044 * hu, F, F, gap=8, tand=12, tl=.017 * hu, mat=m, spets=.36, tjock=1.1)
    else: ror([(.01, 0, 0), (.06, 0, -.008), (.085, 0, -.024)], [(.045, .043, .038), (.038, .034, .036), (.022, .02, .024)], F, m, n=40)
    if bete: kon((.075, -.018, -.034), (-.75, -.12, -.65), .2, .0105, '#ece0c0', boj=(-.2, 0, .1)); kon((.07, .018, -.034), (-.5, .12, -.85), .06, .009, '#ece0c0')
    _oga((.035, -.041 * hu, .004), .0062, f, iris=('#8a6a4a', '#4a3420', '#140c06')); fk = motfarg((f[0], f[0], f[1])); nk = 1 / max(1, lang) ** .3
    for s in (-1, 1): paddel((-.1, s * .055 * k, -.04 * k), (-.35, s * .7, -.6), .15, .07, fk, m, normal=(0, s * .6, .8), svep=.4, tjock=.1); paddel((X(-.94), 0, .01), (-.35, s * 1, 0), .15 * nk, .085 * nk, fk, m, normal=(0, 0, 1), svep=.5, tjock=.09)
    if lang > 1.4 or nos > 1.05: paddel((X(-.6), 0, .05 * k), (-.45, 0, .8), .045, .06, fk, m, normal=(0, 1, 0), svep=.5, tjock=.1)
    return dict(hojd=14, vrid=10)


def sengangare(f):
    m = hud('pals', blank=.8, knottra=.9, skala=190, coat=0); F = motfarg(f, flackig(f[0], .5, .05)); ror([(-.62, 0, -.04), (-.44, 0, -.01), (-.24, 0, .01), (-.02, 0, 0), (.1, 0, -.004), (.18, 0, 0)], [(.02, .02, .02), (.04, .045, .04), (.105, .11, .1), (.1, .095, .1), (.06, .058, .058), (.05, .048, .044)], F, m, n=160, form=lambda t, a: .012 * np.sin(a * 23 + t * 60))
    ror([(.16, 0, .002), (.23, 0, .004), (.31, 0, -.012), (.355, 0, -.024)], [(.05, .048, .042), (.05, .046, .042), (.032, .028, .028), (.022, .018, .02)], F, m, n=70); kula((.374, 0, -.018), .013, '#2a1c14', hud(blank=.2, coat=.8)); _oga((.27, -.04, .012), .0085, f, iris=('#6a4a2c', '#3a2614', '#100804')); ror([(.3, 0, -.036), (.36, 0, -.036)], [(.027, .001, .003), (.018, .001, .003)], flat('#2a1810'), m, n=10)
    for s in (-1, 1): kula((.2, s * .048, .03), .014, f[1], m)
    for s in (-1, 1):
        for P, R in (([(.04, s * .075, -.03), (.09, s * .13, -.1), (.17, s * .125, -.15)], (.04, .032, .024)), ([(-.3, s * .075, -.03), (-.36, s * .12, -.11), (-.44, s * .12, -.14)], (.05, .036, .026))):
            ror(P, R, F, m, n=50, m=28); e = A(P[-1]); d = norm(e - A(P[1])); [kon(e + A((0, (j - 1) * .014, -.004)), d + A((0, 0, -.4)), .075, .0068, '#d8c8a0', boj=(0, 0, -.35)) for j in range(3)]
    return dict(hojd=14, vrid=12)


def dykfagel(f):
    m = hud('fjader', blank=.6, knottra=.6, skala=150, coat=.1); F = motfarg(f, lambda P, t, s, w: [(f[0], .5 * trappa(.2, .7, brus(P, .02, 4)))], kant=(-.3, .05, .5)); ror([(-.42, 0, .01), (-.32, 0, .005), (-.14, 0, 0), (.02, 0, .005), (.1, 0, .03), (.15, 0, .085), (.17, 0, .15), (.2, 0, .2)], [(.008, .006, .006), (.03, .03, .03), (.072, .064, .07), (.055, .052, .055), (.032, .03, .03), (.023, .022, .022), (.02, .019, .019), (.021, .021, .02)], F, m, n=220, upp=[(0, 0, 1)] * 4 + [(-.6, 0, .8)] * 4)
    ror([(.19, 0, .205), (.225, 0, .212), (.255, 0, .206)], [(.02, .021, .019), (.0235, .021, .019), (.013, .011, .011)], F, m, n=40); g = motfarg(('#3a3834', '#8a8478', '#c8c0a8')); kaftar(.245, .206, .105, .0105, .0135, g, g, gap=10, tand=16, tl=.0062, spets=.2); _oga((.23, -.0215, .217), .0062, f, iris=('#e85a2c', '#8a240c', '#1c0804'))
    for s in (-1, 1):
        ror([(-.24, s * .045, -.03), (-.3, s * .085, -.07), (-.36, s * .095, -.1)], [.024, .012, .008], F, m, n=30, m=16)
        for j in range(4): d = norm((-.5 + .22 * j, s * .35, -.75)); paddel(A((-.36, s * .095, -.1)), d, .085, .03, flat('#c87c2c'), hud(blank=.4), normal=(.8, s * .3, .1), svep=.1, tjock=.1)
    return dict(hojd=10, vrid=12)


def flygodla(f, kam=None, svans=0):
    """flygödla med utfällda vingar, snett uppifrån"""
    m = hud(blank=.5, knottra=.25, skala=110, coat=.1); F = motfarg(f, flackig(f[0], .4, .05)); ror([(-.17, 0, 0), (-.08, 0, .002), (.03, 0, .006), (.1, 0, .02), (.17, 0, .035), (.21, 0, .038)], [(.008, .008, .008), (.024, .022, .022), (.032, .03, .03), (.017, .016, .016), (.013, .013, .013), (.018, .019, .017)], F, m, n=120)
    kaftar(.205, .037, .21 if kam else .13, .0165, .0195, F, F, gap=9, tand=16, tl=.012, spets=.3); _oga((.216, -.0165, .046), .0055, f)
    if kam: kb = motfarg((kam, kam, ljusna(kam, .4))); paddel((.355, 0, .042), (.1, 0, 1), .034, .1, kb, m, normal=(0, 1, 0), svep=-.2, tjock=.05, profil=[(0, 1), (.5, .75), (1, .3)]); paddel((.36, 0, .012), (.1, 0, -1), .026, .07, kb, m, normal=(0, 1, 0), svep=-.2, tjock=.05, profil=[(0, 1), (.5, .75), (1, .3)])
    if svans: ror([(-.16, 0, 0), (-.42, 0, .015)], [.0065, .003], F, m, n=30, m=12); paddel((-.41, 0, .015), (-1, 0, .06), .075, .05, F, m, normal=(0, 1, .2), svep=0, tjock=.05, profil=[(0, .1), (.45, 1), (1, .1)])
    vm = hud('vinge', blank=.5, knottra=.1, skala=60, coat=.05, genom=.35); hud_ = lambda P, t, s, w: mix(f[1], f[0], .55 * trappa(.1, .5, molnbrus(P, .08, 5)))
    for s in (-1, 1):
        a = A((.035, s * .03, .012)); el = A((.0, s * .13, .035)); ha = A((.075, s * .25, .05)); mi = A((.02, s * .43, .045)); sp = A((-.115, s * .62, .02)); ror([a, el, ha], [.0135, .0105, .0085], F, m, n=40, m=16); ror([ha, mi, sp], [.0085, .0058, .0016], F, m, n=50, m=14); [kon(ha, (.7, s * (.25 * j), -.2), .03, .0032, '#3a2c20') for j in range(3)]
        fr = np.concatenate([a + (el - a) * L_(0, 1, 18)[:, None], el + (ha - el) * L_(0, 1, 20)[1:, None], ha + (mi - ha) * L_(0, 1, 24)[1:, None] + A((0, 0, .006)) * np.sin(L_(0, math.pi, 24)[1:, None]), mi + (sp - mi) * L_(0, 1, 26)[1:, None]]); q = L_(0, 1, len(fr))[:, None]; bk = A((-.125, s * .025, -.004)) + (sp - A((-.125, s * .025, -.004))) * q + A((.062, 0, .006)) * np.sin(q * math.pi) ** .8; w = L_(0, 1, 26)[None, :, None]; V = fr[:, None] * (1 - w) + bk[:, None] * w + A((0, 0, .022)) * np.sin(w * math.pi) * np.sin(q * math.pi)[:, None] ** .5; C = hud_(V, 0, 0, 0) * (1 - .28 * trappa(.5, .95, np.cos(w[..., 0] * 60)))[..., None]; nat(V, C, vm, sluten=False)
        ror([(-.13, s * .02, -.002), (-.19, s * .045, -.012), (-.26, s * .05, -.012)], [.011, .0065, .004], F, m, n=24, m=12); [kon((-.26, s * .05, -.012), (-1, (j - 1) * .3, -.1), .03, .0028, '#3a2c20') for j in range(3)]
    return dict(hojd=48, vrid=10)


# ================= bläckfiskar med skal =================
def _huvud(p, rikt, r, f, armar=10, al=1.0, upp=(0, 0, 1), fro=1, hatt=None, ogon=1.0, lang2=0):
    """huvudet på en ammonit eller bläckfisk: ögon, armar, och eventuellt en huva"""
    R = np.random.default_rng(fro); d = norm(rikt); u = norm(A(upp) - (A(upp) @ d) * d); s = np.cross(d, u); m = hud(blank=.22, knottra=.12, skala=70, coat=.6, genom=.25); F = motfarg(f, flackig(morkna(f[0], .7), .6, r * .55)); p = A(p, float)
    ror([p - d * r * .7, p + d * r * .5, p + d * r * 1.1], [r * .95, r * .92, r * .55], F, m, upp=u, n=50)
    for i in range(armar):
        a = 2 * math.pi * (i + .5) / armar; o = u * math.sin(a) + s * math.cos(a); l = r * 3.4 * al * R.uniform(.8, 1.15) * (1.9 if lang2 and i in (0, armar // 2) else 1); b = p + d * r * .85 + o * r * .52; k = R.uniform(-.25, .25); w = R.uniform(.5, 1.0)
        P = [b, b + d * l * .3 + o * l * .13, b + d * l * .62 + o * l * .17 + u * l * k * .3, b + d * l * .88 + o * l * .08 + u * l * k * .75 - u * l * .1, b + d * l * w - o * l * .03 + u * l * k * 1.2 - u * l * .16]; ror(P, [r * .2, r * .165, r * .115, r * .066, r * .014], F, m, upp=u, n=50, m=16)
    if ogon: import verktyg; e = p + d * r * .12 + s * -np.sign(s[1] or 1) * r * .84 + u * r * .16; kula(e + A((0, r * .1, 0)), r * .42, morkna(f[1], .8), m); verktyg.oga(e + A((0, -r * .08, 0)), r * .32 * ogon, ('#f4e0a0', '#c8943c', '#3a2008'), (.1, -1, .1), pupill=.42)
    if hatt is not None: ror([p - d * r * .9 + u * r * .5, p + d * r * .1 + u * r * .95, p + d * r * .95 + u * r * .72], [(r * .8, r * .3, r * .3), (r * .85, r * .22, r * .3), (r * .35, r * .12, r * .15)], motfarg((hatt, hatt, f[1])), m, upp=u, n=40)


def _skalfarg(f, parlemor, strimmor, ribbor, varv):
    f0, f1, f2 = (lin(x) for x in f)
    def g(P, t, s, w):
        c = f1 + (f2 - f1) * trappa(.1, .7, molnbrus(P, .11, 2))[..., None] * .55; z = trappa(.15, .6, np.sin(t * varv * 6.283 * 5 + 1.6 * brus(P, .13, 3) + w * 1.2)); c = c + (f0 - c) * (.62 * z * (1 if strimmor or not parlemor else .35))[..., None]
        if parlemor:
            q = molnbrus(P, .16, 11) * 1.3 + t * varv * 1.1 + s * .35; reg = .5 + .5 * np.cos(6.283 * (q[..., None] * .5 + A((.0, .30, .62)))); reg = reg * .62 + reg.mean(-1, keepdims=True) * .38; c = c * .52 + reg ** 1.4 * .46 + .05
        return c * (.82 + .18 * trappa(-.9, .2, s))[..., None]
    return g


def ammonit(f, varv=3.4, ribbor=20, oppning=.5, snabb=.85, kol=0, taggar=0, knolar=0, parlemor=0, strimmor=0, krok=0, platt=1.0):
    """spiralskal. varv = antal varv, oppning = hur hög öppningen är mot radien, snabb = tjockt (1) eller platt (.6) skal, ribbor = revben per varv"""
    n = 90 + round(90 * varv); th = L_(0, 1, n) * varv * 2 * math.pi; W = 1 / (1 - oppning * .92); b = math.log(max(1.25, W) ** .82) / (2 * math.pi); r = np.exp(b * (th - th[-1])); h = r * oppning * .5; slut = math.radians(-22); a = slut + (th[-1] - th); c = r - h; P = np.stack([c * np.cos(a), 0 * a, c * np.sin(a)], 1); ut = np.stack([np.cos(a), 0 * a, np.sin(a)], 1)
    if krok:      # Scaphites: sista biten rätas ut och böjs tillbaka som en krok
        i0 = n - 34; q = L_(0, 1, 34); p0, d0 = P[i0], norm(P[i0] - P[i0 - 1]); u0 = ut[i0]; v = np.cumsum(np.r_[0, np.full(33, 1.0)]) / 33; ang = 2.9 * trappa(.3, 1, v); dirs = d0 * np.cos(ang)[:, None] + u0 * np.sin(ang)[:, None]; P[i0:] = p0 + np.cumsum(dirs, 0) * (h[i0] * 3.3 / 34); ut[i0:] = u0 * np.cos(ang)[:, None] - d0 * np.sin(ang)[:, None]; ut[i0:] *= 1; h[i0:] = h[i0] * (1 + .12 * np.sin(q * 3.1) - .12 * q)
    w = h * snabb * platt * 1.05; tR = (th / (2 * math.pi)); D = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; D /= D[-1]; rib = lambda t, a_: (.055 * (np.cos(np.interp(t, D, tR) * ribbor * 6.283) * (.45 + .55 * abs(np.cos(a_))) if ribbor else 0) + (.012 * np.cos(t * varv * 400) if strimmor else 0)) + (.10 * np.exp(-((a_ - math.pi / 2) / .13) ** 2) if kol else 0) + (.16 * np.maximum(0, np.cos(np.interp(t, D, tR) * 13 * 6.283)) ** 6 * (np.exp(-((a_ - .75) / .2) ** 2) + np.exp(-((a_ - 2.39) / .2) ** 2)) if knolar else 0)
    m = hud('skal', blank=.2 if parlemor else .3, knottra=.05, skala=60, coat=.8 if parlemor else .45); V = P; T = L_(0, 1, n); ror(P, np.stack([w, h, h * 1.05], 1), _skalfarg(f, parlemor, strimmor, ribbor, varv), m, upp=ut, tat=L_(0, 1, max(700, n * 3)), m=64, rund=(.5, 0), form=rib)
    if taggar:
        for i in range(round(9 * taggar * 1.6)): k = n - 8 - i * 9; [kon(P[k] + ut[k] * h[k] * .72 + A((0, s * w[k] * .72, 0)), ut[k] * .85 + A((0, s * .55, 0)), h[k] * .95, h[k] * .15, f[2]) for s in (-1, 1) if k > 20]
    e = P[-1]; d = norm(P[-1] - P[-3]); _huvud(e + d * h[-1] * .35, d + A((.35, 0, .12)), h[-1] * .74, (morkna(f[0], 1.2), ljusna(f[1], .15), ljusna(f[2], .3)), upp=ut[-1], hatt=f[0] if taggar else None, al=.95); return dict(hojd=9, vrid=16)


def rakhorn(f, band=14, krok=0, tjock=1.0, parlemor=0, zick=0):
    """raka skal: ortokoner och baculiter"""
    m = hud('skal', blank=.25, knottra=.05, skala=60, coat=.7); r = .075 * tjock; f0, f1, f2 = (lin(x) for x in f); FF = _skalfarg(f, 1, 0, 0, 6) if parlemor else None
    def F(P, t, s, w):
        if parlemor: return FF(P, t, s, w)
        q = t * band + (.22 * abs(((s * 1.5 + w) * 1.4) % 1 - .5) * 2 if zick else 0) + .1 * brus(P, .1, 4); c = f1 + (f2 - f1) * trappa(-.5, .3, -s)[..., None] * .6; return c + (f0 - c) * (.85 * trappa(.2, .55, np.sin(q * 6.283)) * trappa(-.9, .0, s))[..., None]
    if krok: a = L_(0, 1.55 * 2 * math.pi, 40); q = .022 + .078 * (a / a[-1]) ** 1.5; P = [(-1.0 - .02 + x, 0, z) for x, z in zip(q * np.sin(a + 2.94), .1 - q * np.cos(a + 2.94) - .02)]; P = [A(p) for p in P]; e = P[-1]; d = norm(P[-1] - P[-2]); P += [e + (A((1.0, 0, .0)) * k + d * (.12 * (1 - math.exp(-k * 6)))) for k in (.12, .3, .55, .8)]; R = [.004 + .02 * (i / 40) for i in range(40)] + [r * k for k in (.42, .56, .72, .86)]
    else: P = [(-1, 0, 0), (-.7, 0, 0), (-.35, 0, 0), (0, 0, 0)]; R = [.003, r * .32, r * .66, r]
    ror(P, R, F, m, n=420, m=64, rund=(.5, 0), form=(lambda t, a: .022 * np.cos(t * band * 6.283 * 2)) if not parlemor and not zick else None); e = A(P[-1]); _huvud(e + A((r * .3, 0, 0)), (1, 0, .02), r * .84, (morkna(f[0], 1.2), ljusna(f[1], .1), ljusna(f[2], .3)), al=1.15, hatt=f[0] if zick else None); return dict(hojd=9, vrid=18)


def belemnit(f, fena=1.0, armar=10, stor=0, kort=0):
    """bläckfiskar med inre skal"""
    m = hud(blank=.2, knottra=.08, skala=60, coat=.7, genom=.3); F = motfarg(f, lambda P, t, s, w: [(f[0], .75 * trappa(.35, .6, brus(P, .016, 5)) * trappa(-.8, .2, s))]); k = 1.4 if kort else 1; ror([(-.62, 0, 0), (-.5, 0, 0), (-.3, 0, 0), (-.1, 0, 0), (.0, 0, 0)], [(.004, .004, .004), (.028 * k, .028, .028), (.056 * k, .056, .056), (.066 * k, .066, .066), (.058 * k, .058, .058)], F, m, n=140)
    for s in (-1, 1): paddel((-.43 if fena < 2 else -.28, s * .03, .012), (-.12, s * 1, .12), .11 * fena ** .5, .16 * fena, motfarg((f[1], f[1], f[2])), m, normal=(0, -s * .15, 1), svep=.35, tjock=.03, profil=[(0, 1.1), (.4, 1), (.8, .6), (1, .2)])
    _huvud((.035, 0, 0), (1, 0, 0), .05, f, armar=armar, al=1.5 if armar > 2 else 1.9, ogon=1.15, lang2=armar == 10); return dict(hojd=20, vrid=14)


def _spiralrod(P, R, f, parlemor=0, ribbor=80):
    m = hud('skal', blank=.28, knottra=.05, skala=60, coat=.6); P = A(P); ror(P, R, _skalfarg(f, parlemor, 1, 0, 7), m, n=900, m=48, rund=(.5, 0), upp=(.1, .95, .3), form=lambda t, a: .05 * np.cos(t * ribbor * 6.283)); d = norm(P[-1] - P[-2]); _huvud(P[-1] + d * R[-1] * .4, d, R[-1] * .82, (morkna(f[0], 1.2), ljusna(f[1], .1), ljusna(f[2], .3)), al=1.0, upp=(-.2, 0, 1))
def knut(f):      # Nipponites: skalet slingrar sig som en serpentin runt sig självt
    t = L_(0, 1, 90); a = t * 3.1 * 2 * math.pi; r = .1 + .17 * t; b = np.sin(a * 2.0 + .4) * 1.15; P = np.stack([r * np.cos(a) * np.cos(b * .8), r * np.sin(b), r * np.sin(a) * np.cos(b * .8)], 1); P = np.r_[P, [P[-1] + (P[-1] - P[-2]) * 2.2 + A((.03, -.05, 0))]]; _spiralrod(P, [.012 + .05 * (i / 90) for i in range(91)], f, ribbor=70); return dict(hojd=10, vrid=0)
def skruv(f): t = L_(0, 1, 90); a = t * 4.2 * 2 * math.pi; r = .035 + .14 * t; P = np.stack([-.62 + .75 * t ** 1.15 + 0 * a, r * np.sin(a), r * np.cos(a)], 1); e = P[-1]; d = P[-1] - P[-2]; P = np.r_[P, [e + d * 2 + A((.03, 0, -.02)), e + d * 3 + A((.12, 0, -.05)), e + d * 3 + A((.2, 0, .02)), e + d * 3 + A((.215, 0, .1))]]; _spiralrod(P, list(.01 + .058 * t) + [.069, .07, .07, .07], f, ribbor=90); return dict(hojd=12, vrid=0)
def gem(f):      # Diplomoceras: ett jättelikt gem
    P = []; R = []
    for i, (l, z, dx) in enumerate(((.34, .0, 0), (.5, .1, .0), (.72, -.07, 0))): pass
    P = [(-.18, 0, .0), (.12, 0, .0), (.22, 0, .035), (.21, 0, .085), (.1, 0, .105), (-.2, 0, .1), (-.42, 0, .09), (-.52, 0, .02), (-.44, 0, -.075), (-.2, 0, -.1), (.12, 0, -.1), (.4, 0, -.095)]; _spiralrod(P, [.008 + .044 * i / 11 for i in range(12)], f, ribbor=120); return dict(hojd=10, vrid=10)


# ================= leddjur =================
def trilobit(f, ringar=11, pyg=.16, cef=.27, ogon=1.0, taggar=0, kindtagg=.4, antenner=1, knottra=0, slat=0, smal=1.0, bred=1.0, skaft=0, treudd=0, bagghorn=0):
    """trilobiter uppifrån. ringar = kroppens leder, cef och pyg = huvudets och stjärtsköldens del av längden, skaft = ögon på skaft"""
    nu, nv = 520, 200; u = L_(0, 1, nu)[:, None]; v = L_(-1, 1, nv)[None]; B = .33 * smal * bred; th0, th1 = cef, 1 - pyg
    halv = np.where(u < cef, np.sqrt(np.clip(1 - (1 - u / cef) ** 2, 0, 1)) * 1.02, np.where(u < th1, 1.0 - .2 * ((u - cef) / (th1 - cef)) ** 1.6, 0.8 * np.sqrt(np.clip(1 - ((u - th1) / pyg) ** 2, 0, 1)))); halv = np.maximum(halv, .004)
    ax = .34 - .1 * u; av = np.abs(v); axl = np.clip(1 - (v / ax) ** 2, 0, 1) ** .5; sid = np.where(av > ax, np.clip(1 - ((av - ax) / (1 - ax)) ** 2.2, 0, 1), 1)
    seg = np.clip((u - cef) / (th1 - cef), 0, 1) * ringar; fs = seg - np.floor(seg); i_th = (u >= cef) & (u <= th1); lut = fs - .18 * np.clip(av - ax, 0, 1); fas = lut - np.floor(lut); fara = np.exp(-((fas - .0) / .1) ** 2) + np.exp(-((fas - 1) / .1) ** 2); lopa = np.exp(-(((av - ax) / .035) ** 2))
    pv = np.clip((u - th1) / pyg, 0, 1); pr = np.exp(-(((pv * max(3, ringar * .5) + av * .7) % 1 - .5) / .16) ** 2) * (pv > 0) * (av > .12) * (1 - slat); glab = np.clip(1 - (((u - cef * .56) / (cef * .44)) ** 2 + (v / (ax * 1.15)) ** 2), 0, 1) ** .5 * (u < cef * 1.02)
    H = .1 * smal * (halv ** .7) * (sid * .72 + .0) + .052 * smal * axl * halv * np.where(u < cef * .16, trappa(0, cef * .16, u), 1) * (1 if not slat else .4) + .05 * glab * (1 - .7 * slat); fr = np.where(i_th, fara, 0) * (.018 if not slat else .012) + .018 * lopa * trappa(.02, .1, u) * (1 - .6 * slat) * (halv > .2) + pr * .009 + np.exp(-((u - cef) / .008) ** 2) * .014 + np.exp(-((u - th1) / .008) ** 2) * .012
    X = .5 - u * 1.0; Y = B * halv * v * (1 + (.05 * np.where(i_th, np.cos((fas - .5) * 6.283), 0)) * trappa(.8, 1, av)); X = X - .07 * smal * trappa(ax, 1, av) * np.where(u > cef, 1, .55 * u / cef); Z = H - fr; V = np.stack([np.broadcast_to(X, Y.shape), Y, Z], -1)
    if knottra: kn = trappa(.45, .8, brus(V, .017, 5)); V[..., 2] += .007 * kn * (sid > .2)
    f0, f1, f2 = (lin(x) for x in f); c = f1 + (f2 - f1) * (trappa(.3, .9, axl) * .45 + .3 * trappa(.1, .6, molnbrus(V, .1, 3)))[..., None]; c = c + (f0 - c) * np.clip(fr / .016 * .8 + .35 * trappa(.6, 1, av), 0, .92)[..., None]
    if knottra: c = c + (f2 - c) * (.5 * kn)[..., None]
    m = hud('kitin', blank=.24, knottra=.08, skala=90, coat=.7); nat(V, c, m, sluten=False); W = V.copy(); W[..., 2] = -.012; nat(W[:, ::-1], c * .3, m, sluten=False); kt = flat(f[1]); kd = f[1]
    xk = .5 - cef
    for s in (-1, 1):
        if kindtagg: ror([(xk + .1, s * B * .93, .012), (xk - .02, s * B * 1.04, .006), (xk - .1 - .35 * kindtagg, s * B * (1.0 + .12 * kindtagg), .0)], [.017, .0125, .0015], kt, m, n=40, m=14)
        if ogon and not skaft: ror([(xk + cef * .56, s * B * .48, .075 * smal), (xk + cef * .4, s * B * .56, .078 * smal), (xk + cef * .24, s * B * .54, .072 * smal)], [.012 * ogon, .021 * ogon, .012 * ogon], lambda P, t, sa, w: mix('#241408', '#9a6a34', trappa(.3, .8, brus(P, .007, 3))), hud('oga', blank=.08, knottra=0, coat=1), n=30, m=20)
        if skaft: ror([(xk + cef * .42, s * B * .42, .07), (xk + cef * .44, s * B * .5, .16), (xk + cef * .46, s * B * .54, .25)], [.014, .010, .009], kt, m, n=30, m=14); oga((xk + cef * .46, s * B * .54, .262), .021, ('#c89048', '#7a4a1c', '#1c0c04'), (.2, -.8, .5))
        if antenner: ror([(.47, s * .035, .02), (.6, s * .075, .03), (.74, s * .15, .03), (.86, s * .19, .015)], [.0062, .005, .0036, .0012], kt, m, n=50, m=10)
        n_ = ringar if taggar else 0
        for i in range(n_): x = xk - (i + .55) / ringar * (th1 - cef); b = B * (1 - .2 * (i / ringar) ** 1.6); l = (.05 + .11 * taggar * (.55 + .45 * i / ringar)); kon((x - .055 * smal, s * b * .96, .012), (-.85, s * .55, .05), l, .0095, kd, m, boj=(-.25, 0, 0))
        for i in range(3 if taggar > .3 else 0): kon((xk - (th1 - cef) - pyg * (.35 + .25 * i), s * B * (.68 - .2 * i), .01), (-1, s * (.35 - .1 * i), 0), .07 + .1 * taggar, .0095, kd, m)
        if not slat:
            for i in range(ringar): x = xk - (i + .5) / ringar * (th1 - cef) - .05; b = B * (1 - .2 * (i / ringar) ** 1.6); ror([(x, s * b * .8, -.012), (x + .012, s * b * 1.06, -.03), (x - .012, s * b * 1.16, -.055)], [.007, .0052, .0018], kt, m, n=18, m=8)
        if bagghorn: a = L_(0, 5.4, 30); q = .03 + .022 * a[::-1] / 5.4 * 1.6; ror([(xk + .03, s * .035, .1)] + [(xk - .02 - .02 * k + r_ * math.cos(b_ + .8), s * (.06 + .012 * k), .15 + r_ * math.sin(b_ + .8)) for k, (b_, r_) in enumerate(zip(a, q * 1.25)) if k % 2 == 0], [.016 - .0009 * k for k in range(16)], kt, m, n=90, m=14); kon((xk - .03, s * B * .4, .08), (-.5, s * .5, .8), .16, .009, kd, m, boj=(-.4, 0, 0))
    if treudd: ror([(.46, 0, .05), (.6, 0, .09), (.68, 0, .1)], [.012, .011, .012], kt, m, n=30, m=14); [ror([(.675, 0, .1), (.73, s * .07, .11), (.84, s * .085, .12)], [.011, .01, .002], kt, m, n=30, m=12) for s in (-1, 0, 1)]
    if taggar >= .7: [kon((xk - (i + .5) / ringar * (th1 - cef), 0, .13 * smal), (-.45, 0, 1), .06 + .05 * taggar, .0085, kd, m, boj=(-.4, 0, 0)) for i in range(ringar)]
    return dict(hojd=48 if not skaft and not bagghorn and not treudd else 36, vrid=22)


def havsskorpion(f, klo=0, sim=1, bred=1.0):
    """eurypterider: huvudsköld, tolv leder, svanstagg, ben, simpaddlar och kanske väldiga klor"""
    m = hud('kitin', blank=.28, knottra=.15, skala=80, coat=.6); F = motfarg(f, flackig(morkna(f[0], .7), .5, .04)); b = bred; f0, f1, f2 = (lin(x) for x in f)
    ror([(.0, 0, 0), (.05, 0, .004), (.13, 0, .004), (.19, 0, 0)], [(.085 * b, .034, .016), (.095 * b, .042, .018), (.09 * b, .036, .016), (.06 * b, .02, .012)], F, m, n=70, m=60, rund=(.2, .6), exp=2.7)
    x = 0; seg = [(.052, .098), (.052, .104), (.052, .104), (.05, .1), (.05, .092), (.05, .08), (.048, .066), (.048, .054), (.048, .045), (.048, .038), (.048, .033), (.05, .03)]
    for i, (l, w) in enumerate(seg):
        z = -.002 * i; k = w * b; ror([(x + .008, 0, z), (x - l * .5, 0, z + .001), (x - l, 0, z)], [(k * .97, .33 * w + .004, .014), (k * 1.03, .36 * w + .004, .015), (k * .93, .31 * w + .003, .013)], lambda P, t, s, w_, i=i: F(P, t, s, w_) * (1 - .5 * trappa(.75, 1, t))[..., None], m, n=24, m=52, rund=(.12, .12), exp=2.6); x -= l * .96
        if i in (4, 6, 8, 10): [kon((x + l * .2, s * k * .93, z), (-.8, s * .6, 0), .03, .007, f[1], m) for s in (-1, 1)]
    ror([(x + .01, 0, -.022), (x - .09, 0, -.012), (x - .2, 0, .02)], [(.02, .013, .01), (.0125, .009, .008), (.002, .002, .002)], F, m, n=40, m=20); fk = motfarg((f[0], f[1], f[1]))
    for s in (-1, 1):
        oga((.125, s * .062 * b, .03), .0165, ('#c8a050', '#6a4418', '#180c04'), (.2, -.7, .65), pupill=.3)
        for i, (px, a, l) in enumerate(((.15, .95, .13), (.115, .35, .17), (.08, -.1, .19), (.045, -.45, .2))):
            d = A((a, s * 1.0, 0)); d = norm(d); e1 = A((px, s * .08 * b, -.006)) + d * l * .5 + A((0, 0, .022)); e2 = e1 + norm(d + A((a * .3 - .1, 0, 0))) * l * .62 + A((0, 0, -.062)); ror([(px, s * .07 * b, -.006), e1, e2], [.0125, .0098, .0024], fk, m, n=50, m=14); [kon(e1 + (e2 - e1) * q, d * .3 + A((.5, 0, -.5)), .018, .003, f[1], m) for q in (.3, .55, .78)]
        if sim: p0 = A((.015, s * .085 * b, -.008)); e = p0 + A((-.045, s * .13, .008)); g = e + A((-.09, s * .075, -.012)); ror([p0, e, g], [.017, .0145, .015], fk, m, n=50, m=18); paddel(g, (-.75, s * .55, -.08), .12, .072, fk, m, normal=(0, 0, 1), svep=0, tjock=.09, profil=[(0, .4), (.35, .9), (.7, 1), (1, .55)])
        else: p0 = A((.015, s * .085 * b, -.008)); ror([p0, p0 + A((-.08, s * .12, .03)), p0 + A((-.2, s * .17, -.05))], [.016, .013, .003], fk, m, n=50, m=16)
        if klo:
            p = A((.19, s * .03, -.004)); e1 = p + A((.08, s * .06, .012)) * klo; e2 = e1 + A((.11, s * -.012, 0)) * klo; ror([p, e1, e2], [.012, .0115, .017 * klo], fk, m, n=50, m=16)
            for t_ in (-1, 1): q = [e2, e2 + A((.075, t_ * .034 + s * .0, 0)) * klo, e2 + A((.17, t_ * .013, 0)) * klo]; ror(q, [(.017 * klo, .012, .012), (.013 * klo, .0095, .0095), (.0025, .002, .002)], fk, m, n=50, m=18); [kon(q[0] + (q[2] - q[0]) * z + A((0, t_ * .022 * klo * math.sin(z * 3), 0)), (.1, -t_, 0), .02 * klo, .0042, f[2], m) for z in (.35, .52, .68, .84)]
        else: ror([(.18, s * .02, -.006), (.215, s * .028, -.004), (.24, s * .012, -.006)], [.008, .0075, .002], fk, m, n=20, m=12)
    return dict(hojd=50, vrid=16)


def dolksvans(f, taggar=0):
    m = hud('kitin', blank=.25, knottra=.1, skala=80, coat=.7); f0, f1, f2 = (lin(x) for x in f); nu, nv = 160, 180; r = L_(0, 1, nu)[:, None]; a = L_(-math.pi, math.pi, nv)[None]; k = np.where(np.cos(a) > 0, 1, 1); X = r * (.24 * np.cos(a)); X = np.where(X < 0, X * .62 - .0, X); Y = r * .235 * np.sin(a) * (1 - .0 * np.cos(a)); Z = .11 * np.sqrt(np.clip(1 - r ** 2.2, 0, 1)) * (1 - .25 * np.cos(a) * r) + .012 * np.exp(-(Y / .018) ** 2) * (1 - r) ** .3 + .012 * np.exp(-((abs(Y) - .11) / .014) ** 2) * (X < .12) * (r < .92)
    V = np.stack([X, Y, Z], -1); c = f1 + (f2 - f1) * (.6 * trappa(.0, .6, molnbrus(V, .1, 3)))[..., None]; c = c + (f0 - c) * (.7 * trappa(.75, 1, r) + .4 * np.exp(-((abs(Y) - .09) / .012) ** 2))[..., None]; nat(V, c, m); F = motfarg(f, flackig(f[0], .5, .05)); ror([(-.1, 0, .03), (-.18, 0, .032), (-.3, 0, .018), (-.35, 0, .008)], [(.15, .055, .02), (.16, .05, .02), (.09, .03, .014), (.03, .016, .01)], F, m, n=60, m=60, rund=(.2, .4), exp=2.3); ror([(-.33, 0, .012), (-.5, 0, .02), (-.72, 0, .045)], [(.016, .013, .01), (.0105, .0085, .008), (.0018, .0018, .0018)], F, m, n=40, m=16)
    for s in (-1, 1):
        oga((.055, s * .13, .066), .0145, ('#a8783c', '#5a3814', '#140a04'), (.1, -.8, .6), pupill=.3); ror([(-.02, s * .225, .006), (-.1, s * .232, .004), (-.2, s * .2, .002)], [.012, .009, .0015], F, m, n=30, m=12)
        for i in range(6): kon((-.16 - i * .03, s * (.155 - i * .02), .012), (-.55, s * .9, 0), (.05 + .03 * taggar) if taggar else .035, .0062, f[1], m)
    for i in range(4 if taggar else 0): kon((-.12 - i * .05, 0, .08 - i * .008), (-.5, 0, 1), .06, .008, f[1], m)
    return dict(hojd=42, vrid=18)


def krafta(f, raka=0, skold=0):
    """kräftor och räkor"""
    m = hud('kitin', blank=.25, knottra=.1, skala=90, coat=.7); F = motfarg(f, flackig(morkna(f[0], .75), .5, .035)); k = .72 if raka else 1; boj = .1 if raka else .02
    ror([(-.02, 0, .0), (.08, 0, .012), (.2, 0, .008), (.27, 0, .004)], [(.055 * k, .055, .04), (.06 * k, .062, .045), (.05 * k, .05, .038), (.025 * k, .024, .022)], F, m, n=80, m=48, rund=(.2, .6)); ror([(.25, 0, .03), (.36 + .1 * raka, 0, .05 + .02 * raka)], [(.012, .01, .008), (.002, .002, .002)], F, m, n=20, m=12); x, z = 0, 0
    if skold: ror([(-.04, 0, .02), (.1, 0, .03), (.24, 0, .015)], [(.07, .06, .04), (.085, .068, .05), (.05, .04, .035)], F, m, n=60)
    for i in range(6): a = boj * i ** 1.35; l = .062; q = (.053 - .005 * i) * k; ror([(x + .006, 0, z), (x - l * .5 * math.cos(a), 0, z - l * .5 * math.sin(a) + .002), (x - l * math.cos(a), 0, z - l * math.sin(a))], [(q * .98, q * .95, q * .7), (q * 1.05, q * 1.02, q * .75), (q * .92, q * .88, q * .65)], lambda P, t, s, w: F(P, t, s, w) * (1 - .45 * trappa(.72, 1, t))[..., None], m, n=20, m=40, rund=(.1, .1)); [ror([(x - .03, s * q * .7, z - q * .5), (x - .035, s * q * .8, z - q * .5 - .045), (x - .06, s * q * .8, z - q * .5 - .06)], [.007, .008, .002], F, m, n=16, m=10) for s in (-1, 1)]; x -= l * math.cos(a) * .95; z -= l * math.sin(a) * .95
    a = boj * 6 ** 1.35
    for s, b in ((-1, .55), (-1, .2), (0, 0), (1, .2), (1, .55)): paddel((x + .01, 0, z), (-math.cos(a), s * b * 1.4, -math.sin(a)), .11, .058, F, m, normal=(-math.sin(a), 0, math.cos(a)), svep=0, tjock=.07, bak=(0, 0, 1), profil=[(0, .4), (.45, 1), (.85, .9), (1, .5)])
    for s in (-1, 1):
        ror([(.24, s * .022, .03), (.275, s * .036, .042)], [.007, .008], F, m, n=8, m=12); oga((.283, s * .04, .045), .013, ('#5a4a3a', '#2a2018', '#0c0806'), (.3, -.9, .3), pupill=.4)
        l = 1.7 if raka else 1.15; ror([(.26, s * .015, .015), (.4, s * .05, .07), (.45 * l * .9, s * .1, .12), (.36 * l, s * .16, .17 + .05 * raka)], [.0055, .0042, .003, .001], F, m, n=60, m=8); ror([(.26, s * .012, .008), (.36, s * .03, .03), (.44, s * .05, .02)], [.004, .003, .001], F, m, n=30, m=8)
        for i in range(4): px = .17 - i * .045; e = A((px + .03 - i * .025, s * .135, -.005)); ror([(px, s * .035, -.03), e, e + A((.012 - i * .012, s * .035, -.085))], [.0085, .0068, .0016], F, m, n=40, m=10)
        if not raka: e = A((.27, s * .13, -.01)); w = A((.36, s * .11, .0)); ror([(.2, s * .04, -.025), e, w], [.012, .012, .015], F, m, n=40, m=14); ror([w, w + A((.06, s * .012, 0)), w + A((.13, s * -.008, 0))], [(.02, .013, .013), (.024, .015, .014), (.003, .003, .003)], F, m, n=40, m=20); ror([w + A((.05, s * -.012, .004)), w + A((.09, s * -.035, .004)), w + A((.128, s * -.018, .002))], [.011, .0085, .002], F, m, n=30, m=14)
        else: [ror([(.2 - i * .02, s * .025, -.03), (.29 + .02 * i, s * .06, -.05), (.4 - .03 * i, s * .05, -.03 - .03 * i)], [.007, .006, .0015], F, m, n=40, m=10) for i in range(3)]
    return dict(hojd=26, vrid=18)
def raka(f, skold=0): return krafta(f, raka=1, skold=skold)


def leddjur(f):      # Sidneyia
    m = hud('kitin', blank=.25, knottra=.1, skala=80, coat=.7); F = motfarg(f, flackig(morkna(f[0], .75), .5, .04)); ror([(.1, 0, 0), (.18, 0, .004), (.24, 0, 0)], [(.105, .036, .02), (.1, .036, .02), (.06, .02, .014)], F, m, n=40, m=56, rund=(.2, .6), exp=2.6); x = .1
    for i in range(12): w = np.interp(i, [0, 3, 8, 9, 11], [.115, .13, .095, .05, .042]); l = .048; ror([(x + .008, 0, 0), (x - l * .5, 0, .002), (x - l, 0, 0)], [(w * .96, .3 * w, .014), (w * 1.03, .33 * w, .015), (w * .95, .29 * w, .013)], lambda P, t, s, w_: F(P, t, s, w_) * (1 - .5 * trappa(.72, 1, t))[..., None], m, n=22, m=52, rund=(.1, .1), exp=2.6); [kon((x - l * .8, s * w * .97, 0), (-.8, s * .5, 0), .028, .008, f[1], m) for s in (-1, 1)] if i < 9 else 0; x -= l * .96
    for s in (-1, 1): paddel((x + .01, s * .015, 0), (-.7, s * .7, 0), .12, .075, F, m, normal=(0, 0, 1), svep=0, tjock=.06, profil=[(0, .4), (.4, 1), (.8, .9), (1, .5)]); ror([(.22, s * .04, 0), (.34, s * .1, .02), (.48, s * .17, .02), (.58, s * .18, .0)], [.0075, .006, .0045, .0015], F, m, n=50, m=10); oga((.2, s * .085, .02), .014, ('#8a6a3c', '#4a3014', '#140a04'), (.2, -.8, .5)); [ror([(.14 - i * .05, s * .09, -.01), (.15 - i * .055, s * .17, -.005), (.14 - i * .06, s * .21, -.05)], [.008, .0065, .0015], F, m, n=30, m=8) for i in range(8)]
    paddel((x + .01, 0, 0), (-1, 0, 0), .1, .06, F, m, normal=(0, 0, 1), svep=0, tjock=.07); return dict(hojd=48, vrid=18)


def marrella(f):
    m = hud('kitin', blank=.15, knottra=.05, skala=60, coat=.9); F = motfarg(f); G = lambda P, t, s, w: mix(f[2], f[1], .5 + .5 * np.sin(t * 22)) ; ror([(.12, 0, 0), (.16, 0, .004), (.2, 0, 0)], [.03, .036, .02], F, m, n=30)
    for s in (-1, 1): ror([(.17, s * .02, .01), (.16, s * .13, .03), (.02, s * .22, .03), (-.18, s * .24, .02), (-.36, s * .2, .0)], [.014, .017, .016, .011, .002], G, m, n=70, m=16); ror([(.14, s * .012, .025), (.06, s * .06, .085), (-.12, s * .085, .095), (-.34, s * .07, .05)], [.012, .013, .01, .002], G, m, n=60, m=16); ror([(.19, s * .012, 0), (.3, s * .06, .02), (.42, s * .15, .02), (.5, s * .24, .0)], [.006, .005, .0038, .001], F, m, n=60, m=8); oga((.18, s * .026, .012), .0085, ('#3a2c4a', '#1c1428', '#08040c'), (.2, -.9, .3))
    for i in range(22):
        x = .1 - i * .02; r = .022 * (1 - i / 26); ror([(x + .006, 0, 0), (x - .012, 0, 0)], [r, r * .9], F, m, n=6, m=20, rund=(.3, .3))
        for s in (-1, 1): l = .15 * (1 - i / 27); ror([(x, s * r * .7, -.006), (x + .01, s * l * .55, .012), (x - .015, s * l, -.045)], [.0045, .0036, .001], F, m, n=24, m=8); [ror([(x, s * r * .8, .004), (x - .02, s * l * .6, .02 + .004 * j), (x - .05 - .01 * j, s * l * .8, .012)], [.002, .0018, .0006], flat(f[2]), m, n=14, m=6) for j in range(2)]
    return dict(hojd=46, vrid=18)


def _flikar(n, x0, x1, bredd, langd, F, m, z=0, lut=-.35, r=.05):
    for i in range(n):
        q = i / (n - 1); x = x0 + (x1 - x0) * q; b = np.interp(q, [0, .25, .7, 1], [.72, 1, .8, .4]); w = r * np.interp(q, [0, .25, 1], [.9, 1, .35])
        for s in (-1, 1): paddel((x, s * w * .7, z), (lut * .8, s * 1, -.12), bredd * b, langd, F, m, normal=(.28, s * .1, 1), svep=.45, tjock=.045, profil=[(0, .95), (.35, 1), (.75, .6), (1, .15)], n=30)


def radiodont(f, skold=0, armar=1.0):
    """Anomalocaris och hans släktingar: fångstarmar, ögon på skaft, simflikar och stjärtfjädrar"""
    m = hud('kitin', blank=.2, knottra=.08, skala=70, coat=.7, genom=.12); F = motfarg(f, monsterband(26, morkna(f[0], .8), .45, .5)); FL = motfarg((f[1], f[1], f[2]), lambda P, t, s, w: [(f[0], .6 * trappa(.25, .85, t))]); k = .75 if skold else 1
    ror([(-.42 * k, 0, 0), (-.3 * k, 0, .002), (-.08, 0, .004), (.06, 0, .004), (.13, 0, 0)], [(.012, .01, .01), (.036, .026, .024), (.07, .044, .04), (.062, .042, .038), (.045, .032, .03)], F, m, n=120, m=52); _flikar(13 if not skold else 9, .05, -.36 * k, .19 * (1 if not skold else .7), .085, FL, m, r=.07)
    for j, a in enumerate((.35, .7, 1.05)):
        for s in (-1, 1): paddel((-.38 * k, s * .012, .008), (-math.cos(a), s * math.sin(a) * .55, math.sin(a)), .15 * (1 if not skold else .6), .055, FL, m, normal=(math.sin(a) * .7, s * -.4, math.cos(a)), svep=0, tjock=.05)
    if skold:
        f0, f1, f2 = (lin(x) for x in f); r = L_(0, 1, 90)[:, None]; a = L_(-math.pi, math.pi, 160)[None]; R0 = .25 * (1 + .28 * trappa(1.75, 2.45, abs(a)) - .22 * trappa(2.5, 3.1, abs(a))); X = .1 + r * R0 * np.cos(a) * .92; Y = r * R0 * np.sin(a); Z = np.broadcast_to(.035 + .085 * np.sqrt(np.clip(1 - r ** 2, 0, 1)), X.shape); V = np.stack([X, Y, Z], -1); c = f1 + (f2 - f1) * trappa(.2, .6, brus(V, .03, 4))[..., None] * .7; c = c + (f0 - c) * (.75 * trappa(.82, 1, r))[..., None]; nat(V, c, m); W = V.copy(); W[..., 2] = .03; nat(W[:, ::-1], c * .4, m); [oga((-.1, s * .13, .092), .024, ('#c8b060', '#6a5020', '#181004'), (0, -.7, .7), pupill=.35) for s in (-1, 1)]
    else:
        ror([(.1, 0, .03), (.15, 0, .026)], [(.034, .016, .01), (.022, .01, .008)], F, m, n=20)
        for s in (-1, 1): ror([(.1, s * .035, .02), (.115, s * .075, .04)], [.0135, .013], F, m, n=12, m=16); oga((.118, s * .088, .046), .027, ('#d8b860', '#8a5a1c', '#1c0e04'), (.2, -.85, .4), pupill=.35)
    for s in (-1, 1):
        n = 12; p = A((.13 if not skold else .2, s * .022, -.02)); a = -.05; seg = .032 * armar
        for i in range(n):
            q = i / n; d = A((math.cos(a), s * .05, math.sin(a))); e = p + d * seg; w = .0185 * armar ** .5 * (1 - .75 * q); ror([p, e], [w, w * .86], F, m, n=8, m=18, rund=(.35, .35)); kon((p + e) / 2 - A((0, 0, w * .7)), (.12 - .3 * math.sin(a), 0, -1), (.055 if i % 2 else .034) * armar * (1 - .5 * q), .0052, f[2], m); p = e; a -= .06 + .012 * i
    return dict(hojd=30, vrid=16)


def opabinia(f):
    m = hud('kitin', blank=.18, knottra=.06, skala=60, coat=.8, genom=.15); F = motfarg(f, monsterband(15, morkna(f[0], .8), .5, .5)); FL = motfarg((f[1], f[1], f[2])); ror([(-.4, 0, 0), (-.26, 0, 0), (-.04, 0, .004), (.1, 0, .006), (.14, 0, .004)], [(.016, .012, .012), (.04, .032, .028), (.055, .045, .038), (.048, .042, .034), (.034, .03, .026)], F, m, n=110); _flikar(14, .08, -.34, .1, .06, FL, m, r=.05)
    for j, a in enumerate((.5, .9, 1.25)): [paddel((-.37, s * .01, .005), (-math.cos(a), s * .4 * math.sin(a), math.sin(a)), .1, .045, FL, m, normal=(math.sin(a) * .8, s * -.35, math.cos(a)), svep=0, tjock=.05) for s in (-1, 1)]
    for x, y, z in ((.12, -.028, .055), (.12, .028, .055), (.085, -.034, .06), (.085, .034, .06), (.148, 0, .052)): ror([(x - .005, y * .6, .03), (x, y, z - .006)], [.009, .0085], F, m, n=8, m=14); oga((x + .002, y * 1.1, z + .004), .0145, ('#e8c060', '#8a5a1c', '#1c0e04'), (.35, -.85, .4), pupill=.4)
    P = [(.13, 0, -.008), (.2, 0, -.03), (.28, 0, -.045), (.36, 0, -.02), (.41, 0, .035)]; ror(P, [.0165, .015, .0145, .0145, .016], motfarg(f, monsterband(30, morkna(f[0], .7), .7, .5)), m, n=110, m=20, form=lambda t, a: .07 * np.cos(t * 200)); e = A(P[-1])
    for s in (-1, 1): q = [e, e + A((.025, 0, .022 + s * .022)), e + A((.065, 0, .035 + s * .012))]; ror(q, [.013, .0115, .002], F, m, n=24, m=14); [kon(q[0] + (q[2] - q[0]) * z + A((0, 0, s * .012)), (.2, 0, -s), .013, .0026, f[2], m) for z in (.35, .55, .75)]
    return dict(hojd=24, vrid=14)


def hallucigenia(f):
    m = hud(blank=.25, knottra=.12, skala=70, coat=.6, genom=.15); F = motfarg(f, monsterband(34, f[0], .4, .5)); ror([(-.4, 0, -.05), (-.3, 0, 0), (-.1, 0, .025), (.12, 0, .02), (.26, 0, .035), (.34, 0, .085), (.42, 0, .1)], [(.01,) * 3, (.022,) * 3, (.026,) * 3, (.025,) * 3, (.021,) * 3, (.02,) * 3, (.023,) * 3], F, m, n=200, m=32, form=lambda t, a: .06 * np.cos(t * 230), upp=(.02, 1, .02)); oga((.425, -.02, .11), .0055, ('#2a1a10', '#140c08', '#080402'), (.2, -1, .2)); kula((.443, 0, .095), .006, '#3a1810', m)
    for i in range(7): x = -.25 + i * .073; z = .025 + .02 * math.sin((x + .3) * 4); [kon((x, s * .012, z + .018), (-.12, s * .32, 1), .19, .0105, morkna(f[0], .7), hud('tand', blank=.25, knottra=.04), boj=(-.08, 0, 0)) for s in (-1, 1)]; [ror([(x + .01, s * .012, z - .015), (x + .014, s * .035, z - .09), (x + .005, s * .045, z - .17)], [.0088, .0072, .0048], F, m, n=36, m=14) or [kon((x + .005, s * .045, z - .17), (.55 * j, s * .2, -1), .024, .0026, '#2a1c14') for j in (-1, 1)] for s in (-1, 1)]
    for i in range(3): x = .27 + i * .045; [ror([(x, s * .012, .04 + .025 * i), (x + .04, s * .03, -.01 + .02 * i), (x + .055, s * .035, -.06 + .02 * i)], [.0045, .0036, .001], F, m, n=24, m=8) for s in (-1, 1)]
    return dict(hojd=14, vrid=18)


def tully(f):
    m = hud(blank=.18, knottra=.05, skala=50, coat=.8, genom=.2); F = motfarg(f, monsterband(24, morkna(f[0], .85), .4, .5)); ror([(-.42, 0, 0), (-.32, 0, 0), (-.12, 0, 0), (.06, 0, .002), (.14, 0, .004), (.17, 0, .004)], [(.01, .012, .012), (.026, .03, .028), (.052, .056, .052), (.044, .046, .042), (.026, .026, .024), (.02, .02, .018)], F, m, n=150); FL = motfarg((f[1], f[1], f[2]))
    for z, k in ((1, 1.0), (-1, .85)): paddel((-.37, 0, .006 * z), (-.75, 0, z), .16 * k, .13, FL, m, normal=(0, 1, 0), svep=.3, tjock=.03, profil=[(0, 1), (.35, 1), (.75, .7), (1, .3)])
    ror([(.04, -.12, .055), (.045, 0, .05), (.04, .12, .055)], [.0062, .0075, .0062], F, m, upp=(1, 0, .1), n=30, m=14); [oga((.04, s * .128, .057), .019, ('#c8d078', '#5a6a28', '#10140a'), (.2, -.9, .3)) for s in (-1, 1)]
    P = [(.16, 0, .003), (.24, 0, -.012), (.31, 0, -.05), (.375, 0, -.055), (.43, 0, -.02)]; ror(P, [.013, .0105, .0095, .009, .0105], F, m, n=70, m=16); e = A(P[-1])
    for s in (-1, 1): q = [e, e + A((.03, 0, .02 + s * .016)), e + A((.075, 0, .022 + s * .004))]; ror(q, [.0085, .0085, .002], F, m, n=24, m=14); [kon(q[0] + (q[2] - q[0]) * z + A((0, 0, s * .007)), (.2, 0, -s), .0105, .0022, '#fff8e4', m) for z in (.3, .5, .7, .88)]
    return dict(hojd=16, vrid=16)
