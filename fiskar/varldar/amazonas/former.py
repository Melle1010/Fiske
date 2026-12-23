"""Ritar Amazonas fiskar. Samma stil som Norden (ögat, glansen, skuggorna och färgtonerna kommer från fiskar/verktyg/fishgen.py),
men kroppen ritas efter en egen kontur, så att diskusar, skalarer, pirayor, knivfiskar och malar får rätt form.

En fisk är en dict (se fiskbilder.py):
  form    [(t, upp, ner), ...]  kroppens kant: t = 0 vid nosen och 1 vid stjärtspolen, upp och ner = pixlar från axeln
  axel    [(t, y), ...]         om axeln är böjd (+ = nedåt)
  px      stjärtspolens x (nosen är vid 1150), nos = hur långt nosen buktar ut, farg = färgtoningen uppifrån och ner
  fjall   (storlek, styrka) eller (storlek, styrka, kantfärg)
  rygg, buk   fenor (fena), stjart (stjart), brost (brost), tommar (skäggtömmar), oga (t, v, r, iris), gal, mun
  mon     mönstret: en lista av tupler, se Rit.monster. v går från -1 (ryggen) via 0 (axeln) till 1 (buken)
  fram, bak, kropp   valfria funktioner (b) -> svg för det som är speciellt"""
import math, random, zlib
from fishgen import Builder, Fish, CY, NOSE, P, catmull, lerp
from rita_saga import lin, rad, horn, kurva, r

YTA = 'x="-1000" y="-900" width="3400" height="2800"'      # så stort område som filtren behöver
GULD, SILVER, ROD, MORK, ORANGE = ('#f2c14e', '#c47d1c', '#5e3a0c'), ('#e9ecec', '#a7b0b4', '#4b555a'), ('#f0604a', '#b8281a', '#4a0c08'), ('#9a8a5a', '#5a4a2a', '#2a2010'), ('#ffb04a', '#e0701a', '#6a2a06')


def mjuk(pts):
    """mjuk kurva genom punkterna som aldrig svänger över (monoton kubisk)"""
    X, Y = [p[0] for p in pts], [p[1] for p in pts]; n = len(X)
    if n == 1: return lambda x: Y[0]
    D = [(Y[i + 1] - Y[i]) / (X[i + 1] - X[i]) for i in range(n - 1)]; M = [D[0]] + [0 if a * b <= 0 else 2 * a * b / (a + b) for a, b in zip(D, D[1:])] + [D[-1]]
    def f(x):
        if x <= X[0]: return Y[0]
        if x >= X[-1]: return Y[-1]
        i = next(k for k in range(n - 1) if x <= X[k + 1]); h = X[i + 1] - X[i]; s = (x - X[i]) / h
        return Y[i] * (1 + 2 * s) * (1 - s) ** 2 + h * M[i] * s * (1 - s) ** 2 + Y[i + 1] * s * s * (3 - 2 * s) + h * M[i + 1] * s * s * (s - 1)
    return f


class Kropp(Fish):
    def __init__(self, p):
        self.p = p; self.ped_x = p.get('px', 330.); self.L = NOSE - self.ped_x; self.N = 260; self.hump = 0; form = p['form']; rot = lambda t: math.sqrt(max(0, t))      # roten ur t: nosen blir rund
        self.upp, self.ner = mjuk([(rot(q[0]), q[1]) for q in form]), mjuk([(rot(q[0]), q[2]) for q in form]); self.ax = mjuk(p['axel']) if p.get('axel') else lambda t: 0
        self.top, self.bot = max(q[1] for q in form), max(q[2] for q in form); self.rng = random.Random(p.get('seed', zlib.crc32(p['id'].encode())))
        p.setdefault('nose_cap', p.get('nos', .6))
    def body_path(self):                          # som i fishgen, men stjärtspolen slutar med en rundning in i fenan
        T = [(1 - math.cos(math.pi * i / self.N)) / 2 for i in range(self.N + 1)]; o, u = [(self.x(t), self.yt(t)) for t in T], [(self.x(t), self.yb(t)) for t in T[::-1]]; h = (u[0][1] - o[-1][1]) / 2; c = (u[0][1] + o[-1][1]) / 2; ut = self.p.get('slut', .5)
        ry = (u[-1][1] - o[0][1]) / 2; self.cap_rx = rx = ry * self.p['nose_cap']; self.cap_cy = cy = (u[-1][1] + o[0][1]) / 2; b = [(self.ped_x - h * ut * math.sin(math.pi * i / 12), c - h * math.cos(math.pi * i / 12)) for i in range(1, 12)]
        n = [(NOSE + rx * math.cos(a), cy + ry * math.sin(a)) for a in [math.pi / 2 - math.pi * i / 16 for i in range(1, 16)]]; self.bbox_pts = o + u + n; self.oppen = 'M ' + P(u + n + o); return 'M ' + P(o + b + u + n) + ' Z'
    def axis(self, t): return CY + self.ax(t)
    def yt(self, t): return self.axis(t) - self.upp(math.sqrt(max(0, t)))
    def yb(self, t): return self.axis(t) + self.ner(math.sqrt(max(0, t)))
    def f(self, t, djup, sida): return (self.upp if sida == 'top' else self.ner)(math.sqrt(max(0, t))) / djup
    def y(self, t, v): return self.axis(t) + v * ((self.axis(t) - self.yt(t)) if v < 0 else (self.yb(t) - self.axis(t)))
    def hojd(self, t): return self.yb(t) - self.yt(t)


PROF = dict(tri=[(0, .5), (.13, 1), (.5, .62), (1, .28)], falk=[(0, .4), (.1, 1), (.3, .52), (.6, .3), (1, .2)], rund=[(0, .45), (.25, .9), (.5, 1), (.8, .86), (1, .5)],
            lang=[(0, .3), (.08, .75), (.4, 1), (.85, .92), (1, .5)], jamn=[(0, .7), (.06, 1), (.94, 1), (1, .7)], segel=[(0, .5), (.12, .9), (.5, 1), (.85, .98), (1, .6)],
            ciklid=[(0, .3), (.08, .5), (.5, .62), (.74, .78), (.9, 1.15), (.96, .9), (1, .35)], bak=[(0, .35), (.4, .6), (.75, .95), (.92, 1.1), (1, .45)], spets=[(0, .3), (.2, .75), (.45, 1), (.7, .6), (1, .3)])


class Rit(Builder):
    def __init__(self, p): self.p = p; self.F = Kropp(p); self.defs = []; self.uid = 0; self.extra_pts = []

    # ---------- fenor ----------
    def fena(self, s, sida):
        """t = (från, till), h = höjd, prof = namn i PROF eller egna punkter, lut = hur mycket strålarna lutar bakåt (ett tal eller (först, sist)),
        n = strålar, tagg = så stor del framifrån som är taggig, kant = (färg, bredd), prick = (antal, färg, r), rad = (rader, färg, r), flack = [(u, k, r, färg)], trad = [(u, längd, färg)] långa trådar"""
        F, R = self.F, self.F.rng; t0, t1 = s['t']; bredd = abs(t1 - t0) * F.L; n = s.get('n') or max(7, min(40, round(bredd / 17))); sg = -1 if sida == 'rygg' else 1
        pr = s.get('prof', 'rund'); pr = mjuk(PROF[pr] if isinstance(pr, str) else pr); L = s.get('lut', .4); L = L if isinstance(L, tuple) else (L, L); h = s['h']; ned = s.get('in', 9)
        U = [i / (n - 1) for i in range(n)]; T = [lerp(t0, t1, u) for u in U]
        bas = [(F.x(t), (F.yt(t) + ned) if sida == 'rygg' else (F.yb(t) - ned)) for t in T]; hh = [h * pr(u) + ned for u in U]; tip = [(x - lerp(*L, u) * q - 3, y + sg * q) for (x, y), q, u in zip(bas, hh, U)]
        if s.get('norm'):                         # strålarna pekar rakt ut från en rund kropp (diskus) i stället för upp eller ner
            tip = []
            for i, ((x, y), q, u) in enumerate(zip(bas, hh, U)): a, b = bas[max(0, i - 1)], bas[min(n - 1, i + 1)]; nx, ny = (b[1] - a[1]) * -sg, (b[0] - a[0]) * sg; d = math.hypot(nx, ny) or 1; nx, ny = (nx / d, ny / d) if ny * sg > 0 else (-nx / d, -ny / d); vx, vy = lerp(-lerp(*L, u), nx, s['norm']), lerp(sg, ny, s['norm']); tip.append((x + vx * q, y + vy * q))
        self.extra_pts += tip; c = s.get('col', ('#6f7334', '#b8a768')); op = s.get('op', (.92, .55)); Y = [y for _, y in bas + tip]; y0, y1 = (max(Y), min(Y)) if sida == 'rygg' else (min(Y), max(Y))
        g = self.nid('fg'); k = len(c) - 1; self.defs.append(f'<linearGradient id="{g}" x1="0" y1="{y0:.0f}" x2="0" y2="{y1:.0f}" gradientUnits="userSpaceOnUse">' + ''.join(f'<stop offset="{i/k:.2f}" stop-color="{q}" stop-opacity="{lerp(op[0], op[1], i/k):.2f}"/>' for i, q in enumerate(c)) + '</linearGradient>')
        kt = int(s.get('tagg', 0) * n); d = f'M {bas[0][0]:.1f} {bas[0][1]:.1f} L {tip[0][0]:.1f} {tip[0][1]:.1f} '; kd = ''
        for i in range(1, kt):                    # taggar: huden är inbuktad mellan dem
            a, b, ba, bb = tip[i - 1], tip[i], bas[i - 1], bas[i]; sc = s.get('bukt', .2); kd += f'Q {lerp((a[0]+b[0])/2, (ba[0]+bb[0])/2, sc):.1f} {lerp((a[1]+b[1])/2, (ba[1]+bb[1])/2, sc):.1f} {b[0]:.1f} {b[1]:.1f} '
        kd += catmull(tip[max(0, kt - 1):]); d += kd + 'L ' + P(bas[::-1]) + ' Z'; cid = self.nid('fc'); self.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
        ut = f'<path d="{d}" fill="url(#{g})"/>'; inne = ''; M = lambda u, k_: (lambda i, q: (lerp(lerp(bas[i][0], bas[i + 1][0], q), lerp(tip[i][0], tip[i + 1][0], q), k_), lerp(lerp(bas[i][1], bas[i + 1][1], q), lerp(tip[i][1], tip[i + 1][1], q), k_)))(min(int(u * (n - 1)), n - 2), u * (n - 1) - min(int(u * (n - 1)), n - 2))
        self.mitt = M
        if s.get('prick'):
            ant, col, pr_ = s['prick']; inne += f'<g fill="{col}" opacity=".8">' + ''.join('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f"/>' % (*M(R.random(), R.uniform(.18, .92)), pr_ * R.uniform(.7, 1.25), pr_ * R.uniform(.6, 1)) for _ in range(ant)) + '</g>'
        if s.get('rad'):
            nr, col, pr_ = s['rad']; inne += f'<g fill="{col}" opacity=".85">' + ''.join('<circle cx="%.1f" cy="%.1f" r="%.1f"/>' % (*M(min(1, (i + (.5 if j % 2 else 0)) / (n - 1)), (j + 1) / (nr + 1)), pr_ * R.uniform(.8, 1.15)) for j in range(nr) for i in range(n)) + '</g>'
        for u, k_, q, col in s.get('flack', []): x, y = M(u, k_); inne += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{q*1.15:.1f}" ry="{q:.1f}" fill="{col}" filter="url(#b4)"/>'
        for k_, w, col in s.get('band', []): inne += f'<path d="M {P([M(i/30, k_) for i in range(31)])}" fill="none" stroke="{col}" stroke-width="{w}" opacity=".8" filter="url(#b1)"/>'
        if s.get('kant'): col, w = s['kant'][:2]; inne += f'<path d="M {tip[0][0]:.1f} {tip[0][1]:.1f} {kd}" fill="none" stroke="{col}" stroke-width="{w}" opacity=".85" filter="url(#b1)"/>'
        if s.get('fram'): col, w = s['fram']; inne += f'<path d="M {bas[0][0]:.1f} {bas[0][1]:.1f} L {tip[0][0]:.1f} {tip[0][1]:.1f} L {tip[1][0]:.1f} {tip[1][1]:.1f}" fill="none" stroke="{col}" stroke-width="{w}" opacity=".9" filter="url(#b1)"/>'
        if inne: ut += f'<g clip-path="url(#{cid})">{inne}</g>'
        if not s.get('slat'):
            rd = ''; tj = ''
            for i, ((x0, y_), (x1, y2)) in enumerate(zip(bas, tip)):
                x1, y2 = lerp(x0, x1, .975), lerp(y_, y2, .975); mx, my = (x0 + x1) / 2 + 3, (y_ + y2) / 2
                if i < kt or i == 0: tj += f'M {x0:.1f} {y_:.1f} Q {mx:.1f} {my:.1f} {x1:.1f} {y2:.1f} '
                else:                             # mjuka strålar delar sig på mitten
                    q = .5; gx, gy = lerp(x0, x1, q) + 1.5, lerp(y_, y2, q); dx = (tip[i][0] - tip[i - 1][0]) * .2; dy = (tip[i][1] - tip[i - 1][1]) * .2
                    rd += f'M {x0:.1f} {y_:.1f} L {gx:.1f} {gy:.1f} L {x1-dx:.1f} {y2-dy:.1f} M {gx:.1f} {gy:.1f} L {x1+dx:.1f} {y2+dy:.1f} '
            rk = s.get('stral', 'rgba(35,28,10,.4)'); w = s.get('sw', 1.7); ut += f'<g clip-path="url(#{cid})" stroke="{rk}" fill="none" stroke-linecap="round"><path d="{rd}" stroke-width="{w}"/><path d="{tj}" stroke-width="{w*1.7:.1f}"/></g>'
        ut += f'<path d="{d}" fill="none" stroke="rgba(30,25,10,.2)" stroke-width="1.4"/>'
        if s.get('stor'): col, w = s['stor']; a, b = bas[0], tip[0]; ut += horn(self, a[0], a[1], math.degrees(math.atan2(a[1] - b[1], b[0] - a[0])), math.hypot(a[0] - b[0], a[1] - b[1]) * 1.02, w, col, 6 if sida == 'rygg' else -6)      # kraftig tagg längst fram
        for u, l, col in s.get('trad', []):       # långa trådar: de fortsätter åt samma håll som strålen och svänger sedan bakåt
            (x, y), (xa, ya) = M(u, .9), M(u, .3); a = math.degrees(math.atan2(ya - y, x - xa)) % 360; ut += self.tom(x, y, a, l, 180 + sg * s.get('tradv', 8) - a, 7, col)
        return ut

    def tom(self, x, y, a, l, boj, w, col, ljus=True):
        """skäggtöm eller tråd: ett smalt rör som smalnar av och svänger mjukt"""
        K = kurva(x, y, a, l, boj, 22); v, h = [], []
        for i, (px, py, d) in enumerate(K): br = w / 2 * (1 - i / 22) ** .6 + .7; nx, ny = math.sin(r(d)), math.cos(r(d)); v.append((px - nx * br, py - ny * br)); h.append((px + nx * br, py + ny * br))
        self.extra_pts += v + h; ut = f'<path d="M {v[0][0]:.1f} {v[0][1]:.1f} {catmull(v)}L {h[-1][0]:.1f} {h[-1][1]:.1f} {catmull(h[::-1])}Z" fill="{col}" opacity=".95"/>'
        if ljus: q = [(a[0] * .7 + b[0] * .3, a[1] * .7 + b[1] * .3) for a, b in zip(v, h)]; ut += f'<path d="M {q[0][0]:.1f} {q[0][1]:.1f} {catmull(q)}" fill="none" stroke="rgba(255,248,225,.4)" stroke-width="{max(1, w*.22):.1f}" stroke-linecap="round"/>'
        return ut

    def stjart(self):
        """typ: gaffel, rak, rund, mane, lyra, spets, haj eller egen kontur. len, h, klyv (0-1), nedre = nedre lobens storlek mot den övre, col = uppifrån och ner, kant, prick, band (lodräta), trad"""
        F, R = self.F, self.F.rng; s = self.p.get('stjart')
        if not s: return ''
        typ = s.get('typ', 'gaffel'); l, h, k, ned = s.get('len', 170), s.get('h', 150), s.get('klyv', .55), s.get('nedre', 1); px = F.ped_x; ya, yb = F.yt(1), F.yb(1); cy = (ya + yb) / 2; q = (yb - ya) / 2 / h
        D = dict(gaffel=([(-.08, -q), (.3, -.48 - q * .3), (.7, -.85), (1, -1)], [(.97, -.93), (.9 - k * .32, -.52), (1 - k * .8, -.2), (1 - k * .9, 0)]),
                 mane=([(-.08, -q), (.22, -.5), (.6, -.86), (1, -1)], [(.7, -.72), (.42, -.38), (.32, -.12), (.31, 0)]),
                 lyra=([(-.08, -q), (.25, -.66), (.6, -.95), (1, -1.02)], [(.84, -.86), (.62, -.5), (.6, -.2), (.6, 0)]),
                 rak=([(-.08, -q), (.35, -.62), (.75, -.93), (.93, -1)], [(.99, -.9), (1.0, -.5), (1, 0)]),
                 rund=([(-.08, -q), (.3, -.7), (.62, -.98), (.76, -.97)], [(.9, -.78), (.985, -.42), (1, 0)]),
                 spets=([(-.08, -q), (.2, -.75), (.5, -.72), (.7, -.52)], [(.85, -.3), (.95, -.12), (1, 0)]))
        ov, kant = s.get('kontur') or D.get(typ, (None, None)); pt = lambda a, sg: (px - a[0] * l * (ned if sg > 0 and typ != 'rund' and a[0] > .5 else 1), cy + sg * -a[1] * h * (ned if sg > 0 else 1))
        if typ == 'haj': ov, kant = None, None
        if ov:
            O1 = [pt(a, -1) for a in ov]; K1 = [pt(a, -1) for a in kant]; K2 = [pt(a, 1) for a in kant[::-1]][1:]; O2 = [pt(a, 1) for a in ov[::-1]]
        else:                                     # haj: lång övre lob, kort nedre
            up, lo = (px - l, cy - h), (px - l * .42, cy + h * .5); O1 = [(px + 14, ya), (px - l * .3, cy - h * .3), (px - l * .7, cy - h * .72), up]; K1 = [(px - l * .86, cy - h * .62), (px - l * .8, cy - h * .5), (px - l * .55, cy - h * .16), (px - l * .4, cy + h * .04)]; K2 = [(px - l * .42, cy + h * .22)]; O2 = [lo, (px - l * .24, cy + h * .34), (px - l * .06, yb + h * .08), (px + 14, yb)]
        kedja = [O1[-1]] + K1 + K2 + [O2[0]]; d = f'M {O1[0][0]:.1f} {O1[0][1]:.1f} {catmull(O1)}{catmull(kedja)}{catmull(O2)}Z'; self.extra_pts += O1 + O2 + K1 + K2; self.stjartspets = (O1[-1], O2[0])
        col = s.get('col', ('#8a7a3a', '#b0782f', '#8a7a3a')); g, cid, m = self.nid('tg'), self.nid('tc'), self.nid('tm'); op = s.get('op', .92)
        self.defs.append(f'<linearGradient id="{g}" x1="0" y1="{cy-h:.0f}" x2="0" y2="{cy+h*ned:.0f}" gradientUnits="userSpaceOnUse">' + ''.join(f'<stop offset="{i/max(1, len(col)-1):.2f}" stop-color="{c}" stop-opacity="{op}"/>' for i, c in enumerate(col)) + f'</linearGradient><clipPath id="{cid}"><path d="{d}"/></clipPath>'
                         f'<linearGradient id="{m}g" x1="{px+20:.0f}" y1="0" x2="{px-l:.0f}" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fff" stop-opacity=".88"/><stop offset="1" stop-color="#fff" stop-opacity="{s.get("ton", .6)}"/></linearGradient><mask id="{m}"><rect {YTA} fill="url(#{m}g)"/></mask>')
        ut = f'<path d="{d}" fill="url(#{g})"/>'; inne = ''; X, Y = lambda: R.uniform(px - l, px), lambda: R.uniform(cy - h, cy + h * ned)
        if s.get('bas'): c, w = s['bas']; inne += f'<ellipse cx="{px:.1f}" cy="{cy:.1f}" rx="{w}" ry="{h*.9:.1f}" fill="{c}" opacity=".85" filter="url(#b8)"/>'
        for a, w, c in s.get('band', []): inne += f'<path d="M {px-a*l:.1f} {cy-h*1.1:.1f} Q {px-a*l-14:.1f} {cy:.1f} {px-a*l:.1f} {cy+h*1.1:.1f}" fill="none" stroke="{c}" stroke-width="{w}" opacity=".75" filter="url(#b1)"/>'
        for a, b_, w, c in s.get('strimma', []): inne += f'<path d="M {px+10:.1f} {cy+a*(yb-ya)*.4:.1f} Q {px-l*.45:.1f} {cy+(a*.3+b_*.45)*h:.1f} {px-l:.1f} {cy+b_*h:.1f}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" opacity=".9" filter="url(#b1)"/>'
        if s.get('prick'): ant, c, q_ = s['prick']; inne += f'<g fill="{c}" opacity=".85">' + ''.join(f'<ellipse cx="{X():.1f}" cy="{Y():.1f}" rx="{q_*R.uniform(.8,1.3):.1f}" ry="{q_*R.uniform(.6,1):.1f}"/>' for _ in range(ant)) + '</g>'
        for a, b_, q_, c in s.get('flack', []): inne += f'<ellipse cx="{px-a*l:.1f}" cy="{cy+b_*h:.1f}" rx="{q_*1.2:.1f}" ry="{q_:.1f}" fill="{c}" filter="url(#b4)"/>'
        if s.get('kant'): c, w = s['kant'][:2]; inne += f'<path d="M {kedja[0][0]:.1f} {kedja[0][1]:.1f} {catmull(kedja)}" fill="none" stroke="{c}" stroke-width="{w}" opacity=".85" filter="url(#b1)"/>'
        if s.get('sida'): c, w = s['sida']; inne += f'<path d="M {O1[0][0]:.1f} {O1[0][1]:.1f} {catmull(O1)}M {O2[0][0]:.1f} {O2[0][1]:.1f} {catmull(O2)}" fill="none" stroke="{c}" stroke-width="{w}" opacity=".9" filter="url(#b1)"/>'
        rd = ''; n = s.get('n', 15); H = [0]                 # strålarna slutar jämnt fördelade längs bakkanten
        fin = [];
        for a, b in zip(kedja, kedja[1:]): fin += [(lerp(a[0], b[0], i / 6), lerp(a[1], b[1], i / 6)) for i in range(6)]
        fin.append(kedja[-1])
        for a, b in zip(fin, fin[1:]): H.append(H[-1] + math.hypot(a[0] - b[0], a[1] - b[1]))
        def pa(u): z = u * H[-1]; i = next((i for i in range(len(H) - 1) if z <= H[i + 1]), len(H) - 2); w = (z - H[i]) / max(.01, H[i + 1] - H[i]); return lerp(fin[i][0], fin[i + 1][0], w), lerp(fin[i][1], fin[i + 1][1], w)
        for i in range(n):
            u = i / (n - 1); x0, y0 = px + 10, lerp(ya + 5, yb - 5, u); x1, y1 = pa(u); mx, my = lerp(x0, x1, .5), lerp(y0, y1, .42)
            a_, b_ = pa(max(0, u - .22 / n)), pa(min(1, u + .22 / n)); rd += f'M {x0:.1f} {y0:.1f} Q {mx:.1f} {my:.1f} {lerp(x0,x1,.62):.1f} {lerp(y0,y1,.6):.1f} L {a_[0]:.1f} {a_[1]:.1f} M {lerp(x0,x1,.62):.1f} {lerp(y0,y1,.6):.1f} L {b_[0]:.1f} {b_[1]:.1f} '
        if typ == 'haj': rd = ''
        ut += f'<g clip-path="url(#{cid})">{inne}<path d="{rd}" stroke="{s.get("stral", "rgba(45,28,10,.42)")}" stroke-width="{s.get("sw", 1.8)}" fill="none" stroke-linecap="round"/></g><path d="{d}" fill="none" stroke="rgba(30,20,5,.2)" stroke-width="1.4"/>'
        ut = f'<g mask="url(#{m})">{ut}</g>'
        for sg, L_, c in s.get('trad', []): x, y = self.stjartspets[0 if sg < 0 else 1]; ut += self.tom(x + 12, y - sg * 5, 180 - sg * -16, L_, sg * -14, 9, c)
        return ut

    def brost(self, s=None):
        """bröstfenan: t, v = fästet, l = längd, vin = nedåt i grader, vid = hur utspärrad, form = 'fjader' (lång och smal) eller solfjäder"""
        F = self.F; s = s or self.p.get('brost')
        if not s: return ''
        if isinstance(s, list): return ''.join(self.brost(q) for q in s)
        l, vin, vid = s.get('l', 105), s.get('vin', 14), s.get('vid', 46); x, y = F.x(s.get('t', .24)), F.y(s.get('t', .24), s.get('v', .3)); n = s.get('n', 10); pr = mjuk([(0, .8), (.15, 1), (.6, .8), (1, .5)] if s.get('form') != 'fjader' else [(0, .9), (.1, 1), (.4, .62), (.7, .42), (1, .3)])
        b = l * s.get('bas', .13); bas, tip = [], []
        for i in range(n): u = i / (n - 1); a = r(vin + (u - .35) * vid); w = l * pr(u); bas.append((x + 2, y + (u - .5) * 2 * b * .6)); tip.append((x - w * math.cos(a), y + (u - .5) * b + w * math.sin(a)))
        self.extra_pts += tip; c = s.get('col', ('#c98a35', '#f0c070')); op = s.get('op', (.85, .4)); d = f'M {bas[0][0]:.1f} {bas[0][1]:.1f} L {tip[0][0]:.1f} {tip[0][1]:.1f} {catmull(tip)}L {P(bas[::-1])} Z'; cid = self.nid('pc'); self.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
        g = lin(self, x, y, *tip[n // 3], [(0, c[0], op[0]), (1, c[1], op[1])]); ut = f'<g clip-path="url(#cBody)"><path d="{d}" fill="rgba(20,16,6,.28)" filter="url(#b4)" transform="translate(-3 7)"/></g><path d="{d}" fill="{g}"/>'; inne = ''
        if s.get('prick'): ant, pc, q = s['prick']; R = F.rng; inne += f'<g fill="{pc}" opacity=".8">' + ''.join((lambda i, k: f'<circle cx="{lerp(bas[i][0], tip[i][0], k):.1f}" cy="{lerp(bas[i][1], tip[i][1], k):.1f}" r="{q*R.uniform(.7,1.2):.1f}"/>')(R.randrange(n), R.uniform(.2, .95)) for _ in range(ant)) + '</g>'
        if s.get('kant'): inne += f'<path d="M {tip[0][0]:.1f} {tip[0][1]:.1f} {catmull(tip)}" fill="none" stroke="{s["kant"][0]}" stroke-width="{s["kant"][1]}" filter="url(#b1)"/>'
        ut += f'<g clip-path="url(#{cid})">{inne}</g><path d="{"".join(f"M {a[0]:.1f} {a[1]:.1f} L {lerp(a[0], q[0], .96):.1f} {lerp(a[1], q[1], .96):.1f} " for a, q in zip(bas, tip))}" stroke="{s.get("stral", "rgba(60,35,10,.38)")}" stroke-width="1.7" fill="none"/><path d="{d}" fill="none" stroke="rgba(30,25,10,.18)" stroke-width="1.3"/>'
        if s.get('stor'): ut += horn(self, x + 6, y - b * .5, 180 + vin - vid * .3, l * .98, s['stor'][1], s['stor'][0], 6)
        return ut + f'<ellipse cx="{x+3:.1f}" cy="{y:.1f}" rx="{b*.5:.1f}" ry="{b*.75:.1f}" fill="{c[0]}" opacity=".55" filter="url(#b4)"/>'

    # ---------- mönster ----------
    def zon(self, ta, tb, va, vb, n=50):
        T = [lerp(ta, tb, i / (n - 1)) for i in range(n)]; return 'M ' + P([(self.F.x(t), self.F.y(t, va)) for t in T] + [(self.F.x(t), self.F.y(t, vb)) for t in T[::-1]]) + ' Z'

    def strimma(self, vag, bredd, ta, tb, jamn=False):
        """yta längs sidan. vag = v eller [(t, v)], bredd = pixlar eller [(t, pixlar)]. Smalnar av med kroppen om inte jamn"""
        F = self.F; V = mjuk(vag) if isinstance(vag, list) else lambda t: vag; W = mjuk(bredd) if isinstance(bredd, list) else lambda t: bredd; hm = F.top + F.bot; U, N = [], []
        for i in range(61): t = lerp(ta, tb, i / 60); y = F.y(t, V(t)); w = W(t) / 2 * (1 if jamn else .35 + .65 * F.hojd(t) / hm); U.append((F.x(t), y - w)); N.append((F.x(t), y + w))
        return f'M {P(U + N[::-1])} Z'

    def stav(self, t, w, v0, v1, lut=0, spets=.35, vag=0):
        """tvärband från v0 till v1. lut = hur mycket nederdelen flyttas bakåt, spets = hur smalt det blir nedtill (1 = lika brett)"""
        F = self.F; A, B = [], []
        for i in range(17):
            q = i / 16; v = lerp(v0, v1, q); x = F.x(t) - lut * q + vag * math.sin(q * 7 + t * 40); y = F.y(t, v) if abs(v) <= 1 else F.y(t, math.copysign(1, v)) + (v - math.copysign(1, v)) * 40; b = w / 2 * (1 - (1 - spets) * q ** 1.6) * (1 if q < .93 else .7); A.append((x + b, y)); B.append((x - b, y))
        return f'M {A[0][0]:.1f} {A[0][1]:.1f} {catmull(A)}L {B[-1][0]:.1f} {B[-1][1]:.1f} {catmull(B[::-1])}Z'

    def spridda(self, n, ta, tb, va, vb, tat=1.):
        """n punkter som inte krockar: (x, y, t)"""
        F, R = self.F, self.F.rng; P_ = []; yta = sum(F.hojd(lerp(ta, tb, i / 20)) for i in range(21)) / 21 * (tb - ta) * F.L * abs(vb - va) / 2; d = tat * .78 * math.sqrt(yta / max(1, n))
        for _ in range(n * 30):
            if len(P_) >= n: break
            t = R.uniform(ta, tb); x, y = F.x(t), F.y(t, R.uniform(va, vb)); dd = d * (.55 + .45 * F.hojd(t) / (F.top + F.bot))
            if all((x - a) ** 2 + (y - b) ** 2 > dd * dd for a, b, _ in P_): P_.append((x, y, t))
        return P_

    def brus(self, col, op, skala=(.012, .012), troskel=.52, skarp=9, fro=1, okt=3, linjer=False):
        """naturligt mönster av brus: fläckar (marmor), eller slingrande linjer (linjer=True)"""
        i = self.nid('br'); c = [int(col[k:k + 2], 16) / 255 for k in (1, 3, 5)]
        a = f'<feComponentTransfer><feFuncA type="table" tableValues="{linjer if isinstance(linjer, str) else "0 0 0 0 .1 1 .1 0 1 .1 0 0 0"}"/></feComponentTransfer>' if linjer else ''; k, m = (1, 0) if linjer else (skarp, -skarp * troskel)
        self.defs.append(f'<filter id="{i}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="{skala[0]} {skala[1]}" numOctaves="{okt}" seed="{fro}"/><feColorMatrix values="0 0 0 0 {c[0]:.3f} 0 0 0 0 {c[1]:.3f} 0 0 0 0 {c[2]:.3f} {k} 0 0 0 {m:.3f}"/>{a}</filter>')
        F = self.F; return f'<rect x="{F.ped_x-20:.0f}" y="{CY-F.top-160:.0f}" width="{F.L+80:.0f}" height="{F.top+F.bot+320:.0f}" filter="url(#{i})" opacity="{op}"/>'

    def monster(self, lista):
        F, R, ut = self.F, self.F.rng, ''
        for m in lista:
            k = m[0]
            if k == 'band':                       # [(t, bredd, v0, v1, lut, spets)], färg, styrka, oskärpa
                _, L, col, op, *o = m; ut += f'<path d="{" ".join(self.stav(*q) for q in L)}" fill="{col}" opacity="{op}" filter="url(#{self.suddig(o[0] if o else 5)})"/>'
            elif k == 'strimma':                  # väg, bredd, färg, styrka, (ta, tb), oskärpa
                _, v, w, col, op, (ta, tb), *o = m; ut += f'<path d="{self.strimma(v, w, ta, tb, len(o) > 1)}" fill="{col}" opacity="{op}" filter="url(#{self.suddig(o[0] if o else 3)})"/>'
            elif k == 'prick':                    # antal, färg, (r0, r1), (ta, tb), (va, vb), gloria, styrka, oskärpa
                _, n, col, (r0, r1), (ta, tb), (va, vb), halo, op, *o = m; s = h = ''
                for x, y, t in self.spridda(n, ta, tb, va, vb):
                    q = R.uniform(r0, r1) * (.6 + .4 * F.hojd(t) / (F.top + F.bot))
                    if halo: h += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{q*1.75:.1f}" ry="{q*1.6:.1f}"/>'
                    s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{q*R.uniform(.95,1.25):.1f}" ry="{q*R.uniform(.8,1):.1f}"/>'
                ut += (f'<g fill="{halo}" opacity="{op*.7:.2f}" filter="url(#b1)">{h}</g>' if halo else '') + f'<g fill="{col}" opacity="{op}" filter="url(#{self.suddig(o[0] if o else 1.2)})">{s}</g>'
            elif k == 'flack':                    # t, v, r, färg, styrka, ring, (sx, sy), oskärpa
                _, t, v, q, col, op, *o = m; ring = o[0] if o else None; sx, sy = o[1] if len(o) > 1 else (1.1, 1); sud = o[2] if len(o) > 2 else 3; x, y = F.x(t), F.y(t, v)
                if ring: ut += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{q*sx*1.45:.1f}" ry="{q*sy*1.45:.1f}" fill="{ring}" opacity="{op}" filter="url(#b1)"/>'
                ut += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{q*sx:.1f}" ry="{q*sy:.1f}" fill="{col}" opacity="{op}" filter="url(#{self.suddig(sud)})"/>'
            elif k == 'ton':                      # t, v, rx, ry, färg, styrka: mjuk färg
                _, t, v, rx, ry, col, op = m; ut += f'<ellipse cx="{F.x(t):.1f}" cy="{F.y(t, v):.1f}" rx="{rx}" ry="{ry}" fill="{col}" opacity="{op}" filter="url(#{self.suddig(min(rx, ry)*.4)})"/>'
            elif k == 'zon':                      # (ta, tb), (va, vb), färg, styrka, oskärpa: hela bukten eller ryggen i en egen färg
                _, (ta, tb), (va, vb), col, op, sud = m; ut += f'<path d="{self.zon(ta, tb, va, vb)}" fill="{col}" opacity="{op}" filter="url(#{self.suddig(sud)})"/>'
            elif k in ('brus', 'linjer'):         # färg, styrka, (fx, fy), tröskel, skärpa, frö, (va, vb), (ta, tb)
                _, col, op, sk, tr, sp, fro, *o = m; b = self.brus(col, op, sk, tr, sp, fro, linjer=(tr or True) if k == 'linjer' else False); (va, vb), (ta, tb) = (o + [(-1.05, 1.05), (-.02, 1.02)][len(o):]) if len(o) < 2 else o
                i = self.nid('zm'); self.defs.append(f'<mask id="{i}"><path d="{self.zon(ta, tb, va, vb)}" fill="#fff" filter="url(#b16)"/></mask>'); ut += f'<g mask="url(#{i})">{b}</g>'
            elif k == 'vagor':                    # antal, färg, bredd, styrka, (ta, tb), (va, vb), utslag, våglängd: vågiga linjer längs sidan (diskus)
                _, n, col, w, op, (ta, tb), (va, vb), amp, vl = m; d = ''
                for j in range(n):
                    v = lerp(va, vb, j / max(1, n - 1)); f0 = R.uniform(0, 6); a0 = ta + R.uniform(0, .03); pts = []
                    for i in range(80): t = lerp(a0, tb - R.uniform(0, .004), i / 79); pts.append((F.x(t), F.y(t, v) + amp * math.sin(t * vl + f0 + j * .9) * (.6 + .4 * math.sin(t * vl * .37 + j)) * F.hojd(t) / (F.top + F.bot)))
                    d += f'M {pts[0][0]:.1f} {pts[0][1]:.1f} ' + catmull(pts[::2] + [pts[-1]])
                ut += f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" opacity="{op}" filter="url(#b1)"/>'
            elif k == 'tiger':                    # antal, färg, bredd, styrka, (ta, tb), (v0, v1): oregelbundna tvärränder
                _, n, col, w, op, (ta, tb), (v0, v1), *o = m; d = ''
                for i in range(n): t = lerp(ta, tb, (i + R.uniform(-.18, .18)) / max(1, n - 1)); d += self.stav(min(1, max(.01, t)), w * R.uniform(.65, 1.2), v0, v1 * R.uniform(.75, 1.1), R.uniform(-10, 26), R.uniform(.2, .55), R.uniform(3, 9)) + ' '
                ut += f'<path d="{d}" fill="{col}" opacity="{op}" filter="url(#{self.suddig(o[0] if o else 1.6)})"/>'
            elif k == 'fjallprick':               # färg, r, styrka, (va, vb), (ta, tb), var: en prick på varje fjäll
                _, col, q, op, (va, vb), (ta, tb), *o = m; s = ''
                for x, y, t, v, st in self.fjallnat():
                    if ta <= t <= tb and va <= v <= vb: s += f'<ellipse cx="{x-st*.18:.1f}" cy="{y:.1f}" rx="{q*st*.8:.1f}" ry="{q*st:.1f}"/>'
                ut += f'<g fill="{col}" opacity="{op}" filter="url(#b1)">{s}</g>'
            elif k == 'fjallkant':                # färg, bredd (del av fjället), styrka, (va, vb), (ta, tb): färgad kant på varje fjäll, starkare från ta till tb
                _, col, w, op, (va, vb), (ta, tb) = m; G = {}
                for x, y, t, v, st in self.fjallnat():
                    q = (t - ta) / (tb - ta)
                    if q > 0 and va <= v <= vb: q = min(4, int(q * 5)); a, b = st * .3, st * .47; G.setdefault(q, []).append(f'M {x+a:.1f} {y-b:.1f} Q {x-a*1.6:.1f} {y:.1f} {x+a:.1f} {y+b:.1f}'); G.setdefault('s', st)
                st = G.pop('s', 20); ut += ''.join(f'<path d="{" ".join(d)}" fill="none" stroke="{col}" stroke-width="{st*w:.1f}" stroke-linecap="round" opacity="{op*(q+1)/5:.2f}" filter="url(#b1)"/>' for q, d in G.items())
            elif k == 'plator':                   # (ta, tb), antal, v-gräns, färg, styrka: två rader benplåtar (pansarmalar)
                _, (ta, tb), n, vm, col, op = m; d = l = ''
                for i in range(n):
                    t = lerp(ta, tb, (i + .5) / n); x = F.x(t); st = (tb - ta) * F.L / n; y0, y1, y2 = F.yt(t), F.y(t, vm), F.yb(t)
                    for a, b_ in ((y0, y1), (y1, y2)): d += f'M {x+st*.62:.1f} {a:.1f} C {x-st*.4:.1f} {lerp(a,b_,.25):.1f}, {x-st*.4:.1f} {lerp(a,b_,.75):.1f}, {x+st*.62:.1f} {b_:.1f} '; l += f'M {x+st*.62-4:.1f} {lerp(a,b_,.06):.1f} C {x-st*.4-4:.1f} {lerp(a,b_,.28):.1f}, {x-st*.4-4:.1f} {lerp(a,b_,.72):.1f}, {x+st*.62-4:.1f} {lerp(a,b_,.94):.1f} '
                d += f'M {P([(F.x(lerp(ta, tb, i/30)), F.y(lerp(ta, tb, i/30), vm)) for i in range(31)])}'
                ut += f'<path d="{l}" fill="none" stroke="rgba(255,250,220,.5)" stroke-width="4" opacity="{op*.8:.2f}" filter="url(#b1)"/><path d="{d}" fill="none" stroke="{col}" stroke-width="2.6" opacity="{op}"/>'
            elif k == 'rader':                    # [v...], antal, (ta, tb), färg, styrka, storlek: rader av kölade benplåtar (sugmalar) eller taggar
                _, V, n, (ta, tb), col, op, st0 = m; d = l = ''
                for v in V:
                    for i in range(n):
                        t = lerp(ta, tb, i / (n - 1)); x, y = F.x(t), F.y(t, v); st = st0 * (.35 + .65 * F.hojd(t) / (F.top + F.bot)); d += f'M {x+st:.1f} {y-st*.75:.1f} Q {x-st*.5:.1f} {y-st*.5:.1f} {x-st*.8:.1f} {y:.1f} Q {x-st*.5:.1f} {y+st*.5:.1f} {x+st:.1f} {y+st*.75:.1f} '; l += f'M {x+st*.8:.1f} {y:.1f} L {x-st*.6:.1f} {y:.1f} '
                ut += f'<path d="{d}" fill="none" stroke="{col}" stroke-width="2.4" opacity="{op}"/><path d="{l}" fill="none" stroke="rgba(255,250,220,.55)" stroke-width="2.4" opacity="{op}" stroke-linecap="round"/>'
            elif k == 'sidolinje':                # väg, färg, styrka, (ta, tb)
                _, v, col, op, (ta, tb) = m; V = mjuk(v) if isinstance(v, list) else lambda t: v; d = 'M ' + P([(F.x(lerp(ta, tb, i / 60)), F.y(lerp(ta, tb, i / 60), V(lerp(ta, tb, i / 60)))) for i in range(61)]); ut += f'<path d="{d}" fill="none" stroke="{col}" stroke-width="4" stroke-dasharray="7 5" opacity="{op}"/>'
            elif k == 'lys':                      # väg, bredd, färg, (ta, tb): lysande band (neontetra)
                _, v, w, col, (ta, tb) = m; ut += f'<path d="{self.strimma(v, w*1.6, ta, tb)}" fill="{col}" opacity=".55" filter="url(#b8)"/><path d="{self.strimma(v, w, ta, tb)}" fill="{col}" filter="url(#b1)"/><path d="{self.strimma(v, w*.34, ta+.01, tb-.02)}" fill="#fff" opacity=".6" filter="url(#b4)"/>'
            else: raise ValueError(k)
        return ut

    def suddig(self, s):
        s = round(float(s), 1)
        if not hasattr(self, 'sud'): self.sud = {}
        if s not in self.sud: self.sud[s] = self.nid('su'); self.defs.append(f'<filter id="{self.sud[s]}" filterUnits="userSpaceOnUse" {YTA}><feGaussianBlur stdDeviation="{s}"/></filter>')
        return self.sud[s]

    def fjallnat(self):
        """alla fjäll, i rader som följer kroppen: (x, y, t, v, storlek)"""
        F = self.F; st = self.p['fjall'][0]; n = max(4, round((F.top + F.bot) / st)); t = (self.p.get('gal') or {}).get('t', .2) * .9; ut = []; i = 0
        while t < 1.0:
            s = F.hojd(t) / n; s = max(s, st * .42)
            for j in range(n + 1):
                q = (j + (.5 if i % 2 else 0)) / n
                if q <= 1: y = lerp(F.yt(t), F.yb(t), q); a = F.axis(t); ut.append((F.x(t), y, t, (y - a) / ((a - F.yt(t)) if y < a else (F.yb(t) - a) or 1), F.hojd(t) / n))
            t += s * .5 / F.L; i += 1
        return ut

    def fjall(self):
        f = self.p.get('fjall')
        if not f or f[1] <= 0: return ''
        kant = f[2] if len(f) > 2 else 'rgba(20,25,5,.6)'; G = {}; tg = (self.p.get('gal') or {}).get('t', .2)
        for x, y, t, v, s in self.fjallnat():
            k = (min(3, int((v + 1) * 2)), t < tg * 1.18); g = G.setdefault(k, ['', '', 0, 0]); a, b = s * .32, s * .52
            g[0] += f'M {x+a:.1f} {y-b:.1f} Q {x-a*1.75:.1f} {y:.1f} {x+a:.1f} {y+b:.1f} '; g[1] += f'M {x+a-s*.13:.1f} {y-b*.7:.1f} Q {x-a*1.75+s*.12:.1f} {y:.1f} {x+a-s*.13:.1f} {y+b*.7:.1f} '; g[2] += s; g[3] += 1
        ut = ''
        for (q, nara), (d, l, su, n) in G.items():
            s = su / n; o = f[1] * (1, .92, .7, .4)[q] * (.5 if nara else 1); ut += f'<path d="{l}" stroke="rgba(255,250,215,.42)" stroke-width="{max(.9, s*.08):.2f}" opacity="{o:.2f}"/><path d="{d}" stroke="{kant}" stroke-width="{max(1, s*.075):.2f}" opacity="{o:.2f}"/>'
        return f'<g fill="none">{ut}</g>'

    # ---------- huvudet ----------
    def huvud(self):
        F, p = self.F, self.p; s = ''; g = p.get('gal', {})
        if g is not None:
            t = g.get('t', .22); v0, v1 = g.get('v', (-.62, .86)); boj = g.get('boj', .16); H = F.hojd(t); x = F.x(t); st = g.get('styrka', 1); y0, y1 = F.y(t, v0), F.y(t * .93, v1); b = boj * (y1 - y0)
            d = f'M {x+b*.55:.1f} {y0:.1f} C {x-b*.5:.1f} {lerp(y0,y1,.18):.1f}, {x-b*1.05:.1f} {lerp(y0,y1,.42):.1f}, {x-b*.72:.1f} {lerp(y0,y1,.62):.1f} C {x-b*.4:.1f} {lerp(y0,y1,.82):.1f}, {x+b*1.1:.1f} {lerp(y0,y1,.94):.1f}, {x+b*2.6:.1f} {y1:.1f}'
            w = min(9, max(4, H * .03)); s += f'<path d="{d}" fill="none" stroke="rgba(18,16,4,.55)" stroke-width="{w*2.2:.1f}" filter="url(#b8)" transform="translate({-w:.1f} 0)" opacity="{st}"/><path d="{d}" fill="none" stroke="rgba(28,26,8,.62)" stroke-width="2.6" stroke-linecap="round" opacity="{st}"/><path d="{d}" fill="none" stroke="rgba(255,248,215,.5)" stroke-width="4" filter="url(#b4)" transform="translate({w*.8:.1f} 0)" opacity="{st}"/>'
            if g.get('rod'): s += f'<ellipse cx="{x+b*.6:.1f}" cy="{lerp(y0,y1,.55):.1f}" rx="{H*.13:.1f}" ry="{H*.2:.1f}" fill="{g["rod"]}" opacity=".35" filter="url(#b16)"/>'
            if not g.get('slat'):                 # förlocket och en ljus kind
                xp = x + H * g.get('for', .16); s += f'<path d="M {xp:.1f} {lerp(y0,y1,.14):.1f} C {xp-H*.05:.1f} {lerp(y0,y1,.45):.1f}, {xp-H*.03:.1f} {lerp(y0,y1,.72):.1f}, {xp+H*.1:.1f} {lerp(y0,y1,.9):.1f}" fill="none" stroke="rgba(28,26,8,.32)" stroke-width="2.2" opacity="{st}"/><ellipse cx="{lerp(x, xp, .5):.1f}" cy="{lerp(y0,y1,.42):.1f}" rx="{H*.05:.1f}" ry="{H*.15:.1f}" fill="#fff" opacity="{.2*st:.2f}" filter="url(#b8)"/>'
        if p.get('galspringor'):                  # hajar: (antal, t, steg, v0, v1)
            n, t0, dt, v0, v1 = p['galspringor']
            for i in range(n): t = t0 + i * dt; x, y0, y1 = F.x(t), F.y(t, v0), F.y(t, v1); s += f'<path d="M {x:.1f} {y0:.1f} Q {x-9:.1f} {(y0+y1)/2:.1f} {x:.1f} {y1:.1f}" fill="none" stroke="rgba(18,18,14,.6)" stroke-width="3.6" stroke-linecap="round"/><path d="M {x+4:.1f} {y0:.1f} Q {x-5:.1f} {(y0+y1)/2:.1f} {x+4:.1f} {y1:.1f}" fill="none" stroke="rgba(255,255,240,.3)" stroke-width="2"/>'
        return s + self.munnen()

    def munpunkt(self):
        F, m = self.F, self.p.get('mun') or {}; return NOSE + F.cap_rx * .92 - m.get('bak', 0) * F.L, F.cap_cy + m.get('y', 0)

    def munnen(self):
        """l = längd (del av kroppen), lut = nedåt mot mungipan, y = under nosspetsen, bak = bakom nosspetsen, lapp = läppfärg, tand = (antal, storlek), kake = färg på underkäken"""
        F, m = self.F, self.p.get('mun', {})
        if m is None: return ''
        l = m.get('l', .07) * F.L; lut = m.get('lut', .1); nx, ny = self.munpunkt(); ex, ey = nx - l, ny + l * lut; boj = m.get('boj', .25); d = f'M {nx+1:.1f} {ny:.1f} C {lerp(nx,ex,.35):.1f} {lerp(ny,ey,.35-boj):.1f}, {lerp(nx,ex,.7):.1f} {lerp(ny,ey,1.1):.1f}, {ex:.1f} {ey:.1f}'; s = ''
        w = m.get('w', 3.2)
        if m.get('kake'): s += f'<path d="{d} L {ex:.1f} {ey+l*.3:.1f} Q {lerp(nx,ex,.5):.1f} {max(ny,ey)+l*.45:.1f} {nx:.1f} {ny+l*.2:.1f} Z" fill="{m["kake"]}" opacity=".7" filter="url(#b4)"/>'
        if m.get('lapp'): s += f'<path d="{d}" fill="none" stroke="{m["lapp"]}" stroke-width="{w*4:.1f}" stroke-linecap="round" filter="url(#b1)" opacity=".85"/>'
        s += f'<path d="{d}" fill="none" stroke="rgba(25,16,5,.72)" stroke-width="{w}" stroke-linecap="round"/><path d="{d}" fill="none" stroke="rgba(255,248,220,.45)" stroke-width="{w*1.5:.1f}" stroke-linecap="round" filter="url(#b1)" transform="translate(-3 {w*2.2:.1f})"/>'
        s += f'<path d="M {ex+2:.1f} {ey-l*.12:.1f} q {-l*.12:.1f} {l*.14:.1f} {-l*.02:.1f} {l*.3:.1f}" fill="none" stroke="rgba(25,18,5,.3)" stroke-width="2.4" stroke-linecap="round"/>'      # överkäksbenet
        if m.get('nas', True): t = (self.p.get('oga') or self.p['blick'])[0] * .5; s += f'<ellipse cx="{F.x(t):.1f}" cy="{F.y(t, -.5):.1f}" rx="4.6" ry="3.2" fill="rgba(20,16,5,.6)"/>'
        return s

    def ogat(self, t, v, q, iris=GULD, pupill=.55, ring=None):
        F = self.F; x, y = F.x(t), F.y(t, v); g = rad(self, x - q * .1, y - q * .1, q * 1.2, [(.35, iris[0]), (.75, iris[1]), (1, iris[2])])
        s = f'<circle cx="{x:.1f}" cy="{y+2:.1f}" r="{q*1.27:.1f}" fill="rgba(20,20,5,.5)" filter="url(#b4)"/>' + (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{q*1.22:.1f}" fill="{ring}"/>' if ring else '')
        return s + (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{q:.1f}" fill="{g}"/><circle cx="{x+q*.08:.1f}" cy="{y+q*.03:.1f}" r="{q*pupill:.1f}" fill="#0d0d08"/><ellipse cx="{x-q*.3:.1f}" cy="{y-q*.4:.1f}" rx="{q*.33:.1f}" ry="{q*.22:.1f}" fill="#fff" opacity=".9" transform="rotate(-25 {x-q*.3:.1f} {y-q*.4:.1f})"/>'
                    f'<circle cx="{x+q*.45:.1f}" cy="{y+q*.4:.1f}" r="{max(1.5, q*.11):.1f}" fill="#fff" opacity=".55"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{q:.1f}" fill="none" stroke="rgba(40,30,5,.5)" stroke-width="2"/>')

    # ---------- allt ----------
    def bygg(self):
        F, p = self.F, self.p; kropp = F.body_path(); dj = F.top + F.bot; bs = dj * .06; o = p.get('farg'); o = o if isinstance(o[0], tuple) else [(i / (len(o) - 1), c) for i, c in enumerate(o)]
        g0, g1 = p.get('toning', (min(F.yt(t / 40) for t in range(41)), max(F.yb(t / 40) for t in range(41)))); sud = lambda i, s: f'<filter id="{i}" filterUnits="userSpaceOnUse" {YTA}><feGaussianBlur stdDeviation="{s:.1f}"/></filter>'
        defs0 = f'<clipPath id="cBody"><path d="{kropp}"/></clipPath>' + sud('b1', 1.2) + sud('b4', 4) + sud('b8', 8) + sud('b16', max(6, min(20, bs * .9))) + f'<linearGradient id="gBody" x1="0" y1="{g0:.0f}" x2="0" y2="{g1:.0f}" gradientUnits="userSpaceOnUse">' + ''.join(f'<stop offset="{a}" stop-color="{c}"/>' for a, c in o) + '</linearGradient>'
        ex = lambda k: p[k](self) if p.get(k) else ''
        bak = ex('bak') + ''.join(self.fena(s, 'rygg') for s in p.get('rygg', [])) + ''.join(self.fena(s, 'buk') for s in p.get('buk', []) if not s.get('framfor')) + self.stjart()
        tg = (p.get('gal') or {}).get('t', .2); kant = lambda v, a, b, n=40: 'M ' + P([(F.x(lerp(a, b, i / n)), F.y(lerp(a, b, i / n), v)) for i in range(n + 1)]); gl, inre, bukskugga = p.get('glans', .34), p.get('inre', .5), p.get('bukskugga', .28); bred = min(dj * .13, 46)
        s = f'<path d="{kropp}" fill="url(#gBody)"/><g clip-path="url(#cBody)">{self.monster(p.get("mon", []))}{self.fjall()}{ex("kropp")}{self.monster(p.get("over", []))}'
        s += f'<path d="{F.oppen}" fill="none" stroke="rgba(15,18,5,{inre})" stroke-width="{bred:.1f}" filter="url(#b16)"/><path d="{kant(p.get("glansv", -.52), .96, tg + .02)}" fill="none" stroke="rgba(255,255,240,{gl})" stroke-width="{bred:.1f}" filter="url(#b16)" stroke-linecap="round"/>'
        s += f'<path d="{kant(-.45, tg - .01, .025, 20)}" fill="none" stroke="rgba(255,255,240,{gl})" stroke-width="{bred*.55:.1f}" filter="url(#b8)" stroke-linecap="round"/><path d="{kant(.86, .95, .06)}" fill="none" stroke="rgba(70,58,30,{bukskugga})" stroke-width="{bred*.8:.1f}" filter="url(#b16)"/>'
        s += f'<path d="{F.oppen}" fill="none" stroke="rgba(12,12,4,.35)" stroke-width="3" filter="url(#b1)"/>{self.huvud()}</g>'
        fram = ''.join(self.fena(q, 'buk') for q in p.get('buk', []) if q.get('framfor')) + self.brost(); og = ''
        if p.get('oga'):
            e = p['oga']; e2 = p.get('oga2'); og = (self.ogat(*e2) if e2 else '') + self.ogat(*e)
        for q in p.get('tommar', []): t, v, a, l, boj, w, c = q; fram += self.tom(F.x(t), F.y(t, v), a, l, boj, w, c)
        return self.ihop(defs0, bak, s + self.beak(), fram + ex('fram') + og + ex('sist'))

    def ihop(self, defs0, bak, kropp, fram): return defs0, bak + kropp + fram

    def svg(self, bredd=1200, luft=26):
        defs0, s = self.bygg(); pts = self.F.bbox_pts + self.extra_pts; x0, x1, y0, y1 = min(q[0] for q in pts) - luft, max(q[0] for q in pts) + luft, min(q[1] for q in pts) - luft, max(q[1] for q in pts) + luft
        return slut(defs0 + ''.join(self.defs), s, x0, y0, x1 - x0, y1 - y0, bredd)


def slut(defs, s, x, y, w, h, bredd=1200):
    B, H = (bredd, round(bredd * h / w)) if w >= h else (round(bredd * w / h), bredd)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x:.0f} {y:.0f} {w:.0f} {h:.0f}" width="{B}" height="{H}"><defs>{defs}</defs>{s}</svg>', (B, H)


def rita(p):
    q = dict(p); return Rit(q).svg()


# ================= sedda ovanifrån: rockor, gitarrocka och sågfisk =================
class Platt(Rit):
    """profil = [(x, halva bredden), ...] från nosen (höger) och bakåt, svans = [(x, halva bredden)]. Mönstret ritas i koordinater (x, y) med mitten på y = CY"""
    def __init__(self, p): self.p = p; self.defs = []; self.uid = 0; self.extra_pts = []; self.rng = random.Random(p.get('seed', zlib.crc32(p['id'].encode()))); self.F = self; self.sud = {}

    def halv(self, pts): f = [(x, CY - w) for x, w in pts]; g = [(x, CY + w) for x, w in pts[::-1]]; self.extra_pts += f + g; return f'M {f[0][0]:.1f} {f[0][1]:.1f} {catmull(f)}L {g[0][0]:.1f} {g[0][1]:.1f} {catmull(g)}Z'

    def inne(self, x, y, marg=.94):
        P_ = self.p['profil']
        for (x0, w0), (x1, w1) in zip(P_, P_[1:]):
            if min(x0, x1) <= x <= max(x0, x1): return abs(y - CY) < marg * lerp(w0, w1, (x - x0) / ((x1 - x0) or 1))
        return False

    def spr(self, n, d, marg=.94):
        R = self.rng; X = [q[0] for q in self.p['profil']]; W = max(q[1] for q in self.p['profil']); ut = []
        for _ in range(n * 60):
            if len(ut) >= n: break
            x, y = R.uniform(min(X), max(X)), CY + R.uniform(-W, W)
            if self.inne(x, y, marg) and all((x - a) ** 2 + (y - b) ** 2 > d * d for a, b in ut): ut.append((x, y))
        return ut

    def bygg(self):
        p = self.p; c = p['farg']; X = [q[0] for q in p['profil']]; W = max(q[1] for q in p['profil']); xm = p.get('mitt', (min(X) + max(X)) / 2 + 40); d = self.halv(p['profil']); sud = lambda i, s: f'<filter id="{i}" filterUnits="userSpaceOnUse" {YTA}><feGaussianBlur stdDeviation="{s:.1f}"/></filter>'
        defs = f'<clipPath id="cBody"><path d="{d}"/></clipPath>' + sud('b1', 1.2) + sud('b4', 4) + sud('b8', 8) + sud('b16', p.get('mjukhet', 18)); K = lin(self, 0, CY - W, 0, CY + W, [(0, c[0]), (.2, c[1]), (.5, c[2]), (.8, c[1]), (1, c[0])]); ex = lambda k: p[k](self) if p.get(k) else ''
        s = ex('bak')
        if p.get('svans'):
            S = self.halv(p['svans']); w = max(q[1] for q in p['svans']); s += f'<path d="{S}" fill="{lin(self, 0, CY-w, 0, CY+w, [(0, c[0]), (.45, c[2]), (1, c[0])])}"/>' + ex('svansmon')
        s += f'<path d="{d}" fill="{K}"/><g clip-path="url(#cBody)">{ex("mon")}<path d="{d}" fill="none" stroke="rgba(18,14,5,.55)" stroke-width="{p.get("kantskugga", 46)}" filter="url(#b16)"/>'
        if p.get('ljuskant'): s += f'<path d="{d}" fill="none" stroke="{p["ljuskant"]}" stroke-width="7" opacity=".6" filter="url(#b1)"/>'
        s += f'<ellipse cx="{xm:.0f}" cy="{CY-W*.4:.0f}" rx="{W*.8:.0f}" ry="{W*.2:.0f}" fill="#fffff0" opacity=".2" filter="url(#b16)"/><path d="M {max(X)-60} {CY} L {min(X)+30} {CY}" stroke="rgba(255,255,240,.2)" stroke-width="{W*.16:.0f}" filter="url(#b16)"/></g>'
        for sg in (-1, 1):                        # ögonen och sprutöppningarna bakom dem
            ex_, dy, q = p.get('ogon', (max(X) - 190, 44, 15)); y = CY + sg * dy; f = p.get('iris', GULD)
            s += f'<ellipse cx="{ex_-q*1.9:.1f}" cy="{y+sg*3:.1f}" rx="{q*1.05:.1f}" ry="{q*.72:.1f}" fill="rgba(18,14,6,.75)"/><ellipse cx="{ex_-q*1.8:.1f}" cy="{y+sg*1:.1f}" rx="{q*1.25:.1f}" ry="{q*.95:.1f}" fill="none" stroke="rgba(255,250,220,.3)" stroke-width="2"/><ellipse cx="{ex_:.1f}" cy="{y:.1f}" rx="{q*1.45:.1f}" ry="{q*1.2:.1f}" fill="{c[1]}"/><ellipse cx="{ex_:.1f}" cy="{y+2:.1f}" rx="{q*1.3:.1f}" ry="{q*1.05:.1f}" fill="rgba(20,15,5,.45)" filter="url(#b4)"/><ellipse cx="{ex_:.1f}" cy="{y:.1f}" rx="{q:.1f}" ry="{q*.78:.1f}" fill="{f[1]}"/><ellipse cx="{ex_+1:.1f}" cy="{y:.1f}" rx="{q*.5:.1f}" ry="{q*.36:.1f}" fill="#0d0d08"/><ellipse cx="{ex_-q*.25:.1f}" cy="{y-q*.28:.1f}" rx="{q*.3:.1f}" ry="{q*.18:.1f}" fill="#fff" opacity=".9"/>'
        return defs, s + ex('fram')

    def svg(self, bredd=1200, luft=26):
        defs0, s = self.bygg(); pts = self.extra_pts; x0, x1, y0, y1 = min(q[0] for q in pts) - luft, max(q[0] for q in pts) + luft, min(q[1] for q in pts) - luft, max(q[1] for q in pts) + luft
        return slut(defs0 + ''.join(self.defs), s, x0, y0, x1 - x0, y1 - y0, bredd)


def ovanifran(p): return Platt(dict(p)).svg()
