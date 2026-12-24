"""Urtidens arter för ../rita.py. Varje art står på en rad i omg1.py till omg6.py (i samma ordning som i indexet), sagofiskarna i sagor.py.
De som inte är fiskar (ammoniter, trilobiter, fisködlor ...) har tre=('form', mått): de byggs i 3D av fiskar/verktyg/djur3d.py i stället för att målas."""
import importlib, os, sys; sys.dont_write_bytecode = True
HAR = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HAR)
import former, lista
from lista import OMRADEN
finns = lambda f: os.path.exists(os.path.join(HAR, f + '.py'))
for n in range(1, 9):
    if finns(f'omg{n}'): importlib.import_module(f'omg{n}')
ARTER = [{'rita': former.rita, **p} for p in lista.ALLA]
SAGA = importlib.import_module('sagor').SAGA if finns('sagor') else []
