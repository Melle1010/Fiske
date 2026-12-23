# Växterna i de andra världarna: palmer, regnskogsträd, akacior, baobab, mangrove, papyrus, jättenäckrosor och allt annat som inte finns i Norden.
# Bara former och material, precis som trad.py (som lånar ut stammar, kvistar, grenar och gräs). Vad som finns i vilken värld står i varldar.py.
# Allt är i meter, med roten i origo och z uppåt.
import bpy, math, random
import numpy as np
from mathutils import Vector, Quaternion
import trad as T
from trad import UPP, lerp, klamp, boj, pa, strimla
V = Vector
def ut(vinkel, z=0.): return V((math.cos(vinkel), math.sin(vinkel), z))
def lagg_ut(o): bpy.context.scene.collection.objects.link(o); return o
def visa(delar, genom=.35, blank=.12):
    """delar = [(namn, bitar, färger, genomlysning)]: varje del blir ett eget objekt med egen färg"""
    for i, d in enumerate(delar):
        if d[1]: lagg_ut(T.ark(f'{d[0]}{i}', d[1], T.bladmat(f'{d[0]}{i}', d[2], d[3] if len(d) > 3 else genom, d[4] if len(d) > 4 else blank)))

# ---------------- material ----------------
def bark(namn, farger, skala=(8, 8, 3), ringar=0., styrka=.7):
    """bark med egna färger. ringar = tvärränder som på en palmstam (ringar per meter)"""
    def b(n, l, u):
        tc, mp, no, d = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeMapping'), n.new('ShaderNodeTexNoise'), n.new('ShaderNodeBsdfDiffuse')
        l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], no.inputs['Vector']); mp.inputs['Scale'].default_value = skala; no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 8; no.inputs['Roughness'].default_value = .68; h = no.outputs[0]
        if ringar:
            z = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'], z.inputs[0]); a = n.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; l.new(z.outputs[2], a.inputs[0]); a.inputs[1].default_value = ringar; l.new(no.outputs[0], a.inputs[2])
            f = n.new('ShaderNodeMath'); f.operation = 'FRACT'; l.new(a.outputs[0], f.inputs[0]); m = n.new('ShaderNodeMath'); m.operation = 'MULTIPLY_ADD'; l.new(f.outputs[0], m.inputs[0]); m.inputs[1].default_value = .30; q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; l.new(no.outputs[0], q.inputs[0]); q.inputs[1].default_value = .75; l.new(q.outputs[0], m.inputs[2]); h = m.outputs[0]
        l.new(T.ramp(n, l, h, farger), d.inputs[0]); bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = styrka; bu.inputs['Distance'].default_value = .04; l.new(h, bu.inputs['Height']); l.new(bu.outputs[0], d.inputs['Normal']); l.new(d.outputs[0], u.inputs[0])
    return T.material(namn, b)
def stensort(farger, mossa=None, skala=1., spruckor=.8):
    """sten med egna färger (mörk, mellan, ljus), och kanske mossa eller lav ovanpå"""
    def b(n, l, u):
        tc, no, n2, d, geo = [n.new(x) for x in ('ShaderNodeTexCoord', 'ShaderNodeTexNoise', 'ShaderNodeTexNoise', 'ShaderNodeBsdfDiffuse', 'ShaderNodeNewGeometry')]
        for x, sk, de in ((no, 26 * skala, 8), (n2, 2.4 * skala, 9)): l.new(tc.outputs['Object'], x.inputs['Vector']); x.inputs['Scale'].default_value = sk; x.inputs['Detail'].default_value = de; x.inputs['Roughness'].default_value = .68
        a = n.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; l.new(no.outputs[0], a.inputs[0]); a.inputs[1].default_value = .5; q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; l.new(n2.outputs[0], q.inputs[0]); q.inputs[1].default_value = .5; l.new(q.outputs[0], a.inputs[2])
        f = T.ramp(n, l, a.outputs[0], [(p, c) for p, c in zip((.36, .5, .64), farger)])
        if mossa:
            z = n.new('ShaderNodeSeparateXYZ'); l.new(geo.outputs['Normal'], z.inputs[0]); m = n.new('ShaderNodeMath'); m.operation = 'MULTIPLY_ADD'; l.new(n2.outputs[0], m.inputs[0]); m.inputs[1].default_value = 1.6; l.new(z.outputs[2], m.inputs[2]); m2 = n.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; l.new(m.outputs[0], m2.inputs[0]); m2.inputs[1].default_value = .56
            mi = n.new('ShaderNodeMix'); mi.data_type = 'RGBA'; l.new(T.ramp(n, l, m2.outputs[0], [(.86, (0, 0, 0)), (.98, (.95, .95, .95))]), mi.inputs[0]); l.new(f, mi.inputs[6]); mi.inputs[7].default_value = (*mossa, 1); f = mi.outputs[2]
        l.new(f, d.inputs[0]); bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = spruckor; bu.inputs['Distance'].default_value = .03; l.new(a.outputs[0], bu.inputs['Height']); l.new(bu.outputs[0], d.inputs['Normal']); l.new(d.outputs[0], u.inputs[0])
    return T.material('sten', b)

# ---------------- palmer ----------------
def fjaderblad(R, p, d, L, hang=1., bred=.62, tat=1., slapp=.5):
    """ett palmblad med småblad längs mittnerven. hang = hur mycket hela bladet böjer sig ner, slapp = hur mycket småbladen hänger"""
    N = 26; P = [p.copy()]; d = d.normalized(); bitar = []; vr = R.gauss(0, .05)
    for i in range(N): s = i / N; d = (d - UPP * (hang * (.25 + 1.5 * s) / N * 1.25) + V((R.gauss(0, .006), R.gauss(0, .006), 0)) + d.cross(UPP) * (vr / N)).normalized(); P.append(P[-1] + d * (L / N))
    for i in range(N):
        w = .028 * (1 - i / N) + .006; a = (P[i + 1] - P[i]).cross(UPP); a = a.normalized() * w if a.length > 1e-6 else V((w, 0, 0)); bitar.append(([P[i] - a, P[i] + a, P[i + 1] + a * .9, P[i + 1] - a * .9], [(0, 1, 2, 3)]))
    n = int(46 * tat * (L / 4) ** .5)
    for k in range(n):
        s = .16 + .84 * (k + .5) / n; q, dd = pa(P, s); sida = dd.cross(UPP); sida = V((1, 0, 0)) if sida.length < .05 else sida.normalized(); l = L * .27 * bred / .62 * (math.sin(min(1, .22 + s * .86) * math.pi) ** .75 + .10) * R.uniform(.86, 1.1); upp = sida.cross(dd)
        for sg in (-1, 1): r = (dd * lerp(.55, 1.3, s ** 2) + sida * sg + upp * .28 - UPP * slapp * R.uniform(.3, 1)).normalized(); bitar.append(strimla(q, r, l, .046 * R.uniform(.8, 1.15) * (L / 4) ** .5, R, 1.1 + slapp, 3, .5))
    return bitar
def solfjader(R, p, d, skaft, r, n=26, vid=5.0, hang=.6):
    """ett solfjädersblad på skaft (palmetto, sabal, buriti)"""
    P = boj(R, p, d, skaft, 7, .02, hang * .35); bitar = []
    for i in range(7): a = (P[i + 1] - P[i]).cross(UPP); a = a.normalized() * .013 if a.length > 1e-6 else V((.013, 0, 0)); bitar.append(([P[i] - a, P[i] + a, P[i + 1] + a, P[i + 1] - a], [(0, 1, 2, 3)]))
    q, dd = pa(P, 1); sida = dd.cross(UPP); sida = V((1, 0, 0)) if sida.length < .05 else sida.normalized(); upp = sida.cross(dd)
    for k in range(n): v = (k / (n - 1) - .5) * vid; e = (dd * math.cos(v) + sida * math.sin(v) + upp * .22 * math.cos(v * .5)).normalized(); bitar.append(strimla(q, e, r * (.80 + .20 * math.cos(v)) * R.uniform(.92, 1.06), r * vid / n * .92, R, hang * 1.3, 4, .12))
    return bitar
PALMSTAM = [(.30, (.075, .062, .050)), (.48, (.20, .17, .14)), (.66, (.36, .32, .27))]
KOKOSGRON = [(0, (.045, .095, .014)), (.5, (.085, .160, .022)), (1, (.17, .235, .045))]; TORRPALM = [(0, (.15, .095, .040)), (1, (.34, .235, .11))]
def palm(R, H, L=4.2, antal=22, lut=.12, tjock=.15, farger=KOKOSGRON, hang=1., notter=0, torra=3, solf=0., spridd=5, stam=PALMSTAM, bred=.62, tat=1., slapp=.5, ringar=7., mitt=V((0, 0, 0)), namn='p', fot=1.5, at=None):
    """en palm: böjd stam och en krona av blad. solf = solfjädersblad med den radien i stället för fjäderblad"""
    w = R.uniform(0, 6.28) if at is None else at; n = 26; P = [mitt.copy()]; d = (ut(w) * lut * 2.4 + UPP).normalized()
    for i in range(n): d = (d + UPP * (lut * 2.2 / n * 1.6) + V((R.gauss(0, .008), R.gauss(0, .008), 0))).normalized(); P.append(P[-1] + d * (H / n))
    r = T.Ror(); r.lagg(P, [tjock * (1 - .35 * i / n) * (1 + (fot - 1) * math.exp(-i * .9)) for i in range(n + 1)], 14, 1); r.objekt(namn + 'stam', bark(namn + 'stam', stam, (5, 5, 2), ringar)); topp, dt = pa(P, 1)
    for k in range(antal):
        u = k / antal; v = k * 2.39996 + R.gauss(0, .12); h = math.radians(lerp(82, -22, u ** .8) + R.gauss(0, spridd)); e = (ut(v) * math.cos(h) + UPP * math.sin(h) + dt * .15); q = topp + UPP * lerp(.10, -.22, u)
        b = solfjader(R, q, e, solf * R.uniform(.9, 1.25), solf * R.uniform(.9, 1.1), hang=lerp(.35, 1.1, u)) if solf else fjaderblad(R, q, e, L * R.uniform(.88, 1.06) * lerp(.80, 1, min(1, u * 3)), hang * lerp(.75, 1.15, u), bred, tat, slapp)
        visa([(f'{namn}b{k}', b, farger, .42, .3)])
    for k in range(torra):
        v = R.uniform(0, 6.28); e = ut(v, -.75); q = topp - UPP * .3; b = solfjader(R, q, e, solf, solf * .9, hang=1.6) if solf else fjaderblad(R, q, e, L * .8, .9, .5, .7, 1.1); visa([(f'{namn}t{k}', b, TORRPALM, .2)])
    if notter:
        K = [[], []]
        for k in range(notter): v = R.uniform(0, 6.28); c = topp + ut(v) * R.uniform(.16, .32) - UPP * R.uniform(.22, .55); K[k % 2].append(klot(c, .13, 1.2))
        visa([(namn + 'n', K[0], [(0, (.10, .15, .02)), (1, (.22, .26, .04))], .05), (namn + 'm', K[1], [(0, (.12, .07, .03)), (1, (.24, .14, .05))], .05)])
    return topp
def klot(c, r, hog=1., n=7, m=10):
    P, Y = [], []
    for i in range(n + 1):
        for j in range(m): a, b = math.pi * i / n, 2 * math.pi * j / m; P.append(c + V((math.sin(a) * math.cos(b) * r, math.sin(a) * math.sin(b) * r, math.cos(a) * r * hog)))
    for i in range(n):
        for j in range(m): Y.append((i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j))
    return P, Y

# ---------------- lövträd med kronan i klungor (regnskog, akacia, mangrove, ek) ----------------
def klunga(kv, R, c, rx, rz, n, skala=1., under=.25):
    """en rund klunga av kvistar. De flesta sitter ytterst och ovanpå, och pekar utåt"""
    for _ in range(n):
        z = R.uniform(-under, 1); w = R.uniform(0, 6.283); q = math.sqrt(max(0, 1 - z * z)); r = R.random() ** .28; d = V((q * math.cos(w), q * math.sin(w), z)); kv.lagg(c + V((d.x * rx, d.y * rx, d.z * rz)) * r, (d + V((R.gauss(0, .55), R.gauss(0, .55), R.gauss(0, .35) + .1))).normalized(), R.uniform(.75, 1.25) * skala, R.gauss(0, .9))
def gren_till(ror, R, p, c, r0, r1, krok=.1, sidor=6):
    """en krokig gren från p till c, som först går utåt och sedan böjer sig uppåt"""
    L = (c - p).length; m = V((lerp(p.x, c.x, .62), lerp(p.y, c.y, .62), lerp(p.z, c.z, .30))); n = max(5, min(14, int(L / .45) + 3)); P = []; j = slump3(R, 0)
    for i in range(n + 1): t = i / n; j = j * .72 + slump3(R, krok * L * .045); q = p * (1 - t) ** 2 + m * 2 * t * (1 - t) + c * t * t; P.append(q + j * min(1, 3 * t))
    ror.lagg(P, [lerp(r0, r1, (i / n) ** .8) for i in range(n + 1)], sidor, .8); return P
def stamlinje(R, w, H, vrid, lut, start=V((0, 0, 0)), n=14, stil=.3):
    """en lätt böjd stam som ändå slutar nästan rakt över sin fot"""
    P = boj(R, start, V((math.cos(w) * lut, math.sin(w) * lut, 1)), H, n, vrid, 0, .03); d = P[-1] - start - ut(w) * lut * H; return [q - V((d.x, d.y, 0)) * (i / n) ** 1.2 * (1 - stil) for i, q in enumerate(P)]
def paraply(R, H, stam=.55, bredd=.45, tjock=.10, grenar=7, klungor=26, per=60, skala=1., grov=.016, lut=.02, kupol=.35, krok=.5, rund=1., stammar=1, spret=.3, klump=1.):
    """ett träd med hög stam och en krona av klungor på utspärrade grenar. bredd = kronans radie och tjock = klungornas höjd (delar av H), kupol = hur mycket högre mitten är"""
    ror, kv = T.Ror(), T.Kvistar(); fria = []; w0 = R.uniform(0, 6.28)
    for st in range(stammar):
        w = w0 + st * 6.283 / stammar + R.gauss(0, .2); P = stamlinje(R, w, H * stam * R.uniform(.92, 1.05), .03 + krok * .05, lut if stammar == 1 else spret * R.uniform(.7, 1.2), ut(w) * (0 if stammar == 1 else H * .012)); r0 = H * grov / stammar ** .4; ror.lagg(P, [r0 * (1 - .42 * i / 14) * (1 + .9 * math.exp(-i * 1.3)) for i in range(15)], 14, 1); fria.append((P, r0 * .58))
    # klungorna ligger i en gles spiral över kronan, och varje klunga får en gren från närmaste stam
    mitt = sum((V((P[-1].x, P[-1].y, 0)) for P, _ in fria), V((0, 0, 0))) / len(fria); huvud = [[] for _ in fria]; Rk = H * bredd
    for k in range(klungor):
        u = ((k + .5) / klungor) ** .5; v = k * 2.39996 + R.gauss(0, .25); c = mitt + ut(v) * Rk * u * R.uniform(.84, 1.1); c.z = H * (1 - tjock) - H * kupol * bredd * (1 - math.sqrt(max(0, 1 - (u * .92) ** 2))) + R.gauss(0, H * tjock * .22); r = Rk * (1.35 / klungor ** .5) * R.uniform(.7, 1.3) * klump
        i = min(range(len(fria)), key=lambda i: (V((fria[i][0][-1].x, fria[i][0][-1].y, 0)) - V((c.x, c.y, 0))).length); huvud[i].append((v % 6.283, c, r)); klunga(kv, R, c, r, H * tjock * R.uniform(.75, 1.2) * rund, int(per * R.uniform(.8, 1.2)), skala)
    for (P, r0), K in zip(fria, huvud):
        K.sort(key=lambda q: q[0]); m = max(1, round(grenar / stammar)); bit = max(1, math.ceil(len(K) / m))
        for g in range(0, len(K), bit):
            G = sorted(K[g:g + bit], key=lambda q: -(q[1] - P[-1]).length); A = gren_till(ror, R, pa(P, R.uniform(.78, .99))[0], G[0][1], r0 * .62, r0 * .12, krok, 8)      # en grov gren till den yttersta, och de andra ut från den
            for _, c, r in G[1:]: gren_till(ror, R, pa(A, R.uniform(.25, .7))[0], c, r0 * .32, r0 * .08, krok)
            for _, c, r in G: [ror.lagg(boj(R, c - UPP * r * .15, V((R.gauss(0, 1), R.gauss(0, 1), R.uniform(.0, .8))), r * .85, 5, .14), [r0 * .08 * (1 - i / 6) + .004 for i in range(6)], 4, .4) for _ in range(5)]
    return ror, kv
def klungtrad(R, H, bredd=.3, krona=.8, klungor=60, per=60, skala=1., grov=.015, topp=.12, botten=.80, klump=.30, platt=.72, krok=.5, stammar=1, spret=.2, bark=None):
    """ett tätt träd: klungor av blad över hela kronan, från toppen och ner. krona = så stor del av höjden, topp och botten = hur bred kronan är där (0-1 längs en båge)"""
    ror, kv = T.Ror(), T.Kvistar(); fria = []; w0 = R.uniform(0, 6.28); Rk = H * bredd
    for st in range(stammar): w = w0 + st * 6.283 / stammar; P = stamlinje(R, w, H * R.uniform(.80, .9), .03 + krok * .04, .015 if stammar == 1 else spret * R.uniform(.6, 1.2), ut(w) * (0 if stammar == 1 else H * .012)); r0 = H * grov / stammar ** .4; ror.lagg(P, [r0 * (1 - .82 * (i / 14) ** 1.2) * (1 + .7 * math.exp(-i * 1.3)) for i in range(15)], 12, 1); fria.append((P, r0))
    for k in range(klungor):
        u = (k + .5) / klungor; v = k * 2.39996 + R.gauss(0, .2); b = math.sin(math.pi * lerp(topp, botten, u)) ** .72; P, r0 = fria[k % stammar]; z = H * (1 - krona * u) - H * bredd * klump * platt * .7 * (1 - u); s = klamp(z / P[-1].z, .02, 1); mitt = pa(P, s)[0]
        c = V((mitt.x * .5, mitt.y * .5, 0)) + ut(v) * Rk * b * (R.uniform(.62, .98) if R.random() < .8 else R.uniform(.1, .6)); c.z = z + R.gauss(0, H * .012); r = Rk * klump * R.uniform(.68, 1.35); klunga(kv, R, c, r, r * platt * R.uniform(.8, 1.25), int(per * R.uniform(.75, 1.25)), skala, .45)
        d = V((c.x - mitt.x, c.y - mitt.y, 0)).length; p = pa(P, klamp((c.z - d * R.uniform(.35, .8)) / P[-1].z, .05, .98))[0]; gren_till(ror, R, p, c, max(.012, r0 * .30 * (.4 + .6 * d / Rk)), .008, krok, 5)
        for _ in range(3): ror.lagg(boj(R, c, V((R.gauss(0, 1), R.gauss(0, 1), R.uniform(-.2, .7))), r * .8, 4, .14), [.012, .010, .008, .006, .004], 3, .3)
    return ror, kv
def slump3(R, s): return V((R.gauss(0, s), R.gauss(0, s), R.gauss(0, s)))
def rotben(R, r, H, antal, mat, langd=1.):
    """brädrötter: höga, tunna väggar runt stammens fot"""
    for k in range(antal):
        v = k * 6.283 / antal + R.gauss(0, .2); L = r * R.uniform(2.6, 4.2) * langd; h = H * R.uniform(.10, .17); P, Y = [], []; n = 9; s = ut(v + math.pi / 2) * r * .16
        for i in range(n + 1): t = i / n; c = ut(v) * (r * .4 + L * t); z = h * (1 - t) ** 2.1 + .02; b = s * (1 + 1.2 * t); P += [c - b - UPP * .05, c - b * .35 + UPP * z, c + b * .35 + UPP * z, c + b - UPP * .05]
        for i in range(n): a = i * 4; Y += [(a, a + 4, a + 5, a + 1), (a + 1, a + 5, a + 6, a + 2), (a + 2, a + 6, a + 7, a + 3)]
        o = T.ark(f'rot{k}', [(P, Y)], mat); o.data.polygons.foreach_set('use_smooth', [True] * len(Y)); lagg_ut(o)
def lianer(R, kv, antal, langd, golv=.4, mat=None, kvistar=None, tat=1.):
    """slingerväxter som hänger ner från kronan, med blad"""
    r, q = T.Ror(), T.Kvistar(); lagst = sorted(range(len(kv.p)), key=lambda i: kv.p[i][2])[:len(kv.p) // 2]
    for _ in range(antal):
        p = V(kv.p[R.choice(lagst)]); L = min(p.z - golv, R.uniform(*langd));
        if L < .6: continue
        P = [p + V((math.sin(i * .9 + p.x) * .10, math.cos(i * .7 + p.y) * .10, -L * i / 12)) for i in range(13)]; r.lagg(P, [.018] * 13, 4); s = 0.
        while s < 1: c, d = pa(P, s); w = R.uniform(0, 6.28); q.lagg(c, ut(w, R.uniform(-.9, .1)), R.uniform(.7, 1.3) * (1 - .4 * s)); s += .11 / L / tat
    r.objekt('lian', mat); q.objekt('lianblad', kvistar)
def mossa(R, kv, antal, langd=(.5, 1.6), farger=[(0, (.13, .15, .10)), (.5, (.22, .24, .165)), (1, (.34, .35, .26))], bredd=.10):
    """spansk mossa: grågröna slöjor som hänger från grenarna"""
    delar = [[], [], []]; lagst = sorted(range(len(kv.p)), key=lambda i: kv.p[i][2])[:int(len(kv.p) * .7)]
    for k in range(antal):
        p = V(kv.p[R.choice(lagst)]); L = R.uniform(*langd)
        for _ in range(16): q = p + V((R.gauss(0, bredd), R.gauss(0, bredd), R.uniform(-.1, .05))); delar[k % 3].append(strimla(q, V((R.gauss(0, .12), R.gauss(0, .12), -1)), L * R.uniform(.45, 1), .020, R, .1, 5, 1.5))
    visa([('mossa', d, farger, .35, 0) for d in delar])
def styltrotter(R, H, antal, r, mat):
    """mangrovens rötter: bågar från stammen ner i vattnet"""
    q = T.Ror()
    for k in range(antal):
        v = k * 2.39996 + R.gauss(0, .3); h = H * R.uniform(.16, .42); L = H * R.uniform(.16, .44); P = [ut(v) * .05 + UPP * h]
        for i in range(1, 10): t = i / 9; P.append(ut(v + R.gauss(0, .03)) * (L * t ** .8) + UPP * (h * (1 - t ** 2.3) - .12 * t))
        q.lagg(P, [r * (1 - .45 * i / 9) for i in range(10)], 6)
        if R.random() < .6: p, d = pa(P, R.uniform(.35, .6)); e = ut(v + R.choice((-1, 1)) * R.uniform(.5, 1)); q.lagg([p, p + e * .22 * H * .4 + UPP * .02, p + e * .34 * H * .4 - UPP * p.z * .5, p + e * .42 * H * .4 - UPP * (p.z + .1)], [r * .7, r * .6, r * .5, r * .45], 5)
    q.objekt('rotter', mat)
def baobab(R, H, tjock=.13, grenar=8):
    """tjock flaskformad stam och knotiga grenar högst upp"""
    ror, kv = T.Ror(), T.Kvistar(); Hs = H * .52; n = 22; P = [V((math.sin(i * .5) * .03 * H * .1, 0, Hs * i / n)) for i in range(n + 1)]; ror.lagg(P, [H * tjock * (1.12 - .30 * (i / n) ** 1.6 + .30 * math.exp(-i * .8) - .34 * klamp((i - n + 4) / 4) ** 2) for i in range(n + 1)], 28, 1)
    for k in range(5): v = k * 1.257 + R.gauss(0, .2); a = H * tjock; ror.lagg([ut(v) * a * (.86 + .1 * math.sin(i)) + UPP * (Hs * .92 * i / 9 - .05) for i in range(10)], [a * .34 * (1 - .25 * i / 9) * max(.12, 1 - (i / 9) ** 4) for i in range(10)], 12, 1)      # valkar i stammen, som går ihop upptill
    def gren(p, d, L, r, niva):
        m = 6; P = boj(R, p, d, L, m, .16, 0, .05); ror.lagg(P, [lerp(r, r * .45, i / m) for i in range(m + 1)], 9 if niva == 0 else 6, .8)
        if niva == 2:
            for s in (.55, .8, 1): q, dd = pa(P, s); klunga(kv, R, q + UPP * .05, .42, .26, 11, .9)
            return
        for s in ((.45, .68, .86, 1) if niva == 0 else (.4, .7, 1)): q, dd = pa(P, s); w = R.uniform(0, 6.28); gren(q, dd * .8 + V((math.cos(w), math.sin(w), R.uniform(-.1, .6))) * .8, L * R.uniform(.42, .62), r * .5, niva + 1)
    for k in range(grenar): v = k * 6.283 / grenar + R.gauss(0, .2); a = math.radians(R.uniform(22, 62)); gren(ut(v) * H * tjock * .42 + UPP * Hs * R.uniform(.90, 1.0), ut(v) * math.cos(a) + UPP * math.sin(a), H * R.uniform(.22, .30), H * tjock * .34, 0)
    return ror, kv

# ---------------- stora blad: banan, helikonia, aninga ----------------
def storblad(R, p, d, L, B, hang=1., flikar=.35, n=16):
    """ett paddelformat blad med mittnerv, uppfläkt i kanten av vinden"""
    P = [p.copy()]; d = d.normalized(); bitar = []
    for i in range(n): d = (d - UPP * (hang * (.2 + 1.6 * i / n) / n)).normalized(); P.append(P[-1] + d * (L / n))
    fram = [pa(P, i / n)[1] for i in range(n + 1)]; b = lambda s: B * .5 * (math.sin(min(1, .06 + s * .97) ** .72 * math.pi) ** .55 if s < 1 else 0)
    for sg in (-1, 1):
        i = 0
        while i < n:                                                # varje flik är en egen bit
            j = min(n, i + 1 + (0 if R.random() < flikar else R.randint(1, 3))); X, Y = [], []; ned = R.uniform(.05, .45) * (1 if j - i < 3 else .6)
            for k in range(i, j + 1):
                s = k / n; sida = fram[k].cross(UPP); sida = V((1, 0, 0)) if sida.length < .05 else sida.normalized(); upp = sida.cross(fram[k]); w = b(s); e = sida * sg + fram[k] * .28
                kant = .0 if j == n or k != j else .12; X += [P[k], P[k] + (e * .5 + upp * .10) * w - fram[k] * kant * w * .5, P[k] + (e + upp * .06) * w - UPP * ned * w - fram[k] * kant * w]
            for k in range(j - i): a = k * 3; Y += [(a, a + 3, a + 4, a + 1), (a + 1, a + 4, a + 5, a + 2)]
            bitar.append((X, Y)); i = j
    nerv = []
    for i in range(n): a = fram[i].cross(UPP); a = a.normalized() * (.022 * (1 - i / n) + .005) * (B / .6) if a.length > 1e-6 else V((.02, 0, 0)); o = a.cross(fram[i]).normalized() * .006; nerv.append(([P[i] - a + o, P[i] + a + o, P[i + 1] + a + o, P[i + 1] - a + o], [(0, 1, 2, 3)]))
    return bitar, nerv
BANANGRON = [(0, (.055, .125, .014)), (.5, (.105, .205, .024)), (1, (.20, .30, .05))]
def bananplanta(R, H, blad=9, L=2.3, B=.62, stammar=1, farger=BANANGRON, blom=None, tjock=.10, stam=.45):
    for st in range(stammar):
        m = V((0, 0, 0)) if st == 0 else ut(st * 2.4 + R.gauss(0, .4)) * R.uniform(.45, .85); h = H * (1 if st == 0 else R.uniform(.55, .9)); hs = h * stam; r = T.Ror(); P = boj(R, m, V((R.gauss(0, .06), R.gauss(0, .06), 1)), hs, 6, .02)
        r.lagg(P, [tjock * (1 - .08 * i) for i in range(7)], 10); r.objekt(f'st{st}', bark(f'st{st}', [(.3, (.07, .09, .025)), (.5, (.16, .19, .055)), (.7, (.24, .20, .10))], (6, 6, .7))); topp = P[-1]
        for k in range(blad):
            u = k / max(1, blad - 1); v = k * 2.39996 + R.gauss(0, .2) + st; a = math.radians(lerp(80, 28, u) + R.gauss(0, 6)); q = ut(v) * math.cos(a) + UPP * math.sin(a); l = L * R.uniform(.85, 1.1) * h / H; sk = l * .16; b, ne = storblad(R, topp + q * sk, q, l, B * R.uniform(.85, 1.1), lerp(.5, 1.7, u))
            ne.append(([topp - V((.02, 0, 0)), topp + V((.02, 0, 0)), topp + q * sk], [(0, 1, 2)])); visa([(f'b{st}_{k}_', b, farger, .5, .15), (f'n{st}_{k}_', ne, [(0, (.20, .26, .06)), (1, (.32, .36, .12))], .3)])
        if blom:
            for k in range(blom):
                v = R.uniform(0, 6.28); P = boj(R, topp, V((math.cos(v) * .35, math.sin(v) * .35, 1)), h * .55, 6, .03, -.02); K = []
                for i in range(7): q, dd = pa(P, .45 + .55 * i / 7); K.append(T.blad(q, (dd * .7 + ut(v + (0 if i % 2 else math.pi)) * .9).normalized(), UPP, .24 * (1.2 - i * .09), .075))
                visa([(f'blom{st}{k}', K, [(0, (.62, .030, .012)), (1, (.85, .12, .02))], .25, .2)])
def aninga(R, antal=16, bredd=.7, H=(1.6, 2.9), L=.42, farger=BANANGRON):
    """höga stjälkar med pilformade blad som växer i kanten av Amazonas"""
    r = T.Ror(); delar = [[], [], []]
    for k in range(antal):
        w, q = R.uniform(0, 6.283), R.random() ** .6 * bredd; h = R.uniform(*H); P = boj(R, ut(w) * q - UPP * .1, V((math.cos(w) * .12 + R.gauss(0, .06), math.sin(w) * .12 + R.gauss(0, .06), 1)), h, 8, .02); r.lagg(P, [.026 - .0016 * i for i in range(9)], 6)
        for j in range(8):
            p, d = pa(P, .56 + .44 * j / 8); v = j * 2.4 + k; e = ut(v, .55 + .2 * j / 6).normalized(); s = p + e * L * .7; r.lagg([p, p + e * L * .36 + UPP * .03, s], [.008, .007, .005], 4); f = (ut(v) * .8 - UPP * R.uniform(.25, .9)).normalized(); l = L * R.uniform(.8, 1.15); si = f.cross(UPP).normalized(); n = si.cross(f)
            delar[k % 3].append(([s] + [s + f * l * a + si * l * b * g + n * h for g in (1, -1) for a, b, h in ((-.32, .22, .0), (-.10, .36, .03), (.18, .40, .05), (.45, .32, .04), (.75, .15, .01), (1, 0, -.03))], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 5), (0, 5, 6), (0, 8, 7), (0, 9, 8), (0, 10, 9), (0, 11, 10), (0, 12, 11)]))
    r.objekt('stj', bark('stj', [(.3, (.06, .08, .025)), (.5, (.12, .15, .045)), (.7, (.20, .20, .08))])); visa([('a', d, farger, .4, .35) for d in delar])

# ---------------- i vattnet ----------------
VIKTORIA = [(0, (.060, .130, .022)), (.5, (.105, .195, .032)), (.9, (.165, .255, .055)), (1, (.23, .27, .07))]
def viktoria(R, blad, kant=.065):
    """jättenäckrosens blad: stora brickor med uppvikt kant. blad = [(x, y, radie)]. Några har en vit eller rosa blomma bredvid"""
    yta, rand, blom, mitt = [], [], [], []
    for x, y, r in blad:
        c = V((x, y, .015)); v0 = R.uniform(0, 6.28); N = 56
        for k in range(N):
            a, b = v0 + 6.283 * k / N, v0 + 6.283 * (k + 1) / N
            for i, (s0, s1) in enumerate(((0, .45), (.45, .8), (.8, 1))):
                z = lambda s: .010 * math.sin(k * 1.7 + i) * s; q = [c + ut(a) * r * s0 + UPP * z(s0), c + ut(b) * r * s0 + UPP * z(s0), c + ut(b) * r * s1 + UPP * z(s1), c + ut(a) * r * s1 + UPP * z(s1)]
                if s0 == 0: q = q[1:]
                yta.append((q, [tuple(range(len(q)))]))
            h = kant * (r / .9) ** .5 * R.uniform(.85, 1.1); rand.append(([c + ut(a) * r, c + ut(b) * r, c + ut(b) * r * 1.035 + UPP * h, c + ut(a) * r * 1.035 + UPP * h], [(0, 1, 2, 3)]))
        if R.random() < .4:
            p = c + ut(v0) * (r + .22); f = 1 if R.random() < .6 else 0
            for ring, (l, u) in enumerate(((.19, .3), (.16, .8), (.11, 1.8))):
                for k in range(12): d = ut(k * .5236 + ring * .26, u).normalized(); (blom if f else mitt).append(T.blad(p + UPP * .04, d, UPP, l, .07))
    visa([('yta', yta, VIKTORIA, .15, .03), ('rand', rand, [(0, (.14, .070, .035)), (.35, (.15, .14, .04)), (1, (.14, .20, .05))], .3), ('vit', blom, [(0, (.82, .76, .72)), (1, (.95, .92, .88))], .35), ('rosa', mitt, [(0, (.72, .20, .30)), (1, (.86, .40, .50))], .35)])
def rosetter(R, antal, rx, ry, L=.20, blom=(.32, .22, .70), farger=[(0, (.045, .110, .016)), (.5, (.080, .175, .026)), (1, (.15, .25, .05))], stj=.13):
    """vattenhyacinter: runda blad i rosetter som flyter i mattor, med lila blommor"""
    b, f = [], []
    for _ in range(antal):
        w, r = R.uniform(0, 6.283), R.random() ** .6; m = V((math.cos(w) * r * rx, math.sin(w) * r * ry, 0)); nb = R.randint(6, 9)
        for k in range(nb):
            v = k * 6.283 / nb + R.gauss(0, .25); h = stj * R.uniform(.5, 1.2); p = m + ut(v) * R.uniform(.05, .13) + UPP * h; m = m - UPP * m.z - UPP * .05; d = (ut(v) + UPP * R.uniform(.2, 1)).normalized(); l = L * R.uniform(.75, 1.15); s = d.cross(UPP).normalized(); n = s.cross(d)
            b.append(([p, p + d * l * .3 + s * l * .42, p + d * l * .75 + s * l * .36, p + d * l + n * .01, p + d * l * .75 - s * l * .36, p + d * l * .3 - s * l * .42], [(0, 1, 2, 3), (0, 3, 4, 5)])); b.append(([m + ut(v) * .02 - V((.008, 0, 0)), m + ut(v) * .02 + V((.008, 0, 0)), p], [(0, 1, 2)]))
        if blom and R.random() < .4:
            for k in range(16): q = m + V((R.gauss(0, .025), R.gauss(0, .025), stj + .12 + .20 * k / 16)); f.append(T.blad(q, ut(k * 2.4, .5).normalized(), UPP, .055, .045))
    visa([('ros', b, farger, .35, .35)] + ([('blom', f, [(0, tuple(c * .8 for c in blom)), (1, blom)], .35)] if blom else []))
def papyrus(R, antal=26, bredd=.75, H=(1.7, 2.9), stral=74, r=.34):
    """papyrus: höga trekantiga strån med en boll av tunna strålar i toppen"""
    ror = T.Ror(); T1 = [[], [], []]; svep = []
    for k in range(antal):
        w, q = R.uniform(0, 6.283), R.random() ** .6 * bredd; h = R.uniform(*H); P = boj(R, ut(w) * q - UPP * .1, V((math.cos(w) * .16 * q / bredd + R.gauss(0, .05), math.sin(w) * .16 * q / bredd + R.gauss(0, .05), 1)), h, 7, .015); ror.lagg(P, [.0125 - .0008 * i for i in range(8)], 4); p, d = pa(P, 1); rr = r * R.uniform(.7, 1.15) * (h / H[1]) ** .5
        for j in range(stral): z = R.uniform(-.35, 1); v = j * 2.39996; e = (ut(v) * math.sqrt(max(0, 1 - z * z)) + UPP * z * .9 + d * .35).normalized(); T1[k % 3].append(strimla(p, e, rr * R.uniform(.8, 1.1), .0062, R, 1.3, 4, 3))
        for j in range(5): svep.append(strimla(p, ut(j * 1.257 + k, .25), rr * .42, .018, R, .8, 3))
    ror.objekt('stra', bark('stra', [(.3, (.06, .105, .025)), (.5, (.10, .165, .040)), (.7, (.17, .22, .07))], (9, 9, 1))); visa([('p', d, [(0, (.085, .150, .026)), (.6, (.155, .225, .050)), (1, (.30, .30, .10))], .45, .05) for d in T1] + [('s', svep, [(0, (.15, .10, .04)), (1, (.26, .20, .09))], .2)])
def sjogras(R, antal, rx, ry, H=(.25, .55)):
    """sjögräs som når upp till ytan och lägger sig längs med den"""
    return [strimla(V((R.uniform(-rx, rx), R.uniform(-ry, ry), -.05)), V((R.gauss(.35, .3), R.gauss(0, .3), .8)), R.uniform(*H), R.uniform(.012, .02), R, 2.6, 6) for _ in range(antal)]

# ---------------- marken ----------------
def strangras(R, antal, bredd, H, vippor=.5, B=(.006, .012), ax=.16):
    """högt gräs med ax"""
    g = T.gras(R, antal, bredd, H, (.3, 1.3), B); a = []
    for p, _ in g:
        if R.random() > vippor: continue
        q = p[-1]; d = (p[-1] - p[-5]).normalized()
        for k in range(12): a.append(strimla(q - d * ax * .5 + d * ax * k / 12, (d + V((R.gauss(0, .5), R.gauss(0, .5), .1))).normalized(), .045, .009, R, .8, 2))
    return g, a
def matta(R, bredd, djup, antal, blad=.05, blom=None):
    """låga krypande växter på en strand"""
    b, f = [], []
    for _ in range(antal):
        x, y = R.uniform(-bredd, bredd) * R.uniform(.4, 1), R.uniform(-djup, djup); y *= math.sqrt(max(.05, 1 - (x / bredd) ** 2)); z = .10 * (1 - (x / bredd) ** 2) * R.uniform(.2, 1.3) + .01; w = R.uniform(0, 6.283); l = blad * R.uniform(.7, 1.3); b.append(T.blad(V((x, y, z)), ut(w, R.uniform(0, .7)).normalized(), V((R.gauss(0, .3), R.gauss(0, .3), 1)).normalized(), l, l * .8))
        if blom and R.random() < .02:
            for k in range(6): f.append(T.blad(V((x, y, z + .03)), ut(k * 1.047, .8).normalized(), UPP, .045, .04))
    return b, f
def flytta(bitar, x, y, z=0.): return [([V(q) + V((x, y, z)) for q in p], f) for p, f in bitar]
def stengrupp(R, lista, mat, platt=.72): return [T.sten(R, x, y, r, mat, platt) for x, y, r in lista]
def kantig(R, x, y, r, mat, hojd=.9):
    """ett taggigt lavablock"""
    from mathutils import noise
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=1); o = bpy.context.object; f = V((R.uniform(0, 99), R.uniform(0, 99), R.uniform(0, 99)))
    for v in o.data.vertices: p = v.co.copy(); c = noise.voronoi(p * 1.9 + f)[0]; v.co = p * (1 + .55 * (c[1] - c[0]) - .18 + .22 * noise.noise(p * 2.2 + f) + .10 * noise.noise(p * 7 + f) + .05 * noise.noise(p * 19 + f))
    o.scale = (r * R.uniform(.9, 1.25), r * R.uniform(.8, 1.1), r * hojd); o.location = (x, y, r * hojd * .3); o.rotation_euler = (0, 0, R.uniform(0, 6.28)); o.data.materials.append(mat); return o
def termitstack(R, H, mat):
    from mathutils import noise
    for x, y, h, b in ((0, 0, H, H * .30), (H * .2, .08, H * .62, H * .20), (-H * .17, -.05, H * .45, H * .18), (H * .05, -H * .12, H * .35, H * .17)):
        n, m = 60, 40; P, Y = [], []; f = V((R.uniform(0, 99), 0, 0))
        for i in range(n + 1):
            for j in range(m): s = i / n; v = 6.283 * j / m; e = ut(v); r = b * (1 - s ** 1.7) ** .8 * (1 + .45 * math.exp(-s * 9)); q = V((e.x * 1.6, e.y * 1.6, s * 3.2)) + f; P.append(V((x, y, s * h - .03)) + e * r * (1 + .32 * noise.noise(q) + .14 * noise.noise(q * 3.1)))
        for i in range(n):
            for j in range(m): Y.append((i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j))
        o = T.ark('termit', [(P, Y)], mat); o.data.polygons.foreach_set('use_smooth', [True] * len(Y)); lagg_ut(o)
def drivved(R, L=3.8, r=.15, mat=None):
    q = T.Ror(); P = boj(R, V((-L / 2, 0, r * .9)), V((1, .1, .03)), L, 14, .035); q.lagg(P, [r * (1 - .045 * i) for i in range(15)], 14, .5)
    for _ in range(7): p, d = pa(P, R.uniform(.35, 1)); w = R.uniform(-.2, 3.3); l = R.uniform(.2, .9); q.lagg(boj(R, p, V((R.uniform(.2, .9), math.cos(w), abs(math.sin(w)))), l, 5, .12), [r * .30 * (1 - i / 6.5) for i in range(6)], 6, .5)
    for _ in range(6): w = R.uniform(0, 6.28); q.lagg(boj(R, P[0], V((-.6, math.cos(w), math.sin(w))), R.uniform(.2, .5), 4, .15), [r * .34 * (1 - i / 5.5) for i in range(5)], 5, .5)
    q.objekt('ved', mat or bark('ved', [(.3, (.13, .115, .10)), (.5, (.29, .27, .24)), (.7, (.46, .43, .39))], (3, 14, 14)))
