// ================= TILL OCH FRÅN DASHBOARDEN =================
// Berättar för servern hur långt spelaren har kommit, så att Melvin kan se det i sin dashboard, och tar emot det han ger:
// pengar, utrustning, områden, fiskar, liveevent, ett nytt namn eller en flyttad båt. online.js sköter anslutningen.
//   * Man kan bara få saker. Inget härifrån kan ta bort något ur det sparade spelet. Ett event kan ta slut tidigare, men det man har fått under tiden är kvar.
//   * Inga rutor och ingen text i spelet (Melvin). Gåvan bara finns där, när man varken fiskar eller har ett kort öppet.
//   * Allt sparas i samma stund som gåvans nummer (S.fatt), så samma gåva kan aldrig komma två gånger.
// Spelaren känns igen på ett slumpat nummer, S.profil.id. Det sägs i integritetspolicyn vad som skickas: ändra den om mer skickas.
(() => {
const SPEL = window.SPEL, S = () => SPEL.S;
const TATAST = 8, GLEST = 120;       // sekunder mellan rapporterna när något har ändrats, och när bara tiden har gått
const p0 = S().profil;
if (!/^[a-z0-9]{20}$/.test(p0.id || '')) { p0.id = Array.from(crypto.getRandomValues(new Uint8Array(20)), x => (x % 36).toString(36)).join(''); SPEL.spara(); }

// ---------------- rapporten ----------------
const KAN = 4;                       // vilka gåvor den här versionen förstår (NYARE i server/src/register.js). Servern väntar med de andra.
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
    nya: fangster, event: levande(s.egnaEvent), kan: KAN,
  };
}
let sagt = '', sagtT = -1e9, fatt = [];
// det som ska skickas till servern just nu. forst = anslutningen är ny
function attSkicka(forst) {
  const ut = [], nu = performance.now() / 1000;
  if (fatt.length) { ut.push(JSON.stringify({ fatt })); fatt = []; }
  if (!forst && nu - sagtT < TATAST) return ut;
  const r = rapport(), text = JSON.stringify(r);
  if (!forst && text === sagt && nu - sagtT < GLEST) return ut;
  sagt = text; sagtT = nu;
  ut.push(JSON.stringify({ jag: { ...r, tid: Math.round(S().profil.tid), kassa: Math.floor(S().akvKassa || 0) } }));
  return ut;
}

// ---------------- gåvorna ----------------
const heltal = (x, max) => Number.isFinite(x) ? Math.min(max, Math.floor(x)) : 0;
// ett eget liveevent. g.start = när det börjar (ms), saknas = nu. Kommer spelaren in senare är bara resten kvar.
function event(typ, g) {
  const nu = Date.now(), start = Number.isFinite(g.start) ? g.start : nu;
  const e = { id: g.id, typ, start: new Date(start).toISOString(), timmar: heltal(g.minuter, 525600) / 60, procent: heltal(g.procent, 10000), ...(g.boss && { boss: g.boss }), ...(g.omrade && { omrade: g.omrade }), ...(g.visa === false && { visa: false }) };
  if (window.LIVE.tolka({ event: [e] }).length) S().egnaEvent = [...levande(S().egnaEvent), e];
  window.LIVE.egna = S().egnaEvent;
}
// ger false om det får vänta en stund till
const GOR = {
  pengar: g => { const n = heltal(g.antal, 1e9); if (n > 0) SPEL.saljEffekt(document.getElementById('pengar'), n); },
  sak: g => {
    const typ = window.UTRUSTNING.typAv(g.sak), u = window.utrustning; if (!typ || u.ager(g.sak)) return;
    S().utr.ager.push(g.sak); u[typ](); u.meddela();                                     // den bästa man äger används alltid (utrustning.js)
  },
  omrade: g => { window.UPPLASNING.ge(g.omrade); oppnat = Date.now(); },
  fisk: g => { for (let i = 0; i < Math.max(1, heltal(g.antal, 50)); i++) SPEL.geFisk(g); },
  nasta: g => { S().nasta = [...(S().nasta || []), ...Array(Math.max(1, heltal(g.antal, 50))).fill({ sp: g.sp, storlek: g.storlek, look: g.look, orig: g.orig })].slice(-50); },      // blir nästa fångst på kroken (app.js rollCatch)
  event: g => event(g.event, g),
  avsluta: g => { S().egnaEvent = levande(S().egnaEvent).filter(e => g.event !== '*' && (e.id || e.typ + Date.parse(e.start)) !== g.event); window.LIVE.egna = S().egnaEvent; },
  tur: g => event('extratur', g),
  rea: g => event('batrea', g),
  flytta: g => Date.now() - oppnat < 6000 ? false : window.__bat && Number.isFinite(g.x) && Number.isFinite(g.y) ? window.__bat.flytta(g.x, g.y) : true,
  omladdning: () => { if (window.Uppdatering) window.Uppdatering.bedd(); },              // laddar om spelet vid nästa lugna läge (uppdatering.js)
  namn: g => { const n = window.PROFIL.stada(g.namn || ''); if (n) S().profil.namn = n; },
};
let ko = [], oppnat = 0;                 // oppnat: när ett område senast öppnades. Bommen ska hinna upp innan båten flyttas dit.
function taEmot(lista) {
  for (const g of lista) {
    if (!g || typeof g.id !== 'string' || ko.some(x => x.id === g.id)) continue;
    if ((S().fatt || []).includes(g.id)) fatt.push(g.id); else ko.push(g);
  }
}
const lugnt = () => { const B = window.__bat; return !document.hidden && !window.Fiske.upptagen && !document.querySelector('#lager .skym') && (!B || (!B.kortOppet && ['sitter', 'ror'].includes(B.fiske.fas))); };
setInterval(() => {
  if (!ko.length || !lugnt()) return;
  for (const g of [...ko]) {
    const s = S(), innan = s.fatt || [];
    s.fatt = [...innan, g.id].slice(-200);
    try { if (Object.hasOwn(GOR, g.typ) && GOR[g.typ](g) === false) { s.fatt = innan; continue; } } catch (e) { console.error(e); }
    SPEL.spara(); ko = ko.filter(x => x !== g); fatt.push(g.id); sagtT = Math.min(sagtT, performance.now() / 1000 - TATAST + 1);
  }
}, 1000);

if (S().egnaEvent) window.LIVE.egna = S().egnaEvent = levande(S().egnaEvent);
window.Gavor = { attSkicka, taEmot, fangst: f => { fangster.push([...kort(f), f.t]); if (fangster.length > 20) fangster.shift(); } };
})();
