# Ritar en realistisk båt sedd rakt uppifrån (fören åt höger).
# Metod: allt byggs som en höjdkarta + färg/glans per material, och belyses sedan
# med normaler, skuggor som kastas av höjdkartan, ambient ocklusion och glansljus.
# Kör:  python3 rita_bat.py [utmapp]      -> bat-realistisk.png (genomskinlig bakgrund)
import sys, os
import numpy as np
from scipy import ndimage as ndi
from PIL import Image

UT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
P = 6                    # pixlar per cm vid rendering (skalas sedan ned 2x för kantutjämning)
X0, X1, Y0, Y1 = -272, 238, -100, 100
W, H = (X1 - X0) * P, (Y1 - Y0) * P
xs = (X0 + (np.arange(W) + .5) / P).astype(np.float32)
ys = (Y0 + (np.arange(H) + .5) / P).astype(np.float32)
X, Y = np.meshgrid(xs, ys)

def rng(s): return np.random.default_rng(s)

def brus(cx, cy, seed):
    """Värdebrus med cellstorlek cx*cy cm (olika = strimmigt)."""
    gw, gh = int((X1 - X0) / cx) + 3, int((Y1 - Y0) / cy) + 3
    g = rng(seed).random((gh, gw)).astype(np.float32)
    z = ndi.zoom(g, (H / gh, W / gw), order=3)
    return z[:H, :W]

def fbm(cx, cy, seed, okt=4):
    s, a, n = 0, .5, 0
    for i in range(okt):
        s = s + a * brus(cx / 2 ** i, cy / 2 ** i, seed + i); n += a; a *= .5
    return s / n

def ss(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

def srgb(*c): return (np.array(c, np.float32) / 255) ** 2.2

def edt(m): return ndi.distance_transform_edt(m).astype(np.float32) / P

# ------------------------------------------------------------------ lager
Hg = np.full((H, W), -1e4, np.float32)         # höjd (cm)
A = np.zeros((H, W, 3), np.float32)            # färg (linjär)
KS = np.zeros((H, W), np.float32)              # glansstyrka
SH = np.ones((H, W), np.float32)               # glansexponent
F0 = np.zeros((H, W), np.float32)              # himmelsreflex (lack, plast, metall)
ALFA = np.zeros((H, W), bool)
BT = np.full((H, W), -1e4, np.float32)         # undersida (för föremål som ligger på något, t.ex. spön)

def lagg(mask, h, farg, ks=.1, sh=10, f0=.02, alltid=False, tj=None):
    h = np.broadcast_to(h, Hg.shape)
    m = mask & (alltid | (h > Hg))
    Hg[m] = h[m]
    BT[m] = -1e4 if tj is None else (h[m] - tj)
    f = np.asarray(farg, np.float32)
    A[m] = f[m] if f.ndim == 3 else f
    for arr, v in ((KS, ks), (SH, sh), (F0, f0)):
        v = np.broadcast_to(np.asarray(v, np.float32), Hg.shape); arr[m] = v[m]
    return m

def kapsel(ax, ay, bx, by):
    """Avstånd (cm) till sträckan a-b, och position t längs den."""
    dx, dy = bx - ax, by - ay
    t = np.clip(((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy), 0, 1)
    return np.hypot(X - ax - t * dx, Y - ay - t * dy), t

def rundad_rekt(x0, x1, y0, y1, r):
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    qx = np.abs(X - cx) - ((x1 - x0) / 2 - r); qy = np.abs(Y - cy) - ((y1 - y0) / 2 - r)
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r   # <0 inuti

def mix(a, b, t): return a + (b - a) * t[..., None]

# ------------------------------------------------------------------ skrovet
def halvbredd(x):
    x = np.asarray(x, np.float32)
    bak = 85 - (-40 - x) ** 2 * 7 / 25600
    t = np.clip((x + 40) / 260, 0, 1)
    fram = 85 * np.clip(1 - t ** 2.15, 0, 1) ** .62
    return np.where(x < -40, bak, fram)

skrov0 = (np.abs(Y) < halvbredd(X)) & (X > -202) & (X < 222)
r = 11
skrov = edt(~(edt(skrov0) > r)) < r                  # öppning: rundar aktern och fören
din = edt(skrov)                                    # cm in från relingens ytterkant
ALFA |= skrov

slitage = fbm(30, 30, 11)
fin = brus(.7, .7, 12)
vit = srgb(240, 242, 241)[None, None] * (0.94 + .06 * slitage[..., None]) * (0.985 + .015 * fin[..., None])

# skyddslist (mörkblå gummilist längs ytterkanten)
m = skrov & (din < 2.6)
lagg(m, 56 + 3.2 * np.sqrt(np.clip(1 - ((din - 1.3) / 1.3) ** 2, 0, 1)), srgb(22, 42, 70), .25, 25, .03)
# relingskåpa (vit glasfiber)
m = skrov & (din >= 2.6) & (din < 8.5)
lagg(m, 59.5 + 2.6 * np.sqrt(np.clip(1 - ((din - 5.55) / 2.95) ** 2, 0, 1)), vit, .45, 70, .05, alltid=True)
# innerväggen ned mot durken
s = np.clip((din - 8.5) / 9, 0, 1)
m = skrov & (din >= 8.5)
lagg(m, 16 + 46 * (1 - s) ** 2.2, vit * .93, .3, 40, .04, alltid=True)

# durk: plankor på längden med springor
plank_b = 9.0
pi = np.floor((Y + plank_b / 2) / plank_b)
py = (Y + plank_b / 2) - pi * plank_b
pton = rng(3).random(40)[(pi.astype(int) + 20) % 40]
korn = fbm(60, .9, 20)
ring = np.sin((Y * 1.7 + fbm(25, 4, 30) * 9 + pi * 3.1) * 2.2) * .5 + .5
fa = mix(srgb(112, 82, 56)[None, None] * np.ones((H, W, 1), np.float32), srgb(168, 128, 88), np.clip(.3 + .3 * korn + .18 * ring + .22 * pton, 0, 1))
fa *= (0.8 + .2 * fbm(80, 80, 33))[..., None]
fa *= (1 - .25 * ss(26, 15, din))[..., None]                             # smuts längs väggarna                          # nött, smutsigt
spring = (py < .7) | (py > plank_b - .5)
hplank = 16.4 + .6 * ss(.4, 1.6, py) * ss(.4, 1.6, plank_b - py)
m = skrov & (din >= 15)
lagg(m & ~spring, hplank + .15 * korn, fa, .12, 14, .015)
lagg(m & spring, np.float32(15.2), fa * .45, 0, 1, 0, alltid=True)

# vattenpöl i aktern
pol = (fbm(18, 18, 44) + ss(48, 0, np.hypot((X + 128) * .9, Y - 52)) * .6) > .95
pol &= skrov & (din > 16)
Hg[pol] = np.maximum(Hg[pol], 16.9)
A[pol] *= .55; KS[pol] = 1.2; SH[pol] = 300; F0[pol] = .09

# ------------------------------------------------------------------ toftar och bänkar (teak)
def bank(x0, x1, h, seed, slats=3):
    m = skrov & (X > x0) & (X < x1) & (din > 7)
    k = np.minimum(np.minimum(X - x0, x1 - X), din - 7)
    bredd = (x1 - x0) / slats
    lx = (X - x0) % bredd; li = np.floor((X - x0) / bredd)
    lk = np.minimum(lx, bredd - lx)
    korn = fbm(.8, 45, seed)
    st = np.sin((X * 2.1 + fbm(5, 30, seed + 5) * 7 + li * 2) * 1.6) * .5 + .5
    ton = rng(seed).random(9)[li.astype(int) % 9]
    f = mix(srgb(128, 84, 48)[None, None] * np.ones((H, W, 1), np.float32), srgb(176, 126, 78), np.clip(.4 * korn + .3 * st + .3 * ton, 0, 1))
    f *= (0.85 + .15 * fbm(30, 30, seed + 9))[..., None]
    hh = h - 2.2 + 2.2 * np.sqrt(np.clip(np.minimum(k, lk + .3) / 1.4, 0, 1)) + .12 * korn
    g = (lk < .35) & (k > .5)
    lagg(m & ~g, hh, f, .35, 35, .03, tj=3.5)
    lagg(m & g, np.float32(h - 2), f * .3, 0, 1, 0, tj=1.5)
    # skugglist under bänken mot väggen (ger djup)
    return m

bank(-190, -140, 44, 50, 3)
bank(-8, 18, 44, 60, 2)
bank(88, 106, 44, 70, 2)

# akterspegel/överkant bak
m = skrov & (X < -190) & (din >= 8.5)
lagg(m, 58 + 3 * np.sqrt(np.clip((X + 202) / 4, 0, 1)) * np.sqrt(np.clip((-188 - X) / 3, 0, 1)), vit, .45, 70, .05)

# ------------------------------------------------------------------ fördäck med halkskydd
xb = 128 + .004 * Y ** 2
e = X - xb
m = skrov & (e > 0) & (din >= 8.5)
dh = 59.5 + .03 * np.clip(X - 128, 0, None)
kant = 3 * np.sqrt(np.clip(e / 3, 0, 1))
halk = (din > 14) & (e > 7) & (X < 214) & (np.abs(Y) < halvbredd(X) - 14)
romb = (np.sin((X + Y) * 2.4) * np.sin((X - Y) * 2.4) > .2) & halk
lagg(m, dh - 3 + kant + .35 * romb, vit * np.where(halk, .95, 1)[..., None], np.where(halk, .2, .45), np.where(halk, 20, 70), .04, alltid=True)
# nedsänkt kant runt halkskyddet
ram = halk & ~((din > 15) & (e > 8) & (np.abs(Y) < halvbredd(X) - 15) & (X < 213))
Hg[ram] -= .5

# pollare (metall) och lanterna i fören
d, t = kapsel(195, 0, 209, 0)
fot = rundad_rekt(198, 206, -2.2, 2.2, 1.5) < 0
lagg(skrov & fot, np.float32(63.2), srgb(170, 172, 175), .9, 90, .5)
lagg(d < 1.6, 64.5 + np.sqrt(np.clip(1.6 ** 2 - d ** 2, 0, None)) * .9, srgb(190, 192, 196), 1.1, 120, .6)
ld = np.hypot(X - 214.5, Y)
lagg(ld < 3, 63 + 1.8 * np.sqrt(np.clip(1 - (ld / 3) ** 2, 0, 1)), np.where((Y < 0)[..., None], srgb(200, 30, 30), srgb(30, 170, 60)), .9, 120, .3)

# rep: från pollaren till en ringlad hög på däcket
cx, cy = 168, 19
rr, th = np.hypot(X - cx, Y - cy), np.arctan2(Y - cy, X - cx)
tub = 1.25
dist = np.full((H, W), 99, np.float32)
for k in range(7):
    rs = 3.5 + (th + np.pi + k * 2 * np.pi) / (2 * np.pi) * 2.6
    dist = np.minimum(dist, np.abs(rr - rs))
repm = (dist < tub) & (rr < 3.5 + 7 * 2.6) & (rr > 2)
reptext = .75 + .25 * np.sin((th * rr) * 3.5 + rr * 1.2)
repfarg = srgb(214, 200, 168)[None, None] * reptext[..., None]
lagg(repm & skrov, 62.5 + .5 * (3.5 + 7 * 2.6 - rr) / 18 + np.sqrt(np.clip(tub ** 2 - dist ** 2, 0, None)), repfarg, .08, 8, 0)
d, t = kapsel(200, 1.5, 184, 14)
tw = .75 + .25 * np.sin(t * 60)
lagg((d < 1.2) & skrov, 64 + np.sqrt(np.clip(1.44 - d ** 2, 0, None)) - t * 1.0, srgb(214, 200, 168)[None, None] * tw[..., None], .08, 8, 0)

# ------------------------------------------------------------------ åror, årtullar
def ara(ax, ay, bx, by, bladfarg):
    d, t = kapsel(ax, ay, bx, by)
    rad = 2.0
    trakorn = fbm(1, 1, 80)
    lagg((d < rad) & (t < .78), 46 + np.sqrt(np.clip(rad ** 2 - d ** 2, 0, None)), srgb(198, 156, 104)[None, None] * (.85 + .15 * trakorn)[..., None], .7, 80, .06, tj=4)
    # blad
    bl = (t > .74)
    bb = 1.7 + 5.2 * ss(.74, .82, t) * (1 - .15 * ss(.95, 1, t))
    nos = (t > .995) & (d > 0)
    m = bl & (d < bb) & ~nos
    lagg(m, 46.8 + .6 * (1 - d / 6.9) + .9 * ss(.74, .8, t) * (1 - ss(.8, .9, t)), np.where((t > .86)[..., None], bladfarg, srgb(198, 156, 104)), .55, 60, .05, tj=2)
    # handtag
    lagg((d < 1.8) & (t < .06), 47.6 + np.sqrt(np.clip(3.24 - d ** 2, 0, None)), srgb(120, 80, 45), .3, 30, .03, tj=4)

ara(-120, 62, 122, 40, srgb(40, 90, 70))
ara(-120, -62, 122, -40, srgb(40, 90, 70))
for sgn in (1, -1):
    ox, oy = 4, sgn * (halvbredd(4) - 5.3)
    d = np.hypot(X - ox, Y - oy)
    lagg((d < 2.6) & (d > 1.1), 64.5 + .6 * np.sqrt(np.clip(1 - ((d - 1.85) / .75) ** 2, 0, 1)), srgb(160, 164, 168), 1.2, 110, .6)
    lagg(rundad_rekt(-.5, 8.5, oy - 1.3, oy + 1.3, .8) < 0, np.float32(62.8), srgb(130, 134, 138), 1, 90, .5)

# ------------------------------------------------------------------ fiskespön, rulle, betesask
def spo(ax, ay, bx, by, blankfarg, seed):
    d, t = kapsel(ax, ay, bx, by)
    rad = 1.25 - .75 * t
    lagg((d < rad) & (t > .16), 47 + np.sqrt(np.clip(rad ** 2 - d ** 2, 0, None)), blankfarg, 1.0, 120, .12, tj=2.5)
    kork = (np.sin(t * 900) * .5 + .5) * .15 + .85 * (.8 + .2 * brus(.6, .6, seed))
    lagg((d < 1.75) & (t <= .16), 47.5 + np.sqrt(np.clip(1.75 ** 2 - d ** 2, 0, None)), srgb(186, 146, 104)[None, None] * kork[..., None], .1, 10, 0, tj=3.5)
    # öglor
    L = np.hypot(bx - ax, by - ay)
    for tt in (.35, .52, .67, .8, .9, .97):
        gx, gy = ax + (bx - ax) * tt, ay + (by - ay) * tt
        g = np.hypot(X - gx, Y - gy)
        lagg((g < 1.3 - .5 * tt) & (g > .7 - .3 * tt), np.float32(49.2), srgb(200, 200, 205), 1.3, 140, .6, tj=1)
    # rulle
    rx, ry = ax + (bx - ax) * .21, ay + (by - ay) * .21
    ux, uy = (bx - ax) / L, (by - ay) / L
    qx, qy = (X - rx) * ux + (Y - ry) * uy, -(X - rx) * uy + (Y - ry) * ux
    hus = rundad_rekt(-3.2, 3.2, -3, 3, 2.2)
    hus = np.hypot(np.maximum(np.abs(qx) - 1.6, 0), np.maximum(np.abs(qy - 2.5) - 1.4, 0)) - 2.2
    lagg(hus < 0, 50.5 + 2.2 * np.sqrt(np.clip(-hus / 2.2, 0, 1)), srgb(40, 42, 46), .9, 90, .25, tj=6)
    spole = np.hypot(qx - .4, qy - 2.6)
    lagg(spole < 2.3, 53.5 + .8 * np.sqrt(np.clip(1 - (spole / 2.3) ** 2, 0, 1)), srgb(185, 160, 90), 1.2, 120, .45, tj=6)
    lagg(np.hypot(qx - 3, qy + 2.2) < 1, np.float32(51.5), srgb(30, 30, 32), .5, 40, .1, tj=2)

spo(-128, 14, 126, -12, srgb(25, 32, 40), 91)
spo(-128, 24, 124, 4, srgb(120, 22, 26), 92)

ask = rundad_rekt(30, 58, -38, -18, 2.4)
kk = np.clip(-ask / 1.8, 0, 1) ** .5
grn = srgb(52, 108, 68)[None, None] * (.95 + .05 * fin[..., None])
lagg(ask < 0, 28 + 2 * kk, grn, .45, 50, .05)
lagg((np.abs(ask + 2.6) < .25), np.float32(29.6), grn * .5, .1, 10, 0, alltid=True)
d, _ = kapsel(37, -28, 51, -28)
lagg(d < 1.5, 30.5 + np.sqrt(np.clip(2.25 - d ** 2, 0, None)), grn * .9, .5, 60, .05)
for lx in (33, 55):
    lagg(rundad_rekt(lx - 1.2, lx + 1.2, -19.2, -17.4, .4) < 0, np.float32(30.2), srgb(180, 182, 186), 1, 100, .4)

# ------------------------------------------------------------------ bensintank och slang
tank = rundad_rekt(-137, -109, 24, 57, 4.5)
tk = np.clip(-tank / 3.5, 0, 1) ** .5
rodp = srgb(196, 36, 28)[None, None] * (.93 + .07 * fbm(10, 10, 120)[..., None])
lagg(tank < 0, 32 + 6 * tk, rodp, .55, 45, .06)
spar = (np.abs(rundad_rekt(-131, -115, 30, 50, 3)) < .35)
Hg[spar & (tank < -3)] -= .6
d = np.hypot(X + 130, Y - 51)
lagg(d < 3.2, 40 + .8 * np.sqrt(np.clip(1 - (d / 3.2) ** 2, 0, 1)) - .5 * (np.sin(np.arctan2(Y - 51, X + 130) * 12) > 0), srgb(30, 30, 30), .4, 40, .05)
d = np.hypot(X + 116, Y - 30)
lagg(d < 2.2, np.float32(38.6), srgb(230, 230, 225), .9, 120, .2)
lagg(d < 1.6, np.float32(38.7), srgb(240, 200, 40), .9, 120, .2)

pts = np.array([(-123, 24), (-128, 18), (-138, 13), (-160, 11), (-180, 9), (-196, 6), (-206, 4)], np.float32)
sl = np.full((H, W), 99, np.float32)
for (ax, ay), (bx, by) in zip(pts[:-1], pts[1:]):
    d, _ = kapsel(ax, ay, bx, by); sl = np.minimum(sl, d)
underlag = ndi.maximum_filter(np.where(skrov | (X < -200), Hg, -1e4), size=int(3 * P))
lagg((sl < 1.1) & (underlag > -100), underlag + .4 + np.sqrt(np.clip(1.21 - sl ** 2, 0, None)), srgb(28, 28, 30), .5, 50, .05)

# ------------------------------------------------------------------ utombordsmotor
fasthallning = rundad_rekt(-210, -196, -8, 8, 2)
lagg(fasthallning < 0, 63 + 1.5 * np.clip(-fasthallning / 2, 0, 1), srgb(70, 74, 78), .7, 60, .2, alltid=False)
ALFA |= fasthallning < 0
for sy in (-5, 5):
    d, _ = kapsel(-201, sy - 2.6, -201, sy + 2.6)
    lagg(d < .9, 67 + np.sqrt(np.clip(.81 - d ** 2, 0, None)), srgb(150, 152, 156), 1, 100, .4)

hals = rundad_rekt(-218, -205, -7.5, 7.5, 3)
lagg(hals < 0, 61 + 2 * np.clip(-hals / 3, 0, 1), srgb(52, 55, 60), .6, 50, .1)
ALFA |= hals < 0
mx, my = -238, 0
u = (X - mx) / np.where(X < mx, 27, 23)
v = Y / (17.5 - 2.5 * np.clip((mx - X) / 27, 0, 1))
rk = (np.abs(u) ** 2.6 + np.abs(v) ** 2.6) ** (1 / 2.6)
kapa = rk < 1
ALFA |= kapa
hk = 66 + 42 * np.clip(1 - rk ** 2.2, 0, 1) ** .55
svart = srgb(22, 24, 27)[None, None] * np.ones((H, W, 1), np.float32)
dek = (np.abs(rk - .78) < .035) & (u > -.2)
farg = np.where(dek[..., None], srgb(190, 30, 30), svart)
farg = np.where(((rk > .9) & (rk < .935))[..., None], svart * .3, farg)   # skarv mellan kåpa och underdel
lagg(kapa, hk - .6 * ((rk > .9) & (rk < .935)), farg, 1.1, 160, .07)
# luftintag bak på kåpan
gall = (u < -.45) & (u > -.85) & (np.abs(v) < .45) & (np.sin(u * 90) > .3)
Hg[gall & kapa] -= .5; A[gall & kapa] *= .4

# rorkult
d, t = kapsel(-214, 3, -150, 15)
rad = 2.6 - .4 * t
lagg(d < rad + .9 * (t < .12), 76 - 4 * t + np.sqrt(np.clip(rad ** 2 - d ** 2, 0, None)), srgb(30, 32, 35), .7, 80, .08, tj=5.5)
grepp = (t > .72) & (d < rad + .2)
rib = .9 + .1 * np.sin(t * 280)
lagg(grepp, 72 + np.sqrt(np.clip((rad + .2) ** 2 - d ** 2, 0, None)) * rib + .05, srgb(48, 50, 54), .2, 20, .02, alltid=True, tj=6)
# gasreglage-ring
gr = (t > .69) & (t < .72) & (d < rad + .5)
lagg(gr, 72 + np.sqrt(np.clip((rad + .5) ** 2 - d ** 2, 0, None)), srgb(200, 40, 30), .7, 80, .1, alltid=True, tj=6)

# ------------------------------------------------------------------ fiskaren
bx, by = -166, -21
# ben (mörka byxor) och stövlar
for sy in (-30, -12):
    d, t = kapsel(bx + 4, by + sy + 21, bx + 42, by + sy + 21 + (2 if sy > -20 else -2))
    lagg(d < 7.2, 58 + 4 * np.sqrt(np.clip(1 - (d / 7.2) ** 2, 0, 1)) - 6 * t, srgb(40, 50, 66)[None, None] * (.9 + .1 * fbm(3, 3, 200 + sy)[..., None]), .12, 12, .01, tj=16)
    d2, t2 = kapsel(bx + 44, by + sy + 21, bx + 58, by + sy + 21 + (3 if sy > -20 else -3))
    lagg(d2 < 6, 46 - 22 * t2 + 5 * np.sqrt(np.clip(1 - (d2 / 6) ** 2, 0, 1)), srgb(40, 50, 66), .12, 12, .01)
    d3, t3 = kapsel(bx + 58, by + sy + 21 + (3 if sy > -20 else -3), bx + 70, by + sy + 21 + (4 if sy > -20 else -4))
    lagg(d3 < 5, 24 + 6 * np.sqrt(np.clip(1 - (d3 / 5) ** 2, 0, 1)), srgb(28, 30, 32), .5, 50, .05)

gul = srgb(240, 176, 28)
veck = fbm(6, 6, 300) - .5
# överkropp i regnjacka
u, v = (X - bx) / 14, (Y - by) / 24
rk = np.hypot(u, v)
lagg(rk < 1, 84 + 22 * np.sqrt(np.clip(1 - rk ** 2, 0, 1)) + 1.6 * veck, gul[None, None] * (1 + .25 * veck[..., None]), .5, 45, .08)
# armar
def arm(ax, ay, ah, bx_, by_, bh, rad=4.6):
    d, t = kapsel(ax, ay, bx_, by_)
    lagg(d < rad, ah + (bh - ah) * t + rad * .8 * np.sqrt(np.clip(1 - (d / rad) ** 2, 0, 1)) + 1.2 * veck, gul[None, None] * (1 + .25 * veck[..., None]), .5, 45, .08, tj=2 * rad)
arm(bx + 1, by - 22, 98, bx + 22, by - 20, 80)
arm(bx + 22, by - 20, 80, bx + 36, by - 13, 70, 4.0)
arm(bx + 1, by + 21, 98, bx + 14, by + 32, 84)
arm(bx + 14, by + 32, 84, bx + 18, by + 36, 80, 4.0)
for hx, hy, hh in ((bx + 39, by - 12, 72), (bx + 20, by + 37, 81)):
    d = np.hypot(X - hx, Y - hy)
    lagg(d < 3.4, hh + 2.6 * np.sqrt(np.clip(1 - (d / 3.4) ** 2, 0, 1)), srgb(214, 160, 128), .25, 20, .02, tj=6)
# sydväst: brett brätte (längre bak) och kulle
hx, hy = bx - 2, by
u = (X - hx) / np.where(X < hx, 21, 17); v = (Y - hy) / 18
rb = np.hypot(u, v)
brm = rb < 1
somm = (np.abs(np.sin(rb * 46)) < .1) & (rb > .62) & (rb < .95)
kantb = ss(.93, 1, rb)
lagg(brm, 117 + 3.5 * (1 - rb ** 2) - 1.2 * kantb + .5 * veck - .25 * somm, np.where(somm[..., None], gul * .7, gul * 1.02) * (1 + .15 * veck[..., None]), .7, 60, .1, tj=2.5)
d = np.hypot((X - hx - 1.5) / 10, (Y - hy) / 9.5)
krona = 121 + 13 * np.clip(1 - d ** 2, 0, 1) ** .35 + .8 * veck
lagg(d < 1, krona, gul * 1.05 * (1 + .2 * veck[..., None]), .7, 60, .1)
sm = (d < 1) & ((np.abs(Y - hy) < .3) | (np.abs(d - .6) < .025))
A[sm] *= .8
# ------------------------------------------------------------------ belysning
ute = ~ALFA
Hg[ute] = 0
L = np.array([-.33, -.42, .845], np.float32); L /= np.linalg.norm(L)
Hv = L + np.array([0, 0, 1], np.float32); Hv /= np.linalg.norm(Hv)

Hs = ndi.gaussian_filter(Hg, .35 * P)                # mjuka upp skarpa steg lite
gy, gx = np.gradient(Hs, 1 / P)
N = np.dstack([-gx, -gy, np.ones_like(gx)]); N /= np.linalg.norm(N, axis=2, keepdims=True)
# fina ytstrukturer
ndl = np.clip(N @ L, 0, 1)
ndh = np.clip(N @ Hv, 0, 1)
ndv = N[..., 2]

# kastade skuggor (mjuka)
lxy = np.hypot(L[0], L[1]); dirx, diry = L[0] / lxy, L[1] / lxy; tanE = L[2] / lxy
sk = np.zeros((H, W), np.float32)
for i in range(1, 140):
    dd = i * .8                                   # cm
    ox, oy = int(round(dirx * dd * P)), int(round(diry * dd * P))
    s_ = np.roll(Hg, (-oy, -ox), axis=(0, 1))
    b_ = np.roll(BT, (-oy, -ox), axis=(0, 1))
    stig = Hg + dd * tanE
    sk = np.maximum(sk, np.minimum(s_ - stig, stig - b_) / (.5 + .12 * dd))
skugga = 1 - np.clip(sk, 0, 1)

# ambient ocklusion (flera skalor, beräknad i kvartsupplösning)
def blur4(a, sig):
    sm = a[::4, ::4]
    b = ndi.gaussian_filter(sm, sig * P / 4)
    return ndi.zoom(b, 4, order=1)[:H, :W]
ao = np.ones((H, W), np.float32)
for sig, k in ((1.5, .05), (5, .028), (14, .012)):
    ao -= k * np.clip((ndi.gaussian_filter(Hg, sig * P) if sig < 2 else blur4(Hg, sig)) - Hg, 0, None)
ao = np.clip(ao, .25, 1) ** 1.1

sol = np.array([1.0, .96, .88], np.float32) * 2.6
himmel = np.array([.62, .74, .95], np.float32) * .62
lin = A * (himmel * ao[..., None] * (.55 + .45 * ndv[..., None]) + sol * (ndl * skugga)[..., None])
glans = KS * ndh ** SH * (SH + 8) / 60
lin += (glans * skugga)[..., None] * sol * .55
fres = F0 + (1 - F0) * (1 - ndv) ** 5
refl = np.array([.75, .85, 1.0], np.float32)
lin += (np.clip(fres * KS, 0, 1) * ao * .35)[..., None] * refl
# filmisk tonkurva (ACES-approx) och gamma
a_, b_, c_, d_, e_ = 2.51, .03, 2.43, .59, .14
x = lin * .56
tm = np.clip((x * (a_ * x + b_)) / (x * (c_ * x + d_) + e_), 0, 1)
rgb = (tm ** (1 / 2.2) * 255).astype(np.uint8)

alfa = (ALFA * 255).astype(np.uint8)
bild = Image.fromarray(np.dstack([rgb, alfa]), 'RGBA')
# premultiplicera innan nedskalning så kanterna inte blir mörka
pm = np.dstack([rgb * ALFA[..., None], alfa]).astype(np.uint8)
liten = Image.fromarray(pm, 'RGBA').reduce(2)
arr = np.asarray(liten).astype(np.float32)
a = np.maximum(arr[..., 3:4], 1)
arr[..., :3] = np.clip(arr[..., :3] * 255 / a, 0, 255)
ut = Image.fromarray(arr.astype(np.uint8), 'RGBA')
ut.save(os.path.join(UT, 'bat-realistisk.png'))
if os.environ.get("DBG"):
    for n, a in (("alb", A ** (1 / 2.2)), ("sk", skugga), ("ao", ao), ("ndl", ndl)):
        Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).reduce(2).save(os.path.join(UT, "dbg_" + n + ".png"))
print('sparad', ut.size, 'px  (1 px = %.2f cm, fören åt höger)' % (2 / P))
