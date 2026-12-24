# Urtiden: en kontinent i väster med sjöar, träsk och floder, och urhavet i öster med vulkaner och kratern efter meteoriten. Den största kartan. Mått i tusental
# världsenheter, se karta/rita_varld.py.
import math
import numpy as np
from rita_varld import Varld, smoothstep, hexf

PI = math.pi


def rita():
    v = Varld("urtiden", 64000, 44800, 66)
    e, flod = v.ellips, v.flod
    X, Y = v.xx / 1000, v.yy / 1000
    I = lambda x0, y0, x1, y1: (X > x0) & (X < x1) & (Y > y0) & (Y < y1)
    v.fritt += [(o["passage"][0] / 1000, o["passage"][1] / 1000, 1.0) for o in v.data["omraden"] if "passage" in o]
    kort = lambda pts, b=1.0, fro=15: v.vatten(flod(pts, [b * 1.45, b, b * 1.45]), 50, 700, fro)      # en passage: smalast i mitten

    # ---------------- havet, och landet runt kratern i nordost ----------------
    v.vatten(v.yta([(31.0, -2), (32.4, 3), (31.2, 7), (32.8, 11), (31.7, 15), (32.2, 19), (31.9, 23), (32.3, 27), (31.4, 31), (32.7, 35), (31.9, 38.4), (32.6, 42), (31.4, 47), (68, 47), (68, -2)]), 560, 2200, 1)
    v.land(v.yta([(50.2, -2), (49.5, 4), (49.0, 9), (49.7, 13.6), (51.4, 17.0), (54.6, 18.3), (59.4, 18.4), (63, 19.2), (68, 18.8), (68, -2)]), 420, 1700, 2)

    # ---------------- sjöarna och floderna ----------------
    for i, q in enumerate([(9.5, 22.0, 4.2, 2.8, .1), (6.8, 23.6, 2.2, 1.5, .2), (12.2, 20.7, 1.8, 1.4, -.2)]):              # Ormbunkssjön
        v.vatten(e(*q), 380, 1500, 10 + i)
    kort([(9.4, 24.4), (9.3, 26.25), (9.0, 28.0)], 1.05)
    for i, q in enumerate([(8.6, 30.7, 3.9, 2.6, -.15), (11.9, 29.6, 2.0, 1.4, .3), (5.2, 31.8, 1.8, 1.2, .1)]):              # Kottepalmsviken
        v.vatten(e(*q), 460, 1300, 20 + i)
    kort([(8.2, 32.9), (8.0, 34.7), (7.8, 36.4)], 1.0)
    for i, q in enumerate([(7.4, 39.3, 4.8, 3.0, .05), (12.4, 38.6, 2.5, 1.9, -.2), (4.2, 41.4, 1.9, 1.3, .2)]):              # Kolträsket
        v.vatten(e(*q), 560, 1500, 30 + i)
    kort([(13.0, 20.8), (14.7, 20.7), (16.4, 20.4)], 1.0)
    v.vatten(flod([(16.2, 20.5), (18.0, 19.3), (20.2, 18.8), (22.3, 20.1), (23.5, 22.2)], [1.9, 2.5, 2.9, 2.5, 2.0], (.10, 3.0), 40, .15), 300, 1300, 40)      # Långhalsfloden
    v.vatten(flod([(20.0, 19.6), (19.3, 21.6), (19.8, 23.8)], [2.0, 2.3, 1.7], (.08, 2.6), 41, .15), 260, 1100, 41)
    v.vatten(e(22.0, 23.4, 1.5, .9, .5), 260, 1100, 42)
    v.vatten(flod([(20.4, 22.8), (21.4, 23.3)], 1.1), 60, 700, 43)
    kort([(20.2, 18.0), (20.3, 15.9), (20.4, 14.2)], 1.05, 44)
    kort([(19.8, 23.8), (19.8, 25.4), (19.7, 27.2)], 1.0, 45)
    kort([(23.6, 22.4), (25.2, 22.95), (26.8, 23.2)], 1.0, 46)
    for i, q in enumerate([(28.4, 23.3, 1.95, 4.0, .1), (27.2, 26.6, 1.7, 1.2, .3), (28.6, 19.6, 1.2, 1.5, .2)]):              # Flygödlelagunen
        v.vatten(e(*q), 330, 1200, 50 + i)
    kort([(29.8, 23.4), (31.3, 23.4), (32.9, 23.3)], 1.1, 53)
    kort([(9.0, 20.0), (8.7, 18.2), (8.3, 16.7)], 1.0, 54)
    v.vatten(flod([(8.3, 16.9), (6.3, 15.4), (4.9, 12.9), (7.0, 11.2), (9.8, 11.7), (11.7, 9.7), (10.4, 7.1), (7.4, 6.2), (4.9, 4.6)], [1.5, 1.8, 2.0, 1.7, 2.1, 1.9, 2.0, 2.4, 1.7], (.05, 1.9), 55), 200, 1000, 55)      # Röda klyftan
    v.vatten(e(7.6, 5.4, 2.1, 1.3, -.2), 260, 1100, 56)
    v.vatten(flod([(20.4, 14.4), (18.2, 12.9), (16.5, 10.4), (17.5, 7.7), (20.5, 6.2), (23.7, 7.0), (25.5, 9.7), (27.7, 12.2)], [2.0, 2.6, 3.0, 3.1, 3.3, 3.2, 2.8, 2.2], (.10, 3.2), 60, .18), 360, 1500, 60)      # Spinosaurusfloden
    for i, q in enumerate([(27.2, 13.0, 1.9, 1.2, .5), (19.4, 9.8, 1.4, .8, .4), (22.6, 4.2, 1.5, .9, -.2)]):
        v.vatten(e(*q), 300, 1200, 61 + i)
    v.vatten(flod([(17.8, 10.0), (18.8, 9.8)], 1.2), 60, 700, 64)
    v.vatten(flod([(21.8, 5.6), (22.4, 4.8)], 1.3), 60, 700, 65)
    for i, q in enumerate([(19.4, 31.0, 4.5, 3.8, .1), (22.8, 28.8, 1.9, 1.5, .3), (16.2, 33.6, 1.8, 1.4, -.2), (22.4, 33.4, 1.7, 1.4, .4)]):      # Tyrannosjön
        v.vatten(e(*q), 480, 1700, 70 + i)
    kort([(32.6, 38.4), (30.9, 38.6), (29.0, 38.9)], 1.1, 75)
    for i, q in enumerate([(24.8, 39.9, 4.2, 2.8, 0), (27.8, 38.6, 1.9, 1.7, .2), (20.3, 41.0, 2.4, 1.5, .1)]):              # Saltöknens hav
        v.vatten(e(*q), 520, 1700, 76 + i)

    # ---------------- reven och klipporna mellan haven ----------------
    remsor, oar, linjer = [], [], []

    def rev(pts, bredd=.42, slinga=(.28, 3.8), fro=0, tat=1.0):
        """En rad smala öar längs punkterna, med större öar på. tat = hur tätt mellan de större."""
        remsor.append((pts, bredd, slinga, 300 + fro, .34))
        L, g = v.linje(pts, slinga, 300 + fro), np.random.default_rng(fro + 5)
        m = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(L[:, :2], axis=0).T))]) / 1000
        linjer.append((L[:, :2] / 1000, m))
        t = g.uniform(.2, 1.5)
        while t < m[-1]:
            i = int(np.searchsorted(m, t)); j, k = min(i + 8, len(L) - 1), g.random(); r = .28 + .95 * k ** 2.2
            oar.append((L[i, 0] / 1000 + g.normal() * r * .25, L[i, 1] / 1000 + g.normal() * r * .25, r, r * g.uniform(.45, .85), math.atan2(L[j, 1] - L[i, 1], L[j, 0] - L[i, 0]) + g.normal() * .3, fro * 50 + i, .5))
            t += (r + g.uniform(.5, 2.8)) / tat

    rev([(31.0, 17.6), (33.6, 18.4), (36.0, 18.2), (38.6, 17.7), (41.2, 18.7)], fro=1)                         # Kalklagunen | Fisködlebukten
    rev([(31.0, 28.4), (33.0, 28.0), (35.0, 27.6), (38.0, 28.5), (41.2, 28.0)], fro=2)                         # Kalklagunen | Trilobitrevet
    rev([(41.2, 18.7), (42.3, 21.0), (41.4, 23.6), (42.4, 26.0), (41.2, 28.0)], fro=3)                         # Kalklagunen | Kritahavet
    rev([(41.2, 18.7), (42.3, 15.8), (41.6, 13.0), (40.6, 9.8), (41.8, 6.4), (40.8, 3.0), (41.6, -2.5)], fro=4)      # Fisködlebukten | Vulkanhavet
    rev([(41.2, 18.7), (43.6, 17.2), (46.2, 17.6), (48.8, 18.4), (51.6, 17.4)], fro=5)                         # Vulkanhavet | Kritahavet
    rev([(41.2, 28.0), (40.6, 30.8), (40.0, 33.5), (41.2, 36.6), (40.2, 40.0), (41.0, 47)], fro=6)               # Trilobitrevet | Pansarhavet
    rev([(41.2, 28.0), (43.8, 29.2), (46.6, 28.3), (49.2, 29.3), (51.8, 28.4)], fro=7)                         # Kritahavet | Pansarhavet
    rev([(51.8, 28.4), (53.0, 30.6), (52.4, 33.0), (51.4, 36.4), (52.6, 40.0), (51.8, 47)], fro=8)               # Pansarhavet | Megalodonhavet
    rev([(51.8, 28.4), (52.9, 25.6), (51.7, 22.8), (52.8, 20.2), (52.2, 17.2)], fro=9)                         # Kritahavet | Megalodonhavet
    v.land(v.floder(remsor), 85, 700, 300)
    for q in oar:
        v.o(*q)

    # kratern: en rund sjö med en topp i mitten, och öppningen i söder
    v.vatten(e(56.6, 10.4, 5.2, 4.9), 240, 1500, 80)
    v.vatten(flod([(57.0, 14.4), (57.0, 17.6), (57.0, 20.6)], [2.9, 2.5, 3.4]), 110, 900, 81)

    # öppningarna: där är bommarna, och bojlinjerna i de breda. Läget flyttas till närmaste punkt på revet
    for id, v_ in dict(kottepalmsviken=0, koltrasket=0, langhalsfloden=PI / 2, flygodlelagunen=PI / 2 + .3, rodaklyftan=.1, kalklagunen=PI / 2, spinosaurusfloden=0, tyrannosjon=0, saltoknen=PI / 2).items():
        o = next(o for o in v.data["omraden"] if o["id"] == id); v.passage(id, o["passage"][0] / 1000, o["passage"][1] / 1000, v_)
    for id in ("trilobitrevet", "fiskodlebukten", "vulkanhavet", "pansarhavet", "kritahavet", "megalodonhavet"):
        o = next(o for o in v.data["omraden"] if o["id"] == id); px, py = (q / 1000 for q in o["passage"])
        L, m = min(linjer, key=lambda q: np.hypot(q[0][:, 0] - px, q[0][:, 1] - py).min()); i = int(np.argmin(np.hypot(L[:, 0] - px, L[:, 1] - py)))
        pa = lambda t: tuple(float(c) for c in L[int(np.clip(np.searchsorted(m, m[i] + t), 0, len(L) - 1))])
        (x, y), p, q = pa(0), pa(-.6), pa(.6); a = math.atan2(q[1] - p[1], q[0] - p[0])
        if math.hypot(x - px, y - py) > .03:
            print(f"passagen till {id}: [{x * 1000:.0f}, {y * 1000:.0f}]")
        if not o["lasUpp"].get("boj"):
            v.vatten(e(x, y, .6, 1.05, a), 40, 500, 60, 60); v.passage(id, x, y, a)
        else:
            r = dict(kritahavet=1.6, megalodonhavet=2.0)[id]
            for t in np.linspace(-r + .8, r - .8, 5):
                v.vatten(e(*pa(t), .8, 1.05, a), 60, 900, 61, 60)
            v.bojar(id, [pa(t) for t in np.linspace(-r - .9, r + .9, 7)], (x, y))
    v.bojar("meteorkratern", [(54.9, 17.6), (55.8, 17.6), (57.0, 17.6), (58.2, 17.6), (59.1, 17.6)], (57.0, 17.6))

    # ---------------- öarna i varje område ----------------
    berg_o = np.zeros_like(v.F)
    # Ormbunkssjön: några få, gröna öar
    v.o(11.4, 22.6, .55, .38, .4, 1); v.o(8.8, 20.6, .34, .24, -.3, 2)
    v.sprid(I(4, 18.5, 14, 25), 9, (.10, .30), .7, .5, 1, klungor=.5, intill=.7)
    # Kottepalmsviken: runda öar tätt ihop
    v.fritt += [(8.2, 30.4, .9), (11.4, 29.6, .7), (6.0, 31.8, .7)]
    v.sprid(I(3, 28, 15, 34), 26, (.12, .44), .42, .36, 2, platt=(.6, 1), ojamn=.45, intill=.6)
    # Kolträsket: hundratals små tuvor med fjällträd, och några öppna vatten
    v.fritt += [(7.6, 38.2, .8), (5.0, 39.6, .7), (9.8, 40.0, .8), (12.2, 38.4, .75), (4.4, 41.2, .6), (7.2, 41.2, .6)]
    v.sprid(I(2, 36, 15.5, 43.5), 60, (.18, .46), .32, .28, 3, platt=(.5, 1), ojamn=.55, intill=.6)
    v.sprid(I(2, 36, 15.5, 43.5), 120, (.12, .18), .30, .26, 4, platt=(.7, 1), intill=.75)
    # Långhalsfloden: sandöar längs strömmen
    v.fritt += [(20.2, 18.9, .8), (22.6, 21.0, .7), (17.6, 19.6, .7), (19.4, 21.8, .7)]
    v.sprid(I(15.8, 17, 24.6, 24.6), 12, (.24, .62), .45, .38, 5, platt=(.18, .32), rikt="langs", intill=.5)
    # Flygödlelagunen: låga sandrevlar
    v.fritt += [(28.4, 21.0, .8), (28.4, 25.0, .8)]
    v.sprid(I(25.8, 17, 31, 28.2), 12, (.14, .42), .5, .42, 6, platt=(.22, .5), rikt=1.45, intill=.6)
    # Röda klyftan: klippblock
    v.fritt += [(7.4, 6.0, .9), (10.0, 11.6, .7), (5.2, 13.0, .7), (11.4, 9.4, .6)]
    v.sprid(I(3, 3, 13.5, 16.6), 24, (.07, .22), .42, .34, 7, berg=berg_o, intill=.75)
    # Spinosaurusfloden: långa sandbankar
    v.fritt += [(17.2, 9.0, .9), (21.0, 6.3, .9), (24.8, 8.4, .8), (19.0, 13.4, .8), (27.2, 12.6, .7)]
    v.sprid(I(14.5, 3, 30, 14.6), 24, (.26, .82), .46, .40, 8, platt=(.16, .28), rikt="langs", intill=.5)
    # Tyrannosjön: skogsöar
    v.o(18.2, 31.8, .72, .5, .5, 3); v.o(21.4, 30.4, .45, .3, -.4, 4)
    v.sprid(I(14, 27, 25, 35.4), 16, (.12, .46), .6, .5, 9, klungor=.6, intill=.6)
    # Saltöknen: flata, vita saltöar
    v.fritt += [(24.8, 39.6, .9), (21.0, 40.8, .7), (27.6, 38.8, .7)]
    v.sprid(I(17, 36, 30, 43.8), 30, (.10, .52), .5, .42, 10, platt=(.45, .9), ojamn=.6, klungor=.4, intill=.55)
    # Kalklagunen: långsmala kalkrev
    v.fritt += [(36.6, 23.2, 1.0), (34.6, 21.0, .8), (38.6, 25.6, .8)]
    v.sprid(I(32, 18.6, 41.4, 27.6), 24, (.14, .72), .6, .5, 11, platt=(.18, .36), rikt=.2, klungor=.5, intill=.45)
    # Trilobitrevet: runda rev, tätt
    v.fritt += [(35.6, 33.6, 1.0), (37.6, 40.4, .9), (34.6, 41.2, .8), (37.4, 30.6, .8)]
    v.sprid(I(32, 28.4, 40.4, 44), 56, (.12, .74), .44, .40, 12, platt=(.55, 1), ojamn=.45, klungor=.45, intill=.4)
    # Fisködlebukten: en stor ö och små
    v.o(36.4, 9.2, 1.7, 1.05, .7, 5, .45); v.vatten(e(36.9, 8.6, .55, .4, .7), 90, 700, 82)
    v.sprid(I(32.4, 0, 41, 17.6), 18, (.12, .55), .9, .6, 13, klungor=.6, intill=.5)
    # Vulkanhavet: den stora vulkanen, en mindre, och svarta skär
    for q in [(46.2, 8.6, 2.35, 2.05, .3, 60, .28), (44.6, 14.2, .95, .75, -.3, 61, .3), (46.6, 2.6, .9, .7, .5, 62, .3)]:
        ruta, f = v.o(*q); berg_o[ruta] = np.maximum(berg_o[ruta], f > -60)
    v.vatten(e(44.5, 9.8, .8, .55, -.6), 140, 900, 83)
    v.sprid(I(41.6, 0, 50, 17.2), 40, (.10, .46), .55, .5, 14, berg=berg_o, klungor=.7, intill=.5)
    # Pansarhavet: få, höga klippor
    v.sprid(I(41, 29, 52.4, 44), 22, (.14, .62), 1.0, .65, 15, platt=(.4, .8), berg=berg_o, klungor=.6, intill=.5)
    # Kritahavet: vita klippöar på rad
    for i, q in enumerate([(45.2, 21.6, .8, .34, .5), (47.4, 23.6, 1.0, .36, .6), (49.6, 25.6, .7, .3, .5)]):
        ruta, f = v.o(*q, 90 + i, .35); berg_o[ruta] = np.maximum(berg_o[ruta], f > -40)
    v.sprid(I(42.4, 18.8, 52, 28), 14, (.10, .42), .8, .6, 16, platt=(.3, .6), rikt=.5, berg=berg_o, klungor=.5, intill=.5)
    # Megalodonhavet: nästan tomt, med en ensam ö
    v.o(58.2, 31.4, 1.05, .8, .4, 95, .35)
    v.sprid(I(53, 19.5, 64, 44.8), 14, (.10, .36), 1.8, .8, 17, klungor=.6, intill=.5)
    # kratern: toppen i mitten och små skärvor i en ring
    ruta, f = v.o(56.6, 10.2, 1.0, .85, .2, 96, .35); berg_o[ruta] = np.maximum(berg_o[ruta], f > -60)
    for i in range(11):
        a = i * 2 * PI / 11 + .35
        if abs(a - PI / 2) > .45:
            ruta, f = v.o(56.6 + 2.7 * math.cos(a), 10.3 + 2.5 * math.sin(a), .16 + .1 * (i % 3), .13 + .05 * (i % 2), a, 100 + i, .5); berg_o[ruta] = np.maximum(berg_o[ruta], f > -40)

    # ---------------- områdena ----------------
    v.dela({"ormbunkssjon": (9.0, 22.0), "kottepalmsviken": (8.2, 30.4), "koltrasket": (7.6, 38.2), "langhalsfloden": (20.2, 18.9), "flygodlelagunen": (28.4, 23.2), "rodaklyftan": (7.4, 6.0), "kalklagunen": (36.6, 23.2), "spinosaurusfloden": (21.0, 6.3),
            "tyrannosjon": (19.6, 29.6), "trilobitrevet": (35.6, 33.6), "saltoknen": (24.8, 39.6), "fiskodlebukten": (36.0, 14.4), "vulkanhavet": (43.4, 6.0), "pansarhavet": (46.4, 36.0), "kritahavet": (46.6, 20.2), "megalodonhavet": (57.0, 26.0), "meteorkratern": (56.8, 13.4)})
    v.namnplats = dict(ormbunkssjon=(9.2, 21.6), koltrasket=(7.8, 39.4), langhalsfloden=(20.0, 20.2), flygodlelagunen=(28.4, 23.4), rodaklyftan=(8.0, 8.6), kalklagunen=(36.6, 23.4), spinosaurusfloden=(20.6, 6.6), trilobitrevet=(36.0, 35.8), saltoknen=(24.4, 40.0),
                       fiskodlebukten=(36.4, 5.6), vulkanhavet=(46.0, 12.0), pansarhavet=(46.4, 36.4), kritahavet=(46.8, 25.8), megalodonhavet=(57.6, 36.0), meteorkratern=(56.6, 8.4), tyrannosjon=(19.4, 29.4))

    # ---------------- vattnet ----------------
    djup = v.djup(dict(ormbunkssjon=.5, kottepalmsviken=.3, koltrasket=.34, langhalsfloden=.5, flygodlelagunen=.34, rodaklyftan=.6, kalklagunen=.32, spinosaurusfloden=.55, tyrannosjon=.75, trilobitrevet=.4, saltoknen=.42, fiskodlebukten=.85, vulkanhavet=.95,
                       pansarhavet=.95, kritahavet=.9, megalodonhavet=1.0, meteorkratern=1.0),
                  dict(ormbunkssjon=560, kottepalmsviken=520, koltrasket=420, langhalsfloden=460, flygodlelagunen=560, rodaklyftan=380, kalklagunen=900, spinosaurusfloden=560, tyrannosjon=560, trilobitrevet=620, saltoknen=700, fiskodlebukten=620, vulkanhavet=460,
                       pansarhavet=520, kritahavet=480, megalodonhavet=560, meteorkratern=330))
    vass = v.vassband(dict(ormbunkssjon=.55, kottepalmsviken=.75, koltrasket=.6, langhalsfloden=.35, flygodlelagunen=.2, spinosaurusfloden=.12, tyrannosjon=.4))
    blad = np.clip((.5 + .31 * (v.brus(800, 91, 3) + v.brus(300, 92, 2) * .4) - .36) * 5, 0, 1) * smoothstep(40, 160, v.D)      # svag vass blir näckrosor
    vass = np.maximum(vass, blad * v.per(dict(kottepalmsviken=.13, ormbunkssjon=.05, koltrasket=.05), 0, 100) * v.vatten_)
    salt = v.per(dict(koltrasket=.3, flygodlelagunen=.55, kalklagunen=1, trilobitrevet=1, saltoknen=1, fiskodlebukten=1, vulkanhavet=1, pansarhavet=1, kritahavet=1, megalodonhavet=1, meteorkratern=1), 0, 300)
    salt = np.minimum(salt, 1 - .5 * smoothstep(.1, .4, vass))      # under .6 där det är vass, annars växer inga vattenväxter där (kartnatur.js, natur.js)
    nyans = v.nyans(320)
    i_krater = np.hypot((X - 56.6) / 1.05, Y - 10.4) + v.brus(900, 95, 3) * .08
    nyans = nyans + (hexf("#4a1638") / 255 - nyans) * (smoothstep(2.6, 1.2, i_krater) * (v.omr == 17) * .75)[..., None]      # varmt, rödsvart vatten runt toppen

    # ---------------- landet ----------------
    land, n = -v.D, v.brus(3000, 81, 3)
    n2 = v.brus(1700, 87, 4, .6)
    klump = lambda cx, cy, r, mj=.7: smoothstep(1.1, 1 - mj, np.hypot(X - cx, Y - cy) / r + n2 * .38)
    vul = [np.hypot((X - cx) / 1.08, Y - cy) + v.brus(1500, 82 + i, 5, .6) * .30 for i, (cx, cy) in enumerate([(46.2, 8.6), (44.6, 14.2), (46.6, 2.6)])]
    hojd = np.maximum.reduce([.44 * klump(13.6, 15.2, 2.2), .5 * klump(1.5, 18.6, 2.4), .46 * klump(1.2, 27.5, 2.0), .42 * klump(14.6, 26.0, 1.8), .5 * klump(27.0, 32.4, 2.2), .42 * klump(24.8, 14.8, 1.9), .5 * klump(1.4, 35.6, 1.8), .44 * klump(15.6, 41.6, 1.7), .4 * klump(29.6, 6.0, 1.8)])
    berg = v.bergen(hojd, oro=.6)
    rod = smoothstep(15.0, 11.6, X + n * 1.5 + n2 * .5) * smoothstep(18.4, 16.0, Y + n * 1.2 + n2 * .4)                                                    # de röda bergen
    berg = np.maximum(berg, np.clip(rod * (.38 + .13 * np.sin(Y * 3.1 + X * 1.4 + 4.6 * n2 + 2.4 * n) * (.5 + .5 * np.clip(n + .5, 0, 1)) + .26 * n2 + .12 * v.brus(600, 89, 3)), 0, .7) * smoothstep(20, 120, land))
    berg = np.maximum(berg, v.klippor(v.per(dict(rodaklyftan=1.0, vulkanhavet=.8, pansarhavet=.55, kritahavet=.7, meteorkratern=.9), 0)))
    berg = np.maximum(berg, np.clip(.74 - .19 * vul[0], 0, .72) * smoothstep(1.75, 1.35, vul[0]) * smoothstep(20, 240, land))      # vulkanerna: högst .72, så att det inte blir snö
    berg = np.maximum(berg, np.clip(.66 - .34 * vul[1], 0, .62) * smoothstep(20, 160, land)); berg = np.maximum(berg, np.clip(.66 - .36 * vul[2], 0, .62) * smoothstep(20, 160, land))
    krater = np.hypot((X - 56.6) / 1.05, Y - 10.4) + n2 * .10
    berg = np.maximum(berg, .70 * smoothstep(7.4, 5.4, krater) * smoothstep(20, 200, land) * (X > 49) * (Y < 20) * (.82 + .22 * v.brus(700, 88, 3)))                      # kraterns kant
    berg = np.maximum(berg, np.where(berg_o > 0, .5, 0) * (land > -40) * (.65 + .45 * v.brus(500, 83, 2)))
    # öknen runt Spinosaurusfloden och saltet i söder: svagt i bergkanalen (runt 0,2), utan skog
    oken = np.maximum(smoothstep(13.0, 15.2, X + n * 1.7 + n2 * .6) * smoothstep(15.8, 13.6, Y + n * 1.4 + n2 * .5) * (X < 33.5), smoothstep(15.6, 18.2, X + n * 1.8 + n2 * .6) * smoothstep(34.2, 36.6, Y + n * 1.4 + n2 * .5) * (X < 33.5))
    gront = smoothstep(420, 180, land + v.brus(700, 85, 3) * 120) * smoothstep(20, 16, Y)                                              # den gröna remsan längs floden
    berg = np.maximum(berg, .2 * oken * (1 - gront) * smoothstep(20, 90, land))
    mangd = .86 - .16 * smoothstep(17, 19, X) * smoothstep(16, 18, Y) * smoothstep(26, 24, Y) + .08 * v.per(dict(tyrannosjon=1, koltrasket=1), 0, 700)
    mangd = (mangd + (.74 - mangd) * smoothstep(29, 32.5, X + n2 * .8)) * (1 - oken) + .52 * oken * gront - .55 * rod * smoothstep(.3, .5, berg)
    mangd = mangd - .72 * (X > 48) * (Y < 20.5) * smoothstep(8.6, 6.6, krater)
    skog = v.skogar(np.clip(mangd, 0, 1), 2300)
    skog = np.maximum(skog, smoothstep(20, 90, land) * smoothstep(480, 240, land) * v.per(dict(koltrasket=1, kottepalmsviken=.8, ormbunkssjon=.75, tyrannosjon=.8, langhalsfloden=.4, flygodlelagunen=.35, trilobitrevet=.7, fiskodlebukten=.8, kalklagunen=.4, megalodonhavet=.8, kritahavet=.5), 0, 200) * (v.Dstor > 60) * (1 - oken))
    skog = skog * (1 - smoothstep(.36, .55, berg) * .85)
    myr = np.maximum(v.flack(8.0, 39.2, 6.4, 4.2, .05, 1, 450) * .95, v.flack(8.6, 30.6, 4.4, 3.2, 0, 2, 350) * .45)
    for i, q in enumerate([(16.8, 23.4, 1.3, .8), (24.6, 18.0, 1.1, .7), (13.4, 32.8, 1.2, .8), (24.6, 27.0, 1.2, .7), (3.6, 25.8, 1.2, .8)]):
        myr = np.maximum(myr, v.flack(*q, .3, 10 + i, 300) * .6)
    berg = berg * (1 - myr)
    # Under vattnet: skog = svampdjur och koraller (0..1), myr = sjögräs, som gör botten mörk och grön
    k = .5 + .33 * (v.brus(1500, 97, 3) * .6 + v.brus(420, 98, 3) * .7); nara = smoothstep(60, 160, v.D) * smoothstep(900, 260, v.D)
    korall = np.clip((k - .52) * 5, 0, 1) * nara * v.per(dict(kalklagunen=.55, trilobitrevet=1, fiskodlebukten=.5, vulkanhavet=.25, pansarhavet=.5, kritahavet=.4, megalodonhavet=.3, saltoknen=.15), 0, 250)
    gras_ = np.clip((.5 + .33 * (v.brus(2100, 99, 3) + v.brus(500, 94, 2) * .4) - .44) * 5, 0, 1) * smoothstep(40, 260, v.D) * v.per(dict(kalklagunen=.25, trilobitrevet=.45, fiskodlebukten=.3, ormbunkssjon=.4, kottepalmsviken=.6, flygodlelagunen=.4), 0, 250)
    vatt = v.vatten_
    skog, myr = np.where(vatt, korall, skog), np.where(vatt, np.maximum(gras_, np.where(v.omr == 3, myr, 0)), myr)
    pal = dict(gras="#8ea24c", gras2="#a9b25c", skog="#2c6a34", skog2="#5c9440", berg="#6a5a4c", sno="#f6f8fa", sand="#e2cf9c", myr="#4f6034", grund="#8cc8b4", vass="#6a8f3a")

    def under(L, V):                                    # öknen, saltet, de röda bergen, lavastenen och kratern i översikten
        ljus = np.clip(L.mean(-1, keepdims=True) / 150, .75, 1.2); syd = smoothstep(33, 36, Y)[..., None]; svart = np.maximum((v.omr == 13) & (X > 40), krater < 9)
        o = np.clip(oken * (1 - skog) * (1 - smoothstep(.3, .45, berg)) * (1 - gront * .5), 0, 1)[..., None]; L = L + ((np.array([222, 184, 122]) * (1 - syd) + np.array([240, 236, 226]) * syd) * ljus - L) * o
        L = L + (np.array([176, 88, 54]) * ljus - L) * (rod * smoothstep(.12, .4, berg))[..., None] * .8; L = L + (np.array([74, 66, 66]) * ljus - L) * (svart * smoothstep(.2, .45, berg))[..., None] * .8
        a = np.array([214, 128, 120]) * .75 + np.array([60, 90, 100]) * .25; V = V + (a - V) * (korall * .30 * (1 - np.clip(djup * 1.1, 0, .9)))[..., None]
        return L, V
    return v, dict(skog=np.clip(skog, 0, 1), berg=np.clip(berg, 0, 1), myr=np.clip(myr, 0, 1), vass=vass, djup=np.clip(djup, 0, 1), salt=salt, nyans=nyans, palett=pal, extra=under)
