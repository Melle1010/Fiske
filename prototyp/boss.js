// ================= BOSSAR (liveevent) =================
// En jättefisk som finns på ett ställe på kartan så länge eventet varar. Alla spelare ser den på samma plats, men var och en
// fångar sin egen (man påverkar aldrig varandra). Ungefär en gång i timmen kommer en boss av sig själv, på en slumpad tid, och är kvar i
// 30 till 40 minuter. Var tionde gång kommer två, i olika sjöar (schema.js). En fångad boss lämnar ibland ett kort event efter sig.
// Extra bossar läggs in i dashboarden, eller med en rad i live.json:
//   { "typ": "boss", "boss": "storgadda", "niva": 3, "start": "2026-12-27T18:00", "timmar": 2 }
// Flera bossar kan vara framme samtidigt (framme). nu är den som är närmast båten: den man fiskar på, och den som syns i 3D-vyn.
// Valfritt: "omrade": "storsjon" lägger bossen någon annanstans än i BOSSAR. Har en spelare inte låst upp området ligger bossen
// i Hemsjön för den spelaren, så att alla kan vara med.
//
// Tre nivåer (NIVAER, Melvin 2026-12-22): nivå 1 är en jättestor vanlig fisk, nivå 2 lyser och orkar mer, nivå 3 är sällsynt, orkar dubbelt
// så länge, har en egen storm och är värd mest. Varje boss har sina egna effekter (element, bosseffekter.js). Utan niva i raden: nivå 2.
//
// Kampen: bossen rusar (knappen är Vänta), blir trött (knappen blir fisken, tryck var som helst) och dras närmare. När orken är
// slut hoppar den upp till båten och fångstkortet kommer. Man kan inte förlora: trycker man inte i tid orkar bossen bara en
// stund till, och slutar man mitt i är den lika trött när man kommer tillbaka.
// Bossen är en vanlig fisk i det sparade spelet (art + varianter som redan finns, och f.boss = namnet på kortet).
//
// Lägg till en boss: en rad i BOSSAR och en bild i img/boss/ (från fiskar/png). 3D-kroppen byggs av bilden (byggKropp).
// och bilderna på nivå 2 och 3 tas av boss/bilder.cjs.
//   live.js    eventet, ikonen och kortet          bat.js    anropar uppdatera(), rita(), borja(), steg() och tryck()
//   pov3d.js   ritar bossen i 3D-vyn med bygg3D()  app.js    bossFisk() och fångstkortet
// Sagofiskarna (saga.js) lånar kampen: då är nu.gast fisken, och eventets boss väntar i undan tills kortet är stängt.
//
// En sagofisk kan också vara boss på kartan (Melvin 2026-12-22): varje hel timme är chansen 1 %, och den finns bara i 10 minuter
// (autoSaga). Då är nu.saga sant. Den har ingen nivå, orkar tre drag och är värd 15 % mer än den på kroken, som alla bossar
// (BOSS_MER i app.js). I live.json och dashboarden är den en vanlig boss med sagofiskens id: { "typ": "boss", "boss": "drakgaddan", ... }.
// Utan omrade: en slumpad sjö.
(() => {
const TXT = window.TXT || ((s, ...v) => s.raw ? String.raw({ raw: s }, ...v) : s);      // engelska om spelet är det (sprak.js). Utanför spelet är det alltid svenska
const BOSSAR = {
  // langd = meter i 3D-vyn, tjock = kroppens bredd mot höjden. look = utseendet på fisken. Storlek, ursprung och värde slumpas (bossFisk i app.js)
  // omrade = där den dyker upp om inget annat sägs, fler = andra områden där den kan komma av sig själv
  // en = så presenteras den på nivå 1, 2 och 3. element = effekterna på nivå 2 och 3 (bosseffekter.js), oga = var ögat är i bilden (0–1)
  // får saknas: dov = så mycket mörkare kroppen är under mönstret på nivå 2 (en ljus fisk blir annars nästan vit), lykta = [x, y, radie] där fisken bär på ett ljus
  storgadda: { namn: 'Storgäddan', art: 'gadda', en: ['En jättegädda', 'En glödande jättegädda', 'En brinnande jättegädda'], element: 'eld', oga: [.861, .43], omrade: 'hemsjon', fler: ['skogstjarnen', 'skargarden'], bild: 'img/boss/gadda.webp', langd: 6.6, tjock: .62, look: 'guldig' },
  jattemal: { namn: 'Jättemalen', art: 'mal', en: ['En jättemal', 'En frostig jättemal', 'En jättemal av is'], element: 'is', oga: [.9, .432], omrade: 'storsjon', fler: ['hemsjon', 'myrtjarnen'], bild: 'img/boss/mal.webp', langd: 6.8, tjock: .85, look: 'albino' },
  urstor: { namn: 'Urstören', art: 'stor', en: ['En uråldrig jättestör', 'En elektrisk jättestör', 'En jättestör full av blixtar'], element: 'blixt', oga: [.861, .412], omrade: 'langsjon', fler: ['fjallsjon', 'havet'], bild: 'img/boss/stor.webp', langd: 7, tjock: .8, look: 'silvrig' },
};
if (window.VARLD) window.VARLD.byt(BOSSAR, 'bossar');      // en annan värld har egna bossar (varld.js)
for (const id in BOSSAR) BOSSAR[id].id = id;
if (window.SPRAK) window.SPRAK.lista(BOSSAR, 'namn');
// varde = gånger snittet i BOSS_SNITT (app.js), ork = gånger så många drag, stor = hur stor den är i 3D-vyn och på kartan
const NIVAER = { 1: { varde: .6, ork: 1, stor: 1 }, 2: { varde: 1, ork: 1.5, stor: 1.04 }, 3: { varde: 2, ork: 2.2, stor: 1.14 } }, UTAN = 2;
const bildFor = (b, niva) => niva > 1 ? b.bild.replace('.webp', `-${niva}.webp`) : b.bild;
const klass = (b, niva) => b.saga ? 'boss-saga' : niva > 1 ? `boss-${b.element} boss-n${niva}` : '';      // färgerna i boss.css
const HEM = window.VARLD ? window.VARLD.hem : 'hemsjon';
const omradet = id => (window.OMRADEN || []).find(o => o.id === id);
const last = id => id !== HEM && !!window.UPPLASNING && !window.UPPLASNING.upplast(id);
const slumpOmrade = fro => { const O = Object.keys(window.BOSSPLATSER); return O[hash(fro + 'sjo') % O.length]; };      // en sagofisk har ingen egen sjö
const bossOmrade = (b, e) => { const o = e.omrade || b.omrade || slumpOmrade(e.fro); return last(o) ? HEM : o; };
const stalle = t => platsFor(t.fro, bossOmrade(t.boss, t), t.par && { fro: t.par.fro, omrade: last(t.par.omrade) ? HEM : t.par.omrade });      // t = det som typ() ger

// eventet i live.js: e = raden från schemat, servern eller live.json. Ger null om raden är fel skriven. fro = det som avgör var bossen är
const IKON = '<path d="M76 29C67 18 50 13 35 18c-8 2-14 8-19 13L4 19c5 11 5 28 0 40l12-12c8 12 24 18 39 14 8-2 15-7 19-13L55 42Z" fill="#fff"/><circle cx="53" cy="29" r="4.6" fill="var(--lc,#4a2470)"/><path d="M33 23q6 15 0 32" fill="none" stroke="var(--lc,#4a2470)" stroke-width="3.4" stroke-linecap="round"/>';
function typ(e) {
  const saga = !!window.Saga && Object.keys(window.Saga.FISK).includes(e.boss) && window.Saga.FISK[e.boss], b = saga || Object.keys(BOSSAR).includes(e.boss) && BOSSAR[e.boss];
  const niva = saga ? 0 : e.niva === undefined ? UTAN : e.niva, fro = typeof e.id === 'string' && e.id || e.boss + e.start;
  if (!b || (e.omrade && !omradet(e.omrade)) || !saga && (typeof niva !== 'number' || !NIVAER[niva])) return null;
  const t = {
    namn: b.namn, boss: b, niva, par: e.par, klass: ['boss', klass(b, niva)].join(' ').trim(), omrade: e.omrade, fro, bild: IKON,
    topp: saga ? `<span><img src="${b.img}" alt="" draggable="false"></span>` : `<span class="${niva > 1 ? '' : 'look-' + window.SPEL.lookKlass(b.look)}"><img src="${bildFor(b, niva)}" alt="" draggable="false"></span><b class="live-niva">${TXT`Nivå ${niva}`}</b>`,
    text: () => TXT`${TXT(saga ? 'En sagofisk' : b.en[niva - 1])} har kommit till ${(omradet(bossOmrade(b, { omrade: e.omrade, fro })) || window.OMRADEN[0]).namn}. Åk dit och fånga den.`,
    ga: () => akDit(stalle(t)),
    nyttigt: id => !tagna[id],                           // har man fångat bossen är eventet slut för den spelaren
  };
  return t;
}

// ---------------- bossarna som kommer av sig själva ----------------
// Raderna som i live.json för timmen som t ligger i: ingen, en eller två (schema.js). par = den andra bossen, när det är två
function auto(t) {
  return window.SCHEMA.bossar(t, Object.values(BOSSAR).map(b => ({ id: b.id, omraden: [b.omrade, ...b.fler] }))).map(b => ({ typ: 'boss', boss: b.boss, niva: b.niva, omrade: b.omrade, start: new Date(b.start).toISOString(), timmar: (b.slut - b.start) / 3600e3, par: b.par }));
}
// Sagofisken som boss: varje hel timme, dygnet runt, med 1 procents chans. Den är också samma för alla spelare.
// I snitt kommer den var fjärde dygn. Servern räknar likadant (server/src/bossar.js).
const SAGA = { chans: .01, minuter: 10 };
function autoSaga(t) {
  const pass = Math.floor(t / 3600e3), start = pass * 3600e3; if (!window.Saga || t >= start + SAGA.minuter * 60e3 || hash('saga' + pass) / 4294967296 >= SAGA.chans) return null;
  const F = window.Saga.FISKAR, O = Object.keys(window.BOSSPLATSER);
  return { typ: 'boss', boss: F[hash('sagafisk' + pass) % F.length].id, omrade: O[hash('sagaomrade' + pass) % O.length], start: new Date(start).toISOString(), timmar: SAGA.minuter / 60 };
}

// ---------------- vilka bossar spelaren redan har fångat ----------------
// Ligger för sig och inte i det sparade spelet (som platserna i platser.js), och glöms när eventet är slut.
const NYCKEL = window.VARLD ? window.VARLD.nyckel('fiske-boss') : 'fiske-boss';
let tagna = {};
try { const m = JSON.parse(localStorage.getItem(NYCKEL)); if (m && typeof m === 'object') tagna = m; } catch (e) {}
function tagen() {                             // fångstkortet är stängt: bossen är fångad
  if (!nu) return;
  if (nu.gast) { slutGast(); return; }
  const b = nu;
  for (const id in tagna) if (!(tagna[id] > Date.now())) delete tagna[id];
  tagna[nu.id] = nu.slut + 3600e3;
  try { localStorage.setItem(NYCKEL, JSON.stringify(tagna)); } catch (e) {}
  framme = framme.filter(x => x !== b); nu = null; window.LIVE.uppdatera(); window.LIVE.lamnar(b.id, b.boss.namn);
}

// ---------------- var bossen är ----------------
const RADIE = 520;            // så nära måste båten vara (världsenheter, träekan är 300 lång)
const CIRKEL = 330;           // bossen simmar runt båten i en ring som är så här stor
const LANGD = 400;            // skuggans längd på kartan
const M = 5.1 / 200;          // meter per världsenhet, som i pov3d.js
const klamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const sstep = (a, b, x) => { const t = klamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const vinkel = a => Math.atan2(Math.sin(a), Math.cos(a));
const B = () => window.__bat;
let framme = [];              // bossarna som finns just nu: { id, slut, boss, niva, saga, x, y, syn (0–1), kraft, max, skugga }
let nu = null;                // den av dem som är närmast båten, eller en sagofisk som man slåss mot
let undan = null;             // eventets boss medan man slåss mot en sagofisk
const nySkugga = (x, y) => ({ x: 0, y: 0, h: 0, v: 0, r: CIRKEL, cx: x, cy: y, skala: 1 });   // skuggan i vattnet, i världen
let skugga = nySkugga(0, 0);  // den som hör till nu

// Samma ställe för alla: slumpen börjar på det som står i raden (fro) och väljer ett av områdets ställen i bossplatser.js. De ligger på
// öppet vatten med plats för många båtar. Servern räknar ut samma ställe när bottarna ska dit (platsFor i server/src/bossar.js).
// par = { fro, omrade } för den andra bossen när två kommer samtidigt. Hamnar båda i samma sjö (för att spelaren inte har öppnat de andra)
// ligger den här så långt bort från den som det går.
function hash(text) {
  let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^ (h >>> 16)) >>> 0;
}
const stallen = omrade => window.BOSSPLATSER[omrade].split(' ').map(q => { const [x, y] = q.split(',').map(n => n * 100); return { x, y }; });
function platsFor(fro, omrade, par) {
  const L = stallen(omrade);
  if (!par || par.omrade !== omrade) return L[hash(fro) % L.length];
  const p = platsFor(par.fro, omrade), langt = q => Math.hypot(q.x - p.x, q.y - p.y); return L.reduce((a, q) => langt(q) > langt(a) ? q : a);
}
// slumptal 0–1 som alltid blir desamma för samma text (bossens värde, bossFisk i app.js)
function slump(text) { let n = 0; return () => hash(text + '/' + n++) / 4294967296; }
const KASTAT = { siktar: 1, kastar: 1, vantar: 1, napp: 1, boss: 1 };
const fiskar = () => { const f = B().fiske; return !!(f.plats && f.plats.boss && KASTAT[f.fas]) || strid !== null || B().kortOppet && f.boss; };

// anropas av bat.js varje bild
function uppdatera(dt) {
  const b = B(); if (!b || !b.redo || !window.LIVE || !window.UPPLASNING || !window.UPPLASNING.sparrar.length) return;
  if (nu && nu.gast) { matare(); musik(); farger(klass(nu.boss)); return; }
  const E = window.LIVE.aktiva.filter(e => e.typ.boss);
  for (const e of E) if (!framme.some(q => q.id === e.id)) { const p = stalle(e.typ); framme.push({ id: e.id, slut: e.slut, boss: e.typ.boss, niva: e.typ.niva || 1, saga: !!e.typ.boss.saga, ...p, syn: 0, max: 0, kraft: 0, skugga: nySkugga(p.x, p.y) }); }
  // den närmaste, men aldrig en annan mitt i ett kast. Den måste vara tydligt närmare, så att de inte byter fram och tillbaka
  const fisk = fiskar(), finns = q => E.some(e => e.id === q.id), langt = q => Math.hypot(q.x - b.bat.x, q.y - b.bat.y);
  if (!fisk) {
    const n = framme.filter(finns).sort((p, q) => langt(p) - langt(q))[0] || framme[0] || null;
    if (n !== nu && !(nu && n && finns(nu) && langt(n) > langt(nu) * .8)) { nu = n; if (nu) skugga = nu.skugga; }
  }
  // bossen simmar iväg när eventet är slut, men aldrig mitt i ett kast
  for (const q of framme) { const kvar = finns(q) || q === nu && fisk; q.syn = klamp(q.syn + dt / (kvar ? 1.5 : -1.5), 0, 1); q.borta = !q.syn && !kvar; if (!(q === nu && strid)) simma(q, dt, q === nu && fisk); }
  framme = framme.filter(q => !q.borta); if (nu && nu.borta) nu = null;
  farger(nu ? klass(nu.boss, nu.niva) : '');
  matare(); musik();
}
// Kasta-knappen och mätaren har bossens färger på nivå 2 och 3 (boss.css)
let farg = '';
function farger(k) { if (k === farg) return; const c = document.querySelector('.bat-scen').classList; c.remove(...farg.split(' ').filter(Boolean)); c.add(...k.split(' ').filter(Boolean)); farg = k; }
// låg och diskret musik så länge man fiskar på bossen: lugn medan man väntar på napp, dramatisk i kampen (ljud.js)
let spelar = 0;
function musik() {
  const f = B().fiske, niva = strid ? strid.lage === 'entre' && strid.entre.t < strid.entre.t2 ? 1 : 2 : nu && f.plats && f.plats.boss && KASTAT[f.fas] ? 1 : 0;
  if (niva || spelar) LJ('bossMusik', niva, strid ? 1 - nu.kraft / nu.max : 0, nu ? nu.niva : 1);
  spelar = niva;
}
const nara = () => window.POV3D && window.POV3D.aktiv ? 1 : .55;           // utan 3D-vyn syns bara vattnet närmast båten
// Skuggan simmar i en ring runt stället. Har man kastat simmar den i en mindre ring där flötet ligger.
function simma(q, dt, kastat) {
  const s = q.skugga, g = gubben(), k = 1 - Math.exp(-dt * 1.1), fx = s.x, fy = s.y;
  const mal = kastat ? { x: g.x + Math.cos(g.a) * 9.5 * nara() / M, y: g.y + Math.sin(g.a) * 9.5 * nara() / M, r: 100 } : { x: q.x, y: q.y, r: CIRKEL };
  s.cx += (mal.x - s.cx) * k; s.cy += (mal.y - s.cy) * k; s.r += (mal.r - s.r) * k; s.skala += ((kastat ? .7 : 1) - s.skala) * k;
  s.v += dt * 125 / s.r;
  s.x = s.cx + Math.cos(s.v) * s.r; s.y = s.cy + Math.sin(s.v) * s.r;
  if (fx || fy) { const d = Math.atan2(s.y - fy, s.x - fx); if (Math.hypot(s.x - fx, s.y - fy) > .01) s.h += vinkel(d - s.h) * Math.min(1, dt * 6); }
}
// där gubben sitter och åt vilket håll han kastar (samma som i pov3d.js laseStod)
function gubben() {
  const b = B(), p = b.fiskPos, c = Math.cos(b.bat.h), s = Math.sin(b.bat.h);
  return { x: b.bat.x + (c * p.x - s * p.y) * b.CM, y: b.bat.y + (s * p.x + c * p.y) * b.CM, a: b.bat.h + p.r };
}
// ligger båten vid bossen? Då blir Kasta-knappen bossens (bat.js platsHar). Bossen nappar fort.
const PLATS = { niva: 'boss', namn: 'Boss', boss: true, tur: 1, storlek: 1, napp: 2.2 };
const vid = (x, y) => nu && !nu.gast && nu.syn > .3 && !tagna[nu.id] && Math.hypot(nu.x - x, nu.y - y) < RADIE ? PLATS : null;
function akDit(p) {
  document.querySelector('#flikar [data-v=bat]').click();
  if (B().akTill) B().akTill(p.x, p.y);
}

// ---------------- kampen ----------------
// Allt räknas i meter från gubben: f = framåt, s = åt höger, y = höjden över vattnet, r = bossens riktning (0 = bort från båten).
let strid = null;
const bredd = () => klamp(innerWidth / innerHeight * 3.3, 1.7, 4.2);       // så långt åt sidorna bossen rusar: mindre på smala skärmar
const avst = () => lerp(6.6, 10, nu.kraft / nu.max);                       // ju tröttare desto närmare
const stor_ = () => nu.saga ? nu.boss.langd / 7 : NIVAER[nu.niva].stor;      // skuggans storlek: en sagofisk är mindre än bossarna
const LJ = (n, ...a) => { const L = window.LJUD; if (L && L[n]) L[n](...a); };
const VIB = (n, ...a) => { const V = window.VIBRATION; if (V && V[n]) V[n](...a); };
// bättre spö = färre drag: 7 med bambuspöet, 4 med Legendspöet. Nivå 2 orkar 11 till 6, nivå 3 orkar 15 till 9
const drag = () => { if (nu.saga) return window.Saga.ORK; const L = window.UTRUSTNING.spon; return Math.round((7 - Math.round(L.indexOf(window.utrustning.spo()) / (L.length - 1) * 3)) * NIVAER[nu.niva].ork); };

// en sagofisk har nappat: den är där flötet är, och tar bossens plats i allt som ritas och räknas
function tagGast(b) {
  const g = gubben(), l = 9.5 * nara() / M, kraft = window.Saga.borja(b); undan = nu;
  nu = { id: b.id, slut: 0, boss: b, gast: true, saga: true, niva: 1, x: g.x + Math.cos(g.a) * l, y: g.y + Math.sin(g.a) * l, syn: 1, max: window.Saga.ORK, kraft };
  skugga = nu.skugga = { ...nySkugga(nu.x, nu.y), x: nu.x, y: nu.y, h: g.a + Math.PI / 2, skala: .7 };
}
function slutGast() { nu = undan; undan = null; if (nu) skugga = nu.skugga; }

function borja(gast) {                         // bossen har nappat (bat.js hugg). gast = en sagofisk i stället (saga.js)
  if (gast) tagGast(gast);
  if (!nu.max) nu.max = nu.kraft = drag();     // slutar man mitt i är den lika trött nästa gång
  nu.kraft = Math.max(1, nu.kraft);
  const g = gubben(), dx = (skugga.x - g.x) * M, dy = (skugga.y - g.y) * M, c = Math.cos(g.a), s = Math.sin(g.a);
  strid = { lage: '', t: 0, d: 0, drag: 0, f: c * dx + s * dy, s: -s * dx + c * dy, y: -1.3, r: vinkel(skugga.h - g.a), l: 0, rull: 0, boj: .5, fart: 7, sida: 1, fran: null, hopp: 0, ute: false, handelser: [] };
  strid.sida = strid.s > 0 ? -1 : 1;
  if (nu.saga && window.SagaEffekter) {        // en sagofisk visar sig först i ett språng (entrén i sagaeffekter.js), kort om man redan har dragit i den
    window.SagaEffekter.entre(strid, nu.boss, nu.kraft === nu.max && !!(window.POV3D && window.POV3D.aktiv)); LJ('hajNara', strid.entre.t2); byt('entre');
  } else { LJ('hajNara', 1.6); byt('rusar'); }
  if (window.Dagbok) window.Dagbok.skriv('bosskamp', nu.boss.id, nu.kraft, nu.saga ? 0 : nu.niva);
}
const TID = { trott: 6, drar: .85, hopp: 2.15, slut: 2.1 };
function byt(lage) {
  const k = strid; k.lage = lage; k.t = 0; k.fran = { f: k.f, s: k.s, y: k.y };
  k.d = lage === 'entre' ? k.entre.d : TID[lage] || 1.7 + Math.random() * .8;
  if (lage === 'slut' && nu.saga && window.SagaEffekter) {      // en sagofisk kommer upp på sitt eget sätt, extra stort första gången (sagaeffekter.js)
    window.SagaEffekter.borja(k, nu.boss, !(window.SPEL.S.saga && window.SPEL.S.saga[nu.boss.id]));
    nu.klon = new Image(); nu.klon.src = nu.boss.bild; nu.klon.decode().catch(() => {});      // samma bild flyger sedan in i fångstkortet
  }
  if (lage === 'rusar') { LJ('drill', k.d, 4); VIB('drill', k.d, 4); }
  if (lage === 'trott') LJ('napp');            // samma klocka som när det nappar: nu ska man trycka
  if (lage === 'drar') { LJ('hugg'); VIB('upp'); }
}
// trycket: bossen är trött och dras närmare. Ger false när det inte är dags
function tryck() {
  const k = strid; if (!k || k.lage !== 'trott' || k.t < .12) return false;
  nu.kraft--; k.drag++; k.handelser.push('drag'); byt('drar'); if (nu.gast) window.Saga.drag(nu.kraft); return true;
}
// anropas av bat.js i fasen 'boss'. Ger true när bossen är uppe
function steg(dt) {
  const k = strid, forr = { f: k.f, s: k.s, y: k.y }; k.t += dt;
  const q = Math.min(1, k.t / k.d), a = k.fran, H = .75;                   // H = ungefär halva kroppens höjd
  let r = null, l = 0, rull = 0, trog = 5;                                 // trog = hur fort den vrider sig
  const hall = Math.sign(Math.sin(k.r)) || 1;                              // åt vilket håll nosen pekar: 1 = höger
  if (k.entre) k.entre.t += dt;
  if (k.lage === 'entre') {
    const h = window.SagaEffekter.entreSteg(k); if (h) k.handelser.push(h);
    if (h === 'ut') { LJ('hajHopp'); VIB('upp'); } else if (h === 'in') { k.entre.tIn = k.entre.t; LJ('hajPlums'); VIB('haj'); }
    skuggaMed(); if (q >= 1) { k.sida = -k.entre.sida; byt('rusar'); } return false;
  }
  if (k.lage === 'rusar') {                    // rusar åt sidan med ryggen över ytan
    const e = q * q * (3 - 2 * q);
    k.f = lerp(a.f, avst(), sstep(0, .7, q)) + Math.sin(q * Math.PI) * .9; k.s = lerp(a.s, k.sida * bredd(), e);
    k.y = lerp(a.y, -H * .22, sstep(0, a.y < -2 ? .9 : .45, k.t)) + Math.sin(k.t * 9) * .04; k.boj = .55; k.fart = 11;
    if (q >= 1) { k.sida *= -1; byt('trott'); }
  } else if (k.lage === 'trott') {             // ligger i ytan och vilar: nu går det att dra
    k.f = lerp(a.f, avst() - .3, sstep(0, 1, k.t)); k.s = lerp(a.s, -hall * bredd() * .4, sstep(0, 1.6, k.t));
    k.y = lerp(a.y, .02, sstep(0, .5, k.t)) + Math.sin(k.t * 3.2) * .06; rull = Math.sin(k.t * 2.1) * .16 - .3 * hall; k.boj = .16; k.fart = 4;
    r = hall * (Math.PI / 2 + .5); l = .1; trog = 2.5;                     // nosen snett mot båten, så att huvudet syns även på smala skärmar
    if (q >= 1) byt('rusar');                  // man hann inte: den orkar en stund till, men blir inte starkare
  } else if (k.lage === 'drar') {
    const e = 1 - Math.pow(1 - q, 2);
    k.f = lerp(a.f, avst(), e); k.s = lerp(a.s, a.s * .5, e); k.y = lerp(a.y, .12, e) + Math.sin(k.t * 26) * .05; k.boj = .5; k.fart = 20;
    r = hall * (Math.PI / 2 + .6); trog = 3; rull = Math.sin(k.t * 22) * .12;
    if (q >= 1) byt(nu.kraft <= 0 ? 'slut' : k.drag % 2 ? 'hopp' : 'rusar');
  } else if (k.saga) {                         // en sagofisk reser sig (sagaeffekter.js)
    window.SagaEffekter.steg(k, dt); if (k.y < -1.5) k.ute = false;
    if (!k.ute && forr.y < -.5 && k.y >= -.5) { k.ute = true; k.handelser.push('ut'); LJ('hajHopp'); VIB('upp'); }
    skuggaMed(); if (q >= 1) { avsluta(true); return true; }
    return false;
  } else {                                     // hopp: ett språng åt sidan. slut: det sista språnget, upp till båten
    const slut = k.lage === 'slut', dyk = .5, p = mellan(k.t, dyk, k.d), bage = Math.sin(Math.PI * (slut ? p * .74 : p));
    const mf = slut ? 2.3 : Math.max(6.4, avst() * .85), ms = slut ? 0 : k.sida * bredd() * 1.15, fs = slut ? k.sida * -1.6 : -k.sida * bredd() * .9;
    if (k.t < dyk) { const e = sstep(0, dyk, k.t); k.f = lerp(a.f, slut ? 6.8 : mf, e); k.s = lerp(a.s, fs, e); k.y = lerp(a.y, -1.7, e); l = -.5; r = slut ? k.sida * 1.9 : k.sida * Math.PI / 2; trog = 9; }
    else {
      k.f = slut ? lerp(6.8, mf, p) : mf; k.s = lerp(fs, ms, p); k.y = -1.7 + (slut ? 3.6 : 4) * bage; k.boj = .42; k.fart = 13;
      r = slut ? k.sida * (1.9 - p * .3) : k.sida * Math.PI / 2; l = Math.cos(Math.PI * (slut ? p * .74 : p)) * (slut ? .75 : .85); rull = -k.sida * bage * .55; trog = 12;
    }
    if (q >= 1) { if (slut) { avsluta(true); return true; } k.sida *= -1; byt('rusar'); }
  }
  // riktningen: dit den simmar, om inget annat är bestämt
  if (r === null) { const vf = k.f - forr.f, vs = k.s - forr.s; r = Math.hypot(vf, vs) > .002 ? Math.atan2(vs, vf) : k.r; }
  k.r += vinkel(r - k.r) * Math.min(1, dt * trog); k.l += (l - k.l) * Math.min(1, dt * 14); k.rull += (rull - k.rull) * Math.min(1, dt * 6);
  // upp ur vattnet och ner igen
  if (!k.ute && forr.y < -.5 && k.y >= -.5 && (k.lage === 'hopp' || k.lage === 'slut')) { k.ute = true; k.handelser.push('ut'); LJ('hajHopp'); VIB('upp'); }
  if (k.ute && k.lage === 'hopp' && forr.y >= -.2 && k.y < -.2) { k.ute = false; k.handelser.push('in'); LJ('hajPlums'); VIB('haj'); }
  skuggaMed(); return false;
}
function skuggaMed() {                         // skuggan på kartan följer med
  const k = strid, g = gubben(), c = Math.cos(g.a), sn = Math.sin(g.a), m = M / nara();
  skugga.x = g.x + (c * k.f - sn * k.s) / m; skugga.y = g.y + (sn * k.f + c * k.s) / m; skugga.h = g.a + k.r;
}
// ligger en annan båt där kampen är? Då tonas den bort i 3D-vyn så länge, så att bossen inte simmar rakt igenom den (pov3d.js)
function ivagen(x, y) {
  if (!strid) return false;
  const g = gubben(), dx = (x - g.x) * M, dy = (y - g.y) * M, c = Math.cos(g.a), s = Math.sin(g.a), f = c * dx + s * dy;
  return f > 0 && f < 17 && Math.abs(-s * dx + c * dy) < 8;
}
const mellan = (t, a, b) => klamp((t - a) / (b - a), 0, 1);
function avsluta(uppe) {                       // uppe = bossen är fångad, annars tryckte man på Sluta fiska
  if (!uppe && window.Dagbok) window.Dagbok.skriv('bossavbrot', nu.boss.id, nu.kraft, nu.saga ? 0 : nu.niva);
  strid = null;
  skugga.cx = skugga.x; skugga.cy = skugga.y; skugga.r = 1;
  if (uppe) { nu.uppe = true; if (nu.klon) return; LJ('landar'); const b = document.getElementById('blixt'); if (b && b.animate) b.animate([{ opacity: 0 }, { opacity: .95, offset: .2 }, { opacity: 0 }], { duration: 700 }); }
  else if (nu.gast) slutGast();
}
// hur gubben håller spöet i 3D-vyn (pov3d.js uppdateraSpo)
function spo(t) {
  const k = strid; if (!k) return { lyft: .6, bojd: .3, sid: -.1 };
  const sid = klamp(Math.atan2(k.s, k.f) * .8, -.45, .3) - .08, ryck = Math.sin(t * 9.3) * .06;
  if (k.lage === 'drar') { const p = Math.sin(Math.min(1, k.t / k.d) * Math.PI); return { lyft: .7 + .7 * p, bojd: .55 + .1 * p, sid }; }
  if (k.lage === 'trott') return { lyft: .62, bojd: .3 + ryck * .5, sid };
  if (k.saga) { const e = sstep(0, 1, k.t); return { lyft: lerp(.6, .16, e), bojd: .2, sid: lerp(sid, .42, e) }; }      // ur vägen, så att man ser hela fisken
  if (k.lage === 'entre') {                    // följer det som simmar i djupet, linan slaknar, och sedan är spöet ur vägen
    const E = k.entre, e = sstep(0, .7, E.t), st = sstep(E.t1, E.t2, E.t) * (1 - sstep(E.t2, E.t2 + .15, E.t)); return { lyft: lerp(.6, .2, e), bojd: lerp(.34 + ryck, .05, st), sid: lerp(-.1, .42, e) };
  }
  if (k.lage === 'rusar') return { lyft: .66 + Math.sin(t * 6.1) * .05, bojd: .55 + ryck, sid };
  return { lyft: .85, bojd: .22 + ryck, sid };
}

// ---------------- bossens ork: en mätare högst upp medan kampen pågår ----------------
let mEl = null, mVisar = '';
function matare() {
  const visar = strid && !strid.saga && strid.lage !== 'entre' ? nu.boss.namn + nu.niva + nu.kraft + '/' + nu.max : '';
  if (visar === mVisar) return; mVisar = visar;
  if (!mEl) { mEl = document.createElement('div'); mEl.className = 'boss-matare'; document.querySelector('.bat-scen').appendChild(mEl); }
  mEl.classList.toggle('syns', !!visar); if (!visar) return; mEl.classList.toggle('entre', !!strid.entre && !strid.drag);
  mEl.innerHTML = `<b>${nu.boss.namn}${nu.saga ? '' : ` <small>${TXT`Nivå ${nu.niva}`}</small>`}</b><div>${Array.from({ length: nu.max }, (_, i) => `<i style="--i:${i}"${i < nu.kraft ? '' : ' class="slut"'}></i>`).join('')}</div>`;
}

// ---------------- skuggan på kartan ----------------
// en fisk sedd uppifrån, nosen åt höger, med mjuka kanter. Ritas en gång och används på kartan och i 3D-vyn
let sBild = null;
function skuggBild() {
  if (sBild) return sBild;
  const c = sBild = document.createElement('canvas'), W = c.width = 320, H = c.height = 128, x = c.getContext('2d'), N = 9;
  x.translate(W / 2, H / 2); x.fillStyle = '#04111f';
  for (let i = 0; i < N; i++) {                // många tunna lager på varandra ger den mjuka kanten
    const k = 1 - i / N, m = 13 * k, L = 138 + m * .8, b = 21 + m; x.globalAlpha = .2;
    x.beginPath(); x.moveTo(L, 0); x.bezierCurveTo(L * .86, -b * .9, L * .3, -b * 1.12, -L * .25, -b * .72); x.quadraticCurveTo(-L * .62, -b * .4, -L * .76, -m * .5 - 3);
    x.lineTo(-L, -m * .8 - 9); x.lineTo(-L * .94, 0); x.lineTo(-L, m * .8 + 9); x.lineTo(-L * .76, m * .5 + 3);
    x.quadraticCurveTo(-L * .62, b * .4, -L * .25, b * .72); x.bezierCurveTo(L * .3, b * 1.12, L * .86, b * .9, L, 0); x.fill();
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(L * .45, s * b * .7); x.quadraticCurveTo(L * .3, s * (b + 22), L * .04, s * (b + 25)); x.quadraticCurveTo(L * .14, s * b, L * .16, s * b * .7); x.fill(); }
  }
  return c;
}
const slang = (u, t) => Math.sin(t * 5 - u * 2.6) * .075 * u * u;          // hur kroppen böjs: u = 0 vid nosen, 1 vid stjärten
// Nivå 2 och 3 har elementets färger på vattnet, ett sken runt skuggan, och gnistor, snö eller blixtar. På nivå 3 är det mer av allt.
// En sagofisk glittrar i guld på midnattsblått vatten
const PA_KARTAN = {
  eld: { vatten: '196,58,0', ring: '#ffc27a', sken: '#ff6a14', korn: ['#ffb347', '#ff7a2a', '#ffe08a'] },
  is: { vatten: '16,84,150', ring: '#eafcff', sken: '#74d4ff', korn: ['#ffffff', '#dff6ff', '#b9e8ff'] },
  blixt: { vatten: '60,24,170', ring: '#d9ccff', sken: '#8062ff', korn: ['#ffffff', '#cfc0ff', '#9fd8ff'] },
  saga: { vatten: '24,20,120', ring: '#ffe9a8', sken: '#ffd35c', korn: ['#ffffff', '#ffe9a8', '#cbb8ff'] },
};
const skenBilder = {};
function skenBild(element) {                   // skuggans form i elementets färg
  if (skenBilder[element]) return skenBilder[element];
  const im = skuggBild(), c = skenBilder[element] = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = PA_KARTAN[element].sken; x.fillRect(0, 0, c.width, c.height); return c;
}
const brak = x => x - Math.floor(x), slumpar = n => brak(Math.sin(n * 127.1) * 43758.5453);      // samma tal för samma n
const elementet = () => nu.gast ? '' : nu.saga ? 'saga' : nu.niva > 1 ? nu.boss.element : '';      // '' = inga effekter
function ritaElement(ctx, t, tre) {            // runt mitten av bossens ställe, under skuggan
  const el = elementet(), E = PA_KARTAN[el];
  if (el === 'is' && tre) {                    // isflak som guppar
    ctx.fillStyle = '#e9f8ff'; ctx.strokeStyle = '#8fcdf2'; ctx.lineWidth = 7; ctx.lineJoin = 'round';
    for (let i = 0; i < 9; i++) {
      const a = i * .7 + t * .02, r = RADIE * (.62 + .3 * slumpar(i)), s = 34 + 40 * slumpar(i + 20); ctx.globalAlpha = nu.syn * .85; ctx.beginPath();
      for (let k = 0; k < 6; k++) { const v = k * 1.047 + i + Math.sin(t * .6 + i) * .12, q = s * (.75 + .4 * slumpar(i * 7 + k)); ctx.lineTo(Math.cos(a) * r + Math.cos(v) * q, Math.sin(a) * r + Math.sin(v) * q); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  if (el === 'blixt') for (let i = 0; i < (tre ? 3 : 1); i++) {      // korta blixtar över vattnet
    const n = Math.floor(t * 4.5 + i * .37) * 7 + i * 91; if (slumpar(n) > (tre ? .6 : .4)) continue;
    const a = slumpar(n + 1) * 6.28, r = RADIE * .2 * slumpar(n + 2), v = slumpar(n + 3) * 6.28, L = RADIE * (.45 + .45 * slumpar(n + 4)); let x = Math.cos(a) * r, y = Math.sin(a) * r;
    ctx.beginPath(); ctx.moveTo(x, y); for (let k = 1; k < 7; k++) { x += Math.cos(v) * L / 6 + (slumpar(n + k * 5) - .5) * 80; y += Math.sin(v) * L / 6 + (slumpar(n + k * 9) - .5) * 80; ctx.lineTo(x, y); }
    ctx.lineJoin = 'round'; ctx.globalAlpha = nu.syn * .4; ctx.strokeStyle = E.sken; ctx.lineWidth = 30; ctx.stroke(); ctx.globalAlpha = nu.syn; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.stroke();
  }
  for (let i = 0, N = tre ? 30 : 13; i < N; i++) {      // gnistor som flyger utåt, snö som faller
    const fart = el === 'is' ? .16 : .34, q = t * fart + slumpar(i), p = brak(q), n = i + Math.floor(q) * 31, a = slumpar(n) * 6.28, r = RADIE * (.12 + .62 * slumpar(n + 7)) + (el === 'is' ? 0 : p * 130);
    ctx.globalAlpha = nu.syn * Math.sin(p * Math.PI) * .95; ctx.fillStyle = E.korn[i % 3]; ctx.beginPath();
    ctx.arc(Math.cos(a) * r + (el === 'is' ? p * 90 : 0), Math.sin(a) * r + (el === 'is' ? p * 60 : 0), (el === 'blixt' ? 6 : 8) + 8 * slumpar(n + 3) * (tre ? 1.2 : 1), 0, 6.3); ctx.fill();
  }
}
function rita(ctx, t) {                        // ritas på vattnet i båtvyn, före båtarna (bat.js)
  const min = nu, dess = skugga; for (const q of nu && !framme.includes(nu) ? [...framme, nu] : framme) { nu = q; skugga = q.skugga; ritaEn(ctx, t); } nu = min; skugga = dess;
}
function ritaEn(ctx, t) {
  if (nu.uppe) return;
  const b = B(), mx = b.W / 2 / b.skala + RADIE * 1.3, my = b.H / b.skala + RADIE * 1.3;
  if (Math.abs(nu.x - b.kam.x) > mx || Math.abs(nu.y - b.kam.y) > my) return;
  ctx.save(); ctx.translate(nu.x, nu.y);
  // mörkare vatten där bossen håller till, med några ringar som breder ut sig
  const g = ctx.createRadialGradient(0, 0, RADIE * .15, 0, 0, RADIE * 1.1), E = PA_KARTAN[elementet()], tre = nu.niva === 3, V = E ? E.vatten : '30,8,60', D = tre ? 1.5 : 1, syns = nu.gast ? 0 : nu.syn;      // en sagofisk har ingen egen plats på kartan
  g.addColorStop(0, `rgba(${V},${.42 * D})`); g.addColorStop(.65, `rgba(${V},${.26 * D})`); g.addColorStop(1, `rgba(${V},0)`);
  ctx.globalAlpha = syns; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, RADIE * 1.1, 0, 6.3); ctx.fill();
  ctx.strokeStyle = E ? E.ring : '#fff'; ctx.lineWidth = Math.max(5, 1.2 / b.skala);
  for (let i = 0; i < 3; i++) { const p = (t * .16 + i / 3) % 1; ctx.globalAlpha = syns * (E ? .55 : .3) * Math.sin(p * Math.PI); ctx.beginPath(); ctx.arc(0, 0, RADIE * (.3 + p * .7), 0, 6.3); ctx.stroke(); }
  if (E) ritaElement(ctx, t, tre);
  ctx.restore();
  // skuggan slingrar sig: bilden ritas om i smala skivor, och läggs sedan på vattnet i ett stycke
  const im = skuggBild(), s = skugga, L = LANGD * s.skala * stor_(), bw = im.width, bh = im.height, KANTER = 24, STEG = 4;
  if (!slingrad) { slingrad = document.createElement('canvas'); slingrad.width = bw; slingrad.height = bh + 2 * KANTER; }
  const x = slingrad.getContext('2d'), H = L * slingrad.height / bw;
  const lagg = (bild, k, alfa) => {            // k = storleken
    x.clearRect(0, 0, bw, slingrad.height); for (let i = 0; i < bw; i += STEG) x.drawImage(bild, i, 0, STEG, bh, i, KANTER + slang(1 - i / bw, t) * bw, STEG, bh);
    ctx.globalAlpha = nu.syn * alfa; ctx.drawImage(slingrad, -L / 2 * k, -H / 2 * k * k, L * k, H * k * k);
  };
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.h);
  if (E) lagg(skenBild(elementet()), tre ? 1.24 : 1.15, .8 + .2 * Math.sin(t * 3.4));
  lagg(im, 1, E ? .86 : .72); ctx.restore();
}
let slingrad = null;

// ---------------- 3D: kroppen byggs av fiskens bild ----------------
// Bilden visar fisken från sidan. Kroppen är det som är helt täckande i bilden (fenorna är lite genomskinliga): för varje
// kolumn blir överkant och underkant en oval, och bilden läggs på från båda sidor. Fenorna blir en tunn skiva mitt i kroppen.
// Bossen har samma färg i 3D som på fångstkortet: utseendets CSS-filter (.look-guldig img i style.css) räknas om till bildens punkter.
const LUM = [.213, .715, .072], EN = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], SEPIA = [[.393, .769, .189], [.349, .686, .168], [.272, .534, .131]];
const blanda = (A, B, k) => A.map((r, i) => r.map((x, j) => x + (B[i][j] - x) * k));
const FILTER = {                               // varje filter blir [matris, tillägg]
  brightness: v => [EN.map(r => r.map(x => x * v)), 0], contrast: v => [EN.map(r => r.map(x => x * v)), 127.5 * (1 - v)],
  saturate: v => [blanda([LUM, LUM, LUM], EN, v), 0], grayscale: v => [blanda(EN, [LUM, LUM, LUM], v), 0], sepia: v => [blanda(EN, SEPIA, v), 0],
  'hue-rotate': v => { const c = Math.cos(v * Math.PI / 180), s = Math.sin(v * Math.PI / 180), S = [[-.213, -.715, .928], [.143, .14, -.283], [-.787, .715, .072]]; return [EN.map((r, i) => r.map((x, j) => LUM[j] + c * (x - LUM[j]) + s * S[i][j])), 0]; },
};
function farga(px, look) {
  const el = document.createElement('div'); el.className = 'look-' + window.SPEL.lookKlass(look); el.innerHTML = '<img alt="">'; el.style.display = 'none'; document.body.appendChild(el);
  filtrera(px, getComputedStyle(el.firstChild).filter); el.remove();
}
function filtrera(px, filter) {                // samma sak för vilket CSS-filter som helst (även akvariet, akvarietank.js)
  const steg = [...filter.matchAll(/([a-z-]+)\((-?[\d.]+)(?:deg)?\)/g)].filter(m => FILTER[m[1]]).map(m => FILTER[m[1]](+m[2]));
  if (steg.length) for (let i = 0; i < px.length; i += 4) {
    if (!px[i + 3]) continue;
    let r = px[i], g = px[i + 1], b = px[i + 2];
    for (const [[A, B, C], p] of steg) { const R = r, G = g, Q = b; r = klamp(A[0] * R + A[1] * G + A[2] * Q + p, 0, 255); g = klamp(B[0] * R + B[1] * G + B[2] * Q + p, 0, 255); b = klamp(C[0] * R + C[1] * G + C[2] * Q + p, 0, 255); }
    px[i] = r; px[i + 1] = g; px[i + 2] = b;
  }
}
function byggKropp(THREE, im, b) {
  const c = document.createElement('canvas'), w = c.width = im.naturalWidth, h = c.height = im.naturalHeight, x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(im, 0, 0);
  const bild = x.getImageData(0, 0, w, h), px = bild.data, topp = new Float32Array(w), hojd = new Float32Array(w);
  for (let i = 0; i < w; i++) {                // den längsta täckande biten i varje kolumn
    let start = -1;
    for (let j = 0; j <= h; j++) { const full = j < h && px[(j * w + i) * 4 + 3] > 250; if (full && start < 0) start = j; else if (!full && start >= 0) { if (j - start > hojd[i]) { hojd[i] = j - start; topp[i] = start; } start = -1; } }
  }
  let mitt = 0; for (let i = 0; i < w; i++) if (hojd[i] > hojd[mitt]) mitt = i;
  const hmax = hojd[mitt]; let v = mitt, n = mitt;
  while (v > 0 && hojd[v - 1] > hmax * .16) v--;
  while (n < w - 1 && hojd[n + 1] > 1) n++;
  const m = b.langd / w, my = topp[mitt] + hmax / 2, rygg = [], X = i => (i - w / 2) * m, Y = j => (my - j) * m;
  const jamn = (F, i) => { let s = 0, k = 0; for (let d = -5; d <= 5; d++) { const j = i + d; if (j >= v && j <= n) { s += F[j]; k++; } } return s / k; };
  const NU = 56, NV = 22, pos = [], uv = [], idx = [];
  for (let i = 0; i <= NU; i++) {
    const q = i / NU, kol = Math.min(n, Math.round(lerp(v, n, 1 - Math.pow(1 - q, 1.35)))), hh = i === NU ? 0 : jamn(hojd, kol), o = jamn(topp, kol), ym = o + jamn(hojd, kol) / 2;
    const bred = hh / 2 * b.tjock * lerp(.45, 1, sstep(0, .45, q));        // smalare mot stjärten
    rygg.push([X(kol), Y(ym), hh / 2 * m, bred * m]);
    for (let k = 0; k <= NV; k++) {
      const a = k / NV * 2 * Math.PI, yy = ym - Math.cos(a) * hh / 2;
      pos.push(X(kol), Y(yy), Math.sin(a) * bred * m); uv.push((kol + .5) / w, 1 - (ym - Math.cos(a) * hh / 2 * .97) / h);
    }
  }
  for (let i = 0; i < NU; i++) for (let k = 0; k < NV; k++) { const p = i * (NV + 1) + k, q = p + NV + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal.array;         // samma ljus på båda sidor om skarven på ryggen
  for (let i = 0; i <= NU; i++) { const p = i * (NV + 1) * 3, q = p + NV * 3; for (let k = 0; k < 3; k++) N[p + k] = N[q + k] = N[p + k] + N[q + k]; }
  const fenor = new THREE.PlaneGeometry(b.langd, h * m, 32, 4).translate(0, (my - h / 2) * m, 0);
  farga(px, b.look); x.putImageData(bild, 0, 0);
  const tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 4;
  const ox = X(b.oga[0] * w), oy = Y(b.oga[1] * h), o = rygg.reduce((a, r) => Math.abs(r[0] - ox) < Math.abs(a[0] - ox) ? r : a);
  return { g, fenor, tex, w, h, rygg, oga: [ox, oy, o[3] * Math.sqrt(Math.max(0, 1 - ((oy - o[1]) / o[2]) ** 2))], nos: [X(n) - .05, Y(topp[n] + hojd[n] / 2)], halv: hmax * m / 2 };
}
const VERTEX = `uniform float uBoj,uFas,uL;varying vec2 vUv;varying vec3 vN,vW;
#include <clipping_planes_pars_vertex>
void main(){
 vec3 p=position,n=normal;float u=clamp(.5-p.x/uL,0.,1.);     // 0 vid nosen, 1 vid stjärten
 float a=uFas-u*2.6;p.z+=uBoj*u*u*sin(a);
 n.x+=n.z*uBoj/uL*(2.*u*sin(a)-2.6*u*u*cos(a));               // ljuset följer med när kroppen böjs
 vUv=uv;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=mat3(modelMatrix)*n;
 vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
 #include <clipping_planes_vertex>
}`;
const FRAGMENT = `uniform sampler2D map,uKarta;uniform vec3 uSol,uF1,uF2,uTon,uDag,uKant;uniform vec4 uSkugga;uniform float uAsk,uSvep,uFena,uT,uNiva,uTyp,uMangd,uTonad,uRand;varying vec2 vUv;varying vec3 vN,vW;
#include <clipping_planes_pars_fragment>
float korn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(0.,1.,57.,58.)+dot(i,vec2(1.,57.)))*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
void main(){
 #include <clipping_planes_fragment>
 vec4 t=texture2D(map,vUv);if(uFena>.5&&t.a<.04)discard;
 float ask=1.;if(uAsk>.001){ask=korn(vUv*vec2(30.,16.))*.5+korn(vUv*vec2(80.,44.))*.2+(1.-vUv.x)*.3+.02-uAsk*1.04;if(ask<0.)discard;}      // brinner upp från nosen, och kommer tillbaka från stjärten
 vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;
 float d=max(dot(N,uSol),0.),him=.5+.5*N.y;
 if(uNiva>1.5)t.rgb=mix(t.rgb,uTon*(.22+1.25*dot(t.rgb,vec3(.3,.59,.11))),uTonad);
 vec3 c=t.rgb*(mix(vec3(.62,.66,.66),vec3(.92,.98,1.05),him)*.86+vec3(1.,.95,.86)*d*.5);
 if(uFena<.5){vec3 R=reflect(-V,N);float s=max(dot(R,uSol),0.);            // blöt och blank
  c+=vec3(1.,.97,.9)*(pow(s,60.)*.7+pow(s,10.)*.12)+vec3(.75,.86,.96)*pow(1.-max(dot(N,V),0.),4.)*.3;}
 vec3 dag=mix(uDag,vec3(1.),.25);c*=dag;                 // mörkare på natten (dygn.js), men det som lyser på nivå 2 och 3 gör det lika starkt
 if(uNiva>1.5){                                       // nivå 2 och 3: mönstret som lyser, och ett sken längs kanten (bosseffekter.js)
  vec3 m=texture2D(uKarta,vUv).rgb;float a=smoothstep(.98-uMangd,1.2-uMangd,m.b),p;
  if(uTyp<.5)p=.74+.26*sin(uT*2.6+m.b*14.-vUv.x*7.);
  else if(uTyp<1.5){p=.5+.5*sin(uT*1.7+m.b*40.);p=.45+p*p;a=1.;}
  else{p=.4+1.1*pow(.5+.5*sin(uT*8.-vUv.x*15.+m.b*4.),3.);a=max(a,.35);}
  c+=uF1*m.g*p*a;c=mix(c,uF2,clamp(m.r*p*a*1.1,0.,1.));
  if(uFena<.5)c+=uF1*pow(1.-max(dot(N,V),0.),2.2)*uRand;else c+=uF1*.3*uRand;}
 float sv=vUv.x+.1*korn(vUv*vec2(26.,14.));                // uSvep: bara det som är framför stjärten täcks, och kanten lyser (entrén)
 c=mix(c,uSkugga.rgb,uSkugga.a*(1.-smoothstep(uSvep-.05,uSvep+.02,sv)));                      // sagofiskarna (sagaeffekter.js): som en skugga, i is, som kol eller som ljus
 if(uSvep<1.9)c+=vec3(1.)*smoothstep(.09,0.,abs(sv-uSvep))*.8;
 c+=uKant*(uFena<.5?pow(1.-max(dot(N,V),0.),2.)*.9+.05:.13);if(ask<.12)c=mix(vec3(1.,.93,.6),c+vec3(1.,.4,.05)*.8,ask/.12);
 float v=vW.y-.035-.03*sin(vW.x*5.+uT*4.)*sin(vW.z*4.-uT*3.);c=mix(c,vec3(.95,.98,1.)*dag,smoothstep(.07,0.,v)*.75);   // skum i vattenlinjen
 gl_FragColor=vec4(c,uFena>.5?t.a:1.);}`;
const SKUGG_V = `uniform float uT,uL;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;float u=1.-uv.x;p.z+=sin(uT*5.-u*2.6)*.075*u*u*uL;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const SKUGG_F = `uniform sampler2D map;uniform float uA;varying vec2 vUv;void main(){vec4 t=texture2D(map,vUv);gl_FragColor=vec4(t.rgb,t.a*uA);}`;

// h = samma som till hajen (pov3d.js), och skicka(bild) = till grafikkortet redan nu, så att det inte hackar när den syns. Ger { uppdatera, gom }
function bygg3D(THREE, h) {
  h = { skicka() {}, ...h };
  const u = { uBoj: { value: 0 }, uFas: { value: 0 }, uL: { value: 1 }, uSol: { value: h.SOL }, uT: { value: 0 }, map: { value: h.prick },
    uKarta: { value: h.prick }, uF1: { value: new THREE.Vector3() }, uF2: { value: new THREE.Vector3() }, uTon: { value: new THREE.Vector3(1, 1, 1) }, uNiva: { value: 1 }, uTyp: { value: 0 }, uMangd: { value: 0 }, uTonad: { value: 0 }, uRand: { value: 0 }, uAsk: { value: 0 }, uSvep: { value: 2 }, uSkugga: { value: [0, 0, 0, 0] }, uKant: { value: [0, 0, 0] }, uDag: { value: window.DYGN ? window.DYGN.ton : [1, 1, 1] } };
  const mat = fena => new THREE.ShaderMaterial({ clipping: true, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide, transparent: fena, depthWrite: !fena, uniforms: { ...u, uFena: { value: fena ? 1 : 0 } } });
  const boss = new THREE.Group(), tom = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
  const kropp = h.speglad(new THREE.Mesh(tom, mat(false))), fenor = h.speglad(new THREE.Mesh(tom, mat(true)));
  for (const o of [kropp, fenor]) { o.userData.spegel.uniforms = o.material.uniforms; o.frustumCulled = false; boss.add(o); }
  boss.rotation.order = 'YZX'; boss.visible = false; h.scene.add(boss);
  const platt = (geo, m, ordning) => { const o = new THREE.Mesh(geo, m); o.renderOrder = ordning; o.visible = false; o.frustumCulled = false; h.scene.add(o); return o; };
  const sTex = new THREE.CanvasTexture(skuggBild());
  const skuggan = platt(new THREE.PlaneGeometry(1, 1, 24, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: SKUGG_V, fragmentShader: SKUGG_F, uniforms: { map: { value: sTex }, uA: { value: 0 }, uT: u.uT, uL: { value: .4 } } }), 1);
  const ytG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const skum = Array.from({ length: 6 }, () => platt(ytG, new THREE.MeshBasicMaterial({ map: h.prick, color: 0xffffff, transparent: true, depthWrite: false }), 2));
  skum.forEach(m => h.tona && h.tona(m.material));
  const { vitt, kasta, flyg, gomSkum } = window.Haj.vittSkum(THREE, h);
  const lugn = matchMedia('(prefers-reduced-motion: reduce)').matches;      // då skakar inte kameran
  let modell = null, laddar = '', skak = 9, sikt = 0, stor = 1, effekt = null, forra = null, blick = null;       // sikt = hur mycket kameran är vriden mot bossen, effekt = det som syns runt den
  const effekter = {}; let nya = false;

  // Effekterna för nivå 2 och 3 (bosseffekter.js) och för sagofiskarna (sagaeffekter.js) byggs när den första sådana kommer. Ger true när något
  // nytt har byggts (pov3d.js värmer då upp det)
  const sort = (b, niva) => b.saga ? 'saga' : niva > 1 ? 'boss' : '', BYGG = { saga: 'SagaEffekter', boss: 'BossEffekter' };
  function nytt(b = nu && nu.boss, niva = nu ? nu.niva : 1) { const s = b && sort(b, niva); if (!s || effekter[s] || !window[BYGG[s]]) return false; effekter[s] = window[BYGG[s]].bygg(THREE, h, u, boss); return true; }
  // De ritas efter att himlen och vattnet har mörknat, så att fisken behåller sitt ljus. Därför räknas den som genomskinlig
  function stall(b, niva) {
    const ny = effekter[sort(b, niva)] || null; if (effekt && effekt !== ny) effekt.slapp(); effekt = ny;      // en annan sorts fisk än förra gången
    stor = NIVAER[niva].stor; boss.scale.setScalar(stor); u.uNiva.value = 1; if (effekt) effekt.stall(b, niva, modell);
    for (const o of [kropp, fenor]) { const ljus = !!effekt; o.renderOrder = ljus ? o === kropp ? -5 : -4 : 0; o.userData.vanlig.transparent = o.userData.spegel.transparent = ljus || o === fenor; }
  }
  function ladda(b, niva) {
    if (laddar === b.id + niva) { if (effekt && effekt.forbered) effekt.forbered(); return; }
    laddar = b.id + niva; if (nytt(b, niva)) nya = true; modell = null; stall(b, niva);
    const im = new Image();
    im.onload = () => { if (laddar !== b.id + niva) return; if (u.map.value !== h.prick) u.map.value.dispose(); modell = byggKropp(THREE, im, b); kropp.geometry = modell.g; fenor.geometry = modell.fenor; u.map.value = modell.tex; h.skicka(modell.tex); u.uL.value = b.langd; stall(b, niva); };
    im.onerror = () => { laddar = ''; };
    im.src = b.bild;
  }
  function gom() { boss.visible = skuggan.visible = false; for (const m of skum) m.visible = false; gomSkum(); skak = 9; blick = null; if (effekt) effekt.gom(); }
  // stod = där gubben sitter { x, y, a }. Ger { mun, gunga } under kampen, annars null
  function uppdatera(dt, t, stod) {
    ladda(nu.boss, nu.niva); u.uT.value = t;
    const k = strid, K = h.kamera, ca = Math.cos(stod.a), sa = Math.sin(stod.a), s = skugga;
    let x = s.x * M, z = s.y * M;
    if (k) { x = stod.x + ca * k.f - sa * k.s; z = stod.y + sa * k.f + ca * k.s; }
    // skuggan under ytan. Blekare när bossen är uppe i luften
    const djupt = k && k.lage === 'entre' && k.y < 0, L = LANGD * M * s.skala * stor_() * (djupt ? .85 : 1), hog = k ? sstep(-.6, 1.4, k.y) : 0;
    skuggan.visible = nu.syn > 0 && !nu.uppe && !(k && k.y > -.45 && k.y < .3);
    skuggan.position.set(x, .014, z); skuggan.rotation.set(0, -s.h, 0); skuggan.scale.set(L, 1, L * .4);
    skuggan.material.uniforms.uA.value = nu.syn * (.8 - .45 * hog) * (djupt ? .7 * (1 - sstep(k.entre.t1, k.entre.t2, k.entre.t)) : 1);      // i entrén simmar den djupare, och dyker
    if (vitt.visible) flyg(dt);
    skak += dt;
    const rikt = k ? stod.a + k.r : s.h, fart = k ? Math.min(1, Math.hypot(x - (forra ? forra[0] : x), z - (forra ? forra[1] : z)) / Math.max(.004, dt) / 6) : 0; forra = [x, z];
    const lyser = () => { if (effekt) effekt.uppdatera(dt, t, { x, y: k ? k.y : -1.5, z, r: rikt, skala: stor, kamp: !!k, fiskar: fiskar(), syns: nu.uppe ? 0 : nu.syn, fart, drar: !!k && k.lage === 'drar', entre: k && k.entre, trott: k ? 1 - nu.kraft / nu.max : 0, stod, saga: k && k.saga }); };
    if (!k) {
      boss.visible = false; for (const m of skum) m.visible = false; lyser();
      if (blick && nu.uppe) { const b = Math.exp(-dt * 2.2); blick[0] *= b; blick[1] *= b; K.rotation.y += blick[0]; K.rotation.x += blick[1]; }      // fisken är uppe: kameran vrids lugnt tillbaka
      return null;
    }
    // kroppen
    boss.visible = !!modell && (k.lage === 'entre' ? k.entre.t > Math.min(.5, k.entre.t1) : k.y > -1.6); boss.position.set(x, k.y, z); boss.rotation.set(k.rull, -(stod.a + k.r), k.l);
    u.uBoj.value = k.boj; u.uFas.value += dt * k.fart;
    boss.updateMatrixWorld();
    const mun = modell ? new THREE.Vector3(modell.nos[0], modell.nos[1], 0).applyMatrix4(boss.matrixWorld) : new THREE.Vector3(x, 0, z);
    if (mun.y < 0 && k.y < -.6) mun.y = 0;                                  // linan går ner i vattnet
    // skum och stänk där kroppen bryter ytan
    const yta = k.y > -.7 && k.y < .5, liv = k.lage === 'trott' ? .35 : 1, dx = Math.cos(stod.a + k.r), dz = Math.sin(stod.a + k.r), hl = nu.boss.langd * stor / 2;
    skum.forEach((m, i) => {
      m.visible = yta; if (!yta) return;
      const lang = hl * (.62 - (i >> 1) * .5), sid = i % 2 ? 1 : -1, ut = .34 + (i >> 1) * .14;
      m.position.set(x + dx * lang - dz * ut * sid, .02 + i * .001, z + dz * lang + dx * ut * sid); m.rotation.set(0, Math.atan2(-dz, dx) + sid * .16, 0);
      m.scale.set(2.5, 1, .3 + (i >> 1) * .16); m.material.opacity = (.75 - (i >> 1) * .15) * (.4 + .6 * liv);
    });
    if (yta && Math.random() < dt * 34 * liv) { const l = (Math.random() - .3) * hl * 1.5; h.plaska(x + dx * l, .05, z + dz * l, 3, k.lage === 'drar' ? 1.5 : .7); }
    if (yta && k.lage !== 'trott' && Math.random() < dt * 22) kasta(x + dx * hl * .75, z + dz * hl * .75, 5, 1.1, 1.7);          // bogvågen när den rusar
    if (k.y > .3 && Math.random() < dt * 60) { const l = (Math.random() - .5) * hl * 1.6; h.plaska(x + dx * l, Math.max(.1, k.y - .3), z + dz * l, 2, .35); }   // vatten som rinner av
    lyser();
    for (const e of k.handelser.splice(0)) {
      if (effekt) effekt.handelse(e, x, z, Math.max(.1, k.y));
      if (e === 'drag') continue;
      if (e === 'ut') { h.plaska(x, 0, z, 110, 2.3); kasta(x, z, 60, 2.2, 4.6); } else { h.plaska(x, 0, z, 170, 2.9); kasta(x, z, 130, 3.4, 6.4); skak = 0; }
    }
    // kameran följer bossen, och båten gungar till när den landar
    const forst = !k.entre && k.lage === 'rusar' && !k.drag, inne = k.entre ? sstep(0, 1, k.entre.t) : sstep(0, 1, k.t + (forst ? 0 : 1)), st = Math.exp(-skak * 2.4) * (lugn ? 0 : 1);
    const fram = k.lage === 'trott' || k.lage === 'drar' ? hl * .45 : 0, mal = Math.atan2(k.s + Math.sin(k.r) * fram, k.f + Math.cos(k.r) * fram) * (k.saga ? k.saga.upp && .2 : k.lage === 'entre' ? lerp(.3, .8, sstep(k.entre.t2, k.entre.t2 + .5, k.entre.t)) : .6);
    sikt = forst && k.t < .1 ? mal : k.entre && k.entre.t < .05 ? 0 : sikt + (mal - sikt) * Math.min(1, dt * 5);      // mot huvudet när den är trött
    const hojd = klamp(Math.atan2((k.saga ? Math.max(k.y, lerp(.4, 2.15, k.saga.for)) : k.y) - h.OGA, k.f) + .13, -.06, .6) * .62;      // en sagofisk väntar man in: kameran ser upp innan den kommer
    blick = [-sikt * inne, hojd * inne]; K.rotation.y += blick[0];
    K.rotation.x += blick[1] + st * .035 * Math.sin(t * 31);
    K.rotation.z += st * .05 * Math.sin(t * 23);
    if (k.saga) nu.ruta = ruta(K);
    return { mun, gunga: st * .9 + (k.lage === 'drar' ? .3 : 0) + (k.lage === 'entre' && !lugn ? .3 * sstep(0, k.entre.t1, k.entre.t) * (1 - sstep(k.entre.t1, k.entre.t2, k.entre.t)) + .7 * Math.max(0, 1 - Math.abs(k.entre.t - k.entre.t2 - .4) / .4) : 0) + (k.saga && k.saga.gungar ? .9 * Math.sin(Math.min(1, k.saga.tv / 1.5) * Math.PI) : 0) };
  }
  // var i fönstret fiskens bild är just nu: mitten, bredden och lutningen. Därifrån flyger den in i fångstkortet (sagaInkomst i app.js)
  function ruta(K) {
    if (!modell) return null;
    K.updateMatrixWorld(); boss.updateMatrixWorld();
    const r = document.querySelector('.bat-scen').getBoundingClientRect(), m = nu.boss.langd / 2, y = fenor.geometry.boundingBox || (fenor.geometry.computeBoundingBox(), fenor.geometry.boundingBox), my = (y.min.y + y.max.y) / 2;
    const [a, b] = [-m, m].map(x => { const p = new THREE.Vector3(x, my, 0).applyMatrix4(boss.matrixWorld).project(K); return [r.left + (p.x + 1) / 2 * r.width, r.top + (1 - p.y) / 2 * r.height]; });
    return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, b: Math.hypot(b[0] - a[0], b[1] - a[1]), v: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }
  nytt();
  return { uppdatera, gom, nytt, ladda, get nya() { const n = nya; nya = false; return n; }, boss, kropp, get effekt() { return effekt; }, get klar() { return !!modell; } };
}

window.Boss = { filtrera, BOSSAR, NIVAER, auto, SAGA, autoSaga, slumpOmrade, bildFor, klass, platsFor, stallen, slump, typ, uppdatera, rita, vid, borja, steg, tryck, tagen, avsluta, ivagen, spo, bygg3D, get nu() { return nu; }, get framme() { return framme; }, get strid() { return strid; } };
})();
