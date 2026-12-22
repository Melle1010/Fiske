# Båtens utseende (förslag, inte i spelet)

En provsida där man designar sin båt i 3D. Allt ligger i den här mappen. Ingen fil i `prototyp/` är ändrad, och inget läses från eller sparas i ett riktigt sparat spel.

Titta på `batdesign.mp4` först. Skärmbilderna ligger i `bilder/`.

## Så fungerar det

I Butik, under Båtar, får båten man använder knappen **Ändra utseende**. Den öppnar en helskärm med båten i 3D och fem flikar:

| Flik | Vad man väljer |
| --- | --- |
| Färg | 16 färger. Silver, Guld, Pärlemor och Norrsken låses upp av ovanliga fiskar. |
| Mönster | 9 stycken, bland annat Vågor, Lågor och Hajgap. |
| Flagga | 11 val, från Sverige till Pirat och Guldflagga. |
| Troféer | Pokaler från sjöarna, bossarna, hajkäften och ens tyngsta fisk. Tre får plats. |
| Prylar | 8 stycken, till exempel livboj, blomlåda, fiskmås och ljusslinga. Alla får plats samtidigt. |

- Man vrider båten genom att dra med fingret. Kameran åker själv fram till det man väljer.
- **Slumpa** ger en slumpad båt av det man har låst upp.
- Tar man en fjärde trofé byts den äldsta ut, så det blir aldrig fullt.
- Allt är bara utseende. Inget kostar pengar och inget gör båten bättre eller sämre.
- En låst sak visar vad som krävs och hur långt man har kommit, till exempel "19 av 26" för Storsjöns pokal.
- Med ljusslinga eller lykta blir det kväll i vyn, så att man ser dem lysa.
- Liggande telefon har menyn till höger.

## Prova själv

Starta en webbserver i repots rot (`python3 -m http.server`) och öppna `http://localhost:8000/batdesign/`. Lägg till `?bat=traeka`, `plast`, `alu`, `snabb`, `fiskebat` eller `lyx` för att välja båt. Spelaren på sidan är påhittad (`demo.js`).

## Filerna

| Fil | Vad |
| --- | --- |
| `sortiment.js` | Listorna med färger, mönster, flaggor, troféer och prylar, och vad som låser upp dem. |
| `design.js`, `design.css` | Menyn, kameran och logiken. |
| `bat3d.js` | Bygger båten i 3D. |
| `saker3d.js` | Flaggor, troféer och prylar i 3D. |
| `scen.js` | Vattnet, himlen och ljuset. |
| `butiksknapp.js` | Knappen på båtens kort i butiken. |
| `ytor/` | Båtarnas ytor, gjorda av samma ritningar som spelets båtar. Görs om med `python3 verktyg/rita_ytor.py`. |
| `tre.js` | De delar av three.js som används. Görs om med `verktyg/bygg_tre.sh`, till exempel om en ny `THREE.`-del används. |

## Om det ska in i spelet

1. Ett nytt fält, `S.batstil = { farg, monster, flagga, trofeer, prylar }`. Det måste få saknas, så att gamla sparade spel fungerar som förut, och de nya id:na ska in i `test/sparade-id.json`.
2. Kraven i `sortiment.js` kopplas till det riktiga spelet (indexet, områdena, bossarna och hajen). Det mesta finns redan sparat, men inte att man har mött hajen, så det behöver ett eget fält.
3. `ovanifran()` i `design.js` ger båten sedd rakt uppifrån i samma format som spelets båtbilder. Den bilden kan användas på kartan och i butiken.
4. För att andra spelare ska se båten måste servern skicka vidare stilen. Den är ungefär 200 tecken.
5. I 3D-vyn när man fiskar syns inte utseendet än. Det kräver ändringar i `pov3d.js`.
6. Sjöarnas pokaler ska bytas till spelets egna (`prototyp/pokal3d.js`), som kom in i spelet efter att det här förslaget ritades.

## Känt just nu

- Bara testat i datorns webbläsare, inte på en riktig telefon.
- På kartan är båten liten, så där syns mest färgen.
- Spelet har ingen kväll, så lamporna syns tända bara i designvyn.
