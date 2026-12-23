"""Korallhavets tio sagofiskar. Kroppen är helt täckande och allt annat lite genomskinligt (fältet saga i former.py), för kampen i 3D
bygger den runda kroppen av det täckande och gör fenor av resten. python3 sagor.py skriver ut var ögonen hamnar i bilden (fältet oga i LISTA)."""
import former
from familjer import *
from omg8 import pk, slut_, lampa, nalar, fen, ihop
F = {}
def sag(d): d.update(saga=True, L=d.get('L', 800)); return d
cirkel = lambda x, y, r, f, extra='': f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{f}" {extra}/>'
def stig(p, c, w, o=1, extra=''): return f'<path d="M {P(p)}" stroke="{c}" stroke-width="{w:.1f}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="{o}" {extra}/>'
def rita_grenar(G, c):
    """förgreningar i tre lager: mörk kant, färgen och ett ljusstråk. G = [(punkter, bredd)]"""
    return ''.join(stig(p, morkare(c, .55), w + 4) for p, w in G) + ''.join(stig(p, c, w) for p, w in G) + ''.join(stig([(x - w * .16, y - w * .2) for x, y in p], ljusare(c, .5), max(1.2, w * .26), .75) for p, w in G)
def gren(b, x, y, a, l, w, R, djup=3, spret=34, G=None):
    """en korallgren som delar sig"""
    G = [] if G is None else G; p = [(x, y)]; bj = R.uniform(-22, 22)
    for i in range(6): d = math.radians(a + bj * i / 6); x += math.cos(d) * l / 6; y -= math.sin(d) * l / 6; p.append((x, y))
    G.append((p, w)); b.extra_pts.append((x, y - w))
    if djup > 0:
        for s in ((-1, 1) if R.random() < .72 else (-1, 0, 1)): gren(b, x, y, a + bj + s * spret * R.uniform(.7, 1.15), l * R.uniform(.62, .82), w * .72, R, djup - 1, spret, G)
        if djup > 1: gren(b, *p[3], a + R.choice((-1, 1)) * spret * 1.5, l * .5, w * .6, R, djup - 2, spret, G)
    return G
def rorsvamp(b, x, y, h, w, c, a=90):
    """en rörsvamp: ett rör med mörk öppning"""
    d = math.radians(a); x2, y2 = x + math.cos(d) * h, y - math.sin(d) * h; k = w / 2; b.extra_pts.append((x2, y2 - k)); return f'<path d="M {x-k*.7:.1f} {y:.1f} Q {(x+x2)/2-k*.7:.1f} {(y+y2)/2:.1f} {x2-k:.1f} {y2:.1f} L {x2+k:.1f} {y2:.1f} Q {(x+x2)/2+k*.7:.1f} {(y+y2)/2:.1f} {x+k*.7:.1f} {y:.1f} Z" fill="{lin(b, x-k, y, x+k, y, [(0, morkare(c, .4)), (.4, ljusare(c, .25)), (1, morkare(c, .3))])}" stroke="{morkare(c, .6)}" stroke-width="1.4"/><ellipse cx="{x2:.1f}" cy="{y2:.1f}" rx="{k:.1f}" ry="{k*.42:.1f}" fill="{ljusare(c, .35)}"/><ellipse cx="{x2:.1f}" cy="{y2+.5:.1f}" rx="{k*.68:.1f}" ry="{k*.27:.1f}" fill="{morkare(c, .7)}"/>'
def hjarnkorall(b, x, y, r, c, fro=1):
    R = random.Random(fro); s = f'<path d="M {x-r:.0f} {y+r*.25:.0f} A {r:.0f} {r*.95:.0f} 0 0 1 {x+r:.0f} {y+r*.25:.0f} Z" fill="{rad(b, x-r*.3, y-r*.5, r*1.4, [(0, ljusare(c, .45)), (.5, c), (1, morkare(c, .5))])}" stroke="{morkare(c, .6)}" stroke-width="1.5"/>'; b.extra_pts.append((x, y - r))
    for i in range(4):
        q = [(x + math.cos(u) * r * (.24 + .2 * i) + R.uniform(-3, 3), y + r * .1 - math.sin(u) * r * (.2 + .19 * i) + R.uniform(-3, 3)) for u in np.linspace(.25, math.pi - .25, 5 + 3 * i)]; s += f'<path d="M {q[0][0]:.0f} {q[0][1]:.0f} {catmull(q)}" stroke="{morkare(c, .5)}" stroke-width="3.4" fill="none" opacity=".6" stroke-linecap="round"/>'
    return s
def anemon(b, x, y, r, c, R):
    s = ''
    for i in range(19): a = lerp(168, 12, i / 18) + R.uniform(-5, 5); l = r * R.uniform(.8, 1.15); bj = R.uniform(-40, 40); s += spro(b, x + math.cos(math.radians(a)) * r * .3, y, a, l, r * .17, morkare(c, .25), ljusare(c, .35), bj, .18); e = slut_(x + math.cos(math.radians(a)) * r * .3, y, a, l, bj); s += cirkel(*e, r * .075, ljusare(c, .75))
    return s
def sjostjarna(b, x, y, r, c, vrid=0):
    p = [(x + math.cos(math.radians(vrid + 36 * i)) * r * (1 if i % 2 == 0 else .42), y - math.sin(math.radians(vrid + 36 * i)) * r * (1 if i % 2 == 0 else .42)) for i in range(10)]; q = p + p[:1]; d = f'M {(p[-1][0]+p[0][0])/2:.1f} {(p[-1][1]+p[0][1])/2:.1f} ' + ''.join(f'Q {q[i][0]:.1f} {q[i][1]:.1f} {(q[i][0]+q[(i+1)%10][0])/2:.1f} {(q[i][1]+q[(i+1)%10][1])/2:.1f} ' for i in range(10))
    return f'<path d="{d}Z" fill="{rad(b, x-r*.2, y-r*.25, r*1.1, [(0, ljusare(c, .4)), (.6, c), (1, morkare(c, .4))])}" stroke="{morkare(c, .55)}" stroke-width="1.6" stroke-linejoin="round"/>' + ''.join(cirkel(x + math.cos(math.radians(vrid + 72 * i)) * r * k, y - math.sin(math.radians(vrid + 72 * i)) * r * k, r * .055, ljusare(c, .75), 'opacity=".9"') for i in range(5) for k in (.2, .4, .6))
def solfjader(b, x, y, a, vid, r, c, R, n=7):
    """en havssolfjäder: ett fint nät av grenar i ett plan"""
    b.extra_pts += [(x + math.cos(math.radians(a + v)) * r, y - math.sin(math.radians(a + v)) * r) for v in (-vid, -vid / 2, 0, vid / 2, vid)]
    K = [(x + math.cos(math.radians(u)) * r * q, y - math.sin(math.radians(u)) * r * q) for u, q in ((a - vid + 2 * vid * i / 22, .93 + .07 * math.sin(i * 1.9)) for i in range(23))]; s = f'<path d="M {x:.0f} {y:.0f} L {K[0][0]:.0f} {K[0][1]:.0f} {catmull(K)} Z" fill="{rad(b, x, y, r, [(0, morkare(c, .2), .95), (.6, c, .7), (1, ljusare(c, .3), .5)])}" stroke="{ljusare(c, .2)}" stroke-width="3" stroke-linejoin="round"/>'; G = []
    for i in range(n):
        u = lerp(-vid, vid, (i + .5) / n); p = [(x + math.cos(math.radians(a + u * (.55 + .45 * q) + 3 * math.sin(q * 5 + i))) * r * .94 * q, y - math.sin(math.radians(a + u * (.55 + .45 * q) + 3 * math.sin(q * 5 + i))) * r * .94 * q) for q in np.linspace(0, 1, 12)]; G.append((p, r * .03))
        for k in range(3, 11):
            for sg in (-1, 1): d = math.radians(a + u + sg * 42); l = r * .13 * R.uniform(.8, 1.2); G.append(([p[k], (p[k][0] + math.cos(d) * l * .6, p[k][1] - math.sin(d) * l * .6), (p[k][0] + math.cos(d - sg * .3) * l, p[k][1] - math.sin(d - sg * .3) * l)], r * .012))
    return s + ''.join(stig(p, morkare(c, .5), w, .85) for p, w in G) + ''.join(stig([(q[0] - 1, q[1] - 1) for q in p], ljusare(c, .45), max(1, w * .35), .7) for p, w in G)
def parla(b, x, y, r, c='#fff4f4'): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{rad(b, x-r*.3, y-r*.35, r*1.35, [(0, "#ffffff"), (.4, c), (.75, mix(c, "#b8a0c8", .5)), (1, "#8a7898")])}" stroke="rgba(90,70,110,.45)" stroke-width="1"/><circle cx="{x-r*.32:.1f}" cy="{y-r*.38:.1f}" r="{r*.24:.1f}" fill="#fff"/>'
def girland(b, A, B_, djup, n, r, c='#fff4f4'):
    s = ''
    for i in range(n): u = i / (n - 1); s += parla(b, lerp(A[0], B_[0], u), lerp(A[1], B_[1], u) + djup * 4 * u * (1 - u), r * (.8 + .4 * math.sin(math.pi * u)), c)
    return s
def snacka(b, x, y, a, vid, r, c1, c2, n=9, op=1):
    """ett kammusselskal som fena: räfflor från fästet ut till en vågig kant"""
    s = ''; V = [math.radians(a - vid + 2 * vid * i / n) for i in range(n + 1)]; b.extra_pts += [(x + math.cos(v) * r * 1.05, y - math.sin(v) * r * 1.05) for v in V]
    for i in range(n):
        v0, v1 = V[i], V[i + 1]; vm = (v0 + v1) / 2; A, B_, M = [(x + math.cos(v) * r * k, y - math.sin(v) * r * k) for v, k in ((v0, .95), (v1, .95), (vm, 1.12))]; s += f'<path d="M {x:.1f} {y:.1f} L {A[0]:.1f} {A[1]:.1f} Q {M[0]:.1f} {M[1]:.1f} {B_[0]:.1f} {B_[1]:.1f} Z" fill="{rad(b, x, y, r*1.05, [(0, morkare(c1, .12), op), (.35, c1, op), (.6, mix(c1, c2, .5), op), (.8, c2, op), (1, ljusare(c2, .5), op)])}" stroke="{morkare(c1, .35)}" stroke-width="1.8" stroke-linejoin="round"/>' + stig([(x + math.cos(vm) * r * .15, y - math.sin(vm) * r * .15), (x + math.cos(vm) * r * .97, y - math.sin(vm) * r * .97)], '#ffffff', r * .035, .5)
    return s + ''.join(f'<path d="M {x+math.cos(V[0])*r*k:.1f} {y-math.sin(V[0])*r*k:.1f} A {r*k:.1f} {r*k:.1f} 0 0 0 {x+math.cos(V[-1])*r*k:.1f} {y-math.sin(V[-1])*r*k:.1f}" stroke="{morkare(c2, .2)}" stroke-width="2" fill="none" opacity=".4"/>' for k in (.45, .65, .82))
def lagan(b, x, y, a, l, w, c, boj=40, kant='#fff4c8'):
    """en böjd låga eller manlock"""
    n = 14; v, h, m = [], [], []; px, py = x, y
    for i in range(n + 1): u = i / n; d = math.radians(a + boj * math.sin(u * 2.6)); k = w / 2 * math.sin(math.pi * min(1, .28 + u * .72)) ** .8 if i < n else 0; nx, ny = math.sin(d), math.cos(d); v.append((px - nx * k, py - ny * k)); h.append((px + nx * k, py + ny * k)); m.append((px, py)); px += math.cos(d) * l / n; py -= math.sin(d) * l / n
    b.extra_pts += v; return f'<path d="M {P(v + h[::-1])} Z" fill="{lin(b, x, y, *v[-1], [(0, c[0]), (.55, c[1]), (1, c[2])])}" stroke="{morkare(c[0], .4)}" stroke-width="1.5" stroke-linejoin="round"/>' + stig(m[1:-2], kant, 2.4, .7)
def arm(b, x, y, v, l, w, c, sug='#f8d8e0', sida=1, n=60, ringar=None, op=1):
    """en bläckfiskarm med sugkoppar. v = riktningen i grader vid jämna steg längs armen"""
    A = np.interp(np.linspace(0, 1, n + 1), np.linspace(0, 1, len(v)), v); hog, lag, mitt = [], [], []; px, py = x, y; S = ''
    for i in range(n + 1):
        u = i / n; d = math.radians(A[i]); k = w / 2 * (1 - u) ** .8 + (2.2 if sug else .9); nx, ny = math.sin(d) * sida, math.cos(d) * sida; hog.append((px - nx * k, py - ny * k)); lag.append((px + nx * k, py + ny * k)); mitt.append((px - nx * k * .35, py - ny * k * .35))
        if sug and i % 3 == 1 and i < n - 2: q = k * .52; S += cirkel(px + nx * k * .72, py + ny * k * .72, q, sug, f'stroke="{morkare(c[0], .3)}" stroke-width="1.5"') + cirkel(px + nx * k * .72, py + ny * k * .72, q * .45, morkare(c[1], .35))
        if ringar and i % 8 == 4 and i < n * .8: S += cirkel(px - nx * k * .3, py - ny * k * .3, k * .34, 'none', f'stroke="{ringar}" stroke-width="{k*.13:.1f}"') + cirkel(px - nx * k * .3, py - ny * k * .3, k * .5, 'none', f'stroke="{ringar}" stroke-width="{k*.16:.1f}" opacity=".35" filter="url(#b4)"')
        px += math.cos(d) * l / n; py -= math.sin(d) * l / n
    b.extra_pts += hog + lag; return f'<path d="M {P(hog + lag[::-1])} Z" fill="{lin(b, x, y, *hog[-1], [(0, c[0]), (.6, c[1]), (1, c[2])])}" stroke="{morkare(c[0], .55 if sug else .1)}" stroke-width="{2 if sug else .8}" stroke-linejoin="round" opacity="{op}"/>' + stig(mitt[:-3], ljusare(c[1], .5), w * .13, .4, 'filter="url(#b1)"') + S
def segel(b, x, y, bred, hog, c, R, lut=0, boj=.14, hal=2, marke=None):
    """ett trasigt segel mellan två rår. (x, y) = övre rån mitt"""
    k = bred / 2; T0, T1, B1, B0 = (x - k * .86 + lut, y), (x + k * .86 + lut, y), (x + k, y + hog), (x - k, y + hog); n = 15; ned = [(lerp(B1[0], B0[0], i / n), B1[1] + R.uniform(-hog * .2, hog * .1) * (1 if i % n else 0) + math.sin(i / n * math.pi) * hog * .1) for i in range(n + 1)]; b.extra_pts += [T0, T1] + ned
    s = f'<path d="M {T0[0]:.0f} {T0[1]:.0f} Q {x+lut:.0f} {y+hog*.07:.0f} {T1[0]:.0f} {T1[1]:.0f} Q {(T1[0]+B1[0])/2-k*boj*2:.0f} {y+hog*.5:.0f} {ned[0][0]:.0f} {ned[0][1]:.0f} L {P(ned)} Q {(T0[0]+B0[0])/2-k*boj*2:.0f} {y+hog*.5:.0f} {T0[0]:.0f} {T0[1]:.0f} Z" fill="{lin(b, x-k, y, x+k, y+hog, [(0, morkare(c, .25), .9), (.4, ljusare(c, .25), .92), (.75, c, .85), (1, morkare(c, .3), .8)])}" stroke="{morkare(c, .5)}" stroke-width="1.6"/>'
    s += ''.join(stig([(lerp(T0[0], T1[0], u) - k * boj * 2 * math.sin(q * math.pi) * (.9 if u else 1), y + hog * q * .93) for q in np.linspace(.02, 1, 7)], morkare(c, .45), 1.8, .5) for u in (.2, .4, .6, .8)) + (marke(x - k * .14 + lut * .5, y + hog * .5, min(k, hog) * .5) if marke else '')
    for _ in range(hal): hx, hy, r = x + R.uniform(-.55, .4) * k, y + R.uniform(.62, .86) * hog, R.uniform(.05, .1) * k; s += f'<path d="M {hx-r:.0f} {hy:.0f} L {hx-r*.2:.0f} {hy-r*1.1:.0f} L {hx+r:.0f} {hy-r*.2:.0f} L {hx+r*.3:.0f} {hy+r:.0f} Z" fill="#12302e" opacity=".55"/>'
    return s

# ---- 1. Korallkungen: ett helt rev växer på hans rygg ----
def _kung_bak(b):
    R = random.Random(11); L = b.F.L; s = solfjader(b, *b.F.pos(1.0, 0), 180, 58, .27 * L, '#e8407a', R, 9) + solfjader(b, *b.F.pos(.66, .82), 236, 34, .2 * L, '#f0803a', R, 6)
    for t, a, l, w, c in ((.245, 74, .1, 22, '#ff5a6a'), (.3, 96, .11, 24, '#ff8a3a'), (.2, 58, .085, 19, '#ffb84a')): s += rita_grenar(gren(b, *b.F.pos(t, -.86), a, l * L, w, R, 3), c)      # kronan
    for t, h, w, c, a in ((.46, .1, 26, '#a85ae8', 98), (.485, .14, 30, '#8a4ae0', 92), (.515, .09, 24, '#b87af0', 86), (.72, .075, 20, '#3ac8b8', 104), (.745, .1, 22, '#2ab0a8', 96)): x, y = b.F.pos(t, -.85); s += rorsvamp(b, x, y + 8, h * L, w, c, a)
    s += rita_grenar(gren(b, *b.F.pos(.84, -.8), 112, .07 * L, 15, R, 2), '#ff5a8a') + rita_grenar(gren(b, *b.F.pos(.64, -.84), 100, .08 * L, 17, R, 2), '#ffd04a'); x, y = b.F.pos(.4, -.9); return s + hjarnkorall(b, x, y + 4, .058 * L, '#5ac87a', 3) + anemon(b, *b.F.pos(.575, -.88), .062 * L, '#e86ac8', R)
def _kung_fram(b):
    R = random.Random(5); L = b.F.L; s = solfjader(b, *b.F.pos(.31, .25), 196, 40, .19 * L, '#ff7a4a', R, 6)
    for t, v, r, c, vr in ((.52, .2, .04, '#ffb03a', 20), (.7, -.15, .03, '#4ac8e8', 50), (.44, .62, .028, '#ff6a9a', 5)): s += sjostjarna(b, *b.F.pos(t, v), r * L, c, vr)
    x, y = b.F.pos(.585, -1.22); s += f'<g transform="translate({x:.0f} {y:.0f}) scale(.62) rotate(-8)"><path d="M 34 0 C 26 -18, -8 -22, -26 -6 L -44 -16 Q -38 0 -44 15 L -26 6 C -8 20, 26 17, 34 0 Z" fill="#ff7a1c" stroke="#5a2408" stroke-width="2"/><path d="M 14 -14 Q 8 0 14 14 L 5 16 Q 0 0 5 -17 Z M -12 -14 Q -16 0 -12 12 L -20 9 Q -23 0 -20 -10 Z" fill="#fff" stroke="#3a1a08" stroke-width="1.6"/><circle cx="24" cy="-4" r="4.4" fill="#fff"/><circle cx="25" cy="-4" r="2.7" fill="#101010"/></g>'; b.extra_pts.append((x, y - 20))      # en liten clownfisk som bor där
    return s
F['ko_korallkungen'] = sag(froken('#c8285a', '#ff7a6a', .235, L=740, nos=.55, farg=[(0, '#8a1450'), (.3, '#d82a62'), (.6, '#ff6a5a'), (.85, '#ffb070'), (1, '#ffe0a8')], glans=.42, lager=[fjall(.044, .7, ljus='#ffe8b8'), prickar(.05, .0095, '#4ae8e0', (.3, .98), (-.9, .8), .9, mjuk=2, kant=('#1c4a8a', .003), vari=.5), slingor(.032, '#ffd86a', .3, .85, t=(.0, .25), fro=4), linje([(.25, -.9), (.285, 0), (.24, .9)], .009, '#4ae8e0', .85, 4)], rygg=[], under=[], stjart=None, brost=None, buken=[], bak=_kung_bak, fram=_kung_fram, oga=(.13, -.2, .046, ('#fff4a8', '#f0a01c', '#5a1c08')), gall=.25, mun=dict(l=.075, lut=.18, lapp=('#ff9a6a', .012))))

# ---- 2. Pärldrottningen: pärlemor, musselskal och pärlband ----
def _drott_bak(b):
    L = b.F.L; x, y = b.F.pos(1, 0); s = snacka(b, x + 6, y - 8, 150, 26, .3 * L, '#f0a8c8', '#c8f0e8', 6) + snacka(b, x + 6, y + 8, 210, 26, .3 * L, '#f0a8c8', '#c8f0e8', 6) + snacka(b, x + 14, y, 180, 17, .21 * L, '#c8a8f0', '#fff0f8', 5)
    for t, r, a in ((.76, .1, 112), (.66, .125, 108), (.55, .15, 104), (.43, .165, 100), (.32, .15, 94)): s += snacka(b, *b.F.pos(t, -.8), a, 40, r * L, '#d8a8e8', '#d8fff4', 7)
    for t, r in ((.74, .1), (.64, .115)): s += snacka(b, *b.F.pos(t, .8), 256, 36, r * L, '#f0a8c8', '#d8fff4', 6)
    for i, (t, h) in enumerate(((.105, .035), (.135, .06), (.17, .085), (.205, .062), (.235, .04))): x, y = b.F.pos(t, -.92); a = 78 + i * 9; s += stig([(x, y + 6), slut_(x, y, a, h * L, 0)], '#e8c868', 7) + parla(b, *slut_(x, y, a, h * L, 0), (.012 + h * .1) * L, '#ffe8f0')      # diademet
    return s
def _drott_fram(b):
    L = b.F.L; p = b.F.pos; s = girland(b, p(.27, -.72), p(.5, -.55), .1 * L, 19, 8.5) + girland(b, p(.5, -.55), p(.72, -.35), .085 * L, 16, 7.5) + girland(b, p(.72, -.35), p(.93, -.1), .06 * L, 14, 6)
    s += ''.join(parla(b, *p(t, v), r * L, '#ffd8e8') for t, v, r in ((.27, -.72, .019), (.5, -.55, .018), (.72, -.35, .015))) + snacka(b, *p(.3, .32), 196, 38, .17 * L, '#f0a8c8', '#e8fff8', 7) + snacka(b, *p(.4, .86), 246, 32, .11 * L, '#c8a8f0', '#e8fff8', 5)
    return s + girland(b, p(.245, .1), p(.22, .95), 6, 9, 6) + ''.join(f'<path d="M {x:.0f} {y-r:.0f} Q {x:.0f} {y:.0f} {x+r:.0f} {y:.0f} Q {x:.0f} {y:.0f} {x:.0f} {y+r:.0f} Q {x:.0f} {y:.0f} {x-r:.0f} {y:.0f} Q {x:.0f} {y:.0f} {x:.0f} {y-r:.0f} Z" fill="#fff"/>' for (x, y), r in ((p(.4, .35), 15), (p(.6, .3), 13), (p(.8, -.2), 11), (p(.55, -.75), 12), (p(.34, .6), 10)))
F['ko_parldrottningen'] = sag(dict(L=800, nos=.6, topp=[(0, .0), (.05, .068), (.15, .125), (.3, .162), (.46, .155), (.68, .098), (.88, .048), (1, .042)], buk=[(0, .034), (.05, .07), (.16, .115), (.33, .142), (.5, .13), (.7, .082), (.88, .045), (1, .042)], farg=[(0, '#c8a8e0'), (.3, '#f0d0e8'), (.55, '#fff4f4'), (.8, '#d8f4ec'), (1, '#f8e8d0')], glans=.62, morkkant=.36, bukskugga=.1, lager=[moln(.16, '#8ae8d8', .15, .5, fro=2), moln(.15, '#f8a0c8', .2, .5, fro=5), moln(.13, '#a8b0ff', .3, .5, fro=8), moln(.12, '#ffe8a0', .4, .5, fro=9), fjall(.042, .75, ljus='#ffffff', mork='#7a5a98')], bak=_drott_bak, fram=_drott_fram, stjart=None, brost=None, buken=[], oga=(.125, -.2, .044, ('#e8d8ff', '#9a6ad8', '#2a1448')), gall=.24, mun=dict(l=.05, lut=.12, lapp=('#f07aa0', .011))))

# ---- 3. Spökskutan: Den flygande holländaren som fisk ----
def _fiskskalle(x, y, r): return f'<g fill="none" stroke="#12302e" stroke-width="{r*.13:.1f}" stroke-linecap="round" opacity=".8"><path d="M {x-r*.95:.0f} {y+r*.75:.0f} L {x+r*.95:.0f} {y-r*.35:.0f} M {x+r*.95:.0f} {y+r*.75:.0f} L {x-r*.95:.0f} {y-r*.35:.0f}"/></g><path d="M {x-r*.62:.0f} {y-r*.05:.0f} Q {x-r*.6:.0f} {y-r*.85:.0f} {x:.0f} {y-r*.85:.0f} Q {x+r*.6:.0f} {y-r*.85:.0f} {x+r*.62:.0f} {y-r*.05:.0f} Q {x+r*.3:.0f} {y+r*.2:.0f} {x+r*.26:.0f} {y+r*.5:.0f} L {x-r*.26:.0f} {y+r*.5:.0f} Q {x-r*.3:.0f} {y+r*.2:.0f} {x-r*.62:.0f} {y-r*.05:.0f} Z" fill="#12302e" opacity=".85"/><circle cx="{x-r*.25:.0f}" cy="{y-r*.22:.0f}" r="{r*.17:.0f}" fill="#a8f8d0"/><circle cx="{x+r*.25:.0f}" cy="{y-r*.22:.0f}" r="{r*.17:.0f}" fill="#a8f8d0"/>'
def _skuta_bak(b):
    R = random.Random(3); L = b.F.L; p = b.F.pos; gx, gy = p(.5, 0); b.extra_pts += [(gx, gy + .27 * L)]; s = f'<ellipse cx="{gx:.0f}" cy="{gy:.0f}" rx="{.66*L:.0f}" ry="{.3*L:.0f}" fill="url(#spok)"/>'; b.defs.append('<radialGradient id="spok"><stop offset="0" stop-color="#5affc0" stop-opacity=".75"/><stop offset=".55" stop-color="#5affc0" stop-opacity=".42"/><stop offset="1" stop-color="#5affc0" stop-opacity="0"/></radialGradient>')
    x, y = NOSE + 6, CY - .03 * L; s += spro(b, x - 30, y, 16, .25 * L, 22, '#3a4a40', '#8aa890', 0, .35) + ''.join(stig([slut_(x - 30, y, 16, q * L, 0), p(t, -.95)], '#8ab8a0', 2.2, .8) for q, t in ((.24, .3), (.17, .2)))      # bogsprötet
    M = ((.32, .37, .2), (.55, .43, .24), (.78, .3, .17))
    for i, (t, h, br) in enumerate(M):      # masterna med råsegel
        x, y = p(t, -.8); s += f'<path d="M {x-7:.0f} {y+10:.0f} L {x-3.5:.0f} {y-h*L:.0f} L {x+3.5:.0f} {y-h*L:.0f} L {x+7:.0f} {y+10:.0f} Z" fill="{lin(b, x-7, 0, x+7, 0, [(0, "#1c2a26"), (.4, "#6a8a78"), (1, "#24342e")])}"/>'; b.extra_pts.append((x, y - h * L - 26))
        for k, (u0, hs, q) in enumerate(((.52, .38, 1.0), (.95, .36, .76))): yy = y - h * L * u0; s += segel(b, x, yy, br * L * q, h * L * hs, '#7ad0b0', R, marke=_fiskskalle if (i, k) == (1, 0) else None) + stig([(x - br * L * q * .5, yy), (x + br * L * q * .5, yy)], '#2a3c34', 8) + stig([(x - br * L * q * .5, yy - 2), (x + br * L * q * .5, yy - 2)], '#8ab8a0', 2, .7)
        s += f'<path d="M {x:.0f} {y-h*L:.0f} q -22 -12 -40 -2 q -16 8 -32 -2 l 6 16 q 14 8 28 0 q 18 -8 38 6 Z" fill="#1c3a34" stroke="#5affc0" stroke-width="1.4" opacity=".95"/>'
    for t0, t1, h in ((.32, .55, .4), (.55, .78, .4), (.78, 1.02, .28)): s += stig([(p(t0, 0)[0], p(t0, -.8)[1] - h * .86 * L), p(t1, -.85)], '#8ab8a0', 1.8, .65)
    x, y = p(1, 0); s += f'<path d="M {x+20:.0f} {y-30:.0f} L {x-.19*L:.0f} {y-.17*L:.0f} Q {x-.12*L:.0f} {y-.08*L:.0f} {x-.2*L:.0f} {y-.05*L:.0f} L {x-.13*L:.0f} {y:.0f} L {x-.21*L:.0f} {y+.06*L:.0f} Q {x-.12*L:.0f} {y+.08*L:.0f} {x-.17*L:.0f} {y+.17*L:.0f} L {x+20:.0f} {y+30:.0f} Z" fill="{lin(b, x, y, x-.2*L, y, [(0, "#2a4a42"), (.5, "#5aa890"), (1, "#a8f0d0", .8)])}" stroke="#1c3a34" stroke-width="2"/>' + ''.join(stig([(x + 10, y + q * 20), (x - .15 * L, y + q * .11 * L)], '#1c3a34', 3, .7) for q in (-1, -.5, 0, .5, 1)); b.extra_pts += [(x - .21 * L, y - .18 * L), (x - .21 * L, y + .18 * L)]
    return s
def _skuta_kropp(b):
    """bordläggningen, spikarna och hålen"""
    R = random.Random(9); F = b.F; s = ''; V = np.linspace(-.78, .82, 8)
    for i, v in enumerate(V):
        q = [F.pos(t, v * (1 - .12 * t)) for t in np.linspace(.2, 1, 26)]; s += stig(q, '#0c1c1a', 4.5, .8) + stig([(x, y + 4) for x, y in q], '#b8e8d0', 1.8, .3)
        if i < 7:
            for k in range(4): t = R.uniform(.28, .95); A, B_ = F.pos(t, v), F.pos(t, V[i + 1]); s += stig([A, B_], '#0c1c1a', 3, .7) + ''.join(cirkel(A[0] + dx, lerp(A[1], B_[1], u), 2.4, '#0c1c1a', 'opacity=".8"') for dx in (-7, 7) for u in (.3, .7))
    x, y = F.pos(.5, .45); return s + f'<path d="M {x-46:.0f} {y-6:.0f} L {x-20:.0f} {y-22:.0f} L {x+4:.0f} {y-14:.0f} L {x+34:.0f} {y-24:.0f} L {x+48:.0f} {y+2:.0f} L {x+22:.0f} {y+20:.0f} L {x-6:.0f} {y+12:.0f} L {x-34:.0f} {y+20:.0f} Z" fill="#081412" stroke="#5a8a78" stroke-width="3"/>' + stig([(x - 30, y + 2), (x + 34, y + 2)], '#8af8d0', 8, .5, 'filter="url(#b8)"')
def _skuta_fram(b):
    L = b.F.L; s = ''
    for t in (.34, .43, .52, .61, .7, .79): x, y = b.F.pos(t, -.18); r = (.024 - .008 * (t - .34)) * L; s += cirkel(x, y, r * 3, rad(b, x, y, r * 3, [(0, '#8affc8', .75), (.4, '#5affb0', .3), (1, '#5affb0', 0)])) + cirkel(x, y, r * 1.25, '#4a5a48', 'stroke="#101c18" stroke-width="2"') + cirkel(x, y, r * .92, rad(b, x - r * .2, y - r * .2, r, [(0, '#f4fff0'), (.5, '#a8ffd0'), (1, '#3ad89a')])) + stig([(x - r * .9, y), (x + r * .9, y)], '#2a4038', 3) + stig([(x, y - r * .9), (x, y + r * .9)], '#2a4038', 3)
    x, y = b.F.pos(.3, .62); k = .1 * L; s += f'<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#101c1a" stroke-width="16"><path d="M {x:.0f} {y:.0f} L {x-k*.35:.0f} {y+k*1.5:.0f} M {x-k*1.15:.0f} {y+k*.8:.0f} Q {x-k*.95:.0f} {y+k*1.7:.0f} {x-k*.35:.0f} {y+k*1.5:.0f} Q {x+k*.35:.0f} {y+k*1.75:.0f} {x+k*.62:.0f} {y+k*1.05:.0f} M {x-k*.42:.0f} {y+k*.2:.0f} L {x+k*.28:.0f} {y+k*.36:.0f}"/></g><g stroke="#6a8a80" stroke-width="9"><path d="M {x:.0f} {y:.0f} L {x-k*.35:.0f} {y+k*1.5:.0f} M {x-k*1.15:.0f} {y+k*.8:.0f} Q {x-k*.95:.0f} {y+k*1.7:.0f} {x-k*.35:.0f} {y+k*1.5:.0f} Q {x+k*.35:.0f} {y+k*1.75:.0f} {x+k*.62:.0f} {y+k*1.05:.0f} M {x-k*.42:.0f} {y+k*.2:.0f} L {x+k*.28:.0f} {y+k*.36:.0f}"/></g></g>' + cirkel(x + 2, y - 8, 13, 'none', 'stroke="#101c1a" stroke-width="10"') + cirkel(x + 2, y - 8, 13, 'none', 'stroke="#8ab0a0" stroke-width="5"'); b.extra_pts += [(x - k * 1.3, y + k * 1.8), (x + k * .7, y + k * 1.8)]      # ankaret som bröstfena
    for i, (t, l) in enumerate(((.42, .1), (.47, .15), (.58, .12), (.66, .16), (.76, .1), (.86, .12))): s += spro(b, *b.F.pos(t, .82), 262 - i % 3 * 8, l * L, 11, '#1c4a38', '#5ac890', 30 if i % 2 else -34, .5)      # sjögräs under kölen
    x, y = b.F.pos(.03, .4); return s + nalar([(x + 14 - i * 12, y + 2 + i * 2.6) for i in range(9)], 20, farg='#d8ffe8', w=.2) + lampa(b, *slut_(NOSE - 24, CY - .03 * L, 16, .235 * L, 0), 11, '#8affb8')
F['ko_spokskutan'] = sag(dict(L=780, nos=.75, topp=[(0, .015), (.05, .075), (.15, .115), (.3, .128), (.55, .115), (.8, .085), (1, .062)], buk=[(0, .045), (.05, .085), (.16, .128), (.34, .15), (.58, .128), (.8, .078), (1, .058)], farg=[(0, '#22403a'), (.35, '#3a6a5e'), (.7, '#4a7a68'), (1, '#6aa088')], glans=.3, morkkant=.55, lager=[moln(.09, '#16302a', .4, .5), moln(.05, '#8ad8b0', .7, .4), yta(lambda T, V, d: .5 + .5 * np.sin(V * 60 + 3 * np.sin(T * 24) + 2 * np.sin(T * 60)), '#16302a', .16)], egna=_skuta_kropp, bak=_skuta_bak, fram=_skuta_fram, stjart=None, brost=None, buken=[], oga=(.115, -.2, .04, ('#ffffff', '#8affc0', '#0a5a3a'), .42, 1, '#5affb0'), gall=.2, gallstyrka=.7, mun=dict(l=.14, lut=.3, w=6, ned=.01)))

# ---- 4. Jadedraken: drakkungen som bor på havets botten ----
GULD3 = ('#c8780c', '#f8c838', '#fff4b0')
def _jade_bak(b):
    F_ = b.F; L = F_.L; s = ''; R = random.Random(2)
    for i in range(30):      # manen längs ryggen
        t = .13 + .83 * i / 29; h = (.115 if i < 5 else .07 + .018 * math.sin(i * 1.1)) * (1 - .35 * max(0, t - .7) / .3); g, n = F_.ram(t); a = math.degrees(math.atan2(-(-n[1] * .75 + g[1]), -n[0] * .75 + g[0])); s += lagan(b, *F_.pos(t, -.7), a, h * L, .042 * L, GULD3, 26)
    g, _ = F_.ram(1); a = math.degrees(math.atan2(-g[1], g[0])); x, y = F_.pos(1, 0)
    for da, l in ((62, .15), (-62, .15), (36, .21), (-36, .21), (12, .25), (-12, .24)): s += lagan(b, x - g[0] * 10, y - g[1] * 10, a + da, l * L, .06 * L, GULD3, -18 if da > 0 else 18)
    for t, v in ((.07, -.8), (.1, -.75)):      # hornen
        x, y = F_.pos(t, v); G = []; p = [(x, y)]; ax = 118 if t < .08 else 128
        for i in range(8): d = math.radians(ax + 6 * i); x += math.cos(d) * .019 * L; y -= math.sin(d) * .019 * L; p.append((x, y))
        G += [(p, 13), ([p[3], (p[3][0] + 14, p[3][1] - 22), (p[3][0] + 18, p[3][1] - 42)], 9), ([p[5], (p[5][0] + 8, p[5][1] - 20), (p[5][0] + 8, p[5][1] - 36)], 8)]; b.extra_pts += [(p[-1][0], p[-1][1] - 30)]; s += rita_grenar(G, '#e8b83a')
    return s
def _jade_klo(b, t, a):
    """ett litet framben med gyllene klor"""
    x, y = b.F.pos(t, .55); L = b.F.L; s = ''; k = slut_(x, y, a, .075 * L, 0); f = slut_(*k, a - 62, .055 * L, 0)
    for q in (-46, -16, 14, 44): s += spro(b, *f, a - 62 + q, .042 * L, 11, '#f8c838', '#fff8d8', 40 if q > 0 else -10, .7)
    return stig([(x, y), k, f], '#0a4a44', .05 * L) + s + stig([(x, y), k, f], '#2ab898', .04 * L) + stig([(x - 5, y - 4), (k[0] - 5, k[1] - 5), (f[0] - 3, f[1] - 5)], '#a8ffe0', .009 * L, .7) + ''.join(lagan(b, *k, a + 60 + i * 24, .055 * L, .026 * L, GULD3, 20) for i in range(3))
def _jade_fram(b):
    F_ = b.F; L = F_.L; x, y = NOSE, F_.cap_cy; s = _jade_klo(b, .235, 250) + _jade_klo(b, .56, 262)
    s += f'<path d="M {x+.022*L:.0f} {y+.004*L:.0f} Q {x-.05*L:.0f} {y+.022*L:.0f} {x-.115*L:.0f} {y+.004*L:.0f}" stroke="#04302c" stroke-width="7" fill="none" stroke-linecap="round"/>' + nalar([(x + .012 * L - i * .0135 * L, y + .008 * L + math.sin(i / 8 * 3) * .009 * L) for i in range(9)], .028 * L, w=.2)
    s += lagan(b, x - .115 * L, y - .005 * L, 214, .11 * L, .05 * L, GULD3, 30) + lagan(b, x - .12 * L, y - .02 * L, 190, .12 * L, .05 * L, GULD3, 26) + lagan(b, x - .1 * L, y + .02 * L, 240, .09 * L, .042 * L, GULD3, 30)      # kindskägget
    s += lagan(b, x - .045 * L, y - .052 * L, 158, .075 * L, .026 * L, GULD3, -26) + f'<ellipse cx="{x+.008*L:.0f}" cy="{y-.012*L:.0f}" rx="8" ry="5" fill="#04302c" opacity=".85"/>'
    for a, l, bj in ((34, .3, -150), (-8, .27, -120)): s += spro(b, x + .012 * L, y - .002 * L, a, l * L, 10, '#e8a81c', '#fff4b0', bj, .4)      # morrhåren
    for i in range(6): s += spro(b, x - .02 * L - i * .012 * L, y + .036 * L, 262 - i * 5, (.075 - .005 * i) * L, 8, '#e8a81c', '#fff4b0', -24, .5)
    px, py = x + .135 * L, y + .085 * L; r = .037 * L; return s + lampa(b, px, py, r * .8, '#a8f4ff') + f'<circle cx="{px:.0f}" cy="{py:.0f}" r="{r:.0f}" fill="{rad(b, px-r*.3, py-r*.35, r*1.4, [(0, "#ffffff"), (.35, "#d8fff8"), (.65, "#a8c8ff"), (1, "#c89af0")])}" stroke="#fff" stroke-width="2"/><ellipse cx="{px-r*.35:.0f}" cy="{py-r*.4:.0f}" rx="{r*.26:.0f}" ry="{r*.18:.0f}" fill="#fff"/>'      # drakpärlan
F['ko_jadedraken'] = sag(dict(L=860, linje=[(0, .03), (.08, .05), (.18, .055), (.3, -.01), (.42, -.09), (.54, -.1), (.65, -.03), (.75, .06), (.85, .09), (.95, .05), (1.04, -.02)], radie=[(0, .03, .03), (.03, .05, .042), (.07, .062, .05), (.12, .056, .05), (.2, .056, .056), (.45, .058, .06), (.7, .046, .048), (.88, .03, .031), (1, .016, .016)], nos=.6, nose_cap=.8, farg=[(0, '#0a5a54'), (.35, '#1ca88a'), (.62, '#5ae0b0'), (.78, '#f8e08a'), (1, '#fff4c8')], glans=.46, morkkant=.5, lager=[fjall(.032, .95, ljus='#e8ffd8', mork='#04403a'), *[band(.13 + i * .024, [(-1, 0), (.4, 0), (.5, .003), (1, .0035)], '#b86a10', .75, mjuk=2) for i in range(36)], moln(.12, '#a8ffe8', .5, .35, v=(-3, .4))], rygg=[], under=[], bak=_jade_bak, fram=_jade_fram, stjart=None, brost=None, buken=[], oga=(.058, -.38, .0165, ('#fff8a8', '#f8a81c', '#8a1408'), .5, .5), gall=0, mun=None, nasa=0))

# ---- 5. Solfisken: solen som gick ner i havet ----
SOL = ('#f0580c', '#ffb01c', '#fff4a0')
def _sol_bak(b):
    L = b.F.L; cx, cy = pk(b, .46, 0); r = .4 * L; b.extra_pts += [(cx - r * 1.5, cy - r * 1.5), (cx + r * 1.5, cy + r * 1.5)]; s = f'<circle cx="{cx:.0f}" cy="{cy:.0f}" r="{r*1.52:.0f}" fill="{rad(b, cx, cy, r*1.52, [(0, "#ffe86a", .8), (.62, "#ffd04a", .6), (.8, "#ffb83a", .22), (1, "#ffa82a", 0)])}"/>'
    for i in range(24):
        a = 34 + i * 292 / 23; lang = i % 2 == 0; bak_ = max(0, math.cos(math.radians(a - 180))); l = (.21 if lang else .135) * L * (1 + .55 * bak_ ** 3); x, y = cx + math.cos(math.radians(a)) * r * .86, cy - math.sin(math.radians(a)) * r * .8; s += lagan(b, x, y, a, l, (.078 if lang else .06) * L, SOL if lang else ('#e83a1c', '#ff8a2a', '#ffe08a'), 22 if i % 4 < 2 else -22)
    return s
def _sol_fram(b):
    L = b.F.L; cx, cy = pk(b, .53, -.03); s = ''; g = '#fff8c0'
    for i in range(12): a = math.radians(15 + i * 30); s += stig([(cx + math.cos(a + .1 * math.sin(q * 6)) * L * lerp(.13, .2 if i % 2 else .235, q), cy - math.sin(a + .1 * math.sin(q * 6)) * L * lerp(.13, .2 if i % 2 else .235, q)) for q in np.linspace(0, 1, 9)], g, 8, .85)
    sp = [(cx + math.cos(u) * L * .1 * (1 - u / 17), cy - math.sin(u) * L * .1 * (1 - u / 17)) for u in np.linspace(0, 15, 90)]; s += stig(sp, '#e8580c', 13, .55) + stig(sp, g, 7, .95) + f'<circle cx="{cx:.0f}" cy="{cy:.0f}" r="{L*.118:.0f}" stroke="{g}" stroke-width="7" fill="none" opacity=".9"/>'
    x, y = pk(b, .3, .13)
    for i in range(6): s += lagan(b, x, y - 12 + i * 5, 150 + i * 18, (.17 - .012 * abs(i - 2.5)) * L, .046 * L, SOL, 16)      # bröstfenan
    return s
F['ko_solfisken'] = sag(dict(L=660, kontur=[(.0, .0), (.02, -.075), (.07, -.165), (.16, -.26), (.29, -.335), (.45, -.365), (.61, -.34), (.75, -.265), (.86, -.15), (.9, 0), (.86, .15), (.75, .265), (.61, .34), (.45, .365), (.29, .34), (.16, .275), (.07, .185), (.02, .1)], ped=.05, rund=.8, farg=[(0, '#ff6a14'), (.28, '#ff9a24'), (.55, '#ffd04a'), (.8, '#ffb834'), (1, '#ff8a24')], glans=.44, morkkant=.3, bukskugga=.1, lager=[yta(lambda T, V, d: np.exp(-(((T - .47) / .3) ** 2 + ((V) / .75) ** 2) ** 1.5), '#fff08a', .75), slingor(.04, '#f05a10', .45, .5, t=(.24, .95), fro=7), prickar(.05, .006, '#fff8d0', (.03, .24), (-.9, .9), .8), linje([(.235, -.72), (.275, 0), (.235, .72)], .008, '#c83a0c', .7, 5)], bak=_sol_bak, fram=_sol_fram, stjart=None, brost=None, buken=[], oga=(.13, -.19, .042, ('#ffffff', '#ffd83a', '#c8480c')), gall=0, nasa=0, mun=dict(l=.055, lut=.1, ned=.03, lapp=('#ff9a5a', .017))))

# ---- 6. Vågfursten: en brottsjö som lever ----
VAT = ('#0a4a8a', '#1c9ac8', '#a8f4f0')
def skum(b, pts, r, R, tat=3):
    s = ''.join(cirkel(x + R.uniform(-r, r) * .7, y + R.uniform(-r, r) * .6 + r * .5, r * R.uniform(.5, .95), '#8ad8e8', 'opacity=".55"') for x, y in pts for _ in range(tat)); s += ''.join(cirkel(x + R.uniform(-r, r) * .75, y + R.uniform(-r, r) * .65, r * R.uniform(.35, .85), '#ffffff', f'opacity="{R.uniform(.8, 1):.2f}"') for x, y in pts for _ in range(tat)); b.extra_pts += [(x - r * 1.4, y - r * 1.4) for x, y in pts] + [(x + r * 1.4, y + r * 1.4) for x, y in pts]; return s
def _brottsjo(b, x0, x1, y, h, R, krok=1.0):
    """en våg som slår över framåt: från x0 (bak) till x1 (fram), y = foten"""
    bt = x1 - x0; tp = (x0 + bt * .62, y - h); sp = (x0 + bt * (.62 + .42 * krok), y - h * .52); b.extra_pts += [(tp[0], tp[1] - 20), sp]
    d = f'M {x0:.0f} {y+20:.0f} C {x0+bt*.2:.0f} {y-h*.15:.0f}, {x0+bt*.3:.0f} {y-h*.95:.0f}, {tp[0]:.0f} {tp[1]:.0f} C {tp[0]+bt*.24*krok:.0f} {tp[1]-h*.02:.0f}, {sp[0]+bt*.06:.0f} {y-h*.8:.0f}, {sp[0]:.0f} {sp[1]:.0f} C {sp[0]-bt*.04:.0f} {y-h*.72:.0f}, {tp[0]+bt*.04:.0f} {y-h*.72:.0f}, {tp[0]-bt*.02:.0f} {y-h*.5:.0f} C {tp[0]-bt*.05:.0f} {y-h*.25:.0f}, {x0+bt*.8:.0f} {y-h*.02:.0f}, {x1:.0f} {y+20:.0f} Z'
    s = f'<path d="{d}" fill="{lin(b, x0, y, tp[0], tp[1], [(0, VAT[0]), (.45, VAT[1]), (1, VAT[2])])}" stroke="#0a3a6a" stroke-width="1.8"/>'
    for i in range(5): q = .12 + i * .11; s += f'<path d="M {x0+bt*(q+.04):.0f} {y+8:.0f} C {x0+bt*(q+.12):.0f} {y-h*.2:.0f}, {x0+bt*(q+.12):.0f} {y-h*(.75-.05*i):.0f}, {tp[0]+bt*.02*i:.0f} {tp[1]+h*(.06+.05*i):.0f}" stroke="#d8fffa" stroke-width="{4-i*.4:.1f}" fill="none" opacity=".5"/>'
    kr = [(x0 + bt * u, y - h * v) for u, v in ((.3, .62), (.36, .75), (.43, .87), (.52, .96), (.62, 1.0), (.72, .985), (.81, .93), (.89, .84), (.95, .73), (1.0, .62))]; kr = [(x0 + (x - x0) * (1 if krok == 1 else .93 + .07 * krok), y_) for x, y_ in kr]
    return s + skum(b, kr, h * .058, R, 4) + ''.join(cirkel(sp[0] + R.uniform(-.1, .12) * bt, sp[1] + R.uniform(-.05, .22) * h, R.uniform(3, 9), '#ffffff', 'opacity=".9" stroke="#8ad8e8" stroke-width="1.4"') for _ in range(9))
def _vag_bak(b):
    R = random.Random(6); L = b.F.L; X = lambda t: b.F.pos(t, 0)[0]; Y = lambda t: b.F.pos(t, -.78)[1]; s = _brottsjo(b, X(.99), X(.74), Y(.85) + 8, .15 * L, R) + _brottsjo(b, X(.86), X(.5), Y(.66) + 6, .245 * L, R) + _brottsjo(b, X(.63), X(.2), Y(.4) + 8, .3 * L, R)
    x, y = b.F.pos(1, 0)
    for sg in (-1, 1):      # stjärten är två kaskader
        d = f'M {x+30:.0f} {y-sg*26:.0f} C {x-.08*L:.0f} {y-sg*.01*L:.0f}, {x-.16*L:.0f} {y+sg*.02*L:.0f}, {x-.23*L:.0f} {y+sg*.2*L:.0f} C {x-.17*L:.0f} {y+sg*.15*L:.0f}, {x-.08*L:.0f} {y+sg*.17*L:.0f}, {x+30:.0f} {y+sg*26:.0f} Z'; s += f'<path d="{d}" fill="{lin(b, x, y, x-.22*L, y+sg*.18*L, [(0, VAT[0]), (.5, VAT[1]), (1, VAT[2])])}" stroke="#0a3a6a" stroke-width="1.8"/>' + ''.join(f'<path d="M {x+10:.0f} {y+sg*q*20:.0f} C {x-.07*L:.0f} {y+sg*(.02+.03*q)*L:.0f}, {x-.13*L:.0f} {y+sg*(.06+.03*q)*L:.0f}, {x-(.21-.03*q)*L:.0f} {y+sg*.165*L:.0f}" stroke="#d8fffa" stroke-width="3.4" fill="none" opacity=".55"/>' for q in (0, .5, 1)) + skum(b, [(x - .23 * L + u * .05 * L, y + sg * (.2 - .05 * u) * L) for u in np.linspace(-.1, 1.6, 7)], .017 * L, R, 4)
    return s
def _vag_kropp(b):
    """små fiskar som simmar inne i vattnet"""
    s = ''
    for t, v, k, o in ((.42, .15, .9, .55), (.5, -.2, .7, .45), (.47, .5, .6, .5), (.62, .1, .75, .5), (.72, -.15, .5, .4), (.58, -.5, .5, .4)): x, y = b.F.pos(t, v); s += f'<path transform="translate({x:.0f} {y:.0f}) scale({k})" d="M 34 0 C 20 -17, -8 -15, -22 -2 L -40 -13 L -36 1 L -40 14 L -22 3 C -8 14, 20 15, 34 0 Z" fill="#04305a" opacity="{o}"/>'
    return s
def _vag_fram(b):
    R = random.Random(16); L = b.F.L; x, y = b.F.pos(.3, .35); s = f'<path d="M {x+14:.0f} {y-28:.0f} C {x-.08*L:.0f} {y-.02*L:.0f}, {x-.17*L:.0f} {y+.02*L:.0f}, {x-.22*L:.0f} {y+.13*L:.0f} C {x-.14*L:.0f} {y+.1*L:.0f}, {x-.05*L:.0f} {y+.12*L:.0f}, {x+14:.0f} {y+30:.0f} Z" fill="{lin(b, x, y, x-.2*L, y+.11*L, [(0, "#1470b0"), (.5, VAT[1]), (1, VAT[2])])}" stroke="#0a3a6a" stroke-width="1.8"/>' + skum(b, [(x - .22 * L + u * .1 * L, y + (.13 - .03 * u) * L) for u in np.linspace(0, 1.5, 7)], .014 * L, R, 4)
    s += skum(b, [b.F.pos(t, 1.0 + .06 * math.sin(t * 40)) for t in np.linspace(.4, .97, 26)], .0125 * L, R, 2)
    return s + ''.join(cirkel(*(b.F.pos(t, v)), r, 'rgba(220,255,255,.25)', 'stroke="#ffffff" stroke-width="2.4"') + cirkel(b.F.pos(t, v)[0] - r * .35, b.F.pos(t, v)[1] - r * .35, r * .22, '#fff') for t, v, r in ((.33, -.45, 9), (.36, -.2, 6), (.8, .2, 7), (.77, .4, 5), (.55, .75, 8), (.68, .55, 5), (.9, -.2, 5)))
F['ko_vagfursten'] = sag(dict(L=800, nos=.6, topp=[(0, .0), (.05, .07), (.15, .128), (.3, .158), (.48, .146), (.7, .09), (.9, .044), (1, .04)], buk=[(0, .036), (.05, .075), (.16, .12), (.33, .145), (.52, .128), (.72, .078), (.9, .042), (1, .04)], farg=[(0, '#0a3a7a'), (.3, '#1478b8'), (.6, '#2ab8d0'), (.85, '#8af0e0'), (1, '#e0fff8')], glans=.6, morkkant=.42, bukskugga=.05, lager=[slingor(.055, '#c8fff8', -.1, .0), rutor(.075, .0042, '#c8fff4', (.26, 1.1), op=.6, mjuk=7), moln(.14, '#0a5a9a', .3, .5), prickar(.045, .004, '#ffffff', (.05, .98), (-.9, .9), .7)], egna=_vag_kropp, bak=_vag_bak, fram=_vag_fram, stjart=None, brost=None, buken=[], oga=(.125, -.2, .042, ('#ffffff', '#5ae8e0', '#0a3a7a')), gall=.245, gallfarg=None, mun=dict(l=.075, lut=.15)))

# ---- 7. Djupens drottning: maneternas och mörkrets härskarinna ----
def _manet(b, x, y, r, c, a=0):
    """en manetklocka som lyser"""
    s = cirkel(x, y - r * .2, r * 1.9, rad(b, x, y - r * .2, r * 1.9, [(0, c, .55), (.5, c, .2), (1, c, 0)])); b.extra_pts += [(x - r * 1.7, y - r * 1.8), (x + r * 1.7, y)]
    kant = ''.join(f'Q {x+r-(i+.5)*r/4:.1f} {y+r*.2:.1f} {x+r-(i+1)*r/4:.1f} {y:.1f} ' for i in range(8)); return s + f'<g transform="rotate({a} {x:.0f} {y:.0f})"><path d="M {x-r:.1f} {y:.1f} C {x-r*1.05:.1f} {y-r*1.35:.1f}, {x+r*1.05:.1f} {y-r*1.35:.1f}, {x+r:.1f} {y:.1f} {kant}Z" fill="{rad(b, x, y-r*.55, r*1.25, [(0, "#ffffff", .92), (.35, ljusare(c, .45), .82), (.75, c, .75), (1, morkare(c, .2), .85)])}" stroke="{ljusare(c, .6)}" stroke-width="2"/>' + ''.join(f'<path d="M {x+dx*r*.9:.1f} {y:.1f} Q {x+dx*r*.8:.1f} {y-r*.7:.1f} {x+dx*r*.18:.1f} {y-r*.98:.1f}" stroke="#ffffff" stroke-width="2.2" fill="none" opacity=".5"/>' for dx in (-.75, -.4, 0, .4, .75)) + f'<ellipse cx="{x-r*.35:.1f}" cy="{y-r*.68:.1f}" rx="{r*.2:.1f}" ry="{r*.1:.1f}" fill="#fff" opacity=".9" transform="rotate(-24 {x-r*.35:.1f} {y-r*.68:.1f})"/></g>'
def _djup_bak(b):
    L = b.F.L; R = random.Random(12); s = ''; p = b.F.pos
    for i in range(17):      # slöjan av manettrådar
        u = i / 16; x, y = p(.15 + .13 * u, -.93); fas = i * 1.3; v = [172 - 16 * (1 - u) + 24 * math.sin(fas + q * 1.5) + 7 * q * (.6 - u) for q in range(7)]; l = (.6 + .14 * math.sin(i * 2.1)) * L; c = (('#8a5af0', '#a88af8', '#e0d0ff'), ('#2aa8e8', '#6ad8f8', '#e0fbff'), ('#e05ad0', '#f8a0e8', '#fff0fc'))[i % 3]; s += arm(b, x, y - .03 * L, v, l, (22, 9, 13)[i % 3], c, sug=None, op=.82)
        A = np.interp(np.linspace(0, 1, 31), np.linspace(0, 1, 7), v); ex, ey = x, y - .03 * L
        for j in range(31):
            ex += math.cos(math.radians(A[j])) * l / 31; ey -= math.sin(math.radians(A[j])) * l / 31
            if j in (12, 20, 28): s += lysa(b, ex, ey, 5.5 - j * .08, ('#c8a8ff', '#8af0ff', '#ffb0f0')[i % 3])
    x, y = p(1, 0)
    for k, a in enumerate((142, 158, 174, 190, 206, 222)): s += spro(b, x + 14, y, a, (.34 - .02 * abs(k - 2.5)) * L, 40, '#3a1c8a', '#5ad8ff', (k - 2.5) * -13, .45, .88); e = slut_(x + 14, y, a, (.34 - .02 * abs(k - 2.5)) * L, (k - 2.5) * -13); s += lampa(b, *e, 7, '#5ae8ff')
    x, y = p(.205, -.96); return s + _manet(b, x, y - .008 * L, .105 * L, '#9a6af8', 8)
def _djup_fram(b):
    L = b.F.L; p = b.F.pos; s = ''
    regn = ('#ff6a9a', '#ffc84a', '#8aff9a', '#4ae8ff', '#a88aff')
    for v0, v1, n in ((-.52, -.35, 26), (-.05, -.05, 28), (.45, .25, 26)):      # kammanetens band som skiftar i regnbågen
        for i in range(n): u = i / (n - 1); x, y = p(lerp(.29, .95, u), lerp(v0, v1, u)); s += lysa(b, x, y, (.0075 - .003 * u) * L, regn[(i + int(v0 * 10)) % 5])
    for t, v, r in ((.4, .1, .017), (.52, .16, .015), (.64, .12, .013), (.76, .08, .011)): s += lampa(b, *p(t, v), r * L, '#d88aff')
    for i in range(7): x, y = p(.3, .4); a = 176 + i * 13; l = (.24 - .012 * abs(i - 3)) * L; s += spro(b, x, y - 8 + i * 4, a, l, 26, '#4a28a8', '#5ad8ff', 22, .5, .85) + lysa(b, *slut_(x, y - 8 + i * 4, a, l, 22), 5.5)
    for i in range(4): x, y = p(.42 + .025 * i, .9); s += spro(b, x, y, 238 + i * 9, .15 * L, 18, '#3a1c8a', '#f08aff', 16, .5, .85) + lysa(b, *slut_(x, y, 238 + i * 9, .15 * L, 16), 5, '#ffb0f8')
    for i, (t, v) in enumerate(((.03, -.55), (.065, -.75), (.1, -.86))): x, y = p(t, v); a, l, bj = 58 + i * 16, (.13 + .03 * i) * L, -52 + i * 20; s += spro(b, x, y, a, l, 8, '#6a4ad8', '#c8f8ff', bj, .3) + lampa(b, *slut_(x, y, a, l, bj), 8 + i, ('#ffd87a', '#ff8ad8', '#7ae8ff')[i])
    x, y = p(.075, .35); return s + f'<path d="M {p(.2, .2)[0]:.0f} {p(.2, .05)[1]:.0f} q -14 26 -6 50" stroke="#c88aff" stroke-width="3" fill="none" opacity=".7"/>'
F['ko_djupensdrottning'] = sag(dict(L=780, nos=.55, topp=[(0, .005), (.05, .072), (.15, .13), (.3, .155), (.48, .138), (.7, .086), (.9, .045), (1, .04)], buk=[(0, .04), (.05, .08), (.16, .125), (.32, .142), (.5, .122), (.72, .074), (.9, .042), (1, .04)], farg=[(0, '#0c0830'), (.35, '#24126a'), (.65, '#4a24a0'), (.88, '#8a4ad0'), (1, '#c88af0')], glans=.5, morkkant=.46, bukskugga=.1, lager=[fjall(.036, .5, ljus='#b8a0ff'), moln(.13, '#1c5ac8', .3, .5), moln(.1, '#c84ac8', .55, .4, v=(-.1, 3)), prickar(.034, .0034, '#a8f4ff', (.02, .98), (-.95, .95), .85)], bak=_djup_bak, fram=_djup_fram, stjart=None, brost=None, buken=[], oga=(.13, -.14, .05, ('#ffffff', '#6af0ff', '#2a0c78'), .5, 1, '#6ae8ff'), gall=.245, gallfarg=None, mun=dict(l=.06, lut=.18, lapp=('#e88af0', .013))))

# ---- 8. Krakfisken: halv fisk, halv jättebläckfisk ----
KRAK = ('#7a1430', '#c83a4a', '#f08a7a')
def _krak_bak(b):
    x, y = b.F.pos(.97, 0); L = b.F.L; K = ('#5a0c28', '#a02a40', '#d86a68'); s = ''
    for v, l, w, sd, c in (((150, 120, 150, 200, 260, 330, 400), .62, 54, -1, K), ((205, 235, 200, 150, 90, 20, -60), .62, 54, 1, K), ((168, 190, 150, 120, 160, 230, 320), .68, 60, 1, KRAK), ((188, 165, 205, 240, 200, 130, 40), .66, 60, -1, KRAK), ((178, 172, 190, 180, 150, 190, 260), .64, 50, 1, KRAK)): s += arm(b, x + 24, y + (sd * -6), v, l * L, w, c, sida=sd, ringar='#5ad8ff')
    for t, a, l in ((.33, 96, .13), (.42, 104, .16), (.51, 110, .165), (.6, 116, .15), (.69, 122, .12)): s += lagan(b, *b.F.pos(t, -.75), a, l * L, .1 * L, ('#8a1a38', '#d84a50', '#ffb090'), 24, '#ffd8c0')
    return s
def _krak_fram(b):
    L = b.F.L; p = b.F.pos; s = arm(b, *p(.36, .5), (200, 236, 268, 240, 190, 120, 40), .5 * L, 50, KRAK, sida=-1, ringar='#5ad8ff')
    for i, (t, v, a) in enumerate(((.03, .6, (300, 250, 210, 240, 300, 380)), (.055, .72, (285, 240, 200, 220, 280, 350)), (.09, .8, (270, 235, 205, 230, 290, 360)), (.125, .86, (262, 230, 210, 240, 300, 380)))): s += arm(b, *p(t, v), a, (.26 - .02 * i) * L, 24 - i * 2, KRAK, sida=1, n=36)
    x, y = p(.135, -.14); r = .062 * L; s += f'<ellipse cx="{x:.0f}" cy="{y+3:.0f}" rx="{r*1.3:.0f}" ry="{r*1.18:.0f}" fill="rgba(50,4,16,.6)" filter="url(#b8)"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.0f}" fill="{rad(b, x-r*.2, y-r*.2, r*1.15, [(0, "#fff8c8"), (.5, "#f8d048"), (1, "#a85a0c")])}" stroke="#4a0c18" stroke-width="3"/><path d="M {x-r*.72:.0f} {y-r*.02:.0f} Q {x-r*.4:.0f} {y-r*.34:.0f} {x:.0f} {y-r*.1:.0f} Q {x+r*.4:.0f} {y-r*.34:.0f} {x+r*.72:.0f} {y-r*.02:.0f} Q {x+r*.4:.0f} {y+r*.36:.0f} {x:.0f} {y+r*.2:.0f} Q {x-r*.4:.0f} {y+r*.36:.0f} {x-r*.72:.0f} {y-r*.02:.0f} Z" fill="#140408"/><ellipse cx="{x-r*.38:.0f}" cy="{y-r*.5:.0f}" rx="{r*.24:.0f}" ry="{r*.15:.0f}" fill="#fff" opacity=".95"/>'      # W-formad pupill som hos en bläckfisk
    return s + f'<path d="M {x-r*1.25:.0f} {y-r*.7:.0f} Q {x-r*.1:.0f} {y-r*1.45:.0f} {x+r*1.2:.0f} {y-r*.75:.0f}" stroke="#5a0c24" stroke-width="13" fill="none" stroke-linecap="round" opacity=".85"/><path d="M {x-r*1.2:.0f} {y-r*.8:.0f} Q {x-r*.1:.0f} {y-r*1.52:.0f} {x+r*1.1:.0f} {y-r*.86:.0f}" stroke="#ff9a8a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/>'
F['ko_krakfisken'] = sag(dict(L=720, nos=.45, topp=[(0, .03), (.05, .125), (.14, .195), (.28, .235), (.46, .215), (.68, .14), (.88, .088), (1, .078)], buk=[(0, .06), (.05, .12), (.16, .165), (.32, .18), (.5, .162), (.7, .11), (.88, .08), (1, .075)], farg=[(0, '#5a0c2a'), (.35, '#b02a40'), (.65, '#e05a54'), (.88, '#f8a890'), (1, '#ffd8c0')], glans=.44, morkkant=.5, lager=[moln(.12, '#7a1430', .35, .5), moln(.04, '#ffb8a0', .8, .5), prickar(.095, .023, '#4ad0ff', (.27, .95), (-.85, .75), .95, mjuk=3, kant=('#1c1450', .008), vari=.35), prickar(.028, .004, '#ffd0b8', (.0, .3), (-.95, .9), .7, mjuk=2)], bak=_krak_bak, fram=_krak_fram, stjart=None, brost=None, buken=[], oga=None, gall=.27, gallstyrka=.6, mun=dict(l=.07, lut=.3, w=5, ned=.02), nasa=0))

# ---- 9. Urpansaren: en pansarhaj från urtiden som vaknat ----
def _ur_bak(b):
    L = b.F.L; p = b.F.pos; s = ''
    for i, (t, h, a) in enumerate(((.34, .09, 104), (.41, .14, 108), (.49, .17, 111), (.57, .155, 115), (.65, .12, 119), (.73, .085, 124), (.8, .06, 128), (.86, .045, 132))):      # benplattor
        x, y = p(t, -.72); w = h * L * .62; d = math.radians(a); tx, ty = x + math.cos(d) * h * L, y - math.sin(d) * h * L; b.extra_pts.append((tx, ty)); s += f'<path d="M {x+w*.62:.0f} {y+8:.0f} Q {(x+tx)/2+w*.42:.0f} {(y+ty)/2:.0f} {tx:.0f} {ty:.0f} Q {(x+tx)/2-w*.5:.0f} {(y+ty)/2+6:.0f} {x-w*.6:.0f} {y+8:.0f} Z" fill="{lin(b, x+w*.5, y, tx-w*.2, ty, [(0, "#5a4a38"), (.4, "#c8b088"), (.75, "#8a7458"), (1, "#f0e4c0")])}" stroke="#2a2018" stroke-width="2.4" stroke-linejoin="round"/>' + stig([(x, y), ((x + tx) / 2 + 3, (y + ty) / 2), (lerp(x, tx, .85), lerp(y, ty, .85))], '#5affe0', 3.6, .85) + stig([(x, y), ((x + tx) / 2 + 3, (y + ty) / 2)], '#5affe0', 12, .35, 'filter="url(#b4)"')
    for v, a in ((.75, 250), ): s += b.en(sidfena(.68, .72, .15, 40, .8, 'rund', farg=('#4a4a48', '#7a8a84'), op=(1, .95), stral='rgba(10,14,14,.5)', n=8, rot=.05))
    return s + b.en(stjart('haj', .3, .24, .6, farg=('#3a4a4a', '#6a807c'), op=(1, .96), stral='rgba(10,20,20,.45)', ned=.7, kant=('#a89878', .07)))
def _plat(b, K, c=('#6a5840', '#c8b48c', '#8a7454')):
    q = [b.F.pos(t, v) for t, v in K]; xs, ys = zip(*q); return f'<path d="M {q[0][0]:.0f} {q[0][1]:.0f} {catmull(q + q[:1])}Z" fill="{lin(b, min(xs), min(ys), max(xs), max(ys), [(0, c[2]), (.35, c[1]), (.7, c[1]), (1, c[0])])}" stroke="#2a2018" stroke-width="4"/><path d="M {q[0][0]:.0f} {q[0][1]+4:.0f} {catmull([(x, y + 4) for x, y in q[:len(q)//2+1]])}" stroke="#fff4d0" stroke-width="3" fill="none" opacity=".45"/>'
def _ur_kropp(b):
    """huvudets och bröstets benplattor"""
    p = b.F.pos; s = ''
    for K in ([(.2, -1.2), (.31, -1.2), (.39, -.6), (.37, .0), (.24, -.05), (.2, -.5)], [(.24, .02), (.37, .04), (.4, .5), (.33, 1.2), (.2, 1.2), (.22, .5)], [(-.12, -1.2), (.19, -1.2), (.195, -.5), (.16, -.2), (.08, -.1), (-.0, .1), (-.12, .1)], [(.075, -.02), (.14, .02), (.215, -.02), (.21, .55), (.13, .48), (.08, .25)], [(.12, .56), (.2, .62), (.19, 1.2), (.05, 1.2), (.06, .8)]): s += _plat(b, K)
    R = random.Random(4)
    for _ in range(70): x, y = p(R.uniform(.01, .37), R.uniform(-.95, .95)); s += cirkel(x, y, R.uniform(1.5, 3.8), '#4a3a28', 'opacity=".5"')
    sp = [(-math.cos(u) * u * 2.1, math.sin(u) * u * 2.1) for u in np.linspace(.5, 14, 80)]
    for t, v, k in ((.29, -.55, 1.0), (.31, .55, .75)): x, y = p(t, v); s += stig([(x + a * k, y + c * k) for a, c in sp], '#4a3820', 6 * k, .85) + stig([(x + a * k - 1, y + c * k - 1.5) for a, c in sp], '#fff0c8', 2 * k, .8)      # ammoniter
    y0, y1 = b.F.pos(.25, -1)[1], b.F.pos(.25, 1)[1]; x0, x1 = p(.42, 0)[0], NOSE + 60; return s + f'<path d="M {x0:.0f} {y0-20:.0f} H {x1:.0f} V {y1+20:.0f} H {x0:.0f} Z" fill="{lin(b, 0, y0, 0, y1, [(0, "#1c1408", .6), (.13, "#3a2c18", .2), (.26, "#fff8e0", .38), (.42, "#fff8e0", .05), (.7, "#2a1c0c", .08), (1, "#1c1408", .62)])}"/>'
def _ur_fram(b):
    L = b.F.L; p = b.F.pos; x, y = NOSE, b.F.cap_cy; s = ''
    for K in ([(.21, -.95), (.225, -.5), (.2, -.02), (.225, .5), (.19, .95)], [(.225, -.02), (.3, .02), (.39, .0)], [(.4, -.7), (.42, -.2), (.4, .3), (.43, .8)], [(.47, -.35), (.56, -.2), (.63, -.32), (.75, -.12), (.88, -.1)], [(.46, .3), (.55, .2), (.66, .32), (.78, .16)]): q = [p(*k) for k in K]; d = f'M {q[0][0]:.0f} {q[0][1]:.0f} {catmull(q)}'; s += f'<path d="{d}" stroke="#3affd8" stroke-width="17" fill="none" opacity=".4" filter="url(#b8)"/><path d="{d}" stroke="#5affe0" stroke-width="6" fill="none" stroke-linecap="round"/><path d="{d}" stroke="#f0fffa" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
    q = lambda *k: ' '.join(f'{x+k[i]*L:.0f} {y+k[i+1]*L:.0f}' for i in range(0, len(k), 2)).replace('  ', ' ')
    s += f'<path d="M {q(.045, -.02)} C {q(-.02, -.01, -.08, .01, -.135, .05)} C {q(-.08, .08, -.04, .12, .0, .13)} Q {q(.004, .05, .045, -.02)} Z" fill="{lin(b, x-.13*L, y, x+.04*L, y, [(0, "#0c0404"), (.6, "#3a1010"), (1, "#7a2a28")])}"/>'
    s += f'<path d="M {q(-.13, .03)} C {q(-.08, .0, -.02, -.022, .03, -.024)} C {q(.05, -.02, .052, .0, .048, .02)} C {q(.045, .05, .04, .075, .028, .102)} C {q(.026, .07, .02, .045, .002, .03)} L {q(-.012, .058)} L {q(-.03, .031)} L {q(-.046, .053)} L {q(-.062, .034)} C {q(-.09, .036, -.12, .045, -.13, .047)} Z" fill="{lin(b, 0, y-.03*L, 0, y+.08*L, [(0, "#8a7450"), (.35, "#d0ba8e"), (.6, "#fff4d8"), (1, "#fffcf0")])}" stroke="#2a2018" stroke-width="3" stroke-linejoin="round"/>'
    s += f'<path d="M {q(-.135, .062)} C {q(-.09, .085, -.05, .105, -.02, .124)} C {q(-.012, .1, -.004, .075, .004, .052)} C {q(.02, .08, .031, .115, .027, .15)} C {q(.0, .188, -.07, .175, -.1, .155)} C {q(-.13, .138, -.15, .1, -.135, .062)} Z" fill="{lin(b, 0, y+.06*L, 0, y+.18*L, [(0, "#fffaea"), (.35, "#dcc898"), (.75, "#9a8258"), (1, "#5a4830")])}" stroke="#2a2018" stroke-width="3" stroke-linejoin="round"/>' + ''.join(stig([(x - (.115 - i * .022) * L, y + (.085 + i * .013) * L), (x - (.1 - i * .022) * L, y + (.12 + i * .012) * L)], '#4a3820', 2.4, .45) for i in range(5)) + stig([(x - .12 * L, y + .1 * L), (x - .06 * L, y + .125 * L), (x + .01 * L, y + .13 * L)], '#fff8e0', 6, .5, 'filter="url(#b4)"'); b.extra_pts += [(x + .07 * L, y), (x + .04 * L, y + .17 * L)]
    s += b.en(sidfena(.4, .45, .24, 28, .55, farg=('#3a4a4a', '#6a807c'), op=(1, .96), stral='rgba(10,20,20,.45)', n=10, rot=.06, kant=('#a89878', .08))); X, Y = p(.135, -.24); r = .038 * L
    return s + cirkel(X, Y, r * 1.75, rad(b, X, Y, r * 1.75, [(0, '#2a1c10'), (.75, '#3a2a18'), (1, '#8a7454')]), 'stroke="#2a2018" stroke-width="3"') + ''.join(cirkel(X + math.cos(a) * r * 1.42, Y + math.sin(a) * r * 1.42, 3.4, '#e8d8a8') for a in np.linspace(0, 6.28, 13)[:-1])
F['ko_urpansaren'] = sag(dict(L=780, nos=.5, topp=[(0, .05), (.05, .12), (.14, .172), (.28, .19), (.44, .17), (.66, .108), (.88, .05), (1, .04)], buk=[(0, .09), (.05, .13), (.16, .162), (.32, .172), (.48, .15), (.7, .09), (.88, .046), (1, .04)], farg=[(0, '#22302e'), (.35, '#465e5a'), (.65, '#7a948c'), (1, '#c0d0c0')], glans=.32, morkkant=.55, lager=[moln(.08, '#22302e', .4, .5), prickar(.026, .0052, '#a8c0b0', (.38, .99), (-.95, .8), .55, mjuk=3), *[linje(q, .0045, '#1c2826', .7, 3, kant=('#c0d8c8', .002)) for q in ([(.5, -.7), (.6, -.45)], [(.52, -.75), (.62, -.5)], [(.7, .3), (.79, .5)])]], egna=_ur_kropp, bak=_ur_bak, fram=_ur_fram, stjart=None, brost=None, buken=[], oga=(.135, -.24, .034, ('#f4fff8', '#5affd8', '#0a5a4a'), .42, 1, '#5affe0'), gall=0, mun=None, nasa=0))

# ---- 10. Öfisken: sjömännen trodde att den var en ö ----
def _palm(b, x, y, h, lut, R, k=1.0):
    n = 14; v, hh = [], []; px, py = x, y; d0 = 90 - lut * .4
    for i in range(n + 1): d = math.radians(d0 - lut * i / n); w = (11 - 5.5 * i / n) * k; nx, ny = math.sin(d), math.cos(d); v.append((px - nx * w, py - ny * w)); hh.append((px + nx * w, py + ny * w)); px += math.cos(d) * h / n; py -= math.sin(d) * h / n
    s = f'<path d="M {P(v + hh[::-1])} Z" fill="{lin(b, x-10, y, x+12, y, [(0, "#5a3c20"), (.5, "#b88a58"), (1, "#6a4828")])}" stroke="#3a2410" stroke-width="1.6"/>' + ''.join(stig([v[i], hh[i]], '#4a2e14', 2.2, .7) for i in range(1, n)); tx, ty = (v[-1][0] + hh[-1][0]) / 2, (v[-1][1] + hh[-1][1]) / 2
    for a, l, c in ((168, .62, '#1c6a34'), (12, .62, '#1c6a34'), (205, .56, '#2a8a40'), (-25, .56, '#2a8a40'), (140, .58, '#3aa84a'), (40, .58, '#3aa84a'), (108, .46, '#4ac05a'), (72, .46, '#4ac05a')):      # bladen
        l *= h; bj = 78 if a < 90 else -78; bj = -bj; m = []; qx, qy = tx, ty
        for i in range(13): d = math.radians(a + bj * i / 12); m.append((qx, qy, d)); qx += math.cos(d) * l / 12; qy -= math.sin(d) * l / 12
        u_ = [(X + math.cos(D + 2.2) * l * .2 * math.sin(math.pi * (.12 + .86 * i / 12)) * (1 if i % 2 else .62), Y - math.sin(D + 2.2) * l * .2 * math.sin(math.pi * (.12 + .86 * i / 12)) * (1 if i % 2 else .62)) for i, (X, Y, D) in enumerate(m)]; n_ = [(X + math.cos(D - 2.2) * l * .2 * math.sin(math.pi * (.12 + .86 * i / 12)) * (1 if i % 2 else .62), Y - math.sin(D - 2.2) * l * .2 * math.sin(math.pi * (.12 + .86 * i / 12)) * (1 if i % 2 else .62)) for i, (X, Y, D) in enumerate(m)]; b.extra_pts += u_ + n_
        s += f'<path d="M {P(u_ + n_[::-1])} Z" fill="{lin(b, tx, ty, m[-1][0], m[-1][1], [(0, morkare(c, .25)), (1, ljusare(c, .3))])}" stroke="{morkare(c, .5)}" stroke-width="1.3" stroke-linejoin="round"/>' + stig([(X, Y) for X, Y, _ in m], ljusare(c, .55), 2.4, .8)
    return s + ''.join(cirkel(tx + dx, ty + dy, 8 * k, rad(b, tx + dx - 2, ty + dy - 3, 10 * k, [(0, '#c89058'), (1, '#4a2c10')]), 'stroke="#2a1808" stroke-width="1.4"') for dx, dy in ((-9 * k, 8 * k), (7 * k, 10 * k), (-1, 14 * k)))
def _o_bak(b):
    R = random.Random(7); L = b.F.L; p = b.F.pos; s = ''; X, Y = p(.5, -.98); hy = .15 * L
    k = [(X + dx * L, Y - dy * L) for dx, dy in ((.085, -.02), (.055, .06), (.03, .125), (.018, .175), (-.022, .175), (-.04, .12), (-.075, .06), (-.115, -.02))]      # vulkanen
    for i, (dx, dy, r, o) in enumerate(((-.0, .205, .026, .9), (-.02, .245, .034, .8), (-.05, .285, .04, .68), (-.09, .318, .044, .5), (-.135, .34, .04, .34))): b.extra_pts.append((X + (dx - r * 1.3) * L, Y - (dy + r) * L)); s += ''.join(cirkel(X + (dx + q * r * .7) * L, Y - (dy + w * r * .4) * L, r * L * u, rad(b, X + dx * L, Y - (dy + r * .4) * L, r * L * 1.6, [(0, '#ffffff'), (.6, '#e0e4ec'), (1, '#a8b0c0')]), f'opacity="{o}"') for q, w, u in ((-.8, 0, .7), (.8, 0, .68), (0, .5, .85)))
    s += f'<path d="M {P(k)} Z" fill="{lin(b, X+.08*L, Y, X-.11*L, Y, [(0, "#4a3a34"), (.35, "#9a7a68"), (.65, "#6a5048"), (1, "#3a2a26")])}" stroke="#2a1c18" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="{X-.002*L:.0f}" cy="{Y-.175*L:.0f}" rx="{.02*L:.0f}" ry="{.0065*L:.0f}" fill="#ffd84a" stroke="#c83a0c" stroke-width="2.5"/>'
    for q in ([(.004, .172), (.012, .13), (.0, .1), (.016, .06), (.008, .0)], [(-.012, .172), (-.022, .13), (-.018, .105), (-.038, .07)]): w = [(X + a * L, Y - c * L) for a, c in q]; s += stig(w, '#ff4a0c', 15, .5, 'filter="url(#b8)"') + stig(w, '#ff5a14', 8) + stig(w, '#ffe06a', 3)
    s += _palm(b, *p(.3, -.93), .2 * L, 26, R) + _palm(b, *p(.35, -.95), .15 * L, -30, R, .85) + _palm(b, *p(.685, -.93), .17 * L, -28, R, .9)
    q = [p(t, v) for t, v in ((.205, -.8), (.25, -1.03), (.32, -1.1), (.42, -1.13), (.52, -1.14), (.62, -1.12), (.71, -1.09), (.78, -1.02), (.83, -.8))]; s += f'<path d="M {q[0][0]:.0f} {q[0][1]:.0f} {catmull(q)} Z" fill="{lin(b, 0, q[4][1], 0, q[0][1], [(0, "#fff0c0"), (.4, "#f2dc9e"), (1, "#f2dc9e")])}" stroke="#a87a3a" stroke-width="2"/>'      # sandstranden
    for i in range(46): x, y = p(lerp(.36, .66, R.random()), -1.09); s += spro(b, x, y + 8, 90 + R.uniform(-32, 32), R.uniform(.018, .04) * L, 6, '#1c7a38', '#7ad86a', R.uniform(-30, 30), .8)
    x, y = p(.755, -1.06); k_ = .024 * L; s += f'<g stroke="#3a2008" stroke-width="2.4" stroke-linejoin="round"><path d="M {x-k_*1.2:.0f} {y+k_*.6:.0f} L {x-k_*1.2:.0f} {y-k_*.5:.0f} L {x+k_*1.2:.0f} {y-k_*.5:.0f} L {x+k_*1.2:.0f} {y+k_*.6:.0f} Z" fill="#8a5424"/><path d="M {x-k_*1.2:.0f} {y-k_*.6:.0f} Q {x-k_*1.5:.0f} {y-k_*1.9:.0f} {x-k_*.3:.0f} {y-k_*1.9:.0f} L {x+k_*.9:.0f} {y-k_*1.75:.0f} Q {x+k_*1.2:.0f} {y-k_*1.2:.0f} {x+k_*1.2:.0f} {y-k_*.6:.0f} Z" fill="#a8682c"/></g><path d="M {x-k_*1.05:.0f} {y-k_*.5:.0f} q {k_*.5:.0f} {-k_*.55:.0f} {k_*1.05:.0f} {-k_*.3:.0f} q {k_*.6:.0f} {-k_*.35:.0f} {k_*1.05:.0f} {k_*.3:.0f} Z" fill="#ffd83a" stroke="#a8700c" stroke-width="1.8"/>' + cirkel(x, y + 2, k_ * .2, '#ffd83a', 'stroke="#5a3408" stroke-width="1.6"')      # en skattkista
    x, y = p(1, 0); return s + b.en(stjart('konkav', .22, .23, .3, farg=('#24486a', '#5a90b0'), op=(1, .95), stral='rgba(10,30,50,.4)', n=15))
def _o_kropp(b):
    F_ = b.F; s = ''
    for i in range(9): v = .32 + i * .078; q = [F_.pos(t, v + (.05 * i - .2) * (.25 - t) * (t < .25)) for t in np.linspace(-.02 + .008 * i, .56 - .02 * i, 20)]; s += stig(q, '#1c3a58', 5, .55) + stig([(x, y + 5) for x, y in q], '#ffffff', 3, .4)      # strupens veck
    L = F_.L; x, y = NOSE + F_.cap_rx, F_.cap_cy + .012 * L; d = f'M {x:.0f} {y:.0f} C {x-.07*L:.0f} {y+.03*L:.0f}, {x-.13*L:.0f} {y+.075*L:.0f}, {x-.2*L:.0f} {y+.055*L:.0f} C {x-.225*L:.0f} {y+.045*L:.0f}, {x-.235*L:.0f} {y+.025*L:.0f}, {x-.23*L:.0f} {y+.01*L:.0f}'; return s + f'<path d="{d}" stroke="#ffffff" stroke-width="7" fill="none" opacity=".5" transform="translate(0 7)" filter="url(#b4)"/><path d="{d}" stroke="#0e2438" stroke-width="6.5" fill="none" stroke-linecap="round" opacity=".9"/>'      # munnen
def _o_fram(b):
    R = random.Random(8); L = b.F.L; p = b.F.pos; s = ''
    for t, v, r in ((.05, -.45, .012), (.075, -.6, .01), (.17, -.55, .013), (.2, -.4, .009), (.6, .1, .012), (.63, .22, .009), (.66, .05, .008), (.44, -.45, .011), (.8, -.1, .009), (.83, .05, .007), (.3, .02, .008)): x, y = p(t, v); k = r * L; s += f'<path d="M {x-k:.0f} {y+k*.5:.0f} L {x-k*.45:.0f} {y-k*.6:.0f} L {x+k*.45:.0f} {y-k*.6:.0f} L {x+k:.0f} {y+k*.5:.0f} Q {x:.0f} {y+k*.9:.0f} {x-k:.0f} {y+k*.5:.0f} Z" fill="#e8e4d4" stroke="#5a5a50" stroke-width="1.8"/><ellipse cx="{x:.0f}" cy="{y-k*.58:.0f}" rx="{k*.36:.0f}" ry="{k*.18:.0f}" fill="#2a2a28"/>'
    w = [p(t, -1.0 + (.27 + .05 * math.sin(t * 46)) * min(1, (t - .2) / .06, (.84 - t) / .06)) for t in np.linspace(.2, .84, 34)]; s += f'<path d="M {P(w)} L {P([p(t, -1.03) for t in np.linspace(.84, .2, 20)])} Z" fill="{lin(b, 0, p(.45, -1.03)[1], 0, p(.45, -.72)[1], [(0, "#f2dc9e"), (.7, "#f8e8b8"), (1, "#c8e8d8")])}"/>' + skum(b, w, .0085 * L, R, 2)      # vattenbrynet
    for t, l, c in ((.27, .09, '#2a8a58'), (.42, .12, '#3aa868'), (.56, .1, '#2a8a58'), (.68, .13, '#3aa868'), (.76, .08, '#2a8a58')): s += spro(b, *p(t, -.72), 264, l * L, 10, '#1c6a40', c, 26, .4) + spro(b, *p(t + .012, -.72), 254, l * .7 * L, 8, '#1c6a40', c, -20, .4)
    x, y = p(.262, -.99); s += f'<g transform="translate({x:.0f} {y:.0f}) scale(.8)"><g stroke="#8a1c0c" stroke-width="4" fill="none" stroke-linecap="round"><path d="M -14 8 l -12 9 M -8 11 l -8 11 M 14 8 l 12 9 M 8 11 l 8 11"/><path d="M -16 -2 l -13 -12 M 16 -2 l 13 -12" stroke-width="5"/></g><circle cx="-32" cy="-19" r="8" fill="#ff5a2a" stroke="#8a1c0c" stroke-width="2"/><circle cx="32" cy="-19" r="8" fill="#ff5a2a" stroke="#8a1c0c" stroke-width="2"/><ellipse cx="0" cy="2" rx="21" ry="14" fill="#ff5a2a" stroke="#8a1c0c" stroke-width="2.4"/><circle cx="-7" cy="-13" r="5" fill="#fff" stroke="#8a1c0c" stroke-width="1.6"/><circle cx="7" cy="-13" r="5" fill="#fff" stroke="#8a1c0c" stroke-width="1.6"/><circle cx="-6" cy="-13" r="2.4" fill="#101010"/><circle cx="8" cy="-13" r="2.4" fill="#101010"/></g>'      # krabban
    x, y = p(.135, -.02); s += stig([(x - .055 * L, y - .03 * L), (x - .01 * L, y - .052 * L), (x + .04 * L, y - .034 * L)], '#16304a', 6, .7) + stig([(x - .05 * L, y + .035 * L), (x, y + .05 * L), (x + .04 * L, y + .034 * L)], '#16304a', 4.5, .55)
    return s + b.en(sidfena(.34, .35, .27, 34, .5, farg=('#24486a', '#4a80a4'), op=(1, .96), stral='rgba(10,30,50,.4)', n=11, rot=.06, kant=('#a8d0e0', .06)))
F['ko_ofisken'] = sag(dict(L=820, nos=.62, topp=[(0, .085), (.04, .118), (.12, .152), (.26, .178), (.45, .176), (.68, .128), (.88, .06), (1, .048)], buk=[(0, .1), (.04, .135), (.13, .173), (.28, .195), (.46, .18), (.68, .115), (.88, .055), (1, .048)], farg=[(0, '#1c3c5c'), (.32, '#34688a'), (.52, '#5a98b4'), (.68, '#c8dce0'), (1, '#f8f8f0')], glans=.36, morkkant=.5, lager=[moln(.12, '#1c3c5c', .4, .45, v=(-3, .3)), moln(.05, '#8ac0d0', .7, .4, v=(-3, .3)), prickar(.05, .006, '#a8d8e4', (.02, .98), (-.9, .3), .6)], egna=_o_kropp, bak=_o_bak, fram=_o_fram, stjart=None, brost=None, buken=[], oga=(.135, -.03, .029, ('#fff4d0', '#a8783a', '#2a1808')), gall=0, mun=None, nasa=0))

# (id, namn, latin, minsta och största vikt, längd i meter i 3D-vyn, bredd mot höjden, ögats plats i bilden)
LISTA = [
    ('ko_korallkungen', 'Korallkungen', 'Rex coralliorum', 500, 1200, 4.8, .62, [.873, .55]),
    ('ko_parldrottningen', 'Pärldrottningen', 'Regina margaritarum', 250, 600, 4.9, .58, [.881, .48]),
    ('ko_spokskutan', 'Spökskutan', 'Navis phantasma', 1200, 3000, 5.8, .7, [.732, .633]),
    ('ko_jadedraken', 'Jadedraken', 'Draco nephriticus', 900, 2200, 6.4, .8, [.763, .369]),
    ('ko_solfisken', 'Solfisken', 'Sol natans', 400, 900, 4.5, .56, [.767, .446]),
    ('ko_vagfursten', 'Vågfursten', 'Unda princeps', 600, 1500, 5.2, .64, [.876, .605]),
    ('ko_djupensdrottning', 'Djupens drottning', 'Regina abyssi', 350, 800, 5, .6, [.814, .539]),
    ('ko_krakfisken', 'Krakfisken', 'Kraken piscator', 1500, 3600, 5.6, .8, [.883, .415]),
    ('ko_urpansaren', 'Urpansaren', 'Dunkleosteus aeternus', 1800, 4200, 5.7, .78, [.835, .472]),
    ('ko_ofisken', 'Öfisken', 'Aspidochelone insularis', 4000, 9000, 6.2, .85, [.841, .681]),
]
for i in F: F[i]['id'] = i
def rita(p): return former.rita({**p, 'oga': p['ogat']})      # rita.py vill ha ögats plats i bilden i oga, former.py ögat självt
SAGA = [{**F[i], 'rita': rita, 'id': i, 'namn': n, 'latin': la, 'min': a, 'max': c, 'langd': l, 'tjock': t, 'oga': o, 'ogat': F[i].get('oga')} for i, n, la, a, c, l, t, o in LISTA]
if __name__ == '__main__':
    for i in F:
        q = former.Bygg(dict(F[i])); q.rita(); x0, y0, w, h = q.vy; e = F[i].get('oga') or (.135, -.14); x, y = q.F.pos(*e[:2]); print(i, [round((x - x0) / w, 3), round((y - y0) / h, 3)])
