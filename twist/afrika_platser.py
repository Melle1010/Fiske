# Var fiskörnarna kretsar och var flodhästarna ligger, uträknat ur kartan. Skrivs in i prototyp/varldar/afrika/twist.js (raderna const ORNAR och const HASTAR).
# Örnens platser ligger i öppet vatten, aldrig nära en bom, bryggan eller en grupp flodhästar. Stora vatten är delade i revir med en örn i varje.
# Flodhästarna ligger bara där det går att åka hela vägen runt gruppen, åt båda hållen, så att de aldrig kan stänga en å.
# Kör om när Afrikas karta har ändrats: python twist/afrika_platser.py [bild.png]
import json, math, os, re, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as edt, map_coordinates
ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); IMG = os.path.join(ROT, 'prototyp', 'img', 'varldar', 'afrika'); VE, KANT = 20, 150
land = np.asarray(Image.open(os.path.join(IMG, 'karta.png')).convert('L')) > 127; H, W = land.shape; OMR = np.asarray(Image.open(os.path.join(IMG, 'omraden.png')).convert('L').resize((W, H), 0)) // 15
D = edt(land) * VE; strand = lambda x, y: map_coordinates(D, [np.atleast_1d(np.asarray(y) / VE - .5), np.atleast_1d(np.asarray(x) / VE - .5)], order=1, mode='nearest')
karta = open(os.path.join(ROT, 'prototyp', 'varldar', 'afrika', 'karta.js'), encoding='utf8').read(); ID = re.findall(r"nr: \d+, id: '(\w+)'", karta); PASS = [tuple(map(int, p)) for p in re.findall(r'passage: \[(\d+), (\d+)\]', karta)]
START = tuple(map(int, re.search(r'start: \{ x: (\d+), y: (\d+)', karta).groups())); BRYGGA = [(int(x) + math.cos(float(v)) * 600, int(y) + math.sin(float(v)) * 600) for x, y, v in re.findall(r'\{ x: (\d+), y: (\d+), v: ([-\d.]+)', karta)]
langt = lambda x, y, P, r: all(math.hypot(x - a, y - b) > r for a, b, *_ in P); rng = np.random.default_rng(7)
def punkter(nr, minst, kant):      # rutor i området som ligger så långt från land, från kartans kant och från områdets gräns
    inne = edt(np.pad(OMR == nr, 1, constant_values=False))[1:-1, 1:-1] * VE if nr else D; m = (OMR == nr) & (D >= minst); ys, xs = np.where(m); P = np.stack([(xs + .5) * VE, (ys + .5) * VE], 1)
    P = P[(P[:, 0] > 1500) & (P[:, 1] > 1500) & (P[:, 0] < W * VE - 1500) & (P[:, 1] < H * VE - 1500)]; return np.array([p for p in P[rng.permutation(len(P))][:6000] if langt(*p, PASS, kant)])
def sprid(P, n, vikt=None, fran=()):      # n punkter så långt från varandra som möjligt
    ut = list(fran); K = len(ut)
    if not ut: ut.append(P[np.argmax(strand(P[:, 0], P[:, 1]))])
    while len(ut) - K < n:
        d = np.min([np.hypot(P[:, 0] - q[0], P[:, 1] - q[1]) for q in ut], 0); s = d * (1 if vikt is None else vikt); ut.append(P[np.argmax(s)])
    return ut[K:]
# ---------------- flodhästarna: [x, y, gruppens radie, hur många, åt vilket håll de ligger] ----------------
GRUPPER = {'savannsjon': (1, [2]), 'papyruskarret': (2, [4, 3]), 'nilen': (4, [4, 5, 3, 4]), 'flodhastsjon': (4, [6, 4, 5, 3]), 'okavango': (3, [4, 3, 3]), 'zambezi': (3, [4, 3, 4])}
RADIE = {2: 250, 3: 285, 4: 330, 5: 375, 6: 390}; HASTAR = []; V = np.linspace(0, 2 * math.pi, 24, endpoint=False)
def runt(p, r): R = r + KANT + 60; return strand(p[0] + np.cos(V) * R, p[1] + np.sin(V) * R).min()      # det trängsta stället när man åker runt gruppen
for o, (n, antal) in GRUPPER.items():
    nr = ID.index(o) + 1; P = punkter(nr, 430, 1150); P = np.array([p for p in P if langt(*p, [START], 1500) and langt(*p, BRYGGA, 1500)]); r = max(RADIE[a] for a in antal); lagda = []
    for a in antal:
        r = RADIE[a]; Q = np.array([p for p in P if runt(p, r) > KANT + 25]); assert len(Q), (o, a)
        p = sprid(Q, 1, None, lagda)[0] if lagda else Q[np.argmin(np.hypot(Q[:, 0] - START[0], Q[:, 1] - START[1])) if o == 'savannsjon' else np.argmax([runt(q, r) for q in Q])]; lagda.append(p); HASTAR.append([int(p[0]), int(p[1]), r, a, round(float(rng.uniform(0, 6.28)), 2)])
        print(o, HASTAR[-1], 'trängsta stället runt om', int(runt(p, r)))
# ---------------- örnarna: ett revir = en lista med platser ----------------
ORNAR = []; YTA = 36e6
for nr, o in enumerate(ID, 1):
    P = punkter(nr, 330 if o not in ('godahoppsudden', 'rodahavet', 'zanzibar', 'savannsjon') else 400, 950); P = np.array([p for p in P if langt(*p, HASTAR, 820) and langt(*p, BRYGGA, 1200)]); yta = (OMR == nr)[land].sum() * 400; n = max(1, round(yta / YTA))
    if o == 'godahoppsudden': P = P[strand(P[:, 0], P[:, 1]) < 1700]; n = 5      # inte långt ute till havs
    C = np.array(sprid(P, n)); 
    for _ in range(30): b = np.argmin([np.hypot(P[:, 0] - c[0], P[:, 1] - c[1]) for c in C], 0); C = np.array([P[b == k].mean(0) for k in range(n)])
    tagna = []
    for k in range(n):
        Q = P[b == k]; L = sprid(Q, 8 if n > 1 or yta > 2.4e7 else 7, None, tagna); tagna += L; d = min(math.hypot(a[0] - c[0], a[1] - c[1]) for i, a in enumerate(L) for c in L[:i]); print(o, k, len(L), 'närmast varandra', int(d), 'minst från land', int(min(strand(*p)[0] for p in L))); ORNAR.append([o, [[int(round(q / 10) * 10) for q in p] for p in L]])
fil = os.path.join(ROT, 'prototyp', 'varldar', 'afrika', 'twist.js'); r = open(fil, encoding='utf8').read()
for namn, v in (('ORNAR', ORNAR), ('HASTAR', HASTAR)): r = re.sub(r'(?m)^const ' + namn + r' = .*$', lambda m: 'const ' + namn + ' = ' + json.dumps(v, separators=(',', ':')) + ';', r)
open(fil, 'w', encoding='utf8').write(r)
if len(sys.argv) > 1:
    im = Image.fromarray(np.where(land[..., None], (np.array([70, 120, 140]) - (OMR % 3)[..., None] * 14), 40).astype(np.uint8)); dr = ImageDraw.Draw(im)
    for k, (o, L) in enumerate(ORNAR):
        for x, y in L: dr.ellipse([(x - 480) / VE, (y - 480) / VE, (x + 480) / VE, (y + 480) / VE], outline=[(255, 220, 90), (255, 150, 90), (180, 255, 120)][k % 3], width=2)
    for x, y, R_, n, f in HASTAR: dr.ellipse([(x - R_) / VE, (y - R_) / VE, (x + R_) / VE, (y + R_) / VE], fill=(230, 120, 160))
    im.thumbnail((1600, 1600)); im.save(sys.argv[1])
