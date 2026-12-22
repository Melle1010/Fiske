# Båtens utseende

I Butik, under Båtar, får båten man använder knappen **Ändra utseende**. Den öppnar en helskärm med båten i 3D och fem flikar. `batdesign.mp4` är filmen från förslaget, och `bilder/` har skärmbilder. Själva spelet ligger i `prototyp/`.

| Flik | Vad man väljer |
| --- | --- |
| Färg | 16 färger. Silver, Guld, Pärlemor och Norrsken låses upp av ovanliga fiskar. |
| Mönster | 9 stycken, bland annat Vågor, Lågor och Hajgap. |
| Flagga | 11 val, från Sverige till Pirat och Guldflagga. |
| Troféer | Pokaler från sjöarna, bossarna, hajkäften och ens tyngsta fisk. Tre får plats. |
| Prylar | 8 stycken, till exempel livboj, blomlåda, fiskmås och ljusslinga. Alla får plats samtidigt. |

- Allt är bara utseende. Inget kostar pengar och inget gör båten bättre eller sämre. Köper man en ny båt följer utseendet med.
- Man vrider båten genom att dra med fingret. **Slumpa** ger en slumpad båt av det man har låst upp. Tar man en fjärde trofé byts den äldsta ut.
- En låst sak visar vad som krävs och hur långt man har kommit. Det man har låst upp en gång har man alltid kvar.
- Utseendet syns i butiken, på kartan och i 3D-vyn när man fiskar, och andra spelare ser det. Lyktan och ljusslingan lyser på natten (`DYGN.morker` i `prototyp/dygn.js`).

## Filerna i `prototyp/`

| Fil | Vad |
| --- | --- |
| `batstil.js` | Listorna, vad som låser upp vad, sparningen och bilderna av båtarna till kartan. Utseendet som text (`kod`), som skickas till servern. |
| `batvy.js`, `batstil.css` | Vyn där man ändrar utseendet. `BATVY.fota` ritar båten rakt ovanifrån till kartan och butiken. |
| `bat3d.js`, `batsaker.js`, `batscen.js` | Båten, sakerna, och vattnet och ljuset i vyn. `BATSAKER.iSpelet` är den egna båtens saker i 3D-vyn när man fiskar (lättare att rita), `iSpeletGles` är andras. |
| `pov3d.js` | Färgen och mönstret på båtens sida (`batMat`, `sidTex`), sakerna (`byggSaker`) och ljuset från lyktorna (`lys`). |
| `img/batstil/` | Båtarnas ytor (görs om med `python3 batdesign/verktyg/rita_ytor.py`), bilderna av sakerna och bottarnas färdiga båtar. |

I det sparade spelet: `S.batstil` (utseendet), `S.batUpp` (upplåsta saker, 0 = ny) och `S.batMott` (hajen och bossarna man har mött). Alla får saknas.

## Lägga till en färg, flagga, trofé eller pryl

1. Lägg den i listan i `batstil.js`, och bygg den i `batsaker.js` om det är en sak.
2. `node test/sparfiler.js --lagg-till`. Ta aldrig bort eller byt namn på ett id.
3. Är det en flagga, trofé eller pryl: `node prototyp/verktyg/rita_batsaker.js`. Används en ny del ur `THREE`: `sh prototyp/verktyg/bygg_tre.sh`.
4. `python3 dashboard/bygg.py` och publicera dashboarden, så att den kan ge saken och skriva ut namnet.
5. `node test/batstil.js`.

Ser en båt eller sak annorlunda ut än förut: höj numret i `LAGER` i `batstil.js`, så att telefonerna ritar om sina sparade bilder, och kör `node prototyp/verktyg/rita_bottbatar.js`.

## Bottarna

Bottarnas utseenden står i `server/src/bottstil.js`. Bilderna är ritade i förväg (`img/batstil/fardiga/`), så att telefonerna slipper göra det. Efter en ändring där: `node prototyp/verktyg/rita_bottbatar.js`, lägg ut spelet och sedan servern.
