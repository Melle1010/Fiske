# Var meteorerna slår ner och var dinosaurierna går, uträknat ur kartan. Skrivs in i prototyp/varldar/urtiden/ (const NEDSLAG i twist.js och const STIGAR i natur.js).
# Meteorerna faller i öppet vatten, aldrig nära en bom eller bryggan. Stora vatten är delade i flera delar med en meteor i varje.
# Dinosaurierna går längs stränderna på fast mark, på en rak stig där det får plats och där det inte finns några berg. Där står inga träd (vaxter.js).
# Kör om när Urtidens karta har ändrats: python twist/urtiden_platser.py [bild.png]
import json, math, os, re, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as edt, map_coordinates
ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); IMG = os.path.join(ROT, 'prototyp', 'img', 'varldar', 'urtiden'); JS = os.path.join(ROT, 'prototyp', 'varldar', 'urtiden'); VE = 20
vatten = np.asarray(Image.open(os.path.join(IMG, 'karta.png')).convert('L')) > 127; H, W = vatten.shape; OMR = np.asarray(Image.open(os.path.join(IMG, 'omraden.png')).convert('L').resize((W, H), 0)) // 15; BERG = np.asarray(Image.open(os.path.join(IMG, 'terrang.png')).convert('RGB').resize((W, H), 1), float)[..., 1] / 255
D = edt(vatten) * VE - edt(~vatten) * VE; strand = lambda x, y, F=D: map_coordinates(F, [np.atleast_1d(np.asarray(y, float) / VE - .5), np.atleast_1d(np.asarray(x, float) / VE - .5)], order=1, mode='nearest')
karta = open(os.path.join(JS, 'karta.js'), encoding='utf8').read(); ID = re.findall(r"nr: \d+, id: '(\w+)'", karta); PASS = [tuple(map(int, p)) for p in re.findall(r'passage: \[(\d+), (\d+)\]', karta)]
START = tuple(map(int, re.search(r'start: \{ x: (\d+), y: (\d+)', karta).groups())); BRYGGA = [(int(x) + math.cos(float(v)) * 600, int(y) + math.sin(float(v)) * 600) for x, y, v in re.findall(r'\{ x: (\d+), y: (\d+), v: ([-\d.]+)', karta)]
langt = lambda P, Q, r: np.all([np.hypot(P[:, 0] - a, P[:, 1] - b) > r for a, b, *_ in Q], 0) if len(Q) else np.ones(len(P), bool); rng = np.random.default_rng(11)
def sprid(P, n, vikt=None):      # n punkter så långt från varandra som möjligt
    ut = [P[np.argmax(vikt if vikt is not None else strand(P[:, 0], P[:, 1]))]]
    while len(ut) < n: d = np.min([np.hypot(P[:, 0] - q[0], P[:, 1] - q[1]) for q in ut], 0); ut.append(P[np.argmax(d * (1 if vikt is None else vikt))])
    return ut
# ---------------- meteorerna: ett revir = en lista med platser som de faller på i tur och ordning ----------------
NEDSLAG = []; YTA = 40e6
for nr, o in enumerate(ID, 1):
    for minst in (430, 360, 300, 260):
        ys, xs = np.where((OMR == nr) & (D >= minst)); P = np.stack([(xs + .5) * VE, (ys + .5) * VE], 1); P = P[rng.permutation(len(P))][:9000]; P = P[(P[:, 0] > 1500) & (P[:, 1] > 1500) & (P[:, 0] < W * VE - 1500) & (P[:, 1] < H * VE - 1500)]; P = P[langt(P, PASS, 950) & langt(P, BRYGGA, 1000)]
        if len(P) > 400: break
    yta = ((OMR == nr) & vatten).sum() * VE * VE; n = int(np.clip(round(yta / YTA), 1, 4)); C = np.array(sprid(P, n))
    for _ in range(30): b = np.argmin([np.hypot(P[:, 0] - c[0], P[:, 1] - c[1]) for c in C], 0); C = np.array([P[b == k].mean(0) for k in range(n)])
    for k in range(n): Q = P[b == k]; m = min(9, max(4, int(len(Q) and 5 + yta / n / 9e6))); NEDSLAG.append([o, [[int(x), int(y)] for x, y in sprid(Q, m)]])
    print(o, 'minst', minst, 'revir', n, 'platser', [len(q[1]) for q in NEDSLAG if q[0] == o])
# ---------------- dinosaurierna: [sort, x1, y1, x2, y2, hur många]. De går fram och tillbaka mellan punkterna, som ligger längs stranden ----------------
# sort: hur långt in från vattnet stigen går, hur bred den är (halva), och hur lång den är. Allt i världsenheter, 39 = en meter
MATT = {'langhals': (190, 150, 1500), 'rex': (150, 105, 1300), 'trehorning': (130, 95, 900), 'plattodla': (130, 95, 900), 'hornkam': (135, 95, 1000)}
HJORD = {'ormbunkssjon': ['hornkam', 'langhals'], 'kottepalmsviken': ['trehorning', 'plattodla'], 'koltrasket': ['hornkam'], 'langhalsfloden': ['langhals', 'langhals', 'hornkam'], 'flygodlelagunen': ['hornkam', 'plattodla'], 'rodaklyftan': ['plattodla', 'rex'], 'kalklagunen': ['trehorning', 'langhals'], 'spinosaurusfloden': ['hornkam', 'rex', 'trehorning', 'langhals'],
    'tyrannosjon': ['rex', 'trehorning', 'rex', 'hornkam'], 'trilobitrevet': [], 'saltoknen': ['plattodla'], 'fiskodlebukten': ['langhals', 'hornkam'], 'vulkanhavet': ['rex', 'trehorning'], 'pansarhavet': [], 'kritahavet': ['trehorning', 'langhals'], 'megalodonhavet': ['hornkam'], 'meteorkratern': ['rex']}
ANTAL = {'langhals': 3, 'rex': 1, 'trehorning': 3, 'plattodla': 2, 'hornkam': 4}; STIGAR, HJORDAR = [], []; U_ = np.linspace(0, 1, 26); narm = edt(~vatten, return_distances=False, return_indices=True); OMRV = lambda x, y: OMR[narm[0][int(y / VE), int(x / VE)], narm[1][int(y / VE), int(x / VE)]]
for nr, o in enumerate(ID, 1):
    for i, sort in enumerate(HJORD[o]):
        inne, bred, langd = MATT[sort]; ys, xs = np.where((np.abs(-D - inne) < 24) & (BERG < .16)); P = np.stack([(xs + .5) * VE, (ys + .5) * VE], 1).astype(float); P = P[(P[:, 0] > 1800) & (P[:, 1] > 1800) & (P[:, 0] < W * VE - 1800) & (P[:, 1] < H * VE - 1800)]; P = np.array([p for p in P[rng.permutation(len(P))] if OMRV(*p) == nr][:3000]).reshape(-1, 2); P = P[langt(P, BRYGGA, 1150) & langt(P, PASS, 900)]; bast = None
        for L in (langd, langd * .8, langd * .62, langd * .48) if len(P) else ():
            for v in np.linspace(0, math.pi, 18, endpoint=False):
                Q = P[:, None] + np.stack([np.cos(v) * U_, np.sin(v) * U_], -1)[None] * L; d = -strand(Q[..., 0].ravel(), Q[..., 1].ravel()).reshape(Q.shape[:2]); b = strand(Q[..., 0].ravel(), Q[..., 1].ravel(), BERG).reshape(Q.shape[:2]); bra = (d.min(1) > bred * .92) & (b.max(1) < .22)
                for k in np.where(bra)[0]:
                    e = Q[k, -1]; mitt = Q[k, 13]
                    if HJORDAR and min(math.hypot(mitt[0] - (h[1] + h[3]) / 2, mitt[1] - (h[2] + h[4]) / 2) for h in HJORDAR) < 2600: continue
                    p = d[k].mean() + .35 * d[k].max() + .4 * abs(d[k][0] - d[k][-1]) - (400 if o == ID[0] and i == 0 and 1000 < math.hypot(mitt[0] - START[0], mitt[1] - START[1]) < 2500 else 0) + rng.random() * 60
                    if bast is None or p < bast[0]: bast = (p, P[k], e, L)
            if bast: break
        if not bast: print('   INGEN PLATS', o, sort); continue
        a, e = bast[1], bast[2]; HJORDAR.append([sort, *map(int, a), *map(int, e), ANTAL[sort]]); STIGAR.append([*map(int, a), *map(int, e), bred + (70 if sort == 'langhals' else 40)]); print('  ', o, HJORDAR[-1], 'längd', round(bast[3]), 'in från vattnet i snitt', round(bast[0]))
def skriv_in(fil, namn, x):      # byter ut raden som börjar med const NAMN =
    f = os.path.join(JS, fil); r = open(f, encoding='utf8').read().split('\n'); i = next(k for k, q in enumerate(r) if q.startswith('const ' + namn + ' = ')); r[i] = 'const ' + namn + ' = ' + json.dumps(x, separators=(',', ':')) + ';'; open(f, 'w', encoding='utf8').write('\n'.join(r))
skriv_in('twist.js', 'NEDSLAG', NEDSLAG); skriv_in('twist.js', 'HJORDAR', HJORDAR); skriv_in('natur.js', 'STIGAR', STIGAR)
if len(sys.argv) > 1:
    b = Image.fromarray(np.where(vatten[..., None], (70, 130, 160), (150, 160, 110)).astype(np.uint8)).resize((W // 2, H // 2)); d = ImageDraw.Draw(b); q = 1 / VE / 2
    for o, L in NEDSLAG:
        for x, y in L: d.ellipse([x * q - 14, y * q - 14, x * q + 14, y * q + 14], outline=(255, 90, 20), width=3)
    for (s, x1, y1, x2, y2, n), st in zip(HJORDAR, STIGAR): d.line([x1 * q, y1 * q, x2 * q, y2 * q], fill=(200, 30, 160), width=max(3, int(st[4] * 2 * q))); d.text((x1 * q, y1 * q), s, fill=(255, 255, 255))
    b.save(sys.argv[1])
