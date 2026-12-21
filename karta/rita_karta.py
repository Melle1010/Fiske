# Ritar världskartans land/vatten-mask till spelet (prototyp/img/karta.png).
# Vit = vatten, svart = land. 1 pixel i masken = 20 världsenheter (båten är 200 lång).
# Skissen med namn finns i projektfilerna karta/karta.png.
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 3200, 2200
random.seed(7); rng = np.random.default_rng(7)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

def blob(cx, cy, rx, ry, ang=0, wob=0.12, seed=0):
    r = random.Random(seed)
    dx, dy = xx - cx, yy - cy
    c, s = math.cos(ang), math.sin(ang)
    u = (dx*c + dy*s)/rx; v = (-dx*s + dy*c)/ry
    th = np.arctan2(v, u); d = np.sqrt(u*u + v*v)
    k = np.ones_like(th)
    for n in range(2, 7):
        k += r.uniform(-wob, wob) * np.cos(n*th + r.uniform(0, 6.28)) / (n/2)
    return d < k

water = np.zeros((H, W), bool)
LAKES = {
    "Hemsjön":     (700, 1560, 250, 190, 0.3, 1),
    "Skogstjärnen":(430, 930, 150, 120, 0.0, 2),
    "Storsjön":    (1380, 1220, 470, 300, -0.2, 3),
    "Långsjön":    (1300, 520, 560, 120, 0.12, 4),
    "Fjällsjön":   (560, 300, 230, 150, 0.4, 5),
    "Myrtjärnen":  (1500, 1890, 170, 110, 0.2, 6),
}
for i, (n, (cx, cy, rx, ry, a, sd)) in enumerate(LAKES.items()):
    water |= blob(cx, cy, rx, ry, a, 0.14, sd)

# Havet i öster: kustlinje som slingrar sig
coast = 2480 + 120*np.sin(yy/260) + 60*np.sin(yy/97 + 1) + 30*np.sin(yy/41)
water |= xx > coast

# Åar och älvar (tjocka linjer)
riv = Image.new("L", (W, H), 0); rd = ImageDraw.Draw(riv)
def river(pts, w):
    # mjuka till med lite slingor
    out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        L = math.hypot(x1-x0, y1-y0); n = max(2, int(L/25))
        nx, ny = -(y1-y0)/L, (x1-x0)/L
        for i in range(n):
            t = i/n; wig = math.sin(t*math.pi) * 35*math.sin(t*9 + x0)
            out.append((x0+(x1-x0)*t + nx*wig, y0+(y1-y0)*t + ny*wig))
    out.append(pts[-1])
    rd.line(out, fill=255, width=w, joint="curve")
    for p in out: rd.ellipse([p[0]-w/2, p[1]-w/2, p[0]+w/2, p[1]+w/2], fill=255)
    return out
RIVERS = {
    "Hembäcken":  ([(560, 1420), (480, 1200), (440, 1050)], 46),
    "Lillån":     ([(900, 1480), (1050, 1400), (1000, 1300)], 60),
    "Forsån":     ([(1250, 960), (1150, 800), (1250, 630)], 60),
    "Fjällbäcken":([(780, 420), (900, 470)], 50),
    "Kärrdiket":  ([(1450, 1490), (1470, 1650), (1480, 1790)], 40),
    "Storälven":  ([(1830, 1260), (2000, 1150), (2150, 1300), (2300, 1220), (2520, 1260)], 90),
}
rpaths = {k: river(*v) for k, v in RIVERS.items()}
water |= np.array(riv) > 128

# Öar (land) i Storsjön och skärgården
land_isl = np.zeros_like(water)
for i, (cx, cy, r) in enumerate([(1300, 1180, 70), (1500, 1300, 45), (1450, 1100, 30)]):
    land_isl |= blob(cx, cy, r, r*0.8, i, 0.2, 20+i)
R = random.Random(3)
for i in range(38):
    cx = R.uniform(2420, 2950); cy = R.uniform(150, 2050)
    r = R.uniform(20, 95) * (1.3 if cx < 2650 else 0.8)
    land_isl |= blob(cx, cy, r, r*R.uniform(0.5, 1), R.uniform(0, 3), 0.25, 40+i)
water &= ~land_isl
# håll älvens mynning öppen
water |= np.array(riv) > 128

# mjuka kanter
m = Image.fromarray((water*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))
water = np.array(m) > 128


# Masken i halv upplösning (1600 x 1100), 20 världsenheter per pixel
Image.fromarray((water*255).astype(np.uint8)).resize((W//2, H//2), Image.LANCZOS).point(lambda v: 255 if v > 127 else 0).convert("1").save(
    __import__("os").path.join(__import__("os").path.dirname(__file__), "..", "prototyp", "img", "karta.png"), optimize=True)
print("klar")
