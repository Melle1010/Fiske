# Servern för andra spelares båtar och gemensamma fiskeplatser

Servern gör att spelare ser varandras båtar och samma guld- och diamantplatser. Den ligger på Melvins
Cloudflare-konto som Workern `fiske-online` (gratisnivån) på `wss://fiske-online.fiskespelet.workers.dev/v1`. Själva spelet ligger
kvar på GitHub Pages.

- `src/index.js`: hela servern och språket mellan spelet och servern (överst i filen). Varje värld i spelet är ett eget Durable Object, se Världarna nedan.
- `src/varldar.js`: världarna. `src/varldar/<id>/`: världens karta, bossar och takt, skapade av verktygen. Nordens ligger direkt i `src/`.
- `src/film.js`: räknar ut bottarna några minuter i förväg, så att servern får sova. Se Filmen nedan.
- `src/namn.js`: städar namnen som spelarna har valt. Fula ord, telefonnummer och tomma namn blir "Fiskare" för andra spelare.
  Nya ord läggs till i `DELAR` (stoppas överallt i namnet) eller `ORD` (stoppas bara som eget ord).
- `src/konton.js`: inloggningen och de sparade spelen, se Kontona nedan. `../prototyp/konto.js` är spelets del.
- `src/register.js`: registret över spelare och gåvorna till dem, se Dashboarden nedan. `../prototyp/gavor.js` är spelets del.
- `src/bottar.js`: hur bottarna åker och fiskar, se nedan. `src/botterna.js`: vilka de är, femton i varje värld. `src/rutter.js`: deras fiskeplatser och rutter, skapad av `verktyg/rutter.mjs`.
- `src/platser.js`: guld- och diamantplatserna, se nedan. `src/platsdata.js`: stränderna där de kan dyka upp, skapad av
  `verktyg/platser.mjs`.
- `src/kuster.js`: kustområdena, se nedan. `src/kustdata.js`: sorterna och sträckorna, skapad av `verktyg/kuster.mjs`.
- `src/bossar.js`: bossarna, se nedan. `src/bossdata.js`: ställena och bottarnas vägar dit, skapad av `verktyg/bossar.mjs`.
- `../prototyp/online.js`: spelets del. Ansluter tyst 1,5 s efter start. Går det inte fortsätter spelet som single player, och
  nya försök görs efter 3 s, 6 s, 12 s … som mest var femte minut.
- `test.mjs`: test av servern, se överst i filen. `namntest.mjs`: test av namnfiltret, även mot alla namn som spelet kan slumpa.
  `botttest.mjs`: kör bottarna i många timmar, i början, mitten och slutet av spelet, och kollar att de håller sig på vattnet och i öppna
  områden och att alla klarar hela spelet (behöver ingen server).
  `platstest.mjs`: guld- och diamantplatserna, och att de är lika sällsynta som förut (behöver ingen server).
  `kusttest.mjs`: kustområdena, att servern och spelet räknar likadant, och hur ofta man hittar dem (behöver ingen server).
  `bosstest.mjs`: att servern och spelet alltid menar samma boss på samma ställe (behöver ingen server).
  De fyra senaste gäller Norden, eller en annan värld med `--varld amazonas`. Är kartan där en platshållare säger de det och slutar.
  `varldtest.mjs`: att varje värld är sin egen server, att bottarna bara finns där någon är och att allt som var sparat före världarna finns kvar
  (`gammalt-lage.json` är sparat av den gamla servern). Kör hela servern i node med en låtsasklocka (`verktyg/lokalt.mjs`), både vaken och när den somnar
  och glömmer mellan varje händelse.
  `kontotest.mjs`: kontona, att inget sparat spel skrivs över eller försvinner, och att dashboarden aldrig får veta något hemligt.
  `node varldtest.mjs ws://127.0.0.1:8787/v1` gör samma sak mot `npx wrangler dev`.

## Prova på den egna datorn

1. `npx wrangler dev` i den här mappen.
2. `python3 -m http.server 8080 -d prototyp` i repots rot.
3. Öppna `http://localhost:8080/index.html?server=ws://localhost:8787/v1` i två fönster. Utan `?server=` ansluter spelet inte lokalt.

`npx wrangler dev` startar om när något i `src/` ändras. Ska verktygen köras samtidigt: kör servern på en kopia av mappen.

## Kontona

Första gången man öppnar spelet väljer man ett namn och ett lösenord (Melvin 2026-12-23). Den som redan har ett sparat spel får sitt namn ifyllt. På en annan telefon eller dator
loggar man in med samma namn och lösenord, och då kommer spelet dit. Kontona ligger i ett eget Durable Object (`Konton`, objektet `alla`), skilt från världarna: går det ena
sönder fungerar det andra. Spelet frågar med vanliga anrop, `POST /konto`, inte genom anslutningen till världen.

- **Lösenordet.** Spelet räknar om det till en nyckel (PBKDF2, 600 000 varv, eget salt), och inloggningen jämför med en kontrollsumma av nyckeln med ytterligare ett salt. Melvin vill också kunna
  läsa lösenorden i dashboarden, för den som har glömt sitt (2026-12-23). Därför skickas även lösenordet, och det sparas krypterat (AES-GCM) i tabellen `losenord`. Nyckeln till dem ligger i ett eget
  objekt av samma klass (`nyckel`) och lämnar det aldrig. De hämtas bara när han trycker på Visa (`visa: { losen: true }` eller kontots nr), och får aldrig skrivas i en logg. Ett konto från före det
  har inget lösenord här förrän spelaren loggar in nästa gång. Det står i spelets ruta och i integritetspolicyn att vi kan se lösenordet: ändras det ena ska det andra ändras också.
  Varje inloggad enhet har en egen slumpad nyckel. Efter 10 fel i rad får man vänta en kvart, efter 20 en timme och efter 50 ett dygn.
- **Inget sparat spel får försvinna.** Spelet i webbläsaren gäller alltid medan man spelar. Varje uppladdning har ett nummer (`ver`) och säger vilket den bygger på (`fran`). Bygger den på något annat
  än det som ligger här säger servern nej. Bara enheten som senast öppnade spelet får ladda upp.
- **Två enheter samtidigt (Melvin 2026-12-23).** Man spelar på en i taget. Spelet som är öppet har en länk hit (`GET /konto` med WebSocket). Öppnas spelet på datorn säger servern till telefonen
  (`slapp`), som direkt laddar upp det allra sista och pausar, och först då får datorn spelet. Telefonen visar ett litet kort: "Du spelar på din Windows-dator. Fortsätt här". Svarar den inte inom
  4 sekunder tar datorn över ändå. En telefon som ingen rör tar aldrig över av sig själv när nätet kommer tillbaka (`vill: 0`). Två fönster i samma webbläsare fungerar likadant, utan servern
  (`fiske-fonster` i localStorage), och ett gammalt fönster kan aldrig skriva över det sparade spelet (`skrevAnnat` i `../prototyp/sparning.js`).
- **Spelat på båda när den ena var utan nät:** spelen slås ihop (`../prototyp/slaihop.js`). Fångster, pengar och köp från båda räknas, en gång. Till det behövs spelet som båda byggde på. Därför sparas
  varje spel som en enhet har kvar när en annan skriver över det (tabellen `baser`, och `bygger` säger vilken enhet som har vad). Båda spelen läggs också undan som säkerhetskopior. Finns basen inte
  kvar, eller är det två olika spel, får spelaren välja, och det bortvalda läggs undan både på servern och i webbläsaren (`-undan` och `-enhet` i `../prototyp/sparning.js`).
  Nytt fält i det sparade spelet? Läs listan överst i `slaihop.js`: ett tal som ska räknas ihop från båda enheterna måste läggas till där. Test: `node test/slaihop.js`.
- **Säkerhetskopior:** en om dagen i sju dagar, och de tio senaste gångerna något byttes ut. De går att lägga tillbaka i dashboarden, och det går också att ångra.
- **Man måste vara inloggad för att spela (Melvin 2026-12-23).** Loggas någon ut från dashboarden säger servern det direkt till spelet (`ut`), som laddar upp det sista och visar inloggningen så fort
  kastet är klart. Den går inte att stänga. Spelet i webbläsaren är kvar och följer med när man loggar in igen. Den som är inloggad men saknar internet spelar som vanligt, och det laddas upp sedan.
  Den som aldrig har haft ett konto får spela så länge servern inte går att nå.
- Loggar man in där någon annan har ett spel utan konto kommer det spelet tillbaka när man loggar ut.
- Ger Melvin en spelare ett nytt namn byts också namnet man loggar in med. Ett konto som ingen har använt på två år tas bort.
- Test: `node server/kontotest.mjs`, och `node test/konto.js` som provar allt i en riktig webbläsare med flera enheter. `verktyg/kontoserver.mjs` kör kontona i node.
- Kostnad: en skriven rad per uppladdning, en gång i minuten medan man fiskar (efter 10 sekunder vid köp och liknande) och när spelet stängs. Det blir ungefär 70 rader per speltimme utöver
  tabellen under "Vad gratisnivån räcker till", så dygnets 100 000 rader räcker till ungefär 500 speltimmar i stället för 750.

## Världarna

Varje värld är sin egen server: ett eget Durable Object av samma klass (`Varld`), så ingen ny migration behövs. Spelet säger vilken i adressen, `?varld=afrika`.
Utan den är det Norden, `varld-1`, precis som förut, så äldre versioner av spelet och allt som är sparat fungerar som vanligt. De andra heter `varld-afrika` och så
vidare, och skapas första gången någon åker dit. En värld som inte finns nekas (404). Man ser bara dem som är i samma värld.

En värld där ingen riktig människa är kostar ingenting: där finns inget larm, ingen klocka och inga bottar som räknas. När den första kommer räknas det ut hur långt
bottarna har kommit under tiden, och när den sista går sparas de och larmet tas bort.

**Registret, loggen, gåvorna och inställningarna finns bara i Norden.** Spelet har en enda anslutning, till sin värld. När spelet i Afrika berättar hur långt det har
kommit skickar Afrikas objekt det vidare till Nordens (`rapporten` i `src/index.js`, ett anrop mellan objekten) och får tillbaka gåvorna, hur långt loggen är sparad och
om namnet är dolt eller spelaren bortkopplad. Det valdes framför att spelet håller två anslutningar: då hade varje spelare väckt två objekt, och ett tapp på den ena hade
gett två olika svar. Kostnaden är ett extra anrop varannan minut, ungefär 30 per speltimme, och det märks inte i siffrorna under "Vad gratisnivån räcker till". Går
Nordens objekt inte att nå syns båtarna ändå, och spelet skickar samma sak igen nästa gång.

- Registret minns världen (`varld`) och hur långt man har kommit i var och en (tabellen `varldar`). Byter man värld byts pengar, utrustning och fångster mot den nya
  världens, precis som i spelet (`EGET` i `../prototyp/sparning.js`). Namn, level och båtens utseende är samma överallt.
- Åker någon till en annan värld är hen aldrig inne i två: den nya anslutningen gäller, och den gamla sätter inget som "gick" efteråt.
- Ändrar Melvin något i dashboarden skickar Nordens objekt det till de världar där någon är (`gemensamt`). Bottarna och de egna platserna i en värld sparas i den världens objekt.
- Larmar en värld inte på länge och ingen är där, finns den ändå kvar med sina bottars timmar.

### Filmen

Bottarna bryr sig aldrig om vad spelarna gör. Därför räknar servern ut dem tre minuter i förväg (`LANGD`), skickar alltihop till spelen som en film och somnar. Den vaknar av
ett larm strax innan filmen är slut (`FORE`) och gör nästa. Samma början ger alltid samma film, så den kan räknas ut igen om objektet har tappat sitt minne. Spelet visar varje besked när
dess tid kommer. Det fungerar bara i spelen från och med `KAN` 13, som ansluter med `?v=2`. Är någon inne med ett äldre spel (bara i Norden) får den samma båtar i småbitar som förut,
och då måste Nordens objekt vara vaket så länge.

De nya spelen säger också till mer sällan. Fångsterna, loggen och hur långt man har kommit skickas i ett enda meddelande varannan minut, eller direkt när en gåva har kommit fram, när man
lämnar spelet och när Melvin har dashboarden öppen (`ofta`). Båtens plats skickas bara när någon annan spelare är så nära att det syns. Är man ensam följer den med rapporten.

### Göra en värld klar

    node server/verktyg/varld.mjs amazonas

Ett kommando gör allt som servern behöver ur världens karta, arter, utrustning, båtar och bossar i `../prototyp/varldar/<id>/` och `../prototyp/img/varldar/<id>/`: rutterna, kusterna,
hur många kustområden varje sjö ska ha, guldplatserna, bottarnas vägar dit, bossplatserna, takten och hur sällsynt guldet ska vara, och sedan kör det testerna. Kustområdena
(`kusttakt`) och guldet (`guldtakt`) provfiskas fram, så att man hittar dem ungefär lika ofta i alla sjöar, hur stora de än är. Talet `kuster` i `karta.js` är bara var det börjar. Flera världar går bra på en gång, och utan namn tas alla utom Norden.
Det skriver `src/varldar/<id>/` och `../prototyp/varldar/<id>/kustdata.js`, aldrig något i Norden. Siffror, namn och bossar hämtas alltid ur spelets filer, så de kan inte komma i otakt.

| Ändrat i spelet | Kör |
|---|---|
| Kartan (även små ändringar) eller `omraden` i `karta.js` | `varld.mjs <id>` |
| Arter, priser, spön, beten, båtar | `varld.mjs <id> takt` |
| Bossarna eller sagofiskarna | `varld.mjs <id> bossar` |
| Sorterna av kustområden (`varianter.js`) | `varld.mjs <id> kuster` |
| `LISTA` i `prototyp/varld.js`, till exempel `klar: true` | `varld.mjs korallhavet takt` (skriver `src/varldar/lista.js`) |

Kommandot säger vilka av spelets filer som fortfarande är platshållare. För dem används priserna i `varldar/stege.json`, och är kartan en platshållare åker bottarna på Nordens rutter och det finns
inget guld. **Kör det därför igen för alla fyra världarna när alla delar är hopslagna, innan servern läggs ut:** är kartorna desamma räcker
`node server/verktyg/varld.mjs kuster bossar takt` (ett par minuter per värld) och sedan `node server/verktyg/varld.mjs prov`. Säger det att ett område inte går att nå är kartan för smal där det står, och då
kommer spelarna inte heller dit. Hela kommandot tar fem till femton minuter per värld, mest för rutterna och testerna (`prov`). `TRADAR=2` framför använder färre kärnor.

En helt ny värld: lägg till den i `LISTA` i `prototyp/varld.js`, gör `src/varldar/<id>.js` som de andra, lägg till den i `DELAR` i `src/varldar.js`, och skriv femton bottar i `src/botterna.js`.

## Bottarna

Det finns femton bottar i varje värld (`src/botterna.js`), med egna namn, vanor och båtar. Tio av dem (`INNE`, eller det antal som Melvin har valt, samma i alla världar) åker och fiskar
så länge minst en riktig spelare är inne i just den världen. Annars räknas ingenting, och servern får sova. En bott är inne 12 till 40 minuter (`PASSTID`). Sedan loggar den ut när den står still, och en
av de andra loggar in där den var sist. De byts en i taget. De har olika favoritsjöar, tempo och båtar, och de väljer sällan samma ställe. Fisket är bara en tidtabell som ser ut som fiske för andra.

- Finns det en guld- eller diamantplats i närheten (`SER`) åker de dit och fiskar upp den, oftast en bott per plats (`DELAR`). Det tar
  inget från spelarna. Vägarna dit står i `src/platsvagar.js`, skapad av `verktyg/platsvagar.mjs`.
- Är en boss framme åker de dit på samma sätt, högst tre åt gången (`VID_BOSS`). De märker den vid olika tid (`BOSS_DROJ`), kämpar 2 till 4 gånger
  i ungefär en minut (`FORSOK`, `KAMP`) och åker sedan vidare. Varje bott fångar samma boss högst en gång. En bott som inte har öppnat området hittar bossen i Hemsjön, precis som en spelare.
  Tre av bossens ställen i Skärgården och Havet når de inte, och då struntar de i den. En sagofisk är bara kvar i tio minuter, så dit skyndar de sig (`SAGA_DROJ`).
- Level, båt och öppna områden följer av hur många timmar en bott har "spelat". `start` i `BOTTAR` är timmarna från början och
  `takt` hur snabbt den kommer framåt jämfört med en vanlig spelare. Det finns inget tak (Melvin 2026-12-22): efter ungefär 29 timmar
  (`KLART`) har den klarat hela spelet, och leveln fortsätter uppåt efter det. Med 3 timmar per dygn tar det två till fyra veckor.
  Vill man stoppa en bott går det i dashboarden. Höj `OMGANG` om alla ska börja om från `start`. Siffrorna för vad man hinner på en
  timme (`XP`, `BATAR`, `OPPNA`) kommer från `balans/simulera.js`. Nordens står i `src/varldar/norden.js`, de andra världarnas i `src/varldar/<id>/takt.js` (`verktyg/takt.mjs`).
  Ändra dem inte så att en bott tappar level eller båt.
- I de nya världarna börjar alla femton från början, i första området med världens första båt. Leveln har de med sig: den som är i Afrika har redan klarat tre världar.
  `FORE` i `takt.js` är hur mycket en vanlig spelare har hunnit med dit, och `mer` i `BOTTAR` gör att inte alla har samma level.
- En bott håller till i samma område i 8 till 30 minuter (`HEMMA`) och väljer sedan ett nytt (`valjHem`): helst en favoritsjö eller det
  område som den låste upp senast, och hellre ett där det inte redan är många bottar. Är det långt bort åker den hela vägen dit.
- När ingen har varit inne på minst 15 minuter räknas pass på 20 minuter fram för tiden som gått, cirka 3 timmar per dygn.
- Är någon alltid inne går det långsammare framåt efter 3 timmar, annars hade alla klarat spelet på ett par dygn.
- Timmarna och var de är sparas i objektets lagring (nyckeln `bottar`) med varje film, och när den sista spelaren går. Det som har hänt dem skrivs i loggen var femtonde minut, när den sista går och när dashboarden öppnas.
- Alla har gjort om sin båt, precis som spelarna kan, och ingen är lik en annan (`src/bottstil.js`, se `../batdesign/LASMIG.md`). Utseendet följer av vilken bott och vilken båt det är.
- Varken spelet eller det som skickas till det visar att en båt är en bott (Melvin 2026-12-22). Spelet vet det bara för att bottarna kommer som film.
- Har Nordens karta ändrats: `node verktyg/rutter.mjs`, `node verktyg/kuster.mjs`, `node verktyg/platser.mjs`, `node verktyg/platsvagar.mjs`,
  `node verktyg/bossar.mjs`, sedan `node botttest.mjs`, `node bosstest.mjs`, `node kusttest.mjs` och `node platstest.mjs`, och lägg ut servern.

## Guld- och diamantplatserna

Alla spelare ser samma platser på hela kartan. De ligger längs stränderna, som kustområdena, på 74 sträckor (`GULDDATA` i
`../prototyp/kustdata.js`) som är indelade i 19 zoner. Vilken strand och när en plats dyker upp i zonen räknas ut ur klockan, så inget sparas
och platserna är desamma efter en omstart. Hur många som spelar ändrar ingenting.

- Samma meddelande har med serverns klocka (`klocka`), som spelet ställer dag och natt efter (`../prototyp/dygn.js`). Så är det samma tid för alla.
- Fångsterna (2–7 per plats, `FANGSTER`) räknas i spelet för varje spelare, i `../prototyp/platser.js`. Ingen kan fiska upp en plats för någon annan.
  Platsens storlek och färg visar hur många som är kvar för spelaren, så två spelare kan se samma plats olika stor.
- Guld, diamant och kustområden hamnar aldrig på varandra. En plats väljer helst en strand och en tid där det inte kommer något kustområde
  (`kustMellan` i `src/kuster.js`), och annars viker kustområdet undan i spelet. Där Melvin har lagt ut något eget kommer inget annat.
- Man ska stöta på guld och diamant ungefär lika ofta i alla sjöar, och lika ofta med som utan server. `TAKT` i `src/platser.js` styr hur ofta
  platserna dyker upp i varje område. Havet har mest, för där är det långt mellan stränderna. Den som åker runt och letar hittar fler,
  därför räcker en plats till bara en fångst om man nyss har fiskat upp en likadan. Ungefär 5,1 % av kasten är på guld och 1,3 % på
  diamant, och en ny guldplats dyker upp på skärmen ungefär var tjugonde minut.
- Hör spelet inget om platser på fem minuter gör det egna platser nära båten.
- Ändras perioderna, zonerna eller kartan: `node verktyg/kuster.mjs`, `node verktyg/platser.mjs` och `node verktyg/platsvagar.mjs` i den ordningen, sedan
  `node platstest.mjs`, som jämför med och utan server i alla områden med spelets riktiga kod (`MATT=1` skriver bara siffrorna), och lägg ut servern.

## Kustområdena

Spelet räknar själv ut var de är (`../prototyp/kuster.js`, beskrivna i `../README.md`). Servern räknar likadant för att kunna visa dem i dashboarden.
De som Melvin lägger ut själv sparas i `val.egnaKuster` och skickas till spelen som `{kuster: […]}`. Ett eget går före det som annars
hade legat på samma strand. Bottarna åker inte till kustområdena. Ändras sorterna eller tiderna: `node verktyg/kuster.mjs`, sedan `node kusttest.mjs`,
bygg dashboarden och lägg ut servern.

## Dashboarden

Melvin kan se och hantera spelare och bottar från en privat sida, se `../dashboard/LASMIG.md`. `src/skotsel.js` har alla kommandon och
regler, och Workflowet `fiske-skotsel` (klassen `Skotsel` i `src/index.js`) är vägen in. Det som är valt där sparas i objektets lagring
(nyckeln `skotsel`) och läggs ovanpå `BOTTAR`, så en ändring i `BOTTAR` gäller bara det som inte är ändrat i dashboarden.

### Fält och kommandon för världarna

För den som bygger sidan. Workflowet frågar alltid Nordens objekt, som hämtar det andra. Allt som fanns före världarna heter och betyder detsamma, så den gamla sidan fungerar och visar Norden.

**I varje svar** (även `{ gor: 'lage' }`):
- `varld` = id för den värld som `bottar`, `borttagna`, `platser`, `kuster`, `bossar`, `framme`, `vaken` och `granser` gäller. Norden om inget annat är valt.
- `varldar`: alla världar i ordning, `[{ id, namn, klar, b, h, omraden, spelare, vaken, bottar: { antal, inne }, senast }]`. `b` och `h` = kartans storlek, `omraden` = områdenas id i den
  ordning man låser upp dem, `spelare` = hur många riktiga som är där nu, `vaken` = någon är där och bottarna åker, `bottar.antal` = hur många bottar världen har, `bottar.inne` = hur många som är
  inne just nu (0 när ingen är där), `senast` = när någon riktig spelare var där senast (ms, eller null).
- `spelare`: alla som är inne, i alla världar, `[{ id, nr, varld, namn, dold, level, bat, x, y, h, v, f, inne, version }]`. `x` och `y` är på den världens karta.
- `bottar`: den valda världens, var och en med `varld`.
- `granser.omraden` och `granser.batar`: antalet områden och båtarnas id i den valda världen.

**Med `visa`:** `register.rader[]` har `varld` (där spelaren är eller var sist) och `allaFiskar`, `allaArter` (alla världar tillsammans; `fiskar`, `arter` och `pengar` gäller världen man är i). `spelaren.varld`, och
`spelaren.andraVarldar` för de världar hen har varit i men inte är i nu: `[{ varld, t, pengar, fiskar, arter, spo, bete, bat, omr, hink, akv, idx, … }]`, samma fält som spelaren själv har, som de var när hen åkte därifrån (`t`). `statistik.varld`: `{ norden: antal, afrika: antal, … }`, var spelarna i statistiken är eller var sist. Loggens rader har världen sist, se Loggen.

**Kommandon som kan ha `varld: '<id>'`** (utan den gäller de Norden):
- `bott`, `nybott`, `tabort`, `aterstall`, `bottgrupp`, `bottoriginal`, `bottin`, `bottut`, `bottflytta`: bottarna i den världen. En botts `bat` är en av `granser.batar`, `gillar` är nummer i världens `omraden`.
- `nyplats`, `tabortplats`, `nykust`, `tabortkust`: på den världens karta.
- `lage` och alla andra kommandon: `varld` väljer bara vilken värld läget i svaret visar.
- `nyttevent`: `varld` i varje event (`event: [{ event, procent, minuter, visa, start?, varld? }]`). Utan den gäller eventet i alla världar. En boss med `boss` eller `omrade` hör alltid till sin egen värld. Den kommer tillbaka som `event[].varld`.
- `ge`: `varld` i gåvan (`gava: { typ: 'pengar', antal, varld? }`). Utan den: saker, områden, fiskar och bossar till sin egen värld, allt annat dit där spelaren är. `flytta` räknar med den världens karta, så skicka `varld` med spelarens.
- Ny gåva `{ typ: 'biljett', till: '<id>' }`: skeppsbiljetten till en annan värld. Kräver spel med `kan` 16. `satt`, `ta` och `flytta` låses till den värld spelaren är i när de ges, och `lamna` lägger tillbaka i samma värld.

`inne`, `pass` och `dygn` är gemensamma för alla världar: skriver Melvin 7 är sju inne i varje värld där någon är. `sparapaket`, `dolj`, `stang` och allt om en spelare är också gemensamt.

**Nytt i loggen** (`HAND` i `dashboard/sida/ord.js`), med uppgifterna efter sorten: `varld`, `[id]` = åkte till den världen. `biljett`, `[id, kr]` = köpte biljetten dit. `varldspokal`, `[id]` = fick alla arter i den världen.

### Loggen (dagboken)

Spelet skriver upp allt som händer (`prototyp/dagbok.js`): fångster, missade napp, hajar, sålt, köp, akvariet, områden, bosskamper, level,
flikar, fel och när man kommer och går. Varje rad har tid, pengarna efteråt, antal i hinken och akvariet och var båten var. Ungefär var
fyrahundrade rad, och varje gång spelet startar, skrivs också hela hinken och akvariet. Raderna ligger i en kö på telefonen tills servern har
svarat `{ dagbok: tid }`, så inget försvinner utan nät (högst 1 500 rader, sedan tappas de äldsta och det syns i loggen).

`src/dagbok.js` sparar dem i tabellen `dagbok` i block om högst 150 rader, så att det blir få skrivningar (gratisnivån har 100 000 per dygn).
Högst 400 block per spelare och ett halvår. Tas en spelare bort ur registret försvinner loggen också. Bottarna har nummer 0.
I en annan värld än Norden har raden världens id sist (det nionde elementet). Saknas det hände det i Norden.
Skriver spelet upp något nytt: lägg till texten i `HAND` i `dashboard/sida/ord.js` och kolla att `prototyp/integritetspolicy.html` stämmer.

**Registret** (`src/register.js`) ligger i objektets SQLite-databas. Spelet berättar hur långt spelaren har kommit när det ansluter, när
något har ändrats och minst varannan minut: `{ jag: { … } }` (äldre spel som oftast var åttonde sekund). Hela rapporten sparas på en gång, högst
en gång i minuten per spelare för de äldre spelen, så att gratisnivåns 100 000 rader per dag räcker. Spelaren känns igen på ett slumpat hemligt id som spelet hittar på
(`S.profil.id`). Det lämnar aldrig servern: dashboarden ser bara ett löpnummer. Den som inte har spelat på 180 dagar (`GLOM`) tas bort.
Det som sparas står i `../prototyp/integritetspolicy.html` och, på engelska, i `integritetspolicy-en.html`. **Börjar spelet skicka mer måste båda ändras samtidigt.** Kontot går också att ta bort på webben, `../prototyp/ta-bort-konto.html` (adressen står i Play Console, prov: `node test/ta-bort-konto.js`).

**Gåvor** (pengar, utrustning, områden, fiskar, nästa fångst, liveevent, nytt namn, flyttad båt, och en omladdning av spelet) väntar på servern tills spelet har svarat
`{ fatt: [id] }`. Spelet minns id:na i sparningen (`S.fatt`), så inget kommer fram två gånger.
En gåva hör till en värld om saken, området, fisken eller bossen bara finns där (`af_spo3`), eller om Melvin har valt en. Då väntar den tills spelaren är i den världen (`gavansVarld` i
`src/varldar.js`, och `harhemma` i `gavor.js` om den ändå skulle komma för tidigt). Pengar utan vald värld hamnar i den värld man är i.

**Ta bort** går samma väg, med gåvan `ta` (pengar, utrustning, områden, fiskar), en spelare i taget. Spelet sparar det som togs i `S.tagna`, och `lamna`
ger tillbaka exakt det. Inget annat går att ta bort: `gava()` stoppar resten, och spelet tar inte emot det heller. `haj` bestämmer nästa kast (`Haj.nasta`).

Spelet talar om vad det klarar (`kan` i `{ jag }`, `KAN` i `../prototyp/gavor.js`). En gåva som den versionen inte förstår, se `NYARE` i `src/register.js`,
ligger kvar tills spelaren har laddat om till en nyare. Kommer det en ny sorts gåva: höj `KAN` och lägg till sorten i `NYARE`.
Regn till en enda spelare kräver 13, Sagofiske 14, Guldrush och Lyckopriser 17 (`NYA_EVENT`), en boss till en enda spelare 4, en boss med nivå 6 och en sagofisk som boss 10 (`attGe`).

`nasta` lägger en fisk på kroken till nästa kast. Med `kg` och `pris` (båda eller ingen, `KAN` 18) är det exakt den fisken, och värdet blir precis det
även i regn och under liveevent. Utan dem slumpas vikten och värdet när den nappar. `ater` ger i stället en exakt fisk direkt i hinken eller akvariet.

**Liveevent för alla** ligger i `val.event` och skickas till alla spel när de ansluter och när något ändras:
`{ event: [[id, typ, procent, visa 1/0, börjar om (s), slutar om (s) eller null, {boss, niva, omrade}]] }` (det sista bara för bossar). Listan ersätter den förra. Tiderna är sekunder från nu, eftersom
telefonernas klockor går olika. Sorterna och högsta styrkan står i `EVENT` i `src/register.js` och ska vara desamma som i `../prototyp/live.js`.
Event för en enda spelare är gåvor (`event` och `avsluta`), och hur det har gått syns i spelarens rapport.

**Bossarna och eventen som kommer av sig själva** lottas i `src/schema.js`, som är en exakt kopia av `../prototyp/schema.js` (`../test/live.js` kollar det). `platsFor()` i `src/bossar.js`
ger samma ställe som i `../prototyp/boss.js`. Servern skickar dem inte till spelen, utan behöver dem för bottarna och för listorna i dashboarden. Bossar från dashboarden är vanliga event.
En sagofisk kommer som boss med 1 procents chans varje hel timme och är kvar i tio minuter (`autoSaga()`, likadan i `../prototyp/boss.js`). Den har nivå 0 här, och inget `niva` i eventet.

**Egna guld- och diamantplatser** ligger i `val.egnaPlatser` och skickas tillsammans med de vanliga. De hamnar på den närmaste lediga stranden
(`narmasteStrand` i `src/platser.js`).

**Bortkoppling** gäller spelaren, så länge man väljer. För den som har en äldre version av spelet, utan nummer, gäller den nätverket:
IP-adressen sparas då tills tiden är slut, högst ett dygn.

`skotseltest.mjs` (bottarna) och `registertest.mjs` (spelarna och loggen) testar allt utan server, och `varldtest.mjs` kommandona i de andra världarna.

## Lägga ut en ändring

`npx wrangler deploy` i den här mappen, inloggad på kontot. Servern läggs inte ut av GitHub när main ändras. Lägg ut servern före
spelet om meddelandena ändras (en gammal server förstår inte `?varld` och släpper in alla i Norden), och låt gamla versioner av spelet fungera (använd annars en ny adress, `/v2`).
Är någon spelare inne kan servern köra kvar den gamla koden i upp till fem minuter efter utläggningen. Vänta innan du kollar live.
Läggs servern ut genom Cloudflares API i stället: skicka med alla filer i `src/`, även i mapparna under `src/varldar/`, med samma sökvägar. Klassen `Skotsel` måste finnas kvar i `index.js`. Världarna behöver ingen ny migration och ingen ny binding.
Får spelet en ny adress ska den läggas till i `TILLATNA` i `src/index.js` och i `adress` i `prototyp/online.js`.

## Vad gratisnivån räcker till

Gränserna per dygn, för alla världar tillsammans: **100 000 anrop** (20 meddelanden från spelen = 1, meddelanden till spelen är gratis, ett larm och ett anrop mellan två världar = 1), **100 000 skrivna
rader** och **13 000 GB-s** (hur länge objekten är vakna, ett som är vaket hela dygnet drar 10 800). Ett objekt som bara väntar och får somna räknas inte, även om det inte har hunnit somna.
`node verktyg/kostnad.mjs` kör hela servern med påhittade spelare i en timme och räknar:

| Inne samtidigt | Anrop per timme | Rader per timme | GB-s per timme | Speltimmar per dygn |
|---|---|---|---|---|
| en i Norden | 23 | 133 | 0,8 | 750 |
| en i Afrika | 56 | 133 | 0,6 | 750 |
| en i var sin av två världar | 79 | 266 | 1,1 | 750 |
| en i var sin av fem världar | 247 | 665 | 3,6 | 750 |
| två nära varandra i Norden | 118 | 223 | 7,7 | 900 |
| fem nära varandra i Afrika | 420 | 493 | 20 | 1 000 |
| fem långt ifrån varandra i Norden | 35 | 493 | 1,5 | 1 000 |
| en i Norden med ett spel från före världarna | 80 | 350 | 456 | 28 |

Speltimmar = alla spelares tid tillsammans. Det är raderna som tar slut först: ungefär 90 per timme för varje spelare (rapporten och loggen) och 40 för varje värld som är igång (bottarna). **Hur många världar som är igång
spelar alltså nästan ingen roll**, bara hur många timmar som spelas. 750 speltimmar per dygn är 30 personer som spelar dygnet runt, eller 250 som spelar tre timmar var.

Utan filmen hade varje värld varit vaken så länge någon var där: 456 GB-s per timme. Då hade gratisnivån räckt till 28 timmar per dygn för en värld, 14 när två är igång samtidigt och knappt 6 när fem är det.

**När behövs 5 dollar i månaden?**
- När det spelas mer än ungefär 750 timmar per dygn.
- Medan många har kvar ett spel från före världarna håller de Nordens objekt vaket, precis som i dag. Är det vaket hela dygnet går det åt 10 800 av 13 000 GB-s. Det ryms, för de andra världarna drar nästan inget.
- Betalar man ingår 50 miljoner rader, 1 miljon anrop och 400 000 GB-s per månad, och det som är över kostar lite (0,15 dollar per miljon anrop). Tio gånger så mycket spel som gratisnivån klarar,
  7 500 speltimmar per dygn, kostar då ungefär 7 dollar i månaden.

Tar kvoten slut syns inga andra båtar, och inget kommer in i dashboarden, förrän kl. 00.00 UTC. Spelet påverkas inte, och loggen väntar i telefonen tills det går igen.
Guld- och diamantplatserna gör inga anrop. Högst 500 spelare samtidigt i varje värld och 20 per IP-adress. Varje spelare ser de 30 närmaste båtarna.
