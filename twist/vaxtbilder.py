# Packar bilderna från rita_vaxter.py till spelet:  python twist/vaxtbilder.py <mapp>
#   prototyp/img/varldar/amazonas/twist/frukttrad.webp   rad 1: trädets färg, sol från vänster/höger/nedanför, ovanför/rakt över/himlen, täckning/höjd/fruktens täckning. Rad 2: samma för frukten
#   prototyp/img/varldar/amazonas/twist/grenar-farg.webp och grenar-ljus.webp   3D-vyns grenar: färgen, och täckning/sol från vänster/sol från höger
import sys, os, numpy as np, OpenEXR
HAR = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HAR, '..', 'natur'))
from PIL import Image
from las import las, srgb
M = sys.argv[1]; UT = os.path.join(HAR, '../prototyp/img/varldar/amazonas/twist'); os.makedirs(UT, exist_ok=True); Y = np.array([.2126, .7152, .0722])
def fyll(c, a):      # färgen fortsätter ut i det genomskinliga, annars blir kanterna mörka
    if min(a.shape) <= 2: m = (c * a[..., None]).sum((0, 1)) / max(1e-6, a.sum()); return np.where(a[..., None] > .02, c, m)
    h, w = a.shape; ph, pw = h + h % 2, w + w % 2; A = np.pad(a, ((0, ph - h), (0, pw - w))); C = np.pad(c * a[..., None], ((0, ph - h), (0, pw - w), (0, 0)))
    A2 = A.reshape(ph // 2, 2, pw // 2, 2).mean((1, 3)); C2 = C.reshape(ph // 2, 2, pw // 2, 2, -1).mean((1, 3)); f = fyll(C2 / np.maximum(A2, 1e-5)[..., None], np.minimum(1, A2 * 4)); f = np.repeat(np.repeat(f, 2, 0), 2, 1)[:h, :w]; k = np.clip(a * 6, 0, 1)[..., None]; return c * k + f * (1 - k)
def mindre(x, w, h): return np.stack([np.asarray(Image.fromarray(x[..., i].astype(np.float32)).resize((w, h), Image.LANCZOS)) for i in range(x.shape[2])], -1)
def bild(namn, w, h):      # färg (sRGB), täckning, ljusen HVFBUA och höjden
    f = os.path.join(M, namn + '.exr'); a, c, l = las(f); k = {n: q for p in OpenEXR.File(f).parts for n, q in p.channels.items()}; z = np.asarray(k['ViewLayer.Position.Z'].pixels, np.float32) if 'ViewLayer.Position.Z' in k else a * 0
    L = np.stack([l[q] @ Y for q in 'HVFBUA'], -1) / np.maximum(c @ Y, .004)[..., None]; c = c / np.maximum(a, 1e-3)[..., None]; x = np.concatenate([np.clip(c, 0, 1), np.clip(L, 0, 1.69), np.clip(z, 0, 40)[..., None]], -1)
    A = np.clip(mindre(a[..., None], w, h)[..., 0], 0, 1); x = fyll(np.clip(mindre(x * a[..., None], w, h) / np.maximum(A, 1e-3)[..., None], 0, 40), A); return srgb(np.clip(x[..., :3], 0, 1)), A, np.sqrt(np.clip(x[..., 3:9], 0, 1.69)) / 1.3, x[..., 9]
def spara(b, namn, q): f = os.path.join(UT, namn); Image.fromarray((np.clip(b, 0, 1) * 255 + .5).astype(np.uint8)).save(f, quality=q, method=6); print(namn, b.shape, os.path.getsize(f) // 1024, 'kB')
n = 256; c, a, l, z = bild('frukttrad', n, n); fc, fa, fl, _ = bild('frukttrad-frukt', n, n); H = float(np.percentile(z[a > .3], 99.8)); print('trädets höjd', round(H, 2)); tom = np.zeros((n, n, 3))
spara(np.vstack([np.hstack([c, l[..., :3], l[..., 3:], np.stack([a, z / H, fa], -1)]), np.hstack([fc, fl[..., :3], fl[..., 3:], tom])]), 'frukttrad.webp', 88)
h = 448; F, T = np.zeros((h * 2, 1328, 3)), np.zeros((h * 2, 1328, 3))
for namn, x, y, w in (('gren1', 0, 0, 664), ('gren2', 664, 0, 664), ('fruktgren', 0, h, 664), ('lian', 664, h, 332)):
    c, a, l, _ = bild(namn, w, h); a[:, :2] = a[:, -2:] = 0; a[-2:] = 0; F[y:y + h, x:x + w] = c; T[y:y + h, x:x + w] = np.stack([a, l[..., 0], l[..., 1]], -1)
spara(F, 'grenar-farg.webp', 80); spara(T, 'grenar-ljus.webp', 80)
