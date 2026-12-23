# Sätter ihop bilderna från rita_natur.py till en enda stor bild (atlas) per grafikläge, med spelets lista över var allt ligger.
# Kör:  python atlas.py <mapp med .exr> <storlek> <namn> [varld=amazonas]      t.ex.  python atlas.py ut 2048 vanlig   och   python atlas.py ut 4096 film
# Blir prototyp/img/natur/<namn>-farg.webp (färg), -tack.webp (täckning), -ljus1.webp (sol från vänster, höger, ovan) och -ljus2.webp
# (sol framifrån, bakifrån och bara himlen), och en rad i prototyp/naturatlas.js.
import sys, os, json, re, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from las import las, srgb
from PIL import Image
from scipy import ndimage as nd
MAPP, S, NAMN = sys.argv[1], int(sys.argv[2]), sys.argv[3]; HAR = os.path.dirname(os.path.abspath(__file__)); VARLD = next((a[6:] for a in sys.argv if a.startswith('varld=')), None); UT = os.path.join(HAR, f'../prototyp/img/varldar/{VARLD}/natur' if VARLD else '../prototyp/img/natur'); os.makedirs(UT, exist_ok=True)
SAKER = json.load(open(os.path.join(MAPP if VARLD else HAR, 'saker.json')))          # höjd och bredd i meter, från rita_natur.py
KANT = 8 if S > 2048 else 6
def fyll(c, a):
    """färgen får fortsätta ut i det genomskinliga, annars blir kanterna mörka på håll"""
    if min(a.shape) <= 2: m = (c * a[..., None]).sum((0, 1)) / max(1e-6, a.sum()); return np.where(a[..., None] > .02, c, m)
    h, w = a.shape; ph, pw = h + h % 2, w + w % 2; A = np.pad(a, ((0, ph - h), (0, pw - w))); C = np.pad(c * a[..., None], ((0, ph - h), (0, pw - w), (0, 0)))
    A2 = A.reshape(ph // 2, 2, pw // 2, 2).mean((1, 3)); C2 = C.reshape(ph // 2, 2, pw // 2, 2, -1).mean((1, 3)); f = fyll(C2 / np.maximum(A2, 1e-5)[..., None], np.minimum(1, A2 * 4))
    f = np.repeat(np.repeat(f, 2, 0), 2, 1)[:h, :w]; k = np.clip(a * 6, 0, 1)[..., None]; return c * k + f * (1 - k)
def mindre(x, k):
    im = [Image.fromarray(x[..., i].astype(np.float32)).resize((max(1, round(x.shape[1] * k)), max(1, round(x.shape[0] * k))), Image.LANCZOS if k < 1 else Image.BICUBIC) for i in range(x.shape[2])]; return np.stack([np.asarray(i) for i in im], -1)
delar = {}
for namn, (H, B, *_) in SAKER.items():
    fil = os.path.join(MAPP, namn + '.exr')
    if not os.path.exists(fil): print('saknas', namn); continue
    a, c, l = las(fil); y = np.array([.2126, .7152, .0722]); lum = lambda x: x @ y; h, w = a.shape; m = H / h
    L = np.stack([lum(l[k]) for k in 'HVUFBA'], -1); alb = lum(c); L = L / np.maximum(alb, .004)[..., None]; c = c / np.maximum(a, 1e-3)[..., None]                   # ljus = så mycket av färgen som kommer tillbaka
    ys, xs = np.where(a > .03); y0, y1, x0, x1 = max(0, ys.min() - 1), h, max(0, xs.min() - 1), min(w, xs.max() + 2)
    delar[namn] = dict(a=a[y0:y1, x0:x1], c=np.clip(c[y0:y1, x0:x1], 0, 1), l=np.clip(L[y0:y1, x0:x1], 0, 1.69), b=(x1 - x0) * m, h=(y1 - y0) * m, x=((x0 + x1) / 2 - w / 2) * m)
BAND = 7
def form(a):
    """hur bred växten är på åtta höjder, nerifrån och upp (vänster, höger, 0-255 av bildens bredd). Då slipper grafikkortet räkna det tomma runt om"""
    h, w = a.shape; m = max(1.5, w * .012); kant = []
    for j in range(BAND):
        y1, y0 = h - int(h * j / BAND), h - int(np.ceil(h * (j + 1) / BAND)); xs = np.where((a[max(0, y0 - 2):min(h, y1 + 2)] > .06).any(0))[0]
        kant.append((max(0, xs.min() - m) / w, min(w, xs.max() + 1 + m) / w) if len(xs) else (.5, .5))
    ut = []
    for r in range(BAND + 1): n = kant[max(0, r - 1):r + 1]; ut += [int(min(q[0] for q in n) * 255), int(np.ceil(max(q[1] for q in n) * 255))]
    return ut
def packa(k):
    """lägg rutorna i en skyline, högst först. None = får inte plats"""
    hojd = [(0, 0, S)]; ut = {}
    for n, d in sorted(delar.items(), key=lambda q: -q[1]['a'].shape[0]):
        w, h = round(d['a'].shape[1] * k) + 2 * KANT, round(d['a'].shape[0] * k) + 2 * KANT; b = None
        for i, (x, _, _) in enumerate(hojd):
            if x + w > S: continue
            y = max(yy for xx, yy, ww in hojd if xx < x + w and xx + ww > x)
            if y + h <= S and (b is None or (y, x) < b): b = (y, x)
        if not b: return None
        y, x = b; ut[n] = (x, y); ny = []
        for xx, yy, ww in hojd:
            if xx < x: ny.append((xx, yy, min(ww, x - xx)))
            if xx + ww > x + w: s = max(xx, x + w); ny.append((s, yy, xx + ww - s))
        hojd = sorted(ny + [(x, y + h, w)])
    return ut
skala = 1.6
while not (plats := packa(skala)): skala *= .985
print(NAMN, 'skala', round(skala, 3))
F, A, L1, L2 = np.zeros((S, S, 3), np.uint8), np.zeros((S, S), np.uint8), np.zeros((S // 2, S // 2, 3), np.uint8), np.zeros((S // 2, S // 2, 3), np.uint8); lista = {}
for n, d in delar.items():
    x, y = plats[n]; a = np.clip(mindre(d['a'][..., None], skala)[..., 0], 0, 1); c = np.clip(mindre(d['c'] * d['a'][..., None], skala) / np.maximum(a, 1e-3)[..., None], 0, 1); l = np.clip(mindre(d['l'] * d['a'][..., None], skala) / np.maximum(a, 1e-3)[..., None], 0, 1.69); h, w = a.shape
    fo = form(a); p = ((KANT, KANT), (KANT, KANT)); a, c, l = np.pad(a, p), np.pad(c, (*p, (0, 0))), np.pad(l, (*p, (0, 0))); c, l = fyll(c, a), fyll(l, a)
    F[y:y + h + 2 * KANT, x:x + w + 2 * KANT] = np.clip(srgb(c), 0, 1) * 255 + .5; A[y:y + h + 2 * KANT, x:x + w + 2 * KANT] = a * 255 + .5
    g = np.sqrt(np.clip(l, 0, 1.69)) / 1.3      # rotvärden: finare steg i skuggan
    yy, xx = np.mgrid[(y + 1) // 2:(y + h + 2 * KANT) // 2, (x + 1) // 2:(x + w + 2 * KANT) // 2]; g2 = nd.uniform_filter(g, (2, 2, 1), origin=(-1, -1, 0))[yy * 2 - y, xx * 2 - x]
    L1[yy, xx] = g2[..., [0, 1, 2]] * 255 + .5; L2[yy, xx] = g2[..., [3, 4, 5]] * 255 + .5
    lista[n] = [round(v, 5) for v in ((x + KANT) / S, 1 - (y + KANT + h) / S, (x + KANT + w) / S, 1 - (y + KANT) / S)] + [round(v, 3) for v in (d['b'], d['h'], d['x'])] + [fo]
q = (80, 72) if S <= 2048 else (82, 70)
if VARLD: q = (76, 60) if S <= 2048 else (72, 44)          # bara den som är i världen hämtar dem, men de ska gå fort att hämta
if VARLD == 'nordamerika': q = (60, 42) if S <= 2048 else (52, 28)          # höstskogens kronor är så fulla av små hål att bilderna annars blir för tunga
Image.fromarray(F).save(f'{UT}/{NAMN}-farg.webp', quality=q[0], method=6); Image.fromarray(A).save(f'{UT}/{NAMN}-tack.webp', quality=q[1], method=6); Image.fromarray(L1).save(f'{UT}/{NAMN}-ljus1.webp', quality=q[0], method=6); Image.fromarray(L2).save(f'{UT}/{NAMN}-ljus2.webp', quality=q[0], method=6)
if VARLD:
    import varldatlas; varldatlas.skriv(VARLD, NAMN, lista); print({f: os.path.getsize(os.path.join(UT, f)) // 1024 for f in sorted(os.listdir(UT))}, 'kB'); sys.exit()
fil = os.path.join(HAR, '../prototyp/naturatlas.js'); gammal = {}
if os.path.exists(fil): gammal = json.loads(re.search(r'= (\{.*\});', open(fil).read(), re.S)[1])
gammal[NAMN] = lista; rader = ',\n'.join(f'"{k}": {{\n' + ',\n'.join(f'  "{n}": {json.dumps(v)}' for n, v in l.items()) + '\n}' for k, l in gammal.items())
open(fil, 'w').write('// Var varje träd, buske, vasstuva och sten ligger i bilderna i img/natur/. Skapas av natur/atlas.py, ändra inte för hand.\n// namn: [vänster, nere, höger, uppe i bilden (0-1), bredd, höjd i meter, stammens plats i sidled, [hur bred växten är på åtta höjder]]\nwindow.NATURATLAS = {\n' + rader + '\n};\n')
for f in sorted(os.listdir(UT)): print(f, os.path.getsize(os.path.join(UT, f)) // 1024, 'kB')
