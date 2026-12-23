# Ritar det som finns i akvariet (prototyp/img/tank/): växter, stenar, roten, skattkistan, filtret, sanden och bänken som akvariet står på.
# Varje sak ritas för sig i Blender, genomskinlig och med lampan rakt ovanför, och läggs i en gemensam bild (saker.webp). Spelet ställer ut dem
# på olika djup i akvariet (akvarietank.js), så att fiskarna kan simma mellan dem.
#   python akvarium/rita_tank.py [prover]             ritar om allt (behöver bpy, numpy och Pillow, cirka 10 minuter med 96 prover)
#   python akvarium/rita_tank.py 96 kista rot         bara de sakerna, resten tas ur mappen akvarium/.cache
# Skriver ut tabellen SAKER som ska stå i akvarietank.js.
import math, os, random, sys
import numpy as np
from PIL import Image
HAR = os.path.dirname(os.path.abspath(__file__)); UT = os.path.join(HAR, '..', 'prototyp', 'img', 'tank'); CACHE = os.path.join(HAR, '.cache')
SAMP = int(sys.argv[1]) if len(sys.argv) > 1 else 96
PX = 190                                         # bildpunkter per enhet. Akvariet är ungefär 3,4 enheter högt
R = random.uniform

def blender():
    global bpy, Vector, noise, sc, col
    import bpy
    from mathutils import Vector, noise

def ny_scen():
    global sc, col
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (.16, .30, .38, 1); b.inputs[1].default_value = .75
    def ljus(typ, p, e, c, s, mal):
        l = bpy.data.lights.new('l', typ); l.energy = e; l.color = c; setattr(l, 'size' if typ == 'AREA' else 'angle', s)
        o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (Vector(mal) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(o)
    ljus('AREA', (-.4, -.9, 5.4), 560, (1, .98, .90), 3.4, (0, .3, 0)); ljus('AREA', (1.6, 2.4, 4.6), 240, (.75, .95, 1), 2, (.2, .3, .6)); ljus('SUN', (-2, -4, 5), 1.5, (1, .97, .88), .1, (0, 0, 0))
    sc.render.engine = 'CYCLES'; sc.cycles.samples = SAMP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.render.film_transparent = True
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'

def mat(rgb, rough=.6, trans=0, bump=0, scale=8, rgb2=None, metall=0, streck=None):
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metall
    if rgb2 or bump:
        tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 8; ut = tc.outputs['Object']
        if streck: mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = streck; nt.links.new(ut, mp.inputs[0]); ut = mp.outputs[0]      # träets ådring: bruset dras ut åt ett håll
        nt.links.new(ut, n.inputs['Vector'])
        if rgb2: r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .35; e[1].position = .68; e[0].color = (*rgb, 1); e[1].color = (*rgb2, 1); nt.links.new(n.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
        if bump: bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bump; bu.inputs['Distance'].default_value = .05; nt.links.new(n.outputs['Fac'], bu.inputs['Height']); nt.links.new(bu.outputs['Normal'], b.inputs['Normal'])
    if not rgb2: b.inputs['Base Color'].default_value = (*rgb, 1)
    if trans:                                    # bladen släpper igenom lampans ljus
        t = nt.nodes.new('ShaderNodeBsdfTranslucent'); t.inputs['Color'].default_value = (*[min(1, c * 1.7) for c in (rgb2 or rgb)], 1); mx = nt.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = trans
        nt.links.new(b.outputs[0], mx.inputs[1]); nt.links.new(t.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    return m
def obj(v, f, m, jamn=True):
    me = bpy.data.meshes.new('o'); me.from_pydata(v, [], f); me.materials.append(m); o = bpy.data.objects.new('o', me); col.objects.link(o)
    if jamn: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o
def grona(): return [mat(a, .45, .45, rgb2=b, scale=3) for a, b in [((.03, .13, .015), (.11, .33, .04)), ((.05, .18, .02), (.20, .43, .06)), ((.02, .10, .02), (.08, .25, .05))]]
def roda(): return [mat(a, .45, .5, rgb2=b, scale=3) for a, b in [((.20, .022, .02), (.48, .09, .06)), ((.28, .05, .03), (.62, .17, .08))]]

def blad(bas, langd, bredd, lut, rikt, m, vrid=0, topp=.15, seg=16, vag=0, st=0):   # ett blad: ett smalt band som böjer sig
    v, f, p, a = [], [], Vector(bas), .02
    for i in range(seg + 1):
        k = i / seg; w = bredd * (min(1, k * 5 + .35)) * (1 - max(0, (k - .55) / .45) ** 2 * (1 - topp)); s = Vector((-math.sin(rikt + vrid * k), math.cos(rikt + vrid * k), 0)) * w; mitt = Vector((0, 0, .18 * w)); v += [p - s + mitt, p - mitt * .4, p + s + mitt]
        a = lut * (st + (1 - st) * k * k) + vag * math.sin(k * 7 + rikt); p = p + Vector((math.cos(rikt) * math.sin(a), math.sin(rikt) * math.sin(a), math.cos(a))) * langd / seg
    for i in range(seg):
        for q in (0, 1): f.append((i * 3 + q, i * 3 + q + 1, i * 3 + q + 4, i * 3 + q + 3))
    obj(v, f, m)
def gras(n, l, sx, lut=.55):
    g = grona()
    for i in range(n): blad((random.gauss(0, sx), random.gauss(0, .14), 0), l * R(.55, 1.08), R(.028, .052), R(-.1, lut), R(0, 6.28), random.choice(g), R(-1.5, 1.5), vag=R(.03, .14), seg=26)
def rosett(n, l, b, m, x=0, y=0):
    for i in range(n): r = i / n * 6.28 * 2.4 + R(-.2, .2); blad((x + .03 * math.cos(r), y + .03 * math.sin(r), 0), l * R(.7, 1.1), b * R(.8, 1.2), R(.85, 1.65), r, random.choice(m), topp=.05, st=R(.15, .5))
def stjalkar(n, l, sx):                          # stjälkväxt: raka stjälkar med täta småblad, gröna längst ner och röda i toppen
    g, r = grona(), roda()
    for i in range(n):
        x, y, h, lx, rx = random.gauss(0, sx), random.gauss(0, .13), l * R(.6, 1.06), R(-.12, .12), R(0, 6); v, f, varv = [], [], int(h / .065)
        for k in range(varv):
            t = k / varv; z = h * t; px, py = x + lx * t * t * 2 + .03 * math.sin(t * 5 + rx), y + .02 * math.cos(t * 6 + rx); bl = .17 * (1 - .55 * t ** 3) * min(1, .5 + t * 3)
            for j in range(3): blad((px, py, z), bl * R(.8, 1.15), .032, R(1.0, 1.5) - .5 * t, k * 1.05 + j * 2.09 + R(-.2, .2), random.choice(r if t > R(.22, .5) else g), topp=.1, seg=5, st=.6)
            v += [(px - .009, py, z), (px + .009, py, z), (px, py - .009, z)]
            if k: a = k * 3; f += [(a - 3, a - 2, a + 1, a), (a - 2, a - 1, a + 2, a + 1), (a - 1, a - 3, a, a + 2)]
        obj(v, f, g[1])
def sten(x, y, s, m, fro, platt=.7):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=1); o = bpy.context.object; o.data.materials.append(m)
    for v in o.data.vertices:
        p = v.co.copy(); q = p * 1.1 + Vector((fro * 9.1, 0, 0)); d = 1 + .42 * noise.noise(q) + .16 * noise.noise(q * 2.7) + .05 * noise.noise(q * 7); v.co = Vector((p.x * d, p.y * d, p.z * d * platt))
    o.scale = (s * R(.95, 1.3), s, s); o.rotation_euler[2] = R(0, 6); o.location = (x, y, s * platt * .34); bpy.ops.object.shade_smooth()
def stenar(): return mat((.10, .11, .12), .75, bump=.7, scale=5, rgb2=(.38, .39, .39)), mat((.15, .10, .07), .8, bump=.7, scale=5, rgb2=(.46, .36, .26)), mat((.05, .09, .03), .95, bump=1, scale=14, rgb2=(.22, .30, .11))
def ror(pts, r0, r1, m):
    cu = bpy.data.curves.new('r', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 6; cu.resolution_u = 14; s = cu.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for i, p in enumerate(pts): b = s.bezier_points[i]; b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'; b.radius = r0 + (r1 - r0) * i / (len(pts) - 1)
    cu.materials.append(m); col.objects.link(bpy.data.objects.new('r', cu))
def lada(x, y, z, bx, by, bz, m, rund=.02, vrid=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object; o.scale = (bx, by, bz); o.rotation_euler = vrid; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    d = o.modifiers.new('b', 'BEVEL'); d.width = rund; d.segments = 3; o.data.materials.append(m); return o

def s_rot():
    t = mat((.06, .032, .017), .85, bump=1, scale=9, rgb2=(.25, .15, .08)); g = grona()
    ror([(-1.35, 0, -.05), (-.7, .1, .36), (0, 0, .60), (.65, .05, .98), (1.15, 0, 1.52)], .16, .03, t); ror([(-.28, .05, .52), (-.12, -.1, .98), (-.34, -.15, 1.42), (-.2, -.1, 1.86)], .08, .012, t)
    ror([(.38, .02, .80), (.8, -.2, .80), (1.3, -.25, 1.0)], .065, .012, t); ror([(-.9, 0, .24), (-1.2, -.2, .66), (-1.12, -.2, 1.08)], .065, .012, t); ror([(-.1, 0, .55), (.35, -.1, .2), (.7, -.15, -.05)], .10, .05, t)
    for i in range(620):                         # mossa på ovansidan
        k = R(0, 1); x = -1.2 + 1.9 * k; blad((x, R(-.10, .10), .16 + .78 * k ** .95 + .02), R(.05, .13), .012, R(.2, 1.5), R(0, 6.28), random.choice(g), seg=5)
    rosett(9, .30, .055, g, -.55, -.12)
def marken():                                    # sanden syns inte själv, men skymmer det som är nedgrävt i den
    N = 60; v = [(-4 + 8 * i / N, -3 + 6 * j / N, .028 * noise.noise(Vector((i * .55, j * .7, 3))) + .012 * noise.noise(Vector((i * 1.9, j * 2.1, 8)))) for j in range(N + 1) for i in range(N + 1)]
    o = obj(v, [(j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i) for j in range(N) for i in range(N)], mat((.7, .58, .42), .9)); o.is_holdout = True; return o
def s_kista():
    tra, jarn, guld = mat((.14, .055, .02), .6, bump=.6, scale=5, rgb2=(.36, .17, .07), streck=(1, 6, 9)), mat((.22, .20, .17), .42, bump=.35, scale=12, rgb2=(.40, .37, .31), metall=.85), mat((1, .62, .13), .24, metall=1)
    B, D, H = 1.12, .68, .44
    for y in (-D / 2, D / 2): lada(0, y, H / 2, B, .06, H, tra)
    for x in (-B / 2 + .03, B / 2 - .03): lada(x, 0, H / 2, .06, D, H, tra)
    lada(0, 0, .22, B - .1, D - .1, .05, tra)
    lock = []                                    # locket: ett halvt rör, öppet bakåt
    n = 16; v, f = [], []
    for i in range(n + 1):
        a = math.pi * i / n
        for x in (-B / 2 - .01, B / 2 + .01):
            for r in (D / 2 + .02, D / 2 - .045): v.append((x, -math.cos(a) * r, math.sin(a) * r * .72))
    for i in range(n): a = i * 4; f += [(a, a + 4, a + 6, a + 2), (a + 1, a + 3, a + 7, a + 5), (a, a + 1, a + 5, a + 4), (a + 2, a + 6, a + 7, a + 3)]
    lock.append(obj(v, f, tra))
    for x in (-.40, 0, .40):
        lada(x, -D / 2 - .035, H / 2, .085, .02, H + .01, jarn, .008); v, f = [], []
        for i in range(n + 1): a = math.pi * i / n; v += [(x - .043, -math.cos(a) * (D / 2 + .04), math.sin(a) * (D / 2 + .04) * .72), (x + .043, -math.cos(a) * (D / 2 + .04), math.sin(a) * (D / 2 + .04) * .72)]
        for i in range(n): f.append((i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2))
        lock.append(obj(v, f, jarn))
    lada(0, -D / 2 - .06, H - .07, .17, .035, .18, guld, .015)
    for z in (.05, H - .03): lada(0, -D / 2 - .034, z, B + .02, .018, .055, jarn, .006)
    e = bpy.data.objects.new('led', None); col.objects.link(e); e.location = (0, D / 2, H)
    for o in lock: o.parent = e; o.location = (0, -D / 2, 0)
    e.rotation_euler[0] = -1.18
    for i in range(330):                         # mynten: en hög i kistan och några som har ramlat ut
        ute = i > 312; x, y = (R(-.75, .75), R(-.72, -.46)) if ute else (R(-.46, .46), R(-.27, .25)); z = .012 if ute else .27 + .25 * (1 - (x / .56) ** 2) * (1 - (y / .42) ** 2) * R(.8, 1.04)
        bpy.ops.mesh.primitive_cylinder_add(vertices=26, radius=.058, depth=.017, location=(x, y, z), rotation=(R(-.25, .25), R(-.25, .25), 0) if ute else (R(-1, 1), R(-1, 1), 0)); o = bpy.context.object; o.data.materials.append(guld); d = o.modifiers.new('b', 'BEVEL'); d.width = .005; d.segments = 2
    h = bpy.data.objects.new('hela', None); col.objects.link(h)
    for o in list(col.objects):                  # hela kistan vrids, så att man ser ena sidan av den
        if o is not h and not o.parent and o.type != 'LIGHT': o.parent = h
    h.rotation_euler = (0, 0, .48)
def s_filter():                                  # innerfiltret i hörnet: en mörk låda med galler och ett utblås
    p, l = mat((.018, .020, .024), .35), mat((.05, .055, .06), .5)
    lada(0, 0, .75, .46, .34, 1.5, p, .05)
    for i in range(9): lada(0, -.175, .16 + i * .075, .34, .02, .03, l, .008)
    lada(0, -.172, 1.16, .30, .012, .34, l, .02); ror([(-.02, -.12, 1.5), (-.02, -.14, 1.64), (-.14, -.2, 1.72), (-.34, -.22, 1.72)], .065, .055, p)
def s_matta():                                   # en låg gräsmatta som växer i framkant
    g = grona()
    for i in range(950): blad((R(-1.15, 1.15) * R(.55, 1), R(-.16, .16), -.01), R(.10, .27), .011, R(.1, .9), R(0, 6.28), random.choice(g), seg=6)
SAK = {
    'gras1': (lambda: gras(50, 2.95, .20), 1), 'gras2': (lambda: gras(36, 2.3, .20, .7), 2), 'gras3': (lambda: gras(26, 1.45, .17, .8), 3),
    'rod': (lambda: stjalkar(13, 1.75, .24), 4), 'rosett1': (lambda: rosett(26, .92, .115, grona()), 5), 'rosett2': (lambda: rosett(22, .74, .095, roda()), 6), 'rosett3': (lambda: rosett(12, .46, .062, grona()), 7),
    'rot': (s_rot, 8), 'kista': (s_kista, 9), 'filter': (s_filter, 10), 'matta': (s_matta, 11),
    'sten1': (lambda: [sten(*a) for a in [(-.1, .1, .50, stenar()[0], 1), (.62, -.12, .27, stenar()[1], 2), (-.70, -.16, .22, stenar()[1], 3), (.30, -.42, .10, stenar()[0], 8)]], 12),
    'sten2': (lambda: [sten(*a) for a in [(.05, .1, .58, stenar()[2], 4), (-.66, -.1, .27, stenar()[0], 5), (.72, -.2, .20, stenar()[0], 6), (-.25, -.48, .09, stenar()[1], 9)]], 13),
}
def rita(namn):                                  # -> bilden beskuren, och var marken är (del av höjden nerifrån) och hur bred den är
    fn, fro = SAK[namn]; random.seed(fro); ny_scen(); fn(); m0 = None if namn == 'filter' else marken(); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    p = [o.matrix_world @ Vector(c) for o in col.objects if o.type in ('MESH', 'CURVE') and o is not m0 for c in o.evaluated_get(dg).bound_box]
    x0, x1, z1 = min(q.x for q in p) - .1, max(q.x for q in p) + .1, max(q.z for q in p) + .15; z0 = -.16
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(x1 - x0, z1 - z0); o = bpy.data.objects.new('c', c); col.objects.link(o); sc.camera = o; lut = math.radians(8)      # kameran ser lite uppifrån
    m = Vector(((x0 + x1) / 2, 0, (z0 + z1) / 2)); o.location = m + Vector((0, -9 * math.cos(lut), 9 * math.sin(lut))); o.rotation_euler = (m - o.location).to_track_quat('-Z', 'Y').to_euler()
    b, h = round((x1 - x0) * PX), round((z1 - z0) * PX); sc.render.resolution_x, sc.render.resolution_y = b, h; ut = os.path.join(CACHE, namn + '.png'); sc.render.filepath = ut; bpy.ops.render.render(write_still=True)
    a = np.asarray(Image.open(ut).convert('RGBA')); ys, xs = np.nonzero(a[..., 3] > 6); X0, X1, Y0, Y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    mark = h - (-z0) * PX; mitt = -x0 * PX      # raden och kolumnen där origo hamnar
    Image.fromarray(a[Y0:Y1, X0:X1]).save(ut); open(ut[:-3] + 'txt', 'w').write(f'{(mitt - X0) / (X1 - X0):.3f} {(Y1 - mark) / (Y1 - Y0):.3f}')

# ---------- det som inte behöver Blender: brus som går att lägga kant i kant ----------
rng = np.random.default_rng(4)
def brus(h, w, fy, fx, okt=1):                   # mjukt brus, fy/fx = hur många vågor på höjden/bredden
    ut = 0
    for o in range(okt): F = np.fft.fft2(rng.standard_normal((h, w))); ky, kx = np.fft.fftfreq(h)[:, None] * h / (fy * 2 ** o), np.fft.fftfreq(w)[None] * w / (fx * 2 ** o); b = np.fft.ifft2(F * np.exp(-(ky ** 2 + kx ** 2))).real; ut = ut + b / b.std() * .5 ** o
    return ut / ut.std()
steg = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
spara = lambda a, namn, q=84: Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(os.path.join(UT, namn), quality=q, method=6)
def grus(h, w, r0, r1, antal, farger, bak):      # runda korn, de sista ligger överst
    a = np.broadcast_to(np.array(bak, float), (h, w, 3)).copy()
    for i in range(antal):
        r = r0 + (r1 - r0) * (1 - i / antal) ** 1.5 * rng.uniform(.6, 1); cx, cy, f, v, e = rng.uniform(0, w), rng.uniform(0, h), farger[rng.integers(len(farger))], rng.uniform(0, 3.14), rng.uniform(.68, 1); n = int(r) + 2
        yy, xx = np.mgrid[-n:n + 1, -n:n + 1]; dx, dy = xx * math.cos(v) + yy * math.sin(v), (-xx * math.sin(v) + yy * math.cos(v)) / e; d = np.hypot(dx, dy) / r; al = np.clip((1 - d) * r, 0, 1)[..., None]
        ljus = (.62 + .5 * np.clip(-yy / r * .8 - xx / r * .25, -1, 1) * .8 + .18 * (1 - d))[..., None] * rng.uniform(.8, 1.15); I, J = np.ix_((yy[:, 0] + int(cy)) % h, (xx[0] + int(cx)) % w); a[I, J] = a[I, J] * (1 - al) + np.array(f) * np.clip(ljus, .12, 1.25) * al
    return a
def sand():
    a = grus(512, 512, 1.2, 3.2, 26000, [(.92, .82, .64), (.98, .90, .74), (.84, .71, .52), (1, .96, .85), (.76, .62, .45)], (.62, .50, .35)); b = grus(512, 512, 4, 9, 26, [(.55, .50, .45), (.70, .58, .44), (.42, .40, .39)], (0, 0, 0)); m = (b.sum(2) > .02)[..., None]
    spara(np.where(m, b, a) * (1 + .05 * brus(512, 512, 3, 3, 2))[..., None], 'sand.webp', 80)
    k = grus(128, 1024, 2.5, 8, 9000, [(.78, .66, .48), (.88, .78, .62), (.62, .50, .36), (.50, .45, .40), (.93, .87, .75), (.72, .52, .36), (.40, .38, .37)], (.20, .15, .10))      # genomskärningen mot glaset
    f = grus(128, 1024, 1.2, 2.6, 24000, [(.86, .74, .55), (.93, .83, .66), (.74, .60, .42), (.97, .91, .78)], (.55, .43, .29)); y = np.linspace(0, 1, 128)[:, None] + .05 * brus(1, 1024, 1, 7, 2); m = steg(.30, .42, y)[..., None]; spara((f * (1 - m) + k * m) * (1.02 - .28 * y)[..., None], 'grus.webp', 82)
def kaustik(n=512):                              # ljusmönstret på botten: ljuset bryts i en vågig yta och samlas i ett nät
    h = brus(n, n, 5, 5) * 1.0 + brus(n, n, 9, 9) * .35; gy, gx = np.gradient(np.pad(h, 1, mode='wrap')); gy, gx = gy[1:-1, 1:-1], gx[1:-1, 1:-1]; s = 3; ut = np.zeros((n, n)); k = 330
    yy, xx = np.mgrid[0:n:1 / s, 0:n:1 / s]; I, J = (yy.astype(int) % n).ravel(), (xx.astype(int) % n).ravel(); from_ = lambda g: (lambda i, j, a, b: (g[i, j] * (1 - a) * (1 - b) + g[(i + 1) % n, j] * a * (1 - b) + g[i, (j + 1) % n] * (1 - a) * b + g[(i + 1) % n, (j + 1) % n] * a * b))(I, J, (yy % 1).ravel(), (xx % 1).ravel())
    np.add.at(ut, ((yy.ravel() + k * from_(gy)).astype(int) % n, (xx.ravel() + k * from_(gx)).astype(int) % n), 1.); ut /= s * s
    F = np.fft.fft2(ut); q = np.fft.fftfreq(n); ut = np.fft.ifft2(F * np.exp(-(q[:, None] ** 2 + q[None] ** 2) * 60)).real; ut = np.clip(ut / 4.2, 0, 1) ** .9; Image.fromarray((ut * 255).astype(np.uint8)).resize((256, 256), Image.LANCZOS).save(os.path.join(UT, 'kaustik.webp'), quality=88, method=6)
def tra(h=512, w=1024):                          # bänkens framsida: tre breda bräder i ljus ek
    ut = np.zeros((h, w, 3)); n = 3; bh = h / n; y = np.arange(h)[:, None]
    for i in range(n):
        s = brus(h, w, 7, .8); ring = np.sin((y / h * 26 + s * 2.6 + brus(h, w, 2, .6) * 3) * 2.2); fin, por = brus(h, w, 130, 5), brus(h, w, 170, 16); v = .55 + .16 * ring + .10 * fin - .22 * (por > 1.7); f = np.array([.63, .44, .27]) * (1 - v[..., None]) + np.array([.86, .67, .46]) * v[..., None]; f = f * rng.uniform(.95, 1.05)
        d = np.minimum(y - i * bh, (i + 1) * bh - y); m = (y >= i * bh) & (y < (i + 1) * bh); fog = (.42 + .58 * steg(0, 4, d)) * (1 + .13 * np.exp(-((y - i * bh - 5) / 2.5) ** 2)); ut = np.where(m[..., None], f * np.broadcast_to(fog, (h, w))[..., None], ut)
    spara(ut, 'tra.webp', 78)

def packa():                                     # alla saker i en bild, 2048 bred
    B = {n: Image.open(os.path.join(CACHE, n + '.png')) for n in SAK}; ordn = sorted(B, key=lambda n: -B[n].height); W, x, y, rad, P = 2048, 4, 4, 0, {}
    for n in ordn:
        b, h = B[n].size
        if x + b + 6 > W: x, y, rad = 4, y + rad + 8, 0
        P[n] = (x, y); x += b + 8; rad = max(rad, h)
    H = 2 ** math.ceil(math.log2(y + rad + 4)); ark = Image.new('RGBA', (W, H)); print('atlas', W, H, y + rad)
    for n in ordn: ark.paste(B[n], P[n])
    ark.save(os.path.join(UT, 'saker.webp'), quality=82, alpha_quality=90, method=6); print('const SAKER = {'); 
    for n in SAK: mx, my = open(os.path.join(CACHE, n + '.txt')).read().split(); b, h = B[n].size; print(f"  {n}: [{P[n][0]}, {P[n][1]}, {b}, {h}, {float(mx):g}, {float(my):g}],")
    print('};')
if __name__ == '__main__':
    os.makedirs(CACHE, exist_ok=True); os.makedirs(UT, exist_ok=True); vilka = sys.argv[2:]
    if not vilka or 'sand' in vilka: sand()
    if not vilka or 'kaustik' in vilka: kaustik()
    if not vilka or 'tra' in vilka: tra()
    if any(n in SAK for n in vilka) or not vilka:
        blender()
        for n in SAK:
            if not vilka or n in vilka: rita(n)
    if all(os.path.exists(os.path.join(CACHE, n + '.png')) for n in SAK): packa()
