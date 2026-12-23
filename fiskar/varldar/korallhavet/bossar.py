"""Bossarnas ritningar på nivå 1. Bilderna görs av fiskar/verktyg/ljus/rita.py korallhavet --boss, som också räknar ut var ögat hamnar (oga i bossar.js).
Bilderna -2 och -3 tas av modellen i spelet, se boss/bilder.cjs."""
import former
from arter import ARTER
from omg8 import djupmarulk
BOSSAR = dict(ko_havsjatten='ko_valhaj', ko_spjutkungen='ko_blamarlin', ko_revkungen='ko_jattetrevally', ko_lyktjatten='ko_djupmarulk')
# Den svarta marulken är brun som boss: i kampen läggs elden ovanpå fiskens egen färg, och på en svart fisk syns varken ögat eller gapet
ANNAT = dict(ko_lyktjatten=djupmarulk(('#44302c', '#94705f', '#dcbca4'), ('#6a4a40', '#b8957f'), .027, inne=('#0c0406', '#3a1218')))


def ritningar(): return {boss: ({**next(a for a in ARTER if a['id'] == art), **ANNAT.get(boss, {}), 'saga': True}, former.rita) for boss, art in BOSSAR.items()}
