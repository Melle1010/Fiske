# Kartorna

Varje värld har fem bilder som spelet läser, i `prototyp/img/` (Norden) och `prototyp/img/varldar/<id>/`. Norden ritas av `rita_karta.py`. De andra världarna ritas av `rita_varld.py`, och formen på varje värld står i `varldar/<id>.py`.

```
python3 karta/rita_varld.py amazonas --prova     bara översikten, med mått på områden och passager. Ändrar inget i spelet
python3 karta/rita_varld.py amazonas             alla fem bilderna, om det inte finns några fel
node test/varldskartor.js [amazonas]             kontrollerar kartan (några sekunder)
```

En värld tar ungefär en minut att rita. Samma kod ger alltid exakt samma bilder. Områdenas ordning, färger och passager, startplatsen och bryggorna läses ur `prototyp/varldar/<id>/karta.js`, som skrivs för hand. Där står de bara en gång.

## Bilderna

| Fil | En bildpunkt | Innehåll |
| --- | --- | --- |
| `karta.png` | 20 enheter | Vitt är vatten, svart är land. Den bestämmer var båten kan åka |
| `terrang.png` | 40 enheter | Rött skog, grönt berg, blått myr |
| `vatten.png` | 40 enheter | Rött vass, grönt djup, blått salt |
| `nyans.png` | 40 enheter | Vattnets färg där det är djupt |
| `omraden.png` | 40 enheter | Områdets nr × 15 (Norden × 30). Land har samma nummer som närmaste vatten |

**Kanalerna betyder samma sak i alla världar**, så allt fungerar med spelets vanliga utseende:

- **Skog** (0–255): hur tätt träden står. De växer på land, minst 86 enheter från stranden.
- **Berg**: över 77 syns berg, runt 130 är klippa, över 190 ligger det snö.
- **Myr**: brun, blöt mark med starr. Under vatten gör den botten mörk och brun där det är grunt.
- **Vass**: upp till 40 blir bara näckrosor, däröver vass. Över 140 går det inte att kasta i.
- **Djup**: 0 vid stranden. Under 70 syns botten.
- **Salt**: 0 sött, runt 150 bräckt, 255 salt. Där det är salt blir det inga näckrosor.

## Vad varje värld använder

Det här behövs när en värld får ett eget utseende (`stil.css`, `twist.js` och shadern i `bat.js`).

| | Skog | Berg | Myr | Övrigt |
| --- | --- | --- | --- | --- |
| Nordamerika | Höstskog, tät i norr och runt Träsket, gles på prärien i mitten | Klippiga bergen i nordväst med snö, klippor runt Fallen och längs Laxfloden | Bäverdammen, Träsket och Everglades på Florida | Golfen och Floridakusten har ljus botten |
| Amazonas | Regnskog överallt, ända ner till vattnet. De långa öarna i den bruna floden har nästan ingen skog: det är sandöar | Anderna i väster med snö, klippor i Forsarna och runt Andersjön | Marken runt den översvämmade skogen, Näckrossjön och Deltat | Näckrosor (vass 20–43) över hela Näckrossjön. I Flodmötet går en skarp gräns mellan svart och brunt vatten i `nyans.png` |
| Afrika | Akacior: glest på savannen, tätt i regnskogen vid Kongofloden, en grön remsa längs Nilen och runt Okavangos öar | Kilimanjaro är det enda med mycket snö (runt 37000, 12000). Klippor i Victoriafallen, Malawisjön, Tanganyikasjön och vid Godahoppsudden | Papyrus: Papyruskärret, Okavango och runt Flodhästsjön | **Öknen är berg runt 50** (40–60) utan skog: Sahara, Arabien och Namib. Det är för svagt för att synas som berg, så i dag ser den ut som gräs. Färga den som sand |
| Korallhavet | Palmer på fastlandet, reven och öarna, mangrove ända ut i vattnet i Mangroven. **I vattnet: koraller** | Vulkanen (högst 183, så att det inte blir snö) och svarta klippor runt Vulkanön, fastlandets berg i väster | Mangroven. **I vattnet: sjögräs**, mest i Sjögräsängen | Sandrevlarna i område 2 har ingen skog. Blå hålet och Djuphavsgraven har egna, nästan svarta färger i `nyans.png` |
| Urtiden | Araukarior, ginkgo, kottepalmer, trädormbunkar och koltidens fjällträd, tätt i väster och glest i öster | Vulkanerna vid Vulkanhavet och kanten runt Meteorkratern. Lite berg (40–60) är öken: Saltöknen och Röda klyftan | Kolträsket och stränderna vid Ormbunkssjön | Kratern ligger i nordost och nås sist. Saltöknen är vit, Röda klyftan röd |

Koraller i vattnet (rött i `terrang.png` där `karta.png` är vatten) syns inte än. Shadern läser inte det röda i vatten, så det går att lägga till utan att Norden ändras.

### Fält i karta.js som bara är utseende

Kartan fungerar utan dem.

- `fall: [{ fran: [x, y], till: [x, y], bredd }]` i Nordamerika, Amazonas och Afrika. Vattenfall från kanten ovanför till vattnet nedanför. Där är det land i kartan, och båten tar kanalen bredvid. Ritas av `prototyp/varldar/fall.js`, som har fallets form i egna siffror.
- `vrak: [{ x, y, v }]` i Korallhavet. Vrak på grunt vatten i Skeppsvraket, med fören åt hållet `v`: segelfartyget, lastfartyget och trålaren, i den ordningen. Båten kan åka över dem. Ritas av `prototyp/varldar/vrak.js`, och bilderna görs av `karta/varldar/marken/vrak.py` (ljuset i dem följer `v`, så kör om den när ett vrak vrids).
- `vulkan: { x, y, r }` i Korallhavet. Kratern på Vulkanön. Ritas av `prototyp/varldar/vrak.js` (bilderna: `karta/varldar/marken/vulkan.py`), och inga träd växer innanför `r`.

## Reglerna för en karta

`test/varldskartor.js` kontrollerar allt det här.

- Varje område nås bara från området i `lasUpp.fran`, genom en enda öppning. Där ligger bommen, 700 till 2300 enheter bred, eller en bojlinje om `boj` är `true`. `passage` är en punkt mitt i öppningen. Båten kommer inte närmare land än 150 enheter.
- Båten når allt vatten i ett område när områdena på vägen dit är öppna. Ligger öarna för tätt öppnar `rita_varld.py` en farled mellan dem.
- Från starten är det 1800 till 9500 enheter till de första passagerna, alltså högst 50 sekunder med startbåten.
- Bryggan börjar vid stranden och är 430 enheter lång. Skeppet ligger tvärs över änden och behöver 1250 × 330 enheter fritt vatten. Går det inte föreslår `rita_varld.py` ett bättre ställe.
- Kartans yttersta 800 enheter ligger utanför bojarna.
- De fem bilderna väger tillsammans mindre än 1,5 MB.

## Rita om en karta

1. Ändra i `karta/varldar/<id>.py`. Alla mått är i tusental världsenheter. Verktygen (`ellips`, `flod`, `yta`, `sprid`, `o`, `passage`, `bojar`, `dela` och resten) är beskrivna i `rita_varld.py`. `v.fritt` är cirklar där inga öar får ligga: där får bossarna och kustområdena plats.
2. `python3 karta/rita_varld.py <id> --prova`, titta på bilden, och rita sedan på riktigt.
3. Kör verktygen i `server/` i den här ordningen. De ger samma resultat varje gång.

```
cd server
node verktyg/kuster.mjs --varld <id> --server       prototyp/varldar/<id>/kustdata.js (kustdata, gulddata) och src/varldar/<id>/kustdata.js
node verktyg/rutter.mjs --varld <id>                src/varldar/<id>/rutter.js, bottarnas rutter
node verktyg/platser.mjs --varld <id>               src/varldar/<id>/platsdata.js, zonerna för guld och diamanter
node verktyg/platsvagar.mjs --varld <id>            src/varldar/<id>/platsvagar.js. Behöver de två förra
node verktyg/bossar.mjs --varld <id> --server       bossplatser i kustdata.js och src/varldar/<id>/bossdata.js. Använder rutterna om de finns
```

Verktygen håller kustområden, guldplatser, bossar och rutter borta från bryggorna och skeppen (`bryggor` i `karta.js`), så kör om dem om en brygga flyttas.

Utan `--server` skriver `kuster.mjs` och `bossar.mjs` bara spelets del. Utan `--varld` gäller allt Norden.

4. `node test/varldskartor.js <id>` och `node test/varldar.js data <id>`. Öppna sedan världen: `http://localhost:8080/?varld=<id>`.
