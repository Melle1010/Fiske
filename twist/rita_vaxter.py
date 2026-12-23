# Växterna till Amazonas eget påhitt (prototyp/varldar/amazonas/twist.js): fruktträdet som lutar ut över vattnet, sett rakt uppifrån till kartan, och
# grenarna som hänger ner över båten i 3D-vyn. Byggs med samma delar och samma sex ljus som resten av naturen (natur/vaxtlara.py, trad.py, uppifran.py).
# Kör:  python twist/rita_vaxter.py <mapp> [prov] [namn ...]     och sedan  python twist/vaxtbilder.py <mapp>     (cirka fem minuter, behöver bpy)
import sys, os, math, random
HAR = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HAR, '..', 'natur'))
MAPP, PROV = sys.argv[1], 'prov' in sys.argv; VALDA = [a for a in sys.argv[2:] if a != 'prov']
sys.argv = [sys.argv[0], MAPP] + (['prov'] if PROV else []) + ['varld=amazonas']
import uppifran as U, rita_natur as N, trad as T, vaxtlara as L, varldar as W, bpy
from mathutils import Vector as V
R = random.Random; UPP = L.UPP
LOV = [(0, (.040, .098, .012)), (.5, (.080, .165, .020)), (1, (.165, .260, .038))]; BARK = W.GRABARK
MOGEN = [(0, (.78, .085, .010)), (.45, (.88, .19, .012)), (1, (.94, .37, .02))]      # orange och rött: lyser mot allt det gröna

def fruktmat(namn, hall=False):
    def b(n, l, u):
        if hall: h = n.new('ShaderNodeHoldout'); l.new(h.outputs[0], u.inputs[0]); return
        i = n.new('ShaderNodeObjectInfo'); g = n.new('ShaderNodeNewGeometry'); d = n.new('ShaderNodeBsdfDiffuse'); l.new(T.ramp(n, l, g.outputs['Random Per Island'], MOGEN), d.inputs[0]); s = n.new('ShaderNodeBsdfGlossy'); s.inputs['Roughness'].default_value = .28; s.inputs[0].default_value = (1, .95, .85, 1)
        m = n.new('ShaderNodeMixShader'); m.inputs[0].default_value = .07; l.new(d.outputs[0], m.inputs[1]); l.new(s.outputs[0], m.inputs[2]); l.new(m.outputs[0], u.inputs[0])
    return T.material(namn, b)
def frukter(platser, r0, mat):
    """runda frukter i klasar. platser = [(mitt, antal, spridning)]"""
    r = R(77); P, Y = [], []
    for c, n, s in platser:
        lagda = []
        for _ in range(n * 8):
            if len(lagda) >= n: break
            q = c + V((r.gauss(0, s), r.gauss(0, s), r.gauss(0, s * .7))); k = r0 * r.uniform(.85, 1.12)
            if any((q - a).length < (k + b) * .86 for a, b in lagda): continue
            lagda.append((q, k)); p, y = L.klot(q, k, 1.06, 9, 14); o = len(P); P += p; Y += [tuple(i + o for i in f) for f in y]
    o = T.ark('frukt', [(P, Y)], mat); o.data.polygons.foreach_set('use_smooth', [True] * len(Y)); L.lagg_ut(o); return o

# ---------------- trädet: foten i origo på stranden, och kronan ut över vattnet åt +x ----------------
def fruktträd(fro, lager):
    """lager = 'trad' (utan frukt) eller 'frukt' (bara frukterna, det som löven skymmer är borta)"""
    r = R(fro); ror, kv = T.Ror(), T.Kvistar(); stam = [V((0, 0, 0)), V((.35, .05, 1.6)), V((1.1, .1, 3.2)), V((2.2, 0, 4.7)), V((3.5, -.1, 5.8))]
    P = []; Q = [2 * stam[0] - stam[1]] + stam + [2 * stam[-1] - stam[-2]]
    for i in range(4):
        a, b, c, d = Q[i:i + 4]
        for k in range(6): t = k / 6; P.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    P.append(stam[-1]); ror.lagg(P, [.30 * (1 - .55 * i / 24) * (1 + .7 * math.exp(-i * .8)) for i in range(25)], 14, 1); topp = []
    for k in range(27):      # klungorna: en avlång krona som är lägst längst ut, som en gren tung av frukt
        u = ((k + .5) / 27) ** .55; v = k * 2.39996 + r.gauss(0, .2); x = 3.7 + math.cos(v) * 4.6 * u; y = math.sin(v) * 3.7 * u; z = 7.7 - 2.6 * u ** 2 - .10 * max(0, x - 4) + r.gauss(0, .22); c = V((x, y, z)); k_ = r.uniform(.95, 1.55)
        L.klunga(kv, r, c, k_, k_ * .62, int(92 * r.uniform(.8, 1.2)), .95, .25); L.gren_till(ror, r, T.pa(P, r.uniform(.55, .98))[0], c, .07, .012, .45, 6); topp.append((c, k_, u, v))
    for n, (c, k_, u, v) in enumerate(topp): 
        for _ in range(2): ror.lagg(T.boj(r, c, V((r.gauss(0, 1), r.gauss(0, 1), r.uniform(-.2, .6))), k_ * .8, 4, .14), [.014, .012, .009, .006, .004], 4, .3)
    tacker = fruktmat('hall', True) if lager == 'frukt' else None
    ror.objekt('stam', tacker or L.bark('b', BARK, (5, 5, 2))); kvistar = W.kvist('k', LOV, r, .5, 18, .24, .105, blank=.4)
    if tacker:
        for q in kvistar: q.data.materials.clear(); q.data.materials.append(tacker)
    kv.objekt('blad', kvistar)
    if lager == 'frukt':
        val = [(c + V((math.cos(v) * k_ * .55, math.sin(v) * k_ * .55, k_ * .50)), r.randint(4, 7), .30) for c, k_, u, v in topp if u > .30 and r.random() < .78]; frukter(val, .235, fruktmat('frukt'))

# ---------------- grenar från sidan: kommer in uppifrån och hänger ner ----------------
def gren(fro, L0, hang, blad, frukt=0, sort=LOV):
    r = R(fro); ror, kv = T.Ror(), T.Kvistar(); klasar = []
    for g, (x, y, v, lang) in enumerate(((-L0 * .50, 0, -.22, 1), (-L0 * .34, .25, -.62, .74), (-L0 * .18, -.2, -.05, .62))):
        P = T.boj(r, V((x, y, 2.35 + .12 * g)), V((math.cos(v), r.gauss(0, .12), math.sin(v))), L0 * lang, 18, .035, hang / 18 * 1.5); ror.lagg(P, [.030 * lang * (1 - .82 * i / 18) + .003 for i in range(19)], 7, .8)
        for k in range(int(26 * lang)):
            s = .10 + .90 * (k + .5) / (26 * lang); p, d = T.pa(P, min(1, s)); sg = -1 if k % 2 else 1; ut_ = (d * .75 + V((r.gauss(0, .3), sg * .55 + r.gauss(0, .3), r.uniform(-.95, .25)))).normalized(); l = r.uniform(.26, .52) * (1.2 - .5 * s)
            q = T.boj(r, p, ut_, l, 5, .06, .11); ror.lagg(q, [.007, .006, .005, .004, .003, .002], 4, .3); kv.lagg(q[1], ut_, l / .42, r.gauss(0, .9)); kv.lagg(q[-1], (q[-1] - q[-2]).normalized(), l / .52, r.gauss(0, .9))
            if frukt and k % 4 == 1 and s > .2: klasar.append((q[-1] - UPP * .10, r.randint(3, 5), .055))
    ror.objekt('g', L.bark('b', W.BRUNBARK, (12, 12, 5))); kv.objekt('blad', W.kvist('k', sort, r, .42, *blad, blank=.45))
    if frukt: frukter(klasar, .052, fruktmat('frukt'))
def lian(fro, n, H):
    """slingerväxter med blad, rakt ner"""
    r = R(fro); ror, kv = T.Ror(), T.Kvistar()
    for i in range(n):
        x = (i - (n - 1) / 2) * .34 + r.gauss(0, .06); h = H * r.uniform(.55, 1); P = [V((x + math.sin(k * .7 + i) * .05, math.cos(k * .5 + i) * .05, H + .1 - h * k / 14)) for k in range(15)]; ror.lagg(P, [.009] * 15, 5)
        for k in range(int(h * 15)): p, d = T.pa(P, (k + .5) / (h * 15)); w = r.uniform(0, 6.283); kv.lagg(p, L.ut(w, r.uniform(-.9, .0)), r.uniform(.6, 1.05), r.gauss(0, .6))
    ror.objekt('l', L.bark('b', W.BRUNBARK, (12, 12, 5))); kv.objekt('blad', W.kvist('k', W.LJUSGRON, r, .24, 9, .115, .075, blank=.45))

UPPE = {'frukttrad': (lambda: fruktträd(5, 'trad'), 12.8, 720), 'frukttrad-frukt': (lambda: fruktträd(5, 'frukt'), 12.8, 720)}      # (bygg, sida i meter, pixlar). Bilden är flyttad så att kronan ligger mitt i
SIDA = {'gren1': (lambda: gren(11, 3.0, .85, (20, .17, .072)), 2.7, 4.0, 640), 'gren2': (lambda: gren(12, 2.6, 1.35, (18, .19, .080), 0, W.DJUNGEL), 2.7, 4.0, 640), 'lian': (lambda: lian(13, 4, 2.6), 2.7, 2.0, 640), 'fruktgren': (lambda: gren(14, 2.7, 1.05, (18, .19, .082), 1), 2.7, 4.0, 640)}
if __name__ == '__main__':
    sida_ljus = {'H': (1, .25, -.18), 'V': (-1, .25, -.18), 'U': (.05, .35, -1), 'F': (.15, 1, -.45), 'B': (-.1, -1, -.45)}; upp_ljus = dict(N.LJUS)
    for namn, (bygg, *m) in {**UPPE, **SIDA}.items():
        if VALDA and namn not in VALDA: continue
        N.LJUS.clear(); N.LJUS.update(upp_ljus if namn in UPPE else sida_ljus); sc = N.tom(); sc.cycles.samples = 20 if PROV else 72; bygg()
        if namn in UPPE:
            for o in sc.collection.objects:
                if o.type == 'MESH' and o.name != 'mark': o.location.x -= 3.7
            U.fota(sc, namn, *m)
        else:
            for o in sc.collection.objects:
                if o.name == 'mark': o.hide_render = True
            N.fota(sc, namn, *m)
