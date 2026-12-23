// ================= VATTENFALLEN: Niagara, Forsarna och Victoriafallen =================
// Bara till för att titta på: de påverkar inte fisket, går inte att trycka på och är inget hinder. I kartan är det land där de ligger (fall i världens karta.js
// säger var), och här får det landet strömmande vatten på sig, från sjön ovanför till sjön nedanför.
// Fallet är ett rutnät av trianglar som följer vattnets väg: strömmen in mot kanten, ner för fallet och ut i sjön. Varje hörn vet hur många sekunder vattnet har varit
// på väg dit (tau), så att mönstret följer med vattnet: det går lugnt i strömmen, sträcks ut över kanten och bromsar i skummet.
//   under   vattnet, skummet och dimman ritas i kartans egen WebGL-bild (batGL), ovanpå marken men under träden, med samma sol, skuggor och natt som resten av kartan
//   over    några dimslöjor som driver bort över båten
//   bygg3D  fallen i 3D-vyn
// Syns inget fall görs inget arbete. Den som vill ha mindre rörelse får stilla vatten.
(() => {
const FALL = window.VARLD && window.VARLD.data.fall; if (!FALL || !FALL.length) return;
const { PI, sin, cos, hypot, min, max, floor, abs, exp, sqrt } = Math;
const klamp = (x, a, b) => max(a, min(b, x)), sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const lugnt = matchMedia('(prefers-reduced-motion:reduce)').matches;
const hash = n => { const s = sin(n * 127.1) * 43758.5453; return s - floor(s); }, brus = x => { const i = floor(x), f = x - i; return mix(hash(i), hash(i + 1), f * f * (3 - 2 * f)); };      // slump, alltid densamma

// ---------------- formen ----------------
// Varje fall har strömlinjer. linje(q) ger punkterna för q = 0 till 1 tvärs över: [där strömmen börjar, kant, fot, (kant, fot ...), där skummet är slut].
// vatten(q, x, y) = hur långt innanför vattnets kant punkten är (minus = klippa), utöver sidorna. fart: strömmens, i fallet och ute i sjön, i världsenheter per sekund.
const bage = (cx, cy, rx, ry, v) => [cx + cos(v) * rx, cy + sin(v) * ry];
const oval = (x, y, a, b, rx, ry, v = 0) => { const c = cos(v), n = sin(v), p = (x - a) * c + (y - b) * n, q = (y - b) * c - (x - a) * n, r = hypot(p / rx, q / ry); return (r - 1) * min(rx, ry); };      // hur långt utanför en oval
const FORMER = {
  // Niagara: en hästsko. Vattnet kommer söderifrån och faller in mot mitten från tre håll
  nordamerika: {
    linje: q => {
      const v = mix(PI * 1.04, -PI * .04, q), j = (brus(q * 13 + 3) - .5) * 34, k = bage(31572, 10092, 268 + j, 240 + j, v), f = bage(31572, 10088, 152 + j * .5, 118 + j * .5, v);
      return [[mix(31200, 31820, q), 10660 - 60 * sin(q * PI)], k, f, [mix(31320, 31840, q) + (brus(q * 5) - .5) * 60, 9560 + 120 * sin(q * PI)]];
    },
    langd: 860, hall: 1, kolumner: 60, fart: [75, 200, 60], skum: 330, ut: [0, -1], farg: [.27, .54, .55], dimma: { a: [31500, 10110], b: [31640, 10110], r: 250 }, bage: [31510, 10040, 215],
  },
  // Forsarna: en å som hoppar ner för tre trappsteg mellan stenarna
  amazonas: {
    linje: q => {
      const s = q - .5, j = i => (brus(q * 4 + i * 17) - .5) * 64, P = (x, y, w, i, b = 22, v = .9) => { const c = cos(v), n = sin(v), f = j(i) - b * cos(s * PI); return [x + s * w * n + f * c, y - s * w * c + f * n]; };      // v = åt vilket håll vattnet rinner
      return [P(4215, 10170, 300, 9), P(4336, 10334, 200, 1), P(4380, 10388, 206, 1), P(4428, 10446, 250, 2, -26, 1), P(4470, 10510, 262, 2, -26, 1), P(4520, 10560, 330, 3, 16, 1.22), P(4552, 10640, 350, 3, 16, 1.22), P(4680, 10940, 470, 8, 16, 1.2)];
    },
    vatten: (q, x, y) => min(oval(x, y, 4418, 10398, 30, 22, .9), oval(x, y, 4452, 10596, 34, 22, -.4), oval(x, y, 4590, 10530, 32, 26, .3)),
    langd: 300, hall: -1, kolumner: 34, fart: [75, 165, 50], skum: 190, ut: [.35, .93], farg: [.23, .42, .40], dimma: { a: [4440, 10640], b: [4640, 10600], r: 150 }, bage: [4500, 10540, 135],
  },
  // Victoriafallen: en lång, tunn ridå av vatten som faller ner i en trång klyfta. Öar på kanten delar den, och ur klyftan rinner vattnet genom några glipor i klippan mitt emot
  afrika: {
    linje: q => {
      const y = mix(22560, 24230, q), j = (brus(q * 26 + 1) - .5) * 44 + (brus(q * 9 + 9) - .5) * 84;
      return [[26690, y], [27034 + j, y], [27150 + j * .6, y], [27560, y + (brus(q * 6) - .5) * 90]];
    },
    vatten: (q, x, y) => min(oval(x, y, 27014, 22960, 80, 46, .1), oval(x, y, 27004, 23650, 88, 60, -.1), oval(x, y, 26846, 23290, 150, 44),
      ...[[22600, 230], [23150, 190], [23590, 170], [24070, 190]].map(([b, h]) => oval(x, y, 27268, b, 44, h))),
    langd: 1670, hall: 1, kolumner: 120, fart: [60, 180, 45], skum: 100, ut: [1, .1], farg: [.36, .43, .31], dimma: { a: [27190, 22700], b: [27190, 24040], r: 170 }, bage: [27040, 23420, 250],
  },
};
const F = FORMER[window.VARLD.id]; if (!F) return;

// raderna i rutnätet: [hur långt på väg från en punkt till nästa]. steg: från en trappas fot till nästa kant, där mönstret börjar om i mitten
const RAD = { strom: [0, .12, .25, .38, .5, .62, .72, .81, .88, .94, .98, 1], steg: [0, .1, .2, .3, .4, .499, .5, .6, .7, .8, .9, 1], fall: [0, .07, .18, .34, .5, .66, .82, .93, 1], ut: [0, .03, .07, .12, .18, .26, .35, .45, .56, .68, .8, .9, 1] };
const UTANFOR = 60;      // så långt utanför vattnets sidor går rutnätet, så att stranden kan slingra sig
let nat = null;
function vaven() {      // hörnen: x, y, u (längs kanten), tau, g (0 = kanten, 1 = foten), m (hur långt innanför vattnets kant), k (skum)
  const N = F.kolumner, L = [...Array(N + 1)].map((_, i) => F.linje(i / N)), D = L[0].length, v = [], idx = [], tau = L.map(() => 0), typer = L[0].slice(1).map((_, d) => d % 2 ? 'fall' : !d ? 'strom' : d === D - 2 ? 'ut' : 'steg'); let n0 = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const alla = typer.map((typ, d) => RAD[typ].map(f => L.map(l => {      // en mjuk kurva genom punkterna: rakt i fallet, och strömmen svänger mot kanten
    const a = l[d], b = l[d + 1]; if (typ === 'fall') return [mix(a[0], b[0], f), mix(a[1], b[1], f)]; const sist = typ === 'ut';
    const h = riktn(a, b), ta = d ? riktn(l[d - 1], a) : h, B = sist ? h : riktn(b, l[d + 2]), A = sist ? [ta[0] * .3 + h[0] * .7, ta[1] * .3 + h[1] * .7] : ta, k = hypot(b[0] - a[0], b[1] - a[1]) * (sist ? .5 : .8), f2 = f * f, f3 = f2 * f, h1 = 2 * f3 - 3 * f2 + 1, h2 = f3 - 2 * f2 + f, h4 = f3 - f2;
    return [0, 1].map(i => a[i] * h1 + A[i] * k * h2 + b[i] * (1 - h1) + B[i] * k * h4);
  })));
  const sidor = [0, N].map(i => alla.flatMap(rader => rader.map(P => P[i]))), tillSidan = (x, y) => { let b = 1e9; for (const S of sidor) for (let i = 1; i < S.length; i++) { const [ax, ay] = S[i - 1], dx = S[i][0] - ax, dy = S[i][1] - ay, t = klamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); b = min(b, hypot(x - ax - dx * t, y - ay - dy * t)); } return b; };
  // svänger strömmen inåt i en skarv får kolumnen utanför inte gå så långt ut att den viker sig över sig själv
  const smal = (i, sida) => alla.slice(1).map((_, d) => { const A = alla[d], a = A[A.length - 1][i], h = riktn(A[A.length - 2][i], a), g = riktn(a, alla[d + 1][1][i]), v = Math.atan2(h[0] * g[1] - h[1] * g[0], h[0] * g[0] + h[1] * g[1]) * sida * F.hall; return v > .3 ? [a, 1 / Math.tan(v / 2)] : null; }).filter(Boolean), smala = [smal(0, -1), smal(N, 1)];
  typer.forEach((typ, d) => {
    const R = RAD[typ], rader = alla[d], sist = typ === 'ut', n1 = R.length - 1, hall = (r, i) => { const a = rader[max(0, r - 1)][i], b = rader[max(1, r)][i], h = riktn(a, b), o = !r && d ? alla[d - 1] : r === n1 && !sist ? alla[d + 1] : null; if (!o) return h; const g = r ? riktn(o[0][i], o[1][i]) : riktn(o[o.length - 2][i], o[o.length - 1][i]); return riktn([0, 0], [h[0] + g[0], h[1] + g[1]]); };      // åt vilket håll vattnet rinner, i skarven mellan två delar åt hållet mitt emellan
    R.forEach((f, r) => {
      const P = rader[r], v0 = typ === 'fall' ? mix(F.fart[0] * 1.6, F.fart[1], sstep(0, .4, f)) : sist ? mix(F.fart[1] * .5, F.fart[2], sstep(0, .3, f)) : d ? F.fart[0] : F.fart[0] * mix(.7, 1.5, f * f);
      if (r) for (let i = 0; i <= N; i++) tau[i] += hypot(P[i][0] - rader[r - 1][i][0], P[i][1] - rader[r - 1][i][1]) / v0;
      for (let j = -1; j <= N + 1; j++) {      // en kolumn till på varje sida, tvärs mot strömmen
        const i = klamp(j, 0, N), langt = j === i ? 0 : smala[j < 0 ? 0 : 1].reduce((l, [q, k]) => min(l, hypot(P[i][0] - q[0], P[i][1] - q[1]) * k), UTANFOR), ute = (j - i) * langt, [tx, ty] = hall(r, i), x = P[i][0] - ty * ute * F.hall, y = P[i][1] + tx * ute * F.hall, l = L[i], kvar = hypot(x - l[d + 1][0], y - l[d + 1][1]), gatt = hypot(x - l[d][0], y - l[d][1]);
        const g = typ === 'fall' ? max(f, .001) : sist ? 1 + gatt / F.skum : d ? f < .5 ? 1 + 3 * f : -kvar / 60 : -kvar / 200;
        const k = typ === 'fall' ? 1 : sist ? exp(-gatt / F.skum * 1.3) * (1 - sstep(.75, 1, f)) : d ? .66 : sstep(0, .35, f) * mix(.14, .60, exp(-kvar / 120));
        v.push(x, y, i / N * F.langd + ute, tau[i], g, min(j === i ? tillSidan(x, y) : -langt, F.vatten ? F.vatten(i / N, x, y) : 1e3), k); x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
      }
      if (r && !(typ === 'steg' && f === .5)) for (let i = 0; i < N + 2; i++) { const a = n0 + (r - 1) * (N + 3) + i, b = a + N + 3; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    });
    n0 += R.length * (N + 3);
  });
  return nat = { v: new Float32Array(v), i: new Uint16Array(idx), n: idx.length, ruta: [x0, y0, x1, y1] };
}
const riktn = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };

// ---------------- vattnet på kartan ----------------
const HUVUD = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#define NOGA highp
#else
precision mediump float;
#define NOGA mediump
#endif
`;
const VS = `attribute vec4 a;attribute vec3 b;uniform vec2 uRes,uCtr,uCam;uniform float uS;varying vec4 vA;varying vec3 vB;
void main(){vA=a;vB=b;vec2 f=vec2((a.x-uCam.x)*uS+uCtr.x,uCtr.y-(a.y-uCam.y)*uS);
 float z=b.x>.0005&&b.x<1.6?-.036:-.004;gl_Position=vec4(f/uRes*2.-1.,z,1.);}`;      // träden ligger högre och syns ovanför (kartnatur.js sparar deras höjd), och stenarna sticker upp i strömmen men inte i själva fallet
const DELAT = `uniform vec2 uKS,uCam,uBat,uRes;uniform float uS,uT,uNatt;uniform vec3 uTon,uLyft;uniform sampler2D uN,uForm;uniform NOGA sampler2D uD;
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);vec4 h=texture2D(uN,(mod(i,256.)+.5)/256.);return mix(mix(h.x,h.y,u.x),mix(h.z,h.w,u.x),u.y);}
vec3 brusL(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f),du=6.*f*(1.-f);vec4 h=texture2D(uN,(mod(i,256.)+.5)/256.);
 return vec3(du*vec2(mix(h.y-h.x,h.w-h.z,u.y),mix(h.z-h.x,h.w-h.y,u.x)),mix(mix(h.x,h.y,u.x),mix(h.z,h.w,u.x),u.y));}
float sdf(vec2 p){vec4 t=texture2D(uD,p/uKS);return (t.r*65280.+t.g*255.-32896.)*.5;}
// samma ton som vattnet har i bat.js
vec3 ton(vec3 c,vec2 p){vec2 nb=p-uBat,q=gl_FragCoord.xy/uRes-.5;c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.09+.18*uNatt)*(uTon+uNatt*vec3(.30,.29,.20)*exp(-dot(nb,nb)/140000.))+uLyft;return c*(.94-.33*dot(q,q));}
`;
const FS = () => HUVUD + `varying vec4 vA;varying vec3 vB;uniform vec3 uFa;uniform vec2 uUt;uniform sampler2D uM;` + DELAT + window.KartNatur.LJUSKOD + `
void main(){
 vec2 p=vA.xy;float u=vA.z,g=vB.x,k=vB.z,px=1./uS,t=vA.w-uT;
 float n0=noise(p*.0075+3.),n1=noise(p*.021),n2=noise(p*.055+7.),m=vB.y+(n0-.5)*44.+(n1-.5)*34.+(n2-.5)*18.;if(m<-50.)discard;
 vec3 F=texture2D(uForm,p*.000488).rgb;float e=sdf(p);e+=(F.b-.5)*34.+(texture2D(uForm,p*.0021).b-.5)*20.;
 float land=smoothstep(56.,10.,e)*smoothstep(0.,.03,k),fall=smoothstep(-.012,.02,g)*(1.-smoothstep(.80,1.02,g)),fot=smoothstep(.45,.95,g)*(1.-smoothstep(1.,2.2,g));
 vec4 L=ljuskarta(p-uCam);float sol=(1.-L.g*.75)*(1.-L.a),si=mix(smoothstep(-20.,120.,m),1.,land);fot*=si;      // i sjön tar skummet slut i flikar åt sidorna
 // skummet: ett nät som följer med strömmen, och ute i sjön driver det bort och glesnar
 vec2 w=p-uUt*uT*24.,q=vec2(u*.0031,t*.234375);
 float s1=texture2D(uM,g<1.?q:w*.0026).g,s2=texture2D(uM,g<1.?q*vec2(1.9,2.)+.37:w*.0047+.37).g,sm=s1*.6+s2*.4,d=k*si*(g<1.?.75+.5*n0:.45+1.1*n0),sk=smoothstep(1.-d,1.30-d*.8,sm);
 // vattnet själv: grunt över klippan, med solens ljusnät på botten som i bat.js, och strimmor där strömmen är stark
 float s3=texture2D(uM,vec2(u*.0017+.6,t*.171875)).b,nara=smoothstep(-1.1,-.1,g)*step(g,.9);
 float cb=clamp(.018/uS,.02,.3),c1=noise(p*.045+vec2(uT*.12,uT*.07))-noise(p*.0617-vec2(uT*.09,-uT*.11));vec2 c3=vec2(c1+cb,c1-cb),c4=1.-min(abs(c3),1.),c5=c4*c4;c5*=c5;c4*=c5*c5*c5;c3=sign(c3)*(1.-c4);
 vec3 fa=uFa*mix(vec3(.88,.95,.97),vec3(1.12,1.09,1.05),n0),c=fa*(.70+.5*s3)+fa*(c3.x-c3.y)/(26.*cb)*.75*sol*(1.-nara*.8);
 // fallet: tunna strängar av vatten sida vid sida, i klunga efter klunga. Högst upp är vattnet slätt och genomskinligt, längre ner är allt vitt
 float a1=texture2D(uM,vec2(u*.0026,t*.28125)).r,a2=texture2D(uM,vec2(u*.0049+.37,t*.375)).r,a3=texture2D(uM,vec2(u*.0040,t*.5)).b,st=a1*.50+a2*.36+a3*.20-.03;
 float gr0=mix(.57,.26,smoothstep(.0,.40,g+.3*(n1-.5))),vit=smoothstep(gr0-.20,gr0+.20,st);
 vec3 cf=mix(mix(mix(fa*1.12,vec3(.62,.76,.80),.25),mix(fa,vec3(.60,.73,.79),.8),smoothstep(0.,.35,g)),vec3(.97,.99,1.),vit);
 cf*=mix(.86,1.03,a2)*mix(.90,1.05,a3)*(1.-.20*smoothstep(.35,.8,g));
 // där det landar kokar det: mjuka moln av skum som lyser på den sida solen står, med finare skum i
 vec2 kp=p*.0030-uUt*uT*.05,kq=p*.0062+uUt.yx*uT*.0625-uUt*uT*.0625,so=uSolR*.022;
 float h1=texture2D(uM,kp,2.4).b,h2=texture2D(uM,kq,2.2).b,h=h1*.6+h2*.4,lj=(h1-texture2D(uM,kp+so,2.4).b)*.6+(h2-texture2D(uM,kq+so*1.5,2.2).b)*.4,sf=texture2D(uM,p*.0050-uUt*uT*.09+h*.08).g*.55+s2*.45;
 vec3 cs=mix(vec3(.70,.83,.88),vec3(.985,.995,1.),clamp(smoothstep(.02,.55,sf)*.75+(h-.35)*.9,0.,1.))*(.95+1.1*lj*sol);
 float ko=smoothstep(.40,.74,fot*1.05+(h-.5)*.50+(sm-.5)*.5);
 float a=land*(.80+.17*smoothstep(38.,6.,abs(e)));vec3 vs=vec3(.93,.97,.98);
 c=mix(c,vs,sk*.86);a=max(a,sk*.86);c=mix(c,cf,fall);a=max(a,fall);c=mix(c,cs,ko);a=max(a,ko);
 // kanten: sista biten är vattnet slätt och mörkt innan det bryter
 c*=1.-.24*smoothstep(-.30,-.02,g)*(1.-smoothstep(-.02,.03,g))*(1.-sk*.7);
 // mot marken en tunn kant av skum, och utanför den blöt, mörk sten
 float inne=mix(smoothstep(-30.,20.,m),smoothstep(-px,px,m),max(land,fall)),ring=smoothstep(15.,1.,m+(s1-.5)*16.)*land;
 c=mix(c,vs*.96,ring*.55*(1.-fall));c*=.60+.40*sol;a*=inne;
 float mork=(1.-inne)*smoothstep(14.,-12.,e)*smoothstep(-50.,0.,m)*(.26+.34*smoothstep(-.1,.3,g)*(1.-smoothstep(1.6,2.6,g)));
 gl_FragColor=vec4(ton(c,p)*a,a+mork*(1.-a));
}`;
// dimman från fallet: driver med vinden, lättar och tunnas ut. På dagen syns en svag regnbåge i den
const DIM_V = `attribute vec2 a;uniform vec2 uRes,uCtr,uCam;uniform float uS;uniform vec4 uRuta;varying vec2 p;
void main(){p=mix(uRuta.xy,uRuta.zw,a);gl_Position=vec4(((p-uCam)*vec2(1.,-1.)*uS+uCtr)/uRes*2.-1.,0.,1.);}`;
const DIM_F = HUVUD + 'varying vec2 p;uniform vec4 uAB;uniform float uR,uTat;uniform vec4 uBage;uniform vec2 uSol;' + DELAT + `
void main(){
 vec2 V=vec2(.80,-.60),ab=uAB.zw-uAB.xy,q=p-uAB.xy,h=q-ab*clamp(dot(q,ab)/max(dot(ab,ab),1.),0.,1.);
 float l=dot(h,V),f=length(h-V*l*(l>0.?.62:0.))/uR,form=exp(-f*f*2.2);
 vec2 w=V*uT;float n1=noise(p*.0052-w*.25),n2=noise(p*.0125-w*.375+n1*1.2),n3=noise(p*.029-w*.75+n2),n=n1*.50+n2*.32+n3*.18;
 float a=clamp(form*(smoothstep(.22,.80,n+form*.22)*1.05+.06),0.,1.)*uTat;
 vec3 c=ton(vec3(.95,.98,1.)*(.90+.16*(n2-n1+.3)),p)*a;
 // regnbågen: en båge på den sida av dimman som är vänd från solen
 if(uBage.w>.01){vec2 o=p-uBage.xy;float r=length(o),t=(r-uBage.z)/36.,b=smoothstep(-.1,.75,dot(o/max(r,1.),-uSol))*exp(-f*f*1.4)*(.35+.65*n)*uBage.w;
  vec3 s=clamp(1.-abs(t*2.6-vec3(.95,.0,-.95)),0.,1.);c+=s*b;}
 gl_FragColor=vec4(c,a);
}`;
// mönstren (natur/rita_fall.py): strimmor, skum och moln under varandra i en grå bild, som blir rött, grönt och blått på grafikkortet
let monster = null;
function hamta() {
  if (monster) return; monster = { im: new Image(), px: null };
  monster.im.onload = () => { const S = monster.im.naturalWidth, c = document.createElement('canvas'), x = (c.width = S, c.height = S * 3, c.getContext('2d', { willReadFrequently: true })); x.drawImage(monster.im, 0, 0); const d = x.getImageData(0, 0, S, S * 3).data, n = S * S, ut = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { ut[i * 4] = d[i * 4]; ut[i * 4 + 1] = d[(i + n) * 4]; ut[i * 4 + 2] = d[(i + 2 * n) * 4]; ut[i * 4 + 3] = 255; } monster.px = ut; monster.S = S; };
  monster.im.src = 'img/varldar/fall/vatten.webp';
}
const ENHET = 15;      // texturenheten (0-14 används av bat.js, vaxter.js och kartnatur.js)
let gl = null, P = null;
function starta() {
  const cv = document.getElementById('batGL'); if (!cv || !window.KartNatur) return false;
  if (!gl) { gl = cv.getContext('webgl'); if (!gl) return false; cv.addEventListener('webglcontextlost', () => { P = null; }); }
  if (gl.isContextLost() || !monster || !monster.px) return false;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, buf = (typ, d) => { const b = gl.createBuffer(); gl.bindBuffer(typ, b); gl.bufferData(typ, d, gl.STATIC_DRAW); return b; };
  const bygg = (V, G, attr) => {
    const v = sh(gl.VERTEX_SHADER, V), f = sh(gl.FRAGMENT_SHADER, G), pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); attr.forEach((a, i) => gl.bindAttribLocation(pr, i, a)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.error(gl.getShaderInfoLog(v), gl.getShaderInfoLog(f), gl.getProgramInfoLog(pr)); return null; }
    const u = {}; for (let i = 0, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(pr, i).name; u[a] = gl.getUniformLocation(pr, a); } return { pr, u };
  };
  const tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + ENHET); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, monster.S, monster.S, 0, gl.RGBA, gl.UNSIGNED_BYTE, monster.px); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  P = { vatten: bygg(VS, FS(), ['a', 'b']), dimma: bygg(DIM_V, DIM_F, ['a']), ruta: buf(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])), v: buf(gl.ARRAY_BUFFER, nat.v), i: buf(gl.ELEMENT_ARRAY_BUFFER, nat.i) };
  return true;
}
const syns = (b, [x0, y0, x1, y1], m) => { const w = b.W / 2 / b.skala; return x1 + m > b.kam.x - w && x0 - m < b.kam.x + w && y1 + m > b.kam.y - b.CY / b.skala && y0 - m < b.kam.y + (b.H - b.CY) / b.skala; };
const tiden = t => lugnt ? 7 : t % 1024;      // mönstren går jämnt upp på 1024 sekunder
const nara = b => klamp(2 - b.zoom, 0, 1);      // dimman tonas bort när kameran zoomar in för att fiska (som i liv.js). Vattnet är kvar, annars hade man sett marken under
const VIND = [.80, -.60];                       // åt vilket håll dimman driver
function under(ctx, t, b) {
  if (!nat) vaven(); if (!b.redo || !syns(b, nat.ruta, 3000)) return; hamta(); if (!syns(b, nat.ruta, 300) || !P && !starta() || !P.vatten || !P.dimma) return;
  const cv = gl.canvas, q = cv.width / b.W, D = window.DYGN, V = window.VADER, a = nara(b); if (!cv.width) return;
  const gemensamt = ({ pr, u }) => {
    gl.useProgram(pr); gl.uniform2f(u.uRes, cv.width, cv.height); gl.uniform2f(u.uCtr, b.W / 2 * q, (b.H - b.CY) * q); gl.uniform2f(u.uCam, b.kam.x, b.kam.y); gl.uniform1f(u.uS, b.skala * q); gl.uniform1f(u.uT, tiden(t)); gl.uniform1i(u.uN, 0);
    gl.uniform2f(u.uBat, b.bat.x, b.bat.y); gl.uniform1f(u.uNatt, D ? D.morker : 0); gl.uniform3fv(u.uTon, D ? D.ton : [1, 1, 1]); gl.uniform3fv(u.uLyft, D ? D.lyft : [0, 0, 0]); return u;
  };
  gl.viewport(0, 0, cv.width, cv.height); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enableVertexAttribArray(0);
  let u = gemensamt(P.vatten); window.KartNatur.satt(u); gl.uniform2fv(u.uKS, b.varld); gl.uniform3fv(u.uFa, F.farg); gl.uniform2fv(u.uUt, F.ut); gl.uniform1i(u.uM, ENHET); gl.uniform1i(u.uD, 1); gl.uniform1i(u.uForm, 8);
  gl.bindBuffer(gl.ARRAY_BUFFER, P.v); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, P.i);
  gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.drawElements(gl.TRIANGLES, nat.n, gl.UNSIGNED_SHORT, 0); gl.depthMask(true); gl.disable(gl.DEPTH_TEST); gl.disableVertexAttribArray(1);
  if (a > .01) {
    const { a: A, b: B, r } = F.dimma, m = r * 1.5, LJ = window.KartNatur.LJ, dag = (D ? D.solljus * (1 - D.skymning) : 1) * (V ? 1 - V.regn : 1);
    u = gemensamt(P.dimma); gl.uniform4f(u.uAB, ...A, ...B); gl.uniform1f(u.uR, r); gl.uniform1f(u.uTat, .62 * a * (V ? 1 - .3 * V.regn : 1)); gl.uniform4f(u.uBage, ...F.bage, .085 * a * dag); gl.uniform2fv(u.uSol, LJ.sol);
    gl.uniform4f(u.uRuta, min(A[0], B[0]) - m, min(A[1], B[1]) - m - r * 1.6, max(A[0], B[0]) + m + r * 2, max(A[1], B[1]) + m);
    gl.bindBuffer(gl.ARRAY_BUFFER, P.ruta); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  gl.disable(gl.BLEND);
}
// ---------------- dimslöjorna över båten ----------------
// Några tunna slöjor av dimma lossnar från fallet, växer och löses upp. De ritas i kartans vanliga bild, så att de driver förbi över båten
const SLOJOR = 7, SLIV = 9; let slojbild = null, slojton = '';
function slojan() {      // en mjuk, ojämn dimtuss i samma ton som resten av kartan
  const D = window.DYGN, n = D ? D.ton.map(v => floor(klamp(v, 0, 1) * 25) * 10).join() : '250,250,250'; if (slojbild && n === slojton) return slojbild; slojton = n;
  if (!slojbild) { slojbild = document.createElement('canvas'); slojbild.width = slojbild.height = 128; const x = slojbild.getContext('2d'); for (let i = 0; i < 26; i++) { const v = hash(i) * 6.283, d = hash(i + 50) * 34, r = 16 + 22 * hash(i + 90), X = 64 + cos(v) * d, Y = 64 + sin(v) * d, g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } }
  const x = slojbild.getContext('2d'); x.globalCompositeOperation = 'source-in'; x.fillStyle = `rgb(${n})`; x.fillRect(0, 0, 128, 128); x.globalCompositeOperation = 'source-over'; return slojbild;
}
function over(ctx, t, b) {
  bruset(b); if (!nat || !P) return; const a = nara(b), { a: A, b: B, r } = F.dimma; if (a < .01 || !b.redo || !syns(b, nat.ruta, 500)) return;
  const im = slojan(), T = lugnt ? 7 : t; ctx.save();
  for (let i = 0; i < SLOJOR; i++) {
    const s = T / SLIV + i / SLOJOR, n = floor(s), p = s - n, h = i * 31 + n * 7 % 997, k = hash(h), R = r * mix(.35, 1.05, p) * mix(.8, 1.2, hash(h + 1)), l = r * mix(.1, 1.9, 1 - (1 - p) ** 1.4); ctx.globalAlpha = a * .34 * sin(PI * p) ** 1.3 * mix(.6, 1, hash(h + 2));
    const x = mix(A[0], B[0], k) + VIND[0] * l + (hash(h + 3) - .5) * r * .5, y = mix(A[1], B[1], k) + VIND[1] * l + (hash(h + 4) - .5) * r * .5; ctx.drawImage(im, x - R, y - R * .8, R * 2, R * 1.6);
  }
  ctx.restore();
}

// ---------------- bruset ----------------
// Ett lågt brus när båten är nära, ur samma ljudmotor som resten av spelet (ljud.js). Det börjar först när spelaren har tryckt någonstans, för annars får webbläsaren inte låta
let tryckt = false, ljudT = 0, senast = 0; const LANGT = 2300; addEventListener('pointerdown', () => { tryckt = true; }, { once: true, passive: true });
function bruset(b) {
  const nu = performance.now(); if (!tryckt || nu - ljudT < 200) return; ljudT = nu;
  const { a: A, b: B } = F.dimma, x = klamp(b.bat.x, min(A[0], B[0]), max(A[0], B[0])), y = klamp(b.bat.y, min(A[1], B[1]), max(A[1], B[1])), v = document.hidden ? 0 : sstep(LANGT, 300, hypot(b.bat.x - x, b.bat.y - y)) ** 1.5;
  if ((v || senast) && window.LJUD && window.LJUD.fall) window.LJUD.fall(v); senast = v;
}
(window.MARKEN = window.MARKEN || []).push({ under, over });
})();
