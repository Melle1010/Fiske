"""Former och mönster för Nordamerikas fiskar, byggda på fiskar/verktyg/fishgen.py så att stilen är densamma.

form(p) ritar en vanlig fisk från sidan, med det här utöver fishgens fält:
    profil   [(t, upp, ner), ...] kroppens höjd över och under mittlinjen, t = 0 vid nosen och 1 vid stjärten. Ersätter top, bot, tm, blunt, ped, taper
    boj      [(t, y), ...] mittlinjen flyttas y neråt (muränan slingrar sig)
    fenor    prof får också vara en lista med höjder (0–1) från fenans framkant till bakkant. band = tvärränder på fenan
    tail     type 'form' med kant = ett namn i KANTER eller en lista [(x, y), ...] från övre spetsen till den nedre, x = 0 (stjärtroten) till 1, y = -1 till 1
    pattern  fishgens mönster och de i MONSTER nedan. v = -1 på ryggen, 0 på mittlinjen, 1 på buken
    over     samma mönster, men ovanpå gällocket
    skagg    [(t, v, längd, riktning, böj, tjocklek, färg)] skäggtömmar. skagg_bak = de på andra sidan
    bak, fram   funktioner (b) -> svg, för det som sitter bakom eller framför kroppen
Rockorna, sågfisken och sjöhästen har egna funktioner längst ner."""
import math, os, random, sys, types
HAR = os.path.dirname(os.path.abspath(__file__))
for m in ('verktyg', 'saga'):
    if (d := os.path.join(HAR, '..', '..', m)) not in sys.path: sys.path.insert(0, d)
from fishgen import Builder, Fish, CY, NOSE, P, catmull, lerp
from rita_saga import lin, rad, horn, kurva, r

VIDD = ('x="-600" y="-600" width="2800" height="2000"', 'x="0" y="0" width="1600" height="900"')      # fishgens filter och masker räcker inte för de längsta fiskarna
KANTER = {
    'svag': [(.98, -1), (.9, -.55), (.83, 0), (.9, .55), (.98, 1)], 'rak': [(.94, -.98), (1, -.5), (1.02, 0), (1, .5), (.94, .98)],
    'rund': [(.62, -.96), (.92, -.62), (1.04, 0), (.92, .62), (.62, .96)], 'fena': [(.5, -.9), (.86, -.86), (1.06, -.24), (.92, .5), (.56, .92)],
    'gaffel': [(1, -1), (.74, -.5), (.56, 0), (.74, .5), (1, 1)], 'djup': [(1, -1), (.62, -.46), (.4, 0), (.62, .46), (1, 1)],
    'mane': [(1, -1), (.5, -.52), (.26, 0), (.5, .52), (1, 1)], 'lyra': [(1.1, -1), (.76, -.72), (.7, 0), (.76, .72), (1.1, 1)],
}


def spline(pts):
    """mjuk kurva genom punkterna, utan att skjuta över (Fritsch–Carlson)"""
    X, Y = [p[0] for p in pts], [p[1] for p in pts]; n = len(X); D = [(Y[i + 1] - Y[i]) / (X[i + 1] - X[i]) for i in range(n - 1)]
    M = [D[0]] + [0 if a * b <= 0 else 2 * a * b / (a + b) for a, b in zip(D, D[1:])] + [D[-1]]
    def f(x):
        x = min(max(x, X[0]), X[-1]); i = 0
        while i < n - 2 and x > X[i + 1]: i += 1
        h = X[i + 1] - X[i]; s = (x - X[i]) / h
        return (2*s**3 - 3*s*s + 1) * Y[i] + (s**3 - 2*s*s + s) * h * M[i] + (3*s*s - 2*s**3) * Y[i + 1] + (s**3 - s*s) * h * M[i + 1]
    return f


def rundad(pts):
    """ännu mjukare kurva (naturlig kubisk spline): kroppens rygg och buk ska inte ha några hörn"""
    X, Y = [p[0] for p in pts], [p[1] for p in pts]; n = len(X); h = [X[i + 1] - X[i] for i in range(n - 1)]; l, mu, z = [1.0] * n, [0.0] * n, [0.0] * n; c = [0.0] * n
    for i in range(1, n - 1):
        a = 3 * ((Y[i + 1] - Y[i]) / h[i] - (Y[i] - Y[i - 1]) / h[i - 1]); l[i] = 2 * (X[i + 1] - X[i - 1]) - h[i - 1] * mu[i - 1]; mu[i] = h[i] / l[i]; z[i] = (a - h[i - 1] * z[i - 1]) / l[i]
    for i in range(n - 2, -1, -1): c[i] = z[i] - mu[i] * c[i + 1]
    def f(x):
        x = min(max(x, X[0]), X[-1]); i = 0
        while i < n - 2 and x > X[i + 1]: i += 1
        d = x - X[i]; return Y[i] + ((Y[i + 1] - Y[i]) / h[i] - h[i] * (2 * c[i] + c[i + 1]) / 3) * d + c[i] * d * d + (c[i + 1] - c[i]) / (3 * h[i]) * d ** 3
    return f


class Kropp(Fish):
    def __init__(self, p):
        self.U = self.B = None
        if p.get('profil'):
            L = p['profil']; p['top'], p['bot'] = max(q[1] for q in L), max(q[2] for q in L); p.setdefault('tm', max(L, key=lambda q: q[1] + q[2])[0]); p['ped'] = (L[-1][1] + L[-1][2]) / 2
            self.U, self.N_ = rundad([(math.sqrt(q[0]), q[1]) for q in L]), rundad([(math.sqrt(q[0]), q[2]) for q in L])      # roten ur t: nosen blir rund
        if p.get('boj'): self.B = rundad(p['boj'])
        super().__init__(p)

    def f(self, t, depth, which):
        if not self.U: return super().f(t, depth, which)
        return self.U(math.sqrt(max(t, 0))) / self.top if which == 'top' else self.N_(math.sqrt(max(t, 0))) / self.bot

    def axis(self, t): return super().axis(t) + (self.B(t) if self.B else 0)

    def pkt(self, t, v):
        a = self.axis(t); return self.x(t), a + (v * (a - self.yt(t)) if v < 0 else v * (self.yb(t) - a))

    def body_path(self):
        ts = [(1 - math.cos(math.pi * i / self.N)) / 2 for i in range(self.N + 1)]
        top, bot = [(self.x(t), self.yt(t)) for t in ts], [(self.x(t), self.yb(t)) for t in reversed(ts)]
        a, b = top[-1], bot[0]; h, my, rx = (b[1] - a[1]) / 2, (a[1] + b[1]) / 2, (b[1] - a[1]) / 2 * self.p.get('slut', .5)
        slut = [(a[0] - rx * math.sin(math.pi * i / 12), my - h * math.cos(math.pi * i / 12)) for i in range(1, 12)]      # fjällen slutar i en båge på stjärtfenan
        ry = (bot[-1][1] - top[0][1]) / 2; self.cap_cy = cy = (bot[-1][1] + top[0][1]) / 2; self.cap_rx = rx = ry * self.p.get('nose_cap', .5)
        nos = [(NOSE + rx * math.cos(v), cy + ry * math.sin(v)) for v in [math.pi / 2 - math.pi * i / 16 for i in range(1, 16)]]
        self.bbox_pts = top + slut + bot + nos
        return 'M ' + P(self.bbox_pts) + ' Z'


def mjuk(pts, stangd=False):
    if stangd: pts = pts + [pts[0]]
    return f'M {pts[0][0]:.1f} {pts[0][1]:.1f} ' + catmull(pts) + ('Z' if stangd else '')


# ================= mönster =================
def m_tvar(b, lista, farg, op=.6, blur='bS', v0=-1.05, v1=.6, ojamn=.16):
    """tvärband: (t, halva bredden) eller (t, bredd, v0, v1). Smalnar av neråt"""
    F, s = b.F, ''
    for rad_ in lista:
        t, w, a, e = (*rad_, v0, v1)[:4] if len(rad_) == 2 else rad_
        v, h, n = [], [], 9
        for i in range(n):
            u = i / (n - 1); vv = lerp(a, e, u); br = w * (1 - .62 * u ** 1.5) * (1 + F.rng.uniform(-ojamn, ojamn)); x, y = F.pkt(t, vv); x -= w * .25 * u; v.append((x + br, y)); h.append((x - br, y))
        s += f'<path d="{mjuk(v + h[::-1], True)}"/>'
    return f'<g fill="{farg}" opacity="{op}" filter="url(#{blur})">{s}</g>'


def m_svep(b, pts, w, farg, op=.8, blur='b1', spets=False, streck=None):
    """ett penseldrag genom punkterna (t, v)"""
    Q = [b.F.pkt(*q) for q in pts]
    if not spets: return f'<path d="{mjuk(Q)}" fill="none" stroke="{farg}" stroke-width="{w}" opacity="{op}" stroke-linecap="round" filter="url(#{blur})"{f""" stroke-dasharray="{streck}" """ if streck else ""}/>'
    n = 24; f, g = spline([(i, q[0]) for i, q in enumerate(Q)]), spline([(i, q[1]) for i, q in enumerate(Q)]); K = [(f(i / n * (len(Q) - 1)), g(i / n * (len(Q) - 1))) for i in range(n + 1)]; v, h = [], []
    for i, (x, y) in enumerate(K):
        A, B = K[max(0, i - 1)], K[min(n, i + 1)]; d = math.hypot(B[0] - A[0], B[1] - A[1]) or 1; br = w / 2 * math.sin(math.pi * lerp(.12, .94, i / n)) ** .8; nx, ny = (B[1] - A[1]) / d * br, -(B[0] - A[0]) / d * br; v.append((x + nx, y + ny)); h.append((x - nx, y - ny))
    return f'<path d="{mjuk(v + h[::-1], True)}" fill="{farg}" opacity="{op}" filter="url(#{blur})"/>'


def m_yta(b, pts, farg, op=.8, blur='b4'): return f'<path d="{mjuk([b.F.pkt(*q) for q in pts], True)}" fill="{farg}" opacity="{op}" filter="url(#{blur})"/>'


def m_rader(b, vs, n, farg, st, op=.7, ta=.22, tb=.97, jit=.25, blur='b1', lang=1.2):
    """prickar i raka rader längs kroppen, en per fjäll"""
    F, s = b.F, ''
    for j, v in enumerate(vs):
        for i in range(n):
            t = lerp(ta, tb, (i + (j % 2) * .5 + F.rng.uniform(-jit, jit)) / n)
            if t < ta or t > tb: continue
            x, y = F.pkt(t, v + F.rng.uniform(-.02, .02)); q = st * F.rng.uniform(.72, 1.15) * (1.1 - .35 * t); s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{q*lang:.1f}" ry="{q:.1f}"/>'
    return f'<g fill="{farg}" opacity="{op}" filter="url(#{blur})">{s}</g>'


def m_strimmor(b, vs, w, farg, op=.7, ta=.2, tb=.98, blur='b1', brott=0):
    """tunna linjer längs hela sidan. brott = hur ofta de hoppar lite åt sidan (0–1)"""
    F, s = b.F, ''
    for v in vs:
        d, hopp = '', 0
        for i in range(91):
            if brott and F.rng.random() < brott: hopp = F.rng.uniform(.03, .055) * (-1 if hopp > 0 else 1); ny = True
            else: ny = i == 0
            t = lerp(ta, tb, i / 90); x, y = F.pkt(t, (v + hopp) * (1 - .1 * t)); d += f'{"M" if ny else "L"} {x:.1f} {y:.1f} '
        s += f'<path d="{d}"/>'
    g = lin(b, F.x(ta), 0, F.x(tb), 0, [(0, farg, 0), (.07, farg, 1), (.9, farg, 1), (1, farg, 0)])      # tonar ut i ändarna
    return f'<g fill="none" stroke="{g}" stroke-width="{w}" opacity="{op}" stroke-linecap="round" filter="url(#{blur})">{s}</g>'


def m_stank(b, n, farg, r0, r1, op=.8, ta=.2, tb=1, va=-.98, vb=.6, blur='b1', lang=1.25, flikig=True):
    """oregelbundna fläckar, som bläckstänk. Mindre mot stjärten"""
    F, s = b.F, ''
    for _ in range(n):
        x, y, t = F.rng.uniform(0, 1), 0, 0; t = lerp(ta, tb, x); x, y = F.pkt(t, F.rng.uniform(va, vb)); q = F.rng.uniform(r0, r1) * (1.12 - .4 * t)
        if not flikig: s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{q*lang:.1f}" ry="{q:.1f}"/>'; continue
        k, f0 = 7, F.rng.uniform(0, 6.3); s += f'<path d="{mjuk([(x + math.cos(f0 + i / k * 6.283) * q * lang * (w := F.rng.uniform(.62, 1.3)), y + math.sin(f0 + i / k * 6.283) * q * w) for i in range(k)], True)}"/>'
    return f'<g fill="{farg}" opacity="{op}" filter="url(#{blur})">{s}</g>'


def m_oga(b, t, v, st, farg, ring, rw=.45, lang=1.0): x, y = b.F.pkt(t, v); return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{st*(1+rw)*lang:.1f}" ry="{st*(1+rw):.1f}" fill="{ring}" filter="url(#b1)"/><ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{st*lang:.1f}" ry="{st:.1f}" fill="{farg}" filter="url(#b1)"/>'


def m_ora(b, t, v, l, h, farg='#12161c', kant=None, spets=None, lut=0):
    """solabborrarnas "öra": fliken längst bak på gällocket. Den tonar in i kinden framåt"""
    x, y = b.F.pkt(t, v); flik = lambda l, h: f'M {l*.9:.1f} 0 C {l*.7:.1f} {-h*.7:.1f}, {-l*.2:.1f} {-h*1.12:.1f}, {-l*.72:.1f} {-h*.82:.1f} C {-l*1.12:.1f} {-h*.5:.1f}, {-l*1.12:.1f} {h*.5:.1f}, {-l*.72:.1f} {h*.82:.1f} C {-l*.2:.1f} {h*1.12:.1f}, {l*.7:.1f} {h*.7:.1f}, {l*.9:.1f} 0 Z'
    g = lin(b, l * .9, 0, l * .1, 0, [(0, farg, 0), (1, farg, 1)]); s = f'<g transform="translate({x:.1f} {y:.1f}) rotate({lut})">'
    if kant: s += f'<path d="{flik(l+7, h+6)}" fill="{lin(b, l*.5, 0, -l*.2, 0, [(0, kant, 0), (1, kant, .95)])}"/>'
    s += f'<path d="{flik(l, h)}" fill="{g}"/>'
    if spets: s += f'<path d="M {-l*.66:.1f} {-h*.72:.1f} C {-l*1.1:.1f} {-h*.45:.1f}, {-l*1.1:.1f} {h*.45:.1f}, {-l*.66:.1f} {h*.72:.1f} C {-l*.5:.1f} {h*.3:.1f}, {-l*.5:.1f} {-h*.3:.1f}, {-l*.66:.1f} {-h*.72:.1f} Z" fill="{spets}"/>'
    return s + f'<path d="M {l*.1:.1f} {-h*.5:.1f} Q {-l*.4:.1f} {-h*.72:.1f} {-l*.72:.1f} {-h*.4:.1f}" stroke="rgba(255,255,255,.26)" stroke-width="{h*.16:.1f}" fill="none" stroke-linecap="round" filter="url(#b1)"/></g>'


def m_fjall(b, farg, w=2.4, st=26, op=.6, ta=.2, tb=.98, v0=-.95, v1=.8):
    """tydliga fjällkanter (karpar, tarpon): bågar rad för rad"""
    F, s = b.F, ''; n = int((tb - ta) * F.L / st); m = max(4, int((F.top + F.bot) * (v1 - v0) / 2 / (st * .52)))
    for j in range(m + 1):
        v = lerp(v0, v1, j / m)
        for i in range(n):
            t = lerp(ta, tb, (i + (j % 2) * .5) / n); k = (F.yb(t) - F.yt(t)) / (F.top + F.bot); x, y = F.pkt(t, v); h = st * .62 * max(.5, k); s += f'M {x:.1f} {y-h:.1f} Q {x-st*.62:.1f} {y:.1f} {x:.1f} {y+h:.1f} '
    return f'<path d="{s}" fill="none" stroke="{farg}" stroke-width="{w}" opacity="{op}" stroke-linecap="round"/>'


def m_rutnat(b, farg, st=46, w=5, op=.8, ta=.2, tb=.98, v0=-.95, v1=.95, lang=1, ojamn=0, blur='b1'):
    """nät av sexkanter: plåtar (koffertfisken) eller en utdragen kedja (kedjegäddan). lang = hur utdragna, ojamn = hur skeva"""
    F, s = b.F, ''; dx, dy = 1.5 * st * lang / F.L, st * math.sqrt(3); H = {}
    def horn_(i, j):       # hörn (i, j) i nätet, gemensamma för grannarna
        if (i, j) not in H: H[i, j] = (F.rng.uniform(-ojamn, ojamn) * st * lang, F.rng.uniform(-ojamn, ojamn) * st)
        return H[i, j]
    n = int((tb - ta) / dx) + 1; m = int((F.top + F.bot) / dy) + 2
    for i in range(n):
        for j in range(-m, m + 1):
            cx, cy = ta + i * dx, j * dy + (i % 2) * dy / 2; pts = []
            for k in range(6):
                a = k * math.pi / 3; nyckel = (round((i * 3 + 2 * math.cos(a))), round((2 * j + i % 2 + math.sin(a) * 2 / math.sqrt(3)) * 1.0)); ox, oy = horn_(*nyckel); t = cx + st * lang * math.cos(a) / F.L; y = cy + st * math.sin(a) + oy; k_ = (F.yb(max(0, min(1, t))) - F.yt(max(0, min(1, t)))) / (F.top + F.bot); pts.append((F.x(t) + ox, F.axis(max(0, t)) + y * lerp(1, k_, .75)))
            v = cy / (F.top if cy < 0 else F.bot)
            if v0 <= v <= v1: s += 'M ' + P(pts) + ' Z '
    return f'<path d="{s}" fill="none" stroke="{farg}" stroke-width="{w}" opacity="{op}" stroke-linejoin="round" filter="url(#{blur})"/>'


def m_kyss(b, t, v, st, farg, op=.8): x, y = b.F.pkt(t, v); return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{st*1.2:.1f}" ry="{st:.1f}" fill="{farg}" opacity="{op}" filter="url(#b8)"/>'


MONSTER = dict(stank=m_stank, tvar=m_tvar, svep=m_svep, yta=m_yta, rader=m_rader, strimmor=m_strimmor, ring=m_oga, ora=m_ora, fjall=m_fjall, rutnat=m_rutnat, sken=m_kyss)


# ================= fisken =================
class Bygge(Builder):
    def __init__(self, p): K = Kropp(p); super().__init__(p); self.F = K; K.body_path()

    def fin_heights(self, prof, n, h):
        if isinstance(prof, str): return super().fin_heights(prof, n, h)
        f = spline([(i / (len(prof) - 1), v) for i, v in enumerate(prof)]); return [h * f(i / (n - 1)) for i in range(n)]

    def fin_decor(self, spec, cid, bases, tips):
        s = super().fin_decor(spec, cid, bases, tips)
        if spec.get('band'):                      # tvärränder längs fenan: (antal, färg, bredd)
            n, farg, w = spec['band']
            for i in range(n): u = (i + .75) / (n + .5); s += f'<path clip-path="url(#{cid})" d="M {P([(lerp(a[0], c[0], u), lerp(a[1], c[1], u)) for a, c in zip(bases, tips)])}" fill="none" stroke="{farg}" stroke-width="{w}" opacity=".7" filter="url(#b1)"/>'
        return s

    def patterns(self):
        alla, ut = self.p.get('pattern', []), ''
        for q in alla:
            if q[0] in MONSTER: ut += MONSTER[q[0]](self, *q[1:])
            else: self.p['pattern'] = [q]; ut += super().patterns()
        self.p['pattern'] = alla; return ut

    def head(self): return super().head() + ''.join(MONSTER[q[0]](self, *q[1:]) for q in self.p.get('over', []))

    def tail(self):
        tp = self.p.get('tail', {})
        if tp.get('type') != 'form': return super().tail()
        F = self.F; tl, th = tp.get('len', 170), tp.get('h', 160); px = F.ped_x; ya, yb = F.yt(1), F.yb(1); cy = (ya + yb) / 2 + tp.get('dy', 0); K = KANTER[tp['kant']] if isinstance(tp.get('kant', 'svag'), str) else tp['kant']
        E = [(px - x * tl, cy + y * th) for x, y in K]; u, l = E[0], E[-1]; b = tp.get('buk', .3)                  # b = hur mycket ytterkanten buktar
        kant = catmull(E) if not tp.get('vass') else ''.join(f'L {x:.1f} {y:.1f} ' for x, y in E[1:])
        d = (f'M {px+22:.1f} {ya+3:.1f} C {px-tl*.12:.1f} {ya-2:.1f}, {lerp(px, u[0], .62):.1f} {lerp(ya, u[1], .62+b*.6):.1f}, {u[0]:.1f} {u[1]:.1f} {kant}'
             f'C {lerp(px, l[0], .62):.1f} {lerp(yb, l[1], .62+b*.6):.1f}, {px-tl*.12:.1f} {yb+2:.1f}, {px+22:.1f} {yb-3:.1f} Z')
        self.extra_pts += E + [(min(x for x, _ in E) - 6, cy)]
        col, op = tp.get('col', ('#6a6a50', '#8a8a6a')), tp.get('op', (.95, .62)); cid = self.nid('tc'); self.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
        ex = min(x for x, _ in E); op = op if isinstance(op, tuple) else (op, op)
        s = f'<path d="{d}" fill="{lin(self, px + 10, cy, ex, cy, [(i / (len(col) - 1), c, lerp(op[0], op[1], i / (len(col) - 1))) for i, c in enumerate(col)])}"/><g clip-path="url(#{cid})">'
        for q in tp.get('falt', []): s += f'<path d="{mjuk([(px - x * tl, cy + y * th) for x, y in q[0]], True)}" fill="{q[1]}" opacity="{q[2]}" filter="url(#b4)"/>'                                       # färgfält i stjärten: ([(x, y), ...], färg, täckning)
        if tp.get('spots'):
            c, n, st = tp['spots']; s += f'<g fill="{c}" opacity=".8">' + ''.join(f'<ellipse cx="{F.rng.uniform(ex, px):.1f}" cy="{cy+F.rng.uniform(-th, th):.1f}" rx="{(q := st*F.rng.uniform(.7, 1.2))*1.1:.1f}" ry="{q:.1f}"/>' for _ in range(n)) + '</g>'
        if tp.get('band'):
            n, c, w = tp['band']
            for i in range(n): k = (i + .8) / (n + .6); s += f'<path d="{mjuk([(lerp(px, x, k), lerp(cy + (ya - yb) / 2 * (1 - 2 * j / (len(E) - 1)), y, k)) for j, (x, y) in enumerate(E)])}" fill="none" stroke="{c}" stroke-width="{w}" opacity=".7" filter="url(#b1)"/>'
        st = ''; n = tp.get('n', 15); seg = len(E) - 1
        for i in range(n):
            q = i / (n - 1) * seg; k = min(int(q), seg - 1); x, y = lerp(E[k][0], E[k + 1][0], q - k), lerp(E[k][1], E[k + 1][1], q - k); y0 = lerp(ya + 4, yb - 4, i / (n - 1)); st += f'M {px+10:.1f} {y0:.1f} Q {lerp(px, x, .5):.1f} {lerp(y0, y, .56+b*.2):.1f} {x+3:.1f} {y:.1f} '
        s += f'<path d="{st}" fill="none" stroke="{tp.get("ray", "rgba(40,30,10,.38)")}" stroke-width="2"/>'
        if tp.get('edge'): s += f'<path d="M {u[0]:.1f} {u[1]:.1f} {kant}" fill="none" stroke="{tp["edge"]}" stroke-width="{tp.get("kw", 20)}" opacity=".8" filter="url(#b4)"/>'
        if tp.get('sida'): s += f'<path d="{d}" fill="none" stroke="{tp["sida"]}" stroke-width="18" opacity=".8" filter="url(#b4)"/>'
        return s + f'</g><path d="{d}" fill="none" stroke="rgba(30,20,5,.17)" stroke-width="1.4"/>'


def skagg(b, L):
    s = ''
    for t, v, l, a, boj, w, farg in L:
        x, y = b.F.pkt(t, v); K = kurva(x, y, a, l, boj); up, ne = [], []
        for i, (px, py, d) in enumerate(K): br = w / 2 * (1 - i / len(K)) ** .7; nx, ny = math.sin(r(d)), math.cos(r(d)); up.append((px - nx * br, py - ny * br)); ne.append((px + nx * br, py + ny * br))
        b.extra_pts += up; s += f'<path d="{mjuk(up + ne[::-1], True)}" fill="{farg}"/><path d="{mjuk(up[1:-2])}" fill="none" stroke="rgba(255,240,215,.35)" stroke-width="{max(1, w*.22):.1f}" stroke-linecap="round"/>'
    return s


def tander(b, L, l, farg='#fffdf0', upp=False):
    """tänder längs en linje av (t, v)"""
    s = ''
    for i, (t, v) in enumerate(L): x, y = b.F.pkt(t, v); h = l * (.75 + .4 * ((i * 7) % 3) / 2) * (-1 if upp else 1); s += f'<path d="M {x-l*.24:.1f} {y:.1f} L {x+l*.04:.1f} {y+h:.1f} L {x+l*.26:.1f} {y:.1f} Z" fill="{farg}" stroke="rgba(60,40,20,.5)" stroke-width="1"/>'
    return s


def plattor(b, n, ta, tb, v, w, h, farg, lut=.35):
    """störarnas benplåtar i en rad: v = -1 är ryggens taggiga kam, annars rutor på sidan. farg = (ljus, mellan, mörk)"""
    F, s = b.F, ''
    for i in range(n):
        t = lerp(ta, tb, i / (n - 1)); x, y = F.pkt(t, v); k = .55 + .45 * math.sin(math.pi * min(1, .15 + .8 * i / (n - 1))); a, e = w * k, h * k
        if v == -1:
            y += 6; b.extra_pts.append((x, y - e)); g = lin(b, x, y - e, x, y, [(0, farg[0]), (.5, farg[1]), (1, farg[2])])
            s += f'<path d="M {x+a:.1f} {y+2:.1f} Q {x+a*.3:.1f} {y-e*.75:.1f} {x-a*lut:.1f} {y-e:.1f} Q {x-a*.5:.1f} {y-e*.3:.1f} {x-a:.1f} {y+3:.1f} Z" fill="{g}"/><path d="M {x+a*.7:.1f} {y-e*.2:.1f} Q {x+a*.2:.1f} {y-e*.7:.1f} {x-a*lut:.1f} {y-e:.1f}" fill="none" stroke="rgba(255,255,240,.5)" stroke-width="2"/>'
        else:
            s += (f'<path d="M {x+a:.1f} {y:.1f} L {x:.1f} {y-e:.1f} L {x-a:.1f} {y:.1f} L {x:.1f} {y+e:.1f} Z" fill="{farg[1]}" stroke="{farg[2]}" stroke-width="2" stroke-linejoin="round" opacity=".92"/>'
                  f'<path d="M {x+a*.9:.1f} {y:.1f} L {x:.1f} {y-e*.86:.1f} L {x-a*.9:.1f} {y:.1f} Z" fill="{farg[0]}" opacity=".75"/><path d="M {x+a*.75:.1f} {y:.1f} L {x-a*.75:.1f} {y:.1f}" stroke="rgba(255,255,245,.6)" stroke-width="2"/>')
    return s


def krok(b, l, h, farg, ljus):
    """laxhanarnas krokiga käkar under leken. Käkarna tonar in i huvudet, så att bara kroken syns"""
    x, y = NOSE + b.F.cap_rx * .4, b.F.cap_cy - 2; b.extra_pts += [(x + l * .62, y + h * .8), (x + l * .5, y - h * .5)]; F = b.F
    ton = lambda c: lin(b, x - l * 1.5, 0, x - l * .35, 0, [(0, c, 0), (1, c, 1)])
    s = (f'<path d="M {x-l*1.6:.1f} {y+h*.12:.1f} C {x-l*.5:.1f} {y+h*.2:.1f}, {x-l*.1:.1f} {y+h*.3:.1f}, {x+l*.12:.1f} {y+h*.02:.1f} C {x+l*.2:.1f} {y-h*.12:.1f}, {x+l*.3:.1f} {y+h*.02:.1f}, {x+l*.27:.1f} {y+h*.3:.1f} C {x+l*.22:.1f} {y+h*.66:.1f}, {x-l*.2:.1f} {y+h*.82:.1f}, {x-l*1.6:.1f} {y+h*1.02:.1f} Z" fill="{ton(ljus)}"/>'
         f'<path d="M {x-l*1.6:.1f} {y-h*.78:.1f} C {x-l*.7:.1f} {y-h*.62:.1f}, {x+l*.2:.1f} {y-h*.5:.1f}, {x+l*.46:.1f} {y-h*.08:.1f} C {x+l*.6:.1f} {y+h*.2:.1f}, {x+l*.56:.1f} {y+h*.62:.1f}, {x+l*.4:.1f} {y+h*.7:.1f} C {x+l*.4:.1f} {y+h*.4:.1f}, {x+l*.3:.1f} {y+h*.1:.1f}, {x:.1f} {y+h*.08:.1f} C {x-l*.4:.1f} {y+h*.08:.1f}, {x-l*.9:.1f} {y+h*.16:.1f}, {x-l*1.6:.1f} {y+h*.14:.1f} Z" fill="{ton(farg)}"/>'
         f'<path d="M {x-l*.9:.1f} {y-h*.58:.1f} C {x-l*.3:.1f} {y-h*.46:.1f}, {x+l*.2:.1f} {y-h*.36:.1f}, {x+l*.38:.1f} {y:.1f}" fill="none" stroke="rgba(255,255,240,.3)" stroke-width="{h*.16:.1f}" stroke-linecap="round" filter="url(#b1)"/>'
         f'<path d="M {x-l*2.1:.1f} {y+h*.26:.1f} C {x-l*1.4:.1f} {y+h*.16:.1f}, {x-l*.5:.1f} {y+h*.18:.1f}, {x-l*.02:.1f} {y+h*.1:.1f}" fill="none" stroke="rgba(15,10,5,.75)" stroke-width="3.6" stroke-linecap="round"/>')
    for i in range(6): u = x - l * (.0 + i * .24); s += f'<path d="M {u-3.4:.1f} {y+h*.12:.1f} l 3 {h*.24:.1f} l 3.6 {-h*.24:.1f} Z" fill="#fffdf0" stroke="rgba(60,40,20,.5)" stroke-width="1"/>'
    return s


def ihop(b, p, bak, fram, bredd=1200, marg=26):
    """samma som slutet av fishgen.build, men med sådant bakom och framför och rätt plats runt om"""
    defs, g, _ = b.build(); pts = b.F.bbox_pts + b.extra_pts
    x0, x1, y0, y1 = min(q[0] for q in pts) - marg, max(q[0] for q in pts) + marg, min(q[1] for q in pts) - marg, max(q[1] for q in pts) + marg
    for a in VIDD: defs = defs.replace(a, 'x="-900" y="-900" width="3400" height="2700"'); g = g.replace(a, 'x="-900" y="-900" width="3400" height="2700"')
    w, h = x1 - x0, y1 - y0; H = round(bredd * h / w)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.0f} {y0:.0f} {w:.0f} {h:.0f}" width="{bredd}" height="{H}"><defs>{defs}</defs><g opacity=".96">{bak}</g>{g}{fram}</svg>', (bredd, H)


def form(p, bredd=1200):
    p = dict(p); b = Bygge(p)
    bak = (p['bak'](b) if p.get('bak') else '') + skagg(b, p.get('skagg_bak', [])); fram = skagg(b, p.get('skagg', [])) + (p['fram'](b) if p.get('fram') else '')
    return ihop(b, p, bak, fram, bredd)


# ================= hajar, stim- och storfiskar =================
def bez(A, B, C, D, n=10): return [((1-u)**3*A[0] + 3*(1-u)**2*u*B[0] + 3*(1-u)*u*u*C[0] + u**3*D[0], (1-u)**3*A[1] + 3*(1-u)**2*u*B[1] + 3*(1-u)*u*u*C[1] + u**3*D[1]) for u in (i / n for i in range(n + 1))]


def skara(b, t0, t1, h, drag, col, upp=True, stralar=0, flik=.0, kurv=1, op=(1, .95)):
    """en fena som en skära: från t0 till t1 på ryggen (eller buken), spetsen h bort och drag bakom bakkanten. stralar = antal strålar, flik = hajfenans fria hörn"""
    F = b.F; s = -1 if upp else 1; y = lambda t: (F.yt(t) + 7) if upp else (F.yb(t) - 7); A, B = (F.x(t0), y(t0)), (F.x(t1), y(t1)); w = A[0] - B[0]; T = (B[0] - drag, (A[1] + B[1]) / 2 + s * h); dx = A[0] - T[0]
    fram_ = bez(A, (A[0] - dx * .2, A[1] + s * h * .5 * kurv), (T[0] + dx * .42, T[1] - s * h * .06), T); E = (B[0] - w * flik, B[1] + s * h * .03 * (flik > 0) * 3)
    bakre = bez(T, (T[0] + (B[0] - T[0]) * .45 + w * .1, T[1] - s * h * .3), (B[0] + w * .16, B[1] + s * h * .26), E); pts = fram_ + bakre[1:] + ([B] if flik else [])
    b.extra_pts += pts; d = f'M {P(pts)} Z'; f = lin(b, 0, A[1], 0, T[1], [(i / (len(col) - 1), c, lerp(op[0], op[1], i / (len(col) - 1))) for i, c in enumerate(col)])
    ut = f'<path d="{d}" fill="{f}" stroke="rgba(20,20,20,.25)" stroke-width="1.5"/>'
    for i in range(stralar): u = (i + .5) / stralar; q, g = bakre[round(u ** .8 * 9)], lerp_(A, B, u); ut += f'<path d="M {g[0]:.1f} {g[1]:.1f} Q {lerp(g[0], q[0], .4)+w*.03:.1f} {lerp(g[1], q[1], .56):.1f} {q[0]:.1f} {q[1]:.1f}" fill="none" stroke="rgba(20,20,20,.3)" stroke-width="1.8"/>'
    return ut + f'<path d="M {P([(x - 6, yy - s * 6) for x, yy in fram_[2:-1]])}" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="{max(4, h*.05):.1f}" stroke-linecap="round" filter="url(#b1)"/>'


def brost(b, t, v, l, w, ang, col, stralar=0, buk=.5, op=.96):
    """lång spetsig bröstfena från (t, v): l lång, w bred vid fästet, ang grader nedåt"""
    x, y = b.F.pkt(t, v); c, s_ = math.cos(r(ang)), math.sin(r(ang)); q = lambda u, k: (x - c * l * u - s_ * w * k, y + s_ * l * u - c * w * k)      # u längs fenan, k tvärs över (1 = överkanten)
    ne, up = bez(q(-.03, -.5), q(.3, -.5 - buk), q(.75, -.3 - buk * .5), q(1, 0)), bez(q(1, 0), q(.7, .12), q(.3, .3), q(.02, .5)); pts = ne + up[1:]; b.extra_pts += pts
    ut = f'<path d="M {P(pts)} Z" fill="{lin(b, x, y, *q(1, 0), [(i / (len(col) - 1), k) for i, k in enumerate(col)])}" stroke="rgba(20,20,20,.3)" stroke-width="1.5"/>'
    for i in range(stralar): u = (i + .5) / stralar; a, e = q(0, lerp(-.42, .42, u)), up[int(lerp(0, 8, u))]; ut += f'<path d="M {a[0]:.1f} {a[1]:.1f} L {e[0]:.1f} {e[1]:.1f}" stroke="rgba(20,20,20,.25)" stroke-width="1.6"/>'
    return f'<g opacity="{op}">{ut}<path d="M {P([lerp_(p_, q(.5, .1), .12) for p_ in ne[1:-1]])}" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="{max(3, w*.1):.1f}" stroke-linecap="round" filter="url(#b1)"/></g>'


def lerp_(a, c, u): return (lerp(a[0], c[0], u), lerp(a[1], c[1], u))


def hammare(b, h, w, farg, buk, rund=0, oga=9, op=.96):
    """hammarhajens huvud, sett lite uppifrån: en bred balk tvärs över nosen med ett öga i var ände. rund = skyffelhajens spadform (0–1)"""
    F = b.F; x, y = NOSE - 6, F.cap_cy + 2; R = lambda u: (x + w * (.62 - (.35 + .9 * rund) * abs(u) ** (2 - .3 * rund)), y + h * u)
    fr = [R(-1 + i / 6) for i in range(13)]; ba = [(p[0] - w * (.62 - .5 * rund + (.72 + 1.1 * rund) * (1 - abs(-1 + i / 6)) ** (2 - .9 * rund)), p[1] + (h * .02 if i > 6 else -h * .02)) for i, p in enumerate(fr)]; K = fr + ba[::-1]; b.extra_pts += K; d = mjuk(K, True); c = b.nid('hk'); b.defs.append(f'<clipPath id="{c}"><path d="{d}"/></clipPath>')
    ut = f'<g opacity="{op}"><path d="{d}" fill="{lin(b, 0, y - h, 0, y + h, [(0, farg[0]), (.42, farg[1]), (.62, farg[1]), (1, farg[2])])}" stroke="rgba(20,20,20,.3)" stroke-width="1.5"/><g clip-path="url(#{c})"><path d="{d}" fill="none" stroke="rgba(15,20,25,.5)" stroke-width="{w*.24:.1f}" filter="url(#b8)"/>'
    ut += f'<path d="M {P([(p[0] - w * .3, p[1]) for p in fr[1:-1]])}" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="{w*.16:.1f}" filter="url(#b8)" stroke-linecap="round"/><path d="M {P([(p[0] - w * .1, p[1]) for p in fr[1:-1]])}" fill="none" stroke="{buk}" stroke-width="{w*.1:.1f}" opacity=".55" filter="url(#b4)"/></g></g>'
    for sg in (-1, 1):
        px, py = R(sg * .92); px -= w * (.2 - .12 * rund); ut += f'<ellipse cx="{px:.1f}" cy="{py:.1f}" rx="{oga*1.3:.1f}" ry="{oga*1.2:.1f}" fill="rgba(15,15,15,.5)" filter="url(#b4)"/><circle cx="{px:.1f}" cy="{py:.1f}" r="{oga}" fill="#d8dcc0"/><circle cx="{px:.1f}" cy="{py:.1f}" r="{oga*.68:.1f}" fill="#0c0c0a"/><circle cx="{px-oga*.3:.1f}" cy="{py-oga*.36:.1f}" r="{oga*.26:.1f}" fill="#fff"/>'
        nx, ny = R(sg * .66); ut += f'<path d="M {nx-5:.1f} {ny-5:.1f} l -7 {10}" stroke="rgba(20,20,20,.6)" stroke-width="3" stroke-linecap="round"/>'
    return ut


# ================= utan vanlig kropp: rockor och sjöhäst =================
class Duk:
    """det av Builder som lin, rad, horn och de andra byggdelarna behöver, för sådant som inte är en fiskkropp"""
    def __init__(self, p): self.p, self.defs, self.extra_pts, self.k, self.F = p, [], [], 0, types.SimpleNamespace(rng=random.Random(p.get('seed', 1)))
    def nid(self, pre): self.k += 1; return f'{pre}{self.k}'
    def klipp(self, d): c = self.nid('kl'); self.defs.append(f'<clipPath id="{c}"><path d="{d}"/></clipPath>'); return f'url(#{c})'

    def svg(self, g, bredd=1200, marg=26):
        X, Y = [q[0] for q in self.extra_pts], [q[1] for q in self.extra_pts]; x0, y0, w, h = min(X) - marg, min(Y) - marg, max(X) - min(X) + 2 * marg, max(Y) - min(Y) + 2 * marg; H = round(bredd * h / w)
        f = ''.join(f'<filter id="b{n}" filterUnits="userSpaceOnUse" x="-900" y="-900" width="3400" height="2700"><feGaussianBlur stdDeviation="{s}"/></filter>' for n, s in ((1, 1.2), (4, 4), (8, 8), (16, 16), (30, 30)))
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.0f} {y0:.0f} {w:.0f} {h:.0f}" width="{bredd}" height="{H}"><defs>{f}{"".join(self.defs)}</defs>{g}</svg>', (bredd, H)


def inne(x, y, L):
    ut = False
    for (x1, y1), (x2, y2) in zip(L, L[1:] + L[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: ut = not ut
    return ut


def ror(K):
    """ett rör genom [(x, y, halva bredden), ...]: (ena sidan, andra sidan)"""
    v, h = [], []
    for i, (x, y, w) in enumerate(K): A, B = K[max(0, i - 1)], K[min(len(K) - 1, i + 1)]; d = math.hypot(B[0] - A[0], B[1] - A[1]) or 1; nx, ny = -(B[1] - A[1]) / d * w, (B[0] - A[0]) / d * w; v.append((x + nx, y + ny)); h.append((x - nx, y - ny))
    return v, h


def tat(K, n):
    """fler punkter längs en kurva genom K, med alla värden mjukt mellan"""
    f = [rundad([(i, q[j]) for i, q in enumerate(K)]) for j in range(len(K[0]))]; return [tuple(g(i / n * (len(K) - 1)) for g in f) for i in range(n + 1)]


def rocka(p, bredd=1200):
    """rocka uppifrån. halv = [(x, halva bredden), ...] från nosen till svansroten, svans = [(x, y, halva bredden), ...], farg = (kant, mellan, mitt), prickar(b, L) -> svg"""
    b = Duk(p); cy = 450; c0, c1, c2 = p['farg']; H = p['halv']; K = [(x, cy - y) for x, y in H] + [(x, cy + y) for x, y in H[::-1] if y > 0]; L = tathorn(K); d = 'M ' + P(L) + ' Z'; b.extra_pts += L; kl = b.klipp(d); xs = [q[0] for q in L]; mx = max(H, key=lambda q: q[1]); V = mx[1]
    v, h = ror(tat(p['svans'], 40)); b.extra_pts += v + h; sx, sy = p['svans'][0][:2]
    s = '<g opacity=".97">'
    for sg in (-1, 1):      # bukfenorna sticker ut bakom skivan
        q = [(sx + 60, cy + sg * 14), (sx - 10, cy + sg * 20), (sx - 52, cy + sg * 44), (sx - 26, cy + sg * 78), (sx + 40, cy + sg * 74), (sx + 90, cy + sg * 50)]; b.extra_pts += q; s += f'<path d="{mjuk(q, True)}" fill="{lin(b, sx + 60, 0, sx - 52, 0, [(0, c1), (1, c0)])}" stroke="rgba(20,14,8,.3)" stroke-width="1.5"/>'
    s += f'<path d="{mjuk(v + h[::-1], True)}" fill="{lin(b, sx, cy - 16, sx, cy + 16, [(0, c1), (.4, c2), (1, c0)]) if p.get("ljussvans") else lin(b, sx, 0, p["svans"][-1][0], 0, [(0, c1), (.5, c0), (1, c0)])}" stroke="rgba(20,14,8,.35)" stroke-width="1.2"/><path d="{mjuk(v[2:-6])}" fill="none" stroke="rgba(255,255,240,.25)" stroke-width="3" filter="url(#b1)"/>'
    for i, (tx, ty, tl) in enumerate(p.get('tagg', [])): b.extra_pts.append((tx - tl, ty + 5)); s += f'<path d="M {tx} {ty-5} L {tx-tl} {ty+3} L {tx} {ty+6} Z" fill="#e8dcc0" stroke="rgba(50,35,20,.7)" stroke-width="1.5"/>'
    s += f'</g><path d="{d}" fill="{rad(b, mx[0] + 40, cy, V * 1.15, [(0, c2), (.45, c1), (1, c0)])}"/><g clip-path="{kl}">'
    st = ''      # vingarnas muskler: svaga strålar från ryggraden ut mot kanten
    for sg in (-1, 1):
        for i in range(26): u = i / 25; x0 = lerp(mx[0] + 170, sx + 40, u); x1 = lerp(max(xs) - 60, sx - 40, u ** .9); st += f'M {x0:.0f} {cy+sg*40} Q {lerp(x0, x1, .5)+30:.0f} {cy+sg*V*.5:.0f} {x1:.0f} {cy+sg*V*1.02:.0f} '
    s += f'<path d="{st}" fill="none" stroke="{c0}" stroke-width="5" opacity=".28" filter="url(#b4)"/>'
    s += p['prickar'](b, L) if p.get('prickar') else ''
    s += f'<path d="{d}" fill="none" stroke="rgba(20,14,6,.6)" stroke-width="{V*.12:.0f}" filter="url(#b16)"/>'
    for sg in (-1, 1): s += f'<ellipse cx="{mx[0]+30}" cy="{cy+sg*V*.4:.0f}" rx="{V*.3:.0f}" ry="{V*.13:.0f}" fill="rgba(255,255,240,{.3 if sg < 0 else .1})" filter="url(#b30)"/>'
    hx = p.get('huvud', max(xs) - 150)      # upphöjd kropp längs mitten, med ljuset uppifrån
    s += f'<path d="M {hx+90} {cy+44} C {hx-40} {cy+74}, {sx+160} {cy+58}, {sx+10} {cy+22}" fill="none" stroke="rgba(20,14,6,.42)" stroke-width="20" filter="url(#b8)"/><path d="M {hx+90} {cy-40} C {hx-40} {cy-70}, {sx+160} {cy-52}, {sx+10} {cy-20}" fill="none" stroke="rgba(20,14,6,.26)" stroke-width="14" filter="url(#b8)"/><path d="M {hx+80} {cy-14} C {hx-60} {cy-26}, {sx+160} {cy-18}, {sx} {cy-4}" fill="none" stroke="rgba(255,255,240,.4)" stroke-width="24" filter="url(#b16)" stroke-linecap="round"/>'
    s += f'<path d="{d}" fill="none" stroke="rgba(255,255,240,.32)" stroke-width="4" filter="url(#b1)" transform="translate(0 4)"/></g><path d="{d}" fill="none" stroke="rgba(20,14,6,.4)" stroke-width="1.6"/>'
    s += p['fram'](b) if p.get('fram') else ''
    ex, ey = p['ogon']
    for sg in (-1, 1): y = cy + sg * ey; s += (f'<ellipse cx="{ex-30}" cy="{y+sg*3}" rx="15" ry="9" fill="rgba(18,12,6,.72)" filter="url(#b1)"/><ellipse cx="{ex}" cy="{y+2}" rx="21" ry="15" fill="{c1}" stroke="rgba(20,14,6,.55)" stroke-width="2"/><ellipse cx="{ex+2}" cy="{y+sg*3}" rx="14" ry="10" fill="#e0b050"/>'
        f'<ellipse cx="{ex+4}" cy="{y+sg*4}" rx="8" ry="6.5" fill="#0d0d08"/><ellipse cx="{ex-2}" cy="{y+sg*3-4}" rx="4.4" ry="2.8" fill="rgba(255,255,255,.9)"/>')
    return b.svg(s, bredd)


def tathorn(K, n=8):
    """sluten mjuk kurva genom K som många punkter"""
    m = len(K); ut = []
    for i in range(m):
        a, c, d, e = K[i - 1], K[i], K[(i + 1) % m], K[(i + 2) % m]
        for j in range(n): u = j / n; ut.append(tuple(.5 * (2 * c[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * c[k] + 4 * d[k] - e[k]) * u * u + (3 * c[k] - a[k] - 3 * d[k] + e[k]) * u ** 3) for k in (0, 1)))
    return ut


def spridda(b, L, r0, luft, kant, forsok=2600):
    """punkter jämnt spridda inne i L: ingen närmare en annan än luft, eller kanten än kant"""
    X, Y = [q[0] for q in L], [q[1] for q in L]; ut = []
    for _ in range(forsok):
        x, y = b.F.rng.uniform(min(X), max(X)), b.F.rng.uniform(min(Y), max(Y))
        if inne(x, y, L) and all(math.hypot(x - q[0], y - q[1]) > luft for q in ut) and min(math.hypot(x - q[0], y - q[1]) for q in L[::2]) > kant: ut.append((x, y))
    return ut


def sjohast(p, bredd=700):
    """sjöhästen: ett rör genom kroppens mittlinje från nacken till den ihoprullade svansen, och huvudet för sig. farg = (rygg, mitt, buk, skugga)"""
    b = Duk(p); c0, c1, c2, c3 = p['farg']; R = b.F.rng
    K = tat([(520, 262, 44), (476, 318, 56), (462, 392, 76), (474, 474, 96), (494, 556, 92), (498, 634, 64), (482, 712, 44), (452, 790, 34), (420, 866, 27), (404, 938, 22), (424, 1002, 18), (480, 1026, 15), (522, 992, 12), (516, 944, 9), (478, 936, 6), (464, 958, 3)], 150)
    v, h = ror(K); d = mjuk(v + h[::-1], True); kl = b.klipp(d); b.extra_pts += v + h
    s = ''
    # ryggfenan
    q = [K[i] for i in range(56, 74, 2)]; bas_ = [h[i] if h[i][0] < v[i][0] else v[i] for i in range(54, 74, 2)]; tips = [(x - 78 - 26 * math.sin(i / 9 * 3.14), y - 12 + i * 5) for i, (x, y) in enumerate(bas_)]; b.extra_pts += tips; f = f'M {P([(bas_[0][0]+10, bas_[0][1])])} L {P(tips[:1])} {catmull(tips)} L {P([(x + 10, y) for x, y in bas_[::-1]])} Z'
    s += f'<g opacity=".96"><path d="{f}" fill="{lin(b, bas_[4][0], 0, bas_[4][0]-100, 0, [(0, c1, .95), (.8, c2, .7), (1, c0, .9)])}" stroke="rgba(40,20,8,.3)" stroke-width="1.5"/><path d="{" ".join(f"M {a[0]:.1f} {a[1]:.1f} L {e[0]:.1f} {e[1]:.1f}" for a, e in zip(bas_, tips))}" stroke="rgba(50,25,10,.45)" stroke-width="2.4" fill="none"/></g>'
    knol = ''
    for i in range(8, 128, 5):      # knölar där ringarna möter ryggkanten
        for L, sg in ((v, 1), (h, -1)): x, y = L[i]; w = K[i][2]; knol += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{max(2.4, w*.13):.1f}"/>'
    s += f'<g fill="{c0}">{knol}</g><path d="{d}" fill="{c1}"/><g clip-path="{kl}">'
    for L, farg, w, o in ((h, c0, .9, .85), (v, c2, .8, .8)): s += f'<path d="{mjuk(L)}" fill="none" stroke="{farg}" stroke-width="70" opacity="{o}" filter="url(#b16)"/>'
    s += ''.join(f'<ellipse cx="{(k := K[R.randrange(6, 120)])[0] + R.uniform(-1, 1)*k[2]*.8:.0f}" cy="{k[1]:.0f}" rx="{R.uniform(7, 18):.0f}" ry="{R.uniform(6, 13):.0f}" fill="{R.choice((c3, c3, c2))}" opacity=".45" filter="url(#b4)"/>' for _ in range(34))
    ring = ''.join(f'M {v[i][0]:.1f} {v[i][1]:.1f} Q {K[i+3][0]:.1f} {K[i+3][1]:.1f} {h[i][0]:.1f} {h[i][1]:.1f} ' for i in range(8, 138, 5)); lang = ''.join(f'M {P([(lerp(K[i][0], h[i][0], u), lerp(K[i][1], h[i][1], u)) for i in range(8, 130)])} ' for u in (.45, -.35))
    s += f'<path d="{ring}" fill="none" stroke="{c3}" stroke-width="5" opacity=".75"/><path d="{ring}" fill="none" stroke="rgba(255,245,215,.55)" stroke-width="3.4" transform="translate(1 -5)" filter="url(#b1)"/><path d="{lang}" fill="none" stroke="{c3}" stroke-width="4" opacity=".4" filter="url(#b1)"/><path d="{lang}" fill="none" stroke="rgba(255,245,215,.35)" stroke-width="4" transform="translate(4 0)" filter="url(#b1)"/>'
    s += f'<path d="{d}" fill="none" stroke="rgba(40,18,6,.55)" stroke-width="16" filter="url(#b8)"/></g>'
    # huvudet: hals, kind och den långa nosen
    H = tathorn([(476, 300), (470, 232), (498, 178), (552, 150), (610, 158), (650, 190), (700, 214), (776, 232), (806, 226), (816, 246), (804, 268), (770, 270), (694, 268), (644, 286), (602, 316), (560, 330), (512, 336)]); hd = 'M ' + P(H) + ' Z'; hk = b.klipp(hd); b.extra_pts += H
    krona = ''.join(horn(b, x, y, a, l, w, (c2, c1, c0), boj=bj) for x, y, a, l, w, bj in ((520, 172, 128, 52, 26, 20), (540, 160, 104, 66, 28, 12), (566, 156, 80, 54, 26, -14)))
    s += f'<g opacity=".97">{krona}</g><path d="{hd}" fill="{lin(b, 560, 150, 600, 330, [(0, c0), (.4, c1), (1, c2)])}"/><g clip-path="{hk}"><path d="M 470 330 C 500 250, 480 200, 540 150" fill="none" stroke="{c0}" stroke-width="40" opacity=".6" filter="url(#b16)"/><path d="M 588 306 C 560 290, 556 240, 584 214" fill="none" stroke="{c3}" stroke-width="5" opacity=".7" filter="url(#b1)"/><path d="M 660 214 C 710 230, 760 240, 800 240" fill="none" stroke="rgba(255,250,225,.5)" stroke-width="9" filter="url(#b4)" stroke-linecap="round"/>'
    s += ''.join(f'<path d="M {x} {y} q 5 {hh/2} -2 {hh}" fill="none" stroke="{c3}" stroke-width="4" opacity=".5" filter="url(#b1)"/>' for x, y, hh in ((690, 210, 60), (722, 218, 54), (752, 226, 46))) + f'<path d="{hd}" fill="none" stroke="rgba(40,18,6,.5)" stroke-width="16" filter="url(#b8)"/></g><path d="M 806 252 q -14 4 -26 0" stroke="rgba(40,18,6,.7)" stroke-width="3" fill="none" stroke-linecap="round"/>'
    s += f'<path d="M 576 292 q -44 6 -58 40 q 26 14 60 -8 Z" fill="{c2}" opacity=".85" stroke="rgba(60,30,12,.4)" stroke-width="1.5"/>'
    x, y = 612, 222; s += f'<circle cx="{x}" cy="{y}" r="27" fill="{c3}" opacity=".5" filter="url(#b4)"/><circle cx="{x}" cy="{y}" r="21" fill="{rad(b, x, y, 22, [(.3, "#ffe89a"), (.75, "#d89a2a"), (1, "#5a3408")])}"/><circle cx="{x+2}" cy="{y}" r="11" fill="#0d0d08"/><ellipse cx="{x-6}" cy="{y-8}" rx="6" ry="4" fill="#fff" opacity=".9"/><circle cx="{x}" cy="{y}" r="21" fill="none" stroke="rgba(40,25,5,.6)" stroke-width="2.5"/>'
    return b.svg(s, bredd, 20)
