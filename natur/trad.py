# Bygger träd, buskar, vass, gräs och stenar i Blender (bara former och material). Används av rita_natur.py.
# Allt är i meter. Ett träd = rör (stam och grenar) + tusentals exemplar av en liten kvist med barr eller blad.
import bpy, math, random
import numpy as np
from mathutils import Vector, Quaternion, Matrix

UPP = Vector((0, 0, 1))
def lerp(a, b, k): return a + (b - a) * k
def klamp(x, a=0., b=1.): return max(a, min(b, x))

# ---------------- material ----------------
def material(namn, bygg):
    m = bpy.data.materials.new(namn); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear(); ut = n.new('ShaderNodeOutputMaterial'); bygg(n, l, ut); return m

def ramp(n, l, fac, stopp):
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(stopp): e.new(.5)
    for k, (p, c) in enumerate(stopp): e[k].position = p; e[k].color = (*c, 1)
    l.new(fac, r.inputs[0]); return r.outputs[0]

def bladmat(namn, farger, genom=.35, blank=.25, genomfarg=None):
    """blad och barr: diffust + genomlysning, färgen varierar per kvist och per blad"""
    def b(n, l, ut):
        info, geo = n.new('ShaderNodeObjectInfo'), n.new('ShaderNodeNewGeometry')
        mx = n.new('ShaderNodeMath'); mx.operation = 'MULTIPLY_ADD'; l.new(info.outputs['Random'], mx.inputs[0]); mx.inputs[1].default_value = .65
        m2 = n.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; l.new(geo.outputs['Random Per Island'], m2.inputs[0]); m2.inputs[1].default_value = .35; l.new(m2.outputs[0], mx.inputs[2])
        f = ramp(n, l, mx.outputs[0], farger)
        d, t, g, a, c = [n.new(x) for x in ('ShaderNodeBsdfDiffuse', 'ShaderNodeBsdfTranslucent', 'ShaderNodeBsdfGlossy', 'ShaderNodeMixShader', 'ShaderNodeMixShader')]
        l.new(f, d.inputs[0]); hs = n.new('ShaderNodeHueSaturation'); l.new(f, hs.inputs['Color']); hs.inputs['Saturation'].default_value = 1.15; hs.inputs['Value'].default_value = 1.25; hs.inputs['Hue'].default_value = .485
        l.new(hs.outputs[0], t.inputs[0]); g.inputs['Roughness'].default_value = .75; g.inputs[0].default_value = (1, 1, 1, 1)
        a.inputs[0].default_value = genom; l.new(d.outputs[0], a.inputs[1]); l.new(t.outputs[0], a.inputs[2])
        fr = n.new('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.35; mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; l.new(fr.outputs[0], mu.inputs[0]); mu.inputs[1].default_value = blank
        l.new(mu.outputs[0], c.inputs[0]); l.new(a.outputs[0], c.inputs[1]); l.new(g.outputs[0], c.inputs[2]); l.new(c.outputs[0], ut.inputs[0])
    return material(namn, b)

def barkmat(namn, sort):
    def b(n, l, ut):
        tc, mp, no, d = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeMapping'), n.new('ShaderNodeTexNoise'), n.new('ShaderNodeBsdfDiffuse')
        l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], no.inputs['Vector']); no.inputs['Detail'].default_value = 8; no.inputs['Roughness'].default_value = .68
        if sort == 'bjork':
            mp.inputs['Scale'].default_value = (3.2, 3.2, 9); no.inputs['Scale'].default_value = 1.7
            f = ramp(n, l, no.outputs[0], [(0, (.02, .018, .016)), (.37, (.045, .04, .035)), (.43, (.42, .39, .35)), (.55, (.66, .63, .58)), (1, (.78, .76, .72))])
            # nere vid roten är barken mörk och sprucken
            z = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'], z.inputs[0]); ma = n.new('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'; l.new(no.outputs[0], ma.inputs[0]); ma.inputs[1].default_value = -4; l.new(z.outputs[2], ma.inputs[2])
            k = ramp(n, l, ma.outputs[0], [(0, (1, 1, 1)), (.02, (.85, .85, .85)), (.6, (0, 0, 0))]); mi = n.new('ShaderNodeMix'); mi.data_type = 'RGBA'; l.new(k, mi.inputs[0]); l.new(f, mi.inputs[6]); mi.inputs[7].default_value = (.06, .045, .036, 1)
            at = n.new('ShaderNodeAttribute'); at.attribute_name = 'tjock'; m2 = n.new('ShaderNodeMix'); m2.data_type = 'RGBA'; k2 = ramp(n, l, at.outputs['Fac'], [(.45, (0, 0, 0)), (.55, (1, 1, 1))]); l.new(k2, m2.inputs[0]); m2.inputs[6].default_value = (.07, .045, .035, 1); l.new(mi.outputs[2], m2.inputs[7]); f = m2.outputs[2]
        elif sort == 'tall':
            mp.inputs['Scale'].default_value = (9, 9, 2.4); no.inputs['Scale'].default_value = 1.5
            z = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'], z.inputs[0])
            ma = n.new('ShaderNodeMath'); ma.operation = 'MULTIPLY'; l.new(z.outputs[2], ma.inputs[0]); ma.inputs[1].default_value = 1 / 20
            mork = ramp(n, l, no.outputs[0], [(.3, (.045, .032, .026)), (.5, (.17, .12, .095)), (.7, (.30, .22, .18))])
            rod = ramp(n, l, no.outputs[0], [(.3, (.16, .06, .025)), (.5, (.42, .19, .08)), (.7, (.58, .32, .16))])
            mi = n.new('ShaderNodeMix'); mi.data_type = 'RGBA'; k = ramp(n, l, ma.outputs[0], [(.22, (0, 0, 0)), (.5, (1, 1, 1))]); l.new(k, mi.inputs[0]); l.new(mork, mi.inputs[6]); l.new(rod, mi.inputs[7]); f = mi.outputs[2]
        else:
            mp.inputs['Scale'].default_value = (8, 8, 3); no.inputs['Scale'].default_value = 1.6
            f = ramp(n, l, no.outputs[0], [(.3, (.04, .034, .03)), (.5, (.13, .105, .085)), (.72, (.25, .22, .19))])
        l.new(f, d.inputs[0]); bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .7; bu.inputs['Distance'].default_value = .04; l.new(no.outputs[0], bu.inputs['Height']); l.new(bu.outputs[0], d.inputs['Normal'])
        l.new(d.outputs[0], ut.inputs[0])
    return material(namn, b)

# ---------------- former ----------------
class Ror:
    """alla stammar och grenar i ett träd som en enda mesh"""
    def __init__(s): s.v, s.f, s.t, s.n = [], [], [], 0
    def lagg(s, P, R, sidor=6, tjock=0.):
        P = np.array([tuple(p) for p in P]); m = len(P)
        T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
        ref = np.array([0, 0, 1.]) if abs(T[0][2]) < .9 else np.array([1., 0, 0])
        A = np.cross(T, ref); A /= np.linalg.norm(A, axis=1)[:, None] + 1e-9; B = np.cross(T, A)
        w = np.arange(sidor) / sidor * 2 * math.pi
        V = P[:, None] + (A[:, None] * np.cos(w)[None, :, None] + B[:, None] * np.sin(w)[None, :, None]) * np.array(R)[:, None, None]
        s.v.append(V.reshape(-1, 3)); s.t.append(np.full(m * sidor, tjock))
        i, j = np.meshgrid(np.arange(m - 1), np.arange(sidor), indexing='ij'); a = s.n + i * sidor + j; b = s.n + i * sidor + (j + 1) % sidor
        s.f.append(np.stack([a, b, b + sidor, a + sidor], -1).reshape(-1, 4)); s.n += m * sidor
    def objekt(s, namn, mat):
        me = bpy.data.meshes.new(namn); me.from_pydata(np.concatenate(s.v).tolist(), [], np.concatenate(s.f).tolist())
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); a = me.attributes.new('tjock', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.concatenate(s.t)); me.materials.append(mat)
        o = bpy.data.objects.new(namn, me); bpy.context.scene.collection.objects.link(o); return o

def ark(namn, bitar, mat):
    """bitar = lista av (punkter, ytor): många små blad i en mesh"""
    v, f, n = [], [], 0
    for p, y in bitar: v += [tuple(q) for q in p]; f += [tuple(n + i for i in t) for t in y]; n += len(p)
    me = bpy.data.meshes.new(namn); me.from_pydata(v, [], f); me.materials.append(mat); o = bpy.data.objects.new(namn, me); return o

def rikta(fram, upp=UPP, rull=0.):
    x = fram.normalized(); y = upp.cross(x); y = Vector((0, 1, 0)) if y.length < 1e-4 else y.normalized(); z = x.cross(y)
    q = Matrix((x, y, z)).transposed().to_quaternion(); return q @ Quaternion((1, 0, 0), rull) if rull else q

class Kvistar:
    """exemplar av en kvist: plats, riktning (kvisten går längs +x) och storlek"""
    def __init__(s): s.p, s.q, s.s = [], [], []
    def lagg(s, p, fram, skala, rull=0., upp=UPP): s.p.append(tuple(p)); s.q.append(tuple(rikta(fram, upp, rull))); s.s.append(skala)
    def objekt(s, namn, kvistar):
        """kvistar = lista av olika kvistobjekt, varje plats får en av dem"""
        ut = []
        for i, kv in enumerate(kvistar):
            val = [k for k in range(len(s.p)) if k % len(kvistar) == i]
            me = bpy.data.meshes.new(namn); me.from_pydata([s.p[k] for k in val], [], [])
            a = me.attributes.new('rot', 'QUATERNION', 'POINT'); a.data.foreach_set('value', np.array([s.q[k] for k in val], dtype=np.float32).ravel())
            a = me.attributes.new('skala', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.array([s.s[k] for k in val], dtype=np.float32))
            o = bpy.data.objects.new(namn, me); bpy.context.scene.collection.objects.link(o)
            g = bpy.data.node_groups.new('sprid', 'GeometryNodeTree'); g.interface.new_socket('G', in_out='INPUT', socket_type='NodeSocketGeometry'); g.interface.new_socket('G', in_out='OUTPUT', socket_type='NodeSocketGeometry')
            n, l = g.nodes, g.links; gi, go, io, oi, r, sk = [n.new(x) for x in ('NodeGroupInput', 'NodeGroupOutput', 'GeometryNodeInstanceOnPoints', 'GeometryNodeObjectInfo', 'GeometryNodeInputNamedAttribute', 'GeometryNodeInputNamedAttribute')]
            r.data_type = 'QUATERNION'; r.inputs[0].default_value = 'rot'; sk.data_type = 'FLOAT'; sk.inputs[0].default_value = 'skala'; oi.inputs['Object'].default_value = kv; oi.inputs['As Instance'].default_value = True
            l.new(gi.outputs[0], io.inputs['Points']); l.new(oi.outputs['Geometry'], io.inputs['Instance']); l.new(r.outputs['Attribute'], io.inputs['Rotation']); l.new(sk.outputs['Attribute'], io.inputs['Scale']); l.new(io.outputs[0], go.inputs[0])
            o.modifiers.new('sprid', 'NODES').node_group = g; ut.append(o)
        return ut

# ---------------- kvistarna ----------------
def barrkvist(namn, mat, R, langd=.3, barr=.022, antal=90, sidor=5, bredd=.0035, vinkel=50, tuva=False):
    bitar = []
    def skott(p0, d, L, n):
        for k in range(n):
            s = (k + .5) / n; p = p0 + d * (L * s); w = R.uniform(0, 6.283); v = math.radians(R.uniform(vinkel * .7, vinkel * 1.2))
            a = d.orthogonal().normalized(); a = Quaternion(d, w) @ a; r = (d * math.cos(v) + a * math.sin(v)).normalized(); b = r.cross(d).normalized() * bredd
            l = barr * R.uniform(.75, 1.15); bitar.append(([p - b, p + b, p + r * l], [(0, 1, 2)]))
        q = d.orthogonal().normalized() * .004; q2 = d.cross(q); bitar.append(([p0 - q, p0 + q, p0 + d * L], [(0, 1, 2)])); bitar.append(([p0 - q2, p0 + q2, p0 + d * L], [(0, 1, 2)]))
    X = Vector((1, 0, 0))
    skott(Vector((0, 0, 0)), X, langd, antal)
    for k in range(sidor):
        s = .12 + .72 * k / max(1, sidor - 1); sg = 1 if k % 2 else -1; v = math.radians(R.uniform(38, 58)); d = Vector((math.cos(v), sg * math.sin(v), R.uniform(-.25, .1))).normalized()
        L = langd * (.62 - .4 * s) * R.uniform(.8, 1.2); skott(X * (langd * s), d, L, int(antal * L / langd * .95))
    return ark(namn, bitar, mat)

def blad(p, d, upp, L, B):
    """ett blad: spetsig oval, vikt längs mitten"""
    s = d.cross(upp).normalized(); n = s.cross(d).normalized(); m = p + d * (L * .45)
    return [p, m + s * B * .5 + n * L * .10, p + d * L - n * L * .06, m - s * B * .5 + n * L * .10, p + d * (L * .78) + s * B * .27 + n * L * .03, p + d * (L * .78) - s * B * .27 + n * L * .03], [(0, 1, 4), (0, 4, 2), (0, 2, 5), (0, 5, 3)]

def bladkvist(namn, mat, R, langd=.45, antal=16, L=.05, B=.04, hang=0., spridning=1.):
    bitar = []; p = Vector((0, 0, 0)); d = Vector((1, 0, 0)); steg = langd / antal
    for k in range(antal):
        q = p + d * steg; w = Vector((0, .0016, 0)); bitar.append(([p - w, p + w, q], [(0, 1, 2)])); p = q
        sg = 1 if k % 2 else -1; r = (d * R.uniform(.2, .8) + Vector((0, sg * R.uniform(.5, 1) * spridning, R.uniform(-.5, .5) - hang))).normalized()
        u = Vector((R.uniform(-.5, .5), R.uniform(-.5, .5), 1)).normalized(); l = L * R.uniform(.7, 1.2); bitar.append(blad(p + r * L * .3, r, u, l, B / L * l))
    return ark(namn, bitar, mat)

# ---------------- träden ----------------
def boj(R, p0, d, L, n, vrid=.1, ned=0., upp=0.):
    """en slingrande gren: n steg, vrid = hur mycket den slingrar, ned/upp = böjs neråt i början, uppåt i slutet"""
    P = [p0.copy()]; d = d.normalized()
    for k in range(n):
        s = k / max(1, n - 1); d = (d + Vector((R.gauss(0, vrid), R.gauss(0, vrid), R.gauss(0, vrid) - ned * (1 - s) + upp * s))).normalized(); P.append(P[-1] + d * (L / n))
    return P
def pa(P, s):
    x = klamp(s) * (len(P) - 1); i = min(int(x), len(P) - 2); return P[i].lerp(P[i + 1], x - i), (P[i + 1] - P[i]).normalized()

def gran(R, H, bredd=.2, tat=1., nerifran=.05, mat=None):
    ror, kv = Ror(), Kvistar(); lut = Vector((R.gauss(0, .012), R.gauss(0, .012), 1))
    stam = [Vector((0, 0, 0)) + lut * (H * k / 14) + Vector((R.gauss(0, .02), R.gauss(0, .02), 0)) for k in range(15)]; ror.lagg(stam, [H * .0125 * (1 - k / 14) ** .8 + .012 for k in range(15)], 10, .5)
    z = H * nerifran; varv = 0
    while z < H * .985:
        h = z / H; prof = (1 - h) ** .92 * min(1, .72 + 1.6 * (h - nerifran)) ; n = round(R.uniform(5, 7) * tat); w0 = R.uniform(0, 6.28); hel = R.uniform(.84, 1.12)
        for k in range(n):
            w = w0 + k * 6.283 / n + R.gauss(0, .22); L = H * bredd * prof * hel * R.uniform(.72, 1.15) + .1
            if h < .2 and R.random() < .22: continue
            v = math.radians(lerp(-14, 52, h ** 1.7) + R.gauss(0, 6)); d = Vector((math.cos(w) * math.cos(v), math.sin(w) * math.cos(v), math.sin(v)))
            p0 = pa(stam, (z + R.uniform(-.12, .12) * .8) / H)[0]; m = max(4, int(L / .22)); P = boj(R, p0, d, L, m, .035, .055 * (1 - h) * 6 / m * 1.5, .10 * 6 / m * 1.4); ror.lagg(P, [lerp(.007 + L * .009, .004, i / m) for i in range(m + 1)], 5, .5)
            s = .10; sg = 1
            while s < 1:                                    # sidokvistar, hänger lite som på en riktig gran
                q, dd = pa(P, s); sg = -sg; l2 = (.36 * L * (1 - s) ** .75 + .16 * (1 - h ** 2)) * R.uniform(.7, 1.2); sida = dd.cross(UPP).normalized() * sg; r = (dd * .75 + sida * 1.0 + Vector((0, 0, -.42 - .3 * R.random()))).normalized()
                t = .06
                while t < l2: kv.lagg(q + r * t - UPP * (t * t * .25), (r + sida * R.uniform(-.5, .5) + dd * R.uniform(-.2, .6) - UPP * R.uniform(0, .45)).normalized(), R.uniform(.75, 1.15) * lerp(1, .38, h ** 2.4), R.gauss(0, .4)); t += .15
                s += .135 / L / tat
            for t in (.86, .97): q, dd = pa(P, t); kv.lagg(q, dd, 1.1 * lerp(1, .5, h ** 3), R.gauss(0, .4))
        z += lerp(.46, .26, h) * R.uniform(.8, 1.2) * H / 18
    for k in range(22): q = stam[-1] - UPP * (k * .085 - .12); w = k * 2.4; kv.lagg(q, Vector((math.cos(w) * .5, math.sin(w) * .5, .5 if k > 2 else 3)), .34 + .018 * k if k > 2 else .95)
    return ror, kv

def tall(R, H, krona=.45, bredd=.17, glest=1.):
    ror, kv = Ror(), Kvistar(); x = y = 0.; stam = []; vx, vy = R.gauss(0, .05), R.gauss(0, .05)
    for k in range(19): stam.append(Vector((x, y, H * k / 18))); vx += R.gauss(0, .035); vy += R.gauss(0, .035); vx *= .9; vy *= .9; x += vx * H / 18; y += vy * H / 18
    ror.lagg(stam, [H * .0135 * (1 - (k / 18) ** 1.4 * .82) for k in range(19)], 12, 1)
    def tofs(p, d, s): 
        for _ in range(2): kv.lagg(p, (d + Vector((R.gauss(0, .5), R.gauss(0, .5), R.uniform(.0, .8)))).normalized(), s * R.uniform(.8, 1.2), R.uniform(0, 6.28))
    def gren(p, d, L, r, niva):
        m = max(3, int(L / .28)); P = boj(R, p, d, L, m, .15, .02, .07); ror.lagg(P, [lerp(r, r * .35, i / m) for i in range(m + 1)], 6 if niva == 0 else 4, .5)
        if niva >= 2 or L < .5:
            for s in np.arange(.35, 1.01, .16): q, dd = pa(P, s); tofs(q, dd, 1.)
            return
        s = .32 if niva == 0 else .2; sg = 1
        while s < 1:
            q, dd = pa(P, s); sg = -sg; sida = dd.cross(UPP).normalized() * sg; gren(q, dd * .7 + sida * R.uniform(.5, 1.1) + UPP * R.uniform(-.05, .5), L * (.52 - .24 * s) * R.uniform(.7, 1.2), r * .5, niva + 1); s += (.17 if niva == 0 else .24) * R.uniform(.7, 1.3) * glest
        q, dd = pa(P, 1); tofs(q, dd, 1.1)
    for k in range(int(30 / glest)):
        h = 1 - krona + krona * (k + R.random()) / (30 / glest); u = (h - 1 + krona) / krona; w = k * 2.4 + R.gauss(0, .5); L = H * bredd * (math.sin(min(1, u * 1.25 + .28) * math.pi * .62) ** .8) * (1.05 - u * .62) * R.uniform(.55, 1.25)
        v = math.radians(lerp(8, 58, u) + R.gauss(0, 9)); q, _ = pa(stam, h); gren(q, Vector((math.cos(w) * math.cos(v), math.sin(w) * math.cos(v), math.sin(v))), L, .02 + L * .014, 0)
    for k in range(7):                                      # torra stumpar på den bara stammen
        h = R.uniform(.25, 1 - krona); w = R.uniform(0, 6.28); L = R.uniform(.3, 1.3); q, _ = pa(stam, h); P = boj(R, q, Vector((math.cos(w), math.sin(w), R.uniform(-.3, .2))), L, 5, .12); ror.lagg(P, [.022 * (1 - i / 6) + .004 for i in range(6)], 5, .5)
    return ror, kv

def lov(R, H, krona=.78, bredd=.24, vinkel=(62, 22), hang=1., stammar=1, tat=1., form=1., skala=1., spret=.33):
    """björk, al, asp och buskar. hang = hur mycket de yttersta kvistarna hänger"""
    ror, kv = Ror(), Kvistar()
    def kvist(p, d, L):
        m = 5; P = boj(R, p, d, L, m, .09, .32 * hang, .0); ror.lagg(P, [.006, .005, .004, .003, .0025, .002], 3, .3)
        for s in np.arange(.12, 1.01, .30 / max(.3, L)): q, dd = pa(P, s); kv.lagg(q, (dd + Vector((R.gauss(0, .55), R.gauss(0, .55), R.gauss(0, .4) - .25 * hang))).normalized(), R.uniform(.8, 1.2) * skala, R.gauss(0, .9))
    def gren(p, d, L, r, niva):
        m = max(4, int(L / .3)); P = boj(R, p, d, L, m, .085, .03 * hang, .03 * (1 - hang)); ror.lagg(P, [lerp(r, max(.004, r * .3), i / m) for i in range(m + 1)], 7 if niva == 0 else 4, .4 if niva else .6)
        s = .22 if niva == 0 else .15; sg = 1; dt = (.34 if niva == 0 else .24) / max(.35, L) / tat
        while s < 1:
            q, dd = pa(P, s); sg = -sg; a = Quaternion(dd, R.uniform(-.9, .9) + (0 if sg > 0 else math.pi)) @ dd.cross(UPP).normalized() if abs(dd.z) < .995 else Vector((1, 0, 0)); r2 = dd * .85 + a * R.uniform(.55, 1.0); l2 = L * (.50 - .26 * s) * R.uniform(.7, 1.25)
            if niva < 1 and l2 > .55: gren(q, r2, l2, r * .42, niva + 1)
            else: kvist(q, r2, R.uniform(.45, .95) * (1 + .5 * hang) * (H / 15) ** .5)
            s += dt * R.uniform(.7, 1.3)
        q, dd = pa(P, 1); kvist(q, dd, R.uniform(.5, .9))
    for st in range(stammar):
        w = R.uniform(0, 6.28) if stammar == 1 else st * 6.283 / stammar + R.gauss(0, .3); lut = .05 if stammar == 1 else R.uniform(.5, 1.5) * spret; Hs = H * (1 if st == 0 else R.uniform(.68, .98)); n = 16
        P = boj(R, Vector((math.cos(w), math.sin(w), 0)) * (.0 if stammar == 1 else .12), Vector((math.cos(w) * lut, math.sin(w) * lut, 1)), Hs, n, .035, 0, .05); r0 = Hs * .0105 + .012; ror.lagg(P, [r0 * (1 - (i / n) ** 1.1 * .9) + (.35 * r0 if i == 0 else 0) for i in range(n + 1)], 10, 1)
        antal = int(34 * tat * krona / .78 / stammar ** .5)
        for k in range(antal):
            u = (k + R.random()) / antal; h = 1 - krona + krona * u; prof = math.sin(klamp(.16 + u * .84) ** form * math.pi) ** .62 * (1 - .15 * u); ww = k * 2.4 + R.gauss(0, .5); v = math.radians(90 - lerp(*vinkel, u) + R.gauss(0, 7)); q, _ = pa(P, h)
            gren(q, Vector((math.cos(ww) * math.cos(v), math.sin(ww) * math.cos(v), math.sin(v))), H * bredd * prof * R.uniform(.7, 1.2) + .3, .008 + H * .0022 * prof, 0)
        q, dd = pa(P, 1); kvist(q, dd, .8)
    return ror, kv

# ---------------- marken: vass, gräs, ris, ormbunkar, stenar och stockar ----------------
def strimla(p, d, L, B, R, fall=1., n=6, vrid=.6):
    """ett långt smalt blad som böjer sig neråt: n bitar"""
    P, Y = [], []; sida = d.cross(UPP); sida = Vector((1, 0, 0)) if sida.length < .05 else sida.normalized(); sida = Quaternion(d.normalized(), R.uniform(-vrid, vrid)) @ sida; d = d.normalized(); q = p.copy()
    for k in range(n + 1):
        s = k / n; b = B * .5 * (1 - s ** 2.2) * min(1, .45 + s * 3); P += [q - sida * b, q + sida * b]; d = (d - UPP * (fall * s * 1.5 / n) + Vector((R.gauss(0, .02), R.gauss(0, .02), 0))).normalized(); q = q + d * (L / n)
        if k < n: Y.append((2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2))
    return P, Y

def vass(R, antal=46, bredd=.85, H=(1.5, 2.35), vippa=.6, sort='vass'):
    """en vasstuva: strån med blad och brunlila vippor, eller kaveldun"""
    stra, vippor = [], []; ror = Ror()
    for _ in range(antal):
        w, r = R.uniform(0, 6.283), R.random() ** .6 * bredd; p = Vector((math.cos(w) * r, math.sin(w) * r, -.1)); h = R.uniform(*H); d = Vector((R.gauss(0, .06), R.gauss(0, .06), 1)); P = boj(R, p, d, h, 6, .02)
        if sort == 'vass':
            ror.lagg(P, [.0048 - .0004 * i for i in range(7)], 5); ww = R.uniform(0, 6.283)
            for k in range(R.randint(6, 9)):
                s = .22 + .72 * k / 8; q, dd = pa(P, s); ww += math.pi + R.gauss(0, .5); stra.append(strimla(q, dd * 1.1 + Vector((math.cos(ww), math.sin(ww), 0)) * R.uniform(.45, .8), R.uniform(.28, .52), R.uniform(.014, .024), R, R.uniform(.6, 1.7)))
            if R.random() < vippa:
                q, dd = pa(P, 1); lut = Vector((R.gauss(.35, .3), R.gauss(0, .3), 0))
                for k in range(46): t = R.random(); a = (dd + lut * t + Vector((R.gauss(0, .38), R.gauss(0, .38), R.uniform(-.1, .3)))).normalized(); vippor.append(strimla(q + (dd + lut * t * .5) * (t * .21), a, R.uniform(.04, .10) * (1.2 - t * .7), .008, R, 1.5, 2, 3))
        else:
            ror.lagg(P, [.006] * 7, 5)
            for k in range(6): ww = R.uniform(0, 6.283); stra.append(strimla(p, Vector((math.cos(ww) * .13, math.sin(ww) * .13, 1)), h * R.uniform(.75, 1.08), R.uniform(.012, .02), R, R.uniform(.1, .6), 9))
            if R.random() < .55:
                q, dd = pa(P, .84); K = Ror(); m = 9; K.lagg([q + dd * (.17 * i / m) for i in range(m + 1)], [.0135 * min(1, 4 * min(i, m - i) / m + .25) for i in range(m + 1)], 9); vippor.append((K.v[0].tolist(), K.f[0].tolist()))
    return ror, stra, vippor

def gras(R, antal=170, bredd=.35, H=(.35, .85), fall=(.5, 1.8), B=(.005, .010)):
    ut = []
    for _ in range(antal):
        w, r = R.uniform(0, 6.283), R.random() ** .7 * bredd; ut.append(strimla(Vector((math.cos(w) * r, math.sin(w) * r, -.03)), Vector((math.cos(w) * r / bredd * .55 + R.gauss(0, .16), math.sin(w) * r / bredd * .55 + R.gauss(0, .16), 1)), R.uniform(*H), R.uniform(*B), R, R.uniform(*fall), 7))
    return ut

def ormbunke(R, antal=11, L=.85, mitt=Vector((0, 0, 0))):
    ut = []
    for k in range(antal):
        w = k * 6.283 / antal + R.gauss(0, .2); l = L * R.uniform(.7, 1.1); d = Vector((math.cos(w) * .42, math.sin(w) * .42, 1)).normalized(); p = mitt.copy(); N = 26; P = [p.copy()]
        for i in range(N): d = (d + Vector((math.cos(w), math.sin(w), 0)) * .028 - UPP * (.006 + .11 * (i / N) ** 1.6)).normalized(); P.append(P[-1] + d * (l / N))
        for i in range(3, N + 1):
            s = i / N; q, dd = pa(P, s); sida = dd.cross(UPP).normalized(); b = l * .30 * math.sin(min(1, (s - .06) * 1.05) ** .62 * math.pi) ** .9 + .008
            for sg in (-1, 1):
                r = (sida * sg + dd * .35 - UPP * R.uniform(.05, .3)).normalized(); n = max(3, int(b / .018)); ut.append(([q - dd * .006, q + dd * .006, q + r * b], [(0, 1, 2)]))
                for j in range(n): t = (j + .5) / n; m = q + r * (b * t); v = .026 * (1 - t * .75); ut.append(([m - r * .006, m + r * .006, m + (dd + r * .35) * v, m + r * .003 + (dd + r * .3) * v * .6], [(0, 1, 2)])); ut.append(([m - r * .006, m + r * .006, m - (dd - r * .35) * v], [(0, 1, 2)]))
        ut.append(([P[0], P[0] + Vector((.006, 0, 0)), P[N // 2] + Vector((.005, 0, 0)), P[N // 2]], [(0, 1, 2, 3)]))
    return ut

def ris(R, bredd=1.7, antal=420, H=(.16, .42), L=.026):
    """blåbärsris och lingon: låga täta småbuskar i en rad"""
    ut = []
    for _ in range(antal):
        x, y = R.uniform(-bredd, bredd) * R.uniform(.5, 1), R.uniform(-.5, .5); h = R.uniform(*H) * (1 - .55 * (abs(x) / bredd) ** 3) * (.75 + .35 * math.sin(x * 3.1 + 1)); P = boj(R, Vector((x, y, -.02)), Vector((R.gauss(0, .3), R.gauss(0, .3), 1)), h, 5, .15)
        for i in range(5): w = Vector((.0014, 0, 0)); ut.append(([P[i] - w, P[i] + w, P[i + 1]], [(0, 1, 2)]))
        for k in range(int(h / .012)):
            s = R.uniform(.25, 1); q, dd = pa(P, s); w = R.uniform(0, 6.283); r = Vector((math.cos(w), math.sin(w), R.uniform(-.1, .7))).normalized(); u = Vector((R.gauss(0, .4), R.gauss(0, .4), 1)).normalized(); l = L * R.uniform(.7, 1.3); ut.append(blad(q + r * l * R.uniform(.2, 1.6), r, u, l, l * .62))
    return ut

def stenmat(mossa=True):
    def b(n, l, ut):
        tc, no, n2, n3, d, geo = [n.new(x) for x in ('ShaderNodeTexCoord', 'ShaderNodeTexNoise', 'ShaderNodeTexNoise', 'ShaderNodeTexNoise', 'ShaderNodeBsdfDiffuse', 'ShaderNodeNewGeometry')]
        for x, sk, de in ((no, 34, 6), (n2, 2.6, 8), (n3, 7, 9)): l.new(tc.outputs['Object'], x.inputs['Vector']); x.inputs['Scale'].default_value = sk; x.inputs['Detail'].default_value = de; x.inputs['Roughness'].default_value = .66
        korn = ramp(n, l, no.outputs[0], [(.32, (.075, .07, .068)), (.5, (.21, .195, .185)), (.68, (.36, .33, .31))]); flack = ramp(n, l, n2.outputs[0], [(.35, (.55, .54, .53)), (.65, (1.05, 1.02, .98))])
        mu = n.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs[0].default_value = 1; l.new(korn, mu.inputs[6]); l.new(flack, mu.inputs[7])
        lav = n.new('ShaderNodeMix'); lav.data_type = 'RGBA'; k = ramp(n, l, n3.outputs[0], [(.56, (0, 0, 0)), (.62, (.75, .75, .75))]); l.new(k, lav.inputs[0]); l.new(mu.outputs[2], lav.inputs[6]); lav.inputs[7].default_value = (.36, .37, .30, 1)
        z = n.new('ShaderNodeSeparateXYZ'); l.new(geo.outputs['Normal'], z.inputs[0]); ma = n.new('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'; l.new(n2.outputs[0], ma.inputs[0]); ma.inputs[1].default_value = 1.6; l.new(z.outputs[2], ma.inputs[2])
        mo = n.new('ShaderNodeMix'); mo.data_type = 'RGBA'; k = ramp(n, l, ma.outputs[0], [(0, (0, 0, 0)), (.985, (0, 0, 0)), (1, (.9, .9, .9))]); 
        m2 = n.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; l.new(ma.outputs[0], m2.inputs[0]); m2.inputs[1].default_value = .56; k = ramp(n, l, m2.outputs[0], [(.88, (0, 0, 0)), (.98, (.95, .95, .95))]); l.new(k, mo.inputs[0]); l.new(lav.outputs[2], mo.inputs[6]); mo.inputs[7].default_value = (.065, .092, .022, 1)
        if mossa: l.new(mo.outputs[2], d.inputs[0])
        else:                                              # småsten: varje sten har sin egen färg
            inf, m3 = n.new('ShaderNodeObjectInfo'), n.new('ShaderNodeMix'); m3.data_type = 'RGBA'; m3.blend_type = 'MULTIPLY'; m3.inputs[0].default_value = 1; l.new(mu.outputs[2], m3.inputs[6])
            l.new(ramp(n, l, inf.outputs['Random'], [(0, (1.1, 1.05, 1)), (.3, (2.1, 1.8, 1.5)), (.55, (1.5, 1.45, 1.45)), (.8, (2.6, 2.3, 2.0)), (1, (1.9, 1.35, 1.1))]), m3.inputs[7]); l.new(m3.outputs[2], d.inputs[0])
        bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .8; bu.inputs['Distance'].default_value = .03; l.new(no.outputs[0], bu.inputs['Height']); l.new(bu.outputs[0], d.inputs['Normal']); l.new(d.outputs[0], ut.inputs[0])
    return material('sten', b)

def sten(R, x, y, r, mat, platt=.72):
    """en rundad granitsten som sitter en bit ner i marken"""
    from mathutils import noise
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=1); o = bpy.context.object; me = o.data; f = Vector((R.uniform(0, 99), R.uniform(0, 99), R.uniform(0, 99))); plan = [(Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, .8))).normalized(), R.uniform(.62, .9)) for _ in range(9)]
    for v in me.vertices:
        p = v.co.copy()
        for n, d in plan:                                  # plana brottytor med mjuka kanter
            e = p.dot(n) - d
            if e > 0: p -= n * e * .86
        p *= 1 + .16 * noise.noise(p * 1.3 + f) + .06 * noise.noise(p * 3.7 + f) + .022 * noise.noise(p * 11 + f); v.co = p
    o.scale = (r * R.uniform(.95, 1.3), r * R.uniform(.8, 1.1), r * platt); o.rotation_euler = (0, 0, R.uniform(0, 6.28)); o.location = (x, y, r * platt * .32); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(mat); return o
