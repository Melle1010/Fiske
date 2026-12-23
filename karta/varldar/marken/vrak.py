# Bygger de tre vraken i Skeppsvraket i Blender och tar bilder av dem rakt uppifrån.
#   prototyp/img/varldar/korallhavet/marken/vrak.webp    allt på en bild (RUTOR): det som ligger under vattnet, färgat av djupet, och det som sticker upp
#   prototyp/img/varldar/korallhavet/marken/vrak.bin     det som sticker upp, som modeller till 3D-vyn
# Kör: python3 karta/varldar/marken/vrak.py [segel|last|tral ... | packa | modeller] [--snabb]      utan namn: allt, några minuter. packa = lägg ihop bilderna och modellerna igen. Behöver bpy, numpy och Pillow
# Mått i meter: x = framåt, y = åt vänster (uppåt i bilden), z = uppåt, vattenytan är z = 0. På kartan ligger bilden vriden (v), så solen vrids åt andra hållet.
import json, math, os, struct, sys, tempfile
import numpy as np
HAR = os.path.dirname(os.path.abspath(__file__)); UT = os.path.join(HAR, '..', '..', '..', 'prototyp', 'img', 'varldar', 'korallhavet', 'marken'); TMP = os.path.join(tempfile.gettempdir(), 'vrak-bilder'); SNABB = '--snabb' in sys.argv
U = .0255; R = math.radians; sstep = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); mix = lambda a, b, t: a + (b - a) * t
A3 = lambda *q: np.array(q, float)

# ---------------- brus ----------------
_T = np.random.default_rng(7).random((64, 64, 64))
def brus(P, skala=1., fro=0):      # mjukt slumptal 0-1 i rummet
    q = np.asarray(P, float) * skala + fro * 17.31 + 1000; i = np.floor(q).astype(int); f = q - i; f = f * f * (3 - 2 * f); s = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): s = s + _T[(i[..., 0] + a) & 63, (i[..., 1] + b) & 63, (i[..., 2] + c) & 63] * np.where(a, f[..., 0], 1 - f[..., 0]) * np.where(b, f[..., 1], 1 - f[..., 1]) * np.where(c, f[..., 2], 1 - f[..., 2])
    return s
fbrus = lambda P, s=1., fro=0: brus(P, s, fro) * .55 + brus(P, s * 2.3, fro + 1) * .28 + brus(P, s * 5.1, fro + 2) * .17
def vrid(x=0, y=0, z=0):      # grader, runt axlarna i ordningen x, y, z
    a, b, c = R(x), R(y), R(z); X = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); Y = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]]); Z = np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]]); return Z @ Y @ X

# ---------------- bygget: ytor, rör och lådor med färg i hörnen ----------------
TRA, STAL, REP, KORALL = 'tra', 'stal', 'rep', 'korall'
class Bygge:
    gles = 1      # 2 = färre punkter, till 3D-vyn
    def __init__(s, fro): s.d = {}; s.M = [(np.eye(3), np.zeros(3))]; s.rng = np.random.default_rng(fro)
    def lage(s, rot=np.eye(3), pos=(0, 0, 0)): Q, p = s.M[-1]; s.M.append((Q @ rot, Q @ np.array(pos, float) + p))
    def ut(s): s.M.pop()
    def till(s, P): Q, p = s.M[-1]; return np.asarray(P, float) @ Q.T + p
    def lagg(s, mat, V, F, C, ny=False):      # C: en färg, eller en färg per hörn
        V = np.asarray(V, float).reshape(-1, 3); C = np.broadcast_to(np.asarray(C, float), V.shape) if np.ndim(C) < 2 else np.asarray(C, float); q = s.d.setdefault(mat, [[], [], [], 0]); q[0].append(s.till(V)); q[1] += [tuple(int(i) + q[3] for i in f) for f in F]; q[2].append(C); q[3] += len(V)
    def nat(s, mat, P, C, behall=None):      # rutnät av punkter. behall[i, j] = finns rutan?
        P = np.asarray(P, float); C = np.asarray(C, float)
        if s.gles > 1: h, b = P.shape[:2]; I, J = (np.unique(np.r_[np.arange(0, q, s.gles + (q > 18)), q - 1]) if q > 2 else np.arange(q) for q in (h, b)); behall = behall if behall is None else behall[np.ix_(I[:-1], J[:-1])]; P = P[np.ix_(I, J)]; C = C if C.ndim < 2 else C[np.ix_(I, J)]
        h, b = P.shape[:2]; F = [(i * b + j, i * b + j + 1, (i + 1) * b + j + 1, (i + 1) * b + j) for i in range(h - 1) for j in range(b - 1) if behall is None or behall[i, j]]
        if F: s.lagg(mat, P, F, C if np.ndim(C) < 2 else np.asarray(C).reshape(-1, 3))
    def ror(s, mat, L, r, farg, n=8, slut=True):      # ett rör genom punkterna. r = en radie, eller en per punkt
        L = np.asarray(L, float); r = np.broadcast_to(r, len(L)); P = []; fore = None
        if s.gles > 1: I = np.unique(np.r_[np.arange(0, len(L), 2 + (len(L) > 9)), len(L) - 1]); L, r, n = L[I], r[I], min(n, 6) if r.max() < .4 else 12
        for i, p in enumerate(L):
            t = L[min(i + 1, len(L) - 1)] - L[max(i - 1, 0)]; t = t / (np.linalg.norm(t) or 1); a = np.cross(t, fore if fore is not None else (A3(0, 0, 1) if abs(t[2]) < .9 else A3(0, 1, 0))); a = a / np.linalg.norm(a); b = np.cross(a, t); fore = b; P.append([p + r[i] * (a * math.cos(v) + b * math.sin(v)) for v in np.linspace(0, 2 * math.pi, n, endpoint=False)])
        P = np.array(P); k = len(L); F = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(k - 1) for j in range(n)] + ([tuple(range(n))[::-1], tuple((k - 1) * n + j for j in range(n))] if slut else []); s.lagg(mat, P.reshape(-1, 3), F, s.skift(P.reshape(-1, 3), farg))
    def lada(s, mat, mitt, matt, farg, rot=np.eye(3)):
        h = np.array(matt, float) / 2; V = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]) * h @ rot.T + np.array(mitt, float); s.lagg(mat, V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], s.skift(V, farg))
    def skift(s, P, farg, m=.35): return np.clip(np.asarray(farg) * (1 - m / 2 + m * fbrus(s.till(P), 1.7, 3))[..., None], 0, 1)
    def planka(s, P0, P1, bredd, tjock, farg, normal, mat=TRA):      # en bräda från P0 till P1
        P0, P1 = np.asarray(P0, float), np.asarray(P1, float); n = max(2, int(np.linalg.norm(P1 - P0) / .7) + 1) if s.gles < 2 else 2; d = (P1 - P0) / np.linalg.norm(P1 - P0); sid = np.cross(normal, d); sid /= np.linalg.norm(sid) or 1; N = np.asarray(normal, float); L = np.linspace(P0, P1, n)
        V = np.concatenate([[q + sid * bredd / 2, q - sid * bredd / 2, q - sid * bredd / 2 - N * tjock, q + sid * bredd / 2 - N * tjock] for q in L]); F = [(i * 4 + j, i * 4 + (j + 1) % 4, i * 4 + 4 + (j + 1) % 4, i * 4 + 4 + j) for i in range(n - 1) for j in range(4)] + [(3, 2, 1, 0), tuple((n - 1) * 4 + j for j in range(4))]; s.lagg(mat, V, F, s.skift(V, farg))

# ================= SEGELSKEPPET: ligger på sidan med brutna master, och fören mot grundet =================
def skrov(x, t, sida, L, B, D, bak=.75):      # en punkt på ett skrov: x framåt, t = 0 vid kölen till 1 vid relingen
    u = np.clip(x / (L / 2), -1, 1); fram = np.maximum(u, 0); akt = np.maximum(-u, 0); b = B / 2 * np.where(u > 0, np.clip(1 - fram ** 2.6, 0, 1) ** .75, np.clip(1 - (akt * .93) ** 4, 0, 1) ** .5 * bak + (1 - bak) * (1 - akt ** 2)); full = mix(.42, 1.05, np.maximum(fram ** 2.2, akt ** 3 * .8))      # rund mitt på, vass i stäven
    y = b * np.clip(1 - np.clip(1 - t, 0, 1) ** 2.2, 0, 1) ** full; spr = .9 * fram ** 2.2 + .7 * akt ** 2; return np.stack([x + 1.1 * fram ** 3 * t - .5 * akt ** 3 * t, sida * y, -D * .55 + (D + spr) * t ** 1.12 + .45 * fram ** 4 * (1 - t)], -1)

def segel():
    S = Bygge(11); rng = S.rng; L, B, D = 26., 7.2, 4.6; S.lage(vrid(x=52, y=-3.2, z=0), (0, 1.2, -1.85))      # lutar åt styrbord (nedåt i bilden), fören högre
    MORK, LJUS, RELING = A3(.20, .135, .085), A3(.42, .31, .205), A3(.27, .20, .14); P = lambda x, t, s: skrov(np.asarray(x, float), np.asarray(t, float), s, L, B, D)
    def hal(x, t, s): return max(np.exp(-((x + 3.2) / 2.6) ** 2 - ((t - .62) / .26) ** 2) * 1.35 if s > 0 else 0, np.exp(-((x - 5.6) / 1.5) ** 2 - ((t - .45) / .2) ** 2) if s > 0 else 0, np.exp(-((x + 11) / 2.2) ** 2) * .9)
    for sida in (1, -1):      # bordläggningen, bräda för bräda. En del saknas, och en del har lossnat
        for j in range(19):
            t0, t1 = j / 19, (j + .93) / 19; x = -L / 2 + rng.uniform(-3, 0)
            while x < L / 2:
                xx = x + rng.uniform(3, 6.2); a, b = max(x, -L / 2), min(xx - .03, L / 2 - .02); x = xx
                if b - a < .3: continue
                m = (a + b) / 2; skada = hal(m, (t0 + t1) / 2, sida); lucka = rng.random() < .035 + 1.0 * max(0, skada - .30)
                if lucka and (skada < .55 or rng.random() < .8): continue
                if skada > .2 and rng.random() < .5: b = a + (b - a) * rng.uniform(.4, .9)      # avbruten
                n = max(3, int((b - a) / .45)); X = np.linspace(a, b, n); los = rng.random() < .05 + .3 * skada; ut = np.linspace(0, rng.uniform(.05, .35), n) if los else np.zeros(n); G = np.stack([P(X, np.full(n, tt), sida) for tt in (t0, (t0 + t1) / 2, t1)]); dN = np.stack([np.zeros(n), np.full(n, sida * .8), np.full(n, -.4)], -1); G = G + dN * (ut + rng.uniform(0, .025))[None, :, None]
                f = mix(MORK, LJUS, rng.uniform(0, .75)) * (1.0 if j < 13 else .86); G2 = G - dN * .09; V = np.concatenate([G, G2[::-1]]); S.nat(TRA, V, S.skift(V, f, .5))
    for i, x in enumerate(np.linspace(-L / 2 + .8, L / 2 - 1.0, 34)):      # spanten: syns i hålen, och några sticker upp där bordläggningen är borta
        for sida in (1, -1):
            t1 = 1.0 if not (sida > 0 and -6.5 < x < 0) else rng.uniform(.72, 1.0); T = np.linspace(0, t1, 11); q = P(np.full(11, x), T, sida); q[:, 1] -= sida * .16; S.ror(TRA, q, .105, MORK * 1.15, 6)
    for t, r in ((0, .2),): S.ror(TRA, [P(x, t, 1) * A3(1, 0, 1) - A3(0, 0, .16) for x in np.linspace(-L / 2, L / 2 - .3, 20)], r, MORK, 6)      # kölen
    S.ror(TRA, [P(L / 2 - .02, t, 1) * A3(1, 0, 1) + A3(.12, 0, 0) for t in np.linspace(0, 1.12, 8)], .2, MORK, 6)      # förstäven
    for sida in (1, -1):      # relingen
        for a, b in ((-12.4, -6.8), (-5.9, -2.6), (-.2, 6.6), (7.3, 12.7)) if sida > 0 else ((-12.4, -1), (0, 12.7)): X = np.linspace(a, b, 14); q = P(X, np.ones(14), sida) + A3(0, 0, .05); S.nat(TRA, np.stack([q + A3(0, .16 * sida, 0), q - A3(0, .22 * sida, 0)]), RELING); S.ror(TRA, q + A3(0, 0, .0), .085, RELING * 1.2, 6)
    # däcket: smala plankor längs skeppet, med luckor ner i lasten och ett stort hål
    dz = lambda x: P(x, .84, 1)[2]; halv = lambda x: P(x, .84, 1)[1] - .12
    for k in range(-14, 15):
        y = k * .245; x = -L / 2 + rng.uniform(-2, 0)
        while x < L / 2 - .4:
            xx = x + rng.uniform(2.4, 5); a, b = max(x, -L / 2 + .3), min(xx - .03, L / 2 - .5); x = xx
            for a, b in [(a, b)]:
                X = np.arange(a, b, .35)
                ok = [q for q in X if abs(y) < halv(q) and not (abs(q - 2.1) < 1.35 and abs(y) < 1.15) and not (abs(q + 6.4) < 1.1 and abs(y) < 1.0) and (q + 3.4) ** 2 / 5.5 + (y - 1.6) ** 2 / 2.2 > .7 + .6 * rng.random()]
                if len(ok) < 2 or rng.random() < .05: continue
                S.planka((ok[0], y, dz(ok[0]) + .02), (ok[-1] + .2, y, dz(ok[-1]) + .02 + (rng.uniform(.05, .4) if rng.random() < .05 else 0)), .225, .06, mix(A3(.33, .27, .20), A3(.50, .43, .33), rng.random()), (0, 0, 1))
    for x in np.arange(-L / 2 + 1, L / 2 - 1.2, .95): S.planka((x, -halv(x), dz(x) - .1), (x, halv(x), dz(x) - .1), .2, .2, MORK * 1.2, (0, 0, 1))      # däcksbalkarna
    for x, lx, ly in ((2.1, 2.9, 2.5), (-6.4, 2.4, 2.2)):      # luckornas karmar
        for d in (1, -1): S.lada(TRA, (x, d * ly / 2, dz(x) + .2), (lx, .14, .42), RELING); S.lada(TRA, (x + d * lx / 2, 0, dz(x) + .2), (.14, ly, .42), RELING)
    S.lage(vrid(z=4), (-10.0, 0, dz(-10))); S.lada(TRA, (0, 0, .75), (2.9, 3.3, 1.5), RELING * .9); S.lada(TRA, (0, 0, 1.55), (3.2, 3.6, .12), LJUS * .9); S.ut()      # hytten i aktern
    S.ror(TRA, [(7.9, y, dz(7.9) + .45) for y in (-1.1, -.4, .4, 1.1)], [.2, .3, .3, .2], MORK, 10); S.lada(TRA, (4.7, .2, dz(4.7) + .35), (1.4, .9, .7), RELING)      # ankarspelet och en låda
    # masterna: förmasten är av på mitten och lutar upp ur vattnet, stormasten har gått av vid däcket och ligger på botten
    MAST = A3(.40, .30, .20)
    def mast(x, h, r0, r1, sne=0): S.ror(TRA, [(x + sne * k, 0, dz(x) - .5 + (h + .5) * k) for k in np.linspace(0, 1, 9)], np.linspace(r0, r1, 9), MAST, 10)
    mast(6.6, 9.4, .27, .19, -.35); mast(-1.2, 2.6, .30, .28); mast(-8.4, 5.2, .21, .15, .2)
    for i in range(5): S.ror(TRA, [(6.25 + rng.uniform(-.12, .12), rng.uniform(-.12, .12), dz(6) + 9.3), (6.2 + rng.uniform(-.2, .2), rng.uniform(-.2, .2), dz(6) + 9.4 + rng.uniform(.3, .8))], [.07, .01], LJUS * 1.2, 5)      # flisorna där den bröts
    for z, l, v in ((5.4, 6.6, 9), (8.2, 2.6, -14)): c, q = math.cos(R(v)), math.sin(R(v)); S.ror(TRA, [(6.4 + .34, k * l / 2 * c, dz(6.6) + z + k * l / 2 * q) for k in np.linspace(-1 if z < 8 else -.2, 1, 7)], [.07, .10, .12, .13, .12, .10, .07], MAST * .85, 8)      # rårna
    S.lada(TRA, (6.35, 0, dz(6.6) + 7.1), (.95, 1.25, .1), RELING)      # märsen
    for sida in (1, -1):
        for k in range(4): q0, q1 = P(6.0 + k * .42, 1, sida), A3(6.35, sida * .3, dz(6.6) + 7.0); S.ror(REP, [q0 + (q1 - q0) * t + A3(0, 0, -.25) * math.sin(t * 3.14) for t in np.linspace(0, 1 if (k + sida) % 3 else .55, 8)], .028, A3(.16, .14, .11), 5)      # vanten
    S.ror(TRA, [(L / 2 + .6 + k * 3.6, 0, 2.75 + k * 1.0) for k in np.linspace(-.5, 1, 6)], np.linspace(.22, .13, 6), MAST, 8); S.ut()      # bogsprötet
    B0 = -5.1      # botten
    S.ror(TRA, [(-2.2 + k * 1.6, -4.6 - k * 9.0, B0 + .35 + .15 * (1 - k)) for k in np.linspace(0, 1, 9)], np.linspace(.30, .17, 9), MAST * .9, 10); S.ror(TRA, [(-4.4 + k * 6.6, -9.6 - k * 1.5, B0 + .5) for k in np.linspace(0, 1, 7)], [.07, .11, .13, .14, .13, .11, .07], MAST * .8, 8); S.ror(TRA, [(.6 + k * 3.5, -12.6 + k * 1.1, B0 + .3) for k in np.linspace(0, 1, 5)], .09, MAST * .8, 8)
    for i in range(34): a = rng.uniform(-12, 11); q = A3(a, -rng.uniform(4.2, 9.5) if rng.random() < .8 else rng.uniform(3.2, 5), B0 + .1); v = rng.uniform(0, 3.14); l = rng.uniform(.5, 1.6); S.planka(q - A3(math.cos(v), math.sin(v), 0) * l, q + A3(math.cos(v), math.sin(v), rng.uniform(0, .25)) * l, .2, .06, mix(MORK, LJUS, rng.random()), (0, 0, 1))      # lösa plankor
    for i in range(9): q = A3(rng.uniform(-7, 5), -rng.uniform(4.5, 7), B0 + .3); v = rng.uniform(0, 180); S.lage(vrid(z=v), q); S.ror(TRA, [(k, 0, 0) for k in (-.5, -.25, 0, .25, .5)], [.27, .34, .37, .34, .27], MORK * 1.3, 12); S.ut()      # tunnor
    return S, dict(botten=B0, koraller=230, tat=.50, matt=(35.7, 21.7), mitt=(0, -1.6))

# ================= LASTFARTYGET: rostigt, avbrutet på mitten =================
ROST, ROSTL, ROSTM = A3(.315, .165, .095), A3(.475, .275, .155), A3(.165, .092, .064)
def rostig(P, bas, mangd=.6, fro=0):      # målning som har flagnat, med rost som rinner neråt
    P = np.asarray(P, float); n = fbrus(P * A3(1, 1, .55), .55, fro) * .6 + fbrus(P, 2.2, fro + 5) * .4; k = sstep(mangd - .12, mangd + .10, 1 - n)[..., None]; r = mix(mix(ROSTM, ROST, sstep(.3, .55, fbrus(P, 1.3, fro + 9))[..., None]), ROSTL, sstep(.52, .7, fbrus(P, 3.1, fro + 12))[..., None]); return mix(np.asarray(bas, float) * (.75 + .5 * brus(P, 4, fro + 3))[..., None], r, 1 - k)

def last():
    S = Bygge(23); rng = S.rng; L, B, D = 40., 7.8, 4.4; P = lambda x, t, s: skrov(np.asarray(x, float), np.asarray(t, float), s, L, B, D, .88); BLA, ROD, VIT, GRA = A3(.105, .155, .20), A3(.33, .10, .075), A3(.66, .63, .56), A3(.30, .31, .30); DT = .80
    dz = lambda x: P(x, DT, 1)[..., 2]
    def del_(x0, x1, brott, fro):      # skrovet och däcket mellan x0 och x1. brott = vilken ände som är avsliten
        kant = lambda P0: 1.5 * (fbrus(P0 * A3(0, 1, 1), .5, fro) - .5) + .7 * (brus(P0 * A3(0, 1, 1), 2.1, fro + 2) - .5)
        for sida in (1, -1):
            X = np.arange(x0 - 1.6, x1 + 1.6, .32); X = X[(X > -L / 2) & (X < L / 2 - .01)]; T = np.linspace(0, 1.0, 22); G = np.stack([P(X, np.full(len(X), t), sida) for t in T]); m = (G[:-1, :-1] + G[1:, 1:]) / 2; k = kant(m); finns = (m[..., 0] < x1 + (k if brott > 0 else 9)) & (m[..., 0] > x0 + (k if brott < 0 else -9)); hal = fbrus(m, .42, fro + 20) > .66; plat = rng.random(finns.shape) < .012; finns &= ~hal & ~plat
            S.nat(STAL, G, np.where((T[:, None, None] > .5), rostig(G, BLA, .60, fro), rostig(G, ROD, .66, fro)) * np.where(np.abs((X / 1.6) % 1 - .5)[None, :, None] < .06, .7, 1), finns)
            for x in np.arange(x0 + .3, x1 - .2, .8): q = P(np.full(12, x), np.linspace(.02, .98, 12), sida); q[:, 1] -= sida * .12; S.ror(STAL, q, .055, ROSTM * 1.3, 4)      # spanten
            X2 = X[(X > x0 + (.6 if brott < 0 else -9)) & (X < x1 - (.6 if brott > 0 else -9))]; S.ror(STAL, P(X2, np.ones(len(X2)), sida), .085, ROST, 6)
        lucka = lambda q, y: any(abs(q - a) < b and abs(y) < 2.05 for a, b in ((11.2, 2.7), (4.2, 2.6), (-3.2, 2.4)))
        X = np.arange(x0 - 1.4, x1 + 1.4, .30); X = X[(X > -L / 2 + .3) & (X < L / 2 - .6)]; Y = np.linspace(-1, 1, 27); h = P(X, DT, 1)[:, 1] - .05; G = np.stack([np.stack([X, h * y, dz(X) + .10 * (1 - y * y)], -1) for y in Y]); m = (G[:-1, :-1] + G[1:, 1:]) / 2; k = kant(m + 7); bort = np.array([[lucka(q[0], q[1]) for q in rad] for rad in m]) | (fbrus(m, .5, fro + 30) > .70)
        S.nat(STAL, G, rostig(G, A3(.24, .235, .20), .50, fro + 40), (m[..., 0] < x1 + (k if brott > 0 else 9)) & (m[..., 0] > x0 + (k if brott < 0 else -9)) & ~bort)
        for a, b in ((11.2, 2.7), (4.2, 2.6), (-3.2, 2.4)):      # lastluckornas karmar
            if x0 - .5 < a < x1 + .5:
                for d in (1, -1):
                    q = np.linspace(max(a - b, x0 + .3), min(a + b, x1 - .3), 9); S.nat(STAL, np.stack([np.stack([q, 0 * q + d * 2.05, dz(q) + z], -1) for z in (0, .75)]), rostig(np.stack([np.stack([q, 0 * q + d * 2.05, dz(q) + z], -1) for z in (0, .75)]), GRA, .5, fro)); S.ror(STAL, np.stack([q, 0 * q + d * 2.05, dz(q) + .75], -1), .07, ROSTL, 5)
                    if x0 + .3 < a + d * b < x1 - .3: S.lada(STAL, (a + d * b, 0, dz(a) + .38), (.08, 4.1, .75), ROST)
    ror = lambda pts, r, f, n=7: S.ror(STAL, pts, r, f, n)
    # ---- fördelen: står uppe på grundet med fören ovanför vattnet
    S.lage(vrid(x=9, y=-5.6, z=0) , (.6, .3, -1.35)); del_(2.6, 20, -1, 1)
    X = np.linspace(14.4, 19.4, 16); H = P(X, DT, 1)[:, 1] - .05; G = np.stack([np.stack([X, H * y, dz(X) + .95 + .05 * (1 - y * y)], -1) for y in np.linspace(-1, 1, 13)]); S.nat(STAL, G, rostig(G, GRA, .52, 60)); S.nat(STAL, np.stack([np.stack([np.full(9, 14.4), np.linspace(-1, 1, 9) * H[0], dz(14.4) + np.full(9, z)], -1) for z in (0, .95)]), ROST)      # backen
    for sida in (1, -1):
        for i in range(9): x = 14.8 + i * .55; q = P(x, 1, sida); ror([q + A3(0, 0, -.1), q + A3(0, 0, .95 if i != 4 else .5)], .028, ROSTL, 5)
        q = P(np.linspace(14.8, 19.2, 12), np.ones(12), sida); ror(q + A3(0, 0, .95), .03, ROSTL, 5); ror(q + A3(0, 0, .5), .022, ROSTL, 5)
    for sida in (1, -1): ror([(16.9, sida * .8, dz(16.9) + 1.2 + z) for z in (0, .22)], .3, ROST, 12); ror([(15.6, sida * 1.5, dz(15.6) + .95), (15.6, sida * 1.5, dz(15.6) + 1.5)], .16, ROSTM, 10)
    ror([(16.2, -1.2, dz(16.2) + 1.35), (16.2, 1.2, dz(16.2) + 1.35)], .28, ROSTM * 1.4, 10)      # ankarspelet
    ror([(7.7, 0, dz(7.7) - .2 + 6.6 * k) for k in np.linspace(0, 1, 7)], np.linspace(.22, .15, 7), rostig(np.zeros((1, 3)) + 3, A3(.50, .46, .36), .6)[0], 10); ror([(7.7, -.9, dz(7.7) + 5.9), (7.7, .9, dz(7.7) + 5.9)], .06, ROST, 6)      # masten mellan lastrummen, med två bommar
    ror([(8.0, .5, dz(8) + 1.0), (13.6, 2.7, dz(13) + 1.9)], .11, ROSTL, 8); ror([(7.4, -.5, dz(7.4) + 1.0), (3.6, -4.4, dz(4) + .2), (1.7, -6.3, dz(4) - 1.4)], .11, ROST, 8)
    for a, b in (((7.7, 0, dz(7.7) + 6.2), (13.3, 2.6, dz(13) + 1.9)), ((7.7, 0, dz(7.7) + 6.2), (14.3, 0, dz(14.3) + 1.0))): a, b = A3(*a), A3(*b); S.ror(REP, [a + (b - a) * t - A3(0, 0, .5) * math.sin(3.14 * t) for t in np.linspace(0, 1, 9)], .025, A3(.12, .10, .09), 5)
    for i in range(15): S.lage(vrid(rng.uniform(-20, 20), rng.uniform(-20, 20), rng.uniform(0, 90)), (rng.uniform(9, 13.4), rng.uniform(-1.6, 1.6), dz(11) - rng.uniform(1.2, 2.0))); S.lada(STAL if i % 3 else TRA, (0, 0, 0), (rng.uniform(.6, 1.3), rng.uniform(.6, 1), .7), mix(ROST, A3(.35, .33, .24), rng.random())); S.ut()      # lasten
    for i in range(12): S.lage(vrid(rng.uniform(-30, 30), rng.uniform(-90, 90), rng.uniform(0, 180)), (rng.uniform(3.0, 6.4), rng.uniform(-1.6, 1.6), dz(5) - rng.uniform(1.3, 2.0))); ror([(-.45, 0, 0), (.45, 0, 0)], .3, mix(ROSTL, A3(.14, .24, .26), rng.random() * .8), 12); S.ut()
    S.ut()
    # ---- akterdelen: har vridit sig, lutar mer och ligger djupare. Styrhytten sticker upp
    S.lage(vrid(x=-15, y=3.0, z=-14), (-3.0, -1.0, -3.35)); del_(-20, -1.6, 1, 2)
    hus = lambda x0, x1, b, z0, h, f, fro, fonster=True: (S.nat(STAL, (lambda V: V)(np.stack([np.stack([np.concatenate([np.linspace(x0, x1, 9), np.full(7, x1), np.linspace(x1, x0, 9), np.full(7, x0)]), np.concatenate([np.full(9, -b), np.linspace(-b, b, 7), np.full(9, b), np.linspace(b, -b, 7)]), np.full(32, z0 + h * k)], -1) for k in np.linspace(0, 1, 7)])), rostig(np.stack([np.stack([np.concatenate([np.linspace(x0, x1, 9), np.full(7, x1), np.linspace(x1, x0, 9), np.full(7, x0)]), np.concatenate([np.full(9, -b), np.linspace(-b, b, 7), np.full(9, b), np.linspace(b, -b, 7)]), np.full(32, z0 + h * k)], -1) for k in np.linspace(0, 1, 7)]), f, .50, fro), np.array([[not (fonster and r in (3, 4) and (c % 4 in (1, 2)) and c < 31) for c in range(31)] for r in range(6)])))
    def tak(x0, x1, b, z, f, fro, bort=None): X, Y = np.linspace(x0, x1, 22), np.linspace(-b, b, 18); G = np.stack([np.stack([X, np.full(22, y), np.full(22, z) + .04 * (1 - (y / b) ** 2)], -1) for y in Y]); m = (G[:-1, :-1] + G[1:, 1:]) / 2; S.nat(STAL, G, rostig(G, f, .49, fro), None if bort is None else ~bort(m)); ror([(x0, -b, z), (x1, -b, z), (x1, b, z), (x0, b, z), (x0, -b, z)], .06, ROST, 5)
    z0 = float(dz(-13)); hus(-18.0, -8.6, 3.05, z0, 2.3, VIT, 70); tak(-18.8, -8.2, 3.6, z0 + 2.3, A3(.40, .39, .34), 72, lambda m: fbrus(m, .7, 73) > .69)
    hus(-13.2, -9.0, 2.5, z0 + 2.3, 2.2, VIT, 74); tak(-13.6, -8.6, 3.0, z0 + 4.5, VIT * .92, 76, lambda m: (m[..., 0] + 12.4) ** 2 / 1.2 + (m[..., 1] - 1.2) ** 2 / .8 < 1)      # styrhytten
    ror([(-15.7, 0, z0 + 2.3 + 3.0 * k) for k in np.linspace(0, 1, 6)], [.95, .95, .93, .92, .92, .96], ROST * 1.1, 18); ror([(-15.7, 0, z0 + 5.26), (-15.7, 0, z0 + 5.3)], .78, A3(.03, .025, .025), 18)      # skorstenen
    for q in np.linspace(.35, .62, 3): ror([(-15.7, 0, z0 + 2.3 + 3.0 * q), (-15.7, 0, z0 + 2.3 + 3.0 * (q + .10))], .965, A3(.40, .12, .07), 18)
    ror([(-11.6, 0, z0 + 4.5), (-11.7, 0, z0 + 8.0)], [.12, .06], ROSTL, 8); ror([(-11.65, -1.1, z0 + 7.0), (-11.65, 1.1, z0 + 7.0)], .045, ROSTL, 6); ror([(-11.2, 1.7, z0 + 4.5), (-11.2, 1.7, z0 + 5.3)], .06, ROST, 6)
    for sida in (1, -1):
        X = np.linspace(-18.6, -8.4, 13); ror([(x, sida * 3.55, z0 + 3.25) for x in X], .03, ROSTL, 5); [ror([(x, sida * 3.55, z0 + 2.3), (x, sida * 3.55, z0 + 3.25)], .025, ROSTL, 4) for x in X[::2]]; S.lage(vrid(x=sida * 8), (-16.9, sida * 2.7, z0 + 3.0)); S.nat(TRA, np.stack([np.stack([np.linspace(-1.5, 1.5, 9), yy * np.sqrt(np.clip(1 - (np.linspace(-1.5, 1.5, 9) / 1.52) ** 2, 0, 1)) * .55, -.35 * (1 - yy * yy) * np.ones(9)], -1) for yy in np.linspace(-1, 1, 7)]), VIT * .8) if sida > 0 else None; S.ut()      # räcken, och en livbåt
    for i in range(8): S.lage(vrid(rng.uniform(-30, 30), rng.uniform(-20, 20), rng.uniform(0, 90)), (rng.uniform(-5.2, -2.2), rng.uniform(-1.6, 1.6), dz(-4) - rng.uniform(1.3, 2.2))); S.lada(STAL, (0, 0, 0), (rng.uniform(.6, 1.3), rng.uniform(.6, 1), .7), mix(ROST, A3(.20, .26, .24), rng.random())); S.ut()
    S.ut(); B0 = -5.0
    for i in range(34): q = A3(rng.normal(-1.0, 2.6), rng.normal(-1.5, 3.8), B0 + rng.uniform(.05, .5)); n = 5; l, b = rng.uniform(.5, 1.7), rng.uniform(.4, 1.1); S.lage(vrid(rng.uniform(-28, 28), rng.uniform(-28, 28), rng.uniform(0, 180)), q); G = np.stack([np.stack([np.linspace(-l, l, n), np.full(n, y), .25 * np.sin(np.linspace(-1, 1, n) * 1.6 + i)], -1) for y in np.linspace(-b, b, 4)]); S.nat(STAL, G, rostig(G + i, BLA if i % 3 else ROD, .45, i)); S.ut()      # plåtar i brottet
    for i in range(9): q = A3(rng.uniform(-6, 5), rng.uniform(-6.4, 6.4), B0 + .2); v = rng.uniform(0, 3.14); l = rng.uniform(1, 2.8); ror([q - A3(math.cos(v), math.sin(v), 0) * l, q + A3(math.cos(v), math.sin(v), .1) * l], rng.uniform(.05, .12), ROST, 6)
    for i in range(10): q = A3(rng.uniform(-5, 7), rng.choice([-1, 1]) * rng.uniform(4.6, 6.6), B0 + .3); S.lage(vrid(y=rng.choice([0, 90]), z=rng.uniform(0, 180)), q); ror([(-.45, 0, 0), (.45, 0, 0)], .3, mix(ROSTL, ROSTM, rng.random()), 12); S.ut()
    return S, dict(botten=B0, koraller=330, tat=.40, matt=(51, 18.36), mitt=(-.6, 1.3))

# ================= TRÅLAREN: halvt övervuxen av koraller =================
def tral():
    S = Bygge(41); rng = S.rng; L, B, D = 19., 5.9, 3.7; P = lambda x, t, s: skrov(np.asarray(x, float), np.asarray(t, float), s, L, B, D, .9); BLA, VIT, GRON = A3(.13, .30, .40), A3(.68, .66, .60), A3(.17, .27, .22); dz = lambda x: P(x, .80, 1)[..., 2]; ror = lambda pts, r, f, n=7: S.ror(STAL, pts, r, f, n)
    S.lage(vrid(x=10, y=-2.4), (0, 0, -2.45)); X = np.arange(-L / 2, L / 2, .25)
    for sida in (1, -1):
        T = np.linspace(0, 1, 20); G = np.stack([P(X, np.full(len(X), t), sida) for t in T]); m = (G[:-1, :-1] + G[1:, 1:]) / 2; S.nat(STAL, G, np.where(T[:, None, None] > .93, rostig(G, VIT, .50, 3), np.where(T[:, None, None] > .52, rostig(G, BLA, .50, 1), rostig(G, A3(.30, .11, .08), .6, 2))), fbrus(m, .5, 80) < .70); ror(P(X, np.ones(len(X)), sida), .08, VIT * .8, 6)
        for x in np.arange(-8.6, 8.4, .9): q = P(np.full(5, x), np.linspace(.8, .99, 5), sida); q[:, 1] -= sida * .08; ror(q, .05, ROST, 4)
    Y = np.linspace(-1, 1, 25); X2 = X[(X > -L / 2 + .2) & (X < L / 2 - .35)]; h = P(X2, .80, 1)[:, 1] - .04; G = np.stack([np.stack([X2, h * y, dz(X2) + .06 * (1 - y * y)], -1) for y in Y]); m = (G[:-1, :-1] + G[1:, 1:]) / 2; S.nat(TRA, G, S.skift(G, A3(.36, .32, .25), .5) * np.where(np.abs((Y * 12) % 1 - .5) < .16, .72, 1)[:, None, None], ~((np.abs(m[..., 0] + 2.6) < 1.05) & (np.abs(m[..., 1]) < 1.0)) & (fbrus(m, .6, 81) < .72))
    for d in (1, -1): S.lada(STAL, (-2.6, d * 1.0, dz(-2.6) + .28), (2.2, .1, .55), GRON); S.lada(STAL, (-2.6 + d * 1.1, 0, dz(-2.6) + .28), (.1, 2.1, .55), GRON)
    # styrhytten, framför mitten, med rundat tak och krossade rutor
    z0 = float(dz(2.6)); x0, x1, b = 1.0, 4.4, 1.55; kant = np.concatenate([np.stack([np.linspace(x0, x1, 9), np.full(9, -b)], -1), np.stack([x1 + .35 * np.sin(np.linspace(0, 3.14, 9)), np.linspace(-b, b, 9)], -1), np.stack([np.linspace(x1, x0, 9), np.full(9, b)], -1), np.stack([np.full(7, x0), np.linspace(b, -b, 7)], -1)]); Z = np.linspace(0, 2.65, 9); G = np.stack([np.concatenate([kant, np.full((len(kant), 1), z0 + z)], 1) for z in Z]); S.nat(STAL, G, rostig(G, VIT, .47, 5), np.array([[not (5 <= r <= 6 and c % 4 in (1, 2)) for c in range(len(kant) - 1)] for r in range(8)]))
    X3, Y3 = np.linspace(x0 - .35, x1 + .65, 18), np.linspace(-1, 1, 15); G = np.stack([np.stack([X3, y * (b + .25) * np.clip(1 - np.maximum(0, (X3 - x1) / 1.4) ** 2, 0, 1), np.full(18, z0 + 2.7) + .14 * (1 - y * y)], -1) for y in Y3]); m = (G[:-1, :-1] + G[1:, 1:]) / 2; S.nat(STAL, G, rostig(G, VIT, .46, 6), fbrus(m, .9, 82) < .74); ror([(x0 - .35, -b - .25, z0 + 2.7), (x1 + .5, -b - .15, z0 + 2.7)], .05, ROST, 5); ror([(x0 - .35, b + .25, z0 + 2.7), (x1 + .5, b + .15, z0 + 2.7)], .05, ROST, 5)
    ror([(1.7, .8, z0 + 2.7), (1.7, .8, z0 + 4.0)], .22, ROSTM * 1.3, 12); ror([(3.1, -.5, z0 + 2.8), (3.0, -.5, z0 + 5.9)], [.09, .05], VIT * .8, 8); ror([(3.05, -1.2, z0 + 4.9), (3.05, .2, z0 + 4.9)], .035, ROSTL, 5)      # skorsten och mast
    # bocken i aktern som drog trålen, vinschen och bommen
    for s in (1, -1): ror([(-7.6, s * 1.7, dz(-7.6) - .1), (-8.2, s * 1.35, dz(-7.6) + 3.9)], .13, rostig(np.zeros((1, 3)) + s, A3(.60, .40, .10), .55)[0], 8)
    ror([(-8.2, -1.6, dz(-7.6) + 3.9), (-8.2, 1.6, dz(-7.6) + 3.9)], .14, ROSTL, 8); ror([(-.3, -1.2, dz(-.3) + .55), (-.3, 1.2, dz(-.3) + .55)], .32, ROSTM * 1.5, 14); [ror([(-.3, y, dz(-.3) + .55), (-.3, y + .1, dz(-.3) + .55)], .55, ROST, 16) for y in (-1.3, -.05, 1.2)]
    ror([(.7, .2, dz(0) + .8), (-6.2, 1.2, dz(-6) + 2.9)], .10, rostig(np.zeros((1, 3)) + 8, A3(.60, .40, .10), .55)[0], 8); S.ror(REP, [(-6.2, 1.2, dz(-6) + 2.9), (-5.9, 1.3, dz(-6) + .3)], .03, A3(.1, .09, .08), 5)
    for s in (1, -1): X = np.linspace(4.9, 9.1, 9); q = P(X, np.ones(9), s); ror(q + A3(0, 0, .7), .03, ROSTL, 5); [ror([a, a + A3(0, 0, .7)], .028, ROSTL, 4) for a in q[::2]]
    # nätet: hänger över relingen
    NX, NY = 26, 20; u, v = np.meshgrid(np.linspace(0, 1, NX), np.linspace(0, 1, NY)); q = np.stack([-7.4 + 4.2 * u + .3 * np.sin(v * 5), 1.3 + 3.6 * v, dz(-5) + .32 + .35 * np.sin(v * 3.14) * .6 - 2.4 * v ** 2.2 + .12 * np.sin(u * 17 + v * 9)], -1)
    for i in range(NY): S.ror(REP, q[i], .022, A3(.14, .24, .20), 4)
    for j in range(NX): S.ror(REP, q[:, j], .022, A3(.14, .24, .20), 4)
    S.ut(); return S, dict(botten=-4.6, koraller=620, tat=1.0, matt=(25.5, 15.8), mitt=(0, 0))

VRAK = dict(segel=segel, last=last, tral=tral)

# ================= BILDERNA =================
SOL = (-.421, -.521, .742)      # åt det håll solen står mitt på dagen på kartan (x åt höger, y nedåt), som i bat.js
PX = .5 / U                     # bildpunkter per meter i spelets bild: en halv per världsenhet
def material(bpy):
    def nod(nt, typ, **k):
        n = nt.nodes.new(typ)
        for a, b in k.items(): (setattr(n, a, b) if not a.startswith('i_') else n.inputs[int(a[2:])].__setattr__('default_value', b))
        return n
    M = {}
    for namn, algmangd, grov, bula in ((TRA, .72, 7, .35), (STAL, .60, 5, .25), (REP, .8, 9, .1), (KORALL, 0, 10, .8)):
        m = bpy.data.materials.new(namn); m.use_nodes = True; nt = m.node_tree; L = nt.links.new; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .85; b.inputs['Specular IOR Level'].default_value = .15
        a = nod(nt, 'ShaderNodeVertexColor', layer_name='farg'); geo = nod(nt, 'ShaderNodeNewGeometry'); n1 = nod(nt, 'ShaderNodeTexNoise', i_2=grov, i_3=5., i_4=.62); L(geo.outputs['Position'], n1.inputs[0]); br = nod(nt, 'ShaderNodeMapRange', i_1=.32, i_2=.68, i_3=.62, i_4=1.34); L(n1.outputs[0], br.inputs[0])
        mul = nod(nt, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); mul.inputs[0].default_value = 1; L(a.outputs[0], mul.inputs[6]); L(br.outputs[0], mul.inputs[7]); ut = mul.outputs[2]
        if algmangd:      # alger och kalk på det som är vänt uppåt och under vattnet. Ovanför ytan är det torrt och blekt, och precis i vattenbrynet mörkt av väta
            xyz, nrm = nod(nt, 'ShaderNodeSeparateXYZ'), nod(nt, 'ShaderNodeSeparateXYZ'); L(geo.outputs['Position'], xyz.inputs[0]); L(geo.outputs['Normal'], nrm.inputs[0]); n2 = nod(nt, 'ShaderNodeTexNoise', i_2=1.15, i_3=6., i_4=.66); L(geo.outputs['Position'], n2.inputs[0]); n3 = nod(nt, 'ShaderNodeTexNoise', i_2=2.7, i_3=3., i_4=.6); L(geo.outputs['Position'], n3.inputs[0])
            v = nod(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); L(nrm.outputs[2], v.inputs[0]); v.inputs[1].default_value = .17; L(n2.outputs[0], v.inputs[2]); mask = nod(nt, 'ShaderNodeMapRange', interpolation_type='SMOOTHSTEP', i_1=.70 - algmangd * .32, i_2=.90 - algmangd * .32); L(v.outputs[0], mask.inputs[0]); dj = nod(nt, 'ShaderNodeMapRange', interpolation_type='SMOOTHSTEP', i_1=.05, i_2=-.45, i_3=0., i_4=.86); L(xyz.outputs[2], dj.inputs[0]); mm = nod(nt, 'ShaderNodeMath', operation='MULTIPLY'); L(mask.outputs[0], mm.inputs[0]); L(dj.outputs[0], mm.inputs[1])
            ramp = nod(nt, 'ShaderNodeValToRGB'); e = ramp.color_ramp; e.elements[0].position = .34; e.elements[0].color = (.030, .042, .012, 1); e.elements[1].position = .68; e.elements[1].color = (.24, .20, .10, 1); q = e.elements.new(.50); q.color = (.085, .095, .030, 1); q = e.elements.new(.60); q.color = (.20, .10, .095, 1); L(n3.outputs[0], ramp.inputs[0])
            mx = nod(nt, 'ShaderNodeMix', data_type='RGBA'); L(mm.outputs[0], mx.inputs[0]); L(ut, mx.inputs[6]); L(ramp.outputs[0], mx.inputs[7]); vat = nod(nt, 'ShaderNodeMapRange', interpolation_type='SMOOTHSTEP', i_1=.08, i_2=.42, i_3=.48, i_4=1.12); L(xyz.outputs[2], vat.inputs[0]); m2 = nod(nt, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); m2.inputs[0].default_value = 1; L(mx.outputs[2], m2.inputs[6]); L(vat.outputs[0], m2.inputs[7]); ut = m2.outputs[2]
            if namn == TRA: torr = nod(nt, 'ShaderNodeMapRange', interpolation_type='SMOOTHSTEP', i_1=.15, i_2=.70, i_3=0., i_4=.62); L(xyz.outputs[2], torr.inputs[0]); gra = nod(nt, 'ShaderNodeMix', data_type='RGBA'); L(torr.outputs[0], gra.inputs[0]); L(ut, gra.inputs[6]); hsv = nod(nt, 'ShaderNodeHueSaturation', i_1=.35, i_2=1.75); L(ut, hsv.inputs['Color']); L(hsv.outputs[0], gra.inputs[7]); ut = gra.outputs[2]
        else:
            oi = nod(nt, 'ShaderNodeObjectInfo'); m2 = nod(nt, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); m2.inputs[0].default_value = 1; L(ut, m2.inputs[6]); L(oi.outputs['Color'], m2.inputs[7]); ut = m2.outputs[2]
        L(ut, b.inputs['Base Color']); bu = nod(nt, 'ShaderNodeBump', i_0=bula, i_1=.12); L(n1.outputs[0], bu.inputs['Height']); L(bu.outputs[0], b.inputs['Normal']); M[namn] = m
    m = bpy.data.materials.new('hojd'); m.use_nodes = True; nt = m.node_tree; geo = nod(nt, 'ShaderNodeNewGeometry'); xyz = nod(nt, 'ShaderNodeSeparateXYZ'); e = nod(nt, 'ShaderNodeEmission'); nt.links.new(geo.outputs['Position'], xyz.inputs[0]); nt.links.new(xyz.outputs[2], e.inputs[0]); nt.links.new(e.outputs[0], nt.nodes['Material Output'].inputs[0]); M['hojd'] = m; return M

def korallformer(rng):      # sju former, var och en ungefär en meter bred. Hörnen har en grå färg som gångras med korallens egen
    ut = []
    def boll(n=34): a, b = np.meshgrid(np.linspace(0, math.pi * .62, n), np.linspace(0, 2 * math.pi, n * 2, endpoint=False), indexing='ij'); return np.stack([np.sin(a) * np.cos(b), np.sin(a) * np.sin(b), np.cos(a)], -1)
    for fro in range(2):      # hjärnkorall: en knölig kulle med slingrande fåror
        q = boll(); n = fbrus(q, 2.2, fro + 30); f = np.abs(np.sin(fbrus(q, 3.2, fro + 33) * 34)); B = Bygge(fro); P = q * (.36 + .22 * n + .018 * f)[..., None]; P[..., 2] *= .8; P = np.concatenate([P, P[:, :1]], 1); c = (.62 + .55 * f)[..., None] * np.ones(3); B.nat(KORALL, P, np.concatenate([c, c[:, :1]], 1)); ut.append(B)
    for fro in range(2):      # bordkorall: en platt, flikig skiva på en fot, ibland två våningar
        B = Bygge(fro); 
        for vn, (z, k) in enumerate(((.30, 1), (.48, .55))[:1 + fro]):
            r, a = np.meshgrid(np.linspace(0, 1, 16), np.linspace(0, 2 * math.pi, 60), indexing='ij'); kant = .40 + .20 * brus(np.stack([np.cos(a), np.sin(a), 0 * a], -1), 2.4, fro + 50 + vn); P = np.stack([r * kant * np.cos(a) * k + .1 * vn, r * kant * np.sin(a) * k, z + .10 * r ** 2 - .02], -1); P[..., 2] += .035 * brus(P, 26, fro); B.nat(KORALL, P, (.55 + .35 * r ** 2 + .35 * brus(P, 30, fro))[..., None] * np.ones(3)); B.nat(KORALL, P[:, ::-1] - A3(0, 0, .05), A3(.3, .3, .3))
        B.ror(KORALL, [(0, 0, -.2), (0, 0, .3)], [.12, .2], A3(.4, .4, .4)); ut.append(B)
    for fro in range(2):      # grenar: som hjorthorn
        B = Bygge(fro + 5); g = np.random.default_rng(fro + 5)
        for i in range(46):
            a, l = g.uniform(0, 6.28), g.uniform(.15, .5); p = A3(math.cos(a) * l * .35, math.sin(a) * l * .35, 0); d = A3(math.cos(a) * l, math.sin(a) * l, .30 + .25 * g.random()); L = [p, p + d * .5 + g.normal(size=3) * .03, p + d]; r = [.032, .026, .012]; V = len(B.d.get(KORALL, [0, 0, 0, 0])) and 0; B.ror(KORALL, L, r, A3(.8, .8, .8), 5)
            for _ in range(2): q = L[1] + (L[2] - L[1]) * g.random(); B.ror(KORALL, [q, q + g.normal(size=3) * .07 + A3(0, 0, .09)], [.02, .008], A3(1.1, 1.1, 1.1), 4)
        ut.append(B)
    B = Bygge(9); g = np.random.default_rng(9)      # rörsvampar och sjöborrar i en klunga
    for i in range(9): a, l = g.uniform(0, 6.28), g.uniform(0, .3); r = g.uniform(.05, .10); h = g.uniform(.15, .5); B.ror(KORALL, [(math.cos(a) * l, math.sin(a) * l, -.1), (math.cos(a) * l * 1.2, math.sin(a) * l * 1.2, h)], [r * .8, r], A3(.85, .85, .85), 10); B.ror(KORALL, [(math.cos(a) * l * 1.2, math.sin(a) * l * 1.2, h - .01), (math.cos(a) * l * 1.2, math.sin(a) * l * 1.2, h + .004)], r * .6, A3(.12, .12, .12), 10)
    ut.append(B); return ut
KF = [(.46, .37, .44), (.52, .43, .27), (.62, .57, .46), (.58, .42, .39), (.34, .37, .24), (.41, .33, .24), (.40, .39, .46), (.56, .48, .35), (.46, .45, .31), (.37, .31, .23), (.50, .42, .29), (.44, .36, .25), (.38, .37, .25)]

def rita(namn, v):
    import bpy
    from mathutils import Vector, Matrix
    from mathutils.bvhtree import BVHTree
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection; M = material(bpy); S, info = VRAK[namn](); rng = np.random.default_rng(99); B0 = info['botten']; bredd, hojd = info['matt']; mx, my = info['mitt']
    def objekt(B, n, mat=None):
        ut = []
        for mt, (VV, F, CC, _) in B.d.items():
            me = bpy.data.meshes.new(n + mt); V = np.concatenate(VV); C = np.concatenate(CC) ** 2.2; me.from_pydata(V.tolist(), [], F); me.materials.append(M[mt]); at = me.color_attributes.new('farg', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.concatenate([C, np.ones((len(C), 1))], 1).astype(np.float32).ravel()); me.update(); me.validate(); ut.append(me)
        return ut
    delar = []
    for me in objekt(S, namn):
        o = bpy.data.objects.new(me.name, me); col.objects.link(o); delar.append(o)
        if me.materials[0].name == STAL: d = o.modifiers.new('t', 'SOLIDIFY'); d.thickness = .05; d.offset = -1
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    # korallerna: slumpade punkter faller rakt ner och fastnar på det de träffar, helst på det som är vänt uppåt. De flesta sitter i klungor
    trad = [BVHTree.FromObject(o, dg) for o in delar]; former = [objekt(B, 'k')[0] for B in korallformer(rng)]; n = 0; klungor = [(mx + rng.uniform(-.44, .44) * bredd, my + rng.uniform(-.36, .36) * hojd) for _ in range(34)]
    for f in former:
        for p in f.polygons: p.use_smooth = True
    for i in range(info['koraller'] * 14):
        if n >= info['koraller']: break
        if rng.random() < .7: kx, ky = klungor[rng.integers(len(klungor))]; x, y = rng.normal(kx, .85), rng.normal(ky, .85)
        else: x, y = mx + rng.uniform(-.47, .47) * bredd, my + rng.uniform(-.44, .44) * hojd
        if abs(x - mx) > bredd * .47 or abs(y - my) > hojd * .45: continue
        traff = [q for q in (t.ray_cast(Vector((x, y, 30)), Vector((0, 0, -1))) for t in trad) if q[0] is not None]; p, nn = max(((q[0], q[1]) for q in traff), key=lambda q: q[0].z, default=(None, None)); pa = p is not None and p.z > B0 + .15
        if not pa: 
            if rng.random() > .30: continue
            nar = min((t.find_nearest(Vector((x, y, B0)))[3] or 9 for t in trad)); 
            if nar > 3.2: continue
            p, nn = Vector((x, y, B0 - .03)), Vector((0, 0, 1))
        if abs(nn.z) < .25 or p.z > -.45 or (pa and rng.random() > info['tat'] + .35): continue
        nn = nn if nn.z > 0 else -nn; fz = rng.choice(len(former), p=[.19, .19, .13, .11, .13, .13, .12]); k = (.32 + .85 * rng.random() ** 2.2) * (1.25 if not pa else 1) * (1.45 if fz in (2, 3) else 1); k = min(k, (-.1 - p.z) / .55); o = bpy.data.objects.new('k', former[fz]); up = (nn + Vector((0, 0, 1.2))).normalized(); o.matrix_world = Matrix.Translation(p) @ up.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation(rng.uniform(0, 6.28), 4, 'Z') @ Matrix.Scale(k, 4); f = np.array(KF[rng.integers(len(KF))]); f = np.clip(f.mean() + (f - f.mean()) * 1.4, .05, 1) * rng.uniform(.72, 1.12); o.color = (*(f ** 2.2 * 1.25), 1); col.objects.link(o); n += 1
    print(namn, n, 'koraller', flush=True)
    me = bpy.data.meshes.new('botten'); X, Y = np.meshgrid(np.linspace(-40, 40, 80), np.linspace(-40, 40, 80)); Z = B0 + .22 * (fbrus(np.stack([X, Y, 0 * X], -1), .35, 5) - .5); me.from_pydata(np.stack([X, Y, Z], -1).reshape(-1, 3).tolist(), [], [(i * 80 + j, i * 80 + j + 1, i * 80 + 81 + j, i * 80 + 80 + j) for i in range(79) for j in range(79)]); bott = bpy.data.objects.new('botten', me); col.objects.link(bott); bott.is_shadow_catcher = True
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.60, .80, .95, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .85
    c, q = math.cos(v), math.sin(v); lx, ly = c * SOL[0] + q * SOL[1], -q * SOL[0] + c * SOL[1]; l = bpy.data.lights.new('sol', 'SUN'); l.energy = 3.1; l.angle = R(7); l.color = (1, .96, .88); sol = bpy.data.objects.new('sol', l); sol.rotation_euler = Vector((lx, -ly, SOL[2])).to_track_quat('Z', 'Y').to_euler(); col.objects.link(sol)
    k = bpy.data.cameras.new('k'); k.type = 'ORTHO'; k.ortho_scale = max(bredd, hojd); k.clip_start = .1; k.clip_end = 100; ko = bpy.data.objects.new('k', k); ko.location = (mx, my, 40); col.objects.link(ko); sc.camera = ko
    r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = (int(round(q * PX)) * (1 if SNABB else 2) for q in (bredd, hojd)); r.film_transparent = True; r.threads_mode = 'FIXED'; r.threads = 3; sc.cycles.samples = 24 if SNABB else 40; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 3; sc.view_settings.view_transform = 'Standard'; r.image_settings.color_depth = '8'; os.makedirs(TMP, exist_ok=True)
    def ta(fil, fmt='PNG'): r.image_settings.file_format = fmt; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '32' if fmt == 'OPEN_EXR' else '8'; r.filepath = os.path.join(TMP, fil); bpy.ops.render.render(write_still=True)
    ta(namn + '-under.png'); bott.hide_render = True; k.clip_end = 40 - .04; ta(namn + '-over.png'); k.clip_end = 100; bott.hide_render = False; bott.is_shadow_catcher = False; bpy.context.view_layer.material_override = M['hojd']; sc.cycles.samples = 1; sc.view_settings.view_transform = 'Raw'; ta(namn + '-hojd.exr', 'OPEN_EXR')
    im = bpy.data.images.load(os.path.join(TMP, namn + '-hojd.exr')); H = np.empty(len(im.pixels), np.float32); im.pixels.foreach_get(H); H = H.reshape(im.size[1], im.size[0], 4)[::-1, :, 0]; np.save(os.path.join(TMP, namn + '-hojd.npy'), H)

VRAK_BOTTEN = dict(segel=-5.1, last=-5.0, tral=-4.6)
def fargad(namn):      # det som ligger under vattnet får vattnets färg: det röda försvinner först, och djupt ner blir allt turkost
    from PIL import Image
    g = Image.open(os.path.join(TMP, namn + '-under.png')); q = np.asarray(g).astype(float) / 255; a = q[..., 3:]; H = np.load(os.path.join(TMP, namn + '-hojd.npy')); d = np.clip(-H, 0, 6)[..., None]; c = np.clip(q[..., :3] * 1.42, 0, 1) ** .88 * np.exp(-d * A3(.130, .028, .024)) * 1.10; sp = 1 - np.exp(-d * .072); c = c * (1 - sp) + A3(.13, .60, .62) * sp; c = np.where(H[..., None] > 0, c * A3(.80, .92, .92), c); sk = (H < VRAK_BOTTEN[namn] + .16)[..., None] & (q[..., :3].max(-1, keepdims=True) < .02); a = np.where(sk, a * .55, a)      # skuggan på botten är mjuk, för ljuset sprids i vattnet
    return c, a, Image.open(os.path.join(TMP, namn + '-over.png')), H

# Var varje vrak ligger på bilden: vänster, överkant, bredd och höjd (bildpunkter), och om det är vridet ett kvarts varv medurs. Till höger på bilden ligger det som sticker upp, på samma plats. Samma tal finns i vrak.js
RUTOR = dict(last=(0, 0, 1000, 360, 0), segel=(0, 364, 700, 425, 0), tral=(706, 364, 310, 500, 1))
def packa():
    from PIL import Image
    ark = np.zeros((1024, 2048, 4)); lin = lambda q: np.asarray(q, float)
    for n, (x, y, b, h, kvart) in RUTOR.items():
        c, a, o, H = fargad(n); o = np.asarray(o).astype(float) / 255; B, Hj = (h, b) if kvart else (b, h)
        for d, c, a in ((0, c, a), (1024, o[..., :3], o[..., 3:])):
            q = np.concatenate([np.clip(c, 0, 1) * a, a], -1); q = np.stack([np.asarray(Image.fromarray(q[..., k].astype(np.float32)).resize((B, Hj), Image.LANCZOS)) for k in range(4)], -1); q = np.rot90(q, -1) if kvart else q
            yy, xx = np.mgrid[0:h, 0:b]; ut = np.minimum(np.minimum(xx, b - 1 - xx), np.minimum(yy, h - 1 - yy)); ark[y:y + h, x + d:x + d + b] = q * sstep(0, 14, ut)[..., None]      # tonas bort mot kanten
    a = np.clip(ark[..., 3:], 0, 1); c = np.where(a > .004, ark[..., :3] / np.maximum(a, .004), 0); im = Image.fromarray((np.clip(np.concatenate([c, a], -1), 0, 1) * 255 + .5).astype(np.uint8)); fil = os.path.join(UT, 'vrak.webp'); im.save(fil, quality=80, method=6, alpha_quality=82); print(im.size, os.path.getsize(fil) // 1024, 'kB')

# ================= MODELLERNA TILL 3D-VYN =================
# Bara det som sticker upp, och lite till under ytan. Filen: längden på rubriken (4 byte), rubriken { namn: { v, f } } (antal hörn och trianglar), och för varje vrak hörnens plats (tre
# int16, millimeter), färg (tre byte, utfyllt till jämna fyra) och trianglarna (tre uint16). x framåt, y uppåt, z åt höger, som i three.js
def modeller():
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    rubrik, delar = {}, []; Bygge.gles = 2
    for namn in VRAK:
        S, _ = VRAK[namn](); VV, FF, CC, n = [], [], [], 0
        for mt, (V, F, C, k) in S.d.items():
            V, C = np.concatenate(V), np.concatenate(C)
            if mt == TRA: V2 = V; gr = sstep(.15, .7, V2[:, 2])[:, None] * .62; C = mix(C, C.mean(1, keepdims=True) * .75 + C * .35 + .06, gr)      # torrt trä är grått
            C = C * mix(.55, 1, sstep(.05, .40, V[:, 2]))[:, None]; alg = (sstep(.30, -.05, V[:, 2]) * sstep(.35, .6, fbrus(V, 1.6, 77)))[:, None] * .7; C = mix(C, A3(.16, .19, .09), alg); VV.append(V); CC.append(C); FF += [tuple(i + n for i in f) for f in F]; n += k
        V, C = np.concatenate(VV), np.concatenate(CC); T = [(f[0], f[i], f[i + 1]) for f in FF if V[list(f), 2].max() > -.12 for i in range(1, len(f) - 1)]; T = [t for t in T if np.linalg.norm(np.cross(V[t[1]] - V[t[0]], V[t[2]] - V[t[0]])) > 2e-4]; tree = BVHTree.FromPolygons(V.tolist(), FF)
        anv = sorted({i for t in T for i in t}); ny = {g: i for i, g in enumerate(anv)}; N = np.zeros_like(V)
        for t in T: q = np.cross(V[t[1]] - V[t[0]], V[t[2]] - V[t[0]]); [N.__setitem__(i, N[i] + q) for i in t]
        riktn = np.random.default_rng(3).normal(size=(18, 3)); riktn[:, 2] = np.abs(riktn[:, 2]) + .2; riktn /= np.linalg.norm(riktn, axis=1)[:, None]
        for i in anv: skymt = sum(1 - min(1, (q[3] or 0) / 2.6) for r in riktn if (q := tree.ray_cast(Vector(V[i] + r * .06), Vector(r), 2.6))[0] is not None) / len(riktn); C[i] *= 1 - .72 * skymt      # mörkare där himlens ljus inte når
        v = np.stack([V[anv, 0], V[anv, 2], -V[anv, 1]], -1); data = (np.clip(v, -32, 32) * 1000).astype('<i2').tobytes(); data += b'\0' * (-len(data) % 4); data += (np.clip(C[anv], 0, 1) * 255).astype(np.uint8).tobytes(); data += b'\0' * (-len(data) % 4); data += np.array([[ny[i] for i in t] for t in T], '<u2').tobytes(); data += b'\0' * (-len(data) % 4); rubrik[namn] = dict(v=len(anv), f=len(T)); delar.append(data)
    h = json.dumps(rubrik, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 4) % 4); fil = os.path.join(UT, 'vrak.bin'); open(fil, 'wb').write(struct.pack('<I', len(h)) + h + b''.join(delar)); Bygge.gles = 1; print(rubrik, os.path.getsize(fil) // 1024, 'kB')

if __name__ == '__main__':
    vad = [a for a in sys.argv[1:] if a[0] != '-'] or list(VRAK); V = dict(segel=.6, last=.15, tral=2.1)      # så är de vridna på kartan (karta.js)
    if vad == ['modeller']: import bpy; modeller(); sys.exit()
    if vad != ['packa']:
        for n in vad: rita(n, V[n])
    if vad == ['packa'] or len(vad) == 3: packa(); import bpy; modeller()
