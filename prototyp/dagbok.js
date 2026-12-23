// ================= DAGBOKEN: ALLT SOM HAR HÄNT =================
// Skriver ner allt som händer medan man spelar (fångster, hajar, köp, sålda fiskar, akvariet, områden, tider), så att Melvin kan se exakt
// vad som har hänt i sin dashboard. gavor.js och online.js skickar det till servern (server/src/dagbok.js). Inget av det syns i spelet.
// En rad: [tid i ms, sort, uppgifter, pengar efteråt, fiskar i hinken, fiskar i akvariet, båtens x, båtens y, världen (saknas i Norden)].
//   * Raderna ligger i localStorage tills servern har svarat att de har kommit fram, för sig och inte i det sparade spelet.
//     Utan nät väntar de, högst MAX stycken. Kommer samma rad två gånger behåller servern bara en.
//   * En fisk skrivs med sitt nummer (uid), så att man kan följa den från kroken till hinken, akvariet och hajen.
//   * skriv() får aldrig stoppa spelet: går något fel tappas bara raden.
// Texterna till dashboarden finns i dashboard/sida/ord.js (HAND). Ny sort: lägg den där också. Integritetspolicyn säger vad som skrivs ner.
(() => {
const NYCKEL = 'fiske-dagbok', MAX = 1500, PER_GANG = 120, TECKEN = 15000;      // servern tar emot högst 24 000 tecken åt gången
const TATAST = 12, OM_IGEN = 20;       // sekunder mellan sändningarna, och hur länge vi väntar på svar innan raderna skickas igen
const LAGER = 120, LAGER_EFTER = 400;  // så många fiskar ur hinken skrivs ner, och så många rader mellan gångerna
const SPEL = window.SPEL, S = () => SPEL.S;
const VARLDEN = window.VARLD && !window.VARLD.hemma ? [window.VARLD.id] : [];      // pengarna, hinken och platsen är från den världen
let ko = [], sist = 0;                 // raderna som inte har kommit fram, och tiden på den senaste
try { const m = JSON.parse(localStorage.getItem(NYCKEL)); if (m && Array.isArray(m.ko)) { ko = m.ko.filter(r => Array.isArray(r) && r[0] > 0); sist = +m.sist || 0; } } catch (e) {}
const forra = sist;

let sparas = 0, antal = 0, bratt = false;
function spara() { clearTimeout(sparas); sparas = 0; try { localStorage.setItem(NYCKEL, JSON.stringify({ sist, ko })); } catch (e) {} }      // fullt: det sparade spelet är viktigare
const fisk = f => [f.sp, f.storlek, f.look, f.orig, Math.round(f.kg * 1000) / 1000, Math.round(f.pris), f.uid, ...(f.boss ? f.bossNiva ? [f.boss, f.bossNiva] : [f.boss] : [])];
function skriv(sort, ...data) {
  if (window.SPARNING.pausad) return;      // spelet är öppet på en annan enhet: det som händer här räknas inte
  try {
    const s = S(), B = window.__bat, p = B && B.redo ? B.bat : s.batPlats || {}, nu = Date.now();
    sist = sist > nu + 6e4 ? nu : Math.max(nu, sist + 1);      // varje rad har en egen tid. Har klockan ställts tillbaka gäller den nya tiden
    ko.push([sist, sort, data, Math.round(s.pengar), s.hink.length, (s.akv || []).length, Math.round(p.x) || 0, Math.round(p.y) || 0, ...VARLDEN]);
    if (ko.length > MAX) { const bort = ko.splice(0, 100); ko.unshift([bort[99][0], 'lucka', [bort.reduce((n, r) => n + (r[1] === 'lucka' ? r[2][0] : 1), 0)], 0, 0, 0, 0, 0]); }
    sparas ||= setTimeout(spara, 1000); if (window.KONTO) window.KONTO.hant(sort);      // spelet på kontot ska också få veta det (konto.js)
    if (sort !== 'lager' && ++antal % LAGER_EFTER === 0) lager();
  } catch (e) { console.error(e); }
}
// hela hinken, akvariet och utrustningen, så att det går att räkna ut hur det såg ut vid vilken tid som helst
function lager() {
  const s = S(), u = window.utrustning, U = window.UPPLASNING, hink = [...s.hink].sort((a, b) => b.pris - a.pris), rest = hink.slice(LAGER);
  skriv('lager', { hink: hink.slice(0, LAGER).map(fisk), fler: [rest.length, Math.round(rest.reduce((a, f) => a + f.pris, 0))], akv: (s.akv || []).map(fisk), utr: [u.bat().id, u.spo().id, u.bete().id],
    omr: U ? U.lista.filter(o => U.upplast(o.id)).map(o => o.id) : [], kassa: Math.floor(s.akvKassa || 0), level: window.PROFIL ? window.PROFIL.level : 0 });
}
let level = 0;
function kollaLevel() { const l = window.PROFIL ? window.PROFIL.level : 0; if (level && l > level) skriv('level', level, l); level = l; }

// ---------------- till servern (gavor.js attSkicka) ----------------
let flyg = null, flygT = -1e9, vantar = OM_IGEN;      // flyg = tiderna på raderna som är på väg
const nyAnslutning = () => { flyg = null; flygT = -1e9; vantar = OM_IGEN; };      // det som var på väg kan ha försvunnit
function attSkicka(nog) {      // nog = det är dags, vi skickar ändå något annat
  const nu = performance.now() / 1000;
  if (!ko.length || (flyg ? nu - flygT < vantar : !nog && !bratt && ko.length < PER_GANG && nu - flygT < TATAST)) return null;
  if (flyg) vantar = Math.min(300, vantar * 2);        // inget svar: servern kanske är äldre än spelet
  const ut = []; let n = 0;
  for (const r of ko) { n += JSON.stringify(r).length + 1; if (ut.length && (n > TECKEN || ut.length >= PER_GANG)) break; ut.push(r); }
  flyg = new Set(ut.map(r => r[0])); flygT = nu; bratt = false;
  return JSON.stringify({ dagbok: ut });
}
// servern har sparat raderna till och med den med tiden t
function framme(t) {
  if (!flyg || [...flyg].at(-1) !== t) return;
  ko = ko.filter(r => !flyg.has(r[0])); flyg = null; vantar = OM_IGEN; sparas ||= setTimeout(spara, 1000);
}

window.Dagbok = {
  // ett annat spel tar över på den här enheten (konto.js): det som inte har skickats hör inte till den nya spelaren
  tom() { ko = []; flyg = null; spara(); },
  // väntar högst ms på att det som har hänt kommer fram till servern
  async hinn(ms) { for (const t = Date.now(); ko.length && Date.now() - t < ms && window.Online && window.Online.oppen;) { bratt = true; await new Promise(r => setTimeout(r, 100)); } },
  skriv, fisk, lager, attSkicka, nyAnslutning, framme, get ko() { return ko; }, get manga() { return !flyg && ko.length > PER_GANG; },
  // en fångst (app.js registrera). nya = vad som var nytt, fick = den kom från dashboarden och inte på kroken
  fangst(f, nya, fick) {
    if (fick === 'byte') { kollaLevel(); return; }      // byte.js skriver en egen rad med hela bytet
    const k = !fick && window.__bat && window.__bat.fiske.kast || {}, avrunda = x => Math.round((x || 0) * 10) / 10;
    skriv(fick ? 'fick' : 'fangst', fisk(f), k.plats || '', avrunda(k.vantade), avrunda(k.tryckte), nya.art ? 'art' : nya.kombo ? 'kombo' : '', window.DYGN ? Math.round(window.DYGN.tid * 100) / 100 : '', ...(f.regn || f.lycka ? [f.regn ? 1 : 0] : []), ...(f.lycka ? [Math.round(((f.regn || f.pris) / f.lycka - 1) * 100)] : [])); kollaLevel();      // 1 sist = fångad i regn
  },
  // något från dashboarden har kommit fram (gavor.js)
  gava({ id, ...g }) { skriv('gava', g); kollaLevel(); if (!['namn', 'flytta', 'omladdning', 'event', 'avsluta', 'haj', 'saga', 'nollstall', 'aterta', 'biljett'].includes(g.typ)) lager(); },
};

// ---------------- det som inte har en egen plats i de andra filerna ----------------
skriv('start', +(document.querySelector('meta[name=version]')?.content || '0').split(' ')[0] || 0, forra ? Math.max(0, Math.round((Date.now() - forra) / 1000)) : 0);
addEventListener('DOMContentLoaded', () => {
  lager(); kollaLevel();
  const L = window.LIVE; if (!L) return;
  let pagar = new Map(L.aktiva.map(e => [e.id, e])); const rad = e => [e.typ.id, e.procent, e.visa ? 1 : 0, e.typ.boss ? e.typ.boss.id : '', e.typ.niva || 0, ...(e.fran ? [1] : [])];      // fran = en boss lämnade det efter sig
  L.vidAndring(() => {
    const nya = new Map(L.aktiva.map(e => [e.id, e]));
    for (const [id, e] of nya) if (!pagar.has(id)) skriv('event', 1, ...rad(e));
    for (const [id, e] of pagar) if (!nya.has(id)) skriv('event', 0, ...rad(e));
    pagar = nya;
  });
});
let flik = 'bat', dold = 0, fel = 0;
document.getElementById('flikar').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.v !== flik) skriv('flik', flik = b.dataset.v); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { dold = Date.now(); skriv('borta'); bratt = true; spara(); } else if (dold) { skriv('tillbaka', Math.round((Date.now() - dold) / 1000)); dold = 0; }
});
addEventListener('pagehide', spara);
// fel i spelet, så att de går att hitta. Bara felets text och raden i koden
const felet = (text, fil, rad) => { if (text && !/ResizeObserver|Script error/.test(text) && ++fel <= 5) skriv('fel', String(text).slice(0, 150), fil ? String(fil).split('/').pop().split('?')[0] + ':' + (rad || 0) : ''); };
addEventListener('error', e => felet(e.message, e.filename, e.lineno));
addEventListener('unhandledrejection', e => felet(e.reason && e.reason.message || e.reason));
})();
