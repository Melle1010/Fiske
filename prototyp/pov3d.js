// ================= 3D-VY FRÅN GUBBENS ÖGON (experiment) =================
// När man kastar dyker kameran ner från 2D-vyn ovanifrån, hela vägen in i gubbens huvud, och världen blir 3D:
// man ser vattnet, stränderna, skogen och himlen, sitt eget spö och flötet. När fisken är uppe och fångstkortet
// stängts stiger kameran upp igen och 2D-vyn tar över.
// Läser båtens och fiskets läge från window.__bat (bat.js) varje bild. Själva fisket (napp, drillning, fångst)
// sköts fortfarande av bat.js, den här filen ritar det bara i 3D.
// Världen byggs från samma kartor som 2D-vyn: img/karta.png (via strand()), img/terrang.png, img/vatten.png, img/nyans.png.
import * as THREE from './tre.js';   // three.js r188 (MIT), bara de delar som används här: se verktyg/bygg_tre.sh

const B = () => window.__bat;
const scen = document.querySelector('.bat-scen');
if (scen && window.Spomodell && window.Natur && window.NATURATLAS) start();      // saknas spöna eller naturen (webbläsaren kan ha en äldre index.html precis efter en uppdatering) fiskar man i 2D-vyn som vanligt

function start() {
THREE.ColorManagement.enabled = false;        // färgerna skrivs som de ska synas (samma som 2D-shadern)

// ---------- canvas och renderare ----------
const cv = document.createElement('canvas');
cv.id = 'pov3d'; cv.setAttribute('aria-hidden', 'true');
const knapp = document.getElementById('batKasta');
scen.insertBefore(cv, knapp);                 // ovanpå 2D-vyn men under Kasta-knappen
// knappen uppe till vänster: "Sluta fiska" medan flötet ligger i, "Tillbaka" när man bara sitter i båten efter fångsten
const sluta = document.createElement('button');
sluta.className = 'knapp pov-sluta'; sluta.textContent = TXT('Sluta fiska');
sluta.addEventListener('click', e => { e.preventDefault(); const b = B(); if (b) { b.slutaFiska(); b.avbrytVanta && b.avbrytVanta(); } });
scen.appendChild(sluta);
// medan man väntar på napp: skuggor av fiskarna man inte har fångat i sjön än, och hur många de är (samlingar.js)
const saknas = document.createElement('div'); let saknasNu = false;
saknas.className = 'pov-saknas'; scen.appendChild(saknas);
function visaSaknas(pa) {
  if (pa === saknasNu) return; saknasNu = pa;
  if (pa) saknas.innerHTML = window.Samlingar ? window.Samlingar.saknas(B().bat.x, B().bat.y) : '';
  saknas.classList.toggle('syns', pa && !!saknas.firstChild);
}
if (knapp) knapp.addEventListener('click', () => { if (window.GYRO) window.GYRO.fraga(); });   // första Kasta: be om lov att använda rörelsesensorn (iPhone)

let R;
// filmgrafiken (film.js) har egen kantutjämning. Då behöver inte canvasen ha en till, för den tar 100 MB av grafikminnet på en skarp skärm
try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: !(window.Film && window.Film.pa), alpha: false, powerPreference: 'high-performance' }); }
catch (e) { console.warn('3D-vyn kunde inte starta', e); cv.remove(); sluta.remove(); saknas.remove(); return; }
R.outputColorSpace = THREE.LinearSRGBColorSpace;
R.setClearColor(0x9fc4e4);
R.localClippingEnabled = true;                // spegelbildens material klipps vid vattenytan (se speglas)

const U = 5.1 / 200;          // meter per världsenhet (träekan är 200 enheter och 5,1 m lång)
const OGA = 1.12;             // ögonhöjd över vattnet (sittande i ekan)
const SOL = new THREE.Vector3(-.42, .74, -.52).normalize();   // samma sol som i 2D-vyn
const HORISONT = new THREE.Color(.80, .89, .96);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(HORISONT, 120, 760);
const kamera = new THREE.PerspectiveCamera(60, 1, .05, 3000);
kamera.rotation.order = 'YXZ';

const himmelsljus = new THREE.HemisphereLight(0xdbeaff, 0x5a6b4a, 1.25);
scene.add(himmelsljus);
const sol = new THREE.DirectionalLight(0xfff4e0, 1.25);
sol.position.copy(SOL).multiplyScalar(100);
scene.add(sol);

// ---------- små verktyg ----------
const DAG = [1, 1, 1], ton = window.DYGN ? window.DYGN.ton : DAG;      // det som inte får ljus av solen i scenen gångras med ton (dygn.js)
const lerp = (a, b, k) => a + (b - a) * k;
const klamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mjuk = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
function hash(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function brus(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash(ix, iy), hash(ix + 1, iy), ux), lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), ux), uy);
}
const fbm = (x, y) => brus(x, y) * .5 + brus(x * 2.1 + 5, y * 2.1) * .27 + brus(x * 4.3, y * 4.3 + 9) * .15 + brus(x * 8.7 + 2, y * 8.7) * .08;
function laddaPixlar(src) {
  return new Promise(res => {
    const im = new Image();
    im.onload = () => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0); res({ w: c.width, h: c.height, d: x.getImageData(0, 0, c.width, c.height).data, im }); };
    im.onerror = () => res(null);
    im.src = src;
  });
}
const PIX = {};
Promise.all(['terrang', 'vatten', 'nyans'].map(n => laddaPixlar(window.VARLD.bild(n + '.png')).then(p => { PIX[n] = p; })));
// läs en bildkarta (0–1 per kanal) i världsposition (världsenheter)
function karta(namn, x, y) {
  const p = PIX[namn], b = B(); if (!p || !b) return [0, 0, 0];
  const [MW, MH] = b.varld;
  const gx = klamp(x / MW * p.w - .5, 0, p.w - 1.001), gy = klamp(y / MH * p.h - .5, 0, p.h - 1.001);
  const ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, ut = [0, 0, 0];
  for (let c = 0; c < 3; c++) {
    const i = (iy * p.w + ix) * 4 + c;
    ut[c] = lerp(lerp(p.d[i], p.d[i + 4], fx), lerp(p.d[i + p.w * 4], p.d[i + p.w * 4 + 4], fx), fy) / 255;
  }
  return ut;
}

// material utan ljus (skum, stänk, ringar): färgen de har när de läggs in här gångras med ton, se uppdateraLjus
const tonade = new Map();
function tona(m) { tonade.set(m, m.color.clone()); m.color.setRGB(m.color.r * ton[0], m.color.g * ton[1], m.color.b * ton[2]); return m; }

// ---------- spegelbilden och uppdelning i rutor ----------
// I spegelbilden ska inget under vattenytan synas (sjöbotten hade annars täckt allt). De objekten har därför ett eget material i
// spegelbilden som klipps vid ytan. (Att slå på och av klippning på alla material varje bild är dyrt för telefonen.)
const YTA = [new THREE.Plane(new THREE.Vector3(0, -1, 0), .02)];
const speglas = new Set();
function spegelMat(m) {
  if (!m.userData.spegel) { const s = m.clone(); s.color = m.color; if (m.emissive) s.emissive = m.emissive; s.clippingPlanes = YTA; m.userData.spegel = s; }
  return m.userData.spegel;
}
function speglad(o) { o.userData.vanlig = o.material; o.userData.spegel = spegelMat(o.material); speglas.add(o); return o; }
// Terrängen, skogen, vassen och båten delas upp i rutor, så att bara de rutor som kameran ser behöver ritas.
// dela(): en stor yta i flera delar som använder samma hörn. rutaAv(k) = rutans nummer för triangeln som börjar på plats k i idx.
function dela(attribut, idx, antal, rutaAv, mat) {
  const grupp = new THREE.Group(), n = new Uint32Array(antal), pos = attribut.position.array;
  for (let k = 0; k < idx.length; k += 3) n[rutaAv(k)] += 3;
  const delar = Array.from(n, a => a ? new Uint32Array(a) : null); n.fill(0);
  for (let k = 0; k < idx.length; k += 3) { const q = rutaAv(k), d = delar[q]; d[n[q]++] = idx[k]; d[n[q]++] = idx[k + 1]; d[n[q]++] = idx[k + 2]; }
  for (const d of delar) {
    if (!d) continue;
    const g = new THREE.BufferGeometry(), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const a in attribut) g.setAttribute(a, attribut[a]);
    g.setIndex(new THREE.BufferAttribute(d, 1));
    for (const v of d) for (let c = 0; c < 3; c++) { const x = pos[v * 3 + c]; if (x < lo[c]) lo[c] = x; if (x > hi[c]) hi[c] = x; }
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2), Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 + .01);
    grupp.add(new THREE.Mesh(g, mat));
  }
  return grupp;
}
// utplacera(): många likadana saker (träd, strån, bojar) på platserna i M (16 tal per sak) med färgerna i F (3 tal per sak)
const RUTA = 80;            // meter
function utplacera(geo, mat, n, M, F, spegla) {
  const grupp = new THREE.Group(), rutor = new Map();
  for (let i = 0; i < n; i++) {
    const k = Math.floor(M[i * 16 + 12] / RUTA) * 1000 + Math.floor(M[i * 16 + 14] / RUTA);
    if (rutor.has(k)) rutor.get(k).push(i); else rutor.set(k, [i]);
  }
  for (const lista of rutor.values()) {
    const m = new THREE.InstancedMesh(geo, mat, lista.length), a = m.instanceMatrix.array, f = F && new Float32Array(lista.length * 3);
    lista.forEach((i, j) => { for (let c = 0; c < 16; c++) a[j * 16 + c] = M[i * 16 + c]; if (f) for (let c = 0; c < 3; c++) f[j * 3 + c] = F[i * 3 + c]; });
    if (f) m.instanceColor = new THREE.InstancedBufferAttribute(f, 3);
    m.computeBoundingSphere();
    if (spegla) speglad(m);
    grupp.add(m);
  }
  return grupp;
}
function stada(grupp) { for (const m of grupp.children) { speglas.delete(m); m.dispose(); } grupp.clear(); scene.remove(grupp); }

// ---------- himlen ----------
const natur = window.Natur.bygg3D(THREE, { scene, SOL, U, karta, strand: (x, y) => B().strand(x, y), hojdVid: (x, y) => hojdVid(x, y), varld: () => varldM, speglas });      // träden, marken och himlen (natur.js)
const himmel = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), natur.himmelMat({ uSol: { value: SOL.clone() }, uMane: { value: new THREE.Vector3(0, -1, 0) }, uT: { value: 0 }, uNatt: { value: 0 }, uSolF: { value: new THREE.Vector3(1, .93, .78) }, uKant: { value: 0 },
  uHor: { value: HORISONT }, uTopp: { value: new THREE.Color(.33, .58, .89) }, uUnder: { value: new THREE.Color(.72, .80, .86) }, uMoln: { value: new THREE.Color(1, 1, 1) }, uMolnS: { value: new THREE.Color(.78, .83, .90) } }));
himmel.frustumCulled = false; himmel.renderOrder = 1000;   // ritas sist, så att den bara räknas där den syns (inte bakom skog och land)
scene.add(himmel);

// ---------- terräng: hela kartan som höjdkarta, med sand, gräs, myr, berg och snö ----------
let terrang = null, hojd = null, TN = 0, TM = 0, TSTEG = 0, hojdTex = null, varldM = [1, 1];
function landHojd(d, T, x, y) {          // d = avstånd till stranden i meter (+ vatten), T = skog/berg/myr
  if (d > 0) return -Math.min(3.6, .25 + d * .11) - (fbm(x * .03, y * .03) - .5) * .5;
  const L = -d, n = fbm(x * .02, y * .02), [platt, berg] = natur.hojd ? natur.hojd(x, y) : [1, 1];      // i de andra världarna finns både plattare land och högre berg
  return .25 + Math.min(L * .16, 5) * platt * (.7 + .6 * n) + T[1] * 26 * berg * sstep(2, 40, L) * (.6 + .7 * fbm(x * .012 + 3, y * .012)) + (brus(x * .15, y * .15) - .5) * .35 * sstep(0, 6, L);
}
// Terrängen och skogen byggs lite i taget i bakgrunden (yield = paus till nästa bild), se forbered().
// Kastar man innan de är klara byggs resten färdigt direkt med klart().
const klart = jobb => { while (!jobb.next().done); };
function* byggTerrang() {
  const b = B(), [MW, MH] = b.varld;
  TSTEG = b.VE * 4;                       // ett hörn var fjärde kartpixel (ungefär 2 m)
  TN = Math.round(MW / TSTEG) + 1; TM = Math.round(MH / TSTEG) + 1;
  varldM = [MW * U, MH * U];
  hojd = new Float32Array(TN * TM);
  const pos = new Float32Array(TN * TM * 3), col = new Float32Array(TN * TM * 3), sor = new Uint8Array(TN * TM * 3), ht = new Uint8Array(TN * TM * 4);
  const c = new THREE.Color(), sand = new THREE.Color(), grs = new THREE.Color(), sten = new THREE.Color();
  const MYR = new THREE.Color(.47, .42, .24), SKOG = new THREE.Color(.27, .29, .15), SNO = new THREE.Color(.94, .96, .99);
  for (let j = 0; j < TM; j++) { yield; for (let i = 0; i < TN; i++) {
    const wx = i * TSTEG, wy = j * TSTEG, x = wx * U, y = wy * U;
    const d = Math.max(b.strand(wx, wy) * U, window.FALLDJUP ? window.FALLDJUP(wx, wy) : -1e9), T = karta('terrang', wx, wy);      // där ett vattenfall rinner över land är marken vatten (varldar/fall.js)
    const h = landHojd(d, T, x, y), k = j * TN + i;
    hojd[k] = h;
    pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = y;
    // färg, och vad marken består av (grus, berg, skogsmark) till natur.js
    const n = fbm(x * .05, y * .05), L = -d;
    let grus = 1, sten1 = 0, skog = 0;
    if (natur.markfarg) [grus, sten1, skog] = natur.markfarg(c, x, y, d, T, n);             // de andra världarna har egna färger (natur.js)
    else if (d > 0) c.setRGB(.50, .45, .34).multiplyScalar(.75 + .3 * n);                      // sjöbotten
    else {
      sand.setRGB(.56, .50, .41).multiplyScalar(.9 + .15 * n);
      grs.setRGB(lerp(.24, .36, n), lerp(.32, .42, n), lerp(.14, .20, n));
      grs.lerp(MYR, sstep(.15, .6, T[2]) * .8);                  // myr
      skog = sstep(.12, .5, T[0]); grs.lerp(SKOG, skog * .75);                              // barr och mossa under skogen
      const berg = sstep(.22, .42, T[1] + (n - .5) * .25);
      sten.setRGB(.52, .505, .49).multiplyScalar(.85 + .3 * brus(x * .3, y * .3));
      c.copy(grs).lerp(sten, berg);
      c.lerp(SNO, sstep(.72, .82, T[1] + (n - .5) * .15));      // snö
      const strand1 = 1 - sstep(.8, 2.6 + n * 3.4, L); c.lerp(sand.lerp(sten, berg), strand1);     // strand
      grus = strand1; sten1 = berg; skog *= (1 - strand1) * (1 - berg);
    }
    col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b; sor[k * 3] = grus * 255; sor[k * 3 + 1] = sten1 * 255; sor[k * 3 + 2] = skog * 255;
    const hv = Math.round(klamp(-h / 4, 0, 1) * 255);
    ht[k * 4] = hv; ht[k * 4 + 3] = 255;
  } }
  yield;
  const idx = new Uint32Array((TN - 1) * (TM - 1) * 6);
  let q = 0;
  for (let j = 0; j < TM - 1; j++) for (let i = 0; i < TN - 1; i++) {
    const a = j * TN + i, bb = a + 1, cc = a + TN, dd = cc + 1;
    idx[q++] = a; idx[q++] = cc; idx[q++] = bb; idx[q++] = bb; idx[q++] = cc; idx[q++] = dd;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('sort', new THREE.BufferAttribute(sor, 3, true));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals();
  yield;
  const RK = 40, RB = Math.ceil((TN - 1) / RK), RH = Math.ceil((TM - 1) / RK);   // rutor på 40 x 40 hörn (ungefär 80 m)
  const land = dela(g.attributes, idx, RB * RH, k => { const v = k / 6 | 0; return ((v / (TN - 1) | 0) / RK | 0) * RB + ((v % (TN - 1)) / RK | 0); }, natur.markMat);
  land.children.forEach(speglad);
  scene.add(land); terrang = land; land.traverse(o => { o.renderOrder = 200; });      // efter båten och träden, så att det som är skymt inte räknas
  hojdTex = new THREE.DataTexture(ht, TN, TM, THREE.RGBAFormat);
  hojdTex.magFilter = hojdTex.minFilter = THREE.LinearFilter; hojdTex.needsUpdate = true;
  vatten.material.uniforms.uDjup.value = hojdTex;
  vatten.material.uniforms.uVarld.value.set(varldM[0], varldM[1]);
}
function hojdVid(x, y) {               // terrängens höjd i meter, x/y i meter
  if (!hojd) return 0;
  const gx = klamp(x / (TSTEG * U), 0, TN - 1.001), gy = klamp(y / (TSTEG * U), 0, TM - 1.001);
  const ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, k = iy * TN + ix;
  return lerp(lerp(hojd[k], hojd[k + 1], fx), lerp(hojd[k + TN], hojd[k + TN + 1], fx), fy);
}

// ---------- små delar ----------
// slå ihop delar till en geometri med en färg per del (instansens färg gör varje träd lite ljusare/mörkare)
function slaIhop(delar, farger) {
  const pos = [], nor = [], col = [];
  delar.forEach((g0, i) => {
    const g = g0.index ? g0.toNonIndexed() : g0;
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    const f = farger[i] || [1, 1, 1];
    for (let k = 0; k < g.attributes.position.count; k++) col.push(...f);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const tradMat = new THREE.MeshLambertMaterial({ vertexColors: true });      // saker med färg i hörnen

// Skogen, vassen och allt annat som växer (natur.js). Vad som växer runt båten räknas om när man har åkt en bit, och vad som syns vid varje kast.
let skogVid = null;
function* byggSkog(cx, cy) { yield* natur.kandidater(cx, cy); skogVid = { x: cx, y: cy }; }
function valjSkog(x, y, kast) {
  const v = natur.vid(); if (!natur.klar || (v && Math.hypot(v.x - x, v.y - y) < 1 && Math.abs(vinkel(v.kast - kast)) < .3 && v.skog === skogVid && v.film === natur.film)) return;
  natur.valj(x, y, B().bat.h, kast, OGA); if (natur.vid()) natur.vid().skog = skogVid;
}

// ---------- vattnet: vågor, spegling av stranden och himlen, grunt vatten vid stranden ----------
let film = null;                          // se storlek()
const spegel = new THREE.WebGLRenderTarget(256, 256, { type: THREE.UnsignedByteType });
new THREE.TextureLoader().load('img/natur/vagor.webp', t => { vatten.material.uniforms.uVag.value = natur.upprepad(t); });
const vatten = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000, 40, 40).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
  fog: false,
  uniforms: {
    ...natur.G, ...natur.SK, ...natur.vattenU, uGrus: natur.markU.uGrus, uSpegel: { value: spegel.texture }, uVag: { value: natur.tom }, uDjup: { value: null }, uVarld: { value: new THREE.Vector2(1, 1) },
    uRes: { value: new THREE.Vector2(1, 1) }, uDjupF: { value: new THREE.Color(.10, .30, .42) }, uTon: { value: ton }, uKust: { value: [0, 0, 0, 0] }, uSkatt: { value: 0 }, uSolV: { value: new THREE.Vector3(1, .95, .82) },
  },
  vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: natur.VATTEN, defines: { ...natur.DEF },
}));
vatten.frustumCulled = false; vatten.renderOrder = 500;   // efter land och båt, så att vatten som ändå är skymt inte räknas
scene.add(vatten);          // många rutor: med bara två jättetrianglar blev djupet så oexakt att vattnet ibland syntes genom durken

// ---------- båten: bilden ovanifrån som durk + sidor som byggs från bildens kontur ----------
const batGrupp = new THREE.Group(); scene.add(batGrupp);
let batId = null, batKlar = false, batNr = 0;
const bildCache = {};
// båtens yta: bilden uppifrån där ytan är flat, och skarpa plankor (trä) eller jämn yta (plast, metall)
// på de branta sidorna, där en bild uppifrån annars blir utdragen och suddig
const batMat = (tex, plank) => new THREE.ShaderMaterial({
  side: THREE.DoubleSide, defines: film && film.igang ? { FILM: 1 } : {},
  // uTon: andra spelares båtar tonas in och ut. uSida: färgen och mönstret på båtens utsida om spelaren har ändrat den (batstil.js), där attributet sida
  // säger var på sidan punkten är: (längs båten, 1 + höjden), 0 = inte utsidan. uBlank: 1 = metall. uLykta: ljuset från lyktan i fören, uSlinga: från alla andra lampor på båten
  uniforms: { map: { value: tex }, uSol: { value: SOL }, uPlank: { value: plank }, uTon: { value: 1 }, uSida: { value: null }, uMalad: { value: 0 }, uBlank: { value: 0 }, uLykta: { value: new THREE.Vector4(0, 1, 0, 0) }, uSlinga: { value: new THREE.Vector3() }, uDag: { value: ton }, uEgen: { value: 0 }, ...natur.BAT },
  vertexShader: `attribute vec2 sida;varying vec2 vUv,vSida;varying vec3 vP,vN,vV;void main(){vUv=uv;vSida=sida;vP=position;vV=(modelMatrix*vec4(position,1.)).xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform sampler2D map;uniform vec3 uSol,uDag,uSlinga;uniform float uPlank,uTon,uMalad,uBlank,uEgen;uniform sampler2D uSida;uniform vec4 uLykta;varying vec2 vUv,vSida;varying vec3 vP,vN;
  ${natur.BATKOD}
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){
   if(uTon<1.&&h(gl_FragCoord.xy)>uTon)discard;
   vec4 t=texture2D(map,vUv);
   vec3 nn=normalize(vN);if(!gl_FrontFacing)nn=-nn;
   float brant=1.-smoothstep(.45,.8,abs(nn.y));
   if(t.a<.5&&brant<.5)discard;
   vec3 bas=texture2D(map,vUv,3.5).rgb;           // färgen på sidan (suddig med flit), detaljerna ritas här
   float malad=0.;if(uMalad>.5&&vSida.y>.5){vec4 q=texture2D(uSida,vec2(vSida.x,vSida.y-1.));bas=mix(bas,q.rgb/max(q.a,.004),q.a);malad=q.a;brant=max(brant,q.a);}
   vec3 yta=t.rgb,f=t.rgb,l=uLykta.xyz-vP;
   if(brant>0.){                                 // bara där det är brant: bruset är det dyraste i hela båten
    float y=vP.y*100.,x=vP.x*100.;vec3 sida;
    if(uPlank>.5){
     float korn=n(vec2(x*.08,y*1.3+n(vec2(x*.02,y*.3))*3.))*.5+n(vec2(x*.3,y*4.))*.25;
     float pl=fract(y/8.5),kant=smoothstep(.0,.06,pl)*smoothstep(1.,.86,pl);
     sida=bas*(.82+.32*korn)*mix(.62,1.,kant)+vec3(.05,.03,.0)*smoothstep(.86,.95,pl);
    }else sida=bas*(.92+.1*n(vec2(x*.05,y*.05)));
    vec3 d=sida*(.62+.55*max(dot(nn,uSol),0.));
    d=mix(d,d*(.72+.75*smoothstep(-.2,.75,nn.y+.35*sin(vP.x*1.7+.6))),uBlank*malad);
    f=mix(f,d,brant);yta=mix(yta,sida,brant);
   }
   f*=mix(uDag,vec3(1.),.12);
   #ifdef FILM
   f=batFilm(yta,f,nn,brant,max(uBlank*malad,0.));
   #endif
   f+=bas*(vec3(1.,.70,.36)*uLykta.w*1.2/(1.+dot(l,l)*.9)+uSlinga);
   gl_FragColor=vec4(f,1.);}`,
});
// höjdkartan ska läsas in exakt; äldre telefoner som saknar createImageBitmap (eller dess inställningar) får en vanlig bild
const lasHojd = src => fetch(src).then(r => r.blob()).then(b => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))
  .catch(() => new Promise((ok, fel) => { const im = new Image(); im.onload = () => ok(im); im.onerror = fel; im.src = src; }));
// båtens höjdkarta (cm, < 0 = utanför båten). Båtarna i de andra världarna (info.bygg) har sina filer i världens mapp (bat3d.js)
const batFil = (info, slut) => info.bygg ? VARLD.bild('bat/' + info.id + slut) : 'img/bat3d/' + info.bild.replace(/^.*\//, '').replace(/\.png$/, '') + slut;
const lasHojdkarta = src => bildCache[src] || (bildCache[src] = lasHojd(src).then(im => {
  const c = document.createElement('canvas'), w = c.width = im.width, h = c.height = im.height, x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, w, h).data, H0 = new Float32Array(w * h);
  for (let k = 0; k < H0.length; k++) H0[k] = (d[k * 4] * 256 + d[k * 4 + 1]) / 100 - 50;
  // jämna ut höjdkartan lite (3 × 3) så att kanterna på toftar och reling inte blir sågtandade
  const H = H0.slice();
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
    const k = j * w + i; if (H0[k] < 0) continue;
    let sum = 0, n = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const v = H0[k + dj * w + di]; if (v >= 0) { sum += v; n++; } }
    H[k] = sum / n;
  }
  return { w, h, H };
}).catch(() => null));
// båtens form av höjdkartan: g = ytan, yg = utsidan ner i vattnet. STEG = cm mellan punkterna (1 för den egna båten, glesare för andras)
function batForm(hk, mitt, STEG) {
  const CMm = B().CM * U;                          // meter per cm i sidled (följer båtens storlek i 2D)
  const H = (i, j) => hk.H[j * hk.w + i];
  const nx = Math.floor(hk.w / STEG), nz = Math.floor(hk.h / STEG);
  const pos = [], uv = [], idx = [], nr = new Int32Array(nx * nz).fill(-1);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const ci = i * STEG, cj = j * STEG, hh = H(ci, cj);
    if (hh < 0) continue;
    nr[j * nx + i] = pos.length / 3;
    pos.push((ci + .5 - mitt) * CMm, hh / 100 - .1, (cj + .5 - hk.h / 2) * CMm);
    uv.push((ci + .5) / hk.w, 1 - (cj + .5) / hk.h);
  }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = nr[j * nx + i], b = nr[j * nx + i + 1], c = nr[(j + 1) * nx + i], d = nr[(j + 1) * nx + i + 1];
    if (a >= 0 && b >= 0 && c >= 0) idx.push(a, c, b);
    if (b >= 0 && c >= 0 && d >= 0) idx.push(b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  // utsidan: lodräta sidor från kanten ner under vattnet (syns inte ovanifrån)
  const yp = [], yuv = [], ysida = [], langs = x => klamp((x / CMm + 205) / 425, .002, .998);
  const kanter = [], bitar = Array.from({ length: nx }, () => []);      // bitar: var båten börjar och slutar tvärs över. Fler än en bit om den har fler skrov
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (nr[j * nx + i] >= 0) { const l = bitar[i], s = l[l.length - 1]; if (s && s[1] === j - 1) s[1] = j; else l.push([j, j]); }
  const flera = bitar.some(l => l.length > 1);
  bitar.forEach((l, i) => { if (l.length) kanter.push([i, l[0][0], l[l.length - 1][1]]); });
  const pk = (i, j) => { const k = nr[j * nx + i] * 3; return [pos[k], pos[k + 1], pos[k + 2]]; };
  const puv = (i, j) => { const k = nr[j * nx + i] * 2; return [uv[k], uv[k + 1]]; };
  const fyra = (p0, p1, u0, u1) => {           // från kanten (p0, p1) rakt ner till under vattnet
    const q0 = [p0[0], -.08, p0[2]], q1 = [p1[0], -.08, p1[2]];
    for (const [v, t] of [[p0, u0], [q0, u0], [q1, u1], [p0, u0], [q1, u1], [p1, u1]]) { yp.push(...v); yuv.push(...t); ysida.push(langs(v[0]), v[1] < 0 ? 1.01 : 1.99); }
  };
  for (let k = 0; k < kanter.length - 1; k++) {
    const [i0, a0, b0] = kanter[k], [i1, a1, b1] = kanter[k + 1];
    if (i1 !== i0 + 1) continue;
    fyra(pk(i0, a0), pk(i1, a1), puv(i0, a0), puv(i1, a1));
    fyra(pk(i1, b1), pk(i0, b0), puv(i1, b1), puv(i0, b0));
  }
  if (flera) for (let i = 0; i < nx - 1; i++) for (const [a, b] of bitar[i]) for (const [c, d] of bitar[i + 1]) {      // sidorna in mot vattnet mellan skroven
    if (d < a || c > b) continue; if (a !== kanter.find(k => k[0] === i)[1]) fyra(pk(i, a), pk(i + 1, c), puv(i, a), puv(i + 1, c)); if (b !== kanter.find(k => k[0] === i)[2]) fyra(pk(i + 1, d), pk(i, b), puv(i + 1, d), puv(i, b));
  }
  const [ia, aa, ba] = kanter[0];               // akterspegeln
  for (let j = aa; j < ba; j++) if (nr[j * nx + ia] >= 0 && nr[(j + 1) * nx + ia] >= 0) fyra(pk(ia, j + 1), pk(ia, j), puv(ia, j + 1), puv(ia, j));
  const yg = new THREE.BufferGeometry();
  yg.setAttribute('position', new THREE.Float32BufferAttribute(yp, 3));
  yg.setAttribute('uv', new THREE.Float32BufferAttribute(yuv, 2)); yg.setAttribute('sida', new THREE.Float32BufferAttribute(ysida, 2));
  yg.computeVertexNormals();
  return { g, yg, idx, nr, nx, nz };
}
// Åror och rorkult är egna föremål, för en höjdkarta kan inte visa luften under dem (de blir väggar ner till durken).
// Formen och platsen i cm (från båtens mitt) är samma som i bat/rita_varianter.py, så ovanifrån ser båten ut som på bilden.
// stang(): en avlång sak från a till b på höjden hojd. form(t) = [halva bredden, halva tjockleken], uvAv(x, y) = platsen i bilden.
function stang(a, b, hojd, form, uvAv) {
  const CMm = B().CM * U, N = 30, M = 12, pos = [], uv = [], idx = [];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), rx = (b[0] - a[0]) / L, ry = (b[1] - a[1]) / L, r0 = form(0)[0], r1 = form(1)[0];
  for (let i = 0; i <= N; i++) {
    const g = i < 3 ? -r0 * Math.cos(i / 3 * Math.PI / 2) : i > N - 6 ? L + r1 * Math.sin((i - N + 6) / 6 * Math.PI / 2) : (i - 3) / (N - 9) * L;   // rundade ändar
    const over = g < 0 ? -g / r0 : g > L ? (g - L) / r1 : 0, slut = Math.sqrt(Math.max(0, 1 - over * over)), [fb, fh] = form(klamp(g / L, 0, 1));
    for (let k = 0; k < M; k++) {
      const v = k / M * 2 * Math.PI, d = Math.cos(v) * fb * slut, x = a[0] + rx * g, y = a[1] + ry * g;
      pos.push((x - ry * d) * CMm, (hojd + Math.sin(v) * fh * Math.sqrt(slut)) / 100 - .1, (y + rx * d) * CMm);
      uv.push(...uvAv(x - ry * d * .9, y + rx * d * .9));      // lite innanför kanten i bilden
    }
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < M; k++) { const p = i * M + k, q = i * M + (k + 1) % M; idx.push(p, q, p + M, q, q + M, p + M); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// träekans åror ligger på toftarna (bilderna: bat/aror_3d.py)
const aroForm = t => { const blad = sstep(.73, .8, t); return [lerp(2.1, 7.3, blad), lerp(2.1, .9, blad)]; };
const ara = sg => stang([-130, sg * 50], [110, sg * 36], 47.1, aroForm, (x, y) => [(x + 133) / 252, 1 - (sg > 0 ? y - 27 : y + 81) / 54]);
// rorkulten på motorbåtarna: tas bort ur höjdkartan (det mörka i bilden under den ser ut som dess skugga)
const RORKULT = { 'bat-plast': -202, 'bat-lyx': -202, 'bat-alu': -204, 'bat-fiskebat': -204, 'bat-snabb': -204 };   // där motorn börjar
function utanRorkult({ w, h, H }, mitt, x0) {
  const K = H.slice();
  for (let i = Math.round(x0 - 8 + mitt); i < x0 + 44 + mitt; i++) {
    const m = 2 + klamp((i + .5 - mitt - x0 + 10) / 50, 0, 1) * 8 + h / 2, a = Math.floor(m - 5), b = Math.ceil(m + 5), ha = H[a * w + i], hb = H[b * w + i];
    if (ha >= 0 && hb >= 0) for (let j = a + 1; j < b; j++) K[j * w + i] = lerp(ha, hb, (j - a) / (b - a));
  }
  return { w, h, H: K };
}
// Båtens eget utseende (batstil.js): bilden på sidan, en egen bild av det målade skrovet, och sakerna på båten (batsaker.js)
const BS = window.BATSTIL, morker = () => BS ? BS.morker() : 0;
let batSaker = null, miljoTex = null;
const egenStil = () => BS ? BS.min() : null;
const batNyckel = bn => { const st = egenStil(); return bn.bild + (st ? '|' + st.kod : ''); };
const bildTex = im => { const t = new THREE.Texture(im); t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; };
const sidor = new Map();                    // bilden av båtens sida, en för varje färg och mönster
function sidTex(typ, stil) {
  const malning = ((window.UTRUSTNING.hitta('bat', typ) || {}).bygg || {}).malning; if (stil.farg === 'original' && stil.monster === 'inget' && !malning) return null;
  const k = typ + '|' + stil.farg + '|' + stil.monster; let t = sidor.get(k); if (t) return t;
  const c = document.createElement('canvas'), f = BS.FARGER.find(x => x.id === stil.farg); c.width = 1024; c.height = 125; BS.ritaSida(c.getContext('2d'), 1024, 125, f, stil.monster, BS.ORIGINAL_M[typ], malning);
  t = new THREE.CanvasTexture(c); t.premultiplyAlpha = true; t.anisotropy = 4; t.userData.blank = f.yta ? f.yta[0] : 0;
  if (sidor.size > 24) { const [n, g] = sidor.entries().next().value; g.dispose(); sidor.delete(n); } sidor.set(k, t); return t;
}
const mala = (m, t) => { const u = m.uniforms; u.uSida.value = t; u.uMalad.value = t ? 1 : 0; u.uBlank.value = t ? t.userData.blank : 0; };
// ljuset från lamporna på båten: lyktan i fören har en egen plats, de andra (GLANS i batstil.js) lyser upp hela båten lite var. front = var fören är (meter)
function lys(m, stil, k, front) {
  const u = m.uniforms, pa = stil && k > 0; u.uLykta.value.set(front, 1.15, 0, pa && stil.prylar.includes('lykta') ? k : 0);
  if (pa) u.uSlinga.value.fromArray(BS.glans(stil)).multiplyScalar(k); else u.uSlinga.value.set(0, 0, 0);
}
async function byggSaker(info, st) {
  const nyckel = batId, stil = BS.stilAv(st ? st.kod : ''), vila = () => new Promise(r => setTimeout(r, 0));
  if (!allaSakerna(stil) && !info.bygg) return;
  while (info.bygg && !window.BATSAKER) await vila();      // båtens egna delar behövs också utan saker (filerna laddas efter den här)
  miljoTex ||= window.BATSCEN.miljo(); await vila();
  const m = await window.BAT3D.matt(info.id, 0); if (info.bygg && batId === nyckel) batGrupp.userData.front = m.kant(m.plats.lykta ?? .5, 7).x * CMfront();
  const s = await window.BATSAKER.iSpelet(m, stil, B().CM * U * 100, miljoTex, ton, vila); if (batId !== nyckel) { s.slang(); return; }
  s.steg(0, morker(), 1);
  await R.compileAsync(s.g, kamera, scene).catch(() => {});      // grafikprogrammen byggs i förväg, sedan sätts sakerna på båten
  if (batId !== nyckel) { s.slang(); return; }
  batGrupp.add(s.g); batSaker = s; batNr++; if (varm === 3) varm = 2;
}
const CMfront = () => B().CM * U * 100;
// en bild som packas upp vid sidan av spelet. TextureLoader packar upp den först när den ska in i grafikminnet, och då stannar kartan i en kvarts sekund på en telefon
function hamtaBild(src, klart) {
  const t = new THREE.Texture(), vanlig = new Image(), vanligt = () => { vanlig.onload = () => { t.image = vanlig; t.needsUpdate = true; klart(t); }; vanlig.src = src; };
  if (!window.createImageBitmap || (window.Film && window.Film.APPLE > 0)) { vanligt(); return t; }
  fetch(src).then(r => r.ok ? r.blob() : Promise.reject(new Error(r.status))).then(b => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then(im => {
    t.image = im; t.flipY = false; t.needsUpdate = true; klart(t); im.close(); t.image = vanlig; t.flipY = true; vanlig.src = src;      // den vanliga bilden används om grafikkortet börjar om
  }).catch(() => vanligt());
  return t;
}
const allaSakerna = s => s.flagga !== 'ingen' || s.prylar.length || s.trofeer.some(Boolean);
function byggBat(info) {
  // Båten byggs av en högupplöst bild (img/bat3d/, 6 px/cm, ritad av bat/rita_varianter.py med HOG=1) och
  // båtens höjdkarta från samma ritning: reling, toftar, durk och motor får sin riktiga höjd.
  // Rakt ovanifrån ser den ut precis som 2D-båten, och från gubbens ögon är den skarp.
  const nyckel = batId = batNyckel(info), st = egenStil();
  if (batSaker) { batGrupp.remove(batSaker.g); batSaker.slang(); batSaker = null; batNr++; }
  batGrupp.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.uniforms.map.value.dispose(); o.material.dispose(); } });
  batGrupp.clear(); batKlar = false; batNr++;
  const namn = info.bild.replace(/^.*\//, '').replace(/\.png$/, ''), aror = namn === 'bat', skrov = aror ? 'img/bat3d/bat-utan-aror' : batFil(info, '').replace(/\.webp$/, '');
  lasHojdkarta(skrov + '-hojd.png').then(hk => {
    if (!hk || batId !== nyckel) return;
    let kvar = aror ? 2 : 1;
    const klart = t => { R.initTexture(t); if (!--kvar) { batKlar = batId === nyckel; batNr++; } };
    const las = src => {
      const t = hamtaBild(src + '.webp', klart);
      t.anisotropy = R.capabilities.getMaxAnisotropy(); t.minFilter = THREE.LinearMipmapLinearFilter; return t;
    };
    let tex; if (st && st.skrov) { tex = bildTex(st.skrov); tex.anisotropy = R.capabilities.getMaxAnisotropy(); klart(tex); } else tex = las(info.bygg ? skrov + '-skrov' : skrov);
    if (aror) { const m = batMat(las('img/bat3d/bat-aror'), 0); batGrupp.add(new THREE.Mesh(ara(1), m), new THREE.Mesh(ara(-1), m)); }
    const x0 = RORKULT[namn];
    if (x0) {
      hk = utanRorkult(hk, info.mitt, x0);
      batGrupp.add(new THREE.Mesh(stang([x0 - 10, 2], [x0 + 40, 10], 75.5, () => [2.3, 2.6], (x, y) => [(x + info.mitt) / hk.w, 1 - (y + 100) / 200]), batMat(tex, 0)));
    }
    const { g, yg, idx, nr, nx, nz } = batForm(hk, info.mitt, 1);
    const tra = info.bygg ? info.bygg.plank : /^(bat|bat-lyx)$/.test(namn);
    const yta = batMat(tex, tra ? 1 : 0), RB = 8, RH = 4;      // 8 x 4 rutor
    const nrTill = new Uint8Array(g.attributes.position.count);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (nr[j * nx + i] >= 0) nrTill[nr[j * nx + i]] = (j * RH / nz | 0) * RB + (i * RB / nx | 0);
    batGrupp.add(dela(g.attributes, idx, RB * RH, k => nrTill[idx[k]], yta));
    batGrupp.add(new THREE.Mesh(yg, yta)); if (st || info.bygg) mala(yta, sidTex(info.id, BS.stilAv(st ? st.kod : '')));
    batGrupp.traverse(o => { if (o.isMesh) o.material.uniforms.uEgen.value = 1; });
    batGrupp.userData.front = 2.14 * CMfront(); if (st || info.bygg) byggSaker(info, st).catch(e => console.warn('Sakerna på båten kunde inte byggas', e));
  });
}

// gubben ovanifrån (syns bara i början och slutet av kameraåket, medan man ser båten uppifrån)
const GUBBE = { siktar: [230, 145, 170, 50], kastar: [280, 110, 45, 50], vantar: [285, 120, 45, 50], drillar: [270, 170, 50, 50], sitter: [120, 90, 45, 45] };
const gubbTex = {};
function gubbTextur(k) {                    // samma bild som i 2D-vyn, med det spö man har (bat.js)
  const im = B().gubbBild && B().gubbBild(k), g = gubbTex[k]; if (!im || (g && g.image === im)) return g;
  if (g) g.dispose();
  const t = gubbTex[k] = new THREE.CanvasTexture(im); t.anisotropy = 4; return t;
}
const gubbe = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
gubbe.renderOrder = 2; tona(gubbe.material); scene.add(gubbe);
let gubbBild = '';
function stallGubbe(k) {
  const tex = gubbTextur(k); if (!gubbe.material.map !== !tex) gubbe.material.needsUpdate = true;
  gubbe.material.map = tex || null;
  if (k === gubbBild) return; gubbBild = k;
  const [w, h, cx, cy] = GUBBE[k];
  gubbe.geometry.dispose();
  gubbe.geometry = new THREE.PlaneGeometry(w / 100, h / 100).rotateX(-Math.PI / 2).translate((w / 2 - cx) / 100, 0, (h / 2 - cy) / 100);
}

// ---------- spöet och händerna (sitter fast i kameran) ----------
const tyg = (px, rita) => {                 // ett litet tygprov som upprepas
  const c = document.createElement('canvas'); c.width = c.height = px; rita(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
};
const RUTA_M = .13, TYG_M = .2;             // meter per upprepning
const rutigTex = () => tyg(128, x => {      // röd-svart rutig jacka (gubbe C)
  x.fillStyle = '#b3241f'; x.fillRect(0, 0, 128, 128);
  x.fillStyle = 'rgba(16,8,11,.62)'; x.fillRect(0, 0, 64, 128); x.fillRect(0, 0, 128, 64);
  x.lineWidth = 1.5;                        // vävens sneda trådar
  for (let i = -128; i < 256; i += 4) { x.strokeStyle = i % 8 ? 'rgba(255,190,170,.07)' : 'rgba(0,0,0,.12)'; x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.stroke(); }
});
const byxTex = () => tyg(128, x => {
  x.fillStyle = '#6d5231'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i++) for (let j = 0; j < 128; j += 2) { x.fillStyle = `rgba(${(i + j) % 6 < 3 ? '255,235,200' : '0,0,0'},${.03 + .06 * hash(i, j)})`; x.fillRect(i, j, 1, 2); }
});
// spöet man har (spomodell.js). Det byggs om när man får ett nytt, och böjs av grafikkortet längs kurvan från uppdateraSpo
const SM = window.Spomodell, spoMat = SM.material(THREE), SU = spoMat.uniforms; SU.uSol.value = SOL; SU.uTon.value = ton;      // följer dag och natt (uppdateraLjus)
const spo = new THREE.Mesh(new THREE.BufferGeometry(), spoMat), spoLina = new THREE.Line(new THREE.BufferGeometry(), SM.linjemat(THREE, spoMat));
for (const o of [spo, spoLina]) { o.frustumCulled = o.visible = false; scene.add(o); }
let spoNu = null, spoKoll = true, spoJobb = null, vevFart = 0;
if (window.utrustning) window.utrustning.vidAndring(() => { spoKoll = true; });
function byggSpo(tid) {                     // tid: bygg bara så länge den är sann (i bakgrunden, forbered), annars klart på en gång
  const id = window.utrustning ? window.utrustning.spo().id : 'bambu'; if (spoNu && spoNu.id === id) { spoKoll = false; spoJobb = null; return; }
  if (!spoJobb || spoJobb.id !== id) spoJobb = { id, steg: SM.byggSteg(THREE, id) };
  while (!tid || tid()) {
    const r = spoJobb.steg.next(); if (!r.done) continue;
    spo.geometry.dispose(); spoLina.geometry.dispose();
    spoNu = r.value; spo.geometry = spoNu.geo; spoLina.geometry = spoNu.lina; spoKoll = false; spoJobb = null;
    SU.uRull.value = spoNu.rull; if (spoNu.axel) SU.uAxel.value.set(...spoNu.axel);
    return;
  }
}
const JACKA = new THREE.MeshLambertMaterial({ map: rutigTex(), emissive: 0x1c0605 });
const skalaUv = (g, u, v) => { const a = g.attributes.uv.array; for (let i = 0; i < a.length; i += 2) { a[i] *= u; a[i + 1] *= v; } return g; };
// båda händerna är enkla bollar utan fingrar, med flit (Melvin 2026-12-22)
const HAND = new THREE.SphereGeometry(.045, 40, 28).scale(1.05, .9, 1.3), HUD = new THREE.MeshLambertMaterial({ color: 0xf0b890, emissive: 0x3a2014 });
const arm = new THREE.Group();
{
  const jacka = JACKA;
  const arm1 = new THREE.Mesh(skalaUv(new THREE.CapsuleGeometry(.075, .5, 8, 32), 4, 4), jacka); arm1.name = 'arm';
  const arm2 = new THREE.Mesh(arm1.geometry, jacka); arm2.name = 'overarm';
  const n1 = new THREE.Mesh(HAND, HUD); n1.name = 'hand';
  // mudden: stickad med ränder runt om, och rundad mot handen (den syns när flikarna är undan)
  const profil = [[.064, -.034], [.071, -.028], [.066, -.021], [.071, -.014], [.066, -.007], [.071, 0], [.065, .007], [.068, .013], [.062, .021], [.052, .027], [.034, .029]].map(q => new THREE.Vector2(...q));
  const mudd = new THREE.Mesh(new THREE.LatheGeometry(profil, 40), new THREE.MeshLambertMaterial({ color: 0x5a4648, emissive: 0x130c0d, side: THREE.DoubleSide })); mudd.name = 'mudd';
  arm.add(arm1, arm2, n1, mudd);
}
scene.add(arm);
// den egna kroppen, som man ser om man tittar ner: han sitter gränsle över toften med vänster hand på knäet. Högerarmen håller
// spöet (uppdateraSpo). x = framåt mot kroken, y = över vattnet, z = åt höger, och ögonen är rakt ovanför origo.
const egenKropp = new THREE.Group(); egenKropp.visible = false; scene.add(egenKropp);
{
  const UPP = new THREE.Vector3(0, 1, 0), JA = [], BY = [], UTAN = [];
  const ror = (a, b, r0, r1, m) => {        // rör med rundade ändar från a till b
    const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(UPP, d.normalize());
    const g = new THREE.CylinderGeometry(r1, r0, L, 22, 1, true).translate(0, L / 2, 0);
    for (const k of [skalaUv(g, Math.round(6.28 * r0 / m), L / m), boll(r0, 0, 0, 0, m), boll(r1 * .985, 0, L, 0, m)]) (m === RUTA_M ? JA : BY).push(k.applyQuaternion(q).translate(...a));
  };
  const boll = (r, x, y, z, m, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, 22, 14).scale(sx, sy, sz).translate(x, y, z); return m ? skalaUv(g, Math.round(6.28 * r / m), 3.14 * r / m) : g; };
  ror([-.15, .42, 0], [-.14, .8, 0], .165, .15, RUTA_M); JA.push(boll(.15, -.14, .83, 0, RUTA_M, .85, .55, 1.6));
  for (const s of [-1, 1]) {
    ror([-.1, .455, s * .09], [.36, .47, s * .25], .1, .076, TYG_M); ror([.36, .47, s * .25], [.35, .18, s * .29], .076, .062, TYG_M);
    UTAN.push([boll(.07, .4, .15, s * .3, 0, 1.75, .7, .8), [.13, .12, .13]]);
  }
  ror([-.14, .83, -.22], [-.03, .62, -.34], .07, .066, RUTA_M); ror([-.03, .62, -.34], [.22, .575, -.26], .066, .054, RUTA_M);
  const hand = new THREE.Mesh(HAND, HUD); hand.position.set(.275, .582, -.242); hand.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(.25, -.02, .08).normalize());
  const ihop = lista => {                   // en geometri per tyg, med bildens koordinater kvar
    const g = slaIhop(lista, []), uv = []; for (const d of lista) uv.push(...d.toNonIndexed().attributes.uv.array);
    g.deleteAttribute('color'); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g;
  };
  egenKropp.add(new THREE.Mesh(ihop(JA), JACKA), new THREE.Mesh(ihop(BY), new THREE.MeshLambertMaterial({ map: byxTex() })), new THREE.Mesh(slaIhop(UTAN.map(d => d[0]), UTAN.map(d => d[1])), tradMat), hand);
}
const lina = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(40 * 3), 3)), new THREE.LineBasicMaterial({ color: 0xf1f0e6, transparent: true, opacity: .85 }));
lina.frustumCulled = false; tona(lina.material); scene.add(lina);

// flötet (lite större än i verkligheten så att det syns bra)
const flote = new THREE.Group(), FLOTLJUS = []; let flotFarg = null, flotMorker = 0;
{
  const vit = new THREE.MeshLambertMaterial({ color: 0xf6f3ea }), rod = new THREE.MeshLambertMaterial({ color: 0xd8312a, emissive: 0x3a0806 });
  FLOTLJUS.push([rod, rod.emissive.clone(), new THREE.Color(.85, .14, .08)], [vit, vit.emissive.clone(), new THREE.Color(.42, .42, .36)]);
  const kropp = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12).scale(1, 1.4, 1), vit);
  const topp = new THREE.Mesh(new THREE.SphereGeometry(.071, 16, 8, 0, 6.29, 0, 1.6).scale(1, 1.4, 1), rod);
  topp.position.y = .002;
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(.008, .01, .16, 6).translate(0, .16, 0), rod);
  flote.add(kropp, topp, ant);
  flote.scale.setScalar(1.8);
  flote.children.forEach(speglad);
}
scene.add(flote);
// färgerna spelaren har valt i Ändra utseende (batstil.js). På natten lyser flötet svagt i sina egna färger, ljusa färger mindre än mörka
function fargaFlote() {
  const f = window.BATSTIL && window.BATSTIL.flote(); if (!f || f === flotFarg) return; flotFarg = f;
  FLOTLJUS.forEach(([m, dag, natt], i) => {
    m.color.set(i ? f.botten : f.topp); const { r, g, b } = m.color, ljus = r * .3 + g * .59 + b * .11;
    dag.copy(m.color).multiplyScalar(i ? 0 : .22); natt.copy(m.color).multiplyScalar(klamp(1.35 - ljus, .42, 1)); m.emissive.copy(dag).lerp(natt, flotMorker);
  });
}
// ringar på vattnet
const ringar = [];
for (let i = 0; i < 4; i++) {
  const r = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
  r.renderOrder = 1; tona(r.material); scene.add(r); ringar.push(r);
}
// ---------- vattendropparna ----------
// Varje droppe får sin plats, fart och tid när den föds, och sedan räknar grafikkortet ut hela banan, var den landar och ringen den gör i vattnet.
// Dropparna är klara som vatten: himlen syns upp och ner i dem, kanten är ljus och solen (eller månen) ger en glimt. Ju fortare de far, desto längre är de.
const DROPPAR = 1024, droppar = (() => {
  const g = new THREE.InstancedBufferGeometry(), F = n => new THREE.InstancedBufferAttribute(new Float32Array(DROPPAR * n), n);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
  const plats = F(4), fart = F(4), slut = F(2);         // plats och radie, fart och födelsetid, hur länge den flyger och hur mycket dimma den är (0 = droppe)
  g.setAttribute('aP', plats); g.setAttribute('aV', fart); g.setAttribute('aL', slut);
  const uniforms = { uT: { value: 0 }, uTon: { value: ton }, uSolV: vatten.material.uniforms.uSolV, uSol: { value: SOL } };
  const mat = (vertexShader, fragmentShader) => new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, vertexShader: 'attribute vec4 aP,aV;attribute vec2 aL;uniform float uT;varying vec2 vQ;varying float vA;' + vertexShader, fragmentShader: 'uniform vec3 uTon,uSolV,uSol;varying vec2 vQ;varying float vA;' + fragmentShader });
  const M = m => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.visible = false; scene.add(o); return o; };
  const flyger = M(mat(`varying float vK,vD;varying vec2 vR;
void main(){float s=uT-aV.w,dim=aL.y;
 vec3 v=aV.xyz,p=aP.xyz;if(dim>0.){float b=exp(-5.*s);p+=v*(1.-b)*.2;p.y-=.5*s*s;v*=b;}else{p+=v*s;p.y-=4.9*s*s;v.y-=9.8*s;}
 vec4 m=modelViewMatrix*vec4(p,1.);vec3 f=mat3(modelViewMatrix)*v;float d=max(-m.z,.01);
 vec2 r=f.xy+m.xy/d*f.z;float l=length(r);r=l>.001?r/l:vec2(0.,1.);
 float a=aP.w*(dim>0.?1.+s*5.:1.+.16*sin(s*34.+aP.w*900.)),lang=dim>0.?a:a+min(l*.0085,a*5.);
 vA=step(0.,s)*step(s,aL.x)*smoothstep(.35,.9,d);if(dim>0.)vA*=dim*(1.-s/aL.x)*smoothstep(0.,.06,s);
 vQ=position.xy;vK=lang/a;vR=r;vD=dim;m.xy+=(vec2(r.y,-r.x)*position.x*a+r*position.y*lang)*step(.001,vA);gl_Position=projectionMatrix*m;}`,
  `varying float vK,vD;varying vec2 vR;
void main(){
 if(vD>0.){float a=1.-dot(vQ,vQ);if(a<=0.)discard;gl_FragColor=vec4(vec3(.93,.97,1.)*uTon,a*a*vA);return;}
 float y=vQ.y*vK,e=y-clamp(y,1.-vK,vK-1.),x=vQ.x/mix(1.,mix(.5,1.,smoothstep(-1.,.6,vQ.y)),min(1.,vK-1.));      // smalare bakåt när den far fort
 float r=length(vec2(x,e)),kant=fwidth(r);if(r>1.)discard;
 float z=sqrt(max(0.,1.-r*r)),ljus=pow(1.-z,2.);vec2 q=vec2(vR.y,-vR.x)*x+vR*e;vec3 n=vec3(q,z);
 float klar=smoothstep(.22,.06,kant);               // nära kameran ser man rakt igenom dem, på håll är de mest vita
 vec3 c=mix(mix(vec3(.50,.62,.67),vec3(.32,.44,.48),klar),vec3(.92,.97,1.),clamp(smoothstep(.6-.3*klar,-.5-.3*klar,n.y)+ljus*(.25+.45*klar),0.,1.))*uTon;
 float glimt=pow(max(dot(n,normalize((viewMatrix*vec4(uSol,0.)).xyz+vec3(0.,0.,1.))),0.),26.);
 gl_FragColor=vec4(c+uSolV*glimt*1.5,vA*min(1.,.66-.30*klar+(.35+.25*klar)*ljus+.25*klar*smoothstep(.1,-.8,n.y)+glimt)*smoothstep(1.,1.-max(kant*1.5,.05),r));}`));
  const ringen = M(mat(`void main(){float s=uT-aV.w-aL.x,k=s/.75,d=aL.y>0.||k<0.||k>1.||aP.w<.011?0.:1.;vQ=position.xy;vA=d*(1.-k)*(1.-k);
 vec3 p=vec3(aP.x+aV.x*aL.x,.012,aP.z+aV.z*aL.x);p.xz+=position.xy*d*aP.w*(1.5+11.*sqrt(max(k,0.)));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  `void main(){float r=length(vQ),a=smoothstep(.62,.80,r)*smoothstep(1.,.86,r)+.5*smoothstep(.22,.38,r)*smoothstep(.55,.42,r);if(a<.01)discard;gl_FragColor=vec4(vec3(.88,.95,1.)*uTon,a*vA*.65);}`));
  flyger.renderOrder = 2; ringen.renderOrder = 1;
  let nasta = 0, sist = -1;                             // sist: då är den sista ringen borta
  return {
    ny(x, y, z, vx, vy, vz, r) {          // en droppe med radien r (meter)
      const i = nasta++ % DROPPAR, T = (vy + Math.sqrt(vy * vy + 19.6 * Math.max(0, y))) / 9.8;
      plats.setXYZW(i, x, y, z, r); fart.setXYZW(i, vx, vy, vz, uniforms.uT.value); slut.setXY(i, T, 0); sist = Math.max(sist, uniforms.uT.value + T + .8); nytt();
    },
    dimma(x, y, z, vx, vy, vz, r, tid, tat) { const i = nasta++ % DROPPAR; plats.setXYZW(i, x, y, z, r); fart.setXYZW(i, vx, vy, vz, uniforms.uT.value); slut.setXY(i, tid, tat); sist = Math.max(sist, uniforms.uT.value + tid); nytt(); },
    steg(dt) { if (!flyger.visible) return; if (uniforms.uT.value > sist) { flyger.visible = ringen.visible = false; uniforms.uT.value = 0; sist = -1; plats.array.fill(0); plats.needsUpdate = true; } else uniforms.uT.value += dt; },
  };
  function nytt() { plats.needsUpdate = fart.needsUpdate = slut.needsUpdate = flyger.visible = ringen.visible = true; }
})();
// de flesta dropparna är små, några få är stora
const dropp = (min, max) => min + (max - min) * Math.random() ** 2.4;
const prick = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
// den vita hajen (haj.js) byggs i forbered(), eller när den behövs om det inte är gjort än
let hajen = null;
const byggHaj = () => hajen || (hajen = window.Haj ? window.Haj.bygg3D(THREE, { scene, kamera, speglad, plaska, prick, SOL, OGA, tona }) : null);
// bossen (boss.js), byggs på samma sätt när ett boss-event är igång
let bossen = null;
const byggBoss = () => bossen || (bossen = window.Boss.bygg3D(THREE, { scene, kamera, speglad, plaska, prick, SOL, OGA, tona, skicka: bild => R.initTexture(bild) }));
function plaska(x, y, z, n, kraft) {
  for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, r = Math.random() * kraft; droppar.ny(x, y, z, Math.cos(a) * r, kraft * (1.2 + Math.random() * 1.6), Math.sin(a) * r, dropp(.009, .03) * (.85 + kraft * .2)); }
}

// fisken som dras upp: en siluett i sällsynthetens färg, eller svart med ett frågetecken om arten inte finns i indexet än (samma som i 2D-vyn)
const SIL_FARG = ['#8a96a6', '#2fb35a', '#2a7fd4', '#8a4fd6', '#f07a1e', '#f5c21b', null];
const fiskForm = (() => {
  const s = new THREE.Shape(), L = 1;
  s.moveTo(.5 * L, 0);
  s.quadraticCurveTo(.32 * L, .26 * L, -.12 * L, .17 * L); s.quadraticCurveTo(-.24 * L, .12 * L, -.3 * L, .05 * L);
  s.lineTo(-.5 * L, .22 * L); s.quadraticCurveTo(-.43 * L, 0, -.5 * L, -.22 * L); s.lineTo(-.3 * L, -.05 * L);
  s.quadraticCurveTo(-.24 * L, -.12 * L, -.12 * L, -.17 * L); s.quadraticCurveTo(.32 * L, -.26 * L, .5 * L, 0);
  const f = new THREE.Shape(); f.moveTo(.08, .2); f.quadraticCurveTo(-.02, .36, -.16, .3); f.lineTo(-.14, .16);
  return [s, f];
})();
// en siluett per fisk på kroken (flera fiskar flyger upp efter varandra, den finaste först, som i 2D-vyn)
const fiskG = new THREE.ShapeGeometry(fiskForm);
const frageG = new THREE.PlaneGeometry(.3, .3), frageBild = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.translate(64, 64); B()?.fragetecken?.(x, 116); return new THREE.CanvasTexture(c); })();
const FISKAR = Array.from({ length: 6 }, () => {
  const m = new THREE.Mesh(fiskG, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false, transparent: true })); m.renderOrder = 1;      // genomskinlig bara för att ritas efter allas sken, som annars färgar fiskarna bredvid
  const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: prick, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  g.material.opacity = .55; m.add(g); g.scale.setScalar(2.2); g.position.z = -.01; m.userData.glod = g;
  const f = new THREE.Mesh(frageG, new THREE.MeshBasicMaterial({ map: frageBild, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  m.add(f); f.position.set(.06, 0, .01); f.renderOrder = 1.5; m.userData.frage = f;
  m.visible = false; scene.add(speglad(m)); speglad(g); speglad(f);
  return m;
});
let uppTid = 0, uppFran = null, fiskNu = null;           // uppFran: där fisken bryter ytan, fiskNu: där den drog i linan sist
// Fiskens bana: den slits upp ur vattnet och flyger sedan fritt i en kastbåge fram till mal. u = sekunder sedan den lämnade ytan
// (negativt: den dras upp genom vattnet och får fart), T = så länge flyger den.
function fiskBana(ut, u, T, mal) {
  const h = 1.55, vy = (mal.y + 4 * h) / T, k = u < 0 ? u + u * u / (2 * RYCK.slapp) : u;
  return ut.set(uppFran.x + (mal.x - uppFran.x) * k / T, u < 0 ? vy * k : vy * u - 4 * h * u * u / (T * T), uppFran.z + (mal.z - uppFran.z) * k / T);
}
// fisken landar på durken framför gubben: båten guppar till, och det skvätter upp lite vatten från den
let dunsT = 9;
function duns() { dunsT = 0; const q = lokalt(V3(0, -.8, -1.15)); plaska(q.x, Math.max(.2, q.y), q.z, 26, 1.15); }
const gomFiskar = () => { FISKAR.forEach(m => { m.visible = false; m.userData.ute = false; }); uppFran = null; };
// fisken bryter ytan: en krona av vatten slår ut åt sidorna, en del följer med fisken upp, och det dimmar lite. mot = fiskens fart i sidled, stor = 1 för den första fisken
function brytYtan(x, z, mot, stor) {
  const P = Math.random, slag = (n, ut0, ut1, upp0, upp1, r0, r1, bred, med) => {
    for (let k = 0; k < n * stor; k++) { const a = P() * 6.28, c = Math.cos(a), s = Math.sin(a), q = P(), ut = lerp(ut0, ut1, q); droppar.ny(x + c * bred, 0, z + s * bred, c * ut + mot.x * med, lerp(upp0, upp1, P()) * (1.15 - q * .4), s * ut + mot.z * med, dropp(r0, r1)); }
  };
  slag(96, .5, 1.6, 1.5, 4.3, .012, .042, .12, .12);     // kronan
  slag(46, .05, .4, 2.4, 5.4, .011, .036, .05, .45);     // det som följer med fisken
  slag(70, .2, 2, 1, 4.6, .005, .010, .10, .2);          // fint stänk
  for (let k = 0; k < 16 * stor; k++) { const a = P() * 6.28, r = P(); droppar.dimma(x + Math.cos(a) * r * .15, .03, z + Math.sin(a) * r * .15, Math.cos(a) * r * 2, .6 + P() * 3.4, Math.sin(a) * r * 2, .035 + P() * .04, .35 + P() * .3, .20); }
}
// Vattnet rinner av fisken: dropparna lossnar från kanten, mest från stjärten och längst ner, och har samma fart som den biten av fisken. Därför slungas de iväg
// i bågar när den sprattlar och följer med den framåt, i stället för att falla rakt ner
const fiskKant = fiskForm[0].getPoints(10), STJART = [[-.5, .22], [-.5, -.22]], forrM = new THREE.Matrix4(), kantA = new THREE.Vector3(), kantB = new THREE.Vector3();
function rinner(m, fore, dt, antal) {
  for (let n = Math.floor(antal + Math.random()); n > 0; n--) {
    let q = STJART[n & 1]; const stjart = Math.random() < .55;
    if (!stjart) { let lagst = 1e9; for (let k = 0; k < 2; k++) { const { x, y } = fiskKant[Math.random() * fiskKant.length | 0]; kantA.set(x, y, 0).applyMatrix4(m.matrix); if (kantA.y < lagst) { lagst = kantA.y; q = [x, y]; } } }
    kantA.set(...q, 0).applyMatrix4(m.matrix); kantB.set(...q, 0).applyMatrix4(fore);
    const r = dropp(.006, .022), med = (stjart ? .86 : .62 + r * 10) / dt, s = () => (Math.random() - .5) * (stjart ? .22 : .5);
    const vx = (kantA.x - kantB.x) * med + s(), vy = (kantA.y - kantB.y) * med + s(), vz = (kantA.z - kantB.z) * med + s();
    kantA.lerp(kantB, Math.random());      // var som helst längs vägen sedan förra bilden, annars kommer de i klumpar
    if (kantA.y > 0) droppar.ny(kantA.x, kantA.y, kantA.z, vx, vy, vz, r);
  }
}

// bojarna vid barriären ute till havs
const bojG = new THREE.SphereGeometry(.45, 16, 10);
const bojMat = new THREE.MeshLambertMaterial({ color: 0xd9342b });
let bojarKlara = false;

// ---------- andra spelares båtar (online.js) ----------
// Samma båtar som den egna men glesare byggda och med 2D-vyns bilder, för de ses alltid på håll. I dem sitter en enkel gubbe.
const ANDRA_MAX = 8;                        // de närmaste
const gubbDel = (() => {
  const UPP = new THREE.Vector3(0, 1, 0);
  const ror = (a, b, r0, r1, seg = 4) => {  // rör från a till b
    const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length();
    return new THREE.CylinderGeometry(r1, r0, L, 10, seg).translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UPP, d.normalize())).translate(...a);
  };
  const boll = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 10, 8).scale(sx, sy, sz).translate(x, y, z);
  const RUTIG = null, HUD = [.86, .66, .54], BYXA = [.42, .31, .18], SVART = [.1, .1, .11], GRA = [.68, .7, .72], ROD = [.75, .13, .12];
  // jackan är rutig: varannan ruta i rörens rutnät är mörk
  const bygg = delar => {
    const g = slaIhop(delar.map(d => d[0]), delar.map(d => d[1] || ROD)), c = g.attributes.color.array; let n = 0;
    for (const [geo, farg] of delar) {
      const q = geo.index ? geo.toNonIndexed() : geo, uv = q.attributes.uv.array, antal = q.attributes.position.count;
      if (!farg) for (let k = 0; k < antal; k += 3) {
        const u = (uv[k * 2] + uv[k * 2 + 2] + uv[k * 2 + 4]) / 3, v = (uv[k * 2 + 1] + uv[k * 2 + 3] + uv[k * 2 + 5]) / 3;
        if ((Math.floor(u * 10) + Math.floor(v * 4)) % 2) for (let i = 0; i < 3; i++) c.set([.2, .06, .07], (n + k + i) * 3);
      }
      n += antal;
    }
    return g;
  };
  const kropp = [[ror([0, .28, 0], [-.02, .86, 0], .19, .18), RUTIG], [boll(.2, -.02, .84, 0, .95, .55, 1.3), RUTIG], [boll(.115, .02, 1.08, 0), HUD],
    [new THREE.SphereGeometry(.13, 12, 5, 0, 6.2832, 0, 1.6).translate(.005, 1.1, 0), GRA], [boll(.045, 0, 1.25, 0), ROD]];
  for (const s of [-1, 1]) kropp.push([ror([0, .32, s * .11], [.44, .36, s * .14], .1, .08), BYXA], [ror([.44, .36, s * .14], [.48, .06, s * .15], .08, .06), BYXA], [boll(.08, .53, .06, s * .15, 1.5, .7, .8), SVART]);
  const armar = (h, ax) => [-1, 1].flatMap(s => { const e = [ax, .6, s * .31], [hx, hy, hz] = h(s); return [[ror([-.02, .82, s * .24], e, .075, .065), RUTIG], [ror(e, [hx, hy, hz], .065, .05), RUTIG], [boll(.052, hx, hy, hz), HUD]]; });
  const ara = s => bygg([[ror([0, 0, -s * .75], [0, 0, s * 1.5], .028, .024), [.72, .55, .33]], [new THREE.BoxGeometry(.2, .02, .6).translate(0, 0, s * 1.75), [.78, .6, .36]]]);
  return {
    sitter: bygg([...kropp, ...armar(s => [.38, .5, s * .13], .1)]),
    fiskar: bygg([...kropp, ...armar(s => s > 0 ? [.5, .72, .05] : [.36, .66, .02], .14)]),
    spo: bygg([[ror([-.2, 0, 0], [.28, 0, 0], .019, .017), [.76, .58, .38]], [ror([.01, 0, 0], [.14, 0, 0], .021, .021), SVART], [ror([.28, 0, 0], [1.2, 0, 0], .012, .009), [.09, .5, .52]], [ror([1.2, 0, 0], [2.7, 0, 0], .009, .004), [.09, .5, .52]],
      [ror([.07, -.015, 0], [.06, -.06, 0], .009, .011), SVART], [boll(.034, .05, -.08, 0, 1.25, 1, .8), [.2, .22, .25]], [ror([.08, -.08, 0], [.14, -.08, 0], .029, .027), [.85, .87, .84]], [ror([.05, -.08, 0], [.05, -.08, -.06], .008, .008), GRA]]),
    aror: [ara(-1), ara(1)],
  };
})();
const gubbMat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true });
const skumMat = new THREE.MeshBasicMaterial({ map: prick, transparent: true, depthWrite: false });
const skumG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
{ // osynliga exemplar, så att grafikprogrammen byggs i förväg (forbered)
  const a = new THREE.Mesh(gubbDel.sitter, gubbMat), b = new THREE.Mesh(skumG, skumMat); a.visible = b.visible = false; scene.add(a, b);
}
// skrovet på andras båtar: mjuka sidor som smalnar av mot vattnet, och en reling runt kanten
function skrovForm(hk, mitt) {
  const { w, h, H } = hk, CMm = B().CM * U, STEG = 6, kol = [];
  for (let i = 0; i < w; i += STEG) {
    let a = -1, b = -1;
    for (let j = 0; j < h; j++) if (H[j * w + i] >= 0) { if (a < 0) a = j; b = j; }
    if (a < 0) continue;
    let topp = 0; for (let k = 0; k < 9; k++) for (const j of [a + k, b - k]) if (j >= a && j <= b) topp = Math.max(topp, H[j * w + i]);
    kol.push([i, a, b, topp]);
  }
  const jamn = (n, c) => { let q = 0, m = 0; for (let k = -2; k <= 2; k++) { const r = kol[n + k]; if (r) { q += r[c]; m++; } } return q / m; };
  const pos = [], uv = [], sida = [], idx = [], N = 5, sista = kol.length - 1;
  const rad = (i, z, zi, y) => {                       // en rand av punkter: relingens insida, kant, och ner längs sidan
    const X = (i + .5 - mitt) * CMm, inat = zi < z ? -1 : 1, u = (i + .5) / w, v = 1 - (z + inat * 7 + .5) / h, zz = q => (q + .5 - h / 2) * CMm;
    for (const [q, yy] of [[z + inat * 9, y + .012], [z, y + .012], [z, y - .02], [z + (zi - z) * .06, y * .45], [z + (zi - z) * .24, -.1]]) { sida.push(klamp((i + .5 - mitt + 205) / 425, .002, .998), pos.length / 3 % 5 < 2 ? 0 : 1.005 + .99 * klamp((yy + .1) / (y + .1), 0, 1)); pos.push(X, yy, zz(q)); uv.push(u, v); }
  };
  for (let n = 0; n <= sista; n++) {
    const kant = n < 2 || n > sista - 2, a = kant ? kol[n][1] : jamn(n, 1), b = kant ? kol[n][2] : jamn(n, 2), y = jamn(n, 3) / 100 - .1, m = (a + b) / 2;
    rad(kol[n][0], a, m, y); rad(kol[n][0], b, m, y);
  }
  for (let n = 0; n < sista; n++) for (let s = 0; s < 2; s++) for (let k = 0; k < N - 1; k++) {
    const p = (n * 2 + s) * N + k, q = p + 2 * N;
    idx.push(p, p + 1, q, q, p + 1, q + 1);
  }
  const g0 = pos.length / 3;                            // akterspegeln
  for (const s of [0, 1]) for (const k of [2, 4]) { const p = (s * N + k) * 3; pos.push(pos[p], pos[p + 1], pos[p + 2]); uv.push(uv[0] + .012, .5 + (s ? -.2 : .2)); sida.push(.01, k === 2 ? 1.99 : 1.01); }
  idx.push(g0, g0 + 1, g0 + 2, g0 + 2, g0 + 1, g0 + 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('sida', new THREE.Float32BufferAttribute(sida, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// insidan slutar en bit in under relingen, annars sticker den glesa ytans hack ut genom skrovet
function utanKant({ w, h, H }) {
  const K = H.slice();
  for (let i = 0; i < w; i++) {
    let a = 0, b = h - 1; while (a < h && H[a * w + i] < 0) a++; while (b > a && H[b * w + i] < 0) b--;
    for (let k = 0; k < 6; k++) for (const j of [a + k, b - k]) if (j >= 0 && j < h) K[j * w + i] = -1;
  }
  return { w, h, H: K };
}
// båtarna i de andra världarna: skroven byggs av samma konturer som i bat3d.js, men glesare. -> [insidan, skrov ...]
async function andraForm(typ) {
  const m = await window.BAT3D.matt(typ.id, 0), so = typ.bygg, sk = B().CM * U * 100, { form } = m, ut = [batForm(utanKant(m.hk), typ.mitt, 4).g];
  for (const [i, kontur] of (form.skrov || [form.kontur]).entries()) {
    const K = window.BAT3D.konturen(kontur.filter((_, k) => k % 5 === 0)), s = i && so.fler ? { ...so, ...so.fler } : so;
    for (const [n, g] of [window.BAT3D.reling(K, s.list.filter((_, k, l) => k % 2 === 0 || k === l.length - 1)), window.BAT3D.skrov(K, s)].entries()) {
      const p = g.attributes.position, u = g.attributes.uv, sida = [], uv = [];
      for (let k = 0; k < p.count; k++) { const x = p.getX(k) * 100, z = p.getZ(k) * 100; sida.push(klamp((x + 205) / 425, .002, .998), n ? 1.005 + .99 * klamp(u.getY(k), 0, 1) : 0); uv.push((x * .94 - form.x0) / form.w, 1 - (z * .86 + form.h / 2) / form.h); }
      g.setAttribute('sida', new THREE.Float32BufferAttribute(sida, 2)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.deleteAttribute('uv1'); g.scale(sk, 1, sk); ut.push(g);
    }
  }
  return ut;
}
// taket, masten och annat på dem, som en enda form i spelarens färg
const andraDelar = new Map();
function delForm(typ, stil) {
  const k = typ.id + '|' + stil.farg; let p = andraDelar.get(k); if (p) return p;
  andraDelar.set(k, p = Promise.all([window.BAT3D.delar(typ.id, { fin: .4, stil: BS.FARGER.find(f => f.id === stil.farg) }), import('./varldar/batdelar.js' + new URL(import.meta.url).search)]).then(([d, V]) => { const g = V.enkel(d), sk = B().CM * U * 100; g.scale(sk, 1, sk); return g; })); return p;
}
const andraTyp = new Map(), andraBild = new Map(), andraMod = new Map();
const batTex = src => { let t = andraBild.get(src); if (!t) { t = hamtaBild(src, x => R.initTexture(x)); t.anisotropy = 4; andraBild.set(src, t); } return t; };
function batTyp(typ) {                      // båtens form, delas av alla som har samma båt
  let d = andraTyp.get(typ.bild);
  if (!d) {
    andraTyp.set(typ.bild, d = { form: null });
    batTex(typ.bild); if (typ.ror) batTex(typ.ror);
    if (typ.bygg) andraForm(typ).then(f => { d.form = f; }).catch(() => {});
    else lasHojdkarta(batFil(typ, '-hojd.png')).then(hk => { if (hk) d.form = [batForm(utanKant(hk), typ.mitt, 4).g, skrovForm(hk, typ.mitt)]; });
  }
  return d;
}
function nyAndra(typ, o) {
  const g = new THREE.Group(), ut = o.utseende, mat = batMat(batTex(typ.bild), typ.bygg ? +!!typ.bygg.plank : typ.motor ? 0 : 1), gm = gubbMat.clone(), sm = skumMat.clone(), form = batTyp(typ).form;
  const M = (geo, m) => { const o = new THREE.Mesh(geo, m); o.renderOrder = 1; return o; };
  const a = { typ, g, mat, gm, sm, gubbe: M(gubbDel.sitter, gm), spo: M(gubbDel.spo, gm), aror: gubbDel.aror.map(x => M(x, gm)), skum: M(skumG, sm) };
  tona(sm); a.gubbe.scale.setScalar(1.12); a.spo.position.set(.47, .74, .03); a.gubbe.add(a.spo);
  a.skum.position.set(-2.6, .02, 0); a.skum.scale.set(7, 1, 3.2);
  a.bat = new THREE.Group(); a.bat.add(...form.map(x => new THREE.Mesh(x, mat)), a.gubbe, ...a.aror);
  g.add(a.bat, a.skum); scene.add(g);
  if (typ.bygg) {                           // delarna som sticker upp, och färgen på sidan även utan eget utseende
    const stil = BS.stilAv(ut ? ut.kod : ''); mala(mat, sidTex(typ.id, stil)); delForm(typ, stil).then(f => { if (!a.borta) { a.dm = gubbMat.clone(); a.dm.side = THREE.DoubleSide; a.dm.opacity = 0; a.bat.add(M(f, a.dm)); } }).catch(() => {});
  }
  if (ut) {                                 // eget utseende: skrovets bild, färgen på sidan och sakerna
    a.ut = ut; a.stil = BS.stilAv(ut.kod); mala(mat, sidTex(typ.id, a.stil)); if (ut.skrov) { a.tex = bildTex(ut.skrov); a.tex.anisotropy = 4; }
    if (allaSakerna(a.stil)) window.BAT3D.matt(typ.id, 0).then(m => window.BATSAKER.iSpeletGles(m, a.stil, B().CM * U * 100, batTex)).then(s => { if (a.borta) s.slang(); else { a.saker = s; a.bat.add(s.g); } }).catch(() => {});
  }
  return a;
}
function slangAndra(id, a) { a.borta = true; if (a.saker) a.saker.slang(); if (a.tex) a.tex.dispose(); scene.remove(a.g); a.mat.dispose(); a.gm.dispose(); if (a.dm) a.dm.dispose(); a.sm.dispose(); tonade.delete(a.sm); andraMod.delete(id); }
function uppdateraAndra(t) {
  const O = window.Online, kx = kamera.position.x, kz = kamera.position.z, avst = o => Math.hypot(o.plats.x * U - kx, o.plats.y * U - kz);
  const lista = O && O.andra.size ? [...O.andra.values()].filter(o => o.plats && batTyp(o.typ).form).sort((a, b) => avst(a) - avst(b)).slice(0, ANDRA_MAX) : [];
  for (const [id, a] of andraMod) if (!lista.some(o => o.id === id && o.typ === a.typ && (o.utseende || null) === (a.ut || null))) slangAndra(id, a);
  const CMm = B().CM * U; let nya = 0;
  for (const o of lista) {
    let a = andraMod.get(o.id); if (!a) { if (nya++) continue; andraMod.set(o.id, a = nyAndra(o.typ, o)); }      // högst en ny båt per bild, så att det inte hackar
    const f = o.fiske, fas = f.fas, eka = !o.typ.motor, ror = fas === 'ror', T = t + (parseInt(o.id, 36) % 100) / 10;
    a.undan = klamp((a.undan || 0) + (window.Boss && window.Boss.ivagen(o.plats.x, o.plats.y) ? 1 : -1) * (t - (a.t ?? t)) / .7, 0, 1); a.t = t;     // en båt mitt i kampen mot en boss tonas bort
    const ton = Math.max(0, o.alfa) * (1 - a.undan); a.g.visible = ton > .01;
    a.mat.uniforms.uTon.value = a.gm.opacity = ton; if (a.dm) a.dm.opacity = ton;
    a.mat.uniforms.map.value = a.tex || batTex(ror && o.typ.ror || o.typ.bild);
    if (a.stil) { const k = morker(); lys(a.mat, a.stil, k, (o.typ.bygg ? 2.2 : 2.14) * CMm * 100); if (a.saker) a.saker.steg(kamera.rotation.y - a.g.rotation.y, ton, k, a.mat.uniforms.uDag.value); }
    a.g.position.set(o.plats.x * U, 0, o.plats.y * U); a.g.rotation.y = -o.plats.h;
    a.bat.position.y = Math.sin(T * 2.3) * .03; a.bat.rotation.set(Math.sin(T * 1.3) * .03 + Math.sin(T * 2.7) * .012, Math.sin(T * 1.9) * .018, Math.sin(T * 1.1) * .012);
    // gubben sitter där han sitter i 2D-vyn (bat.js): ror baklänges, styr vid motorn eller fiskar åt sidan
    const fiskar = !ror && fas !== 'sitter', ak = B().akPos(o.typ), r = ror ? ak.r : o.sida.r, paddel = o.typ.paddel;
    a.gubbe.geometry = fiskar ? gubbDel.fiskar : gubbDel.sitter;
    a.gubbe.position.x = (ror ? ak.x : o.sida.x) * CMm; a.gubbe.position.z = ror ? ak.y * CMm : 0; a.gubbe.rotation.set(0, -r, ror && eka ? Math.sin(f.rodd * 6.2832) * .14 : 0);
    a.spo.visible = fiskar; a.gubbe.visible = !(ror && o.typ.inne);      // inne: han står i styrhytten medan båten åker
    if (fiskar) a.spo.rotation.set(0, 0, fas === 'siktar' ? lerp(.5, 2.1, Math.min(1, f.t / .7)) : fas === 'kastar' ? lerp(2.1, .3, Math.min(1, f.t / .45)) : fas === 'drillar' ? .75 + Math.sin(T * 9) * .06 : fas === 'upp' ? lerp(.75, 2.15, mjuk(Math.min(1, f.t / .45))) : .35 + Math.sin(T * .8) * .015);
    a.aror.forEach((m, i) => {
      m.visible = ror && eka && !(paddel && i); if (!m.visible) return;
      if (paddel) { const v = f.rodd * 6.2832; m.position.set(.5 + Math.cos(v) * .3, .62 + Math.max(0, Math.sin(v)) * .16, .42); m.rotation.set(1.05, 0, Math.cos(v) * .35, 'YXZ'); return; }      // en paddel på höger sida
      const s = i ? 1 : -1, v = f.rodd * 6.2832;
      m.position.set(-.55, .5, s * 1); m.rotation.set(s * (.2 - Math.max(0, Math.sin(v)) * .22), s * Math.cos(v) * .45, 0, 'YXZ');
    });
    const fart = Math.min(1, o.v / 190); a.skum.visible = fart > .05; a.sm.opacity = fart * .5 * ton;
  }
}
// medan man åker båt: läs in båtarna som finns i närheten, så att de är klara när man kastar
function forberedAndra() { if (window.Online) for (const o of window.Online.andra.values()) if (!andraTyp.has(o.typ.bild)) { batTyp(o.typ); return; } }

// ---------- skeppet och bryggan till de andra världarna (resa.js) ----------
// Byggs första gången man är i närheten av en brygga, av samma modell som bilderna på kartan (varldar/skepp.js). Finns bara när det finns fler världar än Norden.
let resan = null;
function byggResan() {
  const V = window.VARLD, RE = window.RESA, b = B(); if (resan || !V || !V.flera || !RE || !RE.BRYGGOR.some(q => Math.hypot(q.sx - b.bat.x, q.sy - b.bat.y) < 9000)) return;
  resan = { par: [] };
  import('./varldar/skepp.js' + new URL(import.meta.url).search).then(async S => {
    const vila = () => new Promise(r => setTimeout(r, 0)), mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, color: new THREE.Color(1.32, 1.3, 1.27) }), glas = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0 }), former = {};
    for (const namn of ['brygga', 'skepp']) { await vila(); const g = S[namn]({ fin: .3 }), lyser = m => !!m.userData.lyser || !!m.userData.ljus; await vila(); former[namn] = [S.enkel(g, m => !lyser(m)), S.enkel(g, lyser)]; g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); }
    for (const q of RE.BRYGGOR) {
      const G = namn => { const g = new THREE.Group(); former[namn].forEach((f, i) => g.add(speglad(new THREE.Mesh(f, i ? glas : mat)))); scene.add(g); return g; }, br = G('brygga'), sk = G('skepp');
      br.position.set(q.x * U, 0, q.y * U); br.rotation.y = -q.v; sk.position.set(q.sx * U, 0, q.sy * U); resan.par.push({ q, br, sk });
    }
    resan.glas = glas;
  }).catch(() => { resan = null; });
}
function uppdateraResan(t) {
  if (!resan) return; const k = morker(), x = kamera.position.x, z = kamera.position.z; if (resan.glas) resan.glas.emissive.setRGB(k, k * .72, k * .36);      // det lyser i fönstren på natten
  for (const { q, br, sk } of resan.par) { br.visible = sk.visible = Math.hypot(sk.position.x - x, sk.position.z - z) < 420; sk.position.y = Math.sin(t * .9) * .05; sk.rotation.set(Math.sin(t * .7) * .008, -q.sv, Math.sin(t * .55 + 1) * .004); }
}

// ---------- världens eget påhitt (varldar/<id>/twist.js) ----------
// TWIST.bygg3D(THREE, h) ger { uppdatera(t, h) }, byggs i lugn och ro medan man åker båt och ritas bara när man fiskar
let twisten = null;      // och vattenfallen, vraken och vulkanen (MARKEN, varldar/fall.js och vrak.js), som har samma krokar
function byggTwist() {
  if (twisten) return; const h = { R, scene, kamera, speglad, avspegla: o => speglas.delete(o), plaska, prick, SOL, OGA, U, tona, natur, vatten, morker, skicka: bild => R.initTexture(bild), hojdVid: (x, y) => hojdVid(x, y) };
  twisten = [window.TWIST, ...(window.MARKEN || [])].filter(T => T && T.bygg3D).map(T => T.bygg3D(THREE, h)).filter(Boolean);
}

// ---------- läge ----------
const POV = { aktiv: false, tacker: false };
window.POV3D = POV;
// lage: 'av' (bara 2D), 'zoom' (2D-vyn zoomar in, 3D förbereds), 'dyk' (kameran dyker ner), 'inne' (gubbens ögon), 'upp' (kameran stiger upp igen)
let lage = 'av', foreLage = 'av', p = 0, alfa = 0, zoomT = 0, fore = 0, fasFore = '', fasT = 0, stodMal = null;
let stod = null;                            // där gubben sitter och åt vilket håll han tittar, låst under hela kastet
let floteMal = null, sanktFlote = 0;
const vinkel = a => { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; };
const FISKE = { siktar: 1, kastar: 1, vantar: 1, napp: 1, drillar: 1, upp: 1, haj: 1, boss: 1 };

function storlek() {
  const w = scen.clientWidth, h = scen.clientHeight;
  const dpr = film && film.igang ? film.dpr(w, h) : Math.min(1.5, devicePixelRatio || 1);
  R.setPixelRatio(dpr); R.setSize(w, h, false);
  kamera.aspect = w / h;
  kamera.fov = w < h ? 68 : 52;              // stående skärm: lite vidare, så att relingen och spöet syns
  kamera.updateProjectionMatrix();
  const bw = Math.max(1, Math.round(w * dpr / 2)), bh = Math.max(1, Math.round(h * dpr / 2));
  if (!film || !film.igang) spegel.setSize(bw, bh);
  if (film) film.storlek(Math.round(w * dpr), Math.round(h * dpr));
  vatten.material.uniforms.uRes.value.set(w * dpr, h * dpr);
  SU.uPx.value = 1.1 * Math.tan(THREE.MathUtils.degToRad(kamera.fov) / 2) / Math.max(1, h * dpr);      // en halv pixel på en meters håll
  return { w, h };
}
let mat = { w: 1, h: 1 };
new ResizeObserver(() => { if (scen.clientWidth && scen.clientHeight) mat = storlek(); }).observe(scen);      // 0 = en annan flik är framme

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3();
// ---------- dag och natt (dygn.js) ----------
// Solen går ner, månen och stjärnorna kommer fram, och allt ljus i scenen följer med. Mitt på dagen är alla värden exakt de som står här
// i koden i övrigt. SOL är åt det håll ljuset kommer från just nu: solen, eller månen när solen är nere.
// Listorna är [dag, solnedgång, natt].
const C3 = (...x) => x.map(v => new THREE.Color(...v));
const LJUS = {
  topp: C3([.33, .58, .89], [.27, .34, .62], [.035, .065, .17]), hor: C3([.80, .89, .96], [.98, .70, .52], [.15, .22, .38]), under: C3([.72, .80, .86], [.62, .52, .54], [.07, .11, .19]),
  moln: C3([1, 1, 1], [1, .76, .66], [.24, .31, .46]), molnS: C3([.78, .83, .90], [.60, .47, .58], [.11, .15, .27]),
  himmel: C3([0xdb / 255, 0xea / 255, 1], [1, .80, .74], [.50, .66, 1]), mark: C3([0x5a / 255, 0x6b / 255, 0x4a / 255], [.40, .33, .32], [.24, .33, .46]),
  sol: C3([1, 0xf4 / 255, 0xe0 / 255], [1, .62, .34], [.62, .75, 1]),
};
if (natur.VN) for (const k in natur.VN.himmel) LJUS[k] = C3(...natur.VN.himmel[k]);      // himlen i de andra världarna
const blanda = (ut, [d, s, n], sk, mo) => ut.copy(d).lerp(s, sk).lerp(n, mo);
const SJALVLJUS = [JACKA, ...arm.children.map(o => o.material).filter(m => m !== JACKA)].map(m => [m, m.emissive.clone()]);
let ljusVid = '';
const REGNGRA = { uTopp: new THREE.Color(.36, .41, .47), uHor: new THREE.Color(.60, .65, .69), uMoln: new THREE.Color(.62, .66, .70), uMolnS: new THREE.Color(.34, .38, .43) }, REGNNATT = [.22, .29, .44], grann = new THREE.Color();      // REGNNATT: molnen är mörkblå på natten, inte svarta
const regnet = window.VADER && window.VADER.bygg3D(THREE, scene);
function uppdateraLjus() {
  const N = window.DYGN; if (!N) return;
  const VA = window.VADER, plats = B().bat, regn = VA ? VA.regn : 0, norr = VA ? VA.norrPa(plats.x, plats.y) : 0;
  const mo = N.morker, sk = N.skymning * (1 - mo * .5), nyckel = N.tid.toFixed(3) + '|' + regn.toFixed(2) + '|' + norr.toFixed(2); if (nyckel === ljusVid) return;
  ljusVid = nyckel;
  const u = himmel.material.uniforms, v = vatten.material.uniforms, natt = N.sol[1] < 0 && N.manljus > 0, styrka = natt ? N.manljus : N.solljus;
  for (const [a, b] of [['uTopp', 'topp'], ['uHor', 'hor'], ['uUnder', 'under'], ['uMoln', 'moln'], ['uMolnS', 'molnS']]) blanda(u[a].value, LJUS[b], sk, mo);
  if (regn > 0) for (const a in REGNGRA) { const c = REGNGRA[a]; u[a].value.lerp(grann.setRGB(c.r * lerp(1, REGNNATT[0], mo), c.g * lerp(1, REGNNATT[1], mo), c.b * lerp(1, REGNNATT[2], mo)), regn); }      // grå himmel när det regnar (vader.js)
  scene.fog.color.copy(HORISONT);                         // uHor och vattnets dimma är samma färg som HORISONT
  u.uSol.value.fromArray(N.sol); u.uMane.value.fromArray(N.mane); u.uNatt.value = mo; u.uKant.value = sk;
  u.uSolF.value.set(1, .93 - .30 * sk, .78 - .50 * sk).multiplyScalar(sstep(-.12, .02, N.sol[1]) * (1 - .45 * sk) * (1 - regn));
  SOL.fromArray(natt ? N.mane : N.sol); sol.position.copy(SOL).multiplyScalar(100);
  if (sol.position.y < 18) sol.position.y = 18;           // aldrig helt längs marken, då hade allt blivit randigt
  blanda(sol.color, LJUS.sol, sk, natt ? 1 : 0); sol.intensity = 1.25 * styrka * (natt ? .5 : 1) * (1 - .8 * regn);
  blanda(himmelsljus.color, LJUS.himmel, sk, mo); blanda(himmelsljus.groundColor, LJUS.mark, sk, mo); himmelsljus.intensity = lerp(1.25, .98, mo) * (1 + .15 * sk);
  v.uSolV.value.set(1, .95 - .28 * sk, .82 - .42 * sk).multiplyScalar(natt ? 0 : styrka); if (natt) v.uSolV.value.set(.55, .68, .95).multiplyScalar(styrka); v.uSolV.value.multiplyScalar(1 - .9 * regn);
  natur.ljus(sk, mo, styrka, natt, N.tid, regn, norr);
  for (const [m, bas] of tonade) m.color.setRGB(bas.r * ton[0], bas.g * ton[1], bas.b * ton[2]);
  for (const [m, bas] of SJALVLJUS) m.emissive.setRGB(bas.r * ton[0], bas.g * ton[1], bas.b * ton[2]);
  // flötet lyser svagt av sig självt i mörkret, som ett riktigt nattflöte, så att man alltid ser det
  flotMorker = mo; FLOTLJUS.forEach(([m, dag, n]) => m.emissive.copy(dag).lerp(n, mo));
}
function lokalt(v) { return v.clone().applyQuaternion(kamera.quaternion).add(kamera.position); }
// kroppen är vänd mot kroken även när man tittar åt ett annat håll (gyro.js). Spöet och armen sitter fast i den, inte i blicken.
const HALS = V3(0, .06, -.1), kropp = new THREE.Group(); kropp.rotation.order = 'YXZ';
function fastIKroppen(v) { return v.clone().applyQuaternion(kropp.quaternion).add(kropp.position); }

// ---------- fotot av 2D-vyn: gör bytet mellan 2D och 3D osynligt ----------
// I bytet ritas exakt det som 2D-vyn visar på en platt bild i vattenytan, och 3D-kameran står rakt ovanför
// på den höjd där bilden fyller skärmen. Då ser 3D-vyn i början (och slutet) ut precis som 2D-vyn, och
// bilden tonas bort medan kameran dyker ner, så att 3D-världen (träd, båtens sidor) växer fram ur den.
const fotoCv = document.createElement('canvas'), fotoX = fotoCv.getContext('2d');
const fotoTex = new THREE.CanvasTexture(fotoCv);
fotoTex.minFilter = THREE.LinearFilter; fotoTex.generateMipmaps = false;
const foto = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: fotoTex, transparent: true, depthTest: false, depthWrite: false, fog: false }));
foto.renderOrder = 999; foto.frustumCulled = false; foto.visible = false; scene.add(foto);
let fotoMitt = null;
function taFoto() {
  B().ritaNu(fore);                        // se till att 2D-vyn är ritad i just den här bilden
  const b = B(), g = document.getElementById('batGL'), o = document.getElementById('batCanvas');
  if (!g.width || !g.height) return;
  if (fotoCv.width !== g.width || fotoCv.height !== g.height) { fotoCv.width = g.width; fotoCv.height = g.height; fotoTex.dispose(); }
  fotoX.drawImage(g, 0, 0); fotoX.drawImage(o, 0, 0, g.width, g.height);
  fotoTex.needsUpdate = true;
  // världsrektangeln som 2D-vyn visar just nu (bat.js: skärmpunkt -> värld)
  const S = b.skala, c = b.tillVarld(b.W / 2, b.H / 2);
  const w = b.W / S * U, h = b.H / S * U;
  fotoMitt = { x: c.x * U, y: c.y * U, hM: h / 2 / Math.tan(THREE.MathUtils.degToRad(kamera.fov) / 2) };
  foto.position.set(fotoMitt.x, 0, fotoMitt.y); foto.scale.set(w, 1, h);
}
function laseStod(mjukt) {      // mjukt: kameran vrider sig dit (nytt kast medan man redan är i 3D-vyn)
  const b = B(), fp = b.fiskPos, bat = b.bat, CMm = b.CM * U;   // meter per cm
  const c = Math.cos(bat.h), s = Math.sin(bat.h);
  const lx = fp.x * CMm, ly = fp.y * CMm;
  const x = bat.x * U + c * lx - s * ly, y = bat.y * U + s * lx + c * ly;
  const a = bat.h + fp.r;
  // ögonen lite in mot båtens mitt (han sitter på toften), så att relingen syns nertill
  stodMal = { x: x - Math.cos(a) * .2, y: y - Math.sin(a) * .2, a };
  if (!mjukt || !stod) stod = { ...stodMal };
  // flötet landar en bit ut (längre än i 2D-vyn så att det syns bra mot horisonten), men aldrig på land
  // och lite till vänster om dit man tittar, så att det inte hamnar bakom spöet
  let avst = 9; const dit = d => [x + Math.cos(a - .13) * d, y + Math.sin(a - .13) * d];
  while (avst > 3 && b.strand(...dit(avst).map(v => v / U)) * U < 1.2) avst -= 1;
  const [flx, fly] = dit(avst); floteMal = { x: flx, y: fly }; fargaFlote();
  if (skogJobb && Math.hypot(skogJobb.x - x, skogJobb.y - y) <= 60) klart(skogJobb.steg);   // på gång redan: gör klart
  skogJobb = null;
  if (!skogVid || Math.hypot(skogVid.x - x, skogVid.y - y) > 60) klart(byggSkog(x, y));
  valjSkog(x, y, a);
  // vattnets färg i området där man fiskar (samma nyans som i 2D-vyn)
  const ny = karta('nyans', bat.x, bat.y);
  if (PIX.nyans) vatten.material.uniforms.uDjupF.value.setRGB(ny[0], ny[1], ny[2]);
  if (natur.vattenVid) natur.vattenVid(bat.x * U, bat.y * U);
}
// våghöjd vid flötet (enkla dyningar, ungefär som vattnets normalkarta)
const vag = (x, y, t) => Math.sin(x * .9 + t * 1.6) * .025 + Math.sin(y * 1.3 - t * 1.25) * .02 + Math.sin((x + y) * 2.1 + t * 2.4) * .01;

let spoRest = null, drillade = [.78, .32, -.1], ryck = 0;      // drillade: spöet i slutet av drillningen, ryck: 0–1, hur långt bakåt över axeln spöet är draget
// När fisken slits upp ur vattnet rycker gubben spöet hårt bakåt över axeln (Melvin 2026-12-22). Rörelsen är en fjäder: snabb, lite för
// långt och tillbaka. vinkel: 0 = rakt fram, 1,57 = rakt upp. tyngd: hur mycket mer spöet böjs av fisken, som mest efter topp sekunder. Med
// större tyngd dras toppen neråt innan spöet far upp, och det ska den inte (Melvin). slapp: då lämnar fisken vattnet. hand och staende
// (stående skärm): var handen hamnar, [högst så långt åt höger, andel av halva skärmbredden, höjd, avstånd framåt].
const RYCK = { vinkel: 2.35, sid: .12, fart: 7, studs: .6, tyngd: .65, topp: .2, slapp: .15, hand: [.27, .8, .02, .44], staende: [.27, .86, -.12, .46] };
const ryckVid = ft => { const { fart, studs } = RYCK, d = Math.sqrt(1 - studs * studs), a = fart * d * ft; return 1 - Math.exp(-studs * fart * ft) * (Math.cos(a) + studs / d * Math.sin(a)); };
const HAND_S = .245;                        // var på spöet handen håller (meter från knoppen)
function uppdateraSpo(t, dt, fas, ft, bort, ner) {       // bort: hur långt från kroken man tittar (radianer), ner = 0–1: gubben tappar spöet neråt (hajen)
  // spöet i kroppens koordinater: handtaget nere till höger, toppen ut och upp mot vattnet
  // handtaget så långt ut till höger som skärmen tillåter (stående mobil är smal)
  const th = Math.tan(THREE.MathUtils.degToRad(kamera.fov) / 2), tw = th * kamera.aspect;
  const grepp = V3(Math.min(.22, .6 * tw * .62), -Math.min(.36, .6 * th * .5), -.6);
  grepp.y -= ner * 2.6;
  let lyft = .55, sid = -.12, bojd = 0;
  if (fas === 'siktar') { const k = mjuk(klamp(ft / .7, 0, 1)); lyft = lerp(.55, 1.9, k); sid = lerp(-.12, .02, k); }
  else if (fas === 'kastar') { const k = mjuk(klamp(ft / .45, 0, 1)); lyft = lerp(1.9, .38, k); sid = lerp(.02, -.15, k); }
  else if (fas === 'vantar' || fas === 'napp') { lyft = .42 + Math.sin(t * .8) * .012; sid = -.15; }
  else if (fas === 'drillar') { lyft = .78 + Math.sin(t * 6.1) * .05; bojd = .32 + Math.sin(t * 9.3) * .07; sid = -.1 + Math.sin(t * 3.7) * .08; drillade = [lyft, bojd, sid]; }
  else if (fas === 'upp') {                 // spöet böjs hårt av fiskens tyngd innan den släpper vattnet, och rätas ut när den flyger
    [lyft, bojd, sid] = drillade;
    const k = ft / RYCK.topp; bojd = bojd * Math.exp(-6 * ft) + RYCK.tyngd * k * k * Math.exp(2 - 2 * k);
  }
  else if (fas === 'boss') ({ lyft, bojd, sid } = window.Boss.spo(t));
  ryck = fas === 'upp' ? ryckVid(ft) * (1 - .14 * mjuk(klamp(ft - .6, 0, 1))) : ryck < .002 ? 0 : ryck * Math.exp(-dt * 3.5);      // efteråt sänks det lugnt igen
  if (fas === 'boss' && window.Boss.strid && (window.Boss.strid.saga || window.Boss.strid.lage === 'entre')) spoRest = [lyft - .55, sid + .12];      // en sagofisk hänger i luften och spöet är ur vägen: det lyfts lugnt igen när den är uppe
  else if (spoRest) { const k = Math.exp(-dt * 2.4); spoRest = spoRest.map(x => x * k); lyft += spoRest[0]; sid += spoRest[1]; if (Math.abs(spoRest[0]) < .002) spoRest = null; }
  // draget bakåt: spöet vrids uppåt och förbi lodrätt, och handen följer med upp till axeln
  const v0 = Math.atan(lyft), vrid = ryck * (RYCK.vinkel - v0 + (fas === 'upp' ? Math.sin(t * 5.3) * .012 : 0)), m = Math.hypot(1, lyft), [hx, hk, hy, hz] = kamera.aspect < 1 ? RYCK.staende : RYCK.hand;
  if (ryck) grepp.lerp(V3(Math.min(hx, hk * tw * hz), hy, -hz), ryck);
  const dir = V3(lerp(sid, RYCK.sid, ryck), m * Math.sin(v0 + vrid), -m * Math.cos(v0 + vrid)).normalize(), start = grepp.clone().addScaledVector(dir, -.35), L = SM.LANG;
  // under last dras toppen ner mot linan. Handtaget står nästan rakt och böjen blir större ju längre ut man kommer
  bojd *= spoNu.bojning; const tung = fas === 'upp' ? Math.max(0, bojd - .45) : 0;      // hårdare böjt än när man drillar: böjen går längre ner och toppen kommer närmare
  const ned = V3(0, -bojd * 1.1, -bojd * .2).applyAxisAngle(V3(1, 0, 0), vrid).addScaledVector(dir, -.45 * tung * tung), topp = start.clone().addScaledVector(dir, L).add(ned);
  const p1 = start.clone().addScaledVector(dir, L / 3), p2 = start.clone().addScaledVector(dir, L / 1.5).addScaledVector(ned, .16 + .15 * tung);
  [start, p1, p2, topp].forEach((q, i) => SU['u' + 'ABCD'[i]].value.copy(fastIKroppen(q)));
  const UPP = V3(0, 1, 0);
  const kb = sstep(.12, .55, bort);          // så mycket man tittar runt
  if (SU.uUpp) SU.uUpp.value.set(0, 1, 0).applyAxisAngle(V3(1, 0, 0).applyQuaternion(kropp.quaternion), vrid);      // rullen sitter kvar på samma sida av spöet när det går förbi lodrätt
  SU.uRull.value = spoNu.rull * (1 - 2.6 * ryck);      // en haspelrulle vrids undan utåt, annars hänger den framför fisken
  SU.uKap.value = lerp(.16, 0, sstep(.55, .95, ryck)); SU.uT.value = t;      // spöets ände bakom handen kapas, annars sticker den ut genom armen. När spöet är draget bakåt syns den, för då pekar den ut mot vattnet
  // rullen vevar in lina medan man drar
  const vevar = fas === 'drillar' ? 8 + Math.sin(t * 2.6) * 4 : fas === 'boss' && window.Boss.strid && window.Boss.strid.lage === 'drar' ? 11 : 0;
  vevFart += (vevar - vevFart) * Math.min(1, dt * 7); SU.uVev.value = (SU.uVev.value + vevFart * dt) % 6.2832;
  // armen och handen som håller handtaget
  const u = HAND_S / L, w = 1 - u;            // punkten på kurvan och åt vilket håll den går där (samma kurva som i spomodell.js)
  const hp = V3(0, 0, 0).addScaledVector(start, w * w * w).addScaledVector(p1, 3 * w * w * u).addScaledVector(p2, 3 * w * u * u).addScaledVector(topp, u * u * u);
  const tang = V3(0, 0, 0).addScaledVector(p1.clone().sub(start), w * w).addScaledVector(p2.clone().sub(p1), 2 * w * u).addScaledVector(topp.clone().sub(p2), u * u).normalize();
  // rakt fram syns bara en bit av underarmen; tittar man runt (kb) får armen en armbåge och sitter fast i axeln
  const rak = grepp.clone().add(V3(.26, -.62, .5));
  const axel = rak.clone().lerp(V3(.24, -.3, .12), kb), armbage = rak.clone().lerp(hp, .45).lerp(V3(grepp.x + .22, -.6, -.2), kb), riktn = hp.clone().sub(armbage);
  const handM = arm.getObjectByName('hand'), mudd = arm.getObjectByName('mudd');
  const stallArm = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, .5); m.scale.set(1, (d.length() + .08) / .65, 1); m.quaternion.setFromUnitVectors(UPP, d.normalize()); };
  stallArm(arm.getObjectByName('overarm'), axel, armbage);
  stallArm(arm.getObjectByName('arm'), armbage, armbage.clone().addScaledVector(riktn, .8));
  mudd.position.copy(armbage).addScaledVector(riktn, .87); mudd.quaternion.setFromUnitVectors(UPP, riktn.clone().normalize());
  handM.position.copy(hp.clone().add(V3(.012, -.01, .01))); handM.quaternion.copy(new THREE.Quaternion().setFromUnitVectors(V3(0, 0, -1), tang));
  arm.position.copy(kropp.position); arm.quaternion.copy(kropp.quaternion);
  return fastIKroppen(topp);
}

function byggBojar() {
  const L = B().bojar; if (bojarKlara || !L.length) return;
  const n = Math.min(600, L.length), M = new Float32Array(n * 16), m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) m.makeTranslation(L[i].x * U, .1, L[i].y * U).toArray(M, i * 16);
  scene.add(utplacera(bojG, bojMat, n, M, null, true)); bojarKlara = true;
}
// ---------- förberedelser i bakgrunden ----------
// Förr byggdes hela 3D-världen i samma ögonblick som man kastade, och spelet hackade till. Nu byggs den några millisekunder per
// bild medan man åker båt, och skogen byggs om när båten har lagt sig still på ett nytt ställe.
let terrJobb = null, skogJobb = null, sakprov = null, varm = 0;    // varm: 0 = inte börjat, 1 = grafikprogrammen byggs, 2 = byggda, 3 = klart
function forbered(b) {
  if (!PIX.terrang || !PIX.vatten || !PIX.nyans || !window.Vaxter.redo) return;
  const t0 = performance.now(), tid = () => performance.now() - t0 < 3;
  if (!terrang) {
    if (!terrJobb) terrJobb = byggTerrang();
    while (tid()) if (terrJobb.next().done) { terrJobb = null; break; }
    return;
  }
  byggBojar();
  if (spoKoll) { byggSpo(tid); return; }
  if (film) film.ladda();
  if (!natur.klar) natur.ladda(R);
  else if (film && film.byt()) return;
  const bn = b.batNu(); if (batNyckel(bn) !== batId) { byggBat(bn); return; }
  if (b.mal || b.hall || b.bat.v > 8) { return; }         // resten väntar tills båten ligger still
  const x = b.bat.x * U, y = b.bat.y * U;
  if (!skogVid || Math.hypot(skogVid.x - x, skogVid.y - y) > 60) {
    if (!skogJobb || Math.hypot(skogJobb.x - x, skogJobb.y - y) > 5) skogJobb = { x, y, steg: byggSkog(x, y) };
    while (tid()) if (skogJobb.steg.next().done) { skogJobb = null; break; }
    return;
  }
  if (!natur.klar || (film && film.vantar())) return;      // grafikprogrammen kan byggas först när bilderna är här
  if (!natur.vid()) valjSkog(x, y, 0);
  if (varm > 1) { forberedAndra(); byggResan(); byggTwist(); }
  if (varm === 0 && window.BATSAKER && !sakprov) { scene.add(sakprov = window.BATSAKER.prov()); return; }
  if (varm === 0 && window.Haj && !hajen) { byggHaj(); return; }
  if (varm === 0 && window.Boss && !bossen) { byggBoss(); return; }      // även utan event: en sagofisk kan nappa när som helst (saga.js)
  if (varm !== 1 && window.Boss && window.Boss.nu && (!bossen || bossen.nytt())) { byggBoss(); varm = 0; return; }   // eventet kan ha börjat efter det andra
  if (varm === 0) {                         // grafikkortets program byggs i förväg (annars hackar det vid första kastet)
    varm = 1; stallGubbe('sitter'); byggProgram();
  } else if (varm === 2 && batKlar) {       // en osynlig bild, så att allt ligger klart i grafikminnet
    varm = 3;
    for (const k of ['siktar', 'kastar', 'sitter']) { const g = gubbTextur(k); if (g) R.initTexture(g); }
    R.setScissor(0, 0, 8, 8); R.setScissorTest(true);
    osynligBild(x, y, -.4, 0);
    R.setScissorTest(false);
  } else if (varm === 3 && film) film.prova(() => osynligBild(x, y, -.15, natur.tatast()));      // orkar telefonen filmgrafiken? Mäts med en vanlig vy mot skogen
}
// Ett program i taget, med en paus efter varje. Förr skickades alla (omkring 60) på en gång, och då stod kartan och hackade i flera sekunder på många telefoner. Chrome sparar färdiga program till nästa
// gång, men det gör inte webbläsaren inuti Android-appen, så där hände det varje gång. Kan telefonen bygga dem vid sidan av (KHR_parallel_shader_compile) går det även medan båten åker, annars väntar de.
let byggNr = 0;
async function byggProgram() {
  const nr = ++byggNr, gl = R.getContext(), vidSidan = !!gl.getExtension('KHR_parallel_shader_compile'), paus = ms => new Promise(ok => setTimeout(ok, ms)), jobb = [[], []], program = m => { const p = R.properties.get(m).currentProgram; return p && p.isReady ? p : null; };
  scene.traverse(o => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) { jobb[0].push([o, null]); if (speglas.has(o)) jobb[1].push([o, o.userData.spegel]); } });
  let t0 = performance.now();
  for (const [o, spegel] of jobb.flat()) {
    if (performance.now() - t0 > 4) { await paus(20); t0 = performance.now(); }
    while (nr === byggNr && lage === 'av' && !vidSidan && B().bat.v > 8) await paus(200);
    if (nr !== byggNr || gl.isContextLost()) return;
    let rot = o; while (rot.parent) rot = rot.parent; if (rot !== scene) continue;      // borttagen medan jobbet höll på
    const antal = R.info.programs.length, v = o.material; if (spegel) o.material = spegel;
    try { R.compile({ traverse: f => f(o), traverseVisible() {} }, kamera, scene); } catch (e) { console.warn(e); }
    const nya = [o.material].flat().map(program).filter(Boolean); if (spegel) o.material = v;
    if (R.info.programs.length === antal) continue;
    const klart = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();      // grafikkortet säger till när programmet är byggt, så att spelet aldrig står och väntar på det
    for (let i = 0; i < 400 && nr === byggNr && !gl.isContextLost() && !(nya.every(p => p.isReady()) && (vidSidan || gl.clientWaitSync(klart, 0, 0) !== gl.TIMEOUT_EXPIRED)); i++) await paus(8);
    gl.deleteSync(klart); if (nr !== byggNr || gl.isContextLost()) return;
    t0 = performance.now(); for (const p of nya) p.getUniforms(); await paus(24); t0 = performance.now();
  }
  // och bilderna på materialen in i grafikminnet, en åt gången
  const bilder = new Set(), lagg = t => { if (t && t.isTexture && t.version > 0 && t.image && !t.isRenderTargetTexture && !R.properties.get(t).__webglTexture) bilder.add(t); };
  scene.traverse(o => { for (const m of [o.material, o.userData.spegel].flat()) if (m && m.isMaterial) { for (const k in m) lagg(m[k]); for (const k in m.uniforms) lagg(m.uniforms[k].value); } });
  for (const t of bilder) { R.initTexture(t); await paus(24); if (nr !== byggNr || gl.isContextLost()) return; }
  if (nr === byggNr && varm === 1) varm = 2;
}
function osynligBild(x, y, upp, at) {
  uppdateraLjus(); kamera.position.set(x, OGA, y); kamera.rotation.set(upp, at, 0);
  batGrupp.position.set(x, 0, y); himmel.position.copy(kamera.position); vatten.position.set(x, 0, y);
  kamera.updateMatrixWorld(); natur.blick(kamera); rita();
}

// filmgrafiken (film.js), null om telefonen inte kan rita den alls. nytt: grafikprogrammen ska byggas om. nyaTrad: bilderna på träden är utbytta
const nyaTrad = () => { const v = natur.vid(); if (v) valjSkog(v.x, v.y, v.kast); };
film = window.Film ? window.Film.bygg(THREE, { R, scene, kamera, natur, vatten, himmel, foto, spegel, terrang: () => terrang, batGrupp, egenKropp, batNr: () => batNr, batar: () => { const m = new Set(); batGrupp.traverse(o => { if (o.isMesh && o.material.uniforms && o.material.uniforms.uEgen) m.add(o.material); }); for (const a of andraMod.values()) m.add(a.mat); return m; }, storlek: () => { if (scen.clientWidth && scen.clientHeight) mat = storlek(); }, nytt: () => { varm = 0; nyaTrad(); }, nyaTrad }) : null;
cv.addEventListener('webglcontextrestored', () => { natur.glom(); if (film) { film.glom(); film.ladda(); } natur.ladda(R); varm = 0; });      // grafikkortet började om, till exempel när spelet har legat i bakgrunden: hämta bilderna igen, även mitt i 3D-vyn

const fritt = (pa, pengar) => {
  const c = document.body.classList, K = window.KNAPPBYTE, andra = () => c.toggle('fritt', pa); c.toggle('fritt-pengar', pa && !pengar);
  if (c.contains('fritt') !== pa) { if (K) K.byt(andra); else andra(); }      // Vänta ser olika ut med och utan: mjuk övergång (knappbyte.js)
};
function uppdatera(t, dt) {
  const b = B(), f = b.fiske, fas = f.fas, kort = b.kortOppet;
  const nyFas = fas !== fasFore; dunsT += dt;
  if (nyFas && fasFore === 'upp' && window.Svep && window.Svep.lage === 'ner') duns();      // fisken svepte ner i båten (svep.js)
  if (nyFas) { fasFore = fas; fasT = 0; } else fasT += dt;
  // 3D-vyn gäller hela kastet, fångstkortet och en stund efteråt, ZOOM_VANTA i bat.js (då kan man kasta igen utan att kameran far upp)
  const vill = !!FISKE[fas] || kort || (fas === 'sitter' && b.zoomKvar > 0 && lage !== 'av');
  if (vill && lage === 'av') {               // kastet börjar: 2D-vyn zoomar in medan 3D-världen förbereds
    if (!terrang && PIX.terrang && b.redo && window.Vaxter.redo) { klart(terrJobb || byggTerrang()); terrJobb = null; }
    if (!terrang) return false;
    byggBojar();
    laseStod(false); gomFiskar();
    if (window.GYRO) window.GYRO.nolla();
    const bn = b.batNu(); if (batNyckel(bn) !== batId) byggBat(bn);
    lage = 'zoom'; zoomT = 0;
  } else if (vill && fas === 'siktar' && nyFas && lage !== 'zoom') laseStod(true);   // nytt kast: kanske åt andra sidan
  if (lage === 'zoom') {
    zoomT += dt;
    if (!vill) lage = 'av';
    else if (b.zoom > 9.4 || zoomT > 1.1) { taFoto(); lage = 'dyk'; p = 0; }   // 2D-vyn är inzoomad: byt till 3D, som ser exakt likadan ut
  }
  if (!vill && (lage === 'dyk' || lage === 'inne')) lage = 'upp';
  if (vill && lage === 'upp') lage = 'dyk';
  // titta runt genom att vrida telefonen (gyro.js)
  const G = window.GYRO, titta = lage === 'inne' && !kort && fas !== 'haj' && fas !== 'boss';
  if (G) {
    G.pa(titta);
    if (kort || fas === 'haj' || fas === 'boss' || (nyFas && (fas === 'siktar' || fas === 'drillar'))) G.hem();   // när man kastar, drar upp fisken eller hajen kommer ser man mot kroken
    if (lage !== 'upp' && G.steg(dt) && titta && b.vantaOm) b.vantaOm();       // vrider man tydligt börjar tiden före utzoomningen om
  }
  if (lage === 'dyk') { p = Math.min(1, p + dt / 1.25); if (p >= 1) lage = 'inne'; }
  if (lage === 'upp') {
    p = Math.max(0, p - dt / (fas === 'ror' ? .9 : 1.6));
    if (p < .4) taFoto();                    // 2D-vyn ritas igen under 3D-vyn: fotot följer den, så att bytet blir osynligt
    if (p <= 0) { lage = 'av'; if (window.GYRO) window.GYRO.nolla(); }
  }
  alfa = lage === 'dyk' || lage === 'inne' || lage === 'upp' ? 1 : 0;
  POV.aktiv = lage !== 'av';
  POV.tacker = lage === 'dyk' || lage === 'inne';
  cv.style.opacity = alfa;
  cv.style.visibility = alfa > 0 ? 'visible' : 'hidden';
  const auto = !!window.Autofiske && window.Autofiske.pa;      // då finns knappen Sluta autofiska i stället, och flikarna är borta även mellan kasten (autofiske.js)
  const slutaTxt = lage !== 'inne' || kort || auto ? '' : fas === 'vantar' || fas === 'napp' || (fas === 'boss' && window.Boss.strid.lage !== 'slut') ? 'Sluta fiska' : fas === 'sitter' && vill ? 'Tillbaka' : '';
  if (slutaTxt && sluta.textContent !== TXT(slutaTxt)) sluta.textContent = TXT(slutaTxt);   // texten står kvar medan knappen tonas bort
  sluta.classList.toggle('syns', !!slutaTxt); visaSaknas(!!slutaTxt && ['kastar', 'vantar', 'napp'].includes(fas));
  // medan man fiskar glider flikarna och pengarna undan (bat.css), så att man ser vattnet. De är tillbaka när fångstkortet kommer. Hajen kan ta pengar, så då syns de
  fritt(vill && !kort && (fas !== 'sitter' || auto), fas === 'haj');
  if (alfa <= 0 || !stod || !fotoMitt) return false;
  // gubben vrider sig mjukt om nästa kast går åt andra hållet
  const km = Math.min(1, dt * 2.5);
  stod.x += (stodMal.x - stod.x) * km; stod.y += (stodMal.y - stod.y) * km; stod.a += vinkel(stodMal.a - stod.a) * km;

  if (spoKoll || !spoNu) byggSpo();
  uppdateraLjus();

  // ---------- kameran ----------
  const bat = b.bat, k = mjuk(p);
  let hajLage = null, bossLage = null;
  const gung = Math.sin(t * 1.9) * .018; let rull = Math.sin(t * 1.3) * .025 + Math.sin(t * 2.7) * .01, hiv = Math.sin(t * 2.3) * .035;
  if (dunsT < 1.2) { const k = Math.exp(-dunsT * 6); hiv -= Math.sin(dunsT * 15) * .05 * k; rull += Math.sin(dunsT * 13) * .012 * k; }      // båten guppar till
  const k2 = sstep(.25, 1, p);              // vridningen kommer lite efter dyket
  // p = 0: rakt ovanför mitten av 2D-vyn, på höjden där fotot fyller skärmen (exakt samma bild som 2D-vyn)
  const hNu = Math.exp(lerp(Math.log(fotoMitt.hM), Math.log(OGA), Math.pow(k, .8))) + hiv * k2;
  const kh = sstep(0, .6, p);
  kamera.position.set(lerp(fotoMitt.x, stod.x, kh), hNu, lerp(fotoMitt.y, stod.y, kh));
  const yaw = vinkel(Math.atan2(-Math.cos(stod.a), -Math.sin(stod.a)));
  if (G && lage === 'upp' && foreLage !== 'upp') G.kortast(yaw);
  foreLage = lage;
  const bs = G ? G.sida : 0, bu = G ? G.upp : 0, bort = Math.hypot(bs, bu);       // blicken, räknat från kroken
  kropp.position.copy(kamera.position);
  kropp.rotation.set(lerp(-Math.PI / 2, -.13, k2), lerp(0, yaw, k2), rull * k2);
  kamera.rotation.set(lerp(-Math.PI / 2, -.13 + bu, k2), lerp(0, yaw + bs, k2), rull * k2);
  // huvudet vrids kring halsen, så ögonen flyttar sig lite när man tittar åt sidan eller ner
  if (bort > 0) kamera.position.add(tmp.copy(HALS).applyQuaternion(kamera.quaternion).sub(tmp2.copy(HALS).applyQuaternion(kropp.quaternion)));
  if (fas === 'haj' && byggHaj()) {          // vita hajen (haj.js) rör sig och skakar om kameran
    const H = window.Haj.fisk; hajLage = hajen.uppdatera(f.t, dt, t, stod, H, H && window.Fiske.SP[H.sp]);
    rull += hajLage.gunga * .16 * Math.sin(t * 7);
  } else if (hajen) hajen.gom();
  if (window.Boss && window.Boss.nu) {       // bossen: skuggan i vattnet, och under kampen hela fisken
    bossLage = byggBoss().uppdatera(dt, t, stod);
    if (bossLage) rull += bossLage.gunga * .12 * Math.sin(t * 6);
  } else {
    if (bossen) bossen.gom();
    if (f.gast) byggBoss().ladda(f.gast, 1);   // en sagofisk är på väg till kroken: bygg den medan man väntar
  }
  if (bossen && bossen.nya) R.compileAsync(scene, kamera).catch(() => {});      // nya effekter: grafikkortets program byggs innan de syns
  kamera.updateMatrixWorld();
  himmel.position.copy(kamera.position);
  himmel.material.uniforms.uT.value = t;
  if (regnet) regnet.steg(t, window.VADER.regn * sstep(.75, 1, p), ton);
  // fotot tonas bort medan kameran dyker (och in igen när den stiger)
  const fa = 1 - sstep(.02, .34, p);
  foto.visible = fa > .002; foto.material.opacity = fa;

  // båten
  batGrupp.position.set(bat.x * U, hiv * .9 * k2, bat.y * U);
  batGrupp.rotation.set(0, -(bat.h + gung), 0);   // samma gungning som båtbilden i 2D-vyn
  batGrupp.rotateX(rull * .9 * k2);
  if (batSaker || BS && BS.kod) {            // lyktor, flaggor och annat på den egna båten
    const k = morker(), st = BS.stilAv(BS.kod);
    if (batSaker) batSaker.steg(t, k, (ton[0] + ton[1] + ton[2]) / 3);
    for (const o of batGrupp.children) if (o.isMesh) lys(o.material, st, k, batGrupp.userData.front);
  }
  uppdateraAndra(t);                         // andra spelares båtar
  uppdateraResan(t);
  if (twisten) for (const T of twisten) T.uppdatera(t, { p, stod, fas });
  // gubben ovanifrån syns bara högt upp
  const gk = fas === 'napp' || fas === 'upp' ? 'vantar' : fas === 'boss' ? 'drillar' : GUBBE[fas] ? fas : 'sitter';
  stallGubbe(gk);
  gubbe.position.set(stod.x + Math.cos(stod.a) * .2, .75, stod.y + Math.sin(stod.a) * .2); gubbe.rotation.set(0, -stod.a, 0);
  gubbe.material.opacity = gubbe.material.map ? 1 - sstep(.25, .5, p) : 0; gubbe.visible = gubbe.material.opacity > .01;
  // spöet, handen och linan syns när man är nere
  const nere = p > .8;
  spo.visible = spoLina.visible = arm.visible = nere;
  egenKropp.visible = nere && bort > .1;     // syns aldrig när man tittar mot kroken
  egenKropp.position.set(stod.x, hiv, stod.y); egenKropp.rotation.set(0, -stod.a, 0);
  const topp = nere ? uppdateraSpo(t, dt, fas, fasT, bort, hajLage ? hajLage.spoNer : 0) : tmp3;

  // flötet
  let fp = null, dopp = 0;
  const fx = floteMal.x, fz = floteMal.y;
  if (fas === 'siktar' && nere) fp = topp.clone().add(V3(0, -.35, 0));
  else if (fas === 'kastar' && nere) {
    const q = klamp(fasT / .55, 0, 1), start = topp.clone();
    fp = V3(lerp(start.x, fx, q), lerp(start.y, 0, q) + Math.sin(q * Math.PI) * 2.2, lerp(start.z, fz, q));
    if (q >= 1 && sanktFlote === 0) { sanktFlote = 1; }
  } else if (fas === 'vantar' || fas === 'napp' || fas === 'drillar') {
    if (fasFore === 'vantar' && sanktFlote === 1) { sanktFlote = 2; plaska(fx, 0, fz, 14, .9); }
    if (fas === 'napp') dopp = Math.max(0, Math.sin(fasT * 11)) * (fasT > .8 ? 1 : .55);
    let x = fx, z = fz;
    if (fas === 'drillar') {               // fisken drar runt under ytan
      x += Math.sin(t * 2.3) * 1.1 + Math.sin(t * 5.1) * .25; z += Math.cos(t * 1.7) * .9; dopp = 1.6;
      if (Math.random() < dt * 18) plaska(x, 0, z, 3, 1.1 + Math.random());
    }
    fp = V3(x, vag(x, z, t) + .07 - dopp * .15, z); fiskNu = fp;      // högt i vattnet, så att båda färgerna syns
    if (fas === 'napp' && Math.random() < dt * 6 * dopp) plaska(x, 0, z, 2, .6);
  } else if (bossLage) fp = bossLage.mun;    // linan sitter i bossens mun
  if (fas !== 'kastar' && fas !== 'vantar' && fas !== 'napp' && fas !== 'drillar') sanktFlote = 0;
  flote.visible = !!fp && fas !== 'drillar' && fas !== 'boss' && p > .7;
  if (fp) { flote.position.copy(fp); flote.rotation.set(Math.sin(t * 1.7) * .12 + dopp * .2, 0, Math.cos(t * 1.3) * .12); }
  // ringar runt flötet
  ringar.forEach((r, i) => {
    const syns = fp && (fas === 'vantar' || fas === 'napp' || fas === 'drillar');
    r.visible = !!syns && p > .7; if (!r.visible) return;
    const fart = fas === 'vantar' ? .35 : 1.1, q = (t * fart + i / ringar.length) % 1;
    r.position.set(fp.x, .01, fp.z);
    r.scale.setScalar(.08 + q * (fas === 'drillar' ? 1.6 : .8));
    r.material.opacity = (1 - q) * (fas === 'vantar' ? .35 : .7);
  });
  // fisken slits upp ur vattnet av rycket och flyger mot kameran
  let mun = null;
  if (fas === 'upp') {
    const alla = f.fangster ? f.fangster.slice().reverse() : [{ n: f.niva || 0 }], mal = lokalt(V3(0, -.05, -1.6));
    // alla hinner upp innan fångstkortet kommer (f.langd, UPP_TID i bat.js)
    const N = Math.min(alla.length, FISKAR.length), glapp = N > 1 ? Math.min(.16, .42 / (N - 1)) : 0;
    if (!uppFran) uppFran = fiskNu && Math.hypot(fiskNu.x - fx, fiskNu.z - fz) < 3 ? fiskNu.clone() : V3(fx, 0, fz);      // den kommer upp där den var under drillningen
    const V = window.Svep, bw = scen.clientWidth, bh = scen.clientHeight, th = Math.tan(THREE.MathUtils.degToRad(kamera.fov) / 2), ft = f.t;      // f.t står still medan spelaren håller i fisken (svep.js)
    if (V) V.mal({ fri: { x: bw / 2, y: bh * (.5 + .05 / 1.6 / th / 2), d: 1.6 }, ner: { x: bw / 2, y: bh * (1 + .36 / 2 / th / 1.15), d: 1.15, kvar: .45 }, hall: 2.7 });
    alla.slice(0, N).forEach((fx0, j) => {
      const m = FISKAR[j], { glod: g, frage } = m.userData, n = klamp(fx0.n || 0, 0, 6);
      // fisk nummer j sitter en bit längre ner på linan: den kommer upp lite efter den förra, lite åt sidan, och alla är framme samtidigt
      const u = ft - RYCK.slapp - j * glapp, T = (V && V.lage ? uppTid : uppTid = f.langd) - RYCK.slapp - j * glapp, sida = j ? (j % 2 ? 1 : -1) * (.25 + .08 * j) : 0; let q = klamp(u / T, 0, 1);
      m.visible = u > -RYCK.slapp || !!(V && V.lage);
      if (!m.visible && !V) return;
      fiskBana(m.position, klamp(u, -RYCK.slapp, T), T, mal).add(tmp.set(sida * (1 - q * .4), 0, 0).applyQuaternion(kamera.quaternion));
      const { x, z } = m.position; let lut = lerp(1.3, .2, mjuk(klamp(q * 1.5, 0, 1))), S0 = null;
      if (V) {                               // var fisken är på skärmen. Har spelaren tagit tag i den är det svep.js som svarar var den ska ritas
        tmp2.copy(m.position).applyMatrix4(kamera.matrixWorldInverse); const d = Math.max(.3, -tmp2.z), k = bh / 2 / th / d;
        S0 = V.plats(j, bw / 2 + tmp2.x * k, bh / 2 - tmp2.y * k, .3 * k, d, lut, u >= 0);
        if (S0) { const e = S0.d * th / bh * 2; m.position.set((S0.x - bw / 2) * e, (bh / 2 - S0.y) * e, -S0.d).applyMatrix4(kamera.matrixWorld); lut = S0.lut; q = m.userData.q; } else m.userData.q = q;
        if (!m.visible) return;
      }
      const ny = (u >= 0 || !!S0) && !m.userData.ute; if (!ny) forrM.copy(m.matrix);
      if (u < 0 && !S0) { if (Math.random() < dt * 60) plaska(x, 0, z, 3, 1.2); }
      else if (ny) { m.userData.ute = true; brytYtan(x, z, tmp.copy(mal).sub(uppFran).divideScalar(T), j ? .3 : 1); }
      // munnen först, dit linan drar: nosen rakt upp ur vattnet, och sedan rätar den ut sig och sprattlar
      m.quaternion.copy(kamera.quaternion);
      m.rotateZ(lut + Math.sin(t * 19 + j) * .3 * sstep(0, .12, q) * (1 - q * .6));
      m.scale.setScalar(.55 * (j ? .85 : 1) * (1 + Math.sin(q * Math.PI) * .25)); m.scale.x *= Math.cos(Math.sin(t * 12.5 + j * 2) * .75 * sstep(0, .12, q) * (1 - q));      // den vrider sig fram och tillbaka
      m.updateMatrix();
      if (S0) m.scale.x *= 1 + Math.min(.4, S0.fart * .12);                       // den sträcks ut när den far iväg
      m.material.depthFunc = S0 ? 1 : 3; g.material.depthTest = !S0;               // i handen ritas den alltid framför båten och vattnet (AlwaysDepth), annars som vanligt (LessEqualDepth)
      if ((u > 0 || S0) && !ny && dt > 0) rinner(m, forrM, dt, dt * (j ? 120 : 330) * (1 - q) ** 1.8 * (S0 ? Math.exp(-V.hallen * .8) : 1));
      const farg = g.material.color; g.visible = n >= 3 || !!fx0.okand;
      if (n === 6) farg.setHSL((t * .66 + j * .2) % 1, .95, .58); else farg.set(SIL_FARG[n]);
      // en ny art: helt svart, och ett svagt vitt sken i stället för det färgade på de vanligare nivåerna, så att den syns även på natten. Frågetecknet står rakt fast fisken lutar
      frage.visible = !!fx0.okand; frage.rotation.z = -lut;
      if (fx0.okand) { m.material.color.set(0); if (n < 3) farg.setScalar(.12 + .33 * morker()); } else m.material.color.copy(farg);
      if (!j) mun = V3(.5, 0, 0).multiplyScalar(m.scale.x).applyQuaternion(m.quaternion).add(m.position);
    });
    // ringarna där den bröt ytan
    ringar.forEach((r, i) => {
      const q = (fasT - RYCK.slapp) / 1.1 - i * .13; r.visible = q > 0 && q < 1; if (!r.visible) return;
      r.position.set(uppFran.x, .01, uppFran.z); r.scale.setScalar(.2 + q * 2.4); r.material.opacity = (1 - q) * .42;
    });
  } else if (!kort && uppFran) gomFiskar();

  // linan: från spötoppen till flötet (eller fisken), slak när man väntar, sträckt när man drillar
  const lp = lina.geometry.attributes.position.array;
  const slut = fp || mun, linSyns = fas === 'upp' ? 1 - sstep(RYCK.slapp, RYCK.slapp + .12, fasT) : 1;      // linan drar upp fisken ur vattnet, men sedan flyger den utan lina (som i 2D-vyn)
  lina.visible = !!slut && nere && linSyns > 0; lina.material.opacity = .85 * linSyns;
  if (lina.visible) {
    const slak = fas === 'drillar' || fas === 'upp' || fas === 'boss' ? .02 : fas === 'kastar' ? .1 : .16;
    const slack = slak * Math.min(1, topp.distanceTo(slut) / 6);
    for (let i = 0; i < 40; i++) {
      const u = i / 39;
      tmp.lerpVectors(topp, slut, u); tmp.y -= Math.sin(u * Math.PI) * slack; if (fas === 'vantar' || fas === 'napp') tmp.y = Math.max(tmp.y, .012 + .05 * u);      // den slaka linan ligger på vattnet, den går inte under det
      if (fas === 'drillar') tmp.y += Math.sin(u * Math.PI * 3 + t * 30) * .004;
      tmp.toArray(lp, i * 3);
    }
    lina.geometry.attributes.position.needsUpdate = true;
  }

  droppar.steg(dt);
  vatten.position.set(Math.round(kamera.position.x / 100) * 100, 0, Math.round(kamera.position.z / 100) * 100);
  const u = vatten.material.uniforms;
  const pl = b.fiske.plats || {}, K = window.Kuster, skatt = K && pl.ring && K.SKATTER[pl.niva], kf = skatt || K && pl.kust && K.SORTER[pl.kust.sort], nl = kf && window.DYGN ? kf.ljus * window.DYGN.morker : 0;      // vattnet får guldplatsens eller kustområdets färg
  if (kf || u.uKust.value[3] < .02) u.uSkatt.value = skatt ? pl.niva === 'guld' ? 1 : 2 : 0;
  if (kf) for (let i = 0; i < 3; i++) u.uKust.value[i] = kf.farg[i] * lerp(1, 1 / ton[i], nl); u.uKust.value[3] += ((kf ? skatt ? .6 : .64 : 0) - u.uKust.value[3]) * Math.min(1, dt * 3);
  // dimman på avstånd minskar när man är högt upp (annars blir allt grått ovanifrån)
  const dimma = Math.max(1, hNu / 8);
  scene.fog.near = 120 * dimma; scene.fog.far = 760 * dimma; natur.G.uDis.value = 1 / (520 * dimma * (natur.VN && natur.VN.sikt || 1)); natur.G.uT.value = t; natur.blick(kamera, p < 1);
  if (!natur.vid() || natur.vid().skog !== skogVid) valjSkog(stodMal.x, stodMal.y, stodMal.a);      // bilderna kom först nu
  return true;
}

function rita() {
  // spegelbilden: hela världen speglad i vattenytan, ritad från samma kamera (halv upplösning)
  const fv = foto.visible;
  vatten.visible = false; gubbe.visible = false; foto.visible = false;
  const dolda = [spo, spoLina, arm, lina, egenKropp, ...(batSaker ? [batSaker.g] : []), ...(regnet ? [regnet.mesh] : [])];
  const synligt = dolda.map(o => o.visible); dolda.forEach(o => { o.visible = false; });
  for (const o of speglas) o.material = o.userData.spegel;
  scene.scale.y = -1;
  const F = film && film.igang ? film : null; if (F) F.fore();
  // vattnet får alltid just den spegelbild som ritas här: den byts ut när skärmen ändrar storlek och när grafiken ändras
  const sb = F ? F.spegel : spegel; vatten.material.uniforms.uSpegel.value = sb.texture;
  R.setRenderTarget(sb); R.render(scene, kamera); R.setRenderTarget(null);
  scene.scale.y = 1;
  for (const o of speglas) o.material = o.userData.vanlig;
  dolda.forEach((o, i) => { o.visible = synligt[i]; });
  vatten.visible = true; gubbe.visible = gubbe.material.opacity > .01; foto.visible = fv;
  if (F) F.rita(scene, kamera, fore / 1000); else R.render(scene, kamera);
}

let ritadVid = -1, sov = null;
function slinga(n) {
  const b = B(), syns = document.getElementById('vy-bat').classList.contains('aktiv');
  if (!syns && b && b.vackSlinga) { sov = sov || b.vackSlinga(slinga); sov(); } else requestAnimationFrame(slinga);      // i de andra flikarna sover slingan (bat.js)
  const dt = Math.min(.05, (n - fore) / 1000), irad = ritadVid === fore; fore = n;      // irad: även förra bilden ritades
  if (!b || !b.redo || !syns) { if (lage !== 'av') { alfa = 0; lage = 'av'; p = 0; cv.style.visibility = 'hidden'; POV.aktiv = POV.tacker = false; sluta.classList.remove('syns'); visaSaknas(false); fritt(false); if (window.GYRO) window.GYRO.pa(false); } return; }
  if (uppdatera(n / 1000, dt)) { if (!b.bakomKort(n, ritadVid)) { ritadVid = n; if (film && film.igang) film.matt(n, irad); rita(); } }      // mäts före ritningen: sänks skärpan töms bilden, och ritas den inte efteråt blinkar det till
  else if (lage === 'av') forbered(b);
}
requestAnimationFrame(slinga);
// för test: stega fram utan requestAnimationFrame
POV.steg = (t, dt) => { fore = t * 1000; if (uppdatera(t, dt)) rita(); };
POV.lage = () => ({ p, alfa, lage, varm, natur: natur.klar, film: !!film && film.igang, skarpa: natur.film, vaxter: natur.antal || 0, trianglar: R.info.render.triangles, anrop: R.info.render.calls });
// var på skärmen en annan spelares båt syns (online.js), null = utanför bilden
POV.skarm = o => {
  const a = andraMod.get(o.id); if (!a || p < .6) return null;
  tmp.set(a.g.position.x, .55, a.g.position.z); const d = tmp.distanceTo(kamera.position);
  tmp.project(kamera); if (tmp.z > 1 || Math.abs(tmp.x) > 1.2 || Math.abs(tmp.y) > 1) return null;
  const h = scen.clientHeight;
  return { x: (tmp.x + 1) / 2 * scen.clientWidth, y: (1 - tmp.y) / 2 * h, r: h * 1.1 / (2 * d * Math.tan(THREE.MathUtils.degToRad(kamera.fov) / 2)) };
};
// skeppet till de andra världarna som syns på en punkt på skärmen: går siktlinjen genom en låda runt skrovet och hytten (12 m hög)?
function skeppPa(x, y) {
  if (!resan) return null; const o = kamera.position, r = tmp.set(x / scen.clientWidth * 2 - 1, 1 - y / scen.clientHeight * 2, .5).unproject(kamera).sub(o), K = window.RESA.SKEPP;
  const nara = resan.par.filter(p => p.sk.visible).map(({ q, sk }) => {
    const c = Math.cos(q.sv), s = Math.sin(q.sv), X = o.x - sk.position.x, Z = o.z - sk.position.z; let fran = 0, till = 1e9;
    for (const [a, b, min, max] of [[X * c + Z * s, r.x * c + r.z * s, -K.langd / 2 * U, K.langd / 2 * U], [o.y, r.y, 0, 12], [Z * c - X * s, r.z * c - r.x * s, -K.bredd / 2 * U, K.bredd / 2 * U]]) { const e = (min - a) / b, f = (max - a) / b; fran = Math.max(fran, Math.min(e, f)); till = Math.min(till, Math.max(e, f)); }
    return fran < till ? { q, fran } : null;
  }).filter(Boolean).sort((a, b) => a.fran - b.fran)[0];
  return nara ? nara.q : null;
}
// tryck på skärmen i 3D-vyn: under väntan efter fångstkortet går man ur 3D-vyn direkt, precis som med Tillbaka. Trycker man på skeppet kommer dess kort upp (resa.js)
POV.tryck = (x, y) => { const b = B(); if (!b || b.fiske.fas !== 'sitter' || b.kortOppet || !b.avbrytVanta || window.Autofiske && window.Autofiske.pa) return; const q = skeppPa(x, y); b.avbrytVanta(); if (q && window.RESA.valj) window.RESA.valj(q); };
}
