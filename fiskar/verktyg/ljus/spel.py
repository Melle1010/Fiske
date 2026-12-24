"""Lägger in fiskarna som rita.py har målat i spelet, och rättar det i spelet som beror på bilderna.

    python3 fiskar/verktyg/ljus/spel.py [värld ...] [id ...]      utan värld: alla, utan id: allt i världen
    python3 fiskar/verktyg/ljus/spel.py urtiden --nya              en ny värld, eller nya arter: lägger också in det som inte har funnits i spelet förut

Bilderna: 560 breda webp på samma ställen och med samma namn som förut (sparade spel pekar på arternas id, aldrig på bilden). Sagofiskarna får också en -stor (1200) och
bossarna en 1200 bred bild på nivå 1, till kampen i 3D. Sedan ar (bredd/höjd) i data.js och oga (ögats plats, 0-1) i saga.js, boss.js och världarnas bossar.js.
Världarnas arter.js skrivs av fiskar/varldar/rita.py <värld> --bara-js, som läser ögonen ur fiskar/varldar/ogon.json."""
import importlib.util, json, os, re, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
HAR = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.abspath(os.path.join(HAR, '..', '..', '..')); SPEL = os.path.join(ROT, 'prototyp'); VARLDAR = ('norden', 'nordamerika', 'amazonas', 'afrika', 'korallhavet', 'urtiden')
SAGA = 'drakgaddan enhorningslaxen fenixfisken isdrottningen mankarpen trollmalen nackrosfisken askhajen sjokungen storsjoodjuret'.split()


def spara(a):
    fran, till, bredd, q = a; im = Image.open(fran).convert('RGBA')
    if re.match(r'\d+_', os.path.basename(till)): im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())      # Nordens arter har ingen luft runt sig i spelet
    w, h = im.size; k = bredd / max(w, h)
    if k < 1: im = im.convert('RGBa').resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS).convert('RGBA')
    im.save(till, quality=q, method=5); return till, im.width, im.height, os.path.getsize(till)


def nya(v):
    """lägger tomma filer i spelet för det som är ritat i en ny värld (fiskar/varldar/<värld>) men aldrig har funnits där, så att platser() hittar det"""
    mapp = os.path.join(ROT, 'fiskar', 'varldar', v); ut = f'/tmp/fiskljus/{v}'; bas = os.path.join(SPEL, 'img', 'varldar', v); sys.path[:0] = [os.path.join(ROT, 'fiskar', 'verktyg'), os.path.join(ROT, 'fiskar', 'saga')]; sys.path.append(mapp)
    spec = importlib.util.spec_from_file_location('varldens_arter', os.path.join(mapp, 'arter.py')); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
    vill = [f'fisk/{p["id"]}' for p in M.ARTER] + [f'saga/{p["id"]}' for p in M.SAGA] + [f'boss/{f[:-4]}' for f in (os.listdir(f'{ut}/boss') if os.path.isdir(f'{ut}/boss') else []) if f.endswith('.png')]
    for f in vill:
        os.makedirs(os.path.dirname(f'{bas}/{f}'), exist_ok=True)
        if not os.path.exists(f'{bas}/{f}.webp'): open(f'{bas}/{f}.webp', 'w').close()


def platser(v):
    """[(png, mål i spelet, bredd, kvalitet)]"""
    ut = f'/tmp/fiskljus/{v}'; L = []; bas = os.path.join(SPEL, 'img') if v == 'norden' else os.path.join(SPEL, 'img', 'varldar', v)
    if v == 'norden': arter = {re.sub(r'^\d+_|\.webp$', '', f): f for f in os.listdir(bas) if re.match(r'\d+_.*\.webp$', f)}
    else: arter = {f[:-5]: 'fisk/' + f for f in os.listdir(os.path.join(bas, 'fisk'))}
    for i, f in arter.items(): L.append((f'{ut}/{i}.png', f'{bas}/{f}', 560, 80))
    for f in os.listdir(os.path.join(bas, 'saga')):
        i = f[:-5]
        if not i.endswith('-stor'): L += [(f'{ut}/{i}.png', f'{bas}/saga/{i}.webp', 560, 82), (f'{ut}/{i}.png', f'{bas}/saga/{i}-stor.webp', 1200, 86)]
    for f in os.listdir(os.path.join(bas, 'boss')):
        if not re.search(r'-[23]\.webp$', f): L.append((f'{ut}/boss/{f[:-5]}.png', f'{bas}/boss/{f}', 1200, 86))
    return L


def main():
    vill = [a for a in sys.argv[1:] if a in VARLDAR] or list(VARLDAR); bara = [a for a in sys.argv[1:] if a not in VARLDAR and a != '--nya']
    for v in vill:
        if '--nya' in sys.argv: nya(v)
    jobb = [q for v in vill for q in platser(v) if not bara or os.path.basename(q[0])[:-4] in bara]; saknas = [q[0] for q in jobb if not os.path.exists(q[0])]
    if saknas: sys.exit(f'{len(saknas)} bilder är inte ritade än: {saknas[:8]}')
    with ProcessPoolExecutor(4) as ex: R = list(ex.map(spara, jobb, chunksize=8))
    print(len(R), 'bilder,', round(sum(r[3] for r in R) / 1e6, 1), 'MB. Korten i snitt', round(sum(r[3] for r in R if max(r[1:3]) == 560) / max(1, sum(max(r[1:3]) == 560 for r in R)) / 1024), 'KB, störst', max((r[3] // 1024, os.path.basename(r[0])) for r in R if max(r[1:3]) == 560))
    ogon = {}
    for v in VARLDAR:
        f = f'/tmp/fiskljus/{v}/ogon.json'
        if v in vill and os.path.exists(f): ogon.update({i: xy for i, xy in json.load(open(f)).items() if not bara or i.split('/')[-1] in bara})
    # Norden: ar i data.js
    if 'norden' in vill:
        f = os.path.join(SPEL, 'data.js'); s = open(f).read(); n = 0
        for till, w, h, _ in R:
            b = os.path.relpath(till, SPEL)
            if re.match(r'img/\d+_', b): s, k = re.subn(rf'("img": ?"{re.escape(b)}", ?"ar": ?)[\d.]+', rf'\g<1>{round(w / h, 3)}', s); n += k
        open(f, 'w').write(s); print('ar i data.js:', n)
    def oga(fil, rad, xy):      # raden med fiskens namn: byt siffrorna i oga: [x, y]
        s = open(fil).read(); s2, k = re.subn(rf'({rad}[^\n]*?oga: ?)\[[\d., ]+\]', lambda m: m.group(1) + '[' + ', '.join(f'{c:.3f}'.rstrip('0').lstrip('0') for c in xy) + ']', s, count=1)
        if s2 != s: open(fil, 'w').write(s2)
        return k
    for i, xy in ogon.items():
        if i in SAGA: k = oga(os.path.join(SPEL, 'saga.js'), f"id: '{i}'", xy)
        elif i in ('boss/gadda', 'boss/mal', 'boss/stor'): k = oga(os.path.join(SPEL, 'boss.js'), dict(gadda='storgadda', mal='jattemal', stor='urstor')[i[5:]] + ':', xy)
        elif i.startswith('boss/'): k = oga(os.path.join(SPEL, 'varldar', dict(na='nordamerika', am='amazonas', af='afrika', ko='korallhavet', ur='urtiden')[i[5:7]], 'bossar.js'), i[5:] + ':', xy)
        else: continue
        if not k: print('hittade inte oga för', i)
    f = os.path.join(ROT, 'fiskar', 'varldar', 'ogon.json'); G = json.load(open(f)) if os.path.exists(f) else {}; G.update({i: xy for i, xy in ogon.items() if re.match(r'(na|am|af|ko|ur)_', i)}); open(f, 'w').write(json.dumps(G, indent=0, sort_keys=True) + '\n')
    for v in vill:
        if v != 'norden': subprocess.run([sys.executable, os.path.join(ROT, 'fiskar', 'varldar', 'rita.py'), v, '--bara-js'], check=True)


if __name__ == '__main__': main()
