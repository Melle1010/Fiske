# Nordens kort. Varje funktion är ett material och ger en bild (0-1) av kortets yta
from kortverktyg import *

@material('vanlig', (.91, .74), .042, 1.12, .05)
def vanlig(k):      # klart vatten över en ljus sandbotten, med solens nät
    x, y = k.vrid(40, 5, 5); v = y * .9 + x * .22 + (k.brus(60, 9, 3) - .5) * 34; r = .5 + .5 * np.sin(v / 9.5 * 6.283 / 1.6); h = 1.1 * r + .5 * k.brus(6, 3) + .35 * k.brus(1.4, 4, 2); sten = k.brus(1.1, 8, 1) > .86; F = skala(np.clip(.3 + .5 * k.brus(26, 6) + .2 * r, 0, 1), '#c9b78e', '#e9dcb8', '#f6eed6'); F = np.where(sten[..., None], F * .72, F)
    G = foto(k, h, F, [(SOL, (1, .97, .9), 2.6, .08)], styrka=.8); n1 = solnat(k, 34, 300, 11); G = G * (.60 + .42 * np.clip(n1, 0, 3.2))[..., None]; t = (k.Y / k.H)[..., None]; vatt = mix(hexa('#cdeef8'), hexa('#5fb3da'), t); return farga(G * mix(V(.74, .98, 1.12), V(.30, .70, 1.06), t) * .85 + vatt * .22, .95)
@material('vild', (.88, .76), .085, .95, .06, .3, .1)
def vild(k):      # björknäver med mossa som klättrar upp nerifrån
    x, y = k.vrid(50, 4, 3); h = .5 * k.brus((7, 60), 5, 4, x, y) + .25 * k.brus((1.6, 30), 6, 3, x, y); F = skala(np.clip(k.brus((16, 70), 8, 5, x, y) * .75 + k.brus((2, 24), 7, 3, x, y) * .25, 0, 1), '#c9b79a', '#e6ddcb', '#f4efe4', '#fbf9f3'); rng = np.random.default_rng(12); por = np.zeros_like(h); flik = np.zeros_like(h)
    for i in range(int(k.B * k.H / 210)):      # korkporerna: korta mörka streck längs stammen
        cx, cy, l, t = rng.uniform(0, k.B), rng.uniform(0, k.H), 2 + 15 * rng.random() ** 2.4, .45 + .75 * rng.random() ** 2; d = np.abs(x - cx) / l; por = np.maximum(por, sstep(1.25, .55, np.abs(y - cy) / (t * np.sqrt(np.clip(1.02 - d * d, .001, 1)))) * (d < 1) * rng.uniform(.45, 1))
    for i in range(5):      # flikar där det yttersta lagret har rullat upp sig, och den varma nävern under
        cx, cy, l, t = rng.uniform(.05, .95) * k.B, rng.uniform(.06, .94) * k.H, rng.uniform(16, 44), rng.uniform(1.6, 4.4); o = k.brus((30, 9), 30 + i, 3) - .5; d = np.clip(1 - ((x - cx) / l) ** 2, 0, 1); flik = np.maximum(flik, sstep(.0, .25, d) * sstep(t * d + .7, t * d - .3, np.abs(y - cy + o * 5)))
    h = h - 1.1 * por - 1.3 * flik; F = mix(F, skala(k.brus((3, 30), 21), '#7d5a40', '#b58c68', '#cfae8c'), (flik * .85)[..., None]); F = mix(F, hexa('#3a2c22'), (por * .88)[..., None])
    kant = (k.H - k.Y) - (9 + 30 * k.brus(34, 14, 4) ** 1.6 * 1.6) - 26 * sstep(26, 0, np.minimum(k.X, k.B - k.X)) * k.brus(26, 15, 3); mo = sstep(2.5, -3, kant + (k.brus(4, 17, 3) - .5) * 12); e, nr, c, _ = k.celler(2.3, 18, 1.); tov = np.clip(1.6 - c / 1.1, 0, 1); h = h + mo * (2.6 + 2.2 * k.brus(9, 19) + 1.5 * tov); gr = skala(np.clip(.25 + .5 * tov * k.var(nr, 3) + .5 * (k.brus(12, 20) - .3), 0, 1), '#1f2c0c', '#3f541b', '#66792e', '#8f9a4c')
    return farga(foto(k, h, mix(F, gr, mo[..., None]), [(SOL, (1, .95, .84), 3., .05)], 'vild', .9), .95), 1 - .42 * mo
@material('djuphavs', (.36, .13), .055, 1.10, .05)
def djuphavs(k):      # havets sandbotten långt nere, med vågmönster, stenar och det sista av solens nät
    x, y = k.vrid(56, 13, 5, 2); v = y + .34 * x; fas = v / 13. + (k.brus(30, 8, 2) - .5) * .7; r = np.abs(np.mod(fas, 1) * 2 - 1); r = r ** 1.5; h = 3.6 * r + .7 * k.brus(8, 3) + .5 * k.brus(1.6, 4, 2); e, nr, c, _ = k.celler(24, 31, 1.); st = k.var(nr, 5) > .86; b = 1.5 + 4 * k.var(nr, 6) ** 2; klot = np.sqrt(np.clip(1 - (c / b + .3 * (k.brus(4, 33, 2) - .5)) ** 2, 0, 1)) * st; h = np.maximum(h, h * (klot == 0) + klot * b * 1.1 + 1.5 * (klot > 0)); F = skala(np.clip(.35 * r + .65 * k.brus(20, 6), 0, 1), '#5f7f86', '#8fb0ae', '#c4d8cc'); F = np.where((klot > 0)[..., None], skala(k.var(nr, 9), '#2c4650', '#4d6d74', '#7d8f8c'), F)
    G = foto(k, h, F, [((-.35, .80, .50), (.55, .90, 1.), 3.4, .10)], 'djuphavs', .5); n1 = solnat(k, 30, 260, 5); t = (k.Y / k.H)[..., None]; G = G * (.5 + .55 * np.clip(n1, 0, 3.) * np.exp(-1.5 * t[..., 0]))[..., None] * mix(V(.42, .92, 1.15), V(.13, .40, .80), t ** .8); return farga(G * 1.2 + mix(hexa('#10587f'), hexa('#03101f'), t ** .7) * .25)
@material('frusen', (.90, .74), .066, 1.0, .03)
def frusen(k):      # klar is på en sjö: vita sprickor som går ner på djupet, bubblor på rad och rimfrost i kanterna
    h = 1.2 * k.brus(40, 3, 3) + .3 * k.brus(6, 4, 3); x, y = k.vrid(34, 7, 6); S = np.zeros_like(h); slojor = np.zeros_like(h)
    for stor, fro, styrka, slut in ((92, 41, 1., 15), (47, 44, .55, 7)):
        e, nr, c, mitt = k.celler(stor, fro, 1.1, x, y); ok = k.brus(50, fro + 1, 2); b = sstep(.36, .52, ok); S = np.maximum(S, styrka * b * np.exp(-(e / .55) ** 2)); sida = sstep(.35, .75, k.var(nr, fro + 2)); slojor = np.maximum(slojor, styrka * b * sida * np.exp(-e / slut) * (.35 + .9 * k.brus((5, 5), fro + 3, 4)))
    B_ = np.zeros_like(h); rng = np.random.default_rng(8)
    for i in range(round((16 if k.hog else 18) * k.mer)):      # bubblor som frös fast på väg upp
        cx, cy = rng.uniform(4, k.B - 4), rng.uniform(4, k.H);
        for j in range(rng.integers(2, 7)): r = rng.uniform(.6, 2.9) * (1 - .08 * j); d = np.hypot(k.X - cx - rng.uniform(-2.6, 2.6), (k.Y - cy) * 1.15) / r; cy -= r + rng.uniform(1.6, 4.5); B_ = np.maximum(B_, (.30 * sstep(1.05, .85, d) + .70 * np.exp(-((d - .92) / .16) ** 2)) * rng.uniform(.4, .95))
    u = np.minimum(np.minimum(k.X, k.B - k.X), np.minimum(k.Y, k.H - k.Y)); fr = sstep(.40, .75, k.brus(9, 61, 6) * .65 + .62 * np.exp(-u / 9)); nal = asar((k.n, k.m), (k.H / 9, k.B / 9), 63, 5, .9, 1.4); fr = np.clip(fr * (.4 + 1.0 * nal), 0, 1); djup = k.brus(46, 71, 4) * .65 + .35 * k.brus(15, 72, 4); F = skala(np.clip(djup, 0, 1), '#4f9cc8', '#8cc6e2', '#c3e4f2'); F = F + (1 - F) * np.clip(slojor * .75 + S * .95 + B_ * .8, 0, .97)[..., None]; F = mix(F, V(.93, .97, 1.), fr[..., None] * .92)
    G = foto(k, h - S * .9 + fr * 1.3, F, [(SOL, (1, .98, .95), 2.4, .04)], 'frusen', .9, grov=.22 + .6 * fr, glans=.5, lack=.5); return farga(G, 1.05)
def lavar(k, antal, fro, storst):      # runda lavar med ljusare kant och fransig form, 0-1
    rng = np.random.default_rng(fro); x, y = k.vrid(5, 1.7, fro + 60, 4); x, y = x + (k.brus(1.6, fro + 64, 2) - .5) * 1.6, y + (k.brus(1.6, fro + 65, 2) - .5) * 1.6; ut = np.zeros_like(k.X); yta_ = k.brus(1.7, fro + 66, 3)
    for i in range(round(antal * k.mer)): cx, cy, r, v = rng.uniform(0, k.B), rng.uniform(0, k.H), 1.5 + storst * rng.random() ** 2.2, rng.uniform(.7, 1.4); d = np.hypot((x - cx) * v, y - cy) / r; ut = np.maximum(ut, sstep(1.06, .82, d) * (.35 + .65 * np.exp(-((d - .8) / .2) ** 2)) * (.25 + .95 * yta_))
    return np.clip(ut, 0, 1)
def skiffer(k, fro, lager_=5, stor=70):      # klyvd sten: platta trappsteg med taggiga kanter. Ger höjden och var stegen är
    a = k.brus((stor, stor * 1.5), fro, 6) * lager_; t = np.floor(a); f = a - t; steg = t + sstep(0, .10, f); return steg * 1.15 + .30 * k.brus(3, fro + 1, 4) + .5 * k.brus((14, 40), fro + 2, 4), np.exp(-(f / .05) ** 2)
@material('spoklik', (.40, .18), .062, 1.0, .06)
def spoklik(k):      # en vittrad gravsten av skiffer med lavar, och dimma som kryper upp nerifrån
    h, steg = skiffer(k, 5, 5); F = skala(k.brus(24, 7) * .7 + .3 * k.brus(3, 8, 3), '#453e5c', '#6b6388', '#938bb0'); e, nr, c, _ = k.celler(30, 21, 1.1); lav = lavar(k, 15, 6, 12); F = mix(F, hexa('#a9b8a8'), (lav * .7)[..., None]); G = foto(k, h + .7 * lav, F, [(SOL, (.80, .78, 1.), 3.4, .05), ((.8, -.3, .4), (.55, .35, .95), .8, .3)], 'spoklik', .8, grov=.72)
    x, y = k.vrid(50, 16, 31, 3); di = k.brus((15, 62), 33, 5, x, y); t = k.Y / k.H; di = np.clip(sstep(.30, .85, di) * (.10 + .9 * sstep(.35, 1.05, t)), 0, 1); return farga(mix(G, hexa('#a597cf'), (di * .62)[..., None]))
RUNOR = [[(.5, 0, .5, 1), (.5, .05, 1, .3), (.5, .4, 1, .65)], [(.35, 0, .35, 1), (.35, 0, .85, .35), (.85, .35, .85, 1)], [(.4, 0, .4, 1), (.4, .3, .9, .5), (.9, .5, .4, .7)], [(.5, 0, .5, 1), (.15, .35, .85, .62)], [(.35, 0, .35, 1), (.35, 0, .85, .22), (.85, .22, .35, .48), (.35, .48, .85, 1)], [(.35, 0, .35, 1), (.85, .1, .35, .5), (.35, .5, .85, 1)], [(.25, 0, .25, 1), (.75, 0, .75, 1), (.25, .3, .75, .6)], [(.5, 0, .5, 1)], [(.5, 0, .5, 1), (.15, .25, .5, 0), (.5, 0, .85, .25)], [(.3, 0, .3, 1), (.3, 0, .8, .2), (.8, .2, .3, .45), (.3, .5, .8, .75), (.8, .75, .3, 1)], [(.5, 0, .5, 1), (.1, 0, .5, .45), (.9, 0, .5, .45)], [(.5, 0, .5, 1), (.5, 0, .9, .3)]]      # raka streck, som man högg dem
def runband(k, P, bredd, fro):      # ett band med runor längs punkterna P: ger ristningen 0-1 och var färgen är
    P = np.asarray(P, float); u = np.linspace(0, 1, len(P)); f = np.linspace(0, 1, 90); from_ = np.stack([np.interp(f, u, P[:, i]) for i in (0, 1)], -1); from_ = gaussian_filter(from_, (5, 0), mode='nearest'); T_ = np.gradient(from_, axis=0); T_ /= np.linalg.norm(T_, axis=1)[:, None]; N_ = np.stack([-T_[:, 1], T_[:, 0]], -1); r = k.linje(from_ + N_ * bredd / 2, 1.5); r = np.maximum(r, k.linje(from_ - N_ * bredd / 2, 1.5)); s_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(from_, axis=0), axis=1))]); rng = np.random.default_rng(fro); q = 4.
    while q < s_[-1] - 9:
        b = bredd * .42
        for x0, y0, x1, y1 in RUNOR[rng.integers(len(RUNOR))]:
            L_ = [];
            for x, y in ((x0, y0), (x1, y1)): p = q + x * b; c = np.array([np.interp(p, s_, from_[:, i]) for i in (0, 1)]); nn = np.array([np.interp(p, s_, N_[:, i]) for i in (0, 1)]); L_.append(c + nn * (y - .5) * bredd * .74)
            r = np.maximum(r, k.linje(L_, 1.45))
        q += bredd * .56
    return r
def granit(k, fro, *farger):      # korn av fältspat, kvarts och glimmer: ger (höjd, färg)
    e, nr, c, _ = k.celler(1.7, fro, 1.); v = k.var(nr, fro + 1); F = skala(np.clip(k.brus(34, fro + 2) * .75 + .25 * k.brus(7, fro + 3), 0, 1), *farger); F = F * np.where(v < .13, .50, np.where(v > .86, 1.22, 1.))[..., None]; return 2.2 * k.brus(40, fro + 4, 4) + .9 * k.brus(7, fro + 5, 4) + .55 * k.brus(1.5, fro + 6, 2), F
@material('uraldrig', (.83, .70), .066, 1.0, .10, .45)
def uraldrig(k):      # en runsten av granit: ristade band med runor, nötta av tusen år, och lavar
    h, F = granit(k, 3, '#7d766a', '#a89f8e', '#c9c1b0', '#e0d9ca'); B_, H_ = k.B, k.H; P = [(B_ * 1.1, H_ * .30), (B_ * .86, H_ * .47), (B_ * .80, H_ * .62), (B_ * .90, H_ * .77), (B_ * .72, H_ * .93), (B_ * .2, H_ * .97), (-9, H_ * .93)] if k.hog else [(B_ * .42, -8), (B_ * .52, H_ * .26), (B_ * .70, H_ * .42), (B_ * .90, H_ * .38), (B_ * .955, H_ * .66), (B_ * .80, H_ * .94), (B_ * .4, H_ * .95), (-9, H_ * .80)]
    r = runband(k, P, 17, 4); nott = sstep(.22, .55, k.brus(22, 12, 4)); r = r * (.55 + .45 * nott); F = mix(F, hexa('#9a4a2c'), (r * .85 * sstep(.28, .5, k.brus(11, 14, 4)))[..., None]); lav, gul = lavar(k, 20, 9, 12), lavar(k, 7, 19, 8)
    F = mix(F, hexa('#a3b08c'), (lav * .75)[..., None]); F = mix(F, hexa('#c9a040'), (gul * .6)[..., None]); return farga(vitt(foto(k, h - 1.7 * r + .5 * lav + .4 * gul, F, [(SOL, (1, .92, .78), 3.3, .04)], 'uraldrig', .8), .35))
@material('manfisk', (.32, .15), .070, 1.05, .05)
def manfisk(k):      # månens yta på nära håll: kratrar och damm i blått nattljus
    h = 3.4 * k.brus(60, 3, 4) + 1.3 * k.brus(9, 4, 4) + .5 * k.brus(1.8, 5, 2); a = k.brus(70, 6, 4); rng = np.random.default_rng(14); x, y = k.vrid(16, 1.6, 8, 3)
    for s_ in sorted(1.1 + 22 * rng.random(round((150 if k.hog else 170) * k.mer)) ** 7)[::-1]:      # de stora först, så att de små ligger ovanpå
        cx, cy = rng.uniform(-5, k.B + 5), rng.uniform(-5, k.H + 5); d = np.hypot(x - cx, y - cy) / s_; p = (int(np.clip(cy, 1, k.H - 1) * k.k), int(np.clip(cx, 1, k.B - 1) * k.k)); h = mix(h, h[p] + (h - h[p]) * .25, sstep(1.25, .8, d)); h = h + s_ * .34 * (np.exp(-((d - 1) / .20) ** 2) * .62 - .95 * np.exp(-(d / .78) ** 4) + .20 * np.exp(-((d - 1.5) / .5) ** 2)); a = a + .16 * np.exp(-(d / 1.9) ** 2) * (rng.random() < .35)
    F = skala(np.clip(a, 0, 1), '#6f7690', '#98a0b8', '#c3c9da'); G = foto(k, h, F, [((-.72, .52, .36), (.82, .90, 1.), 4.2, .012), ((.7, -.4, .5), (.20, .32, .75), .8, .4)], None, .16); return farga(G * V(.62, .78, 1.22), 1.)
def ruta(k, scen_, lj, fro, antal, flytt=0.):      # en fönsterruta i regn med scenen suddig bakom
    A = las_scen(scen_); n0, m0 = A.shape[:2]; q = max(k.B / m0, k.H / n0); yy = (k.Y - k.H / 2) / q + n0 / 2; xx = (k.X - k.B / 2) / q + m0 / 2 + flytt * m0; S = lambda s: np.stack([map_coordinates(gaussian_filter(A[..., i], s), [yy, xx], order=1, mode='reflect') for i in range(3)], -1); G = S(20) * lj; h, rad = droppar(k, antal, fro); return med_droppar(k, G, h, rad, bild=S(7) * lj * 1.25), h
@material('stormfodd', (.40, .20), .070, .95, .05, .30)
def stormfodd(k):      # regn på rutan i fyren, med stormen utanför
    G, h = ruta(k, 'stormfodd', 1.15, 7, 420 if k.hog else 640, .12); return farga(G * V(.86, .97, 1.12))
@material('mytisk', (.34, .19), .085, .95, .05, .45, .3)
def mytisk(k):      # ametist: ett täcke av sexkantiga kristallspetsar, ljusast i topparna
    h = np.full(k.X.shape, -3.); F = np.ones(k.X.shape + (3,)) * hexa('#2a1050'); topp = np.zeros_like(h)
    for stor, fro, andel in ((12.5, 5, 1.), (25., 9, .42)):      # små överallt, och några stora som sticker upp
        rng = np.random.default_rng(fro); i, j = np.meshgrid(np.arange(-1, k.H / stor + 2), np.arange(-1, k.B / stor + 2), indexing='ij'); cx, cy = ((j + .5 * (i % 2) + rng.uniform(-.3, .3, i.shape)) * stor).ravel(), ((i + rng.uniform(-.3, .3, i.shape)) * stor).ravel()
        for a, b in zip(cx, cy):
            if rng.random() > andel: continue
            r = stor * rng.uniform(.62, .92); v0 = rng.uniform(0, 1.05); f = rng.uniform(.85, 1.2, 6); lx, ly = rng.normal(0, .10, 2); fa = mix(hexa('#5f2ba6'), hexa('#a873e0'), rng.random()) * rng.uniform(.8, 1.15); o = rng.uniform(-1.5, 1.5); q = r * 1.5; dx, dy = k.X - a, k.Y - b; m = (np.abs(dx) < q) & (np.abs(dy) < q)
            if not m.any(): continue
            dx, dy = dx[m], dy[m]; e = np.max([(dx * math.cos(v0 + w * math.pi / 3) + dy * math.sin(v0 + w * math.pi / 3)) / f[w] for w in range(6)], 0) / r; z = r * .80 * (1 - e) + lx * dx + ly * dy + o + (3 if stor > 20 else 0); b_ = (e < 1.15) & (z > h[m]); ij = np.where(m); ij = ij[0][b_], ij[1][b_]; h[ij] = z[b_]; topp[ij] = np.clip(1 - e[b_], 0, 1); F[ij] = fa
    F = mix(F * .40, F * 1.1 + V(.10, .06, .14), sstep(.0, .75, topp)[..., None]); G = foto(k, h, F, [(SOL, (1, .88, 1.), 3., .04), ((.7, -.5, .5), (.65, .45, 1.), 1.3, .2)], 'mytisk', .9, grov=.28, glans=.6, lack=.15); L = (G @ V(.3, .59, .11))[..., None]; L = np.minimum(L, np.percentile(L, 96)); G = L * V(1.40, .60, 2.6)      # allt ljus som går genom ametisten blir violett
    return farga(bland(G, .3, (.7, 1.8), (4, 10)))
def snodd(k, y0, r, fro=1):      # ett tvinnat guldsnöre längs hela bredden: ger (höjd, var det är)
    d = (k.Y - y0) / r; z = np.sqrt(np.clip(1 - d * d, 0, 1)); w = np.abs(np.mod(k.X / (r * 1.5) + d * .55, 1) * 2 - 1); return z * r * (.72 + .42 * np.sqrt(np.clip(1 - w ** 2, 0, 1))), np.abs(d) < 1
@material('kunglig', (.25, .145), .060, 1.05, .05)
def kunglig(k):      # tung röd sammet i djupa veck, med ett snöre av guld längst ner
    t = k.Y / k.H; x = k.X + (k.brus((150, 40), 5, 2) - .5) * 26 + 7 * np.sin(t * 2.2) * (k.X / k.B - .5) * 4; u = k.brus((900, 30), 7, 3, x, k.Y * 0 + 40) ; f = np.sin(x / (27 if k.hog else 31) * 6.283 + 2.4 * u); h = 7.5 * (f * .5 + .5) ** .8 + 3.2 * k.brus((110, 14), 8, 3, x, k.Y) + .22 * k.brus(1.2, 9, 1); g, ar = snodd(k, k.golv - 6.5, 3.8); g2, ar2 = snodd(k, k.golv - 13.2, 1.7); ar = ar | ar2; g = np.maximum(g, g2)
    F = np.where(ar[..., None], hexa('#e9b44a'), skala(k.brus(30, 11), '#8e0a14', '#a80f1b', '#bd1a24')); h = np.where(ar, 9.5 + g * 1.4, h); m = bild_ = None
    def fix(): p = bpy.data.materials['yta'].node_tree.nodes['Principled BSDF']; p.inputs['Sheen Weight'].default_value = .8; p.inputs['Sheen Roughness'].default_value = .35; p.inputs['Sheen Tint'].default_value = (1., .32, .28, 1)
    G = foto(k, h, F, [((-.62, .55, .48), (1, .86, .72), 3.6, .05)], 'kunglig', .8, grov=np.where(ar, .28, .72), metall=np.where(ar, .9, 0.), extra=fix); return farga(G)
@material('gudomlig', (.94, .84), .045, 1.0, .05)
def gudomlig(k):      # vit marmor med ådror av guld, i morgonljus
    x, y = k.vrid(46, 22, 3, 5); a = np.abs(k.brus((60, 90), 6, 5, x + .6 * y, y - .5 * x) - .5); b = np.abs(k.brus((34, 60), 9, 5, x + .6 * y, y - .5 * x) - .5); gra = .75 * np.exp(-a / .035) + .35 * np.exp(-b / .02); x, y = k.vrid(40, 15, 13, 6); c = np.abs(k.brus((85, 120), 16, 3, x + .8 * y, y - .7 * x) - .5); bredd = .0012 + .016 * k.brus(30, 18, 3) ** 2.4; gu = sstep(bredd * 1.5, bredd * .6, c); F = skala(np.clip(k.brus(40, 21) * .8 + .1, 0, 1), '#f3e6c8', '#fbf4e2', '#fffdf6'); F = mix(F, hexa('#c9b494'), np.clip(gra * .55, 0, 1)[..., None]); F = mix(F, hexa('#e2a22c'), gu[..., None])
    G = foto(k, .5 * k.brus(50, 3, 2) + .55 * gu, F, [(SOL, (1, .93, .78), 2.9, .06)], 'gudomlig', .75, grov=mix(.16, .26, gu), metall=gu * .85, glans=.5, lack=.3); return farga(vitt(G, .75), 1.02)
@material('saga', (.29, .15), .064, .72, .05)
def saga(k):      # barken på det förtrollade trädet, med mossa och små lyktor av svamp och eldflugor
    x = k.X + (k.brus((60, 26), 3, 4) - .5) * 34; r = asar((k.n, k.m), (k.H / 95, k.B / 15), 5, 6, .9, 1.5); v = np.abs(np.sin(x / 17 * 3.1416 + 3 * k.brus((120, 30), 8, 3))) ** .7; h = 5.4 * v + 3.8 * r + .9 * k.brus((9, 2.2), 9, 4); F = skala(np.clip(.65 * v * k.brus(20, 10) * 1.6 + .35 * r, 0, 1), '#1d1a4a', '#3c3786', '#6660b8'); mo = sstep(.52, .70, k.brus(26, 12, 5)) * (1 - v * .4); F = mix(F, skala(k.brus(3, 13, 3), '#0d4f55', '#2f9c8e', '#7fe0c4'), (mo * .8)[..., None]); G = foto(k, h + 1.6 * mo * k.brus(2, 15, 3), F, [(SOL, (.72, .78, 1.), 3.2, .05), ((.8, -.45, .35), (.25, .85, .85), 1.3, .15)], 'saga', .8)
    rng = np.random.default_rng(11)
    for i in range(round(38 * k.mer)): cx, cy, s_ = rng.uniform(0, k.B), rng.uniform(0, k.H), rng.uniform(.5, 1.25); d = np.hypot(k.X - cx, k.Y - cy) / s_; f = (hexa('#ffe08a'), hexa('#8ff5e6'), hexa('#d8b8ff'))[i % 3]; G = G + f * (2.2 * np.exp(-d ** 2) + .22 * np.exp(-d / 3.2))[..., None] * rng.uniform(.4, 1)
    return farga(G)

