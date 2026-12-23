#!/usr/bin/env python3
"""Bygger dashboarden: lägger in utseendet (sida/stil.css), koden (filerna i sida/), kartorna över alla världar (från prototyp/img), dag och natt och regnet (prototyp/dygn.js och vader.js)
och namnen på allt i spelet (speldata.cjs) i sida.html och skriver index.html. Bilderna på fiskar, båtar, spön och beten hamnar i mappen bilder (bilder.py).
Kör det igen om en karta har ändrats, om något nytt finns i spelet (arter, båtar, spön, områden) eller något i sida.html eller sida/ har redigerats, och publicera sedan index.html och bilder/ på samma artifact (se LASMIG.md)."""
import base64, io, itertools, json, pathlib, subprocess
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
import bilder
HAR = pathlib.Path(__file__).parent; SPELET = HAR.parent / 'prototyp'
# var områdenas namn står på Nordens karta. I de andra världarna räknas det ut
SJOAR = [[.22, .845], [.13, .34], [.43, .735], [.47, .945], [.42, .15], [.185, .03], [.72, .7], [.94, .36]]
# koden i den ordning den läggs in: varje fil får bara använda det som står i filerna före när sidan startar
FILER = ['ikoner', 'grund', 'ord', 'delar', 'server', 'karta', 'event', 'ge', 'logg', 'oversikt', 'spelare', 'spelaren', 'konton', 'bottar', 'kartsidan', 'eventsidan', 'statistik', 'start']
BRED = 1200        # så breda är kartorna i pixlar. Bara två färger, så varje karta är 7 till 15 kB

def bas36(n):
    s = ''
    while n: n, r = divmod(n, 36); s = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + s
    return s
def karta(id, namn):
    antal = len(namn)
    mapp, steg = (SPELET / 'img', 30) if id == 'norden' else (SPELET / 'img' / 'varldar' / id, 15)
    vatten = Image.open(mapp / 'karta.png').convert('L'); B, H = vatten.width * 20, vatten.height * 20      # en pixel är 20 av kartans mått
    liten = vatten.resize((BRED, round(BRED * H / B)), Image.LANCZOS).point(lambda p: 255 if p > 127 else 0)
    bild = Image.new('RGB', liten.size, '#e4e4d8'); bild.paste('#c3d6e4', mask=liten); b = io.BytesIO(); bild.save(b, 'WEBP', lossless=True, quality=100, method=6)
    # områdena i ett grovt rutnät: ett tecken för området (0 = det första) och hur många rutor i rad, båda i bas 36
    omr = Image.open(mapp / 'omraden.png'); gw = 160; gh = round(gw * H / B); rutor = [p // steg - 1 for p in omr.resize((gw, gh), Image.NEAREST).tobytes()]
    assert min(rutor) == 0 and max(rutor) == antal - 1, id
    rle = ' '.join((bas36(k) or '0') + bas36(len(list(g))) for k, g in itertools.groupby(rutor))
    if id == 'norden': return dict(b=B, h=H, gw=gw, gh=gh, rutor=rle, sjoar=SJOAR, bild=base64.b64encode(b.getvalue()).decode())
    # namnet står mitt i områdets största vatten, men inte utanför kartan och inte ovanpå ett annat namn, inte ens på en telefon. De minsta områdena väljer först
    o = np.pad(np.array(omr) // steg - 1, 1, constant_values=-1); v = np.pad(np.array(vatten.resize(omr.size)) > 127, 1)
    langt = [distance_transform_edt(o == i) * .35 + distance_transform_edt((o == i) & v) for i in range(antal)]; Y, X = [m / n for m, n in zip(np.indices(o.shape), (omr.height, omr.width))]; satta = {}
    for i in sorted(range(antal), key=lambda i: langt[i].max()):
        b2 = len(namn[i]) * .0085 + .006; plats = (X > b2) & (X < 1 - b2) & (Y > .03) & (Y < .97)
        for x, y, b3 in satta.values(): plats &= (abs(X - x) >= b2 + b3) | (abs(Y - y) >= .056)
        d = np.where(plats, langt[i], 0)
        if not d.max(): y, x = np.unravel_index(langt[i].argmax(), d.shape); d = plats / (1 + (X - X[y, x]) ** 2 + (Y - Y[y, x]) ** 2)      # området är för smalt: så nära det går
        y, x = np.unravel_index(d.argmax(), d.shape); satta[i] = (x / omr.width, y / omr.height, b2)
    sjoar = [[round(float(x), 3) for x in satta[i][:2]] for i in range(antal)]
    return dict(b=B, h=H, gw=gw, gh=gh, rutor=rle, sjoar=sjoar, bild=base64.b64encode(b.getvalue()).decode())

spel = json.loads(subprocess.check_output(['node', HAR / 'speldata.cjs'], text=True))
for id, v in spel['varldar'].items(): v['karta'] = karta(id, [o[1] for o in v['omr']])
spel['bilder'] = bilder.gor()
def js(x): return json.dumps(x, ensure_ascii=False, separators=(',', ':'))
kod = '\n'.join((HAR / 'sida' / f'{f}.js').read_text().strip() for f in FILER); ut = (HAR / 'sida.html').read_text()
for namn, v in {'STIL': (HAR / 'sida' / 'stil.css').read_text().strip(), 'KOD': kod, 'DYGN': (SPELET / 'dygn.js').read_text().strip(), 'VADER': (SPELET / 'vader.js').read_text().strip(), 'SPEL': js(spel)}.items(): ut = ut.replace(f'@@{namn}@@', v)
assert '@@' not in ut
(HAR / 'index.html').write_text(ut); print('index.html', len(ut.encode()) // 1024, 'kB')
