"""Ritar app-ikonen för Fiske: en abborre som hoppar ur vattnet."""
import math, os, random, sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops

FISK = sys.argv[1]
UT = sys.argv[2]
N = 1024
W = int(sys.argv[4]) if len(sys.argv) > 4 else N
H = int(sys.argv[5]) if len(sys.argv) > 5 else N
FX_EXTRA = int(sys.argv[6]) if len(sys.argv) > 6 else 0
random.seed(7)

def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

# Himmel och vatten
YTA = int(sys.argv[7]) if len(sys.argv) > 7 else 690
bg = Image.new('RGB', (W, H))
px = bg.load()
himmel_top, himmel_bot = (120, 196, 240), (214, 236, 250)
vatten_top, vatten_bot = (40, 130, 196), (14, 52, 104)
for y in range(H):
    if y < YTA:
        c = lerp(himmel_top, himmel_bot, (y / YTA) ** 1.3)
    else:
        c = lerp(vatten_top, vatten_bot, ((y - YTA) / (H - YTA)) ** 0.8)
    for x in range(W):
        px[x, y] = c
bg = bg.convert('RGBA')

# Sol-glöd uppe till höger
glod = Image.new('L', (W, H), 0)
ImageDraw.Draw(glod).ellipse((W - 404, 40, W - 44, 400), fill=150)
glod = glod.filter(ImageFilter.GaussianBlur(90))
bg = Image.composite(Image.new('RGBA', (W, H), (255, 250, 225, 255)), bg, glod)

# Ljusa vågstrimmor i vattnet
lager = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(lager)
for i in range(26):
    y = YTA + 18 + (i ** 1.35) * 4.2
    if y > H: break
    w = random.randint(60, 220) * (1 + (y - YTA) / 300)
    x = random.randint(-60, W)
    a = int(90 * (1 - (y - YTA) / (H - YTA)) + 20)
    d.rounded_rectangle((x, y, x + w, y + 3 + (y - YTA) / 90), radius=4, fill=(190, 228, 250, a))
bg = Image.alpha_composite(bg, lager.filter(ImageFilter.GaussianBlur(1.5)))

# Vattenytan: ljus kant
yta = Image.new('RGBA', (W, H), (0, 0, 0, 0))
ImageDraw.Draw(yta).rectangle((0, YTA - 3, W, YTA + 4), fill=(235, 248, 255, 200))
bg = Image.alpha_composite(bg, yta.filter(ImageFilter.GaussianBlur(2)))

# LAGER=<mapp>: spara bakgrunden och det som är framför den var för sig (Android-appens ikon, android/ikon.py)
LAGER = os.environ.get('LAGER')
if LAGER:
    bg.save(LAGER + '/bakgrund.png'); bg = Image.new('RGBA', (W, H), (0, 0, 0, 0))

# Fisken, roterad som i ett hopp
fisk = Image.open(FISK).convert('RGBA')
bb = fisk.getbbox(); fisk = fisk.crop(bb)
B = int(sys.argv[3]) if len(sys.argv) > 3 else 780
fisk = fisk.resize((B, int(fisk.height * B / fisk.width)), Image.LANCZOS)
import numpy as np
a = np.array(fisk); h, w = a.shape[:2]; pad = 60
ut = np.zeros((h + pad, w, 4), np.uint8)
for x in range(w):
    t = x / w - 0.5
    off = int(pad * (4 * t * t))
    ut[off:off + h, x] = a[:, x]
fisk = Image.fromarray(ut)
fisk = fisk.rotate(22, resample=Image.BICUBIC, expand=True)
al = np.array(fisk.split()[3]); ys, xs = np.nonzero(al > 40)
lagst = ys.max(); tx = int(xs[ys >= lagst - 3].mean())
fx = (W - fisk.width) // 2 + B // 20 + FX_EXTRA; fy = YTA - lagst + 45
CX = fx + tx
K = B / 780
# Ringar på vattnet där fisken hoppar upp
CY = YTA + 26
ring = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(ring)
for r, a, w in ((150 * K, 210, 9), (240 * K, 140, 7), (330 * K, 80, 5)):
    d.ellipse((CX - r, CY - r * 0.22, CX + r, CY + r * 0.22), outline=(230, 246, 255, a), width=w)
bg = Image.alpha_composite(bg, ring.filter(ImageFilter.GaussianBlur(1.2)))

# skugga
sk = Image.new('RGBA', (W, H), (0, 0, 0, 0))
alpha = fisk.split()[3].point(lambda v: v * 0.35)
sk.paste(Image.new('RGBA', fisk.size, (6, 30, 60, 255)), (fx + 14, fy + 22), alpha)
bg = Image.alpha_composite(bg, sk.filter(ImageFilter.GaussianBlur(14)))
fl = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fl.paste(fisk, (fx, fy), fisk)
# det som är under ytan syns svagt och blått
m = Image.new('L', (W, H), 255); ImageDraw.Draw(m).rectangle((0, YTA + 2, W, H), fill=70)
r_, g_, b_, a_ = fl.split()
fl = Image.merge('RGBA', (r_, g_, b_, ImageChops.multiply(a_, m)))
bg = Image.alpha_composite(bg, fl)

if LAGER: fl.save(LAGER + '/fisk.png')
# Stänk: en krona av vattenstrålar och droppar under stjärten
st = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(st)
def spets(x0, y0, vinkel, langd, bredd):
    v = math.radians(vinkel)
    tx, ty = x0 + math.sin(v) * langd, y0 - math.cos(v) * langd
    nx, ny = math.cos(v) * bredd, math.sin(v) * bredd
    d.polygon([(x0 - nx, y0 - ny), (x0 + nx, y0 + ny), (tx, ty)], fill=(232, 246, 255, 205))
    d.ellipse((tx - bredd * 0.55, ty - bredd * 0.9, tx + bredd * 0.55, ty + bredd * 0.4), fill=(232, 246, 255, 205))
for i in range(9):
    t = i / 8 - 0.5
    spets(CX + t * 190 * K, CY - 10 + abs(t) * 8, t * 100, (45 + (1 - abs(t) * 2) * 55 + random.randint(-12, 12)) * K, (8 + (1 - abs(t) * 2) * 4) * K)
# bas: en vit vulst längs ytan
d.ellipse((CX - 120 * K, CY - 30 * K, CX + 120 * K, CY + 6 * K), fill=(238, 249, 255, 240))
drop = []
for i in range(11):
    ang = random.uniform(-80, 80); r = random.uniform(120, 220) * K
    x = CX + math.sin(math.radians(ang)) * r * 0.9; y = CY - 20 - math.cos(math.radians(ang)) * r * 0.75
    rr = random.uniform(6, 13) * K; drop.append((x, y, rr))
    d.ellipse((x - rr, y - rr * 1.3, x + rr, y + rr), fill=(232, 246, 255, 230))
st = st.filter(ImageFilter.GaussianBlur(1.6))
skugg = Image.new('RGBA', (W, H), (0, 0, 0, 0))
skugg.paste(Image.new('RGBA', (W, H), (50, 120, 185, 255)), (0, 0), st.split()[3].point(lambda v: v * 0.6))
skugg = ImageChops.offset(skugg, 3, 6)
bg = Image.alpha_composite(bg, skugg.filter(ImageFilter.GaussianBlur(3)))
bg = Image.alpha_composite(bg, st)
hl = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(hl)
for x, y, rr in drop:
    d.ellipse((x - rr * 0.6, y - rr * 0.8, x - rr * 0.1, y - rr * 0.3), fill=(255, 255, 255, 255))
bg = Image.alpha_composite(bg, hl.filter(ImageFilter.GaussianBlur(0.8)))

if len(sys.argv) > 8:
    from PIL import ImageFont
    f = ImageFont.truetype('Nunito.ttf', int(sys.argv[9])); f.set_variation_by_name('Black')
    t = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
    x, y = 70, 70
    d.text((x + 4, y + 6), sys.argv[8], font=f, fill=(10, 30, 60, 90))
    t = t.filter(ImageFilter.GaussianBlur(4)); d = ImageDraw.Draw(t)
    d.text((x, y), sys.argv[8], font=f, fill=(20, 36, 61, 255))
    bg = Image.alpha_composite(bg, t)
if LAGER: bg.save(LAGER + '/framgrund.png')
else: bg.convert('RGB').save(UT)
