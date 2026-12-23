# Fiskörnen och flodhästarna i Afrika: 3D-modeller som fotograferas rakt uppifrån i varje läge, på samma sätt som svanarna (faglar/rita_faglar.py, som det mesta lånas från).
# Allt ritas två gånger, med solen från djurets vänstra och högra sida. Spelet (varldar/afrika/twist.js) blandar de två efter hur djuret är vänt.
# Kör: python twist/afrika_rita.py                 allt (cirka tio minuter), och packar det till prototyp/img/varldar/afrika/twist/djur.webp och listan i twist/afrika_ark.js
#      python twist/afrika_rita.py oglida,hvila    bara några rörelser. Sist: python twist/afrika_rita.py packa
#      python twist/afrika_rita.py 3d              örnens och flodhästens former till 3D-vyn, prototyp/img/varldar/afrika/twist/djur.bin
import json, math, os, sys, tempfile
import numpy as np
HAR = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.join(HAR, '..'); ARG = sys.argv[1:]; sys.argv = sys.argv[:1]; sys.path.insert(0, os.path.join(ROT, 'faglar'))
import rita_faglar as RF
from rita_faglar import Form, V, R, norm, mix, sstep, skift, T, mjuk, vingslag, vinge, mas, kurva, _brus
UT = os.path.join(ROT, 'prototyp', 'img', 'varldar', 'afrika', 'twist'); TMP = os.path.join(tempfile.gettempdir(), 'twist-afrika'); os.makedirs(TMP, exist_ok=True); os.makedirs(UT, exist_ok=True)
prick = lambda p, k=1.: _brus[int(abs(p[0] * 37 + p[1] * 91 + p[2] * 53) * k) % 512]
def moln(p, k=1., fro=0):      # mjukt brus i rummet, 0-1
    q = np.array(p, float) * k + fro; i = np.floor(q).astype(int); f = q - i; f = f * f * (3 - 2 * f); s = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): s += _brus[((i[0] + a) * 73 + (i[1] + b) * 179 + (i[2] + c) * 283) % 512] * (f[0] if a else 1 - f[0]) * (f[1] if b else 1 - f[1]) * (f[2] if c else 1 - f[2])
    return s

# ================= FISKÖRNEN: vitt huvud, bröst och stjärt, kastanjebrun på skuldrorna och svarta, breda vingar med fingrar =================
VIT, SV, KAST, GUL = (.94, .93, .90), (.020, .017, .017), (.25, .072, .026), (.90, .62, .08)
def ornvinge(u, t, k, rad):
    kant = 1 - .35 * abs(k - .5) * 2
    if rad == 0: return skift(SV, (.75 + .7 * t) * (1.25 - .45 * abs(k - .5) * 2))      # pennorna
    if rad == 1: return skift(SV, .8 + 1.1 * t) if u > .30 else skift(mix(np.array(KAST), np.array(SV), sstep(.12, .30, u)), .8 + .4 * t)
    b = sstep(.62, .40, u) if rad > 1 else 0; return tuple(mix(np.array(SV) * 1.3, np.array(KAST) * (.75 + .5 * t), b) * (1.08 if t > .8 else 1) * kant)
ORNVINGE = dict(RF.MASVINGE, axel=(1.15, .62, .78), arm=2.7, hand=2.75, svep=(13, -4), n=22, tjock=.21, spets=60, bredd=.80, smal=.52, langd=([0, .12, .3, .5, .66, .82, .93, 1], [2.6, 3.0, 3.1, 3.0, 3.15, 3.5, 3.3, 2.7]), rund=.5, farg=ornvinge)
def ornhuvud(F, h, r):      # den gula vaxhuden, den kraftiga krokiga näbben, och nackens vita fjädrar ner över ryggen
    y = norm(np.cross(V(0, 0, 1), r)); F.ror([V(.55, 0, .98), V(1.45, 0, 1.10), h + V(0, 0, .02)], [.66, .60, .52], lambda i, j, p: skift(VIT, .90 + .12 * prick(p)))
    F.klot(h + r * .60, (.24, .22, .22), GUL, r)
    for s in (1, -1): F.klot(h + r * .30 + y * s * .33 + V(0, 0, .22), (.20, .06, .05), skift(GUL, .9), r)
ORN = dict(kropp=lambda i, j, p: tuple(mix(mix(np.array(SV) * 1.6, np.array(KAST), sstep(.45, .8, abs(p[1])) * .9) * (.8 + .5 * prick(p)), np.array(VIT) * .95, max(sstep(.75, 1.05, p[0] + .22 * (prick(p, 3) - .5) + .35 * abs(p[1])), sstep(-1.75, -2.0, p[0])))), huvud=skift(VIT, .99),
    nabb=lambda i, j, p: GUL if i < .30 else (.05, .05, .06), nabbform=(1.15, 1.75, 1.5), spret=26, stjartl=lambda k: 2.15 - .35 * k, stjart=lambda t, k, p: skift(VIT, .82 + .16 * t), vinge=ORNVINGE, extra=ornhuvud)
def ben(F, ut, fram=0.):      # gula ben med klor. ut 0 = indragna, 1 = sträckta ner och fram
    for s in (1, -1):
        a = V(-.5, s * .34, .15); k = V(mix(-1.7, .4, fram), s * mix(.26, .52, ut), mix(.12, -.75, ut)); F.ror([a, mix(a, k, .5) + V(0, 0, -.05), k], [.24, .17, .12], lambda i, j, p: skift(VIT, .9) if i < .45 else GUL)
        for v in (-32, 0, 32, 180): d = V(math.cos(R(v)) * (1 if v != 180 else 1), math.sin(R(v)), -.25); F.ror([k, k + d * .34, k + d * .50 + V(0, 0, -.12)], [.07, .06, .02], lambda i, j, p: GUL if i < .7 else (.04, .04, .04))
def fisken(F):      # den lilla fisken i klorna, med huvudet framåt
    L = 1.85      # lite snett, så att stjärten och huvudet sticker fram bakom örnen
    def f(i, j, p): return (.50, .60, .64) if p[2] > -.72 else (.86, .89, .88)
    F.kropp([(x * L, w, a - .82, b - .82) for x, w, a, b in ((-1, .05, -.10, .10), (-.72, .09, -.13, .13), (-.35, .20, -.26, .22), (.1, .27, -.34, .28), (.55, .22, -.28, .24), (.85, .10, -.12, .10), (.95, .02, -.02, .02))], f)
    for s in (1, -1): F.fjader(V(-L + .05, 0, -.82), norm(V(-1, s * .10, s * .85)), V(0, 1, 0), .62, .42, (.30, .38, .42))
    c, q = math.cos(.95), math.sin(.95); F.v = [(x * c - y * q - 1.9, x * q + y * c + .1, z) for x, y, z in F.v]
def orn(vingar, roll=0, klor=0., fram=0., fisk=False, nick=0, vik=0):
    F = Form()
    if fisk: fisken(F)
    if klor or fisk: ben(F, max(klor, .35 if fisk else 0), fram)
    G = mas(vingar, M=dict(ORN, spret=mix(26, 44, klor))); n = len(F.v); F.v += G.v; F.c += G.c; F.f += [tuple(i + n for i in f) for f in G.f]
    for grad, a, b, z0 in ((nick, 0, 2, .7), (roll, 1, 2, .7)):
        if grad:
            c, q = math.cos(R(grad)), math.sin(R(grad)); P = np.array(F.v); P[:, 2] -= z0; A, B = P[:, a] * c - P[:, b] * q, P[:, a] * q + P[:, b] * c; P[:, a] = A; P[:, b] = B; P[:, 2] += z0; F.v = [tuple(p) for p in P]
    return F
GLID = dict(sl=7, sh=3, flex=.07)
SLAG = lambda i, n=16: vingslag(T * i / n, 36, 26, 8)
def dyklage(k): return dict(sl=mix(7, 16, k), sh=mix(3, -14, k), flex=.05, vik=mix(0, .52, k), bak=mix(0, 26, k))      # vingarna dras in mot kroppen
TAR = [dict(sl=mix(16, 34, k), sh=mix(-14, 30, k), flex=mix(.05, -.12, k), vik=mix(.52, 0, k), bak=mix(26, -8, k)) for k in (0, .35, .7, 1)]

ROR = {      # namn -> (sida i bildpunkter, hur många mått rutan är bred, vatten, var mitten ligger, bilderna)
    'oglida': (200, 17, 0, -.2, lambda: [orn(GLID, roll=-r) for r in (0, 8, 16, 24, 32)]),
    'oflyga': (200, 17, 0, -.2, lambda: [orn(SLAG(i)) for i in range(16)]),
    'odyk': (200, 17, 0, -.2, lambda: [orn(dyklage(mjuk(i + 1, 5)), klor=.25 * i / 3, fram=.4 * i / 3) for i in range(4)]),
    'otar': (200, 17, 0, -.2, lambda: [orn(v, klor=1, fram=.9) for v in TAR]),
    'oglidf': (200, 17, 0, -.2, lambda: [orn(GLID, roll=-r, fisk=True) for r in (0, 8, 16, 24, 32)]),
    'oflygaf': (200, 17, 0, -.2, lambda: [orn(SLAG(i), fisk=True) for i in range(16)]),
}

# ================= FLODHÄSTEN: ett mått är två decimeter. Vattenytan är z = 0, så bara ögonen, öronen, näsborrarna och ryggen sticker upp =================
SKINN, ROSA = np.array((.135, .098, .094)), np.array((.46, .235, .195))
def hud(p, rosa=0.):      # grålila hud med rosa på nosen, runt ögonen och längst ner på sidorna, och veck och fläckar
    b = moln(p, .8, 3) * .5 + moln(p, 2.4, 9) * .3 + moln(p, 5.5, 5) * .2; c = SKINN * (.45 + 1.15 * b); r = min(1, max(0, rosa * (.55 + .6 * moln(p, 1.3, 31)) + .9 * (moln(p, .6, 21) - .66)))
    v = 1 - .42 * max(0, math.sin(p[0] * 5.2 + 2.2 * moln(p, .7, 11)) - .55) / .45 * sstep(1.0, 2.6, abs(p[1])); return tuple((c * (1 - r) + ROSA * (.5 + .8 * b) * r) * v)      # vecken går ner längs sidorna
def vrid(P, m, x=0., z=0.):      # vrider punkterna runt m: x = nicka uppåt (grader), z = åt sidan
    P = np.array(P, float) - m; c, q = math.cos(R(x)), math.sin(R(x)); P = np.stack([P[:, 0] * c - P[:, 2] * q, P[:, 1], P[:, 0] * q + P[:, 2] * c], 1); c, q = math.cos(R(z)), math.sin(R(z)); return np.stack([P[:, 0] * c - P[:, 1] * q, P[:, 0] * q + P[:, 1] * c, P[:, 2]], 1) + m
KROPP = [(-8.6, .15, -1.2, -.7), (-7.9, 1.6, -3.2, -.10), (-6.5, 2.85, -4.6, .42), (-4.4, 3.5, -5.2, .66), (-1.8, 3.6, -5.3, .56), (.4, 3.3, -4.9, .22), (2.2, 2.7, -4.0, -.22), (4.2, 2.1, -3.2, -.5), (5.0, .2, -1.8, -1.2)]
OVER = [(3.6, .5, -1.4, -.45), (4.1, 1.35, -1.5, .12), (4.9, 1.55, -1.5, .42), (5.8, 1.30, -1.4, .38), (6.7, 1.02, -1.3, .10), (7.6, 1.28, -1.25, .10), (8.5, 1.66, -1.2, .34), (9.3, 1.58, -1.15, .36), (9.9, 1.05, -1.0, .05), (10.15, .1, -.8, -.5)]      # skallen och överkäken: smal i mitten och bred nos
UNDER = [(4.3, .4, -2.4, -1.5), (5.2, 1.15, -2.8, -1.4), (6.6, 1.15, -2.8, -1.4), (8.0, 1.45, -2.8, -1.35), (9.2, 1.50, -2.6, -1.35), (9.8, .9, -2.2, -1.4), (10.0, .1, -1.9, -1.6)]
HUVUD = 1.34      # huvudet är lite för stort med flit, det är det man ska se
def flodhast(djup=0., nos=0., gap=0., oron=(0., 0.), sving=0., rygg=0.):      # djup = så långt ner den har sjunkit, nos = nickar uppåt (grader), gap 0-1, oron = hur öronen är vridna, sving = huvudet åt sidan, rygg = ryggen lite lägre
    F = Form(); F.kropp(KROPP, lambda i, j, p: hud(p, .55 * sstep(2.2, 3.4, abs(p[1]))), n=44, ludd=.035)
    if rygg: F.v = [(x, y, z - rygg) for x, y, z in F.v]
    H = Form(); H.kropp(OVER, lambda i, j, p: tuple(ROSA * .62) if p[2] < -.95 and gap else hud(p, .62 * sstep(7.2, 9.2, p[0]) + .3 * sstep(.75, 1.35, abs(p[1])) * (p[0] < 6.4)), n=36, ludd=.012)
    for s in (1, -1):
        H.klot(V(5.35, s * 1.02, .44), (.60, .46, .48), lambda i, j, p: hud(p, .75), V(1, s * .2, .1)); H.klot(V(5.52, s * 1.20, .68), (.30, .25, .25), (.010, .008, .008)); H.klot(V(5.62, s * 1.24, .91), (.07, .06, .05), (.95, .95, .9))      # ögonen sitter på knölar
        H.klot(V(9.05, s * .66, .42), (.52, .36, .32), lambda i, j, p: hud(p, .85), V(1, s * .25, 0)); H.klot(V(9.12, s * .72, .70), (.22, .13, .10), (.02, .012, .012), V(.8, s * .5, 0))      # näsborrarna
        o = V(4.25, s * 1.16, .38); a = R(oron[0 if s > 0 else 1]); d = norm(V(-.30 + .75 * math.sin(a), s * (.62 + .3 * math.cos(a)), .72)); P = []      # öronen: små skålar
        t = norm(np.cross(d, V(1, 0, 0))); q = norm(np.cross(t, d))
        for u in np.linspace(0, 1, 9):
            w = .52 * math.sin(math.pi * (.16 + .80 * u)) ** .7; P.append([o + d * (1.25 * u) + t * w * math.cos(v) * s + q * w * .55 * abs(math.sin(v)) for v in np.linspace(0, math.pi, 9)])
        H.rutnat(P, lambda i, j, p: tuple(ROSA * (.55 + .3 * i)) if .2 < j < .8 else hud(p, .35))
    if gap:      # betarna i överkäken syns när den gapar
        for s in (1, -1): H.ror([V(8.9, s * 1.05, -1.1), V(9.1, s * 1.12, -1.75)], [.20, .10], (.90, .84, .66))
    H.v = [tuple(p) for p in vrid(H.v, V(4.4, 0, -.9), nos + 62 * gap)]
    J = Form(); J.kropp(UNDER, lambda i, j, p: tuple(ROSA * (.78 + .5 * moln(p, 1.4, 5))) if p[2] > -1.75 and abs(p[1]) < 1.25 else hud(p, .5), n=30)
    if gap:
        J.klot(V(6.9, 0, -1.42), (1.9, .74, .26), tuple(ROSA * 1.15))      # tungan
        for s in (1, -1): J.ror([V(8.95, s * 1.12, -1.5), V(9.10, s * 1.22, -.75), V(9.0, s * 1.24, -.15)], [.27, .22, .07], (.93, .87, .70)); J.ror([V(9.45, s * .38, -1.5), V(9.95, s * .36, -1.1)], [.17, .07], (.93, .87, .70))
    J.v = [tuple(p) for p in vrid(J.v, V(4.4, 0, -1.6), nos + 6 * gap)]
    for G in (H, J): G.v = [tuple((q - V(3.6, 0, 0)) * HUVUD + V(2.9, 0, 0)) for q in vrid(G.v, V(3.4, 0, 0), 0, sving)]; n = len(F.v); F.v += G.v; F.c += G.c; F.f += [tuple(i + n for i in f) for f in G.f]
    if gap: F.v = [(x, y, z + 1.9 * gap * sstep(-1, 5, x)) for x, y, z in F.v]      # den lyfter huvudet ur vattnet
    if djup: F.v = [(x, y, z - djup * (1 + .25 * sstep(6, -8, x) * min(1, djup))) for x, y, z in F.v]
    return F
ORON = [(0, 0), (55, 0), (-40, 25), (0, 60)]
ROR.update({
    'hvila': (150, 22, 1, .6, lambda: [flodhast(oron=o) for o in ORON]),      # ligger still: öronen viftar
    'hsving': (150, 22, 1, .6, lambda: [flodhast(sving=s, nos=2) for s in (9, 18, 27)]),      # tittar åt sidan (den andra sidan är samma bilder spegelvända)
    'hsjunk': (150, 22, 1, .6, lambda: [flodhast(djup=d, nos=-n, rygg=0) for d, n in ((.16, 0), (.34, -2), (.52, -4), (.72, -6), (.95, -8))]),      # dyker, eller kommer upp
    'hgap': (164, 24, 1, 1.6, lambda: [flodhast(gap=mjuk(i + 1, 8), oron=(-25 * mjuk(i + 1, 8),) * 2) for i in range(7)]),
})
SKUGGA = {'hskugga': (164, 24, 0, 1.6, lambda: [flodhast()])}      # hela kroppen, som blir den mörka skuggan under vattnet

# ================= bilderna =================
def rita(namn):
    import bpy
    from mathutils import Vector
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection; hast = namn[0] == 'h'
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'farg'; nt.links.new(a.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .30 if hast else .62
    vat = bpy.data.materials.new('vatten'); vat.use_nodes = True; h = vat.node_tree.nodes.new('ShaderNodeHoldout'); vat.node_tree.links.new(h.outputs[0], vat.node_tree.nodes['Material Output'].inputs[0])
    me = bpy.data.meshes.new('v'); me.from_pydata([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [], [(0, 1, 2, 3)]); me.materials.append(vat); vatten = bpy.data.objects.new('v', me); col.objects.link(vatten)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .78, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55 if hast else .50
    l = bpy.data.lights.new('sol', 'SUN'); l.energy = 3.4 if hast else 2.75; l.angle = R(4); l.color = (1, .95, .86); sol = bpy.data.objects.new('sol', l); col.objects.link(sol)
    sida, matt, ivatten, mitt, gor = {**ROR, **SKUGGA}[namn]; c = bpy.data.cameras.new('k'); c.type = 'ORTHO'; c.clip_end = 200; k = bpy.data.objects.new('k', c); k.location = (mitt, 0, 60); col.objects.link(k); sc.camera = k
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 80; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 3; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.use_persistent_data = True; sc.cycles.filter_width = 1.2
    sc.render.resolution_x = sc.render.resolution_y = sida; c.ortho_scale = matt; vatten.hide_render = not ivatten; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
    for i, F in enumerate(gor()):
        me = bpy.data.meshes.new('f'); me.from_pydata(F.v, [], F.f); me.materials.append(m); at = me.color_attributes.new('farg', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.array([(*q, 1) for q in F.c], np.float32).ravel()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o = bpy.data.objects.new('f', me); col.objects.link(o)
        for s, y in (('v', 1), ('h', -1)): sol.rotation_euler = Vector((.10, y, 1.15)).to_track_quat('Z', 'Y').to_euler(); sc.render.filepath = os.path.join(TMP, f'{namn}-{i}-{s}.png'); bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(o)


def packa():      # varje bild beskärs, och läggs rad för rad på ett enda ark. Listan över var de ligger skrivs in i twist.js
    from PIL import Image, ImageFilter
    bilder = []
    for n, (sida, matt, vat, mitt, _) in {**ROR, **SKUGGA}.items():
        i = 0; px = sida / matt
        while os.path.exists(os.path.join(TMP, f'{n}-{i}-v.png')):
            par = [Image.open(os.path.join(TMP, f'{n}-{i}-{s}.png')).convert('RGBA') for s in 'vh']
            if n == 'hskugga':      # kroppen under vattnet: suddig och färgad av vattnet, så att man anar att huvud och rygg hör ihop
                a = np.asarray(par[0].getchannel('A').filter(ImageFilter.GaussianBlur(2.6)), float); f = np.asarray(par[0].convert('RGBa').filter(ImageFilter.GaussianBlur(1.6)), float); f = f[..., :3] / np.maximum(f[..., 3:], 40) * 255; ut = np.zeros((*a.shape, 4), np.uint8); ut[..., :3] = np.clip(f * .42 + np.array((10, 30, 28)), 0, 255); ut[..., 3] = np.clip(a * 1.04, 0, 255); par = [Image.fromarray(ut)] * 2
            elif vat:      # en ljus kant där vattnet möter huden, och lite mörkare precis innanför
                ny = []
                for p in par:
                    A = p.getchannel('A'); a = np.asarray(A, float) / 255; ut = np.asarray(A.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.3)), float) / 255 * .30; inne = np.asarray(A.filter(ImageFilter.GaussianBlur(2.2)), float) / 255
                    q = np.asarray(p, float); c = q[..., :3] * (.62 + .38 * np.clip(inne * 1.35 - .15, 0, 1))[..., None]; al = a + ut * (1 - a); rgb = (c * a[..., None] + np.array((214, 236, 226)) * (ut * (1 - a))[..., None]) / np.maximum(al, 1e-4)[..., None]
                    ny.append(Image.fromarray(np.dstack([np.clip(rgb, 0, 255), al * 255]).astype(np.uint8)))
                par = ny
            b = [p.getchannel('A').point(lambda a: 255 if a > 5 else 0).getbbox() for p in par]; b = (min(q[0] for q in b), min(q[1] for q in b), max(q[2] for q in b), max(q[3] for q in b))
            bilder += [(n, i, s, p.crop(b), b[0] - sida / 2 + mitt * px, b[1] - sida / 2) for s, p in zip('vh', par) if not (n == 'hskugga' and s == 'h')]; i += 1
    B = 1400; x = y = rad = 0; plats = {}
    for q in sorted(bilder, key=lambda q: (-q[3].height, q[0], q[1], q[2])):
        w, h = q[3].size
        if x + w > B: x, y, rad = 0, y + rad + 2, 0
        plats[q[:3]] = (x, y); rad = max(rad, h); x += w + 2
    ark = Image.new('RGBA', (B, y + rad)); ut = {n: dict(px=round(q[0] / q[1], 4), b=[]) for n, q in {**ROR, **SKUGGA}.items()}
    for n, i, s, p, dx, dy in bilder: ark.paste(p, plats[n, i, s]); (ut[n]['b'].append([*p.size, round(dx, 1), round(dy, 1), *plats[n, i, s]]) if s == 'v' else ut[n]['b'][-1].extend(plats[n, i, s]))
    ark.save(os.path.join(UT, 'djur.webp'), quality=88, method=6, alpha_quality=90); skriv_in('ARK', json.dumps(ut, separators=(',', ':'))); print(ark.size, os.path.getsize(os.path.join(UT, 'djur.webp')))
def skriv_in(namn, text):      # byter ut raden som börjar med const NAMN = i twist.js
    fil = os.path.join(ROT, 'prototyp', 'varldar', 'afrika', 'twist.js'); r = open(fil, encoding='utf8').read().split('\n'); i = next(k for k, q in enumerate(r) if q.startswith('const ' + namn + ' = ')); r[i] = 'const ' + namn + ' = ' + text + ';'; open(fil, 'w', encoding='utf8').write('\n'.join(r))

# ================= formerna till 3D-vyn: samma modeller med färre punkter. Vingslagen och gapet görs i grafikkortet =================
def gles(gor):      # bygger formen med färre punkter
    fj, rn = Form.fjader, Form.rutnat
    def fjader(s, rot, rikt, nrm, langd, bredd, farg, boj=0, spets=.55, m=9, valv=.1): fj(s, rot, rikt, nrm, langd, bredd * 1.25, farg, boj, spets, 5, valv)
    def rutnat(s, P, C, sluten=False):
        h, w = len(P), len(P[0]); r = list(range(0, h, 2 if h > 9 else 1)) + ([h - 1] if h > 9 and (h - 1) % 2 else []); k = list(range(0, w, 2)) if sluten and w > 9 else list(range(w))
        rn(s, [[P[i][j] for j in k] for i in r], (lambda i, j, p: C(r[round(i * (len(r) - 1))] / (h - 1), k[round(j * (len(k) - 1))] / (w - 1), p)) if callable(C) else C, sluten)
    Form.fjader, Form.rutnat = fjader, rutnat
    try: return gor()
    finally: Form.fjader, Form.rutnat = fj, rn
def tredim():
    n0 = ORNVINGE['n']; ORNVINGE['n'] = 12; ut = {}
    ut['orn'] = [gles(lambda v=v: orn(v)) for v in (dict(sl=5, sh=2, flex=.05), dict(sl=40, sh=44, flex=-.02), dict(sl=-24, sh=-34, flex=.10))]      # glider, och vingarna uppe och nere
    F = Form(); gles(lambda: fisken(F)); ut['fisk'] = [F]; ORNVINGE['n'] = n0; ut['hast'] = [gles(lambda: flodhast(gap=.001)), gles(lambda: flodhast(gap=1, oron=(-25, -25)))]
    huvud, data = {}, b''
    for namn, former in ut.items():
        F = former[0]; idx = np.array([t for a, b_, c, d in F.f for t in ((a, b_, c), (a, c, d))], np.uint16); P = [np.round(np.array(G.v) * 1000).astype(np.int16) for G in former]; C = np.clip(np.array(F.c) ** (1 / 2.2) * 255, 0, 255).astype(np.uint8)
        d = [q.tobytes() for q in P] + [C.tobytes(), idx.tobytes()]; d = [q + b'\0' * (-len(q) % 4) for q in d]; huvud[namn] = dict(n=len(F.v), i=int(idx.size), former=len(P), vid=len(data)); data += b''.join(d); print(namn, len(F.v), idx.size // 3)
    h = json.dumps(huvud).encode(); h += b' ' * (-len(h) % 4); open(os.path.join(UT, 'djur.bin'), 'wb').write(np.uint32(len(h)).tobytes() + h + data); print('djur.bin', 4 + len(h) + len(data))

if __name__ == '__main__':
    vad = ARG[0] if ARG else ','.join([*ROR, *SKUGGA])
    if vad not in ('packa', '3d'):
        for n in vad.split(','): rita(n); print(n, flush=True)
    if vad == 'packa' or not ARG: packa()
    if vad == '3d' or not ARG: tredim()
