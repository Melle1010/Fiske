// ================= NATUREN I 3D-VYN: träd, buskar, vass, gräs, stenar, mark och himmel =================
// Varje träd är en bild av ett riktigt 3D-träd (natur/rita_natur.py), på en platta som alltid är vänd mot båten. Båten ligger still medan
// man fiskar, så det märks inte att de är platta, och de är mycket billigare att rita än träd av trianglar.
// Till varje bild finns sex ljus: hur trädet ser ut när solen står åt vänster, åt höger, ovanför, framför och bakom, och utan sol.
// Grafikkortet blandar dem efter var solen står, så att träden har rätt ljus och skugga hela dygnet (vikter() nedan).
//
// pov3d.js anropar bygg3D en gång, och sedan:
//   kandidater(x, y)     alla platser där något växer runt (x, y) i meter, räknas ut lite i taget (generator)
//   valj(x, y, h, kast)  väljer ut det som syns från båten, närmast först. h = båtens riktning, kast = åt vilket håll man kastar
//   ljus(...)            följer dag och natt
//   film(pa)             det höga grafikläget (film.js): skarpare bilder, skuggor och mer växtlighet
(() => {
const SEKTORER = 16;                      // allt runt båten delas i tårtbitar, så att bara de som kameran ser ritas
const RAD = 280, NARA = 75;               // meter: så långt bort finns träd, och så långt bort finns gräs, ris och stenar
const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const { hash, brus } = window.Vaxter;       // slumpen, och var träden står: samma skog som på kartan (vaxter.js)
const VN = window.Vaxter.natur, X = window.Vaxter;      // de andra världarnas natur (varldar/<id>/natur.js), null i Norden
const DEF = VN ? { VARLD: 1 } : {};

// ---------------- koden som delas av allt i naturen ----------------
// dis(): luften mellan ögat och det man ser, blåare och ljusare ju längre bort. Allt ljus räknas som riktigt ljus och blir färg med en rot sist.
const GEMENSAM = `
uniform vec3 uSol,uSolF,uHimF,uMarkF,uDisF,uKam;uniform float uDis,uT,uDim;
vec3 dis(vec3 c,vec3 w,float d){
 #ifdef FILM
 // solen lyser upp diset när man tittar åt dess håll, och tunn dimma ligger över vattnet på morgonen
 vec3 r=(w-uKam)/max(d,.01);float s=max(dot(r,uSol),0.),y0=max(uKam.y,0.),y1=max(w.y,0.),h=y1-y0;
 float m=abs(h)<.01?exp(-y0*.55):(exp(-y0*.55)-exp(-y1*.55))/(.55*h);
 vec3 f=uDisF+uSolF*(pow(s,8.)*.16+pow(s,40.)*.10);
 float q=1.-exp(-pow(d*uDis*1.15,1.2)-uDim*m*min(d,320.));return mix(c,f,q);
 #else
 return mix(c,uDisF,1.-exp(-pow(d*uDis,1.25)));
 #endif
}`;

const SKUGGA = `
#ifdef FILM
uniform highp sampler2D uSkugga;uniform mat4 uSkuggM;uniform float uSkuggPx;
float skugga(vec3 w,float e){
 vec3 p=(uSkuggM*vec4(w,1.)).xyz;if(p.x<.002||p.x>.998||p.y<.002||p.y>.998||p.z>1.)return 1.;
 float r=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.;
 for(int i=0;i<8;i++){float a=r+float(i)*2.39996,q=sqrt((float(i)+.5)/8.)*2.6*uSkuggPx;s+=step(p.z-e,texture2D(uSkugga,p.xy+vec2(cos(a),sin(a))*q).r);}
 vec2 k=smoothstep(0.,.08,p.xy)*smoothstep(1.,.92,p.xy);return mix(1.,s/8.,k.x*k.y);}
#endif`;

// ---------------- plattorna ----------------
const PLATTA_V = `
attribute vec4 aP,aR,aS,aF,aK0,aK1,aK2,aK3;
varying vec2 vUv;varying vec3 vL1,vF;varying vec3 vL2;varying vec4 vW;varying vec3 vH;
${GEMENSAM}
void main(){
 vec2 m=uKam.xz-aP.xz;float l=length(m);m/=max(l,.001);
 #ifdef SKUGGPASS
 m=normalize(uSol.xz);      // när skuggorna räknas ut är plattorna vända mot solen
 #endif
 vec3 hoger=vec3(m.y,0.,-m.x);float sp=sign(aS.x),b=abs(aS.x);
 // plattan följer växtens form (aK = vänster och höger kant på åtta höjder), så att det tomma runt om inte ritas
 float rad=position.z;vec4 kk=rad<1.5?aK0:rad<3.5?aK1:rad<5.5?aK2:aK3;vec2 ka=mod(rad,2.)<.5?kk.xy:kk.zw;float ix=mix(ka.x,ka.y,position.x),yy=position.y;
 #ifndef SKUGGPASS
 yy=max(yy,aP.w);             // det nedersta är skymt av träden framför och ritas inte
 #endif
 vec3 w=aP.xyz+hoger*((ix-.5)*b+aS.z)*sp+vec3(0.,yy*aS.y,0.);
 // vinden: toppen rör sig, roten står still
 float v=sin(uT*1.1+aP.x*.35+aP.z*.27)+.5*sin(uT*2.3+aP.x*.9);w+=hoger*v*aS.w*yy*yy;
 vUv=vec2(mix(aR.x,aR.z,ix),mix(aR.y,aR.w,yy));
 // solens riktning sedd från plattan, och hur mycket av varje ljus det blir
 vec3 s=vec3(dot(uSol,hoger)*sp,uSol.y,dot(uSol,vec3(m.x,0.,m.y)));
 vec3 a=max(vec3(dot(s,vec3(-.957,.172,.239)),dot(s,vec3(.957,.172,.239)),dot(s,vec3(-.047,.942,.330))),0.);vec2 f=max(vec2(dot(s,vec3(-.136,.408,.907)),dot(s,vec3(.09,.409,-.909))),0.);
 a*=a;f*=f;float t=1./max(a.x+a.y+a.z+f.x+f.y,.001);a*=t;f*=t;
 // inne i skogen når solen inte ner till marken
 float h=yy;vH=vec3(h,b*.5,1.-exp(-pow(l*uDis,1.25)));float sk=mix(1.,smoothstep(.12,.85,h),aF.w);vL1=a*sk;vL2=vec3(f*sk,mix(1.,.38+.62*h,aF.w));
 vF=aF.rgb;vW=vec4(w,l);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(w,1.);
}`;
const PLATTA_F = `
uniform sampler2D uBild,uLjusA,uLjusB;uniform vec2 uPx;uniform float uKantmjuk;
varying vec2 vUv;varying vec3 vL1,vF;varying vec3 vL2;varying vec4 vW;varying vec3 vH;
${GEMENSAM}${SKUGGA}
void main(){
 if(vW.y<0.)discard;
 vec2 uv=vUv;
 #ifdef SKUGGPASS
 if(texture2D(uBild,uv).a<.45)discard;gl_FragColor=vec4(1.);return;
 #endif
 #ifdef FILM
 float nara=smoothstep(60.,8.,vW.w)*smoothstep(.03,.4,vH.x);uv+=vec2(sin(uT*3.1+vW.y*2.7+vW.x*1.9),sin(uT*2.7+vW.x*3.3+vW.z*1.4))*nara*.00022;      // löven darrar
 #endif
 vec4 t=texture2D(uBild,uv,-.8);
 // på håll blir bilden mindre och kanterna luftigare än de ska: gör dem lite tätare igen
 vec2 q=uv*uPx,qx=dFdx(q),qy=dFdy(q);float a=t.a*(1.+max(0.,.5*log2(max(dot(qx,qx),dot(qy,qy))))*.13);
 a=uKantmjuk>0.?clamp((a-.40)/clamp(fwidth(a),.001,.6)+.5,0.,1.):a-.34;if(a<=.04)discard;
 vec4 l1=texture2D(uLjusA,uv,-.6);vec2 l2=texture2D(uLjusB,uv,-.6).rg;l1*=l1*1.69;l2*=l2*1.69;
 float sol=dot(l1.rgb,vL1)+l2.x*vL2.x,bak=l2.y*vL2.y;
 #ifdef FILM
 float s=skugga(vW.xyz+uSol*(vH.y+.25),.0004);s=mix(s,1.,.08);sol*=s;bak*=s;
 #endif
 vec3 ljus=uSolF*(vec3(sol)+vec3(1.25,1.12,.45)*bak)+(uHimF*(.62+.38*vH.x)+uMarkF*(1.-vH.x)*.5)*l1.a*vL2.z;
 vec3 c=t.rgb*vF*sqrt(ljus);
 c*=mix(.55,1.,smoothstep(.0,.10,vW.y));                                      // blött vid vattenytan
 #ifdef FILM
 c=dis(c,vW.xyz,vW.w);
 #else
 c=mix(c,uDisF,vH.z);      // luften (dis) är räknad i hörnen, för hela plattan är lika långt bort
 #endif
 gl_FragColor=vec4(c,a);
}`;

// ---------------- marken ----------------
const MARK_V = `
uniform vec3 uKam;uniform float uDis;attribute vec3 color,sort;varying vec3 vW,vN,vC,vS;varying vec2 vD;void main(){vW=position;vN=normal;vC=color;vS=sort;float d=distance(uKam,vW);vD=vec2(d,1.-exp(-pow(d*uDis,1.25)));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const MARK_F = `
uniform sampler2D uMark;varying vec3 vW,vN,vC,vS;varying vec2 vD;
#ifdef FILM
uniform sampler2D uGras,uSkog,uGrus,uBerg;uniform float uFin;
#endif
${GEMENSAM}${SKUGGA}
void main(){
 #ifdef SPEGEL
 if(vW.y<-.02)discard;
 #endif
 vec2 p=vW.xz;vec3 n=normalize(vN),c;
 float berg=smoothstep(.25,.75,vS.y+(1.-n.y)*1.4),grus=vS.x*(1.-berg);
 #ifdef FILM
 float d=distance(uKam,vW),v=texture2D(uMark,p*.021).r;
 vec3 gr=mix(texture2D(uGras,p*.62).rgb,texture2D(uGras,p.yx*.171).rgb,.4),sk=mix(texture2D(uSkog,p*.62).rgb,texture2D(uSkog,p.yx*.171).rgb,.4),gu=mix(texture2D(uGrus,p*.62).rgb,texture2D(uGrus,p.yx*.23).rgb,.25),be=mix(texture2D(uBerg,p*.31+p.yx*.05+vW.y*.2).rgb,texture2D(uBerg,p*.07).rgb,.5);
 float hg=dot(gu,vec3(.33));c=mix(gr*1.12,sk,smoothstep(.2,.6,vS.z+(v-.5)*.6));
 c=mix(c,be*1.2,berg);c=mix(c,gu*.92,smoothstep(.35,.65,grus+(hg-.5)*.5));c*=mix(vec3(1.),vC/max(dot(vC,vec3(.333)),.05)*.8+.2,.35)*(.75+.5*v);
 #ifdef VARLD
 // i de andra världarna bestämmer världens färger, och bilderna ger bara gräset, sanden och stenen sin yta
 float yt=mix(mix(dot(gr,vec3(.333))*3.97,dot(sk,vec3(.333))*4.25,smoothstep(.2,.6,vS.z+(v-.5)*.6)),dot(be,vec3(.333))*2.52,berg);
 yt=mix(yt,mix(1.,hg*1.96,uFin),smoothstep(.35,.65,grus+(hg-.5)*.5*uFin));c=vC*yt*(.80+.4*v)*mix(vec3(1.),c/max(dot(c,vec3(.333)),.03),.03+.19*smoothstep(-.02,.05,vC.g-vC.r));
 c*=1.-.24*smoothstep(.28,.48,1.-vC.b/max(vC.r,.05))*smoothstep(.20,.50,dot(vC,vec3(.333)));  // ljus varm jord bränner annars ut i solen och blir citrongul
 #endif
 c=mix(c,vC,smoothstep(.80,.90,min(vC.r,vC.b)));                             // snö
 #else
 vec3 a=texture2D(uMark,p*.55).rgb,b=texture2D(uMark,p.yx*.077).rgb;vec3 w=vec3(1.-max(berg,grus),grus,berg);
 c=vC*mix(dot(a,w)*2.,1.,smoothstep(20.,90.,vD.x)*.6)*(.55+.9*dot(b,w));
 #endif
 c*=mix(.58,1.,smoothstep(.02,.22,vW.y+.05*sin(p.x*1.7+p.y*2.3)));                                    // blöt närmast vattnet
 float sol=max(dot(n,uSol),0.);
 #ifdef FILM
 sol*=skugga(vW+n*.05,.0008)*mix(1.,.55,vS.z);
 #else
 sol*=mix(1.,.35,vS.z);
 #endif
 vec3 ljus=uSolF*sol+uHimF*(.55+.45*n.y)*mix(1.,.62,vS.z);
 #ifdef FILM
 gl_FragColor=vec4(dis(c*sqrt(ljus),vW,d),1.);
 #else
 gl_FragColor=vec4(mix(c*sqrt(ljus),uDisF,vD.y),1.);
 #endif
}`;

// ---------------- himlen: färgen från dygnet, molnen är en bild av uträknade moln (natur/moln.c) ----------------
const HIMMEL_V = `varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`;
const HIMMEL_F = `varying vec3 vD;uniform vec3 uSol,uMane,uSolF,uHor,uTopp,uUnder,uMoln,uMolnS,uMolnV;uniform float uT,uNatt,uKant,uRegn,uNorr;uniform sampler2D uMolnT;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(vD);float y=d.y;
 vec3 c=mix(uHor,uTopp,1.-exp(-max(y,0.)*3.1));
 c=mix(c,uUnder,smoothstep(.0,-.2,y));
 float s=max(dot(d,uSol),0.);
 c+=uSolF*(pow(s,1400.)*HETT+pow(s,90.)*.20+pow(s,9.)*.12);
 if(uKant>0.)c+=vec3(.55,.20,.04)*uKant*pow(s,3.)*smoothstep(.45,0.,abs(y));      // himlen glöder där solen går ner
 if(uNatt>0.&&y>0.){
  // stjärnor: himlen delas i rutor och en del av rutorna har en stjärna
  vec3 a=abs(d);vec2 q=a.x>a.y&&a.x>a.z?d.yz/a.x+vec2(3.,sign(d.x)):a.z>a.y?d.xy/a.z+vec2(sign(d.z),7.):d.xz/a.y+11.;q*=26.;
  vec2 i=floor(q);float k=h(i);
  if(k>.62){vec2 m=vec2(h(i+7.3),h(i+3.1))*.7+.15;float l=length(fract(q)-m),b=(k-.62)/.38;
   c+=vec3(.86,.92,1.)*uNatt*smoothstep(0.,.12,y)*(.35+.65*b*b)*(.8+.2*sin(uT*(1.+3.*b)+k*90.))*smoothstep(.045+.05*b*b,.0,l)*1.3;}
  if(uNorr>.01){      // norrsken (vader.js): tre gardiner som böljar, gröna nertill och lila upptill
   vec3 au=vec3(0.);float az=atan(d.z,d.x);
   for(int k=0;k<3;k++){float fk=float(k),u=az*(2.1+fk*.7)+fk*1.9,bo=.17+fk*.085+.075*sin(u*1.7+uT*.05)+.10*(n(vec2(u*2.3+uT*.04,fk*5.))-.5),hh=y-bo;
    float str=(.45+.55*n(vec2(u*13.+uT*.12,fk*3.)))*(.55+.45*n(vec2(u*41.-uT*.2,fk*9.))),tak=smoothstep(.15,.6,n(vec2(u*.9+fk*4.+uT*.015,2.)));
    vec3 fa=mix(vec3(.16,1.,.52),vec3(.50,.22,.95),smoothstep(.06,.34,hh));fa=mix(fa,vec3(.55,1.,.62),smoothstep(.035,.0,abs(hh-.012))*.6);
    au+=fa*smoothstep(-.012,.02,hh)*exp(-max(hh,0.)*(5.2+fk*1.5))*str*tak*(1.05-fk*.22);}
   c+=au*uNatt*uNorr*1.15*smoothstep(.0,.10,y);}
  // månen: en ljus skiva med mörkare fläckar och ett sken runt om
  float o=dot(d,uMane);
  if(o>.6){float w=acos(min(o,1.));c+=vec3(.45,.58,.85)*uNatt*(exp(-w*9.)*.42+exp(-w*2.6)*.10);
   vec3 ma=vec3(.98,.96,.88)*(.80+.24*n(d.xy*38.+d.zz*31.));c=mix(c,ma*MANE,uNatt*smoothstep(.043,.039,w));}}
 if(y>.0){
  float e=pow(asin(min(y,1.))*.63662,.66667),r=atan(d.z,d.x)*.159155+uT*.00006;
  vec4 m=textureLod(uMolnT,vec2(r,e*.997+.0015),0.);
  if(uRegn>.0){vec2 q=d.xz/(y+.16);float v=n(q*1.1+3.)*.5+n(q*2.3+9.)*.3+n(q*5.1)*.2;m=mix(m,vec4(.72+.28*smoothstep(.3,.6,v),vec3(smoothstep(.25,.75,v)*.75)),uRegn);}      // regnmoln över hela himlen
  float l=dot(m.gba,uMolnV)*1.6;
  // långt bort ligger luften framför molnen
  vec3 f=mix(uHor,uMolnS*.72+uMoln*l*.48,smoothstep(.0,.16,y)*.55+.45);f+=uSolF*m.r*(1.-m.r)*pow(s,24.)*1.2;
  c=mix(c,f,m.r*smoothstep(.0,.05,y)*(1.-.08*uNatt));}
 gl_FragColor=vec4(c,1.);}`;

// ---------------- vattnet: spegelbilden av stranden och himlen, krusningar, solglitter och grunt vatten vid stranden ----------------
const VATTEN = `varying vec3 vW;uniform sampler2D uSpegel,uVag,uDjup;uniform vec2 uRes,uVarld;uniform vec3 uDjupF,uTon,uSolV;uniform vec4 uKust;uniform float uSkatt,uRegn;
#ifdef FILM
uniform sampler2D uGrus;
#endif
#ifdef VARLD
uniform vec3 uAbs,uBotten,uKor1,uKor2;uniform float uRev,uFin;      // hur vattnet släpper igenom ljus, bottens färg och korallerna på den (N.vattenVid)
#endif
${GEMENSAM}${SKUGGA}
void main(){
 vec2 p=vW.xz;float dist=length(uKam-vW);
 // tre lager krusningar som rör sig åt olika håll. De finaste syns bara nära (längre bort blir de flimmer)
 vec2 a=texture2D(uVag,p*.021+vec2(uT*.0075,uT*.0046)).rg-.5,b=texture2D(uVag,mat2(.83,-.56,.56,.83)*p*.074-vec2(uT*.0150,-uT*.0112)).rg-.5,f=texture2D(uVag,mat2(.35,.94,-.94,.35)*p*.27+vec2(-uT*.034,uT*.041)).rg-.5;
 vec2 g=a*.17+b*.20*smoothstep(170.,20.,dist)+f*.17*smoothstep(34.,3.,dist);
 #ifdef FILM
 g*=.86;g+=(texture2D(uVag,mat2(-.71,.71,-.71,-.71)*p*.83+vec2(uT*.09,-uT*.07)).rg-.5)*.13*smoothstep(16.,1.5,dist);
 float lugn=smoothstep(.35,.65,texture2D(uVag,p*.0047+uT*.0006).b);g*=mix(.42,1.12,lugn);                                        // vinden drar över sjön i stråk
 #endif
 if(uRegn>.0&&dist<42.)for(int k=0;k<4;k++){      // ringar där regnet slår ner
  float fk=float(k);vec2 q=mat2(.8,.6,-.6,.8)*p*(2.5+fk*.8)+fk*7.31,i=floor(q);float hh=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453),tt=fract(uT*.8+hh*7.);if(fract(hh*91.7)>uRegn)continue;
  vec2 c0=fract(q)-.5-(vec2(fract(hh*17.3),fract(hh*43.7))-.5)*.45;float r=length(c0),R=tt*.42;g+=c0/max(r,.01)*sin((r-R)*58.)*smoothstep(.075,.0,abs(r-R))*(1.-tt)*.30*smoothstep(42.,3.,dist);}
 vec3 n=normalize(vec3(-g.x,1.,-g.y)),v=(uKam-vW)/dist;
 float dj=texture2D(uDjup,p/uVarld).r;                                        // djupet från terrängen (0 = strand, 1 = 4 m eller djupare)
 float nv=max(dot(n,v),0.),fr=.02+.98*pow(1.-nv,5.);
 vec2 su=gl_FragCoord.xy/uRes,sd=vec2(n.x*v.z-n.z*v.x,(n.x*v.x+n.z*v.z)*1.7)*(.16/(1.+dist*.018)+.05)*vec2(uRes.y/uRes.x,1.);
 vec3 sp=texture2D(uSpegel,clamp(su+sd,.002,.998)).rgb;
 // i ett kustområde (kuster.js) och på guld och diamant har vattnet runt båten områdets färg
 float ku=uKust.a>0.?uKust.a*smoothstep(17.,9.,dist+(texture2D(uVag,p*.013+uT*.0014).b-.5)*7.):0.;
 #ifdef FILM
 // spegelbilden dras ut på höjden, mer ju längre bort (många små vågor i varje punkt)
 float dr=.006+.016*smoothstep(4.,90.,dist);sp=sp*.4+texture2D(uSpegel,clamp(su+sd*1.25+vec2(0.,dr),.002,.998)).rgb*.3+texture2D(uSpegel,clamp(su+sd*.75-vec2(0.,dr),.002,.998)).rgb*.3;
 // ljuset som går ner i vattnet: botten med solkatter där det är grunt, och vattnets egen färg på djupet
 float sk=skugga(vW,.0006),D=dj*4.;vec3 rf=refract(-v,n,.75);float ner=max(-rf.y,.35);vec2 bp=p+rf.xz/ner*D;float D2=texture2D(uDjup,bp/uVarld).r*4.,vag=D2/ner+D2*.8;
 vec3 bo=texture2D(uGrus,bp*.42).rgb;
 #ifdef VARLD
 bo=vec3(mix(1.,dot(bo,vec3(.65)),uFin))*uBotten;float dy1=texture2D(uVag,bp*.031).b*.6+texture2D(uVag,bp.yx*.093+.4).b*.4;
 if(uRev>0.){vec2 kn=texture2D(uVag,bp*.33).rg;float re=smoothstep(.60-.18*uRev,.64-.16*uRev,dy1+(kn.x-.5)*.22)*smoothstep(.5,1.3,D2);bo=mix(bo,mix(uKor1,uKor2,smoothstep(.42,.6,texture2D(uVag,bp*.11+.2).b))*(.45+1.1*kn.y),re);}
 bo*=bo*.95;
 #else
 bo*=bo*vec3(.95,.86,.62);
 #endif
 vec2 kp=bp*.19;float k1=texture2D(uVag,kp+uT*.017).b,k2=texture2D(uVag,kp.yx*1.13-uT*.013).b,ka=pow(max(1.-abs(k1-k2)*3.2,0.),7.)*exp(-D2*1.1);
 
 #ifdef VARLD
 vec3 abs1=uAbs;const vec3 spr=vec3(.46,.42,.36);
 #else
 const vec3 abs1=vec3(.95,.62,.92),spr=vec3(.34,.42,.34);
 #endif
 vec3 T=exp(-vag*abs1),in1=uSolF*(.6+ka*1.7)*sk+uHimF,dj2=uDjupF*uDjupF*spr+vec3(.004,.010,.008);
 vec3 kr=(bo*T*in1*.55+dj2*(1.-T)*(uSolF*(.35+.45*max(dot(n,uSol),0.))*mix(.55,1.,sk)+uHimF*.9))*(1.-fr);
 vec3 kf=pow(uKust.rgb,vec3(1.3));kr=mix(kr,(kr*.35+kf*(uSolF*.27*mix(.55,1.,sk)+uHimF*.40)*(.75+ka*.9))*(1.-fr),ku);
 vec3 c=sqrt(kr+sp*sp*mix(vec3(1.),kf,ku*.85)*clamp(fr*1.12+.01,0.,1.));
 vec3 r=reflect(-v,n);float s=max(dot(r,uSol),0.);
 // solglitter: små speglar som blänker till, tätare mot solen
 vec2 gl=texture2D(uVag,p*1.9+vec2(uT*.13,-uT*.10)).rg-.5+texture2D(uVag,p.yx*2.7-vec2(uT*.17,uT*.08)).rg-.5;vec3 n2=normalize(n+vec3(gl.x,0.,gl.y)*.34*smoothstep(120.,6.,dist));float s2=max(dot(reflect(-v,n2),uSol),0.);
 // där träden speglas når inte solen fram
 float fritt=mix(1.,.12+.88*smoothstep(.10,.42,dot(sp,vec3(.3,.59,.11))),smoothstep(.45,.9,uSolF.x));
 c=sqrt(c*c+uSolF*sk*fritt*min(pow(s2,2200.)*14.+pow(s,700.)*1.1+pow(s,60.)*.045,7.)*mix(1.,.55,smoothstep(.35,.05,uSol.y)));
 #else
 // vattnets egen färg: mörkt och klart ute på djupet, brunt och ljusare där det är grunt
 #ifdef VARLD
 // så mycket av botten som syns igenom, färgat av vattnet. Reven är mörkare fläckar på den
 float D=dj*4.;vec3 T=exp(-D*1.9*uAbs),bo=uBotten;if(uRev>0.){float dy1=texture2D(uVag,p*.031).b*.6+texture2D(uVag,p.yx*.093+.4).b*.4;bo=mix(bo,(uKor1+uKor2)*.5,smoothstep(.58-.18*uRev,.66-.16*uRev,dy1)*smoothstep(.5,1.3,D));}
 vec3 kropp=mix(mix(uDjupF*.62+vec3(.04,.05,.03),uDjupF*.50+vec3(.0,.012,.02),smoothstep(.1,.8,dj)),bo*.80,T);
 #else
 const vec3 grund=vec3(.40,.37,.26);const float dj0=.30;
 vec3 kropp=mix(grund,mix(uDjupF*.62+vec3(.04,.05,.03),uDjupF*.50+vec3(.0,.012,.02),smoothstep(.1,.8,dj)),smoothstep(.0,dj0,dj));
 #endif
 kropp=mix(kropp,uKust.rgb*1.3,ku);kropp*=(.66+.42*max(dot(n,uSol),0.)+g.y*.5)*uTon;
 vec3 c=mix(kropp,sp,clamp(fr*1.25+.035,0.,.95));
 vec3 r=reflect(-v,n);float s=max(dot(r,uSol),0.);c+=uSolV*(pow(s,900.)*2.6+pow(s,90.)*.14);
 #endif
 // guld och diamant glittrar: en liten glimt i varje ruta, som tänds och slocknar
 if(uSkatt>0.){vec2 q=p*1.9+g*1.6,i=floor(q),e=fract(q)-.5;float h=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453);e-=(vec2(fract(h*17.3),fract(h*41.7))-.5)*.5;
  c+=(uSkatt>1.5?vec3(.85,.97,1.)+.35*cos(vec3(0.,2.1,4.2)+h*40.):vec3(1.,.84,.4))*(pow(max(0.,sin(uT*(1.1+h*1.5)+h*50.)),10.)*smoothstep(.2,.02,length(e))*1.1*ku);}
 c+=vec3(.75,.80,.80)*uTon*smoothstep(.055,.0,dj+f.x*.05+.012*sin(uT*.9+p.x*.6+p.y*.5))*.20;                                 // en tunn ljus rand mot stranden
 gl_FragColor=vec4(dis(c,vW,dist),1.);}`;

// ---------------- båten i filmgrafiken: fina träfibrer, lack som speglar himlen, och skuggor från relingen, tofterna och den som sitter i den ----------------
const BATKOD = `
#ifdef FILM
varying vec3 vV;uniform vec3 uKam,uSolF,uHimF;uniform highp sampler2D uBatSk;uniform mat4 uBatM;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float batSkugga(vec3 n){
 if(uEgen<.5)return 1.;vec3 q=(uBatM*vec4(vP,1.)).xyz;if(q.x<.0||q.x>1.||q.y<.0||q.y>1.)return 1.;
 float r=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.;for(int i=0;i<12;i++){float a=r+float(i)*2.39996,k=sqrt((float(i)+.5)/12.)*.0052;s+=step(q.z-.0045,texture2D(uBatSk,q.xy+vec2(cos(a),sin(a))*k).r);}return s/12.;}
vec3 batFilm(vec3 farg,vec3 ut,vec3 n,float brant,float metall){
 vec3 v=normalize(uKam-vV);if(dot(n,v)<0.)n=-n;
 // fibrer i träet, längs båten
 float x=vP.x*100.,z=mix(vP.z,vP.y,brant)*100.,f=n2(vec2(x*.35,z*9.+n2(vec2(x*.06,z*.7))*5.))*.6+n2(vec2(x*1.4,z*27.))*.4,nara=smoothstep(3.2,.8,distance(uKam,vV));
 farg*=mix(1.,.80+.36*f,nara*mix(.35,1.,uPlank));n=normalize(n+vec3(0.,0.,(f-.5)*.16*nara));
 float s=batSkugga(n),nl=max(dot(n,uSol),0.);vec3 a=farg*farg;a=mix(a,vec3(dot(a,vec3(.3,.59,.11))),.12)*.72;
 // lågt i båten når himlens ljus inte fram lika bra
 float oppet=mix(1.,.45+.55*smoothstep(-.02,.48,vP.y),uEgen);
 vec3 l=a*(uSolF*nl*s*.50+uHimF*(.42+.50*max(n.y,0.))*oppet+uSolF*.05*oppet*vec3(1.1,.9,.65));
 vec3 r=reflect(-v,n);float fr=mix(.035,.30,metall)+.60*pow(1.-max(dot(n,v),0.),5.);
 l+=uHimF*fr*(.6+.9*max(r.y,0.))*oppet*1.1+uSolF*s*(pow(max(dot(r,uSol),0.),70.)*.16+pow(max(dot(r,uSol),0.),12.)*.022)*(.55+.9*f);
 return sqrt(l);}
#endif`;

// ---------------- vad som växer var ----------------
// Listan byggs lite i taget. Varje sak: x, y (meter), höjd över vattnet, sort, skala, färg och hur djupt inne i skogen den står.
const STARR = ['starr1', 'starr1', 'starr2'], STENAR = ['sten1', 'sten2', 'sten3'];
const VINDEN = { gran: .05, tall: .10, bjork: .16, al: .10, buske: .04, vass: .10, dun: .08, starr: .05, kant: .012, bunke: .02, sten: 0, stock: 0 };
if (VN) Object.assign(VINDEN, VN.vind);
// det som inte får stå mellan båten och flötet, och träden som man ser igenom (palmer, träd med hög stam): de skymmer inte det som är bakom
const STORT = new Set(VN ? VN.miljoer.flatMap(m => [...m.vass, ...(m.ivatten || []), ...m.vattenkant]).map(s => s[0]) : ['vass1', 'vass2', 'dun', 'starr1']), LUFTIG = new Set(VN ? VN.luftiga : []);
const ur = (lista, k) => lista[Math.min(lista.length - 1, Math.floor(k * lista.length))];

window.Natur = { bygg3D(THREE, h) {
  const { scene, karta, strand, hojdVid, varld, U } = h;
  const V3 = (...x) => new THREE.Vector3(...x), ATLAS = VN ? window.VARLD.data.naturatlas : window.NATURATLAS;
  const vag = namn => VN && /^(vanlig|film)-(farg|tack|ljus)/.test(namn) ? window.VARLD.bild('natur/' + namn + '.webp') : 'img/natur/' + namn + '.webp';      // moln och mark är samma överallt
  const N = { klar: false, filmKlar: false, film: false };

  // ---------- gemensamma värden ----------
  const G = { uSol: { value: h.SOL }, uSolF: { value: V3(1, 1, 1) }, uHimF: { value: V3(1, 1, 1) }, uMarkF: { value: V3(1, 1, 1) }, uDisF: { value: V3(.8, .89, .96) }, uKam: { value: V3() }, uDis: { value: 1 / 520 }, uT: { value: 0 }, uDim: { value: 0 }, uRegn: { value: 0 }, uNorr: { value: 0 } };
  const SK = { uSkugga: { value: null }, uSkuggM: { value: new THREE.Matrix4() }, uSkuggPx: { value: 1 / 2048 } };
  const enfarg = (...f) => { const t = new THREE.DataTexture(new Uint8Array(f), 1, 1, THREE.RGBAFormat); t.needsUpdate = true; return t; }, tom = enfarg(128, 128, 128, 255), klarHimmel = enfarg(0, 0, 0, 0);

  // ---------- bilderna ----------
  // Färg och täckning är varsin fil (webp med genomskinlighet blir fel på vissa telefoner). Grafikkortet slår ihop dem till en bild.
  // De packas upp vid sidan av spelet (createImageBitmap) när telefonen kan det, och läggs in en i taget, så att båten aldrig hackar.
  const APPLE = window.Film ? window.Film.APPLE : 0, packar = !!window.createImageBitmap && !(APPLE > 0 && APPLE < 17), andas = () => new Promise(ok => setTimeout(ok, 25));
  const rak = t => { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; };
  const laddaVanligt = namn => new Promise((ok, fel) => new THREE.TextureLoader().load(vag(namn), t => ok(rak(t)), undefined, () => fel(new Error('img/natur/' + namn))));
  // hämtar filen, och svarar med en funktion som packar upp den. En uppackad bild är hundra gånger större än filen
  const hamtaFil = namn => packar ? fetch(vag(namn)).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); })
    .then(b => () => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(im => { const t = rak(new THREE.Texture(im)); t.flipY = false; t.needsUpdate = true; return t; }).catch(() => laddaVanligt(namn)))
    .catch(() => () => laddaVanligt(namn)) : Promise.resolve(() => laddaVanligt(namn));
  // Stora bilder läggs in en remsa i taget. En bild på 4096 x 4096 är 67 MB, och på en gång stannar både spelet och grafikkortet medan den kopieras
  const REMSA = 1.1e6;                         // så många punkter åt gången
  async function laggIn(R, packaUpp) {         // in i grafikminnet, och bort ur telefonens
    const t = await packaUpp(), im = t.image, w = im.width, h = im.height, gl = R.getContext(), v = varv; await andas();
    if (w * h <= REMSA || APPLE || !gl.texStorage2D || !im.close) { t.userData = { w, h }; R.initTexture(t); if (im.close) im.close(); return t; }
    const yta = new THREE.WebGLRenderTarget(w, h, { type: THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }), ut = yta.texture, bit = Math.max(16, Math.floor(REMSA / w)); R.initRenderTarget(yta);
    for (let y = 0; y < h; y += bit) {
      if (y) await andas(); if (v !== varv || gl.isContextLost()) { im.close(); throw new Error('grafikkortet började om'); }
      R.state.activeTexture(gl.TEXTURE0); R.state.bindTexture(gl.TEXTURE_2D, R.properties.get(ut).__webglTexture);
      for (const [k, x] of [[gl.UNPACK_FLIP_Y_WEBGL, false], [gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false], [gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE], [gl.UNPACK_ALIGNMENT, 4], [gl.UNPACK_SKIP_ROWS, y]]) R.state.pixelStorei(k, x);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, Math.min(bit, h - y), gl.RGBA, gl.UNSIGNED_BYTE, im); R.state.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); R.state.unbindTexture();
    }
    im.close(); ut.userData = { w, h, yta }; return ut;
  }
  const slang = t => (t.userData.yta || t).dispose();             // ytan måste med, annars ligger bilden kvar i grafikminnet
  const hopKam = new THREE.PerspectiveCamera(), hopGeo = new THREE.PlaneGeometry(2, 2), hopMat = kod => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: null }, b: { value: null }, vand: { value: 0 } }, vertexShader: 'varying vec2 v;uniform float vand;void main(){v=vec2(uv.x,mix(uv.y,1.-uv.y,vand));gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D a,b;void main(){${kod}}` });
  const HOP = { farg: hopMat('gl_FragColor=vec4(texture2D(a,v).rgb,texture2D(b,v).r);'), ljus: hopMat('gl_FragColor=vec4(texture2D(a,v).rgb,texture2D(b,v).b);'), moln: hopMat('gl_FragColor=vec4(texture2D(b,v).r,texture2D(a,v).rgb);'), rak: hopMat('gl_FragColor=vec4(texture2D(a,v).rgb,1.);') };
  const hopScen = new THREE.Scene(), hopYta = new THREE.Mesh(hopGeo, HOP.farg); hopYta.frustumCulled = false; hopScen.add(hopYta);
  function slaIhop(R, sort, a, b, upprepa) {              // a och b är två bilder som blir en
    const m = HOP[sort], { w, h: hh } = a.userData, rt = new THREE.WebGLRenderTarget(w, hh, { type: THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: sort !== 'moln', minFilter: sort === 'moln' ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: upprepa > 1 ? 2 : 1 });
    if (upprepa) { rt.texture.wrapS = THREE.RepeatWrapping; if (upprepa > 1) rt.texture.wrapT = THREE.RepeatWrapping; }
    m.uniforms.a.value = a; m.uniforms.b.value = b || a; m.uniforms.vand.value = a.flipY ? 0 : 1; hopYta.material = m;
    const f = R.getRenderTarget(); R.setRenderTarget(rt); R.render(hopScen, hopKam); R.setRenderTarget(f);
    rt.texture.userData.yta = rt; return rt.texture;
  }
  N.slapp = slang;
  N.upprepad = t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 2; t.needsUpdate = true; return t; };

  // ---------- material ----------
  const plattMat = spegel => {
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: PLATTA_V, fragmentShader: PLATTA_F, uniforms: { ...G, ...SK, uBild: { value: tom }, uLjusA: { value: tom }, uLjusB: { value: tom }, uPx: { value: new THREE.Vector2(1, 1) }, uKantmjuk: { value: spegel ? 0 : 1 } } });
    if (!spegel) m.alphaToCoverage = true; return m;
  };
  const platt = plattMat(false), plattS = plattMat(true);      // plattS = i spegelbilden i vattnet
  const markU = { ...G, ...SK, uMark: { value: tom }, uGras: { value: tom }, uSkog: { value: tom }, uGrus: { value: tom }, uBerg: { value: tom }, uFin: { value: 1 } };
  N.markMat = new THREE.ShaderMaterial({ vertexShader: MARK_V, fragmentShader: MARK_F, uniforms: markU, defines: { ...DEF } });
  N.markMat.userData.spegel = new THREE.ShaderMaterial({ vertexShader: MARK_V, fragmentShader: MARK_F, uniforms: markU, defines: { SPEGEL: 1, ...DEF } });      // i spegelbilden: inget under vattenytan
  N.himmelMat = uniforms => { const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, defines: { HETT: '3.', MANE: '1.' }, uniforms: { ...uniforms, uRegn: G.uRegn, uNorr: G.uNorr, uMolnT: { value: klarHimmel }, uMolnV: { value: V3(1, 0, 0) } }, vertexShader: HIMMEL_V, fragmentShader: HIMMEL_F }); N.himmel = m; return m; };
  N.VATTEN = VATTEN; N.BATKOD = BATKOD; N.BAT = { uKam: G.uKam, uSolF: G.uSolF, uHimF: G.uHimF, uBatSk: { value: tom }, uBatM: { value: new THREE.Matrix4() } }; N.GEMENSAM = GEMENSAM; N.SKUGGA = SKUGGA; N.G = G; N.SK = SK; N.tom = tom;

  // ---------- var allt växer ----------
  let lista = [], mitt = null;
  const nyLista = () => ({ x: [], y: [], z: [], sort: [], sk: [], r: [], g: [], b: [], djup: [] });
  const lagg = (L, sort, x, y, z, sk, djup, r = 1, g = 1, b = 1) => { L.x.push(x); L.y.push(y); L.z.push(z); L.sort.push(sort); L.sk.push(sk); L.djup.push(djup); L.r.push(r); L.g.push(g); L.b.push(b); };
  N.mitt = () => mitt;
  N.kandidater = function* (cx, cy) {
    const L = nyLista(), STEG = window.Vaxter.STEG, [VX, VY] = varld();
    for (let gy = Math.floor((cy - RAD) / STEG); gy <= (cy + RAD) / STEG; gy++) {
      yield;
      for (let gx = Math.floor((cx - RAD) / STEG); gx <= (cx + RAD) / STEG; gx++) {
        const [x, y] = window.Vaxter.plats(gx, gy), avst = Math.hypot(x - cx, y - cy);
        if (avst > RAD || x < 0 || y < 0 || x > VX || y > VY) continue;
        const d = strand(x / U, y / U) * U;
        if (VN) { if (d < 3) trad(L, gx, gy); if (d > .4 && avst < 190) iVattnet(L, gx, gy, x, y, d); }
        else if (d < -2.2) trad(L, gx, gy);
        else if (d > .4 && avst < 190) {                    // vass i grunt vatten vid stranden
          const V = karta('vatten', x / U, y / U)[0]; if (V < .3) continue;
          for (let k = 0; k < 3; k++) {
            if (hash(gx * 5 + k, gy * 3 + 8) > V * .78) continue;
            const a = hash(gx * 7 + k, gy) * 6.28, r = .5 + hash(gx, gy * 3 + k) * 1.5, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r, dd = strand(px / U, py / U) * U; if (dd < .1) continue;
            const v = hash(k + 3, gy * 7 + gx), dun = dd < 2.2 && brus(px * .11, py * .11) > .62; lagg(L, dun ? 'dun' : v < .5 ? 'vass1' : 'vass2', px, py, -.12, .82 + .34 * hash(gx + k, gy), 0, .88 + .22 * v, .92 + .12 * v, .9);
          }
        }
        if (avst < NARA && d < 2.6 && d > -17) (VN ? markenV : marken)(L, gx, gy, STEG);
      }
    }
    if (VN && window.TWIST && window.TWIST.trad3D) window.TWIST.trad3D(cx, cy, RAD, (...q) => lagg(L, ...q));      // träd som världens eget påhitt ställer i vattnet (varldar/<id>/twist.js)
    lista = L; mitt = { x: cx, y: cy };
  };
  const strandM = (x, y) => strand(x / U, y / U) * U, terrangM = (x, y) => karta('terrang', x / U, y / U);
  function trad(L, gx, gy) {
    const t = window.Vaxter.trad(gx, gy, strandM, terrangM); if (t) lagg(L, t.sort, t.x, t.y, hojdVid(t.x, t.y) - .12, t.sk, t.djup, t.r, t.g, t.b);
  }
  function marken(L, gx, gy, STEG) {
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const u = gx * 3 + i, w = gy * 3 + j, x = (u + .15 + .7 * hash(u + 5, w)) * STEG / 3, y = (w + .15 + .7 * hash(w + 5, u)) * STEG / 3, land = -strand(x / U, y / U) * U;
      if (land < -1.3 || land > 16) continue;
      const k = hash(u * 3 + 7, w * 5 + 1), z = Math.max(-.12, hojdVid(x, y)) - .05, v = .84 + .3 * hash(w, u + 2), sten = brus(x * .09 + 20, y * .09), T = karta('terrang', x / U, y / U), st = .7 + .6 * hash(u + 1, w + 1);
      if (land < 2.4 && k < .02 + .55 * sstep(.52, .8, sten)) { lagg(L, ur(STENAR, hash(u, w + 9)), x, y, z - .06, (.45 + .75 * hash(u + 9, w) ** 2) * (land < 0 ? .8 : 1), 0, v, v, v); if (hash(w, u) < .5) continue; }
      if (land < .15) { if (k > .72) lagg(L, 'starr1', x, y, -.08, st * 1.15, 0, v, v, v); continue; }
      if (land < 4.5) {
        if (k > .93 && T[0] > .1) lagg(L, k > .965 ? 'buske1' : 'buske2', x, y, z, .7 + .6 * hash(u, w + 4), .1, v, v, v);
        else if (k > .925 && k < .93) lagg(L, 'stock', x, y, z, .8 + .4 * hash(u + 2, w), 0, v, v, v);
        else if (k < lerp(.75, .5, sten)) lagg(L, ur(STARR, hash(w + 3, u + 1)), x, y, z, st, .1, v * lerp(1, 1.1, sten), v, v * .95);
      } else if (T[1] < .4) {
        const skog = sstep(.12, .45, T[0]);
        if (k < .12 + .22 * skog) lagg(L, k % .02 < .01 ? 'kant1' : 'kant2', x, y, z, .55 + .6 * hash(u + 2, w), .35 * skog, v, v, v);
        else if (k < .54 + .08 * skog) lagg(L, 'bunke', x, y, z, .7 + .5 * hash(u + 2, w), .3 * skog, v, v, v);
        else if (k < .80 - .2 * skog) lagg(L, ur(STARR, hash(w + 3, u + 1)), x, y, z, st, .2 * skog, v, v, v);
        else if (k > .985) lagg(L, 'buske2', x, y, z, .6 + .5 * hash(u, w + 4), .3 * skog, v, v, v);
      }
    }
  }

  // ---------- de andra världarna: vad som växer där står i varldar/<id>/natur.js ----------
  const sattV = (L, [sort, , s0, s1, t], x, y, z, q, v, djup = 0) => lagg(L, sort, x, y, z, s0 + (s1 - s0) * q, djup, v * (t ? t[0] : 1) * X.ton[0], v * (t ? t[1] : 1) * X.ton[1], v * (t ? t[2] : 1) * X.ton[2]);
  function iVattnet(L, gx, gy, x, y, d) {
    const m = X.miljoVid(x, y, hash(gx + 27, gy + 91)), [V, , salt] = karta('vatten', x / U, y / U);
    if (V >= .2 && m.vass.length && salt < .6) for (let k = 0; k < 3; k++) {
      if (hash(gx * 5 + k, gy * 3 + 8) > V * .78 * (m.vasstat || 1)) continue;
      const a = hash(gx * 7 + k, gy) * 6.28, r = .5 + hash(gx, gy * 3 + k) * 1.5, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r, dd = strand(px / U, py / U) * U; if (dd < .1) continue;
      sattV(L, X.val(m.vass, hash(k + 3, gy * 7 + gx), px, py), px, py, -.12, hash(gx + k, gy), .88 + .2 * hash(k + 3, gy * 7 + gx));
    }
    if (m.flyter.length && salt < .3 && d > .9) { const falt = m.falt ? sstep(.62 - .25 * m.falt, .74 - .25 * m.falt, brus(x * .05 + 40, y * .05)) * sstep(.02, .10, V) : 0; if (hash(gx + 13, gy * 5) < Math.max(sstep(.05, .16, V) * .3, falt * .6)) sattV(L, X.val(m.flyter, hash(gx, gy + 3), x, y), x, y, .01, hash(gx + 2, gy), .9 + .15 * hash(gx, gy)); }
  }
  function markenV(L, gx, gy, STEG) {
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const u = gx * 3 + i, w = gy * 3 + j, x = (u + .15 + .7 * hash(u + 5, w)) * STEG / 3, y = (w + .15 + .7 * hash(w + 5, u)) * STEG / 3, land = -strand(x / U, y / U) * U;
      if (land < -1.3 || land > 16 || X.iFallet(x, y)) continue;
      const m = X.miljoVid(x, y, hash(u + 27, w + 91)), k = hash(u * 3 + 7, w * 5 + 1), z = Math.max(-.12, hojdVid(x, y)) - .05, v = .86 + .26 * hash(w, u + 2), sten = brus(x * .09 + 20, y * .09), T = karta('terrang', x / U, y / U);
      if (land < 2.4 && m.sten.length && k < (.02 + .55 * sstep(.52, .8, sten)) * m.stentat) { sattV(L, X.val(m.sten, hash(u, w + 9), x, y), x, y, z - .06, hash(u + 9, w) ** 2 * (land < 0 ? .7 : 1), v); if (hash(w, u) < .5) continue; }
      if (land < .15) { if (k > .72 && m.vattenkant.length) sattV(L, X.val(m.vattenkant, hash(w, u + 9), x, y), x, y, -.08, hash(u + 1, w + 1), v); continue; }
      if (T[1] > .4 && land > 4.5) { if (k > .93 && m.sten.length) sattV(L, X.val(m.sten, hash(u, w + 9), x, y), x, y, z - .06, hash(u + 9, w), v); if (k > .3) continue; }
      const skog = sstep(.12, .45, T[0]), Q = land < 4.5 ? m.kant : T[2] > .3 && m.mjuk ? m.mjuk : hash(u + 51, w + 7) < skog ? m.golv : m.oppet;
      let q = hash(w * 7 + 3, u * 3 + 11) / (1 - .85 * X.oknen(T) * sstep(2, 6, land)); for (const s of Q) if ((q -= s[1]) < 0) { sattV(L, s, x, y, z, hash(u + 2, w), v, .3 * skog * sstep(3, 8, land)); break; }
    }
  }
  // markens färg i ett hörn av terrängen. c = färgen som fylls i, svaret är [grus eller sand, berg, skogsmark]
  if (VN) {
    const w = [], P = VN.miljoer.map(m => ({ ...VN.farg, ...m.farg })), slag = [0, 0, 0], bl2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
    N.markfarg = (c, x, y, d, T, n) => {
      X.vikterVid(x, y, w); let r = 0, g = 0, b = 0; const L = -d; slag[0] = slag[1] = slag[2] = 0;
      for (let i = 0; i < P.length; i++) {
        const v = w[i]; if (v < .01) continue; const p = P[i]; let f, grus = 1, berg = 0, skog = 0;
        if (d > 0) f = p.BOTTEN.map(q => q * .62 * (.8 + .3 * n));
        else {
          const sn = p.SANDIG + brus(x * .06 + 8, y * .06) * .9 - .45, s1 = 1 - sstep(.8, 2.6 + n * 3.4 + 4 * Math.max(0, p.SANDIG), L); let sa = bl2(p.SAND2, p.SAND1, klamp(sn, 0, 1)); berg = sstep(.22, .42, T[1] + (n - .5) * .25); skog = sstep(.12, .5, T[0]);
          f = bl2(bl2(p.GRAS1, p.GRAS2, sstep(.3, .7, n)), p.TORRT, sstep(.45, .8, brus(x * .11 + 3, y * .11)) * .5); if (p.OKEN1) f = bl2(f, bl2(p.OKEN1, p.OKEN2, n), X.oknen(T)); f = bl2(f, bl2(p.MYR1, p.MYR2, n), sstep(.15, .6, T[2]) * .8); f = bl2(f, p.SKOG.map(q => q * 1.5), skog * .75);
          const st = p.STEN.map(q => q * .95 * (.85 + .3 * brus(x * .3, y * .3))); f = bl2(f, st, berg); f = bl2(f, p.SNO3 || [.94, .96, .99], sstep(.72, .82, T[1] - (p.SNOGRANS || 0) + (n - .5) * .15)); f = bl2(f, bl2(sa, st, berg), s1); grus = s1; skog *= (1 - s1) * (1 - berg);
        }
        r += f[0] * v; g += f[1] * v; b += f[2] * v; slag[0] += grus * v; slag[1] += berg * v; slag[2] += skog * v;
      }
      c.setRGB(r, g, b); return slag;
    };
    // hur högt land och berg är: [strandens lutning, bergens höjd], 1 = som i Norden
    N.hojd = (x, y) => { X.vikterVid(x, y, w); let a = 0, b = 0; VN.miljoer.forEach((m, i) => { const h = m.hojd || [1, 1]; a += h[0] * w[i]; b += h[1] * w[i]; }); return [a, b]; };
    // vattnet där båten ligger: hur djupt man ser, bottens färg, och korallerna
    N.vattenU = { uAbs: { value: V3(1, 1, 1) }, uBotten: { value: V3(1, 1, 1) }, uKor1: { value: V3(1, 1, 1) }, uKor2: { value: V3(1, 1, 1) }, uRev: { value: 0 }, uFin: markU.uFin };
    N.vattenVid = (x, y) => {
      X.vikterVid(x, y, w); const f = n => P.reduce((s, p, i) => s.map((q, k) => q + p[n][k] * w[i]), [0, 0, 0]), t = n => P.reduce((s, p, i) => s + (p[n] || 0) * w[i], 0), g = f('GENOM'), grum = lerp(1.7, .03, Math.pow(w[4], .7));
      N.vattenU.uAbs.value.set(...g.map(q => grum - Math.log(Math.max(q, .05)) * .75)); N.vattenU.uBotten.value.set(...f('BOTTEN')); N.vattenU.uKor1.value.set(...f('KORALL1')); N.vattenU.uKor2.value.set(...f('KORALL2')); N.vattenU.uRev.value = t('REV') * sstep(.45, .85, w[4]); markU.uFin.value = t('FIN');
    };
  } else N.vattenU = {};
  N.DEF = DEF; N.VN = VN;

  // ---------- det som syns från båten ----------
  // Allt sorteras närmast först (då behöver grafikkortet inte räkna det som ändå är skymt), och träd helt bakom andra träd tas bort.
  const grupp = new THREE.Group(); scene.add(grupp); grupp.visible = false;
  // plattan: åtta rader med två hörn var, (0 = vänster eller 1 = höger, höjden, radens nummer)
  const horn = new THREE.BufferAttribute(new Float32Array(Array.from({ length: 8 }, (_, i) => [0, i / 7, i, 1, i / 7, i]).flat()), 3), index = Array.from({ length: 7 }, (_, i) => [0, 1, 3, 0, 3, 2].map(k => k + i * 2)).flat();
  const bitar = Array.from({ length: SEKTORER }, (_, i) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', horn); g.setIndex(index); g.instanceCount = 0; const m = new THREE.Mesh(g, platt); m.frustumCulled = false; m.renderOrder = 100; m.userData.mitt = (i + .5) / SEKTORER * 2 * Math.PI; m.userData.vanlig = platt; m.userData.spegel = plattS; h.speglas.add(m); grupp.add(m); return m; });
  const FACK = 720, tak1 = new Float32Array(FACK), tak2 = new Float32Array(FACK);
  let vid = null;
  N.vid = () => vid;
  N.valj = (x, y, riktning, kast, ogon = 1.12) => {
    const L = lista, n = L.x.length, A = ATLAS[N.film ? 'film' : 'vanlig'], av = new Float32Array(n), ordning = []; if (!n) return;
    const ch = Math.cos(riktning), sh = Math.sin(riktning), ck = Math.cos(kast), sk = Math.sin(kast);
    for (let i = 0; i < n; i++) {
      const dx = L.x[i] - x, dy = L.y[i] - y, d = av[i] = Math.hypot(dx, dy), s = L.sort[i];
      if (d < 7) { const fram = dx * ch + dy * sh, sida = -dx * sh + dy * ch; if (Math.abs(fram) < 3.7 && Math.abs(sida) < 1.9) continue; }      // inget växer upp genom båten
      if (d < 14 && STORT.has(s)) { const f = (dx * ck + dy * sk) / d; if (f > .955) continue; }      // och inget skymmer flötet
      ordning.push(i);
    }
    ordning.sort((a, b) => av[a] - av[b]); tak1.fill(-9); tak2.fill(-9);
    const per = Array.from({ length: SEKTORER }, () => []), dold = new Float32Array(n);      // dold = så stor del av trädet nerifrån som är skymd
    for (const i of ordning) {
      const d = av[i], q = A[L.sort[i]]; if (!q) continue;
      const b = q[4] * L.sk[i], hh = q[5] * L.sk[i], w = Math.atan2(L.y[i] - y, L.x[i] - x), topp = (L.z[i] + hh - ogon) / d, half = Math.atan(b * .5 / d) / (2 * Math.PI) * FACK, m = (w / (2 * Math.PI) + 1) * FACK;
      if (hh > 3) {
        let lagst = 9; for (let k = Math.floor(m - half); k <= m + half; k++) lagst = Math.min(lagst, tak2[k % FACK]);
        if (lagst >= topp) continue;
        dold[i] = klamp((ogon + lagst * d - L.z[i]) / hh - .03, 0, .9);
        const tak = (L.z[i] + hh * .72 - ogon) / d; if (!LUFTIG.has(L.sort[i])) for (let k = Math.ceil(m - half * .55); k <= m + half * .55; k++) { const f = k % FACK; if (tak > tak1[f]) { tak2[f] = tak1[f]; tak1[f] = tak; } else if (tak > tak2[f]) tak2[f] = tak; }
      }
      per[Math.floor((w / (2 * Math.PI) + 1) * SEKTORER) % SEKTORER].push(i);
    }
    N.antal = 0;
    per.forEach((P, k) => {
      const g = bitar[k].geometry, m = P.length, aP = new Float32Array(m * 4), aR = new Float32Array(m * 4), aS = new Float32Array(m * 4), aF = new Float32Array(m * 4), aK = [0, 1, 2, 3].map(() => new Uint8Array(m * 4)); N.antal += m;
      P.forEach((i, j) => {
        const q = A[L.sort[i]], s = L.sk[i], sp = hash(i, 5) < .5 ? -1 : 1, namn = L.sort[i].replace(/\d$/, '');
        aP.set([L.x[i], L.z[i], L.y[i], dold[i]], j * 4); aR.set(q.slice(0, 4), j * 4); aS.set([q[4] * s * sp, q[5] * s, q[6] * s, (VINDEN[namn] || 0) * s], j * 4); aF.set([L.r[i], L.g[i], L.b[i], L.djup[i]], j * 4); aK.forEach((K, n) => K.set(q[7].slice(n * 4, n * 4 + 4), j * 4));
      });
      g.dispose(); for (const [n, a] of [['aP', aP], ['aR', aR], ['aS', aS], ['aF', aF]]) g.setAttribute(n, new THREE.InstancedBufferAttribute(a, 4)); aK.forEach((K, n) => g.setAttribute('aK' + n, new THREE.InstancedBufferAttribute(K, 4, true))); g.instanceCount = m; bitar[k].visible = m > 0;
    });
    vid = { x, y, kast, film: N.film }; grupp.visible = true;
  };
  // vilka tårtbitar kameran ser. bred = halva bildens vinkel i sidled, allt = visa alla (medan kameran dyker)
  const fram = V3();
  N.blick = (kamera, allt) => {
    fram.set(0, 0, -1).applyQuaternion(kamera.quaternion); const w = Math.atan2(fram.z, fram.x), tv = Math.tan(kamera.fov * Math.PI / 360), bred = Math.atan(tv * Math.hypot(kamera.aspect, .35)) + Math.PI / SEKTORER + .14, ner = Math.abs(fram.y) > .6;
    for (const m of bitar) { let d = Math.abs(m.userData.mitt - w) % (2 * Math.PI); if (d > Math.PI) d = 2 * Math.PI - d; m.visible = m.geometry.instanceCount > 0 && (allt || ner || d < bred); }
    G.uKam.value.copy(kamera.position);
  };

  // åt vilket håll det finns mest att rita
  N.tatast = () => { const m = bitar.reduce((a, b) => b.geometry.instanceCount > a.geometry.instanceCount ? b : a); return -Math.PI / 2 - m.userData.mitt; };

  // ---------- ladda ----------
  let varv = 0;                             // räknar hur många gånger grafikkortet har börjat om
  const LISTA = ['farg', 'tack', 'ljus1', 'ljus2', 'moln', 'molntack'];
  const HOPA = [['bild', 'farg', ['farg', 'tack']], ['a', 'ljus', ['ljus1', 'ljus2']], ['b', 'rak', ['ljus2']], ['moln', 'moln', ['moln', 'molntack'], 1]];      // [namn, hur de slås ihop, bilderna, upprepas]
  // Filerna hämtas samtidigt men packas upp i tur och ordning, och varje bild slängs så fort den är använd. Annars tar minnet slut på vissa telefoner.
  async function hamta(R, namn) {
    const v = varv, kvar = () => { if (v !== varv) throw new Error('grafikkortet började om'); }, filer = await Promise.all(LISTA.map(x => hamtaFil(namn + '-' + x))), inne = {}, s = {};
    for (const [i, [ut, sort, bilder, upprepa]] of HOPA.entries()) {
      for (const x of bilder) if (!inne[x]) { inne[x] = await laggIn(R, filer[LISTA.indexOf(x)]); kvar(); }
      await andas(); kvar(); s[ut] = slaIhop(R, sort, inne[bilder[0]], inne[bilder[1]], upprepa);
      for (const x in inne) if (!HOPA.slice(i + 1).some(h => h[2].includes(x))) { slang(inne[x]); delete inne[x]; }
    }
    return s;
  }
  async function hamtaMark(R, namn) { const v = varv, t = await laggIn(R, await hamtaFil(namn)); await andas(); if (v !== varv) throw new Error('grafikkortet började om'); const m = slaIhop(R, 'rak', t, null, 2); slang(t); return m; }
  let laddar = null;
  N.ladda = R => laddar || (laddar = (v => Promise.all([hamta(R, 'vanlig'), hamtaMark(R, 'mark')]).then(([s, m]) => { if (v !== varv) return; N.vanlig = s; s.mark = m; satt(s); N.klar = true; })
    .catch(e => { console.warn('naturens bilder kunde inte hämtas, provar igen', e.message); setTimeout(() => { if (v === varv) laddar = null; }, 15e3); }))(varv));
  N.glom = () => { N.klar = false; laddar = vid = null; varv++; };
  function satt(s) {
    for (const m of [platt, plattS]) { m.uniforms.uBild.value = s.bild; m.uniforms.uLjusA.value = s.a; m.uniforms.uLjusB.value = s.b; m.uniforms.uPx.value.set(s.bild.image.width, s.bild.image.height); }
    N.himmel.uniforms.uMolnT.value = s.moln; markU.uMark.value = (s.mark || N.vanlig.mark);
  }

  // ---------- ljuset ----------
  const F = (r, g, b) => V3(r, g, b);
  const DAG = { sol: F(2.15, 1.98, 1.66), him: F(.50, .60, .74), mark: F(.20, .22, .13), dis: F(.70, .80, .90) }, SKYM = { sol: F(2.3, 1.02, .42), him: F(.42, .34, .40), mark: F(.14, .10, .09), dis: F(.88, .62, .50) }, NATT = { sol: F(.20, .29, .50), him: F(.050, .080, .165), mark: F(.012, .018, .034), dis: F(.13, .19, .33) };
  if (VN && VN.ljus) for (const [A, B] of [[DAG, VN.ljus.dag], [SKYM, VN.ljus.skymning], [NATT, VN.ljus.natt]]) for (const k in B) A[k].set(...B[k]);
  const bl = (ut, k, sk, mo) => ut.copy(DAG[k]).lerp(SKYM[k], sk).lerp(NATT[k], mo);
  const RHIM = F(.44, .50, .58), RDIS = F(.50, .56, .62), RHIMN = F(.050, .086, .172), RDISN = F(.105, .158, .265), NHIM = F(.040, .100, .150), NDIS = F(.085, .165, .265), tmpF = V3();      // under regnmolnen på dagen och natten, och under norrskenet
  // sk = skymning, mo = mörker (0-1), styrka = solens eller månens ljus, natt = det är månen som lyser, tid = klockslag, regn och norr = vädret (0-1)
  N.ljus = (sk, mo, styrka, natt, tid, regn = 0, norr = 0) => {
    G.uRegn.value = regn; G.uNorr.value = norr;
    bl(G.uSolF.value, 'sol', sk, natt ? 1 : 0).multiplyScalar(styrka); bl(G.uHimF.value, 'him', sk, mo); bl(G.uMarkF.value, 'mark', sk, mo); bl(G.uDisF.value, 'dis', sk, mo);
    if (regn > 0) { G.uSolF.value.multiplyScalar(1 - .9 * regn); G.uHimF.value.lerp(tmpF.copy(RHIM).lerp(RHIMN, mo), regn); G.uDisF.value.lerp(tmpF.copy(RDIS).lerp(RDISN, mo), regn); }
    if (norr > 0) { G.uHimF.value.lerp(NHIM, norr * mo); G.uDisF.value.lerp(NDIS, norr * mo); }
    // dimman är tätast strax efter soluppgången
    G.uDim.value = (.0008 + .030 * sstep(4, 5.6, tid) * (1 - sstep(6.4, 9, tid)) + .006 * mo + .004 * sk) * (VN && VN.dimma || 1) + .0062 * regn;
    const k = sstep(15, 20, tid), m = 1 - sstep(6, 11, tid); N.himmel.uniforms.uMolnV.value.set(1 - k - m, k, m);
  };
  Object.assign(N, { platt, plattS, markU, bitar, grupp, hamta, hamtaMark, satt });
  return N;
} };
})();
