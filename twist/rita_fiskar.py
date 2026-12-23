# Fiskarna i vandringarna (prototyp/varldar/nordamerika/twist.js) och skuggan som tar frukten (amazonas/twist.js): byggda i Blender och fotograferade rakt
# uppifrån, tolv bilder av ett simtag för varje sort. Huvudet pekar åt höger. Ljuset är bara himlen och lite sol rakt ovanifrån, för så är det under vatten.
# Kör:  python twist/rita_fiskar.py [namn ...]     och sedan  python twist/rita_fiskar.py packa      (cirka två minuter, behöver bpy, numpy och Pillow)
import json, math, os, sys, tempfile, numpy as np
HAR = os.path.dirname(os.path.abspath(__file__)); TMP = os.path.join(tempfile.gettempdir(), 'twistfiskar'); os.makedirs(TMP, exist_ok=True)
BILDER = 12; V = lambda *a: np.array(a, float); sstep = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); mix = lambda a, b, t: a + (b - a) * t
blanda = lambda a, b, t: tuple(mix(np.array(a, float), np.array(b, float), float(t))); rng = np.random.default_rng(4); _br = rng.random((64, 64))
def brus(x, y): i, j = int(math.floor(x)), int(math.floor(y)); u, v = x - i, y - j; q = lambda a, b: _br[a % 64, b % 64]; return mix(mix(q(i, j), q(i + 1, j), u), mix(q(i, j + 1), q(i + 1, j + 1), u), v)

# prof = [(s, halv bredd, halv höjd)] där s går från nosen (0) till stjärtens rot (1). Allt är delar av fiskens längd
LAXPROF = [(0, .004, .006), (.03, .022, .026), (.10, .043, .052), (.20, .056, .078), (.34, .064, .094), (.50, .060, .088), (.66, .046, .066), (.80, .028, .042), (.91, .016, .030), (1, .010, .030)]
def rod(s, v, p):      # rödlaxen i lekdräkt: grönt huvud, lysande röd kropp
    n = brus(s * 60, v * 9); k = blanda((.070, .105, .040), (.66, .034, .012), sstep(.17, .225, s + .012 * math.sin(v * 7))); k = blanda(k, (.36, .020, .008), .6 * sstep(.35, 1, math.sin(v)) * sstep(.2, .3, s)); return tuple(np.array(k) * (.82 + .36 * n))
def mork(s, v, p):      # nyss kommen från havet: mörk rygg med prickar och silver på sidorna
    n = brus(s * 90, v * 14); r = sstep(.05, .75, math.sin(v)); k = blanda((.34, .38, .37), (.050, .078, .070), r); k = blanda(k, (.015, .020, .018), .75 * (n > .74) * r); return tuple(np.array(k) * (.88 + .24 * brus(s * 30, v * 5)))
def gyllen(s, v, p):      # gös och sugkarp: gyllenbrun med mörkare fläckar
    n = brus(s * 14, v * 2.2); r = sstep(0, .8, math.sin(v)); k = blanda((.42, .33, .13), (.135, .115, .040), r); return tuple(np.array(k) * (.62 + .75 * n))
def silver(s, v, p):
    r = sstep(.1, .85, math.sin(v)); k = blanda((.55, .60, .60), (.085, .125, .125), r); return tuple(np.array(k) * (.85 + .3 * brus(s * 50, v * 9)))
def stor(s, v, p): return tuple(np.array(blanda((.26, .28, .27), (.085, .098, .100), sstep(0, .8, math.sin(v)))) * (.85 + .3 * brus(s * 40, v * 6)))
def pacu(s, v, p): return tuple(np.array(blanda((.10, .085, .055), (.030, .034, .024), sstep(0, .8, math.sin(v)))) * (.85 + .3 * brus(s * 30, v * 6)))
def gadda(s, v, p):
    n = brus(s * 26, v * 3); k = blanda((.30, .30, .13), (.070, .095, .030), sstep(0, .8, math.sin(v))); return tuple(np.array(k) * (.6 + .8 * n))
SORTER = {      # namn: profil, färg, fenornas färg, stjärtens höjd, bröstfenans längd, hur mycket den vickar
    'rodlax': dict(prof=LAXPROF, farg=rod, fena=(.33, .035, .022), stjart=.115, brost=.095, vick=.105),
    'lax': dict(prof=LAXPROF, farg=mork, fena=(.060, .080, .075), stjart=.120, brost=.090, vick=.105),
    'gos': dict(prof=[(0, .010, .012), (.05, .030, .030), (.14, .050, .054), (.28, .060, .078), (.45, .056, .076), (.65, .040, .054), (.82, .023, .032), (1, .010, .026)], farg=gyllen, fena=(.30, .22, .08), stjart=.105, brost=.105, vick=.095),
    'silver': dict(prof=[(0, .006, .008), (.05, .028, .034), (.15, .048, .066), (.32, .058, .100), (.5, .052, .096), (.7, .034, .062), (.86, .018, .034), (1, .009, .028)], farg=silver, fena=(.16, .20, .19), stjart=.135, brost=.085, vick=.09),
    'gadda': dict(prof=[(0, .012, .008), (.08, .026, .018), (.18, .040, .036), (.30, .047, .050), (.55, .047, .052), (.75, .036, .042), (.88, .020, .028), (1, .010, .026)], farg=gadda, fena=(.24, .17, .06), stjart=.10, brost=.075, vick=.085),
    'skedstor': dict(prof=[(0, .026, .006), (.10, .036, .008), (.20, .030, .009), (.28, .026, .014), (.33, .044, .040), (.42, .062, .066), (.55, .060, .070), (.72, .040, .050), (.88, .020, .030), (1, .010, .028)], farg=stor, fena=(.10, .11, .11), stjart=.15, brost=.10, vick=.10, brostvid=.44),
    'pacu': dict(prof=[(0, .010, .012), (.06, .042, .05), (.18, .078, .13), (.36, .098, .20), (.55, .088, .19), (.74, .052, .11), (.90, .022, .05), (1, .012, .04)], farg=pacu, fena=(.12, .045, .02), stjart=.15, brost=.12, vick=.085),
}
class Form:
    def __init__(s): s.v, s.f, s.c = [], [], []
    def rutnat(s, P, C, sluten=False):
        n0 = len(s.v); h, b = len(P), len(P[0])
        for i in range(h):
            for j in range(b): s.v.append(tuple(P[i][j])); s.c.append(tuple(C(i / (h - 1), j / max(1, b - 1), P[i][j]) if callable(C) else C))
        for i in range(h - 1):
            for j in range(b if sluten else b - 1): k = (j + 1) % b; s.f.append((n0 + i * b + j, n0 + i * b + k, n0 + (i + 1) * b + k, n0 + (i + 1) * b + j))
def fisk(D, fas):
    F = Form(); L = .86; A = np.array(D['prof'], float); S = np.linspace(0, 1, 60); w, h = np.interp(S, A[:, 0], A[:, 1]), np.interp(S, A[:, 0], A[:, 2])
    for _ in range(3): w[1:-1] = (w[:-2] + 2 * w[1:-1] + w[2:]) / 4; h[1:-1] = (h[:-2] + 2 * h[1:-1] + h[2:]) / 4
    nos = np.sqrt(np.clip(S / .03, 0, 1)); nos = nos * (2 - nos); w *= nos; h *= nos
    y = lambda s: .86 * D['vick'] * (.10 - .28 * s + 1.18 * s * s) * math.sin(fas - 5.6 * s); x = lambda s: .5 - s * L      # en våg som går bakåt genom kroppen och blir störst i stjärten
    def ax(s): d = np.array([x(s + .004) - x(s - .004), y(s + .004) - y(s - .004), 0]); d /= np.linalg.norm(d); return V(x(s), y(s), 0), -d, V(d[1], -d[0], 0) * -1      # mitt, framåt, sida
    P = [];
    for s, a, b in zip(S, w, h):
        m, fr, si = ax(s); P.append([m + si * a * math.cos(q) + V(0, 0, 1) * b * math.sin(q) for q in np.linspace(0, 2 * math.pi, 28, endpoint=False)])
    F.rutnat(P, lambda i, j, p: D['farg'](i, j * 2 * math.pi * 27 / 28, p), True)
    fe = D['fena']; strale = lambda i, j, p: tuple(np.array(fe) * (.72 + .5 * (math.sin(j * 40) * .5 + .5)) * (1.05 - .25 * i))
    def fena(rot, ut, bak, l, b, n=9):      # en solfjäder: rot, riktning ut, riktning bakåt, längd och bredd
        P = []
        for t in np.linspace(0, 1, 7): P.append([rot + bak * (k - .15) * b * (.35 + .65 * t) + (ut * (1 - .45 * k * k) + bak * .35) * l * t * (1 - .18 * (k - .3) ** 2) for k in np.linspace(0, 1, n)])
        F.rutnat(P, strale)
    m, fr, si = ax(D.get('brostvid', .235)); wb = np.interp(D.get('brostvid', .235), S, w); sl = .10 * math.sin(fas + 1)
    for g in (1, -1): fena(m + si * g * wb * .85 - V(0, 0, .02), si * g * .80 - fr * (.55 + sl * g) - V(0, 0, .22), -fr, D['brost'], D['brost'] * .55)
    m, fr, si = ax(.56); wb = np.interp(.56, S, w)
    for g in (1, -1): fena(m + si * g * wb * .7 - V(0, 0, .04), si * g * .55 - fr * .75 - V(0, 0, .3), -fr, D['brost'] * .72, D['brost'] * .42)
    m, fr, si = ax(.50); hb = np.interp(.50, S, h); lut = .30 * math.sin(fas - 2.8)      # ryggfenan, lätt lutad åt sidan den dras
    P = []
    for t in np.linspace(0, 1, 5): P.append([ax(.42 + .20 * k + .05 * t)[0] + V(0, 0, 1) * (np.interp(.42 + .2 * k, S, h) * .95 + D['stjart'] * .62 * t * (1 - .55 * k)) + si * lut * D['stjart'] * .5 * t for k in np.linspace(0, 1, 9)])
    F.rutnat(P, strale)
    m, fr, si = ax(1.0); d2 = -fr; vr = .55 * math.sin(fas - 5.6 * 1.0 + .9) + .22; upp = V(0, 0, 1) * math.cos(vr) + si * math.sin(vr)      # stjärten vrider sig i slaget, så att man ser den uppifrån
    P = []; H = D['stjart']
    for t in np.linspace(0, 1, 9):
        P.append([m + d2 * (.150 * t * (.62 + .38 * abs(k) ** 1.3)) + upp * H * k * (.22 + .78 * sstep(0, .75, t)) + si * (-.05 * math.cos(fas - 5.6) * t * t) for k in np.linspace(-1, 1, 15)])
    F.rutnat(P, strale); return F
def rocka(fas):      # prickig örnrocka: vingar som slår, trubbig nos och en lång tunn svans
    F = Form(); P = []; sk = lambda t: math.sin(fas - 1.5 * t) * .20 * t ** 1.5
    fram, bak = (lambda t: np.interp(t, [0, .12, .28, .6, 1], [.30, .24, .17, .06, -.13])), (lambda t: np.interp(t, [0, .12, .28, .6, 1], [-.22, -.20, -.15, -.125, -.155]))
    U = np.linspace(-1, 1, 121); K = np.linspace(0, 1, 60)
    for u in U:
        t = abs(u); a, b = fram(t), bak(t); tj = .070 * (1 - t) ** 1.4 + .003; P.append([V(mix(a, b, k), u * .5, sk(t) + tj * math.sin(math.pi * min(1, .06 + k * .94)) ** .7) for k in K])
    pr = np.random.default_rng(8); prick = [(pr.uniform(-.2, .22), pr.uniform(-.44, .44), pr.uniform(.007, .013)) for _ in range(150)]
    def farg(i, j, p):
        c = blanda((.045, .055, .068), (.075, .088, .10), brus(p[0] * 40, p[1] * 40))
        for a, b, r in prick:
            if (p[0] - a) ** 2 + (p[1] - b) ** 2 < r * r: return (.60, .64, .62)
        return c
    F.rutnat(P, farg)
    sv = [V(-.20 - .55 * t, .02 * math.sin(fas - 3 * t) * t, .02) for t in np.linspace(0, 1, 20)]; F.rutnat([[p + V(0, a * .007 * (1.1 - i / 20), .004 * (1 - abs(a))) for a in (-1, 0, 1)] for i, p in enumerate(sv)], (.03, .035, .04))
    F.rutnat([[V(.235 + .115 * t, k * .058 * math.sqrt(1.02 - t * t) * (1 - .25 * t), .055 + .03 * math.sqrt(1 - k * k) * (1 - t)) for k in np.linspace(-1, 1, 11)] for t in np.linspace(0, 1, 12)], (.05, .06, .072)); return F
LJUSA = {'gos': 1.9, 'silver': 1.9, 'gadda': 1.8}      # de som mest syns i mörkt vatten får mer ljus
SIDA = {'rocka': 1.62}      # bildens bredd i längder. Vanliga fiskar: 1.12
def rendera(namn):
    import bpy
    for b in range(BILDER):
        bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; fas = 2 * math.pi * b / BILDER; F = rocka(fas) if namn == 'rocka' else fisk(SORTER[namn], fas); br = SIDA.get(namn, 1.12)
        m = bpy.data.meshes.new('f'); m.from_pydata([tuple(p) for p in F.v], [], F.f); a = m.color_attributes.new('farg', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.array([(*c, 1) for c in F.c], np.float32).ravel()); m.polygons.foreach_set('use_smooth', [True] * len(F.f)); o = bpy.data.objects.new('f', m); sc.collection.objects.link(o)
        mt = bpy.data.materials.new('m'); mt.use_nodes = True; n = mt.node_tree.nodes; p = n['Principled BSDF']; at = n.new('ShaderNodeAttribute'); at.attribute_name = 'farg'; mt.node_tree.links.new(at.outputs[0], p.inputs[0]); p.inputs['Roughness'].default_value = .42; p.inputs['Specular IOR Level'].default_value = .22; m.materials.append(mt)
        w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.75, .92, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .42 * LJUSA.get(namn, 1)
        s = bpy.data.lights.new('s', 'SUN'); s.energy = 1.75 * LJUSA.get(namn, 1); s.angle = .5; so = bpy.data.objects.new('s', s); so.rotation_euler = (.25, .2, 0); sc.collection.objects.link(so)
        k = bpy.data.cameras.new('k'); k.type = 'ORTHO'; k.ortho_scale = br; ko = bpy.data.objects.new('k', k); ko.location = (-.18 if namn == 'rocka' else 0, 0, 5); sc.collection.objects.link(ko); sc.camera = ko
        sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = False; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.resolution_x = 320; sc.render.resolution_y = 224 if namn == 'rocka' else 128; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = f'{TMP}/{namn}-{b:02d}.png'; bpy.ops.render.render(write_still=True)
    print('KLAR', namn, flush=True)
def packa(vilka, ut):      # ark: en rad per sort (rockan två rader hög), tolv bilder i bredd
    from PIL import Image
    B, rader = 128, []
    for n in vilka: rader.append([Image.open(f'{TMP}/{n}-{b:02d}.png').resize((B, 90 if n == 'rocka' else 51), Image.LANCZOS) for b in range(BILDER)])
    A = Image.new('RGBA', (B * BILDER, sum(r[0].height for r in rader))); y = 0; lista = {}
    for n, r in zip(vilka, rader):
        lista[n] = [y, r[0].height, SIDA.get(n, 1.12)]
        for b, im in enumerate(r): A.paste(im, (b * B, y))
        y += r[0].height
    os.makedirs(os.path.dirname(ut), exist_ok=True); A.save(ut, quality=84, method=6, alpha_quality=90); print(ut, A.size, os.path.getsize(ut) // 1024, 'kB', json.dumps(lista))
if __name__ == '__main__':
    BLD = os.path.join(HAR, '../prototyp/img/varldar'); NA = ['rodlax', 'lax', 'gos', 'silver', 'gadda', 'skedstor', 'rocka']
    if 'packa' in sys.argv: packa(NA, f'{BLD}/nordamerika/twist/fiskar.webp'); packa(['pacu'], f'{BLD}/amazonas/twist/pacu.webp'); sys.exit()
    for n in sys.argv[1:] or NA + ['pacu']: rendera(n)
