# Vad som växer i de andra världarna, och hur det fotograferas. Används av rita_natur.py och uppifran.py när man skriver  varld=<id>.
# SAKER[värld][namn] = (bygg, höjd, bredd i meter, bildens höjd i pixlar, så många grader uppifrån): från sidan, till 3D-vyn
# UPPIFRAN[värld][namn] = (bygg, sida i meter, pixlar): rakt uppifrån, till kartan. Träden är desamma, men vass och gräs är större tuvor där
import random, math
from mathutils import Vector as V
import trad as T, vaxtlara as L, rita_natur as N
from vaxtlara import UPP, ut, visa
R = random.Random
SAKER, UPPIFRAN = {}, {}
def kvist(namn, farger, r, langd=.42, antal=22, l=.095, b=.05, genom=.42, hang=.2, blank=.22, sorter=4): m = T.bladmat(namn, farger, genom, blank); return [T.bladkvist(f'{namn}{i}', m, r, langd, antal, l, b, hang) for i in range(sorter)]
def trad(par, barken, kvistar): r, q = par; r.objekt('stam', barken); q.objekt('blad', kvistar); return q
def upp_av(varld, trad_, laga, px=448): UPPIFRAN[varld].update({n: (SAKER[varld][n][0], SAKER[varld][n][2] * 1.12, px) for n in trad_}); UPPIFRAN[varld].update({n: (SAKER[varld][n][0], SAKER[varld][n][2] * 1.1, 256) for n in laga})

# ================= AMAZONAS: tät regnskog, palmer, lianer, jättenäckrosor, och kargt högt uppe i Anderna =================
DJUNGEL = [(0, (.020, .058, .010)), (.5, (.042, .108, .016)), (1, (.095, .180, .030))]; LJUSGRON = [(0, (.050, .110, .014)), (.5, (.090, .180, .024)), (1, (.175, .265, .045))]; MORKGRON = [(0, (.012, .040, .010)), (.5, (.026, .072, .015)), (1, (.060, .125, .024))]
OLIV = [(0, (.045, .075, .016)), (.5, (.085, .130, .028)), (1, (.16, .20, .05))]; IPE = [(0, (.55, .30, .008)), (.6, (.80, .50, .015)), (1, (.90, .66, .06))]; RODSKOTT = [(0, (.050, .095, .015)), (.72, (.10, .16, .03)), (.86, (.26, .09, .03)), (1, (.38, .12, .05))]
GRABARK = [(.3, (.10, .092, .080)), (.5, (.23, .215, .19)), (.7, (.38, .36, .32))]; BRUNBARK = [(.3, (.050, .038, .028)), (.5, (.125, .095, .070)), (.7, (.22, .18, .14))]
def a_kapok():
    r = R(1); q = trad(L.paraply(r, 22, .60, .36, .095, 8, 40, 110, 1.05, .0175, kupol=.55, krok=.6), L.bark('b', GRABARK, (4, 4, 1.4)), kvist('k', LJUSGRON, r, .5, 24)); L.rotben(r, .42, 22, 7, L.bark('r', GRABARK, (4, 4, 1.4))); L.lianer(r, q, 16, (3, 11), .8, L.bark('l', BRUNBARK), kvist('l', DJUNGEL, r, .34, 12, .11, .07))
def a_regn1():
    r = R(2); q = trad(L.klungtrad(r, 18, .31, .62, 62, 85, 1.05, .015, .16, .86, .34), L.bark('b', BRUNBARK, (5, 5, 1.6)), kvist('k', DJUNGEL, r, .5, 24, .12, .06)); L.lianer(r, q, 34, (3, 12), .3, L.bark('l', BRUNBARK), kvist('l', LJUSGRON, r, .36, 14, .12, .08), 1.3)
def a_regn2():
    r = R(3); q = trad(L.klungtrad(r, 14, .36, .90, 62, 115, 1.0, .013, .14, .74, .30, stammar=2, spret=.12), L.bark('b', GRABARK, (5, 5, 2)), kvist('k', MORKGRON, r, .5, 22, .15, .07)); L.lianer(r, q, 30, (2, 9), .1, L.bark('l', BRUNBARK), kvist('l', DJUNGEL, r, .36, 14, .12, .08), 1.4)
def a_regn3():
    r = R(4); trad(L.klungtrad(r, 8.5, .36, .90, 46, 80, .9, .012, .14, .78, .33, stammar=3, spret=.16), L.bark('b', BRUNBARK, (6, 6, 2)), kvist('k', RODSKOTT, r, .5, 18, .19, .08, blank=.5))
def a_blom():
    r = R(5); trad(L.klungtrad(r, 15, .31, .52, 52, 75, 1.0, .013, .14, .80, .34), L.bark('b', BRUNBARK, (5, 5, 2)), kvist('k', IPE, r, .45, 26, .075, .06, .35))
def a_cecropia():
    r = R(6); ror = T.Ror(); P = T.boj(r, V((0, 0, 0)), V((.03, 0, 1)), 9.4, 16, .02); ror.lagg(P, [.11 * (1 - .045 * i) + .02 for i in range(17)], 10, 1); topp = [(P[-1], V((0, 0, 1)))]
    for k in range(9):
        p, d = T.pa(P, r.uniform(.55, .95)); v = k * 2.4; q = T.boj(r, p, ut(v, .35), r.uniform(1.4, 2.6), 8, .05, 0, .28); ror.lagg(q, [.05 * (1 - i / 11) for i in range(9)], 7, .8); topp.append(T.pa(q, 1))
    ror.objekt('stam', L.bark('b', [(.3, (.22, .21, .19)), (.5, (.42, .41, .38)), (.7, (.58, .57, .54))], (5, 5, 2), 2.2))
    for n, (p, d) in enumerate(topp):
        for k in range(9): v = k * 2.4 + n; b = L.solfjader(r, p, (ut(v) + UPP * T.lerp(1.0, -.25, k / 8)).normalized(), .5, .44, 9, 5.6, .8); visa([(f'c{n}_{k}', [(x, y) for x, y in b], [(0, (.055, .115, .020)), (.6, (.105, .185, .036)), (1, (.22, .27, .10))], .4)])
def a_acai():
    r = R(7)
    for k, (h, m) in enumerate(((11.5, (0, 0)), (9.6, (.55, .2)), (8.0, (-.5, .3)), (10.4, (-.2, -.5)))): L.palm(r, h, 2.5, 13, .10, .065, [(0, (.030, .080, .014)), (.5, (.055, .130, .022)), (1, (.12, .20, .04))], .95, 0, 1, stam=GRABARK, bred=.72, slapp=.9, ringar=5, mitt=V((*m, 0)), namn=f'a{k}', at=k * 1.65)
def a_buriti(): L.palm(R(8), 12.5, antal=36, lut=.012, tjock=.19, farger=[(0, (.040, .095, .016)), (.5, (.075, .150, .025)), (1, (.16, .22, .05))], hang=1, torra=9, solf=1.35, stam=GRABARK, ringar=3)
def a_poly():
    r = R(9); trad(L.paraply(r, 5, .34, .46, .16, 9, 26, 75, .75, .024, kupol=.9, krok=1.1, stammar=3, spret=.42), L.bark('b', [(.3, (.13, .055, .030)), (.5, (.30, .14, .075)), (.7, (.46, .26, .16))], (7, 7, 2)), kvist('k', OLIV, r, .34, 26, .045, .022, .3))
SLY = [(0, (.030, .080, .013)), (.5, (.060, .140, .020)), (1, (.13, .22, .04))]
def a_buske(fro, H, b, farg): r = R(fro); trad(L.klungtrad(r, H, b, .97, 44, 48, .6, .012, .15, .66, .36, stammar=4, spret=.25), L.bark('b', BRUNBARK), kvist('k', farg, r, .42, 18, .12, .06))
def a_kant(fro):
    """snårets kant: ormbunkar, stora blad och gräs i en remsa"""
    r = R(fro); o = []; s = []; g = []; n = []
    for _ in range(3): o += T.ormbunke(r, 10, r.uniform(.7, 1.05), V((r.uniform(-1.4, 1.4), r.uniform(-.1, .4), 0)))
    for _ in range(6):
        c = V((r.uniform(-1.6, 1.6), r.uniform(-.3, .3), 0))
        for k in range(7): v = k * 2.4 + r.random(); d = (ut(v) * .75 + UPP * r.uniform(.5, 1.3)).normalized(); l = r.uniform(.38, .62); b, q = L.storblad(r, c + d * .30, d, l, l * .52, 1.5, .1, 8); s += b; n += q + [([c - V((.007, 0, 0)), c + V((.007, 0, 0)), c + d * .32], [(0, 1, 2)])]
    for _ in range(7): g += L.flytta(T.gras(r, 30, .16, (.35, .85), (.5, 1.6), (.010, .018)), r.uniform(-1.7, 1.7), r.uniform(-.35, .35))
    visa([('orm', o, N.BUNKE, .45), ('stor', s, [(0, (.030, .085, .014)), (.6, (.070, .155, .022)), (1, (.15, .235, .045))], .4, .2), ('nerv', n, [(0, (.13, .19, .05)), (1, (.22, .28, .09))], .3), ('gr', g, SLY, .4)])
def a_sten(fro, lista): L.stengrupp(R(fro), lista, L.stensort([(.060, .046, .040), (.165, .125, .105), (.30, .235, .20)], (.035, .070, .014)))
def a_stock():
    r = R(84); ror = T.Ror(); P = T.boj(r, V((-2.3, 0, .2)), V((1, .1, .02)), 4.6, 14, .03); ror.lagg(P, [.21 * (1 - .03 * i) for i in range(15)], 16, .5)
    for _ in range(6): q, d = T.pa(P, r.uniform(.3, .98)); w = r.uniform(-.2, 3.3); ror.lagg(T.boj(r, q, V((r.uniform(.1, .6), math.cos(w), abs(math.sin(w)))), r.uniform(.3, .9), 5, .1), [.05 * (1 - i / 6.5) for i in range(6)], 6, .5)
    ror.objekt('stock', L.bark('b', BRUNBARK, (2, 8, 8))); m, _ = L.matta(r, 2.0, .16, 900, .06); visa([('mossa', L.flytta(m, 0, 0, .22), SLY, .3), ('orm', T.ormbunke(r, 8, .5, V((.6, .1, .25))), N.BUNKE, .45)])
VIK = [(0, 0, .95), (1.75, .25, .72), (-1.55, .30, .62), (.75, -1.15, .5), (-.85, -1.05, .42), (2.35, -.75, .30), (-2.3, -.45, .33)]
def a_viktoria(fro, lista): L.viktoria(R(fro), lista)
SAKER['amazonas'] = {
    'kapok1': (a_kapok, 23.2, 19.0, 1536), 'regn1': (a_regn1, 19.2, 14.2, 1408), 'regn2': (a_regn2, 15.8, 14.0, 1216), 'regn3': (a_regn3, 10.2, 9.8, 896), 'ipe1': (a_blom, 16.4, 11.6, 1152), 'cecropia1': (a_cecropia, 10.6, 5.6, 960), 'acai1': (a_acai, 13.8, 7.4, 1152), 'buriti1': (a_buriti, 15.4, 6.0, 1152), 'polylepis1': (a_poly, 6.2, 6.4, 640),
    'banan1': (lambda: L.bananplanta(R(21), 4.2, 10, 2.5, .72, 3, stam=.36), 5.2, 5.6, 768), 'heliko1': (lambda: L.bananplanta(R(22), 2.2, 7, 1.15, .30, 8, blom=2, tjock=.028, stam=.16), 2.5, 3.2, 512), 'buske1': (lambda: a_buske(41, 3.0, .50, DJUNGEL), 3.7, 5.0, 576), 'buske2': (lambda: a_buske(42, 2.0, .60, SLY), 2.6, 3.9, 448),
    'aninga1': (lambda: L.aninga(R(51)), 3.4, 2.7, 960), 'aninga2': (lambda: L.aninga(R(52), 11, .5, (1.1, 2.1), .36, SLY), 2.6, 2.1, 704), 'viktoria1': (lambda: a_viktoria(53, [(x, y + 1.7, q) for x, y, q in VIK]), .60, 6.4, 208, 7), 'viktoria2': (lambda: a_viktoria(54, [(x, y + 1.05, q) for x, y, q in VIK[:3]]), .60, 5.6, 208, 7), 'hyacint1': (lambda: L.rosetter(R(55), 46, 1.5, .5), .75, 3.6, 320, 7),
    'gras1': (lambda: visa([('g', T.gras(R(61), 150, .42, (.6, 1.35), (.5, 1.7), (.009, .017)), SLY, .4)]), 1.35, 2.2, 448, 6), 'ichu1': (lambda: visa([('g', T.gras(R(62), 230, .20, (.45, .85), (.7, 1.7), (.004, .008)), [(0, (.17, .15, .05)), (.5, (.33, .28, .10)), (1, (.52, .43, .20))], .35)]), .85, 1.5, 384, 7),
    'kant1': (lambda: a_kant(71), 1.3, 4.4, 416, 10), 'kant2': (lambda: a_kant(72), 1.3, 4.4, 416, 10), 'bunke': (lambda: visa([('o', T.ormbunke(R(73), 14, 1.2), N.BUNKE, .45)]), 1.3, 2.4, 384, 12),
    'sten1': (lambda: a_sten(81, [(0, 0, .55)]), .85, 1.6, 320, 8), 'sten2': (lambda: a_sten(82, [(-.35, .1, .42), (.45, -.1, .28), (.12, -.35, .16), (.85, .1, .13)]), .7, 2.1, 320, 8), 'sten3': (lambda: a_sten(83, [(0, 0, .8), (.9, -.2, .32), (-1.05, -.1, .24)]), 1.2, 3.0, 416, 8), 'stock1': (a_stock, 1.1, 5.2, 384, 9),
}
UPPIFRAN['amazonas'] = {}
upp_av('amazonas', ('kapok1', 'regn1', 'regn2', 'regn3', 'ipe1', 'cecropia1', 'acai1', 'buriti1', 'polylepis1'), ('banan1', 'heliko1', 'buske1', 'buske2', 'sten1', 'sten2', 'sten3', 'stock1'))
def runt(r, n, R0): return [(math.cos(k * 2.4) * R0 * (k / n) ** .5, math.sin(k * 2.4) * R0 * (k / n) ** .5) for k in range(n)]
UPPIFRAN['amazonas'].update({
    'aninga1': (lambda: L.aninga(R(51), 60, 1.6), 4.6, 320), 'aninga2': (lambda: L.aninga(R(52), 40, 1.2, (1.1, 2.1), .36, SLY), 3.6, 288), 'viktoria1': (lambda: a_viktoria(53, [(x * 1.0, y * 1.35 if y else y, q) for x, y, q in VIK] + [(.2, 1.75, .66), (-1.2, 1.75, .45), (1.6, 1.6, .38)]), 6.4, 384), 'viktoria2': (lambda: a_viktoria(54, [(0, 0, .8), (1.35, .55, .5), (-1.1, .75, .48), (.35, -1.25, .42)]), 4.4, 320), 'hyacint1': (lambda: L.rosetter(R(55), 110, 1.5, 1.3), 3.8, 320),
    'gras1': (lambda: visa([('g', T.gras(R(61), 420, .75, (.6, 1.2), (.7, 1.9), (.010, .018)), SLY, .4)]), 3.0, 224), 'ichu1': (lambda: visa([('g', sum([L.flytta(T.gras(R(62 + i), 150, .20, (.45, .8), (.8, 1.9), (.005, .009)), x, y) for i, (x, y) in enumerate(runt(R(1), 6, .75))], []), [(0, (.17, .15, .05)), (.5, (.33, .28, .10)), (1, (.52, .43, .20))], .35)]), 2.6, 224),
})

# ---------------- det som flera världar har ----------------
def gro(r, x0, y0, *g): return L.flytta(T.gras(r, *g), x0, y0)
def tuva(fro, *g, f): visa([('g', T.gras(R(fro), *g), f, .4)])
def tuvor(fro, n, R0, *g, f): r = R(fro); visa([('g', sum([L.flytta(T.gras(r, *g), x, y) for x, y in runt(r, n, R0)], []), f, .4)])
def axgras(fro, n, R0, antal, b, H, f, ax, **k):
    r = R(fro); g, a = [], []
    for x, y in runt(r, n, R0): p, q = L.strangras(r, antal, b, H, **k); g += L.flytta(p, x, y); a += L.flytta(q, x, y)
    visa([('g', g, f, .4), ('a', a, ax, .3)])
def busktrad(fro, H, b, farg, klungor=44, per=48, lov=(.42, 18, .12, .06), barken=BRUNBARK, **k): r = R(fro); trad(L.klungtrad(r, H, b, .97, klungor, per, .6, .012, .15, .66, .36, stammar=4, spret=.25, **k), L.bark('b', barken), kvist('k', farg, r, *lov))
def nackrosor(fro, lista, blad, blom=None, uppat=.0):
    """vanliga näckrosor: runda blad med ett jack, och några blommor"""
    r = R(fro); b, f, m = [], [], []
    for x, y, q in lista:
        v0 = r.uniform(0, 6.28); c = V((x, y, .012 + r.uniform(0, .012))); P = [c] + [c + ut(v0 + .22 + 5.85 * k / 16) * q * r.uniform(.96, 1.03) + UPP * r.uniform(0, .012) for k in range(17)]; b.append((P, [(0, k, k + 1) for k in range(1, 17)]))
        if blom and r.random() < .30:
            p = c + ut(v0) * q * 1.1 + UPP * (.04 + uppat)
            for ring, (l, u) in enumerate(((.13, .35), (.11, .9), (.07, 2))):
                for k in range(9): (f if ring < 2 else m).append(T.blad(p, ut(k * .698 + ring * .3, u).normalized(), UPP, l, .045))
    visa([('b', b, blad, .15, .05), ('f', f, blom or blad, .35), ('m', m, [(0, (.75, .50, .04)), (1, (.85, .62, .08))], .3)])
def pladder(r, n, a, b, q0, q1):
    """runda blad som inte ligger ovanpå varandra"""
    ut_ = []
    for _ in range(n * 30):
        if len(ut_) >= n: break
        w, k = r.uniform(0, 6.283), r.random() ** .5; x, y, q = math.cos(w) * k * a, math.sin(w) * k * b, r.uniform(q0, q1)
        if all(math.hypot(x - i, y - j) > (q + s) * .92 for i, j, s in ut_): ut_.append((x, y, q))
    return ut_
def stensak(fro, lista, farger, mossa=None): L.stengrupp(R(fro), lista, L.stensort(farger, mossa))
STEN3 = {'sten1': [(0, 0, .55)], 'sten2': [(-.35, .1, .42), (.45, -.1, .28), (.12, -.35, .16), (.85, .1, .13)], 'sten3': [(0, 0, .8), (.9, -.2, .32), (-1.05, -.1, .24)]}; STENMATT = {'sten1': (.85, 1.6, 320, 8), 'sten2': (.7, 2.1, 320, 8), 'sten3': (1.2, 3.0, 416, 8)}
def stenar(varld, farger, mossa=None):
    for i, n in enumerate(STEN3): SAKER[varld][n] = (lambda i=i, n=n: stensak(81 + i, STEN3[n], farger, mossa), *STENMATT[n])
def blommor(r, plats, farg, l=.05, b=.035, n=6, upp=.5): return [T.blad(p, ut(k * 6.283 / n, upp).normalized(), UPP, l, b) for p in plats for k in range(n)]
def snar(fro, delar, gras_, farg, ormar=2, orm=N.BUNKE, blommor_=None):
    """en remsa växter till skogskanten. delar = [(antal, blad per planta, längd, bredd, färg)]"""
    r = R(fro); o, g, ut_, bl = [], [], [], []
    for _ in range(ormar): o += T.ormbunke(r, 10, r.uniform(.65, .95), V((r.uniform(-1.4, 1.4), r.uniform(-.1, .4), 0)))
    for i, (n, nb, l0, b0, f) in enumerate(delar):
        q = []
        for _ in range(n):
            c = V((r.uniform(-1.6, 1.6), r.uniform(-.35, .35), 0)); h = r.uniform(.25, .6)
            for k in range(nb): v = k * 2.4 + r.random(); z = h * (k + 1) / nb; q.append(T.blad(c + UPP * z + ut(v) * r.uniform(0, .16), ut(v, r.uniform(-.1, .7)).normalized(), UPP, l0 * r.uniform(.7, 1.2), b0))
            if blommor_ and i == 0: bl += blommor(r, [c + UPP * (h + .05) + ut(r.uniform(0, 6)) * r.uniform(0, .14) for _ in range(3)], blommor_)
        ut_.append((f's{i}', q, f, .4))
    for _ in range(13): g += gro(r, r.uniform(-1.8, 1.8), r.uniform(-.35, .35), *gras_)
    visa(ut_ + [('o', o, orm, .45), ('g', g, farg, .4), ('b', bl, [(0, blommor_ or (1, 1, 1)), (1, blommor_ or (1, 1, 1))], .3)])
def remsa(varld, n, bygg): SAKER[varld][n] = (bygg, 1.25, 4.4, 400, 10)

# ================= AFRIKA: gyllene savann med akacior och baobab, papyrus, regnskog vid Kongofloden, palmer vid Zanzibar, kala berg vid havet =================
SAKER['afrika'], UPPIFRAN['afrika'] = {}, {}
GULD = [(0, (.26, .175, .045)), (.45, (.46, .33, .095)), (1, (.68, .52, .20))]; GULDAX = [(0, (.40, .26, .10)), (1, (.72, .56, .30))]; SAVGRON = [(0, (.075, .095, .020)), (.5, (.145, .170, .036)), (1, (.27, .27, .075))]; AKACIA = [(0, (.055, .080, .014)), (.5, (.105, .140, .024)), (1, (.20, .225, .050))]; AKBARK = [(.3, (.075, .055, .040)), (.5, (.19, .145, .105)), (.7, (.33, .26, .195))]
BAOBARK = [(.3, (.16, .125, .105)), (.5, (.33, .275, .24)), (.7, (.48, .42, .37))]; MAHOGNY = [(0, (.022, .058, .012)), (.5, (.045, .105, .018)), (1, (.10, .175, .034))]; TORN = [(0, (.090, .095, .035)), (.5, (.17, .175, .065)), (1, (.29, .28, .13))]; DADELGRON = [(0, (.055, .085, .030)), (.5, (.105, .145, .055)), (1, (.20, .235, .105))]; ROST = [(.045, .024, .016), (.20, .105, .062), (.36, .215, .135)]
AF = SAKER['afrika']
def af_akacia(fro, H, b, stammar, **k): r = R(fro); trad(L.paraply(r, H, .50, b, .042, 9, 46, 105, .80, .017, kupol=.20, krok=.5, stammar=stammar, spret=.30, **k), L.bark('b', AKBARK, (5, 5, 1.6)), kvist('k', AKACIA, r, .38, 30, .042, .020, .35, .05))
AF.update({
    'akacia1': (lambda: af_akacia(1, 10.5, .66, 1), 11.0, 15.8, 1024), 'akacia2': (lambda: af_akacia(2, 8.2, .66, 2), 8.7, 12.4, 896), 'akacia3': (lambda: af_akacia(3, 5.4, .62, 3), 5.9, 8.0, 640),
    'baobab1': (lambda: trad(L.baobab(R(4), 13), L.bark('b', BAOBARK, (2.4, 2.4, 1.2)), kvist('k', SAVGRON, R(14), .40, 20, .085, .045, .3)), 13.4, 13.0, 1152), 'baobab2': (lambda: trad(L.baobab(R(5), 8.5, .16, 7), L.bark('b', BAOBARK, (3, 3, 1.4)), kvist('k', SAVGRON, R(15), .34, 18, .075, .04, .3)), 9.2, 9.4, 832),
    'mahogny1': (lambda: trad(L.klungtrad(R(6), 15, .36, .78, 62, 95, 1.0, .017, .15, .80, .32), L.bark('b', BRUNBARK, (5, 5, 2)), kvist('k', MAHOGNY, R(16), .5, 24, .11, .055)), 15.8, 13.2, 1152), 'mahogny2': (lambda: trad(L.klungtrad(R(7), 10, .40, .92, 50, 90, .9, .013, .14, .76, .32, stammar=2, spret=.16), L.bark('b', AKBARK, (6, 6, 2)), kvist('k', SLY, R(17), .45, 22, .11, .055)), 10.9, 10.4, 960),
    'jatte1': (lambda: trad(L.paraply(R(8), 21, .58, .34, .11, 8, 38, 120, 1.05, .016, kupol=.7, krok=.6), L.bark('b', GRABARK, (4, 4, 1.4)), kvist('k', MAHOGNY, R(18), .5, 24, .11, .055)), 22.0, 16.6, 1408),
    'kokos1': (lambda: L.palm(R(9), 10.5, 4.0, 24, .085, .15, notter=9, torra=4), 13.8, 9.4, 1152), 'dadel1': (lambda: L.palm(R(10), 8.6, 3.2, 44, .02, .24, DADELGRON, .72, 0, 9, stam=[(.3, (.10, .075, .055)), (.5, (.23, .175, .13)), (.7, (.36, .29, .22))], bred=.42, tat=1.1, slapp=.10, ringar=9), 11.8, 7.0, 1088),
    'dum1': (lambda: [L.palm(R(11 + i), h, antal=20, lut=.10, tjock=.11, farger=DADELGRON, hang=1, torra=5, solf=.85, stam=AKBARK, ringar=4, mitt=V((x, 0, 0)), namn=f'd{i}', at=v) for i, (h, x, v) in enumerate(((6.8, 0, .4), (5.2, -.25, 3.0), (6.0, .3, 5.0)))], 8.9, 6.4, 832),
    'torne1': (lambda: busktrad(41, 2.3, .56, TORN, 40, 44, (.32, 20, .045, .020)), 3.0, 3.6, 448), 'buske1': (lambda: busktrad(42, 2.6, .52, SAVGRON), 3.3, 4.0, 512), 
})
def af_fynbos():
    r = R(43); busktrad(43, 1.25, .62, TORN, 34, 40, (.30, 26, .07, .014)); P = [V((r.gauss(0, .42), r.gauss(0, .3), r.uniform(.75, 1.25))) for _ in range(16)]; visa([('p', sum([blommor(r, [p + UPP * .02 * i], 0, .12 - .02 * i, .035, 11, .8 + i * .9) for p in P for i in range(3)], []), [(0, (.62, .13, .20)), (1, (.85, .42, .40))], .35), ('m', blommor(r, [p + UPP * .05 for p in P], 0, .05, .04, 8, 2.5), [(0, (.80, .62, .50)), (1, (.9, .78, .66))], .3)])
def af_aloe():
    r = R(44); b, s = [], []; ror = T.Ror()
    for x, y in ((0, 0), (.75, .2), (-.6, -.15), (.3, -.35)):
        q = r.uniform(.75, 1.15); c = V((x, y, 0))
        for k in range(26): v = k * 2.4; e = (ut(v) + UPP * T.lerp(2.2, .25, k / 26)).normalized(); b.append(T.strimla(c + UPP * .08, e, .62 * q * r.uniform(.85, 1.1), .075, r, .5, 6, .1))
        for _ in range(2): P = T.boj(r, c + UPP * .1, V((r.gauss(0, .1), r.gauss(0, .1), 1)), 1.15 * q, 6, .02); ror.lagg(P, [.016] * 7, 5); s += [T.blad(P[-1] - UPP * (.36 * j / 60), ut(j * 2.4, -.5).normalized(), UPP, .055, .016) for j in range(60)]
    ror.objekt('st', L.bark('st', [(.3, (.12, .10, .05)), (.7, (.24, .17, .08))])); visa([('b', b, [(0, (.075, .130, .060)), (.7, (.13, .20, .10)), (1, (.30, .17, .08))], .1, .15), ('s', s, [(0, (.72, .09, .015)), (1, (.92, .30, .03))], .3)])
AF.update({
    'fynbos1': (af_fynbos, 1.7, 2.4, 384), 'aloe1': (af_aloe, 1.45, 2.7, 416), 'papyrus1': (lambda: L.papyrus(R(51), 40, .85, stral=86, r=.36), 3.4, 2.9, 1024), 'papyrus2': (lambda: L.papyrus(R(52), 28, .7, (1.2, 2.2), 78, .33), 2.7, 2.4, 832), 'nackros1': (lambda: nackrosor(53, [(x, y + 1.1, q) for x, y, q in pladder(R(53), 26, 1.7, 1.0, .13, .27)], [(0, (.045, .090, .020)), (.6, (.075, .150, .030)), (1, (.16, .15, .05))], [(0, (.30, .32, .80)), (1, (.52, .56, .92))], .14), .55, 3.8, 192, 8),
    'gras1': (lambda: axgras(61, 1, 0, 170, .42, (.7, 1.45), GULD, GULDAX, vippor=.6), 1.65, 2.2, 512, 5), 'gras2': (lambda: tuva(62, 150, .40, (.45, 1.0), (.5, 1.7), (.007, .013), f=SAVGRON), 1.05, 1.9, 384, 6), 'gras3': (lambda: tuva(63, 170, .34, (.25, .6), (.6, 1.8), (.005, .009), f=GULD), .65, 1.6, 288, 7),
    'termit1': (lambda: L.termitstack(R(71), 2.5, L.stensort([(.15, .065, .032), (.33, .150, .075), (.48, .25, .135)])), 2.7, 2.3, 640), 'stock1': (lambda: L.drivved(R(72)), 1.2, 4.8, 352, 9),
}); stenar('afrika', ROST)
remsa('afrika', 'kant1', lambda: snar(73, [(16, 22, .10, .045, SAVGRON), (6, 20, .08, .035, TORN)], (34, .16, (.35, .95), (.5, 1.6), (.006, .012)), GULD, 0)); remsa('afrika', 'kant2', lambda: snar(74, [(22, 26, .16, .08, MAHOGNY)], (26, .15, (.3, .75), (.5, 1.6), (.008, .015)), SAVGRON, 3))
upp_av('afrika', ('akacia1', 'akacia2', 'akacia3', 'baobab1', 'baobab2', 'mahogny1', 'mahogny2', 'jatte1', 'kokos1', 'dadel1', 'dum1'), ('torne1', 'buske1', 'fynbos1', 'aloe1', 'termit1', 'stock1', 'sten1', 'sten2', 'sten3'))
UPPIFRAN['afrika'].update({
    'papyrus1': (lambda: L.papyrus(R(51), 62, 1.5, stral=60, r=.40), 4.4, 320), 'papyrus2': (lambda: L.papyrus(R(52), 40, 1.1, (1.3, 2.3), 56, .36), 3.4, 288), 'nackros1': (lambda: nackrosor(53, pladder(R(54), 44, 1.5, 1.5, .13, .29), [(0, (.045, .090, .020)), (.6, (.075, .150, .030)), (1, (.16, .15, .05))], [(0, (.30, .32, .80)), (1, (.52, .56, .92))], .1), 3.4, 320),
    'gras1': (lambda: axgras(61, 5, .7, 120, .40, (.7, 1.3), GULD, GULDAX, vippor=.5, B=(.009, .016)), 3.4, 256), 'gras2': (lambda: tuvor(62, 5, .7, 130, .36, (.4, .9), (.7, 1.9), (.010, .017), f=SAVGRON), 3.0, 224), 'gras3': (lambda: tuvor(63, 6, .75, 120, .30, (.25, .6), (.8, 2), (.008, .013), f=GULD), 2.6, 224),
})

# ================= KORALLHAVET: kokospalmer och låg grönska på vit sand, mangrove, och svart lava på vulkanön =================
SAKER['korallhavet'], UPPIFRAN['korallhavet'] = {}, {}; KO = SAKER['korallhavet']
STRANDGRON = [(0, (.055, .120, .016)), (.5, (.105, .200, .026)), (1, (.20, .30, .055))]; MANDEL = [(0, (.040, .095, .016)), (.55, (.085, .165, .026)), (.88, (.15, .22, .04)), (.93, (.48, .09, .02)), (1, (.62, .22, .03))]; MANGROVE = [(0, (.030, .075, .014)), (.5, (.065, .135, .022)), (1, (.15, .23, .045))]; MANGBARK = [(.3, (.085, .060, .045)), (.5, (.20, .150, .115)), (.7, (.33, .265, .21))]; STRANDSTRA = [(0, (.16, .19, .055)), (.5, (.28, .31, .10)), (1, (.46, .43, .19))]; KALK = [(.30, .265, .21), (.55, .50, .415), (.74, .69, .60)]; LAVA = [(.012, .011, .012), (.035, .033, .035), (.085, .078, .078)]
def ko_mangrove(fro, H, b, antal):
    r = R(fro); trad(L.klungtrad(r, H, b, .66, 44, 75, .75, .016, .16, .72, .34, stammar=2, spret=.18), L.bark('b', MANGBARK, (7, 7, 2)), kvist('k', MANGROVE, r, .40, 24, .095, .045, .05)); L.styltrotter(r, H, antal, .035, L.bark('rot', MANGBARK, (6, 6, 6)))
def ko_mandel():
    r = R(6); kv = T.Kvistar(); ror = T.Ror(); H = 9.0; P = L.stamlinje(r, 1, H * .95, .04, .01); ror.lagg(P, [.20 * (1 - .7 * i / 14) for i in range(15)], 12, 1)
    for v_, (h, rr) in enumerate(((.34, 4.2), (.50, 3.9), (.65, 3.2), (.79, 2.3), (.92, 1.3))):      # våningar med vågräta grenar
        for k in range(7 if v_ < 3 else 5):
            v = k * 6.283 / (7 if v_ < 3 else 5) + v_ * .5 + r.gauss(0, .1); q = rr * r.uniform(.82, 1.1); p = T.pa(P, h)[0]; e = p + ut(v) * q + UPP * (.35 + r.gauss(0, .12)); L.gren_till(ror, r, p, e, .06, .014, .3)
            for s in (.40, .62, .82, 1.0): c = p.lerp(e, s) + V((r.gauss(0, .25), r.gauss(0, .25), .12)); L.klunga(kv, r, c, .72 * (.7 + .4 * s), .20, 46, .85, .2)
    trad((ror, kv), L.bark('b', MANGBARK, (5, 5, 2)), kvist('k', MANDEL, r, .34, 13, .20, .12, .1, .15))
def ko_pandan():
    r = R(7); ror = T.Ror(); P = T.boj(r, V((0, 0, .9)), V((.05, 0, 1)), 2.2, 8, .04); ror.lagg(P, [.10] * 9, 10, .8); b = []; topp = []
    for k in range(6): p, d = T.pa(P, r.uniform(.5, 1)); v = k * 1.05; q = T.boj(r, p, ut(v, .7), r.uniform(1.0, 1.7), 7, .08, 0, .16); ror.lagg(q, [.07 * (1 - i / 14) for i in range(8)], 8, .8); topp.append(T.pa(q, 1))
    for p, d in topp:
        for k in range(46): v = k * 2.4; b.append(T.strimla(p + d * (k * .006), (ut(v) + UPP * T.lerp(.2, 2.6, k / 46) + d * .4).normalized(), r.uniform(1.1, 1.6), .055, r, 1.25, 8, .15))
    ror.objekt('st', L.bark('st', MANGBARK, (6, 6, 2), 6)); L.styltrotter(r, 3.0, 12, .045, L.bark('rot', MANGBARK, (6, 6, 6))); visa([('b', b, STRANDGRON, .4, .15), ('n', [L.klot(p - UPP * .25 + ut(i) * .1, .12, 1.1) for i, (p, _) in enumerate(topp[:3])], [(0, (.60, .24, .03)), (1, (.75, .38, .06))], .1)])
def ko_buske(fro, H, b, blom=None):
    r = R(fro); ror, kv = L.klungtrad(r, H, b, .97, 40, 46, .6, .012, .15, .66, .36, stammar=4, spret=.25); trad((ror, kv), L.bark('b', BRUNBARK), kvist('k', STRANDGRON if not blom else MANGROVE, r, .38, 16, .11, .055, 0, .3))
    if blom: visa([('bl', blommor(r, [V(kv.p[i]) + V(kv.p[i]).normalized() * .12 for i in r.sample(range(len(kv.p)), 60)], 0, .085, .07, 5, .5), blom, .35)])
KO.update({
    'kokos1': (lambda: L.palm(R(1), 11.0, 4.3, 26, .13, .155, notter=10, torra=4, at=.25), 14.2, 11.6, 1216), 'kokos2': (lambda: L.palm(R(2), 8.4, 4.0, 24, .19, .145, notter=9, torra=3, at=3.4), 11.6, 11.2, 1024), 'kokos3': (lambda: [L.palm(R(3 + i), h, 3.5, 20, .13, .13, notter=6, torra=2, mitt=V((x, 0, 0)), namn=f'k{i}', at=v) for i, (h, x, v) in enumerate(((8.8, .2, .2), (6.4, -.2, 2.9), (4.4, 0, 4.4)))], 12.0, 10.8, 1024), 'kokos4': (lambda: L.palm(R(5), 2.6, 3.3, 18, .06, .13, notter=0, torra=1), 5.6, 6.6, 640),
    'mandel1': (ko_mandel, 9.8, 10.8, 832), 'regn1': (lambda: trad(L.klungtrad(R(8), 11.5, .40, .90, 54, 90, .95, .014, .14, .78, .32), L.bark('b', BRUNBARK, (5, 5, 2)), kvist('k', DJUNGEL, R(18), .5, 20, .16, .075)), 12.4, 11.8, 960), 'mangrove1': (lambda: ko_mangrove(9, 6.4, .42, 26), 7.1, 7.4, 832), 'mangrove2': (lambda: ko_mangrove(10, 4.0, .50, 22), 4.7, 6.2, 640), 'pandan1': (ko_pandan, 5.4, 5.4, 768),
    'ormtrad1': (lambda: L.palm(R(11), 3.6, 2.4, 22, .03, .10, [(0, (.045, .110, .016)), (.5, (.085, .175, .026)), (1, (.16, .25, .05))], .85, 0, 3, stam=BRUNBARK, bred=.55, tat=1.5, slapp=.15, ringar=14), 5.6, 5.0, 768), 'banan1': (lambda: L.bananplanta(R(21), 3.8, 10, 2.3, .70, 3, stam=.36), 4.8, 5.4, 704),
    'buske1': (lambda: ko_buske(41, 1.7, .62), 2.3, 3.3, 448), 'buske2': (lambda: ko_buske(42, 2.2, .50, [(0, (.72, .03, .03)), (1, (.90, .10, .08))]), 2.9, 3.4, 512), 'gras1': (lambda: axgras(61, 1, 0, 130, .42, (.5, 1.1), STRANDSTRA, GULDAX, vippor=.35), 1.25, 2.0, 416, 6), 'gras2': (lambda: tuva(62, 170, .40, (.35, .8), (.5, 1.7), (.006, .012), f=SLY), .9, 1.8, 352, 6),
    'bunke': (lambda: visa([('o', T.ormbunke(R(73), 14, 1.15), N.BUNKE, .45)]), 1.3, 2.4, 384, 12), 'drivved1': (lambda: L.drivved(R(72)), 1.2, 4.8, 352, 9), 'sjogras1': (lambda: visa([('s', L.sjogras(R(55), 170, 1.6, .5), [(0, (.030, .085, .020)), (.6, (.060, .135, .030)), (1, (.13, .19, .05))], .3)]), .45, 3.8, 192, 8),
})
def ko_matta(fro, b, d, n): m, f = L.matta(R(fro), b, d, n, .075, 1); visa([('m', m, STRANDGRON, .35), ('f', f, [(0, (.52, .14, .58)), (1, (.72, .32, .74))], .3)])
def ko_lava(fro, lista):
    r = R(fro); m = L.stensort(LAVA, None, 1.6); [L.kantig(r, x, y, q, m) for x, y, q in lista]
KO.update({'matta1': (lambda: ko_matta(65, 1.7, .8, 1100), .45, 3.8, 192, 12), 'lava1': (lambda: ko_lava(84, [(0, 0, .62), (.75, -.1, .28)]), 1.1, 2.3, 352, 8), 'lava2': (lambda: ko_lava(85, [(-.6, .1, .42), (.35, 0, .50), (1.0, -.2, .26), (-1.1, -.2, .2)]), .95, 3.0, 320, 8), 'lava3': (lambda: ko_lava(86, [(0, 0, 1.15), (1.35, -.2, .5), (-1.2, -.1, .55)]), 2.0, 4.6, 448, 8)}); stenar('korallhavet', KALK)
remsa('korallhavet', 'kant1', lambda: snar(73, [(22, 26, .14, .075, STRANDGRON)], (22, .15, (.3, .8), (.5, 1.6), (.006, .012)), STRANDSTRA, 0, blommor_=(.90, .86, .80))); remsa('korallhavet', 'kant2', lambda: a_kant(74))
upp_av('korallhavet', ('kokos1', 'kokos2', 'kokos3', 'kokos4', 'mandel1', 'regn1', 'mangrove1', 'mangrove2', 'pandan1', 'ormtrad1'), ('banan1', 'buske1', 'buske2', 'drivved1', 'lava1', 'lava2', 'lava3', 'sten1', 'sten2', 'sten3'))
UPPIFRAN['korallhavet'].update({'gras1': (lambda: axgras(61, 5, .7, 110, .38, (.5, 1.0), STRANDSTRA, GULDAX, vippor=.3, B=(.009, .016)), 3.2, 224), 'gras2': (lambda: tuvor(62, 5, .7, 130, .36, (.35, .8), (.7, 1.9), (.010, .017), f=SLY), 2.8, 224), 'matta1': (lambda: ko_matta(65, 1.5, 1.5, 1900), 3.4, 256)})

# ================= NORDAMERIKA: lönnar i höstfärger, granar och berg i norr, sumpcypresser med spansk mossa och palmetto i söder =================
SAKER['nordamerika'], UPPIFRAN['nordamerika'] = {}, {}; NA = SAKER['nordamerika']
RODLONN = [(0, (.30, .018, .010)), (.5, (.52, .050, .014)), (.85, (.66, .13, .018)), (1, (.72, .27, .03))]; ORANGELONN = [(0, (.50, .10, .010)), (.5, (.72, .22, .014)), (1, (.84, .42, .03))]; GULLONN = [(0, (.55, .28, .010)), (.5, (.76, .46, .016)), (1, (.86, .64, .06))]; ASPGUL = [(0, (.60, .36, .012)), (.6, (.80, .55, .025)), (1, (.86, .70, .10))]; DOUGLAS = [(0, (.014, .040, .018)), (.5, (.030, .072, .030)), (1, (.062, .115, .046))]; CYPRESS = [(0, (.050, .080, .022)), (.5, (.095, .135, .036)), (.9, (.17, .19, .05)), (1, (.26, .18, .05))]; EKGRON = [(0, (.030, .055, .016)), (.5, (.065, .105, .026)), (1, (.14, .175, .046))]
HOSTRIS = [(0, (.16, .055, .014)), (.4, (.38, .10, .018)), (.75, (.55, .24, .03)), (1, (.36, .30, .06))]; HOSTBUNKE = [(0, (.26, .13, .022)), (1, (.48, .30, .06))]; PRARIE = [(0, (.20, .150, .055)), (.5, (.36, .275, .115)), (1, (.55, .44, .22))]; KAVEL = [(0, (.080, .115, .030)), (.5, (.145, .180, .048)), (1, (.32, .28, .09))]; SUMPBARK = [(.3, (.10, .078, .062)), (.5, (.23, .185, .15)), (.7, (.37, .315, .265))]; GRAGRANIT = [(.075, .073, .070), (.235, .230, .222), (.42, .41, .40)]; PALMETTO = [(0, (.040, .085, .022)), (.5, (.080, .145, .036)), (1, (.17, .22, .065))]
def na_lonn(fro, H, b, farg, **k): r = R(fro); trad(L.klungtrad(r, H, b, .84, 58, 88, .95, .015, .13, .80, .32, **k), L.bark('b', AKBARK if fro % 2 else GRABARK, (6, 6, 2)), kvist('k', farg, r, .46, 24, .095, .085, .3, .12))
def na_barr(fro, H, farg, **k): r = R(fro); kv = [T.barrkvist(f'k{i}', T.bladmat('barr', farg, .12, .3), r) for i in range(4)]; ror, q = T.gran(r, H, **k); ror.objekt('stam', T.barkmat('bark', 'gran')); q.objekt('q', kv)
def na_asp(fro, H): r = R(fro); ror, kv = T.lov(r, H, bredd=.18, krona=.68, tat=1.3); ror.objekt('stam', T.barkmat('bark', 'bjork')); kv.objekt('q', kvist('k', ASPGUL, r, .42, 24, .062, .058, .3, .2))
def na_cypress(fro, H, moss):
    r = R(fro); ror, kv = L.klungtrad(r, H, .24, .62, 54, 96, .95, .017, .18, .86, .36, krok=.8); q = trad((ror, kv), L.bark('b', SUMPBARK, (7, 7, 1.2)), kvist('k', CYPRESS, r, .46, 40, .062, .018, .3)); L.rotben(r, H * .017, H * .85, 8, L.bark('rot', SUMPBARK, (7, 7, 1.2)), .75); L.mossa(r, kv, moss, (.7, 2.3))
def na_ek(fro, H):
    r = R(fro); ror, kv = L.paraply(r, H, .22, .72, .17, 9, 54, 125, 1.0, .036, kupol=.85, krok=.55); trad((ror, kv), L.bark('b', SUMPBARK, (5, 5, 2)), kvist('k', EKGRON, r, .44, 26, .080, .040, .2)); L.mossa(r, kv, 95, (.6, 2.0))
def na_palmetto():
    r = R(43)
    for i, (x, y) in enumerate(((0, 0), (.8, .3), (-.75, .1), (.15, -.45))):
        for k in range(11): v = k * 2.4 + i; b = L.solfjader(r, V((x, y, .05)), (ut(v) + UPP * T.lerp(1.9, .35, k / 11)).normalized(), r.uniform(.5, .8), r.uniform(.42, .55), 20, 4.4, .35); visa([(f'p{i}_{k}', b, PALMETTO, .4, .25)])
def na_kaveldun(fro, n, b, H): r = R(fro); s, blad_, v = T.vass(r, n, b, H, sort='dun'); s.objekt('stra', T.bladmat('stra', N.STRA, .1)); visa([('b', blad_, KAVEL, .4), ('v', v, [(0, (.10, .045, .02)), (1, (.20, .10, .05))], .1)])
def na_vass(fro, n, b, H): r = R(fro); s, blad_, v = T.vass(r, n, b, H); s.objekt('stra', T.bladmat('stra', N.STRA, .1)); visa([('b', blad_, KAVEL, .4), ('v', v, [(0, (.16, .10, .07)), (1, (.36, .26, .18))], .3)])
NACKGRON = [(0, (.040, .085, .022)), (.6, (.075, .145, .032)), (1, (.20, .12, .04))]; VITROS = [(0, (.80, .74, .74)), (1, (.95, .93, .90))]
NA.update({
    'lonn1': (lambda: na_lonn(1, 14, .36, RODLONN), 14.8, 12.4, 1152), 'lonn2': (lambda: na_lonn(2, 12, .38, ORANGELONN, stammar=2, spret=.12), 12.8, 11.6, 1088), 'lonn3': (lambda: na_lonn(3, 13, .33, GULLONN), 13.8, 10.8, 1088), 'lonn4': (lambda: na_lonn(4, 7, .38, RODLONN), 7.6, 7.8, 704), 'asp1': (lambda: na_asp(5, 13), 14.6, 8.8, 1152),
    'douglas1': (lambda: na_barr(6, 21.5, DOUGLAS, bredd=.17, tat=1.25, nerifran=.12), 22.2, 8.6, 1536), 'gran1': (lambda: na_barr(7, 16, DOUGLAS, bredd=.18, tat=1.35), 16.6, 7.2, 1344), 'gran2': (lambda: na_barr(8, 9, N.GRANGRON, bredd=.21, tat=1.3, nerifran=.02), 9.5, 5.0, 896), 'tall1': (lambda: N.gor_tall(9, 17, krona=.62, bredd=.21, glest=.7), 18.6, 9.6, 1216),
    'cypress1': (lambda: na_cypress(10, 19, 80), 19.8, 11.6, 1408), 'cypress2': (lambda: na_cypress(11, 13, 60), 13.8, 8.4, 1088), 'ek1': (lambda: na_ek(12, 10.5), 11.4, 17.4, 1088), 'sabal1': (lambda: L.palm(R(13), 8.0, antal=42, spridd=13, lut=.05, tjock=.17, farger=PALMETTO, hang=1, torra=10, solf=1.0, stam=SUMPBARK, ringar=4), 10.4, 5.6, 960), 'kokos1': (lambda: L.palm(R(14), 9.6, 3.9, 24, .10, .15, notter=9, torra=3, at=.3), 12.8, 9.6, 1088), 'mangrove1': (lambda: ko_mangrove(15, 4.4, .50, 22), 5.1, 6.6, 640),
    'hostbuske1': (lambda: busktrad(41, 2.2, .54, RODLONN, lov=(.40, 20, .13, .045)), 2.9, 3.6, 480), 'hostbuske2': (lambda: busktrad(42, 1.7, .60, HOSTRIS, lov=(.36, 22, .06, .035)), 2.3, 3.2, 416), 'palmetto1': (na_palmetto, 1.75, 3.4, 416), 'buske1': (lambda: busktrad(44, 2.4, .50, EKGRON), 3.0, 3.6, 480),
    'vass1': (lambda: na_vass(51, 46, .85, (1.5, 2.35)), 2.75, 2.5, 896), 'dun1': (lambda: na_kaveldun(53, 30, .6, (1.3, 2.0)), 2.3, 2.0, 800), 'nackros1': (lambda: nackrosor(54, [(x, y + 1.1, q) for x, y, q in pladder(R(54), 26, 1.7, 1.0, .12, .24)], NACKGRON, VITROS), .42, 3.8, 160, 8), 'starr1': (lambda: visa([('g', T.gras(R(61)), KAVEL, .4)]), .95, 1.5, 416, 7), 'prarie1': (lambda: axgras(62, 1, 0, 180, .42, (.55, 1.2), PRARIE, PRARIE, vippor=.5), 1.35, 2.0, 448, 6),
    'bunke': (lambda: visa([('o', T.ormbunke(R(73), 13, 1.0), HOSTBUNKE, .45)]), 1.15, 2.1, 352, 14), 'stock1': (lambda: N.gor_stock(84), .95, 4.6, 352, 9),
}); stenar('nordamerika', GRAGRANIT, (.045, .075, .018))
remsa('nordamerika', 'kant1', lambda: snar(71, [(20, 34, .065, .042, HOSTRIS), (8, 26, .07, .05, RODLONN)], (30, .15, (.3, .75), (.5, 1.7), (.005, .010)), PRARIE, 3, HOSTBUNKE)); remsa('nordamerika', 'kant2', lambda: snar(72, [(22, 26, .13, .065, EKGRON)], (30, .15, (.35, .85), (.5, 1.7), (.007, .013)), SLY, 3))
upp_av('nordamerika', ('lonn1', 'lonn2', 'lonn3', 'lonn4', 'asp1', 'douglas1', 'gran1', 'gran2', 'tall1', 'cypress1', 'cypress2', 'ek1', 'sabal1', 'kokos1', 'mangrove1'), ('hostbuske1', 'hostbuske2', 'palmetto1', 'buske1', 'stock1', 'sten1', 'sten2', 'sten3'))
UPPIFRAN['nordamerika'].update({
    'vass1': (lambda: na_vass(51, 170, 1.7, (1.5, 2.3)), 4.2, 320), 'dun1': (lambda: na_kaveldun(53, 90, 1.3, (1.3, 2.0)), 3.4, 256), 'nackros1': (lambda: nackrosor(54, pladder(R(55), 44, 1.4, 1.4, .13, .26), NACKGRON, VITROS), 3.2, 288),
    'starr1': (lambda: tuvor(61, 5, .6, 110, .34, (.3, .75), (.7, 1.9), (.008, .014), f=KAVEL), 2.5, 224), 'prarie1': (lambda: axgras(62, 5, .7, 120, .38, (.55, 1.1), PRARIE, PRARIE, vippor=.4, B=(.009, .015)), 3.0, 224),
})

# ================= URTIDEN: inget gräs och nästan inga blommor. Fjällträd och jättefräken, trädormbunkar, kottepalmer, araukarior, ginkgo och sekvojor, svamptorn, brända träd och ben (urtidsvaxter.py) =================
import urtidsvaxter as U
SAKER['urtiden'], UPPIFRAN['urtiden'] = {}, {}; UR = SAKER['urtiden']; URSTEN = [(.055, .052, .044), (.155, .145, .118), (.29, .27, .22)]; O3 = V((0, 0, 0))
def ur_kant(fro, farger, kotte=1):
    r = R(fro); U.bunkar(fro, [(r.uniform(-1.7, 1.7), r.uniform(-.35, .35), r.uniform(.45, .95)) for _ in range(7)], farger); m = [L.flytta(T.gras(r, 30, .15, (.25, .6), (.5, 1.6), (.008, .016)), r.uniform(-1.8, 1.8), r.uniform(-.35, .35)) for _ in range(6)]; visa([('g', sum(m, []), U.SIV, .4)])
    for k in range(kotte): U.kottepalm(fro + k, .10, .62, 20, .10, U.KOTTGRON, .16, .8, V((r.uniform(-1.2, 1.2), 0, 0)), f'c{k}')
UR.update({
    'fjall1': (lambda: U.fjalltrad(1, 25, 6, .25, unga=16), 26.5, 11.5, 1536), 'fjall2': (lambda: U.fjalltrad(2, 17, 5, .25, .017), 18.0, 8.6, 1216), 'sigill1': (lambda: U.sigilltrad(3, 15), 15.6, 6.6, 1152), 'sigill2': (lambda: U.sigilltrad(4, 9, 1), 9.6, 4.4, 832),
    'kalamit1': (lambda: U.jattefraken(5, 11.5, 19, .19), 11.9, 5.4, 1024), 'kalamit2': (lambda: U.jattefraken(6, 6.5, 14, .21, 3), 6.8, 4.6, 704),
    'tradorm1': (lambda: U.tradormbunke(7, 5.6, 2.9, 22, .15), 7.6, 6.0, 896), 'tradorm2': (lambda: U.tradormbunke(8, 2.6, 2.4, 20, .13, farger=U.ORMLJUS), 4.4, 5.0, 640), 'tradorm3': (lambda: [U.tradormbunke(9 + i, h, 2.5, 18, .12, .06, m=V((x, y, 0)), namn=f'o{i}') for i, (h, x, y) in enumerate(((7.4, 0, 0), (5.0, .9, .2), (3.4, -.8, -.1)))], 9.2, 6.6, 1024),
    'kotte1': (lambda: U.kottepalm(12, 2.3, 1.75, 46, .27, kotte=.62), 3.9, 3.7, 640), 'kotte2': (lambda: U.kottepalm(13, .35, 1.35, 36, .24, U.BLAGRON, .70), 1.55, 2.8, 448), 'kotte3': (lambda: [U.kottepalm(14 + i, h, l, 34, .21, U.KOTTGRON, .5, .5, V((x, 0, 0)), f'c{i}') for i, (h, x, l) in enumerate(((3.6, 0, 1.55), (1.7, .85, 1.3), (1.0, -.75, 1.2)))], 5.0, 4.4, 768),
    'arauk1': (lambda: U.araukaria(17, 26), 26.6, 15.2, 1536), 'arauk2': (lambda: U.araukaria(18, 18, .32, .56, 26), 18.5, 12.4, 1216), 'arauk3': (lambda: U.araukaria_ung(19, 12), 12.5, 6.8, 960), 'ginkgo1': (lambda: U.ginkgo(20, 13.5, .33), 14.2, 10.6, 1088), 'sekvoja1': (lambda: U.sekvoja(21, 32), 32.8, 9.6, 1664),
    'svamp1': (lambda: U.svamptorn(22, [(0, 0, 7.0), (.95, .1, 4.4), (-.85, -.1, 2.9), (.35, -.7, 1.5)]), 7.3, 3.6, 640), 'svamp2': (lambda: U.svamptorn(23, [(0, 0, 3.6), (.55, 0, 2.0), (-.5, .1, 1.3)]), 3.8, 2.0, 416), 'dott1': (lambda: U.dott(24, 9), 9.4, 6.0, 768), 'dott2': (lambda: U.dott(25, 5, 2), 5.4, 4.0, 512),
    'bunke1': (lambda: U.bunkar(31, [(0, 0, 1.15)]), 1.25, 2.4, 384, 10), 'bunke2': (lambda: U.bunkar(32, [(0, 0, 1.5), (.95, .1, .95), (-.9, -.1, 1.05)], U.ORMLJUS), 1.65, 4.0, 448, 8), 'bunke3': (lambda: U.bunkar(33, [(0, 0, .85), (.55, -.1, .6)], U.TORRBUNKE), .95, 2.3, 320, 10),
    'siv1': (lambda: tuva(61, 150, .36, (.45, 1.05), (.4, 1.4), (.010, .018), f=U.SIV), 1.1, 1.8, 384, 6), 'siv2': (lambda: tuva(62, 130, .32, (.25, .60), (.5, 1.6), (.008, .014), f=U.TORRSIV), .65, 1.5, 288, 7), 'matta1': (lambda: U.matta(65, 1.7, .8, 1500), .42, 3.7, 192, 12),
    'fraken1': (lambda: U.fraken(51, 34, .85), 2.5, 2.4, 896), 'fraken2': (lambda: U.fraken(52, 24, .7, (.7, 1.4), .20), 1.65, 2.0, 640), 'nackros1': (lambda: nackrosor(53, [(x, y + 1.1, q) for x, y, q in pladder(R(53), 26, 1.7, 1.0, .13, .27)], [(0, (.045, .090, .020)), (.6, (.075, .150, .030)), (1, (.17, .14, .05))], [(0, (.78, .62, .66)), (1, (.92, .84, .84))]), .42, 3.8, 160, 8),
    'alg1': (lambda: visa([('s', L.sjogras(R(55), 150, 1.6, .5), [(0, (.085, .060, .018)), (.6, (.16, .115, .032)), (1, (.27, .20, .06))], .3)]), .45, 3.8, 192, 8), 'stroma1': (lambda: U.stromatoliter(56, [(0, .1, .42), (.72, .0, .33), (-.75, .05, .36), (.35, -.45, .26), (-.35, -.42, .24), (1.2, -.3, .20), (-1.25, -.25, .22)]), .72, 3.2, 224, 9),
    'ben1': (lambda: U.skelett(71), 1.55, 6.6, 448, 10), 'bo1': (lambda: U.bo(72), .62, 2.4, 224, 16), 'stock1': (a_stock, 1.1, 5.2, 352, 9),
    'lava1': (lambda: ko_lava(84, [(0, 0, .62), (.75, -.1, .28)]), 1.1, 2.3, 352, 8), 'lava2': (lambda: ko_lava(85, [(-.6, .1, .42), (.35, 0, .50), (1.0, -.2, .26), (-1.1, -.2, .2)]), .95, 3.0, 320, 8), 'lava3': (lambda: ko_lava(86, [(0, 0, 1.15), (1.35, -.2, .5), (-1.2, -.1, .55)]), 2.0, 4.6, 448, 8),
}); stenar('urtiden', URSTEN, (.040, .080, .016))
remsa('urtiden', 'kant1', lambda: ur_kant(73, U.ORMGRON)); remsa('urtiden', 'kant2', lambda: ur_kant(74, U.ORMLJUS, 0))
upp_av('urtiden', ('fjall1', 'fjall2', 'sigill1', 'sigill2', 'kalamit1', 'kalamit2', 'tradorm1', 'tradorm2', 'tradorm3', 'kotte1', 'kotte3', 'arauk1', 'arauk2', 'arauk3', 'ginkgo1', 'sekvoja1', 'dott1'), ('kotte2', 'svamp1', 'svamp2', 'dott2', 'bunke1', 'bunke2', 'bunke3', 'stock1', 'ben1', 'bo1', 'lava1', 'lava2', 'lava3', 'sten1', 'sten2', 'sten3'))
UPPIFRAN['urtiden'].update({
    'fraken1': (lambda: U.fraken(51, 80, 1.6), 4.2, 320), 'fraken2': (lambda: U.fraken(52, 60, 1.3, (.7, 1.4), .20), 3.3, 256), 'nackros1': (lambda: nackrosor(53, pladder(R(54), 44, 1.5, 1.5, .13, .29), [(0, (.045, .090, .020)), (.6, (.075, .150, .030)), (1, (.17, .14, .05))], [(0, (.78, .62, .66)), (1, (.92, .84, .84))]), 3.4, 320),
    'siv1': (lambda: tuvor(61, 5, .7, 120, .36, (.4, .9), (.6, 1.8), (.011, .019), f=U.SIV), 3.0, 224), 'siv2': (lambda: tuvor(62, 6, .75, 100, .30, (.25, .6), (.7, 1.9), (.009, .015), f=U.TORRSIV), 2.6, 224), 'matta1': (lambda: U.matta(65, 1.5, 1.5, 2400), 3.4, 256), 'stroma1': (lambda: U.stromatoliter(56, [(math.cos(k * 2.4) * .33 * k ** .5, math.sin(k * 2.4) * .33 * k ** .5, .40 - .018 * k) for k in range(14)]), 3.4, 256),
})
