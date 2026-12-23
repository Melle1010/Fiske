# Vattenfallens mönster (prototyp/img/varldar/fall/vatten.webp): tre bilder på 512 x 512 punkter under varandra, som går att lägga kant i kant.
#   strimmor   vattnet som faller: tunna strängar sida vid sida, långa i fallets riktning
#   skum       ett nät av skum med hål i. Ju högre värde desto tidigare syns det, så att skummet kan vara glest eller tätt
#   moln       det som kokar där vattnet landar: runda bubblor och moln av skum, som en höjdkarta
# Kör: python3 -I natur/rita_fall.py   (behöver numpy, scipy och Pillow)
import numpy as np, os
from scipy.spatial import cKDTree
from PIL import Image
N = 512; rng = np.random.default_rng(11)
fy, fx = np.meshgrid(np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N, indexing='ij'); ar = np.hypot(fx, fy); ar[0, 0] = 1
def brus(filter_): v = np.fft.ifft2(np.fft.fft2(rng.standard_normal((N, N))) * filter_).real; return (v - v.mean()) / v.std()
def jamn(v): o = np.empty(v.size); o[np.argsort(v.ravel(), kind='stable')] = np.linspace(0, 1, v.size); return o.reshape(v.shape)      # lika mycket av varje värde
sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
Y, X = np.mgrid[0:N, 0:N].astype(float)
def tag(v, x, y):                                    # läs en bild med mjuk övergång, runt kanten
    x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); a = x - x0; b = y - y0; g = lambda i, j: v[j % N, i % N]
    return (g(x0, y0) * (1 - a) + g(x0 + 1, y0) * a) * (1 - b) + (g(x0, y0 + 1) * (1 - a) + g(x0 + 1, y0 + 1) * a) * b
def celler(n, x, y, skev=.42):                         # avståndet till närmaste och näst närmaste av n x n punkter, i cellbredder
    i, j = np.meshgrid(np.arange(n), np.arange(n)); p = np.stack([i.ravel() + .5, j.ravel() + .5], 1) + rng.uniform(-skev, skev, (n * n, 2)); P = np.concatenate([p + [a * n, b * n] for a in (-1, 0, 1) for b in (-1, 0, 1)])
    d, _ = cKDTree(P).query(np.stack([(x % N) / N * n, (y % N) / N * n], -1).reshape(-1, 2), k=2); return d[:, 0].reshape(N, N), d[:, 1].reshape(N, N)
mjuk = lambda f0: brus(np.exp(-(ar / f0) ** 2))
# strimmor: allt som ändras fort tvärs över ändras långsamt längs med
def strang(f0, f1, hur): a = np.abs(fx); return brus((a > 0) * np.exp(-(a / f1) ** 2) * (1 - np.exp(-(a / f0) ** 2)) * np.exp(-(fy / (hur * (1 + a / 34))) ** 2) / (a + 3) ** .55)
s1, s2, s3 = strang(5, 26, 1.3), strang(22, 90, 2.0), strang(70, 200, 3.0); vx = X + 5 * mjuk(2.2) + 2 * mjuk(5)
st = tag(s1, vx, Y) * .50 + tag(s2, vx, Y) * .52 + tag(s3, vx, Y) * .30 + .30 * np.abs(tag(s2, vx + 40, Y)); st = jamn(st)
# skum: gränserna mellan celler i två storlekar, böjda av strömmen, och trasigare här och där
wx, wy = mjuk(5), mjuk(5); ux, uy = mjuk(16), mjuk(16); sk = 0
for n, v, k in [(9, 1., 15), (21, .72, 9), (47, .42, 5)]: a, b = celler(n, X + k * 1.7 * wx + k * .8 * ux, Y + k * 1.7 * wy + k * .8 * uy); sk = sk + v * np.exp(-((b - a) / .17) ** 1.1)
sk = jamn(sk + .42 * mjuk(4) + .22 * mjuk(11) + .12 * mjuk(60))
# moln: kupoler i flera storlekar ovanpå varandra
mo = 0; ox, oy = X + 9 * mjuk(4) + 4 * mjuk(10), Y + 9 * mjuk(4) + 4 * mjuk(10)
for n, v in [(6, 1.), (13, .62), (28, .36), (58, .19)]: a, b = celler(n, ox, oy, .46); mo = mo + v * np.sqrt(np.clip(1 - (a / .80) ** 2, 0, 1)); ox = ox + 3.2 * mjuk(12); oy = oy + 3.2 * mjuk(12)
mo = mo + .10 * mjuk(5); mo = np.clip((mo - np.percentile(mo, .5)) / (np.percentile(mo, 99.7) - np.percentile(mo, .5)), 0, 1)
ut = os.environ.get('UT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'prototyp', 'img', 'varldar', 'fall', 'vatten.webp'); os.makedirs(os.path.dirname(ut), exist_ok=True)
Image.fromarray((np.concatenate([st, sk, mo]) * 255 + .5).astype(np.uint8)).save(ut, quality=int(os.environ.get('Q', 72)), method=6); print(ut, os.path.getsize(ut) // 1024, 'kB')
