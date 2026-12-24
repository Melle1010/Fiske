# Ritar fiskkorten i hinken och akvariet och kortet när man fångar en fisk: ytan bakom namnet, priset och knappen (prototyp/kortyta.css). Varje ursprung är gjort av ett riktigt material som
# hör ihop med bilden bakom fisken: runstenen är av granit, det frusna kortet av is, det kungliga av sammet. Materialen byggs som en yta med höjder,
# färger och glans och fotograferas rakt uppifrån i Blender, i ljuset från samma scen.
# Kör:  python bakgrunder/kort.py [vild uraldrig ...] [hog bred stor lang] [snabb]      (samma paket som rita.py, som måste ha ritat bakgrunderna först)
#       Utan namn ritas alla, i alla format. snabb = halva storleken och kornig, för att prova. Bilderna hamnar i prototyp/img/kort/: <namn>-hog.webp
#       (akvariet), -bred.webp (hinken), -stor.webp (kortet när man fångar en fisk) och -lang.webp (samma kort på en telefon som ligger ner). Reservfärgerna som syns tills bilden har hämtats skrivs in i prototyp/kortyta.css.
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kortverktyg import MATERIAL, MATT, rita, skriv_css
import kort_norden, kort_varldar      # materialen: varje @material hamnar i MATERIAL
if __name__ == '__main__':
    former = [a for a in sys.argv[1:] if a in MATT] or list(MATT)
    for n in [a for a in sys.argv[1:] if a in MATERIAL] or MATERIAL: t = time.time(); f = rita(n, former); 'hog' in former and skriv_css(n, f); print(n, *f, round(time.time() - t), 's', flush=True)
