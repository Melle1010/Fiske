"""Verktygen som dinosaurierna i Urtiden skulpteras med: former som smälter ihop (avståndsfält), hud med fjäll och veck, och brus.

Allt är i meter: x framåt, y åt djurets vänstra sida, z upp, marken är z = 0. Djuren är likadana på båda sidor, så bara halvan y >= 0 byggs.
En form är en funktion f(P) som ger avståndet till ytan (minus = inuti). Falt samlar former som smälter ihop med mjukheten k.
"""
import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.spatial import cKDTree

A = lambda *a: np.array(a if len(a) > 1 else a[0], float)
norm = lambda v: np.asarray(v, float) / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


def trappa(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------------- formerna ----------------
def ror(P, R, upp=(0, 0, 1), kant=2., tat=14):
    """Ett rör längs en mjuk kurva genom punkterna P. R = radien i varje punkt: ett tal, (bred, hög) eller (bred, upp, ner). kant > 2 ger fyrkantigare tvärsnitt."""
    P = np.asarray(P, float); R = np.array([(r, r, r) if np.ndim(r) == 0 else (r[0], r[1], r[1]) if len(r) == 2 else r for r in R], float)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(12, tat * (len(P) - 1)); u = np.linspace(0, s[-1], n)
    C = PchipInterpolator(s, P)(u); Q = PchipInterpolator(s, R)(u); T = norm(np.gradient(C, axis=0)); S = norm(np.cross(np.asarray(upp, float), T)); U = np.cross(T, S)
    trad = cKDTree(C); steg = u[1] - u[0]

    def f(X):
        _, i = trad.query(X); D = X - C[i]; a = np.einsum('ij,ij->i', D, T[i]); j = np.clip(np.where(a > 0, i + 1, i - 1), 0, n - 1); w = np.clip(np.abs(a) / steg, 0, 1)[:, None] * (j != i)[:, None]
        c = C[i] * (1 - w) + C[j] * w; q = Q[i] * (1 - w) + Q[j] * w; D = X - c; e = np.einsum('ij,ij->i', D, T[i]); y = np.einsum('ij,ij->i', D, S[i]); z = np.einsum('ij,ij->i', D, U[i]); rz = np.where(z > 0, q[:, 1], q[:, 2])
        ro = (np.abs(y / q[:, 0]) ** kant + np.abs(z / rz) ** kant) ** (1 / kant); r = np.hypot(y, z); platt = np.where(ro > 1e-6, r * (1 - 1 / np.maximum(ro, 1e-6)), -np.minimum(q[:, 0], rz)); platt = np.maximum(platt, -np.minimum(q[:, 0], rz))
        utanfor = np.abs(e) * ((i == 0) | (i == n - 1)); return np.where(utanfor > 1e-6, np.hypot(np.maximum(platt, 0), utanfor) + np.minimum(platt, 0) * .5, platt)
    m = R.max() * 1.05; f.box = (P.min(0) - m, P.max(0) + m); f.linje = C; f.q = Q; return f


def kula(c, r, lut=0., vrid=0.):
    """En ellipsoid med mitten c och radierna r. lut = nosen neråt, vrid = åt sidan (grader)"""
    c = np.asarray(c, float); r = np.full(3, r, float) if np.ndim(r) == 0 else np.asarray(r, float); a, b = np.radians(lut), np.radians(vrid)
    M = np.array([[np.cos(b), -np.sin(b), 0], [np.sin(b), np.cos(b), 0], [0, 0, 1]]) @ np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    def f(X): D = (X - c) @ M; k = np.linalg.norm(D / r, axis=1); return np.where(k > 1e-6, np.linalg.norm(D, axis=1) * (1 - 1 / np.maximum(k, 1e-6)), -r.min())
    f.box = (c - r.max(), c + r.max()); return f


def ring(c, n, R, r, platt=1.):
    """en rund valk (ögonlocken): mitten c, riktningen den tittar åt n, radien R och tjockleken r. platt = höjd genom bredd"""
    c = np.asarray(c, float); n = norm(A(n)); u = norm(np.cross((0, 0, 1), n)); w = np.cross(n, u)
    def f(X): D = X - c; a = D @ n; b = np.hypot(D @ u, D @ w / platt); return np.hypot(b - R, a) - r
    f.box = (c - R - r, c + R + r); return f


def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def smax(a, b, k): return -smin(-a, -b, k)


class Falt:
    """former som smälter ihop. ben = vilket ben i skelettet formen följer, till(...) lägger till och bort(...) gröper ur"""
    def __init__(s): s.L = []
    def till(s, f, k=.1, ben=None): s.L.append((f, k, 1, ben)); return s
    def bort(s, f, k=.05): s.L.append((f, k, -1, None)); return s
    def __call__(s, X):
        X = np.asarray(X, float); X = np.stack([X[:, 0], np.abs(X[:, 1]), X[:, 2]], 1); d = np.full(len(X), 9.)
        for f, k, t, _ in s.L:
            m = k + .16; lo, hi = f.box; i = np.flatnonzero(((X > lo - m) & (X < hi + m)).all(1))
            if len(i): e = f(X[i]); d[i] = smin(d[i], e, k) if t > 0 else smax(d[i], -e, k)
        return d
    def box(s): B = [f.box for f, _, t, _ in s.L if t > 0]; return np.min([b[0] for b in B], 0), np.max([b[1] for b in B], 0)


def ram(o, lut=0., k=1.):
    """huvudets egna mått till kroppens: o = var det sitter, lut = hur mycket nosen pekar neråt (grader), k = storlek. ram(...)(x, y, z) ger punkten i kroppens mått"""
    c, s = np.cos(np.radians(lut)), np.sin(np.radians(lut)); M = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); o = A(o); f = lambda *p: np.asarray(p[0] if len(p) == 1 else p, float) @ M.T * k + o; f.in_ = lambda X: (np.asarray(X, float) - o) @ M / k; f.k = k; f.M = M; return f


def flytta(falt, R):
    """en form i huvudets mått (Falt) som en form i kroppens"""
    lo, hi = falt.box(); H = np.array([R(x, y, z) for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]); f = lambda X: falt(R.in_(X)) * R.k; f.box = (H.min(0), H.max(0)); return f


def yta(falt, h, lo=None, hi=None, halva=True):
    """nätet där avståndet är noll, med rutor som är h meter: punkter och trianglar, bara halvan y >= 0. Räknas i block, bara nära ytan"""
    from skimage.measure import marching_cubes
    a, b = falt.box(); lo = a if lo is None else np.maximum(a, lo); hi = b if hi is None else np.minimum(b, hi); lo = np.array(lo, float) - 2 * h; hi = np.array(hi, float) + 2 * h
    if halva: lo[1] = 0.
    n = np.ceil((hi - lo) / h).astype(int) + 1; G = [lo[i] + h * np.arange(n[i]) for i in range(3)]; g = 6; V = np.full(n, .5, np.float32); C = [np.arange(0, n[i] + g, g) for i in range(3)]
    K = np.stack(np.meshgrid(*[lo[i] + h * C[i] for i in range(3)], indexing='ij'), -1); d = falt(K.reshape(-1, 3)).reshape(K.shape[:3]); nara = np.abs(d) < h * g * 1.8; V0 = np.sign(d)
    for i, j, k in np.ndindex(*[len(c) - 1 for c in C]):
        s = tuple(slice(c[q], min(c[q] + g, n[a])) for a, (c, q) in enumerate(zip(C, (i, j, k))))
        if any(q.start >= q.stop for q in s): continue
        if nara[i:i + 2, j:j + 2, k:k + 2].any(): V[s] = np.nan
        else: V[s] = .5 * V0[i, j, k]
    I = np.argwhere(np.isnan(V)); X = np.stack([G[a][I[:, a]] for a in range(3)], 1); D = np.empty(len(X), np.float32)
    for q in range(0, len(X), 400000): D[q:q + 400000] = falt(X[q:q + 400000])
    V[tuple(I.T)] = D; P, F, _, _ = marching_cubes(V, 0.); P = P * h + lo; return P, F.astype(np.int64)


def storst(P, F, minst=None):
    """bara den största sammanhängande biten, eller alla som har minst så stor del av punkterna"""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    n = len(P); E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]]]); _, l = connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (n, n)), False); c = np.bincount(l); m = l == c.argmax() if minst is None else c[l] > minst * n; ny = np.cumsum(m) - 1; return P[m], ny[F[m[F[:, 0]]]]


def normaler(P, F):
    N = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); U = np.zeros_like(P)
    for k in range(3): U += np.stack([np.bincount(F[:, k], N[:, a], len(P)) for a in range(3)], 1)
    return norm(U)


def jamna(P, F, varv=6, l=.5):
    """slätar ut marching cubes-trappstegen utan att djuret krymper (Taubin)"""
    from scipy.sparse import coo_matrix
    E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); E = np.concatenate([E, E[:, ::-1]]); W = coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (len(P),) * 2).tocsr(); W.data[:] = 1; s = np.asarray(W.sum(1)).ravel(); mitt = np.abs(P[:, 1]) < 1e-4
    for _ in range(varv):
        for q in (l, -l * 1.06): P = P + q * (W @ P / s[:, None] - P)
        P[mitt, 1] = 0
    return P


def dela(P, F):
    """varje triangel blir fyra"""
    E = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); u, inv = np.unique(E[:, 0].astype(np.int64) * len(P) + E[:, 1], return_inverse=True); M = (P[u // len(P)] + P[u % len(P)]) / 2; n = len(F); a, b, c = (inv[i * n:(i + 1) * n] + len(P) for i in range(3))
    return np.concatenate([P, M]), np.concatenate([np.stack(q, 1) for q in ((F[:, 0], a, c), (a, F[:, 1], b), (c, b, F[:, 2]), (a, b, c))])


# ---------------- brus och hud ----------------
def _hash(I, fro): h = (I[..., 0] * 374761393 + I[..., 1] * 668265263 + I[..., 2] * 2147483647 + fro * 1274126177) & 0xffffffff; h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; h = ((h ^ (h >> 16)) * 2246822519) & 0xffffffff; return ((h ^ (h >> 15)) & 0xffffff) / 0xffffff
def brus(P, skala, fro=0, okt=1):
    """mjukt brus -1 till 1. skala = storleken på fläckarna i meter (ett tal eller ett per axel)"""
    ut = 0; vikt = 0; a = 1.; P = np.asarray(P, float) / np.asarray(skala, float)
    for o in range(okt):
        X = P * 2 ** o + 17.3 * o; I = np.floor(X).astype(np.int64); f = X - I; f = f * f * f * (f * (f * 6 - 15) + 10); v = 0
        for d in np.ndindex(2, 2, 2): v = v + _hash(I + np.array(d), fro + o) * np.prod(np.where(np.array(d) == 1, f, 1 - f), -1)
        ut = ut + a * (v * 2 - 1); vikt += a; a *= .5
    return ut / vikt


def fjall(P, N, storlek, fro=1, varv=3):
    """fjäll över hela ytan. storlek = hur stora de är i meter, ett tal per punkt. Ger (kupol 0-1, fåra 0-1, ett slumptal per fjäll)"""
    r = np.random.default_rng(fro); s = np.broadcast_to(np.asarray(storlek, float), len(P))
    # hur många fjäll: ytan delad med ytan för ett fjäll. Punkterna är ungefär jämnt fördelade på ytan
    t = cKDTree(P); d, _ = t.query(P[r.choice(len(P), min(4000, len(P)), False)], k=7); yta1 = np.median(d[:, 6]) ** 2 * np.pi / 7; antal = int((yta1 / (s * s * .87)).sum()); v = 1 / (s * s); v /= v.sum(); C = P[r.choice(len(P), min(max(antal, 8), len(P) // 3), False, v)]
    for _ in range(varv):
        q = r.choice(len(P), min(len(P), 40 * len(C)), False, v); _, i = cKDTree(C).query(P[q]); n = np.bincount(i, minlength=len(C)); m = np.stack([np.bincount(i, P[q][:, a], len(C)) for a in range(3)], 1); C = np.where(n[:, None] > 0, m / np.maximum(n, 1)[:, None], C)
    _, i = t.query(C); C = P[i]; d, i = cKDTree(C).query(P, k=3); f = (d[:, 1] - d[:, 0]) / np.maximum(s, 1e-6); return np.clip(1 - (d[:, 0] / (.62 * s)) ** 2, 0, 1), 1 - trappa(.02, .30, f), r.random(len(C))[i[:, 0]]


def veck(P, mitt, axel, antal, bredd, langd, fro=0, vagor=.35):
    """hudveck som ringar runt en led: mitt, riktningen de ligger efter varandra i, hur många, hur långt de sträcker sig åt sidorna och längs. Ger -1 (fåra) till 1"""
    D = P - A(mitt); a = norm(A(axel)); t = D @ a; sid = np.linalg.norm(D - t[:, None] * a, axis=1); w = brus(P, langd * .7, fro, 2) * vagor; s = np.sin((t / langd + w) * np.pi * antal); m = np.exp(-(t / langd) ** 2 * 1.4) * np.exp(-(sid / bredd) ** 2 * .9); return (np.abs(s) ** .55 * 2 - 1) * m


def lin(h): c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def bl(a, b, t): t = np.clip(t, 0, 1)[..., None]; a = lin(a) if isinstance(a, str) else a; b = lin(b) if isinstance(b, str) else b; return a * (1 - t) + b * t


# ---------------- små delar: horn, klor, tänder och ögon. De har egna punkter och en egen plats i bilden ----------------
def horn(P, R, n, m, platt=1., upp=(0, 0, 1), spets=.02):
    """ett horn, en klo eller en tand längs punkterna P med radierna R, n ringar och m hörn. Ger punkter, trianglar och (u runt om, v längs)"""
    P = np.asarray(P, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; t = np.linspace(0, 1, n) ** .85 * s[-1]; C = PchipInterpolator(s, P)(t); q = np.maximum(PchipInterpolator(s, np.asarray(R, float))(t), R[0] * spets); T = norm(np.gradient(C, axis=0)); S = norm(np.cross(np.asarray(upp, float), T)); U = np.cross(T, S); a = np.linspace(0, 2 * np.pi, m + 1)
    X = C[:, None] + S[:, None] * (np.cos(a)[None, :, None] * q[:, None, None] * platt) + U[:, None] * (np.sin(a)[None, :, None] * q[:, None, None]); uv = np.stack(np.broadcast_arrays(np.linspace(0, 1, m + 1)[None], (t / s[-1])[:, None]), -1); i = np.arange((n - 1) * (m + 1)).reshape(n - 1, m + 1)[:, :-1].ravel(); F = np.concatenate([np.stack([i, i + 1, i + m + 2], 1), np.stack([i, i + m + 2, i + m + 1], 1)]); return X.reshape(-1, 3), F, uv.reshape(-1, 2)


def oga(c, r, ut, n, m):
    """ett öga som tittar åt ut: en halv kula och lite till. uv = (0,5, 0,5) mitt i pupillen"""
    ut = norm(A(ut)); u = norm(np.cross((0, 0, 1), ut)); w = np.cross(ut, u); t = np.linspace(0, 1, n) * 1.9; a = np.linspace(0, 2 * np.pi, m, False); X = [A(c) + ut * r]; uv = [(.5, .5)]
    for q in t[1:]: X += [A(c) + r * (ut * np.cos(q) + (u * np.cos(b) + w * np.sin(b)) * np.sin(q)) for b in a]; uv += [(.5 + .5 * q / 1.9 * np.cos(b), .5 + .5 * q / 1.9 * np.sin(b)) for b in a]
    F = [(0, 1 + k, 1 + (k + 1) % m) for k in range(m)] + [t for i in range(n - 2) for k in range(m) for t in ((1 + i * m + k, 1 + (i + 1) * m + k, 1 + (i + 1) * m + (k + 1) % m), (1 + i * m + k, 1 + (i + 1) * m + (k + 1) % m, 1 + i * m + (k + 1) % m))]; return np.array(X), np.array(F), np.array(uv)
