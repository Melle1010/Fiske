#!/usr/bin/env python3
"""Bygger dashboarden: lägger in kartan (från prototyp/img), dag och natt och regnet (prototyp/dygn.js och vader.js) och namnen på allt i spelet (speldata.cjs) i sida.html och skriver index.html.
Kör det igen om kartan har ändrats, om något nytt finns i spelet (arter, båtar, spön, områden) eller sida.html har redigerats, och publicera sedan index.html på samma artifact (se LASMIG.md)."""
import base64, io, itertools, pathlib, subprocess
from PIL import Image
HAR = pathlib.Path(__file__).parent; IMG = HAR.parent / 'prototyp' / 'img'

vatten = Image.open(IMG / 'karta.png').convert('L')
mask = Image.new('RGBA', vatten.size); mask.putalpha(vatten)
b = io.BytesIO(); mask.save(b, 'WEBP', lossless=True, exact=False)

omr = Image.open(IMG / 'omraden.png'); GW, GH = 160, 110          # 30, 60 … 240 = Hemsjön … Havet
rutor = ''.join(str(p // 30 - 1) for p in omr.resize((GW, GH), Image.NEAREST).tobytes())
def bas36(n):
    s = ''
    while n: n, r = divmod(n, 36); s = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + s
    return s
rle = ' '.join(k + bas36(len(list(g))) for k, g in itertools.groupby(rutor))

ut = (HAR / 'sida.html').read_text()
for namn, v in {'KARTA': base64.b64encode(b.getvalue()).decode(), 'GW': GW, 'GH': GH, 'RUTOR': rle, 'DYGN': '\n'.join((HAR.parent / 'prototyp' / f).read_text().strip() for f in ('dygn.js', 'vader.js')), 'SPEL': subprocess.check_output(['node', HAR / 'speldata.cjs'], text=True).strip()}.items(): ut = ut.replace(f'@@{namn}@@', str(v))
assert '@@' not in ut
(HAR / 'index.html').write_text(ut); print('index.html', len(ut) // 1024, 'kB')
