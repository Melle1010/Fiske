# Nordamerika: från skogssjöarna i norr till golfen i söder. Mått i tusental världsenheter, se karta/rita_varld.py.
import math
import numpy as np
from rita_varld import Varld, smoothstep

PI = math.pi


def rita():
    v = Varld("nordamerika", 36800, 25200, 22)
    e, flod = v.ellips, v.flod

    # ---------------- sjöarna ----------------
    # Lönnsjön: en vanlig skogssjö med vikar
    for q in [(14.4, 11.4, 3.3, 2.0, -.1), (12.3, 12.2, 1.4, 1.1, .2), (16.6, 10.4, 1.5, .9, -.45), (14.7, 9.5, .8, 1.2, .2)]:
        v.vatten(e(*q), 480, 1900, 1)
    # Bäverdammen: dammar på rad
    for q in [(9.4, 15.2, 1.8, 1.25, .3), (7.9, 14.7, 1.1, .95, -.2), (11.0, 16.3, 1.2, .95, .3)]:
        v.vatten(e(*q), 330, 1200, 2)
    # Stora sjöarna: Övre sjön, Michigan, Huron med Georgian Bay och Erie. Ontario hör till Fallen
    for q in [(21.4, 4.8, 4.2, 1.45, .08), (24.4, 5.7, 1.9, 1.0, .4), (18.9, 5.9, 1.6, .95, -.5), (23.8, 10.0, 1.2, 2.6, .1),
              (27.5, 8.1, 1.5, 2.1, -.3), (29.1, 6.6, .95, 1.4, -.5), (29.7, 12.35, 2.1, .85, -.2)]:
        v.vatten(e(*q), 520, 2600, 3)
    v.vatten(flod([(24.8, 6.1), (26.1, 6.9), (27.2, 7.5)], 1.6), 200, 900, 4)
    v.vatten(flod([(23.9, 8.0), (25.2, 7.8), (26.8, 8.0)], 1.5), 200, 900, 5)
    v.vatten(flod([(27.9, 9.8), (28.0, 10.9), (28.7, 11.7)], 1.2), 150, 900, 6)
    v.vatten(e(32.6, 8.2, 2.0, 1.0, -.1), 330, 1700, 7)
    v.vatten(flod([(33.8, 8.6), (34.7, 7.3), (34.5, 5.6), (33.4, 4.2)], [2.0, 2.3, 2.5, 1.9]), 480, 1500, 8)
    v.vatten(e(31.6, 9.35, .5, .75, .1), 70, 700, 9)                # viken där fallet störtar ner
    # Klippiga bergen: smala sjöar i dalarna
    for q in [(6.8, 8.7, 1.05, 2.7, .12), (7.5, 4.9, .95, 2.2, -.22), (5.2, 9.3, 1.5, .6, .35), (8.6, 6.4, 1.3, .55, -.5)]:
        v.vatten(e(*q), 340, 1500, 10)
    # Träsket: en stor sumpskog, öarna kommer nedan
    for q in [(20.9, 19.7, 4.5, 1.6, .02), (23.6, 19.5, 2.2, 1.35, .1), (17.9, 19.9, 1.9, 1.35, .2)]:
        v.vatten(e(*q), 420, 1500, 11)

    # ---------------- havet ----------------
    v.vatten(e(2.9, 21.3, 2.0, 1.75, .3), 620, 1900, 12)             # Laxflodens mynning
    # golfen: från Mexikos kust i väster till bojarna, och runt Florida
    v.vatten(v.yta([(9.6, 26.5), (9.4, 22.5), (10.0, 19.6), (11.9, 17.9), (14.2, 18.8), (15.6, 21.2), (18.2, 22.2), (21.6, 22.0), (24.6, 22.1), (26.4, 21.0),
                    (26.7, 19.0), (28.4, 17.2), (31.5, 16.4), (33.2, 15.8), (33.6, 13.6), (35.2, 12.8), (38.5, 12.6), (39, 27)]), 620, 2100, 13)
    v.land(e(30.6, 18.6, 1.3, 4.0, -.13), 420, 1500, 14)             # Florida

    # ---------------- åar och floder ----------------
    for pts, b, sl, fro in [
        ([(12.1, 12.8), (11.2, 13.7), (10.3, 14.7)], .95, (0, 1), 1),
        ([(17.3, 9.8), (18.2, 8.6), (18.5, 6.8)], 1.0, (0, 1), 2),
        ([(31.2, 12.2), (32.5, 11.9), (33.5, 11.1), (33.5, 9.2)], .95, (0, 1), 3),
        ([(30.9, 12.2), (31.4, 11.5), (31.55, 10.72)], [1.1, .85, .75], (0, 1), 12),       # ovanför fallet: slutar vid kanten (fall i karta.js)
        ([(12.1, 11.1), (10.8, 10.4), (9.4, 10.8), (8.2, 10.1), (7.2, 9.9)], 1.0, (.1, 1.6), 4),
        ([(6.4, 11.0), (5.9, 12.1), (4.7, 13.7), (5.0, 15.9), (4.1, 17.8), (3.3, 20.0)], [1.1, 1.0, 1.5, 1.4, 1.6, 1.9], (.14, 2.3), 5),
        ([(2.2, 12.6), (2.6, 14.0), (3.6, 15.1), (4.8, 15.7)], [.9, .9, 1.0, 1.1], (.16, 1.7), 6),
        ([(7.7, 19.4), (6.6, 18.5), (5.4, 18.4), (4.2, 17.9)], [.95, .9, 1.0, 1.1], (.14, 1.7), 7),
        ([(23.9, 12.3), (23.4, 13.4), (21.6, 13.6), (19.3, 13.5), (18.2, 14.8), (19.8, 15.9), (22.0, 15.7), (23.0, 16.5), (22.6, 17.6), (21.9, 18.7), (21.3, 19.6)],
         [1.2, 1.1, 1.2, 1.25, 1.35, 1.2, 1.25, 1.35, 1.15, 1.2, 1.4], (.10, 2.6), 8),
        ([(13.4, 14.9), (15.2, 16.0), (17.0, 15.0), (18.2, 14.9)], [1.0, 1.1, 1.15, 1.2], (.2, 2.1), 9),
        ([(28.0, 14.3), (26.5, 15.3), (24.9, 15.6), (23.0, 16.6)], [1.0, 1.05, 1.1, 1.2], (.18, 2.0), 10),
        ([(24.9, 19.5), (26.1, 19.7), (27.3, 19.9)], [1.2, 1.1, 1.5], (0, 1), 11),
    ]:
        v.vatten(flod(pts, b, sl, fro, .14), 120, 800, 20 + fro, 250)

    # ---------------- öarna ----------------
    # öppna dammar i sumpmarkerna: där får bossarna och kustområdena plats
    v.fritt += [(8.0, 14.7, .75), (9.9, 15.7, .8), (11.4, 16.4, .7), (18.3, 19.2, .85), (20.6, 20.4, .75), (22.6, 18.9, .7), (24.7, 19.9, .8), (17.3, 20.4, .7)]
    x, y = v.xx, v.yy
    berg_o = np.zeros_like(v.F)
    v.o(15.9, 11.1, .52, .33, .5, 1)
    v.o(12.7, 11.4, .34, .24, .9, 2)
    v.sprid(e(14.4, 11.3, 4.2, 2.8) > 0, 13, (.05, .26), .5, .40, 1, rikt=.5, klungor=.6, intill=.6)
    v.sprid(e(9.3, 15.3, 3.2, 1.9, .2) > 0, 40, (.05, .2), .32, .28, 2, klungor=.3, intill=.7)
    for i, q in enumerate([(20.0, 4.9, .75, .3, -.45), (26.7, 6.75, .8, .38, .25), (23.6, 10.8, .3, .55, .1), (29.0, 6.2, .3, .5, .4)]):
        ruta, f = v.o(*q, 5 + i)                                     # Isle Royale, Manitoulin och två till
        berg_o[ruta] = np.maximum(berg_o[ruta], f > -60)
    v.sprid((e(23.4, 7.5, 7.5, 5.6) > 0) & (y < 11900), 34, (.05, .38), .5, .5, 3, berg=berg_o, rikt=.25, klungor=1, intill=.5)
    # Tusen öar
    for i, q in enumerate([(34.5, 6.5, .62, .33, -1.2), (33.9, 4.6, .45, .26, .3), (33.2, 7.9, .5, .24, -.2)]):
        v.o(*q, 9 + i)
    v.sprid((x > 33200) & (y < 8900) & (y > 3000), 70, (.05, .34), .32, .28, 4, rikt=-.9, klungor=.6, intill=.6)
    v.sprid((x > 30400) & (x < 33400) & (y < 9000) & (y > 7200), 6, (.06, .2), .6, .5, 5, rikt=-.3)
    v.sprid((x < 9800) & (y < 11000) & (y > 2500), 12, (.05, .22), .6, .42, 6, berg=berg_o, intill=.7, klungor=.5)
    v.o(2.5, 21.0, .55, .32, 1.1, 13)
    v.sprid((x < 6000) & (y > 19300), 26, (.06, .34), .42, .36, 7, berg=berg_o, rikt=1.2, klungor=.7, intill=.6)
    v.sprid((x < 8000) & (y > 12700) & (y < 19300), 9, (.05, .15), .7, .36, 8, platt=(.3, .5), intill=.8)
    v.sprid((x > 13000) & (x < 28500) & (y > 13400) & (y < 17500), 15, (.06, .24), .6, .36, 9, platt=(.22, .4), rikt=0, intill=.75)
    for i, q in enumerate([(19.3, 19.9, .5, .42, .9), (22.1, 20.2, .7, .4, -.2), (23.8, 19.2, .38, .55, .3), (17.0, 19.3, .4, .3, -.4), (20.9, 19.2, .55, .3, .3)]):
        v.o(*q, 20 + i, .6)                                          # de stora cypressöarna
    trask = (e(21.2, 19.7, 5.6, 2.1) > 0) & (y > 18350) & (x < 25500)
    v.sprid(trask, 40, (.08, .3), .42, .30, 10, platt=(.4, .95), ojamn=.6, klungor=.5, intill=.6)
    v.sprid(trask, 80, (.05, .12), .30, .26, 11, klungor=.7, intill=.6)
    # Florida: mangroveöar längs västkusten, laguner i öster och Keys på rad i söder
    v.sprid((x > 27000) & (x < 30200) & (y > 17500) & (y < 23200), 34, (.05, .32), .36, .32, 12, klungor=.9, intill=.6)
    v.sprid((x > 31800) & (x < 34300) & (y > 13500) & (y < 22500), 16, (.12, .55), .4, .34, 13, platt=(.14, .22), rikt=1.45, intill=.2)
    for i, (a, b) in enumerate([(31.6, 23.25), (30.85, 23.6), (30.0, 23.82), (29.15, 23.92), (28.3, 23.88), (32.2, 22.6)]):
        v.o(a, b, .26 - i % 2 * .07, .085, -.38 + i * .12, i)
    v.sprid((x > 10200) & (x < 24500) & (y > 18000), 14, (.08, .6), .9, .5, 14, platt=(.22, .45), klungor=.8, intill=.4)

    # ---------------- områdena ----------------
    v.passage("baverdammen", 11.2, 13.7, .8)
    v.passage("storasjoarna", 18.25, 8.4, .15)
    v.passage("fallen", 33.15, 11.45, .85)
    v.passage("klippigabergen", 10.0, 10.65, 1.45)
    v.passage("laxfloden", 5.95, 12.0, .3)
    v.passage("mississippi", 23.85, 12.75, .1)
    v.passage("trasket", 22.8, 17.15, .25)
    v.passage("floridakusten", 26.0, 19.7, 1.5)
    v.bojar("golfen", [(25.0, 21.2), (24.8, 22.6), (25.1, 23.6), (24.8, 26.0)], (25.0, 23.3), .12)
    v.dela({"lonnsjon": (14.5, 11.5), "baverdammen": (9.4, 14.6), "storasjoarna": (21.0, 5.0), "fallen": (32.6, 8.4), "klippigabergen": (6.8, 8.6), "laxfloden": (4.9, 13.9),
            "mississippi": (20.7, 13.7), "trasket": (20.7, 18.7), "floridakusten": (28.0, 22.5), "golfen": (13.0, 23.4)})

    v.namnplats = dict(floridakusten=(33.6, 21.6), golfen=(19.5, 23.6), mississippi=(19.6, 13.6), trasket=(21.2, 19.5), storasjoarna=(22.2, 5.6))

    # ---------------- vattnet ----------------
    djup = v.djup(dict(lonnsjon=.55, baverdammen=.30, storasjoarna=1.0, fallen=.7, klippigabergen=.95, laxfloden=.5, mississippi=.6, trasket=.26, floridakusten=.42, golfen=1.0),
                  dict(lonnsjon=480, baverdammen=420, storasjoarna=750, fallen=520, klippigabergen=420, laxfloden=420, mississippi=420, trasket=480, floridakusten=950, golfen=1500))
    vass = v.vassband(dict(lonnsjon=.75, baverdammen=1, storasjoarna=.25, fallen=.2, klippigabergen=0, laxfloden=.12, mississippi=.4, trasket=.95, floridakusten=.45, golfen=0))
    salt = v.per(dict(floridakusten=.6, golfen=1), mjuk=300)

    # ---------------- landet ----------------
    X, Y, land = x / 1000, y / 1000, -v.D
    n = v.brus(3000, 81, 3)
    hojd = smoothstep(11.2, 7.0, X + n) * smoothstep(14.5, 11.5, Y + n) * .86                                          # Klippiga bergen
    hojd = np.maximum(hojd, .46 * smoothstep(8.5, 5.5, X + n) * smoothstep(23.5, 20, Y) * (.75 + .5 * v.brus(2000, 82, 2)))      # kustbergen längs Laxfloden
    berg = v.bergen(hojd, oro=.6)
    berg = np.maximum(berg, .5 * smoothstep(1.1, .6, np.hypot(X - 31.7, Y - 10.5) + .3 * v.brus(700, 84, 3)) * smoothstep(0, 40, land))          # klipporna runt fallet
    berg = np.maximum(berg, v.klippor(v.per(dict(lonnsjon=.42, storasjoarna=.5, fallen=.6, klippigabergen=.8, laxfloden=.6), 0)))
    berg = np.maximum(berg, np.where(berg_o > 0, .5, 0) * (land > -40) * (.6 + .5 * v.brus(500, 83, 2)))
    berg = np.clip(berg, 0, 1)
    prarie = smoothstep(17.6, 14.5, X + n * .8) * smoothstep(13.6, 15.0, Y + n * .4) * smoothstep(9.5, 11, X)          # prärien i mitten, och torrt vid golfens västra kust
    mangd = v.per(dict(baverdammen=.8, fallen=.78, trasket=.9, floridakusten=.42), .68, 700) - .5 * prarie - .45 * smoothstep(.5, .85, berg)
    myr = np.maximum(v.flack(9.4, 15.3, 2.6, 1.7, .2, 1) * .75, v.flack(21, 19.7, 5.6, 2.0, 0, 2, 300) * .7)
    myr = np.maximum(myr, v.flack(30.9, 20.9, 1.3, 1.6, 0, 3, 300) * .85)                                               # Everglades
    for i, q in enumerate([(26.5, 3.2, 1.3, .7), (15.0, 6.4, 1.4, .8), (28.6, 18.0, .8, .5), (12.5, 9.0, .6, .4)]):
        myr = np.maximum(myr, v.flack(*q, .3, 10 + i, 300) * .7)
    skog = v.skogar(mangd) * (1 - np.where(v.omr == 8, 0, myr) * .8)
    # småöarna, och stranden i sumpmarkerna, är skog ända ner till vattnet
    tatt = v.per(dict(baverdammen=.7, fallen=.85, trasket=.9), 0, 200) + .6 * (v.omr == 9) * (v.Dstor > 60)
    skog = np.maximum(skog, smoothstep(20, 90, land) * smoothstep(500, 250, land) * tatt)
    berg = berg * (1 - myr)
    pal = dict(gras="#8c9a46", gras2="#b3a352", skog="#8e4a22", skog2="#cf8a30", berg="#8f8a86", sno="#f6f8fa", sand="#d3bd86", myr="#5d6b38", grund="#6cbcc4")
    return v, dict(skog=skog, berg=berg, myr=myr, vass=vass, djup=djup, salt=salt, nyans=v.nyans(), palett=pal)
