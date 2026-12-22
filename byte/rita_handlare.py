# Ritar fiskhandlaren som byter fiskar (prototyp/byte.js), en bild för varje läge i animationen.
# Formerna är mjuka avståndsfält (SDF) som görs om till 3D-modeller med marching cubes och renderas i Blender.
# Kör: python3 byte/rita_handlare.py [utmapp] [prover] [bredd] [bilder ...]     (pip install bpy scikit-image pillow)
# Utan bildnamn ritas alla i BILDER. Bilden h-<namn> är bara händerna: de läggs ovanpå disken eller lådan när han håller i den
# (h-ena = bara den vänstra i bilden, när han gör något med den andra).
import bpy, sys, os, math, tempfile
import numpy as np
from mathutils import Vector, Matrix
from skimage.measure import marching_cubes
from PIL import Image

A = sys.argv[1:]
UT = A[0] if A else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'prototyp', 'img', 'byte')
PROV = int(A[1]) if len(A) > 1 else 64
BR = int(A[2]) if len(A) > 2 else 720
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
    if rander:      # rand(f1, f2, bredd): skarpa ränder längs det mjuka värdet s
        a = n.nodes.new('ShaderNodeAttribute'); a.attribute_name = 's'; md = n.nodes.new('ShaderNodeMath'); md.operation = 'FRACT'; mu = n.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 1 / rander[2]
        r = n.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .56; e[0].color = (*lin(rander[0]), 1); e[1].position = .60; e[1].color = (*lin(rander[1]), 1); e2 = e.new(.965); e2.color = (*lin(rander[1]), 1); e3 = e.new(.995); e3.color = (*lin(rander[0]), 1)
        L(a.outputs['Fac'], mu.inputs[0]); L(mu.outputs[0], md.inputs[0]); L(md.outputs[0], r.inputs[0]); L(r.outputs[0], b.inputs['Base Color'])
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

HUD = mat('hud', rough=.48, attr='farg', sss=.18, brus=.08, skala=60)
RANDIG = mat('randig', rough=.85, rander=('#f1ece0', '#1d3a63', .125), brus=.35, skala=90, sheen=.3)
ROLL = mat('roll', '#ece6d8', .85, brus=.35, skala=90, sheen=.3)
FORKLADE = mat('forklade', '#f5a800', .34, brus=.12, skala=7, lack=.35)
FICKA = mat('ficka', '#e39500', .36, brus=.12, skala=9, lack=.35)
HAR = mat('har', rough=.62, attr='farg', brus=.15, skala=45, sheen=.2)
MOSSA = mat('mossa', '#182c4d', .9, brus=.5, skala=110, sheen=.5); BAND = mat('band', '#0f1d35', .8, brus=.4, skala=120); SKARM = mat('skarm', '#0b0e14', .22, lack=.6)
GULD = mat('guld', '#e8b13a', .28, metall=1); STAL = mat('stal', '#c9ced6', .3, metall=1); OGA = mat('oga', rough=.12, attr='farg', lack=1); MUN = mat('mun', '#5a1512', .5); TUNGA = mat('tunga', '#c4524e', .45, sss=.2); TAND = mat('tand', '#f6efe0', .25); FRANS = mat('frans', '#3a2a22', .6); KNUT = mat('knut', '#c43a2f', .8, brus=.3, skala=90, sheen=.4)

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
    v, f = klot(.083); a = np.degrees(np.arccos(np.clip(-v[:, 1] / .083, -1, 1))); c = np.tile(V(*lin('#f7f3ea')), (len(v), 1)); br = np.linspace(0, 1, len(v))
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
v, f = natt(lambda p: mjuk(ell(p, (0, -.10, -.33), (.25, .20, .20)), ell(p, (0, -.13, -.44), (.17, .15, .16)), .1), (-.4, -.45, -.75), (.4, .25, -.05), .02); obj('skaggbotten', v, f, HAR, {'farg': np.tile(V(*lin('#b9b6af')), (len(v), 1))}, HUVUD)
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
v, f = natt(lambda p: mjukmax(ell(p, (0, -.012, .030), (.078, .05, .03)), -(p[..., 2] - .012), .01), (-.12, -.09, -.05), (.12, .09, .09), .008); obj('tander', v, f, TAND, par=MUNNEN)

# mössan
MO = tom('mossan', (0, .03, .235), HUVUD); MO.rotation_euler = (math.radians(-11), math.radians(3), 0)
v, f = natt(lambda p: np.maximum(np.abs(np.linalg.norm(p[..., :2] / V(1, 1.03), axis=-1) - .352) - .012, np.abs(p[..., 2] - .055) - .062), (-.42, -.42, -.05), (.42, .42, .16), .0115); obj('band', v, f, BAND, par=MO)
def kulle(p): d = mjuk(ell(p, (0, .0, .20), (.445, .455, .115)), ell(p, (0, .0, .12), (.36, .37, .10)), .06); return np.maximum(d + .006 * np.sin(np.arctan2(p[..., 0], p[..., 1]) * 16) * np.clip((.2 - p[..., 2]) * 8, 0, 1), -(p[..., 2] - .085))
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
v, f = natt(bal, (-.8, -.7, -.45), (.8, .6, 1.5), .02); KROPP = obj('bal', v, f, RANDIG, {'s': v[:, 2] - .10 * v[:, 1] + .02}, ROT)
def forkl(p):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]; br = .27 + .24 / (1 + np.exp((z - .72) * 14)); kant = mjukmax(np.abs(x) - br, z - (1.0 - .10 * (np.abs(x) / .27) ** 2 * 0), .07); return np.maximum(mjukmax(np.abs(bal(p) - .026) - .013, kant, .012), y + .02)
v, f = natt(forkl, (-.68, -.68, -.45), (.68, .1, 1.1), .0125); obj('forklade', v, f, FORKLADE, par=ROT)
v, f = natt(lambda p: np.maximum(mjukmax(np.abs(bal(p) - .047) - .011, mjukmax(np.abs(p[..., 0]) - .25, np.abs(p[..., 2] - .30) - .15, .08), .01), p[..., 1] + .02), (-.4, -.68, .05), (.4, .0, .6), .011); obj('ficka', v, f, FICKA, par=ROT)
for s in (-1, 1):
    v, f = rorv(bez([(s * .225, -.385, .955), (s * .27, -.36, 1.18), (s * .27, -.12, 1.34), (s * .24, .15, 1.2)], 16), np.full(16, .034), 10, .45); obj('rem', v, f, FICKA, par=ROT)
    v, f = klot(.034, 14, 20); o = obj('spanne', v * V(1, .45, 1), f, STAL, par=ROT); o.location = (s * .215, -.428, .94)
# halsduken
w = np.linspace(0, 2 * np.pi, 40); v, f = natt(lambda p: mjuk(np.sqrt((np.linalg.norm((p - V(0, -.03, 1.27))[..., :2] / V(1, .95), axis=-1) - .215) ** 2 + ((p[..., 2] - 1.27 - .06 * p[..., 1]) * .8) ** 2) - .062 - .008 * np.sin(np.arctan2(p[..., 0], p[..., 1]) * 9 + p[..., 2] * 40), ell(p, (.0, -.29, 1.22), (.06, .05, .055)), .03), (-.34, -.4, 1.12), (.34, .3, 1.42), .013); obj('halsduk', v, f, KNUT, par=ROT)

# ---------- armar och händer: byggs om för varje bild ----------
def arm(sida, E, W, fr, nr, bojd, spret=1., pek=False):      # E = armbågen, W = handleden, fr = dit fingrarna pekar, nr = dit handflatan vetter, bojd = hur mycket fingrarna är böjda
    S = V(sida * .50, .03, 1.05); E, W = V(*E), V(*W); fr = enhet(fr); nr = np.asarray(nr, float); nr = enhet(nr - fr * (nr @ fr)); u = np.cross(nr, fr); u = u if (u @ V(-sida, 0, 0) >= -.2) else u; u = u * tumme(sida, fr, nr, u)
    ut = []
    lo = np.minimum(np.minimum(S, E), W) - .36; hi = np.maximum(np.maximum(S, E), W) + .36; m = E + (W - E) * .22
    v, f = natt(lambda p: mjuk(kap(p, S, E, .185, .15), kap(p, E, m, .15, .135), .06), lo, hi, .02); ab = E - S; ut.append(obj('arm', v, f, RANDIG, {'s': ((v - S) @ enhet(ab))}, ROT))
    ax = enhet(W - E); q = m + ax * .02
    def rulle(p): r = p - q; h = r @ ax; return np.sqrt((np.linalg.norm(r - h[..., None] * ax, axis=-1) - .125) ** 2 + (h * .62) ** 2) - .037
    v, f = natt(rulle, q - .24, q + .24, .013); ut.append(obj('rulle', v, f, ROLL, None, ROT))
    def hand(p):
        d = kap(p, E, W, .125, .078); d = mjuk(d, kap(p, W + fr * .05 - u * .03, W + fr * .13 - u * .035, .062, .055), .07); d = mjuk(d, kap(p, W + fr * .05 + u * .03, W + fr * .13 + u * .035, .062, .055), .04)
        F = None
        for i, (o, L) in enumerate([(.075, .125), (.026, .145), (-.026, .135), (-.074, .105)]):
            b = .05 if pek and i == 0 else 1.7 if pek else bojd; r1 = enhet(fr + u * o * 1.7 * spret); a = W + fr * .155 + u * o; c = math.cos(b * .55), math.sin(b * .55); d1 = r1 * c[0] + nr * c[1]; b1 = a + d1 * L * .55; e = math.cos(b * 1.35), math.sin(b * 1.35); b2 = b1 + (r1 * e[0] + nr * e[1]) * L * .55
            g = np.minimum(kap(p, a - fr * .03, b1, .037, .034), kap(p, b1, b2, .034, .029)); F = g if F is None else mjuk(F, g, .008)
        d = mjuk(d, F, .03); t0 = W + fr * .035 + u * .055; t1 = t0 + enhet(fr * .55 + u * .85 + nr * .25) * .09; t2 = t1 + enhet(fr * .95 + u * .35 + nr * (.2 + .4 * bojd)) * .075
        return mjuk(d, np.minimum(kap(p, t0, t1, .046, .038), kap(p, t1, t2, .038, .031)), .035)
    v, f = natt(hand, np.minimum(E, W) - .4, np.maximum(E, W) + .4, .0125); k = np.exp(-(np.linalg.norm(v - (W + fr * .19), axis=1) / .10) ** 2) * .55; ut.append(obj('hand', v, f, HUD, {'farg': SK[0] + (SK[1] - SK[0]) * k[:, None]}, ROT)); return ut
def tumme(sida, fr, nr, u):      # åt vilket håll tummen sitter: vänster och höger hand är varandras spegelbild
    return 1 if (np.dot(np.cross(fr, nr), u) > 0) == (sida > 0) else -1

# ---------- lägen: allt som ändras mellan bilderna är tal, så att mellanbilder går att räkna fram ----------
# V = hans högra (till vänster i bilden), H = den andra. huvud = [vridning, nick, lutning], blick = [åt sidan, upp], lock = [övre, undre] 0 öppet 1 stängt
VILA_V = dict(E=(-.80, -.02, .50), W=(-.52, -.55, .13), f=(.35, -1, -.12), n=(.05, .1, -1), b=.35)
VILA_H = dict(E=(.80, -.02, .50), W=(.52, -.55, .13), f=(-.35, -1, -.12), n=(-.05, .1, -1), b=.35)
sp = lambda d: {**d, **{k: (-d[k][0], *d[k][1:]) for k in 'EWfn'}}
HEJ = dict(E=(.93, -.12, .74), W=(1.0, -.36, 1.17), f=(.12, -.10, 1), n=(-.05, -1, -.05), b=.12)
HAKA = dict(E=(.70, -.42, .56), W=(.27, -.66, .93), f=(-.62, .10, .72), n=(-.35, .9, .1), b=.75)
GREPP = dict(E=(.83, -.22, .55), W=(.43, -.83, .62), f=(-.45, -.80, -.12), n=(-.08, .05, -1), b=.42)
GE = dict(E=(.80, -.22, .60), W=(.55, -.72, .96), f=(-.25, -.80, .26), n=(-.12, .15, 1), b=.30)
NED = dict(E=(.74, -.25, .62), W=(.30, -.80, .36), f=(-.25, -.75, -.60), n=(-.2, .6, -.6), b=.5)
def lage(V=VILA_V, H=VILA_H, huvud=(0, 0, 0), blick=(0, 0), lock=(.42, .16), bryn=0, mun=.0, luta=(0, 0)): return dict(V=V, H=H, huvud=huvud, blick=blick, lock=lock, bryn=bryn, mun=mun, luta=luta)
def mellan(a, b, t):
    if isinstance(a, dict): return {k: mellan(a[k], b[k], t) for k in a}
    if isinstance(a, tuple): return tuple(mellan(x, y, t) for x, y in zip(a, b))
    return a + (b - a) * t
vila = lage(mun=.5, blick=(0, -.05), lock=(.30, .24), bryn=.45, huvud=(0, 1, 0)); hej = lage(H=HEJ, huvud=(4, 3, 6), mun=1.05, bryn=.9, lock=(.24, .34)); vink = {**hej, 'H': {**HEJ, 'W': (.90, -.36, 1.19), 'f': (-.34, -.10, 1)}, 'huvud': (4, 3, 3)}
tv = lage(H=HAKA, huvud=(-20, -13, -4), blick=(-.32, -.5), lock=(.50, .14), bryn=-.35); tm = {**tv, 'huvud': (2, -15, 0), 'blick': (0, -.55), 'bryn': .2}; th = {**tv, 'huvud': (21, -13, 5), 'blick': (.32, -.5), 'bryn': .6}
grepp = lage(V=sp(GREPP), H=GREPP, huvud=(0, -9, 0), blick=(0, -.45), lock=(.50, .2), bryn=.1, mun=.0, luta=(0, 4)); knip = {**grepp, 'lock': (.90, .5), 'bryn': -1, 'huvud': (0, -12, 3), 'mun': .45}
ned = lage(V=sp(NED), H=NED, huvud=(0, -16, 0), blick=(0, -.6), lock=(.50, .15), luta=(0, 7), bryn=.3); ge = lage(V=sp(GE), H=GE, huvud=(0, 4, -3), mun=1.15, bryn=.9, lock=(.24, .46), blick=(0, .0)); skratt = {**ge, 'huvud': (0, 7, 3), 'lock': (.92, .55), 'mun': 1.3}
BILDER = {
    'vila': vila, 'blink': {**vila, 'lock': (1, .1)}, 'hej1': mellan(vila, hej, .35), 'hej2': mellan(vila, hej, .72), 'hej3': hej, 'hej4': vink,
    'titta1': mellan(vila, tv, .5), 'titta2': tv, 'titta3': tm, 'titta4': th, 'titta5': {**th, 'lock': (1, .15)},
    'tag1': mellan(th, grepp, .5), 'tag2': grepp, 'h-tag2': grepp, 'knip': knip, 'h-knip': knip,
    'ge1': ned, 'ge2': mellan(ned, ge, .5), 'ge3': ge, 'ge4': skratt, 'h-vila': vila, 'h-ena': tv,
}

LAT = []
def stall(L):
    for o in LAT: me = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
    LAT.clear()
    for s, k in ((-1, 'V'), (1, 'H')):
        ny = arm(s, L[k]['E'], L[k]['W'], L[k]['f'], L[k]['n'], L[k]['b']); LAT.extend(ny)
        for o in ny: o['sida'] = s
    y, x, z = [math.radians(a) for a in L['huvud']]; HUVUD.rotation_euler = Matrix.Rotation(y, 4, 'Z').to_euler() if False else (Matrix.Rotation(y, 4, 'Z') @ Matrix.Rotation(-x, 4, 'X') @ Matrix.Rotation(z, 4, 'Y')).to_euler()
    ROT.rotation_euler = (math.radians(L['luta'][1]), math.radians(L['luta'][0]), 0)
    for o in OGON: o.rotation_euler = (Matrix.Rotation(L['blick'][0], 4, 'Z') @ Matrix.Rotation(-L['blick'][1] * .55, 4, 'X')).to_euler()
    for o, over, s in LOCK: k = L['lock'][0 if over else 1]; o.rotation_euler = ((math.radians(-38 + 62 * min(1, k)) if over else math.radians(42 - 52 * k)), 0, math.radians(s * 4) if over else 0)
    for o, s in BRYN: b = L['bryn']; o.location = (0, -.004 * b, .022 * b); o.rotation_euler = (0, -s * .10 * b if b > 0 else s * -.16 * -b * -1, 0)
    m = L['mun']; MUNNEN.scale = (.6 + .45 * m, 1, max(.05, .25 + .95 * m)); MUNNEN.location = (0, -.36 - .02 * m, -.255 - .012 * m)
    for o in MUNNEN.children: o.hide_render = m < .12

# ---------- ljus, kamera ----------
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .68, .85, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .42
def ljus(p, e, c, s, mal=(0, 0, 1.1)): l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.color = c; l.size = s; o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (Vector(mal) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(o)
ljus((-2.6, -3.6, 4.0), 330, (1, .93, .80), 1.8); ljus((3.2, -2.6, 1.8), 75, (.75, .88, 1), 2.4); ljus((2.4, 2.8, 3.6), 260, (1, .86, .62), 1.4); ljus((-2.8, 2.4, 2.6), 150, (.6, .85, 1), 1.4); ljus((0, -2.2, -.6), 26, (1, .82, .6), 2, (0, 0, .8))
c = bpy.data.cameras.new('c'); c.lens = 70; c.sensor_width = 36; c.sensor_fit = 'HORIZONTAL'; co = bpy.data.objects.new('c', c); co.location = (0, -5.2, 1.75); co.rotation_euler = (Vector((0, 0, 1.12)) - co.location).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(co); sc.camera = co; c.shift_y = .0
sc.render.engine = 'CYCLES'; sc.cycles.samples = PROV; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = BR, HO
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'; sc.view_settings.exposure = .55; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.use_persistent_data = True

os.makedirs(UT, exist_ok=True)
for namn in A[3:] or BILDER:
    stall(BILDER[namn]); hander = namn.startswith('h-')
    for o in col.objects:
        if o.type == 'MESH': o.is_holdout = hander and not (o.name.split('.')[0] in ('hand', 'rulle') and (namn != 'h-ena' or o['sida'] < 0))      # resten blir genomskinlig, men skymmer och kastar skugga som vanligt
    sc.render.filepath = os.path.join(tempfile.gettempdir(), f'handlare-{namn}.png'); bpy.ops.render.render(write_still=True)
    Image.open(sc.render.filepath).save(os.path.join(UT, namn + '.webp'), quality=84, method=6); print('klar', namn, flush=True)
