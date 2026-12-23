"""Räknar arterna: python3 kolla.py. Kontrollerar fiskekorten, sällsyntheten, tiderna och de andra världarnas listor (varldar/LASMIG.md)."""
import collections, glob, os
from tabell import OMRADEN, tabell
T = tabell(); C = collections.Counter
KRAV = [0, 5, 10, 17, 25, 34, 44, 55, 67, 80, 94, 108, 122, 136, 150, 165]
print(len(T), 'arter', {r: f'{n} ({n/len(T):.0%})' for r, n in C(p['r'] for p in T).items()}, dict(C(p['tid'] for p in T)))
for f in ('id', 'namn', 'latin'): d = [x for x, n in C(p[f].lower() for p in T).items() if n > 1]; assert not d, d
print('för långa namn:', [p['namn'] for p in T if len(p['namn']) > 26])
nas = set()
for i, o in enumerate(OMRADEN):
    A = [p for p in T if o in p['omr']]; nas |= {p['id'] for p in A if p['omr'][o] in 'vos'}; n = KRAV[i + 1] if i + 1 < len(KRAV) else 0
    print(f"{o:16} {len(A):3} arter  {dict(C(p['omr'][o] for p in A))}  bara här {sum(len(p['omr']) == 1 for p in A)}  tid {dict(C(p['tid'] for p in A))}  nåbara {len(nas)} {'krav ' + str(n) + f' = {len(nas)/n:.2f}' if n else ''}{'  FÖR FÅ' if n and len(nas) < 1.5 * n else ''}")
egna = {p['latin'].lower() for p in T}
for f in glob.glob('/home/user/varldar-delat/arter-*.txt'):
    if 'korallhavet' not in f: print(os.path.basename(f), 'krockar:', [l.strip() for l in open(f) if l.strip().lower() in egna])
