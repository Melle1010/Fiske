# Amazonas: den stora floden från Anderna i väster till Atlanten i öster, med svarta och bruna bifloder. Mått i tusental världsenheter, se karta/rita_varld.py.
import math
import numpy as np
from rita_varld import Varld, smoothstep, hexf

PI = math.pi


def rita():
    v = Varld("amazonas", 41600, 28800, 33)
    e, flod = v.ellips, v.flod
    v.fritt += [(o["passage"][0] / 1000, o["passage"][1] / 1000, .75) for o in v.data["omraden"] if "passage" in o]

    # ---------------- havet ----------------
    v.vatten(v.yta([(37.2, -2), (35.6, 2.0), (34.0, 4.4), (35.0, 7.0), (37.2, 8.6), (37.6, 14.6), (37.0, 20.6), (34.6, 22.4), (33.4, 24.8), (35.2, 27.2), (37.0, 31), (45, 31), (45, -2)]), 620, 2200, 1)

    # ---------------- den stora floden ----------------
    stora = [(2.4, 18.8), (5.6, 17.3), (8.6, 17.7), (11.2, 17.2), (13.2, 16.7), (15.4, 17.3), (18.4, 17.5), (20.7, 16.8), (22.3, 16.7), (24.8, 16.9), (28.0, 15.4), (30.8, 14.9), (32.6, 14.8), (34.6, 14.8)]
    v.vatten(flod(stora, [2.0, 2.6, 2.7, 2.2, 1.25, 2.5, 2.7, 2.0, 1.25, 2.2, 3.0, 2.4, 1.45, 2.4], (.10, 3.4), 1, .16), 330, 1500, 2)
    v.vatten(e(17.9, 18.2, 1.9, 1.35, 0), 260, 1400, 3)              # viken där man börjar
    # svarta floden
    v.vatten(flod([(18.7, 16.2), (18.9, 14.6), (17.6, 12.7), (15.2, 12.0), (13.5, 10.2), (14.9, 7.9), (14.3, 5.4), (12.0, 3.7), (9.4, 3.2)], [1.2, 1.1, 1.9, 2.2, 2.5, 2.3, 2.6, 2.1, 1.5], (.12, 3.1), 4, .2), 380, 1500, 4)
    # Flodmötets svarta arm
    v.vatten(flod([(31.6, 3.4), (30.4, 5.6), (31.2, 8.2), (30.6, 10.6), (28.8, 12.4), (27.8, 14.4)], [1.6, 2.0, 1.9, 2.1, 2.0, 2.4], (.12, 2.8), 5, .2), 360, 1500, 5)
    for i, q in enumerate([(11.4, 11.9, 1.4, .75, .25), (17.2, 3.4, 1.6, .8, -.35), (28.6, 8.6, 1.3, .8, .3)]):       # vikar åt sidorna
        v.vatten(e(*q), 330, 1300, 40 + i)
    v.vatten(flod([(12.5, 11.4), (13.4, 10.9)], 1.2), 60, 700, 45)
    v.vatten(flod([(15.4, 5.2), (16.4, 4.2)], 1.2), 60, 700, 46)
    v.vatten(flod([(29.3, 8.5), (30.9, 8.4)], 1.2), 60, 700, 47)
    # Vita flodens biflod i söder
    v.vatten(flod([(5.6, 24.4), (7.4, 22.6), (7.0, 20.6), (8.8, 18.6)], [1.1, 1.4, 1.3, 1.6], (.16, 2.3), 6, .15), 260, 1100, 6)

    # ---------------- lagunerna och sjöarna ----------------
    v.vatten(flod([(15.6, 18.6), (15.5, 20.0), (14.9, 21.2)], [1.1, .95, 1.2], (0, 1), 7), 60, 700, 7)
    v.vatten(flod([(15.4, 21.2), (13.4, 21.5), (12.3, 23.2), (13.4, 25.1), (15.6, 25.5), (17.3, 24.2), (17.4, 22.4)], [1.4, 1.5, 1.6, 1.55, 1.6, 1.5, 1.2], (0, 1), 8), 220, 1300, 8)
    v.vatten(flod([(20.6, 18.0), (20.7, 19.6), (21.4, 21.0)], [1.1, .95, 1.4], (0, 1), 9), 60, 700, 9)
    for q in [(21.6, 22.8, 2.1, 1.7, .2), (22.4, 21.7, 1.1, .8, -.3), (20.6, 24.4, 1.2, 1.0, .4), (21.6, 25.9, 1.5, .85, .15), (23.4, 25.6, 1.0, .6, -.4)]:
        v.vatten(e(*q), 380, 1500, 10)
    v.vatten(flod([(23.4, 22.8), (24.9, 22.8), (26.6, 22.4)], [1.2, .98, 1.3], (0, 1), 11), 60, 700, 11)
    for q in [(28.3, 22.1, 2.2, 1.45, -.15), (29.6, 23.9, 1.0, 1.5, -.3), (27.4, 20.9, 1.0, .8, .3), (28.6, 26.0, 1.9, .85, -.15), (26.6, 26.1, 1.0, .6, .3)]:
        v.vatten(e(*q), 420, 1500, 12)
    # den översvämmade skogen: en stor sjö som träden står i
    v.vatten(flod([(15.2, 8.0), (17.5, 8.3), (19.6, 8.2)], [1.4, 1.05, 1.8], (0, 1), 13), 60, 700, 13)
    for q in [(22.6, 8.0, 3.9, 2.9, .1), (25.0, 6.6, 1.9, 1.7, -.3), (20.6, 9.4, 1.8, 1.5, .3)]:
        v.vatten(e(*q), 480, 1700, 14)
    # Forsarna och Andersjön
    v.vatten(flod([(7.6, 17.2), (7.5, 15.6), (6.0, 13.9), (7.5, 12.4), (7.0, 10.7), (6.0, 9.7), (5.8, 8.6), (5.3, 7.4)], [1.2, 1.05, 2.0, 1.9, 2.0, 1.5, 1.05, 1.5], (.05, 1.9), 15), 200, 1000, 15)
    v.vatten(e(5.0, 11.3, 1.0, .75, .3), 90, 700, 48)               # där fallet från Andersjön störtar ner
    v.vatten(flod([(3.5, 7.2), (3.4, 8.6), (4.2, 9.95)], [1.1, .95, .75], (0, 1), 18), 40, 600, 18)        # ovanför fallet: slutar vid kanten (fall i karta.js)
    for q in [(5.0, 5.6, 1.5, 2.1, .25), (6.6, 4.0, 1.7, .9, -.35), (3.6, 7.2, 1.2, .7, .5)]:
        v.vatten(e(*q), 380, 1500, 16)

    # ---------------- deltat ----------------
    v.vatten(v.yta([(33.0, 14.0), (34.4, 12.0), (35.4, 9.6), (37.6, 8.8), (39.0, 11), (39.2, 18), (37.6, 20.6), (35.2, 20.2), (34.0, 17.6), (33.0, 15.6)]), 420, 1700, 17)

    # ---------------- öarna ----------------
    x, y = v.xx, v.yy
    berg_o = np.zeros_like(v.F)
    # långa sandöar i floden, längs strömmen
    v.fritt += [(15.0, 17.2, .7), (20.2, 17.2, .7), (16.6, 17.6, .6)]
    v.sprid((x > 13900) & (x < 21700) & (y > 15600) & (y < 19300), 8, (.28, .7), .5, .42, 1, platt=(.17, .28), rikt=0, intill=.5)
    v.o(9.9, 17.35, .85, .22, -.05, 1)
    v.o(5.6, 17.6, .75, .24, -.25, 2)
    v.sprid((x < 12600) & (x > 2000) & (y > 15900) & (y < 24500), 20, (.22, .75), .45, .40, 2, platt=(.16, .28), rikt=0, intill=.5)
    v.sprid((x > 22900) & (x < 32000) & (y > 13400) & (y < 18200), 8, (.25, .7), .7, .5, 3, platt=(.18, .3), rikt=-.2, intill=.6)
    v.sprid((x > 27500) & (x < 32500) & (y < 13000), 16, (.2, .6), .45, .36, 4, platt=(.18, .32), rikt=1.7, intill=.5)
    # svarta flodens öar: långsmala, många bredvid varandra
    svart = (x < 19500) & (y < 14000) & (x > 8500)
    for i, q in enumerate([(13.6, 9.6, .85, .2, 1.3), (14.4, 6.4, .8, .19, 1.45), (15.6, 12.1, .7, .18, .25), (14.0, 11.2, .55, .15, .8)]):
        v.o(*q, 10 + i)
    v.sprid(svart & (y > 11200) & (x > 14300), 14, (.26, .75), .30, .28, 5, platt=(.15, .26), rikt=.5, intill=.6)
    v.sprid(svart & (y < 11200) & (y > 4800), 26, (.26, .8), .30, .28, 15, platt=(.15, .26), rikt=1.4, intill=.6)
    v.sprid(svart & (y <= 4800), 12, (.22, .7), .34, .30, 16, platt=(.16, .28), rikt=.4, intill=.6)
    v.fritt += [(12.6, 23.3, .7), (14.6, 25.4, .7), (17.2, 23.6, .7), (21.2, 22.6, .9), (22.6, 23.4, .7), (28.0, 22.2, .9), (29.6, 24.2, .8)]
    v.sprid((x > 11000) & (x < 18200) & (y > 20600) & (y < 26500), 10, (.12, .3), .6, .34, 6, intill=.8)
    v.sprid(e(21.8, 24.0, 3.4, 3.6) > 0, 18, (.10, .34), .5, .34, 7, klungor=.4, intill=.6)
    v.sprid(e(28.4, 23.8, 3.8, 4.2) > 0, 24, (.10, .36), .5, .34, 8, klungor=.6, intill=.6)
    # träden i den översvämmade skogen: massor av små öar, och några öppna gläntor
    v.fritt += [(20.6, 8.0, .8), (22.6, 8.9, .7), (24.5, 7.8, .8), (22.6, 6.6, .75)]
    v.fritt += [(22.0, 10.4, .8), (22.9, 10.4, .8), (23.8, 10.3, .8), (24.7, 5.3, .8), (25.5, 5.3, .75), (26.2, 5.6, .7), (19.9, 9.4, .6), (20.2, 10.2, .7), (26.3, 7.4, .7), (26.0, 8.4, .8), (20.2, 6.3, .7), (21.1, 5.8, .7)]      # öppna stränder
    drankt = (e(22.8, 7.9, 5.6, 4.0) > 0) & (x > 18600)
    v.sprid(drankt, 60, (.18, .46), .32, .28, 9, platt=(.55, 1), ojamn=.5, intill=.6)
    v.sprid(drankt, 160, (.13, .19), .30, .26, 10, platt=(.75, 1), intill=.7)
    # klipporna i forsarna
    v.fritt += [(6.1, 13.7, .8), (7.4, 12.1, .7), (7.1, 10.7, .7), (4.7, 10.9, .7), (3.6, 8.9, .8)]
    v.sprid((x < 9500) & (y > 9000) & (y < 15300), 40, (.05, .2), .30, .28, 11, berg=berg_o, intill=.7)
    v.sprid((x < 9000) & (y < 8200), 8, (.06, .22), .9, .5, 12, berg=berg_o, intill=.7)
    # deltats öar: några riktigt stora, och många små mellan dem
    for i, q in enumerate([(35.2, 12.7, 1.15, .72, -.75), (36.35, 14.75, 1.35, .85, .1), (35.2, 17.1, 1.1, .68, .65), (37.1, 11.6, 1.0, .62, -1.1), (37.3, 17.6, 1.0, .6, 1.0), (36.1, 19.2, .7, .42, .4), (36.6, 9.9, .6, .4, -.4)]):
        v.o(*q, 30 + i, .5)
    v.fritt += [(34.2, 14.7, .7), (35.6, 10.8, .45), (36.2, 18.2, .45)]
    v.fritt += [(38.2, 9.6, .5), (38.6, 10.8, .5), (38.75, 12.0, .5), (38.6, 13.4, .5), (38.6, 14.8, .6), (38.7, 16.2, .5), (38.7, 17.6, .5), (38.4, 18.8, .5), (38.0, 19.8, .4), (37.4, 8.7, .4), (37.3, 20.8, .4)]      # bojlinjen
    v.sprid((x > 33300) & (x < 38200) & (y > 9000) & (y < 20600), 60, (.12, .45), .34, .30, 13, platt=(.3, .6), rikt=.1, intill=.6)
    v.sprid((x > 33000) & ((y < 8200) | (y > 21400)), 30, (.14, .6), .6, .5, 14, platt=(.25, .5), rikt=1.4, klungor=1, intill=.7)

    # ---------------- områdena ----------------
    v.passage("lillalagunen", 15.5, 20.0, 0)
    v.passage("svartafloden", 18.85, 14.9, 0)
    v.passage("nackrossjon", 20.7, 19.6, .05)
    v.passage("skogen", 17.5, 8.3, PI / 2)
    v.passage("vitafloden", 13.2, 16.7, PI / 2)
    v.passage("pirayasjon", 24.9, 22.8, PI / 2)
    v.passage("forsarna", 7.5, 15.65, 0)
    v.passage("andersjon", 5.8, 8.6, 0)
    v.passage("flodmotet", 22.3, 16.7, PI / 2)
    v.passage("deltat", 32.6, 14.8, PI / 2)
    v.bojar("atlantkusten", [(36.4, 7.6), (38.2, 9.6), (38.75, 12.0), (38.6, 14.8), (38.7, 17.6), (38.0, 19.8), (36.6, 21.8)], (38.6, 14.8))
    v.dela({"flodbyn": (17.6, 17.0), "lillalagunen": (12.5, 23.2), "svartafloden": (14.0, 10.6), "nackrossjon": (21.4, 22.6), "skogen": (22.6, 8.4), "vitafloden": (8.0, 17.4), "pirayasjon": (28.2, 22.2),
            "forsarna": (7.2, 10.8), "andersjon": (5.0, 5.6), "flodmotet": (28.0, 15.2), "deltat": (34.2, 14.7), "atlantkusten": (39.4, 14.8)})
    v.namnplats = dict(flodbyn=(17.6, 16.6), svartafloden=(14.6, 9.0), skogen=(22.8, 7.8), vitafloden=(7.4, 18.3), deltat=(35.6, 15.9), atlantkusten=(38.6, 4.0), forsarna=(7.2, 12.2))

    # ---------------- vattnet ----------------
    djup = v.djup(dict(flodbyn=.6, lillalagunen=.4, svartafloden=.75, nackrossjon=.24, skogen=.42, vitafloden=.5, pirayasjon=.5, forsarna=.45, andersjon=1.0, flodmotet=.85, deltat=.5, atlantkusten=.95),
                  dict(flodbyn=520, lillalagunen=380, svartafloden=420, nackrossjon=520, skogen=360, vitafloden=560, pirayasjon=480, forsarna=420, andersjon=480, flodmotet=560, deltat=480, atlantkusten=1300))
    vass = v.vassband(dict(flodbyn=.3, lillalagunen=.8, svartafloden=.15, nackrossjon=.6, skogen=.35, vitafloden=.12, pirayasjon=.7, forsarna=0, andersjon=.3, flodmotet=.2, deltat=.75, atlantkusten=.0))
    # näckrosorna: svag vass (under 0,2) blir bara näckrosor. Hela Näckrossjön, och lite i lagunen och den översvämmade skogen
    blad = np.clip((.5 + .31 * (v.brus(800, 91, 3) + v.brus(300, 92, 2) * .4) - .30) * 5, 0, 1) * smoothstep(40, 160, v.D)
    vass = np.maximum(vass, blad * v.per(dict(nackrossjon=.17, lillalagunen=.12, skogen=.09, pirayasjon=.06), 0, 100) * v.vatten_)
    salt = np.minimum(v.per(dict(deltat=.5, atlantkusten=1), mjuk=500), 1 - .5 * smoothstep(.1, .4, vass))      # under .6 där det är vass, annars växer inga vattenväxter där (kartnatur.js, natur.js)
    nyans = v.nyans(260)
    # Flodmötet: det svarta vattnet från norr och det bruna från väster rinner sida vid sida, med virvlar i gränsen, och blandas först nedströms
    X, Y, land = x / 1000, y / 1000, -v.D
    delning = np.interp(X, [23, 26, 27.6, 29.4, 31.4, 33.5], [13.2, 14.6, 15.4, 15.05, 14.8, 14.75]) + v.brus(1500, 93, 4, .6) * .32 * smoothstep(26, 28.5, X)
    svart = smoothstep(.09, -.09, Y - delning) * (v.omr == 10)
    svart = v.mjuk(svart, 40) * smoothstep(33.4, 30.6, X)
    nyans = nyans + (hexf("#17120c") / 255 - nyans) * svart[..., None]

    # ---------------- landet ----------------
    n = v.brus(3000, 81, 3)
    hojd = smoothstep(9.2, 4.6, X + n * .9 + np.maximum(Y - 13, 0) * .35) * smoothstep(17.5, 13.5, Y + n * .6) * .80          # Anderna
    hojd = np.maximum(hojd, .62 * smoothstep(3.4, 1.2, X + n * .5))
    berg = v.bergen(hojd, oro=.6)
    berg = np.maximum(berg, v.klippor(v.per(dict(forsarna=.85, andersjon=.8), 0)))
    berg = np.maximum(berg, np.where(berg_o > 0, .52, 0) * (land > -40) * (.7 + .4 * v.brus(500, 83, 2)))
    mangd = .93 - .45 * smoothstep(.45, .8, berg) - .12 * smoothstep(33, 37, X)
    myr = np.maximum(v.flack(22.6, 8.0, 5.4, 4.0, .1, 1, 500) * .6, v.flack(21.8, 23.8, 3.4, 3.4, 0, 2, 300) * .55)
    myr = np.maximum(myr, v.flack(36.0, 14.8, 3.2, 5.6, 0, 3, 500) * .6)
    for i, q in enumerate([(10.6, 13.6, 1.2, .8), (26.4, 11.8, 1.0, .5), (17.5, 27.2, 1.5, .7)]):
        myr = np.maximum(myr, v.flack(*q, .3, 10 + i, 300) * .6)
    skog = v.skogar(mangd, 2600, 51, (30, 160)) * (1 - myr * .15)
    # öarna är djungel ända ner till vattnet. De långa öarna i den bruna floden är sand
    tatt = v.per(dict(svartafloden=.9, skogen=1, lillalagunen=.9, nackrossjon=.7, pirayasjon=.9, deltat=.95, flodmotet=.5, atlantkusten=.35), 0, 200)
    skog = np.maximum(skog, smoothstep(15, 70, land) * smoothstep(420, 200, land) * tatt)
    smal = smoothstep(260, 130, v.mjuk(np.maximum(land, 0), 160) * 2.2) * (v.Dstor > 100)
    skog = skog * (1 - smal * v.per(dict(flodbyn=.75, vitafloden=.9), 0, 200))
    skog = skog * (1 - smoothstep(.45, .75, berg) * .7)
    berg = berg * (1 - myr)
    pal = dict(gras="#4c8a34", gras2="#6a9a3e", skog="#0f4a26", skog2="#2a7f3c", berg="#83796a", sno="#f6f8fa", sand="#d8bd80", myr="#3b6b34", grund="#a99a62", vass="#5f9a3a")
    return v, dict(skog=skog, berg=np.clip(berg, 0, 1), myr=myr, vass=vass, djup=djup, salt=salt, nyans=nyans, palett=pal)
