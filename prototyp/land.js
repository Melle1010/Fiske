// ================= LAND: hur land, träd, strand och vass ritas i båtvyn =================
// Båtvyn är långt utzoomad (ungefär 8 världsenheter per skärmpixel), så allt som är mindre än ett par pixlar blir bara
// brus. Här ritas därför färre och större former: stora trädkronor, lugna gräsytor och en jämn strandkant.
// Koden är en del av shadern i bat.js och använder dess hjälpfunktioner (sdf, noise, fbm, ter, rnd4).
//
// FÖRSLAG ATT VÄLJA MELLAN (tillfälligt): lägg till ?land=1 (2, 3 eller 0) i adressen för att se de olika.
// När ett är valt tas de andra bort.
//   0 = som förut   1 = Stora träd   2 = Mjuk skog   3 = Tecknad   4 = Granskog
(() => {
const STANDARD = 1;
const val = new URLSearchParams(location.search).get('land');
const nr = /^[0-4]$/.test(val || '') ? +val : STANDARD;

const GLSL = `#define LAND ${nr}
#if LAND>0
#define VC 74.
const vec2 SOLXY=vec2(-.63,-.78);      // åt det håll solen står, på kartan
#if LAND==1
#define TC 150.
#define TR(k) (.48+.20*k)
const vec3 GRAS1=vec3(.36,.55,.24),GRAS2=vec3(.48,.65,.30),BOTTEN=vec3(.17,.31,.14);
const vec3 SAND1=vec3(.93,.85,.67),SAND2=vec3(.76,.66,.48);
const vec3 STEN1=vec3(.58,.55,.52),STEN2=vec3(.72,.68,.63);
const vec3 MYR1=vec3(.52,.53,.29),MYR2=vec3(.62,.58,.34),GOL=vec3(.20,.25,.20);
const vec3 VASS1=vec3(.36,.47,.18),VASS2=vec3(.62,.66,.30);
#elif LAND==2
#define TC 170.
#define TR(k) (.54+.14*k)
const vec3 GRAS1=vec3(.43,.61,.31),GRAS2=vec3(.51,.68,.36),BOTTEN=vec3(.20,.40,.22);
const vec3 SAND1=vec3(.95,.89,.73),SAND2=vec3(.82,.73,.55);
const vec3 STEN1=vec3(.63,.62,.60),STEN2=vec3(.73,.71,.68);
const vec3 MYR1=vec3(.57,.58,.34),MYR2=vec3(.65,.62,.39),GOL=vec3(.26,.32,.27);
const vec3 VASS1=vec3(.42,.55,.25),VASS2=vec3(.58,.67,.34);
#elif LAND==3
#define TC 160.
#define TR(k) (.44+.20*k)
const vec3 GRAS1=vec3(.49,.71,.33),GRAS2=vec3(.57,.77,.38),BOTTEN=vec3(.35,.58,.27);
const vec3 SAND1=vec3(.98,.90,.69),SAND2=vec3(.88,.77,.54);
const vec3 STEN1=vec3(.68,.67,.67),STEN2=vec3(.76,.75,.74);
const vec3 MYR1=vec3(.66,.66,.36),MYR2=vec3(.73,.71,.42),GOL=vec3(.30,.42,.38);
const vec3 VASS1=vec3(.45,.60,.22),VASS2=vec3(.66,.76,.33);
#else
#define TC 130.
#define TR(k) (.46+.20*k)
const vec3 GRAS1=vec3(.40,.54,.29),GRAS2=vec3(.51,.62,.34),BOTTEN=vec3(.13,.25,.17);
const vec3 SAND1=vec3(.90,.84,.70),SAND2=vec3(.70,.63,.50);
const vec3 STEN1=vec3(.54,.53,.52),STEN2=vec3(.70,.67,.63);
const vec3 MYR1=vec3(.52,.50,.28),MYR2=vec3(.63,.56,.33),GOL=vec3(.18,.23,.20);
const vec3 VASS1=vec3(.40,.46,.20),VASS2=vec3(.66,.64,.34);
#endif
// 0 = utzoomad (åker båt), 1 = inzoomad (kastar): fina detaljer visas bara när de får plats
float nara(){return smoothstep(.45,1.1,uS);}
// mjukt brus med bara stora former (fbm har små detaljer som bara blir grus på håll)
float mj(vec2 p){return .62*noise(p)+.38*noise(mat2(1.6,1.2,-1.2,1.6)*p+17.);}
// träden: stora kronor med skugga på marken. Ett träd finns eller finns inte som helhet (tätheten läses där stammen står)
vec3 skog(vec2 p,vec3 mark){
 vec2 p0=p/TC,c0=floor(p0);float bh=-1.,sk=0.,L1=1.,r1=1.;vec2 d1=vec2(0.);vec4 s1=vec4(0.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=c0+vec2(i,j);
  vec2 n0=abs(p0-c-.5);if(max(n0.x,n0.y)>1.28)continue;
  vec4 s=rnd4(c,0.);vec2 m=(c+.2+.6*s.yz)*TC;float r=TC*TR(s.w);
  vec2 d=(p-m)/r,ds=d+SOLXY*.38;float L=length(d),Ls=length(ds);if(min(L,Ls)>=1.)continue;
  vec3 Tm=ter(m);if(s.x>=Tm.r*1.15*smoothstep(-TC*.76,-TC*1.05,sdf(m))*(1.-smoothstep(.68,.78,Tm.g)))continue;
  sk=max(sk,smoothstep(1.,.7,Ls));
  if(L>=1.)continue;
  vec4 v=rnd4(c,1.);float a=atan(d.y,d.x)+v.x*6.28;
#if LAND==4
  float tagg=abs(fract(a*(1.4324+.1592*floor(v.y*3.)))-.5)*2.;   // 9-11 grenar som en stjärna
  L/=.70+.30*tagg;
#else
  L/=.86+.14*abs(sin(a*(2.5+floor(v.y*3.)*.5)));                 // 5-7 bulor runt kronan, som ett moln
#endif
  if(L>=1.)continue;
#if LAND==3
  float h=1.+v.x;                                           // platta kronor som ligger ovanpå varandra
#elif LAND==4
  float h=(1.-L)*r*(.9+.4*v.x);
#else
  float h=sqrt(1.-L*L)*r*(.8+.4*v.x);
#endif
  if(h>bh){bh=h;L1=L;r1=r;d1=d;s1=v;}}
 vec3 c=mark*(1.-sk*SKUGGA);
 if(bh<0.)return c;
 float kant=clamp((1.-L1)*r1*uS+.15,0.,1.);
 vec3 lov;
#if LAND==1
 vec3 n=vec3(d1,sqrt(max(0.,1.-L1*L1)));
 lov=s1.z<.45?vec3(.17,.35,.15):s1.z<.8?vec3(.24,.43,.17):vec3(.35,.50,.20);
 float dif=max(dot(n,normalize(vec3(SOLXY,.95))),0.);
 lov*=.52+.78*dif;
 lov*=.86+.28*noise(p*.06);
 lov*=mix(.74,1.,smoothstep(1.,.72,L1));
#elif LAND==2
 vec3 n=vec3(d1,sqrt(max(0.,1.-L1*L1)));
 lov=mix(vec3(.24,.47,.26),vec3(.29,.52,.27),s1.z);
 lov*=.80+.30*max(dot(n,normalize(vec3(SOLXY,1.1))),0.);
#elif LAND==3
 lov=s1.z<.6?vec3(.21,.51,.27):vec3(.29,.59,.28);
 float topp=length(d1-SOLXY*.2);
 lov=mix(lov,lov*1.22+vec3(.03,.04,0.),clamp((.66-topp)*r1*uS+.5,0.,1.));
#else
 float sida=dot(normalize(d1+1e-4),SOLXY);
 lov=mix(vec3(.13,.29,.20),vec3(.21,.38,.22),s1.z);
 lov*=.80+.42*sida*smoothstep(0.,.25,L1)+.30*(1.-L1);
 lov*=.90+.2*fract(L1*2.6);
#endif
 return mix(c,lov,kant);}
// vassen långt ifrån: ett mjukt sammanhängande bälte (på nära håll ritas tuvor av strån i bat.js)
vec3 vassLangt(vec2 p,vec3 col,float v0){
 vec2 p0=p/VC,c0=floor(p0);float t=0.,sk=0.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=c0+vec2(i,j);
  vec4 a=rnd4(c,3.);vec2 m=(c+.15+.7*a.yz)*VC;float r=VC*(.64+.26*a.w);
  vec2 d=(p-m)/r;float L=dot(d,d),Ls=length(d+SOLXY*.4);if(min(L,Ls)>=1.)continue;
  if(a.x*.85>=smoothstep(.10,.38,vat(m).r))continue;
  sk=max(sk,smoothstep(1.,.5,Ls));if(L<1.)t+=(1.-L)*(1.-L);}   // ruggarna smälter ihop
 col*=1.-.32*sk;
 float tack=clamp((t-.10)*VC*.5*uS+.5,0.,1.);if(tack<=0.)return col;
 float ljus=noise(p*.03)*.5+noise(p*.011+3.)*.5;
#if LAND==3
 vec3 vc=mix(VASS1,VASS2,clamp((t-.3)*VC*.5*uS+.5,0.,1.));
#else
 vec3 vc=mix(VASS1,VASS2,smoothstep(.25,.75,ljus))*(.80+.22*smoothstep(.1,.9,t));
#endif
 return mix(col,vc,tack*.95);}
vec3 landFarg(vec2 p,float e2){
 vec3 T=ter(p);
 float stor=mj(p*.0026+3.),mell=noise(p*.008+7.),bryt=mj(p*.0085+2.)-.5;
 float px=1.2/uS;
#if LAND==3
 vec3 c=mix(GRAS1,GRAS2,clamp((stor-.5)*260.*uS+.5,0.,1.));   // två platta gröna toner
#else
 vec3 c=mix(GRAS1,GRAS2,smoothstep(.3,.7,stor*.8+mell*.2));
#endif
 float fin=nara();
 if(fin>0.)c*=1.+(noise(p*.25)-.5)*.16*fin;
 float myr=smoothstep(.2,.5,T.b+(mell-.5)*.2);
 if(myr>0.){
  vec3 mc=mix(MYR1,MYR2,smoothstep(.3,.7,fbm(p*.0026+9.)));
  mc=mix(mc,GOL,smoothstep(-.6,.6,(mj(p*.0062+4.)-.735)*140.*uS));
  c=mix(c,mc,myr);}
 c=mix(c,BOTTEN,smoothstep(.7,1.,T.r)*(1.-myr*.5));
 // berghällar och snö: stora, mjukt upplysta former
 float rk=smoothstep(.25,.31,T.g+bryt*.2);
 if(rk>0.){
  float a=mj(p*.0052+5.);
  vec3 st;
#if LAND==3
  st=mix(STEN1,STEN2,clamp((a-.5)*190.*uS+.5,0.,1.));
  float lj=1.;
#else
  vec2 g=vec2(mj((p+vec2(22.,0.))*.0052+5.),mj((p+vec2(0.,22.))*.0052+5.))-a;
  float lj=1.-dot(g,SOLXY)*RELIEF;
  st=mix(STEN1,STEN2,smoothstep(.3,.7,a))*lj*(.95+.1*noise(p*.045));
#endif
  float sno=smoothstep(.74,.78,T.g+bryt*.12);
  st=mix(st,vec3(.93,.96,.99)*mix(1.,lj,.45),sno);
  c=mix(c,st,rk);}
 // stranden: en jämn sandkant som är olika bred, och en låg kant där gräset börjar
 float b=70.+56.*(noise(p*.0032+20.)-.5);
 float g=smoothstep(-b+px,-b-px,e2);
 if(e2>-b-60.){
  vec2 s=vec2(24.,0.);
  vec2 ut=vec2(sdf(p+s)-sdf(p-s),sdf(p+s.yx)-sdf(p-s.yx));ut/=max(length(ut),1.);
  float mot=dot(ut,SOLXY);                                    // 1 = slänten vetter mot solen, -1 = i skugga
  vec3 sa=mix(SAND1,SAND2,smoothstep(-26.,-8.,e2));
#if LAND!=3
  sa*=1.+mot*.07;
#endif
  sa*=1.-(1.-smoothstep(0.,30.,e2+b))*(.10+.20*max(0.,-mot));   // gräskantens skugga på sanden
  c*=1.+mot*.20*smoothstep(-b-46.,-b,e2)*(1.-rk);
  vec3 klippa=c*(1.+mot*.22*smoothstep(-60.,0.,e2))*mix(1.,.72,smoothstep(-22.,-4.,e2));
  c=mix(mix(sa,klippa,rk),c,g);}
 return skog(p,c);}
#endif
`.replace(/SKUGGA/g, ['0.', '.42', '.30', '.20', '.45'][nr]).replace(/RELIEF/g, ['0.', '1.9', '1.2', '0.', '2.1'][nr]);

window.LAND = { nr, GLSL };
})();
