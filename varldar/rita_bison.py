# Bakgrunden till Bisonstor i Nordamerika (prototyp/varldar/nordamerika/varianter.js och stil.css): en bison byggd av runda former som smälts ihop,
# med päls av hårstrån som klumpar ihop sig till lockar, fotograferad i Blender. Varje bild ligger för sig, så att de kan röra sig var för sig bakom fisken.
#   sol    en bison på prärien i solnedgången:       sol-bison.webp, sol-bak.webp (himlen, kullarna och hjorden) och sol-fram.webp (gräset längst fram)
#   snö    en bison på nära håll i snöfall:          sno-bison.webp, sno-bak.webp och sno-fram.webp (snödrivan längst fram)
# Kör:  python varldar/rita_bison.py [sol-bison sol-bak sol-fram sno-bison sno-bak sno-fram] [snabb]      (behöver bpy, numpy, scipy, scikit-image och Pillow)
#       Utan namn ritas alla. snabb = liten och kornig, för att prova. Bilderna hamnar i prototyp/img/varldar/nordamerika/bison/
import math, os, sys, tempfile
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
from scipy.spatial import cKDTree
HAR = os.path.dirname(os.path.abspath(__file__)); UT = os.environ.get('BISON_UT') or os.path.join(HAR, '..', 'prototyp', 'img', 'varldar', 'nordamerika', 'bison'); TMP = os.path.join(tempfile.gettempdir(), 'bison')
SNABB = 'snabb' in sys.argv; B, H = 1020, 618      # bilden bakom fisken på fångstkortet är 340 × 206
V = lambda *a: np.array(a, float); mix = lambda a, b, t: a + (b - a) * t
sstep = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
enh = lambda P: P / np.maximum(np.linalg.norm(P, axis=-1, keepdims=True), 1e-9)

# ---------------- bisonen: x = framåt, y = åt vänster, z = uppåt, i meter ----------------
def vrid(pitch, yaw=0.):      # pitch = nosen neråt
    c, s = math.cos(pitch), math.sin(pitch); a, b = math.cos(yaw), math.sin(yaw)
    return np.array([[a, -b, 0], [b, a, 0], [0, 0, 1]]) @ np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def bison(huvud):      # huvud = (nackens läge, pitch, yaw). Ger klumparna (mitt, radier, vridning, del), hornen och ögonen
    K = []; E = np.eye(3); L = lambda m, r, d='bak', M=E: K.append((V(*m), V(*r), M, d))
    L((-1.00, 0, 1.03), (.40, .30, .36)); L((-1.18, 0, 1.00), (.24, .25, .30)); L((-.50, 0, 1.02), (.62, .36, .37)); L((.02, 0, 1.06), (.58, .40, .46)); L((-.25, 0, 1.24), (.70, .20, .24))
    L((.24, 0, 1.36), (.50, .25, .43), 'man'); L((.42, 0, 1.03), (.42, .39, .50), 'man'); L((.55, 0, .80), (.30, .30, .30), 'man')
    n, pitch, yaw = V(*huvud[0]), huvud[1], huvud[2]; M = vrid(pitch, yaw); STOR = 1.14; Hv = lambda *p: n + M @ V(*p) * STOR; h = lambda *r: [x * STOR for x in r]
    for t in np.linspace(0, 1, 5): L(mix(V(.52, 0, 1.18), n + V(-.02, 0, -.10), t), mix(V(.40, .32, .44), V(.27, .25, .30), t), 'hals')
    L(Hv(.20, 0, -.06), h(.27, .172, .18), 'huvud', M); L(Hv(.05, 0, .02), h(.17, .175, .13), 'pannlugg', M); L(Hv(.32, 0, -.15), h(.24, .100, .10), 'skagg', M)
    L(Hv(.46, 0, -.055), h(.18, .108, .110), 'nos', M); L(Hv(.60, 0, -.05), h(.052, .092, .072), 'mule', M); L(Hv(.575, 0, -.125), h(.055, .072, .040), 'mule', M)
    for s in (1, -1):
        L(Hv(.04, s * .255, -.075), (.045, .095, .040), 'ora', M)
        for t in np.linspace(0, 1, 9): L((.46 - .04 * t + .10 * s * t, s * mix(.22, .20, t), mix(.72, .10, t)), [mix(.175, .070, t ** .6)] * 3, 'framben')
        for t in np.linspace(0, 1, 9): L((mix(-1.02, -1.20, t * 2) if t < .5 else mix(-1.20, -1.08 - .12 * s, t * 2 - 1), s * mix(.20, .19, t), mix(.86, .10, t)), [mix(.23, .070, min(1, t * 1.5) ** .7)] * 3, 'bakben')
        L((.50 + .10 * s, s * .20, .06), (.10, .075, .062), 'klov'); L((-1.03 - .12 * s, s * .19, .06), (.10, .072, .060), 'klov')
    for t in np.linspace(0, 1, 9): L((-1.40 - .06 * math.sin(t * 2.6), .02, mix(1.18, .62, t)), [.028 + .022 * sstep(.6, .9, t)] * 3, 'svans')
    horn = [[Hv(x, s * y, z) for x, y, z in ((.10, .12, .03), (.090, .23, .045), (.06, .315, .060), (.0, .365, .075), (-.07, .375, .09), (-.135, .355, .105), (-.19, .315, .115))] for s in (1, -1)]
    ogon = [(Hv(.275, 0, .030), M @ V(0, s, 0)) for s in (1, -1)]      # var man letar efter ytan, och åt vilket håll
    return K, horn, ogon, (n, M)
def falt(K, steg):      # avståndet till ytan i ett rutnät, där klumparna smälts ihop
    lo, hi = V(-1.75, -.80, -.04), V(1.95, .80, 2.05); G = np.stack(np.meshgrid(*[np.arange(a, b, steg) for a, b in zip(lo, hi)], indexing='ij'), -1).astype(np.float32); f = np.full(G.shape[:3], 9., np.float32)
    for m, r, M, d in K:
        X = ((G - m.astype(np.float32)) @ M.astype(np.float32)) / r.astype(np.float32); n = np.linalg.norm(X, axis=-1); e = (n - 1) * n / np.maximum(np.linalg.norm(X / r.astype(np.float32), axis=-1), 1e-5)
        k = .018 if d in ('ora', 'mule', 'klov', 'svans') else .085; h = np.clip(.5 + .5 * (f - e) / k, 0, 1); f = f * (1 - h) + e * h - k * h * (1 - h)
    return lo, gaussian_filter(f, .7)
def i_ytan(lo, steg, f, p, rikt):      # punkten där man kommer ut ur kroppen
    a = np.linspace(0, .5, 200)[:, None]; d = map_coordinates(f, ((p + rikt * a - lo) / steg).T, order=1); return p + rikt * a[np.argmax(d > 0)]

# längd, hur mycket det står ut, lockighet, hur hårt stråna dras ihop till lockar, färgen vid roten och i toppen
PALS = {
    'bak':      (.045, .30, .004, .25, (.026, .012, .005), (.085, .040, .017)),
    'bakben':   (.030, .25, .002, .20, (.018, .008, .004), (.055, .026, .011)),
    'man':      (.110, .70, .022, .66, (.050, .022, .009), (.230, .115, .046)),
    'hals':     (.125, .60, .022, .70, (.014, .006, .003), (.062, .028, .012)),
    'huvud':    (.040, .45, .007, .50, (.006, .003, .002), (.026, .012, .006)),
    'pannlugg': (.095, .75, .020, .66, (.007, .003, .002), (.034, .016, .008)),
    'skagg':    (.260, .20, .012, .66, (.005, .003, .002), (.022, .011, .006)),
    'nos':      (.014, .30, .001, .20, (.006, .004, .003), (.022, .012, .007)),
    'mule':     (.004, .20, .000, .00, (.006, .005, .005), (.012, .010, .010)),
    'ora':      (.045, .50, .004, .30, (.020, .010, .006), (.090, .045, .020)),
    'framben':  (.150, .22, .010, .66, (.007, .003, .002), (.030, .014, .007)),
    'klov':     (.003, .10, .000, .00, (.006, .005, .004), (.010, .008, .007)),
    'svans':    (.060, .25, .003, .50, (.014, .007, .004), (.050, .025, .012)),
}
def pals(K, lo, steg, f, nack, ogon, antal, sno=0., fro=3):      # strån: (antal, 6 punkter, 3), tjocklek och färg
    rng = np.random.default_rng(fro); g = np.stack(np.gradient(f, steg), -1); las = lambda A, P: map_coordinates(A, ((P - lo) / steg).T, order=1, mode='nearest')
    normal = lambda P: enh(np.stack([las(g[..., i], P) for i in range(3)], 1)); hi = lo + V(*f.shape) * steg; P = np.zeros((0, 3))
    while len(P) < antal:
        q = rng.uniform(lo, hi, (4_000_000, 3)); d = las(f, q); P = np.concatenate([P, q[np.abs(d) < .03]])
    P = P[:antal]
    for _ in range(4): P = P - normal(P) * las(f, P)[:, None]
    n = normal(P); delar = [k[3] for k in K]; bast, narm = np.full(len(P), 9.), np.zeros(len(P), int)
    for i, (m, r, M, d) in enumerate(K): e = np.linalg.norm(((P - m) @ M) / r, axis=1) - (.25 if d in ('mule', 'klov', 'ora', 'svans') else 0); narm = np.where(e < bast, i, narm); bast = np.minimum(e, bast)
    D = np.array(delar)[narm]; T = np.zeros((len(P), 10))
    for d, (a, b, c, e, f1, f2) in PALS.items(): T[D == d] = [a, b, c, e, *f1, *f2]
    # delarna går mjukt över i varandra
    tr = cKDTree(P); _, gr = tr.query(P, k=24, workers=-1); val = gr[:, ::3]; mjuk = ~np.isin(D, ['mule', 'klov'])
    for _ in range(6): T[mjuk] = T[val].mean(1)[mjuk]
    # benen är korthåriga nertill, manen är längst och ljusast över bogen
    ned = np.isin(D, ['framben', 'bakben']); T[ned, 0] = mix(.012, T[ned, 0], sstep(.26, .62, P[ned, 2])); L = T[:, 0] * rng.uniform(.65, 1.2, len(P))
    for o in ogon: L = np.minimum(L, mix(.006, .30, sstep(.030, .30, np.linalg.norm(P - o, axis=1))))      # ögonen syns
    fall = np.where(np.isin(D, ['bak', 'bakben'])[:, None], V(-1, 0, -.55), V(-.30, 0, -1.)); fram = nack[1] @ V(1, 0, 0)
    fall = np.where(np.isin(D, ['pannlugg'])[:, None], fram * .9 + V(0, 0, -.3), fall); fall = np.where(np.isin(D, ['huvud', 'nos'])[:, None], fram * -.1 + V(0, 0, -1.), fall)
    fall = enh(fall - n * (fall * n).sum(1, keepdims=True)); rik = enh(n * T[:, 1:2] + fall * (1.05 - T[:, 1:2]) + rng.normal(0, .13, P.shape)); tyngd = V(0, 0, -.55) + fall * .25
    si = enh(np.cross(rik, n + V(.01, .02, .03))); up = np.cross(si, rik)
    # lockarna: var fyrtionde strå är en ledare, och de andra dras mot det närmaste
    led = rng.permutation(len(P))[:len(P) // 42]; _, j = cKDTree(P[led]).query(P, workers=-1); led = led[j]; fas = rng.uniform(0, 6.283, len(P))[led]; varv = rng.uniform(3.5, 7.5, len(P))[led]; t = np.linspace(0, 1, 6)
    S = P[:, None] + rik[:, None] * (L[:, None] * t)[..., None] + tyngd[:, None] * (L[:, None] * t ** 2)[..., None]
    a = fas[:, None] + varv[:, None] * t; S = S + (si[:, None] * np.cos(a)[..., None] + up[:, None] * np.sin(a)[..., None] - si[:, None] * np.cos(fas)[:, None, None] - up[:, None] * np.sin(fas)[:, None, None]) * (T[:, 2:3] * t)[..., None]
    S = S + (S[led] - S) * (T[:, 3:4] * sstep(.05, .9, t) * rng.uniform(.6, 1, (len(P), 1)))[..., None]
    ljus = rng.uniform(.72, 1.28, len(P)) * rng.uniform(.80, 1.20, len(P))[led]; F = mix(T[:, None, 4:7], T[:, None, 7:10], (t ** 1.4)[None, :, None]) * ljus[:, None, None]
    if sno:      # snö som har lagt sig ovanpå ryggen, pannan och nosen
        brus = np.sin(P[:, 0] * 23 + 2 * np.sin(P[:, 1] * 17)) * np.sin(P[:, 1] * 21 + P[:, 2] * 13); m = sstep(.50, .86, n[:, 2] + .15 * brus + rng.normal(0, .10, len(P))) * sno * ~np.isin(D, ['mule', 'ora']); F = mix(F, np.array([.93, .95, .98]), (m[:, None] * sstep(.35, .95, t))[..., None])
    kvar = np.min([np.linalg.norm(S - o, axis=2).min(1) for o in ogon], axis=0) > .052; return S[kvar], F[kvar], D[kvar]

# ---------------- Blender ----------------
def scen(bredd, hojd, prov):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = 24 if SNABB else prov; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.cycles_curves.shape = 'RIBBONS'
    r.film_transparent = True; r.resolution_x, r.resolution_y = (bredd // 2, hojd // 2) if SNABB else (bredd, hojd); r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'; sc.cycles.transparent_max_bounces = 16; r.use_persistent_data = False
    return bpy, sc
def himmel(bpy, sc, farg, styrka):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*farg, 1); b.inputs[1].default_value = styrka
def lampa(bpy, sc, fran, farg, styrka, mjuk):      # fran = riktningen som ljuset kommer ifrån
    from mathutils import Vector
    l = bpy.data.lights.new('l', 'SUN'); l.energy = styrka; l.color = farg; l.angle = mjuk; o = bpy.data.objects.new('l', l); o.rotation_euler = Vector(fran).to_track_quat('Z', 'Y').to_euler(); sc.collection.objects.link(o)
def kamera(bpy, sc, plats, mot, mm, flytt=(0, 0)):
    from mathutils import Vector
    k = bpy.data.cameras.new('k'); k.lens = mm; k.sensor_width = 36; k.shift_x, k.shift_y = flytt; k.clip_end = 2000; o = bpy.data.objects.new('k', k); o.location = plats; o.rotation_euler = (Vector(mot) - Vector(plats)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); sc.camera = o
def har(bpy, sc, S, F, tjock, namn, glans=.35, genom=None):      # strån som riktiga hår. genom = hur mycket ljus som går rakt igenom (gräs), annars hårets egen shader
    n, k = S.shape[:2]; c = bpy.data.hair_curves.new(namn); c.add_curves([k] * n); c.points.foreach_set('position', S.astype(np.float32).ravel()); t = np.linspace(0, 1, k); w = (np.asarray(tjock).reshape(-1, 1) * np.ones((n, 1)) * (1 - .82 * t ** 1.6)).astype(np.float32); c.points.foreach_set('radius', w.ravel())
    a = c.attributes.new('farg', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([F, np.ones((n, k, 1))], 2).astype(np.float32).ravel()); o = bpy.data.objects.new(namn, c); sc.collection.objects.link(o)
    m = bpy.data.materials.new(namn); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; ut = next(x for x in N if x.type == 'OUTPUT_MATERIAL'); at = N.new('ShaderNodeAttribute'); at.attribute_name = 'farg'
    if genom is None: p = N.new('ShaderNodeBsdfHairPrincipled'); p.parametrization = 'COLOR'; L.new(at.outputs[0], p.inputs['Color']); p.inputs['Roughness'].default_value = glans; p.inputs['Radial Roughness'].default_value = .45; L.new(p.outputs[0], ut.inputs[0])
    else:
        d, g, mx = N.new('ShaderNodeBsdfDiffuse'), N.new('ShaderNodeBsdfTranslucent'), N.new('ShaderNodeMixShader'); mx.inputs[0].default_value = genom
        for x in (d, g): L.new(at.outputs[0], x.inputs[0])
        L.new(d.outputs[0], mx.inputs[1]); L.new(g.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], ut.inputs[0])
    c.materials.append(m); return o
def nat(bpy, sc, X, Y, farg, namn, grov=.7, glans=.3):      # farg = en färg eller en per punkt
    m = bpy.data.meshes.new(namn); m.from_pydata(np.asarray(X).tolist(), [], [tuple(map(int, y)) for y in Y]); m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); o = bpy.data.objects.new(namn, m); sc.collection.objects.link(o); mt = bpy.data.materials.new(namn); mt.use_nodes = True; p = mt.node_tree.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = grov; p.inputs['Specular IOR Level'].default_value = glans
    if np.ndim(farg) == 1: p.inputs[0].default_value = (*farg, 1)
    else: a = m.color_attributes.new('farg', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([farg, np.ones((len(farg), 1))], 1).astype(np.float32).ravel()); at = mt.node_tree.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'farg'; mt.node_tree.links.new(at.outputs[0], p.inputs[0])
    m.materials.append(mt); return o
def ror(M, R, n=20):      # ett avsmalnande rör genom punkterna: hornen
    M = np.array(M); u = np.linspace(0, len(M) - 1, 40); i = np.clip(u.astype(int), 0, len(M) - 2); q = np.concatenate([[2 * M[0] - M[1]], M, [2 * M[-1] - M[-2]]]); t = (u - i)[:, None]; a, b, c, d = q[i], q[i + 1], q[i + 2], q[i + 3]
    P = .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3); T = enh(np.gradient(P, axis=0)); A = enh(np.cross(T, V(1, .2, .1))); C = np.cross(A, T); v = np.linspace(0, 2 * math.pi, n, endpoint=False); r = np.interp(u / u[-1], np.linspace(0, 1, len(R)), R)
    X = (P[:, None] + (A[:, None] * np.cos(v)[:, None] + C[:, None] * np.sin(v)[:, None]) * r[:, None, None]).reshape(-1, 3); return X, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(39) for j in range(n)] + [tuple(range(39 * n, 40 * n))], np.repeat(u / u[-1], n)
def stall_bison(bpy, sc, huvud, antal, tjock=.0011, sno=0., plats=(0, 0, 0), skala=1., vridning=0., glans=.35, fro=3):
    from skimage.measure import marching_cubes
    if SNABB: antal, tjock = antal // 3, tjock * 1.7
    steg = .02; K, horn, ogon, nack = bison(huvud); lo, f = falt(K, steg); ogon = [i_ytan(lo, steg, f, *o) - o[1] * .004 for o in ogon]; S, F, D = pals(K, lo, steg, f, nack, ogon, antal, sno, fro); X, Y, _, _ = marching_cubes(f, -.006); X = X * steg + lo; ob = []
    ob.append(nat(bpy, sc, X, Y, (.014, .008, .005), 'hud', .9, .1)); ob.append(har(bpy, sc, S, F, np.where(np.isin(D, ['mule', 'klov']), tjock * .6, tjock), 'pals', glans))
    for M in horn: X, Y, u = ror(M, (.056, .056, .052, .044, .033, .019, .004)); r = .5 + .5 * np.sin(u * 60 + np.sin(u * 23)); ob.append(nat(bpy, sc, X, Y, mix(V(.085, .070, .055), V(.022, .018, .016), sstep(.15, .85, u)[:, None]) * (.75 + .4 * r * (1 - u))[:, None], 'horn', .32, .55))
    for p in ogon:
        v = np.linspace(0, 2 * math.pi, 24, endpoint=False); w = np.linspace(0, math.pi, 13); X = np.array([p + .034 * V(math.sin(a) * math.cos(b), math.sin(a) * math.sin(b), math.cos(a)) for a in w for b in v]); ob.append(nat(bpy, sc, X, [(i * 24 + j, i * 24 + (j + 1) % 24, (i + 1) * 24 + (j + 1) % 24, (i + 1) * 24 + j) for i in range(12) for j in range(24)], (.010, .005, .003), 'oga', .08, .4))
    for o in ob: o.location = plats; o.scale = (skala,) * 3; o.rotation_euler = (0, 0, vridning)
    return ob
def ta_bild(sc, namn):
    import bpy
    from PIL import Image
    os.makedirs(TMP, exist_ok=True); sc.render.filepath = f'{TMP}/{namn}.png'; bpy.ops.render.render(write_still=True); return Image.open(sc.render.filepath)
def brus(form, celler, fro, okt=5):      # mjukt brus 0-1, celler = (upp och ner, i sidled)
    rng = np.random.default_rng(fro); ut = np.zeros(form); s = 0
    for o in range(okt):
        n = [max(2, int(c * 2 ** o)) for c in celler]; g = rng.random((n[0] + 3, n[1] + 3)); y, x = np.meshgrid(np.linspace(1, n[0] + 1, form[0]), np.linspace(1, n[1] + 1, form[1]), indexing='ij'); ut += map_coordinates(g, [y, x], order=3) * .5 ** o; s += .5 ** o
    return np.clip(ut / s, 0, 1)
def som_bild(A):
    from PIL import Image; return Image.fromarray((np.clip(A, 0, 1) * 255 + .5).astype(np.uint8))
def som_tal(bild, form=None):
    from PIL import Image; return np.asarray(bild.convert('RGBA').resize(form, Image.LANCZOS) if form else bild.convert('RGBA'), np.float32) / 255
def over(bak, fram, a=1.): m = fram[..., 3:] * a; return bak * (1 - m) + fram[..., :3] * m
beskar = lambda bild: bild.crop(bild.getchannel('A').point(lambda a: 255 * (a > 20)).getbbox())      # utan tomma kanter: måtten står i stil.css (aspect-ratio)
def spara(bild, namn, q=84):
    os.makedirs(UT, exist_ok=True); p = f'{UT}/{namn}.webp'; bild.save(p, quality=q, method=6, alpha_quality=90 if q > 50 else 50); print(namn, bild.size, os.path.getsize(p) // 1024, 'kB', flush=True)

# ---------------- bilderna ----------------
SOL = (-.62, 1., .30)      # solen står snett bakom bisonen, till vänster i bilden
def gras(antal, nara, langt, syn, hojd, fro, mark, kam=0.):      # grässtrån framför kameran, lika täta i bilden på alla avstånd. syn = halva bildens bredd delat med avståndet
    rng = np.random.default_rng(fro); y = 1 / rng.uniform(1 / langt, 1 / nara, antal); x = rng.uniform(-1.1, 1.1, antal) * syn * y; k = 1 + np.sin(x * .9 + 2 * np.sin(y * .31)) * .22; h = hojd * rng.gamma(9, 1 / 9, antal) * k; t = np.linspace(0, 1, 6)
    lut = rng.normal(.16, .20, antal); lut2 = rng.normal(0, .14, antal); S = np.stack([x[:, None] + (h * lut)[:, None] * t ** 2, y[:, None] + (h * lut2)[:, None] * t ** 2, mark(x, y)[:, None] + h[:, None] * (t - .10 * t ** 3)], 2)
    torr = rng.random(antal)[:, None]; F = mix(mix(V(.16, .13, .025), V(.42, .27, .07), torr)[:, None] * .45, mix(V(.40, .30, .07), V(.80, .55, .20), torr)[:, None], (t ** .8)[None, :, None]) * rng.uniform(.6, 1.25, (antal, 1, 1)); return S, F, np.maximum(.0016, y * .00042)
MARK = lambda x, y: .16 * np.sin(x * .23 + 1) * np.sin(y * .11) * sstep(4, 14, y)
def sol_bison():
    bpy, sc = scen(900, 560, 64); himmel(bpy, sc, (.62, .50, .52), .55); lampa(bpy, sc, SOL, (1., .66, .34), 11., .03); lampa(bpy, sc, (.35, -1, .55), (1., .80, .62), 2.6, .6)
    stall_bison(bpy, sc, ((.98, 0, 1.47), math.radians(50), math.radians(-42)), 620_000); kamera(bpy, sc, (.12, -11, .75), (.12, 0, .98), 110); spara(beskar(ta_bild(sc, 'sol-bison')), 'sol-bison')
def sol_bak():
    hor = .44; y, x = np.meshgrid(np.linspace(0, 1, H), np.linspace(0, 1, B), indexing='ij'); u = np.clip(y / hor, 0, 1)[..., None]; r = np.hypot((x - .27) * B / H, y - .30)[..., None]      # solen
    A = np.stack([np.interp(u[..., 0], (0, .45, .8, 1), k) for k in ((.40, .86, 1., 1.), (.50, .66, .74, .82), (.68, .56, .42, .48))], -1)
    m = brus((H, B), (7, 3), 4); m2 = brus((H, B), (13, 4), 8); w = sstep(.50, .74, m * .7 + m2 * .3)[..., None] * (1 - sstep(.72, 1., u)); A = mix(A, mix(V(.62, .40, .50), V(1., .80, .58), np.clip(1.15 - r * 1.3, 0, 1)), w * .80)
    A = 1 - (1 - np.clip(A, 0, 1)) * (1 - np.clip(V(1., .84, .56) * (np.exp(-r * 7) * .85 + np.exp(-r * 2.4) * .30), 0, 1)); A = mix(A, V(1., .985, .90), sstep(.062, .052, r)); dis = V(1., .80, .50)
    for i, (hojd, farg, tat) in enumerate((((.135, V(.70, .47, .52), 2.2)), (.085, V(.62, .37, .34), 3.4), (.045, V(.50, .29, .17), 5.))):      # kullarna, ljusare och disigare längre bort
        k = hor - hojd * (.25 + 1.1 * brus((1, B), (1, tat), 20 + i, 4)[0]); m = sstep(-.0016, .0016, y - k[None])[..., None]; ned = sstep(0, .10, y - k[None])[..., None]; A = mix(A, mix(mix(farg, dis, .30 * np.exp(-r * 1.8)), dis, .55 * ned), m)
    bpy, sc = scen(B, H, 64); himmel(bpy, sc, (.75, .60, .50), .7); lampa(bpy, sc, SOL, (1., .70, .36), 9., .03); kamera(bpy, sc, (0, 0, .95), (0, 10, .95), 38, (0, (hor - .5) * H / B)); syn = 18 / 38; g = np.linspace(0, 1, 90); Y = 1.5 * (260 / 1.5) ** g; X = np.array([V(a * syn * d * 1.3, d, MARK(a * syn * d * 1.3, d)) for d in Y for a in np.linspace(-1, 1, 60)])
    nat(bpy, sc, X, [(i * 60 + j, i * 60 + j + 1, i * 60 + j + 61, i * 60 + j + 60) for i in range(89) for j in range(59)], (.20, .13, .045), 'mark', 1., 0.); S, F, w = gras(160_000 if SNABB else 420_000, 2.2, 150, syn, .36, 2, MARK); har(bpy, sc, S, F, w, 'gras', genom=.6); G = som_tal(ta_bild(sc, 'sol-gras'), (B, H))
    djup = .95 / np.maximum((y - hor) * 2 * syn * H / B, 1e-4); G[..., :3] = mix(G[..., :3], dis, (.82 * (1 - np.exp(-djup / 34)))[..., None]); A = over(A, G)
    bpy, sc = scen(B, H, 64); himmel(bpy, sc, (.62, .50, .52), .6); lampa(bpy, sc, SOL, (1., .66, .34), 11., .03); kamera(bpy, sc, (0, 0, .95), (0, 10, .95), 38, (0, (hor - .5) * H / B))      # hjorden långt bort
    for i, (a, d, v) in enumerate(((-.44, 21, 12), (-.27, 27, 170), (-.63, 30, 25), (-.14, 38, -8), (-.80, 40, 160))): stall_bison(bpy, sc, ((1.00, 0, (1.2, .85, 1.2, 1.0, 1.2)[i]), math.radians((56, 74, 56, 66, 56)[i]), 0), 60_000, .0042, plats=(a * syn * d, d, float(MARK(a * syn * d, d))), vridning=math.radians(v), fro=i)
    Q = som_tal(ta_bild(sc, 'sol-hjord'), (B, H)); Q[..., :3] = mix(Q[..., :3], V(.92, .62, .38), .40); Q[..., 3] *= 1 - sstep(hor + .035, hor + .07, y) * .85; spara(som_bild(over(A, Q)), 'sol-bak', 80)
def sol_fram():
    bpy, sc = scen(B, 260, 64); himmel(bpy, sc, (.75, .60, .50), .7); lampa(bpy, sc, SOL, (1., .70, .36), 10., .03); kamera(bpy, sc, (0, 0, .34), (0, 10, .34), 38, (0, -.03)); platt = lambda x, y: 0 * x - .06
    S, F, w = gras(9_000 if SNABB else 16_000, .95, 2.4, 18 / 38, .24, 7, platt); har(bpy, sc, S, F, w * 1.1, 'gras', genom=.6); spara(ta_bild(sc, 'sol-fram').resize((816, 208), 1), 'sol-fram', 42)      # mycket detaljer som mest syns som en färg: hårdare packad
def sno_bison():
    bpy, sc = scen(1020, 700, 64); himmel(bpy, sc, (.66, .80, 1.), .50); lampa(bpy, sc, (-.7, .5, 1.1), (1., .95, .88), 2.6, .35); lampa(bpy, sc, (-.35, -1, .45), (1., .95, .9), 1.7, .5)
    stall_bison(bpy, sc, ((1.02, 0, 1.60), math.radians(54), math.radians(-17)), 620_000, sno=1., vridning=math.radians(-90 + 24)); kamera(bpy, sc, (0, -8, 1.45), (0, 0, 1.25), 110); spara(beskar(ta_bild(sc, 'sno-bison')), 'sno-bison')
def gran(rita, x, bas, h, farg, rng):      # en gran med hängande grenar
    n = int(9 + h / 26); P, Q = [], []
    for i in range(n):
        t = (i + 1) / n; y = bas - h * (1 - t * .94); w = h * .21 * t ** .85 * rng.uniform(.8, 1.15); P += [(x - w, y + h * .035), (x - w * .52, y)]; Q += [(x + w * rng.uniform(.85, 1.1), y + h * .035), (x + w * .52, y)]
    rita.polygon([(x, bas - h)] + P + [(x - h * .015, bas), (x + h * .015, bas)] + Q[::-1], fill=farg)
def sno_bak():
    from PIL import Image, ImageDraw
    y, x = np.meshgrid(np.linspace(0, 1, H), np.linspace(0, 1, B), indexing='ij'); u = y[..., None]; A = np.stack([np.interp(y, (0, .35, .62, 1), k) for k in ((.50, .74, .90, .93), (.65, .80, .88, .95), (.80, .88, .91, .99))], -1); A += (brus((H, B), (4, 3), 5) - .5)[..., None] * .10 * (1 - sstep(.4, .7, u)); r = np.hypot((x - .24) * B / H, y - .30)[..., None]; A += V(.22, .15, .05) * np.exp(-r * 2.6); rng = np.random.default_rng(11)
    for i, (bas, h, farg, dis, sudd, antal) in enumerate(((.60, .26, V(.56, .67, .77), .5, 3., 60), (.66, .40, V(.38, .50, .61), .34, 4., 34), (.74, .62, V(.20, .31, .41), .16, 5.5, 13))):      # tre rader granar, disigare längre bort
        L = Image.new('L', (B, H)); d = ImageDraw.Draw(L); k = bas + .05 * (brus((1, B), (1, 3), 30 + i, 3)[0] - .5) * 2
        for a in np.sort(rng.uniform(-.04, 1.04, antal)): gran(d, a * B, H * k[min(B - 1, max(0, int(a * B)))] + 6, H * h * rng.uniform(.55, 1.1), 255, rng)
        m = gaussian_filter(np.asarray(L, float) / 255, sudd)[..., None]; pa = gaussian_filter(sstep(.50, .72, brus((H, B), (75, 42), 40 + i, 3)), (sudd * .7, sudd))[..., None] * .42; A = mix(A, mix(mix(farg, V(.90, .94, 1.), pa), V(.86, .90, .94), dis * sstep(bas - h, bas, u)), m)
        s = sstep(-.004, .010, y - k[None])[..., None]; A = mix(A, mix(V(.90, .93, .98), V(.80, .87, .96), sstep(.0, .20, y - k[None])[..., None] * brus((H, B), (6, 4), 50 + i)[..., None] * 1.3), s)
    A += (brus((H, B), (5, 3), 60) - .4)[..., None] * .22 * np.exp(-((u - .55) / .16) ** 2); spara(som_bild(A), 'sno-bak', 80)
def sno_fram():
    h = 200; S = 2; y, x = np.meshgrid(np.linspace(0, 1, h * S), np.linspace(0, 1, B * S), indexing='ij'); k = .30 + .34 * brus((1, B * S), (1, 3), 71, 3)[0] + .012 * brus((1, B * S), (1, 120), 72, 2)[0]; d = y - k[None]; m = sstep(-.010, .014, d); n = brus((h * S, B * S), (6, 14), 73)
    A = mix(V(.99, .995, 1.), V(.74, .83, .94), (sstep(0, .55, d) * (.55 + .6 * n))[..., None]) + (np.random.default_rng(5).random(d.shape)[..., None] > .9975) * .10; spara(som_bild(np.concatenate([A, m[..., None]], 2)).resize((B, h), 1), 'sno-fram', 82)

BILDER = {'sol-bison': sol_bison, 'sol-bak': sol_bak, 'sol-fram': sol_fram, 'sno-bison': sno_bison, 'sno-bak': sno_bak, 'sno-fram': sno_fram}
if __name__ == '__main__':
    for namn in [a for a in sys.argv[1:] if a in BILDER] or BILDER: BILDER[namn]()
