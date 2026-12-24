"""Delar upp en fisk i lager: kroppen, varje fena, ögonen och allt annat för sig.

Fiskarnas ritningar (fishgen.py, saga/rita_saga.py och världarnas former.py) ger en färdig svg. Här får deras metoder ett omslag som märker varje
del i svg:n med <g data-l="nr"> och sparar formen (strålarnas fästen och spetsar, gällockets kant, munnen, ögat). Ljus, skuggor, fjäll och strålar i
svg:n kastas: dem gör ljus.py på nytt i 3D. Det som blir kvar är fiskens egna färger och mönster, så att varje art är sig lik.

    I = Instrument(modul)      en gång per process, modul = världens former.py (eller None för Norden)
    scen = I.scen(p, rita)     -> dict(vy, defs, lager=[...], kropp=..., F=...)"""
import math, re, os, sys
import xml.etree.ElementTree as ET
import numpy as np

HAR = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HAR, '..'))
import fishgen
from fishgen import NOSE, CY, lerp

NS = 'http://www.w3.org/2000/svg'; ET.register_namespace('', NS)
TAL = re.compile(r'[MLQCZmlqcza]|-?\d*\.?\d+(?:e-?\d+)?')


def plan(d, n=10):
    """svg-bana -> punkter (M, L, Q, C, Z och små bokstäver). Bara den första delfiguren"""
    T = TAL.findall(d); i = 0; k = None; x = y = 0.; ut = []
    def tal():
        nonlocal i; v = float(T[i]); i += 1; return v
    while i < len(T):
        if T[i].isalpha():
            k = T[i]; i += 1
            if k in 'Zz': break
            if k == 'M' and len(ut) > 1: break
        r = k.islower(); ox, oy = (x, y) if r else (0, 0); K = k.upper()
        if K in 'ML': x, y = tal() + ox, tal() + oy; ut.append((x, y)); k = 'L' if k == 'M' else 'l' if k == 'm' else k
        elif K == 'Q':
            a, b, c, e = (tal() + o for o in (ox, oy, ox, oy)); ut += [((1 - u) ** 2 * x + 2 * u * (1 - u) * a + u * u * c, (1 - u) ** 2 * y + 2 * u * (1 - u) * b + u * u * e) for u in np.linspace(0, 1, n + 1)[1:]]; x, y = c, e
        elif K == 'C':
            a, b, c, e, f, g = (tal() + o for o in (ox, oy, ox, oy, ox, oy)); ut += [((1 - u) ** 3 * x + 3 * u * (1 - u) ** 2 * a + 3 * u * u * (1 - u) * c + u ** 3 * f, (1 - u) ** 3 * y + 3 * u * (1 - u) ** 2 * b + 3 * u * u * (1 - u) * e + u ** 3 * g) for u in np.linspace(0, 1, n + 1)[1:]]; x, y = f, g
        else: raise ValueError(k)
    return np.array(ut, float)


def bana(svg):
    m = re.search(r'\bd="([^"]+)"', svg); return m.group(1)


def fran_defs(b, cid):
    for s in b.defs[::-1]:
        m = re.search(rf'<clipPath id="{cid}"><path d="([^"]+)"', s)
        if m: return m.group(1)


def lapp_av(d, bas, tip, start=6):
    """en fenas kant -> (fästet, framkanten, ytterkanten, bakkanten), var och en som punkter. tip = strålarnas spetsar i ordning"""
    K = plan(d); bas, tip = np.array(bas, float), np.array(tip, float); A = [0]; j = 0
    for t in tip:                                  # var på kanten varje spets sitter
        q = np.hypot(*(K[j:] - t).T); k = int(np.argmin(q[:max(12 * 3, 1)])) if len(A) > 1 else int(np.argmin(q[:start])); k = int(np.argmin(q)) if q[k] > 3 and q.min() < 1.5 else k; j += k; A.append(j)
    A = A[1:]; yt = [K[A[0]]]; u = [0.]
    for i in range(1, len(A)):
        a, c = A[i - 1], A[i]; seg = K[a + 1:c + 1] if c > a else tip[i][None]; n = len(seg); yt += list(seg); u += [(i - 1 + (k + 1) / n) / (len(A) - 1) for k in range(n)]
    return dict(bas=bas, yt=np.array(yt), u=np.array(u), n=len(tip))


def stjart_av(d, px, ya, yb):
    """stjärtens kant -> övre framkanten, bakkanten och den nedre framkanten"""
    K = plan(d, 16); o, n = int(np.argmin(K[:, 1])), int(np.argmax(K[:, 1]))
    if o > n: K = K[::-1]; o, n = int(np.argmin(K[:, 1])), int(np.argmax(K[:, 1]))
    return dict(ovan=K[:o + 1], yt=K[o:n + 1], ned=K[n:][::-1])


_BAK = ((0, 1), (.18, .962), (.38, .835), (.58, .615), (.76, .365), (.9, .135), (1, 0))
def _profil(F, t, depth, which, _g=fishgen.Fish.f):
    """kroppens höjd för de fiskar som bara har top, bot och tm: fylligare bakåt än fishgens, som en riktig fisk"""
    if t <= F.tm: return _g(F, t, depth, which)
    pr = min(F.ped / depth, 1.); s = (t - F.tm) / (1 - F.tm); return pr + (1 - pr) * float(_BF(min(max(s, 0), 1))) ** F.taper
from scipy.interpolate import PchipInterpolator
_BF = PchipInterpolator(*zip(*_BAK)); fishgen.Fish.f = _profil


class Instrument:
    def __init__(s, modul=None):
        s.M = modul; B = fishgen.Builder; s.lapp(B)
        import rita_saga
        for m in {id(x): x for x in (modul, rita_saga) if x is not None}.values(): s.extra(m)
        if modul is not None:
            n = os.path.basename(os.path.dirname(modul.__file__)); getattr(s, n)(modul)
        s.b = None

    @staticmethod
    def mark(b, slag, svg, **k):
        if not hasattr(b, 'inf'): b.inf = []
        b.inf.append(dict(slag=slag, **k)); Instrument.nu = b; return f'<g data-l="{len(b.inf)-1}">{svg}</g>'

    @staticmethod
    def ny(b):
        """en ny fisk börjar ritas"""
        if not hasattr(b, 'inf'): b.inf = []
        Instrument.nu = b

    def omslag(s, C, namn, f):
        if namn in C.__dict__: g = C.__dict__[namn]; setattr(C, namn, lambda b, *a, **k: f(b, g, *a, **k))

    def extra(s, m):
        """gemensamt för modulernas lösa funktioner: inget än, men här kan delar märkas"""

    # ---------------- fishgen (Norden, och det som världarna ärver) ----------------
    def lapp(s, B):
        M = s.mark
        def fin_decor(b, g, spec, cid, bases, tips): b._fena = (cid, bases, tips); return g(b, spec, cid, bases, tips)
        def fin(b, g, spec, side):
            q = dict(spec, ray='none'); ut = g(b, q, side)
            if spec.get('prof') == 'spines': return M(b, 'del', ut, hog=.7)
            cid, bas, tip = b._fena; d = fran_defs(b, cid); n = len(tip); t = n if spec.get('prof') == 'spiny' or spec.get('scallop') else 0
            if spec.get('norays'): return M(b, 'fena', ut, form=lapp_av(d, bas, tip), taggar=0, slat=True, sida=side)
            return M(b, 'fena', ut, form=lapp_av(d, bas, tip), taggar=t, sida=side, stral=spec.get('ray'), fram=bool(spec.get('front')))
        def tail(b, g):
            tp = b.p.get('tail', {}); gam = tp.get('ray'); tp['ray'] = 'none'; ut = g(b)
            if gam is None: tp.pop('ray')
            else: tp['ray'] = gam
            if not ut: return ut
            F = b.F; d = bana(ut); return M(b, 'stjart', ut, form=stjart_av(d, F.ped_x, F.yt(1), F.yb(1)), haj=tp.get('type') == 'hetero', stral=gam)
        def pectoral(b, g):
            sp = b.p.get('pec')
            if not sp: return ''
            F = b.F; t, v, l, ang = sp.get('t', .22), sp.get('v', .35), sp['size'] * 1.12, sp.get('ang', 12); x, y = F.x(t), F.axis(t) + v * F.bot * F.f(t, F.bot, 'bot'); return s.solfjader(b, x, y, l, ang, sp.get('spread', 1), sp.get('col', ('#c98a35', '#f0c070')), sp.get('op', (.7, .2)), sp.get('spots'), sp.get('ray'), bool(b.p.get('slits')))
        def patterns(b, g): return M(b, 'mon', g(b))
        def head(b, g):
            g(b); b.galle = s.fg_gal(b); b.mun_ = s.fg_mun(b); return ''
        def eye(b, g, t, v, r, iris):
            F = b.F; x = F.x(t); y = F.axis(t) - v * (F.axis(t) - F.yt(t)); return M(b, 'oga', g(b, t, v, r, iris), x=x, y=y, r=r, iris=iris, pupill=b.p['eye'].get('pupil', .55))
        def build(b, g):
            s.ny(b)
            if b.p.get('extra_body') and 'data-l' not in b.p['extra_body']: b.p['extra_body'] = M(b, 'mon', b.p['extra_body'])
            return g(b)
        for n, f in dict(build=build, fin_decor=fin_decor, fin=fin, tail=tail, pectoral=pectoral, patterns=patterns, head=head, eye=eye).items(): s.omslag(B, n, f)

    def solfjader(s, b, x, y, l, ang, spr, col, op, spots=None, stral=None, haj=False):
        """en ny bröstfena: smal vid fästet, rundad som en solfjäder"""
        n = 11; hb = l * .115; lf = PchipInterpolator((0, .12, .35, .6, .85, 1), (.86, .97, 1., .90, .70, .50) if not haj else (.8, .97, 1, .78, .5, .3)); bas, tip = [], []
        for i in range(n):
            u = i / (n - 1); a = math.radians(ang + lerp(-17, 40, u) * spr); r = l * float(lf(u)); bx, by = x + 5 - 7 * math.sin(math.pi * u), y + (u - .5) * 2 * hb; bas.append((bx, by)); tip.append((bx - r * math.cos(a), by + r * math.sin(a)))
        b.extra_pts += tip; d = f'M {bas[0][0]:.1f} {bas[0][1]:.1f} L {tip[0][0]:.1f} {tip[0][1]:.1f} {fishgen.catmull(tip)}L {fishgen.P(bas[::-1])} Z'; g, c = b.nid('pn'), b.nid('pn'); e = tip[n // 3]; op = (max(op[0], .8), max(op[1], .5))
        b.defs.append(f'<linearGradient id="{g}" x1="{x:.0f}" y1="{y:.0f}" x2="{e[0]:.0f}" y2="{e[1]:.0f}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="{col[0]}" stop-opacity="{op[0]}"/><stop offset="1" stop-color="{col[1]}" stop-opacity="{op[1]}"/></linearGradient><clipPath id="{c}"><path d="{d}"/></clipPath>'); ut = f'<path d="{d}" fill="url(#{g})"/>'
        if spots:
            c0, ant, r = spots; R = b.F.rng; ut += f'<g clip-path="url(#{c})" fill="{c0}" opacity=".75">'
            for _ in range(ant): i = R.randrange(n); u = R.uniform(.2, .92); ut += f'<circle cx="{lerp(bas[i][0], tip[i][0], u):.1f}" cy="{lerp(bas[i][1], tip[i][1], u):.1f}" r="{r*R.uniform(.7, 1.2):.1f}"/>'
            ut += '</g>'
        return s.mark(b, 'fena', ut, form=lapp_av(d, bas, tip), taggar=0, sida='brost', stral=stral, fram=True, slat=haj, haj=haj)

    @staticmethod
    def fg_gal(b):
        F, p = b.F, b.p; tg = p.get('gill', .2); ut = {}
        if tg:
            xg = F.x(tg); yt, yb = F.yt(tg), F.yb(tg); D = yb - yt; bow = p.get('gill_bow', .17) * D
            q = lambda u, a, b_, c, d: (1 - u) ** 3 * a + 3 * u * (1 - u) ** 2 * b_ + 3 * u * u * (1 - u) * c + u ** 3 * d; U = np.linspace(0, 1, 30)
            ut['kant'] = np.stack([q(U, xg + 8, xg - bow, xg - bow, xg + 12), q(U, yt + D * .06, lerp(yt, yb, .3), lerp(yt, yb, .7), yb - D * .03)], 1); ut['t'] = tg; ut['rod'] = p.get('gill_col', '#d0704a')
        if p.get('slits'): n, t0, h = p['slits']; ut['spring'] = [(F.x(t0 + i * .018), lerp(F.axis(t0 + i * .018), F.yt(t0 + i * .018), h * .5), lerp(F.axis(t0 + i * .018), F.yb(t0 + i * .018), h * .6)) for i in range(n)]
        if p.get('pores'): n, t0 = p['pores']; ut['hal'] = [(F.x(t0 + i * .022), F.axis(t0 + i * .022) - .15 * (F.axis(t0 + i * .022) - F.yt(t0 + i * .022))) for i in range(n)]
        return ut

    @staticmethod
    def fg_mun(b):
        F, p = b.F, b.p; m = p.get('mouth', {})
        if m.get('sucker'): return dict(sug=m['sucker'], x=NOSE + F.cap_rx * .2, y=F.cap_cy + m['sucker'] * .4)
        ml = m.get('len', .07) * F.L; nx, ny = NOSE + F.cap_rx * .9 - m.get('back', 0) * F.L, F.cap_cy + m.get('drop', 0); te = p['eye'].get('t', .075)
        return dict(a=(nx, ny), b=(nx - ml, ny + ml * m.get('slope', .08)), lapp=m.get('lips'), nas=(lerp(NOSE, F.x(te), .5), F.axis(.03) - (F.axis(.03) - F.yt(.03)) * .55 - 6), under=m.get('back', 0) > .02)

    # ---------------- världarna ----------------
    def nordamerika(s, m):
        M = s.mark; C = m.Bygge
        def head(b, g):
            fishgen.Builder.head(b); return M(b, 'mon', ''.join(m.MONSTER[q[0]](b, *q[1:]) for q in b.p.get('over', [])))
        def patterns(b, g):
            f = fishgen.Builder.__dict__['patterns']; b_ = b; ut = g(b); return M(b, 'mon', re.sub(r'<g data-l="\d+">', '<g>', ut))
        def tail(b, g):
            tp = b.p.get('tail', {})
            if tp.get('type') != 'form': return g(b)
            gam = tp.get('ray'); tp['ray'] = 'none'; ut = g(b); tp.pop('ray') if gam is None else tp.update(ray=gam); F = b.F
            return M(b, 'stjart', ut, form=stjart_av(bana(ut), F.ped_x, F.yt(1), F.yb(1)), haj=False, stral=gam)
        for n, f in dict(head=head, patterns=patterns, tail=tail).items(): s.omslag(C, n, f)

    def afrika(s, m):
        M = s.mark; C = m.Bygg; m.kroppmask = lambda b, g: g      # det som inte är kropp görs genomskinligt i ljus.py
        def head(b, g):
            fishgen.Builder.head(b); p, F = b.p, b.F; b.mun_['tjock'] = p.get('lapp'); return ''
        def patterns(b, g): ut = g(b); return M(b, 'mon', re.sub(r'<g data-l="\d+">', '<g>', ut))
        def _yta(b, g, d, kd, bas, tips, spec, sg):
            ut = g(b, d, kd, bas, tips, dict(spec, ray='none', taggfarg='none'), sg); nt = round(spec.get('tagg', 1 if spec.get('prof') == 'spiny' else 0) * (len(bas) - 1)); b._yt = True
            return M(b, 'fena', ut, form=lapp_av(d, bas, tips), taggar=nt + 1 if nt else 0, slat=bool(spec.get('norays')), sida='back' if sg < 0 else 'belly', stral=spec.get('ray'))
        def fin(b, g, spec, side): return re.sub(r'(</g>)<path d="M [^"]*" stroke="none"[^>]*/>$', r'\1', g(b, dict(spec, taggfarg='none'), side))
        for n, f in dict(head=head, patterns=patterns, _yta=_yta, fin=fin).items(): s.omslag(C, n, f)

    def amazonas(s, m):
        M = s.mark; C = m.Rit
        def fena(b, g, q, sida):
            p0 = len(b.extra_pts); d0 = len(b.defs); r = dict(q, stral='none'); tom = b.tom; trad = []; stor = r.pop('stor', None)
            ut = g(b, r, sida); d = bana(ut); K = plan(d); t0, t1 = q['t']; F = b.F; n = q.get('n') or max(7, min(40, round(abs(t1 - t0) * F.L / 17))); tip = b.extra_pts[p0:p0 + n]; ned = q.get('in', 9); T = [lerp(t0, t1, i / (n - 1)) for i in range(n)]
            bas = [(F.x(t), (F.yt(t) + ned) if sida == 'rygg' else (F.yb(t) - ned)) for t in T]; nt = int(q.get('tagg', 0) * n); ut = M(b, 'fena', ut, form=lapp_av(d, bas, tip), taggar=nt, slat=bool(q.get('slat')), sida='back' if sida == 'rygg' else 'belly', stral=q.get('stral'), fram=bool(q.get('framfor')))
            if stor: col, w = stor; a, c = bas[0], tip[0]; ut += M(b, 'del', m.horn(b, a[0], a[1], math.degrees(math.atan2(a[1] - c[1], c[0] - a[0])), math.hypot(a[0] - c[0], a[1] - c[1]) * 1.02, w, col, 6 if sida == 'rygg' else -6), hog=.8)
            return ut
        def stjart(b, g):
            q = b.p.get('stjart')
            if not q: return ''
            b.p['stjart'] = dict(q, stral='none', trad=[]); ut = g(b); b.p['stjart'] = q; F = b.F; ut = M(b, 'stjart', ut, form=stjart_av(bana(ut), F.ped_x, F.yt(1), F.yb(1)), haj=q.get('typ') == 'haj', stral=q.get('stral'))
            if q.get('trad'): ut += M(b, 'del', ''.join(b.tom(b.stjartspets[0 if sg < 0 else 1][0] + 12, b.stjartspets[0 if sg < 0 else 1][1] - sg * 5, 180 - sg * -16, L_, sg * -14, 9, c) for sg, L_, c in q['trad']), hog=.7)
            return ut
        def brost(b, g, q=None):
            q = q or b.p.get('brost')
            if not q: return ''
            if isinstance(q, list): return ''.join(b.brost(x) for x in q)
            p0 = len(b.extra_pts); stor = q.get('stor'); n = q.get('n', 10); r = dict(q, stral='none'); r.pop('stor', None); ut = g(b, r); tip = b.extra_pts[p0:p0 + n]; ut = re.sub(r'<g clip-path="url\(#cBody\)"><path[^>]*/></g>', '', ut, count=1); ut = re.sub(r'<ellipse[^>]*filter="url\(#b4\)"/>$', '', ut); K = plan(bana(ut)); bas = K[-n:][::-1]
            ut = M(b, 'fena', ut, form=lapp_av(bana(ut), bas, tip), taggar=0, sida='brost', stral=q.get('stral'), fram=True, slat=q.get('stral') == 'rgba(0,0,0,0)')
            if stor: F = b.F; l, vin, vid = q.get('l', 105), q.get('vin', 14), q.get('vid', 46); x, y = F.x(q.get('t', .24)), F.y(q.get('t', .24), q.get('v', .3)); ut += M(b, 'del', m.horn(b, x + 6, y - l * q.get('bas', .13) * .5, 180 + vin - vid * .3, l * .98, stor[1], stor[0], 6), hog=.8)
            return ut
        def monster(b, g, lista): return M(b, 'mon', g(b, lista)) if lista else ''
        def huvud(b, g):
            g(b); F, p = b.F, b.p; b.galle = {}; q = p.get('gal', {})
            if q is not None:
                t = q.get('t', .22); v0, v1 = q.get('v', (-.62, .86)); y0, y1 = F.y(t, v0), F.y(t * .93, v1); x = F.x(t); o = q.get('boj', .16) * (y1 - y0); K = plan(f'M {x+o*.55} {y0} C {x-o*.5} {lerp(y0,y1,.18)}, {x-o*1.05} {lerp(y0,y1,.42)}, {x-o*.72} {lerp(y0,y1,.62)} C {x-o*.4} {lerp(y0,y1,.82)}, {x+o*1.1} {lerp(y0,y1,.94)}, {x+o*2.6} {y1}', 14); b.galle = dict(kant=K, t=t, rod=q.get('rod'), styrka=q.get('styrka', 1), slat=q.get('slat'))
            if p.get('galspringor'): n, t0, dt, v0, v1 = p['galspringor']; b.galle['spring'] = [(F.x(t0 + i * dt), F.y(t0 + i * dt, v0), F.y(t0 + i * dt, v1)) for i in range(n)]
            return ''
        def munnen(b, g):
            F, q = b.F, b.p.get('mun', {}); b.mun_ = None
            if q is None: return ''
            l = q.get('l', .07) * F.L; nx, ny = b.munpunkt(); o = (b.p.get('oga') or b.p.get('blick') or (.1,))[0] * .5; b.mun_ = dict(a=(nx, ny), b=(nx - l, ny + l * q.get('lut', .1)), lapp=q.get('lapp'), kake=q.get('kake'), w=q.get('w', 3.2), nas=(F.x(o), F.y(o, -.5)) if q.get('nas', True) else None, under=q.get('bak', 0) > .02); return ''
        def fjall(b, g): return ''
        def ogat(b, g, t, v, q, iris=m.GULD, pupill=.55, ring=None): F = b.F; return M(b, 'oga', g(b, t, v, q, iris, pupill, ring), x=F.x(t), y=F.y(t, v), r=q, iris=iris, pupill=pupill, ring=ring)
        def bygg(b, g):
            s.ny(b)
            e = b.p.get('kropp')
            if e: b.p['kropp'] = lambda x: M(x, 'mon', e(x))
            return g(b)
        for n, f in dict(bygg=bygg, fena=fena, stjart=stjart, brost=brost, monster=monster, huvud=huvud, munnen=munnen, fjall=fjall, ogat=ogat).items(): s.omslag(C, n, f)

    def korallhavet(s, m):
        M = s.mark; C = m.Bygg
        def vav(b, g, stralar, q, kontur=None):
            ut = g(b, stralar, dict(q, stral='none'), kontur); d = re.findall(r'\bd="([^"]+)"', ut)[-1]; B, Mi, S = zip(*stralar); K = plan(d, 12); f = lapp_av(d, B, S, 12); q0 = [tuple((1 - t) ** 2 * B[i][k] + 2 * t * (1 - t) * Mi[i][k] + t * t * S[i][k] for k in (0, 1)) for i in (0,) for t in np.linspace(0, 1, 14)]; q1 = [tuple((1 - t) ** 2 * B[-1][k] + 2 * t * (1 - t) * Mi[-1][k] + t * t * S[-1][k] for k in (0, 1)) for t in np.linspace(0, 1, 14)]
            f['ovan'], f['ned'] = np.array(q0), np.array(q1); f['mitt'] = np.array(stralar, float); nt = q.get('taggar', 0) or 0; nt = round(nt * len(S)) if nt <= 1 else int(nt)
            return M(b, 'fena', ut, form=f, taggar=nt, sida={'fena': 'back', 'stjart': 'stjart', 'sida': 'brost'}.get(q.get('slag'), 'brost'), stral=q.get('stral'), slat=(q.get('stral') or '').replace(' ', '') in ('none', 'rgba(0,0,0,0)') or q.get('sw', 1) == 0, haj=q.get('typ') == 'haj' and not q.get('benig'))
        def gall(b, g):
            g(b); F, p = b.F, b.p; tg = p.get('gall', .2); b.galle = {}
            if tg: djup = abs(F.yb(tg) - F.yt(tg)) if isinstance(F, m.Rak) else 2 * F.hmax; bow = p.get('gallbage', .16) * djup / F.L; b.galle = dict(kant=np.array([F.pos(tg - .008 + bow * max(0, math.sin(math.pi * (v + .9) / 1.86)) ** .8, v) for v in np.linspace(-.86, .94, 30)]), t=tg, rod=p.get('gallfarg', '#d0704a'), styrka=p.get('gallstyrka', 1), slat=not p.get('forlock', 1))
            return ''
        def munnen(b, g):
            F, p = b.F, b.p; q = p.get('mun', {}); b.mun_ = None
            if q is None: return ''
            L = F.L; ml = q.get('l', .06) * L; nx, ny = NOSE + F.cap_rx * .9 - q.get('bak', 0) * L, F.cap_cy + q.get('ned', 0) * L; o = p.get('oga') or (.08, -.4); t, v = (o[0] if isinstance(o, list) else o)[:2]
            b.mun_ = dict(a=(nx, ny), b=(nx - ml, ny + ml * q.get('lut', .15)), lapp=q.get('lapp') and q['lapp'][0], tjock=q.get('lapp') and q['lapp'][1] * L, w=q.get('w', 3.2), nas=F.pos(t * .52, max(-.62, v * .8)) if p.get('nasa', 1) else None, under=q.get('bak', 0) > .02); return ''
        def ogat(b, g, t, v, r, iris=m.GULD, pupill=.55, avlang=1, sken=None): x, y = b.F.pos(t, v); return M(b, 'oga', g(b, t, v, r, iris, pupill, avlang, sken), x=x, y=y, r=r * b.F.L, iris=iris, pupill=pupill, avlang=avlang, sken=sken)
        def skugga(b, g, d, kropp, djup): b.duk = d; return d.rgb
        def fjall(storlek=.03, op=.5, t=(.2, 1), v=(-1, 1), mork='#14190a', ljus='#fffbe0', prick=None, kant=None):      # fjällen ritas i ljus.py, här sparas bara hur de ser ut
            def f(d): d.F.__dict__.setdefault('fj', []).append(dict(storlek=storlek, op=op, t=t, v=v, prick=prick, kant=kant))
            return f
        m.fjall = fjall
        def rita(b, g, *a):
            s.ny(b); e = b.p.get('egna')
            if e: b.p['egna'] = lambda x: M(x, 'mon', e(x))
            ut = g(b, *a); fria = getattr(getattr(e, '__code__', None), 'co_freevars', ())
            if 'slits' in fria: n, t0, dt, v0, v1 = e.__closure__[fria.index('slits')].cell_contents; b.p['springor'] = n; b.galle = dict(getattr(b, 'galle', None) or {}, spring=[(b.F.pos(t0 + i * dt, 0)[0], b.F.pos(t0 + i * dt, v0)[1], b.F.pos(t0 + i * dt, v1)[1]) for i in range(n)])
            return ut
        for n, f in dict(rita=rita, vav=vav, gall=gall, munnen=munnen, ogat=ogat, skugga=skugga).items(): s.omslag(C, n, f)

    def urtiden(s, m): s.korallhavet(m)      # samma motor

    @staticmethod
    def sago(C):
        """Amazonas sagofiskar: delarna i vanlig ordning, bakom, på och framför kroppen"""
        def ihop(b, defs0, bak, kropp, fram): bak2, inne, fram2 = b.p['delar'](b); pa = f'<g clip-path="url(#cBody)">{inne if b.p.get("smycken") or not inne else Instrument.mark(b, "mon", inne)}</g>'; return defs0, f'{bak2}{bak}{kropp}{Instrument.mark(b, "del", pa) if b.p.get("smycken") else pa}{fram}{fram2}'
        C.ihop = ihop

    # ---------------- svg -> lager ----------------
    def scen(s, p, svgtext):
        """svgtext = det ritfunktionen gav. Samma ordning som i svg:n, bakifrån och fram"""
        b = Instrument.nu; p = b.p if b is not None else p; rot = ET.fromstring(svgtext); vb = [float(x) for x in rot.get('viewBox').split()]; q = lambda n: f'{{{NS}}}{n}'; defs = ''.join(ET.tostring(e, 'unicode') for d in rot.findall(q('defs')) for e in d); lager = []; ramar = []
        skriv = lambda e: ET.tostring(e, 'unicode')
        if b is None: return dict(id=p['id'], p=p, b=None, F=None, vy=vb, defs=defs, lager=[dict(slag='hel', svg=''.join(skriv(e) for e in rot if e.tag != q('defs')))], gal={}, mun=None)      # en helt egen ritning
        def oppna(e): return '<' + e.tag.split('}')[1] + ''.join(f' {k.split("}")[-1]}="{v}"' for k, v in e.attrib.items()) + '>'
        def lagg(slag, svg, inf=None):
            hel = ''.join(oppna(e) for e in ramar) + svg + '</g>' * len(ramar)
            if slag == 'ra' and lager and lager[-1]['slag'] == 'ra': lager[-1]['svg'] += hel; return
            lager.append(dict(inf or {}, slag=slag, svg=hel))
        def har(e): return e.get('data-l') is not None or any(har(x) for x in e)
        kropp = []
        def i_kroppen(e): R = [oppna(x) for x in ramar]; kropp.append(''.join(R).replace(' clip-path="url(#cBody)"', '') + skriv(e) + '</g>' * len(R))      # utan kroppens kant, så att färgen räcker ända ut
        def ga(e, inne=False):
            if e.tag == q('defs'): return
            nr = e.get('data-l')
            if nr is not None:
                i = b.inf[int(nr)]
                if i['slag'] == 'mon': i_kroppen(e); return
                lagg(i['slag'], skriv(e), i); return
            c = e.get('clip-path') or ''
            if not inne and c == 'url(#cBody)':      # kroppen
                lagg('kropp', ''); ramar.append(e)
                for x in e: ga(x, True)
                ramar.pop(); return
            if e.tag == q('g') and har(e):
                if p.get('uppner') and 'scale(1 -1)' in (e.get('transform') or ''): e.attrib.pop('transform')      # ljus.py vänder på bilden
                ramar.append(e)
                for x in e: ga(x, inne)
                ramar.pop(); return
            if inne:
                if e.tag == q('image'): i_kroppen(e)      # korallhavets färger
                return
            if e.get('fill') == 'url(#gBody)': return
            lagg('ra', skriv(e))
        for e in rot: ga(e)
        n = [i for i, l in enumerate(lager) if l['slag'] == 'kropp']
        for i in n[1:][::-1]: del lager[i]
        if n: lager[n[0]].update(svg=''.join(kropp))
        return dict(id=p.get('id', '?'), p=p, b=b, F=b.F, vy=vb, defs=defs, lager=lager, gal=getattr(b, 'galle', {}) or {}, mun=getattr(b, 'mun_', None))
