// ================= HAJARNA =================
// 1 kast av 625 slutar med att en vit haj kommer i stället för en fisk: fenan cirklar runt båten, hajen dyker, hoppar upp och
// biter mot kameran, och simmar iväg med en slumpmässig fisk från akvariet. Den dyraste fisken är alltid skyddad.
// Är akvariet tomt, eller finns bara den dyraste där, händer inget mer än skrämseln.
// 1 kast av 3750 är det i stället den mörka hajen: samma förlopp, men den tar alltid den dyraste fisken (Melvin 2026-12-22).
// 1 kast av 938 är det guldhajen: den rör inte akvariet utan tar 8–12 % av pengarna man har just då (Melvin 2026-12-22).
// Lekfullt och utan blod. Inget nytt sparas: fisken försvinner bara ur S.akv (akvarium.js), och indexet påverkas inte.
//   bat.js     lottar i hugg(), räknar tiden (fiske.fas 'haj', fiske.t) och visar kortet efteråt
//   pov3d.js   ritar hajen i 3D-vyn med bygg3D() (saknas 3D-vyn ritar rita2D() en skugga i vattnet uppifrån)
(() => {
let sort = 'vit';               // vilken haj som är här nu: 'vit', 'mork' eller 'guld'
const CHANS = 1 / 625;          // den vita hajen, per kast som dras upp
const MORK_CHANS = 1 / 3750;    // den mörka hajen
const GULD_CHANS = 1 / 938;     // guldhajen
const GULD_TAR = [.08, .12];    // så stor del av pengarna tar guldhajen, slumpat däremellan
const T = { dyk: 2.3, hopp: 3.15, bett: 3.95, slapp: 4.4, plums: 5.0, bort: 5.35, slut: 6.9 };   // sekunder in i fasen
const lugn = matchMedia('(prefers-reduced-motion: reduce)');
const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mellan = (t, a, b) => klamp((t - a) / (b - a), 0, 1);

// ---------------- hajens kropp ----------------
// Egna mått i meter: x framåt (nosen vid 2,3), y uppåt, z åt sidan. Allt är en enda form med ett enda material: kroppen,
// fenorna, munnen och tänderna. Käkarna, stjärtslagen och färgerna sköts i shadern, så att inget räknas om medan den rör sig.
const PROFIL = [   // x, ovansida, undersida, halva bredden
  [-2.42, .07, -.06, .035], [-2.25, .085, -.085, .085], [-2.0, .14, -.13, .11], [-1.5, .29, -.26, .22], [-.9, .48, -.43, .38], [-.2, .63, -.57, .52],
  [.4, .68, -.62, .57], [.9, .63, -.56, .54], [1.3, .53, -.43, .46], [1.65, .42, -.28, .36], [1.9, .32, -.13, .26], [2.1, .23, -.045, .175], [2.24, .15, .01, .095], [2.31, .085, .045, .03], [2.325, .064, .064, 0]];
const HORN = 1.22, FRAM = 1.93, VID = 1.2;   // mungipornas x, överkäkens framkant och mungipornas vinkel från undersidan
function profil(x) {
  const P = PROFIL; let i = 1; while (i < P.length - 2 && P[i + 1][0] < x) i++;
  if (x < P[1][0]) i = 0;
  const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], h = c[0] - b[0], k = klamp((x - b[0]) / h, 0, 1), ut = [];
  for (let n = 1; n < 4; n++) {              // mjuk kurva genom punkterna
    const m0 = (c[n] - a[n]) / (c[0] - a[0]) * h, m1 = (d[n] - b[n]) / (d[0] - b[0]) * h, k2 = k * k, k3 = k2 * k;
    ut.push((2 * k3 - 3 * k2 + 1) * b[n] + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * c[n] + (k3 - k2) * m1);
  }
  return ut;
}
const pot = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
function hud(x, v) {                          // punkt på huden: v = vinkel runt kroppen, 0 = undersidan, ±π = ryggen
  const [o, u, b] = profil(x), m = u + (o - u) * .44, c = pot(Math.cos(v), .94), s = pot(Math.sin(v), .9);
  return [x, m - c * (c > 0 ? m - u : o - m), b * s];
}
const munX = v => Math.abs(v) >= VID ? HORN : HORN + (FRAM - HORN) * Math.pow(Math.cos(v / VID * Math.PI / 2), .52);   // munnens kant, ett U sett underifrån
const LED = hud(HORN, VID);                   // käkarna vrider sig runt mungiporna
const OGAT = [1.72, 1.95], OGAT_M = [1.89, 1.66], FLYTT = hud(...OGAT_M).map((v, i) => v - hud(...OGAT)[i]);   // ögats plats på huden. Den mörka hajens sitter längre fram och högre upp, så att de syns framifrån
const vikO = x => sstep(HORN - .7, HORN + .25, x), vikU = x => sstep(HORN - .5, HORN + .12, x);

const HUD = 0, GAP = 1, TAND = 2, OGA = 3, TANDKOTT = 4, LJUS = 5, MORK = 6;   // vad ytan är (färgen i shadern). LJUS och MORK = fenornas under- och ovansida
function byggForm(THREE) {
  const pos = [], nor = [], led = [], idx = [];
  // en yta av (nu + 1) x nv punkter. fn(i, j) ger [x, y, z, överkäkens vikt, underkäkens vikt]. runt = ytan sluter sig i j-led
  function yta(nu, nv, fn, typ, runt, vand) {
    const b = pos.length / 3, N = runt ? nv : nv + 1;
    for (let i = 0; i <= nu; i++) for (let j = 0; j < N; j++) { const p = fn(i, j); pos.push(p[0], p[1], p[2]); led.push(typeof typ === 'function' ? typ(i, j) : typ, p[3] || 0, p[4] || 0); nor.push(0, 0, 0); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = b + i * N + j, c = b + i * N + (j + 1) % N, d = a + N, e = c + N;
      for (const t of vand ? [[a, d, c], [c, d, e]] : [[a, c, d], [c, e, d]]) { idx.push(...t); normal(...t); }
    }
    return b;
  }
  function normal(a, b, c) {
    a *= 3; b *= 3; c *= 3;
    const x = pos[a], y = pos[a + 1], z = pos[a + 2], ux = pos[b] - x, uy = pos[b + 1] - y, uz = pos[b + 2] - z, wx = pos[c] - x, wy = pos[c + 1] - y, wz = pos[c + 2] - z;
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    nor[a] += nx; nor[a + 1] += ny; nor[a + 2] += nz; nor[b] += nx; nor[b + 1] += ny; nor[b + 2] += nz; nor[c] += nx; nor[c + 1] += ny; nor[c + 2] += nz;
  }
  // kroppen: från stjärten fram till munnens kant, och nosen från munnens kant till spetsen
  const NM = 26, NR = 26, NV = NM + NR, vinkel = j => j <= NM ? -VID + 2 * VID * j / NM : VID + (2 * Math.PI - 2 * VID) * (j - NM) / NR;
  const vn = v => v > Math.PI ? v - 2 * Math.PI : v;
  const BAK = 34, HALS = 18, NOS = 14, X0 = PROFIL[0][0], X1 = .6;
  const kropp = yta(BAK + HALS, NV, (i, j) => {
    const v = vn(vinkel(j)), x = i <= BAK ? lerp(X0, X1, i / BAK) : lerp(X1, munX(v), (i - BAK) / HALS), p = hud(x, v);
    const kant = Math.max(1 - sstep(VID * .72, VID, Math.abs(v)), sstep(HORN - .02, HORN + .1, x));   // underkäken, mjukt över i kinden
    const under = Math.abs(v) <= VID + 1e-6 ? kant : 0;
    return [...p, vikO(x) * (1 - under), vikU(x) * under];
  }, HUD, true);
  const nos = yta(NOS, NV, (i, j) => { const v = vn(vinkel(j)), x = lerp(munX(v), PROFIL[PROFIL.length - 1][0], 1 - Math.pow(1 - i / NOS, 1.5)); return [...hud(x, v), vikO(x), 0]; }, HUD, true);
  for (let j = 0; j < NV; j++) if (j >= NM || j === 0) {   // samma ljus på båda sidor om skarven bakom munnen
    const a = (kropp + (BAK + HALS) * NV + j) * 3, b = (nos + j) * 3;
    for (let c = 0; c < 3; c++) nor[a + c] = nor[b + c] = nor[a + c] + nor[b + c];
  }
  // gapets insida: gommen och munnens botten, från käkkanten in till svalget
  const GN = 10, SV = .3;
  const inne = upp => (i, j) => {
    const v = -VID + 2 * VID * j / NM, q = Math.min(1, i / (GN - 1)), x = munX(v), k = hud(x, v), w = v / VID * Math.PI / 2, r = 1 - q;
    const s = i === GN ? [SV - .1, 0, 0] : [SV, .02 + (upp ? .17 : -.2) * Math.cos(w), .24 * Math.sin(w)], c = [(k[0] + s[0]) / 2 + .1, (k[1] + s[1]) / 2 + (upp ? .2 : -.07) * Math.cos(w), (k[2] + s[2]) / 2 * .98];
    const p = [0, 1, 2].map(n => r * r * k[n] + 2 * r * q * c[n] + q * q * s[n]), vik = 1 - sstep(.45, 1, q);
    return upp ? [...p, vikO(x) * vik, 0] : [...p, 0, vikU(x) * vik];
  };
  yta(GN, NM, inne(true), GAP, false, false); yta(GN, NM, inne(false), GAP, false, true);
  yta(8, 12, (i, j) => {                      // tungan
    const q = i / 8, w = j / 12 * 2 * Math.PI, r = Math.sqrt(Math.max(0, 1 - Math.pow(q * 1.9 - .9, 2))), x = .75 + q * .85;
    return [x, -.21 + .035 * r * Math.sin(w), .2 * r * Math.cos(w), 0, vikU(x)];
  }, TANDKOTT, true, true);
  // tandkött och tänder längs käkkanterna: överkäkens är breda trekanter, underkäkens är smalare. Bakom dem sitter en rad till
  const kaft = (v, upp) => { const x = munX(v), p = hud(x, v); return { p, x, w: upp ? [vikO(x), 0] : [0, vikU(x)] }; };
  const B = VID * .97, langd = [0], VN = 120;   // langd = avståndet längs käkkanten, så att tänderna sitter jämnt
  for (let i = 1; i <= VN; i++) { const a = kaft(-B + 2 * B * (i - 1) / VN, true).p, b = kaft(-B + 2 * B * i / VN, true).p; langd.push(langd[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
  const langs = q => { const m = q * langd[VN]; let i = 1; while (i < VN && langd[i] < m) i++; return -B + 2 * B * (i - 1 + (m - langd[i - 1]) / (langd[i] - langd[i - 1])) / VN; };
  for (const upp of [true, false]) {
    const ner = upp ? -1 : 1;
    yta(NM, 7, (i, j) => {
      const v = -B + 2 * B * i / NM, { p, w } = kaft(v, upp), a = j / 7 * 2 * Math.PI, sm = Math.sqrt(Math.max(.02, Math.sin(Math.PI * i / NM))), ut = Math.cos(a) * .026 * sm, h = Math.sin(a) * .029 * sm, n = v / VID * 1.35;
      return [p[0] - .03 + ut * Math.cos(n), p[1] - ner * .004 + h + ner * .012, p[2] * .965 + ut * Math.sin(n), ...w];
    }, TANDKOTT, true, upp);
    for (const rad of [0, 1]) {
      const antal = upp ? 22 : 20;
      for (let k = 0; k < antal; k++) {
        const v = langs(.03 + .94 * (k + .5 + rad * .5) / (antal + rad)), { p, w } = kaft(v, upp), fram = Math.cos(v / VID * Math.PI / 2);
        const n = v / VID * 1.35, tx = -Math.sin(n), tz = Math.cos(n), nx = Math.cos(n), nz = Math.sin(n);   // längs kanten och utåt
        const bredd = (upp ? .052 : .036) * (.55 + .45 * fram) * (rad ? .8 : 1), hojd = (upp ? .125 : .11) * (.5 + .5 * fram) * (rad ? .7 : 1), inat = -.03 - rad * .05;
        const m = [p[0] + nx * inat, p[1] + ner * .015, p[2] * .965 + nz * inat], luta = -.03 + (k % 3 - 1) * .008;
        const P = (s, h, u) => [m[0] + tx * s + nx * (u + luta * h / hojd), m[1] + ner * h, m[2] + tz * s + nz * (u + luta * h / hojd), ...w];
        const h = [P(-bredd, 0, 0), P(0, 0, .02), P(bredd, 0, 0), P(0, 0, -.014)], sp = P(0, hojd, 0), mv = P(-bredd * .62, hojd * .45, .004), mh = P(bredd * .62, hojd * .45, .004), mf = P(0, hojd * .45, .015), mb = P(0, hojd * .45, -.009);
        yta(2, 4, (i, j) => [h, [mv, mf, mh, mb], [sp, sp, sp, sp]][i][j], TAND, true, !upp);
      }
    }
  }
  // ögonen: svarta och blanka
  for (const s of [-1, 1]) {
    const p = hud(OGAT[0], s * OGAT[1]), c = [p[0], p[1], p[2] - s * .022];
    yta(8, 12, (i, j) => { const a = i / 8 * Math.PI, w = j / 12 * 2 * Math.PI, r = .047; return [c[0] + r * Math.sin(a) * Math.cos(w), c[1] + r * Math.cos(a), c[2] + r * .8 * Math.sin(a) * Math.sin(w), vikO(1.72), 0]; }, OGA, true, false);
  }
  // fenor: fram- och bakkant är var sin mjuk kurva mot spetsen
  function fena(A, B, Cf, Cb, S, tjock, sida) {   // sida: riktningen för tjockleken. Undersidan blir ljus när sida pekar uppåt
    const bez = (a, c, b, q) => a.map((v, i) => (1 - q) * (1 - q) * v + 2 * q * (1 - q) * c[i] + q * q * b[i]), N = 12, K = [0, .1, .3, .6, 1, .6, .3, .1], H = [0, .62, 1, .7, 0, -.7, -1, -.62];
    yta(N, 8, (i, j) => {
      const q = i / N, f = bez(A, Cf, S, q), b = bez(B, Cb, S, q), t = tjock * Math.pow(1 - q, .7) + .004;
      return f.map((v, n) => lerp(v, b[n], K[j]) + sida[n] * H[j] * t);
    }, (i, j) => Math.abs(sida[1]) > .5 && H[j] < 0 ? LJUS : MORK, true, false);
  }
  fena([.5, .62, 0], [-.22, .56, 0], [.18, .98, 0], [-.2, .8, 0], [-.3, 1.27, 0], .055, [0, 0, 1]);          // ryggfenan
  fena([-1.42, .27, 0], [-1.58, .24, 0], [-1.5, .36, 0], [-1.6, .3, 0], [-1.66, .4, 0], .014, [0, 0, 1]);   // lilla ryggfenan
  fena([-1.46, -.24, 0], [-1.62, -.21, 0], [-1.55, -.33, 0], [-1.64, -.28, 0], [-1.72, -.37, 0], .014, [0, 0, 1]);
  fena([-2.12, .06, 0], [-2.4, .0, 0], [-2.42, .42, 0], [-2.5, .3, 0], [-2.92, .92, 0], .035, [0, 0, 1]);   // stjärten
  fena([-2.12, -.06, 0], [-2.4, .0, 0], [-2.36, -.36, 0], [-2.48, -.26, 0], [-2.76, -.74, 0], .035, [0, 0, 1]);
  for (const s of [-1, 1]) {
    fena([.62, -.32, s * .42], [.1, -.36, s * .42], [.45, -.5, s * .95], [.02, -.5, s * .75], [-.2, -.72, s * 1.38], .045, [0, .94, s * -.34]);   // bröstfenorna
    fena([-.95, -.36, s * .2], [-1.2, -.31, s * .17], [-1.08, -.45, s * .34], [-1.22, -.4, s * .28], [-1.34, -.5, s * .4], .02, [0, .94, s * -.34]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aLed', new THREE.Float32BufferAttribute(led, 3));
  g.setIndex(idx);
  return g;
}
const VERTEX = `attribute vec3 aLed;uniform float uGap,uBoj,uBage,uFas,uMork;varying vec3 vB,vN,vW;varying float vTyp,vIn;
#include <clipping_planes_pars_vertex>
vec2 vrid(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
void main(){
 vec3 p=position,n=normal;vB=p;vTyp=aLed.x;if(vTyp>2.5&&vTyp<3.5)p+=uMork*vec3(${FLYTT[0].toFixed(3)},${FLYTT[1].toFixed(3)},${FLYTT[2].toFixed(3)}*sign(p.z));const vec2 L=vec2(${LED[0].toFixed(3)},${LED[1].toFixed(3)});
 float a=aLed.y*uGap*.3-aLed.z*uGap*.95;            // överkäken upp, underkäken ner
 p.xy=vrid(p.xy-L,a)+L;n.xy=vrid(n.xy,a);
 float k=max(0.,(1.1-p.x)/3.6);                      // stjärten slår åt sidan och kroppen böjs
 p.z+=uBoj*k*k*sin(uFas-k*2.4);p.y+=uBage*k*k;
 vIn=smoothstep(.55,1.8,position.x);
 vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=mat3(modelMatrix)*n;
 vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
 #include <clipping_planes_vertex>
}`;
const FRAGMENT = `varying vec3 vB,vN,vW;varying float vTyp,vIn;uniform vec3 uSol,uDag;uniform float uMork,uGuld;
#include <clipping_planes_pars_fragment>
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
 #include <clipping_planes_fragment>
 vec3 N=normalize(vN),V=normalize(cameraPosition-vW);float blank=.5,skugga=1.,guld=0.;vec3 c;
 float x=vB.x,y=vB.y,z=abs(vB.z);
 if(vTyp<.5||vTyp>4.5){                                // huden: mörkgrå rygg och vit buk med ojämn gräns
  float fl=n(vB.xy*vec2(7.,9.)+z*3.)*.6+n(vB.xy*vec2(19.,23.))*.4;
  float gr=mix(-.1,-.2,smoothstep(1.2,.2,x));gr=mix(gr,-.02,smoothstep(-.6,-2.,x));gr=mix(gr,.02,smoothstep(1.35,2.2,x));
  float rygg=smoothstep(-.018,.018,y-gr+(fl-.5)*.13);
  vec3 gra=mix(vec3(.25,.31,.37),vec3(.37,.43,.48),n(vB.xz*vec2(3.,5.))*.6+fl*.4)*mix(1.12,.8,smoothstep(.0,.65,y));
  vec3 vit=vec3(.93,.94,.92)*(.95+.07*fl);
  gra=mix(gra,gra*vec3(.27,.25,.31),uMork);vit=mix(vit,vit*vec3(.40,.39,.46),uMork);   // den mörka hajen: nästan svart rygg och mörkgrå buk
  vit=mix(vit,vit*vec3(1.05,.93,.66),uGuld);guld=uGuld*(vTyp>4.5?clamp(vTyp-5.,0.,1.):rygg)*(.9+.2*fl);   // guldhajen: ryggen och fenorna är av guld (längst ner), buken är gräddgul
  if(vTyp>5.5||y>.6)gra*=1.3;                          // fenorna lite ljusare, så att de syns mot vattnet
  c=mix(vit,gra,vTyp>4.5?clamp(vTyp-5.,0.,1.):rygg);
  if(vTyp<.5&&z>.2&&x>.5&&x<1.08){                      // gälarna
   float s=1e3;for(int i=0;i<5;i++)s=min(s,abs(x-(.66+float(i)*.085)+(y+.05)*.16));
   float g=smoothstep(.016,.005,s)*smoothstep(-.36,-.28,y)*smoothstep(.2,.1,y);c*=1.-.72*g;guld*=1.-.6*g;
  }
  if(vTyp<.5&&x>1.7){vec3 q=vB*42.,i=floor(q);c*=1.-.4*step(.72,h(i.xy+i.z*17.3))*smoothstep(.3,.16,length(q-i-.5))*smoothstep(1.7,2.,x)*smoothstep(.3,.1,y);}   // små prickar på nosen
  if(vTyp<.5)c*=1.-.85*smoothstep(.026,.014,length(vec2((x-2.03)*.7,y-.035)));                               // näsborren
 }else if(vTyp<1.5){c=mix(vec3(.10,.015,.03),vec3(.74,.34,.36),vIn*vIn);c*=.95+.05*sin(x*62.);blank=.3;skugga=mix(.3,1.,vIn);}
 else if(vTyp<2.5){c=vec3(.97,.95,.88);blank=.8;}
 else if(vTyp<3.5){c=vec3(.015,.018,.022);blank=2.2;}
 else{c=mix(vec3(.36,.10,.14),vec3(.74,.40,.42),vIn);blank=.7;skugga=mix(.45,1.,vIn);}
 float d=max(dot(N,uSol),0.),him=.5+.5*N.y;
 vec3 ljus=mix(vec3(.50,.54,.56),vec3(.80,.88,.98),him)*.72+vec3(1.,.95,.86)*d*.42;if(vTyp>1.5&&vTyp<2.5)ljus=max(ljus,vec3(.86));
 c*=ljus*skugga;
 vec3 R=reflect(-V,N);float s=max(dot(R,uSol),0.),f=pow(1.-max(dot(N,V),0.),4.);
 if(guld>0.){float g=R.y*.5+.5+.05*sin(x*5.+y*3.);vec3 m=mix(vec3(.50,.26,.03),vec3(.93,.60,.09),smoothstep(.05,.5,g));m=mix(m,vec3(1.,.83,.30),smoothstep(.5,1.05,g));c=mix(c,m*(.72+.34*d+.12*him)+vec3(1.,.85,.5)*pow(s,14.)*.35,min(guld,1.));f*=1.-.7*min(guld,1.);blank*=1.-.6*min(guld,1.);}   // guld speglar himlen ljust och vattnet mörkt
 c+=(vec3(1.,.97,.9)*(pow(s,48.)*.55+pow(s,9.)*.09)+vec3(.75,.86,.96)*(f*.28+pow(max(R.y,0.),6.)*.05))*blank*skugga;   // blöt och blank
 c*=mix(uDag,vec3(1.),.15);                         // mörkare på natten (dygn.js)
 if(vTyp>2.5&&vTyp<3.5)c=mix(c,mix(vec3(1.,.20,.04),vec3(1.,.80,.36),pow(max(dot(N,V),0.),3.)),uMork);   // den mörka hajens ögon glöder
 gl_FragColor=vec4(c,1.);}`;

// vitt skum som kastas upp av en stor kropp (större och mjukare än dropparna i pov3d.js). Används även av bossarna (boss.js)
function vittSkum(THREE, h) {
  const N = 130, vp = new Float32Array(N * 3).fill(-99), vv = new Float32Array(N * 3), vg = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(vp, 3));
  const vitt = new THREE.Points(vg, new THREE.PointsMaterial({ size: .34, map: h.prick, color: 0xf6fbff, transparent: true, opacity: .62, depthWrite: false }));
  if (h.tona) h.tona(vitt.material);
  vitt.frustumCulled = false; vitt.visible = false; h.scene.add(vitt);
  let vi = 0;
  function kasta(x, z, n, bred, upp) {
    for (let k = 0; k < n; k++) { const i = (vi++ % N) * 3, a = Math.random() * 6.28, r = Math.sqrt(Math.random()); vp[i] = x + Math.cos(a) * r * .7; vp[i + 1] = 0; vp[i + 2] = z + Math.sin(a) * r * .7; vv[i] = Math.cos(a) * r * bred; vv[i + 1] = upp * (.35 + Math.random() * .75) * (1.15 - r * .5); vv[i + 2] = Math.sin(a) * r * bred; }
    vitt.visible = true;
  }
  function flyg(dt) {
    let lever = false;
    for (let i = 0; i < N * 3; i += 3) { if (vp[i + 1] < -1) continue; vv[i + 1] -= 9.8 * dt; for (let c = 0; c < 3; c++) vp[i + c] += vv[i + c] * dt; if (vp[i + 1] < -.2) vp[i + 1] = -99; else lever = true; }
    vg.attributes.position.needsUpdate = true; vitt.visible = lever;
  }
  return { vitt, kasta, flyg, gomSkum: () => { vp.fill(-99); vitt.visible = false; } };
}

// ---------------- hajen i 3D-vyn (anropas av pov3d.js) ----------------
// h = { scene, kamera, speglad, plaska, prick, SOL, OGA } från pov3d.js. Ger { uppdatera, gom }.
function bygg3D(THREE, h) {
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, clipping: true, vertexShader: VERTEX, fragmentShader: FRAGMENT,
    uniforms: { uGap: { value: 0 }, uBoj: { value: 0 }, uBage: { value: 0 }, uFas: { value: 0 }, uSol: { value: h.SOL }, uMork: { value: 0 }, uGuld: { value: 0 }, uDag: { value: window.DYGN ? window.DYGN.ton : [1, 1, 1] } } });
  const haj = new THREE.Group(), kropp = h.speglad(new THREE.Mesh(byggForm(THREE), mat)), u = mat.uniforms;
  kropp.userData.spegel.uniforms = u; kropp.frustumCulled = false;
  haj.rotation.order = 'YZX'; haj.add(kropp); haj.visible = false; h.scene.add(haj);
  // fisken från akvariet, tvärs över munnen
  const byte_ = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: h.prick, transparent: true, side: THREE.DoubleSide, fog: false }));
  byte_.visible = false; haj.add(byte_);
  // skenet runt den mörka hajens ögon. De följer överkäken när den öppnas, därför vrids gruppen runt mungiporna
  const ogon = new THREE.Group(), sken = [-1, 1].flatMap(s => { const p = hud(OGAT_M[0], s * OGAT_M[1]); return [p[0] - LED[0] + .06, p[1] - LED[1] - .01, p[2] - s * .005]; });
  ogon.add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(sken, 3)), new THREE.PointsMaterial({ size: .2, map: h.prick, color: 0xff5a1c, transparent: true, opacity: .6, depthWrite: false })));
  ogon.position.set(LED[0], LED[1], 0); ogon.visible = false; haj.add(ogon);
  // skuggan under ytan och skummet efter fenan
  const platt = (farg, ordning) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: h.prick, color: farg, transparent: true, depthWrite: false })); m.renderOrder = ordning; m.visible = false; h.scene.add(m); return m; };
  const skugga = platt(0x04121f, 1), skum = [0, 1, 2, 3, 4, 5].map(() => platt(0xffffff, 2));
  skum.forEach(m => h.tona && h.tona(m.material));
  const { vitt, kasta, flyg, gomSkum } = vittSkum(THREE, h);
  // fiskens utseende: samma bild, men tonad (över 1 = ljusare)
  const TON = { guldig: [1.9, 1.25, .4], mork: [.45, .45, .5], albino: [1.7, 1.7, 1.65], silvrig: [1.25, 1.35, 1.5], glodande: [1, 1.7, 1.4], kristall: [1.1, 1.5, 1.8], diamant: [1.4, 1.7, 1.9] };
  const ladda = new THREE.TextureLoader(), MUN = [1.78, -.13], fore = { x: 0, z: 0 };
  let bild = '', mera = 0, plums = 0, hog = null;
  // guldhajen har munnen full av mynt (samma mynt som i pengahögen, varde.js)
  function mynthog() {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 256;
    let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let rad = 0; rad < 6; rad++) for (let k = 0, n = 12 - rad * 1.6; k < n; k++) { x.save(); x.translate(256 + (k - (n - 1) / 2) * 34 + (r() - .5) * 16, 186 - rad * 27 + (r() - .5) * 12); x.rotate((r() - .5) * 1.1); x.scale(1.75, 1.75); x.translate(-17, -17); window.Varde.mynt(x, .35 + r() * .65); x.restore(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = h.prick ? h.prick.colorSpace : t.colorSpace; return t;
  }

  // hajens väg sedd från båten: f = meter framför kameran, s = meter åt höger, y = höjd, r = riktning (0 = bort från båten), l = lutning uppåt
  const bez = (a, b, c, d, q) => { const r = 1 - q; return r * r * r * a + 3 * r * r * q * b + 3 * r * q * q * c + q * q * q * d; };
  function vagA(q) {                           // fenan cirklar in mot båten
    const F = [13, 9.5, 5.6, 5], S = [4.2, -4.6, -3, -.1], e = .01, p = k => [bez(...F, k), bez(...S, k)], [f, s] = p(q), a = p(Math.max(0, q - e)), b = p(Math.min(1, q + e));
    return { f, s, r: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }
  const YTA = -.6;                            // så djupt simmar hajen när bara fenan syns
  function lage(t, oga) {
    if (t < T.hopp) {
      const q = Math.min(1, t / T.hopp), v = vagA(1 - Math.pow(1 - q, 1.25)), dyk = sstep(T.dyk - .25, T.hopp - .25, t);
      return { ...v, y: lerp(lerp(-1.5, YTA, sstep(0, .55, t)), -2.3, dyk), l: -.25 * Math.sin(dyk * Math.PI), rull: 0, gap: 0, boj: .3, bage: 0, fart: 7 };
    }
    // vid bettet är munnen strax framför ögonen
    const slut = { mf: .62, my: oga - .02, l: -.02 };
    if (t < T.slapp) {
      const q = mellan(t, T.hopp, T.bett), e = q * q * (1.6 - .6 * q), stang = mellan(t, T.bett - .03, T.bett + .1);
      return mun(lerp(3.7, slut.mf, e), lerp(-1.75, slut.my, 1 - Math.pow(1 - q, 1.7)), lerp(.95, slut.l, sstep(.1, .85, q)), {
        rull: (1 - q) * .35, gap: sstep(.12, .75, q) * (1 - stang * .9), boj: .32, bage: lerp(-.5, .1, q), fart: 16 });
    }
    if (t < T.bort) {                          // faller baklänges ner i vattnet
      const q = mellan(t, T.slapp - .05, T.plums + .3), e = q * q;
      return mun(lerp(slut.mf + .35, 3.9, Math.pow(q, .85)), slut.my + .25 * Math.sin(q * 3.1) * (1 - q) - 3.4 * e, lerp(slut.l + .1, 1.25, sstep(0, .9, q)), { rull: -q * .5, gap: .3, boj: .5, bage: -.35 * q, fart: 13 });
    }
    const q = mellan(t, T.bort, T.slut + .4);  // fenan simmar bort
    return { f: lerp(4.6, 13, q), s: lerp(-.3, -3.2, Math.pow(q, 1.3)), r: -.12 - .38 * q, y: lerp(-1.9, YTA, sstep(0, .3, q)), l: 0, rull: 0, gap: .12, boj: .34, bage: 0, fart: 10 };
  }
  function mun(mf, my, l, o) {                 // placera hajen så att munnen hamnar på rätt ställe, vänd mot båten
    const c = Math.cos(l), s = Math.sin(l);
    return { f: mf + (MUN[0] * c - MUN[1] * s), s: 0, y: my - (MUN[0] * s + MUN[1] * c), r: Math.PI, l, ...o };
  }

  function gom() { if (haj.visible || mera) { haj.visible = byte_.visible = skugga.visible = false; gomSkum(); skum.forEach(m => { m.visible = false; }); mera = plums = 0; } }
  // t = sekunder in i fasen, stod = där gubben sitter { x, y, a }, fisk = fisken hajen tar (eller null), sp = dess art
  function uppdatera(t, dt, klocka, stod, fisk, sp) {
    const K = h.kamera, oga = h.OGA, p = lage(t, oga), ca = Math.cos(stod.a), sa = Math.sin(stod.a);
    const varld = (f, s) => [stod.x + ca * f - sa * s, stod.y + sa * f + ca * s];
    const [x, z] = varld(p.f, p.s);
    haj.visible = true; haj.position.set(x, p.y, z); haj.rotation.set(p.rull, -(stod.a + p.r), p.l);
    u.uMork.value = sort === 'mork' ? 1 : 0; u.uGuld.value = sort === 'guld' ? 1 : 0; ogon.visible = sort === 'mork'; ogon.rotation.z = p.gap * .3;
    u.uGap.value = p.gap; u.uBoj.value = p.boj; u.uBage.value = p.bage; u.uFas.value = klocka * p.fart;
    // fisken i munnen
    if (fisk && sp && bild !== sp.img) { bild = sp.img; byte_.material.map = ladda.load(sp.img); }
    if (fisk) { const egen = window.SPEL.lookStil(fisk.look); byte_.material.color.setRGB(...(egen ? egen.ton : TON[fisk.look]) || [1, 1, 1]); }      // egen = en annan världs utseende (varianter.js)
    if (tog && window.Varde) { bild = ''; byte_.material.map = hog || (hog = mynthog()); byte_.material.color.setRGB(1, 1, 1); }
    byte_.visible = (!!fisk || !!(tog && hog)) && t > T.bett + .1 && t < T.bort;
    if (byte_.visible) { const b = fisk ? 1.05 : .82; byte_.scale.set(b, b / (fisk ? sp.ar || 2.5 : 2), 1); byte_.position.set(MUN[0] + .22, MUN[1] - .06, 0); byte_.rotation.set(0, Math.PI / 2, Math.sin(klocka * 21) * .1, 'YXZ'); }
    // skuggan och skummet
    const nara = p.y < .4 && t < T.bett;
    skugga.visible = nara && t > .3;
    if (nara) { const m = sstep(T.dyk - .3, T.hopp - .2, t), k = 1 - sstep(T.hopp, T.hopp + .35, t); skugga.position.set(x, .012, z); skugga.rotation.set(0, haj.rotation.y, 0); skugga.scale.set(5.4, 1, 2.1); skugga.material.opacity = (.28 + .5 * m) * k; }
    const simmar = p.y > YTA - .35 && p.y < YTA + .1 && (t < T.dyk + .3 || t > T.bort), rx = x - fore.x, rz = z - fore.z, rl = Math.hypot(rx, rz) || 1;
    skum.forEach((m, i) => {
      m.visible = simmar; if (!simmar) return;
      const b = i >> 1, sid = i % 2 ? 1 : -1, bak = .15 + b * .75, ut = .1 + b * .24, dx = rx / rl, dz = rz / rl;
      m.position.set(x - dx * bak - dz * ut * sid, .02 + i * .001, z - dz * bak + dx * ut * sid); m.rotation.set(0, Math.atan2(-dz, dx) + sid * .28, 0);
      m.scale.set(1.35, 1, .2 + b * .1); m.material.opacity = .75 - b * .2;
    });
    if (simmar && Math.random() < dt * 22) h.plaska(x, .05, z, 2, .5);
    fore.x = x; fore.z = z;
    if (mera === 0 && t >= T.hopp + .22) { mera = 1; const [a, b] = varld(3.3, 0); h.plaska(a, 0, b, 110, 2.3); kasta(a, b, 60, 1.6, 4.2); }
    if (mera && t > T.hopp + .22 && t < T.bett && Math.random() < dt * 60) { const [a, b] = varld(p.f - 1.2, (Math.random() - .5) * 1.2); h.plaska(a, Math.max(0, p.y), b, 4, 1.1); }
    if (plums === 0 && t >= T.plums) { plums = 1; const [a, b] = varld(3.6, 0); h.plaska(a, 0, b, 190, 2.9); kasta(a, b, 130, 2.6, 6); }
    if (vitt.visible) flyg(dt);
    // kameran: blicken följer fenan, gubben ryggar tillbaka när hajen hoppar och skakas om av bettet
    const folj = (t < T.hopp ? sstep(.1, .8, t) * (1 - sstep(T.dyk, T.hopp, t)) : sstep(T.bort, T.bort + .6, t) * (1 - sstep(T.slut - .5, T.slut, t))) * .45;
    const rygga = sstep(T.hopp + .1, T.bett, t) * (1 - sstep(T.slapp, T.bort, t)), st = lugn.matches ? 0 : t < T.bett ? sstep(T.hopp + .3, T.bett, t) * .12 : Math.exp(-(t - T.bett) * 2.6);
    K.rotation.y -= Math.atan2(p.s, p.f) * folj;                        // (positivt = åt vänster)
    K.rotation.x += rygga * .13 + st * .06 * Math.sin(t * 47); K.rotation.z += st * .11 * Math.sin(t * 38 + 1);
    K.position.x += -ca * rygga * .22 + st * .05 * Math.sin(t * 53); K.position.z += -sa * rygga * .22 + st * .05 * Math.sin(t * 43); K.position.y += st * .05 * Math.sin(t * 59);
    return { spoNer: sstep(T.hopp - .15, T.hopp + .3, t) * (1 - sstep(T.bort + .2, T.slut - .2, t)), gunga: st + sstep(T.plums, T.plums + .2, t) * Math.exp(-(Math.max(0, t - T.plums)) * 1.6) * .8 };
  }
  return { uppdatera, gom, haj, u, ogon };
}

// ---------------- hajen uppifrån, när 3D-vyn inte går att visa: en mörk skugga i vattnet som kommer mot båten ----------------
// punkt(x, y) = gubbens cm till världen (bat.js)
function rita2D(ctx, t, punkt, klocka) {
  const a = t < T.bett ? lerp(900, 120, Math.pow(mellan(t, 0, T.bett), 1.4)) : lerp(150, 1000, mellan(t, T.slapp, T.slut)), fram = t < T.bett ? -1 : 1;
  const p = punkt(a, 58 + Math.sin(a / 130) * 60), q = punkt(a + fram * 20, 58 + Math.sin((a + fram * 20) / 130) * 60), L = 240 * (1 + .25 * sstep(T.hopp, T.bett, t) * (t < T.slapp ? 1 : 0)), s = Math.sin(klocka * 8) * .05 * L;
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(q.y - p.y, q.x - p.x)); ctx.fillStyle = { mork: '#000', guld: '#c08a12' }[sort] || '#04121f';
  ctx.globalAlpha = (sort === 'vit' ? .55 : .85) * sstep(0, .6, t) * (1 - sstep(T.slut - .6, T.slut, t));
  ctx.beginPath(); ctx.moveTo(.5 * L, 0); ctx.bezierCurveTo(.38 * L, -.15 * L, .05 * L, -.15 * L, -.36 * L, s * .6 - .02 * L); ctx.lineTo(-.5 * L, s - .1 * L); ctx.lineTo(-.45 * L, s); ctx.lineTo(-.5 * L, s + .1 * L);
  ctx.lineTo(-.36 * L, s * .6 + .02 * L); ctx.bezierCurveTo(.05 * L, .15 * L, .38 * L, .15 * L, .5 * L, 0); ctx.fill();
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(.2 * L, k * .1 * L); ctx.lineTo(-.02 * L, k * .3 * L); ctx.lineTo(.04 * L, k * .1 * L); ctx.fill(); }
  if (sort === 'mork') { ctx.fillStyle = '#ff6a24'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(.36 * L, k * .06 * L, .014 * L, 0, 7); ctx.fill(); } }
  ctx.restore();
}

// ---------------- käkarna som slår ihop över hela skärmen när hajen biter ----------------
function kak(upp) {
  let tander = '', s = 7;
  const slump = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, B = upp ? 46 : 38, id = upp ? 'hajU' : 'hajN';
  for (let x = -B * 6 + (upp ? 0 : B / 2); x <= B * 6; x += B) {      // mitt i munnen är tänderna störst
    const f = 1 - Math.min(1, Math.abs(x) / 330) * .45, l = (upp ? 88 : 80) * f * (.94 + slump() * .12), b = B * .54 * f, g = 128 + Math.pow(x / 200, 2) * 26, m = x + (slump() - .5) * 5;
    tander += `<path d="M${200 + m - b} ${g - 8}Q${200 + m - b * .62} ${g + l * .55} ${200 + x} ${g + l}Q${200 + m + b * .62} ${g + l * .55} ${200 + m + b} ${g - 8}Z" fill="url(#${id}t)"/><path d="M${200 + m - b * .2} ${g}Q${200 + m - b * .22} ${g + l * .5} ${200 + x - 1} ${g + l * .86}Q${200 + m - b * .5} ${g + l * .5} ${200 + m - b * .62} ${g}Z" fill="#fff" opacity=".5"/>`;
  }
  return `<svg viewBox="0 0 400 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdbfa6"/><stop offset=".3" stop-color="#f1ecdd"/><stop offset="1" stop-color="#fffdf6"/></linearGradient>
    <linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a060b"/><stop offset=".62" stop-color="#4a1620"/><stop offset="1" stop-color="#a9525b"/></linearGradient></defs>
    ${tander}<path d="M-400 -10H800V240Q200 40 -400 240Z" fill="url(#${id}k)"/><path d="M-400 236Q200 36 800 236" fill="none" stroke="#d98a8d" stroke-width="7" opacity=".55"/></svg>`;
}
let gap = null;
function stangGap() {
  if (gap) gap.remove();
  gap = document.createElement('div'); gap.className = 'haj-gap';
  gap.innerHTML = `<i></i><div class="upp">${kak(true)}</div><div class="ner">${kak(false)}</div>`;
  document.body.appendChild(gap);
}
function oppnaGap() { const g = gap; gap = null; if (g) { g.classList.add('oppnas'); setTimeout(() => g.remove(), 420); } }

// ---------------- förloppet (anropas av bat.js) ----------------
const SORTER = ['vit', 'mork', 'guld'];
const AKV = () => window.Akvarium, LJ = () => window.LJUD || {}, lj = (n, ...a) => { const f = LJ()[n]; if (f) f(...a); };
let fisk = null, morker = null, tog = null;   // tog = det guldhajen tog: { kr, del, kvar }
// hajen har nappat: välj vilken av akvariets fiskar den ska ta (den försvinner först i själva bettet)
function borja(vilken) {
  sort = SORTER.includes(vilken) ? vilken : 'vit'; tog = null;
  fisk = !AKV() || sort === 'guld' ? null : sort === 'mork' ? AKV().dyrast() : AKV().slumpad();
  ljusna();
  if (sort === 'mork') { morker = document.createElement('div'); morker.className = 'haj-morker'; document.querySelector('.bat-scen').appendChild(morker); }
  lj('hajNara', T.hopp);
}
// guldhajen: hela kronor, aldrig mer än 12 %. Har man under 9 kr blir det inget
function andel(kr) {
  const mest = Math.floor(kr * GULD_TAR[1]), minst = Math.min(mest, Math.ceil(kr * GULD_TAR[0]));
  return Math.max(0, klamp(Math.round(kr * lerp(...GULD_TAR, Math.random())), minst, mest)) || 0;
}
function taPengar() {
  const S = window.SPEL.S, kr = andel(S.pengar); if (!kr) return null;
  const del = kr / S.pengar; S.pengar -= kr; window.SPEL.spara();
  return { kr, del, kvar: S.pengar };
}
function ljusna() { if (morker) morker.remove(); morker = null; }
const HANDER = [
  [T.hopp + .15, () => lj('hajHopp')],
  [T.bett, () => {
    const utlagd = bestamd; if (bestamd) { bestamd = false; H.nasta = ''; }
    if (sort === 'guld') tog = taPengar(); else fisk = fisk && AKV().ta(fisk.uid, sort === 'mork');
    if (window.BATSTIL) window.BATSTIL.mott('haj', ...(sort === 'guld' ? ['guldhaj'] : sort === 'mork' ? ['mork'] : []));      // räknas till sakerna på båten
    if (window.Dagbok) window.Dagbok.skriv('haj', sort, fisk && window.Dagbok.fisk(fisk), utlagd ? 1 : 0, ...(sort === 'guld' ? [tog ? tog.kr : 0] : []));
    stangGap(); lj('hajBett'); if (window.VIBRATION) window.VIBRATION.haj();
  }],
  [T.slapp, () => { oppnaGap(); if (tog) window.SPEL.tappaEffekt(innerWidth / 2, innerHeight * .55, tog.kr); }],   // mynten flyger från pengabrickan in i munnen
  [T.plums, () => lj('hajPlums')],
];
function steg(fran, till) {
  for (const [t, gor] of HANDER) if (fran < t && till >= t) gor();
  if (morker) morker.style.opacity = sstep(0, 1.6, till) * (1 - sstep(T.bort, T.slut - .2, till));   // det mörknar när den mörka hajen är nära
}

// kortet efteråt: vad hajen tog. Löser när man trycker på Okej
function visaKort() {
  const { fiskbild, chips, esc, SP, passa, kr } = window.SPEL, f = fisk, p = tog, mork = sort === 'mork', guld = sort === 'guld'; fisk = tog = null; ljusna();
  const namn = f && esc(SP[f.sp].saga ? SP[f.sp].namn : SPRAK.gemen(SP[f.sp].namn)), hajen = TXT(mork ? 'Den mörka hajen' : 'Hajen');
  const rubrik = p ? TXT('Guldhajen tog') : f ? SP[f.sp].saga ? TXT`${hajen} tog ${namn}!` : TXT`${hajen} tog din ${namn}!` : TXT(guld ? 'Guldhajen bet dig!' : mork ? 'Den mörka hajen bet dig!' : 'En vit haj bet dig!');
  const text = p ? `${TXT`Det var ${Math.round(p.del * 100)} % av dina pengar.`}<br>${TXT`Du har ${kr(p.kvar)} kvar.`}` : guld ? TXT('Du har så lite pengar att hajen inte tog något.') : f ? TXT(mork ? 'Det var din dyraste akvariefisk.' : 'Fisken bodde i ditt akvarium.')
    : !mork && AKV() && AKV().antal() ? TXT('Din dyraste akvariefisk är skyddad, så hajen fick ingen fisk.') : TXT('Akvariet är tomt, så hajen fick ingen fisk.');
  return new Promise(klar => {
    const el = document.createElement('div');
    el.className = 'skym haj-skym';
    el.innerHTML = `<div class="haj-kort haj-${sort}" role="dialog" aria-label="${TXT({ vit: 'Vit haj', mork: 'Mörk haj', guld: 'Guldhaj' }[sort])}"><img class="haj-bild" src="img/${sort}haj.webp" width="900" height="609" alt="" draggable="false"><div class="haj-text">
      <h3>${rubrik}</h3>${p ? `<strong class="haj-kr${kr(p.kr).length > 10 ? ' lang' : ''}">${kr(p.kr)}</strong>` : ''}${f ? `${fiskbild(f)}<div class="chips">${chips(f)}</div>` : ''}<p>${text}</p>
      <button class="knapp haj-ok"><span>${TXT('Okej')}</span></button></div></div>`;
    document.getElementById('lager').appendChild(el);
    passa(el, el.querySelector('.haj-kort'), el.querySelector('.fv') || el.querySelector('.haj-bild'));   // ryms alltid utan att man rullar
    lj('kort');
    el.querySelector('button').onclick = () => { el.remove(); klar(); };
  });
}
// Vilken haj kastet slutar med: 'vit', 'mork', 'guld' eller '' (en vanlig fisk).
// nasta = en haj som är bestämd i förväg, t.ex. från dashboarden (gavor.js). Den går före slumpen och eventet hajfri, men väntar
// tills det finns något som den får ta (en fisk i akvariet, eller pengar för guldhajen), och nollas när den har bitit. Sparas i S.nastaHaj, som bara finns när den är satt.
let bestamd = false;            // är hajen som är här nu den som var bestämd i förväg?
const KAN_TA = { vit: () => !!AKV() && AKV().antal() > 1, mork: () => !!AKV() && AKV().antal() > 0, guld: () => window.SPEL.S.pengar * GULD_TAR[1] >= 1 };
const H = window.Haj = { chans: CHANS, morkChans: MORK_CHANS, guldChans: GULD_CHANS, T,
  get nasta() { const n = window.SPEL ? window.SPEL.S.nastaHaj : ''; return SORTER.includes(n) ? n : ''; },
  set nasta(n) { const S = window.SPEL.S; if (SORTER.includes(n)) S.nastaHaj = n; else delete S.nastaHaj; window.SPEL.spara(); },
  slump() {
    const n = this.nasta, r = Math.random(); bestamd = !!n && KAN_TA[n]();
    if (bestamd) return n;
    if (window.LIVE && window.LIVE.har('hajfri') || window.Autofiske && window.Autofiske.pa) return '';
    const k = window.LIVE ? window.LIVE.mer('haj') : 1, mork = this.morkChans * k, vit = mork + this.chans * k, guld = vit + this.guldChans * k;      // k = liveeventet hajvarning
    return r < mork ? 'mork' : r < vit ? 'vit' : r < guld ? 'guld' : '';
  },
  borja, steg, visaKort, bygg3D, rita2D, vittSkum, get fisk() { return fisk; } };
})();
