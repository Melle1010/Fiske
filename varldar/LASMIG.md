# Världarna

Spelet har fem världar: Norden, som ligger i spelets vanliga filer, och fyra till. När alla områden i en värld är öppna och ungefär fyra av fem arter är fångade kan man köpa en biljett med skeppet i det sista området. I den nya världen börjar man från 0 kr med det sämsta spöet, men namn, level, speltid, båtens utseende och alla index följer med. Man kan alltid åka tillbaka gratis.

| | Norden | Nordamerika | Amazonas | Afrika | Korallhavet |
| --- | --- | --- | --- | --- | --- |
| id, början på allas id | `norden` | `nordamerika`, `na_` | `amazonas`, `am_` | `afrika`, `af_` | `korallhavet`, `ko_` |
| Arter | 124 | 156 | 200 | 240 | 280 |
| Områden | 8 | 10 | 12 | 14 | 16 |
| Spön, beten, båtar | 11, 12, 6 | 12, 12, 6 | 13, 13, 7 | 14, 14, 8 | 16, 16, 9 |
| Tid att bli klar (h) | 30 | 60 | 90 | 130 | 190 |
| Kartan (världsenheter) | 32000 × 22000 | 36800 × 25200 | 41600 × 28800 | 47200 × 32800 | 55200 × 38400 |
| `karta.png` | 1600 × 1100 | 1840 × 1260 | 2080 × 1440 | 2360 × 1640 | 2760 × 1920 |
| `terrang`, `vatten`, `nyans`, `omraden` | 800 × 550 | 920 × 630 | 1040 × 720 | 1180 × 820 | 1380 × 960 |
| Twist | – | Laxvandringen | Den översvämmade skogen | Fiskörnarna och flodhästarna | Djuphavet |

`prototyp/varld.js` bestämmer vilken värld man är i, laddar dess filer och byter ut Nordens listor (`VARLD.byt`). En värld med `klar: false` syns inte i spelet. Prova den på den egna datorn: `python3 -m http.server 8080 -d prototyp` och `http://localhost:8080/?varld=amazonas`.

## Filerna i `prototyp/varldar/<id>/`

Varje fil anropar `VARLD.lagg('<id>', { ... })`. De laddas i den här ordningen, före spelets egna filer.

| Fil | Innehåll (i samma form som Nordens lista i filen inom parentes) |
| --- | --- |
| `arter.js` | `arter: [{ nr, id, namn, latin, vatten, img, ar, min, max, r }]` (data.js). `saga: [tio sagofiskar]` med `img` och `bild` (saga.js). `fiskar: { områdets id: { artens id: 'v' } }` (arter i karta.js). `tider: { natt, skymning, dag }`, varje art precis en gång (dygn.js) |
| `karta.js` | `omraden: [{ nr, id, namn, vatten, beskrivning, nyans, varde, kuster, passage: [x, y], lasUpp: { fran, arter, kr, bat, boj } }]` (karta.js och omraden.js). `start: { x, y, h }`. `bryggor: [{ x, y, v }, { x, y, v, sista: true }]` (resa.js) |
| `kustdata.js` | `kustdata`, `gulddata`, `bossplatser` (kustdata.js, bossplatser.js). Skapas av verktyg |
| `utrustning.js` | `spon`, `beten` (utrustning.js). En rad per sak, så att ett skript kan byta talen |
| `spon.js` | `spomodeller(D) → { na_spo1(F) { ... }, ... }`, spönas 3D-modeller (spomodell.js). Se Spön och beten nedan |
| `batar.js` | `batar` (utrustning.js) |
| `varianter.js` | `varianter: { storlek, look, orig }` med namn och stil för de varianter som är annorlunda här (app.js), `kuster` (kuster.js) |
| `bossar.js` | `bossar` (boss.js), `pokaler: { område: [artens id, färg] }` (samlingar.js), `vader: { regndagar, skur }` (vader.js) |
| `stil.css` | Världens färger och varianternas utseende |
| `twist.js` | Världens eget påhitt. Laddas sist. `window.TWIST = { vikt(område) → funktion(artens id) → faktor, rita(ctx, t), ... }` |

Bilderna ligger i `prototyp/img/varldar/<id>/` (`VARLD.bild('karta.png')`): `karta.png`, `terrang.png`, `vatten.png`, `nyans.png`, `omraden.png` (områdets nr × 15), `kort.webp` (vykortet, 640 × 420), `fisk/<artens id>.webp` (560 bred), `saga/<id>.webp` (560) och `saga/<id>-stor.webp` (1200), `boss/<id>.webp`, `-2`, `-3`, `spon/`, `beten/`, `gubbe/spo/<spöets id>-<siktar|kastar|vantar|drillar>.webp`, `sjo/<område>.webp`, `pokal/<område>.webp`.

## Regler

- **Id:n är för alltid.** De ligger i spelarnas sparade spel. Alla nya börjar på världens tecken (`na_`, `am_`, `af_`, `ko_`), med små bokstäver a–z, siffror och `_`. Spön, beten och båtar heter `na_spo1`, `na_bete1`, `na_bat1` och uppåt, i den ordning man köper dem. Ingen art finns i två världar, och ingen finns redan i Norden (kontrolleras på det latinska namnet).
- **Varianterna är lika många och lika mycket värda överallt.** Bara namn och utseende byts, och id:t är detsamma: `{ look: { norrsken: { n: 'Fjärilsvinge', klass: 'fjaril', bak(mini, slump), fram(mini, slump), gnistor: ['#fff', 14] } } }`. Norrsken finns bara i Norden.
- Egenskaper och priser för spön, beten och båtar står i `stege.json` (räknas av `stege.mjs` ur Nordens). Balansen provas med `balans/simulera.js`.
- Samma regler som resten av spelet: aldrig ×-värden eller siffror för egenskaper, inga informationstexter som poppar upp, inga byar, inga hoppande fiskar på kartan, och inget köp eller val får göra spelaren sämre.
- `node test/varldar.js data <id>` kontrollerar innehållet på några sekunder. En fil som börjar med `// PLATSHÅLLARE` hoppas över så länge världen har `klar: false`.

## Spön och beten

- **Spönas modeller** ligger i `spon.js` i världens mapp, så bara den värld man är i laddas. När `spomodell.js` körs hämtar den `spomodeller` och ger den alla delar (`D`): handtag, rullar, öglor, blad (`F.blad`), krokiga rör (`F.ror`) och så vidare. Världens egna mönster på ytorna skrivs i GLSL med `D.monster({ namn: 'kod' })`. De hamnar bara i den världens material, så Nordens är oförändrat.
- **Ett spö** är en form och ett material, och får ha högst 16 000 trianglar (Nordens har upp till 15 300). Inga å, ä eller ö i namn på variabler, bara i texter och kommentarer.
- **Betenas modeller** ligger utanför spelet, i `butik/beten-<id>.js`. Delarna de byggs av (fiskar, insekter, skaldjur, wobblers, skeddrag, jiggar) finns i `butik/djur.js`.
- **Bilderna** tas med `node spon/bilder.cjs <id>` och `node butik/bilder.cjs <id>`, eller bara några: `node spon/bilder.cjs amazonas am_spo3`. Utan värld är det Norden.
- **Talen** kommer ur `stege.json`. Har den ändrats: `node varldar/satt-priser.mjs` (alla världar) eller `node varldar/satt-priser.mjs afrika`. Namn, färger och texter rörs inte.
- `node test/spon.js` och `node test/beten.js` kontrollerar alla världar, eller en: `node test/spon.js afrika`.

## Områdena

Ordningen är den man låser upp dem i. `arter` och `kr` är fiskekortets krav, `bat` vilken båt i ordningen som krävs.

| nr | Nordamerika | arter, kr, båt | Amazonas | arter, kr, båt | Afrika | arter, kr, båt | Korallhavet | arter, kr, båt |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Lönnsjön `lonnsjon` | start | Flodbyn `flodbyn` | start | Savannsjön `savannsjon` | start | Lagunen `lagunen` | start |
| 2 | Bäverdammen `baverdammen` | 5, 250 | Lilla lagunen `lillalagunen` | 5, 250 | Papyruskärret `papyruskarret` | 5, 250 | Sandrevlan `sandrevlan` | 5, 250 |
| 3 | Stora sjöarna `storasjoarna` | 10, 2 000 | Svarta floden `svartafloden` | 10, 2 000 | Viktoriasjön `viktoriasjon` | 10, 2 000 | Mangroven `mangroven` | 10, 2 000 |
| 4 | Fallen `fallen` | 17, 8 000 | Näckrossjön `nackrossjon` | 17, 7 000 | Nilen `nilen` | 17, 7 000 | Clownrevet `clownrevet` | 17, 6 000 |
| 5 | Klippiga bergen `klippigabergen` | 25, 20 000, 2 | Översvämmade skogen `skogen` | 25, 18 000, 2 | Flodhästsjön `flodhastsjon` | 25, 17 000, 2 | Sjögräsängen `sjograsangen` | 25, 15 000, 2 |
| 6 | Laxfloden `laxfloden` | 35, 50 000, 2 | Vita floden `vitafloden` | 34, 40 000, 2 | Okavango `okavango` | 34, 36 000, 2 | Atollen `atollen` | 34, 32 000, 2 |
| 7 | Mississippi `mississippi` | 46, 110 000, 3 | Pirayasjön `pirayasjon` | 44, 80 000, 3 | Zambezi `zambezi` | 44, 70 000, 3 | Koralltorget `koralltorget` | 44, 60 000, 3 |
| 8 | Träsket `trasket` | 58, 220 000, 3 | Forsarna `forsarna` | 55, 160 000, 3 | Victoriafallen `victoriafallen` | 55, 130 000, 3 | Vulkanön `vulkanon` | 55, 110 000, 3 |
| 9 | Floridakusten `floridakusten` | 72, 450 000, 4 | Andersjön `andersjon` | 67, 300 000, 4 | Malawisjön `malawisjon` | 67, 240 000, 4 | Skeppsvraket `skeppsvraket` | 67, 190 000, 4 |
| 10 | Golfen `golfen` | 88, 900 000, 4 | Flodmötet `flodmotet` | 80, 600 000, 4 | Tanganyikasjön `tanganyikasjon` | 80, 420 000, 4 | Yttre revet `yttrerevet` | 80, 330 000, 4 |
| 11 | | | Deltat `deltat` | 93, 1 100 000, 5 | Kongofloden `kongofloden` | 94, 750 000, 5 | Hajpasset `hajpasset` | 94, 560 000, 5 |
| 12 | | | Atlantkusten `atlantkusten` | 106, 1 900 000, 5 | Röda havet `rodahavet` | 108, 1 300 000, 5 | Stora barriären `storabarriaren` | 108, 900 000, 5 |
| 13 | | | | | Zanzibar `zanzibar` | 122, 2 000 000, 6 | Blå hålet `blahalet` | 122, 1 500 000, 6 |
| 14 | | | | | Godahoppsudden `godahoppsudden` | 136, 3 000 000, 6 | Öppna havet `oppnahavet` | 136, 2 300 000, 6 |
| 15 | | | | | | | Djuphavsbranten `djuphavsbranten` | 150, 3 300 000, 7 |
| 16 | | | | | | | Djuphavsgraven `djuphavsgraven` | 165, 4 500 000, 7 |

`varde` går från 1 i det första området till 3,2 (Nordamerika), 3,5 (Amazonas), 3,8 (Afrika) och 4,2 (Korallhavet) i det sista, och ändras när balansen provas.

Fiskarna är fördelade så att man alltid kan låsa upp nästa område: räknar man ihop alla olika arter i de områden som är öppna, utom de mycket sällsynta (`m`) och legendariska (`l`), är de minst 1,5 gånger så många som nästa fiskekort kräver.
