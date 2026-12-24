# Vykorten vid färjorna

Ett litet vykort pekar på varje färja och visar vart den går. `ritaVart` i `prototyp/resa.js` ritar det, och `vart` bestämmer vad det står:

| Läge | Text |
| --- | --- |
| Nästa värld, även innan man har biljetten | Nordamerika, Åk hit |
| En värld man har varit i förut | Norden, Åk tillbaka |
| Två världar | Norden och Nordamerika |
| Fler | 3 andra världar, med en remsa av bilden från varje |

* **Låst område:** ligger färjan i ett område som man inte har låst upp syns inget vykort, och färjan går inte att trycka på, varken på kartan eller i 3D-vyn (`last`). Den är bara en del av kartan. Färjan hem ligger alltid i området där man börjar, så den är aldrig låst. En ny värld måste ha det likadant, annars fastnar man där.
* **På håll** syns det inte alls. När båten är 1200 världsenheter från färjan (`SYNS_VID`) börjar det tonas fram, litet (`LITET`), och vid 850 (`STORT_VID`) har det full storlek. Kortet med resan kommer av sig självt vid 780.
* Det sitter ovanför färjan, eller under den där båtarna lägger till på ovansidan, så att det inte ligger på den egna båten.
* Det ryms alltid på skärmen när färjan syns, och ritas sist på kartan så att regn, natt och båtar inte gör det otydligt.
* Ytan man kan trycka på är minst 52 px, även när vykortet är litet. Ett tryck räknas som ett tryck på färjan (`RESA.vid`).

Bilder: `texter.jpg` är de sex sorterna som Melvin valde mellan (han valde 6), `vykort.jpg` och `vykort.mp4` visar hur det blev, `alla-farjor.jpg` är alla nio färjorna, `last.jpg` är samma ställe med Havet låst och upplåst.

Testas av `node test/skepp.js`.
