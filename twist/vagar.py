# Räknar ut var fiskarna vandrar i Nordamerika och var fruktträden står i Amazonas, ur världarnas kartor. Skriver ut raderna som ligger i twist.js, och ritar en karta att titta på.
# Kör:  python twist/vagar.py <mapp för kartorna>      (behöver numpy, scipy och Pillow). Ändras en världs karta behöver det köras om.
import sys, os, math, re, random, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
HAR = os.path.dirname(os.path.abspath(__file__)); UT = sys.argv[1]; R = 40      # en ruta är 40 världsenheter
def karta(varld):
    p = os.path.join(HAR, '../prototyp/img/varldar', varld); v = np.asarray(Image.open(p + '/karta.png').convert('L')) > 127; v = v[:v.shape[0] // 2 * 2, :v.shape[1] // 2 * 2]; d = (nd.distance_transform_edt(v) - nd.distance_transform_edt(~v)) * 20
    d = (d[::2, ::2] + d[1::2, ::2] + d[::2, 1::2] + d[1::2, 1::2]) / 4; o = np.rint(np.asarray(Image.open(p + '/omraden.png').convert('L')) / 15).astype(int); return d, o
def omrid(varld): s = open(os.path.join(HAR, f'../prototyp/varldar/{varld}/karta.js')).read(); return {int(a): b for a, b in re.findall(r"nr: (\d+), id: '(\w+)'", s)}
def gron(d, o):      # kartan som bild
    im = np.full((*d.shape, 3), 235, np.uint8); f = np.array([[(o * 67 % 90) + 40, (o * 41 % 90) + 90, (o * 23 % 90) + 130]]).transpose(2, 3, 1, 0)[..., 0].reshape(*d.shape, 3); im[d > 0] = f[d > 0]; return Image.fromarray(im)

# ---------------- vandringarna ----------------
VAGAR = {      # genom vilka punkter de går, från där de kommer in till där de försvinner. Vägen däremellan hittas mitt i vattnet
    'lonnsjon': [(11650, 13450), (13600, 12700), (14700, 11500), (17200, 10800), (18300, 8450)], 'baverdammen': [(11150, 13800), (10300, 14600), (9200, 15000), (7300, 14600)],
    'storasjoarna': [(30800, 12500), (28300, 11300), (27600, 9300), (25000, 7900), (23300, 5900), (21200, 5700), (18300, 7600)], 'fallen': [(33300, 11400), (33700, 9200), (34900, 8500), (35300, 6200), (34600, 4700), (33200, 3500)],
    'klippigabergen': [(6000, 11800), (6600, 10000), (6900, 8000), (7700, 5400), (7300, 3100)], 'laxfloden': [(2700, 22300), (3700, 20800), (3650, 18600), (4700, 16600), (4900, 14800), (4500, 13500), (5950, 12100)],
    'mississippi': [(22900, 17000), (23300, 16100), (20500, 15900), (18000, 15000), (18800, 13600), (21200, 13500), (23750, 12900)], 'trasket': [(25900, 19600), (22900, 19700), (21600, 19300), (18600, 20500), (16200, 19500)],
    'floridakusten': [(33000, 17200), (32800, 20500), (32500, 23300), (30000, 22900), (27800, 22400), (26300, 22800)], 'golfen': [(24500, 23000), (21000, 22900), (17500, 22700), (14300, 21900), (12300, 20300)],
}
def vandringar():
    d, o = karta('nordamerika'); h, w = d.shape; ok = d > 60; lab, _ = nd.label(ok); hav = np.bincount(lab[lab > 0]).argmax(); nr = np.arange(h * w).reshape(h, w); kost = np.where(ok, 1 + 5 * (1 - np.clip(d / 620, 0, 1)) ** 2 + np.where(d < 200, 10, 0) + np.where(d < 130, 20, 0), 1e6); I, J, C = [], [], []
    for dy, dx in ((0, 1), (1, 0), (1, 1), (1, -1)):
        a = np.s_[:h - dy, max(0, -dx):w - max(0, dx)]; b = np.s_[dy:, max(0, dx):w - max(0, -dx)]; m = ok[a] & ok[b]; I.append(nr[a][m]); J.append(nr[b][m]); C.append((kost[a][m] + kost[b][m]) / 2 * math.hypot(dx, dy))
    G = coo_matrix((np.concatenate(C), (np.concatenate(I), np.concatenate(J))), (h * w, h * w)).tocsr(); ids = {v: k for k, v in omrid('nordamerika').items()}; im = gron(d, o); D = ImageDraw.Draw(im); ut = []
    for namn, P in VAGAR.items():
        rutor = [min(((i, j) for i in range(int(x // R) - 14, int(x // R) + 15) for j in range(int(y // R) - 14, int(y // R) + 15) if 0 <= i < w and 0 <= j < h and ok[j, i] and lab[j, i] == hav), key=lambda k: math.hypot(k[0] * R - x, k[1] * R - y) - 3 * min(d[k[1], k[0]], 200)) for x, y in P]; led = []      # närmaste ruta en bit från land
        for (x0, y0), (x1, y1) in zip(rutor, rutor[1:]):
            _, f = dijkstra(G, False, nr[y0, x0], True); k = nr[y1, x1]; bit = []
            while k != nr[y0, x0] and k >= 0: bit.append(k); k = f[k]
            assert k >= 0, namn; led += bit[::-1]
        q = np.array([[(k % w + .5) * R, (k // w + .5) * R] for k in led], float); q = nd.gaussian_filter1d(q, 11, axis=0, mode='nearest')      # mjuka svängar
        s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))]); n = round(s[-1] / 420); t = np.linspace(0, s[-1], n + 1); p = np.stack([np.interp(t, s, q[:, k]) for k in (0, 1)], -1); p = np.rint(p / 10).astype(int)
        dd = [d[int(y * 10 // R), int(x * 10 // R)] for x, y in p]; inne = np.mean([o[int(y * 10 // R), int(x * 10 // R)] == ids[namn] for x, y in p]); print(f'// {namn}: {round(s[-1])} lång, minst {round(min(dd))} från land, i området {round(inne * 100)} %')
        ut.append(f"  {namn}: [{', '.join(f'{x}, {y}' for x, y in p)}],"); D.line([tuple(v * 10 / R for v in a) for a in p], fill=(200, 20, 20), width=3); D.ellipse([p[-1][0] * 10 / R - 6, p[-1][1] * 10 / R - 6, p[-1][0] * 10 / R + 6, p[-1][1] * 10 / R + 6], fill=(255, 230, 0))
    im.save(os.path.join(UT, 'vandringar.png')); print('\n'.join(ut))

# ---------------- fruktträden ----------------
ANTAL = {'flodbyn': 9, 'lillalagunen': 6, 'svartafloden': 9, 'nackrossjon': 8, 'skogen': 9, 'vitafloden': 12, 'pirayasjon': 9, 'forsarna': 9, 'flodmotet': 10, 'deltat': 10}      # inte i Andersjön och havet: där växer inga regnskogsträd
STARTEN = (17600, 17000)
def frukttrad():
    d, o = karta('amazonas'); h, w = d.shape; g = nd.gaussian_filter(d, 5); gy, gx = np.gradient(g); l = np.hypot(gx, gy) + 1e-6; gx, gy = gx / l, gy / l; at = lambda f, x, y: f[min(h - 1, max(0, int(y // R))), min(w - 1, max(0, int(x // R)))]; r = random.Random(12); ids = omrid('amazonas'); im = gron(d, o); D = ImageDraw.Draw(im); alla = []; ut = []
    s = open(os.path.join(HAR, '../prototyp/varldar/amazonas/karta.js')).read(); undvik = [(int(a), int(b), 900) for a, b in re.findall(r'passage: \[(\d+), (\d+)\]', s)] + [(int(a), int(b), 700) for a, b in re.findall(r'\{ x: (\d+), y: (\d+), v:', s)]
    for nr, namn in ids.items():
        if namn not in ANTAL: continue
        K = []; ys, xs = np.where((np.abs(d + 45) < 30) & (o == nr))
        for y, x in zip(ys, xs):
            X, Y = (x + .5) * R, (y + .5) * R; a, b = gx[y, x], gy[y, x]; ute = [at(d, X + a * k, Y + b * k) for k in (200, 330, 460, 620, 800)]      # rakt ut från stranden ska det vara vatten, och gott om plats för båten
            if ute[0] < 90 or ute[1] < 190 or min(ute[2:]) < 230 or at(o, X + a * 460, Y + b * 460) != nr or any(math.hypot(X - p, Y - q) < m for p, q, m in undvik) or not (500 < X < w * R - 500 and 500 < Y < h * R - 500): continue
            if at(d, X - a * 120, Y - b * 120) > -100: continue      # inte på en smal udde eller en liten ö
            K.append((X, Y, math.atan2(b, a)))
        valda = []
        if namn == 'flodbyn': valda.append(min(K, key=lambda k: abs(math.hypot(k[0] - STARTEN[0], k[1] - STARTEN[1]) - 1500)))      # ett som syns nästan med en gång
        while len(valda) < ANTAL[namn]:      # det som ligger längst från de andra, med lite slump
            q = max(r.sample(K, min(len(K), 160)), key=lambda k: min([math.hypot(k[0] - v[0], k[1] - v[1]) for v in valda + alla] or [r.random()]))
            if valda and min(math.hypot(q[0] - v[0], q[1] - v[1]) for v in valda + alla) < 1700: break
            valda.append(q)
        alla += valda; ut.append(f"  {namn}: [{', '.join(f'{round(x / 10)}, {round(y / 10)}, {round(v, 2)}' for x, y, v in valda)}],"); print('//', namn, len(valda), 'av', len(K))
        for x, y, v in valda: D.ellipse([x / R - 5, y / R - 5, x / R + 5, y / R + 5], fill=(230, 70, 0)); D.line([x / R, y / R, (x + math.cos(v) * 460) / R, (y + math.sin(v) * 460) / R], fill=(230, 70, 0), width=2)
    im.save(os.path.join(UT, 'frukttrad.png')); print('\n'.join(ut))
vandringar(); frukttrad()
