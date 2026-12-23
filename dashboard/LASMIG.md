# Dashboarden

En privat sida på claude.ai där Melvin ser alla spelare och bottar och kan hantera dem:
https://claude.ai/artifact/N3svwmqrgtHezzHhyuxVQg

Utseendet ska vara enkelt, gammaldags och tråkigt (Melvin 2026-12-22): vit bakgrund, grå tabeller, blå länkar, vanliga knappar.

- **Spelare:** en lista över alla som har spelat, även de som inte är inne, med sökning. Varje spelare har en egen sida med pengar, level,
  utrustning, områden, speltid, fångster, hinken, akvariet, arter och dagar. Därifrån går det att ge saker, byta namn, dölja namnet,
  flytta båten, ladda om spelet (vid nästa lugna läge, `prototyp/uppdatering.js`), koppla bort, skriva en anteckning och ta bort spelaren ur registret. Det går också att ge något till flera på en gång.
  Det går också att ta bort pengar, utrustning, områden och fiskar (Melvin 2026-12-22), från en spelare i taget och alltid efter en fråga.
  Spelet minns vad som togs, så att Ge tillbaka lämnar tillbaka exakt det. Level, arter och startutrustningen går inte att ta bort.
  En röd knapp, Återställ spelaren, låter spelaren börja om från noll (Melvin 2026-12-22). Den frågar först, och spelaren behåller sitt nummer, och namnet om
  rutan är ikryssad. Spelet lägger undan det gamla i telefonen (`borjaOm` i `prototyp/sparning.js`), så att Ta tillbaka det ger tillbaka allt.
  En haj eller en sagofisk (en viss, en slumpad eller alla tio) kan bestämmas till nästa kast, och det märks inte för spelaren. Spelaren hamnar i listan första gången hen spelar med en version av spelet från
  den 22 december 2026 eller senare.
- **Bottar:** alla inställningar per bott (level upp till 999, och hur mycket av spelet den har klarat), logga in och ut, flytta, slå av, lägga till, ta bort och ta tillbaka, och några som gäller alla.
- **Platser:** alla guld- och diamantplatser och kustområden på kartan just nu, och egna som man lägger ut och tar bort själv. Det man
  lägger ut hamnar vid den strand som är närmast där man trycker och där det får plats. Sorterna läses ur `prototyp/kuster.js`.
- **Event:** 41 sorters liveevent för alla spelare, med styrka, tid, starttid och en ruta för om spelaren ska se eventet. Färdiga paket och egna sparade.
  19 av dem är negativa (mindre tur, långsammare napp, fler hajar, dyrare butik, motvind) och startas på samma sätt. De tar aldrig bort något som spelaren har.
  Överst ligger Regn (Melvin 2026-12-23): det börjar regna för alla eller för en spelare, 6 minuter om inget annat väljs, och då är fiskarna värda 20 % mer.
  Sedan Boss, där man väljer vilken, nivån (1 till 3) och i vilket område. Där finns också de tio sagofiskarna, som inte har någon nivå och
  är kvar i 10 minuter om inget annat väljs. Längre ner står de fyra bossar och de två sagofiskar som kommer av sig själva härnäst.
  Samma lista finns på varje spelares sida och när man ger något till flera.
- **Statistik:** dag för dag, topplistor, senaste fångster och hur långt spelarna har kommit. Bara riktiga spelare räknas.
- **Version:** överst står vilken version av spelet som är utlagd, och hur många av dem som är inne som har den. Spelarnas versioner står i listan,
  på deras sidor och i Statistik. Numret är hur många gånger spelet har lagts ut (`test/version.js`). "Äldre" är spel från före versionsnumren.
- **Dygnet:** under versionen står vad klockan är i spelet (`prototyp/dygn.js`) när solen går ner eller upp härnäst, och när det regnar
  (`prototyp/vader.js`, då är alla fiskar värda 20 % mer), även regn som är startat härifrån. Loggen säger om det regnade och vilken tid på
  dygnet varje fisk fångades, och listorna Alla arter visar när arten är som vanligast. Spelarna får inte se något av det i spelet.
- **Karta** med alla som är inne, guld- och diamantplatser, kustområden och bossar (var de ligger, reservplatsen i Hemsjön och när nästa kommer). Det finns bara en
  sorts karta (`karta()` i `sida.html`), med samma rutor för vad som ska synas på alla sidor: Karta, Platser och varje spelares och botts sida.
- **Logg:** allt som alla spelare har gjort, sekund för sekund, tillsammans med det som är gjort i dashboarden. Rutor väljer sorterna, och det går
  att välja spelare, söka och välja tid. Ett tryck på en tid visar hinken och akvariet som de var just då. Tog en haj en fisk finns knappen
  Ge tillbaka, som lämnar exakt den fisken. Samma logg finns på varje spelares sida, med besök, sammanräknat och Töm loggen.
  Spelare som inte har laddat om spelet sedan loggen kom (den 22 december 2026) har bara det som servern själv ser.

## Så hänger det ihop

En artifact får inte prata med andra servrar direkt. Sidan använder därför Melvins egen Cloudflare-koppling på claude.ai: den startar
Workflowet `fiske-skotsel` med ett kommando, Workflowet frågar servern och svaret läses tillbaka. Det tar ungefär en sekund.
Det finns ingen öppen adress och inget lösenord i koden. Den som öppnar sidan utan Melvins konto får bara ett felmeddelande.
Kommandona och reglerna finns i `server/src/skotsel.js`.

Läget hämtas var femte sekund när någon spelar och var tjugonde annars, och bara medan sidan syns. Varje gång räknas som några få
anrop av gratisnivåns 100 000 per dag.

## Ändra sidan

1. Ändra `sida.html` och kör `python3 bygg.py`. Den lägger in kartan och namnen på allt i spelet (`speldata.cjs`) och skriver
   `index.html`. Kör den också om kartan, dygnet eller regnet har ändrats eller om det finns nya arter, båtar, spön, beten, områden eller bossar.
2. Testa: `npx wrangler dev --persist-to /tmp/ny-mapp --var VERSION_JSON:http://127.0.0.1:8799/version.json` i `server/` (tom databas varje gång), sedan `node test.cjs /tmp/bilder` här (behöver Playwright).
3. Publicera `index.html` som en ny version av samma artifact. Kopplingen som sidan får använda är `mcp: Cloudflare, execute`.
