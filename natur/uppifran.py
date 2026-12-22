# Fotograferar samma träd, buskar, vass och stenar som i 3D-vyn rakt uppifrån, till båtvyn (kartan). Sätt ihop bilderna med uppifran_atlas.py.
# Kör:  python uppifran.py <mapp> [prov] [varld=amazonas] [namn ...]     (utan varld= är det Nordens, de andra står i varldar.py)
# Varje sak får färg, täckning, höjd och sex ljus: solen från vänster, höger, uppifrån, ner- och uppåt på kartan, och bara himlen.
import sys, os, math, random, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rita_natur as N, bpy, trad as T
from mathutils import Vector
UT = sys.argv[1]; PROV = 'prov' in sys.argv; VARLD = N.VARLD; VALDA = [a for a in sys.argv[2:] if a != 'prov' and not a.startswith('varld=')]; os.makedirs(UT, exist_ok=True)
V = math.radians(40)              # så högt står solen i sidoljusen
c, s = math.cos(V), -math.sin(V)
# åt vilket håll ljuset går. Kartans uppåt är +y här. H = solen till vänster, V = till höger, F = nedanför, B = ovanför, U = rakt över
N.LJUS.clear(); N.LJUS.update({'H': (c, 0, s), 'V': (-c, 0, s), 'U': (.02, .02, -1), 'F': (0, c, s), 'B': (0, -c, s)})

PAD = [(0, (.030, .085, .020)), (.5, (.055, .130, .028)), (.9, (.095, .175, .040)), (1, (.17, .13, .045))]
def nackros(fro, antal, r0):
    '''näckrosblad som ligger på vattnet, och några vita blommor'''
    R = random.Random(fro); blad, blom, mitt, lagda = [], [], [], []
    for _ in range(antal * 12):
        if len(lagda) >= antal: break
        w, r = R.uniform(0, 6.283), R.random() ** .55 * r0; b = R.uniform(.11, .19); x, y = math.cos(w) * r, math.sin(w) * r
        if any(math.hypot(x - a, y - q) < (b + e) * .86 for a, q, e in lagda): continue
        lagda.append((x, y, b)); v0 = R.uniform(0, 6.283); z = R.uniform(.004, .012); P = [Vector((x, y, z))]; n = 22
        for k in range(n + 1): v = v0 + .16 + (6.283 - .32) * k / n; P.append(Vector((x + math.cos(v) * b, y + math.sin(v) * b, z + .006 * math.sin(v * 3 + v0))))
        blad.append((P, [(0, k + 1, k + 2) for k in range(n)]))
        if R.random() < .16:
            for ring, (l, u) in enumerate(((.075, .25), (.055, .75), (.035, 1.6))):
                for k in range(8): v = k * .785 + ring * .39; d = Vector((math.cos(v), math.sin(v), u)).normalized(); blom.append(T.blad(Vector((x, y, .02)), d, Vector((0, 0, 1)), l, .032))
            mitt.append(T.blad(Vector((x - .012, y, .05)), Vector((1, 0, .01)), Vector((0, 0, 1)), .024, .024))
    N.mark([(blad, PAD, .15), (blom, [(0, (.80, .78, .74)), (1, (.92, .90, .86))], .3), (mitt, [(0, (.8, .5, .05)), (1, (.9, .6, .1))], .1)])
def vassruta(fro, antal, bredd, **k): return lambda: N.gor_vass(fro, antal=antal, bredd=bredd, **k)
def starrtuva(fro, farg, n, b): return lambda: N.mark([(T.gras(random.Random(fro), n, b, (.4, .9)), farg, .4)])

# namn: (bygg, sida i meter, bildens sida i pixlar)
SAKER = {n: (N.SAKER[n][0], N.SAKER[n][2] * 1.12, 448) for n in ('gran1', 'gran2', 'gran3', 'gran4', 'tall1', 'tall2', 'bjork1', 'bjork2', 'bjork3', 'al1', 'al2')}
SAKER.update({n: (N.SAKER[n][0], N.SAKER[n][2] * 1.1, 256) for n in ('buske1', 'buske2', 'sten1', 'sten2', 'sten3', 'stock')})
SAKER.update({
    'vass1': (vassruta(51, 300, 1.6, vippa=.35), 4.2, 320), 'vass2': (vassruta(52, 230, 1.4, H=(1.2, 2.1), vippa=.3), 3.8, 320), 'vass3': (vassruta(54, 150, 1.2, H=(1.2, 2.2), vippa=.4), 3.4, 288),
    'starr1': (starrtuva(61, N.STARR, 420, .55), 2.4, 192), 'starr2': (starrtuva(62, N.TORRT, 300, .5), 2.2, 192),
    'nackros1': (lambda: nackros(91, 34, 1.25), 3.0, 288), 'nackros2': (lambda: nackros(92, 18, .9), 2.3, 224),
})
def fota(sc, namn, sida, px):
    h = px // (2 if PROV else 1); r = sc.render; r.resolution_x = r.resolution_y = h; r.resolution_percentage = 100; sc.view_layers[0].use_pass_position = True
    k = bpy.data.cameras.new('k'); k.type = 'ORTHO'; k.ortho_scale = sida; k.clip_end = 200; o = bpy.data.objects.new('k', k); sc.collection.objects.link(o); o.location = (0, 0, 60); o.rotation_euler = (0, 0, 0); sc.camera = o
    f = r.image_settings; f.media_type = 'MULTI_LAYER_IMAGE'; f.file_format = 'OPEN_EXR_MULTILAYER'; f.color_depth = '16'; r.filepath = os.path.join(UT, namn + '.exr'); t = time.time(); bpy.ops.render.render(write_still=True)
    print('KLAR', namn, h, round(time.time() - t, 1), 's', flush=True)
if __name__ == '__main__':
    if VARLD: import varldar; SAKER = varldar.UPPIFRAN[VARLD]
    import json; json.dump({n: [b, px] for n, (_, b, px) in SAKER.items()}, open(os.path.join(UT, 'matt-uppifran.json'), 'w'))
    for namn, (bygg, b, px) in SAKER.items():
        if VALDA and namn not in VALDA: continue
        sc = N.tom(); sc.cycles.samples = 24 if PROV else 64 if VARLD else 96
        if not VARLD: sc.render.threads_mode = 'FIXED'; sc.render.threads = 1
        t = time.time(); bygg(); print('byggd', namn, round(time.time() - t, 1), 's', flush=True); fota(sc, namn, b, px)
