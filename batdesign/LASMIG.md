# Båtens utseende

I Butik, under Båtar, får båten man använder knappen **Ändra utseende**. Den öppnar en helskärm med båten i 3D och fem flikar. `batdesign.mp4` är filmen från förslaget, `varldar.mp4` visar sakerna från de andra världarna, och `bilder/` har skärmbilder. Själva spelet ligger i `prototyp/`.

| Flik | Antal | Vad man väljer |
| --- | --- | --- |
| Färg | 16 | Från Ljusblå och Vit till Guld, Pärlemor och Norrsken. |
| Mönster | 9 | Bland annat Vågor, Lågor och Hajgap. |
| Flagga | 11 | Från Sverige och Norrland till Pirat och Guldflagga. |
| Troféer | 17 | Pokalerna man har fått för alla arter i en sjö, bossarna, tre hajkäftar, två sagofiskar och ens tyngsta fisk. Tre får plats. |
| Prylar | 15 | Nio lampor (se nedan), och till exempel blomlåda, livboj och fiskmås. Alla får plats samtidigt. |

Det här är Nordens saker. De andra världarna har 175 till, se *Varje värld har egna saker* nedan.

- Allt utom den vanliga båten och ljusburken låses upp (Melvin 2026-12-22): 64 saker, genom fångster, vissa arter och varianter, level, nätter, hajar, bossar, sagofiskar, områden, kustområden, sjöarnas pokaler och köp. Några kommer i början, och resten är något att samla på när allt annat är klart. Kraven står i listorna i `batstil.js` (`krav`).
- Allt är bara utseende. Inget gör båten bättre eller sämre. Silver och Guld (2 och 5 miljoner) går att köpa först när alla spön, beten och båtar är köpta, så att ingen lägger pengar på färg som skulle ha räckt till ett bättre spö. Guldhajen tar ungefär en tiondel av pengarna varje gång, så dyrare än så går det knappt att spara ihop till. Köper man en ny båt följer utseendet med.
- Man vrider båten genom att dra med fingret. **Slumpa** ger en slumpad båt av det man har låst upp. Tar man en fjärde trofé byts den äldsta ut.
- En låst sak visar vad som krävs och hur långt man har kommit, eller priset. Det man har låst upp en gång har man alltid kvar. Uppe till vänster står hur många man har. Knappen i butiken får en röd lapp när det finns något nytt.
- Utseendet syns i butiken, på kartan och i 3D-vyn när man fiskar, och andra spelare ser det. Lamporna lyser på natten (`DYGN.morker` i `prototyp/dygn.js`).

## Filerna i `prototyp/`

| Fil | Vad |
| --- | --- |
| `batstil.js` | Listorna, vad som låser upp vad, sparningen och bilderna av båtarna till kartan. Utseendet som text (`kod`), som skickas till servern. |
| `batvarldar.js`, `batsaker-varldar.js` | De andra världarnas saker: listorna, mönstren och flaggorna, och prylarna i 3D. |
| `batvy.js`, `batstil.css` | Vyn där man ändrar utseendet. `BATVY.fota` ritar båten rakt ovanifrån till kartan och butiken. |
| `bat3d.js`, `batsaker.js`, `batscen.js` | Båten, sakerna, och vattnet och ljuset i vyn. `BATSAKER.iSpelet` är den egna båtens saker i 3D-vyn när man fiskar (lättare att rita), `iSpeletGles` är andras. |
| `pov3d.js` | Färgen och mönstret på båtens sida (`batMat`, `sidTex`), sakerna (`byggSaker`) och ljuset från lyktorna (`lys`). |
| `img/batstil/` | Båtarnas ytor (görs om med `python3 batdesign/verktyg/rita_ytor.py`), bilderna av sakerna och bottarnas färdiga båtar. |

I det sparade spelet: `S.batstil` (utseendet), `S.batUpp` (upplåsta saker, 0 = ny) och `S.batMott` (hajar man har mött, bossar man har fångat, fiskar på natten och kustområden man har fiskat i, och samma sak för varje värld: `na_natt`). Resten räknas ur det som redan sparas, så den som har spelat länge får sina saker direkt. Alla får saknas.

## Hur lång tid tar det?

`BATSAK=180 node balans/simulera.js 12` låter tolv simulerade spelare spela i 180 timmar och skriver ut när varje sak låses upp. Senast (2026-12-22): 10 saker efter en timme, 25 efter fem, 43 efter tjugo, 50 när allt annat i spelet är köpt (ungefär 29 timmar), 57 efter femtio och 63 efter hundra. Ändra kraven i listorna och kör igen.

## Varje värld har egna saker

Varje ny värld har egna färger, mönster, flaggor, troféer och prylar till båten (Melvin 2026-12-23): Nordamerika 30, Amazonas 32, Afrika 34, Korallhavet 37 och Urtiden 42. De låses upp av det man gör i just den världen, och allt börjar på noll där.

- **När de syns:** från den dag man har biljetten dit (`synlig` i `batstil.js`). Innan dess märks de inte, och de räknas inte i "x av y upplåsta". I vyn har varje värld en egen rubrik, och världen man är i står först. Den som bara har varit i Norden ser vyn precis som förut.
- **Det man har låst upp** går att ha på båten i alla världar, och alla andra ser det.
- **Köp** görs i sakens egen värld, med pengarna man tjänar där.
- **Platsen:** några prylar sitter på samma ställe som en av Nordens (`plats` i listan, fruktkorgen står där fikat står). Sätter man dit den ena tas den andra bort, så att inget står i något annat.
- **Pokalerna, bossarna och sagofiskarna** i varje värld är troféer, och världspokalen också. Namnen är avskrivna från världens egna filer, för de är inte laddade när man är någon annanstans. `node test/batvarldar.js` jämför dem.
- **Hur lång tid det tar:** `VARLD=afrika BATSAK=1 node balans/simulera.js 5`. Senast (2026-12-23) kom den första saken efter en kvart, ungefär tio de första fem timmarna, och de sista när alla arter i världen är fångade.
- **En ny värld** behöver en egen lista i `batvarldar.js`, prylar i `batsaker-varldar.js` och stegen under *Lägga till en färg, flagga, trofé eller pryl*.

På en båt där en sak hamnar fel: `toft: [x, z]` i `plats` i världens `batar.js` flyttar det som står på toften, och `sida` är hur många centimeter utanför relingen sakerna på sidan hänger (gummibåten buktar ut).

## Lamporna

Ljusburken är gratis från början, och lyktan får man för fiskar fångade på natten. De andra köps: stormlykta 1 200 kr, kräftlykta 6 000, lanternor 15 000, strålkastare 40 000, ljusslinga 120 000, vattenljus 250 000 och fyrtorn 500 000 (Melvin 2026-12-22 ville ha fler lampor, några billigare och en gratis).

En ny lampa behöver, utöver stegen nedan, `ljus: true` i listan, en rad i `LJUS` (skenet på kartan) och en i `GLANS` (hur mycket den lyser upp båten när man fiskar) i `batstil.js`, och en i `GLOD` i `batsaker.js` (skenet på andras båtar). I vyn lyser högst sex lampor upp båten samtidigt (`LJUSMAX` i `batvy.js`), för fartens skull.

Flaggan med id `regnbage` är Norrlandsflaggan. Den ersatte en regnbågsflagga 2026-12-22, och id:t fick vara kvar så att ingen blev av med sin flagga.

## Lägga till en färg, flagga, trofé eller pryl

1. Lägg den i listan i `batstil.js` med ett `krav`, och bygg den i `batsaker.js` om det är en sak. Hör den till en annan värld: `batvarldar.js` och `batsaker-varldar.js`. En ny sorts krav behöver en rad i `MATT` och en i `TEXT`.
2. `node test/sparfiler.js --lagg-till`. Ta aldrig bort eller byt namn på ett id.
3. Är det en flagga, trofé eller pryl: `node prototyp/verktyg/rita_batsaker.js`. Används en ny del ur `THREE`: `sh prototyp/verktyg/bygg_tre.sh`.
4. `python3 dashboard/bygg.py` och publicera dashboarden, så att den kan ge saken och skriva ut namnet.
5. `node test/batvarldar.js` och `node test/batstil.js`.

Ser en båt eller sak annorlunda ut än förut: höj numret i `LAGER` i `batstil.js`, så att telefonerna ritar om sina sparade bilder, och kör `node prototyp/verktyg/rita_bottbatar.js`.

## De andra världarna

Utseendet följer med när man åker till en annan värld. Allt i listorna fungerar på alla båtar där också: var sakerna står bestäms av `plats` i `prototyp/varldar/<värld>/batar.js` (se `bat/LASMIG.md`). En ny trofé eller pryl behöver alltså också provas på några av dem, helst på de låga (`na_bat4`, `ko_bat2`) och på dem med tak.

## Bottarna

Alla bottar har ett eget utseende, och inget är likt ett annat. De står i `server/src/bottstil.js`: en rad för varje bott, och tio (`x1` till `x10`) som bottarna från dashboarden får var sin av. Bilderna är ritade i förväg (`img/batstil/fardiga/`, och `img/varldar/<id>/batstil/fardiga/` i de andra världarna), så att telefonerna slipper göra det. De har bara saker som en spelare hade hunnit få med samma båt (`TIM`). De andra världarnas bottar har redan klarat Norden, så de får ha allt därifrån. Efter en ändring där: `node prototyp/verktyg/rita_bottbatar.js` och samma sak med varje världs id efter, lägg ut spelet och sedan servern.
