# Urtidens bakgrunder. Dinosaurierna och mammutarna är samma modeller som går på stränderna i spelet (fiskar/verktyg/djur3d/dinosaurier.py)
from verktyg import *
from norden import ljungeld
sys.path.append(os.path.join(ROT, 'fiskar', 'verktyg', 'djur3d')); _BYT = {}
class dinoverktyg:      # deras verktyg heter också verktyg.py: byt undan vårt så länge
    def __enter__(self): self.vart = sys.modules.pop('verktyg'); sys.path.insert(0, sys.path[-1]); sys.modules.update(_BYT)
    def __exit__(self, *_): _BYT['verktyg'] = sys.modules['verktyg']; sys.path.pop(0); sys.modules['verktyg'] = self.vart
with dinoverktyg(): import dinosaurier as D
def V_(n): return vaxt('urtiden', n)
def djur(namn, **k):      # ett djur som en samling. Ett mått är tio meter, så satt(..., skala=10) ger rätt storlek
    fore = set(bpy.context.scene.collection.objects); _BYT['verktyg']._mat.clear()      # scen() har slängt de förra materialen
    with dinoverktyg(): getattr(D, namn)(*([D.FARGER[namn]] if namn in D.FARGER else []), **k)
    return samla(fore, namn)

def istid():      # istiden: mammutar på väg förbi en glaciär i låg vintersol
    hor = .52; A = tona([(0, hexa('#5d9fd6')), (.30, hexa('#a9d2ee')), (.52, hexa('#ffeed8'))]) * 1.02; A = moln(.30, .50, .20, hexa('#fff2e2') * 1.25, hexa('#a4b6d2'), 2, A, hor, .8)
    scen(prov=64); luft((.42, .62, .98), .62); sol((-.75, -.30, .42), (1, .84, .62), 4.8, .02); kamera((0, 0, 1.35), (0, 10, 1.35), 35, (0, (hor - .5) * H / B)); fond(A, 5200, hor=hor, kz=1.35); n, m = (260, 520) if SNABB else (560, 1200); r = R(4)
    y, x = np.meshgrid(np.linspace(1500, 3900, n), np.linspace(-1, 1, m), indexing='ij'); X2 = x * y * .72; h = asar((n, m), (2.2, 3.6), 24); t = sum(a * np.exp(-((X2 / y - cx) / b_) ** 2 - ((y - cy) / 720) ** 2) for a, cx, cy, b_ in ((.62, .40, 2700, .22), (.95, -.33, 2600, .16), (.52, .10, 3100, .20), (.5, -.12, 3000, .14))); fjall(X2, y, (h ** 1.15 * 1.35 + .30) * t * 640 - 40, lambda h, up, br: mix(mix(V(.12, .13, .17), V(.26, .27, .31), br[..., None]), V(.90, .94, 1.), (sstep(.30, .50, up + (br - .5) * .3))[..., None]))
    # glaciären: en vägg av blå is med sprickor, som kalvar ut på slätten
    is_ = yta('is', (.38, .72, .93), .22, glans=.6); p = is_.node_tree.nodes['Principled BSDF']; p.inputs['Subsurface Weight'].default_value = .8; p.inputs['Subsurface Radius'].default_value = (.4, 1.4, 2.6); p.inputs['Subsurface Scale'].default_value = 2.; p.inputs['Emission Color'].default_value = (.04, .24, .48, 1); p.inputs['Emission Strength'].default_value = .16; knott(is_, .35, .5, .5, tojd=(1, 1, .35)); lager(is_, (.92, .96, 1.), .62, .1, .4)
    n2, m2 = (120, 500) if SNABB else (240, 1100); u, v = np.linspace(-1, 1, m2)[None], np.linspace(0, 1, n2)[:, None]; b1, b2 = brus((n2, m2), (2.5, 34), 5, 6), np.abs(brus((n2, m2), (1.6, 26), 9, 5) - .5); hojd = 15 + 9 * brus((1, m2), (1, 9), 3, 6) - 5 * np.exp(-((u + .05) / .16) ** 2); y2 = 118 + 26 * u ** 2 * 1.4 + 16 * (b1 - .5) - 9 * sstep(.05, .0, b2) * 0 + 8 * np.sqrt(b2) + np.where(v > .72, (v - .72) / .28 * 60, 0); z2 = np.minimum(v / .72, 1) * hojd + np.where(v > .72, (v - .72) / .28 * 5, 0) - .5; natform('glaciar', np.stack([np.broadcast_to(u * 115, (n2, m2)), y2, np.broadcast_to(z2, (n2, m2))], -1).reshape(-1, 3), rutnat(n2, m2), is_)
    sno = yta('sno', (.88, .93, 1.), .65, glans=.3); knott(sno, .8, .35, .12, tojd=(.35, 1, 1)); knott(sno, 60, .25, .012); falt_mark(lambda x, y: .16 * np.sin(x * .32 + y * .12) + .10 * np.sin(x * .13 - y * .3 + 2) - .06 + .03 * np.sin(x * 1.9 + y * .8), sno, (-900, 900), (1.3, 900), n=420, m=520); g = [V_('siv2'), V_('bunke3')]
    for _ in range(70): y_ = 4 + 34 * r.random() ** 1.6; satt(g[0], r.uniform(-1, 1) * y_ * .62, y_, .0, r.uniform(.5, 1.), r.uniform(-.5, .5))
    for i in range(16): T.sten(r, r.uniform(-1, 1) * 40, r.uniform(60, 104), r.uniform(.8, 2.8), is_, 1.)
    stor, liten = djur('mammut', stran=2500 if SNABB else 9000, vrid=.5, fas=.6), djur('mammut', stran=1500 if SNABB else 4000, fas=2.6, vrid=-.2)
    for c, x_, y_, q, v_ in ((stor, 3.05, 9.9, 9.4, math.pi + .50), (liten, -5.9, 21, 10, math.pi - .1), (liten, -10.4, 25, 8.6, math.pi + .1), (stor, -2.2, 30, 9.6, math.pi), (liten, 5.9, 16.5, 5.4, math.pi + .3)): satt(c, x_, y_, .02, q, v_)
    b_ = dis(ta(), (.82, .90, 1.02), 420, 24, .72, bort=5000); A = b_[0]; d = brus((H, B), (5, 2.2), 3)[..., None]; A = mix(A, V(.96, .95, .98), np.exp(-((Y - hor - .035) / .040) ** 2)[..., None] * d * .55 * sstep(20, 90, b_[2])); spara(ton(bland(A, .22, (1., 2.)), 1.0, 1.12, 1.10), 'ur-frusen')
SCENER = {'ur-frusen': istid}

def fossil():      # en ljus kalkplatta där allt har bevarats: en flygödla, fiskar, en ammonit, en räka och ormbunksblad
    from PIL import ImageDraw
    from scipy.ndimage import distance_transform_edt as avst
    from nordamerika import ammonit
    n, m = (309, 510) if SNABB else (927, 1530); px = 10 / m; grund = brus((n, m), (3, 4), 3, 8); steg_ = brus((n, m), (2.6, 3.4), 41, 7); fin = brus((n, m), (70, 105), 6, 4); h = .16 * grund + .11 * np.floor(steg_ * 9) + .016 * fin; ben, blad = np.zeros((n, m)), np.zeros((n, m))
    def rita(f, rund, hog, till=None):      # ritar en form och gör den rund efter avståndet till kanten
        nonlocal ben, blad
        q = Image.new('L', (m, n)); f(ImageDraw.Draw(q)); a = np.asarray(q) > 127; w = hog * np.sqrt(np.clip(1 - (1 - np.clip(avst(a) * px / rund, 0, 1)) ** 2, 0, 1)) * a
        if till: blad = np.maximum(blad, w)
        else: ben = np.maximum(ben, w)
    P = lambda q: [(a * m, b * n) for a, b in q]
    def streck(q, w0, w1=None, **k):      # ett ben längs punkterna, smalare mot slutet
        q = np.array(P(q)); w1 = w0 if w1 is None else w1; L_ = np.linspace(0, len(q) - 1, 60); Q = np.stack([np.interp(L_, np.arange(len(q)), gaussian_filter(q[:, i], 0)) for i in (0, 1)], 1); rita(lambda d: [d.ellipse([a - w * m, b - w * m, a + w * m, b + w * m], fill=255) for (a, b), w in zip(Q, np.linspace(w0, w1, 60))], w0 * 10, w0 * 14, **k)
    def led(x, y, w): rita(lambda d: d.ellipse([(x - w) * m, y * n - w * m, (x + w) * m, y * n + w * m], fill=255), w * 10, w * 15)
    # flygödlan: utbredda vingar över hela överkanten, huvudet åt höger
    kr = [(.560, .285), (.605, .270), (.650, .235), (.690, .190), (.722, .160)]; streck(kr, .0105, .0085); [led(*(np.array(kr[int(t)]) + (np.array(kr[int(t) + 1]) - kr[int(t)]) * (t % 1)), .0115) for t in np.linspace(0, 3.95, 17)]
    rita(lambda d: d.polygon(P([(.715, .175), (.728, .120), (.752, .098), (.785, .100), (.840, .125), (.905, .160), (.968, .200), (.905, .186), (.840, .178), (.780, .180), (.745, .200)]), fill=255), .10, .15); streck([(.735, .215), (.790, .204), (.860, .205), (.935, .222)], .0065, .0025); [streck([(.80 + i * .020, .165 + i * .006), (.808 + i * .021, .192 + i * .005)], .0032, .001) for i in range(7)]
    svans = [(.560, .285), (.500, .310), (.430, .330), (.350, .372), (.285, .430)]; streck(svans, .0075, .0025); rita(lambda d: d.polygon(P([(.290, .420), (.268, .410), (.238, .452), (.250, .482), (.282, .452)]), fill=255), .05, .04, till=1); [streck([(.575 + i * .013, .285 - i * .006), (.588 + i * .013, .335 - i * .006), (.606 + i * .012, .352 - i * .008)], .0032, .0018) for i in range(6)]
    for q in ([(.625, .255), (.560, .175), (.640, .110), (.500, .045), (.330, .038), (.150, .085), (.030, .165)], [(.645, .245), (.720, .310), (.690, .400), (.790, .385), (.890, .420), (.965, .520), (.992, .650)]):
        for i, (a, b, w) in enumerate(zip(q[:-1], q[1:], (.0105, .0095, .0080, .0068, .0052, .0036))): streck([a, b], w, w * .72); led(*a, w * 1.45)
        x_, y_ = q[2]; [streck([(x_, y_), (x_ + .018 * math.cos(v) + .004, y_ + .03 * math.sin(v))], .0028, .0012) for v in (-1.2, -.5, .2)]
    for q in ([(.555, .295), (.520, .390), (.455, .420), (.420, .470)], [(.565, .300), (.575, .400), (.530, .450)]): [streck([a, b], .0065, .0045) for a, b in zip(q[:-1], q[1:])]; [led(*a, .0085) for a in q[:-1]]; x_, y_ = q[-1]; [streck([(x_, y_), (x_ - .022 + .008 * i, y_ + .040)], .0024, .001) for i in range(4)]
    hud_ = Image.new('L', (m, n)); d = ImageDraw.Draw(hud_); d.polygon(P([(.030, .165), (.150, .085), (.330, .038), (.500, .045), (.640, .110), (.625, .255), (.560, .290), (.500, .235), (.330, .190), (.170, .195)]), fill=255); d.polygon(P([(.645, .245), (.720, .310), (.790, .385), (.890, .420), (.965, .520), (.992, .650), (.900, .560), (.780, .500), (.640, .470), (.570, .400)]), fill=255); hud_ = gaussian_filter(np.asarray(hud_, float) / 255, 5 * m / 1530) * (.55 + .45 * np.abs(np.sin((X_ := np.mgrid[0:n, 0:m][1] / m * 95) + np.mgrid[0:n, 0:m][0] / n * 60)) ** .5) * (.6 + .6 * brus((n, m), (9, 14), 77, 4))
    hal = Image.new('L', (m, n)); d = ImageDraw.Draw(hal); d.ellipse([.752 * m, .118 * n, .772 * m, .152 * n], fill=255); d.polygon(P([(.785, .135), (.815, .143), (.812, .160), (.788, .156)]), fill=255); hal = gaussian_filter(np.asarray(hal, float) / 255, 1.2)
    def fisk(x, y, s, v, fro):      # ett litet fiskskelett: skalle, kotor, revben, taggar och stjärt
        c, si = math.cos(v), math.sin(v); T_ = lambda q: [(x + (a * c - b * si) * s, y + (a * si + b * c) * s * ASP) for a, b in q]; rita(lambda d: d.polygon(P(T_([(.50, .01), (.42, -.07), (.30, -.115), (.22, -.10), (.20, .02), (.24, .11), (.34, .10), (.44, .06)])), fill=255), .05, .07); streck(T_([(.22, -.01), (0, -.02), (-.25, .0), (-.42, .01)]), .0045 * s * 6, .002 * s * 6)
        for i in range(17): a = .19 - i * .036; w = math.sin((i + 3) / 21 * math.pi); streck(T_([(a, -.015), (a - .035, .13 * w)]), .0024 * s * 5, .0008); streck(T_([(a, -.02), (a - .040, -.12 * w)]), .0022 * s * 5, .0008)
        for i in range(9): q = (i - 4) / 4; streck(T_([(-.42, .01 + q * .015), (-.56 + .05 * (1 - abs(q)), q * .16)]), .0024 * s * 5, .001)
        for i in range(8): streck(T_([(.05 - i * .025, -.125), (.02 - i * .028, -.21 + i * .012)]), .0018 * s * 5, .0008)
    fisk(.155, .835, .25, -.12, 1); fisk(.42, .925, .15, .10, 2); fisk(.105, .60, .12, .30, 3)
    for x0, y0, v, s in ((.985, .985, -2.35, .30), (.60, 1.04, -1.25, .15)):      # ormbunksblad
        L_ = np.linspace(0, 1, 34); X1 = x0 + np.cos(v + .5 * L_) * s * L_; Y1 = y0 + np.sin(v + .5 * L_) * s * L_ * ASP; streck(list(zip(X1, Y1)), .0036, .001, till=1)
        for i in range(2, 34):
            for sd in (-1, 1): w = v + .5 * L_[i] + sd * 1.12; l_ = .30 * s * math.sin(min(1, (1.03 - L_[i]) * 1.35) * 1.57) ; e = (X1[i] + math.cos(w) * l_, Y1[i] + math.sin(w) * l_ * ASP); streck([(X1[i], Y1[i]), ((X1[i] + e[0]) / 2 + .002, (Y1[i] + e[1]) / 2), e], .0042 * s / .3, .001, till=1)
    am = np.zeros((n, m)); at = np.zeros((n, m))
    for q in ((.80, .855, 1.02, .8), (.045, .36, .50, 2.), (.965, .30, .30, 4.)): a, t_ = ammonit(h, *q, hojd=.22); am = np.maximum(am, a); at = np.maximum(at, t_)
    ben = gaussian_filter(ben, .8) * (1 - hal * .95); upp = np.maximum(np.maximum(ben, am), blad * .5); nara_ = gaussian_filter((upp > .015).astype(float), 11 * m / 1530); tot = h * (1 - .75 * np.clip(nara_ * 1.4, 0, 1)) + np.maximum(np.maximum(ben * .52, am * .85), blad * .22) - .05 * np.clip(nara_, 0, 1) + hud_ * .02
    F = mix(V(.60, .46, .28), V(.84, .71, .50), sstep(.25, .75, grund * .5 + .5 * brus((n, m), (5, 8), 51, 6))[..., None]) * (.86 + .24 * fin)[..., None]; F = mix(F, V(.52, .33, .15), sstep(.60, .74, brus((n, m), (4, 7), 52, 7))[..., None] * .45); de = sstep(.022, .0, np.abs(brus((n, m), (13, 19), 60, 7) - .5)) * sstep(.55, .70, brus((n, m), (3, 5), 61, 3)); F = mix(F, V(.10, .06, .04), de[..., None] * .7)      # mörka mönster av mangan, som små grenar
    F = mix(F, V(.42, .25, .115), np.clip(hud_ * .62, 0, 1)[..., None]); F = mix(F, mix(V(.085, .040, .018), V(.30, .155, .065), brus((n, m), (20, 30), 14, 4)[..., None]), sstep(.004, .03, ben)[..., None]); F = mix(F, V(.11, .075, .040), (sstep(.004, .02, blad) * .88)[..., None]); F = mix(F, mix(V(.34, .17, .05), V(.72, .44, .17), brus((n, m), (14, 20), 15, 5)[..., None]), at[..., None] * .95); F = F * (1 - .38 * np.clip(nara_ - (upp > .015), 0, 1))[..., None]
    b_ = relief(tot, F, [((-.70, .62, .46), (1, .86, .66), 5.6, .03), ((.8, .2, .6), (.60, .70, 1.), .8, .4)], prov=48, ljus=((.66, .64, .66), .45)); G = np.stack([np.asarray(Image.fromarray(b_[0][..., i].astype(np.float32)).resize((B, H), Image.LANCZOS)) for i in range(3)], -1); G = G * (1.12 - .42 * sstep(.2, 1.2, ring(.35, .15)))[..., None]; spara(ton(G, 1.02, 1.12, 1.06, .2), 'ur-uraldrig')
SCENER['ur-uraldrig'] = fossil

def benspoke():      # skelettet av en tyrannosaurie som går igen i urskogen en månljus natt
    hor = .64; A = tona([(0, hexa('#060b1e')), (.35, hexa('#122349')), (.64, hexa('#2f4f84'))]); A = stjarnor(A, 420, 5, .5, .8, 8); man = ring(.27, .20); A = skiva(A, .27, .20, .085, (1.5, 1.75, 2.1), .006); A = A * (1 - .20 * sstep(.45, .75, brus((H, B), (26, 40), 8, 4)) * (man < .085))[..., None]; A = sken(A, .27, .20, (.30, .48, .95), .30, .9, 1.2); A = moln(.55, .44, .20, (.42, .55, .95), (.05, .08, .18), 1, A, hor, .75)
    scen(prov=72); luft((.10, .17, .40), .42); sol((-.45, .85, .55), (.50, .68, 1.), 1.7, .05); kamera((0, 0, 1.5), (0, 10, 1.5), 35, (0, (hor - .5) * H / B)); fond(A, 900, hor=hor, kz=1.5); r = R(8); m = knott(yta('mark', (.040, .055, .045), 1.), .7, .7, .2); falt_mark(lambda x, y: .30 * np.sin(x * .22 + 1) * np.sin(y * .13) + .05 * np.sin(x * 1.3 + y), m, (-400, 400), (1.4, 400))
    h_ = [V_(q) for q in ('fjall1', 'fjall2', 'sigill1', 'sigill2', 'tradorm1', 'tradorm3', 'arauk2')]; l_ = [V_(q) for q in ('bunke1', 'bunke2', 'fraken2', 'kotte2')]
    for i in range(46): y_ = r.uniform(24, 95); x_ = r.uniform(-1, 1) * y_ * .62; abs(x_ / y_ + .25) > .09 and (y_ > 42 or not .04 < x_ / y_ < .56) and satt(r.choice(h_), x_, y_, -.1, r.uniform(.7, 1.1), i)
    for x_, y_, q, c in ((-6.6, 13, .95, 4), (-9.5, 17, 1.1, 5), (14.2, 19, 1.0, 5), (-4.9, 23, .8, 6)): satt(h_[c], x_, y_, -.1, q, x_)
    for _ in range(80): y_ = 3.6 + 30 * r.random() ** 1.5; x_ = r.uniform(-1, 1) * y_ * .64; satt(r.choice(l_), x_, y_, -.05, r.uniform(.4, .9), r.uniform(0, 6))
    sk = djur('skelett_rex', glod=.10); satt(sk, 5.7, 16.2, .0, 9.8, math.pi + .42); [lampa((x_, y_, z_), (.38, .66, 1.), w, .8) for x_, y_, z_, w in ((1.6, 13.4, 4.6, 120), (5.4, 14.0, 2.4, 110), (9.6, 15.5, 3.4, 90))]
    b_ = dis(ta(), (.16, .27, .52), 34, 13, .93, bort=850); A = b_[0]; d = brus((H, B), (6, 4), 3, 5)[..., None]; A = mix(A, V(.30, .46, .80), np.exp(-((Y - hor - .06) / .10) ** 2)[..., None] * d * .62 * sstep(10, 26, b_[2])); A = A + V(.10, .20, .42) * np.exp(-(ring(.78, .42) / .42) ** 2)[..., None] * .55; spara(ton(bland(A, .5, (.55, 1.4)), 1.22, 1.10, 1.08), 'ur-spoklik')
    f = brus((300, 1530), (2.2, 5), 12, 6); a = sstep(.42, .78, f) * np.sin(np.linspace(0, math.pi, 300))[:, None] ** 1.2; kant = np.minimum(1, np.minimum(np.linspace(0, 1, 1530), np.linspace(1, 0, 1530)) * 14)[None]; spara(np.ones((300, 1530, 3)) * V(.66, .80, 1.), 'ur-spoklik', 'dimma', 60, a * .62 * kant, (1020, 200))
SCENER['ur-spoklik'] = benspoke

def bolid(x0, y0, x1, y1, r_, fro=1, ljus=1., b=B, h=H, varm=((3.4, 2.7, 1.7), (2.2, .95, .20), (.95, .22, .05))):      # en meteor med svans: huvudet i (x1, y1). Ger ljuset som läggs till
    yy, xx = np.meshgrid((np.arange(h) + .5) / h, (np.arange(b) + .5) / b, indexing='ij'); asp = b / h; dx, dy = (x1 - x0) * asp, y1 - y0; l_ = math.hypot(dx, dy); ux, uy = dx / l_, dy / l_; px, py = (xx - x1) * asp, yy - y1; s = -(px * ux + py * uy); t = px * -uy + py * ux; u = np.clip(s / l_, 0, 1); nb = brus((h, b), (9, 9 * asp), fro, 5) - .5; t = t + nb * .10 * r_ / .05 * u ** 1.1; vid = r_ * (.75 + 1.9 * u ** .7); fram_ = sstep(-r_ * .9, r_ * .2, s); kvar = (1 - u) ** 1.4 * fram_ * (s < l_)
    A = np.zeros((h, b, 3)); flamma = np.exp(-(t / (vid * .50)) ** 2) * kvar; mitt = np.exp(-(t / (vid * .22)) ** 2) * kvar ** 1.8; rok_ = np.exp(-(t / (vid * 1.15)) ** 2) * kvar ** .7 * (.55 + .9 * (nb + .5)); d = np.hypot(px, py) / r_; return A + (np.array(varm[2]) * rok_[..., None] * .55 + np.array(varm[1]) * flamma[..., None] * .9 + np.array(varm[0]) * (mitt * 1.1 + 1.6 * np.exp(-(d / .55) ** 2))[..., None] + np.array(varm[1]) * (np.exp(-(d / 1.9) ** 1.3) * .55)[..., None]) * ljus
def meteorregn():      # natten då stjärnorna föll: eldklot över havet, och långhalsar på udden som tittar upp
    hor = .66; A = tona([(0, hexa('#1a1030')), (.22, hexa('#4a1c3c')), (.46, hexa('#a23c2c')), (.62, hexa('#f08a3c')), (.66, hexa('#ffc070'))]) * .95; A = stjarnor(A, 380, 7, .36, .9, 10); A = moln(.10, .52, .21, (1.35, .52, .26), (.16, .06, .12), 1, A, hor, .9)
    for i, q in enumerate(((1.02, -.10, .705, .285, .046, 1.25), (.62, -.12, .455, .125, .017, .9), (.34, -.05, .165, .215, .021, .95), (.22, -.06, .085, .10, .010, .7), (.86, -.02, .775, .085, .009, .6), (1.02, .30, .90, .47, .012, .7), (.50, .13, .395, .27, .008, .6))): A = A + bolid(*q[:5], fro=30 + i, ljus=q[5])
    A = sken(A, .70, .29, (1.2, .50, .14), .30, .55, 1.2)
    scen(prov=64); luft((.52, .28, .30), .42); sol((.35, .75, .55), (1, .52, .22), 3.4, .06); kamera((0, 0, 2.2), (0, 10, 2.2), 35, (0, (hor - .5) * H / B)); fond(A, 900, hor=hor, kz=2.2); vatten((.022, .012, .016), .05, (.9, .24), .09); r = R(9); m = knott(yta('mark', (.060, .038, .028), 1.), .5, .7, .2); lava_ = yta('lava', (.9, .22, .02), .6, lyser=(1., .26, .03), styrka=5.)
    def udde(x, y, b, d, z): n_, m_ = 60, 120; u, v = np.meshgrid(np.linspace(-1, 1, m_), np.linspace(-1, 1, n_)); q = np.clip(1 - (u ** 2 + v ** 2) ** 1.0, -.4, 1); natform('udde', np.stack([x + u * b, y + v * d, np.sign(q) * np.abs(q) ** .6 * z + .35 * (brus((n_, m_), (5, 10), int(abs(x)) + 3, 4) - .5) * (q > 0)], -1).reshape(-1, 3), rutnat(n_, m_), m)
    udde(-26, 62, 24, 12, 2.2); udde(33, 78, 24, 14, 2.6); udde(4, 190, 60, 22, 5)
    a = [V_(q) for q in ('arauk1', 'arauk2', 'arauk3', 'tradorm3', 'ginkgo1')]; [satt(a[c], x_, y_, 1.2, q, x_) for c, x_, y_, q in ((0, -31, 62, .72), (1, -24.5, 60, .85), (2, -20, 58, .85), (1, -37, 66, .9), (3, -15.5, 59, .9), (3, -22, 56, .8), (0, 40, 80, .85), (1, 47, 78, .9), (2, 36, 76, .8), (3, 27, 73, 1.), (3, 43, 72, 1.1))]; [satt(a[r.randrange(4)], r.uniform(-50, 58), 190 + r.uniform(-8, 8), 3.5, r.uniform(.8, 1.2), i) for i in range(34)]
    lh = djur('langhals', vrid=.3); satt(lh, 21.5, 74, 1.5, 9.2, math.pi - .1); satt(lh, 14.0, 77, .7, 6.4, math.pi + .2); satt(lh, -11.5, 60, .6, 5.2, .1)
    for i in range(11): x_ = r.uniform(-1, 1) * 5.5; y_ = r.uniform(5.5, 9.5); abs(x_) > 2.4 and T.sten(r, x_, y_, r.uniform(.2, .6), m, .5)
    b_ = dis(ta(), (.95, .42, .18), 420, 40, .80, bort=880); A = b_[0]; spara(ton(bland(A, .42, (.8, 1.9)), 1.02, 1.12, 1.08), 'ur-stormfodd'); b2, h2 = 500, 300; q = bolid(1.0, -.06, .10, .86, .055, 4, 1., b2, h2, ((2.6, 2.2, 1.5), (2., .9, .22), (.9, .25, .06))); a = np.clip(q.max(-1), 0, 1); a = a * sstep(0, .06, np.minimum(np.linspace(0, 1, b2)[None], np.linspace(1, 0, b2)[None])) * sstep(0, .08, np.minimum(np.linspace(0, 1, h2)[:, None], np.linspace(1, 0, h2)[:, None])); spara(ton(q / np.maximum(a, .02)[..., None], kant=0) if False else np.clip(srgb(np.clip(q / np.maximum(q.max(-1), .05)[..., None], 0, 1)), 0, 1), 'ur-stormfodd', 'meteor', 76, a, (400, 240))
SCENER['ur-stormfodd'] = meteorregn

def tyrann():      # kungen själv: tyrannosaurien ryter på sin klippa, med vulkanen i guldljus bakom
    hor = .66; A = tona([(0, hexa('#3a0c14')), (.28, hexa('#8c2416')), (.50, hexa('#e8771e')), (.66, hexa('#ffd070'))]) * 1.05; A = moln(.42, .54, .20, (1.6, .74, .26), (.30, .07, .06), 1, A, hor, .95); A = sken(A, .30, .52, (1.6, .86, .26), .36, 1.0, 1.3)
    scen(prov=72); luft((.62, .34, .22), .50); sol((-.55, .60, .42), (1, .66, .26), 5.2, .04); sol((-.35, -1., .55), (1, .74, .46), 2.1, .4); kamera((0, 0, 1.9), (0, 10, 1.9), 35, (0, (hor - .5) * H / B)); fond(A, 7900, hor=hor, kz=1.9); r = R(5); n, m = (200, 520) if SNABB else (320, 900)
    y, x = np.meshgrid(np.linspace(3300, 6200, n), np.linspace(-3300, 3300, m), indexing='ij'); d = np.hypot(x + 1150, (y - 4700) * .9); ras = asar((n, m), (5, 11), 7); h = 1500 * np.exp(-(np.maximum(d - 170, 0) / 720) ** .92) - 260 * np.exp(-(d / 175) ** 2) + 260 * (ras - .4) * np.exp(-(d / 1700) ** 2); fjall(x, y, h - 60, lambda h, u, b: mix(V(.075, .040, .035), V(.20, .10, .065), b[..., None]))
    mk = knott(yta('mark', (.17, .085, .045), 1.), .6, .8, .2, [(.35, (.085, .042, .024)), (.65, (.26, .14, .070))]); falt_mark(lambda x, y: .5 * np.sin(x * .09 + 1) * np.sin(y * .05) + .08 * np.sin(x * .9 + y * .3) - .4, mk, (-900, 900), (1.5, 1500), n=360, m=420); a = [V_(q) for q in ('arauk1', 'arauk2', 'arauk3', 'kotte1', 'tradorm1')]
    for i in range(60): y_ = r.uniform(70, 420); satt(a[r.randrange(5)], r.uniform(-1, 1) * y_ * .66, y_, -.6, r.uniform(.8, 1.2), i)
    [satt(a[c], x_, y_, -.4, q, x_) for c, x_, y_, q in ((1, -17, 42, .9), (2, -12.5, 36, .8), (0, -24, 52, .9), (3, -7.6, 19, .9), (4, -10.8, 24, 1.))]
    st = L.stensort([(.065, .035, .024), (.17, .090, .055), (.30, .17, .10)]); [T.sten(r, *q, st, .55) for q in ((3.4, 7.7, 1.5), (5.6, 8.4, 2.1), (1.6, 8.0, .9), (7.4, 9.4, 1.9), (.5, 8.6, .5), (-4.4, 6.4, .7), (-5.6, 7.4, 1.1))]; benen = V_('ben1'); satt(benen, -3.6, 9.4, -.35, .62, .3)
    kung = djur('rex', gap=36, vrid=.55, ner=.30); satt(kung, 5.9, 12.6, .0, 9.8, math.pi + .62)
    b_ = dis(ta(), (1.25, .60, .22), 1500, 26, .86, bort=7000); A = b_[0]; G_ = np.exp(-((X - .15) / .055) ** 2) * sstep(.34, .10, Y) * .0; A = A + V(1.25, .62, .20) * stralar(.30, .50, 22, 5, .8) * .30; spara(ton(bland(A, .32, (.85, 1.9)), 1.04, 1.14, 1.10), 'ur-kunglig')
SCENER['ur-kunglig'] = tyrann

def langhals_():      # långhalsen för sig: den sträcker in halsen över fisken från höger
    scen(1020, 618, 80); luft((.72, .60, .58), .62); sol((-.60, .45, .55), (1, .72, .40), 4.6, .04); sol((-.45, -1., .7), (1, .86, .68), 2.1, .4); kamera((0, -13, 5.2), (0, 0, 5.2), 47); c = djur('langhals', vrid=.35, ner=.10); satt(c, 9.7, .9, -2.35, 9.2, math.pi + .16); G, a = skild(ta(), ljus=1.06, kontrast=1.12, matt=1.06); spara(G, 'ur-kolossal', 'djur', 82, a)
def langhalsar():      # floddeltat i kvällssol med en hjord långhalsar på väg över
    hor = .60; A = tona([(0, hexa('#5a6cb8')), (.26, hexa('#d08c9c')), (.46, hexa('#ffb468')), (.60, hexa('#ffe2a0'))]) * 1.03; A = moln(.62, .52, .21, (1.55, 1.0, .62), (.62, .40, .46), 1, A, hor, .9); A = sken(A, .20, .47, (1.5, .78, .26), .36, .95, 1.3); A = skiva(A, .20, .485, .042, (4.4, 3.2, 1.5), .008)
    scen(prov=64); luft((.66, .56, .60), .60); sol((-.55, .85, .32), (1, .66, .32), 4.8, .03); sol((.3, -1, .8), (1, .82, .64), 1.3, .4); kamera((0, 0, 2.6), (0, 10, 2.6), 35, (0, (hor - .5) * H / B)); fond(A, 7900, hor=hor, kz=2.6); vatten((.030, .030, .026), .035, (.9, .22), .05, y=(.3, 7800), x=(-4000, 4000)); r = R(11); mk = knott(yta('mark', (.17, .13, .060), 1.), .4, .7, .2, [(.35, (.080, .075, .030)), (.65, (.26, .19, .085))])
    def bank(x, y, b, d, z, fro): n_, m_ = 50, 140; u, v = np.meshgrid(np.linspace(-1, 1, m_), np.linspace(-1, 1, n_)); q = 1 - (u ** 2 + v ** 2) - .5 * (brus((n_, m_), (3, 8), fro, 4) - .5); natform('bank', np.stack([x + u * b, y + v * d, np.sign(q) * np.minimum(np.abs(q), .6) ** .6 * z], -1).reshape(-1, 3), rutnat(n_, m_), mk)
    for i, q in enumerate(((-24, 46, 19, 6, .7), (30, 58, 22, 8, .8), (-4, 96, 34, 9, .9), (-60, 120, 40, 14, 1.2), (70, 130, 40, 14, 1.2), (0, 230, 150, 26, 2.))): bank(*q, 20 + i)
    a = [V_(q) for q in ('arauk1', 'arauk2', 'arauk3', 'tradorm3', 'sekvoja1', 'ginkgo1')]; g = [V_(q) for q in ('fraken1', 'fraken2', 'siv1', 'bunke2', 'tradorm2')]
    for c, x_, y_, q in ((1, -29, 47, .85), (3, -24, 45, .9), (2, -35, 48, .8), (3, 24, 57, 1.), (0, 36, 60, .75), (1, 44, 60, .9), (5, 29, 59, .7), (0, -66, 121, .95), (4, -76, 122, .9), (1, -56, 118, 1.), (0, 72, 131, 1.), (4, 84, 132, .9), (2, 62, 126, 1.)): satt(a[c], x_, y_, .4, q, x_)
    for i in range(70): satt(a[r.randrange(6)], r.uniform(-150, 150), 232 + r.uniform(-14, 14), 1., r.uniform(.7, 1.1), i)
    for i in range(130): b_ = r.choice(((-24, 42.5, 17), (30, 52.5, 20), (-4, 89, 30))); satt(g[r.randrange(5)], b_[0] + r.uniform(-1, 1) * b_[2], b_[1] + r.uniform(-1, 2), .1, r.uniform(.7, 1.3), i)
    for i in range(26): x_ = r.choice((-1, 1)) * r.uniform(2.6, 5.4); satt(g[r.randrange(3)], x_, r.uniform(6.0, 9.), -.25, r.uniform(.5, .9), i)
    l1, l2 = djur('langhals', fas=.8), djur('langhals', fas=2.4, vrid=-.4); [satt(c, x_, y_, -.9, q, v_) for c, x_, y_, q, v_ in ((l1, -8, 92, 10, .15), (l2, 9, 96, 10, 0), (l1, 24, 100, 9, .1), (l2, -23, 104, 9.4, .1), (l1, 1, 101, 5, .1), (l2, -52, 150, 10, .1))]
    b_ = dis(ta(), (1.10, .70, .44), 620, 40, .84, bort=7000); A = b_[0]; A = A + V(1.2, .66, .26) * stralar(.20, .47, 20, 4, .7) * .24; spara(ton(bland(A, .3, (.9, 1.9)), 1.04, 1.12, 1.08), 'ur-kolossal'); langhals_()
SCENER['ur-kolossal'] = langhalsar
