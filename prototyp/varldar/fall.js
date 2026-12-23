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
// oar = stenar och öar i fallet, fast = land som sticker ut i sjön ovanför och murar = klippan mitt emot (ovaler: x, y, halva bredden, halva längden, vridning, för murar i stället höjd i meter). fart: strömmens, i fallet och ute i sjön, i världsenheter per sekund.
const bage = (cx, cy, rx, ry, v) => [cx + cos(v) * rx, cy + sin(v) * ry];
const oval = (x, y, a, b, rx, ry, v = 0) => { const c = cos(v), n = sin(v), p = (x - a) * c + (y - b) * n, q = (y - b) * c - (x - a) * n, r = hypot(p / rx, q / ry); return (r - 1) * min(rx, ry); };      // hur långt utanför en oval
const FORMER = {
  // tre: fallet i 3D-vyn. hojd = hur högt varje kant ligger, ojamn = hur mycket kanten går upp och ner och kast = hur långt ut vattnet faller (meter), flank = hur klippan fortsätter åt sidorna (världsenheter från kanten), sten, mark och mossa = färgerna
  // Niagara: en hästsko. Vattnet kommer söderifrån och faller in mot mitten från tre håll
  nordamerika: {
    linje: q => {
      const v = mix(PI * 1.04, -PI * .04, q), j = (brus(q * 13 + 3) - .5) * 34, k = bage(31572, 10092, 268 + j, 240 + j, v), f = bage(31572, 10088, 152 + j * .5, 118 + j * .5, v);
      return [[mix(31200, 31820, q), 10660 - 60 * sin(q * PI)], k, f, [mix(31320, 31840, q) + (brus(q * 5) - .5) * 60, 9560 + 120 * sin(q * PI)]];
    },
    langd: 860, hall: 1, kolumner: 60, fart: [75, 200, 60], skum: 330, ut: [0, -1], farg: [.27, .54, .55], dimma: { a: [31500, 10110], b: [31640, 10110], r: 250 }, bage: [31510, 10040, 215],
    tre: { hojd: [7.6], ojamn: .35, kast: 1.7, flank: [[[-120, -70], [-240, -210], [-320, -420], [-380, -700]], [[120, -100], [240, -260], [410, -410], [640, -520]]], sten: [.56, .52, .455], mark: [.56, .53, .48], mossa: .35 },
  },
  // Forsarna: en å som hoppar ner för tre trappsteg mellan stenarna
  amazonas: {
    linje: q => {
      const s = q - .5, j = i => (brus(q * 4 + i * 17) - .5) * 64, P = (x, y, w, i, b = 22, v = .9) => { const c = cos(v), n = sin(v), f = j(i) - b * cos(s * PI); return [x + s * w * n + f * c, y - s * w * c + f * n]; };      // v = åt vilket håll vattnet rinner
      return [P(4215, 10170, 300, 9), P(4336, 10334, 200, 1), P(4380, 10388, 206, 1), P(4428, 10446, 250, 2, -26, 1), P(4470, 10510, 262, 2, -26, 1), P(4520, 10560, 330, 3, 16, 1.22), P(4552, 10640, 350, 3, 16, 1.22), P(4680, 10940, 470, 8, 16, 1.2)];
    },
    oar: [[4418, 10398, 30, 22, .9], [4452, 10596, 34, 22, -.4], [4590, 10530, 32, 26, .3]],
    langd: 300, hall: -1, kolumner: 34, fart: [75, 165, 50], skum: 190, ut: [.35, .93], farg: [.23, .42, .40], dimma: { a: [4440, 10640], b: [4640, 10600], r: 150 }, bage: [4500, 10540, 135],
    tre: { hojd: [5.1, 3.4, 1.8], ojamn: .75, kast: .8, flank: [[[-130, 60], [-260, 170], [-360, 330], [-420, 480]], [[140, -40], [300, -40], [460, 0], [640, 60]]], sten: [.42, .385, .335], mark: [.53, .45, .34], mossa: .9 },
  },
  // Victoriafallen: en lång, tunn ridå av vatten som faller ner i en trång klyfta. Öar på kanten delar den, och ur klyftan rinner vattnet genom några glipor i klippan mitt emot
  afrika: {
    linje: q => {
      const y = mix(22560, 24230, q), j = (brus(q * 26 + 1) - .5) * 44 + (brus(q * 9 + 9) - .5) * 84;
      return [[26690, y], [27034 + j, y], [27150 + j * .6, y], [27560, y + (brus(q * 6) - .5) * 90]];
    },
    oar: [[27014, 22960, 80, 46, .1], [27004, 23650, 88, 60, -.1]], fast: [[26846, 23290, 150, 44]], murar: [[27268, 22600, 40, 200, 1.0], [27268, 23150, 46, 165, 1.3], [27268, 23590, 42, 145, 1.1], [27268, 24070, 44, 165, 1.2]],
    langd: 1670, hall: 1, kolumner: 120, fart: [60, 180, 45], skum: 100, ut: [1, .1], farg: [.36, .43, .31], dimma: { a: [27190, 22700], b: [27190, 24040], r: 170 }, bage: [27040, 23420, 250],
    tre: { hojd: [8.2], ojamn: .5, kast: 1.5, flank: [[[10, -200], [60, -450], [110, -800]], [[10, 200], [70, 450], [130, 800]]], sten: [.36, .285, .24], mark: [.52, .31, .19], mossa: .3 },
  },
};
const F = FORMER[window.VARLD.id]; if (!F) return;
const utanfor = lista => { const L = lista.filter(Boolean).flat(); return (x, y) => L.reduce((m, o) => min(m, oval(x, y, ...o)), 1e3); };      // hur långt utanför de här ovalerna en punkt är
const vatten = utanfor([F.oar, F.fast, F.murar && F.murar.map(([x, y, a, b]) => [x, y, a, b * 1.12])]), sjon = utanfor([F.fast]);

// raderna i rutnätet: [hur långt på väg från en punkt till nästa]. steg: från en trappas fot till nästa kant, där mönstret börjar om i mitten
const RAD = { strom: [0, .12, .25, .38, .5, .62, .72, .81, .88, .94, .98, 1], steg: [0, .1, .2, .3, .4, .499, .5, .6, .7, .8, .9, 1], fall: [0, .07, .18, .34, .5, .66, .82, .93, 1], ut: [0, .03, .07, .12, .18, .26, .35, .45, .56, .68, .8, .9, 1] };
const UTANFOR = 60;      // så långt utanför vattnets sidor går rutnätet, så att stranden kan slingra sig
let nat = null;
function vaven() {      // hörnen: x, y, u (längs kanten), tau, g (0 = kanten, 1 = foten), m (hur långt innanför vattnets kant), k (skum)
  const N = F.kolumner, L = [...Array(N + 1)].map((_, i) => F.linje(i / N)), D = L[0].length, v = [], djup = [], idx = [], tau = L.map(() => 0), typer = L[0].slice(1).map((_, d) => d % 2 ? 'fall' : !d ? 'strom' : d === D - 2 ? 'ut' : 'steg'); let n0 = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const alla = typer.map((typ, d) => RAD[typ].map(f => L.map(l => {      // en mjuk kurva genom punkterna: rakt i fallet, och strömmen svänger mot kanten
    const a = l[d], b = l[d + 1]; if (typ === 'fall') return [mix(a[0], b[0], f), mix(a[1], b[1], f)]; const sist = typ === 'ut';
    const h = riktn(a, b), ta = d ? riktn(l[d - 1], a) : h, B = sist ? h : riktn(b, l[d + 2]), A = sist ? [ta[0] * .3 + h[0] * .7, ta[1] * .3 + h[1] * .7] : ta, k = hypot(b[0] - a[0], b[1] - a[1]) * (sist ? .5 : .8), f2 = f * f, f3 = f2 * f, h1 = 2 * f3 - 3 * f2 + 1, h2 = f3 - 2 * f2 + f, h4 = f3 - f2;
    return [0, 1].map(i => a[i] * h1 + A[i] * k * h2 + b[i] * (1 - h1) + B[i] * k * h4);
  })));
  const sidor = [0, N].map(i => alla.flatMap(rader => rader.map(P => P[i]))), tillSidan = (x, y) => { let b = 1e9; for (const S of sidor) for (let i = 1; i < S.length; i++) { const [ax, ay] = S[i - 1], dx = S[i][0] - ax, dy = S[i][1] - ay, t = klamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); b = min(b, (x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2); } return sqrt(b); };
  // svänger strömmen inåt i en skarv får kolumnen utanför inte gå så långt ut att den viker sig över sig själv
  const smal = (i, sida) => alla.slice(1).map((_, d) => { const A = alla[d], a = A[A.length - 1][i], h = riktn(A[A.length - 2][i], a), g = riktn(a, alla[d + 1][1][i]), v = Math.atan2(h[0] * g[1] - h[1] * g[0], h[0] * g[0] + h[1] * g[1]) * sida * F.hall; return v > .3 ? [a, 1 / Math.tan(v / 2)] : null; }).filter(Boolean), smala = [smal(0, -1), smal(N, 1)];
  typer.forEach((typ, d) => {
    const R = RAD[typ], rader = alla[d], sist = typ === 'ut', n1 = R.length - 1, hall = (r, i) => { const a = rader[max(0, r - 1)][i], b = rader[max(1, r)][i], h = riktn(a, b), o = !r && d ? alla[d - 1] : r === n1 && !sist ? alla[d + 1] : null; if (!o) return h; const g = r ? riktn(o[0][i], o[1][i]) : riktn(o[o.length - 2][i], o[o.length - 1][i]); return riktn([0, 0], [h[0] + g[0], h[1] + g[1]]); };      // åt vilket håll vattnet rinner, i skarven mellan två delar åt hållet mitt emellan
    R.forEach((f, r) => {
      const P = rader[r], v0 = typ === 'fall' ? mix(F.fart[0] * 1.6, F.fart[1], sstep(0, .4, f)) : sist ? mix(F.fart[1] * .5, F.fart[2], sstep(0, .3, f)) : d ? F.fart[0] : F.fart[0] * mix(.7, 1.5, f * f);
      if (r) for (let i = 0; i <= N; i++) tau[i] += hypot(P[i][0] - rader[r - 1][i][0], P[i][1] - rader[r - 1][i][1]) / v0;
      for (let j = -1; j <= N + 1; j++) {      // en kolumn till på varje sida, tvärs mot strömmen
        const i = klamp(j, 0, N), langt = j === i ? 0 : smala[j < 0 ? 0 : 1].reduce((l, [q, k]) => min(l, hypot(P[i][0] - q[0], P[i][1] - q[1]) * k), UTANFOR), ute = (j - i) * langt, [tx, ty] = hall(r, i), x = P[i][0] - ty * ute * F.hall, y = P[i][1] + tx * ute * F.hall, l = L[i], kvar = hypot(x - l[d + 1][0], y - l[d + 1][1]), gatt = hypot(x - l[d][0], y - l[d][1]);
        const in0 = j === i ? tillSidan(x, y) : -langt, g = typ === 'fall' ? max(f, .001) : sist ? 1 + gatt / F.skum : d ? f < .5 ? 1 + 3 * f : -kvar / 60 : -kvar / 200;
        const k = typ === 'fall' ? 1 : sist ? exp(-gatt / F.skum * 1.3) * (1 - sstep(.75, 1, f)) : d ? .66 : sstep(0, .35, f) * mix(.14, .60, exp(-kvar / 120));
        v.push(x, y, i / N * F.langd + ute, tau[i], g, min(in0, vatten(x, y)), k); if (j === i && k > .03) djup.push(x, y, min(in0, sjon(x, y))); x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y);
      }
      if (r && !(typ === 'steg' && f === .5)) for (let i = 0; i < N + 2; i++) { const a = n0 + (r - 1) * (N + 3) + i, b = a + N + 3; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    });
    n0 += R.length * (N + 3);
  });
  return nat = { djup, v: new Float32Array(v), i: new Uint16Array(idx), n: idx.length, ruta: [x0, y0, x1, y1] };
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
 vec3 cf=fa,cs=fa;float ko=0.;if(fall>.001){      // bara där det syns: de här uppslagen är de dyraste
 float a1=texture2D(uM,vec2(u*.0026,t*.28125)).r,a2=texture2D(uM,vec2(u*.0049+.37,t*.375)).r,a3=texture2D(uM,vec2(u*.0040,t*.5)).b,st=a1*.50+a2*.36+a3*.20-.03;
 float gr0=mix(.57,.26,smoothstep(.0,.40,g+.3*(n1-.5))),vit=smoothstep(gr0-.20,gr0+.20,st);
 cf=mix(mix(mix(fa*1.12,vec3(.62,.76,.80),.25),mix(fa,vec3(.60,.73,.79),.8),smoothstep(0.,.35,g)),vec3(.97,.99,1.),vit);
 cf*=mix(.86,1.03,a2)*mix(.90,1.05,a3)*(1.-.20*smoothstep(.35,.8,g));}
 // där det landar kokar det: mjuka moln av skum som lyser på den sida solen står, med finare skum i
 if(fot>.02){vec2 kp=p*.0030-uUt*uT*.05,kq=p*.0062+uUt.yx*uT*.0625-uUt*uT*.0625,so=uSolR*.022;
 float h1=texture2D(uM,kp,2.4).b,h2=texture2D(uM,kq,2.2).b,h=h1*.6+h2*.4,lj=(h1-texture2D(uM,kp+so,2.4).b)*.6+(h2-texture2D(uM,kq+so*1.5,2.2).b)*.4,sf=texture2D(uM,p*.0050-uUt*uT*.09+h*.08).g*.55+s2*.45;
 cs=mix(vec3(.70,.83,.88),vec3(.985,.995,1.),clamp(smoothstep(.02,.55,sf)*.75+(h-.35)*.9,0.,1.))*(.95+1.1*lj*sol);
 ko=smoothstep(.40,.74,fot*1.05+(h-.5)*.50+(sm-.5)*.5)*smoothstep(.02,.12,fot);}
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
  if (monster) return monster.redo; const m = monster = { im: new Image(), px: null }; let klar; m.redo = new Promise(ok => { klar = ok; });
  m.im.onload = () => { const S = m.im.naturalWidth, c = document.createElement('canvas'), x = (c.width = S, c.height = S * 3, c.getContext('2d', { willReadFrequently: true })); x.drawImage(m.im, 0, 0); const d = x.getImageData(0, 0, S, S * 3).data, n = S * S, ut = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { ut[i * 4] = d[i * 4]; ut[i * 4 + 1] = d[(i + n) * 4]; ut[i * 4 + 2] = d[(i + 2 * n) * 4]; ut[i * 4 + 3] = 255; } m.S = S; m.px = ut; klar(); };
  m.im.onerror = () => { klar(); setTimeout(() => { monster = null; }, 5000); };      // dålig uppkoppling: ett nytt försök om en stund
  m.im.src = 'img/varldar/fall/vatten.webp'; return m.redo;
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
  bruset(b); if (!nat || !P) return; if (tre && b.bat.v < 8) tre.bygg();      // 3D-delen görs i ordning medan båten ligger still, så att det inte hackar när man kastar
  const a = nara(b), { a: A, b: B, r } = F.dimma; if (a < .01 || !b.redo || !syns(b, nat.ruta, 500)) return;
  const im = slojan(), T = lugnt ? 7 : t; ctx.save();
  for (let i = 0; i < SLOJOR; i++) {
    const s = T / SLIV + i / SLOJOR, n = floor(s), p = s - n, h = i * 31 + n * 7 % 997, k = hash(h), R = r * mix(.35, 1.05, p) * mix(.8, 1.2, hash(h + 1)), l = r * mix(.1, 1.9, 1 - (1 - p) ** 1.4); ctx.globalAlpha = a * .34 * sin(PI * p) ** 1.3 * mix(.6, 1, hash(h + 2));
    const x = mix(A[0], B[0], k) + VIND[0] * l + (hash(h + 3) - .5) * r * .5, y = mix(A[1], B[1], k) + VIND[1] * l + (hash(h + 4) - .5) * r * .5; ctx.drawImage(im, x - R, y - R * .8, R * 2, R * 1.6);
  }
  ctx.restore();
}

// ---------------- fallen i 3D-vyn ----------------
// På kartan ligger sjöarna lika högt, men från gubbens ögon ska det vara ett riktigt fall. Därför finns det i två delar. Ligger båten nedanför reser sig en klippa (bergGeo)
// med vattnet på väg ner för den, i samma form som på kartan. Ligger den ovanför ser man strömmen dra bort mot kanten, och dimman som stiger ur djupet bakom den.
const nedanfor = b => { const l = F.linje(.5), n = l.length, x = (l[n - 3][0] + l[n - 2][0]) / 2, y = (l[n - 3][1] + l[n - 2][1]) / 2; return (b.bat.x - x) * F.ut[0] + (b.bat.y - y) * F.ut[1] > 0; };
// där vattnet rinner är marken i 3D-vyn vatten (pov3d.js frågar när terrängen byggs). Svaret är hur långt innanför stranden punkten är, i meter
let rutor = null;
window.FALLDJUP = (x, y) => {
  if (!nat) vaven(); const [x0, y0, x1, y1] = nat.ruta; if (x < x0 || x > x1 || y < y0 || y > y1) return -1e3;
  if (!rutor) { rutor = new Map(); for (let i = 0; i < nat.djup.length; i += 3) { const m = nat.djup[i + 2]; if (m < 12) continue; const k = floor(nat.djup[i] / 50) * 1e4 + floor(nat.djup[i + 1] / 50); rutor.set(k, max(rutor.get(k) || 0, m)); } }
  const m = rutor.get(floor(x / 50) * 1e4 + floor(y / 50)); return m ? .25 + min(m, 60) * .012 : -1e3;
};
const RYMD = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z), f = x - i, g = y - j, h = z - k, s = q => q * q * (3 - 2 * q), H = (a, b, c) => hash((i + a) * 1.7 + (j + b) * 31.3 + (k + c) * 77.9), F2 = c => mix(mix(H(0, 0, c), H(1, 0, c), s(f)), mix(H(0, 1, c), H(1, 1, c), s(f)), s(g)); return mix(F2(0), F2(1), s(h)); };      // slump i tre led

const klumpen = (v, extra, idx, U) => (X, Y, rx, ry, h, fro, vrid = 0) => {      // ett stenblock: mitten och storleken i världsenheter, höjden i meter
  const n0 = v.length / 3, A = klamp(floor((rx + ry) * .3), 14, 44), B = 8, c = cos(vrid), n = sin(vrid);
  for (let j = 0; j <= B; j++) for (let i = 0; i < A; i++) { const a = i / A * PI * 2, b = j / B * PI * .5, p = cos(a), q = sin(a), kub = (abs(p) ** 3 + abs(q) ** 3) ** (-1 / 3), k = (1 + (RYMD(p * 1.4 + fro, b * 1.6, q * 1.4) - .5) * .5 + (hash(floor(a * 1.9 + b + fro) + floor(b * 3.2) * 17 + fro) - .5) * .30) * cos(b) ** .5 * kub, x = p * rx * k * U, z = q * ry * k * U; v.push(X * U + x * c - z * n, sin(b) * h * (1 + (RYMD(p * 2.2 * cos(b) + fro, 3, q * 2.2 * cos(b) + X) - .5) * 1.1) - .2, Y * U + x * n + z * c); extra.push(1, mix(.65, 1, j / B)); if (j) { const p0 = n0 + (j - 1) * A + i, q0 = n0 + (j - 1) * A + (i + 1) % A; idx.push(p0, p0 + A, q0, q0, p0 + A, q0 + A); } }
};
// klippan: kolumner tvärs över fallet och en bit åt sidorna, där den sjunker ner i marken, och rader från platån bakom kanten, ner för branten och ut under vattnet
const niva = (s, q) => F.tre.hojd[s] === undefined ? 0 : F.tre.hojd[s] + (brus(q * F.langd * .009 + s * 9 + 2) - .5) * F.tre.ojamn;      // kantens höjd längs fallet
function berget(U) {
  const T = F.tre, N = F.kolumner, S = T.hojd.length, SLUT = 17, UT = [.3, .7, ...Array.from({ length: 26 }, (_, i) => 1.15 + i * .55 + i * i * .0025), SLUT + .6], kol = [...[...UT].reverse().map(e => ({ q: 0, e, i: 0 })), ...Array.from({ length: N + 1 }, (_, i) => ({ q: i / N, e: 0, i: i / N < .5 ? 0 : 1 })), ...UT.map(e => ({ q: 1, e, i: 1 }))];
  const v = [], extra = [], idx = [], bredd = kol.length; let rader = 0;
  const langs = (P, e) => { let a = [0, 0]; e /= U; for (const p of P) { const l = hypot(p[0] - a[0], p[1] - a[1]); if (e <= l || p === P[P.length - 1]) return { p: [mix(a[0], p[0], e / l), mix(a[1], p[1], e / l)], h: riktn(a, p) }; e -= l; a = p; } };
  const punkt = (c, s) => {      // kanten i steg s: var den är och åt vilket håll det faller
    const l = F.linje(c.q), a = l[1 + 2 * s], h = riktn(a, l[2 + 2 * s]); if (!c.e) return { x: a[0] * U, z: a[1] * U, h };
    const { p, h: g } = langs(T.flank[c.i], c.e), fram = [g[1], -g[0]], t = fram[0] * F.ut[0] + fram[1] * F.ut[1] < 0 ? -1 : 1, k = sstep(0, 3, c.e), r = riktn([0, 0], [mix(h[0], fram[0] * t, k), mix(h[1], fram[1] * t, k)]); return { x: (a[0] + p[0]) * U, z: (a[1] + p[1]) * U, h: r };
  };
  const rad = f => { kol.forEach((c, i) => { const [x, y, z, vat, mork] = f(c, i); v.push(x, y, z); extra.push(vat, mork); }); if (rader++) for (let i = 0; i < bredd - 1; i++) { const a = (rader - 2) * bredd + i, b = a + bredd; idx.push(a, b, a + 1, a + 1, b, b + 1); } };
  const lang = kol.map(c => (c.i ? 1 : -1) * c.e + c.q * F.langd * U), block = (A, y, n) => hash(floor(A * n + brus(y * .8 + 5) * .9) * 7 + floor(y * n * 1.1 + brus(A * .45) * 1.6 + hash(floor(A * n)) * .8) * 131) - .5;      // avstånd längs klippan, och kantiga block som sticker ut olika mycket
  for (let s = 0; s < S; s++) {
    const P = kol.map(c => punkt(c, s)), Z = T.hojd[s], Z2 = s < S - 1 ? T.hojd[s + 1] : 0, kant = kol.map(c => { const l = F.linje(c.q)[1 + 2 * s]; return c.e ? 0 : sstep(14, -8, vatten(l[0], l[1])); }),      // öarna på kanten står ut ur vattnet
      bred = min(1, Z / 5), ner = c => { const n = sstep(.12, 1, c.e / SLUT + (brus(c.e * .5 + c.i * 17) - .5) * .22 * sstep(0, 4, c.e) * sstep(SLUT, SLUT - 3, c.e)); return mix(n, floor(n * 5 + .5) / 5, .65); };      // i avsatser
    const topp = kol.map((c, i) => mix(niva(s, c.q) + (c.e ? .20 + (.35 + .45 * brus(c.e * .45 + c.i * 31)) * sstep(0, 1.2, c.e) + (hash(floor(c.e * .55) + s * 7 + c.i * 40) - .5) * 1.7 * bred * sstep(.6, 2, c.e) : -.12 + kant[i] * (.35 + 1.1 * hash(floor(lang[i] * 1.1) + 4))), -.8, ner(c)));
    const vat = c => 1 - sstep(.3, 3.2, c.e);
    if (!s) for (const [b, h] of [[15, -1], [10, .7], [5.5, .97], [2.6, 1.02], [1, 1.03], [.35, 1]]) rad((c, i) => { const { x, z, h: g } = P[i], y = h < 0 ? -.8 : topp[i] * (c.e ? h : min(h, 1)) + (c.e ? (RYMD(x * .5 + b, z * .5, 3) - .4) * .7 * sstep(0, 3, c.e) : 0); return [x - g[0] * b, y, z - g[1] * b, vat(c), 1]; });
    // branten: lodrät bakom vattnet. Åt sidorna är den kantig överst och slutar i en ras av sten
    const R = Z - Z2 > 4 ? 19 : 9;
    for (let r = 0; r <= R; r++) rad((c, i) => {
      const { x, z, h: g } = P[i], f = r / R, bas = s < S - 1 ? mix(niva(s + 1, c.q) - .3, -.7, ner(c)) : -.7, sida = sstep(1, 6, c.e), stolpe = max(sstep(0, .3, c.e) * (1 - sstep(1.2, 5, c.e)), kant[i]), y = mix(topp[i], bas, f), A = lang[i], ras = sstep(.52, 1, f);
      const knol = (block(A, y, .36) * 1.7 + block(A + 40, y, .85) * .8 + (RYMD(x * .5, y * .5, z * .5) - .5) * .8 + (hash(floor(y * .8 + brus(A * .25) * .7) + s * 3) - .5) * .8) * bred, styrka = mix(.32 * sstep(0, .2, f), sstep(0, .06, f), sstep(.2, 1.6, c.e + kant[i])), ut = (f * T.kast * .42 + stolpe * (T.kast * (1.15 * sqrt(f) - .3 * f) + .15) + max(sida, kant[i] * .35) * (f * .8 + ras * ras * 3.2 * bred)) + knol * styrka;
      return [x + g[0] * ut, y, z + g[1] * ut, vat(c), mix(1, .5, (1 - sida) * sstep(0, .5, f)) * mix(.45, 1.1, sstep(-.9, .7, knol / bred))];
    });
    if (s < S - 1) for (const f of [.35, .7]) rad((c, i) => { const a = P[i], b = punkt(c, s + 1), l = T.kast * .42, y = mix(niva(s + 1, c.q) - .3, -.7, ner(c)) + (c.e ? (.55 * sstep(0, 1, c.e) + (RYMD(a.x * .8, s, a.z * .8) - .4) * .7) * (1 - ner(c)) : 0); return [mix(a.x + a.h[0] * l, b.x, f), y, mix(a.z + a.h[1] * l, b.z, f), vat(c), .8]; });
  }
  // stenblock vid foten och murarna framför Victoriafallens klyfta
  const klump = klumpen(v, extra, idx, U);
  (F.murar || []).forEach((m, i) => klump(...m, i * 7));
  for (const sida of [0, 1]) { const l = F.linje(sida), n = l.length, a = l[n - 2], b = l[n - 1], h = riktn(a, b), t = (sida ? 1 : -1) * F.hall; for (let i = 0; i < 6; i++) { const k = i + sida * 20, f = -20 + 95 * hash(k + 3) * i / 3, u = (hash(k + 9) - .35) * 34, r = 9 + 17 * hash(k + 14); klump(a[0] + h[0] * f - h[1] * t * u, a[1] + h[1] * f + h[0] * t * u, r * 1.25, r, r * U * .95 + .15, k * 3, hash(k) * 3); } }
  return { v, extra, idx };
}
// ovanifrån sticker öarna och stenarna på kanten upp ur strömmen, och bortom dimman syns klippan mitt emot
function stenarna(U) {
  const v = [], extra = [], idx = [], klump = klumpen(v, extra, idx, U), T = F.tre; (F.murar || []).forEach((m, i) => klump(...m, i * 7)); (F.oar || []).forEach(([x, y, a, b, r], i) => { klump(x, y, a * .95, b * .95, .45 + min(a, b) * .008, i * 5 + 2, r); klump(x - a * .8, y + b * .7, b * .5, b * .36, .32, i * 5 + 3, r + 1); });
  for (const sida of [0, 1]) { const [a, k, f] = F.linje(sida), h = riktn(a, k), t = (sida ? 1 : -1) * F.hall; for (let i = 0; i < 5; i++) { const n = i + sida * 20, l = -10 - 60 * hash(n + 33) * i / 2, u = (hash(n + 39) - .45) * 40, R = 10 + 16 * hash(n + 44); klump(k[0] + h[0] * l - h[1] * t * u, k[1] + h[1] * l + h[0] * t * u, R * 1.3, R, R * U * .9 + .12, n * 3, hash(n) * 3); } }
  return { v, extra, idx };
}
// vattnet: strömmen fram till kanten, fallet (som ett kast, snabbare och snabbare), gölarna mellan stegen och skummet där det landar. uppe = bara strömmen, sedd ovanifrån
function vattnet(U, uppe) {
  const T = F.tre, N = F.kolumner, S = T.hojd.length, G = 7, v = [], a = [], k = [], idx = []; let rader = 0;
  const L = Array.from({ length: N + 3 }, (_, j) => { const i = klamp(j - 1, 0, N), l = F.linje(i / N); return { i, ute: j - 1 - i, l }; }), tau = L.map(() => 0), fore = L.map(() => null);
  const rad = (f, ny) => { L.forEach((c, j) => { let { x, y, z, g, m, sk, h, dt } = f(c); if (c.ute) { x -= h[1] * c.ute * F.hall * .4; z += h[0] * c.ute * F.hall * .4; m = -8; } if (fore[j] && !ny) tau[j] += dt; fore[j] = 1; v.push(x, y, z); a.push(c.i / N * F.langd + c.ute * 16, tau[j], g, m); k.push(sk); }); if (rader++ && !ny) for (let i = 0; i < N + 2; i++) { const p = (rader - 2) * (N + 3) + i, q = p + N + 3; idx.push(p, q, p + 1, p + 1, q, q + 1); } };
  const l0 = F.linje(0), l1 = F.linje(1), kantM = (c, d) => { const q = c.i / N, a = l0[d], b = l1[d], w = hypot(a[0] - b[0], a[1] - b[1]); return min(16 + min(q, 1 - q) * max(w, F.langd * .6), vatten(c.l[d][0], c.l[d][1])); };
  if (uppe) { const R = [0, .15, .3, .45, .58, .7, .8, .88, .94, .98, 1]; R.forEach((f, r) => rad(c => { const [p, q] = c.l, h = riktn(p, q), kv = (1 - f) * hypot(q[0] - p[0], q[1] - p[1]); return { x: mix(p[0], q[0], f) * U, y: .035, z: mix(p[1], q[1], f) * U, g: -kv / 200, m: min(kantM(c, 1), 30 + kv * .2), sk: sstep(0, .35, f) * mix(.2, .8, exp(-kv / 110)), h, dt: r ? (f - R[r - 1]) * hypot(q[0] - p[0], q[1] - p[1]) / (F.fart[0] * mix(.8, 1.6, f)) : 0 }; })); return { v, a, k, idx }; }
  for (let s = 0; s < S; s++) {
    const d = 1 + 2 * s, Z = T.hojd[s], Z2 = s < S - 1 ? T.hojd[s + 1] + .04 : 0, topp = c => niva(s, c.i / N), golv = c => s < S - 1 ? niva(s + 1, c.i / N) + .04 : 0, falltid = c => sqrt(2 * (topp(c) - golv(c) + .08) / G), R = Z - Z2 > 4 ? 16 : 9, vag = c => riktn(c.l[d], c.l[d + 1]);
    if (!s) [3.4, 2, 1, .4].forEach((b, r) => rad(c => { const h = vag(c), p = c.l[1]; return { x: p[0] * U - h[0] * b, y: topp(c) + .10, z: p[1] * U - h[1] * b, g: -b / 5, m: kantM(c, 1), sk: .5, h, dt: r ? .5 : 0 }; }));
    for (let r = 0; r <= R; r++) rad(c => { const h = vag(c), p = c.l[d], f = r / R, t = f * falltid(c), o = T.kast * f * (.86 + .28 * brus(c.i / N * F.langd * U * .9 + s * 5)); return { x: p[0] * U + h[0] * o, y: topp(c) + .04 - G * t * t / 2 + (f ? 0 : .02), z: p[1] * U + h[1] * o, g: max(f, .001), m: kantM(c, d), sk: 1, h, dt: r ? falltid(c) / R : .25 }; });
    if (s < S - 1) [0, .15, .35, .6, .85].forEach((f, r) => rad(c => { const h = vag(c), p = c.l[d], q = c.l[d + 2], x = p[0] * U + h[0] * T.kast * .85, z = p[1] * U + h[1] * T.kast * .85; return { x: mix(x, q[0] * U, f), y: golv(c) + .03, z: mix(z, q[1] * U, f), g: f < .5 ? 1.02 + 2.6 * f : -(1 - f) * .5, m: min(kantM(c, d), vatten(mix(x, q[0] * U, f) / U, mix(z, q[1] * U, f) / U)), sk: .8, h, dt: r ? .4 : 0 }; }, !r));
    else [-.25, 0, .04, .09, .15, .23, .33, .46, .62, .8, 1].forEach((f, r, A) => rad(c => { const h = vag(c), p = c.l[d], q = c.l[d + 2], x = p[0] * U + h[0] * T.kast, z = p[1] * U + h[1] * T.kast, X = f < 0 ? x + h[0] * f * 2 : mix(x, q[0] * U, f), Y = f < 0 ? z + h[1] * f * 2 : mix(z, q[1] * U, f), l = hypot(q[0] * U - x, q[1] * U - z), m = max(f, 0) * l / U; return { x: X, y: .035, z: Y, g: 1.02 + m / F.skum, m: min(kantM(c, d) + f * 120, vatten(X / U, Y / U)), sk: exp(-m / F.skum) * (1 - sstep(.7, 1, f)), h, dt: r ? (A[r] - A[r - 1]) * l / 1.6 : 0 }; }, !r));
  }
  return { v, a, k, idx };
}

const BERG_V = `attribute vec2 aE;varying vec3 vW,vN;varying vec2 vE;void main(){vW=position;vN=normal;vE=aE;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const BERG_F = N => `varying vec3 vW,vN;varying vec2 vE;uniform vec3 uSten,uMarkf;uniform float uMossa;uniform sampler2D uMark,uM;
#ifdef FILM
uniform sampler2D uBerg;
#endif
${N.GEMENSAM}${N.SKUGGA}
// stenens yta, sedd från det håll den är vänd, så att den inte dras ut där det är brant
float bild(vec2 p){
 #ifdef FILM
 return dot(texture2D(uBerg,p).rgb,vec3(.333))*2.52;
 #else
 return texture2D(uMark,p*4.).b*2.;
 #endif
}
void main(){
 vec2 vm=clamp(vE,0.,1.1);      // vid klippans kant räknas värdet ibland fram utanför trianglarna, och ett negativt ljus blir en lysande prick
 #ifdef SPEGEL
 if(vW.y<-.02)discard;
 #endif
 vec3 n=normalize(vN+vec3(0.,1e-4,0.)),fl=cross(dFdx(vW),dFdy(vW));fl/=max(length(fl),1e-9);if(dot(fl,n)<0.)fl=-fl;n=normalize(n+fl*.45);vec3 w=n*n;w*=w*w;w/=w.x+w.y+w.z;float d=distance(uKam,vW);
 vec3 a=vec3(bild(vW.zy*vec2(.30,.38)),bild(vW.xz*.34),bild(vW.xy*vec2(.30,.38))),b=vec3(bild(vW.zy*.085+.3),bild(vW.xz*.085+.3),bild(vW.xy*.085+.3));float y2=dot(b,w),h=dot(a,w)*.55+y2*.45;
 // knöligheten i bilden vinklar ytan, så att solen tar i den
 vec2 q=w.y>.5?vW.xz:w.x>.5?vW.zy:vW.xy;float k0=bild(q*.21),kx=bild(q*.21+vec2(.006,0.)),ky=bild(q*.21+vec2(0.,.006));vec2 k=vec2(kx-k0,ky-k0)*2.4*smoothstep(60.,6.,d);n=normalize(n-(w.y>.5?vec3(k.x,0.,k.y):w.x>.5?vec3(0.,k.y,k.x):vec3(k.x,k.y,0.)));
 // lager på lager, som berget har byggts upp, och mörka strimmor där vatten har runnit
 float la=texture2D(uM,vec2(vW.y*.11+y2*.06,.3+(vW.x+vW.z)*.005)).b,brant=1.-smoothstep(.45,.80,n.y);
 vec3 c=uSten*mix(1.,(.62+.80*la),brant)*(.12+.55*h+.38*h*h);c=mix(c,uMarkf*(.55+.46*h),(1.-brant)*(1.-.75*vm.x));
 float mo=smoothstep(.55,.85,n.y*.75+y2*.42+la*.25-.12)*uMossa*smoothstep(.1,.8,vW.y);c=mix(c,vec3(.17,.23,.075)*(.5+.6*h),mo*.85);
 c*=mix(1.,.62,max(vm.x*.8,smoothstep(.35,.05,vW.y)));
 float sol=max(dot(n,uSol),0.);
 #ifdef FILM
 sol*=skugga(vW+n*.12,.0008);
 #endif
 vec3 v=(uKam-vW)/d;float bl=pow(max(dot(reflect(-v,n),uSol),0.),24.)*vm.x*.10;
 vec3 l=uSolF*(sol+.05)+(uHimF*(.66+.34*n.y)+uMarkF*.5*(1.-n.y))*vm.y*mix(.75,1.15,h);gl_FragColor=vec4(dis(sqrt(max(c*c*l+uSolF*bl*sol+uHimF*.02*vm.x,0.)),vW,d),1.);
}`;
const FORS_V = `attribute vec4 aA;attribute float aK;uniform float uTid,uVall,uSkum;varying vec3 vW,vN;varying vec4 vA;varying float vK;void main(){vW=position;vN=normal;vA=aA;vK=aK;
 // där det landar ligger skummet i en vall som kokar, och strax före kanten reser sig strömmen i små vågor
 if(aA.z>1.015&&aA.w>0.){float l=(aA.z-1.02)*uSkum;vW.y+=uVall*exp(-l*l*1.1)*(.62+.38*sin(aA.x*.031+uTid*3.7)*sin(aA.x*.083-uTid*5.1+l*2.));}
 else if(aA.z<0.&&position.y<.2)vW.y+=.20*exp(aA.z*3.)*(1.-exp(aA.z*18.))*(.55+.45*sin(aA.x*.043-uTid*2.3)*sin(aA.x*.019+aA.y*2.+uTid*1.7));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(vW,1.);}`;
const FORS_F = N => `varying vec3 vW,vN;varying vec4 vA;varying float vK;uniform vec3 uFa;uniform vec2 uUt;uniform float uTid;uniform sampler2D uM;
${N.GEMENSAM}${N.SKUGGA}
void main(){
 #ifdef SPEGEL
 if(vW.y<.10)discard;
 #endif
 float u=vA.x,t=vA.y-uTid,g=vA.z,d=distance(uKam,vW);vec3 v=(uKam-vW)/d,n=normalize(vN+vec3(0.,1e-4,0.));if(dot(n,v)<0.)n=-n;
 float n0=texture2D(uM,vec2(u*.0021+.1,t*.046875)).b,n1=texture2D(uM,vec2(u*.0083+.3,t*.125)).b,m=vA.w+(n0-.5)*46.+(n1-.5)*30.,inne=smoothstep(-5.,9.,m);if(inne<.01)discard;
 vec3 c;float a;
 #ifdef FILM
 float sk=mix(.12,1.,skugga(vW+n*.10,.0008));
 #else
 float sk=1.;
 #endif
 if(g>0.&&g<1.01){
  // vattnet som faller: slätt och genomskinligt vid kanten, sedan strängar som slits upp och blir vita
  float a1=texture2D(uM,vec2(u*.0026,t*.28125)).r,a2=texture2D(uM,vec2(u*.0061+.37,t*.375)).r,a3=texture2D(uM,vec2(u*.0040,t*.5)).b,a4=texture2D(uM,vec2(u*.0143+.2,t*.4375)).r,b2=texture2D(uM,vec2(u*.0061+.385,t*.375)).r;
  float ti=texture2D(uM,vec2(u*.00117+.4,t*.03125)).b,st=a1*.42+a2*.30+a4*.22+a3*.20-.07+(ti-.5)*.42,gr=mix(.60,.30,smoothstep(0.,.42,g+.3*(n0-.5))),vit=smoothstep(gr-.20,gr+.22,st),kok=smoothstep(.70,1.,g+.22*(n1-.5));
  c=mix(mix(uFa*.95,vec3(.40,.52,.56),smoothstep(0.,.35,g)),vec3(.80,.835,.85),vit)*mix(.66,1.10,a2*.6+a1*.4)*mix(.82,1.08,a4)*(.84+.32*ti);c=mix(c,vec3(.83,.86,.87)*(.86+.2*n1),kok*.8);
  a=mix(mix(.92,.42,smoothstep(.04,.30,g)),.985,max(vit,kok));
  n=normalize(n+normalize(cross(vec3(0.,1.,0.),n)+1e-5)*(b2-a2)*1.5);
  c*=sqrt(uSolF*sk*(.16+.74*max(dot(n,uSol),0.)+.10*max(dot(-v,uSol),0.))+uHimF*(.78+.25*n.y)*mix(1.,.80,g));
 }else{
  // skummet på vattnet: ett nät som följer med strömmen, och ute i sjön driver det bort och glesnar
  vec2 w=vW.xz*.102-uUt*uTid*.0625;bool fri=g>1.;
  float s1=texture2D(uM,fri?w:vec2(u*.0031,t*.234375)).g,s2=texture2D(uM,fri?w*1.8+.37:vec2(u*.0059,t*.46875)+.37).g,s3=texture2D(uM,fri?w*.6+.2:vec2(u*.0017+.6,t*.171875)).b,sm=s1*.55+s2*.45,de=vK*(fri?.62+1.2*s3:.75+.6*n0),sku=smoothstep(1.-de,1.32-de*.8,sm);
  float ko=fri?smoothstep(.34,.70,exp(-max(g-1.02,0.)*3.2)+(s3-.5)*.6+(sm-.5)*.45):0.;sku=max(sku,ko);
  float gol=step(.3,vW.y),fr=.04+.9*pow(1.-max(v.y,0.),4.);vec3 kr=mix(uFa*.72*(.7+.5*s3),uDisF*.8,fr*.7);
  c=mix(kr,vec3(.80,.835,.85)*(.80+.30*s3),sku);a=mix(gol*.86,.93,sku);
  c*=sqrt(uSolF*sk*(.20+.70*max(uSol.y,0.))+uHimF);
 }
 gl_FragColor=vec4(dis(c,vW,d),a*inne);
}`;
// dimman: mjuka tussar som stiger där vattnet landar, växer, driver med vinden och löses upp. Allt räknas ut på grafikkortet
const TUSS_V = `attribute vec2 aH;attribute vec4 aF;varying vec2 vU;varying vec3 vW;varying float vA,vF;uniform float uTid,uHog;
void main(){float p=fract(uTid*aF.y+aF.x),q=1.-pow(1.-p,1.7),r=aF.z*(.45+.75*q);vec3 hoger=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),c=position+vec3(.80,0.,-.60)*q*aF.z*1.1+vec3(0.,q*aF.w*uHog,0.);
 vA=pow(sin(3.1416*min(p*1.15,1.)),1.3)*(aF.y>.35?1.35:1.);if(p>.87)vA=0.;vU=aH;vF=aF.x;vW=c+hoger*aH.x*r+vec3(0.,aH.y*r*.85,0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(vW,1.);}`;
const TUSS_F = N => `varying vec2 vU;varying vec3 vW;varying float vA,vF;uniform float uTid,uTat;uniform sampler2D uM;
${N.GEMENSAM}
void main(){
 #ifdef SPEGEL
 if(vW.y<0.)discard;
 #endif
 float r=length(vU),d=distance(uKam,vW);vec2 q=vU*.21+vec2(vF*7.3,vF*3.1);float n=texture2D(uM,q-vec2(0.,uTid*.015625)).b*.6+texture2D(uM,q*2.3+vec2(uTid*.0078125,-uTid*.03125)).b*.4;
 float a=vA*uTat*smoothstep(1.,.15,r+(n-.5)*.9)*smoothstep(1.,.75,r)*(.35+.9*n)*smoothstep(1.2,5.,d)*smoothstep(-.05,.40,vW.y);if(a<.004)discard;
 float s=max(dot((vW-uKam)/d,uSol),0.);vec3 c=vec3(.84,.865,.88)*sqrt(uSolF*(.46+.5*s*s*s*s)+uHimF*.95)*(.88+.22*n);gl_FragColor=vec4(dis(c,vW,d),a);
}`;
let tre = null;
function bygg3D(THREE, h) {
  const { scene, speglad, U, natur: N } = h, T = F.tre, nere = new THREE.Group(), uppe = new THREE.Group(), M = [], rord = { uTid: { value: 0 }, uHog: { value: 1 }, uTat: { value: .3 } }; let klar = false, film = false;
  nere.visible = uppe.visible = false; scene.add(nere); scene.add(uppe);
  const mitt = F.linje(.5), mx = mitt[1][0] * U, mz = mitt[1][1] * U;
  const mat = (V, G, mer, egna = {}) => { const g = { vertexShader: V, fragmentShader: G(N), uniforms: { ...N.G, ...N.SK, ...rord, ...mer }, ...egna }, m = new THREE.ShaderMaterial({ ...g, defines: { ...film && { FILM: 1 } } }), s = new THREE.ShaderMaterial({ ...g, defines: { SPEGEL: 1, ...film && { FILM: 1 } } }); m.userData.spegel = s; M.push(m, s); return m; };
  const geo = (d, namn) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(d.v, 3)); for (const [n, a, k] of namn) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setIndex(d.idx); return g; };
  function bygg() {
    if (klar) return true; hamta(); if (!monster || !monster.px) return false; klar = true; film = !!N.markMat.defines.FILM;
    const tx = new THREE.DataTexture(monster.px, monster.S, monster.S, THREE.RGBAFormat); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.magFilter = THREE.LinearFilter; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.generateMipmaps = true; tx.anisotropy = 4; tx.needsUpdate = true;
    const uM = { value: tx }, V = f => ({ value: new THREE.Vector3(...f) }), sjo = { transparent: true, depthWrite: false, side: THREE.DoubleSide }, vatU = { uM, uVall: { value: .16 + .045 * T.hojd[0] / T.hojd.length }, uSkum: { value: F.skum * U }, uFa: V(F.farg), uUt: { value: new THREE.Vector2(...F.ut) } };
    const bm = mat(BERG_V, BERG_F, { uMark: N.markU.uMark, uBerg: N.markU.uBerg, uM, uSten: V(T.sten), uMarkf: V(T.mark), uMossa: { value: T.mossa } }, { side: THREE.DoubleSide });
    for (const [G, d] of [[nere, berget(U)], [uppe, stenarna(U)]]) { const g = geo(d, [['aE', d.extra, 2]]); g.computeVertexNormals(); const o = speglad(new THREE.Mesh(g, bm)); o.renderOrder = 190; G.add(o); }
    const fm = mat(FORS_V, FORS_F, vatU, sjo); for (const [G, u] of [[nere, false], [uppe, true]]) { const d = vattnet(U, u), g = geo(d, [['aA', d.a, 4], ['aK', d.k, 1]]); g.computeVertexNormals(); const o = speglad(new THREE.Mesh(g, fm)); o.renderOrder = 510; G.add(o); }
    // tussarna: var de börjar, och [slump, 1/livslängd, storlek, hur högt de stiger]
    const tm = mat(TUSS_V, TUSS_F, { uM }, sjo); for (const [G, u] of [[nere, false], [uppe, true]]) {
      const v = [], aH = [], aF = [], idx = [], S = T.hojd.length, n = klamp(floor(F.langd * U * 3), 40, 120), STANK = u ? 0 : S * klamp(floor(F.langd * U * 1.7), 18, 70);      // de sista är korta, täta stänk precis där vattnet slår ner
      for (let i = 0; i < n + STANK; i++) {
        const st = i >= n, s = u ? 0 : st ? i % S : i % 3 ? S - 1 : i / 3 % S | 0, q = st ? (floor((i - n) / S) + hash(i)) / (STANK / S) : (i + hash(i * 3 + 1)) / n, l = F.linje(q), p = l[1 + 2 * s], r = riktn(p, l[2 + 2 * s]), bas = T.hojd[s + 1] || 0, Z = T.hojd[s] - bas, stor = mix(.62, 1, sstep(1, 6, Z));
        if (vatten(p[0], p[1]) < (st ? 30 : 0)) continue;
        const o = T.kast + (u ? .6 : st ? -.1 : .2) + hash(i + 200) * (u ? 1.6 : st ? .7 : 1.4), R = (u ? 1.7 : st ? mix(.6, 1.1, hash(i + 300)) : mix(1.2, 2.5, hash(i + 300))) * stor, y = u ? -.9 : bas + (st ? .1 : .3), tid = st ? mix(1.3, 2.4, hash(i + 500)) : mix(5, 9, hash(i + 500)), hog = u ? mix(1.6, 3.8, hash(i + 600)) : st ? mix(.3, 1.3, hash(i + 600)) * stor : Z * mix(.25, .95, hash(i + 600) ** 1.6), k = v.length / 3;
        for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { v.push(p[0] * U + r[0] * o, y, p[1] * U + r[1] * o); aH.push(x, z); aF.push(hash(i + 400), 1 / tid, R, hog); } idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
      }
      const o = speglad(new THREE.Mesh(geo({ v, idx }, [['aH', aH, 2], ['aF', aF, 4]]), tm)); o.frustumCulled = false; o.renderOrder = 520; G.add(o);
    }
    return true;
  }
  return tre = { bygg, nere, uppe, uppdatera(t, { p, stod }) {
    const b = window.__bat, inne = p > .25 && !!stod && hypot(stod.x - mx, stod.y - mz) < 260; if (!inne) { nere.visible = uppe.visible = false; return; }
    bruset(b); if (!bygg()) return; if (film !== !!N.markMat.defines.FILM) { film = !film; for (const m of M) { if (film) m.defines.FILM = 1; else delete m.defines.FILM; m.needsUpdate = true; } }      // filmgrafiken kan slås på och av mitt i spelet
    const ner = nedanfor(b), V = window.VADER; nere.visible = ner; uppe.visible = !ner; rord.uTid.value = tiden(t); rord.uTat.value = .30 * (V ? 1 - .3 * V.regn : 1);
  } };
}

// ---------------- bruset ----------------
// Ett lågt brus när båten är nära, ur samma ljudmotor som resten av spelet (ljud.js). Det börjar först när spelaren har tryckt någonstans, för annars får webbläsaren inte låta
let tryckt = false, ljudT = 0, senast = 0; const LANGT = 2300; addEventListener('pointerdown', () => { tryckt = true; }, { once: true, passive: true });
function bruset(b) {
  const nu = performance.now(); if (!tryckt || nu - ljudT < 200) return; ljudT = nu;
  const { a: A, b: B } = F.dimma, x = klamp(b.bat.x, min(A[0], B[0]), max(A[0], B[0])), y = klamp(b.bat.y, min(A[1], B[1]), max(A[1], B[1])), v = document.hidden ? 0 : sstep(LANGT, 300, hypot(b.bat.x - x, b.bat.y - y)) ** 1.5;
  if ((v || senast) && window.LJUD && window.LJUD.fall) window.LJUD.fall(v); senast = v;
}
(window.MARKEN = window.MARKEN || []).push({ under, over, bygg3D, ladda: hamta });      // ladda: för verktygen som tar bilder av kartan (verktyg/kartvy.js)
})();
