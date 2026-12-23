"""Bakgrunden bakom flikarna (Båt, Butik, Hinken ...): ett litet landskap ur världen man är i.

    python3 flikrad/rita_flikrad.py                     alla världar
    python3 flikrad/rita_flikrad.py afrika norden       bara några

Ger prototyp/img/varldar/<id>/flikrad.webp (stående läge, en rad) och flikrad-hog.webp (liggande läge, en stolpe).
Träden är formerna av spelets egna träd i 3D-vyn (img/.../natur/film-tack.webp), i lugna färger och lager på lager i diset.
Behöver Pillow och numpy.
"""
import json, os, random, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'prototyp')
SKALA = 3                                   # bildpunkter per css-pixel
RAD, HOG = (760, 84), (112, 600)            # css-pixlar: raden (stående) och stolpen (liggande)

# himmel: [uppe, nere vid horisonten]. sol: [x, y, radie, färg]
# berg: [färg, snö, [[x, höjd i css-pixlar, bredd, hur stor del som är snö, hur platt toppen är (får saknas)], ...]], långt bort. rok: True ger röken ur en vulkan
# lager, längst bort först:
#   y = var marken är, m = css-pixlar per meter, tat = luft mellan träden (1 = kant i kant), kulle = hur kuperat det är, mark = markens färg
#   vad = [[växt, hur vanlig, färg, färg ...]], växternas namn står i naturatlas.js
# vatten: [y, färgen närmast stranden, färgen längst ner], strand = [färg, höjd i css-pixlar]
# Alla x och y är 0-1. Det viktiga ska synas i den översta tredjedelen: där är det fritt ovanför knapparna. Längre ner ligger texten, så där är det lugnt.
VARLDAR = {
    'norden': dict(himmel=['#9fcfea', '#fdeccd'], sol=[.335, .20, 11, '#fffdf4'], lager=[
        dict(y=.50, m=1.5, tat=.62, kulle=5, mark='#a9cbcb', vad=[['gran1', 3, '#a4c8ca'], ['gran3', 3, '#a4c8ca'], ['tall1', 1, '#a4c8ca']]),
        dict(y=.58, m=2.3, tat=.9, kulle=5, mark='#6ba79b', vad=[['gran1', 3, '#63a196'], ['gran2', 3, '#63a196'], ['tall1', 1.5, '#63a196'], ['tall2', 1, '#63a196']]),
        dict(y=.68, m=3.1, tat=1.25, kulle=3, mark='#3f8268', vad=[['gran1', 3, '#2b6b5b'], ['gran3', 2, '#2b6b5b'], ['tall2', 1.6, '#2b6b5b'], ['bjork1', 1.5, '#4b8f5c'], ['bjork3', 1, '#4b8f5c']])],
        vatten=[.80, '#79bccd', '#2f7fa3']),
    'nordamerika': dict(himmel=['#86c1ee', '#e9f4f9'], berg=['#a9c1d8', '#ffffff', [[.04, 40, 110, .36], [.15, 33, 90, .28], [.29, 41, 120, .36], [.41, 34, 90, .28], [.53, 44, 125, .4], [.66, 35, 100, .3], [.79, 42, 120, .36], [.93, 38, 110, .33]]], lager=[
        dict(y=.52, m=1.3, tat=.75, kulle=4, mark='#86a9a6', vad=[['douglas1', 3, '#7fa3a4'], ['gran1', 2, '#7fa3a4']]),
        dict(y=.60, m=2.5, tat=1.0, kulle=4, mark='#c58b45', vad=[['lonn1', 2, '#d98238', '#cf5a33', '#e6b044'], ['lonn3', 2, '#d98238', '#cf5a33', '#e6b044'], ['asp1', 1.6, '#ecb93f'], ['douglas1', 1.6, '#5b8c7c']]),
        dict(y=.69, m=3.5, tat=1.3, kulle=3, mark='#b8702f', vad=[['lonn1', 2.4, '#b93527', '#c23b28', '#cf6223'], ['lonn2', 1.2, '#c23b28', '#d9861f'], ['douglas1', 2, '#28594e'], ['gran1', 1.2, '#28594e'], ['asp1', 1.4, '#e8a828']])],
        vatten=[.80, '#69b7ca', '#217a96']),
    'amazonas': dict(himmel=['#a3dbd3', '#f7f3c8'], lager=[
        dict(y=.52, m=1.6, tat=.62, kulle=4, mark='#a5d2aa', vad=[['kapok1', 1.4, '#9ccda6'], ['regn1', 3, '#9ccda6'], ['regn2', 2, '#9ccda6']]),
        dict(y=.62, m=2.7, tat=.85, kulle=4, mark='#5fae6c', vad=[['regn2', 1.6, '#57a567'], ['acai1', 2, '#57a567'], ['cecropia1', 1.5, '#57a567'], ['buriti1', 1.6, '#57a567'], ['ipe1', .7, '#efc63f']]),
        dict(y=.76, m=4.3, tat=.95, kulle=3, mark='#2f8a4c', vad=[['banan1', 2, '#22764a'], ['acai1', 2.4, '#1c6a42'], ['buriti1', 1, '#1c6a42'], ['regn3', .8, '#22764a'], ['heliko1', 1.6, '#d8512f']])],
        vatten=[.82, '#c69a58', '#8e5c2e']),
    'afrika': dict(himmel=['#f8bf5c', '#fff0c9'], sol=[.60, .27, 14, '#fffbe8'], berg=['#dcae84', '#fff8ec', [[.40, 36, 260, .26, .14]]], lager=[
        dict(y=.55, m=1.9, tat=1.5, kulle=7, mark='#e8b668', vad=[['akacia1', 2, '#d59a4e'], ['akacia3', 2, '#d59a4e'], ['baobab2', 1, '#d59a4e']]),
        dict(y=.63, m=3.7, tat=1.6, kulle=5, mark='#d0904a', vad=[['akacia1', 2, '#a9682d'], ['akacia2', 1.6, '#a9682d'], ['baobab1', 1.4, '#a9682d']]),
        dict(y=.74, m=5.3, tat=1.35, kulle=3, mark='#b06d34', vad=[['akacia1', 2, '#74431f'], ['akacia2', 2, '#74431f'], ['baobab2', .7, '#74431f'], ['gras1', 2, '#8b5526']])],
        vatten=[.86, '#7fb5b8', '#3d8199']),
    'korallhavet': dict(himmel=['#5cc2ee', '#e2f8fb'], berg=['#94c3d6', None, [[.33, 38, 92, 0, .16]]], rok=True, lager=[
        dict(y=.55, m=2.2, tat=1.0, kulle=3, mark='#96d3c6', vad=[['kokos1', 3, '#86cbbf'], ['kokos2', 3, '#86cbbf']]),
        dict(y=.66, m=3.9, tat=.95, kulle=3, mark='#7cc48c', vad=[['kokos1', 2, '#2f9474'], ['kokos2', 2, '#2f9474'], ['kokos3', 1, '#2f9474'], ['pandan1', 1, '#43a573'], ['banan1', 1, '#43a573']])],
        vatten=[.76, '#8ce8e0', '#1697bd'], strand=['#fdf0cf', 5]),
}


def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def tona(a, b, n):
    """n färger från a till b"""
    a, b = np.array(rgb(a), float), np.array(rgb(b), float)
    return [tuple(int(round(c)) for c in a + (b - a) * i / max(1, n - 1)) for i in range(n)]


def vaxter(varld):
    """namn -> (formen som en gråskalebild, bredd och höjd i meter, stammens plats i sidled)"""
    norden = varld == 'norden'
    text = open(os.path.join(ROT, 'naturatlas.js' if norden else f'varldar/{varld}/naturatlas.js')).read()
    film = json.loads(re.search(r'"film": (\{.*?\n\})', text, re.S)[1])
    tack = Image.open(os.path.join(ROT, 'img/natur' if norden else f'img/varldar/{varld}/natur', 'film-tack.webp')).convert('L'); W, H = tack.size
    ut = {}
    for namn, (l, b, r, t, bredd, hojd, stam, _) in film.items():
        ut[namn] = (tack.crop((round(l * W), round((1 - t) * H), round(r * W), round((1 - b) * H))), bredd, hojd, stam)
    return ut


def kulle(slump, bredd, hojd):
    """en mjuk marklinje: höjden för varje bildpunkt"""
    x = np.arange(bredd) / SKALA; y = np.zeros(bredd)
    for vag, del_ in ((230, .6), (97, .3), (41, .1)): y += np.sin(x / vag * 6.283 + slump.random() * 6.283) * del_
    return y * hojd / 2 * SKALA


def rita(varld, V, storlek, hog):
    B, H = storlek[0] * SKALA, storlek[1] * SKALA; slump = random.Random(varld); former = vaxter(varld)
    # stolpen är smal och hög: där är allt större, och lagren ligger längre isär
    stor = 2.3 if hog else 1; y0 = (lambda y: H * (.36 + (y - .5) * 1.45)) if hog else (lambda y: H * y); m1 = SKALA * stor
    bild = Image.new('RGB', (B, H)); rit = ImageDraw.Draw(bild); horisont = int(y0(V['lager'][0]['y']) + V['lager'][0]['kulle'] * m1 * .8)      # lite under markens lägsta punkt
    for y, f in enumerate(tona(*V['himmel'], horisont)): rit.line([(0, y), (B, y)], f)
    rit.rectangle([0, horisont, B, H], fill=rgb(V['himmel'][1]))
    if 'sol' in V: sol(bild, V['sol'], y0(0) + H * .06 if hog else None, m1 / 1.4 if hog else m1)
    if 'berg' in V: berg(bild, V['berg'], horisont, m1, slump, hog, V.get('rok'))
    for L in V['lager']:
        m = L['m'] * m1; mark = y0(L['y']) + kulle(slump, B, L['kulle'] * stor); x = -slump.random() * 8 * m
        while x < B + 8 * m:
            namn, _, *farger = slump.choices(L['vad'], [v[1] for v in L['vad']])[0]; form, bredd, hojd, stam = former[namn]; s = m * slump.uniform(.8, 1.1)
            my = mark[min(B - 1, max(0, int(x + bredd * s / 2)))]; s = min(s, my * slump.uniform(.88, .965) / hojd)      # inget träd sticker upp ur bilden
            f = form.resize((max(1, round(bredd * s)), max(1, round(hojd * s))), Image.LANCZOS)
            if slump.random() < .5: f = f.transpose(Image.FLIP_LEFT_RIGHT)
            bild.paste(rgb(slump.choice(farger)), (round(x), round(my - f.height + .15 * m)), f)
            x += bredd * s * L['tat'] * slump.uniform(.7, 1.3)
        ImageDraw.Draw(bild).polygon([(0, H)] + [(i, mark[i]) for i in range(0, B, 2)] + [(B, mark[-1]), (B, H)], fill=rgb(L['mark']))
    topp, uppe, nere = V['vatten']; topp = int(y0(topp)); rit = ImageDraw.Draw(bild)
    if 'strand' in V: rit.rectangle([0, topp - V['strand'][1] * m1, B, topp], fill=rgb(V['strand'][0]))
    for i, f in enumerate(tona(uppe, nere, H - topp)): rit.line([(0, topp + i), (B, topp + i)], f)
    return bild


def sol(bild, s, y, m1):
    B, H = bild.size; x, r, y = s[0] * B, s[2] * m1, y or s[1] * H; ljus = Image.new('L', (B // 4, H // 4))
    ImageDraw.Draw(ljus).ellipse([(x - r * 2) / 4, (y - r * 2) / 4, (x + r * 2) / 4, (y + r * 2) / 4], fill=120); ljus = ljus.filter(ImageFilter.GaussianBlur(r / 6)).resize((B, H))
    ImageDraw.Draw(ljus).ellipse([x - r, y - r, x + r, y + r], fill=255); bild.paste(rgb(s[3]), (0, 0), ljus)


def berg(bild, b, horisont, m1, slump, hog, rok):
    """berg långt bort. Ritas dubbelt så stora och krymps, så att kanterna blir mjuka"""
    B, H = bild.size; farg, sno, toppar = b
    if hog: toppar = [[.62, toppar[0][1], B / m1 * 1.35, *toppar[0][3:]]]
    for x, hojd, bredd, del_, *platt in toppar:
        x, hojd, bredd = x * B, hojd * m1, bredd * m1; n = 40; platt = platt[0] if platt else 0
        def kant(k):
            t = abs(k / n * 2 - 1); t = max(0, t - platt) / (1 - platt); return hojd * (1 - t) ** (1.35 if platt else 1.05) * (1 + (0 if platt else slump.uniform(-.07, .05)))
        linje = [(x - bredd / 2 + bredd * k / n, horisont - kant(k)) for k in range(n + 1)]
        lager = Image.new('L', (B * 2, horisont * 2)); ImageDraw.Draw(lager).polygon([(a * 2, c * 2) for a, c in linje], fill=255); lager = lager.resize((B, horisont), Image.LANCZOS); bild.paste(rgb(farg), (0, 0), lager)
        if sno and del_:
            grans = horisont - hojd * (1 - del_); tander = [(x - bredd / 2 + bredd * k / 36, grans + (hojd * .11 if k % 2 else -hojd * .07) * slump.uniform(.3, 1.3)) for k in range(37)]
            mask = Image.new('L', (B * 2, horisont * 2)); ImageDraw.Draw(mask).polygon([(0, 0)] + [(a * 2, c * 2) for a, c in tander] + [(B * 2, 0)], fill=255); mask = mask.resize((B, horisont), Image.LANCZOS)
            bild.paste(rgb(sno), (0, 0), Image.fromarray(np.minimum(np.asarray(mask), np.asarray(lager))))
        if rok:
            puff = Image.new('L', (B // 2, horisont // 2)); d = ImageDraw.Draw(puff)
            for i in range(9): r = (2.2 + i * .75) * m1; px, py = x + i * 3.2 * m1, horisont - hojd - i * 1.5 * m1; d.ellipse([(px - r) / 2, (py - r) / 2, (px + r) / 2, (py + r) / 2], fill=150 - i * 13)
            bild.paste((255, 255, 255), (0, 0), puff.filter(ImageFilter.GaussianBlur(m1 * .6)).resize((B, horisont)))


if __name__ == '__main__':
    for varld in sys.argv[1:] or VARLDAR:
        for namn, storlek, hog in (('flikrad', RAD, False), ('flikrad-hog', HOG, True)):
            fil = os.path.join(ROT, 'img/varldar', varld, namn + '.webp'); rita(varld, VARLDAR[varld], storlek, hog).save(fil, quality=80, method=6)
            print(os.path.relpath(fil, ROT), os.path.getsize(fil) // 1024, 'kB')
