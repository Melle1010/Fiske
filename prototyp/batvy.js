// ================= ÄNDRA UTSEENDE: vyn där man väljer hur båten ser ut (listorna och det sparade finns i batstil.js) =================
// BATVY.oppna({ bat, stil, art, klar }) visar vyn över hela skärmen. Allt man trycker på syns direkt på båten. klar(stil) när man är färdig.
// BATVY.fota(bat, stil, egen) ritar båten rakt ovanifrån till kartan, butiken och andra spelare. Samma scen används, så det går inte medan vyn är öppen.
// Scenen byggs första gången den behövs och släpps efter en stund, så att telefonens minne räcker till resten av spelet.
import * as THREE from './tre.js';

const { byggBat, sorten, FARG, linj } = window.BAT3D, { byggSak, stallSak, klocka, arTrofe } = window.BATSAKER, { byggScen, SOL } = window.BATSCEN;
const { FARGER, MONSTER, FLAGGOR, FLOTEN, TROFEER, PRYLAR, PLATSER, ORIGINAL_M, STANDARD, rena, malad, ritaSida, krav, arNy, kop, samlat, synlig, platsen, PRYLPLATSER, VARLDAR } = window.BATSTIL;
const lerp = (a, b, k) => a + (b - a) * k, klamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mjuk = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

// ---------- flikarna ----------
const svg = d => `<svg viewBox="0 0 48 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const FLIKAR = [
  { id: 'farg', namn: 'Färg', lista: FARGER, ikon: svg('<path d="M8 6 H34 V16 H8 Z"/><path d="M34 11 H41 V21 H24 V26"/><path d="M21 26 H27 V37 H21 Z"/>') },
  { id: 'monster', namn: 'Mönster', lista: MONSTER, ikon: svg('<path d="M4 11 q5 -5 10 0 t10 0 t10 0 t10 0"/><path d="M4 21 q5 -5 10 0 t10 0 t10 0 t10 0"/><path d="M4 31 q5 -5 10 0 t10 0 t10 0 t10 0"/>') },
  { id: 'flagga', namn: 'Flagga', lista: FLAGGOR, ikon: svg('<path d="M10 3 V37"/><path d="M10 6 C18 2 26 11 40 6 V23 C26 28 18 19 10 23"/>') },
  { id: 'flote', namn: 'Flöte', lista: FLOTEN, ikon: svg('<path d="M24 2 V9"/><path d="M24 9 C33 9 35 17 35 21 C35 28 29 34 24 34 C19 34 13 28 13 21 C13 17 15 9 24 9 Z"/><path d="M13 21 H35"/><path d="M24 34 V38"/>') },
  { id: 'trofe', namn: 'Troféer', lista: TROFEER, ikon: svg('<path d="M14 4 H34 V14 C34 22 29 25 24 25 C19 25 14 22 14 14 Z"/><path d="M14 8 H6 C6 15 9 18 15 18 M34 8 H42 C42 15 39 18 33 18"/><path d="M24 25 V32 M16 36 H32"/>') },
  { id: 'pryl', namn: 'Prylar', lista: PRYLAR, ikon: svg('<circle cx="24" cy="20" r="15"/><circle cx="24" cy="20" r="6.5"/><path d="M13.5 9.5 L19 15 M34.5 9.5 L29 15 M13.5 30.5 L19 25 M34.5 30.5 L29 25"/>') },
];
const LAS = '<span class="bd-las" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="12" rx="3" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/></svg></span>';
// kameran: [vridning, höjd, avstånd (1 = hela båten syns), dit den tittar]. Vridning 0 = från sidan, 90 = rakt framifrån.
const VYER = {
  start: [44, 15, .88, [-.12, -.12, 0]], farg: [42, 13, .88, [-.12, -.12, 0]], monster: [26, 8, .9, [-.08, -.05, 0]], flagga: [20, 9, .92, [-.5, .3, 0]], flote: [32, 9, .42, [.3, .22, 1.5]], trofe: [54, 20, .86, [-.02, .05, 0]], pryl: [40, 19, .88, [-.1, 0, 0]],
  hajgap: [44, 7, .56, [1.12, .1, .1]], lagor: [40, 8, .62, [.95, .1, .1]],
  plats0: [52, 15, .46, [1.0, .42, 0]], plats1: [24, 18, .48, [-1.35, .42, .2]], plats2: [30, 24, .5, [-1.35, .42, -.15]],
  livboj: [12, 10, .52, [-.5, .2, .3]], fika: [38, 32, .46, [-.5, .25, -.1]], blommor: [18, 14, .5, [.6, .25, .4]], lykta: [58, 11, .6, [1.3, .4, 0]], hav: [44, 34, .56, [.35, .2, 0]], slinga: [38, 13, .86, [-.1, 0, 0]], ankare: [48, 10, .48, [1.3, .15, .3]], mas: [38, 15, .42, [-1.4, .55, -.3]],
  burk: [24, 14, .46, [0, .35, .4]], fotogen: [40, 14, .5, [1.05, .4, -.2]], krafta: [34, 9, .6, [-.6, .55, -.2]], lanternor: [74, 12, .5, [1.45, .35, 0]], stralk: [52, 15, .8, [.7, .25, -.2]], vatten: [40, 24, .95, [-.1, -.1, 0]], fyr: [36, 15, .56, [-.8, .4, 0]],
};

let R = null, scen = null, kamera = null, skal = null, bat = null, batId = '', stil = STANDARD(), art = '', vidKlar = null, flik = 'farg', oppen = false, visad = null, bygger = 0;
let saker = new Map();                      // nyckel -> { g, id, t (0–1 på väg in), ut }
const rorelse = new THREE.Group();          // allt som gungar tillsammans
const gung = { r: 0, vr: 0, p: 0, vp: 0, y: 0, vy: 0 };
const kam = { nu: [70, 34, 1.35, new THREE.Vector3(-.1, .2, 0)], fran: null, till: null, t: 1, drag: 0, dragH: 0, tyst: 0 };
let W = 0, H = 0, langre = 1, tid = 0, senast = 0, kvallNu = 0, kvallMal = 0, svepT = 1, gnistor = null;

// ---------- 3D ----------
function start() {
  R = new THREE.WebGLRenderer({ canvas: skal.querySelector('canvas'), antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.06; R.shadowMap.enabled = true; R.shadowMap.autoUpdate = false; R.shadowMap.type = THREE.PCFShadowMap;
  scen = byggScen(R); kamera = new THREE.PerspectiveCamera(38, 1, .1, 900); scen.scene.add(rorelse); scen.kvall(0);
  const mk = () => { const c = document.createElement('canvas'); c.width = 2048; c.height = 250; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.premultiplyAlpha = true; t.anisotropy = 8; return t; };
  FARG.gammal.value = mk(); FARG.ny.value = mk();
  // gnistor när en trofé landar
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.translate(32, 32); x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 6 : 30, a = i * Math.PI / 4; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill();
  const m = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color: linj(0xffe9a8), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  gnistor = Array.from({ length: 26 }, () => { const s = new THREE.Sprite(m.clone()); s.visible = false; s.renderOrder = 6; scen.scene.add(s); return s; });
}
// flötet guppar bredvid båten när man väljer dess färger
const flot = new THREE.Group(); flot.visible = false; flot.position.set(.3, 0, 1.5); flot.scale.setScalar(2.6);
{
  const { std } = window.BATSAKER.VERKTYG, botten = std(0xffffff, .3), topp = std(0xffffff, .3), del = (g, m) => { const x = new THREE.Mesh(g, m); x.castShadow = true; flot.add(x); };
  del(new THREE.SphereGeometry(.07, 32, 24).scale(1, 1.4, 1), botten); del(new THREE.SphereGeometry(.0712, 32, 16, 0, 6.29, 0, 1.6).scale(1, 1.4, 1), topp); del(new THREE.CylinderGeometry(.008, .01, .16, 10).translate(0, .16, 0), topp);
  flot.farger = [topp, botten];
}
function visaFlote() { flot.visible = oppen && flik === 'flote'; if (!flot.visible) return; if (flot.parent !== scen.scene) scen.scene.add(flot); const f = FLOTEN.find(x => x.id === stil.flote) || FLOTEN[0]; flot.farger.forEach((m, i) => m.color.copy(linj(i ? f.botten : f.topp))); R.shadowMap.needsUpdate = true; }
const fargAv = id => FARGER.find(f => f.id === id) || FARGER[0];
function mala(direkt) {
  const f = fargAv(stil.farg), byt = (a, b) => { const t = a.value; a.value = b.value; b.value = t; };
  if (svepT < 1) svepT = FARG.svep.value = 1;
  byt(FARG.gammal, FARG.ny); FARG.ger.value.copy(FARG.ner.value); FARG.gyta.value.copy(FARG.nyta.value);
  const t = FARG.ny.value, c = t.image; ritaSida(c.getContext('2d'), c.width, c.height, f, stil.monster, ORIGINAL_M[batId], sorten(batId).malning); t.needsUpdate = true;
  const k = linj(f.hex || '#ffffff'), [me, ma, sk] = f.yta || !f.hex && sorten(batId).yta || [0, .3, 0]; FARG.ner.value.set(k.r, k.g, k.b, f.hex ? 1 : 0); FARG.nyta.value.set(me, ma, sk, 0);
  svepT = FARG.svep.value = direkt ? 1 : 0;
}
async function stallIn(id) {                // bygger båten (och flyttar över allt som sitter på den)
  if (bat && batId === id) return;
  const ny = await byggBat(id);
  if (bat) { rorelse.remove(bat.g); for (const s of saker.values()) rorelse.remove(s.g); saker.clear(); }
  bat = ny; batId = id; rorelse.add(bat.g); scen.skugga(bat.K); bat.lampor = new Set(); bat.g.traverse(o => { if (o.isMesh && o.material.userData.ljus) bat.lampor.add(o.material); });      // lampor som hör till båten
}
const onskade = () => {                     // vilka saker som ska synas just nu
  const l = new Map(); if (stil.flagga !== 'ingen') l.set('flagga', 'flagga-' + stil.flagga);
  stil.trofeer.forEach((t, i) => { if (t) l.set('trofe' + i, t); }); for (const p of stil.prylar) l.set(p, p); return l;
};
// pokalerna räknar själva ut färgen som den ska synas, men i spegelbilden och på fotona ska den vara linjär som allt annat
const fixaPokal = g => g.traverse(o => { const u = o.material && o.material.uniforms; if (u && u.linjar) o.onBeforeRender = R => { u.linjar.value = R.getRenderTarget() ? 1 : 0; u.t.value = tid; }; });
async function ordna(direkt) {              // lägger till och tar bort saker så att båten stämmer med stilen
  const vill = onskade(), nr = ++bygger;
  for (const [k, s] of [...saker]) if (s.ut === undefined && vill.get(k) !== s.id) { if (direkt || k === 'flagga') { rorelse.remove(s.g); } else { s.ut = 0; saker.set(k + '~' + nr, s); } saker.delete(k); }
  for (const [k, id] of vill) {
    if (saker.has(k)) continue;
    const s = { id, t: direkt ? 1 : 0, g: new THREE.Group(), landat: !!direkt }; saker.set(k, s);
    const g = await byggSak(id, art, bat); if (saker.get(k) !== s) continue; fixaPokal(g);
    stallSak(g, id, bat, k.startsWith('trofe') ? +k[5] : 0); s.inne = g; s.g.add(g); rorelse.add(s.g); s.klar = true;
  }
  glesaLjus(); R.shadowMap.needsUpdate = true;
}
// Varje lampa som lyser upp båten kostar i varenda bildpunkt, så högst sex gör det samtidigt. De andra glöder ändå.
// Fler än två lampor lyser svagare var för sig, annars blir båten vit.
const LJUSMAX = 6; let dampning = 1;
function glesaLjus() {
  const l = []; for (const s of saker.values()) if (s.inne && s.ut === undefined) s.inne.traverse(o => { if (o.isPointLight) l.push([s.id === 'slinga' ? 1 : 0, o]); });
  l.sort((a, b) => a[0] - b[0]).forEach(([, o], i) => { o.visible = i < LJUSMAX; }); dampning = Math.min(1, (2 / Math.max(1, l.filter(x => !x[0]).length)) ** .75);
}
function landa(s) {                         // båten gungar till, ringar på vattnet, och gnistor runt en trofé
  const p = s.inne.position, tung = arTrofe(s.id) || s.id === 'ankare' || s.id === 'fika' ? 1 : .45;
  gung.vr += p.z * .32 * tung + .02; gung.vp += -p.x * .1 * tung; gung.vy -= .16 * tung;
  const u = scen.vatten.material.uniforms.uPlums.value; u.set(p.x * .4, p.z * .4, .5, tung);
  if (arTrofe(s.id)) gnistor.forEach((g, i) => { const a = i / 26 * 6.283 * 3.1, r = .16 + .1 * ((i * 7) % 5) / 5; g.position.set(p.x + Math.cos(a) * r, p.y + .1 + .4 * ((i * 11) % 7) / 7, p.z + Math.sin(a) * r); g.userData = { t: -((i * 5) % 9) * .03, v: new THREE.Vector3(Math.cos(a) * .35, .35 + .3 * ((i * 3) % 5) / 5, Math.sin(a) * .35) }; g.visible = true; });
}
function till(vy, tidS = 1.1) {
  let v = VYER[vy] || VYER[platsen(vy)] || VYER.start; const tp = bat && bat.plats.trofe; if (tp && /^plats/.test(vy)) v = [v[0], v[1], v[2], [tp[+vy[5]][0], .42, tp[+vy[5]][1] / 2]];      // båtar med egna platser för troféerna
  if (bat && sorten(batId).babord && /^(start|farg|monster)$/.test(vy)) v = [180 - v[0], ...v.slice(1)];      // utriggaren visas från sidan med flottören
  kam.fran = kam.nu.map(x => x.clone ? x.clone() : x);
  let a = v[0]; while (a - kam.fran[0] > 180) a -= 360; while (a - kam.fran[0] < -180) a += 360;
  kam.till = [a, v[1], v[2], new THREE.Vector3(...v[3])]; kam.t = 0; kam.tidS = tidS; kam.drag = kam.dragH = 0;
}
// så långt bort att hela båten ryms, vilken form skärmen än har
function avstand(az) { const a = az * Math.PI / 180, b = Math.abs(Math.cos(a)) * 5.0 + Math.abs(Math.sin(a)) * 1.75 + .25, t = Math.tan(kamera.fov * Math.PI / 360); return Math.max(b / 2 / (t * kamera.aspect), 2.05 / 2 / t) + .9; }
function steg(dt) {
  tid += dt; klocka.value = tid; scen.uT.value = tid;
  // kameran
  if (kam.t < 1) { kam.t = Math.min(1, kam.t + dt / kam.tidS); const k = mjuk(kam.t), f = kam.fran, t = kam.till; kam.nu = [lerp(f[0], t[0], k), lerp(f[1], t[1], k), lerp(f[2], t[2], k), f[3].clone().lerp(t[3], k)]; }
  else if (!kam.tar) { kam.nu[0] += kam.drag * dt; kam.nu[1] = klamp(kam.nu[1] + kam.dragH * dt, 4, 78); const br = Math.exp(-dt * 3.2); kam.drag *= br; kam.dragH *= br; }
  const [az, el, av, m] = kam.nu, a = (az + Math.sin(tid * .35) * 1.6) * Math.PI / 180, e = el * Math.PI / 180, d = avstand(44) * av * langre;
  kamera.position.set(m.x + Math.sin(a) * Math.cos(e) * d, Math.max(.12, m.y + Math.sin(e) * d), m.z + Math.cos(a) * Math.cos(e) * d); kamera.lookAt(m); kamera.updateMatrixWorld();
  // gungningen: vågorna hela tiden, och en knuff när något landar
  for (const [x, v, k] of [['r', 'vr', 26], ['p', 'vp', 30], ['y', 'vy', 34]]) { gung[v] += (-k * gung[x] - 2.6 * gung[v]) * dt; gung[x] += gung[v] * dt; }
  rorelse.rotation.set(Math.sin(tid * 1.25) * .016 + Math.sin(tid * 2.3) * .006 + gung.r, 0, Math.sin(tid * .95 + 1) * .008 + gung.p); rorelse.position.y = Math.sin(tid * 1.6) * .011 + gung.y;
  if (flot.visible) { flot.position.y = .13 + Math.sin(tid * 1.9) * .025; flot.rotation.set(Math.sin(tid * 1.7) * .1, 0, Math.cos(tid * 1.3) * .1); }
  const u = scen.vatten.material.uniforms.uPlums.value; u.z += dt * 1.1; u.w *= Math.exp(-dt * 1.5);
  // färgen dras ut från fören
  if (svepT < 1) { svepT = Math.min(1, svepT + dt / 1.05); FARG.svep.value = svepT * svepT * (3 - 2 * svepT); }
  // saker på väg in och ut
  for (const [k, s] of saker) {
    if (s.ut !== undefined) { s.ut += dt / .22; if (s.ut >= 1) { rorelse.remove(s.g); saker.delete(k); R.shadowMap.needsUpdate = true; continue; } s.g.position.y = s.ut * s.ut * .35; s.inne && s.inne.scale.setScalar((s.skala || 1) * (1 - s.ut)); R.shadowMap.needsUpdate = true; continue; }
    if (!s.klar) continue; if (s.skala === undefined) s.skala = s.inne.scale.x;
    if (s.t < 1) {
      const fore = s.t; s.t = Math.min(1, s.t + dt / .85); const fall = .42, x = s.t; let y;
      if (x < fall) y = 1 - (x / fall) ** 2; else { const q = (x - fall) / (1 - fall); y = Math.abs(Math.sin(q * Math.PI * 2)) * .11 * (1 - q) ** 2; }
      s.g.position.y = y * .95; s.inne.scale.setScalar(s.skala * lerp(.5, 1, klamp(x / .25, 0, 1))); if (fore < fall && x >= fall) landa(s); R.shadowMap.needsUpdate = true;
    }
    if (s.rors === undefined) { s.rors = []; s.ljus = []; s.inne.traverse(o => { if (o.userData.rors) s.rors.push(o); const d = o.material && o.material.userData || {}, m = o.userData.ljus || d.ljus || d.styrka; if (m || o.userData.sken) s.ljus.push([o, m]); }); }
    for (const o of s.rors) o.userData.rors(tid);
    for (const [o, m] of s.ljus) { const bl = 1 + .04 * Math.sin(tid * 9 + o.id); if (o.isLight) o.intensity = lerp(m[0], m[1], kvallNu) * bl * dampning; else if (o.material.uniforms) { o.material.uniforms.styrka.value = lerp(m[0], m[1], kvallNu) * bl; o.visible = kvallNu > 0; } else if (o.userData.sken) o.material.opacity = lerp(.1, .85, kvallNu) * bl; else o.material.emissiveIntensity = lerp(m[0], m[1], kvallNu) * bl; }
  }
  for (const m of bat ? bat.lampor : []) m.emissiveIntensity = lerp(...m.userData.ljus, kvallNu);
  for (const g of gnistor) if (g.visible) { const q = g.userData; q.t += dt; if (q.t > .8) { g.visible = false; continue; } const k = klamp(q.t / .8, 0, 1); if (q.t > 0) g.position.addScaledVector(q.v, dt * (1 - k)); g.scale.setScalar(.085 * Math.sin(k * Math.PI)); g.material.rotation = q.t * 4; }
  if (kvallNu !== kvallMal) { kvallNu = kvallNu < kvallMal ? Math.min(kvallMal, kvallNu + dt / 1.2) : Math.max(kvallMal, kvallNu - dt / .9); scen.kvall(kvallNu * kvallNu * (3 - 2 * kvallNu)); }
}
function matt() {
  const r = skal.querySelector('.bd-scen').getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  if (!r.width || (r.width === W && r.height === H)) return; W = r.width; H = r.height;
  R.setPixelRatio(dpr); R.setSize(W, H, false); scen.storlek(W * dpr, H * dpr);
  // liggande går vyn in 28 px under menyns rundade kant: båten ska hamna mitt i det som syns, och hela båten ska rymmas
  const under = matchMedia('(orientation:landscape)').matches ? 28 : 0; langre = under ? 1.09 : 1;
  kamera.aspect = (W - under) / H; kamera.setViewOffset(W - under, H, 0, 0, W, H);
}
function slinga(n) {
  if (!oppen) return; requestAnimationFrame(slinga);
  const dt = Math.min(.05, (n - senast) / 1000 || .016); senast = n; if (!bat) return;
  matt(); steg(dt); scen.rita(kamera, kam.nu[3]);
}

// ---------- små bilder på knapparna ----------
// Sakernas bilder är färdiga filer (img/batstil/saker/), fotade av verktyg/rita_batsaker.js med sakfoto(). 
const sakBild = id => `img/batstil/saker/${id}.webp`;
const VRID = { mas: .5, hav: .5, livboj: .25, ankare: .25, stralk: -1, lanternor: 0, na_hatt: -.55, af_surikat: -.45 };      // hur saken är vänd på bilden (en egen vinkel, eller samma som den som brukar ha platsen)
async function sakfoto(id, B = 236, vrid = VRID[id] ?? VRID[platsen(id)] ?? .3) {       // -> { bild, b, h, y } canvasen, och hur stor den är i meter och hur högt dess mitt sitter
  // ljusslingan går annars runt hela båten: på knappen syns bara en kort bit av den
  const bit = { bagar: 6, foto: true, kant: t => new THREE.Vector3(id === 'slinga' ? ((t < .5 ? t : 1 - t) - .265) * .75 : t < .5 ? -.062 : .062, .1, 0) };
  const s = new THREE.Scene(), g = await byggSak(id, art, ['slinga', 'lanternor', 'vatten'].includes(id) ? bit : bat); fixaPokal(g); g.rotation.set(0, vrid, 0); s.add(g); s.environment = scen.scene.environment; s.environmentIntensity = .85;
  const bort = []; g.traverse(o => { if (o.userData.sken || o.isPointLight || (o.material && o.material.userData && o.material.userData.styrka)) bort.push(o); }); bort.forEach(o => o.removeFromParent());
  const l = new THREE.DirectionalLight(linj(0xfff1dc), 2.6); l.position.set(1.5, 3, 3); s.add(l); g.updateMatrixWorld(true);
  const del = g.getObjectByName('bild'), b = new THREE.Box3().setFromObject(del || g), c = b.getCenter(new THREE.Vector3()), st = b.getSize(new THREE.Vector3()), k = new THREE.PerspectiveCamera(22, 1.18, .05, 40);
  const d = Math.max(st.y * 1.08, st.x / 1.18 * 1.06, st.z) / 2 / Math.tan(11 * Math.PI / 180) + st.z / 2; k.position.set(c.x, c.y + d * .22, c.z + d); k.lookAt(c);
  const HO = Math.round(B / 1.18), rt = new THREE.WebGLRenderTarget(B, HO, { samples: 4 }), e = R.getClearAlpha(); rt.texture.colorSpace = THREE.SRGBColorSpace;      // sRGB: färgerna kommer ut som de ska synas
  // ritas i en egen bild, så att vyn bakom inte blinkar
  R.setClearAlpha(0); R.setRenderTarget(rt); R.clear(); R.render(s, k); const px = new Uint8Array(B * HO * 4); R.readRenderTargetPixels(rt, 0, 0, B, HO, px); R.setRenderTarget(null); R.setClearAlpha(e); rt.dispose();
  const cv = document.createElement('canvas'); cv.width = B; cv.height = HO; const x = cv.getContext('2d'), im = x.createImageData(B, HO);
  for (let j = 0; j < HO; j++) for (let i = 0; i < B; i++) { const q = ((HO - 1 - j) * B + i) * 4, r = (j * B + i) * 4; for (let n = 0; n < 3; n++) im.data[r + n] = px[q + n]; im.data[r + 3] = px[q + 3]; } x.putImageData(im, 0, 0);
  const h = 2 * Math.tan(11 * Math.PI / 180) * Math.hypot(d, d * .22); return { bild: cv, b: h * 1.18, h, y: c.y };
}
function sidBild(f, monster) {              // båten från sidan med mönstret på
  const c = document.createElement('canvas'), s = document.createElement('canvas'); s.width = 2048; s.height = 250; c.width = 260; c.height = 110; const x = c.getContext('2d');
  const grund = f.hex ? f : { hex: { traeka: '#b98a56', plast: '#eceae4', alu: '#aab0b6', snabb: '#c4202a', fiskebat: '#3d7d58', lyx: '#7a3520' }[batId] || sorten(batId).ton, m: ORIGINAL_M[batId] };
  ritaSida(s.getContext('2d'), 2048, 250, sorten(batId).malning && !f.hex ? { m: grund.m } : grund, monster, grund.m, sorten(batId).malning);
  const form = () => { x.beginPath(); x.moveTo(10, 28); x.quadraticCurveTo(150, 36, 252, 12); x.quadraticCurveTo(238, 72, 206, 92); x.lineTo(20, 92); x.closePath(); }; form(); x.save(); x.clip(); x.drawImage(s, 0, 0, 2048, 250, 6, 10, 250, 84);
  const g = x.createLinearGradient(0, 20, 0, 92); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(.35, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,30,.28)'); x.fillStyle = g; x.fillRect(0, 0, 260, 110); x.restore(); x.lineWidth = 4; x.strokeStyle = 'rgba(20,36,61,.55)'; x.stroke(); return c.toDataURL();
}

// ---------- menyn ----------
// färger som inte är en enda ton (rita i batvarldar.js): en bit av båtens sida
const fargprov = s => { const c = document.createElement('canvas'); c.width = 330; c.height = c.width / 3; ritaSida(c.getContext('2d'), c.width, c.height, s, 'inget'); return `url(${c.toDataURL('image/jpeg', .9)}) 40% 12%/auto 118%`; };
const vald = (f, id) => f === 'farg' ? stil.farg === id : f === 'monster' ? stil.monster === id : f === 'flagga' ? stil.flagga === id : f === 'flote' ? stil.flote === id : f === 'trofe' ? stil.trofeer.includes(id) : stil.prylar.includes(id);
const $ = s => skal.querySelector(s);
function rutaBild(f, s) {
  if (f === 'farg') return `<i class="bd-farg${s.yta ? ' yta' + s.yta[2] + (s.yta[0] === 1 ? ' metall' : '') : ''}" style="--f:${s.rita ? fargprov(s) : s.hex || 'transparent'}">${s.hex ? '' : `<img src="${sidBild(s, 'inget')}" alt="">`}</i>`;
  if (f === 'monster') return `<img src="${sidBild(fargAv(stil.farg), s.id)}" alt="">`;
  if (f === 'flote') return `<svg class="bd-flot" viewBox="0 0 60 126" aria-hidden="true"><rect x="27" y="2" width="6" height="42" rx="3" fill="${s.topp}"/><path d="M30 34c16 0 20 18 20 28 0 14-10 28-20 34C20 90 10 76 10 62c0-10 4-28 20-28z" fill="${s.botten}"/><path d="M30 34c16 0 20 18 20 28H10c0-10 4-28 20-28z" fill="${s.topp}"/><path d="M30 34c16 0 20 18 20 28 0 14-10 28-20 34 7-8 12-20 12-34 0-10-3-22-12-28z" fill="#000" opacity=".14"/><ellipse cx="21" cy="54" rx="4" ry="9" fill="#fff" opacity=".55" transform="rotate(14 21 54)"/><rect x="28" y="94" width="4" height="28" rx="2" fill="#394b5c"/></svg>`;
  if (s.id === 'ingen') return '<svg class="bd-ingen" viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><circle cx="20" cy="20" r="14"/><path d="M10.5 29.5 L29.5 10.5"/></svg>';
  if (s.id === 'rekord' && art) return '<img data-rekord alt="">';           // tavlan har spelarens egen fisk
  return `<img src="${sakBild((f === 'flagga' ? 'flagga-' : '') + s.id)}" alt="">`;
}
const kr = n => Math.round(n).toLocaleString(SPRAK.lokal) + ' kr', kort = n => n >= 1e6 ? TXT`${n / 1e6} milj.` : kr(n), pengar = () => window.SPEL.S.pengar;
// Har man varit i flera världar står varje världs saker under dess namn, den man är i först. Annars ser listan ut som en vanlig lista
function grupper(typ, lista) {              // -> [[världens namn eller '', sakerna]]
  const V = window.VARLD, l = lista.filter(s => synlig(typ, s)), v = s => s.varld || 'norden', nu = V ? V.id : 'norden', alla = [nu, 'norden', ...Object.keys(VARLDAR)].filter((id, i, a) => a.indexOf(id) === i && l.some(s => v(s) === id && s.krav));
  if (!l.some(s => s.varld)) return [['', l]];
  return alla.map((id, i) => [V.hitta(id).namn, l.filter(s => s.krav || typ === 'pryl' ? v(s) === id : !i)]);      // det som betyder "inget" ligger allra först, i vilken värld man än är
}
// långa ord får delas i skarven när rutan är smal: Jätte-maskalungen
const delbart = namn => namn.replace(/(Jätte|Kungs|Djuphavs|Godahopps|Sjögräs|Skepps|Skogs|Bäver|Flodhäst|Florida|Atlant|Papyrus|Victoria|Tanganyika|Kongo|Hjulbåts|Alligator|Kalebass|Över)(?=[a-zåäö]{5})/g, '$1\u00ad');
function ruta(s) {                          // det som köps visar priset i stället för ett lås. Gult = man har råd
  const k = krav(flik, s), marke = k.klar ? '' : k.pris ? `<span class="bd-pris${k.salu && pengar() >= k.pris ? ' rad' : ''}">${kort(k.pris)}</span>` : LAS;
  return `<button data-id="${s.id}" class="${k.klar ? '' : 'last'}${k.klar && arNy(flik, s.id) ? ' ny' : ''}"><span class="bd-bild">${rutaBild(flik, s)}${marke}</span><span class="bd-namn">${delbart(s.namn)}</span></button>`;
}
function ritaFlik(kvar = false) {           // kvar = stå kvar där man har rullat
  const F = FLIKAR.find(f => f.id === flik), r = $('.bd-rutor'), y = kvar ? r.scrollTop : 0, [n, alla] = samlat();
  $('.bd-samlat').textContent = TXT`${n} av ${alla} upplåsta`; $('.bd-slump').hidden = n < 4;
  skal.querySelectorAll('.bd-flikar button').forEach(b => b.classList.toggle('vald', b.dataset.f === flik));
  r.className = 'bd-rutor bd-' + flik;
  r.innerHTML = grupper(flik, F.lista).map(([namn, l]) => { const m = l.filter(s => s.krav); return (namn ? `<h3 class="bd-varld">${namn} <span>${TXT`${m.filter(s => krav(flik, s).klar).length} av ${m.length}`}</span></h3>` : '') + l.map(ruta).join(''); }).join(''); r.scrollTop = y;
  const re = r.querySelector('img[data-rekord]'); if (re) sakfoto('rekord').then(f => { re.src = f.bild.toDataURL(); }).catch(() => { re.src = sakBild('rekord'); });
  visad = null; markera(); visaFlote();
}
function markera() {
  const F = FLIKAR.find(f => f.id === flik), i = $('.bd-info');
  $('.bd-rutor').querySelectorAll('button').forEach(b => { const v = vald(flik, b.dataset.id); b.classList.toggle('vald', v); b.setAttribute('aria-pressed', v); b.classList.toggle('visad', visad === b.dataset.id); });
  const s = visad && F.lista.find(x => x.id === visad), k = s && krav(flik, s);
  const stapel = (nu, mal) => `<i class="bd-stapel"><i style="width:${Math.min(100, Math.floor(nu / mal * 100))}%"></i></i>`, n = x => x.toLocaleString(SPRAK.lokal);
  if (k && k.salu && pengar() >= k.pris) i.innerHTML = `<b>${s.namn}</b><button class="knapp guld liten bd-kop"><span>${TXT`Köp för ${kr(k.pris)}`}</span></button>`;
  else if (k && k.salu) i.innerHTML = `<b>${s.namn}</b><span>${k.text}, <em>${TXT`du har ${kr(pengar())}`}</em></span>${stapel(pengar(), k.pris)}`;
  else if (k && !k.klar) i.innerHTML = `<b>${s.namn}</b><span>${k.text}${k.mal ? ` <em>${TXT`${n(k.nu)} av ${n(k.mal)}`}</em>` : ''}</span>${k.mal ? stapel(k.nu, k.mal) : ''}`;
  else {
    const namn = F.lista.filter(x => vald(flik, x.id)).map(x => x.namn), rubrik = TXT({ farg: 'Båtens färg', monster: 'Mönster på sidan', flagga: 'Flagga i aktern', flote: 'Flötet på linan', trofe: 'Troféer på båten', pryl: 'Prylar på båten' }[flik]), antal = { trofe: PLATSER, pryl: PRYLPLATSER }[flik];
    i.innerHTML = `<b>${rubrik}</b><span>${antal ? TXT`${namn.length} av ${antal}` : namn[0]}</span>`;
  }
}
function valj(id) {
  const F = FLIKAR.find(f => f.id === flik), s = F.lista.find(x => x.id === id), k = krav(flik, s);
  visad = null; kvallMal = 0;
  if (!k.klar) { visad = id; markera(); const b = $(`.bd-rutor button[data-id="${id}"] .bd-bild`); b.animate([{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 260 }); return; }
  if (flik === 'farg') { if (stil.farg === id) return; stil.farg = id; mala(); till('farg'); }
  else if (flik === 'monster') { if (stil.monster === id) return; stil.monster = id; mala(); till(VYER[id] ? id : 'monster'); }
  else if (flik === 'flagga') { stil.flagga = id; ordna(); till('flagga'); }
  else if (flik === 'flote') { stil.flote = id; visaFlote(); till('flote'); }
  else if (flik === 'trofe') {
    // tryck en gång till för att ta bort. Är alla tre platser tagna byts den som har stått längst ut, så det blir aldrig "fullt".
    let p = stil.trofeer.indexOf(id);
    if (p >= 0) { stil.trofeer[p] = null; turordning = turordning.filter(x => x !== p); till('trofe'); }
    else { p = stil.trofeer.indexOf(null); if (p < 0) p = turordning.shift() ?? 0; stil.trofeer[p] = id; turordning = turordning.filter(x => x !== p).concat(p); till('plats' + p); }
    ordna();
  } else {
    if (stil.prylar.includes(id)) { stil.prylar = stil.prylar.filter(x => x !== id); till('pryl'); } else { stil.prylar = [...stil.prylar.filter(x => platsen(x) !== platsen(id)), id]; till(id); if (s.ljus) kvallMal = 1; }      // den som satt på samma ställe byts ut
    const klart = ordna(), mal = kam.till; if (platsen(id) !== id) klart.then(() => { const x = saker.get(id); if (x && x.inne && kam.till === mal) { mal[3].set(x.inne.position.x, x.inne.position.y + (platsen(id) === 'livboj' ? .02 : .12), x.inne.position.z * .7); if (bat.egna && platsen(id) === 'krafta') mal[0] -= 2 * VYER.krafta[0]; } });      // titta dit den hamnade på just den här båten, och på facklan lite snett bakifrån, så att inget segel skymmer
  }
  markera();
}
function kopSak() {                         // köpt: den sätts på båten direkt
  const id = visad, knapp = $('.bd-kop'); if (!id || !kop(flik, id)) return;
  const [x, y] = window.SPEL.centrum(knapp); try { window.SPEL.LJ.kop(); } catch (e) {} window.SPEL.burst(x, y, 14, { form: 'mynt', fart: 7, upp: 5, st: 8, liv: 50 });
  ritaFlik(true); valj(id);
}
let turordning = [0, 1, 2];
const slump = l => l[Math.floor(Math.random() * l.length)];
function slumpa() {                         // en hel design på en gång, bara av sånt man har låst upp
  const har = (typ, l) => l.filter(s => krav(typ, s).klar), blanda = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1].id), t = blanda(har('trofe', TROFEER)).slice(0, PLATSER);
  const annan = (typ, l, nu) => (slump(har(typ, l).filter(x => x.id !== nu)) || { id: nu }).id;      // helst en annan än den man har
  stil = { farg: annan('farg', FARGER, stil.farg), monster: slump(har('monster', MONSTER)).id, flagga: (slump(har('flagga', FLAGGOR).slice(1)) || FLAGGOR[0]).id, trofeer: Array.from({ length: PLATSER }, (_, i) => t[i] || null), flote: annan('flote', FLOTEN, stil.flote), prylar: blanda(har('pryl', PRYLAR)).filter((id, i, a) => a.findIndex(x => platsen(x) === platsen(id)) === i).slice(0, 2 + Math.floor(Math.random() * 3)) };
  turordning = [0, 1, 2]; kvallMal = 0; mala(); ordna(); till(flik === 'flote' ? 'flote' : 'start', 1.4); if (flik === 'monster') ritaFlik(); else { visad = null; markera(); visaFlote(); }
}

// ---------- fingret: vrid och zooma ----------
function styrning(el) {
  const F = new Map(); let nyp = 0;
  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); F.set(e.pointerId, [e.clientX, e.clientY, performance.now()]); kam.tar = true; kam.t = 1; kam.drag = kam.dragH = 0; nyp = 0; });
  el.addEventListener('pointermove', e => {
    const p = F.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1], n = performance.now(), dt = Math.max(.008, (n - p[2]) / 1000); p[0] = e.clientX; p[1] = e.clientY; p[2] = n;
    if (F.size === 2) { const [a, b] = [...F.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (nyp) kam.nu[2] = klamp(kam.nu[2] * nyp / d, .45, 1.5); nyp = d; return; }
    kam.nu[0] -= dx * .42; kam.nu[1] = klamp(kam.nu[1] + dy * .3, 4, 78); kam.drag = lerp(kam.drag, -dx * .42 / dt, .5); kam.dragH = lerp(kam.dragH, dy * .3 / dt, .5);
  });
  const upp = e => { const p = F.get(e.pointerId); F.delete(e.pointerId); nyp = 0; if (!F.size) { kam.tar = false; if (p && performance.now() - p[2] > 80) kam.drag = kam.dragH = 0; } };
  el.addEventListener('pointerup', upp); el.addEventListener('pointercancel', upp);
  el.addEventListener('wheel', e => { e.preventDefault(); kam.t = 1; kam.nu[2] = klamp(kam.nu[2] * Math.exp(e.deltaY * .001), .45, 1.5); }, { passive: false });
}

// ---------- öppna och stänga ----------
function bygg() {
  skal = document.createElement('div'); skal.className = 'bd'; skal.setAttribute('role', 'dialog'); skal.setAttribute('aria-label', TXT('Båtens utseende'));
  skal.innerHTML = `<div class="bd-scen"><canvas aria-label="${TXT('Din båt i 3D. Dra för att vrida den.')}"></canvas><button class="bd-slump"><svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="5" width="30" height="30" rx="8" fill="none" stroke="currentColor" stroke-width="3.4"/><g fill="currentColor"><circle cx="13.5" cy="13.5" r="3"/><circle cx="26.5" cy="13.5" r="3"/><circle cx="20" cy="20" r="3"/><circle cx="13.5" cy="26.5" r="3"/><circle cx="26.5" cy="26.5" r="3"/></g></svg><span>${TXT('Slumpa')}</span></button><div class="bd-samlat"></div></div>
    <div class="bd-panel"><div class="bd-flikar">${FLIKAR.map(f => `<button data-f="${f.id}">${f.ikon}<span>${TXT(f.namn)}</span></button>`).join('')}</div><div class="bd-info" aria-live="polite"></div><div class="bd-rutor"></div><button class="knapp gron bd-klar"><span>${TXT('Klar')}</span></button></div>`;
  document.body.appendChild(skal);
  $('.bd-flikar').onclick = e => { const b = e.target.closest('[data-f]'); if (!b || b.dataset.f === flik) return; flik = b.dataset.f; kvallMal = 0; ritaFlik(); till(flik); };
  $('.bd-rutor').onclick = e => { const b = e.target.closest('[data-id]'); if (b) valj(b.dataset.id); }; $('.bd-info').onclick = e => { if (e.target.closest('.bd-kop')) kopSak(); };
  $('.bd-klar').onclick = stang; $('.bd-slump').onclick = slumpa; styrning($('canvas'));
}
async function oppna(o) {
  while (fotar) await fotar.catch(() => {});
  clearTimeout(slappT); art = o.art; vidKlar = o.klar; stil = rena(o.stil); turordning = [0, 1, 2];
  if (!skal) bygg(); if (!R) start();
  skal.classList.add('oppen'); oppen = true; flik = 'farg'; kvallMal = 0; W = 0;
  await stallIn(o.bat); mala(true); await ordna(true); matt(); ritaFlik(); $('.bd-klar').focus({ preventScroll: true });
  kam.nu = [78, 40, 1.4, new THREE.Vector3(-.1, .2, 0)]; till('start', 1.9); scen.rita(kamera, kam.nu[3]); skal.classList.add('redo'); senast = performance.now(); requestAnimationFrame(slinga);
}
function stang() { if (!oppen) return; oppen = false; visaFlote(); skal.classList.remove('oppen', 'redo'); slappSnart(); if (vidKlar) vidKlar(structuredClone(stil)); }
// släpper grafikminnet när vyn inte har använts på en stund
let slappT = 0;
const slappSnart = () => { clearTimeout(slappT); slappT = setTimeout(() => {
  if (oppen || fotar || !R) return;
  R.dispose(); if (R.forceContextLoss) R.forceContextLoss(); skal.remove(); skal = R = scen = kamera = bat = gnistor = null; batId = ''; saker = new Map(); rorelse.clear(); FARG.gammal.value = FARG.ny.value = null;
}, 20000); };

// ---------- bilderna ovanifrån ----------
// Båten rakt uppifrån med genomskinlig bakgrund, i samma format som img/bat*.png (och img/bat3d/ när den är bred). dolj = delar som inte ska synas.
async function ovanifran(bredd, dolj) {
  const F = bat.form, L = bat.egna ? [F.w / 100, F.x0 / 100] : batId === 'traeka' || batId === 'plast' ? [5.1, -2.72] : [5.38, -3], B = bredd, HM = bat.egna ? F.h / 100 : 2, Ho = Math.round(bredd * HM / L[0]), s = scen.scene, dolda = [...s.children.filter(o => o !== rorelse && !o.isLight && o.visible), ...dolj];
  const rt = new THREE.WebGLRenderTarget(B, Ho, { samples: 4, colorSpace: THREE.SRGBColorSpace }), k = new THREE.PerspectiveCamera(2 * Math.atan(HM / 2 / 40) * 180 / Math.PI, B / Ho, 30, 50); k.position.set(L[1] + L[0] / 2, 40.35, 0); k.up.set(0, 0, -1); k.lookAt(L[1] + L[0] / 2, 0, 0);
  const sp = scen.sol.position.clone(); rorelse.rotation.set(0, 0, 0); rorelse.position.y = 0; scen.kvall(0); FARG.svep.value = 1; dolda.forEach(o => o.visible = false); scen.sol.position.set(-.42, .74, -.52).multiplyScalar(9);
  const duk = (saker.get('flagga') || {}).inne?.getObjectByName('bild'); if (duk) duk.rotation.x = -1.2;      // flaggan läggs ner, annars syns bara kanten uppifrån
  s.traverse(o => { if (o.userData.sken) o.material.opacity = .1; if (o.isPointLight) o.intensity = 0; if (o.material && o.material.userData && o.material.userData.styrka) o.material.uniforms.styrka.value = 0; });
  R.shadowMap.needsUpdate = true; R.setClearAlpha(0); R.setRenderTarget(rt); R.clear(); R.render(s, k); R.setRenderTarget(null);
  if (duk) duk.rotation.x = 0; dolda.forEach(o => o.visible = true); scen.sol.position.copy(sp); R.shadowMap.needsUpdate = true;
  const px = new Uint8Array(B * Ho * 4); await R.readRenderTargetPixelsAsync(rt, 0, 0, B, Ho, px); rt.dispose();
  const c = document.createElement('canvas'); c.width = B; c.height = Ho; const im = new ImageData(B, Ho);
  for (let j = 0; j < Ho; j++) im.data.set(px.subarray((Ho - 1 - j) * B * 4, (Ho - j) * B * 4), j * B * 4); c.getContext('2d').putImageData(im, 0, 0); return c;
}
let fotar = null; const OSYNLIG = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const bildruta = () => new Promise(r => { if (document.hidden) setTimeout(r, 30); else requestAnimationFrame(() => r()); });
// allt = även skrovet när det inte är målat, till de färdiga bilderna (verktyg/rita_batar.js)
function fota(bt, st, egen, allt) {               // -> { bild, ror?, skrov? } som canvas, se bilden() i batstil.js
  return fotar = (fotar || Promise.resolve()).catch(() => {}).then(async () => {
    while (oppen) await new Promise(r => setTimeout(r, 300));
    clearTimeout(slappT); if (!skal) bygg(); if (!R) start(); await bildruta();
    stil = rena(st); art = st.art || ''; await stallIn(bt); await bildruta(); mala(true); await ordna(true); await bildruta();
    const ut = {}, aror = bat.g.getObjectByName('aror'), alla = [...saker.values()].map(s => s.g), b = egen ? 1080 : 720;
    ut.bild = await ovanifran(b, []); await bildruta();
    if (aror) { ut.ror = await ovanifran(b, [aror]); await bildruta(); }
    if (malad(stil) || allt) {              // delarna som sticker upp är egna föremål i 3D-vyn: bara deras skugga är kvar på däcket
      const delar = bat.g.getObjectByName('delar'), fore = []; if (delar) delar.traverse(o => { if (o.isMesh) { fore.push([o, o.material]); o.material = OSYNLIG; } });
      ut.skrov = await ovanifran(egen ? Math.min(3060, R.capabilities.maxTextureSize) : 720, [...alla, ...(aror ? [aror] : [])]); for (const [o, m] of fore) o.material = m;
    }
    return ut;
  }).finally(() => { fotar = null; slappSnart(); });
}
window.BATVY = { oppna, fota, get redo() { return !!skal && skal.classList.contains('redo'); },
  // för test och för verktyg/rita_batsaker.js
  _test: { sakfoto,
    // båten från flera håll, till översiktsbilder: vyer = [[vridning, höjd, avstånd, x, y, z]] som i VYER
    ark: async (id, st, vyer, kvall, w, h) => {
      clearTimeout(slappT); if (!skal) bygg(); if (!R) start(); stil = rena(st); art = st.art || ''; await stallIn(id); mala(true); await ordna(true); const dpr = 2; langre = 1; R.setPixelRatio(dpr); R.setSize(w, h, false); scen.storlek(w * dpr, h * dpr); W = 0;
      kamera.aspect = w / h; kamera.clearViewOffset(); kvallNu = kvallMal = kvall; scen.kvall(kvall); kam.t = 1; kam.drag = kam.dragH = 0;
      return vyer.map(([a, b, c, x, y, z]) => { tid = 0; kam.nu = [a, b, c, new THREE.Vector3(x, y, z)]; steg(.016); steg(.016); scen.rita(kamera, kam.nu[3]); const d = document.createElement('canvas'); d.width = w * dpr; d.height = h * dpr; d.getContext('2d').drawImage(R.domElement, 0, 0); return d; });
    },
    stang, valj: (f, id) => { if (flik !== f) { flik = f; ritaFlik(); } valj(id); }, get stil() { return stil; }, steg, rita: () => scen.rita(kamera, kam.nu[3]), byt: async id => { await stallIn(id); mala(true); await ordna(true); }, set kvall(v) { kvallNu = kvallMal = v; scen.kvall(v); }, till, info: () => R && R.info.render, start: async (id, a) => { bygg(); start(); art = a; await stallIn(id); }, plats: id => { const s = [...saker.values()].find(s => s.id === id); return s && s.inne ? s.inne.position.toArray() : null; }, get lugn() { return [...saker.values()].every(s => s.klar || s.ut !== undefined); } } };
