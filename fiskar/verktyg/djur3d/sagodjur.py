"""Urtidens tio sagofiskar och de bossar som inte är vanliga arter. Samma verktyg som former3d.py. Kroppen är täckande, allt som byggs med fena() blir en aning genomskinligt (se foto i verktyg.py)."""
from verktyg import *
from former3d import *
from former3d import _oga, _huvud, _skalfarg
ELD = ('#e83404', '#ff8a14', '#ffd860')
def sprickor(n, skala, fro=1, dim=(1, 1, 1)):
    """avståndet till närmaste spricka i sten: 0 i sprickan"""
    from scipy.spatial import cKDTree; T = cKDTree(np.random.default_rng(fro).uniform(-1.2, 1.2, (n, 3)) * A(dim)); return lambda P: (lambda d: (d[..., 1] - d[..., 0]) / skala)(T.query(P.reshape(-1, 3), 2)[0].reshape(*P.shape[:-1], 2))
def lava(f, skala=.05, n=2600, bred=.22, styrka=1.0, fro=1, dim=(1, .35, .5)):
    """mörk sten med glödande sprickor"""
    S = sprickor(n, skala, fro, dim); f = [lin(c) for c in f]; e = [lin(c) for c in ELD]
    def g(P, t, s, w):
        d = S(P) + .10 * brus(P, .03, 6); k = trappa(bred, bred * .25, d) * trappa(-.5, .4, molnbrus(P, .16, 12) + .35); c = f[1] + (f[0] - f[1]) * trappa(-.4, .5, molnbrus(P, .05, 3))[..., None]; c = c + (f[2] - c) * (.4 * trappa(.55, .9, brus(P, .02, 4)))[..., None]; h = e[0] + (e[1] - e[0]) * trappa(.3, .8, k)[..., None]; h = h + (e[2] - h) * trappa(.85, 1, k)[..., None]; q = trappa(.0, .35, k); return lys(c + (h - c) * q[..., None], .62 * q * styrka)
    return g
def eldfarg(tv=0): e = [lin(c) for c in ELD]; return lambda P, t, s, w: lys((e[2] + (e[1] - e[2]) * trappa(.0, .35, t)[..., None] + (e[0] - e[1]) * trappa(.3, .85, t)[..., None]) * .8, .75 - .4 * t)
def fiskkropp(F, m, h=.15, b=.085, nos=.5, svans=-.55, stjartrot=.024, puckel=0, ned=1.0, exp=2.0, form=None, gap=0, mitt=.02, F2=None, n=260):
    """en fisk: rund kropp från stjärtroten (svans) till nosen (nos)"""
    l = nos - svans; X = lambda q: svans + l * q; ror([(X(0), 0, 0), (X(.14), 0, 0), (X(.38), 0, 0), (X(.6), 0, 0), (X(.78), 0, 0), (X(.92), 0, -.004), (X(.985), 0, -.008)], [(stjartrot * .5, stjartrot * 1.3, stjartrot * 1.3), (b * .3, h * .32, h * .3), (b * .8, h * .8, h * .8 * ned), (b, h * (1 + puckel), h * ned), (b * .92, h * .86, h * .84 * ned), (b * .66, h * .5, h * .52), (b * .34, h * .22, h * .24)], F, m, n=n, m=96, rund=(.5, .8), exp=exp, form=form); return X
def fenblad(p0, p1, a0, a1, l, f, m=None, stralar=16, plan=((1, 0, 0), (0, 0, 1)), bukt=.0, vag=.012, tagg=.05, glod=0, bojd=.12):
    """en fena med strålar: från linjen p0-p1, vinkeln går från a0 till a1 grader i planet, l = [(0-1, längd)] eller en längd. f = (rot, mitt, kant)"""
    m = m or hud('fena', blank=.35, knottra=.12, skala=60, coat=.35, genom=.15); nu, nr = stralar * 14 + 1, 44; u = L_(0, 1, nu); r = L_(0, 1, nr)[:, None]; L = PchipInterpolator(*zip(*l))(u) if not np.isscalar(l) else np.full(nu, l); st = .5 + .5 * np.cos(u * stralar * 2 * math.pi); L = L * (1 + tagg * (st - .6)); a = np.radians(a0 + (a1 - a0) * u)[None] + bojd * r * np.sign(a1 - a0 or 1) * (u - .5)[None]; e1, e2 = A(plan[0], float), A(plan[1], float); n = norm(np.cross(e1, e2)); p0, p1 = A(p0, float), A(p1, float)
    V = (p0 + (p1 - p0) * u[:, None])[None] + (np.cos(a) * L * r)[..., None] * e1 + (np.sin(a) * L * r)[..., None] * e2 + n * ((vag * np.sin(u * 7 + 1)[None] * r + .0035 * (st[None] - .5) * trappa(.02, .2, r)))[..., None]; c = mix(mix(f[0], f[1], trappa(.0, .45, r + .06 * np.sin(u * 5)[None])), f[2], trappa(.45, 1, r + .05 * np.sin(u * 9)[None])); k = trappa(.55, .95, st)[None] * (1 - .35 * r); c = c * (1 - .42 * k)[..., None] * (1 + .10 * np.sin(r * 90))[..., None]; c = c * (1 - .35 * trappa(.965, 1, r))[..., None]
    if glod: c = lys(c, glod * (1 - .4 * r) * np.ones((1, nu)))
    with fena(): nat(V, c, m, sluten=False); W = V[:, ::-1] - n * .003; nat(W, c[:, ::-1], m, sluten=False)
def fiskfenor(f, m=None, stjart=(-.5, .27, 1.0), rygg=(.1, -.3, .17), anal=(-.18, -.36, .12), brost=(.12, .085, -.07, .2), hr=.13, hb=.1, glod=0, **k):
    """stjärt (x, längd, hur kluven), rygg och anal (från x, till x, höjd), bröst (x, y, z, längd)"""
    if stjart: x, l, q = stjart; fenblad((x, 0, .02), (x, 0, -.02), 128, 232, [(0, l), (.14, l * .97), (.5, l * (1 - .52 * q)), (.86, l * .97), (1, l)], f, m, 22, glod=glod, bojd=.35, **k)
    if rygg: a, b, h = rygg; fenblad((a, 0, hr), (b, 0, hr * .72), 108, 148, [(0, h * .72), (.16, h), (.5, h * .72), (1, h * .42)], f, m, 18, glod=glod, **k)
    if anal: a, b, h = anal; fenblad((a, 0, -hb), (b, 0, -hb * .55), 246, 212, [(0, h * .8), (.2, h), (1, h * .4)], f, m, 11, glod=glod, **k)
    if brost: x, y, z, l = brost; [fenblad((x, s * y, z + .012), (x - .02, s * y, z - .012), 188, 240, [(0, l), (.3, l * .98), (1, l * .5)], f, m, 11, plan=((1, 0, 0), norm((0, -s * .55, .83))), glod=glod, **k) for s in (-1, 1)]
def lagor(p, rikt, n, l, sprid, r=.02, fro=1):
    R = np.random.default_rng(fro); m = hud('eld', blank=.6, knottra=0, coat=0, glod=.85); d = norm(rikt)
    with fena():
        for i in range(n):
            q = d + R.normal(0, sprid, 3) * A((.2, .7, 1)); q = norm(q); k = l * R.uniform(.45, 1.1); b = A(p) + R.normal(0, 1, 3) * A((.01, r * .9, r * 1.6)); o = R.normal(0, .22, 3) * k * A((.2, .6, 1)); ror([b, b + q * k * .3 + o * .5, b + q * k * .68 - o * .35, b + q * k + o * .3], [(r * .9,) * 3, (r * 1.15,) * 3, (r * .6,) * 3, (r * .04,) * 3], eldfarg(), m, n=44, m=16, upp=(.1, .9, .2))
def pals(P, N, farg, l=.05, r=.0022, fall=(-.5, 0, -.8), fro=1, seg=6, fluff=.5):
    """päls: många små böjda strån i ett enda nät. P = rötter, N = normaler"""
    R = np.random.default_rng(fro); n = len(P); L = l * R.uniform(.6, 1.15, (n, 1)); d = norm(N * fluff + A(fall) + R.normal(0, .16, (n, 3))); u = L_(0, 1, seg); ut = norm(N + R.normal(0, .1, (n, 3))); C = P[:, None] + ut[:, None] * (L * .42 * np.sin(u * 1.7))[..., None] + d[:, None] * (L * u ** 1.25)[..., None]; s = norm(np.cross(d, ut)); w = (r * (1 - u ** 2.2) + r * .06)[None, :, None] * R.uniform(.7, 1.3, (n, 1, 1)); T = np.stack([C - s[:, None] * w, C + ut[:, None] * w * .9, C + s[:, None] * w], 2); V = T.reshape(-1, 3); i = np.arange(n * seg * 3).reshape(n, seg, 3); q = np.concatenate([np.stack([i[:, :-1, k], i[:, :-1, k + 1], i[:, 1:, k + 1], i[:, 1:, k]], -1).reshape(-1, 4) for k in (0, 1)])
    me = bpy.data.meshes.new('pals'); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.reshape(-1).astype(np.float32)); me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.reshape(-1).astype(np.int32)); me.polygons.add(len(q)); me.polygons.foreach_set('loop_start', np.arange(0, q.size, 4, dtype=np.int32)); me.polygons.foreach_set('use_smooth', np.ones(len(q), bool)); me.update(calc_edges=True); at = me.color_attributes.new('farg', 'FLOAT_COLOR', 'POINT'); c = farg(P)[:, None, None] * (.55 + .6 * u)[None, :, None, None] * R.uniform(.75, 1.2, (n, 1, 1, 1)); c = np.broadcast_to(c, T.shape).reshape(-1, 3); at.data.foreach_set('color', np.c_[np.clip(c, 0, 1), np.zeros(len(c))].astype(np.float32).reshape(-1)); o = bpy.data.objects.new('pals', me); o.data.materials.append(hud('strå', blank=.55, knottra=0, coat=.1)); o['fena'] = 0; bpy.context.collection.objects.link(o)
def yta(o, n, fro=1, vill=lambda P: np.ones(len(P), bool)):
    """n slumpade punkter på ett objekts yta och deras normaler"""
    me = o.data; V = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); i = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', i); Q = V[i.reshape(-1, 4)]; k = np.cross(Q[:, 2] - Q[:, 0], Q[:, 3] - Q[:, 1]); ar = np.linalg.norm(k, axis=1); R = np.random.default_rng(fro); j = R.choice(len(Q), n, p=ar / ar.sum()); a, b = R.random((n, 1)), R.random((n, 1)); P = (Q[j, 0] * (1 - a) + Q[j, 1] * a) * (1 - b) + (Q[j, 3] * (1 - a) + Q[j, 2] * a) * b; N = norm(k[j]); m = V.mean(0); q = P - A([[1, 0, 0]]) * 0; ut = np.sign(((P - np.c_[P[:, 0], np.zeros(n), np.full(n, m[2])]) * N).sum(1))[:, None]; N = N * np.where(ut == 0, 1, ut); v = vill(P); return P[v].astype(float), N[v]
def ring(p, r, tjock, farg, mat, normal=(1, 0, 0), n=80, skal=(1, 1), form=None):
    """en ring runt normalen"""
    d = norm(normal); u = norm(np.cross(d, (0, 1, .01))); v = np.cross(d, u); a = L_(0, 2 * math.pi, n); P = A(p) + u * (np.cos(a) * r * skal[0])[:, None] + v * (np.sin(a) * r * skal[1])[:, None]; return ror(P[::2], [tjock] * len(P[::2]), farg, mat, upp=d, n=n * 3, m=16, rund=(0, 0), form=form)
GULD = lambda: hud('guld', blank=.2, knottra=.04, skala=50, coat=.5, metall=.85)
G3 = ('#a8680c', '#f4c038', '#fff0b0')


def meteorfisken():
    m = hud('sten', blank=.75, knottra=1.0, skala=70, coat=0, glod=1.15); F = lava(('#1c1614', '#3a302c', '#6a5a50'), .05, 1500, .3); kn = lambda t, a: .055 * np.sin(t * 31 + 3 * np.sin(a * 2)) * np.sin(a * 5 + t * 13) + .03 * np.sin(a * 11 + t * 57)
    fiskkropp(F, m, h=.185, b=.125, nos=.44, svans=-.42, stjartrot=.04, exp=2.3, form=kn); ff = lambda P, t, s, w: None; fm = hud('glodfena', blank=.5, knottra=.1, coat=.1, glod=1.0); e = ('#ffb82a', '#f0560c', '#8a1404')
    for i in range(9): q = i / 8; x = .2 - .52 * q; kon((x, 0, .15 * math.sin(math.pi * (.62 - .5 * q)) + .018), (-.55 - .3 * q, 0, 1), .16 - .03 * q, .032, F, m, boj=(-.35, 0, 0))
    fiskfenor(e, fm, stjart=(-.42, .30, .8), rygg=None, anal=(-.1, -.32, .13), brost=(.14, .1, -.08, .24), hb=.13, glod=.5)
    lagor((-.5, 0, 0), (-1, 0, .04), 24, .52, .15, .019, 3); lagor((-.12, 0, .15), (-1, 0, .3), 9, .32, .1, .014, 5); R = np.random.default_rng(4)
    with fena():
        for i in range(16): p = A((-.62 - R.random() * .45, R.normal(0, .06), R.normal(0, .14))); kula(p, R.uniform(.008, .024), lambda N: lava(('#1c1614', '#3a302c', '#6a5a50'), .03, 1500, .3)(N * .3 + i, 0, 0, 0), m, n=12, m=16, skal=R.uniform(.7, 1.3, 3))
    for s in (-1, 1): ror([(.345, s * .072, -.055), (.405, s * .048, -.056), (.441, 0, -.05)], [.009, .0105, .0105], flat('#ff7a14', .9), hud('mun', blank=.5, glod=1.2), n=30, m=12)
    oga((.33, -.098, .055), .034, ('#fff8c0', '#ffb01c', '#e04004'), (.15, -1, .1), ring='#120c0a'); return dict(hojd=9, vrid=14, saga=True)


def barnstensfisken():
    B = hud('barnsten', blank=.06, knottra=.03, skala=20, coat=1, glas=.8, glod=.34); ton = lambda P, t, s, w: lys(mix('#ffce4a', '#e8760c', trappa(-.7, .8, s + .5 * brus(P, .2, 5))) * (1 + .15 * brus(P, .05, 8))[..., None], .6 + .3 * brus(P, .15, 9)); fiskkropp(ton, B, h=.19, b=.1, nos=.48, svans=-.45, stjartrot=.035, puckel=.05)
    fiskfenor(('#c85a08', '#f0a024', '#ffdc7a'), hud('barnfena', blank=.12, knottra=.05, coat=1, glas=.35, glod=.35), stjart=(-.45, .34, 1.0), rygg=(.14, -.26, .22), anal=(-.12, -.34, .16), brost=(.15, .085, -.06, .22), hr=.165, hb=.125, glod=.5)
    sv = hud('insekt', blank=.3, knottra=.1, coat=.6); mo = '#2a1206'      # insekterna som fastnade för hundra miljoner år sedan
    def yt(x, z): h = .19 * math.sin(math.pi * min(1, max(0, (x + .45) / .93)) ** .75); return -.1 * math.sqrt(max(.05, 1 - (z / max(h, .05)) ** 2)) * math.sin(math.pi * (x + .45) / .93) ** .6 - .004
    def mygga(x, z, k, v):
        y = yt(x, z); c, s = math.cos(v), math.sin(v); T = lambda a, b, d=0: (x + (a * c - b * s) * k, y - d * k, z + (a * s + b * c) * k); ror([T(-.055, 0), T(-.03, .002), T(0, 0)], [.004 * k, .0095 * k, .006 * k], flat(mo), sv, n=16, m=10); kula(T(.012, .002), .012 * k, mo, sv, 12, 16); kula(T(.032, 0), .0075 * k, '#5a1c0c', sv, 10, 14)
        for b in (-1, 1): [ror([T(.01 - i * .01, 0), T(.02 - i * .022, b * .035, .004), T(.035 - i * .035, b * .07)], [.0018 * k, .0015 * k, .0008 * k], flat(mo), sv, n=12, m=6) for i in range(3)]; paddel(T(.008, 0, .003), (-.7 * c - b * .55 * s, 0, -.7 * s + b * .55 * c), .085 * k, .026 * k, flat('#fff0c0', .3), hud('vinge2', blank=.2, coat=.6, glas=.5, glod=.4), normal=(0, -1, 0), svep=0, tjock=.03, n=20)
    mygga(.12, .02, 1.35, .5); mygga(-.12, .055, 1.05, 2.4); mygga(-.02, -.09, .95, -.6); mygga(-.28, -.01, .7, .2)
    x, z = .27, -.055; [ror([(x, yt(x, z), z), (x + math.cos(a) * .03, yt(x, z) - .006, z + math.sin(a) * .03), (x + math.cos(a + .2) * .062, yt(x, z), z + math.sin(a + .2) * .062)], [.0028, .0024, .001], flat(mo), sv, n=14, m=6) for a in L_(0, 6.283, 9)[:-1]]; kula((x, yt(x, z), z), .014, mo, sv, 14, 18); kula((x - .02, yt(x, z), z + .004), .019, '#3a1a08', sv, 14, 18)
    R = np.random.default_rng(3); [kula((x, yt(x, z) + .012, z), R.uniform(.003, .0075), '#fff4c8', hud('bubbla', blank=.03, coat=1, glod=.8), 8, 12) for x, z in zip(R.uniform(-.35, .4, 26), R.uniform(-.1, .12, 26)) if abs(z) < .16 * math.sin(math.pi * (x + .45) / .93)]
    ror([(.40, -.052, -.03), (.452, -.034, -.04), (.476, -.01, -.041)], [.0045, .005, .003], flat('#8a3404'), sv, n=20, m=10); oga((.345, -.073, .045), .028, ('#fff8d8', '#c8681c', '#3a1404'), (.15, -1, .1), ring='#c86a10'); return dict(hojd=9, vrid=14, saga=True, ljus=1.25)


def fossilkungen():
    st = hud('sandsten', blank=.95, knottra=1.0, skala=120, coat=0); be = hud('ben', blank=.45, knottra=.35, skala=80, coat=.25); B3 = motfarg(('#e8d4a4', '#f8ecc8', '#c8a878')); lager = lambda P, t, s, w: mix('#6a4a30', '#a87c50', trappa(-.5, .5, np.sin(P[..., 2] * 90 + 2 * brus(P, .2, 3)) + .8 * brus(P, .03, 5))) * .75
    fiskkropp(lager, st, h=.15, b=.075, nos=.33, svans=-.5, stjartrot=.02, form=lambda t, a: .03 * np.sin(a * 9 + t * 41) * np.sin(t * 77)); X = lambda q: -.5 + .8 * q; hh = lambda x: .15 * math.sin(math.pi * min(1, max(0, (x + .5) / .86)) ** .85) ** .8; bb = lambda x: .075 * math.sin(math.pi * min(1, max(0, (x + .5) / .86)) ** .85) ** .8
    for i in range(24):      # ryggraden, revbenen och taggarna
        x = -.48 + .72 * i / 23; r = .010 + .009 * math.sin(math.pi * i / 23); kula((x, -bb(x) * .98, .01), r, lambda N: mix('#c8a878', '#fff4d8', trappa(-.4, .7, N[..., 2])), be, 14, 18, (1.05, .9, 1.25))
        for s in (1, -1):
            h = hh(x); k = .86 if i > 5 else .6; P = [(x, -bb(x), .01 + s * r), (x - .02, -bb(x) * 1.0 - .002, .01 + s * h * .42), (x - .05, -bb(x) * .62 - .006, .01 + s * h * k)]; ror(P, [.0052, .0058, .0024], B3, be, n=30, m=10)
        with fena():
            if i > 3: ror([(x - .045, 0, hh(x) * .92), (x - .07, 0, hh(x) + .05), (x - .105, 0, hh(x) + .09 + .05 * math.sin(i * .28))], [.0055, .0046, .0012], B3, be, n=20, m=8)
            if 3 < i < 13: ror([(x - .045, 0, -hh(x) * .9), (x - .065, 0, -hh(x) - .035), (x - .09, 0, -hh(x) - .075)], [.005, .004, .0012], B3, be, n=20, m=8)
    mf = lambda P, t, s, w: mix('#b88a5a', '#e8c890', trappa(.1, .9, t)); mm = hud('hinna', blank=.8, knottra=.6, skala=90, coat=0); fenblad((.17, 0, .12), (-.36, 0, .07), 110, 132, [(0, .10), (.3, .15), (.6, .15), (1, .08)], ('#8a6238', '#c89c64', '#e8cc98'), mm, 17, tagg=.16)
    with fena():
        for s in (1, -1):
            for i in range(9): a = .22 + .085 * i; ror([(-.5, 0, .008 * s), (-.5 - math.cos(a) * .13, 0, s * math.sin(a) * .15), (-.5 - math.cos(a * 1.1) * .25, 0, s * math.sin(a * 1.1) * .27)], [.0065, .005, .0015], B3, be, n=24, m=8)
        for s in (-1, 1): [ror([(.12, s * .07, -.07), (.06 - i * .008, s * (.11 + i * .006), -.12 - i * .004), (-.0 - i * .02, s * (.14 + .012 * i), -.19 + .012 * i)], [.0055, .0042, .0014], B3, be, n=20, m=8) for i in range(7)]
    fenblad((-.5, 0, .01), (-.5, 0, -.01), 126, 234, [(0, .28), (.5, .17), (1, .28)], ('#8a6238', '#c89c64', '#e8cc98'), mm, 17, tagg=.16)
    SK = motfarg(('#d8c08c', '#f4e4bc', '#c0a070'), flackig('#8a6a44', .4, .04)); ror([(.2, 0, .01), (.28, 0, .015), (.37, 0, .0), (.46, 0, -.02)], [(.078, .135, .10), (.09, .135, .07), (.075, .095, .045), (.04, .045, .028)], SK, be, n=110, m=72, rund=(.3, .7), form=lambda t, a: .025 * np.sin(t * 30 + a * 3)); ror([(.23, 0, -.09), (.33, 0, -.112), (.45, 0, -.088)], [(.07, .03, .035), (.062, .024, .026), (.034, .016, .018)], SK, be, n=70, m=48)
    for i in range(12): q = i / 11; x = .30 + .165 * q; [kon((x, s * (.068 - .034 * q), -.034 - .004 * q), (.1, 0, -1), .034 - .010 * q, .0062, '#fff8e4') for s in (-1, 1)]; [kon((x - .008, s * (.055 - .026 * q), -.085 + .008 * q), (.1, 0, 1), .025 - .006 * q, .0052, '#fff8e4') for s in (-1, 1)]
    kula((.335, -.072, .045), .037, '#140a06', st, skal=(1, .6, 1)); oga((.335, -.089, .045), .021, ('#c8fff4', '#28d8c0', '#0a5a58'), (.1, -1, .1)); kula((.335, -.095, .045), .0095, '#e8fffc', _lys_(('#5affe8'), 3))
    with fena():
        for i, (x, h) in enumerate(((.17, .07), (.205, .1), (.245, .125), (.285, .1), (.32, .07))): kon((x, 0, .13 - abs(i - 2) * .006), (-.25 + i * .11, 0, 1), h, .013, '#f8c838', GULD())      # kronan
        a = L_(0, 5 * math.pi, 40); q = np.exp(.13 * (a - a[-1])) * .05; ror(np.stack([.245 + q * np.cos(a), -.062 + 0 * a, .105 + q * np.sin(a)], 1), [.3 * x for x in q], _skalfarg(('#a8680c', '#f4c038', '#fff0b0'), 0, 0, 0, 3), GULD(), upp=np.stack([np.cos(a), 0 * a, np.sin(a)], 1), n=300, m=20, form=lambda t, a_: .09 * np.cos(t * 160))
    return dict(hojd=9, vrid=14, saga=True)
def _lys_(c, st): import verktyg; return verktyg._lys(tuple(float(v) for v in lin(c)), st)


def magmaodlan():
    F = lava(('#1a1210', '#38241e', '#6a4a3c'), .055, 2200, .32, 1.0, 5); r = svanodla(('#241814', '#4a2c22', '#8a5038'), hals=.40, huvud=1.7, nos=1.05, F_=F, m_=hud('magma', blank=.6, knottra=.9, skala=60, coat=.1, glod=1.1))
    for i in range(17): q = i / 16; x = -.52 + .6 * q; kon((x, 0, .03 + .055 * math.sin(math.pi * q) ** .7), (-.45, 0, 1), .05 + .07 * math.sin(math.pi * q), .02, F, hud('magma', blank=.6, knottra=.9, skala=60, coat=.1, glod=1.1), boj=(-.35, 0, 0))
    lagor((-.58, 0, -.01), (-1, 0, .25), 12, .24, .14, .0075, 7); lagor((.575, 0, .088), (1, 0, -.05), 13, .24, .08, .0055, 9); [lagor((x, 0, .09), (-.75, 0, 1), 4, .10, .16, .006, 12 + i) for i, x in enumerate((-.05, -.2, -.35))]; oga((.452, -.037, .121), .0165, ('#fffbe0', '#ffd03a', '#e86a08'), (.1, -1, .1), slits=1, ring='#100a08'); return dict(hojd=14, vrid=12, saga=True)


def ammonitdrottningen():
    r = ammonit(('#b088c8', '#e8d0ec', '#fff8f8'), varv=3.6, ribbor=16, oppning=.62, snabb=.9, parlemor=1); G = motfarg(G3); g = GULD(); LAGE['fena'] = 1; R = np.random.default_rng(2)
    for i in range(15): a = math.radians(50 + 15.5 * i); q = math.exp(-.11 * (a + .384)) - .035; e = A((math.cos(a), 0, math.sin(a))); p = e * q; l = .30 if i % 2 == 0 else .18; d = norm(e + A((-.15, 0, 0))); kon(p, d, l, .048, G, g); kula(p + d * l, .036 if i % 2 == 0 else .024, lambda N: mix('#e8b8e0', '#ffffff', trappa(-.5, .5, N[..., 2])), hud('parla', blank=.12, coat=1))
    for i in range(26): a = 5.6 - i * .33; q = .93 * math.exp(-.105 * (5.6 - a)); kula((math.cos(a) * q * .62, -.33 * q, math.sin(a) * q * .62), .026 * q + .004, lambda N: mix('#e8c0e0', '#ffffff', trappa(-.5, .5, N[..., 2])), hud('parla', blank=.12, coat=1), 16, 20)
    return dict(hojd=9, vrid=16, saga=True)


def tidsalen():
    """varje band på ålen är en tidsålder, och runt den går urverk av guld"""
    E = [lin(c) for c in ('#3a2a5c', '#8a3c5c', '#d86a4a', '#f0b04a', '#6ab06a', '#2a9a9a', '#3a6ac8', '#6a4ac8')]; x = L_(-.62, .5, 60); z = .075 * np.sin(x * 9.5 + .4) * (1 - .6 * trappa(.2, .5, x)); P = np.stack([x, 0 * x, z], 1)
    def F(P_, t, s, w):
        q = t * 13 + .16 * brus(P_, .06, 4); i = np.floor(q).astype(int) % 8; f = q - np.floor(q); T = A(E); c = T[i]; c = c * (.65 + .55 * trappa(-.8, .8, s))[..., None]; k = trappa(.86, .93, f) + trappa(.10, .03, f); c = c + (lin('#ffe8a0') - c) * np.clip(k, 0, 1)[..., None]; st = trappa(1.02, 1.15, brus(P_, .012, 9)); return lys(c + (1 - c) * st[..., None], np.clip(.55 * k + st, 0, 1))
    m = hud('tid', blank=.22, knottra=.08, skala=60, coat=.7, glod=1.2); r = .052; ror(P[::6].tolist() + [(.56, 0, z[-1] + .002)], [(.006, .008, .008), (.02, .026, .026), (.032, .042, .042)] + [(r * .82, r, r)] * 6 + [(r * .9, r * 1.0, r * .95), (r * .72, r * .7, r * .66)], F, m, n=420, m=64, rund=(.5, .9)); zz = lambda q: float(np.interp(q, x, z)); G = motfarg(G3); g = GULD()
    fk = lambda P_, t, s, w: lys(mix('#ffe89a', '#7a5ad8', trappa(.0, .8, t)), .35 + 0 * t); fm = hud('tidfena', blank=.35, knottra=.05, coat=.4, glod=1)
    for i in range(26): q = i / 25; X = .3 - .86 * q; paddel((X, 0, zz(X) + r * .8 * (1 - .5 * q)), (-.55, 0, 1), .085 + .025 * math.sin(q * 9), .062, fk, fm, normal=(0, 1, 0), svep=.4, tjock=.04, n=24); paddel((X - .1, 0, zz(X - .1) - r * .75 * (1 - .5 * q)), (-.65, 0, -1), .06, .055, fk, fm, normal=(0, 1, 0), svep=.4, tjock=.04, n=24) if X > -.5 else 0
    with fena():
        for X, R_, tj in ((.22, .125, .014), (-.12, .155, .016), (-.42, .115, .012)):
            d = norm((1, -.62, 9.5 * .075 * math.cos(X * 9.5 + .4) * .6)); u = norm(np.cross(d, (0, 1, .01))); v = np.cross(d, u); c = A((X, 0, zz(X))); ring(c, R_, tj, G, g, d); ring(c, R_ * .84, tj * .5, G, g, d); n = 14
            for i in range(n): a = 2 * math.pi * i / n; e = u * math.cos(a) + v * math.sin(a); kon(c + e * R_, e, .03, .0105, G, g); ror([c + e * R_ * .84, c + e * R_], [.003, .003], G, g, n=6, m=8) if i % 2 else 0
            for l, a in ((.8, 1.1), (.55, 2.9)): e = u * math.cos(a) + v * math.sin(a); ror([c + d * .012 - e * .02, c + d * .012 + e * R_ * l], [.0055, .0012], flat('#fff8d8', .9), hud('visare', blank=.3, glod=1.5), n=10, m=8)
    ror([(.5, -.03, zz(.5) - .028), (.555, -.034, zz(.5) - .03), (.582, -.012, zz(.5) - .026)], [.003, .0036, .002], flat('#2a1a40'), m, n=20, m=8); oga((.52, -.047, zz(.5) + .018), .0205, ('#ffffff', '#ffd84a', '#7a4ad8'), (.1, -1, .1), ring='#c8901c'); [ror([(.545, s * .02, zz(.5) + .04), (.5, s * .05, zz(.5) + .13), (.42, s * .06, zz(.5) + .15), (.36, s * .05, zz(.5) + .11)], [.006, .005, .004, .001], G, g, n=40, m=10) for s in (-1, 1)]
    return dict(hojd=9, vrid=15, saga=True)


def mammutfisken():
    F = motfarg(('#2c1a10', '#5a3820', '#8a5c38')); m = hud('mammut', blank=.8, knottra=.6, skala=90, coat=0); fiskkropp(F, m, h=.19, b=.115, nos=.40, svans=-.44, stjartrot=.045, puckel=.12); o = bpy.context.collection.objects[-1]; pf = lambda P: mix('#4a2a14', '#a8703c', trappa(-.2, .22, P[..., 2] + .06 * brus(P, .08, 3))) + .0
    P, N = yta(o, 52000, 2, lambda P: P[:, 0] < .33); pals(P, N, pf, .062, .0017, (-.75, 0, -.55), 3); hu = motfarg(('#3a2416', '#6a4630', '#8a6448')); ror([(.26, 0, .1), (.32, 0, .15), (.36, 0, .13)], [(.09, .05, .05), (.082, .055, .05), (.06, .04, .04)], F, m, n=60); P, N = yta(bpy.context.collection.objects[-1], 7000, 5); pals(P, N, lambda P: pf(P) * .8, .055, .0017, (-.6, 0, -.3), 4)
    ror([(.36, 0, .0), (.45, 0, -.015), (.535, 0, -.07), (.575, 0, -.16), (.56, 0, -.25), (.6, 0, -.31), (.655, 0, -.315)], [(.066, .082, .07), (.055, .06, .055), (.043,) * 3, (.034,) * 3, (.027,) * 3, (.023,) * 3, (.017,) * 3], lambda P, t, s, w: hu(P, t, s, w) * (.82 + .18 * np.cos(t * 260))[..., None], m, n=300, m=36, form=lambda t, a: .035 * np.cos(t * 260))
    tk = lambda P, t, s, w: mix('#c8a068', '#fff4d8', trappa(.0, .35, t)); tm = hud('bete', blank=.25, knottra=.15, coat=.6)
    with fena(): [ror([(.36, s * .055, -.06), (.44, s * .1, -.15), (.56, s * .155, -.2), (.68, s * .165, -.16), (.755, s * .13, -.05), (.755, s * .085, .05)], [.0235, .023, .021, .0175, .012, .002], tk, tm, n=90, m=24) for s in (-1, 1)]
    fiskfenor(('#4a2c18', '#8a5830', '#d8a468'), hud('mammutfena', blank=.6, knottra=.4, coat=.1), stjart=(-.44, .30, .8), rygg=(.12, -.3, .2), anal=(-.12, -.32, .13), brost=(.1, .1, -.09, .24), hr=.19, hb=.15, tagg=.12)
    for s in (-1, 1): paddel((.25, s * .098, .06), (-.55, s * .55, -.25), .115, .1, motfarg(('#3a2416', '#7a5036', '#a87858')), m, normal=(.5, s * .8, .1), svep=.1, tjock=.08)
    R = np.random.default_rng(6); [kula((x, y, z), R.uniform(.003, .008), '#ffffff', hud('sno', blank=.6, coat=0), 8, 10) for (x, y, z) in yta(o, 130, 8, lambda P: P[:, 2] > .08)[0] + A((-.01, 0, .02))]; oga((.352, -.077, .045), .0165, ('#c89a5c', '#7a4a20', '#1c0c04'), (.15, -1, .1), ring='#2a180e'); return dict(hojd=9, vrid=15, saga=True)


def trehornsfisken():
    f = ('#2c4a3c', '#5c9468', '#ecdca0'); m = hud(fjall=.5, blank=.35, knottra=.2, skala=46, coat=.4); F = motfarg(f, monsterband(9, '#1c3228', .7, .55)); fiskkropp(F, m, h=.18, b=.105, nos=.36, svans=-.5, stjartrot=.035); hm = hud('horn', blank=.3, knottra=.2, skala=60, coat=.4); hf = lambda P, t, s, w: mix('#8a6a44', '#fff4d8', trappa(.0, .55, t))
    a = L_(-2.15, 2.15, 60); r = L_(0, 1, 40); K = lambda u, q: A((.19 - .17 * q ** 1.2 - .02 * math.cos(u * 2), math.sin(u) * (.055 + .23 * q), .045 + math.cos(u) * (.05 + .24 * q) + 0 * q)); V = A([[K(u, q) for u in a] for q in r]); lp = trappa(.82, 1, r)[:, None] * (.5 + .5 * np.cos(a * 11))[None]; V[..., 0] += .012 * lp; q_ = np.broadcast_to(r[:, None], V.shape[:2]); u_ = np.broadcast_to(a[None], V.shape[:2]); c = mix('#4a7a58', '#e8b04a', trappa(.35, .6, q_)); c = c + (lin('#d84a2c') - c) * (trappa(.45, .55, q_) * trappa(.86, .8, q_) * trappa(.0, .5, np.cos(u_ * 5)))[..., None]; c = c + (lin('#fff0c8') - c) * trappa(.9, .97, q_)[..., None]; LAGE['fena'] = 1; nat(V, c, m, sluten=False); W = V.copy(); W[..., 0] -= .02; nat(W[:, ::-1], c * .6, m, sluten=False)
    [kon(K(u, .99) , K(u, 1.1) - K(u, .9) + A((-.02, 0, 0)), .055, .017, hf, hm) for u in L_(-2.05, 2.05, 15)]; [ror([(.25, s * .05, .1), (.33, s * .075, .19), (.44, s * .085, .245), (.56, s * .08, .265)], [.0235, .021, .014, .0015], hf, hm, n=60, m=20) for s in (-1, 1)]; ror([(.36, 0, .055), (.4, 0, .1), (.45, 0, .135)], [.02, .0165, .0015], hf, hm, n=30, m=18); LAGE['fena'] = 0
    ror([(.2, 0, .02), (.28, 0, .025), (.37, 0, -.005), (.44, 0, -.05)], [(.085, .105, .12), (.082, .09, .1), (.055, .06, .06), (.02, .025, .03)], F, m, n=70, m=64); ror([(.375, 0, -.0), (.43, 0, -.022), (.468, 0, -.085)], [(.05, .05, .035), (.034, .034, .022), (.004, .012, .006)], hf, hm, n=40, m=30, upp=[(0, 0, 1), (.4, 0, .9), (.9, 0, .4)]); ror([(.32, 0, -.09), (.42, 0, -.095), (.445, 0, -.075)], [(.05, .02, .03), (.028, .014, .02), (.008, .008, .008)], hf, hm, n=30, m=24)
    fiskfenor(('#2c5a44', '#e07a34', '#f8c86a'), None, stjart=(-.5, .30, .9), rygg=(.02, -.36, .19), anal=(-.16, -.36, .14), brost=(.1, .09, -.09, .24), hr=.145, hb=.12)
    oga((.31, -.0735, .055), .0205, ('#fff0a0', '#e8a01c', '#6a2c08'), (.2, -1, .1), ring='#1c3228'); return dict(hojd=9, vrid=20, saga=True)


def tyrannofisken():
    f = ('#4a2c1c', '#a8623a', '#f0d8a8'); m = hud(fjall=.8, blank=.4, knottra=.25, skala=60, coat=.35); F = motfarg(f, monsterband(11, '#24120a', .85, .6)); fiskkropp(F, m, h=.165, b=.1, nos=.24, svans=-.6, stjartrot=.035, puckel=.08); ror([(.06, 0, .02), (.16, 0, .05), (.25, 0, .066), (.33, 0, .06)], [(.098, .13, .14), (.092, .115, .125), (.084, .098, .10), (.066, .072, .06)], F, m, n=80, m=64)
    kaftar(.27, .055, .27, .086, .118, F, motfarg((f[1], f[2], f[2])), gap=20, tand=12, tl=.05, mat=m, spets=.72, tjock=1.25, inne='#8a2420', bred=1); [ror([(.235, s * .064, .152), (.29, s * .066, .163), (.355, s * .052, .142)], [.014, .0185, .009], motfarg(('#24120a', '#6a3a20', '#a8623a')), m, n=30, m=16) for s in (-1, 1)]; [kula((.51, s * .04, .098), .0085, '#140a06', m, 10, 12) for s in (-1, 1)]
    for s in (-1, 1): ben([(.12, s * .085, -.07), (.165, s * .125, -.12), (.225, s * .125, -.105)], [.021, .015, .011], F, fot=1, tar=2, tl=.036)      # de små, små armarna
    for i in range(20): q = i / 19; x = .22 - .74 * q; kon((x, 0, .176 * float(np.interp(x, [-.55, -.48, -.28, -.1, .06, .22], [.22, .3, .74, 1.0, .97, .95]))), (-.4, 0, 1), .035 + .02 * math.sin(math.pi * q), .014, '#24120a', m, boj=(-.3, 0, 0))
    fiskfenor(('#4a1c0c', '#c8501c', '#f0a85c'), None, stjart=(-.6, .30, .85), rygg=(-.02, -.42, .17), anal=(-.24, -.46, .13), brost=(-.02, .09, -.1, .22), hr=.165, hb=.115)
    oga((.285, -.079, .132), .0195, ('#fff08a', '#f0a81c', '#8a2c04'), (.3, -1, .05), slits=1, ring='#24120a'); return dict(hojd=8, vrid=16, saga=True)


def stegofisken():
    f = ('#24403c', '#3c8a7a', '#e8e4a8'); m = hud(fjall=.6, blank=.35, knottra=.2, skala=56, coat=.4); F = motfarg(f, lambda P, t, s, w: [('#f0c84a', .8 * trappa(.62, .8, brus(P, .035, 6)) * trappa(-.5, .2, s))]); fiskkropp(F, m, h=.17, b=.105, nos=.46, svans=-.6, stjartrot=.032, puckel=.18); pm = hud('platta', blank=.35, knottra=.4, skala=50, coat=.35, glod=1.1); pf = lambda P, t, s, w: lys(mix('#f8d860', '#c83c14', trappa(.15, .75, t + .12 * abs(w))) * (.82 + .18 * np.cos(w * 30 + t * 9))[..., None], .42 * trappa(.75, .05, t))
    for i in range(6):      # två rader plattor, varannan på var sida
        for s in (-1, 1): q = (i + (.5 if s > 0 else 0)) / 6; x = .27 - .8 * q; h = .10 + .17 * math.sin(math.pi * (q * .92 + .08)) ** 1.1; z = .2 * float(np.interp(x, [-.6, -.45, -.2, .036, .2, .31], [.16, .3, .66, 1.0, .98, .8])); paddel((x, s * .024, z - .012), (-.22, s * .2, 1), h, h * .72, pf, pm, normal=(.15, 1, 0), svep=.05, tjock=.045, profil=[(0, .42), (.25, .95), (.45, 1), (.72, .58), (1, .05)])
    hf = lambda P, t, s, w: mix('#8a6a44', '#fff4d8', trappa(.0, .5, t)); ror([(-.58, 0, 0), (-.68, 0, .012), (-.78, 0, .02)], [.034, .026, .012], F, m, n=40)
    for i, x in enumerate((-.63, -.72)): [kon((x, s * .018, .015), (-.55, s * .5, 1.0 - .25 * i), .22, .017, hf, hud('horn', blank=.3, knottra=.2, skala=60, coat=.4), boj=(-.25, 0, 0)) for s in (-1, 1)]
    fb = ('#24504a', '#e0702c', '#f8c86a'); fenblad((-.5, 0, -.03), (-.58, 0, -.02), 262, 206, [(0, .2), (.4, .27), (1, .2)], fb, None, 16); fiskfenor(fb, None, stjart=None, rygg=None, anal=(-.08, -.32, .14), brost=(.15, .092, -.08, .24), hb=.14)
    ror([(.41, -.05, -.028), (.45, -.032, -.034), (.468, -.01, -.034)], [.0042, .005, .003], flat('#142824'), m, n=20, m=10); oga((.375, -.063, .035), .021, ('#fff0a0', '#e8a01c', '#6a2c08'), (.2, -1, .1), ring='#142824'); return dict(hojd=10, vrid=16, saga=True)


# ================= bossar =================
def spinosaurus(f, saga=False):
    """simmande Spinosaurus med segel på ryggen och paddelstjärt"""
    m = hud(fjall=.7, blank=.4, knottra=.2, skala=95, coat=.35); F = motfarg(f, monsterband(15, morkna(f[0], .6), .7, .55)); ror([(-.95, 0, .02), (-.78, 0, .015), (-.55, 0, 0), (-.32, 0, -.005), (-.12, 0, 0), (.05, 0, .01), (.16, 0, .045), (.25, 0, .085), (.31, 0, .1)], [(.006, .012, .012), (.018, .03, .028), (.036, .052, .05), (.06, .078, .085), (.07, .09, .1), (.055, .07, .078), (.036, .046, .046), (.031, .036, .034), (.033, .034, .03)], F, m, n=260, m=72)
    kaftar(.31, .102, .235, .033, .036, F, F, gap=13, tand=17, tl=.022, mat=m, spets=.45, tjock=1.1); ror([(.34, 0, .125), (.38, 0, .143), (.42, 0, .122)], [(.006, .008, .01), (.008, .014, .012), (.004, .004, .006)], flat('#c8483c'), m, n=20); _oga((.335, -.031, .112), .0098, f, iris=('#ffe08a', '#d8901c', '#4a2008'), slits=1)
    sf = lambda P, t, s, w: mix(mix(f[1], '#d8643c', trappa(.15, .55, t)), morkna(f[0], .8), .75 * trappa(.35, .75, np.cos(w * 24)) + 0 * t) ; sg = hud('segel', blank=.45, knottra=.15, coat=.2)
    x = L_(.06, -.62, 90); u = L_(0, 1, 90); h = .30 * np.sin(math.pi * u ** .85) ** .6; z0 = np.interp(-x, [-.06, .12, .32, .55, .62], [.07, .085, .07, .045, .04]); r = L_(0, 1, 30); V = np.stack([x[None] - .07 * r[:, None] * np.sin(math.pi * u)[None], .008 * (1 - r[:, None]) * np.ones((1, 90)) , z0[None] + h[None] * r[:, None]], -1); ran = .5 + .5 * np.cos(u * 6.283 * 17); c = mix(f[1], '#d8583c', trappa(.12, .5, r[:, None] + .12 * np.sin(u * 9)[None])); c = c + (lin('#f0b45a') - c) * (.75 * trappa(.45, .75, r[:, None]) * trappa(.35, .75, .5 + .5 * np.cos(u * 6.283 * 5.5))[None])[..., None]; c = c + (lin(morkna(f[0], .75)) - c) * (.65 * trappa(.75, .95, ran)[None] + .6 * trappa(.93, 1, r[:, None]))[..., None].clip(0, 1); V[..., 1] += .006 * ran[None]
    with fena(): W = V.copy(); W[..., 1] = -V[..., 1]; nat(W, c, sg, sluten=False); nat(V[:, ::-1], c[:, ::-1], sg, sluten=False)
    sv = lambda P, t, s, w: mix(f[1], '#c8583c', trappa(.2, .8, t)) * (.8 + .2 * np.cos(P[..., 0] * 190))[..., None]
    for z, k in ((1, 1.0), (-1, .75)): paddel((-.79, 0, .012 * z), (-.3, 0, z), .13 * k, .36, sv, sg, normal=(0, 1, 0), svep=.35, tjock=.02, profil=[(0, 1), (.4, .92), (.8, .6), (1, .25)])
    for s in (-1, 1): ben([(.06, s * .05, -.03), (.02, s * .09, -.1), (.075, s * .1, -.155)], [.025, .018, .013], F, fot=1, tar=3, tl=.05); ben([(-.3, s * .06, -.04), (-.24, s * .1, -.13), (-.36, s * .1, -.19)], [.042, .028, .016], F, fot=0); paddel((-.36, s * .1, -.19), (-1, s * .1, -.35), .11, .07, F, m, normal=(-.3, s * .2, 1), svep=0, tjock=.12)
    return dict(hojd=9, vrid=13, saga=saga)
def kronan(b, **k): return {**b(**k), 'saga': True}
