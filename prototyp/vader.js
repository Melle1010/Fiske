// ================= VÄDRET: regnskurar och norrsken (Melvin 2026-12-22) =================
// Räknas ut från serverns klocka (dygn.js), så att det regnar samtidigt för alla spelare.
// Fiskarna nappar som vanligt, men de som fångas i regn är värda 20 % mer (regnbonus.js).
//   regn       0-1, hur mycket det regnar nu. Skurar på ungefär sex minuter, dag som natt, sammanlagt nästan 19 % av tiden (Melvin 2026-12-23: 15 %, 2026-12-24: 25 % vanligare).
//              Melvin kan också starta regn från sin dashboard: eventet regn i live.js
//   regnar     sant när det syns att det regnar. Det är då fiskarna är värda mer
//   nasta(l)   [regnar det nu, minuter tills det slutar eller börjar], till dashboarden. l = regn som är startat därifrån: [[börjar om, slutar om]] i minuter
//   norr       0-1, hur starkt norrskenet är nu. Ungefär varannan natt. Syns bara i 3D-vyn vid Fjällsjön (se norrVid)
//   prova      sätt till { regn, norr } för att bestämma vädret i ett test, null = vanligt väder
//   rita(ctx, t, b)       regnet på kartan (bat.js)
//   bygg3D(THREE, scene)  regnet i 3D-vyn (pov3d.js). Himlen, ljuset och ringarna på vattnet ligger i natur.js
(() => {
const DY = window.DYGN; if (!DY) return;
const EGET = window.VARLD && window.VARLD.data.vader || {};      // en annan världs väder: { regn: andelen pass med en skur, skur: [minst, mest] minuter }. Norrsken finns bara i Norden
const PASS = 24, SKURAR = EGET.regn ?? .75, SKUR = EGET.skur || [5, 7.4], INTONING = .7;      // i tre av fyra pass på 24 minuter kommer en skur. Kortare pass gör regnet vanligare i alla världar. Så många minuter är den, med tiden då den börjar och slutar
const NORRNATTER = window.VARLD && !window.VARLD.hemma ? 0 : .5;                           // andelen av nätterna
const SYNS = .05;                                // så mycket behöver det regna för att räknas
const NORRPLATS = [5900, 3100, 3800, 6200];      // Fjällsjöns mitt på kartan: fullt norrsken inom det första avståndet, inget bortom det andra
const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const slump = (n, k) => { let h = Math.imul(n ^ 0x5bd1e995, 374761393) + Math.imul(k + 1, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

// dag = dygnets nummer, m = minuter sedan solen gick upp. Passen följer inte dygnet, så skurarna kommer när som helst på dagen och natten
function regnVid(dag, m) {
  const t = dag * DY.MINUTER + m, i = Math.floor(t / PASS); if (slump(i, 1) >= SKURAR) return 0;
  const langd = SKUR[0] + slump(i, 2) * (SKUR[1] - SKUR[0]), x = t - i * PASS - 1 - slump(i, 3) * (PASS - langd - 2);      // minst två minuter mellan två skurar
  return sstep(0, INTONING, x) * (1 - sstep(langd - INTONING, langd, x)) * (.7 + .3 * slump(i, 4));
}
const norrVid = (dag, m) => slump(dag, 4) >= NORRNATTER ? 0 : DY.morkerVid(DY.tidVid(m * 6e4)) ** 2 * (.75 + .25 * Math.sin(m * 2.1 + dag));

const VARV = DY.MINUTER * 6e4;
// regn som är startat från dashboarden. Det börjar och slutar lika mjukt, även när Melvin stoppar det i förtid
let lagt = 0, lagtT = 0;
function startat(nu) {
  let r = 0; for (const e of window.LIVE ? window.LIVE.aktiva : []) if (e.typ.ger === 'regn') r = Math.max(r, sstep(0, INTONING, (nu - e.start) / 6e4) * sstep(0, INTONING, (e.slut - nu) / 6e4));
  lagt = Math.max(r, lagt - Math.abs(nu - lagtT) / (INTONING * 6e4)); lagtT = nu; return lagt;
}
let raknat = 0, regn = 0, norr = 0;
function rakna() {
  const nu = Date.now(); if (nu === raknat) return; raknat = nu;
  const m = DY.minuterTill(DY.tid, DY.SOLUPP), dag = Math.round((nu - m * 6e4) / VARV);      // DYGN rättar telefonens klocka efter servern
  regn = Math.max(regnVid(dag, m), startat(nu)); norr = norrVid(dag, m);
}

function nasta(lagda = []) {
  const m0 = DY.minuterTill(DY.tid, DY.SOLUPP), dag = Math.round((Date.now() - m0 * 6e4) / VARV), syns = x => { const m = m0 + x, d = Math.floor(m / DY.MINUTER); return regnVid(dag + d, m - d * DY.MINUTER) > SYNS || lagda.some(([a, b]) => x >= a && x < b); }, nu = syns(0);
  let x = 0; while (syns(x) === nu && x < 60 * DY.MINUTER) x += .05;
  return [nu, x];
}

// ---------------- på kartan ----------------
let ring = null;
function rita(ctx, t, b) {
  const r = V.regn, k = r * klamp(1.6 - b.zoom * .5, 0, 1); if (r < .01) return;      // dropparna försvinner när kameran zoomar in, det gråa ljuset är kvar in i 3D-vyn
  if (!ring) { ring = document.createElement('canvas'); ring.width = ring.height = 48; const x = ring.getContext('2d'); x.strokeStyle = '#eef6fb'; x.lineWidth = 3; x.beginPath(); x.arc(24, 24, 20, 0, 7); x.stroke(); }
  const dpr = ctx.canvas.width / b.W, S = b.skala; ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalAlpha = r * .24; ctx.fillStyle = '#4a5866'; ctx.fillRect(0, 0, b.W, b.H); if (k < .01) { ctx.restore(); return; }
  // droppar som slår ner i vattnet: varje plats i ett rutnät som ligger fast i världen får en ny ring då och då.
  // Rutorna mäts i världsenheter (52 pixlar utan inzoomning), aldrig i pixlar på skärmen: då gled alla ringar åt sidan så fort kameran zoomade, och tillbaka igen
  const S0 = b.S0 || S / b.zoom, F = S / S0, RUTA = 52 / S0, x0 = b.kam.x - b.W / 2 / S, y0 = b.kam.y - b.CY / S, x1 = x0 + b.W / S, y1 = y0 + b.H / S;
  for (let j = Math.floor(y0 / RUTA); j * RUTA < y1; j++) for (let i = Math.floor(x0 / RUTA); i * RUTA < x1; i++) {
    const s = slump(i * 7919 + j, 5), q = t * .9 + s * 9, n = Math.floor(q), p = q - n, x = (i + slump(i * 7919 + j, n * 2 + 6)) * RUTA, y = (j + slump(i * 7919 + j, n * 2 + 7)) * RUTA;
    if (p > .6 || b.strand(x, y) < 14) continue;
    const g = (2 + p * 16) * F; ctx.globalAlpha = k * (1 - p / .6) * .75; ctx.drawImage(ring, (x - x0) * S - g, (y - y0) * S - g * .85, g * 2, g * 1.7);
  }
  // själva regnet: korta streck
  ctx.globalAlpha = k * .34; ctx.strokeStyle = '#eaf3fa'; ctx.lineWidth = 1.1; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0, n = Math.min(150, b.W * b.H / 4200); i < n; i++) {
    const s = slump(i, 8), l = 9 + 12 * s, y = (slump(i, 9) + t * (1.5 + s * .7)) % 1 * (b.H + 60) - 30, x = (slump(i, Math.floor(slump(i, 9) + t * (1.5 + s * .7)) + 10)) * (b.W + 30) - y * .10;
    ctx.moveTo(x, y); ctx.lineTo(x - l * .13, y + l);
  }
  ctx.stroke(); ctx.restore();
}

// ---------------- i 3D-vyn: smala streck runt kameran. Allt räknas i grafikkortet, så det kostar nästan inget ----------------
function bygg3D(THREE, scene) {
  const N = 1300, plats = new Float32Array(N * 12), hor = new Float32Array(N * 8), idx = [];
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < 4; k++) { plats.set([slump(i, 11), slump(i, 12), slump(i, 13)], (i * 4 + k) * 3); hor.set([k & 1 ? 1 : -1, k >> 1], (i * 4 + k) * 2); }
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(plats, 3)); g.setAttribute('hor', new THREE.BufferAttribute(hor, 2)); g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uR: { value: 0 }, uF: { value: new THREE.Vector3(1, 1, 1) } },
    vertexShader: `attribute vec2 hor;uniform float uT,uR;varying float vA;varying vec2 vH;
void main(){vec3 s=position;float fart=8.5+3.*fract(s.x*37.+s.z*11.);
 // en låda på 18 x 9 x 18 meter som följer kameran, men dropparna ligger fast i världen
 vec3 p=vec3(s.x*18.,s.y*9.-uT*fart,s.z*18.);p=mod(p-cameraPosition+vec3(9.,3.,9.),vec3(18.,9.,18.))-vec3(9.,3.,9.)+cameraPosition;
 vec4 v=viewMatrix*vec4(p,1.);float d=-v.z,l=.26+.20*fract(s.y*53.);vec3 ner=mat3(viewMatrix)*vec3(-.07,-1.,.03);
 vec2 ut=normalize(vec2(-ner.y,ner.x)+1e-5);v.xyz+=ner*l*hor.y;v.xy+=ut*hor.x*max(.0055,d*.0015);
 vA=smoothstep(.7,2.2,d)*smoothstep(12.,6.,d)*step(fract(s.x*91.+s.z*17.),uR)*step(0.,p.y);vH=hor;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform vec3 uF;varying float vA;varying vec2 vH;void main(){float a=vA*(1.-abs(vH.x))*vH.y*.85;if(a<.01)discard;gl_FragColor=vec4(uF,a);}` });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 1002; m.visible = false; scene.add(m);
  return { mesh: m, steg(t, r, ton) { m.visible = r > .01; if (!m.visible) return; mat.uniforms.uT.value = t % 3600; mat.uniforms.uR.value = Math.min(1, r * 1.05); mat.uniforms.uF.value.set(.90 * ton[0], .95 * ton[1], .99 * ton[2]); } };
}

const V = window.VADER = {
  prova: null, NORRNATTER, regnVid, norrVid, nasta, rita, bygg3D,
  get regn() { rakna(); return V.prova ? V.prova.regn || 0 : regn; },
  get regnar() { return V.regn > SYNS; },
  get norr() { rakna(); return V.prova ? V.prova.norr || 0 : norr; },
  // norrskenet där båten är (x, y på kartan). Regnmolnen skymmer det
  norrPa: (x, y) => V.norr * (1 - V.regn) * (1 - sstep(NORRPLATS[2], NORRPLATS[3], Math.hypot(x - NORRPLATS[0], y - NORRPLATS[1]))),
};
})();
