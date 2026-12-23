"""Bossarnas ritningar på nivå 1, samma som arternas. Bilderna görs av fiskar/verktyg/ljus/rita.py afrika --boss, 1200 breda, för bossen är stor på skärmen.
Nivå 2 och 3 (-2 och -3) tas av modellen i spelet, se boss/bilder.cjs."""
from former import rita_boss
from sotvatten import F

BOSSAR = dict(af_jattenilabborre='nilabborre', af_isgoliaten='goliattigerfisk', af_askmalen='elektriskmal', af_urvundun='vundu')      # bossens id: arten


def ritningar(): return {b: ({**F[art], 'id': 'af_' + art}, rita_boss) for b, art in BOSSAR.items()}
