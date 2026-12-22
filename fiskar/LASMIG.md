# Fiskar till fiskespelet

124 svenska fiskarter (nr 1–54 första omgången, 55–124 resten av de arter som regelbundet finns i Sverige) i samma realistiska stil som den godkända abborren
(ingen kontur, 2D från sidan men skuggad så att den ser nästan 3D ut).
Alla fiskar är vända åt höger och har genomskinlig bakgrund.

- `png/` – färdiga bilder, 1200 px breda, genomskinlig bakgrund
- `svg/` – samma fiskar som vektorbilder (kan skalas utan att bli suddiga)
- `fiskar.json` – lista med nummer, svenskt namn, latinskt namn, vatten (söt/salt) och filnamn
- `oversikt.png` – alla fiskar på en bild
- `saga/` – de tio sagofiskarna (`png/`, `svg/` och `rita_saga.py` som ritar dem med samma verktyg). De räknas inte bland de 124 arterna
- `stilmall/` – den godkända abborren som allt utgår från
- `verktyg/` – skripten som ritar fiskarna. Arterna beskrivs i `arter.py` (1–54) och `arter2.py` (55–124);
  kör `python3 render.py <utmapp>` för att rita om (kräver Google Chrome).

Rockorna (klorocka, knaggrocka) är ritade ovanifrån, eftersom det är så man känner igen dem. Alla andra är ritade från sidan.
