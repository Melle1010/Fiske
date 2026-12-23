"""Bossarnas ritningar på nivå 1, av samma ritningar som arterna. Bilderna görs av fiskar/verktyg/ljus/rita.py amazonas --boss, som också räknar ut oga
(ögats plats i bilden), som ska stå i prototyp/varldar/amazonas/bossar.js. Bilderna -2 och -3 görs av den här bilden (boss/bilder.cjs)."""
from sagor import Sago, lin
from arter import ARTER

BOSSAR = dict(am_kungsarapaima='am_arapaima', am_storpiraiba='am_piraiba', am_urelal='am_elal', am_jattepiraya='am_rodpiraya')


def gap(b):
    """jättepirayans öppna gap med rader av stora tänder, och gamla ärr"""
    nx, ny = b.munpunkt(); H, A, B_ = (nx - 128, ny + 30), (nx + 6, ny - 26), (nx - 14, ny + 74); q = lambda p, c, e, u: tuple((1 - u) ** 2 * p[k] + 2 * u * (1 - u) * c[k] + u * u * e[k] for k in (0, 1))
    co, cu = (nx - 60, ny - 22), (nx - 70, ny + 76); s = f'<path d="M {H[0]:.0f} {H[1]:.0f} Q {co[0]:.0f} {co[1]:.0f} {A[0]:.0f} {A[1]:.0f} L {nx+20:.0f} {ny+20:.0f} L {B_[0]:.0f} {B_[1]:.0f} Q {cu[0]:.0f} {cu[1]:.0f} {H[0]:.0f} {H[1]:.0f} Z" '
    ut = s + f'fill="{lin(b, H[0], 0, nx, 0, [(0, "#140303"), (.45, "#4a0c0c"), (.8, "#3a0808"), (1, "#1e0404")])}" stroke="rgba(30,8,4,.75)" stroke-width="7" stroke-linejoin="round"/>' + f'<path d="M {nx-84:.0f} {ny+36:.0f} Q {nx-50:.0f} {ny+22:.0f} {nx-14:.0f} {ny+40:.0f} Q {nx-40:.0f} {ny+58:.0f} {nx-84:.0f} {ny+36:.0f} Z" fill="#c84a4a" opacity=".85"/>'
    def rad(P0, C, P1, n, sg, l):
        d = ''
        for i in range(n):
            u = .16 + .82 * i / (n - 1); (x0, y0), (x1, y1) = q(P0, C, P1, u - .068), q(P0, C, P1, u + .068); h = l * (.5 + .5 * u); d += f'<path d="M {x0:.1f} {y0 - sg*3:.1f} Q {(x0+x1)/2-2:.1f} {(y0+y1)/2+sg*h*.5:.1f} {(x0+x1)/2-3:.1f} {(y0+y1)/2+sg*h:.1f} Q {x1-2:.1f} {(y0+y1)/2+sg*h*.4:.1f} {x1:.1f} {y1 - sg*3:.1f} Z" fill="{lin(b, 0, y0, 0, y0+sg*h, [(0, "#e8d8b0"), (.4, "#fffdf2"), (1, "#ffffff")])}" stroke="rgba(60,30,16,.6)" stroke-width="1.6" stroke-linejoin="round"/>'
        return d
    ut += rad(H, cu, B_, 7, -1, 32) + rad(H, co, A, 7, 1, 38)
    F = b.F
    for t, v, l, a in ((.33, -.42, 92, 62), (.37, -.36, 74, 60), (.56, .1, 80, 118)):      # ärren
        x, y = F.x(t), F.y(t, v); ut += f'<g transform="rotate({a} {x:.0f} {y:.0f})"><path d="M {x-l/2:.0f} {y:.0f} Q {x:.0f} {y-9:.0f} {x+l/2:.0f} {y:.0f} Q {x:.0f} {y+5:.0f} {x-l/2:.0f} {y:.0f} Z" fill="#e8b8a8" opacity=".75"/><path d="M {x-l/2:.0f} {y+2:.0f} Q {x:.0f} {y+8:.0f} {x+l/2:.0f} {y+2:.0f}" stroke="rgba(40,10,6,.55)" stroke-width="2.5" fill="none"/></g>'
    return '', ut, ''


# Bossarna är gamla och tunga: några drag är kraftigare än på arten
EXTRA = dict(am_jattepiraya=dict(delar=gap, mun=None, fram=None))
TJOCK = dict(am_kungsarapaima=1.24, am_urelal=1.3, am_storpiraiba=1.1)      # så mycket högre är kroppen än på arten


def ritningar():
    arter, ut = {p['id']: p for p in ARTER}, {}
    for i, art in BOSSAR.items():
        p = {**arter[art], 'delar': lambda b: ('', '', ''), **EXTRA.get(i, {})}; k = TJOCK.get(i, 1); p['form'] = [(t, a * k, c * k) for t, a, c in p['form']]; p['blick'] = p['oga'][:2]; ut[i] = (p, lambda q: Sago(dict(q)).svg())
    return ut
