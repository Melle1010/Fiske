# Gör båtarnas ytor för vyn Ändra utseende: samma ritning som bat/rita_varianter.py, men utan inbakat ljus, så att 3D-vyn kan
# belysa båten själv (skuggor från troféer, blanka färger). Motorn och årorna är egna 3D-föremål och ritas inte här.
#   python3 batdesign/verktyg/rita_ytor.py                     Nordens båtar (behöver numpy, scipy och Pillow; tar ett par minuter)
#   python3 batdesign/verktyg/rita_ytor.py amazonas [am_bat3]  en annan världs båtar (bat/varldsbatar.py), alla eller bara en
#   python3 batdesign/verktyg/rita_ytor.py virke               virket till skroven i de andra världarna (img/batstil/virke/)
# Per båt i prototyp/img/batstil/, eller prototyp/img/varldar/<värld>/bat/:
#   <bat>-farg.webp   färgen utan ljus
#   <bat>-yta.webp    R = hur mycket ljus som når ner (ao), G = matt/blank, B = där spelarens färg ska sitta
#   <bat>-norm.webp   små ojämnheter (fogar, nitar, ådring)
#   <bat>-hojd.png    höjden, 1 px per cm: (R * 256 + G) / 100 - 50, under 0 = utanför båten
# och form.json med båtarnas kontur sedd uppifrån (används till skrovet och relingen), tra.webp och mahogny.webp (virke).
# I de andra världarna har konturen också relingens höjd i varje punkt, och en båt kan ha fler skrov än ett (skrov: [kontur, ...]).
import json, os, sys
import numpy as np
from scipy import ndimage as ndi
from PIL import Image

HAR = os.path.dirname(os.path.abspath(__file__))
UT = os.path.join(HAR, '..', '..', 'prototyp', 'img', 'batstil')
KALLA = open(os.path.join(HAR, '..', '..', 'bat', 'rita_varianter.py'), encoding='utf-8').read()
KALLA = KALLA.replace('def motor(', 'def _motor(').replace('def belys(', 'def _belys(')
BATAR = {'A': 'traeka', 'B': 'plast', 'C': 'alu', 'D': 'snabb', 'E': 'fiskebat', 'F': 'lyx'}
os.environ['UTAN_AROR'] = '1'; sys.dont_write_bytecode = True


def rita(var):                       # kör ritningen och ger tillbaka alla kartor i stället för en färdig bild
    g = {'__name__': 'ritning', '__file__': os.path.join(HAR, 'x.py')}
    argv, sys.argv = sys.argv, ['x', var, '/tmp']
    kod = KALLA.replace("Hg = np.full(", "motor = lambda *a, **k: np.zeros((H, W), bool)\nbelys = lambda namn: None\nHg = np.full(", 1)
    try:
        exec(compile(kod, 'rita_varianter.py', 'exec'), g)
    except SystemExit:
        pass
    sys.argv = argv
    return g


def srgb(lin):
    return (np.clip(lin, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)


def halv(a, sista=None):             # 6 px/cm till 3 px/cm
    h, w = a.shape[0] // 2 * 2, a.shape[1] // 2 * 2
    a = a[:h, :w].astype(np.float32)
    return (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4


def fyll(a, s):                      # färgen fortsätter en bit utanför kanten, så att den inte blir mörk där
    idx = ndi.distance_transform_edt(~s, return_distances=False, return_indices=True)
    return a[tuple(idx)]


def spara_ytor(g, farga, UT, namn):     # farga = 0–1, där spelarens färg ska sitta
    P, W, H, s = g['P'], g['W'], g['H'], g['s']
    Hg = np.where(s, g['Hg'], 0).astype(np.float32)
    Hf = fyll(Hg, s)
    # ljuset som når ner i båten (ambient ocklusion), samma sätt som i ritningen
    ao = np.ones((H, W), np.float32)
    for sig, k in ((1.5, .04), (6, .02), (18, .009)):
        b = ndi.zoom(ndi.gaussian_filter(Hf[::4, ::4], sig * P / 4), 4, order=1)[:H, :W]
        ao -= k * np.clip(b - Hf, 0, None)
    ao = np.clip(ao, .3, 1)
    blank = (2 / (g['SH'] + 2)) ** .25
    # fina ojämnheter: höjden minus en utjämnad höjd, och inget på branta sidor (där är bilden utdragen)
    gy0, gx0 = np.gradient(ndi.gaussian_filter(Hf, 1.0 * P), 1 / P)
    brant = np.clip(1 - np.hypot(gx0, gy0) / 1.6, 0, 1)
    gy, gx = np.gradient(ndi.gaussian_filter(Hf, .1 * P) - ndi.gaussian_filter(Hf, 1.0 * P), 1 / P)
    lum = ndi.gaussian_filter(g['A'].mean(2) / max(g['A'][s].mean(), 1e-3), .1 * P)
    ly, lx = np.gradient(lum - ndi.gaussian_filter(lum, .8 * P), 1 / P)       # ådringen känns lite i ytan
    n = np.dstack([-(np.clip(gx, -1.2, 1.2) + .12 * lx) * brant, -(np.clip(gy, -1.2, 1.2) + .12 * ly) * brant, np.ones_like(gx)])
    n = fyll(n, s)
    n = halv(n); n /= np.linalg.norm(n, axis=2, keepdims=True)
    A = halv(fyll(g['A'], s))
    yta = np.dstack([halv(fyll(ao, s)), halv(fyll(blank, s)), halv(farga)])
    Image.fromarray(srgb(A)).save(f'{UT}/{namn}-farg.webp', quality=88, method=6)
    Image.fromarray((np.clip(yta, 0, 1) * 255).astype(np.uint8)).save(f'{UT}/{namn}-yta.webp', quality=90, method=6)
    Image.fromarray((np.clip(n * .5 + .5, 0, 1) * 255).astype(np.uint8)).save(f'{UT}/{namn}-norm.webp', quality=92, method=6)
    hk = np.where(s[P // 2::P, P // 2::P], Hg[P // 2::P, P // 2::P], -50)
    v = np.clip((hk + 50) * 100, 0, 65535).astype(np.uint16)
    Image.fromarray(np.dstack([v >> 8, v & 255, np.zeros_like(v)]).astype(np.uint8)).save(f'{UT}/{namn}-hojd.png', optimize=True)


def konturen(g, s, cy=0.0, mitt=0.0, r0=20, spegel=True):
    # konturen: strålar inifrån mot kanten, sedan lika långt mellan punkterna, från mitt på aktern och runt
    P = g['P']; sd = ndi.gaussian_filter(g['edt'](s) - g['edt'](~s), .8 * P)
    pkt = []
    for a in np.linspace(np.pi, 3 * np.pi, 2880, endpoint=False):
        # strålens start glider med vinkeln, så att även den långa sidan får tätt med punkter
        cx = mitt; r = np.arange(r0, 260, .25); px, py = cx + np.cos(a) * r, np.sin(a) * r
        v_ = ndi.map_coordinates(sd, [(py + cy - g['Y0']) * P - .5, (px - g['X0']) * P - .5], order=1, mode='constant', cval=-9)
        k = int(np.argmax(v_ < 0)); t = v_[k - 1] / (v_[k - 1] - v_[k] + 1e-9)
        pkt.append((px[k - 1] + (px[k] - px[k - 1]) * t, py[k - 1] + (py[k] - py[k - 1]) * t))
    pkt = np.array(pkt); pkt = np.vstack([pkt, pkt[:1]])
    L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(pkt, axis=0).T))])
    m = np.linspace(0, L[-1], 321)[:-1]
    kont = np.column_stack([np.interp(m, L, pkt[:, 0]), np.interp(m, L, pkt[:, 1])])
    kont = ndi.gaussian_filter1d(kont, 1.2, axis=0, mode='wrap')
    if spegel:
        kont[:, 1] = (kont[:, 1] - np.roll(kont[::-1, 1], 1)) / 2              # exakt lika på båda sidor
        kont[:, 0] = (kont[:, 0] + np.roll(kont[::-1, 0], 1)) / 2
    return kont


def norden():
    form = {}
    for var, namn in BATAR.items():
        g = rita(var)
        P, W, H, X, Y, s, din = g['P'], g['W'], g['H'], g['X'], g['Y'], g['s'], g['din']
        # spelarens färg: insidan av sidorna på träbåtarna, allt målat på plastbåtarna, och sidor och bänkar på plåtbåtarna
        if var in 'AF':
            toft = np.zeros((H, W), bool)
            for x0, x1 in ((-188, -150), (-22, 4), (96, 118)):
                toft |= (X > x0) & (X < x1) & (din > 5) & (g['Hg'] < 47.5)
            farga = s & (din >= 7) & (din < 41) & ~toft
        else:                        # färgen går en dryg cm ut på durken, annars blir kanten hackig där väggen är lodrät
            niva = 17.6 if var in 'BD' else 19
            uppe = s & (g['Hg'] > niva) & (din >= (2.4 if var in 'BD' else 0))
            farga = s & (ndi.distance_transform_edt(~uppe) < 1.6 * P) & (din >= (2.4 if var in 'BD' else 0))
            ny = farga & ~uppe
            if var in 'BD':
                idx = ndi.distance_transform_edt(~uppe, return_distances=False, return_indices=True)
                g['A'][ny] = g['A'][tuple(idx)][ny]
        farga = ndi.gaussian_filter(farga.astype(np.float32), .12 * P)
        if var in 'AF':              # lite av virkets ådring syns genom färgen
            lum = g['A'].mean(2); farga = farga * (.93 + .07 * np.clip(lum / max(lum[s].mean(), 1e-3), 0, 1))
        spara_ytor(g, farga, UT, namn)
        form[namn] = {'x0': int(g['X0']), 'w': W // P, 'h': H // P, 'kontur': [[round(float(a), 2), round(float(b), 2)] for a, b in konturen(g, s)]}
        if var in 'AF':              # virke till skrovets utsida
            bit = g['lack'][int((100 - 42) * P):int((100 + 42) * P), int(20 * P):int(360 * P)]
            Image.fromarray(srgb(halv(bit))).save(f'{UT}/{"tra" if var == "A" else "mahogny"}.webp', quality=88, method=6)
            bit = g['mork'][int((100 - 20) * P):int((100 + 20) * P), int(20 * P):int(360 * P)]
            if var == 'A':
                Image.fromarray(srgb(halv(bit))).save(f'{UT}/list.webp', quality=88, method=6)
        print(namn, W // P, H // P, 'klar', flush=True)
    json.dump(form, open(f'{UT}/form.json', 'w'), separators=(',', ':'))


def varlden(varld, bara):
    sys.path.insert(0, os.path.join(HAR, '..', '..', 'bat')); import varldsbatar as VB
    ut = os.path.join(HAR, '..', '..', 'prototyp', 'img', 'varldar', varld, 'bat'); os.makedirs(ut, exist_ok=True)
    fil = f'{ut}/form.json'; form = json.load(open(fil)) if os.path.exists(fil) else {}
    for namn in VB.BATAR[varld]:
        if bara and namn not in bara: continue
        R, b = getattr(VB, namn)(); g = R.g; g['s'] = b['s']; P = g['P']
        spara_ytor(g, ndi.gaussian_filter(b['farga'].astype(np.float32), .12 * P) * b.get('tack', 1), ut, namn)
        delar = b.get('skrov') or [(b['s'], 0, 0)]; K = []
        for i, (mask, mx, my) in enumerate(delar):
            k = konturen(g, mask, my, mx, r0=.5 if len(delar) > 1 else 4); h = (b['topp'] if not i else b.get('topp2', b['topp']))(k[:, 0]); h = np.broadcast_to(h, k[:, 0].shape)
            K.append([[round(float(x), 2), round(float(y) + my, 2), round(float(z), 1)] for (x, y), z in zip(k, h)])
        ytter = b.get('kontur')      # där saker hänger på båten, om det inte är det första skrovet
        if ytter is not None: k = konturen(g, ytter, r0=4); h = np.broadcast_to(b['topp'](k[:, 0]), k[:, 0].shape); huvud = [[round(float(x), 2), round(float(y), 2), round(float(z), 1)] for (x, y), z in zip(k, h)]
        else: huvud = K[0]
        form[namn] = {'x0': int(g['X0']), 'w': g['W'] // P, 'h': g['H'] // P, 'kontur': huvud, **({'skrov': K} if len(delar) > 1 or ytter is not None else {})}
        print(namn, form[namn]['w'], form[namn]['h'], 'mitt', -g['X0'], 'klar', flush=True)
        json.dump({n: form[n] for n in VB.BATAR[varld] if n in form}, open(fil, 'w'), separators=(',', ':'))


def virke():
    sys.path.insert(0, os.path.join(HAR, '..', '..', 'bat')); import varldsbatar as VB
    R, bilder = VB.virken(); P = R.P; os.makedirs(f'{UT}/virke', exist_ok=True)
    for n, a in bilder.items(): Image.fromarray(srgb(halv(a[(52 - 42) * P:(52 + 42) * P, 20 * P:360 * P]))).save(f'{UT}/virke/{n}.webp', quality=86, method=6)


if __name__ == '__main__':
    vad = sys.argv[1] if len(sys.argv) > 1 else 'norden'
    norden() if vad == 'norden' else virke() if vad == 'virke' else varlden(vad, sys.argv[2:])
