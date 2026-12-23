# Korallhavets fiskar

280 arter, tio sagofiskar och fyra bossar. Alla bilder är ritade av koden här, i samma stil som Nordens.

| Fil | Vad |
|---|---|
| `arter.py` | Det `rita.py` läser: ARTER, SAGA och OMRADEN |
| `tabell.py` | Alla arter i indexets ordning: namn, latin, vikter, tid, områden och sällsynthet. Ändra här om det inte gäller utseendet |
| `omg1.py`–`omg8.py` | Hur arterna ser ut, två områden i varje fil (vilka står överst i filen) |
| `sagor.py` | De tio sagofiskarna, med vikt, längd och ögats plats |
| `bossar.py` | Bossarnas bilder på nivå 1, och var ögat är |
| `familjer.py` | Familjerna (frökenfiskar, läppfiskar, hajar, muränor, marulkar ...) som arterna utgår från |
| `former.py` | Ritmotorn: kroppsformer (rak, slingrande eller fri kontur), fenor, mönster och lysande organ |
| `kolla.py` | Räknar arterna: fiskekorten, sällsyntheten, tiderna och krockar med de andra världarnas listor |
| `prova.py` | Ritar några arter stort på en bild, för att titta medan man ändrar |

## Rita om

    python3 fiskar/varldar/rita.py korallhavet                  allt, och prototyp/varldar/korallhavet/arter.js
    python3 fiskar/varldar/rita.py korallhavet ko_valhaj        bara en art
    python3 fiskar/varldar/rita.py korallhavet --bara-js        bara arter.js (vikter, områden, namn)
    python3 fiskar/varldar/rita.py korallhavet --ark            kontaktkartor av det som är ritat
    python3 fiskar/varldar/korallhavet/bossar.py                bossarnas bilder, när en av de fyra arterna är omritad
    python3 fiskar/varldar/korallhavet/kolla.py                 när något i tabell.py är ändrat
    node test/varldar.js data korallhavet                       kontrollen

    B=420 K=4 python3 fiskar/varldar/korallhavet/prova.py 5 batfisk drakfisk      prov på omgång 5 (eller "sagor"), hamnar i /tmp/fiskar-korallhavet/prova.jpg

De stora bilderna hamnar i `/tmp/fiskar-korallhavet` (eller `$FISKUT`), inte i repot.

## Bra att veta
- **Fiskekorten:** antalet olika arter (utan `m` och `l`) i de områden man har öppnat ska vara minst en och en halv gång det som nästa kort kräver. Vid Blå hålet, Öppna havet och Djuphavsbranten går det precis jämnt upp, så kör `kolla.py` om du ändrar sällsyntheten eller tar bort en art. `test/varldar.js` kontrollerar inte det här.
- **Kampen i 3D** gör en rund kropp av det som är helt täckande i bilden och tunna fenor av resten. Därför är allt utom kroppen lite genomskinligt på sagofiskarna och bossarna (`saga: True` i `former.py`).
- **`oga`** (sagofiskarna och bossarna) är ögats plats i den färdiga bilden. Ändras formen på en fisk måste den räknas om: `sagor.py` och `bossar.py` skriver ut den när de körs. Sagofiskarnas står i LISTA i `sagor.py`, bossarnas i `prototyp/varldar/korallhavet/bossar.js`.
- **Lyktjätten** är brun fast arten är svart (`ANNAT` i `bossar.py`): i kampen läggs elden ovanpå fiskens egen färg, och på en svart fisk syns varken ögat eller gapet.
- Bossarnas bilder på nivå 2 och 3 tas av modellen i spelet (`boss/bilder.cjs`).
- Mönstret `fjall` fungerar inte på fiskar med fri kontur (`Blad`). Använd `rutor` eller `prickar` där.
