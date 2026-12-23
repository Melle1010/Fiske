"""Ritar korallhavets fiskar. Bygger på fishgen (samma ögon, gällock, strålar och skuggning), men kroppen har fri form och färgas pixel för pixel,
så att mönstren kan följa kroppen och fortsätta ut i fenorna.

En fisk är en dict (se omg1.py och framåt). Alla mått är delar av kroppens längd L, från nosen (t = 0) till stjärtspolen (t = 1), och v går från -1 (ryggen) till 1 (buken).
    topp, buk    [(t, höjd)] ryggens och bukens linje       nos   hur rund nosen är (.5 rund, 1 spetsig)
    farg         [(0 rygg ... 1 buk, färg)]                 lager [mönster som läggs på i tur och ordning: band, langs, linje, prickar ...]
    rygg, under  fenor: fena(t0, t1, [(u, höjd)], ...)      stjart stjart(typ, längd, höjd, ...)       brost, buken: fenorna på sidan och under
    oga          (t, v, storlek, färger)                    bak, fram  funktioner(b) -> svg för det som är alldeles eget (skägg, spröt, lyktor)
I stället för topp och buk: linje=[(x, y)] och radie=[(t, upp, ner)] för den som slingrar sig (ålar, sjöhästar)."""
import base64, io, math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import distance_transform_edt, gaussian_filter, zoom
from scipy.spatial import cKDTree
HAR = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HAR, '..', '..', 'verktyg'))
from fishgen import Builder, Fish, CY, NOSE, catmull, lerp
sys.path.insert(0, os.path.join(HAR, '..', '..', 'saga'))

GULD = ('#f2c14e', '#c47d1c', '#5e3a0c'); SILVER = ('#e9ecec', '#a7b0b4', '#4b555a'); MORK = ('#9a8a5a', '#5a4a2a', '#2a2010'); ROD = ('#ff9a6a', '#d23c1e', '#5c0f08'); BLA = ('#bfe8ff', '#3f8fd0', '#143a6a'); SVART = ('#5a5048', '#2a2420', '#0c0a08')


def rgb(c):
    if isinstance(c, str):
        c = c.lstrip('#'); c = ''.join(x * 2 for x in c) if len(c) == 3 else c; return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], float)
    return np.array(c, float)
def hexa(c): return '#' + ''.join(f'{int(max(0, min(255, round(x)))):02x}' for x in c)
def mix(a, b, k): return hexa(rgb(a) * (1 - k) + rgb(b) * k)
def ljusare(c, k): return mix(c, '#ffffff', k)
def morkare(c, k): return mix(c, '#000000', k)
def P(pts): return ' L '.join(f'{x:.1f} {y:.1f}' for x, y in pts)
def trappa(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def kurva(pkt, k=1.0):
    """[(t, värde)] -> mjuk funktion utan översläng. k < 1 gör den rundare vid noll (nosen)"""
    a = np.array(sorted(pkt), float); u = np.maximum(a[:, 0], 0) ** k
    if len(a) == 1: return lambda t: np.full_like(np.asarray(t, float), a[0, 1])
    f = PchipInterpolator(u, a[:, 1], extrapolate=False); lo, hi = u[0], u[-1]
    return lambda t: f(np.clip(np.maximum(np.asarray(t, float), 0) ** k, lo, hi))


def som(w):      # ett tal eller en lista [(läge, värde)]
    if not isinstance(w, (list, tuple)): return lambda t: np.full_like(np.asarray(t, float), w)
    a = np.array(sorted(w), float); f = PchipInterpolator(a[:, 0], a[:, 1]); return lambda t: f(np.clip(t, a[0, 0], a[-1, 0]))


# ================= kroppen =================
class Rak(Fish):
    """Kropp med rak längdaxel: ryggens och bukens linje är fria"""
    def __init__(s, p):
        s.p = p; s.L = p.get('L', 820.0); s.ped_x = NOSE - s.L; k = p.get('nos', .5)
        s._t = kurva(p['topp'], k); s._b = kurva(p['buk'], p.get('nosb', k)); q = np.linspace(0, 1, 400)
        s.top = float((s._t(q)).max() * s.L); s.bot = float((s._b(q)).max() * s.L); s.tm = float(q[(s._t(q) + s._b(q)).argmax()]); s.hump = 0; s.N = 260
        s.rng = random.Random(p.get('fro', p['id'])); s.hmax = (s.top + s.bot) / 2
    def yt(s, t): return CY - float(s._t(t)) * s.L
    def yb(s, t): return CY + float(s._b(t)) * s.L
    def axis(s, t): return (s.yt(t) + s.yb(t)) / 2
    def pos(s, t, v): a = s.axis(t); return s.x(t), a + v * (s.yb(t) - a)
    def ram(s, t): return (-1.0, 0.0), (0.0, 1.0)      # riktning bakåt, riktning nedåt
    def falt(s, X, Y):
        T = (NOSE - X) / s.L; q = np.clip(T, 0, 1); a = CY - s._t(q) * s.L; b = CY + s._b(q) * s.L; H = np.maximum((b - a) / 2, 1)
        V = (Y - (a + b) / 2) / H; return T, V, H, V
    def body_path(s):
        ts = [(1 - math.cos(math.pi * i / s.N)) / 2 for i in range(s.N + 1)]; upp = [(s.x(t), s.yt(t)) for t in ts]; ner = [(s.x(t), s.yb(t)) for t in ts][::-1]; ry = (ner[-1][1] - upp[0][1]) / 2; s.cap_cy = (ner[-1][1] + upp[0][1]) / 2; s.cap_rx = rx = ry * s.p.get('nose_cap', .5)
        r2 = (s.yb(1) - s.yt(1)) / 2; c2 = s.axis(1); slut = [(s.ped_x - r2 * s.p.get('slut', .34) * math.sin(math.pi * i / 12), c2 - r2 * math.cos(math.pi * i / 12)) for i in range(1, 12)]
        s.bbox_pts = upp + slut + ner + [(NOSE + rx * math.cos(a), s.cap_cy + ry * math.sin(a)) for a in [math.pi / 2 - math.pi * i / 16 for i in range(1, 16)]]; return 'M ' + P(s.bbox_pts) + ' Z'


class Blad(Fish):
    """Kropp med fri kontur: kontur = [(x bakåt, y nedåt)] i delar av L, eller med spegel=True bara övre halvan (rockor ovanifrån). Rundas av från kanten in mot mitten"""
    def __init__(s, p):
        s.p = p; s.L = p.get('L', 820.0); K = p['kontur']; K = K + [(x, -y) for x, y in K[::-1] if abs(y) > 1e-6] if p.get('spegel') else K; s.K = [(NOSE - x * s.L, CY + y * s.L) for x, y in K]; ys = [y for _, y in s.K]
        s.top, s.bot = CY - min(ys), max(ys) - CY; s.hmax = (s.top + s.bot) / 2; s.ped_x = min(x for x, _ in s.K); s.tm = .4; s.hump = 0; s.rng = random.Random(p.get('fro', p['id'])); s.cap_rx = 0; s.cap_cy = CY
    def pos(s, t, v): return NOSE - t * s.L, CY + v * s.hmax
    def ram(s, t): return (-1.0, 0.0), (0.0, 1.0)
    def x(s, t): return NOSE - t * s.L
    def yt(s, t): return CY - s.hmax
    def yb(s, t): return CY + s.hmax
    def axis(s, t): return CY
    def body_path(s):
        K = s.K; n = len(K); s.bbox_pts = []
        for i in range(n):
            p0, p1, p2, p3 = K[i - 1], K[i], K[(i + 1) % n], K[(i + 2) % n]
            for u in np.linspace(0, 1, 14, endpoint=False): s.bbox_pts.append(tuple(.5 * (2 * p1[k] + (p2[k] - p0[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * u ** 3) for k in (0, 1)))
        return 'M ' + P(s.bbox_pts) + ' Z'
    def falt(s, X, Y):
        k = (X[0, 1] - X[0, 0]); m = Image.new('L', (X.shape[1], X.shape[0]), 0); ImageDraw.Draw(m).polygon([((x - X[0, 0]) / k, (y - Y[0, 0]) / k) for x, y in s.bbox_pts], fill=255); e = distance_transform_edt(np.array(m) > 0) * k; R = s.p.get('rund', .5) * e.max()
        z = gaussian_filter(np.sqrt(np.clip(1 - (1 - np.clip(e / R, 0, 1)) ** 2, 0, 1)) * R, R / k * .09); s.djup = z / R; return (NOSE - X) / s.L, (Y - CY) / s.hmax, np.full(X.shape, s.hmax), np.clip(-np.gradient(z, axis=0) / k * .75 - np.gradient(z, axis=1) / k * .12, -1.2, 1.2)


class Slinga(Fish):
    """Kropp längs en böjd linje. linje = [(x bakåt från nosen, y uppåt)] i delar av L, radie = [(t, uppåt, nedåt)]"""
    def __init__(s, p):
        s.p = p; s.L = p.get('L', 820.0); C = [(NOSE - x * s.L, CY - y * s.L) for x, y in p['linje']]; pts = []
        for i in range(len(C) - 1):      # catmull-rom, tätt samplad
            p0, p1, p2, p3 = C[max(i - 1, 0)], C[i], C[i + 1], C[min(i + 2, len(C) - 1)]
            for u in np.linspace(0, 1, 60, endpoint=False):
                pts.append(tuple(.5 * (2 * p1[k] + (p2[k] - p0[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * u ** 3) for k in (0, 1)))
        pts = np.array(pts + [C[-1]]); d = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]; s.langd = d[-1]; q = np.linspace(0, 1, 900)
        s.C = np.stack([np.interp(q * s.langd, d, pts[:, k]) for k in (0, 1)], 1); g = np.gradient(s.C, axis=0); g = np.stack([gaussian_filter(g[:, k], 6, mode='nearest') for k in (0, 1)], 1); s.G = g / np.hypot(g[:, 0], g[:, 1])[:, None]
        s.Nn = np.stack([s.G[:, 1], -s.G[:, 0]], 1); k = p.get('nos', .7); s._t = kurva([(a, b) for a, b, _ in p['radie']], k); s._b = kurva([(a, c) for a, _, c in p['radie']], k)
        s.top = float(s._t(q).max() * s.L); s.bot = float(s._b(q).max() * s.L); s.hmax = (s.top + s.bot) / 2; s.ped_x = s.C[-1, 0]; s.tm = .3; s.hump = 0; s.rng = random.Random(p.get('fro', p['id']))
    def _i(s, t): return int(np.clip(t, 0, 1) * 899)
    def pos(s, t, v):
        i = s._i(t); r = float((s._t if v < 0 else s._b)(min(max(t, 0), 1))) * s.L; return s.C[i, 0] + s.Nn[i, 0] * r * v, s.C[i, 1] + s.Nn[i, 1] * r * v
    def ram(s, t): i = s._i(t); return tuple(s.G[i]), tuple(s.Nn[i])
    def x(s, t): return float(s.C[s._i(t), 0])
    def yt(s, t): return s.pos(t, -1)[1]
    def yb(s, t): return s.pos(t, 1)[1]
    def axis(s, t): return float(s.C[s._i(t), 1])
    def falt(s, X, Y):
        h, w = X.shape; d, i = cKDTree(s.C).query(np.stack([X.ravel(), Y.ravel()], 1)); D = np.stack([X.ravel(), Y.ravel()], 1) - s.C[i]; T = i / 899 + (D * s.G[i]).sum(1) / s.langd * (d < s.hmax * 6); n = (D * s.Nn[i]).sum(1); q = np.clip(T, 0, 1)
        r = np.maximum(np.where(n < 0, s._t(q), s._b(q)) * s.L, 1); m = np.where(n < 0, -1, 1) * d / r; ljus = m * s.Nn[i, 1] + m * s.Nn[i, 0] * -.25
        return T.reshape(h, w), m.reshape(h, w), r.reshape(h, w), ljus.reshape(h, w)
    def body_path(s):
        ts = [(1 - math.cos(math.pi * i / 200)) / 2 for i in range(201)]; upp = [s.pos(t, -1) for t in ts]; ner = [s.pos(t, 1) for t in ts][::-1]
        r = (float(s._t(0)) + float(s._b(0))) / 2 * s.L; c = s.pos(0, 0); g, n = s.ram(0); s.cap_rx = r * s.p.get('nose_cap', .8); s.cap_cy = (upp[0][1] + ner[-1][1]) / 2; mx, my = (upp[0][0] + ner[-1][0]) / 2, s.cap_cy
        cap = [(mx - g[0] * s.cap_rx * math.cos(a) + n[0] * r * math.sin(a), my - g[1] * s.cap_rx * math.cos(a) + n[1] * r * math.sin(a)) for a in [math.pi / 2 - math.pi * i / 16 for i in range(1, 16)]]
        s.bbox_pts = upp + ner + cap; return 'M ' + P(s.bbox_pts) + ' Z'


# ================= duken: färgen räknas ut för varje pixel =================
class Duk:
    def __init__(d, F, x0, y0, w, h, skala):
        d.F, d.L, d.s = F, F.L, skala; W, H = max(2, round(w * skala)), max(2, round(h * skala)); d.x0, d.y0 = x0, y0
        d.X, d.Y = np.meshgrid(x0 + (np.arange(W) + .5) / skala, y0 + (np.arange(H) + .5) / skala); d.T, d.V, d.H, d.ljus = F.falt(d.X, d.Y)
        d.rgb = np.zeros((H, W, 3)); d.R = np.random.default_rng(F.rng.randrange(1 << 30)); d._brus = {}
    def rygga(d, stopp, v=None):
        v = (d.V + 1) / 2 if v is None else v; o = [a for a, _ in stopp]; c = np.array([rgb(x) for _, x in stopp]); return np.stack([np.interp(v, o, c[:, k]) for k in range(3)], -1)
    def lagg(d, farg, a): a = np.clip(a, 0, 1)[..., None]; d.rgb = d.rgb * (1 - a) + (farg if isinstance(farg, np.ndarray) and farg.ndim == 3 else rgb(farg)) * a
    def brus(d, skala, fro=0):
        """mjukt brus, ungefär -1 till 1, med fläckar i storleken skala (del av L)"""
        n = (round(skala * 1e4), fro)
        if n not in d._brus:
            H, W = d.T.shape; g = max(1, skala * d.L * d.s / 6); h, w = int(H / g) + 3, int(W / g) + 3; b = gaussian_filter(np.random.default_rng(fro * 7919 + round(skala * 1e4)).standard_normal((h, w)), 1.6)
            b = zoom(b, (H / h, W / w), order=1); b = np.pad(b, ((0, max(0, H - b.shape[0])), (0, max(0, W - b.shape[1]))), mode='edge')[:H, :W]; d._brus[n] = b / (b.std() * 2)
        return d._brus[n]
    def px(d, t, v): return d.F.pos(t, v)
    def pix(d, x, y): return (x - d.x0) * d.s, (y - d.y0) * d.s
    def till(d, pts, slut=False):
        """avståndet (del av L) till en linje genom punkterna (t, v), och hur långt längs linjen man är"""
        xy = [d.pix(*d.px(t, v)) for t, v in pts]; n = 24; ut = []
        for i in range(len(xy) - 1):
            p0, p1, p2, p3 = xy[max(i - 1, 0)], xy[i], xy[i + 1], xy[min(i + 2, len(xy) - 1)]
            for u in np.linspace(0, 1, n, endpoint=False): ut.append(tuple(.5 * (2 * p1[k] + (p2[k] - p0[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * u ** 3) for k in (0, 1)))
        ut.append(xy[-1]); m = np.zeros(d.T.shape, np.int32); im = Image.fromarray(m); dr = ImageDraw.Draw(im)
        for i in range(len(ut) - 1): dr.line([ut[i], ut[i + 1]], fill=i + 1)
        m = np.array(im)
        if not m.any(): return np.full(d.T.shape, 9.0), np.zeros(d.T.shape)
        a, (iy, ix) = distance_transform_edt(m == 0, return_indices=True); return a / d.s / d.L, m[iy, ix] / len(ut)
    def png(d, rgb_): b = io.BytesIO(); Image.fromarray(np.clip(rgb_, 0, 255).astype(np.uint8)).save(b, 'PNG', compress_level=3); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()


# ---------------- mönster: varje funktion ger ett lager(duk) ----------------
def _inne(d, avst, mjuk): return np.clip(.5 - avst * d.L / mjuk, 0, 1)      # avst < 0 = inne i figuren, i delar av L


def band(t, w, farg, op=1, lut=0, boj=0, v=None, mjuk=5, kant=None, vag=0, vs=.04):
    """tvärband vid t. w = halva bredden (tal eller [(v, w)]), lut och boj = hur det flyttar sig bakåt mot buken, v = (från, till), kant = (färg, bredd)"""
    def f(d):
        q = np.clip(d.V, -1.6, 1.6); a = np.abs(d.T - (som(t)(q) if isinstance(t, (list, tuple)) else t) - lut * q - boj * q * q + vag * d.brus(vs, 3)) - som(w)(q)
        m = 1 if v is None else trappa(v[0] - .06, v[0] + .06, d.V) * (1 - trappa(v[1] - .06, v[1] + .06, d.V))
        if isinstance(w, (list, tuple)): m = m * trappa(0, .003, som(w)(q))      # inget kvar där bandet har smalnat av till noll
        if kant: d.lagg(kant[0], _inne(d, a - kant[1], mjuk) * m * op)
        d.lagg(farg, _inne(d, a, mjuk) * m * op)
    return f


def banden(n, t0, t1, w, farg, **k):
    L = [band(lerp(t0, t1, i / max(1, n - 1)), w if not callable(w) else w(i / max(1, n - 1)), farg, **k) for i in range(n)]
    return lambda d: [g(d) for g in L] and None


def langs(v, w, farg, op=1, t=(-.2, 1.3), mjuk=5, kant=None, smal=.7, vag=0, bryt=None):
    """rand längs kroppen vid v (tal eller [(t, v)]). w = halva tjockleken. bryt = (längd, andel) gör den prickad"""
    def f(d):
        s = np.clip(d.H / d.F.hmax, .02, 1.4) ** smal; a = np.abs((d.V - som(v)(d.T)) * d.H / d.L + vag * d.brus(.05, 5)) - som(w)(d.T) * s
        m = trappa(t[0] - .012, t[0] + .012, d.T) * (1 - trappa(t[1] - .012, t[1] + .012, d.T))
        if bryt: m = m * trappa(-.12, .12, np.sin(d.T / bryt[0] * 6.283) + bryt[1])
        if kant: d.lagg(kant[0], _inne(d, a - kant[1], mjuk) * m * op)
        d.lagg(farg, _inne(d, a, mjuk) * m * op)
    return f


def linje(pts, w, farg, op=1, mjuk=4, kant=None):
    """fri linje genom punkterna (t, v). w = halva tjockleken, tal eller [(0-1 längs linjen, w)]"""
    def f(d):
        a, u = d.till(pts); a = a - som(w)(u)
        if kant: d.lagg(kant[0], _inne(d, a - kant[1], mjuk) * op)
        d.lagg(farg, _inne(d, a, mjuk) * op)
    return f


def flack(t, v, rx, ry, farg, op=1, rot=0, mjuk=6, kant=None, kant2=None):
    def f(d):
        x, y = d.px(t, v); X, Y = (d.X - x) / d.L, (d.Y - y) / d.L; c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot)); a = np.hypot((X * c + Y * s) / rx, (Y * c - X * s) / ry); m = min(rx, ry); a = (a - 1) * m
        if kant2: d.lagg(kant2[0], _inne(d, a - kant[1] - kant2[1], mjuk) * op)
        if kant: d.lagg(kant[0], _inne(d, a - kant[1], mjuk) * op)
        d.lagg(farg, _inne(d, a, mjuk) * op)
    return f


def yta(villkor, farg, op=1):
    """färga där villkor(T, V, duk) (0-1) säger"""
    return lambda d: d.lagg(d.rygga(farg) if isinstance(farg, (list, tuple)) and isinstance(farg[0], (list, tuple)) else farg, villkor(d.T, d.V, d) * op)


def framfor(t, farg, op=1, boj=.03, lut=0, mjuk=.012): return yta(lambda T, V, d: 1 - trappa(-mjuk, mjuk, T - t + boj * np.clip(V, -1.3, 1.3) ** 2 - lut * V), farg, op)      # huvudet
def bakom(t, farg, op=1, boj=.03, lut=0, mjuk=.012): return yta(lambda T, V, d: trappa(-mjuk, mjuk, T - t + boj * np.clip(V, -1.3, 1.3) ** 2 - lut * V), farg, op)
def under(v, farg, op=1, mjuk=.12): return yta(lambda T, V, d: trappa(-mjuk, mjuk, V - som(v)(T)), farg, op)
def over(v, farg, op=1, mjuk=.12): return yta(lambda T, V, d: 1 - trappa(-mjuk, mjuk, V - som(v)(T)), farg, op)


def _strosa(d, avst, t, v, ryck=.0):
    """jämnt utspridda punkter (minst avst isär) i rutan t, v i kroppens koordinater"""
    R, F, ut, g = d.R, d.F, [], {}; m = avst * d.L
    for _ in range(int(9 * (t[1] - t[0]) * d.L * 2 * F.hmax * (v[1] - v[0]) / 2 / m ** 2) + 20):
        a, b = R.uniform(*t), R.uniform(*v); x, y = F.pos(a, b); i, j = int(x // m), int(y // m)
        if all((x - q[0]) ** 2 + (y - q[1]) ** 2 >= m * m for k in (-1, 0, 1) for l in (-1, 0, 1) for q in g.get((i + k, j + l), ())): g.setdefault((i, j), []).append((x, y)); ut.append((x, y, a, b))
    return ut


def prickar(avst, r, farg, t=(0, 1), v=(-1, 1), op=1, kant=None, mjuk=3, vari=.25, avlang=1, krymp=.35, ut=0):
    """jämnt spridda prickar. avst = minsta avståndet, r = storleken, kant = (färg, bredd), krymp = mindre där kroppen är smal, ut = fortsätter så långt utanför kroppen (fenorna)"""
    def f(d):
        A = np.zeros(d.T.shape); K = np.zeros(d.T.shape)
        for x, y, a, b in _strosa(d, avst, (t[0], t[1] + (.25 if ut and t[1] >= 1 else 0)), (v[0] - (ut if v[0] <= -1 else 0), v[1] + (ut if v[1] >= 1 else 0))):
            R_ = (r(a, b) if callable(r) else r) * d.R.uniform(1 - vari, 1 + vari) * (1 - krymp + krymp * min(1, (d.F.yb(min(1, a)) - d.F.yt(min(1, a))) / 2 / d.F.hmax if isinstance(d.F, Rak) else 1)); m = (R_ * avlang + (kant[1] if kant else 0) + .012) * d.L * d.s; cx, cy = d.pix(x, y)
            i0, i1, j0, j1 = int(max(0, cy - m)), int(min(A.shape[0], cy + m + 1)), int(max(0, cx - m)), int(min(A.shape[1], cx + m + 1))
            if i0 >= i1 or j0 >= j1: continue
            q = np.hypot((d.X[i0:i1, j0:j1] - x) / d.L / avlang, (d.Y[i0:i1, j0:j1] - y) / d.L) - R_; A[i0:i1, j0:j1] = np.maximum(A[i0:i1, j0:j1], _inne(d, q, mjuk))
            if kant: K[i0:i1, j0:j1] = np.maximum(K[i0:i1, j0:j1], _inne(d, q - kant[1], mjuk))
        if kant: d.lagg(kant[0], K * op)
        d.lagg(farg, A * op)
    return f


def rutor(avst, w, farg, t=(0, 1), v=(-1, 1), op=1, mjuk=4, ut=.3):
    """nät mellan fläckarna (bikaka): farg är linjerna, w halva linjebredden"""
    def f(d):
        P_ = np.array([(x, y) for x, y, _, _ in _strosa(d, avst, (t[0] - .05, t[1] + .2), (v[0] - ut, v[1] + ut))]); X, Y = d.X[::2, ::2], d.Y[::2, ::2]
        a, _ = cKDTree(P_).query(np.stack([X.ravel(), Y.ravel()], 1), k=2); q = ((a[:, 1] - a[:, 0]) / 2).reshape(X.shape); q = zoom(q, 2, order=1)[:d.T.shape[0], :d.T.shape[1]]; q = np.pad(q, ((0, d.T.shape[0] - q.shape[0]), (0, d.T.shape[1] - q.shape[1])), mode='edge')
        m = trappa(t[0] - .02, t[0] + .02, d.T) * (1 - trappa(t[1] - .02, t[1] + .02, d.T)) * trappa(v[0] - .1, v[0] + .05, d.V) * (1 - trappa(v[1] - .05, v[1] + .1, d.V)); d.lagg(farg, _inne(d, q / d.L - w, mjuk) * m * op)
    return f


def slingor(skala, farg, trosk=0, op=1, t=(-.1, 1.3), v=(-9, 9), avlang=(1, 1), fro=1, mjuk=.35, var=None):
    """labyrintmönster (som hos kartblåsfisken, mandarinfisken och papegojfiskarnas huvud). trosk > 0 ger fristående fläckar, < 0 hål. avlang = (längs, tvärs)"""
    def f(d):
        H, W = d.T.shape; z = max(1.0, skala * d.L * d.s / 9); h, w = int(H / z) + 2, int(W / z) + 2; R = np.random.default_rng(fro * 101 + 7); a = R.standard_normal((h, w)); s = 9 / 4.4
        for _ in range(26): b = gaussian_filter(a, (s * avlang[1], s * avlang[0])) - gaussian_filter(a, (s * avlang[1] * 1.6, s * avlang[0] * 1.6)); a = np.tanh(b / b.std() * 1.6 - trosk * .6)
        b = gaussian_filter(b / b.std(), .7); b = zoom(b, (H / h, W / w), order=1); b = np.pad(b, ((0, max(0, H - b.shape[0])), (0, max(0, W - b.shape[1]))), mode='edge')[:H, :W]
        m = trappa(t[0] - .015, t[0] + .015, d.T) * (1 - trappa(t[1] - .015, t[1] + .015, d.T)) * trappa(v[0] - .08, v[0] + .08, d.V) * (1 - trappa(v[1] - .08, v[1] + .08, d.V))
        if var is not None: m = m * var(d.T, d.V, d)
        d.lagg(farg, trappa(-mjuk, mjuk, b - trosk) * m * op)
    return f


def moln(skala, farg, trosk=.3, op=.6, mjuk=.35, t=(-.2, 1.4), v=(-9, 9), fro=1, var=None):
    """oregelbundna fläckar"""
    def f(d):
        b = d.brus(skala, fro) + .45 * d.brus(skala * .42, fro + 50); m = trappa(t[0] - .03, t[0] + .03, d.T) * (1 - trappa(t[1] - .03, t[1] + .03, d.T)) * trappa(v[0] - .15, v[0] + .15, d.V) * (1 - trappa(v[1] - .15, v[1] + .15, d.V))
        if var is not None: m = m * var(d.T, d.V, d)
        d.lagg(farg, trappa(trosk - mjuk, trosk + mjuk, b) * m * op)
    return f


def fjall(storlek=.03, op=.5, t=(.2, 1), v=(-1, 1), mork='#14190a', ljus='#fffbe0', prick=None, kant=None):
    """fjäll som följer kroppen och blir mindre mot stjärten. prick = färg mitt i varje fjäll, kant = färg i kanten"""
    def f(d):
        q = np.linspace(0, 1.05, 500); F = d.F; hh = np.array([(F._t(min(1, a)) + F._b(min(1, a))) / 2 * F.L for a in q]) / F.hmax; g = storlek * (.45 + .55 * np.clip(hh, 0, 1)); U = np.interp(d.T, q, np.r_[0, np.cumsum(np.diff(q) / g[1:])]); z = np.interp(d.T, q, g); W = d.V * d.H / d.L / z * 1.05
        fr = np.full(d.T.shape, -1.0); klar = np.zeros(d.T.shape, bool); mitt = np.zeros(d.T.shape)
        j0 = np.round(W * 2)
        kand = []
        for dj in (-1, 0, 1):
            j = j0 + dj; o = .5 * (j % 2)
            for di in (-1, 0, 1): i = np.round(U - o) + di; kand.append((i + o, j / 2))
        # det främsta fjället som täcker pixeln syns
        bast = np.full(d.T.shape, 1e9)
        for u, w in kand:
            r = np.hypot((U - u) / .74, (W - w) / .56); ok = (r < 1) & (u < bast); bast = np.where(ok, u, bast); fr = np.where(ok, 1 - r, fr); mitt = np.where(ok, np.hypot(U - u - .12, W - w), mitt)
        bak = np.clip(fr, 0, 1); m = trappa(t[0] - .015, t[0] + .03, d.T) * (1 - trappa(t[1] - .04, t[1] + .03, d.T)) * trappa(v[0] - .1, v[0] + .1, d.V) * (1 - .55 * trappa(.3, 1, d.V)) * (1 - trappa(v[1] - .1, v[1] + .1, d.V))
        if prick: d.lagg(prick, (1 - trappa(.12, .3, mitt)) * m * op)
        if kant: d.lagg(kant, (1 - trappa(.1, .3, bak)) * m * op)
        d.lagg(mork, (1 - trappa(.02, .16, bak)) * m * op * .62); d.lagg(ljus, trappa(.1, .2, bak) * (1 - trappa(.2, .42, bak)) * m * op * .34)
    return f


def sidolinje(farg='#2a2a1e', op=.4, w=.0022, v=-.25, bage=.3, t=(.2, .99)):
    """sidolinjen, i en mjuk båge efter ryggen"""
    return langs([(t[0], v - bage), (lerp(t[0], t[1], .35), v - bage * .8), (lerp(t[0], t[1], .75), v * .5), (t[1], 0)], w, farg, op, t=t, mjuk=2.5, smal=0)


def skrapa(antal, farg, op=.4, t=(.2, 1), v=(-.9, .6), w=.0025):
    """fina streck längs kroppen"""
    def f(d):
        for i in range(antal): a = lerp(v[0], v[1], (i + .5) / antal); langs(a, w, farg, op, t=t, mjuk=3)(d)
    return f


# ================= fenor =================
def fena(t0, t1, h, lut=.35, farg=('#6f7334', '#b8a768'), op=(.92, .55), taggar=0, n=None, bagig=.2, stral='rgba(30,26,12,.42)', sw=1.9, kant=None, rand=(), prick=None, oga=None, monster=False, trad=(), boj=.04, inne=.02, framkant=None, mop=.92):
    """en rygg- eller analfena. h = [(0-1 längs fenan, höjd)], lut = bakåtlutning (tal eller (fram, bak)), taggar = så stor del längst fram som är taggstrålar,
    kant = (färg, bredd 0-1), rand = [(höjd 0-1, bredd, färg)], monster = kroppens mönster fortsätter, trad = [(läge, längd, bakåt)] förlängda strålar"""
    return dict(slag='fena', t0=t0, t1=t1, h=h if isinstance(h, list) else [(0, h * .6), (.3, h), (.8, h * .8), (1, h * .3)], lut=lut, farg=farg, op=op, taggar=taggar, n=n, bagig=bagig, stral=stral, sw=sw, kant=kant, rand=rand, prick=prick, oga=oga, monster=monster, trad=trad, boj=boj, inne=inne, framkant=framkant, mop=mop)


def stjart(typ='gaffel', l=.2, h=.19, djup=.5, farg=('#6f7334', '#b8a768'), op=(.95, .62), n=17, stral='rgba(30,26,12,.4)', sw=1.9, kant=None, rand=(), prick=None, monster=False, sida=None, trad=0, buk=None, mop=.92, runda=.0, ned=1, upp=1, oga=None):
    """typ: gaffel, mane (tonfisk), rak, rund, konkav, spets, haj. djup = klykans djup, sida = (färg, bredd) längs över- och underkanten, trad = förlängda hörn, upp och ned = lobernas storlek"""
    return dict(slag='stjart', typ=typ, l=l, h=h, djup=djup, farg=farg, op=op, n=n, stral=stral, sw=sw, kant=kant, rand=rand, prick=prick, monster=monster, sida=sida, trad=trad, buk=buk, mop=mop, runda=runda, ned=ned, upp=upp, oga=oga, framkant=None)


def sidfena(t, v, l, vinkel=12, b=.5, typ='rund', farg=('#c98a35', '#f0c070'), op=(.8, .35), n=11, stral='rgba(60,40,10,.35)', sw=1.6, kant=None, rand=(), prick=None, rot=.035, monster=False, oga=None, framkant=None, mop=.9, trad=()):
    """bröstfena eller bukfena. l = längd, vinkel = nedåt från rakt bakåt, b = bredd mot längd, typ: rund, spets (lång och smal), vinge"""
    return dict(slag='sida', t=t, v=v, l=l, vinkel=vinkel, b=b, typ=typ, farg=farg, op=op, n=n, stral=stral, sw=sw, kant=kant, rand=rand, prick=prick, rot=rot, monster=monster, oga=oga, framkant=framkant, mop=mop, trad=trad)


class Bygg(Builder):
    def __init__(b, p):
        b.p = p; b.F = (Slinga if 'linje' in p else Blad if 'kontur' in p else Rak)(p); b.defs = []; b.uid = 0; b.extra_pts = []; b.vill_mono = False

    # strålar = [(fäste, mittpunkt, spets)]: allt som är fena ritas av den här
    def vav(b, stralar, s, kontur=None):
        B, M, S = zip(*stralar); b.extra_pts += list(S) + [((x[0] + 2 * m[0] + y[0]) / 4, (x[1] + 2 * m[1] + y[1]) / 4) for x, m, y in stralar]
        q = lambda i, f: tuple((1 - f) ** 2 * B[i][k] + 2 * f * (1 - f) * M[i][k] + f * f * S[i][k] for k in (0, 1)); n = len(S)
        kant = kontur or catmull(S)
        d = f'M {B[0][0]:.1f} {B[0][1]:.1f} Q {M[0][0]:.1f} {M[0][1]:.1f} {S[0][0]:.1f} {S[0][1]:.1f} {kant}Q {M[-1][0]:.1f} {M[-1][1]:.1f} {B[-1][0]:.1f} {B[-1][1]:.1f} L {P(B[::-1])} Z'
        c = b.nid('vc'); b.defs.append(f'<clipPath id="{c}"><path d="{d}"/></clipPath>'); F, op, N = s['farg'], s['op'], 26; o = ''
        for k in range(N):      # färgen i smala remsor från fästet till kanten
            f = (k + .5) / N; col = hexa([np.interp(f, np.linspace(0, 1, len(F)), [rgb(c_)[j] for c_ in F]) for j in range(3)]); a = lerp(op[0], op[1], f ** 1.3)
            for (h, br, fc) in s['rand']:
                if abs(f - h) < br: col = fc; a = max(a, .85)
            if s['kant'] and f > 1 - s['kant'][1]: col = s['kant'][0]; a = max(a, .88)
            f0, f1 = (k / N if k else -.02), ((k + 1) / N if k < N - 1 else 1.06); o += f'<path d="M {P([q(i, f0) for i in range(n)])} L {P([q(i, f1) for i in range(n)][::-1])} Z" fill="{col}" fill-opacity="{a:.3f}"/>'
        ut = f'<g clip-path="url(#{c})"><g shape-rendering="crispEdges" filter="url(#b1)">{o}</g>'
        if s['monster']: b.vill_mono = True; ut += f'<use href="#mono" opacity="{s["mop"]}"/>'
        if s.get('prick'):
            ant, fc, r0, r1 = s['prick']; R = b.F.rng; ut += f'<g fill="{fc}">'
            for _ in range(ant): i = R.randrange(n); x, y = q(i, R.uniform(.12, .9)); r = b.F.L * R.uniform(r0, r1); ut += f'<ellipse cx="{x+R.uniform(-9,9):.1f}" cy="{y+R.uniform(-9,9):.1f}" rx="{r:.1f}" ry="{r*.85:.1f}" opacity="{R.uniform(.7,1):.2f}"/>'
            ut += '</g>'
        if s.get('oga'):
            u, f, r, *K = s['oga']; x, y = q(min(n - 1, round(u * (n - 1))), f)
            for i, fc in enumerate(K): ut += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*b.F.L*(1-i*.28):.1f}" fill="{fc}" filter="url(#b1)"/>'
        if s.get('sida'):      # mörka eller färgade kanter upptill och nertill på stjärten
            fc, w = s['sida']
            for i in (0, n - 1): ut += f'<path d="M {B[i][0]:.1f} {B[i][1]:.1f} Q {M[i][0]:.1f} {M[i][1]:.1f} {S[i][0]:.1f} {S[i][1]:.1f}" fill="none" stroke="{fc}" stroke-width="{w*2*b.F.L:.1f}" stroke-linecap="round" filter="url(#b1)"/>'
        st = ''.join(f'<path d="M {B[i][0]:.1f} {B[i][1]:.1f} Q {M[i][0]:.1f} {M[i][1]:.1f} {lerp(B[i][0], S[i][0], .985):.1f} {lerp(B[i][1], S[i][1], .985):.1f}"/>' for i in range(n))
        ut += f'<g stroke="{s["stral"]}" stroke-width="{s["sw"]}" fill="none" stroke-linecap="round">{st}</g>'
        ut += f'<path d="M {P(B)}" fill="none" stroke="rgba(10,12,4,.4)" stroke-width="16" filter="url(#b8)"/></g>'
        if s.get('framkant'): fc, w = s['framkant']; ut += f'<path d="M {B[0][0]:.1f} {B[0][1]:.1f} Q {M[0][0]:.1f} {M[0][1]:.1f} {S[0][0]:.1f} {S[0][1]:.1f}" fill="none" stroke="{fc}" stroke-width="{w}" stroke-linecap="round"/>'
        return ut + f'<path d="{d}" fill="none" stroke="rgba(25,20,8,.2)" stroke-width="1.4"/>'

    def ryggfena(b, s, sida):
        F, L = b.F, b.F.L; langd = (s['t1'] - s['t0']) * (F.L if isinstance(F, Rak) else F.langd); n = s['n'] or max(6, min(34, round(langd / 19))); H = kurva(s['h']); sg = -1 if sida == 'rygg' else 1; ra = []
        for i in range(n):
            u = i / (n - 1); t = lerp(s['t0'], s['t1'], u); g, nn = F.ram(t); x, y = F.pos(t, sg * (1 - s['inne'])); h = float(H(u)) * L; l = lerp(*s['lut'], u) if isinstance(s['lut'], tuple) else s['lut']
            tx, ty = x + nn[0] * sg * h + g[0] * l * h, y + nn[1] * sg * h + g[1] * l * h; mx, my = (x + tx) / 2 - g[0] * s['boj'] * h, (y + ty) / 2 - g[1] * s['boj'] * h; ra.append(((x, y), (mx, my), (tx, ty)))
        nt = round(s['taggar'] * n) if s['taggar'] <= 1 else int(s['taggar']); k = ''; S = [r[2] for r in ra]
        if nt:      # taggstrålarna sticker upp lite, och huden mellan dem är bågformad
            for i in range(1, nt):
                a, c = S[i - 1], S[i]; ba, bb = ra[i - 1][0], ra[i][0]; k += f'Q {lerp((a[0]+c[0])/2, (ba[0]+bb[0])/2, s["bagig"]):.1f} {lerp((a[1]+c[1])/2, (ba[1]+bb[1])/2, s["bagig"]):.1f} {c[0]:.1f} {c[1]:.1f} '
            k += catmull(S[nt - 1:]) if nt < n else ''
        ut = ''
        for u, l, back in s['trad']:
            i = round(u * (n - 1)); a, c = ra[i][0], ra[i][2]; e = (c[0] - back * L, c[1] + sg * l * L); fc = s['kant'][0] if s['kant'] else s['farg'][-1]; b.extra_pts.append(e)
            w = 9 if len(s['trad']) < 3 else 6; dx, dy = c[0] - a[0], c[1] - a[1]; ut += f'<path d="M {lerp(a[0],c[0],.55):.1f} {lerp(a[1],c[1],.55):.1f} Q {c[0]+dx*.35:.1f} {c[1]+dy*.35:.1f} {e[0]:.1f} {e[1]:.1f} Q {c[0]+dx*.3-w:.1f} {c[1]+dy*.3+2:.1f} {lerp(a[0],c[0],.55)-w:.1f} {lerp(a[1],c[1],.55):.1f} Z" fill="{fc}" opacity=".92" stroke="rgba(25,20,8,.2)" stroke-width="1"/>'
        return ut + b.vav(ra, s, k or None)

    def stjartfena(b, s):
        F, L = b.F, b.F.L; g, nn = F.ram(1); px, py = F.pos(1, 0); R = abs(F.yb(1) - F.yt(1)) / 2 if isinstance(F, Rak) else b.p.get('ped', .015) * L if isinstance(F, Blad) else (float(F._t(1)) + float(F._b(1))) / 2 * L; n = s['n']; l, h, dj, typ = s['l'] * L, s['h'] * L, s['djup'], s['typ']; ra = []
        W = lambda a, c: (px + g[0] * a + nn[0] * c, py + g[1] * a + nn[1] * c)      # a = bakåt, c = nedåt
        for i in range(n):
            q = i / (n - 1) * 2 - 1; aq = abs(q); hh = h * (s['ned'] if q > 0 else s['upp']); ll = l * lerp(1, s['ned'] if q > 0 else s['upp'], .6)
            if typ in ('gaffel', 'mane'): x, y = ll * (1 - dj * (1 - aq ** (1.15 if typ == 'gaffel' else 1.7))), hh * q * (1 if typ == 'gaffel' else (aq ** -.12 if aq else 1))
            elif typ == 'rund': a = q * 1.16; x, y = ll * (math.cos(a) ** .8 * .86 + .14), hh * math.sin(a) / math.sin(1.16)
            elif typ == 'rak': x, y = ll * (1 - .06 * aq ** 6 - s['runda'] * aq ** 2.5), hh * q
            elif typ == 'konkav': x, y = ll * (1 - dj * (1 - aq ** 2)), hh * q
            elif typ == 'haj': break
            elif typ == 'spets': x, y = ll * (1 - aq ** 1.4 * .96), hh * q * (1 - .0 * aq)
            bas = W(-14 - 8 * (1 - aq), q * R * .96); b2 = s['buk'] if s['buk'] is not None else (.62 if typ == 'mane' else .42 if typ in ('gaffel', 'konkav') else .5)
            ra.append((bas, W(x * (.33 if typ != 'mane' else .2), y * b2 + q * R * .4), W(x, y)))
        if typ == 'haj':      # lång övre lob, kort undre. djup = hur djup vinkeln är mellan loberna, ned = undre lobens storlek
            N_ = s['ned']; Kx = [1, .97, .88, .72, .56, lerp(.6, .34, dj), lerp(.55, .34, dj), .44 + .1 * N_, .5 + .12 * N_]; Ky = [-1, -.9, -.78, -.6, -.36, -.1, .1 * N_, .62 * N_, N_]; ra = []
            for i, (kx, ky) in enumerate(zip(Kx, Ky)): q = i / 8 * 2 - 1; ra.append((W(-16, q * R * .96), W(kx * l * .42, ky * h * .34 + q * R * .55), W(kx * l, ky * h)))
        ut = ''
        if s['trad']:
            fc = s['sida'][0] if s['sida'] else s['farg'][-1]
            for i, sg in ((0, -1), (n - 1, 1)):
                a, c, e = ra[i]; z = W((s['l'] + s['trad']) * L, sg * h * 1.12); b.extra_pts.append(z); ut += f'<path d="M {lerp(c[0],e[0],.5):.1f} {lerp(c[1],e[1],.5):.1f} Q {e[0]:.1f} {e[1]-2:.1f} {z[0]:.1f} {z[1]:.1f} Q {e[0]+4:.1f} {e[1]-sg*12:.1f} {lerp(c[0],e[0],.5)-8:.1f} {lerp(c[1],e[1],.5)-sg*8:.1f} Z" fill="{fc}" opacity=".9"/>'
        return ut + b.vav(ra, s)

    def sidofena(b, s):
        F, L = b.F, b.F.L; x0, y0 = F.pos(s['t'], s['v']); g, nn = F.ram(s['t']); a0 = math.radians(s['vinkel']); l, w, n = s['l'] * L, s['l'] * s['b'] * L, s['n']; r0 = s['rot'] * L; ra = []
        ux, uy = g[0] * math.cos(a0) + nn[0] * math.sin(a0), g[1] * math.cos(a0) + nn[1] * math.sin(a0); wx, wy = -uy, ux; sg = 1 if wx * nn[0] + wy * nn[1] > 0 else -1; wx *= sg; wy *= sg      # u = längs fenan, w = tvärs, nedåt
        for i in range(n):
            q = i / (n - 1) * 2 - 1
            if s['typ'] == 'rund': a = q * 1.1; x, y = l * (.34 + .66 * math.cos(a) ** .9), w * math.sin(a) * .62
            elif s['typ'] == 'spets': x, y = l * (1 - ((q + 1) / 2) ** .72 * .82), w * ((q + 1) / 2 - .22) * .9
            elif s['typ'] == 'vinge': x, y = l * (1 - ((q + 1) / 2) ** 1.6 * .5), w * (q * .9)
            ba = (x0 + wx * q * r0 - ux * 3, y0 + wy * q * r0 - uy * 3); e = (x0 + ux * x + wx * y, y0 + uy * x + wy * y); ra.append((ba, (x0 + ux * x * .45 + wx * (y * .42 + q * r0 * .5), y0 + uy * x * .45 + wy * (y * .42 + q * r0 * .5)), e))
        ut = ''
        for u, ln, ned in s['trad']: c = ra[round(u * (n - 1))][2]; e = (c[0] + (ux * math.cos(ned) + wx * math.sin(ned)) * ln * L, c[1] + (uy * math.cos(ned) + wy * math.sin(ned)) * ln * L); b.extra_pts.append(e); ut += f'<path d="M {lerp(x0,c[0],.5):.1f} {lerp(y0,c[1],.5):.1f} Q {c[0]:.1f} {c[1]:.1f} {e[0]:.1f} {e[1]:.1f}" fill="none" stroke="{s["farg"][-1]}" stroke-width="4" stroke-linecap="round" opacity=".9"/>'
        return ut + b.vav(ra, s)

    def en(b, s, sida='rygg'): return b.ryggfena(s, sida) if s['slag'] == 'fena' else b.stjartfena(s) if s['slag'] == 'stjart' else b.sidofena(s)

    # ---------------- huvudet ----------------
    def gall(b):
        F, p = b.F, b.p; tg = p.get('gall', .2)
        if not tg: return ''
        styrka = p.get('gallstyrka', 1); hud = p.get('gallfarg', '#d0704a'); V = lambda t, v: F.pos(t, v); djup = abs(F.yb(tg) - F.yt(tg)) if isinstance(F, Rak) else 2 * F.hmax; bow = p.get('gallbage', .16) * djup / F.L; pts = [V(tg - .008 + bow * max(0, math.sin(math.pi * (v + .9) / 1.86)) ** .8, v) for v in np.linspace(-.86, .94, 16)]
        d = f'M {pts[0][0]:.1f} {pts[0][1]:.1f} ' + catmull(pts); sw = max(5, djup * .04); g = b.nid('gg'); x, y = V(tg - djup * .1 / F.L, .22); b.defs.append(f'<radialGradient id="{g}"><stop offset="0" stop-color="{hud}" stop-opacity=".4"/><stop offset="1" stop-color="{hud}" stop-opacity="0"/></radialGradient>')
        s = f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{djup*.15:.1f}" ry="{djup*.22:.1f}" fill="url(#{g})"/>' if p.get('gallfarg', 1) else ''
        s += f'<path d="{d}" fill="none" stroke="rgba(16,16,8,.5)" stroke-width="{sw*2:.1f}" filter="url(#b8)" transform="translate(-{sw:.1f} 0)" opacity="{styrka}"/><path d="{d}" fill="none" stroke="rgba(24,22,10,.55)" stroke-width="2.4" opacity="{styrka}"/><path d="{d}" fill="none" stroke="rgba(255,245,215,.35)" stroke-width="4" filter="url(#b4)" transform="translate({sw*.8:.1f} 0)" opacity="{styrka}"/>'
        fp = [V(tg * .7 + bow * .35 * math.sin(math.pi * (v + .7) / 1.55), v) for v in np.linspace(-.5, .8, 10)]
        return s + (f'<path d="M {fp[0][0]:.1f} {fp[0][1]:.1f} {catmull(fp)}" fill="none" stroke="rgba(24,22,10,.28)" stroke-width="2"/>' if p.get('forlock', 1) else '')

    def munnen(b):
        F, p = b.F, b.p; m = p.get('mun', {})
        if m is None: return ''
        L = F.L; ml = m.get('l', .06) * L; nx, ny = NOSE + F.cap_rx * .9 - m.get('bak', 0) * L, F.cap_cy + m.get('ned', 0) * L; lut = m.get('lut', .15); ex, ey = nx - ml, ny + ml * lut; s = ''
        if m.get('lapp'):      # läppar
            c, w = m['lapp']; w *= L; s += f'<path d="M {nx+w*.1:.1f} {ny-w*.5:.1f} Q {lerp(nx,ex,.4):.1f} {lerp(ny,ey,.3)-w*.55:.1f} {ex:.1f} {ey-w*.1:.1f}" fill="none" stroke="{c}" stroke-width="{w:.1f}" stroke-linecap="round"/><path d="M {nx-w*.4:.1f} {ny+w*.55:.1f} Q {lerp(nx,ex,.4):.1f} {lerp(ny,ey,.6)+w*.7:.1f} {ex+w*.2:.1f} {ey+w*.3:.1f}" fill="none" stroke="{mix(c, "#000000", .12)}" stroke-width="{w:.1f}" stroke-linecap="round"/><path d="M {nx-2:.1f} {ny-w*.7:.1f} Q {lerp(nx,ex,.4):.1f} {lerp(ny,ey,.3)-w*.75:.1f} {ex+w*.4:.1f} {ey-w*.3:.1f}" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="{w*.25:.1f}" stroke-linecap="round"/>'
        s += f'<path d="M {nx+3:.1f} {ny:.1f} Q {lerp(nx,ex,.45):.1f} {lerp(ny,ey,.35):.1f} {ex:.1f} {ey:.1f}" fill="none" stroke="rgba(22,14,6,.72)" stroke-width="{m.get("w", 3.2)}" stroke-linecap="round"/>'
        if not m.get('lapp'): s += f'<path d="M {nx-3:.1f} {ny+7:.1f} Q {lerp(nx,ex,.45):.1f} {lerp(ny,ey,.4)+9:.1f} {ex+5:.1f} {ey+9:.1f}" fill="none" stroke="rgba(255,245,215,.42)" stroke-width="5" filter="url(#b4)"/>'
        if p.get('nasa', 1): o = p.get('oga') or (.08, -.4); t, v = (o[0] if isinstance(o, list) else o)[:2]; x, y = F.pos(t * .52, max(-.62, v * .8)); s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="4" ry="3" fill="rgba(20,16,5,.55)"/>'
        return s

    def ogat(b, t, v, r, iris=GULD, pupill=.55, avlang=1, sken=None):
        x, y = b.F.pos(t, v); r *= b.F.L; g = b.nid('ig'); c0, c1, c2 = iris; b.defs.append(f'<radialGradient id="{g}" cx=".45" cy=".45" r=".6"><stop offset=".35" stop-color="{c0}"/><stop offset=".75" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></radialGradient>'); pr = r * pupill
        return ((f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*2.1:.1f}" fill="{sken}" opacity=".5" filter="url(#b8)"/>' if sken else '') + f'<circle cx="{x:.1f}" cy="{y+2:.1f}" r="{r*1.22:.1f}" fill="rgba(16,14,5,.5)" filter="url(#b4)"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="url(#{g})"/><ellipse cx="{x+r*.08:.1f}" cy="{y+r*.03:.1f}" rx="{pr*avlang:.1f}" ry="{pr:.1f}" fill="#0b0b08"/>'
                f'<ellipse cx="{x-r*.3:.1f}" cy="{y-r*.4:.1f}" rx="{r*.33:.1f}" ry="{r*.22:.1f}" fill="#fff" opacity=".92" transform="rotate(-25 {x-r*.3:.1f} {y-r*.4:.1f})"/><circle cx="{x+r*.45:.1f}" cy="{y+r*.4:.1f}" r="{max(1.4, r*.11):.1f}" fill="#fff" opacity=".55"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="none" stroke="rgba(30,22,5,.55)" stroke-width="2"/>')

    # ---------------- allt ----------------
    def rita(b, bredd=1200):
        F, p = b.F, b.p; kropp = F.body_path(); djup = 2 * F.hmax; bak = fram = ''
        bak += p['bak'](b) if p.get('bak') else ''
        for s in p.get('rygg', []): bak += b.en(s, 'rygg')
        for s in p.get('under', []): bak += b.en(s, 'under')
        if p.get('bakre'):      # fenor på andra sidan kroppen
            for s in p['bakre']: bak = b.en(s) + bak
        if p.get('stjart'): bak += b.en(p['stjart'])
        for s in p.get('buken', []): fram += b.en(s, 'under')
        for s in p.get('brost', []) if isinstance(p.get('brost'), list) else [p['brost']] if p.get('brost') else []: fram += b.en(s)
        huvud = b.gall() + b.munnen(); egna = p['egna'](b) if p.get('egna') else ''      # egna = innanför kroppens kant
        ogon = ''.join(b.ogat(*o) for o in ([p['oga']] if p.get('oga') and not isinstance(p['oga'], list) else p.get('oga') or [])); fram += (p['fram'](b) if p.get('fram') else ''); ogon += p['overst'](b) if p.get('overst') else ''
        pts = F.bbox_pts + b.extra_pts; m = 24; x0, x1, y0, y1 = min(q[0] for q in pts) - m, max(q[0] for q in pts) + m, min(q[1] for q in pts) - m, max(q[1] for q in pts) + m; w, h = x1 - x0, y1 - y0; sk = bredd / max(w, h)
        d = Duk(F, x0, y0, w, h, sk); d.rgb = d.rygga(p['farg'])
        for f in p.get('lager', []): f(d)
        mono = d.png(d.rgb) if b.vill_mono else None; ut = b.skugga(d, kropp, djup)
        bild = f'<image href="{d.png(ut)}" x="{x0:.2f}" y="{y0:.2f}" width="{w:.2f}" height="{h:.2f}" preserveAspectRatio="none"/>'
        fl = ''.join(f'<filter id="b{k}" filterUnits="userSpaceOnUse" x="{x0-60:.0f}" y="{y0-60:.0f}" width="{w+120:.0f}" height="{h+120:.0f}"><feGaussianBlur stdDeviation="{v}"/></filter>' for k, v in ((1, 1.2), (4, 4), (8, 8), (16, max(6, djup * .054))))
        if mono: fl += f'<image id="mono" href="{mono}" x="{x0:.2f}" y="{y0:.2f}" width="{w:.2f}" height="{h:.2f}" preserveAspectRatio="none"/>'
        W, H = round(w * sk), round(h * sk); go = p.get('genom', 1); g0, g1 = ('<g opacity=".96">', '</g>') if p.get('saga') else ('', ''); b.vy = (x0, y0, w, h)      # sagofiskar: allt utom kroppen lite genomskinligt, som GENOM i fiskar/saga/rita_saga.py
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.1f} {y0:.1f} {w:.1f} {h:.1f}" width="{W}" height="{H}"><defs><clipPath id="cBody"><path d="{kropp}"/></clipPath>{fl}{"".join(b.defs)}</defs>{g0}{bak}{g1}<g clip-path="url(#cBody)" opacity="{go}">{bild}{huvud}{egna}</g>{g0}{fram}{ogon}{g1}</svg>', (W, H))

    def skugga(b, d, kropp, djup):
        """mörk kant runt om, ljus rygg och skuggad buk, så att kroppen ser rund ut (samma ljus som i fishgen)"""
        p = b.p; pol = [d.pix(x, y) for x, y in b.F.bbox_pts]
        if isinstance(b.F, Rak): pol = pol[:b.F.N + 1] + [(-900, pol[b.F.N][1]), (-900, pol[b.F.N + 12][1])] + pol[b.F.N + 12:]      # ingen mörk kant där stjärten börjar
        m = Image.new('L', (d.T.shape[1], d.T.shape[0]), 0); ImageDraw.Draw(m).polygon(pol, fill=255); e = distance_transform_edt(np.array(m) > 0) / d.s / (djup * .1); lv = d.ljus
        ut = d.rgb * (1 + .035 * d.brus(.012, 8) + .03 * d.brus(.05, 9))[..., None]; ut *= (1 - p.get('morkkant', .56) * np.exp(-(e * 1.05) ** 1.5) * (.72 + .28 * np.clip(-lv + .4, 0, 1)))[..., None]
        q = (p.get('bukskugga', .24) * trappa(.3, 1.05, lv))[..., None]; ut = ut * (1 - q) + ut * rgb('#8a7a5c') / 255 * q; langs_ = trappa(-.02, .05, d.T) * (1 - trappa(.9, 1.02, d.T)); g = np.exp(-((lv + p.get('glansv', .47)) / .2) ** 2) * langs_; gl = p.get('glans', .33); ut += (255 - ut) * (g * gl)[..., None]
        g2 = np.exp(-((lv + .56) / .07) ** 2) * langs_ * trappa(-.6, .8, d.brus(.09, 4)); return ut + (255 - ut) * (g2 * gl * .55)[..., None]


def rita(p, bredd=1200): return Bygg(dict(p)).rita(bredd)


# ================= smådelar till det som är eget =================
def lin(b, x1, y1, x2, y2, stopp):
    g = b.nid('sg'); b.defs.append(f'<linearGradient id="{g}" x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" gradientUnits="userSpaceOnUse">' + ''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in [(tuple(s) + (1,))[:3] for s in stopp]) + '</linearGradient>'); return f'url(#{g})'
def rad(b, x, y, r, stopp):
    g = b.nid('sr'); b.defs.append(f'<radialGradient id="{g}" cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" gradientUnits="userSpaceOnUse">' + ''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in [(tuple(s) + (1,))[:3] for s in stopp]) + '</radialGradient>'); return f'url(#{g})'
def lysa(b, x, y, r, farg='#7fe8ff', karna='#ffffff', o=1):
    """ett litet ljusorgan med mjukt sken"""
    b.extra_pts += [(x - r * 2.6, y - r * 2.6), (x + r * 2.6, y + r * 2.6)]
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*3.4:.1f}" fill="{rad(b, x, y, r*3.4, [(0, farg, .75*o), (.35, farg, .32*o), (1, farg, 0)])}"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{rad(b, x-r*.2, y-r*.2, r*1.1, [(0, karna), (.5, mix(karna, farg, .35)), (1, farg)])}"/>'
def tander(pts, l, upp=False, farg='#fffdf2', w=.42, lut=0):
    """tänder längs punkterna"""
    s = ''
    for i, (x, y) in enumerate(pts): h = l * (.65 + .5 * ((i * 7) % 3) / 2) * (-1 if upp else 1); s += f'<path d="M {x-abs(h)*w/2:.1f} {y:.1f} L {x+lut*abs(h):.1f} {y+h:.1f} L {x+abs(h)*w/2:.1f} {y:.1f} Z" fill="{farg}" stroke="rgba(50,35,20,.45)" stroke-width="1"/>'
    return s
def spro(b, x, y, a, l, w, c1, c2=None, boj=0, spets=.8, op=1):
    """ett spröt, en tagg eller en skäggtöm: smalnar av mot spetsen. a = riktning i grader (0 höger, 90 upp)"""
    n = 16; v, h = [], []; px, py = x, y
    for i in range(n + 1):
        d = math.radians(a + boj * i / n); br = w / 2 * (1 - i / n) ** spets; nx, ny = math.sin(d), math.cos(d); v.append((px - nx * br, py - ny * br)); h.append((px + nx * br, py + ny * br)); px += math.cos(d) * l / n; py -= math.sin(d) * l / n
    b.extra_pts += v; e = v[-1]; return f'<path d="M {P(v + h[::-1])} Z" fill="{lin(b, x, y, e[0], e[1], [(0, c1), (1, c2 or c1)])}" stroke="rgba(20,14,6,.25)" stroke-width="1" opacity="{op}"/>'
