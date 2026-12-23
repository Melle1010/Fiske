"""Korallhavets fiskar för ../rita.py. Namn, vikter, områden och tider står i tabell.py, utseendet i omg1.py till omg8.py (i samma ordning) och sagofiskarna i sagor.py."""
import os, sys; sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib, former
from tabell import OMRADEN, tabell
FORM = {}
for n in range(1, 9):
    if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'omg{n}.py')): FORM.update(importlib.import_module(f'omg{n}').F)
ARTER = [{'rita': former.rita, **p, **FORM[p['id']]} for p in tabell() if p['id'] in FORM]
SAGA = importlib.import_module('sagor').SAGA if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sagor.py')) else []
