# Nordamerikas fiskar

156 arter, tio sagofiskar och fyra bossar. Alla bilder är ritade av koden här, i samma stil som Nordens (`fiskar/verktyg/fishgen.py`).

| Fil | Vad |
|---|---|
| `arter.py` | Det `rita.py` läser: ARTER, SAGA och OMRADEN |
| `soten.py` | Lönnsjön, Bäverdammen, Stora sjöarna, Fallen och Klippiga bergen |
| `floden.py` | Laxfloden, Mississippi och Träsket |
| `kusten.py` | Floridakusten och Golfen |
| `sagofiskar.py` | De tio sagofiskarna |
| `familjer.py` | `A(...)`, som en art beskrivs med, och familjerna (solabborrar, malar, laxar ...) som arterna utgår från |
| `former.py` | Kroppsformer, mönster och delar som `fishgen` saknar. Rockorna och sjöhästen har egna funktioner längst ner |
| `bossar.py` | Bossarnas bilder på nivå 1, och var ögat är |

En art är en rad: id (utan `na_`), namn, latin, vatten, minsta och största vikt i kilo, när den nappar, områden (`'M:v T:o'` = vanlig i Mississippi, ovanlig i Träsket, bokstäverna står i `KOD` i `familjer.py`) och hur den ser ut.

## Rita om

    python3 fiskar/varldar/rita.py nordamerika                  allt, och prototyp/varldar/nordamerika/arter.js
    python3 fiskar/varldar/rita.py nordamerika na_vitstor       bara en art
    python3 fiskar/varldar/rita.py nordamerika --bara-js        bara arter.js (vikter, områden, namn)
    python3 fiskar/varldar/rita.py nordamerika --ark            kontaktkartor av det som är ritat
    python3 fiskar/varldar/nordamerika/bossar.py                bossarnas bilder, när en av de fyra arterna är omritad
    node test/varldar.js data nordamerika                       kontrollen

De stora bilderna hamnar i `/tmp/fiskar-nordamerika` (eller `$FISKUT`), inte i repot. `bossar.py` behöver dem.

## Bra att veta
- **Fiskekorten:** antalet olika arter (utan `m` och `l`) i de områden man har öppnat ska vara minst en och en halv gång det som nästa kort kräver. I Träsket och Floridakusten går det precis jämnt upp, så ta inte bort eller gör om någon `v`, `o` eller `s` där. `test/varldar.js` kontrollerar inte det här.
- **Kampen i 3D** gör en rund kropp av det som är helt täckande i bilden och tunna fenor av resten. Därför är allt utom kroppen lite genomskinligt: `saga()` i `sagofiskar.py` gör det av sig själv, och för arterna gör `former.py` det.
- **`oga`** (sagofiskarna och bossarna) är ögats plats i den färdiga bilden. Ändras formen på en fisk måste den räknas om. `bossar.py` skriver ut bossarnas.
- Bossarnas bilder på nivå 2 och 3 tas av modellen i spelet (`boss/bilder.cjs`).
