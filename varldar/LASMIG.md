# Världarna

Spelet har sex världar: Norden, som ligger i spelets vanliga filer, och fem till. När alla områden i en värld är öppna och ungefär fyra av fem arter är fångade kan man köpa en biljett med skeppet i det sista området. I den nya världen börjar man från 0 kr med det sämsta spöet, och fiskhandlaren börjar också om, men namn, level, speltid, båtens utseende och alla index följer med. Man kan alltid åka tillbaka gratis. Vid varje färja sitter ett vykort som visar vart den går, se [farjor](../farjor/LASMIG.md).

| | Norden | Nordamerika | Amazonas | Afrika | Korallhavet | Urtiden |
| --- | --- | --- | --- | --- | --- | --- |
| id, början på allas id | `norden` | `nordamerika`, `na_` | `amazonas`, `am_` | `afrika`, `af_` | `korallhavet`, `ko_` | `urtiden`, `ur_` |
| Arter | 124 | 156 | 200 | 240 | 280 | 435 |
| Områden | 8 | 10 | 12 | 14 | 16 | 17 |
| Spön, beten, båtar | 11, 12, 6 | 12, 12, 6 | 13, 13, 7 | 14, 14, 8 | 16, 16, 9 | 17, 17, 10 |
| Tid att bli klar (h) | 30 | 60 | 90 | 130 | 190 | 185 |
| Kartan (världsenheter) | 32000 × 22000 | 36800 × 25200 | 41600 × 28800 | 47200 × 32800 | 55200 × 38400 | 64000 × 44800 |
| `karta.png` | 1600 × 1100 | 1840 × 1260 | 2080 × 1440 | 2360 × 1640 | 2760 × 1920 | 3200 × 2240 |
| `terrang`, `vatten`, `nyans`, `omraden` | 800 × 550 | 920 × 630 | 1040 × 720 | 1180 × 820 | 1380 × 960 | 1600 × 1120 |
| Twist | – | Laxvandringen | Den översvämmade skogen | Fiskörnarna och flodhästarna | Djuphavet | Meteorerna och dinosaurierna |

`prototyp/varld.js` bestämmer vilken värld man är i, laddar dess filer och byter ut Nordens listor (`VARLD.byt`). En värld med `klar: false` syns inte i spelet. Prova den på den egna datorn: `python3 -m http.server 8080 -d prototyp` och `http://localhost:8080/?varld=amazonas`.

## När en värld ska släppas

Tills dess är den osynlig för spelarna, även om koden är ute. Ordningen är viktig: servern först, spelet sist.

1. Sätt `klar: true` på världen i `prototyp/varld.js`. Världen före måste redan vara släppt, för biljetten köps där.
2. `node test/sparfiler.js --lagg-till`. Från och med nu ligger världens id:n i `test/sparade-id.json` och får aldrig försvinna.
3. I `server/`: `node verktyg/varld.mjs <id> takt`, och sedan alla server- och speltester.
4. `python3 dashboard/bygg.py`.
5. Lägg ut servern, sedan dashboarden, och sist spelet (main).

Världen ska också ha egna saker till båten, som låses upp där: en lista i `prototyp/batvarldar.js` med samma pokaler, bossar och sagofiskar som i världens filer (`batdesign/LASMIG.md`, *Varje värld har egna saker*). `node test/batvarldar.js` säger till om något saknas.

## Filerna i `prototyp/varldar/<id>/`

Varje fil anropar `VARLD.lagg('<id>', { ... })`. De laddas i den här ordningen, före spelets egna filer.

| Fil | Innehåll (i samma form som Nordens lista i filen inom parentes) |
| --- | --- |
| `arter.js` | `arter: [{ nr, id, namn, latin, vatten, img, ar, min, max, r }]` (data.js). `saga: [tio sagofiskar]` med `img` och `bild` (saga.js). `fiskar: { områdets id: { artens id: 'v' } }` (arter i karta.js). `tider: { natt, skymning, dag }`, varje art precis en gång (dygn.js) |
| `karta.js` | `omraden: [{ nr, id, namn, vatten, beskrivning, nyans, varde, kuster, passage: [x, y], lasUpp: { fran, arter, kr, bat, boj } }]` (karta.js och omraden.js). `start: { x, y, h }`. `bryggor: [{ x, y, v }, { x, y, v, sista: true }]` (resa.js). Skeppet vid en brygga går att använda först när området är upplåst, så **den första bryggan måste ligga i området där man börjar**, annars kommer man inte hem |
| `kustdata.js` | `kustdata`, `gulddata`, `bossplatser` (kustdata.js, bossplatser.js). Skapas av verktyg |
| `utrustning.js` | `spon`, `beten` (utrustning.js). En rad per sak, så att ett skript kan byta talen |
| `spon.js` | `spomodeller(D) → { na_spo1(F) { ... }, ... }`, spönas 3D-modeller (spomodell.js). Se Spön och beten nedan |
| `batar.js` | `batar` (utrustning.js) |
| `varianter.js` | `varianter: { storlek, look, orig }` med namn och stil för de varianter som är annorlunda här (app.js), `kuster` (kuster.js) |
| `bossar.js` | `bossar` (boss.js), `pokaler: { område: [artens id, färg] }` (samlingar.js), `vader: { regn, skur: [minst, mest] }` (vader.js) |
| `natur.js` | `natur`: vad som växer var, och färgerna på marken, vattnet och himlen (vaxter.js, land.js, natur.js, kartnatur.js). Se Naturen nedan |
| `naturatlas.js` | `naturatlas`: var varje växt ligger i bilderna. Skapas av `natur/atlas.py` och `natur/uppifran_atlas.py`, ändra inte för hand |
| `faglar.js` | `fagelark`: fåglarna på kartan (liv.js). Skapas av `faglar/rita_faglar.py varld=<id>`, ändra inte för hand |
| `stil.css` | Varianternas utseende och Kasta-knappens färger i kustområdena. Allt ska börja på världens tecken (`.look-am-smaragd`, `@keyframes am-...`) eller på `[data-varld=amazonas]` |
| `twist.js` | Världens eget påhitt, laddas sist. `window.TWIST` får ha de här, och alla får saknas: `vikt(område, plats)` → funktion(artens id) → faktor på hur ofta den arten nappar (app.js), `plats(p, x, y)` → platsen där båten ligger, gjord bättre (`{ ...p, napp, tur, storlek }`, aldrig sämre, och den gäller hela kastet), `under(ctx, t, b)` på kartans vatten före nattens hinna, `rita(ctx, t, b)` det som lyser eller ska synas tydligt på natten, `over(ctx, t, b)` ovanför båtarna, och `bygg3D(THREE, h)` → `{ uppdatera(t, { p, stod, fas }) }` i 3D-vyn (pov3d.js). `trad3D(cx, cy, rad, lagg)` ställer egna träd i 3D-vyn (natur.js), `prova(...)` och `nu()` är för konsolen. Bilderna, vägarna och balansen i Nordamerika och Amazonas görs av `twist/`, och `node twist/balans.mjs` ska köras när priser, arter eller faktorer ändras. Testas av `test/twist.js`. `b` är `window.__bat`. Allt som ska vara lika för alla räknas ur `DYGN`:s klocka |
| `../fall.js` | Vattenfallen: Niagara, Forsarna och Victoriafallen (världar med `fall` i karta.js). Bara att titta på: de påverkar inget i spelet. Filen lägger sig i `window.MARKEN` med samma krokar som `TWIST` (`under`, `over`, `bygg3D`). Vattnets väg, höjden i 3D-vyn och färgerna står i `FORMER`, i världsenheter, så **ändras kartan vid ett fall ska siffrorna där flyttas med**. Mönstret i vattnet är `img/varldar/fall/vatten.webp` och ritas av `natur/rita_fall.py`. `Vaxter.iFallet` håller undan växter, `FALLDJUP` gör marken till vatten i 3D-vyn och `LJUD.fall` är bruset |
| `../vrak.js` | Skeppsvraken och vulkanen i Korallhavet (`vrak` och `vulkan` i karta.js, bilderna i `marken/`). Bara till för att titta på: det påverkar inte fisket. Lägger sig i listan `window.MARKEN`, vars delar får ha samma krokar som twist.js (`under`, `rita`, `over`, `bygg3D`), och dessutom `vatten(gl, U, v)` (före kartans vatten, bat.js), `mark(gl, v, världens storlek)` (ritar på marken i kartans egen grafik, efter vattnet och före träden) och `ladda()` (hämtar allt direkt, för verktygen som tar bilder). Bilderna görs av `karta/varldar/marken/vrak.py` (behöver bpy) och `vulkan.py` |

Bilderna ligger i `prototyp/img/varldar/<id>/` (`VARLD.bild('karta.png')`): `karta.png`, `terrang.png`, `vatten.png`, `nyans.png`, `omraden.png` (områdets nr × 15), `kort.webp` (vykortet, 640 × 420), `fisk/<artens id>.webp` (560 bred), `saga/<id>.webp` (560) och `saga/<id>-stor.webp` (1200), `boss/<id>.webp`, `-2`, `-3`, `spon/`, `beten/`, `gubbe/spo/<spöets id>-<siktar|kastar|vantar|drillar>.webp`, `sjo/<område>.webp`, `pokal/<område>.webp`, `natur/` (växterna: `karta-` och `vanlig-` hämtas av alla, `film-` med filmgrafiken) och `faglar.webp`.

## Naturen

`natur.js` har en lista med högst fyra miljöer (till exempel savann, papyruskärr, regnskog och torr kust), och säger vilken miljö varje område har. Mellan områdena glider färgerna över i varandra och växterna blandas. Marken, skogen, bergen och myrarna ligger där `terrang.png` säger, och vassen, djupet och saltet i `vatten.png`. Växterna görs av `natur/varldar.py` (se `natur/LASMIG.md`). Finns inte `natur` i världen ser den ut som Norden.

| Fält | Betydelse |
| --- | --- |
| `former` | Trädens form på kartan: `sort: [hur högt kanten sitter, hur högt kronan är halvvägs ut, hur mörkt det är under den]`, 0–1. Den tredje får saknas. Sorten är namnet utan siffra |
| `vind`, `luftiga` | Hur mycket varje sort rör sig i vinden, och de som man ser igenom (de skymmer inte träden bakom i 3D-vyn) |
| `sikt`, `dimma`, `ton` | Hur långt man ser och hur mycket morgondimma det är (1 = som i Norden), och en färgton på alla växter |
| `himmel`, `ljus` | Himlens färger `[dag, skymning, natt]`, och solens, himlens och markens ljus. Det som saknas är som i Norden |
| `farg` | Färgerna på marken och vattnet: `GRAS1/2`, `TORRT` (torrt gräs), `SKOG` (under träden), `SAND1` (sandstrand), `SAND2` (vanlig strand), `STEN`, `MOSSA1/2` (på berget), `SNO1/2` (på bergstopparna, `SNO3` i 3D-vyn), `MYR1/2`, `GOL`, `OKEN1/2` (sand där terrängen är lite berg, 50 av 255), `GRUNT` (läggs till på grunt vatten), `BOTTEN`, `GENOM` (vattnets färg när man ser genom det), `DY`, `KORALL1/2` och `REV` (rev eller sjögräs på botten, 0–1), `SANDIG` (hur ofta stranden är av sand), `SNOGRANS` (hur mycket högre upp snön börjar än i Norden), `FIN` (hur mycket småsten det är på stranden i 3D-vyn) |
| `miljoer` | Fyra miljöer. `farg` byter ut några av färgerna ovan, och `hojd: [land, berg]` hur högt det är i 3D-vyn |
| – träden | `tat` (hur tät skogen är), `glesa` (träd på öppen mark), och listorna `skog`, `strand`, `glest`, `berg`, `myr` och `ivatten` (träd som står i vattnet, `vattentat` och `ut` hur många och hur långt ut) |
| – det låga | `kant` (vid stranden), `golv` (i skogen), `oppet`, `mjuk` (i myren), `vass` (`vasstat`), `flyter` (näckrosor, `falt` = stora fält), `vattenkant` och `sten` (`stentat`) |
| `omraden` | `områdets id: [miljö, hur klart vattnet är (0–1), en miljö till, hur mycket av den (0–1), { det som är eget för området, till exempel skog: [...] }]`. De tre sista får saknas |
| `soder` | `[där det börjar, där det är klart (0–1 av kartans höjd), miljö, [miljöerna som byts ut]]`: långt i söder blir de miljöerna till en annan, även om området är detsamma. Får saknas |

En rad i en lista är `[sort, hur vanlig den är, minsta storlek, största storlek, [färgton]]`. För träd, vass och stenar jämförs talen med varandra. I `kant`, `golv`, `oppet` och `mjuk` är de hur stor del av rutorna som har den.

Hur kartbilderna ritas, vad kanalerna i dem betyder i varje värld och vad som ska köras när en karta har ändrats står i `karta/LASMIG.md`.

## Regler

- **Id:n är för alltid.** De ligger i spelarnas sparade spel. Alla nya börjar på världens tecken (`na_`, `am_`, `af_`, `ko_`, `ur_`), med små bokstäver a–z, siffror och `_`. Spön, beten och båtar heter `na_spo1`, `na_bete1`, `na_bat1` och uppåt, i den ordning man köper dem. Numret är också hur mycket utrustningsbonus saken ger (`steg()` i `utrustning.js`), så hoppa aldrig över ett nummer. Ingen art finns i två världar, och ingen finns redan i Norden (kontrolleras på det latinska namnet).
- **Varianterna är lika många och lika mycket värda överallt.** Bara namn och utseende byts, och id:t är detsamma: `{ look: { norrsken: { n: 'Fjärilsvinge', klass: 'am-fjaril', bak(mini, slump), fram(mini, slump), gnistor: ['#fff', 14] } } }`. Norrsken finns bara i Norden. Alla fält står överst i världens varianter.js. Bakgrunden till ett ursprung eller en storlek ligger inte där utan i `prototyp/fiskbakgrund.js` (se `bakgrunder/LASMIG.md`). `klass` börjar på världens tecken (`am-fjaril`), och mönstret i fisken läggs i `.fv-ov` och `.fv-ov2`, som följer fiskens form. Provas med `node test/varianter.js`.
- **Bisonstor** (Nordamerika) har riktiga bilder i stället för svg: en bison med päls, byggd och fotograferad i Blender av `varldar/rita_bison.py` (behöver bpy, scipy och scikit-image, cirka fem minuter). Bakgrunden, bisonen och det som är längst fram är tre bilder i `prototyp/img/varldar/nordamerika/bison/`, så att de rör sig var för sig. Melvin valde prärien i solnedgången. Den andra, en bison i snöfall, finns i PR 45. Bilderna sätts i varianter.js och inte i stil.css, som bara får ha små svg:er. Har fisken också ett eget ursprung syns bara bisonen, framför det ursprungets bakgrund. Ändras bilden på bisonen ska `aspect-ratio` i stil.css följa med.
- **Kustområdena** (`kuster` i varianter.js) har samma id, chans och vikt som i Norden. `hem` (var sorten är vanligast) ska finnas för alla 18. Hör området till en variant som har bytts ut har det eget namn, färg, vatten (shaderns kropp, se kustfarg.js) och `ritas` (se kuster.js), och en knapp i stil.css: `[data-varld=amazonas] .plats-frusen`. Titta på det med `Kuster.prova('frusen')`.
- Egenskaper och priser för spön, beten och båtar står i `stege.json` (räknas av `stege.mjs` ur Nordens). Balansen provas med `balans/simulera.js`.
- Samma regler som resten av spelet: aldrig ×-värden eller siffror för egenskaper, inga informationstexter som poppar upp, inga byar, inga hoppande fiskar på kartan, och inget köp eller val får göra spelaren sämre.
- `node test/varldar.js farja` trycker på skeppet i alla världar: kortet ska komma upp direkt, hur man än trycker och var båten än är.
- `node test/varldar.js data <id>` kontrollerar innehållet på några sekunder. En fil som börjar med `// PLATSHÅLLARE` hoppas över så länge världen har `klar: false`.

## Spön och beten

- **Spönas modeller** ligger i `spon.js` i världens mapp, så bara den värld man är i laddas. När `spomodell.js` körs hämtar den `spomodeller` och ger den alla delar (`D`): handtag, rullar, öglor, blad (`F.blad`), krokiga rör (`F.ror`) och så vidare. Världens egna mönster på ytorna skrivs i GLSL med `D.monster({ namn: 'kod' })`. De hamnar bara i den världens material, så Nordens är oförändrat.
- **Ett spö** är en form och ett material, och får ha högst 16 000 trianglar (Nordens har upp till 15 300). Inga å, ä eller ö i namn på variabler, bara i texter och kommentarer.
- **Betenas modeller** ligger utanför spelet, i `butik/beten-<id>.js`. Delarna de byggs av (fiskar, insekter, skaldjur, wobblers, skeddrag, jiggar) finns i `butik/djur.js`.
- **Bilderna** tas med `node spon/bilder.cjs <id>` och `node butik/bilder.cjs <id>`, eller bara några: `node spon/bilder.cjs amazonas am_spo3`. Utan värld är det Norden.
- **Talen** kommer ur `stege.json`. Har den ändrats: `node varldar/satt-priser.mjs` (alla världar) eller `node varldar/satt-priser.mjs afrika`. Namn, färger och texter rörs inte.
- `node test/spon.js` och `node test/beten.js` kontrollerar alla världar, eller en: `node test/spon.js afrika`.

## Bilderna som tas i spelet

Alla tas av verktyg som öppnar spelet i en webbläsare (Playwright), och utan värld är det Norden. `node test/varldar.js data <id>` säger vilka som fattas.

| Bilder | Kör | Välj |
| --- | --- | --- |
| Bossarna på nivå 2 och 3, `boss/<id>-2.webp` | `node boss/bilder.cjs <id> [boss ...]` | I `bossar.js`: `dov` (0–1) gör isen mörkare på en ljus fisk, och `lykta: [x, y, storlek]` är något på fisken som ska lysa |
| Pokalerna, `pokal/<område>.webp` | `node prototyp/verktyg/rita_pokaler.js <id> [område ...]` | Fisken och färgen: `pokaler` i `bossar.js`. Världspokalen (`img/pokal/varld.webp`) är densamma i alla världar |
| Platserna till fiskekortet och Index, `sjo/<område>.webp` | `node prototyp/verktyg/rita_sjobilder.js <id> [område ...]` | Utsnittet räknas ut ur områdets form. Blir det tråkigt skrivs ett eget i `EGNA` |
| Vykortet till resan, `kort.webp` (även `img/varldar/norden/`) | `node prototyp/verktyg/rita_kort.js <id>` (`norden` är Norden, utan värld alla) | Platsen, ljuset och båten: `KORT` i verktyget |
| Bottarnas båtar, `batstil/fardiga/` | `node prototyp/verktyg/rita_bottbatar.js <id>`, flera minuter | Utseendena: `server/src/bottstil.js`, se `batdesign/LASMIG.md` |

Platserna och vykorten visar naturen och världens påhitt (`twist.js`), så de tas om när det har ändrats.

## Områdena

Ordningen är den man låser upp dem i. `arter` och `kr` är fiskekortets krav, `bat` vilken båt i ordningen som krävs.

| nr | Nordamerika | arter, kr, båt | Amazonas | arter, kr, båt | Afrika | arter, kr, båt | Korallhavet | arter, kr, båt | Urtiden | arter, kr, båt |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Lönnsjön `lonnsjon` | start | Flodbyn `flodbyn` | start | Savannsjön `savannsjon` | start | Lagunen `lagunen` | start | Ormbunkssjön `ormbunkssjon` | start |
| 2 | Bäverdammen `baverdammen` | 5, 180 | Lilla lagunen `lillalagunen` | 5, 190 | Papyruskärret `papyruskarret` | 5, 370 | Sandrevlan `sandrevlan` | 5, 940 | Kottepalmsviken `kottepalmsviken` | 5, 16 000 |
| 3 | Stora sjöarna `storasjoarna` | 10, 1 000 | Svarta floden `svartafloden` | 10, 3 000 | Viktoriasjön `viktoriasjon` | 10, 5 200 | Mangroven `mangroven` | 10, 12 000 | Kolträsket `koltrasket` | 11, 290 000 |
| 4 | Fallen `fallen` | 17, 7 600 | Näckrossjön `nackrossjon` | 17, 13 000 | Nilen `nilen` | 17, 21 000 | Clownrevet `clownrevet` | 17, 60 000 | Långhalsfloden `langhalsfloden` | 19, 1 100 000 |
| 5 | Klippiga bergen `klippigabergen` | 25, 19 000, 2 | Översvämmade skogen `skogen` | 25, 27 000, 2 | Flodhästsjön `flodhastsjon` | 25, 49 000, 2 | Sjögräsängen `sjograsangen` | 25, 97 000, 2 | Flygödlelagunen `flygodlelagunen` | 29, 1 500 000, 2 |
| 6 | Laxfloden `laxfloden` | 35, 54 000, 2 | Vita floden `vitafloden` | 34, 74 000, 2 | Okavango `okavango` | 34, 120 000, 2 | Atollen `atollen` | 34, 190 000, 2 | Röda klyftan `rodaklyftan` | 40, 2 600 000, 2 |
| 7 | Mississippi `mississippi` | 46, 150 000, 3 | Pirayasjön `pirayasjon` | 44, 190 000, 3 | Zambezi `zambezi` | 44, 230 000, 3 | Koralltorget `koralltorget` | 44, 420 000, 3 | Kalklagunen `kalklagunen` | 53, 4 500 000, 3 |
| 8 | Träsket `trasket` | 58, 240 000, 3 | Forsarna `forsarna` | 55, 290 000, 3 | Victoriafallen `victoriafallen` | 55, 350 000, 3 | Vulkanön `vulkanon` | 55, 710 000, 3 | Spinosaurusfloden `spinosaurusfloden` | 67, 6 300 000, 3 |
| 9 | Floridakusten `floridakusten` | 72, 570 000, 4 | Andersjön `andersjon` | 67, 660 000, 4 | Malawisjön `malawisjon` | 67, 530 000, 4 | Skeppsvraket `skeppsvraket` | 67, 860 000, 4 | Tyrannosjön `tyrannosjon` | 82, 7 400 000, 4 |
| 10 | Golfen `golfen` | 88, 1 000 000, 4 | Flodmötet `flodmotet` | 80, 1 100 000, 4 | Tanganyikasjön `tanganyikasjon` | 80, 960 000, 4 | Yttre revet `yttrerevet` | 80, 1 400 000, 4 | Trilobitrevet `trilobitrevet` | 98, 10 000 000, 5 |
| 11 | | | Deltat `deltat` | 93, 2 200 000, 5 | Kongofloden `kongofloden` | 94, 1 300 000, 5 | Hajpasset `hajpasset` | 94, 1 900 000, 5 | Saltöknen `saltoknen` | 115, 13 000 000, 5 |
| 12 | | | Atlantkusten `atlantkusten` | 106, 2 700 000, 5 | Röda havet `rodahavet` | 108, 2 500 000, 5 | Stora barriären `storabarriaren` | 108, 2 700 000, 5 | Fisködlebukten `fiskodlebukten` | 133, 15 000 000, 6 |
| 13 | | | | | Zanzibar `zanzibar` | 122, 3 000 000, 6 | Blå hålet `blahalet` | 122, 3 200 000, 6 | Vulkanhavet `vulkanhavet` | 152, 16 000 000, 6 |
| 14 | | | | | Godahoppsudden `godahoppsudden` | 136, 3 800 000, 6 | Öppna havet `oppnahavet` | 136, 4 200 000, 6 | Pansarhavet `pansarhavet` | 171, 18 000 000, 7 |
| 15 | | | | | | | Djuphavsbranten `djuphavsbranten` | 150, 4 700 000, 7 | Kritahavet `kritahavet` | 191, 22 000 000, 8 |
| 16 | | | | | | | Djuphavsgraven `djuphavsgraven` | 165, 5 500 000, 7 | Megalodonhavet `megalodonhavet` | 211, 23 000 000, 8 |
| 17 | | | | | | | | | Meteorkratern `meteorkratern` | 232, 24 000 000, 9 |

`varde` går från 1 i det första området till 3,2 (Nordamerika), 3,5 (Amazonas), 3,8 (Afrika), 4,2 (Korallhavet) och 4,6 (Urtiden) i det sista, och ändras när balansen provas.

Fiskarna är fördelade så att man alltid kan låsa upp nästa område: räknar man ihop alla olika arter i de områden som är öppna, utom de mycket sällsynta (`m`) och legendariska (`l`), är de minst 1,3 gånger så många som nästa fiskekort kräver.

## Urtiden

Den sista världen (Melvin 2026-12-24: "en sista värld som är den största och med mest arter som är på dinosaurietiden"). Man kommer dit från Korallhavet, och där finns inget skepp vidare.

- **Arterna** är 435 riktiga utdöda djur ur vattnet, från kambrium till istiden: fiskar, hajar, pansarhajar, havsödlor, krokodiler, trilobiter, bläckfiskar och jättegroddjur. De latinska namnen är de riktiga. De flesta har inget svenskt namn, så många namn är påhittade här. Ingen vet säkert vilka färger de hade, så färgerna är gissningar. De står i `fiskar/varldar/urtiden/omg1.py` till `omg7.py`, och hur de ritas står i `fiskar/LASMIG.md`.
- **Områdena** har var sin tid: Ormbunkssjön är juratiden, Kolträsket koltiden, Pansarhavet devontiden, Trilobitrevet kambrium, Megalodonhavet tiden efter dinosaurierna och så vidare.
- **Twisten** (`twist.js`) är meteorerna och dinosaurierna. Var femte minut faller en meteor i varje del av kartan och glöder sedan på bottnen, och vid den nappar det snabbare. Den kan aldrig träffa en båt (`undvik`). På stränderna går 30 flockar av fem sorters dinosaurier och dricker. De är bara till för att titta på. Allt räknas ur serverns klocka, så alla ser samma sak. Prova: `TWIST.prova('meteor')`, `'nedslag'`, `'langhals'`, `'rex'`, `'trehorning'`, `'plattodla'` eller `'hornkam'`.
- **Dinosaurierna** (nya modeller 2026-12-24, Melvin: "gör alla dinosauriemodeller som går runt mycket snyggare") byggs i `twist/dino/`:
  - `arter.py` är själva djuren: kroppen, musklerna och huvudet som mjuka former, var lederna sitter, färgerna, och hur just den arten går, dricker och låter (`d.gang`). Måtten är riktiga meter, och `d.skala` gör dem lite större än i verkligheten. `form.py` är formerna, fjällen och rynkorna, `skelett.py` lederna och `gang.py` rörelserna.
  - `python twist/dino/bygg.py rex` skulpterar djuret med en och en halv miljon trianglar och bakar in fjäll, muskler och skuggor i två bilder på en lätt modell (ungefär 8 500 trianglar). Det tar två minuter och sparas i `/tmp/dino-bygge`. Alla fem: `langhals,rex,trehorning,plattodla,hornkam`.
  - `python twist/dino/packa.py rex` skriver filerna som spelet hämtar när en flock är nära: `twist/<sort>.bin` (halva formen, skelettet och rörelserna), `<sort>.webp` (färgen) och `<sort>-n.jpg` (fjällen som normaler, och hur blankt det är).
  - `python twist/urtiden_rita.py rex` och sist `python twist/urtiden_rita.py packa` gör bilderna uppifrån till kartan (`djur.webp` och `ARK` i twist.js). Ändras `steg` i arter.py: ändra också `SORT` i twist.js, annars glider fötterna.
  - I 3D-vyn (`bygg3D` i twist.js) räknas skelettet ut i telefonen och huden böjs i grafikkortet (`hudpa`). Skuggan är en riktig siluett från solen som läggs på marken. Skuggan, spegelbilden och de som är långt borta använder en lättare form med ungefär 2 000 trianglar (`latt` i packa.py), och skuggans bit av marken är inte större än skuggan: utan det blev 3D-vyn 7 till 9 procent långsammare bredvid en flock. Sorter som är långt borta lämnar tillbaka sitt grafikminne (`laddaNara`).
  - De gamla modellerna i `fiskar/verktyg/djur3d/dinosaurier.py` finns kvar, för bakgrunderna på fiskkorten använder dem.
  - Stigarna och platserna där meteorerna faller räknas ur kartan av `twist/urtiden_platser.py`: **kör om den när kartan har ändrats**, och sedan `node test/twist2.js urtiden`.
- **I stället för fåglar** flyger det flygödlor (`faglar/rita_faglar.py varld=urtiden`), i samma fält som svanarna och måsarna.
