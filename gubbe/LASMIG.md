# Fiskargubben (uppifrån)

Samma metod som båtarna: höjdkarta + material, belyst med solljus snett uppifrån (normaler, mjuka skuggor, AO, glans).
Enkla former, rika material. Skala 3 px/cm, samma som båten. Gubben tittar åt höger (+X), höger hand nedåt.

## Varianter (Melvin väljer en)
- A: Sydväst (gul oljerock, gula byxor, gröna stövlar)
- B: Keps och flytväst (marinblå keps, orange flytväst, grön fleece, jeans)
- C: Mössa och rutig jacka (grå stickad mössa med röd tofs, röd-svart rutig jacka, bruna byxor)

## States
sitter, ror (med åror), siktar (står, spöet bakåt), kastar, vantar (sitter med spöet ute),
drillar (står, spöet böjt), fangst (visar upp en abborre).

## Filer
- `sprites/gubbe-<A|B|C>-<state>.png`: genomskinlig bakgrund. `sprites/mittpunkter.jsonl` anger gubbens mittpunkt i px
  (samma kroppspunkt i alla states, så man kan byta state utan att han hoppar).
- `jamforelse.jpg`: de tre varianterna i träekan + närbild. `states-A/B/C.jpg`: alla states per variant.
- `rita_gubbe.py`: `python3 rita_gubbe.py A sitter utmapp` (numpy, scipy, Pillow). `ark.py` gör översiktsbilderna.

## I spelet (vald: C, 2026-12-21)
Båt-fliken (`prototyp/bat.js`) använder `prototyp/img/gubbe/*.webp` (2 px/cm):
ror0/ror/ror2 (årtagets tre lägen, när båten åker), sitter, siktar, kastar, vantar, drillar,
fangst-utan-fisk + fangst-hander (en slumpad art ritas mellan dem).
Extra states för rodden ritas med `python3 rita_gubbe.py C ror0` och `C ror2`; `LAGER=1 ... C fangst` ger fångstens lager.
I de andra världarna har den första båten en paddel: paddla0, paddla och paddla2 (`python3 rita_gubbe.py C paddla`).
Båten utan åror: `UTAN_AROR=1 python3 bat/rita_varianter.py A` -> `prototyp/img/bat-ror.png`.

## Spöet är en egen bild (2026-12-22)
I siktar, kastar, vantar och drillar ritas gubben utan spö, och spöet läggs dit i spelet så att det syns vilket spö man har:
`img/gubbe/<läge>.webp` (gubben), `img/gubbe/spo/<spö>-<läge>.webp` (spöet, 4 px/cm, tas av `node spon/bilder.cjs`) och `img/gubbe/<läge>-over.webp` (händer och ärmar ovanpå).
Gubben och händerna: `UTAN_SPO=1 python3 rita_gubbe.py C siktar utmapp`, förminskat till 2 px/cm.
