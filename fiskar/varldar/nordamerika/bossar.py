"""Bossarnas ritningar på nivå 1. Bilderna görs av fiskar/verktyg/ljus/rita.py nordamerika --boss, som också räknar ut var ögat är (oga i bossar.js).
Bilderna -2 och -3 tas av modellen i spelet, se boss/bilder.cjs."""
from former import form
from familjer import ARTER
import soten, floden, kusten
BOSSAR = dict(na_vitajatten='na_vitstor', na_jattemaskan='na_maskalung', na_alligatorjatten='na_alligatorgadda', na_jatteharven='na_goliatgrouper')


def ritningar(): return {boss: (dict(next(a for a in ARTER if a['id'] == art)), form) for boss, art in BOSSAR.items()}
