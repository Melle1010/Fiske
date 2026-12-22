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
