"""Målar en fisk i 3D-ljus av lagren från lager.py.

Varje fisk byggs som en låg relief: kroppen blåses upp till en rund form, varje fjäll är en liten lutande platta, gällocket är en skiva som ligger
ovanpå, och fenorna är tunn genomskinlig hud mellan strålar som delar sig. Sedan lyses allt av samma sol uppifrån, himlen och vattnet under.
Färgerna och mönstren kommer från artens egen ritning.

    bild = mala(scen, bilder, W)      bilder[i] = lagret i som RGBA (från rita_lager), svar: RGBA uint8, W bred"""
import math
import cv2
import numpy as np
from ytor import svall, fjallnat, rutnat, brus

SOL = np.array([-.24, -.74, .63]); SOL = SOL / np.linalg.norm(SOL); HALV = SOL + [0, 0, 1]; HALV = HALV / np.linalg.norm(HALV)
trappa = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
sudd = lambda a, s: cv2.GaussianBlur(a, (0, 0), max(.3, float(s)))
def rgb(c):
    c = c.strip()
    if c.startswith('rgb'): return np.array([float(x) for x in c[c.index('(') + 1:-1].split(',')[:3]], np.float32) / 255
    c = c.lstrip('#'); c = ''.join(x * 2 for x in c) if len(c) == 3 else c; return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255
def lum(c): return c[..., 0] * .3 + c[..., 1] * .59 + c[..., 2] * .11
def matta(c, k): g = lum(c)[..., None]; return np.clip(g + (c - g) * k, 0, 1)


def rund(P, r):
    """en sluten form med mjukt rundade hörn, som hajarnas fenor"""
    P = np.vstack([P, P[:1]]); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; q = np.arange(0, d[-1], 1.5); K = np.stack([np.interp(q, d, P[:, j]) for j in (0, 1)], 1).astype(np.float32); m = min(len(K), int(4 * r)); return np.stack([cv2.GaussianBlur(np.r_[K[-m:, j], K[:, j], K[:m, j]][None], (0, 0), r / 1.5)[0, m:m + len(K)] for j in (0, 1)], 1)


class Malare:
    def __init__(s, scen, bilder, W):
        s.S, s.B, s.p = scen, bilder, scen['p']; s.F = scen['F']; x0, y0, w, h = scen['vy']; s.k = W / w; s.W, s.H = W, max(2, round(h * s.k)); s.x0, s.y0 = x0, y0; s.X = (x0 + (np.arange(s.W, dtype=np.float32) + .5) / s.k)[None].repeat(s.H, 0); s.Y = (y0 + (np.arange(s.H, dtype=np.float32) + .5) / s.k)[:, None].repeat(s.W, 1)
        s.fro = sum(ord(c) * (i + 1) for i, c in enumerate(scen['id'])) % 9973; s.e = {**STANDARD, **s.p.get('ljus', {})}; s.vand = bool(s.p.get('uppner')); s.rgb = np.zeros((s.H, s.W, 3), np.float32); s.a = np.zeros((s.H, s.W), np.float32); s.kmask = None

    def pix(s, P): return (np.asarray(P, float) - [s.x0, s.y0]) * s.k
    def mask(s, P, tjock=None, oppen=False):
        m = np.zeros((s.H, s.W), np.uint8); q = np.round(s.pix(P) * 16 - 8).astype(np.int32).reshape(-1, 1, 2)
        if tjock is None: cv2.fillPoly(m, [q], 255, cv2.LINE_AA, 4)
        else: cv2.polylines(m, [q], False, 255, max(1, round(tjock * s.k)), cv2.LINE_AA, 4)
        return m
    def brus(s, st, fro=0, okt=3): return brus(s.H, s.W, st * s.k, s.fro + fro, okt)

    def normal(s, z, kx=1., ky=1.):
        gx = cv2.Sobel(z, cv2.CV_32F, 1, 0, ksize=3) / 8 * kx; gy = cv2.Sobel(z, cv2.CV_32F, 0, 1, ksize=3) / 8 * ky; n = 1 / np.sqrt(gx * gx + gy * gy + 1); return -gx * n, -gy * n, n

    def lagg(s, c, a):
        """ovanpå det som redan är målat"""
        a = np.clip(a, 0, 1); b = s.a * (1 - a); ut = a + b; q = np.maximum(ut, 1e-4)[..., None]; s.rgb = (c * a[..., None] + s.rgb * b[..., None]) / q; s.a = ut
    def skugga(s, a, dx, dy, bl, styrka):
        """skuggan från något som ligger framför"""
        M = np.float32([[1, 0, dx * s.k], [0, 1, dy * s.k]]); q = sudd(cv2.warpAffine(a.astype(np.float32), M, (s.W, s.H)), bl * s.k) * styrka; s.rgb *= (1 - q * np.minimum(1, s.a * 1.2))[..., None]

    # ================= ljuset =================
    def lys(s, c, n, glans=.3, tight=.3, m1=14, m2=90, metall=None, genom=0., botten=.60, ao=None):
        nx, ny, nz = n; ny = -ny if s.vand else ny; d = nx * SOL[0] + ny * SOL[1] + nz * SOL[2]; q = s.e['mjukt']; dif = np.clip((d + q) / (1 + q), 0, 1); d0 = (SOL[2] + q) / (1 + q)
        him = .5 - .5 * ny; amb = botten + (1.12 - botten) * trappa(-.1, 1.05, him + .12 * nz); a0 = botten + (1.12 - botten) * float(trappa(-.1, 1.05, .62)); kant = .60 + .40 * np.clip(nz * 1.3, 0, 1) ** .8
        I = (.56 * dif / d0 + .47 * amb / a0) * kant
        if ao is not None: I = I * ao
        varm = np.stack([1 + .05 * (dif / d0 - 1), np.ones_like(I), 1 - .06 * (dif / d0 - 1)], -1); ut = c * I[..., None] * varm
        nh = np.clip(nx * HALV[0] + ny * HALV[1] + nz * HALV[2], 0, 1)
        if metall is not None:                    # silversidor speglar himlen, horisonten och det mörka vattnet
            ry = 2 * nz * ny; env = .80 + .36 * trappa(.05, -.75, ry) - .05 * np.exp(-((ry - .10) / .22) ** 2) + .06 * trappa(.25, .9, ry); sil = (c * .78 + .22 * lum(c)[..., None]) * env[..., None] * 1.28 * np.array([.985, 1., 1.02], np.float32); mm = metall[..., None]; ut = ut * (1 - mm) + (ut * .45 + sil * .62) * mm
        g = glans * nh ** m1 + tight * nh ** m2; g = g if ao is None else g * ao; return ut + (1 - np.clip(ut, 0, 1) * .75) * np.asarray(g)[..., None] * np.array([1., .985, .95], np.float32)

    # ================= fenor =================
    def fena(s, i, l):
        A = s.B[i]; f = l['form']; tail = l['slag'] == 'stjart'; bakst = tail or l.get('sida') == 'stjart'; e = s.e
        if tail: O, N, Y = f['ovan'], f['ned'], f['yt']; n = 0
        else:
            bas, Y = f['bas'], f['yt']; O = f.get('ovan'); N = f.get('ned'); n = f['n']
            if O is None: O = np.linspace(bas[0], Y[0], 14)
            if N is None: N = np.linspace(bas[-1], Y[-1], 14)
        def jamn(P, m):
            P = np.asarray(P, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; q = np.linspace(0, d[-1], m); return np.stack([np.interp(q, d, P[:, k]) for k in (0, 1)], 1), d[-1]
        ly = jamn(Y, 50)[1]; m, nu = 26, int(np.clip(ly * s.k / 5, 60, 420)); U = np.linspace(0, 1, nu)
        if tail: T = jamn(Y, nu)[0]; B0 = np.linspace(O[0], N[0], nu)
        else: T = np.stack([np.interp(U, f['u'], Y[:, k]) for k in (0, 1)], 1); B0 = np.stack([np.interp(U, np.linspace(0, 1, len(bas)), bas[:, k]) for k in (0, 1)], 1)
        O, lo = jamn(O, m); N, ln = jamn(N, m); V = np.linspace(0, 1, m); u, v = U[:, None, None], V[None, :, None]
        P = (1 - u) * O[None] + u * N[None] + (1 - v) * B0[:, None] + v * T[:, None] - ((1 - u) * (1 - v) * B0[0] + u * (1 - v) * B0[-1] + (1 - u) * v * T[0] + u * v * T[-1])
        if 'mitt' in f:                            # korallhavets strålar har egen båge
            R = f['mitt']; g = np.linspace(0, 1, len(R)); q = np.stack([np.stack([np.interp(U, g, R[:, a, k]) for k in (0, 1)], 1) for a in range(3)]); P2 = (1 - v) ** 2 * q[0][:, None] + 2 * v * (1 - v) * q[1][:, None] + v * v * T[:, None]; P = P2
        rygg = l.get('sida') in ('back', 'belly')
        if rygg and 'mitt' not in f:               # strålarna böjer sig lite bakåt
            d = T - B0; lang = np.hypot(d[:, 0], d[:, 1])[:, None, None]; nor = np.stack([d[:, 1], -d[:, 0]], 1) / np.maximum(np.hypot(d[:, 0], d[:, 1]), 1)[:, None]; sg = -1 if l['sida'] == 'back' else 1; nor = nor * np.where(nor[:, :1] * -1 > 0, 1, -1); mjuk = 1 if not l.get('taggar') else .35
            P = P - nor[:, None] * lang * e['bage'] * mjuk * (v * (1 - v)) * 4 * .5 * np.where(np.abs(d[:, :1])[:, None] > 0, 1, 1)
        G = s.pix(P); dl = np.hypot(np.gradient(G[..., 0], axis=0), np.gradient(G[..., 1], axis=0)) * (nu - 1); ll = np.hypot(np.gradient(G[..., 0], axis=1), np.gradient(G[..., 1], axis=1)) * (m - 1)
        att = np.stack([np.repeat(U[:, None], m, 1), np.repeat(V[None], nu, 0), dl, ll], -1); r, tr = rutnat(G[..., 0] - .5, G[..., 1] - .5, att, s.H, s.W)
        hajfena = bool(l.get('haj') or s.p.get('hajhud')); kant = np.concatenate([P[:, -1], P[-1, ::-1], P[::-1, 0], P[0]]); kant = rund(kant, 13) if hajfena else kant; mk = s.mask(kant)
        if tail or l.get('sida') == 'stjart': q = np.concatenate([O, Y, N[::-1]]); mk = np.maximum(mk, s.mask(rund(q, 13) if hajfena else q))
        # där fenan smalnar av till en tråd (bukfenor, långa fenstrålar) får den en minsta bredd, annars blir spetsen streckad
        el = lambda d: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(d * s.k) | 1,) * 2); tra = np.zeros_like(mk); cv2.polylines(tra, [np.round(s.pix(kant) * 16).astype(np.int32).reshape(-1, 1, 2)], True, 255, max(1, round(2.6 * s.k)), cv2.LINE_AA, 4); smal = sudd((cv2.dilate(cv2.erode((mk > 127).astype(np.uint8), el(7)), el(15)) == 0).astype(np.float32), 2.5 * s.k)
        mk = np.maximum(mk.astype(np.float32), tra * smal) / 255
        # trådar och annat i ritningen som sticker ut långt utanför fenan: ritas som egna delar
        ute = ((A[..., 3] > 60) & (cv2.dilate((mk > .02).astype(np.uint8), el(7)) == 0)).astype(np.uint8)
        if ute.any():
            bort = cv2.distanceTransform((mk <= .02).astype(np.uint8), cv2.DIST_L2, 5); antal, nr = cv2.connectedComponents(ute, connectivity=8); langst = np.zeros(antal); np.maximum.at(langst, nr.ravel(), bort.ravel()); med = cv2.dilate(np.isin(nr, np.nonzero(langst > 34 * s.k)[0][1 if langst[0] > 34 * s.k else 0:]).astype(np.uint8), el(13))
            if med.any():
                q = A.astype(np.float32); vikt = q[..., 3] / 255 * sudd(med.astype(np.float32), 1.5 * s.k); bred = sudd(vikt, 1.5 * s.k); R = np.dstack([np.stack([sudd(q[..., j] * vikt, 1.5 * s.k) for j in range(3)], -1) / np.maximum(bred, 1e-3)[..., None], np.clip(bred * 2.2, 0, 1) * 255]).clip(0, 255).astype(np.uint8); s.del_(None, l, R, .3)      # lite tjockare, så att de syns på små kort
        if (mk[tr == 0] > .02).any() and tr.any():
            _, L = cv2.distanceTransformWithLabels((tr == 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); yy, xx = np.nonzero(tr); lut = np.zeros((L.max() + 1, 4), np.float32); lut[L[yy, xx]] = r[yy, xx]; fyll = (tr == 0) & (mk > .02); r[fyll] = lut[L[fyll]]
        yy, xx = np.nonzero(mk > .003)
        if not len(yy): return
        a, b, c_, d_ = max(0, yy.min() - 12), min(s.H, yy.max() + 13), max(0, xx.min() - 12), min(s.W, xx.max() + 13); Z = (slice(a, b), slice(c_, d_)); u, v, dl, ll = (r[Z][..., k] for k in range(4)); mk = mk[Z]
        alb = A[Z][..., :3].astype(np.float32) / 255; aa = A[Z][..., 3].astype(np.float32) / 255; has = (aa > .02).astype(np.float32)      # färgen från ritningen, utdragen lite så att kanterna inte blir tomma
        w_ = sudd(aa, 5 * s.k) + 1e-4; fyll = np.stack([sudd(alb[..., k] * aa, 5 * s.k) for k in range(3)], -1) / w_[..., None]; q = trappa(.02, .3, aa)[..., None]; alb = alb * q + fyll * (1 - q); aa = np.where(aa > .15, aa, np.clip(sudd(aa, 5 * s.k) / np.maximum(sudd(has, 5 * s.k), .05), 0, 1))
        if e['farg_fena'] != 1: alb = matta(alb, e['farg_fena'])
        # ---- strålarna
        nt = l.get('taggar') or 0; bred = float(np.median(dl[mk > .5])) if (mk > .5).any() else 100
        lb = float(np.hypot(*np.diff(s.pix(B0), axis=0).T).sum()) if not tail else ly * s.k * .5; h = np.zeros_like(u); str_ = np.zeros_like(u); slat = l.get('slat') or hajfena
        if not slat:
            nn = (n - 1) if n else 17
            if nt < n or not n:
                ut = nt / max(1, n - 1) if nt and n else 0; antal = max(5, round(max(lb, ly * s.k * .62) / (15.5 * s.k))) if not tail else int(np.clip(round(ly / 15), 13, 26)); ut = min(ut, .98); antal = min(max(4, round(antal * (1 - ut))) if ut else antal, 64)
                K = (u - ut) / (1 - ut) * antal; ok = trappa(-.02, .02, u - ut + .01) if nt else 1.; steg = dl * (1 - ut) / antal; kk = K - np.round(K); w1, w2 = e['gren']; s1, s2 = trappa(w1, w1 + .34, v), trappa(w2, w2 + .3, v); av = np.abs(kk); av = np.abs(av - .235 * s1); av = np.abs(av - .115 * s2); av = av * steg
                rr = np.maximum(.75, np.minimum((2.5 * (1 - .62 * v) + .55) * s.k * e['stral'], steg * (.30 - .10 * s1 - .10 * s2) + .6)); q = np.clip(1 - (av / rr) ** 2, 0, 1); hh = np.sqrt(q) * rr * ok; h = np.maximum(h, hh); str_ = np.maximum(str_, trappa(0, .55, q) * ok)
                led = .5 + .5 * np.cos(v * ll / (4.6 * s.k) * 2 * math.pi + np.round(K) * 2.4); led = led * trappa(.25, .5, v) * trappa(1.2, 2.4, 4.6 * s.k / 2)
                h = h - hh * .22 * led; ragg = (1 - trappa(.0, .5, av / np.maximum(rr * 2.2, 1)))
                frans = np.clip((v - .93) / .07, 0, 1) * (1 - ragg) * ok; mk = mk * (1 - .5 * trappa(.35, 1, frans))
            if nt:
                K = u * (n - 1); kk = np.abs(K - np.round(K)); inne = (np.round(K) < nt) | (nt >= n); av = kk * dl / (n - 1); rr = np.maximum(.9, (3.7 * (1 - .82 * v) + .7) * s.k * e['tagg']); q = np.clip(1 - (av / rr) ** 2, 0, 1) * inne; h = np.maximum(h, np.sqrt(q) * rr * 1.3); str_ = np.maximum(str_, trappa(0, .5, q))
        sm = smal[Z]; h, str_ = h * (1 - .85 * sm), str_ * (1 - .75 * sm)
        # ---- veck i huden mellan strålarna, och hur fenan buktar
        b1 = brus(*u.shape, 70 * s.k, s.fro + i, 2); vag = np.sin(u * (5 if rygg else 7) * math.pi + b1 * .9 + i) * v * 5.5 * s.k * e['bukt']; fin = np.sin(v * ll / (7 * s.k) + b1 * 2) * .22 * s.k * (1 - str_) * (0 if slat else 1)
        n_ = s.normal((h * .85 + vag + fin).astype(np.float32)); op = np.clip(aa, 0, 1)
        if slat: z, _ = svall(((np.maximum(mk, s.kmask[Z]) if hajfena and bakst and s.kmask is not None else mk) * 255).astype(np.uint8), 200); z = sudd(z, 2.6 * s.k); n_ = s.normal((22 * s.k * (1 - np.exp(-z / (22 * s.k))) * .8 + vag * (.0 if hajfena else .4)).astype(np.float32)); op = np.maximum(op, .97 if l.get('haj') else op)
        mork = e['stralmork']; L0 = lum(alb); ljusstral = np.clip((.42 - L0) / .3, 0, 1); sf = alb * (1 - mork) * (1 - ljusstral[..., None] * .0) + ljusstral[..., None] * .10 * np.sqrt(np.clip(alb, 0, 1)); hud = matta(alb, 1.10) * (1.03 + (.012 if hajfena else .04) * brus(*u.shape, 9 * s.k, s.fro + 3 + i, 2)[..., None]);
        if hajfena and not bakst: hud = hud * (.84 + .22 * trappa(.0, .9, v))[..., None]      # mörkast vid roten
        c = hud * (1 - str_[..., None]) + sf * str_[..., None]
        tun = np.clip(op * (1 - e['tunn'] * trappa(.1, .7, v) * (1 - op * .45)), 0, 1) if not slat else op; al = tun * (1 - str_) + np.clip(op * .55 + .42, op, 1) * str_
        rot = 1 - trappa(0, .16, v); al = np.maximum(al, np.clip(op + .3, 0, .96) * rot * (.8 if not slat else 1)); c = c * (1 - (0 if hajfena and bakst else .22) * rot[..., None])
        # fenan är tunn: ljuset bakifrån gör den varmare och ljusare mot kanten
        c = c * (1 + .13 * trappa(.35, 1, v) * (1 - str_))[..., None]; ut = s.lys(c, n_, glans=.10, tight=.16, m1=10, m2=60, botten=.6)
        if s.kmask is not None and not l.get('fram') and l.get('sida') != 'brost' and not (hajfena and bakst): ut *= (1 - .38 * s.kskugga[Z])[..., None]      # kroppens skugga
        al = np.maximum(al, .9 * sm * np.minimum(1, op * 1.6)) * mk
        if l.get('fram') or l.get('sida') == 'brost':
            hel = np.zeros((s.H, s.W), np.float32); hel[Z] = al; s.skugga(hel, -3, 7, 6, .42)
        full = np.zeros((s.H, s.W), np.float32); full[Z] = al; fc = np.zeros((s.H, s.W, 3), np.float32); fc[Z] = np.clip(ut, 0, 1.3); s.lagg(fc, full * s.e['fenop'])

    # ================= allt annat: skägg, tänder, horn, hattar ... =================
    def del_(s, i, l, A=None, styrka=1.):
        A = (s.B[i] if A is None else A).astype(np.float32) / 255; a, c = A[..., 3], A[..., :3]
        if a.max() < .02: return
        yy, xx = np.nonzero(a > .01); Z = (slice(max(0, yy.min() - 8), yy.max() + 9), slice(max(0, xx.min() - 8), xx.max() + 9)); a, c = a[Z], c[Z]; z, _ = svall((np.clip(a * 1.6, 0, 1) * 255).astype(np.uint8), 260); hog = l.get('hog', .55); L = lum(c); k = s.k
        rel = (sudd(L, 1.0 * k) - sudd(L, 9 * k)) * 7 * k; n = s.normal((34 * k * (1 - np.exp(-z / (34 * k))) * hog * 1.15 + rel * .55).astype(np.float32)); ut = s.lys(c, n, glans=.10, tight=.2, botten=.55); hard = trappa(.62, .95, a) * (1 - .85 * trappa(.80, .94, L) * trappa(13 * k, 4 * k, z)); st = (s.e['delar'] * hard * styrka)[..., None]; ut = c * (1 - st) + ut * st      # sken och annat genomskinligt är ljus, inte saker: ingen relief och ingen skugga
        hel = np.zeros((s.H, s.W), np.float32); hel[Z] = a; full = np.zeros((s.H, s.W), np.float32); full[Z] = a * hard; s.skugga(full, -2, 5, 5, .28); fc = np.zeros((s.H, s.W, 3), np.float32); fc[Z] = ut; s.lagg(fc, hel)

    # ================= kroppen =================
    def former(s):
        """kroppens mask, höjd och koordinater. Räknas först, för fenorna bakom behöver skuggan"""
        F, k = s.F, s.k; F.body_path(); K = np.array(F.bbox_pts, float); s.rak = hasattr(F, 'yt') and not hasattr(F, 'C') and not hasattr(F, 'K'); m = s.mask(K)
        if s.rak:
            t = np.linspace(0, 1, 700); yt, yb = np.array([F.yt(q) for q in t]), np.array([F.yb(q) for q in t]); xs = NOSE - t * F.L if hasattr(F, 'L') else None; T = (NOSE - s.X) / F.L; q = np.clip(T, 0, 1); a, b = np.interp(q, t, yt).astype(np.float32), np.interp(q, t, yb).astype(np.float32); s.T = T; s.Hh = np.maximum((b - a) / 2, 1); s.V = (s.Y - (a + b) / 2) / s.Hh; s.hmax = float((yb - yt).max() / 2); s.hh = np.maximum((yb - yt) / 2, 1); s.tt = t; s.L = F.L
            hp = (yb[-1] - yt[-1]) / 2; cp = (yb[-1] + yt[-1]) / 2; x1 = float(F.x(1)); ro = [(x1 - hp * .62 * math.sin(v), cp - hp * math.cos(v)) for v in np.linspace(0, math.pi, 20)]; m = np.maximum(m, s.mask(ro)); s.svans = (x1, cp, hp)
            forl = [(x1 + 6, cp - hp), (s.x0 - 400, cp - hp), (s.x0 - 400, cp + hp), (x1 + 6, cp + hp)]; m2 = np.maximum(m, s.mask(forl))
        else:
            T, V, Hh, _ = F.falt(s.X.astype(float), s.Y.astype(float)); s.T, s.V, s.Hh = (np.asarray(q, np.float32) for q in (T, V, Hh)); s.hmax = F.hmax; s.L = getattr(F, 'langd', F.L); m2 = m; s.svans = None
        s.nos(m); s.nos(m2, False); s.kmask = m.astype(np.float32) / 255; z, s.kd = svall(m2, 340); s.kz = z; s.kskugga = sudd(cv2.dilate(m, np.ones((3, 3))).astype(np.float32) / 255, 9 * k)

    @staticmethod
    def dar(fj, G, T, V):
        """var på kroppen det finns fjäll, när arten bara har dem på en del"""
        t, v = fj.get('t'), fj.get('v'); ut = 1.
        if t: ut = ut * (trappa(t[0] - .015, t[0] + .03, T) if t[0] > G.get('t', .2) + .03 else 1.) * (1 - trappa(t[1] - .04, t[1] + .03, T) if t[1] < .97 else 1.)
        if v and v[0] > -.95: ut = ut * trappa(v[0] - .1, v[0] + .1, V)
        if v and v[1] < .95: ut = ut * (1 - trappa(v[1] - .1, v[1] + .1, V))
        return ut

    def nos(s, m, rita=True):
        """nosen: slätar ut hörnet där huvudet börjar, och ger läpparna en egen rundning i siluetten"""
        k = s.k; S = s.S['mun']; x = int((s.F.x(.10) - s.x0) * k) if s.rak else None
        if x is not None and 0 < x < s.W - 4:
            bit = m[:, x - 8:]; r = max(2., min(9., s.hmax * .07)) * k; q = sudd(cv2.copyMakeBorder(bit, 0, 0, 0, 40, cv2.BORDER_CONSTANT).astype(np.float32), r)[:, :bit.shape[1]]; ny = np.clip((q - 127) / (127 * .9 / r * .8) * 127 + 127, 0, 255); g = trappa(0, 26 * k, np.arange(bit.shape[1], dtype=np.float32))[None]; m[:, x - 8:] = (bit * (1 - g) + ny * g).astype(np.uint8)

    def kropp(s, i, l):
        e, k, S, p = s.e, s.k, s.S, s.p; yy, xx = np.nonzero(s.kmask > .003); Z = (slice(max(0, yy.min() - 6), yy.max() + 7), slice(max(0, xx.min() - 6), xx.max() + 7)); mk, T, V, Hh, z, kd, X, Y = (q[Z] for q in (s.kmask, s.T, s.V, s.Hh, s.kz, s.kd, s.X, s.Y)); h, w = mk.shape; fig = s.hmax * 2 / s.L
        # ---- grundfärgen följer kroppens form: mörk rygg och ljus buk ända ut i stjärten
        if l.get('bas') is not None:
            o, c = l['bas']; v = np.clip((V + 1) / 2, 0, 1); g0, g1 = l['toning']; va = np.clip((Y - g0) / (g1 - g0), 0, 1); v = v * e['folj'] + va * (1 - e['folj']); v = v + .012 * brus(h, w, 60 * k, s.fro + 5, 2); alb = np.stack([np.interp(v, o, c[:, j]) for j in range(3)], -1).astype(np.float32)
        else: alb = np.zeros((h, w, 3), np.float32)
        A = s.B[i]
        if A is not None:                          # mönstret, med lite levande kanter
            A = A[Z].astype(np.float32) / 255; am = e['skev'] * k; dx, dy = brus(h, w, 30 * k, s.fro + 11, 2) * am, brus(h, w, 30 * k, s.fro + 12, 2) * am; gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)); A[..., :3] *= A[..., 3:]; A = cv2.remap(A, gx + dx, gy + dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); pre, a = A[..., :3], A[..., 3:]; alb = alb * (1 - a) + pre if l.get('bas') is not None else pre / np.maximum(a, 1e-3)
        alb = np.clip(alb, 0, 1); grund = alb
        # ---- naturlig variation: molniga skiftningar och små pigmentprickar på ryggen
        alb = alb * (1 + e['moln'] * (.045 * brus(h, w, 48 * k, s.fro + 21, 3) + .03 * brus(h, w, 8 * k, s.fro + 22, 2)))[..., None]; pig = trappa(1.2, 2.3, brus(h, w, 3.4 * k, s.fro + 23, 1)) * trappa(.35, -.8, V); alb = alb * (1 - .24 * e['pigment'] * pig)[..., None]
        ks = (.36 + .9 * np.exp(-fig * 4.2)) * e['tjock']; zt = z * ks; det = np.zeros((h, w), np.float32); ao = np.ones((h, w), np.float32); huvud = np.zeros((h, w), np.float32); lum0 = lum(grund); mx, mn = grund.max(-1), grund.min(-1); matt = (mx - mn) / np.maximum(mx, .05); met = np.clip((lum0 - .42) / .3, 0, 1) * np.clip((.34 - matt) / .24, 0, 1) if e['metall'] is None else np.full((h, w), float(e['metall'])); met = sudd(met.astype(np.float32), 6 * k) * e['silver']
        jx = jy = np.zeros((h, w), np.float32); haj = bool(p.get('hajhud'))
        if haj:                                    # hajar: mörk rygg som tonar mjukt mot en ljus buk, och en sträv hud med fina korn längs kroppen
            ry, bu = trappa(-.05, -.95, V), trappa(.30, .78, V) * e['buk']; alb = alb * (1 - .30 * ry)[..., None]; alb = alb * (1 - .34 * bu)[..., None] + np.array([.95, .955, .95], np.float32) * (.34 * bu)[..., None]; kn = brus(h, w, 1.7 * k, s.fro + 25, 1); kn = cv2.GaussianBlur(kn, (0, 0), 1.6 * k, sigmaY=.4 * k); alb = alb * (1 + .05 * kn)[..., None]
        # ---- gällocket
        G = S['gal']; kg = G.get('kant'); st = G.get('styrka', 1) if G else 1
        if kg is not None:
            q = s.pix(kg) - [Z[1].start, Z[0].start]; P = q; lin = np.zeros((h, w), np.uint8); cv2.polylines(lin, [np.round(P * 16).astype(np.int32).reshape(-1, 1, 2)], False, 255, 1, cv2.LINE_8, 4); av = cv2.distanceTransform((lin == 0).astype(np.uint8), cv2.DIST_L2, 5)
            if s.rak: o = np.argsort(P[:, 1]); yy_ = np.arange(h, dtype=np.float32); xk = (np.interp(yy_, P[o, 1], P[o, 0]) + np.clip(P[:, 1].min() - yy_, 0, None) * .85 + np.clip(yy_ - P[:, 1].max(), 0, None) * .7)[:, None]; fram = (np.arange(w)[None] - xk); s.kantx = xk; inom = trappa(P[:, 1].min() - 6 * k, P[:, 1].min() + 26 * k, np.arange(h, dtype=np.float32))[:, None] * (1 - trappa(P[:, 1].max() - 22 * k, P[:, 1].max() + 6 * k, np.arange(h, dtype=np.float32)))[:, None]
            else: fram = np.where(T < G['t'] + .0, 1, -1) * av; inom = np.clip(1 - np.abs(V) ** 6, 0, 1)
            sd = np.where(fram > 0, av, -av); s.sd = sd; D = s.hmax * k; huvud = trappa(-1.5 * k, 2.5 * k, sd + (1 - inom) * 0); hg = e['gal'] * st * np.clip(D / 90, .35, 1.25) * k; b1 = 9 * k
            det += hg * 5.2 * trappa(0, b1, sd) * inom; det += hg * 3.0 * np.exp(-((sd - b1 * 1.1) / (5 * k)) ** 2) * inom                        # skivan och den lilla vallen längs kanten
            ao *= 1 - .50 * e['gal'] * min(1, st) * np.exp(-np.clip(-sd, 0, None) / (7.5 * k)) * (sd <= 0) * inom; ao *= 1 - .55 * min(1, st) * np.exp(-((sd + .6 * k) / (1.5 * k)) ** 2) * inom
            # hinnan ytterst på gällocket
            hin = np.exp(-((sd - 3.2 * k) / (2.6 * k)) ** 2) * inom; alb = alb * (1 - .12 * hin[..., None]); 
            if not G.get('slat'):                  # förlocket: en böjd kant längre fram, som svänger framåt nertill
                dp = D * .52; yv = np.clip((np.arange(h, dtype=np.float32)[:, None] - P[:, 1].min()) / max(1, np.ptp(P[:, 1])), 0, 1) if s.rak else np.clip((V + 1) / 2, 0, 1); fp = sd - dp * (.86 + 1.05 * np.clip(yv - .60, 0, 1) ** 1.6 * 3.0 - .16 * np.sin(yv * math.pi)); ip = trappa(.16, .30, yv) * (1 - trappa(.80, .93, yv)); det += hg * 2.5 * trappa(0, 6 * k, fp) * ip; ao *= 1 - .20 * np.exp(-np.clip(-fp, 0, None) / (5 * k)) * (fp <= 0) * ip * st
                fs = (yv - .70 - .06 * np.clip(sd / D, 0, 1)) * np.ptp(P[:, 1]); det -= hg * 1.1 * np.exp(-(fs / (2.4 * k)) ** 2) * trappa(3 * k, 14 * k, sd) * (1 - trappa(-8 * k, 0, fp))      # skarven mellan lockets ben
            det += hg * 7 * np.exp(-((sd - D * .42) / (D * .34)) ** 2 - ((V - .05) / .55) ** 2)      # kinden buktar
            skimmer = np.exp(-((sd - D * .40) / (D * .30)) ** 2 - ((V - .12) / .45) ** 2)[..., None]
            if G.get('rod'): alb = alb * (1 - .16 * skimmer * e['rodnad']) + rgb(G['rod']) * .16 * skimmer * e['rodnad']
        s.huvud = huvud
        for x, y0, y1 in G.get('spring', []) if G else []:      # hajarnas gälspringor
            P = [(x - 8 * math.sin(math.pi * u), y0 + (y1 - y0) * u) for u in np.linspace(0, 1, 14)]; ln = np.zeros((h, w), np.uint8); cv2.polylines(ln, [np.round((s.pix(P) - [Z[1].start, Z[0].start]) * 16).astype(np.int32).reshape(-1, 1, 2)], False, 255, 1, cv2.LINE_8, 4); av = cv2.distanceTransform((ln == 0).astype(np.uint8), cv2.DIST_L2, 5); xs = np.arange(w)[None] - np.interp(np.arange(h), *(s.pix(P) - [Z[1].start, Z[0].start])[:, ::-1].T)[:, None]; q = s.pix(P) - [Z[1].start, Z[0].start]; iy = np.arange(h, dtype=np.float32)[:, None]; iy = trappa(q[0, 1], q[0, 1] + 14 * k, iy) * (1 - trappa(q[-1, 1] - 14 * k, q[-1, 1], iy)); det += 2.6 * k * trappa(-1, 1, xs / (2 * k)) * np.exp(-av / (6 * k)) * iy; ao *= 1 - .62 * np.exp(-(av / (1.5 * k)) ** 2) - .20 * np.exp(-av / (6 * k)) * (xs < 0)
        for x, y in G.get('hal', []) if G else []: q = s.pix((x, y)) - [Z[1].start, Z[0].start]; av = np.hypot(np.arange(w)[None] - q[0], np.arange(h)[:, None] - q[1]) / k; ao *= 1 - .8 * np.exp(-(av / 4) ** 4); det -= 2.4 * k * np.exp(-(av / 5) ** 2)
        # ---- fjällen
        fj = l.get('fjall'); har_fj = bool(fj and fj['op'] > 0 and e['fjall'] > 0)
        if har_fj:
            st_, op = fj['st'], fj['op'] * e['fjall']; tg = G.get('t', .2) if G else .15; m = (mk > .003) & (T > fj.get('t', (0, 1))[0] - .4)
            if kg is not None: m = m & (s.sd < 3 * k)
            else: m = m & (T > tg - .02)
            st_ = max(st_, fj.get('minst', 5.5) / k * 1.15 * e['fjallmin']); rader = max(3, 2 * s.hmax * 1.25 / (st_ * 1.0)); bage = V * .45 + np.arcsin(np.clip(V, -.999, .999)) * .55
            if s.rak: g = st_ * (.42 + .58 * s.hh / s.hmax); Uk = np.r_[0, np.cumsum(np.diff(s.tt * s.L) / g[1:])]; U = np.interp(np.clip(T, 0, 1.06), np.r_[s.tt, 1.1], np.r_[Uk, Uk[-1] + .1 * s.L / g[-1]]); lok = np.interp(np.clip(T, 0, 1), s.tt, g)
            else: U = T * s.L / st_; lok = np.full((h, w), st_, np.float32); rader = max(3, 2 * float(np.median(Hh[mk > .5])) * 1.25 / st_)
            Wk = bage * rader / 2 / 1.31; r, du, dw, nr = fjallnat(U.astype(np.float32), Wk.astype(np.float32), m, fj.get('ru', .74), fj.get('rw', .56), 0., s.fro); fi = nr >= 0; idx = np.where(fi, nr, 0); avst = s.sd if kg is not None else -(T - tg) * s.L * k; _n = idx.max() + 1; mitt = (np.bincount(idx.ravel(), (avst - 2 * (du * lok * k)).ravel() * fi.ravel(), _n) / np.maximum(np.bincount(idx.ravel(), fi.ravel(), _n), 1))[idx]; fl = fi * (mitt < -1.5 * k) * trappa(-1 * k, 2.5 * k, -avst) * s.dar(fj, G, T, V); px = lok * k      # bara hela fjäll, så att de inte slutar i ett rakt streck
            nmax = idx.max() + 1; cnt = np.maximum(np.bincount(idx.ravel(), minlength=nmax), 1); med = np.stack([np.bincount(idx.ravel(), alb[..., j].ravel(), nmax) / cnt for j in range(3)], -1)[idx]; q = (e['fjallfarg'] * fl)[..., None]; alb = alb * (1 - q) + med.astype(np.float32) * q      # mönstret stannar på hela fjäll
            R = np.random.default_rng(s.fro); r1, r2, r3 = (R.standard_normal(nmax).astype(np.float32)[idx] for _ in range(3)); bak = np.clip(du / fj.get('ru', .74), 0, 1); amp = px * .20 * (.55 + .7 * op) * e['fjallhojd']; hs = amp * (bak * 1.0 - .55 * trappa(.80, 1, r)) ; det += hs * fl
            stor = np.clip(px / (15 * k), .25, 1); jx, jy = r1 * .055 * fl * e['glitter'] * stor, r2 * .085 * fl * e['glitter'] * stor; ton = 1 + (.045 * r3 * (1 - .25 * met) * stor) * fl; kantm = trappa(.72, .95, r) * fl; tyg = np.clip(op * 1.15, 0, 1) * (1 - .45 * trappa(.25, 1, V)); alb = alb * (ton * (1 - .42 * tyg * kantm) * (1 + .10 * tyg * np.exp(-((r - .62) / .14) ** 2) * fl * (bak > .25)))[..., None]
            if fj.get('ring'): alb = alb * (1 - .05 * np.sin(r * px * 1.4 / k) * fl * trappa(16, 30, px / k))[..., None]
            for c, a0, tt, vv, typ in fj.get('farg', []):
                f_ = fl * trappa(tt[0] - .02, tt[0] + .06, T) * (1 - trappa(tt[1] - .04, tt[1] + .02, T)) * trappa(vv[0] - .1, vv[0] + .1, V) * (1 - trappa(vv[1] - .1, vv[1] + .1, V)); f_ = f_ * a0 * ((1 - trappa(.10, .34, np.hypot(du - .30, dw))) if typ == 'prick' else trappa(.60, .80, r)); alb = alb * (1 - f_[..., None]) + rgb(c) * f_[..., None]
        else:                                      # slät hud: slem och små gropar
            det += e['hud'] * k * (.05 * brus(h, w, 5 * k, s.fro + 31, 2) + .16 * brus(h, w, 90 * k, s.fro + 32, 1))
        hudh = huvud if kg is not None else trappa(.2, .1, T); det += hudh * k * (.07 * brus(h, w, 6 * k, s.fro + 33, 2) + .16 * brus(h, w, 60 * k, s.fro + 34, 1)) * e['hud']
        # ---- sidolinjen
        if l.get('linje') is not None and s.rak: v0, o = l['linje']; vl = v0(T) if callable(v0) else v0; dv = (V - vl) * Hh * k; f_ = o * trappa(.0, .05, T - (G.get('t', .2) if G else .2)) * trappa(1.0, .97, T); pr = .5 + .5 * np.cos(T * s.L / 11 * 2 * math.pi); det -= f_ * 1.6 * k * np.exp(-(dv / (2.0 * k)) ** 2) * (.4 + .6 * pr); alb = alb * (1 - .34 * f_ * np.exp(-(dv / (1.8 * k)) ** 2) * (.35 + .65 * pr))[..., None]
        # ---- munnen
        if S['mun']: alb, det, ao, mk = s.mun(S['mun'], alb, det, ao, mk, Z)
        # ---- ögonhålan
        for q in S['lager']:
            if q['slag'] == 'oga' and q['r'] > 1: c = s.pix((q['x'], q['y'])) - [Z[1].start, Z[0].start]; r = np.hypot(np.arange(w)[None] - c[0], np.arange(h)[:, None] - c[1]) / (q['r'] * k); det += q['r'] * k * .16 * np.exp(-((r - 1.22) / .20) ** 2) * e['ogonkant']; ao *= 1 - .30 * np.exp(-((r - 1.05) / .13) ** 2)
        N = s.normal((zt + det).astype(np.float32)); nx, ny, nz = N; nx, ny = nx + jx, ny + jy; q = 1 / np.sqrt(nx * nx + ny * ny + nz * nz); n = (nx * q, ny * q, nz * q); blank = 1 + (.30 if har_fj else .07) * brus(h, w, 34 * k, s.fro + 41, 3); alb = matta(alb, e['farg'])
        ut = s.lys(np.clip(alb, 0, 1), n, glans=e['glans'] * blank, tight=e['blank'] * blank, m1=e['m1'], m2=e['m2'], metall=met * mk, ao=ao, botten=1. if haj else .60); ut *= (1 - (.22 if haj else .30) * np.exp(-(kd / (3.2 * k)) ** 1.3))[..., None]      # allra ytterst
        al = mk.copy()
        if s.svans and not p.get('kamp'):          # fjällen slutar i en mjuk båge på stjärtfenan
            x1, cp, hp = s.svans; q = (x1 - X) + (0 if haj else 4) * brus(h, w, 7 * k, s.fro + 51, 2); al *= 1 - (trappa(-1.6 * hp, .55 * hp, q) * np.where(q < .1 * hp, np.clip(s.a[Z] * 1.02, 0, 1), 1) if haj else trappa(.10 * hp, .60 * hp, q))      # bara där stjärten syns igenom
        fc = np.zeros((s.H, s.W, 3), np.float32); fc[Z] = np.clip(ut, 0, 1.25); full = np.zeros((s.H, s.W), np.float32); full[Z] = al; s.lagg(fc, full); s.Z = Z; s.n = n

    def mun(s, M, alb, det, ao, mk, Z):
        k = s.k; h, w = mk.shape; o = np.array([Z[1].start, Z[0].start]); gx, gy = np.arange(w, dtype=np.float32)[None], np.arange(h, dtype=np.float32)[:, None]
        if M.get('sug'): return alb, det, ao, mk
        a, b = np.array(M['a']), np.array(M['b']); l = float(np.hypot(*(a - b))); sl = b - a; lp = (M.get('tjock') if isinstance(M.get('tjock'), (int, float)) else None) or np.clip(l * .13, 4, 11); lp = lp * s.e['lapp']
        P = np.array([a + [3, 0], a + [2, 0], a + sl * .35 + [0, -abs(sl[1]) * .10 - l * .03], a + sl * .7 + [0, l * .02], b]); U = np.linspace(0, 1, 40); t_ = np.linspace(0, 1, len(P)); K = np.stack([np.interp(U, t_, P[:, j]) for j in (0, 1)], 1); K = np.stack([cv2.GaussianBlur(np.pad(K[:, j], 6, mode='reflect', reflect_type='odd').astype(np.float32)[None], (0, 0), 3)[0, 6:-6] for j in (0, 1)], 1); K = np.vstack([[K[0] + [14, .4]], K]); Q = s.pix(K) - o
        ln = np.zeros((h, w), np.uint8); cv2.polylines(ln, [np.round(Q * 16).astype(np.int32).reshape(-1, 1, 2)], False, 255, 1, cv2.LINE_8, 4); av = cv2.distanceTransform((ln == 0).astype(np.uint8), cv2.DIST_L2, 5); i = np.argsort(Q[:, 0]); yl = np.interp(gx[0], Q[i, 0], Q[i, 1])[None]; up = gy - yl; u = np.clip((gx - Q[-1, 0]) / max(1., Q[0, 0] - Q[-1, 0]), 0, 1); fr = trappa(-.03, .10, (gx - Q[-1, 0]) / max(1., Q[0, 0] - Q[-1, 0]))
        W = lp * k * (.55 + .45 * u); gr = (1.5 + 1.6 * u) * k * s.e['gap']; rull = np.exp(-((av - W * .75) / (W * .62)) ** 2) * fr
        det += rull * W * .55; ao *= 1 - .86 * np.exp(-(av / gr) ** 2.4) * trappa(-.10, .02, u + fr * .1 - .02); ao *= 1 - .22 * np.exp(-av / (3.4 * k)) * (up > 0) * fr
        lf = rgb(M['lapp']) if M.get('lapp') else None; q = (np.exp(-((av - W * .7) / (W * .7)) ** 2) * fr)[..., None]; alb = alb * (1 - q * (.62 if lf is not None else .20)) + (lf if lf is not None else np.clip(alb * 1.08 + np.array([.07, .035, .02], np.float32), 0, 1)) * q * (.62 if lf is not None else .20)
        # överkäksbenet: en smal platta snett bakom mungipan
        if l > 26 and s.e['kake']: c = s.pix(b + [l * .06, l * .02]) - o; X, Y = gx - c[0], gy - c[1]; v = math.radians(62); lx, ly = X * math.cos(v) - Y * math.sin(v), X * math.sin(v) + Y * math.cos(v); R = l * .20 * k; q = np.hypot(np.abs(X * .45 + Y * .9) / R, np.abs(X * .9 - Y * .45) / (R * .42)); det += 2.2 * k * trappa(1.05, .75, q) * s.e['kake']
        if M.get('kake'): X, Y = (gx - Q[len(Q) // 2, 0]) / (l * .6 * k), (gy - Q[len(Q) // 2, 1] - l * .24 * k) / (l * .26 * k); q = (.6 * np.exp(-(X * X + Y * Y) ** 1.5))[..., None]; alb = alb * (1 - q) + rgb(M['kake']) * q
        # ett litet jack i siluetten där munnen öppnar sig
        kil = (gx - (Q[1, 0] - 10 * k)) / (18 * k); mk = mk * (1 - np.clip(1.2 - np.abs(up) / (np.clip(kil, 0, 1.5) * 4.6 * k * s.e['gap'] + .01), 0, 1) * (kil > 0) * (0 if M.get('under') else 1))
        if M.get('nas') is not None:               # näsborren: två små hål bredvid varandra
            for dx, r in ((0, .9), (-7.5, .6)): c = s.pix(np.array(M['nas']) + [dx, dx * -.12]) - o; q = np.hypot((gx - c[0]) / (4.4 * r * k), (gy - c[1]) / (3.0 * r * k)); ao *= 1 - .72 * np.exp(-q ** 3); det += 1.2 * k * np.exp(-((q - 1.45) / .4) ** 2)
        return alb, det, ao, mk

    # ================= ögat =================
    def oga(s, i, l):
        k = s.k; x, y = s.pix((l['x'], l['y'])); r = l['r'] * k * s.e['ogonstorlek']; R = int(r * 1.8) + 6; a, b = int(y) - R, int(x) - R; y0, x0 = max(0, a), max(0, b); y1, x1 = min(s.H, a + 2 * R), min(s.W, b + 2 * R)
        if y1 <= y0 or x1 <= x0: return
        Y, X = np.mgrid[y0:y1, x0:x1].astype(np.float32); X, Y = (X + .5 - x) / r, (Y + .5 - y) / r * (-1 if s.vand else 1); q = np.hypot(X, Y); v = np.arctan2(Y, X); c0, c1, c2 = (rgb(c) for c in l['iris']); pu = l.get('pupill', .55) * .94; av = l.get('avlang', 1) or 1
        # pupillen är lite spetsig framåt, som hos riktiga fiskar
        px, py = (X - .05) / av, Y - .01; rp = np.hypot(px, py) * (1 - .10 * np.clip(np.cos(v), 0, 1) ** 3); aa = 1.4 / r; pup = trappa(pu + aa, pu - aa, rp); t = np.clip((q - pu) / (1 - pu), 0, 1)
        stra = np.sin(v * 46 + 3 * np.sin(v * 7 + s.fro)) * .5 + np.sin(v * 23 + s.fro) * .5; fl = brus(*q.shape, max(2, r * .28), s.fro + 61, 2); ir = c0 * (1 - trappa(.10, .75, t))[..., None] + c1 * trappa(.10, .75, t)[..., None]; ir = ir * (1 - .55 * trappa(.72, 1, t)[..., None]) + c2 * (.55 * trappa(.72, 1, t))[..., None]; ir = ir * (1 + .13 * stra * (1 - np.abs(t - .45)) + .10 * fl)[..., None]
        ring = np.exp(-((rp - pu - .055) / .045) ** 2)[..., None]; ir = ir * (1 - .55 * ring) + np.clip(c0 * 1.25 + .12, 0, 1) * .55 * ring      # smal ljus ring runt pupillen
        ir *= (1 - .42 * trappa(.1, -.95, Y) * trappa(.25, 1, q))[..., None]; ir *= (.80 + .34 * trappa(-.5, .85, Y))[..., None]; ir *= (1 - .55 * trappa(.84, 1.02, q))[..., None]      # skugga från ögonlocket upptill, ljus genom linsen nertill
        c = ir * (1 - pup[..., None]) + np.array([.022, .024, .030], np.float32) * pup[..., None]; c = c + (np.array([.10, .13, .17], np.float32) * (pup * trappa(.55, -.2, Y) * trappa(.95, .3, q))[..., None])
        # blanka hornhinnan: himlen som ett mjukt fönster, och en liten skarp glimt
        hx, hy = X + .30, Y + .36; vrid = -.5; gx, gy = hx * math.cos(vrid) - hy * math.sin(vrid), hx * math.sin(vrid) + hy * math.cos(vrid); g = trappa(1.12, .78, np.hypot(gx / .27, gy / .165)); g2 = np.exp(-((X - .36) ** 2 + (Y - .40) ** 2) / .022) * .30; him = np.exp(-((q - .80) / .10) ** 2) * trappa(-.1, -.8, Y) * .22; c = c + (1 - c) * np.clip(g * .93 + g2 + him, 0, 1)[..., None]
        al = trappa(1 + aa, 1 - aa, q); sk = np.exp(-np.clip(q - 1, 0, None) / .16) * (q > .9) * .48; bit = (slice(y0, y1), slice(x0, x1)); s.rgb[bit] *= (1 - sk * np.minimum(1, s.a[bit]))[..., None]
        if l.get('ring'): rr = np.exp(-((q - 1.12) / .10) ** 2)[..., None]; s.rgb[bit] = s.rgb[bit] * (1 - rr) + rgb(l['ring']) * rr
        # hudkanten runt ögat fångar ljus nertill
        kant = np.exp(-((q - 1.10) / .06) ** 2) * trappa(-.3, .9, Y) * .30; s.rgb[bit] += (1 - s.rgb[bit]) * (kant * np.minimum(1, s.a[bit]))[..., None]
        if l.get('sken'): f = np.zeros((s.H, s.W), np.float32); f[bit] = np.exp(-(q / 1.6) ** 2) * .5; s.rgb = s.rgb * (1 - f[..., None]) + rgb(l['sken']) * f[..., None]
        fc = np.zeros((s.H, s.W, 3), np.float32); fc[bit] = c; full = np.zeros((s.H, s.W), np.float32); full[bit] = al; s.lagg(fc, full)

    # ================= rockor, sjöhästar och annat som inte har en vanlig fiskkropp =================
    def helfigur(s, A):
        """hela ritningen som en enda relief: formen blåses upp, det gamla ljuset plattas ut lite och det nya läggs på"""
        k, e = s.k, s.e; A = A.astype(np.float32) / 255; a, c = A[..., 3], A[..., :3]; yy, xx = np.nonzero(a > .01); Z = (slice(max(0, yy.min() - 8), yy.max() + 9), slice(max(0, xx.min() - 8), xx.max() + 9)); a, c = a[Z], c[Z]; h, w = a.shape; m = (np.clip(a * 1.5, 0, 1) * 255).astype(np.uint8); z, kd = svall(m, 380); platt = e.get('platt', .5)
        L = lum(c); vikt = sudd(a, 45 * k) + 1e-3; bred = sudd(L * a, 45 * k) / vikt; c = c * ((float((L * a).sum() / a.sum()) * .5 + bred * .5 + .02) / (bred + .02))[..., None] ** e.get('utjamna', .5); c = np.clip(c, 0, 1); a0 = np.maximum(a, 1e-3)
        fin = sudd(L * a, 1.1 * k) / np.maximum(sudd(a, 1.1 * k), 1e-3); grov = sudd(L * a, 7 * k) / np.maximum(sudd(a, 7 * k), 1e-3); rel = (fin - grov) * e.get('relief', 6) * k; det = rel + e['hud'] * k * (.10 * brus(h, w, 4 * k, s.fro + 31, 2) + .12 * brus(h, w, 60 * k, s.fro + 32, 1))
        if e.get('stralar'):                       # rockornas brosk syns som fina strålar ut mot vingkanten
            x0, bx, amp = e['stralar']; cx, cy = (x0 - s.x0) * k - Z[1].start, h / 2; X, Y = np.meshgrid(np.arange(w, dtype=np.float32) - cx, np.arange(h, dtype=np.float32) - cy); v = np.arctan2(Y, X); R = np.hypot(X, Y) / (h / 2); inne = X / k > bx; det += amp * k * np.sin(v * 95 + .6 * brus(h, w, 90 * k, s.fro + 9, 1)) * trappa(.30, .62, R) * inne
        n = s.normal((z * platt + det * trappa(0, 5 * k, kd)).astype(np.float32)); prick = trappa(1.3, 2.4, brus(h, w, 3.2 * k, s.fro + 23, 1)); c = c * (1 - .16 * e['pigment'] * prick)[..., None] * (1 + .04 * brus(h, w, 30 * k, s.fro + 21, 2))[..., None]
        ut = s.lys(np.clip(matta(c, e['farg']), 0, 1), n, glans=e['glans'], tight=e['blank'] * .6, m1=9, m2=45, botten=.62); st = e.get('styrka', .9); ut = c * (1 - st) + ut * st; ut *= (1 - .26 * np.exp(-(kd / (3.2 * k)) ** 1.3))[..., None]; fc = np.zeros((s.H, s.W, 3), np.float32); fc[Z] = np.clip(ut, 0, 1.25); full = np.zeros((s.H, s.W), np.float32); full[Z] = a; s.lagg(fc, full)

    def mala(s):
        L = s.S['lager']; har = any(l['slag'] == 'kropp' for l in L)
        if har: s.former()
        for i, l in enumerate(L):
            if l['slag'] in ('fena', 'stjart'): s.fena(i, l)
            elif l['slag'] == 'kropp': s.kropp(i, l)
            elif l['slag'] == 'oga': l['r'] > 1 and s.oga(i, l)
            elif l['slag'] == 'hel': s.helfigur(s.B[i])
            else: s.del_(i, l)
        c = np.clip(s.rgb, 0, 1.4); c = np.where(c > .82, .82 + .18 * (1 - np.exp(-(c - .82) / .18)), c); a = np.clip(s.a, 0, 1)
        if s.p.get('kamp') and s.kmask is not None: a = np.where(s.kmask > .6, np.maximum(a, s.kmask), np.minimum(a, .955))      # kampen i 3D bygger den runda kroppen av det som är helt täckande i bilden
        A = np.dstack([np.clip(c, 0, 1), a]); return A[::-1].copy() if s.vand else A


STANDARD = dict(mjukt=.35, bage=.16, stral=1., tagg=1., gren=(.38, .70), bukt=1., tunn=.42, stralmork=.26, fenop=1., farg_fena=1.08, delar=.75, folj=.8, skev=1.5, moln=1., pigment=1., tjock=1., metall=None, silver=1., gal=1., rodnad=1., fjall=1., fjallmin=1., fjallfarg=.30, fjallhojd=1., glitter=1., hud=1.,
                ogonkant=1., ogonstorlek=1., buk=1., farg=1.10, glans=.20, blank=.34, m1=12, m2=70, lapp=1., gap=1., kake=1.)
NOSE = 1150.


def mala(scen, bilder, W=1800): return Malare(scen, bilder, W).mala()


def ner(A, w, h=None):
    """skalar ner med rätt genomskinlighet"""
    H, W = A.shape[:2]; h = h or max(1, round(w * H / W)); B = A.copy(); B[..., :3] *= B[..., 3:]; C = cv2.resize(B, (w, h), interpolation=cv2.INTER_AREA); a = C[..., 3:]; C[..., :3] = np.where(a > 1e-3, C[..., :3] / np.maximum(a, 1e-3), 0); return (np.clip(C, 0, 1) * 255 + .5).astype(np.uint8)
