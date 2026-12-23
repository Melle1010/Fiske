"""Bossarnas bilder på nivå 1, ur samma ritningar som arterna: python3 fiskar/varldar/afrika/boss.py [bossens id ...]
De är 1200 breda, för bossen är stor på skärmen. Bara själva kroppen är helt tät (kroppmask i former.py), så att byggKropp i boss.js hittar rätt kontur till 3D-kroppen.
Nivå 2 och 3 (-2 och -3) målas för sig och ska ha samma storlek och läge som de här."""
import sys, os, json, subprocess
HAR = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(HAR, '..'), os.path.join(HAR, '..', '..', 'verktyg'), os.path.join(HAR, '..', '..', 'saga')]; sys.path.append(HAR); sys.dont_write_bytecode = True
from PIL import Image
from rita import NODE
from former import rita_boss
from sotvatten import F

BOSSAR = dict(af_jattenilabborre='nilabborre', af_isgoliaten='goliattigerfisk', af_askmalen='elektriskmal', af_urvundun='vundu')      # bossens id: arten
ut = os.environ.get('FISKUT', '/tmp/fiskar-afrika'); mal = os.path.join(HAR, '..', '..', '..', 'prototyp', 'img', 'varldar', 'afrika', 'boss'); os.makedirs(mal, exist_ok=True); os.makedirs(ut, exist_ok=True); jobb = []
for b, art in BOSSAR.items():
    if sys.argv[1:] and b not in sys.argv[1:]: continue
    s, (w, h) = rita_boss({**F[art], 'id': 'af_' + art}); open(f'{ut}/{b}.svg', 'w').write(s); jobb.append([f'{ut}/{b}.svg', f'{ut}/{b}.png', w, h])
subprocess.run(['node', '-e', NODE], input=json.dumps(jobb), text=True, check=True)
for _, png, w, h in jobb: Image.open(png).convert('RGBA').save(os.path.join(mal, os.path.basename(png)[:-4] + '.webp'), quality=88, method=4)
