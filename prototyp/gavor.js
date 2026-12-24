// ================= TILL OCH FRÅN DASHBOARDEN =================
// Berättar för servern hur långt spelaren har kommit, så att Melvin kan se det i sin dashboard, och tar emot det han ger:
// pengar, utrustning, områden, fiskar, liveevent, ett nytt namn eller en flyttad båt. online.js sköter anslutningen.
//   * Han kan också ta bort pengar, utrustning, områden och fiskar (ta). Det som togs ligger kvar i S.tagna, så att han kan lämna tillbaka exakt det (lamna).
//     Indexet, leveln och startutrustningen går aldrig att ta bort.
//   * Han kan också låta spelaren börja om från noll (nollstall) och ta tillbaka det gamla spelet (aterta), se borjaOm i sparning.js.
//   * Inga rutor och ingen text i spelet (Melvin). Gåvan bara finns där, när man varken fiskar eller har ett kort öppet.
//   * Allt sparas i samma stund som gåvans nummer (S.fatt), så samma gåva kan aldrig komma två gånger.
// Spelaren känns igen på ett slumpat nummer, S.profil.id. Det sägs i integritetspolicyn vad som skickas: ändra den om mer skickas.
(() => {
const SPEL = window.SPEL, S = () => SPEL.S, VARLDEN = window.VARLD ? window.VARLD.id : 'norden';
const TATAST = 8, GLEST = 120;       // sekunder mellan rapporterna när något har ändrats, och när bara tiden har gått
const p0 = S().profil;
if (!/^[a-z0-9]{20}$/.test(p0.id || '')) { p0.id = Array.from(crypto.getRandomValues(new Uint8Array(20)), x => (x % 36).toString(36)).join(''); SPEL.spara(); }

// ---------------- rapporten ----------------
const KAN = 19;                      // vilka gåvor den här versionen förstår (NYARE i server/src/register.js). Servern väntar med de andra.
const undan = window.SPARNING.undanlagt(), fore = undan ? [undan.t, undan.level] : null;      // spelet som las undan när spelaren började om från noll. Byts bara när spelet laddas om
const fangster = [];                 // de senaste sedan spelet startade
const kort = f => [f.sp, f.storlek, f.look, f.orig, Math.round(f.kg * 1000) / 1000, Math.round(f.pris)];
const levande = lista => (Array.isArray(lista) ? lista : []).filter(e => e && Date.parse(e.start) + e.timmar * 36e5 > Date.now());
function rapport() {
  const s = S(), p = s.profil, u = window.utrustning, U = window.UPPLASNING, akv = s.akv || [];
  return {
    id: p.id, namn: p.namn, level: window.PROFIL.level, xp: window.PROFIL.xp, start: p.start, pengar: Math.round(s.pengar),
    spo: u.spo().id, bete: u.bete().id, bat: u.bat().id, omr: U ? U.lista.filter(o => U.upplast(o.id)).map(o => o.id) : [],
    kg: Math.round(s.totKg || 0), kombo: Object.keys(s.kombo).length, tjanat: Math.round(s.akvTjanat || 0), hinkN: s.hink.length, hinkV: Math.round(s.hink.reduce((a, f) => a + f.pris, 0)),
    hink: [...s.hink].sort((a, b) => b.pris - a.pris).slice(0, 40).map(kort), akv: akv.map(kort),
    idx: Object.entries(s.idx).map(([id, e]) => [id, e.antal, Math.round(e.tyngst * 1000) / 1000, Math.round(e.bast), e.forst || 0]),
    saga: Object.entries(s.saga || {}).map(([id, e]) => [id, e.antal, Math.round(e.tyngst), Math.round(e.bast), e.forst || 0]), sagaNasta: window.Saga.kommande(),
    nya: fangster, event: levande(s.egnaEvent), haj: s.nastaHaj || '', stil: window.BATSTIL ? window.BATSTIL.kod : '', batupp: Object.keys(s.batUpp || {}), kan: KAN, fore, handlare: s.handlare ? [s.handlare.niva, Math.floor(s.handlare.poang), s.handlare.sedd] : [0, 0, 0], version: window.Uppdatering ? window.Uppdatering.egen : null,
  };
}
let sagt = '', sagtT = -1e9, fatt = [];
// det som ska skickas till servern just nu. forst = anslutningen är ny, samlat = servern sover mellan rapporterna (online.js)
function attSkicka(forst, samlat) {
  if (samlat) return samla(forst, samlat);
  const ut = [], nu = performance.now() / 1000, D = window.Dagbok, hant = D && (forst ? D.nyAnslutning() : D.attSkicka());      // det som har hänt skickas först när servern vet vem det är
  if (fatt.length) { ut.push(JSON.stringify({ fatt })); fatt = []; }
  if (hant) ut.push(hant);
  if (!forst && nu - sagtT < TATAST) return ut;
  const r = rapport(), text = JSON.stringify(r);
  if (!forst && text === sagt && nu - sagtT < GLEST) return ut;
  sagt = text; sagtT = nu;
  ut.push(JSON.stringify({ jag: { ...r, tid: Math.round(S().profil.tid), kassa: Math.floor(S().akvKassa || 0) } }));
  return ut;
}

// Allt i ett meddelande varannan minut, i stället för flera och var åttonde sekund: varje gång vaknar servern och skriver i registret. Inget går förlorat, för
// det som har hänt ligger kvar i dagboken tills servern har svarat. Oftare bara när det behövs: en gåva har kommit fram (Melvin ser det då direkt), Melvin
// tittar i dashboarden (ofta), spelet stängs eller läggs undan (sist), eller det finns så mycket att berätta att det inte får plats på en gång.
function samla(forst, { sist, ofta }) {
  const nu = performance.now() / 1000, D = window.Dagbok, sedan = nu - sagtT;
  if (!forst && !sist && !fatt.length && sedan < (ofta || (D && D.manga) ? TATAST : GLEST)) return [];
  if (forst && D) D.nyAnslutning(); const hant = D && D.attSkicka(true);
  const ut = { jag: { ...rapport(), tid: Math.round(S().profil.tid), kassa: Math.floor(S().akvKassa || 0) }, ...(fatt.length && { fatt }), ...(hant && JSON.parse(hant)) }; fatt = []; sagtT = nu;
  return [JSON.stringify(ut)];
}

// ---------------- gåvorna ----------------
// Hör gåvan till världen som spelaren är i? Servern skickar bara sådana, men spelaren kan just ha åkt, och en fisk eller sak med ett id från en annan värld finns
// inte här. Då får den vänta: den ligger kvar på servern, och kommer igen när spelaren är där.
const TECKEN = { nordamerika: 'na_', amazonas: 'am_', afrika: 'af_', korallhavet: 'ko_', urtiden: 'ur_' }, dess = id => (Object.entries(TECKEN).find(([, t]) => id.startsWith(t)) || ['norden'])[0];
function harhemma(g) {
  if (g.varld) return g.varld === VARLDEN; const U = window.UPPLASNING;
  if (g.typ === 'omrade' || g.vad === 'omrade') return !U || U.lista.some(o => o.id === g.omrade);
  const id = g.typ === 'batsak' ? null : g.sak || g.sp || (g.fisk && g.fisk[0]) || g.boss || (['slump', 'alla', 'ingen'].includes(g.saga) ? null : g.saga); return !id || dess(String(id)) === VARLDEN;
}
const heltal = (x, max) => Number.isFinite(x) ? Math.min(max, Math.floor(x)) : 0;
// ett eget liveevent. g.start = när det börjar (ms), saknas = nu. Kommer spelaren in senare är bara resten kvar.
function event(typ, g) {
  const nu = Date.now(), start = Number.isFinite(g.start) ? g.start : nu;
  const e = { id: g.id, typ, start: new Date(start).toISOString(), timmar: heltal(g.minuter, 525600) / 60, procent: heltal(g.procent, 10000), ...(g.boss && { boss: g.boss }), ...(g.niva && { niva: g.niva }), ...(g.omrade && { omrade: g.omrade }), ...(g.visa === false && { visa: false }) };
  if (window.LIVE.tolka({ event: [e] }).length) S().egnaEvent = [...levande(S().egnaEvent), e];
  window.LIVE.egna = S().egnaEvent;
}
// Tar bort något: { vad: 'pengar', antal? } | { vad: 'sak', sak } | { vad: 'omrade', omrade } | { vad: 'hink' | 'akv', fisk? }. Utan antal eller fisk = allt.
function ta(g) {
  const s = S(), t = { id: g.id };
  if (g.vad === 'pengar') { t.pengar = Math.min(s.pengar, g.antal === undefined ? Infinity : heltal(g.antal, 1e15)); s.pengar -= t.pengar; }
  else if (g.vad === 'sak') { if (window.utrustning.taBort(g.sak)) t.sak = g.sak; }
  else if (g.vad === 'omrade') t.omraden = window.UPPLASNING.lasIgen(g.omrade);
  else if (g.vad === 'hink' || g.vad === 'akv') {
    const L = s[g.vad] || [], i = g.fisk ? L.findIndex(f => kort(f).join() === String(g.fisk)) : -1;
    t[g.vad] = g.fisk ? L.filter((f, j) => j === i) : L; s[g.vad] = L.filter(f => !t[g.vad].includes(f));
  }
  s.tagna = [...(s.tagna || []), t].slice(-30); rita();
}
// lämnar tillbaka det som gåvan med numret av tog
function lamna(g) {
  const s = S(), t = (s.tagna || []).find(x => x.id === g.av); if (!t) return;
  s.tagna = s.tagna.filter(x => x !== t);
  if (t.pengar) s.pengar += t.pengar;
  if (t.sak && !window.utrustning.ager(t.sak)) { s.utr.ager.push(t.sak); window.utrustning.meddela(); }
  for (const o of t.omraden || []) window.UPPLASNING.ge(o);
  if (t.omraden && t.omraden.length) oppnat = Date.now();
  const plats = Math.max(0, window.Akvarium.PLATSER - (s.akv || []).length), akv = t.akv || [];      // fiskar som inte får plats i akvariet hamnar i hinken
  if (akv.length) s.akv = [...(s.akv || []), ...akv.slice(0, plats)];
  s.hink.unshift(...(t.hink || []), ...akv.slice(plats)); rita();
}
const rita = () => { SPEL.ritaPengar(); SPEL.ritaAllt(); window.Akvarium.rita(); window.utrustning.meddela(); };
// ger false om det får vänta en stund till
const GOR = {
  pengar: g => { const n = heltal(g.antal, 1e9); if (n > 0) SPEL.saljEffekt(document.getElementById('pengar'), n); },
  sak: g => {
    const typ = window.UTRUSTNING.typAv(g.sak), u = window.utrustning; if (!typ || u.ager(g.sak)) return;
    S().utr.ager.push(g.sak); u[typ](); u.meddela();                                     // den bästa man äger används alltid (utrustning.js)
  },
  omrade: g => { window.UPPLASNING.ge(g.omrade); oppnat = Date.now(); },
  fisk: g => { for (let i = 0; i < Math.max(1, heltal(g.antal, 50)); i++) SPEL.geFisk(g); },
  nasta: g => { S().nasta = [...(S().nasta || []), ...Array(Math.max(1, heltal(g.antal, 50))).fill({ sp: g.sp, storlek: g.storlek, look: g.look, orig: g.orig, ...(g.kg > 0 && g.pris > 0 && { kg: g.kg, pris: g.pris }) })].slice(-50); },      // blir nästa fångst på kroken (app.js rollCatch), med exakt vikt och värde om Melvin har skrivit det
  haj: g => { window.Haj.nasta = g.haj; },      // nästa kast blir en haj (haj.js). 'ingen' = ångra. Inget syns förrän den kommer.
  saga: g => window.Saga.bestam(g.saga, Math.max(1, heltal(g.antal, 20))),      // en sagofisk på nästa kast (saga.js). Kampen är som vanligt, och inget syns förrän den nappar.
  batsak: g => { if (window.BATSTIL) window.BATSTIL.lasUpp(g.sak); },      // något till båtens utseende (batstil.js), '*' = allt
  handlare: g => window.Bytesregler.satt(S(), heltal(g.till, 4)),                        // fiskhandlarens nivå i den här världen (bytesregler.js). Höjs den ser spelaren animationen vid nästa byte
  ta, lamna,
  // exakt en viss fisk, till exempel den som hajen tog. Är akvariet fullt hamnar den i hinken. Räknas inte som fångad.
  ater: g => { const s = S(), f = SPEL.likadanFisk(g.fisk, g.boss, g.niva); if (!f) return; if (g.till === 'akv' && (s.akv || []).length < window.Akvarium.PLATSER) s.akv = [...(s.akv || []), f]; else s.hink.unshift(f); rita(); },
  satt: g => { S().pengar = heltal(g.antal, 1e15); rita(); },                            // exakt så mycket pengar
  xp: g => { const p = S().profil, P = window.PROFIL, mer = g.level ? P.xpFor(heltal(g.level, 200)) - P.xp : heltal(g.antal, 1e8); if (mer > 0) p.bonusXp = (p.bonusXp || 0) + mer; rita(); },      // leveln kan bara gå upp
  nollstall: g => window.SPARNING.borjaOm(S(), g.namn !== false),                        // börjar om från noll, och spelet laddas om
  aterta: () => window.SPARNING.taTillbaka(S()),                                         // det gamla spelet kommer tillbaka
  rensa: () => { delete S().nasta; },                                                    // inga bestämda fångster längre
  event: g => event(g.event, g),
  avsluta: g => { S().egnaEvent = levande(S().egnaEvent).filter(e => g.event !== '*' && (e.id || e.typ + Date.parse(e.start)) !== g.event); window.LIVE.egna = S().egnaEvent; },
  tur: g => event('extratur', g),
  rea: g => event('batrea', g),
  flytta: g => Date.now() - oppnat < 6000 ? false : window.__bat && Number.isFinite(g.x) && Number.isFinite(g.y) ? window.__bat.flytta(g.x, g.y) : true,
  omladdning: () => { if (window.Uppdatering) window.Uppdatering.bedd(); },              // laddar om spelet vid nästa lugna läge (uppdatering.js)
  biljett: g => { const V = window.VARLD, v = V && V.hitta(g.till); if (v && v.biljett) { S().biljetter = { ...S().biljetter, [v.id]: (S().biljetter || {})[v.id] || Date.now() }; rita(); } },      // får åka dit med skeppet (resa.js)
  namn: g => { const n = window.PROFIL.stada(g.namn || ''); if (n) S().profil.namn = n; },
};
let ko = [], oppnat = 0;                 // oppnat: när ett område senast öppnades. Bommen ska hinna upp innan båten flyttas dit.
function taEmot(lista) {
  for (const g of lista) {
    if (!g || typeof g.id !== 'string' || ko.some(x => x.id === g.id)) continue;
    if ((S().fatt || []).includes(g.id)) fatt.push(g.id); else ko.push(g);
  }
}
const lugnt = () => { const B = window.__bat; return !document.hidden && !document.querySelector('.resa-tacke') && !window.Fiske.upptagen && !(window.BATSTIL && window.BATSTIL.oppen) && !document.querySelector('#lager .skym') && (!B || (!B.kortOppet && ['sitter', 'ror'].includes(B.fiske.fas))); };
setInterval(() => {
  if (!ko.length || window.SPARNING.last || !lugnt()) return;
  for (const g of [...ko]) {
    if (!harhemma(g)) { ko = ko.filter(x => x !== g); continue; }
    const s = S(), innan = s.fatt || [];
    s.fatt = [...innan, g.id].slice(-200);
    try { if (Object.hasOwn(GOR, g.typ) && GOR[g.typ](g) === false) { s.fatt = innan; if (window.SPARNING.last) return; continue; } } catch (e) { console.error(e); }
    if (window.Dagbok) window.Dagbok.gava(g);
    SPEL.spara(); ko = ko.filter(x => x !== g); fatt.push(g.id); sagtT = Math.min(sagtT, performance.now() / 1000 - TATAST + 1);
    if (window.SPARNING.last) return;      // spelet laddas om: resten kommer igen från servern
  }
}, 1000);

if (S().egnaEvent) window.LIVE.egna = S().egnaEvent = levande(S().egnaEvent);
window.Gavor = { attSkicka, taEmot, fangst: f => { fangster.push([...kort(f), f.t]); if (fangster.length > 20) fangster.shift(); } };
})();
