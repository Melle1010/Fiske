"""Fiskfamiljerna och A(), som arterna i soten.py, floden.py och kusten.py beskrivs med.
En rad i A(...) = id, namn, latin, vatten, minsta och största vikt i kilo, när den nappar bäst, områdena den finns i och hur vanlig den är där, och hur den ritas.
Familjerna (sol, bas, mal ...) är bara utgångspunkter: varje art har egen kropp, egna färger och eget mönster."""
import builtins, copy, zlib
from former import *
import former as W

OMRADEN = ['lonnsjon', 'baverdammen', 'storasjoarna', 'fallen', 'klippigabergen', 'laxfloden', 'mississippi', 'trasket', 'floridakusten', 'golfen']
KOD = dict(zip('LBSFKXMTCG', OMRADEN))
ARTER = []      # fylls på av A(), i den ordning de ska ha i indexet


def A(id, namn, latin, vatten, min, max, tid, omr, d):
    o = {KOD[x[0]]: x[2] for x in omr.split()}
    ARTER.append(dict(dict(rita=form, seed=zlib.crc32(id.encode()) & 0xffff), **d, id='na_' + id, namn=namn, latin=latin, vatten=vatten, min=min, max=max, tid=tid, omr=o, r=builtins.min(o.values(), key='vosml'.index)))


def mix(bas, **kw):
    """en kopia med ändringar. Fält som är dictar blandas, allt annat byts ut"""
    d = copy.deepcopy(bas)
    for k, v in kw.items(): d[k] = {**d[k], **v} if isinstance(v, dict) and isinstance(d.get(k), dict) else v
    return d


def F(t0, t1, h, prof='round', lean=.35, col=('#6f7334', '#b8a768'), **kw): return dict(dict(t=(t0, t1), h=h, prof=prof, lean=lean, col=col, n=max(5, round((t1 - t0) * 46))), **kw)
def fett(t, col, h=24): return F(t, t + .045, h, 'round', .5, col, n=5, op=(.96, .92), norays=True)      # fettfenan
def pr(L, h=1, b=None): return [(t, u * h, n * (b or h)) for t, u, n in L]


GULD, ROD, SILVER, MORK, VIT = ('#f2c14e', '#c47d1c', '#5e3a0c'), ('#f0644c', '#b3261a', '#4a0c08'), ('#eef1f1', '#a7b0b4', '#4b555a'), ('#9a8a5a', '#5a4a2a', '#2a2010'), ('#f4f4ea', '#c8ccc0', '#6a7068')
KLAR = ('#a8a890', '#e2e0cc')

# ================= familjer =================
def sol(farger, fena, buk, **kw):      # solabborrar: höga och runda, tagg- och mjukstrålar i samma fena
    d = dict(ped_x=372, profil=[(0, 9, 12), (.03, 46, 40), (.08, 88, 74), (.17, 142, 118), (.32, 188, 158), (.48, 186, 162), (.64, 140, 124), (.78, 86, 76), (.9, 52, 46), (1, 43, 40)],
             body=farger, scales=(19, .42), sheen=.36,
             back_fins=[F(.3, .58, 74, 'spiny', .3, fena, n=11), F(.57, .8, 104, [.72, .95, 1, .9, .6], .5, fena)],
             belly_fins=[F(.58, .79, 96, [.55, .86, 1, .86, .5], .5, buk), F(.29, .345, 104, 'tri', .55, buk, front=True)],
             tail=dict(type='form', kant='svag', len=150, h=132, col=(fena[0], fena[1])), pec=dict(t=.265, v=.18, size=138, ang=16, spread=.8, col=('#b8a050', '#ecdca0'), op=(.62, .22)),
             eye=dict(t=.105, v=.36, r=25, iris=GULD), gill=.225, gill_bow=.12, mouth=dict(len=.05, slope=.32))
    return mix(d, **kw)


def bas(farger, fena, **kw):      # öringabborrar: avlånga med stor mun
    d = dict(ped_x=338, profil=[(0, 9, 15), (.03, 34, 38), (.08, 62, 66), (.17, 104, 100), (.32, 142, 132), (.48, 142, 130), (.64, 112, 104), (.79, 72, 68), (.91, 46, 43), (1, 41, 39)],
             body=farger, scales=(15, .42),
             back_fins=[F(.33, .56, 68, 'spiny', .3, fena, n=10), F(.57, .78, 92, [.7, .95, 1, .85, .5], .5, fena)],
             belly_fins=[F(.62, .77, 78, [.6, .95, 1, .7], .5, fena), F(.3, .35, 78, 'tri', .7, fena, front=True)],
             tail=dict(type='form', kant='svag', len=162, h=138, col=fena), pec=dict(t=.27, v=.2, size=112, ang=14, col=('#8a8f56', '#c8c792')),
             eye=dict(t=.115, v=.42, r=22, iris=GULD), gill=.24, mouth=dict(len=.15, slope=.22))
    return mix(d, **kw)


def mort(farger, fena, buk, h=1, b=None, **kw):      # mörtar, glansmörtar, elritsor och färnor
    d = dict(ped_x=320, profil=pr([(0, 9, 10), (.03, 32, 28), (.08, 56, 48), (.17, 88, 76), (.32, 112, 104), (.47, 110, 104), (.64, 80, 78), (.8, 48, 46), (.92, 32, 31), (1, 30, 30)], h, b),
             body=farger, scales=(20, .5), sheen=.45, back_fins=[F(.44, .55, 92, [1, .9, .68, .45], .5, fena, n=9)],
             belly_fins=[F(.66, .78, 70, [1, .85, .6, .42], .45, buk, n=9), F(.44, .49, 68, 'tri', .7, buk, front=True, n=7)],
             tail=dict(type='form', kant='gaffel', len=160, h=124, col=fena), pec=dict(t=.215, v=.6, size=88, ang=18, col=buk, op=(.75, .3)),
             eye=dict(t=.105, v=.3, r=21, iris=SILVER), gill=.205, mouth=dict(len=.055, slope=.12))
    return mix(d, **kw)


def sug(farger, fena, buk, h=1, b=None, **kw):      # sugkarpar: munnen sitter under nosen
    d = dict(ped_x=296, profil=pr([(0, 20, 12), (.03, 42, 26), (.08, 66, 46), (.17, 94, 74), (.32, 116, 98), (.48, 112, 98), (.64, 88, 80), (.8, 58, 55), (.92, 41, 39), (1, 38, 37)], h, b),
             body=farger, scales=(20, .5), sheen=.4, back_fins=[F(.41, .56, 92, [1, .92, .76, .6, .5], .42, fena)],
             belly_fins=[F(.79, .87, 88, [.7, 1, .86, .5], .55, buk, n=8), F(.5, .55, 72, 'tri', .7, buk, front=True, n=7)],
             tail=dict(type='form', kant='gaffel', len=162, h=126, col=fena), pec=dict(t=.2, v=.72, size=104, ang=18, col=buk, op=(.8, .4)),
             eye=dict(t=.105, v=.42, r=16, iris=GULD), gill=.205, mouth=dict(len=.045, slope=.5, drop=20, back=.018, lips='#d8a898'))
    return mix(d, **kw)


def mal(farger, fena, tomme, h=1, b=None, lang=1, **kw):      # dvärgmalar: brett platt huvud, åtta skäggtömmar, fettfena
    d = dict(ped_x=300, profil=pr([(0, 20, 24), (.025, 40, 42), (.07, 64, 60), (.15, 96, 84), (.27, 120, 110), (.44, 112, 112), (.62, 88, 88), (.8, 60, 58), (.92, 44, 42), (1, 42, 40)], h, b),
             body=farger, scales=(8, 0), sheen=.42, mottle_blur=7, back_fins=[F(.29, .37, 96, [1, .98, .82, .6], .4, fena, n=8), fett(.74, fena, 36)],
             belly_fins=[F(.6, .84, 74, [.45, .85, 1, .95, .6], .4, fena), F(.46, .51, 62, 'round', .6, fena, front=True, n=7)],
             tail=dict(type='form', kant='rak', len=136, h=104, col=fena), pec=dict(t=.2, v=.62, size=100, ang=16, spread=.8, col=fena, op=(.92, .7)),
             eye=dict(t=.085, v=.42, r=12, iris=MORK), gill=.195, gill_bow=.1, mouth=dict(len=.075, slope=.06, lips='#b89a78'),
             skagg_bak=[(.03, -.75, 62 * lang, 60, -70, 8, tomme[1])],
             skagg=[(.012, -.1, 196 * lang, 215, 42, 10, tomme[0]), (.038, -.7, 66 * lang, 112, 62, 7, tomme[0]), (.035, .84, 78 * lang, 268, -22, 7, tomme[1]), (.065, .92, 98 * lang, 258, -26, 7, tomme[1])])
    return mix(d, **kw)


def gadda(farger, fena, buk, h=1, **kw):      # gäddor: platt anknäbb, rygg- och analfena längst bak
    d = dict(ped_x=262, profil=pr([(0, 9, 11), (.03, 16, 19), (.08, 25, 29), (.13, 36, 38), (.18, 54, 51), (.27, 74, 68), (.43, 86, 82), (.6, 84, 80), (.75, 66, 64), (.88, 42, 40), (1, 34, 32)], h),
             body=farger, scales=(12, .34), back_fins=[F(.765, .9, 92, [.62, .95, 1, .82, .5], .45, fena, n=11)],
             belly_fins=[F(.785, .9, 86, [.62, .95, 1, .8, .48], .45, buk, n=10), F(.52, .57, 66, 'tri', .8, buk, front=True, n=7)],
             tail=dict(type='form', kant='gaffel', len=158, h=120, col=(fena[0], buk[1])), pec=dict(t=.255, v=.62, size=84, ang=16, col=buk),
             eye=dict(t=.145, v=.6, r=17, iris=GULD), gill=.265, gill_bow=.12, mouth=dict(len=.135, slope=.05), hl_v=.45)
    return mix(d, **kw)


def lax(farger, fena, buk, h=1, b=None, **kw):      # laxar, rödingar, harr och sik
    d = dict(ped_x=300, profil=pr([(0, 9, 11), (.03, 30, 32), (.08, 52, 54), (.17, 84, 82), (.33, 112, 108), (.5, 112, 108), (.66, 90, 86), (.82, 54, 52), (.93, 37, 36), (1, 36, 36)], h, b),
             body=farger, scales=(10, .24), sheen=.44, back_fins=[F(.41, .53, 90, [1, .96, .78, .55], .42, fena, n=11), fett(.79, fena)],
             belly_fins=[F(.69, .79, 72, [1, .92, .7, .45], .45, buk, n=9), F(.51, .56, 62, 'tri', .7, buk, front=True, n=7)],
             tail=dict(type='form', kant='svag', len=158, h=126, col=fena), pec=dict(t=.21, v=.62, size=90, ang=16, col=buk),
             eye=dict(t=.1, v=.4, r=17, iris=GULD), gill=.215, mouth=dict(len=.105, slope=.08))
    return mix(d, **kw)


def gos(farger, fena, buk, h=1, b=None, **kw):      # gösar och abborrar: två skilda ryggfenor
    d = dict(ped_x=296, profil=pr([(0, 8, 10), (.03, 28, 28), (.08, 48, 46), (.17, 80, 74), (.32, 110, 98), (.48, 106, 96), (.65, 80, 74), (.81, 50, 47), (.92, 36, 34), (1, 33, 32)], h, b),
             body=farger, scales=(14, .42), back_fins=[F(.27, .5, 96, 'spiny', .22, fena, n=13), F(.54, .77, 82, [.7, .98, 1, .85, .6, .4], .42, fena)],
             belly_fins=[F(.6, .72, 68, [.6, 1, .9, .55], .5, buk, n=10), F(.27, .32, 74, 'tri', .7, buk, front=True, n=7)],
             tail=dict(type='form', kant='gaffel', len=158, h=120, col=fena), pec=dict(t=.225, v=.22, size=96, ang=13, col=buk),
             eye=dict(t=.115, v=.45, r=23, iris=GULD), gill=.225, mouth=dict(len=.115, slope=.08))
    return mix(d, **kw)


def bengadda(farger, fena, nos=.22, h=1, tj=1, **kw):      # bengäddor: lång benig nos, rutiga plåtfjäll. nos = nosens del av längden
    n = nos
    d = dict(ped_x=130, profil=[(0, 11 * tj, 7 * tj), (n * .06, 12 * tj, 9 * tj), (n * .5, 13 * tj, 11 * tj), (n * .82, 18 * tj, 17 * tj), (n * 1.0, 30 * h, 28 * h), (n * 1.0 + .06, 48 * h, 47 * h), (.45, 68 * h, 68 * h), (.64, 66 * h, 66 * h), (.8, 52 * h, 52 * h), (.92, 36 * h, 35 * h), (1, 32 * h, 31 * h)],
             body=farger, scales=(24, .72), sheen=.4, slut=1.1, back_fins=[F(.835, .925, 92, [.7, 1, .96, .7], .55, fena, n=8)],
             belly_fins=[F(.8, .885, 88, [.7, 1, .96, .7], .55, fena, n=8), F(.52, .56, 66, 'tri', .8, fena, front=True, n=6)],
             tail=dict(type='form', kant='fena', len=134, h=88, col=fena, n=12), pec=dict(t=n + .085, v=.55, size=76, ang=20, col=fena),
             eye=dict(t=n * .99, v=.3, r=14, iris=GULD), gill=n + .075, gill_bow=.12, mouth=dict(len=n * .93, slope=.0), hl_v=.5)
    d['fram'] = lambda b: tander(b, [(i * n / 17 + .004, .02) for i in range(14)], 7) + tander(b, [(i * n / 17 + .012, .1) for i in range(13)], 7, upp=True)
    return mix(d, **kw)


def dart(farger, fena, **kw):      # små bottenabborrar (darters)
    d = dict(ped_x=318, profil=[(0, 14, 14), (.03, 36, 30), (.08, 56, 44), (.17, 78, 62), (.32, 90, 76), (.5, 82, 72), (.68, 62, 54), (.84, 44, 40), (1, 36, 34)],
             body=farger, scales=(15, .4), mottle_blur=3, back_fins=[F(.28, .49, 74, 'long', .2, fena, n=10, ray='rgba(40,30,15,.6)'), F(.52, .73, 84, [.75, 1, .96, .8, .5], .4, fena)],
             belly_fins=[F(.58, .72, 62, [.7, 1, .9, .5], .4, fena, n=9), F(.24, .29, 78, 'tri', .6, fena, front=True, n=6)],
             tail=dict(type='form', kant='rak', len=122, h=78, col=fena), pec=dict(t=.225, v=.42, size=132, ang=16, spread=1.15, col=fena, op=(.8, .4)),
             eye=dict(t=.09, v=.6, r=20, iris=GULD), gill=.21, mouth=dict(len=.055, slope=.2, drop=8))
    return mix(d, **kw)


def stor(farger, fena, plat, h=1, b=None, nos=1, rad=(12, 15, 9), **kw):      # störar: benplåtar i fem rader, mun och fyra skäggtömmar under nosen, stjärt som en haj
    N, d_ = nos, dict
    d = d_(ped_x=236, profil=pr([(0, 7, 7), (.03, 14, 13), (.075, 26, 22), (.13, 44, 38), (.19, 62, 52), (.31, 84, 66), (.48, 86, 68), (.66, 62, 52), (.82, 38, 34), (.93, 24, 22), (1, 19, 18)], h, b),
           body=farger, scales=(8, .0), sheen=.44, slut=1.4, back_fins=[F(.8, .885, 78, [1, .92, .66, .4], .62, fena, n=9)],
           belly_fins=[F(.83, .895, 62, [1, .9, .6, .4], .62, fena, n=7), F(.69, .735, 58, [1, .9, .6, .4], .6, fena, n=6)],
           tail=d_(type='form', kant=[(1.2, -1), (.86, -.7), (.52, -.26), (.4, .12), (.42, .5), (.5, .78)], len=176, h=118, col=fena, buk=.0, falt=[([(-.1, -.1), (.5, -.44), (1.15, -.96), (.6, -.36), (-.1, .1)], fena[0], .8)]),
           pec=d_(t=.225, v=.72, size=112, ang=22, spread=.72, col=fena, op=(.95, .75)), eye=d_(t=.125, v=.4, r=9, iris=MORK), gill=.2, gill_bow=.12, mouth=d_(len=.012, slope=0, drop=200),
           skagg=[(t, .95, 34, 262 - i * 4, -14, 5, '#8a8270') for i, t in enumerate((.055, .062, .069, .076))])
    d['bak'] = lambda b_: W.plattor(b_, rad[0], .225, .775, -1, 17, 25, plat)
    d['fram'] = lambda b_: W.plattor(b_, rad[1] * 2, .22, .97, -.05, 9, 11, plat) + W.plattor(b_, rad[2], .29, .67, .74, 12, 8, plat) + f'<path d="M {(m := b_.F.pkt(.103, 1))[0]+9:.0f} {m[1]-2:.0f} q 2 12 -10 13 q -14 0 -14 -11 Z" fill="#c8a898" stroke="rgba(60,40,30,.5)" stroke-width="1.5"/>'
    return mix(d, **kw)


def simpa(farger, fena, prick, **kw):      # simpor: brett huvud, stora bröstfenor
    d = dict(ped_x=330, profil=[(0, 22, 24), (.02, 48, 42), (.06, 78, 60), (.13, 104, 78), (.22, 112, 86), (.36, 98, 82), (.54, 72, 64), (.72, 50, 46), (.88, 34, 32), (1, 30, 29)],
             body=farger, scales=(8, 0), mottle_blur=3, back_fins=[F(.27, .44, 58, 'spiny', .25, fena, n=8), F(.47, .84, 74, [.7, .95, 1, .95, .8, .5], .4, fena, spots=(prick, 34, 6))],
             belly_fins=[F(.5, .82, 58, [.7, 1, .95, .8, .5], .4, fena), F(.24, .28, 66, 'round', .5, fena, front=True, n=5)],
             tail=dict(type='form', kant='rund', len=112, h=66, col=fena, band=(4, prick, 9)), pec=dict(t=.225, v=.3, size=150, ang=20, spread=1.5, col=fena, op=(.92, .7), spots=(prick, 22, 7)),
             eye=dict(t=.105, v=.82, r=16, iris=GULD), gill=.215, gill_bow=.1, mouth=dict(len=.085, slope=.12, lips='#a88a5a'))
    return mix(d, **kw)
