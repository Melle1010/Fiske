// ================= AKVARIUM-fliken =================
// Flytta fiskar från hinken till akvariet. Där simmar de runt och tjänar lite pengar
// varje sekund (RANTA av fiskens värde per minut). Sparas i S.akv (lista med fiskar).
(() => {
const SPEL = () => window.SPEL;
const PLATSER = 8;            // så många fiskar får plats
const RANTA = 0.01;           // 1 % av fiskens värde per minut
const BORTA_MAX = 200 * 3600; // när man inte är inne i spelet tjänar fiskarna i högst 200 timmar (Melvin) ...
const BORTA_TAKT = 0.1;       // ... och en tiondel så mycket som när spelet är igång
const vy = document.getElementById('vy-akvarium');
if (!vy) return;
const $ = s => vy.querySelector(s);
const tank = $('#akvTank'), simLager = $('#akvSim');

const lista = () => { const S = SPEL().S; return S.akv || (S.akv = []); };
const perMin = f => f.pris * RANTA;
const dagbok = (sort, ...data) => { if (window.Dagbok) window.Dagbok.skriv(sort, ...data); }, rad = f => window.Dagbok && window.Dagbok.fisk(f);      // det som händer skrivs ner (dagbok.js)
const totalPerMin = () => lista().reduce((a, f) => a + perMin(f), 0);
const krMin = v => (v < 10 ? v.toLocaleString('sv-SE', { maximumFractionDigits: v < 1 ? 2 : 1 }) : Math.round(v).toLocaleString('sv-SE')) + ' kr';

// ---------- flytta fiskar ----------
function tillAkvariet(uid, knapp) {
  const S = SPEL().S, f = S.hink.find(x => x.uid === uid); if (!f) return;
  if (lista().length >= PLATSER) { SPEL().toast(`Akvariet är fullt (${PLATSER} fiskar)`); dagbok('fullt', rad(f)); return; }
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
  rita();
  return f;
}
document.getElementById('hinkLista').addEventListener('click', e => {
  const b = e.target.closest('[data-akv]'); if (b) tillAkvariet(+b.dataset.akv, b);
});
vy.addEventListener('click', e => {
  const b = e.target.closest('[data-hink]'); if (b) tillHinken(+b.dataset.hink);
});

// ---------- rita listan ----------
let sim = [];   // simmande fiskar: { f, el, x, y, vx, vy, mal... }
function rita() {
  const { esc, vikt, kr, fiskbild, fiskNamn, chips, postKlass, kortRam } = SPEL(), L = lista(), n = L.length;
  $('#akvInfo').textContent = `${n} av ${PLATSER} platser · ${krMin(totalPerMin())} per minut`;
  $('#akvLista').innerHTML = n ? [...L].sort((a, b) => b.pris - a.pris).map(f => kortRam(f, `<div class="post ${postKlass(f)}">
      ${fiskbild(f, { mini: true })}
      <h3>${esc(fiskNamn(f))}</h3>
      <div class="chips">${chips(f)}</div>
      <div class="rad"><span>${vikt(f.kg)}</span><strong>${kr(f.pris)}</strong></div>
      <div class="akv-ger">Ger ${krMin(perMin(f))} per minut</div>
      <button class="knapp vit-bla liten" data-hink="${f.uid}"><span>Till hinken</span></button>
    </div>`)).join('') : '<div class="tom"><b>Akvariet är tomt</b>Gå till Hinken och tryck på<br>"Till akvariet" på en fisk du vill spara.</div>';
  byggSim();
}

// ---------- simmande fiskar ----------
function bredd(f) {
  const sp = SPEL().SP[f.sp];
  const b = 70 + 32 * Math.log10(Math.max(1, sp.max / 0.05));    // större arter blir större
  const s = { liten: .8, normal: 1, stor: 1.15, gigantisk: 1.3, kolossal: 1.42, astronomisk: 1.55, galaktisk: 1.7 }[f.storlek] || 1;
  return Math.min(230, b * s);
}
function byggSim() {
  const W = tank.clientWidth || 600, H = tank.clientHeight || 320;
  const finns = new Map(sim.map(s => [s.f.uid, s]));
  const nya = [];
  for (const f of lista()) {
    let s = finns.get(f.uid);
    if (!s) {
      const el = document.createElement('div');
      const w = bredd(f), sp = SPEL().SP[f.sp], eget = !f.boss && SPEL().lookStil(f.look);      // en annan världs utseenden är mönster, så de behöver lagren från fiskbild
      el.className = `akv-fisk ${f.boss && f.bossNiva > 1 ? 'akv-boss' : 'look-' + SPEL().lookKlass(f.look)}`;
      el.style.width = w + 'px';
      el.innerHTML = `<div class="akv-kropp"><div class="akv-skugga"${eget ? ` style="--img:url('${SPEL().fiskFil(f)}')"` : ''}><img src="${SPEL().fiskFil(f)}" alt="" draggable="false">${eget ? '<i class="fv-ov"></i><i class="fv-ov2"></i>' : ''}</div></div><span class="akv-namn">${SPEL().esc(SPEL().fiskNamn(f))}</span>`;
      el.addEventListener('click', () => { el.classList.add('visa'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('visa'), 2200); });
      simLager.appendChild(el);
      s = { f, el, kropp: el.firstChild, w, h: w / (sp.ar || 2.5), x: Math.random() * (W - w), y: 20 + Math.random() * (H * .6), vx: 0, vy: 0, dir: 1, fas: Math.random() * 6 };
      nyttMal(s, W, H);
    }
    finns.delete(f.uid); nya.push(s);
  }
  for (const s of finns.values()) s.el.remove();
  sim = nya;
}
function nyttMal(s, W, H) {
  s.mx = Math.random() * Math.max(10, W - s.w);
  s.my = 16 + Math.random() * Math.max(10, H * .66 - s.h);
  s.fart = 22 + Math.random() * 28;              // px per sekund, lugnt
  s.vila = Math.random() < .3 ? 1 + Math.random() * 2 : 0;
}
// Fiskarna simmar bara när tanken syns på skärmen, och måtten läses bara när de ändras (att läsa dem varje bild är dyrt).
let senast = 0, synlig = false, simmar = false, tankW = 600, tankH = 320;
new IntersectionObserver(l => {
  synlig = l[l.length - 1].isIntersecting; if (synlig && !simmar) { simmar = true; requestAnimationFrame(simma); }
  if (synlig) { tankW = tank.clientWidth; tankH = tank.clientHeight; }
  tank.classList.toggle('vilar', !synlig);
}).observe(tank);
addEventListener('resize', () => { if (synlig) { tankW = tank.clientWidth; tankH = tank.clientHeight; } });
function simma(t) {
  simmar = synlig; if (!synlig) return;
  requestAnimationFrame(simma);
  const dt = Math.min(.05, (t - senast) / 1000 || 0); senast = t;
  if (!sim.length) return;
  const W = tankW, H = tankH;
  for (const s of sim) {
    s.fas += dt * 3;
    if (s.vila > 0) { s.vila -= dt; }
    else {
      const dx = s.mx - s.x, dy = s.my - s.y, d = Math.hypot(dx, dy);
      if (d < 8) nyttMal(s, W, H);
      else { s.x += dx / d * s.fart * dt; s.y += dy / d * s.fart * dt * .6; if (Math.abs(dx) > 4) s.dir = dx > 0 ? 1 : -1; }
    }
    const gung = Math.sin(s.fas) * 3;
    s.el.style.transform = `translate(${s.x}px,${s.y + gung}px)`;
    s.kropp.style.transform = `scaleX(${s.dir}) rotate(${Math.sin(s.fas * .7) * 2}deg)`;
  }
}

// ---------- pengar över tid ----------
function mynt(belopp) {
  if (!vy.classList.contains('aktiv') || !sim.length) return;
  const s = sim[(Math.random() * sim.length) | 0];
  const d = document.createElement('div');
  d.className = 'akv-plus'; d.textContent = '+' + belopp + ' kr';
  d.style.left = (s.x + s.w / 2) + 'px'; d.style.top = s.y + 'px';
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
  b.classList.toggle('monster-guld', hela >= 1);
  b.firstElementChild.textContent = hela < 1 ? 'Samlar pengar …' : `Hämta ${hela.toLocaleString('sv-SE')} kr`;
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
  raknaTid();
  if (++sparT % 10 === 0) SPEL().spara();
  if (sim.length !== lista().length) rita();   // t.ex. efter "Nollställ allt"
}, 1000);

document.getElementById('flikar').addEventListener('click', e => {
  const b = e.target.closest('button'); if (b && b.dataset.v === 'akvarium') requestAnimationFrame(rita);
});
addEventListener('resize', () => { const W = tank.clientWidth, H = tank.clientHeight; sim.forEach(s => { s.x = Math.min(s.x, W - s.w); s.y = Math.min(s.y, H * .66); nyttMal(s, W, H); }); });

// bubblorna (bara utseende). Växterna, stenarna och sanden är bilder, ritade med akvarium/rita_tank.py
(() => {
  let h = '';
  for (let i = 0; i < 14; i++) h += `<i class="akv-bubbla" style="left:${4 + Math.random() * 92}%;--b:${5 + Math.random() * 9}px;--t:${4 + Math.random() * 5}s;animation-delay:${-Math.random() * 9}s"></i>`;
  $('#akvDekor').innerHTML = h;
})();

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
new MutationObserver(() => { const over = !!lager.querySelector('.skym'); listor.forEach(l => l.classList.toggle('vilar', over)); }).observe(lager, { childList: true });

window.Akvarium = { rita, slumpad, dyrast, ta, antal: () => lista().length, PLATSER, RANTA };
rita();
})();
