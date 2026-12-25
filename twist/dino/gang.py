"""Hur dinosaurierna rör sig: går, står och ser sig om, dricker, och ett läte. Varje rörelse är ett antal lägen av skelettet som spelet glider mellan.

d.gang i arter.py säger hur just den arten gör:
  steg = hur långt den kommer på ett steg med båda benen (meter), kvar = hur stor del av steget foten står på marken, lyft = hur högt foten lyfts, fas = när i steget varje fot sätts ner,
  gung, vagg = hur mycket kroppen guppar och vaggar (meter), vrid = hur mycket höften svänger (grader), svans = hur mycket svansen svänger (grader per led), hals = lederna i halsen
  drick, lat = lederna när huvudet är nere vid vattnet och när den ryter: {namn: (rulla, nicka, gira)}, 'hoft' (x, y, z) i meter och 'luta' i grader"""
from form import *
from skelett import fot
LAGEN = dict(ga=24, sta=24, drick=7, lat=20)
cos, sin, PI = np.cos, np.sin, np.pi


def _kedja(d): return [n for n, _ in d.skelett.fram[1:]], [n for n, _ in d.skelett.bak[:-1]]


def ga(d, f):
    g = d.gang; w = 2 * PI * f; m = w - PI * g['kvar']; rygg, svans = _kedja(d); hals = [n for n in rygg if n.startswith('hals')]; y = -g['vrid'] * cos(w); L = {}
    for i, n in enumerate(svans): L[n] = (0, g['svans'] * .22 * cos(2 * w - 1 - i * .7), g['svans'] * (.55 + .18 * i) * cos(w - 1.0 - i * .62))
    L['rygg'] = (0, g.get('nick', .6) * cos(2 * m + .6), -y * .55); L['brost'] = (0, -g.get('nick', .6) * cos(2 * m + .6), -y * .95)
    for i, n in enumerate(hals): L[n] = (0, g.get('halsnick', 1.2) * cos(2 * m - .7 - i * .5) + g.get('halsluta', 0), g.get('halsgir', 1.) * cos(w - .8 - i * .5))
    L['huvud'] = (0, -g.get('halsnick', 1.2) * len(hals) * .8 * cos(2 * m - 1.2) - g.get('halsluta', 0) * len(hals) * .9, -g.get('halsgir', 1.) * len(hals) * .5 * cos(w - 1.4)); L['kake'] = (0, g.get('kake', 1.5) * (1 + cos(2 * m)), 0)
    F = {k: fot(f - q, g['steg'], g['kvar'], g['lyft'] * (g.get('framlyft', 1) if k[0] == 'fram' else 1), g.get('hal', 35) * (g.get('framhal', 1) if k[0] == 'fram' else 1), g.get('fram', {}).get(k[0], 0), g.get('ta', 28)) for k, q in g['fas'].items()}
    if 'arm' in g: L.update({})
    return d.skelett.stall((0, g['vagg'] * cos(m), g['gung'] * cos(2 * m) - g.get('sank', .05)), (g.get('rulla', 1.5) * -cos(m), 0, y), L, F)


def sta(d, u):
    """andas, flyttar tyngden, svänger på svansen och ser sig om åt båda hållen. Börjar och slutar i samma läge"""
    g = d.gang; w = 2 * PI * u; rygg, svans = _kedja(d); hals = [n for n in rygg if n.startswith('hals')]; b = lambda a, c: float(trappa(a, a + .10, u) * (1 - trappa(c - .10, c, u))); t = b(.10, .42) - .8 * b(.55, .86); L = {}; a = sin(w * 3)
    for i, n in enumerate(svans): L[n] = (0, .5 * sin(w - i * .5), g['svans'] * (.5 + .22 * i) * sin(w * 2 - i * .55))
    L['brost'] = (0, -.35 * a, t * 1.5)
    for n in hals: L[n] = (0, .5 * a - g.get('blick', 0) * b(.30, .70), t * g.get('se', 26) * .6 / max(1, len(hals)))
    L['huvud'] = (t * 3, .5 * a + g.get('blick', 0) * len(hals) * b(.30, .70), t * g.get('se', 26) * .5); L['kake'] = (0, 1.2 + 1.2 * a, 0); return d.skelett.stall((0, .03 * g.get('stor', 1) * sin(w), .012 * a - g.get('sank', .05) * .4), (.5 * sin(w), 0, 0), L, {})


def _lage(d, namn, k, extra=None):
    q = d.gang[namn]; L = {n: tuple(k * A(v)) for n, v in q.items() if n not in ('hoft', 'luta', 'fot')}
    for n, v in (extra or {}).items(): L[n] = tuple(A(L.get(n, (0, 0, 0))) + v)
    f = {p: tuple(k * A(v)) for p, v in q.get('fot', {}).items()}; return d.skelett.stall(tuple(k * A(q.get('hoft', (0, 0, 0))) - (0, 0, d.gang.get('sank', .05) * .4)), (0, k * q.get('luta', 0), 0), L, f)


def drick(d, n): return _lage(d, 'drick', float(n))
def lat(d, u):
    """ryter eller skakar på sig: laddar, tar i och skakar på huvudet, och går tillbaka"""
    k = float(trappa(0, .30, u) * (1 - trappa(.72, 1, u))); s = float(trappa(.28, .40, u) * (1 - trappa(.60, .74, u))); w = u * 2 * PI * d.gang.get('skak', 6); e = {n: (0, 0, d.gang.get('skaka', 2.2) * s * sin(w - i * .5)) for i, (n, _) in enumerate(d.skelett.fram[3:])}; e['kake'] = (0, 2.5 * s * sin(w * 2), 0)
    for i, n in enumerate(_kedja(d)[1]): e[n] = (0, 0, 3 * k * sin(w * .5 - i * .6))
    return _lage(d, 'lat', k, e)


def alla(d):
    """{namn: lägen x ben x 3 x 4}"""
    ut = {}
    for n, k in LAGEN.items(): f = dict(ga=ga, sta=sta, drick=drick, lat=lat)[n]; ut[n] = np.stack([f(d, i / (k if n in ('ga', 'sta') else k - 1))[:, :3] for i in range(k)])
    return ut
