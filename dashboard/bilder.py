"""Gör dashboardens små bilder: ett ark med fiskar för varje värld och ett med alla båtar, spön och beten. Körs av bygg.py.
Arken ligger bredvid sidan (bilder/) och hämtas först när de behövs. Namnet på arket slutar med ett kontrollord för innehållet, så att en sida och ett ark
som inte hör ihop aldrig visar fel fisk: då syns ingen bild alls. Ett ark som redan stämmer görs inte om."""
import concurrent.futures, hashlib, json, pathlib, subprocess
from PIL import Image
HAR = pathlib.Path(__file__).parent; SPELET = HAR.parent / 'prototyp'; UT = HAR / 'bilder'
FISK = (112, 56, 16); SAK = (96, 64, 12)      # bredd och höjd på en ruta, och antal rutor i rad

def ark(namn, filer, matt):
    b, h, rad = matt; rader = -(-len(filer) // rad); summa = hashlib.sha1(repr(matt).encode())
    for fil in filer: summa.update(fil.encode() + (SPELET / fil).read_bytes())
    fil = f'{namn}-{summa.hexdigest()[:8]}.webp'; svar = dict(fil='bilder/' + fil, rad=rad, rader=rader)
    if (UT / fil).exists(): return svar
    bild = Image.new('RGBA', (b * rad, h * rader))
    for i, f in enumerate(filer):
        x = Image.open(SPELET / f).convert('RGBA'); x = x.crop(x.getchannel('A').point(lambda a: 255 if a > 12 else 0).getbbox())
        if x.height > x.width * 1.6: x = x.rotate(-90, expand=True)
        x.thumbnail((b - 4, h - 4), Image.LANCZOS, reducing_gap=2); bild.alpha_composite(x, (i % rad * b + (b - x.width) // 2, i // rad * h + (h - x.height) // 2))
    for gammal in UT.glob(namn + '-*.webp'): gammal.unlink()
    bild.save(UT / fil, 'WEBP', quality=72, method=4); return svar

def gor():
    UT.mkdir(exist_ok=True); b = json.loads(subprocess.check_output(['node', HAR / 'speldata.cjs', 'bilder'], text=True))
    with concurrent.futures.ProcessPoolExecutor() as p:
        fiskar = {v: p.submit(ark, 'fiskar-' + v, l, FISK) for v, l in b['fiskar'].items()}; saker = p.submit(ark, 'saker', list(b['saker'].values()), SAK)
        return dict(fiskar={v: f.result() for v, f in fiskar.items()}, saker=dict(saker.result(), id=list(b['saker'])))

if __name__ == '__main__': print(json.dumps(gor()))
