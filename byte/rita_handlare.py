# Ritar fiskhandlaren som byter fiskar (prototyp/byte.js), en bild för varje läge i animationen.
# Formerna är mjuka avståndsfält (SDF) som görs om till 3D-modeller med marching cubes och renderas i Blender.
# Kör: python3 byte/rita_handlare.py [utmapp] [prover] [bredd] [bilder ...]     (pip install bpy scikit-image pillow)
# Utan bildnamn ritas alla i BILDER. Bilden h-<namn> är bara armarna: de läggs ovanpå lådan när han håller i den
# (h-titta = bara den vänstra i bilden, när han gör något med den andra). Kör rita_stand.py först, för skuggorna räknar med lådans bilder.
# NIVA=1..4 före kommandot ritar honom i kläderna han får när han har gått upp i nivå (KLADER). De hamnar i img/byte/n1 till n4, och
# i nivå 1 och 2 är bilderna med bara armarna desamma som på nivå 0. Bilden stolt finns bara från nivå 1.
import bpy, sys, os, math, tempfile
import numpy as np
from mathutils import Vector, Matrix
from skimage.measure import marching_cubes
from PIL import Image

A = sys.argv[1:]; NIVA = int(os.environ.get('NIVA', 0))
HAR_AR = os.path.dirname(os.path.abspath(__file__)); UT = A[0] if A else os.path.join(HAR_AR, '..', 'prototyp', 'img', 'byte', *([f'n{NIVA}'] if NIVA else []))
PROV = int(A[1]) if len(A) > 1 else 32
BR = int(A[2]) if len(A) > 2 else 880
HO = round(BR * 1.2)
V = lambda *a: np.array(a, float)
enhet = lambda v: np.asarray(v, float) / (np.linalg.norm(v) + 1e-9)
rng = np.random.default_rng(7)

# ---------- avståndsfält ----------
def ell(p, c, r):
    q = p - V(*c); r = V(*r); k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / r ** 2, axis=-1)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def kap(p, a, b, ra, rb):
    a, b = np.asarray(a, float), np.asarray(b, float); ab = b - a; t = np.clip(((p - a) @ ab) / max(ab @ ab, 1e-9), 0, 1)
    return np.linalg.norm(p - a - t[..., None] * ab, axis=-1) - (ra + (rb - ra) * t)
def mjuk(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k / 4
def mjukmax(a, b, k): return -mjuk(-a, -b, k)

def natt(fn, lo, hi, steg):
    lo, hi = V(*lo), V(*hi); n = np.ceil((hi - lo) / steg).astype(int) + 1
    x, y, z = [lo[i] + np.arange(n[i]) * steg for i in range(3)]; P = np.stack(np.meshgrid(x, y, z, indexing='ij'), -1)
    v, f, _, _ = marching_cubes(fn(P).astype(np.float32), 0, spacing=(steg,) * 3); return v + lo, f[:, ::-1]

# ---------- Blender ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection
def obj(namn, v, f, m, attr=None, par=None, slat=True):
    me = bpy.data.meshes.new(namn); me.from_pydata(np.asarray(v).tolist(), [], [list(map(int, x)) for x in f]); me.materials.append(m)
    if slat: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    for k, d in (attr or {}).items():
        d = np.asarray(d, float)
        if d.ndim == 1: me.attributes.new(k, 'FLOAT', 'POINT').data.foreach_set('value', d)
        else: me.attributes.new(k, 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[d, np.ones(len(d))].ravel())
    me.update(); o = bpy.data.objects.new(namn, me); col.objects.link(o); o.parent = par; return o
def lin(h): c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return tuple(np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4))
def mat(namn, farg='#ffffff', rough=.6, attr=None, rander=None, sss=0, brus=0, skala=30, metall=0, lack=0, sheen=0):
    m = bpy.data.materials.new(namn); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; L = n.links.new
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metall; b.inputs['Coat Weight'].default_value = lack; b.inputs['Coat Roughness'].default_value = .15; b.inputs['Sheen Weight'].default_value = sheen
    b.inputs['Base Color'].default_value = (*lin(farg), 1)
    if attr: a = n.nodes.new('ShaderNodeAttribute'); a.attribute_name = attr; L(a.outputs['Color'], b.inputs['Base Color'])
    if rander:      # rand(f1, f2, bredd): skarpa ränder längs kroppens värde s och ärmarnas värde sa. Där x är under 0 gäller ärmens
        varde = lambda k: (lambda a: (setattr(a, 'attribute_name', k), a.outputs['Fac'])[1])(n.nodes.new('ShaderNodeAttribute')); mr = n.nodes.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; mx = n.nodes.new('ShaderNodeMix')
        for i, q in enumerate((-3.2, 3.2), 1): mr.inputs[i].default_value = q
        L(varde('x'), mr.inputs[0]); L(mr.outputs[0], mx.inputs[0]); L(varde('sa'), mx.inputs[2]); L(varde('s'), mx.inputs[3]); md = n.nodes.new('ShaderNodeMath'); md.operation = 'FRACT'; mu = n.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 1 / rander[2]
        r = n.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .56; e[0].color = (*lin(rander[0]), 1); e[1].position = .60; e[1].color = (*lin(rander[1]), 1); e2 = e.new(.965); e2.color = (*lin(rander[1]), 1); e3 = e.new(.995); e3.color = (*lin(rander[0]), 1)
        L(mx.outputs[0], mu.inputs[0]); L(mu.outputs[0], md.inputs[0]); L(md.outputs[0], r.inputs[0]); L(r.outputs[0], b.inputs['Base Color'])
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (1, .35, .2); b.inputs['Subsurface Scale'].default_value = .06
    if brus:
        t = n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = skala; t.inputs['Detail'].default_value = 5; bu = n.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = brus; bu.inputs['Distance'].default_value = .02
        tc = n.nodes.new('ShaderNodeTexCoord'); L(tc.outputs['Object'], t.inputs['Vector']); L(t.outputs[0], bu.inputs['Height']); L(bu.outputs[0], b.inputs['Normal'])
    return m
def tom(namn, plats=(0, 0, 0), par=None): o = bpy.data.objects.new(namn, None); o.location = plats; o.parent = par; col.objects.link(o); return o
# rör längs en linje: punkter och radier, avrundade ändar
def rorv(P, R, n=10, platt=1):
    P = np.asarray(P, float); m = len(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9; v, f = [], []
    a = enhet(np.cross(T[0], V(.31, .2, .93))); w = np.linspace(0, 2 * np.pi, n, endpoint=False)
    for i in range(m):
        a = enhet(a - T[i] * (a @ T[i])); b = np.cross(T[i], a); v.append(P[i] + R[i] * (np.cos(w)[:, None] * a + platt * np.sin(w)[:, None] * b))
    v = np.concatenate(v + [P[:1] - T[:1] * R[0] * .6, P[-1:] + T[-1:] * R[-1] * .6])
    for i in range(m - 1):
        for j in range(n): k = (j + 1) % n; f.append((i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j))
    f += [(m * n, (j + 1) % n, j) for j in range(n)] + [(m * n + 1, (m - 1) * n + j, (m - 1) * n + (j + 1) % n) for j in range(n)]
    return v, f
def bez(p, n): p = [np.asarray(x, float) for x in p]; t = np.linspace(0, 1, n)[:, None]; return (1 - t) ** 3 * p[0] + 3 * (1 - t) ** 2 * t * p[1] + 3 * (1 - t) * t ** 2 * p[2] + t ** 3 * p[3]
def har(namn, stran, m, par, farger):      # många hårtestar i en modell, var och en i lite egen ton
    vv, ff, cc, n = [], [], [], 0
    for p, r in stran:
        v, f = rorv(p, r, 9, .72); c = V(*lin(farger[0])) + (V(*lin(farger[1])) - V(*lin(farger[0]))) * rng.random() ** 1.3
        t = np.r_[np.repeat(np.linspace(0, 1, len(p)), 9), 0, 1]; vv.append(v); cc.append(c * (.80 + .20 * t[:, None])); ff += [tuple(i + n for i in q) for q in f]; n += len(v)
    return obj(namn, np.concatenate(vv), ff, m, {'farg': np.concatenate(cc)}, par)

# kläderna för varje nivå: fiskhandlaren, skepparen, kaptenen, amiralen och fiskarnas kung
KLADER = [dict(forklade='#f5a800', ficka='#e39500', mossa='#182c4d', band='#0f1d35', knut='#c43a2f', rander=('#f1ece0', '#1d3a63')),
    dict(forklade='#0f7d7a', ficka='#0b6663', mossa='#f3f0e6', band='#152c50', knut='#c43a2f', rander=('#f1ece0', '#1d3a63')),
    dict(forklade='#b8242c', ficka='#98191f', mossa='#f3f0e6', band='#8e1a20', knut='#f0ead9', rander=('#f1ece0', '#1d3a63')),
    dict(forklade='#4a2590', ficka='#3a1b75', mossa='#3b1f78', band='#1f0f45', knut='#e8b13a', rander=('#f4efe2', '#4a2590')),
    dict(forklade='#e2a21c', ficka='#b3202a', mossa='#a5141f', band='#7d0e17', knut='#a5141f', rander=('#fbf4df', '#a5141f'))][NIVA]
HUD = mat('hud', rough=.48, attr='farg', sss=.18, brus=.08, skala=60)
RANDIG = mat('randig', rough=.85, rander=(*KLADER['rander'], .125), brus=.35, skala=90, sheen=.3)
ROLL = mat('roll', '#ece6d8', .85, brus=.35, skala=90, sheen=.3)
FORKLADE = mat('forklade', KLADER['forklade'], .34, brus=.12, skala=7, lack=.35, metall=.75 if NIVA == 4 else 0)
FICKA = mat('ficka', KLADER['ficka'], .36, brus=.12, skala=9, lack=.35)
HAR = mat('har', rough=.62, attr='farg', brus=.15, skala=45, sheen=.2)
MOSSA = mat('mossa', KLADER['mossa'], .9, brus=.14, skala=190, sheen=.5); BAND = mat('band', KLADER['band'], .8, brus=.14, skala=190); SKARM = mat('skarm', '#0b0e14', .22, lack=.6)
GULD = mat('guld', '#e8b13a', .28, metall=1); STAL = mat('stal', '#c9ced6', .3, metall=1); OGA = mat('oga', rough=.12, attr='farg', lack=1); MUN = mat('mun', '#5a1512', .5); TUNGA = mat('tunga', '#c4524e', .45, sss=.2); TAND = mat('tand', '#f6efe0', .25); FRANS = mat('frans', '#3a2a22', .6); KNUT = mat('knut', KLADER['knut'], .8, brus=.3, skala=90, sheen=.4)

# ---------- hudens färg: rödare på näsan, kinderna och knogarna ----------
SK = [V(*lin(h)) for h in ('#eab591', '#e07f62', '#c98a66')]
def ansikte(v):
    rod = np.exp(-(np.linalg.norm((v - V(0, -.46, -.03)) / V(.11, .13, .10), axis=1)) ** 2) * .95
    for s in (-1, 1): rod = np.maximum(rod, np.exp(-(np.linalg.norm((v - V(s * .20, -.30, -.07)) / V(.12, .16, .09), axis=1)) ** 2) * .8); rod = np.maximum(rod, np.exp(-(np.linalg.norm((v - V(s * .37, .03, 0)) / V(.08, .12, .13), axis=1)) ** 2) * .55)
    return SK[0] + (SK[1] - SK[0]) * rod[:, None]

ROT = tom('rot'); HUVUD = tom('huvud', (0, -.05, 1.70), ROT); HUVUD.scale = (1.2,) * 3

# ---------- huvudet (egna koordinater, mitten av skallen i origo) ----------
def skalle(p):
    d = mjuk(ell(p, (0, .02, .06), (.325, .335, .37)), ell(p, (0, -.05, -.2), (.27, .27, .2)), .16)
    for s in (-1, 1):
        d = mjuk(d, ell(p, (s * .185, -.215, -.09), (.12, .11, .10)), .10)
        d = mjuk(d, ell(p, (s * .345, .03, .0), (.045, .085, .12)), .05); d = mjukmax(d, -ell(p, (s * .395, .0, .01), (.035, .05, .075)), .03)
        d = mjukmax(d, -ell(p, (s * .135, -.375, .055), (.085, .075, .068)), .06)
        d = mjuk(d, kap(p, (s * .055, -.315, .145), (s * .21, -.27, .15), .05, .04), .06)
    d = mjuk(d, kap(p, (0, -.31, .1), (0, -.40, -.0), .042, .07), .06); d = mjuk(d, ell(p, (0, -.44, -.035), (.092, .095, .083)), .05)
    for s in (-1, 1): d = mjuk(d, ell(p, (s * .072, -.40, -.058), (.045, .055, .042)), .035)
    return d
v, f = natt(skalle, (-.46, -.58, -.46), (.46, .42, .5), .0125); obj('skalle', v, f, HUD, {'farg': ansikte(v)}, HUVUD)

# ögon: färgen beror på vinkeln från dit han tittar, locken är skal som vrids ner
def klot(r, n=40, m=56):
    v, f = [], []
    for i in range(n + 1):
        for j in range(m): a, b = math.pi * i / n, 2 * math.pi * j / m; v.append((r * math.sin(a) * math.cos(b), r * math.sin(a) * math.sin(b), r * math.cos(a)))
    for i in range(n):
        for j in range(m): k = (j + 1) % m; f.append((i * m + j, (i + 1) * m + j, (i + 1) * m + k, i * m + k))
    return np.array(v), f
OGON, LOCK = [], []
for s in (-1, 1):
    v, f = klot(.083, 150, 200); a = np.degrees(np.arccos(np.clip(-v[:, 1] / .083, -1, 1))); c = np.tile(V(*lin('#f7f3ea')), (len(v), 1)); br = np.linspace(0, 1, len(v))
    c[a < 37] = lin('#1c3a52'); c[a < 33] = lin('#4d8fb5'); c[a < 22] = lin('#2f6c94'); c[a < 17] = lin('#07090c'); o = obj('oga', v, f, OGA, {'farg': c}, HUVUD); o.location = (s * .132, -.262, .05); OGON.append(o)
    for over in (1, 0):
        v, f = klot(.0925); v = v[:]; halv = [q for q in f if all((v[i][2] > -1e-6) == bool(over) or abs(v[i][2]) < 1e-6 for i in q)]; o = obj('lock', v, halv, HUD, {'farg': np.tile(SK[0] * .93, (len(v), 1))}, HUVUD); o.location = (s * .132, -.262, .05); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .012; so.offset = 1; LOCK.append((o, over, s))
        if over: w = np.linspace(math.pi * 1.12, math.pi * 1.88, 24); v, f = rorv(np.c_[np.cos(w) * .1035, np.sin(w) * .1035, np.zeros(24)], .0065 * np.sin(np.linspace(.35, math.pi - .35, 24)) + .001, 8); obj('frans', v, f, FRANS, par=o)      # mörk kant på locket, så att ögonen syns även när han blundar

# mustasch, skägg, ögonbryn och polisonger
VIT, GRA = '#fbf8f1', '#c9c6bf'
st = []
for s in (-1, 1):
    for i in range(13):
        u = i / 12; y0 = -.405 + .035 * abs(u - .4); st.append((bez([(s * (.012 + .03 * u), y0, -.105 - .035 * u), (s * (.10 + .04 * rng.random()), -.475 + .05 * u, -.10 - .075 * u), (s * (.22 + .02 * rng.random()), -.42 + .05 * u, -.17 - .08 * u), (s * (.335 - .03 * u + .02 * rng.random()), -.29 + .03 * u, -.12 - .11 * u)], 11), .036 * np.sin(np.linspace(.55, 2.98, 11)) + .004))
MUST = har('mustasch', st, HAR, HUVUD, (VIT, '#e2dfd8'))
st = []
for lag in range(4):
    for i in range(27):
        th = math.radians(-104 + 208 * (i + .5 * (lag % 2)) / 26) + rng.normal(0, .025); sx, cy = math.sin(th), math.cos(th); fram = max(0, cy)
        z0 = -.06 - .235 * fram ** 1.5 - .035 * lag; a = V(sx * .325, -cy * .285 - .02 * fram, z0); ut = V(sx, -cy, 0); L = .16 + .22 * fram ** .8 + .02 * rng.random() - .02 * lag
        st.append((bez([a, a + ut * (.075 - .01 * lag) + V(0, 0, -L * .25), a + ut * (.085 - .012 * lag) * (1 - .2 * fram) + V(-sx * .05, 0, -L * .7), a + ut * .02 + V(-sx * (.05 + .10 * fram), .03 * fram, -L)], 10), .043 * np.sin(np.linspace(.75, 2.95, 10)) + .005))
SKAGG = har('skagg', st, HAR, HUVUD, (VIT, GRA))
v, f = natt(lambda p: mjuk(ell(p, (0, -.10, -.33), (.25, .20, .20)), ell(p, (0, -.13, -.44), (.17, .15, .16)), .1), (-.4, -.45, -.75), (.4, .25, -.05), .02); obj('skaggbotten', v, f, HAR, {'farg': np.tile(V(*lin('#b9b6af')), (len(v), 1))}, HUVUD); SKAGGEN = [SKAGG, bpy.data.objects['skaggbotten'], MUST]
BRYN = []
for s in (-1, 1):
    st = []
    for i in range(15):
        u = i / 14; x = .05 + .17 * u; a = V(s * x, -.378 + .085 * u ** 2, .128 + .028 * math.sin(math.pi * min(1, u * 1.25))); st.append((bez([a, a + V(s * .02, -.022, .028), a + V(s * .05, -.022, .03), a + V(s * (.075 + .01 * rng.random()), .004, .008 + .012 * rng.random())], 7), .0205 * np.sin(np.linspace(.6, 2.95, 7)) + .003))
    o = har('bryn', st, HAR, HUVUD, (VIT, '#dad7d0')); BRYN.append((o, s))
    st = []
    for i in range(16): u = i / 15; a = V(s * (.318 + .012 * rng.random()), .02 + .16 * u - .08, .17 - .02 * u); st.append((bez([a, a + V(s * .045, 0, -.06), a + V(s * .04, .01, -.16), a + V(s * .005, .0, -.23 - .03 * rng.random())], 8), .026 * np.sin(np.linspace(.7, 2.9, 8)) + .004))
    har('polisong', st, HAR, HUVUD, (VIT, GRA))
MUNNEN = tom('munnen', (0, -.36, -.262), HUVUD)
v, f = natt(lambda p: ell(p, (0, 0, 0), (.105, .055, .058)), (-.14, -.09, -.09), (.14, .09, .09), .01); obj('mun', v, f, MUN, par=MUNNEN)
v, f = natt(lambda p: ell(p, (0, -.022, -.034), (.062, .042, .026)), (-.1, -.09, -.09), (.1, .06, .04), .008); obj('tunga', v, f, TUNGA, par=MUNNEN)
v, f = natt(lambda p: mjukmax(ell(p, (0, -.012, .030), (.078, .05, .03)), -(p[..., 2] - .012), .01), (-.1213, -.0917, -.0523), (.12, .09, .09), .007); obj('tander', v, f, TAND, par=MUNNEN)

# mössan
MO = tom('mossan', (0, .03, .235), HUVUD); MO.rotation_euler = (math.radians(-11), math.radians(3), 0)
v, f = natt(lambda p: np.maximum(np.abs(np.linalg.norm(p[..., :2] / V(1, 1.03), axis=-1) - .352) - .012, np.abs(p[..., 2] - .055) - .062), (-.42, -.42, -.05), (.42, .42, .16), .0115); obj('band', v, f, BAND, par=MO)
def kulle(p): return np.maximum(mjuk(ell(p, (0, .0, .205), (.445, .455, .112)), ell(p, (0, .0, .12), (.325, .335, .10)), .05), -(p[..., 2] - .085))      # smalare än bandet där nere, så att kanten mellan dem blir ren
v, f = natt(kulle, (-.52, -.52, .04), (.52, .52, .36), .0135); obj('kulle', v, f, MOSSA, par=MO)
n, m = 41, 9; v = []
for i in range(n):
    th = math.radians(-72 + 144 * i / (n - 1)); fr = max(0, math.cos(th * 1.24)) ** .75
    for j in range(m): r = j / (m - 1) * fr; v.append((math.sin(th) * (.355 + .10 * r), -math.cos(th) * (.362 + .20 * r), .008 - .075 * r ** 1.3 - .035 * (math.sin(th) ** 2) * r))
o = obj('skarm', v, [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(m - 1)], SKARM, par=MO); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .018
w = np.radians(np.linspace(-66, 66, 40))
for dz in (.0, .018): v, f = rorv(np.c_[np.sin(w) * .372, -np.cos(w) * .383, np.full(40, .024 + dz)], np.full(40, .0095), 8); obj('snodd', v, f, GULD, par=MO)
for s in (-1, 1): v, f = klot(.021, 12, 16); o = obj('knapp', v, f, GULD, par=MO); o.location = (s * .345, -.165, .032)
# märket på mössan: en guldfisk
v, f = natt(lambda p: mjuk(ell(p, (-.012, 0, 0), (.062, .02, .034)), np.maximum(ell(p, (.075, 0, 0), (.034, .016, .044)), -ell(p, (.112, 0, 0), (.03, .05, .022))), .02), (-.1, -.04, -.06), (.13, .04, .06), .005); o = obj('marke', v, f, GULD, par=MO); o.location = (0, -.385, .115); o.rotation_euler = (math.radians(-8), 0, 0)

# ---------- kroppen ----------
def bal(p):
    d = mjuk(ell(p, (0, -.02, .30), (.61, .50, .60)), ell(p, (0, .02, .82), (.53, .37, .42)), .22); d = mjuk(d, kap(p, (-.40, .03, 1.05), (.40, .03, 1.05), .195, .195), .18); return mjuk(d, kap(p, (0, .02, 1.1), (0, -.02, 1.38), .17, .16), .12)
def forkl(p):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]; br = .27 + .24 / (1 + np.exp((z - .72) * 14)); kant = mjukmax(np.abs(x) - br, z - (1.0 - .10 * (np.abs(x) / .27) ** 2 * 0), .07); return np.maximum(mjukmax(np.abs(bal(p) - .026) - .013, kant, .012), y + .02)
v, f = natt(forkl, (-.68, -.68, -.45), (.68, .1, 1.1), .0125); obj('forklade', v, f, FORKLADE, par=ROT)
v, f = natt(lambda p: np.maximum(mjukmax(np.abs(bal(p) - .047) - .011, mjukmax(np.abs(p[..., 0]) - .25, np.abs(p[..., 2] - .30) - .15, .08), .01), p[..., 1] + .02), (-.4, -.68, .05), (.4, .0, .6), .011); obj('ficka', v, f, FICKA, par=ROT)
def ytan(p, r):      # punkten på kroppen dit man kommer från p i riktningen r
    p = np.array(p, float); r = enhet(r)
    for _ in range(60): p = p + r * bal(p[None])[0]
    return p
def lutning(fn, p, e=.004): return np.stack([(fn(p + V(*[e * (i == k) for i in range(3)])) - fn(p - V(*[e * (i == k) for i in range(3)]))) / (2 * e) for k in range(3)], -1)
for s in (-1, 1):      # hängslena är band som ligger mot tröjan hela vägen över axeln
    w = np.radians(np.linspace(3, 118, 40)); P = np.array([ytan((s * (.222 + .05 * k), -2 * math.cos(a), .93 + 2 * math.sin(a)), (0, math.cos(a), -math.sin(a))) for a, k in zip(w, np.linspace(0, 1, 40))]); N = lutning(bal, P); N /= np.linalg.norm(N, axis=1)[:, None]
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; Q = np.cross(T, N); u = np.linspace(0, 2 * np.pi, 16, endpoint=False); v = (P[:, None] + N[:, None] * (.020 + .012 * np.sin(u))[None, :, None] + Q[:, None] * (.036 * np.cos(u))[None, :, None]).reshape(-1, 3)
    obj('rem', v, [(a * 16 + b, a * 16 + (b + 1) % 16, (a + 1) * 16 + (b + 1) % 16, (a + 1) * 16 + b) for a in range(39) for b in range(16)], FICKA, par=ROT)
    v, f = klot(.034, 14, 20); o = obj('spanne', v * V(1, .45, 1), f, STAL, par=ROT); o.location = (s * .215, -.428, .94)
# halsduken
w = np.linspace(0, 2 * np.pi, 40); v, f = natt(lambda p: mjuk(np.sqrt((np.linalg.norm((p - V(0, -.03, 1.27))[..., :2] / V(1, .95), axis=-1) - .215) ** 2 + ((p[..., 2] - 1.27 - .06 * p[..., 1]) * .8) ** 2) - .062 - .008 * np.sin(np.arctan2(p[..., 0], p[..., 1]) * 9 + p[..., 2] * 40), ell(p, (.0, -.29, 1.22), (.06, .05, .055)), .03), (-.34, -.4, 1.12), (.34, .3, 1.42), .013); obj('halsduk', v, f, KNUT, par=ROT)

# ---------- det han får på sig när han går upp i nivå ----------
RUBIN = mat('rubin', '#d3122b', .08, lack=1); SAFIR = mat('safir', '#1552d8', .08, lack=1); PALS = mat('pals', rough=.95, attr='farg', brus=.6, skala=55, sheen=.6); SIDEN = mat('siden', '#1f5fb0', .5, sheen=.4)
def kula(r, plats, m, par, form=(1, 1, 1)): v, f = klot(r, 20, 28); o = obj('smycke', v * V(*form), f, m, par=par); o.location = plats; return o
if NIVA:      # guldkant runt förklädet och två rader knappar
    def kanten(p):
        x, z = p[..., 0], p[..., 2]; br = .27 + .24 / (1 + np.exp((z - .72) * 14)); kant = mjukmax(np.abs(x) - br, z - 1.0, .07); return np.maximum(np.maximum(np.abs(bal(p) - .034) - .017, np.abs(kant + .022) - .020), p[..., 1] + .02)
    v, f = natt(kanten, (-.68, -.68, -.45), (.68, .1, 1.1), .0125); obj('guldkant', v, f, GULD, par=ROT)
    for s in (-1, 1):
        for z in (.80, .66, .52): q = ytan((s * .175, -2, z), (0, 1, 0)); kula(.036, q + V(0, -.040, 0), GULD, ROT, (1, .6, 1))
if NIVA in (1, 2, 3):      # lagerblad av guld på mössans band
    for s in (-1, 1):
        for i in range(5 if NIVA > 1 else 3):
            th = math.radians(16 + 11 * i); q = V(s * math.sin(th) * .376, -math.cos(th) * .388, .086 + .006 * i)
            for u in (-1, 1): v, f = klot(1, 14, 18); o = obj('blad', v * V(.036, .011, .015), f, GULD, par=MO); o.location = q + V(0, 0, u * .015); o.rotation_euler = (0, -s * u * .55, s * th)
if NIVA >= 2 and NIVA < 4:      # epåletter: en platta på axeln med fransar runt kanten
    for s in (-1, 1):
        c = V(s * .515, .01, 1.225); lut = s * .30; vrid = np.array(Matrix.Rotation(lut, 3, 'Y')); r = V(.205, .175, .042) * (1 if NIVA == 2 else 1.1)
        v, f = klot(1, 30, 44); obj('epalett', (v * r) @ vrid.T + c, f, GULD, par=ROT); v, f = klot(1, 24, 36); obj('epalettyg', (v * r * V(.74, .74, 1.12)) @ vrid.T + c + V(0, 0, .004), f, KNUT if NIVA == 3 else SIDEN, par=ROT)
        for i in range(34):
            th = 2 * math.pi * i / 34; q = vrid @ (V(math.cos(th), math.sin(th), -.1) * r * V(.97, .97, 1)) + c; ut = V(math.cos(th), math.sin(th), 0)
            v, f = rorv(np.array([q, q + ut * .022 + V(0, 0, -.045), q + ut * .026 + V(0, 0, -.105 - .012 * (i % 2))]), np.array([.013, .0135, .012]), 8); obj('frans2', v, f, GULD, par=ROT)
    for s, m in ((-1, RUBIN), (1, SAFIR))[:NIVA - 1]:      # medaljer på bröstet, vända lite mot kameran
        q = ytan((s * .385, -2, .93), (0, 1, 0)); n = enhet(enhet(lutning(bal, q[None])[0]) * .5 + V(0, -1, .1) * .5); q = q + n * .035; R = np.array(Vector((0, -1, 0)).rotation_difference(Vector(n)).to_matrix())
        for namn, form, dz, mt in (('band2', (.034, .012, .062), .062, m), ('medalj', (.066, .020, .066), -.03, GULD), ('medaljmitt', (.034, .030, .034), -.03, m)): v, f = klot(1, 24, 32); obj(namn, (v * V(*form)) @ R.T + q + V(0, 0, dz), f, mt, par=ROT)
if NIVA == 4:      # kronan i stället för mössan, och en krage av hermelin
    for o in list(MO.children):
        if o.name.split('.')[0] != 'marke': bpy.data.objects.remove(o)
        else: o.location = (0, -.385, .085); o.scale = (1.35, 1.35, 1.35)
    TAGGAR = 8
    def krona(p):
        th = np.arctan2(p[..., 0], -p[..., 1]); r = np.linalg.norm(p[..., :2] / V(1, 1.03), axis=-1); hojd = .175 + .165 * np.abs(np.cos(th * TAGGAR / 2)) ** 1.7; ut = .352 + .16 * np.clip(p[..., 2], 0, .4)
        return np.maximum(np.abs(r - ut) - .014, np.maximum(p[..., 2] - hojd, -.015 - p[..., 2]) * .62)
    v, f = natt(krona, (-.50, -.50, -.05), (.50, .50, .38), .006); obj('krona', v, f, GULD, par=MO)
    for z, r in ((.0, .020), (.155, .013)): w = np.linspace(0, 2 * np.pi, 90); R0 = .366 + .16 * max(z, 0); v, f = rorv(np.c_[np.sin(w) * R0, -np.cos(w) * R0 * 1.03, np.full(90, z)], np.full(90, r), 10); obj('kronring', v, f, GULD, par=MO)
    for i in range(TAGGAR): th = 2 * math.pi * i / TAGGAR; R0 = .352 + .16 * .345; kula(.036, (math.sin(th) * R0, -math.cos(th) * R0 * 1.03, .355), GULD, MO)
    for i in range(1, 16):
        th = 2 * math.pi * i / 16; R0 = .366 + .16 * .08; o = kula(.034, (math.sin(th) * R0, -math.cos(th) * R0 * 1.03, .078), RUBIN if i % 2 else SAFIR, MO, (.85, .5, 1)); o.rotation_euler = (0, 0, th)
    v, f = natt(lambda p: ell(p, (0, 0, .13), (.350, .36, .185)), (-.4, -.4, -.1), (.4, .4, .42), .013); obj('sammet', v, f, MOSSA, par=MO)
    def krage(p, ludd=1):      # smalnar av fram, så att skägget får plats ovanpå när han tittar ner
        q = p - V(0, .0, 1.16); th = np.arctan2(q[..., 0], -q[..., 1]); r = np.sqrt((q[..., 0] / 1.42) ** 2 + (q[..., 1] / 1.0) ** 2); ned = -.10 * np.exp(-(th / .55) ** 2); t = np.clip((np.abs(th) - .30) / .75, 0, 1); t = t * t * (3 - 2 * t)
        return np.sqrt(((r - .335) * .80) ** 2 + ((q[..., 2] - ned - .02) * .92) ** 2) - .028 - .070 * t - ludd * .010 * np.sin(th * 23 + q[..., 2] * 31) * np.sin(q[..., 2] * 47 + th * 9)
    v, f = natt(krage, (-.72, -.56, .84), (.72, .52, 1.40), .0125); th = np.arctan2(v[:, 0], -v[:, 1]); h = v[:, 2] - 1.16 + .10 * np.exp(-(th / .55) ** 2)
    rutor = np.stack([th * 5.2 + .5 * (np.floor(h * 11 + .4) % 2), h * 11 + .4], 1); d = (rutor - np.floor(rutor) - .5) * V(1.7, .75); flack = np.clip((.20 - np.linalg.norm(d, axis=1)) / .05, 0, 1)[:, None]; obj('krage', v, f, PALS, {'farg': V(*lin('#fbf8f0')) * (1 - flack) + V(*lin('#15110f')) * flack}, ROT)

# ---------- armar och händer: byggs om för varje bild ----------
# Händerna är bollar utan fingrar, som på spelarens gubbe (HAND i pov3d.js). E = armbågen, H = handens mitt
AXEL, HR = V(.50, .03, 1.05), V(.150, .140, .172)
def arm(sida, E, H): S = AXEL * V(sida, 1, 1); E, H = V(*E) * V(sida, 1, 1), V(*H) * V(sida, 1, 1); ax = enhet(H - E); return S, E, H - ax * .125, H, ax      # W = handleden, där ärmen tar slut
def armfalt(p, a): S, E, W, _, _ = a; return mjuk(kap(p, S, E, .185, .152), kap(p, E, W, .150, .112), .06)
def kropp(armar):      # tröjan i ett stycke: kroppen och båda ärmarna går mjukt ihop, och ränderna följer med
    def fn(p):
        d = bal(p)
        for a in armar: d = mjuk(d, armfalt(p, a), .07)
        return d
    alla = np.array([x for a in armar for x in a[:4]]); v, f = natt(fn, np.minimum(alla.min(0) - .3, (-.8, -.7, -.45)), np.maximum(alla.max(0) + .3, (.8, .6, 1.5)), .012)
    d0 = bal(v); s = v[:, 2] - .10 * v[:, 1] + .02; arm_ = np.zeros(len(v), int); sa, dm = s.copy(), np.full(len(v), 9.)
    for nr, (S, E, W, _, _) in enumerate(armar, 1):
        L = np.linalg.norm(E - S); a, b = kap(v, S, E, .185, .152), kap(v, E, W, .150, .112); h = 1 / (1 + np.exp(np.clip((b - a) / .04, -40, 40))); lang = ((v - S) @ enhet(E - S)) * (1 - h) + (L + (v - E) @ enhet(W - E)) * h
        da = np.minimum(a, b); n = da < dm; sa[n] = (S[2] - .10 * S[1] + .02 - lang)[n]; dm[n] = da[n]; arm_[da < d0] = nr
    return v, f, dict(s=s, sa=sa, x=(dm - d0) / (.004 + .022 * np.exp(-((sa - s) / .26) ** 4))), arm_      # mjuk övergång på axeln, där ränderna möts, och en ren söm i armhålan
# ---------- lägen: allt som ändras mellan bilderna är tal, så att mellanbilder går att räkna fram ----------
# V = hans högra (till vänster i bilden), H = den andra: armbågen E och handen H, skrivna som om de satt på högra sidan i bilden. huvud = [vridning, nick, lutning], blick = [åt sidan, upp], lock = [övre, undre] 0 öppet 1 stängt
NERE = dict(E=(.80, -.02, .50), H=(.62, -.42, .02))      # bakom disken
HEJ = dict(E=(.92, -.14, .70), H=(1.00, -.40, 1.22)); HEJ2 = dict(E=(.92, -.14, .70), H=(.80, -.42, 1.24))
LYFT = dict(E=(.86, -.16, .60), H=(.86, -.60, .98)); KANT = dict(E=(.88, -.20, .62), H=(.70, -.74, .775))      # upp bredvid lådan, och på lådans kant
HAKA = dict(E=(.80, -.36, .60), H=(.33, -.74, .98)); PALOCK = dict(E=(.86, -.24, .62), H=(.47, -.84, .86))      # vid skägget, och på locket
GE = dict(E=(.86, -.20, .66), H=(.80, -.66, 1.06)); GE2 = dict(E=(.88, -.20, .68), H=(.86, -.64, 1.14))
def lage(V=NERE, H=NERE, huvud=(0, 0, 0), blick=(0, 0), lock=(.42, .16), bryn=0, mun=.0, luta=(0, 0)): return dict(V=V, H=H, huvud=huvud, blick=blick, lock=lock, bryn=bryn, mun=mun, luta=luta)
def mellan(a, b, t):
    if isinstance(a, dict): return {k: mellan(a[k], b[k], t) for k in a}
    if isinstance(a, tuple): return tuple(mellan(x, y, t) for x, y in zip(a, b))
    return a + (b - a) * t
vila = lage(mun=.5, blick=(0, -.05), lock=(.30, .24), bryn=.45, huvud=(0, 1, 0)); hej = lage(H=HEJ, huvud=(4, 3, 6), mun=1.05, bryn=.9, lock=(.24, .34)); vink = {**hej, 'H': HEJ2, 'huvud': (4, 3, 3)}
lyft = lage(V=LYFT, H=LYFT, mun=.3, blick=(0, -.25), lock=(.36, .2), bryn=.5, huvud=(0, -2, 0)); halla = {**vila, 'V': KANT, 'H': KANT}
tv = lage(V=KANT, H=HAKA, huvud=(-20, -9, -4), blick=(-.32, -.5), lock=(.50, .14), bryn=-.35); tm = {**tv, 'huvud': (2, -11, 0), 'blick': (0, -.55), 'bryn': .2}; th = {**tv, 'huvud': (20, -9, 5), 'blick': (.32, -.5), 'bryn': .6}
palock = lage(V=PALOCK, H=PALOCK, huvud=(0, -7, 0), blick=(0, -.45), lock=(.50, .2), bryn=.1, luta=(0, 3)); knip = {**palock, 'lock': (.90, .5), 'bryn': -1, 'huvud': (0, -10, 3)}
ge = lage(V=GE, H=GE, huvud=(0, 4, -3), mun=1.15, bryn=.9, lock=(.24, .46), blick=(0, .0)); skratt = {**ge, 'V': GE2, 'H': GE2, 'huvud': (0, 7, 3), 'lock': (.92, .55), 'mun': 1.3}
stolt = lage(V=dict(E=(1.02, .06, .62), H=(.62, -.42, .50)), H=dict(E=(1.02, .06, .62), H=(.62, -.42, .50)), huvud=(0, 9, -3), mun=.95, bryn=1, lock=(.30, .42), blick=(0, .1))      # händerna i sidorna och näsan i vädret
BILDER = {
    'vila': vila, 'blink': {**vila, 'lock': (1, .1)}, 'hej1': mellan(vila, hej, .35), 'hej2': mellan(vila, hej, .72), 'hej3': hej, 'hej4': mellan(hej, vink, .5), 'hej5': vink,
    'lyft1': mellan(vila, lyft, .5), 'lyft2': lyft, 'halla': halla, 'h-halla': halla, 'titta1': mellan(halla, tv, .5), 'titta2': tv, 'titta3': tm, 'titta4': th, 'titta5': {**th, 'lock': (1, .15)}, 'h-titta': tv, 'h-titta1': mellan(halla, tv, .5),
    'lock1': {**lyft, 'huvud': (0, -6, 0), 'blick': (0, -.45), 'lock': (.45, .2), 'mun': .0}, 'lock2': palock, 'h-lock2': palock, 'knip': knip,
    'ge1': mellan(palock, ge, .55), 'ge2': ge, 'ge3': mellan(ge, skratt, .5), 'ge4': skratt,
}

if NIVA: BILDER = {**{k: x for k, x in BILDER.items() if NIVA > 2 or not k.startswith('h-')}, 'stolt': stolt}      # i nivå 1 och 2 är ärmarna som vanligt

LAT, GRUND = [], {}
BORTA = bpy.data.materials.new('borta'); BORTA.use_nodes = True; BORTA.node_tree.links.new(BORTA.node_tree.nodes.new('ShaderNodeHoldout').outputs[0], BORTA.node_tree.nodes['Material Output'].inputs[0])
def stall(L, bara=None):      # bara = armarna som ska synas i en bild med bara händerna (1 = till vänster, 2 = till höger)
    for o in LAT: me = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
    LAT.clear(); armar = [arm(s, **L[k]) for s, k in ((-1, 'V'), (1, 'H'))]
    v, f, s, vems = kropp(armar); o = obj('bal', v, f, RANDIG, s, ROT); LAT.append(o)
    if bara: o.data.materials.append(BORTA); w = vems[np.asarray(f)]; o.data.polygons.foreach_set('material_index', (~np.isin(w, bara).all(1)).astype(int))
    for nr, (S, E, W, H, ax) in enumerate(armar, 1):
        def mudd(p): r = p - (W - ax * .02); h = r @ ax; return np.sqrt((np.linalg.norm(r - h[..., None] * ax, axis=-1) - .104) ** 2 + (h * .58) ** 2) - .041
        v, f = natt(mudd, W - .22, W + .22, .0085); LAT.append(obj('mudd', v, f, ROLL, None, ROT)); LAT[-1]['arm'] = nr
        v, f = klot(1, 60, 80); q = np.array(Vector((0, 0, 1)).rotation_difference(Vector(ax)).to_matrix()); LAT.append(obj('hand', (v * HR) @ q.T + H, f, HUD, {'farg': np.tile(SK[0], (len(v), 1))}, ROT)); LAT[-1]['arm'] = nr
    y, x, z = [math.radians(a) for a in L['huvud']]; HUVUD.rotation_euler = Matrix.Rotation(y, 4, 'Z').to_euler() if False else (Matrix.Rotation(y, 4, 'Z') @ Matrix.Rotation(-x, 4, 'X') @ Matrix.Rotation(z, 4, 'Y')).to_euler()
    ROT.rotation_euler = (math.radians(L['luta'][1]), math.radians(L['luta'][0]), 0)
    for o in OGON: o.rotation_euler = (Matrix.Rotation(L['blick'][0], 4, 'Z') @ Matrix.Rotation(-L['blick'][1] * .55, 4, 'X')).to_euler()
    for o, over, s in LOCK: k = L['lock'][0 if over else 1]; o.rotation_euler = ((math.radians(-38 + 62 * min(1, k)) if over else math.radians(42 - 52 * k)), 0, math.radians(s * 4) if over else 0)
    for o, s in BRYN: b = L['bryn']; o.location = (0, -.004 * b, .022 * b); o.rotation_euler = (0, -s * .10 * b if b > 0 else s * -.16 * -b * -1, 0)
    m = L['mun']; MUNNEN.scale = (.6 + .45 * m, 1, max(.05, .25 + .95 * m)); MUNNEN.location = (0, -.36 - .02 * m, -.255 - .012 * m)
    for o in MUNNEN.children: o.hide_render = m < .12
    # skägget läggs utanpå bröstet, kragen och handen i stället för att gå in i dem. Ordningen mellan testarna behålls, så att de inte hamnar i varandra
    M = np.array(Matrix.LocRotScale(HUVUD.location, HUVUD.rotation_euler, HUVUD.scale)); I = np.linalg.inv(M)
    def under(p): d = np.minimum(bal(p) - .052, armfalt(p, armar[0])); d = np.minimum(d, armfalt(p, armar[1])); d = np.minimum(d, krage(p, 0) - .012) if NIVA == 4 else d; return np.minimum(d, np.minimum(*[np.linalg.norm(p - a[3], axis=-1) - .165 for a in armar]))
    for o in SKAGGEN:
        if o.name not in GRUND: b = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', b); GRUND[o.name] = b.reshape(-1, 3)
        p = GRUND[o.name] @ M[:3, :3].T + M[:3, 3]; d0 = under(p); k = .035; mal = k * np.logaddexp(.012 / k, d0 / k); q = p.copy()
        for _ in range(12): g = lutning(under, q); g /= np.linalg.norm(g, axis=1)[:, None] + 1e-6; q += g * np.clip(mal - under(q), -.02, .05)[:, None] * (d0 < .15)[:, None]
        o.data.vertices.foreach_set('co', ((q - M[:3, 3]) @ I[:3, :3].T).ravel()); o.data.update()

# ---------- ljus, kamera ----------
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .68, .85, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .42
def ljus(p, e, c, s, mal=(0, 0, 1.1)): l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.color = c; l.size = s; o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (Vector(mal) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(o); return o
ljus((-2.6, -3.6, 4.0), 330, (1, .93, .80), 1.8); ljus((3.2, -2.6, 1.8), 75, (.75, .88, 1), 2.4); ljus((2.4, 2.8, 3.6), 260, (1, .86, .62), 1.4); ljus((-2.8, 2.4, 2.6), 150, (.6, .85, 1), 1.4); ljus((0, -2.2, -.6), 26, (1, .82, .6), 2, (0, 0, .8)).visible_glossy = False      # underifrån: ska inte speglas i ögonen
c = bpy.data.cameras.new('c'); c.lens = 70; c.sensor_width = 36; c.sensor_fit = 'HORIZONTAL'; co = bpy.data.objects.new('c', c); co.location = (0, -5.2, 1.75); co.rotation_euler = (Vector((0, 0, 1.12)) - co.location).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(co); sc.camera = co; c.shift_y = .0
sc.render.engine = 'CYCLES'; sc.cycles.samples = PROV; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = BR, HO
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'; sc.view_settings.exposure = .55; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.use_persistent_data = True

# ---------- lådan som genomskinliga skivor ----------
# Lådan ritas för sig (rita_stand.py) med en annan kamera. Här står skivor som täcker precis det som lådan täcker i spelet, så att armarna skyms
# rätt av den och kastar skugga på den. Hörnen är [åt sidan från mitten, neråt från bildens överkant] i andelar av bildens bredd, räknat ur
# kameran i rita_stand.py och måtten på .bs-lada i byte.css, och y är hur långt fram skivan står.
def varld(px, py, y): d = 1 / 1.9444; r = co.matrix_world.to_3x3() @ Vector((px * d, -(py - .6) * d, -1)); k = (y - co.location.y) / r.y; return tuple(co.location + r * k)
def skiva(namn, h): o = obj(namn, [varld(*x) for x in h], [tuple(range(len(h)))], ROLL, slat=False); o.is_shadow_catcher = True; return o
bpy.context.view_layer.update(); F, B = -1.02, -.50
LADA = [skiva('l-fram', [(-.305, .884, F), (.305, .884, F), (.292, 1.078, F), (-.292, 1.078, F)])] + [skiva('l-sida', [(s * .305, .884, F), (s * .265, .764, B), (s * .262, .93, B), (s * .292, 1.078, F)]) for s in (-1, 1)]
LOCKET = [skiva('l-lock', [(-.315, .872, F), (.315, .872, F), (.271, .747, B), (-.271, .747, B)]), skiva('l-lockkant', [(-.315, .872, F), (.315, .872, F), (.313, .889, F), (-.313, .889, F)])]

os.makedirs(UT, exist_ok=True)
for namn in A[3:] or BILDER:
    hander = namn.startswith('h-'); stall(BILDER[namn], (1,) if namn == 'h-titta' else (1, 2) if hander else None)
    for o in col.objects:
        if o.type == 'MESH' and o not in LADA + LOCKET and o.name.split('.')[0] != 'bal': o.is_holdout = hander and not (o.name.split('.')[0] in ('hand', 'mudd') and (namn != 'h-titta' or o['arm'] == 1))      # resten blir genomskinlig, men skymmer och kastar skugga som vanligt
    for o in LADA: o.hide_render = not hander
    for o in LOCKET: o.hide_render = namn != 'h-lock2'
    fil = os.path.join(tempfile.gettempdir(), f'handlare-{NIVA}-{namn}.png')
    def rita(prov=PROV): sc.cycles.samples = prov; sc.render.filepath = fil; bpy.ops.render.render(write_still=True); return Image.open(fil).convert('RGBA')
    bild = rita()
    if hander:      # skuggan får bara falla på lådan, inte i luften bredvid den: rita armarna en gång till utan skugga, och ta bort den del av skuggan som hamnar utanför lådans egen bild
        for o in LADA + LOCKET: o.is_shadow_catcher = False; o.is_holdout = True
        bara = np.asarray(rita(12)).astype(float)[..., 3] / 255
        for o in LADA + LOCKET: o.is_shadow_catcher = True; o.is_holdout = False
        duk = Image.new('RGBA', (BR, HO))
        for d in ('lada-bak', 'lada-fram') + (('lock',) if namn == 'h-lock2' else ()): duk.alpha_composite(Image.open(os.path.join(HAR_AR, '../prototyp/img/byte', d + '.webp')).convert('RGBA').resize((round(BR * .80), round(BR * .5867)), Image.LANCZOS), (round(BR * .10), round(BR * .59)))
        P = np.asarray(bild).astype(float) / 255; a = P[..., 3]; svag = .7 if namn == 'h-lock2' else .7 * np.clip((.884 - np.arange(HO)[:, None] / BR) / .04, 0, 1)      # på lådans sidor tonas skuggan ut neråt
        ny = np.clip(bara + np.clip(a - bara, 0, 1) * np.asarray(duk).astype(float)[..., 3] / 255 * svag, 0, 1)
        bild = Image.fromarray((np.dstack([np.clip(P[..., :3] * (a / np.maximum(ny, 1e-3))[..., None], 0, 1), ny]) * 255 + .5).astype('uint8'))
    bild.save(os.path.join(UT, namn + '.webp'), quality=84, method=6); print('klar', namn, flush=True)
