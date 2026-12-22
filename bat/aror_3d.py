# Träekans åror som egna 3D-föremål i 3D-vyn (prototyp/pov3d.js).
# Höjdkartan kan inte visa att det är luft under årorna: i 3D blir de väggar ända ner till durken. Därför delas ekan i två:
#   bat-utan-aror.webp + -hojd.png   skrovet. Under årorna är de borttagna, annars är bilden orörd (med årornas skuggor på durken).
#   bat-aror.webp                    en remsa per åra (x -133 till 119 cm, y 27 till 54 cm från mitten), styrbords åra överst.
# Rakt ovanifrån ser båten ut precis som bat.webp, så bytet mellan 2D och 3D är fortfarande osynligt.
# Kör: python3 aror_3d.py
import os, subprocess, sys, tempfile
import numpy as np
from PIL import Image

HAR = os.path.dirname(os.path.abspath(__file__)); UT = os.path.join(HAR, '..', 'prototyp', 'img', 'bat3d')
with tempfile.TemporaryDirectory() as tmp:
    jobb = [subprocess.Popen([sys.executable, os.path.join(HAR, 'rita_varianter.py'), 'A', tmp], env={**os.environ, 'HOG': '1', **e}) for e in ({}, {'UTAN_AROR': '1'})]
    assert not any(j.wait() for j in jobb)
    las = lambda n: np.asarray(Image.open(os.path.join(tmp, 'bat-variant-1-traeka' + n + '.png')))
    med, utan, hmed, hutan = las(''), las('-utan-aror'), las('-hojd').astype(np.uint16), las('-utan-aror-hojd').astype(np.uint16)

def ara(w, h, extra):                      # årornas silhuett (samma form som i rita_varianter.py) i en bild på w x h
    X, Y = np.meshgrid((np.arange(w) + .5) * 510 / w - 272, (np.arange(h) + .5) * 200 / h - 100)
    m = np.zeros((h, w), bool)
    for sg in (1, -1):
        ax, ay, dx, dy = -130, sg * 50, 240, sg * -14
        t = np.clip(((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy), 0, 1)
        s = np.clip((t - .73) / .07, 0, 1); r = np.where(t < .76, 2.1, 0)
        r = np.maximum(r, np.where(t >= .73, 1.8 + 5.5 * s * s * (3 - 2 * s), 0))
        m |= np.hypot(X - ax - t * dx, Y - ay - t * dy) < r + extra
    return m
bild = np.where(ara(3060, 1200, .35)[..., None], utan, med).astype(np.uint8)
Image.fromarray(bild, 'RGBA').save(os.path.join(UT, 'bat-utan-aror.webp'), quality=86, method=6)
h = np.where(ara(510, 200, 3), hutan, hmed)      # höjdkartan är grov, så här behövs mer marginal
Image.fromarray(np.dstack([h >> 8, h & 255, h * 0]).astype(np.uint8), 'RGB').save(os.path.join(UT, 'bat-utan-aror-hojd.png'), optimize=True)
x0, x1 = (272 - 133) * 6, (272 + 119) * 6
Image.fromarray(np.vstack([med[(100 + 27) * 6:(100 + 54) * 6, x0:x1], med[(100 - 54) * 6:(100 - 27) * 6, x0:x1]])[..., :3]).save(os.path.join(UT, 'bat-aror.webp'), quality=88, method=6)
print('sparat i', os.path.normpath(UT))
