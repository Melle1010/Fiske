"""Ritar en världs fiskar och skriver prototyp/varldar/<värld>/arter.js. Allt om en art står på ett ställe: fiskar/varldar/<värld>/arter.py.

    python3 fiskar/varldar/rita.py amazonas              ritar allt och skriver arter.js
    python3 fiskar/varldar/rita.py amazonas am_piraya    ritar bara den arten (och skriver arter.js)
    python3 fiskar/varldar/rita.py amazonas --bara-js    skriver bara arter.js
    python3 fiskar/varldar/rita.py amazonas --ark        gör kontaktkartor i UT (se nedan) av det som är ritat

arter.py har två listor: ARTER (i den ordning de ska ha i indexet) och SAGA (tio stycken).
En art är en dict till fiskar/verktyg/fishgen.py eller världens egen former.py, som arterna i fiskar/verktyg/arter.py, och dessutom:
    min, max   vikten i kilo          r     sällsyntheten: v o s m l
    omr        {'flodbyn': 'v'}       tid   'natt', 'skymning' eller 'dag': när den nappar bäst
    rita       valfritt: en funktion rita(p) -> (svg, (bredd, höjd)) för fiskar som fishgen inte klarar (sjöhästar, marulkar ...). kind='ray' ger en rocka ovanifrån
En sagofisk har id, namn, latin, min, max, langd, tjock, oga och rita (eller samma fält som en vanlig art).
Bilderna målas av fiskar/verktyg/ljus (se LASMIG.md i fiskar/). Stora png-bilder (1200 breda) hamnar i UT = $FISKUT eller /tmp/fiskljus/<värld>, de läggs inte i repot."""
import sys, os, json, subprocess, importlib.util
from PIL import Image, ImageDraw, ImageFont
HAR = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.join(HAR, '..', '..'); sys.path[:0] = [os.path.join(HAR, '..', 'verktyg'), os.path.join(HAR, '..', 'saga')]
LJUS = os.path.join(HAR, '..', 'verktyg', 'ljus')

def tal(x): return int(x) if x == int(x) else x


def main():
    varld, *resten = sys.argv[1:]; vill = {x for x in resten if not x.startswith('--')}; mapp = os.path.join(HAR, varld); sys.path.append(mapp)      # sist, så att "arter" är Nordens arter.py med färgerna och perchbars
    spec = importlib.util.spec_from_file_location('varldens_arter', os.path.join(mapp, 'arter.py')); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
    ut = os.environ.get('FISKUT', f'/tmp/fiskljus/{varld}'); bild = os.path.join(ROT, 'prototyp', 'img', 'varldar', varld); alla = M.ARTER + M.SAGA
    if '--ark' in resten: return ark(alla, ut, vill)
    if '--bara-js' not in resten:      # spel.py kör det här skriptet en gång till med --bara-js när bilderna ligger på plats
        tre = {p['id'] for p in alla if p.get('tre')}; malas = [i for i in vill if i not in tre]      # tre = byggs i 3D (fiskar/verktyg/djur3d) i stället för att målas
        if malas or not vill: subprocess.run([sys.executable, os.path.join(LJUS, 'rita.py'), varld, *malas], check=True)
        if tre and (not vill or vill & tre): subprocess.run([sys.executable, os.path.join(LJUS, '..', 'djur3d', 'rita.py'), varld, *(vill & tre)], check=True)
        subprocess.run([sys.executable, os.path.join(LJUS, 'spel.py'), varld, *vill], check=True)
        return
    f = os.path.join(HAR, 'ogon.json'); ogon = json.load(open(f)) if os.path.exists(f) else {}
    # arter.js
    omr = {}; arter = []; tider = dict(natt=[], skymning=[], dag=[]); bas = f'img/varldar/{varld}/'
    for n, p in enumerate(M.ARTER, 1):
        with Image.open(os.path.join(bild, 'fisk', p['id'] + '.webp')) as im: ar = round(im.width / im.height, 3)
        arter.append(dict(nr=n, id=p['id'], namn=p['namn'], latin=p['latin'], vatten=p['vatten'], img=f'{bas}fisk/{p["id"]}.webp', ar=ar, min=tal(p['min']), max=tal(p['max']), r=p['r'])); tider[p['tid']].append(p['id'])
        for o, r in p['omr'].items(): omr.setdefault(o, {})[p['id']] = r
    sagor = [dict(id=p['id'], namn=p['namn'], latin=p['latin'], min=p['min'], max=p['max'], langd=p['langd'], tjock=p['tjock'], oga=ogon.get(p['id'], p['oga']), img=f'{bas}saga/{p["id"]}.webp', bild=f'{bas}saga/{p["id"]}-stor.webp') for p in M.SAGA]
    ordning = getattr(M, 'OMRADEN', list(omr)); J = lambda x: json.dumps(x, ensure_ascii=False); rader = lambda L: ',\n'.join('    ' + J(x) for x in L)
    with open(os.path.join(ROT, 'prototyp', 'varldar', varld, 'arter.js'), 'w') as f:
        f.write(f'// Skapad av fiskar/varldar/rita.py ur fiskar/varldar/{varld}/arter.py, ändra inte för hand. Formatet står i varldar/LASMIG.md\nVARLD.lagg(\'{varld}\', {{\n  arter: [\n{rader(arter)}\n  ],\n  saga: [\n{rader(sagor)}\n  ],\n  fiskar: {{\n'
                + ',\n'.join(f'    {o}: {J(omr[o])}' for o in ordning) + '\n  },\n  tider: {\n' + ',\n'.join(f'    {t}: {J(" ".join(L))}' for t, L in tider.items()) + '\n  }\n});\n')
    print(len(arter), 'arter,', len(sagor), 'sagofiskar;', ', '.join(f'{o} {len(omr[o])}' for o in ordning))


def ark(alla, ut, vill):      # 6 i bredd, 30 på varje bild
    L = [p for p in alla if (not vill or p['id'] in vill) and os.path.exists(f'{ut}/{p["id"]}.png')]; B, H = 330, 250
    try: typ = ImageFont.truetype('DejaVuSans.ttf', 15)
    except OSError: typ = ImageFont.load_default()
    for n in range(0, len(L), 30):
        bit = L[n:n + 30]; duk = Image.new('RGB', (B * 6, H * -(-len(bit) // 6)), '#dfe9f2'); d = ImageDraw.Draw(duk)
        for i, p in enumerate(bit):
            im = Image.open(f'{ut}/{p["id"]}.png').convert('RGBA'); im.thumbnail((B - 16, H - 40)); x, y = i % 6 * B, i // 6 * H; duk.paste(im, (x + (B - im.width) // 2, y + (H - 30 - im.height) // 2), im); d.text((x + 8, y + H - 26), f'{p["namn"]} ({p.get("r", "saga")})', '#14243d', typ)
        duk.save(f'{ut}/ark-{n // 30 + 1}.jpg', quality=88); print(f'{ut}/ark-{n // 30 + 1}.jpg')


if __name__ == '__main__': main()
