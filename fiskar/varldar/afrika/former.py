"""Ritmotorn för Afrikas fiskar: samma ljus, skuggor, fjäll, öga och gällock som ../../verktyg/fishgen.py (Builder), men med
    upp, ner     kroppens form som punkter [(t, höjd)] över och under axeln (t = 0 vid nosen, 1 vid stjärten), så att en ciklid blir en ciklid
    axel, vag    böjd axel [(t, ned)] och (höjd, antal, fas) för nosar som pekar neråt och ålar som slingrar sig
    fenor        höjden och lutningen som punkter, taggstrålar, kanter, ränder, prickar, äggfläckar och trådar (se fin)
    stjart       runda, raka, kluvna, lyrformade och spetsiga stjärtar (se tail)
    pattern      fler mönster i kroppens egna koordinater (t längs fisken, v = -1 rygg till 1 buk), se patterns
rita(p) ger (svg, (bredd, höjd)) till fiskar/varldar/rita.py. Fiskar som inte är fiskformade (rockor, sjöhästen) har egna funktioner längst ner."""
import math, random, re, zlib
import fishgen
from fishgen import Builder, Fish, CY, NOSE, P, catmull, lerp
from rita_saga import lin, rad, horn, kurva, lock, sloja, stjarna, tander, sken, r as rg


def glatt(pts):
    """mjuk kurva genom punkterna som aldrig skjuter över (monoton kubisk)"""
    X = [q[0] for q in pts]; Y = [q[1] for q in pts]; n = len(X)
    if n == 1: return lambda x: Y[0]
    h = [X[i + 1] - X[i] for i in range(n - 1)]; d = [(Y[i + 1] - Y[i]) / h[i] for i in range(n - 1)]; m = [0] * n
    m[0], m[-1] = d[0], d[-1]
    for i in range(1, n - 1):
        if d[i - 1] * d[i] > 0: w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    def f(x):
        if x <= X[0]: return Y[0]
        if x >= X[-1]: return Y[-1]
        i = 0
        while x > X[i + 1]: i += 1
        s = (x - X[i]) / h[i]
        return (Y[i] * (1 + 2 * s) * (1 - s) ** 2 + h[i] * m[i] * s * (1 - s) ** 2 + Y[i + 1] * s * s * (3 - 2 * s) + h[i] * m[i + 1] * s * s * (s - 1))
    return f


def bitar(pts): return ['C' + q for q in catmull(pts).split('C')[1:]]


def spline(pts):
    """naturlig kubisk spline: rundare än glatt, till kroppens form"""
    X = [q[0] for q in pts]; Y = [q[1] for q in pts]; n = len(X) - 1; h = [X[i + 1] - X[i] for i in range(n)]; c = [0] * (n + 1); l, mu, z = [1], [0], [0]
    for i in range(1, n): l.append(2 * (X[i + 1] - X[i - 1]) - h[i - 1] * mu[-1]); mu.append(h[i] / l[-1]); z.append((3 * ((Y[i + 1] - Y[i]) / h[i] - (Y[i] - Y[i - 1]) / h[i - 1]) - h[i - 1] * z[-1]) / l[-1])
    for j in range(n - 1, -1, -1): c[j] = z[j] - mu[j] * c[j + 1]
    def f(x):
        x = min(max(x, X[0]), X[-1]); i = 0
        while i < n - 1 and x > X[i + 1]: i += 1
        q = x - X[i]; d = (c[i + 1] - c[i]) / 3 / h[i]; b = (Y[i + 1] - Y[i]) / h[i] - h[i] * (c[i + 1] + 2 * c[i]) / 3
        return Y[i] + b * q + c[i] * q * q + d * q ** 3
    return f


def som_f(v): return glatt(v) if isinstance(v, (list, tuple)) else (lambda u: v)


def blanda(a, b, k):
    A, B = [int(a[i:i + 2], 16) for i in (1, 3, 5)], [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    return '#' + ''.join(f'{round(lerp(x, y, k)):02x}' for x, y in zip(A, B))


def farg_vid(stopp, v):
    for (a, c), (b, d) in zip(stopp, stopp[1:]):
        if v <= b: return blanda(c, d, max(0, (v - a) / ((b - a) or 1)))
    return stopp[-1][1]


class Kropp(Fish):
    def __init__(self, p):
        super().__init__(p)
        self.fu = self.fn = None
        if p.get('upp'):                              # i roten ur t, så att nosen blir rund av sig själv
            self.fu, self.fn = (spline([(math.sqrt(t), h) for t, h in p[k]]) for k in ('upp', 'ner'))
        self.ax = glatt(p['axel']) if p.get('axel') else None

    def axis(self, t):
        y = super().axis(t)
        if self.ax: y += self.ax(t)
        if self.p.get('vag'): h, n, fas = self.p['vag']; y += h * (math.sin(2 * math.pi * n * t + fas) - math.sin(fas)) * min(1, t / .16)
        return y

    def yt(self, t): return self.axis(t) - self.fu(math.sqrt(max(0, t))) if self.fu else super().yt(t)
    def yb(self, t): return self.axis(t) + self.fn(math.sqrt(max(0, t))) if self.fn else super().yb(t)

    def f(self, t, depth, which):
        if not self.fu: return super().f(t, depth, which)
        return (self.fn if which == 'bot' else self.fu)(math.sqrt(max(0, t))) / depth

    def body_path(self):                              # som i fishgen, men rund mot stjärtfenan
        d = super().body_path(); y0, y1 = self.yt(1), self.yb(1); r_ = (y1 - y0) / 2; x = self.x(1); a = self.p.get('avslut', .42)
        pts = [(x - r_ * a * math.sin(math.pi * i / 10), y0 + (y1 - y0) * (1 - math.cos(math.pi * i / 10)) / 2) for i in range(1, 10)]; n = 2 * self.N + 2; alla = self.bbox_pts
        self.bbox_pts = alla[:self.N + 1] + pts + alla[self.N + 1:]
        return 'M ' + P(self.bbox_pts) + ' Z'

    def pt(self, t, v):
        a = self.axis(t); return self.x(t), a + (v * (a - self.yt(t)) if v < 0 else v * (self.yb(t) - a))


class Bygg(Builder):
    def __init__(self, p):
        self.p = p; self.F = Kropp(p); self.defs = []; self.uid = 0; self.extra_pts = []; self.fr = random.Random(p['seed'] + 7)

    def sudd(self, st):
        """suddighet i px → filter"""
        if not st: return ''
        k = f'q{str(st).replace(".", "_")}'
        if k not in self.sudda: self.sudda.add(k); self.defs.append(f'<filter id="{k}" filterUnits="userSpaceOnUse" x="-900" y="-700" width="3300" height="2300"><feGaussianBlur stdDeviation="{st}"/></filter>')
        return f' filter="url(#{k})"'
    @property
    def sudda(self):
        if not hasattr(self, '_s'): self._s = set()
        return self._s

    # ---------- fenor ----------
    def fin(self, spec, side):
        """t=(från, till)   h = höjd, eller [(u, höjd)] längs fenan (u 0–1)   lean = lutning bakåt, eller [(u, lutning)]
        tagg = hur stor del som är taggstrålar (0–1), med inåtböjd hud emellan (scallop)   col = färger från fästet till kanten, op = täckning
        kant = [(färg, bredd, täckning)] ytterst   rand = [(q, bredd, färg, täckning)] längs med fenan (q 0 vid fästet, 1 ytterst)
        rader = [(q, färg, radie, täckning)] prickar i rader   agg = [(u, q, radie)] äggfläckar   flack = [(u, q, rx, ry, färg, täckning)]   sadel = [(u, halv bredd, till q, färg, täckning)] kroppens tvärband upp i fenan
        trad = [(u, längd, lutning, bredd)] förlängda strålar   spots = (färg, antal, radie) strött"""
        F = self.F; t0, t1 = spec['t']; lang = abs(F.x(t1) - F.x(t0)); n = spec.get('n') or max(5, round(lang / spec.get('tat', 19)) + 1); h = spec['h']
        sg = -1 if side == 'back' else 1; inset = spec.get('inset', 7); us = [i / (n - 1) for i in range(n)]
        bas = [(F.x(t), (F.yt(t) + inset) if side == 'back' else (F.yb(t) - inset)) for t in (lerp(t0, t1, u) for u in us)]
        if isinstance(h, (list, tuple)): hs = [glatt(h)(u) for u in us]
        else: hs = self.fin_heights(spec.get('prof', 'round'), n, h)
        lf = som_f(spec.get('lean', .35)); tips = [(bx - lf(u) * hh - 3, by + sg * hh) for (bx, by), hh, u in zip(bas, hs, us)]
        self.extra_pts += tips
        nt = round(spec.get('tagg', 1 if spec.get('prof') == 'spiny' else 0) * (n - 1)); sc = spec.get('scallop', .2)
        kd = f'M {tips[0][0]:.1f} {tips[0][1]:.1f} '; mjuk = bitar(tips)
        for i in range(1, n):
            a, b_, ba, bb = tips[i - 1], tips[i], bas[i - 1], bas[i]; mx, my = (lerp((a[k] + b_[k]) / 2, (ba[k] + bb[k]) / 2, sc) for k in (0, 1)); kd += f'Q {mx:.1f} {my:.1f} {b_[0]:.1f} {b_[1]:.1f} ' if i <= nt else mjuk[i - 1]
        d = f'M {bas[0][0]:.1f} {bas[0][1]:.1f} L {kd[2:]}L {P(bas[::-1])} Z'
        s = self._yta(d, kd, bas, tips, spec, sg)
        if nt:                                        # taggarna är grövre än de mjuka strålarna
            s += f'<path d="{" ".join(f"M {b[0]:.1f} {b[1]:.1f} L {t[0]:.1f} {t[1]:.1f}" for b, t in list(zip(bas, tips))[:nt + 1])}" stroke="{spec.get("taggfarg", spec.get("ray", "rgba(40,30,15,.5)"))}" stroke-width="{spec.get("tw", 3)}" fill="none" stroke-linecap="round"/>'
        return s

    def _yta(self, d, kd, bas, tips, spec, sg):
        """det alla fenor har gemensamt: färg, strålar, kanter och mönster inom d. kd = ytterkanten"""
        col = spec.get('col', ('#6f7334', '#b8a768')); op = spec.get('op', (.92, .6)); n = len(bas); m = n // 2; s = ''; k = len(col) - 1
        if len(op) != len(col): op = [lerp(op[0], op[-1], i / k) for i in range(k + 1)]
        A, B = spec.get('gr') or ((bas[m][0], sum(b[1] for b in bas) / n), (tips[m][0], max((t[1] * sg for t in tips)) * sg))
        g = lin(self, A[0], A[1], A[0] if not spec.get('gr') else B[0], B[1], [(i / k, c, o) for i, (c, o) in enumerate(zip(col, op))]); cid = self.nid('fk'); self.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
        s += f'<path d="{d}" fill="{g}"/><g clip-path="url(#{cid})">'
        if spec.get('langs'): x0, x1 = bas[0][0], min(t[0] for t in tips); s += f'<path d="{d}" fill="{lin(self, x0, 0, x1, 0, spec["langs"])}"/>'
        mix = lambda q, L=None: [(lerp(b[0], t[0], q), lerp(b[1], t[1], q)) for b, t in zip(bas, tips)]
        for q, w, c, o in spec.get('rand', []): L = mix(q); s += f'<path d="M {L[0][0]:.1f} {L[0][1]:.1f} {catmull(L)}" fill="none" stroke="{c}" stroke-width="{w}" opacity="{o}"{self.sudd(1.2)}/>'
        for u, bb, qq, c, o in spec.get('sadel', []):      # kroppens tvärband som fortsätter upp i fenan
            def vid(q, u):
                L = mix(q); i = max(0, min(u * (n - 1), n - 1.001)); j = int(i); return lerp(L[j][0], L[j + 1][0], i - j), lerp(L[j][1], L[j + 1][1], i - j)
            s += f'<path d="M {P([vid(qq * k / 6, u - bb * (1 - .45 * k / 6)) for k in range(7)] + [vid(qq * k / 6, u + bb * (1 - .45 * k / 6)) for k in range(6, -1, -1)])} Z" fill="{c}" stroke="{c}" stroke-width="5" stroke-linejoin="round" opacity="{o}"{self.sudd(2.5)}/>'
        for u, q, rx, ry, c, o in spec.get('flack', []): i = min(u * (n - 1), n - 1.001); j = int(i); L = mix(q); x, y = lerp(L[j][0], L[j + 1][0], i - j), lerp(L[j][1], L[j + 1][1], i - j); s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx}" ry="{ry}" fill="{c}" opacity="{o}"{self.sudd(3)}/>'
        for nr, (q, c, rr, o) in enumerate(spec.get('rader', [])):
            L = mix(q); s += f'<g fill="{c}" opacity="{o}">' + ''.join(f'<ellipse cx="{(a[0]+b[0])/2:.1f}" cy="{(a[1]+b[1])/2:.1f}" rx="{rr*1.1:.1f}" ry="{rr:.1f}"/>' for i, (a, b) in enumerate(zip(L, L[1:])) if spec.get('glesa', 1) == 1 or (i + nr) % spec['glesa'] == 0) + '</g>'
        if spec.get('spots'):
            c, ant, rr = spec['spots']; s += f'<g fill="{c}" opacity=".8">'
            for _ in range(ant): i = self.fr.randrange(n - 1); q = self.fr.uniform(.1, .92); k_ = self.fr.random(); L = mix(q); s += f'<circle cx="{lerp(L[i][0], L[i+1][0], k_):.1f}" cy="{lerp(L[i][1], L[i+1][1], k_):.1f}" r="{rr*self.fr.uniform(.7,1.25):.1f}"/>'
            s += '</g>'
        for c, w, o in spec.get('kant', []): s += f'<path d="{kd}" fill="none" stroke="{c}" stroke-width="{w*2}" opacity="{o}" stroke-linejoin="round"{self.sudd(1.2)}/>'
        if not spec.get('norays'):
            ray = spec.get('ray', 'rgba(40,30,15,.42)'); b_ = ''
            for i, (b, t) in enumerate(zip(bas, tips)):
                b_ += f'M {b[0]:.1f} {b[1]:.1f} Q {(b[0]+t[0])/2+2:.1f} {(b[1]+t[1])/2:.1f} {lerp(b[0], t[0], .97):.1f} {lerp(b[1], t[1], .97):.1f} '
                if spec.get('gren', 1) and i < n - 1:       # strålarna delar sig ytterst
                    t2 = tips[i + 1]; mx, my = lerp(b[0], t[0], .5), lerp(b[1], t[1], .5); b_ += f'M {mx:.1f} {my:.1f} L {lerp(t[0], t2[0], .42):.1f} {lerp(t[1], t2[1], .42):.1f} '
            s += f'<path d="{b_}" stroke="{ray}" stroke-width="{spec.get("rw", 1.7)}" fill="none" stroke-linecap="round"/>'
        s += f'<path d="M {P(bas)}" stroke="rgba(20,15,5,.3)" stroke-width="16" fill="none"{self.sudd(6)}/></g>'
        for u, q, rr in spec.get('agg', []):          # honorna tar dem för sina egna ägg (munruvarna)
            i = min(u * (n - 1), n - 1.001); j = int(i); L = mix(q); x, y = lerp(L[j][0], L[j + 1][0], i - j), lerp(L[j][1], L[j + 1][1], i - j); c = spec.get('aggfarg', ('#ffd23a', '#f08a1c'))
            s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rr*1.35:.1f}" fill="rgba(255,255,255,.35)"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{rr}" fill="{rad(self, x-rr*.3, y-rr*.3, rr*1.3, [(0, c[0]), (1, c[1])])}"/>'
        s += f'<path d="{d}" fill="none" stroke="rgba(30,25,10,.2)" stroke-width="1.3"/>'
        for u, l, le, w in spec.get('trad', []):
            i = round(u * (n - 1)); (bx, by), (tx, ty) = bas[i], tips[i]; e = (tx - l * le / math.hypot(1, le), ty + sg * l / math.hypot(1, le)); mx, my = lerp(bx, tx, .6), lerp(by, ty, .6); self.extra_pts.append(e)
            s += f'<path d="M {mx-w:.1f} {my:.1f} Q {tx-w*.6:.1f} {ty+sg*l*.1:.1f} {e[0]:.1f} {e[1]:.1f} Q {tx+w:.1f} {ty+sg*l*.05:.1f} {mx+w:.1f} {my:.1f} Z" fill="{spec.get("tradfarg", col[-1])}" opacity=".9"/>'
        if spec.get('lead'): s += f'<path d="M {bas[0][0]:.1f} {bas[0][1]:.1f} L {tips[0][0]:.1f} {tips[0][1]:.1f}" stroke="{spec["lead"]}" stroke-width="{spec.get("lw", 7)}" stroke-linecap="round" opacity=".95"/>'
        if spec.get('pigg'):                          # hård tagg framför fenan (malarna): (färg, bredd, sågtänder)
            c, w, sag = spec['pigg']; (x0, y0), (x1, y1) = bas[0], tips[0]; x1, y1 = lerp(x0, x1, spec.get('pl', 1.02)), lerp(y0, y1, spec.get('pl', 1.02)); self.extra_pts.append((x1, y1)); L = math.hypot(x1 - x0, y1 - y0); nx, ny = (y1 - y0) / L, -(x1 - x0) / L
            s += f'<path d="M {x0+nx*w:.1f} {y0+ny*w:.1f} L {x1:.1f} {y1:.1f} L {x0-nx*w:.1f} {y0-ny*w:.1f} Z" fill="{lin(self, x0+nx*w, y0+ny*w, x0-nx*w, y0-ny*w, [(0, blanda(c, "#ffffff", .45)), (.4, c), (1, blanda(c, "#000000", .45))])}" stroke="rgba(25,18,8,.4)" stroke-width="1.2"/>'
            if sag: s += '<path d="' + ' '.join(f'M {lerp(x0,x1,q)-nx*w*(1-q):.1f} {lerp(y0,y1,q)-ny*w*(1-q):.1f} l {-nx*5+(x1-x0)/L*-3:.1f} {-ny*5+(y1-y0)/L*-3:.1f}' for q in [i / 9 for i in range(1, 8)]) + f'" stroke="{blanda(c, "#000000", .3)}" stroke-width="2.4" stroke-linecap="round"/>'
        return s

    def tail(self):
        """typ: rund, rak, gaffel, luna, lyra, spets, tvabukt   len, h = längd och halva höjden   fork = hur djupt den är kluven
        lobkant = (färg, bredd): kant längs lobernas utsidor   band = [(q, bredd, färg, täckning)] tvärs över   ovre, nedre = extra färg på halvorna"""
        tp = self.p.get('tail', {}); typ = tp.get('type', 'gaffel')
        if typ == 'none': return ''
        if typ in ('hetero', 'point', 'forked', 'truncate', 'rounded'): return super().tail()
        F = self.F; l, h = tp.get('len', 170), tp.get('h', 150); px = F.ped_x; ya, yb = F.yt(1), F.yb(1); cy = (ya + yb) / 2 + tp.get('dy', 0); n = tp.get('n', 17); fk = tp.get('fork', .5)
        U = [i / (n - 1) * 2 - 1 for i in range(n)]; un = tp.get('undre', 1)      # undre = den nedre lobens storlek
        def spets(u):
            a = abs(u); k = un if u > 0 else 1
            if typ == 'rund': return px - l * (1 - .46 * a ** 2.4), cy + h * math.sin(u * 1.45) / math.sin(1.45)
            if typ == 'spets': return px - l * (1 - .82 * a ** 1.25), cy + h * math.sin(u * 1.3) / math.sin(1.3)
            if typ == 'rak': return px - l * (1 - .07 * a ** 6 + tp.get('bukt', 0) * (a ** 2 - 1)), cy + h * u
            if typ == 'tvabukt': return px - l * (1 - .1 * math.cos(u * 2 * math.pi) * -1 - .1 - .06 * (a > .93)), cy + h * u
            return px - l * (1 - fk * (1 - a ** tp.get('p', 1.15))) * lerp(1, k, a), cy + h * u * (k if u > 0 else 1) * (1 - .0 * a)
        tips = [spets(u) for u in U]; bas = [(px + 12, lerp(ya + 3, yb - 3, (u + 1) / 2)) for u in U]; self.extra_pts += tips
        b1, b2, bu = tips[0], tips[-1], tp.get('bul', .18)
        kd = f'M {b1[0]:.1f} {b1[1]:.1f} ' + catmull(tips)
        c1 = lambda T, y, s_: f'C {px-l*.12:.1f} {y-s_*h*.03:.1f}, {lerp(px, T[0], .55):.1f} {lerp(y, T[1], .62 + bu)-0:.1f}, {T[0]:.1f} {T[1]:.1f}'
        rnd = tp.get('rnd', 9)
        ut_o, ut_n = c1(b1, ya + 2, 1), f'C {lerp(px, b2[0], .55):.1f} {lerp(yb, b2[1], .62 + bu):.1f}, {px-l*.12:.1f} {yb+h*.03:.1f}, {px+12:.1f} {yb-3:.1f}'
        d = f'M {px+12:.1f} {ya+3:.1f} {ut_o} ' + kd[kd.index('C'):] + ut_n + ' Z'
        spec = dict(tp, gr=((px + 10, cy), (px - l, cy)), col=tp.get('col', ('#8a7a3a', '#b0782f')), op=tp.get('op', (.95, .72))); spec.pop('kant', None)
        s0 = self._yta(d, kd, bas, tips, dict(spec, kant=tp.get('kant', []), rand=tp.get('band', []), flack=[], trad=[]), 1)
        cid = self.nid('tk'); self.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>'); ex = ''
        for nyckel, y0, y1 in (('ovre', cy, cy - h), ('nedre', cy, cy + h)):
            if tp.get(nyckel): c, o = tp[nyckel]; ex += f'<rect x="{px-l*1.3:.0f}" y="{min(y0,y1)-60:.0f}" width="{l*1.5:.0f}" height="{h+60:.0f}" fill="{lin(self, 0, y0, 0, y1, [(0, c, 0), (.5, c, o), (1, c, o)])}"/>'
        if tp.get('lobkant'): c, w = tp['lobkant']; ex += f'<path d="M {px+12:.1f} {ya+3:.1f} {ut_o} M {b2[0]:.1f} {b2[1]:.1f} {ut_n}" fill="none" stroke="{c}" stroke-width="{w*2}"{self.sudd(1.2)}/>'
        for x, y, rx, ry, c, o in tp.get('flackar', []): ex += f'<ellipse cx="{px-l*x:.1f}" cy="{cy+h*y:.1f}" rx="{rx}" ry="{ry}" fill="{c}" opacity="{o}"{self.sudd(3)}/>'
        if ex: s0 += f'<g clip-path="url(#{cid})">{ex}</g>'
        for u, L, w in tp.get('trad', []):             # långa spetsar på loberna
            i, j = (0, 1) if u < 0 else (n - 1, n - 2); (x, y), (x2, y2) = tips[i], tips[j]; s_ = 1 if u > 0 else -1; e = (x - L, y + s_ * L * tp.get('tradlut', .12)); self.extra_pts.append(e)
            s0 += f'<path d="M {x+3:.1f} {y:.1f} Q {lerp(x, e[0], .45):.1f} {lerp(y, e[1], .3):.1f} {e[0]:.1f} {e[1]:.1f} Q {lerp(x2, e[0], .3):.1f} {lerp(y2, e[1], .55):.1f} {x2+3:.1f} {y2:.1f} Z" fill="{tp.get("tradfarg", spec["col"][-1])}" opacity=".9"/>'
        return s0

    # ---------- mönster ----------
    def patterns(self):
        """Alla mönster i fishgen, och dessutom (t längs fisken, v = -1 rygg till 1 buk, sudd i px):
        ('tvar', [(t, bredd i t, v0, v1)], färg, täckning, sudd, båge)       tvärband
        ('lang', [(v, halva bredden i v, t0, t1)], färg, täckning, sudd)     längsband som följer kroppen
        ('falt', [(t, v), ...], färg, täckning, sudd)                        en egen form
        ('linje', [(t, v), ...], färg, bredd, täckning, sudd)
        ('rutnat', antal i längd, [v ...], färg, radie, täckning, (t0, t1), form)   prickar i rader, en per fjäll. form = bredd mot höjd
        ('flackar', antal, färg, (r0, r1), (t0, t1), (v0, v1), täckning, sudd, ring)   strödda men aldrig på varandra. ring = färgen runt om
        ('nat', cellens storlek, färg, täckning, (t0, t1), (v0, v1), glipa)   giraffmönster
        ('tona', [(t, färg, täckning)])                                      färg som växlar längs fisken"""
        F, ut, gamla = self.F, [], []
        for q in self.p.get('pattern', []):
            k = q[0]
            if k not in ('tvar', 'lang', 'falt', 'linje', 'rutnat', 'flackar', 'nat', 'tona', 'rutfjall', 'natfjall'):
                bak = self.p['pattern']; self.p['pattern'] = [q]; ut.append(super().patterns()); self.p['pattern'] = bak; continue
            if k == 'tvar':
                _, L, c, o, su, *b = q; b = b[0] if b else 0; s = ''
                for t, w, v0, v1 in L:
                    V = [lerp(v0, v1, i / 14) for i in range(15)]; A, B = [], []
                    for i, v in enumerate(V):
                        ww = w / 2 * (1 - .32 * abs(i / 7 - 1) ** 3); tt = t + b * math.sin(math.pi * i / 14); A.append(F.pt(max(0, tt - ww), v)); B.append(F.pt(min(1, tt + ww), v))
                    s += f'M {A[0][0]:.1f} {A[0][1]:.1f} {catmull(A)}L {B[-1][0]:.1f} {B[-1][1]:.1f} {catmull(B[::-1])}Z '
                ut.append(f'<path d="{s}" fill="{c}" opacity="{o}"{self.sudd(su)}/>')
            elif k == 'lang':
                _, L, c, o, su = q; s = ''
                for v, dv, t0, t1 in L:
                    T = [lerp(t0, t1, i / 40) for i in range(41)]; sm = lambda i: min(1, i / 4 + .25, (40 - i) / 4 + .35); A = [F.pt(t, max(-1.05, v - dv * sm(i))) for i, t in enumerate(T)]; B = [F.pt(t, min(1.05, v + dv * sm(i))) for i, t in enumerate(T)]
                    s += f'M {P(A)} L {P(B[::-1])} Z '
                ut.append(f'<path d="{s}" fill="{c}" opacity="{o}"{self.sudd(su)}/>')
            elif k == 'falt':
                _, L, c, o, su = q; A = [F.pt(*x) for x in L]; A = A + A[:1]; ut.append(f'<path d="M {A[0][0]:.1f} {A[0][1]:.1f} {catmull(A)}Z" fill="{c}" opacity="{o}"{self.sudd(su)}/>')
            elif k == 'linje':
                _, L, c, w, o, su = q; A = [F.pt(*x) for x in L]; ut.append(f'<path d="M {A[0][0]:.1f} {A[0][1]:.1f} {catmull(A)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{o}"{self.sudd(su)}/>')
            elif k == 'rutnat':
                _, nx, V, c, rr, o, (t0, t1), form = q; s = ''; hm = F.top + F.bot
                for j, v in enumerate(V):
                    for i in range(nx):
                        t = lerp(t0, t1, (i + (j % 2) * .5) / nx); x, y = F.pt(t, v); k_ = (.45 + .55 * (F.yb(t) - F.yt(t)) / hm) * (.9 + .2 * self.fr.random()); s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rr*form*k_:.1f}" ry="{rr*k_:.1f}"/>'
                ut.append(f'<g fill="{c}" opacity="{o}"{self.sudd(1)}>{s}</g>')
            elif k == 'flackar':
                _, ant, c, (r0, r1), (t0, t1), (v0, v1), o, su, ring = q; lagda = []; s = ''; forsok = 0
                while len(lagda) < ant and forsok < ant * 60:
                    forsok += 1; t, v, rr = self.fr.uniform(t0, t1), self.fr.uniform(v0, v1), self.fr.uniform(r0, r1); x, y = F.pt(t, v)
                    if all(math.hypot(x - a, y - b) > (rr + e) * 1.12 for a, b, e in lagda): lagda.append((x, y, rr))
                for x, y, rr in lagda:
                    if ring: s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rr*1.55:.1f}" ry="{rr*1.42:.1f}" fill="{ring}"/>'
                    pts = [(x + math.cos(a) * rr * self.fr.uniform(.82, 1.18) * 1.08, y + math.sin(a) * rr * self.fr.uniform(.82, 1.18)) for a in [i * math.pi / 3.5 for i in range(7)]]; pts += pts[:1]; s += f'<path d="M {pts[0][0]:.1f} {pts[0][1]:.1f} {catmull(pts)}Z" fill="{c}"/>'
                ut.append(f'<g opacity="{o}"{self.sudd(su)}>{s}</g>')
            elif k == 'nat':
                _, st, c, o, (t0, t1), (v0, v1), gl = q; s = ''; x1, x0 = F.x(t0), F.x(t1); rad_ = 0; y = CY - F.top - st
                while y < CY + F.bot + st:
                    x = x0 + (rad_ % 2) * st / 2
                    while x < x1:
                        cx, cy = x + self.fr.uniform(-.16, .16) * st, y + self.fr.uniform(-.16, .16) * st; t = F.t_of_x(cx)
                        if 0 <= t <= 1:
                            a = F.axis(t); v = (cy - a) / ((a - F.yt(t)) if cy < a else (F.yb(t) - a))
                            if v0 <= v <= v1:
                                pts = [(cx + math.cos(w) * st * (.58 - gl) * self.fr.uniform(.86, 1.14), cy + math.sin(w) * st * (.54 - gl) * self.fr.uniform(.86, 1.14)) for w in [i * math.pi / 3 + .5 for i in range(6)]]; s += f'M {P(pts)} Z '
                        x += st
                    y += st * .84; rad_ += 1
                ut.append(f'<path d="{s}" fill="{c}" stroke="{c}" stroke-width="{st*.1:.1f}" stroke-linejoin="round" opacity="{o}"{self.sudd(2)}/>')
            elif k == 'natfjall':                      # nät av fjällkanter i färg: ('natfjall', antal i längd, antal på höjd, färg, bredd, täckning, (t0, t1))
                _, nx, ny, c, w, o, (t0, t1) = q; d1 = ''; dt, dv = (t1 - t0) / nx, 2 / ny
                for j in range(ny + 1):
                    for i in range(nx):
                        t, v = t0 + (i + (j % 2) * .5) * dt, -1 + j * dv; d1 += 'M {:.1f} {:.1f} Q {:.1f} {:.1f} {:.1f} {:.1f} '.format(*F.pt(t, v - dv), *F.pt(min(1, t + dt * 1.25), v), *F.pt(t, v + dv))
                ut.append(f'<path d="{d1}" fill="none" stroke="{c}" stroke-width="{w}" opacity="{o}"/>')
            elif k == 'rutfjall':                      # fengäddornas snedställda hårda fjäll: ('rutfjall', antal i längd, lutning i t, täckning)
                _, nx, lu, o = q; d1 = ''
                for i in range(-6, nx + 7):
                    for sg in (1, -1):
                        L = [(F.p.get('gill', .2) + (1 - F.p.get('gill', .2)) * i / nx + sg * lu * v / 10, v / 10) for v in range(-10, 11, 2)]; L = [x for x in L if F.p.get('gill', .2) < x[0] < 1]
                        if len(L) > 1: d1 += f'M {P([F.pt(*x) for x in L])} '
                ut.append(f'<path d="{d1}" fill="none" stroke="rgba(15,18,8,.7)" stroke-width="2" opacity="{o}"/><path d="{d1}" fill="none" stroke="rgba(255,250,225,.5)" stroke-width="1.6" opacity="{o}" transform="translate(-2.4 1.6)"/>')
            elif k == 'tona':
                L = q[1]; g = lin(self, F.x(0) + 60, 0, F.x(1), 0, [(t, c, o) for t, c, o in L]); ut.append(f'<rect x="{F.x(1)-20:.0f}" y="-500" width="{F.L+200:.0f}" height="1900" fill="{g}"/>')
        return ''.join(ut)

    # ---------- skägg, tänder, läppar, snablar ----------
    def barbels(self):
        """skagg = [(t, v, riktning i grader, längd, böj, bredd)] (0 = framåt, 270 = neråt), färgen i skaggfarg. forgren = fjäderskägg (pipmalarna)"""
        s = super().barbels(); c = self.p.get('skaggfarg', '#4a4030')
        for q in self.p.get('skagg', []):
            t, v, a, l, b, w, *mer = q; x, y = self.F.pt(t, v); K = kurva(x, y, a, l, b, 18); A, B = [], []
            for i, (px, py, d) in enumerate(K): br = w / 2 * (1 - i / 18) ** .7 + .5; A.append((px - math.sin(rg(d)) * br, py - math.cos(rg(d)) * br)); B.append((px + math.sin(rg(d)) * br, py + math.cos(rg(d)) * br))
            self.extra_pts += A; s += f'<path d="M {A[0][0]:.1f} {A[0][1]:.1f} {catmull(A)}L {B[-1][0]:.1f} {B[-1][1]:.1f} {catmull(B[::-1])}Z" fill="{c}"/><path d="M {A[0][0]:.1f} {A[0][1]:.1f} {catmull(A[:14])}" fill="none" stroke="rgba(255,245,220,.4)" stroke-width="{max(1, w*.22):.1f}"/>'
            if mer:
                for i in range(3, 17, 2): px, py, d = K[i]; ll = l * .16 * (1 - i / 22); s += f'<path d="M {px:.1f} {py:.1f} l {math.cos(rg(d-48))*ll:.1f} {-math.sin(rg(d-48))*ll:.1f}" stroke="{c}" stroke-width="{max(1.4, w*.3):.1f}" stroke-linecap="round"/>'
        return s

    def head(self):
        s = super().head(); p, F = self.p, self.F; m = p.get('mouth', {})
        nx = NOSE + F.cap_rx * .9 - m.get('back', 0) * F.L; ny = F.cap_cy + m.get('drop', 0); ml = m.get('len', .07) * F.L; sl = m.get('slope', .08)
        if p.get('lapp'):                              # tjocka läppar: (storlek, färg, ljusare färg)
            st, c1, c2 = p['lapp']; ex, ey = nx - ml, ny + ml * sl
            for sg in (1, -1): s += f'<path d="M {nx+2:.1f} {ny+sg*st*.1:.1f} C {nx+st*.25:.1f} {ny+sg*st*.75:.1f}, {lerp(nx,ex,.45):.1f} {lerp(ny,ey,.5)+sg*st*.95:.1f}, {ex-st*.2:.1f} {ey+sg*st*.18:.1f} C {lerp(nx,ex,.7):.1f} {ey+sg*2:.1f}, {lerp(nx,ex,.3):.1f} {ny+sg*2:.1f}, {nx+2:.1f} {ny+sg*st*.1:.1f} Z" fill="{lin(self, 0, ny-st, 0, ny+st, [(0, c2), (.5, c1), (1, blanda(c1, "#000000", .3))])}" stroke="rgba(30,18,8,.35)" stroke-width="1.4"/>'
            s += f'<path d="M {nx+2:.1f} {ny:.1f} Q {lerp(nx,ex,.5):.1f} {lerp(ny,ey,.4):.1f} {ex:.1f} {ey:.1f}" stroke="rgba(25,14,6,.75)" stroke-width="3" fill="none" stroke-linecap="round"/>'
        return s

    def mun(self):
        m, F = self.p.get('mouth', {}), self.F; nx = NOSE + F.cap_rx * .9 - m.get('back', 0) * F.L; ny = F.cap_cy + m.get('drop', 0); return nx, ny, m.get('len', .07) * F.L, m.get('slope', .08)

    def beak(self):
        s = super().beak(); p, F = self.p, self.F
        if p.get('huggtander'):                        # (antal, längd): tänder som korsar varandra utanför munnen (tigerfiskarna)
            n, l = p['huggtander']; nx, ny, ml, sl = self.mun(); kap = lambda q: (nx - ml * q - 3, ny + ml * sl * q + 1)
            for i in range(n):
                for sg, u in ((1, (i + .35) / n), (-1, (i + .8) / n)): x, y = kap(u * .8); h = l * (1 - .5 * u) * (.8 if sg < 0 else 1); s += f'<path d="M {x-h*.23:.1f} {y-sg*3:.1f} Q {x-h*.1:.1f} {y+sg*h*.6:.1f} {x+h*.02:.1f} {y+sg*h:.1f} Q {x+h*.16:.1f} {y+sg*h*.5:.1f} {x+h*.25:.1f} {y-sg*3:.1f} Z" fill="#fffef4" stroke="rgba(50,40,25,.6)" stroke-width="1.1"/>'
                                                                 # tänderna sitter i käken och kan sticka ut lite
        if p.get('snabel'):                            # (längd, riktning, böj, bredd, färg, ändfärg): elefantnosens haka
            l, a, b, w, c, c2 = p['snabel']; x, y = NOSE + F.cap_rx * .2 - p.get('snabel_bak', 0), F.cap_cy + p.get('snabel_ned', 6); K = kurva(x, y, a, l, b, 16); A, B = [], []
            for i, (px, py, d) in enumerate(K): br = w / 2 * (1 - .52 * (i / 16) ** .8); A.append((px - math.sin(rg(d)) * br, py - math.cos(rg(d)) * br)); B.append((px + math.sin(rg(d)) * br, py + math.cos(rg(d)) * br))
            e = K[-1]; er = w * .24; self.extra_pts += A + B + [(e[0] + er, e[1] + er)]
            s += f'<path d="M {A[0][0]:.1f} {A[0][1]:.1f} {catmull(A)}Q {e[0]+math.cos(rg(e[2]))*er*2:.1f} {e[1]-math.sin(rg(e[2]))*er*2:.1f} {B[-1][0]:.1f} {B[-1][1]:.1f} {catmull(B[::-1])}Z" fill="{lin(self, *A[8], *B[8], [(0, blanda(c, "#ffffff", .22)), (.45, c), (1, blanda(c2, "#000000", .35))])}" stroke="rgba(15,12,8,.35)" stroke-width="1.5"/>'
        if p.get('nabb'):                              # papegojfiskarnas och blåsfiskarnas näbb: (längd, höjd, färg)
            l, h, c = p['nabb']; nx, ny, ml, sl = self.mun(); self.extra_pts.append((nx + l, ny))
            s += f'<path d="M {nx-l*.9:.1f} {ny-h:.1f} Q {nx+l*.55:.1f} {ny-h*.95:.1f} {nx+l*.75:.1f} {ny-1:.1f} L {nx-l*.8:.1f} {ny+1:.1f} Z M {nx-l*.8:.1f} {ny+3:.1f} L {nx+l*.62:.1f} {ny+3:.1f} Q {nx+l*.4:.1f} {ny+h*.9:.1f} {nx-l*.8:.1f} {ny+h*.85:.1f} Z" fill="{lin(self, 0, ny-h, 0, ny+h, [(0, "#ffffff"), (.5, c), (1, blanda(c, "#000000", .25))])}" stroke="rgba(40,30,20,.55)" stroke-width="1.5"/><path d="M {nx-l*.8:.1f} {ny+2:.1f} L {nx+l*.7:.1f} {ny+1:.1f}" stroke="rgba(20,12,6,.75)" stroke-width="2.4"/>'
        for f in p.get('fram', []): s += f(self)       # egna delar framför kroppen
        return s

    def finlets(self): return super().finlets() + ''.join(f(self) for f in self.p.get('bak', []))      # egna delar bakom kroppen

    def pectoral(self):
        q = self.p.get('pec')
        if not q or not q.get('ny'): return super().pectoral()
        # ny = [(vinkel, längd)]: en större bröstfena, vinkel 180 = rakt bakåt, 270 = neråt
        F = self.F; x, y = F.pt(q.get('t', .24), q.get('v', .3)); A = glatt([(i / (len(q['ny']) - 1), a) for i, (a, _) in enumerate(q['ny'])]); L = glatt([(i / (len(q['ny']) - 1), l) for i, (_, l) in enumerate(q['ny'])]); n = q.get('n', 13); b = q.get('bas', 34)
        bas = [(x, y - b / 2 + b * i / (n - 1)) for i in range(n)]; tips = [(bx + math.cos(rg(A(i / (n - 1)))) * L(i / (n - 1)), by - math.sin(rg(A(i / (n - 1)))) * L(i / (n - 1))) for i, (bx, by) in enumerate(bas)]; self.extra_pts += tips; m = n // 2
        kd = f'M {tips[0][0]:.1f} {tips[0][1]:.1f} ' + catmull(tips); d = f'M {bas[0][0]:.1f} {bas[0][1]:.1f} L {kd[2:]}L {P(bas[::-1])} Z'
        return self._yta(d, kd, bas, tips, dict(q, gr=(bas[m], tips[m])), 1)

    # ---------- allt ----------
    def build(self):
        p, F = self.p, self.F; defs, g, box = super().build(); body = F.body_path()
        # kroppens färger följer formen i stället för att ligga vågrätt, så att även stjärtspolen har mörk rygg och ljus buk
        n = 44; T = [(1 - math.cos(math.pi * i / 90)) / 2 for i in range(91)]; rem = ''; blad = p.get('folj', .75)
        def yv(t, v): a, b = F.yt(t), F.yb(t); y = lerp(a, b, v); return lerp(CY - F.top + (F.top + F.bot) * v + (F.axis(t) - CY), y, blad)
        for i in range(-3, n + 3):
            v0, v1 = i / n - .004, (i + 1) / n + .012; c = farg_vid(p['body'], min(1, max(0, (i + .5) / n))); rem += f'<path d="M {P([(F.x(t) + (F.cap_rx + 4 if k == 0 else -30 if k == 90 else 0), yv(t, v0)) for k, t in enumerate(T)])} L {P([(F.x(t) + (F.cap_rx + 4 if k == 0 else -30 if k == 90 else 0), yv(t, v1)) for k, t in enumerate(T)][::-1])} Z" fill="{c}"/>'
        g = g.replace(f'<path d="{body}" fill="url(#gBody)"/>', f'<path d="{body}" fill="url(#gBody)"/><g clip-path="url(#cBody)"><g{self.sudd(3)}>{rem}</g></g>', 1)
        if p.get('inner_col'): g = g.replace('rgba(15,20,5,', f'rgba({p["inner_col"]},')
        return defs0_storre(defs) + ''.join(d for d in self.defs if d not in defs), g, box


# ---------- lösa delar, till bak (bakom kroppen) och fram (framför) ----------
def flaggor(n, t0, t1, h, col, op=(.95, .8), prickar=None):
    """fengäddornas rad av små fenor: en tagg var med hud bakom"""
    def f(b):
        F, s = b.F, ''
        for i in range(n):
            t = lerp(t0, t1, i / (n - 1)); x, y = F.x(t), F.yt(t) + 7; hh = h * (.72 + .28 * math.sin(math.pi * (i + .6) / n)); w = (F.x(t0) - F.x(t1)) / (n - 1) * .98
            bas = [(x - w * q, F.yt(F.t_of_x(x - w * q)) + 7) for q in (0, .33, .66, 1)]; tips = [(x - hh * .5, y - hh), (x - hh * .5 - w * .42, y - hh * .82), (x - hh * .4 - w * .8, y - hh * .52), (x - w * 1.12, bas[3][1] - 4)]
            b.extra_pts += tips; kd = f'M {tips[0][0]:.1f} {tips[0][1]:.1f} ' + catmull(tips); d = f'M {bas[0][0]:.1f} {bas[0][1]:.1f} L {kd[2:]}L {P(bas[::-1])} Z'
            s += b._yta(d, kd, bas, tips, dict(col=col, op=op, spots=prickar), -1) + f'<path d="M {x+4:.1f} {y:.1f} L {tips[0][0]:.1f} {tips[0][1]-3:.1f} L {x-5:.1f} {y:.1f} Z" fill="{lin(b, x+4, 0, x-8, 0, [(0, blanda(col[0], "#ffffff", .35)), (1, blanda(col[0], "#000000", .3))])}"/>'
        return s
    return f


def lobfena(t, v, a, l, w, c, fl, fw, fc, op=(.95, .75), n=13, **k):
    """fena på ett köttigt skaft (fengäddor, kvastfeningen): skaftet är l långt i riktningen a, solfjädern fl lång och fw grader bred"""
    def f(b):
        x, y = b.F.pt(t, v); K = kurva(x, y, a, l, k.get('boj', 0), 10); A, B = [], []
        for i, (px, py, d) in enumerate(K): br = w / 2 * (1 - .25 * i / 10); A.append((px - math.sin(rg(d)) * br, py - math.cos(rg(d)) * br)); B.append((px + math.sin(rg(d)) * br, py + math.cos(rg(d)) * br))
        ex, ey, ed = K[-1]; vink = [ed + fw * (.5 - i / (n - 1)) for i in range(n)]; vid = lambda q: math.sin(rg(q)); bas = []
        for i in range(n):                          # strålarna sitter runt hela skaftets ände
            q = i / (n - 1) * 2 - 1; j = 10 - round(abs(q) * 6); S = A if q < 0 else B; bas.append((lerp(S[j][0], K[j][0], .35), lerp(S[j][1], K[j][1], .35)))
        L = [fl * (.72 + .28 * math.cos((i / (n - 1) * 2 - 1) * 1.25)) for i in range(n)]; tips = [(bx + math.cos(rg(q)) * ll, by - math.sin(rg(q)) * ll) for (bx, by), q, ll in zip(bas, vink, L)]; tips = tips if fw > 0 else tips
        b.extra_pts += tips; kd = f'M {tips[0][0]:.1f} {tips[0][1]:.1f} ' + catmull(tips); d = f'M {bas[0][0]:.1f} {bas[0][1]:.1f} L {kd[2:]}L {P(bas[::-1])} Z'; m = n // 2
        s = b._yta(d, kd, bas, tips, dict(k, col=fc, op=op, gr=(bas[m], tips[m])), 1)
        return s + f'<path d="M {A[0][0]:.1f} {A[0][1]:.1f} {catmull(A)}Q {ex+math.cos(rg(ed))*w*.5:.1f} {ey-math.sin(rg(ed))*w*.5:.1f} {B[-1][0]:.1f} {B[-1][1]:.1f} {catmull(B[::-1])}Z" fill="{lin(b, *A[4], *B[4], [(0, blanda(c, "#ffffff", .2)), (.5, c), (1, blanda(c, "#000000", .4))])}"/>'
    return f


def tradfena(t, v, a, l, boj, w, farg):
    """lungfiskarnas trådar i stället för fenor. farg = (ljus, mellan, mörk)"""
    return lambda b: horn(b, *b.F.pt(t, v), a, l, w, farg, boj, spets=.7)


def hajstjart(l, h, farg, undre=.42, h2=.45, flik=.16, kant=None, prickar=None):
    """hajarnas sneda stjärt utan strålar: l lång, h hög, undre och h2 = den nedre lobens längd och höjd. farg = (vid kroppen, mitten, spetsen)"""
    def f(b):
        F = b.F; px, ya, yb = F.ped_x, F.yt(1), F.yb(1); cy = (ya + yb) / 2; X, Y = lambda q: px - l * q, lambda q: cy - h * q
        d = f'M {px+22:.1f} {ya+1:.1f} C {X(.2):.1f} {ya-2:.1f} {X(.55):.1f} {Y(.62):.1f} {X(.97):.1f} {Y(1):.1f} Q {X(1.02):.1f} {Y(.98):.1f} {X(1):.1f} {Y(.9):.1f} L {X(1-flik*.35):.1f} {Y(.66):.1f} Q {X(1-flik*.9):.1f} {Y(.6):.1f} {X(1-flik):.1f} {Y(.5):.1f} C {X(.7):.1f} {Y(.3):.1f} {X(.5):.1f} {Y(.02):.1f} {X(undre*.92):.1f} {Y(-.06):.1f} Q {X(undre*1.02):.1f} {Y(-h2*.6):.1f} {X(undre*.98):.1f} {Y(-h2):.1f} Q {X(undre*.5):.1f} {Y(-h2*.62):.1f} {px-l*.06:.1f} {yb+2:.1f} L {px+22:.1f} {yb-1:.1f} Z'
        b.extra_pts += [(X(1.02), Y(1)), (X(undre), Y(-h2))]; cid = b.nid('hs'); b.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
        s = f'<path d="{d}" fill="{lin(b, px, 0, X(1), 0, [(i / (len(farg) - 1), c) for i, c in enumerate(farg)])}"/><g clip-path="url(#{cid})"><path d="M {px+30:.0f} {ya+2:.0f} C {X(.2):.1f} {ya:.1f} {X(.55):.1f} {Y(.62):.1f} {X(1):.1f} {Y(1):.1f}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="20"{b.sudd(7)}/><path d="M {px+20:.0f} {cy-4:.0f} C {X(.25):.1f} {cy-10:.1f} {X(.6):.1f} {Y(.45):.1f} {X(.96):.1f} {Y(.9):.1f}" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="12"{b.sudd(7)}/>'
        if kant: s += f'<path d="{d}" fill="none" stroke="{kant[0]}" stroke-width="{kant[1]*2}" opacity="{kant[2]}"{b.sudd(2)}/>'
        for q, r_, c in prickar or []: s += f'<circle cx="{X(q):.0f}" cy="{Y(q*q*.75):.0f}" r="{r_}" fill="{c}" opacity=".8"{b.sudd(2)}/>'
        return s + '</g>'
    return f


def bandstralar(T, bas_v, L, w, f1, f2, n=7, flik=0, hud=None):
    """långa fria strålar med band (drakfisken): T = (t0, t1) för fästena på linjen bas_v, L = [(vinkel, längd, böj)], flik = hudfliken bakom strålen, hud = färg på huden längst in"""
    def f(b):
        F = b.F; s = ''; rot = []
        for i, (a, l, bo) in enumerate(L):
            x, y = F.pt(lerp(*T, i / max(1, len(L) - 1)), bas_v if not isinstance(bas_v, tuple) else lerp(*bas_v, i / max(1, len(L) - 1))); K = kurva(x, y, a, l, bo, 24); U, N = [], []
            for j, (px, py, d) in enumerate(K):
                q = j / 24; br = w / 2 * (1 - q) ** .6 + .8; fl = flik * math.sin(min(1, q * 1.15) * math.pi) ** .7 * (.75 + .25 * math.cos(q * n * 6.28)); nx, ny = math.sin(rg(d)), math.cos(rg(d)); U.append((px - nx * br, py - ny * br)); N.append((px + nx * (br + fl), py + ny * (br + fl)))
            b.extra_pts += U + N; rot.append((K[0], K[7])); m = n * 2
            for j in range(m): i0, i1 = round(24 * j / m), round(24 * (j + 1) / m); s += f'<path d="M {P(U[i0:i1+1])} L {P(N[i0:i1+1][::-1])} Z" fill="{f1 if j % 2 == 0 else f2}" opacity="{.96 if j % 2 == 0 else .92}"/>'
            s += f'<path d="M {P([(p[0], p[1]) for p in K])}" fill="none" stroke="rgba(255,235,215,.45)" stroke-width="{w*.22:.1f}"/>'
        if hud and len(rot) > 1: A = [r_[1][:2] for r_ in rot]; B = [r_[0][:2] for r_ in rot]; s = f'<path d="M {P(B)} L {P(A[::-1])} Z" fill="{hud}" opacity=".85"/>' + s
        return s
    return f


# ---------- fiskar som inte är fiskformade ----------
class Tom:
    """så mycket av Builder som hjälparna behöver (lin, rad, horn)"""
    def __init__(self, id): self.defs, self.n, self.extra_pts, self.fr = [], 0, [], __import__('random').Random(zlib.crc32(id.encode()))
    def nid(self, a): self.n += 1; return f'{a}{self.n}'
    def sudd(self, v):
        if not v: return ''
        i = f'su{str(v).replace(".", "_")}'; d = f'<filter id="{i}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="{v}"/></filter>'
        if d not in self.defs: self.defs.append(d)
        return f' filter="url(#{i})"'


def rocka(p, bredd=1200):
    """rockorna ligger platt och ritas uppifrån, med nosen åt höger.
    halv = [(x, y)] halva konturen från nosen till svansroten   svans = [(x, halva bredden)]   fenor = [([(x, y)...], färg)] ritas på båda sidor, mitt = [(x, längd, höjd)] ryggfenor på svansen
    farg = (kanten, mellan, mitten)   prickar = [(färg, antal, (r0, r1), täckning, ring)]   linjer = [([(x, y)..], färg, bredd, täckning)] speglas   oga = (x, y, r)"""
    b = Tom(p['id']); H = p['halv']; ov = [(x, -y) for x, y in H]; ned = [(x, y) for x, y in H][::-1]; K = ov + ned[1:-1] if H[0][1] == 0 else ov + ned
    kd = f'M {K[0][0]:.1f} {K[0][1]:.1f} {catmull(K + K[:1])}Z'; c1, c2, c3 = p['farg']; xs = [q[0] for q in H]; cx, R = p.get('centrum', (min(xs) + max(xs)) / 2), max(max(xs) - min(xs), 2 * max(q[1] for q in H)) / 2; R = p.get('R', R); b.extra_pts += K; bak = ''
    S = p['svans']; A = [(x, -w) for x, w in S]; B = [(x, w) for x, w in S]; b.extra_pts += A + B; sd = f'M {A[0][0]:.1f} {A[0][1]:.1f} {catmull(A)}L {B[-1][0]:.1f} {B[-1][1]:.1f} {catmull(B[::-1])}Z'; sw = max(w for _, w in S)
    for L, c in p.get('fenor', []):
        for m in (-1, 1): L2 = [(x, y * m) for x, y in L]; b.extra_pts += L2; bak += f'<path d="M {L2[0][0]:.1f} {L2[0][1]:.1f} {catmull(L2 + L2[:1])}Z" fill="{lin(b, 0, L2[0][1], 0, m * max(y for _, y in L), [(0, c[0]), (1, c[1])])}" stroke="rgba(20,12,4,.35)" stroke-width="2"/>'
    cid, cs = b.nid('rk'), b.nid('rk'); b.defs += [f'<clipPath id="{cid}"><path d="{kd}"/></clipPath>', f'<clipPath id="{cs}"><path d="{sd}"/><path d="{kd}"/></clipPath>']
    s = bak + f'<path d="{sd}" fill="{lin(b, 0, -sw, 0, sw, [(0, blanda(c2, "#ffffff", .12)), (.4, c3), (1, c1)])}"/>'
    for x, l, h in p.get('mitt', []): L2 = [(x, 0), (x - l * .55, -h), (x - l, -h * .8), (x - l * .86, 0), (x - l, h * .15)]; b.extra_pts += L2; s += f'<path d="M {x} 2 Q {x-l*.35:.0f} {-h*.95:.0f} {x-l*.8:.0f} {-h:.0f} Q {x-l*1.05:.0f} {-h*.9:.0f} {x-l*.88:.0f} {-h*.35:.0f} L {x-l:.0f} 4 Z" fill="{lin(b, x, 0, x-l, -h, [(0, c2), (1, c3)])}" stroke="rgba(20,12,4,.4)" stroke-width="2"/>'
    s += f'<path d="{kd}" fill="{rad(b, cx, -R*.12, R*1.12, [(0, c3), (.45, c2), (.86, c1), (1, blanda(c1, "#000000", .25))])}"/>'
    inre = ''
    for i in range(p.get('korn', 420)):                 # sandig hud
        x, y = b.fr.uniform(S[-1][0], max(xs)), b.fr.gauss(0, R * .42); q = b.fr.random(); inre += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{b.fr.uniform(1.5, 4.5):.1f}" fill="{"#000" if q < .5 else "#fff"}" opacity="{b.fr.uniform(.05, .17):.2f}"/>'
    for c, n, (r0, r1), o, ring in p.get('prickar', []):
        lagda = []; f = 0
        while len(lagda) < n and f < 9000:
            f += 1; x, y, r_ = b.fr.uniform(min(xs) - 60, max(xs)), b.fr.uniform(-R, R), b.fr.uniform(r0, r1)
            if all(math.hypot(x - a, y - d_) > (r_ + e) * 1.25 for a, d_, e in lagda): lagda.append((x, y, r_))
        for x, y, r_ in lagda: inre += (f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r_*1.5:.1f}" fill="{ring}" opacity="{o*.7}"{b.sudd(2)}/>' if ring else '') + f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r_:.1f}" fill="{c}" opacity="{o}"{b.sudd(1)}/>'
    for L, c, w, o in p.get('linjer', []):
        for m in (-1, 1): L2 = [(x, y * m) for x, y in L]; inre += f'<path d="M {L2[0][0]:.1f} {L2[0][1]:.1f} {catmull(L2)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" opacity="{o}"{b.sudd(1.2)}/>'
    s += f'<g clip-path="url(#{cs})">{inre}</g><g clip-path="url(#{cid})">'
    for i in range(p.get('stralar', 0)):                  # fenstrålarna anas under huden
        a = math.pi * (i + .5) / p['stralar']; s += ''.join(f'<path d="M {cx+math.cos(a)*R*.42:.0f} {m*math.sin(a)*R*.42:.0f} L {cx+math.cos(a)*R*1.3:.0f} {m*math.sin(a)*R*1.3:.0f}" stroke="rgba(0,0,0,.07)" stroke-width="5"/>' for m in (-1, 1))
    s += f'<path d="{kd}" fill="none" stroke="rgba(0,0,0,.5)" stroke-width="26"{b.sudd(12)}/><path d="{kd}" fill="none" stroke="{p.get("rand", "rgba(255,245,220,.35)")}" stroke-width="7"{b.sudd(1.2)}/></g>'
    x0, x1, br = p.get('rygg', (max(xs) - 120, S[len(S) // 2][0], 46)); s += f'<path d="M {x0} 0 Q {(x0*2+x1)/3:.0f} {-br} {x1} 0 Q {(x0*2+x1)/3:.0f} {br} {x0} 0 Z" fill="rgba(255,250,230,.3)"{b.sudd(12)}/><path d="M {x0-20} {br*.8:.0f} Q {(x0*2+x1)/3:.0f} {br*1.5:.0f} {x1} {br*.3:.0f}" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="12"{b.sudd(7)}/>'
    for x, r_ in p.get('taggar', []): s += f'<path d="M {x+r_} {-r_*.7:.1f} L {x-r_*1.6:.1f} 0 L {x+r_} {r_*.7:.1f} Z" fill="#f4ead0" stroke="rgba(40,26,8,.6)" stroke-width="1.4"/>'
    if p.get('gadd'): x, l = p['gadd']; b.extra_pts.append((x - l, -34)); s += f'<path d="M {x} -7 L {x-l} -30 L {x-20} 5 Z" fill="#f0e6cc" stroke="rgba(40,26,8,.7)" stroke-width="2"/>'
    ex, ey, er = p['oga']
    for m in (-1, 1):
        y = ey * m; s += f'<ellipse cx="{ex-er*2.2:.0f}" cy="{y*1.08:.0f}" rx="{er*1.05:.0f}" ry="{er*.62:.0f}" fill="rgba(12,8,4,.8)" transform="rotate({m*22} {ex-er*2.2:.0f} {y*1.08:.0f})"/><ellipse cx="{ex}" cy="{y}" rx="{er*1.5:.1f}" ry="{er*1.25:.1f}" fill="{blanda(c2, '#ffffff', .25)}" stroke="rgba(20,12,4,.5)" stroke-width="2.4"/><circle cx="{ex+er*.15:.1f}" cy="{y+m*er*.25:.1f}" r="{er*.86:.1f}" fill="{p.get("iris", "#d8b050")}"/><ellipse cx="{ex+er*.15:.1f}" cy="{y+m*er*.3:.1f}" rx="{er*.56:.1f}" ry="{er*.4:.1f}" fill="#0c0906"/><circle cx="{ex+er*.45:.1f}" cy="{y-er*.2:.1f}" r="{er*.2:.1f}" fill="#fff"/>'
    s += ''.join(f(b) for f in p.get('over', []))
    return ram(''.join(b.defs), s, b.extra_pts, bredd, p.get('marg', 24))


def sjohast(p, bredd=900):
    """sjöhästen står upp: ryggraden är en böjd linje från nacken till den rullade svansen, med ringar av ben"""
    b = Tom(p['id']); c1, c2, c3 = p['farg']
    rygg = [(610, 235), (560, 260), (520, 320), (515, 400), (540, 490), (565, 580), (560, 670), (530, 750), (480, 820), (415, 865), (340, 872), (285, 832), (272, 770), (305, 722), (358, 722), (380, 762), (352, 790)]
    W = [46, 58, 70, 92, 112, 110, 88, 64, 50, 41, 34, 28, 24, 20, 16, 12, 6]; n = 86; pts = []
    for i in range(n + 1):                           # jämna punkter på linjen
        q = i / n * (len(rygg) - 1); k = min(int(q), len(rygg) - 2); u = q - k; g = lambda j: rygg[min(len(rygg) - 1, max(0, j))]; cr = lambda a: .5 * (2 * g(k)[a] + (g(k + 1)[a] - g(k - 1)[a]) * u + (2 * g(k - 1)[a] - 5 * g(k)[a] + 4 * g(k + 1)[a] - g(k + 2)[a]) * u * u + (3 * g(k)[a] - g(k - 1)[a] - 3 * g(k + 1)[a] + g(k + 2)[a]) * u ** 3); pts.append((cr(0), cr(1), lerp(W[k], W[k + 1], u)))
    U, N = [], []
    for i, (x, y, w) in enumerate(pts):
        A, B = pts[max(0, i - 1)], pts[min(n, i + 1)]; d = math.hypot(B[0] - A[0], B[1] - A[1]); nx, ny = (B[1] - A[1]) / d, -(B[0] - A[0]) / d; kn = 1.07 if i % 3 == 0 else .97; U.append((x + nx * w * kn, y + ny * w * kn)); N.append((x - nx * w * kn * .9, y - ny * w * kn * .9))
    b.extra_pts += U + N; kd = f'M {P(U)} L {P(N[::-1])} Z'; cid = b.nid('sj'); b.defs.append(f'<clipPath id="{cid}"><path d="{kd}"/></clipPath>')
    fena = [(445, 430), (352, 420), (318, 470), (322, 535), (365, 585), (462, 575)]; b.extra_pts += fena
    s = f'<path d="M 452 425 Q 385 385 330 430 Q 292 500 330 570 Q 390 615 470 575 Z" fill="{lin(b, 460, 0, 310, 0, [(0, c2, .95), (1, blanda(c3, "#ffffff", .3), .75)])}" stroke="rgba(70,40,10,.4)" stroke-width="2"/>' + ''.join(f'<path d="M {458+i*1.2:.0f} {430+i*12.5:.0f} Q {390-i:.0f} {412+i*14:.0f} {332-abs(i-5)*-2.5:.0f} {426+i*14:.0f}" fill="none" stroke="rgba(70,40,10,.35)" stroke-width="2.4"/>' for i in range(12))
    s += f'<path d="{kd}" fill="{lin(b, 400, 0, 680, 0, [(0, c1), (.4, c2), (.75, c3), (1, blanda(c3, "#ffffff", .25))])}" stroke-linejoin="round"/><g clip-path="url(#{cid})">'
    for i in range(0, n + 1, 3): s += f'<path d="M {U[i][0]:.1f} {U[i][1]:.1f} L {N[i][0]:.1f} {N[i][1]:.1f}" stroke="rgba(60,34,8,.45)" stroke-width="{1.5+pts[i][2]*.035:.1f}"/><path d="M {U[i][0]:.1f} {U[i][1]-5:.1f} L {N[i][0]:.1f} {N[i][1]-5:.1f}" stroke="rgba(255,244,214,.4)" stroke-width="{1.2+pts[i][2]*.03:.1f}"/>'
    for q in (.45, -.35): s += f'<path d="M {P([(x + (a[0]-x)*q if q > 0 else x + (c[0]-x)*-q, y + (a[1]-y)*q if q > 0 else y + (c[1]-y)*-q) for (x, y, w), a, c in zip(pts, U, N)])}" fill="none" stroke="rgba(60,34,8,.3)" stroke-width="3"/>'
    for i in range(130): j = b.fr.randrange(n); q = b.fr.uniform(-.9, .9); x, y, w = pts[j]; a = U[j] if q > 0 else N[j]; s += f'<circle cx="{x+(a[0]-x)*abs(q):.0f}" cy="{y+(a[1]-y)*abs(q):.0f}" r="{b.fr.uniform(1.6, 5.5):.1f}" fill="{"#4a2c0c" if i % 3 else "#fff4d8"}" opacity="{b.fr.uniform(.25, .55):.2f}"/>'
    s += f'<path d="M {P(N)}" fill="none" stroke="rgba(40,20,4,.5)" stroke-width="22"{b.sudd(9)}/><path d="M {P(U)}" fill="none" stroke="rgba(40,20,4,.4)" stroke-width="18"{b.sudd(9)}/></g>'
    # huvudet: hals, kind, nosrör
    hd = 'M 560 330 C 520 270 520 190 580 150 C 620 122 670 124 706 150 C 728 166 744 184 776 192 L 868 206 Q 884 204 888 214 Q 892 236 880 246 Q 870 252 860 244 L 772 252 C 744 268 722 296 690 306 C 664 314 654 330 640 344 C 610 366 570 356 556 330 Z'; hc = b.nid('sj'); b.defs.append(f'<clipPath id="{hc}"><path d="{hd}"/></clipPath>'); b.extra_pts += [(890, 200), (600, 96), (890, 250)]
    s += ''.join(f'<path d="M {x} {y} L {x+dx} {y-dy} L {x+w} {y+4} Z" fill="{c2}" stroke="rgba(60,34,8,.5)" stroke-width="2" stroke-linejoin="round"/>' for x, y, dx, dy, w in ((584, 156, 2, 44, 26), (608, 142, 10, 48, 28), (636, 134, 16, 34, 24)))
    s += f'<path d="{hd}" fill="{lin(b, 600, 130, 660, 340, [(0, c2), (.45, c3), (1, c1)])}"/><g clip-path="url(#{hc})"><path d="{hd}" fill="none" stroke="rgba(40,20,4,.5)" stroke-width="16"{b.sudd(7)}/><path d="M 600 160 Q 660 136 712 176 L 868 214" fill="none" stroke="rgba(255,246,220,.5)" stroke-width="12"{b.sudd(5)}/><path d="M 640 214 Q 610 250 632 300" fill="none" stroke="rgba(60,34,8,.45)" stroke-width="5"{b.sudd(1.2)}/><path d="M 862 208 Q 852 226 862 246" fill="none" stroke="rgba(60,34,8,.6)" stroke-width="3"/>'
    s += ''.join(f'<circle cx="{b.fr.uniform(560, 760):.0f}" cy="{b.fr.uniform(140, 320):.0f}" r="{b.fr.uniform(1.6, 4):.1f}" fill="#4a2c0c" opacity=".4"/>' for _ in range(34)) + ''.join(f'<path d="M {690+math.cos(a)*34:.0f} {200+math.sin(a)*30:.0f} L {690+math.cos(a)*48:.0f} {200+math.sin(a)*43:.0f}" stroke="rgba(60,34,8,.4)" stroke-width="3" stroke-linecap="round"/>' for a in [i * .7 for i in range(9)]) + '</g>'
    s += f'<path d="M 634 262 Q 596 250 580 276 Q 584 306 624 306 Z" fill="{blanda(c3, "#ffffff", .3)}" opacity=".85" stroke="rgba(70,40,10,.4)" stroke-width="2"/>' + ''.join(f'<path d="M 630 {268+i*7} L {588+abs(i-2)*3} {264+i*9}" stroke="rgba(70,40,10,.4)" stroke-width="2"/>' for i in range(5))
    s += f'<circle cx="690" cy="198" r="25" fill="{blanda(c2, "#000000", .15)}"/><circle cx="690" cy="198" r="21" fill="{rad(b, 690, 198, 21, [(0, "#fff0a8"), (.6, "#e0a83a"), (1, "#5a3408")])}"/><ellipse cx="692" cy="198" rx="10" ry="12" fill="#0e0a06"/><circle cx="696" cy="191" r="4.6" fill="#fff"/>'
    return ram(''.join(b.defs), s, b.extra_pts, bredd, 24)


def defs0_storre(s): return s.replace('x="-600" y="-600" width="2800" height="2000"', 'x="-900" y="-700" width="3300" height="2300"')


def rita(p, bredd=1200):
    """en art ur arter.py → (svg, (bredd, höjd))"""
    p = dict(p); p.pop('rita', None); p.setdefault('seed', zlib.crc32(p['id'].encode()) & 0xffff); p['pattern'] = list(p.get('pattern', []))
    if p.get('upp'): p.setdefault('top', max(h for _, h in p['upp'])); p.setdefault('bot', max(h for _, h in p['ner'])); p.setdefault('tm', .4)
    if p.get('vag') or p.get('axel'): p['pat_flat'] = True
    b = Bygg(p)
    if p.get('sagan'): b.F.body_path(); bak, kropp, fram = p['sagan'](b); p['bak'] = [lambda _: bak]; p['fram'] = [lambda _: fram]; p['extra_body'] = kropp
    defs, g, _ = b.build(); g = defs0_storre(g).replace('x="0" y="0" width="1600" height="900"', 'x="-900" y="-700" width="3300" height="2300"'); defs = defs.replace('x="0" y="0" width="1600" height="900"', 'x="-900" y="-700" width="3300" height="2300"')
    pts = b.F.bbox_pts + b.extra_pts
    if p.get('uppner'): m = (min(q[1] for q in pts) + max(q[1] for q in pts)) / 2; g = f'<g transform="translate(0 {2*m:.1f}) scale(1 -1)">{g}</g>'      # simmar upp och ner
    if p.get('kampbild'): g = kroppmask(b, g)
    return ram(defs, g, pts, bredd, p.get('marg', 26))


def kroppmask(b, g):
    """allt utom kroppen blir en aning genomskinligt. Kampen bygger fiskens runda kropp av det som är helt täckande i bilden (byggKropp i prototyp/boss.js), och resten blir tunna fenor"""
    return f'<mask id="mKropp" maskUnits="userSpaceOnUse" x="-1200" y="-900" width="4000" height="2800"><rect x="-1200" y="-900" width="4000" height="2800" fill="#f3f3f3"/><path d="{b.F.body_path()}" fill="#fff"/></mask><g mask="url(#mKropp)">{g}</g>'


def rita_boss(p, bredd=1200): return rita(dict(p, kampbild=True), bredd)


def rita_saga(p, bredd=1200):
    """sagofiskarna: p['sagan'](b) → (bakom kroppen, på kroppen, framför)"""
    return rita(dict(p, kampbild=True), bredd)


def ram(defs, g, pts, bredd=1200, m=26):
    x0, x1, y0, y1 = min(q[0] for q in pts) - m, max(q[0] for q in pts) + m, min(q[1] for q in pts) - m, max(q[1] for q in pts) + m; w, h = x1 - x0, y1 - y0; H = round(bredd * h / w)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.1f} {y0:.1f} {w:.1f} {h:.1f}" width="{bredd}" height="{H}"><defs>{defs}</defs>{g}</svg>', (bredd, H)
