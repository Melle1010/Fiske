# Dinosaurierna som går på stränderna i Urtiden: modellerna i fiskar/verktyg/djur3d/dinosaurier.py, fotograferade rakt uppifrån i varje steg.
# Allt ritas två gånger, med solen från djurets vänstra och högra sida. Spelet (varldar/urtiden/twist.js) blandar de två efter hur djuret är vänt.
# Kör: python twist/urtiden_rita.py              allt (några minuter): prototyp/img/varldar/urtiden/twist/djur.webp och listan ARK i twist.js
#      python twist/urtiden_rita.py rex,hornkam  bara några. Sist: python twist/urtiden_rita.py packa
#      python twist/urtiden_rita.py 3d           formerna till 3D-vyn, prototyp/img/varldar/urtiden/twist/<sort>.bin
import json, math, os, sys, tempfile
import numpy as np
HAR = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.join(HAR, '..'); sys.path.insert(0, os.path.join(ROT, 'fiskar', 'verktyg', 'djur3d'))
UT = os.path.join(ROT, 'prototyp', 'img', 'varldar', 'urtiden', 'twist'); TMP = os.path.join(tempfile.gettempdir(), 'twist-urtiden'); os.makedirs(TMP, exist_ok=True); os.makedirs(UT, exist_ok=True)
M = 392.16      # världsenheter på ett mått (tio meter, U = .0255 i pov3d.js)
SORTER = {'langhals': (.40, 2.9), 'rex': (.46, 1.8), 'trehorning': (.52, 1.3), 'plattodla': (.52, 1.4), 'hornkam': (.50, 1.5)}      # bildpunkter per världsenhet, och hur många mått rutan är bred
STEG, NER = 8, 3      # bilder i en steglängd, och bilder när huvudet går ner för att dricka

def rita(namn):
    import bpy
    from mathutils import Vector
    import dinosaurier as D
    D.rensa(); sc = bpy.context.scene; px, bred = SORTER[namn]; sida = round(bred * M * px)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.66, .80, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .62
    l = bpy.data.lights.new('sol', 'SUN'); l.energy = 3.3; l.angle = .07; l.color = (1, .95, .86); sol = bpy.data.objects.new('sol', l); sc.collection.objects.link(sol); c = bpy.data.cameras.new('k'); c.type = 'ORTHO'; c.ortho_scale = bred; k = bpy.data.objects.new('k', c); k.location = (-.1, 0, 5); sc.collection.objects.link(k); sc.camera = k
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 3; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.cycles.filter_width = 1.2; sc.render.resolution_x = sc.render.resolution_y = sida; sc.render.resolution_percentage = 100
    fast = set(sc.collection.objects)
    for i in range(STEG + NER + 1):
        for o in list(sc.collection.objects):
            if o not in fast: bpy.data.objects.remove(o)
        D.V_._mat.clear(); D.DJUR[namn](**(dict(fas=2 * math.pi * i / STEG) if i < STEG else dict(ner=(i - STEG) / NER)))
        for s, y in (('v', 1), ('h', -1)): sol.rotation_euler = Vector((.10, y, 1.15)).to_track_quat('Z', 'Y').to_euler(); sc.render.filepath = os.path.join(TMP, f'{namn}-{i}-{s}.png'); bpy.ops.render.render(write_still=True)

def skriv_in(namn, text):      # byter ut raden som börjar med const NAMN = i twist.js
    fil = os.path.join(ROT, 'prototyp', 'varldar', 'urtiden', 'twist.js'); r = open(fil, encoding='utf8').read().split('\n'); i = next(k for k, q in enumerate(r) if q.startswith('const ' + namn + ' = ')); r[i] = 'const ' + namn + ' = ' + text + ';'; open(fil, 'w', encoding='utf8').write('\n'.join(r))
TON = {'langhals': (.64, (1.03, 1.07, .86), 1.45), 'rex': (.62, (1.22, .98, .74), 1.35), 'trehorning': (.66, (1.12, 1.0, .82), 1.25), 'plattodla': (.72, (1.04, 1.04, .86), 1.15), 'hornkam': (.66, (.90, 1.06, 1.04), 1.35)}      # på kartan ligger de på mörk skogsmark i skuggan, så där är de ljusare och färgstarkare: gamma, färg och mättnad
def tona(p, n):
    from PIL import Image
    g, f, m = TON[n]; a = np.asarray(p, float) / 255; q = a[..., :3] ** g * np.array(f); l = (q @ [.3, .59, .11])[..., None]; q = np.clip(l + (q - l) * m, 0, 1); return Image.fromarray((np.concatenate([q, a[..., 3:]], -1) * 255 + .5).astype(np.uint8), 'RGBA')
def monster(p):      # långhalsens rygg: mörkare längs mitten, med band och fläckar som sitter stilla på djuret medan det går
    from PIL import Image
    from scipy import ndimage as nd
    a = np.asarray(p, float) / 255; A = a[..., 3]; h, w = A.shape; yy, xx = np.mgrid[0:h, 0:w]; fyllt = (A > .3).sum(0); mitt = np.where(fyllt > 0, (yy * A).sum(0) / np.maximum(A.sum(0), 1e-6), h / 2); mitt = nd.gaussian_filter1d(mitt, 10); halv = np.maximum(nd.gaussian_filter1d(nd.minimum_filter1d(fyllt.astype(float), 25), 8) / 2, 2.2)
    v = np.abs(yy - mitt) / halv; s = np.random.default_rng(7); brus = lambda g: (lambda q: q / np.abs(q).max())(nd.gaussian_filter(s.normal(size=(h, w)), g)); n1, n2 = brus(3.2), brus(7)
    slat = lambda t, lo, hi: np.clip((t - lo) / (hi - lo), 0, 1) ** 2 * (3 - 2 * np.clip((t - lo) / (hi - lo), 0, 1))
    band = slat(np.sin(xx / 4.6 + 1.6 * n2 * 3 + v * 1.1) + .5 * n1, .15, .75) * slat(-v, -.98, -.45); rygg = slat(-v, -.46, -.16); flack = slat(n1, .28, .5) * (1 - rygg) * .55
    m = np.clip(np.maximum(np.maximum(band * .85, rygg * .62), flack), 0, 1)[..., None]; a[..., :3] *= 1 - m * (1 - np.array([.52, .40, .34])); return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
def packa():      # varje bild beskärs, och läggs rad för rad på ett enda ark
    from PIL import Image
    bilder = []
    for n, (px, bred) in SORTER.items():
        for i in range(STEG + NER + 1):
            par = [Image.open(os.path.join(TMP, f'{n}-{i}-{s}.png')).convert('RGBA') for s in 'vh']; par = [monster(p) for p in par] if n == 'langhals' else par; sida = par[0].width; b = [p.getchannel('A').point(lambda a: 255 if a > 5 else 0).getbbox() for p in par]; b = (min(q[0] for q in b), min(q[1] for q in b), max(q[2] for q in b), max(q[3] for q in b))
            bilder += [(n, i, s, tona(p.crop(b), n), b[0] - sida / 2 - .1 * M * px, b[1] - sida / 2) for s, p in zip('vh', par)]
    B = 2040; x = y = rad = 0; plats = {}
    for q in sorted(bilder, key=lambda q: (-q[3].height, q[0], q[1], q[2])):
        w, h = q[3].size
        if x + w > B: x, y, rad = 0, y + rad + 2, 0
        plats[q[:3]] = (x, y); rad = max(rad, h); x += w + 2
    ark = Image.new('RGBA', (B, y + rad)); ut = {n: dict(px=px, b=[]) for n, (px, _) in SORTER.items()}
    for n, i, s, p, dx, dy in bilder: ark.paste(p, plats[n, i, s]); (ut[n]['b'].append([*p.size, round(dx, 1), round(dy, 1), *plats[n, i, s]]) if s == 'v' else ut[n]['b'][-1].extend(plats[n, i, s]))
    ark.save(os.path.join(UT, 'djur.webp'), quality=86, method=5, alpha_quality=90); skriv_in('ARK', json.dumps(ut, separators=(',', ':'))); print(ark.size, os.path.getsize(os.path.join(UT, 'djur.webp')))

def tredim():      # samma modeller med färre punkter: står, fyra lägen av ett steg, och huvudet nere. Spelet blandar dem i grafikkortet
    import bpy
    import dinosaurier as D
    GLES = {'langhals': .19, 'rex': .19, 'trehorning': .21, 'plattodla': .20, 'hornkam': .20}
    for namn in SORTER:
        former = []; D.gles(GLES[namn])
        for k in [dict()] + [dict(fas=math.pi / 2 * i) for i in range(4)] + [dict(ner=1.)]:
            D.rensa(); D.DJUR[namn](**k); P, F, C, n = [], [], [], 0
            for o in bpy.context.collection.objects:
                me = o.data; q = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', q); q = q.reshape(-1, 3); R = np.array(o.matrix_world); q = q @ R[:3, :3].T + R[:3, 3]; c = np.empty(len(me.vertices) * 4, np.float32); at = me.color_attributes.get('farg')
                if at: at.data.foreach_get('color', c); c = c.reshape(-1, 4)[:, :3]
                else: c = np.tile(np.array(me.materials[0].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value)[:3] if me.materials else (.1, .1, .1), (len(q), 1))
                me.calc_loop_triangles(); t = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', t); P.append(q); C.append(c); F.append(t + n); n += len(q)
            former.append((np.concatenate(P), np.concatenate(C), np.concatenate(F)))
        assert len({len(f[0]) for f in former}) == 1 and n < 65536, (namn, [len(f[0]) for f in former]); F = former[0][2].reshape(-1, 3); A = former[0][0][F]; F = F[np.linalg.norm(np.cross(A[:, 1] - A[:, 0], A[:, 2] - A[:, 0]), axis=1) > 1e-9]      # trianglar utan yta behövs inte
        C = np.clip(np.clip(former[0][1], 0, 1) ** (1 / 2.2) * 255, 0, 255).astype(np.uint8); d = [np.round(f[0] * 20000).clip(-32767, 32767).astype(np.int16).tobytes() for f in former] + [C.tobytes(), F.astype(np.uint16).tobytes()]; d = [q + b'\0' * (-len(q) % 4) for q in d]
        h = json.dumps(dict(n=n, i=int(F.size), former=len(former))).encode(); h += b' ' * (-len(h) % 4); open(os.path.join(UT, namn + '.bin'), 'wb').write(np.uint32(len(h)).tobytes() + h + b''.join(d)); print(namn, n, 'punkter', len(F), 'trianglar', sum(map(len, d)) // 1024, 'kB', flush=True)

if __name__ == '__main__':
    vad = sys.argv[1] if len(sys.argv) > 1 else ','.join(SORTER)
    if vad not in ('packa', '3d'):
        for n in vad.split(','): rita(n); print(n, flush=True)
    if vad == 'packa' or len(sys.argv) < 2: packa()
    if vad == '3d' or len(sys.argv) < 2: tredim()
