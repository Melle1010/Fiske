import urllib.parse, math, random
def url(svg): return "url(\"data:image/svg+xml,"+urllib.parse.quote(svg,safe="=:/' ,()")+"\")"
def S(w,h,body,par="xMidYMid slice"): return f"<svg xmlns='http://www.w3.org/2000/svg' width='{w}' height='{h}' viewBox='0 0 {w} {h}' preserveAspectRatio='{par}'>{body}</svg>"
random.seed(4)
F={'butik':('#f2b630','#b9851a'),'hinken':('#2a8f48','#1c6532'),'akvarium':('#13808f','#0c5a65'),'index':('#7a3fb0','#522a78')}
css=["/* Bakgrund per flik: tre varianter att välja mellan (Melvin 2026-12-21). Väljs i Testa, sparas i localStorage fiske-bgv. */",
"html[class*=bgv]:has(.vy.aktiv:not(#vy-bat):not(#vy-testa)) body{background:transparent}"]
def rule(v,flik,decl): css.append(f"html.bgv{v}:has(#vy-{flik}.aktiv){{{decl}}}")

# ===== Variant 1: Miljö (en scen per flik) =====
# butik: randig markis upptill + träbänk nertill
mark="".join(f"<rect x='{i*60}' y='0' width='30' height='120' fill='#f2b630'/>" for i in range(8))
sc="".join(f"<path d='M{i*60} 120 a15 15 0 0 0 30 0' fill='#f2b630'/><path d='M{i*60+30} 120 a15 15 0 0 0 30 0' fill='#fff7e0'/>" for i in range(8))
markis=S(480,150,f"<rect width='480' height='120' fill='#fff7e0'/>{mark}{sc}<rect y='0' width='480' height='10' fill='#b9851a'/>","none")
bank=S(480,140,"<rect width='480' height='140' fill='#c98b45'/>"+"".join(f"<rect y='{y}' width='480' height='4' fill='#9a6430'/>" for y in (0,46,92))+"".join(f"<path d='M{x} {y} q60 6 120 0' stroke='#b57a3a' stroke-width='3' fill='none'/>" for x in range(0,480,130) for y in (22,70,116)),"none")
rule(1,'butik',f"background:{url(markis)} top/480px 150px repeat-x fixed,{url(bank)} bottom/480px 140px repeat-x fixed,linear-gradient(#fff3d6,#f7e2b0) fixed")
# hinken: målade gröna brädor (lodräta plankor med spik)
pl="".join(f"<rect x='{x}' width='76' height='400' fill='{c}'/><rect x='{x+76}' width='4' height='400' fill='#1c5a30'/><circle cx='{x+14}' cy='40' r='4' fill='#1c5a30'/><circle cx='{x+62}' cy='40' r='4' fill='#1c5a30'/><circle cx='{x+14}' cy='360' r='4' fill='#1c5a30'/><circle cx='{x+62}' cy='360' r='4' fill='#1c5a30'/>"+"".join(f"<path d='M{x+8+k*18} 0 q6 {random.randint(80,160)} -2 400' stroke='#ffffff' stroke-opacity='.12' stroke-width='3' fill='none'/>" for k in range(4)) for x,c in ((0,'#5fae76'),(80,'#56a66d'),(160,'#63b27a'),(240,'#58a96f')))
plank=S(320,400,pl,"none")
rule(1,'hinken',f"background:{url(plank)} 0 0/320px 400px repeat fixed,#5fae76")
# akvarium: under vattnet, ljusstrålar, sandbotten med sjögräs
rays="".join(f"<path d='M{x} 0 l{w} 0 l{w*2+120} 900 l-{w+60} 0 z' fill='#ffffff' fill-opacity='.10'/>" for x,w in ((40,40),(170,25),(260,50),(360,30)))
weed="".join(f"<path d='M{x} 900 q-18 -60 0 -120 q16 -50 -4 -{h}' stroke='#2f8a5a' stroke-width='9' fill='none' stroke-linecap='round'/>" for x,h in ((40,110),(70,80),(330,130),(360,90)))
bub="".join(f"<circle cx='{x}' cy='{y}' r='{r}' fill='none' stroke='#ffffff' stroke-opacity='.35' stroke-width='3'/>" for x,y,r in ((60,600,10),(80,560,6),(340,420,12),(320,380,7),(200,700,8)))
sea=S(400,900,f"<defs><linearGradient id='g' x2='0' y2='1'><stop offset='0' stop-color='#7fd0d8'/><stop offset='1' stop-color='#1d7f8f'/></linearGradient></defs><rect width='400' height='900' fill='url(#g)'/>{rays}{bub}{weed}<path d='M0 840 q100 -40 200 -10 t200 -20 v90 h-400z' fill='#e8d29a'/><path d='M0 870 q120 -25 240 0 t160 -10 v40 h-400z' fill='#d9bd7c'/>")
rule(1,'akvarium',f"background:{url(sea)} center/cover fixed,#3f9aa6")
# index: anteckningsblock (linjerat papper, röd marginal)
pap=S(400,44,"<rect width='400' height='44' fill='#fbf8ff'/><rect y='42' width='400' height='2' fill='#b9a2d8'/>","none")
rule(1,'index',f"background:linear-gradient(90deg,transparent 46px,#e48a9a 46px,#e48a9a 49px,transparent 49px) fixed,{url(pap)} 0 0/100% 44px repeat-y fixed,#fbf8ff")

# ===== Variant 2: Stora former (grafiskt, få stora former i flikens färg) =====
def stora(flik,inner):
    c,k=F[flik]
    rule(2,flik,f"background:{url(S(400,900,inner(c,k)))} center/cover fixed,color-mix(in srgb,{c} 12%,#f4f7fb)")
rule_b=lambda c,k: f"<rect width='400' height='900' fill='#fff8e6'/><circle cx='360' cy='120' r='150' fill='{c}' fill-opacity='.55'/><circle cx='360' cy='120' r='105' fill='none' stroke='{k}' stroke-opacity='.35' stroke-width='14'/><circle cx='30' cy='640' r='190' fill='{c}' fill-opacity='.4'/><circle cx='30' cy='640' r='130' fill='none' stroke='{k}' stroke-opacity='.3' stroke-width='14'/><circle cx='330' cy='860' r='90' fill='{c}' fill-opacity='.5'/>"
stora('butik',rule_b)
stora('hinken',lambda c,k: f"<rect width='400' height='900' fill='#eef7f0'/><path d='M0 520 q100 -70 200 0 t200 0 v380 h-400z' fill='{c}' fill-opacity='.35'/><path d='M0 640 q100 -70 200 0 t200 0 v260 h-400z' fill='{c}' fill-opacity='.5'/><path d='M0 760 q100 -70 200 0 t200 0 v140 h-400z' fill='{k}' fill-opacity='.6'/><circle cx='330' cy='130' r='70' fill='{c}' fill-opacity='.35'/>")
stora('akvarium',lambda c,k: f"<rect width='400' height='900' fill='#e8f6f7'/><circle cx='80' cy='760' r='170' fill='{c}' fill-opacity='.4'/><circle cx='330' cy='520' r='110' fill='{c}' fill-opacity='.35'/><circle cx='250' cy='170' r='70' fill='{c}' fill-opacity='.3'/><circle cx='60' cy='330' r='40' fill='{c}' fill-opacity='.3'/><circle cx='120' cy='710' r='45' fill='#ffffff' fill-opacity='.35'/><circle cx='355' cy='490' r='28' fill='#ffffff' fill-opacity='.35'/>")
stora('index',lambda c,k: f"<rect width='400' height='900' fill='#f5f0fb'/><rect x='-60' y='520' width='320' height='420' rx='30' fill='{c}' fill-opacity='.3' transform='rotate(-12 100 730)'/><rect x='150' y='580' width='320' height='420' rx='30' fill='{c}' fill-opacity='.45' transform='rotate(8 310 790)'/><rect x='230' y='-80' width='260' height='300' rx='30' fill='{c}' fill-opacity='.3' transform='rotate(14 360 70)'/>")

# ===== Variant 3: Textil och ränder (grova mönster som fyller hela bakgrunden) =====
# butik: breda markisränder
rule(3,'butik',"background:repeating-linear-gradient(90deg,#f7cf6a 0 46px,#fff6dc 46px 92px) fixed")
# hinken: rutig flanell (som gubbens skjorta) i grönt
fl=S(120,120,"<rect width='120' height='120' fill='#e3f1e6'/><rect x='0' width='40' height='120' fill='#2a8f48' fill-opacity='.35'/><rect y='0' width='120' height='40' fill='#2a8f48' fill-opacity='.35'/><rect x='72' width='8' height='120' fill='#1c6532' fill-opacity='.3'/><rect y='72' width='120' height='8' fill='#1c6532' fill-opacity='.3'/>","none")
rule(3,'hinken',f"background:{url(fl)} 0 0/120px 120px repeat fixed")
# akvarium: breda vågränder
vg=S(200,80,"<rect width='200' height='80' fill='#dff2f3'/><path d='M0 30 q50 -22 100 0 t100 0 v26 q-50 22 -100 0 t-100 0z' fill='#13808f' fill-opacity='.32'/>","none")
rule(3,'akvarium',f"background:{url(vg)} 0 0/200px 80px repeat fixed")
# index: rutpapper (stort rutnät)
rule(3,'index',"background:linear-gradient(#7a3fb033 3px,transparent 3px) 0 0/48px 48px fixed,linear-gradient(90deg,#7a3fb033 3px,transparent 3px) 0 0/48px 48px fixed,#f6f1fc")
css+=[".bgval-rad{display:grid;grid-template-columns:1fr 1fr;gap:10px}",".bgval-knapp{font:inherit;font-size:18px;font-weight:900;padding:12px 8px;border-radius:18px;border:3px solid var(--kant);background:#fff;color:var(--ink);cursor:pointer}",".bgval-knapp.vald{background:var(--ink);border-color:var(--ink);color:#fff}"]
open(__import__('os').path.join(__import__('os').path.dirname(__file__),'..','bakgrund.css'),'w').write("\n".join(css)+"\n")
