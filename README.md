# Fiske

Ett enkelt 2D-fiskespel för mobil och iPad. Spelet ska vara lätt att förstå, med stora tydliga knappar och svensk text, så att även äldre och pensionärer kan spela det. Inspirationen är spel som Dredge: man åker runt med en båt och fiskar.

Designen är inte spikad än. Just nu finns en prototyp för att prova fiskarna, de sällsynta varianterna och animationerna.

## Vad finns i repot

| Mapp | Innehåll |
| --- | --- |
| `prototyp/` | Den spelbara prototypen (HTML, CSS och JavaScript, inga byggsteg). |
| `fiskar/` | Ritningarna till alla fiskar i de sex världarna, sagofiskarna och bossarna, och ritmotorn som målar dem med fjäll, gälar och riktigt ljus (`fiskar/verktyg/ljus`). Se `fiskar/LASMIG.md`. |
| `android/` | Android-appen för Google Play, som visar spelet i helskärm. Se `android/LASMIG.md`. |
| `server/` | Servern (Cloudflare) som gör att spelare ser varandras båtar och samma guld- och diamantplatser. Se `server/LASMIG.md`. |
| `kuster/` | Skärmbilder av kustområdena, se nedan. |
| `dashboard/` | Melvins privata sida för att se och hantera spelare och bottar. Se `dashboard/LASMIG.md`. |
| `bakgrunder/` | Programmen som bygger bakgrunderna bakom fiskarna i 3D, och bilder före och efter. Se `bakgrunder/LASMIG.md`. |
| `byte/` | Fiskhandlaren: programmen som bygger honom och ståndet i 3D och tar bilderna till spelet, samt film och skärmbilder. Se "Fiskhandlaren". |
| `fiskdesign/` | De allra första fiskdesignerna. |
| `live/` | Skärmbilder på hur liveeventen ser ut. |
| `prishopp/` | Rörliga bilder på hur priset hoppar uppåt, hur vikten räknas upp på fångstkortet, hur ett tryck snabbar på det och två hoppar över det, och hur Behåll och Sälj kommer fram efteråt. |
| `boss/` | Film och skärmbilder på bossarna. |
| `droppar/` | Film och bild på vattendropparna när fisken dras upp, före och efter. |
| `haj/` | Film och skärmbilder på vita hajen, tagna innan den dyraste fisken blev skyddad. |
| `natur/` | Träden, vassen, marken och molnen i 3D-vyn och på kartan: programmen som gör bilderna, samt film och skärmbilder. Se `natur/LASMIG.md`. |
| `batdesign/` | Båtens utseende: hur det fungerar, vilka filer det är och hur man lägger till något. Film och skärmbilder. Se `batdesign/LASMIG.md`. |
| `samlingar/` | Film och skärmbilder på pokalerna för hela samlingar. |
| `pokalbonus/` | Bild och film på hur pokalerna höjer priset på fångstkortet. |
| `utrustningsbonus/` | Bild och film på hur spöna, betena och båtarna man har köpt höjer priset på fångstkortet, och på procenten som ökar i Butiken. |
| `bossbonus/` | Bild och film på hur en fångad boss simmar runt sin procent och slår ner den i priset. |
| `artbonus/` | Bild och film på hur samlarkortet höjer priset när man fångar en ny art. |
| `summabonus/` | Bilder på hur bonusarna smälter ihop till en enda procent på fångstkortet, och de fem utseendena. |
| `knappbyte/` | Film och bild på hur Kasta, Vänta och den gula fiskknappen går över i varandra. |
| `svep/` | Film och bild på hur man sveper ner fisken i båten, och provsidan där man kan testa det (`prov/`). |
| `turbo/` | Film och bild på båtens turbo. |
| `sprak/` | Film och bild på spelet på engelska. |
| `pengahog/` | Film och skärmbilder på pengahögen som visar vad en fisk är värd. |
| `balans/` | Simuleringen som räknar ut speltiden och hur ofta man får sällsynta fiskar (`simulera.js`), samt film och bilder på den nya balansen, se "Från början till slut". |
| `akvarium/` | Programmet som gör sakerna i akvariet (`rita_tank.py`, körs i Blender): växterna, stenarna, roten, skattkistan, filtret, sanden och bänken. Bilderna ligger i `prototyp/img/tank/`. Film och skärmbilder på akvariet, och filmen på helskärmen (`helskarm.mp4`). Se "Akvariet". |
| `faglar/` | Programmet som bygger svanen, svanungen och måsen i 3D och tar bilderna av dem till kartan, se "Väder och liv på sjön". |
| `butik/` | 3D-modellerna av betena (`beten.js`) och skriptet som tar deras bilder till butiken (`bilder.cjs`), samt skärmbilder. |

## Prototypen

Öppna `prototyp/index.html` i en webbläsare. Prototypen har flikarna:

- **Fiska**: tryck på Kasta och få en fisk.
- **Butik**: köp spön, beten och båtar. Flikarna är samma pärmflikar som i Index (`.parmflikar` i `style.css`), med bilder i `prototyp/img/flik/` (fliken Beten visar masken). När man byter flik står kortet överst kvar och byter färg, och det som hör till fliken glider i sidled (`prototyp/parmflikar.js`, test: `node test/parmflikar.js`). Ett nytt bete behöver en modell i `butik/beten.js`: kör sedan `node butik/bilder.cjs` och `node test/beten.js`. Det man använder är en smal rad. Nästa sak har staplar för hur mycket bättre den är (`EGENSKAPER` i `butik.js`), och en mätare för hur mycket man har sparat tills man har råd. Resten av listan är bara skuggor (`skuggor` i `butik.js`), och har man det bästa står det i text. En prick på fliken Butik visar att man har råd med nästa sak, tills man har tittat (`prick`, `S.butikSett`). I de andra världarna har flikarna bilder på världens egna saker.
- **Hinken**: behåll eller sälj det du fångat. En fisk per rad, så att flera syns på en gång. Sälj alla är Ångra i tio sekunder efteråt (`angraSalj` i `app.js`), så länge pengarna finns kvar. Är akvariet fullt står det Fullt på knappen. Långa namn blir mindre i stället för att brytas (`namnrad` och `matNamnen`, även i akvariet).
- **Index**: alla 124 arter och vilka varianter du har hittat. Det lila kortet Profil öppnar profilen med namn, level och speltid (`profil.js`), som i spelet bara visas där. Andra spelare ser namn och level om de trycker på ens båt (`online.js`). Statistiken ligger bakom en egen knapp bredvid. Trycker man på en fisk som saknas står det i vilka vatten den finns (`finnsHar` i `app.js`), med de öppna sjöarna först och knappen Åk dit (`Samlingar.akDit`), och det syns även när fisken är fångad. När alla arter i världen är fångade hänger ett diplom med spelarens namn först bland troféerna (`diplom` i `samlingar.js`). Titeln under namnet i profilen växer med nivån (`TITLAR` i `profil.js`). Bilderna på sjöarna är tagna ur kartan: kör `node prototyp/verktyg/rita_sjobilder.js` när en sjö ändras.
- **Testa**: välj exakt vilken fisk och variant du vill se.
- **Inloggning**: första gången väljer man ett namn och ett lösenord, och sedan kan man spela samma spel på telefonen och datorn (`prototyp/konto.js`, servern i `server/src/konton.js`). Logga ut finns i profilen. Se Kontona i `server/LASMIG.md`. Test: `node test/konto.js`. Man spelar på en enhet i taget: öppnar man spelet på datorn sparar telefonen det sista och pausar. Har man spelat på båda utan nät slås spelen ihop (`prototyp/slaihop.js`, `node test/slaihop.js`).
- **Båt**: sjön sedd uppifrån, tryck på vattnet så åker båten dit. Vid en låst sjö visar fiskekortet en bild av sjön, fiskarna som man inte har än och vad som krävs (`omraden.js`). I ett helt nytt spel visar en hand var man ska trycka: på vattnet, på Kasta och på den gula knappen när det nappar. När den första fisken är på väg upp är den borta för alltid (`hand.js`, `S.hand`). Handen är en 3D-bild med skuggan för sig: ändra formen i `prototyp/verktyg/rita_hand.js` och kör den. Test: `node test/hand.js`.
- **Medan man fiskar** är flikarna och pengarna undan och Vänta är en genomskinlig knapp, så att hela vyn syns (`fritt()` i `pov3d.js`). Kasta, Vänta och den gula fiskknappen går mjukt över i varandra (`knappbyte.js`): en kopia av den gamla knappen tonas bort medan båda rör sig till den nya platsen. Den riktiga knappen går att trycka på hela tiden. Ändras hur knappen ser ut i ett läge räcker det att ändra CSS:en. Test: `node test/knappbyte.js`. Uppe till höger syns vilka arter som saknas i sjön medan man väntar (`Samlingar.saknas`).
- **Billiga fiskar utan procent**: är fisken värd mindre än 100 kr (`Fiske.procentFran` i `app.js`) räknas priset rakt upp och knapparna kommer direkt. Pokaler, utrustning, regn och de andra bonusarna ingår i priset som vanligt, men visas inte. Bakom ett kort får vyn bara stå still om den är suddig (`bakomKort()` i `bat.js`), annars ser det ut som att spelet har fryst.
- **Flötet**: färgerna väljs under Ändra utseende på båten (`FLOTEN` i `batstil.js`), alla är fria. Det kastas lite åt vänster, så att det inte hamnar bakom spöet (`pov3d.js`).

Sidans namn står överst bredvid pengarna (`SIDOR` och `passaRubrik` i `app.js`). Ryms det inte står det i kortet under i stället (`.sidnamn`). Typsnittet Nunito ligger i `prototyp/typsnitt/`, så spelet hämtar inget från Google. Bilden som syns när man skickar länken är `prototyp/ikon/delning.jpg` (`og:image` i `index.html`).

`node test/menyer.js` provar fiskekortet på alla skärmar, butiken, Index och den fria vyn. `node test/vardag.js` provar Ångra, billiga fiskar utan procent, pricken på Butik, Åk dit, maten och flötet.

## Sällsynthet

Varje fisk kan få upp till tre sorters modifieringar, som multiplicerar priset:

- **Storlek**: Liten, Stor, Gigantisk, Kolossal, Astronomisk, Galaktisk.
- **Utseende**: Mörk, Albino, Silvrig, Fläckig, Glittrig, Kristall, Guldig, Glödande, Regnbåge, Diamant, Norrsken.
- **Ursprung**: Vild, Djuphavs, Frusen, Spöklik, Uråldrig, Månfisk, Stormfödd, Mytisk, Kunglig, Gudomlig.

Den sista i varje grupp är nästan omöjlig att få (1 på 25 000 fiskar med startutrustningen, som bäst ungefär 1 på 3 000). De är en bonus: de visas som ??? i indexet tills man fångat en och räknas inte in i kombinationerna eller det som krävs för ett guldigt artkort.

### Från början till slut (balansen)

I ett nytt spel är nästan alla fiskar vanliga, och varje bättre spö och bete gör det sällsynta vanligare. Med det bästa spöet och betet är chanserna precis de som står i tabellerna i `app.js`. Allt finns i `prototyp/sallsynt.js`.

- **Kurvan**: `BORJAN` säger hur mycket ovanligare varje sort är med startutrustningen. Med Bambuspöet är ungefär var 30:e fisk "Sällsynt fångst!" eller finare, med Haspelspöet var 10:e, med Havsspöet var fjärde och med Legendspöet fyra av fem. Kurvan räknas ut från spönas och betenas egna tal, så en värld med andra spön får samma kurva. Arterna och kustområdena följer med, men mindre.
- **Guld- och diamantplatser** gångrar turen som förut och är därför värda mest i början.
- **Otur**: efter 30 fiskar i rad utan något sällsynt ökar turen lite för varje fisk (`OTUR`, `S.otur`). Det syns inte i spelet.
- **Gamla sparade spel har kvar sina gamla chanser.** Bara nya spel har `S.balans = 2`. Saknas fältet och något är fångat räknas spelet som gammalt. Ta aldrig bort den regeln: en spelare med Havsspöet skulle tjäna drygt 60 % mindre.
- **Priserna** i `utrustning.js` och `omraden.js` är satta så att allt är köpt efter ungefär 28 timmar i ett nytt spel. De får sänkas men inte höjas, så att det aldrig blir dyrare för dem som redan spelar.
- Simulera: `node balans/simulera.js 40` (nytt spel) och `GAMMAL=1 node balans/simulera.js 40` (gammalt sparat spel). `OTUR=0` räknar utan hjälpen vid otur, `BORJAN='{"sallsynt":0.1}'` provar andra tal och `FIL=namn.json` sparar allt som spelarna fångade och köpte. Spelaren går till fiskhandlaren när det ligger tio fiskar i hinken och han har vilat klart; `BYTE=0` räknar utan honom och `BYTE=24 BYTE_ALLT=1` sparar alltid till en full hink.
- Test: `node test/sallsynt.js`. Det provar också att spelet och simuleringen räknar lika. Film och bilder: `balans/bilder/`.

### Bakgrunderna bakom fiskarna

Varje ursprung, Galaktisk, sagofiskarna och de största fiskarna i de andra världarna har en egen bakgrund, byggd och fotograferad i 3D (`bakgrunder/LASMIG.md`). `prototyp/fiskbakgrund.js` har en rad per bakgrund och `prototyp/fiskbakgrund.css` det som rör sig: regn, blixtar, dimma, gnistor och djur. På fångstkortet är bilden 1020 × 618 med lagren var för sig, i hinken och akvariet är allt en enda liten bild (`mini.webp`), så att många kort inte kostar något.

Mellan bilden och fisken ligger ett mjukt ljus och en suddig skugga (`prototyp/fiskskugga.css`), så att fisken syns bättre (`fiskskugga/fore-efter.jpg`). Skuggan är fiskens egen form och ritas en gång. Suddet ligger aldrig på det som rör sig, bara innanför. Skuggor hör hemma där, inte i filtret på `.fv-fish`: det är till för varianternas färgade sken.

Kortet runt fisken i Hinken, i Akvariet och när man fångar den är gjort av ett material som passar bilden: runstenen är av granit, det frusna kortet av is, det kungliga av sammet (`prototyp/kortyta.css`, bilderna i `prototyp/img/kort/`). De ritas av `bakgrunder/kort.py` och beskrivs i slutet av `bakgrunder/LASMIG.md`. Ytan står alltid stilla och är en enda bild per kort, så att många kort inte kostar något. På fångstkortet syns det i bandet, kanten och skenet hur sällsynt fisken är. Texten på korten har alltid minst 4,5 i kontrast mot ytan.

## Båtens utseende

I Butik, under Båtar, designar man sin båt i 3D med färger, mönster, flaggor, troféer och prylar (`prototyp/batstil.js`). Sakerna låses upp genom att spela, och några köps: 64 i Norden, och ungefär 30 nya i varje annan värld (`prototyp/batvarldar.js`), som låses upp av det man gör där. Inget gör båten bättre. Allt om det står i `batdesign/LASMIG.md`. Test: `node test/batvarldar.js` och `node test/batstil.js`.

## Pokaler för hela samlingar

Har man fångat alla arter som finns i en sjö får man sjöns pokal, och varje pokal gör alla fiskar man fångar värda 5 % mer, för alltid och i alla sjöar (`BONUS` i `prototyp/samlingar.js`). Procenten läggs ihop, så alla åtta pokaler ger 40 %. Det gäller även bossar och sagofiskar, men inte fiskar man redan har fångat.

- En art räknas var man än fångade den. Gamla sparade spel får därför sina pokaler direkt, utan firande.
- Det syns bara på fyra ställen: fliken **Troféer** i Index, en rad när man får en ny art, firandet när sjön blir klar, och sjöns namn i guld när man åker in i den.
- **Åk dit**: på bladet för en sjö som inte är klar finns en knapp som skickar dit båten av sig själv (`akTillSjo` i `bat.js`). Den stannar en bit in i sjön, där det är öppet vatten. Är båten redan i sjön står det "Du är här". Är sjön låst åker båten till bommen eller bojlinjen, där fiskekortet öppnas (`akTillPort` i `omraden.js`). Är sjön framför bommen också låst finns ingen knapp.
- Pokalerna sparas i `S.pokaler` och försvinner aldrig, inte ens om en sjö får fler arter senare.
- Pokalerna är riktiga 3D-modeller (`prototyp/pokal3d.js`) och går att ställa var som helst i en 3D-vy med `Pokal3D.bygg()`. Fisken formas av artens vanliga bild. Bilderna i `prototyp/img/pokal/` ritas av `node prototyp/verktyg/rita_pokaler.js` (en annan värld: med världens id efter).
- **Bonusen syns på fångstkortet** (`prototyp/pokalbonus.js`). Priset räknas först upp till vad fisken är värd utan pokalerna (`f.pokal`, sätts av `medBonusar()` i `app.js` och tas bort när kortet visas, så den sparas aldrig). Sedan ställer sig spelarens egna pokaler i en krona ovanför prisrutan och slår ner en i taget. Var och en höjer lappen bredvid ordet Värd med 5 % och lyfter priset en bit. En pokal tar en halv sekund och åtta drygt en (`FART`). Världspokalerna kommer sist. Bonusen är alltid minst en krona. Test: `node test/pokalbonus.js`.
- **Flera bonusar på samma fisk** spelas efter varandra i den ordning de har lagts på priset: pokalerna, utrustningen, en ny art, området, Lyckopriser och regnet. Listan står i `visaFangst()` och vad en ny bonus måste kunna står ovanför `raknaPris()`. Lapparna kommer från `Regnbonus.lapp()`: när nästa kommer krymper den förra till sin ikon.
- **En enda procent till slut** (`prototyp/summabonus.js`). Har fisken två bonusar eller fler förvandlas lapparna till en enda när den sista har landat: de lyfter ur prisrutan, ställer sig i en ring ovanför, snurrar fortare och fortare och smälter ihop till en lapp med totalen. Precis då hoppar den upp **en procent för varje bonus**, och det sprutar i bonusens färg. Sedan slår den ner bredvid ordet Värd och lyfter priset det sista. Det tar mellan två och en halv och tre och en halv sekunder, längre ju större procenten är.
  - Totalen är procenten på lapparna lagda på varandra, så +10 %, +9 % och +20 % blir +44 %. Tre bonusar ger tre procent till: +47 %. En procent är en procent av priset utan bonusar, minst en krona, så siffran är precis så mycket som priset har stigit. Alla pokaler räknas som en bonus. En ensam bonus ger inget extra. Utrustningen är med på nästan varje fisk, så den räknas med men får dem inte att smälta ihop: det behövs två till.
  - Det läggs på av `Summabonus.ge()` när fisken är uppe, efter de andra bonusarna (`f.ihop`, tas bort när kortet visas, så det sparas aldrig). Hur mycket det är står i `PER`. En fisk från dashboarden med bestämt värde är fortfarande värd precis det.
  - **Hoppen:** lappen flyger upp och slår i en gång för varje procent, fortare och högre för varje gång. I det sista hoppet slår den en volt. Tiderna står i `hopptid()`.
  - **Ju större procent, desto finare lapp.** Det är hela lappen som byts ut, inte bara kanten, och den har rätt utseende från början. Gränserna, storleken och färgerna på det som sprutar står i `NIVAER` i `summabonus.js`, och materialen är `.su-n0` till `.su-n4` i `summabonus.css`.

    | Total | Lappen | Mer som händer | Så ofta i Norden |
    |---|---|---|---|
    | under 30 % | grön och slät | gnistor | de flesta de första timmarna, sedan var sjunde |
    | från 30 % | blått siden som skimrar | sken och glimmer | vanlig |
    | från 50 % | lila glitter som tindrar | mer sken och glimmer | vanlig efter halva spelet |
    | från 75 % | blankt guld med ett svepande blänk | strålar, kortet skakar till | en fisk på 150 |
    | från 100 % (värd dubbelt) | pärlemor, regnbågens ljusa färger flyter genom hela lappen | strålar, bakgrunden mörknar, konfetti | en fisk på 500 |

    Går ett av hoppen över gränsen, till exempel från 49 till 50 %, byter lappen utseende mitt i hoppet. I slutet av Korallhavet och i Urtiden, med nästan alla pokaler, är guld och pärlemor vanliga.
  - En ny bonus ska använda `Regnbonus.lapp()` och läggas till i `priserna()` i `summabonus.js`. Hoppar man över animationen (två tryck på skärmen) innan de har slagits ihop visas totalen direkt, och hela värdet betalas alltid.
  - Test: `node test/summabonus.js`. Speltiden utan det extra: `IHOP=0 node balans/simulera.js 24` (ingen märkbar skillnad, 23,0 timmar både med och utan).

  ![Lapparna lyfter, blir en enda på 44 %, hoppar till 47 % och lyfter priset](summabonus/en-procent.jpg)

  ![De fem utseendena: grön under 30 %, siden från 30, glitter från 50, guld från 75 och pärlemor från 100 %](summabonus/fem-utseenden.jpg)
- Test: `node test/samlingar.js`. Speltiden utan bonusen: `POKAL=0 node balans/simulera.js 30`.

## Priset hoppar uppåt

Priset på fångstkortet räknas upp i hopp, och varje hopp är större än det förra. En fisk värd 2 000 kr stannar vid ungefär 400 och 700 kr innan den når 2 000 kr. Allt finns i `raknaPris()` i `prototyp/app.js`, och ljuden i `hopp` i `prototyp/ljud.js`.

- Antalet hopp följer bara priset: under 100 kr räknas det rakt upp, från 100 kr blir det 2 hopp, från 1 000 kr 3 och sedan ett till för varje siffra. Många hopp betyder alltså alltid att fisken är värd mycket.
- Siffrorna rullar som i en pengaräknare upp till varje stopp (`rakneverk()`). Hjulen stannar från vänster till höger. Talet som visas just nu står i `data-varde` på siffran, för kod som vill följa med.
- Pausen efter varje hopp är 62 % av den förra, så det går fortare och fortare. Hur stora hoppen är ställs in i `HOPP`.
- Stoppen varierar lite från gång till gång. De räknas ut från slutpriset, så de avslöjar inget om hur mycket varje egenskap är värd.
- Behåll och Sälj syns först när hela priset är framme, se nedan. Fisken sparas eller betalas i samma ögonblick som man trycker, alltid med hela sitt pris (`f.pris`) och aldrig med talet som står på kortet. Skulle en knapp ändå tryckas medan priset räknas upp rusar det till hela summan och står stilla drygt en halv sekund innan kortet försvinner.
- Vikten bredvid räknas upp samtidigt med samma hjul (`raknaVikt()`), men rakt från noll till hela vikten, utan hopp och utan eget ljud. Den är alltid klar senast när priset är det, och rusar till hela vikten om man trycker på en knapp.
- Trycker man på skärmen medan det räknas spelas resten 3,5 gånger så fort (`FORT` i `prototyp/kortklocka.js`): hoppen, vikten och alla bonusar syns fortfarande, och kortet ligger kvar så att man kan välja Behåll eller Sälj när man har sett vad fisken är värd. **Trycker man en gång till medan det går fort hoppas resten över**: priset, vikten och procenten är framme i samma ögonblick, och knapparna faller ner direkt. När hela priset är framme är farten vanlig igen, och nästa kort börjar i vanlig fart. Det gäller först när kortet har landat, så trycket som drog upp fisken räknas inte. En ny bonus behöver raden `const { performance, setTimeout, clearTimeout } = window.KORTKLOCKA || window;` först i sin fil för att följa med. Test: `node test/snabbspola.js`.
- **Knapparna kommer fram när värdet är klart** (`prototyp/valknappar.js`, Melvin 2026-12-24). Behåll och Sälj är två skyltar som sitter fast under rutorna Vikt och Värd: de fälls ner efter varandra, gungar till och får ett ljus svept över sig, med lite vatten från Behåll och några mynt från Sälj. `raknaPris()` säger till med `vidFramme()` när hela priset syns, och en kvarts sekund senare faller de (`VILA`), eller direkt om man har hoppat över uppräkningen. Skulle något gå fel med en bonus kommer de fram ändå (`SENAST`).
  - **Inget tomt rum innan dess.** Kortet slutar direkt under Vikt och Värd tills knapparna kommer (`.vk-trang` på `.fangst`). Då knuffas nederkanten ner av skyltarna, fjädrar till och stannar. Överkanten och allt man läser står stilla. På det liggande kortet är det fisken som bestämmer höjden: där står rutorna mitt i utrymmet så länge och glider upp när knapparna behöver plats, och fiskens bild växer med kortet.
  - Storleken räknas ut av `passa()` med knapparna på plats, så kortet krymper inte när de kommer. Så länge de saknar plats står det i `kort.dataset.vaxer` hur många pixlar kortet kommer att växa. Det som ställs ut runt kortet ska räkna med det, som pengahögen (`varde.js`) och ikonerna (`ikoner()`).
  - Den som trycker fort för att snabba på ska inte råka sälja fisken. Knapparna tar därför emot tryck först när de har fallit ner (`TRYGG`), och trycker man om och om igen väntar de på en paus på drygt en kvarts sekund (`LUGN`), men högst två sekunder (`LANGST`).
  - Så länge väntar man på dem, räknat från att kortet har landat: knappt en sekund för en fisk värd 46 kr, drygt 2 sekunder för 340 kr, knappt 3 för 2 300 kr, 4,5 med regnets bonus, 9 med regn och två pokaler och drygt 16 med alla fem bonusarna. Trycker man en gång direkt tar det 0,4 till 1,1 sekunder utan bonusar, 1,7 i regn, drygt 3 med regn och två pokaler och drygt 5 med alla fem. Trycker man två gånger kommer de på en gång.
  - Test: `node test/valknappar.js`. Den som filmar eller provar kortet: `.vk-gomd` på `.knappar` betyder att de inte syns, `.vk-last` att de inte går att trycka på än.

  ![Kortet slutar under Vikt och Värd medan priset räknas upp, och växer sedan neråt när Behåll och Sälj fälls ner](prishopp/plats.jpg)

- `node test/prishopp.js` trycker på båda knapparna vid olika tidpunkter och kontrollerar priset och vikten (behöver Playwright).

## Fiskhandlaren

Knappen **Byte** i Hinken, bredvid Sälj alla. En fiskhandlare kommer fram över hela skärmen, väljer några av fiskarna och ger en annan fisk tillbaka. Reglerna står i `prototyp/bytesregler.js`, och knappen och scenen i `prototyp/byte.js` och `byte.css`.

* **Fisken kan bli värd mindre.** Det är meningen, och ett undantag från principen att spelaren aldrig kan göra dåliga val. Ungefär vart tredje byte blir lite sämre (nästan hälften i början, när man byter några få). I snitt blir fisken 4 % mer värd än det han tog om man bara har två fiskar, 13 % mer med åtta och 22 % mer med en full hink på 24 (`PASLAG`). Det lönar sig alltså att spara ihop fiskar.
* **Ibland har man tur** (`TUR`). Ungefär vart tionde byte är ett *fynd*: fisken är värd ungefär dubbelt så mycket som det han tog, och oftast finare än den finaste av dem. Ungefär vart hundrade är en *skatt*: fem till tio gånger så mycket, och legendarisk om värdet räcker till det. Chanserna blir lite större för varje nivå han går upp, är hälften så stora med bara två fiskar, och ingen har tur med fiskar som han själv har gett. Snittet är detsamma som i `PASLAG`: de vanliga bytena är lite sämre i stället (`utfall`). Spelet visar aldrig chanserna, men båda har egna animationer. Prova: linda in `Bytesregler.valj` så att den ger `tur: 'skatt'` och `kvot: 8`, som i `test/byte.js`.
* **Han väljer själv**, på sjutton olika sätt (`INFALL`): alla, bara småfisken, varannan, en av varje sort, de tyngsta, alla abborrar och så vidare. Oftast blir det många, högst 24.
* **Humöret** (`HUMOR`) lottas varje gång. Det styr vad han säger, hur han helst väljer och hur mycket värdet kan svänga, men inte snittet.
* **Han tar alla fiskar**, även dem han själv har gett, så att det aldrig är oklart vad som går att byta. För att det inte ska gå att byta sig uppåt i kedja och lägga en hur dyr fisk som helst i akvariet gäller påslaget och chansen till en finare fisk bara den del av värdet som är ny för honom (`farskt`), och hans egna fiskar är i snitt värda 90 % andra gången (`EGEN`). Spelaren märker inget av det. Bara bossar och sagofiskar rör han inte.
* **Legendariska fiskar** tar han en i taget, och då får man oftast en legendarisk tillbaka.
* **Han går upp i nivå**, fyra gånger (`NIVAER`, `S.handlare`): från fiskhandlare till skeppare, kapten, amiral och fiskarnas kung. Han har en egen nivå i varje värld (`EGET` i `sparning.js`) och börjar om från början i en ny. Det är hemligt. Ingenting i spelet får visa att det finns nivåer eller hur nära det är, det bara händer när man trycker på Byte. För varje nivå blir fisken lite mer värd i snitt (3, 6, 10 och 15 %), de dåliga bytena färre och chansen till en finare fisk större. Varje byte ger 0,17 till 1 poäng efter hur mycket nytt han fick, så det går inte fortare med många små byten eller genom att byta samma fisk fram och tillbaka. Nivån gäller redan det bytet, och animationen (`UPPGANG` i `byte.js`) visas en enda gång: stängs spelet innan den har visats, eller är de nya kläderna inte hämtade än, kommer den nästa gång. Prova: `SPEL.S.handlare = { poang: 30, niva: 0, sedd: 0 }` (poängen för nivåerna är 30, 85, 170 och 300) och tryck på Byte.
* **Vila** efter varje byte, mellan 20 sekunder och 2 minuter (`VILA`, `S.bytesTid`, `S.bytesVila`). Längden följer hur mycket fiskarna han tog är värda jämfört med vad spelaren brukar fånga på en minut på sin level (`PER_MINUT` i `app.js`): tog han fisk för 1,5 minuters fiske eller mer blir det hela 2 minuter. Fisken får man direkt, det är nästa byte som får vänta. Så länge är knappen grå och räknar ner (`ritaKnapp`), och tiden går även när spelet är stängt.
* **Bonusarna på hans fisk** är de som inte har med själva fisket att göra: pokalerna, utrustningen och en ny art, med samma animationer som på en fångad fisk, men aldrig regn, område eller Lyckopriser. Fiskarna han tog är redan värda mer för pokalerna och utrustningen, så de ingår redan i hans pris. Kortet visar bara hur mycket av priset som är deras (`medBonusarnaI` i `app.js`). Lades de på en gång till skulle samma fisk bli upp till 40 % dyrare för varje byte. En ny art gör däremot fisken 5 % mer värd på riktigt, och 2 % till när den smälter ihop med pokalerna. Det händer en gång per art. Test: `node test/byte.js bonusar`.
* **Annars går knappen alltid att trycka på.** Går det inte att byta, till exempel för att hinken är tom, kommer han fram och säger varför i pratbubblan (`nej`).
* **Arten** lever alltid i en sjö som är upplåst, och räknas i Index som en fångad fisk. I nya spel är det svårare att få finare fiskar i början, precis som på kroken.
* **Animationen** har fyra delar: han kommer, han väljer, han skakar lådan och han ger. Den lottas varje gång (`regi`): han kan titta upp över disken, komma från sidan eller gäspa, ångra sig om en fisk, och ibland hoppar lådan till och ljuset blir finare när man trodde att det var klart. Vid en skatt börjar lådan röra sig av sig själv, det mörknar och ljuset klättrar genom alla färger innan locket flyger av (`skatten`). Ett tryck hoppar till nästa del. Trycker man inte spelas alla i rad, på ungefär femton sekunder. Prova en viss variant med `Byte.prova = { in: 'titt', angrar: 'inte', extra: true, kika: true }`.
* **Sparat direkt.** Bytet är klart när man trycker på knappen, så inget försvinner om spelet stängs mitt i.

Speltiden för att köpa allt i ett nytt spel, simulerad med 20 till 40 spelare åt gången (medianen, som kan slå fel på ungefär en timme): 27 timmar utan honom, 28 om man byter vid varje tionde fisk och ser hela animationen, och 24 till 25 om man alltid sparar till en full hink. Fynden och skatterna ändrar inte speltiden. Den som lägger tillbaka hans fiskar i hinken och byter dem om och om igen blir klar lika fort som den som byter som vanligt, så det lönar sig inte (`KEDJA=8` framför `node balans/simulera.js`). Den som sparar till en full hink får sin första skatt efter några timmar, och får se de fyra nivåerna efter ungefär 2,5, 7, 13 och 20 timmars spelande.

Bilderna görs av `byte/rita_handlare.py` och `byte/rita_stand.py` (Blender via `pip install bpy`, och `scikit-image`). Armarna har egna bilder (`h-…`), så att de kan ligga ovanpå lådan: det som lådan skymmer är genomskinligt i dem, och skuggan faller bara på lådan. Kör därför `rita_stand.py` först. `NIVA=1` till `NIVA=4` före `rita_handlare.py` ritar honom i kläderna för den nivån, till `img/byte/n1` till `n4`. Spelet hämtar bara kläderna han har på sig, och nästa nivås när den är på väg. Testet är `node test/byte.js`.

![Bytet från knappen till kortet](byte/delar.jpg)

Kläderna i de fem nivåerna, och hur det ser ut när han blir kung. Filmen är `byte/nivaer.mp4`.

![Nivåerna och animationen](byte/nivaer.jpg)

## Kustområden

Då och då växer det fram ett område längs en strand där en viss sorts fisk är vanligare. Formen följer stranden och rör sig hela tiden, och utseendet visar vad som finns där. Ingenting står i text. Kasta-knappen och vattnet i 3D-vyn får områdets färger.

![Alla 18 sorter](kuster/alla-18.jpg)

| Område | Vanligare där | Så ser det ut |
|---|---|---|
| Jättehålan | Stor, Gigantisk, Kolossal, Astronomisk | en djup, mörk håla med väldiga fiskar |
| Tångskogen | Vild | grön tång som vajar, fiskar som hoppar |
| Bläckviken | Mörk | svart bläck som sprider sig |
| Vita viken | Albino | mjölkvitt vatten med vita fiskar med röda ögon |
| Silverstimmet | Silvrig | silverfjäll som blänker |
| Prickviken | Fläckig | gult vatten med bruna prickar |
| Glitterviken | Glittrig | rosa vatten med stjärnor |
| Djupet | Djuphavs | svart djup med lyktfiskar och bubblor |
| Kristallkusten | Kristall | kristaller som växer ut från stranden |
| Isviken | Frusen | isflak och snö |
| Mareldsviken | Glödande | lysande strimmor |
| Spökdimman | Spöklik | dimma som väller in över land |
| Regnbågsviken | Regnbåge | regnbågsband |
| Runviken | Uråldrig | stenar med glödande runor |
| Månviken | Månfisk | en måne som speglas i natten |
| Stormviken | Stormfödd | regn, vågor och blixtar |
| Trollvirveln | Mytisk | lila virvlar med stjärnor |
| Kungsviken | Kunglig | röd sammet med guld och kronor |

- Fisken lottas precis som vanligt. Sedan får den ibland områdets egenskap (`andel` i `SORTER`, `prototyp/kuster.js`), men bara om den är finare än den som lottades. Ett område kan alltså aldrig göra en fisk sämre. Ju finare egenskap, desto ovanligare område och desto lägre andel.
- Var och när de kommer räknas ut ur klockan, så alla spelare ser samma och ingen server behövs. Varje sjö har en eller två platser (`SAMTIDIGT`), och på varje kommer det ett nytt område ungefär var 26:e minut (`PASS`) som ligger kvar i 6 till 9 minuter. Det försvinner aldrig medan båten ligger där.
- Ett område räcker till 3–6 fångster för varje spelare (`FANGSTER`) och drar ihop sig mot båten för varje. Det som är uppfiskat minns i `localStorage` under `fiske-kuster`, inte i det sparade spelet.
- På natten (`dygn.js`) mörknar områdena som allt annat, men sorterna med `lyser: true` i `SORTER` (till exempel mareld, runor och månen) syns nästan lika starkt som på dagen: [så ser alla ut på natten](kuster/pa-natten.jpg).
- Guld- och diamantplatserna (nedan) går före: där en sådan ligger kommer inget kustområde. Växer den fram där båten redan ligger i ett område gäller båda, och knappen visar guld eller diamant.
- Ungefär 4,3 % av kasten hamnar i ett kustområde, nästan lika många som på guld (5,1 %) (`node server/kusttest.mjs`). Alla områdena, även guld och diamant, är sedan 2026-12-23 en tredjedel färre än de var från början men ungefär 10 % bättre. Fiskarna därifrån är dessutom värda 5 % mer (se Områdesbonusen). Speltiden med och utan: `node balans/simulera.js 100` och `KUST=0 node balans/simulera.js 100`.
- Melvin ser dem i dashboarden och kan lägga ut egna där.
- Prova: skriv `Kuster.prova('frusen')` i webbläsarens konsol, så läggs ett på den närmaste stranden. Namnen på sorterna står i `SORTER`.

### Guld- och diamantplatserna

Guld och diamant ligger också längs stränderna och följer kusten, och de är lugna: genomskinligt gyllene eller ljusblått slipat vatten som glider långsamt, med mjuka kanter och några få fiskar och glimtar. En första version med blankt guld, mynt och stora diamanter var för extrem.

- En plats räcker till 2–7 fångster. Man ser hur många som är kvar: få fångster är en liten, blek plats och många är en stor, färgstark. Den drar ihop sig mot båten för varje fångst.
- Servern bestämmer var de är, så att alla ser samma, se `server/LASMIG.md`. Hörs inget från servern gör spelet egna i närheten, lika ofta (`prototyp/platser.js`).
- Stränderna de kan ligga på är fler och kortare än kustområdenas (`GULDDATA` i `prototyp/kustdata.js`). Formen ritas av samma kod som kustområdena: `SORT.guld` och `SORT.diamant` i `prototyp/kustfarg.js`, och fiskarna och glimtarna i `RITA` i `prototyp/kuster.js`. I 3D-vyn får vattnet runt båten samma färg och glittrar lite. Hur genomskinliga kustområdena, guldet och diamanten är står i `TAT` och `TAT_SKATT` i `prototyp/kuster.js`.
- Prova: `Platser.prova('diamant', 7)` i webbläsarens konsol lägger en på den närmaste stranden, med så många fångster man vill.
- Vattnet ritas av `prototyp/kustfarg.js`, ett litet shaderprogram per sort som bara körs där området syns. Det som simmar, snöar och blixtrar ovanpå ritas i `kuster.js`, knapparna i `kuster.css`.
- Ny sort: en rad i `SORTER`, `SORT` (`kustfarg.js`), `RITA` (`kuster.js`) och `kuster.css`, och kör sedan `node server/verktyg/kuster.mjs` och `python3 dashboard/bygg.py`. Ändrad karta: samma verktyg. Test: `node test/kuster.js` och `node server/kusttest.mjs`.

## Hajarna

1 kast av 625 (`CHANS` i `prototyp/haj.js`) slutar med en vit haj i stället för en fisk. Fenan cirklar runt båten, hajen hoppar upp och biter mot kameran, och simmar iväg med en slumpmässig fisk från akvariet. Den dyraste fisken är alltid skyddad. Är akvariet tomt, eller finns bara en fisk där, händer inget mer än skrämseln.

- Fisken försvinner i själva bettet, och då sparas spelet. Pengarna den redan har tjänat, indexet och hinken är orörda.
- Kastet räknas inte av från en guld- eller diamantplats.
- **Den mörka hajen** är ovanligare: 1 kast av 3750 (`MORK_CHANS`). Den tar alltid den dyraste fisken i akvariet, även när det bara finns en.
- **Guldhajen** kommer 1 kast av 938 (`GULD_CHANS`). Den rör inte akvariet utan tar 8–12 % av pengarna man har just då (`GULD_TAR`), i hela kronor. Kortet visar hur mycket den tog. Har man under 9 kr tar den inget.
- Prova dem direkt: skriv `Haj.nasta = 'vit'`, `'mork'` eller `'guld'` i webbläsarens konsol, så slutar nästa kast med den hajen. Den väntar om akvariet inte har någon fisk som hajen får ta (den vita behöver minst två, den mörka en, och guldhajen minst 9 kr), sparas tills den har bitit och går före eventet `hajfri`.
- Speltiden med och utan hajar: `node balans/simulera.js 100`, `GULDHAJ=0 node balans/simulera.js 100` (utan guldhajen), `MORK=0 node balans/simulera.js 100` (utan den mörka) och `HAJ=0 node balans/simulera.js 100` (inga).

## Sagofiskarna

Tio stora fantasifiskar som bara går att få när man fiskar: Drakgäddan, Enhörningslaxen, Fenixfisken, Isdrottningen, Månkarpen, Trollmalen, Näckrosfisken, Åskhajen, Sjökungen och Storsjöodjuret. Allt om dem står i `prototyp/saga.js`.

- **Chansen** är 1 på 1000 per kast för någon av de tio (`CHANS`), ungefär var femte timme man fiskar. Utrustning och platser ändrar den inte. Under eventet Sagofiske är den 5 gånger så stor (1 på 200). De man inte har fångat kommer först.
- **Som boss på kartan:** varje hel timme är det 1 procents chans att en av dem ligger på kartan, och den är bara kvar i 10 minuter (`SAGA` och `autoSaga` i `prototyp/boss.js`). I snitt blir det var fjärde dygn. Fisken, sjön och tiden är samma för alla spelare och räknas ut ur klockan, precis som för bossarna. Var och en fångar sin egen, en gång. Den går före alla andra bossar, som kommer tillbaka efteråt. En fisk som spelaren har kvar på kroken rörs inte.
- **Från dashboarden:** bestäm nästa kast för en spelare (Sagofisk på nästa kast), eller starta en som boss (eventet Boss).
- **Kampen** är densamma som mot en boss (`prototyp/boss.js`), men en sagofisk orkar bara tre drag (`ORK`). Det går inte att förlora. Slutar man mitt i, eller stänger spelet, är samma fisk kvar på nästa kast och lika trött. Pågår ett boss-event är bossen orörd efteråt.
- **När kampen börjar** har alla tio samma entré, i sina egna färger (`entre` och `entren` i `prototyp/sagaeffekter.js`): något som lyser simmar runt i djupet tills vattnet virvlar, det blir stilla, och så kommer fisken upp i ett språng. Först är den bara ljus, och högst upp rinner ljuset av den från nosen. Sedan landar den, och mätaren och knappen kommer fram. Den tar drygt fyra sekunder (`ENTRE`). Har man redan dragit i fisken, eller valt mindre rörelse i telefonen, är den kort (`ENTRE_KORT`). De vanliga bossarna börjar som förut.
- **När den kommer upp** har var och en av de tio sin egen animation (`prototyp/sagaeffekter.js`): Drakgäddan sprutar eld, Fenixfisken brinner upp och föds igen, månen går upp bakom Månkarpen och så vidare. Första gången man får en art är den längre, drygt sex sekunder, och sedan tar den drygt tre. Den stannar i luften och flyger därifrån rakt in i fångstkortet (`sagaInkomst` i `prototyp/app.js`), så att inget poppar fram. Konfettin har fiskens färger. De är mindre än bossarna (`langd` i `FISKAR`), men fortfarande stora.
- **Värdet** följer spelarens level: i snitt tre gånger så mycket som en boss på nivå 2 (`VARDE`), innan det som bara bossar får. Som boss på kartan är den värd 15 % mer än på kroken, precis som de andra bossarna (`BOSS_MER` i `prototyp/app.js`), och får dessutom [bossbonusen](#bossbonusen). Med den är en boss på nivå 3 i snitt värd ungefär lika mycket som en sagofisk på kroken.
- De har inga varianter och räknas för sig, längst ner i Index. De 124 arterna, kombinationerna och kraven för fiskekorten är desamma som förut. Fältet i det sparade spelet är `S.saga`, och saknas i äldre sparade spel.
- Prova direkt i webbläsarens konsol: `Saga.nasta = 'drakgaddan'`, så nappar den på nästa kast.
- Ny sagofisk: rita den i `fiskar/saga/rita_saga.py` och måla den med `fiskar/verktyg/ljus` (se `fiskar/LASMIG.md`), lägg en rad i `FISKAR` i `prototyp/saga.js` och en i var och en av `TEMA`, `RORELSE`, `SHOW` och `BILDER` i `prototyp/sagaeffekter.js`, och kör `node test/sparfiler.js --lagg-till`.
- `node test/saga.js` provar chansen, kampen och att inget sparat förändras (behöver Playwright). Speltiden med och utan: `node balans/simulera.js 100` och `SAGA=0 node balans/simulera.js 100`.

## Dag och natt

Ett dygn i spelet tar 36 minuter (`MINUTER` i `prototyp/dygn.js`): solen är uppe i 24 minuter och nere i 12 (`NATTEN`). Tiden följer serverns klocka, som kommer med guld- och diamantplatserna när man ansluter och sedan minst varannan minut (`DYGN.synka`). Därför har alla spelare samma dag och natt, även den som har en telefon som går fel. Spelet minns hur fel telefonen går. Går servern inte att nå används det, och annars telefonens egen klocka.

- Inget i spelet säger vad klockan är. Det syns bara på ljuset på kartan och i 3D-vyn, och på vilka fiskar som nappar. Dashboarden visar klockan i spelet, och loggen när på dygnet varje fisk fångades.
- Varje art hör till natten, dagen eller skymningen (`TIDER`). Mitt i sin tid är den upp till ungefär dubbelt så vanlig som annars, och andra tider ovanligare, men den går alltid att få. Räknat över ett helt dygn är varje art precis lika vanlig som utan dygn, så balansen är oförändrad. En ny art ska skrivas in i `TIDER`.
- Dagen ser ut precis som spelet gjorde innan. Det som ritas i spelet och inte har eget ljus ska gångras med `DYGN.ton` (listan ändras på plats och kan vara en uniform). Sådant som lyser följer `DYGN.morker`, från 0 på dagen till 1 på natten.
- Prova en tid direkt: skriv `DYGN.prova = 0` (midnatt), `20` (skymning) eller `13` (dag) i webbläsarens konsol, och `null` för vanlig tid igen.
- `node test/dygn.js` kontrollerar arterna och ljuset. Speltiden utan dygn: `DYGN=0 node balans/simulera.js 15`.

## Väder och liv på sjön

Vädret räknas ut från samma klocka som dag och natt (`prototyp/vader.js`), så alla spelare har samma väder utan att servern skickar något. Undantaget är regn som hör till ett liveevent, från dashboarden eller av sig själv. Fiskarna nappar precis som vanligt, men i regn är de värda mer (se Regnbonusen).

- **Regn:** ungefär 19 % av tiden, lika ofta på natten som på dagen, i skurar på ungefär sex minuter (`SKUR`). Tiden är delad i pass på 24 minuter, och i tre av fyra kommer en skur (`PASS`, `SKURAR`), i snitt var 32:a minut. Kortare pass gör regnet vanligare i alla världar. Himlen blir grå, eller mörkblå på natten, det blir ringar på vattnet och droppar i luften, både på kartan och i 3D-vyn. Ringarna på kartan ligger i ett rutnät som mäts i världsenheter, inte i pixlar, så att de ligger stilla i vattnet när kameran zoomar.
- **Norrsken:** varannan natt (`NORRNATTER`), men bara vid Fjällsjön. Det syns på himlen i 3D-vyn och speglas i vattnet. Regnmoln skymmer det.
- **Regn från dashboarden:** eventet Regn på sidan Event, för alla eller för en spelare, så länge man väljer. Det börjar synas efter några sekunder och slutar mjukt. Bonusen gäller precis som i en vanlig skur.
- **Prova direkt:** `VADER.prova = { regn: 1 }` eller `{ norr: 1 }` i konsolen (norrsken behöver också `DYGN.prova = 0`), och `null` för vanligt väder igen. Test: `node test/vader.js`.
- **Fåglarna på kartan** (`prototyp/liv.js`) är 3D-modeller fotograferade rakt uppifrån i varje läge av varje rörelse. Varje fågel har en plats, en riktning och en fart och styr sig själv. Svanfamiljer simmar runt med ungarna på rad, dyker med huvudet, putsar sig, flaxar och sover på natten, och den ena föräldern burrar upp sig när båten kommer nära. Svanflockar springer på vattnet, lyfter, flyger i plog och landar någon annanstans. Måsar kretsar, ligger på vattnet och följer efter båten. De är sällsynta med flit, så att de inte stör: ungefär en sjättedel av tiden syns det någon fågel. Hur ofta de kommer står i `OFTA` i `liv.js`. De är inte i vägen för båten och går inte att trycka på. Där finns också skuggor av moln.
- **Ändra en fågel:** modellerna och rörelserna finns i `faglar/rita_faglar.py` (Blender). Den gör `prototyp/img/faglar.webp` och `prototyp/fagelark.js`. De andra världarna har egna fåglar (kanadagäss, myskankor och aror, flamingor och ibisar, tärnor och fregattfåglar): `python3 faglar/rita_faglar.py varld=afrika`. Test: `node test/liv.js`.

## Utrustningsbonusen

Varje spö, bete och båt man har köpt gör alla fiskar värda 0,5 % mer, för alltid och i alla världar (`BONUS` i `prototyp/utrustningsbonus.js`). Då finns det en anledning att köpa allt även i de världar man redan har klarat. Procenten läggs ihop: allt i Norden ger 13 %, och alla 195 saker i de sex världarna 97,5 %. Sakerna man börjar med räknas inte. Det gäller alla fiskar: vanliga, bossar och sagofiskar.

![Spöet kastar ut betet, betet landar i priset och båten kör rakt in i det](utrustningsbonus/kortet.jpg)

- **Inget nytt sparas.** Bonusen räknas ur det man äger i varje värld (`S.utr.ager`), så gamla sparade spel får den direkt för allt de har. I varje värld räknas hur långt man har kommit för spön, beten och båtar. Gamla spel och gåvor kan ha hoppat över en sak som sedan inte går att köpa, och då räknas den också. Därför måste numren i id:na i de andra världarna följa ordningen man köper dem i (`steg()` i `utrustning.js`).
- **På fångstkortet** (`folj()`) kastar ens eget bästa spö ut ens bästa bete, som landar i priset, och sedan kommer båten i full fart och kör rakt in i det. Varje sak som slår i höjer lappen bredvid ordet Värd, i prisrutan glider ett fisknät förbi, och priset lyfter en bit. Har man bara köpt en sort är det bara den som kommer. Båten ser ut som man har gjort den. Det tar ungefär en sekund, och allt ritas på en enda duk.
- Den läggs på när fisken nappar (`medBonusar()` i `app.js`), efter pokalerna men före de andra. `f.utrustning` finns bara tills fångstkortet har visats, så den sparas inte. En fisk från dashboarden med bestämt värde är fortfarande värd precis det.
- **I Butiken** står "All fisk värd +0,5 % i alla världar" på nästa sak, och när man köper den flyger lappen "+0,5 %" upp till "Du köpte …" och ökar procenten där (`kopt()`).
- **Dashboarden** visar hur många saker en spelare har köpt och hur mycket det ger, under Om spelaren.
- **Speltiden:** simulerad med 4 till 16 spelare per värld, där allt i världarna före redan är köpt. Tiden tills allt är köpt och alla arter är fångade blir ungefär 10 % kortare sammanlagt, och skillnaden märks mest i de sista världarna.

  | Timmar | Norden | Nordamerika | Amazonas | Afrika | Korallhavet | Urtiden |
  |---|---|---|---|---|---|---|
  | Allt köpt, utan bonusen | 19 | 33 | 45 | 59 | 101 | 187 |
  | Allt köpt, med bonusen | 19 | 29 | 41 | 51 | 69 | 134 |
  | Även alla arter, utan bonusen | | 55 | 90 | 119 | 195 | 294 |
  | Även alla arter, med bonusen | | 55 | 86 | 112 | 164 | 262 |

  Räkna utan bonusen: `UTRBONUS=0 node balans/simulera.js 16`, och i en annan värld med det man redan har köpt: `VARLD=afrika UTRFORE=83 node balans/simulera.js 4`.
- Test: `node test/utrustningsbonus.js`.

## Regnbonusen

Alla fiskar som fångas medan det regnar är värda 20 % mer (`BONUS` i `prototyp/regnbonus.js`), även bossar, sagofiskar och alla fiskar på samma kast.

- Det räcker att det regnade när man kastade eller när fisken kom upp, så ingen missar bonusen för att skuren tog slut medan man väntade på napp.
- Den läggs på när fisken är uppe (`ge()`, anropas i `bat.js`). `f.regn` på fisken är vad den hade varit värd utan regnet och finns bara på fiskar som är fångade i regn.
- På fångstkortet räknas priset först upp till värdet utan regn. Sedan faller fyra droppar ner i prisrutan, och varje droppe höjer lappen bredvid ordet Värd med 5 % och lyfter priset en bit, tills det står +20 %. Det tar en sekund (`FART`). Pengahögen följer med, så dess final kommer efter den sista droppen. Trycker man på Behåll eller Sälj innan dess får man alltid hela värdet.
- Dashboarden visar när det regnar nästa gång, och loggen vilka fiskar som är fångade i regn.
- Ungefär en fisk av fem fångas i regn, så i längden ger bonusen ungefär 4 % mer pengar. Räkna utan: `REGN=0 node balans/simulera.js 15`. Test: `node test/regnbonus.js`.

## Områdesbonusen

Alla fiskar som fångas i ett område med eget vatten är värda 5 % mer (`BONUS` i `prototyp/platsbonus.js`). Det gäller de 18 sorternas kustområden och guld- och diamantplatserna, i alla världar, alla fiskar på samma kast och en sagofisk som nappar där. Ligger båten i ett kustområde och på en guldplats samtidigt är det ändå en bonus. Bossarna får den inte.

![Fyra områden, med vattnet över fisken och dropparna på väg ner i priset](platsbonus/fyra-omraden.jpg)

- Den läggs på när fisken är uppe (`ge()`, anropas i `bat.js`), efter pokalerna och en ny art men före Lyckopriser och regn. `f.vatten` finns bara tills fångstkortet har visats, så den sparas inte.
- På fångstkortet är fisken blöt av områdets vatten: en våg sköljer upp över den och rinner av, den skakar till, och fem droppar faller från magen ner i prisrutan. Varje droppe höjer lappen bredvid ordet Värd med 1 % och lyfter priset en bit, tills det står +5 %. Dropparna, vågen, stänket, vattnet i rutan och lappen har områdets egna färger och mönster (`--kf`, `--kb` och de andra i `kuster.css` och världarnas `stil.css`), så en ny sort får sin egen animation av sig själv.
- Är fisken värd mer av flera skäl spelas bonusarna upp efter varandra: pokaler, utrustning, ny art, område, Lyckopriser, regn, boss. Till sist smälter de ihop till en enda procent och ger en procent till var (`summabonus.js`).
- Speltiden med och utan: `node balans/simulera.js 20` och `PLATSBONUS=0 node balans/simulera.js 20`. Test: `node test/platsbonus.js`.

## Nya arter-bonusen

Första gången man fångar en art är fisken värd dubbelt så mycket (+100 %, `BONUS` i `prototyp/artbonus.js`, förut 5 %). Det är precis de fiskar som får "Ny i indexet!" på fångstkortet: vanliga fiskar, sagofiskar och bossar, i varje värld för sig. Är det två av samma nya art på kroken får den första bonusen. En ny art från fiskhandlaren räknas också.

![Samlarkortet far ut, vänds och slår ner i priset](artbonus/samlarkortet.jpg)

(Bilden är från när bonusen var 5 %. Nu står det +100 %.)

- Den läggs på när fisken är uppe (`ge()`, anropas i `bat.js`, och i `byte.js` för en bytt fisk), efter pokalerna men före de andra. `f.forsta` finns bara tills fångstkortet har visats, så den sparas inte.
- På fångstkortet far ett samlarkort ut ur "Ny i indexet!", med samma frågetecken som på den svarta siluetten på baksidan. Det vänds, och där är fisken. Fem stjärnor lyser upp runt kortet: fyra faller ner i prisrutan, och den femte följer med när kortet slår ner. Varje stjärna höjer lappen bredvid ordet Värd med 20 %, och kortet blir lappens ikon. Det tar ungefär en och en halv sekund.
- Är fisken värd mer av flera skäl räknas den nya arten som en sak för sig, och smälter ihop med de andra (`summabonus.js`). Den stora procenten blir då alltid över 100 och får det finaste utseendet, pärlemor.
- Tar fiskhandlaren tillbaka en fisk som han själv har gett räknar han inte med bonusen (`handlarpris` på fisken, `varde` i `bytesregler.js`). Annars gick det att dubbla värdet för varje ny art i en kedja av byten.
- Speltiden utan bonusen: `NYART=0 node balans/simulera.js 20`. Test: `node test/artbonus.js`.

## Bossbonusen

En fångad boss är värd 20 till 70 % mer (`MINST` och `MEST` i `prototyp/bossbonus.js`). Alla procent är lika vanliga, så i snitt blir det 45. Det gäller allt som är boss på kartan, på alla nivåer, även en sagofisk som ligger där, men inte sagofisken på kroken.

![Bossen hoppar ur sin bild, simmar runt procenten medan den räknas upp och slår ner den i priset](bossbonus/varvet.jpg)

- Den läggs på när bossen är uppe (`ge()`, anropas i `bat.js`), sist av bonusarna. Procenten är bestämd av bossen och spelaren, så det går inte att ladda om spelet och få en ny. `f.bossbonus` finns bara tills fångstkortet har visats, så den sparas inte.
- På fångstkortet hoppar bossen ut ur sin bild och simmar varv efter varv runt en stor lapp som räknar upp en procent i taget. Den saktar in mer och mer, så att man inte vet var den stannar. Sedan tar bossen ett språng och slår ner lappen i priset. Det tar 2 sekunder för 20 % och 2,7 för 70 %.
- Bossen är bilden på kortet, delad i smala remsor som följer en bana i rummet (`folj()`). Därför böjer den sig runt lappen och simmar bakom den på riktigt, och varje boss, nivå och sagofisk får animationen av sig själv, i sina egna färger.
- Har bossen fler bonusar smälter den ihop med dem (`summabonus.js`).
- Speltiden är oförändrad inom slumpen. Räkna utan bonusen: `BOSSBONUS=0 node balans/simulera.js 40`. Test: `node test/bossbonus.js`.

## Pengahögen

Bandet, kanten, strålarna och konfettin på fångstkortet visar hur sällsynt fisken är. Ovanpå det kommer en extra animation som bara beror på vad fisken är värd (`prototyp/varde.js`): mynt sprutar ur prisrutan och samlas i en hög bakom kortet.

| Värde | Det som händer |
| --- | --- |
| under 100 kr | inget extra |
| 100 kr | några mynt lägger sig längst ner |
| 500 kr | en hög under kortet |
| 2 000 kr | större hög med guldtackor, mynt ovanpå kortet och en prisruta i guld |
| 10 000 kr | högen når upp längs sidorna och har ädelstenar i sig |
| 50 000 kr | hela skärmen runt kortet fylls av guld |

- Gränserna är `GRANS` högst upp i `varde.js`. Högen växer steglöst mellan dem, så en dyrare fisk ger alltid minst lika hög hög.
- Högen följer talet som står i prisrutan (`.vtal`) medan det räknas upp, och finalen kommer när talet når priset. Knapparna går att trycka på hela tiden.
- Inget sparas, och priserna är desamma som förut.
- Så här hålls den snabb: se "Prestanda". Film med före och efter: `pengahog/utan-lagg.mp4`.
- `node test/varde.js` provar gränserna, knapparna, vridning av skärmen, att 3D-vyn vilar medan mynten faller och att inget blir kvar (behöver Playwright).

## Liveevent

Ett liveevent gäller för alla spelare under en bestämd tid, t.ex. båtrea, extra tur eller en boss i 2 timmar. Starta ett genom att lägga in en rad i `prototyp/live.json` och pusha till `main`:

```json
{
  "event": [
    { "typ": "batrea", "start": "2026-12-27T18:00", "timmar": 2, "procent": 20 },
    { "typ": "extratur", "start": "2026-12-28T18:00", "timmar": 2, "procent": 50 },
    { "typ": "boss", "start": "2026-12-29T18:00", "timmar": 2, "boss": "storgadda", "niva": 3 }
  ]
}
```

- `start` är klockslaget på spelarens telefon, alltså svensk tid för den som är i Sverige.
- Öppna spel hämtar schemat var femte minut och när man kommer tillbaka till spelet. Lägg därför in eventet minst en kvart i förväg.
- Eventet börjar och slutar av sig självt. Gamla rader gör ingen skada, men kan tas bort.
- `node test/live.js` kontrollerar schemat och körs innan spelet läggs ut, så ett skrivfel stoppas i stället för att eventet tyst uteblir.
- `"visa": false` på en rad gör att eventet gäller utan att något syns i spelet. Sorterna utan styrka (`boss`, `regn`, `guldrush`, `hajfri`) skrivs utan `procent`.
- Det finns 42 sorter, till exempel fler fiskar per kast, mer betalt för fisken, snabbare napp och rea på en eller alla saker. Alla står i `TYPER` i `prototyp/live.js` med högsta tillåtna styrka. En ny sort ska också in i `EVENT` i `server/src/register.js` och `dashboard/sida/ord.js`; `test/live.js` kontrollerar att de är lika.
- Event kan också startas från dashboarden (`dashboard/LASMIG.md`), för alla eller för en enda spelare, utan att något läggs ut. Då säger servern till de spel som är öppna direkt.
- De negativa eventen är motsatser till de vanliga: mindre tur, långsammare napp, fler hajar, dyrare butik, långsammare båt. De startas på samma sätt men kommer aldrig av sig själva, gäller bara en tid och tar aldrig bort något som spelaren har. Event för alla sparas inte i spelarnas sparade spel.

### Autofiske

Autofiske kommer av sig självt ungefär tre gånger om dygnet, samtidigt för alla, alltid ensamt och i precis fem minuter (`ensam` i `prototyp/schema.js`). Den som är helt ny (level 1 och 2) får ett annat event i stället, så att handen hinner visa hur man gör. Från dashboarden går det att starta för alla (förvalt i fem minuter) eller ge till en spelare, hur länge som helst.

- Spelaren trycker på Kasta en gång, och sedan fiskar spelet av sig självt tills eventet är slut eller någon trycker på **Sluta autofiska** överst. Bredvid står hur många fiskar det har blivit.
- `prototyp/autofiske.js` trycker på samma knappar som spelaren, så kast, napp, kamp och kort är som vanligt. Allt behålls och inget säljs. Knappen på kortet fylls med ljus innan den trycks, och spelaren får trycka själv när som helst, även på Sälj.
- Inget kort stoppar det: ny art, haj, sagofisk, boss och en klar sjö går vidare av sig själva. De slumpade hajarna håller sig borta under tiden, men en haj från dashboarden kommer.
- Skärmen hålls tänd. Släcks den ändå, eller byter man app, står spelet still och fortsätter när man kommer tillbaka.
- Med 4 000 fiskar i hinken slutar det (`FULLT`), så att det sparade spelet ryms på servern.
- Loggen skriver när det började och slutade, hur många fiskar det blev och varför det slutade (`auto`). Prova utan dashboarden i konsolen: `Autofiske.prova(10)`. Test: `node test/autofiske.js`. Film: `autofiske/autofiske.mp4`.

### Sagofiske

Eventet `sagofiske` gör det lättare att få en sagofisk på kroken (`LIVE.mer('saga')` i `slump()` i `prototyp/saga.js`). Styrkan är från början 400 %, alltså 5 gånger så stor chans: 1 på 200 per kast i stället för 1 på 1000. Kortet i spelet säger hur många gånger större chansen är. Den startas från dashboarden eller `live.json`, och är en av sorterna som kommer av sig själva (då med 3 till 10 gånger så stor chans). Sagofisken som ibland ligger som boss på kartan har sin egen chans och påverkas inte.

### Guldrush och Lyckopriser

- **Guldrush** (`guldrush`): ungefär var tredje strand i alla sjöar får en guldplats, och en och annan en diamantplats, så länge eventet varar (`guldrush()` i `prototyp/platser.js`). Stränderna lottas av eventets id, så alla spelare ser samma utan servern. Bottarna åker inte till dem.
- **Lyckopriser** (`lyckopris`): varje fisk får sin egen bonus, minst 5 % och någon gång dubbelt upp. Styrkan är hur mycket det blir i genomsnitt, 10 till 25 % när eventet kommer av sig självt. På fångstkortet studsar en gyllene tärning på lappen bredvid Värd, och varje studs höjer procenten och priset. Ju större bonus, desto fler studsar, två till fem (`prototyp/lycka.js`). Tärningen ritas av `lycka/rita_tarning.py`. Är fisken också fångad i regn kommer dropparna efter tärningen.

### Event som kommer av sig själva

Varje halvtimme lottas det om det kommer något (`prototyp/schema.js`). Starten är på en slumpad minut och det varar i 8 till 20 minuter, men autofiske alltid i precis 5.

| Vad | Hur ofta |
| --- | --- |
| Inget event | 29 % av halvtimmarna, aldrig två gånger i rad |
| Ett event | 48 % |
| Två samtidigt | 17 % |
| Tre samtidigt | 5 % |
| Fiskefest, fem samtidigt i 20 minuter | fyra i veckan, ungefär varannan dag på en slumpad tid mellan 8 och 22 |

- Två eller tre samtidigt är oftast ett **paket** där eventen passar ihop, till exempel Skattjakt (Guldrush och Bra betalt) eller Skyfall (regn och Extra tur). Paketen står i `EVENT.paket`.
- Styrkan lottas också, inom gränserna i `EVENT.sorter`. Under en Fiskefest är den alltid från den övre halvan.
- Alla spelare får samma event samtidigt. Allt räknas ut ur klockan, så det fungerar även när servern inte går att nå.
- Bara sorterna i `EVENT.sorter` och paketen kan komma av sig själva. Negativa event kan det aldrig, `test/live.js` stoppar det.
- Sorterna dras som ur en kortlek, så att alla kommer och nästan aldrig samma två gånger i rad.
- Den som inte har nytta av ett event, till exempel båtrea för den som har alla båtar, får ett annat event i stället.
- Ett event från dashboarden eller `live.json` går före ett slumpat som ändrar samma sak, även om det är svagare. Då kommer ett annat slumpat event. Ändrar de olika saker gäller båda.
- `server/src/schema.js` är en exakt kopia av `prototyp/schema.js`. Ändras den ena ska den andra kopieras, och servern läggas ut.

### Bossar

En boss är en jättefisk som simmar på ett ställe på kartan. Alla spelare ser den på samma plats, men var och en fångar sin egen, en gång per boss.

- **Av sig själv:** ungefär en gång i timmen, på en slumpad minut, och den är kvar i 30 till 40 minuter eller tills spelaren har fångat den. Var tionde timme kommer ingen, men aldrig två timmar i rad. Nivå 1 kommer 6 gånger av 10, nivå 2 3 av 10 och nivå 3 1 av 10. Allt lottas i `BOSS` i `prototyp/schema.js` och räknas ut ur klockan, så det fungerar även när servern inte går att nå.
- **Dubbelboss:** var tionde gång kommer två bossar samtidigt i olika sjöar. Har spelaren bara öppnat Hemsjön ligger båda där, långt ifrån varandra.
- **Gåva:** en fjärdedel av gångerna lämnar bossen ett eget event till den som fångade den, i 5 minuter (`lamnar()` i `prototyp/live.js`, sparas i `S.bossevent`).
- **Sagofiskarna** kan också komma som boss, väldigt sällan och bara i tio minuter, se [Sagofiskarna](#sagofiskarna). De har ingen nivå. I `live.json`: sagofiskens id som `boss`.
- **Från dashboarden:** starta eventet Boss, välj vilken, nivån och var. Den kommer fram direkt i alla öppna spel.
- **I `live.json`:** en rad som i exemplet ovan.
- Alla bossar som är framme syns samtidigt, även en från dashboarden eller `live.json`. Kasta-knappen gäller den som är närmast båten.
- Bottarna åker till bossen och fiskar på den, högst tre åt gången (`server/LASMIG.md`).
- I kampen spelas låg musik (`bossMusik` i `prototyp/ljud.js`): lugn medan man väntar, lite mer driv under själva kampen. Den görs av webbläsaren, så det finns ingen ljudfil.

Varje boss finns i tre nivåer (`NIVAER` i `prototyp/boss.js`, `"niva": 1`, `2` eller `3` på raden, utan gäller nivå 2):

| Nivå | Utseende | Ork (antal drag) | Värde |
| --- | --- | --- | --- |
| 1 | Som en vanlig fisk, bara jättestor | 7 med bambuspöet, 4 med Legendspöet | 60 % av nivå 2 |
| 2 | Lyser i elementets färger, det mörknar lite | 11 till 6 | Se nedan |
| 3 | Taggar på ryggen och en egen storm | 15 till 9 | Dubbelt så mycket som nivå 2 |

| `boss` | Fisk | Område | Nivå 2 och 3 |
| --- | --- | --- | --- |
| `storgadda` | Storgäddan, en guldig jättegädda | Hemsjön | Eld: glödande sprickor, sedan flammor och röd himmel |
| `jattemal` | Jättemalen, en vit jättemal | Storsjön | Is: frost och dimma, sedan iskristaller och snöstorm |
| `urstor` | Urstören, en silvrig jättestör | Långsjön | Blixtar: strömmar längs kroppen, sedan spetsar och åska |

- Effekterna ligger i `prototyp/bosseffekter.js`. Bilderna på eventkortet och fångstkortet för nivå 2 och 3 (`gadda-2.webp`, `gadda-3.webp` och så vidare) tas av samma 3D-modell: kör `node boss/bilder.cjs` när något där har ändrats.

- Området i tabellen gäller när inget annat är valt. Lägg till `"omrade": "havet"` på raden för att flytta bossen (id:n står i `test/sparade-id.json`). Har en spelare inte låst upp området ligger bossen i Hemsjön för den spelaren, så att alla kan vara med.
- Kampen: vänta när bossen rusar, tryck när den är trött och knappen blir en fisk. Det går inte att förlora. Trycker man inte i tid orkar bossen en stund till, och slutar man mitt i är den lika trött när man kommer tillbaka.
- Värdet följer spelarens level (`BOSS_SNITT` i `prototyp/app.js`), med mycket slump (`BOSS_SPRIDNING`): på nivå 2 i snitt ungefär 1 800 kr på level 10, 8 600 kr på level 30 och 30 000 kr på level 60. Sedan 2026-12-24 ger alla bossar 15 % mer än förut (`BOSS_MER`). Till det kommer [bossbonusen](#bossbonusen) på 20 till 70 %, som inte är inräknad här. Var tionde boss är värd minst det dubbla, och var tredje hälften eller mindre. Storlek och ursprung väljs så att de passar värdet, och en boss är aldrig mindre värd än en vanlig fisk med samma etiketter brukar vara. Laddar man om spelet får man samma värde igen.
- Prova direkt i webbläsarens konsol: `LIVE.egna = [{ typ: 'boss', boss: 'storgadda', niva: 3, start: new Date().toISOString(), timmar: 2 }]`. Fånga den igen: `localStorage.removeItem('fiske-boss')` och ladda om.
- Ny boss: en rad i `BOSSAR` i `prototyp/boss.js` och en bild i `prototyp/img/boss/`. 3D-kroppen byggs av bilden. Kör sedan `node boss/bilder.cjs`, `node server/verktyg/bossar.mjs`, `node server/bosstest.mjs` och `python3 dashboard/bygg.py`, och lägg ut servern. Fisken i det sparade spelet är en vanlig art med vanliga varianter, så gamla sparade spel påverkas inte.
- Var i varje område bossen kan vara står i `prototyp/bossplatser.js`, som skapas av `server/verktyg/bossar.mjs`. Kör den också när kartan har ändrats.
- Speltiden med och utan bossar: `node balans/simulera.js 100` och `BOSS=0 node balans/simulera.js 100`.

## Svenska och engelska

Hela spelet finns på svenska och engelska (`prototyp/sprak.js`). Första gången väljs språket av sig självt: finns det redan ett sparat spel är det svenska. En ny spelare får svenska om webbläsaren är på svenska och klockan går efter svensk tid (`Europe/Stockholm`), annars engelska, så den som inte är i Sverige börjar på engelska. Man byter i profilen (Index, Profil) och på kortet där man väljer namn och lösenord. Språket gäller telefonen eller datorn man byter på och ligger i en egen nyckel (`fiske-sprak`), så det sparade spelet är exakt likadant på båda språken.

- **All text skrivs på svenska i koden**, som förut, och slås upp när spelet är på engelska: `TXT('Kasta')`, eller `` TXT`Hämta ${kr} kr` `` när det är något i texten. Engelskan ligger i `prototyp/sprak/`: `en.js` (det mesta), `en-varldar.js` (de andra världarnas områden, utrustning och båtsaker) och `en-arter.js` (de 1 435 arterna, med sina id). De hämtas bara när spelet är på engelska.
- **Namnen i listorna** (områden, spön, båtar, varianter ...) byts när spelet startar, med `SPRAK.lista()`. Dashboarden, servern och testerna läser spelets filer utan `sprak.js` och får då alltid svenska.
- **Ny text**: skriv den med `TXT`, lägg in engelskan och kör `node test/sprak.js`, som säger till om något saknas. `node test/sprak.js spel` går dessutom igenom alla världar i webbläsaren och letar efter svenska. Saknas en text visas den svenska, så inget går sönder.
- **Pokalerna** har sjöns namn på skylten, så de finns i två upplagor. De engelska ligger i mappen `en/` bredvid de vanliga och ritas med `SPRAK=en node prototyp/verktyg/rita_pokaler.js [värld]`.
- De andra testerna kör spelet på svenska (`test/utan-slump.js`), vilket språk webbläsaren än har.

## Nya versioner

Öppna spel laddar om sig själva när en ny version har lagts ut (`prototyp/uppdatering.js`), utan ruta eller text.

- Spelet kollar var 30:e sekund om det finns en ny version, och laddar om i nästa lugna läge: ute med båten (även medan den åker) när ingen har tryckt på 2 sekunder, i bakgrunden när man har gått till en annan app, eller precis när man kommer tillbaka. Aldrig när man fiskar, håller ett finger på skärmen, har ett kort öppet eller ligger på en guld- eller diamantplats, i ett kustområde eller vid en boss.
- Allt sparas först, och spelet startar i samma flik med båten där den låg. Var båten på väg någonstans fortsätter den dit. En bild av båtvyn visas tills spelet har startat, så att skärmen inte blinkar. Utan nät händer inget.
- Versionen räknas ut från innehållet i `prototyp/` vid utläggningen (`test/version.js`) och skrivs i `version.json`. En ändring i bara servern, dokumentationen eller `live.json` laddar inte om någon.
- Den som har spelet öppet sedan innan detta fanns (22 december 2026) måste stänga och öppna det en gång.
- `node test/uppdatering.js` provar alla lägen i spelet (behöver Playwright).

## Stil

- Fiskarna är realistiska: ingen kontur, men skuggade så att de nästan ser 3D ut. Alla är vända åt höger.
- Gränssnittet har ljusblå bakgrund, vita rundade kort, mörk marinblå text och gröna Kasta/Behåll-knappar med en fet, rundad font.

## Ljud

- Allt ljud görs av webbläsaren i `prototyp/ljud.js`, det finns inga ljudfiler. Nya ljud läggs där.
- På dator är allt ljud 20 % av vad det är på telefon och surfplatta (`STYRKA`). Ett litet fönster på datorn räknas fortfarande som dator, och en iPad med mus räknas som surfplatta.
- Ljudet när man kämpar med fisken (`drill`) är 35 % lägre än det var från början, på alla enheter. `medStyrka(0.65, …)` sänker allt i ett ljud på en gång.
- `node test/ljud.js` provar styrkan på alla sorters enheter, och att inget ljud spelas utanför `ljud.js`.

## Liggande läge

- Allt för liggande läge ligger i `prototyp/liggande.css`, som laddas sist. Stående läge påverkas inte av filen.
- Sluta fiska/Tillbaka ligger längst upp i vänstra hörnet när den ryms ovanför flikarna (platta och dator), annars bredvid dem (telefon). Det räknas ut i CSS av flikarnas höjd, `--flikh`.
- Flikarna står till vänster. `--skena` är hur långt in de når; det som annars skulle hamna under dem flyttas så mycket.
- Kasta-knappen (och Vänta och Dra upp) är nere till höger och följer skärmens höjd (`--kn`).
- Fångstkortet och "NY ART!" får två spalter på låga skärmar. `passa()` i `prototyp/app.js` ser till att de alltid ryms utan att man rullar, även stående på små telefoner: först blir bilden lägre, sedan krymper hela kortet.

## Naturen i 3D-vyn

Träden, buskarna, vassen, gräset och stenarna i 3D-vyn är riktiga 3D-modeller som är fotograferade i förväg (`natur/`, se `natur/LASMIG.md`). I spelet är varje träd en platt bild som alltid är vänd mot kameran. Kameran står still medan man fiskar, så det syns inte att de är platta, och en skog med tusentals träd blir lättare att rita än de gamla trädkonerna.

- **Ljuset stämmer hela dygnet.** Varje träd är fotograferat med solen från fem håll och en gång med bara himlens ljus. Grafikkortet blandar bilderna efter var solen eller månen står (`prototyp/natur.js`).
- **Vad som växer var** bestäms av samma kartbilder som i båtvyn: gran och tall i skogen, björk och al närmare stranden, vass och starr i vattenbrynet. Samma plats ser alltid likadan ut.
- **Vattnet** speglar stranden och himlen och har vågor ur ett riktigt vågspektrum. Molnen är framräknade som riktiga volymer.
- Saknas bilderna (inget nät) går det att fiska ändå, men utan träd.

### Filmgrafik

Så ser 3D-vyn ut för alla (`prototyp/film.js`). Samma värld och samma spel som den vanliga grafiken, men med skarpare träd, mark och moln, riktiga skuggor, botten som syns genom vattnet, solglitter, morgondimma, trä med fibrer i båten, och en bild som behandlas som i en film (ljus som bländar, strålar från solen, lite korn). Den används redan från första kastet. De skarpa träden (4,3 MB) hämtas i bakgrunden, och tills dess syns samma träd som i den vanliga grafiken.

**Spelet byter inte till vanlig grafik för att telefonen är långsam.** Det sänker skärpan i stället. Webbläsaren berättar inte hur snabb telefonen är, så spelet mäter själv. Alla gränser står överst i filen.

1. Första gången ritas några osynliga bilder medan båten ligger still, och telefonen tar tid på dem. Tar en bild mer än 24 ms sänks skärpan, i högst fyra steg.
2. Medan man fiskar mäts varje bild, för en telefon kan bli varm. Under 34 bilder i sekunden sänks skärpan ett steg till. Speglingar, skuggor och ljus är kvar i alla steg.
3. Telefoner som säger att de har 2 GB minne eller mindre, iPhone med iOS 16 eller äldre och den som har slagit på sparläge för surf har kvar de vanliga träden och slipper hämta de skarpa.
4. Kraschar sidan, eller ger grafikkortet upp medan man fiskar, används de vanliga träden och lägre skärpa nästa gång. Händer det ändå igen blir det vanlig grafik i 30 dagar, annars skulle spelet inte gå att öppna på den telefonen. Sedan prövas filmgrafiken igen, med lägst skärpa.

- Svaret sparas i webbläsaren (inte i det sparade spelet), så telefonen provas inte vid varje start. En sänkt skärpa prövas om efter en vecka.
- Spelaren kan inte välja grafik. Den som hade valt Vanlig medan det gick (22 december 2026) har fått filmgrafik igen.
- Loggen i dashboarden visar vilken skärpa varje telefon fick, och om spelet kraschade.
- En dator utan grafikkort (som testerna) har vanlig grafik. Med `Film.satt(true)` i konsolen visas filmgrafiken även där.
- Speglingen i vattnet är en egen bild som görs om när skärmen ändrar storlek (helskärm, flikbyte, vriden telefon). Därför talar `rita()` i `pov3d.js` om för vattnet vilken bild som gäller varje gång det ritas. Flytta inte det därifrån, då blir vattnet enfärgat efter första storleksändringen.
- `node test/natur.js` provar gränserna, bytena och att alla bilder finns. `node test/spegling.js` ritar vattnet på riktigt och kontrollerar att det alltid har speglingar, i båda lägena (båda behöver Playwright).

## Titta runt i 3D-vyn

I 3D-vyn kan man titta runt i båten genom att vrida telefonen (`prototyp/gyro.js`). Alla siffror som styr känslan står överst i filen.

- Håller man telefonen som vanligt står bilden helt stilla. Först när man vridit den ungefär 12 grader (`DOD`) börjar blicken följa med, mjukt från noll.
- Har man inte vridit telefonen särskilt mycket på 3 sekunder glider blicken tillbaka mot kroken.
- Vrider man tydligt börjar även tiden före utzoomningen om.
- När man kastar eller drar upp en fisk går blicken till kroken direkt.
- iPhone frågar en gång om lov att använda rörelsesensorn, vid första trycket på Kasta. Säger man nej, eller saknar telefonen sensor, fungerar 3D-vyn som vanligt.
- `node test/gyro.js` kontrollerar riktningarna, skakningarna och tiderna.

## Fiskespön

Varje spö i butiken har en egen 3D-modell i `prototyp/spomodell.js`: handtag, rulle, klinga, öglor och lina. Samma modell används överallt.

- **3D-vyn:** spöet är en enda form med ett enda material, så det är billigt att rita. Grafikkortet böjer det längs en kurva (`uppdateraSpo` i `prototyp/pov3d.js`), och rullen vevar när man drar. Det byggs lite i taget i bakgrunden när man får ett nytt spö.
- **När fisken flyger upp:** gubben rycker spöet hårt bakåt över axeln, och linan drar fisken ur vattnet i samma ögonblick. Sedan flyger den fritt i en kastbåge fram till spelaren, med nosen först och vattnet rinnande av sig. Siffrorna för spöet heter `RYCK` och fiskens bana `fiskBana` i `prototyp/pov3d.js`, och hur länge den flyger `UPP_TID` i `prototyp/bat.js`.
- **Siluetten:** fisken har sällsynthetens färg, men finns arten inte i indexet i den här världen än är den helt svart med ett vitt frågetecken (`okand` i `prototyp/bat.js`). Skenet runt de finaste nivåerna har kvar sin färg. De vanligare får ett svagt vitt sken på natten, så att den svarta fisken syns. `node test/siluett.js` kontrollerar vilka som blir svarta.
- **Svepa ner fisken:** medan fisken flyger upp går det att ta tag i den, dra runt den och svepa den ner i båten, se "Svepa ner fisken i båten".
- **Vattendropparna:** när fisken bryter ytan slår vattnet upp i en krona, och sedan slungas droppar av kanten på siluetten när den sprattlar (`brytYtan` och `rinner` i `prototyp/pov3d.js`). Dropparna är genomskinliga, olika stora, får sitt ljus av solen eller månen och gör små ringar där de landar. Grafikkortet räknar ut hela banan från platsen, farten och tiden då droppen föddes (`droppar`), så telefonen behöver inte flytta dem varje bild. Allt annat som stänker i 3D-vyn, som flötet, hajarna och bossarna, använder samma droppar genom `plaska`.
- **Butiken och båten:** bilder av modellerna, `prototyp/img/spon/` och `prototyp/img/gubbe/spo/`. Kör `node spon/bilder.cjs` när en modell har ändrats.
- **Ett nytt spö:** en rad i `SPON` i `prototyp/utrustning.js`, en modell med samma id i `BYGG` i `prototyp/spomodell.js`, och `node spon/bilder.cjs`. `node test/spon.js` kontrollerar att inget saknas.
- Bambuspöet och glasfiberspöet har ingen rulle, precis som riktiga metspön. Rullen kommer med Kastspö med rulle.
- Andra spelares spön visas som ett haspelspö, eftersom servern inte skickar vilket spö de har.

## Kampen med fisken

Hur länge man kämpar beror på vad fisken är värd: en billig fisk är uppe direkt, och en dyr får man slita med. Man kan inte tappa den, hur lång kampen än är. Tiden räknas ut i `kamptid` i `prototyp/app.js` och används i `hugg()` i `bat.js`.

| Värd | 10 kr eller mindre | 100 kr | 340 kr | 1 000 kr | 10 000 kr | 50 000 kr eller mer |
|---|---|---|---|---|---|---|
| Kampen | 1,2 s | 1,8 s | 2,3 s | 2,9 s | 4,7 s | 6 s |

- Slumpen gör den upp till 8 % kortare eller längre. Det är priset på fångstkortet som räknas, med alla bonusar, och sitter det flera fiskar på kroken räknas de ihop.
- Vanliga fiskar går fortare än förut och dyra tar längre tid. Talen (`KAMP`) är valda så att det tar lika lång tid att klara varje värld som när kampen följde sällsyntheten. Ändras de: kör `node balans/simulera.js 20`, som räknar med samma kurva.
- Bossar och sagofiskar har sin egen kamp (`boss.js`). En haj är inte värd något, så där är tiden som förut och avslöjar inget.
- Test: `node test/kamp.js`.

## Svepa ner fisken i båten

Medan fisken flyger upp som en siluett går det att ta tag i den med fingret (eller musen), dra runt den och svepa den neråt. Då far den rakt ner i båten på 0,2 sekunder, båten guppar till och fångstkortet kommer direkt. Gör man ingenting flyger den precis som vanligt. Allt ligger i `prototyp/svep.js`.

- **Man kan inte tappa fisken:** släpper man den utan att svepa flyger den resten av vägen själv, minst lika fort som annars. Fisken, priset och kortet är desamma hur man än gör.
- **Lätt att träffa:** det räcker att trycka i närheten av fisken (`NARA` och `MINST`), och ett svep som börjar bredvid tar med sig fisken om det går över den. Ett snabbt kort svep (`FART` och `KORT`) räcker, eller ett lugnt drag en femtedel av skärmen (`LANGT`).
- **Flera fiskar på kroken** följer med på samma lina, och alla landar.
- **Så fungerar det:** medan man håller i fisken står flyktens klocka (`fiske.t` i `bat.js`) stilla, och ett svep gör bara att den tar slut tidigare. Vyn (`pov3d.js`, eller kartan i `bat.js`) talar om var fiskarna är på skärmen (`Svep.plats`), och får tillbaka var den ska rita dem när spelaren har tagit över.
- Bossar, hajar och sagofiskar påverkas inte.
- `node test/svep.js` provar alla sätt att svepa, avbrott mitt i, flera fingrar, 150 slumpade fångster och 3D-vyn på båda hållen.
- **Provsidan:** `python3 svep/prov/bygg.py <mapp> svep/prov/filer.txt` bygger en egen sida där det hela tiden flyger upp nya fiskar, med inställningar för fisk, antal och slow motion. Den har ett eget tomt minne och rör aldrig ett sparat spel. Behövs en ny bild i den: lägg till den i `filer.txt`.

## App-ikon och Google Play

- `app-ikon/`: app-ikonen (en abborre som hoppar ur vattnet), Play-ikonen 512 × 512, den runda "maskable"-varianten och Play-bannern 1024 × 500. Ritas om med `python3 rita_ikon.py`.
- `prototyp/manifest.webmanifest` och `prototyp/sw.js` gör spelet till en installerbar webbapp (PWA), vilket behövs för att paketera det för Google Play med PWABuilder.

## Kartan uppifrån

Båtvyn ser ut som ett flygfoto av samma värld som 3D-vyn. Allt är bara utseende: land, stränder, krockar och vägar kommer från samma kartbilder som förut.

- **Träden** är samma träd på samma ställen som i 3D-vyn. Var de står räknas ut på ett ställe, `prototyp/vaxter.js`, som båda vyerna använder. De är fotograferade rakt uppifrån (`natur/uppifran.py`), och varje träd är en låg kon, så att skogen får djup när båten åker.
- **Skuggorna** (`prototyp/kartnatur.js`) ritas först till en egen liten bild, ljuskartan, som marken, vattnet och träden sedan läser. De följer solen och månen, och är som längst morgon och kväll.
- **Marken** ritas av `prototyp/land.js`.
- **Vattnet** ritas av `prototyp/bat.js`: vågor åt tre håll, byar som drar över sjön, himlen och solglittret, och ljusnätet på botten där det är grunt. Färgerna är lite lugnare än nyansen i `img/nyans.png` (`vattenTon`).
- Kustområden, guld och diamant ligger ovanpå vattnet men under vassen och träden. Bossar, båtar, bojar och skyltar ritas överst som förut.
- Tills bilderna är hämtade, eller om det inte går att hämta dem, visas vatten och land utan träd. Spelet fungerar ändå.
- `node test/karta.js` kontrollerar bilderna, att kartan ritas utan fel, även utan bilder, och att den kommer tillbaka när telefonen har tömt grafikminnet.

## Turbo på båten

Har båten åkt i 10 sekunder utan att stanna går den 50 % fortare (`prototyp/turbo.js`). Det gäller alla båtar i alla världar, och tar slut när båten stannar.

- **Räknas inte som stopp:** att byta mål i farten eller att vända. Trycker man på Kasta bromsar båten som vanligt.
- **Slår till** först på en raksträcka (`EFTER`, `MER`), aldrig mitt i en tvär sväng eller när båten ändå är framme strax. I svängar är det kurvan som bestämmer farten, precis som förut (`vag.js`).
- **Så ser det ut:** båten rycker till och en ring av skum går ut, och sedan sprutar vattnet från fören, två vågor breder ut sig bakom båten och den drar ett långt vitt kölvatten. Kameran backar 9 % och den som ror tar snabbare årtag. Skummet ritas av ett eget litet program på grafikkortet, bara där det ligger, och har samma ton som vattnet, även på natten. Det byggs medan båten åker de första sekunderna, så att det inte hackar när turbon slår till.
- Ingen text och ingen knapp. Ett ljud (`turbo` i `ljud.js`) och en kort vibration. Har man valt mindre rörelse i telefonen backar inte kameran och båten rycker inte.
- Inget sparas i spelet. Laddar spelet om sig självt i farten fortsätter turbon (`uppdatering.js`).
- Andra spelare ser att båten går fortare, men inte skummet. Bottarna har ingen turbo.
- Test: `node test/turbo.js`.

## Akvariet

Fliken Akvarium visar ett glasakvarium med lampa som står på en bänk i ek. Fiskarna är i 3D och simmar mellan växterna, roten och skattkistan.

- Allt innanför glaset ritas av `prototyp/akvarietank.js`. Sakerna är platta bilder på olika djup, och kameran rör sig lite i sidled och när man rullar, så att det syns att tanken är djup. `PLATS` bestämmer vad som står var, i alla tankar från en liten telefon till en dator.
- Fiskens kropp byggs av samma bild som på korten: för varje kolumn blir den täckande delen en oval, och fenorna en tunn skiva i mitten. Ryggraden böjer sig i en våg bakåt, och stjärten släpar efter när fisken vänder.
- Fiskarna väljer den väg där de är minst i vägen för varandra, och glider undan i höjdled när två möts (`nyttMal()` och `simma()`), så att alla syns även i en full tank.
- Trycker man på vattnet faller flingor med mat, och fiskarna simmar dit och äter (`stro()`, `sjunk()` och `jaga()`). Det är bara för nöjes skull och ger inget.
- Utseendena (guldig, regnbåge, zebrarandig och så vidare) läses ur css:en för korten (`malaFisk()`), så ett nytt utseende eller en ny värld fungerar av sig själv.
- Lampan, glaset, bänken och skylten är vanlig css (`prototyp/akvarium.css`). Bänken går från kant till kant (`--kv` och `--kh`). På natten i spelet blir rummet mörkt och akvariet lyser upp väggen (`--natt`).
- Saknar telefonen WebGL ritas en enklare tank med samma saker (`enkel()`). Slänger telefonen grafikminnet byggs allt upp igen.
- Nya saker i tanken: lägg till en funktion i `SAK` i `akvarium/rita_tank.py`, kör den, och klistra in tabellen den skriver ut i `SAKER`. Ställ ut saken i `PLATS`.
- **Helskärm när man vilar** (`prototyp/akvarievila.js`): har man inte rört något på 15 sekunder (`EFTER`) växer akvariet ut över hela skärmen, som en levande bakgrund. Minsta tryck, klick, rullning eller tangent tar en tillbaka, och det första trycket trycker aldrig på något under. Att bara röra musen räknas inte: det nollställer inte de 15 sekunderna, avbryter inte vägen in och tar en inte ur helskärmen. Pekaren syns då i två sekunder (`MUS`) och göms sedan igen. Det händer inte med tomt akvarium eller medan ett kort är öppet, och kommer ett kort upp går akvariet tillbaka av sig självt.
  - Duken flyttas till ett lager över skärmen (`#akvVila`), och varje bild säger `steg()` vilken ruta tanken ska fylla. `matt()` i `akvarietank.js` ställer då om vattnet och växterna efter den, så att fiskarna simmar vidare hela vägen. Växter som bara får plats i en bred tank växer upp ur sanden.
  - Skärmen hålls tänd (Wake Lock) i högst två timmar (`VAKEN`), sedan får telefonen slockna som vanligt.
  - Loggen skriver hur länge det var framme (`akvhelt`). Prova direkt i konsolen: `AkvarieVila.starta()`. Test: `node test/akvarievila.js`.
- Fiskarna tjänar 1,25 % av sitt värde i minuten (`RANTA` i `prototyp/akvarium.js`). När spelet är stängt, eller man är i en annan app, tjänar de en femtedel av det (`BORTA_TAKT`), i högst 200 timmar (`BORTA_MAX`).
- `node test/akvarium.js` provar fiskarna, trycken, alla skärmstorlekar, natten, inkomsten när man är borta, tanken utan WebGL och att inget ritas när man är i en annan flik. Prova själv i konsolen: `Akvarium.tank.prov`.

## Prestanda

- Vattenshadern (`prototyp/bat.js`) räknar bara det som syns i varje pixel. Lägger du till något: sätt det i en `if` där det annars blir noll.
- Kartan (båtvyn) läser färdiga bilder i stället för att räkna fram allt i varje pixel, så den är ungefär lika snabb som den gamla fast den visar mer. Bilderna suddas ut på håll av sig själva (mipmaps), så att inget flimrar. Under täta kronor hoppas marken över. Se "Kartan uppifrån".
- Strandlinjen är kantutjämnad: på den pixelbreda remsan där land möter vatten räknas båda och blandas. Brus som blir mindre än ett par pixlar tonas ut med `brusLangt()`, annars flimrar det när båten åker.
- Vattnets vågor böjs av likadant hela tiden på varje ställe. Det räknas ut en gång för vattnet runt båten och sparas i en liten bild (`varpBild()` i `prototyp/bat.js`). Skuggorna på kartan (`ljus()` i `prototyp/kartnatur.js`) ligger också kvar i upp till en femtedels sekund och följer med marken. Båda gör att kartan kostar mindre att rita och ser likadan ut.
- 3D-vyn (`prototyp/pov3d.js`) förbereds lite i taget medan man åker båt (`forbered()`), och bara de rutor av världen som kameran ser ritas.
- **Ett attribut och en uniform får aldrig heta likadant i samma grafikprogram.** Chrome godtar det, men webbvyn i Android-appen säger nej. Så var det i `slaIhop()` i `prototyp/kartnatur.js` till och med 2027-01-02: kartan i appen saknade alla träd, och fyra stora bilder lades in på nytt i varje bild (14 bilder i sekunden i stället för 60). Alla test säger nu till (`test/utan-slump.js`), och `android/prov` kollar att träden finns i appen. Går något inte att bygga: försök aldrig igen i varje bild.
- **Android-appen kommer inte ihåg något mellan gångerna.** Chrome sparar färdiga grafikprogram på telefonen, men det gör inte webbvyn i appen. Där byggs de drygt 60 programmen till 3D-vyn om vid varje start, medan man åker båt. Därför bygger `byggProgram()` i `prototyp/pov3d.js` ett program åt gången och väntar tills grafikkortet är klart med det, och stora bilder läggs in i grafikminnet i remsor (`laggIn()` i `prototyp/natur.js`). Lägg aldrig in flera program eller en hel stor bild på en gång medan kartan syns.
- Filmgrafiken börjar provas på mellansteget (`START` i `prototyp/film.js`) och går uppåt så länge telefonen hinner med. Förut började den på full skärpa, och då fick långsamma telefoner sitt tyngsta arbete precis när spelet startade.
- Hur fort kartan går på riktiga telefoner står i loggen: `grafik`, `karta` efter 3 sekunders åkande, och `grafik`, `start` som visar de första 45 sekunderna (`matFart()` och `matBorjan()` i `prototyp/bat.js`).
- Skogen i 3D-vyn är delad i 16 tårtbitar runt båten, och bara de som syns ritas. Träd som är helt skymda av andra träd tas bort när man lägger sig på ett nytt ställe (`N.blick` och `N.valj` i `prototyp/natur.js`), och de närmaste ritas först så att det bakom dem inte räknas i onödan.
- `prototyp/tre.js` är three.js med bara de delar som används. Använder `pov3d.js` något nytt ur `THREE`: kör `sh prototyp/verktyg/bygg_tre.sh`.
- `prototyp/stod.js` lägger till sådant som saknas i äldre webbläsare (t.ex. iOS 15).
- Akvariet är en enda WebGL-canvas (`prototyp/akvarietank.js`) med omkring 35 små utritningar per bild, och det ritas bara när tanken syns på skärmen. Medan man rullar pausas effekterna på korten under den (klassen `rullar`).
- **Få lager på korten.** Varje lager kostar grafikminne, och tar det slut hoppar telefonen över lager: då syns kort utan text eller knapp (hände Melvin i Akvariet 2026-12-23). Därför har bara fiskbilden `will-change` i Hinken och Akvariet, inte mönstret bakom texten (`.post::before`), så att kortet, mönstret och texten blir ett lager. Medan akvariet är i helskärm göms korten (klassen `akv-hel`). Test: `node test/kortlager.js`. Prova själv med lite minne: starta Chrome med `--force-gpu-mem-available-mb=96` (det som Android ger telefoner med under 2 GB minne).
- **Fångstkortet målas en gång, fast det växer.** När Behåll och Sälj fälls ner blir kortet högre i varje bildruta. Kortets kant och botten är därför egna skivor (`.kant > i` och `.kbotten > b`) som har den slutliga höjden från början och bara klipps av i nederkanten så länge. Höjden står i `--kh` på `.fangst-skym` och sätts i `prototyp/valknappar.js`. Innan dess målades stora bilder om 60 gånger i sekunden, grafikminnet tog slut och kortet försvann en bildruta och kom tillbaka (hände Melvin efter ett byte 2026-12-24, då hela Hinken ligger bakom kortet). Lägg därför aldrig en stor bakgrund eller ett sken på själva `.fangst`: bakgrunden hör hemma i skivorna och skuggan på `.kant`. Hinken och Akvariet slutar dessutom att röra sig och blir ett enda lager när ett kort har legat över dem i 0,4 sekunder (`platt` i `prototyp/akvarium.js`). Test: `node test/kortblink.js`, som filmar kort efter kort med 40 MB grafikminne.
- **Klipp aldrig något som rör sig med `clip-path`.** Webbläsaren gör då en mask som är 1 000 pixlar större åt varje håll. De glimmande stjärnorna på fina fiskar (`gnista()` i `prototyp/app.js`) var 18 pixlar breda men tog minne som en hel skärm var, och därför kunde bitar av fångstkortet saknas en bildruta. Nu är de små svg-bilder. Test: `node test/kortblink.js masker`.
- **Animera bara `transform` och `opacity`** på fiskarna, korten och knapparna. Dem flyttar grafikkortet utan att något ritas om. Animeras `background-position`, `box-shadow`, `drop-shadow`, `blur` eller en egen variabel ritas bilden om i varje bildruta, och med en hink full av sällsynta fiskar laggar det. Ett sken som sveper är därför ett eget lager (`::before`) som är tre gånger så brett och flyttas, och en kant som skiftar färg är två lager som tonas i varandra. Det gäller även `stil.css` i de andra världarna. `node test/effekter.js` säger till om något ritas om (behöver Playwright).
- Korten med lysande kant (nivå 5 och 6) ligger i en ram, `.post-ram` (`kortRam()` i `prototyp/app.js`), för skenet runt kortet får inte ligga i själva kortet. Fångstkortets vridande kant är `.kant` (`prototyp/fx.css`), och materialet i det är `.kbotten` (`prototyp/kortyta.css`).
- Kort i Hinken och Akvariet som är utanför skärmen står still (klassen `utom`), och alla står still medan ett kort eller fiskhandlaren ligger över (klassen `vilar`).
- Slingorna i `bat.js`, `pov3d.js` och `akvarium.js` sover när man är i en annan flik (`vackSlinga()` i `prototyp/bat.js`), så att telefonen slipper räkna i varje bildruta. Lägger du till en ny slinga: låt den också sova.
- Bakom ett suddigt kort står båtvyn och 3D-vyn still (`bakomKort()` i `prototyp/bat.js`). En enda bild av 3D-vyn kan ta längre tid än två bildrutor på en telefon, så annars hackar det som rör sig framför. Är det inte suddigt bakom (sagofiskarna) ritas de ungefär 20 gånger per sekund, men inte medan mynt faller eller konfetti sprakar.
- Fiskhandlaren: bilderna av honom packas upp i förväg vid sidan av spelet, några åt gången (`packaUpp()` och `BILDER` i `prototyp/byte.js`). Får han en ny pose: lägg in bilden i `BILDER`, annars hackar det när den visas.
- Film med före och efter: `prestanda/fler-stallen.mp4`.
- Mynten ritas från färdiga små bilder, aldrig som former i varje bildruta. Landade mynt läggs in i högen 24 åt gången, för högens bild är stor och måste skickas om till skärmen varje gång den ändras.
- Flikarnas bakgrund ligger i `html::before`. Använd inte `background-attachment: fixed`, för då ritas hela sidan om när man rullar.
