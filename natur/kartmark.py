# Marken i båtvyn (kartan) sedd uppifrån: två bilder som går att lägga kant i kant.  python kartmark.py
# karta-mark.webp:  rött = gräs, grönt = berghäll (ljushet och sprickor), blått = stenstrand
# karta-form.webp:  rött och grönt = bergets lutning åt höger och nedåt på kartan, blått = mjuka fläckar i alla storlekar
import numpy as np, os
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../prototyp/img/natur'); N = 512; R = np.random.default_rng(11)
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32); fx, fy = np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N); K = np.hypot(fx, fy); K[0, 0] = 1
def brus(beta, lag=1, hog=N, stracka=None):
    """brus som upprepas utan skarvar. beta = hur mycket de stora formerna dominerar"""
    k = K if stracka is None else np.maximum(np.hypot((fx * np.cos(stracka[0]) + fy * np.sin(stracka[0])) * stracka[1], -fx * np.sin(stracka[0]) + fy * np.cos(stracka[0])), 1e-3)
    a = np.fft.ifft2(np.fft.fft2(R.standard_normal((N, N))) * k ** (-beta / 2) * (K >= lag) * np.exp(-(K / hog) ** 2)).real
    return (a - a.mean()) / a.std()
def trappa(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def celler(P, x, y, antal=2):
    Q = np.concatenate([P + [i * N, j * N] for i in (-1, 0, 1) for j in (-1, 0, 1)]); d, i = cKDTree(Q).query(np.stack([x.ravel(), y.ravel()], 1), antal, workers=-1); return d.reshape(N, N, antal), (i % len(P)).reshape(N, N, antal)
def jamn(f, m, s): return np.clip(m + (f - f.mean()) / f.std() * s, 0, 1)

# ---------- berget: slipade hällar av inlandsisen: rundade ryggar åt ett håll, några långa sprickor och lavfläckar ----------
RIKT = .5                       # åt det här hållet gick isen
rygg = brus(3.0, 1, 26, (RIKT, 2.2)); mell = brus(2.6, 3, 70, (RIKT, 1.7)); fin = brus(2.0, 8, 220)
v1 = brus(2.8, 1, 24, (RIKT + 1.35, 3.0)); v2 = brus(2.8, 2, 30, (RIKT + .15, 3.4)); tunn = trappa(brus(2.8, 1, 12), -.3, .9)
g1 = np.hypot(*np.gradient(v1)) + 1e-4; g2 = np.hypot(*np.gradient(v2)) + 1e-4
spr = np.exp(-(np.abs(v1 - .25) / g1 / 1.5) ** 2) * tunn + np.exp(-(np.abs(v2 + .4) / g2 / 1.2) ** 2) * (1 - tunn) * .8      # sprickor = linjer där ett brus har ett visst värde, en till två pixlar breda
H = rygg * 7 + mell * 2.6 + fin * .55 - np.maximum(0, .5 - rygg) * 2.5 - 1.8 * nd.gaussian_filter(spr, .8, mode='wrap')
gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / 2; gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / 2
ao = np.clip(1 + (H - nd.gaussian_filter(H, 9, mode='wrap')) * .055, .6, 1.2); lav = trappa(brus(1.6, 6, 200), .7, 1.7); vat = trappa(brus(2.6, 3, 90, (RIKT + 1.57, 3)), .9, 2.2)
berg = (.56 + .05 * brus(2.4, 2, 120) + .035 * brus(.7, 20, 260)) * ao * (1 - .42 * spr) + .13 * lav - .10 * vat

# ---------- gräset: tuvor, torrare fläckar och stigar där det är glest ----------
P3 = R.random((3800, 2)) * N; D3, I3 = celler(P3, xx + brus(2, 6, 120) * 1.5, yy + brus(2, 6, 120) * 1.5, 1); D3 = D3.reshape(N, N) if D3.shape[-1] == 1 else D3[..., 0]
gras = jamn(-D3 * .16 + .55 * brus(1.5, 5, 200) + .50 * brus(2.6, 2, 40) + .35 * brus(.3, 40, 300), .5, .135)

# ---------- stenstranden: stenar i alla storlekar ovanpå grus ----------
grus = .56 + .05 * brus(.8, 20, 300) + .05 * brus(2.2, 2, 60); ant = 5200
r = np.sort(1.1 * R.pareto(2.3, ant) + 1.0)[::1]; r = np.minimum(r, 9.5)
for k in range(ant):
    x, y, q = R.random() * N, R.random() * N, r[k]; e, a = R.uniform(.68, 1), R.random() * np.pi; m = int(q * 1.5) + 2; ix, iy = np.arange(int(x) - m, int(x) + m + 1), np.arange(int(y) - m, int(y) + m + 1); jx, jy = np.meshgrid(ix - x, iy - y)
    u, z = (jx * np.cos(a) + jy * np.sin(a)) / q, (-jx * np.sin(a) + jy * np.cos(a)) / (q * e); L = np.hypot(u, z); vv = np.arctan2(z, u); L = L / (1 + .07 * np.sin(vv * 3 + k) + .05 * np.sin(vv * 5 + 2 * k)); g = np.ix_(iy % N, ix % N)
    skugga = np.hypot(jx - q * .28, jy - q * .34) / q; grus[g] *= 1 - .42 * trappa(-skugga, -1.25, -.75) * (L > .96)
    t = np.clip((1 - L) * q * .9 + .3, 0, 1); lj = (R.uniform(.34, .86)) * (.80 + .30 * np.sqrt(np.clip(1 - L * L, 0, 1)) - .16 * (jx + jy) / q / 1.41)
    grus[g] = grus[g] * (1 - t) + lj * t
flack = .5 * brus(2.0, 1, 200) + .25 * brus(3, 1, 20)
spara = lambda namn, *k: (Image.fromarray(np.stack([np.clip(x, 0, 1) * 255 + .5 for x in k], -1).astype(np.uint8)).save(os.path.join(UT, namn), quality=88, method=6), print(namn, os.path.getsize(os.path.join(UT, namn)) // 1024, 'kB'))
spara('karta-mark.webp', gras, berg, grus); spara('karta-form.webp', .5 + gx * .30, .5 + gy * .30, jamn(flack, .5, .17))
