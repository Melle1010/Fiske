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
import math, os, random, sys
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
