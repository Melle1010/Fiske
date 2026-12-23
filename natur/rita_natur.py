# Ritar naturen i 3D-vyn: varje träd, buske, vasstuva och sten byggs i 3D (trad.py) och fotograferas i Blender (Cycles).
# Kör:  python rita_natur.py <mapp> [prov] [varld=amazonas] [namn ...]     (kräver pip install bpy, Python 3.13). Sätt sedan ihop bilderna med atlas.py.
# Utan varld= är det Nordens växter, som står här. De andra världarnas står i varldar.py.
# Varje sak blir en .npz med färg, täckning och hur den lyser när solen står åt sex håll (höger, vänster, uppifrån, framifrån,
# bakifrån och bara himlen). Spelet blandar de sex efter var solen står just då, så att träden får rätt ljus och skugga hela dygnet.
import bpy, sys, os, math, random, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import trad as T
from mathutils import Vector

UT = sys.argv[1]; PROV = 'prov' in sys.argv; VARLD = next((a[6:] for a in sys.argv if a.startswith('varld=')), None); VALDA = [a for a in sys.argv[2:] if a != 'prov' and not a.startswith('varld=')]; os.makedirs(UT, exist_ok=True)
LJUS = {'H': (1, .25, -.18), 'V': (-1, .25, -.18), 'U': (.05, .35, -1), 'F': (.15, 1, -.45), 'B': (-.1, -1, -.45)}      # åt vilket håll ljuset går. Kameran står på -y och ser mot +y

def tom():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.render.threads_mode = 'AUTO'
    s.cycles.samples = 24 if PROV else 72; s.cycles.use_adaptive_sampling = False; s.cycles.use_denoising = False; s.cycles.max_bounces = 6; s.cycles.sample_clamp_direct = 6; s.cycles.sample_clamp_indirect = 3; s.cycles.caustics_reflective = s.cycles.caustics_refractive = False; s.cycles.transmission_bounces = 4; s.cycles.transparent_max_bounces = 4; s.cycles.pixel_filter_type = 'BLACKMAN_HARRIS'; s.cycles.filter_width = 1.3
    s.render.film_transparent = True; s.view_settings.view_transform = 'Raw'; s.render.use_persistent_data = False
    v = s.view_layers[0]; v.use_pass_diffuse_color = v.use_pass_transmission_color = True
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background'] if 'Background' in w.node_tree.nodes else w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 1; w.lightgroup = 'A'
    for k, d in LJUS.items():
        l = bpy.data.lights.new(k, 'SUN'); l.energy = math.pi; l.angle = .05; o = bpy.data.objects.new(k, l); s.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(d).to_track_quat('-Z', 'Y'); o.lightgroup = k
    for k in 'A' + ''.join(LJUS): v.lightgroups.add(name=k)
    mk = bpy.data.meshes.new('mark'); mk.from_pydata([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [], [(0, 1, 2, 3)]); m = bpy.data.objects.new('mark', mk); s.collection.objects.link(m)      # marken skuggar underifrån men syns inte
    mk.materials.append(T.material('mark', lambda n, l, ut: (lambda d: (d.inputs[0].__setattr__('default_value', (.06, .07, .035, 1)), l.new(d.outputs[0], ut.inputs[0])))(n.new('ShaderNodeBsdfDiffuse')))); m.visible_camera = False
    return s

def fota(s, namn, hojd, bredd, px, lut=0.):
    """hojd och bredd i meter, px = bildens höjd, lut = så många grader uppifrån man ser saken"""
    h = px // (2 if PROV else 1); b = max(8, round(h * bredd / hojd)); s.render.resolution_x, s.render.resolution_y = b, h; s.render.resolution_percentage = 100
    c = bpy.data.cameras.new('k'); c.type = 'ORTHO'; c.ortho_scale = max(hojd, bredd); c.clip_end = 400; o = bpy.data.objects.new('k', c); s.collection.objects.link(o); v = math.radians(lut); o.location = Vector((0, -100 * math.cos(v), 100 * math.sin(v))) + Vector((0, math.sin(v), math.cos(v))) * (hojd / 2 - (.06 if lut else 0)); o.rotation_euler = (math.pi / 2 - v, 0, 0); s.camera = o
    fil = os.path.join(UT, namn + '.exr'); f = s.render.image_settings; f.media_type = 'MULTI_LAYER_IMAGE'; f.file_format = 'OPEN_EXR_MULTILAYER'; f.color_depth = '16'; s.render.filepath = fil; t = time.time(); bpy.ops.render.render(write_still=True)
    print('KLAR', namn, b, h, round(time.time() - t, 1), 's', flush=True)

# ---------------- färger (linjära) ----------------
GRANGRON = [(0, (.018, .040, .016)), (.5, (.034, .070, .024)), (1, (.062, .108, .032))]
TALLGRON = [(0, (.040, .070, .034)), (.5, (.066, .108, .046)), (1, (.105, .150, .058))]
BJORKGRON = [(0, (.085, .155, .022)), (.5, (.140, .230, .034)), (1, (.230, .310, .055))]
ALGRON = [(0, (.034, .078, .018)), (.5, (.058, .122, .026)), (1, (.105, .180, .038))]
VIDE = [(0, (.070, .115, .045)), (.5, (.115, .170, .070)), (1, (.180, .235, .105))]

def gor_gran(fro, H, **k):
    R = random.Random(fro); kv = [T.barrkvist(f'k{i}', T.bladmat('barr', GRANGRON, .12, .3), R) for i in range(4)]; r, q = T.gran(R, H, **k); r.objekt('stam', T.barkmat('bark', 'gran')); q.objekt('q', kv)
def gor_tall(fro, H, **k):
    R = random.Random(fro); m = T.bladmat('barr', TALLGRON, .15, .4); kv = [T.barrkvist(f'k{i}', m, R, .22, .062, 60, 2, .0042, 46) for i in range(4)]; r, q = T.tall(R, H, **k); r.objekt('stam', T.barkmat('bark', 'tall')); q.objekt('q', kv)
def gor_lov(fro, H, farg, bark, L=.074, B=.06, antal=24, **k):
    R = random.Random(fro); m = T.bladmat('blad', farg, .42, .35); kv = [T.bladkvist(f'k{i}', m, R, .45, antal, L, B, .25) for i in range(5)]; r, q = T.lov(R, H, **k); r.objekt('stam', T.barkmat('bark', bark)); q.objekt('q', kv)

SAKER = {      # namn: (bygg, höjd i meter, bredd i meter, bildens höjd i pixlar)
    'gran1': (lambda: gor_gran(1, 18, bredd=.21, tat=1.35), 18.6, 8.6, 1536), 'gran2': (lambda: gor_gran(2, 17, bredd=.17, nerifran=.03, tat=1.4), 17.6, 7.0, 1536), 'gran3': (lambda: gor_gran(3, 19, bredd=.19, tat=1.15, nerifran=.1), 19.6, 8.4, 1536), 'gran4': (lambda: gor_gran(4, 7, bredd=.29, nerifran=.02, tat=1.2), 7.3, 4.8, 1024),
    'tall1': (lambda: gor_tall(11, 19, krona=.5, bredd=.2, glest=.72), 20.5, 9.6, 1536), 'tall2': (lambda: gor_tall(12, 17, krona=.62, bredd=.23, glest=.7), 18.6, 10.2, 1536),
    'bjork1': (lambda: gor_lov(21, 16, BJORKGRON, 'bjork', bredd=.215, tat=1.15), 18, 10.4, 1536), 'bjork2': (lambda: gor_lov(22, 14, BJORKGRON, 'bjork', bredd=.22, stammar=2, tat=1.15, spret=.14), 16, 10.8, 1536), 'bjork3': (lambda: gor_lov(23, 9, BJORKGRON, 'bjork', bredd=.24, krona=.86, tat=1.15), 10.4, 6.8, 1024),
    'al1': (lambda: gor_lov(31, 12, ALGRON, 'gran', .10, .088, 18, bredd=.27, krona=.9, hang=.15, vinkel=(80, 26), tat=1.6), 13.8, 9.8, 1280), 'al2': (lambda: gor_lov(32, 9, ALGRON, 'gran', .10, .088, 18, bredd=.29, krona=.94, hang=.1, vinkel=(82, 28), stammar=3, tat=1.7, spret=.16), 10.8, 9.8, 1024),
    'buske1': (lambda: gor_lov(41, 2.6, VIDE, 'gran', .075, .024, 34, bredd=.40, krona=.96, hang=.1, vinkel=(75, 24), stammar=8, tat=2.2, skala=.8), 3.7, 5.2, 512), 'buske2': (lambda: gor_lov(42, 1.9, ALGRON, 'gran', .065, .05, 30, bredd=.44, krona=.96, hang=.1, vinkel=(82, 24), stammar=8, tat=2.2, skala=.75), 2.9, 4.6, 512),
}
def mark(delar):
    '''delar = [(bitar, färger, genomlysning)]'''
    for i, (bitar, farg, g) in enumerate(delar): o = T.ark(f'm{i}', bitar, T.bladmat(f'm{i}', farg, g, .1)); bpy.context.scene.collection.objects.link(o)
VASSGRON = [(0, (.085, .125, .030)), (.5, (.135, .185, .045)), (1, (.255, .265, .085))]; VIPPA = [(0, (.085, .050, .045)), (1, (.21, .135, .105))]; STRA = [(0, (.10, .13, .04)), (1, (.26, .25, .11))]
STARR = [(0, (.055, .105, .020)), (.55, (.105, .170, .034)), (.85, (.20, .235, .065)), (1, (.36, .30, .13))]; TORRT = [(0, (.16, .15, .05)), (.5, (.27, .23, .09)), (1, (.42, .34, .17))]; BLABAR = [(0, (.030, .070, .016)), (.5, (.060, .120, .024)), (.93, (.120, .180, .036)), (1, (.24, .09, .03))]; BUNKE = [(0, (.050, .115, .018)), (1, (.120, .205, .036))]
def gor_vass(fro, **k):
    R = random.Random(fro); r, s, v = T.vass(R, **k); r.objekt('stra', T.bladmat('stra', STRA, .1)); mark([(s, VASSGRON, .4), (v, VIPPA, .3)])
def gor_kant(fro):
    '''undervegetation vid skogens kant: ris, ormbunkar och gräs i en remsa'''
    R = random.Random(fro); g = [];  b = []
    for _ in range(3): b += T.ormbunke(R, 9, R.uniform(.65, .95), Vector((R.uniform(-1.4, 1.4), R.uniform(-.2, .4), 0)))
    for _ in range(9):
        x, y = R.uniform(-1.7, 1.7), R.uniform(-.4, .4); g += [([Vector(q) + Vector((x, y, 0)) for q in p], f) for p, f in T.gras(R, 34, .14, (.3, .75))]
    mark([(T.ris(R, 1.9, 760, (.22, .52), .032), BLABAR, .35), (b, BUNKE, .45), (g, STARR, .4)])
def gor_sten(fro, lista):
    R = random.Random(fro); m = T.stenmat(); [T.sten(R, x, y, r, m) for x, y, r in lista]
def gor_stock(fro):
    R = random.Random(fro); r = T.Ror(); P = T.boj(R, Vector((-2.1, 0, .16)), Vector((1, .1, .02)), 4.2, 14, .025); r.lagg(P, [.17 * (1 - .035 * i) for i in range(15)], 16, .5)
    for _ in range(9): q, d = T.pa(P, R.uniform(.25, .98)); w = R.uniform(-.4, 3.5); L = R.uniform(.15, .75); r.lagg(T.boj(R, q, Vector((R.uniform(.1, .6), math.cos(w), abs(math.sin(w)))), L, 5, .1), [.034 * (1 - i / 6.5) for i in range(6)], 6, .5)
    r.objekt('stock', T.barkmat('b', 'gran')); mark([(T.gras(R, 60, .3, (.2, .5)), STARR, .4)])
SAKER.update({
    'vass1': (lambda: gor_vass(51), 2.75, 2.5, 1024), 'vass2': (lambda: gor_vass(52, antal=30, bredd=.7, H=(1.2, 2.1)), 2.5, 2.1, 1024), 'dun': (lambda: gor_vass(53, antal=20, bredd=.5, H=(1.2, 1.8), sort='dun'), 2.05, 1.7, 768),
    'starr1': (lambda: mark([(T.gras(random.Random(61)), STARR, .4)]), .95, 1.5, 512, 7), 'starr2': (lambda: mark([(T.gras(random.Random(62), 120, .4, (.3, .7), (.8, 2.4)), TORRT, .35)]), .8, 1.6, 512, 7),
    'kant1': (lambda: gor_kant(71), 1.15, 4.2, 384, 12), 'kant2': (lambda: gor_kant(72), 1.15, 4.2, 384, 12), 'bunke': (lambda: mark([(T.ormbunke(random.Random(73), 13, 1.0), BUNKE, .45)]), 1.15, 2.1, 384, 14),
    'sten1': (lambda: gor_sten(81, [(0, 0, .55)]), .85, 1.6, 384, 8), 'sten2': (lambda: gor_sten(82, [(-.35, .1, .42), (.45, -.1, .28), (.12, -.35, .16), (.85, .1, .13)]), .7, 2.1, 384, 8), 'sten3': (lambda: gor_sten(83, [(0, 0, .8), (.9, -.2, .32), (-1.05, -.1, .24)]), 1.2, 3.0, 512, 8), 'stock': (lambda: gor_stock(84), .95, 4.9, 384, 9),
})
if __name__ == '__main__':
    import json; HAR = os.path.dirname(os.path.abspath(__file__)); L = SAKER
    if VARLD: sys.modules['rita_natur'] = sys.modules['__main__']; import varldar; L = varldar.SAKER[VARLD]
    json.dump({n: [h, b, px] for n, (_, h, b, px, *_) in L.items()}, open(os.path.join(UT if VARLD else HAR, 'saker.json'), 'w'))      # till atlas.py
    for namn, (bygg, h, b, px, *lut) in L.items():
        if VALDA and namn not in VALDA: continue
        s = tom(); t = time.time()
        if VARLD: s.cycles.samples = 16 if PROV else 40
        bygg(); print('byggd', namn, round(time.time() - t, 1), 's', flush=True); fota(s, namn, h, b, px, *lut)
