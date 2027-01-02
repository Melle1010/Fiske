// ================= NATUREN UPPIFRÅN: träd, buskar, vass, näckrosor och stenar i båtvyn, och deras skuggor =================
// Samma träd som i 3D-vyn, på samma ställen (vaxter.js), fotograferade rakt uppifrån i Blender (natur/uppifran.py, img/natur/karta-*.webp).
// Till varje bild finns sex ljus: solen från vänster, höger, nedanför, ovanför, rakt över och bara himlen. Grafikkortet blandar dem efter var solen
// står, så att träden får rätt ljus hela dagen hur de än är vridna.
// Varje träd är en låg kon av trianglar, inte en platt bild: kameran är några hundra meter upp, och toppen ligger närmare den än roten. Därför lutar träden
// lite utåt från skärmens mitt, precis som på ett foto från en drönare, och skogen rör sig med djup när båten åker.
//
// bat.js anropar varje bild:
//   ljus(v)      först: räknar ut solen, och ritar skuggorna till en egen liten bild (ljuskartan) som marken, vattnet och träden läser
//   rita(v)      sist: vassen, buskarna och träden ovanpå marken och vattnet
// v = { gl, w, h (skärmen i pixlar), ctr: [x, y], cam: [x, y], s: pixlar per världsenhet, t, natt, ton, lyft, bat: [x, y] }
//
// Allt är bara utseende. Krockar, vägar och sparade spel bryr sig bara om kartans bilder.
(() => {
const U = .0255;                            // meter per världsenhet, samma som i 3D-vyn
const RUTA = 20, BIT = 3.2 * RUTA / U;      // växterna byggs i bitar på 64 x 64 meter, första gången de syns
const KAMH = 520;                           // så många meter upp är kameran. Lägre = träden lutar mer utåt
const HMAX = 25;                            // högsta höjden i ljuskartan (meter)
const LMAX = 21;                            // så höga träd som mest (hur långt skuggor kan nå)
const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------------- koden som delas med marken och vattnet (land.js och bat.js) ----------------
// uSkM = ljuskartans mitt och 1 / halva storleken. Rött = höjden på det som skuggar, grönt = skugga, blått = himlen är skymd, alfa = molnens skugga
const LJUSKOD = `
uniform sampler2D uSk;uniform vec4 uSkM;uniform vec2 uSkd,uSolR;uniform vec3 uSolF,uHimF;
vec4 ljuskarta(vec2 p){return texture2D(uSk,(p-uSkM.xy)*uSkM.zw+.5);}
// tiden på dygnet (dygn.js): på natten bleknar färgerna lite och allt blir mörkare och blåare, men närmast den egna båten är det ljusare så att man
// alltid ser var man är. Sist ljusas det mörka upp och färgerna dras isär lite, som på ett foto, och hörnen blir en aning mörkare
vec3 slut(vec3 c,vec2 nb,vec2 q){
 c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.40*uNatt-.24)*(uTon+uNatt*vec3(.30,.29,.20)*exp(-dot(nb,nb)/140000.))+uLyft;
 c=pow(clamp(c*(1.+.42*uNatt),0.,1.),vec3(.76+.10*uNatt));c=mix(c,c*c*(3.-2.*c),.26);return c*(1.-.30*dot(q,q));}`;

const HUVUD = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
// ---------- skuggorna ----------
// Ett träds skugga är dess form från sidan, lagd på marken åt det håll solen lyser. b = halva bredden, i = på vilken höjd i trädet punkten är
const SKUGG_V = `attribute vec4 aP;attribute vec3 aQ;uniform vec2 uOrg,uSkd,uTvar;uniform vec4 uSkM;varying vec3 vQ;varying float vH;
void main(){vQ=aQ;vH=aP.z/${HMAX}.;vec2 p=aP.xy+uOrg;
 if(aQ.z>.5)p=(p+uSkM.xy)/(1.-aP.z*${(1 / KAMH).toFixed(5)})-uSkM.xy;                       // mörkret följer med kronan, som lutar utåt, så att det aldrig sticker fram
 else p+=uSkd*aP.z+uTvar*aP.w;gl_Position=vec4(p*uSkM.zw*2.,0.,1.);}`;
const SKUGG_F = HUVUD + `varying vec3 vQ;varying float vH;uniform sampler2D uTack;uniform float uStyrka;
void main(){
 if(vQ.z>.5){float L=dot(vQ.xy,vQ.xy);if(L>1.)discard;gl_FragColor=vec4(0.,0.,(1.-L)*(1.-L*.5)*(vQ.z-1.),0.);return;}      // mörkt under kronan, dit himlens ljus inte når
 float g=texture2D(uTack,vQ.xy).b;gl_FragColor=vec4(vH*smoothstep(.1,.4,g),smoothstep(.08,.75,g)*uStyrka,0.,0.);}`;
// molnens skuggor glider sakta över landskapet
const MOLN_V = `attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
const MOLN_F = HUVUD + `varying vec2 v;uniform sampler2D uForm;uniform vec4 uM;uniform vec3 uV;
void main(){float n=texture2D(uForm,uM.xy+v*uV.xy).b*.65+texture2D(uForm,uM.zw+v*uV.xy*2.3).b*.35;gl_FragColor=vec4(0.,0.,0.,smoothstep(.50,.66,n)*uV.z);}`;

// ---------- växterna ----------
const VAXT_V = `attribute vec4 aP,aT;attribute vec2 aUv,aR;
uniform vec2 uOrg,uRes,uCtr,uSolR;uniform float uS,uT,uHog;varying vec2 vUv,vW;varying vec4 vL;varying vec4 vT;varying vec2 vH;
void main(){
 vec2 w=aP.xy+uOrg;vUv=aUv;vT=vec4(aT.rgb*1.6,aT.a);vH=vec2(aP.w,uHog);
 w+=vec2(sin(uT*.9+aP.x*.004+aP.w),sin(uT*.7+aP.y*.005))*aP.z*.32;                    // vinden vaggar topparna
 vW=w;vec2 q=w*(uS/(1.-aP.z*${(1 / KAMH).toFixed(5)}));                               // närmare kameran = större och längre från mitten
 // solens riktning sedd från trädet, som är vridet: hur mycket av varje sidoljus
 vec2 s=vec2(uSolR.x*aR.x+uSolR.y*aR.y,-uSolR.x*aR.y+uSolR.y*aR.x);vec4 a=max(vec4(-s.x,s.x,s.y,-s.y),0.);a*=a;vL=a/max(a.x+a.y+a.z+a.w,.001)*(1.-uHog);
 gl_Position=vec4((uCtr+vec2(q.x,-q.y))/uRes*2.-1.,-aP.z*.03,1.);
}`;
const VAXT_F = HUVUD + `varying vec2 vUv,vW;varying vec4 vL,vT;varying vec2 vH;uniform sampler2D uFarg,uLjusA,uLjusB;uniform vec2 uRes,uBat;uniform float uNatt;uniform vec3 uTon,uLyft;${LJUSKOD}
void main(){
 vec4 t=texture2D(uFarg,vUv);float a=vH.x>2.7?smoothstep(.22,.68,t.a):smoothstep(.16,.92,t.a);if(a<.22)discard;
 vec4 A=texture2D(uLjusA,vUv);vec3 B=texture2D(uLjusB,vUv).rgb;A*=A*1.69;B.rg*=B.rg*1.69;
 float h=B.b*vH.x;
 // står något högre i vägen för solen? ljuskartan säger hur högt det som skuggar är, där solstrålen genom den här punkten når marken
 vec4 k=ljuskarta(vW+uSkd*h);float sk=k.g*smoothstep(0.,.07,k.r-h*${(1 / HMAX).toFixed(4)}-.035);
 float sol=(dot(A,vL)+B.r*vH.y)*(1.-sk)*(1.-k.a);
 // längst ner i skogen är det mörkt
 float in1=mix(1.,.30+.70*B.b,.35+.65*vT.a);
 vec3 ljus=uSolF*sol*(.55+.75*in1)+uHimF*B.g*in1*1.25;
 vec3 c=t.rgb*vT.rgb*sqrt(ljus)*1.22;
 gl_FragColor=vec4(slut(c,vW-uBat,gl_FragCoord.xy/uRes-.5)*a,a);
}`;

// ---------------- vad som växer i en bit ----------------
let gl = null, P = null, bitar = new Map(), yta = null, atlas = null, gavUpp = false, MAXI = 0, helt = null;      // gavUpp = bilderna gick inte att slå ihop: försök inte igen i varje bild
let TERR = null;                                   // terrang.png som tal, till var träden står
// de andra världarna har egna växter (varldar/<id>/natur.js och naturatlas.js), men samma mark och moln
const VN = window.Vaxter.natur, ATLAS = VN ? window.VARLD.data.naturatlas.karta : window.KARTATLAS;
const BILD = {}, EGNA = ['karta-farg', 'karta-ljus1', 'karta-ljus2', 'karta-tack'], bildFil = n => VN && EGNA.includes(n) ? window.VARLD.bild('natur/' + n + '.webp') : 'img/natur/' + n + '.webp';
const FILER = ['karta-farg', 'karta-ljus1', 'karta-ljus2', 'karta-tack', 'karta-mark', 'karta-form'];
const laddade = () => FILER.every(n => BILD[n] && BILD[n].complete && BILD[n].naturalWidth);
function hamta() { for (const n of FILER) if (!BILD[n]) { BILD[n] = new Image(); BILD[n].src = bildFil(n); } }
function lasTerrang(im) {
  const c = document.createElement('canvas'), w = c.width = im.naturalWidth, h = c.height = im.naturalHeight, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  TERR = { w, h, px: x.getImageData(0, 0, w, h).data };
}
function terrang(x, y) {                           // [skog, berg, myr] i en punkt (meter), interpolerat som i 3D-vyn
  const { w, h, px } = TERR, gx = klamp(x / U / 40 - .5, 0, w - 1.001), gy = klamp(y / U / 40 - .5, 0, h - 1.001), ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, i = (iy * w + ix) * 4, j = i + w * 4, ut = [0, 0, 0];
  for (let k = 0; k < 3; k++) ut[k] = ((px[i + k] * (1 - fx) + px[i + 4 + k] * fx) * (1 - fy) + (px[j + k] * (1 - fx) + px[j + 4 + k] * fx) * fy) / 255;
  return ut;
}
// Kronornas form: hur högt upp kanten sitter, och hur högt kronan är halvvägs ut (0-1 av höjden). En gran är en spetsig kon, en björk en rund kupol
const FORM = { gran: [.10, .53], tall: [.62, .93], bjork: [.30, .86], al: [.25, .85], buske: [.25, .85] };
if (VN) Object.assign(FORM, VN.former);
const formAv = n => FORM[n.replace(/\d+$/, '')];
function bygg(bx, by) {
  const { hash, brus, trad } = window.Vaxter, A = ATLAS, B = window.__bat, X0 = bx * RUTA, Y0 = by * RUTA, ox = bx * BIT, oy = by * BIT;
  const strand = (x, y) => B.strand(x / U, y / U) * U, saker = [];
  const lagg = (sort, x, y, sk, vrid, djup, r, g, b, platt = 1) => saker.push({ sort, x: x / U - ox, y: y / U - oy, sk, vrid, djup, r, g, b, platt });      // platt = hur smal den är åt ena hållet
  for (let j = 0; j < RUTA; j++) for (let i = 0; i < RUTA; i++) {
    const gx = X0 + i, gy = Y0 + j, x = (gx + .1 + .8 * hash(gx, gy)) * 3.2, y = (gy + .1 + .8 * hash(gy, gx + 7)) * 3.2, d = strand(x, y), v = .84 + .3 * hash(gy, gx + 2), vrid = hash(gx + 5, gy + 77) * 6.283;
    const T = trad(gx, gy, strand, terrang); if (T) lagg(T.sort, T.x, T.y, T.sk, vrid, T.djup, T.r, T.g, T.b);
    if (VN) { iVarlden(gx, gy, x, y, d, v, vrid); continue; }
    if (d > .3) {                                    // i vattnet: vass, näckrosor i lugna vikar
      const V = window.vassVid ? window.vassVid(x / U, y / U) : 0; if (V < .06) { if (d < 1.4) sten(gx, gy, x, y, d, v); continue; }
      const tat = sstep(.10, .40, V);
      for (let k = 0; k < 4; k++) {
        const px = x + (hash(gx * 5 + k, gy * 3) - .5) * 4.2, py = y + (hash(gx * 3, gy * 5 + k) - .5) * 4.2, f = brus(px * .11 + 9, py * .11), V2 = window.vassVid(px / U, py / U);
        if (hash(gx * 7 + k, gy * 3 + 8) > sstep(.12, .42, V2 + (f - .5) * .22) || strand(px, py) < .1) continue;
        const q = v * (.86 + .5 * f); lagg('vass' + (1 + Math.floor(hash(gx + k * 3, gy + 5) * 3)), px, py, .55 + .5 * hash(gx + k, gy * 3), vrid + k * 2, 0, q * .98, q * .94, q * 1.02, .75 + .5 * hash(gy + k, gx * 3));
      }
      if (tat < .75 && B.salt(x / U, y / U) < .3 && hash(gx + 13, gy * 5) < sstep(.05, .16, V) * .34) lagg(hash(gx, gy + 3) < .5 ? 'nackros1' : 'nackros2', x, y, .8 + .4 * hash(gx + 2, gy), vrid, 0, v, v, v);
      continue;
    }
    const land = -d, K = terrang(x, y);
    if (land < 3 && sten(gx, gy, x, y, d, v)) continue;
    // buskar vid stranden och i skogsbrynet, starr i vattenbrynet
    const k = hash(gx * 3 + 7, gy * 5 + 1);
    if (land > 1 && k > .93 - .16 * sstep(.05, .3, K[0]) * (1 - sstep(.55, .9, K[0])) - .08 * K[2] && K[1] < .3) lagg(k * 100 % 1 < .5 ? 'buske1' : 'buske2', x, y, .55 + .55 * hash(gx, gy + 4), vrid, .1, v, v, v);
    else if (land < 5.5 && k < .62 && K[1] < .35) lagg(hash(gx + 3, gy + 1) < .6 ? 'starr1' : 'starr2', x, y, .7 + .7 * hash(gx + 1, gy + 1), vrid, 0, v * 1.15, v * 1.15, v);
    else if (K[2] > .3 && k < .5) lagg('starr2', x, y, .8 + .8 * hash(gx + 1, gy + 1), vrid, 0, v, v, v);
    else if (k > .9 && K[1] > .3 && K[1] < .7) sten(gx, gy, x, y, d, v, true);
  }
  // de andra världarna: samma tanke, men vad som växer står i världens natur.js
  function iVarlden(gx, gy, x, y, d, v, vrid) {
    const X = window.Vaxter, m = X.miljoVid(x, y, hash(gx + 27, gy + 91)), k = hash(gx * 3 + 7, gy * 5 + 1), satt = ([sort, , s0, s1, t], px, py, w, q, r = v, djup = 0, platt = 1) => { if (A[sort]) lagg(sort, px, py, s0 + (s1 - s0) * q, w, djup, r * (t ? t[0] : 1) * X.ton[0], r * (t ? t[1] : 1) * X.ton[1], r * (t ? t[2] : 1) * X.ton[2], platt); };
    const iStrand = brus(x * .09 + 20, y * .09), langs = .10 + .62 * sstep(.5, .75, iStrand);
    const stenar = () => satt(X.val(m.sten, hash(gx + 9, gy), x, y), x, y, hash(gx, gy + 8) * 6.283, hash(gx + 2, gy + 9) ** 2, v * 1.1);
    if (d > .3) {
      const V = window.vassVid ? window.vassVid(x / U, y / U) : 0, salt = B.salt(x / U, y / U);
      if (V >= .06 && m.vass.length && salt < .6) for (let n = 0; n < 4; n++) {
        const px = x + (hash(gx * 5 + n, gy * 3) - .5) * 4.2, py = y + (hash(gx * 3, gy * 5 + n) - .5) * 4.2, f = brus(px * .11 + 9, py * .11), V2 = window.vassVid(px / U, py / U);
        if (hash(gx * 7 + n, gy * 3 + 8) > sstep(.12, .42, V2 + (f - .5) * .22) * (m.vasstat || 1) || strand(px, py) < .1) continue;
        satt(X.val(m.vass, hash(gx + n * 3, gy + 5), px, py), px, py, vrid + n * 2, hash(gx + n, gy * 3), v * (.86 + .4 * f), 0, .8 + .4 * hash(gy + n, gx * 3));
      }
      // det som flyter: i vassen, och i stora fält på lugnt och grunt vatten
      if (m.flyter.length && salt < .3 && d > .9) { const falt = m.falt ? sstep(.62 - .25 * m.falt, .74 - .25 * m.falt, brus(x * .05 + 40, y * .05)) * sstep(.02, .10, V) : 0; if (hash(gx + 13, gy * 5) < Math.max(sstep(.05, .16, V) * .3, falt * .6)) satt(X.val(m.flyter, hash(gx, gy + 3), x, y), x, y, vrid, hash(gx + 2, gy)); }
      if (V < .06 && d < 1.4 && m.sten.length && hash(gx * 3 + 9, gy * 7) < langs * m.stentat) stenar();
      return;
    }
    if (X.kratern(x, y)) return; const land = -d, K = terrang(x, y), skog = sstep(.12, .45, K[0]);
    if (land < 3 && m.sten.length && hash(gx * 3 + 9, gy * 7) < langs * m.stentat) { stenar(); return; }
    if (K[1] > .3) { if (K[1] < .7 && k > .9 && m.sten.length) { stenar(); return; } if (k > .5 * (1 - sstep(.35, .6, K[1]))) return; }
    // låga växter: i strandkanten, i myren, i skogen och på öppen mark. Talen är hur vanliga de är på varje ruta
    if (X.iFallet(x, y)) return;
    let q = hash(gy * 7 + 3, gx * 3 + 11) / (1 - .85 * X.oknen(K) * sstep(3, 9, land)); const L = land < 5.5 ? m.kant : K[2] > .3 && m.mjuk ? m.mjuk : hash(gx + 51, gy + 7) < skog ? m.golv : m.oppet;
    for (const s of L) if ((q -= s[1] * (A[s[0]] ? 1.6 : 0)) < 0) { satt(s, x, y, vrid, hash(gx, gy + 4), v * 1.05, .1); return; }
  }
  function sten(gx, gy, x, y, d, v, alltid) {        // stenar ligger i samlingar längs stränderna, delvis i vattnet
    if (!alltid && hash(gx * 3 + 9, gy * 7) > .10 + .62 * sstep(.5, .75, brus(x * .09 + 20, y * .09))) return false;
    const s = hash(gx + 9, gy); lagg(s < .4 ? 'sten1' : s < .7 ? 'sten2' : 'sten3', x, y, .55 + .95 * hash(gx + 2, gy + 9) ** 2, hash(gx, gy + 8) * 6.283, 0, v * 1.12, v * 1.12, v * 1.14); return true;
  }
  if (!saker.length) return { n: 0, sn: 0 };
  // höga träd först: då behöver grafikkortet inte räkna det som ändå är skymt under dem
  for (const s of saker) { const a = A[s.sort]; s.a = a; s.H = a[4] * s.sk; } saker.sort((p, q) => q.H - p.H);
  const pf = [], idx = [], f32 = [], farg = [], ring = Array.from({ length: 8 }, (_, k) => { const v = (k + .5) * Math.PI / 4, m = 1 / Math.cos(Math.PI / 8); return [klamp(Math.cos(v) * m, -1, 1), klamp(Math.sin(v) * m, -1, 1)]; });
  let nv = 0; const sf = [], sidx = []; let sn = 0;
  for (const s of saker) {
    const [u0, v0, m, sida, , kron, sb, sh] = s.a, r = sida / 2 * s.sk / U, c = Math.cos(s.vrid), q = Math.sin(s.vrid), H = s.H, f = formAv(s.sort);
    const horn = (x, y, h) => { const yp = y * s.platt; f32.push(s.x + (c * x - q * yp) * r, s.y + (q * x + c * yp) * r, h, H, u0 + (x * .5 + .5) * m, v0 + (y * .5 + .5) * m, c, q); farg.push(klamp(s.r / 1.6, 0, 1) * 255, klamp(s.g / 1.6, 0, 1) * 255, klamp(s.b / 1.6, 0, 1) * 255, s.djup * 255); return nv++; };
    if (!f) {                                      // låga saker är platta
      const h = Math.min(H, 2) * .5, a = horn(-1, -1, h); horn(1, -1, h); horn(1, 1, h); horn(-1, 1, h); idx.push(a, a + 1, a + 2, a, a + 2, a + 3);
    } else {
      const topp = horn(0, 0, H * .97), kon = f[0] < .2, inre = kon ? 0 : nv; if (!kon) for (const [x, y] of ring) horn(x * .52, y * .52, H * f[1]);
      const yttre = nv; for (const [x, y] of ring) horn(x, y, H * f[0]);
      for (let k = 0; k < 8; k++) { const n = (k + 1) % 8; if (kon) idx.push(topp, yttre + k, yttre + n); else idx.push(topp, inre + k, inre + n, inre + k, yttre + k, yttre + n, inre + k, yttre + n, inre + n); }
    }
    if (sh && H > .3) {                            // skuggan och mörkret under kronan
      const b = sb / 2 * s.sk / U, h = sh * s.sk, o = sn; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { sf.push(s.x, s.y, y * h, x * b, u0 + (x * .5 + .5) * m, v0 + (1 - y) * m, 0); sn++; } sidx.push(o, o + 1, o + 2, o, o + 2, o + 3);
      const R = (kron * s.sk * 1.25 + .3) / U, p = sn, mork = 1 + (H > 4 ? .85 : .5) * (f && f[2] || 1); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { sf.push(s.x + x * R, s.y + y * R, H * .6, 0, x, y, mork); sn++; } sidx.push(p, p + 1, p + 2, p, p + 2, p + 3);
    }
  }
  const buf = (typ, d) => { const b = gl.createBuffer(); gl.bindBuffer(typ, b); gl.bufferData(typ, d, gl.STATIC_DRAW); return b; }, AB = gl.ARRAY_BUFFER, EB = gl.ELEMENT_ARRAY_BUFFER;
  return { n: idx.length, v: buf(AB, new Float32Array(f32)), f: buf(AB, new Uint8Array(farg)), i: buf(EB, new Uint16Array(idx)), sn: sidx.length, sv: sn ? buf(AB, new Float32Array(sf)) : null, si: sn ? buf(EB, new Uint16Array(sidx)) : null };
}
// de bitar som syns i rutan (världsenheter). De runt om byggs i förväg, en per bild, så att båten aldrig hackar när den kommer dit
function synliga(x0, y0, x1, y1) {
  const ut = [], W = window.__bat.varld, i = v => Math.floor(v / BIT); let forv = 1;
  const b0 = i(x0), b1 = i(x1), c0 = i(y0), c1 = i(y1), F = BIT * .6, f0 = i(x0 - F), f1 = i(x1 + F), g0 = i(y0 - F), g1 = i(y1 + F);
  for (let by = g0; by <= g1; by++) for (let bx = f0; bx <= f1; bx++) {
    if (bx < 0 || by < 0 || bx * BIT > W[0] || by * BIT > W[1]) continue;
    const k = by * 1000 + bx, syns = bx >= b0 && bx <= b1 && by >= c0 && by <= c1; let q = bitar.get(k);
    if (!q && (syns || forv-- > 0)) { q = bygg(bx, by); q.x = bx * BIT; q.y = by * BIT; bitar.set(k, q); }
    if (syns && q.n) ut.push(q);
  }
  return ut;
}

// ---------------- grafikkortet ----------------
function program(V, F, attr) {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, v = sh(gl.VERTEX_SHADER, V), f = sh(gl.FRAGMENT_SHADER, F), pr = gl.createProgram();
  gl.attachShader(pr, v); gl.attachShader(pr, f); attr.forEach((a, i) => gl.bindAttribLocation(pr, i, a)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.error(gl.getShaderInfoLog(v), gl.getShaderInfoLog(f), gl.getProgramInfoLog(pr)); return null; }
  const u = {}; for (let i = 0, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(pr, i).name; u[a] = gl.getUniformLocation(pr, a); }
  return { pr, u };
}
// texturenheter: 7 mark, 8 form, 9 ljuskartan, 10 färg, 11-12 ljus, 13 täckning (0-5 används av bat.js, 6 är ledig)
const ENHET = { 'karta-mark': 7, 'karta-form': 8, ljuskarta: 9, farg: 10, ljusA: 11, ljusB: 12, tack: 13 };
function textur(enhet, im, upprepa) {
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + enhet); gl.bindTexture(gl.TEXTURE_2D, t);
  if (im) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); }
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
  const v = upprepa ? gl.REPEAT : gl.CLAMP_TO_EDGE; for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, im ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, v], [gl.TEXTURE_WRAP_T, v]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
  return t;
}
// Täckningen ligger i en egen fil, för webp med genomskinlighet blir fel på vissa telefoner. Grafikkortet slår ihop filerna: färg + täckning, solen från
// fyra håll i en bild, och rakt över + himlen + höjden i en.
// OBS: ett attribut och en uniform får aldrig ha samma namn, inte ens i var sin shader. Chrome bryr sig inte, men webbvyn i Android-appen säger nej. Här hette båda a, och därför saknade
// kartan alla träd i appen, och bilderna lades in på nytt i varje bild: 14 bilder i sekunden i stället för 60 (2027-01-02). Testerna säger till (test/utan-slump.js)
function slaIhop() {
  const V = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}', las = [textur(10, BILD['karta-farg']), textur(11, BILD['karta-ljus1']), textur(12, BILD['karta-ljus2']), textur(13, BILD['karta-tack'])], S = BILD['karta-farg'].naturalWidth;
  const p = program(V, HUVUD + 'varying vec2 v;uniform sampler2D uF,uA,uB,uT;uniform float n;void main(){vec4 F=texture2D(uF,v),A=texture2D(uA,v),B=texture2D(uB,v),T=texture2D(uT,v);gl_FragColor=n<.5?vec4(F.rgb,T.r):n<1.5?vec4(A.rgb,B.r):vec4(B.gb,T.g,1.);}', ['a']), ut = [], fb = gl.createFramebuffer(); if (!p) { las.forEach(t => gl.deleteTexture(t)); gl.deleteFramebuffer(fb); return null; }
  gl.useProgram(p.pr); [10, 11, 12, 13].forEach((e, i) => gl.uniform1i(p.u['u' + 'FABT'[i]], e)); gl.bindBuffer(gl.ARRAY_BUFFER, helt); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.viewport(0, 0, S, S); gl.disable(gl.BLEND);
  for (let n = 0; n < 3; n++) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.uniform1f(p.u.n, n); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.generateMipmap(gl.TEXTURE_2D); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    ut.push(t);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteProgram(p.pr); for (const t of las.slice(0, 3)) gl.deleteTexture(t);
  ut.forEach((t, i) => { gl.activeTexture(gl.TEXTURE10 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
  gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D, las[3]); return ut;
}
// startar om allt på grafikkortet (första gången, och när telefonen har kastat ut grafikminnet)
function starta(nyGl) {
  gl = nyGl; bitar = new Map(); yta = null; atlas = null; gavUpp = false; P = null; hamta();
  helt = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, helt); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const mm = gl.getExtension('EXT_blend_minmax'); MAXI = mm ? mm.MAX_EXT : 0;
  P = { skugg: program(SKUGG_V, SKUGG_F, ['aP', 'aQ']), moln: program(MOLN_V, MOLN_F, ['a']), vaxt: program(VAXT_V, VAXT_F, ['aP', 'aUv', 'aR', 'aT']) };
  for (const n of ['karta-mark', 'karta-form']) { const e = ENHET[n]; textur(e, null, true); if (!laddad(n)) BILD[n].addEventListener('load', () => { if (gl === nyGl && !gl.isContextLost()) textur(e, BILD[n], true); }, { once: true }); else textur(e, BILD[n], true); }
  textur(9, null);
}
const laddad = n => BILD[n].complete && BILD[n].naturalWidth;

// ---------- solen ----------
// På dagen lyser solen, på natten månen. Skuggorna är längre morgon och kväll, men aldrig så långa att kartan blir svår att läsa
const LJ = { sol: [-.63, -.78], skd: [0, 0], solF: [1, 1, 1], himF: [1, 1, 1], hog: .3, styrka: 1 };
function solen() {
  const N = window.DYGN, dag = N ? N.solljus : 1, man = N ? N.manljus : 0, r = N ? N.skymning * (1 - N.morker) : 0, d = N ? (dag >= man ? N.sol : N.mane) : [-.42, .74, -.52], l = Math.hypot(d[0], d[2]) || 1, st = Math.max(dag, man * .75);
  LJ.sol[0] = d[0] / l; LJ.sol[1] = d[2] / l; const lang = klamp(l / Math.max(d[1], .05), .35, 1.75); LJ.skd[0] = -LJ.sol[0] * lang / U; LJ.skd[1] = -LJ.sol[1] * lang / U;
  LJ.hog = klamp((d[1] - .45) * .9, 0, .4); LJ.styrka = st;
  // solens och himlens ljus. Nattens mörker läggs på sist (slut), så att allt går att se
  const s = 1.75 * st, h = .60 + .72 * (1 - st);
  LJ.solF[0] = s * (1.06 + .10 * r); LJ.solF[1] = s * (1 - .06 * r); LJ.solF[2] = s * (.86 - .18 * r); LJ.himF[0] = h * .80; LJ.himF[1] = h * .93; LJ.himF[2] = h * 1.10;
}
function satt(p, v) {                              // det som marken, vattnet och träden har gemensamt
  gl.uniform1i(p.uSk, 9); gl.uniform4fv(p.uSkM, yta.M); gl.uniform2fv(p.uSkd, LJ.skd); gl.uniform2fv(p.uSolR, LJ.sol); gl.uniform3fv(p.uSolF, LJ.solF); gl.uniform3fv(p.uHimF, LJ.himF);
}
let syns = []; const KVAR = 50;
function ljus(v) {
  solen(); if (!TERR && window.__bat.terrBild) lasTerrang(window.__bat.terrBild); if (!atlas && !gavUpp && laddade() && window.Vaxter.redo) gavUpp = !(atlas = slaIhop()) && !gl.isContextLost();
  // ljuskartan täcker skärmen, och lite till åt det håll skuggorna faller, för träden läser den där deras solstråle når marken. Den ritas inte om i varje bild: träden står still och solen och
  // molnen rör sig mycket långsamt, så den får ligga kvar på marken tills båten har åkt KVAR enheter (eller en femtedels sekund har gått). Runt om finns så mycket extra
  const hx = v.w / 2 / v.s, hy = v.h / 2 / v.s, mx = v.cam[0] + (v.w / 2 - v.ctr[0]) / v.s, my = v.cam[1] - (v.h / 2 - v.ctr[1]) / v.s, sx = LJ.skd[0] * LMAX, sy = LJ.skd[1] * LMAX, ax = hx + Math.abs(sx) / 2 + 40 + KVAR, ay = hy + Math.abs(sy) / 2 + 40 + KVAR, jamn = (c, a, n) => Math.round(c * n / 2 / a) * 2 * a / n;
  const w = Math.min(1024, Math.round(v.w * .5 * Math.min(ax / hx, 1.7))), h = Math.min(1536, Math.round(v.h * .5 * Math.min(ay / hy, 1.7)));
  const M = 260; syns = atlas && TERR && window.Vaxter && ATLAS ? synliga(Math.min(mx - hx, mx - hx - sx) - M, Math.min(my - hy, my - hy - sy) - M, Math.max(mx + hx, mx + hx - sx) + M, Math.max(my + hy, my + hy - sy) + M) : [];
  const q = yta && yta.vid; if (q && q.n === syns.length && q.s === v.s && q.w === v.w && q.h === v.h && v.t >= q.t && v.t - q.t < .2 && Math.abs(LJ.skd[0] - q.a) + Math.abs(LJ.skd[1] - q.b) < .6 && Math.abs(LJ.styrka - q.c) < .01 && Math.abs(q.x - v.cam[0]) < KVAR && Math.abs(q.y - v.cam[1]) < KVAR) { yta.M[0] = q.cx - v.cam[0]; yta.M[1] = q.cy - v.cam[1]; return; }
  // mitten flyttas en hel bildpunkt i taget, annars darrar skuggornas kanter när båten åker
  const cx = jamn(mx + sx / 2, ax, yta && Math.abs(yta.w - w) <= 24 ? yta.w : w), cy = jamn(my + sy / 2, ay, yta && Math.abs(yta.h - h) <= 24 ? yta.h : h);
  if (!yta || Math.abs(yta.w - w) > 24 || Math.abs(yta.h - h) > 24) {
    if (yta) { gl.deleteFramebuffer(yta.fb); gl.deleteTexture(yta.t); }
    const t = gl.createTexture(), fb = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); yta = { fb, t, w, h };
  }
  yta.M = [cx - v.cam[0], cy - v.cam[1], .5 / ax, .5 / ay];      // räknas från kameran, så att talen blir små
  yta.vid = { n: syns.length, s: v.s, w: v.w, h: v.h, t: v.t, x: v.cam[0], y: v.cam[1], cx, cy, a: LJ.skd[0], b: LJ.skd[1], c: LJ.styrka };
  gl.bindFramebuffer(gl.FRAMEBUFFER, yta.fb); gl.viewport(0, 0, yta.w, yta.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enableVertexAttribArray(0);
  if (P.moln && laddad('karta-form') && LJ.styrka > .1) {
    const p = P.moln, q = 1 / 15000, x = (cx - ax) * q, y = (cy - ay) * q, tx = v.t * .0011, ty = v.t * .0006; gl.useProgram(p.pr); gl.uniform1i(p.u.uForm, 8); gl.uniform4f(p.u.uM, (x + tx) % 1, (y + ty) % 1, (x * 2.3 - tx * .6) % 1, (y * 2.3 - ty * .6) % 1); gl.uniform3f(p.u.uV, 2 * ax * q, 2 * ay * q, .30 * LJ.styrka);
    gl.bindBuffer(gl.ARRAY_BUFFER, helt); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  if (P.skugg && syns.length) {
    const p = P.skugg; gl.useProgram(p.pr); gl.uniform1i(p.u.uTack, 13); gl.uniform2fv(p.u.uSkd, LJ.skd); gl.uniform2f(p.u.uTvar, -LJ.sol[1], LJ.sol[0]); gl.uniform4fv(p.u.uSkM, yta.M); gl.uniform1f(p.u.uStyrka, Math.min(1, LJ.styrka * 1.1));
    gl.enable(gl.BLEND); if (MAXI) gl.blendEquation(MAXI); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); gl.enableVertexAttribArray(1);
    for (const q of syns) if (q.sn) {
      gl.uniform2f(p.u.uOrg, q.x - v.cam[0] - yta.M[0], q.y - v.cam[1] - yta.M[1]); gl.bindBuffer(gl.ARRAY_BUFFER, q.sv); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.si); gl.drawElements(gl.TRIANGLES, q.sn, gl.UNSIGNED_SHORT, 0);
    }
    gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); gl.disableVertexAttribArray(1);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}
function rita(v, utanDjup) {
  const p = P.vaxt; if (!p || !syns.length) return;
  gl.useProgram(p.pr); satt(p.u, v); gl.uniform1i(p.u.uFarg, 10); gl.uniform1i(p.u.uLjusA, 11); gl.uniform1i(p.u.uLjusB, 12);
  gl.uniform2f(p.u.uRes, v.w, v.h); gl.uniform2fv(p.u.uCtr, v.ctr); gl.uniform1f(p.u.uS, v.s); gl.uniform1f(p.u.uT, v.t % 1000); gl.uniform1f(p.u.uHog, LJ.hog); gl.uniform1f(p.u.uNatt, v.natt); gl.uniform3fv(p.u.uTon, v.ton); gl.uniform3fv(p.u.uLyft, v.lyft); gl.uniform2f(p.u.uBat, v.bat[0] - v.cam[0], v.bat[1] - v.cam[1]);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (!utanDjup) gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
  for (const q of syns) {
    gl.uniform2f(p.u.uOrg, q.x - v.cam[0], q.y - v.cam[1]);
    gl.bindBuffer(gl.ARRAY_BUFFER, q.v); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 32, 16); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
    gl.bindBuffer(gl.ARRAY_BUFFER, q.f); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.i); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, 0);
  }
  for (let i = 1; i < 4; i++) gl.disableVertexAttribArray(i); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
}
window.KartNatur = { glom() { if (yta) yta.vid = null; }, LJUSKOD, LJ, starta, ljus, rita, satt, get klar() { return !!atlas && !!TERR; }, get bilder() { return Object.values(BILD); }, get antal() { return syns.reduce((s, q) => s + q.n / 3, 0); } };
})();
