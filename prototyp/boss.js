// ================= BOSSAR (liveevent) =================
// En jättefisk som finns på ett ställe på kartan så länge eventet varar. Alla spelare ser den på samma plats, men var och en
// fångar sin egen (man påverkar aldrig varandra). En boss kommer av sig själv var tredje timme och finns kvar i 1,5 timme (AUTO).
// Extra bossar läggs in i dashboarden, eller med en rad i live.json:
//   { "typ": "boss", "boss": "storgadda", "start": "2026-12-27T18:00", "timmar": 2 }
// En sådan går före den automatiska. Det finns aldrig mer än en boss åt gången, och när man har fångat den är den borta.
// Valfritt: "omrade": "storsjon" lägger bossen någon annanstans än i BOSSAR. Har en spelare inte låst upp området ligger bossen
// i Hemsjön för den spelaren, så att alla kan vara med.
//
// Kampen: bossen rusar (knappen är Vänta), blir trött (knappen blir fisken, tryck var som helst) och dras närmare. När orken är
// slut hoppar den upp till båten och fångstkortet kommer. Man kan inte förlora: trycker man inte i tid orkar bossen bara en
// stund till, och slutar man mitt i är den lika trött när man kommer tillbaka.
// Bossen är en vanlig fisk i det sparade spelet (art + varianter som redan finns, och f.boss = namnet på kortet).
//
// Lägg till en boss: en rad i BOSSAR och en bild i img/boss/ (från fiskar/png). 3D-kroppen byggs av bilden (byggKropp).
//   live.js    eventet, ikonen och kortet          bat.js    anropar uppdatera(), rita(), borja(), steg() och tryck()
//   pov3d.js   ritar bossen i 3D-vyn med bygg3D()  app.js    bossFisk() och fångstkortet
(() => {
const BOSSAR = {
  // langd = meter i 3D-vyn, tjock = kroppens bredd mot höjden. look = utseendet på fisken. Storlek, ursprung och värde slumpas (bossFisk i app.js)
  // omrade = där den dyker upp om inget annat sägs, fler = andra områden där den kan komma av sig själv
  storgadda: { namn: 'Storgäddan', art: 'gadda', en: 'En jättegädda', omrade: 'hemsjon', fler: ['skogstjarnen', 'skargarden'], bild: 'img/boss/gadda.webp', langd: 6.6, tjock: .62, look: 'guldig' },
  jattemal: { namn: 'Jättemalen', art: 'mal', en: 'En jättemal', omrade: 'storsjon', fler: ['hemsjon', 'myrtjarnen'], bild: 'img/boss/mal.webp', langd: 6.8, tjock: .85, look: 'albino' },
  urstor: { namn: 'Urstören', art: 'stor', en: 'En uråldrig jättestör', omrade: 'langsjon', fler: ['fjallsjon', 'havet'], bild: 'img/boss/stor.webp', langd: 7, tjock: .8, look: 'silvrig' },
};
for (const id in BOSSAR) BOSSAR[id].id = id;
const HEM = 'hemsjon';
const omradet = id => (window.OMRADEN || []).find(o => o.id === id);
const last = id => id !== HEM && !!window.UPPLASNING && !window.UPPLASNING.upplast(id);
const bossOmrade = (b, e) => { const o = e.omrade || b.omrade; return last(o) ? HEM : o; };

// eventet i live.js: e = raden från schemat, servern eller live.json. Ger null om raden är fel skriven. fro = det som avgör var bossen är
const IKON = '<path d="M76 29C67 18 50 13 35 18c-8 2-14 8-19 13L4 19c5 11 5 28 0 40l12-12c8 12 24 18 39 14 8-2 15-7 19-13L55 42Z" fill="#fff"/><circle cx="53" cy="29" r="4.6" fill="var(--lc,#4a2470)"/><path d="M33 23q6 15 0 32" fill="none" stroke="var(--lc,#4a2470)" stroke-width="3.4" stroke-linecap="round"/>';
function typ(e) {
  const b = Object.keys(BOSSAR).includes(e.boss) && BOSSAR[e.boss];
  if (!b || (e.omrade && !omradet(e.omrade))) return null;
  return {
    namn: b.namn, boss: b, omrade: e.omrade, fro: typeof e.id === 'string' && e.id || e.boss + e.start, bild: IKON,
    topp: `<span class="look-${b.look}"><img src="${b.bild}" alt="" draggable="false"></span>`,
    text: () => `${b.en} har kommit till ${(omradet(bossOmrade(b, e)) || { namn: 'Hemsjön' }).namn}. Åk dit och fånga den.`,
    ga: akDit,
    nyttigt: id => !tagna[id],                           // har man fångat bossen är eventet slut för den spelaren
  };
}

// ---------------- bossen som kommer av sig själv ----------------
// Dygnet delas i lika långa pass som räknas från samma ögonblick i hela världen, så alla spelare får samma boss samtidigt utan att
// spelet behöver fråga servern. På svensk vintertid börjar passen 01, 04, 07, 10, 13, 16, 19 och 22, på sommartid en timme senare.
const AUTO = { var: 3, timmar: 1.5 };
function auto(t) {                             // raden som i live.json för passet som t ligger i, eller null när ingen boss är framme
  const pass = Math.floor(t / (AUTO.var * 3600e3)), start = pass * AUTO.var * 3600e3; if (t >= start + AUTO.timmar * 3600e3) return null;
  const ids = Object.keys(BOSSAR), b = BOSSAR[ids[pass % ids.length]], O = [b.omrade, ...b.fler];
  return { typ: 'boss', boss: b.id, omrade: O[Math.floor(pass / ids.length) % O.length], start: new Date(start).toISOString(), timmar: AUTO.timmar };
}

// ---------------- vilka bossar spelaren redan har fångat ----------------
// Ligger för sig och inte i det sparade spelet (som platserna i platser.js), och glöms när eventet är slut.
const NYCKEL = 'fiske-boss';
let tagna = {};
try { const m = JSON.parse(localStorage.getItem(NYCKEL)); if (m && typeof m === 'object') tagna = m; } catch (e) {}
function tagen() {                             // fångstkortet är stängt: bossen är fångad
  if (!nu) return;
  for (const id in tagna) if (!(tagna[id] > Date.now())) delete tagna[id];
  tagna[nu.id] = nu.slut + 3600e3;
  try { localStorage.setItem(NYCKEL, JSON.stringify(tagna)); } catch (e) {}
  nu = null; window.LIVE.uppdatera();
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
let nu = null;                // bossen som finns just nu: { id, slut, boss, x, y, syn (0–1), kraft, max }
const skugga = { x: 0, y: 0, h: 0, v: 0, r: CIRKEL, cx: 0, cy: 0, skala: 1 };   // skuggan i vattnet, i världen

// Samma ställe för alla: slumpen börjar på det som står i raden (fro) och väljer ett av områdets ställen i bossplatser.js. De ligger på
// öppet vatten med plats för många båtar. Servern räknar ut samma ställe när bottarna ska dit (platsFor i server/src/bossar.js).
function hash(text) {
  let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^ (h >>> 16)) >>> 0;
}
function platsFor(fro, omrade) {
  const L = window.BOSSPLATSER[omrade].split(' '), [x, y] = L[hash(fro) % L.length].split(',').map(n => n * 100);
  return { x, y };
}
// slumptal 0–1 som alltid blir desamma för samma text (bossens värde, bossFisk i app.js)
function slump(text) { let n = 0; return () => hash(text + '/' + n++) / 4294967296; }
const KASTAT = { siktar: 1, kastar: 1, vantar: 1, napp: 1, boss: 1 };
const fiskar = () => { const f = B().fiske; return !!(f.plats && f.plats.boss && KASTAT[f.fas]) || strid !== null || B().kortOppet && f.boss; };

// anropas av bat.js varje bild
function uppdatera(dt) {
  const b = B(); if (!b || !b.redo || !window.LIVE || !window.UPPLASNING || !window.UPPLASNING.sparrar.length) return;
  const e = window.LIVE.aktiva.find(x => x.typ.boss);
  if (!nu && e) {
    const p = platsFor(e.typ.fro, bossOmrade(e.typ.boss, e.typ));
    nu = { id: e.id, slut: e.slut, boss: e.typ.boss, ...p, syn: 0, max: 0, kraft: 0 };
    Object.assign(skugga, { cx: p.x, cy: p.y, r: CIRKEL, v: 0, skala: 1 });
  }
  if (!nu) { matare(); musik(); return; }
  // bossen simmar iväg när eventet är slut, men aldrig mitt i ett kast
  const kvar = (e && e.id === nu.id) || fiskar();
  nu.syn = klamp(nu.syn + dt / (kvar ? 1.5 : -1.5), 0, 1);
  if (!nu.syn && !kvar) { nu = null; return; }
  if (!strid) simma(dt, fiskar());
  matare(); musik();
}
// låg och diskret musik så länge man fiskar på bossen: lugn medan man väntar på napp, dramatisk i kampen (ljud.js)
let spelar = 0;
function musik() {
  const f = B().fiske, niva = strid ? 2 : nu && f.plats && f.plats.boss && KASTAT[f.fas] ? 1 : 0;
  if (niva || spelar) LJ('bossMusik', niva, strid ? 1 - nu.kraft / nu.max : 0);
  spelar = niva;
}
const nara = () => window.POV3D && window.POV3D.aktiv ? 1 : .55;           // utan 3D-vyn syns bara vattnet närmast båten
// Skuggan simmar i en ring runt stället. Har man kastat simmar den i en mindre ring där flötet ligger.
function simma(dt, kastat) {
  const s = skugga, g = gubben(), k = 1 - Math.exp(-dt * 1.1), fx = s.x, fy = s.y;
  const mal = kastat ? { x: g.x + Math.cos(g.a) * 9.5 * nara() / M, y: g.y + Math.sin(g.a) * 9.5 * nara() / M, r: 100 } : { x: nu.x, y: nu.y, r: CIRKEL };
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
const vid = (x, y) => nu && nu.syn > .3 && !tagna[nu.id] && Math.hypot(nu.x - x, nu.y - y) < RADIE ? PLATS : null;
function akDit() {
  document.querySelector('#flikar [data-v=bat]').click();
  if (nu && B().akTill) B().akTill(nu.x, nu.y);
}

// ---------------- kampen ----------------
// Allt räknas i meter från gubben: f = framåt, s = åt höger, y = höjden över vattnet, r = bossens riktning (0 = bort från båten).
let strid = null;
const bredd = () => klamp(innerWidth / innerHeight * 3.3, 1.7, 4.2);       // så långt åt sidorna bossen rusar: mindre på smala skärmar
const avst = () => lerp(6.6, 10, nu.kraft / nu.max);                       // ju tröttare desto närmare
const LJ = (n, ...a) => { const L = window.LJUD; if (L && L[n]) L[n](...a); };
const VIB = (n, ...a) => { const V = window.VIBRATION; if (V && V[n]) V[n](...a); };
// bättre spö = färre drag: 7 med bambuspöet, 4 med Legendspöet
const drag = () => { const L = window.UTRUSTNING.spon; return 7 - Math.round(L.indexOf(window.utrustning.spo()) / (L.length - 1) * 3); };

function borja() {                             // bossen har nappat (bat.js hugg)
  if (!nu.max) nu.max = nu.kraft = drag();     // slutar man mitt i är den lika trött nästa gång
  nu.kraft = Math.max(1, nu.kraft);
  const g = gubben(), dx = (skugga.x - g.x) * M, dy = (skugga.y - g.y) * M, c = Math.cos(g.a), s = Math.sin(g.a);
  strid = { lage: '', t: 0, d: 0, drag: 0, f: c * dx + s * dy, s: -s * dx + c * dy, y: -1.3, r: vinkel(skugga.h - g.a), l: 0, rull: 0, boj: .5, fart: 7, sida: 1, fran: null, hopp: 0, ute: false, handelser: [] };
  strid.sida = strid.s > 0 ? -1 : 1;
  LJ('hajNara', 1.6); byt('rusar'); if (window.Dagbok) window.Dagbok.skriv('bosskamp', nu.boss, nu.kraft);
}
const TID = { trott: 6, drar: .85, hopp: 2.15, slut: 2.1 };
function byt(lage) {
  const k = strid; k.lage = lage; k.t = 0; k.fran = { f: k.f, s: k.s, y: k.y };
  k.d = TID[lage] || 1.7 + Math.random() * .8;
  if (lage === 'rusar') { LJ('drill', k.d, 4); VIB('drill', k.d, 4); }
  if (lage === 'trott') LJ('napp');            // samma klocka som när det nappar: nu ska man trycka
  if (lage === 'drar') { LJ('hugg'); VIB('upp'); }
}
// trycket: bossen är trött och dras närmare. Ger false när det inte är dags
function tryck() {
  const k = strid; if (!k || k.lage !== 'trott' || k.t < .12) return false;
  nu.kraft--; k.drag++; byt('drar'); return true;
}
// anropas av bat.js i fasen 'boss'. Ger true när bossen är uppe
function steg(dt) {
  const k = strid, forr = { f: k.f, s: k.s, y: k.y }; k.t += dt;
  const q = Math.min(1, k.t / k.d), a = k.fran, H = .75;                   // H = ungefär halva kroppens höjd
  let r = null, l = 0, rull = 0, trog = 5;                                 // trog = hur fort den vrider sig
  const hall = Math.sign(Math.sin(k.r)) || 1;                              // åt vilket håll nosen pekar: 1 = höger
  if (k.lage === 'rusar') {                    // rusar åt sidan med ryggen över ytan
    const e = q * q * (3 - 2 * q);
    k.f = lerp(a.f, avst(), sstep(0, .7, q)) + Math.sin(q * Math.PI) * .9; k.s = lerp(a.s, k.sida * bredd(), e);
    k.y = lerp(a.y, -H * .22, sstep(0, .45, k.t)) + Math.sin(k.t * 9) * .04; k.boj = .55; k.fart = 11;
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
  // skuggan på kartan följer med
  const g = gubben(), c = Math.cos(g.a), sn = Math.sin(g.a), m = M / nara();
  skugga.x = g.x + (c * k.f - sn * k.s) / m; skugga.y = g.y + (sn * k.f + c * k.s) / m; skugga.h = g.a + k.r;
  return false;
}
// ligger en annan båt där kampen är? Då tonas den bort i 3D-vyn så länge, så att bossen inte simmar rakt igenom den (pov3d.js)
function ivagen(x, y) {
  if (!strid) return false;
  const g = gubben(), dx = (x - g.x) * M, dy = (y - g.y) * M, c = Math.cos(g.a), s = Math.sin(g.a), f = c * dx + s * dy;
  return f > 0 && f < 17 && Math.abs(-s * dx + c * dy) < 8;
}
const mellan = (t, a, b) => klamp((t - a) / (b - a), 0, 1);
function avsluta(uppe) {                       // uppe = bossen är fångad, annars tryckte man på Sluta fiska
  if (!uppe && window.Dagbok) window.Dagbok.skriv('bossavbrot', nu.boss, nu.kraft);
  strid = null;
  skugga.cx = skugga.x; skugga.cy = skugga.y; skugga.r = 1;
  if (uppe) { nu.uppe = true; LJ('landar'); const b = document.getElementById('blixt'); if (b && b.animate) b.animate([{ opacity: 0 }, { opacity: .95, offset: .2 }, { opacity: 0 }], { duration: 700 }); }
}
// hur gubben håller spöet i 3D-vyn (pov3d.js uppdateraSpo)
function spo(t) {
  const k = strid; if (!k) return { lyft: .6, bojd: .3, sid: -.1 };
  const sid = klamp(Math.atan2(k.s, k.f) * .8, -.45, .3) - .08, ryck = Math.sin(t * 9.3) * .06;
  if (k.lage === 'drar') { const p = Math.sin(Math.min(1, k.t / k.d) * Math.PI); return { lyft: .7 + .7 * p, bojd: .55 + .1 * p, sid }; }
  if (k.lage === 'trott') return { lyft: .62, bojd: .3 + ryck * .5, sid };
  if (k.lage === 'rusar') return { lyft: .66 + Math.sin(t * 6.1) * .05, bojd: .55 + ryck, sid };
  return { lyft: .85, bojd: .22 + ryck, sid };
}

// ---------------- bossens ork: en mätare högst upp medan kampen pågår ----------------
let mEl = null, mVisar = '';
function matare() {
  const visar = strid ? nu.boss.namn + nu.kraft + '/' + nu.max : '';
  if (visar === mVisar) return; mVisar = visar;
  if (!mEl) { mEl = document.createElement('div'); mEl.className = 'boss-matare'; document.querySelector('.bat-scen').appendChild(mEl); }
  mEl.classList.toggle('syns', !!strid); if (!strid) return;
  mEl.innerHTML = `<b>${nu.boss.namn}</b><div>${Array.from({ length: nu.max }, (_, i) => `<i${i < nu.kraft ? '' : ' class="slut"'}></i>`).join('')}</div>`;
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
function rita(ctx, t) {                        // ritas på vattnet i båtvyn, före båtarna (bat.js)
  if (!nu || nu.uppe) return;
  const b = B(), mx = b.W / 2 / b.skala + RADIE * 1.3, my = b.H / b.skala + RADIE * 1.3;
  if (Math.abs(nu.x - b.kam.x) > mx || Math.abs(nu.y - b.kam.y) > my) return;
  ctx.save(); ctx.translate(nu.x, nu.y);
  // mörkare vatten där bossen håller till, med några ringar som breder ut sig
  const g = ctx.createRadialGradient(0, 0, RADIE * .15, 0, 0, RADIE * 1.1);
  g.addColorStop(0, 'rgba(30,8,60,.42)'); g.addColorStop(.65, 'rgba(30,8,60,.26)'); g.addColorStop(1, 'rgba(30,8,60,0)');
  ctx.globalAlpha = nu.syn; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, RADIE * 1.1, 0, 6.3); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(5, 1.2 / b.skala);
  for (let i = 0; i < 3; i++) { const p = (t * .16 + i / 3) % 1; ctx.globalAlpha = nu.syn * .3 * Math.sin(p * Math.PI); ctx.beginPath(); ctx.arc(0, 0, RADIE * (.3 + p * .7), 0, 6.3); ctx.stroke(); }
  ctx.restore();
  // skuggan slingrar sig: bilden ritas om i smala skivor, och läggs sedan på vattnet i ett stycke
  const im = skuggBild(), s = skugga, L = LANGD * s.skala, bw = im.width, bh = im.height, KANTER = 24, STEG = 4;
  if (!slingrad) { slingrad = document.createElement('canvas'); slingrad.width = bw; slingrad.height = bh + 2 * KANTER; }
  const x = slingrad.getContext('2d'); x.clearRect(0, 0, bw, slingrad.height);
  for (let i = 0; i < bw; i += STEG) x.drawImage(im, i, 0, STEG, bh, i, KANTER + slang(1 - i / bw, t) * bw, STEG, bh);
  const D = L * slingrad.height / bw;
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.h); ctx.globalAlpha = nu.syn * .72; ctx.drawImage(slingrad, -L / 2, -D / 2, L, D); ctx.restore();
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
  const el = document.createElement('div'); el.className = 'look-' + look; el.innerHTML = '<img alt="">'; el.style.display = 'none'; document.body.appendChild(el);
  const steg = [...getComputedStyle(el.firstChild).filter.matchAll(/([a-z-]+)\((-?[\d.]+)(?:deg)?\)/g)].filter(m => FILTER[m[1]]).map(m => FILTER[m[1]](+m[2])); el.remove();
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
  const m = b.langd / w, my = topp[mitt] + hmax / 2, X = i => (i - w / 2) * m, Y = j => (my - j) * m;
  const jamn = (F, i) => { let s = 0, k = 0; for (let d = -5; d <= 5; d++) { const j = i + d; if (j >= v && j <= n) { s += F[j]; k++; } } return s / k; };
  const NU = 56, NV = 22, pos = [], uv = [], idx = [];
  for (let i = 0; i <= NU; i++) {
    const q = i / NU, kol = Math.min(n, Math.round(lerp(v, n, 1 - Math.pow(1 - q, 1.35)))), hh = i === NU ? 0 : jamn(hojd, kol), o = jamn(topp, kol), ym = o + jamn(hojd, kol) / 2;
    const bred = hh / 2 * b.tjock * lerp(.45, 1, sstep(0, .45, q));        // smalare mot stjärten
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
  return { g, fenor, tex, nos: [X(n) - .05, Y(topp[n] + hojd[n] / 2)], halv: hmax * m / 2 };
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
const FRAGMENT = `uniform sampler2D map;uniform vec3 uSol;uniform float uFena,uT;varying vec2 vUv;varying vec3 vN,vW;
#include <clipping_planes_pars_fragment>
void main(){
 #include <clipping_planes_fragment>
 vec4 t=texture2D(map,vUv);if(uFena>.5&&t.a<.04)discard;
 vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;
 float d=max(dot(N,uSol),0.),him=.5+.5*N.y;
 vec3 c=t.rgb*(mix(vec3(.62,.66,.66),vec3(.92,.98,1.05),him)*.86+vec3(1.,.95,.86)*d*.5);
 if(uFena<.5){vec3 R=reflect(-V,N);float s=max(dot(R,uSol),0.);            // blöt och blank
  c+=vec3(1.,.97,.9)*(pow(s,60.)*.7+pow(s,10.)*.12)+vec3(.75,.86,.96)*pow(1.-max(dot(N,V),0.),4.)*.3;}
 float v=vW.y-.035-.03*sin(vW.x*5.+uT*4.)*sin(vW.z*4.-uT*3.);c=mix(c,vec3(.95,.98,1.),smoothstep(.07,0.,v)*.75);   // skum i vattenlinjen
 gl_FragColor=vec4(c,uFena>.5?t.a:1.);}`;
const SKUGG_V = `uniform float uT,uL;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;float u=1.-uv.x;p.z+=sin(uT*5.-u*2.6)*.075*u*u*uL;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const SKUGG_F = `uniform sampler2D map;uniform float uA;varying vec2 vUv;void main(){vec4 t=texture2D(map,vUv);gl_FragColor=vec4(t.rgb,t.a*uA);}`;

// h = samma som till hajen (pov3d.js). Ger { uppdatera, gom }
function bygg3D(THREE, h) {
  const u = { uBoj: { value: 0 }, uFas: { value: 0 }, uL: { value: 1 }, uSol: { value: h.SOL }, uT: { value: 0 }, map: { value: h.prick } };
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
  const { vitt, kasta, flyg, gomSkum } = window.Haj.vittSkum(THREE, h);
  const lugn = matchMedia('(prefers-reduced-motion: reduce)').matches;      // då skakar inte kameran
  let modell = null, laddar = '', skak = 9, sikt = 0;                    // sikt = hur mycket kameran är vriden mot bossen

  function ladda(b) {
    if (laddar === b.id) return; laddar = b.id; modell = null;
    const im = new Image();
    im.onload = () => { if (laddar !== b.id) return; if (u.map.value !== h.prick) u.map.value.dispose(); modell = byggKropp(THREE, im, b); kropp.geometry = modell.g; fenor.geometry = modell.fenor; u.map.value = modell.tex; u.uL.value = b.langd; };
    im.onerror = () => { laddar = ''; };
    im.src = b.bild;
  }
  function gom() { boss.visible = skuggan.visible = false; for (const m of skum) m.visible = false; gomSkum(); skak = 9; }
  // stod = där gubben sitter { x, y, a }. Ger { mun, gunga } under kampen, annars null
  function uppdatera(dt, t, stod) {
    ladda(nu.boss); u.uT.value = t;
    const k = strid, K = h.kamera, ca = Math.cos(stod.a), sa = Math.sin(stod.a), s = skugga;
    let x = s.x * M, z = s.y * M;
    if (k) { x = stod.x + ca * k.f - sa * k.s; z = stod.y + sa * k.f + ca * k.s; }
    // skuggan under ytan. Blekare när bossen är uppe i luften
    const L = LANGD * M * s.skala, hog = k ? sstep(-.6, 1.4, k.y) : 0;
    skuggan.visible = nu.syn > 0 && !nu.uppe && !(k && k.y > -.45 && k.y < .3);
    skuggan.position.set(x, .014, z); skuggan.rotation.set(0, -s.h, 0); skuggan.scale.set(L, 1, L * .4);
    skuggan.material.uniforms.uA.value = nu.syn * (.8 - .45 * hog);
    if (vitt.visible) flyg(dt);
    skak += dt;
    if (!k) { boss.visible = false; for (const m of skum) m.visible = false; return null; }
    // kroppen
    boss.visible = !!modell && k.y > -1.6; boss.position.set(x, k.y, z); boss.rotation.set(k.rull, -(stod.a + k.r), k.l);
    u.uBoj.value = k.boj; u.uFas.value += dt * k.fart;
    boss.updateMatrixWorld();
    const mun = modell ? new THREE.Vector3(modell.nos[0], modell.nos[1], 0).applyMatrix4(boss.matrixWorld) : new THREE.Vector3(x, 0, z);
    if (mun.y < 0 && k.y < -.6) mun.y = 0;                                  // linan går ner i vattnet
    // skum och stänk där kroppen bryter ytan
    const yta = k.y > -.7 && k.y < .5, liv = k.lage === 'trott' ? .35 : 1, dx = Math.cos(stod.a + k.r), dz = Math.sin(stod.a + k.r), hl = nu.boss.langd / 2;
    skum.forEach((m, i) => {
      m.visible = yta; if (!yta) return;
      const lang = hl * (.62 - (i >> 1) * .5), sid = i % 2 ? 1 : -1, ut = .34 + (i >> 1) * .14;
      m.position.set(x + dx * lang - dz * ut * sid, .02 + i * .001, z + dz * lang + dx * ut * sid); m.rotation.set(0, Math.atan2(-dz, dx) + sid * .16, 0);
      m.scale.set(2.5, 1, .3 + (i >> 1) * .16); m.material.opacity = (.75 - (i >> 1) * .15) * (.4 + .6 * liv);
    });
    if (yta && Math.random() < dt * 34 * liv) { const l = (Math.random() - .3) * hl * 1.5; h.plaska(x + dx * l, .05, z + dz * l, 3, k.lage === 'drar' ? 1.5 : .7); }
    if (yta && k.lage !== 'trott' && Math.random() < dt * 22) kasta(x + dx * hl * .75, z + dz * hl * .75, 5, 1.1, 1.7);          // bogvågen när den rusar
    if (k.y > .3 && Math.random() < dt * 60) { const l = (Math.random() - .5) * hl * 1.6; h.plaska(x + dx * l, Math.max(.1, k.y - .3), z + dz * l, 2, .35); }   // vatten som rinner av
    for (const e of k.handelser.splice(0)) {
      if (e === 'ut') { h.plaska(x, 0, z, 110, 2.3); kasta(x, z, 60, 2.2, 4.6); } else { h.plaska(x, 0, z, 170, 2.9); kasta(x, z, 130, 3.4, 6.4); skak = 0; }
    }
    // kameran följer bossen, och båten gungar till när den landar
    const inne = sstep(0, 1, k.t + (k.lage === 'rusar' && !k.drag ? 0 : 1)), st = Math.exp(-skak * 2.4) * (lugn ? 0 : 1);
    const fram = k.lage === 'trott' || k.lage === 'drar' ? hl * .45 : 0, mal = Math.atan2(k.s + Math.sin(k.r) * fram, k.f + Math.cos(k.r) * fram) * .6;
    sikt = k.lage === 'rusar' && !k.drag && k.t < .1 ? mal : sikt + (mal - sikt) * Math.min(1, dt * 5);      // mot huvudet när den är trött
    K.rotation.y -= sikt * inne;
    K.rotation.x += klamp(Math.atan2(k.y - h.OGA, k.f) + .13, -.06, .6) * .62 * inne + st * .035 * Math.sin(t * 31);
    K.rotation.z += st * .05 * Math.sin(t * 23);
    return { mun, gunga: st * .9 + (k.lage === 'drar' ? .3 : 0) };
  }
  return { uppdatera, gom, boss, kropp };
}

window.Boss = { BOSSAR, AUTO, auto, platsFor, slump, typ, uppdatera, rita, vid, borja, steg, tryck, tagen, avsluta, ivagen, spo, bygg3D, get nu() { return nu; }, get strid() { return strid; } };
})();
