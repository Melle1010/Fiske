# Naturen i 3D-vyn

Här görs bilderna i `prototyp/img/natur/`. Spelet behöver inget härifrån, bara bilderna och `prototyp/naturatlas.js`.

Träden växer fram ur regler i `trad.py` (stam, grenar, kvistar, blad och barr), och fotograferas i Blender (Cycles) av `rita_natur.py`. Varje sak
fotograferas från sidan med solen från vänster, höger, ovanifrån, framifrån och bakifrån, och en gång med bara himlens ljus. Alla sex sparas var för
sig i samma fil. I spelet blandas de efter var solen står, så att samma bild fungerar mitt på dagen, i solnedgången och i månsken.

## Göra om bilderna

    pip install bpy numpy pillow scipy openexr        (bpy är Blender som pythonpaket, cirka 400 MB)
    python rita_natur.py ut                 alla träd, buskar, vass, gräs och stenar (en halvtimme). Lägg till  prov  för små och snabba
    python rita_natur.py ut gran1 vass2     bara några av dem
    python atlas.py ut 2048 vanlig          sätter ihop dem till bilderna för vanlig grafik
    python atlas.py ut 4096 film            och för filmgrafiken
    python mark.py ut                       marken uppifrån: gräs, skogsmark, strandgrus och berg (går att lägga kant i kant)
    python markbilder.py ut
    gcc -O3 -march=native -fopenmp moln.c -o moln -lm && ./moln 4096 1024 moln.raw && python himmel.py moln.raw 4096 1024
    python vagor.py                         vattnets vågor

## Ett nytt träd eller en ny växt

1. Skriv en rad i `SAKER` i `rita_natur.py` (namn, höjd, bredd, och funktionen som bygger den) och rita den.
2. Kör `atlas.py` för båda lägena.
3. Bestäm var den växer i `kandidater` i `prototyp/natur.js`.
4. `node test/natur.js`.

Bilderna i vanligt läge får tillsammans vara högst 1,7 MB (provet säger till), för de hämtas av alla.
