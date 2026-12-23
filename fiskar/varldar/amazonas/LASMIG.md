# Amazonas fiskar

200 arter, tio sagofiskar och fyra bossar. Allt ritas av koden här, inget är ritat för hand i en bild.

| fil | vad |
|---|---|
| `fakta.txt` | en rad per art: id, namn, latin, vatten, vikt, områden med sällsynthet, tid. Ordningen är ordningen i indexet |
| `bilder1.py`, `bilder2.py`, `bilder3.py` | hur varje art ser ut: `B['id'] = familj(färger, ...)`. I samma ordning som områdena |
| `familjer.py` | grundformerna: tetra, piraya, ciklid, pansarmal, sugmal, knivfisk, arowana ... En art ändrar bara det som skiljer |
| `former.py` | ritmotorn ovanpå `fiskar/verktyg/fishgen.py`: kroppen, fenorna, mönstren (`mon`), och `ovanifran` för rockorna |
| `sagor.py` | sagofiskarna. Varje funktion ger (bakom kroppen, på kroppen, framför) |
| `bossar.py` | bossarnas bild på nivå 1, av arternas ritningar men tjockare |
| `arter.py` | lägger ihop allt till `ARTER` och `SAGA` åt `fiskar/varldar/rita.py` |

## Rita om

    python3 fiskar/varldar/rita.py amazonas am_arapaima     en art eller sagofisk, och arter.js
    python3 fiskar/varldar/rita.py amazonas                 alla (ungefär fyra minuter)
    python3 fiskar/varldar/rita.py amazonas --bara-js       bara arter.js, när något i fakta.txt har ändrats
    python3 fiskar/varldar/rita.py amazonas --ark           kontaktkartor i /tmp/fiskar-amazonas
    python3 fiskar/varldar/amazonas/bossar.py               bossarna. Skriver ut oga, som ska stå i prototyp/varldar/amazonas/bossar.js
    node test/varldar.js data amazonas                      kontrollerar innehållet

`prototyp/varldar/amazonas/bossar.js` (bossarna, pokalerna och vädret) skrivs för hand.

## Att tänka på

- Id:n ändras aldrig. Namn får ändras: `am_guldmal` heter Jaúmal och `am_stenmal` Pansartaggmal, för att de gamla namnen finns i andra världar.
- 3D-kroppen byggs av det som är helt täckande i bilden (`byggKropp` i `prototyp/boss.js`). Allt utanför kroppen på sagofiskar och bossar ritas därför med styrkan `GENOM`, och det sköter `Sago.ihop`.
- Det som ritas långt utanför kroppen måste läggas till i `b.extra_pts`, annars klipps det av bildens kant.
- Samma id ger alltid samma bild: slumpen startar från id:t.
