# Bakgrunderna bakom fiskarna

Varje ursprung (Vild, Djuphavs, Inka, Farao …), Galaktisk, sagofiskarna och de största fiskarna i Amazonas, Afrika och Korallhavet har en egen
bakgrund: 34 scener som byggs och fotograferas i Blender (Cycles), i samma stil som bisonen bakom Bisonstor (`varldar/rita_bison.py`). Träden,
buskarna och gräset är samma modeller som i 3D-vyn (`natur/`), och molnen är spelets egna. Spelet behöver bara bilderna i `prototyp/img/bakgrund/`.

| Fil | Vad den gör |
|---|---|
| `verktyg.py` | Det gemensamma: scen, kamera, ljus, material, växter, berg, hav, dis efter avstånd, ljusstrålar, filmton och att spara |
| `rok.c` | Moln, sand, vattenrök och tromben: ljuset följs genom röken. Kompileras av sig självt med gcc |
| `norden.py`, `nordamerika.py`, `amazonas.py`, `afrika.py`, `korallhavet.py` | En funktion per scen |
| `rita.py` | Ritar dem |
| `mini.py` | De små bilderna till hinken och akvariet, och färgerna som syns tills bilden har hämtats |

## Göra om en bild

    pip install bpy numpy pillow scipy scikit-image openexr        (bpy är Blender som pythonpaket, cirka 400 MB)
    python bakgrunder/rita.py af-kunglig snabb       ett utkast på tio till trettio sekunder
    python bakgrunder/rita.py af-kunglig             på riktigt, en till fem minuter
    python bakgrunder/mini.py af-kunglig             ALLTID efteråt

Allt på en gång (`rita.py` utan namn) tar drygt en timme.

## Så hänger det ihop

- `prototyp/fiskbakgrund.js` har en rad per bakgrund (`SCENER`): vilken mapp, färgerna, det som rör sig bakom fisken och det som ligger framför den.
  Nyckeln är css-klassen: Nordens id (`vild`) eller en annan världs egen klass (`af-farao`). Hur det rör sig står i `prototyp/fiskbakgrund.css`.
- `bak.webp` är hela bilden, 1020 × 618. Det som rör sig är egna genomskinliga bilder: maneten, örnen, den rullande busken, dimman, blixtarna, galaxen,
  anakondan, elefanten, valen och vassen längst fram. Bara `transform` och `opacity` får röra sig (`node test/effekter.js` säger till annars).
- Ändras var ett lager ligger i css:en ska `PLATS` i `mini.py` ändras likadant.
- En fisk som är både Elefantstor och till exempel Savannvild får savannens bakgrund med elefanten framför.
- Bilderna till en fisk hämtas när den nappar, och hela världens i lugn och ro sju sekunder efter starten (inte om telefonen sparar data).
- Fisken täcker mitten av bilden. Det som ska synas måste ligga i den övre tredjedelen, längs kanterna eller längst ner. Kronor och hattar hamnar uppe i mitten,
  och lappen "Ny kombination!" uppe till vänster.

Testas med `node test/varianter.js data` (att alla bilder finns) och `node test/varianter.js`. Före och efter för alla: `fore-efter/`.
