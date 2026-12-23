"""Afrikas tio sagofiskar. Varje fisk har en kropp (samma fält som de vanliga arterna i former.py) och en funktion sagan(b) → (bakom, på kroppen, framför)."""
import math
from former import *
from former import P, catmull, lerp, NOSE, CY
from rita_saga import lin, rad, horn, kurva, lock, kristall, fjader, sloja, sken, stjarna, blixt, nackros, tander, slits, bryn, rygg, buk, r
INGET = dict(r=.01, iris=('#000', '#000', '#000'))      # ögat ritas för sig (slits)


# ================= byggdelar =================
def ben_led(b, x, y, a1, l1, a2, l2, w, c1, c2, band='#f0c040'):
    """spindelben med knä: lår, skenben och en vass fot"""
    kx, ky = x + math.cos(r(a1)) * l1, y - math.sin(r(a1)) * l1; s = ''
    for (ax, ay), a, l, w0, w1 in (((x, y), a1, l1, w, w * .72), ((kx, ky), a2, l2, w * .72, w * .1)):
        nx, ny = math.sin(r(a)), math.cos(r(a)); ex, ey = ax + math.cos(r(a)) * l, ay - math.sin(r(a)) * l; q = lambda u, v: (ax + (ex - ax) * u + nx * v * lerp(w0, w1, u) / 2 * (1 + .35 * math.sin(u * math.pi)), ay + (ey - ay) * u + ny * v * lerp(w0, w1, u) / 2 * (1 + .35 * math.sin(u * math.pi)))
        A, B = [q(i / 8, -1) for i in range(9)], [q(i / 8, 1) for i in range(9)]; b.extra_pts += A + B
        s += f'<path d="M {P(A)} L {P(B[::-1])} Z" fill="{lin(b, *q(.5, -1), *q(.5, 1), [(0, blanda(c1, "#ffffff", .2)), (.5, c1), (1, c2)])}" stroke="rgba(0,0,0,.4)" stroke-width="1.6" stroke-linejoin="round"/>'
        for u in ((.3, .7) if w0 == w else (.22, .48, .72)): s += f'<path d="M {P([q(u, -1)])} L {P([q(u, 1)])}" stroke="{band}" stroke-width="{w*.24*(1-u*.4):.1f}" opacity=".95"/>'
        for i in range(1, 9): u = i / 9; (hx, hy), (hx2, hy2) = q(u, -1), q(u, 1); s += f'<path d="M {hx:.1f} {hy:.1f} l {-nx*9:.1f} {-ny*9:.1f} M {hx2:.1f} {hy2:.1f} l {nx*9:.1f} {ny*9:.1f}" stroke="{c1}" stroke-width="1.8" stroke-linecap="round"/>'
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{w*.66:.1f}" fill="{c1}" stroke="{band}" stroke-width="{w*.12:.1f}"/>' + s + f'<circle cx="{kx:.1f}" cy="{ky:.1f}" r="{w*.5:.1f}" fill="{c1}" stroke="{band}" stroke-width="{w*.12:.1f}"/>'


def ror(b, x, y, a, l, w0, w1, farg, boj=0, ringar=0, n=30):
    """långt böjt rör (snabel, lejonsvans) med samma ljus hela vägen. farg = (ljus, mellan, mörk)"""
    K = kurva(x, y, a, l, boj, n); M = 9; Q = lambda v: [(px - math.sin(r(d)) * lerp(w0, w1, i / n) / 2 * v, py - math.cos(r(d)) * lerp(w0, w1, i / n) / 2 * v) for i, (px, py, d) in enumerate(K)]; b.extra_pts += Q(1) + Q(-1); s = ''; ut = 1 if math.cos(r(a + boj / 2)) > 0 else -1
    for j in range(M): v0, v1 = 1 - 2 * j / M, 1 - 2 * (j + 1.25) / M; q = abs((j + .5) / M - .32) / .68; s += f'<path d="M {P(Q(v0 * ut))} L {P(Q(max(-1, v1) * ut)[::-1])} Z" fill="{blanda(farg[0], farg[1], min(1, q * 1.7)) if q < .59 else blanda(farg[1], farg[2], min(1, (q - .59) * 2.6))}"/>'
    for i in range(1, ringar): k = i / ringar * n; j = int(k); (x0, y0), (x1, y1) = Q(.98)[j], Q(-.98)[j]; mx, my = (x0 + x1) / 2 + math.cos(r(K[j][2])) * w0 * .09, (y0 + y1) / 2 - math.sin(r(K[j][2])) * w0 * .09; s += f'<path d="M {x0:.1f} {y0:.1f} Q {mx:.1f} {my:.1f} {x1:.1f} {y1:.1f}" fill="none" stroke="{farg[2]}" stroke-width="{lerp(4.5, 2.2, i / ringar):.1f}" opacity=".55"/>'
    ex, ey = K[-1][:2]; return s + f'<ellipse cx="{ex:.1f}" cy="{ey:.1f}" rx="{w1*.5:.1f}" ry="{w1*.36:.1f}" fill="{farg[1]}" transform="rotate({90-K[-1][2]:.0f} {ex:.1f} {ey:.1f})"/>'


def adelsten(b, x, y, q, farg, lut=0):
    """briljantslipad sten uppifrån, med gnistor. farg = (ljus, mellan, mörk)"""
    b.extra_pts += [(x - q, y - q), (x + q, y + q)]; R = [(math.cos(r(i * 45 + 22.5)) * q, math.sin(r(i * 45 + 22.5)) * q) for i in range(8)]; I = [(math.cos(r(i * 45)) * q * .55, math.sin(r(i * 45)) * q * .55) for i in range(8)]
    s = f'<g transform="translate({x:.1f} {y:.1f}) rotate({lut})"><circle r="{q*1.5:.1f}" fill="{farg[1]}" opacity=".45" filter="url(#b8)"/><path d="M {P(R)} Z" fill="{farg[1]}"/>'
    for i in range(8): ljus = (i * 3 + 1) % 4; s += f'<path d="M {P([R[i - 1], R[i], I[i]])} Z" fill="{(farg[0], farg[2], "#ffffff", farg[1])[ljus]}" opacity=".85"/><path d="M {P([R[i], I[i], I[(i + 1) % 8]])} Z" fill="{(farg[2], "#ffffff", farg[1], farg[0])[ljus]}" opacity=".7"/>'
    return s + f'<path d="M {P(I)} Z" fill="{farg[0]}" opacity=".9"/><path d="M {P(I[4:7] + [(0, 0)])} Z" fill="#fff" opacity=".8"/><path d="M {P(R)} Z" fill="none" stroke="#ffffff" stroke-opacity=".8" stroke-width="1.4"/></g>' + stjarna(x - q * .45, y - q * .5, q * .7)


def simfot(b, x, y, a, l, w, farg, boj=-30, prickar=None):
    """stor paddel av skinn"""
    K = kurva(x, y, a, l, boj, 16); U, N = [], []
    for i, (px, py, d) in enumerate(K): s = i / 16; br = w / 2 * (.62 + .75 * math.sin(math.pi * min(1, s * .95 + .06))) * (1 - s ** 5); nx, ny = math.sin(r(d)), math.cos(r(d)); U.append((px - nx * br, py - ny * br)); N.append((px + nx * br, py + ny * br))
    b.extra_pts += U + N; d = f'M {U[0][0]:.1f} {U[0][1]:.1f} {catmull(U)}L {P([N[-1]])} {catmull(N[::-1])}Z'; cid = b.nid('sf'); b.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
    s = f'<path d="{d}" fill="{lin(b, *U[6], *N[6], [(0, farg[0]), (.5, farg[1]), (1, farg[2])])}" stroke="rgba(10,20,10,.45)" stroke-width="2"/><g clip-path="url(#{cid})">'
    for k in (-.55, -.2, .15, .5): s += f'<path d="M {P([(lerp(u[0], n_[0], (k + 1) / 2), lerp(u[1], n_[1], (k + 1) / 2)) for u, n_ in list(zip(U, N))[4:]])}" fill="none" stroke="rgba(10,20,10,.3)" stroke-width="4"/>'
    for _ in range(prickar[0] if prickar else 0): i = b.fr.randrange(2, 15); k = b.fr.uniform(.15, .85); s += f'<ellipse cx="{lerp(U[i][0], N[i][0], k):.0f}" cy="{lerp(U[i][1], N[i][1], k):.0f}" rx="{b.fr.uniform(4, 11):.0f}" ry="{b.fr.uniform(3, 8):.0f}" fill="{prickar[1]}" opacity=".6"/>'
    return s + '</g>'


def frans(b, pts, a, l, n, farger, spr=9, w=5, boj=0):
    """raffia: täta bastfibrer från en linje. a = riktning, eller en funktion av 0–1"""
    ut = ''; R = b.fr
    for i in range(n):
        u = (i + R.uniform(-.4, .4)) / (n - 1); u = min(1, max(0, u)); k = min(int(u * (len(pts) - 1)), len(pts) - 2); q = u * (len(pts) - 1) - k; x, y = lerp(pts[k][0], pts[k + 1][0], q), lerp(pts[k][1], pts[k + 1][1], q)
        v = (a(u) if callable(a) else a) + R.uniform(-spr, spr); ll = (l(u) if callable(l) else l) * R.uniform(.8, 1.05); K = kurva(x, y, v, ll, boj + R.uniform(-14, 14), 6); b.extra_pts.append(K[-1][:2])
        ut += f'<path d="M {x:.1f} {y:.1f} {catmull([(p[0], p[1]) for p in K])}" fill="none" stroke="{R.choice(farger)}" stroke-width="{R.uniform(.6, 1.1)*w:.1f}" stroke-linecap="round"/>'
    return ut


def gren(b, x, y, a, l, w, djup, farg, loven, spr=34):
    """grenar som delar sig. loven samlar topparnas platser"""
    s = horn(b, x, y, a, l, w * 1.15, farg, b.fr.uniform(-16, 16), rund=True); K = kurva(x, y, a, l, 0)
    ex, ey = K[-1][0], K[-1][1]
    if djup == 0: loven.append((ex, ey)); return s
    for v in ((-spr, spr) if djup % 2 else (-spr * 1.15, 4, spr * 1.1)): s += gren(b, ex, ey, a + v + b.fr.uniform(-8, 8), l * b.fr.uniform(.6, .8), w * .6, djup - 1, farg, loven, spr)
    return s


def band_kropp(b, t0, t1, farg, o=1, v0=-1.1, v1=1.1, buk_=0):
    """ett band runt kroppen (krage, tyg)"""
    F = b.F; A = [F.pt(t0 + buk_ * (1 - (i / 5 - 1) ** 2), v0 + (v1 - v0) * i / 10) for i in range(11)]; B = [F.pt(t1 + buk_ * (1 - (i / 5 - 1) ** 2), v0 + (v1 - v0) * i / 10) for i in range(11)]
    return f'<path d="M {P(A)} L {P(B[::-1])} Z" fill="{farg}" opacity="{o}"/>'


def linje(b, L, farg, w, o=1, sudd=''): A = [b.F.pt(*q) for q in L]; return f'<path d="M {A[0][0]:.1f} {A[0][1]:.1f} {catmull(A)}" fill="none" stroke="{farg}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{o}"{sudd}/>'


# ================= fiskarna =================
def mokele(b):
    """Mokele-mbembe: Kongoflodens långhalsade jätte, med orkidéer och lianer på ryggen"""
    F, R = b.F, b.fr; bak = kropp = fram = ''; H = ('#b8c08a', '#5e7048', '#26341e')
    for i in range(34):                          # taggkammen från nacken till svansspetsen
        t = .075 + i * .0265; x, y = rygg(b, t, 9); h = 20 + 46 * math.sin(math.pi * min(1, i / 33)) ** 1.2; bak += horn(b, x, y, 116, h, 13 + h * .3, ('#e8c878', '#8a9a4a', '#33501e'), 26)
    skinn = ('#7a8a58', '#4e6242', '#243420')
    bak += simfot(b, *F.pt(.42, .6), 232, 210, 74, ('#4e6040', '#33452c', '#1a261a'), -34) + simfot(b, *F.pt(.66, .5), 236, 170, 60, ('#4e6040', '#33452c', '#1a261a'), -34)
    fram += simfot(b, *F.pt(.45, .55), 214, 262, 92, skinn, -40, (12, '#1e2c1a')) + simfot(b, *F.pt(.7, .4), 214, 190, 70, skinn, -40, (8, '#1e2c1a'))
    for i in range(46):                          # lysande fläckar som eldflugor i djungelnatten
        t, v = R.uniform(.1, .95), R.uniform(-.72, .25); x, y = F.pt(t, v); q = R.uniform(4, 11) * (.5 + F.f(t, F.top, 'top')); kropp += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{q*2:.1f}" fill="#a8f05a" opacity=".3" filter="url(#b4)"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{q*.62:.1f}" fill="#e4ffb0" opacity=".9"/>'
    for t, st, f in ((.5, 40, ('#fff0fa', '#f08ad0', '#a82c88')), (.545, 31, ('#fffbe0', '#fcc84a', '#d86a1c')), (.455, 29, ('#f4e8ff', '#b48af0', '#5a2ca8')), (.63, 26, ('#fff0fa', '#f08ad0', '#a82c88')), (.4, 20, ('#fffbe0', '#fcc84a', '#d86a1c'))): x, y = rygg(b, t, 10); fram += nackros(b, x, y, st, f, True, R.uniform(-12, 12))
    for t, l in ((.43, 100), (.485, 146), (.53, 116), (.585, 152), (.64, 96)):      # lianer
        x, y = rygg(b, t, 6); K = kurva(x, y, 262, l, R.uniform(-24, 24), 9); fram += f'<path d="M {x:.0f} {y:.0f} {catmull([(p[0], p[1]) for p in K])}" fill="none" stroke="#3c6a24" stroke-width="6" stroke-linecap="round"/>'
        for j, (px, py, d) in enumerate(K[1:]): sg = 1 if j % 2 else -1; fram += f'<path transform="translate({px:.0f} {py:.0f}) rotate({sg*40})" d="M 0 0 Q {sg*12} -9 {sg*25} 0 Q {sg*12} 10 0 0 Z" fill="{R.choice(("#5a9a34", "#7ab84a", "#44802a"))}"/>'
    x, y = rygg(b, .035, 12); fram += horn(b, x, y, 112, 44, 20, H, 34) + horn(b, x - 26, y + 1, 124, 34, 16, H, 30)
    nx, ny = NOSE + F.cap_rx * .5, F.cap_cy; fram += tander(b, nx - 2, ny + 11, nx - 74, ny + 17, 7, 11)
    fram += slits(b, .042, .42, 14, ('#fdffb0', '#c8e02c', '#4a6a10')) + bryn(b, .042, .42, 14, '#26341e')
    return bak, kropp, fram


def inkanyamba(b):
    """Inkanyamba: stormormen med hästhuvud som bor under vattenfallet. Manen är skum och svansen ett helt fall"""
    F, R = b.F, b.fr; bak = kropp = fram = ''; PAR = [('#ffffff', '#c8ecff'), ('#8ad4f4', '#eafaff'), ('#e4f8ff', '#5ab4e4'), ('#4a9cd8', '#d4f2ff')]
    px, cy = F.x(1), F.axis(1)
    for i, c in enumerate(('#ff8a8a', '#ffc46a', '#fff08a', '#9af0a8', '#8ac8ff', '#c49aff')): q = 250 - i * 15; bak += f'<path d="M {px-q+40:.0f} {cy+120:.0f} A {q} {q} 0 0 1 {px+q+40:.0f} {cy+120:.0f}" fill="none" stroke="{c}" stroke-width="16" opacity=".55" filter="url(#b1)"/>'; b.extra_pts += [(px - q + 40, cy + 120), (px + 40, cy + 120 - q)]
    for m in (-1, 1):                            # dimman där regnbågen börjar
        for _ in range(9): x, y, q = px + 40 + m * 210 + R.uniform(-60, 60), cy + 116 + R.uniform(-22, 26), R.uniform(24, 46); bak += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{q:.0f}" fill="#f4fcff" opacity=".6" filter="url(#b16)"/>'; b.extra_pts += [(x - q - 26, y + q + 26), (x + q, y)]
    for i in range(18):                          # fallet: svansen störtar neråt
        k = i / 17 * 2 - 1; c1, c2 = PAR[i * 5 % 4]; bak += lock(b, px + 22, cy + k * 14, 196 - k * 40, 250 - 60 * abs(k) + R.uniform(-20, 20), 52, c1, c2, 62 - k * 26, 10)
    for i in range(40):                          # manen av skum
        t = .1 + i * .0195; x, y = rygg(b, t, 18); c1, c2 = PAR[i % 4]; bak += lock(b, x, y, 112 + R.uniform(-9, 9), (172 - i * 2.2) * R.uniform(.85, 1.1), 48, c1, c2, 76 + R.uniform(-14, 14), 16)
    for _ in range(90): t = R.uniform(.05, 1.12); x, y = F.x(min(1, t)) - max(0, t - 1) * 900, F.yt(min(1, t)) - min(150, abs(R.gauss(40, 60))); q = R.uniform(2, 7); bak += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{q:.1f}" fill="#fff" opacity="{R.uniform(.5, 1):.2f}"/>'; b.extra_pts.append((x, y - q))
    for i in range(16):                          # virvlar i skinnet
        t = .2 + i * .047; v = (-.35, .15, -.05, .4)[i % 4]; x, y = F.pt(t, v); q = 34 * (1.1 - t * .6); d = 'M ' + P([(x + math.cos(a * .6) * q * a / 14, y + math.sin(a * .6) * q * .8 * a / 14) for a in range(2, 16)]); kropp += f'<path d="{d}" fill="none" stroke="#eafaff" stroke-width="{q*.16:.1f}" stroke-linecap="round" opacity=".6"/><path d="{d}" fill="none" stroke="#0c3a6a" stroke-width="{q*.12:.1f}" stroke-linecap="round" opacity=".35" transform="translate(3 5)"/>'
    for t in (.3, .52, .72): d, _ = blixt(R, *F.pt(t, -.5), 200 + R.uniform(-14, 14), 170, 9); kropp += sken(d, '#7ae0ff', 5, o=.9)
    for t, h in ((.27, 170), (.62, 96)):         # vattenvingar
        bas = [F.pt(t + k * .011, .62) for k in range(7)]; tips = [(x - 40 - h * (.35 + i * .14), y + h * (1 - i * .13)) for i, (x, y) in enumerate(bas)]; fram += sloja(b, bas, tips, ['#2a7ab8', '#7accf0', '#f4fdff'], .08, (.96, .8), 'rgba(255,255,255,.7)', prickar=(40, '#ffffff', 2, 6), kant='#ffffff')
    for dx, l in ((0, 78), (-34, 70)): x, y = rygg(b, .118, 20); (bak, fram) = (bak + horn(b, x + dx + 14, y, 84, l, 40, ('#a8d4ec', '#4a8ab8', '#1c4a78'), 34, spets=.6), fram) if dx else (bak, fram + horn(b, x, y + 4, 92, l, 42, ('#c8ecfa', '#6aa8d0', '#2a5c8c'), 34, spets=.6))
    for i in range(6): x, y = rygg(b, .07 + i * .012, 16); fram += lock(b, x, y, 130 + i * 5, 118 - i * 6, 34, *PAR[i % 4], 66, 12)      # luggen
    nx, ny = NOSE + F.cap_rx * .3, F.cap_cy; fram += f'<ellipse cx="{nx-12:.0f}" cy="{ny-22:.0f}" rx="15" ry="10" fill="#0c2440" transform="rotate(-32 {nx-12:.0f} {ny-22:.0f})"/><path d="M {nx-30:.0f} {ny-26:.0f} Q {nx-12:.0f} {ny-44:.0f} {nx+6:.0f} {ny-26:.0f}" fill="none" stroke="#d4f2ff" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
    fram += slits(b, .1, .3, 19, ('#ffffff', '#8af0ff', '#0c6aa8')) + bryn(b, .1, .3, 19, '#1c4a78')
    return bak, kropp, fram


def grootslang(b):
    """Grootslang: elefant fram och orm bak, vaktar grottan med diamanter"""
    F, R = b.F, b.fr; bak = kropp = fram = ''; G = ('#c0b8c0', '#8a828e', '#443e4c'); E = ('#fffdf0', '#ecdcb4', '#a48a58')
    STEN = [('#ffffff', '#b8ecff', '#4a9ad8'), ('#fff0fa', '#ff9ad4', '#b83a8a'), ('#fbffe0', '#ffe05a', '#d08a1c'), ('#e8fff0', '#7af0b0', '#1c9a6a'), ('#f4e8ff', '#b48aff', '#5a2cc0')]
    for i in range(15):                          # ormens rygg: sadlar med guldkant
        t = .3 + i * .05; q = .021 * (1.15 - t * .35); ned = .42 - i % 2 * .3; kropp += ''.join(f'<path d="M {P(S[:1])} {catmull(S)}Z" fill="{c}" opacity=".95"/>' for k, c in ((1, '#d8a83a'), (.7, '#2a1c3a')) for S in [[F.pt(t + a * q * k, -1.15 + (v_ + 1.15) * (1 if k == 1 else .93)) for a, v_ in ((-1.25, -1.15), (1.25, -1.15), (1.05, -.5), (.62, ned * .4), (0, ned), (-.62, ned * .4), (-1.05, -.5), (-1.25, -1.15))]])
    for i in range(9): t = .325 + i * .08; x, y = F.pt(t, .02); kropp += adelsten(b, x, y, 21 * (1.16 - t * .55), STEN[i % 5], i * 13)
    for i in range(11): t = .34 + i * .058; x, y = rygg(b, t, 8); bak += kristall(b, x, y, 108 + R.uniform(-12, 12), (78 - i * 3) * (1 if i % 2 else .68), 24 - i, STEN[i % 5])
    px, cy = F.x(1), F.axis(1)
    for a, l, i in ((180, 128, 0), (152, 96, 4), (208, 96, 1), (128, 64, 2), (232, 64, 3)): bak += kristall(b, px + 12, cy, a, l, 32, STEN[i])
    # örat, en stor solfjäder av skinn
    x, y = F.pt(.17, -.42); pts = [(x + 16, y - 22), (x - 40, y - 92), (x - 128, y - 104), (x - 196, y - 52), (x - 206, y + 36), (x - 160, y + 122), (x - 104, y + 168), (x - 58, y + 132), (x - 12, y + 70), (x + 18, y + 40)]; b.extra_pts += pts
    d = f'M {P(pts[:1])} {catmull(pts)}Z'; cid = b.nid('or'); b.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
    fram += f'<path d="{d}" fill="rgba(20,10,30,.5)" transform="translate(-6 10)" filter="url(#b8)"/><path d="{d}" fill="{rad(b, x, y+20, 220, [(0, "#8a7e8a"), (.6, "#a89ca6"), (1, "#6a5e6e")])}" stroke="rgba(30,20,40,.6)" stroke-width="2.4"/><g clip-path="url(#{cid})"><path d="{d}" fill="#e8a8b0" opacity=".42" transform="translate({x*.17:.0f} {y*.17+4:.0f}) scale(.83)" filter="url(#b8)"/>'
    for a in (150, 172, 194, 216, 236): K = kurva(x, y + 16, a, 190, R.uniform(-22, 22), 8); fram += f'<path d="M {P([(p[0], p[1]) for p in K])}" fill="none" stroke="rgba(120,50,70,.35)" stroke-width="5" stroke-linecap="round"/>'
    fram += f'<path d="{d}" fill="none" stroke="rgba(255,240,240,.35)" stroke-width="12" filter="url(#b4)"/></g>' + adelsten(b, x - 100, y + 150, 17, STEN[2])
    # betar och snabel
    nx, ny = NOSE + F.cap_rx * .2, F.cap_cy; bak += horn(b, nx - 72, ny + 60, 306, 180, 30, E, 92)
    bak += ror(b, nx - 70, ny - 2, 338, 470, 104, 34, G, -196, 26); fram += horn(b, nx - 96, ny + 62, 300, 200, 34, E, 96)
    x, y = rygg(b, .1, 24); fram += ''.join(f'<circle cx="{x+8+math.cos(r(a))*33:.0f}" cy="{y+26+math.sin(r(a))*33:.0f}" r="6" fill="#f0c040" stroke="#8a5a10" stroke-width="1.4"/>' for a in range(0, 360, 30)) + adelsten(b, x + 8, y + 26, 25, STEN[0])
    fram += slits(b, .095, .18, 17, ('#fff6a0', '#f0a81c', '#7a3000')) + bryn(b, .095, .18, 17, '#443e4c')
    for i in range(16): x, y = F.pt(R.uniform(.28, .95), R.uniform(-.7, .7)); fram += stjarna(x, y, R.uniform(7, 17), '#ffffff', R.uniform(.6, 1))
    return bak, kropp, fram


def farao(b):
    """Faraofisken: guld och lapis lazuli, huvudduk, solskiva och vingar som i de gamla gravarna"""
    F, R = b.F, b.fr; bak = kropp = fram = ''; GU, LA, TU, RO = '#f0bc34', '#1c3a9a', '#2ab4a8', '#c8381c'
    VINGE = [(0, '#c8381c'), (.24, '#c8381c'), (.27, '#f0bc34'), (.33, '#2ab4a8'), (.58, '#2ab4a8'), (.62, '#f0bc34'), (.67, '#1c3a9a'), (1, '#2a56c8')]
    for i in range(12): t = .84 - i * .036; x, y = rygg(b, t, 14); bak += fjader(b, x, y, 170 - i * 4.6, 150 + i * 17 - max(0, i - 8) * 24, 46, VINGE, 0, strimlor=14)
    px, cy = F.ped_x, F.axis(1)
    for i in (0, 8, 1, 7, 2, 6, 3, 5, 4): k = i / 8 * 2 - 1; bak += fjader(b, px + 26, cy + k * 18, 180 - k * 58, 250 - abs(k) * 44, 52, VINGE, k * 20, ('#f0bc34', '#c8381c', '#ffe89a'), 14)
    x, y = rygg(b, .37, -86); b.extra_pts += [(x - 96, y - 104), (x + 96, y)]      # solskivan mellan hornen
    for m in (-1, 1): bak += horn(b, x + m * 24, y + 92, 90 - m * 52, 190, 26, ('#fff4c0', '#e8b030', '#8a5a10'), m * 74)
    bak += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="104" fill="#ff9a3a" opacity=".45" filter="url(#b16)"/><circle cx="{x:.0f}" cy="{y:.0f}" r="72" fill="{rad(b, x-22, y-24, 100, [(0, "#ffd08a"), (.4, "#f0601c"), (1, "#a81c0c")])}" stroke="{GU}" stroke-width="9"/>'
    # tecken i rader på sidan, mellan två guldlister
    kropp += linje(b, [(.42, -.3), (.6, -.3), (.98, -.3)], LA, 9) + linje(b, [(.42, .36), (.6, .36), (.98, .36)], LA, 9)
    for i in range(8):
        t = .45 + i * .066; x, y = F.pt(t, .03); q = 27 * (1.24 - t * .62); st = f'fill="none" stroke="{LA if i % 2 else RO}" stroke-width="{q*.24:.1f}" stroke-linecap="round" stroke-linejoin="round"'
        kropp += f'<g transform="translate({x:.0f} {y:.0f}) scale({q/27:.2f})">' + (f'<path d="M 0 4 V 26 M -14 8 H 14" {st}/><ellipse cy="-10" rx="8.5" ry="12" {st}/>',      # ankh, livets tecken
            f'<path d="M -20 -14 l 7 8 7 -8 7 8 7 -8 7 8 7 -8 M -20 2 l 7 8 7 -8 7 8 7 -8 7 8 7 -8" {st}/>',                                    # vatten
            f'<path d="M -20 0 Q 0 -19 21 0 Q 0 13 -20 0 M 1 6 Q 2 18 -4 25 M 12 4 Q 16 18 26 17" {st}/><circle r="6" fill="{RO}"/>',           # ögat
            f'<path d="M 0 -24 L 22 22 H -22 Z M -11 0 H 11" {st}/>')[i % 4] + '</g>'                                                            # pyramiden
    # den breda halskragen av pärlor
    for j, c in enumerate((GU, LA, GU, TU, GU, RO, GU)): kropp += band_kropp(b, .29 + j * .0165, .3065 + j * .0165, c, 1, -1.1, 1.1, .012)
    for j, c in ((1, '#6a8af0'), (3, '#a8f4e8'), (5, '#ff9a7a')):
        for k in range(15): x, y = F.pt(.298 + j * .0165 + .012 * (1 - (k / 7 - 1) ** 2), -1 + k / 7); kropp += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="6.4" ry="8" fill="{c}"/>'
    # huvudduken
    for i in range(9): kropp += band_kropp(b, .135 + i * .0175, .1525 + i * .0175, LA if i % 2 else GU, 1, -1.15, .34 + i * .04, .016)
    kropp += band_kropp(b, .118, .137, '#fff0b0', 1, -1.15, .3, .016)
    x, y = F.pt(.23, .3); flik = [(x + 34, y - 8), (x + 26, y + 100), (x - 34, y + 176), (x - 78, y + 168), (x - 48, y + 60), (x - 44, y - 12)]; b.extra_pts += flik; d = f'M {P(flik[:1])} {catmull(flik)}Z'; cid = b.nid('fl'); b.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
    fram += f'<path d="{d}" fill="{GU}" stroke="rgba(60,30,0,.6)" stroke-width="2.4"/><g clip-path="url(#{cid})">' + ''.join(f'<path d="M {x-100:.0f} {y+6+i*24:.0f} L {x+60:.0f} {y-8+i*24:.0f}" stroke="{LA}" stroke-width="12"/>' for i in range(9)) + '</g>'
    # kobran i pannan och skägget
    x, y = rygg(b, .105, 12); K = kurva(x, y, 96, 92, -20, 8); fram += horn(b, x, y, 118, 104, 26, ('#fff0a8', '#e8b030', '#8a5a10'), -74, 7, .3); hx, hy = x + 0, y - 82
    fram += f'<path d="M {hx-24:.0f} {hy+34:.0f} Q {hx-36:.0f} {hy-20:.0f} {hx+6:.0f} {hy-34:.0f} Q {hx+38:.0f} {hy-34:.0f} {hx+46:.0f} {hy-16:.0f} Q {hx+22:.0f} {hy-8:.0f} {hx+14:.0f} {hy+36:.0f} Z" fill="{GU}" stroke="#7a4a08" stroke-width="2.4"/><path d="M {hx-14:.0f} {hy+24:.0f} Q {hx-18:.0f} {hy-6:.0f} {hx+4:.0f} {hy-16:.0f} L {hx+4:.0f} {hy+26:.0f} Z" fill="{LA}"/><circle cx="{hx+22:.0f}" cy="{hy-23:.0f}" r="4.5" fill="{RO}"/>'; b.extra_pts += [(hx - 30, hy - 38), (hx + 48, hy)]
    x, y = F.pt(.06, .96); fram += horn(b, x, y - 6, 276, 128, 30, ('#6a8af0', '#1c3a9a', '#0c1a50'), 44, 9, .16)
    ex, ey = F.pt(.1, -.3); fram += f'<path d="M {ex+34:.0f} {ey+4:.0f} Q {ex:.0f} {ey-30:.0f} {ex-40:.0f} {ey+2:.0f} L {ex-92:.0f} {ey+2:.0f} M {ex-30:.0f} {ey-34:.0f} Q {ex+6:.0f} {ey-46:.0f} {ex+42:.0f} {ey-16:.0f} M {ex-4:.0f} {ey+24:.0f} L {ex-12:.0f} {ey+62:.0f} M {ex-18:.0f} {ey+22:.0f} Q {ex-50:.0f} {ey+58:.0f} {ex-78:.0f} {ey+44:.0f}" fill="none" stroke="#10142c" stroke-width="8.5" stroke-linecap="round"/>'
    for t, n in ((.62, 6), (.42, 5)):
        for i in range(n): x, y = buk(b, t + i * .026, 12); bak += fjader(b, x, y, 234 - i * 6, 122 - i * 9, 36, VINGE, -14, strimlor=9)
    return bak, kropp, fram


def lejon(b):
    """Lejonkarpen: savannens kung, med solnedgången över akaciorna på sidan"""
    F, R = b.F, b.fr; bak = kropp = fram = ''; MAN = [('#6a2c0c', '#b8641c'), ('#8a3e10', '#e09030'), ('#a85414', '#f4b44a'), ('#4a1c08', '#94480f'), ('#c06a1c', '#fcd070')]
    # solnedgången
    x, y = F.pt(.62, .2); kropp += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="150" fill="#ffd86a" opacity=".5" filter="url(#b16)"/><circle cx="{x:.0f}" cy="{y:.0f}" r="58" fill="#fff6c8" opacity=".95" filter="url(#b1)"/>'
    kropp += f'<path d="M {P([F.pt(t / 100, .44 + .05 * math.sin(t * .37)) for t in range(28, 103, 3)])} L {F.x(1)-30:.0f} 700 L {F.x(.28):.0f} 700 Z" fill="#3a1408" opacity=".92"/>'
    def akacia(t, st, v=.46):
        x, y = F.pt(t, v); s = f'<g transform="translate({x:.0f} {y:.0f}) scale({st})" fill="#3a1408"><path d="M -5 4 Q -3 -36 -20 -60 L -13 -62 Q -3 -46 1 -34 Q 4 -50 22 -64 L 28 -60 Q 9 -42 7 4 Z"/>'
        return s + ''.join(f'<ellipse cx="{a}" cy="{c}" rx="{q}" ry="{q*.24:.0f}"/>' for a, c, q in ((-24, -66, 38), (26, -68, 42), (0, -78, 44), (-4, -60, 30))) + '</g>'
    kropp += akacia(.42, 1.12) + akacia(.76, .74) + akacia(.9, .46) + akacia(.345, .5)
    for t, st in ((.525, .62), (.565, .46)):      # giraffer på väg hem
        x, y = F.pt(t, .47); kropp += f'<g transform="translate({x:.0f} {y:.0f}) scale({st})" fill="none" stroke="#3a1408" stroke-linecap="round" stroke-linejoin="round"><path d="M -16 -44 L 14 -52" stroke-width="22"/><path d="M -22 -40 L -24 6 M -13 -38 L -11 6 M 12 -44 L 10 6 M 19 -46 L 22 6" stroke-width="6.5"/><path d="M 18 -54 L 38 -112" stroke-width="10"/><path d="M 37 -112 L 54 -104" stroke-width="9"/><path d="M 36 -116 L 34 -126 M -24 -46 L -32 -22" stroke-width="4"/></g>'
    # svansen: ett långt smalt rör med tofs
    px, cy = F.ped_x, F.axis(1); K = kurva(px + 14, cy, 186, 300, -78, 14); ex, ey, ed = K[-1]
    for i in range(20): k = i / 19 * 2 - 1; bak += lock(b, ex + 10, ey + 4, ed + k * 46 + R.uniform(-6, 6), 128 - 26 * abs(k), 34, *MAN[(0, 3, 1)[i % 3]], k * 30, 10)
    bak += ror(b, px + 34, cy, 186, 322, 56, 26, ('#fcd88a', '#e0a040', '#9a5c1c'), -78)
    GULD_ = ['#a85414', '#f0a834', '#ffe49a']
    x0 = [.36, .4, .45, .5, .56, .62, .68, .74]; bas = [rygg(b, t, 13) for t in x0]; tips = [(x - 40 - i * 13, y - h) for i, ((x, y), h) in enumerate(zip(bas, (118, 138, 134, 118, 98, 78, 58, 38)))]; bak += sloja(b, bas, tips, GULD_, .06, (.96, .85), 'rgba(110,50,0,.55)', kant='#fff0b8', bagar=.16, sw=4)
    for t, h in ((.72, 86), (.45, 108)): bas = [buk(b, t + k * .02, 11) for k in range(5)]; bak += sloja(b, bas, [(x - 40 - i * 15, y + h - i * 15) for i, (x, y) in enumerate(bas)], GULD_, .05, (.96, .85), 'rgba(110,50,0,.5)', kant='#fff0b8', bagar=.14, sw=3.4)
    # manen, lager på lager: bakom, runt gällocket och hakan
    for i in range(30): t = .06 + i * .0098; x, y = rygg(b, t, 26); bak += lock(b, x, y, 86 + i * 2.6 + R.uniform(-8, 8), 124 + 50 * math.sin(i / 29 * 3.1), 46, *MAN[i % 5], 44 + R.uniform(-12, 12), 12)
    for i in range(22): t = .3 - i * .0098; x, y = buk(b, t, 24); bak += lock(b, x, y, 236 + i * 2.4 + R.uniform(-8, 8), 116 + 40 * math.sin(i / 21 * 3.1), 44, *MAN[(i * 2) % 5], -40 + R.uniform(-12, 12), 12)
    kropp += f'<path d="M {P([F.pt(.215 - .03 * (1 - v * v), v) for v in (-1.1, -.6, 0, .6, 1.1)])} L {P([F.pt(.4, 1.1), F.pt(.4, -1.1)])} Z" fill="#7a340c" opacity=".75" filter="url(#b16)"/>'
    for lager, (tt, l) in enumerate(((.315, 118), (.275, 128), (.24, 112), (.214, 74))):
        for i in range(15): v = -1.02 + i * .146; x, y = F.pt(tt - .03 * (1 - v * v) + .02 + R.uniform(-.014, .008), v); fram += lock(b, x, y, 180 - v * 54 + R.uniform(-14, 14), l * R.uniform(.8, 1.15), 42 if lager < 3 else 30, *MAN[(i * 3 + lager) % 5], v * 26, 12)
    # nosen, morrhåren och ögat
    nx, ny = NOSE + F.cap_rx * .72, F.cap_cy; fram += f'<path d="M {nx-34:.0f} {ny-40:.0f} Q {nx+4:.0f} {ny-42:.0f} {nx+13:.0f} {ny-20:.0f} Q {nx+4:.0f} {ny-4:.0f} {nx-10:.0f} {ny-6:.0f} Q {nx-30:.0f} {ny-14:.0f} {nx-34:.0f} {ny-40:.0f} Z" fill="#4a1c10"/><path d="M {nx-24:.0f} {ny-34:.0f} Q {nx-4:.0f} {ny-36:.0f} {nx+4:.0f} {ny-26:.0f}" fill="none" stroke="#d89a80" stroke-width="4" stroke-linecap="round" opacity=".7"/>'; b.extra_pts.append((nx + 16, ny))
    for i, a in enumerate((196, 206, 217)): x, y = nx - 52 - i * 12, ny + 8 + i * 6; K = kurva(x, y, a, 150, -26, 8); fram += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="4" fill="#4a1c10"/><path d="M {P([(p[0], p[1]) for p in K])}" fill="none" stroke="#fffaf0" stroke-width="3.4" stroke-linecap="round"/>'; b.extra_pts.append(K[-1][:2])
    x, y = rygg(b, .15, 20); fram += f'<path d="M {x-40:.0f} {y+16:.0f} Q {x-48:.0f} {y-46:.0f} {x:.0f} {y-50:.0f} Q {x+44:.0f} {y-40:.0f} {x+34:.0f} {y+20:.0f} Z" fill="#d08a30" stroke="#6a3408" stroke-width="3"/><path d="M {x-22:.0f} {y+10:.0f} Q {x-26:.0f} {y-26:.0f} {x+2:.0f} {y-30:.0f} Q {x+24:.0f} {y-22:.0f} {x+18:.0f} {y+12:.0f} Z" fill="#6a2c14"/>'; b.extra_pts.append((x, y - 54))
    fram += slits(b, .105, .4, 23, ('#fff6b0', '#f0a01c', '#7a3a00')) + bryn(b, .105, .4, 21, '#8a4a14')
    return bak, kropp, fram


def flamingo(b):
    """Flamingofisken: från sodasjöarna i Rift Valley, där en miljon flamingor lyfter på en gång"""
    F, R = b.F, b.fr; bak = kropp = fram = ''; RO = [(0, '#f0486a'), (.45, '#ff8aa4'), (.8, '#ffc4d0'), (1, '#fff0f2')]; SV = [(0, '#f0486a'), (.42, '#ff6a8a'), (.56, '#c8284a'), (.62, '#1c1420'), (1, '#2c2030')]
    px, cy = F.ped_x, F.axis(1)
    for i in (0, 10, 1, 9, 2, 8, 3, 7, 4, 6, 5): k = i / 10 * 2 - 1; bak += fjader(b, px + 26, cy + k * 16, 180 - k * 60, 300 - abs(k) * 66, 58, SV if i % 2 else RO, k * 24, strimlor=16)
    for i in range(15): t = .83 - i * .031; x, y = rygg(b, t, 14); bak += fjader(b, x, y, 164 - i * 4.2, 120 + 170 * math.sin(math.pi * (i + 1) / 16), 52, SV if i < 9 else RO, 14, strimlor=15)      # vingen
    for a, l, dt in ((228, 210, 0), (216, 190, .05)):      # de långa benen med simhud
        x, y = buk(b, .56 + dt, 12); K = kurva(x, y, a, l * .5, 0, 4); kx, ky = K[-1][:2]; K2 = kurva(kx, ky, a - 26, l * .62, 6, 4); fx, fy = K2[-1][:2]; b.extra_pts += [(fx - 60, fy + 34)]
        bak += horn(b, x, y, a, l * .52, 17, ('#ffb4c0', '#f0607c', '#a82c4a'), 0, rund=True) + horn(b, kx, ky, a - 26, l * .64, 14, ('#ffb4c0', '#f0607c', '#a82c4a'), 6, 5, rund=True) + f'<circle cx="{kx:.0f}" cy="{ky:.0f}" r="11" fill="#e04a6a"/><path d="M {fx+8:.0f} {fy-7:.0f} L {fx-66:.0f} {fy-20:.0f} Q {fx-46:.0f} {fy-1:.0f} {fx-62:.0f} {fy+12:.0f} Q {fx-38:.0f} {fy+12:.0f} {fx-42:.0f} {fy+34:.0f} L {fx+8:.0f} {fy+7:.0f} Z" fill="#f0607c" stroke="#a82c4a" stroke-width="2.4" stroke-linejoin="round"/>'
    for i in range(5): x, y = buk(b, .68 + i * .034, 12); bak += fjader(b, x, y, 228 - i * 6, 112 - i * 10, 36, RO, -16, strimlor=9)
    for j in range(8):                           # dun i rader, med ljusa kanter
        for i in range(26):
            t = .13 + (i + j % 2 * .5) * .0335; v = -.9 + j * .26; x, y = F.pt(t, v); q = 21 * (.45 + .6 * F.f(t, F.top, 'top')); kropp += f'<path d="M {x+q*.6:.1f} {y-q*.8:.1f} Q {x-q*1.3:.1f} {y-q*.3:.1f} {x-q*1.1:.1f} {y+q*.2:.1f} Q {x-q*.6:.1f} {y+q:.1f} {x+q*.6:.1f} {y+q*.7:.1f}" fill="{("#ff9ab0", "#ff7a98", "#ffb4c4")[(i+j)%3]}" opacity="{min(.55, (t - .12) * 4.5):.2f}" stroke="#fff0f4" stroke-width="2"/>'
    for i in range(8): x, y = F.pt(.43 + i * .012, -.1 + i * .05); fram += fjader(b, x, y, 196 + i * 6, 236 - i * 15, 48, SV if i < 5 else RO, -16, strimlor=14)      # vingen på sidan
    for i in range(7): x, y = F.pt(.4 + i * .012, -.12 + i * .08); fram += fjader(b, x, y, 190 + i * 7, 118 - i * 5, 40, RO, -10, strimlor=10)
    for i in range(5): x, y = rygg(b, .075 + i * .012, 9); fram += fjader(b, x, y, 118 + i * 11, 88 - i * 5, 20, RO, 34, ('#ffe48a', '#f0a01c', '#fff8d8'), 8)      # kronan
    # näbben, böjd som en flamingos
    nx, ny = NOSE + F.cap_rx * .1, F.cap_cy; B = [(nx - 26, ny - 38), (nx + 28, ny - 30), (nx + 76, ny + 2), (nx + 88, ny + 48), (nx + 66, ny + 92), (nx + 50, ny + 98), (nx + 46, ny + 66), (nx + 20, ny + 38), (nx - 22, ny + 34)]; b.extra_pts += B; d = f'M {P(B[:1])} {catmull(B)}Z'; dd = f'M {P(B[:1])} {catmull(B)}'
    fram += f'<path d="{d}" fill="{lin(b, nx-24, ny-14, nx+66, ny+92, [(0, "#ff9ab0"), (.16, "#fff0f0"), (.44, "#ffb4c0"), (.56, "#f06a84"), (.6, "#1c1420"), (1, "#0c080e")])}"/><path d="{dd}" fill="none" stroke="rgba(60,10,30,.5)" stroke-width="2.4"/><path d="M {nx-20:.0f} {ny+4:.0f} Q {nx+36:.0f} {ny+6:.0f} {nx+56:.0f} {ny+84:.0f}" fill="none" stroke="rgba(60,10,30,.6)" stroke-width="3"/><path d="M {nx-14:.0f} {ny-26:.0f} Q {nx+40:.0f} {ny-22:.0f} {nx+68:.0f} {ny+20:.0f}" fill="none" stroke="#fff" stroke-width="6" opacity=".55" stroke-linecap="round" filter="url(#b1)"/><ellipse cx="{nx+16:.0f}" cy="{ny-14:.0f}" rx="9" ry="3.4" fill="#a82c4a" transform="rotate(16 {nx+16:.0f} {ny-14:.0f})"/>'
    for _ in range(26): x, y = F.pt(R.uniform(.25, .98), R.uniform(-.9, .9)); fram += stjarna(x, y, R.uniform(5, 14), '#fff8fa', R.uniform(.5, 1))
    return bak, kropp, fram


def baobab(b):
    """Baobabmalen: ett tusenårigt träd som en gång föll i floden. Vävarfåglarna bor kvar"""
    F, R = b.F, b.fr; bak = kropp = fram = ''; BA = ('#c8a888', '#8a6a52', '#3e2a20'); LO = ('#4a7a24', '#6a9c34', '#8ab84a', '#b0d468')
    def krona(L, st):
        s = ''
        T = [(x + R.gauss(0, 25 * st), y + R.gauss(-6, 13 * st), R.uniform(5, 11) * st) for x, y in L for _ in range(30)]
        for a, c, q in sorted(T, key=lambda z: -z[1]): b.extra_pts.append((a, c - q))
        ymin, ymax = min(z[1] for z in T), max(z[1] for z in T)
        for x, y in L: s += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{44*st:.0f}" ry="{22*st:.0f}" fill="#2c4a18" opacity=".8" filter="url(#b4)"/>'
        for a, c, q in sorted(T, key=lambda z: -z[1]): k = 1 - (c - ymin) / (ymax - ymin); s += f'<ellipse cx="{a:.0f}" cy="{c:.0f}" rx="{q*1.5:.1f}" ry="{q*.7:.1f}" fill="{blanda("#355a1c", "#b0d860", min(1, max(0, k * .8 + R.uniform(-.2, .3))))}" transform="rotate({R.uniform(-40, 40):.0f} {a:.0f} {c:.0f})"/>'
        return s
    # trädet på ryggen
    x, y = rygg(b, .36, 34); lov = []; tr = ''
    for a, l, w in ((146, 74, 30), (118, 84, 34), (92, 90, 34), (66, 84, 34), (36, 76, 30)): tr += gren(b, x + (90 - a) * .55, y - 150, a, l, w, 2, BA, lov)
    stam = [(x - 104, y + 26), (x - 76, y - 40), (x - 72, y - 120), (x - 54, y - 172), (x + 54, y - 172), (x + 74, y - 120), (x + 80, y - 40), (x + 112, y + 26)]; d = f'M {P(stam[:1])} {catmull(stam)}Z'
    bak += krona([q for i, q in enumerate(lov) if i % 2], 1.1) + tr + f'<path d="{d}" fill="{lin(b, x-90, 0, x+90, 0, [(0, BA[2]), (.35, BA[1]), (.7, BA[0]), (1, BA[1])])}" stroke="rgba(40,24,16,.6)" stroke-width="2.4"/>' + ''.join(f'<path d="M {x+k*22:.0f} {y+20:.0f} Q {x+k*17+R.uniform(-8,8):.0f} {y-80:.0f} {x+k*15:.0f} {y-164:.0f}" fill="none" stroke="rgba(40,24,16,{R.uniform(.25,.5):.2f})" stroke-width="{R.uniform(3,6):.1f}"/>' for k in range(-3, 5))
    bak += f'<ellipse cx="{x+4:.0f}" cy="{y-70:.0f}" rx="40" ry="50" fill="#ffc85a" opacity=".5" filter="url(#b16)"/><path d="M {x-20:.0f} {y-34:.0f} Q {x-26:.0f} {y-104:.0f} {x+4:.0f} {y-108:.0f} Q {x+32:.0f} {y-102:.0f} {x+27:.0f} {y-34:.0f} Z" fill="{rad(b, x+4, y-52, 66, [(0, "#fff4c0"), (.5, "#f8b03a"), (1, "#6a2c0c")])}" stroke="#3e2a20" stroke-width="5"/>'      # hålet där det lyser
    bak += krona([q for i, q in enumerate(lov) if i % 2 == 0], 1.0)
    for lx, ly in lov[1::4]:                      # vävarfåglarnas bon
        bak += f'<path d="M {lx:.0f} {ly:.0f} v 24" stroke="#8a6a2c" stroke-width="3"/><path d="M {lx:.0f} {ly+20:.0f} q 20 6 17 28 q -2 18 -17 20 q -16 -2 -17 -20 q -2 -22 17 -28 Z" fill="#d0a448" stroke="#7a5418" stroke-width="2"/><ellipse cx="{lx+3:.0f}" cy="{ly+54:.0f}" rx="7" ry="6" fill="#3e2408"/>'; b.extra_pts.append((lx, ly + 70))
    for i, (lx, ly) in enumerate(lov[2::5]): bak += f'<g transform="translate({lx:.0f} {ly-22:.0f}) scale({-1 if i % 2 else 1} 1)"><ellipse rx="13" ry="8.5" fill="#fcd02c"/><circle cx="11" cy="-7" r="7" fill="#fcd02c"/><path d="M 16 -9 l 9 3 -9 2 Z M 6 -9 a 6 6 0 0 1 10 1 l -5 4 Z" fill="#1c1408"/><path d="M -10 1 l -16 5 13 -9 Z" fill="#b8941c"/></g>'      # vävare
    # barken
    for i in range(34): v = -1 + i * .06; t0 = R.uniform(.16, .4); t1 = t0 + R.uniform(.2, .55); kropp += linje(b, [(lerp(t0, min(.99, t1), k / 5), v + R.uniform(-.035, .035)) for k in range(6)], '#24160e' if i % 3 else '#e0c4a4', R.uniform(3, 8), R.uniform(.35, .65))
    for t, v, q in ((.5, .05, 30), (.72, -.1, 22), (.31, .3, 20)): x, y = F.pt(t, v); kropp += ''.join(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{q*k:.0f}" ry="{q*k*.66:.0f}" fill="{c}" stroke="#24160e" stroke-width="3"/>' for k, c in ((1, '#6a4c38'), (.62, '#4a3224'), (.28, '#24160e')))
    # rötter som stjärt, fenor och skägg
    px, cy = F.ped_x, F.axis(1)
    for i in range(15): k = i / 14 * 2 - 1; bak += horn(b, px + 34, cy + k * 26, 180 - k * 56 + R.uniform(-6, 6), 250 - 80 * abs(k) + R.uniform(-30, 20), 34, BA, R.choice((-1, 1)) * R.uniform(20, 70), 4)
    for t0, n, l in ((.3, 6, 120), (.62, 8, 92)):
        for i in range(n): x, y = buk(b, t0 + i * .027, 14); bak += horn(b, x, y, 246 - i * 5 + R.uniform(-8, 8), l - i * 6, 20, BA, R.uniform(-60, 40))
    for i, (t, v, a, l, bo) in enumerate(((.02, .1, 214, 290, 50), (.05, .6, 240, 210, -40), (.08, .8, 252, 150, -50), (.03, .35, 226, 330, -36))): fram += horn(b, *F.pt(t, v), a, l, 19 - i * 2, BA, bo, 6)
    for t, v, st in ((.2, -.8, 30), (.47, -.92, 26), (.6, -.95, 21)):      # baobabens vita blommor
        x, y = F.pt(t, v); fram += ''.join(f'<ellipse transform="translate({x:.0f} {y:.0f}) rotate({a})" cx="0" cy="{-st*.62:.0f}" rx="{st*.36:.0f}" ry="{st*.6:.0f}" fill="#fffdf4" stroke="#d8ccb0" stroke-width="1.4"/>' for a in range(0, 360, 72)) + f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{st*.36:.0f}" fill="#fcd85a"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{st*.18:.0f}" fill="#c87a1c"/>'
    for _ in range(26): t = R.uniform(.1, 1); x, y = F.x(t), F.yt(t) - R.uniform(10, 200); q = R.uniform(2.5, 5); bak += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{q*3:.0f}" fill="#ffe06a" opacity=".4" filter="url(#b4)"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{q:.1f}" fill="#fffbd0"/>'
    fram += slits(b, .1, .42, 21, ('#fff8c0', '#f8b82c', '#8a4a0c')) + bryn(b, .1, .42, 22, '#4a3224', 12)
    return bak, kropp, fram


def lava(b):
    """Lavafisken: född i vulkanen, med snön från Kilimanjaro på ryggen"""
    F, R = b.F, b.fr; bak = kropp = fram = ''; ELD = [('#c81c04', '#ff8a1c'), ('#f0480c', '#ffd04a'), ('#ff8a1c', '#fff6b0'), ('#8a1004', '#f05a10')]; ST = ('#8a8a98', '#3c3a46', '#121018')
    px, cy = F.ped_x, F.axis(1)
    for i in range(24): k = R.uniform(-1, 1); bak += lock(b, px + 26, cy + k * 26, 180 - k * 50 + R.uniform(-8, 8), 270 - 90 * abs(k) + R.uniform(-40, 40), 52, *ELD[i % 4], R.uniform(-40, 40), 20, 'rgba(255,246,190,.7)')      # lavafontänen
    for _ in range(40): x, y = px - R.uniform(20, 270), cy + R.gauss(0, 90); q = R.uniform(2, 7); b.extra_pts += [(x, y - 24), (x, y + 24)]; bak += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{q*2.4:.0f}" fill="#ff6a10" opacity=".5" filter="url(#b4)"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{q:.1f}" fill="#fff0a0"/>'; b.extra_pts.append((x, y))
    for x, y, q in ((-10, -210, 46), (-46, -254, 58), (-104, -286, 66), (-170, -300, 50), (24, -178, 30)): cx, y0 = rygg(b, .46, 0); bak += f'<circle cx="{cx+x:.0f}" cy="{y0+y+36:.0f}" r="{q}" fill="{rad(b, cx+x+q*.3, y0+y+36+q*.4, q*1.2, [(0, "#ff9a5a", .75), (.5, "#8a7a80", .75), (1, "#5a5460", .35)])}"/>'; b.extra_pts.append((cx + x - q, y0 + y + 36 - q))
    for i in range(13):                          # bergskedjan med snö på topparna
        t = .23 + i * .053; h = (96, 142, 116, 176, 210, 172, 140, 156, 112, 122, 86, 70, 50)[i]; x, y = rygg(b, t, 24); w = 52 + h * .2; tx, ty = x - h * .2, y - h; A, B = (x + w * .72, y + 6), (x - w, y + 6); b.extra_pts += [(tx, ty)]
        bak += f'<path d="M {P([A, (tx, ty), B])} Z" fill="#2a2832"/><path d="M {P([A, (tx, ty), (x - 4, y + 6)])} Z" fill="#56525e"/>' + f'<path d="M {P([(tx, ty), (lerp(tx, A[0], .42), lerp(ty, A[1], .42)), (lerp(tx, x, .3) + 5, lerp(ty, y, .32)), (lerp(tx, x, .3) - 4, lerp(ty, y, .44)), (lerp(tx, B[0], .24), lerp(ty, B[1], .27)), (lerp(tx, B[0], .38), lerp(ty, B[1], .38))])} Z" fill="#f4faff"/>'
        d, _ = blixt(R, x + 4, y - h * .42, 262, h * .42, 5, .22); bak += sken(d, '#ff6a10', 3.4, '#ffe48a')
    MAG = ['#fff0a0', '#ff7a1c', '#7a1404']
    for t, h, n in ((.4, 134, 6), (.7, 96, 6)): bas = [buk(b, t + k * .018, 14) for k in range(n)]; bak += sloja(b, bas, [(x - 46 - i * 16, y + h - i * 14) for i, (x, y) in enumerate(bas)], MAG, .05, (.96, .9), 'rgba(40,6,0,.85)', kant='#ffb03a', bagar=.24, sw=6)
    # sprickorna mellan de stelnade blocken
    celler = [(R.uniform(.03, 1), R.uniform(-1, 1)) for _ in range(74)]; prick = [(F.pt(*c)) for c in celler];
    for (x, y) in prick:                          # varje block: närmaste grannarnas mittlinjer
        N = sorted(prick, key=lambda q: (q[0] - x) ** 2 + (q[1] - y) ** 2)[1:9]; H = []
        for a in range(0, 360, 15):
            c, s_ = math.cos(r(a)), math.sin(r(a)); L = 90
            for (qx, qy) in N: dx, dy = qx - x, qy - y; pr = c * dx + s_ * dy; L = min(L, (dx * dx + dy * dy) / 2 / pr) if pr > 1e-6 else L
            H.append((x + c * max(3, L - 5), y + s_ * max(3, L - 5)))
        k = R.uniform(0, .16); v = (y - CY) / 160; kropp += f'<path d="M {P(H)} Z" fill="{blanda("#1c1a22", "#6a6270", max(0, min(1, .35 - v * .35 + k)))}" stroke="#0a080c" stroke-width="2.4" stroke-linejoin="round"/><path d="M {P(H[13:20])}" fill="none" stroke="#a89ca8" stroke-width="2.4" opacity=".45"/>'
    kropp = f'<rect x="-300" y="100" width="1600" height="600" fill="{lin(b, 0, CY-150, 0, CY+150, [(0, "#a81c04"), (.4, "#f0480c"), (.75, "#ff9a1c"), (1, "#fff08a")])}"/>' + kropp
    sno = [F.pt(.19 + i * .0163 + R.uniform(-.004, .004), -.66 + .16 * math.sin(i * .9) * math.sin(i * .37 + 1) + (.13 if i % 3 == 1 else -.05) + R.uniform(-.09, .09)) for i in range(50)]; kropp += f'<path d="M {P(sno)} L {F.x(1)-20:.0f} 0 L {F.x(.19):.0f} 0 Z" fill="#f4faff"/><path d="M {P(sno)}" fill="none" stroke="#a8c8e8" stroke-width="7" stroke-linejoin="round" opacity=".7"/>'
    x, y = F.pt(.3, .3); bas = [(x - i * 5, y - 34 + i * 13) for i in range(7)]; fram += sloja(b, bas, [(bx - 150 + i * 13, by - 34 + i * 25) for i, (bx, by) in enumerate(bas)], MAG, .04, (.97, .92), 'rgba(40,6,0,.85)', kant='#ffb03a', bagar=.2, sw=6)
    nx, ny = NOSE + F.cap_rx * .6, F.cap_cy; ml = .13 * F.L; d = f'M {nx:.0f} {ny:.0f} Q {nx-ml*.5:.0f} {ny+2:.0f} {nx-ml:.0f} {ny+22:.0f}'; b.extra_pts.append((nx + 22, ny)); fram += sken(d, '#ff6a10', 9, '#fff4b0') + ''.join(f'<path d="M {nx-ml*q:.0f} {ny+4+q*14:.0f} q 7 {l*.6:.0f} 0 {l} q -8 {-l*.4:.0f} 0 {-l} Z" fill="#ffb03a" stroke="#ff6a10" stroke-width="3"/>' for q, l in ((.3, 34), (.55, 52), (.78, 28)))
    for a, l, t in ((128, 64, .14), (120, 84, .175)): x, y = rygg(b, t, 18); fram += horn(b, x, y, a, l * 1.5, 36, ST, 30, 5)
    fram += slits(b, .115, .42, 21, ('#ffffff', '#ffd02c', '#f04a04')) + bryn(b, .115, .42, 21, '#121018')
    return bak, kropp, fram


def mask(b):
    """Maskdansaren: snidad mask, kjol av bast och tyg i kentemönster"""
    F, R = b.F, b.fr; bak = kropp = fram = ''; BAST = ('#e8cc84', '#d0a858', '#f4e0a8', '#b08840'); TRA = ('#c88a54', '#8a5228', '#3e200c'); VIT, ROD_, OCK, SV = '#fbf4e4', '#c8341c', '#f0a820', '#1c120c'
    px, cy = F.ped_x, F.axis(1)
    bak += frans(b, [(px + 26, cy - 34), (px + 26, cy + 34)], lambda u: lerp(122, 238, u), lambda u: 285 - 90 * abs(u * 2 - 1), 150, BAST, 7, 7) + frans(b, [(px + 26, cy - 30), (px + 26, cy + 30)], lambda u: lerp(136, 224, u), lambda u: 150 - 40 * abs(u * 2 - 1), 60, (ROD_, '#e85a30', '#94200c'), 7, 7)
    bak += frans(b, [rygg(b, t, 14) for t in (.26, .35, .45, .55, .65, .75, .84)], lambda u: lerp(104, 146, u), lambda u: 60 + 104 * math.sin(math.pi * min(1, u * .8 + .16)), 190, BAST, 8, 6, 24) + frans(b, [rygg(b, t, 14) for t in (.26, .4, .55, .7, .84)], lambda u: lerp(104, 146, u), lambda u: 34 + 52 * math.sin(math.pi * min(1, u * .8 + .16)), 90, (ROD_, '#e85a30', '#94200c'), 8, 6, 20)
    bak += frans(b, [buk(b, t, 14) for t in (.34, .45, .56, .68, .82)], lambda u: lerp(258, 220, u), lambda u: 116 - u * 40, 150, BAST, 8, 6, -14)
    # kentetyget: rutor och trappsteg
    K = [('#f0a820', '#1c6a34', '#c8341c'), ('#1c120c', '#f0a820', '#fbf4e4'), ('#c8341c', '#f0a820', '#1c120c'), ('#1c3a8a', '#f0a820', '#c8341c')]; nt, nv = 16, 6
    for i in range(nt):
        for j in range(nv):
            t0, t1, v0, v1 = .25 + i * .048, .25 + (i + 1) * .048, -1.05 + j * .35, -1.05 + (j + 1) * .35; c = K[(i + j * 3) % 4]; q = lambda u, v: F.pt(min(1, lerp(t0, t1, u)), lerp(v0, v1, v)); f = lambda L, k: f'<path d="M {P([q(*z) for z in L])} Z" fill="{k}" stroke="{k}" stroke-width=".8"/>'
            kropp += f([(0, 0), (1, 0), (1, 1), (0, 1)], c[0]) + ((f([(0, .22), (1, .22), (1, .4), (0, .4)], c[1]) + f([(0, .62), (1, .62), (1, .8), (0, .8)], c[2])) if (i + j) % 2 else (f([(.5, .06), (.94, .5), (.5, .94), (.06, .5)], c[1]) + f([(.5, .3), (.72, .5), (.5, .7), (.28, .5)], c[2])))
    for i in range(nt + 1): kropp += linje(b, [(min(1, .25 + i * .048), v / 5) for v in range(-5, 6)], SV, 3, .6)
    for j in range(1, nv): kropp += linje(b, [(.25 + k * .15, -1.05 + j * .35) for k in range(6)], SV, 3, .6)
    # masken: trä med bemålning
    kropp += band_kropp(b, -.05, .245, TRA[1], 1, -1.15, 1.15) + ''.join(linje(b, [(R.uniform(0, .06), v), (.12, v + .04), (R.uniform(.18, .24), v)], '#3e200c' if i % 2 else '#d89a64', R.uniform(2, 5), .5) for i, v in enumerate([-1 + k * .11 for k in range(19)]))
    kropp += band_kropp(b, .205, .228, VIT) + band_kropp(b, .228, .25, SV) + ''.join(f'<path d="M {P([F.pt(.206, -1 + k * .2), F.pt(.227, -.9 + k * .2), F.pt(.206, -.8 + k * .2)])} Z" fill="{ROD_}"/>' for k in range(10))
    ex, ey = F.pt(.112, -.22)
    fram += f'<path d="M {ex-74:.0f} {ey+4:.0f} Q {ex-8:.0f} {ey-78:.0f} {ex+76:.0f} {ey-6:.0f} Q {ex+6:.0f} {ey+64:.0f} {ex-74:.0f} {ey+4:.0f} Z" fill="{VIT}" stroke="{SV}" stroke-width="5"/><path d="M {ex-54:.0f} {ey+2:.0f} Q {ex-4:.0f} {ey-52:.0f} {ex+54:.0f} {ey-3:.0f} Q {ex+4:.0f} {ey+42:.0f} {ex-54:.0f} {ey+2:.0f} Z" fill="{ROD_}"/>'
    fram += ''.join(f'<circle cx="{ex+math.cos(r(a))*92:.0f}" cy="{ey+4+math.sin(r(a))*70:.0f}" r="6.5" fill="{VIT}"/>' for a in range(188, 360, 21)) + ''.join(f'<path d="M {F.pt(.09 + i * .026, .3)[0]:.0f} {F.pt(.09 + i * .026, .3)[1]:.0f} l 14 34 -28 0 Z" fill="{(VIT, OCK)[i % 2]}"/>' for i in range(5))
    nx, ny = NOSE + F.cap_rx * .75, F.cap_cy; fram += f'<path d="M {nx-150:.0f} {ny-86:.0f} Q {nx-60:.0f} {ny-78:.0f} {nx+20:.0f} {ny-22:.0f} Q {nx+30:.0f} {ny-6:.0f} {nx+8:.0f} {ny-4:.0f} L {nx-44:.0f} {ny-14:.0f} Q {nx-90:.0f} {ny-52:.0f} {nx-150:.0f} {ny-86:.0f} Z" fill="{lin(b, nx, ny-80, nx, ny, [(0, TRA[0]), (1, TRA[1])])}" stroke="{SV}" stroke-width="3"/>'; b.extra_pts += [(nx + 32, ny), (nx + 26, ny + 60)]
    fram += f'<path d="M {nx+4:.0f} {ny+6:.0f} Q {nx+26:.0f} {ny+28:.0f} {nx-2:.0f} {ny+52:.0f} Q {nx-70:.0f} {ny+66:.0f} {nx-112:.0f} {ny+40:.0f} Q {nx-70:.0f} {ny+6:.0f} {nx+4:.0f} {ny+6:.0f} Z" fill="{SV}" stroke="{ROD_}" stroke-width="7"/>' + ''.join(f'<rect x="{nx-88+i*17:.0f}" y="{ny+17+abs(i-3)*1.6:.0f}" width="12" height="15" rx="2" fill="{VIT}"/>' for i in range(6))
    for k in range(13): x, y = F.pt(.262, -1.02 + k * .17); fram += f'<g transform="translate({x:.0f} {y:.0f}) rotate(8)"><ellipse rx="11" ry="14" fill="{VIT}" stroke="#a8946c" stroke-width="1.6"/><path d="M 0 -9 V 9" stroke="#5a4020" stroke-width="3.6"/><path d="M -4 -6 h 8 M -4 0 h 8 M -4 6 h 8" stroke="#5a4020" stroke-width="1.6"/></g>'      # kaurisnäckor
    for m, dx in ((0, 26), (1, 0)):              # antilophornen
        x, y = rygg(b, .15, 16); bit = horn(b, x + dx, y + 4, 108 - m * 6, 300, 42, TRA if m else ('#8a5228', '#5e3418', '#2a1408'), 46, 13, .7); bak, fram = (bak, fram + bit) if m else (bak + bit, fram)
    x, y = rygg(b, .19, 12); fram += frans(b, [(x + 60, y - 2), (x - 26, y + 2)], 116, 70, 34, (ROD_, '#e85a30', OCK), 14, 6, 30)
    fram += slits(b, .112, .22, 20, ('#ffffff', '#fcd02c', '#a85a0c'))
    return bak, kropp, fram


def anansi(b):
    """Anansi: den sluga spindeln som äger alla sagor. Åtta ben, nät av guldtråd och en burk full av berättelser"""
    F, R = b.F, b.fr; bak = kropp = fram = ''; GU = '#f8c83a'; C1, C2 = '#5a2c78', '#1c0a30'
    def nat(cx, cy, L, a0, a1, n, varv, w=3.4):      # spindelnät: trådar ut från mitten och bågar emellan, med daggdroppar
        A = [lerp(a0, a1, i / (n - 1)) for i in range(n)]; s = ''; T = [L * (1 - .1 * (i % 2)) for i in range(n)]
        for a, l in zip(A, T): e = (cx + math.cos(r(a)) * l, cy - math.sin(r(a)) * l); b.extra_pts.append(e); s += f'<path d="M {cx:.0f} {cy:.0f} L {P([e])}" stroke="#fff4c0" stroke-width="{w}" stroke-linecap="round"/>'
        for k in range(1, varv + 1):
            u = (k / varv) ** .9 * .95; p_ = [(cx + math.cos(r(a)) * l * u, cy - math.sin(r(a)) * l * u) for a, l in zip(A, T)]; d = f'M {P(p_[:1])} '
            for (x0, y0), (x1, y1) in zip(p_, p_[1:]): mx, my = lerp((x0 + x1) / 2, cx, .13), lerp((y0 + y1) / 2, cy, .13); d += f'Q {mx:.1f} {my:.1f} {x1:.1f} {y1:.1f} '
            s += f'<path d="{d}" fill="none" stroke="#fff4c0" stroke-width="{w*.7:.1f}"/>' + ''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{R.uniform(3, 5.4):.1f}" fill="#d8f4ff" stroke="#ffffff" stroke-width="1.6"/>' for x, y in p_ if R.random() < .5)
        tr = ' '.join(f'L {cx+math.cos(r(a))*l*.95:.0f} {cy-math.sin(r(a))*l*.95:.0f}' for a, l in zip(A, T)); return f'<path d="M {cx:.0f} {cy:.0f} {tr} Z" fill="#8a5ac0" opacity=".2"/>' + s
    px, cy = F.ped_x, F.axis(1); bak += nat(px + 34, cy, 330, 118, 242, 9, 6)
    x, y = rygg(b, .5, 26); bak += nat(x, y, 270, 32, 168, 11, 5)
    # benen, fyra bakom och fyra framför
    for t, v, a1, l1, a2, l2 in ((.2, -.5, 66, 190, -34, 200), (.31, -.4, 84, 200, 186, 220), (.24, .5, 304, 150, 226, 180), (.37, .5, 262, 150, 206, 200)): bak += ben_led(b, *F.pt(t, v), a1, l1, a2, l2, 27, '#3e1c58', '#14061f', '#b8902a')
    # guldnätet på sidan
    x, y = F.pt(.63, -.02); q = 74; kropp += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{q*1.25:.0f}" fill="{GU}" opacity=".3" filter="url(#b16)"/>' + ''.join(f'<path d="M {x+math.cos(r(a))*q*.24:.0f} {y+math.sin(r(a))*q*.24:.0f} L {x+math.cos(r(a))*q:.0f} {y+math.sin(r(a))*q:.0f}" stroke="{GU}" stroke-width="7" stroke-linecap="round"/>' for a in range(0, 360, 30)) + ''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{q*k:.0f}" fill="none" stroke="{GU}" stroke-width="7"/>' for k in (.3, .64, 1)) + f'<circle cx="{x:.0f}" cy="{y:.0f}" r="9" fill="{GU}"/>'
    for i in range(6):                           # tvärband av guld bakåt
        t = .78 + i * .036; kropp += band_kropp(b, t, t + .011, GU, .95, -1.1, 1.1, .012)
    for t, v, s_ in ((.4, -.62, 1), (.4, .5, 1), (.47, -.05, .8)): x, y = F.pt(t, v); kropp += f'<path transform="translate({x:.0f} {y:.0f}) scale({s_})" d="M -17 -26 H 17 L 3 0 L 17 26 H -17 L -3 0 Z" fill="#f0382c" stroke="{GU}" stroke-width="4"/>'      # timglas
    for _ in range(300): t, v = R.uniform(.24, .99), R.uniform(-1, 1); x, y = F.pt(t, v); kropp += f'<path d="M {x:.0f} {y:.0f} l {R.uniform(-13, -6):.0f} {R.uniform(-3, 5):.0f}" stroke="{R.choice(("#a878d0", "#7a4aa0", "#2c1046"))}" stroke-width="2" stroke-linecap="round" opacity=".7"/>'
    for t, v, a1, l1, a2, l2 in ((.36, -.1, 112, 230, 200, 260), (.265, .5, 318, 170, 250, 190), (.31, .5, 274, 150, 222, 210), (.36, .45, 236, 160, 176, 190)): fram += ben_led(b, *F.pt(t, v), a1, l1, a2, l2, 34, C1, C2, GU)
    # burken med alla sagor
    x, y = F.pt(.72, .95); b.extra_pts.append((x, y + 168)); fram += f'<path d="M {x:.0f} {y-6:.0f} V {y+72:.0f}" stroke="#fff4c0" stroke-width="3.4"/><circle cx="{x:.0f}" cy="{y+118:.0f}" r="66" fill="{GU}" opacity=".4" filter="url(#b16)"/><path d="M {x-19:.0f} {y+74:.0f} H {x+19:.0f} L {x+22:.0f} {y+88:.0f} Q {x+52:.0f} {y+104:.0f} {x+44:.0f} {y+138:.0f} Q {x+32:.0f} {y+166:.0f} {x:.0f} {y+166:.0f} Q {x-32:.0f} {y+166:.0f} {x-44:.0f} {y+138:.0f} Q {x-52:.0f} {y+104:.0f} {x-22:.0f} {y+88:.0f} Z" fill="{lin(b, x-46, 0, x+46, 0, [(0, "#fff0a0"), (.4, "#f0b42c"), (1, "#8a5408")])}" stroke="#6a3c08" stroke-width="2.6"/><path d="M {x-44:.0f} {y+118:.0f} l 11 -10 11 10 11 -10 11 10 11 -10 11 10 11 -10 11 10" fill="none" stroke="#a8341c" stroke-width="5"/>' + ''.join(stjarna(x + a, y + c, q) for a, c, q in ((-30, 66, 10), (34, 58, 13), (4, 40, 8), (54, 96, 9)))
    # ögonen: två stora och fyra små, och käkarna
    for t, v, q in ((.055, -.62, 8), (.08, -.76, 9), (.155, -.66, 10), (.17, -.38, 8)): x, y = F.pt(t, v); fram += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{q*1.5:.0f}" fill="#f0382c" opacity=".5" filter="url(#b4)"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{q}" fill="{rad(b, x-2, y-2, q, [(0, "#ffc4a0"), (.5, "#e02c1c"), (1, "#5a0404")])}"/><circle cx="{x+q*.3:.0f}" cy="{y-q*.35:.0f}" r="{q*.28:.1f}" fill="#fff"/>'
    nx, ny = NOSE + F.cap_rx * .5, F.cap_cy; fram += horn(b, nx - 40, ny + 26, 288, 66, 24, ('#fff0c0', '#e8b83a', '#7a4a08'), -76) + horn(b, nx - 14, ny + 22, 300, 54, 20, ('#fff0c0', '#e8b83a', '#7a4a08'), -80)
    fram += slits(b, .115, .3, 25, ('#fff8c0', '#f8c83a', '#8a3a04')) + bryn(b, .115, .3, 24, C2)
    return bak, kropp, fram


BAS = dict(rita=rita_saga, back_fins=[], belly_fins=[], pec=None, tail=dict(type='none'), eye=dict(t=.1, v=.4, **INGET), scales=(8, 0), marg=22)
SAGA = [dict(BAS, **p) for p in (
    dict(id='af_mokele', namn='Mokele-mbembe', latin='Serpens congoensis', min=3000, max=6000, langd=6.4, tjock=.8, oga=[0.938, 0.153], sagan=mokele, ped_x=-250, upp=[(0, 22), (.01, 36), (.03, 46), (.055, 47), (.08, 40), (.12, 35), (.19, 38), (.28, 58), (.4, 104), (.52, 128), (.65, 110), (.78, 66), (.9, 32), (1, 9)], ner=[(0, 18), (.01, 30), (.03, 38), (.055, 39), (.09, 34), (.14, 33), (.21, 40), (.31, 70), (.43, 112), (.54, 122), (.67, 92), (.8, 50), (.91, 25), (1, 7)],
         axel=[(0, -128), (.05, -142), (.12, -120), (.21, -56), (.31, -8), (.42, 6), (.7, 10), (.86, -14), (1, -66)], body=[(0, '#26361e'), (.22, '#44593a'), (.5, '#6e8056'), (.74, '#a8ac7a'), (1, '#dcd6a8')], scales=(17, .5), sheen=.4, gill=0, mouth=dict(len=.055, slope=.1, drop=6), pattern=[('flackar', 46, '#1a2a16', (12, 30), (.08, 1), (-1, .15), .5, 4, None)]),
    dict(id='af_inkanyamba', namn='Inkanyamba', latin='Anguilla tempestatis', min=1200, max=2600, langd=5.8, tjock=.74, oga=[0.897, 0.445], sagan=inkanyamba, ped_x=-40, upp=[(0, 34), (.01, 50), (.035, 54), (.07, 62), (.11, 84), (.16, 100), (.25, 104), (.42, 98), (.64, 76), (.85, 44), (1, 22)], ner=[(0, 34), (.01, 46), (.035, 48), (.07, 58), (.11, 82), (.17, 100), (.28, 104), (.45, 96), (.66, 70), (.86, 40), (1, 20)],
         vag=(38, 1.15, .1), body=[(0, '#0e2c54'), (.24, '#1f5a92'), (.5, '#4a98cc'), (.74, '#a4d8f0'), (1, '#f0fbff')], scales=(18, .4), sheen=.6, inner_col='4,20,50', gill=.19, gill_col='#8adcff', mouth=dict(len=.07, slope=.06, drop=12)),
    dict(id='af_grootslang', namn='Grootslang', latin='Elephas serpens', min=4000, max=7000, langd=6.2, tjock=.85, oga=[0.845, 0.382], sagan=grootslang, ped_x=-110, upp=[(0, 54), (.008, 80), (.03, 108), (.07, 128), (.12, 134), (.19, 122), (.3, 108), (.5, 90), (.74, 58), (.9, 32), (1, 16)], ner=[(0, 40), (.01, 66), (.04, 86), (.09, 98), (.18, 104), (.32, 102), (.52, 84), (.75, 52), (.9, 29), (1, 15)],
         vag=(34, 1.2, .3), body=[(0, '#3a3444'), (.22, '#5e5668'), (.5, '#8a8088'), (.76, '#b8a89c'), (1, '#e0d0b4')], scales=(26, .6), sheen=.42, inner_col='16,8,24', gill=0, mouth=dict(len=.09, slope=.18, drop=56), pattern=[('tona', [(.24, '#4a7a5a', 0), (.4, '#4a7a5a', .4), (1, '#2c6a5a', .6)])]),
    dict(id='af_faraofisken', namn='Faraofisken', latin='Rex niloticus', min=600, max=1400, langd=5.2, tjock=.6, oga=[0.898, 0.563], sagan=farao, ped_x=300, upp=[(0, 16), (.012, 42), (.05, 82), (.12, 122), (.24, 152), (.38, 156), (.6, 124), (.84, 62), (1, 42)], ner=[(0, 16), (.014, 42), (.06, 78), (.14, 112), (.28, 140), (.44, 142), (.64, 108), (.86, 56), (1, 40)],
         body=[(0, '#8a5a10'), (.24, '#d09a24'), (.5, '#f4c84a'), (.76, '#fce694'), (1, '#fff6d0')], scales=(28, .4), sheen=.7, inner_col='70,30,0', gill=0, eye=dict(t=.1, v=.3, r=21, iris=('#c8f0ff', '#2a86c8', '#0c2050')), mouth=dict(len=.06, slope=.06)),
    dict(id='af_lejonkarpen', ljus=dict(metall=0., silver=0., pigment=0., moln=.3), namn='Lejonkarpen', latin='Cyprinus leo', min=500, max=1100, langd=5.2, tjock=.64, oga=[0.888, 0.447], sagan=lejon, ped_x=330, upp=[(0, 30), (.012, 58), (.05, 98), (.12, 136), (.24, 164), (.38, 164), (.58, 128), (.82, 62), (1, 30)], ner=[(0, 26), (.014, 54), (.06, 88), (.14, 122), (.28, 148), (.44, 146), (.64, 108), (.85, 54), (1, 28)],
         body=[(0, '#a8480c'), (.2, '#e0761c'), (.44, '#f8a83a'), (.7, '#fcd070'), (1, '#fff0c0')], scales=(38, .5), sheen=.5, inner_col='70,24,0', gill=0, mouth=dict(len=.09, slope=.12, drop=8)),
    dict(id='af_flamingofisken', namn='Flamingofisken', latin='Phoenicopterus piscis', min=250, max=600, langd=4.9, tjock=.58, oga=[0.873, 0.282], sagan=flamingo, ped_x=260, upp=[(0, 30), (.01, 44), (.035, 54), (.065, 54), (.1, 45), (.16, 46), (.24, 74), (.36, 118), (.5, 124), (.68, 88), (.86, 48), (1, 32)], ner=[(0, 28), (.012, 40), (.04, 48), (.07, 46), (.11, 42), (.17, 50), (.26, 88), (.38, 124), (.52, 124), (.7, 84), (.87, 45), (1, 31)],
         axel=[(0, -112), (.05, -134), (.11, -124), (.18, -72), (.27, -16), (.38, 4), (.7, 6), (1, -6)], body=[(0, '#e0385c'), (.24, '#f8688a'), (.5, '#ff94ac'), (.76, '#ffc4d0'), (1, '#fff0f2')], sheen=.55, inner_col='110,10,40', gill=0, eye=dict(t=.06, v=.3, r=15, iris=('#fff8b0', '#f8c82c', '#c86a0c')), mouth=dict(len=.001, slope=0)),
    dict(id='af_baobabmalen', namn='Baobabmalen', latin='Silurus adansoniae', min=1500, max=3500, langd=5.4, tjock=.85, oga=[0.888, 0.597], sagan=baobab, ped_x=260, upp=[(0, 32), (.01, 58), (.04, 86), (.1, 110), (.2, 128), (.36, 130), (.6, 104), (.84, 64), (1, 48)], ner=[(0, 34), (.012, 60), (.05, 88), (.13, 116), (.28, 134), (.45, 130), (.66, 98), (.86, 60), (1, 46)],
         body=[(0, '#4a3224'), (.24, '#6e503c'), (.5, '#94745a'), (.76, '#bc9c7c'), (1, '#dcc4a4')], sheen=.3, inner_col='30,16,8', gill=0, mouth=dict(len=.1, slope=.1, drop=16), pattern=[('mottle', 40, '#2e1e14', (12, 30), (-1, .8), .4)]),
    dict(id='af_lavafisken', namn='Lavafisken', latin='Vulcanus kilimanjari', min=900, max=2200, langd=5.3, tjock=.68, oga=[0.873, 0.561], sagan=lava, ped_x=290, upp=[(0, 28), (.012, 56), (.05, 94), (.12, 128), (.24, 150), (.38, 150), (.6, 116), (.84, 64), (1, 44)], ner=[(0, 28), (.014, 54), (.06, 88), (.14, 118), (.28, 138), (.44, 136), (.64, 104), (.86, 58), (1, 42)],
         body=[(0, '#26242c'), (.5, '#4a4652'), (1, '#f0480c')], sheen=.3, inner_col='20,2,0', gill=0, mouth=dict(len=.001, slope=0)),
    dict(id='af_maskdansaren', namn='Maskdansaren', latin='Persona saltans', min=400, max=1000, langd=5, tjock=.62, oga=[0.862, 0.547], sagan=mask, ped_x=300, upp=[(0, 40), (.01, 72), (.04, 108), (.1, 138), (.2, 154), (.34, 152), (.56, 122), (.82, 66), (1, 44)], ner=[(0, 48), (.01, 76), (.04, 104), (.11, 128), (.22, 142), (.38, 142), (.6, 112), (.84, 60), (1, 42)],
         body=[(0, '#8a5228'), (.5, '#b87a44'), (1, '#e0b070')], sheen=.35, inner_col='30,12,0', gill=0, mouth=dict(len=.001, slope=0)),
    dict(id='af_anansi', namn='Anansi', latin='Aranea fabularum', min=300, max=800, langd=4.8, tjock=.78, oga=[0.84, 0.495], sagan=anansi, ped_x=340, upp=[(0, 30), (.012, 58), (.05, 94), (.12, 122), (.2, 126), (.28, 120), (.42, 156), (.6, 170), (.78, 130), (.92, 66), (1, 34)], ner=[(0, 28), (.014, 56), (.06, 88), (.13, 112), (.21, 116), (.29, 112), (.43, 146), (.6, 158), (.78, 120), (.92, 62), (1, 33)],
         body=[(0, '#1c0a30'), (.26, '#3e1c5c'), (.52, '#5e3484'), (.78, '#8a5cb0'), (1, '#b48cd4')], sheen=.5, inner_col='10,0,24', gill=0, mouth=dict(len=.08, slope=.1, drop=10)),
)]
