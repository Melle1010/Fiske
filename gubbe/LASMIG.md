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
Båten utan åror: `UTAN_AROR=1 python3 bat/rita_varianter.py A` -> `prototyp/img/bat-ror.png`.
