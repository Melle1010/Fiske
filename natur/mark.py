# Marken sedd rakt uppifrån: gräs, strandgrus, skogsmark och berghäll. Bilderna går att lägga kant i kant.
#   python mark.py <mapp> [prov]     (kräver pip install bpy)      och sedan   python markbilder.py <mapp>
import bpy, sys, os, math, random, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.argv = [sys.argv[0], *sys.argv[1:]]
import trad as T, rita_natur as N
from mathutils import Vector
UT, PROV = sys.argv[1], 'prov' in sys.argv
class Runt(T.Kvistar):
    """det som sticker ut över kanten kommer in på andra sidan"""
    def __init__(s, ruta): super().__init__(); s.r = ruta
    def lagg(s, p, fram, skala, rull=0., upp=T.UPP, marg=.25):
        x, y, z = p; x %= s.r; y %= s.r
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                q = (x + i * s.r, y + j * s.r)
                if -marg < q[0] < s.r + marg and -marg < q[1] < s.r + marg: super().lagg((*q, z), fram, skala, rull, upp)
def botten(ruta, farger, skala, grov=.7, hojd=.05):
    """underlaget: brus som upprepas (en ring i fyra dimensioner per led)"""
    def b(n, l, ut):
        geo, sep, d = n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeBsdfDiffuse'); l.new(geo.outputs['Position'], sep.inputs[0]); ut4 = []
        for ax in (0, 1):
            for op in ('COSINE', 'SINE'):
                m1 = n.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; l.new(sep.outputs[ax], m1.inputs[0]); m1.inputs[1].default_value = 2 * math.pi / ruta; m2 = n.new('ShaderNodeMath'); m2.operation = op; l.new(m1.outputs[0], m2.inputs[0]); m3 = n.new('ShaderNodeMath'); m3.operation = 'MULTIPLY'; l.new(m2.outputs[0], m3.inputs[0]); m3.inputs[1].default_value = ruta / 2 / math.pi; ut4.append(m3)
        c = n.new('ShaderNodeCombineXYZ'); [l.new(ut4[i].outputs[0], c.inputs[i]) for i in range(3)]; no = n.new('ShaderNodeTexNoise'); no.noise_dimensions = '4D'; l.new(c.outputs[0], no.inputs['Vector']); l.new(ut4[3].outputs[0], no.inputs['W']); no.inputs['Scale'].default_value = skala; no.inputs['Detail'].default_value = 12; no.inputs['Roughness'].default_value = grov
        l.new(T.ramp(n, l, no.outputs[0], farger), d.inputs[0]); bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 1; bu.inputs['Distance'].default_value = hojd; l.new(no.outputs[0], bu.inputs['Height']); l.new(bu.outputs[0], d.inputs['Normal']); l.new(d.outputs[0], ut.inputs[0])
    o = bpy.data.objects['mark']; o.visible_camera = True; o.data.materials.clear(); o.data.materials.append(T.material('botten', b))
def fota(s, namn, ruta):
    px = 256 if PROV else 512       # närmare än 5 m kommer man aldrig, så 3 mm per punkt räcker
    s.render.resolution_x = s.render.resolution_y = px; c = bpy.data.cameras.new('k'); c.type = 'ORTHO'; c.ortho_scale = ruta; o = bpy.data.objects.new('k', c); s.collection.objects.link(o); o.location = (ruta / 2, ruta / 2, 20); s.camera = o; s.view_layers[0].use_pass_normal = True
    f = s.render.image_settings; f.media_type = 'MULTI_LAYER_IMAGE'; f.file_format = 'OPEN_EXR_MULTILAYER'; s.render.filepath = os.path.join(UT, 'mark-' + namn + '.exr'); t = time.time(); bpy.ops.render.render(write_still=True); print('KLAR', namn, round(time.time() - t, 1), flush=True)
U = Vector
def tuvor(R, farg, n, H, B, fall, antal=5, r=.05): return [T.ark(f'g{i}', T.gras(R, n, r, H, fall, B), T.bladmat(f'g{i}', farg, .35, .1)) for i in range(antal)]
def gras():
    s = N.tom(); R = random.Random(1); r = 1.6; botten(r, [(.3, (.020, .026, .010)), (.6, (.055, .062, .022))], 9); q = Runt(r)
    for _ in range(2300): q.lagg((R.random() * r, R.random() * r, 0), U((1, R.gauss(0, .3), R.gauss(0, .3))), R.uniform(.6, 1.25), R.uniform(0, 6.28), U((R.gauss(0, .5), R.gauss(0, .5), 1)))
    q.objekt('q', tuvor(R, N.STARR[:3], 15, (.05, .17), (.003, .006), (.8, 2.6))); q = Runt(r)
    for _ in range(420): q.lagg((R.random() * r, R.random() * r, R.uniform(.03, .08)), U((R.gauss(0, 1), R.gauss(0, 1), .1)), R.uniform(.7, 1.3))
    q.objekt('v', [T.ark(f'v{i}', [T.blad(U((0, 0, 0)), U((math.cos(w), math.sin(w), .2)), T.UPP, .022, .019) for w in (0, 2.1, 4.2)], T.bladmat('klover', N.BUNKE, .4, .1)) for i in range(2)]); fota(s, 'gras', r)
def skog():
    s = N.tom(); R = random.Random(2); r = 1.6; botten(r, [(.34, (.022, .017, .010)), (.47, (.052, .042, .020)), (.55, (.062, .082, .020)), (.7, (.115, .150, .034))], 5, .74, .12); q = Runt(r)
    for _ in range(5200): q.lagg((R.random() * r, R.random() * r, R.uniform(0, .02)), U((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, .12))), R.uniform(.7, 1.3))
    q.objekt('b', [T.ark(f'b{i}', [([U((0, -.0008, 0)), U((0, .0008, 0)), U((.03, .003, .002))], [(0, 1, 2)]), ([U((0, .004, 0)), U((0, .0055, 0)), U((.028, -.004, .002))], [(0, 1, 2)])], T.bladmat('barr', [(0, (.10, .055, .022)), (1, (.26, .15, .065))], .1, .1)) for i in range(2)]); q = Runt(r)
    for _ in range(330):
        a = R.random() * 6.28; t = .5 + .5 * math.sin(a * 3); q.lagg((R.random() * r, R.random() * r, .0), U((R.gauss(0, 1), R.gauss(0, 1), .4)), R.uniform(.6, 1.1))
    q.objekt('l', [T.bladkvist(f'l{i}', T.bladmat('ris', N.BLABAR, .35, .1), R, .13, 13, .026, .016) for i in range(4)]); q = Runt(r)
    for _ in range(26): q.lagg((R.random() * r, R.random() * r, .012), U((R.gauss(0, 1), R.gauss(0, 1), 0)), R.uniform(.5, 1.3))
    p = T.Ror(); p.lagg(T.boj(R, U((0, 0, 0)), U((1, 0, 0)), .3, 6, .08), [.006, .0055, .005, .004, .003, .002, .001], 5, .5); o = p.objekt('pinne', T.barkmat('bark', 'gran')); o.location = (0, 0, -9); q.objekt('p', [o]); fota(s, 'skog', r)
def grus():
    s = N.tom(); R = random.Random(3); r = 1.6; botten(r, [(.3, (.17, .13, .085)), (.5, (.30, .24, .165)), (.7, (.42, .35, .25))], 26, .8, .02); q = Runt(r); m = T.stenmat(False)
    for k in range(2600): z = R.random() ** 6; q.lagg((R.random() * r, R.random() * r, 0), U((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, .2))), .006 + .038 * z, 0, T.UPP)
    st = []
    for i in range(6): o = T.sten(R, 0, 0, 1, m, .62); o.location = (0, 0, -20 - 5 * i); o.rotation_euler = (0, 0, 0); st.append(o)
    bpy.context.view_layer.update(); q.objekt('s', st); q = Runt(r)
    for _ in range(500): q.lagg((R.random() * r, R.random() * r, .003), U((R.gauss(0, 1), R.gauss(0, 1), 0)), R.uniform(.7, 1.3))
    q.objekt('b', [T.ark('b', [([U((0, -.0009, 0)), U((0, .0009, 0)), U((.034, .004, .002))], [(0, 1, 2)])], T.bladmat('barr', [(0, (.10, .055, .022)), (1, (.26, .15, .065))], .1, .1))]); fota(s, 'grus', r)
def berg():
    s = N.tom(); r = 3.; botten(r, [(.28, (.050, .048, .046)), (.43, (.135, .127, .120)), (.55, (.225, .212, .200)), (.66, (.330, .318, .300)), (.70, (.300, .315, .235)), (.80, (.42, .43, .36))], 3.2, .80, .22); fota(s, 'berg', r)
for f in (gras, skog, grus, berg):
    if not [a for a in sys.argv[2:] if a != "prov"] or f.__name__ in sys.argv: f()
