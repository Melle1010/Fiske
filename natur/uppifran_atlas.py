# Sätter ihop bilderna från uppifran.py till båtvyns bilder.  python uppifran_atlas.py <mapp med .exr> [varld=amazonas]     (efter atlas.py, som gör trädens form från sidan)
# Blir prototyp/img/natur/karta-farg.webp (färg), -ljus1.webp (sol från vänster, höger, nedanför), -ljus2.webp (ovanför på kartan, rakt över, himlen),
# -tack.webp (täckning, höjd, och trädets form från sidan till skuggan) och prototyp/kartatlas.js (var varje sak ligger).
import sys, os, re, json, numpy as np, OpenEXR
from PIL import Image
from scipy import ndimage as nd
from las import las, srgb
MAPP = sys.argv[1]; HAR = os.path.dirname(os.path.abspath(__file__)); VARLD = next((a[6:] for a in sys.argv if a.startswith('varld=')), None); UT = os.path.join(HAR, f'../prototyp/img/varldar/{VARLD}/natur' if VARLD else '../prototyp/img/natur'); S, KANT = 1024, 4
MATT = json.load(open(os.path.join(MAPP, 'matt-uppifran.json')))
def fyll(c, a):
    """färgen får fortsätta ut i det genomskinliga, annars blir kanterna mörka på håll"""
    if min(a.shape) <= 2: m = (c * a[..., None]).sum((0, 1)) / max(1e-6, a.sum()); return np.where(a[..., None] > .02, c, m)
    h, w = a.shape; ph, pw = h + h % 2, w + w % 2; A = np.pad(a, ((0, ph - h), (0, pw - w))); C = np.pad(c * a[..., None], ((0, ph - h), (0, pw - w), (0, 0)))
    A2 = A.reshape(ph // 2, 2, pw // 2, 2).mean((1, 3)); C2 = C.reshape(ph // 2, 2, pw // 2, 2, -1).mean((1, 3)); f = fyll(C2 / np.maximum(A2, 1e-5)[..., None], np.minimum(1, A2 * 4))
    f = np.repeat(np.repeat(f, 2, 0), 2, 1)[:h, :w]; k = np.clip(a * 6, 0, 1)[..., None]; return c * k + f * (1 - k)
def mindre(x, n): return np.stack([np.asarray(Image.fromarray(x[..., i].astype(np.float32)).resize((n, n), Image.LANCZOS)) for i in range(x.shape[2])], -1)
# trädens skuggor på marken är deras form från sidan, som finns i 3D-vyns bilder
if VARLD: import varldatlas; SIDA = varldatlas.las(VARLD)['vanlig']
else: SIDA = json.loads(re.search(r'"vanlig": (\{.*?\n\})', open(os.path.join(HAR, '../prototyp/naturatlas.js')).read(), re.S)[1])
TACK = Image.open(f'{UT}/vanlig-tack.webp').convert('L')
def fransidan(n, m):
    if n not in SIDA or n.startswith(('vass', 'starr')) or SIDA[n][5] < .75 and not n.startswith('sten'): return np.zeros((m, m), np.float32)
    w, h = TACK.size; v, ne, ho, up, b = SIDA[n][:5]; im = np.asarray(TACK.crop((round(v * w), round((1 - up) * h), round(ho * w), round((1 - ne) * h))).resize((m, m), Image.LANCZOS), np.float32) / 255
    y = nd.gaussian_filter(np.pad(im, ((6, 0), (6, 6))), 1.6)[6:, 6:-6]; y[:2] = 0; y[:, :2] = y[:, -2:] = 0; return np.clip(y * 1.25, 0, 1)
delar = {}
for namn, (sida, px) in MATT.items():
    fil = os.path.join(MAPP, namn + '.exr')
    if not os.path.exists(fil): print('saknas', namn); continue
    a, c, l = las(fil)
    if namn.startswith('sten'): c = c * .4 + (c @ np.array([.3, .59, .11]))[..., None] * np.array([1.04, 1, .96]) * .6      # mindre mossa: på håll ser den ut som en buske
    if namn.startswith('tall'): r = np.clip((c[..., 0] - c[..., 1]) / np.maximum(c[..., 0], 1e-4) * 3, 0, 1)[..., None] * .62; c = c * (1 - r) + (c @ np.array([.3, .59, .11]))[..., None] * np.array([.80, 1.05, .52]) * r * .8      # de röda grenarna lyser mindre
    if namn.startswith('gran'): c = c * np.array([1.10, 1.0, .80])
    kan = {n: k for p in OpenEXR.File(fil).parts for n, k in p.channels.items()}; hojd = np.asarray(kan['ViewLayer.Position.Z'].pixels, np.float32)
    y = np.array([.2126, .7152, .0722]); L = np.stack([l[k] @ y for k in 'HVFBUA'], -1) / np.maximum(c @ y, .004)[..., None]; c = c / np.maximum(a, 1e-3)[..., None]
    if namn.startswith(('akacia', 'torne', 'cypress', 'ek1')): a = 1 - (1 - np.clip(a, 0, 1)) ** 2.6      # glesa kronor med små blad blir genomskinliga när de är små: då syns bara grenarna
    # bara rutan runt kronan (stammen står i mitten av bilden)
    if VARLD:      # en lutande palm: kronans mitt i mitten i stället för stammens, annars hamnar mörkret under kronan bredvid den
        cy, cx = (round(len(a) / 2 - float(v)) for v in nd.center_of_mass(a > .3)); p = max(abs(cy), abs(cx)); flytta = lambda x: np.roll(np.pad(x, ((p, p), (p, p)) + ((0, 0),) * (x.ndim - 2)), (cy, cx), (0, 1)); sida *= (len(a) + 2 * p) / len(a); a, c, L, hojd = map(flytta, (a, c, L, hojd))
    hh = len(a) // 2; ys, xs = np.where(a > .05); r = min(hh, int(max(np.abs(ys - hh).max(), np.abs(xs - hh).max())) + 2); q = np.s_[hh - r:hh + r, hh - r:hh + r]; sida *= r / hh; a, c, L, hojd = a[q], c[q], L[q], hojd[q]
    z = np.clip(hojd, 0, 40) * (a > .02); H = max(.05, float(np.percentile(z[a > .3], 99.8)))
    delar[namn] = dict(a=a, x=np.concatenate([np.clip(c, 0, 1), np.clip(L, 0, 1.69), np.clip(z / H, 0, 1)[..., None]], -1), sida=sida, H=H)
# hur många pixlar varje sak får: träden störst
def packa(k):
    x = y = rad = 0; ut = {}
    for n in sorted(delar, key=lambda n: -(delar[n]['px'])):
        w = round(delar[n]['px'] * k) + 2 * KANT
        if x + w > S: x, y, rad = 0, y + rad, 0
        if y + w > S: return None
        ut[n] = (x, y, w); x += w; rad = max(rad, w)
    return ut
for n, d in delar.items(): d['px'] = 24 * d['sida'] if d['H'] > 5 else 62 * d['sida'] ** .5
k = 1.6
while not (plats := packa(k)): k *= .99
print('skala', round(k, 3))
def skarp(q, a, n):
    """grenarna framträder tydligare: ljuset jämförs med hur ljust det är runt om. Annars blir en gran en slät grön boll när den är liten"""
    k = 2.1 if n.startswith(('gran', 'douglas')) else .9 if VARLD and delar[n]['H'] > 2.2 else .55 if n[:4] in ('bjor', 'al1', 'al2', 'tall') else 0
    if not k: return q
    m = q.shape[0] / 60; oskarp = lambda x, r: nd.gaussian_filter(x * a, r) / np.maximum(nd.gaussian_filter(a, r), .02); lum = oskarp(q[..., 3:9].mean(-1), m * .35); f = np.clip(lum / np.maximum(oskarp(q[..., 3:9].mean(-1), m * 3.2), 1e-3), .45, 1.9) ** k
    q[..., 3:9] *= f[..., None]; return q
F, L1, L2, T = [np.zeros((S, S, 3), np.uint8) for _ in range(4)]; lista = {}
for n, (x, y, w) in plats.items():
    d = delar[n]; m = w - 2 * KANT; a = np.clip(mindre(d['a'][..., None], m)[..., 0], 0, 1); q = np.clip(mindre(d['x'] * d['a'][..., None], m) / np.maximum(a, 1e-3)[..., None], 0, 1.69); q = fyll(skarp(q, a, n), a); p = ((KANT, KANT), (KANT, KANT)); a = np.pad(a, p); q = np.pad(q, (*p, (0, 0)), mode='edge'); r = np.s_[y:y + w, x:x + w]
    F[r] = np.clip(srgb(np.clip(q[..., :3], 0, 1)), 0, 1) * 255 + .5; g = np.sqrt(q[..., 3:9]) / 1.3 * 255 + .5; L1[r] = g[..., :3]; L2[r] = g[..., 3:]; T[r] = np.stack([a, np.clip(q[..., 9], 0, 1), np.pad(fransidan(n, m), p)], -1) * 255 + .5
    ys, xs = np.where(d['a'] > .25); mitt = d['a'].shape[0] / 2; kron = float(np.percentile(np.hypot(xs - mitt, ys - mitt), 97)) / mitt * d['sida'] / 2
    lista[n] = [round(v, 5) for v in ((x + KANT) / S, (y + KANT) / S, m / S)] + [round(d['sida'], 3), round(d['H'], 2), round(kron, 2), *(round(v, 2) for v in SIDA.get(n, [0] * 6)[4:6])]
if VARLD: Q = (72, 66, 66, 62) if VARLD == 'nordamerika' else (80, 74, 74, 72)
else: Q = (86, 84, 84, 84)
for namn, b, q in zip(('farg', 'ljus1', 'ljus2', 'tack'), (F, L1, L2, T), Q): Image.fromarray(b).save(f'{UT}/karta-{namn}.webp', quality=q, method=6); print(namn, os.path.getsize(f'{UT}/karta-{namn}.webp') // 1024, 'kB')
if VARLD: varldatlas.skriv(VARLD, 'karta', lista); sys.exit()
open(os.path.join(HAR, '../prototyp/kartatlas.js'), 'w').write('// Var varje träd, buske, vassrugge och sten ligger i bilderna img/natur/karta-*.webp (sedda rakt uppifrån). Skapas av natur/uppifran_atlas.py, ändra inte för hand.\n// namn: [vänster, uppe, storlek i bilden (0-1), bildens sida i meter, höjd i meter, kronans radie i meter, skuggans bredd och höjd i meter]\nwindow.KARTATLAS = {\n' + ',\n'.join(f'  {n}: {json.dumps(v)}' for n, v in lista.items()) + '\n};\n')
