"""Bygger djur av mjuka rör, paddlar, ögon och tänder i Blender (pip-paketet bpy, utan fönster) och fotograferar dem från sidan med genomskinlig bakgrund.

x = framåt (åt höger i bilden), y = bort från kameran, z = uppåt. Färgen räknas ut för varje punkt i nätet (så att mönster följer kroppen), hudens fjäll och skrynklor ligger i materialet.
En färg f är (rygg, sida, buk) som hos fiskarna. Alla formerna (ammonit, fisködla, trilobit ...) står i former3d.py och landdjuren i dinosaurier.py."""
import math, os
import bpy
import numpy as np
from scipy.interpolate import PchipInterpolator, CubicSpline
from scipy.ndimage import map_coordinates
A = np.asarray
_mat = {}; OGON = []; LAGE = dict(fena=0)      # OGON = ögonens platser. LAGE['fena'] = 1: det som byggs hör inte till kroppen (sagofiskar och bossar, se foto)


def rensa():
    bpy.ops.wm.read_factory_settings(use_empty=True); _mat.clear(); OGON.clear(); LAGE['fena'] = 0
def lin(c):      # '#rrggbb' -> linjär färg
    if isinstance(c, str): c = c.lstrip('#'); c = [int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]; c = A(c, float); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    return A(c, float)
def mix(a, b, k): a, b = lin(a), lin(b); k = A(k, float)[..., None] if np.ndim(k) else k; return a * (1 - k) + b * k
def trappa(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def norm(v): v = A(v, float); return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
_g = {}
def brus(P, skala, fro=1):
    """mjukt brus -1 till 1 i rummet"""
    if fro not in _g: _g[fro] = np.random.default_rng(fro).standard_normal((32, 32, 32))
    q = (A(P) / skala + fro * 3.7) % 31; return np.clip(map_coordinates(_g[fro], q.reshape(-1, 3).T, order=1, mode='grid-wrap').reshape(P.shape[:-1]) * .9, -1.4, 1.4)
def molnbrus(P, skala, fro=1): return (brus(P, skala, fro) + .5 * brus(P, skala / 2.1, fro + 1) + .25 * brus(P, skala / 4.3, fro + 2)) / 1.5


def hud(namn='hud', fjall=0, blank=.35, knottra=.12, skala=90, genom=0, coat=.25, metall=0, glod=0, glas=0):
    """fjall = hur djupa fjällen är, skala = hur små, knottra = skrynklor, blank = strävhet (0 spegel, 1 matt), genom = genomskinligt kött,
    glod = färgen lyser (färgens fjärde tal är hur starkt), glas = genomskinligt som bärnsten"""
    n = f'{namn}{fjall}{blank}{knottra}{skala}{genom}{coat}{metall}{glod}{glas}'
    if n in _mat: return _mat[n]
    m = bpy.data.materials.new(n); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; c = N.new('ShaderNodeAttribute'); c.attribute_name = 'farg'; tc = N.new('ShaderNodeTexCoord')
    no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = skala * .35; no.inputs['Detail'].default_value = 6; L.new(tc.outputs['Object'], no.inputs['Vector'])
    mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .3; mr.inputs[2].default_value = .7; mr.inputs[3].default_value = .74; mr.inputs[4].default_value = 1.18; L.new(no.outputs['Fac'], mr.inputs['Value'])
    mm = N.new('ShaderNodeVectorMath'); mm.operation = 'SCALE'; L.new(c.outputs['Color'], mm.inputs[0]); L.new(mr.outputs['Result'], mm.inputs['Scale']); fr = mm.outputs[0]
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = knottra; bump.inputs['Distance'].default_value = .02; L.new(no.outputs['Fac'], bump.inputs['Height']); ut = bump
    if fjall:
        v = N.new('ShaderNodeTexVoronoi'); v.feature = 'F1'; v.inputs['Scale'].default_value = skala; L.new(tc.outputs['Object'], v.inputs['Vector']); b2 = N.new('ShaderNodeBump'); b2.invert = True; b2.inputs['Strength'].default_value = fjall; b2.inputs['Distance'].default_value = .012; L.new(v.outputs['Distance'], b2.inputs['Height']); L.new(bump.outputs[0], b2.inputs['Normal']); ut = b2
        m2 = N.new('ShaderNodeMapRange'); m2.inputs[1].default_value = .25; m2.inputs[2].default_value = .75; m2.inputs[3].default_value = 1.08; m2.inputs[4].default_value = 1 - .5 * min(1, fjall); L.new(v.outputs['Distance'], m2.inputs['Value']); s2 = N.new('ShaderNodeVectorMath'); s2.operation = 'SCALE'; L.new(fr, s2.inputs[0]); L.new(m2.outputs['Result'], s2.inputs['Scale']); fr = s2.outputs[0]
    L.new(fr, b.inputs['Base Color']); L.new(ut.outputs[0], b.inputs['Normal']); b.inputs['Roughness'].default_value = blank; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .2; b.inputs['Metallic'].default_value = metall
    if genom: b.inputs['Subsurface Weight'].default_value = genom; b.inputs['Subsurface Radius'].default_value = (.06, .03, .02)
    if glod: mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = glod; L.new(c.outputs['Alpha'], mu.inputs[0]); L.new(c.outputs['Color'], b.inputs['Emission Color']); L.new(mu.outputs[0], b.inputs['Emission Strength'])
    if glas: b.inputs['Transmission Weight'].default_value = glas; b.inputs['IOR'].default_value = 1.32
    _mat[n] = m; return m


def nat(V, C, mat, sluten=True, namn='n'):
    """rutnät av punkter V (N, M, 3) med färger C -> ett mjukt objekt. sluten = varvet går ihop"""
    N, M = V.shape[:2]; i = np.arange(N * M).reshape(N, M); j = np.roll(i, -1, 1) if sluten else i[:, 1:]; a = i if sluten else i[:, :-1]
    q = np.stack([a[:-1], j[:-1], j[1:], a[1:]], -1).reshape(-1, 4); me = bpy.data.meshes.new(namn); me.vertices.add(N * M); me.vertices.foreach_set('co', V.reshape(-1).astype(np.float32)); me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.reshape(-1).astype(np.int32)); me.polygons.add(len(q)); me.polygons.foreach_set('loop_start', np.arange(0, q.size, 4, dtype=np.int32)); me.polygons.foreach_set('use_smooth', np.ones(len(q), bool)); me.update(calc_edges=True)
    at = me.color_attributes.new('farg', 'FLOAT_COLOR', 'POINT'); C = A(C, float); k = C.shape[-1]; c = np.zeros((N * M, 4), np.float32); c[:, :k] = np.clip(np.broadcast_to(C, (N, M, k)).reshape(-1, k), 0, 1); at.data.foreach_set('color', c.reshape(-1)); o = bpy.data.objects.new(namn, me); o.data.materials.append(mat); o['fena'] = LAGE['fena']; bpy.context.collection.objects.link(o); return o


def motfarg(f, monster=None, kant=(-.62, .05, .75)):
    """mörk rygg, ljus buk. monster(P, t, s, sida) -> [(färg, styrka)] ovanpå"""
    f = [lin(x) for x in f]
    def g(P, t, s, w):
        x = s + .12 * brus(P, .12, 5); c = f[2] + (f[1] - f[2]) * trappa(kant[0], kant[1], x)[..., None]; c = c + (f[0] - c) * trappa(kant[1] + .1, kant[2] + .15, x)[..., None]
        for q in (monster(P, t, s, w) if monster else ()): c = c + (lin(q[0]) - c) * np.clip(q[1], 0, 1)[..., None]
        return c
    return g
def flat(c, glod=0): c = np.r_[lin(c), glod]; return lambda P, t, s, w: np.broadcast_to(c, (*P.shape[:-1], 4))
def lys(c, g): return np.concatenate([c, np.broadcast_to(g, c.shape[:-1])[..., None]], -1)      # färg och hur starkt den lyser
class fena:      # with fena(): ... allt som byggs är fena, horn, eld eller annat som sticker ut
    def __enter__(self): self.f = LAGE['fena']; LAGE['fena'] = 1
    def __exit__(self, *a): LAGE['fena'] = self.f


def ror(P, R, farg, mat=None, upp=(0, 0, 1), n=160, m=56, rund=(1, 1), exp=2.0, namn='r', form=None, tat=None):
    """ett mjukt rör. P = punkterna längs mitten, R = för varje punkt (bredd, upp, ner) eller en radie. rund = hur mycket ändarna rundas av. form(t, a) -> extra radie (knölar, revben)"""
    P = A(P, float); R = A([(r, r, r) if np.ndim(r) == 0 else r for r in R], float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; d /= d[-1]; q = np.linspace(0, 1, n) if tat is None else tat
    p = (CubicSpline(d, P) if len(P) > 2 else (lambda t: P[0] + (P[1] - P[0]) * t[:, None]))(q); r = PchipInterpolator(d, R)(q) if len(P) > 2 else R[0] + (R[1] - R[0]) * q[:, None]; t = q
    T = norm(np.gradient(p, axis=0)); K = 9; th = np.linspace(0, math.pi / 2, K, endpoint=False)
    for ande in (0, 1):
        if rund[ande]:
            i = -ande; r0 = r[i]; k = r0.mean() * rund[ande]; s = np.sin(th)[:, None]; c = np.cos(th)[:, None]; cap = p[i] + (1 if ande else -1) * T[i] * k * c; rc = r0 * np.maximum(s, .02); tc = np.full(K, float(ande))
            if ande: p, r, t, T = np.r_[p, cap[::-1]], np.r_[r, rc[::-1]], np.r_[t, tc], np.r_[T, np.repeat(T[-1:], K, 0)]
            else: p, r, t, T = np.r_[cap, p], np.r_[rc, r], np.r_[tc, t], np.r_[np.repeat(T[:1], K, 0), T]
    U = A(upp, float); U = np.broadcast_to(U, p.shape) if U.ndim == 1 else np.stack([np.interp(t, d, U[:, k]) for k in range(3)], 1); U = norm(U - (U * T).sum(1, keepdims=True) * T); S = np.cross(T, U)
    a = np.linspace(0, 2 * math.pi, m, endpoint=False); ca, sa = np.cos(a), np.sin(a); e = 2 / exp; ca2, sa2 = np.sign(ca) * abs(ca) ** e, np.sign(sa) * abs(sa) ** e; h = np.where(sa > 0, r[:, 1:2], r[:, 2:3]); g = 1 + (form(t[:, None], a[None]) if form else 0)
    V = p[:, None] + S[:, None] * (r[:, :1] * ca2 * g)[..., None] + U[:, None] * (h * sa2 * g)[..., None]; TT = np.broadcast_to(t[:, None], V.shape[:2]); return nat(V, farg(V, TT, np.broadcast_to(sa, V.shape[:2]), np.broadcast_to(ca, V.shape[:2])), mat or hud(), namn=namn)


def paddel(rot, rikt, l, kord, farg, mat=None, normal=(0, 0, 1), svep=.35, tjock=.12, profil=None, bak=(-1, 0, 0), n=70, sned=0):
    """fena eller simfot: från rot i riktningen rikt, svept bakåt. kord = bredden, normal = plattans normal, profil = [(t, bredd 0-1)]"""
    rikt, normal, bak = norm(rikt), norm(normal), norm(bak); pr = profil or [(0, .62), (.18, .92), (.42, 1), (.7, .72), (.9, .36), (1, .12)]; t = np.linspace(0, 1, 12); P = A(rot) + rikt * (l * t)[:, None] + bak * (l * svep * t ** 1.8)[:, None] + normal * (sned * l * t ** 2)[:, None]
    b = PchipInterpolator(*zip(*pr))(t) * kord / 2
    with fena(): return ror(P, [(q, q * tjock * 2 * (1 - .4 * u), q * tjock * 2 * (1 - .4 * u)) for q, u in zip(b, t)], farg, mat, upp=normal, n=n, m=32, rund=(.2, .8))


def kula(p, r, farg, mat=None, n=28, m=40, skal=(1, 1, 1)):
    th = np.linspace(.001, math.pi - .001, n); a = np.linspace(0, 2 * math.pi, m, endpoint=False); N = np.stack([np.sin(th)[:, None] * np.cos(a), np.sin(th)[:, None] * np.sin(a), np.broadcast_to(np.cos(th)[:, None], (n, m))], -1); V = A(p) + N * r * A(skal); c = farg(N) if callable(farg) else np.broadcast_to(lin(farg), V.shape); return nat(V, c, mat or hud(), namn='k')
def oga(p, r, iris=('#f0c860', '#a86a1c', '#2a1606'), blick=(0, -1, .1), pupill=.46, slits=0, ring=None):
    """ett blankt öga som tittar mot kameran"""
    OGON.append(A(p, float))
    b = norm(blick); h = norm(np.cross(b, (0, 0, 1))); v = np.cross(h, b); I = [lin(c) for c in iris]
    def f(N):
        x, y, z = N @ h, N @ v, N @ b; d = np.hypot(x * (3.2 if slits else 1), y); d = np.where(z > 0, d, 2); full = np.hypot(x, y); c = I[2] + (I[1] - I[2]) * (1 - trappa(.62, .86, full))[..., None]; c = c + (I[0] - c) * (1 - trappa(.45, .75, full))[..., None] * .8; c = c * trappa(pupill - .05, pupill + .05, d)[..., None]; return np.where((z > 0)[..., None], c, I[2] * .3)
    kula(A(p), r, f, hud('oga', blank=.04, knottra=0, coat=1)); g = A(p) + b * r * .93 + v * r * .36 - h * r * .3 * 0 + A((-.28, 0, 0)) * r; kula(g, r * .13, '#ffffff', _lys())
    if ring is not None: ror([A(p) - b * r * .15, A(p) + b * r * .12], [r * 1.42, r * 1.12], flat(ring), rund=(0, 0), upp=v, n=4)
def _lys(farg=(1, 1, 1), st=1.2):
    n = f'lys{farg}{st}'
    if n not in _mat: m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (*farg, 1); b.inputs['Emission Strength'].default_value = st; b.inputs['Base Color'].default_value = (*farg, 1); _mat[n] = m
    return _mat[n]
def kon(p, rikt, l, r, farg='#f4ecd4', mat=None, boj=(0, 0, 0), m=10):
    p = A(p, float); d = norm(rikt)
    with fena(): return ror([p, p + d * l * .5 + A(boj) * l * .3, p + d * l + A(boj) * l], [r, r * .62, r * .04], farg if callable(farg) else flat(farg), mat or hud('tand', blank=.3, knottra=.03), upp=(.13, .97, .2), n=9, m=m, rund=(0, .2))
def tandrad(a, b, n, l, ned=True, y=0, r=None, farg='#f4ecd4', lut=0, fro=1, boj=None):
    """tänder längs en linje från a till b (x, z), på båda sidor om y"""
    R = np.random.default_rng(fro)
    for i in range(n):
        q = i / max(1, n - 1); x, z = a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q; yy = y(q) if callable(y) else y; h = l * R.uniform(.7, 1.15) * (1 - .3 * q)
        for s in ((-1, 1) if yy else (1,)): kon((x, s * yy, z), (lut, s * .12, -1 if ned else 1), h, r or l * .22, farg)
def ben(P, R, farg, fot=0, tar=4, tl=.05, mat=None, klo='#3a3226', uppat=(0, 0, 1)):
    """ett ben genom punkterna P med radierna R, och en fot med tår framåt. fot = fotens bredd"""
    ror(P, R, farg, mat, upp=(1, .1, .2), n=60, m=28, rund=(.5, .6)); e = A(P[-1], float)
    for i in range(tar if fot else 0):
        a = (i / max(1, tar - 1) - .5) * 1.5; d = norm((math.cos(a), math.sin(a), -.12)); q = e + d * tl; ror([e, e + d * tl * .55, q], [R[-1] * .55, R[-1] * .5, R[-1] * .34], farg, mat, n=20, m=14); kon(q, d, tl * .42, R[-1] * .24, klo)


# ---------------- fotot ----------------
def ljus_(tak=1.0):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.80, .88, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .62 * tak
    for namn, plats, st, storlek, farg in (('nyckel', (.9, -2.4, 3.2), 95, 1.6, (1, .96, .88)), ('fyll', (-2.5, -2.6, .3), 26, 3, (.80, .90, 1)), ('kant', (-.6, 2.6, 2.4), 60, 1.5, (.92, .97, 1))):
        l = bpy.data.lights.new(namn, 'AREA'); l.energy = st; l.size = storlek; l.color = farg; o = bpy.data.objects.new(namn, l); bpy.context.collection.objects.link(o); o.location = plats; import mathutils; o.rotation_euler = (mathutils.Vector((0, 0, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler()


def foto(fil, bredd=1200, hojd=8, vrid=0, prover=40, marg=.012, normera=True, hog=None, max_hojd=None, saga=False, ljus=1.0):
    """fotar allt i scenen. hojd = grader uppifrån, vrid = grader runt (plus = lite framifrån). Bilden beskärs runt djuret.
    saga = allt som inte är kropp blir en aning genomskinligt, för kampen i spelet gör en rund kropp av det täckande och fenor av resten"""
    import mathutils; sc = bpy.context.scene; ob = [o for o in sc.objects if o.type == 'MESH']; h, v = math.radians(hojd), math.radians(vrid); fram = A([math.sin(-v) * math.cos(h), math.cos(v) * math.cos(h), -math.sin(h)]); hoger = norm(np.cross(fram, (0, 0, 1))) if hojd < 89.5 else A([1., 0, 0]); upp = np.cross(hoger, fram)
    V = []
    for o in ob: c = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', c); V.append(c.reshape(-1, 3))
    V = np.concatenate(V)
    if normera:      # alla djur blir lika stora i scenen, så att ljuset faller likadant
        lo, hi = V.min(0), V.max(0); k = 2 / max(hi - lo); mitt = (lo + hi) / 2
        for o in ob: c = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', c); o.data.vertices.foreach_set('co', ((c.reshape(-1, 3) - mitt) * k).reshape(-1).astype(np.float32)); o.data.update()
        V = (V - mitt) * k; OGON[:] = [(p - mitt) * k for p in OGON]
    ljus_(ljus); x, y = V @ hoger, V @ upp; w, hh = np.ptp(x) * (1 + 2 * marg), np.ptp(y) + np.ptp(x) * 2 * marg; cam = bpy.data.cameras.new('k'); cam.type = 'ORTHO'; cam.ortho_scale = max(w, hh); o = bpy.data.objects.new('k', cam); bpy.context.collection.objects.link(o); sc.camera = o; mx, my = (x.max() + x.min()) / 2, (y.max() + y.min()) / 2; o.location = hoger * mx + upp * my - fram * 12
    o.rotation_euler = mathutils.Matrix([list(hoger), list(upp), list(-fram)]).transposed().to_euler(); W, H = (bredd, max(2, round(bredd * hh / w))) if w >= hh else (max(2, round(bredd * w / hh)), bredd); sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.resolution_percentage = 100
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = prover; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .03; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.compression = 10; sc.render.filepath = fil; sc.render.use_persistent_data = False
    fd = os.dup(1); nul = os.open(os.devnull, os.O_WRONLY); os.dup2(nul, 1)
    try: bpy.ops.render.render(write_still=True)
    finally: os.dup2(fd, 1); os.close(fd); os.close(nul)
    till = lambda P: np.stack([((P @ hoger) - mx) / w * W + W / 2, H / 2 - ((P @ upp) - my) / hh * H], -1)
    if saga:
        import cv2; from PIL import Image; mask = np.zeros((H, W), np.uint8)
        for o in ob:
            if not o.get('fena'): c = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', c); q = till(c.reshape(-1, 3)); i = np.empty(len(o.data.loops), np.int32); o.data.loops.foreach_get('vertex_index', i); [cv2.fillConvexPoly(mask, r, 255) for r in np.round(q[i.reshape(-1, 4)]).astype(np.int32)]
        im = np.array(Image.open(fil)); mask = cv2.dilate(mask, np.ones((3, 3), np.uint8)); im[..., 3] = np.where(mask > 0, im[..., 3], np.minimum(im[..., 3], 240)); Image.fromarray(im).save(fil, compress_level=1)
    nara = min(OGON, key=lambda p: p @ fram) if OGON else None; return W, H, None if nara is None else [round(float(v), 3) for v in till(nara) / (W, H)]
