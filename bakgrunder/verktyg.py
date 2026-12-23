# Det gemensamma för bakgrunderna bakom fiskarna (rita.py): en scen i Blender, växterna från natur/, himlar med de riktiga molnen från spelets 3D-vy,
# vatten, mark, dis efter hur långt bort något är, ljusstrålar och filmtonen. Allt räknas i linjärt ljus och görs om till en vanlig bild sist (ton).
# I scenen är x = åt höger, y = bort från kameran och z = uppåt, i meter. I bilden är (0, 0) uppe till vänster och (1, 1) nere till höger.
import math, os, random, sys, tempfile
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, maximum_filter
from PIL import Image
HAR = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.join(HAR, '..'); SPEL = os.path.join(ROT, 'prototyp', 'img')
UT = os.environ.get('BAKGRUND_UT') or os.path.join(SPEL, 'bakgrund'); TMP = os.path.join(tempfile.gettempdir(), 'bakgrund'); SNABB = 'snabb' in sys.argv; B, H = 1020, 618      # bilden bakom fisken på fångstkortet är 340 × 206
sys.path[:0] = [os.path.join(ROT, 'varldar'), os.path.join(ROT, 'natur')]
_a, sys.argv = sys.argv, ['rita_natur.py', TMP]; import bpy, trad as T, vaxtlara as L, rita_natur as N, varldar as VA; sys.argv = _a
from rita_bison import V, mix, sstep, enh, brus, nat, har, ror, falt
from mathutils import Vector
import OpenEXR
R = random.Random
lin = lambda x: np.where(np.asarray(x, float) <= .04045, np.asarray(x, float) / 12.92, ((np.asarray(x, float) + .055) / 1.055) ** 2.4)
srgb = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.clip(x, .0031308, None) ** (1 / 2.4) - .055)
def hexa(s): return lin(np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)]))      # '#ffcc88' i linjärt ljus
C = lambda *s: [hexa(x) for x in s]
Y, X = np.meshgrid((np.arange(H) + .5) / H, (np.arange(B) + .5) / B, indexing='ij'); ASP = B / H
def ring(x, y): return np.hypot((X - x) * ASP, Y - y)      # avståndet till en punkt, 1 = bildens höjd

# ---------------- scenen ----------------
def scen(b=B, h=H, prov=48, studsar=6, volym=False):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; r = s.render; r.engine = 'CYCLES'; c = s.cycles; c.samples = max(8, prov // 4) if SNABB else prov; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = studsar; c.transparent_max_bounces = 12; c.sample_clamp_indirect = 4; c.caustics_reflective = c.caustics_refractive = False
    r.film_transparent = True; k = .5 if SNABB else 1; r.resolution_x, r.resolution_y = round(b * k), round(h * k); s.view_settings.view_transform = 'Raw'; s.view_layers[0].use_pass_z = True; f = r.image_settings; f.media_type = 'MULTI_LAYER_IMAGE'; f.file_format = 'OPEN_EXR_MULTILAYER'; f.color_depth = '32'; s['matt'] = (b, h); return s
def luft(farg, styrka=1.):      # ljuset från hela himlen
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*farg, 1); b.inputs[1].default_value = styrka
def lagg(o): bpy.context.scene.collection.objects.link(o); return o
def sol(fran, farg, styrka, mjuk=.03):      # fran = riktningen som ljuset kommer ifrån
    l = bpy.data.lights.new('sol', 'SUN'); l.energy = styrka; l.color = farg; l.angle = mjuk; o = lagg(bpy.data.objects.new('sol', l)); o.rotation_euler = Vector(fran).to_track_quat('Z', 'Y').to_euler(); return o
def lampa(plats, farg, watt, storlek=.3, mot=None, vid=None):      # en rund lampa, eller en ljuskägla om den har mot och vid
    l = bpy.data.lights.new('lampa', 'SPOT' if vid else 'POINT'); l.energy = watt; l.color = farg; l.shadow_soft_size = storlek; o = lagg(bpy.data.objects.new('lampa', l)); o.location = plats; o.visible_glossy = False      # syns inte som en boll i vattnet
    if vid: l.spot_size = vid; l.spot_blend = .6; o.rotation_euler = (Vector(mot) - Vector(plats)).to_track_quat('-Z', 'Y').to_euler()
    return o
def kamera(plats, mot, mm=35, flytt=(0, 0), skarpa=None, blandare=2.8):
    k = bpy.data.cameras.new('k'); k.lens = mm; k.sensor_width = 36; k.shift_x, k.shift_y = flytt; k.clip_end = 20000; o = lagg(bpy.data.objects.new('k', k)); o.location = plats; o.rotation_euler = (Vector(mot) - Vector(plats)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o
    if skarpa: k.dof.use_dof = True; k.dof.focus_distance = skarpa; k.dof.aperture_fstop = blandare
    return o
def ta(namn='bild'):      # ger (färg gånger täckning, täckning, avstånd) i den storlek som scenen bad om
    s = bpy.context.scene; os.makedirs(TMP, exist_ok=True); fil = f'{TMP}/{os.getpid()}-{namn}.exr'; s.render.filepath = fil; bpy.ops.render.render(write_still=True)
    k = {n: c for p in OpenEXR.File(fil).parts for n, c in p.channels.items()}; os.remove(fil); f = lambda slut: next(np.asarray(k[n].pixels, np.float32) for n in k if n.split('.RGB')[0].endswith(slut) or n.endswith(slut)); c, z = f('Combined'), None
    for n in k:
        if 'Depth' in n: z = np.asarray(k[n].pixels, np.float32); z = z[..., 0] if z.ndim > 2 else z
    b, h = s['matt']
    if c.shape[:2] != (h, b): c = np.stack([np.asarray(Image.fromarray(c[..., i]).resize((b, h), Image.BICUBIC)) for i in range(4)], -1); z = np.asarray(Image.fromarray(z).resize((b, h), Image.NEAREST))
    return np.maximum(c[..., :3], 0), np.clip(c[..., 3:], 0, 1), z[..., None]

# ---------------- material och former ----------------
def yta(namn, farg=(.5, .5, .5), grov=.7, metall=0., glans=.4, lyser=None, styrka=1., genom=0., bryt=1.45):
    m = bpy.data.materials.new(namn); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (*farg, 1); p.inputs['Roughness'].default_value = grov; p.inputs['Metallic'].default_value = metall; p.inputs['Specular IOR Level'].default_value = glans; p.inputs['Transmission Weight'].default_value = genom; p.inputs['IOR'].default_value = bryt
    if lyser is not None: p.inputs['Emission Color'].default_value = (*lyser, 1); p.inputs['Emission Strength'].default_value = styrka
    return m
def knott(m, skala=3., styrka=.5, djup=.05, stopp=None, tojd=(1, 1, 1), detalj=9, grov=.65, sort='noise', plats='Object'):      # ojämn yta, och kanske färger efter hur hög den är: stopp = [(0-1, färg)]
    n, l = m.node_tree.nodes, m.node_tree.links; p = n['Principled BSDF']; tc, mp, b = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeMapping'), n.new('ShaderNodeBump'); mp.inputs['Scale'].default_value = tojd; l.new(tc.outputs[plats], mp.inputs[0])
    if sort == 'noise': no = n.new('ShaderNodeTexNoise'); no.inputs['Detail'].default_value = detalj; no.inputs['Roughness'].default_value = grov
    else: no = n.new('ShaderNodeTexVoronoi'); no.feature = sort
    no.inputs['Scale'].default_value = skala; l.new(mp.outputs[0], no.inputs['Vector']); h = no.outputs[0]; b.inputs['Strength'].default_value = styrka; b.inputs['Distance'].default_value = djup; l.new(h, b.inputs['Height'])
    if p.inputs['Normal'].links: l.new(p.inputs['Normal'].links[0].from_socket, b.inputs['Normal'])
    l.new(b.outputs[0], p.inputs['Normal'])
    if stopp: l.new(T.ramp(n, l, h, stopp), p.inputs['Base Color'])
    return m
def lager(m, farg, uppat=.6, skala=2., brus_=1.2, mjuk=.12):      # något som ligger ovanpå: snö, mossa, sand. uppat = hur platt ytan måste vara
    n, l = m.node_tree.nodes, m.node_tree.links; p = n['Principled BSDF']; g, z, tc, no = n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeTexCoord'), n.new('ShaderNodeTexNoise'); l.new(g.outputs['Normal'], z.inputs[0]); l.new(tc.outputs['Object'], no.inputs['Vector']); no.inputs['Scale'].default_value = skala; no.inputs['Detail'].default_value = 8
    a = n.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; l.new(no.outputs[0], a.inputs[0]); a.inputs[1].default_value = brus_; l.new(z.outputs[2], a.inputs[2]); q = n.new('ShaderNodeMapRange'); q.interpolation_type = 'SMOOTHSTEP'; l.new(a.outputs[0], q.inputs[0]); u = uppat + brus_ * .5; q.inputs[1].default_value = u - mjuk; q.inputs[2].default_value = u + mjuk
    x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; l.new(q.outputs[0], x.inputs[0]); i = p.inputs['Base Color']
    if i.links: l.new(i.links[0].from_socket, x.inputs[6])
    else: x.inputs[6].default_value = i.default_value
    x.inputs[7].default_value = (*farg, 1); l.new(x.outputs[2], i); return m
def bild_mat(namn, A, grov=.9, lyser=False, plats='UV'):      # en bild (linjär, 0-) som färg. lyser = egen färg utan ljus och skugga
    h, b = A.shape[:2]; im = bpy.data.images.new(namn, b, h, float_buffer=True, alpha=True); im.colorspace_settings.name = 'Non-Color'; F = np.ones((h, b, 4), np.float32); F[..., :A.shape[2]] = A; im.pixels.foreach_set(F[::-1].ravel()); im.update()
    m = bpy.data.materials.new(namn); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; t = n.new('ShaderNodeTexImage'); t.image = im; t.extension = 'EXTEND'
    if lyser: ut = next(x for x in n if x.type == 'OUTPUT_MATERIAL'); e = n.new('ShaderNodeEmission'); l.new(t.outputs[0], e.inputs[0]); l.new(e.outputs[0], ut.inputs[0])
    else: p = n['Principled BSDF']; p.inputs['Roughness'].default_value = grov; p.inputs['Specular IOR Level'].default_value = .2; l.new(t.outputs[0], p.inputs[0])
    return m
def form(namn, P, F, mat, slat=True, uv=None):
    m = bpy.data.meshes.new(namn); m.from_pydata(np.asarray(P, float).tolist(), [], [tuple(map(int, f)) for f in F]); m.polygons.foreach_set('use_smooth', [slat] * len(m.polygons)); m.materials.append(mat)
    if uv is not None: u = m.uv_layers.new(name='UVMap'); i = np.empty(len(m.loops), int); m.loops.foreach_get('vertex_index', i); u.data.foreach_set('uv', np.asarray(uv, np.float32)[i].ravel())
    return lagg(bpy.data.objects.new(namn, m))
def natform(namn, P, F, mat, uv=None, slat=True):      # som form, men snabb för stora nät av fyrkanter
    P, F = np.asarray(P, np.float32), np.asarray(F, np.int32); m = bpy.data.meshes.new(namn); m.vertices.add(len(P)); m.vertices.foreach_set('co', P.ravel()); m.loops.add(F.size); m.loops.foreach_set('vertex_index', F.ravel()); m.polygons.add(len(F)); m.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype=np.int32)); m.polygons.foreach_set('loop_total', np.full(len(F), 4, np.int32)); m.update(calc_edges=True); m.polygons.foreach_set('use_smooth', [slat] * len(F)); m.materials.append(mat)
    if uv is not None: u = m.uv_layers.new(name='UVMap'); u.data.foreach_set('uv', np.asarray(uv, np.float32)[F.ravel()].ravel())
    return lagg(bpy.data.objects.new(namn, m))
def relief(h, farg, sidor, grov=.9, prov=40, ljus=((.6,) * 3, .35), bredd=10., metall=None):      # en huggen yta sedd rakt framifrån: h = höjden i meter för varje bildpunkt (bilden är bredd meter), farg = färgen, sidor = [(riktning, färg, styrka, mjukhet)]
    n, m = h.shape; s = scen(m, n, prov); luft(*ljus); [sol(*x) for x in sidor]; x, y = np.meshgrid((np.arange(m) / (m - 1) - .5) * bredd, (.5 - np.arange(n) / (n - 1)) * bredd * n / m); mt = bild_mat('yta', farg, grov); natform('yta', np.stack([x, y, h], -1).reshape(-1, 3), rutnat(n, m)[:, ::-1], mt, np.stack([x / bredd + .5, y / (bredd * n / m) + .5], -1).reshape(-1, 2))
    if metall is not None: mt.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = metall
    k = bpy.data.cameras.new('k'); k.type = 'ORTHO'; k.ortho_scale = bredd; k.clip_end = 100; o = lagg(bpy.data.objects.new('k', k)); o.location = (0, 0, 40); s.camera = o; return ta()
def rutnat(n, m): i, j = np.meshgrid(np.arange(n - 1), np.arange(m - 1), indexing='ij'); a = i * m + j; return np.stack([a, a + 1, a + m + 1, a + m], -1).reshape(-1, 4)
def falt_mark(hojd, mat, x=(-60, 60), y=(1, 400), n=260, m=220, tatt=True):      # marken: hojd(x, y). tatt = tätare rader nära kameran, och lika bred i bilden överallt
    v = np.linspace(0, 1, n); yy = y[0] * (y[1] / y[0]) ** v if tatt else mix(y[0], y[1], v); u = np.linspace(0, 1, m); Q = np.stack(np.meshgrid(yy, u, indexing='ij'), -1); sk = Q[..., 0] / y[1] if tatt else np.ones_like(Q[..., 0]); px = mix(x[0], x[1], Q[..., 1]) * (sk * (1 - .02) + .02 if tatt else 1); py = Q[..., 0]
    return natform('mark', np.stack([px, py, hojd(px, py)], -1).reshape(-1, 3), rutnat(n, m), mat, uv=np.stack([px, py], -1).reshape(-1, 2))
def fond(A, y=900., bred=None, hor=.5, mm=35, kz=1.6):      # himlen som en lysande tavla långt bort: den speglar sig i vattnet. hor = var i bilden horisonten är. Speglas utanför bildens kanter
    b = y * 36 / mm; h = b * H / B; A2 = np.concatenate([A[:, ::-1], A, A[:, ::-1]], 1); z0 = kz - (1 - hor) * h; P = [(-1.5 * b, y, z0), (1.5 * b, y, z0), (1.5 * b, y, z0 + h), (-1.5 * b, y, z0 + h)]; o = form('fond', P, [(0, 1, 2, 3)], bild_mat('himmel', A2, lyser=True), uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
    topp = A[:8].mean((0, 1)); m = bpy.data.materials.new('topp'); m.use_nodes = True; n = m.node_tree; e = n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*topp, 1); n.links.new(e.outputs[0], next(q for q in n.nodes if q.type == 'OUTPUT_MATERIAL').inputs[0]); form('ovan', [(-1.5 * b, y, z0 + h), (1.5 * b, y, z0 + h), (1.5 * b, y, z0 + 5 * h), (-1.5 * b, y, z0 + 5 * h)], [(0, 1, 2, 3)], m)
    for q in (o, bpy.data.objects['ovan']): q.visible_shadow = q.visible_diffuse = False
    return o
def vatten(farg=(.01, .03, .03), grov=.03, skala=(1.2, .35), styrka=.06, z=0., x=(-900, 900), y=(.3, 890), djup=.1, ringar=None):      # en vattenyta som speglar. skala = krusningarna i bredd och djup
    m = yta('vatten', farg, grov, glans=.55); knott(m, 1., styrka, djup, tojd=(skala[0], skala[1], 1), detalj=5, grov=.55); knott(m, 1., styrka * .8, djup * 3, tojd=(skala[0] * .12, skala[1] * .12, 1), detalj=3); return form('vatten', [(x[0], y[0], z), (x[1], y[0], z), (x[1], y[1], z), (x[0], y[1], z)], [(0, 1, 2, 3)], m)
_vaxt = {}
def vaxt(varld, namn):      # en växt ur natur/ som en samling som går att sätta ut många gånger
    s = bpy.context.scene; fore = set(s.collection.objects); bygg = (N.SAKER if varld == 'norden' else VA.SAKER[varld])[namn][0]; bygg(); return samla(fore, namn)
def samla(fore, namn='s'):      # allt som har lagts till sedan fore blir en samling
    c = bpy.data.collections.new(namn)
    for o in [o for o in bpy.context.scene.collection.objects if o not in fore]: c.objects.link(o); bpy.context.scene.collection.objects.unlink(o)
    return c
def satt(c, x, y, z=0., skala=1., v=0., lut=0.):
    o = bpy.data.objects.new('x', None); o.instance_type = 'COLLECTION'; o.instance_collection = c; o.location = (x, y, z); o.scale = (skala,) * 3 if np.isscalar(skala) else skala; o.rotation_euler = (lut, 0, v); return lagg(o)
def lada(mitt, matt, mat, v=(0, 0, 0), fas=.0):      # en låda, kanske med avfasade kanter
    x, y, z = np.array(matt) / 2; P = [(a * x, b * y, c * z) for c in (-1, 1) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; o = form('lada', P, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat, slat=False); o.location = mitt; o.rotation_euler = v
    if fas: b = o.modifiers.new('fas', 'BEVEL'); b.width = fas; b.segments = 2
    return o
def svarv(profil, mat, sidor=48, mitt=(0, 0, 0), slat=True, raff=0, djup=0.):      # en form som snurras runt en stående axel. profil = [(radie, höjd)], raff = räfflor som på en pelare
    P = np.array(profil, float); w = np.linspace(0, 2 * math.pi, sidor, endpoint=False); k = 1 - djup * np.abs(np.sin(w * raff / 2)) ** .7 if raff else np.ones(sidor); Q = np.stack([P[:, None, 0] * np.cos(w) * k, P[:, None, 0] * np.sin(w) * k, np.repeat(P[:, None, 1], sidor, 1)], -1).reshape(-1, 3); n = len(P)
    F = [(i * sidor + j, i * sidor + (j + 1) % sidor, (i + 1) * sidor + (j + 1) % sidor, (i + 1) * sidor + j) for i in range(n - 1) for j in range(sidor)]; o = form('svarv', Q, F + [tuple(range(sidor))[::-1], tuple(range((n - 1) * sidor, n * sidor))], mat, slat); o.location = mitt; return o
def tub(P, r, mat, n=14, steg=60, **k):      # ett mjukt rör genom punkterna
    X_, F, _ = ror(P, r, n); return form('tub', X_, F, mat)

# ---------------- himlen ----------------
_m = {}
def moln(u, topp, bredd=.16, ljust=(1, 1, 1), skugga=(.4, .45, .55), sida=0, A=None, hor=.5, tat=1., spegel=False, botten=0., A2=None):
    """lägger spelets moln på himlen A: u = var i varvet (0-1), topp = hur högt upp i molnbilden man ser vid bildens överkant (0-1), bredd = hur stor del av varvet som syns, sida = solen (0 mitt på dagen, 1 i nedgången, 2 i uppgången)"""
    if not _m:
        for k in ('moln', 'molntack'): _m[k] = np.asarray(Image.open(f'{SPEL}/natur/film-{k}.webp').convert('RGB'), np.float32) / 255
    h, b = _m['moln'].shape[:2]; xx = (u + (1 - X if spegel else X) * bredd) % 1 * b; yy = (1 - (botten + (topp - botten) * np.clip((hor - Y) / hor, 0, 1))) * (h - 1); q = lambda im: map_coordinates(im, [yy, xx], order=1, mode='nearest'); t = (q(_m['molntack'][..., 0]) * tat)[..., None]; l = q(_m['moln'][..., sida])[..., None]; t = np.where(Y[..., None] < hor, t, 0)
    return A * (1 - t) + mix(np.array(skugga), np.array(ljust), l) * t
def tona(stopp, y=Y):      # en lodrät toning: [(läge, färg)]
    p = [a for a, _ in stopp]; return np.stack([np.interp(y, p, [c[i] for _, c in stopp]) for i in range(3)], -1)
def sken(A, x, y, farg, r, styrka=1., pot=2.): return A + np.array(farg) * (styrka * np.exp(-(ring(x, y) / r) ** pot))[..., None]
def skiva(A, x, y, r, farg, mjuk=.004): return mix(A, np.array(farg), sstep(r + mjuk, r - mjuk, ring(x, y))[..., None])
def stjarnor(A, antal=500, fro=1, hor=1., styrka=1., stora=12):
    rng = np.random.default_rng(fro); S = np.zeros((H, B, 3), np.float32); x, y = rng.integers(0, B, antal), (rng.random(antal) * hor * H).astype(int); l = rng.gamma(1.1, .22, antal)[:, None]; f = np.where(rng.random((antal, 1)) < .3, V(1, .85, .65), V(.8, .9, 1.1)); np.add.at(S, (y, x), l * f * 3); S = gaussian_filter(S, (.7, .7, 0)) * 2.2
    for i in range(stora): r = np.hypot(X * B - rng.random() * B, Y * H - rng.random() * hor * H)[..., None]; S += f[i] * (np.exp(-(r / 1.7) ** 2) * 1.4 + np.exp(-r / 5) * .16) * rng.uniform(.4, 1)
    return A + S * styrka

# ---------------- bilden sätts ihop ----------------
def dis(b, farg, langd, start=0., mest=1., hojd=None, bort=4000.):      # dis efter avstånd: b = det som ta() gav, langd = så långt att två tredjedelar syns
    c, a, z = b; k = mest * (1 - np.exp(-np.maximum(z - start, 0) / langd)); k = np.where(z > bort, 0, k); k = gaussian_filter(maximum_filter(k, (3, 3, 1)), (.6, .6, 0))      # avståndet är taggigt mellan löven
    if hojd is not None: k = k * hojd
    return c * (1 - k) + np.asarray(farg) * k * a, a, z
def over(A, b, k=1.): c, a = b[0], b[1]; return A * (1 - a * k) + c * k
def stralar(x, y, antal=26, fro=1, langd=1.3, mjuk=.5, riktning=None, vid=6.3):      # ljusstrålar från en punkt, 0-1
    v = np.arctan2(Y - y, (X - x) * ASP); r = ring(x, y); rng = np.random.default_rng(fro); s = np.zeros_like(X)
    for k in range(4): f = round(antal * (.4 + .5 * k)); s += np.sin(v * f + rng.uniform(0, 6.3) + np.sin(v * round(f * .37) + k) * 1.7) * .6 ** k      # hela tal, annars syns en skarv rakt åt vänster
    s = sstep(-mjuk, 1.9, s) * np.exp(-r / langd) * sstep(.02, .30, r)
    if riktning is not None: s = s * sstep(vid / 2, vid / 2 * .35, np.abs((v - riktning + math.pi) % (2 * math.pi) - math.pi))
    return s[..., None]
def ovanljus(fro=1, antal=9, lut=.25, spets=(.5, -.6), styrka=1., ned=1.1):      # ljusstrålar från ytan ner i vattnet, 0-1
    v = np.arctan2((X - spets[0]) * ASP, Y - spets[1]) + lut * 0; rng = np.random.default_rng(fro); s = np.zeros_like(X)
    for k in range(4): f = antal * (1 + .8 * k); s += np.sin(v * f * 2.2 + rng.uniform(0, 6.3)) * .7 ** k * (.6 + .4 * math.sin(k * 2))
    return (sstep(.1, 1.7, s) * np.exp(-np.maximum(Y, 0) * ned) * styrka)[..., None]
def bland(A, styrka=.25, granser=(.8, 2.), s=(6, 22, 60)):      # det ljusaste bländar
    L_ = A * sstep(granser[0], granser[1], A.max(-1))[..., None]; q = [np.stack([np.asarray(Image.fromarray(gaussian_filter(L_[::2, ::2, i].astype(np.float32), k / 2)).resize((A.shape[1], A.shape[0]), Image.BILINEAR)) for i in range(3)], -1) for k in s]; return A + sum(q) / len(q) * styrka
def ton(A, ljus=1., kontrast=1.06, matt=1.08, kant=.18, varm=(1, 1, 1)):      # linjärt ljus till en färdig bild: filmkurva, mättnad och lite mörkare hörn
    A = np.maximum(A * ljus * np.array(varm), 0); A = np.where(A < .55, A, .55 + (1 - np.exp(-(A - .55) / .55)) * .45); G = srgb(A); g = (G @ V(.3, .59, .11))[..., None]; G = g + (G - g) * matt; G = .5 + (G - .5) * kontrast
    if kant and G.shape[:2] == (H, B): G = G * (1 - kant * sstep(.45, 1.15, ring(.5, .5))[..., None])
    return np.clip(G, 0, 1)
def spara(G, scen_, del_='bak', q=82, alfa=None, storlek=None):
    os.makedirs(f'{UT}/{scen_}', exist_ok=True); p = f'{UT}/{scen_}/{del_}.webp'
    if alfa is not None: G = np.concatenate([G, alfa if alfa.ndim == 3 else alfa[..., None]], 2)
    im = Image.fromarray((np.clip(G, 0, 1) * 255 + np.random.default_rng(1).random(G.shape[:2] + (1,)) * .9).astype(np.uint8)); im = im.resize(storlek, Image.LANCZOS) if storlek else im; im.save(p, quality=q, method=6, alpha_quality=85); print('KLAR', scen_, del_, im.size, os.path.getsize(p) // 1024, 'kB', flush=True)
def skild(b, **k):      # ett lager med genomskinlig bakgrund: färgen utan täckning, tonad
    c, a = b[0], b[1]; F = c / np.maximum(a, 1e-3); s = gaussian_filter(a, (3, 3, 0)); F = np.where(a > .02, F, gaussian_filter(c, (3, 3, 0)) / np.maximum(s, 1e-3)); return ton(F, kant=0, **k), a

# ---------------- moln, damm och skydrag (rok.c) ----------------
_rok = None
def rok(sort, form_, kam, solen, nara=.5, langt=60., steg=150, slag=.12, himmel=(.35, 2.), b=B, h=H):      # ger (genomsikt, solens ljus, himlens ljus, avstånd). kam = (x, y, z, lutning, halva synfältet, flytt)
    global _rok
    import ctypes, subprocess
    if _rok is None: so = f'{TMP}/rok-{os.getpid()}.so'; os.makedirs(TMP, exist_ok=True); subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-shared', '-fPIC', os.path.join(HAR, 'rok.c'), '-o', so, '-lm'], check=True); _rok = ctypes.CDLL(so)
    k = 2 if SNABB else 1; f = lambda x: np.asarray(x, np.float32).ctypes.data_as(ctypes.POINTER(ctypes.c_float)); d = np.array(solen, float); d /= np.linalg.norm(d); ut = np.zeros((h // k, b // k, 4), np.float32); F, K, S = np.zeros(12, np.float32), np.array(kam, np.float32), d.astype(np.float32); F[:len(form_)] = form_; F_ = ctypes.c_float
    _rok.rok(sort, f(F), f(K), f(S), b // k, h // k, F_(nara), F_(langt), steg, F_(slag), F_(himmel[0]), F_(himmel[1]), f(ut)); ut = np.stack([np.asarray(Image.fromarray(ut[..., i]).resize((b, h), Image.BICUBIC)) for i in range(4)], -1) if k > 1 else ut
    return [gaussian_filter(ut[..., i], .6)[..., None] for i in range(4)]

# ---------------- berg och klippor ----------------
def asar(form_, celler, fro, okt=8, vrid=.35, skarp=2.):      # bergskammar: brus där nollan blir en vass kam, och små kammar bara på de stora. 0-1
    n, m = form_; w1, w2 = brus(form_, celler, fro + 50, 4) - .5, brus(form_, celler, fro + 51, 4) - .5; yy, xx = np.mgrid[0:n, 0:m].astype(np.float32); h = np.zeros(form_); a, vikt, tot = 1., np.ones(form_), 0
    for o in range(okt):
        c = (celler[0] * 2 ** o, celler[1] * 2 ** o)
        if max(c[0] * 2 / n, c[1] * 2 / m) > 1: break
        b = brus(form_, c, fro + o, 1); b = map_coordinates(b, [yy + w1 * n / celler[0] * vrid, xx + w2 * m / celler[1] * vrid], order=1, mode='reflect'); b = (b - b.min()) / (b.max() - b.min()); q = (1 - np.abs(2 * b - 1)) ** skarp; h += q * a * vikt; tot += a; vikt = np.clip(q * 1.6, 0, 1); a *= .5
    return h / tot * 1.35
def fjall(x, y, h, mat_farg, namn='berg', grov=.95):      # ett berg av ett rutnät: x, y, h är lika stora fält och mat_farg(h, brant, n) ger färgen
    dzy, dzx = np.gradient(h); dx, dy = np.gradient(x, axis=1), np.gradient(y, axis=0); sx, sy = dzx / np.maximum(np.abs(dx), 1e-6), dzy / np.maximum(np.abs(dy), 1e-6); up = 1 / np.sqrt(1 + sx * sx + sy * sy); F = mat_farg(h, up, brus(h.shape, (30, 50), 77, 5)); n, m = h.shape; u, v = np.meshgrid(np.linspace(0, 1, m), np.linspace(0, 1, n)); return natform(namn, np.stack([x, y, h], -1).reshape(-1, 3), rutnat(n, m), bild_mat(namn, F[::-1], grov), np.stack([u, v], -1).reshape(-1, 2))
def klippa(x, y, rad, hojd, mat, fro=1, topp=.86, fot=1.9, fothojd=.38, platt=.6, n=170, m=260):      # en ensam klippa med platt topp, lodräta sidor och en brant av rasmassor nedanför
    w = np.linspace(0, 2 * math.pi, m); rng = np.random.default_rng(fro); plan = 1 + .22 * np.cos(2 * w + rng.uniform(0, 6)) + .12 * np.cos(3 * w + rng.uniform(0, 6)); v = np.linspace(0, 1, n)[:, None]; spr = brus((n, m), (2.5, 22), fro + 3, 5) - .5; lag_ = brus((n, m), (26, 2), fro + 4, 4) - .5; spr[:, -1] = spr[:, 0]; lag_[:, -1] = lag_[:, 0]
    vagg = v > fothojd; k = np.where(vagg, 1 - (1 - topp) * (v - fothojd) / (1 - fothojd), fot - (fot - 1.06) * (v / fothojd) ** .75); r = rad * k * plan[None] * (1 + spr * np.where(vagg, .34, .16) + lag_ * np.where(vagg, .10, .02)); r[-14:] *= np.linspace(1, 0, 14)[:, None]; z = np.minimum(v * 1.06, 1) * hojd + (brus((n, m), (2, 5), fro + 6, 4) - .5) * hojd * .10 * (v > .9)
    o = natform('klippa', np.stack([r * np.cos(w)[None], r * np.sin(w)[None] * platt, np.broadcast_to(z, (n, m))], -1).reshape(-1, 3), rutnat(n, m), mat); o.location = (x, y, 0); return o
