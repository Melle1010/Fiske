"""Nordamerikas tio stora sagofiskar: höstskogen, fallen, bergen, guldgrävarna, hjulbåtarna, träsken, öknen och orkanerna, och två gamla skrönor.
Kroppen byggs av former.py (samma fält som arterna), och varje fisk har en funktion (b) -> (bak, kropp, fram): det som sitter bakom, på sidan (klippt i kroppen) och framför.
saga() ser till att bara själva kroppen är helt täckande i bilden. Kampen i 3D gör en rund kropp av det täckande och tunna fenor av resten (byggKropp i prototyp/boss.js)."""
from former import *
from rita_saga import lock, fjader, sloja, sken, stjarna, blixt, mossa, slits, bryn, rygg, buk

SAGA = []
INGET = dict(r=.01, iris=('#000', '#000', '#000'))      # ögat ritas för sig
NIX = dict(type='none')


def saga(p, bredd=1200):
    p = dict(p); b = Bygge(p); bak, kropp, fram = p['delar'](b); p['extra_body'] = kropp; b.p = p; p.setdefault('pat_flat', True)
    s, st = ihop(b, p, bak, f'<g opacity=".97">{fram}</g>', bredd); a, z = s.index('</defs>'), s.rindex('</svg>')
    return s[:a] + f'<mask id="mTackt" maskUnits="userSpaceOnUse" x="-900" y="-900" width="3400" height="2700"><rect x="-900" y="-900" width="3400" height="2700" fill="#fff" fill-opacity=".955"/><path d="{b.F.body_path()}" fill="#fff"/></mask></defs><g mask="url(#mTackt)">' + s[a + 7:z] + '</g></svg>', st


def S(id, namn, latin, min, max, langd, tjock, oga, delar, **kw): SAGA.append(dict(kw, id='na_' + id, namn=namn, latin=latin, min=min, max=max, langd=langd, tjock=tjock, oga=oga, delar=delar, rita=saga, omr={}, r='saga'))
def tr(x, y, v, s): return f'<g transform="translate({x:.1f} {y:.1f}) rotate({v:.1f})">{s}</g>'
def vag(b, x, y, *q): b.extra_pts += [(x + dx, y + dy) for dx, dy in q]
def flik(b, t0, t1, n, ned=12, sida=1): return [((b.F.x(t := lerp(t0, t1, i / (n - 1)))), (b.F.yt(t) + ned) if sida > 0 else (b.F.yb(t) - ned)) for i in range(n)]


# ================= lönnen =================
LOV = [(.025, 0), (.02, -.22), (.27, -.17), (.23, -.27), (.52, -.46), (.45, -.52), (.5, -.67), (.36, -.64), (.32, -.71), (.2, -.57), (.26, -.85), (.15, -.79), (0, -1.02)]
def lov(b, x, y, st, v, farg):      # ett lönnlöv med skaftet i (x, y), v = grader medurs från rakt upp. farg = (mitten, kanten)
    K = LOV + [(-a, c) for a, c in LOV[-2::-1]]; c, s_ = math.cos(r(v)), math.sin(r(v)); b.extra_pts += [(x + st * (px * c - py * s_), y + st * (px * s_ + py * c)) for px, py in K]
    d = f'M {K[0][0]*st:.1f} {K[0][1]*st:.1f} ' + ''.join(f'Q {(p[0]+q[0])/2*st*(.93 if abs(p[0]) > .1 else 1):.1f} {(p[1]+q[1])/2*st+st*.012:.1f} {q[0]*st:.1f} {q[1]*st:.1f} ' for p, q in zip(K, K[1:])) + 'Z'
    ner = ''.join(f'M 0 {a*st:.1f} L {q[0]*st*.88:.1f} {q[1]*st*.93:.1f} M 0 {a*st:.1f} L {-q[0]*st*.88:.1f} {q[1]*st*.93:.1f} ' for a, q in ((-.24, (.27, -.17)), (-.24, (.52, -.46)), (-.26, (.5, -.67)), (-.4, (.26, -.85))))
    return tr(x, y, v, f'<path d="{d}" fill="{rad(b, 0, -st*.3, st*.8, [(0, farg[0]), (1, farg[1])])}" stroke="rgba(90,20,0,.45)" stroke-width="{max(1.4, st*.012):.1f}" stroke-linejoin="round"/><path d="M 0 {st*.12:.1f} L 0 {-st*.95:.1f} {ner}" stroke="rgba(255,236,170,.6)" stroke-width="{max(1.6, st*.018):.1f}" fill="none" stroke-linecap="round"/>')


HOST = [('#ffd04a', '#e8701a'), ('#ff9a2e', '#c8321a'), ('#ff6a3a', '#a01818'), ('#ffe27a', '#e09a1a'), ('#f0502e', '#8a1220')]


def lonn(b):
    F, R = b.F, b.F.rng; bak = fram = kropp = ''; px, cy = F.ped_x, F.axis(1)
    for i in [0, 8, 1, 7, 2, 6, 3, 5, 4]: k = i / 8 * 2 - 1; bak += lov(b, px + 34, cy + k * 22, 252 - 34 * abs(k), -90 - k * 74, HOST[(i * 3) % 5])
    for lager, (n, st, op) in enumerate(((11, 190, 0), (12, 142, 1))):
        for i in range(n): u = i / (n - 1); x, y = rygg(b, lerp(.2, .86, u), 22); bak += lov(b, x, y, st * (.55 + .5 * math.sin(math.pi * (.2 + .68 * u))), -26 - 30 * u + R.uniform(-9, 9), HOST[(i * 2 + lager) % 5])
    for t, n, st in ((.36, 4, 128), (.66, 5, 122)):
        for i in range(n): x, y = buk(b, t + i * .032, 18); bak += lov(b, x, y, st * (1 - i * .1), 206 + i * 9, HOST[(i + 1) % 5])
    for i in range(4): x, y = F.pkt(.245 + i * .012, .42 + i * .1); fram += lov(b, x, y, 118 - i * 6, -108 - i * 20, HOST[(i * 2) % 5])
    for v in (-.62, -.3, .02, .34, .62):      # ådror som i ett löv, från huvudet till stjärten
        kropp += W_svep(b, [(.24, v * .6), (.45, v), (.7, v * .9), (1, v * .5)], 5, '#ffe08a', .5)
    for _ in range(26): t = R.uniform(.26, .95); x, y = F.pkt(t, R.uniform(-.7, .75)); kropp += lov(b, x, y, R.uniform(26, 46) * (1.15 - t * .5), R.uniform(0, 360), HOST[R.randrange(5)])
    for i, (t, v) in enumerate(((.075, 14), (.1, -8), (.13, -30))): x, y = rygg(b, t, 16); fram += lov(b, x, y, 84 - i * 6, v, HOST[(i * 2 + 1) % 5])      # kronan
    return bak, kropp, fram


def W_svep(b, *a): return MONSTER['svep'](b, *a)


S('lonnfenan', 'Lönnfenan', 'Perca aceris', 250, 600, 4.8, .6, [.884, .487], lonn, ped_x=396, seed=4,
  profil=[(0, 12, 14), (.03, 44, 40), (.08, 82, 72), (.17, 124, 112), (.32, 158, 142), (.48, 152, 140), (.65, 112, 108), (.82, 66, 64), (1, 40, 39)],
  body=[(0, '#5a0e10'), (.25, '#a82414'), (.48, '#e05a1a'), (.7, '#f69a2a'), (.88, '#fcca5a'), (1, '#ffe9a8')], scales=(26, .5), sheen=.5, eye=dict(t=.115, v=.36, r=25, iris=('#fff2a0', '#8ac04a', '#1c4a1c')), gill=.22, mouth=dict(len=.065, slope=.08), tail=NIX)


# ================= pälsöringen =================
def tofs(b, x, y, v, l, w, farg, ljus='rgba(255,255,255,.4)', boj=0):
    K = kurva(x, y, v, l, boj, 8); br = [w * .5 * min(1, i / 1.8) ** .6 * (1 - max(0, (i - 1.8) / 6.2) ** 1.5) for i in range(9)]; up = [(px - math.sin(r(d)) * q, py - math.cos(r(d)) * q) for (px, py, d), q in zip(K, br)]; ne = [(2 * k[0] - u[0], 2 * k[1] - u[1]) for k, u in zip(K, up)]
    return f'<path d="M {P(up + ne[::-1])} Z" fill="{farg}"/><path d="M {P(up[1:7])}" fill="none" stroke="{ljus}" stroke-width="{w*.13:.1f}"/>', K[-1][:2]


def pals(b, ta, tb, n, lang, bredd, farger, va=-1.0, vb=1.0, ner=8, skugga=None):      # tofsar längs kroppen, de närmast huvudet överst
    F, R, s = b.F, b.F.rng, ''; P_ = sorted(((R.uniform(ta, tb), R.uniform(va, vb)) for _ in range(n)), reverse=True)
    for t, v in P_:
        x, y = F.pkt(t, v); m = 1 - abs(t - .4) * .5; f = farger[min(len(farger) - 1, max(0, int((v + 1) / 2 * len(farger) + R.uniform(-.8, .8))))]; q, e = tofs(b, x + lang * .4, y, 180 + v * ner + R.uniform(-13, 13) - (10 if v < -.8 else 0) + (14 if v > .8 else 0), lang * m * R.uniform(.75, 1.2), bredd * R.uniform(.8, 1.2), f, boj=R.uniform(-14, 14) + v * 8); s += q
        if abs(v) > .8: b.extra_pts.append(e)
    return s


def palsoring(b):
    F, R = b.F, b.F.rng; bak = fram = kropp = ''; V = ['#8aa6bc', '#b8cede', '#dbe8f0', '#f2f7fa', '#ffffff', '#f6f3ee', '#dcd8d4']; px, cy = F.ped_x, F.axis(1)
    for i in [0, 12, 1, 11, 2, 10, 3, 9, 4, 8, 5, 7, 6]: k = i / 12 * 2 - 1; bak += lock(b, px + 40, cy + k * 26, 180 - k * 54, 250 - 46 * abs(k) + R.uniform(-12, 12), 62, '#a8c0d2', '#ffffff', k * 40, 12 * (1 if k > 0 else -1), 'rgba(255,255,255,.8)')
    for i in range(15): x, y = rygg(b, .27 + i * .03, 24); bak += lock(b, x, y, 118 + i * 2 + R.uniform(-6, 6), 92 + 58 * math.sin(math.pi * (.15 + .8 * i / 14)), 46, '#7f9cb4', '#f4f9fc', 44, 10, 'rgba(255,255,255,.7)')
    for t0, n, l in ((.4, 6, 118), (.68, 7, 112)):
        for i in range(n): x, y = buk(b, t0 + i * .018, 22); bak += lock(b, x, y, 240 - i * 4, l - i * 6, 40, '#b8cada', '#ffffff', -32, 9, 'rgba(255,255,255,.7)')
    fram += pals(b, .235, 1.02, 1300, 62, 15, V)
    for _ in range(46): t = R.uniform(.26, .94); x, y = F.pkt(t, R.uniform(-.75, .3)); q = R.uniform(7, 12); fram += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{q*1.2:.0f}" ry="{q:.0f}" fill="{R.choice(("#c8504a", "#5a88b0", "#e88a6a"))}" opacity=".5" filter="url(#b4)"/>'      # öringens prickar lyser igenom
    for i in range(6): x, y = F.pkt(.245, .3); fram += lock(b, x - i * 4, y - 10 + i * 9, 196 + i * 11, 128 - i * 8, 34, '#c4d6e4', '#ffffff', -20, 9, 'rgba(255,255,255,.8)')
    kr = sorted([(R.uniform(.185, .25), R.uniform(-1, 1)) for _ in range(120)], reverse=True)      # halskragen
    for t, v in kr: x, y = F.pkt(t, v); q, e = tofs(b, x + 22, y, 180 + v * 26 + R.uniform(-12, 12), R.uniform(64, 104), 22, R.choice(V[2:]), boj=v * 26); b.extra_pts.append(e); fram += q
    for i in range(9): x, y = rygg(b, .105 + i * .011, 16); fram += lock(b, x, y, 96 + i * 7, 70 - abs(i - 3) * 5, 24, '#a8c0d2', '#ffffff', 50, 10, 'rgba(255,255,255,.8)')      # lugg
    for i in range(5): x, y = F.pkt(.045 + i * .013, .9); fram += lock(b, x, y - 6, 256 - i * 6, 66 - i * 5, 20, '#c4d6e4', '#ffffff', -26, 8, 'rgba(255,255,255,.8)')      # skägg
    fram += bryn_pals(b, .108, .4)
    for _ in range(12): fram += stjarna(*F.pkt(R.uniform(.1, 1), R.uniform(-.9, .9)), R.uniform(8, 15), '#ffffff', R.uniform(.7, 1))
    return bak, kropp, fram


def bryn_pals(b, t, v): x, y = b.F.pkt(t, -v); return ''.join(tofs(b, x + 30 - i * 9, y - 32 - (3 - abs(i - 3)) * 1.5, 150 + i * 6, 38, 13, '#ffffff' if i % 2 else '#cfdfea')[0] for i in range(7))


S('palsoringen', 'Pälsöringen', 'Salvelinus pilosus', 200, 500, 4.9, .72, [.887, .436], palsoring, ped_x=330, seed=11,
  profil=[(0, 14, 14), (.03, 42, 38), (.08, 72, 66), (.17, 106, 98), (.33, 134, 128), (.5, 130, 128), (.67, 104, 102), (.83, 68, 66), (1, 46, 45)],
  body=[(0, '#4a6a84'), (.25, '#7a9ab2'), (.46, '#b4cad8'), (.7, '#f2dcd0'), (1, '#fdf4ee')], scales=(12, .2), sheen=.5, inner=.4, eye=dict(t=.108, v=.4, r=25, iris=('#bff0ff', '#3a9ad8', '#12406a')), gill=.0, mouth=dict(len=.085, slope=.03, lips='#e8b0a8'), gill_col='#f0a0a0', tail=NIX)


# ================= guldgrävaren =================
GULDF = ('#fff6b8', '#f8c832', '#b8780e', '#6a3e06')
def klimp(b, x, y, st, fro=0):      # en guldklimp med slipade ytor
    R = random.Random(fro); n = 8; K = [(x + math.cos(i / n * 6.283 + fro) * st * (q := R.uniform(.74, 1.12)), y + math.sin(i / n * 6.283 + fro) * st * q * .84) for i in range(n)]; m = (x - st * .16, y - st * .18); I = [lerp_(k, m, .48) for k in K]; b.extra_pts += K
    s = f'<ellipse cx="{x:.0f}" cy="{y+st*.12:.0f}" rx="{st*1.15:.0f}" ry="{st:.0f}" fill="rgba(20,12,4,.6)" filter="url(#b4)"/>'
    for i in range(n): j = (i + 1) % n; a = math.atan2((K[i][1] + K[j][1]) / 2 - y, (K[i][0] + K[j][0]) / 2 - x); l = .5 - .5 * math.sin(a + .7); s += f'<path d="M {P([K[i], K[j], I[j], I[i]])} Z" fill="{GULDF[0] if l > .8 else GULDF[1] if l > .42 else GULDF[2]}" stroke="rgba(110,60,0,.4)" stroke-width="1.2"/>'
    return s + f'<path d="M {P(I)} Z" fill="{lin(b, x, y - st*.6, x, y + st*.4, [(0, GULDF[0]), (1, GULDF[1])])}" stroke="rgba(110,60,0,.3)" stroke-width="1"/>' + stjarna(x - st * .3, y - st * .4, st * .42, '#ffffff', .95)


def sten(b, x, y, v, l, w, R):      # ett vasst stycke berg, med guld i sprickan
    q = lambda u, k: (x + math.cos(r(v)) * l * u + math.sin(r(v)) * w * k, y - math.sin(r(v)) * l * u + math.cos(r(v)) * w * k); A = [q(-.1, -.5), q(.5, -.52), q(.92, -.16), q(1, .1), q(.62, .46), q(-.1, .5)]; m = [q(-.1, .04), q(.56, 0)]; b.extra_pts += A
    return f'<path d="M {P(A)} Z" fill="#5a5450" stroke="rgba(15,10,8,.55)" stroke-width="2"/><path d="M {P([A[0], A[1], m[1], m[0]])} Z" fill="#8a827a"/><path d="M {P([A[1], A[2], A[3], m[1]])} Z" fill="#a89e92"/><path d="M {P([m[0], m[1], A[3], A[4], A[5]])} Z" fill="#443e3c"/>' + sken('M ' + P([q(-.05, .1), q(.3, -.06), q(.5, .12), q(.8, -.02)]), '#f8b820', 3, '#fff0a0')


def guld(b):
    F, R = b.F, b.F.rng; bak = fram = kropp = ''; px, cy = F.ped_x, F.axis(1)
    for i in range(12): x, y = rygg(b, .3 + i * .055, 20); bak += sten(b, x, y, 112 + i * 3 + R.uniform(-9, 9), 74 + 62 * math.sin(math.pi * (.2 + .7 * i / 11)) + R.uniform(-14, 14), 56, R)
    for v, l in ((132, 176), (228, 176), (150, 214), (210, 214), (166, 190), (194, 190)): bak += sten(b, px + 24, cy + (180 - v) * -.5, v, l, 62, R)
    for t, n in ((.44, 3), (.72, 3)):
        for i in range(n): x, y = buk(b, t + i * .032, 18); bak += sten(b, x, y, 246 - i * 8, 96 - i * 12, 44, R)
    for _ in range(80): x, y = F.pkt(R.uniform(.2, 1), R.uniform(-1, 1)); q = R.uniform(16, 44); kropp += f'<path d="M {P([(x + math.cos(a * 1.05 + 1) * q * R.uniform(.7, 1.2), y + math.sin(a * 1.05 + 1) * q * .7 * R.uniform(.7, 1.2)) for a in range(6)])} Z" fill="{R.choice(("#2e2a2a", "#8a8078", "#a89c90", "#4a4442"))}" opacity=".4"/>'
    for x0, v0, a, l in ((.96, -.3, 8, 520), (.9, .35, -6, 460), (.62, .75, 14, 330), (.98, .1, 2, 300), (.6, -.66, -10, 280)):
        d, pts = blixt(R, *F.pkt(x0, v0), a, l, 16, .3); kropp += sken(d, '#ffb81a', 6, '#fff3a8')
        for k in (4, 9, 13):
            if k < len(pts): kropp += sken(blixt(R, *pts[k], R.choice((58, -58)) + R.uniform(-20, 20), R.uniform(50, 100), 5)[0], '#ffb81a', 3.4, '#fff3a8')
    for i, (t, v, st) in enumerate(((.3, -.35, 34), (.42, .3, 40), (.55, -.42, 32), (.66, .2, 30), (.78, -.2, 25), (.9, .18, 20), (.34, .68, 25), (.53, .74, 22), (.45, -.78, 24))): fram += klimp(b, *F.pkt(t, v), st, i + 2)
    for i in range(5): x, y = F.pkt(.25 + i * .004, .5 + i * .06); fram += sten(b, x, y, 206 + i * 13, 108 - i * 8, 34, R)
    # hjälmen med lampan
    x, y = F.pkt(.105, -1); hj = lin(b, 0, -110, 0, 20, [(0, '#ffe27a'), (.45, '#e8a81c'), (1, '#8a5408')]); b.extra_pts += [(x - 130, y - 110), (x + 184, y - 130)]
    fram += tr(x - 4, y + 34, 17, f'<path d="M -112 6 C -112 -74, -60 -116, 0 -118 C 60 -116, 104 -76, 106 -4 Z" fill="{hj}" stroke="rgba(70,40,0,.6)" stroke-width="2.5"/><path d="M -30 -112 Q 0 -126 26 -113 Q 20 -50 22 0 L -26 2 Q -26 -60 -30 -112 Z" fill="#fff0a0" opacity=".45"/><path d="M -138 12 Q 0 -30 142 -2 Q 150 10 134 16 Q 0 -4 -132 28 Q -148 22 -138 12 Z" fill="{lin(b, 0, -20, 0, 26, [(0, "#ffd95a"), (1, "#a8680c")])}" stroke="rgba(70,40,0,.6)" stroke-width="2.5"/>'
                   f'<circle cx="66" cy="-58" r="74" fill="#fff4b0" opacity=".45" filter="url(#b16)"/><circle cx="62" cy="-56" r="31" fill="#6a6058" stroke="#2a2420" stroke-width="3"/><circle cx="66" cy="-56" r="23" fill="{rad(b, 62, -62, 26, [(0, "#ffffff"), (.5, "#fff6b8"), (1, "#ffc83a")])}"/>') + stjarna(x + 78, y - 6, 34, '#ffffff', .9)
    for i in range(16): t = .03 + i * .0105; x, y = F.pkt(t, .82); fram += lock(b, x, y - 8, 262 - i * 2.4 + R.uniform(-6, 6), 74 + 42 * math.sin(math.pi * i / 15) + R.uniform(-16, 16), 26, '#8a5a34', '#d8a468', -22, 9, 'rgba(255,230,190,.6)')      # skägget
    fram += slits(b, .118, .28, 19, ('#fffbd0', '#ffc81c', '#8a4a00')) + bryn(b, .118, .28, 19, '#3a3230', 14)
    return bak, kropp, fram


S('guldgravaren', 'Guldgrävaren', 'Ictalurus aurifossor', 600, 1500, 5, .74, [.805, .485], guld, ped_x=330, seed=19,
  profil=[(0, 26, 28), (.025, 58, 54), (.07, 96, 84), (.16, 136, 122), (.3, 154, 142), (.46, 148, 140), (.64, 114, 112), (.82, 74, 72), (1, 52, 50)],
  body=[(0, '#2c2828'), (.3, '#56504c'), (.55, '#7a726a'), (.8, '#a09484'), (1, '#c8baa4')], scales=(8, 0), sheen=.36, inner=.65, eye=dict(t=.118, v=.28, **INGET), gill=.225, gill_col='#ffb020', mouth=dict(len=.085, slope=.04, drop=8), tail=NIX)


# ================= bergaväktaren =================
def topp(b, x, y, h, w, R, sno=.42):      # en bergstopp med sol på ena sidan och snö överst
    T = (x + w * .04, y - h); L, H = (x - w * .56, y + 14), (x + w * .56, y + 14); b.extra_pts += [T, L, H]; n = 7
    def kant(A, B, sg): return [lerp_(A, B, i / n) if i in (0, n) else (lerp(A[0], B[0], i / n) + sg * R.uniform(-3, w * .035), lerp(A[1], B[1], i / n) + R.uniform(-4, 4)) for i in range(n + 1)]
    v, hk = kant(T, L, -1), kant(T, H, 1); as_ = [T] + [(x + w * .04 + (.05 * w if i % 2 else -.04 * w), y - h + h * i / 6) for i in range(1, 6)] + [(x, y + 14)]
    s = f'<path d="M {P(v + as_[::-1])} Z" fill="{lin(b, 0, y - h, 0, y, [(0, "#6a7488"), (1, "#39424e")])}"/><path d="M {P(hk + as_[::-1])} Z" fill="{lin(b, 0, y - h, 0, y, [(0, "#a8b0bc"), (1, "#66707a")])}"/>'
    m = [lerp_(T, L, sno), lerp_(T, L, sno * .72), (lerp(T[0], L[0], .16), T[1] + h * sno * 1.02), (T[0], T[1] + h * sno * .62), (lerp(T[0], H[0], .14), T[1] + h * sno * 1.1), (lerp(T[0], H[0], .26), T[1] + h * sno * .66), lerp_(T, H, sno * .98)]
    return s + f'<path d="M {P([T] + m[:1] + [m[2], m[3]])} Z" fill="#c4d6e6"/><path d="M {P([T, m[3], m[4], m[5], m[6]])} Z" fill="#ffffff"/><path d="M {P(v[::-1] + hk[1:])}" fill="none" stroke="rgba(20,26,36,.4)" stroke-width="2"/>'


def gran(b, x, y, h, lut=0, farg=('#5a9a5e', '#2a6440', '#123a28')):
    b.extra_pts.append((x, y - h)); s = f'<path d="M {-h*.035:.1f} 4 L {h*.035:.1f} 4 L 0 {-h*.4:.1f} Z" fill="#4a3018"/>'
    for i in range(5): u = i / 5; w = h * .27 * (1 - u * .78); y0 = -h * (.1 + u * .72); s += f'<path d="M {-w:.1f} {y0:.1f} Q {-w*.3:.1f} {y0-h*.1:.1f} 0 {y0-h*.29:.1f} Q {w*.3:.1f} {y0-h*.1:.1f} {w:.1f} {y0:.1f} Q {w*.5:.1f} {y0+h*.02:.1f} {w*.3:.1f} {y0-h*.015:.1f} Q 0 {y0+h*.04:.1f} {-w*.34:.1f} {y0-h*.012:.1f} Q {-w*.55:.1f} {y0+h*.02:.1f} {-w:.1f} {y0:.1f} Z" fill="{lin(b, -w, 0, w, 0, [(0, farg[2]), (.6, farg[1]), (1, farg[0])])}"/>'
    return tr(x, y, lut, s)


def berg(b):
    F, R = b.F, b.F.rng; bak = fram = kropp = ''; px, cy = F.ped_x, F.axis(1)
    for t, h, w in ((.86, 84, 130), (.24, 116, 150), (.75, 128, 170), (.33, 178, 190), (.62, 196, 220), (.46, 246, 260)): x, y = rygg(b, t, 26); bak += topp(b, x, y, h, w, R)
    VAT = ['#1c6a9a', '#5ab4dc', '#e4f8ff']
    bas = [(px + 24, cy + d) for d in (-40, -26, -9, 9, 26, 40)]; bak += sloja(b, bas, [(px - 118, cy - 190), (px - 206, cy - 128), (px - 176, cy - 34), (px - 176, cy + 34), (px - 206, cy + 128), (px - 118, cy + 190)], VAT, 0, (.95, .85), 'rgba(255,255,255,.6)', kant='#ffffff', bagar=.16, sw=3)
    for t, n, l in ((.42, 6, 100), (.68, 6, 96)): bas = flik(b, t, t + .085, n, 10, -1); bak += sloja(b, bas, [(x - 26 - i * 14, y + l - i * 11) for i, (x, y) in enumerate(bas)], VAT, .04, (.95, .85), 'rgba(255,255,255,.55)', kant='#ffffff')
    # klippans skikt, och älven som faller nerför sidan
    for v in (-.62, -.36, -.08, .22, .52): kropp += W_svep(b, [(.23, v + R.uniform(-.05, .05)), (.4, v + R.uniform(-.09, .09)), (.6, v + R.uniform(-.09, .09)), (.8, v), (1, v)], 7, '#2c343e', .5) + W_svep(b, [(.23, v - .07), (.42, v - .05), (.62, v - .09), (1, v - .06)], 5, '#d4dae0', .3)
    for _ in range(60): x, y = F.pkt(R.uniform(.22, 1), R.uniform(-.9, .9)); q = R.uniform(10, 30); kropp += f'<path d="M {x:.0f} {y:.0f} l {q:.0f} {-q*.5:.0f} l {q*.5:.0f} {q*.6:.0f} Z" fill="{R.choice(("#29313b", "#aeb6be", "#8a949e"))}" opacity=".35"/>'
    d = 'M ' + ' '.join(f'{x:.0f} {y:.0f}' for x, y in [F.pkt(.4, -1)]) + ' C ' + ', '.join(f'{x:.0f} {y:.0f}' for x, y in [F.pkt(.43, -.4), F.pkt(.36, -.1), F.pkt(.43, .2)]) + ' S ' + ', '.join(f'{x:.0f} {y:.0f}' for x, y in [F.pkt(.6, .3), F.pkt(.68, .62)]) + ' S ' + ', '.join(f'{x:.0f} {y:.0f}' for x, y in [F.pkt(.85, .7), F.pkt(1, .2)])
    for w, c, o in ((78, '#123c5a', .4), (62, '#2a8ac4', .95), (40, '#6ac0ea', .8)): kropp += f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" opacity="{o}" stroke-linecap="round" filter="url(#b{1 if w == 62 else 4})"/>'
    for _ in range(9): dx = R.uniform(-22, 22); kropp += f'<path d="{d}" fill="none" stroke="{R.choice(("#ffffff", "#ffffff", "#d4f2ff", "#1c78b4"))}" stroke-width="{R.uniform(2, 5):.1f}" opacity="{R.uniform(.5, .9):.2f}" stroke-dasharray="{R.uniform(60, 190):.0f} {R.uniform(30, 90):.0f}" transform="translate({dx:.0f} {dx*.62:.0f})" stroke-linecap="round" filter="url(#b1)"/>'
    x, y = F.pkt(.41, .24); fram += ''.join(f'<circle cx="{x+R.uniform(-62, 40):.0f}" cy="{y+R.uniform(-20, 34):.0f}" r="{R.uniform(7, 18):.0f}" fill="#ffffff" opacity=".6" filter="url(#b4)"/>' for _ in range(16))      # skummet där fallet landar
    for t, v, h in ((.95, -.45, 40), (.88, -.3, 50), (.8, -.42, 58), (.74, -.2, 62), (.67, -.4, 70), (.56, -.3, 82), (.5, -.12, 88), (.33, -.42, 84), (.28, -.22, 82), (.3, .2, 88), (.35, .5, 84), (.26, .45, 74), (.52, .66, 66), (.45, .72, 72)): x, y = F.pkt(t, v); fram += f'<ellipse cx="{x:.0f}" cy="{y+4:.0f}" rx="{h*.3:.0f}" ry="{h*.09:.0f}" fill="#0c1a16" opacity=".5" filter="url(#b4)"/>' + gran(b, x, y + 4, h)
    for i in range(9): t = .085 + i * .018; x, y = rygg(b, t, 14); fram += gran(b, x, y, 54 + 34 * math.sin(math.pi * i / 8), 22 - i * 3)      # skog på huvudet
    bas = [(x - i * 5, y + i * 9) for i, (x, y) in enumerate([F.pkt(.225, .4)] * 5)]; fram += sloja(b, bas, [(bas[0][0] - 126 + i * 12, bas[0][1] + 6 + i * 27) for i in range(5)], VAT, 0, (.95, .85), 'rgba(255,255,255,.6)', kant='#ffffff')
    fram += slits(b, .115, .3, 21, ('#ffffff', '#6ad0ff', '#0e5a94')) + bryn(b, .115, .3, 21, '#2c343e', 14)
    for i in range(3): x, y = F.pkt(.6 - i * .1, -1); bak += f'<ellipse cx="{x:.0f}" cy="{y-70+i*14:.0f}" rx="{120-i*16}" ry="17" fill="#ffffff" opacity=".6" filter="url(#b8)"/>'
    return bak, kropp, fram


S('bergavaktaren', 'Bergaväktaren', 'Salmo montanus rex', 900, 2200, 5.4, .7, [.879, .546], berg, ped_x=322, seed=23,
  profil=[(0, 22, 26), (.025, 50, 52), (.07, 84, 84), (.16, 122, 124), (.3, 146, 148), (.46, 146, 148), (.64, 114, 116), (.82, 70, 70), (1, 48, 47)],
  body=[(0, '#39424e'), (.28, '#5c6672'), (.52, '#828c96'), (.72, '#a4adb4'), (.86, '#6e9468'), (1, '#4a7a4c')], scales=(8, 0), sheen=.4, inner=.6, eye=dict(t=.115, v=.3, **INGET), gill=.215, gill_col='#6ac0f0', mouth=dict(len=.11, slope=.06), tail=NIX)


# ================= alligatordraken =================
def tass(b, x, y, v, l, farg, n=4):      # en fot med simhud och klor
    T = [(x + math.cos(r(v + (i - (n - 1) / 2) * 24)) * l, y - math.sin(r(v + (i - (n - 1) / 2) * 24)) * l) for i in range(n)]; bx, by = x - math.cos(r(v)) * l * .95, y + math.sin(r(v)) * l * .95
    s = ''.join(horn(b, *q, v + (i - (n - 1) / 2) * 24, l * .42, l * .2, ('#fffbe8', '#e4d8a8', '#8a7a4a'), -18) for i, q in enumerate(T))
    nx, ny = math.sin(r(v)) * l * .3, math.cos(r(v)) * l * .3
    return s + f'<path d="M {bx-nx:.0f} {by-ny:.0f} Q {x-nx*1.2:.0f} {y-ny*1.2:.0f} {T[-1][0]:.0f} {T[-1][1]:.0f} ' + ''.join(f'Q {lerp((A[0]+B[0])/2, x, .34):.0f} {lerp((A[1]+B[1])/2, y, .34):.0f} {B[0]:.0f} {B[1]:.0f} ' for A, B in zip(T[::-1], T[::-1][1:])) + f'Q {x+nx*1.2:.0f} {y+ny*1.2:.0f} {bx+nx:.0f} {by+ny:.0f}" fill="{lin(b, bx, by, x + math.cos(r(v))*l, y - math.sin(r(v))*l, [(0, farg[0]), (.6, farg[1]), (1, farg[2])])}" stroke="rgba(10,20,6,.5)" stroke-width="2"/>' + ''.join(f'<path d="M {lerp(bx, x, .6):.0f} {lerp(by, y, .6):.0f} L {q[0]:.0f} {q[1]:.0f}" stroke="rgba(230,240,170,.35)" stroke-width="{l*.09:.0f}" stroke-linecap="round" filter="url(#b1)"/>' for q in T)


def gator(b):
    F, R = b.F, b.F.rng; bak = fram = kropp = ''; G = ('#c4d87a', '#5e8038', '#1e3014'); SEG = ['#1e3a1a', '#4a7a30', '#b8d860']
    n = 34; bas = flik(b, .3, .995, n, 10); tips = [(x - 22 - 10 * (i % 2), y - (34 + 92 * (i / n) ** 1.6) * (1 if i % 2 else .62)) for i, (x, y) in enumerate(bas)]; bak += sloja(b, bas, tips, SEG, 0, (.95, .9), 'rgba(10,24,6,.55)', kant='#e4f08a', bagar=.3, sw=3.4)
    px, cy = F.ped_x, F.axis(1); bas = [(px + 20, cy + d) for d in (-20, -12, -4, 4, 12, 20)]; bak += sloja(b, bas, [(px - 40, cy - 142), (px - 150, cy - 128), (px - 196, cy - 40), (px - 180, cy + 36), (px - 120, cy + 86), (px - 40, cy + 90)], SEG, 0, (.95, .9), 'rgba(10,24,6,.55)', kant='#e4f08a', bagar=.26, sw=4)
    n = 14; bas = flik(b, .66, .97, n, 10, -1); bak += sloja(b, bas, [(x - 18, y + (30 + 26 * math.sin(math.pi * i / 13)) * (1 if i % 2 else .7)) for i, (x, y) in enumerate(bas)], SEG, 0, (.95, .9), 'rgba(10,24,6,.5)', kant='#e4f08a', bagar=.28, sw=3)
    for t, v in ((.35, 236), (.63, 238)): x, y = F.pkt(t, .92); bak += tass(b, x - 24, y + 66, v - 8, 58, ('#24401c', '#3e6428', '#7a9a44'))
    for rad_ in range(3):      # ryggens benplåtar
        for i in range(20): t = .28 + i * .034; x, y = F.pkt(t, -.98 + rad_ * .3); s_ = (1.1 - t * .6) * (1 - rad_ * .16); kropp += f'<path d="M {x+17*s_:.0f} {y+7*s_:.0f} Q {x:.0f} {y-24*s_:.0f} {x-19*s_:.0f} {y+7*s_:.0f} Q {x:.0f} {y+15*s_:.0f} {x+17*s_:.0f} {y+7*s_:.0f} Z" fill="#2a4419" stroke="#a8c460" stroke-width="2" opacity=".9"/>'
    for t, v in ((.31, 232), (.59, 236)): x, y = F.pkt(t, .55); fram += f'<path d="M {x+40:.0f} {y-26:.0f} Q {x+44:.0f} {y+44:.0f} {x-12:.0f} {y+76:.0f} Q {x-34:.0f} {y+92:.0f} {x-52:.0f} {y+58:.0f} Q {x-26:.0f} {y+20:.0f} {x-44:.0f} {y-20:.0f} Q {x:.0f} {y-52:.0f} {x+40:.0f} {y-26:.0f} Z" fill="{lin(b, x, y - 40, x, y + 90, [(0, "#5e8038", 0), (.35, "#547632", .95), (1, "#3e6428")])}"/>' + tass(b, x - 60, y + 100, v - 12, 62, ('#3e6428', '#54782e', '#9ab850'))
    for i in range(24): t = .012 + i * .0092; x, y = F.pkt(t, .14); h = 21 * (.7 + .5 * ((i * 5) % 3) / 2); fram += f'<path d="M {x-6:.0f} {y-1:.0f} L {x+1:.0f} {y+h:.0f} L {x+6:.0f} {y-1:.0f} Z" fill="#fffdf0" stroke="rgba(60,50,20,.55)" stroke-width="1.2"/>'
    for i in range(20): t = .02 + i * .0096; x, y = F.pkt(t, .3); h = 16 * (.7 + .5 * ((i * 7) % 3) / 2); fram += f'<path d="M {x-5:.0f} {y+1:.0f} L {x:.0f} {y-h:.0f} L {x+5:.0f} {y+1:.0f} Z" fill="#fffdf0" stroke="rgba(60,50,20,.55)" stroke-width="1.2"/>'
    H = ('#f4f0c0', '#b8a860', '#4a4420')
    for i in range(3): x, y = rygg(b, .262 + i * .02, 14); fram += horn(b, x, y, 144 + i * 7, 122 - i * 26, 28 - i * 4, H, 30, 6)
    for i in range(3): x, y = F.pkt(.27 + i * .012, .1 + i * .3); fram += horn(b, x, y, 186 + i * 12, 58 - i * 8, 18, H, -14)
    fram += mossa(b, .33, .84, 190, (8, 20), ('#4a6a24', '#6e9434', '#94b84a', '#c0d878'), .1)
    for _ in range(26): t = R.uniform(.34, .84); x, y = rygg(b, t, R.uniform(4, 26)); q, e = tofs(b, x, y, 268 + R.uniform(-10, 10), R.uniform(30, 86), 7, R.choice(('#7a9450', '#94a86a', '#5e7a3a')), 'rgba(236,246,200,.35)', R.uniform(-16, 16)); fram += q      # det som hänger ner
    for _ in range(26): x, y = R.uniform(px, F.x(.05)), CY + R.choice((-1, 1)) * R.uniform(120, 200); bak += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{(q := R.uniform(3, 6))*3:.0f}" fill="#e8ff6a" opacity=".5" filter="url(#b8)"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{q:.1f}" fill="#fbffd0"/>'; b.extra_pts.append((x, y))      # eldflugor
    fram += slits(b, .225, .74, 22, ('#fdffa0', '#d8e01c', '#5a6a00')) + bryn(b, .225, .74, 22, '#1e3014', 10); nx, ny = F.pkt(.012, -.9); fram += f'<ellipse cx="{nx:.0f}" cy="{ny-2:.0f}" rx="17" ry="11" fill="#3e5c26"/><ellipse cx="{nx+3:.0f}" cy="{ny-3:.0f}" rx="6" ry="4" fill="#0c1206"/>'
    return bak, kropp, fram


S('alligatordraken', 'Alligatordraken', 'Alligator draconis', 1000, 2600, 6.2, .82, [.789, .317], gator, ped_x=-60, seed=31,
  profil=[(0, 26, 24), (.012, 34, 30), (.05, 34, 34), (.1, 34, 40), (.155, 44, 50), (.2, 74, 66), (.235, 92, 80), (.29, 96, 98), (.42, 116, 116), (.56, 108, 108), (.72, 74, 74), (.87, 42, 42), (1, 24, 24)],
  body=[(0, '#1c2e14'), (.28, '#36541f'), (.52, '#5e8038'), (.72, '#a4b45a'), (.86, '#e0d898'), (1, '#f4eec4')], scales=(24, .7), sheen=.4, inner=.6, pattern=[('rutnat', '#16260e', 25, 3.6, .45, .27, .99, -.95, .3)], eye=dict(t=.225, v=.74, **INGET), gill=0, mouth=dict(len=.215, slope=.0, drop=-2), tail=NIX)


# ================= fallens ande =================
def forsen(b):
    F, R = b.F, b.F.rng; bak = fram = kropp = ''; px, cy = F.ped_x, F.axis(1); B1, B2 = ['#1c8ac4', '#4ac0e4', '#0e6aa8', '#7adcf0'], ['#ffffff', '#dff8ff', '#c4f0ff']
    x0, y0 = F.x(.52), CY + 60      # regnbågen över ryggen
    for i, c in enumerate(('#ff5a5a', '#ffa03a', '#ffe64a', '#5ad86a', '#4aa8ff', '#a06aff')): q = 366 - i * 19; bak += f'<path d="M {x0-q*1.05:.0f} {y0:.0f} A {q*1.05:.0f} {q:.0f} 0 0 1 {x0+q*1.05:.0f} {y0:.0f}" fill="none" stroke="{lin(b, 0, y0 - 300, 0, y0 - 40, [(0, c, 1), (.5, c, .8), (1, c, 0)])}" stroke-width="21" opacity=".72" filter="url(#b4)"/>'
    b.extra_pts += [(x0 - 390, y0 - 100), (x0, y0 - 376), (x0 + 390, y0 - 100)]
    for i in [0, 16, 1, 15, 2, 14, 3, 13, 4, 12, 5, 11, 6, 10, 7, 9, 8]: k = i / 16 * 2 - 1; bak += lock(b, px + 44, cy + k * 34, 180 - k * 62, 300 - 60 * abs(k) + R.uniform(-22, 22), 58, R.choice(B1), R.choice(B2), k * 58, 16 * (1 if k > 0 else -1), 'rgba(255,255,255,.75)')
    for i in range(22): x, y = rygg(b, .17 + i * .032, 24); bak += lock(b, x, y, 104 + i * 2.6 + R.uniform(-6, 6), 116 + 92 * math.sin(math.pi * (.12 + .8 * i / 21)), 52, B1[i % 4], B2[i % 3], 70, 12, 'rgba(255,255,255,.75)')
    for t0, n, l in ((.36, 8, 170), (.64, 9, 150)):
        for i in range(n): x, y = buk(b, t0 + i * .017, 22); bak += lock(b, x, y, 238 - i * 4, l - i * 7, 42, B1[i % 4], B2[i % 3], -46, 10, 'rgba(255,255,255,.7)')
    for i in range(20): v = -.9 + i * .092; kropp += W_svep(b, [(.2, v), (.36, v + R.uniform(-.14, .14)), (.55, v + R.uniform(-.14, .14)), (.76, v + R.uniform(-.1, .1)), (1.02, v * .9)], R.uniform(5, 17), R.choice(('#ffffff', '#c8f4ff', '#0e78b4', '#5ad0f0')), R.uniform(.35, .75), 'b1')      # strömmarna längs sidan
    for i in range(7): x, y = F.pkt(.235 + i * .004, .1 + i * .09); fram += lock(b, x, y, 192 + i * 9, 168 - i * 8, 36, B1[i % 4], '#ffffff', -26, 12, 'rgba(255,255,255,.8)')
    for i in range(9): x, y = rygg(b, .06 + i * .013, 16); fram += lock(b, x, y, 84 + i * 8, 92 - abs(i - 4) * 6, 30, B1[i % 4], '#ffffff', 72, 12, 'rgba(255,255,255,.8)')
    for _ in range(70):      # stänk
        x, y = R.uniform(px - 230, F.x(.02)), CY + R.choice((-1, 1)) * abs(R.gauss(0, 1)) * 60 + R.choice((-150, 150)); q = R.uniform(3, 9)
        if abs(y - CY) < 330: bak += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{q:.1f}" fill="#e8fbff" stroke="#5ac4e8" stroke-width="1.6" opacity=".9"/><circle cx="{x-q*.3:.0f}" cy="{y-q*.35:.0f}" r="{q*.3:.1f}" fill="#fff"/>'
    b.extra_pts += [(px - 262, cy + 150), (px, cy + 212)]
    for i in range(6): bak += f'<ellipse cx="{px-150+i*64:.0f}" cy="{cy+150-abs(i-2)*10:.0f}" rx="86" ry="32" fill="#ffffff" opacity=".5" filter="url(#b16)"/>'      # dimman
    for _ in range(12): fram += stjarna(*F.pkt(R.uniform(.25, .95), R.uniform(-.7, .6)), R.uniform(9, 19), '#ffffff', R.uniform(.7, 1))
    return bak, kropp, fram


S('fallensande', 'Fallens ande', 'Salmo cataractae', 300, 800, 5.2, .6, [.892, .532], forsen, ped_x=372, seed=40,
  profil=[(0, 12, 14), (.03, 42, 38), (.08, 74, 66), (.17, 108, 100), (.33, 136, 130), (.5, 130, 128), (.67, 100, 98), (.83, 64, 63), (1, 46, 45)],
  body=[(0, '#0a4a7c'), (.25, '#1c86ba'), (.48, '#5ac6e4'), (.72, '#b8eef8'), (1, '#ffffff')], scales=(20, .25), sheen=.7, inner=.36, belly_shade=.12, eye=dict(t=.112, v=.38, r=25, iris=('#ffffff', '#6ae0ff', '#0a5a9a'), pupil=.5), gill=.21, gill_col='#5ad0f0', mouth=dict(len=.075, slope=.02), tail=NIX)


# ================= orkanhajen =================
def virvel(x, y, st, v0=0, sg=1, varv=2.2, platt=.62, n=46):
    pts = [(x + math.cos(v0 + sg * u * varv * 6.283) * st * u ** .8, y + math.sin(v0 + sg * u * varv * 6.283) * st * u ** .8 * platt) for u in (i / n for i in range(3, n + 1))]; return f'M {pts[0][0]:.1f} {pts[0][1]:.1f} ' + catmull(pts)


def orkanen(x, y, st, v0=0, sg=1, op=1):      # stormen sedd uppifrån: molnarmar som snurrar runt ett lugnt öga
    s = f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{st*1.04:.0f}" ry="{st*.66:.0f}" fill="#cfe4ee" opacity=".32" filter="url(#b8)"/>'
    for i in range(3): d = virvel(x, y, st, v0 + i * 2.094, sg, .95); s += f'<path d="{d}" fill="none" stroke="#dcecf4" stroke-width="{st*.24:.1f}" opacity=".6" stroke-linecap="round" filter="url(#b4)"/><path d="{d}" fill="none" stroke="#ffffff" stroke-width="{st*.09:.1f}" opacity=".95" stroke-linecap="round" filter="url(#b1)"/>'
    return f'<g opacity="{op}">{s}<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{st*.15:.0f}" ry="{st*.1:.0f}" fill="#0c2034"/></g>'


def orkan(b):
    F, R = b.F, b.F.rng; bak = fram = kropp = ''; px, cy = F.ped_x, F.axis(1); M = ('#12283c', '#24506a', '#5a94a8')
    # stjärten är en tromb
    n = 15
    for sg in (-1, 1):
        for i in range(n)[::-1]:
            u = i / (n - 1); x, y = px + 34 - 184 * u - 40 * u * u, cy + sg * (10 + 216 * u ** 1.25) * (1 if sg < 0 else .8); w = 32 + 54 * u; b.extra_pts += [(x - w, y), (x + w, y - 12)]
            bak += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{w:.0f}" ry="{w*.34:.0f}" fill="{("#2c5a74", "#5e94a8", "#a8ccd8")[i % 3]}" opacity=".95" transform="rotate({sg*-24} {x:.0f} {y:.0f})"/><path transform="rotate({sg*-24} {x:.0f} {y:.0f})" d="M {x-w:.0f} {y:.0f} A {w:.0f} {w*.34:.0f} 0 0 0 {x+w:.0f} {y:.0f}" fill="none" stroke="#f0fafc" stroke-width="{4+u*5:.0f}" opacity=".85" filter="url(#b1)"/>'
    bak += skara(b, .3, .45, 232, 54, ('#12283c', '#1e4660', '#4a88a0'), flik=.16) + skara(b, .74, .82, 76, 20, M, flik=.3) + skara(b, .7, .79, 64, 20, M, False, flik=.3) + skara(b, .52, .6, 66, 18, M, False)
    x, y = rygg(b, .41); bak += orkanen(x - 32, y - 92, 58, .6, 1, .9)
    for t, v, st, a in ((.36, -.12, 104, .3), (.56, .06, 82, 1.4), (.73, -.06, 58, 2.6), (.87, .02, 38, .8)): kropp += orkanen(*F.pkt(t, v), st, a)
    for i in range(9): v = -.8 + i * .16; kropp += W_svep(b, [(.24, v), (.42, v - .1), (.6, v + .06), (.8, v - .04), (1, v)], R.uniform(3, 7), '#a8d0de', .35)
    for t, v, a, l in ((.3, .3, 200, 150), (.5, -.5, 170, 170), (.64, .4, 190, 120)): d, pts = blixt(R, *F.pkt(t, v), a, l, 9, .4); kropp += sken(d, '#8af0ff', 4, '#ffffff')
    fram += brost(b, .235, .6, 228, 84, 48, M); x, y = F.pkt(.235, .6); fram += orkanen(x - 66, y + 66, 34, 1, 1, .85)
    fram += hammare(b, 156, 92, ('#12283c', '#3a7088', '#a4ccd6'), '#eaf6fa', 0, .1, 1)
    for sg in (-1, 1): x, y = NOSE - 6 + 92 * (.62 - .35 * .85 - .2), F.cap_cy + 2 + 156 * .92 * sg; fram += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="30" fill="#8af0ff" opacity=".6" filter="url(#b8)"/><circle cx="{x:.0f}" cy="{y:.0f}" r="17" fill="{rad(b, x, y, 17, [(.1, "#ffffff"), (.5, "#6ae8ff"), (1, "#0a4a6a")])}" stroke="#08202e" stroke-width="3"/><path d="{virvel(x, y, 13, 0, 1, 1.4, 1)}" fill="none" stroke="#08202e" stroke-width="3" stroke-linecap="round"/>'
    for i in range(12): x, y = F.pkt(.085 + i * .0062, .74 + i * .006); h = 15 * (.7 + .5 * (i % 2)); fram += f'<path d="M {x-5:.0f} {y:.0f} L {x+1:.0f} {y+h:.0f} L {x+5:.0f} {y:.0f} Z" fill="#fff" stroke="rgba(20,30,40,.5)" stroke-width="1"/>'
    for _ in range(34):      # regnet som piskar
        x, y = R.uniform(px - 120, F.x(.1)), CY + R.choice((-1, 1)) * R.uniform(130, 236); bak += f'<path d="M {x:.0f} {y:.0f} l -30 9" stroke="#d8f0f8" stroke-width="{R.uniform(2, 4.4):.1f}" stroke-linecap="round" opacity=".85"/>'; b.extra_pts.append((x, y))
    return bak, kropp, fram


S('orkanhajen', 'Orkanhajen', 'Sphyrna tempestas', 1200, 2800, 5.8, .74, [.943, .366], orkan, ped_x=262, seed=52,
  profil=[(0, 26, 26), (.025, 44, 40), (.07, 68, 58), (.15, 96, 84), (.28, 122, 104), (.42, 124, 104), (.57, 102, 88), (.74, 62, 56), (.9, 34, 31), (1, 26, 25)],
  body=[(0, '#0a1a2a'), (.28, '#163a52'), (.5, '#2e6680'), (.62, '#8ab8c4'), (.8, '#d4e8ec'), (1, '#f4fbfc')], scales=(6, 0), sheen=.42, inner=.6, slut=1.2, gill=0, slits=(5, .195, .8), eye=dict(t=.05, v=.9, **INGET), mouth=dict(len=.09, slope=-.02, drop=58, back=.07), tail=NIX)


# ================= kaktusfisken =================
def taggar(b, x, y, n, l, v0=90, spr=130, farg='#fff6d8'):
    s = ''.join(f'<path d="M {x:.1f} {y:.1f} l {math.cos(r(v0 + (i / max(1, n - 1) - .5) * spr))*l:.1f} {-math.sin(r(v0 + (i / max(1, n - 1) - .5) * spr))*l:.1f}" stroke="{farg}" stroke-width="{max(1.6, l*.09):.1f}" stroke-linecap="round"/>' for i in range(n)); return s + f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{l*.16:.1f}" fill="#fffbe8"/>'


def blad(b, x, y, v, l, w, R, frukt=0):      # en platta från en fikonkaktus, med fästet i (x, y)
    q = lambda u, k: (x + math.cos(r(v)) * l * u + math.sin(r(v)) * w * k, y - math.sin(r(v)) * l * u + math.cos(r(v)) * w * k); K = [q(-.04, 0), q(.1, -.24), q(.42, -.48), (q(.76, -.46)), q(.97, -.2), q(1, .06), q(.93, .3), q(.66, .5), q(.34, .44), q(.08, .22)]; b.extra_pts += K; a = q(.5, -.5); c = q(.5, .5); d = mjuk(K, True)
    s = ''.join(f'<g>{(f := q(1.0 - abs(i - (frukt - 1) / 2) * .05, (i - (frukt - 1) / 2) * .3)) and ""}<ellipse cx="{f[0]:.0f}" cy="{f[1]:.0f}" rx="{w*.13:.0f}" ry="{w*.18:.0f}" fill="{rad(b, f[0]-3, f[1]-4, w*.2, [(0, "#ff9ac0"), (.6, "#d8246a"), (1, "#7a0e3a")])}" transform="rotate({90-v:.0f} {f[0]:.0f} {f[1]:.0f})"/></g>' for i in range(frukt)); b.extra_pts += [q(1.12, 0)] if frukt else []
    s += f'<path d="{d}" fill="{lin(b, *a, *c, [(0, "#a4dc7a"), (.45, "#5cb05a"), (1, "#1e6a44")])}" stroke="rgba(10,50,30,.5)" stroke-width="2"/>'
    for u, k in ((.2, 0), (.38, -.24), (.38, .22), (.55, 0), (.72, -.26), (.72, .26), (.88, 0), (.55, -.4), (.55, .4)): s += taggar(b, *q(u, k), 4, w * .15, v, 150)
    return s


def blomma(b, x, y, st, v=0, farg=('#fff0f6', '#ff7ab4', '#d81e74')):
    s = ''.join(f'<path transform="rotate({a})" d="M 0 {st*.1:.1f} C {-st*.34:.1f} {-st*.3:.1f}, {-st*.26:.1f} {-st*.8:.1f}, 0 {-st:.1f} C {st*.26:.1f} {-st*.8:.1f}, {st*.34:.1f} {-st*.3:.1f}, 0 {st*.1:.1f} Z" fill="{lin(b, 0, 0, 0, -st, [(0, farg[2]), (.5, farg[1]), (1, farg[0])])}" stroke="rgba(140,10,70,.35)" stroke-width="1.2"/>' for a in (-78, 78, -52, 52, -26, 26, 0)); vag(b, x, y, (-st, -st), (st, -st))
    return tr(x, y, v, s + ''.join(f'<path d="M 0 0 L {math.sin(r(a))*st*.42:.1f} {-math.cos(r(a))*st*.46:.1f}" stroke="#ffd83a" stroke-width="{st*.06:.1f}" stroke-linecap="round"/>' for a in range(-50, 51, 20)))


def kaktus(b):
    F, R = b.F, b.F.rng; bak = fram = kropp = ''; px, cy = F.ped_x, F.axis(1)
    for v, l, w, f in ((128, 178, 122, 2), (232, 178, 122, 2), (152, 226, 138, 3), (208, 226, 138, 3), (180, 200, 130, 0)): bak += blad(b, px + 30, cy + (180 - v) * -.5, v, l, w, R, f)
    for t, v, l, w, f in ((.76, 128, 122, 88, 2), (.62, 114, 168, 116, 3), (.47, 100, 186, 126, 3), (.34, 86, 142, 100, 2)): x, y = rygg(b, t, 24); bak += blad(b, x, y, v, l, w, R, f)
    for t, v, l in ((.44, 240, 124), (.7, 236, 116)): x, y = buk(b, t, 24); bak += blad(b, x, y, v, l, 86, R)
    n = 9      # ribborna: mörka fåror och ljusa åsar längs hela kroppen
    for i in range(n): v = -.88 + i * 1.76 / (n - 1); kropp += W_svep(b, [(.03, v * .8), (.2, v), (.45, v), (.7, v), (1.02, v)], 17, '#145a3c', .5, 'b4') + W_svep(b, [(.03, (v + .11) * .8), (.2, v + .11), (.45, v + .11), (.7, v + .11), (1.02, v + .11)], 10, '#d4f8a0', .5, 'b4')
    for i in range(n - 1):
        v = -.77 + i * 1.76 / (n - 1)
        for j in range(13):
            t = .25 + (j + (i % 2) * .5) * .057
            if t < .98: fram += taggar(b, *F.pkt(t, v), 5, 20 * (1.1 - t * .5) * R.uniform(.85, 1.2), 180 + R.uniform(-20, 20), 230)
    for i in range(15): x, y = rygg(b, .24 + i * .048, 3); fram += taggar(b, x, y, 4, 36, 104, 80)
    for i in range(14): x, y = buk(b, .24 + i * .05, 3); fram += taggar(b, x, y, 4, 32, 256, 80)
    for t, st, v in ((.275, 58, 8), (.4, 50, -12), (.55, 54, -14), (.69, 42, -20)): x, y = rygg(b, t, 14); fram += blomma(b, x, y, st, v)
    x, y = F.pkt(.25, .22); fram += blad(b, x, y, 204, 142, 84, R)
    # halsduken
    A = [F.pkt(.2 + .014 * math.sin(i / 10 * 3.14), -1 + i * .2) for i in range(11)]; B = [F.pkt(.238 + .014 * math.sin(i / 10 * 3.14), -1 + i * .2) for i in range(11)]; fram += f'<path d="M {P(A + B[::-1])} Z" fill="{lin(b, 0, A[0][1], 0, A[-1][1], [(0, "#8a1420"), (.4, "#e23a3a"), (1, "#a01c28")])}" stroke="rgba(70,0,10,.5)" stroke-width="2"/>' + ''.join(f'<circle cx="{lerp(a[0], c[0], .3 + .4*(i % 2)):.0f}" cy="{lerp(a[1], c[1], .5):.0f}" r="4.6" fill="#fff"/>' for i, (a, c) in enumerate(zip(A, B)))
    x, y = lerp_(A[-1], B[-1], .4); b.extra_pts.append((x - 40, y + 86)); fram += f'<path d="M {x+30:.0f} {y-14:.0f} L {x-58:.0f} {y+84:.0f} L {x-14:.0f} {y+66:.0f} L {x+20:.0f} {y+88:.0f} L {x+44:.0f} {y-8:.0f} Z" fill="#c82a32" stroke="rgba(70,0,10,.5)" stroke-width="2"/><circle cx="{x+32:.0f}" cy="{y-6:.0f}" r="19" fill="#e84a4a" stroke="rgba(70,0,10,.5)" stroke-width="2"/>'
    # cowboyhatten
    x, y = F.pkt(.12, -1); vag(b, x, y, (-190, -60), (180, -40), (0, -190)); hl = lin(b, 0, -170, 0, 0, [(0, '#e8b878'), (.55, '#b87a3e'), (1, '#6a3e1a')])
    fram += tr(x + 4, y + 26, 15, f'<path d="M -96 0 C -92 -70, -88 -146, -56 -158 C -36 -166, -18 -146, 0 -140 C 18 -146, 40 -166, 60 -156 C 90 -144, 92 -66, 96 0 Z" fill="{hl}" stroke="rgba(60,30,6,.6)" stroke-width="2.5"/><path d="M 0 -140 Q 6 -90 0 -40" stroke="rgba(60,30,6,.4)" stroke-width="9" fill="none" filter="url(#b4)"/><path d="M -98 -14 Q 0 8 98 -14 L 95 -42 Q 0 -20 -95 -42 Z" fill="#a01c28"/><path d="M -98 -14 Q 0 8 98 -14" stroke="#f8d85a" stroke-width="4" fill="none"/>'
                   f'<path d="M -186 -52 C -150 -6, -84 -10, 0 -6 C 84 -10, 146 -8, 184 -46 C 170 26, 92 34, 0 34 C -92 34, -168 26, -186 -52 Z" fill="{lin(b, 0, -40, 0, 34, [(0, "#d89a58"), (.6, "#a86a30"), (1, "#6a3e1a")])}" stroke="rgba(60,30,6,.6)" stroke-width="2.5"/><path d="M -168 -26 C -120 10, -70 4, 0 8 C 70 4, 120 8, 166 -22" stroke="rgba(255,230,180,.5)" stroke-width="5" fill="none" filter="url(#b1)"/>') + stjarna(x + 6, y - 6, 24, '#ffe27a', 1)
    return bak, kropp, fram


S('kaktusfisken', 'Kaktusfisken', 'Tetraodon saguaro', 250, 650, 4.6, .82, [.808, .54], kaktus, ped_x=470, seed=61,
  profil=[(0, 38, 40), (.02, 70, 66), (.06, 106, 100), (.14, 150, 146), (.28, 188, 186), (.44, 190, 190), (.6, 158, 160), (.76, 108, 110), (.9, 68, 68), (1, 54, 53)],
  body=[(0, '#1e6a44'), (.3, '#3c9656'), (.55, '#6cbc64'), (.8, '#aadc82'), (1, '#dcf4b4')], scales=(6, 0), sheen=.4, inner=.5, eye=dict(t=.105, v=.12, r=29, iris=('#ffe9a0', '#d88a2a', '#5a2a0a')), gill=0, mouth=dict(len=.085, slope=-.16, drop=34, lips='#ff8ab0'), tail=NIX)


# ================= hjulbåtsmalen =================
def hjulbat(b):
    F, R = b.F, b.F.rng; bak = fram = kropp = ''; px, cy = F.ped_x, F.axis(1); VITT = lambda y0, y1: lin(b, 0, y0, 0, y1, [(0, '#ffffff'), (.7, '#eef0ee'), (1, '#b8bcc0')])
    # hjulet
    hx, hy, hr = px - 92, cy - 6, 182; b.extra_pts += [(hx - hr - 50, hy), (hx, hy - hr - 20), (hx, hy + hr + 24)]; s = ''
    for i in range(12): s += f'<g transform="rotate({i*30})"><rect x="{hr*.66:.0f}" y="-34" width="{hr*.4:.0f}" height="68" rx="5" fill="{lin(b, 0, -34, 0, 34, [(0, "#f0705a"), (.5, "#c8281e"), (1, "#7a100e")])}" stroke="rgba(60,0,0,.5)" stroke-width="2"/><path d="M 0 0 L {hr:.0f} 0" stroke="#8a1612" stroke-width="10"/><path d="M 0 -2 L {hr:.0f} -2" stroke="#ff9a82" stroke-width="3" opacity=".7"/></g>'
    for q, w in ((.97, 13), (.62, 10)): s += f'<circle r="{hr*q:.0f}" fill="none" stroke="#7a100e" stroke-width="{w}"/><circle r="{hr*q:.0f}" fill="none" stroke="#ec5a46" stroke-width="{w*.5:.0f}"/>'
    bak += tr(hx, hy, 9, s + f'<circle r="30" fill="{rad(b, -8, -10, 34, [(0, "#fff0a8"), (.5, "#e0a828"), (1, "#7a4a08")])}" stroke="rgba(60,30,0,.6)" stroke-width="2.5"/>')
    for i in range(16): a = i / 16 * 6.283; bak += f'<circle cx="{hx-30+math.cos(a)*hr*1.02:.0f}" cy="{hy+hr*.86+math.sin(a)*24:.0f}" r="{R.uniform(12, 26):.0f}" fill="#f0fbff" opacity=".8" filter="url(#b1)"/>'
    # skorstenarna med rök, däcken med fönster och räcken
    x0, x1 = F.x(.8), F.x(.27); yd = F.yt(.44)
    for k, xs in enumerate((F.x(.42), F.x(.55))):
        for j in range(8): u = j / 7; q = 24 + 42 * u; sx, sy = xs - 26 - 210 * u ** 1.2, yd - 356 - 60 * u + 12 * math.sin(j * 2 + k); bak += f'<circle cx="{sx:.0f}" cy="{sy:.0f}" r="{q:.0f}" fill="{rad(b, sx - q*.3, sy - q*.4, q*1.3, [(0, "#ffffff"), (.6, "#dfe4ea"), (1, "#a4acb8")])}" opacity="{.95-u*.45:.2f}"/>'; b.extra_pts.append((sx - q, sy - q))
        bak += f'<path d="M {xs-19:.0f} {yd+10:.0f} L {xs-17:.0f} {yd-322:.0f} L {xs+17:.0f} {yd-322:.0f} L {xs+19:.0f} {yd+10:.0f} Z" fill="{lin(b, xs - 19, 0, xs + 19, 0, [(0, "#101216"), (.55, "#5a6068"), (.72, "#2c3036"), (1, "#0c0e12")])}"/><path d="M {xs-17:.0f} {yd-318:.0f} Q {xs-24:.0f} {yd-340:.0f} {xs-33:.0f} {yd-352:.0f} L {xs-22:.0f} {yd-344:.0f} L {xs-11:.0f} {yd-358:.0f} L {xs:.0f} {yd-344:.0f} L {xs+11:.0f} {yd-358:.0f} L {xs+22:.0f} {yd-344:.0f} L {xs+33:.0f} {yd-352:.0f} Q {xs+24:.0f} {yd-340:.0f} {xs+17:.0f} {yd-318:.0f} Z" fill="#e0a828" stroke="rgba(70,40,0,.6)" stroke-width="2"/>' + ''.join(f'<rect x="{xs-19:.0f}" y="{yd-h:.0f}" width="38" height="9" fill="#e0a828"/>' for h in (296, 214))
    for a, e, h0, h1, n in ((x0, x1, 0, 104, 9), (F.x(.71), F.x(.34), 104, 186, 6)):
        Y0, Y1 = yd + 60 - h0, yd + 50 - h1; bak += f'<rect x="{a:.0f}" y="{Y1:.0f}" width="{e-a:.0f}" height="{Y0-Y1+(70 if not h0 else 0):.0f}" fill="{VITT(Y1, Y0)}" stroke="rgba(60,66,74,.5)" stroke-width="2"/>'
        for i in range(n): xx = lerp(a, e, (i + .5) / n); hh = h1 - h0; bak += f'<path d="M {xx-14:.0f} {Y1+hh*.74:.0f} L {xx-14:.0f} {Y1+hh*.36:.0f} Q {xx:.0f} {Y1+hh*.18:.0f} {xx+14:.0f} {Y1+hh*.36:.0f} L {xx+14:.0f} {Y1+hh*.74:.0f} Z" fill="{lin(b, 0, Y1, 0, Y1 + hh, [(0, "#fff2b0"), (1, "#f0a832")])}" stroke="#7a5a34" stroke-width="3"/>'
        bak += f'<rect x="{a-16:.0f}" y="{Y1-13:.0f}" width="{e-a+32:.0f}" height="15" rx="4" fill="#c8281e" stroke="rgba(60,0,0,.5)" stroke-width="1.5"/>' + f'<path d="M {a-10:.0f} {Y1-40:.0f} L {e+10:.0f} {Y1-40:.0f} ' + ' '.join(f'M {xx:.0f} {Y1-40:.0f} l 0 28' for xx in [lerp(a - 8, e + 8, i / 24) for i in range(25)]) + '" stroke="#ffffff" stroke-width="4" fill="none"/>'
    a, e = F.x(.5) - 6, F.x(.36); Y1 = yd - 226; bak += f'<rect x="{a:.0f}" y="{Y1:.0f}" width="{e-a:.0f}" height="92" fill="{VITT(Y1, Y1+92)}" stroke="rgba(60,66,74,.5)" stroke-width="2"/><path d="M {a-14:.0f} {Y1+4:.0f} Q {(a+e)/2:.0f} {Y1-42:.0f} {e+14:.0f} {Y1+4:.0f} Z" fill="#1c3a6a"/>' + ''.join(f'<rect x="{lerp(a, e, u)-15:.0f}" y="{Y1+24:.0f}" width="30" height="34" fill="#ffe08a" stroke="#7a5a34" stroke-width="3"/>' for u in (.2, .5, .8))      # styrhytten
    for t, n in ((.46, 5), (.7, 5)): bas = flik(b, t, t + .075, n, 12, -1); bak += sloja(b, bas, [(x - 24 - i * 15, y + 94 - i * 13) for i, (x, y) in enumerate(bas)], ['#7a100e', '#d8382a', '#ff9a7a'], .05, (.95, .9), 'rgba(70,0,0,.5)')
    # skrovet: plankor, guldlist, livbojar
    for v in (-.5, -.14, .22, .56): kropp += W_svep(b, [(.23, v), (.5, v), (.8, v), (1.02, v)], 3, '#0c1c38', .5)
    for v, w, c in ((-.76, 26, '#ffffff'), (-.9, 12, '#e0a828'), (-.62, 9, '#e0a828'), (.68, 9, '#e0a828')): kropp += W_svep(b, [(.225, v), (.5, v), (.8, v), (1.02, v)], w, c, .95)
    for i in range(8): x, y = F.pkt(.27 + i * .092, .05); q = 30 - i * 2.4; fram += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{q:.0f}" fill="none" stroke="#fff" stroke-width="{q*.46:.0f}"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{q:.0f}" fill="none" stroke="#e0382a" stroke-width="{q*.46:.0f}" stroke-dasharray="{q*.785:.1f} {q*.785:.1f}"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{q*1.24:.0f}" fill="none" stroke="rgba(20,20,30,.5)" stroke-width="2"/><path d="M {x-q*.8:.0f} {y-q*.9:.0f} A {q*1.15:.0f} {q*1.15:.0f} 0 0 1 {x+q*.5:.0f} {y-q*1.05:.0f}" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="4" stroke-linecap="round"/>' if i % 2 == 0 else f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{q*.8:.0f}" fill="#e0a828" stroke="rgba(60,30,0,.7)" stroke-width="2"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{q*.56:.0f}" fill="{rad(b, x - 4, y - 5, q*.7, [(0, "#fffbe0"), (.6, "#ffd86a"), (1, "#d88a1c")])}"/>'
    fram += brost(b, .235, .7, 132, 66, 30, ('#7a100e', '#d8382a', '#ff9a7a'), 6)
    MES = ('#fff0a8', '#e0a828', '#7a4a08')
    for t, v, a, l, bj, w in ((.012, -.2, 196, 330, 56, 17), (.05, .85, 262, 128, -34, 11), (.085, .92, 256, 150, -34, 11), (.03, -.8, 118, 118, 70, 11)): x, y = F.pkt(t, v); fram += horn(b, x, y, a, l, w, MES, bj, 0, .5)
    # kaptensmössan
    x, y = F.pkt(.105, -1); vag(b, x, y, (-120, -100), (120, -80)); fram += tr(x - 4, y + 26, 15, f'<path d="M -84 -22 C -128 -58, -112 -112, -6 -114 C 104 -112, 122 -62, 84 -22 Z" fill="{VITT(-114, -20)}" stroke="rgba(50,56,66,.6)" stroke-width="2.5"/><path d="M -86 8 L -84 -28 Q 0 -44 84 -28 L 88 6 Q 0 -12 -86 8 Z" fill="#14264a"/><path d="M -85 -4 Q 0 -24 87 -6" stroke="#f0c040" stroke-width="6" fill="none"/><path d="M 4 -4 Q 70 -8 128 18 Q 122 34 98 34 Q 50 14 6 16 Z" fill="#0c1428" stroke="rgba(0,0,0,.5)" stroke-width="2"/><circle cx="8" cy="-52" r="19" fill="#f0c040" stroke="rgba(80,50,0,.6)" stroke-width="2"/><path d="M 8 -65 L 8 -40 M 0 -58 L 16 -58 M -3 -48 Q 8 -34 19 -48" stroke="#14264a" stroke-width="4" fill="none" stroke-linecap="round"/>')
    return bak, kropp, fram


S('hjulbatsmalen', 'Hjulbåtsmalen', 'Ictalurus navigator', 1000, 2400, 5.6, .8, [.885, .677], hjulbat, ped_x=330, seed=70,
  profil=[(0, 34, 40), (.02, 62, 66), (.06, 96, 94), (.14, 128, 124), (.26, 142, 142), (.44, 138, 146), (.62, 116, 122), (.8, 84, 84), (1, 58, 56)],
  body=[(0, '#1c3a6a'), (.3, '#2c5490'), (.56, '#3a68a8'), (.7, '#c8281e'), (.86, '#a01a14'), (1, '#6a0e0c')], scales=(6, 0), sheen=.42, inner=.55, eye=dict(t=.1, v=.3, r=26, iris=('#ffe9a0', '#d89a2a', '#4a2a08')), gill=.205, mouth=dict(len=.1, slope=-.06, drop=8, lips='#f0a088'), tail=NIX)


# ================= örnlaxen =================
def orn(b):
    F, R = b.F, b.F.rng; bak = fram = kropp = ''; px, cy = F.ped_x, F.axis(1); BR, VI = [(0, '#22130a'), (.4, '#4a2c16'), (.8, '#7a5230'), (1, '#b08a5a')], [(0, '#b8bcc4'), (.35, '#e8eaee'), (1, '#ffffff')]
    for a, l, bj in ((128, 206, 22), (232, 206, -22), (144, 258, 18), (216, 258, -18), (160, 290, 10), (200, 290, -10), (180, 300, 0)): bak += fjader(b, px + 40, cy + (180 - a) * -.42, a, l, 72, VI, bj, strimlor=18)
    for i in range(15): u = i / 14; x, y = rygg(b, .72 - i * .029, 26); bak += fjader(b, x, y, 164 - 50 * u, 172 + 176 * math.sin(math.pi * (.14 + .62 * u)), 62, BR, 20 - 10 * u, strimlor=16)      # vingen bakom
    for i in range(6): x, y = buk(b, .62 + i * .034, 18); bak += fjader(b, x, y, 230 - i * 4, 128 - i * 10, 44, BR if i % 2 else VI, -18, strimlor=10)
    for j in range(13):      # fjäderdräkten i rader: varje fjäder har ljus kant
        t0 = .99 - j * .062
        for i in range(9):
            v = -.96 + i * .24 + (j % 2) * .12; x, y = F.pkt(t0, v); q = 48 * (1.12 - t0 * .5); f = R.choice(('#3a2210', '#4e3018', '#5e3c20', '#2c190c')); kropp += f'<path d="M {x+q*.7:.0f} {y-q*.42:.0f} Q {x-q*.5:.0f} {y-q*.56:.0f} {x-q*.86:.0f} {y:.0f} Q {x-q*.5:.0f} {y+q*.56:.0f} {x+q*.7:.0f} {y+q*.42:.0f} Z" fill="{f}" stroke="#a87e4e" stroke-width="2.4" stroke-opacity=".8"/><path d="M {x+q*.6:.0f} {y:.0f} L {x-q*.74:.0f} {y:.0f}" stroke="rgba(232,200,150,.5)" stroke-width="1.8"/>'
    # det vita huvudet med fjädrar som flikar ut över nacken
    kr = sorted([(R.uniform(.15, .262), R.uniform(-1, .98)) for _ in range(130)], reverse=True); kropp_h = f'<path d="{mjuk([F.pkt(t, v) for t, v in ((-.02, -1), (.1, -1.1), (.21, -1.1), (.2, -.4), (.205, .3), (.2, 1.1), (.08, 1.1), (-.02, .9))], True)}" fill="{lin(b, 0, F.yt(.17), 0, F.yb(.17), [(0, "#dfe3e8"), (.35, "#ffffff"), (1, "#c8ccd4")])}"/>'; kropp += kropp_h
    for t, v in kr: x, y = F.pkt(t, v); q, e = tofs(b, x + 24, y, 180 + v * 14 + R.uniform(-9, 9), R.uniform(58, 92), 24, R.choice(('#ffffff', '#f4f5f7', '#e4e7ec', '#d4d8e0')), 'rgba(150,160,175,.55)'); fram += q; b.extra_pts.append(e)
    for i in range(8): x, y = rygg(b, .115 + i * .015, 18); q, e = tofs(b, x + 10, y, 140 + i * 4, 74 - i * 3, 26, '#ffffff' if i % 2 else '#e4e7ec', 'rgba(150,160,175,.55)', 14); fram += q; b.extra_pts.append(e)
    # vingen framför
    x0, y0 = F.pkt(.27, .12)
    for i in range(11): u = i / 10; fram += fjader(b, x0 - 20 - i * 9, y0 - 14 + i * 5, 240 - 42 * u, 262 - 84 * u, 58, BR, -22, strimlor=16)
    for i in range(9): u = i / 8; fram += fjader(b, x0 + 14 - i * 9, y0 - 24 + i * 5, 236 - 38 * u, 142 - 44 * u, 44, [(0, '#2c190c'), (.6, '#5e3c20'), (1, '#c8a06a')], -20, strimlor=10)
    # näbben
    nx, ny = NOSE + F.cap_rx * .2, F.cap_cy; b.extra_pts += [(nx + 128, ny + 74), (nx + 70, ny - 50)]; g = lin(b, 0, ny - 50, 0, ny + 60, [(0, '#fff08a'), (.45, '#f8b81c'), (1, '#c87408')])
    fram += (f'<path d="M {nx-70:.0f} {ny+18:.0f} Q {nx+20:.0f} {ny+22:.0f} {nx+74:.0f} {ny+28:.0f} Q {nx+44:.0f} {ny+54:.0f} {nx-40:.0f} {ny+46:.0f} Z" fill="#d88a10" stroke="rgba(100,50,0,.6)" stroke-width="2"/>'
             f'<path d="M {nx-82:.0f} {ny-46:.0f} C {nx-20:.0f} {ny-62:.0f}, {nx+60:.0f} {ny-56:.0f}, {nx+104:.0f} {ny-10:.0f} C {nx+128:.0f} {ny+16:.0f}, {nx+128:.0f} {ny+54:.0f}, {nx+110:.0f} {ny+78:.0f} C {nx+106:.0f} {ny+46:.0f}, {nx+88:.0f} {ny+30:.0f}, {nx+62:.0f} {ny+26:.0f} C {nx+10:.0f} {ny+22:.0f}, {nx-40:.0f} {ny+22:.0f}, {nx-86:.0f} {ny+20:.0f} Q {nx-70:.0f} {ny-10:.0f} {nx-82:.0f} {ny-46:.0f} Z" fill="{g}" stroke="rgba(100,50,0,.6)" stroke-width="2.4"/><path d="M {nx-50:.0f} {ny-38:.0f} C {nx+10:.0f} {ny-48:.0f}, {nx+66:.0f} {ny-40:.0f}, {nx+94:.0f} {ny:.0f}" stroke="rgba(255,255,230,.75)" stroke-width="8" fill="none" stroke-linecap="round" filter="url(#b1)"/><ellipse cx="{nx+4:.0f}" cy="{ny-22:.0f}" rx="12" ry="5" fill="rgba(90,44,0,.8)" transform="rotate(12 {nx+4:.0f} {ny-22:.0f})"/>')
    x, y = F.pkt(.105, -.3); fram += f'<circle cx="{x:.0f}" cy="{y+2:.0f}" r="33" fill="rgba(60,50,40,.45)" filter="url(#b4)"/><circle cx="{x:.0f}" cy="{y:.0f}" r="25" fill="{rad(b, x, y, 25, [(.3, "#fff6a0"), (.7, "#f8c01c"), (1, "#8a5a00")])}" stroke="#2a1c08" stroke-width="3"/><circle cx="{x+2:.0f}" cy="{y:.0f}" r="12" fill="#0c0a06"/><ellipse cx="{x-8:.0f}" cy="{y-10:.0f}" rx="7" ry="5" fill="#fff"/><path d="M {x-46:.0f} {y-34:.0f} Q {x:.0f} {y-34:.0f} {x+44:.0f} {y-4:.0f} Q {x+6:.0f} {y-16:.0f} {x-40:.0f} {y-18:.0f} Z" fill="#dfe3e8" stroke="rgba(70,76,90,.7)" stroke-width="2"/>'
    return bak, kropp, fram


S('ornlaxen', 'Örnlaxen', 'Oncorhynchus aquila', 350, 900, 5.3, .66, [.805, .595], orn, ped_x=376, seed=83,
  profil=[(0, 24, 26), (.025, 52, 48), (.07, 82, 76), (.16, 112, 106), (.32, 140, 134), (.48, 134, 132), (.65, 104, 102), (.82, 66, 65), (1, 48, 47)],
  body=[(0, '#22130a'), (.3, '#4a2c16'), (.6, '#6e4826'), (1, '#a87e4e')], scales=(6, 0), sheen=.36, inner=.55, eye=dict(t=.105, v=.3, **INGET), gill=0, mouth=dict(len=.01, slope=0, drop=300), tail=NIX)
