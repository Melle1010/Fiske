# Gör himlens bilder till spelet av molnen från moln.c:  ./moln 4096 1024 moln.raw && python himmel.py moln.raw 4096 1024
# <namn>-moln.webp: molnets ljus mitt på dagen (rött), vid solnedgången (grönt) och vid soluppgången (blått). <namn>-molntack.webp: täckningen.
import sys, os, numpy as np
from PIL import Image
fil, B, H = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../prototyp/img/natur'); os.makedirs(UT, exist_ok=True)
a = np.fromfile(fil, np.uint8).reshape(H, B, 4)[::-1].astype(np.float32) / 255; t, l = a[..., :1], a[..., 1:]
def mindre(x, b, h): return np.stack([np.asarray(Image.fromarray(x[..., i]).resize((b, h), Image.BOX)) for i in range(x.shape[2])], -1)
def fyll(l, t):
    if l.shape[0] <= 2: return np.broadcast_to((l * t).sum((0, 1)) / max(1e-6, t.sum()), l.shape)
    h, b = l.shape[0] // 2, l.shape[1] // 2; t2 = mindre(t, b, h); f = fyll(mindre(l * t, b, h) / np.maximum(t2, 1e-5), np.minimum(1, t2 * 3)); f = np.stack([np.asarray(Image.fromarray(f[..., i].astype(np.float32)).resize((l.shape[1], l.shape[0]), Image.BILINEAR)) for i in range(3)], -1); k = np.clip(t * 12, 0, 1); return l * k + f * (1 - k)
l = fyll(l, t)
for namn, d in (('film', 1), ('vanlig', 2)):
    b, h = B // d, H // d; T = mindre(t, b, h); L = np.clip(mindre(l * np.maximum(t, .004), b, h) / np.maximum(mindre(np.maximum(t, .004), b, h), 1e-5), 0, 1)
    Image.fromarray((L * 255 + .5).astype(np.uint8)).save(f'{UT}/{namn}-moln.webp', quality=84, method=6); Image.fromarray((T[..., 0] * 255 + .5).astype(np.uint8)).save(f'{UT}/{namn}-molntack.webp', quality=88, method=6)
    for x in ('moln', 'molntack'): print(namn, x, os.path.getsize(f'{UT}/{namn}-{x}.webp') // 1024, 'kB')
