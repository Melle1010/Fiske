# Det gemensamma för korten i hinken och akvariet (kort.py): måtten, mönster som sprickor, plattor, brädor och droppar, fotot rakt uppifrån,
# och lagom() som gör bilden så ljus eller mörk att texten går att läsa. Alla mått är css-pixlar på kortet i spelet, och (0, 0) är uppe till vänster.
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from verktyg import *
from afrika import hieroglyfvagg
from norden import sammet, havsyta, havsmat
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
UTK = os.environ.get('KORT_UT') or os.path.join(SPEL, 'kort'); CSS = os.path.join(ROT, 'prototyp', 'kortyta.css')
# kortets bredd och höjd i css-pixlar, och bildpunkter per css-pixel. hog = Akvariet, bred = Hinken. Kortet som kommer upp när man fångar en fisk är större:
# stor = stående, lang = på en telefon som ligger ner. Där visas materialet ungefär en och en halv gång så stort som på de små korten, precis som fisken
MATT = {'hog': (176, 316, 2.4), 'bred': (380, 164, 2.), 'stor': (240, 384, 3.2), 'lang': (560, 220, 2.2)}
MATERIAL = {}
def material(namn, ljus, sprid, matt=1.05, kant=.10, frid=.35, djup=.4):      # ljus = hur ljust kortet är upptill och nertill (0-1), sprid = hur stora skillnaderna får vara, frid = hur mycket lugnare det är bakom texten
    def spar(f): MATERIAL[namn] = (f, ljus, sprid, matt, kant, frid, djup); return f
    return spar

class Kort:      # ett kort som ska målas: rutnätet och de vanligaste mönstren
    def __init__(s, form_):
        s.form_ = form_; s.B, s.H, k = MATT[form_]; s.k = k * (.5 if SNABB else 1); s.n, s.m = round(s.H * s.k), round(s.B * s.k); s.Y, s.X = np.meshgrid((np.arange(s.n) + .5) / s.k, (np.arange(s.m) + .5) / s.k, indexing='ij'); s.hog = form_ in ('hog', 'stor'); s.stora = form_ in ('stor', 'lang')
        liten = MATT['hog' if s.hog else 'bred']; s.mer = s.B * s.H / (liten[0] * liten[1]); s.golv = s.H + (99 if s.stora else 0)      # mer = så många fler droppar och lavar får plats, golv = där bården längst ner sitter (på de stora korten syns den inte)
    def brus(s, stor, fro, okt=5, x=None, y=None):      # mjukt brus 0-1 med ungefär lika stora skillnader överallt. stor = hur stora fläckarna är, eller (höjd, bredd)
        sy, sx = stor if isinstance(stor, tuple) else (stor, stor); rng = np.random.default_rng(fro); x, y = s.X if x is None else x, s.Y if y is None else y; ut = np.zeros(np.shape(x)); a = tot = 0.
        for o in range(okt):
            c = 2 ** o
            if min(sy, sx) / c < 1.2 / s.k: break
            g = rng.random((64, 64)); v = .5 ** o; ut += v * map_coordinates(g, [y / sy * c + 7.3 * o + 1, x / sx * c + 3.1 * o + 1], order=3, mode='grid-wrap'); tot += v * v
        return np.clip(.5 + (ut - ut.mean()) / max(ut.std(), 1e-6) * .17, 0, 1)
    def vrid(s, stor, langd, fro, okt=3): return s.X + (s.brus(stor, fro, okt) - .5) * langd * 2, s.Y + (s.brus(stor, fro + 1, okt) - .5) * langd * 2
    def celler(s, stor, fro, slump=.8, x=None, y=None, hoppa=.5):      # oregelbundna rutor, som plattor och kristaller: ger (avståndet till kanten, vilken ruta, avståndet till mitten, mitten)
        sy, sx = stor if isinstance(stor, tuple) else (stor, stor); x, y = s.X if x is None else x, s.Y if y is None else y; rng = np.random.default_rng(fro); i, j = np.meshgrid(np.arange(-3, s.H / sy + 4), np.arange(-3, s.B / sx + 4), indexing='ij')
        P = np.stack([(j + hoppa * (i % 2) + (rng.random(i.shape) - .5) * slump) * sx, (i + (rng.random(i.shape) - .5) * slump) * sy], -1).reshape(-1, 2); T_ = cKDTree(P); q = np.stack([x, y], -1).reshape(-1, 2); d, v = T_.query(q, k=7, workers=-1); a = P[v[:, 0]]; e = np.full(len(q), 1e9)
        for t in range(1, 7): b = P[v[:, t]]; r = b - a; l = np.linalg.norm(r, axis=1); e = np.minimum(e, ((a + b) / 2 * r).sum(1) / l - (q * r).sum(1) / l)
        f = np.shape(x); return e.reshape(f), v[:, 0].reshape(f), d[:, 0].reshape(f), a.reshape(*f, 2)
    def var(s, nr, fro, antal=1): g = np.random.default_rng(fro).random((int(nr.max()) + 1, antal))[nr]; return g[..., 0] if antal == 1 else g      # ett slumptal för varje ruta
    def linje(s, P, b): d = np.full(s.X.shape, 1e9); P = np.asarray(P, float); [np.minimum(d, _stracka(s.X, s.Y, P[i], P[i + 1]), out=d) for i in range(len(P) - 1)]; return sstep(b / 2 + .5 / s.k, b / 2 - .5 / s.k, d)      # ett streck genom punkterna, 0-1
def _stracka(x, y, a, b): r = b - a; t = np.clip(((x - a[0]) * r[0] + (y - a[1]) * r[1]) / max(r @ r, 1e-9), 0, 1); return np.hypot(x - a[0] - r[0] * t, y - a[1] - r[1] * t)
F3 = lambda *f: [hexa(x) for x in f]
def skala(t, *f):      # färger jämnt fördelade längs t (0-1), som '#aabbcc'
    f = F3(*f); u = np.linspace(0, 1, len(f)); return np.stack([np.interp(t, u, [c[i] for c in f]) for i in range(3)], -1)
def las_scen(namn, form_=None, sudd=0):      # bilden bakom fisken, i linjärt ljus
    im = Image.open(os.path.join(SPEL, 'bakgrund', namn, 'bak.webp')).convert('RGB'); im = im.resize(form_, Image.LANCZOS) if form_ else im; A = lin(np.asarray(im, float) / 255); return gaussian_filter(A, (sudd, sudd, 0)) if sudd else A

# ---------------- fotot ----------------
SOL = (-.55, .62, .56)      # ljuset kommer snett uppifrån vänster på alla kort
def foto(k, h, farg, ljus=None, scen_=None, styrka=.55, grov=.8, metall=0., glans=.4, lack=0., prov=64, mat=None, extra=None):
    """h = höjden i css-pixlar, farg = linjär färg för varje punkt, ljus = [(riktning, färg, styrka, mjukhet)], scen_ = bakgrunden som speglar sig i ytan"""
    s = scen(k.m, k.n, prov * 5 // 8 if k.stora else prov); s.render.resolution_x, s.render.resolution_y = k.m, k.n; tr = int(os.environ.get('TRADAR', 0))
    if tr: s.render.threads_mode = 'FIXED'; s.render.threads = tr
    luft((.8, .88, 1.), styrka); w = s.world.node_tree
    if scen_:      # världen runt kortet är bilden bakom fisken: det som är rakt ovanför kortet är bildens mitt
        A = las_scen(scen_, (256, 156), 3); im = bpy.data.images.new('varld', 256, 156, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(np.concatenate([A, np.ones((156, 256, 1))], -1)[::-1].astype(np.float32).ravel()); n = w.nodes; tc, mp, t = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeMapping'), n.new('ShaderNodeTexImage'); t.image = im; t.extension = 'EXTEND'; mp.inputs['Scale'].default_value = (.5, .5, 0); mp.inputs['Location'].default_value = (.5, .5, 0); w.links.new(tc.outputs['Generated'], mp.inputs[0]); w.links.new(mp.outputs[0], t.inputs[0]); w.links.new(t.outputs[0], n['Background'].inputs[0])
    for q in ljus or [(SOL, (1, .95, .88), 3.2, .06)]: sol(*q)
    if mat is None:
        mat = bild_mat('yta', farg if np.ndim(farg) == 3 else np.broadcast_to(farg, h.shape + (3,)), .8); p = mat.node_tree.nodes['Principled BSDF']; p.inputs['Specular IOR Level'].default_value = glans; p.inputs['Coat Weight'].default_value = lack; p.inputs['Coat Roughness'].default_value = .12
        for falt, v in (('Roughness', grov), ('Metallic', metall)):
            if np.ndim(v) == 0: p.inputs[falt].default_value = v
            else: q = bild_mat(falt, np.repeat(np.asarray(v, float)[..., None], 3, -1)); t = mat.node_tree.nodes.new('ShaderNodeTexImage'); t.image = next(x.image for x in q.node_tree.nodes if x.type == 'TEX_IMAGE'); t.extension = 'EXTEND'; mat.node_tree.links.new(t.outputs[0], p.inputs[falt])
    if h is not None: x, y = k.X - k.B / 2, k.H / 2 - k.Y; natform('yta', np.stack([x, y, h], -1).reshape(-1, 3), rutnat(k.n, k.m)[:, ::-1], mat, np.stack([k.X / k.B, 1 - k.Y / k.H], -1).reshape(-1, 2))
    if extra: extra()
    c = bpy.data.cameras.new('k'); c.type = 'ORTHO'; c.ortho_scale = max(k.B, k.H) * .994; c.clip_end = 2000; o = lagg(bpy.data.objects.new('k', c)); o.location = (0, 0, 900); s.camera = o; s['matt'] = (k.m, k.n); return ta('kort')[0]
def farga(G, ljus=1., kontrast=1.04, matt=1.06): return ton(G, ljus, kontrast, matt, kant=0)
def lagom(k, G, ljus, sprid, frid, kant, djup=.4):      # så ljust eller mörkt att texten syns, med lagom stora skillnader. Färgtonen är kvar. Lugnast är det där texten står. djup = hur mycket stora fläckar jämnas ut
    L = G @ V(.3, .59, .11); t = np.clip(k.Y / k.H, 0, 1); mal = mix(ljus[0], ljus[1], t ** .9); stor = gaussian_filter(L, 26 * k.k, mode='nearest'); d = L - stor * djup - L.mean() * (1 - djup); d = d / max(d.std(), 1e-6); d = np.where(d < 0, -1, 1) * 2.8 * (1 - np.exp(-np.abs(d) / 2.8))
    text = sstep(.36, .48, t) * sstep(1.02, .86, t) if k.hog else sstep(.42, .54, k.X / k.B) if k.stora else sstep(.28, .38, k.X / k.B) * sstep(.74, .56, t)
    u = np.minimum(np.minimum(k.X, k.B - k.X), np.minimum(k.Y, k.H - k.Y)); L2 = np.clip(mal + d * sprid * (1 - frid * text) - kant * np.exp(-u / 9), .015, .985); q = L2 / np.maximum(L, .02)
    K = (G - L[..., None]) * np.where(q > 1, q ** .35, q)[..., None]; ut = L2[..., None] + K; over_, under = ut.max(-1), ut.min(-1); s_ = np.minimum(np.where(over_ > 1, (1 - L2) / np.maximum(over_ - L2, 1e-6), 1.), np.where(under < 0, L2 / np.maximum(L2 - under, 1e-6), 1.)); return L2[..., None] + K * s_[..., None]      # ljusas något upp blir det blekare, som på riktigt, och inte skrikigt
def vitt(G, styrka=.6): m = G.mean((0, 1)); return G * mix(V(1, 1, 1), m.mean() / np.maximum(m, 1e-6), styrka)      # tar bort en del av ljusets egen färg
def solnat(k, stor, djup, fro, x=None, y=None):      # solljusets nät på botten: strålarna bryts i vågorna och samlas i ljusa linjer. Kring 1
    c = 3; n, m = k.n, k.m; ma = 24; yy, xx = np.meshgrid(np.arange(-ma, k.H + ma, 1 / (k.k * c)), np.arange(-ma, k.B + ma, 1 / (k.k * c)), indexing='ij'); w = k.brus(stor, fro, 2, xx, yy) + .55 * k.brus(stor * .62, fro + 1, 2, xx + .3 * yy, yy); gy, gx = np.gradient(w, 1 / (k.k * c)); u, v = (xx + gx * djup) * k.k, (yy + gy * djup) * k.k; ok = (u >= 0) & (u < m) & (v >= 0) & (v < n)
    A = np.zeros((n, m)); np.add.at(A, (v[ok].astype(int), u[ok].astype(int)), 1. / c ** 2); return gaussian_filter(A, .7 * k.k)
def droppar(k, antal, fro, storst=5.2, minst=.7, undvik=None):      # vattendroppar på en yta: ger höjden (0-1 mitt i droppen), normalen och hur stor droppen är
    rng = np.random.default_rng(fro); h = np.zeros((k.n, k.m)); rad = np.zeros_like(h); tagna = []; antal = round(antal * k.mer)
    for i in range(antal * 6):
        if len(tagna) >= antal: break
        r = minst + (storst - minst) * rng.random() ** 3.2 * (1 if i < antal * 2 else .5); x, y = rng.uniform(-2, k.B + 2), rng.uniform(-2, k.H + 2)
        if any((x - a) ** 2 + (y - b) ** 2 < ((r + c) * 1.12) ** 2 for a, b, c in tagna): continue
        tagna.append((x, y, r)); q = int((r * 1.6 + 2) * k.k); cx, cy = int(x * k.k), int(y * k.k); a0, a1, b0, b1 = max(0, cy - q), min(k.n, cy + q), max(0, cx - q), min(k.m, cx + q)
        if a0 >= a1 or b0 >= b1: continue
        X_, Y_ = k.X[a0:a1, b0:b1] - x, k.Y[a0:a1, b0:b1] - y; v = np.arctan2(Y_, X_); rr = r * (1 + .07 * np.sin(2 * v + rng.uniform(0, 6)) + .05 * np.sin(3 * v + rng.uniform(0, 6))); d = np.hypot(X_, Y_ * (.94 if r > 2 else 1)) / rr; z = np.sqrt(np.clip(1 - d * d, 0, 1)); s_ = h[a0:a1, b0:b1]; rad[a0:a1, b0:b1] = np.where(z > s_, r, rad[a0:a1, b0:b1]); h[a0:a1, b0:b1] = np.maximum(s_, z)
    return h, rad
def med_droppar(k, G, h, rad, ljus=(-.55, -.75), glod=(1., 1., 1.), bild=None):      # ritar dropparna som små linser: de vänder på det bakom, är mörka mot ljuset, ljusa på andra sidan och har en vit blänk
    a = np.clip(h * rad * k.k * 1.1, 0, 1); hh = h * rad; gy, gx = np.gradient(gaussian_filter(hh, .5 * k.k), 1 / k.k); l = np.sqrt(gx ** 2 + gy ** 2 + 1); nx, ny = -gx / l, -gy / l; B_ = G if bild is None else bild; yy, xx = np.mgrid[0:k.n, 0:k.m]; q = rad * 2.6 * k.k; I = np.stack([map_coordinates(B_[..., i], [yy - ny * q, xx - nx * q], order=1, mode='nearest') for i in range(3)], -1)
    lj = -(nx * ljus[0] + ny * ljus[1]); I = I * (.62 + .95 * sstep(-.5, .75, lj))[..., None] + np.array(glod) * (.30 * sstep(.25, .85, lj) * h ** .4)[..., None]; sp = np.exp(-(((nx - ljus[0] * .52) ** 2 + (ny - ljus[1] * .52) ** 2) / .012)) * (rad > .9); I = I + np.array(glod) * (1.7 * sp)[..., None]
    sk = gaussian_filter(np.roll(a, (round(1.1 * k.k), round(.8 * k.k)), (0, 1)), .8 * k.k); return mix(G * (1 - .55 * sk * (1 - a))[..., None], I, a[..., None])
def planka(k, x, y, bred, fro, spring=.9):      # bräder med ådring: x går längs brädan. ger (höjd, ådring 0-1, vilken bräda, avståndet till springan)
    nr = np.floor(y / bred).astype(int); nr = nr - nr.min(); yi = y % bred; kant = np.minimum(yi, bred - yi); sl = np.random.default_rng(fro).random((nr.max() + 1, 3))[nr]; xx, yy = x + sl[..., 0] * 900, y + sl[..., 1] * 300; bojd = k.brus((26, 150), fro + 1, 3, xx, yy); r = (yy + bojd * 26) ; ring_ = k.brus((3.2, 260), fro + 2, 4, xx, r); fin = k.brus((.9, 60), fro + 3, 3, xx, r)
    a = np.clip(.62 * ring_ + .38 * fin, 0, 1); sp = sstep(spring, spring * .25, kant); return .9 * a - 3.4 * sp - .8 * sstep(2.6, 0, kant), a, nr, kant

# ---------------- spara ----------------
def spara_kort(k, G, namn):
    os.makedirs(UTK, exist_ok=True); p = f'{UTK}/{namn}-{k.form_}.webp'; im = Image.fromarray((np.clip(G, 0, 1) * 255 + np.random.default_rng(1).random(G.shape[:2] + (1,)) * .9).astype(np.uint8)); im.save(p, quality=82 if k.stora else 88, method=5); f = '#%02x%02x%02x'; print('KLAR', namn, k.form_, im.size, os.path.getsize(p) // 1024, 'kB', flush=True); n = G.shape[0]; return [f % tuple(int(v * 255) for v in G[int(a * n):int(b * n)].mean((0, 1))) for a, b in ((0, .3), (.7, 1))]
def rita(namn, former=MATT):
    f, ljus, sprid, matt, kant, frid, djup = MATERIAL[namn]; farger = None
    for form_ in former:
        k = Kort(form_); G = f(k); G, morkt = G if isinstance(G, tuple) else (G, 1.); G = np.clip(G, 0, 1); g = (G @ V(.3, .59, .11))[..., None]; G = lagom(k, np.clip(g + (G - g) * matt, 0, 1), ljus, sprid, frid, kant, djup) * (morkt[..., None] if np.ndim(morkt) else morkt); u = spara_kort(k, G, namn); farger = farger or u
    return farger
def skriv_css(namn, farger):      # reservfärgerna som syns tills bilden har hämtats
    if not os.path.exists(CSS) or os.environ.get('KORT_UT'): return
    c = open(CSS, encoding='utf-8').read(); c, n = re.subn(r'(\.tema-%s\{--bild:[^;]+;--farg:)[^}]*' % re.escape(namn), lambda m: m[1] + ','.join(farger), c, count=1); assert n, f'{namn} saknas i kortyta.css'; open(CSS, 'w', encoding='utf-8').write(c)
