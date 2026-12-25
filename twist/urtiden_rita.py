# Dinosaurierna som går på stränderna i Urtiden, fotograferade rakt uppifrån i varje steg. Skulpturerna, skeletten och rörelserna finns i twist/dino/.
# Allt ritas två gånger, med solen från djurets vänstra och högra sida. Spelet (varldar/urtiden/twist.js) blandar de två efter hur djuret är vänt.
# Kör: python twist/dino/bygg.py rex,hornkam     först: bygger modellerna och bakar huden (ungefär två minuter var, sparas i /tmp/dino-bygge)
#      python twist/dino/packa.py rex,hornkam    filerna till 3D-vyn: prototyp/img/varldar/urtiden/twist/<sort>.bin, .webp och -n.jpg
#      python twist/urtiden_rita.py rex,hornkam  bilderna till kartan (alla om man inte skriver några). Sist: python twist/urtiden_rita.py packa, som gör djur.webp och listan ARK i twist.js
import json, math, os, sys, tempfile
import numpy as np
HAR = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.join(HAR, '..'); sys.path.insert(0, os.path.join(HAR, 'dino'))
UT = os.path.join(ROT, 'prototyp', 'img', 'varldar', 'urtiden', 'twist'); TMP = os.path.join(tempfile.gettempdir(), 'twist-urtiden'); os.makedirs(TMP, exist_ok=True); os.makedirs(UT, exist_ok=True)
M = 392.16      # världsenheter på ett mått (tio meter, U = .0255 i pov3d.js)
SORTER = {'langhals': (.40, 2.9), 'rex': (.46, 1.8), 'trehorning': (.52, 1.4), 'plattodla': (.52, 1.4), 'hornkam': (.50, 1.5)}      # bildpunkter per världsenhet, och hur många mått rutan är bred
STEG, NER = 12, 3      # bilder i en steglängd, och bilder när huvudet går ner för att dricka

def rita(namn):
    import bpy
    from mathutils import Vector
    import arter, gang
    from skelett import hud_
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; px, bred = SORTER[namn]; sida = round(bred * M * px); d = getattr(arter, namn)(); sk = d.skelett; q = np.load(f'/tmp/dino-bygge/{namn}.npz'); P, F, uv, W = [q[k] for k in ('P', 'F', 'uv', 'W')]; pn, pi = q['par']; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.66, .80, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .50
    l = bpy.data.lights.new('sol', 'SUN'); l.energy = 3.9; l.angle = .07; l.color = (1, .95, .86); sol = bpy.data.objects.new('sol', l); sc.collection.objects.link(sol); c = bpy.data.cameras.new('k'); c.type = 'ORTHO'; c.ortho_scale = bred; k = bpy.data.objects.new('k', c); k.location = (-.1, 0, 5); sc.collection.objects.link(k); sc.camera = k
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 3; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.cycles.filter_width = 1.2; sc.render.resolution_x = sc.render.resolution_y = sida; sc.render.resolution_percentage = 100
    # hela djuret: halvan i filen och dess spegelbild, med huden som bild
    P = np.concatenate([P, P[:pn] * [1, -1, 1]]); W = np.concatenate([W, W[:pn][:, sk.spegel]]); uv = np.concatenate([uv, uv[:pn]]); F = np.concatenate([F, F[:pi // 3, ::-1] + len(q['P'])]); me = bpy.data.meshes.new('djur'); me.from_pydata(P.tolist(), [], F.tolist()); me.shade_smooth(); u = me.uv_layers.new(name='uv'); u.data.foreach_set('uv', uv[F.ravel()].astype(np.float32).ravel()); o = bpy.data.objects.new('djur', me); sc.collection.objects.link(o)
    m = bpy.data.materials.new('hud'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .6; t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'/tmp/dino-bygge/{namn}.png'); m.node_tree.links.new(t.outputs[0], b.inputs['Base Color']); me.materials.append(m)
    for i in range(STEG + NER + 1):
        S = gang.ga(d, i / STEG) if i < STEG else gang.drick(d, (i - STEG) / NER); me.vertices.foreach_set('co', (hud_(P, W, S) * d.skala / 10).astype(np.float32).ravel()); me.update()
        for s, y in (('v', 1), ('h', -1)): sol.rotation_euler = Vector((.10, y, .95)).to_track_quat('Z', 'Y').to_euler(); sc.render.filepath = os.path.join(TMP, f'{namn}-{i}-{s}.png'); bpy.ops.render.render(write_still=True)

def skriv_in(namn, text):      # byter ut raden som börjar med const NAMN = i twist.js
    fil = os.path.join(ROT, 'prototyp', 'varldar', 'urtiden', 'twist.js'); r = open(fil, encoding='utf8').read().split('\n'); i = next(k for k, q in enumerate(r) if q.startswith('const ' + namn + ' = ')); r[i] = 'const ' + namn + ' = ' + text + ';'; open(fil, 'w', encoding='utf8').write('\n'.join(r))
TON = {'langhals': (1.75, .60, (1.08, 1.08, .84), 1.25), 'rex': (1.55, .60, (1.16, 1.0, .80), 1.25), 'trehorning': (1.45, .62, (1.10, 1.0, .84), 1.20), 'plattodla': (1.40, .62, (1.06, 1.06, .84), 1.25), 'hornkam': (1.55, .62, (.96, 1.06, 1.02), 1.30)}      # på kartan ligger de på mörk skogsmark i skuggan och är små, så där är de tydligare och ljusare: kontrast, gamma, färg och mättnad
def tona(p, n):
    from PIL import Image
    k, g, f, m = TON[n]; a = np.asarray(p, float) / 255; t = a[..., 3:]; q = a[..., :3]; mitt = (q * t).sum((0, 1)) / t.sum() @ [.3, .59, .11]; q = np.clip(mitt * (np.maximum(q, 1e-3) / mitt) ** k, 0, 1) ** g * np.array(f); l = (q @ [.3, .59, .11])[..., None]; q = np.clip(l + (q - l) * m, 0, 1); return Image.fromarray((np.concatenate([q, t], -1) * 255 + .5).astype(np.uint8), 'RGBA')
def packa():      # varje bild beskärs, och läggs rad för rad på ett enda ark
    from PIL import Image
    bilder = []
    for n, (px, bred) in SORTER.items():
        for i in range(STEG + NER + 1):
            par = [Image.open(os.path.join(TMP, f'{n}-{i}-{s}.png')).convert('RGBA') for s in 'vh']; sida = par[0].width; b = [p.getchannel('A').point(lambda a: 255 if a > 5 else 0).getbbox() for p in par]; b = (min(q[0] for q in b), min(q[1] for q in b), max(q[2] for q in b), max(q[3] for q in b))
            bilder += [(n, i, s, tona(p.crop(b), n), b[0] - sida / 2 - .1 * M * px, b[1] - sida / 2) for s, p in zip('vh', par)]
    B = 2040; x = y = rad = 0; plats = {}
    for q in sorted(bilder, key=lambda q: (-q[3].height, q[0], q[1], q[2])):
        w, h = q[3].size
        if x + w > B: x, y, rad = 0, y + rad + 2, 0
        plats[q[:3]] = (x, y); rad = max(rad, h); x += w + 2
    ark = Image.new('RGBA', (B, y + rad)); ut = {n: dict(px=px, steg=STEG, b=[]) for n, (px, _) in SORTER.items()}
    for n, i, s, p, dx, dy in bilder: ark.paste(p, plats[n, i, s]); (ut[n]['b'].append([*p.size, round(dx, 1), round(dy, 1), *plats[n, i, s]]) if s == 'v' else ut[n]['b'][-1].extend(plats[n, i, s]))
    ark.save(os.path.join(UT, 'djur.webp'), quality=86, method=5, alpha_quality=90); skriv_in('ARK', json.dumps(ut, separators=(',', ':'))); print(ark.size, os.path.getsize(os.path.join(UT, 'djur.webp')))

if __name__ == '__main__':
    vad = sys.argv[1] if len(sys.argv) > 1 else ','.join(SORTER)
    if vad != 'packa':
        for n in vad.split(','): rita(n); print(n, flush=True)
    if vad == 'packa' or len(sys.argv) < 2: packa()
