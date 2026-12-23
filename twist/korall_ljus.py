# Ritar djuphavets lysande djur sedda uppifrån, till prototyp/varldar/korallhavet/twist.js. Allt är räknat, inga bilder utifrån.
# Varje djur är ljus och inget annat: en svag kropp, en ljusare kant och rader av lysande prickar. Färgen sparas som färg och styrkan som genomskinlighet,
# så att spelet kan lägga dem som ljus ovanpå vattnet. Kör: python3 twist/korall_ljus.py   Skriver ljus.webp och raden const ARK = {...}; i twist.js.
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); UT = os.path.join(ROT, 'prototyp', 'img', 'varldar', 'korallhavet', 'twist')
SS, PX = 4, .5                 # överprovning, och bildpunkter per världsenhet i den färdiga bilden
CYAN, TEAL, BLA, LILA, VIT, ROD, GRON = (70, 215, 255), (70, 255, 205), (70, 130, 255), (165, 120, 255), (215, 250, 255), (255, 70, 60), (150, 255, 120)
sin, cos, pi = np.sin, np.cos, np.pi

class Bild:      # w x h världsenheter, med djuret i mitten och huvudet åt höger
    def __init__(s, w, h): s.w, s.h = w, h; s.W, s.H = round(w * PX) * SS, round(h * PX) * SS; s.k = PX * SS; s.L = np.zeros((s.H, s.W, 3), np.float32)
    def P(s, p): return [((x + s.w / 2) * s.k, (y + s.h / 2) * s.k) for x, y in p]
    def lager(s, rita, blur): im = Image.new('L', (s.W, s.H)); rita(ImageDraw.Draw(im)); return np.asarray(im.filter(ImageFilter.GaussianBlur(blur * s.k)) if blur else im, np.float32) / 255
    def lagg(s, m, farg, styrka): s.L += m[..., None] * np.array(farg, np.float32) / 255 * styrka
    def yta(s, p, farg, fyll, kant, mjuk=3, bredd=5):      # en kropp: svagt ifylld, ljusare längs kanten
        q = s.P(p); m = s.lager(lambda d: d.polygon(q, fill=255), 1.2); inne = s.lager(lambda d: d.polygon(q, fill=255), bredd * 1.6); s.lagg(m * (fyll + kant * np.clip(1 - inne, 0, 1) ** 1.2), farg, 1); s.lagg(s.lager(lambda d: d.line(q + q[:1], fill=255, width=round(bredd * s.k)), mjuk * 4), farg, kant * .5)
    def linje(s, p, farg, styrka, bredd=3, mjuk=1.2): q = s.P(p); s.lagg(s.lager(lambda d: d.line(q, fill=255, width=max(1, round(bredd * s.k)), joint='curve'), mjuk), farg, styrka)
    def prick(s, x, y, r, farg, styrka=1):      # en lysande punkt: vit i mitten, med ett sken runt om
        cx, cy = (x + s.w / 2) * s.k, (y + s.h / 2) * s.k; R = r * 5.5 * s.k; x0, x1, y0, y1 = max(0, int(cx - R)), min(s.W, int(cx + R) + 1), max(0, int(cy - R)), min(s.H, int(cy + R) + 1)
        if x0 >= x1 or y0 >= y1: return
        Y, X = np.mgrid[y0:y1, x0:x1]; d = np.hypot(X - cx, Y - cy) / (r * s.k); sken = .34 * np.exp(-(d / 1.9) ** 2) + .10 * np.clip(1 - d / 5.5, 0, 1) ** 2; mitt = np.exp(-(d / .62) ** 2)
        s.L[y0:y1, x0:x1] += (sken[..., None] * np.array(farg) + mitt[..., None] * (np.array(farg) * .5 + np.array(VIT) * .5)) / 255 * styrka
    def klar(s):
        L = s.L.reshape(s.H // SS, SS, s.W // SS, SS, 3).mean((1, 3)); m = L.max(-1); a = 1 - np.exp(-m * 1.15); a = np.clip((a - .006) / .994, 0, 1); f = L / np.maximum(m, 1e-4)[..., None]; f = f + (1 - f) * np.clip(m - .9, 0, .8)[..., None]
        return Image.fromarray(np.dstack([np.clip(f * 255, 0, 255), a * 255]).astype(np.uint8), 'RGBA')

# ---------- fiskar: en böjd ryggrad med bredd ----------
def rygg(L, fas, slag, n=48, k=.9): u = np.linspace(0, 1, n); x = -L / 2 + L * u; y = slag * (1 - u) ** 1.7 * sin(2 * pi * (u * k + fas)) + slag * .10 * sin(2 * pi * fas) * u; dx, dy = np.gradient(x), np.gradient(y); l = np.hypot(dx, dy); return u, x, y, -dy / l, dx / l
def pa(R, u, d): u0, x, y, nx, ny = R; return float(np.interp(u, u0, x) + np.interp(u, u0, nx) * d), float(np.interp(u, u0, y) + np.interp(u, u0, ny) * d)
def kropp(R, bredd): W = [bredd(u) for u in R[0]]; return [pa(R, u, w) for u, w in zip(R[0], W)] + [pa(R, u, -w) for u, w in zip(R[0][::-1], W[::-1])]
prof = lambda *p: (lambda u: float(np.interp(u, [q[0] for q in p], [q[1] for q in p])))
rund = lambda W, u0=.90: (lambda u: W(u) if u < u0 else W(u0) * max(.02, 1 - ((u - u0) / (1 - u0)) ** 2) ** .5)      # nosen är rund
def solfjader(b, x, y, v, ut, vid, farg, fyll, kant, n=8):      # en fena: tunn hinna med strålar som lyser svagt
    K = [(x + ut * r * cos(v + vid * t), y + ut * r * sin(v + vid * t)) for t in np.linspace(-1, 1, 15) for r in (1 - .16 * abs(t) ** 2,)]; m = b.lager(lambda d: d.polygon(b.P([(x, y)] + K), fill=255), 3.5); b.lagg(m, farg, fyll)
    for i in range(n): t = -1 + 2 * i / (n - 1); r = ut * (1 - .16 * t * t); b.linje([(x + ut * .12 * cos(v + vid * t), y + ut * .12 * sin(v + vid * t)), (x + r * cos(v + vid * t * 1.05), y + r * sin(v + vid * t * 1.05))], farg, kant, 1.6, 1.4)
def fena(b, R, u, sida, ut, bak, farg, fyll, kant): x, y = pa(R, u, sida * 6); v = float(np.arctan2(R[4][int(u * (len(R[0]) - 1))], R[3][int(u * (len(R[0]) - 1))])); solfjader(b, x, y, v - pi / 2 + sida * (pi / 2 + .95), ut, .36, farg, fyll, kant, 6)
def stjart(b, R, langd, bredd, farg, fyll, kant): x, y = pa(R, .02, 0); v = float(np.arctan2(-R[3][0], R[4][0])); [solfjader(b, x, y, v + pi + q * .42, langd, .30, farg, fyll, kant, 5) for q in (1, -1)]

def huggorm(f):      # huggormsfisk: lång och smal, stort huvud med huggtänder, två rader ljus och ett spröt med en lykta
    b = Bild(700, 200); R = rygg(560, f, 40); W = prof((0, 3), (.08, 8), (.5, 17), (.8, 24), (.93, 28), (1, 26)); stjart(b, R, 46, 26, BLA, .10, .30)
    W = rund(W, .93); b.yta(kropp(R, W), CYAN, .09, .30, 4, 8); [fena(b, R, .80, s, 58, .10, BLA, .10, .30) or fena(b, R, .22, s, 34, .07, BLA, .08, .24) for s in (1, -1)]
    for i in range(24): u = .06 + .84 * i / 23; [b.prick(*pa(R, u, s * W(u) * .72), 3.6 + 1.6 * u, CYAN if i % 4 else TEAL, .85) for s in (1, -1)]
    for s in (1, -1): b.prick(*pa(R, .925, s * 19), 8, TEAL, .8); [b.linje([pa(R, .985 + i * .008, s * (6 + i * 5)), pa(R, 1.02 + i * .004, s * (4 + i * 5))], VIT, .5, 2) for i in range(3)]
    q = pa(R, .74, 0); t = [(q[0] + 175 * v, q[1] + 34 * sin(v * 2.6) * cos(2 * pi * f) + 10 * v) for v in np.linspace(0, 1, 16)]; b.linje(t, CYAN, .35, 2.2); b.prick(*t[-1], 9, VIT, 1.2); return b.klar()
def drakfisk(f):      # svart drakfisk: skäggtöm med en lykta, och en röd strålkastare under varje öga
    b = Bild(840, 220); R = rygg(560, f, 34); W = rund(prof((0, 4), (.1, 12), (.45, 22), (.8, 29), (.92, 29), (1, 28)), .92); stjart(b, R, 54, 32, LILA, .10, .30); b.yta(kropp(R, W), BLA, .10, .36, 4, 8)
    for s in (1, -1): fena(b, R, .20, s, 44, .14, LILA, .10, .30); fena(b, R, .70, s, 34, .08, LILA, .08, .26); b.prick(*pa(R, .915, s * 20), 9, ROD, 1.0); b.prick(*pa(R, .865, s * 23), 6, GRON, .9)
    for i in range(20): u = .08 + .72 * i / 19; [b.prick(*pa(R, u, s * W(u) * .78), 4.2, BLA if i % 3 else CYAN, .95) for s in (1, -1)]
    q = pa(R, 1, 0); t = [(q[0] + 110 * v, q[1] + 42 * sin(v * 3.4 + 2 * pi * f) * v) for v in np.linspace(0, 1, 18)]; b.linje(t, LILA, .45, 2.4); b.prick(*t[-1], 11, CYAN, 1.25); b.prick(*t[-4], 5, LILA, .9); return b.klar()
def marulk(f):      # djuphavsmarulk: rund, med stor mun och en lykta som lyser upp ansiktet
    b = Bild(560, 380); R = rygg(280, f, 22, k=.6, n=90); W0 = prof((0, 9), (.15, 17), (.8, 0), (1, 0)); W = lambda u: max(W0(u), 96 * max(0, 1 - ((u - .62) / .40) ** 2) ** .5); stjart(b, R, 56, 40, TEAL, .08, .26)
    m = b.L.copy(); b.yta(kropp(R, W), TEAL, .10, .26, 5, 12); l = (196, 14 * sin(2 * pi * f)); Y, X = np.mgrid[0:b.H, 0:b.W]; d = np.hypot(X / b.k - b.w / 2 - l[0], Y / b.k - b.h / 2 - l[1]); b.L = m + (b.L - m) * (.42 + 2.5 * np.exp(-(d / 105) ** 2))[..., None]
    for s in (1, -1): solfjader(b, -30, s * 78, s * (1.75 + .22 * sin(2 * pi * f + s)), 74, .42, TEAL, .07, .22); b.prick(*pa(R, .80, s * 46), 5, TEAL, .9)
    for i in range(11): a = -1.05 + 2.1 * i / 10; b.linje([(R[1][-1] - 48 + 52 * cos(a), 66 * sin(a)), (R[1][-1] - 32 + 52 * cos(a), 60 * sin(a))], VIT, .5, 2)
    q = pa(R, .72, 0); t = [(q[0] + (l[0] - q[0]) * v, q[1] + (l[1] - q[1]) * v + 26 * sin(pi * v)) for v in np.linspace(0, 1, 16)]; b.linje(t, TEAL, .5, 3); b.prick(*l, 12, GRON, 1.5); b.prick(*l, 26, TEAL, .45)
    for i in range(16): v = i * 2.4; b.prick(-10 + 62 * cos(v) * (i / 16) ** .5, 70 * sin(v) * (i / 16) ** .5, 3, TEAL, .5)
    return b.klar()
def lykta(f):      # lanternfisk: liten, med prickar längs sidorna. Simmar i stim
    b = Bild(150, 60); R = rygg(104, f, 11, n=24, k=.7); W = prof((0, 2), (.12, 4), (.55, 12), (.82, 13), (1, 5)); stjart(b, R, 16, 11, CYAN, .14, .4); b.yta(kropp(R, W), CYAN, .22, .5, 2, 3)
    for i in range(7): u = .14 + .7 * i / 6; [b.prick(*pa(R, u, s * W(u) * .7), 3.4, CYAN if i % 2 else TEAL, .95) for s in (1, -1)]
    for s in (1, -1): b.prick(*pa(R, .90, s * 7), 4.6, TEAL, 1)
    return b.klar()
def yxfisk(f):      # yxfisk uppifrån: kort och hög, silver med täta blå lyktor
    b = Bild(130, 64); R = rygg(80, f, 9, n=24, k=.6); W = prof((0, 2), (.2, 4), (.5, 15), (.8, 17), (1, 7)); stjart(b, R, 18, 12, BLA, .14, .4); b.yta(kropp(R, W), BLA, .26, .55, 2, 3)
    for i in range(6): u = .34 + .5 * i / 5; [b.prick(*pa(R, u, s * W(u) * .62), 4.2, BLA if i % 2 else CYAN, 1.05) for s in (1, -1)]
    return b.klar()
def blackfisk(f, stor=False):      # eldflugebläckfisk: hela kroppen full av prickar, och ljusa armspetsar. Andas och slår med fenorna
    k = 1.0; b = Bild(560, 250); p = .5 + .5 * sin(2 * pi * f); W = prof((0, 3), (.12, 20), (.4, 40 + 6 * p), (.78, 44 + 9 * p), (1, 30)); u = np.linspace(0, 1, 40); K = [(-235 + 260 * v, W(v)) for v in u]; b.yta(K + [(x, -y) for x, y in K[::-1]], CYAN, .15, .38)
    for s in (1, -1): v = 14 * sin(2 * pi * f + 1.2); b.yta([(-232, 0), (-196 + v * .3, s * (62 + v)), (-128, s * (74 - v)), (-84, s * 38)], BLA, .10, .34); b.prick(46, s * 27, 12, TEAL, 1.0)
    b.yta([(20, 27), (62, 32), (84, 20), (84, -20), (62, -32), (20, -27)], CYAN, .14, .32)
    for i in range(8):      # armarna
        o = (i - 3.5) / 3.5; vid = 30 + 34 * (1 - p); t = [(80 + 120 * v, o * (16 + vid * v) + 7 * sin(v * 5 + 2 * pi * f + i) * v) for v in np.linspace(0, 1, 14)]; b.linje(t, CYAN, .42, 4.4 - abs(o)); [b.prick(*t[j], 2.6, CYAN, .6) for j in (3, 6, 9)]; b.prick(*t[-1], 6.5 if i in (0, 7, 3, 4) else 4, CYAN if i % 2 else TEAL, 1.1)
    r = np.random.RandomState(4)
    for i in range(80): v = r.rand() ** .8; x, y = -225 + 250 * v, (r.rand() * 2 - 1) * W(v) * .86; b.prick(x, y, 1.8 + 1.9 * r.rand(), (CYAN, TEAL, BLA)[i % 3], .55 + .45 * sin(2 * pi * f + i) ** 2)
    return b.klar()
def manet(f):      # manet: klockan drar ihop sig och öppnar sig, med strålar, pärlor längs kanten och trådar efter
    b = Bild(430, 330); t = f; p = .5 - .5 * cos(2 * pi * t) if t < .4 else .5 - .5 * cos(2 * pi * (.5 + (t - .4) / 1.2)); p = max(0, min(1, p)); r = 92 - 22 * p; c = 70
    for i in range(12):      # trådarna släpar efter
        a = pi / 2 + (i + .5) / 12 * pi; s = 1 + .25 * sin(i * 2.1); q = [(c + r * cos(a) * .9 - (150 + 40 * sin(i * 1.7)) * v * s - 10 * p * v, r * sin(a) * (1 - .45 * v) + (9 * sin(v * 7 - 2 * pi * f + i)) * v) for v in np.linspace(0, 1, 26)]; b.linje(q, LILA if i % 3 == 0 else BLA, .30, 2.6, 1.6); [b.prick(*q[j], 2.4, CYAN, .5 * (1 - j / 28)) for j in range(4, 26, 5)]
    n = 72; K = [(c + (r + 3.4 * cos(16 * v)) * cos(v), (r + 3.4 * cos(16 * v)) * sin(v)) for v in np.linspace(0, 2 * pi, n * 2)[:-1]]; b.yta(K, CYAN, .13, .5, 3.5, 8)
    for i in range(16): v = i / 16 * 2 * pi; b.linje([(c + 22 * cos(v), 22 * sin(v)), (c + (r - 6) * cos(v), (r - 6) * sin(v))], CYAN, .20, 2.6); b.prick(c + (r - 1) * cos(v), (r - 1) * sin(v), 5.2, TEAL if i % 2 else CYAN, 1.0)
    for i in range(4): v = i / 4 * 2 * pi + .4; b.linje([(c + 26 * cos(v) + 15 * cos(w), 26 * sin(v) + 15 * sin(w)) for w in np.linspace(0, 2 * pi, 20)], LILA, .55, 4, 2)
    b.prick(c, 0, 13, CYAN, .5); return b.klar()
def korall(i):      # koraller på grunt vatten som glöder svagt på natten: små runda klumpar, grenar och hjärnkorall i självlysande färger
    b = Bild(230, 230); r = np.random.RandomState(i * 7 + 3); F = [(60, 255, 170), (255, 90, 190), (90, 190, 255), (255, 170, 70), (170, 110, 255), (120, 255, 90)]
    for g in range(4 + i % 3):
        f = F[(i + g * (1 + i % 2)) % 6]; a, d = r.rand() * 6.28, 62 * r.rand() ** .6 * (g > 0); x, y, s = d * cos(a), d * sin(a), 17 + 20 * r.rand(); typ = (i + g) % 3
        if typ == 0: b.prick(x, y, s * .62, f, .16); [b.prick(x + s * 1.1 * (q / 26) ** .5 * cos(q * 2.4), y + s * 1.1 * (q / 26) ** .5 * sin(q * 2.4), 2.6, f, .5) for q in range(26)]
        if typ == 1:
            for k in range(9): v = k / 9 * 6.28 + r.rand() * .4; q = [(x + s * 1.15 * t * cos(v + .5 * t * sin(k)), y + s * 1.15 * t * sin(v + .5 * t * sin(k))) for t in np.linspace(0, 1, 7)]; b.linje(q, f, .30, 5, 3); b.prick(*q[-1], 4, f, .6)
        if typ == 2: [b.linje([(x + s * t / 5 * cos(v + .35 * sin(3 * v + t)), y + s * t / 5 * sin(v + .35 * sin(3 * v + t))) for v in np.linspace(0, 6.28, 50)], f, .26, 3, 2.4) for t in range(1, 6)]
    return b.klar()

def prick(f): b = Bild(64, 64); b.prick(0, 0, 5.6, (150, 225, 255), 1.3); return b.klar()      # en ensam lysande punkt
DJUR = {'prick': (prick, 1), 'lykta': (lykta, 8), 'yxfisk': (yxfisk, 8), 'manet': (manet, 12), 'blackfisk': (blackfisk, 8), 'huggorm': (huggorm, 8), 'drakfisk': (drakfisk, 8), 'marulk': (marulk, 8)}
if __name__ == '__main__':
    B = 1500; bilder = [(n, i, f(i / m)) for n, (f, m) in DJUR.items() for i in range(m)] + [('korall', i, korall(i)) for i in range(8)]
    x = y = rad = 0; plats = {}
    for n, i, p in sorted(bilder, key=lambda q: (-q[2].height, q[0], q[1])):
        if x + p.width > B: x, y, rad = 0, y + rad + 2, 0
        plats[n, i] = (x, y); rad = max(rad, p.height); x += p.width + 2
    ark = Image.new('RGBA', (B, y + rad)); ut = {}
    for n, i, p in bilder: ark.paste(p, plats[n, i]); ut.setdefault(n, [*p.size]).append([*plats[n, i]])
    os.makedirs(UT, exist_ok=True); fil = os.path.join(UT, 'ljus.webp'); ark.save(fil, quality=84, method=6, alpha_quality=88); print(ark.size, os.path.getsize(fil))
    fil = os.path.join(ROT, 'prototyp', 'varldar', 'korallhavet', 'twist.js'); r = open(fil, encoding='utf8').read().split('\n'); i = next((k for k, q in enumerate(r) if q.startswith('const ARK = ')), None); rad = 'const ARK = ' + json.dumps(ut, separators=(',', ':')) + ';'
    if i is None: r = [rad]
    else: r[i] = rad
    open(fil, 'w', encoding='utf8').write('\n'.join(r))
