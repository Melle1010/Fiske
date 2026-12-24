# Ritar bakgrunderna bakom fiskarna (prototyp/fiskbakgrund.js): varje ursprung, Galaktisk, sagofiskarna och de största fiskarna i de andra världarna.
# Kör:  python bakgrunder/rita.py [vild djuphavs ...] [snabb]      (behöver bpy, numpy, scipy, scikit-image, openexr och Pillow)
#       Utan namn ritas alla. snabb = halva storleken och kornig, för att prova. Bilderna hamnar i prototyp/img/bakgrund/<namn>/
import importlib, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
SCENER = {}
for v in ('norden', 'nordamerika', 'amazonas', 'afrika', 'korallhavet', 'urtiden'):
    if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), v + '.py')): SCENER.update(importlib.import_module(v).SCENER)
if __name__ == '__main__':
    for n in [a for a in sys.argv[1:] if a in SCENER] or SCENER: t = time.time(); SCENER[n](); print(n, round(time.time() - t), 's', flush=True)
