# Fiskar till fiskespelet

Fiskarna i spelet målas av ritmotorn i `verktyg/ljus/`: 1 435 arter i sex världar, 60 sagofiskar och 24 bossar, i samma realistiska stil
(ingen kontur, 2D från sidan men med riktigt ljus så att de nästan ser ut att vara i 3D). Alla är vända åt höger och har genomskinlig bakgrund.

## Så ritas en fisk

1. **Ritningen** (svg) säger hur arten ser ut: form, färger, mönster, fenor. Norden: `verktyg/arter.py` (1 till 54), `verktyg/arter2.py` (55 till 124) och `saga/rita_saga.py`.
   De andra världarna: `varldar/<värld>/arter.py`, `former.py` och `bossar.py`.
2. **Lagren.** `verktyg/ljus/lager.py` delar upp ritningen i kropp, fenor, stjärt, öga, mun och lösa delar, och tar bort det platta ljuset.
3. **Målningen.** `verktyg/ljus/ljus.py` blåser upp kroppen till en rund form och lägger på fjäll ett och ett, gällock, mun, öga och fenor med strålar som grenar sig.
   Allt får samma ljus, snett uppifrån. Allt som går att ställa in står i `STANDARD`, och en art kan ändra det med `ljus={...}` i sin ritning.

```
python3 fiskar/verktyg/ljus/rita.py norden abborre        målar en art till /tmp/fiskljus/norden (utan namn: hela världen, cirka 2 minuter per 200 fiskar)
python3 fiskar/verktyg/ljus/spel.py norden abborre        lägger in den i spelet (webp, ar i data.js, ögats plats)
python3 fiskar/varldar/rita.py amazonas am_piraya         gör båda sakerna för en värld utanför Norden, och skriver arter.js
node boss/bilder.cjs [värld] [boss]                       bossarnas bilder på nivå 2 och 3, när en boss har målats om
```

Kräver node med Playwright, och `pip install numpy numba opencv-python-headless scipy scikit-image pillow`.

Att tänka på:
- Byt aldrig id på en art, de finns i folks sparade spel. Bilden kan bytas hur som helst.
- Sagofiskar och bossar slåss man mot i 3D. Där byggs den runda kroppen av det som är **helt** täckande i bilden, så allt utom kroppen målas med högst 95,5 % täckning (`kamp` i `ljus.py`).
- Hajar (`hajhud`) har egna regler: sträv hud, mörk rygg, ljus buk och mjuka fenor utan strålar.
- Rockor, sjöhästar och annat som inte har en vanlig fiskkropp målas som en enda relief (`helfigur`).

## Urtiden

Alla arter står i `varldar/urtiden/omg1.py` till `omg7.py`, en rad per art: namn, latin, vikt, när den nappar, områden och sällsynthet, och hur den ser ut. Utseendet är en form ur `familjer.py` (skalfiskar, kvastfeningar, pansarhajar och så vidare) med egna mått, färger och mönster, eller `tre('form', ...)`. `lista.py` har funktionerna de använder, och `sagor.py` och `bossar.py` är sagofiskarna och bossarna.

De som står som `tre(...)` (ödlor, krokodiler, sköldpaddor, groddjur, trilobiter och bläckfiskar) byggs i 3D av `verktyg/djur3d` i Blender (`pip install bpy`) och fotograferas från sidan i samma ljus. `python3 fiskar/varldar/urtiden/prova.py ut.jpg <id utan ur_ eller område ...>` målar några till ett kontaktark, utan att röra spelets bilder.

## De gamla bilderna

`png/`, `svg/`, `saga/png/`, `saga/svg/` och `oversikt.png` är den första versionen från 2026-12-21, innan ljuset. De används inte i spelet (gubben i `gubbe/rita_gubbe.py` håller fortfarande i den gamla abborren).
`fiskar.json` är listan med nummer, svenskt namn, latinskt namn och vatten. `stilmall/` är den godkända abborren som allt utgick från. `python3 verktyg/render.py <utmapp>` ritar den gamla versionen.

Rockorna ritas ovanifrån, eftersom det är så man känner igen dem. Alla andra är ritade från sidan.
