// ================= MARKEN: gräs, skogsmark, myr, berg, snö och stränder i båtvyn =================
// Koden är en del av shadern i bat.js och använder dess hjälpfunktioner (sdf, ter, form, mark, ljuskarta). Träden, vassen och stenarna ligger ovanpå
// (kartnatur.js), och deras skuggor läses ur ljuskartan.
// Bilderna (natur/kartmark.py) går att lägga kant i kant. De läses i två storlekar och åt två håll, så att upprepningen inte syns.
// Båtvyn är långt utzoomad (ungefär 8 världsenheter per skärmpixel): det som är mindre än ett par pixlar blir bara brus, och bilderna suddas ut på håll
// av sig själva (mipmaps), så att inget flimrar när båten åker.
// Allt här är bara utseende. Krockar, vägar och sparade spel bryr sig bara om kartans bilder.
// I de andra världarna kommer färgerna ur varldar/<id>/natur.js (Vaxter.fargkod), och glider över i varandra mellan världens olika delar.
window.LAND = `
#ifdef VARLD
${window.Vaxter.fargkod}
#else
const vec3 GRAS1=vec3(.235,.285,.130),GRAS2=vec3(.375,.395,.195),TORRT=vec3(.50,.47,.265),SKOG=vec3(.155,.165,.085);
const vec3 SAND1=vec3(.70,.64,.52),SAND2=vec3(.60,.565,.50),STEN=vec3(.555,.54,.525),MYR1=vec3(.36,.315,.165),MYR2=vec3(.47,.40,.215),GOL=vec3(.125,.155,.155);
const vec3 MOSSA1=vec3(.30,.31,.16),MOSSA2=vec3(.40,.31,.25),SNO1=vec3(.53,.595,.69),SNO2=vec3(.66,.695,.745);const float SANDIG=0.,SNOGRANS=0.;
#endif
// e = avståndet till vattnet (negativt på land), F = form-bilden här, k = ljuskartan
vec3 landFarg(vec2 p,float e,vec3 F,vec4 k){
 #ifdef VARLD
 landMiljo();
 #endif
 // mitt under en krona syns marken inte: då räcker en mörk färg
 if(k.b>.70)return GRAS1*.62*sqrt(uSolF*(1.-k.g)*.45+uHimF*.5);
 vec3 F2=form(mat2(.36,.93,-.93,.36)*p*.000171),M=mark(p*.000488),M2=mark(mat2(.6,-.8,.8,.6)*p*.00131);
 float stor=F2.b,mell=F.b;
 vec3 T=ter(p+vec2(mell-.5,F2.b-.5)*230.);                       // gränserna mellan skog, berg och myr blir ojämna som i naturen
 float gr=mix(M.r,M2.r,.42);
 // gräset: grönt i svackorna, torrare på höjderna
 vec3 c=mix(GRAS1,GRAS2,smoothstep(.25,.75,stor*.55+gr*.45));c=mix(c,TORRT,smoothstep(.50,.82,stor*.6+mell*.4)*.55);
 c*=.62+.76*gr;
 #ifdef OKNEN
 float ok=smoothstep(.07,.16,T.g)*(1.-smoothstep(.24,.36,T.g));c=mix(c,mix(OKEN1,OKEN2,smoothstep(.3,.7,stor*.6+mell*.4))*(.70+.58*gr),ok);     // öknens sand
 #endif
 c=mix(c,SKOG*(.65+.7*gr),smoothstep(.10,.5,T.r)*.82);            // barr och mossa under träden
 // myren: gulbrun starr i stråk, med svarta gölar
 float my=smoothstep(.22,.55,T.b+(mell-.5)*.3);
 if(my>0.){
  vec3 mc=mix(MYR1,MYR2,smoothstep(.3,.7,M2.r*.5+stor*.5))*(.66+.68*gr);
  float go=smoothstep(.65,.72,F2.b*.45+mell*.55+(M.r-.5)*.10);mc=mix(mc*(1.-.25*smoothstep(.61,.67,F2.b*.45+mell*.55)),GOL,go);
  c=mix(c,mc,my);}
 // berget: slipade hällar som fångar solen, med mossa och ljung i svackorna. Högst upp ligger snö
 float rk=smoothstep(.20,.33,T.g+(mell-.5)*.22+(M.g-.5)*.12),lj=0.;
 if(rk>0.||e>-150.){
  vec2 sl=(F.rg-.5)*1.7+(F2.rg-.5)*1.5;lj=-dot(sl,uSolR);
  vec3 st=STEN*(.56+.62*mix(M.g,M2.g,.35))*mix(vec3(1.),vec3(1.05,.98,.92),smoothstep(.4,.7,stor));
  st=mix(st,mix(MOSSA1,MOSSA2,smoothstep(.45,.6,F2.b))*(.6+.8*gr),smoothstep(.52,.66,mell*.6+M2.r*.4)*.62*(1.-smoothstep(.62,.75,T.g)));
  float sn=smoothstep(.70,.79,T.g-SNOGRANS+(mell-.5)*.16+(M.g-.5)*.18);st=mix(st,mix(SNO1,SNO2,smoothstep(.3,.65,F2.b*.55+mell*.45)),sn);lj*=1.-.66*sn;
  c=mix(c,st,rk);lj*=rk;}
 // stranden: mest sten och grus, ibland en sandstrand i en vik. Gräset når ända ner där det är lugnt
 float sand=smoothstep(.50,.66,F2.b*.7+.3*noise2(p*.0011)+SANDIG*.5),b=mix(16.,58.+SANDIG*40.,sand)+(mell-.5)*46.+(M.r-.5)*30.;b=max(b,7.);
 float s=smoothstep(-b-9.,-b+7.,e);
 if(s>0.){
  vec3 g=mix(M.bbb,M2.bbb,.3)*mix(vec3(1.),vec3(1.04,1.,.94),M2.g),sa=mix(SAND2*(.30+1.08*g),SAND1*(.72+.42*g),sand);
  sa=mix(sa,c,rk*.88);                                              // klippstrand
  sa*=mix(.60,1.,smoothstep(-3.,-20.-14.*sand,e));                  // blött närmast vattnet
  c=mix(c,sa,s);}
 c*=1.-.22*smoothstep(-b-34.,-b-8.,e)*(1.-s)*(1.-rk);             // gräskanten ovanför stranden
 float sol=(1.-k.g)*(1.-k.a)*(.74+lj);
 return c*sqrt(max(uSolF*sol+uHimF*(1.-.62*k.b),0.));}
`;
