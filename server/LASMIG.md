# Servern för andra spelares båtar och gemensamma fiskeplatser

Servern gör att spelare ser varandras båtar och samma guld- och diamantplatser. Den ligger på Melvins
Cloudflare-konto som Workern `fiske-online` (gratisnivån) på `wss://fiske-online.fiskespelet.workers.dev/v1`. Själva spelet ligger
kvar på GitHub Pages.

- `src/index.js`: hela servern. Alla spelare är i ett enda Durable Object, `varld-1`.
- `src/namn.js`: städar namnen som spelarna har valt. Fula ord, telefonnummer och tomma namn blir "Fiskare" för andra spelare.
  Nya ord läggs till i `DELAR` (stoppas överallt i namnet) eller `ORD` (stoppas bara som eget ord).
- `src/register.js`: registret över spelare och gåvorna till dem, se Dashboarden nedan. `../prototyp/gavor.js` är spelets del.
- `src/bottar.js`: de femton bottarna, se nedan. `src/rutter.js`: deras fiskeplatser och rutter, skapad av `verktyg/rutter.mjs`.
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

## Prova på den egna datorn

1. `npx wrangler dev` i den här mappen.
2. `python3 -m http.server 8080 -d prototyp` i repots rot.
3. Öppna `http://localhost:8080/index.html?server=ws://localhost:8787/v1` i två fönster. Utan `?server=` ansluter spelet inte lokalt.

## Bottarna

Det finns femton bottar, och tio av dem (`INNE`) åker och fiskar så länge minst en riktig spelare är inne. Annars räknas ingenting,
och servern får sova. En bott är inne 12 till 40 minuter (`PASSTID`). Sedan loggar den ut när den står still, och en av de andra
loggar in där den var sist. De byts en i taget. De har olika favoritsjöar, tempo och båtar, och de väljer sällan samma ställe. Fisket är bara en tidtabell som ser ut som fiske för andra.

- Finns det en guld- eller diamantplats i närheten (`SER`) åker de dit och fiskar upp den, oftast en bott per plats (`DELAR`). Det tar
  inget från spelarna. Vägarna dit står i `src/platsvagar.js`, skapad av `verktyg/platsvagar.mjs`.
- Är en boss framme åker de dit på samma sätt, högst tre åt gången (`VID_BOSS`). De märker den vid olika tid (`BOSS_DROJ`), kämpar 2 till 4 gånger
  i ungefär en minut (`FORSOK`, `KAMP`) och åker sedan vidare. Varje bott fångar samma boss högst en gång. En bott som inte har öppnat området hittar bossen i Hemsjön, precis som en spelare.
  Tre av bossens ställen i Skärgården och Havet når de inte, och då struntar de i den. En sagofisk är bara kvar i tio minuter, så dit skyndar de sig (`SAGA_DROJ`).
- Level, båt och öppna områden följer av hur många timmar en bott har "spelat". `start` i `BOTTAR` är timmarna från början och
  `takt` hur snabbt den kommer framåt jämfört med en vanlig spelare. Det finns inget tak (Melvin 2026-12-22): efter ungefär 29 timmar
  (`KLART`) har den klarat hela spelet, och leveln fortsätter uppåt efter det. Med 3 timmar per dygn tar det två till fyra veckor.
  Vill man stoppa en bott går det i dashboarden. Höj `OMGANG` om alla ska börja om från `start`. Siffrorna för vad man hinner på en
  timme (`XP`, `BATAR`, `OPPNA`) kommer från `balans/simulera.js`. Ändra dem inte så att en bott tappar level eller båt.
- En bott håller till i samma område i 8 till 30 minuter (`HEMMA`) och väljer sedan ett nytt (`valjHem`): helst en favoritsjö eller det
  område som den låste upp senast, och hellre ett där det inte redan är många bottar. Är det långt bort åker den hela vägen dit.
- När ingen har varit inne på minst 15 minuter räknas pass på 20 minuter fram för tiden som gått, cirka 3 timmar per dygn.
- Är någon alltid inne går det långsammare framåt efter 3 timmar, annars hade alla klarat spelet på ett par dygn.
- Timmarna sparas i objektets lagring (nyckeln `bottar`) var femte minut och när den sista spelaren går.
- Alla har gjort om sin båt, precis som spelarna kan, och ingen är lik en annan (`src/bottstil.js`, se `../batdesign/LASMIG.md`). Utseendet följer av vilken bott och vilken båt det är.
- Namnrutan i spelet visar inte att det är en bott. `VISA_BOTT = true` visar "Bott" före leveln.
- Har kartan ändrats: `node verktyg/rutter.mjs` (ungefär två minuter), `node verktyg/kuster.mjs`, `node verktyg/platser.mjs`, `node verktyg/platsvagar.mjs`,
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
  därför räcker en plats till bara en fångst om man nyss har fiskat upp en likadan. Ungefär 7,4 % av kasten är på guld och 2,0 % på
  diamant, och en ny guldplats dyker upp på skärmen ungefär var trettonde minut.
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

### Loggen (dagboken)

Spelet skriver upp allt som händer (`prototyp/dagbok.js`): fångster, missade napp, hajar, sålt, köp, akvariet, områden, bosskamper, level,
flikar, fel och när man kommer och går. Varje rad har tid, pengarna efteråt, antal i hinken och akvariet och var båten var. Ungefär var
fyrahundrade rad, och varje gång spelet startar, skrivs också hela hinken och akvariet. Raderna ligger i en kö på telefonen tills servern har
svarat `{ dagbok: tid }`, så inget försvinner utan nät (högst 1 500 rader, sedan tappas de äldsta och det syns i loggen).

`src/dagbok.js` sparar dem i tabellen `dagbok` i block om högst 150 rader, så att det blir få skrivningar (gratisnivån har 100 000 per dygn).
Högst 400 block per spelare och ett halvår. Tas en spelare bort ur registret försvinner loggen också. Bottarna har nummer 0.
Skriver spelet upp något nytt: lägg till texten i `HAND` i `dashboard/sida.html` och kolla att `prototyp/integritetspolicy.html` stämmer.

**Registret** (`src/register.js`) ligger i objektets SQLite-databas. Spelet berättar hur långt spelaren har kommit när det ansluter, när
något har ändrats (högst var åttonde sekund) och annars varannan minut: `{ jag: { … } }`. Servern skriver högst en gång i minuten per
spelare, så att gratisnivåns 100 000 rader per dag räcker. Spelaren känns igen på ett slumpat hemligt id som spelet hittar på
(`S.profil.id`). Det lämnar aldrig servern: dashboarden ser bara ett löpnummer. Den som inte har spelat på 180 dagar (`GLOM`) tas bort.
Det som sparas står i `../prototyp/integritetspolicy.html`. **Börjar spelet skicka mer måste den ändras samtidigt.**

**Gåvor** (pengar, utrustning, områden, fiskar, nästa fångst, liveevent, nytt namn, flyttad båt, och en omladdning av spelet) väntar på servern tills spelet har svarat
`{ fatt: [id] }`. Spelet minns id:na i sparningen (`S.fatt`), så inget kommer fram två gånger.

**Ta bort** går samma väg, med gåvan `ta` (pengar, utrustning, områden, fiskar), en spelare i taget. Spelet sparar det som togs i `S.tagna`, och `lamna`
ger tillbaka exakt det. Inget annat går att ta bort: `gava()` stoppar resten, och spelet tar inte emot det heller. `haj` bestämmer nästa kast (`Haj.nasta`).

Spelet talar om vad det klarar (`kan` i `{ jag }`, `KAN` i `../prototyp/gavor.js`). En gåva som den versionen inte förstår, se `NYARE` i `src/register.js`,
ligger kvar tills spelaren har laddat om till en nyare. Kommer det en ny sorts gåva: höj `KAN` och lägg till sorten i `NYARE`.
Regn till en enda spelare kräver 13 och Sagofiske 14 (`NYA_EVENT`), en boss till en enda spelare 4, en boss med nivå 6 och en sagofisk som boss 10 (`attGe`).

**Liveevent för alla** ligger i `val.event` och skickas till alla spel när de ansluter och när något ändras:
`{ event: [[id, typ, procent, visa 1/0, börjar om (s), slutar om (s) eller null, {boss, niva, omrade}]] }` (det sista bara för bossar). Listan ersätter den förra. Tiderna är sekunder från nu, eftersom
telefonernas klockor går olika. Sorterna och högsta styrkan står i `EVENT` i `src/register.js` och ska vara desamma som i `../prototyp/live.js`.
Event för en enda spelare är gåvor (`event` och `avsluta`), och hur det har gått syns i spelarens rapport.

**Bossarna** kommer av sig själva var tredje timme. `auto()` i `src/bossar.js` räknar ut samma tider som `auto()` i `../prototyp/boss.js`, och `platsFor()`
samma ställe. Nivån räknas ut likadant på båda ställena (`autoNiva`). Servern skickar dem inte till spelen, utan behöver dem för bottarna och för listan i dashboarden. Bossar från dashboarden är vanliga event.
En sagofisk kommer som boss med 1 procents chans varje hel timme och är kvar i tio minuter (`autoSaga()`, likadan i `../prototyp/boss.js`). Den har nivå 0 här, och inget `niva` i eventet.

**Egna guld- och diamantplatser** ligger i `val.egnaPlatser` och skickas tillsammans med de vanliga. De hamnar på den närmaste lediga stranden
(`narmasteStrand` i `src/platser.js`).

**Bortkoppling** gäller spelaren, så länge man väljer. För den som har en äldre version av spelet, utan nummer, gäller den nätverket:
IP-adressen sparas då tills tiden är slut, högst ett dygn.

`skotseltest.mjs` (bottarna) och `registertest.mjs` (spelarna och loggen) testar allt utan server.

## Lägga ut en ändring

`npx wrangler deploy` i den här mappen, inloggad på kontot. Servern läggs inte ut av GitHub när main ändras. Lägg ut servern före
spelet om meddelandena ändras, och låt gamla versioner av spelet fungera (använd annars en ny adress, `/v2`).
Är någon spelare inne kan servern köra kvar den gamla koden i upp till fem minuter efter utläggningen. Vänta innan du kollar live.
Läggs servern ut genom Cloudflares API i stället: skicka med alla filer i `src/`. Klassen `Skotsel` måste finnas kvar i `index.js`.
Får spelet en ny adress ska den läggas till i `TILLATNA` i `src/index.js` och i `adress` i `prototyp/online.js`.

## Vad gratisnivån räcker till

- 100 000 anrop per dag, och 20 meddelanden till servern räknas som ett anrop. En båt skickar bara när den svänger, bromsar eller
  när gubben börjar fiska. En resa på 9 s gav 6 meddelanden i test. Med ett meddelande varannan sekund räcker det till ungefär
  1 000 speltimmar per dag, räknat på alla spelare tillsammans.
- 13 000 GB-s per dag. Ett objekt som är vaket hela dygnet använder 10 800, så gränsen nås inte så länge det bara finns ett.
- Guld- och diamantplatserna gör inga anrop. Meddelanden från servern är gratis.
- Bottarna gör inga anrop. De håller objektet vaket medan någon är inne, och det ryms som mest i siffran ovan. De sparar som mest
  några hundra rader per dygn, och gränsen är 100 000.
- Tar kvoten slut syns inga andra båtar förrän kl. 00.00 UTC. Spelet påverkas inte.

Högst 500 spelare samtidigt och 20 per IP-adress. Varje spelare ser de 30 närmaste båtarna.
