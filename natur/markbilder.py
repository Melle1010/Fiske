# Gör spelets bilder av marken från mark.py:  python markbilder.py <mapp>
# mark.webp (vanligt läge): bara ljust och mörkt, rött = gräs och skog, grönt = grus, blått = berg. film-mark-*.webp: hela bilden i färg.
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from las import las, srgb
from PIL import Image
UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../prototyp/img/natur'); K = []
for n in ('gras', 'skog', 'grus', 'berg'):
    a, c, l = las(os.path.join(sys.argv[1], f'mark-{n}.exr')); x = l['A'] * .75 + l['U'] * .45; b = srgb(np.clip(x * 1.7, 0, 1)); Image.fromarray((np.clip(b, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{UT}/film-mark-{n}.webp', quality=82, method=6)
    g = (b @ [.3, .59, .11]); K.append(np.clip(g / g.mean() * .5, 0, 1)); print(n, b.shape, (b.mean((0, 1))).round(3), os.path.getsize(f'{UT}/film-mark-{n}.webp') // 1024, 'kB')
v = np.stack([K[0] * .5 + K[1] * .5, K[2], K[3]], -1); Image.fromarray((v * 255 + .5).astype(np.uint8)).resize((512, 512), Image.LANCZOS).save(f'{UT}/mark.webp', quality=82, method=6); print(os.path.getsize(f'{UT}/mark.webp') // 1024, 'kB')
