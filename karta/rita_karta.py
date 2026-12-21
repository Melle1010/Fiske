# Ritar världskartan till spelet. Kör: python3 karta/rita_karta.py
#
# Utdata i prototyp/img/:
#   karta.png    1600x1100  land/vatten-mask (vit = vatten). 1 px = 20 världsenheter (båten är 200 lång).
#   terrang.png   800x550   R = skog, G = berg (0,5 = berghäll/fjäll, 1 = snö), B = myr          (1 px = 40 enheter)
#   vatten.png    800x550   R = vass, G = djup (0..1), B = salthalt (0 sjö, 1 hav)
#   nyans.png     800x550   vattnets färg på djupet per område (mjukt övertonad vid gränserna)
#   omraden.png   800x550   gråskala: områdets nummer (1..8) * 30, används av omraden.js
#
# Allt ritas i arbetsupplösning 3200x2200 (1 px = 10 världsenheter) och skalas ned.
# Skissen med namn finns i projektfilerna karta/karta.png; sjöarna ligger på samma ställen.
import math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "prototyp", "img")
W, H = 3200, 2200
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)


def blob(cx, cy, rx, ry, ang=0, wob=0.12, seed=0, n_max=9):
    """Ellips med slumpmässigt vågig kant."""
    r = random.Random(seed)
    x0, x1 = int(max(0, cx - 2.2 * max(rx, ry))), int(min(W, cx + 2.2 * max(rx, ry)))
    y0, y1 = int(max(0, cy - 2.2 * max(rx, ry))), int(min(H, cy + 2.2 * max(rx, ry)))
    out = np.zeros((H, W), bool)
    if x1 <= x0 or y1 <= y0:
        return out
    dx, dy = xx[y0:y1, x0:x1] - cx, yy[y0:y1, x0:x1] - cy
    c, s = math.cos(ang), math.sin(ang)
    u = (dx * c + dy * s) / rx
    v = (-dx * s + dy * c) / ry
    th = np.arctan2(v, u)
    d = np.sqrt(u * u + v * v)
    k = np.ones_like(th)
    for n in range(2, n_max):
        k += r.uniform(-wob, wob) * np.cos(n * th + r.uniform(0, 6.28)) / (n / 2)
    out[y0:y1, x0:x1] = d < k
    return out


def brus(skala, seed, oktaver=4):
    """Mjukt brus 0..1 (summa av uppskalade slumpgaller)."""
    rng = np.random.default_rng(seed)
    acc = np.zeros((H, W), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(oktaver):
        gw, gh = max(2, int(W / skala * 2 ** o)), max(2, int(H / skala * 2 ** o))
        g = (rng.random((gh, gw)) * 255).astype(np.uint8)
        acc += np.asarray(Image.fromarray(g).resize((W, H), Image.BICUBIC), np.float32) / 255 * amp
        tot += amp
        amp *= 0.5
    return acc / tot


def mjuk(f, r, ned=4):
    """Gaussisk suddning, gjord i låg upplösning (snabbt)."""
    sm = ndimage.zoom(f.astype(np.float32), 1 / ned, order=1)
    sm = ndimage.gaussian_filter(sm, r / ned)
    return np.asarray(Image.fromarray(sm).resize((W, H), Image.BILINEAR), np.float32)


# ------------------------------------------------------------------ sjöar
# namn: lista med (cx, cy, rx, ry, vinkel, seed) – flera bitar ger vikar och uddar
SJOAR = {
    "hemsjon": [(700, 1560, 250, 190, 0.3, 1), (560, 1650, 120, 80, -0.5, 11), (850, 1460, 110, 70, 0.6, 12)],
    "skogstjarnen": [(430, 930, 150, 120, 0.0, 2), (330, 980, 70, 55, 0.4, 21)],
    "storsjon": [(1380, 1220, 470, 300, -0.2, 3), (1080, 1330, 160, 110, 0.5, 31), (1640, 1050, 200, 120, -0.6, 32),
                 (1560, 1420, 170, 90, 0.3, 33), (1200, 1000, 120, 80, 0.2, 34)],
    "myrtjarnen": [(1500, 1890, 170, 110, 0.2, 6), (1600, 1950, 90, 60, -0.3, 61)],
    "langsjon": [(1300, 520, 560, 120, 0.12, 4), (1700, 600, 200, 80, 0.4, 41), (950, 430, 160, 70, -0.2, 42)],
    "fjallsjon": [(560, 300, 230, 150, 0.4, 5), (720, 360, 110, 70, 0.1, 51)],
}
WOB = {"storsjon": 0.2, "langsjon": 0.18, "fjallsjon": 0.22, "myrtjarnen": 0.25}
sjo = {}
for namn, delar in SJOAR.items():
    m = np.zeros((H, W), bool)
    for (cx, cy, rx, ry, a, sd) in delar:
        m |= blob(cx, cy, rx, ry, a, WOB.get(namn, 0.15), sd)
    sjo[namn] = m
water = np.zeros((H, W), bool)
for m in sjo.values():
    water |= m

# ------------------------------------------------------------------ havet: kust med fjordar
kust = 2480 + 120 * np.sin(yy / 260) + 60 * np.sin(yy / 97 + 1) + 30 * np.sin(yy / 41) + (brus(300, 5, 3) - .5) * 120
hav = xx > kust
# fjordar som skär in i land
for (cx, cy, rx, ry, a, sd) in [(2380, 1240, 170, 55, 0.25, 71), (2330, 700, 190, 45, -0.3, 72), (2360, 1900, 160, 50, 0.4, 73),
                                 (2420, 300, 140, 50, 0.1, 74)]:
    hav |= blob(cx, cy, rx, ry, a, 0.2, sd)
water |= hav

# ------------------------------------------------------------------ åar
riv = Image.new("L", (W, H), 0)
rd = ImageDraw.Draw(riv)


def river(pts, w):
    out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, y1 - y0)
        n = max(2, int(L / 25))
        nx, ny = -(y1 - y0) / L, (x1 - x0) / L
        for i in range(n):
            t = i / n
            wig = math.sin(t * math.pi) * 35 * math.sin(t * 9 + x0)
            out.append((x0 + (x1 - x0) * t + nx * wig, y0 + (y1 - y0) * t + ny * wig))
    out.append(pts[-1])
    rd.line(out, fill=255, width=w, joint="curve")
    for p in out:
        rd.ellipse([p[0] - w / 2, p[1] - w / 2, p[0] + w / 2, p[1] + w / 2], fill=255)


for pts, w in [
    ([(560, 1420), (480, 1200), (440, 1050)], 46),          # Hembäcken
    ([(900, 1480), (1050, 1400), (1000, 1300)], 60),        # Lillån
    ([(1250, 960), (1150, 800), (1250, 630)], 60),          # Forsån
    ([(780, 420), (900, 470)], 50),                         # Fjällbäcken
    ([(1450, 1490), (1470, 1650), (1480, 1790)], 40),       # Kärrdiket
    ([(1830, 1260), (2000, 1150), (2150, 1300), (2300, 1220), (2520, 1260)], 90),  # Storälven
]:
    river(pts, w)
rivm = np.asarray(riv) > 128
water |= rivm

# ------------------------------------------------------------------ öar
R = random.Random(3)
oar = np.zeros((H, W), bool)
oberg = np.zeros((H, W), bool)          # kala klippöar
SJO_OAR = [  # (cx, cy, r, seed)
    (760, 1560, 38, 201), (640, 1500, 16, 202),                                   # Hemsjön
    (430, 900, 22, 203),                                                          # Skogstjärnen
    (1300, 1180, 75, 204), (1500, 1300, 48, 205), (1450, 1100, 32, 206), (1180, 1290, 28, 207),
    (1620, 1180, 22, 208), (1390, 1340, 18, 209), (1700, 1020, 30, 210), (1250, 1080, 14, 211),  # Storsjön
    (1100, 520, 30, 212), (1420, 540, 22, 213), (1640, 580, 18, 214), (1250, 490, 12, 215),  # Långsjön
    (520, 280, 34, 216), (620, 340, 16, 217), (450, 330, 12, 218),                         # Fjällsjön
    (1520, 1880, 20, 219),                                                        # Myrtjärnen
]
for cx, cy, r, sd in SJO_OAR:
    oar |= blob(cx, cy, r, r * 0.8, sd, 0.25, sd)
# skärgården: täta öar och kobbar nära kusten
for i in range(150):
    cy = R.uniform(80, 2120)
    k0 = 2480 + 120 * math.sin(cy / 260) + 60 * math.sin(cy / 97 + 1)
    cx = R.uniform(k0 - 60, 2790)
    r = R.uniform(8, 26) if R.random() < .55 else R.uniform(26, 85)
    m = blob(cx, cy, r, r * R.uniform(0.45, 1), R.uniform(0, 3), 0.3, 300 + i)
    oar |= m
    if r < 30:
        oberg |= m
# havet: få, glesa öar och skär längre ut
for i in range(18):
    cx, cy = R.uniform(2850, 3060), R.uniform(150, 2050)
    r = R.uniform(10, 60)
    m = blob(cx, cy, r, r * R.uniform(0.5, 1), R.uniform(0, 3), 0.3, 500 + i)
    oar |= m
    oberg |= m
water &= ~oar
water |= rivm                                       # håll åarna öppna
water |= ndimage.binary_dilation(rivm, iterations=2) & hav  # och älvens mynning

# mjuka kanter
water = mjuk(water, 4, ned=2) > .5

# ------------------------------------------------------------------ farbarhet: allt vatten båten inte når blir land
fri = ndimage.binary_erosion(water, iterations=9)  # båtens bredd + marginal (90 enheter)
lab, n = ndimage.label(fri)
start = lab[1560, 700]
nar = ndimage.binary_dilation(lab == start, iterations=10) & water
lab2, n2 = ndimage.label(water)
for i in range(1, n2 + 1):
    c = lab2 == i
    if not (c & nar).any():
        water &= ~c                          # isolerade pölar
for namn, m in sjo.items():
    yx = np.argwhere(m & ~oar)
    cy, cx = yx[len(yx) // 2]
    assert (m & nar).sum() > 0.5 * (m & water).sum(), "sjön går inte att nå: " + namn

# ------------------------------------------------------------------ områden
# 1 hemsjon 2 skogstjarnen 3 storsjon 4 myrtjarnen 5 langsjon 6 fjallsjon 7 skargarden 8 havet
NR = {"hemsjon": 1, "skogstjarnen": 2, "storsjon": 3, "myrtjarnen": 4, "langsjon": 5, "fjallsjon": 6}
fro = np.zeros((H, W), np.uint8)
for namn, m in sjo.items():
    fro[m & water] = NR[namn]
skargrans = 2790 + 50 * np.sin(yy / 180) + (brus(200, 9, 2) - .5) * 80
fro[hav & water & (xx < skargrans)] = 7
fro[hav & water & (xx >= skargrans)] = 8
# allt annat (åar, land) får närmaste område
_, idx = ndimage.distance_transform_edt(fro[::2, ::2] == 0, return_indices=True)
omr = fro[::2, ::2][idx[0], idx[1]]
omr = np.kron(omr, np.ones((2, 2), np.uint8))[:H, :W]

# ------------------------------------------------------------------ terräng på land
avst_vatten = ndimage.distance_transform_edt(~water[::2, ::2]) * 2       # px till vatten (på land)
avst_vatten = np.kron(avst_vatten, np.ones((2, 2)))[:H, :W].astype(np.float32)
avst_land = ndimage.distance_transform_edt(water[::2, ::2]) * 2          # px till land (i vatten)
avst_land = np.kron(avst_land, np.ones((2, 2)))[:H, :W].astype(np.float32)

n1 = brus(260, 21)
n2 = brus(90, 22)
# skog: stora skogspartier + spridda dungar
skog = np.zeros((H, W), np.float32)
for i in range(40):
    m = blob(R.uniform(80, 2450), R.uniform(600, 2180), R.uniform(80, 260), R.uniform(60, 180), R.uniform(0, 3), 0.3, 700 + i)
    skog = np.maximum(skog, m.astype(np.float32))
skog = np.maximum(skog, np.clip((n1 - .55) * 4, 0, 1))
skog = np.maximum(skog, np.clip((n2 - .62) * 5, 0, 1) * .8)
skog *= np.clip((avst_vatten - 10) / 25, 0, 1)                 # inte ända ner i strandkanten

# fjäll och snö i nordväst
fh = (yy + 0.35 * xx + 60 * np.sin(xx / 90) + (n2 - .5) * 120)
berg = np.clip((760 - fh) / 120, 0, 1) * .5 + np.clip((400 - fh) / 80, 0, 1) * .5
skog *= np.clip((fh - 640) / 160, 0, 1) * .75 + .25 * np.clip((fh - 560) / 80, 0, 1)   # glesare fjällbjörk högre upp
# berghällar längs havskusten och på skärgårdens öar
kustklippa = (xx > 2250) & hav.__invert__() & (avst_vatten < 10 + np.clip(n1 - .35, 0, 1) * 160)
berg = np.maximum(berg, kustklippa * .5)
berg = np.maximum(berg, (oberg & ~water) * .55)
berg = np.maximum(berg, ((xx > 2300) & oar & ~water) * np.clip((avst_vatten < 12 + n2 * 30) * 1.0, 0, 1) * .5)
# små hällar här och var inne i landet
berg = np.maximum(berg, np.clip((brus(70, 23) - .72) * 6, 0, 1) * .45 * (xx < 2300))
skog *= np.where(kustklippa, .35, 1)

# myr runt Myrtjärnen och några mindre myrar
myr = blob(1520, 1900, 360, 240, 0.2, 0.25, 77).astype(np.float32)
for (cx, cy, rx, ry, sd) in [(250, 1300, 120, 80, 78), (1950, 1700, 150, 90, 79), (980, 2000, 130, 70, 80), (1900, 850, 110, 70, 81)]:
    myr = np.maximum(myr, blob(cx, cy, rx, ry, sd, 0.3, sd).astype(np.float32))
skog *= 1 - myr * .85
berg *= 1 - myr

# ------------------------------------------------------------------ vatten: djup, vass, salt
MAXD = {1: .55, 2: .45, 3: .9, 4: .22, 5: .8, 6: 1.0, 7: .6, 8: 1.0}
SKALA = {1: 80, 2: 60, 3: 140, 4: 60, 5: 90, 6: 70, 7: 70, 8: 160}
maxd = np.array([0] + [MAXD[i] for i in range(1, 9)], np.float32)[omr]
skala = np.array([0] + [SKALA[i] for i in range(1, 9)], np.float32)[omr]
djup = maxd * (1 - np.exp(-avst_land / skala))
djup *= np.where(rivm & ~hav, .45, 1)
djup *= .75 + .5 * brus(120, 31, 3)
# grund och sandbankar
for (cx, cy, r, sd) in [(1450, 1180, 60, 901), (1150, 1200, 40, 902), (1340, 560, 40, 903), (2650, 900, 70, 904),
                        (2700, 1550, 60, 905), (2950, 1300, 80, 906), (730, 1620, 35, 907)]:
    g = mjuk(blob(cx, cy, r, r * .7, sd, .3, sd), 15)
    djup *= 1 - g * .8
djup = np.clip(mjuk(djup, 6), 0, 1) * water

VASS = {1: .9, 2: .6, 3: .5, 4: 1.0, 5: .25, 6: 0, 7: .35, 8: 0}
vmax = np.array([0] + [VASS[i] for i in range(1, 9)], np.float32)[omr]
band = np.clip(1.3 - np.abs(avst_land - 13) / 10, 0, 1)
flack = np.clip((brus(90, 41, 3) - .5) * 6, 0, 1)
vass = band * flack * vmax * water * (1 - berg)
vass = np.clip(mjuk(vass, 3, ned=2) * 1.3, 0, 1)

salt = mjuk((omr >= 7).astype(np.float32), 30)

# vattnets nyans per område (djupt vatten), mjuka övergångar vid gränserna. Samma färger som NYANS i prototyp/karta.js.
NYANS = {1: (13, 69, 110), 2: (16, 58, 44), 3: (10, 48, 125), 4: (44, 34, 14), 5: (8, 84, 92), 6: (4, 100, 130),
         7: (38, 74, 60), 8: (6, 30, 78)}
nyans = [mjuk(np.array([0] + [NYANS[i][k] for i in range(1, 9)], np.float32)[omr] / 255, 22) for k in range(3)]

# ------------------------------------------------------------------ spara


def ned(f, w, h, mode=Image.BILINEAR):
    return np.asarray(Image.fromarray(np.clip(f * 255, 0, 255).astype(np.uint8)).resize((w, h), mode))


Image.fromarray((water * 255).astype(np.uint8)).resize((W // 2, H // 2), Image.LANCZOS).point(
    lambda v: 255 if v > 127 else 0).convert("1").save(os.path.join(UT, "karta.png"), optimize=True)
w4, h4 = W // 4, H // 4
Image.fromarray(np.dstack([ned(skog, w4, h4), ned(berg, w4, h4), ned(myr, w4, h4)])).save(os.path.join(UT, "terrang.png"), optimize=True)
Image.fromarray(np.dstack([ned(vass, w4, h4), ned(djup, w4, h4), ned(salt, w4, h4)])).save(os.path.join(UT, "vatten.png"), optimize=True)
Image.fromarray(np.dstack([ned(c, w4, h4) for c in nyans])).save(os.path.join(UT, "nyans.png"), optimize=True)
Image.fromarray((omr * 30).astype(np.uint8)).resize((w4, h4), Image.NEAREST).save(os.path.join(UT, "omraden.png"), optimize=True)

# förhandsvisning (enkla färger) för att se helheten
fv = np.zeros((H, W, 3), np.float32)
fv[:] = (140, 190, 110)
fv = fv * (1 - skog[..., None] * .5) + np.array([40, 90, 45]) * skog[..., None] * .5
fv = fv * (1 - np.clip(berg * 2, 0, 1)[..., None]) + np.array([150, 148, 140]) * np.clip(berg * 2, 0, 1)[..., None]
sno = np.clip((berg - .6) * 4, 0, 1)[..., None]
fv = fv * (1 - sno) + 245 * sno
fv = fv * (1 - myr[..., None] * .8) + np.array([170, 160, 100]) * myr[..., None] * .8
wc = np.array([150, 210, 235]) * (1 - djup[..., None]) + np.array([30, 80, 150]) * djup[..., None]
wc = wc * (1 - vass[..., None] * .7) + np.array([150, 170, 80]) * vass[..., None] * .7
fv[water] = wc[water]
Image.fromarray(fv.astype(np.uint8)).resize((1600, 1100)).save("/tmp/karta-forhandsvisning.jpg", quality=85)
print("klar")
