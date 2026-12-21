import sys, math, random
out = sys.argv[1]
random.seed(4)

def bez(p0,p1,p2,p3,t):
    u=1-t
    return tuple(u**3*a+3*u*u*t*b+3*u*t*t*c+t**3*d for a,b,c,d in zip(p0,p1,p2,p3))
def sample(segs):
    pts=[]
    for s in segs:
        for i in range(201): pts.append(bez(*s,i/200))
    return pts
BACK = sample([((1010,262),(900,210),(760,195),(650,210)),((650,210),(540,225),(430,300),(340,368))])
BELLY= sample([((338,438),(430,480),(560,560),(720,565)),((720,565),(880,570),(1010,520),(1090,470))])
def y_at(curve,x):
    return min(curve,key=lambda p:abs(p[0]-x))[1]

BODY=("M 1160 405 C 1150 360, 1100 300, 1010 262 C 900 210, 760 195, 650 210 "
      "C 540 225, 430 300, 340 368 C 325 380, 322 428, 338 438 "
      "C 430 480, 560 560, 720 565 C 880 570, 1010 520, 1090 470 C 1130 445, 1155 425, 1160 405 Z")

def fin(bases, tips, fill, ray="rgba(40,30,10,0.45)", scallop=0, extra=""):
    # path: base0 -> tips (with optional scallops) -> base_last -> back along bases
    d=f"M {bases[0][0]:.1f} {bases[0][1]:.1f} L {tips[0][0]:.1f} {tips[0][1]:.1f} "
    for i in range(1,len(tips)):
        a,b=tips[i-1],tips[i]
        if scallop:
            # membrane dips toward base between spines
            ba=bases[i-1]; bb=bases[i]
            mx=(a[0]+b[0])/2*(1-scallop)+(ba[0]+bb[0])/2*scallop
            my=(a[1]+b[1])/2*(1-scallop)+(ba[1]+bb[1])/2*scallop
            d+=f"Q {mx:.1f} {my:.1f} {b[0]:.1f} {b[1]:.1f} "
        else:
            d+=f"L {b[0]:.1f} {b[1]:.1f} "
    for p in reversed(bases): d+=f"L {p[0]:.1f} {p[1]:.1f} "
    d+="Z"
    rays="".join(f'<path d="M {b[0]:.1f} {b[1]:.1f} Q {(b[0]+t[0])/2+3:.1f} {(b[1]+t[1])/2:.1f} {t[0]:.1f} {t[1]:.1f}" />' for b,t in zip(bases,tips))
    global LASTD; LASTD=d
    return (f'<path d="{d}" fill="{fill}"/>{extra}'
            f'<g stroke="{ray}" stroke-width="2.2" fill="none" stroke-linecap="round">{rays}</g>'
            f'<path d="{d}" fill="none" stroke="rgba(30,25,10,0.18)" stroke-width="1.5"/>')

def smooth_fin(bases,tips,fill,ray="rgba(60,35,10,0.4)"):
    # tips joined with Catmull-Rom smooth curve
    d=f"M {bases[0][0]:.1f} {bases[0][1]:.1f} L {tips[0][0]:.1f} {tips[0][1]:.1f} "
    for i in range(len(tips)-1):
        p0=tips[max(i-1,0)];p1=tips[i];p2=tips[i+1];p3=tips[min(i+2,len(tips)-1)]
        c1=(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6); c2=(p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6)
        d+=f"C {c1[0]:.1f} {c1[1]:.1f}, {c2[0]:.1f} {c2[1]:.1f}, {p2[0]:.1f} {p2[1]:.1f} "
    for p in reversed(bases): d+=f"L {p[0]:.1f} {p[1]:.1f} "
    d+="Z"
    rays="".join(f'<path d="M {b[0]:.1f} {b[1]:.1f} L {t[0]*0.97+b[0]*0.03:.1f} {t[1]*0.97+b[1]*0.03:.1f}" />' for b,t in zip(bases,tips))
    return (f'<path d="{d}" fill="{fill}"/>'
            f'<g stroke="{ray}" stroke-width="1.8" fill="none" stroke-linecap="round">{rays}</g>')

# första ryggfenan (taggig)
n=12
xs=[800-(800-548)*i/(n-1) for i in range(n)]
b1=[(x,y_at(BACK,x)+6) for x in xs]
hs=[70,105,112,108,100,92,82,72,60,48,36,22]
t1=[(x-22-i*0.8, y-h) for i,((x,y),h) in enumerate(zip(b1,hs))]
dorsal1=fin(b1,t1,"url(#gD1)",ray="rgba(35,35,20,0.75)",scallop=0.28,
    extra='<g clip-path="url(#cD1)"><ellipse cx="588" cy="205" rx="36" ry="20" fill="rgba(10,10,5,0.7)" filter="url(#blur4)"/></g>')
D1PATH=LASTD
# andra ryggfenan (mjuk)
n=11
xs=[525-(525-392)*i/(n-1) for i in range(n)]
b2=[(x,y_at(BACK,x)+6) for x in xs]
hs=[38,62,74,78,76,70,62,52,42,30,16]
t2=[(x-26, y-h) for (x,y),h in zip(b2,hs)]
dorsal2=smooth_fin(b2,t2,"url(#gD2)")
# analfena
n=10
xs=[600-(600-470)*i/(n-1) for i in range(n)]
ba=[(x,y_at(BELLY,x)-8) for x in xs]
hs=[30,62,72,70,64,56,46,36,26,14]
ta=[(x-34, y+h) for (x,y),h in zip(ba,hs)]
anal=smooth_fin(ba,ta,"url(#gRed)")
# bukfena
n=7
bp=[(915-i*9, y_at(BELLY,915-i*9)-14+i*1.5) for i in range(n)]
tp=[(850-i*12, 610+i*-2+ (i*i)*0.6) for i in range(n)]
tp=[(880,600),(860,612),(842,618),(826,616),(814,608),(808,596),(810,580)]
pelvic=smooth_fin(bp,tp,"url(#gRed)")
# bröstfena (på kroppen, genomskinlig)
bpe=[(978,410),(976,420),(974,430),(972,440),(970,450),(968,458)]
tpe=[(905,388),(872,400),(852,420),(846,442),(856,464),(888,478)]
pect=smooth_fin(bpe,tpe,"url(#gPec)",ray="rgba(110,60,10,0.35)")
# stjärtfena
TAIL=("M 345 372 C 300 340, 235 285, 172 236 C 156 226, 146 240, 156 258 "
      "C 186 318, 212 368, 214 404 C 212 440, 186 492, 156 552 C 146 570, 156 584, 172 574 "
      "C 235 526, 300 472, 345 436 Z")
tail_tips=[(170,240),(178,275),(190,315),(203,355),(213,390),(213,420),(203,455),(190,495),(178,535),(170,570)]
tail_rays="".join(f'<path d="M 340 {380+i*6.2:.1f} Q {270:.1f} {404+(t[1]-404)*0.55:.1f} {t[0]+6:.1f} {t[1]:.1f}"/>' for i,t in enumerate(tail_tips))

# fjäll: mönster av överlappande bågar
scale = '''<pattern id="scales" width="22" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(-4)">
  <path d="M 22 0 A 11 10 0 0 0 22 20" fill="none" stroke="rgba(20,25,5,0.55)" stroke-width="1.6"/>
  <path d="M 11 -10 A 11 10 0 0 0 11 10 M 11 10 A 11 10 0 0 0 11 30" fill="none" stroke="rgba(20,25,5,0.55)" stroke-width="1.6"/>
  <path d="M 19 3 A 9 8 0 0 0 19 17" fill="none" stroke="rgba(255,250,210,0.35)" stroke-width="1.4"/>
  <path d="M 8 -7 A 9 8 0 0 0 8 7 M 8 13 A 9 8 0 0 0 8 27" fill="none" stroke="rgba(255,250,210,0.35)" stroke-width="1.4"/>
</pattern>'''

# ränder (mörka tvärband), bredare upptill
bars=""
for cx,w,ln,lean in [(905,26,150,8),(830,40,215,10),(745,44,245,12),(655,46,255,14),(565,42,230,14),(480,36,190,12),(400,26,130,10)]:
    top=y_at(BACK,cx)-20
    bars+=(f'<path d="M {cx-w} {top} L {cx+w} {top} C {cx+w*0.8} {top+ln*0.5}, {cx+w*0.35-lean} {top+ln*0.85}, {cx-lean} {top+ln} '
           f'C {cx-w*0.35-lean} {top+ln*0.85}, {cx-w*0.9} {top+ln*0.5}, {cx-w} {top} Z"/>')

defs=f'''
<clipPath id="cD1"><path d="{D1PATH}"/></clipPath>
<clipPath id="cBody"><path d="{BODY}"/></clipPath>
<clipPath id="cTail"><path d="{TAIL}"/></clipPath>
<filter id="blur4" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="blur8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
<filter id="blur16" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="blur30" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30"/></filter>
<linearGradient id="gBody" x1="0" y1="200" x2="0" y2="570" gradientUnits="userSpaceOnUse">
  <stop offset="0" stop-color="#2f3a18"/><stop offset="0.22" stop-color="#55662a"/>
  <stop offset="0.45" stop-color="#8f9a43"/><stop offset="0.62" stop-color="#c8b863"/>
  <stop offset="0.8" stop-color="#e9dfb8"/><stop offset="1" stop-color="#f3ecd8"/>
</linearGradient>
<linearGradient id="gScaleMask" x1="0" y1="0" x2="1" y2="0" gradientUnits="objectBoundingBox">
  <stop offset="0" stop-color="#fff" stop-opacity="0.9"/><stop offset="0.72" stop-color="#fff" stop-opacity="0.8"/><stop offset="0.8" stop-color="#fff" stop-opacity="0"/>
</linearGradient>
<mask id="mScales"><rect x="330" y="190" width="840" height="400" fill="url(#gScaleMask)"/></mask>
<linearGradient id="gBarFade" x1="0" y1="200" x2="0" y2="560" gradientUnits="userSpaceOnUse">
  <stop offset="0" stop-color="#fff"/><stop offset="0.55" stop-color="#fff" stop-opacity="0.8"/><stop offset="0.85" stop-color="#fff" stop-opacity="0"/>
</linearGradient>
<linearGradient id="gScaleV" x1="0" y1="200" x2="0" y2="570" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="0.6" stop-color="#fff" stop-opacity="0.8"/><stop offset="1" stop-color="#fff" stop-opacity="0.25"/></linearGradient>
<mask id="mScaleV"><rect x="300" y="150" width="900" height="460" fill="url(#gScaleV)"/></mask>
<mask id="mBars"><rect x="300" y="150" width="900" height="460" fill="url(#gBarFade)"/></mask>
<linearGradient id="gD1" x1="0" y1="90" x2="0" y2="230" gradientUnits="userSpaceOnUse">
  <stop offset="0" stop-color="#7d7d66" stop-opacity="0.45"/><stop offset="1" stop-color="#4b5130" stop-opacity="0.85"/>
</linearGradient>
<linearGradient id="gD2" x1="0" y1="170" x2="0" y2="300" gradientUnits="userSpaceOnUse">
  <stop offset="0" stop-color="#b8a768" stop-opacity="0.5"/><stop offset="1" stop-color="#6f7334" stop-opacity="0.9"/>
</linearGradient>
<linearGradient id="gRed" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#c9441f" stop-opacity="0.95"/><stop offset="0.6" stop-color="#ec6a2e" stop-opacity="0.9"/><stop offset="1" stop-color="#f59a5a" stop-opacity="0.6"/>
</linearGradient>
<linearGradient id="gPec" x1="1" y1="0" x2="0" y2="0">
  <stop offset="0" stop-color="#c98a35" stop-opacity="0.7"/><stop offset="1" stop-color="#f0c070" stop-opacity="0.2"/>
</linearGradient>
<linearGradient id="gTail" x1="0" y1="230" x2="0" y2="580" gradientUnits="userSpaceOnUse">
  <stop offset="0" stop-color="#8a7a3a" stop-opacity="0.85"/><stop offset="0.45" stop-color="#b0782f" stop-opacity="0.9"/><stop offset="1" stop-color="#e4602a" stop-opacity="0.95"/>
</linearGradient>
<linearGradient id="gTailFade" x1="345" y1="0" x2="150" y2="0" gradientUnits="userSpaceOnUse">
  <stop offset="0" stop-color="#fff"/><stop offset="0.7" stop-color="#fff" stop-opacity="0.85"/><stop offset="1" stop-color="#fff" stop-opacity="0.45"/>
</linearGradient>
<mask id="mTail"><rect x="100" y="200" width="260" height="400" fill="url(#gTailFade)"/></mask>
<radialGradient id="gIris" cx="0.45" cy="0.45" r="0.6">
  <stop offset="0.35" stop-color="#f2c14e"/><stop offset="0.75" stop-color="#c47d1c"/><stop offset="1" stop-color="#5e3a0c"/>
</radialGradient>
<radialGradient id="gGill" cx="0.5" cy="0.5" r="0.5">
  <stop offset="0" stop-color="#d0704a" stop-opacity="0.45"/><stop offset="1" stop-color="#d0704a" stop-opacity="0"/>
</radialGradient>
{scale}
'''

fish=f'''
<g>
  <ellipse cx="660" cy="660" rx="430" ry="34" fill="rgba(10,30,50,0.28)" filter="url(#blur16)"/>
  <!-- fenor bakom kroppen -->
  {dorsal2}
  {dorsal1}
  {anal}
  <g mask="url(#mTail)">
    <path d="{TAIL}" fill="url(#gTail)"/>
    <g clip-path="url(#cTail)" stroke="rgba(60,30,10,0.45)" stroke-width="2.2" fill="none">{tail_rays}</g>
    <path d="{TAIL}" fill="none" stroke="rgba(30,20,5,0.15)" stroke-width="1.5"/>
  </g>
  <!-- kropp -->
  <path d="{BODY}" fill="url(#gBody)"/>
  <g clip-path="url(#cBody)">
    <g mask="url(#mBars)"><g fill="#1e2610" opacity="0.62" filter="url(#blur8)">{bars}</g></g>
    <g mask="url(#mScaleV)"><rect x="330" y="190" width="840" height="400" fill="url(#scales)" mask="url(#mScales)" opacity="0.5"/></g>
    <!-- sidolinje -->
    <path d="M 990 300 C 880 250, 700 245, 560 280 C 470 305, 400 345, 345 390" fill="none" stroke="rgba(235,230,190,0.45)" stroke-width="3" filter="url(#blur4)" stroke-dasharray="6 5"/>
    <!-- gälar, rödaktig ton -->
    <ellipse cx="1010" cy="420" rx="70" ry="95" fill="url(#gGill)"/>
    <!-- 3D: mörk rundad kant -->
    <path d="{BODY}" fill="none" stroke="rgba(15,20,5,0.55)" stroke-width="46" filter="url(#blur16)"/>
    <!-- 3D: ljus glans längs ryggens rundning -->
    <path d="M 420 330 C 560 260, 800 245, 1000 300" fill="none" stroke="rgba(255,255,235,0.33)" stroke-width="44" filter="url(#blur16)" stroke-linecap="round"/>
    <path d="M 1010 300 C 1060 300, 1110 340, 1135 380" fill="none" stroke="rgba(255,255,235,0.35)" stroke-width="22" filter="url(#blur8)" stroke-linecap="round"/>
    <!-- 3D: mörkare buk mot nederkant -->
    <path d="M 360 450 C 500 540, 760 600, 1080 490" fill="none" stroke="rgba(80,70,40,0.35)" stroke-width="36" filter="url(#blur16)"/>
    <!-- gällock: skugga bakom kanten och ljus kant framför -->
    <path d="M 985 268 C 945 330, 940 430, 995 512" fill="none" stroke="rgba(20,20,5,0.55)" stroke-width="16" filter="url(#blur8)" transform="translate(-10 0)"/>
    <path d="M 985 268 C 945 330, 940 430, 995 512" fill="none" stroke="rgba(30,30,10,0.6)" stroke-width="2.5"/>
    <path d="M 990 268 C 952 330, 948 430, 1000 510" fill="none" stroke="rgba(255,245,210,0.35)" stroke-width="4" filter="url(#blur4)" transform="translate(8 0)"/>
    <!-- förlock (preoperculum) -->
    <path d="M 1035 300 C 1015 360, 1020 420, 1060 470" fill="none" stroke="rgba(30,30,10,0.35)" stroke-width="2"/>
    <!-- mun: överkäke + underkäke -->
    <path d="M 1161 402 C 1140 408, 1112 414, 1084 416" fill="none" stroke="rgba(25,20,5,0.6)" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M 1110 408 C 1098 410, 1084 410, 1078 416 C 1086 422, 1100 420, 1112 414" fill="rgba(40,35,10,0.18)" stroke="rgba(25,20,5,0.3)" stroke-width="1.5"/>
    <path d="M 1150 400 C 1130 398, 1108 396, 1094 398" fill="none" stroke="rgba(20,15,5,0.35)" stroke-width="10" filter="url(#blur4)"/>
    <path d="M 1158 412 C 1140 428, 1110 438, 1085 436" fill="none" stroke="rgba(25,20,5,0.4)" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M 1156 418 C 1138 432, 1112 442, 1090 442" fill="none" stroke="rgba(255,245,215,0.45)" stroke-width="5" filter="url(#blur4)"/>
    <!-- näsborre -->
    <ellipse cx="1118" cy="350" rx="4" ry="3" fill="rgba(20,20,5,0.6)"/>
  </g>
  {pelvic}
  {pect}
  <!-- öga -->
  <circle cx="1068" cy="352" r="34" fill="rgba(20,20,5,0.55)" filter="url(#blur4)"/>
  <circle cx="1068" cy="350" r="27" fill="url(#gIris)"/>
  <circle cx="1071" cy="351" r="15" fill="#0d0d08"/>
  <ellipse cx="1060" cy="339" rx="9" ry="6" fill="rgba(255,255,255,0.9)" transform="rotate(-25 1060 339)"/>
  <circle cx="1080" cy="361" r="3" fill="rgba(255,255,255,0.55)"/>
  <circle cx="1068" cy="350" r="27" fill="none" stroke="rgba(40,30,5,0.5)" stroke-width="2"/>
</g>'''

svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="120 70 1080 640" width="1620" height="960"><defs>{defs}</defs>{fish}</svg>'
open(f"{out}/fisk.svg","w").write(svg)

card=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1100" width="900" height="1100">
<defs>{defs}
<linearGradient id="gWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcd7ea"/><stop offset="1" stop-color="#6f9fc2"/></linearGradient>
<clipPath id="cWin"><rect x="110" y="215" width="680" height="400" rx="32"/></clipPath>
</defs>
<rect width="900" height="1100" fill="#e3ecf5"/>
<g fill="#d6e2ee"><path d="M0 1100 L80 960 L160 1100 Z"/><path d="M140 1100 L230 930 L320 1100 Z"/><path d="M560 1100 L660 940 L760 1100 Z"/><path d="M720 1100 L810 970 L900 1100 Z"/></g>
<rect x="60" y="70" width="780" height="900" rx="44" fill="#fff"/>
<text x="110" y="170" font-family="Nunito" font-weight="900" font-size="64" fill="#14243d">Du fick en fisk!</text>
<g clip-path="url(#cWin)">
  <rect x="110" y="215" width="680" height="400" fill="url(#gWater)"/>
  <g fill="rgba(255,255,255,0.12)" filter="url(#blur16)"><path d="M 200 215 L 260 215 L 180 615 L 120 615 Z"/><path d="M 470 215 L 510 215 L 450 615 L 410 615 Z"/></g>
  <g transform="translate(450 420) scale(0.6) translate(-660 -400)">{fish}</g>
</g>
<text x="110" y="700" font-family="Nunito" font-weight="900" font-size="58" fill="#14243d">Abborre</text>
<text x="110" y="752" font-family="Nunito" font-weight="700" font-size="34" fill="#4f6580">0,4 kg · värd 12 kr</text>
<rect x="110" y="802" width="680" height="120" rx="34" fill="#9c2420"/>
<rect x="110" y="790" width="680" height="118" rx="34" fill="#c9302c"/>
<text x="450" y="870" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="54" fill="#fff">Lägg i hinken</text>
</svg>'''
open(f"{out}/fisk_kort.svg","w").write(card)
