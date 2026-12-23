# Naturen i 3D-vyn och på kartan

Här görs bilderna i `prototyp/img/natur/`. Spelet behöver inget härifrån, bara bilderna, `prototyp/naturatlas.js` och `prototyp/kartatlas.js`.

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

## Kartans bilder

Kartan (båtvyn) har egna bilder av samma träd, fotograferade rakt uppifrån. Marken går att lägga kant i kant.

    python uppifran.py ut                   alla träd, buskar, vass och stenar uppifrån
    python uppifran_atlas.py ut             sätter ihop dem till karta-farg, -ljus1, -ljus2 och -tack, och skriver prototyp/kartatlas.js
    python kartmark.py                      marken: gräs, berg, stenstrand och bergets lutning

## De andra världarna

Varje värld har egna växter i `varldar.py` (`SAKER` och `UPPIFRAN`), byggda med delarna i `vaxtlara.py` (palmer, akacior, baobab, mangrove, jättenäckrosor, lavaklippor ...). Samma skript gör bilderna, med världens namn efter:

    python rita_natur.py ut-afrika varld=afrika             från sidan, och  python uppifran.py upp-afrika varld=afrika  uppifrån
    python atlas.py ut-afrika 2048 vanlig varld=afrika      och  python atlas.py ut-afrika 4096 film varld=afrika
    python uppifran_atlas.py upp-afrika varld=afrika        sist, för den använder trädens form från sidan till skuggorna

De blir `prototyp/img/varldar/<id>/natur/` och `prototyp/varldar/<id>/naturatlas.js`. Marken, himlen, molnen och vågorna är samma bilder som i Norden, med världens färger.
Ritar man om bara några saker ska de hamna i samma mapp som de andra. Var allt växer, och färgerna, står i `prototyp/varldar/<id>/natur.js` (fälten: `varldar/LASMIG.md`).

## Ett nytt träd eller en ny växt

1. Skriv en rad i `SAKER` i `rita_natur.py` (namn, höjd, bredd, och funktionen som bygger den) och rita den.
2. Kör `atlas.py` för båda lägena.
3. Bestäm var den växer i `kandidater` i `prototyp/natur.js`. Är det ett träd: i `prototyp/vaxter.js`, för de är desamma på kartan, och fotografera det uppifrån också.
4. `node test/natur.js` och `node test/karta.js`.

Bilderna i vanligt läge får tillsammans vara högst 1,7 MB (provet säger till), för de hämtas av alla.
