"""Det tunga räknandet till ljus.py: uppblåsta former, fjäll, fenornas rutnät och brus. Allt i numba, så att en fisk tar några sekunder."""
import math
import cv2
import numpy as np
from numba import njit, prange


@njit(cache=True, fastmath=True)
def _sor(m, u, varv, om):
    h, w = m.shape
    for k in range(varv):
        for f in (0, 1):
            for y in range(1, h - 1):
                for x in range(1 + (y + f) % 2, w - 1, 2):
                    if m[y, x]: u[y, x] += om * ((u[y - 1, x] + u[y + 1, x] + u[y, x - 1] + u[y, x + 1] + 1.0) * .25 - u[y, x])
    return u


def svall(mask, lag=300):
    """blåser upp en siluett till en rund kropp: höjden i pixlar i varje punkt (Poisson, sedan roten ur). mask 0-255"""
    H, W = mask.shape; k = max(1., max(H, W) / lag); h, w = max(4, round(H / k)), max(4, round(W / k)); a = cv2.resize(mask, (w, h), interpolation=cv2.INTER_AREA); m = np.pad(a > 100, 2)
    u = _sor(m, np.zeros(m.shape), int(3.2 * max(20, min(h, w) + 30)), 2 / (1 + math.sin(math.pi / max(12, min(h, w) + 6))))
    z = np.sqrt(np.maximum(u, 0) * 2).astype(np.float32); e0 = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5); e = np.minimum(cv2.distanceTransform((mask > 100).astype(np.uint8), cv2.DIST_L2, 5), 1e4)
    # nära kanten är u ungefär linjär i avståndet: använd den stora maskens avstånd där, så att kanten blir slät
    kv = np.where(e0 > 0, u / np.maximum(e0 - .5, .5), 0).astype(np.float32); n = (m & (e0 > 0)).astype(np.float32); s = cv2.GaussianBlur(kv * n, (0, 0), 2.2) / np.maximum(cv2.GaussianBlur(n, (0, 0), 2.2), 1e-3)
    upp = lambda q: cv2.resize(cv2.GaussianBlur(q, (0, 0), 1.0)[2:-2, 2:-2], (W, H), interpolation=cv2.INTER_CUBIC); zi = upp(z) * k; ek = e / k; za = np.sqrt(np.maximum(cv2.resize(s[2:-2, 2:-2], (W, H), interpolation=cv2.INTER_LINEAR) * ek, 0) * 2) * k
    t = np.clip((ek - 2) / 5, 0, 1); t = t * t * (3 - 2 * t); z = np.where(e > 0, za * (1 - t) + zi * t, 0).astype(np.float32)
    # bort med rutmönstret från uppskalningen: sudda, men mindre nära kanten där formen är brant
    if k > 1.5: b = cv2.GaussianBlur(z, (0, 0), k * .9); q = np.clip((ek - 1.5) / 3, 0, 1); z = (z * (1 - q) + b * q).astype(np.float32)
    return z, e


@njit(cache=True, fastmath=True)
def _hash(i, j, s):
    h = (i * 374761393 + j * 668265263 + s * 982451653) & 0xffffffff
    h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff
    return ((h ^ (h >> 16)) & 0xffffff) / 16777216.


@njit(cache=True, fastmath=True, parallel=False)
def fjallnat(U, W, M, ru, rw, sned, fro):
    """vilket fjäll varje pixel hör till. U längs kroppen (bakåt), W runt kroppen, i fjällängder. Det fjäll som sitter längst fram ligger överst"""
    h, w = U.shape; r = np.zeros((h, w), np.float32); du = np.zeros((h, w), np.float32); dw = np.zeros((h, w), np.float32); nr = np.full((h, w), -1, np.int32)
    for y in range(h):
        for x in range(w):
            if not M[y, x]: continue
            u, v = U[y, x], W[y, x]; j0 = int(math.floor(v * 2 + .5)); bu = 1e9
            for dj in (-1, 0, 1):
                j = j0 + dj; o = .5 * (j & 1); i0 = int(math.floor(u - o + .5))
                for di in (-1, 0, 1):
                    i = i0 + di; q = .05
                    cu = i + o + (_hash(i, j, fro) - .5) * q; cw = j * .5 + (_hash(i, j, fro + 7) - .5) * q; a, b = u - cu, v - cw; rr = math.sqrt((a / ru) ** 2 + (b / rw) ** 2)
                    if rr < 1 and cu < bu: bu = cu; r[y, x] = rr; du[y, x] = a; dw[y, x] = b; nr[y, x] = (i + 40) * 512 + (j + 256)
    return r, du, dw, nr


@njit(cache=True, fastmath=True)
def rutnat(PX, PY, A, h, w):
    """ritar ett rutnät av punkter (n x m) med k värden i varje, så att varje pixel får sina värden"""
    n, m, k = A.shape; ut = np.zeros((h, w, k), np.float32); tr = np.zeros((h, w), np.uint8)
    for i in range(n - 1):
        for j in range(m - 1):
            for q in (0, 1):
                a = (i, j); b = (i + 1, j + 1); c = (i + 1, j) if q == 0 else (i, j + 1)
                x0, y0, x1, y1, x2, y2 = PX[a], PY[a], PX[b], PY[b], PX[c], PY[c]; d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
                if abs(d) < 1e-9: continue
                for y in range(max(0, int(min(y0, y1, y2) - .5)), min(h - 1, int(max(y0, y1, y2) + 1.5)) + 1):
                    for x in range(max(0, int(min(x0, x1, x2) - .5)), min(w - 1, int(max(x0, x1, x2) + 1.5)) + 1):
                        lb = ((x - x0) * (y2 - y0) - (x2 - x0) * (y - y0)) / d; lc = ((x1 - x0) * (y - y0) - (x - x0) * (y1 - y0)) / d; la = 1 - lb - lc
                        if la < -1e-4 or lb < -1e-4 or lc < -1e-4: continue
                        for z in range(k): ut[y, x, z] = la * A[a[0], a[1], z] + lb * A[b[0], b[1], z] + lc * A[c[0], c[1], z]
                        tr[y, x] = 1
    return ut, tr


_brus = {}
def brus(h, w, skala, fro=0, okt=3):
    """mjukt brus, medel 0 och spridning 1. skala = fläckarnas storlek i pixlar"""
    R = np.random.default_rng(fro * 7919 + int(skala * 10) + 13); ut = np.zeros((h, w), np.float32); a = 1.
    for o in range(okt):
        s = max(skala / 2 ** o, 1.); gh, gw = int(h / s) + 4, int(w / s) + 4; g = R.standard_normal((gh, gw)).astype(np.float32)
        b = cv2.resize(g, (int(gw * s) + 1, int(gh * s) + 1), interpolation=cv2.INTER_CUBIC) if s > 1 else g; dy, dx = int(s * 1.5), int(s * 1.5); b = b[dy:dy + h, dx:dx + w]
        if b.shape != (h, w): b = np.pad(b, ((0, h - b.shape[0]), (0, w - b.shape[1])), mode='edge')
        ut += b * a; a *= .55
    return (ut - ut.mean()) / (ut.std() + 1e-6)
