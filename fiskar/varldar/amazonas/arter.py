"""Amazonas: 200 arter och tio sagofiskar. Fakta om arterna (namn, vikt, områden, tid) står i fakta.txt, hur de ser ut i bilder1.py, bilder2.py och bilder3.py
(med formerna i former.py och familjerna i familjer.py), och sagofiskarna i sagor.py. Ordningen i fakta.txt är ordningen i indexet."""
import os, sys
HAR = os.path.dirname(os.path.abspath(__file__))
if HAR not in sys.path: sys.path.append(HAR)
import former
from familjer import BILD
import bilder1, bilder2, bilder3
from sagor import SAGA

KORT = dict(fb='flodbyn', ll='lillalagunen', sf='svartafloden', nr='nackrossjon', sk='skogen', vf='vitafloden', ps='pirayasjon', fo='forsarna', an='andersjon', fm='flodmotet', de='deltat', at='atlantkusten')
OMRADEN, TID = list(KORT.values()), dict(n='natt', s='skymning', d='dag')


def las():
    ut = []
    for rad in open(os.path.join(HAR, 'fakta.txt'), encoding='utf8'):
        if rad.startswith('#') or not rad.strip(): continue
        i, namn, latin, vatten, lag, hog, omr, tid = [x.strip() for x in rad.split('|')]; omr = {KORT[o]: s for o, s in (x.split(':') for x in omr.split())}
        p = dict(BILD.get(i, {})); p.update(id='am_' + i, namn=namn, latin=latin, vatten=vatten, min=float(lag), max=float(hog), omr=omr, tid=TID[tid], r=min(omr.values(), key='vosml'.index))
        p.setdefault('rita', former.rita); ut.append(p)
    return ut


ARTER = las()
