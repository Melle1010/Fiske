// ================= BÅTEN I 3D (vyn där man ändrar båtens utseende, se batstil.js) =================
// Bygger spelarens båt som man kan titta på från alla håll. Ovansidan kommer från samma ritning som resten av spelet
// (img/batstil/, se batdesign/verktyg/rita_ytor.py), och skrovet, relingen, motorn och årorna byggs här av båtens kontur.
// Mått i meter: x = framåt, y = upp (0 = vattenytan), z = åt höger.
// Båtarna i de andra världarna beskrivs i varldar/<värld>/batar.js (bygg: samma fält som i SORT här nere, och delar(D) som bygger allt som sticker upp:
// tak, master, ratt ... med verktygen i varldar/batdelar.js). Deras ytor ligger i världens egen mapp, och filen med verktygen hämtas bara där.
import * as THREE from './tre.js';

const lerp = (a, b, k) => a + (b - a) * k, klamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const YTOR = 'img/batstil/';
// Färgerna skrivs som de ska synas, men ljuset räknas ut på linjära värden. three.js kan göra om dem själv (ColorManagement), men det är avstängt
// i hela spelet för 3D-vyns skull (pov3d.js), så här görs det för hand: linj(0xff8800) i stället för 0xff8800.
const linj = hex => { const n = typeof hex === 'string' ? parseInt(hex.slice(1), 16) : hex, k = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return new THREE.Color().setRGB(k(n >> 16 & 255), k(n >> 8 & 255), k(n & 255)); };

// Hur varje båt ser ut från sidan. list = relingens profil: [cm in från kanten, höjd i cm].
const TRALIST = [[7.6, 55], [7.3, 59.5], [5.8, 62.2], [3.5, 63], [1.2, 62.2], [-.6, 59.8], [-.9, 56.5], [-.3, 53.5], [1.2, 52.4]];
const PLASTLIST = [[2.7, 60.5], [2.4, 61.4], [1.2, 61.8], [-.5, 60.6], [-1, 57.6], [-.5, 54.6], [1, 53.6]];
const PLATLIST = [[5.4, 58], [5, 61.4], [2.6, 63], [.4, 61.8], [-.6, 59], [-.3, 56], [1, 55]];
const SORT = {
  traeka: { virke: 'tra', list: TRALIST, klink: 5, lack: { rough: .42, coat: .55 }, listFarg: 0xffffff, listTex: 'list' },
  lyx: { virke: 'mahogny', list: TRALIST, klink: 5, lack: { rough: .3, coat: 1 }, listFarg: 0xffffff, listTex: 'list', motor: { l: 66, b: 44, x: -202, h: 56, kapa: 0xd9dde2, metall: .25 } },
  plast: { farg: 0xf0f0ec, list: PLASTLIST, lack: { rough: .32, coat: .9 }, listFarg: 0x3a3e45, listMatt: 1, motor: { l: 50, b: 34, x: -202, h: 42, kapa: 0x17191d, metall: 0 } },
  snabb: { farg: 0xd01f26, list: PLASTLIST, lack: { rough: .28, coat: 1 }, listFarg: 0x2c3036, listMatt: 1, motor: { l: 68, b: 46, x: -204, h: 58, kapa: 0x17191d, metall: 0 } },
  alu: { farg: 0xb4b9be, metall: .85, list: PLATLIST, lack: { rough: .46, coat: 0 }, listFarg: 0xc3c8cd, listMetall: .9, bucklor: 3, motor: { l: 68, b: 46, x: -204, h: 58, kapa: 0x565c65, metall: 0 } },
  fiskebat: { farg: 0x3d7d58, metall: 0, list: PLATLIST, lack: { rough: .5, coat: .25 }, listFarg: 0x4b8a66, listMalad: 1, bucklor: 3, motor: { l: 68, b: 46, x: -204, h: 58, kapa: 0xe9e9e4, metall: 0 } },
};

const sorten = id => SORT[id] || (window.UTRUSTNING.hitta('bat', id) || {}).bygg;
const mappen = id => SORT[id] ? YTOR : window.VARLD.bild('bat/');

// ---------- bilder ----------
const laddare = new THREE.TextureLoader(), texturer = {};
const tex = (namn, srgb, vantar, mapp = YTOR) => texturer[namn] || (texturer[namn] = (() => {
  let klar; vantar.push(new Promise(r => klar = r));
  const t = laddare.load(mapp + namn + '.webp', klar, undefined, klar);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8; return t;
})());
const formP = {};
const formen = id => { const m = mappen(id); return (formP[m] || (formP[m] = fetch(m + 'form.json').then(r => r.json()).catch(e => { delete formP[m]; throw e; }))).then(f => f[id]); };
async function hojdkarta(namn) {
  const im = await new Promise((ok, fel) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fel; i.src = mappen(namn) + namn + '-hojd.png'; });
  const c = document.createElement('canvas'), w = c.width = im.naturalWidth, h = c.height = im.naturalHeight, x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, w, h).data, A = new Float32Array(w * h), H = new Float32Array(w * h);
  for (let k = 0; k < A.length; k++) A[k] = (d[k * 4] * 256 + d[k * 4 + 1]) / 100 - 50;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {     // lite utjämnad, så att kanterna inte blir sågtandade
    const k = j * w + i; H[k] = A[k]; if (A[k] < 0) continue;
    let s = 0, n = 0;
    for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const v = A[k + q * w + p]; if (v >= 0) { s += v; n++; } }
    H[k] = s / n;
  }
  return { w, h, H };
}

// ---------- spelarens färg ----------
// Färgen ligger i två lager: den gamla och den nya. När man väljer en ny färg dras gränsen mellan dem från fören till aktern.
const FARG = {
  gammal: { value: null }, ny: { value: null }, svep: { value: 1 },       // skrovets färg och mönster (bilder)
  ger: { value: new THREE.Vector4(1, 1, 1, 0) }, ner: { value: new THREE.Vector4(1, 1, 1, 0) },   // färgen inuti båten, a = 1: målad, 0: som den var
  gyta: { value: new THREE.Vector4() }, nyta: { value: new THREE.Vector4() },     // [metall, matthet, pärlemor/norrsken, 0]
};
const FRAN = 2.35, LANGD = 4.7;             // fören och hela sträckan i meter
const SVEP = `uniform float uSvep;float svepet(float x){return smoothstep(-.012,.012,uSvep*1.12-(${FRAN.toFixed(2)}-x)/${LANGD.toFixed(2)}-.04);}
float frontljus(float x){float d=uSvep*1.12-(${FRAN.toFixed(2)}-x)/${LANGD.toFixed(2)}-.04;return uSvep<1.?exp(-d*d*900.):0.;}`;
// pärlemor (1), norrsken (2), morfoblå (3) och svart pärla (4): färgen ändras med vinkeln man tittar från
const SKIMMER = `vec3 skimra(vec3 bas,float typ,float nv,vec3 p){
  if(typ<.5)return bas;float k=nv*.9+p.x*.16+p.y*.35;
  if(typ<1.5)return mix(bas,.5+.5*cos(6.2832*(vec3(.0,.33,.67)+k*1.15)),.34);
  if(typ>3.5)return bas*.7+(.5+.5*cos(6.2832*(vec3(.12,.36,.62)+k*1.1)))*vec3(.10,.115,.13)*(.35+.65*(1.-nv));
  if(typ>2.5){float g=.5+.5*sin(k*6.4+1.2);return bas*mix(.3,1.15,g)+vec3(.02,.3,.5)*g*g*g;}
  vec3 a=vec3(.02,.09,.16),b=vec3(.06,.85,.52),c=vec3(.42,.16,.86);float s=.5+.5*sin(k*7.5),t=.5+.5*sin(k*5.1+1.7);return a+b*s*s*.85+c*t*t*.7;}`;
function malbar(mat, delen) {               // delen: 'skrov' (bilden med mönster) eller 'inne' (målas där ytan säger det)
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uGammal: FARG.gammal, uNy: FARG.ny, uSvep: FARG.svep, uGer: FARG.ger, uNer: FARG.ner, uGyta: FARG.gyta, uNyta: FARG.nyta, uYta: { value: mat.userData.yta || null } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLage;varying vec2 vBild;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLage=position;vBild=uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vLage;varying vec2 vBild;uniform sampler2D uGammal,uNy,uYta;uniform vec4 uGer,uNer,uGyta,uNyta;float fMetall,fMatt,fMalad;${SVEP}${SKIMMER}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      { float sv=svepet(vLage.x);vec4 yt=mix(uGyta,uNyta,step(.5,sv));float nv=abs(dot(normalize(vNormal),normalize(vViewPosition)));
      ${delen === 'skrov' ? `vec4 fg=texture2D(uGammal,vBild),fn=texture2D(uNy,vBild);vec4 f=mix(fg,fn,sv);vec3 fc=f.rgb/max(f.a,.004);float dold=f.a;`
        : delen === 'list' ? `vec4 f=mix(uGer,uNer,sv);vec3 fc=f.rgb;float dold=f.a;`
        : `vec3 y=texture2D(uYta,vBild).rgb;vec4 f=mix(uGer,uNer,sv);float dold=f.a*smoothstep(.15,.7,y.b);vec3 fc=f.rgb*mix(1.,y.b,.8);`}
      fc=skimra(fc,yt.z,nv,vLage);
      diffuseColor.rgb=mix(diffuseColor.rgb,fc${delen === 'skrov' ? '*mix(1.,clamp(diffuseColor.g/max(uGrund,.02),.6,1.25),uAdring)' : ''},dold);
      diffuseColor.rgb+=vec3(1.,.97,.9)*frontljus(vLage.x)*.5${delen === 'inne' ? '*smoothstep(.15,.7,y.b)' : ''};
      fMalad=dold;fMetall=yt.x;fMatt=yt.y; }`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=roughness;${delen === 'inne' ? 'roughnessFactor*=texture2D(uYta,vBild).g;' : ''}roughnessFactor=mix(roughnessFactor,fMatt,fMalad);`)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mix(metalness,fMetall,fMalad);')
      .replace('#include <aomap_fragment>', delen === 'inne' ? `float ao=texture2D(uYta,vBild).r;reflectedLight.indirectDiffuse*=ao;reflectedLight.directDiffuse*=mix(1.,ao,.35);reflectedLight.indirectSpecular*=ao*ao;reflectedLight.directSpecular*=ao;` : '');
    if (delen === 'skrov') { s.uniforms.uGrund = { value: mat.userData.grund || 1 }; s.uniforms.uAdring = { value: mat.userData.adring || 0 }; s.fragmentShader = s.fragmentShader.replace('uniform sampler2D uGammal', 'uniform float uGrund,uAdring;uniform sampler2D uGammal'); }
  };
  mat.customProgramCacheKey = () => 'mal-' + delen;
  return mat;
}

// ---------- delar ----------
const nat = (pos, uv, idx) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
};
// normaler som är lika på båda sidor om en skarv (första och sista kolumnen är samma punkter)
function sySkarv(g, rader, kol) {
  const N = g.attributes.normal.array;
  for (let r = 0; r < rader; r++) { const a = r * kol * 3, b = (r * kol + kol - 1) * 3; for (let c = 0; c < 3; c++) N[a + c] = N[b + c] = N[a + c] + N[b + c]; const l = Math.hypot(N[a], N[a + 1], N[a + 2]) || 1; for (let c = 0; c < 3; c++) N[a + c] = N[b + c] = N[a + c] / l; }
}
// relingen: profilen dras runt hela kanten. Fören lyfts lite, som på en riktig båt.
const sprang = x => .055 * sstep(20, 215, x) ** 1.4;
// konturen med riktningen utåt i varje punkt. lyft = hur mycket högre relingen är där än 63 cm: i Norden sprang(), i de andra världarna står höjden i form.json
function konturen(K) {
  const n = K.length, cx = K[0][2] === undefined ? 0 : K.reduce((s, p) => s + p[0], 0) / n, cz = K[0][2] === undefined ? 0 : K.reduce((s, p) => s + p[1], 0) / n;
  return Object.assign(K.map(([x, z, h], i) => {
    const a = K[(i + n - 2) % n], b = K[(i + 2) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { x, z, h, lyft: h === undefined ? sprang(x) : (h - 63) / 100, nx: -(b[1] - a[1]) / l, nz: (b[0] - a[0]) / l };
  }).map(p => { if (p.nx * (p.x - cx) + p.nz * (p.z - cz) < 0) { p.nx = -p.nx; p.nz = -p.nz; } return p; }), { cx, cz });
}
function reling(K, profil) {
  const pos = [], uv = [], idx = [], n = K.length, kol = n + 1; let l = 0;
  profil.forEach(([inn, h], r) => {
    let m = 0; if (r) l += Math.hypot(inn - profil[r - 1][0], h - profil[r - 1][1]);
    for (let i = 0; i <= n; i++) {
      const p = K[i % n], q = K[(i + 1) % n];
      pos.push((p.x - p.nx * inn) / 100, h / 100 - .1 + p.lyft, (p.z - p.nz * inn) / 100); uv.push(m / 340, l / 40); m += Math.hypot(q.x - p.x, q.z - p.z);
    }
  });
  for (let r = 0; r < profil.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * kol + i, b = a + kol; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = nat(pos, uv, idx); sySkarv(g, profil.length, kol); return g;
}
// skrovets utsida: smalnar av neråt, fören lutar bakåt. Klinkbyggda båtar får bordläggning (plankor som ligger omlott).
const DJUP = 24;                            // cm under vattnet
// form = hur mycket skrovet smalnar av neråt: [rakt, krökt] på sidorna (smal), i aktern (bak) och i fören (fram)
const FORM = { smal: [.045, .30], bak: [.035, .05], fram: [.05, .17] };
function skrovPunkt(p, h, extra = 0, form = FORM, K = { cx: 0, cz: 0 }) {        // p = punkt på konturen, h = cm (samma mått som höjdkartan)
  const t = klamp((56 - h) / (56 + DJUP - 10), 0, 1.2), smal = form.smal[0] * t + form.smal[1] * t ** 2.6, k = p.x < K.cx ? form.bak : form.fram, bak = k[0] * t + k[1] * t * t;
  return [K.cx + (p.x - K.cx - p.nx * 1) * (1 - bak) + p.nx * extra, h, K.cz + (p.z - K.cz - p.nz * 1) * (1 - smal) + p.nz * extra];
}
// fler sorters sidor, till de andra världarna: [höjd, hur långt ytan buktar ut]
const rader = (steg, f) => { const l = []; for (let h = 56; h > -DJUP; h -= steg) l.push([h, f(h)]); return l; };
const SIDOR = {
  slat: rader(4, () => 0),
  bord: [0, 1, 2, 3, 4].flatMap(b => { const o = 56 - b * 16; return [[o, 0], [o - 14.8, 0], [o - 15.3, -.55], [o - 15.8, -.55]]; }).concat([[-24, 0]]),      // plankor kant i kant, med en fog mellan
  vass: rader(1.5, h => 3.2 * Math.sqrt(Math.abs(Math.sin((56 - h) / 13 * Math.PI)))),      // buntar av vass eller bambu, den ena under den andra
  tub: rader(2, h => 13 * Math.sqrt(Math.max(0, 1 - ((h - 40) / 23) ** 2))),       // uppblåst tub
};
function skrov(K, sort) {
  const n = K.length, kol = n + 1, pos = [], uv = [], idx = [], rader = [], form = { ...FORM, ...sort.form };
  if (sort.sida) rader.push(...SIDOR[sort.sida]);
  else if (sort.klink) {                         // varje bord: nederkanten sticker ut, sedan ett hack in till nästa
    const H = 80 / 6.4;
    for (let b = 0; b < 7; b++) { const o = 56 - b * H, u = o - H; rader.push([o, .1], [o - H * .5, .95], [u + .35, 1.75], [u, 1.55], [u - .02, .15]); }
  } else if (sort.bucklor) {                // pressade åsar i plåten
    for (let h = 57; h > -DJUP; h -= 1.6) { let e = 0; for (const c of [44, 34, 24]) e += 1.15 * Math.exp(-(((h - c) / 1.7) ** 2)); rader.push([h, e]); }
  } else {                                  // slätt skrov med en fals vid vattenlinjen
    for (let h = 56; h > -DJUP; h -= 2) rader.push([h, .9 * sstep(20, 17.5, h) + .5 * sstep(47, 45.5, h) * sstep(41, 42.5, h)]);
  }
  for (const [h, e] of rader) for (let i = 0; i <= n; i++) {
    const p = K[i % n], [x, y, z] = skrovPunkt(p, h, e, form, K);
    pos.push(x / 100, y / 100 - .1 + p.lyft * klamp((h - 5) / 50, 0, 1), z / 100);
    uv.push(klamp((p.x + 205) / 425, 0, 1), klamp((h - 5) / 52, 0, 1));
  }
  for (let r = 0; r < rader.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * kol + i, b = a + kol; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = nat(pos, uv, idx); sySkarv(g, rader.length, kol);
  // virkets bild ska följa bordläggningen: egen uv
  const u1 = new Float32Array(uv.length); rader.forEach(([h], r) => { const bord = sort.sida && sort.sida !== 'bord' ? 0 : Math.floor((56 - h + .1) / (80 / 6.4)); for (let i = 0; i <= n; i++) { const k = (r * kol + i) * 2; u1[k] = pos[(r * kol + i) * 3] / 3.4 + bord * .37; u1[k + 1] = (56 - h) / 84 + bord * .11; } });
  g.setAttribute('uv1', new THREE.BufferAttribute(u1, 2));
  return g;
}
// ovansidan och insidan av höjdkartan (utan den yttersta kanten, där relingen ligger)
function insida(hk, form, kant) {
  const { w, h, H } = hk, nr = new Int32Array(w * h).fill(-1), pos = [], uv = [], idx = [];
  const inne = new Uint8Array(w * h);
  for (let i = 0; i < w; i++) { for (let j = 0; j < h; j++) inne[j * w + i] = H[j * w + i] >= 0 ? 1 : 0; }
  let ram = inne; for (let k = 0; k < kant; k++) { const ny = new Uint8Array(w * h); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const q = j * w + i; ny[q] = ram[q] && ram[q - 1] && ram[q + 1] && ram[q - w] && ram[q + w] ? 1 : 0; } ram = ny; }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i; if (!ram[k]) continue;
    nr[k] = pos.length / 3; const x = i + .5 + form.x0;
    pos.push(x / 100, H[k] / 100 - .1 + (form.kontur[0].length > 2 ? 0 : sprang(x)) * klamp((H[k] - 20) / 38, 0, 1), (j + .5 - h / 2) / 100); uv.push((i + .5) / w, 1 - (j + .5) / h);
  }
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
    const a = nr[j * w + i], b = nr[j * w + i + 1], c = nr[(j + 1) * w + i], d = nr[(j + 1) * w + i + 1];
    if (a >= 0 && b >= 0 && c >= 0) idx.push(a, c, b);
    if (b >= 0 && c >= 0 && d >= 0) idx.push(b, c, d);
  }
  return nat(pos, uv, idx);
}
// en stång mellan två punkter
function ror(a, b, r0, r1, mat, kanter = 14) {
  const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, kanter).translate(0, L / 2, 0), mat);
  m.position.copy(A); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = m.receiveShadow = true; return m;
}
// utombordsmotorn: kåpan är samma rundade form som i ritningen ovanifrån
function motor(m, detalj, fin = 1) {
  const g = new THREE.Group(), cm = v => v / 100, x0 = m.x - 8 - m.l / 2;
  const kapa = new THREE.MeshPhysicalMaterial({ color: linj(m.kapa), metalness: m.metall, roughness: .26, clearcoat: 1, clearcoatRoughness: .08 });
  const svart = new THREE.MeshStandardMaterial({ color: linj(0x24272c), roughness: .5, metalness: .2 }), stal = new THREE.MeshStandardMaterial({ color: linj(0xaeb4ba), roughness: .32, metalness: .9 });
  const NU = Math.round(64 * fin), NR = Math.round(18 * fin) + 8, pos = [], uv = [], idx = [];
  for (let r = 0; r <= NR; r++) for (let i = 0; i <= NU; i++) {     // r: från toppen ut till kanten och sedan ner längs sidan
    const a = i / NU * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), e = 2 / 2.6, ex = Math.sign(c) * Math.abs(c) ** e, ez = Math.sign(s) * Math.abs(s) ** e;
    const q = Math.min(1, r / (NR - 8)), rk = Math.sin(q * Math.PI / 2), ner = Math.max(0, r - (NR - 8)) / 8, krymp = 1 - .16 * ner * ner;
    const h = 64 + m.h * .82 * (1 - rk ** 2.2) ** .55 - ner * 17, X = x0 + ex * (ex < 0 ? m.l * .55 : m.l * .45) * rk * krymp;
    pos.push(cm(X), cm(h) - .1, cm(ez * (m.b / 2 - 2 * klamp((x0 - X) / m.l, 0, 1)) * rk * krymp)); uv.push(i / NU, h / 120);
  }
  for (let r = 0; r < NR; r++) for (let i = 0; i < NU; i++) { const a = r * (NU + 1) + i, b = a + NU + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const huv = new THREE.Mesh(nat(pos, uv, idx), kapa); sySkarv(huv.geometry, NR + 1, NU + 1); huv.castShadow = huv.receiveShadow = true;
  // randen på kåpan i båtens färg
  const rand = new THREE.Mesh(new THREE.CylinderGeometry(1, .985, .045, NU, 1, true), detalj); rand.scale.set(cm(m.l * .485) * 1.012, 1, cm(m.b / 2 - .6) * 1.0);
  const p = new Float32Array(rand.geometry.attributes.position.array);
  for (let i = 0; i < p.length; i += 3) { const l = Math.hypot(p[i], p[i + 2]), c = p[i] / l, s = p[i + 2] / l, e = 2 / 2.6; p[i] = Math.sign(c) * Math.abs(c) ** e * l; p[i + 2] = Math.sign(s) * Math.abs(s) ** e * l; }
  rand.geometry.setAttribute('position', new THREE.BufferAttribute(p, 3)); rand.geometry.computeVertexNormals();
  rand.position.set(cm(x0 - m.l * .05), .515, 0);
  const box = (l, h, b, x, y, mat, r = .02) => { const o = new THREE.Mesh(rundLada(l, h, b, r), mat); o.position.set(x, y, 0); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  box(cm(m.l * .62), .1, cm(m.b * .7), cm(x0 + 1), .36, svart, .04);
  box(.17, .62, .1, cm(x0 + 6), .06, svart, .045);                 // riggbenet
  box(.36, .014, .2, cm(x0 + 1), -.17, svart, .006);
  box(.16, .3, .035, cm(m.x + 1), .4, stal, .012); box(.05, .24, .2, cm(m.x + 4.5), .4, svart, .012);     // fästet på akterspegeln
  const y = .655;                                                  // rorkulten
  g.add(huv, rand, ror([cm(m.x - 10), y - .02, .02], [cm(m.x + 40), y + .03, .1], .021, .019, svart), ror([cm(m.x + 26), y + .017, .085], [cm(m.x + 41), y + .032, .103], .027, .026, new THREE.MeshStandardMaterial({ color: linj(0x101113), roughness: .85 })));
  return g;
}
function rundLada(l, h, b, r, N = 5) {      // låda med rundade kanter. N = hur runda (bara i de andra världarna: färre när man fiskar)
  const g = new THREE.BoxGeometry(l, h, b, N * 2, N * 2, N * 2), p = g.attributes.position.array, n = g.attributes.normal.array, L = [l, h, b].map(v => v / 2);
  r = Math.min(r, ...L);
  for (let i = 0; i < p.length; i += 3) {
    const q = [0, 1, 2].map(k => { const u = p[i + k] / L[k], v = Math.sign(u) * Math.min(1, Math.abs(u)); return v * L[k]; });
    // punkterna trängs ihop mot kanterna så att rundningen blir slät
    const s = q.map((v, k) => { const u = Math.abs(v) / L[k], j = Math.round(u * N); return Math.sign(v) * (j === 0 ? 0 : j === 1 ? L[k] - r : L[k] - r + r * Math.sin((j - 1) / (N - 1) * Math.PI / 2) * (j === N ? 1 : 1)); });
    const inn = s.map((v, k) => klamp(v, -(L[k] - r), L[k] - r)), d = s.map((v, k) => v - inn[k]), m = Math.hypot(...d) || 1;
    for (let k = 0; k < 3; k++) { p[i + k] = inn[k] + d[k] / m * r; n[i + k] = d[k] / m; }
  }
  return g;
}
function aror(mat) {                        // årorna ligger på toftarna
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const o = new THREE.Group(), A = [-1.32, .385, s * .5], B = [1.12, .385, s * .36], L = Math.hypot(B[0] - A[0], B[2] - A[2]);
    const N = 40, M = 12, pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) { const t = i / N, blad = sstep(.72, .8, t), slut = Math.sqrt(Math.max(0, 1 - Math.max(0, (t - .97) / .03) ** 2)) * Math.sqrt(Math.min(1, t / .008 + .05)); const b = lerp(.021, .075, blad) * slut * (t < .06 ? .85 : 1), h = lerp(.021, .009, blad) * slut * (t < .06 ? .85 : 1);
      for (let k = 0; k <= M; k++) { const v = k / M * 2 * Math.PI; pos.push(t * L, Math.sin(v) * h, Math.cos(v) * b); uv.push(t * .8, k / M * .12 + .4); } }
    for (let i = 0; i < N; i++) for (let k = 0; k < M; k++) { const a = i * (M + 1) + k, b = a + M + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const m = new THREE.Mesh(nat(pos, uv, idx), mat); m.castShadow = m.receiveShadow = true; o.add(m);
    o.position.set(...A); o.rotation.y = -Math.atan2(B[2] - A[2], B[0] - A[0]); g.add(o);
  }
  return g;
}

// ---------- båtens mått ----------
// Var saker kan stå på båten. lyft = hur mycket fören höjer sig: 1 i vyn, 0 i 3D-vyn när man fiskar (där båten är platt i kanten, som höjdkartan).
async function matt(id, lyft = 1) {
  const [form, hk] = await Promise.all([formen(id), hojdkarta(id)]), K = konturen(form.kontur), sort = sorten(id), hojd = !SORT[id];      // hojd: relingens höjd står i formen
  // höjden på ytan i en punkt (meter), så att saker kan ställas på bänkar och däck
  const yta = (x, z) => { const i = Math.round(x * 100 - form.x0), j = Math.round(z * 100 + hk.h / 2), h = hk.H[j * hk.w + i]; return h >= 0 ? h / 100 - .1 + (hojd ? 0 : lyft * sprang(x * 100)) * klamp((h - 20) / 38, 0, 1) : 0; };
  // en punkt på relingen: t = 0 mitt bak, .5 = fören, 1 = mitt bak igen
  const kant = (t, inn = 3) => { const n = K.length, i = ((t % 1) + 1) % 1 * n, a = K[Math.floor(i) % n], b = K[(Math.floor(i) + 1) % n], f = i % 1, x = lerp(a.x, b.x, f), nx = lerp(a.nx, b.nx, f), nz = lerp(a.nz, b.nz, f); return new THREE.Vector3((x - nx * inn) / 100, .53 + (hojd ? lerp(a.lyft, b.lyft, f) : lyft * sprang(x)), (lerp(a.z, b.z, f) - nz * inn) / 100); };
  const kantvinkel = t => { const a = kant(t - .004), b = kant(t + .004); return Math.atan2(-(a.z - b.z), a.x - b.x); };
  // plats: var troféer och prylar står på båtar som ser annorlunda ut än Nordens (stallSak i batsaker.js). egna: båten har delar att bygga i 3D-vyn när man fiskar
  return { id, form, hk, K, yta, kant, kantvinkel, dack: id === 'plast' || id === 'snabb', plats: sort.plats || {}, egna: hojd };
}

// ---------- hela båten ----------
async function byggBat(id) {
  const sort = sorten(id), hemma = !!SORT[id], vantar = [], m = await matt(id), { form, hk, K } = m, mapp = mappen(id), skroven = form.skrov ? form.skrov.map(konturen) : [K];
  const g = new THREE.Group(), skuggar = o => { o.castShadow = o.receiveShadow = true; return o; };
  const metall = sort.metall || 0;
  // insidan
  const inneMat = new THREE.MeshPhysicalMaterial({ map: tex(id + '-farg', true, vantar, mapp), normalMap: tex(id + '-norm', false, vantar, mapp), normalScale: sort.virke ? new THREE.Vector2(.6, -.6) : new THREE.Vector2(.9, -.9), roughness: 1, metalness: sort.inneMetall ?? metall * .8, clearcoat: sort.virke ? sort.lack.coat * .5 : 0, clearcoatRoughness: .25 });
  inneMat.userData.yta = tex(id + '-yta', false, vantar, mapp);
  g.add(skuggar(new THREE.Mesh(insida(hk, form, 2), malbar(inneMat, 'inne'))));
  // utsidan
  const ut = new THREE.MeshPhysicalMaterial({ color: linj(sort.virke ? 0xffffff : sort.farg), roughness: sort.lack.rough, metalness: metall, clearcoat: sort.lack.coat, clearcoatRoughness: .12, side: THREE.DoubleSide });
  if (sort.virke) { const t = tex(sort.virke, true, vantar).clone(); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.channel = 1; ut.map = t; ut.userData.grund = sort.grund || (sort.virke === 'tra' ? .3 : .06); ut.userData.adring = .3; }
  malbar(ut, 'skrov'); skroven.forEach((k, i) => g.add(skuggar(new THREE.Mesh(skrov(k, i && sort.fler ? { ...sort, ...sort.fler } : sort), ut))));
  // relingen
  const lm = new THREE.MeshPhysicalMaterial({ color: linj(sort.listFarg), roughness: sort.listMatt ? .7 : sort.lack.rough, metalness: sort.listMetall || 0, clearcoat: sort.listMatt ? 0 : sort.lack.coat, clearcoatRoughness: .12, side: THREE.DoubleSide });
  if (sort.listTex) { const t = tex(sort.listTex, true, vantar); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; lm.map = t; }
  if (sort.listMetall || sort.listMalad) malbar(lm, 'list');
  skroven.forEach((k, i) => g.add(skuggar(new THREE.Mesh(reling(k, i && sort.fler ? sort.fler.list : sort.list), lm))));
  // motor eller åror
  const detalj = malbar(new THREE.MeshPhysicalMaterial({ color: linj(sort.virke ? 0x8a4a2c : sort.farg), roughness: .3, clearcoat: 1, clearcoatRoughness: .1 }), 'list');
  if (!hemma) g.add(await delar(id, { malbar: m => malbar(m, 'list') }));
  else if (sort.motor) g.add(motor(sort.motor, detalj));
  else { const t = tex('tra', true, vantar).clone(); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; const a = aror(new THREE.MeshPhysicalMaterial({ map: t, color: linj(0xfff0dc), roughness: .45, clearcoat: .4, clearcoatRoughness: .3 })); a.name = 'aror'; g.add(a); }
  await Promise.all(vantar);
  return { ...m, g, sort, motor: !!sort.motor, material: [inneMat, ut, lm] };
}

// ---------- det som sticker upp på båtarna i de andra världarna ----------
// Byggs av båtens delar(D) i varldar/<värld>/batar.js. o: fin = hur runda formerna är (1 i vyn), malbar = gör ett material målbart (bara i vyn), stil = färgen direkt
let verkstadP = null; const verkstaden = () => verkstadP || (verkstadP = import('./varldar/batdelar.js' + new URL(import.meta.url).search).catch(e => { verkstadP = null; throw e; }));
async function delar(id, o = {}) {
  const [{ verkstad }, m] = await Promise.all([verkstaden(), matt(id)]), sort = sorten(id), D = verkstad({ ...o, bat: m, sort, motor }); if (sort.motor) D.motor(sort.motor);
  if (sort.delar) sort.delar(D); await D.klar(); D.g.name = 'delar'; return D.g;
}

window.BAT3D = { byggBat, matt, delar, konturen, skrov, reling, sorten, mappen, FARG, ror, rundLada, linj };
