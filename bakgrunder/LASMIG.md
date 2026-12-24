# Bakgrunderna bakom fiskarna

Varje ursprung (Vild, Djuphavs, Inka, Farao …), Galaktisk, sagofiskarna och de största fiskarna i Amazonas, Afrika, Korallhavet och Urtiden har en egen
bakgrund: 40 scener som byggs och fotograferas i Blender (Cycles), i samma stil som bisonen bakom Bisonstor (`varldar/rita_bison.py`). Träden,
buskarna och gräset är samma modeller som i 3D-vyn (`natur/`), och molnen är spelets egna. Spelet behöver bara bilderna i `prototyp/img/bakgrund/`.

| Fil | Vad den gör |
|---|---|
| `verktyg.py` | Det gemensamma: scen, kamera, ljus, material, växter, berg, hav, dis efter avstånd, ljusstrålar, filmton och att spara |
| `rok.c` | Moln, sand, vattenrök och tromben: ljuset följs genom röken. Kompileras av sig självt med gcc |
| `norden.py`, `nordamerika.py`, `amazonas.py`, `afrika.py`, `korallhavet.py`, `urtiden.py` | En funktion per scen |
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

# Kortens yta i Hinken, i Akvariet och när man fångar en fisk

Kortet runt fisken (bakom namnet, priset och knapparna) är gjort av ett riktigt material som hör ihop med bilden bakom fisken: 36 stycken, ett per
ursprung och ett för sagofiskarna. Materialet byggs som en yta med höjder, färger och glans och fotograferas rakt uppifrån i Blender, i ljuset från
samma scen.

| Fil | Vad den gör |
|---|---|
| `kortverktyg.py` | Det gemensamma: brus, celler, linjer, droppar, plankor, fotot (`foto`), och `lagom` som gör ytan så jämn att texten går att läsa |
| `kort_norden.py`, `kort_varldar.py` | En funktion per material |
| `kort.py` | Ritar dem |

    python bakgrunder/kort.py uraldrig snabb       ett utkast på några sekunder
    python bakgrunder/kort.py uraldrig             på riktigt, några minuter (alla tar ungefär tre kvart om fyra ritas samtidigt)
    python bakgrunder/kort.py uraldrig stor lang   bara de formaten

- Varje material blir fyra bilder i `prototyp/img/kort/`: `<klass>-hog.webp` till Akvariets stående kort, `-bred.webp` till Hinkens liggande, `-stor.webp` till fångstkortet och
  `-lang.webp` till fångstkortet på en telefon som ligger ner. De två sista är större, med fler droppar, tecken och lavar i stället för uppförstorade.
- Fångstkortet får materialet av `kortKlass` i `app.js` (samma klasser som de andra korten) och bilderna av `yta` i `fiskbakgrund.js`. Hur sällsynt fisken är syns i bandet, kanten och
  skenet runt kortet. Bilden ligger i `.kbotten > b`, som är så hög som kortet blir med knapparna på plats (`--kh`), så att den står still när kortet växer.
- `prototyp/kortyta.css` lägger dem på korten. `kort.py` skriver själv in reservfärgerna (`--farg`) som syns tills bilden har hämtats.
- Färgerna på text, kant och skugga står kvar i `fiskkort.css`, `saga.css` och världarnas `stil.css` (`--txt`, `--ring`, `--bgk`). Byter man material ska de passa det nya.
- `@material(namn, ljus, sprid, ...)`: `ljus` är hur ljust kortet är upptill och nertill, `sprid` hur stora skillnaderna får vara. Är texten svår att läsa: sänk `sprid`.
- Ytan är en enda stillastående bild i kortets eget lager. Rörelser på kortet kostar grafikminne (`node test/kortlager.js`), så det finns inga.
- En ny variant behöver ett material och två rader i `kortyta.css`, annars faller `node test/varianter.js data`.

Före och efter: `kort-fore-efter/`.
