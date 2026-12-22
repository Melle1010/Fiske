# Afrika: savannens sjöar i mitten, Nilen i norr, Kongofloden i väster, de långa smala sjöarna i öster och havet runt söder. Mått i tusental världsenheter,
# se karta/rita_varld.py.
import math
import numpy as np
from rita_varld import Varld, smoothstep

PI = math.pi


def rita():
    v = Varld("afrika", 47200, 32800, 44)
    e, flod = v.ellips, v.flod
    v.fritt += [(o["passage"][0] / 1000, o["passage"][1] / 1000, .75) for o in v.data["omraden"] if "passage" in o]

    # ---------------- havet ----------------
    # runt södra Afrika, från Hornet i nordöst till Namibia i väster
    v.vatten(v.yta([(50, 11.0), (46.2, 11.2), (44.2, 12.4), (43.2, 13.8), (41.4, 15.4), (40.5, 17.6), (40.1, 20.0), (40.7, 22.4), (40.3, 24.6), (38.5, 26.2), (37.3, 27.9), (34.6, 28.6), (31.4, 28.6),
                    (28.6, 29.4), (25.4, 29.8), (23.4, 29.0), (21.9, 29.3), (20.9, 30.2), (20.0, 28.6), (17.6, 27.7), (14.6, 28.1), (11.2, 27.3), (8.0, 27.8), (5.4, 26.4), (3.2, 24.4), (2.0, 23.0), (-3, 22.6),
                    (-3, 36), (50, 36)]), 560, 2300, 1)
    # Röda havet med de två vikarna i norr, och Adenviken ut mot öster
    v.vatten(flod([(34.7, .6), (35.6, 2.6), (37.2, 5.0), (39.0, 7.4), (41.0, 9.3), (43.6, 10.0), (47.6, 9.6)], [1.3, 2.4, 3.3, 3.2, 2.6, 3.4, 4.6], (.06, 4), 1, .1), 420, 1900, 2)
    v.vatten(flod([(38.2, .8), (37.4, 2.6), (37.0, 4.2)], [1.1, 1.5, 2.2]), 260, 1200, 3)
    # Kongoflodens mynning
    v.vatten(v.yta([(-2, 15.4), (.9, 15.9), (2.1, 17.0), (3.2, 18.4), (2.3, 19.8), (1.2, 20.6), (-2, 20.8)]), 420, 1500, 4)

    # ---------------- sjöarna ----------------
    for q in [(21.4, 13.2, 2.9, 1.8, -.05), (19.8, 13.9, 1.5, 1.0, .3), (23.1, 12.3, 1.3, 1.1, -.3)]:
        v.vatten(e(*q), 480, 1800, 10)
    for q in [(15.0, 10.3, 2.9, 2.4, .1), (16.9, 9.4, 1.3, 1.1, -.3), (13.6, 12.0, 1.5, 1.1, .3), (15.8, 12.6, 1.2, .8, -.2)]:
        v.vatten(e(*q), 400, 1400, 11)
    for q in [(28.7, 13.0, 3.1, 2.7, .1), (30.6, 11.7, 1.5, 1.2, -.4), (26.9, 14.7, 1.3, 1.0, .5), (30.4, 14.9, 1.1, 1.2, .2)]:
        v.vatten(e(*q), 620, 2000, 12)
    for q in [(20.6, 18.5, 2.4, 1.35, .05), (22.4, 18.9, 1.3, .9, .3)]:
        v.vatten(e(*q), 380, 1500, 13)
    # Okavango: ett inlandsdelta
    for q in [(13.0, 22.7, 3.9, 2.3, .05), (10.6, 21.6, 1.8, 1.3, .3), (11.2, 24.4, 1.7, 1.0, -.2)]:
        v.vatten(e(*q), 480, 1700, 14)
    # de långa smala sjöarna i Östafrikas dalar
    v.vatten(flod([(34.7, 15.8), (34.9, 18.0), (35.9, 20.4), (36.9, 22.6), (36.3, 25.0)], [1.7, 2.3, 2.3, 2.4, 1.7], (.05, 3), 5), 330, 1700, 15)
    v.vatten(flod([(28.6, 17.8), (29.3, 19.0), (30.6, 20.1), (31.6, 21.4)], [1.6, 2.1, 2.1, 1.6], (.05, 3), 6), 280, 1500, 16)

    # ---------------- floderna ----------------
    # Nilen med den stora svängen, Nassersjön och Blå Nilen
    v.vatten(flod([(28.3, 10.8), (28.0, 9.3), (26.6, 7.9), (23.6, 7.7), (20.8, 7.0), (20.0, 5.0), (22.4, 3.4), (25.4, 3.9), (27.6, 4.9), (29.2, 3.6), (28.6, 1.2)],
                  [1.2, 1.05, 1.6, 1.55, 1.7, 1.6, 1.8, 1.7, 1.8, 2.3, 1.5], (.07, 2.9), 7, .16), 230, 1300, 17)
    v.vatten(flod([(34.4, 9.0), (32.6, 8.3), (31.6, 6.6), (29.6, 6.2), (28.0, 5.2)], [1.6, 1.3, 1.25, 1.3, 1.5], (.1, 2.1), 8, .14), 200, 1100, 18)
    v.vatten(flod([(29.8, 3.6), (31.4, 4.0), (33.0, 4.6), (35.2, 4.6), (36.6, 4.8)], [1.6, 1.15, 1.1, 1.3, 1.8], (0, 1), 9), 70, 800, 19)
    # Kongofloden och dess bifloder
    v.vatten(flod([(13.4, 10.4), (12.0, 9.8), (10.0, 8.5), (7.2, 8.6), (4.8, 10.6), (4.6, 13.0), (7.2, 14.7), (8.6, 16.4), (6.8, 18.3), (4.0, 18.2), (1.6, 18.2)],
                  [1.2, 1.1, 1.8, 2.1, 2.3, 2.2, 2.3, 2.1, 2.1, 2.2, 2.6], (.1, 3), 10, .2), 330, 1500, 20)
    v.vatten(flod([(8.6, 8.4), (9.2, 6.6), (11.4, 5.4), (14.4, 5.2), (16.4, 3.8)], [1.5, 1.4, 1.5, 1.6, 1.4], (.12, 2.4), 11, .16), 260, 1200, 21)
    v.vatten(flod([(7.8, 15.2), (10.2, 14.4), (12.4, 15.6), (14.4, 17.2), (16.0, 16.4)], [1.6, 1.4, 1.5, 1.5, 1.3], (.12, 2.4), 12, .16), 260, 1200, 22)
    v.vatten(flod([(6.8, 8.6), (5.6, 6.8), (5.0, 5.2)], [1.4, 1.15, 1.5]), 120, 900, 23)
    v.vatten(e(4.4, 4.2, 2.2, 1.3, .1), 480, 1500, 24)
    # Zambezi, och bifloden norrifrån
    v.vatten(flod([(16.2, 23.8), (17.8, 24.5), (19.6, 24.4), (21.4, 23.0), (23.4, 23.2), (24.8, 23.8), (26.2, 23.5), (27.6, 23.4)], [1.3, 1.1, 1.5, 1.8, 1.7, 1.8, 1.9, 1.7], (.05, 2.5), 13, .12), 200, 1200, 25)
    v.vatten(flod([(23.6, 20.7), (24.8, 21.3), (24.6, 22.8)], [1.3, 1.3, 1.4], (0, 1), 14), 160, 1000, 26)
    # klyftan nedanför Victoriafallen: i sicksack mellan klipporna
    v.vatten(flod([(28.2, 21.9), (28.15, 23.4), (28.3, 25.0)], [1.4, 1.6, 1.5]), 60, 700, 27)
    v.vatten(flod([(28.3, 25.2), (29.9, 26.3), (30.9, 24.3), (32.4, 24.0), (32.7, 25.5), (34.3, 25.8), (36.0, 25.1)], [1.5, 1.55, 1.5, 1.5, 1.4, 1.1, 1.4], (0, 1), 15), 90, 700, 28)
    # kanalerna mellan sjöarna
    for pts, b, k in [([(19.6, 12.2), (18.5, 11.3), (17.4, 10.3)], [1.2, 1.0, 1.3], 30), ([(23.4, 13.2), (24.9, 13.2), (26.4, 13.4)], [1.3, 1.05, 1.4], 31), ([(21.2, 14.6), (21.1, 16.2), (20.9, 17.6)], [1.3, 1.05, 1.3], 32),
                      ([(19.2, 19.2), (17.6, 20.0), (16.0, 21.4)], [1.2, 1.05, 1.3], 33), ([(25.0, 23.0), (25.6, 21.6), (26.8, 20.9), (28.1, 21.6)], [1.3, 1.1, 1.05, 1.3], 34),
                      ([(30.4, 19.9), (32.0, 19.0), (33.4, 18.7), (34.8, 18.4)], [1.3, 1.1, 1.05, 1.3], 35)]:
        v.vatten(flod(pts, b), 60, 800, k)

    # ---------------- öarna ----------------
    x, y = v.xx, v.yy
    berg_o = np.zeros_like(v.F)
    X, Y = x / 1000, y / 1000
    v.o(20.4, 12.9, .5, .3, .5, 1)
    v.sprid(e(21.4, 13.2, 3.8, 2.8) > 0, 12, (.10, .32), .6, .40, 1, klungor=.6, intill=.6)
    # papyrusöarna: mjuka, tätt ihop, med några öppna dammar
    v.fritt += [(15.6, 10.4, .75), (13.2, 12.0, .7), (14.0, 12.4, .7), (16.6, 8.9, .65), (17.2, 9.3, .65), (14.2, 8.7, .7), (15.0, 8.6, .7), (16.4, 12.3, .7), (15.8, 12.7, .6)]
    papyrus = e(15.0, 10.6, 3.9, 3.6) > 0
    v.sprid(papyrus, 46, (.18, .5), .30, .27, 2, platt=(.5, .9), ojamn=.6, intill=.7, klungor=.3)
    v.sprid(papyrus, 60, (.09, .15), .30, .26, 3, platt=(.6, 1), intill=.8)
    # Viktoriasjön: klippiga öar, Sesse och Ukerewe
    for i, q in enumerate([(26.9, 12.0, .48, .3, .9), (29.3, 15.0, .62, .34, -.2), (30.4, 12.4, .36, .28, .4), (28.4, 13.2, .3, .22, 0)]):
        ruta, f = v.o(*q, 10 + i, .5)
        berg_o[ruta] = np.maximum(berg_o[ruta], f > -60)
    v.sprid(e(28.7, 13.1, 4.6, 4.0) > 0, 36, (.10, .36), .42, .40, 4, berg=berg_o, klungor=.9, intill=.6)
    v.sprid((Y < 9.0) & (X > 19) & (X < 34), 26, (.22, .75), .45, .38, 5, platt=(.16, .28), rikt="langs", intill=.6)
    v.fritt += [(20.4, 18.3, .75), (21.6, 19.2, .7), (22.4, 19.0, .6), (19.2, 18.9, .6), (19.9, 19.2, .6)]
    v.sprid(e(20.9, 18.6, 3.6, 2.0) > 0, 16, (.14, .36), .5, .34, 6, platt=(.3, .7), intill=.7)
    # Okavango: ett nät av kanaler mellan palmöarna
    v.fritt += [(15.4, 22.6, .7), (11.6, 22.5, .7), (13.2, 23.6, .7), (10.0, 21.4, .7), (9.8, 22.2, .7), (11.0, 24.4, .7), (11.9, 24.4, .7), (13.4, 20.9, .7), (14.3, 20.9, .7), (14.4, 24.5, .6), (15.2, 24.5, .6)]
    for i, q in enumerate([(12.5, 22.3, .62, .4, .5), (14.6, 23.4, .6, .34, -.4), (14.5, 21.9, .5, .3, .2), (10.6, 22.9, .5, .3, .9), (11.9, 23.5, .45, .28, -.2)]):
        v.o(*q, 20 + i, .55)
    oka = e(13.0, 22.7, 5.0, 3.4) > 0
    v.sprid(oka, 60, (.18, .5), .30, .27, 7, platt=(.35, .8), ojamn=.55, intill=.6)
    v.sprid(oka, 70, (.10, .16), .30, .26, 8, platt=(.5, .9), intill=.8)
    v.sprid((Y > 20) & (Y < 25.4) & (X > 17.6) & (X < 27.2), 14, (.24, .72), .45, .36, 9, platt=(.18, .3), rikt="langs", intill=.5)
    v.land(v.yta([(26.9, 22.0), (27.24, 22.0), (27.3, 25.2), (26.96, 25.2)], False), 25, 500, 40)          # kanten där floden störtar ner (fall i karta.js)
    # klipporna i klyftan
    v.fritt += [(28.1, 24.6, .8), (29.8, 26.0, .7), (30.7, 24.4, .7), (32.2, 24.2, .7), (28.1, 22.6, .7), (26.4, 23.4, .8), (28.0, 23.5, .7)]
    v.sprid((X > 27.2) & (X < 34) & (Y > 21) & (Y < 27.5), 22, (.08, .18), .34, .30, 10, berg=berg_o, intill=.8)
    v.sprid((X > 33.5) & (X < 38.5) & (Y > 15) & (Y < 26), 20, (.09, .28), .6, .42, 11, berg=berg_o, klungor=.7, intill=.75)
    v.sprid((X > 27.5) & (X < 33) & (Y > 17) & (Y < 22.5), 11, (.08, .2), .6, .40, 12, berg=berg_o, klungor=.5, intill=.85)
    # Kongofloden: stora skogsöar och tusen små
    for i, q in enumerate([(7.2, 8.7, .7, .24, 0), (4.5, 11.9, .75, .26, 1.5), (7.0, 14.6, .7, .25, .5), (6.6, 18.2, .65, .24, -.2), (2.2, 17.5, .5, .3, .2)]):
        v.o(*q, 30 + i, .45)
    kongo = (X < 17) & (Y > 2) & (Y < 21) & ((X < 11.8) | (Y > 13) | (Y < 7))
    v.sprid(kongo, 60, (.2, .7), .40, .34, 13, platt=(.2, .36), rikt="langs", intill=.6)
    # Röda havet: korallöar i rader längs kusterna
    v.sprid((X > 34) & (Y < 11.6), 40, (.09, .34), .5, .46, 14, platt=(.25, .6), rikt=.9, klungor=.8, intill=.6)
    # Zanzibar, Pemba, Mafia och Komorerna
    v.fritt += [(44.6, 14.6, .8), (43.6, 19.6, .9)]
    for i, q in enumerate([(42.6, 15.9, .72, .36, 1.45), (42.2, 18.3, 1.25, .5, 1.25), (42.1, 21.0, .62, .36, .9), (44.9, 21.6, .55, .4, .3), (45.4, 17.4, .4, .28, .8)]):
        v.o(*q, 40 + i, .4)
    v.sprid((X > 40) & (Y > 13) & (Y < 23.6), 34, (.09, .36), .5, .46, 15, platt=(.25, .6), rikt=1.3, klungor=.9, intill=.5)
    # södra havet: Madagaskar, sälöar och skär runt uddarna
    ruta, f = v.o(44.4, 28.3, 2.3, 1.0, 1.35, 50, .3)
    v.sprid((Y > 25.5) & (X > 3), 34, (.10, .45), .6, .5, 16, platt=(.3, .7), berg=berg_o, klungor=1, intill=.7)
    v.sprid((Y > 22.5) & (X < 12), 12, (.10, .4), .6, .5, 17, platt=(.3, .7), berg=berg_o, klungor=.5, intill=.6)

    # ---------------- områdena ----------------
    v.passage("papyruskarret", 18.5, 11.3, 2.3)
    v.passage("viktoriasjon", 24.9, 13.2, PI / 2)
    v.passage("nilen", 28.0, 9.3, .1)
    v.passage("flodhastsjon", 21.1, 16.2, 0)
    v.passage("okavango", 17.6, 20.0, 1.0)
    v.passage("zambezi", 17.8, 24.5, 1.6)
    v.passage("victoriafallen", 26.5, 21.0, 1.1)
    v.passage("malawisjon", 34.3, 25.8, 1.5)
    v.passage("tanganyikasjon", 32.9, 18.8, 1.5)
    v.passage("kongofloden", 12.0, 9.8, 2.1)
    v.passage("rodahavet", 33.0, 4.55, 1.5)
    v.bojar("zanzibar", [(43.6, 11.9), (44.6, 11.9), (46.0, 11.95), (47.6, 12.0)], (45.2, 11.95))
    v.bojar("godahoppsudden", [(39.6, 24.5), (41.4, 24.6), (43.4, 24.4), (45.4, 24.6), (47.6, 24.5)], (42.6, 24.5))
    v.dela({"savannsjon": (21.6, 13.6), "papyruskarret": (15.2, 10.6), "viktoriasjon": (28.2, 14.0), "nilen": (28.8, 3.4), "flodhastsjon": (20.4, 18.4), "okavango": (13.4, 21.6), "zambezi": (21.6, 23.0),
            "victoriafallen": (28.1, 24.4), "malawisjon": (36.2, 21.4), "tanganyikasjon": (29.8, 19.4), "kongofloden": (5.0, 13.0), "rodahavet": (38.0, 6.2), "zanzibar": (43.6, 19.6), "godahoppsudden": (30, 31)})
    v.namnplats = dict(zanzibar=(43.4, 16.9), godahoppsudden=(27.0, 31.0), rodahavet=(39.2, 7.4), nilen=(23.0, 7.6), kongofloden=(6.0, 14.2), okavango=(13.2, 22.8), zambezi=(21.6, 24.4), viktoriasjon=(28.6, 13.8),
                       victoriafallen=(29.6, 23.0), malawisjon=(36.0, 20.8), tanganyikasjon=(30.2, 20.4))

    # ---------------- vattnet ----------------
    djup = v.djup(dict(savannsjon=.42, papyruskarret=.28, viktoriasjon=.7, nilen=.55, flodhastsjon=.25, okavango=.34, zambezi=.5, victoriafallen=.6, malawisjon=.95, tanganyikasjon=1.0, kongofloden=.8, rodahavet=.9, zanzibar=.7, godahoppsudden=1.0),
                  dict(savannsjon=560, papyruskarret=420, viktoriasjon=620, nilen=420, flodhastsjon=520, okavango=460, zambezi=440, victoriafallen=420, malawisjon=420, tanganyikasjon=330, kongofloden=440, rodahavet=700, zanzibar=1500, godahoppsudden=1000))
    vass = v.vassband(dict(savannsjon=.45, papyruskarret=1, viktoriasjon=.6, nilen=.7, flodhastsjon=.65, okavango=.95, zambezi=.35, kongofloden=.3))
    vass = np.maximum(vass, v.vassband(dict(papyruskarret=1), 170, 170, 800, 45, .42))
    vass = np.maximum(vass, .12 * v.flack(13, 22.6, 4.2, 2.6, 0, 9, 500) * v.vatten_)            # näckrosor i Okavango
    salt = v.per(dict(rodahavet=1, zanzibar=1, godahoppsudden=1), mjuk=300)
    salt = np.maximum(salt, .55 * smoothstep(3.6, 1.6, X) * (v.omr == 11) * smoothstep(14, 15.5, Y))    # Kongos mynning är bräckt
    nyans = v.nyans()

    # ---------------- landet ----------------
    land, n = -v.D, v.brus(3000, 81, 3)
    n2 = v.brus(1700, 87, 4, .6)
    klump = lambda cx, cy, r, mj=.7: smoothstep(1.1, 1 - mj, np.hypot(X - cx, Y - cy) / r + n2 * .38)
    hojd = .92 * smoothstep(2.7, .35, np.hypot(X - 37.0, Y - 12.0) + n2 * .42)                                             # Kilimanjaro
    hojd = np.maximum(hojd, .5 * klump(32.8, 10.0, 2.2))                                                                      # Etiopiens höga berg
    hojd = np.maximum(hojd, .48 * smoothstep(1.5, .3, np.abs(X - np.interp(Y, [16.5, 19, 21.4, 23], [27.0, 27.6, 29.4, 30.6])) + n * .2) * smoothstep(16.4, 17.4, Y) * smoothstep(22.6, 21.4, Y))      # bergen runt Tanganyika
    hojd = np.maximum(hojd, .44 * smoothstep(1.3, .3, np.abs(X - np.interp(Y, [15, 20, 25], [32.6, 33.4, 34.6])) + n * .2) * smoothstep(15.6, 16.8, Y) * smoothstep(25, 23.4, Y))                         # och mellan sjöarna
    hojd = np.maximum(hojd, .46 * smoothstep(3.6, 1.4, np.hypot((X - 31.0) / 1.5, Y - 25.0) + n * .3))                          # klyftan
    hojd = np.maximum(hojd, .52 * klump(28.0, 28.0, 1.7))                                                                      # Drakensberg
    hojd = np.maximum(hojd, .5 * klump(21.7, 28.1, 1.6))                                                                      # Taffelberget
    hojd = np.maximum(hojd, .40 * smoothstep(-.2, .5, v.brus(4200, 86, 3)) * smoothstep(38.2, 40.4, X + n) * smoothstep(8.0, 5.4, Y + n * .5))                          # Arabiens berg
    hojd = np.maximum(hojd, .4 * klump(17.4, 1.0, 2.4))
    berg = v.bergen(hojd, oro=.55)
    berg = np.maximum(berg, v.klippor(v.per(dict(viktoriasjon=.5, victoriafallen=1, malawisjon=.7, tanganyikasjon=.7, rodahavet=.4, godahoppsudden=.75, nilen=.15), 0)))
    berg = np.maximum(berg, .52 * (np.abs(X - 27.1) < .32) * (np.abs(Y - 23.6) < 1.7) * smoothstep(-40, 20, land))        # fallets kant är sten
    berg = np.maximum(berg, np.where(berg_o > 0, .5, 0) * (land > -40) * (.65 + .45 * v.brus(500, 83, 2)))
    # öknen: Sahara och Arabien i norr, Namib i sydväst. Ligger svagt i bergkanalen (runt 0,2), utan skog
    oken = np.maximum(smoothstep(8.8, 7.0, Y + n * .7 - .16 * np.maximum(X - 30, 0) + 2.6 * smoothstep(10, 4, X)), smoothstep(8.6, 6.0, X + n * .8 - .35 * np.maximum(Y - 25, 0)) * smoothstep(20.6, 22.4, Y + n * .4))
    gront = smoothstep(420, 180, land + v.brus(700, 85, 3) * 120)                       # remsan med gräs och palmer längs vattnet
    berg = np.maximum(berg, .2 * oken * (1 - gront * v.per(dict(rodahavet=.2, godahoppsudden=0), 1, 300)) * smoothstep(20, 90, land))
    regnskog = np.maximum(smoothstep(15.5, 11.5, X + n * .8) * smoothstep(5.6, 7.2, Y + n * .4) * smoothstep(20.6, 18.6, Y + n * .4), .75 * smoothstep(5.0, 7.0, Y) * smoothstep(12.0, 10, X + np.abs(Y - 6)))
    kust = smoothstep(38.8, 40.2, X) * smoothstep(12.5, 14, Y) * smoothstep(29.5, 26, Y - .9 * (X - 43.5))
    mangd = .30 + .68 * regnskog + .42 * kust + .16 * v.per(dict(okavango=1, papyruskarret=.8, zambezi=.6), 0, 700)
    mangd = mangd * (1 - oken) + .62 * oken * gront * v.per(dict(rodahavet=.15, godahoppsudden=0), 1, 300) - .4 * smoothstep(.45, .75, berg)
    skog = v.skogar(np.clip(mangd, 0, 1), 2200)
    myr = np.maximum(v.flack(15.0, 10.6, 3.5, 3.0, 0, 1, 350) * .85, v.flack(13.0, 22.7, 4.7, 3.0, 0, 2, 450) * .7)
    myr = np.maximum(myr, v.flack(20.9, 18.6, 3.3, 1.9, 0, 3, 300) * .5)
    myr = np.maximum(myr, v.flack(26.3, 9.6, 1.0, .7, .3, 4, 300) * .7)
    myr = np.maximum(myr, v.flack(13.8, 13.2, 1.3, .7, .2, 5, 300) * .6)
    # små öar är gröna ända ner till vattnet
    tatt = v.per(dict(papyruskarret=.25, okavango=.75, zambezi=.7, kongofloden=1, nilen=.6, zanzibar=.7, savannsjon=.5, viktoriasjon=.45), 0, 200)
    skog = np.maximum(skog, smoothstep(20, 90, land) * smoothstep(460, 240, land) * tatt * (v.Dstor > 60))
    skog = np.maximum(skog, smoothstep(20, 90, land) * smoothstep(500, 200, land) * v.per(dict(kongofloden=.95, okavango=.45), 0, 200) * (1 - oken * .5))
    skog = skog * (1 - smoothstep(.45, .7, berg) * .8)
    berg = berg * (1 - myr)
    pal = dict(gras="#b9a04a", gras2="#cdb765", skog="#55732c", skog2="#83963c", berg="#8a6a50", sno="#f6f8fa", sand="#e2cc92", myr="#5f8a34", grund="#8fb59a", vass="#7a9a34")

    def oknen(L, V):                                    # öknens sand i översikten
        o = np.clip(oken * (1 - skog) * (1 - smoothstep(.26, .4, berg)) * (1 - myr) * (1 - gront * .5), 0, 1)[..., None]
        ljus = (L.mean(-1, keepdims=True) / 150)
        return L + (np.array([226, 190, 128]) * np.clip(ljus, .8, 1.15) - L) * o, V
    return v, dict(skog=np.clip(skog, 0, 1), berg=np.clip(berg, 0, 1), myr=myr, vass=vass, djup=djup, salt=salt, nyans=nyans, palett=pal, extra=oknen)
