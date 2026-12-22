# Ritar fiskhandlarens stånd (prototyp/byte.js): väggen bakom, disken och fisklådan. Körs i Blender som rita_handlare.py.
# Kör: python3 byte/rita_stand.py [utmapp] [prover] [skala] [bilder ...]     bilder = bak, disk, markis, lada-bak, lada-fram, lock
# Lådan är tre bilder som ligger på varandra, så att fiskarna kan hoppa ner mellan baksidan och framsidan.
import bpy, sys, os, math, tempfile
import numpy as np
from mathutils import Vector
from PIL import Image
A = sys.argv[1:]
UT = A[0] if A else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'prototyp', 'img', 'byte')
PROV = int(A[1]) if len(A) > 1 else 64; SK = float(A[2]) if len(A) > 2 else 1
rng = np.random.default_rng(3)
def lin(h): c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return (*np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4), 1)
def ny():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = PROV; s.cycles.use_denoising = True; s.cycles.max_bounces = 4
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Punchy'; s.view_settings.exposure = .55; s.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .68, .85, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .4; return s
def tra(namn, f1, f2, langs=0, rough=.75, skala=1):      # trä med ådring längs axeln langs, lite olika ton för varje bräda
    m = bpy.data.materials.new(namn); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; L = n.links.new; tc = n.nodes.new('ShaderNodeTexCoord'); mp = n.nodes.new('ShaderNodeMapping'); sk = [9 * skala] * 3; sk[langs] = .8 * skala; mp.inputs['Scale'].default_value = sk
    oi = n.nodes.new('ShaderNodeObjectInfo'); L(oi.outputs['Random'], mp.inputs['Location']) if False else None
    t = n.nodes.new('ShaderNodeTexNoise'); t.noise_dimensions = '4D'; t.inputs['Scale'].default_value = 1.6; t.inputs['Detail'].default_value = 7; t.inputs['Distortion'].default_value = .7; mu = n.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 40; L(oi.outputs['Random'], mu.inputs[0]); L(mu.outputs[0], t.inputs['W'])
    r = n.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[0].color = lin(f1); r.color_ramp.elements[1].position = .68; r.color_ramp.elements[1].color = lin(f2)
    hs = n.nodes.new('ShaderNodeHueSaturation'); mr = n.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .78; mr.inputs[4].default_value = 1.15; L(oi.outputs['Random'], mr.inputs[0]); L(mr.outputs[0], hs.inputs['Value'])
    bu = n.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .35; bu.inputs['Distance'].default_value = .02; b.inputs['Roughness'].default_value = rough
    L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], t.inputs['Vector']); L(t.outputs[0], r.inputs[0]); L(r.outputs[0], hs.inputs['Color']); L(hs.outputs[0], b.inputs['Base Color']); L(t.outputs[0], bu.inputs['Height']); L(bu.outputs[0], b.inputs['Normal']); return m
def enkel(namn, f, rough=.5, metall=0, glas=0, sken=0):
    m = bpy.data.materials.new(namn); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(f); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metall; b.inputs['Transmission Weight'].default_value = glas
    if sken: b.inputs['Emission Color'].default_value = lin(f); b.inputs['Emission Strength'].default_value = sken
    return m
def lada(s, p, d, m, rund=.012, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot); o = bpy.context.object; o.scale = d; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(m)
    k = o.modifiers.new('b', 'BEVEL'); k.width = rund; k.segments = 3; o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
def klump(p, r, m, brus=.35):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r, location=p, rotation=rng.random(3) * 6); o = bpy.context.object; o.data.materials.append(m)
    for v in o.data.vertices: v.co *= 1 + brus * (rng.random() - .5)
    return o
def ljus(s, p, e, c, st, mal): l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.color = c; l.size = st; o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (Vector(mal) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o)
def kamera(s, p, mal, lins, w, h): c = bpy.data.cameras.new('c'); c.lens = lins; o = bpy.data.objects.new('c', c); o.location = p; o.rotation_euler = (Vector(mal) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o); s.camera = o; s.render.resolution_x, s.render.resolution_y = round(w * SK), round(h * SK)
def spara(s, namn, alfa=True, q=82):
    s.render.film_transparent = alfa; s.render.filepath = os.path.join(tempfile.gettempdir(), 'stand-' + namn + '.png'); bpy.ops.render.render(write_still=True); im = Image.open(s.render.filepath); os.makedirs(UT, exist_ok=True)
    im.convert('RGBA' if alfa else 'RGB').save(os.path.join(UT, namn + '.webp'), quality=q, method=6); print('klar', namn, im.size, flush=True)
VILL = A[3:] or ['bak', 'disk', 'markis', 'lada-bak', 'lada-fram', 'lock']

# ---------- väggen: turkosa brädor, en hylla med is och burkar, nät med flöten och en lykta på var sida ----------
if 'bak' in VILL:
    s = ny(); vagg = tra('vagg', '#0f4a55', '#2b8390', 2, .8, .7); mork = tra('mork', '#3b2413', '#7a4e2a', 0, .7); rep = enkel('rep', '#c9a76b', .9)
    lada(s, (0, .56, 2), (9, .04, 7), enkel('springa', '#062026', .9))
    for i in range(26): lada(s, (-3.9 + i * .31, .5 + rng.random() * .012, 2), (.302, .06, 6), vagg, .012)
    lada(s, (0, .28, 1.62), (8.2, .42, .07), mork); lada(s, (0, .28, 3.06), (8.2, .36, .07), mork)
    for x in (-2.35, -.95, .95, 2.35):
        for z in (1.62, 3.06): lada(s, (x, .36, z - .14), (.07, .26, .22), mork)
    glas = [enkel('g' + str(i), f, .15) for i, f in enumerate(['#d9efe9', '#e9b44c', '#c8553d', '#8fbf6a', '#e8d9b5'])]; lockm = enkel('lockm', '#b9bec6', .3, 1)
    for z0, L in ((1.655, [-2.95, -2.62, -2.05, -1.72, -1.4, 1.35, 1.7, 2.02, 2.6, 2.95]), (3.095, [-2.9, -2.5, -2.0, -1.4, -.75, -.4, .35, .75, 1.35, 1.9, 2.5, 2.9])):
        for x in L:
            r = .10 + .05 * rng.random(); h = .24 + .2 * rng.random(); bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=(x, .27, z0 + h / 2), vertices=40); o = bpy.context.object; o.data.materials.append(glas[rng.integers(len(glas))]); k = o.modifiers.new('b', 'BEVEL'); k.width = .02; k.segments = 3
            bpy.ops.mesh.primitive_cylinder_add(radius=r * .92, depth=.05, location=(x, .27, z0 + h + .02), vertices=40); bpy.context.object.data.materials.append(lockm)
    # fisknätet som hänger i bågar, med flöten
    def lina(P, r, m): c = bpy.data.curves.new('l', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; sp = c.splines.new('POLY'); sp.points.add(len(P) - 1); sp.points.foreach_set('co', np.c_[P, np.ones(len(P))].ravel()); c.materials.append(m); o = bpy.data.objects.new('l', c); s.collection.objects.link(o)
    x = np.linspace(-3.9, 3.9, 120); b = lambda x, k: 2.82 - .30 * k - .20 * k * np.abs(np.sin(x * 1.21 + 1.57)) ** .8
    for k in np.linspace(0, 1.7, 8): lina(np.c_[x, np.full(120, .40 - .05 * k), b(x, k)], .011, rep)
    for i in range(64): xx = -3.9 + i * .124; K = np.linspace(0, 1.7, 10); X = np.full(10, xx) + .0; lina(np.c_[X, .40 - .05 * K, [b(xx, k) for k in K]], .009, rep)
    kork = [enkel('k1', '#d8432f', .45), enkel('k2', '#f3efe4', .45)]
    for i in range(11): xx = -3.6 + i * .72; bpy.ops.mesh.primitive_uv_sphere_add(radius=.085, location=(xx, .27, b(xx, 1.7) - .03), segments=32, ring_count=20); o = bpy.context.object; o.scale = (1, 1, 1.2); o.data.materials.append(kork[i % 2]); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    sken = enkel('sken', '#ffd27a', .5, 0, 0, 9); jarn = enkel('jarn', '#20262c', .4, .8)
    for xx in (-1.18, 1.18):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.12, location=(xx, -.28, 3.52)); bpy.context.object.data.materials.append(sken); bpy.ops.mesh.primitive_cone_add(radius1=.30, radius2=.06, depth=.22, location=(xx, -.28, 3.68), vertices=48); bpy.context.object.data.materials.append(jarn); lada(s, (xx, -.28, 4.4), (.025, .025, 1.3), jarn, .004)
        ljus(s, (xx, -.35, 3.42), 34, (1, .72, .38), .3, (xx * .8, .5, 1.6))
    ljus(s, (-2.5, -4, 4.5), 330, (1, .93, .8), 2.5, (0, .5, 2)); ljus(s, (3, -3.5, 2), 110, (.7, .86, 1), 3, (0, .5, 2)); kamera(s, (0, -7.5, 2.15), (0, .5, 2.15), 50, 1500, 1200); spara(s, 'bak', False, 78)

# ---------- disken: en bred träskiva sedd lite uppifrån, och framsidan i målade brädor ----------
if 'disk' in VILL:
    s = ny(); skiva = tra('skiva', '#8a5a2e', '#cf9a5a', 0, .5, .8); front = tra('front', '#0d3f63', '#2a77a6', 2, .7, .7); kant = tra('kant', '#6d431f', '#a9743d', 0, .55, .8)
    for i in range(5): lada(s, (0, -.36 + i * .345, 0), (9, .335, .12), skiva, .014)
    lada(s, (0, -.56, -.045), (9, .10, .22), kant, .03)
    lada(s, (0, -.35, -1.62), (9, .04, 3), enkel('springa', '#06182a', .9))
    for i in range(30): lada(s, (-4.35 + i * .3, -.40, -1.62), (.292, .06, 3.0), front, .014)
    ljus(s, (-2.6, -3.4, 4.2), 420, (1, .93, .8), 2, (0, 0, 0)); ljus(s, (3.4, -2.6, 2), 90, (.75, .88, 1), 2.4, (0, 0, 0)); ljus(s, (0, 2.6, 3.4), 90, (1, .8, .55), 2, (0, .2, 0)); kamera(s, (0, -6.2, 2.75), (0, 0, -.62), 50, 1600, 900); spara(s, 'disk', True, 80)

# ---------- markisen: rödvita ränder som buktar och en uddig kant ----------
if 'markis' in VILL:
    s = ny(); R = .34; N = 960; m = bpy.data.materials.new('tyg'); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .8; b.inputs['Sheen Weight'].default_value = .2; a = n.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'r'; r = n.nodes.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; r.color_ramp.elements[0].color = lin('#c5281f'); r.color_ramp.elements[1].position = .5; r.color_ramp.elements[1].color = lin('#f7f1e3')
    n.links.new(a.outputs['Fac'], r.inputs[0]); n.links.new(r.outputs[0], b.inputs['Base Color']); X = np.linspace(-R * 14, R * 14, N + 1); fas = (X / R + 100) % 1; bukt = np.sin(np.pi * fas) ** .7
    rader = [(k, .9 - 1.15 * k, .62 - .42 * k, .0) for k in np.linspace(0, 1, 14)] + [(1, -.25 - .035 * math.sin(math.pi * k), .20 - .30 * k, k) for k in np.linspace(.05, 1, 12)]      # taket, och kanten som hänger ner
    v, attr = [], []
    for _, y, z, k in rader:
        for x, bu, f in zip(X, bukt, fas): v.append((x, y - .035 * bu * (1 if k else .6), z + .03 * bu * (1 - k) - .115 * k * (np.sqrt(np.clip(1 - (2 * f - 1) ** 2, 0, 1)) - .45))); attr.append(.25 if int(x / R + 100) % 2 else .75)
    me = bpy.data.meshes.new('m'); me.from_pydata(v, [], [(i * (N + 1) + j, (i + 1) * (N + 1) + j, (i + 1) * (N + 1) + j + 1, i * (N + 1) + j + 1) for i in range(len(rader) - 1) for j in range(N)]); me.materials.append(m)
    me.attributes.new('r', 'FLOAT', 'FACE').data.foreach_set('value', [.25 if (j * 28 // N) % 2 else .75 for i in range(len(rader) - 1) for j in range(N)]); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o = bpy.data.objects.new('m', me); s.collection.objects.link(o); k = o.modifiers.new('s', 'SOLIDIFY'); k.thickness = .012
    ljus(s, (-2, -4, 4), 420, (1, .94, .84), 2.4, (0, 0, .2)); ljus(s, (3, -4, .5), 110, (.75, .88, 1), 3, (0, 0, .2)); kamera(s, (0, -6.5, 1.25), (0, 0, .24), 50, 1600, 420); spara(s, 'markis', True, 82)

# ---------- fisklådan ----------
if set(VILL) & {'lada-bak', 'lada-fram', 'lock'}:
    s = ny(); br = tra('brada', '#a9793f', '#e3b878', 0, .62, 1.6); br2 = tra('brada2', '#a9793f', '#e3b878', 1, .62, 1.6); br3 = tra('hornet', '#8f6331', '#c79a5c', 2, .62, 1.6); is_ = enkel('is', '#e6f6ff', .12); is_.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .4; spik = enkel('spik', '#6b7078', .35, 1)
    B, D, H = 1.5, .86, .50; bak, fram, lock = [], [], []
    for i in range(3): z = .09 + i * .165; bak.append(lada(s, (0, D / 2, z), (B, .035, .145), br)); fram.append(lada(s, (0, -D / 2, z), (B, .035, .145), br)); bak += [lada(s, (x, 0, z), (.035, D - .04, .145), br2) for x in (-B / 2 + .02, B / 2 - .02)]
    for x in (-B / 2 + .06, B / 2 - .06): bak.append(lada(s, (x, D / 2 - .035, .26), (.075, .04, .52), br3)); fram.append(lada(s, (x, -D / 2 - .03, .26), (.085, .035, .53), br3)); fram += [klump((x, -D / 2 - .052, .09 + i * .165), .012, spik, 0) for i in range(3)]
    bak.append(lada(s, (0, 0, .0), (B, D, .04), br))
    for i in range(420): bak.append(klump((rng.uniform(-.68, .68), rng.uniform(-.37, .37), .17 + .10 * rng.random()), .035 + .035 * rng.random(), is_))
    for i in range(5): lock.append(lada(s, (0, -.36 + i * .18, .565), (B + .04, .17, .035), br, .01))
    for x in (-.5, .5): lock.append(lada(s, (x, 0, .60), (.10, D - .02, .035), br2, .01)); lock += [klump((x, -.36 + i * .18, .62), .013, spik, 0) for i in range(5)]
    # fisken som är bränd i framsidan
    marke = enkel('marke', '#4a2c12', .8); bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(-.03, -D / 2 - .008, .255), segments=48, ring_count=24); o = bpy.context.object; o.scale = (.21, .018, .085); o.data.materials.append(marke); fram.append(o); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    me = bpy.data.meshes.new('stjart'); me.from_pydata([(.14, -D / 2 - .022, .255), (.27, -D / 2 - .022, .345), (.235, -D / 2 - .022, .255), (.27, -D / 2 - .022, .165)], [], [(0, 3, 2), (0, 2, 1)]); me.materials.append(marke); o = bpy.data.objects.new('stjart', me); s.collection.objects.link(o); fram.append(o)
    ljus(s, (-2.6, -3.4, 4.2), 330, (1, .93, .8), 1.8, (0, 0, .3)); ljus(s, (3.4, -2.6, 2), 80, (.75, .88, 1), 2.4, (0, 0, .3)); ljus(s, (0, 2.6, 3.4), 90, (1, .8, .55), 2, (0, .2, .3)); kamera(s, (0, -5.2, 2.6), (0, 0, .36), 95, 900, 660)
    for namn, syns, bort in (('lada-bak', bak, lock), ('lada-fram', fram, lock), ('lock', lock, [])):
        if namn not in VILL: continue
        for o in bak + fram + lock: o.visible_camera = o in syns; o.hide_render = o in bort
        spara(s, namn, True, 84)
