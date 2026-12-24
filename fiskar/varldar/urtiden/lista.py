"""Hjälp till omg*.py: A(...) lägger till en art. Allt om arten står på samma rad: id, namn, latin, minsta och största vikt (kg), när den nappar (n natt, s skymning, d dag),
områden och sällsynthet där (v o s m l), och hur den ser ut: en form ur familjer.py, eller tre('form', ...) för djur som byggs i 3D (../../verktyg/djur3d)."""
KORT = dict(orm='ormbunkssjon', kot='kottepalmsviken', kol='koltrasket', lan='langhalsfloden', fly='flygodlelagunen', rod='rodaklyftan', kal='kalklagunen', spi='spinosaurusfloden', tyr='tyrannosjon', tri='trilobitrevet',
            per='saltoknen', ich='fiskodlebukten', vul='vulkanhavet', pan='pansarhavet', kri='kritahavet', meg='megalodonhavet', kra='meteorkratern')
OMRADEN = list(KORT.values()); TID = dict(n='natt', s='skymning', d='dag'); ALLA = []


def A(i, namn, latin, lo, hi, tid, omr, look, vatten='salt'):
    look = dict(look); pa = look.pop('pa', None)
    if pa: look['lager'] = list(look.get('lager', [])) + list(pa)
    o = {KORT[a]: r for a, r in (x.split(':') for x in omr.split())}
    ALLA.append({**look, 'id': 'ur_' + i, 'namn': namn, 'latin': latin, 'min': lo, 'max': hi, 'tid': TID[tid], 'omr': o, 'r': min(o.values(), key='vosml'.index), 'vatten': vatten})


def tre(form, **kw): return dict(tre=(form, kw))
