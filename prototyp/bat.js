// ================= BÅT v4: helskärm, realistiskt vatten (WebGL), kamera följer båten, stor världskarta =================
// Kort tryck = liten splash + båten åker dit. Håll inne = båten åker åt det hållet, och till punkten där man släpper.
(() => {
const gl0 = document.getElementById('batGL');
const cv = document.getElementById('batCanvas');
if (!cv || !gl0) return;
const ctx = cv.getContext('2d');
// Världskartan: img/karta.png (vit = vatten, svart = land), ritad av karta/rita_karta.py.
// 1 pixel i kartan = VE världsenheter. Kartan blir ett avståndsfält (avstånd till stranden, + i vatten, - på land).
const VE = 20;
const VARLD = window.VARLD, START = VARLD.data.start || { x: 700 * 10, y: 1560 * 10 };   // mitt i Hemsjön
const BARR = 40 * VE;        // barriären (bojlinjen) ute till havs ligger så här långt in från kartans kant
const BOJ_AVST = 520;        // avstånd mellan bojarna
const KANT = 150;            // båtens avstånd till stranden (växer med båten)
const SYN = 4923;            // zoom (875, sedan 25 %, 50 % och 3 gånger utzoomad, "mega utzoomad"): (bredd + höjd) / 2 delat med SYN, så att stående och liggande skärm får samma zoom
const VMAX0 = 190, SVANG = 2.6;   // VMAX0 = träekans fart, andra båtar är snabbare (se utrustning.js)
let VMAX = VMAX0, VBAS = VMAX0;   // VBAS = utan turbon (turbo.js), som gör att båten går 50 % fortare när den har åkt i 10 sekunder
const HALL_MS = 200, HALL_PX = 14;
const SPAR_N = 40, SPAR_DT = .08;   // kölvattnets minnespunkter

// Båten börjar där den låg när spelet stängdes (S.batPlats). Nya spel och gamla sparade spel utan plats börjar i Hemsjön.
const sparad = window.SPEL && window.SPEL.S.batPlats;
const bat = sparad ? { x: sparad.x, y: sparad.y, h: sparad.h, v: 0 } : { x: START.x, y: START.y, h: -Math.PI / 2, v: 0 };
const kam = { x: bat.x, y: bat.y };
let mal = null, hall = null;
let vag = null;   // kurvan båten åker längs till målet (se kurva i vag.js), vag.i och vag.pa: hur långt den kommit
let spar = [], sparT = 0, splash = [];
let S = 1, S0 = 1, W = 0, H = 0, DPR = 1, GDPR = 1, CY = 0, VK = 0;
const turboVy = () => window.TURBO ? window.TURBO.vy : 1;      // med turbo backar kameran en aning
let zoom = 1;   // kameran zoomar in mot båten när man fiskar, så att gubben, flötet och fisken syns

// ---------------- WebGL: vatten, strand och land ----------------
const VS = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
// Allt brus kommer ur bilder som går att lägga kant i kant, med mindre kopior för håll (mipmaps): en läsning i stället för tiotals, och inget flimmer.
// Marken ritas av koden i land.js, som läggs in här nedan (window.LAND). Träden, vassen och stenarna, och alla skuggor, ritas av kartnatur.js.
// Vraken i Korallhavet (varldar/vrak.js) ligger i vattnet: då blir färgerna, vågorna, ljusnätet och kölvattnet ovanför dem samma som på botten runt om. De har en bild med det
// som är under vattnet till vänster och det som sticker upp till höger. uVr = mitten och halva bredden och höjden (0 = syns inte), uVrA = riktningen och mitten på bilden, uVrB = halva
// bredden och höjden på bilden, och om den är vriden ett kvarts varv där. Finns inte i de andra världarna
const VRAK = VARLD.data.vrak && [`#ifdef VRAK
uniform vec4 uVr[3],uVrA[3],uVrB[3];uniform sampler2D uVrT;vec4 vrU,vrO;float vrG,vrS,vrK;
void vraket(vec2 p,vec2 n){vrU=vrO=vec4(0.);vrG=vrS=vrK=0.;
 for(int i=0;i<3;i++){vec4 q=uVr[i],a=uVrA[i],b=uVrB[i];if(q.z<=0.)continue;vec2 d=p-q.xy,s=uSkd*1.3;d=vec2(a.x*d.x+a.y*d.y,a.x*d.y-a.y*d.x);s=vec2(a.x*s.x+a.y*s.y,a.x*s.y-a.y*s.x);
  vrG=max(vrG,1.-smoothstep(.30,1.22,length(d/q.zw*vec2(.96,.74))+(noise(p*.0052)-.5)*.55+(noise(p*.017)-.5)*.16));      // de ligger på ett grund
  vec2 u=d/q.zw,v=(d+n*11.)/q.zw,w=(d-s)/q.zw;float e=smoothstep(1.,.97,max(abs(u.x),abs(u.y)));if(e<=0.)continue;if(b.z>.5){u=vec2(-u.y,u.x);v=vec2(-v.y,v.x);w=vec2(-w.y,w.x);}
  vrU=texture2D(uVrT,clamp(v,-1.,1.)*b.xy+a.zw);u=clamp(u,-1.,1.)*b.xy+a.zw+vec2(.5,0.);vrO=texture2D(uVrT,u);vrK=max(texture2D(uVrT,u,2.5).a,texture2D(uVrT,u,3.5).a);vrS=texture2D(uVrT,clamp(w,-1.,1.)*b.xy+a.zw+vec2(.5,0.),1.).a;vrU*=e;vrO*=e;vrK*=e;vrS*=e;}      // e: i bildens kant är det tomt, men där blir skärpan fel på grafikkortet
 vrO*=smoothstep(130.,270.,length(p-uBoat.xy));}      // det som sticker upp sjunker undan när båten åker över det
#endif
`, `
 #ifdef VRAK
 vraket(p,n.xy);V.g*=1.-.84*vrG;REV*=1.-.70*vrG;
 #endif`, `
 #ifdef VRAK
 if(vrU.a>0.){float s=1.-.35*sh,w1=noise((p+n.xy*14.)*.045+vec2(uT*.12,uT*.07))-noise((p+n.xy*14.)*.0617-vec2(uT*.09,-uT*.11)),cb=clamp(.018/uS,.02,.3),l=clamp(1.-abs(w1)/(cb*2.2),0.,1.);c=c*(1.-vrU.a*s)+(vrU.rgb*(.90+.22*sol)+vrU.a*vec3(.55,1.,.95)*l*l*.13*sol)*s;}      // och ljusnätet dansar över dem
 #endif`, `
 #ifdef VRAK
 if(vrK+vrS>0.){c*=1.-.42*vrS*sol*(1.-vrO.a);float sk=smoothstep(.02,.30,vrK)*(1.-smoothstep(.45,.95,vrK))*(1.-vrO.a);c=mix(c,vec3(.95,.98,.98)*(.72+.28*sol),clamp(sk*smoothstep(.42,.75,noise(p*.05+vec2(uT*.30,-uT*.22))*.6+noise(p*.11-uT*.25)*.4),0.,1.)*.50);c=c*(1.-vrO.a)+vrO.rgb*(.66+.44*sol);}      // skuggan på vattnet, skummet runt det som sticker upp, och själva vraket
 #endif`] || '';
// Hur vågorna böjs av är likadant hela tiden på varje ställe. Därför räknas det ut en gång för vattnet runt båten och sparas i en liten bild (VARP_F, varpBild), som räcker tills båten har åkt en bit.
// Kan telefonen inte rita i en sådan bild räknas det ut i varje pixel i stället. Det ser likadant ut
const VARP = `vec2 varp(vec2 p){return vec2(noise(p*.0016+4.),noise(p*.0016+9.))*260.+vec2(noise(p.yx*.0034+5.),noise(p.yx*.0034+17.))*140.+noise(p*.0071+3.)*vec2(60.,-60.);}`;
const VARP_F = `precision highp float;uniform highp sampler2D uN;uniform vec4 uM;
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);vec4 h=texture2D(uN,(i+.5)/256.);return mix(mix(h.x,h.y,u.x),mix(h.z,h.w,u.x),u.y);}
${VARP}
void main(){gl_FragColor=vec4(varp(uM.xy+gl_FragCoord.xy*uM.z),0.,1.);}`;
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#define NOGA highp
#else
precision mediump float;
#define NOGA mediump
#endif
${window.Vaxter.natur ? '#define VARLD' : ''}
uniform vec2 uRes,uCtr,uCam,uKS;uniform float uS,uT,uTrN,uNatt;uniform vec3 uTon,uLyft,uGlans;uniform vec4 uTr[${SPAR_N}];uniform vec4 uTrB,uBoat;uniform sampler2D uN,uTer,uVat,uNy,uMark,uForm;uniform NOGA sampler2D uD;
${window.KartNatur.LJUSKOD}
// avstånd till stranden (världsenheter), lagrat i två kanaler (16 bitar, se laddaAvstand). Många telefoner läser texturer med
// låg noggrannhet om man inte ber om mer (NOGA), och då blir strandlinjen taggig
float sdf(vec2 p){vec4 t=texture2D(uD,p/uKS);return (t.r*65280.+t.g*255.-32896.)*.5;}
vec3 form(vec2 p){return texture2D(uForm,p).rgb;}
vec3 mark(vec2 p){return texture2D(uMark,p).rgb;}
float noise2(vec2 p){return texture2D(uForm,p*.09).b;}
// terräng (karta/rita_karta.py): uTer = skog, berg (0,5 häll, 1 snö), myr; uVat = vass, djup, salt
vec3 ter(vec2 p){return texture2D(uTer,p/uKS).rgb;}
vec3 vat(vec2 p){return texture2D(uVat,p/uKS).rgb;}
// varje område har en egen vattennyans (img/nyans.png), så att man ser var man är
vec3 nyans(vec2 p){return texture2D(uNy,p/uKS).rgb;}
${window.LAND}
// kölvattnet räknas bara nära båtens spår (uTrB = rutan runt spåret)
float wake(vec2 p){float w=0.;
 for(int i=0;i<${SPAR_N};i++){if(float(i)>=uTrN)break;vec4 q=uTr[i];if(q.w<=0.)continue;
  vec2 d=p-q.xy;float r=length(d);float R=q.z*60.+12.;if(r>R+30.)continue;
  w+=sin((r-R)*.24)*exp(-q.z*1.0)*q.w*smoothstep(R+30.,R-10.,r)*smoothstep(0.,R*.6,r)*1.4;}
 return w;}
float foam(vec2 p,bool iSpar){float f=0.;
 if(iSpar)for(int i=0;i<${SPAR_N};i++){if(float(i)>=uTrN)break;vec4 q=uTr[i];if(q.w<=0.)continue;
  float wd=6.+q.z*10.;vec2 d=p-q.xy;f+=exp(-dot(d,d)/(wd*wd))*max(0.,1.-q.z/2.4)*q.w*.5;}
 vec2 d=p-uBoat.xy;
 if(uBoat.w>0.&&dot(d,d)<36100.){float c=cos(uBoat.z),s=sin(uBoat.z);vec2 l=vec2(c*d.x+s*d.y,-s*d.x+c*d.y);
  float e=length((l-vec2(6.,0.))/vec2(135.,56.));
  f+=smoothstep(1.3,1.,e)*uBoat.w*(.7+smoothstep(38.,112.,l.x)*1.2);}
 return f;}
// slumpbrus och hur det lutar: xy = lutningen, z = värdet. uN: varje pixel har sitt eget slumptal och grannarnas (höger, under, snett under), så att en
// läsning räcker. Lutningen räknas ut direkt i stället för med två läsningar till
vec3 brusL(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f),du=6.*f*(1.-f);vec4 h=texture2D(uN,(i+.5)/256.);
 return vec3(du*vec2(mix(h.y-h.x,h.w-h.z,u.y),mix(h.z-h.x,h.w-h.y,u.x)),mix(mix(h.x,h.y,u.x),mix(h.z,h.w,u.x),u.y));}
float noise(vec2 p){return brusL(p).z;}
// brus med f rutor per världsenhet, som tonas ut mot sitt medelvärde när rutorna blir mindre än ett par pixlar (annars flimmer)
float brusLangt(vec2 p,float f,float t){return mix(noise(p*f+t),.5,smoothstep(.25,1.1,f/uS));}
#ifdef VARP
uniform NOGA sampler2D uVarp;uniform vec4 uVarpM;
#else
${VARP}
#endif
// vågorna: hur vattenytan lutar. Dyningar åt tre håll, krusningar och kölvattnet. v = vinden här, i byar och lugna stråk
vec2 vagor(vec2 p,float v,bool iSpar){
 float t=uT,a=.25+1.35*v,lod=clamp(uS*1.4-.15,0.,1.);      // små vågor tonas bort när man zoomar ut (annars flimmer)
 // en mjuk förvrängning av vågornas riktning, annars blir de ett jämnt rutmönster som syns när man zoomar ut
 #ifdef VARP
 vec2 q=p+texture2D(uVarp,(p-uVarpM.xy)*uVarpM.zw).xy,g;
 #else
 vec2 q=p+varp(p),g;
 #endif
 vec2 A=vec2(.8,.6),B=vec2(-.55,.83),C=vec2(.96,-.28),D=vec2(.2,.98);
 g=A*cos(dot(q,A)*.035+t)*.042*a+B*cos(dot(q,B)*.052+t*1.35)*.0416*a+C*cos(dot(q,C)*.083+t*1.8)*.0415*a;
 float s=(2.2+1.8*v)*.44,f=.018;vec2 x=p*f+vec2(t*.04,t*.025),n=vec2(0.);
 // fyra lager brus, vridna mot varandra. Det finaste hoppas över när det är mindre än ett par pixlar
 mat2 M=mat2(1.6,1.2,-1.2,1.6),R=mat2(1.);
 for(int i=0;i<4;i++){float syns=1.-smoothstep(.30,.95,f/uS);if(syns<=0.)break;n+=s*.018*syns*(brusL(x).xy*R);x=M*x;R=M*R;f*=2.;s*=.36;}
 g+=n;
 if(lod>0.)g+=D*cos(dot(q,D)*.13+t*2.4)*.0364*lod*a+brusL(p*.07+vec2(-t*.25,t*.16)).xy*.0245*lod;
 if(iSpar){float e=max(1.5,.8/uS),h=wake(p);g+=vec2(wake(p+vec2(e,0.))-h,wake(p+vec2(0.,e))-h)/e;}
 return g;}
${VRAK && VRAK[0]}// vattnet: vågor och byar som rör sig, himlen och solen som speglas, och botten med solens ljusnät där det är grunt. e = avståndet till land
vec3 vattenFarg(vec2 p,float e,vec3 F,vec4 k){
 vec3 V=vat(p),v=normalize(vec3((uCam-p)*uS,1250.)),sun=vec3(-.421,-.521,.742);     // blicken räknas i skärmpixlar, så att glittret ser likadant ut vid alla zoomnivåer
 bool iSpar=uTrN>0.&&p.x>uTrB.x&&p.y>uTrB.y&&p.x<uTrB.z&&p.y<uTrB.w;
 float vind=smoothstep(.36,.64,form(p*.0001+vec2(uT*.0011,uT*.00064)).b),sol=(1.-k.g*.85)*(1.-k.a);
 vec3 n=normalize(vec3(-vagor(p,vind,iSpar)*4.2*mix(.3,1.,smoothstep(0.,140.,e))*(1.+V.b*.5),1.));
 #ifdef VARLD
 vattenMiljo();float sikt=.06+.44*gKlar;                                                         // hur djupt man ser ner i vattnet, och bottens färg, är olika i de andra världarna
 #else
 const vec3 GRUNT=vec3(.17,.30,.24),BOTTEN=vec3(.80,.72,.52),GENOM=vec3(.62,.86,.84),DY=vec3(.30,.24,.12);const float sikt=.28;
 #endif${VRAK && VRAK[1]}
 vec3 djup=nyans(p),grunt=djup*1.25+GRUNT,c=mix(grunt,djup,pow(clamp(V.g*1.25,0.,1.),.65));
 float sh=smoothstep(0.,sikt,V.g);
 if(sh<1.){                                                                                    // botten syns bara på grunt vatten
  vec2 rp=p+n.xy*14.;float c1=noise(rp*.045+vec2(uT*.12,uT*.07)),c2=noise(rp*.0617-vec2(uT*.09,-uT*.11));
  // ljusnätet på botten: medelvärdet av pow(1.-abs(c1-c2),12.) över en pixel, så att de tunna strecken inte flimrar på håll
  float cb=clamp(.018/uS,.02,.3);vec2 c3=c1-c2+vec2(cb,-cb),c4=1.-min(abs(c3),1.),c5=c4*c4;c5*=c5;c4*=c5*c5*c5;c3=sign(c3)*(1.-c4);
  vec3 bo=BOTTEN*(.60+.75*mix(mark(rp*.000488),mark(mat2(.6,-.8,.8,.6)*rp*.00131),.35).b)+(c3.x-c3.y)/(26.*cb)*.45*sol;
  bo=mix(bo,DY,ter(p).b*.75);bo=mix(bo,bo*grunt*1.7,.4);
  #ifdef VARLD
  if(REV>0.){                                                                                  // korallrevet, eller sjögräset: fläckar på botten, som tunnas ut mot stranden och ner i djupet
   vec3 r1=form(p*.00062+.3),r2=form(mat2(.8,.6,-.6,.8)*p*.0021);float rv=r1.b*.62+r2.b*.38+(mark(rp*.0011).g-.5)*.30;
   float re=smoothstep(.63-.22*REV,.72-.22*REV,rv)*smoothstep(26.,90.,e)*(.35+.60*REV),kn=mark(rp*.0021+.2).b;vec3 kf=mix(KORALL1,KORALL2,smoothstep(.44,.58,r2.r*.6+r1.g*.4+(kn-.5)*.2))*(.45+1.1*kn);
   bo=mix(bo*(1.-.25*smoothstep(.12,.0,abs(rv-.645+.22*REV))*REV),kf*(.72+.28*sol),re);}
  #endif
  c=mix(bo*GENOM,c,sh);}${VRAK && VRAK[2]}
 c*=(.62+.55*max(dot(n,sun),0.))*(.9+.22*F.b+.08*(vind-.5))*(1.-.30*smoothstep(.06,.4,V.r));      // mörkare mellan vassens strån
 vec3 r=reflect(-v,n),sky=mix(vec3(.86,.93,.98),vec3(.36,.60,.90),clamp(r.z*1.3-.2,0.,1.));
 sky=mix(sky,vec3(1.),smoothstep(.5,.75,form(r.xy/max(r.z,.2)*.15+uT*.0006).b)*.55);
 c=mix(c,sky,clamp((.03+.97*pow(1.-max(dot(n,v),0.),5.))*2.2+.05,0.,.85))*(.66+.34*sol);
 float s=max(dot(r,sun),0.);c+=uGlans*sol*(pow(s,600.)*1.6*(.2+1.1*vind)+pow(s,50.)*.16);
 float w=foam(p,iSpar);
 if(w>0.){w*=smoothstep(.15,.75,w*.6+(noise(p*.07+vec2(uT*.3,0.))*.5+noise(p*.16)*.25+.12)*.8);c=mix(c,vec3(.94,.97,1.)*(.72+.28*sol),clamp(w,0.,1.)*.9);}
 // små vågor som slår in mot stranden
 if(e<40.){float b=smoothstep(16.,0.,e)*(.40+.6*brusLangt(p,.11,uT*.35))+smoothstep(40.,24.,e)*smoothstep(10.,24.,e)*.35*brusLangt(p,.2,-uT*.3);
  c=mix(c,vec3(.95,.97,.97)*(.72+.28*sol),clamp(b,0.,1.)*.70);}${VRAK && VRAK[3]}
 return c;}
// vattnets ton: tiden på dygnet som för marken (slut i kartnatur.js), men med klarare färger
vec3 vattenTon(vec3 c,vec2 nb,vec2 q){
 c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.09+.18*uNatt)*(uTon+uNatt*vec3(.30,.29,.20)*exp(-dot(nb,nb)/140000.))+uLyft;
 return c*(.94-.33*dot(q,q));}
void main(){
 vec2 fc=gl_FragCoord.xy,r=vec2(fc.x-uCtr.x,uCtr.y-fc.y)/uS,p=uCam+r,q=fc/uRes-.5,nb=p-uBoat.xy;
 vec3 F=form(p*.000488);vec4 k=ljuskarta(r);
 #ifdef VARLD
 miljo(p+(F.rg-.5)*900.);
 #endif
 // strandlinjen är ojämn i naturen: uddar och små vikar på någon meter (bara i bilden, inte i krockarna). Vågorna sköljer upp och ner över den
 float e=sdf(p);
 if(abs(e)<170.)e+=(F.b-.5)*34.+(form(p*.0021).b-.5)*20.+(noise(p*.02+vec2(uT*.35,0.))-.5)*6.+(noise(p*.03+uT*.08)-.5)*7.;
 // på den smala remsan (ungefär en pixel) där land och vatten möts räknas båda och blandas, annars hackar kanten när båten åker
 float land=clamp(.5-e*uS*.7,0.,1.);vec3 c=vec3(0.);
 if(land<1.)c=vattenTon(vattenFarg(p,e,F,k),nb,q);
 if(land>0.)c=mix(c,slut(landFarg(p,e,F,k),nb,q),land);
 gl_FragColor=vec4(c,1.);
}`;
const gl = gl0.getContext('webgl', { antialias: false, alpha: false, depth: true, stencil: false, powerPreference: 'high-performance' });
// bilden med vågornas böjning: [x, y] per punkt, en punkt per VP världsenheter. Den följer inte med båten utan ligger kvar på kartan, och ritas om när båten närmar sig kanten
const VP = 20, VP_KANT = 240; let varp = null;
function startaVarp(sh) {
  varp = null; const e = gl.getExtension('OES_texture_half_float'); if (!e || !gl.getExtension('OES_texture_half_float_linear') || !(gl.getExtension('EXT_color_buffer_half_float') || gl.getExtension('EXT_color_buffer_float')) || gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) < 16) return false;
  const h = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT), pr = gl.createProgram(), t = gl.createTexture(), fb = gl.createFramebuffer(); if (!h || h.precision < 23) return false;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, VARP_F)); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
  gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 8, 8, 0, gl.RGBA, e.HALF_FLOAT_OES, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); const gar = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); if (!gar) { gl.deleteFramebuffer(fb); gl.deleteTexture(t); return false; }
  varp = { pr, t, fb, typ: e.HALF_FLOAT_OES, w: 8, h: 8, x: 0, y: 0, tom: true, uM: gl.getUniformLocation(pr, 'uM'), uN: gl.getUniformLocation(pr, 'uN') }; return true;
}
function varpBild(v) {
  const hx = v.w / 2 / v.s, hy = v.h / 2 / v.s, mx = v.cam[0] + (v.w / 2 - v.ctr[0]) / v.s, my = v.cam[1] - (v.h / 2 - v.ctr[1]) / v.s, P = varp;
  if (P.tom || mx - hx < P.x + VP || my - hy < P.y + VP || mx + hx > P.x + (P.w - 1) * VP || my + hy > P.y + (P.h - 1) * VP) {
    const w = Math.ceil((hx * 2 + VP_KANT * 2) / VP / 16) * 16, h = Math.ceil((hy * 2 + VP_KANT * 2) / VP / 16) * 16; gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D, P.t);
    if (P.w !== w || P.h !== h) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, P.typ, null); P.w = w; P.h = h; }
    P.x = Math.floor((mx - w * VP / 2) / VP) * VP; P.y = Math.floor((my - h * VP / 2) / VP) * VP; P.tom = false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, P.fb); gl.viewport(0, 0, w, h); gl.useProgram(P.pr); gl.uniform1i(P.uN, 0); gl.uniform4f(P.uM, P.x, P.y, VP, 0); gl.bindBuffer(gl.ARRAY_BUFFER, hela.buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
}
let prog = null, U = {}, hela = null;      // hela = triangeln som täcker skärmen: { buf, a }
const KARTBILD = {};          // bilderna till shadern, sparas så att de kan läggas in igen om telefonen kastar ut grafikminnet
function startaGL() {
  prog = null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const v = sh(gl.VERTEX_SHADER, VS), fr = sh(gl.FRAGMENT_SHADER, (VRAK && gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) > 8 ? '#define VRAK\n' : '') + (startaVarp(sh) ? '#define VARP\n' : '') + FS), pr = gl.createProgram();
  gl.attachShader(pr, v); gl.attachShader(pr, fr);
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.error(gl.getShaderInfoLog(v), gl.getShaderInfoLog(fr), gl.getProgramInfoLog(pr)); return; }
  prog = pr; gl.useProgram(prog);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); hela = { buf: b, a };
  if (window.Kuster) window.Kuster.glom();
  if (window.TURBO) window.TURBO.glom();
  for (const n of ['uRes', 'uCtr', 'uCam', 'uKS', 'uS', 'uT', 'uTr', 'uTrN', 'uTrB', 'uBoat', 'uNatt', 'uTon', 'uLyft', 'uGlans', 'uD', 'uTer', 'uVat', 'uNy', 'uMark', 'uForm', 'uSk', 'uSkM', 'uSkd', 'uSolR', 'uSolF', 'uHimF', 'uMiljo', 'uVarp', 'uVarpM', ...VRAK ? ['uVr', 'uVrA', 'uVrB', 'uVrT'] : []]) U[n] = gl.getUniformLocation(prog, n);
  window.KartNatur.starta(gl); gl.useProgram(prog); gl.uniform1i(U.uMark, 7); gl.uniform1i(U.uForm, 8);
  // 256×256 slumptal till bruset (upprepas, interpoleras i shadern för full precision)
  const N = 256, M = N - 1, r = new Uint8Array(N * N);
  let sd = 12345; for (let i = 0; i < N * N * 4; i++) { sd = (sd * 1103515245 + 12345) >>> 0; if (!(i & 3)) r[i >> 2] = sd >>> 24; }
  const tal = (x, y) => r[(y & M) * N + (x & M)];
  const slumpTex = (enhet, uni, w, data) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + enhet); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, w === N ? gl.REPEAT : gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  };
  // de två slumptexturerna används av kustområdena och guld- och diamantplatserna (kustfarg.js)
  // uN: slumptalet i rutan och i de tre grannrutorna
  const brus = new Uint8Array(N * N * 4);
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++) { brus[i++] = tal(x, y); brus[i++] = tal(x + 1, y); brus[i++] = tal(x, y + 1); brus[i++] = tal(x + 1, y + 1); }
  slumpTex(0, 'uN', N, brus);
  // uC: slumptal nr 1-20 för varje ruta, fyra per pixel, 8 block bredvid varandra
  const rutor = new Uint8Array(N * 8 * N * 4);
  for (let y = 0; y < N; y++) for (let k = 0; k < 20; k++) for (let x = 0; x < N; x++) rutor[(y * N * 8 + (k >> 2) * N + x) * 4 + (k & 3)] = tal(x * 7 + (k + 1) * 31, y * 7 + (k + 1) * 17);
  slumpTex(5, 'uC', N * 8, rutor);
  // terräng och vatten (karta/rita_karta.py), texturenhet 2, 3 och 4. Svart tills bilderna laddats.
  const bildTex = (enhet, uni, src) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + enhet); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1i(U[uni], enhet);
    const ny = !KARTBILD[src], im = KARTBILD[src] || (KARTBILD[src] = new Image());
    const lagg = () => { gl.activeTexture(gl.TEXTURE0 + enhet); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); };
    if (im.complete && im.naturalWidth) lagg(); else im.addEventListener('load', lagg);
    if (ny) im.src = src;
  };
  bildTex(2, 'uTer', VARLD.bild('terrang.png')); bildTex(3, 'uVat', VARLD.bild('vatten.png')); bildTex(4, 'uNy', VARLD.bild('nyans.png'));
  if (window.Vaxter.natur) {                       // texturenhet 6: vilken miljö det är var, och hur klart vattnet är (vaxter.js)
    const t = gl.createTexture(), lagg = (px, w, h) => { if (gl.isContextLost()) return; gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); };
    lagg(new Uint8Array([0, 0, 0, 128]), 1, 1); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1i(U.uMiljo, 6); window.Vaxter.bild(lagg);
  }
  laddaAvstand();
}
// Kartans pixlar ger en kantig strandlinje. Bilden (inte krockarna) får därför ett utjämnat avståndsfält: två svep med
// medelvärdet av 5 pixlar åt varje håll.
function mjuktAvstand() {
  let a = D, b = new Float32Array(D.length);
  for (let n = 0; n < 4; n++) {                    // vågrätt, lodrätt, vågrätt, lodrätt
    const lod = n & 1, st = lod ? KW : 1, langd = lod ? KH : KW, rader = lod ? KW : KH, rad = lod ? 1 : KW;
    for (let r = 0; r < rader; r++) {
      const o = r * rad;
      for (let i = 0, p = o; i < langd; i++, p += st)
        b[p] = i < 2 || i > langd - 3 ? a[p] : (a[p - 2 * st] + a[p - st] + a[p] + a[p + st] + a[p + 2 * st]) / 5;
    }
    const t = a === D ? new Float32Array(D.length) : a; a = b; b = t;
  }
  return a;
}
// avståndsfältet som textur (16 bitar i två kanaler). Själva strandlinjen (0) ligger mitt i ett steg av den grova kanalen (+128),
// så att bara den fina kanalen ändras där. Då blir linjen jämn även på telefoner som läser texturen med låg noggrannhet
function laddaAvstand() {
  if (!prog || !D) return;
  const tex = new Uint8Array(D.length * 4), F = mjuktAvstand();
  for (let i = 0, j = 0; i < D.length; i++, j += 4) {
    const k = Math.max(0, Math.min(65535, Math.round(F[i] * 2) + 32896));
    tex[j] = k >> 8; tex[j + 1] = k & 255; tex[j + 3] = 255;
  }
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, KW, KH, 0, gl.RGBA, gl.UNSIGNED_BYTE, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.uniform1i(U.uD, 1); gl.uniform2f(U.uKS, KW * VE, KH * VE);
}

// ---------------- världskartan: avståndsfält ----------------
let KW = 0, KH = 0, D = null;      // D[i] = avstånd till stranden i världsenheter
function edt1(f, n, d, v, z) {     // Felzenszwalb: 1D kvadratiskt avståndsfält
  let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
    k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
  }
  k = 0;
  for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
}
function edt(mal) {                // avstånd (i pixlar, i kvadrat) till närmaste pixel där mal = 1
  const f = new Float64Array(KW), d = new Float64Array(KW), v = new Int32Array(KW), z = new Float64Array(KW + 1);
  const LANGT = 1e6, g = new Float32Array(KW * KH);
  // lodrätt: avståndet till närmaste mal i samma kolumn, två svep rad för rad (snällt mot minnet)
  for (let x = 0; x < KW; x++) g[x] = mal[x] ? 0 : LANGT;
  for (let i = KW; i < g.length; i++) g[i] = mal[i] ? 0 : g[i - KW] + 1;
  for (let i = g.length - KW - 1; i >= 0; i--) { const n = g[i + KW] + 1; if (n < g[i]) g[i] = n; }
  // vågrätt: rad för rad
  for (let y = 0; y < KH; y++) {
    const r = y * KW;
    for (let x = 0; x < KW; x++) { const a = g[r + x]; f[x] = a >= LANGT ? 1e20 : a * a; }
    edt1(f, KW, d, v, z);
    for (let x = 0; x < KW; x++) g[r + x] = d[x];
  }
  return g;
}
const KARTA = new Image();
KARTA.onload = () => {
  KW = KARTA.naturalWidth; KH = KARTA.naturalHeight;
  const c = document.createElement('canvas'); c.width = KW; c.height = KH;
  const cx = c.getContext('2d'); cx.drawImage(KARTA, 0, 0);
  const px = cx.getImageData(0, 0, KW, KH).data;
  const vatten = new Uint8Array(KW * KH), land = new Uint8Array(KW * KH);
  for (let i = 0; i < vatten.length; i++) { vatten[i] = px[i * 4] > 127 ? 1 : 0; land[i] = 1 - vatten[i]; }
  const tillLand = edt(land), tillVatten = edt(vatten);
  D = new Float32Array(KW * KH);
  for (let i = 0; i < D.length; i++) D[i] = vatten[i] ? (Math.sqrt(tillLand[i]) - .5) * VE : -(Math.sqrt(tillVatten[i]) - .5) * VE;
  laddaAvstand();
  bojar = [];
  const x0 = BARR, y0 = BARR, x1 = KW * VE - BARR, y1 = KH * VE - BARR;
  const kant = [[x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]];
  for (const [ax, ay, bx, by] of kant) {
    const n = Math.round(Math.hypot(bx - ax, by - ay) / BOJ_AVST);
    for (let i = 0; i < n; i++) { const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n; if (strand(x, y) > 60) bojar.push({ x, y, f: bojar.length }); }
  }
};
let bojar = [];
if (gl) {
  startaGL();
  // enklare telefoner kan kasta ut grafikminnet när man byter app: bygg upp allt igen i stället för att vattnet blir svart
  gl0.addEventListener('webglcontextlost', e => { e.preventDefault(); prog = null; });
  gl0.addEventListener('webglcontextrestored', startaGL);
}
KARTA.src = VARLD.bild('karta.png');
// avstånd till stranden i (x, y), interpolerat
function strand(x, y) {
  if (!D) return 1e4;
  const gx = Math.max(0, Math.min(KW - 1.001, x / VE - .5)), gy = Math.max(0, Math.min(KH - 1.001, y / VE - .5));
  const ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, i = iy * KW + ix;
  return (D[i] * (1 - fx) + D[i + 1] * fx) * (1 - fy) + (D[i + KW] * (1 - fx) + D[i + KW + 1] * fx) * fy;
}
// fritt avstånd för båten: stranden eller barriären ute till havs, det som är närmast
// window.batHinder(x, y) (omraden.js): avstånd till närmaste låsta spärr (bom/bojlinje) i åarna, så att båten stannar där
const fritt = (x, y) => Math.min(strand(x, y), x - BARR, KW * VE - BARR - x, y - BARR, KH * VE - BARR - y, window.batHinder ? window.batHinder(x, y) : 1e9);
function lutning(x, y) {
  const h = VE, gx = fritt(x + h, y) - fritt(x - h, y), gy = fritt(x, y + h) - fritt(x, y - h), l = Math.hypot(gx, gy) || 1;
  return [gx / l, gy / l];
}
// skjut ut en punkt så att den ligger minst m från land/barriär
function utOm(x, y, m) {
  for (let i = 0; i < 80; i++) { const f = fritt(x, y); if (f >= m) break; const [gx, gy] = lutning(x, y); const s = Math.min(m - f + 2, 400); x += gx * s; y += gy * s; }
  return { x, y };
}
const trData = new Float32Array(SPAR_N * 4);
function ritaVatten(t, del) {      // del = bara en del av kartan, för att mäta den (delprov)
  if (!prog) return;
  const N = window.DYGN, m = N ? N.morker : 0, r = N ? N.skymning * (1 - m) : 0, X = window.KartNatur;
  const v = { w: gl0.width, h: gl0.height, ctr: [W / 2 * GDPR, (H - CY) * GDPR], cam: [kam.x, kam.y], s: S * GDPR, t, natt: m, ton: N ? N.ton : [1, 1, 1], lyft: N ? N.lyft : [0, 0, 0], bat: [bat.x, bat.y] };
  X.ljus(v);                                                       // solen och alla skuggor (kartnatur.js)
  if (varp) varpBild(v);
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, hela.buf); gl.enableVertexAttribArray(hela.a); gl.vertexAttribPointer(hela.a, 2, gl.FLOAT, false, 0, 0); X.satt(U, v);
  const q = del && del.halv ? .5 : 1; gl.viewport(0, 0, gl0.width * q, gl0.height * q);
  gl.uniform2f(U.uRes, v.w, v.h);
  if (varp) { gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D, varp.t); gl.uniform1i(U.uVarp, 14); gl.uniform4f(U.uVarpM, varp.x, varp.y, 1 / (varp.w * VP), 1 / (varp.h * VP)); }
  gl.uniform2fv(U.uCtr, v.ctr);
  gl.uniform2f(U.uCam, kam.x, kam.y);
  gl.uniform1f(U.uS, S * GDPR);
  gl.uniform1f(U.uT, t % 1000);
  // ljuset följer tiden på dygnet: solens glitter blir rött när den går ner, och på natten är det månen som glittrar
  gl.uniform1f(U.uNatt, m); gl.uniform3fv(U.uTon, v.ton); gl.uniform3fv(U.uLyft, v.lyft);
  gl.uniform3f(U.uGlans, 1 + .25 * r + .7 * m, .96 - .2 * r + .75 * m, .86 - .4 * r + .7 * m);
  // kölvattnet: punkterna och rutan runt dem (en ring når högst 234 enheter ut)
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, i = 0;
  for (const q of spar) {
    trData[i++] = q.x; trData[i++] = q.y; trData[i++] = t - q.t0; trData[i++] = q.s;
    x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y);
  }
  gl.uniform1f(U.uTrN, spar.length);
  if (i) { gl.uniform4fv(U.uTr, trData); gl.uniform4f(U.uTrB, x0 - 250, y0 - 250, x1 + 250, y1 + 250); }
  gl.uniform4f(U.uBoat, bat.x, bat.y, bat.h, Math.min(1, bat.v / VBAS));
  if (U.uVr) for (const m of window.MARKEN || []) if (m.vatten) m.vatten(gl, U, v);      // vraken
  if (!del || del.vatten) gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (del && !del.trad) return;
  if (del && del.trad !== 2) return X.rita(v, del.utan);
  // kustområdena och guld- och diamantplatserna läggs ovanpå vattnet med egna små program (kuster.js, kustfarg.js), och vassen och träden ovanpå dem
  if (window.Kuster && D) window.Kuster.ritaVatten(gl, { ...v, res: [v.w, v.h], varld: [KW * VE, KH * VE] });
  if (D) for (const m of window.MARKEN || []) if (m.mark) m.mark(gl, v, [KW * VE, KH * VE]);      // det i MARKEN som ligger på marken under träden (vulkanen, varldar/vrak.js)
  if (D && window.TURBO) window.TURBO.ritaVatten(gl, v);      // skummet när båten har turbo (turbo.js)
  if (!del) X.rita(v);
}

// ---------------- båten: färdigrenderad bild, träekan (se bat/rita_varianter.py A) ----------------
// Bilden är 510 x 200 cm, fören åt höger; båtens mitt ligger 272 cm från vänsterkanten.
// bat-ror.png är samma båt utan åror i båten (då har gubben årorna i händerna).
const bild = src => { const i = new Image(); i.src = src; return i; };
const BAT_L = 300;                   // träekans längd i världsenheter (50 % större sedan 2026-12-21, var 200)
const CM = BAT_L / 510;              // världsenheter per cm
// båten spelaren använder (köps i Butik-fliken, se utrustning.js); bilderna laddas första gången de behövs
const BATBILDER = {};
const batBild = src => src && (BATBILDER[src] || (BATBILDER[src] = bild(src)));
const TRAEKA = { id: 'traeka', fart: 1, motor: false, bild: 'img/bat.png', ror: 'img/bat-ror.png', lang: 510, mitt: 272 };
const batNu = () => (window.utrustning && window.utrustning.bat()) || TRAEKA;
// bilden av en båt: med spelarens eget utseende om den har ett (stil = { bild, ror } från batstil.js), annars båtens vanliga
const batIm = (b, stil, ror) => ror && b.ror ? stil && stil.ror || batBild(b.ror) : stil && stil.bild || batBild(b.bild);
const minStil = () => window.BATSTIL ? window.BATSTIL.min() : null;

// ---------------- gubben (se gubbe/rita_gubbe.py, variant C) ----------------
// Varje bild: [bredd, höjd, mittpunkt x, mittpunkt y] i cm. Gubben tittar åt höger (+x) i bilderna.
const GUBBE = {
  sitter: [120, 90, 45, 45], ror0: [160, 350, 80, 175], ror: [135, 350, 60, 175], ror2: [135, 350, 60, 175],
  siktar: [230, 145, 170, 50], kastar: [280, 110, 45, 50], vantar: [285, 120, 45, 50], drillar: [270, 170, 50, 50],
  'fangst-utan-fisk': [115, 100, 45, 50], 'fangst-hander': [115, 100, 45, 50],
};
// i de andra världarna har den första båten en paddel, och gubben sitter vänd framåt (rita_gubbe.py C paddla0|paddla|paddla2)
if (window.VARLD && !window.VARLD.hemma) Object.assign(GUBBE, { paddla0: [150, 170, 50, 60], paddla: [150, 170, 50, 60], paddla2: [150, 170, 50, 60] });
const GBILD = {};
for (const k in GUBBE) GBILD[k] = bild('img/gubbe/' + k + '.webp');
// spöet är en egen bild som ligger mellan gubben och hans händer (<läge>-over.webp), så att det syns vilket spö man har. Bilderna tas av
// samma modell som i 3D-vyn (spon/bilder.cjs) och laddas när de behövs. Andra spelares spön vet vi inte, de får ett vanligt haspelspö.
const HANDER = {}, SPOBILD = {}, MED_SPO = ['siktar', 'kastar', 'vantar', 'drillar'];
for (const k of MED_SPO) HANDER[k] = bild('img/gubbe/' + k + '-over.webp');
const spoBild = (id, k) => SPOBILD[id + k] || (SPOBILD[id + k] = bild(VARLD.bild('gubbe/spo/' + id + '-' + k + '.webp')));
const mittSpo = () => window.utrustning ? window.utrustning.spo().id : 'bambu';
const spoBilder = () => MED_SPO.map(k => spoBild(mittSpo(), k));
spoBilder(); if (window.utrustning) window.utrustning.vidAndring(spoBilder);      // laddas direkt, så att de finns när man kastar
const finns = im => im.complete && im.naturalWidth;
// gubben med spö och händer i en enda bild, till 3D-vyns dyk (pov3d.js). null = inte laddad än
let ihopsatt = {};
function gubbBild(k) {
  const g = GBILD[k]; if (!finns(g)) return null; if (!HANDER[k]) return g;
  const id = mittSpo(), s = spoBild(id, k), o = HANDER[k]; if (!finns(s) || !finns(o)) return null;
  if (ihopsatt[k] && ihopsatt[k].id === id) return ihopsatt[k].c;
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = s.naturalWidth; c.height = s.naturalHeight; x.imageSmoothingQuality = 'high';
  for (const im of [g, s, o]) x.drawImage(im, 0, 0, c.width, c.height);
  ihopsatt[k] = { id, c }; return c;
}
const STAR = { siktar: 1, kastar: 1, drillar: 1, fangst: 1 };
// var gubben sitter i båten (cm från båtens mitt) och åt vilket håll han tittar
const ROD_POS = { x: -3, y: 0, r: Math.PI };       // ror: tittar mot aktern, årtullarna hamnar vid båtens årtullar
const motorPos = b => b.styr ? { x: b.styr[0], y: b.styr[1], r: 0 } : { x: 70 - b.mitt, y: 0, r: 0 };   // motorbåt: sitter vid motorn i aktern och tittar framåt, eller vid ratten (styr, i de andra världarna)
const akPos = b => b.motor ? motorPos(b) : b.paddel ? { x: -9, y: 0, r: 0 } : ROD_POS;      // där han sitter medan båten åker
const FISK_POS = { x: -9, y: 0, r: Math.PI / 2 };  // fiskar: sitter på mittoften och tittar åt styrbord (eller babord, se kasta())
const TOPP = { siktar: [-160, 82], kastar: [228, 26], vantar: [234, 44], drillar: [168, 70] };   // spötoppen i gubbens cm
const FLOTE = [300, 58];                            // där flötet landar (gubbens cm)

const fiske = { fas: 'ror', t: 0, langd: 0, rodd: 0, flote: null, fisk: null, fiskBild: null, fangst: null, gast: null };      // gast = sagofisken som nappar på det här kastet (saga.js)
const slump = (a, b) => a + Math.random() * (b - a);
const dagbok = (...x) => { if (window.Dagbok) window.Dagbok.skriv(...x); };      // det som händer skrivs ner (dagbok.js)
function byt(fas, langd) { fiske.fas = fas; fiske.t = 0; fiske.langd = langd || 0; }
function gubbeTillVarld(px, py, t) {
  // gubbens cm -> världen. Med t räknas båtens gungning (och ryckningarna i spöet) med, precis som när gubben ritas,
  // så att linan sitter fast i spötoppen.
  const g = fiske.fas === 'ror' ? ROD_POS : FISK_POS;
  let lx = (g.x + Math.cos(g.r) * px - Math.sin(g.r) * py) * CM, ly = (g.y + Math.sin(g.r) * px + Math.cos(g.r) * py) * CM;
  let h = bat.h;
  if (t !== undefined) {
    if (fiske.fas === 'drillar') { const jx = Math.sin(t * 23) * .5, jy = Math.sin(t * 17) * .4; lx += Math.cos(g.r) * jx - Math.sin(g.r) * jy; ly += Math.sin(g.r) * jx + Math.cos(g.r) * jy; }
    const bob = 1 + Math.sin(t * 2.3) * .008;
    lx *= bob; ly *= bob; h += Math.sin(t * 1.9) * .018;
  }
  const c = Math.cos(h), s = Math.sin(h);
  return { x: bat.x + c * lx - s * ly, y: bat.y + s * lx + c * ly };
}
// ---------------- fiske: spelaren kastar själv ----------------
// Står båten still visas knappen Kasta. Kasta -> siktar -> kastar -> väntar -> NAPP (knappen blir "Dra upp!")
// -> drillar -> gubben håller upp fisken -> fångstkortet (Behåll / Sälj) från app.js.
// Fångsten kommer från window.Fiske.rollCatch(område där båten är, spö, bete).
const NAPP_TID = 3.5;          // så länge man hinner trycka när det nappar (generöst)
const knapp = document.getElementById('batKasta'), knappTxt = knapp && knapp.querySelector('span');
const API = () => window.Fiske;
let kortOppet = false;
// fiskeplatsen där båten ligger (platser.js): vanlig, guld, diamant eller ett kustområde (kuster.js). Syns på Kasta-knappen
// eller en boss som har kommit på besök (boss.js)
const platsHar = () => {
  const boss = window.Boss && window.Boss.vid(bat.x, bat.y), p = boss || (window.Platser ? window.Platser.vid(bat.x, bat.y) : null), T = window.TWIST;
  return !boss && T && T.plats ? T.plats(p, bat.x, bat.y) : p;      // världens eget påhitt kan göra platsen bättre (varldar/<id>/twist.js)
};
function nappVantan() {
  const F = API(), u = F ? F.utrustning() : {};
  return F ? F.vantetid(u.spo, u.bete, fiske.plats) : slump(2.5, 7);
}
// trycker man på Kasta medan båten åker stannar båten där den är, och sedan kastar gubben
let kastaSen = false;
function stannaOchKasta() {
  mal = null; vag = null; hall = null; ner = null; kastaSen = true;   // ner = null: ett finger som hålls inne startar inte båten igen när det släpps
}
// kasta bara i vatten: gubben vänder sig åt den sida där flötet hamnar i vattnet (tät vass ser ut som land, så där kastar han inte heller)
// -> hur han ska sitta, eller null om det är för nära land åt båda hållen
function kastSida() {
  const oppet = (x, y) => strand(x, y) > 12 && !(window.vassVid && window.vassVid(x, y) > .55);
  const vatten = r => { FISK_POS.r = r; const p = gubbeTillVarld(...FLOTE), q = gubbeTillVarld(215, 118); return oppet(p.x, p.y) && oppet(q.x, q.y); };
  const forr = FISK_POS.r, sida = vatten(forr) ? forr : vatten(-forr) ? -forr : null;
  FISK_POS.r = forr; return sida;
}
function kasta() {
  if (fiske.fas !== 'sitter' || kortOppet || mal || hall || bat.v > 8) return;
  const sida = kastSida(); if (sida === null) { nekaKast(); return; }
  FISK_POS.r = sida;
  fiske.plats = platsHar();          // platsen gäller hela kastet
  fiske.gast = null;
  fiske.kast = { plats: fiske.plats && fiske.plats.boss ? 'boss' : fiske.plats && fiske.plats.tur > 1 ? fiske.plats.ring ? fiske.plats.niva : 'event' : fiske.plats && fiske.plats.kust ? fiske.plats.kust.sort : '', vantade: 0, tryckte: 0, regn: !!window.Regnbonus && window.Regnbonus.regnar() };      // till dagboken, och regn = det regnade när man kastade (regnbonus.js)
  byt('siktar', .7);
  if (window.Autofiske) window.Autofiske.kastade();      // under eventet fortsätter det av sig självt (autofiske.js)
}
function hugg() {               // spelaren trycker när det nappar
  if (fiske.fas === 'boss') { window.Boss.tryck(); return true; }   // i kampen mot en boss drar man när den är trött (boss.js)
  if (fiske.fas !== 'napp') return false;
  const F = API(); if (fiske.kast) fiske.kast.tryckte = fiske.t;
  if (F && (fiske.gast || fiske.plats && fiske.plats.boss)) {
    fiske.fangst = null; fiske.fangster = null; fiske.fisk = null; fiske.flote = null; fiske.haj = ''; byt('boss');
    if (F.LJ) F.LJ.hugg();
    window.Boss.borja(fiske.gast); return true;
  }
  fiske.haj = F && window.Haj ? window.Haj.slump() : '';   // 'vit' (1 gång av 625), 'mork' (1 av 3750), 'guld' (1 av 938) eller '' (haj.js). En haj räknas inte av från guld-/diamantplatsen
  if (fiske.haj) { fiske.fangst = null; fiske.fangster = null; }
  else if (F) {
    const u = F.utrustning();
    // bättre spön kan få upp flera fiskar på en gång (utrustning.js fler); antalet slumpas, ofta blir det ändå bara en
    const om = F.omradeVid(bat.x, bat.y), antal = F.antalFiskar ? F.antalFiskar(u.spo, u.bete) : 1;
    fiske.fangster = Array.from({ length: antal }, () => F.rollCatch(om, u.spo, u.bete, fiske.plats))
      .map(x => ({ f: x, n: F.niva(x), okand: !F.S.idx[x.sp] })).sort((a, b) => a.n - b.n || a.f.pris - b.f.pris);   // bästa fisken sist. okand = arten finns inte i indexet än: siluetten blir svart med ett frågetecken
    fiske.fangster.forEach(x => window.SPEL.hamtaBakgrund(x.f));
    if (window.Artbonus) window.Artbonus.ge(fiske.fangster.map(x => x.f));              // första gången man fångar arten
    if (window.Platsbonus) window.Platsbonus.ge(fiske.fangster.map(x => x.f), fiske.plats);      // områdena med eget vatten
    if (window.Lycka) window.Lycka.ge(fiske.fangster.map(x => x.f));                    // liveeventet Lyckopriser
    if (window.Regnbonus) window.Regnbonus.ge(fiske.fangster.map(x => x.f), fiske.kast);
    if (window.Summabonus) window.Summabonus.ge(fiske.fangster.map(x => x.f));          // lite till för flera bonusar på samma fisk
    F.exaktVarde(fiske.fangster.map(x => x.f));                                        // en fisk från dashboarden med bestämt värde är värd precis det
    F.S.torka = (F.S.torka || 0) + 1;                                                 // ett kast till utan en ny art, blir 0 igen när det är en (registrera i app.js)
    fiske.fangst = fiske.fangster[fiske.fangster.length - 1].f;
    if (window.Platser && window.Platser.fangat) window.Platser.fangat(fiske.plats);   // guld-/diamantplatsen räcker till 2–7 fångster
    if (window.Kuster) window.Kuster.fangat(fiske.plats);                              // och kustområdet till 3–6
    if (window.BATSTIL && fiske.plats && fiske.plats.kust) window.BATSTIL.mott('kust-' + fiske.plats.kust.sort);      // räknas till sakerna på båten
    fiske.fisk = F.SP[fiske.fangst.sp];
  } else { const ar = window.ARTER || []; fiske.fangst = null; fiske.fangster = null; fiske.fisk = ar[Math.floor(Math.random() * ar.length)]; }
  const n = fiske.haj ? 3 : F && fiske.fangst ? F.niva(fiske.fangst) : 0;
  fiske.niva = n;
  // kampen är längre ju mer det som sitter på kroken är värt (kamptid i app.js). En haj är inte värd något, så den har sin egen tid
  byt('drillar', F && fiske.fangster ? F.kamptid(fiske.fangster.reduce((s, x) => s + x.f.pris, 0)) : 1.3 + n * .25 + Math.random() * .5);
  const p = gubbeTillVarld(215, 118); fiske.flote.x = p.x; fiske.flote.y = p.y;
  if (F && F.LJ) { F.LJ.hugg(); F.LJ.drill(fiske.langd, n); }
  if (window.VIBRATION) window.VIBRATION.drill(fiske.langd, n);
  return true;
}
async function visaKort() {
  const F = API();
  kortOppet = true;
  try {
    const lista = F && fiske.fangster ? fiske.fangster : null;
    if (fiske.haj) await window.Haj.visaKort();
    else if (lista) for (const x of lista) await F.visaFangst(x.f);   // ett fångstkort per fisk, den finaste sist
    else if (F && fiske.fangst) await F.visaFangst(fiske.fangst);
    else await new Promise(r => setTimeout(r, 1500));
    if (fiske.boss) window.Boss.tagen();                              // först nu, så att bossen är kvar om spelet stängs innan man har valt
  }
  finally { kortOppet = false; fiske.fisk = null; fiske.fangst = null; fiske.fangster = null; fiske.haj = ''; fiske.boss = false; byt('sitter'); zoomKvar = ZOOM_VANTA; }
}
const FISKE_ZOOM = 8;      // (båten är 50 % större, så lite mindre inzoomning än förr)
const ZOOM_VANTA = 7;      // sekunder kameran ligger kvar efter fångstkortet (knappen Tillbaka i 3D-vyn hoppar över väntan)
let zoomKvar = 0;
function uppdateraFiske(dt, t) {
  const f = fiske, tFore = f.t; f.t += window.Svep ? window.Svep.tid(dt) : dt;      // står still medan spelaren håller i fisken som flyger upp (svep.js)
  // efter Behåll/Sälj ligger kameran kvar inzoomad en stund (ZOOM_VANTA), så att man kan kasta igen utan att den zoomar ut och in
  if (zoomKvar > 0) zoomKvar = f.fas === 'sitter' ? zoomKvar - dt : 0;
  // i 3D-vyn (pov3d.js) står 2D-vyn kvar inzoomad tills 3D-kameran har stigit upp igen, så att bytet tillbaka blir osynligt
  const zMal = kortOppet || zoomKvar > 0 || (f.fas !== 'ror' && f.fas !== 'sitter') || (window.POV3D && window.POV3D.aktiv) ? FISKE_ZOOM : 1;
  zoom *= Math.pow(zMal / zoom, Math.min(1, dt * (zMal > zoom ? 3.6 : 2.2)));   // inzoomningen när man kastar går rappt
  S = S0 * zoom * turboVy();
  const ror = (mal || hall || bat.v > 8) && !kortOppet && f.fas !== 'fangst' && f.fas !== 'drillar' && f.fas !== 'upp' && f.fas !== 'haj' && f.fas !== 'boss';
  if (ror) {
    if (f.fas !== 'ror') { if (f.flote || f.fas === 'siktar') dagbok('avbrot', 'akte'); byt('ror'); f.flote = null; f.fisk = null; f.fangst = null; }
    f.rodd += dt * (.55 + 1.1 * Math.min(1.5, bat.v / VBAS));      // med turbo ror han fortare
    ritaKnapp();
    return;
  }
  switch (f.fas) {
    case 'ror': byt('sitter'); break;
    case 'sitter': if (kastaSen) { kastaSen = false; kasta(); } break;
    case 'siktar': if (f.t > f.langd) { byt('kastar', .55); const p = gubbeTillVarld(...FLOTE); f.flote = { x: p.x, y: p.y, t0: t, landat: false }; const F = API(); if (F && F.LJ) F.LJ.kast(); } break;
    case 'kastar': if (f.t > f.langd) { byt('vantar', nappVantan()); f.flote.landat = true; f.flote.t0 = t; const F = API(); if (F && F.LJ) F.LJ.plopp(); if (window.Saga && window.Boss && !(f.plats && f.plats.boss)) f.gast = window.Saga.slump(); } break;
    case 'vantar': if (f.t > f.langd) { if (f.kast) f.kast.vantade += f.t; byt('napp', NAPP_TID * (window.LIVE ? window.LIVE.mer('tryck') : 1)); const F = API(); if (F && F.LJ) F.LJ.napp(); if (navigator.vibrate) navigator.vibrate(75); } break;
    case 'napp': if (f.t > f.langd) {     // för sent: fisken slapp, men flötet ligger kvar och det nappar snart igen
      byt('vantar', nappVantan()); f.flote.t0 = t; dagbok('miss'); const F = API(); if (F && F.LJ && F.LJ.slapp) F.LJ.slapp(); } break;
    case 'upp': if (f.t > f.langd) { f.upp = null; if (window.Svep) window.Svep.slut(); byt('sitter'); const F = API(); if (F && F.LJ && F.LJ.landar) F.LJ.landar(); visaKort(); } break;
    case 'haj': window.Haj.steg(tFore, f.t); if (f.t > f.langd) { byt('sitter'); visaKort(); } break;
    case 'boss': if (window.Boss.steg(dt)) {   // bossen är uppe: ett vanligt fångstkort
      const F = API(), b = window.Boss.nu, x = b.saga ? F.sagoFisk(b.boss, !b.gast && b.id) : F.bossFisk(b.boss, b.id, b.niva), P = F.S.profil || {};
      if (window.Artbonus) window.Artbonus.ge([x]);
      if (window.Platsbonus) window.Platsbonus.ge([x], f.plats);                        // en sagofisk som nappade i ett område
      if (window.Lycka) window.Lycka.ge([x], window.Boss.slump('lycka' + (b.gast ? F.S.sagaNu && F.S.sagaNu.fro : b.id + (P.id || P.start))));
      if (window.Regnbonus) window.Regnbonus.ge([x], f.kast);
      if (window.Bossbonus && !b.gast) window.Bossbonus.ge(x, b.id);                    // 20 till 70 % till för allt som är boss på kartan
      if (window.Summabonus) window.Summabonus.ge([x]);
      f.fangst = x; f.fangster = [{ f: x, n: F.niva(x) }]; f.boss = true; byt('sitter'); visaKort();
    } break;
    case 'drillar':
      if (f.t > f.langd && f.haj) {     // linan går av, och en fena dyker upp ute i vattnet
        f.flote = null; byt('haj', window.Haj.T.slut); window.Haj.borja(fiske.haj);
        const F = API(); if (F && F.LJ) F.LJ.slapp();
      } else if (f.t > f.langd) {
        // fisken dras upp ur vattnet som en siluett i sällsynthetens färg; när den landar hos gubben kommer fångstkortet
        f.upp = { x: f.flote.x, y: f.flote.y }; f.flote = null; byt('upp', UPP_TID); if (window.Svep) window.Svep.borja(f);      // nu går det att ta tag i den och svepa ner den i båten
        splash.push({ x: f.upp.x, y: f.upp.y, t: 0, a: Math.random() * 6.28 });
        const F = API(); if (F && F.LJ) F.LJ.upp(f.niva);
        if (window.VIBRATION) window.VIBRATION.upp();
      } break;
  }
  ritaKnapp();
}
let knappLage = '';
// fiskikon på knappen när det nappar (siluett av en fisk som hoppar)
const FISKIKON = '<svg class="fiskikon" viewBox="0 0 120 80" aria-hidden="true"><g transform="rotate(-12 60 40)" fill="currentColor"><path d="M110 41 C104 27 90 19 72 18 C66 12 56 8 46 9 C50 13 52 18 52 22 C42 25 34 30 27 35 L9 21 C13 32 13 49 9 60 L27 46 C38 56 56 64 76 62 C94 60 106 52 110 41Z"/><path d="M58 58 C58 66 54 70 48 72 C52 66 52 62 50 57Z"/><circle cx="94" cy="36" r="4.5" fill="#f2b630"/></g></svg>';
function ritaKnapp() {
  if (!knapp) return;
  const f = fiske.fas;
  const boss = f === 'boss' ? window.Boss.strid.lage : '';
  const lage = kortOppet || f === 'fangst' || f === 'drillar' || f === 'upp' || f === 'haj' || boss === 'slut' || boss === 'entre' ? 'dold' : f === 'ror' || f === 'sitter' ? 'kasta' : f === 'napp' || boss === 'trott' ? 'napp' : 'vantar';
  const pl = lage === 'kasta' ? platsHar() : null;
  const niva = pl ? pl.niva : 'vanlig';
  if (lage + niva === knappLage) return;
  // Kasta-knappen byter utseende för att platsen blev bättre/sämre: ett lågt, diskret ljud för den nya looken
  if (lage === 'kasta' && knappLage.startsWith('kasta')) { const F = API(); if (F && F.LJ && F.LJ.plats) F.LJ.plats(niva); if (niva !== 'vanlig' && window.VIBRATION) window.VIBRATION.plats(niva); }
  knappLage = lage + niva;
  const andra = () => {
    knapp.className = 'knapp bat-kasta ' + lage + (lage === 'kasta' ? ' plats-' + niva + (pl && pl.kust && niva === pl.kust.sort ? ' plats-kust' : '') : '');
    if (lage === 'napp') knappTxt.innerHTML = FISKIKON;   // "Dra upp!" visas som en fisk
    else knappTxt.textContent = { dold: '', kasta: TXT('Kasta'), vantar: TXT('Vänta') }[lage];
  };
  if (window.KNAPPBYTE) window.KNAPPBYTE.byt(andra); else andra();      // mjuk övergång mellan Kasta, Vänta och fisken (knappbyte.js)
  knapp.setAttribute('aria-label', { dold: '', kasta: TXT('Kasta'), vantar: TXT('Vänta'), napp: TXT('Dra upp') }[lage]);
  knapp.setAttribute('aria-hidden', lage === 'dold');
  knapp.tabIndex = lage === 'dold' ? -1 : 0;
}
// för nära land eller vass: knappen skakar lite på "huvudet" (inga textpopups i spelet, Melvin 2026-12-21)
function nekaKast() {
  if (knapp && knapp.animate) knapp.animate([0, -9, 9, -6, 6, 0].map(x => ({ translate: x + 'px 0' })), { duration: 380, easing: 'ease-out' });
}
if (knapp) knapp.addEventListener('click', e => {
  e.preventDefault(); knapp.blur();               // ingen kvarhängande fokusring
  if (fiske.fas === 'ror') stannaOchKasta(); else if (fiske.fas === 'sitter') kasta(); else if (fiske.fas === 'napp' || fiske.fas === 'boss') hugg();
});
// Skuggor: canvasens egen oskärpa (shadowBlur) är mycket dyr på mobiler, så varje bilds suddiga skugga ritas en enda gång till en
// egen liten bild och återanvänds. Oskärpan följer zoomen, så samma bild passar vid alla zoomnivåer.
const SKUGGA = new WeakMap();
function skuggbild(im, b, h, oskarpa, alfa) {        // b, h och oskarpa i världsenheter
  let s = SKUGGA.get(im);
  if (!s) {
    const k = 2, m = oskarpa * 2;                    // 2 pixlar per världsenhet räcker gott för något så suddigt
    s = { c: document.createElement('canvas'), m };
    s.c.width = Math.ceil((b + 2 * m) * k); s.c.height = Math.ceil((h + 2 * m) * k);
    const x = s.c.getContext('2d'), ut = s.c.width + 10;
    x.shadowColor = `rgba(0,18,35,${alfa})`; x.shadowBlur = oskarpa * k; x.shadowOffsetX = ut;
    x.imageSmoothingQuality = 'high';
    x.drawImage(im, m * k - ut, m * k, b * k, h * k);   // själva bilden hamnar utanför, bara skuggan syns
    SKUGGA.set(im, s);
  }
  return s;
}
// På natten och i skymningen läggs en mörkblå eller rödaktig hinna över båtarna och gubbarna (dygn.js), så att de följer ljuset på vattnet.
// Hinnan är bildens egen form fylld med färgen. Den sparas som skuggan och målas bara om när färgen har ändrats lite.
const HINNA = new Map();
function hinna(im, b, h, farg) {
  let s = HINNA.get(im); const nyckel = farg.slice(0, 3).map(v => Math.round(Math.max(0, v) * 40) * 6).join();
  if (!s) { const c = document.createElement('canvas'); c.width = Math.ceil(b * 3); c.height = Math.ceil(h * 3); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); HINNA.set(im, s = { c, x, nyckel: '' }); }
  if (s.nyckel !== nyckel) { s.nyckel = nyckel; s.x.globalCompositeOperation = 'source-in'; s.x.fillStyle = `rgb(${nyckel})`; s.x.fillRect(0, 0, s.c.width, s.c.height); }
  return s.c;
}
function ritaTonad(im, x, y, b, h, egen) {
  ctx.drawImage(im, x, y, b, h);
  const N = window.DYGN, f = N && N.hinna, a = f ? f[3] * (egen ? .5 : .8) : 0;      // ljusare än vattnet runt om, mest den egna båten, så att de är lätta att se
  if (a > .01) { const g = ctx.globalAlpha; ctx.globalAlpha = g * a; ctx.drawImage(hinna(im, b, h, f), x, y, b, h); ctx.globalAlpha = g; }
}
// ritar im med skugga. so = skuggans längd; riktningen är densamma på skärmen oavsett hur bilden är vriden
function ritaMedSkugga(im, x, y, b, h, oskarpa, alfa, so, egen) {
  const s = skuggbild(im, b, h, oskarpa, alfa), m = ctx.getTransform(), k = S * DPR;
  ctx.setTransform(m.a, m.b, m.c, m.d, m.e + so * .62 * k, m.f + so * .78 * k);
  ctx.drawImage(s.c, x - s.m, y - s.m, s.c.width / 2, s.c.height / 2);
  ctx.setTransform(m);
  ritaTonad(im, x, y, b, h, egen);
}
function ritaGubbe(t, f, bn, fiskPos, egen) {
  if (f.fas === 'ror' && bn.inne) return;           // båtar med styrhytt (inne, i de andra världarna): han står inne vid ratten medan båten åker
  const motor = bn.motor, g = f.fas === 'ror' ? akPos(bn) : fiskPos;
  ctx.save();
  ctx.translate(g.x * CM, g.y * CM); ctx.rotate(g.r);
  const so = STAR[f.fas] ? 9 : 5;                      // står han kastar han längre skugga
  let k = f.fas;
  if (k === 'ror') k = motor ? 'sitter' : (bn.paddel ? ['paddla0', 'paddla', 'paddla2', 'paddla'] : ['ror0', 'ror', 'ror2', 'ror'])[Math.floor((f.rodd % 1) * 4)];
  if (k === 'napp') k = 'vantar';
  if (k === 'haj') k = 'sitter';
  if (k === 'boss') k = 'drillar';
  if (k === 'upp') k = 'siktar';                    // fisken dras upp: gubben svingar spöet bakåt över sig
  if (k === 'drillar') ctx.translate(Math.sin(t * 23) * .5, Math.sin(t * 17) * .4);   // det rycker i spöet
  const im = GBILD[k], m = GUBBE[k];
  const R = [-m[2] * CM, -m[3] * CM, m[0] * CM, m[1] * CM];
  if (finns(im)) ritaMedSkugga(im, ...R, 6, .4, so, egen);
  if (HANDER[k]) {
    const s = spoBild(f === fiske ? mittSpo() : 'haspel', k);
    if (finns(s)) ritaMedSkugga(s, ...R, 6, .4, so, egen);
    if (finns(HANDER[k])) ritaTonad(HANDER[k], ...R, egen);
  }
  ctx.restore();
}
function ritaLinaOchFlote(t) {
  const f = fiske;
  if (!f.flote || !TOPP[f.fas === 'napp' ? 'vantar' : f.fas]) return;
  const topp = gubbeTillVarld(...TOPP[f.fas === 'napp' ? 'vantar' : f.fas], t);
  let fx = f.flote.x, fy = f.flote.y, hojd = 0;
  if (f.fas === 'kastar') {                        // flötet flyger ut i en båge
    const p = Math.min(1, f.t / f.langd);
    fx = topp.x + (f.flote.x - topp.x) * p; fy = topp.y + (f.flote.y - topp.y) * p; hojd = Math.sin(p * Math.PI) * 14;
  }
  let dopp = 0;
  if (f.fas === 'napp') dopp = Math.max(0, Math.sin(f.t * 11)) * (f.t > .8 ? 1 : .55);   // napp: flötet doppar
  if (f.fas === 'drillar') {                       // fisken drar flötet fram och tillbaka under ytan
    dopp = 1; fx += Math.sin(t * 2.3) * 10; fy += Math.cos(t * 1.7) * 7;
  }
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(240,240,230,.75)'; ctx.lineWidth = .35;
  ctx.beginPath(); ctx.moveTo(topp.x, topp.y);
  ctx.quadraticCurveTo((topp.x + fx) / 2, (topp.y + fy) / 2 + (f.fas === 'drillar' ? 0 : 4), fx, fy - hojd); ctx.stroke();
  if (f.fas !== 'kastar') {                         // ringar på vattnet
    const t0 = f.flote.t0;
    for (let i = 0; i < 3; i++) {
      const p = ((t - t0) * (f.fas === 'vantar' ? .45 : 1.2) + i / 3) % 1;
      ctx.globalAlpha = (1 - p) * (f.fas === 'vantar' ? .35 : .7);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = .7;
      ctx.beginPath(); ctx.ellipse(fx, fy, 2 + p * (f.fas === 'drillar' ? 16 : 9), 1.6 + p * (f.fas === 'drillar' ? 12 : 7), 0, 0, 6.3); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  if (f.fas === 'drillar') {                        // stänk där fisken slåss
    ctx.fillStyle = '#fff';
    for (let k = 0; k < 7; k++) {
      const a = k * .9 + t * 3, r = 3 + ((t * 2.2 + k * .37) % 1) * 7;
      ctx.globalAlpha = .75 * (1 - ((t * 2.2 + k * .37) % 1));
      ctx.beginPath(); ctx.arc(fx + Math.cos(a) * r, fy + Math.sin(a) * r * .8, .9, 0, 6.3); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    // flötet: toppen har en färg och underdelen en annan (väljs i Ändra utseende), sjunker lite när det nappar
    const farg = window.BATSTIL ? window.BATSTIL.flote() : { topp: '#d3302a', botten: '#f4f1e8' }, r = 2.1 * (1 - dopp * .45) + hojd * .04;
    ctx.globalAlpha = 1 - dopp * .45;
    ctx.fillStyle = 'rgba(0,20,40,.25)'; ctx.beginPath(); ctx.arc(fx + .8 + hojd * .4, fy + 1 + hojd * .5, r, 0, 6.3); ctx.fill();
    ctx.fillStyle = farg.botten; ctx.beginPath(); ctx.arc(fx, fy - hojd, r, 0, 6.3); ctx.fill();
    ctx.fillStyle = farg.topp; ctx.beginPath(); ctx.arc(fx - r * .15, fy - hojd - r * .15, r * .62, 0, 6.3); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
// ---------------- fisken dras upp: en siluett av en vanlig fisk i sällsynthetens färg ----------------
const UPP_TID = 1.6;                 // så länge flyger den, så att farten blir som i ett riktigt kast (pov3d.js)
// samma färger som nivåerna på fångstkortet: vanlig, ovanlig, sällsynt, mycket sällsynt, episk, legendarisk, jackpott (regnbåge)
const SIL_FARG = ['#8a96a6', '#2fb35a', '#2a7fd4', '#8a4fd6', '#f07a1e', '#f5c21b', null];
function fiskForm(L) {             // enkel fisksiluett, huvudet åt +x, längd L
  ctx.beginPath();
  ctx.moveTo(.5 * L, 0);
  ctx.quadraticCurveTo(.32 * L, -.26 * L, -.12 * L, -.17 * L);
  ctx.quadraticCurveTo(-.24 * L, -.12 * L, -.3 * L, -.05 * L);
  ctx.lineTo(-.5 * L, -.22 * L); ctx.quadraticCurveTo(-.43 * L, 0, -.5 * L, .22 * L);
  ctx.lineTo(-.3 * L, .05 * L);
  ctx.quadraticCurveTo(-.24 * L, .12 * L, -.12 * L, .17 * L);
  ctx.quadraticCurveTo(.32 * L, .26 * L, .5 * L, 0);
  ctx.closePath();
  // ryggfena
  ctx.moveTo(.08 * L, -.2 * L); ctx.quadraticCurveTo(-.02 * L, -.36 * L, -.16 * L, -.3 * L); ctx.lineTo(-.14 * L, -.16 * L); ctx.closePath();
}
// frågetecknet på siluetten av en art som inte finns i indexet än, ritat som streck så att det inte väntar på något typsnitt. h = höjden, mitten i origo (används även i pov3d.js)
function fragetecken(c, h) {
  c.lineWidth = .18 * h; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = '#fff';
  c.beginPath(); c.moveTo(-.21 * h, -.21 * h); c.arc(0, -.21 * h, .21 * h, Math.PI, Math.PI * 2.22); c.quadraticCurveTo(0, .02 * h, 0, .14 * h); c.stroke();
  c.beginPath(); c.arc(0, .39 * h, .11 * h, 0, 6.3); c.fill();
}
function ritaSiluett(t) {
  const f = fiske; if (!f.upp) return;
  const k = Math.min(1, f.t / UPP_TID), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  const mal = gubbeTillVarld(55, 0, t);                       // landar i famnen på gubben
  let x = f.upp.x + (mal.x - f.upp.x) * e, y = f.upp.y + (mal.y - f.upp.y) * e;
  let hojd = Math.sin(k * Math.PI) * 55;                       // fisken flyger upp i en båge
  // mindre siluett (Melvin), men större fiskar blir ändå lite större
  const SIL_STORLEK = { liten: .75, normal: .9, stor: 1, gigantisk: 1.15, kolossal: 1.3, astronomisk: 1.5, galaktisk: 1.7 };
  const L = 26 * (SIL_STORLEK[f.fangst && f.fangst.storlek] || .9) * (1 + Math.sin(k * Math.PI) * .3);
  const at = Math.atan2(mal.y - f.upp.y, mal.x - f.upp.x); let vinkelR = at;
  if (window.Svep) {                                           // håller spelaren i fisken, eller har svept ner den, är det svep.js som säger var den är
    const px = (vx, vy) => ({ x: W / 2 + (vx - kam.x) * S, y: CY + (vy - kam.y) * S, d: 1, kvar: 0 }), p = px(x, y - hojd), m = px(mal.x, mal.y);
    window.Svep.mal({ fri: m, ner: m, hall: 1 });
    const q = window.Svep.plats(0, p.x, p.y, L * S / 2, 1, -at, true);
    if (q) { const v = tillVarld(q.x, q.y); hojd = 26; x = v.x; y = v.y + hojd; vinkelR = -q.lut; }
  }
  vinkelR += Math.sin(t * 18) * .35 * (1 - k * .6);
  // ingen lina till siluetten (Melvin): fisken flyger fritt upp till gubben
  ctx.save();
  // skugga på vattnet
  ctx.globalAlpha = .28 * (1 - hojd / 90); ctx.fillStyle = '#00142a';
  ctx.beginPath(); ctx.ellipse(x + hojd * .25, y + hojd * .3, L * .45, L * .16, vinkelR, 0, 6.3); ctx.fill();
  ctx.globalAlpha = 1;
  // droppar som faller från fisken
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 6; i++) { const p = (t * 2.5 + i / 6) % 1; ctx.globalAlpha = (1 - p) * (1 - k); ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.1) * 8, y - hojd + p * hojd, .9, 0, 6.3); ctx.fill(); }
  ctx.globalAlpha = 1;
  // siluetterna: en per fisk på kroken (flera fiskar hänger tätt bakom varandra på samma lina), den finaste först
  const alla = f.fangster ? f.fangster.slice().reverse() : [{ n: f.niva || 0 }];
  ctx.translate(x, y - hojd); ctx.rotate(vinkelR);
  alla.forEach((fx, j) => {
    const n = Math.max(0, Math.min(6, fx.n || 0)), Lj = j ? L * .82 : L, sida = j % 2 ? 1 : -1, vrid = j ? sida * .35 + Math.sin(t * 15 + j) * .3 : 0;
    ctx.save();
    if (j) { ctx.translate(-L * (.32 + .3 * j), sida * L * (.2 + .06 * j)); ctx.rotate(vrid); }
    let fyll = fx.okand ? '#000' : SIL_FARG[n];
    if (!fyll) { fyll = ctx.createLinearGradient(-Lj / 2, 0, Lj / 2, 0); for (let i = 0; i <= 6; i++) fyll.addColorStop(i / 6, `hsl(${(i * 60 + t * 240) % 360},95%,58%)`); }
    if (n >= 3) { ctx.shadowColor = n === 6 ? `hsl(${(t * 240) % 360},100%,70%)` : SIL_FARG[n]; ctx.shadowBlur = (8 + n * 4) * S * DPR; }
    fiskForm(Lj); ctx.fillStyle = fyll; ctx.fill();
    ctx.shadowBlur = 0; ctx.lineWidth = .8; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.stroke();
    if (fx.okand) { ctx.translate(.06 * Lj, 0); ctx.rotate(Math.sin(t * 18 + j) * .2 - vinkelR - vrid); fragetecken(ctx, .27 * Lj); }      // rättvänt, åt vilket håll fisken än flyger
    ctx.restore();
  });
  ctx.restore();
}
// Ritar spelarens egen båt, eller en annan spelares båt (online.js): plats = x, y, h, f = vad gubben gör, b = båttyp, stil = båtens utseende (batstil.js)
function ritaBat(t, plats = bat, f = fiske, b = batNu(), fiskPos = FISK_POS, stil = minStil()) {
  const ror = f.fas === 'ror' && b.ror && batIm(b, stil, true);
  const im = ror && ror.complete && ror.naturalWidth ? ror : batIm(b, stil);
  if (!im.complete || !im.naturalWidth) return;
  const BL = b.lang * CM, BH = (b.bred || 200) * CM, BOX = b.mitt * CM;
  ctx.save();
  ctx.translate(plats.x, plats.y);
  ctx.rotate(plats.h + Math.sin(t * 1.9) * .018);
  const bob = 1 + Math.sin(t * 2.3) * .008, T = plats === bat && window.TURBO, [gx, gy] = T ? T.gupp : [1, 1];
  ctx.scale(bob * gx, bob * gy);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ritaMedSkugga(im, -BOX, -BH / 2, BL, BH, 12, .45, 11 + (T ? T.lyft : 0), plats === bat);
  ritaGubbe(t, f, b, fiskPos, plats === bat);
  ctx.restore();
}

// ---------------- rörelse ----------------
const vinkel = a => { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; };
const tillVarld = (sx, sy) => ({ x: kam.x + (sx - W / 2) / S, y: kam.y + (sy - CY) / S });
function styrMot(px, py, dt, full) {
  const dx = px - bat.x, dy = py - bat.y, d = Math.hypot(dx, dy);
  const diff = vinkel(Math.atan2(dy, dx) - bat.h);
  bat.h += Math.max(-SVANG * dt, Math.min(SVANG * dt, diff));
  return (full ? VMAX : Math.min(VMAX, d * 1.5 + 12)) * Math.max(.18, Math.cos(diff));
}
// plats, riktning och högsta fart en bit d in på kurvan
function paVagen(d) {
  const w = vag; while (w.i < w.n - 2 && w.s[w.i + 1] <= d) w.i++;
  const i = w.i, f = Math.max(0, Math.min(1, (d - w.s[i]) / (w.s[i + 1] - w.s[i] || 1)));
  return [w.x[i] + (w.x[i + 1] - w.x[i]) * f, w.y[i] + (w.y[i + 1] - w.y[i]) * f, w.h[i] + vinkel(w.h[i + 1] - w.h[i]) * f, w.v[i] + (w.v[i + 1] - w.v[i]) * f];
}
function uppdatera(dt, t) {
  let vMal = 0;
  if (hall) { const p = tillVarld(hall.sx, hall.sy); if (Math.hypot(p.x - bat.x, p.y - bat.y) > 24) vMal = styrMot(p.x, p.y, dt, true); }
  else if (mal) {
    // har båten flyttats av något annat (t.ex. en spärr som stängdes) räknas vägen ut igen
    if (!vag || Math.hypot(vag.nx - bat.x, vag.ny - bat.y) > 2) planera(mal);
    const kvar = vag.langd - vag.pa;
    if (kvar < 7) { mal = null; vag = null; }
    else {
      const [, , h, v] = paVagen(vag.pa), diff = vinkel(h - bat.h);
      bat.h += Math.max(-SVANG * dt, Math.min(SVANG * dt, diff));
      vMal = Math.min(VMAX, v, kvar * 1.5 + 12) * Math.max(.05, Math.cos(diff));
    }
  }
  // bättre båtar bromsar snabbare (utrustning.js broms), och trycker man Kasta medan båten åker bromsar den extra hårt
  const broms = 2.6 * (batNu().broms || 1) * (kastaSen ? 1.8 : 1);
  bat.v += (vMal - bat.v) * Math.min(1, dt * (vMal > bat.v ? 1.8 : broms));
  let nx = bat.x + Math.cos(bat.h) * bat.v * dt, ny = bat.y + Math.sin(bat.h) * bat.v * dt;
  if (mal) {                    // båten följer kurvan exakt, så den kan aldrig fastna eller hamna bredvid linjen
    vag.pa = Math.min(vag.langd, vag.pa + bat.v * dt);
    [nx, ny] = paVagen(vag.pa); vag.nx = nx; vag.ny = ny;
  } else if (fritt(nx, ny) < KANT) {   // glid längs stranden / barriären (ligger båten redan för nära skjuts den ut mjukt)
    const p = utOm(nx, ny, Math.min(KANT, Math.max(0, fritt(bat.x, bat.y)) + 60 * dt));
    const l = Math.hypot(p.x - bat.x, p.y - bat.y), k = Math.min(1, (bat.v + 120) * dt / (l || 1));   // aldrig ett hopp
    nx = bat.x + (p.x - bat.x) * k; ny = bat.y + (p.y - bat.y) * k;
    bat.v = Math.min(bat.v, Math.hypot(nx - bat.x, ny - bat.y) / Math.max(dt, 1e-4));
  }
  bat.x = nx; bat.y = ny;
  const k = Math.min(1, dt * 3.5);
  kam.x += (bat.x - kam.x) * k; kam.y += (bat.y - kam.y) * k;
  sparT += dt;
  if (sparT > SPAR_DT) {
    sparT = 0;
    const s = Math.min(1, bat.v / VBAS);
    if (s > .06) spar.push({ x: bat.x - Math.cos(bat.h) * 126, y: bat.y - Math.sin(bat.h) * 126, t0: t, s });
    spar = spar.filter(q => t - q.t0 < 3.2).slice(-SPAR_N);
  }
  for (const q of splash) q.t += dt;
  splash = splash.filter(q => q.t < .6);
}

// ---------------- båtens plats sparas ----------------
// S.batPlats följer alltid med båten, så allt som sparar spelet sparar även platsen. Dessutom sparas spelet när båten har
// stannat och när man lämnar appen.
let platsKollad = !sparad, akte = false;
function minnsPlats() {
  if (!window.SPEL) return;
  const p = window.SPEL.S.batPlats || (window.SPEL.S.batPlats = {});
  p.x = Math.round(bat.x); p.y = Math.round(bat.y); p.h = Math.round(vinkel(bat.h) * 1000) / 1000;
  const aker = !!(mal || hall) || bat.v > 8;
  if (akte && !aker) window.SPEL.spara();
  akte = aker;
}
const lamnar = () => { if (akte) window.SPEL.spara(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) lamnar(); });
addEventListener('pagehide', lamnar);
// Kartan eller spärrarna kan ha ändrats i en uppdatering sedan platsen sparades. Ligger den nu på land, i ett låst område eller i
// vatten som inte går att nå från Hemsjön flyttas båten till närmaste vatten som går att nå, så att ingen kan fastna.
function kollaPlats() {
  if (platsKollad || !window.Vagsok || !(window.UPPLASNING && window.UPPLASNING.sparrar.length)) return;
  const p = window.Vagsok.nabar(START, bat);
  if (p === undefined) return;       // rutnätet är inte klart än
  platsKollad = true;
  if (!p) return;
  bat.x = kam.x = p.x; bat.y = kam.y = p.y; bat.v = 0; mal = null; vag = null; spar = [];
}

// Flyttar båten till vattnet närmast (x, y) som går att nå (från dashboarden, gavor.js). Ger false om det inte går just nu.
function flytta(x, y) {
  if (!redo || !D || !platsKollad || fiske.fas !== 'sitter' || kortOppet) return false;
  for (let r = 0; r < 9000; r += 120) for (let k = 0, n = r ? 16 : 1; k < n; k++) {
    const p = { x: x + Math.cos(k / n * 6.283) * r, y: y + Math.sin(k / n * 6.283) * r };
    if (p.x < 0 || p.y < 0 || p.x > KW * VE || p.y > KH * VE || fritt(p.x, p.y) <= KANT) continue;
    const q = window.Vagsok ? window.Vagsok.nabar(START, p) : null;
    if (q === undefined) return false;                     // rutnätet är inte klart än
    if (q) continue;
    bat.x = kam.x = p.x; bat.y = kam.y = p.y; bat.v = 0; mal = hall = vag = null; spar = [];
    minnsPlats(); window.SPEL.spara(); return true;
  }
  return true;                                             // inget vatten där: låt båten ligga
}

function ritaOverlay(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, cv.width, cv.height);
  const vy = [S * DPR, 0, 0, S * DPR, DPR * (W / 2 - kam.x * S), DPR * (CY - kam.y * S)];
  ctx.setTransform(...vy);
  // bojarna och bommarna först, så att nattens hinna (dygn.js) hamnar på dem men inte på det som ska lysa eller synas tydligt
  if (window.Kuster) window.Kuster.rita(ctx, t, false);      // det som rör sig i kustområdena
  if (window.LIV) window.LIV.under(ctx, t, window.__bat);      // svanarna (liv.js)
  for (const m of window.MARKEN || []) if (m.under) m.under(ctx, t, window.__bat);      // vattenfall, vrak och vulkan (varldar/fall.js och vrak.js)
  if (window.TWIST && window.TWIST.under) window.TWIST.under(ctx, t, window.__bat);      // det i världens eget påhitt som ska bli mörkt på natten (varldar/<id>/twist.js)
  ritaBojar(t);
  if (window.batRita) window.batRita(ctx, t);   // spärrar mellan områdena (omraden.js)
  const natt = window.DYGN && window.DYGN.hinna;
  if (natt && natt[3] > .01) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-atop';      // bara där något redan är ritat
    ctx.fillStyle = `rgba(${natt.slice(0, 3).map(v => Math.round(Math.max(0, v) * 255))},${(natt[3] * .75).toFixed(3)})`; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(...vy);
  }
  if (window.Kuster) window.Kuster.rita(ctx, t, true);       // guld- och diamantplatserna, och kustområden som lyser av sig själva
  for (const q of splash) {
    const p = q.t / .6;
    ctx.globalAlpha = (1 - p) * .75; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(q.x, q.y, 4 + p * 15, 3 + p * 11, 0, 0, 6.3); ctx.stroke();
    ctx.globalAlpha = (1 - p) * .5; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(q.x, q.y, 2 + p * 8, 1.5 + p * 6, 0, 0, 6.3); ctx.stroke();
    ctx.fillStyle = '#fff';
    for (let k = 0; k < 6; k++) {
      const a = q.a + k * 1.047, r = 2 + p * 13;
      ctx.globalAlpha = (1 - p) * .9;
      ctx.beginPath(); ctx.arc(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * .8 - Math.sin(p * Math.PI) * 7, 1.4 * (1 - p) + .4, 0, 6.3); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  if (window.RESA) window.RESA.rita(ctx, t);      // bryggan och skeppet till de andra världarna (resa.js)
  for (const m of window.MARKEN || []) if (m.rita) m.rita(ctx, t, window.__bat);
  if (window.TWIST && window.TWIST.rita) window.TWIST.rita(ctx, t, window.__bat);      // och det som lyser eller ska synas tydligt på natten
  ritaVag(t);
  if (window.Boss) window.Boss.rita(ctx, t);     // en boss: skuggan i vattnet (boss.js)
  if (window.Online) window.Online.rita(ctx, t);   // andra spelares båtar (online.js)
  ritaBat(t);
  if (window.TURBO) window.TURBO.rita(ctx);
  if (fiske.fas === 'kastar' || fiske.fas === 'vantar' || fiske.fas === 'napp' || fiske.fas === 'drillar') ritaLinaOchFlote(t);
  if (fiske.fas === 'upp') ritaSiluett(t);
  if (fiske.fas === 'haj') window.Haj.rita2D(ctx, fiske.t, gubbeTillVarld, t);
  for (const m of window.MARKEN || []) if (m.over) m.over(ctx, t, window.__bat);
  if (window.TWIST && window.TWIST.over) window.TWIST.over(ctx, t, window.__bat);      // och det som är ovanför båten
  if (window.LIV) window.LIV.over(ctx, t, window.__bat);      // måsarna och molnens skuggor
  if (window.VADER) window.VADER.rita(ctx, t, window.__bat);      // regnet
  if (window.BATSTIL) window.BATSTIL.ritaLjus(ctx, t);   // lyktor och ljusslingor på båtarna när det är mörkt
  if (window.RESA) window.RESA.ritaVart(ctx);      // vykortet som visar vart skeppet går (resa.js)
}

// ---------------- vägen dit båten är på väg: en tunn diskret linje och en punkt vid målet ----------------
let vagT = 0;   // när spelaren tryckte (vägen tonas in)
function ritaVag(t) {
  if (!mal || !vag) return;
  const n = vag.n - 1, slut = { x: vag.x[n], y: vag.y[n] }, px = 1 / S;   // px = en skärmpixel i världsenheter, så att linjen är lika tunn på alla skärmar
  const kvar = vag.langd - vag.pa;
  const ton = Math.max(0, Math.min(1, (t - vagT) / .3)) * Math.max(0, Math.min(1, (kvar - 60) / 200));   // tonas ut när båten är framme
  if (!ton) return;
  ctx.save();
  ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(bat.x, bat.y);
  for (let i = vag.i + 1; i <= n; i++) ctx.lineTo(vag.x[i], vag.y[i]);
  ctx.globalAlpha = .5 * ton; ctx.lineWidth = 2 * px; ctx.stroke();
  ctx.globalAlpha = .9 * ton; ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(slut.x, slut.y, 4.5 * px, 0, 6.3); ctx.fill();
  ctx.restore();
}

// ---------------- bojlinjen (barriären ute till havs) ----------------
function ritaBojar(t) {
  const mx = W / 2 / S + 300, my = H / S + 300;
  const syns = b => Math.abs(b.x - kam.x) < mx && Math.abs(b.y - kam.y) < my;
  // rep mellan bojarna
  ctx.strokeStyle = 'rgba(250,245,230,.75)'; ctx.lineWidth = 3;
  for (let i = 0; i < bojar.length; i++) {
    const a = bojar[i], b = bojar[(i + 1) % bojar.length];
    if (Math.hypot(b.x - a.x, b.y - a.y) > BOJ_AVST * 1.5 || !(syns(a) || syns(b))) continue;
    ctx.beginPath(); ctx.moveTo(a.x, a.y);
    const sx = (a.x + b.x) / 2 + Math.sin(t * .9 + a.f) * 14, sy = (a.y + b.y) / 2 + Math.cos(t * .7 + a.f) * 14;
    ctx.quadraticCurveTo(sx, sy, b.x, b.y); ctx.stroke();
  }
  for (const b of bojar) {
    if (!syns(b)) continue;
    const g = Math.sin(t * 2 + b.f * 1.7) * 2;
    ctx.fillStyle = 'rgba(0,20,40,.3)'; ctx.beginPath(); ctx.arc(b.x + 9, b.y + 11, 24, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#e8eef2'; ctx.beginPath(); ctx.arc(b.x, b.y + g, 24, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#d9342b'; ctx.beginPath(); ctx.arc(b.x, b.y + g, 24, -1.1, .7); ctx.lineTo(b.x, b.y + g); ctx.fill();
    ctx.beginPath(); ctx.arc(b.x, b.y + g, 24, 2.05, 3.85); ctx.lineTo(b.x, b.y + g); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, b.y + g, 24, 0, 6.3); ctx.stroke();
  }
}

// ---------------- storlek ----------------
function storlek() {
  W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return false;
  DPR = Math.min(2, devicePixelRatio || 1);
  GDPR = Math.min(DPR, 1.5, Math.sqrt(2.4e6 / (W * H)));
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  gl0.width = Math.round(W * GDPR); gl0.height = Math.round(H * GDPR);
  const f = document.getElementById('flikar');
  // flikarna täcker skärmens nederkant (stående) eller vänsterkant (liggande, liggande.css)
  const fr = f ? f.getBoundingClientRect() : null, vid = fr && fr.height > fr.width;
  const fh = fr && !vid ? Math.max(0, H - fr.top) : 0;
  VK = vid ? Math.max(0, fr.right) : 0;
  CY = (H - fh) / 2 + 10;
  S0 = (W + (H - fh)) / 2 / SYN; S = S0 * zoom * turboVy();
  return true;
}
let redo = false;
new ResizeObserver(() => { redo = storlek(); }).observe(cv);

// ---------------- tryck och håll ----------------
const skarm = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
let ner = null, hallTimer = 0;
const startaHall = () => { if (ner) { hall = { sx: ner.sx, sy: ner.sy }; mal = null; vag = null; } };
// Skeppet till de andra världarna (resa.js). Tryck på det märks alltid: kort eller långt, och även om en annan båt ligger intill.
const skeppVid = (sx, sy, marg) => { const p = tillVarld(sx, sy); return window.RESA && window.RESA.vid ? window.RESA.vid(p.x, p.y, marg) : null; };
const slappSkeppet = () => { if (window.RESA && window.RESA.slapp) window.RESA.slapp(); };      // båten ska någon annanstans
const akTillSkeppet = () => { const p = window.RESA.valj(ner.skepp); ner = null; hall = null; planera(p); vagT = performance.now() / 1000; };
// reserv om webbläsaren har en äldre vag.js utan mjuka kurvor: raka linjer mellan punkterna
function rakVag(_, start, pts) {
  const p = [start, ...pts], n = p.length, w = { n, x: p.map(q => q.x), y: p.map(q => q.y), h: [], s: [0], v: p.map(() => 1e9) };
  for (let i = 1; i < n; i++) { w.s[i] = w.s[i - 1] + Math.hypot(w.x[i] - w.x[i - 1], w.y[i] - w.y[i - 1]); w.h[i - 1] = w.h[i] = Math.atan2(w.y[i] - w.y[i - 1], w.x[i] - w.x[i - 1]); }
  w.langd = w.s[n - 1]; return w;
}
// räkna ut vägen till p runt öar och uddar (vag.js). Spärrar och land är det som fritt() räknar som hinder.
function planera(p) {
  const v = window.Vagsok && D ? window.Vagsok.hitta(fritt, KW * VE, KH * VE, bat, p, KANT) : null;
  if (!v || !v.length) { mal = null; vag = null; return; }   // redan framme, eller inget vatten att åka på
  const pts = v;
  // större och snabbare båtar tar ut svängarna mer
  vag = (window.Vagsok.kurva || rakVag)(fritt, bat, pts, KANT, { radie: 120 + VMAX * .2, mjuk: 260 + VMAX * .25 });
  vag.i = 0; vag.pa = 0; vag.nx = bat.x; vag.ny = bat.y;
  mal = pts[pts.length - 1];
}
// Andra spelares båtar (online.js) får aldrig stoppa den egna båten: saknas funktionen (webbläsaren kan ha en äldre online.js
// sparad precis efter en uppdatering) eller går något fel där, åker båten som vanligt.
function andrasBat(namn, ...a) {
  try { return window.Online && window.Online[namn] ? window.Online[namn](...a) : null; } catch (e) { console.error(e); return null; }
}
cv.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (hugg()) return;                              // nappar det räcker det att trycka var som helst
  // trycker man på en annan spelares båt visas namnet (online.js), och den egna båten åker inte dit
  const [sx, sy] = skarm(e), i3D = window.POV3D && window.POV3D.aktiv, pa = i3D ? null : skeppVid(sx, sy, 0), annan = !kortOppet && !pa && andrasBat('vid', sx, sy) || null;
  if (i3D) { if (annan) andrasBat('visaNamn', annan); else window.POV3D.tryck(sx, sy); return; }  // i 3D-vyn (pov3d.js) åker båten inte när man trycker
  if (!annan) kastaSen = false;                    // nytt mål: inget kast när båten stannar
  cv.setPointerCapture(e.pointerId);
  if (kortOppet || fiske.fas === 'fangst' || fiske.fas === 'drillar' || fiske.fas === 'upp' || fiske.fas === 'haj') return;      // mitt i kampen får ett tryck på vattnet aldrig göra att båten åker ifrån fisken
  ner = { sx, sy, x0: sx, y0: sy, annan, skepp: pa || !annan && skeppVid(sx, sy) };
  if (!annan && !ner.skepp) slappSkeppet();
  clearTimeout(hallTimer); if (!annan) hallTimer = setTimeout(ner.skepp ? akTillSkeppet : startaHall, HALL_MS);
});
cv.addEventListener('pointermove', e => {
  if (!ner) return;
  const [sx, sy] = skarm(e); ner.sx = sx; ner.sy = sy;
  if (hall) { hall.sx = sx; hall.sy = sy; }
  else if (Math.hypot(sx - ner.x0, sy - ner.y0) > HALL_PX) { clearTimeout(hallTimer); startaHall(); }
});
cv.addEventListener('pointerup', () => {
  clearTimeout(hallTimer);
  if (!ner) return;
  andrasBat('visaNamn', hall ? null : ner.annan);
  if (ner.annan && !hall) { ner = null; return; }
  // både efter ett kort tryck och när man hållit inne: båten åker till punkten där fingret släpptes
  // (ett kort tryck på skylten vid en bom går till bommen, se omraden.js)
  const U = window.UPPLASNING, skylt = !hall && U && U.skyltMal && U.skyltMal(ner.sx, ner.sy), p = skylt || tillVarld(ner.sx, ner.sy);
  if (!skylt && ner.skepp && skeppVid(ner.sx, ner.sy) === ner.skepp) return akTillSkeppet();
  slappSkeppet();
  hall = null;
  if (strand(p.x, p.y) > 0) splash.push({ x: p.x, y: p.y, t: 0, a: Math.random() * 6.28 });
  planera(p); vagT = performance.now() / 1000;
  ner = null;
});
cv.addEventListener('pointercancel', () => { clearTimeout(hallTimer); ner = null; hall = null; });
window.addEventListener('spärrar-ändrade', () => { if (window.Vagsok) window.Vagsok.glom(); if (mal) planera(mal); });   // en spärr öppnades eller stängdes
cv.addEventListener('contextmenu', e => e.preventDefault());

// ---------------- slinga (bara när fliken syns) ----------------
const vy = document.getElementById('vy-bat');
let fore = performance.now(), varAktiv = false;
let ritadVid = -1, kortSedan = 0;
const lager = document.getElementById('lager');
function ritaNu(n) { ritadVid = n; const t = n / 1000; if (prov) return delprov(n, t); ritaVatten(t); ritaOverlay(t); }
// Var tiden går när kartan laggar i appen, en gång per start och bara om det går långsammare än 45 bilder i sekunden (matFart). En del av kartan mäts per bild, tre gånger var, och bilden ritas sedan som
// vanligt ovanpå. Skrivs i loggen som [hur länge spelet räknar, tills grafikkortet är klart] i ms för varje del i DELAR, och sist hur lång en bild är när bara vattnet eller bara det ovanpå ritas om
let prov = null; const DELAR = [['tom'], ['latt'], ['vatten', { vatten: 1 }], ['vatten, en fjärdedel', { vatten: 1, halv: 1 }], ['träd', { trad: 1 }], ['träd, en fjärdedel', { trad: 1, halv: 1 }], ['träd utan djup', { trad: 1, utan: 1 }], ['skuggor'], ['resten', { trad: 2 }], ['allt'], ['ovanpå']];
function delprov(n, t) {
  const P = prov, i = P.nr++, px = new Uint8Array(4), klar = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), nu = () => performance.now();
  if (i < DELAR.length * 3) {
    const k = i % DELAR.length, [namn, del] = DELAR[k], m = P.ms[k] ||= [999, 999]; klar(); const a = nu();
    if (del) ritaVatten(t, del); else if (namn === 'allt') ritaVatten(t); else if (namn === 'ovanpå') ritaOverlay(t); else if (namn === 'skuggor') { window.KartNatur.glom(); ritaVatten(t, {}); }
    else if (namn === 'latt' && varp) { gl.viewport(0, 0, gl0.width, gl0.height); gl.useProgram(varp.pr); gl.uniform1i(varp.uN, 0); gl.uniform4f(varp.uM, varp.x, varp.y, 1, 0); gl.bindBuffer(gl.ARRAY_BUFFER, hela.buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    const b = nu(); klar(); const c = nu(), av = x => Math.round(x * 10) / 10; m[0] = Math.min(m[0], av(b - a)); m[1] = Math.min(m[1], av(c - a)); ritaVatten(t); ritaOverlay(t); return;
  }
  const j = i - DELAR.length * 3, sist = P.forra; P.forra = n;      // tio bilder med bara vattnet och träden, tio med bara det ovanpå, och tio med inget alls
  if (j % 10 > 1) P.bild[j / 10 | 0] = (P.bild[j / 10 | 0] || 0) + (n - sist) / 8;
  if (j < 10) ritaVatten(t); else if (j < 20) ritaOverlay(t); else if (j === 29) { prov = null; dagbok('grafik', 1, 'delar', P.ms, P.bild.map(Math.round), [gl0.width, gl0.height, cv.width, cv.height, window.KartNatur.antal, varp ? 1 : 0, gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)], String(gl.getParameter(gl.VERSION))); ritaVatten(t); ritaOverlay(t); }
}
// Medan ett kort är öppet är allt bakom det kraftigt suddigt. Då står bakgrunden still (det syns inte), så att telefonen kan lägga kraften
// på kortets animationer: en enda bild av 3D-vyn kan ta längre tid än två bildrutor. Används även av 3D-vyn (pov3d.js).
// Är världen bakom inte suddig (sagofiskarna, saga.css) ritas den ungefär 20 gånger per sekund, men inte medan mynt faller (varde.js),
// pokalerna, utrustningen eller samlarkortet flyger (pokalbonus.js, utrustningsbonus.js, artbonus.js), bossen simmar (bossbonus.js), bonusarna slås ihop (summabonus.js) eller konfetti sprakar (app.js). De första 400 ms ritas allt som vanligt, medan suddet tonas fram.
const suddigt = () => [...lager.children].some(k => k.classList.contains('skym') && !k.classList.contains('saga-in'));
function bakomKort(n, senast) {
  if (!lager || !lager.firstElementChild) { kortSedan = 0; return false; }
  if (window.Platsbonus && window.Platsbonus.igang) return true;      // detsamma medan dropparna faller (platsbonus.js)
  if (!kortSedan) kortSedan = n;
  return n - kortSedan > 400 && (suddigt() || n - senast < 45 || !!(window.Varde && window.Varde.igang) || !!(window.Pokalbonus && window.Pokalbonus.igang) || !!(window.Utrustningsbonus && window.Utrustningsbonus.igang) || !!(window.Artbonus && window.Artbonus.igang) || !!(window.Bossbonus && window.Bossbonus.igang) || !!(window.Summabonus && window.Summabonus.igang) || !!(window.SPEL && window.SPEL.sprakar));
}
// vrids telefonen eller kommer man tillbaka till spelet kan bilden bakom kortet vara tom: då ritas den om en stund
for (const [o, h] of [[window, 'resize'], [document, 'visibilitychange']]) o.addEventListener(h, () => { kortSedan = 0; });
// I de andra flikarna finns inget att räkna ut här. Då sover slingan (och den i pov3d.js), så att telefonen slipper arbeta i varje bild
function vackSlinga(f) { let sover = false; new MutationObserver(() => { if (sover && vy.classList.contains('aktiv')) { sover = false; requestAnimationFrame(f); } }).observe(vy, { attributes: true, attributeFilter: ['class'] }); return () => { sover = true; }; }
const sov = vackSlinga(slinga);
// Hur fort kartan går på den här telefonen, till loggen i dashboarden: när båten har åkt i tre sekunder, sedan efter tolv till, och en gång till efter en minut (då har telefonen blivit varm). Annars märks det
// aldrig om spelet laggar någonstans, till exempel i appen. Skrivs som bilder i sekunden, den snabbaste och långsammaste tiondelen av bilderna (ms), hur länge spelet räknar per bild (ms), och sist hur länge
// grafikkortet ritar på vattnet och träden (ms). Det sista mäts bara i tre av bilderna, för då måste spelet vänta på grafikkortet
let fartKort = [], fartTid = [], fartJs = 0, fartSum = 0, fartForra = 0; const fartGanger = [3e3, 12e3, 6e4];
function matFart(n, js) {
  const ms = n - fartForra; fartForra = n; if (!fartGanger.length || ms > 400 || bat.v < 8 || !(mal || hall)) return;
  fartTid.push(ms); fartJs += js; fartSum += ms;
  if (prog && fartKort.length < 3 && fartTid.length % 30 === 29) { const klar = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); klar(); const a = performance.now(); ritaVatten(n / 1000); klar(); fartKort.push(performance.now() - a); fartForra = 0; }
  if (fartSum < fartGanger[0]) return;
  const d = fartTid.sort((a, b) => a - b), i = d.length, av = x => Math.round(x * 10) / 10; if (window.FiskeApp && !delprov.gjort && i / fartSum < .045 && prog && !gl.isContextLost()) { delprov.gjort = true; prov = { nr: 0, ms: [], bild: [], forra: 0 }; }
  fartGanger.shift();
  dagbok('grafik', 1, 'karta', Math.round(i / fartSum * 1000), av(d[i / 10 | 0]), av(d[i * .9 | 0]), av(fartJs / i), window.FiskeApp ? 1 : 0, window.Film && window.Film.pa ? window.Film.steg : -1, av(Math.min(...fartKort, 999))); fartKort = []; fartTid = []; fartJs = fartSum = 0;
}
// Och hur de första 45 sekunderna på kartan gick, en gång varje gång spelet öppnas. Då görs 3D-vyn i ordning bakom kartan (forbered i pov3d.js), och det får inte märkas. Tre listor med ett tal för varje
// sekund: antal bilder, den längsta bilden (ms), och vad som hände (1 = båten åkte, + 2 gånger hur långt 3D-vyn har kommit, 0 till 3, + 8 = filmgrafiken är på, + 16 = med de skarpa träden).
// Sist appens version, grafikkortet, skärmen, och vad telefonen klarar
let borjan = { n: [], langst: [], lage: [], fran: 0, forra: 0 };
function matBorjan(n) {
  const B = borjan; if (!B) return; const ms = n - B.forra, paus = !B.forra || ms > 5000; if (paus) B.fran = n - B.n.length * 1000; B.forra = n; const i = Math.floor((n - B.fran) / 1000); if (i >= 45) return skrivBorjan();
  while (B.n.length <= i) { B.n.push(0); B.langst.push(0); B.lage.push(0); }
  B.n[i]++; if (!paus) B.langst[i] = Math.max(B.langst[i], Math.round(ms)); const P = window.POV3D && window.POV3D.lage ? window.POV3D.lage() : {}; B.lage[i] = (bat.v > 8 ? 1 : 0) + 2 * (P.varm || 0) + (P.film ? 8 : 0) + (P.skarpa ? 16 : 0);
}
function skrivBorjan() {
  const B = borjan; if (!B || B.n.length < 4 || !prog || gl.isContextLost()) return; borjan = null; const k = gl.getExtension('WEBGL_debug_renderer_info'), u = navigator.userAgent, v = r => (u.match(r) || [0, ''])[1];
  dagbok('grafik', 1, 'start', B.n, B.langst, B.lage, v(/FiskeApp\/([\d.]+)/), String(k ? gl.getParameter(k.UNMASKED_RENDERER_WEBGL) : ''), `${W}x${H} x${Math.round((devicePixelRatio || 1) * 100) / 100}, Chrome ${v(/Chrome\/(\d+)/)}, ${navigator.deviceMemory || 0} GB, ${navigator.hardwareConcurrency || 0} kärnor, ${gl.getExtension('KHR_parallel_shader_compile') ? 'bygger vid sidan av' : 'bygger i tur och ordning'}`);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) skrivBorjan(); }, true);
function slinga(n) {
  const aktiv = vy.classList.contains('aktiv');
  if (aktiv || varAktiv) requestAnimationFrame(slinga); else return sov();       // först, så att spelet rullar vidare även om något går fel i en bild
  const dt = Math.min(.05, (n - fore) / 1000); fore = n;
  if (aktiv && !varAktiv) redo = storlek();
  varAktiv = aktiv;
  if (aktiv) {
    if (!redo) redo = storlek();
    if (redo && D) { const t = n / 1000; if (window.Vagsok) window.Vagsok.forbered(fritt, KW * VE, KH * VE, KANT, 3); VBAS = Math.min(1200, VMAX0 * batNu().fart * (window.LIVE ? window.LIVE.mer('fart') : 1)); VMAX = VBAS * (window.TURBO ? window.TURBO.mer : 1); kollaPlats(); uppdatera(dt, t);
      if (window.TURBO) window.TURBO.steg(dt, { bat, vmax: VBAS, aker: !!(mal || hall), kvar: mal && vag ? vag.langd - vag.pa : 1e9 });
      minnsPlats(); if (window.Platser && window.Platser.uppdatera) window.Platser.uppdatera(dt, window.__bat); if (window.Kuster) window.Kuster.uppdatera(dt, window.__bat); if (window.Boss) window.Boss.uppdatera(dt); uppdateraFiske(dt, t); if (window.Online) window.Online.uppdatera(dt);
      // 3D-vyn från gubbens ögon (pov3d.js) täcker hela skärmen medan man fiskar: då behöver 2D-vyn inte ritas
      if (!(window.POV3D && window.POV3D.tacker) && !bakomKort(n, ritadVid)) { const js = performance.now(); ritaNu(n); matBorjan(n); if (fiske.fas === 'ror') matFart(n, performance.now() - js); } else if (borjan) borjan.forra = 0; }
  }
}
requestAnimationFrame(slinga);
// sluta fiska (knappen i 3D-vyn): flötet tas upp och gubben sätter sig
function slutaFiska() {
  const f = fiske.fas;
  if (f !== 'siktar' && f !== 'kastar' && f !== 'vantar' && f !== 'napp' && f !== 'boss') return;
  if (f === 'boss') { if (window.Boss.strid.lage === 'slut') return; window.Boss.avsluta(false); }   // inte när bossen redan är på väg upp
  else dagbok('avbrot', 'slutade');
  fiske.flote = null; byt('sitter');
}
// båten åker till (x, y), som när man trycker där (knappen Åk dit på en boss kort, boss.js)
function akTill(x, y) {
  if (kortOppet || (fiske.fas !== 'sitter' && fiske.fas !== 'ror')) return;
  slappSkeppet(); hall = null; ner = null; kastaSen = false; planera({ x, y }); vagT = performance.now() / 1000;
}
// båten åker till en sjö (knappen Åk dit på en trofé, samlingar.js). Den siktar på det närmaste av sjöns ställen med gott om plats (bossplatser.js),
// men stannar redan när den är en bit in i sjön och har öppet vatten omkring sig, så att resan inte blir längre än den behöver
const INNE = 700, OPPET = 450;
function akTillSjo(id) {
  const fore = vag, langt = q => Math.hypot(q.x - bat.x, q.y - bat.y), alla = window.Boss.stallen(id), fria = alla.filter(q => fritt(q.x, q.y) > OPPET);      // ett kan ligga vid färjan
  const p = (fria.length ? fria : alla).reduce((a, q) => langt(q) < langt(a) ? q : a);
  akTill(p.x, p.y); if (!vag || vag === fore) return;
  for (let i = 0, in_ = -1; i < vag.n; i++) {
    const x = vag.x[i], y = vag.y[i];
    if (window.omradeVid(x, y).id !== id) in_ = -1;
    else if (in_ < 0) in_ = i;
    else if (vag.s[i] - vag.s[in_] > INNE && fritt(x, y) > OPPET) { vag.n = i + 1; vag.langd = vag.s[i]; mal = { x, y }; return; }
  }
}
// har allt laddats, så att en ny bild av båtvyn blir komplett? (uppdatering.js)
function klar() {
  return ritadVid >= 0 && !!(window.UPPLASNING && window.UPPLASNING.sparrar.length) && [...Object.values(KARTBILD), ...window.KartNatur.bilder, ...Object.values(GBILD), ...Object.values(HANDER), ...spoBilder(), batIm(batNu(), minStil())].every(i => i.complete);
}
window.__bat = { start: START, akPos, get klar() { return klar(); }, ritaBat, gubbBild, flytta, akTill, akTillSjo, ritaNu: n => { if (n !== ritadVid) ritaNu(n); }, bakomKort, vackSlinga, bat, kam, fiske, fragetecken, kasta, kastSida, hugg, slutaFiska, avbrytVanta: () => { zoomKvar = 0; }, vantaOm: () => { if (zoomKvar > 0) zoomKvar = ZOOM_VANTA; }, get zoom() { return zoom; }, get zoomKvar() { return zoomKvar; }, fiskPos: FISK_POS, CM, batNu, VE, get terrBild() { const im = KARTBILD[VARLD.bild('terrang.png')]; return im && im.complete && im.naturalWidth ? im : null; }, salt: (x, y) => window.saltVid ? window.saltVid(x, y) : 0, get kortOppet() { return kortOppet; }, strand, fritt, get bojar() { return bojar; }, get spar() { return spar; }, set spar(v) { spar = v; }, get mal() { return mal; }, get vag() { return vag; }, get kastarSnart() { return kastaSen; }, planera, steg: (dt, t) => uppdatera(dt, t), get hall() { return hall; }, get splash() { return splash.length; }, gl: !!prog };
// för omraden.js (spärrarna mellan områdena)
Object.defineProperties(window.__bat, { skala: { get: () => S }, S0: { get: () => S0 }, W: { get: () => W }, H: { get: () => H }, CY: { get: () => CY }, vkant: { get: () => VK }, redo: { get: () => !!D }, varld: { get: () => [KW * VE, KH * VE] }, tillVarld: { value: tillVarld } });
})();
