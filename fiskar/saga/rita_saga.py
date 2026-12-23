"""Ritar de tio stora sagofiskarna (prototyp/saga.js) med samma generator som de svenska arterna (../verktyg/fishgen.py),
plus sådant som bara finns i sagor: horn, vingar, lågor, iskristaller, mossa, näckrosor, blixtar och kronor.

    python3 rita_saga.py [id ...]      ritar png/<id>.png här, och i ../../prototyp/img/saga/ både <id>.webp (kortet och indexet)
                                       och <id>-stor.webp (kampen i 3D, 1200 px)

Allt utom kroppen ritas lite genomskinligt (GENOM). Kampen bygger nämligen fiskens runda kropp av det som är helt täckande i bilden
(byggKropp i prototyp/boss.js), och resten blir tunna fenor mitt i kroppen."""
import math, os, random, subprocess, sys
HAR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HAR, '..', 'verktyg'))
from fishgen import Builder, Fish, CY, NOSE, P, catmull, lerp
from PIL import Image, ImageChops, ImageDraw

GENOM = .96


class SagoFisk(Fish):
    """vag = (höjd, antal vågor): kroppen slingrar sig (Storsjöodjuret). Halsen är rak, vågen växer bakåt."""
    def axis(self, t):
        y = super().axis(t)
        if self.p.get('vag'):
            h, n, fas = self.p['vag']
            y += h * math.sin(2 * math.pi * n * t + fas) * min(1, t / .16) - h * math.sin(fas) * 0
        return y


# ================= byggdelar =================
def lin(b, x1, y1, x2, y2, stopp):
    g = b.nid('sg')
    b.defs.append(f'<linearGradient id="{g}" x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" gradientUnits="userSpaceOnUse">'
                  + ''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in [(s + (1,))[:3] for s in stopp]) + '</linearGradient>')
    return f'url(#{g})'


def rad(b, x, y, r, stopp):
    g = b.nid('sr')
    b.defs.append(f'<radialGradient id="{g}" cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" gradientUnits="userSpaceOnUse">'
                  + ''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in [(s + (1,))[:3] for s in stopp]) + '</radialGradient>')
    return f'url(#{g})'


def r(v): return math.radians(v)


def kurva(x, y, a, l, boj=0, n=14):
    """punkter längs en böjd linje. a = riktning i grader (0 = höger, 90 = upp), boj = hur många grader den vrider sig på vägen"""
    ut = [(x, y, a)]
    for i in range(n):
        v = a + boj * (i + .5) / n
        x += math.cos(r(v)) * l / n; y -= math.sin(r(v)) * l / n
        ut.append((x, y, a + boj * (i + 1) / n))
    return ut


def horn(b, x, y, a, l, w, farg, boj=0, ringar=0, spets=.9, rund=False):
    """horn, tagg, bete, gren: ett rör som smalnar av. farg = (ljus, mellan, mörk)"""
    K = kurva(x, y, a, l, boj)
    v, h = [], []
    for i, (px, py, d) in enumerate(K):
        s = i / (len(K) - 1); br = w / 2 * ((1 - s) ** spets if not rund else (1 - s * .45))
        nx, ny = math.sin(r(d)), math.cos(r(d))
        v.append((px - nx * br, py - ny * br)); h.append((px + nx * br, py + ny * br))
    b.extra_pts += v + h
    bx, by = x - math.cos(r(a)) * w * .3, y + math.sin(r(a)) * w * .3      # rund vid fästet
    d = f'M {P(v + h[::-1])} Q {2*bx-x:.1f} {2*by-y:.1f} {v[0][0]:.1f} {v[0][1]:.1f} Z'
    nx, ny = math.sin(r(a)) * w / 2, math.cos(r(a)) * w / 2
    f = lin(b, x - nx, y - ny, x + nx, y + ny, [(0, farg[1]), (.28, farg[0]), (.62, farg[1]), (1, farg[2])])
    s = f'<path d="{d}" fill="{f}" stroke="rgba(20,14,8,.35)" stroke-width="1.6" stroke-linejoin="round"/>'
    for i in range(ringar):                       # snodda ringar (enhörningen) eller tvärränder
        k = (i + .6) / (ringar + .6) * (len(K) - 1); j = int(k); q = k - j
        A, B = v[j], h[min(j + 1, len(h) - 1)]
        s += f'<path d="M {A[0]:.1f} {A[1]:.1f} Q {(A[0]+B[0])/2+3:.1f} {(A[1]+B[1])/2+3:.1f} {B[0]:.1f} {B[1]:.1f}" stroke="{farg[2]}" stroke-width="{max(1.4, w*.09*(1-i/ringar*.6)):.1f}" fill="none" opacity=".75"/>'
    return s


def lock(b, x, y, a, l, w, c1, c2, boj=0, vag=16, stra='rgba(255,255,255,.6)'):
    """hårlock: mjukt böjd, tjockast på mitten, med strån. c1 vid fästet, c2 i spetsen"""
    pts, v = [(x, y)], a; n = 20
    for i in range(n):
        v = a + boj * i / n + vag * math.sin(i / n * 6.3); x += math.cos(r(v)) * l / n; y -= math.sin(r(v)) * l / n; pts.append((x, y))
    def rad_(k):                                  # k = -1 till 1 tvärs över locken
        ut = []
        for i, (px, py) in enumerate(pts):
            A, B = pts[max(0, i - 1)], pts[min(n, i + 1)]; d = math.hypot(B[0] - A[0], B[1] - A[1]) or 1; nx, ny = (B[1] - A[1]) / d, -(B[0] - A[0]) / d
            br = w / 2 * math.sin(math.pi * min(1, i / n * .82 + .18)) ** .85; ut.append((px + nx * br * k, py + ny * br * k))
        return ut
    U, N = rad_(1), rad_(-1); b.extra_pts += U + N
    d = f'M {U[0][0]:.1f} {U[0][1]:.1f} ' + catmull(U) + f'L {N[-1][0]:.1f} {N[-1][1]:.1f} ' + catmull(N[::-1]) + 'Z'
    s = f'<path d="{d}" fill="{lin(b, *pts[0], *pts[-1], [(0, c1), (1, c2)])}"/>'
    for k, c, o in ((-.72, 'rgba(40,20,70,.55)', .3), (-.35, stra, .55), (0, 'rgba(40,20,70,.5)', .22), (.3, stra, .9), (.62, stra, .7)): s += f'<path d="M {P([rad_(k)[0]])} {catmull(rad_(k))}" fill="none" stroke="{c}" stroke-width="{max(1.4, w*.06):.1f}" opacity="{o}" stroke-linecap="round"/>'
    return s


def kristall(b, x, y, a, l, w, farg=('#f4fdff', '#a9e2f7', '#4f9fce')):
    """en slipad iskristall med tre ytor"""
    c, s_ = math.cos(r(a)), -math.sin(r(a)); nx, ny = -s_, c
    q = lambda u, v: (x + c * l * u + nx * w * v, y + s_ * l * u + ny * w * v)
    A, B, C, D, E = q(-.08, -.5), q(.68, -.42), q(1, .06), q(.6, .5), q(-.08, .5)
    m0, m1 = q(-.08, .12), q(.72, .1)
    b.extra_pts += [A, B, C, D, E]
    f = lambda pts, col, o: f'<path d="M {P(pts)} Z" fill="{col}" opacity="{o}"/>'
    bas = lin(b, x, y, *C, [(0, farg[2]), (.55, farg[1]), (1, farg[0])])
    return (f([A, B, C, D, E], bas, .9) + f([A, B, m1, m0], '#ffffff', .42) + f([m0, m1, D, E], farg[2], .5) + f([B, C, m1], '#ffffff', .75)
            + f'<path d="M {P([A, B, C, D, E])} Z M {P([m0, m1, C])} M {P([B, m1, D])}" fill="none" stroke="#ffffff" stroke-opacity=".75" stroke-width="1.6" stroke-linejoin="round"/>')


def fjader(b, x, y, a, l, w, farg, boj=0, oga=None, strimlor=16):
    """eldfjäder: farg = [(0, vid fästet), ..., (1, i spetsen)]"""
    K = kurva(x, y, a, l, boj, 18)
    v, h = [], []
    for i, (px, py, d) in enumerate(K):
        s = i / 18; br = w / 2 * math.sin(math.pi * min(1, s * .86 + .1)) ** .8 * (1 + .12 * math.sin(s * 40))
        if i == 18: br = 0
        nx, ny = math.sin(r(d)), math.cos(r(d))
        v.append((px - nx * br, py - ny * br)); h.append((px + nx * br, py + ny * br))
    b.extra_pts += v + h
    d = f'M {v[0][0]:.1f} {v[0][1]:.1f} ' + catmull(v) + f'L {h[-1][0]:.1f} {h[-1][1]:.1f} ' + catmull(h[::-1]) + 'Z'
    s = f'<path d="{d}" fill="{lin(b, x, y, K[-1][0], K[-1][1], farg)}"/>'
    str_ = ''
    for i in range(1, strimlor):
        k = i / strimlor * 17; j = int(k); px, py, dd = K[j]; w2 = math.hypot(v[j][0] - px, v[j][1] - py) * .95
        for sg in (-1, 1):
            vv = dd + sg * 38; str_ += f'M {px:.1f} {py:.1f} l {math.cos(r(vv))*w2*1.25:.1f} {-math.sin(r(vv))*w2*1.25:.1f} '
    s += f'<path d="{str_}" stroke="rgba(120,20,0,.3)" stroke-width="1.5" fill="none"/>'
    s += f'<path d="M {P([(p[0], p[1]) for p in K])}" stroke="#fff3b8" stroke-width="{max(2, w*.07):.1f}" fill="none" stroke-linecap="round" opacity=".85"/>'
    if oga:
        px, py, _ = K[14]; q = w * .3
        for k, c in zip((1, .68, .36), oga): s += f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{q*k:.1f}" fill="{c}" opacity=".95"/>'
    return s


def sloja(b, bas, tips, farg, boj=.0, op=(.9, .45), stral='rgba(255,255,255,.35)', prickar=None, kant=None, bagar=0, sw=2.2):
    """fena av tunt tyg: från bas[i] till tips[i] med mjuka strålar. boj = hur mycket strålarna buktar, bagar = inåtböjda kanter (drakvinge)"""
    b.extra_pts += tips
    def mitt(A, B): dx, dy = B[0] - A[0], B[1] - A[1]; return (A[0] + dx * .5 - dy * boj, A[1] + dy * .5 + dx * boj)
    M = [mitt(A, B) for A, B in zip(bas, tips)]
    if bagar:
        kd = ''
        for i in range(1, len(tips)):
            A, B_ = tips[i - 1], tips[i]; mx, my = (A[0] + B_[0]) / 2, (A[1] + B_[1]) / 2; bx, by = (bas[i - 1][0] + bas[i][0]) / 2, (bas[i - 1][1] + bas[i][1]) / 2
            kd += f'Q {lerp(mx, bx, bagar):.1f} {lerp(my, by, bagar):.1f} {B_[0]:.1f} {B_[1]:.1f} '
    else: kd = catmull(tips)
    d = (f'M {bas[0][0]:.1f} {bas[0][1]:.1f} Q {M[0][0]:.1f} {M[0][1]:.1f} {tips[0][0]:.1f} {tips[0][1]:.1f} {kd}'
         f'Q {M[-1][0]:.1f} {M[-1][1]:.1f} {bas[-1][0]:.1f} {bas[-1][1]:.1f} L {P(bas[::-1])} Z')
    i = len(bas) // 2; n = len(farg) - 1
    g = lin(b, *bas[i], *tips[i], [(k / n, c, lerp(op[0], op[1], k / n)) for k, c in enumerate(farg)])
    cid = b.nid('sc'); b.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
    s = f'<path d="{d}" fill="{g}"/>'
    if prickar:
        ant, col, r0, r1 = prickar; R = b.F.rng
        s += f'<g clip-path="url(#{cid})" fill="{col}">'
        for _ in range(ant):
            j = R.randrange(len(bas)); u = R.uniform(.12, .92); s += f'<circle cx="{lerp(bas[j][0], tips[j][0], u)+R.uniform(-14,14):.1f}" cy="{lerp(bas[j][1], tips[j][1], u)+R.uniform(-14,14):.1f}" r="{R.uniform(r0, r1):.1f}" opacity="{R.uniform(.5,1):.2f}"/>'
        s += '</g>'
    if kant:
        s += f'<g clip-path="url(#{cid})"><path d="M {tips[0][0]:.1f} {tips[0][1]:.1f} {kd}" fill="none" stroke="{kant}" stroke-width="20" opacity=".8" filter="url(#b4)"/></g>'
    # fler strålar än spetsar, så att tyget ser veckat ut
    st = ''; m = max(len(bas), 9 if not bagar else len(bas))
    for k in range(m):
        q = k / (m - 1) * (len(bas) - 1); j = min(int(q), len(bas) - 2); u = q - j
        mix = lambda L: (lerp(L[j][0], L[j + 1][0], u), lerp(L[j][1], L[j + 1][1], u))
        A, C, B_ = mix(bas), mix(M), mix(tips); st += f'M {A[0]:.1f} {A[1]:.1f} Q {C[0]:.1f} {C[1]:.1f} {lerp(A[0], B_[0], .97):.1f} {lerp(A[1], B_[1], .97):.1f} '
    s += f'<path clip-path="url(#{cid})" d="{st}" fill="none" stroke="{stral}" stroke-width="{sw}" stroke-linecap="round"/>'
    return s


def sken(d, farg, w, karna='#ffffff', o=1):
    """lysande linje: brett suddigt sken och en ljus kärna"""
    return (f'<g fill="none" stroke-linejoin="round" stroke-linecap="round" opacity="{o}"><path d="{d}" stroke="{farg}" stroke-width="{w*3.4:.1f}" opacity=".55" filter="url(#b8)"/>'
            f'<path d="{d}" stroke="{farg}" stroke-width="{w*1.7:.1f}" opacity=".9" filter="url(#b1)"/><path d="{d}" stroke="{karna}" stroke-width="{w*.75:.1f}"/></g>')


def stjarna(x, y, st, farg='#ffffff', o=1):
    pts = [(x + math.cos(i * math.pi / 4) * (st if i % 2 == 0 else st * .2), y + math.sin(i * math.pi / 4) * (st if i % 2 == 0 else st * .2)) for i in range(8)]
    return f'<g opacity="{o:.2f}"><circle cx="{x:.1f}" cy="{y:.1f}" r="{st*.8:.1f}" fill="{farg}" opacity=".35" filter="url(#b4)"/><path d="M {P(pts)} Z" fill="{farg}"/></g>'


def blixt(R, x, y, a, l, n=6, spr=.34):
    """taggig blixt som en path: linjen delas på mitten om och om igen, och varje mittpunkt knuffas åt sidan"""
    pts = [(x, y), (x + math.cos(r(a)) * l, y - math.sin(r(a)) * l)]; kast = l * spr * .5
    while len(pts) - 1 < n:
        ny = [pts[0]]
        for A, B in zip(pts, pts[1:]):
            k, q = R.uniform(.36, .64), R.choice((-1, 1)) * R.uniform(.45, 1) * kast; d = math.hypot(B[0] - A[0], B[1] - A[1]) or 1
            ny += [(lerp(A[0], B[0], k) + (B[1] - A[1]) / d * q, lerp(A[1], B[1], k) - (B[0] - A[0]) / d * q), B]
        pts = ny; kast *= .55
    return 'M ' + P(pts), pts


def mossa(b, ta, tb, antal, lang=(10, 26), farger=('#3c5a1e', '#587d2a', '#7da03c', '#a3c05a'), ner=.12, sida='rygg'):
    """tuvor av mossa längs ryggen"""
    F, R, s = b.F, b.F.rng, ''
    for i in range(int(antal / 5)):
        t = R.uniform(ta, tb); x, y = F.x(t), F.yt(t) + R.uniform(0, 16); q = R.uniform(14, 28)
        s += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{q*1.5:.1f}" ry="{q*.62:.1f}" fill="{R.choice(farger[:3])}" opacity=".9" filter="url(#b4)"/>'
        b.extra_pts.append((x, y - q))
    for i in range(antal):
        t = R.uniform(ta, tb); djup = R.uniform(0, ner) * (F.yb(t) - F.yt(t)); x, y = F.x(t), F.yt(t) + djup
        l = R.uniform(*lang) * (1 - djup / 200); v = R.uniform(55, 150)
        s += f'<path d="M {x:.1f} {y+4:.1f} q {math.cos(r(v))*l*.3+R.uniform(-3,3):.1f} {-l*.6:.1f} {math.cos(r(v))*l:.1f} {-math.sin(r(v))*l:.1f}" stroke="{R.choice(farger)}" stroke-width="{R.uniform(2,4.4):.1f}" stroke-linecap="round" fill="none"/>'
        b.extra_pts.append((x, y - l))
    return s


def svamp(b, x, y, st, lut=0):
    """röd flugsvamp"""
    b.extra_pts += [(x - st, y - st * 1.5), (x + st, y - st * 1.5)]
    g = rad(b, -st * .25, -st * 1.12, st * 1.1, [(0, '#ff7a5c'), (.5, '#d8281c'), (1, '#7a0c0c')])
    f = lin(b, -st * .2, 0, st * .2, 0, [(0, '#fffaf0'), (.6, '#efe2c8'), (1, '#b9a684')])
    s = f'<g transform="translate({x:.1f} {y:.1f}) rotate({lut})"><path d="M {-st*.17} {st*.15} Q {-st*.12} {-st*.4} {-st*.13} {-st*.8} L {st*.13} {-st*.8} Q {st*.12} {-st*.4} {st*.2} {st*.15} Z" fill="{f}"/>'
    s += f'<path d="M {-st*.74} {-st*.72} Q {-st*.66} {-st*1.52} 0 {-st*1.55} Q {st*.66} {-st*1.52} {st*.74} {-st*.72} Q 0 {-st*.48} {-st*.74} {-st*.72} Z" fill="{g}"/><path d="M {-st*.7} {-st*.7} Q 0 {-st*.5} {st*.7} {-st*.7} Q 0 {-st*.62} {-st*.7} {-st*.7} Z" fill="#fff4e0" opacity=".85"/>'
    for px, py, q in [(-.42, -.98, .1), (-.12, -1.3, .12), (.22, -1.02, .13), (.44, -1.24, .08), (-.16, -.84, .07), (.52, -.86, .07)]:
        s += f'<ellipse cx="{px*st:.1f}" cy="{py*st:.1f}" rx="{q*st:.1f}" ry="{q*st*.8:.1f}" fill="#fff8ee"/>'
    return s + '</g>'


def nackros(b, x, y, st, farg=('#ffffff', '#ffc4dd', '#e8619c'), blad=True, lut=0):
    b.extra_pts += [(x - st * 1.3, y - st), (x + st * 1.3, y - st)]
    s = f'<g transform="translate({x:.1f} {y:.1f}) rotate({lut})">'
    if blad:
        g = lin(b, 0, -st * .2, 0, st * .5, [(0, '#7fc06a'), (.6, '#3b8a4c'), (1, '#1c5434')])
        s += f'<path d="M {-st*1.35} {st*.16} Q {-st*.9} {-st*.14} 0 {-st*.06} Q {st*.9} {-st*.14} {st*1.35} {st*.16} Q {st*.7} {st*.46} 0 {st*.42} Q {-st*.7} {st*.46} {-st*1.35} {st*.16} Z" fill="{g}"/>'
    g = lin(b, 0, 0, 0, -st, [(0, farg[2]), (.45, farg[1]), (1, farg[0])])
    for lager, (sk, vinklar) in enumerate([(1, (-72, 72, -50, 50, -26, 26, 0)), (.8, (-62, 62, -36, 36, -12, 12)), (.56, (-46, 46, -18, 18, 0))]):
        for v in vinklar:
            L, W = st * sk, st * .24 * (1 - lager * .12)
            s += f'<path transform="rotate({v})" d="M 0 {st*.12} C {-W*1.3} {-L*.3}, {-W} {-L*.75}, 0 {-L} C {W} {-L*.75}, {W*1.3} {-L*.3}, 0 {st*.12} Z" fill="{g}" stroke="rgba(150,30,90,.28)" stroke-width="1.2"/>'
    for i in range(9):
        v = -60 + i * 15; s += f'<path d="M 0 {-st*.02} L {math.sin(r(v))*st*.3:.1f} {-math.cos(r(v))*st*.36:.1f}" stroke="#ffcf3a" stroke-width="{st*.055:.1f}" stroke-linecap="round"/>'
    return s + '</g>'


def tander(b, x0, y0, x1, y1, n, l, upp=False):
    s = ''
    for i in range(n):
        u = (i + .5) / n; x, y = lerp(x0, x1, u), lerp(y0, y1, u); h = l * (.7 + .5 * ((i * 7) % 3) / 2) * (-1 if upp else 1)
        s += f'<path d="M {x-l*.24:.1f} {y:.1f} L {x+l*.05:.1f} {y+h:.1f} L {x+l*.26:.1f} {y:.1f} Z" fill="#fffdf0" stroke="rgba(60,40,20,.45)" stroke-width="1"/>'
    return s


def slits(b, t, v, st, iris):
    """drakögon och rovögon: smal lodrät pupill"""
    x = b.F.x(t); y = b.F.axis(t) - v * (b.F.axis(t) - b.F.yt(t))
    g = rad(b, x - st * .15, y - st * .15, st * 1.05, [(.1, iris[0]), (.65, iris[1]), (1, iris[2])])
    return (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{st*1.7:.1f}" fill="{iris[1]}" opacity=".55" filter="url(#b8)"/><circle cx="{x:.1f}" cy="{y+2:.1f}" r="{st*1.22:.1f}" fill="rgba(15,8,4,.75)" filter="url(#b1)"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{st:.1f}" fill="{g}"/>'
            f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{st*.2:.1f}" ry="{st*.82:.1f}" fill="#0a0604"/><ellipse cx="{x-st*.34:.1f}" cy="{y-st*.4:.1f}" rx="{st*.28:.1f}" ry="{st*.18:.1f}" fill="#fff" opacity=".9" transform="rotate(-25 {x-st*.34:.1f} {y-st*.4:.1f})"/>')


def bryn(b, t, v, st, farg, lut=18):
    """benbåge över ögat"""
    x = b.F.x(t); y = b.F.axis(t) - v * (b.F.axis(t) - b.F.yt(t))
    return f'<path transform="rotate({lut} {x:.1f} {y:.1f})" d="M {x-st*1.7:.1f} {y-st*.8:.1f} Q {x:.1f} {y-st*2:.1f} {x+st*1.8:.1f} {y-st*.45:.1f} Q {x:.1f} {y-st*1.15:.1f} {x-st*1.7:.1f} {y-st*.8:.1f} Z" fill="{farg}" stroke="rgba(10,5,0,.4)" stroke-width="1.5"/>'


def rygg(b, t, ned=0): return b.F.x(t), b.F.yt(t) + ned
def buk(b, t, upp=0): return b.F.x(t), b.F.yb(t) - upp


# ================= fiskarna =================
def drake(b):
    R, F = b.F.rng, b.F; bak = fram = kropp = ''
    H = ('#f7d9a0', '#c98b4a', '#5a2a14')
    # vingen på ryggen
    x0, y0 = rygg(b, .33, 14); x1, y1 = rygg(b, .7, 14)
    n = 7; bas = [(lerp(x0, x1, i / (n - 1)), b.F.yt(b.F.t_of_x(lerp(x0, x1, i / (n - 1)))) + 14) for i in range(n)]
    tips = [(bas[i][0] - (30 + 24 * i), bas[i][1] - h) for i, h in enumerate([150, 232, 236, 208, 168, 122, 70])]
    bak += sloja(b, bas, tips, ['#8a1010', '#c8321a', '#ff8a2a'], .06, (.95, .8), 'rgba(60,5,5,.75)', kant='#ffb84a', bagar=.24, sw=6)
    for B_, T in zip(bas, tips): bak += horn(b, *T, math.degrees(math.atan2(-(T[1] - B_[1]), T[0] - B_[0])), 24, 9, H)
    # stjärt som en drakes
    px = F.ped_x; cy = F.axis(1)
    bas = [(px + 22, cy + d) for d in (-34, -20, -7, 7, 20, 34)]
    bak += sloja(b, bas, [(px - 120, cy - 178), (px - 176, cy - 104), (px - 150, cy - 28), (px - 150, cy + 28), (px - 176, cy + 104), (px - 120, cy + 178)], ['#8a1010', '#d23a18', '#ff9a34'], 0, (.95, .8), 'rgba(60,5,5,.7)', kant='#ffb84a', bagar=.3, sw=6)
    # buken
    for t in (.52, .86):
        bas = [buk(b, t + k * .016, 10) for k in range(5)]; bak += sloja(b, bas, [(x - 22 - i * 18, y + 96 - i * 15) for i, (x, y) in enumerate(bas)], ['#8a1010', '#d23a18', '#ff9a34'], .04, (.95, .8), 'rgba(60,5,5,.7)', bagar=.22, sw=4)
    # taggar längs ryggen
    for i in range(7): t = .2 + i * .024; x, y = rygg(b, t, 8); bak += horn(b, x, y, 118, 44 - abs(i - 3) * 3, 22, H, 22)
    for i in range(9): t = .72 + i * .03; x, y = rygg(b, t, 7); bak += horn(b, x, y, 125, 34 - i * 2, 18, H, 20)
    # glöd mellan fjällen
    for _ in range(120):
        t = R.uniform(.26, .99); k = R.uniform(-.55, .92); x, y = F.x(t), F.axis(t) + k * F.bot * F.f(t, F.bot, 'bot'); q = R.uniform(9, 15) * (1.15 - t * .5); ljus = R.uniform(.35, 1) * (.55 + .45 * k)
        d = f'M {x+q*.3:.1f} {y-q:.1f} Q {x-q*1.1:.1f} {y:.1f} {x+q*.3:.1f} {y+q:.1f}'
        kropp += f'<path d="{d}" fill="none" stroke="#ff8a1a" stroke-width="9" opacity="{max(.12, ljus*.7):.2f}" filter="url(#b4)"/><path d="{d}" fill="none" stroke="#ffe48a" stroke-width="3" stroke-linecap="round" opacity="{max(.15, ljus):.2f}"/>'
    # hornen, bakåt över nacken
    x, y = rygg(b, .185, 20); bak += horn(b, x + 16, y, 142, 120, 30, H, 34, 7)
    fram += horn(b, x - 6, y + 14, 150, 158, 38, H, 36, 9)
    x, y = rygg(b, .1, 12); fram += horn(b, x, y, 128, 40, 18, H, 25)
    nx = NOSE + F.cap_rx * .6; fram += horn(b, nx - 26, F.cap_cy - 26, 78, 34, 17, H, 30)
    ny = F.cap_cy; ml = .17 * F.L
    fram += tander(b, nx - 4, ny + 4, nx - ml * .82, ny + ml * .05 + 3, 9, 19) + tander(b, nx - 14, ny + 12, nx - ml * .74, ny + ml * .05 + 12, 7, 15, True)
    # käktaggar
    for i in range(3): t = .235 + i * .02; x, y = F.x(t), F.axis(t) + (.45 + i * .2) * F.bot; fram += horn(b, x, y, 190 + i * 8, 46 - i * 6, 17, H, -12)
    fram += slits(b, .125, .52, 19, ('#fff7a0', '#ffb300', '#b32400')) + bryn(b, .125, .52, 19, '#5e0d0d')
    return bak, kropp, fram


def enhorning(b):
    R, F = b.F.rng, b.F; bak = fram = kropp = ''
    REGN = ['#ff9ac8', '#ffc58a', '#fff09a', '#a8f0b8', '#9ad8ff', '#c4a8ff']
    PAR = [('#ff8fc4', '#ffd0a0'), ('#c9a2ff', '#ffb0dc'), ('#8fd0ff', '#d2b8ff'), ('#9cf0c4', '#a8dcff'), ('#ffe48a', '#a8f0c8'), ('#ffb48a', '#fff0a0')]
    for i in range(26)[::-1]:                     # manen: långa lockar som fladdrar bakåt från pannan till ryggen
        t = .07 + i * .0165; x, y = rygg(b, t, 22); c1, c2 = PAR[i % 6]
        bak += lock(b, x, y, 100 + i * 1.6 + R.uniform(-7, 7), 150 + 58 * math.sin(math.pi * min(1, i / 17)) - max(0, i - 16) * 7, 46, c1, c2, 74 + R.uniform(-10, 10), 15)
    px, cy = F.ped_x, F.axis(1)
    for i in [0, 14, 1, 13, 2, 12, 3, 11, 4, 10, 5, 9, 6, 8, 7]:                                                   # svansen
        k = i / 14 * 2 - 1; c1, c2 = PAR[(i * 5) % 6]
        bak += lock(b, px + 28, cy + k * 26, 180 - k * 62, 292 - 74 * abs(k) + R.uniform(-14, 14), 58, c1, c2, k * 52, 17 * (1 if k > 0 else -1))
    bas = [buk(b, .66 + k * .016, 10) for k in range(6)]; bak += sloja(b, bas, [(x - 36 - i * 13, y + 88 - i * 11) for i, (x, y) in enumerate(bas)], ['#ffffff', '#ffc8e4', '#c9b0ff'], .05, (.95, .7), 'rgba(160,90,170,.35)')
    bas = [buk(b, .4 + k * .01, 10) for k in range(6)]; bak += sloja(b, bas, [(x - 70 - i * 10, y + 92 - i * 12) for i, (x, y) in enumerate(bas)], ['#ffffff', '#ffd6ea', '#b8dcff'], .06, (.95, .7), 'rgba(160,90,170,.35)')
    # skimmer på sidan
    for i, c in enumerate(REGN): kropp += f'<path d="M {F.x(.26):.0f} {CY-70+i*26} C {F.x(.5):.0f} {CY-92+i*26}, {F.x(.75):.0f} {CY-46+i*20}, {F.x(1):.0f} {CY-26+i*10}" stroke="{c}" stroke-width="30" fill="none" opacity=".5" filter="url(#b16)"/>'
    for _ in range(34): t = R.uniform(.26, .95); fram += stjarna(F.x(t), F.axis(t) + R.uniform(-.75, .6) * F.top * F.f(t, F.top, 'top'), R.uniform(5, 15), '#ffffff', R.uniform(.6, 1))
    # hornet
    x, y = rygg(b, .068, 20)
    fram += f'<circle cx="{x+6:.0f}" cy="{y:.0f}" r="46" fill="#fff0a8" opacity=".6" filter="url(#b16)"/>' + horn(b, x, y + 4, 42, 212, 34, ('#fffbe0', '#f6c944', '#b67a12'), 3, 11)
    for i in range(4): fram += lock(b, x - 14 - i * 16, y - 12 - i * 5, 122 + i * 6, 104 - i * 6, 28, *PAR[i], 50, 12)      # luggen
    return bak, kropp, fram


def fenix(b):
    R, F = b.F.rng, b.F; bak = fram = kropp = ''
    ELD = [(0, '#8e1206'), (.35, '#e8380c'), (.7, '#ff9a1a'), (1, '#ffe66a')]
    px, cy = F.ped_x, F.axis(1)
    for a, l, w, boj in [(118, 170, 50, 30), (242, 170, 50, -30), (138, 250, 62, 26), (222, 250, 62, -26), (158, 316, 72, 14), (202, 316, 72, -14), (180, 350, 78, 0)]:
        bak += fjader(b, px + 26, cy + (180 - a) * -.25, a, l, w, ELD, boj, ('#ffd23a', '#0e8f8a', '#0b2f6a') if l > 240 else None)
    for i in range(13):
        t = .24 + i * .042; x, y = rygg(b, t, 14); s = math.sin(math.pi * (.12 + .8 * i / 12)); bak += fjader(b, x, y, 122 + i * 2.4, 70 + 118 * s, 44, ELD, 22, strimlor=10)
    for i in range(7): x, y = buk(b, .6 + i * .036, 12); bak += fjader(b, x, y, 236 - i * 3, 118 - i * 9, 36, ELD, -22, strimlor=9)
    for i in range(4): x, y = buk(b, .34 + i * .02, 12); bak += fjader(b, x, y, 226 - i * 7, 124 - i * 8, 36, ELD, -20, strimlor=9)
    # tofsen på huvudet
    for i, (a, l) in enumerate([(152, 100), (136, 132), (118, 128), (100, 96)]): x, y = rygg(b, .13 - i * .012, 14); bak += fjader(b, x, y, a, l, 30, ELD, 26, ('#ffd23a', '#0e8f8a', '#0b2f6a'), 9)
    # fjäll som glöder längs sidan
    for i in range(46):
        t = R.uniform(.24, .98); x = F.x(t); y = F.axis(t) + R.uniform(-.2, .85) * F.bot * F.f(t, F.bot, 'bot'); kropp += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{R.uniform(8,17):.0f}" ry="{R.uniform(5,10):.0f}" fill="#ffe27a" opacity="{R.uniform(.35,.8):.2f}" filter="url(#b4)"/>'
    x, y = F.x(.22), F.axis(.22) + .3 * F.bot        # vingen (bröstfenan)
    for i, (a, l) in enumerate([(212, 200), (200, 232), (188, 226), (176, 190), (164, 140)]): fram += fjader(b, x, y - 20 + i * -4 + 24, a, l, 52, [(0, '#a81a08'), (.4, '#f0500f'), (.75, '#ffb02a'), (1, '#fff09a')], -10, strimlor=12)
    fram += f'<ellipse cx="{x+4:.0f}" cy="{y:.0f}" rx="26" ry="34" fill="#c22a0c" filter="url(#b4)"/>'
    return bak, kropp, fram


def isdrottning(b):
    R, F = b.F.rng, b.F; bak = fram = kropp = ''
    for i in range(15):
        t = .2 + i * .053; x, y = rygg(b, t, 16); s = math.sin(math.pi * (.1 + .8 * i / 14)); bak += kristall(b, x, y, 112 + i * 1.5 + R.uniform(-9, 9), (62 + 138 * s) * (1 if i % 2 else .66), 34 + 14 * s)
    px, cy = F.ped_x, F.axis(1)
    for a, l, w in [(180, 120, 44), (158, 150, 44), (202, 150, 44), (138, 232, 54), (222, 232, 54), (120, 176, 40), (240, 176, 40)]: bak += kristall(b, px + 26, cy + (180 - a) * -.22, a, l, w)
    for t, l in ((.42, 92), (.45, 74), (.62, 86), (.66, 102), (.7, 78), (.74, 56)): x, y = buk(b, t, 14); bak += kristall(b, x, y, 238 + R.uniform(-8, 8), l, 30)
    # kronan
    for i, (a, l) in enumerate([(140, 88), (120, 122), (98, 146), (76, 116), (58, 78)]): x, y = rygg(b, .155 - i * .021, 16); bak += kristall(b, x, y, a, l, 30, ('#ffffff', '#c6efff', '#6ab6e0'))
    # frostblommor på sidan
    def blomma(x, y, st, o):
        d = ''
        for i in range(6):
            v = i * 60 + 12; c, s_ = math.cos(r(v)), math.sin(r(v)); d += f'M {x:.1f} {y:.1f} l {c*st:.1f} {s_*st:.1f} '
            for k in (.45, .7):
                for sg in (-1, 1): q = v + sg * 52; d += f'M {x+c*st*k:.1f} {y+s_*st*k:.1f} l {math.cos(r(q))*st*.32:.1f} {math.sin(r(q))*st*.32:.1f} '
        return f'<path d="{d}" stroke="#ffffff" stroke-width="{max(2, st*.09):.1f}" stroke-linecap="round" fill="none" opacity="{o:.2f}"/>'
    for t, v, st in [(.36, -.1, 40), (.5, .3, 32), (.55, -.45, 34), (.66, .05, 30), (.78, -.1, 24), (.44, .62, 22), (.88, .1, 17), (.3, .5, 20)]: fram += blomma(F.x(t), F.axis(t) + v * F.top * F.f(t, F.top, 'top'), st, .85)
    for _ in range(30): t = R.uniform(.05, .97); fram += stjarna(F.x(t), F.axis(t) + R.uniform(-.8, .6) * F.top * F.f(t, F.top, 'top'), R.uniform(4, 11), '#ffffff', R.uniform(.6, 1))
    x, y = F.x(.23), F.axis(.23) + .3 * F.bot
    for a, l in [(228, 92), (212, 132), (196, 146), (180, 112)]: fram += kristall(b, x, y, a, l, 32)
    return bak, kropp, fram


def mankarp(b):
    R, F = b.F.rng, b.F; bak = fram = kropp = ''
    NATT = ['#0c1440', '#2a3a94', '#7f9af0']
    prick = lambda n: (n, '#ffffff', 1.4, 4)
    n = 9; bas = [rygg(b, .3 + i * .062, 16) for i in range(n)]
    tips = [(x - 60 - i * 30, y - h) for i, ((x, y), h) in enumerate(zip(bas, [120, 176, 196, 188, 168, 146, 122, 96, 62]))]
    bak += sloja(b, bas, tips, NATT, .1, (.95, .62), 'rgba(200,215,255,.45)', prick(60), '#c8d8ff')
    px, cy = F.ped_x, F.axis(1)
    for sg in (-1, 1):
        bas = [(px + 26, cy + sg * d) for d in (2, 9, 16, 24, 32)]
        bak += sloja(b, bas, [(px - 96, cy + sg * 26), (px - 186, cy + sg * 70), (px - 250, cy + sg * 136), (px - 236, cy + sg * 206), (px - 150, cy + sg * 214)], NATT, -.1 * sg, (.95, .6), 'rgba(200,215,255,.45)', prick(34), '#c8d8ff')
    bas = [buk(b, .68 + i * .025, 14) for i in range(6)]; bak += sloja(b, bas, [(x - 60 - i * 22, y + 128 - i * 14) for i, (x, y) in enumerate(bas)], NATT, -.1, (.95, .6), 'rgba(200,215,255,.45)', prick(18), '#c8d8ff')
    bas = [buk(b, .4 + i * .018, 14) for i in range(6)]; bak += sloja(b, bas, [(x - 84 - i * 18, y + 128 - i * 16) for i, (x, y) in enumerate(bas)], NATT, -.1, (.95, .6), 'rgba(200,215,255,.45)', prick(18), '#c8d8ff')
    # vintergatan och månen på sidan
    kropp += f'<path d="M {F.x(.24):.0f} {CY+80} C {F.x(.45):.0f} {CY-40}, {F.x(.7):.0f} {CY+40}, {F.x(1):.0f} {CY-10}" stroke="#8a6af0" stroke-width="120" fill="none" opacity=".6" filter="url(#b16)"/><path d="M {F.x(.24):.0f} {CY+70} C {F.x(.45):.0f} {CY-40}, {F.x(.7):.0f} {CY+36}, {F.x(1):.0f} {CY-10}" stroke="#d6b8ff" stroke-width="40" fill="none" opacity=".45" filter="url(#b16)"/>'
    for _ in range(170): t = R.uniform(.2, 1); fram += f'<circle cx="{F.x(t):.1f}" cy="{F.axis(t)+R.uniform(-.86,.8)*F.top*F.f(t, F.top, "top"):.1f}" r="{R.uniform(1,3.4):.1f}" fill="{R.choice(["#ffffff","#ffffff","#bcd0ff","#ffe9b0"])}" opacity="{R.uniform(.45,1):.2f}"/>'
    for t, v, st in [(.3, -.5, 17), (.62, -.45, 20), (.7, .3, 15), (.85, -.2, 14), (.36, .6, 14), (.56, .55, 18)]: fram += stjarna(F.x(t), F.axis(t) + v * F.top * F.f(t, F.top, 'top'), st, '#fff6d0')
    x, y, q = F.x(.44), F.axis(.44) - 8, 66
    mane = f'M {x+q*.35:.1f} {y-q*.94:.1f} A {q} {q} 0 1 0 {x+q*.35:.1f} {y+q*.94:.1f} A {q*.78:.1f} {q*.78:.1f} 0 1 1 {x+q*.35:.1f} {y-q*.94:.1f} Z'
    fram += f'<circle cx="{x-10:.0f}" cy="{y:.0f}" r="{q*1.5:.0f}" fill="#fff2b8" opacity=".38" filter="url(#b16)"/><path d="{mane}" fill="#fff6cf" filter="url(#b8)" opacity=".9"/><path d="{mane}" fill="{lin(b, x-q, y-q, x+q, y+q, [(0, "#fffdf0"), (.6, "#ffeeb0"), (1, "#e8c260")])}"/>'
    for dx, dy, k in [(-.72, -.1, .1), (-.55, .42, .13), (-.6, -.5, .08), (-.82, .22, .06)]: fram += f'<circle cx="{x+dx*q:.1f}" cy="{y+dy*q:.1f}" r="{k*q:.1f}" fill="#d9b45a" opacity=".5"/>'
    return bak, kropp, fram


def troll(b):
    R, F = b.F.rng, b.F; bak = fram = kropp = ''
    TRA = ('#a5804e', '#6a4a28', '#2c1c0e'); BEN = ('#fffbe4', '#e6d3a0', '#8a6e3c')
    # grenar som horn
    def gren(x, y, a, l, w, boj, djup=2):
        s = horn(b, x, y, a, l, w, TRA, boj, 3)
        if djup:
            K = kurva(x, y, a, l, boj)
            for k, sg in ((5, 1), (9, -1)): s = gren(K[k][0], K[k][1], K[k][2] + sg * R.uniform(34, 54), l * .45, w * .55, sg * 10, djup - 1) + s
        else:
            K = kurva(x, y, a, l, boj); s += f'<ellipse cx="{K[-1][0]:.1f}" cy="{K[-1][1]:.1f}" rx="11" ry="7" fill="{R.choice(["#7da03c","#9cbd4e","#5f8a2c"])}" transform="rotate({R.uniform(-60,60):.0f} {K[-1][0]:.1f} {K[-1][1]:.1f})"/>'
        return s
    x, y = rygg(b, .13, 18); bak += gren(x, y, 112, 170, 30, 14)
    x, y = rygg(b, .095, 16); fram += gren(x, y, 84, 150, 28, -16)
    bak += mossa(b, .1, .96, 420, (12, 34)) ; fram += mossa(b, .14, .95, 300, (8, 20), ner=.2)
    for t, st, l in [(.3, 46, -8), (.345, 30, 12), (.52, 54, 6), (.565, 34, -14), (.6, 24, 16), (.76, 32, -6), (.79, 21, 14)]: x, y = rygg(b, t, 10); bak += svamp(b, x, y, st, l)
    for _ in range(46): t = R.uniform(.2, .97); kropp += f'<ellipse cx="{F.x(t):.0f}" cy="{F.axis(t)+R.uniform(-.8,.5)*F.top*F.f(t, F.top, "top"):.0f}" rx="{R.uniform(14,36):.0f}" ry="{R.uniform(8,18):.0f}" fill="{R.choice(["#4d6b22","#6b8a34","#2c3a14"])}" opacity="{R.uniform(.35,.75):.2f}" filter="url(#b4)"/>'
    # vårtor
    for _ in range(26):
        t = R.uniform(.03, .9); x, y, q = F.x(t), F.axis(t) + R.uniform(-.5, .8) * F.bot * F.f(t, F.bot, 'bot'), R.uniform(5, 11)
        fram += f'<circle cx="{x:.0f}" cy="{y+2:.0f}" r="{q*1.15:.1f}" fill="#1c1e0c" opacity=".5" filter="url(#b1)"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{q:.1f}" fill="#8a8a4a"/><circle cx="{x-q*.3:.1f}" cy="{y-q*.35:.1f}" r="{q*.4:.1f}" fill="#d8d49a" opacity=".8"/>'
    # stjärten och buken: trasiga löv
    px, cy = F.ped_x, F.axis(1); LOV = ['#3a4a1a', '#6d7a2c', '#b08a3a']
    bas = [(px + 24, cy + d) for d in (-30, -20, -10, 0, 10, 20, 30)]
    bak += sloja(b, bas, [(px - 74, cy - 128), (px - 140, cy - 112), (px - 168, cy - 46), (px - 190, cy + 4), (px - 164, cy + 52), (px - 136, cy + 114), (px - 70, cy + 124)], LOV, 0, (.95, .85), 'rgba(30,24,6,.6)', bagar=.26, sw=4)
    bas = [buk(b, .42 + i * .055, 14) for i in range(10)]; bak += sloja(b, bas, [(x - 26, y + 62 + 18 * (i % 2)) for i, (x, y) in enumerate(bas)], LOV, 0, (.95, .85), 'rgba(30,24,6,.6)', bagar=.36, sw=4)
    # betar
    nx = NOSE + F.cap_rx * .7; ny = F.cap_cy
    fram += horn(b, nx - 66, ny + 26, 98, 92, 27, BEN, -26, 3) + horn(b, nx - 22, ny + 20, 84, 60, 21, BEN, -16, 2)
    # näsan, stor som på alla troll
    fram += f'<ellipse cx="{nx-2:.0f}" cy="{ny-30:.0f}" rx="38" ry="31" fill="{rad(b, nx-12, ny-42, 44, [(0, "#b9b06a"), (.6, "#7c7c3c"), (1, "#3e421a")])}"/><ellipse cx="{nx+12:.0f}" cy="{ny-20:.0f}" rx="9" ry="7" fill="#1c1a08" opacity=".75"/><ellipse cx="{nx-14:.0f}" cy="{ny-46:.0f}" rx="12" ry="7" fill="#fff" opacity=".28" filter="url(#b1)"/>'
    b.extra_pts += [(nx - 330, ny + 210), (nx - 60, ny + 110), (nx + 40, ny - 30)]
    fram += bryn(b, .085, .42, 24, '#39471a', 14)
    x, y = F.x(.085), F.axis(.085) - .42 * F.top
    for i in range(18): fram += f'<path d="M {x-34+i*4.2:.0f} {y-26+abs(i-9)*.8:.0f} q {R.uniform(-8,4):.0f} -14 {R.uniform(-14,2):.0f} {R.uniform(-30,-18):.0f}" stroke="{R.choice(["#587d2a","#3c5a1e","#7da03c"])}" stroke-width="4" stroke-linecap="round" fill="none"/>'
    return bak, kropp, fram


def nackrosfisk(b):
    R, F = b.F.rng, b.F; bak = fram = kropp = ''
    SL = ['#0d6f74', '#3cc0b4', '#ff9ccb']
    n = 9; bas = [rygg(b, .3 + i * .055, 16) for i in range(n)]
    bak += sloja(b, bas, [(x - 74 - i * 34, y - h) for i, ((x, y), h) in enumerate(zip(bas, [112, 158, 182, 186, 172, 148, 118, 86, 50]))], SL, .16, (.95, .66), 'rgba(255,255,255,.4)', kant='#ffd0e6')
    px, cy = F.ped_x, F.axis(1)
    for sg, k in ((-1, 1), (1, 1), (-1, .62), (1, .62)):
        bas = [(px + 26, cy + sg * d) for d in (2, 9, 16, 24, 30)]
        bak += sloja(b, bas, [(px - 130 * k, cy + sg * 22), (px - 290 * k, cy + sg * 58 * k), (px - 360 * k, cy + sg * 142 * k), (px - 306 * k, cy + sg * 218 * k), (px - 170 * k, cy + sg * 206 * k)], SL, -.18 * sg, (.92, .55), 'rgba(255,255,255,.4)', kant='#ffd0e6')
    for t0, l in ((.4, 176), (.66, 150)):
        bas = [buk(b, t0 + i * .02, 14) for i in range(6)]; bak += sloja(b, bas, [(x - 120 - i * 26, y + l - i * 16) for i, (x, y) in enumerate(bas)], SL, -.2, (.92, .55), 'rgba(255,255,255,.4)', kant='#ffd0e6')
    # näckrosblad som mönster på sidan
    for t, v, q in [(.34, -.25, 46), (.47, .3, 40), (.58, -.3, 42), (.7, .15, 32), (.8, -.2, 26), (.4, .68, 26), (.89, .1, 18)]:
        x, y = F.x(t), F.axis(t) + v * F.top * F.f(t, F.top, 'top')
        kropp += f'<path d="M {x:.1f} {y:.1f} L {x+q*1.1:.1f} {y-q*.24:.1f} A {q*1.12:.1f} {q*.8:.1f} 0 1 0 {x+q*1.06:.1f} {y+q*.26:.1f} Z" fill="#0b5a48" opacity=".72"/><path d="M {x:.1f} {y:.1f} L {x-q*.9:.1f} {y:.1f} M {x:.1f} {y:.1f} L {x-q*.4:.1f} {y-q*.55:.1f} M {x:.1f} {y:.1f} L {x-q*.4:.1f} {y+q*.55:.1f}" stroke="#7fe0b8" stroke-width="2" opacity=".6"/>'
    for t, st, l in [(.36, 62, -8), (.235, 44, 10), (.5, 44, -16)]: x, y = rygg(b, t, 6); fram += nackros(b, x, y, st, lut=l)
    x, y = rygg(b, .155, 6); fram += nackros(b, x, y, 34, ('#ffffff', '#fff2f8', '#ffc0dc'), lut=22)
    for _ in range(16): t = R.uniform(.25, .95); fram += stjarna(F.x(t), F.axis(t) + R.uniform(-.7, .7) * F.top * F.f(t, F.top, 'top'), R.uniform(5, 11), '#ffffff', R.uniform(.5, .95))
    x, y = F.x(.23), F.axis(.23) + .42 * F.bot; bas = [(x + 4, y - 20 + i * 9) for i in range(5)]
    fram += sloja(b, bas, [(x - 150, y - 26), (x - 206, y + 34), (x - 208, y + 98), (x - 164, y + 140), (x - 92, y + 136)], SL, -.12, (.95, .6), 'rgba(255,255,255,.45)', kant='#ffd0e6')
    return bak, kropp, fram


def askhaj(b):
    R, F = b.F.rng, b.F; bak = fram = kropp = ''
    S = ['#141a2e', '#2c3a5e', '#4a5f92']
    def fena(bas, tips, kant='#ffe14a'):
        s = sloja(b, bas, tips, S, .03, (.96, .95), 'rgba(0,0,0,0)', kant=kant); return s
    bas = [rygg(b, .33 + i * .03, 18) for i in range(6)]; bak += fena(bas, [(x - 74 - i * 4, y - h) for i, ((x, y), h) in enumerate(zip(bas, [196, 214, 176, 126, 78, 34]))])
    bas = [rygg(b, .74 + i * .016, 12) for i in range(4)]; bak += fena(bas, [(x - 46, y - h) for (x, y), h in zip(bas, [66, 60, 40, 18])])
    bas = [buk(b, .68 + i * .018, 12) for i in range(4)]; bak += fena(bas, [(x - 50, y + h) for (x, y), h in zip(bas, [62, 54, 36, 16])])
    px, cy = F.ped_x, F.axis(1)
    bas = [(px + 26, cy + d) for d in (-24, -12, 0, 12, 24)]; bak += fena(bas, [(px - 196, cy - 236), (px - 140, cy - 120), (px - 84, cy - 10), (px - 104, cy + 84), (px - 130, cy + 176)])
    # blixtar över hela sidan
    for t, v, a, l, w, gren in [(.285, -.1, 176, 330, 8, (3, 6, 9)), (.56, .12, 180, 330, 7, (4, 8)), (.33, .52, 170, 210, 5, (5,)), (.66, -.42, 184, 170, 4.5, ())]:
        x, y = F.x(t), F.axis(t) + v * F.top; d, pts = blixt(R, x, y, a, l, 14, .34); fram += sken(d, '#ffd21f', w)
        for j in gren: d2, _ = blixt(R, *pts[j], a + R.choice([-38, 40]), l * .26, 6, .34); fram += sken(d2, '#ffd21f', w * .5)
    for sg, (x, y) in [(1, (F.x(.42) - 60, F.yt(.42) - 120)), (1, (px - 150, cy - 170)), (1, (px - 90, cy + 90))]: d, _ = blixt(R, x, y, R.uniform(240, 300) if y < cy else 80, 92, 7, .4); fram += sken(d, '#7fd8ff', 4)
    # gälar
    for i in range(5): t = .205 + i * .017; x = F.x(t); fram += f'<path d="M {x:.0f} {F.axis(t)-46} q -13 44 2 88" stroke="#0a0e1c" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M {x+4:.0f} {F.axis(t)-44} q -13 44 2 84" stroke="#7f94c8" stroke-width="2" fill="none" opacity=".5"/>'
    x, y = F.x(.27), F.axis(.27) + .55 * F.bot; bas = [(x + 24 - i * 15, y + i * 3) for i in range(5)]
    fram += fena(bas, [(x - 150, y + 206), (x - 160, y + 176), (x - 130, y + 130), (x - 104, y + 84), (x - 76, y + 34)])
    # gapet
    x0, y0, x1, y1 = F.x(.028), F.axis(0) + 48, F.x(.13), F.axis(0) + 74
    fram += f'<path d="M {x0:.0f} {y0:.0f} Q {lerp(x0,x1,.5):.0f} {y0+2:.0f} {x1:.0f} {y1-12:.0f} Q {lerp(x0,x1,.5):.0f} {y1+22:.0f} {x0:.0f} {y0:.0f} Z" fill="#2a0a14"/>' + tander(b, x0 - 6, y0 + 1, x1 + 8, y1 - 14, 8, 15) + tander(b, x0 - 18, y0 + 12, x1 + 22, y1 + 2, 6, 11, True)
    fram += slits(b, .098, .3, 17, ('#ffffff', '#ffe14a', '#c07a00')) + bryn(b, .098, .3, 17, '#0e1424', 16)
    return bak, kropp, fram


def kung(b):
    R, F = b.F.rng, b.F; bak = fram = kropp = sk = ''
    GULD = ('#fff6c0', '#f2bf3a', '#9a6410')
    # manteln: röd sammet med hermelinkant
    n = 10; bas = [rygg(b, .26 + i * .062, 18) for i in range(n)]
    tips = [(x - 34 - i * 15, y - h) for i, ((x, y), h) in enumerate(zip(bas, [96, 142, 158, 160, 154, 142, 126, 106, 82, 50]))]
    bak += sloja(b, bas, tips, ['#5a0a1c', '#a8122e', '#d8304a'], .06, (.96, .95), 'rgba(50,0,12,.5)', sw=4)
    d = 'M ' + f'{tips[0][0]:.0f} {tips[0][1]:.0f} ' + catmull(tips)
    bak += f'<path d="{d}" fill="none" stroke="#d9cfc4" stroke-width="32" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#fffdf8" stroke-width="25" stroke-linecap="round"/>'
    for i in range(1, 18):
        k = i / 18 * (n - 1); j = min(int(k), n - 2); x, y = lerp(tips[j][0], tips[j + 1][0], k - j), lerp(tips[j][1], tips[j + 1][1], k - j); bak += f'<path d="M {x-3:.0f} {y-6:.0f} q 3 -4 6 0 l -1 12 l -2 3 l -2 -3 Z" fill="#1c1418"/>'
    b.extra_pts += [(x, y - 24) for x, y in tips]
    px, cy = F.ped_x, F.axis(1)
    for sg in (-1, 1):
        bas = [(px + 26, cy + sg * d) for d in (0, 8, 17, 26, 36)]
        bak += sloja(b, bas, [(px - 80, cy + sg * 14), (px - 150, cy + sg * 62), (px - 196, cy + sg * 130), (px - 188, cy + sg * 190), (px - 116, cy + sg * 188)], ['#7a4a0c', '#e2a92c', '#fff0a8'], -.06 * sg, (.96, .85), 'rgba(110,60,0,.5)', kant='#fffbe0', sw=3)
    for t0 in (.42, .68): bas = [buk(b, t0 + i * .02, 14) for i in range(6)]; bak += sloja(b, bas, [(x - 52 - i * 14, y + 112 - i * 13) for i, (x, y) in enumerate(bas)], ['#7a4a0c', '#e2a92c', '#fff0a8'], -.06, (.96, .85), 'rgba(110,60,0,.5)', kant='#fffbe0', sw=3)
    # ädelstenar längs sidan
    for i, c in enumerate(['#e0243c', '#2a7be0', '#1fa35a', '#e0243c', '#2a7be0', '#1fa35a', '#e0243c']):
        t = .33 + i * .088; x, y, q = F.x(t), F.axis(t) - 6, 21 - i * 1.7
        fram += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{q*1.42:.1f}" fill="{rad(b, x-q*.5, y-q*.6, q*2.2, [(0, GULD[0]), (.5, GULD[1]), (1, GULD[2])])}"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{q:.1f}" fill="{c}"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{q:.1f}" fill="{rad(b, x+q*.3, y+q*.4, q*1.3, [(0, "#ffffff", .55), (.6, "#ffffff", 0), (1, "#000000", .35)])}"/><ellipse cx="{x-q*.34:.1f}" cy="{y-q*.4:.1f}" rx="{q*.32:.1f}" ry="{q*.2:.1f}" fill="#fff" opacity=".95"/>'
    # kronan, lite på sned
    x, y = rygg(b, .172, 0); st = 84
    g = lin(b, -st, 0, st, 0, [(0, '#b57a14'), (.25, '#ffeb9a'), (.5, '#f2bf3a'), (.8, '#fff2b0'), (1, '#a86c10')])
    kr = f'<g transform="translate({x:.0f} {y+20:.0f}) rotate(14)"><path d="M {-st*.86} 8 L {-st} {-st*.98} L {-st*.5} {-st*.46} L 0 {-st*1.24} L {st*.5} {-st*.46} L {st} {-st*.98} L {st*.86} 8 Q 0 {st*.3} {-st*.86} 8 Z" fill="{g}" stroke="#8a5a0c" stroke-width="2.5" stroke-linejoin="round"/>'
    kr += f'<path d="M {-st*.89} {-st*.16} Q 0 {st*.1} {st*.89} {-st*.16} L {st*.86} 8 Q 0 {st*.3} {-st*.86} 8 Z" fill="#c98f1c" stroke="#8a5a0c" stroke-width="2"/>'
    for kx, ky, q, c in [(-1, -.98, .11, '#fff2b0'), (0, -1.24, .13, '#fff2b0'), (1, -.98, .11, '#fff2b0')]: kr += f'<circle cx="{kx*st:.0f}" cy="{ky*st:.0f}" r="{q*st:.1f}" fill="{c}" stroke="#a86c10" stroke-width="2"/>'
    for kx, ky, c in [(-.52, -.0, '#2a7be0'), (0, .08, '#e0243c'), (.52, -.0, '#1fa35a')]: kr += f'<circle cx="{kx*st:.0f}" cy="{ky*st:.0f}" r="{st*.1:.1f}" fill="{c}" stroke="#7a4a0c" stroke-width="2"/><circle cx="{kx*st-3:.0f}" cy="{ky*st-3:.0f}" r="{st*.035:.1f}" fill="#fff"/>'
    fram += kr + '</g>'; b.extra_pts += [(x - 20, y - st * 1.2), (x + 90, y - st * 1.1)]
    # skägget: långa vita lockar under hakan
    nx = NOSE + F.cap_rx * .9; ny = F.cap_cy
    VIT, GRA = ('#ffffff', '#fbfaff'), ('#dfe2f2', '#c9cde4')
    for i in range(24):
        k = i / 23; x = lerp(nx - 30, F.x(.175), k); y = F.yb(F.t_of_x(x)) - 30
        sk += lock(b, x, y, 254 - k * 16 + R.uniform(-6, 6), 172 * math.sin(math.pi * (.3 + .5 * k)) + R.uniform(-14, 14), 38, R.choice(VIT), R.choice(GRA), -34 + R.uniform(-12, 12), 15, 'rgba(255,255,255,.9)')
    fram += sk
    for i in range(5)[::-1]: fram += lock(b, nx - 14 - i * 9, ny - 2 + i * 5, 206 + i * 7, 128 - i * 12, 32, '#ffffff', '#e4e6f4', -58, 14, 'rgba(255,255,255,.9)')        # mustaschen
    x, y = F.x(.092), F.axis(.092) - .38 * F.top
    for i in range(3): fram += lock(b, x + 34 - i * 5, y - 19 - i * 4, 150 + i * 6, 72 - i * 6, 16, '#ffffff', '#e4e6f4', 46, 8, 'rgba(255,255,255,.9)')      # ögonbrynet
    return bak, kropp, fram


def storsjo(b):
    R, F = b.F.rng, b.F; bak = fram = kropp = ''
    H = ('#d8e4a8', '#8aa060', '#33401c'); SEG = ['#22402c', '#4f8a5a', '#b9d68a']
    # segel längs hela ryggen
    n = 30; bas = [rygg(b, .13 + i * .0295, 12) for i in range(n)]
    tips = [(x - 24, y - (26 + 54 * math.sin(math.pi * min(1, .12 + i / n)) * (1 if i % 2 else .7))) for i, (x, y) in enumerate(bas)]
    bak += sloja(b, bas, tips, SEG, 0, (.95, .85), 'rgba(10,30,12,.6)', kant='#dff0a0', bagar=.34, sw=3.4)
    px, cy = F.ped_x, F.axis(1)
    bas = [(px + 20, cy + d) for d in (-12, -6, 0, 6, 12)]; bak += sloja(b, bas, [(px - 60, cy - 92), (px - 124, cy - 72), (px - 104, cy - 4), (px - 128, cy + 58), (px - 62, cy + 84)], SEG, 0, (.95, .85), 'rgba(10,30,12,.6)', kant='#dff0a0', bagar=.3, sw=3.4)
    # man av sjögräs i nacken
    for i in range(20):
        x, y = rygg(b, .055 + i * .0062, 10); bak += horn(b, x, y, 126 + R.uniform(-14, 22), R.uniform(62, 112), 15, (R.choice(['#7fc07a', '#a8d88a']), R.choice(['#3f8a4e', '#4f9a4a']), '#1c4a2c'), R.uniform(40, 76), spets=.6)
    # öron och horn
    x, y = rygg(b, .052, 10); bak += horn(b, x + 8, y, 116, 64, 15, H, -34, 4); fram += horn(b, x - 8, y + 4, 124, 74, 17, H, -34, 5)
    # bröstfenor som paddlar
    for t, l in ((.17, 116), (.5, 74)):
        x, y = F.x(t), F.axis(t) + .55 * F.bot; bas = [(x + 16 - i * 8, y + i * 1.5) for i in range(5)]
        fram += sloja(b, bas, [(x - l * .72, y + l), (x - l * .98, y + l * .86), (x - l * 1.06, y + l * .62), (x - l * .98, y + l * .38), (x - l * .7, y + l * .16)], SEG, 0, (.95, .9), 'rgba(10,30,12,.55)', kant='#dff0a0', bagar=.2, sw=3.4)
    # ljusa bukplåtar och glittrande fläckar
    for i in range(44): t = .1 + i * .0205; x, y0, y1 = F.x(t), F.axis(t) + .34 * F.bot * F.f(t, F.bot, 'bot'), F.yb(t); kropp += f'<path d="M {x:.0f} {y0:.0f} q -8 {(y1-y0)*.6:.0f} 2 {y1-y0:.0f}" stroke="#5f7a3a" stroke-width="2.6" fill="none" opacity=".6"/>'
    for i in range(24): t = .13 + i * .036; q = 8 - i * .16; x, y = F.x(t), F.axis(t) - .3 * F.top * F.f(t, F.top, 'top'); fram += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{q*1.9:.1f}" fill="#9affc0" opacity=".5" filter="url(#b4)"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{q:.1f}" fill="#d6ffdc"/>'
    nx = NOSE + F.cap_rx * .5; ny = F.cap_cy
    fram += tander(b, nx - 2, ny + 4, nx - 74, ny + 10, 6, 12)
    fram += slits(b, .037, .42, 15, ('#fffbd0', '#ffd23a', '#8a5a00')) + bryn(b, .037, .42, 15, '#1c3420', 14)
    return bak, kropp, fram


INGET = dict(r=.01, iris=('#000', '#000', '#000'))      # ögat ritas för sig (slits)
FISKAR = [
    dict(id='drakgaddan', rita=drake, ped_x=230, top=112, bot=98, tm=.46, blunt=.62, ped=40, taper=.65, nose_off=10, nose_cap=.45, seed=5,
         body=[(0, '#3a0808'), (.25, '#7c1410'), (.5, '#b8281a'), (.74, '#e2622a'), (.9, '#f7a850'), (1, '#ffd48a')], scales=(30, .8), sheen=.4,
         gill=.24, gill_bow=.12, eye=dict(t=.125, v=.52, **INGET), mouth=dict(len=.17, slope=.05), hl_v=.45, tail=dict(type='none')),
    dict(id='enhorningslaxen', rita=enhorning, ljus=dict(metall=0., farg=1.95, moln=.25, pigment=0., glitter=.6, glans=.16), ped_x=300, top=142, bot=128, tm=.42, blunt=.8, ped=36, nose_off=4, seed=9,
         body=[(0, '#b9a4e0'), (.22, '#dccdf6'), (.45, '#fbeffa'), (.75, '#ffffff'), (1, '#ffe6f2')], scales=(20, .28), sheen=.8, inner=.3, belly_shade=.12, gill_col='#ff8ac0',
         eye=dict(t=.095, v=.36, r=25, iris=('#a6e4ff', '#4a8fe0', '#2a2a80'), pupil=.6), gill=.2, mouth=dict(len=.07, slope=-.05), pec=dict(t=.2, v=.5, size=120, ang=20, col=('#ffd6ea', '#c9b0ff'), op=(.95, .6)), tail=dict(type='none')),
    dict(id='fenixfisken', rita=fenix, ped_x=400, top=158, bot=140, tm=.42, blunt=.8, ped=36, hump=8, nose_off=8, seed=3,
         body=[(0, '#6a0c06'), (.24, '#b8240a'), (.48, '#f0560f'), (.7, '#ff9d22'), (.88, '#ffd65a'), (1, '#fff2b0')], scales=(28, .6), sheen=.5, inner=.42,
         eye=dict(t=.115, v=.38, r=25, iris=('#c8fff4', '#17b3a6', '#07404a')), gill=.21, mouth=dict(len=.08, slope=.05), tail=dict(type='none')),
    dict(id='isdrottningen', rita=isdrottning, ped_x=300, top=134, bot=118, tm=.38, blunt=.95, ped=34, nose_off=6, seed=12,
         body=[(0, '#2f6ea6'), (.22, '#6cb4de'), (.46, '#b6e4f7'), (.72, '#e6f8ff'), (1, '#ffffff')], scales=(24, .4), sheen=.85, inner=.34, belly_shade=.12, gill_col='#7ac8f0',
         eye=dict(t=.11, v=.4, r=25, iris=('#ffffff', '#7fd0ff', '#1f5fa8'), pupil=.5), gill=.21, mouth=dict(len=.08, slope=.02), tail=dict(type='none')),
    dict(id='mankarpen', rita=mankarp, ped_x=370, top=196, bot=170, tm=.42, blunt=.7, ped=42, hump=10, nose_off=16, seed=21,
         body=[(0, '#070a24'), (.3, '#141c52'), (.58, '#2c3a8e'), (.82, '#5a72cc'), (1, '#a9bcf6')], scales=(40, .42), sheen=.34,
         eye=dict(t=.11, v=.32, r=23, iris=('#fffbe0', '#ffe08a', '#a8742a')), gill=.22, mouth=dict(len=.055, slope=.2, drop=8, lips='#8a9ae0'), gill_col='#8a6af0',
         barbels=[('corner', 64, 6, '#8fa4f0'), ('snout', 34, 5, '#8fa4f0')], tail=dict(type='none')),
    dict(id='trollmalen', rita=troll, ped_x=220, top=132, bot=124, tm=.2, blunt=.5, ped=32, taper=.85, nose_off=6, seed=8,
         body=[(0, '#20280e'), (.3, '#45521f'), (.55, '#74783a'), (.8, '#aaa062'), (1, '#d2c48e')], scales=(8, 0), sheen=.3, mottle_blur=8,
         pattern=[('mottle', 60, '#161a08', (14, 30), (-1, .6), .5)], pec=dict(t=.17, v=.62, size=105, ang=20, col=('#4a5220', '#a08a3e'), op=(.95, .85), ray='rgba(30,24,6,.6)'),
         eye=dict(t=.085, v=.42, r=22, iris=('#fff6a0', '#e8b820', '#7a4a00'), pupil=.42), gill=.155, gill_bow=.1, mouth=dict(len=.1, slope=.14, drop=12),
         barbels=[('long', 330, 10, '#4a5220'), ('chin', 78, 7, '#6a6a34'), ('chin', 56, 6, '#6a6a34')], tail=dict(type='none')),
    dict(id='nackrosfisken', tunt=True, rita=nackrosfisk, ped_x=420, top=158, bot=146, tm=.42, blunt=.7, ped=34, hump=10, nose_off=10, seed=14,
         body=[(0, '#0a4a52'), (.26, '#12868a'), (.5, '#3cc0b0'), (.74, '#a6ecd2'), (1, '#f4fff4')], scales=(30, .5), sheen=.55, inner=.4, gill_col='#ff7ab4',
         eye=dict(t=.115, v=.34, r=25, iris=('#ffe0ef', '#f0609c', '#7a1a4a')), gill=.22, mouth=dict(len=.055, slope=.1, lips='#ff9cc4'), tail=dict(type='none')),
    dict(id='askhajen', rita=askhaj, ped_x=270, top=136, bot=118, tm=.36, blunt=.95, ped=22, taper=.8, nose_off=-4, nose_cap=.8, nose_r=.03, seed=33,
         body=[(0, '#0b1020'), (.3, '#1c2744'), (.54, '#3a4c7a'), (.64, '#8fa4d0'), (.8, '#cfdaf2'), (1, '#eef3ff')], scales=(6, 0), sheen=.45,
         eye=dict(t=.098, v=.3, **INGET), gill=0, mouth=dict(len=.01, slope=0, drop=60, back=.08), tail=dict(type='none')),
    dict(id='sjokungen', rita=kung, ped_x=300, top=150, bot=138, tm=.4, blunt=.62, ped=42, hump=6, nose_off=10, seed=17,
         body=[(0, '#2a0e4e'), (.24, '#4e2088'), (.5, '#7c46c0'), (.76, '#b48ae6'), (1, '#ecdcff')], scales=(34, .62), sheen=.5, gill_col='#ff8ac0',
         eye=dict(t=.092, v=.38, r=22, iris=('#fff2b0', '#e8a81c', '#6a3a00')), gill=.205, mouth=dict(len=.07, slope=.05), pec=dict(t=.22, v=.35, size=130, ang=14, col=('#c98f1c', '#fff0a8'), op=(.96, .85), ray='rgba(110,60,0,.5)'), tail=dict(type='none')),
    dict(id='storsjoodjuret', rita=storsjo, ped_x=-290, top=80, bot=72, tm=.055, blunt=.6, ped=11, taper=.62, nose_off=4, nose_cap=.7, seed=2, vag=(46, 2.1, 0),
         body=[(0, '#16301e'), (.3, '#2e5c3a'), (.55, '#5c8f55'), (.78, '#a9c680'), (1, '#e6ecb4')], scales=(17, .55), sheen=.42,
         eye=dict(t=.037, v=.42, **INGET), gill=.082, gill_bow=.1, mouth=dict(len=.055, slope=.1), tail=dict(type='none')),
]


def svg_for(p, bredd=1200):
    p = dict(p); b = Builder(p); b.F = SagoFisk(p); b.F.body_path()
    bak, kropp, fram = p['rita'](b)
    p['extra_body'] = kropp; b.p = p
    if p.get('vag'): p['pat_flat'] = True
    defs, g, _ = b.build()
    pts = b.F.bbox_pts + b.extra_pts; m = 26
    x0, x1, y0, y1 = min(q[0] for q in pts) - m, max(q[0] for q in pts) + m, min(q[1] for q in pts) - m, max(q[1] for q in pts) + m
    w, h = x1 - x0, y1 - y0
    for a in ('x="-600" y="-600" width="2800" height="2000"', 'x="0" y="0" width="1600" height="900"'): defs = defs.replace(a, 'x="-900" y="-600" width="3100" height="2000"'); g = g.replace(a, 'x="-900" y="-600" width="3100" height="2000"')
    H = round(bredd * h / w)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.0f} {y0:.0f} {w:.0f} {h:.0f}" width="{bredd}" height="{H}"><defs>{defs}</defs><g opacity="{GENOM}">{bak}</g>{g}<g opacity="{GENOM}">{fram}</g></svg>', (bredd, H), [((x - x0) * bredd / w, (y - y0) * bredd / w) for x, y in (rygg(b, t / 100, 0) for t in range(101))]


NODE = '''const{chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch();for(const[f,ut,w,h]of JSON.parse(fs.readFileSync(0))){const s=await b.newPage({viewport:{width:w,height:h}});
await s.setContent('<style>*{margin:0}svg{display:block}</style>'+fs.readFileSync(f,'utf8'));await s.screenshot({path:ut,omitBackground:true});await s.close();}await b.close();})()'''

if __name__ == '__main__':
    import json
    vill = set(sys.argv[1:]); jobb = []; linjer = {}; rot = os.path.join(HAR, '..', '..', 'prototyp', 'img')
    for m in ('svg', 'png'): os.makedirs(os.path.join(HAR, m), exist_ok=True)
    os.makedirs(os.path.join(rot, 'saga'), exist_ok=True)
    for p in FISKAR:
        if vill and p['id'] not in vill: continue
        svg, (w, h), linje = svg_for(p); f = os.path.join(HAR, 'svg', p['id'] + '.svg'); open(f, 'w').write(svg); jobb.append([f, os.path.join(HAR, 'png', p['id'] + '.png'), w, h]); linjer[p['id']] = linje if p.get('tunt') else None
    subprocess.run(['node', '-e', NODE], input=json.dumps(jobb), text=True, check=True)
    for _, png, w, h in jobb:
        im = Image.open(png).convert('RGBA'); namn = os.path.basename(png)[:-4]
        if linjer[namn]:                  # det som sticker upp över ryggen får inte räknas som kropp, fast det ligger ovanpå fenan
            over = Image.new('L', im.size, 255); ImageDraw.Draw(over).polygon([(0, 0), (0, linjer[namn][-1][1]), *linjer[namn][::-1], (w, linjer[namn][0][1]), (w, 0)], fill=244)
            im.putalpha(ImageChops.darker(im.getchannel('A'), over))
        im.save(os.path.join(rot, 'saga', namn + '-stor.webp'), quality=86, method=4)
        im.resize((560, round(560 * h / w)), Image.LANCZOS).save(os.path.join(rot, 'saga', namn + '.webp'), quality=88, method=4)
        print(namn, w, h)
