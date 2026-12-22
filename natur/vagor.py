# Vattnets krusningar: en bild som går att lägga kant i kant, räknad ur ett riktigt vågspektrum (vågorna är lagom oregelbundna och spetsiga).
# Rött och grönt = lutningen åt de två hållen, blått = höjden.  python vagor.py
import numpy as np, os
from PIL import Image
UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../prototyp/img/natur'); N = 512; R = np.random.default_rng(5)
k = np.fft.fftfreq(N) * N; kx, ky = np.meshgrid(k, k); K = np.hypot(kx, ky); K[0, 0] = 1; vind = np.arctan2(ky, kx)
S = K ** -3.1 * np.exp(-(3.2 / K) ** 2) * np.exp(-(K / 150) ** 2) * (.30 + .70 * np.cos(vind - .5) ** 2); S[0, 0] = 0
f = (R.normal(size=(N, N)) + 1j * R.normal(size=(N, N))) * np.sqrt(S); h = np.fft.ifft2(f).real; h /= h.std()
# vågtopparna dras ihop i sidled, så att de blir spetsigare än dalarna
F = np.fft.fft2(h); dx, dy = [np.fft.ifft2(1j * q / K * F).real for q in (kx, ky)]; yy, xx = np.mgrid[0:N, 0:N]
from scipy.ndimage import map_coordinates as mc
h = mc(h, [yy - dy * 5.5, xx - dx * 5.5], order=1, mode='wrap'); h = (h - h.mean()) / h.std()
gx, gy = [(np.roll(h, -1, a) - np.roll(h, 1, a)) * .5 for a in (1, 0)]; s = np.sqrt((gx ** 2 + gy ** 2).mean()); g = np.clip(np.stack([gx, gy], -1) / s * .17, -.5, .5) + .5
ut = np.concatenate([g, np.clip(h * .16 + .5, 0, 1)[..., None]], -1); Image.fromarray((ut * 255 + .5).astype(np.uint8)).save(f'{UT}/vagor.webp', quality=93, method=6); print(os.path.getsize(f'{UT}/vagor.webp') // 1024, 'kB')

