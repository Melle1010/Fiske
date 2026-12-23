"""Nordamerikas 156 arter och tio sagofiskar, i den ordning man möter dem. Ritas med: python3 fiskar/varldar/rita.py nordamerika
    familjer.py    A() och familjerna (solabborrar, malar, laxar ...)        former.py    ritfunktionerna som fishgen inte har
    soten.py       Lönnsjön, Bäverdammen, Stora sjöarna, Fallen och Klippiga bergen        floden.py    Laxfloden, Mississippi och Träsket        kusten.py    Floridakusten och Golfen
    sagofiskar.py  de tio sagofiskarna"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from familjer import ARTER, OMRADEN
import soten, floden, kusten
from sagofiskar import SAGA
