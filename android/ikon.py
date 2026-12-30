"""Gör Android-appens ikon i lager (bakgrund, fisk och enfärgad) och startbilden, av samma ritning som app-ikon/rita_ikon.py.
Kör från repots rot: python3 android/ikon.py"""
import os, subprocess, sys, tempfile
from PIL import Image, ImageDraw
UT = 'android/app/src/main/res/drawable-nodpi/'
FISKEN = 'fiskar/png/01_abborre.png'
B, YTA, N = 505, 652, 1024                 # mindre än i butiksikonen: Android visar bara mitten (72 av 108 dp) och klipper den till en cirkel eller ruta
with tempfile.TemporaryDirectory() as t:
    subprocess.run([sys.executable, 'app-ikon/rita_ikon.py', FISKEN, '-', str(B), str(N), str(N), '0', str(YTA)], check=True, env={**os.environ, 'LAGER': t})
    bak, fram, fisk = (Image.open(f'{t}/{n}.png').convert('RGBA') for n in ('bakgrund', 'framgrund', 'fisk'))
os.makedirs(UT, exist_ok=True)
S = 648
bak.convert('RGB').resize((S, S), Image.LANCZOS).save(UT + 'ikon_bakgrund.webp', quality=92, method=6)
fram.resize((S, S), Image.LANCZOS).save(UT + 'ikon_framgrund.webp', quality=92, method=6)
a = fisk.split()[3].point(lambda v: min(255, v * 4))
en = Image.new('RGBA', (N, N), (255, 255, 255, 0)); en.putalpha(a)
en.resize((S, S), Image.LANCZOS).save(UT + 'ikon_enfargad.webp', quality=92, method=6)
# startbilden: ikonen som en cirkel, så som Android visar den på sin egen startbild (mitten 72 av 108 dp)
hel = Image.alpha_composite(bak, fram); k = N * 18 // 108; hel = hel.crop((k, k, N - k, N - k)).resize((1280, 1280), Image.LANCZOS)
m = Image.new('L', (1280, 1280), 0); ImageDraw.Draw(m).ellipse((0, 0, 1279, 1279), fill=255); hel.putalpha(m)
hel.resize((640, 640), Image.LANCZOS).save(UT + 'start.webp', quality=92, method=6)
