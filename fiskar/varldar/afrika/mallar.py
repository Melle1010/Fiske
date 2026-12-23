"""Grundformer för fiskfamiljerna: kroppen, fenorna och huvudet. En art tar en mall och ändrar det som är dess eget (M nedan)."""
GULD, SILVER, ROD, MORK, BLA, GRON = ('#f2c14e', '#c47d1c', '#5e3a0c'), ('#eef0ee', '#a9b1b4', '#4b555a'), ('#f0785a', '#b0301c', '#4a0c08'), ('#9a8a5a', '#5a4a2a', '#2a2010'), ('#d6ecff', '#5a9ad8', '#1c3a70'), ('#e8f0b0', '#8aa83a', '#33401a')
KORT = dict(oga='eye', mun='mouth', stj='tail', brost='pec', fjall='scales', mon='pattern')


def farg(*c, plats=None):
    """färger från rygg till buk"""
    n = len(c) - 1; return [((plats[i] if plats else i / n), x) for i, x in enumerate(c)]


def skala(L, k): return [(t, h * k) for t, h in L]


def M(d, u=1, n=1, **k):
    """d = mallen, u och n = hur hög ryggen och hur djup buken är. rygg, rygg2, anal, buk (bukfenan), stj, brost, oga, mun = ändringar i delen. farg = kroppens färger"""
    d = dict(d)
    if 'upp' in d and 'upp' not in k: d['upp'], d['ner'] = skala(d['upp'], u), skala(d['ner'], n)
    ry, un = [dict(x) for x in d.pop('back_fins', [])], [dict(x) for x in d.pop('belly_fins', [])]
    for nyckel, L, i in (('rygg', ry, 0), ('rygg2', ry, 1), ('anal', un, 0), ('buk', un, 1)):
        if nyckel in k:
            v = k.pop(nyckel)
            if v is None: L[i] = None
            elif i < len(L): L[i].update(v)
            else: L.append(dict(v))
    d['back_fins'] = [x for x in ry if x] + k.pop('fler_rygg', []); d['belly_fins'] = [x for x in un if x] + k.pop('fler_buk', [])
    for q, x in k.items():
        q = KORT.get(q, q)
        if q == 'farg': d['body'] = farg(*x) if isinstance(x[0], str) else x
        elif isinstance(x, dict) and isinstance(d.get(q), dict): d[q] = {**d[q], **x}
        else: d[q] = x
    return d


def fenor(c, op=(.92, .7), ray='rgba(40,30,15,.42)', **k): return dict(k, col=c, op=op, ray=ray)
def streck(L, w=5, c='#ffffff', o=.4): return [(q, w, c, o) for q in L]
def jamna(t0, t1, n, w, v0=-1, v1=.8, smal=.75):
    """n tvärband mellan t0 och t1, lite smalare mot stjärten"""
    return [(t0 + (t1 - t0) * i / (n - 1), w * (1 - (1 - smal) * i / (n - 1)), v0, v1) for i in range(n)]


CLIDRYGG = dict(t=(.25, .86), h=[(0, 40), (.15, 70), (.6, 80), (.8, 108), (.93, 118), (1, 40)], lean=[(0, .25), (.6, .4), (.92, 1.1), (1, 1)], tagg=.62)
CLIDANAL = dict(t=(.63, .86), h=[(0, 40), (.25, 74), (.8, 108), (1, 34)], lean=[(0, .3), (.8, 1), (1, 1)], tagg=.25)
CLIDBUK = dict(t=(.29, .355), h=[(0, 125), (.3, 110), (1, 40)], lean=.85, front=True)
BROST = dict(t=.245, v=.28, ny=[(170, 128), (182, 158), (196, 156), (210, 128), (226, 84)], bas=30, col=('#a89a70', '#d8d0b0'), op=(.55, .3), ray='rgba(60,50,30,.28)', gren=0)      # nästan genomskinlig hos de flesta

TILAPIA = dict(upp=[(0, 20), (.02, 56), (.06, 94), (.13, 134), (.24, 170), (.38, 186), (.58, 152), (.8, 74), (.92, 50), (1, 47)], ner=[(0, 20), (.03, 50), (.09, 80), (.22, 116), (.4, 138), (.6, 120), (.8, 66), (.92, 47), (1, 45)],
    scales=(34, .5), gill=.235, eye=dict(t=.12, v=.4, r=21, iris=GULD), mouth=dict(len=.06, slope=.12), pec=BROST, back_fins=[CLIDRYGG], belly_fins=[CLIDANAL, CLIDBUK], tail=dict(type='rak', len=150, h=128))
MBUNA = dict(ped_x=310, upp=[(0, 18), (.02, 54), (.07, 96), (.17, 134), (.33, 150), (.55, 130), (.8, 70), (.92, 48), (1, 46)], ner=[(0, 18), (.03, 48), (.1, 80), (.24, 108), (.42, 120), (.62, 102), (.82, 60), (.93, 46), (1, 44)],
    scales=(30, .42), gill=.235, eye=dict(t=.105, v=.42, r=25, iris=GULD), mouth=dict(len=.055, slope=.1), pec=BROST, back_fins=[dict(CLIDRYGG, h=[(0, 38), (.12, 62), (.6, 72), (.82, 98), (.94, 104), (1, 36)])], belly_fins=[dict(CLIDANAL, h=[(0, 38), (.25, 72), (.8, 100), (1, 34)]), CLIDBUK], tail=dict(type='rak', len=150, h=112, bukt=.08))
HAPLO = dict(ped_x=310, upp=[(0, 17), (.02, 46), (.07, 82), (.14, 114), (.24, 139), (.37, 150), (.57, 126), (.8, 66), (.92, 46), (1, 44)], ner=[(0, 17), (.03, 42), (.1, 68), (.24, 100), (.42, 116), (.62, 98), (.82, 58), (.93, 44), (1, 42)],
    scales=(30, .45), gill=.245, eye=dict(t=.12, v=.42, r=24, iris=GULD), mouth=dict(len=.075, slope=.12), pec=BROST, back_fins=[CLIDRYGG], belly_fins=[CLIDANAL, CLIDBUK], tail=dict(type='rund', len=160, h=112))
ROV = dict(ped_x=300, upp=[(0, 12), (.03, 40), (.1, 76), (.24, 124), (.4, 142), (.6, 118), (.82, 64), (.93, 46), (1, 44)], ner=[(0, 16), (.03, 42), (.1, 72), (.24, 104), (.42, 118), (.62, 100), (.82, 60), (.93, 45), (1, 43)],
    scales=(24, .45), gill=.275, eye=dict(t=.135, v=.5, r=20, iris=GULD), mouth=dict(len=.125, slope=.16), pec=BROST, back_fins=[dict(CLIDRYGG, t=(.29, .86))], belly_fins=[CLIDANAL, dict(CLIDBUK, t=(.31, .37))], tail=dict(type='rund', len=150, h=108))
SLANK = dict(ped_x=270, upp=[(0, 12), (.03, 34), (.1, 60), (.24, 88), (.4, 96), (.6, 84), (.82, 52), (.93, 40), (1, 38)], ner=[(0, 12), (.03, 30), (.1, 52), (.24, 74), (.42, 84), (.62, 74), (.82, 48), (.93, 38), (1, 36)],
    scales=(22, .42), gill=.225, eye=dict(t=.095, v=.42, r=22, iris=GULD), mouth=dict(len=.06, slope=.12), pec=dict(BROST, ny=[(170, 98), (182, 120), (196, 118), (210, 96), (226, 62)], bas=24), back_fins=[dict(CLIDRYGG, t=(.23, .87), h=[(0, 34), (.12, 56), (.6, 62), (.82, 78), (.94, 80), (1, 30)])],
    belly_fins=[dict(CLIDANAL, t=(.58, .86), h=[(0, 34), (.25, 58), (.8, 78), (1, 28)]), dict(CLIDBUK, h=[(0, 96), (.3, 84), (1, 30)])], tail=dict(type='rund', len=140, h=88))

# ---------- malar ----------
CLARIAS = dict(ped_x=250, upp=[(0, 16), (.012, 34), (.05, 50), (.12, 62), (.2, 72), (.35, 78), (.7, 62), (.92, 36), (1, 27)], ner=[(0, 16), (.03, 36), (.12, 60), (.25, 78), (.4, 80), (.7, 58), (.92, 34), (1, 26)], scales=(8, 0), gill=.19, gill_bow=.1,
    back_fins=[dict(t=(.3, .985), h=[(0, 20), (.05, 46), (.9, 44), (1, 16)], lean=.4, tat=15)], belly_fins=[dict(t=(.47, .985), h=[(0, 16), (.08, 38), (.9, 36), (1, 14)], lean=.4, tat=15), dict(t=(.44, .475), h=[(0, 46), (1, 26)], lean=.8, front=True)],
    tail=dict(type='rund', len=112, h=66), pec=dict(t=.2, v=.55, ny=[(172, 66), (190, 84), (210, 78), (232, 52)], bas=22, op=(.95, .75)), eye=dict(t=.055, v=.45, r=8, iris=GULD), mouth=dict(len=.05, slope=.1, drop=6),
    skagg=[(.0, -.5, 140, 90, 50, 5), (.03, .45, 235, 210, -30, 7), (.05, .75, 250, 125, -20, 6), (.012, -.1, 205, 190, 38, 7)])
BAGRUS = dict(ped_x=260, upp=[(0, 14), (.012, 32), (.05, 52), (.13, 82), (.24, 102), (.4, 98), (.65, 66), (.88, 34), (1, 27)], ner=[(0, 14), (.03, 32), (.12, 52), (.3, 70), (.5, 66), (.75, 46), (.92, 30), (1, 26)], scales=(8, 0), gill=.2, gill_bow=.12, sheen=.42,
    back_fins=[dict(t=(.27, .4), h=[(0, 150), (.2, 132), (1, 50)], lean=[(0, .35), (1, .6)], tat=16, pigg=('#7a7462', 5, 0)), dict(t=(.5, .86), h=[(0, 8), (.4, 40), (.85, 38), (1, 8)], lean=.4, norays=True, op=(.95, .92))],
    belly_fins=[dict(t=(.66, .77), h=[(0, 66), (.4, 62), (1, 24)], lean=.5), dict(t=(.47, .51), h=[(0, 66), (1, 30)], lean=.7, front=True)], tail=dict(type='gaffel', fork=.6, len=190, h=122), pec=dict(t=.21, v=.7, ny=[(176, 104), (194, 100), (214, 78), (236, 46)], bas=22, op=(.95, .8), pigg=('#7a7462', 6, 1)),
    eye=dict(t=.085, v=.55, r=15, iris=GULD), mouth=dict(len=.075, slope=.04, drop=8), skagg=[(.0, -.4, 120, 60, 60, 4), (.05, .8, 260, 80, -40, 4), (.02, .1, 188, 330, 14, 7)])
PIPMAL = dict(ped_x=290, upp=[(0, 18), (.014, 42), (.05, 70), (.12, 110), (.21, 146), (.3, 152), (.48, 126), (.75, 74), (.9, 46), (1, 40)], ner=[(0, 16), (.03, 36), (.12, 62), (.3, 84), (.5, 82), (.75, 56), (.92, 38), (1, 35)], scales=(8, 0), gill=.235, gill_bow=.14, sheen=.4,
    back_fins=[dict(t=(.27, .4), h=[(0, 180), (.2, 150), (.55, 84), (1, 36)], lean=[(0, .5), (1, .8)], tat=16, pigg=('#8a7a58', 7, 1)), dict(t=(.5, .9), h=[(0, 6), (.45, 52), (.85, 44), (1, 8)], lean=.4, norays=True, op=(.96, .94))],
    belly_fins=[dict(t=(.69, .82), h=[(0, 76), (.4, 70), (1, 24)], lean=.6), dict(t=(.5, .54), h=[(0, 74), (1, 34)], lean=.8, front=True)], tail=dict(type='gaffel', fork=.68, len=195, h=128, bul=.1), pec=dict(t=.225, v=.68, ny=[(178, 138), (192, 116), (210, 78), (232, 42)], bas=22, op=(.95, .8), pigg=('#8a7a58', 7, 1)),
    eye=dict(t=.115, v=.46, r=21, iris=GULD), mouth=dict(len=.04, slope=.2, drop=16, back=.004), skagg=[(.03, .55, 255, 62, -60, 5, 1), (.045, .7, 262, 80, -50, 5, 1), (.02, .2, 212, 190, -14, 7)])
SCHILBE = dict(ped_x=270, upp=[(0, 14), (.012, 30), (.05, 46), (.12, 66), (.2, 84), (.32, 88), (.6, 68), (.88, 36), (1, 28)], ner=[(0, 14), (.03, 34), (.1, 64), (.2, 88), (.33, 94), (.6, 68), (.88, 36), (1, 28)], scales=(8, 0), gill=.185, gill_bow=.12, sheen=.6,
    back_fins=[dict(t=(.23, .29), h=[(0, 112), (.3, 100), (1, 40)], lean=.5, n=6)], belly_fins=[dict(t=(.37, .95), h=[(0, 40), (.06, 60), (.6, 42), (1, 26)], lean=.45, tat=13), dict(t=(.34, .365), h=[(0, 42), (1, 24)], lean=.7, front=True, n=5)], tail=dict(type='gaffel', fork=.6, len=180, h=112),
    pec=dict(t=.19, v=.55, ny=[(178, 92), (194, 84), (214, 60), (236, 38)], bas=20, op=(.85, .6), pigg=('#9a9a88', 4, 0)), eye=dict(t=.065, v=.1, r=17, iris=SILVER), mouth=dict(len=.06, slope=.05), skagg=[(.0, -.4, 130, 46, 50, 3), (.02, .2, 215, 92, 20, 4), (.03, .5, 235, 70, 0, 3.5), (.04, .7, 245, 56, 0, 3)])

# ---------- elefantfiskar ----------
MORMYR = dict(ped_x=300, scales=(16, .4), gill=.2, gill_bow=.12, sheen=.5, eye=dict(t=.085, v=.38, r=13, iris=MORK), mouth=dict(len=.03, slope=.1), pec=dict(t=.21, v=.05, ny=[(174, 104), (188, 112), (204, 92), (222, 60)], bas=24, op=(.85, .6)),
    back_fins=[dict(t=(.6, .82), h=[(0, 88), (.2, 82), (.7, 46), (1, 26)], lean=.5, tat=15)], belly_fins=[dict(t=(.56, .82), h=[(0, 76), (.2, 78), (.7, 46), (1, 24)], lean=.5, tat=15), dict(t=(.42, .46), h=[(0, 54), (1, 30)], lean=.7, front=True, n=5)], tail=dict(type='gaffel', fork=.6, len=130, h=94))

# ---------- laxkarpar: tetror, tigerfiskar, gräsfiskar ----------
TETRA = dict(ped_x=300, upp=[(0, 13), (.012, 32), (.05, 58), (.13, 86), (.26, 110), (.4, 112), (.6, 92), (.85, 48), (1, 32)], ner=[(0, 13), (.03, 36), (.1, 62), (.24, 94), (.42, 110), (.62, 88), (.85, 46), (1, 31)], scales=(30, .5), gill=.215, sheen=.6,
    back_fins=[dict(t=(.42, .53), h=[(0, 118), (.25, 112), (1, 44)], lean=[(0, .35), (1, .55)], tat=13), dict(t=(.83, .865), h=[(0, 14), (.5, 24), (1, 8)], lean=.7, norays=True, n=5, op=(.95, .9))], belly_fins=[dict(t=(.62, .84), h=[(0, 66), (.2, 60), (1, 24)], lean=.5, tat=14), dict(t=(.42, .455), h=[(0, 66), (1, 34)], lean=.7, front=True, n=6)],
    tail=dict(type='gaffel', fork=.6, len=175, h=118), pec=dict(t=.215, v=.55, ny=[(180, 86), (194, 88), (210, 70), (228, 46)], bas=20, op=(.7, .45)), eye=dict(t=.09, v=.28, r=26, iris=SILVER), mouth=dict(len=.05, slope=.12))
TIGER = dict(ped_x=280, upp=[(0, 16), (.014, 36), (.05, 58), (.13, 88), (.26, 116), (.42, 122), (.62, 98), (.86, 48), (1, 34)], ner=[(0, 18), (.014, 40), (.06, 62), (.14, 84), (.28, 104), (.45, 108), (.64, 84), (.86, 44), (1, 32)], scales=(24, .5), gill=.265, gill_bow=.14, sheen=.6,
    back_fins=[dict(t=(.44, .535), h=[(0, 128), (.25, 120), (1, 40)], lean=[(0, .45), (1, .6)], tat=13), dict(t=(.83, .87), h=[(0, 14), (.5, 28), (1, 8)], lean=.7, norays=True, n=5, op=(.96, .92))], belly_fins=[dict(t=(.7, .81), h=[(0, 98), (.3, 76), (1, 28)], lean=.55, tat=13), dict(t=(.43, .47), h=[(0, 82), (1, 36)], lean=.7, front=True, n=7)],
    tail=dict(type='gaffel', fork=.66, len=205, h=150, bul=.12), pec=dict(t=.265, v=.6, ny=[(180, 108), (192, 104), (208, 80), (228, 48)], bas=22, op=(.8, .55)), eye=dict(t=.115, v=.36, r=20, iris=SILVER), mouth=dict(len=.125, slope=.1), huggtander=(7, 30))
GRASFISK = dict(ped_x=310, upp=[(0, 13), (.014, 34), (.05, 64), (.13, 112), (.27, 160), (.4, 170), (.6, 134), (.84, 60), (.94, 44), (1, 42)], ner=[(0, 13), (.03, 32), (.1, 60), (.25, 100), (.42, 116), (.62, 96), (.84, 50), (.94, 40), (1, 39)], scales=(17, .45), gill=.2, sheen=.45,
    back_fins=[dict(t=(.37, .6), h=[(0, 118), (.15, 122), (.6, 84), (1, 48)], lean=[(0, .3), (1, .5)], tat=15), dict(t=(.8, .87), h=[(0, 16), (.5, 34), (1, 12)], lean=.6, norays=True, n=6, op=(.96, .92))], belly_fins=[dict(t=(.69, .83), h=[(0, 92), (.3, 80), (1, 34)], lean=.5, tat=14), dict(t=(.41, .455), h=[(0, 86), (1, 44)], lean=.7, front=True, n=7)],
    tail=dict(type='gaffel', fork=.42, len=165, h=128), pec=dict(t=.21, v=.55, ny=[(180, 88), (194, 88), (210, 70), (228, 46)], bas=22, op=(.8, .55)), eye=dict(t=.085, v=.36, r=17, iris=GULD), mouth=dict(len=.035, slope=.1, drop=6))

# ---------- karpfiskar: barber, labeor ----------
BARB = dict(ped_x=300, upp=[(0, 11), (.012, 28), (.05, 52), (.13, 82), (.27, 108), (.4, 110), (.6, 84), (.85, 42), (1, 31)], ner=[(0, 11), (.03, 30), (.1, 54), (.25, 84), (.42, 94), (.62, 74), (.85, 40), (1, 30)], scales=(34, .55), gill=.215, sheen=.55,
    back_fins=[dict(t=(.42, .54), h=[(0, 116), (.25, 108), (1, 48)], lean=[(0, .35), (1, .55)], tat=14)], belly_fins=[dict(t=(.67, .77), h=[(0, 72), (.4, 66), (1, 30)], lean=.5, tat=13), dict(t=(.42, .46), h=[(0, 72), (1, 38)], lean=.7, front=True, n=6)], tail=dict(type='gaffel', fork=.55, len=165, h=112),
    pec=dict(t=.215, v=.6, ny=[(180, 82), (194, 84), (210, 68), (228, 44)], bas=20, op=(.7, .45)), eye=dict(t=.09, v=.3, r=23, iris=SILVER), mouth=dict(len=.045, slope=.18, drop=4), skagg=[(.012, .35, 262, 36, -40, 3.4), (.035, .55, 255, 46, -40, 3.4)])
STORBARB = dict(BARB, ped_x=290, upp=[(0, 14), (.014, 36), (.05, 62), (.13, 96), (.27, 126), (.4, 128), (.6, 100), (.85, 54), (1, 41)], ner=[(0, 14), (.03, 36), (.1, 62), (.25, 94), (.42, 104), (.62, 86), (.85, 50), (1, 40)], scales=(40, .6), eye=dict(t=.09, v=.34, r=17, iris=GULD), mouth=dict(len=.06, slope=.14, drop=8),
    back_fins=[dict(t=(.4, .52), h=[(0, 134), (.25, 116), (.6, 78), (1, 54)], lean=[(0, .4), (1, .55)], tat=14, pigg=('#6a6448', 5, 0))], tail=dict(type='gaffel', fork=.58, len=180, h=130))
LABEO = dict(ped_x=290, upp=[(0, 28), (.012, 52), (.045, 78), (.12, 110), (.25, 136), (.38, 138), (.6, 108), (.85, 56), (1, 42)], ner=[(0, 4), (.02, 24), (.08, 54), (.24, 92), (.42, 106), (.62, 88), (.85, 50), (1, 40)], nose_cap=.75, scales=(28, .55), gill=.21, sheen=.5,
    back_fins=[dict(t=(.34, .53), h=[(0, 148), (.2, 128), (.55, 84), (1, 56)], lean=[(0, .35), (1, .5)], tat=15)], belly_fins=[dict(t=(.7, .8), h=[(0, 96), (.35, 78), (1, 34)], lean=.5, tat=13), dict(t=(.41, .455), h=[(0, 88), (1, 44)], lean=.7, front=True, n=7)], tail=dict(type='gaffel', fork=.6, len=185, h=134),
    pec=dict(t=.215, v=.62, ny=[(180, 100), (194, 98), (210, 78), (228, 48)], bas=22, op=(.85, .6)), eye=dict(t=.095, v=.34, r=16, iris=GULD), mouth=dict(len=.03, slope=.2, drop=22, back=.018), skagg=[(.03, .7, 262, 24, -30, 4)])

# ---------- små: killifiskar, sardiner ----------
KILLI = dict(ped_x=340, upp=[(0, 14), (.012, 32), (.05, 54), (.14, 82), (.28, 102), (.45, 104), (.66, 82), (.86, 56), (1, 47)], ner=[(0, 14), (.03, 38), (.1, 62), (.24, 88), (.42, 98), (.64, 80), (.86, 55), (1, 46)], scales=(34, .5), gill=.24, eye=dict(t=.1, v=.42, r=26, iris=GULD), mouth=dict(len=.05, slope=-.35, drop=-6), sheen=.4,
    back_fins=[dict(t=(.55, .84), h=[(0, 60), (.2, 96), (.55, 108), (.85, 92), (1, 40)], lean=.42, tat=17)], belly_fins=[dict(t=(.56, .85), h=[(0, 56), (.2, 92), (.55, 100), (.85, 84), (1, 38)], lean=.42, tat=17), dict(t=(.46, .5), h=[(0, 52), (1, 32)], lean=.6, front=True, n=6)], tail=dict(type='rund', len=165, h=112), pec=dict(t=.25, v=.35, ny=[(168, 74), (184, 90), (202, 84), (222, 56)], bas=24, op=(.6, .4)))
SARDIN = dict(ped_x=270, upp=[(0, 9), (.012, 20), (.05, 36), (.13, 52), (.28, 64), (.45, 66), (.65, 54), (.88, 28), (1, 21)], ner=[(0, 11), (.012, 24), (.05, 40), (.13, 58), (.28, 72), (.45, 74), (.65, 58), (.88, 28), (1, 21)], scales=(18, .4), gill=.2, sheen=.7, eye=dict(t=.075, v=.2, r=21, iris=SILVER), mouth=dict(len=.055, slope=-.1),
    back_fins=[dict(t=(.46, .57), h=[(0, 74), (.3, 66), (1, 28)], lean=[(0, .4), (1, .6)], tat=12)], belly_fins=[dict(t=(.66, .86), h=[(0, 40), (.2, 34), (1, 18)], lean=.5, tat=12), dict(t=(.47, .5), h=[(0, 40), (1, 22)], lean=.7, front=True, n=5)], tail=dict(type='gaffel', fork=.66, len=150, h=92), pec=dict(t=.21, v=.75, ny=[(184, 68), (196, 64), (212, 48), (228, 32)], bas=16, op=(.6, .4)))
LATES = dict(ped_x=310, upp=[(0, 14), (.012, 32), (.05, 52), (.12, 78), (.2, 118), (.3, 160), (.4, 170), (.58, 142), (.82, 76), (.93, 56), (1, 53)], ner=[(0, 20), (.014, 44), (.06, 70), (.15, 98), (.3, 124), (.45, 130), (.62, 112), (.83, 68), (.94, 54), (1, 51)], scales=(24, .5), gill=.285, gill_bow=.15, sheen=.55, eye=dict(t=.12, v=.42, r=23, iris=GULD), mouth=dict(len=.135, slope=.16),
    back_fins=[dict(t=(.3, .53), h=[(0, 66), (.16, 134), (.3, 138), (.7, 74), (1, 30)], lean=.28, tagg=1, scallop=.3, tat=26, tw=4), dict(t=(.55, .75), h=[(0, 76), (.15, 96), (.6, 88), (1, 44)], lean=.45, tat=15)], belly_fins=[dict(t=(.65, .78), h=[(0, 50), (.25, 88), (.6, 80), (1, 38)], lean=.45, tat=14, tagg=.25), dict(t=(.32, .37), h=[(0, 104), (1, 50)], lean=.75, front=True, n=7)],
    tail=dict(type='rund', len=160, h=124), pec=dict(t=.29, v=.35, ny=[(176, 112), (190, 118), (206, 98), (226, 62)], bas=28, op=(.75, .5)))
BLASFISK = dict(ped_x=330, upp=[(0, 34), (.012, 62), (.04, 90), (.1, 124), (.2, 150), (.34, 158), (.5, 146), (.68, 108), (.86, 62), (1, 48)], ner=[(0, 34), (.012, 60), (.05, 98), (.14, 142), (.28, 172), (.42, 176), (.58, 142), (.74, 88), (.88, 56), (1, 46)], scales=(8, 0), gill=0, sheen=.42, eye=dict(t=.13, v=.52, r=25, iris=ROD), mouth=dict(len=.03, slope=0), nabb=(24, 22, '#f2ead2'),
    back_fins=[dict(t=(.7, .82), h=[(0, 50), (.35, 92), (.7, 88), (1, 36)], lean=.5, tat=12)], belly_fins=[dict(t=(.72, .82), h=[(0, 46), (.35, 78), (.7, 74), (1, 32)], lean=.5, tat=12)], tail=dict(type='rund', len=150, h=88), pec=dict(t=.3, v=.1, ny=[(140, 74), (165, 104), (190, 110), (214, 96), (240, 66)], bas=58, op=(.8, .55)))
