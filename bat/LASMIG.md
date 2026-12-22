# Båten

## Båtarna i spelet (valda 2026-12-21)

| Båt | Fil | Roll |
| --- | --- | --- |
| Träeka | `bat-variant-1-traeka.png` | **Startbåten.** Används i Båt-fliken (`prototyp/img/bat.png`, 1024 px bred). |
| Plastbåt | `bat-variant-2-plastbat.png` | Sparad som framtida uppgradering (lite större motor). |
| Aluminiumbåt | `bat-variant-3-aluminium.png` | Köps i butiken (stor motor). `prototyp/img/bat-alu.png` |
| Snabbåt | `bat-variant-4-snabbat.png` | Röd plastbåt med stor motor (`rita_varianter.py D`). `prototyp/img/bat-snabb.png` |
| Fiskebåt | `bat-variant-5-fiskebat.png` | Grönmålad aluminiumbåt (`E`). `prototyp/img/bat-fiskebat.png` |
| Mahognybåten | `bat-variant-6-mahogny.png` | Blank mahogny med kromad motor (`F`). `prototyp/img/bat-lyx.png` |

Alla ritas av `rita_varianter.py` (`python3 rita_varianter.py A|B|C|D|E|F`). D–F är 538 × 200 cm som aluminiumbåten (mitt 300 cm), i spelet 1080 px breda. Enkla former, men detaljerade texturer och 3D-belysning.
Träekan och plastbåten är 510 × 200 cm (1530 × 600 px) med båtens mitt 272 cm från vänsterkanten.
Aluminiumbåten är 538 × 200 cm (1614 × 600 px) eftersom motorn är större; där ligger mitten 300 cm från vänsterkanten.

## Första realistiska båten (för detaljerad)

Realistisk båt sedd rakt uppifrån, med fiskare, spön och mycket smådetaljer. Ersattes av träekan.

| Fil | Vad |
| --- | --- |
| `bat-realistisk.png` | Båten, 1530 × 600 px, genomskinlig bakgrund. Fören pekar åt höger. 1 px = 0,33 cm. |
| `bat-realistisk-512.png` | Samma båt, 512 px bred (bättre när båten visas liten, flimrar mindre). |
| `rita_bat.py` | Skriptet som ritar båten. Kör `python3 rita_bat.py` (behöver numpy, scipy och Pillow). |
| `forhandsvisning-*.jpg` | Hur båten ser ut på vattnet och på nära håll. |

## Hur den är ritad

Allt byggs som en höjdkarta i centimeter (durk, toftar, reling, motor, fiskaren) med färg och glans per material.
Sedan belyses höjdkartan med solljus snett uppifrån: normaler, mjuka kastade skuggor (spön och åror kastar tunna skuggor på durken),
ambient ocklusion i hörn och glansljus på lack, plast och metall.

Båten: vit glasfiberbåt ca 4,2 m med mörkblå skyddslist, trädurk, tre toftar i teak, två åror, två spön, betesask,
röd bensintank med slang till utombordaren, rep i fören och en fiskare i gul sydväst vid rorkulten.

## Använda i spelet

Båtens mittpunkt (där den ska rotera) ligger 272/510 in från vänsterkanten och mitt på höjden.
Till exempel i `bat.js`: `ctx.drawImage(bild, -bw * 272 / 510, -bh / 2, bw, bh)` där `bh = bw * 600 / 1530`.
Skuggan på vattnet ritas av spelet (canvas `shadowBlur`), den är inte inbakad i bilden.

## Högupplöst för 3D-vyn

`HOG=1 python3 rita_varianter.py A|…|F utmapp` sparar båten i full upplösning (6 px/cm) och en höjdkarta (`*-hojd.png`, 1 px/cm, höjd i cm = (R·256 + G) / 100 − 50, under 0 = utanför båten).
De ligger i `prototyp/img/bat3d/` (bilden som webp) och används av 3D-vyn (`prototyp/pov3d.js`), som bygger båten av höjdkartan.

Åror och rorkult är egna föremål i 3D, eftersom en höjdkarta inte kan visa luften under dem. `python3 aror_3d.py` gör träekans bilder för det (`bat-utan-aror` och `bat-aror`). Rorkulten tas bort ur höjdkartan av `pov3d.js`: ändras motorns plats i `rita_varianter.py` ska `RORKULT` i `pov3d.js` ändras också.
