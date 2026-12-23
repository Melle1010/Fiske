# Afrikas fiskar

240 arter, tio sagofiskar och fyra bossar. Allt ritas med kod, inga bilder är hämtade.

| Fil | Vad |
|---|---|
| `arter.py` | listan: namn, latin, vikt, områden med sällsynthet och när den nappar. `rita.py` läser den |
| `ciklider.py`, `sotvatten.py`, `havet.py` | hur varje art ser ut (`F = {id utan af_: ritfält}`) |
| `mallar.py` | grundformerna som arterna utgår från (ciklid, pipmal, tigerfisk, labeo ...) |
| `former.py` | ritmotorn: bygger på `fiskar/verktyg/fishgen.py` med fler mönster, fenor, rockor, hajar och sjöhästen. Fälten står i kommentarerna |
| `saga.py` | de tio sagofiskarna |
| `boss.py` | bossarnas bilder på nivå 1, ur arternas ritningar |

Rita om, från repots rot:

    python3 fiskar/varldar/rita.py afrika                    allt, och skriver arter.js (tar några minuter)
    python3 fiskar/varldar/rita.py afrika af_nilabborre      en art
    python3 fiskar/varldar/rita.py afrika --bara-js          bara arter.js, efter en ändring i listan
    python3 fiskar/varldar/afrika/boss.py                    bossarna. Kör den också när en bossart har ritats om
    node test/varldar.js data afrika                         kontrollen

Bra att veta:

- Ett id får aldrig bytas när världen är ute, det ligger i sparade spel. Att ta bort eller byta namn på en rad i listan är samma sak.
- Korten till nästa område kräver ett antal arter. Gör man vanliga, ovanliga eller sällsynta arter ovanligare före Godahoppsudden räcker det inte till: Victoriafallen, Kongofloden och Zanzibar har nästan inget att ta av.
- 3D-kroppen i kampen (`byggKropp` i boss.js) är det i bilden som är helt tätt. Därför görs allt utom kroppen en aning genomskinligt på sagofiskarna och bossarna (`kroppmask` i former.py). Annars blir fenor och horn en del av kroppen.
- `oga` i `saga.py` och `prototyp/varldar/afrika/bossar.js` är ögats plats i den färdiga bilden (0-1). Ändras bildens form eller marginal ska den mätas om.
- Fiskens lodräta plats räknas från ryggen (v = -1) till buken (v = 1), och längden från nosen (t = 0) till stjärtroten (t = 1).
