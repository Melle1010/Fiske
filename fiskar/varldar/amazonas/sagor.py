"""De tio sagofiskarna i Amazonas. Kroppen, ögat och fenorna kommer från former.py, och hornen, lockarna, slöjorna och fjädrarna från fiskar/saga/rita_saga.py.
Kampen i 3D bygger kroppen av det som är helt täckande i bilden (byggKropp i prototyp/boss.js). Därför ritas allt som sticker ut utanför kroppen
i en grupp med styrkan GENOM, och en gång till ovanpå, men då bara innanför kroppens kant."""
import math
from former import Rit, slut, ovanifran, mjuk, NOSE, CY, P, catmull, lerp, lin, rad, horn, kurva, r, GULD, MORK
from rita_saga import GENOM, lock, fjader, sloja, sken, stjarna, nackros, slits, kristall
from familjer import tandrad


class Sago(Rit):
    def ihop(self, defs0, bak, kropp, fram):
        bak2, inne, fram2 = self.p['delar'](self); return defs0, f'<g opacity="{GENOM}">{bak2}{bak}{fram}{fram2}</g>{kropp}<g clip-path="url(#cBody)">{inne}</g><mask id="mKant"><path d="{self.F.body_path()}" fill="#fff" stroke="#fff" stroke-width="3.4"/></mask><g mask="url(#mKant)">{fram}{fram2}</g>'      # masken går ett par pixlar utanför kroppen, annars syns en söm
    def svg(self, bredd=1200, luft=22):
        defs0, s = self.bygg(); pts = self.F.bbox_pts + self.extra_pts; x0, x1, y0, y1 = min(q[0] for q in pts) - luft, max(q[0] for q in pts) + luft, min(q[1] for q in pts) - luft, max(q[1] for q in pts) + luft
        t, v = self.p['blick']; self.oga = [round((self.F.x(t) - x0) / (x1 - x0), 3), round((self.F.y(t, v) - y0) / (y1 - y0), 3)]; return slut(defs0 + ''.join(self.defs), s, x0, y0, x1 - x0, y1 - y0, bredd)


SAGA = []
def saga(id, namn, latin, min, max, langd, tjock, delar, **p):
    """p är samma fält som i former.py. blick = (t, v): var ögat sitter. oga i arter.js (0-1 i bilden) räknas ut här"""
    q = dict(p, id='am_' + id, delar=delar); q.setdefault('mun', None); q.setdefault('blick', q['oga'][:2] if q.get('oga') else None); b = Sago(dict(q)); b.svg()
    SAGA.append(dict(id='am_' + id, namn=namn, latin=latin, min=min, max=max, langd=langd, tjock=tjock, oga=b.oga, rita=lambda _: Sago(dict(q)).svg()))


# ================= byggdelar =================
def ovan(b, t, ned=0): return b.F.x(t), b.F.yt(t) + ned
def under(b, t, upp=0): return b.F.x(t), b.F.yb(t) - upp
def pa(b, t, v): return b.F.x(t), b.F.y(t, v)


def blad(b, x, y, a, l, w, farg, boj=0, flikar=0, op=1):
    """löv med mittnerv och sidonerver. flikar = så många djupa hack på varje sida (monstera). farg = (ljus, mellan, mörk)"""
    n = 60; K = kurva(x, y, a, l, boj, n); U, N = [], []
    for i, (px, py, d) in enumerate(K):
        s = i / n; br = w / 2 * max(0, math.sin(math.pi * min(1, s * .93 + .07))) ** .75
        if flikar: k = (s * flikar * 1.12) % 1; br *= 1 if k < .72 or s > .9 else .34
        nx, ny = math.sin(r(d)), math.cos(r(d)); fram = br * .35; U.append((px - nx * br + math.cos(r(d)) * fram, py - ny * br - math.sin(r(d)) * fram)); N.append((px + nx * br + math.cos(r(d)) * fram, py + ny * br - math.sin(r(d)) * fram))
    b.extra_pts += U + N; K0 = K[n // 2]; nx, ny = math.sin(r(K0[2])) * w / 2, math.cos(r(K0[2])) * w / 2; d = f'M {x:.1f} {y:.1f} L {P(U[1:])} L {P(N[::-1][:-1])} Z'
    f = lin(b, K0[0] - nx, K0[1] - ny, K0[0] + nx, K0[1] + ny, [(0, farg[0]), (.48, farg[1]), (.52, farg[2]), (1, farg[1])]); ne = ''
    for i in range(5, n - 5, max(4, n // 12)): j = min(n, i + 5); ne += f'M {K[i][0]:.1f} {K[i][1]:.1f} L {lerp(K[i][0], U[j][0], .86):.1f} {lerp(K[i][1], U[j][1], .86):.1f} M {K[i][0]:.1f} {K[i][1]:.1f} L {lerp(K[i][0], N[j][0], .86):.1f} {lerp(K[i][1], N[j][1], .86):.1f} '
    return f'<g opacity="{op}"><path d="{d}" fill="{f}" stroke="rgba(10,24,6,.45)" stroke-width="1.8" stroke-linejoin="round"/><path d="{ne}" stroke="rgba(230,255,190,.35)" stroke-width="{max(1.2, w*.018):.1f}" fill="none"/><path d="M {P([(q[0], q[1]) for q in K[:-2]])}" stroke="rgba(235,255,200,.75)" stroke-width="{max(1.6, w*.035):.1f}" fill="none" stroke-linecap="round"/></g>'


def juvel(b, x, y, q, c, fatt=('#fff6c0', '#f2bf3a', '#8a5a0c')):
    return (f'<circle cx="{x+1:.1f}" cy="{y+q*.4:.1f}" r="{q*1.42:.1f}" fill="rgba(60,30,0,.45)" filter="url(#b4)"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{q*1.4:.1f}" fill="{rad(b, x-q*.5, y-q*.6, q*2.2, [(0, fatt[0]), (.5, fatt[1]), (1, fatt[2])])}"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{q:.1f}" fill="{c}"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{q:.1f}" fill="{rad(b, x+q*.3, y+q*.4, q*1.3, [(0, "#ffffff", .6), (.6, "#ffffff", 0), (1, "#000000", .4)])}"/>'
            f'<path d="M {x-q*.5:.1f} {y-q*.1:.1f} L {x-q*.2:.1f} {y-q*.55:.1f} L {x+q*.4:.1f} {y-q*.5:.1f} L {x+q*.55:.1f} {y:.1f} L {x+q*.1:.1f} {y+q*.5:.1f} Z" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.4"/><ellipse cx="{x-q*.34:.1f}" cy="{y-q*.42:.1f}" rx="{q*.3:.1f}" ry="{q*.18:.1f}" fill="#fff" opacity=".95"/>')


def spiral(x, y, q, varv=1.7, sg=1, start=0):
    pts = [(x + math.cos(start + sg * u * varv * 6.283) * q * (1 - u * .9), y + math.sin(start + sg * u * varv * 6.283) * q * (1 - u * .9)) for u in [i / 26 for i in range(27)]]; return f'M {pts[0][0]:.1f} {pts[0][1]:.1f} {catmull(pts)}'


def relief(d, w=6, ljus='#fff8d0', mork='rgba(110,60,0,.75)', mitt='#f8d060'):      # upphöjd guldtråd
    return f'<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="{d}" stroke="{mork}" stroke-width="{w*1.7:.1f}" transform="translate(1.5 2.5)"/><path d="{d}" stroke="{mitt}" stroke-width="{w}"/><path d="{d}" stroke="{ljus}" stroke-width="{w*.38:.1f}" transform="translate(-.6 -1.4)"/></g>'


def lykta(x, y, q, c, o=1): return f'<g opacity="{o}"><circle cx="{x:.1f}" cy="{y:.1f}" r="{q*3.2:.1f}" fill="{c}" opacity=".3" filter="url(#b16)"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{q*1.7:.1f}" fill="{c}" opacity=".6" filter="url(#b4)"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{q:.1f}" fill="{c}"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{q*.62:.1f}" fill="#fffff0"/></g>'


# ================= Eldoradofisken: allt är guld, som i sagan om guldstaden =================
def eldorado(b):
    R, F = b.F.rng, b.F; bak = kropp = fram = ''; G = ['#8a5408', '#e0a01e', '#ffe27a']; SM, TU, RU = '#12a060', '#1fb4b0', '#d8203a'
    n = 9; bas = [ovan(b, .27 + i * .076, 16) for i in range(n)]; tips = [(x - 26 - i * 13, y - h) for i, ((x, y), h) in enumerate(zip(bas, [118, 172, 190, 190, 182, 170, 156, 140, 96]))]
    bak += sloja(b, bas, tips, G, .05, (1, .96), 'rgba(110,60,0,.6)', bagar=.16, sw=5)
    for i in range(n):
        A, B = bas[i], tips[i]; bak += relief(f'M {A[0]:.1f} {A[1]:.1f} L {lerp(A[0], B[0], .97):.1f} {lerp(A[1], B[1], .97):.1f}', 6)
        if i < n - 1: C = [(lerp(bas[i][k], bas[i + 1][k], .5), lerp(tips[i][k], tips[i + 1][k], .5)) for k in (0, 1)]; bak += relief(spiral(lerp(*C[0], .68), lerp(*C[1], .68), 23, 1.6, 1, 1), 4.4) + relief(spiral(lerp(*C[0], .36), lerp(*C[1], .36), 16, 1.5, -1, 2), 3.8)
    for i in range(n): bak += juvel(b, *tips[i], 11, SM if i % 2 == 0 else TU)
    px, cy = F.ped_x, F.axis(1); bas = [(px + 24, cy + d) for d in (-46, -34, -20, -7, 7, 20, 34, 46)]; tips = [(px - 74, cy - 178), (px - 142, cy - 158), (px - 176, cy - 92), (px - 170, cy - 26), (px - 170, cy + 26), (px - 176, cy + 92), (px - 142, cy + 158), (px - 74, cy + 178)]
    bak += sloja(b, bas, tips, G, 0, (1, .96), 'rgba(110,60,0,.6)', bagar=.14, sw=5) + ''.join(relief(f'M {A[0]:.1f} {A[1]:.1f} L {lerp(A[0], B[0], .97):.1f} {lerp(A[1], B[1], .97):.1f}', 6) for A, B in zip(bas, tips)) + ''.join(relief(spiral((bas[i][0] + tips[i][0] + bas[i + 1][0] + tips[i + 1][0]) / 4 - 44, (bas[i][1] + tips[i][1] + bas[i + 1][1] + tips[i + 1][1]) / 4 * 1.0, 19, 1.6, 1 if i < 3 else -1), 4) for i in range(7)) + ''.join(juvel(b, *q, 10, (SM, TU, RU)[i % 3]) for i, q in enumerate(tips))
    for t0, t1, H in ((.6, .86, 118), (.38, .47, 134)):
        m = 6; bas = [under(b, lerp(t0, t1, i / (m - 1)), 16) for i in range(m)]; tips = [(x - 44 - i * 10, y + H * (1 - .1 * abs(i - 1.5))) for i, (x, y) in enumerate(bas)]; bak += sloja(b, bas, tips, G, -.05, (1, .96), 'rgba(110,60,0,.6)', bagar=.18, sw=4) + ''.join(relief(f'M {A[0]:.1f} {A[1]:.1f} L {lerp(A[0], B[0], .97):.1f} {lerp(A[1], B[1], .97):.1f}', 5) for A, B in zip(bas, tips)) + ''.join(juvel(b, *q, 8, TU if i % 2 else SM) for i, q in enumerate(tips))
    # solen på sidan
    x, y = pa(b, .53, -.04); q = 78; sol = ''.join(f'<path d="M {x+math.cos(r(v-7))*q*.98:.1f} {y+math.sin(r(v-7))*q*.98:.1f} L {x+math.cos(r(v))*q*(1.62 if k % 2 else 1.4):.1f} {y+math.sin(r(v))*q*(1.62 if k % 2 else 1.4):.1f} L {x+math.cos(r(v+7))*q*.98:.1f} {y+math.sin(r(v+7))*q*.98:.1f} Z" fill="{"#ffe88a" if k % 2 else "#f0b42a"}" stroke="rgba(110,60,0,.7)" stroke-width="2"/>' for k, v in enumerate(range(0, 360, 18)))
    kropp += f'<circle cx="{x}" cy="{y+6}" r="{q*1.3}" fill="rgba(90,45,0,.5)" filter="url(#b16)"/>{sol}<circle cx="{x:.1f}" cy="{y:.1f}" r="{q}" fill="{rad(b, x-q*.35, y-q*.4, q*1.7, [(0, "#fffbd8"), (.4, "#ffd64a"), (.8, "#d08c12"), (1, "#8a5408")])}" stroke="#8a5408" stroke-width="3"/>' + relief(f'M {x-q*.82:.1f} {y:.1f} A {q*.82:.1f} {q*.82:.1f} 0 1 1 {x+q*.82:.1f} {y:.1f} A {q*.82:.1f} {q*.82:.1f} 0 1 1 {x-q*.82:.1f} {y:.1f}', 4)
    kropp += relief(f'M {x-34:.0f} {y-14:.0f} q 12 -10 24 0 q -12 8 -24 0 M {x+10:.0f} {y-14:.0f} q 12 -10 24 0 q -12 8 -24 0 M {x-5:.0f} {y-18:.0f} l -5 24 q 5 7 10 0 l -5 -24 M {x-22:.0f} {y+24:.0f} q 22 15 44 0 q -22 5 -44 0', 4)
    for i, c in enumerate([SM, TU, RU, SM]): x, y = pa(b, .76 + i * .062, -.02); kropp += juvel(b, x, y, 15 - i * 1.6, c)
    for t, v, sg in ((.335, -.62, 1), (.335, .6, -1), (.72, -.55, -1), (.72, .55, 1), (.43, -.86, 1), (.44, .86, -1)): x, y = pa(b, t, v); kropp += relief(spiral(x, y, 24, 1.8, sg, t * 9), 4.6)
    x, y = pa(b, .31, -.02); kropp += juvel(b, x, y, 19, SM)
    # pannbandet med guldplattor, och näsringen
    for i in range(6): t = .235 - i * .031; x, y = ovan(b, t, 12); a = 118 - i * 8; l = 96 + 30 * math.sin(i / 5 * 3.14); K = kurva(x, y, a, l, 0); c, s = math.cos(r(a)), -math.sin(r(a)); fram += f'<path d="M {x-s*11:.1f} {y+c*11:.1f} L {K[-1][0]-s*21:.1f} {K[-1][1]+c*21:.1f} Q {K[-1][0]+c*24:.1f} {K[-1][1]+s*24:.1f} {K[-1][0]+s*21:.1f} {K[-1][1]-c*21:.1f} L {x+s*11:.1f} {y-c*11:.1f} Z" fill="{lin(b, x-s*20, y+c*20, x+s*20, y-c*20, [(0, "#fff2a8"), (.45, "#f0b82a"), (1, "#8a5408")])}" stroke="#7a4806" stroke-width="2"/>' + juvel(b, lerp(x, K[-1][0], .8), lerp(y, K[-1][1], .8), 9, (TU, SM)[i % 2]); b.extra_pts.append((K[-1][0] + c * 20, K[-1][1] + s * 20))
    nx, ny = NOSE + F.cap_rx * .55, F.cap_cy + 44; fram += f'<path d="M {nx-6} {ny-30} C {nx+44} {ny-26} {nx+48} {ny+48} {nx-4} {ny+50} C {nx-54} {ny+48} {nx-50} {ny-24} {nx-14} {ny-30} C {nx-28} {ny-8} {nx-26} {ny+18} {nx-2} {ny+18} C {nx+18} {ny+16} {nx+16} {ny-12} {nx-6} {ny-30} Z" fill="{lin(b, nx-40, ny, nx+40, ny, [(0, "#fff2a8"), (.5, "#f0b82a"), (1, "#9a6410")])}" stroke="#7a4806" stroke-width="2.4"/>' + juvel(b, nx - 3, ny + 34, 8, RU); b.extra_pts += [(nx + 44, ny + 50)]
    for _ in range(22): t = R.uniform(.05, .97); fram += stjarna(*pa(b, t, R.uniform(-.85, .7)), R.uniform(6, 17), '#fffef0', R.uniform(.6, 1))
    return bak, kropp, fram


saga('eldorado', 'Eldoradofisken', 'Cichla eldorado', 300, 700, 5.0, .62, eldorado, px=430, smycken=True, form=[(0, 16, 18), (.03, 50, 44), (.1, 104, 82), (.2, 148, 120), (.34, 172, 146), (.5, 166, 146), (.68, 124, 116), (.84, 74, 74), (.94, 56, 56), (1, 56, 55)], farg=['#8a5408', '#d8981a', '#f8cc3a', '#ffe58a', '#c88a18'], fjall=(44, .95, 'rgba(110,60,0,.85)'), glans=.4, inre=.3, fena=None, mon=[('fjallkant', '#fff6b0', .15, .7, (-1, 1), (-.5, .3)), ('zon', (-.03, 1.02), (-1.1, 1.1), '#ffb000', .22, 4)], over=[('zon', (.2, 1.02), (-1.1, 1.1), '#ffc21e', .34, 6)], oga=(.12, -.26, 25, ('#d8ffe8', '#12a868', '#04402a')), gal=dict(t=.255), mun=dict(l=.065, lut=.12, lapp='#fff0a0', w=4), brost=dict(t=.27, v=.4, l=130, vin=16, vid=54, col=('#c88a18', '#ffe88a'), op=(1, .95), kant=('#fff8c8', 9)))


# ================= Yacumama: vattnets moder, en orm så stor som floden =================
def yacumama(b):
    R, F = b.F.rng, b.F; bak = kropp = fram = ''; V = ['#0a6a78', '#22b4bc', '#b8fff4']
    def fena(ta, tb, H, sida, n=9, lut=60):
        bas = [(ovan(b, lerp(ta, tb, i / (n - 1)), 14) if sida < 0 else under(b, lerp(ta, tb, i / (n - 1)), 14)) for i in range(n)]; h = lambda i: H * math.sin(math.pi * (.14 + .76 * i / (n - 1))) ** .8
        return sloja(b, bas, [(x - lut - i * 5, y + sida * h(i)) for i, (x, y) in enumerate(bas)], V, .12 * -sida, (.95, .6), 'rgba(235,255,250,.5)', (16, '#eafffb', 2, 5), '#e8fffa', .1)
    bak += fena(.13, .3, 112, -1) + fena(.31, .5, 92, -1) + fena(.51, .68, 84, -1) + fena(.69, .84, 66, -1) + fena(.85, .985, 50, -1, 7, 40) + fena(.24, .34, 70, 1, 6) + fena(.56, .66, 58, 1, 6)
    px, cy = F.ped_x, F.axis(1)
    for sg in (-1, 1): bas = [(px + 40, cy + sg * d) for d in (0, 4, 8, 11)]; bak += sloja(b, bas, [(px - 120, cy + sg * 8), (px - 176, cy + sg * 62), (px - 150, cy + sg * 118), (px - 60, cy + sg * 104)], V, -.14 * sg, (.95, .6), 'rgba(235,255,250,.5)', None, '#e8fffa')
    # anakondans fläckar med gul ring
    for i in range(24):
        t = .15 + i * .036; x, y = pa(b, t, -.52 if i % 2 else -.66); q = (30 if i % 2 == 0 else 24) * (F.hojd(t) / 132); kropp += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{q*1.15:.0f}" ry="{q*.8:.0f}" fill="#04110a" opacity=".92" filter="url(#b1)"/>'
        x, y = pa(b, t + .012, .22 + .12 * (i % 2)); q *= .68; kropp += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{q*1.45:.0f}" ry="{q*1.15:.0f}" fill="#04110a" opacity=".9" filter="url(#b1)"/><ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{q*.85:.0f}" ry="{q*.62:.0f}" fill="#f0d23a" filter="url(#b1)"/><ellipse cx="{x-2:.0f}" cy="{y-2:.0f}" rx="{q*.4:.0f}" ry="{q*.28:.0f}" fill="#fff6a8"/>'
    for i in range(34): t = .13 + i * .025; x, y = pa(b, t, .0); kropp += lykta(x, y, 4.4 * F.hojd(t) / 132 + 1, '#5affe8', .8)
    kropp += b.monster([('strimma', [(.03, -.3), (.075, -.12), (.115, .1)], 22, '#04110a', .9, (.052, .118), 2), ('strimma', [(.03, -.62), (.12, -.5)], 9, '#f0d23a', .85, (.02, .118), 1.5)])
    # vatten som slår om kroppen
    for t, l, sg in ((.21, 210, 1), (.44, 230, -1), (.63, 210, 1), (.8, 160, -1)):
        x, y = pa(b, t, .1); H = F.hojd(t) * .5; P = [(x + l * .5, y - sg * (H + 22)), (x + l * .12, y - sg * (H + 66)), (x + l * .02, y + sg * H * .1), (x - l * .1, y + sg * (H + 64)), (x - l * .62, y + sg * (H + 6))]
        Q = [tuple(sum(math.comb(4, k) * u ** k * (1 - u) ** (4 - k) * P[k][j] for k in range(5)) for j in (0, 1)) for u in [i / 40 for i in range(41)]]
        def slinga(w, dy=0):      # ett band av vatten som är tjockast mitt på kroppen
            V1, V2 = [], []
            for i, q in enumerate(Q): a_, c_ = Q[max(0, i - 1)], Q[min(40, i + 1)]; nx, ny = -(c_[1] - a_[1]), c_[0] - a_[0]; d_ = math.hypot(nx, ny) or 1; ww = w * math.sin(math.pi * (.02 + .96 * i / 40)) ** .7; V1.append((q[0] + nx / d_ * ww, q[1] + dy + ny / d_ * ww)); V2.append((q[0] - nx / d_ * ww, q[1] + dy - ny / d_ * ww))
            return 'M ' + ' L '.join(f'{a_:.0f} {c_:.0f}' for a_, c_ in V1 + V2[::-1]) + ' Z'
        fram += f'<path d="{slinga(19)}" fill="#3ad0de" opacity=".5"/><path d="{slinga(11, 3)}" fill="#8af0f4" opacity=".55" filter="url(#b1)"/><path d="{slinga(3.4, -7)}" fill="#f4fffe" opacity=".95"/><path d="{slinga(2, 8)}" fill="#ffffff" opacity=".6"/>'
        for i in range(7): fram += f'<circle cx="{x-l*.62+R.uniform(-30, 26):.0f}" cy="{y+sg*(H+10)+R.uniform(-34, 26):.0f}" r="{R.uniform(4, 11):.1f}" fill="#c8fbff" opacity=".85" stroke="#4ab8c8" stroke-width="1.5"/>'
        b.extra_pts += [(x - l * .7, y + sg * (H + 44)), (x + l * .5, y - sg * (H + 50))]
    # kronan av korall och hakfenorna
    for i, (t, a, l) in enumerate([(.1, 146, 96), (.088, 132, 128), (.074, 118, 112), (.06, 104, 78)]): x, y = ovan(b, t, 12); f = ('#fff4d0', '#f0b87a', '#a85a34'); fram += horn(b, x, y, a, l, 21, f, 26, 4); K = kurva(x, y, a, l, 26); fram += horn(b, K[6][0], K[6][1], K[6][2] - 44, l * .38, 11, f, 10) + horn(b, K[9][0], K[9][1], K[9][2] + 40, l * .28, 8, f, 10)
    bas = [pa(b, .105 - i * .006, .5 + i * .08) for i in range(5)]; fram += sloja(b, bas, [(x - 96 + i * 10, y + 34 + i * 18) for i, (x, y) in enumerate(bas)], V, -.1, (.95, .65), 'rgba(235,255,250,.5)', None, '#e8fffa', .12)
    nx, ny = b.munpunkt(); fram += f'<path d="M {nx-10} {ny+6} C {nx+24} {ny+4} {nx+40} {ny+20} {nx+58} {ny+12} L {nx+92} {ny-6} L {nx+66} {ny+16} L {nx+96} {ny+30} L {nx+56} {ny+22} C {nx+36} {ny+30} {nx+20} {ny+16} {nx-10} {ny+14} Z" fill="#e02a4a" stroke="#7a0a1e" stroke-width="2"/>'; b.extra_pts += [(nx + 96, ny + 30)]
    fram += horn(b, nx - 26, ny + 6, 268, 34, 9, ('#ffffff', '#f4ecd0', '#a89868'), -14) + horn(b, nx - 50, ny + 8, 266, 20, 7, ('#ffffff', '#f4ecd0', '#a89868'), -10) + slits(b, .042, .42, 20, ('#eafffb', '#2af0d8', '#056a68'))
    return bak, kropp, fram


saga('yacumama', 'Yacumama', 'Eunectes yacumama', 1200, 3500, 6.4, .8, yacumama, px=-190, form=[(0, 26, 24), (.012, 48, 40), (.032, 70, 56), (.06, 78, 63), (.09, 63, 56), (.13, 57, 56), (.22, 67, 67), (.4, 75, 75), (.58, 69, 69), (.76, 51, 51), (.9, 29, 29), (1, 12, 12)], axel=[(0, 34), (.05, 14), (.1, -14), (.17, -56), (.25, -30), (.36, 56), (.45, 74), (.56, 0), (.66, -62), (.76, -34), (.87, 44), (.95, 40), (1, 14)], farg=['#0c2a1c', '#1c5a3a', '#3a8a4e', '#a8b85a', '#f0e8a0'], fjall=(17, .75), glans=.4, slut=.5, gal=dict(t=.112, v=(-.4, .8), slat=True, boj=.12, styrka=.6), mun=dict(l=.055, lut=.1, y=4, w=4.6), oga=None, blick=(.042, -.42))


# ================= Curupiran: skogens väktare med eldrött hår och fötterna bakvända =================
def curupira(b):
    R, F = b.F.rng, b.F; bak = kropp = fram = ''; GR = [('#b8e05a', '#5a9a2a', '#2a5a18'), ('#8ac84a', '#3e8030', '#1c4a1c'), ('#d0dc5a', '#8a9a2a', '#4a5a14'), ('#6ab85a', '#2a7040', '#123c24')]
    px, cy = F.ped_x, F.axis(1)
    for a, l, w, bj in ((122, 178, 96, 26), (238, 178, 96, -26), (148, 236, 118, 14), (212, 236, 118, -14), (180, 262, 128, 0)): bak += blad(b, px + 26, cy + (180 - a) * -.3, a, l, w, GR[1 if abs(a - 180) > 40 else 0], bj, 5)
    for t, a, l in ((.72, 238, 120), (.8, 232, 104), (.87, 226, 82)): x, y = under(b, t, 14); bak += blad(b, x, y, a, l, 60, GR[3], -18, 4)
    # fötterna: tårna pekar bakåt, så att spåren lurar den som följer efter
    for x, y, m in ((*under(b, .5, 12), .9), (*under(b, .42, 12), 1.05)):
        bak += f'<path d="M {x+24*m:.0f} {y-6:.0f} C {x+20*m:.0f} {y+40*m:.0f} {x+26*m:.0f} {y+64*m:.0f} {x+30*m:.0f} {y+84*m:.0f} C {x+30*m:.0f} {y+106*m:.0f} {x-10*m:.0f} {y+110*m:.0f} {x-70*m:.0f} {y+108*m:.0f} C {x-86*m:.0f} {y+106*m:.0f} {x-84*m:.0f} {y+84*m:.0f} {x-66*m:.0f} {y+80*m:.0f} C {x-34*m:.0f} {y+74*m:.0f} {x-24*m:.0f} {y+50*m:.0f} {x-26*m:.0f} {y-6:.0f} Z" fill="{lin(b, x-20, y, x+30, y+100, [(0, "#4a6a24"), (.4, "#8a7a3a"), (1, "#a87a44")])}" stroke="rgba(30,24,6,.6)" stroke-width="2.4"/>' + ''.join(f'<ellipse cx="{x-(84-i*3)*m:.0f}" cy="{y+(82+i*7.5)*m:.0f}" rx="{(15-i*1.4)*m:.1f}" ry="{(8.4-i*.7)*m:.1f}" fill="#b88a50" stroke="rgba(30,24,6,.6)" stroke-width="1.8"/><ellipse cx="{x-(92-i*3)*m:.0f}" cy="{y+(81+i*7.5)*m:.0f}" rx="{4*m:.1f}" ry="{4*m:.1f}" fill="#f0dca8"/>' for i in range(4)) + f'<path d="M {x+4*m:.0f} {y+92*m:.0f} q 16 -2 20 -12" stroke="rgba(30,24,6,.45)" stroke-width="2.4" fill="none"/>'; b.extra_pts += [(x - 104 * m, y + 112 * m)]
    # kroppen är täckt av löv som ligger som fjäll
    for j in range(17):
        t = 1.0 - j * .046
        for i in range(8):
            v = -1.0 + (i + (.5 if j % 2 else 0)) * .27
            if v < 1.05: x, y = pa(b, t, max(-1, min(1, v))); q = F.hojd(t) * .34 + 14; kropp += blad(b, x + q * .4, y, 180 + v * -14 + R.uniform(-9, 9), q * R.uniform(.98, 1.2), q * .58, R.choice(GR[:3] if v < .3 else [GR[2], ('#d8b86a', '#a8803a', '#6a4a1c'), GR[0]]), R.uniform(-10, 10), op=.96)
    # ansiktet: brunt trä med ett elakt leende och gröna tänder
    TR = [(0, '#5a7a2a'), (.4, '#8a7a3a'), (1, '#b88a4c')]; h = F.x(.255); d = f'M {h} {F.yt(.2)-40} C {h-34} {CY-60} {h-34} {CY+60} {h+16} {F.yb(.22)+40} L 1260 {F.yb(.1)+80} L 1260 {F.yt(.1)-80} Z'
    kropp += f'<path d="{d}" fill="rgba(10,20,4,.6)" filter="url(#b8)" transform="translate(-9 3)"/><path d="{d}" fill="{lin(b, 0, CY-120, 0, CY+120, TR)}"/>' + ''.join(f'<path d="M {F.x(.24)-R.uniform(-8,16):.0f} {CY+v:.0f} q {R.uniform(40,90):.0f} {R.uniform(-9,9):.0f} {R.uniform(110,190):.0f} {-v*.35:.0f}" stroke="rgba(50,34,10,.35)" stroke-width="{R.uniform(1.6,3.4):.1f}" fill="none"/>' for v in range(-120, 121, 15))
    kropp += f'<path d="M {F.x(.24):.0f} {CY-120} C {F.x(.24)-20:.0f} {CY-40} {F.x(.24)-20:.0f} {CY+40} {F.x(.22):.0f} {CY+130}" stroke="#fff" stroke-width="22" opacity=".12" fill="none" filter="url(#b8)"/>'
    x0, y0, x1, y1 = F.x(.012), F.cap_cy + 26, F.x(.16), F.cap_cy + 8; kropp += f'<path d="M {x0:.0f} {y0:.0f} Q {lerp(x0,x1,.5):.0f} {y0+26:.0f} {x1:.0f} {y1-14:.0f} Q {lerp(x0,x1,.42):.0f} {y0+68:.0f} {x0-4:.0f} {y0+14:.0f} Z" fill="#2a0e08" stroke="#4a2a10" stroke-width="4"/>'
    for i in range(7): u = (i + .5) / 7; x = lerp(x0 - 4, x1 + 14, u); y = lerp(y0, y1 - 8, u ** 2) + 42 * u * (1 - u); kropp += f'<path d="M {x-9:.0f} {y-3:.0f} L {x+9:.0f} {y-2:.0f} L {x+1:.0f} {y+19:.0f} Z" fill="#9af05a" stroke="#2a5a14" stroke-width="1.5"/>'
    # håret: lågor
    ELD = [('#e8260a', '#ffb02a'), ('#ff5a14', '#ffd84a'), ('#c8140a', '#ff7a1e'), ('#ff7a1e', '#fff08a')]
    b.extra_pts += [(F.x(.35), F.yt(.35) - 200)]
    for i in range(30)[::-1]: t = .045 + i * .0175; x, y = ovan(b, t, 24); bak += lock(b, x, y, 112 + i * 1.1 + R.uniform(-9, 9), 176 + 74 * math.sin(math.pi * min(1, i / 20)) - max(0, i - 18) * 9, 52, *ELD[i % 4], 46 + R.uniform(-12, 12), 20, 'rgba(255,240,170,.6)')
    for i in range(6): x, y = ovan(b, .05 + i * .02, 26); fram += lock(b, x, y, 128 + i * 6 + R.uniform(-5, 5), 118 - i * 7, 36, *ELD[(i + 1) % 4], 44, 16, 'rgba(255,240,170,.6)')
    x, y = pa(b, .24, -.5); fram += blad(b, x + 6, y + 14, 152, 148, 62, GR[0], -14) + blad(b, x + 2, y + 10, 150, 104, 34, ('#f0c8a0', '#d8906a', '#a85a3a'), -14)      # örat
    x, y = pa(b, .31, .42); fram += blad(b, x + 10, y, 204, 168, 84, GR[0], -12, 4)
    fram += b.ogat(.115, -.22, 27, ('#fff8a0', '#f0a81e', '#8a2a06')) + f'<path d="M {F.x(.115)-44:.0f} {F.y(.115,-.22)-30:.0f} Q {F.x(.115)+4:.0f} {F.y(.115,-.22)-50:.0f} {F.x(.115)+40:.0f} {F.y(.115,-.22)-12:.0f} Q {F.x(.115)+2:.0f} {F.y(.115,-.22)-30:.0f} {F.x(.115)-44:.0f} {F.y(.115,-.22)-30:.0f} Z" fill="#c8240a" stroke="#6a1006" stroke-width="2"/>'
    for i in range(9): x, y = pa(b, .16 + .012 * (i % 3) - .02, .02 + .035 * i); kropp += f'<ellipse cx="{x+R.uniform(-22,22):.0f}" cy="{y:.0f}" rx="4.6" ry="3.8" fill="#6a3a14" opacity=".6"/>'
    return bak, kropp, fram


saga('curupira', 'Curupiran', 'Hoplias curupira', 300, 800, 5.1, .74, curupira, px=420, nos=.5, form=[(0, 48, 52), (.03, 74, 70), (.1, 106, 90), (.2, 132, 110), (.34, 140, 122), (.5, 130, 118), (.68, 98, 92), (.84, 62, 62), (.94, 48, 48), (1, 48, 48)], farg=['#2a4a18', '#4a7a2a', '#7a9a3a', '#a89a4a', '#c8a860'], fjall=None, glans=.3, gal=None, oga=None, blick=(.115, -.22))


# ================= Iaran: flodens sjöjungfru med det långa håret =================
def iara(b):
    R, F = b.F.rng, b.F; bak = kropp = fram = ''; SL = ['#0e7a86', '#58d8cc', '#ffc4e2']
    px, cy = F.ped_x, F.axis(1)
    for sg, k in ((-1, 1), (1, 1), (-1, .64), (1, .64)): bas = [(px + 26, cy + sg * d) for d in (1, 7, 14, 21, 27)]; bak += sloja(b, bas, [(px - 150 * k, cy + sg * 14), (px - 300 * k, cy + sg * 50 * k), (px - 376 * k, cy + sg * 128 * k), (px - 322 * k, cy + sg * 204 * k), (px - 176 * k, cy + sg * 186 * k)], SL, -.2 * sg, (.94, .55), 'rgba(255,255,255,.45)', (22, '#ffffff', 1.5, 4), '#ffe4f2')
    for t0, l in ((.36, 168), (.62, 146)): bas = [under(b, t0 + i * .02, 14) for i in range(6)]; bak += sloja(b, bas, [(x - 128 - i * 26, y + l - i * 17) for i, (x, y) in enumerate(bas)], SL, -.2, (.94, .55), 'rgba(255,255,255,.45)', (10, '#ffffff', 1.5, 4), '#ffe4f2')
    HAR = [('#141a3a', '#2a7aa0'), ('#1c1440', '#4ab8c0'), ('#0c1c3c', '#3a5ab0'), ('#241a4a', '#6ad8d0')]
    for i in range(34)[::-1]: t = .1 + i * .0145; x, y = ovan(b, t, 26); bak += lock(b, x, y, 118 + i * .9 + R.uniform(-6, 6), 270 + 210 * math.sin(math.pi * min(1, i / 24)) - max(0, i - 20) * 16, 44, *HAR[i % 4], 66 + R.uniform(-8, 8), 18, 'rgba(170,230,255,.55)')
    for i in range(4): x, y = ovan(b, .115 + i * .03, 24 + i * 2); fram += lock(b, x, y, 152 + i * 4, 190 - i * 14, 34, *HAR[(i + 1) % 4], 30, 12, 'rgba(170,230,255,.55)')
    for _ in range(70):      # fjällen skimrar i rosa och violett
        t = R.uniform(.28, .98); x, y = pa(b, t, R.uniform(-.9, .9)); kropp += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{R.uniform(12,30):.0f}" ry="{R.uniform(6,12):.0f}" fill="{R.choice(["#ff9ad0", "#c8a0ff", "#a8fff0", "#fff0b0"])}" opacity="{R.uniform(.18,.45):.2f}" filter="url(#b4)"/>'
    # pärlhalsbandet längs gälen, med en guldsnäcka
    for rad_, dt, q in ((0, 0, 12), (1, .03, 9)):
        for i in range(11 - rad_): v = -.72 + i * (.155 + rad_ * .012); t = .262 + dt - .012 * math.cos((v - .1) * 2.2); x, y = pa(b, t, v); fram += f'<circle cx="{x:.1f}" cy="{y+3:.1f}" r="{q+1}" fill="rgba(10,40,60,.4)" filter="url(#b1)"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{q}" fill="{rad(b, x-q*.3, y-q*.4, q*1.5, [(0, "#ffffff"), (.55, "#f4e4f0"), (1, "#a890b8")])}"/>'
    x, y = pa(b, .285, .92); fram += f'<path d="M {x-26:.0f} {y-10:.0f} Q {x:.0f} {y+44:.0f} {x+26:.0f} {y-10:.0f} Q {x:.0f} {y-28:.0f} {x-26:.0f} {y-10:.0f} Z" fill="{lin(b, x, y-20, x, y+30, [(0, "#fff2b0"), (.5, "#f2bf3a"), (1, "#a86c10")])}" stroke="#8a5a0c" stroke-width="2"/>' + ''.join(f'<path d="M {x:.0f} {y+20:.0f} L {x+k*8:.0f} {y-18:.0f}" stroke="#a86c10" stroke-width="2"/>' for k in (-2, -1, 0, 1, 2)); b.extra_pts.append((x, y + 30))
    x, y = ovan(b, .235, -6); fram += nackros(b, x - 6, y + 2, 66, ('#ffffff', '#ffb8dc', '#e04a98'), lut=-14); x, y = ovan(b, .165, 2); fram += nackros(b, x + 6, y, 38, ('#ffffff', '#ffd8ea', '#f07ab4'), lut=14)
    # guldkammen i håret
    x, y = ovan(b, .33, -44); fram += f'<g transform="rotate(-16 {x:.0f} {y:.0f})"><path d="M {x-58:.0f} {y:.0f} Q {x:.0f} {y-44:.0f} {x+58:.0f} {y:.0f} L {x+54:.0f} {y+14:.0f} L {x-54:.0f} {y+14:.0f} Z" fill="{lin(b, x, y-34, x, y+14, [(0, "#fff2b0"), (.5, "#f2bf3a"), (1, "#a86c10")])}" stroke="#8a5a0c" stroke-width="2"/>' + ''.join(f'<path d="M {x+k:.0f} {y+12:.0f} l 1 32 l 5 0 l 1 -32 Z" fill="#e0a82a" stroke="#8a5a0c" stroke-width="1"/>' for k in range(-52, 50, 11)) + juvel(b, x, y - 8, 9, '#e0407a') + '</g>'
    ex, ey = pa(b, .115, -.2); fram += b.ogat(.115, -.2, 30, ('#e8d8ff', '#8a5ae0', '#2a1060')) + f'<path d="M {ex-36:.0f} {ey-6:.0f} Q {ex-8:.0f} {ey-45:.0f} {ex+31:.0f} {ey-10:.0f} Q {ex-6:.0f} {ey-35:.0f} {ex-36:.0f} {ey-6:.0f} Z" fill="#101026" stroke="#101026" stroke-width="3" stroke-linejoin="round"/>' + ''.join(f'<path d="M {ex+x0:.0f} {ey+y0:.0f} q {-6+k:.0f} {-3-k*2:.0f} {-17+k*5:.0f} {-7-k*3:.0f}" stroke="#101026" stroke-width="4" stroke-linecap="round" fill="none"/>' for k, (x0, y0) in enumerate(((-33, -9), (-24, -19), (-12, -27))))
    for _ in range(20): fram += stjarna(*pa(b, R.uniform(.28, .97), R.uniform(-.75, .75)), R.uniform(5, 13), '#ffffff', R.uniform(.55, 1))
    x, y = pa(b, .25, .4); bas = [(x + 4, y - 20 + i * 9) for i in range(5)]; fram += sloja(b, bas, [(x - 160, y - 8), (x - 226, y + 50), (x - 228, y + 118), (x - 178, y + 160), (x - 100, y + 146)], SL, -.12, (.95, .6), 'rgba(255,255,255,.5)', (12, '#ffffff', 1.5, 4), '#ffe4f2')
    return bak, kropp, fram


saga('iara', 'Iaran', 'Semaprochilodus iara', 250, 600, 5.2, .6, iara, px=330, nos=.6, form=[(0, 12, 14), (.03, 40, 34), (.1, 78, 62), (.2, 104, 88), (.34, 112, 104), (.5, 98, 96), (.68, 66, 66), (.84, 40, 40), (.94, 30, 30), (1, 31, 30)], farg=['#0c5a70', '#1ea0a8', '#6adccc', '#f0b0d8', '#ffe6f2'], fjall=(32, .8, 'rgba(10,60,90,.7)'), glans=.55, mon=[('fjallkant', '#ffd0f0', .12, .7, (-1, 1), (-.2, .5))], oga=None, blick=(.115, -.2), gal=dict(t=.245, styrka=.6), mun=dict(l=.05, lut=.0, lapp='#ff5a9a', w=3.4, boj=.6))


# ================= Botofisken: den rosa floddelfinen som blir en herre i vit kostym =================
def boto(b):
    R, F = b.F.rng, b.F; bak = kropp = fram = ''; RO = ['#c8587a', '#f090a8', '#ffc8d4']
    px, cy = F.ped_x, F.axis(1); bas = [(px + 26, cy + d) for d in (-22, -11, 0, 11, 22)]; bak += sloja(b, bas, [(px - 150, cy - 158), (px - 122, cy - 74), (px - 78, cy), (px - 122, cy + 74), (px - 150, cy + 158)], RO, 0, (.98, .94), 'rgba(150,40,80,.18)', kant='#ffe0e6')
    n = 7; bas = [ovan(b, .47 + i * .047, 16) for i in range(n)]; bak += sloja(b, bas, [(x - 54 - i * 6, y - h) for i, ((x, y), h) in enumerate(zip(bas, [54, 96, 104, 88, 64, 40, 18]))], RO, .06, (.98, .94), 'rgba(150,40,80,.18)', kant='#ffe0e6')
    bas = [under(b, .7 + i * .02, 14) for i in range(5)]; bak += sloja(b, bas, [(x - 56 - i * 8, y + 72 - i * 10) for i, (x, y) in enumerate(bas)], RO, -.06, (.98, .94), 'rgba(150,40,80,.18)', kant='#ffe0e6')
    # kavajen
    ka = lambda t, v: pa(b, t, v); d = 'M ' + P([ka(.315 - .03 * math.cos(v * 1.5), v) for v in [-1.1 + i * .11 for i in range(21)]] + [ka(.63 + .018 * math.cos(v * 1.5), v) for v in [1.1 - i * .11 for i in range(21)]]) + ' Z'
    kropp += f'<path d="{d}" fill="rgba(120,30,60,.45)" filter="url(#b8)" transform="translate(-4 6)"/><path d="{d}" fill="{lin(b, 0, CY-130, 0, CY+130, [(0, "#d8d4cc"), (.25, "#f4f2ec"), (.5, "#ffffff"), (.8, "#f0ece4"), (1, "#c8c0b8")])}" stroke="#b8b0a8" stroke-width="2.5"/>'
    for i in range(9): x, y = ka(.36 + i * .03, -.95 + (i % 3) * .1); kropp += f'<path d="M {x:.0f} {y:.0f} q {R.uniform(-26,-6):.0f} {R.uniform(50,90):.0f} {R.uniform(-14,14):.0f} {R.uniform(110,190):.0f}" stroke="rgba(130,120,120,.32)" stroke-width="{R.uniform(3,7):.0f}" fill="none" filter="url(#b1)"/>'
    x, y = ka(.3, .06); kropp += f'<path d="M {x+4:.0f} {y-118:.0f} L {x-74:.0f} {y-54:.0f} L {x-46:.0f} {y-40:.0f} L {x-70:.0f} {y-22:.0f} L {x-14:.0f} {y+112:.0f} L {x+22:.0f} {y+118:.0f} Z" fill="#fbfaf6" stroke="#a8a098" stroke-width="2.6" stroke-linejoin="round"/><path d="M {x+4:.0f} {y-118:.0f} L {x-10:.0f} {y+40:.0f}" stroke="rgba(120,110,110,.4)" stroke-width="3"/>'
    for i in range(3): x, y = ka(.43 + i * .068, .5); kropp += f'<circle cx="{x:.0f}" cy="{y+2:.0f}" r="10" fill="rgba(60,40,20,.4)" filter="url(#b1)"/><circle cx="{x:.0f}" cy="{y:.0f}" r="9.5" fill="{rad(b, x-3, y-4, 14, [(0, "#fff2b0"), (.6, "#f2bf3a"), (1, "#a86c10")])}"/><path d="M {x-3:.0f} {y:.0f} h 6 M {x:.0f} {y-3:.0f} v 6" stroke="#8a5a0c" stroke-width="1.8"/>'
    x, y = ka(.435, -.3); kropp += f'<path d="M {x-34:.0f} {y:.0f} L {x+30:.0f} {y-5:.0f} L {x+30:.0f} {y+4:.0f} L {x-34:.0f} {y+9:.0f} Z" fill="#e4e0d8" stroke="#a8a098" stroke-width="2"/><path d="M {x-26:.0f} {y+1:.0f} L {x-19:.0f} {y-31:.0f} L {x-6:.0f} {y-7:.0f} L {x+4:.0f} {y-34:.0f} L {x+12:.0f} {y-6:.0f} L {x+24:.0f} {y-24:.0f} L {x+24:.0f} {y-3:.0f} Z" fill="#e0243c" stroke="#8a0c1e" stroke-width="1.6"/>'
    # flugan
    x, y = ka(.262, .9); fram += f'<g transform="rotate(-10 {x:.0f} {y:.0f})"><path d="M {x:.0f} {y:.0f} C {x-20:.0f} {y-34:.0f} {x-60:.0f} {y-36:.0f} {x-62:.0f} {y-6:.0f} C {x-62:.0f} {y+30:.0f} {x-22:.0f} {y+30:.0f} {x:.0f} {y:.0f} C {x+20:.0f} {y+34:.0f} {x+60:.0f} {y+34:.0f} {x+62:.0f} {y+4:.0f} C {x+62:.0f} {y-32:.0f} {x+22:.0f} {y-30:.0f} {x:.0f} {y:.0f} Z" fill="{lin(b, x, y-34, x, y+34, [(0, "#ff5a5a"), (.5, "#d81e34"), (1, "#8a0c1e")])}" stroke="#6a0818" stroke-width="2"/><rect x="{x-12:.0f}" y="{y-14:.0f}" width="24" height="28" rx="8" fill="#c0162c" stroke="#6a0818" stroke-width="2"/>' + ''.join(f'<circle cx="{x+q:.0f}" cy="{y+k:.0f}" r="4" fill="#fff"/>' for q, k in ((-44, -14), (-36, 8), (-24, -8), (28, 10), (40, -10), (48, 10))) + '</g>'; b.extra_pts += [(x - 64, y + 46), (x + 64, y + 40)]
    # bröstfenan i en vit ärm
    x, y = ka(.36, .5); bas = [(x + 10 - i * 12, y + 4 + i * 6) for i in range(5)]; fram += sloja(b, bas, [(x - 126, y + 156), (x - 158, y + 146), (x - 164, y + 118), (x - 142, y + 86), (x - 104, y + 60)], RO, -.06, (1, .98), 'rgba(150,40,80,.16)', kant='#ffe0e6') + f'<path d="M {x+26:.0f} {y-22:.0f} C {x-20:.0f} {y-26:.0f} {x-62:.0f} {y+10:.0f} {x-84:.0f} {y+46:.0f} L {x-50:.0f} {y+84:.0f} C {x-24:.0f} {y+62:.0f} {x+16:.0f} {y+52:.0f} {x+34:.0f} {y+34:.0f} Z" fill="{lin(b, x, y-24, x-40, y+80, [(0, "#ffffff"), (1, "#d8d2ca")])}" stroke="#b0a8a0" stroke-width="2.4"/><path d="M {x-92:.0f} {y+42:.0f} L {x-50:.0f} {y+92:.0f} L {x-42:.0f} {y+82:.0f} L {x-82:.0f} {y+34:.0f} Z" fill="#fff" stroke="#b0a8a0" stroke-width="2"/><circle cx="{x-70:.0f}" cy="{y+52:.0f}" r="5" fill="#f2bf3a"/>'
    # halmhatten
    x, y = ovan(b, .2, 6); hf = lin(b, x - 130, y - 40, x + 130, y + 20, [(0, '#c89a4a'), (.3, '#f8e2a0'), (.6, '#ecc878'), (1, '#a87a34')])
    hatt = f'<g transform="rotate(9 {x:.0f} {y:.0f})"><ellipse cx="{x:.0f}" cy="{y+4:.0f}" rx="150" ry="25" fill="#8a6228"/><ellipse cx="{x:.0f}" cy="{y-3:.0f}" rx="150" ry="24" fill="{hf}" stroke="#8a6228" stroke-width="2"/><path d="M {x-82:.0f} {y-6:.0f} C {x-88:.0f} {y-76:.0f} {x-70:.0f} {y-118:.0f} {x-30:.0f} {y-116:.0f} C {x-10:.0f} {y-114:.0f} {x+6:.0f} {y-104:.0f} {x+24:.0f} {y-112:.0f} C {x+66:.0f} {y-116:.0f} {x+86:.0f} {y-70:.0f} {x+82:.0f} {y-6:.0f} Q {x:.0f} {y+12:.0f} {x-82:.0f} {y-6:.0f} Z" fill="{hf}" stroke="#8a6228" stroke-width="2"/><path d="M {x-85:.0f} {y-36:.0f} Q {x:.0f} {y-18:.0f} {x+85:.0f} {y-36:.0f} L {x+82:.0f} {y-6:.0f} Q {x:.0f} {y+12:.0f} {x-82:.0f} {y-6:.0f} Z" fill="#241a20"/>'
    kul = f'M {x-82:.0f} {y-6:.0f} C {x-88:.0f} {y-76:.0f} {x-70:.0f} {y-118:.0f} {x-30:.0f} {y-116:.0f} C {x-10:.0f} {y-114:.0f} {x+6:.0f} {y-104:.0f} {x+24:.0f} {y-112:.0f} C {x+66:.0f} {y-116:.0f} {x+86:.0f} {y-70:.0f} {x+82:.0f} {y-6:.0f} Z'; b.defs.append(f'<clipPath id="kul"><path d="{kul}"/></clipPath>')
    hatt += '<g clip-path="url(#kul)">' + ''.join(f'<path d="M {x-90:.0f} {y-44-k:.0f} Q {x:.0f} {y-25-k:.0f} {x+90:.0f} {y-44-k:.0f}" stroke="rgba(120,80,20,.4)" stroke-width="2" fill="none"/>' for k in range(0, 80, 9)) + ''.join(f'<path d="M {x+k:.0f} {y-120:.0f} L {x+k*1.1:.0f} {y-36:.0f}" stroke="rgba(120,80,20,.16)" stroke-width="2"/>' for k in range(-76, 80, 8)) + '</g>' + ''.join(f'<path d="M {x-q:.0f} {y-3:.0f} A {q} {q*.16:.0f} 0 0 0 {x+q:.0f} {y-3:.0f}" fill="none" stroke="rgba(120,80,20,.35)" stroke-width="2"/>' for q in (138, 124, 110, 96)) + '</g>'
    fx, fy = x - 62, y - 30; hatt += ''.join(f'<ellipse cx="{fx+math.cos(r(v))*19:.0f}" cy="{fy+math.sin(r(v))*19:.0f}" rx="17" ry="11" fill="#ff5a8a" stroke="#a81e4e" stroke-width="1.5" transform="rotate({v} {fx+math.cos(r(v))*19:.0f} {fy+math.sin(r(v))*19:.0f})"/>' for v in range(0, 360, 60)) + f'<circle cx="{fx}" cy="{fy}" r="10" fill="#ffd84a" stroke="#b8861a" stroke-width="1.5"/>'
    fram += hatt; b.extra_pts += [(x - 156, y - 30), (x + 160, y + 34), (x - 20, y - 126)]
    # näbben: långt leende med små tänder
    nx, ny = NOSE + F.cap_rx * .7, F.cap_cy + 5; ex, ey = F.x(.165), F.y(.165, .28); d = f'M {nx:.0f} {ny:.0f} C {lerp(nx,ex,.4):.0f} {ny+5:.0f} {lerp(nx,ex,.75):.0f} {ey+22:.0f} {ex:.0f} {ey:.0f} q -14 -12 -10 -26'; kropp += ''.join(f'<path d="M {lerp(nx,ex,u)-5:.0f} {ny+1+u*u*18:.0f} l 5 9 l 5 -9 Z" fill="#fff" stroke="rgba(150,60,80,.6)" stroke-width="1"/>' for u in [.06 + i * .062 for i in range(12)]) + f'<path d="{d}" fill="none" stroke="#9a2e52" stroke-width="4.4" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#ffe8ec" stroke-width="4" opacity=".6" transform="translate(-2 7)" filter="url(#b1)"/><ellipse cx="{F.x(.2):.0f}" cy="{F.y(.2,.32):.0f}" rx="34" ry="19" fill="#ff5a86" opacity=".45" filter="url(#b8)"/>'
    fram += b.ogat(.196, -.12, 17, ('#e8c8a0', '#8a5a34', '#2a1408'), .68) + f'<path d="M {F.x(.196)-24:.0f} {F.y(.196,-.12)-17:.0f} q 22 -15 46 0" stroke="#8a2a4e" stroke-width="4" fill="none" stroke-linecap="round"/>'
    return bak, kropp, fram


saga('boto', 'Botofisken', 'Inia encantada', 200, 500, 5.0, .78, boto, ljus=dict(pigment=0., moln=.12), px=330, nos=1, form=[(0, 11, 13), (.02, 17, 19), (.06, 22, 25), (.1, 27, 31), (.135, 52, 42), (.17, 88, 56), (.22, 108, 78), (.32, 122, 106), (.45, 122, 116), (.6, 98, 96), (.76, 60, 60), (.9, 31, 31), (1, 25, 25)], axel=[(0, 30), (.1, 18), (.2, 0), (1, 0)], farg=['#b0607e', '#ec84a0', '#fbb0c0', '#ffd4da', '#fdeaea'], fjall=None, glans=.55, gal=None, oga=None, blick=(.196, -.12), mon=[('prick', 18, '#a84a6a', (6, 14), (.5, .98), (-.9, 0), None, .25, 5), ('ton', .7, -.7, 200, 30, '#a07088', .4)])


# ================= Jaguarfisken =================
def rosett(b, x, y, q):
    R = b.F.rng; v0 = R.uniform(0, 360); s = f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{q*.78:.1f}" ry="{q*.66:.1f}" fill="#a85a14" opacity=".55" filter="url(#b1)"/>'
    for i in range(5): v = v0 + i * 72 + R.uniform(-12, 12); cx, cy = x + math.cos(r(v)) * q * .86, y + math.sin(r(v)) * q * .72; s += f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{q*R.uniform(.34,.46):.1f}" ry="{q*R.uniform(.17,.24):.1f}" fill="#140c06" transform="rotate({v+90:.0f} {cx:.1f} {cy:.1f})"/>'
    return s + (f'<circle cx="{x+q*.1:.1f}" cy="{y:.1f}" r="{q*.15:.1f}" fill="#140c06"/>' if R.random() < .7 else '')


def jaguar(b):
    R, F = b.F.rng, b.F; bak = kropp = fram = ''; PA = ['#b06a1c', '#eaaa44', '#f8d890']; KLO = ('#ffffff', '#e8e0cc', '#8a806a')
    n = 9; bas = [ovan(b, .3 + i * .066, 16) for i in range(n)]; tips = [(x - 44 - i * 9, y - h) for i, ((x, y), h) in enumerate(zip(bas, [116, 152, 164, 160, 148, 130, 110, 86, 56]))]; bak += sloja(b, bas, tips, PA, .05, (1, .95), 'rgba(60,28,4,.4)', bagar=.3, sw=5)
    for i in range(n - 1):
        for u, q in ((.35, 15), (.7, 12)): bak += rosett(b, (lerp(bas[i][0], tips[i][0], u) + lerp(bas[i + 1][0], tips[i + 1][0], u)) / 2, (lerp(bas[i][1], tips[i][1], u) + lerp(bas[i + 1][1], tips[i + 1][1], u)) / 2, q)
    for A, B in zip(bas, tips): bak += horn(b, lerp(A[0], B[0], .9), lerp(A[1], B[1], .9), math.degrees(math.atan2(A[1] - B[1], B[0] - A[0])), 34, 13, ('#6a5a50', '#241a16', '#080604'), 14)
    px, cy = F.ped_x, F.axis(1); bas = [(px + 24, cy + d) for d in (-34, -20, -7, 7, 20, 34)]; T = [(px - 128, cy - 176), (px - 176, cy - 104), (px - 142, cy - 30), (px - 142, cy + 30), (px - 176, cy + 104), (px - 128, cy + 176)]; bak += sloja(b, bas, T, PA + ['#1a100a'], 0, (1, .96), 'rgba(60,28,4,.4)', bagar=.26, sw=5)
    for u, w in ((.3, 13), (.52, 14)): Q = [(lerp(A[0], B[0], u), lerp(A[1], B[1], u)) for A, B in zip(bas, T)]; bak += f'<path d="M {Q[0][0]:.0f} {Q[0][1]:.0f} {catmull(Q)}" fill="none" stroke="#140c06" stroke-width="{w}" opacity=".9"/>'
    for t0, t1, H in ((.64, .8, 100), (.4, .48, 118)): m = 5; bas = [under(b, lerp(t0, t1, i / (m - 1)), 16) for i in range(m)]; T = [(x - 52 - i * 9, y + H - i * 13) for i, (x, y) in enumerate(bas)]; bak += sloja(b, bas, T, PA, -.05, (1, .95), 'rgba(60,28,4,.4)', bagar=.28, sw=5) + ''.join(horn(b, lerp(A[0], B[0], .92), lerp(A[1], B[1], .92), math.degrees(math.atan2(A[1] - B[1], B[0] - A[0])), 27, 11, KLO, -20) for A, B in zip(bas, T))
    for i in range(130):      # pälsen längs ryggen och buken
        t = R.uniform(.05, .98); topp = R.random() < .62; x, y = ovan(b, t, 7) if topp else under(b, t, 7); l = R.uniform(14, 30); a = R.uniform(126, 160) if topp else R.uniform(200, 236); bak += f'<path d="M {x:.0f} {y:.0f} q {math.cos(r(a))*l*.5:.0f} {-math.sin(r(a))*l*.75:.0f} {math.cos(r(a))*l*1.2:.0f} {-math.sin(r(a))*l:.0f}" stroke="{R.choice(["#c87a24", "#e8a848", "#8a4e14"] if topp else ["#fdf4e0", "#ecd4a0", "#d8a860"])}" stroke-width="{R.uniform(4,7):.1f}" stroke-linecap="round" fill="none"/>'
    for x, y, t in b.spridda(30, .285, .985, -.88, .42, 1.5): kropp += rosett(b, x, y, 30 * (.45 + .55 * F.hojd(t) / (F.top + F.bot)))
    for x, y, t in b.spridda(46, .3, .97, .55, .95, .8): kropp += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{R.uniform(6,11):.0f}" ry="{R.uniform(4,7):.0f}" fill="#1a100a" opacity=".85"/>'
    for x, y, t in b.spridda(44, .05, .24, -.9, .3, .9): kropp += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{R.uniform(5,9):.0f}" ry="{R.uniform(4,6):.0f}" fill="#1a100a" opacity=".9"/>'
    nx, ny = NOSE + F.cap_rx * .8, F.cap_cy; kropp += f'<ellipse cx="{nx-66:.0f}" cy="{ny+30:.0f}" rx="86" ry="46" fill="#fff6e4" opacity=".92" filter="url(#b8)"/>'
    ml = .155 * F.L; d = f'M {nx+6:.0f} {ny+8:.0f} C {nx-ml*.3:.0f} {ny+20:.0f} {nx-ml*.6:.0f} {ny+42:.0f} {nx-ml:.0f} {ny+30:.0f}'; kropp += f'<path d="{d} C {nx-ml*.7:.0f} {ny+86:.0f} {nx-ml*.3:.0f} {ny+84:.0f} {nx-4:.0f} {ny+44:.0f} Z" fill="#5a0e18"/><path d="{d}" fill="none" stroke="#1a0c08" stroke-width="5" stroke-linecap="round"/>'
    fram += ''.join(horn(b, nx - x, ny + y, a, l, w, KLO, bj) for x, y, a, l, w, bj in ((26, 14, 266, 64, 19, -14), (ml * .72, 35, 266, 34, 13, -8), (ml * .5, 34, 268, 26, 10, 0), (ml * .3, 28, 268, 24, 10, 0), (40, 62, 86, 42, 14, 12), (ml * .62, 70, 86, 22, 10, 8), (ml * .44, 72, 88, 20, 9, 8)))
    fram += f'<path d="M {nx-30:.0f} {ny-30:.0f} C {nx-12:.0f} {ny-40:.0f} {nx+10:.0f} {ny-32:.0f} {nx+12:.0f} {ny-14:.0f} C {nx+8:.0f} {ny+4:.0f} {nx-12:.0f} {ny+8:.0f} {nx-22:.0f} {ny-6:.0f} Z" fill="{lin(b, nx, ny-36, nx, ny+6, [(0, "#4a2420"), (.5, "#24100e"), (1, "#0c0606")])}"/><ellipse cx="{nx-4:.0f}" cy="{ny-26:.0f}" rx="9" ry="4" fill="#fff" opacity=".45"/>'
    for i in range(5): x, y = nx - 44 - i * 9, ny + 6 + i * 6; fram += b.tom(x, y, 172 + i * 13, 172 - i * 8, -22, 5.5, '#fffaf0', False) + f'<circle cx="{x:.0f}" cy="{y:.0f}" r="4" fill="#1a0c08"/>'
    # öronen
    for t, m, k in ((.185, .9, 0), (.235, 1.05, 1)):
        x, y = ovan(b, t, 18); s = f'<path d="M {x+40*m:.0f} {y:.0f} C {x+40*m:.0f} {y-62*m:.0f} {x+6*m:.0f} {y-96*m:.0f} {x-26*m:.0f} {y-86*m:.0f} C {x-58*m:.0f} {y-74*m:.0f} {x-56*m:.0f} {y-26*m:.0f} {x-40*m:.0f} {y+4:.0f} Z" fill="{lin(b, x, y-90, x, y, [(0, "#1a100a"), (.4, "#b86e20"), (1, "#e8a848")])}" stroke="rgba(40,18,4,.6)" stroke-width="2"/><path d="M {x+22*m:.0f} {y-4:.0f} C {x+22*m:.0f} {y-44*m:.0f} {x:.0f} {y-66*m:.0f} {x-20*m:.0f} {y-62*m:.0f} C {x-36*m:.0f} {y-52*m:.0f} {x-34*m:.0f} {y-22*m:.0f} {x-24*m:.0f} {y:.0f} Z" fill="#f4c8a0"/>' + ''.join(f'<path d="M {x-20*m+i*7:.0f} {y:.0f} q {-4+i:.0f} -22 {-10+i*2:.0f} -{38-i*2:.0f}" stroke="#fff6e4" stroke-width="4" fill="none" stroke-linecap="round"/>' for i in range(6)); b.extra_pts += [(x - 40, y - 92 * m)]
        if k: fram += s
        else: bak += s
    x, y = pa(b, .3, .5); bas = [(x + 12 - i * 9, y - 12 + i * 10) for i in range(5)]; T = [(x - 116, y + 24), (x - 142, y + 62), (x - 138, y + 100), (x - 112, y + 128), (x - 74, y + 138)]; fram += sloja(b, bas, T, PA, -.05, (1, .98), 'rgba(60,28,4,.4)', bagar=.22, sw=5) + ''.join(horn(b, lerp(A[0], B[0], .93), lerp(A[1], B[1], .93), math.degrees(math.atan2(A[1] - B[1], B[0] - A[0])), 38, 14, KLO, -26) for A, B in zip(bas, T)) + rosett(b, x - 52, y + 38, 15) + rosett(b, x - 82, y + 74, 14)
    fram += slits(b, .118, .3, 24, ('#f4ffb0', '#8ad83a', '#1e5a0e')) + f'<path d="M {F.x(.118)-48:.0f} {F.y(.118,-.3)-24:.0f} Q {F.x(.118):.0f} {F.y(.118,-.3)-48:.0f} {F.x(.118)+42:.0f} {F.y(.118,-.3)-6:.0f} Q {F.x(.118):.0f} {F.y(.118,-.3)-27:.0f} {F.x(.118)-48:.0f} {F.y(.118,-.3)-24:.0f} Z" fill="#1a0c08"/><path d="M {F.x(.118)+24:.0f} {F.y(.118,-.3)+14:.0f} q 14 18 34 24" stroke="#1a0c08" stroke-width="7" fill="none" stroke-linecap="round"/>'
    return bak, kropp, fram


saga('jaguar', 'Jaguarfisken', 'Panthera piscis', 350, 850, 5.3, .74, jaguar, px=350, nos=.75, form=[(0, 32, 40), (.03, 60, 66), (.09, 92, 88), (.18, 124, 104), (.3, 132, 116), (.46, 122, 112), (.64, 92, 88), (.82, 56, 56), (.94, 38, 38), (1, 37, 37)], farg=['#9a5414', '#dc9430', '#f2b850', '#fae0a8', '#fff8e8'], fjall=None, glans=.3, gal=dict(t=.262, slat=True, styrka=.7), oga=None, blick=(.118, -.3))


# ================= Morfofisken: vingar som den blå morfofjärilen =================
def vinge(b, rot, kant, farg, ogon=(), n=7):
    """fjärilsvinge: rot = fästet, kant = punkter runt ytterkanten. Svart bård med vita prickar, mörka ådror och skimrande blå mitt"""
    b.extra_pts += kant; R = b.F.rng; mx, my = sum(q[0] for q in kant) / len(kant), sum(q[1] for q in kant) / len(kant); d = f'M {rot[0][0]:.0f} {rot[0][1]:.0f} L {kant[0][0]:.0f} {kant[0][1]:.0f} {catmull(kant)}L {rot[1][0]:.0f} {rot[1][1]:.0f} Z'; cid = b.nid('vk'); b.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
    rx, ry = (rot[0][0] + rot[1][0]) / 2, (rot[0][1] + rot[1][1]) / 2; L = max(math.hypot(x - rx, y - ry) for x, y in kant); s = f'<path d="{d}" fill="{rad(b, lerp(rx, mx, .55), lerp(ry, my, .55), L*.8, [(0, farg[0]), (.4, farg[1]), (.75, farg[2]), (1, farg[3])])}"/><g clip-path="url(#{cid})">'
    for _ in range(26): u = R.uniform(.15, .8); q = R.choice(kant); s += f'<path d="M {lerp(rx, q[0], u):.0f} {lerp(ry, q[1], u):.0f} L {lerp(rx, q[0], u+.16):.0f} {lerp(ry, q[1], u+.16):.0f}" stroke="#e4fbff" stroke-width="{R.uniform(4,12):.0f}" opacity="{R.uniform(.1,.32):.2f}" filter="url(#b4)"/>'
    s += f'<path d="M {kant[0][0]:.0f} {kant[0][1]:.0f} {catmull(kant)}" fill="none" stroke="#050816" stroke-width="58" filter="url(#b1)"/>'
    for A, B in ((kant[0], rot[0]), (kant[-1], rot[1])):
        C = (A[0] + (A[0] - B[0]) * .12, A[1] + (A[1] - B[1]) * .12); nx, ny = (A[1] - B[1]), -(A[0] - B[0]); d_ = math.hypot(nx, ny) or 1; nx, ny = nx / d_ * 29, ny / d_ * 29; s += f'<path d="M {A[0]-nx:.0f} {A[1]-ny:.0f} L {A[0]+nx:.0f} {A[1]+ny:.0f} L {lerp(A[0], B[0], .97)+nx*.12:.0f} {lerp(A[1], B[1], .97)+ny*.12:.0f} L {lerp(A[0], B[0], .97)-nx*.12:.0f} {lerp(A[1], B[1], .97)-ny*.12:.0f} Z" fill="#050816" filter="url(#b1)"/>'
    for i, q in enumerate(kant): s += f'<path d="M {rx+(q[0]-rx)*.04:.0f} {ry+(q[1]-ry)*.04:.0f} Q {lerp(rx, q[0], .5)+(q[1]-ry)*.05:.0f} {lerp(ry, q[1], .5)-(q[0]-rx)*.05:.0f} {q[0]:.0f} {q[1]:.0f}" stroke="#0a1238" stroke-width="4.4" fill="none" opacity=".8"/>'
    for a, c in zip(kant, kant[1:]):
        for u in (.22, .7): x, y = lerp(a[0], c[0], u), lerp(a[1], c[1], u); s += f'<circle cx="{lerp(x, rx, .055):.0f}" cy="{lerp(y, ry, .055):.0f}" r="6" fill="#fff" opacity=".95"/>' + (f'<circle cx="{lerp(x, rx, .125):.0f}" cy="{lerp(y, ry, .125):.0f}" r="3.6" fill="#ffd0a0" opacity=".9"/>' if u < .5 else '')
    for x, y, q in ogon: s += ''.join(f'<circle cx="{x}" cy="{y}" r="{q*k:.0f}" fill="{c}"/>' for k, c in ((1.25, '#050816'), (1, '#e8b84a'), (.76, '#1a0c1e'), (.4, '#5ac8ff'), (.16, '#ffffff')))
    return s + f'</g><path d="{d}" fill="none" stroke="rgba(2,4,14,.7)" stroke-width="2.4"/>'


def morfo(b):
    R, F = b.F.rng, b.F; bak = kropp = fram = ''; BL = ['#b8f4ff', '#38b4ff', '#1a5ae8', '#0c2a94']; x = lambda t: F.x(t)
    A, B = ovan(b, .24, 22), ovan(b, .62, 22); C, D = ovan(b, .56, 20), ovan(b, .86, 16)
    bak += vinge(b, (C, D), [(C[0] - 34, C[1] - 90), (C[0] - 128, C[1] - 190), (C[0] - 238, C[1] - 214), (C[0] - 322, C[1] - 166), (C[0] - 338, C[1] - 84), (C[0] - 276, C[1] - 22), (D[0] - 60, D[1] - 8)], BL, [(C[0] - 226, C[1] - 122, 26)])
    bak += vinge(b, (A, B), [(A[0] + 46, A[1] - 96), (A[0] + 62, A[1] - 214), (A[0] + 26, A[1] - 306), (A[0] - 62, A[1] - 348), (A[0] - 176, A[1] - 330), (A[0] - 268, A[1] - 262), (A[0] - 306, A[1] - 168), (B[0] - 44, B[1] - 70)], BL)
    A, B = under(b, .3, 20), under(b, .66, 18); bak += vinge(b, (A, B), [(A[0] + 10, A[1] + 74), (A[0] - 14, A[1] + 156), (A[0] - 88, A[1] + 218), (A[0] - 190, A[1] + 222), (A[0] - 268, A[1] + 160), (B[0] - 86, B[1] + 74), (B[0] - 44, B[1] + 26)], BL, [(A[0] - 122, A[1] + 136, 25), (A[0] - 196, A[1] + 136, 17)])
    px, cy = F.ped_x, F.axis(1)
    for sg in (-1, 1): bak += vinge(b, ((px + 26, cy + sg * 2), (px + 26, cy + sg * 30)), [(px - 60, cy + sg * 8), (px - 146, cy + sg * 30), (px - 214, cy + sg * 88), (px - 236, cy + sg * 156), (px - 190, cy + sg * 168), (px - 120, cy + sg * 146), (px - 40, cy + sg * 92)], BL, [(px - 122, cy + sg * 88, 15)])
    for i in range(170): t = R.uniform(.03, .98); X, Y = pa(b, t, R.uniform(-.95, .95)); l = R.uniform(10, 22); kropp += f'<path d="M {X:.0f} {Y:.0f} l {-l:.0f} {R.uniform(-3,5):.0f}" stroke="{R.choice(["#5ac8ff", "#2a7af0", "#a8ecff", "#0c1a4a"])}" stroke-width="{R.uniform(2,4):.1f}" stroke-linecap="round" opacity="{R.uniform(.3,.75):.2f}"/>'
    for i in range(7): X, Y = pa(b, .33 + i * .09, .12); q = 15 - i * 1.2; kropp += f'<ellipse cx="{X:.0f}" cy="{Y:.0f}" rx="{q*1.1:.0f}" ry="{q:.0f}" fill="#050816"/><ellipse cx="{X:.0f}" cy="{Y:.0f}" rx="{q*.72:.0f}" ry="{q*.62:.0f}" fill="#ffc85a"/><ellipse cx="{X-2:.0f}" cy="{Y-2:.0f}" rx="{q*.3:.0f}" ry="{q*.26:.0f}" fill="#fff6d0"/>'
    for t, a, l, bj in ((.085, 66, 210, -34), (.12, 84, 226, -26)): X, Y = ovan(b, t, 8); fram += b.tom(X, Y, a, l, bj, 9, '#0c1438'); K = kurva(X, Y, a, l, bj, 22)[-1]; fram += f'<ellipse cx="{K[0]:.0f}" cy="{K[1]:.0f}" rx="21" ry="10" fill="#ffb03a" stroke="#0c1438" stroke-width="4" transform="rotate({-K[2]:.0f} {K[0]:.0f} {K[1]:.0f})"/>'; b.extra_pts += [(K[0] + 22, K[1] - 16)]
    nx, ny = NOSE + F.cap_rx, F.cap_cy + 12; d = spiral(nx + 15, ny + 25, 22, 1.5, 1, -1.9); fram += f'<path d="M {nx-10:.0f} {ny:.0f} L {d[2:]}" fill="none" stroke="#0c1438" stroke-width="6" stroke-linecap="round"/><path d="M {nx-10:.0f} {ny:.0f} L {d[2:]}" fill="none" stroke="#5a8af0" stroke-width="2" stroke-linecap="round"/>'; b.extra_pts += [(nx + 40, ny + 50)]
    X, Y = pa(b, .29, .3); fram += vinge(b, ((X + 6, Y - 16), (X + 2, Y + 18)), [(X - 50, Y - 34), (X - 122, Y - 26), (X - 158, Y + 22), (X - 134, Y + 66), (X - 76, Y + 70)], BL)
    for _ in range(26): fram += stjarna(R.uniform(px - 160, NOSE - 60), R.uniform(CY - 300, CY + 220), R.uniform(5, 13), '#e8fbff', R.uniform(.5, .95))
    return bak, kropp, fram


saga('morfo', 'Morfofisken', 'Morpho aquaticus', 150, 400, 4.6, .7, morfo, px=470, nos=.6, form=[(0, 14, 16), (.03, 44, 40), (.1, 78, 66), (.2, 96, 86), (.34, 98, 94), (.52, 82, 80), (.7, 58, 58), (.86, 38, 38), (1, 31, 31)], farg=['#060c28', '#123a9a', '#2a80f0', '#48b0ff', '#0e2a72'], fjall=(20, .4), glans=.5, gal=dict(t=.24), mun=dict(l=.045, lut=.1, w=3.6), oga=(.12, -.2, 30, ('#ffe48a', '#ff9a1e', '#7a2a04')))


# ================= Arafisken: fjädrar som den röda aran =================
def ara(b):
    R, F = b.F.rng, b.F; bak = kropp = fram = ''; RO, GU, BA, TU = [(0, '#8a0a10'), (.5, '#e0241e'), (1, '#ff5a34')], [(0, '#d88a0c'), (.5, '#ffc81e'), (1, '#fff08a')], [(0, '#0a2a7a'), (.5, '#1a6ae0'), (1, '#4ac0ff')], [(0, '#0a5a5a'), (.5, '#1ab49a'), (1, '#9af0a8')]
    px, cy = F.ped_x, F.axis(1)
    for a, l, w, f, bj in ((136, 190, 40, BA, 24), (224, 190, 40, BA, -24), (150, 270, 46, TU, 16), (210, 270, 46, TU, -16), (162, 340, 50, BA, 10), (198, 340, 50, BA, -10), (172, 396, 54, RO, 4), (188, 396, 54, RO, -4), (180, 430, 56, RO, 0)): bak += fjader(b, px + 28, cy + (180 - a) * -.35, a, l, w, f, bj, strimlor=18)
    for i in range(16): t = .2 + i * .046; x, y = ovan(b, t, 14); bak += fjader(b, x, y, 128 + i * 1.8, 66 + 84 * math.sin(math.pi * (.14 + .74 * i / 15)), 42, RO if i < 6 else GU if i < 10 else BA, 24, strimlor=10)
    for i in range(8): x, y = under(b, .56 + i * .042, 12); bak += fjader(b, x, y, 230 - i * 2, 100 - i * 6, 36, BA if i > 2 else GU, -22, strimlor=9)
    for i in range(4): x, y = under(b, .38 + i * .02, 12); bak += fjader(b, x, y, 226 - i * 6, 112 - i * 8, 34, RO, -20, strimlor=9)
    # fjädrarna på kroppen ligger som takpannor: röda, gula och blå
    for j in range(26):
        t = 1.0 - j * .0305
        for i in range(9):
            v = -1.0 + (i + (.5 if j % 2 else 0)) * .235
            if v > 1.02: continue
            x, y = pa(b, t, v); q = F.hojd(t) * .2 + 15; k = t + .05 * v + R.uniform(-.02, .02); f = RO if k < .52 else GU if k < .68 else TU if k < .75 else BA; kropp += fjader(b, x + q * .5, y, 180 - v * 10 + R.uniform(-6, 6), q * 1.5, q * .92, f, 0, strimlor=6)
    # det vita ansiktet med tunna röda fjäderrader, och näbben
    d = f'M {F.x(.225)} {CY-52} C {F.x(.24)} {CY} {F.x(.225)} {CY+58} {F.x(.17)} {CY+84} C {F.x(.1)} {CY+92} {F.x(.04)} {CY+60} {F.x(.0)+40} {CY+40} L {F.x(0)+40} {CY-34} C {F.x(.06)} {CY-52} {F.x(.12)} {CY-88} {F.x(.18)} {CY-84} C {F.x(.21)} {CY-80} {F.x(.22)} {CY-66} {F.x(.225)} {CY-52} Z'; kropp += f'<path d="{d}" fill="rgba(90,10,10,.5)" filter="url(#b8)"/><path d="{d}" fill="{lin(b, 0, CY-90, 0, CY+90, [(0, "#ffffff"), (.6, "#fbf4ec"), (1, "#e4cfc4")])}"/>'
    for i in range(6): y = CY - 34 + i * 21; kropp += ''.join(f'<path d="M {F.x(.205)-abs(i-2)*3+k*15:.0f} {y+k*1.6-i:.0f} q -8 4 -13 1" stroke="#d8302a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>' for k in range(8 - abs(i - 2)))
    nx, ny = NOSE - 30, F.cap_cy; over = f'M {nx-26} {ny-66} C {nx+42} {ny-84} {nx+128} {ny-50} {nx+126} {ny+26} C {nx+124} {ny+66} {nx+100} {ny+92} {nx+86} {ny+104} C {nx+88} {ny+68} {nx+72} {ny+40} {nx+40} {ny+30} C {nx+14} {ny+24} {nx-10} {ny+22} {nx-30} {ny+18} Z'; under_ = f'M {nx-32} {ny+20} C {nx+4} {ny+26} {nx+44} {ny+32} {nx+62} {ny+50} C {nx+64} {ny+78} {nx+36} {ny+92} {nx-2} {ny+80} C {nx-20} {ny+74} {nx-34} {ny+58} {nx-32} {ny+20} Z'
    fram += f'<path d="{under_}" fill="{lin(b, nx, ny+20, nx, ny+90, [(0, "#4a4244"), (.5, "#221e22"), (1, "#0a080a")])}" stroke="#0a0608" stroke-width="2"/><path d="{over}" fill="{lin(b, nx, ny-76, nx+60, ny+90, [(0, "#fffaf0"), (.45, "#f4e4c4"), (.72, "#d8b88a"), (.86, "#4a3a34"), (1, "#141014")])}" stroke="rgba(60,30,20,.6)" stroke-width="2.4"/><path d="M {nx-6} {ny-58} C {nx+46} {ny-64} {nx+100} {ny-36} {nx+106} {ny+16}" stroke="#fff" stroke-width="13" opacity=".6" fill="none" filter="url(#b4)"/><ellipse cx="{nx-6}" cy="{ny-38}" rx="9" ry="6" fill="#4a2a20"/>'; b.extra_pts += [(nx + 130, ny + 20), (nx + 90, ny + 110)]
    for i in range(6): x, y = ovan(b, .06 + i * .024, 16); fram += fjader(b, x, y, 104 + i * 9, 92 + i * 9, 30, [RO, RO, GU, RO, BA, RO][i], 40, strimlor=8)
    # vingen
    x, y = pa(b, .32, .2)
    for i, (a, l, w, f) in enumerate([(222, 178, 50, BA), (212, 236, 54, BA), (203, 272, 54, BA), (195, 278, 52, TU), (188, 262, 50, BA), (182, 226, 46, BA)]): fram += fjader(b, x - 20, y - 6 - i * 5 + 28, a, l, w, f, -10, strimlor=16)
    for i, a in enumerate((220, 208, 197, 186, 177)): fram += fjader(b, x - 4, y - 10 - i * 5 + 26, a, 150, 44, GU, -8, strimlor=10)
    for i, a in enumerate((226, 210, 195, 180)): fram += fjader(b, x + 14, y - 10 - i * 6 + 26, a, 100, 44, RO, -6, strimlor=8)
    fram += f'<circle cx="{F.x(.128):.0f}" cy="{F.y(.128,-.18):.0f}" r="34" fill="none" stroke="#e8c8b8" stroke-width="5"/>' + b.ogat(.128, -.18, 25, ('#fff6b0', '#ffd01e', '#a86a04'), .5)
    return bak, kropp, fram


saga('ara', 'Arafisken', 'Ara piscatrix', 180, 450, 5.2, .64, ara, px=440, nos=.6, form=[(0, 48, 50), (.03, 72, 68), (.1, 102, 90), (.2, 122, 110), (.34, 130, 122), (.5, 120, 116), (.68, 88, 86), (.84, 56, 56), (.94, 42, 42), (1, 42, 42)], farg=['#8a0a10', '#d82020', '#f03a2a', '#f85a3a', '#c01a18'], fjall=None, glans=.34, gal=None, oga=None, blick=(.128, -.18))


# ================= Tempelfisken: den glömda staden i djungeln =================
JADE = '#3affa8'
def tempel(b):
    R, F = b.F.rng, b.F; bak = kropp = fram = ''; ST = ('#b8bca4', '#8a907c', '#4a5246'); GR = [('#9ad84a', '#4a8a2a', '#1e4a18'), ('#6ab84a', '#2e7034', '#143c1e')]
    def sten(x, y, w, h, c=ST, o=1): return f'<path d="M {x:.1f} {y:.1f} h {w:.1f} v {h:.1f} h {-w:.1f} Z" fill="{lin(b, x, y, x+w*.3, y+h, [(0, c[0]), (.35, c[1]), (1, c[2])])}" stroke="#23281f" stroke-width="2.2" opacity="{o}"/><path d="M {x+2:.1f} {y+h-2:.1f} V {y+2:.1f} H {x+w-2:.1f}" fill="none" stroke="#e4e6cc" stroke-width="2.4" opacity=".55"/>'
    # stjärten: trappade stenplattor
    px, cy = F.ped_x, F.axis(1)
    for i, (w, h) in enumerate([(46, 62), (44, 96), (44, 132), (46, 168)]):
        x = px + 14 - i * 42 - w; m = 2 + i; b.extra_pts += [(x, cy - h), (x, cy + h)]
        for k in range(m): bak += sten(x, cy - h + k * 2 * h / m, w, 2 * h / m)
        if i in (1, 3): d = f'M {x+w*.72:.0f} {cy-h*.5:.0f} h {-w*.44:.0f} v {h*.3:.0f} h {w*.3:.0f} v {h*.24:.0f} M {x+w*.72:.0f} {cy+h*.5:.0f} h {-w*.44:.0f} v {-h*.3:.0f} h {w*.3:.0f}'; bak += sken(d, JADE, 4.4)
    # pyramiden på ryggen
    x0 = F.x(.47); yb = F.yt(.47) + 36; steg = [(330, 46), (258, 44), (190, 42), (124, 40)]; y = yb
    for i, (w, h) in enumerate(steg):
        y -= h; n = round(w / 48)
        for k in range(n): bak += sten(x0 - w / 2 + k * w / n, y, w / n, h)
        bak += sten(x0 - w / 2 - 7, y - 8, w + 14, 11, ('#d0d4b8', '#a0a690', '#6a725e'))
    th = 74; tw = 92; y -= th; bak += sten(x0 - tw / 2, y, tw, th) + sten(x0 - tw / 2 - 10, y - 13, tw + 20, 15, ('#d0d4b8', '#a0a690', '#6a725e')) + ''.join(sten(x0 - 34 + k * 17, y - 32, 13, 20) for k in range(4)); b.extra_pts += [(x0, y - 36), (x0 - 170, yb - 50)]
    bak += f'<path d="M {x0-17:.0f} {y+th:.0f} V {y+26:.0f} Q {x0:.0f} {y+8:.0f} {x0+17:.0f} {y+26:.0f} V {y+th:.0f} Z" fill="#04140c"/><path d="M {x0-13:.0f} {y+th:.0f} V {y+30:.0f} Q {x0:.0f} {y+14:.0f} {x0+13:.0f} {y+30:.0f} V {y+th:.0f} Z" fill="{JADE}" opacity=".9" filter="url(#b4)"/><path d="M {x0-7:.0f} {y+th:.0f} V {y+36:.0f} Q {x0:.0f} {y+24:.0f} {x0+7:.0f} {y+36:.0f} V {y+th:.0f} Z" fill="#eafff4"/>'
    ty = y + th; bak += f'<path d="M {x0-24:.0f} {ty:.0f} L {x0-50:.0f} {yb:.0f} L {x0+50:.0f} {yb:.0f} L {x0+24:.0f} {ty:.0f} Z" fill="#8f9680" stroke="#23281f" stroke-width="2.4"/>' + ''.join(f'<path d="M {x0-24-26*u:.0f} {lerp(ty, yb, u):.0f} H {x0+24+26*u:.0f}" stroke="#23281f" stroke-width="2.6"/><path d="M {x0-23-26*u:.0f} {lerp(ty, yb, u)+3:.0f} H {x0+23+26*u:.0f}" stroke="#e4e6cc" stroke-width="2.4" opacity=".6"/>' for u in [i / 13 for i in range(14)])
    # en pelare, ett litet torn och en bruten båge
    for t, w, h in ((.265, 34, 120), (.7, 30, 92), (.76, 26, 60)):
        x, yy = ovan(b, t, 24); m = round(h / 30)
        for k in range(m): bak += sten(x - w / 2, yy - (k + 1) * h / m, w, h / m)
        bak += sten(x - w * .7, yy - h - 12, w * 1.4, 14, ('#d0d4b8', '#a0a690', '#6a725e')); b.extra_pts += [(x, yy - h - 14)]
    for t, l in ((.52, 74), (.565, 86), (.61, 74), (.655, 56)): x, yy = under(b, t, 18); bak += sten(x - 26, yy, 48, l) + sken(f'M {x-12:.0f} {yy+l*.45:.0f} h 20 v {l*.26:.0f} h -20', JADE, 3.6); b.extra_pts += [(x, yy + l)]
    # murarna på kroppen, i skift som följer formen
    n = 7
    for j in range(n):
        va, vb = -1.02 + j * 2.04 / n, -1.02 + (j + 1) * 2.04 / n; t = 1.02 - (.03 if j % 2 else 0)
        while t > .255:
            dt = R.uniform(.05, .078); ta, tb = t, max(.25, t - dt); A, B, C, D = pa(b, ta, va), pa(b, tb, va), pa(b, tb, vb), pa(b, ta, vb); f = R.uniform(-.12, .14); c = [('#c0c4aa', '#949a84', '#566050'), ('#aeb29a', '#7e8672', '#464e42'), ('#a8b08c', '#6e8260', '#3a4a36'), ('#c8c0a0', '#a09478', '#5e5644')][R.choice((0, 0, 1, 1, 2, 3))]
            kropp += f'<path d="M {P([A, B, C, D])} Z" fill="{lin(b, A[0], A[1], lerp(A[0],B[0],.3), D[1], [(0, c[0]), (.35, c[1]), (1, c[2])])}" stroke="#20261c" stroke-width="3" stroke-linejoin="round"/><path d="M {A[0]+3:.1f} {D[1]-4:.1f} L {A[0]+3:.1f} {A[1]+3:.1f} L {B[0]-3:.1f} {B[1]+3:.1f}" fill="none" stroke="#eceed4" stroke-width="2.4" opacity=".5"/>'
            mx, my, q = (A[0] + B[0]) / 2, (A[1] + D[1]) / 2, min(B[0] - A[0], D[1] - A[1]) * .3
            if 1 <= j <= 5 and R.random() < .42 and q > 6:
                g = R.randrange(5); d = (spiral(mx, my, q, 1.5), f'M {mx-q:.1f} {my+q:.1f} v {-q:.1f} h {q*.66:.1f} v {-q:.1f} h {q*.66:.1f} v {q:.1f} h {q*.66:.1f} v {q:.1f}', f'M {mx-q:.1f} {my:.1f} A {q:.1f} {q:.1f} 0 1 1 {mx+q:.1f} {my:.1f} A {q:.1f} {q:.1f} 0 1 1 {mx-q:.1f} {my:.1f} M {mx-1:.1f} {my:.1f} h 2', f'M {mx-q:.1f} {my-q:.1f} L {mx+q:.1f} {my:.1f} L {mx-q:.1f} {my+q:.1f}', f'M {mx-q:.1f} {my+q*.7:.1f} L {mx:.1f} {my-q:.1f} L {mx+q:.1f} {my+q*.7:.1f} M {mx-q*.4:.1f} {my+q*.7:.1f} h {q*.8:.1f}')[g]; kropp += sken(d, JADE, 3.4)
            t -= dt
    # huvudet: en huggen gudamask
    h = F.x(.25); d = f'M {h} {CY-190} L {h} {CY+190} L 1300 {CY+190} L 1300 {CY-190} Z'; kropp += f'<path d="{d}" fill="{lin(b, 0, CY-120, 0, CY+120, [(0, "#d0d2b8"), (.4, "#a0a68e"), (1, "#566050")])}"/><path d="M {h} {CY-190} V {CY+190}" stroke="#161c12" stroke-width="7"/><path d="M {h+7} {CY-190} V {CY+190}" stroke="#eceed4" stroke-width="3" opacity=".6"/>'
    rel = lambda d, w=6: f'<path d="{d}" fill="none" stroke="#20261c" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="square"/><path d="{d}" fill="none" stroke="#f0f2d8" stroke-width="{w*.45:.1f}" opacity=".6" stroke-linejoin="round" transform="translate(2.5 3)"/>'
    for q, c in ((46, ('#d8dabe', '#9aa088', '#4e5848')), (33, ('#6a7260', '#8a917c', '#b8bca4')), (22, ('#d8dabe', '#9aa088', '#4e5848'))): kropp += f'<circle cx="{h+6:.0f}" cy="{CY+4}" r="{q}" fill="{lin(b, h-q, CY-q, h+q, CY+q, [(0, c[0]), (.5, c[1]), (1, c[2])])}" stroke="#20261c" stroke-width="3"/>'
    kropp += lykta(h + 6, CY + 4, 11, JADE) + ''.join(f'<circle cx="{h+6+math.cos(r(v))*39.5:.0f}" cy="{CY+4+math.sin(r(v))*39.5:.0f}" r="3.6" fill="#2a3224"/>' for v in range(0, 360, 30))      # öronplugget
    for k in range(5): x = F.x(.215) + k * 38; kropp += sten(x, F.yt(max(0, F.t_of_x(x + 19))) - 4, 36, 40, ('#d0d4b8', '#a0a690', '#6a725e')) + sken(f'M {x+10:.0f} {F.yt(max(0, F.t_of_x(x + 19)))+24:.0f} v -11 h 16 v 11', JADE, 3)
    kropp += rel(f'M {F.x(.05):.0f} {CY-44} C {F.x(.03):.0f} {CY-20} {F.x(.03):.0f} {CY-4} {F.x(.052):.0f} {CY+6} h 30') + rel(f'M {F.x(.2)+6:.0f} {CY+64} h 26 v 22 h 26 v 20', 5) + f'<ellipse cx="{F.x(.02):.0f}" cy="{CY-2}" rx="13" ry="9" fill="#20261c"/>'
    x1, y1 = F.x(.0) + 16, F.cap_cy + 26; w = F.x(.0) - F.x(.15); kropp += f'<path d="M {x1-w-14:.0f} {y1:.0f} H {x1+20:.0f} V {y1+44:.0f} H {x1-w-14:.0f} Z" fill="#141a10" stroke="#20261c" stroke-width="3"/>' + ''.join(sten(x1 - w - 8 + k * w / 6, y1 + 2, w / 6 - 3, 19, ('#fbfae4', '#d8d8bc', '#9a9c80')) + sten(x1 - w - 2 + k * w / 6, y1 + 24, w / 6 - 4, 17, ('#fbfae4', '#d8d8bc', '#9a9c80')) for k in range(6))
    ex, ey = pa(b, .115, -.2); kropp += f'<rect x="{ex-40:.0f}" y="{ey-31:.0f}" width="80" height="64" fill="#3a4234" stroke="#20261c" stroke-width="4"/><rect x="{ex-31:.0f}" y="{ey-23:.0f}" width="62" height="48" fill="#04140c"/>'
    fram += slits(b, .115, .2, 21, ('#f0fff8', '#3affa8', '#04784a'))
    # mossa, ormbunkar, lianer och orkidéer
    for _ in range(26): t = R.uniform(.1, .98); x, yy = pa(b, t, R.choice((-1, -.9, -.75, R.uniform(-.6, .9)))); kropp += f'<ellipse cx="{x:.0f}" cy="{yy:.0f}" rx="{R.uniform(16,42):.0f}" ry="{R.uniform(7,15):.0f}" fill="{R.choice(["#4a8a2a", "#6aa83a", "#2e6428"])}" opacity="{R.uniform(.5,.85):.2f}" filter="url(#b4)"/>'
    for t, a, l in ((.3, 60, 74), (.3, 100, 82), (.3, 136, 78), (.645, 70, 62), (.645, 108, 70), (.645, 142, 64), (.17, 70, 66), (.17, 108, 76), (.17, 142, 70), (.84, 100, 56), (.84, 136, 60), (.9, 118, 48)): x, yy = ovan(b, t, 12); fram += blad(b, x, yy, a, l, 26, GR[int(a) % 2], 34 if a > 90 else -30, 6)
    for t, l in ((.33, 130), (.38, 84), (.6, 112), (.66, 74), (.79, 82), (.22, 96)):
        x, yy = ovan(b, t, -2); K = kurva(x, yy, 268, l, R.uniform(-16, 16), 12); fram += f'<path d="M {P([(q[0], q[1]) for q in K])}" stroke="#2e5a20" stroke-width="5" fill="none" stroke-linecap="round"/>' + ''.join(blad(b, q[0], q[1], 268 + (52 if i % 2 else -52), 23, 14, GR[i % 2]) for i, q in enumerate(K[1:]))
    for x, yy, q in ((*ovan(b, .285, -6), 17), (*ovan(b, .66, -4), 15), (*pa(b, .59, -.62), 13), (*pa(b, .345, -.3), 12)): fram += ''.join(f'<ellipse cx="{x+math.cos(r(v))*q:.0f}" cy="{yy+math.sin(r(v))*q:.0f}" rx="{q:.0f}" ry="{q*.58:.0f}" fill="#f07ae0" stroke="#8a2a8a" stroke-width="1.4" transform="rotate({v} {x+math.cos(r(v))*q:.0f} {yy+math.sin(r(v))*q:.0f})"/>' for v in range(-90, 270, 72)) + f'<circle cx="{x:.0f}" cy="{yy:.0f}" r="{q*.5:.0f}" fill="#ffe04a"/>'
    x, yy = pa(b, .32, .55); fram += sten(x - 118, yy - 14, 60, 46) + sten(x - 66, yy - 20, 76, 58) + sken(f'M {x-46:.0f} {yy+22:.0f} v -24 h 18 v 12 h 18', JADE, 3.6) + sten(x - 158, yy - 6, 44, 34)
    return bak, kropp, fram


saga('tempel', 'Tempelfisken', 'Lithoxus paititi', 1500, 4000, 5.4, .84, tempel, px=360, nos=.35, form=[(0, 72, 74), (.02, 92, 90), (.08, 112, 106), (.18, 124, 116), (.32, 128, 122), (.48, 122, 118), (.66, 98, 96), (.84, 66, 66), (.94, 54, 54), (1, 54, 54)], farg=['#a8ac94', '#8a907c', '#7a826c', '#5e6654', '#3e463a'], fjall=None, glans=.16, inre=.42, gal=None, oga=None, blick=(.115, -.2))


# ================= Eldflugemalen: nattens lyktor =================
def runt(b, x, y, d): b.extra_pts += [(x - d, y - d), (x + d, y + d)]      # så att skenet får plats i bilden


def eldfluga(b, x, y, q, a=0):
    runt(b, x - q * 1.1, y, q * 2.6 + 14); return f'<g transform="rotate({a} {x:.0f} {y:.0f})">{lykta(x-q*1.1, y+q*.2, q*.8, "#d8ff3a")}<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{q:.1f}" ry="{q*.46:.1f}" fill="#2a1c14"/><circle cx="{x+q*.95:.1f}" cy="{y:.1f}" r="{q*.4:.1f}" fill="#c8402a"/><path d="M {x+q*.4:.1f} {y-q*.3:.1f} C {x-q*.2:.1f} {y-q*2:.1f} {x-q*1.5:.1f} {y-q*1.8:.1f} {x-q*.5:.1f} {y-q*.2:.1f} Z M {x+q*.5:.1f} {y-q*.3:.1f} C {x+q*.6:.1f} {y-q*2.1:.1f} {x-q*.6:.1f} {y-q*2.2:.1f} {x-q*.1:.1f} {y-q*.2:.1f} Z" fill="#dff4ff" opacity=".75"/></g>'


def eldflugemal(b):
    R, F = b.F.rng, b.F; bak = kropp = fram = ''; NA = ['#0c1838', '#24508a', '#7ae0c8']; LJ = '#d8ff4a'
    n = 8; bas = [ovan(b, .27 + i * .028, 16) for i in range(n)]; tips = [(x - 60 - i * 26, y - h) for i, ((x, y), h) in enumerate(zip(bas, [150, 212, 226, 210, 180, 146, 108, 66]))]; bak += sloja(b, bas, tips, NA, .1, (.95, .62), 'rgba(200,255,120,.5)', (30, LJ, 2, 5), '#c8ff6a') + ''.join(lykta(*q, 8, LJ) for q in tips); [runt(b, *q, 30) for q in tips]
    n = 8; bas = [ovan(b, .56 + i * .048, 12) for i in range(n)]; bak += sloja(b, bas, [(x - 44 - i * 5, y - h) for i, ((x, y), h) in enumerate(zip(bas, [46, 70, 80, 82, 76, 64, 48, 30]))], NA, .08, (.95, .62), 'rgba(200,255,120,.45)', (14, LJ, 2, 4), '#c8ff6a')
    px, cy = F.ped_x, F.axis(1)
    for sg in (-1, 1): bas = [(px + 26, cy + sg * d) for d in (1, 7, 14, 21, 26)]; T = [(px - 90, cy + sg * 26), (px - 176, cy + sg * 74), (px - 226, cy + sg * 142), (px - 206, cy + sg * 192), (px - 122, cy + sg * 180)]; bak += sloja(b, bas, T, NA, -.1 * sg, (.95, .62), 'rgba(200,255,120,.5)', (22, LJ, 2, 5), '#c8ff6a') + ''.join(lykta(*q, 7, LJ) for q in T[1:]); [runt(b, *q, 28) for q in T[1:]]
    for t0, t1, H in ((.62, .8, 108), (.44, .5, 104)): m = 6; bas = [under(b, lerp(t0, t1, i / (m - 1)), 14) for i in range(m)]; bak += sloja(b, bas, [(x - 60 - i * 16, y + H - i * 13) for i, (x, y) in enumerate(bas)], NA, -.1, (.95, .62), 'rgba(200,255,120,.5)', (12, LJ, 2, 4), '#c8ff6a')
    kropp += b.monster([('strimma', .06, 60, '#2ad8a8', .28, (.25, 1), 14), ('strimma', .55, 50, '#8aff5a', .22, (.2, .95), 16)])
    for v, n, q in ((-.5, 20, 6), (.04, 26, 9), (.5, 18, 6)):
        for i in range(n): t = .245 + i * .74 / n; x, y = pa(b, t, v + .08 * math.sin(i * .9)); kropp += lykta(x, y, q * (.45 + .55 * F.hojd(t) / (F.top + F.bot)) * R.uniform(.7, 1.15), LJ if v else '#ffe85a', R.uniform(.75, 1))
    for x, y, t in b.spridda(40, .02, .24, -.9, .7, .8): kropp += lykta(x, y, R.uniform(1.8, 3.6), '#7affd8', .8)
    # lyktorna i skäggtömmarna
    for t, v, a, l, bj, w, q in ((.05, .25, 26, 250, 74, 13, 29), (.045, .5, -16, 210, 66, 12, 25), (.06, .6, 214, 420, -40, 13, 26), (.085, .92, 238, 250, -56, 10, 21), (.05, .96, 266, 170, -34, 9, 18)):
        x, y = pa(b, t, v); fram += b.tom(x, y, a % 360, l, bj, w, '#2a4a7a'); K = kurva(x, y, a, l, bj, 22)[-1]; fram += f'<path d="M {K[0]-q*.7:.0f} {K[1]-q*.8:.0f} Q {K[0]:.0f} {K[1]-q*1.7:.0f} {K[0]+q*.7:.0f} {K[1]-q*.8:.0f} Z" fill="#c8963a" stroke="#5a3a0c" stroke-width="2"/>' + lykta(*K[:2], q, '#ffd83a') + f'<path d="M {K[0]-q:.0f} {K[1]:.0f} H {K[0]+q:.0f} M {K[0]:.0f} {K[1]-q:.0f} V {K[1]+q:.0f}" stroke="#8a5a14" stroke-width="2.4" opacity=".7"/><circle cx="{K[0]:.0f}" cy="{K[1]:.0f}" r="{q}" fill="none" stroke="#8a5a14" stroke-width="3"/>'; runt(b, *K[:2], q * 3.2 + 14)
    x, y = pa(b, .255, .62); bas = [(x + 6, y - 16 + i * 8) for i in range(5)]; fram += sloja(b, bas, [(x - 150, y + 6), (x - 196, y + 58), (x - 188, y + 112), (x - 140, y + 140), (x - 78, y + 126)], NA, -.1, (.95, .65), 'rgba(200,255,120,.5)', (12, LJ, 2, 4), '#c8ff6a')
    for x, y, q, a in ((F.x(.46), F.yt(.46) - 176, 23, -14), (F.x(.72), F.yt(.72) - 146, 19, 10), (F.x(.13), F.yt(.13) - 128, 24, -24), (F.x(.6), F.yb(.6) + 138, 19, 12), (F.x(.93), F.yb(.93) + 118, 17, -8), (F.x(.28), F.yb(.28) + 160, 22, 18), (F.x(.93), F.yt(.93) - 104, 15, -20)): fram += eldfluga(b, x, y, q, a)
    nx, ny = NOSE + F.cap_rx * .8, F.cap_cy + 10; ex = F.x(.13); d = f'M {nx:.0f} {ny:.0f} C {lerp(nx,ex,.4):.0f} {ny+24:.0f} {lerp(nx,ex,.75):.0f} {ny+22:.0f} {ex:.0f} {ny-8:.0f}'; kropp += f'<path d="{d}" fill="none" stroke="#8affc8" stroke-width="13" opacity=".4" filter="url(#b4)"/><path d="{d}" fill="none" stroke="#04081a" stroke-width="5.4" stroke-linecap="round"/>'
    ex, ey = pa(b, .118, -.42); fram += f'<circle cx="{ex:.0f}" cy="{ey:.0f}" r="50" fill="#ffd83a" opacity=".4" filter="url(#b16)"/>' + b.ogat(.118, -.42, 24, ('#ffffd0', '#ffd01e', '#b86a04'))
    return bak, kropp, fram


saga('eldflugemal', 'Eldflugemalen', 'Pimelodus lampyris', 280, 650, 5.4, .78, eldflugemal, px=270, nos=.7, form=[(0, 26, 26), (.02, 48, 40), (.07, 76, 58), (.15, 104, 78), (.26, 120, 96), (.4, 110, 100), (.58, 80, 80), (.78, 48, 48), (.92, 30, 30), (1, 30, 30)], farg=['#040818', '#0c1c40', '#183a68', '#2a5a80', '#4a8a94'], fjall=None, glans=.42, gal=dict(t=.235, v=(-.3, .9), slat=True, boj=.12), oga=None, blick=(.118, -.42))
