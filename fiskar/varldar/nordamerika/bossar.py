"""Gör bossarnas bilder på nivå 1 (prototyp/img/varldar/nordamerika/boss/<id>.webp) av de stora png-bilderna som rita.py lämnar i $FISKUT, och skriver ut var ögat är (oga i bossar.js).

    FISKUT=/tmp/fiskar-nordamerika python3 fiskar/varldar/nordamerika/bossar.py

Bilderna -2 och -3 tas av modellen i spelet, se boss/bilder.cjs."""
import os, re, sys
HAR = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HAR)
from former import Bygge, form
from familjer import ARTER
import soten, floden, kusten
from PIL import Image
BOSSAR = dict(na_vitajatten='na_vitstor', na_jattemaskan='na_maskalung', na_alligatorjatten='na_alligatorgadda', na_jatteharven='na_goliatgrouper')
UT, MAL = os.environ.get('FISKUT', '/tmp/fiskar-nordamerika'), os.path.join(HAR, '..', '..', '..', 'prototyp', 'img', 'varldar', 'nordamerika', 'boss'); os.makedirs(MAL, exist_ok=True)
for boss, art in BOSSAR.items():
    p = next(a for a in ARTER if a['id'] == art); svg, _ = form(p); x0, y0, w, h = map(float, re.search(r'viewBox="([^"]+)"', svg).group(1).split()); e = p['eye']; x, y = Bygge(dict(p)).F.pkt(e['t'], -e['v'])
    im = Image.open(f'{UT}/{art}.png').convert('RGBA'); im.save(f'{MAL}/{boss}.webp', quality=88, method=4); print(boss, im.size, 'oga', [round((x - x0) / w, 3), round((y - y0) / h, 3)])
