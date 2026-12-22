# Dashboarden

En privat sida på claude.ai där Melvin ser alla spelare och bottar som är inne och kan hantera dem:
https://claude.ai/artifact/N3svwmqrgtHezzHhyuxVQg

- **Spelare:** namn, level, båt, område och vad de gör. Det går att dölja ett namn (det visas som "Fiskare" för andra) och att koppla
  bort någon i en timme eller ett dygn. Spelet fortsätter då som single player. Sparade spel ligger i spelarnas egna telefoner och nås inte.
- **Bottar:** byta namn, level, båt och favoritsjöar, slå av och på, lägga till, ta bort och ta tillbaka, och välja hur många som är inne.

## Så hänger det ihop

En artifact får inte prata med andra servrar direkt. Sidan använder därför Melvins egen Cloudflare-koppling på claude.ai: den startar
Workflowet `fiske-skotsel` med ett kommando, Workflowet frågar servern och svaret läses tillbaka. Det tar ungefär en sekund.
Det finns ingen öppen adress och inget lösenord i koden. Den som öppnar sidan utan Melvins konto får bara ett felmeddelande.
Kommandona och reglerna finns i `server/src/skotsel.js`.

Läget hämtas var femte sekund när någon spelar och var tjugonde annars, och bara medan sidan syns. Varje gång räknas som några få
anrop av gratisnivåns 100 000 per dag.

## Ändra sidan

1. Ändra `sida.html` och kör `python3 bygg.py`. Den lägger in kartan och skriver `index.html`. Kör den också om kartan har ändrats.
2. Testa: `npx wrangler dev` i `server/`, sedan `node test.cjs /tmp/bilder` här (behöver Playwright).
3. Publicera `index.html` som en ny version av samma artifact. Kopplingen som sidan får använda är `mcp: Cloudflare, execute`.
