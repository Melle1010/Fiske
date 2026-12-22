// ================= KUSTOMRÅDENAS OCH GULD- OCH DIAMANTPLATSERNAS UTSEENDE: vattnet (shadern) =================
// Ett utseende för varje sort i kuster.js, och för guld och diamant (platser.js), som ska vara de finaste av alla. Koden körs på grafikkortet, bara i det rutnät av trianglar som ligger över kuststräckan, så
// det kostar inget när inget område syns. Varje sort är ett eget litet program som byggs första gången den sorten ska visas.
//
// Varje rad är kroppen till vec4 omr(...), som ger färgen redan gångrad med täckningen (så att täckning 0 och färg över 0 = ljus som läggs till):
//   p = plats i världen, s = hur långt längs stranden, d = hur långt ut från stranden, k = hur långt innanför områdets kant (minus = utanför),
//   ut = avståndet till land just där, uM = mitten av området, uB = blixten (0–1, bara stormen) eller hur många fiskar som är kvar (0–1, guld och diamant)
// Båtvyn är långt utzoomad (ungefär 8 världsenheter per skärmpixel), så allt behöver vara minst 20-30 enheter stort, annars blir det brus.
(() => {
const VS = `attribute vec4 a;uniform vec2 uRes,uCtr,uCam;uniform float uS;varying vec4 v;
void main(){v=a;vec2 f=vec2((a.x-uCam.x)*uS+uCtr.x,uCtr.y-(a.y-uCam.y)*uS);gl_Position=vec4(f/uRes*2.-1.,0.,1.);}`;
const GEMENSAMT = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#define NOGA highp
#else
precision mediump float;
#define NOGA mediump
#endif
varying vec4 v;uniform vec2 uKS,uM;uniform float uS,uT,uB;uniform vec4 uQ;uniform float uF,uNatt,uLjus;uniform vec3 uTon,uLyft;uniform vec2 uBat;uniform sampler2D uN,uC,uVat;uniform NOGA sampler2D uD;
float sdf(vec2 p){vec4 t=texture2D(uD,p/uKS);return (t.r*65280.+t.g*255.-32896.)*.5;}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);vec4 h=texture2D(uN,(mod(i,256.)+.5)/256.);return mix(mix(h.x,h.y,u.x),mix(h.z,h.w,u.x),u.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec4 rnd4(vec2 c,float k){return texture2D(uC,vec2((mod(c.x,256.)+.5)/2048.+k*.125,(mod(c.y,256.)+.5)/256.));}
// rutor med oregelbunden form: avståndet till den närmaste mitten och den näst närmaste, och ett slumptal för rutan. cM = rutans mitt
vec2 cM;
vec3 cell(vec2 p){vec2 i=floor(p),f=p-i,m=vec2(0.);float a=9.,b=9.,n=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec4 r=rnd4(i+g,0.);vec2 o=g+.12+.76*r.xy-f;float d=dot(o,o);if(d<a){b=a;a=d;n=r.z;m=o;}else if(d<b)b=d;}
 cM=p+m;return vec3(sqrt(a),sqrt(b),n);}
// en stjärna med fyra uddar
float stj(vec2 d,float r){d=sqrt(abs(d)/max(r,.001));return clamp((1.-d.x-d.y)*2.6,0.,1.);}
// stjärnor som tänds och släcks: C = avståndet mellan dem, tat = hur många av rutorna som har en
float glitter(vec2 p,float C,float tat,float fart){vec2 i=floor(p/C),f=p/C-i;vec4 r=rnd4(i+7.,1.);if(r.x>tat)return 0.;
 float b=max(0.,sin(uT*fart*(.6+.8*r.w)+r.y*40.));return stj(f-.32-.36*r.yz,.32*b)*b;}
vec3 vat(vec2 p){return texture2D(uVat,p/uKS).rgb;}
const vec2 SOLXY=vec2(-.63,-.78);const vec3 VASS1=vec3(.36,.47,.18),VASS2=vec3(.62,.66,.30);      // samma som i land.js
${window.VASS}
vec4 farg(vec3 c,float a){return vec4(c*a,a);}
vec4 ovanpa(vec4 u,vec4 o){return o+u*(1.-o.a);}
#define KANT(stor,liten) (k+(noise(p*.0045+uT*.07)-.5)*stor+(noise(p*.013-uT*.09)-.5)*liten)
`;
const MAIN = `
void main(){
 vec2 p=v.xy;float ds=max(abs(v.z-uQ.x)-uQ.y,0.),q=clamp((v.z-uQ.x)/(uQ.y+1.),-1.,1.),ut=sdf(p);
 float k=uQ.z*(1.-.3*q*q+.24*(sin(v.z*.0034+uF+uT*.13)*.6+sin(v.z*.0071-uF*1.7-uT*.19)*.4))-length(vec2(v.w,ds));      // buktar in och ut, samma i kuster.js
 if(k<-190.||ut<-LAND)discard;
 vec4 f=omr(p,v.z,v.w,k,ut);
 f.rgb*=.88+.24*noise(p*.014+vec2(uT*.32,uT*.18));                // vattnets vågor skuggar och lyser upp det som ligger i det
 f*=smoothstep(-LAND,24.-LAND*.5,ut)*uQ.w;                       // tunnas ut precis vid strandkanten
 float va=vat(p).r;                                              // vassen sticker upp ur det
 if(va>.02){float fin=smoothstep(.45,1.1,uS),tack=fin<1.?vassLangt(p+vec2(sin(uT*1.1+p.y*.01),cos(uT*.9+p.x*.01))*3.).a:0.;f*=(1.-.3*vassSk)*(1.-mix(tack,.6*smoothstep(.12,.4,va),fin));}
 // tiden på dygnet, som i bat.js: mörkare och blåare på natten, ljusare närmast båten. uLjus = hur mycket området lyser av sig självt
 vec2 nb=p-uBat;vec3 mo=mix(f.rgb,vec3(dot(f.rgb,vec3(.3,.59,.11))),.3*uNatt)*(uTon+uNatt*vec3(.30,.29,.20)*exp(-dot(nb,nb)/140000.))+uLyft*f.a;
 f.rgb=mix(mo,f.rgb,uLjus*uNatt);
 gl_FragColor=f;}`;

const SORT = {
// stora fiskar: en djup håla i avsatser, mörkare och mörkare
jatte: `
 float e=min(KANT(150.,40.),ut*1.1-30.),dj=clamp(e/(uQ.z*.42),0.,1.)*4.,st=floor(dj),fr=fract(dj);
 vec3 c=mix(vec3(.03,.27,.46),vec3(.0,.035,.13),min(1.,(st+smoothstep(0.,.18,fr))/3.6));
 c+=vec3(.10,.34,.46)*smoothstep(.0,.10,fr)*smoothstep(.34,.10,fr)*step(.5,st)*.75;                       // avsatsernas ljusa kanter
 c*=.88+.24*noise(p*.010+uT*.1);
 return farg(c,smoothstep(-10.,70.,e)*.9);`,
// mörka: bläck som ringlar sig ut
mork: `
 vec2 w=vec2(fbm(p*.0032+uT*.035),fbm(p*.0032+7.-uT*.03))-.5;
 float e=k-60.+w.x*620.+(fbm(p*.007+w*5.)-.5)*210.,r=fbm(p*.0052+w*7.+uT*.02);
 vec3 c=mix(vec3(.012,.010,.030),vec3(.20,.15,.31),smoothstep(.46,.74,r));
 c+=vec3(.20,.20,.36)*smoothstep(.06,.0,abs(r-.52))*.5;
 return farg(c,smoothstep(-40.,70.,e)*.93);`,
// albino: mjölkvitt vatten med rosa slingor
albino: `
 vec2 w=vec2(fbm(p*.0030-uT*.03),fbm(p*.0030+5.+uT*.03))-.5;
 float e=k-20.+w.y*380.,m=fbm(p*.0046+w*6.);
 vec3 c=mix(vec3(.99,.99,1.),vec3(1.,.76,.82),smoothstep(.47,.66,m));
 c=mix(c,vec3(.80,.90,.97),smoothstep(.42,.25,m)*.7);
 return farg(c,smoothstep(-20.,150.,e)*(.66+.28*smoothstep(.35,.6,m)));`,
// silvriga: ett stim av fjäll som blänker i vågor längs stranden
silvrig: `
 float e=KANT(150.,60.);vec2 g=vec2(s/74.,d/50.);float ra=floor(g.y),fy=g.y-ra;
 float x1=fract(g.x+.5*mod(ra,2.))-.5,L=length(vec2(x1,(fy)*.72));vec2 id=vec2(floor(g.x+.5*mod(ra,2.)),ra);
 if(L>.52){ra+=1.;x1=fract(g.x+.5*mod(ra,2.))-.5;id=vec2(floor(g.x+.5*mod(ra,2.)),ra);L=length(vec2(x1,(1.-fy)*-.72));L=.12+abs(x1)*.4;}
 float gl=.5+.5*sin(id.x*.9-id.y*.55-uT*2.1+noise(id*.35)*7.);gl=gl*gl*gl;
 vec3 c=mix(vec3(.40,.50,.60),vec3(.80,.87,.93),smoothstep(.55,.1,L))+gl*vec3(.42,.42,.40);
 c*=1.-.45*smoothstep(.40,.52,L);
 return farg(min(c,1.),smoothstep(0.,80.,e)*(.74+.2*gl));`,
// fläckiga: bärnsten med mörka fläckar som driver isär i kanten
flackig: `
 float e=KANT(170.,60.);vec2 w=vec2(noise(p*.004+uT*.06),noise(p*.004+9.-uT*.05))*.9;
 vec3 q=cell(p/128.+w);float r=.24+.20*q.z,fl=smoothstep(r+.05,r-.03,q.x+(noise(p*.03)-.5)*.14),ka=smoothstep(.17,.09,abs(q.x-r-.07));
 vec3 c=mix(vec3(.99,.79,.42),vec3(.93,.60,.22),noise(p*.008));
 c=mix(c,vec3(.70,.38,.12),ka*.6);c=mix(c,vec3(.23,.12,.05),fl);
 return farg(c,max(smoothstep(20.,110.,e)*.84,fl*smoothstep(-90.,-20.,e)*.9));`,
// glittriga: tusentals små stjärnor i ett rosa dis
glittrig: `
 float e=KANT(190.,60.),a=smoothstep(-30.,170.,e),n=fbm(p*.004+uT*.04);
 vec4 f=farg(mix(vec3(.62,.28,.82),vec3(1.,.55,.80),smoothstep(.35,.65,n)),a*.52);
 float g=glitter(p,62.,.75,2.6)+glitter(p+31.,92.,.7,1.9)*1.2+glitter(p+57.,150.,.55,1.5)*1.4;
 float gu=glitter(p+90.,84.,.6,2.2);
 return f+vec4(vec3(1.,.97,1.)*g+vec3(1.,.86,.35)*gu,min(1.,g+gu)*.8)*smoothstep(-60.,40.,e);`,
// kristall: kantiga slipade bitar
kristall: `
 vec3 q=cell(p/118.);float kc=uQ.z*.96-length(vec2(max(sdf(cM*118.),0.),max(abs(s-uQ.x)-uQ.y,0.)))+(q.z-.5)*190.;if(kc<0.)return vec4(0.);
 vec2 dd=p/118.-cM;float an=atan(dd.y,dd.x)+q.z*6.28,fa=floor(an*(5.+floor(q.z*3.))/6.2832),lj=.5+.5*sin(fa*2.4+q.z*20.);
 vec3 c=mix(vec3(.36,.72,.94),vec3(.74,.62,.98),smoothstep(.35,.75,noise(cM*.55+3.)));
 c=mix(c*.72,vec3(.93,.99,1.),lj*.75);
 float kn=q.y-q.x;c=mix(c,vec3(1.),smoothstep(.085,.03,kn));
 float bl=pow(max(0.,sin((p.x+p.y)*.0042-uT*1.1+q.z*2.)),14.);c+=bl*.6;
 return farg(min(c,1.),smoothstep(0.,.02,kn)*.86*smoothstep(0.,60.,kc));`,
// glödande: mareld som rullar in mot stranden
glodande: `
 float e=KANT(190.,50.),a=smoothstep(-20.,150.,e),n=noise(p*.0058+uT*.05);
 float f1=sin(d*.040+n*7.+uT*1.5),b=pow(.5+.5*f1,7.)*(.35+.9*noise(vec2(s*.006,d*.004)+uT*.12));
 float g=glitter(p,54.,.7,2.)+glitter(p+21.,88.,.6,1.4)*1.3;
 vec3 L=vec3(.22,1.,.76)*b*1.15+vec3(.55,1.,.88)*g*1.1+vec3(.05,.42,.36)*(.4+.6*n);
 return vec4(vec3(.0,.07,.10)*a*.72+L*a,a*.74);`,
// regnbåge: sju färgband som följer stranden
regnbage: `
 float e=KANT(150.,40.),h=clamp(1.-(d+(noise(p*.005+uT*.09)-.5)*150.)/(uQ.z*.98),0.,1.)*7.,b=floor(h),fr=smoothstep(.80,1.,fract(h));
 #define BAND(i) (i<.5?vec3(.62,.36,.98):i<1.5?vec3(.33,.45,1.):i<2.5?vec3(.16,.76,1.):i<3.5?vec3(.22,.86,.48):i<4.5?vec3(1.,.90,.28):i<5.5?vec3(1.,.62,.15):vec3(1.,.27,.30))
 vec3 c=mix(BAND(b),BAND(min(b+1.,6.)),fr);
 float sv=pow(max(0.,sin(s*.0052-uT*1.1+d*.003)),10.);
 c=mix(c,vec3(1.),sv*.55+.10*noise(p*.02+uT*.3));c+=glitter(p,100.,.3,2.)*.9;
 return farg(min(c,1.),smoothstep(-10.,60.,e)*.80);`,
// vilda: en skog av tång som vajar ut från stranden
vild: `
 float e=KANT(130.,40.),a=smoothstep(-10.,120.,e);
 vec4 f=farg(mix(vec3(.05,.27,.16),vec3(.08,.38,.20),noise(p*.009)),a*.74);
 for(int j=0;j<3;j++){float J=float(j),B=78.-J*8.,x=s/B+J*.37,sv=sin(d*.013-uT*1.5+J*2.+s*.004)*(.12+d/uQ.z*.42);x+=sv;
  float i=floor(x);vec4 r=rnd4(vec2(i,J*13.+5.),1.);float H=uQ.z*(.42+.56*r.x)*(1.-.12*J)*clamp((k+d)/uQ.z,0.,1.),u=d/max(H,1.);
  float br=(.20+.22*r.y)*sqrt(max(0.,1.-u*u))*(.72+.28*sin(d*.055+r.z*6.)),x2=abs(fract(x)-.5);if(u>1.||k<-20.)continue;
  float t=smoothstep(br,br-.10,x2);
  vec3 c=mix(vec3(.13,.42,.12),vec3(.52,.76,.22),r.w*.55+u*.45);c*=.80+.30*smoothstep(.0,.35,fract(x)-.3);c=mix(c,vec3(.80,.93,.42),smoothstep(.07,.02,x2)*.6);
  f=ovanpa(f*(1.-.25*smoothstep(br+.16,br,x2)),farg(c,t*.96*smoothstep(-20.,20.,k)));}
 return f;`,
// djuphav: nästan svart, med ett svagt blått sken nerifrån (lyktorna och bubblorna ritas i kuster.js)
djuphavs: `
 float e=min(KANT(190.,70.),ut*1.2-20.),a=smoothstep(-40.,150.,e),n=fbm(p*.0038+vec2(0.,uT*.05));
 vec3 c=mix(vec3(.01,.12,.30),vec3(.0,.008,.035),smoothstep(0.,uQ.z*.36,e));
 c+=vec3(.02,.20,.42)*smoothstep(.55,.75,n)*.55;
 return farg(c,a*.94);`,
// frusna: is från stranden, och flak som har lossnat längst ut
frusen: `
 float C=205.;vec2 gu=vec2(sin(uT*.5+p.y*.002),cos(uT*.42+p.x*.002))*5.;vec3 q=cell((p+gu)/C);
 float kc=uQ.z*.97-length(vec2(max(sdf(cM*C),0.),max(abs(s-uQ.x)-uQ.y,0.)))+(q.z-.5)*120.;if(kc<0.)return vec4(0.);
 float gap=mix(.17,.012,smoothstep(20.,uQ.z*.52,kc)),kn=(q.y-q.x)*.5-gap+(noise(p*.02)-.5)*.045,px=1.3/(uS*C),a=smoothstep(-px,px,kn);
 float sn=noise(p*.009)*.6+noise(p*.027)*.4;
 vec3 c=mix(vec3(.70,.88,.97),vec3(.98,1.,1.),smoothstep(.30,.60,sn+(q.z-.5)*.22));
 c=mix(vec3(.45,.72,.88),c,smoothstep(0.,.075,kn));                                                      // den blå kanten där isen är tunn
 vec3 r=cell(p/92.+20.);c=mix(c,vec3(.60,.82,.94),smoothstep(.05,.015,r.y-r.x)*step(.45,noise(p*.005+4.))*.7);   // sprickor
 c+=glitter(p,120.,.35,1.7)*.25;
 float sk=smoothstep(-.10,.02,kn);
 return ovanpa(farg(vec3(.02,.16,.30),sk*.45),farg(min(c,1.),a*.96));`,
// spöklika: dimma som väller fram, även in över land
spoklik: `
 vec2 w=vec2(fbm(p*.0022+uT*.05),fbm(p*.0022+4.-uT*.04))-.5;
 float n=fbm(p*.0040+w*3.6+vec2(uT*.05,0.)),n2=fbm(p*.0085-w*4.-uT*.03),a=smoothstep(-170.,190.,k+w.x*320.);
 vec4 f=farg(vec3(.17,.11,.30),a*.62*smoothstep(-20.,60.,ut));
 float di=smoothstep(.30,.68,n*.7+n2*.3);
 return ovanpa(f,farg(mix(vec3(.66,.60,.90),vec3(.97,.96,1.),di),a*di*.90));`,
// uråldriga: stenläggningen från något som sjönk för länge sedan (runorna ritas i kuster.js)
uraldrig: `
 float e=KANT(120.,30.);vec3 q=cell(p/132.);float kc=e+(q.z-.5)*200.,saknas=step(.72,noise(cM*.9+11.));
 float kn=(q.y-q.x)*.5-.055+(noise(p*.03)-.5)*.05,px=1.3/(uS*132.),a=smoothstep(-px,px,kn)*smoothstep(-10.,20.,kc)*(1.-saknas);
 vec3 c=mix(vec3(.62,.50,.30),vec3(.88,.77,.53),q.z*.7+.4*noise(p*.022)-.05);
 c*=.74+.34*smoothstep(0.,.13,kn);c=mix(c,vec3(.36,.46,.22),smoothstep(.58,.72,noise(p*.012+30.))*.55);
 vec4 f=farg(vec3(.16,.12,.06),smoothstep(-20.,80.,e)*.66);
 f+=vec4(.62,.36,.06,0.)*smoothstep(0.,120.,e)*(.30+.30*sin(uT*1.2))*smoothstep(.05,-.03,kn);           // ett varmt sken ur fogarna
 return ovanpa(f,farg(c,a*.90));`,
// månfiskar: natt i vattnet, med månens spegelbild
manfisk: `
 float e=KANT(150.,40.),a=smoothstep(-20.,130.,e);
 vec4 f=farg(mix(vec3(.02,.05,.17),vec3(.08,.15,.36),fbm(p*.0045+uT*.03)),a*.88);
 vec2 m=p-uM;m.x+=sin(p.y*.11+uT*1.7)*(3.+abs(m.y)*.045);
 float L=length(m),ma=smoothstep(142.,130.,L);vec3 mc=mix(vec3(1.,.97,.80),vec3(.90,.84,.62),smoothstep(.45,.62,noise(m*.018+3.))*.8);
 float str=smoothstep(.15,.45,sin(p.y*.085+uT*1.2)),vag=smoothstep(170.,20.,abs(m.x)*1.35+abs(m.y)*.22)*smoothstep(130.,210.,L)*str;
 f+=vec4(1.,.95,.72,0.)*(.42*exp(-max(L-130.,0.)*.0095)*(1.-ma)+vag*.5)*a;
 f=ovanpa(f,farg(mc,ma*a));
 float g=glitter(p,86.,.5,1.3)+glitter(p+40.,60.,.35,1.8)*.8;return f+vec4(1.,1.,.95,.6)*g*a*(1.-ma);`,
// stormfödda: mörkt upprört vatten med vita gäss, regn och blixtar (blixten ritas i kuster.js)
stormfodd: `
 float e=KANT(180.,70.),a=smoothstep(-30.,110.,e);vec2 r=vec2(p.x*.80+p.y*.60,p.y*.80-p.x*.60);
 float n=noise(vec2(r.x*.0085-uT*.85,r.y*.0036))+.5*noise(vec2(r.x*.019-uT*1.5,r.y*.0085+3.)),v1=1.-abs(n-.75)*3.4;
 vec3 c=mix(vec3(.10,.15,.22),vec3(.32,.41,.50),smoothstep(.35,1.1,n));
 c=mix(c,vec3(.93,.97,1.),smoothstep(.80,.97,v1)*smoothstep(.42,.62,noise(p*.011+uT*.35))*.95);
 vec2 g=p/74.;vec2 i=floor(g);vec4 z=rnd4(i,1.);float tt=fract(uT*1.5+z.z),L=length(g-i-.3-.4*z.xy);
 c+=smoothstep(.055,.0,abs(L-tt*.34))*(1.-tt)*.55*step(z.w,.7);                                           // regndropparnas ringar
 c+=vec3(.75,.80,1.)*uB*(.35+.5*exp(-length(p-uM)*.0022));
 return farg(min(c,1.),a*.92);`,
// mytiska: virvlar av lila och rosa ljus
mytisk: `
 float e=KANT(170.,50.),a=smoothstep(-20.,120.,e);vec3 q=cell(p/390.+4.);vec2 o=p/390.+4.-cM;float R=length(o)*390.,an=atan(o.y,o.x);
 float ar=sin(an*3.*(q.z>.5?1.:-1.)+R*.031-uT*1.7+noise(p*.008)*2.4),arm=smoothstep(.15,.95,ar)*smoothstep(330.,120.,R);
 vec3 c=mix(vec3(.13,.03,.32),vec3(.36,.12,.70),fbm(p*.005+uT*.05));
 c=mix(c,vec3(.98,.46,.92),arm*.85);c+=vec3(1.,.82,1.)*exp(-R*.022)*1.1;
 c+=glitter(p,96.,.4,1.8)*vec3(1.,.85,1.);
 return farg(min(c,1.),a*.90);`,
// kungliga: röd sammet med guldmönster och guldkant
kunglig: `
 float e=KANT(70.,0.),px=1.5/uS;vec2 g=p/118.;vec2 r=vec2(g.x+g.y,g.x-g.y),i=floor(r),f=fract(r)-.5;
 vec3 c=mix(vec3(.46,.02,.06),vec3(.78,.07,.12),.5+.5*sin(s*.012+noise(p*.006)*5.+uT*.5));
 float ru=smoothstep(.055,.02,min(abs(abs(f.x)-.5),abs(abs(f.y)-.5))),L=length(f),bl=smoothstep(.21,.16,L*(1.+.42*cos(atan(f.y,f.x)*4.)));
 float gl=.72+.5*pow(max(0.,sin((p.x+p.y*.6)*.006-uT*1.4)),6.);vec3 gu=mix(vec3(.90,.62,.14),vec3(1.,.90,.50),gl-.4);
 c=mix(c,gu,max(ru*.62,bl)*.95);
 float ka=smoothstep(0.,px*2.,e-6.)*smoothstep(62.,62.-px*2.,e);c=mix(c,gu*(.8+.3*smoothstep(8.,34.,e)),ka);
 c=mix(c,vec3(.30,.01,.03),smoothstep(62.,64.,e)*smoothstep(96.,64.,e)*.6);
 return farg(min(c,1.),smoothstep(0.,px*3.,e)*.88);`,
};
// ---------- guld och diamant ----------
const SKEN = `
// skenet runt om: ut på vattnet och upp på stranden
float sken(float e,float sa,float ut){return max(exp(-max(-e,0.)*.016)*(1.-smoothstep(0.,60.,e))*sa,(1.-sa)*smoothstep(-110.,0.,ut)*smoothstep(-90.,60.,e)*(.45+.75*uNatt));}`;
const HJALP = {
guld: SKEN + `
// höjden i det flytande guldet: ådror som ringlar sig fram längs stranden
float gh(vec2 q){q=mat2(.82,.57,-.57,.82)*q;vec2 w=vec2(noise(q*1.1+vec2(uT*.05,3.)),noise(q*1.1+vec2(9.,-uT*.045)));q+=w*1.5;
 float a=1.-abs(noise(q*1.35)*2.-1.),b=1.-abs(noise(q*2.9+w)*2.-1.);return a*a*.75+b*.25;}`,
diamant: SKEN + `
vec3 prisma(float x){return clamp(abs(fract(x+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}`,
};
SORT.guld=`
 float m=uB,sa=smoothstep(-3.,20.,ut),e=KANT(120.,50.);
 vec2 q=vec2(s*.0034-uT*.075,d*.0062);float h=gh(q),hs=gh(q+vec2(.07,0.)),hd=gh(q+vec2(0.,.07));
 vec3 n=normalize(vec3(h-hs,h-hd,.11));float l=dot(n,normalize(vec3(.55,.62,.56))),kant=e+(h-.55)*230.;
 vec3 c=mix(vec3(.50,.22,.01),vec3(.93,.56,.05),smoothstep(-.1,.42,l));c=mix(c,vec3(1.,.80,.22),smoothstep(.35,.75,l));c=mix(c,vec3(1.,.97,.74),smoothstep(.74,.98,l));
 vec4 f=farg(mix(vec3(.50,.27,.02),vec3(.95,.60,.08),smoothstep(-.05,.38,h)+.25*sin(s*.006-uT*1.1)),smoothstep(-20.,90.,e)*.88*sa);
 float a=smoothstep(8.,40.,kant)*smoothstep(.22,.42,h);f=ovanpa(f,farg(c,a*.97*sa));
 f.rgb=mix(f.rgb,vec3(.98,.88,.62)*f.a*(.45+.75*dot(f.rgb,vec3(.4,.5,.1))),.55*(1.-m));                  // få kvar: blekare
 f+=vec4(1.,.66,.14,.12)*sken(e,sa,ut)*(.28+.12*m+.25*uNatt);
 f+=vec4(1.,.95,.70,.5)*(glitter(p,70.,.5,2.4)+glitter(p+33.,120.,.5,1.6)*1.2)*smoothstep(-30.,30.,e)*sa;
 return f;`;
SORT.diamant=`
 float m=uB,C=190.,sa=smoothstep(-3.,20.,ut),e=KANT(120.,50.);
 vec3 q=cell(p/C);vec2 o=p/C-cM;float kc=uQ.z*.98-length(vec2(max(sdf(cM*C),0.),max(abs(s-uQ.x)-uQ.y,0.)))+(q.z-.5)*90.,kn=q.y-q.x,in_=smoothstep(-10.,10.,kc);
 float v=q.z*43.,bl=.5+.5*sin(uT*(.7+q.z*.6)+v),lut=clamp(.5+dot(o,vec2(cos(v),sin(v)))*1.1+(bl-.5)*.9,0.,1.),sv=pow(max(0.,sin((p.x+p.y*.7)*.0036-uT*1.2+q.z*1.4)),8.);
 vec3 c=mix(vec3(.13,.55,.90),vec3(.50,.90,1.),smoothstep(.05,.45,lut));c=mix(c,vec3(.97,1.,1.),smoothstep(.5,.95,lut));
 c=mix(c,prisma(lut*.9+q.z+uT*.05),.42*smoothstep(.12,.45,lut)*smoothstep(.98,.62,lut));c+=sv*.55;
 c=mix(c,vec3(1.),smoothstep(.10,.02,kn)*.9);
 vec4 f=farg(min(c,1.),in_*.93*sa);
 f.rgb=mix(f.rgb,vec3(.80,.90,.95)*f.a*(.55+.45*dot(f.rgb,vec3(.3,.5,.2))),.5*(1.-m));
 f+=vec4(.60,.93,1.,.15)*max(sken(e,sa,ut),(1.-in_)*smoothstep(0.,40.,e)*sa)*(.42+.13*m+.25*uNatt);
 f+=vec4(1.)*(glitter(p,84.,.5,2.6)+glitter(p+33.,140.,.5,1.8)*1.3)*smoothstep(-30.,30.,e)*sa;
 return f;`;
// dimman och guldets och diamanternas sken når en bit upp på land, allt annat stannar i vattnet
const LAND = { spoklik: '210.', guld: '190.', diamant: '190.' };
const program = {};                                  // sort -> { pr, u, a } eller null om det inte gick att bygga
// Programmet byggs i bakgrunden på telefoner som kan det, så att bilden aldrig hackar till. Under tiden syns området inte (null).
function bygg(gl, sort) {
  const P = program[sort]; if (P === undefined) starta(gl, sort); else if (!P || P.u) return P;
  const { pr, f } = program[sort], sida = gl.getExtension('KHR_parallel_shader_compile'); if (sida && !gl.isContextLost() && !gl.getProgramParameter(pr, sida.COMPLETION_STATUS_KHR)) return null;
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.error(sort, gl.getShaderInfoLog(f)); return (program[sort] = null); }
  const u = {}; for (const n of ['uRes', 'uCtr', 'uCam', 'uS', 'uT', 'uB', 'uF', 'uQ', 'uM', 'uNatt', 'uLjus', 'uTon', 'uLyft', 'uBat', 'uKS', 'uN', 'uC', 'uD', 'uVat']) u[n] = gl.getUniformLocation(pr, n);
  gl.useProgram(pr); gl.uniform1i(u.uN, 0); gl.uniform1i(u.uD, 1); gl.uniform1i(u.uVat, 3); gl.uniform1i(u.uC, 5);      // samma bilder som vattnet i bat.js
  return (program[sort] = { pr, u, a: gl.getAttribLocation(pr, 'a') });
}
function starta(gl, sort) {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, `${GEMENSAMT}#define LAND ${LAND[sort] || '4.'}\n${HJALP[sort] || ''}\nvec4 omr(vec2 p,float s,float d,float k,float ut){${SORT[sort]}\n}${MAIN}`), pr = gl.createProgram();
  gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); program[sort] = { pr, f };
}
// v = { res, ctr, cam, s, t, varld, bat, natt, ton, lyft }, q = området: { sort, ljus, nat: { buf, n }, fro, mitt, bred, halva, c, syn, blixt }
function rita(gl, v, q) {
  const P = bygg(gl, q.sort); if (!P) return;
  gl.useProgram(P.pr); gl.bindBuffer(gl.ARRAY_BUFFER, q.nat.buf); gl.enableVertexAttribArray(P.a); gl.vertexAttribPointer(P.a, 4, gl.FLOAT, false, 0, 0);
  gl.uniform2fv(P.u.uRes, v.res); gl.uniform2fv(P.u.uCtr, v.ctr); gl.uniform2fv(P.u.uCam, v.cam); gl.uniform2fv(P.u.uKS, v.varld); gl.uniform1f(P.u.uS, v.s); gl.uniform1f(P.u.uT, v.t % 1000);
  gl.uniform1f(P.u.uB, q.blixt || 0); gl.uniform1f(P.u.uF, q.fro); gl.uniform2fv(P.u.uM, q.mitt); gl.uniform4f(P.u.uQ, q.c, q.halva, q.bred, q.syn);
  gl.uniform1f(P.u.uNatt, v.natt); gl.uniform1f(P.u.uLjus, q.ljus); gl.uniform3fv(P.u.uTon, v.ton); gl.uniform3fv(P.u.uLyft, v.lyft); gl.uniform2fv(P.u.uBat, v.bat);
  gl.drawArrays(gl.TRIANGLES, 0, q.nat.n);
}
window.KustFarg = { rita, klar: sort => !!(program[sort] && program[sort].u), SORTER: Object.keys(SORT), glom: () => { for (const s in program) delete program[s]; } };
})();
