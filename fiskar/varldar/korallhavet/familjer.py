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


def kanin(f1='#8a8a50', f2='#c8c890', h=.215, **kw):
    """kaninfiskar: ovala, med liten mun och en lång taggig ryggfena"""
    fg = (f1, f2)
    return bas(dict(L=790, nos=.62, topp=[(0, -.005), (.05, h * .36), (.14, h * .72), (.3, h), (.52, h * .95), (.76, h * .56), (.93, .034), (1, .03)], buk=[(0, .035), (.05, h * .38), (.16, h * .72), (.36, h * .93), (.56, h * .86), (.78, h * .48), (.93, .033), (1, .03)],
        rygg=[fena(.25, .92, [(0, .05), (.08, .075), (.5, .078), (.78, .092), (.93, .07), (1, .02)], lut=(.35, .6), farg=fg, taggar=.62, bagig=.42)], under=[fena(.5, .92, [(0, .05), (.12, .075), (.6, .075), (.88, .08), (1, .02)], lut=(.35, .6), farg=fg, taggar=.42, bagig=.42)],
        stjart=stjart('gaffel', .19, .16, .36, farg=fg), brost=sidfena(.235, .14, .15, 12, .55, farg=KLAR, op=(.6, .3)), buken=[sidfena(.27, .96, .12, 40, .4, 'spets', farg=fg)], oga=(.105, -.28, .035, ('#f8eec0', '#b89a50', '#3a2c10')), gall=.205, mun=dict(l=.028, lut=.25, lapp=(f2, .012)), lager=[fjall(.012, .2)]), kw)


def papegoj(f1='#3a8a80', f2='#8ad0c0', h=.165, **kw):
    """papegojfiskar: trubbig panna, stora fjäll och tänder som en näbb"""
    fg = (f1, f2); nf = kw.pop('nabbf', ('#e4f2ea', '#9ac8c0')); ns = kw.pop('nabbs', 1); eg = kw.pop('mer', None)
    def fram(b):
        x, y = NOSE + b.F.cap_rx * .8, b.F.cap_cy + 3; k = ns * b.F.L / 860; g = lin(b, x - 24 * k, y - 18 * k, x + 4, y + 18 * k, [(0, nf[1]), (.6, nf[0]), (1, nf[1])])
        return f'<path d="M {x-24*k:.0f} {y-19*k:.0f} Q {x+5*k:.0f} {y-22*k:.0f} {x+7*k:.0f} {y+3*k:.0f} Q {x-8*k:.0f} {y-1*k:.0f} {x-27*k:.0f} {y+2*k:.0f} Z" fill="{g}" stroke="rgba(16,40,40,.55)" stroke-width="2"/><path d="M {x-25*k:.0f} {y+5*k:.0f} Q {x-8*k:.0f} {y+2*k:.0f} {x+3*k:.0f} {y+5*k:.0f} Q {x-1*k:.0f} {y+22*k:.0f} {x-22*k:.0f} {y+20*k:.0f} Z" fill="{g}" stroke="rgba(16,40,40,.55)" stroke-width="2"/>' + (eg(b) if eg else '')
    return bas(dict(L=840, nos=.45, topp=[(0, .03), (.04, h * .5), (.12, h * .8), (.3, h), (.52, h * .96), (.76, h * .62), (.92, h * .42), (1, h * .41)], buk=[(0, .035), (.05, h * .48), (.14, h * .74), (.34, h * .94), (.55, h * .88), (.77, h * .58), (.92, h * .42), (1, h * .41)],
        rygg=[fena(.27, .92, [(0, .05), (.08, .07), (.55, .075), (.9, .075), (1, .035)], lut=(.35, .55), farg=fg, taggar=.42, bagig=.12)], under=[fena(.58, .91, [(0, .045), (.15, .065), (.8, .07), (1, .035)], lut=(.35, .55), farg=fg)],
        stjart=stjart('konkav', .18, .13, .14, farg=fg), brost=sidfena(.255, .05, .17, 10, .5, 'spets', farg=fg, op=(.8, .45)), buken=[sidfena(.29, .95, .14, 38, .42, 'spets', farg=fg)], oga=(.135, -.45, .021, ('#ffe8a0', '#e8862a', '#5a200a')), gall=.235, mun=None, nasa=0, lager=[fjall(.062, .75)], fram=fram), kw)


def kirurg(f1='#4a5a6a', f2='#8a9aac', h=.255, **kw):
    """kirurgfiskar: höga och platta, med ögat högt upp och en vass knivtagg vid stjärten. kniv = färgen eller None"""
    fg = (f1, f2); kn = kw.pop('kniv', '#f4f0e0'); kp = kw.pop('knivplats', (.925, .0, .055)); eg = kw.pop('mer', None)
    def egna(b):
        x, y = b.F.pos(*kp[:2]); l = kp[2] * b.F.L; return (f'<path d="M {x-l*.5:.0f} {y+2:.0f} Q {x+l*.1:.0f} {y-l*.3:.0f} {x+l*.55:.0f} {y-1:.0f} Q {x+l*.1:.0f} {y+l*.26:.0f} {x-l*.5:.0f} {y+2:.0f} Z" fill="{kn}" stroke="rgba(14,14,20,.6)" stroke-width="2"/><path d="M {x-l*.3:.0f} {y-1:.0f} Q {x+l*.1:.0f} {y-l*.16:.0f} {x+l*.4:.0f} {y-1:.0f}" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>' if kn else '') + (eg(b) if eg else '')
    return bas(dict(L=740, nos=.56, topp=[(0, -.045), (.04, h * .22), (.13, h * .7), (.27, h * .96), (.42, h), (.62, h * .84), (.82, h * .4), (.94, .04), (1, .036)], buk=[(0, .085), (.05, .115), (.15, h * .7), (.32, h * .95), (.48, h * .97), (.66, h * .78), (.83, h * .36), (.94, .038), (1, .036)],
        rygg=[fena(.24, .93, [(0, .05), (.1, .085), (.5, .095), (.86, .1), (1, .03)], lut=(.4, .75), farg=fg, taggar=.28, bagig=.15)], under=[fena(.4, .93, [(0, .05), (.1, .075), (.5, .085), (.85, .09), (1, .03)], lut=(.4, .75), farg=fg, taggar=2)],
        stjart=stjart('konkav', .22, .2, .32, farg=fg), brost=sidfena(.27, .1, .2, 12, .5, farg=fg, op=(.75, .4)), buken=[sidfena(.29, .97, .15, 44, .34, 'spets', farg=fg)], oga=(.165, -.5, .03, GULD), gall=.235, gallstyrka=.7, mun=dict(l=.028, lut=.35, ned=.004, lapp=(f2, .012)), lager=[fjall(.012, .2)], egna=egna), kw)


def abborre(f1='#7a5a40', f2='#b89a78', h=.17, **kw):
    """havsabborrar: kraftiga, med stor mun och rund stjärt"""
    fg = (f1, f2); td = kw.pop('tand', 5)
    return bas(dict(L=830, nos=.6, topp=[(0, .0), (.06, h * .36), (.16, h * .72), (.32, h), (.52, h * .96), (.76, h * .62), (.92, h * .42), (1, h * .41)], buk=[(0, .045), (.05, .078), (.16, h * .68), (.36, h * .94), (.56, h * .87), (.77, h * .57), (.92, h * .42), (1, h * .41)],
        rygg=[fena(.29, .9, [(0, .05), (.1, .09), (.45, .08), (.6, .085), (.8, .115), (.94, .09), (1, .03)], lut=(.35, .6), farg=fg, taggar=.52, bagig=.42)], under=[fena(.65, .87, [(0, .055), (.25, .095), (.75, .105), (1, .035)], lut=.5, farg=fg, taggar=3)],
        stjart=stjart('rund', .19, .135, farg=fg), brost=sidfena(.3, .2, .17, 12, .7, farg=fg, op=(.85, .5)), buken=[sidfena(.32, .96, .14, 36, .45, farg=fg)], oga=(.125, -.46, .025, ('#ffe8b0', '#c8843a', '#4a240a')), gall=.265, mun=dict(l=.125, lut=.34, ned=-.004, w=3.8), lager=[fjall(.018, .3)], egna=(lambda b: tander([(NOSE - 2 - i * 13, CY + 22 + i * 4.2) for i in range(td)], 7)) if td else None), kw)


def tryckar(f1='#4a5a60', f2='#8aa0a8', h=.235, **kw):
    """tryckarfiskar: rombformade, med ögat högt upp långt bak och en liten mun med tjocka läppar"""
    fg = (f1, f2); lp = kw.pop('lapp', (f2, .022))
    return bas(dict(L=790, nos=.86, topp=[(0, -.005), (.1, h * .34), (.25, h * .72), (.4, h * .97), (.52, h), (.66, h * .85), (.82, h * .44), (.93, .056), (1, .052)], buk=[(0, .055), (.08, h * .46), (.25, h * .82), (.42, h), (.55, h * .98), (.68, h * .78), (.84, h * .4), (.94, .056), (1, .052)], farg=[(0, f1), (1, f2)],
        rygg=[fena(.33, .46, [(0, .11), (.3, .115), (1, .01)], lut=.5, farg=fg, taggar=3, n=4, bagig=.4), fena(.57, .9, [(0, .09), (.2, .145), (.7, .1), (1, .03)], lut=.35, farg=fg, op=(.85, .5))], under=[fena(.59, .9, [(0, .08), (.2, .135), (.7, .095), (1, .03)], lut=.35, farg=fg, op=(.85, .5))],
        stjart=stjart('rund', .18, .13, farg=fg), brost=sidfena(.335, .1, .1, 5, .8, farg=fg, op=(.75, .4)), oga=(.255, -.58, .027, ('#f0c878', '#a8743a', '#33200c')), gall=0, mun=dict(l=.034, lut=.12, lapp=lp), glans=.28, lager=[rutor(.03, .0016, '#1a1a12', (.32, 1), op=.35)]), kw)


def blas(f1='#6a7060', f2='#a8ac98', h=.21, **kw):
    """blåsfiskar: klumpiga, med små fenor långt bak och en näbbmun"""
    fg = (f1, f2); eg = kw.pop('mer', None); nf = kw.pop('tandf', '#fbf8ea')
    def fram(b):
        x, y = NOSE + b.F.cap_rx * .75, b.F.cap_cy; k = b.F.L / 760
        return f'<path d="M {x-18*k:.0f} {y-15*k:.0f} Q {x+9*k:.0f} {y-14*k:.0f} {x+6*k:.0f} {y+2*k:.0f} L {x-18*k:.0f} {y+3*k:.0f} Z M {x-18*k:.0f} {y+5*k:.0f} L {x+4*k:.0f} {y+4*k:.0f} Q {x+5*k:.0f} {y+18*k:.0f} {x-16*k:.0f} {y+18*k:.0f} Z" fill="{nf}" stroke="rgba(30,26,16,.6)" stroke-width="2"/>' + (eg(b) if eg else '')
    return bas(dict(L=760, nos=.5, topp=[(0, .025), (.05, h * .42), (.16, h * .72), (.34, h), (.54, h * .96), (.76, h * .56), (.92, h * .33), (1, .062)], buk=[(0, .035), (.05, h * .46), (.16, h * .82), (.36, h * 1.14), (.58, h * 1.02), (.76, h * .56), (.92, h * .32), (1, .062)], morkkant=.5,
        rygg=[fena(.7, .82, [(0, .07), (.4, .16), (1, .05)], lut=.45, farg=fg, op=(.92, .65))], under=[fena(.72, .83, [(0, .07), (.4, .15), (1, .05)], lut=.45, farg=fg, op=(.92, .65))], stjart=stjart('rund', .22, .125, farg=fg, op=(.95, .7)), brost=sidfena(.345, .08, .13, 5, 1.1, farg=fg, op=(.85, .5)),
        oga=(.17, -.5, .033, GULD), gall=0, mun=None, nasa=1, lager=[], fram=fram, egna=lambda b: (lambda q: f'<path d="M {q[0]:.0f} {q[1]-34:.0f} q -14 34 0 66" stroke="rgba(20,16,8,.6)" stroke-width="5" fill="none"/>')(b.F.pos(.318, .08))), kw)


def sjohast(f, **kw):
    """sjöhästar: en böjd kropp av benringar med griparsvans. f = (mörk, mellan, ljus), nos = nosens längd, tagg = (längd, färg)"""
    no = kw.pop('nosl', .16); tj = kw.pop('tjock', 1.0); tagg = kw.pop('tagg', None); vart = kw.pop('vart', None); kr = kw.pop('krona', .07); fk = kw.pop('ryggf', (f[1], f[2])); x0 = no + .05
    ln = [(0, .02 - no * .22), (no * .5, .02 - no * .11), (no, .02), (x0 + .08, .035), (x0 + .165, -.015), (x0 + .2, -.13), (x0 + .15, -.27), (x0 + .115, -.4), (x0 + .15, -.55), (x0 + .22, -.7), (x0 + .27, -.86), (x0 + .24, -1.02), (x0 + .13, -1.1), (x0 + .03, -1.04), (x0 + .03, -.95), (x0 + .1, -.92), (x0 + .14, -.97)]
    d = [0]
    for i in range(1, len(ln)): d.append(d[-1] + math.hypot(ln[i][0] - ln[i - 1][0], ln[i][1] - ln[i - 1][1]))
    s = d[-1]; T = lambda k: d[k] / s; R0 = [(0, .02), (T(1), .0165), (T(2) * .96, .022), (T(3) * .86, .056), (T(3), .066), (T(4), .056), (T(5), .058), (T(6), .082), (T(7), .096), (T(8), .072), (T(9), .045), (T(10), .034), (T(11), .026), (T(13), .017), (1, .009)]
    fr = kurva([(a, b * tj) for a, b in R0], 1.0); n = 34; hals = T(4) + .015; tt = np.linspace(0, 1, 420); ring = lambda t: (t - hals) / (1 - hals) * n; vag = lambda t: 1 + (.075 * (.5 + .5 * math.cos(2 * math.pi * ring(t))) if t > hals else 0)
    rd = [(float(t), float(fr(t)) * vag(t), float(fr(t)) * vag(t) * 1.02) for t in tt]
    def fram(b):
        F = b.F; L = F.L; s = ''; x, y = F.pos(T(3) + .012, -.9); k = kr * L      # kronan på huvudet
        s += ''.join(spro(b, x + dx * k, y + 8, a, k * h, 13, f[1], f[2], 0, .55) for dx, a, h in ((-.32, 122, .8), (-.12, 102, 1), (.1, 84, 1), (.3, 64, .7)))
        x, y = F.pos(T(4) + .012, .3); s += b.en(sidfena(T(4) - .006, .1, .075, -20, 1.0, farg=fk, op=(.8, .4), n=9))
        if tagg:
            for j in range(0, n, 2):
                t = hals + (j + .0) / n * (1 - hals); l = tagg[0] * L * (1 - .75 * j / n)
                for sg in (-1, 1): X, Y = F.pos(t, sg * .92); g, nn = F.ram(t); a = math.degrees(math.atan2(-nn[1] * sg, nn[0] * sg)); s += spro(b, X, Y, a, l, 11 * (1 - .5 * j / n), f[1], tagg[1], 0, .6)
            for tq, v, a in ((T(3), -.8, 100), (T(3) - .03, -.7, 60), (T(3) + .02, .9, -80)): X, Y = F.pos(tq, v); s += spro(b, X, Y, a, tagg[0] * L * .8, 10, f[1], tagg[1], 0, .6)
        if vart:
            for _ in range(vart[0]): t = F.rng.uniform(T(2), .97); v = F.rng.uniform(-1, 1); X, Y = F.pos(t, v); q = max(5, float(fr(t)) * L * F.rng.uniform(.16, .27)); s += f'<circle cx="{X:.0f}" cy="{Y+q*.25:.0f}" r="{q*1.08:.1f}" fill="#000" opacity=".25" filter="url(#b1)"/><circle cx="{X:.0f}" cy="{Y:.0f}" r="{q:.1f}" fill="{rad(b, X-q*.3, Y-q*.35, q*1.4, [(0, ljusare(vart[1], .55)), (.5, vart[1]), (1, morkare(vart[1], .3))])}"/>'
        return s + (kw['mer'](b) if kw.get('mer') else '')
    ringar = yta(lambda TT, V, dd: trappa(hals, hals + .02, TT) * trappa(.55, .95, np.cos((TT - hals) / (1 - hals) * n * 2 * np.pi)), f[2], .4); skugg = yta(lambda TT, V, dd: trappa(hals, hals + .02, TT) * trappa(.4, .95, -np.cos((TT - hals) / (1 - hals) * n * 2 * np.pi)), f[0], .5); lin3 = [langs(v, .0025, f[0], .35, (hals, .97), 5) for v in (-.45, .1, .55)]
    return bas(dict(L=760, linje=ln, radie=rd, nos=1.0, nose_cap=.5, farg=[(0, f[0]), (.3, f[1]), (.65, f[2]), (1, f[1])], morkkant=.5, glans=.3, lager=[ringar, skugg, *lin3, *kw.pop('mer_lager', [])], rygg=[fena(T(7) - .005, T(8) + .005, [(0, .05), (.3, .1), (.8, .095), (1, .05)], lut=-.05, farg=fk, op=(.85, .5), n=14)], under=[], stjart=None, brost=None, fram=fram,
        oga=(T(3) * .87, -.18, .021, GULD), gall=0, mun=dict(l=.016, lut=.8, w=3), nasa=0), {k: v for k, v in kw.items() if k != 'mer'})


def ogonband(w=.026, farg='#0e1014', t=.165, op=1):
    """det mörka bandet genom ögat som nästan alla fjärilsfiskar har"""
    return linje([(t + .045, -1.12), (t + .005, -.4), (t, 0), (t + .03, .55), (t + .075, 1.12)], [(0, w * .85), (.4, w), (1, w * 1.05)], farg, op, 5)


def kejsar(f1='#3a5a8a', f2='#8ab0d8', h=.27, **kw):
    """kejsarfiskar: höga, med en tagg på kinden och runda bakfenor"""
    fg = (f1, f2); tf = kw.pop('kindtagg', '#5ab0e8'); eg = kw.pop('mer', None)
    def egna(b):
        F = b.F; x, y = F.pos(.215, .62); q = F.L / 760; return f'<path d="M {x+14*q:.0f} {y-20*q:.0f} Q {x-16*q:.0f} {y-2*q:.0f} {x-46*q:.0f} {y+16*q:.0f} Q {x-6*q:.0f} {y+17*q:.0f} {x+18*q:.0f} {y+8*q:.0f} Z" fill="{tf}" stroke="rgba(12,16,30,.55)" stroke-width="2"/>' + (eg(b) if eg else '')
    return bas(dict(L=750, nos=.52, topp=[(0, -.01), (.05, h * .34), (.14, h * .7), (.29, h), (.5, h * .97), (.74, h * .64), (.91, .082), (1, .074)], buk=[(0, .05), (.05, h * .4), (.15, h * .72), (.33, h * .97), (.53, h * .92), (.75, h * .6), (.91, .08), (1, .074)],
        rygg=[fena(.26, .93, [(0, .035), (.12, .065), (.5, .085), (.76, .16), (.89, .15), (1, .04)], lut=(.4, .75), farg=fg, taggar=.5, bagig=.2, monster=True)], under=[fena(.55, .93, [(0, .04), (.2, .085), (.62, .15), (.84, .14), (1, .04)], lut=(.4, .75), farg=fg, taggar=3, monster=True)],
        stjart=stjart('rund', .2, .14, farg=fg), brost=sidfena(.29, .12, .17, 12, .62, farg=KLAR, op=(.6, .28)), buken=[sidfena(.32, .96, .2, 48, .36, 'spets', farg=fg)], oga=(.13, -.32, .031, GULD), gall=.255, gallstyrka=.7, mun=dict(l=.034, lut=.35, lapp=(f2, .017)), lager=[fjall(.026, .4)], egna=egna), kw)


def fanabborre(f1='#e06a20', f2='#ffb070', h=.15, **kw):
    """små fanabborrar: slanka, med lång klyvd stjärt"""
    fg = (f1, f2)
    return bas(dict(L=770, nos=.55, topp=[(0, .005), (.05, h * .5), (.15, h * .85), (.3, h), (.5, h * .93), (.76, h * .56), (.93, .05), (1, .046)], buk=[(0, .035), (.05, h * .5), (.16, h * .8), (.34, h * .95), (.54, h * .86), (.77, h * .52), (.93, .048), (1, .046)],
        rygg=[fena(.26, .9, [(0, .05), (.1, .085), (.5, .085), (.75, .12), (.92, .1), (1, .03)], lut=(.4, .8), farg=fg, taggar=.55, bagig=.35)], under=[fena(.58, .84, [(0, .06), (.3, .12), (.7, .12), (1, .03)], lut=.7, farg=fg, taggar=2)],
        stjart=stjart('gaffel', .28, .19, .7, farg=fg, trad=.1), brost=sidfena(.265, .15, .2, 14, .4, 'spets', farg=fg, op=(.7, .3)), buken=[sidfena(.29, .96, .2, 38, .34, 'spets', farg=fg)], oga=(.12, -.22, .034, ('#ffd0f0', '#c86ab0', '#3a1030')), gall=.235, mun=dict(l=.055, lut=.35), lager=[fjall(.026, .5)]), kw)


def husar(f1='#b82418', f2='#f08070', h=.165, **kw):
    """husarfiskar och soldatfiskar: röda nattfiskar med jättestora ögon och hårda fjäll"""
    fg = (f1, f2)
    return bas(dict(L=800, nos=.55, topp=[(0, .0), (.05, h * .46), (.15, h * .84), (.31, h), (.5, h * .92), (.72, h * .5), (.88, .036), (1, .036)], buk=[(0, .038), (.05, h * .48), (.16, h * .78), (.34, h * .94), (.54, h * .84), (.73, h * .46), (.88, .034), (1, .036)],
        rygg=[fena(.28, .62, [(0, .07), (.15, .13), (.5, .115), (.85, .05), (1, .025)], lut=.35, farg=fg, taggar=1.0, n=11, bagig=.45), fena(.64, .8, [(0, .1), (.15, .14), (.55, .085), (1, .03)], lut=.6, farg=fg, op=(.85, .5))], under=[fena(.62, .79, [(0, .09), (.12, .13), (.5, .085), (1, .03)], lut=.65, farg=fg, taggar=3, op=(.9, .5))],
        stjart=stjart('gaffel', .2, .16, .6, farg=fg), brost=sidfena(.29, .2, .2, 13, .36, 'spets', farg=fg, op=(.65, .3)), buken=[sidfena(.31, .96, .16, 38, .36, 'spets', farg=fg)], oga=(.135, -.22, .05, ('#ffe8e0', '#d84838', '#4a0c08')), gall=.265, mun=dict(l=.085, lut=.4), lager=[fjall(.05, .8)]), kw)


def fusiljar(f1='#4a7ab0', f2='#a0c8e8', h=.115, **kw):
    """fusiljärer: strömlinjeformade blå stimfiskar"""
    fg = (f1, f2)
    return bas(dict(L=850, nos=.6, topp=[(0, .005), (.05, h * .48), (.16, h * .82), (.34, h), (.56, h * .88), (.8, h * .46), (.94, .032), (1, .03)], buk=[(0, .026), (.05, h * .5), (.17, h * .82), (.36, h * .97), (.57, h * .84), (.8, h * .44), (.94, .031), (1, .03)],
        rygg=[fena(.29, .9, [(0, .05), (.1, .075), (.5, .052), (1, .02)], lut=(.4, .6), farg=fg, taggar=.4, bagig=.12, op=(.85, .5))], under=[fena(.6, .88, [(0, .05), (.15, .065), (1, .02)], lut=.5, farg=fg, op=(.85, .5))],
        stjart=stjart('gaffel', .23, .175, .74, farg=fg), brost=sidfena(.245, .15, .16, 12, .32, 'spets', farg=KLAR, op=(.65, .3)), buken=[sidfena(.3, .96, .11, 36, .36, 'spets', farg=KLAR)], oga=(.105, -.18, .03, SILVER), gall=.215, mun=dict(l=.036, lut=.35), lager=[fjall(.022, .4)], glans=.42), kw)


def drak(f=('#7a2a1c', '#c86a4a', '#fff0e0'), **kw):
    """drakfiskar: långa giftiga ryggtaggar och bröstfenor som solfjädrar. fjader = hur fria strålarna är (0 hel solfjäder, 1 fria spröt)"""
    fr = kw.pop('fjader', .6); pl = kw.pop('fenl', .5); rl = kw.pop('taggl', .3); bandf = kw.pop('bandf', f[0]); hudf = kw.pop('hudf', f[2]); nb = kw.pop('nb', 6); ns = kw.pop('ns', 11); eg = kw.pop('mer', None)
    def solfjader(b, x, y, l, a0, a1, n, op=1):
        L = b.F.L; ut = ''; ra = []
        def stral(i): a = math.radians(lerp(a0, a1, i / (n - 1))); ll = l * L * (1 - .3 * abs(i / (n - 1) - .42) ** 1.5); q = math.radians(16) * (1 if a1 > a0 else -1); return (x - math.cos(a - q) * ll * .5, y + math.sin(a - q) * ll * .5, x - math.cos(a) * ll, y + math.sin(a) * ll)
        ra = [stral(i) for i in range(n)]; mitt = [stral(i + .5) for i in range(n - 1)]; b.extra_pts += [(r[2], r[3]) for r in ra]
        Q = lambda r, u: tuple((1 - u) ** 2 * c + 2 * u * (1 - u) * m + u * u * e for c, m, e in ((x, r[0], r[2]), (y, r[1], r[3])))
        for i in range(n - 1):      # huden mellan strålarna, med band
            A, B = ra[i], ra[i + 1]; um = 1 - fr * .72; N = 40
            for k in range(N):
                u0, u1 = k / N * um, (k + 1.15) / N * um; z = lambda u: Q(mitt[i], u * (1 - (.06 + .1 * fr) * (u / um) ** 6)); p = [Q(A, u0), Q(A, u1), z(u1), Q(B, u1), Q(B, u0), z(u0)]; m = (k + .5) / N * um * nb; ut += f'<path d="M {P(p)} Z" fill="{bandf if m % 1 < .52 else hudf}" opacity="{(.95 - .3 * k / N) * op:.2f}"/>'
        ut = f'<g filter="url(#b1)">{ut}</g>'
        for r in ra:
            v = [Q(r, u) for u in np.linspace(0, 1, 26)]; h = []
            for k, (px, py) in enumerate(v): d = v[min(k + 1, 25)]; c = v[max(k - 1, 0)]; dx, dy = d[0] - c[0], d[1] - c[1]; m = math.hypot(dx, dy) or 1; w = L * .0052 * (1 - k / 27) ** .5; h.append((px - dy / m * w, py + dx / m * w, px + dy / m * w, py - dx / m * w))
            for k in range(25): a, c = h[k], h[k + 1]; m = k / 25 * nb; ut += f'<path d="M {a[0]:.1f} {a[1]:.1f} L {c[0]:.1f} {c[1]:.1f} L {c[2]:.1f} {c[3]:.1f} L {a[2]:.1f} {a[3]:.1f} Z" fill="{bandf if m % 1 < .52 else hudf}" stroke="{bandf if m % 1 < .52 else hudf}" stroke-width=".8"/>'
        return ut
    def taggar(b):
        F = b.F; s = ''; L = F.L
        for i in range(ns):
            u = i / (ns - 1); t = .235 + .4 * u; x, y = F.pos(t, -.9); h = rl * L * (.72 + .28 * math.sin(math.pi * (u * .8 + .18))) * (1 - .45 * max(0, u - .7) / .3); a = 78 + u * 34; r = math.radians(a); ex, ey = x + math.cos(r) * h, y - math.sin(r) * h; b.extra_pts.append((ex, ey)); N = 14
            hx, hy = x - .048 * L, y + 2; s += f'<path d="M {x:.0f} {y:.0f} L {lerp(x, ex, .8):.0f} {lerp(y, ey, .8):.0f} Q {lerp(hx, ex, .42):.0f} {lerp(hy, ey, .42):.0f} {hx:.0f} {hy:.0f} Z" fill="{hudf}" opacity=".55"/>'
            for k in range(N): u0, u1 = k / N, (k + 1.1) / N; w = L * .011 * (1 - .8 * u0); s += f'<path d="M {lerp(x, ex, u0):.1f} {lerp(y, ey, u0):.1f} L {lerp(x, ex, u1):.1f} {lerp(y, ey, u1):.1f}" stroke="{bandf if (u0 * nb) % 1 < .55 else hudf}" stroke-width="{w:.1f}"/>'
        return s
    def bak(b): x, y = b.F.pos(.3, .3); return taggar(b) + f'<g opacity=".78">{solfjader(b, x, y, pl * .92, 8, 66, 9)}</g>'
    def fram(b):
        x, y = b.F.pos(.3, .3); s = solfjader(b, x, y, pl, -8, 78, 13); F = b.F; g = lambda t, v, a, l, c: spro(b, *F.pos(t, v), a, l * F.L, 13, c, f[2], 12, .5)
        return s + g(.115, -.92, 62, .1, f[1]) + g(.03, .5, -62, .05, f[1]) + g(.07, .8, -80, .06, f[1]) + (eg(b) if eg else '')
    return bas(dict(L=700, nos=.62, topp=[(0, -.01), (.06, .05), (.15, .115), (.28, .165), (.45, .165), (.7, .105), (.9, .062), (1, .056)], buk=[(0, .05), (.05, .075), (.16, .115), (.32, .145), (.52, .135), (.75, .09), (.92, .058), (1, .056)], farg=[(0, f[1]), (.5, mix(f[1], f[2], .5)), (1, f[2])], bak=bak, fram=fram,
        rygg=[fena(.66, .9, [(0, .09), (.3, .2), (.7, .19), (1, .05)], lut=(.45, .8), farg=(f[1], f[2]), op=(.75, .35), prick=(26, bandf, .007, .011))], under=[fena(.62, .87, [(0, .08), (.3, .19), (.7, .18), (1, .05)], lut=(.45, .8), farg=(f[1], f[2]), op=(.75, .35), prick=(24, bandf, .007, .011))], stjart=stjart('rund', .25, .13, farg=(f[1], f[2]), op=(.75, .35), prick=(26, bandf, .007, .011)),
        brost=None, buken=[sidfena(.36, .95, .24, 52, .42, farg=(f[1], f[2]), op=(.9, .6), rand=[(.25, .07, bandf), (.5, .06, bandf), (.75, .06, bandf)])], oga=(.135, -.38, .032, ('#ffd8a0', '#c8642a', '#3a1008')), gall=.25, gallstyrka=.5, mun=dict(l=.095, lut=.35, w=3.6), lager=[]), kw)


def kardinal(f1='#b8a890', f2='#e8dcc8', h=.15, **kw):
    """kardinalfiskar: små nattfiskar med stora ögon och två ryggfenor"""
    fg = (f1, f2)
    return bas(dict(L=780, nos=.62, topp=[(0, .0), (.05, h * .46), (.15, h * .82), (.31, h), (.5, h * .86), (.72, h * .5), (.9, .046), (1, .044)], buk=[(0, .035), (.05, h * .52), (.17, h * .84), (.35, h * .96), (.53, h * .82), (.73, h * .46), (.9, .044), (1, .044)],
        rygg=[fena(.31, .46, [(0, .09), (.3, .15), (.7, .1), (1, .02)], lut=.4, farg=fg, op=(.8, .45), taggar=1.0, n=7, bagig=.4), fena(.52, .67, [(0, .11), (.25, .14), (.7, .09), (1, .04)], lut=.5, farg=fg, op=(.75, .35))], under=[fena(.53, .68, [(0, .1), (.25, .13), (.7, .085), (1, .035)], lut=.5, farg=fg, op=(.75, .35), taggar=2)],
        stjart=stjart('gaffel', .2, .15, .4, farg=fg, op=(.8, .4)), brost=sidfena(.29, .18, .18, 12, .42, farg=KLAR, op=(.6, .25)), buken=[sidfena(.31, .96, .14, 40, .42, 'spets', farg=fg, op=(.8, .4))], oga=(.14, -.18, .05, SILVER), gall=.265, gallstyrka=.6, mun=dict(l=.09, lut=.38), lager=[fjall(.036, .4)], glans=.42), kw)


def murana(f, r=.058, **kw):
    """muränor: tjocka ålar i en slinga, med gapet på glänt"""
    ln = kw.pop('ln', [(0, .0), (.07, .012), (.16, .01), (.27, -.055), (.37, -.165), (.48, -.225), (.6, -.19), (.68, -.08), (.75, .03), (.85, .07), (.94, .04), (1.0, -.03), (1.06, -.075)]); td = kw.pop('tand', 9); ff = kw.pop('fenf', (f[0], f[1])); eg = kw.pop('mer', None); mf = kw.pop('fen', .85); hv = kw.pop('huvud', 1.0)
    def fram(b):
        F = b.F; L = F.L; x, y = NOSE + F.cap_rx * .6, F.cap_cy + r * L * .12; l = .098 * L; s = f'<path d="M {x+8:.0f} {y:.0f} Q {x-l*.5:.0f} {y+4:.0f} {x-l:.0f} {y+r*L*.32:.0f} Q {x-l*.45:.0f} {y+r*L*.5:.0f} {x:.0f} {y+r*L*.34:.0f} Q {x+14:.0f} {y+r*L*.18:.0f} {x+8:.0f} {y:.0f} Z" fill="#3a1418"/><path d="M {x-l*.75:.0f} {y+r*L*.32:.0f} Q {x-l*.4:.0f} {y+r*L*.24:.0f} {x-4:.0f} {y+r*L*.3:.0f}" stroke="#c86a70" stroke-width="7" fill="none" opacity=".7"/>'
        s += tander([(x + 3 - i * l * .8 / td, y + 2 + i * i * .09) for i in range(td)], 11, w=.45) + tander([(x - 2 - i * l * .74 / td, y + r * L * .345 + i * .5) for i in range(td - 1)], 8, True, w=.45)
        return s + spro(b, x - 2, y - r * L * .52, 38, 17, 9, f[1], f[2]) + (eg(b) if eg else '')
    return bas(dict(L=820, linje=ln, radie=[(0, r * .42, r * .52), (.03, r * .78 * hv, r * .74), (.07, r * 1.08 * hv, r * .95), (.12, r * 1.16 * hv, r * 1.02), (.18, r, r), (.4, r * .98, r), (.65, r * .8, r * .8), (.82, r * .5, r * .5), (.93, r * .26, r * .26), (1, r * .05, r * .05)], nos=.8, nose_cap=.7, farg=[(0, f[0]), (.45, f[1]), (1, f[2])], morkkant=.5, glans=.36,
        rygg=[fena(.12, .995, [(0, .0), (.05, r * mf * .55), (.12, r * mf), (.6, r * mf), (.8, r * mf * .8), (.93, r * mf * .45), (1, .003)], lut=.3, farg=ff, op=(1, .9), n=60, monster=True, mop=.85)], under=[fena(.46, .995, [(0, -.012), (.06, -.002), (.2, r * mf * .6), (.6, r * mf * .6), (.88, r * mf * .4), (1, .003)], lut=.3, farg=ff, op=(1, .9), n=40, monster=True, mop=.85)], stjart=None, brost=None, buken=[], fram=fram,
        egna=lambda b: (lambda q: f'<ellipse cx="{q[0]:.0f}" cy="{q[1]:.0f}" rx="9" ry="13" fill="#140c08" opacity=".85"/><ellipse cx="{q[0]+6:.0f}" cy="{q[1]:.0f}" rx="3" ry="11" fill="#fff" opacity=".25"/>')(b.F.pos(.165, .12)), oga=(.052, -.42, .0125, GULD), gall=0, mun=None, nasa=0, lager=[]), kw)


def fladdermus(f1='#6a7078', f2='#b0b6ba', h=.36, up=.42, ned=.4, **kw):
    """fladdermusfiskar: tallriksrunda med väldiga segel"""
    fg = (f1, f2); fk = kw.pop('fenk', {})
    return bas(dict(L=600, nos=.45, topp=[(0, .01), (.05, h * .42), (.14, h * .74), (.28, h * .97), (.44, h), (.64, h * .85), (.83, h * .47), (.95, .1), (1, .09)], buk=[(0, .06), (.05, h * .42), (.16, h * .74), (.32, h * .97), (.48, h), (.67, h * .82), (.84, h * .44), (.95, .098), (1, .09)],
        rygg=[fena(.25, .96, [(0, .05), (.2, .2), (.42, up), (.6, up * .82), (.85, up * .4), (1, .03)], lut=(.6, 1.0), farg=fg, op=(1, .92), taggar=4, bagig=.1, n=26, monster=True, mop=.9, **fk)], under=[fena(.42, .96, [(0, .05), (.2, .2), (.4, ned), (.6, ned * .8), (.85, ned * .38), (1, .03)], lut=(.6, 1.0), farg=fg, op=(1, .92), n=22, monster=True, mop=.9, **fk)],
        stjart=stjart('rak', .2, .18, farg=fg, runda=.05), brost=sidfena(.33, .1, .15, 14, .8, farg=fg, op=(.7, .35)), buken=[sidfena(.34, .95, .4, 48, .28, 'spets', farg=fg, op=(1, .92))], oga=(.15, -.28, .038, GULD), gall=.29, gallstyrka=.7, mun=dict(l=.045, lut=.3), lager=[fjall(.02, .3)]), kw)


def tonfisk(f1='#2a3e5a', f2='#5a7290', h=.125, **kw):
    """tonfiskar och makrillar: spolformade, med småfenor framför en månformad stjärt. smaf = (antal upptill, nertill, färg)"""
    fg = (f1, f2); sm = kw.pop('smaf', (9, 8, '#e8c840')); ko = kw.pop('kol', f1); mb = kw.pop('mer_bak', None); t0 = kw.pop('smat', (.69, .67)); sl = kw.pop('smal', .042)
    def bak(b):
        F = b.F; L = F.L; s = mb(b) if mb else ''
        for sg, n, tt in ((-1, sm[0], t0[0]), (1, sm[1], t0[1])):
            for i in range(n): t = lerp(tt, .955, i / max(1, n - 1)); x, y = F.pos(t, sg * .9); l = L * sl * (1 - .3 * i / n); s += f'<path d="M {x+l*.25:.0f} {y:.0f} Q {x-l*.3:.0f} {y+sg*l*.75:.0f} {x-l*1.05:.0f} {y+sg*l*.72:.0f} Q {x-l*.75:.0f} {y+sg*l*.3:.0f} {x-l*.5:.0f} {y:.0f} Z" fill="{sm[2]}" stroke="rgba(20,22,30,.45)" stroke-width="1.5"/>'
        return s
    def fram(b):
        x, y = b.F.pos(1, 0); L = b.F.L; return f'<path d="M {x+.075*L:.0f} {y:.0f} Q {x+.02*L:.0f} {y-.017*L:.0f} {x-.035*L:.0f} {y-1:.0f} Q {x+.02*L:.0f} {y+.015*L:.0f} {x+.075*L:.0f} {y:.0f} Z" fill="{ko}" opacity=".9"/><path d="M {x+.06*L:.0f} {y-2:.0f} Q {x+.02*L:.0f} {y-.011*L:.0f} {x-.02*L:.0f} {y-2:.0f}" stroke="#fff" stroke-width="2.4" fill="none" opacity=".4"/>'
    return bas(dict(L=850, nos=.7, topp=[(0, .0), (.05, h * .38), (.14, h * .7), (.3, h * .97), (.42, h), (.6, h * .82), (.8, h * .38), (.94, .017), (1, .015)], buk=[(0, .018), (.05, h * .42), (.15, h * .74), (.32, h * .98), (.44, h), (.62, h * .8), (.8, h * .37), (.94, .017), (1, .015)], glans=.5,
        rygg=[fena(.3, .5, [(0, .1), (.12, .115), (.45, .055), (1, .015)], lut=.5, farg=fg, taggar=1.0, n=12, bagig=.25), fena(.53, .62, [(0, .07), (.4, .14), (1, .03)], lut=1.0, farg=fg, op=(1, .95), n=9)], under=[fena(.57, .66, [(0, .07), (.4, .135), (1, .03)], lut=1.0, farg=fg, op=(1, .95), n=9)],
        stjart=stjart('mane', .2, .225, .74, farg=fg, op=(1, .95), buk=.72), brost=sidfena(.275, .1, .22, 10, .24, 'spets', farg=fg, op=(.95, .75)), buken=[sidfena(.31, .97, .09, 30, .4, 'spets', farg=fg)], oga=(.1, -.12, .021, SILVER), gall=.24, mun=dict(l=.075, lut=.14), bak=bak, fram=fram, lager=[]), kw)


def sken(b, pts, farg='#7fe8ff', w=.05, op=.5):
    """mjukt sken längs en linje (t, v), läggs bakom eller framför kroppen"""
    p = [b.F.pos(t, v) for t, v in pts]; k = w * b.F.L; b.extra_pts += [(x, y + s * k * 1.4) for x, y in p for s in (-1, 1)]; return f'<path d="M {P(p)}" stroke="{farg}" stroke-width="{k:.0f}" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="{op}" filter="url(#b16)"/>'


def lyktrad(rader, r=.006, farg='#7fe8ff', karna='#ffffff', o=1):
    """rader av ljusorgan: rader = [((t0, v0), (t1, v1), antal)]"""
    return lambda b: ''.join(lysa(b, *b.F.pos(lerp(a[0], c[0], i / max(1, n - 1)), lerp(a[1], c[1], i / max(1, n - 1))), r * b.F.L, farg, karna, o) for a, c, n in rader for i in range(n))


def marlin(f1='#1c3a7a', f2='#4a7ac8', **kw):
    """marliner och segelfiskar: spjut på nosen och hög ryggfena. spjut = (längd, bredd), under = underkäkens längd"""
    fg = (f1, f2); sl, sb = kw.pop('spjut', (.27, .026)); uk = kw.pop('kake', .075); sf = kw.pop('spjutf', (f1, '#8a94a8')); eg = kw.pop('mer', None); bf = kw.pop('bukspro', (.16, f1))
    def fram(b):
        F = b.F; L = F.L; x, y = NOSE - 18, F.cap_cy; k = sb * L; s = f'<path d="M {x-6:.0f} {y-k*.62:.0f} C {x+sl*L*.3:.0f} {y-k*.5:.0f}, {x+sl*L*.7:.0f} {y-k*.3:.0f}, {x+sl*L:.0f} {y-k*.12:.0f} L {x+sl*L*.99:.0f} {y+k*.06:.0f} C {x+sl*L*.6:.0f} {y+k*.12:.0f}, {x+sl*L*.3:.0f} {y+k*.2:.0f}, {x-6:.0f} {y+k*.2:.0f} Z" fill="{lin(b, 0, y-k*.6, 0, y+k*.25, [(0, sf[0]), (.45, sf[1]), (1, morkare(sf[0], .2))])}" stroke="rgba(10,14,30,.3)" stroke-width="1.4"/>'
        s += f'<path d="M {x-4:.0f} {y+k*.24:.0f} L {x+uk*L:.0f} {y+k*.3:.0f} Q {x+uk*L*.5:.0f} {y+k*.75:.0f} {x-10:.0f} {y+k*.86:.0f} Z" fill="{lin(b, 0, y, 0, y+k, [(0, "#8a94a4"), (1, "#e8ecf0")])}" stroke="rgba(10,14,30,.3)" stroke-width="1.4"/><path d="M {x+uk*L:.0f} {y+k*.25:.0f} L {x-.07*L:.0f} {y+k*.42:.0f}" stroke="rgba(12,12,20,.7)" stroke-width="3" stroke-linecap="round" fill="none"/>'
        b.extra_pts += [(x + sl * L + 4, y)]; X, Y = F.pos(.245, .9); s += spro(b, X, Y, 212, bf[0] * L, 9, bf[1], '#3a4a6a', 12, .4) + spro(b, X - 8, Y - 2, 206, bf[0] * L * .92, 8, bf[1], '#3a4a6a', 10, .4)
        x, y = F.pos(1, 0); return s + ''.join(f'<path d="M {x+.05*L:.0f} {y+sg*7:.0f} Q {x+.01*L:.0f} {y+sg*15:.0f} {x-.03*L:.0f} {y+sg*9:.0f} Q {x+.01*L:.0f} {y+sg*7:.0f} {x+.05*L:.0f} {y+sg*7:.0f} Z" fill="{morkare(f1, .35)}"/>' for sg in (-1, 1)) + (eg(b) if eg else '')
    return bas(dict(L=800, nos=.8, topp=[(0, .008), (.05, .034), (.12, .074), (.22, .108), (.36, .112), (.6, .082), (.86, .03), (1, .021)], buk=[(0, .018), (.05, .038), (.13, .068), (.26, .096), (.42, .098), (.64, .072), (.87, .028), (1, .021)], glans=.55, farg=[(0, '#14285a'), (.28, '#24489a'), (.44, '#5a86c8'), (.58, '#c8d8e8'), (.8, '#f0f4f8'), (1, '#ffffff')],
        rygg=[fena(.16, .74, [(0, .07), (.06, .16), (.16, .1), (.4, .06), (.8, .045), (1, .02)], lut=(.35, .6), farg=fg, op=(1, .92), n=34), fena(.86, .92, [(0, .02), (.5, .04), (1, .015)], lut=.9, farg=fg, n=6)], under=[fena(.62, .74, [(0, .05), (.2, .095), (.6, .035), (1, .012)], lut=.6, farg=fg, op=(1, .92), n=11), fena(.86, .92, [(0, .02), (.5, .036), (1, .012)], lut=.9, farg=fg, n=6)],
        stjart=stjart('mane', .2, .25, .8, farg=fg, op=(1, .95), buk=.74), brost=sidfena(.235, .45, .19, 20, .24, 'spets', farg=fg, op=(1, .88)), buken=[], oga=(.085, -.12, .0215, ('#e8ecf0', '#7a8aa0', '#141c2c')), gall=.2, gallfarg=None, mun=None, nasa=0, fram=fram, lager=[]), kw)
