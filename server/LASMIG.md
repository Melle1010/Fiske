# Servern för andra spelares båtar

Servern gör att spelare ser varandras båtar. Den ligger på Melvins Cloudflare-konto som Workern `fiske-online` (gratisnivån) på
`wss://fiske-online.fiskespelet.workers.dev/v1`. Själva spelet ligger kvar på GitHub Pages.

- `src/index.js`: hela servern. Alla spelare är i ett enda Durable Object, `varld-1`. Inget sparas.
- `src/namn.js`: städar namnen som spelarna har valt. Fula ord, telefonnummer och tomma namn blir "Fiskare" för andra spelare.
  Nya ord läggs till i `DELAR` (stoppas överallt i namnet) eller `ORD` (stoppas bara som eget ord).
- `../prototyp/online.js`: spelets del. Ansluter tyst 1,5 s efter start. Går det inte fortsätter spelet som single player, och
  nya försök görs efter 3 s, 6 s, 12 s … som mest var femte minut.
- `test.mjs`: test av servern, se överst i filen. `namntest.mjs`: test av namnfiltret, även mot alla namn som spelet kan slumpa.

## Prova på den egna datorn

1. `npx wrangler dev` i den här mappen.
2. `python3 -m http.server 8080 -d prototyp` i repots rot.
3. Öppna `http://localhost:8080/index.html?server=ws://localhost:8787/v1` i två fönster. Utan `?server=` ansluter spelet inte lokalt.

## Lägga ut en ändring

`npx wrangler deploy` i den här mappen, inloggad på kontot. Servern läggs inte ut av GitHub när main ändras. Lägg ut servern före
spelet om meddelandena ändras, och låt gamla versioner av spelet fungera (använd annars en ny adress, `/v2`).
Får spelet en ny adress ska den läggas till i `TILLATNA` i `src/index.js` och i `adress` i `prototyp/online.js`.

## Vad gratisnivån räcker till

- 100 000 anrop per dag, och 20 meddelanden till servern räknas som ett anrop. En båt skickar bara när den svänger, bromsar eller
  när gubben börjar fiska. En resa på 9 s gav 6 meddelanden i test. Med ett meddelande varannan sekund räcker det till ungefär
  1 000 speltimmar per dag, räknat på alla spelare tillsammans.
- 13 000 GB-s per dag. Ett objekt som är vaket hela dygnet använder 10 800, så gränsen nås inte så länge det bara finns ett.
- Tar kvoten slut syns inga andra båtar förrän kl. 00.00 UTC. Spelet påverkas inte.

Högst 500 spelare samtidigt och 20 per IP-adress. Varje spelare ser de 30 närmaste båtarna.
