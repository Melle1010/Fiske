# Ritar akvariets tank (prototyp/img/tank/) i Blender: vattnet och sanden, gräset till vänster, gräset till höger, och det som står framför gräset.
# Fyra bilder, så att gräset kan vaja i spelet (akvarium.js). Kör: python akvarium/rita_tank.py 1060 900 160   (behöver bpy, numpy och Pillow)
import bpy, math, os, random, sys, tempfile
from mathutils import Vector, noise
W, H, SAMP = map(int, sys.argv[1:4])
UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'prototyp', 'img', 'tank')
DEL = 'bak'   # vilken bild det som byggs just nu hör till
random.seed(7); R = random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection
def mat(name, rgb, rough=.6, trans=0, bump=0, scale=8, rgb2=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    if rgb2 or bump:
        tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 8; nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
        if rgb2:
            r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .68; r.color_ramp.elements[0].color = (*rgb, 1); r.color_ramp.elements[1].color = (*rgb2, 1); nt.links.new(n.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
        if bump: bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bump; bu.inputs['Distance'].default_value = .05; nt.links.new(n.outputs['Fac'], bu.inputs['Height']); nt.links.new(bu.outputs['Normal'], b.inputs['Normal'])
    if not rgb2: b.inputs['Base Color'].default_value = (*rgb, 1)
    if trans:
        t = nt.nodes.new('ShaderNodeBsdfTranslucent'); t.inputs['Color'].default_value = (*[min(1, c * 1.7) for c in (rgb2 or rgb)], 1); mx = nt.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = trans; nt.links.new(b.outputs[0], mx.inputs[1]); nt.links.new(t.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    return m
def obj(name, v, f, m, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.materials.append(m); o = bpy.data.objects.new(name, me); o['del'] = DEL; col.objects.link(o)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o
def mark(x, y): return .16 * noise.noise(Vector((x * .5, y * .6, 1))) + .07 * max(0, y) + .035 * noise.noise(Vector((x * 2.3, y * 2.3, 5)))
sand = mat('sand', (.34, .23, .12), .9, bump=.5, scale=60, rgb2=(.62, .48, .29)); N = 120
obj('sand', [(-5 + 10 * i / N, -3.4 + 7.2 * j / N, mark(-5 + 10 * i / N, -3.4 + 7.2 * j / N)) for j in range(N + 1) for i in range(N + 1)], [(j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i) for j in range(N) for i in range(N)], sand)
DEL = 'fram'
def sten(x, y, s, m, fro, platt=.7):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=1); o = bpy.context.object; o.data.materials.append(m)
    for v in o.data.vertices:
        p = v.co.copy(); q = p * 1.1 + Vector((fro * 9.1, 0, 0)); d = 1 + .42 * noise.noise(q) + .16 * noise.noise(q * 2.7) + .05 * noise.noise(q * 7); v.co = Vector((p.x * d, p.y * d, p.z * d * platt))
    o.scale = (s * R(.9, 1.3), s, s); o.rotation_euler[2] = R(0, 6); o.location = (x, y, mark(x, y) + s * platt * .35); bpy.ops.object.shade_smooth(); o['del'] = DEL
gra, bru, mor = mat('gra', (.09, .10, .11), .75, bump=.7, scale=5, rgb2=(.34, .35, .35)), mat('bru', (.13, .09, .06), .8, bump=.7, scale=5, rgb2=(.42, .33, .24)), mat('mossa', (.05, .09, .03), .95, bump=1, scale=14, rgb2=(.20, .27, .10))
for x, y, s, m, f in [(-1.95, .55, .52, gra, 1), (-1.25, .15, .27, bru, 2), (-2.45, -.1, .24, bru, 3), (2.0, .75, .62, mor, 4), (1.35, .3, .30, gra, 5), (2.5, .05, .28, gra, 6), (.45, 1.3, .33, bru, 7), (-.2, -.35, .11, gra, 8), (.65, -.45, .08, bru, 9)]: sten(x, y, s, m, f)
for i in range(130): sten(R(-3, 3), R(-1.1, 1.6), R(.018, .06), random.choice([gra, bru, gra, sand]), 20 + i)
def blad(bas, langd, bredd, lut, rikt, m, vrid=0, topp=.15, seg=16, vag=0, st=0):   # ett blad: ett smalt band som böjer sig
    v, f, p, a = [], [], Vector(bas), .02
    for i in range(seg + 1):
        k = i / seg; w = bredd * (min(1, k * 5 + .35)) * (1 - max(0, (k - .55) / .45) ** 2 * (1 - topp)); s = Vector((-math.sin(rikt + vrid * k), math.cos(rikt + vrid * k), 0)) * w; mitt = Vector((0, 0, .18 * w)); v += [p - s + mitt, p - mitt * .4, p + s + mitt]
        a = lut * (st + (1 - st) * k * k) + vag * math.sin(k * 7 + rikt); p = p + Vector((math.cos(rikt) * math.sin(a), math.sin(rikt) * math.sin(a), math.cos(a))) * langd / seg
    for i in range(seg):
        for q in (0, 1): f.append((i * 3 + q, i * 3 + q + 1, i * 3 + q + 4, i * 3 + q + 3))
    obj('blad', v, f, m)
gr = [mat('g%d' % i, a, .45, .45, rgb2=b, scale=3) for i, (a, b) in enumerate([((.03, .12, .015), (.10, .30, .04)), ((.05, .16, .02), (.17, .38, .06)), ((.02, .09, .02), (.07, .22, .05))])]; ro = mat('rod', (.13, .018, .015), .45, .45, rgb2=(.33, .07, .05), scale=3)
for cx, cy, n, l in [(-2.35, 1.2, 46, 2.9), (-1.65, 1.6, 34, 2.2), (2.4, 1.4, 46, 3.0), (1.7, 1.8, 30, 2.1), (.1, 2.1, 26, 1.3), (-.9, 2.0, 18, 1.6)]:
    DEL = 'gras-v' if cx < 0 else 'gras-h'
    for i in range(n): x, y = cx + random.gauss(0, .22), cy + random.gauss(0, .16); blad((x, y, mark(x, y) - .05), l * R(.6, 1.1), R(.028, .05), R(-.1, .75), R(0, 6.28), random.choice(gr), R(-1.5, 1.5), vag=R(.03, .14), seg=26)
DEL = 'fram'
def rosett(x, y, n, l, b, m):
    for i in range(n): r = i / n * 6.28 * 2.4 + R(-.2, .2); blad((x + .03 * math.cos(r), y + .03 * math.sin(r), mark(x, y) - .02), l * R(.7, 1.1), b * R(.8, 1.2), R(.9, 1.75), r, m if isinstance(m, bpy.types.Material) else random.choice(m), topp=.05, st=R(.15, .55))
rosett(-.75, .35, 24, .85, .11, gr); rosett(1.05, .45, 22, .78, .10, ro); rosett(-2.05, -.25, 20, .55, .08, ro); rosett(.25, .45, 9, .42, .06, gr); rosett(2.75, -.25, 10, .5, .065, gr)
for i in range(1500):  # låg gräsmatta i framkant
    x = random.choice([R(-3, -1.1), R(.6, 3), R(-3, 3)]); y = R(-.9, .6); blad((x, y, mark(x, y) - .01), R(.10, .24), .010, R(.1, .9), R(0, 6.28), random.choice(gr), seg=6)
def rot(pts, r0, r1, m):
    cu = bpy.data.curves.new('rot', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 6; cu.resolution_u = 14; s = cu.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for i, p in enumerate(pts): b = s.bezier_points[i]; b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'; b.radius = r0 + (r1 - r0) * i / (len(pts) - 1)
    cu.materials.append(m); o = bpy.data.objects.new('rot', cu); o['del'] = DEL; col.objects.link(o)
tra = mat('tra', (.055, .030, .016), .85, bump=1, scale=9, rgb2=(.22, .13, .07))
rot([(-1.5, .95, .05), (-.8, 1.1, .42), (-.05, 1.0, .62), (.6, 1.05, .95), (1.05, 1.0, 1.35)], .15, .035, tra); rot([(-.35, 1.05, .55), (-.15, .9, .95), (-.35, .85, 1.35), (-.2, .9, 1.7)], .075, .012, tra); rot([(.35, 1.02, .8), (.75, .8, .78), (1.2, .75, .95)], .06, .012, tra); rot([(-1.0, 1.0, .3), (-1.25, .8, .7), (-1.15, .8, 1.05)], .06, .012, tra)
DEL = 'bak'
# vattnet bakom: en stor lysande yta med övertoning
v = [(-9, 4.2, -2), (9, 4.2, -2), (9, 4.2, 7), (-9, 4.2, 7)]; m = bpy.data.materials.new('bak'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); tc = nt.nodes.new('ShaderNodeTexCoord'); se = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -.2; mr.inputs[2].default_value = 3.6; ra = nt.nodes.new('ShaderNodeValToRGB'); ra.color_ramp.elements[0].color = (.008, .07, .13, 1); ra.color_ramp.elements[1].color = (.10, .46, .62, 1); e = ra.color_ramp.elements.new(.5); e.color = (.018, .17, .29, 1); em = nt.nodes.new('ShaderNodeEmission'); em.inputs[1].default_value = 1.15; o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(tc.outputs['Object'], se.inputs[0]); nt.links.new(se.outputs[2], mr.inputs[0]); nt.links.new(mr.outputs[0], ra.inputs[0]); nt.links.new(ra.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], o.inputs[0]); obj('bak', v, [(0, 1, 2, 3)], m, False)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.12, .30, .42, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
def ljus(typ, p, e, c, s, mal): l = bpy.data.lights.new('l', typ); l.energy = e; l.color = c; (setattr(l, 'size', s) if typ == 'AREA' else setattr(l, 'angle', s)); o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (Vector(mal) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(o)
ljus('AREA', (-.8, -.6, 5.2), 520, (1, .97, .86), 3.2, (0, .8, 0)); ljus('AREA', (1.8, 2.6, 4.6), 260, (.75, .95, 1), 2, (.4, .6, .4)); ljus('SUN', (-2, -3, 6), 1.1, (1, .96, .85), .1, (0, 0, 0))
c = bpy.data.cameras.new('c'); c.lens = 50; c.sensor_width = 36; co = bpy.data.objects.new('c', c); co.location = (0, -7.2, 1.0); co.rotation_euler = (Vector((0, .6, 1.62)) - co.location).to_track_quat('-Z', 'Y').to_euler(); col.objects.link(co); sc.camera = co
sc.render.engine = 'CYCLES'; sc.cycles.samples = SAMP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.render.resolution_x, sc.render.resolution_y = W, H; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'

import numpy as np
from PIL import Image
def farga(a):   # blåare i vattnet, ljusstrålar uppifrån och mörkare i hörnen. Räknas ur platsen i bilden, så att de fyra bilderna passar ihop
    h, w = a.shape[:2]; y = np.linspace(0, 1, h)[:, None, None]; x = np.linspace(0, 1, w)[None, :, None]
    a = a ** 1.05; a = a * (1 - (1 - np.array([.42, .86, 1.0])) * (.60 - .48 * np.clip((y - .55) * 4, 0, 1))); s = 0
    for c, b, k in [(.12, .05, .5), (.27, .03, .35), (.44, .08, .55), (.63, .035, .4), (.80, .06, .45)]: s = s + k * np.exp(-((x - c - y * .16 * (c - .15) + y * .10) / (b * (1 + y * .8))) ** 2)
    return (a + s * (1 - y) ** 1.5 * np.array([.55, .75, .72]) * .30) * (1 - .35 * ((x - .5) * 2) ** 4 - .18 * np.clip(y - .85, 0, 1) / .15)
os.makedirs(UT, exist_ok=True)
for d in sys.argv[4:] or ['bak', 'gras-v', 'gras-h', 'fram']:
    for o in col.objects:
        if 'del' in o: o.visible_camera = o['del'] == d or o.name == 'sand'      # resten syns inte, men kastar skugga och ljus som vanligt
    col.objects['sand'].is_holdout = d != 'bak'      # sanden skymmer rötter och stenarnas undersidor, men är själv genomskinlig
    sc.render.film_transparent = d != 'bak'; sc.render.filepath = os.path.join(tempfile.gettempdir(), f'tank-{d}.png'); bpy.ops.render.render(write_still=True)
    p = np.asarray(Image.open(sc.render.filepath).convert('RGBA')).astype(np.float32) / 255; ut = np.dstack([np.clip(farga(p[..., :3]), 0, 1), p[..., 3:]])
    Image.fromarray((ut * 255).astype(np.uint8)).convert('RGB' if d == 'bak' else 'RGBA').save(os.path.join(UT, d + '.webp'), quality=84, method=6)
