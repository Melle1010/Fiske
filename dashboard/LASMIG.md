# Dashboarden

En privat sida på claude.ai där Melvin ser alla spelare och bottar och kan hantera dem:
https://claude.ai/artifact/N3svwmqrgtHezzHhyuxVQg

Utseendet ska vara modernt, enkelt och lätt att använda på både telefon och dator (Melvin 2026-12-23, ersätter det gammaldags från dagen innan). Ingen funktion får försvinna
när något görs om. Ljust och mörkt följer enheten eller det som är valt i Claude.

## Var saker finns

- **Menyn:** till vänster på dator, bara ikoner på en platta, och längst ner på telefon (Översikt, Spelare, Event, Karta och Mer). Under menyn står klockan i spelet, regnet, versionen
  och knappen som uppdaterar.
- **Sök** (Ctrl K eller /): hoppar till en spelare, en bott, en sida, ett event eller en sak att göra. På telefon finns den högst upp.
- **Översikt:** de som är inne, kartan, det som pågår och kommer härnäst, de viktigaste händelserna, och knappar för det vanligaste: Ge något, Starta event, Regn nu, Släpp en boss, Lägg ut plats.
- **Ge eller ta** (`sida/ge.js`): samma ruta överallt. Först väljer man vad (pengar, level, utrustning, områden, fisk, haj, sagofisk, event, båtens utseende, fiskhandlaren, biljett, töm), sedan hur mycket.
  Den öppnas från en spelares sida, presenten på varje rad, sökrutan och Översikt, för en spelare eller flera (Välj flera i listan).
- **Ångra** finns i den lilla rutan längst ner efter det mesta. En gåva går att ångra tills den har kommit fram.

## Sidorna

- **Spelare:** en lista över alla som har spelat, även de som inte är inne, med sökning, filter (inne nu, i dag, stjärnmärkta, äldre version med mera) och sortering. Varje spelare har en egen sida med flikarna
  Översikt, Fiskar, Arter, Logg, Karta och Hantera. Under Hantera går det att byta namn, dölja namnet, ladda om spelet (vid nästa lugna läge, `prototyp/uppdatering.js`), koppla bort,
  tömma loggen, ta bort spelaren ur registret och återställa. Båten flyttas under Karta, och anteckningen står på Översikt.
  Det går också att ta bort pengar, utrustning, områden och fiskar (Melvin 2026-12-22), från en spelare i taget och alltid efter en fråga.
  Spelet minns vad som togs, så att Ge tillbaka lämnar tillbaka exakt det. Level, arter och startutrustningen går inte att ta bort.
  En röd knapp, Återställ, låter spelaren börja om från noll (Melvin 2026-12-22). Den frågar först, och spelaren behåller sitt nummer, och namnet om
  rutan är ikryssad. Spelet lägger undan det gamla i telefonen (`borjaOm` i `prototyp/sparning.js`), så att Ta tillbaka det ger tillbaka allt.
  En haj eller en sagofisk (en viss, en slumpad eller alla tio) kan bestämmas till nästa kast, och det märks inte för spelaren. Spelaren hamnar i listan första gången hen spelar med en version av spelet från
  den 22 december 2026 eller senare.
- **Inloggningar** (`sida/konton.js`): alla konton med namn, var de är inloggade och när de användes senast, och de senaste inloggningarna, även fel lösenord. I rutan för ett konto går det att sätta ett nytt
  lösenord, logga ut överallt, lägga tillbaka en säkerhetskopia av spelet och ta bort kontot. Lösenorden hämtas när man trycker på Visa, och göms igen när man går till en annan sida (`server/LASMIG.md`, Kontona). Samma ruta öppnas från
  spelarens sida under Hantera.
- **Bottar:** alla inställningar per bott (level upp till 999, och hur mycket av spelet den har klarat), logga in och ut, flytta, slå av, lägga till, ta bort och ta tillbaka, och några som gäller alla.
- **Karta:** alla som är inne, guld- och diamantplatser, kustområden och bossar (var de ligger, reservplatsen i Hemsjön och när nästa kommer). Tryck på en båt för att öppna den. Det finns bara en
  sorts karta (`karta()` i `sida/karta.js`), med samma rutor för vad som ska synas överallt: Översikt, Karta och varje spelares och botts sida.
  Under kartan finns alla platser just nu, och egna som man lägger ut och tar bort själv (förut en egen sida, Platser). Det man lägger ut hamnar vid den strand som är närmast där man trycker och där det får plats. Sorterna läses ur `prototyp/kuster.js`.
- **Event:** 42 sorters liveevent för alla spelare, med styrka, tid, starttid och en ruta för om spelaren ska se eventet. Färdiga paket och egna sparade.
  Den 43:e, autofiske, går bara att ge till valda spelare och finns därför inte här. Den ligger överst när man öppnar en spelare och trycker på Event (`ENSKILDA` i `sida/ord.js`).
  19 av dem är negativa (mindre tur, långsammare napp, fler hajar, dyrare butik, motvind) och startas på samma sätt. De tar aldrig bort något som spelaren har.
  Överst ligger Regn (Melvin 2026-12-23): det börjar regna för alla eller för en spelare, 6 minuter om inget annat väljs, och då är fiskarna värda 20 % mer.
  Sedan Boss, där man väljer vilken, nivån (1 till 3) och i vilket område. Där finns också de tio sagofiskarna, som inte har någon nivå och
  är kvar i 10 minuter om inget annat väljs. Längre ner står eventen, bossarna och sagofiskarna
  som kommer av sig själva härnäst (lottade i `server/src/schema.js`).
  Samma lista finns på varje spelares sida och när man ger något till flera.
- **Statistik:** dag för dag, topplistor, senaste fångster och hur långt spelarna har kommit. Bara riktiga spelare räknas.
- **Version:** på Översikt står vilken version av spelet som är utlagd, och hur många av dem som är inne som har den. Spelarnas versioner står i listan,
  på deras sidor och i Statistik. Numret är hur många gånger spelet har lagts ut (`test/version.js`). "Äldre" är spel från före versionsnumren.
- **Dygnet:** i menyn och på Översikt står vad klockan är i spelet (`prototyp/dygn.js`) när solen går ner eller upp härnäst, och när det regnar
  (`prototyp/vader.js`, då är alla fiskar värda 20 % mer), även regn som är startat härifrån. Loggen säger om det regnade och vilken tid på
  dygnet varje fisk fångades, och listorna Alla arter visar när arten är som vanligast. Spelarna får inte se något av det i spelet.
- **Logg:** allt som alla spelare har gjort, sekund för sekund, tillsammans med det som är gjort i dashboarden. Under Filter väljer man sorterna, och det går
  att välja spelare, söka och välja tid. Ett tryck på klockan vid en rad visar hinken och akvariet som de var just då. Tog en haj en fisk finns knappen
  Ge tillbaka, som lämnar exakt den fisken. Samma logg finns på varje spelares sida, med besök, sammanräknat och Töm loggen.
  Spelare som inte har laddat om spelet sedan loggen kom (den 22 december 2026) har bara det som servern själv ser.

## Världarna

Spelet har fem världar, och servern ett eget objekt för varje (`server/LASMIG.md`). Dashboarden visar en värld i taget. På Karta, Bottar och Event finns en rad med
knappar, en för varje värld med hur många som spelar där. Den valda världen följer med mellan sidorna.

- **Översikt** visar hur många spelare och bottar som är inne i varje värld. **Spelare** säger var varje spelare är, och går att filtrera på värld. Ger man något till flera gäller det världen de är i, eller den man väljer.
- **En spelares sida** visar världen som spelaren är i. En tabell har en spalt för varje värld hen har varit i: pengar, level där, arter, områden, spö, bete, båt, hink, akvarium och fiskhandlarens nivå, och
  allt tillsammans. Servern får inte veta leveln i varje värld, så sidan räknar ut den som spelet gör (`XP` i `sida/ord.js`, `varldsXp` i `prototyp/profil.js`: ändra på båda ställena).
  Rutan Ge eller ta och fiskarna och arterna har egna knappar för världen, och börjar i den som spelaren är i. En gåva till en annan värld än den spelaren är i väntar tills hen är där. Skeppsbiljett ger en resa till en värld.
- **Bottar:** varje värld har sina femton. Hur många som är inne, hur länge och dygnet gäller alla världar.
- **Event** gäller alla världar eller en. En boss hör till sin värld, och en slumpad sagofisk till den man väljer.
- **Loggen** skriver världen i grått efter det som inte hände i Norden, och varianter och kustområden har den världens namn. Resor, biljetter och världspokaler har en egen ruta.
- **Statistik:** hur många som är i varje värld. Båtar, spön, beten och områden visas för en värld i taget.

Så länge bara Norden är `klar` i `prototyp/varld.js` syns inget av det här. Längst ner på Karta finns knappen Visa världarna som inte är klara, så att det går att titta på dem.
Det gäller också om servern är äldre än världarna: då skickar sidan heller inget om dem.

Namnen på allt i världarna kommer ur spelet genom `speldata.cjs`, och kartorna är små bilder (10 till 20 kB var) som `bygg.py` ritar ur `karta.json`. Hela sidan är ungefär 430 kB, och bilderna ligger bredvid (mappen `bilder`).

### När världarna släpps

1. Sätt `klar: true` i `prototyp/varld.js`, och gör om serverns uppgifter: `node server/verktyg/varld.mjs` (allt, eller minst `kuster bossar takt guldtakt prov` om kartorna är desamma).
   Annars vet servern inte vad bossarna och kustområdena heter, och nekar bossarna man startar här.
2. Kör `python3 bygg.py` och testerna nedan.
3. Lägg ut servern. De som spelar då märker inget.
4. Publicera `index.html` och `bilder/` på samma artifact. Den fungerar mot båda servrarna, så det gör inget om den kommer före. Den gamla sidan visar däremot inte de andra världarna.
5. Lägg ut spelet sist. En server från före världarna släpper in alla i Norden.

## Så hänger det ihop

En artifact får inte prata med andra servrar direkt. Sidan använder därför Melvins egen Cloudflare-koppling på claude.ai: den startar
Workflowet `fiske-skotsel` med ett kommando, Workflowet frågar servern och svaret läses tillbaka. Det tar ungefär en sekund.
Det finns ingen öppen adress och inget lösenord i koden. Den som öppnar sidan utan Melvins konto får bara ett felmeddelande.
Kommandona och reglerna finns i `server/src/skotsel.js`.

Läget hämtas var femte sekund när någon spelar och var tjugonde annars, och bara medan sidan syns. Varje gång räknas som några få
anrop av gratisnivåns 100 000 per dag.

## Ändra sidan

1. Ändra filerna i `sida/` (tabellen nedan) och kör `python3 bygg.py`. Den sätter ihop dem med `sida.html` (skalet), lägger in kartan och namnen på allt i spelet (`speldata.cjs`), och skriver
   `index.html` och små bilder på fiskar, båtar, spön, beten, bossar och hajar i `bilder/` (`bilder.py`). Behöver Pillow, numpy och scipy. Kör den också om kartan, dygnet eller regnet har ändrats
   eller om det finns nya arter, båtar, spön, beten, områden eller bossar.
2. Testa (behöver Playwright, inget nät och ingen wrangler): `node test.cjs /tmp/bilder` provar allt utom världarna och `node test-varldar.cjs /tmp/bilder` världarna. Delarna körs några åt gången och tar
   ungefär två minuter tillsammans. Efter en ändring räcker det ofta med en del: `node test.cjs - ge`. Servern körs i node (`lokalserver.mjs` och `server/verktyg/lokalt.mjs`), med tom databas varje gång.
   `prov.cjs` är det som testerna har gemensamt. `GAMMAL=<mapp> node test-varldar.cjs - gammal` provar mot en server från före världarna: kopiera `server/` och `prototyp/` från den versionen till en egen mapp,
   och lägg dit `server/verktyg/lokalt.mjs` och `dashboard/lokalserver.mjs` härifrån. Kör också `node ../test/live.js`, som kollar att eventen är samma som i spelet.
3. Titta på sidorna i 320x568, 360x640, 390x844, 667x375, 820x1180, 1280x650 och 1440x900, ljust och mörkt.
4. Publicera `index.html` och `bilder/` som en ny version av samma artifact. Kopplingen som sidan får använda är `mcp: Cloudflare, execute`.

| Fil i `sida/` | Vad som finns där |
| --- | --- |
| `ikoner.js`, `stil.css` | Ikonerna, färgerna och allt utseende |
| `grund.js`, `delar.js` | Knappar, fält, tabeller, rutor, frågor och det lilla svaret längst ner |
| `ord.js` | Orden för allt i spelet: event (`EVENT`), paket, loggens texter (`HAND`) och grupper (`GRUPPER`, `VIKTIGT`), gåvor |
| `server.js` | Pratar med servern, och vet hur man ångrar (`ANGRA`) |
| `karta.js`, `event.js`, `ge.js`, `logg.js` | Kartan, listan med event, rutan Ge eller ta och loggen, som används på flera sidor |
| `oversikt.js`, `spelare.js`, `spelaren.js`, `bottar.js`, `kartsidan.js`, `eventsidan.js`, `statistik.js` | En fil för varje sida (`VYER`) |
| `start.js` | Menyn, sökrutan, adresserna och starten |

Nytt i spelet? En ny sorts händelse behöver en text i `HAND`, ett nytt event en rad i `EVENT` och en ikon i `EVENTIKON` (`event.js`), och en ny sorts gåva en del i `ge.js` och en text i `ord.js`.
