// ================= AKVARIUM-fliken =================
// Flytta fiskar från hinken till akvariet. Där simmar de runt och tjänar lite pengar
// varje sekund (RANTA av fiskens värde per minut). Sparas i S.akv (lista med fiskar).
(() => {
const SPEL = () => window.SPEL;
const PLATSER = 8;            // så många fiskar får plats
const RANTA = 0.0125;         // 1,25 % av fiskens värde per minut (25 % mer än förut, Melvin 2026-12-24)
const BORTA_MAX = 200 * 3600; // när man inte är inne i spelet tjänar fiskarna i högst 200 timmar (Melvin) ...
const BORTA_TAKT = 0.2;       // ... och en femtedel så mycket som när spelet är igång (dubbelt mot förut, Melvin 2026-12-24)
const vy = document.getElementById('vy-akvarium');
if (!vy) return;
const $ = s => vy.querySelector(s);
const tank = $('#akvTank'), simLager = $('#akvSim'), duk = $('#akvDuk');      // simLager = texterna ovanpå glaset (namnen och +kr)

const lista = () => { const S = SPEL().S; return S.akv || (S.akv = []); };
const perMin = f => f.pris * RANTA;
const dagbok = (sort, ...data) => { if (window.Dagbok) window.Dagbok.skriv(sort, ...data); }, rad = f => window.Dagbok && window.Dagbok.fisk(f);      // det som händer skrivs ner (dagbok.js)
const totalPerMin = () => lista().reduce((a, f) => a + perMin(f), 0);
const krTim = v => (v * 60 < 10 ? (v * 60).toLocaleString(SPRAK.lokal, { maximumFractionDigits: 1 }) : Math.round(v * 60).toLocaleString(SPRAK.lokal)) + '\u00a0kr';      // v = kr per minut

// ---------- flytta fiskar ----------
function tillAkvariet(uid, knapp) {
  const S = SPEL().S, f = S.hink.find(x => x.uid === uid); if (!f) return;
  if (lista().length >= PLATSER) { SPEL().toast(TXT`Akvariet är fullt (${PLATSER} fiskar)`); dagbok('fullt', rad(f)); return; }
  S.hink = S.hink.filter(x => x.uid !== uid);
  lista().push(f); SPEL().spara(); dagbok('tillakv', rad(f));
  const post = knapp && (knapp.closest('.post-ram') || knapp.closest('.post'));
  if (post) post.classList.add('ut');
  const flik = document.querySelector('[data-v=akvarium]');
  flik.classList.remove('studs'); void flik.offsetWidth; flik.classList.add('studs');
  setTimeout(() => { SPEL().ritaHink(); rita(); }, 340);
}
function tillHinken(uid) {
  const S = SPEL().S, f = lista().find(x => x.uid === uid); if (!f) return;
  S.akv = lista().filter(x => x.uid !== uid);
  S.hink.unshift(f); SPEL().spara(); dagbok('franakv', rad(f));
  SPEL().ritaHink(); rita();
}
// den vita hajen (haj.js) väljer en av fiskarna och tar den. Den dyraste är alltid skyddad (Melvin), så har man bara en fisk
// får hajen ingen. Den mörka hajen tar tvärtom alltid den dyraste. Pengarna som fisken redan har tjänat är kvar
const dyrast = () => lista().reduce((a, f) => (a && a.pris >= f.pris ? a : f), null);
const tagbara = () => { const d = dyrast(); return lista().filter(f => f !== d); };
const slumpad = () => { const L = tagbara(); return L[(Math.random() * L.length) | 0] || null; };
function ta(uid, mork) {
  const f = mork ? dyrast() : tagbara().find(x => x.uid === uid) || slumpad(); if (!f) return null;   // har fisken hunnit flyttas till hinken, eller blivit den dyraste, tar hajen en annan
  raknaTid();
  SPEL().S.akv = lista().filter(x => x !== f); SPEL().spara();
  rita(); SPEL().ritaHink();
  return f;
}
document.getElementById('hinkLista').addEventListener('click', e => {
  const b = e.target.closest('[data-akv]'); if (b) tillAkvariet(+b.dataset.akv, b);
});
vy.addEventListener('click', e => {
  const b = e.target.closest('[data-hink]'); if (b) tillHinken(+b.dataset.hink);
});

// ---------- rita listan ----------
SPEL().matNamnen($('#akvLista'), '.post');
let ritade = -1;   // så många fiskar fanns när listan ritades
function rita() {
  const { vikt, kr, fiskbild, namnrad, chips, postKlass, kortRam } = SPEL(), L = lista(), n = L.length;
  $('#akvInfo').textContent = TXT`${n} av ${PLATSER} platser`; $('#akvGer').textContent = TXT`${krTim(totalPerMin())} i timmen`;
  $('#akvLista').innerHTML = n ? [...L].sort((a, b) => b.pris - a.pris).map(f => kortRam(f, `<div class="post ${postKlass(f)}">
      ${fiskbild(f, { mini: true })}
      ${namnrad(f)}
      <div class="chips">${chips(f)}</div>
      <div class="rad"><span>${vikt(f.kg)}</span><strong>${kr(f.pris)}</strong></div>
      <div class="akv-ger">${TXT`Ger ${krTim(perMin(f))} i timmen`}</div>
      <button class="knapp vit-bla liten" data-hink="${f.uid}"><span>${TXT('Till hinken')}</span></button>
    </div>`)).join('') : `<div class="tom"><b>${TXT('Akvariet är tomt')}</b>${TXT('Gå till Hinken och tryck på')}<br>${TXT('"Till akvariet" på en fisk du vill spara.')}</div>`;
  ritade = n; byggSim();
}

// ---------- simmande fiskar ----------
function bredd(f) {
  const sp = SPEL().SP[f.sp];
  const b = 70 + 32 * Math.log10(Math.max(1, sp.max / 0.05));    // större arter blir större
  const s = { liten: .8, normal: 1, stor: 1.15, gigantisk: 1.3, kolossal: 1.42, astronomisk: 1.55, galaktisk: 1.7 }[f.storlek] || 1;
  return Math.min(230, b * s);
}
// Fiskarna simmar i 3D (akvarietank.js), och bara när tanken syns på skärmen. Tanken byggs första gången man öppnar fliken.
let T = null, senast = 0, synlig = false, simmar = false, mattHar = '';
let lan = null, ram = null;                      // helskärmen (akvarievila.js) lånar duken: lan(dt) ger rutan som tanken fyller i den här bilden, eller null när den är tillbaka
function byggSim() {
  if (!T) { if (!synlig) return; T = window.Akvarietank.starta(duk); if (!T) return; mata(); }
  const w = tank.clientWidth, k = Math.max(.66, Math.min(1.2, w / 440, tank.clientHeight / 330)) * (ram ? ram.fisk : 1); T.fiskar(lista().map(f => ({ f, langd: Math.min((ram ? ram.b : w) * .56, bredd(f) * k) })));      // lite mindre fiskar i en liten tank
}
function lana(steg) {
  lan = steg; if (visad) { visad.el.remove(); visad = null; }
  if (!simmar) { simmar = true; requestAnimationFrame(simma); }      // har man rullat förbi tanken sover slingan
}
function lanad(dt) {                             // en bild medan duken är utlånad
  const ny = lan(dt); if (ny === ram) return; ram = ny;
  if (ram) { T.matt(ram.b, ram.h, devicePixelRatio || 1, ram); T.blick(0); } else { lan = null; mattHar = ''; mata(); rulla(); }
  byggSim();
}
function mata() {                                // måtten läses bara när de ändras (att läsa dem varje bild är dyrt)
  const b = tank.clientWidth, h = tank.clientHeight, m = `${b} ${h} ${devicePixelRatio}`;
  if (!T || lan || !b || !h || m === mattHar) return; mattHar = m; T.matt(b, h, devicePixelRatio || 1);
}
new IntersectionObserver(l => {
  synlig = l[l.length - 1].isIntersecting; if (synlig && !simmar) { simmar = true; requestAnimationFrame(simma); }      // slingan sover när tanken inte syns
  if (synlig) { byggSim(); mata(); rulla(); rummet(); }
}).observe(tank);
addEventListener('resize', () => { if (synlig) { mata(); byggSim(); } });
// när man rullar ser man tanken lite mer uppifrån eller nerifrån
const rulla = () => { if (T && !lan) T.blick((document.body.scrollTop || document.documentElement.scrollTop) * .55); };
addEventListener('scroll', e => { if (synlig && (e.target === document || e.target === document.body)) rulla(); }, { capture: true, passive: true });
function simma(t) {
  simmar = synlig || !!lan; if (!simmar) return;
  requestAnimationFrame(simma);
  const dt = Math.min(.05, (t - senast) / 1000 || 0); senast = t;
  if (T && !stilla) bild(t / 1000, dt);
}
// på natten (dygn.js) är det mörkt i rummet, och akvariet lyser upp det
let natten = -1;
function rummet() {
  const m = window.DYGN ? Math.round((window.DYGN.morker || 0) * 25) / 25 : 0; if (m === natten) return; natten = m;
  document.documentElement.style.setProperty('--natt', m); document.documentElement.classList.toggle('akv-kvall', m > .45);
}
let stilla = false, visad = null;                // stilla = för filmning och prov: då ritas bilderna med Akvarium.bild(t, dt)
function bild(t, dt) {
  if (lan) lanad(dt);
  T.rita(t, dt);
  if (visad) { const p = T.var(visad.uid); if (p) visad.el.style.transform = `translate(${Math.max(visad.b / 2 + 6, Math.min(tank.clientWidth - visad.b / 2 - 6, p.x))}px,${Math.max(44, p.y - p.h / 2 - 6)}px)`; }
}
// tryck på en fisk: namnet visas en stund och följer med den. Tryck i vattnet: man strör mat, och fiskarna simmar dit och äter
let matad = 0;
tank.addEventListener('click', e => {
  if (!T || e.target.closest('.knapp')) return; const r = tank.getBoundingClientRect(), f = T.traff(e.clientX - r.left - tank.clientLeft, e.clientY - r.top - tank.clientTop);
  if (!f) { T.mata(e.clientX - r.left - tank.clientLeft); SPEL().LJ.plask(.1); if (Date.now() - matad > 60e3) { matad = Date.now(); dagbok('mata'); } return; }
  if (visad) visad.el.remove(); const el = document.createElement('div'), v = visad = { uid: f.uid, el, b: 0 }; el.className = 'akv-namn'; el.innerHTML = '<span></span>'; el.firstChild.textContent = SPEL().fiskNamn(f); simLager.appendChild(el); v.b = el.firstChild.offsetWidth;
  setTimeout(() => el.classList.add('bort'), 2200); setTimeout(() => { el.remove(); if (visad === v) visad = null; }, 2500);
});

// ---------- pengar över tid ----------
function mynt(belopp) {
  const L = lista(); if (!vy.classList.contains('aktiv') || !L.length || !T || !synlig || lan) return;      // inga texter i helskärm
  const p = T.var(L[(Math.random() * L.length) | 0].uid); if (!p) return;
  const d = document.createElement('div');
  d.className = 'akv-plus'; d.textContent = '+' + belopp + ' kr';
  d.style.left = p.x + 'px'; d.style.top = Math.max(50, p.y - p.h / 2) + 'px';
  simLager.appendChild(d); setTimeout(() => d.remove(), 1600);
}
let sparT = 0;
// pengarna samlas i akvariet (S.akvKassa) tills man trycker på "Hämta"
// fran = när tiden började (ms), för liveevent som gör att akvariet tjänar mer
function tjana(sek, borta, fran) {
  const S = SPEL().S, v = totalPerMin() / 60 * sek * (borta ? BORTA_TAKT : 1) * (window.LIVE ? window.LIVE.snitt('akvarium', fran, fran + sek * 1000) : 1);
  if (!v) return 0;
  const fore = Math.floor(S.akvKassa || 0);
  S.akvKassa = (S.akvKassa || 0) + v;
  const nya = Math.floor(S.akvKassa) - fore;
  if (nya >= 1 && !borta) mynt(nya);
  return v;
}
let hamtaVisar = -1;
function ritaHamta() {
  const hela = Math.floor(SPEL().S.akvKassa || 0), b = $('#akvHamta');
  if (hela === hamtaVisar) return;
  hamtaVisar = hela;
  b.disabled = hela < 1;
  b.classList.toggle('monster-mynt', hela >= 1);
  b.firstElementChild.textContent = hela < 1 ? TXT('Samlar pengar …') : TXT`Hämta ${hela.toLocaleString(SPRAK.lokal)} kr`;
}
$('#akvHamta').addEventListener('click', e => {
  const S = SPEL().S, hela = Math.floor(S.akvKassa || 0);
  if (hela < 1) return;
  S.akvKassa -= hela; S.akvTjanat = (S.akvTjanat || 0) + hela;
  SPEL().saljEffekt(e.currentTarget, hela);   // mynt flyger till pengarna och sparar
  dagbok('hamta', hela);
  ritaHamta();
});
// Räknar in tiden sedan S.akvTid. När man inte är inne (spelet stängt, annan app, släckt skärm) står S.akvTid still
// på tiden då man lämnade, och hela bortavaron räknas in på en gång när man kommer tillbaka, högst BORTA_MAX
// och med takten BORTA_TAKT. kom = man kommer tillbaka just nu, så tiden sedan S.akvTid var man borta.
function raknaTid(kom) {
  const S = SPEL().S, nu = Date.now();
  const sek = S.akvTid ? Math.max(0, (nu - S.akvTid) / 1000) : 0;
  S.akvTid = nu;
  const borta = kom || sek > 60;                 // över en minut utan att räkna: spelet har stått still, t.ex. när datorn sov
  const fick = tjana(Math.min(BORTA_MAX, sek), borta, nu - sek * 1000); if (sek > 60 && fick >= 1) dagbok('akvborta', Math.round(fick), Math.round(sek));
  ritaHamta();
  if (borta) SPEL().spara();
}
if (!document.hidden) raknaTid(true);
document.addEventListener('visibilitychange', () => {
  raknaTid(!document.hidden);                   // på väg ut: räkna fram till nu. På väg in: räkna bortavaron
  if (document.hidden) SPEL().spara();
});
addEventListener('pagehide', () => { if (!document.hidden) { raknaTid(); SPEL().spara(); } });
setInterval(() => {
  if (document.hidden) return;
  raknaTid(); if (synlig) rummet();
  if (++sparT % 10 === 0) SPEL().spara();
  if (ritade !== lista().length) rita();   // t.ex. efter "Nollställ allt"
}, 1000);

document.getElementById('flikar').addEventListener('click', e => {
  const b = e.target.closest('button'); if (b && b.dataset.v === 'akvarium') requestAnimationFrame(rita);
});
// Medan sidan rullar pausas effekterna på fiskkorten (i Hinken och Akvariet), så att rullningen får all kraft.
let rullT = 0;
const listor = document.querySelectorAll('.hink-lista');
addEventListener('scroll', e => {
  if (e.target !== document && e.target !== document.body) return;
  if (!rullT) listor.forEach(l => l.classList.add('rullar'));
  clearTimeout(rullT);
  rullT = setTimeout(() => { rullT = 0; listor.forEach(l => l.classList.remove('rullar')); }, 140);
}, { capture: true, passive: true });
// Kort utanför skärmen vilar också. Chrome räknar annars ut deras effekter i varje bild, fast ingen ser dem.
const syns = new IntersectionObserver(l => { for (const x of l) x.target.classList.toggle('utom', !x.isIntersecting); }, { rootMargin: '40px' });
const nyaKort = new MutationObserver(l => { for (const x of l) { x.removedNodes.forEach(k => { if (k.nodeType === 1) syns.unobserve(k); }); x.addedNodes.forEach(k => { if (k.nodeType === 1) syns.observe(k); }); } });
listor.forEach(l => { [...l.children].forEach(k => syns.observe(k)); nyaKort.observe(l, { childList: true }); });
// Detsamma medan ett fångstkort eller fiskhandlaren ligger över: då är fliken bakom kraftigt suddig, och att den står still syns inte.
const lager = document.getElementById('lager');
// När suddet har tonats fram släpps kortens effekter helt (platt, fiskkort.css). Varje effekt är ett eget lager i grafikminnet även när den står still, och med
// en full hink tog minnet slut mitt i fångstkortets animation efter ett byte: då försvann kortet och kom tillbaka (Melvin 2026-12-24)
let platt = 0;
new MutationObserver(() => {
  const over = !!lager.querySelector('.skym'), satt = (klass, pa) => listor.forEach(l => l.classList.toggle(klass, pa)); satt('vilar', over);
  if (!over) { clearTimeout(platt); platt = 0; satt('platt', false); } else if (!platt) platt = setTimeout(() => satt('platt', true), 400);
}).observe(lager, { childList: true });

window.Akvarium = { rita, fullt: () => lista().length >= PLATSER, slumpad, dyrast, ta, antal: () => lista().length, PLATSER, RANTA, bild, lana, get tank() { return T; }, set stilla(v) { stilla = v; } };
rita();
})();
