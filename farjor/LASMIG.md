# Texten vid färjorna

Knappen som pekar på färjan och säger vart den går. Den ritas av `ritaVart` i `prototyp/resa.js`, och `vart` bestämmer vad det står:

| Läge | Text |
| --- | --- |
| Nästa värld, men man har ingen biljett än | Biljett till Nordamerika |
| En värld man kan åka till | Åk till Norden |
| Två | Åk till Norden och Nordamerika |
| Fler | Åk till 3 andra världar |

Knappen sitter ovanför färjan, eller under den när båtarna lägger till på ovansidan. Den är aldrig utanför skärmen när färjan syns, och den ritas sist på kartan så att regn, natt och båtar inte gör den otydlig.

* `texter.jpg`: de sex sorternas text som Melvin kunde välja mellan.
* `fore-efter.jpg`: förut, nu och på natten.
* `alla-farjor.jpg`: alla nio färjorna.

Testas av `node test/skepp.js`.
