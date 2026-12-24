# Växterna i Urtiden: de som fanns innan det fanns gräs och lövträd. Används av varldar.py (SAKER['urtiden']). Delarna de byggs av finns i trad.py och vaxtlara.py.
# Stenkol: fjällträd, sigillträd och jättefräken. Trias till krita: trädormbunkar, kottepalmer, araukarior, ginkgo och jättesekvojor. Allra äldst: svamptornen, som var de högsta som fanns på land.
import math, random, bpy
import numpy as np
from mathutils import Vector as V
import trad as T, vaxtlara as L
from vaxtlara import UPP, ut, visa
R = random.Random
ORMGRON = [(0, (.030, .085, .013)), (.5, (.065, .150, .022)), (1, (.15, .245, .045))]; ORMLJUS = [(0, (.055, .125, .016)), (.5, (.110, .205, .030)), (1, (.22, .30, .06))]; TORRBUNKE = [(0, (.19, .085, .022)), (.5, (.34, .17, .045)), (1, (.50, .30, .095))]
KOTTGRON = [(0, (.028, .070, .026)), (.5, (.055, .125, .045)), (1, (.13, .21, .085))]; BLAGRON = [(0, (.045, .085, .055)), (.5, (.085, .150, .090)), (1, (.18, .25, .155))]; KOTTE = [(0, (.34, .11, .018)), (.6, (.58, .24, .035)), (1, (.74, .40, .075))]
ARAUKGRON = [(0, (.014, .046, .018)), (.5, (.030, .082, .030)), (1, (.075, .145, .050))]; GINKGO = [(0, (.16, .20, .020)), (.45, (.36, .34, .028)), (.8, (.66, .50, .035)), (1, (.80, .62, .08))]; SEKVGRON = [(0, (.018, .052, .022)), (.5, (.036, .090, .034)), (1, (.085, .150, .055))]
FRAKGRON = [(0, (.045, .110, .024)), (.5, (.085, .185, .040)), (1, (.19, .28, .075))]; FJALLGRON = [(0, (.040, .090, .018)), (.5, (.085, .155, .032)), (1, (.18, .245, .065))]; SIV = [(0, (.085, .105, .025)), (.5, (.165, .180, .048)), (1, (.32, .30, .11))]; TORRSIV = [(0, (.22, .15, .055)), (.5, (.38, .27, .115)), (1, (.56, .43, .23))]
FJALLBARK = [(.10, (.045, .038, .030)), (.42, (.16, .135, .105)), (.75, (.30, .265, .215))]; ORMBARK = [(.3, (.032, .022, .016)), (.5, (.085, .058, .040)), (.7, (.17, .125, .085))]; KOTTBARK = [(.3, (.060, .045, .032)), (.5, (.155, .115, .080)), (.7, (.28, .215, .15))]
ARAUKBARK = [(.3, (.070, .060, .052)), (.5, (.175, .150, .130)), (.7, (.30, .27, .235))]; SEKVBARK = [(.3, (.085, .030, .016)), (.5, (.215, .085, .045)), (.7, (.36, .165, .095))]; SVAMP = [(.3, (.17, .135, .095)), (.5, (.33, .27, .20)), (.7, (.50, .43, .34))]
KOL = [(.3, (.012, .011, .011)), (.5, (.040, .036, .034)), (.7, (.115, .105, .100))]; BEN = [(.3, (.30, .25, .175)), (.5, (.56, .49, .375)), (.7, (.76, .70, .58))]

# ---------------- barken ----------------
def fjallbark(namn, farger, antal=11, hog=.34, rander=False):
    """fjällträdets bark: rutor på snedden i spiral upp längs stammen, eller sigillträdets raka rader av små märken"""
    def b(n, l, u):
        def m(op, a, b_=None, c=None):
            q = n.new('ShaderNodeMath'); q.operation = op
            for i, x in enumerate((a, b_, c)):
                if x is None: continue
                if isinstance(x, (int, float)): q.inputs[i].default_value = x
                else: l.new(x, q.inputs[i])
            return q.outputs[0]
        tc, s, no, d = [n.new(x) for x in ('ShaderNodeTexCoord', 'ShaderNodeSeparateXYZ', 'ShaderNodeTexNoise', 'ShaderNodeBsdfDiffuse')]; l.new(tc.outputs['Object'], s.inputs[0]); l.new(tc.outputs['Object'], no.inputs['Vector']); no.inputs['Scale'].default_value = 9; no.inputs['Detail'].default_value = 7
        v = m('MULTIPLY', m('ARCTAN2', s.outputs[1], s.outputs[0]), antal / 6.2832); z = m('MULTIPLY', s.outputs[2], 1 / hog)
        kant = lambda x: m('MULTIPLY', m('ABSOLUTE', m('SUBTRACT', m('FRACT', x), .5)), 2)      # 1 i kanten av rutan, 0 mitt i
        if rander: a, c = kant(v), kant(m('MULTIPLY', z, 1.6)); h = m('SUBTRACT', 1, m('MAXIMUM', m('POWER', a, 5), m('MULTIPLY', m('SUBTRACT', 1, m('SMOOTH_MIN', 1, m('ADD', a, m('MULTIPLY', c, 1.2)), .2)), .8)))
        else: a, c = kant(m('ADD', v, z)), kant(m('SUBTRACT', v, z)); h = m('SUBTRACT', 1, m('POWER', m('MAXIMUM', a, c), 2.6))
        h = m('MULTIPLY_ADD', h, .55, m('MULTIPLY', no.outputs[0], .55)); l.new(T.ramp(n, l, h, farger), d.inputs[0]); bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .9; bu.inputs['Distance'].default_value = .05; l.new(h, bu.inputs['Height']); l.new(bu.outputs[0], d.inputs['Normal']); l.new(d.outputs[0], u.inputs[0])
    return T.material(namn, b)
def tofs(namn, farger, r, langd, bredd, antal, fram=.5, fall=1.4, sorter=3):
    """en tofs av långa smala blad runt en gren som går längs +x"""
    m = T.bladmat(namn, farger, .4, .15); ut_ = []
    for i in range(sorter):
        b = []
        for k in range(antal): w = k * 2.39996; s = k / antal; b.append(T.strimla(V((.28 * langd * s, 0, 0)), V((fram * (.35 + 1.5 * s), math.cos(w), math.sin(w))).normalized(), langd * r.uniform(.7, 1.1), bredd, r, fall, 5, 1.5))
        ut_.append(T.ark(f'{namn}{i}', b, m))
    return ut_
def gaffel(ror, kv, r, p, d, langd, tjock, niva, vid=.42, tat=3, korta=.74):
    """grenar som delar sig i två, om och om igen, som de första träden gjorde"""
    P = T.boj(r, p, d, langd, 6, .035, 0, .02); ror.lagg(P, [tjock * (1 - .30 * i / 6) for i in range(7)], 9 if tjock > .05 else 6, .8); q, dd = T.pa(P, 1)
    if niva <= 2:
        for s in range(tat): c, e = T.pa(P, (s + .4) / tat); kv.lagg(c, e, .55 + .12 * niva + r.uniform(-.06, .06), r.uniform(0, 6))
    if niva == 0: kv.lagg(q, dd, 1.0, r.uniform(0, 6)); return
    a = dd.orthogonal().normalized(); w = r.uniform(0, 6.283); a = (a * math.cos(w) + dd.cross(a) * math.sin(w)).normalized()
    for sg in (-1, 1): gaffel(ror, kv, r, q, (dd + a * sg * vid * r.uniform(.8, 1.2) + V((r.gauss(0, .05), r.gauss(0, .05), .05))).normalized(), langd * korta * r.uniform(.88, 1.12), tjock * .66, niva - 1, vid * 1.04, tat, korta)

# ---------------- stenkolets skogar ----------------
def fjalltrad(fro, H, niva=5, krona=.22, grov=.018, unga=0):
    """fjällträd (Lepidodendron): en rak rutig stam och högst upp en krona där varje gren delar sig i två"""
    r = R(fro); ror, kv = T.Ror(), T.Kvistar(); P = L.stamlinje(r, r.uniform(0, 6), H * .70, .010, .015, n=20); g = H * grov; ror.lagg(P, [g * (1 - .36 * i / 20) * (1 + .75 * math.exp(-i * .8)) for i in range(21)], 24, 1); p, d = T.pa(P, 1); w0 = r.uniform(0, 6)
    for k in range(3): w = w0 + k * 2.094; gaffel(ror, kv, r, p, (d + ut(w) * .58).normalized(), H * krona * .42, g * .46, niva - 1, .46)
    for k in range(4): w = k * 1.571 + .4; ror.lagg([V((0, 0, g * 1.5)) + ut(w) * g * .5, ut(w) * g * 1.9 + UPP * g * .75, ut(w + .1) * g * 3.4 + UPP * g * .1, ut(w + .15) * g * 5 - UPP * g * .5], [g * .72, g * .62, g * .5, g * .4], 12, 1)
    ror.objekt('stam', fjallbark('bark', FJALLBARK, 12, H * .020)); kv.objekt('blad', tofs('tofs', FJALLGRON, r, .95, .035, 70, .7, 1.1))
    if unga: visa([('kotte', [L.klot(V(q) - UPP * .3, .10, 3.2) for q in r.sample(kv.p, unga)], [(0, (.12, .085, .03)), (1, (.25, .18, .07))], .05)])
def sigilltrad(fro, H, armar=2):
    """sigillträd (Sigillaria): en tjock stam med raka rader av märken, delad en gång, och en stor borste av meterlånga blad på varje topp"""
    r = R(fro); ror, kv = T.Ror(), T.Kvistar(); g = H * .030; P = L.stamlinje(r, 1, H * .58, .008, .01, n=16); ror.lagg(P, [g * (1 - .20 * i / 16) * (1 + .5 * math.exp(-i * .8)) for i in range(17)], 26, 1); p, d = T.pa(P, 1); w = r.uniform(0, 6)
    for k in range(armar):
        Q = T.boj(r, p - UPP * g, (d + ut(w + k * 6.283 / armar) * .62).normalized(), H * r.uniform(.22, .30), 9, .02, 0, .16); ror.lagg(Q, [g * (.78 - .12 * i / 9) for i in range(10)], 20, 1); q, dd = T.pa(Q, 1)
        for j in range(5): kv.lagg(q - dd * (.30 * j - .1), dd, 1.05 + .05 * j, j * 1.1)
        visa([(f'kott{k}', [L.klot(q - dd * 1.7 + ut(j * .785) * g * 1.0 - UPP * r.uniform(0, .5), .085, 2.6) for j in range(8)], KOTTE, .05)])
    ror.objekt('stam', fjallbark('bark', [(.10, (.050, .046, .038)), (.42, (.15, .145, .115)), (.75, (.28, .275, .22))], 18, .22, True)); kv.objekt('blad', tofs('borst', FJALLGRON, r, 1.75, .042, 130, .55, 1.0))
def jattefraken(fro, H, varv=17, spret=.19, stammar=1):
    """jättefräken (Calamites): en ledad stam med kransar av grenar, och på grenarna kransar av smala blad"""
    r = R(fro); kv = T.Kvistar(); mat = T.bladmat('krans', FRAKGRON, .45, .1); kvistar = []
    for i in range(3):
        b = [([V((0, -.004, 0)), V((0, .004, 0)), V((.62, 0, 0))], [(0, 1, 2)])]
        for k in range(9):
            for j in range(9): w = j * .698 + k * .35; b.append(T.strimla(V((.04 + .066 * k, 0, 0)), V((.75, math.cos(w), math.sin(w))).normalized(), .15 * (1 - .06 * k) * r.uniform(.8, 1.15), .016, r, .5, 3, 1))
        kvistar.append(T.ark(f'krans{i}', b, mat))
    for st in range(stammar):
        ror = T.Ror(); h = H * (1 if st == 0 else r.uniform(.5, .8)); m = V((0, 0, 0)) if st == 0 else ut(st * 2.4) * H * .10; P = [m + V((math.sin(i * .4) * .02, 0, h * i / 60)) for i in range(61)]; g = h * .020; led = [h * (.10 + .88 * (k / varv) ** .92) for k in range(varv + 1)]
        ror.lagg(P, [g * (1 - .86 * (i / 60) ** 1.3) * (1 + .13 * max(math.exp(-((q.z - z) / (.012 * h)) ** 2) for z in led)) for i, q in enumerate(P)], 18, 1); ror.objekt(f'stam{st}', L.bark(f'st{st}', [(.3, (.055, .085, .030)), (.5, (.125, .165, .060)), (.7, (.24, .26, .11))], (16, 16, .5)))
        gr = T.Ror()
        for k, z in enumerate(led[2:]):
            u = (k + 2) / varv; n = 14; l = h * spret * (1.05 - u) ** .8 * min(1, .38 + u * 1.9)
            for j in range(n):
                w = j * 6.283 / n + k * .29; Q = T.boj(r, m + UPP * z, ut(w, T.lerp(-.05, .8, u)), l, 6, .03, 0, .10); gr.lagg(Q, [.012 * (1 - i / 8) for i in range(7)], 4, .4); s = .22
                while s < 1.02: q, dd = T.pa(Q, s); kv.lagg(q, dd, .85 * r.uniform(.8, 1.15) * T.lerp(1, .6, u), r.uniform(0, 6)); s += .36 / max(l, .3)
        gr.objekt(f'gren{st}', L.bark(f'gr{st}', [(.3, (.05, .09, .03)), (.6, (.12, .18, .06))]))
    kv.objekt('blad', kvistar)
def fraken(fro, antal, bredd, H=(1.1, 2.2), l=.24, farger=FRAKGRON):
    """åkerfräknens stora släktingar: ledade strån med kransar, i stället för vass"""
    r = R(fro); ror = T.Ror(); b = [[], [], []]; topp = []
    for k in range(antal):
        w, q = r.uniform(0, 6.283), r.random() ** .6 * bredd; h = r.uniform(*H); P = T.boj(r, ut(w) * q - UPP * .1, V((math.cos(w) * .10 * q / bredd + r.gauss(0, .04), math.sin(w) * .10 * q / bredd + r.gauss(0, .04), 1)), h, 8, .012); ror.lagg(P, [.016 - .0012 * i for i in range(9)], 5); n = int(h / .105)
        for j in range(2, n):
            s = j / n; c, d = T.pa(P, s); ll = l * (1.08 - s) ** .6 * min(1, .35 + s * 1.6)
            for i in range(12): v = i * .5236 + j * .26; b[k % 3].append(T.strimla(c, (ut(v) + UPP * T.lerp(.25, .9, s)).normalized(), ll * r.uniform(.85, 1.1), .013, r, .35, 3, 1.5))
        if r.random() < .25: topp.append(L.klot(T.pa(P, 1)[0] + UPP * .04, .026, 2.4))
    ror.objekt('stra', L.bark('stra', [(.3, (.07, .11, .035)), (.5, (.14, .19, .06)), (.7, (.24, .27, .11))], (9, 9, 1))); visa([('f', x, farger, .45, .05) for x in b] + [('t', topp, KOTTE, .05)])

# ---------------- ormbunkar och kottepalmer ----------------
def urblad(r, p, w, lyft, langd, hang=1., bred=.30, fin=.024, n=24):
    """ett ormbunksblad: småblad på småblad. lyft = hur brant det går ut från stammen"""
    d = (ut(w) + UPP * lyft).normalized(); P = [p.copy()]; b = []
    for i in range(n): d = (d - UPP * hang * (.02 + .11 * (i / n) ** 1.4)).normalized(); P.append(P[-1] + d * (langd / n))
    for i in range(2, n + 1):
        s = i / n; q, dd = T.pa(P, s); sida = dd.cross(UPP); sida = V((1, 0, 0)) if sida.length < .05 else sida.normalized(); upp = sida.cross(dd); lb = langd * bred * math.sin(min(1, (s - .02) * 1.02) ** .60 * math.pi) ** .85 + .01
        for sg in (-1, 1):
            e = (sida * sg + dd * .40 + upp * .12 - UPP * r.uniform(.05, .30)).normalized(); m = max(3, int(lb / fin)); b.append(([q - dd * .008, q + dd * .008, q + e * lb], [(0, 1, 2)])); v = langd / n * .78
            for j in range(m): t = (j + .5) / m; c = q + e * (lb * t); x = v * (1 - t * .72); k = fin * .46; b.append(([c - e * k, c + e * k, c + (dd + e * .35) * x], [(0, 1, 2)])); b.append(([c - e * k, c + e * k, c - (dd - e * .35) * x], [(0, 1, 2)]))
    for i in range(n): a = (P[i + 1] - P[i]).cross(UPP); a = a.normalized() * (.016 * (1 - i / n) + .004) if a.length > 1e-6 else V((.01, 0, 0)); b.append(([P[i] - a, P[i] + a, P[i + 1] + a, P[i + 1] - a], [(0, 1, 2, 3)]))
    return b
def tradormbunke(fro, H, langd, antal=20, tjock=.13, lut=.03, farger=ORMGRON, m=V((0, 0, 0)), namn='o', torra=6):
    """en trädormbunke: svart luden stam, en krona av stora blad och några hoprullade i mitten"""
    r = R(fro); P = L.stamlinje(r, r.uniform(0, 6), H, .012, lut, m, stil=1); ror = T.Ror(); ror.lagg(P, [tjock * (1 + .55 * math.exp(-i * .5) - .15 * i / 14) for i in range(15)], 16, 1); topp = P[-1]; w0 = r.uniform(0, 6)
    for k in range(antal): u = k / antal; visa([(f'{namn}{k}', urblad(r, topp + UPP * .05 * (1 - u), w0 + k * 2.39996, T.lerp(2.0, .10, u ** .8) + r.gauss(0, .06), langd * r.uniform(.88, 1.08) * T.lerp(.72, 1, min(1, u * 2.5)), T.lerp(.9, 1.2, u)), farger, .45, .1)])
    for k in range(torra): visa([(f'{namn}t{k}', urblad(r, topp - UPP * .15, r.uniform(0, 6.28), -1.1, langd * .62, .5, .20, .05, 14), TORRBUNKE, .2)])
    for k in range(3):      # de nya bladen är hoprullade
        w = w0 + k * 2.1; Q = [topp + ut(w) * .06 + UPP * (.55 * i / 8) for i in range(9)]; c = Q[-1] + ut(w) * .09; Q += [c - ut(w) * .09 * math.cos(a) * q + UPP * .09 * math.sin(a) * q for a, q in ((i * .55, 1 - i * .055) for i in range(1, 15))]; ror.lagg(Q, [.022 - .0006 * i for i in range(len(Q))], 7)
    ror.objekt(namn + 'stam', L.bark(namn + 'stam', ORMBARK, (12, 12, 4), 0, 1)); return r
def kottepalm(fro, H, langd, antal=42, tjock=.30, farger=KOTTGRON, kotte=.5, styv=.45, m=V((0, 0, 0)), namn='c'):
    """en kottepalm: låg tjock stam, styva blad och en stor kotte mitt i"""
    r = R(fro); ror = T.Ror(); n = 16; P = [m + UPP * (H * i / n - .05) for i in range(n + 1)]; ror.lagg(P, [tjock * (1.02 + .10 * (i % 2)) * (1 - .22 * (i / n) ** 3) for i in range(n + 1)], 22, 1); ror.objekt(namn + 'stam', fjallbark(namn + 'stam', KOTTBARK, 9, .13)); topp = P[-1]
    for k in range(antal): u = k / antal; h = math.radians(T.lerp(74, 2, u ** .8) + r.gauss(0, 4)); v = k * 2.39996; e = ut(v) * math.cos(h) + UPP * math.sin(h); visa([(f'{namn}{k}', L.fjaderblad(r, topp + ut(v) * tjock * .4, e, langd * r.uniform(.88, 1.08), styv, .42, 1.7, .06), farger, .35, .35)])
    if kotte: visa([(namn + 'k', [L.klot(topp + UPP * kotte * .55 + V((math.cos(j * 2.4) * kotte * .24 * math.sin(math.pi * (.08 + .88 * j / 90)), math.sin(j * 2.4) * kotte * .24 * math.sin(math.pi * (.08 + .88 * j / 90)), kotte * (j / 90 - .35))), kotte * .062, 1, 4, 6) for j in range(90)], KOTTE, .05, .1)])
    return r
def bunkar(fro, lista, farger=ORMGRON, hang=1.):
    """låga ormbunkar: [(x, y, storlek)]"""
    r = R(fro); b = []
    for x, y, q in lista:
        w0 = r.uniform(0, 6)
        for k in range(11): b += urblad(r, V((x, y, 0)), w0 + k * .571 + r.gauss(0, .12), r.uniform(.9, 2.6), q * r.uniform(.75, 1.1), hang, .27, .034, 17)
    visa([('b', b, farger, .45)])

# ---------------- barrträden ----------------
def araukaria(fro, H, bredd=.27, stam=.62, klungor=30):
    """araukaria: hög bar stam och ett platt paraply av grenar med hårda, spetsiga fjäll"""
    r = R(fro); ror, kv = L.paraply(r, H, stam, bredd, .085, 10, klungor, 62, 1.25, .017, kupol=.62, krok=.35); ror.objekt('stam', L.bark('b', ARAUKBARK, (5, 5, 5), 2.4)); m = T.bladmat('fjall', ARAUKGRON, .12, .45); kv.objekt('blad', [T.barrkvist(f'k{i}', m, r, .55, .075, 110, 3, .013, 38) for i in range(4)])
def araukaria_ung(fro, H):
    """en ung araukaria: glesa våningar av grenar hela vägen upp"""
    r = R(fro); ror, kv = T.gran(r, H, bredd=.25, tat=.55, nerifran=.10); ror.objekt('stam', L.bark('b', ARAUKBARK, (5, 5, 5), 2.4)); m = T.bladmat('fjall', ARAUKGRON, .12, .45); kv.objekt('blad', [T.barrkvist(f'k{i}', m, r, .42, .060, 100, 2, .012, 42) for i in range(4)])
def sekvoja(fro, H):
    r = R(fro); ror, kv = T.gran(r, H, bredd=.125, tat=1.05, nerifran=.34); ror.lagg([UPP * (H * .55 * i / 14) for i in range(15)], [H * .026 * (1 - .40 * i / 14) * (1 + .9 * math.exp(-i * .9)) for i in range(15)], 26, 1); L.rotben(r, H * .030, H * .30, 9, L.bark('rot', SEKVBARK, (6, 6, .8)), .6)
    ror.objekt('stam', L.bark('b', SEKVBARK, (6, 6, .5))); m = T.bladmat('barr', SEKVGRON, .2, .3); kv.objekt('blad', [T.barrkvist(f'k{i}', m, r, .40, .034, 90, 5, .0065, 55) for i in range(4)])
def ginkgo(fro, H, b):
    r = R(fro); ror, kv = L.klungtrad(r, H, b, .80, 54, 84, .95, .016, .15, .80, .32); ror.objekt('stam', L.bark('b', ARAUKBARK, (5, 5, 1.6))); m = T.bladmat('solf', GINKGO, .5, .15); sorter = []
    for i in range(4):      # solfjädersformade blad
        bl = []
        for k in range(26):
            p = V((.46 * k / 26, 0, 0)); w = r.uniform(0, 6.283); d = V((r.uniform(.1, .8), math.cos(w), math.sin(w))).normalized(); u = V((r.gauss(0, .5), r.gauss(0, .5), 1)).normalized(); s = d.cross(u).normalized(); l = r.uniform(.07, .115); c = p + d * l * .55; bl.append(([c] + [c + (d * math.cos(a) + s * math.sin(a)) * l * (.92 if a == 0 else 1) for a in (-1.05, -.55, -.12, 0, .12, .55, 1.05)], [(0, j, j + 1) for j in range(1, 7)]))
        sorter.append(T.ark(f'g{i}', bl, m))
    kv.objekt('blad', sorter)

# ---------------- det som är äldre än träden, och det som är dött ----------------
def svamptorn(fro, lista):
    """Prototaxites: ett svamptorn, upp till åtta meter, långt innan det fanns träd. lista = [(x, y, höjd)]"""
    from mathutils import noise
    r = R(fro); mat = L.bark('svamp', SVAMP, (7, 7, .8), 0, 1)
    for x, y, h in lista:
        n, m = 70, 34; f = V((r.uniform(0, 99), 0, 0)); g = h * .085; P, Y = [], []
        for i in range(n + 1):
            s = i / n; k = g * (1 + .45 * math.exp(-s * 12) - .22 * s) * (max(0., 1 - ((s - .90) / .10) ** 2) ** .5 if s > .90 else 1)
            for j in range(m): v = 6.283 * j / m; e = ut(v); q = V((e.x * .8, e.y * .8, s * h * .8)) + f; P.append(V((x + math.sin(s * 2.4) * g * .4, y, s * h - .03)) + e * k * (1 + .20 * noise.noise(q) + .10 * noise.noise(V((e.x * 3, e.y * 3, s * h * .4)) + f)))
        for i in range(n):
            for j in range(m): Y.append((i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j))
        o = T.ark('svamp', [(P, Y)], mat); o.data.polygons.foreach_set('use_smooth', [True] * len(Y)); L.lagg_ut(o)
def dott(fro, H, niva=3, bark=KOL):
    """ett bränt träd: bara stammen och grenarna är kvar"""
    r = R(fro); ror = T.Ror(); g = H * .030
    def gren(p, d, l, t, k):
        P = T.boj(r, p, d, l, 7, .11, 0, .04); ror.lagg(P, [t * (1 - .62 * i / 7) for i in range(8)], 10 if k == niva else 6, .8)
        if k: [gren(*(lambda q, e: (q, (e * .7 + ut(r.uniform(0, 6.28), r.uniform(-.1, .5))).normalized()))(*T.pa(P, r.uniform(.42, .98))), l * r.uniform(.36, .58), t * .42, k - 1) for _ in range(5 if k == niva else 3)]
    gren(V((0, 0, -.1)), V((.08, 0, 1)), H * .80, g, niva); ror.objekt('stam', L.bark('b', bark, (6, 6, 2), 0, 1))
def skelett(fro, L_=5.4):
    """benen efter en dinosaurie som ligger halvt begravd: ryggraden, revbenen, svansen och skallen"""
    r = R(fro); q = T.Ror(); rygg = [V((L_ * (s - .5) - .62, .22 * math.sin(s * 5), .10 + 1.02 * math.sin(min(1, max(0, (s - .16) / .62)) * math.pi) ** .8)) for s in (i / 40 for i in range(41))]
    for i in range(1, 40): p, d = rygg[i], (rygg[i + 1] - rygg[i - 1]).normalized(); q.lagg([p - d * .050, p - d * .02, p + d * .02, p + d * .050], [.045, .070, .070, .045], 9); h = .10 + .20 * max(0, math.sin(i / 40 * math.pi)); q.lagg([p, p + UPP * h * .6 - d * .03, p + UPP * h - d * .06], [.030, .026, .010], 5)
    for k in range(11):
        s = .30 + .036 * k; p = rygg[int(s * 40)]; b = .60 * math.sin(math.pi * (.16 + .74 * k / 10)) + .16
        for sg in (-1, 1):
            Q = [p + V((-.10 * a, sg * b * math.sin(a * 1.75), -p.z * (1 - math.cos(a * 1.62)) * .98)) for a in (j / 9 for j in range(10))]
            if r.random() < .16: Q = Q[:6]
            q.lagg(Q, [.036 * (1 - .45 * j / 9) for j in range(len(Q))], 6)
    k = rygg[-1] + V((.02, .02, .06)); mm = 14; m = 22      # skallen: över- och underkäke med tänder, och ett mörkt hål för ögat
    for hog, z0, sg in (((.17, .34, .40, .36, .27, .22, .20, .13), .10, 1), ((.10, .12, .11, .10, .10, .10, .09, .05), .02, -1)):
        P, Y = [], []
        for i in range(m + 1):
            t = i / m; h = np.interp(t, [0, .10, .24, .40, .58, .76, .92, 1], hog); b = np.interp(t, [0, .12, .3, .6, .9, 1], [.13, .25, .24, .15, .11, .04])
            for j in range(mm): v = 6.283 * j / mm; P.append(k + V((1.45 * t, math.cos(v) * b, z0 + (0 if sg > 0 else -.16 * (1 - t) - .14 * t) + sg * h * (.42 + .5 * math.sin(v)) + (.05 * (1 - t) if sg > 0 else 0))))
        for i in range(m):
            for j in range(mm): Y.append((i * mm + j, i * mm + (j + 1) % mm, (i + 1) * mm + (j + 1) % mm, (i + 1) * mm + j))
        o = T.ark('skalle', [(P, Y)], L.bark('skalle', BEN, (5, 5, 5), 0, .5)); o.data.polygons.foreach_set('use_smooth', [True] * len(Y)); L.lagg_ut(o)
        for j in range(11):
            for y in (-1, 1): t = .36 + .058 * j; c = k + V((1.45 * t, y * np.interp(t, [0, .12, .3, .6, .9, 1], [.13, .25, .24, .15, .11, .04]) * .8, z0 + (.02 if sg > 0 else -.12))); q.lagg([c, c + V((-.01, 0, -.12 if sg > 0 else .08))], [.020, .002], 5)
    halor = [L.klot(k + V((1.45 * t, y * w, .10 + h)), g, 1.1, 8, 12) for t, w, h, g in ((.25, .215, .26, .085), (.46, .165, .19, .075), (.86, .10, .13, .035)) for y in (-1, 1)]; L.lagg_ut(T.ark('hal', halor, L.bark('hal', [(.3, (.02, .015, .01)), (.7, (.05, .035, .025))])))
    for p, d, l in ((V((L_ * .10 - .6, .55, .05)), V((.9, .3, .02)), .9), (V((-L_ * .08 - .6, -.65, .05)), V((.6, -.6, .02)), 1.0)): Q = T.boj(r, p, d, l, 8, .02); q.lagg(Q, [.05 * f for f in (1.7, 1.2, .9, .8, .8, .8, .95, 1.4, 1.6)], 9)
    q.objekt('ben', L.bark('ben', BEN, (6, 6, 6), 0, .5))
def bo(fro):
    """ett dinosauriebo: en ring av jord och blad med ägg i"""
    r = R(fro); mat = L.stensort([(.075, .050, .032), (.17, .115, .070), (.27, .20, .125)]); n, m = 26, 60; P, Y = [], []
    for i in range(n + 1):
        for j in range(m): s = i / n; v = 6.283 * j / m; P.append(ut(v) * (1.02 * s) * (1 + .05 * math.sin(v * 3) + .03 * math.sin(v * 7)) + UPP * (.34 * math.exp(-((s - .66) / .17) ** 2) + .05 * math.sin(v * 11 + s * 9) * s * (1 - s) * 2 + .05 * (1 - s) - .10 * max(0, s - .85) / .15))
    for i in range(n):
        for j in range(m): Y.append((i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j))
    o = T.ark('bo', [(P, Y)], mat); o.data.polygons.foreach_set('use_smooth', [True] * len(Y)); L.lagg_ut(o)
    agg = [L.klot(V((x, y, .14)), .125, 1.35, 12, 16) for x, y in [(0, 0)] + [(math.cos(k * 1.047) * .30, math.sin(k * 1.047) * .30) for k in range(6)]]; o = T.ark('agg', agg, L.bark('agg', [(.36, (.36, .24, .13)), (.46, (.74, .66, .50)), (.7, (.86, .80, .66))], (14, 14, 14), 0, .1)); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); L.lagg_ut(o)
    visa([('b', sum([L.flytta(urblad(r, V((0, 0, 0)), r.uniform(0, 6.28), .25, r.uniform(.35, .6), 1.4, .28, .04, 10), math.cos(v) * .74, math.sin(v) * .74, .22) for v in (k * .449 for k in range(14))], []), TORRBUNKE, .3)])
def stromatoliter(fro, lista):
    """stromatoliter: rundade kuddar som bakterier byggde i grunt vatten, det äldsta livet man kan se"""
    r = R(fro); m = L.stensort([(.055, .050, .034), (.15, .135, .090), (.27, .245, .165)], (.085, .105, .030), 1.3)
    for x, y, q in lista: o = T.sten(r, x, y, q, m, .95); o.location.z = q * .30
def matta(fro, b, d, n, farger=ORMGRON):
    """mossor och krypande lummer som täcker marken, för det finns inget gräs"""
    r = R(fro); m, _ = L.matta(r, b, d, n, .040); s = []
    for _ in range(n // 9): x, y = r.uniform(-b, b), r.uniform(-d, d); s.append(T.strimla(V((x, y * math.sqrt(max(.05, 1 - (x / b) ** 2)), .02)), V((r.gauss(0, .3), r.gauss(0, .3), 1)), r.uniform(.07, .17), .016, r, .5, 3))
    visa([('m', m, farger, .35), ('s', s, ORMLJUS, .4)])
