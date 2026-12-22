// ================= LAND: hur land, träd, strand och vass ritas i båtvyn =================
// Båtvyn är långt utzoomad (ungefär 8 världsenheter per skärmpixel), så allt som är mindre än ett par pixlar blir bara
// brus. Här ritas därför få och stora former: stora trädkronor, lugna gräsytor, en jämn strandkant och lite större detaljer
// (buskar, stenar, blommor). Lägger du till något: gör det minst 15-20 världsenheter stort.
// Koden är en del av shadern i bat.js och använder dess hjälpfunktioner (sdf, noise, fbm, ter, vat, rnd4).
// Allt här är bara utseende. Krockar, vägar och sparade spel bryr sig bara om kartans bilder.
// Vassen ligger för sig, eftersom kustområdena (kustfarg.js) också behöver veta var den är.
window.VASS = `// vassen långt ifrån: ett mjukt sammanhängande bälte (på nära håll ritas tuvor av strån i bat.js).
// Ger färg och täckning, och vassens skugga på vattnet i vassSk
#define VC 74.
float vassSk=0.;
vec4 vassLangt(vec2 p){
 vec2 p0=p/VC,c0=floor(p0);float t=0.,sk=0.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=c0+vec2(i,j);
  vec4 a=rnd4(c,3.);vec2 m=(c+.15+.7*a.yz)*VC;float r=VC*(.64+.26*a.w);
  vec2 d=(p-m)/r;float L=dot(d,d),Ls=length(d+SOLXY*.4);if(min(L,Ls)>=1.)continue;
  if(a.x*.85>=smoothstep(.10,.38,vat(m).r))continue;
  sk=max(sk,smoothstep(1.,.5,Ls));if(L<1.)t+=(1.-L)*(1.-L);}   // ruggarna smälter ihop
 vassSk=sk;
 float tack=clamp((t-.10)*VC*.5*uS+.5,0.,1.);if(tack<=0.)return vec4(0.);
 float ljus=noise(p*.03)*.5+noise(p*.011+3.)*.5;
 return vec4(mix(VASS1,VASS2,smoothstep(.25,.75,ljus))*(.80+.22*smoothstep(.1,.9,t)),tack);}
`;
window.LAND = `
const vec2 SOLXY=vec2(-.63,-.78);      // åt det håll solen står, på kartan
const vec3 GRAS1=vec3(.36,.55,.24),GRAS2=vec3(.48,.65,.30),BOTTEN=vec3(.17,.31,.14);
const vec3 SAND1=vec3(.93,.85,.67),SAND2=vec3(.76,.66,.48);
const vec3 STEN1=vec3(.58,.55,.52),STEN2=vec3(.72,.68,.63);
const vec3 MYR1=vec3(.52,.53,.29),MYR2=vec3(.62,.58,.34),GOL=vec3(.20,.25,.20);
const vec3 VASS1=vec3(.36,.47,.18),VASS2=vec3(.62,.66,.30);
// 0 = utzoomad (åker båt), 1 = inzoomad (kastar): fina detaljer visas bara när de får plats
float nara(){return smoothstep(.45,1.1,uS);}
// mjukt brus med bara stora former (fbm har små detaljer som bara blir grus på håll)
float mj(vec2 p){return .62*noise(p)+.38*noise(mat2(1.6,1.2,-1.2,1.6)*p+17.);}
// ljuset på en rund form (krona, buske, sten): d = läget från mitten, 0-1
float rund(vec2 d,float L){return max(dot(vec3(d,sqrt(max(0.,1.-L*L))),normalize(vec3(SOLXY,.95))),0.);}
// träden: stora kronor. Ett träd finns eller finns inte som helhet (tätheten läses där stammen står).
// Ger färg och täckning, och trädens skugga på marken i tradSk
#define TC 150.
float tradSk=0.;
vec4 skog(vec2 p){
 vec2 p0=p/TC,c0=floor(p0);float bh=-1.,sk=0.,L1=1.,r1=1.,gran=0.;vec2 d1=vec2(0.);vec4 s1=vec4(0.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=c0+vec2(i,j);
  vec2 n0=p0-c-.5;if(min(n0.x,n0.y)<-.98||max(n0.x,n0.y)>1.18)continue;   // trädet i den rutan når aldrig hit
  vec4 s=rnd4(c,0.);vec2 m=(c+.2+.6*s.yz)*TC;float r=TC*(.48+.20*s.w);
  vec2 d=(p-m)/r;float L=length(d),Ls=length(d+SOLXY*.38);if(min(L,Ls)>=1.)continue;
  vec3 Tm=ter(m);if(s.x>=Tm.r*1.15*smoothstep(-TC*.76,-TC*1.05,sdf(m))*(1.-smoothstep(.68,.78,Tm.g)))continue;
  sk=max(sk,smoothstep(1.,.7,Ls));
  if(L>=1.)continue;
  vec4 v=rnd4(c,1.);float a=atan(d.y,d.x)+v.x*6.28;
  // granar växer i egna bestånd, mest uppe vid fjället, med enstaka granar i lövskogen
  float g=step(v.w,.06+.94*smoothstep(.50,.62,noise(m*.0009+31.)+.3*Tm.g));
  if(g>.5)L/=.72+.28*abs(fract(a*(1.4324+.1592*floor(v.y*3.)))-.5)*2.;   // 9-11 grenar som en stjärna
  else L/=.86+.14*abs(sin(a*(2.5+floor(v.y*3.)*.5)));                    // 5-7 bulor runt kronan, som ett moln
  if(L>=1.)continue;
  float h=(g>.5?1.15*(1.-L):sqrt(1.-L*L))*r*(.8+.4*v.x);
  if(h>bh){bh=h;L1=L;r1=r;d1=d;s1=v;gran=g;}}
 tradSk=sk;
 if(bh<0.)return vec4(0.);
 vec3 lov;
 if(gran>.5){
  lov=mix(vec3(.13,.29,.19),vec3(.20,.37,.21),s1.z);
  lov*=.82+.42*dot(normalize(d1+1e-4),SOLXY)*smoothstep(0.,.25,L1)+.32*(1.-L1);
 }else{
  lov=s1.z<.45?vec3(.17,.35,.15):s1.z<.8?vec3(.24,.43,.17):vec3(.35,.50,.20);
  lov*=(.52+.78*rund(d1,L1))*(.86+.28*noise(p*.06))*mix(.74,1.,smoothstep(1.,.72,L1));}
 return vec4(lov,clamp((1.-L1)*r1*uS+.15,0.,1.));}
// en rundad sten. d = läget från mitten (0-1), ger färg och täckning
vec4 sten(vec2 d,float r,vec4 v){
 float a=atan(d.y,d.x)+v.x*6.28,L=length(d)/(.86+.09*sin(a*2.)+.05*sin(a*3.+v.y*6.28));
 if(L>=1.)return vec4(0.);
 return vec4(mix(STEN1,STEN2,v.z)*(.62+.62*rund(d,L)),clamp((1.-L)*r*uS+.2,0.,1.));}
// buskar, stenar och blommor på land
#define SC 112.
vec3 smatt(vec2 p,vec3 mark){
 vec2 c0=floor(p/SC-.5);vec3 c=mark;                          // det som står i de fyra närmaste rutorna kan nå hit
 for(int j=0;j<=1;j++)for(int i=0;i<=1;i++){vec2 k=c0+vec2(i,j)+vec2(57.,91.);
  vec4 s=rnd4(k,0.);if(s.x>.5)continue;                       // ungefär hälften av rutorna är alltid tomma
  vec2 m=(k-vec2(57.,91.)+.2+.6*s.yz)*SC,d=p-m;
  float nar=max(50.,38.+28.*s.w);if(dot(d,d)>nar*nar)continue;
  float e=sdf(m);if(e>-40.)continue;
  vec3 T=ter(m);vec4 v=rnd4(k,1.);
  float oppet=smoothstep(-105.,-135.,e)*(1.-smoothstep(.12,.22,T.g));     // gräs eller myr, en bit från stranden
  float berg=smoothstep(.3,.4,T.g);
  float pSten=.03+.07*berg,pBuske=oppet*(.05+.30*smoothstep(.05,.3,T.r)*(1.-smoothstep(.7,.95,T.r))+.08*T.b);
  float pBlom=oppet*.45*smoothstep(.55,.63,mj(m*.0017+11.))*(1.-smoothstep(.2,.5,T.r))*(1.-smoothstep(.1,.3,T.b));
  if(s.x<pSten){
   float r=18.+20.*s.w*s.w;vec4 st=sten(d/r,r,v);
   c*=1.-.38*smoothstep(1.,.6,length(d/r+SOLXY*.45));
   c=mix(c,st.rgb,st.a);
  }else if(s.x<pSten+pBuske){
   float r=28.+20.*s.w;vec2 q=d/r;
   c*=1.-.34*smoothstep(1.,.65,length(q+SOLXY*.35));
   float L=length(q)/(.84+.16*abs(sin((atan(q.y,q.x)+v.x*6.28)*2.5)));
   if(L<1.)c=mix(c,mix(vec3(.27,.44,.17),vec3(.42,.55,.23),v.z)*(.62+.62*rund(q,L)),clamp((1.-L)*r*uS+.15,0.,1.));
  }else if(s.x<pSten+pBuske+pBlom){
   vec3 f=v.w<.5?vec3(.99,.98,.93):v.w<.85?vec3(1.,.86,.30):vec3(.90,.62,.86);     // prästkragar, smörblommor, rallarros
   for(int n=0;n<5;n++){                                                              // en liten tuva med fem blommor
    float w=float(n)*2.4+v.x*6.28;vec2 o=vec2(cos(w),sin(w))*(6.+float(n)*8.5);
    c=mix(c,f,clamp((10.-length(d-o))*uS+.4,0.,1.));}
  }}
 return c;}
// stenar i vattnet alldeles intill stranden (närmare än båten kan komma), med skum runt
vec3 strandsten(vec2 p,vec3 col){
 vec2 c0=floor(p/SC-.5);
 for(int j=0;j<=1;j++)for(int i=0;i<=1;i++){vec2 k=c0+vec2(i,j)+vec2(23.,140.);
  vec4 s=rnd4(k,0.);if(s.x>.52)continue;
  vec2 m=(k-vec2(23.,140.)+.2+.6*s.yz)*SC,d=p-m;
  float r=15.+17.*s.w*s.w;if(dot(d,d)>r*r*2.75)continue;
  float e=sdf(m);if(e<4.||e>62.)continue;
  if(s.x>=.10+.42*smoothstep(.5,.72,noise(m*.0025+40.)))continue;
  float L=length(d)/r;vec4 v=rnd4(k,1.),st=sten(d/r,r,v);
  col*=1.-.30*smoothstep(1.25,.7,length(d/r+SOLXY*.4));
  col=mix(col,vec3(.93,.97,.99),.5*smoothstep(1.45,1.1,L)*smoothstep(.8,1.,L)*(.6+.6*noise(p*.06+uT*.4)));
  col=mix(col,st.rgb*.92,st.a);}
 return col;}
${window.VASS}// marken, stranden och allt som växer där. e = avståndet till vattnet (negativt på land)
vec3 landFarg(vec2 p,float e){
 vec4 tr=skog(p);if(tr.a>=1.)return tr.rgb;                    // under en krona behövs ingen mark
 vec3 T=ter(p);
 float bryt=mj(p*.0085+2.)-.5,px=1.2/uS;vec3 c=vec3(0.);
 if(T.g<.42&&(e<-30.||T.g>.14)){                              // annars täcks gräset helt av berg eller sand
  float stor=mj(p*.0026+3.),mell=noise(p*.008+7.),fin=nara();
  c=mix(GRAS1,GRAS2,smoothstep(.3,.7,stor*.8+mell*.2));
  if(fin>0.)c*=1.+(noise(p*.25)-.5)*.16*fin;
  // myr: gulbrun starr med mörka gölar
  float myr=smoothstep(.2,.5,T.b+(mell-.5)*.2);
  if(myr>0.){
   vec3 mc=mix(MYR1,MYR2,smoothstep(.3,.7,fbm(p*.0026+9.)));
   float gol=mj(p*.0062+4.)-.735;
   mc*=1.+.12*smoothstep(-.05,-.01,gol);                      // ljusare kant runt gölen
   c=mix(c,mix(mc,GOL,smoothstep(-.6,.6,gol*140.*uS)),myr);}
  c=mix(c,BOTTEN,smoothstep(.7,1.,T.r)*(1.-myr*.5));}
 // berghällar och snö: stora, mjukt upplysta former
 float rk=smoothstep(.25,.31,T.g+bryt*.2);
 if(rk>0.){
  float a=mj(p*.0052+5.);
  vec2 g=vec2(mj((p+vec2(22.,0.))*.0052+5.),mj((p+vec2(0.,22.))*.0052+5.))-a;
  float lj=1.-dot(g,SOLXY)*1.9;
  vec3 st=mix(STEN1,STEN2,smoothstep(.3,.7,a))*lj*(.95+.1*noise(p*.045));
  st=mix(st,vec3(.50,.54,.36)*lj,.55*smoothstep(.60,.70,mj(p*.0047+60.)));      // mossa och ljung i svackorna
  st=mix(st,vec3(.93,.96,.99)*mix(1.,lj,.45),smoothstep(.74,.78,T.g+bryt*.12));
  c=mix(c,st,rk);}
 // stranden: en jämn sandkant som är olika bred, och en låg kant där gräset börjar
 float b=70.+56.*(noise(p*.0032+20.)-.5);
 if(e>-b-60.){
  vec2 s=vec2(24.,0.);
  vec2 ut=vec2(sdf(p+s)-sdf(p-s),sdf(p+s.yx)-sdf(p-s.yx));ut/=max(length(ut),1.);
  float mot=dot(ut,SOLXY);                                    // 1 = slänten vetter mot solen, -1 = i skugga
  vec3 sa=mix(SAND1,SAND2,smoothstep(-26.,-8.,e))*(1.+mot*.07);
  sa*=1.-(1.-smoothstep(0.,30.,e+b))*(.10+.20*max(0.,-mot));   // gräskantens skugga på sanden
  c*=1.+mot*.20*smoothstep(-b-46.,-b,e)*(1.-rk);
  vec3 klippa=c*(1.+mot*.22*smoothstep(-60.,0.,e))*mix(1.,.72,smoothstep(-22.,-4.,e));
  c=mix(mix(sa,klippa,rk),c,smoothstep(-b+px,-b-px,e));}
 if(e<-20.&&T.r*(1.-T.b)<.97)c=smatt(p,c);                   // inne i tät skog syns inget av det lilla
 return mix(c*(1.-tradSk*.42),tr.rgb,tr.a);}
`;
