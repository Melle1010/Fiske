"""Grundformer som flera arter utgår från. Varje art ändrar form, fenor, färg och mönster (omg1.py och framåt)."""
from former import *

KLAR = ('#9aa39a', '#dfe4dc')      # nästan färglösa fenor


def bas(d, kw): d = dict(d); d.update(kw); return d


def froken(f1='#5a7a60', f2='#a8c0a0', h=.27, **kw):
    """frökenfiskar och clownfiskar: höga, sammanpressade, med en lång ryggfena"""
    fg = (f1, f2)
    return bas(dict(L=760, topp=[(0, -.005), (.05, .085), (.16, h * .72), (.34, h), (.52, h * .96), (.75, h * .6), (.92, .088), (1, .078)], buk=[(0, .035), (.05, .095), (.16, h * .66), (.36, h * .93), (.55, h * .86), (.75, h * .54), (.92, .085), (1, .078)],
        rygg=[fena(.26, .9, [(0, .05), (.12, .1), (.5, .105), (.78, .15), (.9, .14), (1, .03)], lut=(.3, .75), farg=fg, taggar=.58)], under=[fena(.56, .9, [(0, .06), (.15, .1), (.6, .15), (.85, .13), (1, .03)], lut=(.3, .75), farg=fg, taggar=2)],
        stjart=stjart('gaffel', .27, .2, .42, farg=fg), brost=sidfena(.27, .16, .2, 14, .62, farg=KLAR, op=(.6, .25)), buken=[sidfena(.3, .93, .19, 48, .42, 'spets', farg=fg)], oga=(.115, -.22, .042, GULD), gall=.235, mun=dict(l=.05, lut=.1), lager=[fjall(.045, .5)]), kw)


def fjaril(f1='#f0c040', f2='#ffe890', h=.36, **kw):
    """fjärilsfiskar: nästan runda, med spetsig nos"""
    fg = (f1, f2)
    return bas(dict(L=700, nos=.8, topp=[(0, -.02), (.05, .02), (.11, .1), (.22, h * .74), (.36, h * .97), (.5, h), (.68, h * .86), (.84, h * .5), (.95, .1), (1, .085)], buk=[(0, .06), (.05, .075), (.12, .125), (.25, h * .72), (.42, h * .98), (.55, h), (.7, h * .87), (.85, h * .5), (.95, .1), (1, .085)],
        rygg=[fena(.3, .97, [(0, .05), (.12, .1), (.5, .085), (.78, .12), (.92, .1), (1, .01)], lut=(.35, .6), farg=fg, taggar=.55, monster=True)], under=[fena(.58, .97, [(0, .05), (.2, .1), (.6, .13), (.88, .1), (1, .01)], lut=(.35, .6), farg=fg, taggar=2, monster=True)],
        stjart=stjart('rak', .17, .13, farg=('#f4f0dc', '#f8e88a'), runda=.05), brost=sidfena(.33, .22, .17, 20, .6, farg=KLAR, op=(.5, .2)), buken=[sidfena(.36, .97, .2, 48, .4, 'spets', farg=('#fdf8e8', '#fff'))], oga=(.16, -.12, .034, SVART), gall=.27, gallbage=.1, gallstyrka=.6, mun=dict(l=.03, lut=.25), lager=[]), kw)


def lappfisk(f1='#5a7a4a', f2='#a8c08a', h=.15, **kw):
    """läppfiskar: avlånga, med en lång jämn ryggfena och spetsig nos"""
    fg = (f1, f2)
    return bas(dict(L=860, nos=.62, topp=[(0, .0), (.07, h * .42), (.2, h * .84), (.38, h), (.6, h * .9), (.82, h * .58), (.94, h * .43), (1, h * .42)], buk=[(0, .025), (.07, h * .48), (.2, h * .8), (.4, h * .95), (.62, h * .84), (.82, h * .56), (.94, h * .43), (1, h * .42)],
        rygg=[fena(.27, .93, [(0, .045), (.1, .065), (.6, .075), (.88, .085), (1, .035)], lut=(.35, .6), farg=fg, taggar=.38, bagig=.12)], under=[fena(.55, .93, [(0, .04), (.15, .065), (.8, .075), (1, .035)], lut=(.35, .6), farg=fg)],
        stjart=stjart('rund', .15, .1, farg=fg), brost=sidfena(.245, .12, .13, 8, .62, farg=KLAR, op=(.65, .25)), buken=[sidfena(.27, .95, .11, 38, .38, 'spets', farg=fg, op=(.8, .5))], oga=(.12, -.36, .023, ROD), gall=.225, mun=dict(l=.05, lut=.12, lapp=(f2, .014)), lager=[fjall(.036, .5)]), kw)


def smorbult(f1='#8a8a70', f2='#d8d4b8', h=.095, **kw):
    """smörbultar: låga, med ögonen högt upp och två ryggfenor"""
    fg = (f1, f2)
    return bas(dict(L=860, nos=.5, topp=[(0, .02), (.05, h * .78), (.12, h), (.25, h * .94), (.5, h * .84), (.8, h * .6), (1, h * .52)], buk=[(0, .035), (.06, h * .7), (.2, h * .92), (.45, h * .82), (.8, h * .58), (1, h * .52)],
        rygg=[fena(.3, .47, [(0, .1), (.3, .13), (.7, .1), (1, .02)], lut=.3, farg=fg, op=(.85, .55), taggar=6, n=7), fena(.52, .93, [(0, .08), (.3, .095), (.8, .1), (1, .05)], lut=(.3, .5), farg=fg, op=(.85, .5))], under=[fena(.56, .92, [(0, .06), (.3, .08), (.8, .085), (1, .04)], lut=(.3, .5), farg=fg, op=(.85, .5))],
        stjart=stjart('rund', .17, .1, farg=fg, op=(.85, .5)), brost=sidfena(.255, .1, .14, 6, .72, farg=fg, op=(.7, .3)), buken=[sidfena(.23, .95, .11, 22, .5, farg=fg, op=(.8, .5))], oga=(.085, -.72, .027, GULD), gall=.22, gallbage=.12, mun=dict(l=.065, lut=.3), lager=[fjall(.022, .25)]), kw)


def trevally(f1='#4a5a68', f2='#8a9aa8', h=.18, **kw):
    """taggmakrillfiskar: höga, silvriga, med smal stjärtspole och skärformad stjärt"""
    fg = (f1, f2); f3 = kw.pop('stf', fg)
    return bas(dict(L=800, nos=.55, topp=[(0, .0), (.05, h * .5), (.14, h * .82), (.3, h), (.5, h * .92), (.72, h * .5), (.9, .026), (1, .021)], buk=[(0, .04), (.06, h * .46), (.18, h * .76), (.38, h * .92), (.55, h * .84), (.75, h * .44), (.91, .025), (1, .021)],
        rygg=[fena(.33, .44, [(0, .045), (.3, .075), (1, .015)], lut=.35, farg=fg, op=(.8, .5), taggar=7, n=8, bagig=.4), fena(.46, .93, [(0, .12), (.06, .17), (.2, .075), (.4, .042), (1, .022)], lut=(.6, 1.1), farg=fg, op=(.95, .8))], under=[fena(.5, .93, [(0, .11), (.06, .155), (.2, .07), (.4, .04), (1, .022)], lut=(.6, 1.1), farg=fg, op=(.95, .8))],
        stjart=stjart('mane', .23, .235, .72, farg=f3, op=(.98, .88)), brost=sidfena(.29, .14, .3, 16, .26, 'spets', farg=fg, op=(.75, .5)), buken=[sidfena(.31, .97, .1, 45, .4, 'spets', farg=('#d8dcdc', '#fff'), op=(.8, .5))], oga=(.105, -.22, .03, SILVER), gall=.245, mun=dict(l=.075, lut=.2), glans=.42,
        lager=[fjall(.018, .22), langs(0, .006, '#5a6a74', .55, (.62, 1), 3, bryt=(.012, .1), smal=0)]), kw)


def platt(f1, f2, **kw):
    """plattfiskar: en fena runt hela kroppen och båda ögonen på samma sida"""
    fg = (f1, f2); K = [(0, .02), (.12, .055), (.5, .08), (.85, .06), (1, .015)]
    return bas(dict(L=820, nos=.55, topp=[(0, .005), (.05, .075), (.16, .17), (.38, .245), (.6, .215), (.83, .1), (.95, .05), (1, .048)], buk=[(0, .03), (.05, .08), (.16, .17), (.38, .24), (.6, .205), (.83, .095), (.95, .05), (1, .048)], morkkant=.5, bukskugga=.12, glans=.2, glansv=.35,
        rygg=[fena(.06, .955, K, lut=(.1, .55), farg=fg, op=(.95, .6), monster=True, mop=.75)], under=[fena(.24, .955, K, lut=(.3, .55), farg=fg, op=(.95, .6), monster=True, mop=.75)], stjart=stjart('rund', .17, .115, farg=fg, op=(.95, .65)), brost=sidfena(.25, -.02, .12, -14, .4, farg=fg, op=(.9, .6)), buken=[sidfena(.2, .97, .07, 40, .5, farg=fg)],
        oga=[(.1, -.62, .021, GULD), (.075, -.02, .022, GULD)], gall=.225, gallstyrka=.55, gallfarg=None, mun=dict(l=.05, lut=.5, w=3.4), lager=[]), kw)


def hajfena(t0, t1, h, farg, lut=(.2, .85), spets=None, **k):
    """hajarnas styva fenor. spets = (färg, hur långt ner 0-1)"""
    return fena(t0, t1, [(0, 0), (.32, h * .66), (.62, h), (.78, h * .62), (.9, h * .18), (1, h * .07)], lut=lut, farg=farg, op=(1, .97), stral='rgba(0,0,0,0)', kant=(spets[0], spets[1]) if spets else None, boj=.1, n=18, inne=.05, **k)


def haj(f1='#4a5660', f2='#5e6a74', h=.1, **kw):
    fg = (f1, f2); st = kw.pop('spets', None); bst = kw.pop('bspets', st); sst = kw.pop('sspets', st); slits = kw.pop('springor', (5, .2, .017, -.5, .42)); hm = kw.pop('hajmun', dict(t=.045, l=.05, v=.62)); eg = kw.pop('mer', None)
    def egna(b):
        F = b.F; s = ''; n, t0, dt, v0, v1 = slits
        for i in range(n):
            t = t0 + i * dt; q = 1 - abs(i - (n - 1) / 2) * .05; x0, y0 = F.pos(t, v0 * q); x1, y1 = F.pos(t, v1 * q); s += f'<path d="M {x0:.1f} {y0:.1f} Q {x0-12:.1f} {(y0+y1)/2:.1f} {x1:.1f} {y1:.1f}" stroke="rgba(14,16,20,.6)" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M {x0+5:.1f} {y0:.1f} Q {x0-7:.1f} {(y0+y1)/2:.1f} {x1+5:.1f} {y1:.1f}" stroke="rgba(255,255,255,.28)" stroke-width="2" fill="none"/>'
        if hm: x, y = F.pos(hm['t'], hm['v']); l = hm['l'] * F.L; ned = hm.get('ned', .3); s += f'<path d="M {x:.1f} {y:.1f} Q {x-l*.7:.1f} {y-l*.02:.1f} {x-l:.1f} {y+l*ned:.1f}" stroke="rgba(18,12,12,.75)" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M {x-l:.1f} {y+l*ned:.1f} q -5 3 -4 9" stroke="rgba(18,12,12,.5)" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
        nx, ny = F.pos(hm['t'] * .62 if hm else .03, .35); return s + f'<ellipse cx="{nx:.1f}" cy="{ny:.1f}" rx="6" ry="3" fill="rgba(14,12,12,.6)" transform="rotate(20 {nx:.1f} {ny:.1f})"/>' + (eg(b) if eg else '')
    return bas(dict(L=800, nos=.62, topp=[(0, .008), (.05, h * .38), (.14, h * .64), (.32, h), (.5, h * .9), (.74, h * .44), (.93, .023), (1, .022)], buk=[(0, .014), (.05, h * .34), (.14, h * .54), (.34, h * .8), (.52, h * .72), (.76, h * .36), (.94, .02), (1, .019)], morkkant=.42, glans=.4,
        rygg=[hajfena(.34, .49, .125, fg, spets=st), hajfena(.79, .87, .04, fg, (.3, 1.2), spets=st)], under=[hajfena(.66, .74, .042, fg, (.3, 1), spets=bst), hajfena(.8, .88, .042, fg, (.3, 1.2), spets=bst)], stjart=stjart('haj', .26, .2, .7, farg=fg, op=(1, .98), stral='rgba(0,0,0,0)', ned=.5, kant=(sst[0], sst[1] * .6) if sst else None),
        brost=sidfena(.285, .62, .21, 34, .5, 'spets', farg=fg, op=(1, .98), stral='rgba(0,0,0,0)', kant=(bst[0], bst[1]) if bst else None, rot=.055), oga=(.085, -.25, .0135, SVART), gall=0, mun=None, nasa=0, egna=egna, lager=[]), kw)


def rocka(kontur, svans, tva, **kw):
    """rocka ovanifrån. kontur = övre halvan, svans = (t vid fästet, längd, tjocklek, böj)"""
    c0, c1 = tva[0], tva[-1]; tagg = kw.pop('tagg', None); og = kw.pop('ogon', (.13, .05, .016)); sf = kw.pop('svansfarg', (c1, c0)); ban = kw.pop('svansband', None); bukfena = kw.pop('bukfena', None); mb = kw.pop('mer_bak', None)
    def bak(b):
        t, l, w, boj = svans; x, y = b.F.pos(t, 0); s = spro(b, x, y, 180, l * b.F.L, w * b.F.L, sf[0], sf[1], boj, .55)
        if ban: q = b.nid('sb'); b.defs.append(f'<clipPath id="{q}">{s[:s.index(" fill=")]}/></clipPath>'); s += f'<g clip-path="url(#{q})">' + ''.join(f'<rect x="{x-l*b.F.L*(ban[1]+i*(1-ban[1])/ban[0])-9:.0f}" y="{y-300:.0f}" width="{l*b.F.L*(1-ban[1])/ban[0]*.5:.0f}" height="600" fill="{ban[2]}"/>' for i in range(ban[0])) + '</g>'
        if tagg: s += spro(b, x - tagg[0] * b.F.L, y - 2, 180 + boj * .3 - 4, tagg[1] * b.F.L, 9, '#efe6d0', '#b8a888')
        if bukfena:
            tt, l2, w2 = bukfena
            for sg in (-1, 1): X, Y = b.F.pos(tt, 0); Y += sg * w2 * b.F.L; b.extra_pts.append((X - l2 * b.F.L, Y)); s += f'<path d="M {X+30:.0f} {Y-sg*20:.0f} Q {X-10:.0f} {Y+sg*26:.0f} {X-l2*b.F.L:.0f} {Y+sg*16:.0f} Q {X-l2*b.F.L*.9:.0f} {Y-sg*20:.0f} {X-20:.0f} {Y-sg*34:.0f} Z" fill="{lin(b, X, Y, X-l2*b.F.L, Y, [(0, c1), (1, c0)])}"/>'
        return (mb(b) if mb else '') + s
    def fram(b):
        t, dy, r = og; s = ''
        for sg in (-1, 1): x, y = b.F.pos(t, 0); y += sg * dy * b.F.L; q = r * b.F.L; s += f'<ellipse cx="{x-q*2.1:.1f}" cy="{y+sg*q*.3:.1f}" rx="{q*.95:.1f}" ry="{q*.6:.1f}" fill="rgba(12,10,6,.72)"/><ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{q*1.5:.1f}" ry="{q*1.15:.1f}" fill="{morkare(c1, .25)}" filter="url(#b1)"/><ellipse cx="{x:.1f}" cy="{y+sg*q*.2:.1f}" rx="{q*1.05:.1f}" ry="{q*.75:.1f}" fill="#d8b060"/><ellipse cx="{x+1:.1f}" cy="{y+sg*q*.25:.1f}" rx="{q*.55:.1f}" ry="{q*.42:.1f}" fill="#0b0b08"/><ellipse cx="{x-q*.3:.1f}" cy="{y-q*.25:.1f}" rx="{q*.3:.1f}" ry="{q*.18:.1f}" fill="#fff" opacity=".9"/>'
        return s + (kw['mer_fram'](b) if kw.get('mer_fram') else '')
    k2 = {k: v for k, v in kw.items() if k != 'mer_fram'}
    return bas(dict(L=760, kontur=kontur, spegel=True, farg=[(0, c0), (.18, c1), (.5, ljusare(c1, .08)), (.82, c1), (1, c0)], bak=bak, fram=fram, gall=0, mun=None, nasa=0, morkkant=.5, bukskugga=.35, glans=.2, glansv=.4), k2)


def snapper(f1='#8a5a4a', f2='#d8a890', h=.185, **kw):
    """snapprar, kejsarbraxar och andra abborrlika: högst fram, rak buk, spetsig nos"""
    fg = (f1, f2)
    return bas(dict(L=830, nos=.68, topp=[(0, -.004), (.06, h * .36), (.16, h * .78), (.3, h), (.5, h * .93), (.74, h * .54), (.92, .054), (1, .052)], buk=[(0, .035), (.06, .062), (.18, h * .56), (.36, h * .72), (.56, h * .66), (.77, h * .4), (.93, .05), (1, .052)],
        rygg=[fena(.27, .9, [(0, .05), (.12, .1), (.4, .088), (.6, .066), (.76, .088), (.92, .075), (1, .02)], lut=(.35, .65), farg=fg, taggar=.58, bagig=.3)], under=[fena(.65, .84, [(0, .06), (.2, .085), (.6, .088), (1, .025)], lut=.55, farg=fg, taggar=2)],
        stjart=stjart('konkav', .19, .155, .26, farg=fg), brost=sidfena(.275, .22, .22, 14, .34, 'spets', farg=fg, op=(.7, .35)), buken=[sidfena(.31, .97, .16, 40, .4, 'spets', farg=fg)], oga=(.135, -.3, .028, GULD), gall=.255, mun=dict(l=.075, lut=.22), lager=[fjall(.036, .55), sidolinje()]), kw)


def clown(f1='#f07818', f2='#ffa850', h=.225, **kw):
    """clownfiskar: runda fenor med svart kant"""
    fg = (f1, f2); k = kw.pop('kant', ('#1a1410', .09)); fk = dict(kant=k) if k else {}
    return bas(dict(L=780, nos=.45, topp=[(0, .0), (.05, .09), (.15, h * .74), (.34, h), (.55, h * .94), (.78, h * .62), (.94, .1), (1, .095)], buk=[(0, .045), (.05, .1), (.16, h * .7), (.36, h * .93), (.56, h * .86), (.78, h * .58), (.94, .095), (1, .09)],
        rygg=[fena(.25, .93, [(0, .05), (.12, .1), (.36, .085), (.5, .06), (.74, .12), (.9, .115), (1, .04)], lut=(.3, .6), farg=fg, op=(1, .9), taggar=.5, bagig=.14, **fk)], under=[fena(.6, .93, [(0, .06), (.3, .105), (.75, .11), (1, .04)], lut=(.35, .6), farg=fg, op=(1, .9), **fk)],
        stjart=stjart('rund', .2, .125, farg=fg, op=(1, .9), **fk), brost=sidfena(.275, .2, .2, 14, .8, farg=fg, op=(.95, .8), **fk), buken=[sidfena(.3, .95, .16, 38, .5, farg=fg, op=(1, .9), **fk)], oga=(.11, -.2, .034, ('#f8c070', '#c8641c', '#3a1a08')), gall=.225, gallstyrka=.6, mun=dict(l=.05, lut=.2), lager=[], glans=.36), kw)


def vita_band(lagen, k=.012, farg='#ffffff', kf='#14100e', op=1):
    """clownfiskarnas vita band med svart kant. lagen = [(punkter (v, t), halva bredden)]"""
    return [band(p, w, farg, op, kant=(kf, k) if k else None, mjuk=4) for p, w in lagen]


def grodfisk(f, **kw):
    """grodfiskar: klumpiga, med mun rakt upp, metspö i pannan och fenor som fötter. f = (mörk, mellan, ljus)"""
    spo = kw.pop('spo', (.2, 128, -50, '#f4ead0', '#ffb0a0')); fot = kw.pop('fotf', (f[1], f[2])); varta = kw.pop('varta', None)
    def fram(b):
        F = b.F; L = F.L; l, a, boj, c, bete = spo; x, y = F.pos(.045, -.96); s = spro(b, x, y + 6, a - 50, l * L, 7, c, c, boj, .35); d = math.radians(a - 50); px, py = x, y + 6
        for i in range(16): q = math.radians(a - 50 + boj * i / 16); px += math.cos(q) * l * L / 16; py -= math.sin(q) * l * L / 16
        b.extra_pts += [(px + 26, py - 20)]; s += ''.join(f'<path d="M {px:.0f} {py:.0f} q {dx*.6:.0f} {-10+abs(dx)*.2:.0f} {dx} {dy}" stroke="{bete}" stroke-width="7" stroke-linecap="round" fill="none"/>' for dx, dy in ((22, 4), (18, -14), (2, -20), (-14, -12), (16, 16)))
        for t, v, vk, ln in ((.6, .72, 62, .2), (.22, .93, 50, .15)):      # fötterna
            x, y = F.pos(t, v); s += b.en(sidfena(t + .045, v + .16, ln, vk, 1.05, farg=fot, op=(1, .95), stral='rgba(40,20,10,.35)', rot=.05, **({'prick': kw['fotprick']} if kw.get('fotprick') else {})))
        return s
    def egna(b):
        F = b.F; R = F.rng; s = ''; a, c, e = F.pos(-.005, -.5), F.pos(.075, -.12), F.pos(.21, .1)
        s += f'<path d="M {a[0]+6:.0f} {a[1]:.0f} Q {c[0]:.0f} {c[1]:.0f} {e[0]:.0f} {e[1]:.0f}" fill="none" stroke="rgba(40,14,8,.75)" stroke-width="6" stroke-linecap="round"/><path d="M {a[0]+4:.0f} {a[1]+15:.0f} Q {c[0]+2:.0f} {c[1]+17:.0f} {e[0]:.0f} {e[1]+15:.0f}" fill="none" stroke="rgba(255,255,240,.45)" stroke-width="8" filter="url(#b4)"/>'
        for _ in range(varta[0] if varta else 0): t, v = R.uniform(.03, .95), R.uniform(-.9, .9); X, Y = F.pos(t, v); q = R.uniform(4, 11); s += f'<circle cx="{X+1:.0f}" cy="{Y+3:.0f}" r="{q*1.1:.1f}" fill="#000" opacity=".22" filter="url(#b1)"/><circle cx="{X:.0f}" cy="{Y:.0f}" r="{q:.1f}" fill="{R.choice(varta[1])}" opacity=".9"/><circle cx="{X-q*.3:.1f}" cy="{Y-q*.35:.1f}" r="{q*.4:.1f}" fill="#fff" opacity=".55"/>'
        return s + (kw['mer'](b) if kw.get('mer') else '')
    return bas(dict(L=600, nos=.4, topp=[(0, .14), (.05, .25), (.16, .31), (.34, .36), (.55, .36), (.76, .25), (.92, .13), (1, .1)], buk=[(0, .12), (.06, .22), (.2, .31), (.42, .37), (.62, .33), (.8, .2), (.94, .11), (1, .095)], farg=[(0, f[0]), (.4, f[1]), (1, f[2])], glans=.26, morkkant=.48,
        rygg=[fena(.12, .22, [(0, .08), (.5, .17), (1, .06)], lut=.35, farg=(f[1], f[2]), op=(1, .98), taggar=2, n=6, monster=True), fena(.33, .92, [(0, .06), (.2, .15), (.7, .16), (.9, .12), (1, .04)], lut=(.2, .6), farg=(f[1], f[2]), op=(1, .92), monster=True)], under=[fena(.68, .92, [(0, .06), (.4, .14), (.85, .12), (1, .04)], lut=(.3, .7), farg=(f[1], f[2]), op=(1, .92), monster=True)],
        stjart=stjart('rund', .26, .16, farg=(f[1], f[2]), op=(1, .9)), fram=fram, egna=egna, oga=(.14, -.5, .03, GULD), gall=0, mun=None, nasa=0), {k: v for k, v in kw.items() if k not in ('fotprick', 'mer')})
