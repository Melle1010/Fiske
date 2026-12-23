"""Ritar bossarnas bilder på nivå 1 (prototyp/img/varldar/amazonas/boss/<id>.webp) av samma ritningar som arterna, 1200 breda:

    python3 fiskar/varldar/amazonas/bossar.py

Skillnaden mot artens bild är att allt utanför kroppen har styrkan GENOM, som på sagofiskarna, så att byggKropp i prototyp/boss.js ser vad som är kropp.
Skriver ut oga (ögats plats i bilden), som ska stå i prototyp/varldar/amazonas/bossar.js. Bilderna -2 och -3 görs av den här bilden."""
import os, sys, json, subprocess
HAR = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.join(HAR, '..', '..', '..'); sys.path[:0] = [os.path.join(ROT, 'fiskar', 'verktyg'), os.path.join(ROT, 'fiskar', 'saga'), os.path.join(ROT, 'fiskar', 'varldar')]; sys.path.append(HAR)
import importlib.util
from PIL import Image
import rita
from sagor import Sago, lin
spec = importlib.util.spec_from_file_location('varldens_arter', os.path.join(HAR, 'arter.py')); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)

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

UT = os.environ.get('FISKUT', '/tmp/fiskar-amazonas'); MAL = os.path.join(ROT, 'prototyp', 'img', 'varldar', 'amazonas', 'boss'); os.makedirs(UT, exist_ok=True); os.makedirs(MAL, exist_ok=True)
arter, jobb = {p['id']: p for p in M.ARTER}, []
for i, art in BOSSAR.items():
    p = {**arter[art], 'delar': lambda b: ('', '', ''), **EXTRA.get(i, {})}; k = TJOCK.get(i, 1); p['form'] = [(t, a * k, c * k) for t, a, c in p['form']]; p['blick'] = p['oga'][:2]; b = Sago(p); s, (w, h) = b.svg(); f = f'{UT}/{i}.svg'; open(f, 'w').write(s); jobb.append([f, f'{UT}/{i}.png', w, h]); print(i, 'oga:', b.oga)
subprocess.run(['node', '-e', rita.NODE], input=json.dumps(jobb), text=True, check=True)
for _, png, *_ in jobb: Image.open(png).convert('RGBA').save(os.path.join(MAL, os.path.basename(png)[:-4] + '.webp'), quality=88, method=4)
