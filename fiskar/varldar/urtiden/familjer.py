"""Grundformer för urtidens fiskar. Varje art i omg*.py väljer en form och ändrar mått, färger och mönster. De som liknar dagens fiskar lånar korallhavets former (../korallhavet/familjer.py)."""
import importlib.util, os, sys
import former
from former import *
_s = importlib.util.spec_from_file_location('korallfamiljer', os.path.join(KORALL, 'familjer.py')); K = importlib.util.module_from_spec(_s); sys.modules['korallfamiljer'] = K; _s.loader.exec_module(K)
from korallfamiljer import bas, froken, lappfisk, trevally, platt, hajfena, rocka, snapper, abborre, blas, kirurg, kejsar, murana, fladdermus, tonfisk, marlin, sken, lyktrad, ogonband, KLAR

GRON = ('#d8e0a0', '#8a9a3c', '#2a3410'); BRUN = ('#d8a860', '#8a5a24', '#2e1a08')


def haj(f1, f2, h=.1, **kw): return K.haj(f1, f2, h, **{**dict(farg=[(0, morkare(f1, .12)), (.45, f2), (.7, mix(f2, '#ffffff', .62)), (1, mix(f2, '#ffffff', .8))]), **kw})
def _hel(f1, f2, kw): kw.setdefault('stjart', stjart('rak', .17, .14, farg=(f1, f2), op=(1, .7), runda=.05)); kw.setdefault('under', [fena(.58, .97, [(0, .05), (.2, .1), (.6, .13), (.88, .1), (1, .01)], lut=(.35, .6), farg=(f1, f2), op=(1, .7), taggar=2, monster=True)]); kw.setdefault('buken', [sidfena(.36, .97, .16, 48, .4, 'spets', farg=(f1, f2))]); return kw
def fjaril(f1, f2, h=.36, **kw): return K.fjaril(f1, f2, h, **_hel(f1, f2, kw))
def husar(f1, f2, h=.165, **kw): return K.husar(f1, f2, h, **{**dict(farg=[(0, f1), (.5, f2), (1, mix(f2, '#ffffff', .7))]), **kw})
def rygg3(f): return [(0, f[0]), (.42, f[1]), (1, f[2])]
def slaghala(l, h, fg, **k): return {**stjart('haj', l, h, k.pop('djup', .62), farg=fg, op=k.pop('op', (1, .82)), ned=k.pop('ned', .72), n=9, stral='rgba(30,24,10,.3)', sw=1.6, **k), 'benig': True}      # ojämn stjärt: ryggraden går ut i den övre loben


def fjallfisk(f, h=.115, **kw):
    """palaeonisker: urtidens vanligaste småfiskar. Stort öga längst fram, lång mun, blanka fyrkantiga fjäll och ojämn stjärt som en haj. f = (rygg, sida, buk)"""
    fg = kw.pop('fenf', (f[0], f[1])); rt = kw.pop('ryggt', .54); ft = kw.pop('fj', .02)
    return bas(dict(L=800, nos=.45, topp=[(0, .02), (.04, h * .62), (.12, h * .86), (.3, h), (.52, h * .88), (.78, h * .46), (.94, h * .27), (1, h * .24)], buk=[(0, .03), (.05, h * .6), (.14, h * .84), (.34, h * .96), (.55, h * .82), (.8, h * .4), (.94, h * .24), (1, h * .22)], farg=rygg3(f), glans=.46,
        rygg=[fena(rt, rt + .16, [(0, .05), (.28, h * 1.05), (.6, h * .62), (1, .02)], lut=(.7, .9), farg=fg, op=(1, .75), framkant=(ljusare(f[1], .25), 5))], under=[fena(.66, .83, [(0, .04), (.28, h * .95), (.6, h * .5), (1, .018)], lut=(.7, .9), farg=fg, op=(1, .75), framkant=(ljusare(f[1], .25), 5))],
        stjart=slaghala(.27, .2, fg), brost=sidfena(.235, .62, .15, 24, .5, 'spets', farg=fg, op=(.95, .6)), buken=[sidfena(.46, .95, .11, 34, .55, 'spets', farg=fg, op=(.95, .6))], oga=(.062, -.24, .034, BRUN), gall=.215, gallbage=.1, mun=dict(l=.13, lut=.12), lager=[fjall(ft, .85, (.17, 1))]), kw)


def ganoid(f, h=.175, **kw):
    """skalfiskar (Lepidotes, Semionotus): höga, med tjocka blanka fjäll, liten mun och krosständer"""
    fg = kw.pop('fenf', (f[0], f[1])); ft = kw.pop('fj', .042)
    return bas(dict(L=800, nos=.62, topp=[(0, .0), (.05, h * .4), (.15, h * .76), (.32, h), (.52, h * .93), (.76, h * .54), (.92, h * .36), (1, h * .36)], buk=[(0, .035), (.05, h * .42), (.16, h * .72), (.36, h * .92), (.56, h * .82), (.78, h * .48), (.92, h * .35), (1, h * .35)], farg=rygg3(f), glans=.48,
        rygg=[fena(.46, .76, [(0, .06), (.15, h * .8), (.5, h * .6), (1, .03)], lut=(.6, .8), farg=fg, op=(1, .72), framkant=(ljusare(f[1], .3), 6))], under=[fena(.7, .84, [(0, .05), (.25, h * .7), (1, .02)], lut=(.6, .8), farg=fg, op=(1, .72))],
        stjart=stjart('konkav', .2, .16, .22, farg=fg, op=(1, .72), upp=1.08), brost=sidfena(.25, .6, .15, 22, .55, farg=fg, op=(.95, .6)), buken=[sidfena(.5, .95, .11, 36, .6, farg=fg, op=(.95, .6))], oga=(.12, -.3, .028, GULD), gall=.235, mun=dict(l=.034, lut=.2, lapp=(f[1], .013)), lager=[fjall(ft, 1, (.2, 1))]), kw)


def skiva(f, h=.34, **kw):
    """pyknodonter: runda och platta som en tallrik, brant panna, liten mun med pärlor till tänder"""
    fg = kw.pop('fenf', (f[0], f[1])); ft = kw.pop('fj', .05); tt = kw.pop('tand', 4); eg = kw.pop('mer', None); fh = kw.pop('fh', .13)
    def fram(b): x, y = NOSE + b.F.cap_rx * .7, b.F.cap_cy; q = b.F.L / 700; return ''.join(f'<rect x="{x-3*q-i*8*q:.0f}" y="{y+dy*q:.0f}" width="{7*q:.0f}" height="{9*q:.0f}" rx="{3*q:.0f}" fill="#fbf4e0" stroke="rgba(60,44,24,.5)" stroke-width="1.2"/>' for i in range(tt) for dy in (-9, 2)) + (eg(b) if eg else '')
    return bas(dict(L=690, nos=.9, topp=[(0, -.06), (.05, .0), (.13, h * .45), (.26, h * .82), (.42, h), (.6, h * .9), (.8, h * .46), (.94, .055), (1, .045)], buk=[(0, .12), (.05, .155), (.14, h * .66), (.3, h * .9), (.48, h), (.66, h * .82), (.82, h * .4), (.94, .055), (1, .045)], farg=rygg3(f), glans=.36,
        rygg=[fena(.42, .95, [(0, .05), (.14, fh), (.4, fh * .72), (.8, fh * .5), (1, .02)], lut=(.6, .9), farg=fg, op=(1, .8), n=30)], under=[fena(.52, .95, [(0, .05), (.16, fh * .95), (.4, fh * .66), (.8, fh * .46), (1, .02)], lut=(.6, .9), farg=fg, op=(1, .8), n=26)],
        stjart=stjart('gaffel', .24, .22, .42, farg=fg, op=(1, .8)), brost=sidfena(.3, .22, .14, 10, .7, farg=fg, op=(.85, .5)), buken=[sidfena(.42, .97, .07, 45, .6, farg=fg)], oga=(.17, -.18, .036, GULD), gall=.27, gallstyrka=.7, mun=dict(l=.03, lut=.4, w=2.6), fram=fram, lager=[fjall(ft, .7, (.24, 1))]), kw)


def sill(f=('#2e4a5a', '#8ea6ae', '#eef2ee'), h=.11, **kw):
    """små stimfiskar: de första riktiga benfiskarna"""
    fg = kw.pop('fenf', (f[0], ljusare(f[1], .3))); rt = kw.pop('ryggt', .45); ft = kw.pop('fj', .03)
    return bas(dict(L=820, nos=.6, topp=[(0, .0), (.05, h * .42), (.15, h * .78), (.34, h), (.55, h * .86), (.8, h * .42), (.95, .034), (1, .032)], buk=[(0, .026), (.05, h * .5), (.16, h * .86), (.36, h * 1.08), (.56, h * .92), (.8, h * .42), (.95, .034), (1, .032)], farg=rygg3(f), glans=.52,
        rygg=[fena(rt, rt + .14, [(0, .06), (.2, h * .95), (.6, h * .55), (1, .02)], lut=.6, farg=fg, op=(.85, .45))], under=[fena(.72, .86, [(0, .04), (.2, h * .6), (1, .015)], lut=.6, farg=fg, op=(.85, .45))],
        stjart=stjart('gaffel', .19, .16, .62, farg=fg, op=(.9, .5)), brost=sidfena(.24, .7, .13, 18, .4, 'spets', farg=fg, op=(.75, .35)), buken=[sidfena(.5, .96, .08, 40, .5, 'spets', farg=fg, op=(.75, .4))], oga=(.095, -.16, .032, SILVER), gall=.21, mun=dict(l=.05, lut=.5), lager=[fjall(ft, .6)]), kw)


def nabbfisk(f, h=.06, nos=.2, **kw):
    """långsmala rovfiskar med näbb (Saurichthys, Aspidorhynchus, bengäddor)"""
    fg = kw.pop('fenf', (f[0], f[1])); w = kw.pop('nw', .034); ned = kw.pop('ned', .92); td = kw.pop('tand', 14); eg = kw.pop('mer', None); rt = kw.pop('ryggt', .7); lut = kw.pop('nlut', 0); tl = kw.pop('tl', .013); ft = kw.pop('fj', .022)
    return bas(dict(L=860, nos=.7, topp=[(0, w * .75), (.05, h * .72), (.13, h * .92), (.35, h), (.65, h * .92), (.85, h * .58), (1, h * .42)], buk=[(0, w * .8), (.05, h * .7), (.13, h * .88), (.35, h * .96), (.65, h * .88), (.85, h * .54), (1, h * .4)], farg=rygg3(f), glans=.45,
        rygg=[fena(rt, rt + .12, [(0, .05), (.25, .1), (.6, .07), (1, .02)], lut=.6, farg=fg, op=(1, .7), framkant=(ljusare(f[1], .25), 4))], under=[fena(rt + .01, rt + .13, [(0, .05), (.25, .095), (.6, .065), (1, .02)], lut=.6, farg=fg, op=(1, .7), framkant=(ljusare(f[1], .25), 4))],
        stjart=stjart('gaffel', .15, .14, .5, farg=fg, op=(1, .7)), brost=sidfena(.2, .55, .1, 18, .5, farg=fg, op=(.9, .5)), buken=[sidfena(.52, .95, .08, 34, .5, farg=fg, op=(.9, .5))], oga=(.068, -.2, .019, GULD), gall=.16, mun=None, nasa=0, fram=flera(nabb(nos, w, (f[0], f[1], f[2]), ned, td, lut=lut, tl=tl), eg), lager=[fjall(ft, .8, (.13, 1))]), kw)


def jatte(f, h=.13, **kw):
    """pachykormider och andra stora snabbsimmare: långa skärformade bröstfenor och hög gaffelstjärt"""
    fg = kw.pop('fenf', (f[0], f[1])); bl = kw.pop('bl', .27); sh = kw.pop('sh', .25)
    return bas(dict(L=820, nos=.62, topp=[(0, .008), (.05, h * .46), (.15, h * .8), (.32, h), (.52, h * .86), (.78, h * .36), (.94, .026), (1, .024)], buk=[(0, .035), (.05, h * .5), (.15, h * .8), (.34, h * .98), (.54, h * .82), (.78, h * .34), (.94, .026), (1, .024)], farg=rygg3(f), glans=.42,
        rygg=[fena(.5, .64, [(0, .05), (.25, .14), (.55, .06), (1, .018)], lut=(.7, 1), farg=fg, op=(1, .88))], under=[fena(.64, .84, [(0, .05), (.2, .11), (.5, .04), (1, .012)], lut=(.7, 1), farg=fg, op=(1, .88))],
        stjart=stjart('mane', .23, sh, .76, farg=fg, op=(1, .9)), brost=sidfena(.27, .6, bl, 26, .26, 'spets', farg=fg, op=(1, .85), n=14), buken=[sidfena(.46, .95, .07, 34, .5, 'spets', farg=fg)], oga=(.085, -.18, .024, GULD), gall=.225, mun=dict(l=.115, lut=.1), lager=[fjall(.014, .3)]), kw)


def bulldogg(f, h=.115, **kw):
    """Xiphactinus och hans släktingar: uppåtriktad underkäke med huggtänder, ryggfenan långt bak, väldig gaffelstjärt"""
    fg = kw.pop('fenf', (f[0], f[1])); hugg = kw.pop('hugg', .034); eg = kw.pop('mer', None); ft = kw.pop('fj', .026)
    t = huggtander([(-.012, .008, .9), (-.034, .02, .55), (-.056, .03, .8), (-.08, .042, .5), (-.006, .03, -.95), (-.028, .038, -.6), (-.05, .05, -.85), (-.074, .058, -.5)], hugg)
    return bas(dict(L=840, nos=.72, topp=[(0, -.012), (.04, h * .3), (.13, h * .72), (.3, h), (.55, h * .9), (.8, h * .46), (.95, .036), (1, .034)], buk=[(0, .07), (.04, h * .72), (.14, h * .9), (.32, h), (.55, h * .84), (.8, h * .42), (.95, .035), (1, .034)], farg=rygg3(f), glans=.5,
        rygg=[fena(.66, .77, [(0, .05), (.22, .13), (.55, .06), (1, .02)], lut=.75, farg=fg, op=(1, .75))], under=[fena(.62, .89, [(0, .06), (.12, .13), (.35, .055), (1, .02)], lut=(.6, .9), farg=fg, op=(1, .75))],
        stjart=stjart('gaffel', .27, .23, .72, farg=fg, op=(1, .8)), brost=sidfena(.215, .72, .2, 40, .3, 'spets', farg=fg, op=(1, .8), framkant=(ljusare(f[1], .3), 6)), buken=[sidfena(.52, .96, .09, 36, .45, 'spets', farg=fg)], oga=(.1, -.2, .029, ('#f0e6b0', '#b89a3c', '#3c2e0c')), gall=.2, mun=dict(l=.1, lut=.52, ned=-.012, w=4), egna=flera(t, eg) if hugg else eg, lager=[fjall(ft, .5)]), kw)


def sabel(f, h=.085, hugg=.05, **kw):
    """Enchodus med släktingar: smala laxlika rovfiskar med sabeltänder längst fram"""
    fg = kw.pop('fenf', (f[0], ljusare(f[1], .15))); eg = kw.pop('mer', None)
    t = huggtander([(-.02, -.004, 1), (-.06, .014, .42), (-.085, .02, .34), (-.004, .03, -.8), (-.04, .036, -.45), (-.065, .042, -.4)], hugg)
    return bas(dict(L=850, nos=.72, topp=[(0, .004), (.05, h * .5), (.13, h * .8), (.3, h), (.55, h * .82), (.82, h * .42), (.95, .03), (1, .028)], buk=[(0, .038), (.05, h * .62), (.13, h * .8), (.32, h * .92), (.56, h * .76), (.82, h * .4), (.95, .03), (1, .028)], farg=rygg3(f), glans=.5,
        rygg=[fena(.36, .53, [(0, .07), (.2, .125), (.6, .07), (1, .02)], lut=.55, farg=fg, op=(.95, .55)), fena(.76, .8, [(0, .02), (.6, .034), (1, .01)], lut=.9, farg=fg, n=5)], under=[fena(.68, .84, [(0, .05), (.2, .075), (1, .015)], lut=.6, farg=fg, op=(.95, .55))],
        stjart=stjart('gaffel', .2, .16, .66, farg=fg, op=(.95, .6)), brost=sidfena(.22, .6, .14, 22, .4, 'spets', farg=fg, op=(.9, .5)), buken=[sidfena(.46, .95, .1, 36, .45, 'spets', farg=fg, op=(.9, .5))], oga=(.1, -.3, .027, ('#fff0b8', '#c8a030', '#4a3408')), gall=.2, mun=dict(l=.125, lut=.24, w=3.8), fram=flera(t, eg), lager=[fjall(.018, .28), langs(0, .004, ljusare(f[1], .4), .5, (.2, .98), 4, smal=0)]), kw)


def kvast(f, h=.15, **kw):
    """kvastfeningar: köttiga lober med solfjädrar, och en trekluven stjärt med en liten tofs. tofs = stjärttofsens längd"""
    fg = kw.pop('fenf', (f[0], f[1])); lf = (f[0], mix(f[0], f[1], .55)); tofs = kw.pop('tofs', .1); ft = kw.pop('fj', .034); sh = kw.pop('sh', .2); eb = kw.pop('mer_bak', None); eg = kw.pop('mer', None); fk = kw.pop('fk', {})
    def bak(b):
        s = eb(b) if eb else ''; x, y = b.F.pos(1, 0); L = b.F.L
        q = vid(b, NOSE - .985 * L, y); s += b.en(sidfena(q[0], q[1], .16 + tofs, 0, .42, 'rund', farg=fg, op=(1, .7), n=13, rot=.02)) if tofs else ''
        return s + lob(b, .665, -.86, .19, -48, .032, lf, fg, .62) + lob(b, .7, .86, .18, 50, .03, lf, fg, .62)
    fram = lober((.27, .5, .24, 30, .034, lf, fg, .6, .9), (.47, .9, .2, 44, .032, lf, fg, .6, .9))
    return bas(dict(L=780, nos=.5, topp=[(0, .012), (.05, h * .5), (.14, h * .82), (.32, h), (.55, h * .94), (.78, h * .66), (.93, h * .42), (1, h * .3)], buk=[(0, .05), (.05, h * .58), (.15, h * .84), (.35, h), (.56, h * .9), (.78, h * .62), (.93, h * .4), (1, h * .3)], farg=rygg3(f), glans=.26,
        rygg=[fena(.36, .5, [(0, .08), (.35, .17), (.8, .13), (1, .05)], lut=(.35, .9), farg=fg, op=(1, .75), n=9, sw=3.4, **fk), fena(.76, .99, [(0, .04), (.35, sh * .62), (.8, sh * .7), (1, sh * .5)], lut=(.8, 1.1), farg=fg, op=(1, .75), n=15, sw=3, **fk)], under=[fena(.76, .99, [(0, .04), (.35, sh * .6), (.8, sh * .68), (1, sh * .5)], lut=(.8, 1.1), farg=fg, op=(1, .75), n=15, sw=3, **fk)],
        stjart=stjart('rund', .1, h * .5, farg=fg, op=(1, .8)), bak=bak, fram=flera(fram, eg), brost=None, oga=(.11, -.32, .028, GULD), gall=.255, gallbage=.12, mun=dict(l=.1, lut=.22, w=3.8), lager=[fjall(ft, .8)]), kw)


def lungfisk(f, h=.095, **kw):
    """lungfiskar: långa, med smala bladfenor och en fena som löper ihop med stjärten"""
    fg = kw.pop('fenf', (f[0], f[1])); lf = (f[0], f[1]); rt = kw.pop('ryggt', .5); fh = kw.pop('fh', .085); ft = kw.pop('fj', .045); eg = kw.pop('mer', None); bl = kw.pop('bl', .25)
    return bas(dict(L=880, nos=.52, topp=[(0, .008), (.05, h * .55), (.14, h * .84), (.35, h), (.6, h * .82), (.85, h * .36), (1, .012)], buk=[(0, .034), (.05, h * .6), (.15, h * .88), (.38, h), (.62, h * .78), (.86, h * .34), (1, .012)], farg=rygg3(f), glans=.3,
        rygg=[fena(rt, .995, [(0, .02), (.25, fh * .8), (.55, fh), (.82, fh * .8), (1, .02)], lut=(.6, .8), farg=fg, op=(1, .72), monster=True, mop=.45)], under=[fena(.68, .995, [(0, .015), (.3, fh * .75), (.6, fh * .9), (.85, fh * .7), (1, .02)], lut=(.6, .8), farg=fg, op=(1, .72), monster=True, mop=.45)], stjart=stjart('spets', .1, .02, farg=fg, op=(1, .72)),
        fram=flera(lober((.23, .55, bl, 26, .017, lf, fg, .72, .42, 'spets'), (.6, .9, bl * .82, 34, .016, lf, fg, .72, .42, 'spets')), eg), brost=None, oga=(.085, -.42, .017, GULD), gall=.2, mun=dict(l=.055, lut=.28, w=3.6, lapp=(f[1], .012)), lager=[fjall(ft, .85)]), kw)


def lobfisk(f, h=.095, **kw):
    """de rovfiskar som blev landdjur: små ögon långt fram, bred mun, köttiga fenor och två ryggfenor långt bak. svans = 'haj' eller 'tre' (treudd)"""
    fg = kw.pop('fenf', (f[0], f[1])); lf = (f[0], mix(f[0], f[1], .5)); sv = kw.pop('svans', 'haj'); ft = kw.pop('fj', .034); td = kw.pop('tand', 0); eg = kw.pop('mer', None); r1, r2 = kw.pop('ryggt', (.53, .72)); mb = kw.pop('mer_bak', None)
    def bak(b):
        L = b.F.L; x, y = b.F.pos(1, 0); s = lob(b, r1, -.85, .17, -52, .022, lf, fg, .7) + lob(b, r2, -.85, .17, -46, .022, lf, fg, .7) + lob(b, r2 + .01, .85, .17, 48, .022, lf, fg, .7) if r1 else ''
        if sv == 'tre': q = vid(b, NOSE - .985 * L, y); s += b.en(sidfena(q[0], q[1], .24, 0, .34, 'spets', farg=fg, op=(1, .75), n=9, rot=.016))
        return s + (mb(b) if mb else '')
    return bas(dict(L=850, nos=.5, topp=[(0, .012), (.05, h * .5), (.15, h * .8), (.34, h), (.58, h * .92), (.82, h * .56), (1, h * .3)], buk=[(0, .03), (.05, h * .56), (.15, h * .84), (.36, h * .98), (.6, h * .86), (.82, h * .5), (1, h * .28)], farg=rygg3(f), glans=.38,
        rygg=[fena(.84, 1, [(0, .015), (.5, .08), (1, .12)], lut=(.9, 1.2), farg=fg, op=(1, .75))] if sv == 'tre' else [], under=[fena(.84, 1, [(0, .015), (.5, .08), (1, .12)], lut=(.9, 1.2), farg=fg, op=(1, .75))] if sv == 'tre' else [], stjart=slaghala(.24, .19, fg) if sv == 'haj' else stjart('spets', .1, .06, farg=fg, op=(1, .75)),
        bak=bak, fram=flera(lober((.25, .55, .19, 26, .028, lf, fg, .6, .9), (.57, .9, .15, 38, .023, lf, fg, .62, .9)), eg), brost=None, oga=(.075, -.42, .018, GULD), gall=.225, mun=dict(l=.12, lut=.14, w=4), egna=(lambda b: tander([(NOSE + b.F.cap_rx * .5 - i * .1 * b.F.L / td, b.F.cap_cy + 3 + i * .1 * b.F.L / td * .14) for i in range(td)], 13, w=.5)) if td else None, lager=[fjall(ft, .85)]), kw)


def _platlinjer(L, farg, w=.0032, op=.7): return [q for p in L for q in (linje([(t + .004, v + .035) for t, v in p], w * 1.2, '#fff6dc', .35, 4), linje(p, w, farg, op, 4))]


def pansar(f, h=.175, sk=.42, **kw):
    """pansarhajar (Dunkleosteus, Coccosteus): huvud och bröst i tjocka benplåtar, käkar som blad av ben, och en naken hajsvans. f = (rygg, sida, buk), plat = plåtarnas färger, blad = käkbladens storlek"""
    fg = kw.pop('fenf', (f[0], f[1])); pl = kw.pop('plat', (morkare(f[0], .1), f[1], f[2])); bl = kw.pop('blad', 1.0); eg = kw.pop('mer', None); lf = morkare(pl[0], .45); kn = kw.pop('knottra', (.02, .0042)); rt = kw.pop('ryggt', .5); no = kw.pop('nabb', None); sh = kw.pop('sh', .2); br = kw.pop('bred', 1.0)
    def egna(b):
        F = b.F; L = F.L; x, y = NOSE + F.cap_rx * .8, F.cap_cy + .02 * L; k = bl * L; s = ''
        if bl: s = f'<path d="M {x+10:.0f} {y-.004*k:.0f} L {x-.1*k:.0f} {y+.004*k:.0f} Q {x-.085*k:.0f} {y+.05*k:.0f} {x-.045*k:.0f} {y+.052*k:.0f} L {x+10:.0f} {y+.05*k:.0f} Z" fill="#1a0c0a"/>'
        if bl: s += f'<path d="M {x+4:.0f} {y-.03*k:.0f} L {x+3:.0f} {y+.034*k:.0f} L {x-.018*k:.0f} {y+.01*k:.0f} L {x-.034*k:.0f} {y+.03*k:.0f} L {x-.048*k:.0f} {y+.008*k:.0f} L {x-.1*k:.0f} {y+.006*k:.0f} L {x-.104*k:.0f} {y-.012*k:.0f} Z" fill="{lin(b, 0, y-.03*k, 0, y+.03*k, [(0, "#cdbf9a"), (.6, "#f4ecd2"), (1, "#d8c8a0")])}" stroke="rgba(40,26,14,.6)" stroke-width="2"/><path d="M {x-.002*k:.0f} {y+.078*k:.0f} L {x-.008*k:.0f} {y+.014*k:.0f} L {x-.028*k:.0f} {y+.04*k:.0f} L {x-.1*k:.0f} {y+.05*k:.0f} L {x-.1*k:.0f} {y+.074*k:.0f} Z" fill="{lin(b, 0, y+.014*k, 0, y+.08*k, [(0, "#f4ecd2"), (1, "#b8a680")])}" stroke="rgba(40,26,14,.6)" stroke-width="2"/>'
        return s + (eg(b) if eg else '')
    def ring(b):      # benringen runt ögat
        x, y = b.F.pos(*b.p['oga'][:2]); r = b.p['oga'][2] * b.F.L; return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*1.5:.1f}" fill="{rad(b, x, y, r*1.5, [(0, morkare(pl[1], .5)), (.72, morkare(pl[1], .25)), (.8, ljusare(pl[1], .3)), (1, pl[1])])}"/>'
    plv = [[(sk * .47, -1.1), (sk * .5, -.5), (sk * .43, -.1)], [(sk * .43, -.1), (sk * .55, .25), (sk * .52, 1.1)], [(sk * .5, -.5), (sk * .75, -.42), (sk * 1.01, -.5)], [(sk * .55, .25), (sk * .8, .3), (sk * .98, .22)], [(0, -.5), (sk * .16, -.55), (sk * .3, -.35), (sk * .43, -.1)], [(sk * .2, .62), (sk * .35, .45), (sk * .53, .5)], [(sk * .72, -1.1), (sk * .75, -.42)]]
    lag = [framfor(sk, pl[1], 1, .05), yta(lambda T, V, d: (1 - trappa(sk - .01, sk + .01, T + .05 * np.clip(V, -1.3, 1.3) ** 2)) * trappa(-.1, -.9, V), pl[0], .85), yta(lambda T, V, d: (1 - trappa(sk - .01, sk + .01, T + .05 * np.clip(V, -1.3, 1.3) ** 2)) * trappa(.35, .95, V), pl[2], .8), moln(.05, pl[0], .5, .35, t=(0, sk))]
    if kn: lag += [prickar(kn[0], kn[1], ljusare(pl[1], .35), (0, sk - .015), (-.95, .95), .55, kant=(morkare(pl[1], .4), .0015), mjuk=3)]
    lag += _platlinjer(plv, lf) + [yta(lambda T, V, d: np.exp(-((T - sk + .05 * np.clip(V, -1.3, 1.3) ** 2) / .008) ** 2), lf, .8), yta(lambda T, V, d: np.exp(-((T - sk - .02 + .05 * np.clip(V, -1.3, 1.3) ** 2) / .016) ** 2), lf, .45)] + kw.pop('mer_lager', [])
    return bas(dict(L=800, nos=.42, topp=[(0, .04 * br), (.04, h * .56), (.12, h * .82), (sk * .62, h), (sk, h * .95), (sk + .05, h * .84), (.72, h * .46), (.92, h * .17), (1, h * .13)], buk=[(0, .06 * br), (.04, h * .56), (.12, h * .74), (sk * .6, h * .82), (sk, h * .78), (sk + .06, h * .68), (.72, h * .38), (.92, h * .15), (1, h * .12)], farg=rygg3(f), glans=.34,
        rygg=[fena(rt, rt + .17, [(0, .03), (.3, .11), (.7, .1), (1, .03)], lut=(.5, .8), farg=fg, op=(1, .88), stral='rgba(0,0,0,.12)')], under=[fena(.72, .82, [(0, .03), (.4, .06), (1, .02)], lut=.7, farg=fg, op=(1, .88), stral='rgba(0,0,0,.12)')], stjart=stjart('haj', .27, sh, .62, farg=fg, op=(1, .92), stral='rgba(0,0,0,.12)', ned=.45),
        brost=sidfena(sk + .02, .5, .16, 28, .6, farg=fg, op=(1, .88), stral='rgba(0,0,0,.14)', rot=.045), buken=[sidfena(.62, .95, .08, 36, .6, farg=fg, op=(1, .88), stral='rgba(0,0,0,.14)')], oga=(.1, -.32, .03, ('#e8c078', '#a86a28', '#2a1406')), overst=None, gall=0, mun=None if bl else dict(l=.05, lut=.2), nasa=0, egna=flera(egna, ring), fram=no, lager=lag), kw)


def ladfisk(f, **kw):
    """antiarker (Bothriolepis): en låda av ben med leddade armar, ögonen tätt uppe på huvudet, och en mjuk stjärt som sticker ut bak"""
    pl = kw.pop('plat', f); arm = kw.pop('arm', .3); lf = morkare(pl[0], .45); fg = kw.pop('fenf', (f[0], f[1])); h = kw.pop('h', .17); sk = kw.pop('sk', .5)
    def armen(b):
        L = b.F.L; x, y = b.F.pos(sk * .52, .5); a1, a2 = math.radians(28), math.radians(10); l1, l2 = arm * .5 * L, arm * .62 * L; m = (x - math.cos(a1) * l1, y + math.sin(a1) * l1); e = (m[0] - math.cos(a2) * l2, m[1] + math.sin(a2) * l2); w = .03 * L; b.extra_pts += [e, (m[0], m[1] + w)]
        d1 = f'M {x+8:.0f} {y-w*.7:.0f} Q {x-l1*.5:.0f} {y+l1*.12:.0f} {m[0]:.0f} {m[1]-w*.75:.0f} Q {m[0]-w*.8:.0f} {m[1]:.0f} {m[0]+4:.0f} {m[1]+w*.75:.0f} Q {x-l1*.4:.0f} {y+l1*.55:.0f} {x-2:.0f} {y+w:.0f} Z'; d2 = f'M {m[0]+4:.0f} {m[1]-w*.6:.0f} Q {m[0]-l2*.5:.0f} {m[1]-w*.2:.0f} {e[0]:.0f} {e[1]:.0f} Q {m[0]-l2*.5:.0f} {m[1]+w*1.1:.0f} {m[0]+2:.0f} {m[1]+w*.6:.0f} Z'
        g = lin(b, 0, y - w, 0, e[1] + w, [(0, ljusare(pl[1], .15)), (.6, pl[1]), (1, morkare(pl[0], .1))]); return ''.join(f'<path d="{d}" fill="{g}" stroke="{lf}" stroke-width="2.4"/>' for d in (d2, d1)) + ''.join(spro(b, m[0] - math.cos(a2) * l2 * q, m[1] + math.sin(a2) * l2 * q - 3, 150, 11, 7, pl[2], pl[2]) for q in (.3, .48, .66, .82))
    plv = [[(sk * .42, -1.1), (sk * .46, -.2), (sk * .42, .5), (sk * .44, 1.1)], [(sk * .46, -.2), (sk * .75, -.28), (sk * 1.0, -.2)], [(sk * .43, .42), (sk * .75, .46), (sk, .4)], [(sk * .74, -1.1), (sk * .75, -.28)], [(0, .2), (sk * .2, .25), (sk * .43, .35)]]
    lag = [framfor(sk, pl[1], 1, .02), yta(lambda T, V, d: (1 - trappa(sk - .01, sk + .01, T)) * trappa(0, -.95, V), pl[0], .8), yta(lambda T, V, d: (1 - trappa(sk - .01, sk + .01, T)) * trappa(.35, .95, V), pl[2], .85), prickar(.017, .0045, ljusare(pl[1], .35), (0, sk - .01), (-.95, .95), .6, kant=(morkare(pl[1], .45), .0015), mjuk=3)] + _platlinjer(plv, lf) + [yta(lambda T, V, d: np.exp(-((T - sk) / .01) ** 2), lf, .85), fjall(.03, .7, (sk + .02, 1))] + kw.pop('mer_lager', [])
    return bas(dict(L=780, nos=.42, topp=[(0, .03), (.05, h * .6), (.16, h * .86), (sk * .62, h * 1.06), (sk * .98, h * .84), (sk + .04, h * .55), (.75, h * .4), (.94, .034), (1, .03)], buk=[(0, .06), (.04, h * .56), (.12, h * .68), (sk * .9, h * .7), (sk + .03, h * .5), (.75, h * .34), (.94, .03), (1, .028)], farg=rygg3(f), glans=.3,
        rygg=[fena(sk + .1, sk + .26, [(0, .04), (.3, .12), (.7, .09), (1, .03)], lut=.6, farg=fg, op=(1, .8))], under=[], stjart=slaghala(.26, .17, fg, ned=.45), brost=None, buken=[], fram=armen, oga=(.105, -.74, .02, ('#e8c078', '#a86a28', '#2a1406')), gall=0, mun=dict(l=.03, lut=.4, ned=.012), nasa=1, lager=lag), kw)


def hjalm(f, **kw):
    """käklösa pansarfiskar med hästskoformat huvud (Cephalaspis): hjälm med bakåtriktade horn, ögonen tätt uppe på hjässan. horn = hornens längd"""
    pl = kw.pop('plat', f); ho = kw.pop('horn', .24); eg = kw.pop('mer', None); nh = kw.pop('noshorn', 0); lf = morkare(pl[0], .4); fg = kw.pop('fenf', (f[0], f[1])); sk = kw.pop('sk', .3); h = kw.pop('h', .12)
    def fram(b):
        x, y = b.F.pos(sk * .8, .66); s = b.en(sidfena(sk + .04, .5, .12, 8, .8, farg=fg, op=(1, .8), rot=.03)); s += spro(b, x, y, 196, ho * b.F.L, .07 * b.F.L, pl[1], pl[2], -22, .6)
        if nh: x, y = NOSE - .01 * b.F.L, b.F.cap_cy + .01 * b.F.L; s += spro(b, x, y, 4, nh * b.F.L, .035 * b.F.L, pl[1], pl[2], 4, .6)
        return s + (eg(b) if eg else '')
    lag = [framfor(sk, pl[1], 1, .05), yta(lambda T, V, d: (1 - trappa(sk - .01, sk + .01, T + .05 * np.clip(V, -1.3, 1.3) ** 2)) * trappa(0, -.9, V), pl[0], .8), prickar(.016, .004, ljusare(pl[1], .4), (0, sk - .02), (-.95, .95), .6, kant=(morkare(pl[1], .4), .0014), mjuk=3), flack(sk * .55, .12, .055, .016, morkare(pl[1], .25), .7, 6), yta(lambda T, V, d: np.exp(-((T - sk + .05 * np.clip(V, -1.3, 1.3) ** 2) / .008) ** 2), lf, .85), band(sk + .07, .003, lf, .0), fjall(.055, .95, (sk + .01, 1))] + kw.pop('mer_lager', [])
    return bas(dict(L=800, nos=.4, topp=[(0, .016), (.04, h * .56), (.13, h * .96), (sk * .8, h * 1.12), (sk + .05, h * .96), (.6, h * .66), (.85, h * .34), (1, h * .2)], buk=[(0, .035), (.04, h * .42), (.12, h * .5), (sk, h * .54), (sk + .1, h * .56), (.62, h * .46), (.86, h * .26), (1, h * .18)], farg=rygg3(f), glans=.26,
        rygg=[fena(.62, .76, [(0, .03), (.35, .1), (.75, .08), (1, .02)], lut=.7, farg=fg, op=(1, .8))], under=[], stjart=slaghala(.25, .16, fg, ned=.4), brost=None, buken=[], fram=fram, oga=(.13, -.76, .021, ('#e8c078', '#a86a28', '#2a1406')), gall=0, mun=None, nasa=0, lager=lag), kw)


def skoldfisk(f, h=.125, **kw):
    """pteraspider: torpeder i släta sköldar med näbb framåt och tagg på ryggen, och en stjärt med stor nedre lob. ros = näbbens längd"""
    pl = kw.pop('plat', f); ro = kw.pop('ros', .16); tg = kw.pop('tagg', .15); lf = morkare(pl[0], .4); fg = kw.pop('fenf', (f[0], f[1])); sk = kw.pop('sk', .46); eg = kw.pop('mer', None); ho = kw.pop('sidhorn', .1)
    fram = lambda b: (nabb(ro, .05, (pl[0], pl[1], pl[2]), 0)(b) if ro else '') + (tagg(b, sk * .97, .28, ho, 176, .03, (pl[0], pl[2]), -10) if ho else '') + (eg(b) if eg else '')
    lag = [framfor(sk, pl[1], 1, .03), yta(lambda T, V, d: (1 - trappa(sk - .01, sk + .01, T)) * trappa(-.05, -.95, V), pl[0], .85), yta(lambda T, V, d: (1 - trappa(sk - .01, sk + .01, T)) * trappa(.3, .95, V), pl[2], .85), lambda d: [linje([(t, -1.15), (t + .015, 0), (t, 1.15)], .0012, lf, .28, 3)(d) for t in np.linspace(.03, sk - .02, 15)] and None] + _platlinjer([[(0, .24), (sk * .4, .3), (sk, .22)], [(sk * .3, -1.1), (sk * .33, -.3), (sk * .3, .28)], [(sk * .33, -.3), (sk * .7, -.36), (sk, -.3)]], lf) + [yta(lambda T, V, d: np.exp(-((T - sk + .03 * np.clip(V, -1.3, 1.3) ** 2) / .009) ** 2), lf, .85), fjall(.034, .95, (sk + .01, 1))] + kw.pop('mer_lager', [])
    return bas(dict(L=790, nos=.62, topp=[(0, .025), (.06, h * .6), (.18, h * .92), (sk * .75, h), (sk, h * .88), (.72, h * .52), (.92, h * .28), (1, h * .24)], buk=[(0, .035), (.06, h * .62), (.18, h * .92), (sk * .75, h * .94), (sk, h * .8), (.72, h * .46), (.92, h * .26), (1, h * .24)], farg=rygg3(f), glans=.36,
        rygg=[], under=[], bak=taggar((sk * .9, -.9, tg, 140, .035, (pl[0], pl[2]), -18)) if tg else None, stjart=stjart('gaffel', .24, .16, .5, farg=fg, op=(1, .8), upp=.55, ned=1.15), brost=None, buken=[], fram=fram, oga=(.115, -.12, .018, SVART), gall=0, mun=dict(l=.03, lut=.3, ned=.03), nasa=0, lager=lag), kw)


def taggfisk(f, h=.095, **kw):
    """akantodier, 'tagghajar': små fjäll, stora ögon och en vass tagg framför varje fena. mellan = antal extra taggpar under buken"""
    fg = kw.pop('fenf', (mix(f[0], f[1], .4), ljusare(f[1], .2))); ml = kw.pop('mellan', 3); tf = kw.pop('taggf', ('#4a3c28', '#e8dcb8')); tl = kw.pop('tl', 1.0); eg = kw.pop('mer', None); r1 = kw.pop('ryggt', (.36, .68)); tw = kw.pop('tw', .018)
    def fena_(t, h_, **k): return fena(t, t + .13, [(0, h_), (.3, h_ * .82), (.7, h_ * .34), (1, .012)], lut=(.55, .7), farg=fg, op=(1, .72), stral='rgba(0,0,0,.1)', **k)
    def bak(b): return ''.join(tagg(b, t, -.9, .15 * tl, 121, tw, tf, 8) for t in r1 if t) + tagg(b, .71, .9, .13 * tl, 239, tw, tf, -8)
    def fram(b): return tagg(b, .24, .66, .17 * tl, 214, tw * 1.2, tf, -10) + tagg(b, .54, .92, .12 * tl, 226, tw, tf, -8) + ''.join(tagg(b, .3 + .22 * (i + .5) / ml, .95, .045 * tl, 232, tw * .8, tf, -6) for i in range(ml)) + (eg(b) if eg else '')
    return bas(dict(L=820, nos=.42, topp=[(0, .016), (.04, h * .6), (.13, h * .86), (.32, h), (.55, h * .86), (.8, h * .44), (.94, h * .26), (1, h * .22)], buk=[(0, .034), (.05, h * .62), (.15, h * .88), (.36, h), (.58, h * .84), (.8, h * .42), (.94, h * .25), (1, h * .22)], farg=rygg3(f), glans=.42,
        rygg=[fena_(t, .13 * tl) for t in r1 if t], under=[fena_(.71, .11 * tl)], stjart=stjart('haj', .27, .2, .6, farg=fg, op=(1, .85), stral='rgba(0,0,0,.1)', ned=.62), brost=sidfena(.245, .66, .13, 30, .6, 'spets', farg=fg, op=(1, .7), stral='rgba(0,0,0,.1)'), buken=[sidfena(.545, .92, .09, 40, .6, 'spets', farg=fg, op=(1, .7), stral='rgba(0,0,0,.1)')], bak=bak, fram=fram,
        oga=(.062, -.26, .032, ('#f0e0a0', '#a8842c', '#2a1e08')), gall=.21, gallbage=.1, mun=dict(l=.1, lut=.14), lager=[fjall(.011, .6, (.14, 1))]), kw)


def urhaj(f, h=.1, tagg_=True, **kw):
    """hybodonter, ktenakanter och andra urtidshajar: tagg framför varje ryggfena. taggf = färg, tl = taggens längd"""
    fg = kw.pop('fenf', (f[0], mix(f[0], f[1], .6))); tf = kw.pop('taggf', ('#3e3426', '#d8ccb0')); tl = kw.pop('tl', .13); eg = kw.pop('mer', None); mb = kw.pop('mer_bak', None); f1 = kw.pop('fena1', (.31, .47, .13)); f2 = kw.pop('fena2', (.66, .79, .1)); hk = kw.pop('horn', 0)
    def bak(b): return (tagg(b, f1[0] - .012, -.86, tl, 118, .024, tf, 16) + (tagg(b, f2[0] - .01, -.86, tl * .85, 120, .022, tf, 16) if f2 else '') if tagg_ else '') + (mb(b) if mb else '')
    q = haj(f[0], f[1], h, bak=bak, mer=eg, farg=rygg3(f), rygg=[fena(f1[0], f1[1], [(0, f1[2] * .7), (.25, f1[2]), (.55, f1[2] * .62), (1, .012)], lut=(.5, 1), farg=fg, op=(1, .97), stral='rgba(0,0,0,0)', n=18)] + ([fena(f2[0], f2[1], [(0, f2[2] * .7), (.25, f2[2]), (.55, f2[2] * .6), (1, .012)], lut=(.5, 1), farg=fg, op=(1, .97), stral='rgba(0,0,0,0)', n=16)] if f2 else []), nos=.5)
    if hk: q['fram'] = lambda b: ''.join(tagg(b, .1 + i * .045, -.78 - .06 * i, hk, 100 + 12 * i, .022, tf, 40) for i in range(2))
    return bas(q, kw)


def chimar(f, h=.12, **kw):
    """havsmusliknande broskfiskar: stort huvud, tagg på ryggen, vingar till bröstfenor och piskstjärt"""
    fg = kw.pop('fenf', (f[0], f[1])); eg = kw.pop('mer', None); tl = kw.pop('tl', .22); sv = kw.pop('svans', .3); bl = kw.pop('bl', .3)
    def bak(b): x, y = b.F.pos(1, 0); return spro(b, x + 12, y, 180, sv * b.F.L, 13, f[0], f[1], 8, .4) + (tagg(b, .235, -.86, tl, 116, .02, ('#4a4030', '#e0d4b4'), 12) if tl else '')
    return bas(dict(L=780, nos=.5, topp=[(0, .03), (.05, h * .7), (.13, h * .98), (.24, h * 1.08), (.42, h * .84), (.7, h * .36), (.93, .016), (1, .009)], buk=[(0, .05), (.05, h * .66), (.14, h * .86), (.28, h * .9), (.46, h * .66), (.72, h * .28), (.93, .014), (1, .009)], farg=rygg3(f), glans=.42,
        rygg=[fena(.23, .4, [(0, .19), (.2, .17), (.55, .08), (1, .012)], lut=(.45, .8), farg=fg, op=(1, .85), n=14), fena(.42, .84, [(0, .025), (.3, .055), (.8, .05), (1, .012)], lut=.5, farg=fg, op=(1, .85)), fena(.84, 1, [(0, .012), (.4, .05), (1, .014)], lut=1, farg=fg)], under=[fena(.8, 1, [(0, .01), (.5, .042), (1, .012)], lut=1, farg=fg)], stjart=None, bak=bak,
        brost=sidfena(.265, .5, bl, 30, .5, 'spets', farg=fg, op=(1, .82), rot=.05, n=16), buken=[sidfena(.52, .92, .13, 36, .6, farg=fg, op=(1, .85))], oga=(.115, -.3, .038, ('#d8f0d0', '#4a9a7a', '#0c2a1c')), gall=.225, gallstyrka=.5, mun=dict(l=.05, lut=.5, ned=.03), fram=eg, lager=[linje([(.2, -.2), (.35, -.3), (.6, -.1), (.95, 0)], .002, morkare(f[0], .4), .6, 3), linje([(.03, .1), (.09, .3), (.17, .1), (.2, -.2)], .002, morkare(f[0], .4), .5, 3)], ljus=dict(metall=.2, m1=10, m2=50)), kw)


def stor(f, h=.09, ros=.09, **kw):
    """störar och skedstörar: rader av benplåtar, skäggtömmar och hajstjärt. rader = sköldrader, ros = nosens längd, sked = nosen är platt och bred"""
    fg = kw.pop('fenf', (f[0], f[1])); rd = kw.pop('skoldar', 1); eg = kw.pop('mer', None); sked = kw.pop('sked', 0)
    def fram(b):
        F = b.F; L = F.L; s = nabb(ros, .036 if not sked else .03, (f[0], f[1], f[2]), 0, lut=-.12 if not sked else .0)(b) if ros and not sked else ''
        if sked:
            x, y = NOSE - .02 * L, F.cap_cy - .004 * L; l, k = ros * L, sked * L; b.extra_pts += [(x + l, y - k), (x + l, y + k)]; d = f'M {x:.0f} {y-k*.6:.0f} C {x+l*.35:.0f} {y-k*.5:.0f} {x+l*.5:.0f} {y-k*1.05:.0f} {x+l*.78:.0f} {y-k:.0f} Q {x+l:.0f} {y-k*.8:.0f} {x+l:.0f} {y:.0f} Q {x+l:.0f} {y+k*.6:.0f} {x+l*.78:.0f} {y+k*.7:.0f} C {x+l*.5:.0f} {y+k*.7:.0f} {x+l*.35:.0f} {y+k*.4:.0f} {x:.0f} {y+k*.6:.0f} Z'
            s += f'<path d="{d}" fill="{lin(b, 0, y-k, 0, y+k, [(0, f[0]), (.55, f[1]), (1, f[2])])}" stroke="rgba(20,16,8,.3)" stroke-width="1.6"/><path d="M {x:.0f} {y-k*.1:.0f} L {x+l*.9:.0f} {y-k*.15:.0f}" stroke="{ljusare(f[1], .4)}" stroke-width="4" opacity=".6"/>'
        elif ros: x, y = NOSE + ros * L * .45, F.cap_cy + 9; s += ''.join(spro(b, x - i * 9, y, 262 + i * 5, .05 * L, 5, f[1], f[2], 20) for i in range(3))
        return s + (eg(b) if eg else '')
    def egna(b):
        s = ''
        for v, n, k in ((-.92, 13, 1.25), (-.1, 24, .8), (.8, 11, .9)) if rd else ():
            for i in range(n):
                t = lerp(.22, .95, i / (n - 1)); x, y = b.F.pos(t, v); q = b.F.L * .014 * k * (1 - .45 * t); s += f'<path d="M {x+q*1.1:.1f} {y:.1f} L {x:.1f} {y-q:.1f} L {x-q*1.4:.1f} {y:.1f} L {x:.1f} {y+q:.1f} Z" fill="{ljusare(f[1], .35)}" stroke="{morkare(f[0], .35)}" stroke-width="1.6"/><path d="M {x+q*.8:.1f} {y-q*.1:.1f} L {x-q:.1f} {y-q*.1:.1f}" stroke="#fff" stroke-width="1.6" opacity=".5"/>'
        return s
    return bas(dict(L=850, nos=.6, topp=[(0, .02), (.06, h * .6), (.17, h * .86), (.34, h), (.6, h * .76), (.86, h * .36), (1, h * .22)], buk=[(0, .036), (.06, h * .62), (.18, h * .84), (.36, h * .9), (.62, h * .7), (.86, h * .32), (1, h * .2)], farg=rygg3(f), glans=.3,
        rygg=[fena(.72, .84, [(0, .04), (.25, .1), (.6, .06), (1, .02)], lut=.8, farg=fg, op=(1, .82))], under=[fena(.78, .87, [(0, .03), (.3, .075), (1, .015)], lut=.8, farg=fg, op=(1, .82))], stjart=slaghala(.26, .19, fg, ned=.6), brost=sidfena(.22, .75, .15, 24, .55, farg=fg, op=(1, .75)), buken=[sidfena(.62, .95, .09, 34, .6, farg=fg, op=(1, .75))], oga=(.1, -.3, .016, GULD), gall=.225, mun=dict(l=.03, lut=.6, ned=.034, bak=.05), nasa=1, egna=egna, fram=fram, lager=[]), kw)


def bagfena(f, h=.1, **kw):
    """bågfenor: kraftiga, med en fena längs hela ryggen, rund stjärt och bred mun med tänder"""
    fg = kw.pop('fenf', (f[0], f[1])); td = kw.pop('tand', 8); rl = kw.pop('ryggt', (.34, .9)); fh = kw.pop('fh', .075); eg = kw.pop('mer', None)
    t = lambda b: tander([(NOSE + b.F.cap_rx * .5 - i * .11 * b.F.L / td, b.F.cap_cy + 3 + i * .11 * b.F.L / td * .2) for i in range(td)], 12, w=.5)
    return bas(dict(L=840, nos=.48, topp=[(0, .008), (.05, h * .52), (.14, h * .8), (.34, h), (.6, h * .92), (.84, h * .6), (1, h * .44)], buk=[(0, .036), (.05, h * .6), (.15, h * .84), (.36, h * .98), (.6, h * .86), (.84, h * .56), (1, h * .42)], farg=rygg3(f), glans=.34,
        rygg=[fena(rl[0], rl[1], [(0, .04), (.12, fh), (.85, fh), (1, .035)], lut=(.4, .7), farg=fg, op=(1, .7), n=32)], under=[fena(.68, .8, [(0, .04), (.3, .075), (1, .025)], lut=.6, farg=fg, op=(1, .7))], stjart=stjart('rund', .18, .125, farg=fg, op=(1, .75)), brost=sidfena(.24, .6, .13, 18, .7, farg=fg, op=(.95, .6)), buken=[sidfena(.48, .95, .09, 34, .6, farg=fg, op=(.95, .6))],
        oga=(.095, -.38, .02, GULD), gall=.225, mun=dict(l=.11, lut=.2, w=4), egna=flera(t if td else None, eg), lager=[fjall(.032, .75)]), kw)


def mask(f, r=.03, **kw):
    """de allra första ryggsträngsdjuren: genomskinliga, med muskler i vinkelband och en smal fena runt om"""
    ln = kw.pop('ln', [(0, .0), (.12, .018), (.28, .0), (.45, -.03), (.62, -.01), (.8, .035), (1.0, .02)]); og = kw.pop('ogon', (.03, -.2, .013)); fh = kw.pop('fh', .03); n = kw.pop('ringar', 34); eg = kw.pop('mer', None); t0 = kw.pop('hals', .16)
    vink = yta(lambda T, V, d: trappa(t0, t0 + .03, T) * trappa(.55, .95, np.cos((T + .012 * np.abs(V) * 2.2) * n * 6.283)), morkare(f[0], .15), .55)
    return bas(dict(L=820, linje=ln, radie=[(0, r * .5, r * .5), (.05, r * .95, r * .9), (.2, r * 1.1, r * 1.1), (.55, r, r), (.85, r * .5, r * .5), (1, r * .1, r * .1)], nos=.7, farg=[(0, f[0]), (.5, f[1]), (1, f[2])], glans=.5, morkkant=.35, rygg=[fena(.2, .995, [(0, .0), (.2, fh), (.75, fh * 1.2), (1, .004)], lut=.4, farg=(f[1], f[2]), op=(.7, .35), n=46)], under=[fena(.5, .995, [(0, .0), (.3, fh * .8), (.75, fh), (1, .004)], lut=.4, farg=(f[1], f[2]), op=(.7, .35), n=30)], stjart=None, brost=None, buken=[], fram=eg,
        oga=og and (*og, SVART), gall=0, mun=None, nasa=0, lager=[vink, langs(-.25, .0045, morkare(f[0], .3), .5, (.08, .97), 5)], ljus=dict(metall=.1, pigment=.3)), kw)


def al(f, r=.045, **kw):
    """urtidens ålar: rakare än muränorna"""
    ln = kw.pop('ln', [(0, .02), (.12, .03), (.27, -.01), (.42, -.075), (.58, -.06), (.74, .02), (.88, .05), (1.02, .0)]); return murana(f, r, ln=ln, tand=kw.pop('tand', 0) or 1, **kw)


# ---------------- urtidshajarnas konstiga delar ----------------
def stadet(b, t, h, w, f):
    """Stethacanthus rygg: ett städ med taggig ovansida, och en taggig hjässa"""
    x, y = b.F.pos(t, -.86); L = b.F.L; h, w = h * L, w * L; top = y - h; b.extra_pts += [(x + w, top - 8), (x - w * 1.1, top - 14)]
    s = f'<path d="M {x+w*.28:.0f} {y+8:.0f} C {x+w*.2:.0f} {y-h*.35:.0f} {x+w*.25:.0f} {top+h*.3:.0f} {x+w*.85:.0f} {top+h*.1:.0f} Q {x+w:.0f} {top:.0f} {x+w*.8:.0f} {top-4:.0f} L {x-w*.9:.0f} {top-10:.0f} Q {x-w*1.12:.0f} {top-6:.0f} {x-w*.95:.0f} {top+h*.1:.0f} C {x-w*.45:.0f} {top+h*.3:.0f} {x-w*.4:.0f} {y-h*.3:.0f} {x-w*.5:.0f} {y+10:.0f} Z" fill="{lin(b, 0, top, 0, y, [(0, f[2]), (.16, f[1]), (1, f[0])])}" stroke="rgba(16,18,20,.4)" stroke-width="2"/>'
    s += ''.join(spro(b, x + w * (.85 - i * .115), top - 1 - i * .4, 84 + (i % 3) * 8, h * .14, 8, f[1], f[2]) for i in range(16)); return s + ''.join(spro(b, *b.F.pos(.035 + i * .016, -.93), 88 + i * 9, .02 * L, 7, f[1], f[2]) for i in range(8))


def _gap(b, inne='#3c1014', l=.13, ned=.075):
    """öppet gap på en hajkropp: mungipan, överkäken och en underkäke som hänger ner. Ger (svg, käkens spets, mungipan)"""
    L = b.F.L; x, y = NOSE + b.F.cap_rx * .5, b.F.cap_cy + .012 * L; cx, cy = x - l * L, y + .035 * L; ux, uy = x - .025 * L, y + ned * L
    return f'<path d="M {x:.0f} {y:.0f} Q {(x+cx)/2:.0f} {y-.004*L:.0f} {cx:.0f} {cy:.0f} Q {(ux+cx)/2:.0f} {uy-.012*L:.0f} {ux:.0f} {uy:.0f} Z" fill="{inne}"/>', (ux, uy), (cx, cy), (x, y)
def _underkake(b, u, c, f=('#dcdcd4', '#f8f8f0')): L = b.F.L; return f'<path d="M {c[0]:.0f} {c[1]-.004*L:.0f} Q {(u[0]+c[0])/2:.0f} {u[1]-.014*L:.0f} {u[0]+.012*L:.0f} {u[1]-.012*L:.0f} Q {u[0]+.024*L:.0f} {u[1]+.004*L:.0f} {u[0]:.0f} {u[1]+.014*L:.0f} Q {(u[0]+c[0])/2:.0f} {u[1]+.026*L:.0f} {c[0]-.03*L:.0f} {c[1]+.045*L:.0f} Z" fill="{lin(b, 0, c[1], 0, u[1]+.02*L, [(0, f[1]), (1, f[0])])}" stroke="rgba(20,20,24,.35)" stroke-width="1.8"/>'
def saxen(b):
    """Edestus: två böjda tandrader som en sax"""
    L = b.F.L; g, u, c, x = _gap(b, ned=.1); s = g + _underkake(b, u, c)
    for (px, py), sg, n in ((x, 1, 7), ((u[0] + .01 * L, u[1] - .012 * L), -1, 7)):
        for i in range(n): q = i / (n - 1); X = px + .028 * L - q * .115 * L; Y = py + sg * .03 * L * math.sin(q * 2.2) + sg * .004 * L; h = .036 * L * (1 - .4 * q); s += f'<path d="M {X+.012*L:.0f} {Y-sg*4:.0f} L {X+.004*L:.0f} {Y+sg*h:.0f} L {X-.012*L:.0f} {Y-sg*4:.0f} Z" fill="#fbf6e6" stroke="rgba(50,40,30,.6)" stroke-width="1.6"/>'
    b.extra_pts += [(x[0] + .05 * L, u[1] + .03 * L)]; return s
def virveln(b):
    """Helicoprions tandspiral i underkäken"""
    L = b.F.L; g, u, c, x = _gap(b, l=.15, ned=.115); cx, cy = u[0] - .04 * L, u[1] - .012 * L; s = _underkake(b, (u[0], u[1] + .02 * L), c); R = .056 * L; t = ''
    s = g + s + f'<circle cx="{cx:.0f}" cy="{cy:.0f}" r="{R*1.02:.0f}" fill="{rad(b, cx-R*.3, cy-R*.3, R*1.4, [(0, "#f4ead0"), (.6, "#c8b48c"), (1, "#7c6848")])}" stroke="rgba(40,30,20,.6)" stroke-width="2"/>'
    for i in range(64):
        a = -i * .235 + .5; r = R * (1 - i / 78); h = R * .36 * (1 - i / 80); w = .125; p = lambda q, d: (cx + math.cos(a + q) * (r + d), cy + math.sin(a + q) * (r + d)); A_, B_, C_ = p(-w, -h * .4), p(-.02, h), p(w, -h * .4); t = f'<path d="M {A_[0]:.1f} {A_[1]:.1f} L {B_[0]:.1f} {B_[1]:.1f} L {C_[0]:.1f} {C_[1]:.1f} Z" fill="{mix("#fffaf0", "#b89c70", i/64)}" stroke="rgba(50,36,24,.55)" stroke-width="1.3"/>' + t
    b.extra_pts += [(cx + R * 1.5, cy + R * 1.5)]; return s + t
def megagap(b):
    """Megalodons gap: två rader breda trekantiga tänder"""
    L = b.F.L; g, u, c, x = _gap(b, '#4c1418', l=.15, ned=.1); s = g + _underkake(b, u, c); n = 9
    for i in range(n): q = (i + .3) / n; X, Y = lerp(x[0], c[0], q), lerp(x[1] - .004 * L, c[1] - .006 * L, q); s += tander([(X, Y)], .034 * L * (1 - .45 * q), farg='#fffdf4', w=.8)
    for i in range(n - 1): q = (i + .4) / n; X, Y = lerp(u[0], c[0], q), lerp(u[1] - .008 * L, c[1] + .008 * L, q); s += tander([(X, Y)], .028 * L * (1 - .45 * q), True, farg='#fffdf4', w=.7)
    b.extra_pts += [(x[0], u[1] + .03 * L)]; return s
