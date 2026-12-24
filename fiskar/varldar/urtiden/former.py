"""Urtidens fiskar ritas med Korallhavets motor (../korallhavet/former.py): samma kroppar, fenor och mönster. Här läggs bara det till som urtidens djur behöver:
fenor på en köttig lob (kvastfeningar och lungfiskar), taggar framför fenorna, pansarplåtar och långa näbbar."""
import importlib.util, os, sys
HAR = os.path.dirname(os.path.abspath(__file__)); KORALL = os.path.join(HAR, '..', 'korallhavet')
_s = importlib.util.spec_from_file_location('korallformer', os.path.join(KORALL, 'former.py')); _m = importlib.util.module_from_spec(_s); sys.modules['korallformer'] = _m; _s.loader.exec_module(_m)
globals().update({k: v for k, v in vars(_m).items() if not k.startswith('__')}); HAR = os.path.dirname(os.path.abspath(__file__))
import math


def vid(b, x, y):      # (t, v) för en punkt i bilden
    F = b.F; t = (NOSE - x) / F.L; q = min(max(t, 0), 1); a = F.axis(q); return t, (y - a) / max(1, F.yb(q) - a)
def pk(b, t, v, dx=0, dy=0): x, y = b.F.pos(t, v); return x - dx * b.F.L, y + dy * b.F.L      # dx bakåt, dy nedåt, i delar av längden


def lob(b, t, v, l, vinkel, w, farg, fen, fl=.6, b_=1.0, typ='rund', n=13, op=(.95, .6)):
    """en fena på en köttig arm: l = hela längden, w = armens tjocklek, fl = hur stor del som är solfjäder. vinkel som i sidfena (0 = rakt bakåt, 90 = nedåt)"""
    L = b.F.L; a = math.radians(vinkel); x, y = b.F.pos(t, v); arm = l * L * (1 - fl * .55); ex, ey = x - math.cos(a) * arm, y + math.sin(a) * arm; nx, ny = math.sin(a), math.cos(a); k = w * L
    mx, my = x - math.cos(a) * arm * .1, y + math.sin(a) * arm * .1; q = vid(b, mx, my); s = b.en(sidfena(q[0], q[1], l, vinkel, b_, typ, farg=fen, op=op, n=n, rot=w * .7))
    p = lambda f, d: (x - math.cos(a) * arm * f + nx * k * d, y + math.sin(a) * arm * f + ny * k * d); P_ = [p(-.12, -.9), p(.3, -.95), p(.75, -.7), p(1.02, 0), p(.75, .7), p(.3, .95), p(-.12, .9)]; b.extra_pts.append((ex, ey))
    d = 'M %.1f %.1f Q %.1f %.1f %.1f %.1f Q %.1f %.1f %.1f %.1f Q %.1f %.1f %.1f %.1f L %.1f %.1f Z' % (*P_[0], *P_[1], *P_[2], *p(1.02, -.45), *P_[3], *p(1.02, .45), *P_[4], *P_[5])
    c1 = p(0, -1); c2 = p(0, 1); return s + f'<path d="{d}" fill="{lin(b, *c1, *c2, [(0, farg[0]), (.45, farg[1]), (1, morkare(farg[0], .15))])}" stroke="rgba(20,16,8,.3)" stroke-width="1.6"/>' + ''.join(f'<circle cx="{p(f, d_)[0]:.1f}" cy="{p(f, d_)[1]:.1f}" r="{k*.16:.1f}" fill="{morkare(farg[0], .2)}" opacity=".35"/>' for f in (.12, .34, .56, .78) for d_ in (-.45, 0, .45))
def lober(*L): return lambda b: ''.join(lob(b, *q[:-1], **q[-1]) if isinstance(q[-1], dict) else lob(b, *q) for q in L)


def tagg(b, t, v, l, a, w=.014, farg=('#5a4a34', '#d8c8a0'), boj=-14):
    """en fentagg av ben. a = riktning (0 framåt, 90 upp, 180 bakåt)"""
    x, y = b.F.pos(t, v); s = spro(b, x, y, a, l * b.F.L, w * b.F.L, farg[0], farg[1], boj, .75); r = math.radians(a + boj * .3); return s + f'<path d="M {x:.1f} {y:.1f} L {x+math.cos(r)*l*b.F.L*.7:.1f} {y-math.sin(r)*l*b.F.L*.7:.1f}" stroke="rgba(255,250,225,.4)" stroke-width="{max(1.4, w*b.F.L*.16):.1f}" fill="none"/>'
def taggar(*L): return lambda b: ''.join(tagg(b, *q) for q in L)


def nabb(l, w, farg, ned=.9, tand=0, tf='#fbf6e4', lut=0, gap=.0, tl=.012, nedw=.7, plats=0):
    """lång nos: övre och undre käke som sticker ut framför kroppen. l = längden, w = tjockleken vid roten, ned = underkäkens längd mot överkäkens"""
    def f(b):
        F = b.F; L = F.L; x, y = NOSE - .015 * L, F.cap_cy + plats * L; k = w * L; X = x + l * L; dy = -lut * l * L; g = gap * L; b.extra_pts.append((X + 6, y + dy)); u = x + l * ned * L
        o = f'<path d="M {x-.02*L:.1f} {y-k:.1f} C {x+l*L*.25:.1f} {y-k*.72:.1f} {x+l*L*.6:.1f} {y-k*.34+dy*.6:.1f} {X:.1f} {y-k*.12+dy:.1f} Q {X+k*.3:.1f} {y+dy:.1f} {X-k*.1:.1f} {y+k*.06+dy:.1f} L {x-.02*L:.1f} {y+k*.12:.1f} Z" fill="{lin(b, 0, y-k, 0, y+k*.12, [(0, farg[0]), (.6, farg[1]), (1, morkare(farg[0], .1))])}" stroke="rgba(20,16,8,.3)" stroke-width="1.6"/>'
        n = f'<path d="M {x-.02*L:.1f} {y+k*.1:.1f} L {u:.1f} {y+k*.1+dy*ned+g*2:.1f} Q {u+k*.2:.1f} {y+k*.2+dy*ned+g*2:.1f} {u-k*.2:.1f} {y+k*.26+dy*ned+g*2:.1f} C {x+l*L*.5:.1f} {y+k*.5*nedw+g:.1f} {x+l*L*.2:.1f} {y+k*.86*nedw:.1f} {x-.03*L:.1f} {y+k*nedw:.1f} Z" fill="{lin(b, 0, y, 0, y+k, [(0, farg[1]), (1, farg[2])])}" stroke="rgba(20,16,8,.3)" stroke-width="1.6"/>' if ned > .02 else ''
        s = ''
        if tand:
            m = lambda i: (i + .5) / tand
            s = tander([(lerp(x + .01 * L, X - .01 * L, m(i)), y + k * .06 + dy * m(i)) for i in range(tand)], tl * L, farg=tf, w=.5) + (tander([(lerp(x + .01 * L, u - .01 * L, m(i)), y + k * .14 + (dy * ned + g * 2) * m(i)) for i in range(tand)], tl * L * .85, True, farg=tf, w=.5) if ned > .3 else '')
        return n + s + o + f'<path d="M {x-.05*L:.1f} {y+k*.13:.1f} L {lerp(x, u, .97):.1f} {y+k*.1+dy*ned:.1f}" stroke="rgba(18,12,6,.6)" stroke-width="2.6" fill="none"/>'
    return f


def huggtander(pts, l, farg='#fdf8e8', w=.24, upp=False, boj=.12):
    """enstaka stora tänder. pts = [(x framåt från nosen i delar av L (minus = bakåt), y nedåt, storlek)]"""
    def f(b):
        L = b.F.L; s = ''; x0, y0 = NOSE + b.F.cap_rx * .8, b.F.cap_cy
        for dx, dy, k in pts:
            sg = -1 if k < 0 else 1; h = abs(k) * l * L; x, y = x0 + dx * L, y0 + dy * L; q = h * w; b.extra_pts.append((x, y + sg * h)); s += f'<path d="M {x-q:.1f} {y-sg*4:.1f} Q {x-q*.7:.1f} {y+sg*h*.5:.1f} {x-h*boj:.1f} {y+sg*h:.1f} Q {x+q*.7:.1f} {y+sg*h*.5:.1f} {x+q:.1f} {y-sg*4:.1f} Z" fill="{farg}" stroke="rgba(50,36,20,.5)" stroke-width="1.3"/>'
        return s
    return f


def flera(*F): return lambda b: ''.join(f(b) for f in F if f)
