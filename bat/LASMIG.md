# Båten

Realistisk båt sedd rakt uppifrån, för Båt-fliken.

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
