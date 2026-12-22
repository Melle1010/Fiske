// ================= LIVEEVENT =================
// Tidsbegränsade event för alla spelare, t.ex. båtrea i 2 timmar eller 50 % mer tur i 2 timmar.
// Schemat ligger i live.json bredvid spelet. Starta ett event genom att lägga in en rad där och pusha till main:
//   { "typ": "batrea",   "start": "2026-12-27T18:00", "timmar": 2, "procent": 20 }
//   { "typ": "extratur", "start": "2026-12-28T18:00", "timmar": 2, "procent": 50 }
//   { "typ": "boss",     "start": "2026-12-29T18:00", "timmar": 2, "boss": "storgadda" }     (en extra boss, se boss.js)
// start är svensk tid (telefonens klocka). Öppna spel hämtar schemat var femte minut, så lägg in eventet lite i förväg.
// Nya sorters event läggs till i TYPER. Inget sparas i spelarens sparade spel.
(() => {
const TYPER = {
  batrea: {
    namn: 'Båtrea', klass: 'rea', rea: 'bat',              // rea = kategori i utrustning.js som blir billigare
    marke: p => `−${p} %`,
    text: p => `Alla båtar i butiken är ${p} % billigare.`, knapp: 'Till butiken', knappKlass: 'guld',
    bild: '<path d="M8 38 H72 L62 56 H20 Z" fill="#fff"/><path d="M24 38 V28 M56 38 V28" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M4 66 q9 -6 18 0 t18 0 t18 0 t18 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>',
  },
  extratur: {
    namn: 'Extra tur', klass: 'tur', tur: true,            // tur = högre chans till sällsynta fiskar och varianter
    marke: p => `+${p} %`,
    text: p => `Du har ${p} % mer tur. Då är det lättare att få sällsynta fiskar.`, knapp: 'Ut och fiska', knappKlass: 'gron',
    bild: '<path d="M41 42 Q44 60 54 70" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><g fill="#fff">' + [0, 90, 180, 270].map(v => `<path transform="rotate(${v} 40 38)" d="M40 37 C22 28 24 10 33 10 C37 10 40 13 40 16 C40 13 43 10 47 10 C56 10 58 28 40 37Z"/>`).join('') + '<circle cx="40" cy="37" r="4"/></g>',
  },
  boss: e => window.Boss ? window.Boss.typ(e) : null,      // en funktion när eventet beror på vad som står i raden: vilken boss och var
};
// gör om live.json till event som spelet förstår; rader med fel hoppas över (test/live.js varnar för dem innan spelet läggs ut)
function tolka(json) {
  return (json && Array.isArray(json.event) ? json.event : []).map(e => {
    const start = Date.parse(e.start), timmar = +e.timmar, procent = Math.round(+e.procent) || 0;
    let typ = Object.keys(TYPER).includes(e.typ) && TYPER[e.typ]; if (typeof typ === 'function') typ = typ(e);
    if (!typ || !start || !(timmar > 0) || !(procent > 0 || typ.utanProcent) || (typ.rea && procent > 90)) return null;
    return { id: e.typ + (e.boss || '') + start, typ, start, slut: start + timmar * 3600e3, procent };
  }).filter(Boolean);
}
let schema = [], egna = [], aktiva = [];     // egna = event som bara den här spelaren har fått (gavor.js)
const lyssnare = [];
const bast = kollar => aktiva.filter(e => kollar(e.typ)).reduce((m, e) => Math.max(m, e.procent), 0);   // flera samtidigt: det bästa gäller
// en rea visas bara om det finns något kvar att köpa, och en boss bara tills man har fångat den
const nyttigt = e => e.typ.nyttigt ? e.typ.nyttigt(e.id) : !e.typ.rea || !window.utrustning || window.utrustning.kvar(e.typ.rea);
function uppdatera(nu = Date.now()) {
  const auto = window.Boss ? tolka({ event: [window.Boss.auto(nu) || {}] }) : [];        // bossen som kommer av sig själv var tredje timme
  let nya = [...schema, ...egna, ...auto].filter(e => nu >= e.start && nu < e.slut && nyttigt(e)); const id = L => L.map(e => e.id + e.slut + e.procent).join();
  const boss = nya.find(e => e.typ.boss); nya = nya.filter(e => !e.typ.boss || e === boss);  // en boss i taget, och de som är inlagda går före
  const andrat = id(nya) !== id(aktiva);
  aktiva = nya;
  if (andrat) lyssnare.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
}
window.LIVE = {
  tolka, uppdatera, get aktiva() { return aktiva; }, set schema(json) { schema = tolka(json); uppdatera(); }, set egna(lista) { egna = tolka({ event: lista }); uppdatera(); },
  rea: kategori => bast(t => t.rea === kategori),          // procent billigare just nu (0 = ingen rea)
  tur: () => 1 + bast(t => t.tur) / 100,                   // turen gånger detta just nu (se rollCatch i app.js)
  vidAndring: fn => lyssnare.push(fn),                     // anropas när ett event börjar eller slutar
};
if (typeof document === 'undefined') return;

// ---------- visas i spelet: bara en liten rund ikon till vänster om pengarna i båtvyn, och ett kort med tiden och vad eventet
// innebär när man trycker. Eventen ska inte ta över (Melvin 2026-12-22): ingen list i flikarna och inget märke på flikikonerna.
// Vid en rea visar butiken lappar på underfliken och på sakerna (butik.js). ----------
const svg = e => `<svg viewBox="0 0 80 80" aria-hidden="true">${e.typ.bild}</svg>`;
const tid = ms => {
  const s = Math.max(1, Math.ceil(ms / 1000)); if (s < 60) return s + ' s';
  const m = Math.ceil(s / 60), h = Math.floor(m / 60);
  return (h ? h + ' tim' : '') + (h && m % 60 ? ' ' : '') + (m % 60 ? m % 60 + ' min' : '');
};
const ikoner = document.createElement('div'); ikoner.id = 'liveIkoner';   // sitter på pengabrickan, så att den följer med när beloppet blir längre
document.getElementById('pengar').append(ikoner);
let oppet = null;                                          // kortet som visas just nu: { el, id }

function ritaTid() {
  document.querySelectorAll('[data-live-slut]').forEach(el => { const t = tid(el.dataset.liveSlut - Date.now()); if (el.textContent !== t) el.textContent = t; });
}
function stang() { if (oppet) oppet.el.remove(); oppet = null; }
function rita() {
  ikoner.innerHTML = aktiva.map(e => `<button class="live-ikon live-${e.typ.klass}" data-live="${e.id}" aria-label="${e.typ.namn}${e.typ.marke ? ': ' + e.typ.marke(e.procent) : ''}">${svg(e)}</button>`).join('');
  document.body.classList.toggle('live-turtid', LIVE.tur() > 1);
  if (oppet && !aktiva.some(e => e.id === oppet.id)) stang();
  ritaTid();
}
function visa(e) {
  stang();
  const el = document.createElement('div'); el.className = 'skym';
  el.innerHTML = `<div class="blad live-blad live-${e.typ.klass}" role="dialog" aria-label="${e.typ.namn}">
    <button class="rund stang" aria-label="Stäng"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <div class="live-topp">${e.typ.topp || svg(e)}${e.typ.marke ? `<b>${e.typ.marke(e.procent)}</b>` : ''}</div>
    <h3>${e.typ.namn}!</h3>
    <p>${e.typ.text(e.procent)}</p>
    <div class="live-slut"><b><span data-live-slut="${e.slut}"></span> kvar</b></div>
    <button class="knapp ${e.typ.knappKlass}" data-a="ga"><span>${e.typ.knapp}</span></button></div>`;
  el.addEventListener('click', ev => {
    if (ev.target.closest('[data-a=ga]')) {
      if (e.typ.ga) { stang(); e.typ.ga(); return; }
      document.querySelector(`#flikar [data-v=${e.typ.rea ? 'butik' : 'bat'}]`).click();
      if (e.typ.rea) document.querySelector(`#butikFlikar [data-f=${e.typ.rea}]`).click();
    } else if (ev.target !== el && !ev.target.closest('.stang')) return;
    stang();
  });
  document.getElementById('lager').appendChild(el);
  oppet = { el, id: e.id };
  ritaTid();
}
ikoner.addEventListener('click', ev => {
  const b = ev.target.closest('[data-live]'), e = b && aktiva.find(x => x.id === b.dataset.live);
  if (e) visa(e);
});
LIVE.vidAndring(rita);

// schemat hämtas vid start, var femte minut och när man kommer tillbaka till spelet. Utan nät gäller det senast hämtade.
async function hamta() {
  try { const svar = await fetch('live.json', { cache: 'no-store' }); if (svar.ok) LIVE.schema = await svar.json(); } catch (e) {}
}
hamta(); setInterval(hamta, 5 * 60e3);
document.addEventListener('visibilitychange', () => { if (!document.hidden) hamta(); });
setInterval(() => { uppdatera(); ritaTid(); }, 1000);
})();
