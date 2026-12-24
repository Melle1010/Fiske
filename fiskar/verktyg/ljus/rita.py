"""Ritar fiskarna i 3D-ljus: ritning (svg) -> lager (lager.py) -> målad bild (ljus.py).

    python3 fiskar/verktyg/ljus/rita.py <värld> [id ...] [--arter] [--saga] [--boss] [--utkast]

Värld = norden, nordamerika, amazonas, afrika, korallhavet eller urtiden. Stora bilder (1200 breda, png) hamnar i $FISKUT eller /tmp/fiskljus/<värld>, bossarna i boss/ där
och ögonens platser i ogon.json. Sedan lägger spel.py in dem i spelet. --utkast ritar i halva storleken, när man provar."""
import hashlib, importlib.util, json, os, subprocess, sys, time
from concurrent.futures import ProcessPoolExecutor
HAR = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.abspath(os.path.join(HAR, '..', '..', '..')); VARLDAR = ('nordamerika', 'amazonas', 'afrika', 'korallhavet', 'urtiden')
FRI = ('korallhavet', 'urtiden')      # de som ritas med korallhavets former.py
sys.path[:0] = [HAR, os.path.join(HAR, '..'), os.path.join(HAR, '..', '..', 'saga')]
import cv2
import numpy as np
cv2.setNumThreads(1)


class Kromat:
    """en webbläsare som ritar lagren"""
    def __init__(s): s.p = subprocess.Popen(['node', os.path.join(HAR, 'rita_lager.js')], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    def rita(s, svg, ut, w, h):
        s.p.stdin.write(json.dumps(dict(svg=svg, ut=ut, w=w, h=h)) + '\n'); s.p.stdin.flush(); r = s.p.stdout.readline().strip()
        if r != 'ok': raise RuntimeError(r)
    def stang(s): s.p.stdin.close(); s.p.wait()


_c = None
def bilder(scen, W, mapp='/tmp/fiskljus/lager'):
    """varje lager som RGBA. Det som redan är ritat hämtas från disk"""
    global _c; import re; os.makedirs(mapp, exist_ok=True); x, y, w, h = scen['vy']; H = max(2, round(h * W / w)); ut = []
    for l in scen['lager']:
        if l['slag'] == 'oga' or not l['svg'].strip(): ut.append(None); continue
        s = re.sub(r'<path [^>]*stroke="rgba\((?:30,2[05],(?:5|8|10)|25,20,8),\s?0?\.(?:1[5-9]|2)\)"[^>]*/>', '', l['svg']) if l['slag'] in ('fena', 'stjart') else l['svg']
        anv = scen['defs']; t = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" width="{W}" height="{H}"><defs>{anv}</defs>{s}</svg>'; n = f'{mapp}/{scen["id"]}-{hashlib.md5(t.encode()).hexdigest()[:14]}'
        if not os.path.exists(n + '.png'):
            if _c is None: _c = Kromat()
            open(n + '.svg', 'w').write(t); _c.rita(n + '.svg', n + '.tmp.png', W, H); os.replace(n + '.tmp.png', n + '.png'); os.remove(n + '.svg')
        A = cv2.imread(n + '.png', cv2.IMREAD_UNCHANGED); ut.append(cv2.cvtColor(A, cv2.COLOR_BGRA2RGBA) if A.shape[2] == 4 else np.dstack([A[..., ::-1], np.full(A.shape[:2], 255, np.uint8)]))
    return ut


# ---------------- arterna ----------------
_I = _V = None
def ladda(varld):
    """-> (arter, sagor, funktion p -> svg, Instrument)"""
    global _I, _V; import lager
    if _V and _V[0] == varld: return _V[1:]
    if varld == 'norden':
        import fishgen, arter2, rita_saga; I = lager.Instrument(); arter = arter2.ARTER; sagor = rita_saga.FISKAR; f = lambda p: fishgen.svg_for(p)[0]; fs = lambda p: rita_saga.svg_for(p)[0]
    else:
        mapp = os.path.join(ROT, 'fiskar', 'varldar', varld); sys.path.insert(0, mapp) if varld != 'afrika' else sys.path.insert(0, mapp); import former; I = lager.Instrument(former)
        sys.modules.pop('arter', None) if varld in ('afrika',) else None; sys.path.remove(mapp); sys.path.append(mapp)
        spec = importlib.util.spec_from_file_location('varldens_arter', os.path.join(mapp, 'arter.py')); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M); sys.modules['arter'] = M; arter, sagor = M.ARTER, M.SAGA; import fishgen
        if varld == 'amazonas': import sagor as S; I.sago(S.Sago)
        f = fs = lambda p: (p['rita'](p) if p.get('rita') else (fishgen.ray_svg if p.get('kind') == 'ray' else fishgen.svg_for)(p))[0]
    _V = (varld, arter, sagor, f, fs, I); return _V[1:]


def fyll(sc, varld):
    """det ljus.py behöver veta om kroppen: grundfärgen, fjällen och sidolinjen"""
    from ljus import rgb; p, F = sc['p'], sc['F']; q = [l for l in sc['lager'] if l['slag'] == 'kropp']
    if not q: return
    l = q[0]; far = p.get('ljus', {})
    if p.get('kamp') == 'saga': p['ljus'] = far = {**dict(fjallfarg=.04, skev=.3, silver=.8), **far}      # stjärnor, blixtar och annat fint på kroppen ska synas skarpt
    if p.get('slits') or p.get('galspringor') or p.get('springor') or any('hajstjart' in getattr(f, '__qualname__', '') for f in (p.get('bak') if isinstance(p.get('bak'), list) else [])): p['hajhud'] = True; p['ljus'] = far = {**dict(glans=.20, blank=.16, metall=0., m1=9, m2=46, linje=False, moln=.35, pigment=.2, hud=.6), **far}      # hajar och rockor: sträv, matt hud
    if varld == 'amazonas': st, op = (p.get('fjall') or (0, 0))[:2]; o = p['farg']; o = o if isinstance(o[0], tuple) else [(i / (len(o) - 1), c) for i, c in enumerate(o)]; ton = p.get('toning', (min(F.yt(t / 40) for t in range(41)), max(F.yb(t / 40) for t in range(41))))
    elif varld in FRI:
        o = None; fj = getattr(F, 'fj', []); st, op = (fj[0]['storlek'] * F.L * .95, min(1, fj[0]['op'] * 1.1)) if fj else (0, 0)
    else: st, op = p.get('scales', (22, .5)); o = p['body']; from fishgen import CY; ton = (CY - F.top - F.hump, CY + F.bot)
    if o is not None: l['bas'] = (np.array([a for a, _ in o]), np.stack([rgb(c) for _, c in o])); l['toning'] = ton
    l['fjall'] = dict(st=st, op=op) if op > 0 else None
    if varld in FRI and fj: l['fjall'].update(t=fj[0]['t'], v=fj[0]['v'], farg=[(c, q['op'], q['t'], q['v'], typ) for q in fj for typ in ('prick', 'kant') for c in [q[typ]] if c])
    l['linje'] = None if far.get('linje') is False or not l['fjall'] else (far.get('linje_v', lambda T: -.30 * (1 - np.clip(T, 0, 1)) ** .8 + .02), far.get('linje', .5))


def bossar(varld):
    """-> {bossens bild: (ritningens p, ritfunktion)}. Världarnas bossar står i bossar.py bredvid former.py"""
    if varld == 'norden': arter, _, f, *_ = ladda(varld); return {i: (next(p for p in arter if p['id'] == i), f) for i in ('gadda', 'mal', 'stor')}
    ladda(varld); spec = importlib.util.spec_from_file_location('varldens_bossar', os.path.join(ROT, 'fiskar', 'varldar', varld, 'bossar.py')); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M); return {b: (p, (lambda f: lambda q: f(q)[0])(f)) for b, (p, f) in M.ritningar().items()}


def en(varld, p, f, kamp=False, W=1800):
    """kamp = bossar och sagofiskar, som också är med i kampen i 3D: där är bara själva kroppen helt täckande"""
    I = ladda(varld)[4]; import ljus; q = dict(p); I.__class__.nu = None; s = f(q); sc = I.scen(q, s); sc['p']['kamp'] = kamp; fyll(sc, varld); return ljus.mala(sc, bilder(sc, W), W), sc


def ogat(sc):
    """var ögat är i bilden (0-1), till oga i saga.js, arter.js och bossar.js"""
    x, y, w, h = sc['vy']; o = [l for l in sc['lager'] if l['slag'] == 'oga' and l['r'] > 1]; return [round(float(o[-1]['x'] - x) / w, 3), round(float(o[-1]['y'] - y) / h, 3)] if o else None


def jobb(a):
    varld, i, ut, W, B = a; t = time.time(); import ljus, traceback
    try:
        arter, sagor, f, fs, _ = ladda(varld); p = next((x for x in arter if x['id'] == i), None); kamp = p is None; g = f
        if i.startswith('boss/'): p, g = bossar(varld)[i[5:]]
        elif kamp: p, g = next(x for x in sagor if x['id'] == i), fs
        A, sc = en(varld, p, g, 'boss' if i.startswith('boss/') else 'saga' if kamp else False, W); C = ljus.ner(A, B) if A.shape[1] >= A.shape[0] else ljus.ner(A, round(B * A.shape[1] / A.shape[0]), B); cv2.imwrite(f'{ut}/{i}.png', cv2.cvtColor(C, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_PNG_COMPRESSION, 3]); return i, time.time() - t, None, ogat(sc) if kamp else None
    except Exception: return i, time.time() - t, traceback.format_exc(), None


def main():
    A = [a for a in sys.argv[1:] if not a.startswith('--')]; varld, *vill = A; ut = os.environ.get('FISKUT', f'/tmp/fiskljus/{varld}'); os.makedirs(ut + '/boss', exist_ok=True); arter, sagor, *_ = ladda(varld); W, B = (900, 600) if '--utkast' in sys.argv else (1800, 1200)
    grupper = dict(arter=[p['id'] for p in arter if not p.get('tre')], saga=[p['id'] for p in sagor if not p.get('tre')], boss=['boss/' + b for b in bossar(varld)]); val = [g for g in grupper if '--' + g in sys.argv] or list(grupper); ids = [i for g in val for i in grupper[g] if not vill or i.split('/')[-1] in vill]
    fel = []; ogon = {}
    with ProcessPoolExecutor(min(4, len(ids))) as ex:
        for i, t, e, o in ex.map(jobb, [(varld, i, ut, W, B) for i in ids]):
            if o: ogon[i] = o
            if e: fel.append(i); print('FEL', i, e.strip().splitlines()[-1] if len(ids) > 3 else e)
            elif len(ids) < 12: print(i, f'{t:.1f} s')
    print(len(ids) - len(fel), 'klara', len(fel), 'fel', fel[:20])
    if ogon: f = ut + '/ogon.json'; G = json.load(open(f)) if os.path.exists(f) else {}; json.dump({**G, **ogon}, open(f, 'w'), indent=0); print('oga:', ogon)


if __name__ == '__main__': main()
