"""Urtidens tio sagofiskar. De byggs i 3D av fiskar/verktyg/djur3d/sagodjur.py (en funktion var), inte med ritmotorn som de andra världarnas."""
# (id, namn, latin, minsta och största vikt, längd i meter i 3D-vyn, bredd mot höjden, funktionen i sagodjur.py)
LISTA = [
    ('ur_tyrannofisken', 'Tyrannofisken', 'Tyrannopiscis rex', 3000, 7000, 5.8, .68, 'tyrannofisken'),
    ('ur_trehornsfisken', 'Trehornsfisken', 'Triceratopiscis horridus', 2000, 5000, 5.4, .66, 'trehornsfisken'),
    ('ur_stegofisken', 'Taggryggen', 'Stegopiscis armatus', 1500, 4000, 5.4, .64, 'stegofisken'),
    ('ur_mammutfisken', 'Mammutfisken', 'Mammuthopiscis primigenius', 4000, 9000, 5.2, .72, 'mammutfisken'),
    ('ur_barnstensfisken', 'Bärnstensfisken', 'Succinopiscis lucens', 300, 700, 4.6, .56, 'barnstensfisken'),
    ('ur_fossilkungen', 'Fossilkungen', 'Rex petrificatus', 900, 2200, 5.4, .58, 'fossilkungen'),
    ('ur_ammonitdrottningen', 'Ammonitdrottningen', 'Regina ammonis', 500, 1300, 4.2, .5, 'ammonitdrottningen'),
    ('ur_magmaodlan', 'Magmaödlan', 'Pliosaurus magmaticus', 5000, 12000, 6.4, .8, 'magmaodlan'),
    ('ur_tidsalen', 'Tidsålen', 'Anguilla aeonum', 400, 1000, 6, .8, 'tidsalen'),
    ('ur_meteorfisken', 'Meteorfisken', 'Piscis cretaceus ultimus', 6000, 15000, 5.6, .68, 'meteorfisken'),
]
SAGA = [dict(id=i, namn=n, latin=la, min=a, max=c, langd=l, tjock=t, oga=[.85, .5], tre=(f, {})) for i, n, la, a, c, l, t, f in LISTA]
