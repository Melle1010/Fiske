# Korallhavet: mest hav. Områdena skiljs åt av långa rev (smala remsor av sand och palmöar), med en öppning där man kommer igenom. Mått i tusental
# världsenheter, se karta/rita_varld.py.
import math
import numpy as np
from rita_varld import Varld, smoothstep, hexf

PI = math.pi


def rita():
    v = Varld("korallhavet", 55200, 38400, 55)
    e, flod = v.ellips, v.flod
    X, Y = v.xx / 1000, v.yy / 1000
    v.fritt += [(o["passage"][0] / 1000, o["passage"][1] / 1000, 1.0) for o in v.data["omraden"] if "passage" in o]
    v.F[:] = 6000                                            # allt är hav från början

    # ---------------- fastlandet i väster, med mangroven ----------------
    v.land(v.yta([(-3, 5.4), (1.5, 6.3), (2.9, 9.3), (3.2, 12.4), (2.5, 15.6), (3.1, 19.0), (2.5, 23.0), (3.6, 26.4), (6.4, 27.4), (10.0, 27.7), (12.7, 27.4), (13.6, 30), (12.9, 33.5), (13.6, 36.6), (14.4, 42), (-3, 42)]), 420, 1900, 1)
    for i, q in enumerate([(7.6, 31.9, 3.6, 2.5, .1), (5.0, 33.9, 2.6, 1.7, .5), (9.8, 34.2, 2.3, 1.9, -.4), (3.6, 30.8, 1.7, 1.1, -.3)]):
        v.vatten(e(*q), 520, 1500, 10 + i)
    v.vatten(flod([(7.7, 26.4), (7.6, 28.2), (7.6, 30.0)], [1.5, 1.05, 1.5]), 60, 700, 15)

    # ---------------- reven ----------------
    remsor, palmoar, linjer = [], [], []

    def rev(pts, bredd=.36, slinga=(.26, 3.6), fro=0, tat=1.0):
        """Ett rev: en smal remsa sand längs punkterna, olika bred, med palmöar på. tat = hur tätt mellan palmöarna."""
        remsor.append((pts, bredd, slinga, 300 + fro, .32))
        L, g = v.linje(pts, slinga, 300 + fro), np.random.default_rng(fro + 5)
        m = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(L[:, :2], axis=0).T))]) / 1000
        linjer.append((L[:, :2] / 1000, m))
        t = g.uniform(.2, 1.5)
        while t < m[-1]:
            i = int(np.searchsorted(m, t))
            j, k = min(i + 8, len(L) - 1), g.random()
            r = .24 + .75 * k ** 2.6                         # de flesta är små, någon enstaka är stor
            palmoar.append((L[i, 0] / 1000 + g.normal() * r * .25, L[i, 1] / 1000 + g.normal() * r * .25, r, r * g.uniform(.42, .8), math.atan2(L[j, 1] - L[i, 1], L[j, 0] - L[i, 0]) + g.normal() * .3, fro * 50 + i, .5))
            t += (r + g.uniform(.5, 2.6)) / tat

    rev([(2.0, 9.4), (4.6, 9.4), (7.4, 9.0), (10.2, 9.9), (12.3, 12.2), (13.0, 15.4), (12.6, 18.4), (11.2, 20.6), (8.2, 21.2), (5.0, 20.9), (1.8, 20.6)], fro=1)         # runt Lagunen
    rev([(12.2, 19.4), (14.4, 20.8), (15.4, 23.0), (14.8, 25.4), (12.6, 28.6)], fro=2)                  # Sandrevlan mot öster
    rev([(15.3, 22.8), (17.9, 23.9), (20.8, 24.3), (22.6, 26.2), (23.7, 27.8)], fro=3)                               # Clownrevet | Sjögräsängen
    kr = lambda q: 1 + .055 * math.sin(3 * q + 1) + .035 * math.sin(5 * q + 2)
    vul = [(27.0 + 5.3 * kr(q) * math.cos(q), 31.2 + 5.2 * kr(q) * math.sin(q)) for q in np.linspace(0, 2 * PI, 21)]
    rev(vul, .36, (0, 1), 4, 1.2)                                                                       # ringen runt Vulkanön
    rev([(27.2, 36.2), (26.4, 37.6), (27.4, 42)], fro=5)                                                # Sjögräsängen | Hajpasset
    rev([(21.2, 24.5), (21.9, 22.6), (20.6, 20.4), (20.2, 18.2), (20.8, 16.2)], fro=7)                  # Clownrevet | Koralltorget
    kr2 = lambda q: 1 + .05 * math.sin(2 * q + .6) + .04 * math.sin(3 * q + 4)
    ring = [(20.8 + 3.95 * kr2(q) * math.cos(q), 12.6 + 3.65 * kr2(q) * math.sin(q)) for q in np.linspace(0, 2 * PI, 17)]
    rev(ring, .5, (0, 1), 8, 1.7)                                                                       # Atollen
    rev([(10.8, 10.4), (13.2, 9.0), (15.6, 9.9), (17.5, 10.8)], fro=9)                                  # Clownrevet | Skeppsvraket
    rev([(20.7, 9.0), (22.6, 6.6), (20.8, 3.6), (22.8, .8), (22.2, -2.5)], fro=10)                      # Skeppsvraket | Stora barriären
    rev([(24.5, 13.4), (27.2, 12.4), (30.2, 14.2)], fro=11)                                             # Koralltorget | Stora barriären
    rev([(30.0, 14.0), (31.7, 16.6), (31.0, 19), (31.5, 21.6), (30.6, 24.0), (31.0, 28.0)], fro=12)     # Koralltorget | Yttre revet, till ringen
    rev([(30.0, 14.0), (33.4, 12.8), (37.4, 11.8), (41.8, 13.0)], fro=13)                               # Yttre revet | Stora barriären
    rev([(41.6, 12.8), (43.2, 16.4), (42.0, 20), (41.4, 23.2)], fro=14)                                 # Yttre revet | Blå hålet
    rev([(41.4, 23.2), (39.0, 25.0), (36.4, 24.7), (33.8, 26.2), (30.6, 26.9)], fro=15)                 # Yttre revet | Hajpasset
    rev([(41.4, 23.2), (42.5, 24.3), (43.6, 25.5)], .36, (0, 1), 16)                                    # Hajpasset | Blå hålet
    rev([(43.4, 25.2), (40.6, 28.0), (39.2, 31), (40.0, 34.2), (37.4, 37.4), (37.8, 42)], fro=17)       # Hajpasset | Öppna havet
    rev([(41.6, 13.0), (44.6, 10.2), (43.2, 6.4), (42.0, 3.6), (44.0, 1.2), (43.2, -2.5)], fro=18)      # Stora barriären | Djuphavsbranten
    rev([(41.6, 12.8), (45.2, 12.4), (48.9, 13.4)], fro=19)                                             # Blå hålet | Djuphavsbranten
    rev([(48.7, 13.2), (50.6, 16.4), (49.8, 20.6), (50.2, 23.4), (48.4, 25.6)], fro=20)                 # Blå hålet | Djuphavsgraven
    rev([(48.8, 25.2), (46.2, 26.5), (43.2, 25.3)], fro=21)                                             # Blå hålet | Öppna havet
    rev([(48.4, 25.4), (50.8, 28.2), (49.2, 32), (50.7, 35.4), (49.8, 42)], fro=22)                     # Öppna havet | Djuphavsgraven
    rev([(48.8, 13.4), (50.8, 10.6), (50.2, 6.4), (51.2, 3.0), (50.2, -2.5)], fro=23)                   # Djuphavsbranten | Djuphavsgraven
    v.land(v.floder(remsor), 75, 700, 300)
    for q in palmoar:
        v.o(*q)

    # öppningarna i reven: där är bommarna, och bojlinjerna i de breda. Läget flyttas till närmaste punkt på revet
    v.passage("mangroven", 7.6, 28.2, 0)
    for o in v.data["omraden"][1:]:
        id, (px, py) = o["id"], (q / 1000 for q in o["passage"])
        if id == "mangroven":
            continue
        L, m = min(linjer, key=lambda q: np.hypot(q[0][:, 0] - px, q[0][:, 1] - py).min())
        i = int(np.argmin(np.hypot(L[:, 0] - px, L[:, 1] - py)))
        pa = lambda t: tuple(float(c) for c in L[int(np.clip(np.searchsorted(m, m[i] + t), 0, len(L) - 1))])
        (x, y), p, q = pa(0), pa(-.6), pa(.6)
        a = math.atan2(q[1] - p[1], q[0] - p[0])
        if math.hypot(x - px, y - py) > .03:
            print(f"passagen till {id}: [{x * 1000:.0f}, {y * 1000:.0f}]")
        if not o["lasUpp"].get("boj"):
            v.vatten(e(x, y, .58, .95, a), 40, 500, 60, 60)
            v.passage(id, x, y, a)
        else:
            r = dict(oppnahavet=1.7, djuphavsbranten=1.6, djuphavsgraven=2.0)[id]
            for t in np.linspace(-r + .8, r - .8, 5):
                v.vatten(e(*pa(t), .8, .95, a), 60, 900, 61, 60)
            v.bojar(id, [pa(t) for t in np.linspace(-r - .9, r + .9, 7)], (x, y))

    # ---------------- öarna och de små reven i varje område ----------------
    berg_o = np.zeros_like(v.F)
    I = lambda x0, y0, x1, y1: (X > x0) & (X < x1) & (Y > y0) & (Y < y1)
    # Lagunen: en palmö i mitten och några små
    v.o(9.6, 13.2, .7, .42, .6, 1)
    v.o(5.6, 18.2, .5, .34, -.3, 2)
    v.sprid(I(3, 9.5, 13, 20.8), 12, (.12, .34), .8, .55, 1, klungor=.5, intill=.6)
    # Sandrevlan: långa, smala revlar
    for i, q in enumerate([(5.6, 23.4, 1.3, .13, .12), (9.6, 23.2, 1.5, .15, -.12), (7.6, 25.4, 1.2, .13, .1), (11.6, 25.4, 1.1, .14, -.35), (12.4, 21.9, .8, .12, .5), (4.6, 25.6, .7, .11, .1)]):
        v.o(*q, 10 + i, .3)
    v.sprid(I(2, 21, 15, 28), 12, (.2, .6), .5, .42, 2, platt=(.14, .26), rikt=0, intill=.5)
    # Mangroven: tätt med öar, och några öppna vatten
    v.fritt += [(6.6, 30.4, .75), (8.8, 32.4, .75), (4.4, 33.4, .75), (9.8, 35.0, .7), (3.6, 30.6, .7), (9.8, 30.2, .65), (5.2, 34.9, .65), (10.6, 34.2, .6), (6.9, 32.9, .6)]
    v.sprid(I(1, 28, 13, 38), 52, (.2, .5), .30, .28, 3, platt=(.45, .85), ojamn=.6, intill=.6)
    v.sprid(I(1, 28, 13, 38), 90, (.12, .18), .30, .26, 4, platt=(.6, 1), intill=.8)
    # Clownrevet: runda rev
    v.sprid(I(13, 9, 21, 24.5), 30, (.13, .62), .5, .46, 5, platt=(.6, 1), ojamn=.42, klungor=.6, intill=.4)
    v.sprid(I(14, 24, 27.5, 38) & (np.hypot(X - 27, Y - 31.2) > 5.5), 14, (.12, .5), 1.0, .6, 6, klungor=.4, intill=.6)
    v.sprid(e(20.8, 12.6, 3.3, 3.0) > 0, 6, (.10, .26), .9, .6, 7, intill=.6)
    # Koralltorget: tätt med runda korallrev, som stånd på ett torg
    v.fritt += [(25.6, 19.4, .9), (28.6, 22.6, .85), (22.8, 23.2, .8), (28.8, 16.2, .8), (23.0, 18.0, .8)]
    v.sprid(I(20, 12.5, 32, 27) & (np.hypot(X - 27, Y - 31.2) > 5.2), 80, (.12, .85), .36, .36, 8, platt=(.55, 1), ojamn=.45, klungor=.35, intill=.4)
    # Vulkanön med vikar, och skär av svart sten
    ruta, f = v.o(26.9, 31.2, 2.7, 2.3, .3, 60, .26)
    berg_o[ruta] = np.maximum(berg_o[ruta], f > -60)
    v.vatten(e(24.9, 32.8, .95, .7, -.7), 160, 900, 62)
    v.vatten(e(28.9, 29.9, .8, .6, .5), 160, 900, 63)
    v.sprid(np.hypot(X - 27, Y - 31.2) < 5, 22, (.12, .5), .55, .5, 9, berg=berg_o, klungor=.7, intill=.4)
    # Skeppsvraket: vassa skär och rev
    v.sprid(I(0, 0, 21.4, 9.6), 34, (.12, .6), .6, .5, 10, platt=(.25, .6), rikt=.5, klungor=.7, intill=.45, berg=berg_o)
    # Yttre revet: långa rev på rad, i nord och syd
    inre = []
    for i, (x, y0, y1) in enumerate([(34.2, 14.4, 17.6), (34.6, 19.4, 23.0), (37.2, 14.6, 19.0), (37.6, 20.9, 22.7), (40.0, 14.6, 16.9), (39.9, 18.6, 21.6)]):
        inre.append(([(x, y0), (x + .25, (y0 + y1) / 2), (x - .1, y1)], .34, (.12, 1.9), 70 + i, .4))
    # Hajpasset: strömlinjeformade rev i strömmens riktning
    v.sprid(I(27.5, 25, 42, 38) & (np.hypot(X - 27, Y - 31.2) > 5.5), 24, (.3, .95), .75, .6, 12, platt=(.18, .3), rikt=1.5, intill=.4)
    # Stora barriären: rad efter rad av långa rev med öppningar
    v.sprid(I(21.5, 0, 44, 13), 30, (.5, 2.0), .62, .55, 18, platt=(.15, .25), rikt=-.28, ojamn=.5, intill=.3)
    # Blå hålet: ringen av rev runt det
    for i, (a, b) in enumerate([(.35, 1.7), (2.3, 3.6), (4.2, 5.7)]):
        inre.append(([(46.2 + 2.75 * math.cos(t), 19.0 + 2.6 * math.sin(t)) for t in np.linspace(a, b, 5)], .42, (0, 1), 110 + i, .35))
    v.land(v.floder(inre), 115, 700, 110)
    v.sprid(I(31, 12.5, 43, 25), 14, (.10, .3), .6, .5, 11, intill=.4)
    v.sprid(I(21, 0, 43, 13), 14, (.10, .34), .7, .55, 13, intill=.3)
    v.sprid(I(41.5, 12.5, 50.5, 25.5) & (np.hypot(X - 46.2, Y - 19) > 3.4), 14, (.12, .36), .6, .5, 14, intill=.4)
    # Öppna havet: en ensam ö med palmer, och grynnor
    v.o(47.1, 31.6, 1.15, .95, .4, 80, .3)
    v.sprid(I(40.5, 25.8, 51, 38), 8, (.10, .34), 1.6, .8, 15, klungor=.6, intill=.5)
    v.sprid(I(43, 0, 51, 13), 11, (.12, .4), 1.1, .7, 16, berg=berg_o, klungor=.6, intill=.5)
    v.sprid(I(50, 0, 55, 38), 9, (.10, .3), 1.6, .8, 17, berg=berg_o, intill=.7)

    # ---------------- områdena ----------------
    v.dela({"lagunen": (7.8, 15.3), "sandrevlan": (8.0, 22.3), "mangroven": (6.6, 30.4), "clownrevet": (16.6, 18.6), "sjograsangen": (17.6, 31.0), "atollen": (20.8, 12.6), "koralltorget": (25.6, 19.4), "vulkanon": (27.0, 27.6),
            "skeppsvraket": (12.0, 5.0), "yttrerevet": (36.0, 19.0), "hajpasset": (35.6, 29.4), "storabarriaren": (32.0, 11.0), "blahalet": (46.2, 19.0), "oppnahavet": (44.0, 34.0), "djuphavsbranten": (46.4, 7.0), "djuphavsgraven": (52.6, 20.0)})
    v.namnplats = dict(lagunen=(7.6, 16.6), mangroven=(7.4, 31.6), atollen=(20.8, 12.4), vulkanon=(26.9, 34.8), blahalet=(46.2, 19.4), djuphavsgraven=(51.6, 20.0), storabarriaren=(32.0, 6.4), yttrerevet=(36.6, 17.6), oppnahavet=(45.2, 34.4),
                       hajpasset=(36.6, 30.6), koralltorget=(25.8, 19.8), clownrevet=(16.6, 18.4), skeppsvraket=(10.6, 5.0), djuphavsbranten=(46.4, 7.6), sandrevlan=(8.4, 24.3))

    # ---------------- vattnet ----------------
    djup = v.djup(dict(lagunen=.34, sandrevlan=.20, mangroven=.34, clownrevet=.42, sjograsangen=.30, atollen=.5, koralltorget=.38, vulkanon=.85, skeppsvraket=.6, yttrerevet=.9, hajpasset=.85, storabarriaren=.75, blahalet=.26,
                       oppnahavet=1.0, djuphavsbranten=1.0, djuphavsgraven=1.0),
                  dict(lagunen=900, sandrevlan=800, mangroven=480, clownrevet=700, sjograsangen=900, atollen=560, koralltorget=600, vulkanon=520, skeppsvraket=800, yttrerevet=480, hajpasset=560, storabarriaren=560, blahalet=700,
                       oppnahavet=900, djuphavsbranten=520, djuphavsgraven=330))
    # Blå hålet: kanten är brant, och där inne är det djupt på en gång
    hal = np.hypot(X - 46.2, (Y - 19.0) * 1.04) + v.brus(900, 95, 3) * .06
    djup = np.where(v.omr == 13, np.maximum(djup, smoothstep(2.12, 1.82, hal)), djup)
    # branten: djupare ju längre österut
    brant = v.per(dict(djuphavsbranten=1), 0, 420)
    djup = djup * (1 - brant * .45 * smoothstep(47.5, 44, X))
    nyans = v.nyans(320)
    nyans = nyans + (hexf("#04174a") / 255 - nyans) * (smoothstep(2.2, 1.7, hal) * (v.omr == 13))[..., None]
    nyans = nyans + (hexf("#0b5a94") / 255 - nyans) * (smoothstep(46.4, 43.6, X + v.brus(1800, 96, 3) * .4) * brant * .8)[..., None]
    vass = v.vassband(dict(mangroven=.8))
    salt = np.minimum(v.per(dict(mangroven=.5), 1, 300), 1 - .5 * smoothstep(.1, .4, vass))      # under .6 där det är vass, annars växer inga vattenväxter där (kartnatur.js, natur.js)

    # ---------------- landet ----------------
    land = -v.D
    n = v.brus(2600, 81, 3)
    kon = np.hypot((X - 27.1) / 1.05, Y - 31.2) + v.brus(1500, 82, 5, .6) * .34
    berg = np.clip(.74 - .17 * kon, 0, .72) * smoothstep(1.95, 1.55, kon) * smoothstep(20, 260, land)                    # vulkanen: högst .72, så att det inte blir snö
    berg = np.maximum(berg, v.klippor(v.per(dict(vulkanon=.9, skeppsvraket=.35, djuphavsbranten=.25), 0)))
    berg = np.maximum(berg, np.where(berg_o > 0, .5, 0) * (land > -40) * (.65 + .45 * v.brus(500, 83, 2)) * (kon > 2.0))
    berg = np.maximum(berg, v.bergen(.5 * smoothstep(2.0, .2, X + n * .9 + v.brus(1200, 85, 3) * .5) * smoothstep(6.5, 9, Y) * smoothstep(37, 30, Y), oro=.8))       # fastlandets berg i väster
    mangd = .80 * (X < 14.5) * (Y > 5) + .62 * (X >= 14.5)
    skog = v.skogar(mangd, 1500, 51, (100, 210))
    skog = np.maximum(skog, smoothstep(105, 190, land) * smoothstep(480, 260, land) * .85 * (.5 + .5 * smoothstep(-.3, .3, v.brus(900, 84, 2))))      # palmer på reven och småöarna
    skog = np.maximum(skog, smoothstep(10, 60, land) * v.per(dict(mangroven=1), 0, 150))                   # mangroven växer ända ut i vattnet
    skog = skog * (1 - v.per(dict(sandrevlan=1), 0, 150) * (v.Dstor > 80) * (land > 0) * .9)            # sandrevlarna är bara sand
    skog = skog * (1 - smoothstep(.34, .5, berg) * .85)
    myr = np.maximum(v.flack(7.2, 32.0, 5.2, 4.2, .1, 1, 500) * .85, 0)
    berg = berg * (1 - myr)
    # Under vattnet: skog = koraller (0..1), myr = sjögräs, som gör botten mörk och grön (karta/LASMIG.md)
    k = .5 + .33 * (v.brus(1500, 97, 3) * .6 + v.brus(420, 98, 3) * .7)
    nara = smoothstep(60, 160, v.D) * smoothstep(900, 260, v.D)
    korall = np.clip((k - .52) * 5, 0, 1) * nara * v.per(dict(lagunen=.5, sandrevlan=.12, clownrevet=1, sjograsangen=.2, atollen=.8, koralltorget=1, vulkanon=.35, skeppsvraket=.6, yttrerevet=1, hajpasset=.6, storabarriaren=1, blahalet=.9, oppnahavet=.4, djuphavsbranten=.3), 0, 200)
    gras_ = np.clip((.5 + .33 * (v.brus(2100, 99, 3) + v.brus(500, 94, 2) * .4) - .40) * 5, 0, 1) * smoothstep(40, 260, v.D) * v.per(dict(sjograsangen=.95, lagunen=.3, sandrevlan=.16), 0, 250)
    vatt = v.vatten_
    skog, myr = np.where(vatt, korall, skog), np.where(vatt, np.maximum(gras_, myr), myr)
    pal = dict(gras="#8fae52", gras2="#b9bd6a", skog="#1f6b38", skog2="#3d9148", berg="#4a4340", sand="#f0e2b8", myr="#3f6b3c", grund="#7fdccb", vass="#4c7a3a", strand=130)

    def under(L, V):                                    # koraller och sjögräs i översikten
        a = np.array([214, 128, 120]) * .75 + np.array([60, 90, 100]) * .25
        V = V + (a - V) * (korall * .34 * (1 - np.clip(djup * 1.1, 0, .9)))[..., None]
        return L, V + (np.array([34, 104, 66]) - V) * (gras_ * .62)[..., None]
    return v, dict(skog=np.clip(skog, 0, 1), berg=np.clip(berg, 0, 1), myr=np.clip(myr, 0, 1), vass=vass, djup=np.clip(djup, 0, 1), salt=salt, nyans=nyans, palett=pal, extra=under)
