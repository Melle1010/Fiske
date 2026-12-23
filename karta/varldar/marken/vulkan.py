# Gör vulkanen på Vulkanön: höjden räknas fram och nöts av regnet, så att det blir raviner som på ett riktigt berg. En gammal lavaström har runnit ut genom kraterns lägsta kant.
#   prototyp/img/varldar/korallhavet/marken/vulkan.webp        överst färgen, därunder hur marken lutar åt höger och nedåt, och höjden. Ljuset räknas ut i spelet (vrak.js)
#   prototyp/img/varldar/korallhavet/marken/rok.webp           sex rökmoln, belysta uppifrån vänster
# Kör: python3 karta/varldar/marken/vulkan.py [--prova]      behöver numpy, scipy och Pillow. Ungefär en minut. Mått i meter, x åt höger och y nedåt som på kartan (en världsenhet = 0,0255 m)
import os, sys
import numpy as np
from scipy import ndimage as nd
from PIL import Image
HAR = os.path.dirname(os.path.abspath(__file__)); UT = os.path.join(HAR, '..', '..', '..', 'prototyp', 'img', 'varldar', 'korallhavet', 'marken'); PROVA = '--prova' in sys.argv
U = .0255; HALV = 2100 * U; TOPP = 37.; RR = 600 * U; LAVA = (.6, -.5, 6.3, 24.5)      # halva rutan, kraterkantens höjd, dess radie, och lavasjön: x, y, radie, höjd
sstep = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); mix = lambda a, b, t: a + (b - a) * t

def brus(n, sigma, fro):      # mjukt slumpbrus, ungefär -1 till 1
    r = nd.gaussian_filter(np.random.default_rng(fro).normal(size=(n, n)), sigma, mode='wrap'); return r / (r.std() * 2)
def fbm(n, sigma, fro, lager=5): return sum(brus(n, max(.35, sigma / 2 ** i), fro + i) * .5 ** i for i in range(lager))

def hojden(n):
    y, x = np.meshgrid(np.linspace(-HALV, HALV, n), np.linspace(-HALV, HALV, n), indexing='ij'); s = n / 512
    a0, r0 = np.arctan2(y, x), np.hypot(x, y); xv, yv = x + 1.5 * fbm(n, 34 * s, 1, 3), y + 1.5 * fbm(n, 34 * s, 9, 3); r, a = np.hypot(xv, yv), np.arctan2(yv, xv)
    B = 2.42; ab = np.abs((a0 - B + np.pi) % (2 * np.pi) - np.pi)      # åt det här hållet (sydväst) är kanten lägst, och där rann lavan ut
    kant = TOPP + 1.8 * np.sin(a0 * 2 + 1.1) + 1.1 * np.sin(a0 * 3 - .4) + .8 * np.sin(a0 * 5 + 2) - 6.5 * np.exp(-(ab / .30) ** 2); rr = RR * (1 + .06 * np.sin(a0 * 2 - .6) + .04 * np.sin(a0 * 3 + 1.9)) + .5 * fbm(n, 10 * s, 21, 3)
    t = np.clip((r - rr) / (HALV * .98 - rr), 0, 1); ut = kant * ((1 - t) ** 1.55 * .93 + .07 * (1 - t))      # sluttningen: brant högst upp och flackare längre ner
    k = np.clip(r / rr, 0, 1); bot = LAVA[3]; inn = mix(bot + .7, kant, sstep(.44, 1.0, k) ** 1.25 * .9 + .1 * k ** 4)      # kraterns insida
    inn -= 1.6 * sstep(.60, .66, k) * (1 - sstep(.70, .80, k)) * (.6 + .4 * np.sin(a0 * 3)); h = np.where(r < rr, inn, ut); h = np.where(np.abs(r - rr) < 1.2, nd.gaussian_filter(h, 2.2 * s), h)
    return x, y, r0, a0, ab, rr, h

def not_ned(h, dx, gangor, styrka, fro):      # regnet: vattnet samlas i rännilar, och ju mer som rinner förbi och ju brantare det är, desto djupare gräver det
    n = len(h); rng = np.random.default_rng(fro); H = h.ravel().copy(); i = np.arange(n * n).reshape(n, n); GR = [(0, 1, 1), (0, -1, 1), (1, 0, 1), (-1, 0, 1), (1, 1, 1.41421), (1, -1, 1.41421), (-1, 1, 1.41421), (-1, -1, 1.41421)]
    grannar = [np.clip(i // n + a, 0, n - 1) * n + np.clip(i % n + b, 0, n - 1) for a, b, _ in GR]
    for g in range(gangor):
        fall = np.stack([(H[i] - H[q]) / (dx * l) * rng.uniform(.5, 1, (n, n)) for q, (_, _, l) in zip(grannar, GR)]); b = fall.argmax(0); mot = np.take_along_axis(np.stack(grannar), b[None], 0)[0].ravel(); ner = fall.max(0).ravel() > 0; mot = np.where(ner, mot, np.arange(n * n)); langd = np.array([q[2] for q in GR])[b].ravel() * dx
        ordn = np.argsort(-H, kind='stable').tolist(); m = mot.tolist(); A = [1.] * (n * n)
        for q in ordn:
            if m[q] != q: A[m[q]] += A[q]
        F = (styrka * np.minimum(np.array(A), 900) ** .5 / langd).tolist(); L = H.tolist()
        for q in reversed(ordn):
            if m[q] != q: L[q] = (L[q] + F[q] * L[m[q]]) / (1 + F[q])
        h = np.array(L).reshape(n, n); h += .15 * nd.laplace(h)      # jorden kryper: skarpa kanter rundas av
        for _ in range(2):      # lösa sluttningar rasar: brantare än ungefär 50 grader blir det inte
            for ax in (0, 1):
                d = np.diff(h, axis=ax); f = np.clip(np.abs(d) - dx * 1.2, 0, None) * np.sign(d) * .4; s0 = [slice(None)] * 2; s1 = list(s0); s0[ax] = slice(0, -1); s1[ax] = slice(1, None); h[tuple(s0)] += f; h[tuple(s1)] -= f
        H = h.ravel().copy()
    return h

def berget():
    n = 512; x, y, r, a, ab, rr, h = hojden(n); dx = 2 * HALV / n; h0 = h.copy(); h = h + (.95 * fbm(n, 17, 40, 4) + .30 * fbm(n, 5, 45, 3)) * sstep(.5, 6, h)
    h = not_ned(h, dx, 26, .0062, 3); N = 1024; stor = lambda q: nd.zoom(q, 2, order=3, mode='nearest', grid_mode=True)
    ky, kx = np.meshgrid(np.arange(n), np.arange(n), indexing='ij'); bukt = [ky + 9 * fbm(n, 22, 50, 3), kx + 9 * fbm(n, 22, 55, 3)]; vrid = lambda q: nd.map_coordinates(q, bukt, order=3, mode='nearest')      # rinner inte spikrakt
    d = h - h0; h, slit = stor(h0 + vrid(d)), stor(nd.gaussian_filter(vrid(d), 1.2)); x, y, r, a, ab, rr, _ = hojden(N)
    h += .10 * fbm(N, 5, 60, 4) * sstep(1, 5, h) * (1 + 1.4 * (r < rr))      # skrovlig sten
    # insidan: klippväggar i lager, och en slänt av nedrasad sten
    vagg = sstep(.52, .62, r / rr) * (1 - sstep(.93, 1.0, r / rr)); lager = h + .8 * fbm(N, 26, 70, 2); h += vagg * .33 * np.sin(lager * 2.3)
    # den gamla lavaströmmen: en tunga som slingrar sig ner, med höga kanter och tvärgående veck i ytan
    u = r; mitt = .16 * np.sin(u * .16 + .6) + .06 * np.sin(u * .43); v = ((a - 2.42 + np.pi) % (2 * np.pi) - np.pi - mitt) * u; bred = mix(2.1, 5.2, sstep(16, 46, u)) + .9 * fbm(N, 20, 80, 3); d = np.abs(v) / np.maximum(bred, .5); ande = 49.5 + 2.2 * fbm(N, 18, 85, 3)
    strom = (1 - sstep(.86, 1.04, d)) * sstep(12.5, 14.5, u) * (1 - sstep(ande - 1.2, ande, u)); slatt = nd.gaussian_filter(h, 9); veck = np.sin(u * 3.1 + v * v * .10 + 1.6 * fbm(N, 14, 90, 3)); yta = slatt + .55 + .75 * sstep(.45, .85, d) * (1 - sstep(.9, 1.02, d)) + .15 * veck + .16 * fbm(N, 4, 95, 4); h = mix(h, yta, strom)
    # lavasjön: platt, och kanten runt den brant
    lx, ly, lr, lz = LAVA; ld = np.hypot(x - lx, y - ly) / (lr * (1 + .06 * np.sin(3 * np.arctan2(y - ly, x - lx) + 1) + .035 * np.sin(5 * np.arctan2(y - ly, x - lx)))); h = np.where(ld < 1, lz, np.where(ld < 1.6, np.maximum(h, lz + .9 * sstep(1, 1.13, ld)), h))
    return x, y, r, a, rr, h, slit, strom, ld, veck

def farger(x, y, r, a, rr, h, slit, strom, ld, veck):
    N = len(h); dx = 2 * HALV / N; gx, gy = np.gradient(h, dx, axis=1), np.gradient(h, dx, axis=0); lut = np.hypot(gx, gy); F = lambda *c: np.array(c, float)[None, None]
    ao = np.clip(1 + .22 * (h - nd.gaussian_filter(h, 5)) + .055 * (h - nd.gaussian_filter(h, 22)), .45, 1.25); b1, b2, b3 = fbm(N, 60, 100, 5), fbm(N, 24, 110, 5), fbm(N, 3, 120, 3); k = r / rr
    c = mix(F(.205, .185, .178), F(.285, .255, .235), sstep(-.7, .7, b1 + .3 * b3)[..., None])      # mörk aska och slagg
    c = mix(c, F(.355, .205, .145), (sstep(.05, .85, b2 + .35 * np.exp(-((k - 1.12) / .22) ** 2) + .15 * b3) * .72 * (1 - sstep(2.0, 3.0, k)))[..., None])      # rostrött slagg, mest runt kraterkanten
    c = mix(c, F(.43, .395, .36), (np.exp(-((k - 1.0) / .10) ** 2) * (.45 + .3 * b2) + sstep(.1, .5, -b2) * sstep(1.0, 1.3, k) * (1 - sstep(1.7, 2.4, k)) * .35).clip(0, 1)[..., None])      # ljus aska på krönet
    c = mix(c, F(.165, .150, .150), (sstep(.02, .30, -slit) * .5)[..., None]); c = mix(c, F(.33, .295, .265), (sstep(.02, .25, slit) * .4)[..., None])      # mörkt i ravinerna, ljust där jorden har lagt sig
    vagg = sstep(.50, .62, k) * (1 - sstep(.95, 1.0, k)); lag = .5 + .5 * np.sin((h + .8 * fbm(N, 26, 70, 2)) * 2.3 + 1.2); c = mix(c, mix(F(.20, .165, .155), F(.44, .30, .225), lag[..., None]), (vagg * .75)[..., None])      # väggens lager
    c = mix(c, F(.62, .56, .27), (sstep(.45, .9, b2 * .8 + .5 * fbm(N, 9, 130, 3)) * sstep(.40, .5, k) * (1 - sstep(.78, .98, k)) * .55)[..., None])      # svavel
    c = mix(c, F(.150, .130, .125), ((1 - sstep(1.0, 1.75, ld)) * .85)[..., None])      # svart runt lavan
    gron = sstep(1.55, 2.6, k + .5 * b1 + .25 * b2) * (1 - sstep(.5, .95, lut)) * sstep(-.55, .75, b2 + .5 * b1 + .35 * b3 - slit * .8) * (1 - strom); c = mix(c, mix(F(.150, .195, .085), F(.225, .270, .110), sstep(-.8, .8, b3 + b2)[..., None]), (gron * .62)[..., None])      # mossa och ormbunkar längre ner
    c = mix(c, mix(F(.090, .085, .092), F(.165, .155, .160), (.5 + .5 * veck)[..., None] * .7 + .3 * sstep(-.5, .8, b3)[..., None]), strom[..., None])      # lavaströmmen: nästan svart
    return np.clip(c * (ao * (.90 + .16 * b3.clip(-1, 1)))[..., None], 0, 1), gx, gy

def rokmoln(fro, n=112):      # ett moln av rök: tätheten i en låda, solen uppifrån vänster och kameran rakt ovanifrån (z är mot kameran)
    g = np.linspace(-1, 1, n); z, y, x = np.meshgrid(g, g, g, indexing='ij'); rng = np.random.default_rng(fro); B = lambda sig, f: (lambda q: q / q.std())(nd.gaussian_filter(np.random.default_rng(fro * 50 + f).normal(size=(n, n, n)), sig, mode='wrap'))
    f = -np.full_like(x, 9.)      # en klunga av bollar som smälter ihop, med mindre bucklor på ytan
    for i in range(20): v, q = i * 2.4 + rng.uniform(-.4, .4), .60 * (i / 19) ** .6 * rng.uniform(.75, 1.05); m = (q * np.cos(v), q * np.sin(v), rng.uniform(-.12, .30) * (1 - q)); R = rng.uniform(.20, .32); f = np.maximum(f, 1 - np.sqrt((x - m[0]) ** 2 + (y - m[1]) ** 2 + (z - m[2]) ** 2) / R)
    f = f + .22 * B(7, 1) + .17 * B(3.6, 2) + .10 * B(1.9, 3) + .05 * B(1., 4); kant = 1 - sstep(.80, .99, np.sqrt(x * x + y * y + z * z)); tat = sstep(-.06, .34, f) * kant * 6.5 / n
    # ljuset: hur mycket rök solen har gått igenom på vägen hit, i steg mot solen (vänster, uppåt i bilden och mot kameran)
    sk = np.zeros_like(tat)
    for i in range(1, 15): sk += nd.shift(tat, (-i * 1.7, i * 1.3, i * 1.3), order=1) * 2.4
    ljus = .34 + .66 * np.exp(-1.15 * sk) + .12 * (z + 1) / 2
    fram = np.cumsum(tat[::-1], axis=0)[::-1]; w = tat * np.exp(-1.7 * fram); A = 1 - np.exp(-1.7 * tat.sum(0)); C = (w * ljus).sum(0) / np.maximum(w.sum(0), 1e-6); return np.where(A > .004, C, C[A > .3].mean()), A

if __name__ == '__main__':
    os.makedirs(UT, exist_ok=True); kod = lambda q: (np.clip(q, 0, 1) * 255 + .5).astype(np.uint8)
    D = berget(); c, gx, gy = farger(*D); h = D[5]
    Image.fromarray(np.concatenate([kod(c), np.dstack([kod(.5 + gx / 6), kod(.5 + gy / 6), kod(h / 40)])])).save(os.path.join(UT, 'vulkan.webp'), quality=82, method=6, use_sharp_yuv=True)      # lutningen är (värdet - 0,5) * 6, höjden värdet * 40 meter
    if PROVA:      # en provbild med solen från vänster uppifrån
        sol = np.clip(1 - (gx * -.63 + gy * -.78) * .95, 0, 2.2) * .74; Image.fromarray(kod(np.clip(c * np.sqrt(1.85 * sol + .6)[..., None], 0, 1) ** .76)).save('/tmp/vulkan.png')
    R = [rokmoln(i + 1) for i in range(6)]; k = np.concatenate([q[0] for q in R], 1); a = np.concatenate([q[1] for q in R], 1); lo, hi = np.percentile(k[a > .3], [2, 98]); k = .42 + .58 * np.clip((k - lo) / (hi - lo), 0, 1)
    Image.fromarray(np.dstack([kod(k)] * 3 + [kod(a)])).save(os.path.join(UT, 'rok.webp'), quality=82, method=6, alpha_quality=80)
    print({f: os.path.getsize(os.path.join(UT, f)) // 1024 for f in os.listdir(UT)}, 'kB')
