# Gör de små bilderna till hinken och akvariet (mini.webp: alla lager i en enda bild, djurmini.webp och galaxmini.webp: bara djuret eller galaxen),
# och skriver in färgerna som syns tills bilden har hämtats i prototyp/fiskbakgrund.js. Kör: python bakgrunder/mini.py [namn ...], efter rita.py.
import os, re, sys
import numpy as np
from PIL import Image
ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'prototyp'); UT = os.path.join(ROT, 'img', 'bakgrund'); JS = os.path.join(ROT, 'fiskbakgrund.js'); B, H = 1020, 618; LITEN = (420, 254)
# var lagren ligger i bilden: vänster, topp, bredd och höjd som andelar av den, samma som i fiskbakgrund.css
PLATS = {'meteor': (.62, .02, .39, None), 'manet': (.765, .05, .165, None), 'orn': (.66, .04, .25, None), 'buske': (.13, None, .11, None), 'blixt': (0, 0, 1, 1), 'dimma': (0, .52, 2, .46), 'djur': (0, 0, 1, None), 'fram': (-.02, None, 1.04, None)}
EGNA = {('af-stormfodd', 'dimma'): (0, .44, 2, .62), ('gudomlig', 'fram'): (-.05, None, 1.1, None), ('af-kolossal', 'djur'): (1 - 760 / B, 0, 760 / B, 1)}
spara = lambda bild, mapp, del_, q=80: bild.save(os.path.join(UT, mapp, del_ + '.webp'), quality=q, method=6)
lager = lambda mapp, del_: Image.open(os.path.join(UT, mapp, del_ + '.webp')).convert('RGBA')
def lagg(b, mapp, del_):
    l = lager(mapp, del_); x, y, bredd, hojd = EGNA.get((mapp, del_)) or PLATS[del_]; w = round(bredd * B); h = round(hojd * H) if hojd else round(w * l.height / l.width); l = l.resize((w, h), Image.LANCZOS)
    under = {'fram': 1.03, 'buske': .96}.get(del_, 1); yta = Image.new('RGBA', b.size); yta.paste(l, (round(x * B), round(y * H) if y is not None else round(under * H) - h)); return Image.alpha_composite(b, yta)
def gor(mapp):
    delar = [f[:-5] for f in sorted(os.listdir(os.path.join(UT, mapp))) if f.endswith('.webp') and 'mini' not in f]; bak = lager(mapp, 'bak').resize((B, H), Image.LANCZOS); b = bak
    for d in ('dimma', 'manet', 'orn', 'buske', 'blixt', 'meteor', 'djur', 'fram'):
        if d in delar: b = lagg(b, mapp, d)
    spara(b.convert('RGB').resize(LITEN, Image.LANCZOS), mapp, 'mini')
    if 'djur' in delar: spara(lagg(Image.new('RGBA', (B, H)), mapp, 'djur').resize(LITEN, Image.LANCZOS), mapp, 'djurmini')
    if 'galax' in delar: spara(lager(mapp, 'galax').resize((300, 300), Image.LANCZOS), mapp, 'galaxmini')
    a = np.asarray(b.convert('RGB'), float); return ','.join('#%02x%02x%02x' % tuple(int(v) for v in a[int(u * H):int((u + .2) * H)].mean((0, 1))) for u in (0, .4, .8))
if __name__ == '__main__':
    js = open(JS, encoding='utf-8').read()
    for m in sys.argv[1:] or sorted(os.listdir(UT)): farg = gor(m); js, n = re.subn(r"(: \['%s', )'[^']*'" % m, r"\1'%s'" % farg, js); print(m, farg, '' if n == 1 else f'({n} rader i fiskbakgrund.js)')
    open(JS, 'w', encoding='utf-8').write(js)
