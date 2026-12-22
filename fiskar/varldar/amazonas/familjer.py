"""Familjerna: vanliga kroppsformer och fenor som arterna i bilder1-3.py bygger vidare på. Varje funktion ger en dict till former.py, och det man skickar med går före."""
import math
from former import GULD, SILVER, ROD, MORK, ORANGE, CY, NOSE, P, lerp, catmull, lin, rad, horn, kurva, r
BILD = {}
KLAR = ('#8c8a70', '#d8d4b8')


def skala(form, h, h2=None): return [(t, a * h, b * (h2 or h)) for t, a, b in form]
def med(bas, kw): bas.update(kw); return bas
def fett(t0=.81, h=24, col=('#5a6060', '#8a9090'), bredd=.045): return dict(t=(t0, t0 + bredd), h=h, prof=[(0, .4), (.4, 1), (1, .7)], lut=.9, col=col, op=(.95, .9), slat=True, n=6)


def tetra(farg, h=1, h2=None, fena=KLAR, st=None, **kw):
    f = kw.pop('form', skala([(0, 7, 8), (.04, 38, 36), (.12, 72, 66), (.25, 100, 98), (.4, 110, 112), (.6, 84, 88), (.82, 46, 46), (.93, 35, 34), (1, 36, 35)], h, h2))
    return med(dict(form=f, farg=farg, fjall=(24, .5), glans=.42, rygg=[dict(t=(.42, .54), h=105, prof='tri', lut=(.3, .75), col=fena, op=(.75, .4)), fett(col=fena)],
                    buk=[dict(t=(.6, .85), h=62, prof='falk', lut=(.35, .8), col=fena, op=(.75, .4)), dict(t=(.42, .46), h=66, prof='spets', lut=.8, col=fena, op=(.75, .4), framfor=True)],
                    stjart=st or dict(len=170, h=128, klyv=.7, col=(fena[0], fena[1], fena[0]), op=.75), brost=dict(t=.23, v=.42, l=88, vin=20, col=fena, op=(.6, .25)), oga=(.095, -.18, 27, SILVER), gal=dict(t=.215), mun=dict(l=.05, lut=.25)), kw)


def ciklid(farg, h=1, h2=None, fena=('#5a5a30', '#a8a060'), hr=80, ha=80, **kw):
    f = kw.pop('form', skala([(0, 13, 15), (.03, 44, 38), (.1, 96, 74), (.2, 140, 112), (.34, 166, 138), (.5, 160, 138), (.68, 116, 108), (.84, 66, 66), (.94, 52, 52), (1, 53, 52)], h, h2))
    return med(dict(px=400, form=f, farg=farg, fjall=(30, .5), glans=.32, rygg=[dict(t=(.25, .9), h=hr, prof='ciklid', lut=(.15, .95), tagg=.62, col=fena, op=(.92, .7), n=24)],
                    buk=[dict(t=(.62, .9), h=ha, prof='bak', lut=(.3, 1.1), tagg=.2, col=fena, op=(.92, .7)), dict(t=(.3, .38), h=112, prof=[(0, .9), (.12, 1.1), (.4, .7), (1, .3)], lut=(1.1, .7), col=fena, op=(.9, .55), framfor=True)],
                    stjart=dict(typ='rund', len=150, h=108, col=(fena[0], fena[1], fena[0]), op=.9), brost=dict(t=.25, v=.28, l=125, vin=10, vid=52, col=(fena[1], fena[1]), op=(.6, .3)),
                    oga=(.125, -.3, 26, GULD), gal=dict(t=.26), mun=dict(l=.07, lut=.12, lapp='#8a7a50')), kw)


SKAGG = '#4a4238'
def pimmal(farg, h=1, h2=None, fena=('#55524a', '#a8a294'), skagg=(420, 120, 90), sk=None, **kw):
    """malar med platt huvud, hög ryggfena med tagg, lång fettfena, kluven stjärt och tre par skäggtömmar"""
    f = kw.pop('form', skala([(0, 15, 13), (.03, 30, 22), (.1, 50, 40), (.2, 76, 60), (.29, 92, 72), (.42, 84, 76), (.6, 62, 62), (.8, 38, 38), (.92, 28, 28), (1, 30, 30)], h, h2)); sk = sk or SKAGG; m = kw.pop('munv', .3)
    return med(dict(px=310, form=f, farg=farg, nos=.8, glans=.4, rygg=[dict(t=(.29, .38), h=125, prof='tri', lut=(.35, .7), col=fena, op=(.92, .6), stor=(('#d8d2c0', '#8a8474', '#4a463c'), 13)), dict(t=(.56, .84), h=40, prof=[(0, .1), (.35, .75), (.7, 1), (.9, .8), (1, .2)], lut=.6, col=(fena[0], fena[1]), op=(.95, .85), slat=True)],
                    buk=[dict(t=(.66, .77), h=70, prof='tri', lut=(.45, .85), col=fena, op=(.9, .55)), dict(t=(.46, .51), h=66, prof='spets', lut=.8, col=fena, op=(.9, .55), framfor=True)],
                    stjart=dict(len=185, h=135, klyv=.85, col=(fena[0], fena[1], fena[0]), op=.92), brost=dict(t=.21, v=.75, l=125, vin=22, vid=44, col=fena, op=(.92, .6), stor=(('#d8d2c0', '#8a8474', '#4a463c'), 12)),
                    oga=(.105, -.55, 13, GULD), gal=dict(t=.2, v=(-.4, .9), boj=.12, **{'for': .1}), mun=dict(l=.085, lut=.1, y=4, nas=False),
                    tommar=[(.05, m, 206, skagg[0], -34, 9, sk), (.075, .92, 228, skagg[1], -46, 6, sk), (.055, .95, 236, skagg[2], -50, 5, sk)]), kw)


def pansarmal(farg, h=1, h2=None, fena=('#7a6a4a', '#c8b890'), plat=('rgba(40,28,10,.7)', .75), n=22, **kw):
    f = kw.pop('form', skala([(0, 6, 16), (.03, 34, 40), (.09, 78, 66), (.18, 124, 86), (.28, 146, 96), (.42, 132, 96), (.62, 92, 80), (.82, 58, 54), (1, 44, 42)], h, h2))
    return med(dict(px=420, form=f, farg=farg, nos=.5, glans=.42, over=[('plator', (.27, .99), n, -.12, *plat)], rygg=[dict(t=(.3, .46), h=135, prof='tri', lut=(.12, .6), col=fena, op=(.9, .5), stor=(('#e8dcc0', '#a89470', '#5a4a30'), 12)), dict(t=(.78, .84), h=46, prof='tri', lut=(.8, 1), col=fena, op=(.9, .5), stor=(('#e8dcc0', '#a89470', '#5a4a30'), 8), n=5)],
                    buk=[dict(t=(.7, .79), h=72, prof='tri', lut=(.5, .9), col=fena, op=(.85, .45)), dict(t=(.4, .46), h=74, prof='spets', lut=.8, col=fena, op=(.85, .45), framfor=True)],
                    stjart=dict(len=160, h=120, klyv=.55, col=(fena[0], fena[1], fena[0]), op=.8), brost=dict(t=.24, v=.86, l=110, vin=24, col=fena, op=(.85, .5), stor=(('#e8dcc0', '#a89470', '#5a4a30'), 11)),
                    oga=(.135, -.52, 23, GULD), gal=dict(t=.25, v=(-.55, .85)), mun=dict(l=.035, lut=.9, y=16, bak=.004, boj=0),
                    tommar=[(.02, .75, 262, 62, -40, 7, farg[len(farg) // 2] if isinstance(farg[0], str) else '#c8a880'), (.035, .92, 250, 52, -40, 6, farg[len(farg) // 2] if isinstance(farg[0], str) else '#c8a880')]), kw)


def sugmun(farg='#c8b490'):
    def f(b):
        x, y = b.F.x(.055), b.F.y(.055, 1) + 1; b.extra_pts.append((x, y + 16)); return f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="34" ry="13" fill="{lin(b, x, y-13, x, y+13, [(0, farg), (1, "#7a664a")])}" stroke="rgba(40,28,12,.4)" stroke-width="1.6"/><path d="M {x-26:.0f} {y+2:.0f} q 26 12 52 0" fill="none" stroke="rgba(50,30,14,.5)" stroke-width="2"/>' + b.tom(x - 22, y + 4, 226, 40, -30, 5, farg)
    return f


def sugmal(farg, h=1, h2=None, fena=('#4a4030', '#9a8a68'), kol=('rgba(24,18,8,.75)', .6), segel=130, stor=(('#d8c8a0', '#8a7650', '#46381f'), 13), **kw):
    f = kw.pop('form', skala([(0, 16, 26), (.03, 52, 36), (.1, 98, 46), (.2, 128, 52), (.3, 138, 55), (.45, 118, 54), (.65, 80, 47), (.85, 50, 39), (1, 40, 36)], h, h2)); mf = kw.pop('munfarg', '#c8b490')
    return med(dict(px=360, form=f, farg=farg, nos=.7, glans=.3, over=[('rader', [-.72, -.36, 0, .5], 21, (.27, .985), *kol, 21)], rygg=[dict(t=(.3, .55), h=segel, prof=[(0, .7), (.08, 1), (.6, .85), (1, .5)], lut=(.3, .8), n=9, col=fena, op=(.95, .75), stor=(stor[0], stor[1] * .8), sw=2.4), dict(t=(.8, .87), h=40, prof='tri', lut=(.9, 1.1), n=4, col=fena, op=(.95, .8), slat=True, stor=(stor[0], 9))],
                    buk=[dict(t=(.7, .75), h=52, prof='spets', lut=.7, col=fena, op=(.92, .7)), dict(t=(.38, .44), h=86, prof='spets', lut=(.9, .7), col=fena, op=(.95, .75), framfor=True, sw=2.2)],
                    stjart=dict(len=165, h=118, klyv=.32, nedre=1.12, n=11, col=(fena[0], fena[1], fena[0]), op=.95, sw=2.4), brost=dict(t=.235, v=.88, l=135, vin=26, vid=40, col=fena, op=(.95, .75), stor=stor, stral='rgba(40,28,10,.5)'),
                    oga=(.125, -.62, 14, GULD), gal=dict(t=.22, v=(-.3, .8), boj=.1, slat=True, styrka=.7), mun=None, sist=sugmun(mf)), kw)


def tandrad(n, st, upp=.5):
    """pirayans tänder: en rad trekanter längs munnen, från över- och underkäken"""
    def f(b):
        nx, ny = b.munpunkt(); m = b.p['mun']; l = m['l'] * b.F.L; ex, ey = nx - l, ny + l * m['lut']; s = ''
        for i in range(n):
            u = (i + .4) / (n + .6); x, y = lerp(nx - 2, ex, u), lerp(ny, ey, u * u * .35 + u * .65); q = st * (1.1 - .45 * u)
            s += f'<path d="M {x+q*.5:.1f} {y-1:.1f} L {x-q*.05:.1f} {y+q:.1f} L {x-q*.5:.1f} {y-1:.1f} Z M {x+q*.02:.1f} {y+q*.95:.1f} L {x-q*.5:.1f} {y-q*upp:.1f} L {x-q:.1f} {y+q*.95:.1f} Z" fill="#fffdf2" stroke="rgba(60,30,16,.5)" stroke-width="1"/>'
        return s
    return f


def piraya(farg, h=1, h2=None, fena=('#3a3e44', '#7a7e86'), **kw):
    f = kw.pop('form', skala([(0, 34, 40), (.02, 58, 58), (.07, 98, 92), (.15, 142, 136), (.27, 178, 176), (.4, 184, 190), (.55, 154, 160), (.72, 94, 98), (.87, 44, 46), (.95, 34, 34), (1, 37, 36)], h, h2))
    return med(dict(px=440, form=f, farg=farg, nos=.3, fjall=(15, .45), glans=.36, rygg=[dict(t=(.44, .62), h=105, prof='tri', lut=(.35, .95), col=fena, op=(.95, .75)), fett(.8, 26, fena, .05)],
                    buk=[dict(t=(.6, .9), h=78, prof='falk', lut=(.3, .9), col=fena, op=(.95, .75)), dict(t=(.42, .455), h=48, prof='spets', lut=.8, col=fena, op=(.9, .6), framfor=True)],
                    stjart=dict(len=150, h=132, klyv=.4, col=(fena[0], fena[1], fena[0]), op=.95), brost=dict(t=.275, v=.42, l=80, vin=22, col=fena, op=(.75, .4)),
                    oga=(.115, -.22, 25, ROD), gal=dict(t=.27), mun=dict(l=.085, lut=.3, y=6, w=3.6, kake='rgba(120,60,40,.5)', boj=.1), fram=tandrad(6, 13)), kw)


def knivfisk(farg, form=None, fena=('#5a4a30', '#a8946a'), an=(.16, .97), ha=46, **kw):
    f = form or [(0, 14, 15), (.02, 34, 28), (.06, 56, 46), (.13, 74, 64), (.25, 78, 78), (.45, 58, 62), (.7, 32, 34), (.9, 13, 14), (1, 5, 5)]
    return med(dict(px=120, form=f, farg=farg, fjall=(11, .3), glans=.4, rygg=[], buk=[dict(t=an, h=ha, prof='lang', lut=.35, col=fena, op=(.85, .5), n=60, sw=1.5)], brost=dict(t=.115, v=.3, l=62, vin=14, col=fena, op=(.8, .45)), oga=(.045, -.35, 9, MORK), gal=dict(t=.105, boj=.12), mun=dict(l=.028, lut=.1)), kw)


def havsfisk(farg, h=1, h2=None, fena=('#5a6468', '#b0b8b8'), **kw):
    """havsgösar, snappers och andra med taggig ryggfena följd av en mjuk"""
    f = kw.pop('form', skala([(0, 9, 11), (.03, 36, 34), (.1, 78, 62), (.2, 116, 88), (.32, 134, 104), (.48, 122, 100), (.68, 80, 74), (.86, 42, 42), (1, 36, 36)], h, h2))
    return med(dict(px=330, form=f, farg=farg, fjall=(22, .5), glans=.42, rygg=[dict(t=(.27, .5), h=92, prof=[(0, .4), (.12, .9), (.3, 1), (.7, .6), (1, .25)], lut=(.1, .5), tagg=1, col=fena, op=(.9, .55), n=11), dict(t=(.51, .86), h=62, prof='lang', lut=(.3, .7), col=fena, op=(.88, .5))],
                    buk=[dict(t=(.66, .76), h=64, prof='tri', lut=(.4, .8), col=fena, op=(.88, .5)), dict(t=(.3, .35), h=92, prof='spets', lut=(.95, .7), col=fena, op=(.88, .5), framfor=True)],
                    stjart=dict(typ='rak', len=150, h=112, col=(fena[0], fena[1], fena[0]), op=.9), brost=dict(t=.245, v=.3, l=120, vin=12, form='fjader', col=fena, op=(.75, .4)), oga=(.105, -.32, 24, GULD), gal=dict(t=.245), mun=dict(l=.085, lut=.12)), kw)


def haj(farg, h=1, h2=None, fena=('#4a5058', '#7a828a'), **kw):
    f = kw.pop('form', skala([(0, 10, 14), (.03, 34, 28), (.1, 62, 50), (.2, 88, 70), (.34, 100, 82), (.5, 88, 74), (.7, 54, 46), (.88, 26, 24), (1, 22, 20)], h, h2)); k = dict(col=fena, op=(.96, .95), slat=True)
    return med(dict(px=270, form=f, farg=farg, nos=.9, glans=.45, rygg=[dict(t=(.36, .47), h=112, prof=[(0, .5), (.1, 1), (.35, .6), (.7, .25), (1, .18)], lut=(.75, .9), **k), dict(t=(.75, .81), h=44, prof='tri', lut=(.8, 1.1), **k)],
                    buk=[dict(t=(.75, .81), h=42, prof='tri', lut=(.8, 1.1), **k), dict(t=(.58, .64), h=44, prof='tri', lut=(.6, .9), **k)], stjart=dict(typ='haj', len=215, h=150, col=(fena[0], fena[1], fena[0]), op=.96), brost=dict(t=.27, v=.72, l=165, vin=34, vid=32, form='fjader', col=fena, op=(.96, .95), stral='rgba(0,0,0,0)', bas=.2),
                    oga=(.09, -.2, 12, ('#d8dcc0', '#7a8a58', '#1a2010'), .6), gal=None, galspringor=(5, .195, .017, -.45, .5), mun=dict(l=.055, lut=.35, y=30, bak=.05, boj=0)), kw)


def arowana(farg, fena, mon, **kw):
    F = [(0, 12, 26), (.025, 26, 54), (.08, 40, 84), (.17, 50, 98), (.35, 56, 102), (.55, 54, 92), (.75, 44, 64), (.9, 28, 34), (1, 20, 22)]
    return med(dict(px=230, form=F, farg=farg, nos=.35, slut=.8, fjall=(34, .8), glans=.55, axel=[(0, -22), (.12, -8), (.3, 0), (1, 0)], mon=mon, rygg=[dict(t=(.62, .955), h=62, prof=[(0, .35), (.2, .75), (.7, 1), (.92, .95), (1, .5)], lut=(.4, 1), col=fena, op=(.92, .7), n=30)],
        buk=[dict(t=(.5, .955), h=74, prof=[(0, .45), (.15, .85), (.7, 1), (.92, .9), (1, .5)], lut=(.4, 1), col=fena, op=(.92, .7), n=38), dict(t=(.4, .43), h=70, prof='spets', lut=1, col=fena, op=(.9, .6), framfor=True)], stjart=dict(typ='rund', len=78, h=48, n=11, col=(fena[0], fena[1], fena[0]), op=.92),
        brost=dict(t=.185, v=.75, l=190, vin=24, vid=22, form='fjader', col=fena, op=(.9, .55)), oga=(.062, -.1, 20, GULD), gal=dict(t=.165, v=(-.7, .92), boj=.13), mun=dict(l=.095, lut=.62, y=-14, boj=.0, w=4, nas=False), tommar=[(-.004, .1, 24, 92, -44, 7, fena[0]), (.004, .3, 6, 82, -40, 6, fena[0])]), kw)


def diskus(farg, mon, fena, **kw):
    F = [(0, 16, 20), (.02, 56, 54), (.07, 122, 114), (.15, 192, 182), (.28, 250, 242), (.42, 268, 264), (.58, 248, 248), (.74, 184, 188), (.87, 96, 100), (.95, 57, 57), (1, 54, 54)]
    return med(dict(px=530, form=F, farg=farg, nos=.4, fjall=(14, .35), glans=.34, mon=mon, rygg=[dict(t=(.17, .955), h=80, prof=[(0, .2), (.12, .5), (.5, .85), (.8, 1.05), (.93, 1), (1, .55)], norm=.72, lut=(.2, .9), tagg=.3, n=34, **fena)], buk=[dict(t=(.42, .955), h=84, prof=[(0, .3), (.12, .6), (.5, .9), (.8, 1.05), (.93, 1), (1, .55)], norm=.72, lut=(.3, .9), tagg=.25, n=26, **fena), dict(t=(.335, .385), h=125, prof=[(0, 1), (.4, .7), (1, .3)], lut=(.8, .5), framfor=True, **fena)],
        stjart=dict(typ='rund', len=112, h=100, col=(fena['col'][0], fena['col'][1], fena['col'][0]), op=.85, kant=fena.get('kant')), brost=dict(t=.29, v=.12, l=96, vin=2, col=('#c8b88a', '#ece2c0'), op=(.6, .3)), oga=(.13, -.12, 25, ('#ff7a3a', '#d8280e', '#5a0a04')), gal=dict(t=.265, v=(-.4, .62)), mun=dict(l=.05, lut=.3, y=2, lapp='#8a7a50')), kw)
