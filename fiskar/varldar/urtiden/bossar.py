"""Bossarnas bilder på nivå 1. Megalodon och Dunkleosteus målas som arterna (fiskar/verktyg/ljus/rita.py urtiden --boss), de andra byggs i 3D (fiskar/verktyg/djur3d/rita.py).
Bilderna -2 och -3 tas av modellen i spelet, se boss/bilder.cjs."""
import former, lista      # arter.py ska vara laddad först, den fyller lista.ALLA
MALADE = dict(ur_urhajen='ur_megalodon', ur_pansarkungen='ur_dunkleosteus')
TRE = dict(ur_flodkungen='ur_spinosaurus', ur_djupskracken='ur_liopleurodon', ur_kritakungen='ur_mosasaurus')
BOSSAR = {**MALADE, **TRE}
_art = lambda i: next(a for a in lista.ALLA if a['id'] == i)
BOSSAR3D = [dict(id='boss/' + b, tre=(_art(a)['tre'][0], {**_art(a)['tre'][1], 'saga': True})) for b, a in TRE.items()]


def ritningar(): return {b: ({**_art(a), 'saga': True, 'rita': former.rita}, former.rita) for b, a in MALADE.items()}
