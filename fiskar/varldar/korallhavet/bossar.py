"""Gör bossarnas bilder på nivå 1 (prototyp/img/varldar/korallhavet/boss/<id>.webp) och skriver ut var ögat hamnar (oga i bossar.js).

    python3 fiskar/varldar/korallhavet/bossar.py

Arterna ritas om med lite genomskinliga fenor (saga i former.py), för kampen i 3D bygger kroppen av det som är helt täckande.
Bilderna -2 och -3 tas av modellen i spelet, se boss/bilder.cjs."""
import importlib.util, json, os, subprocess, sys; sys.dont_write_bytecode = True
HAR = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HAR)
import former
sp = importlib.util.spec_from_file_location('korallarter', os.path.join(HAR, 'arter.py')); M = importlib.util.module_from_spec(sp); sp.loader.exec_module(M); ARTER = M.ARTER      # inte Nordens arter.py, som också ligger i sökvägen
from former import NOSE, CY
from prova import NODE
from omg8 import djupmarulk
from PIL import Image, ImageChops, ImageDraw, ImageFilter
BOSSAR = dict(ko_havsjatten='ko_valhaj', ko_spjutkungen='ko_blamarlin', ko_revkungen='ko_jattetrevally', ko_lyktjatten='ko_djupmarulk')
# Den svarta marulken är brun som boss: i kampen läggs elden ovanpå fiskens egen färg, och på en svart fisk syns varken ögat eller gapet
ANNAT = dict(ko_lyktjatten=djupmarulk(('#44302c', '#94705f', '#dcbca4'), ('#6a4a40', '#b8957f'), .027, inne=('#0c0406', '#3a1218')))
MAL = os.path.join(HAR, '..', '..', '..', 'prototyp', 'img', 'varldar', 'korallhavet', 'boss'); UT = os.environ.get('FISKUT', '/tmp/fiskar-korallhavet')
if __name__ == '__main__':
    os.makedirs(MAL, exist_ok=True); os.makedirs(UT, exist_ok=True); jobb, matt = [], {}
    for boss, art in BOSSAR.items():
        p = {**next(a for a in ARTER if a['id'] == art), **ANNAT.get(boss, {}), 'saga': True}; b = former.Bygg(p); svg, (w, h) = b.rita(); open(f'{UT}/{boss}.svg', 'w').write(svg); jobb.append([f'{UT}/{boss}.svg', f'{UT}/{boss}.png', w, h]); matt[boss] = (p, b)
    subprocess.run(['node', '-e', NODE], input=json.dumps(jobb), text=True, check=True)
    for boss, (p, b) in matt.items():
        im = Image.open(f'{UT}/{boss}.png').convert('RGBA'); x0, y0, w, h = b.vy; k = im.width / w; P = lambda x, y: ((x - x0) * k, (y - y0) * k)
        if boss == 'ko_lyktjatten':      # gapet ska räknas som kropp, annars blir huvudet ihåligt i 3D
            K = b.F.K; m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon([P(*q) for q in b.F.bbox_pts[(len(K) - 2) * 14:]] + [P(*K[0]), P((K[0][0] + K[-2][0]) / 2 + 14, (K[0][1] + K[-2][1]) / 2)], fill=255); m = ImageChops.lighter(m, ImageChops.darker(m.filter(ImageFilter.MaxFilter(13)), im.getchannel('A').point(lambda q: 255 if q > 90 else 0))); fyll = Image.new('RGBA', im.size, '#2a1014'); fyll.alpha_composite(im); im.paste(fyll, (0, 0), m)
        t, v = p['oga'][:2]; x, y = P(*b.F.pos(t, v)); im.save(f'{MAL}/{boss}.webp', quality=88, method=4); os.remove(f'{UT}/{boss}.svg'); print(boss, im.size, 'oga', [round(float(x) / im.width, 3), round(float(y) / im.height, 3)])
