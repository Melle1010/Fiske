// ================= FISKEPLATSER: vanligt vatten, guldplatser och diamantplatser =================
// Överallt är det vanligt vatten (grön Kasta-knapp). Här och där längs stränderna dyker det upp en GULDPLATS (gyllene vatten) och mycket
// sällan en DIAMANTPLATS (ljusblått, slipat vatten). De följer stranden som kustområdena (kuster.js). Kastar man i dem blir Kasta-knappen
// guldig eller diamantig och fångsten bättre. En plats räcker till 2–7 fångster (slumpat), sedan försvinner den. Man ser hur många som är
// kvar: få = liten och blek, många = stor och färgstark. Den drar ihop sig mot båten för varje fångst.
// Platser som ingen fiskar på försvinner också efter en stund, och nya dyker upp.
//
// Alla spelare ser samma platser: servern (server/src/platser.js) bestämmer var de är på hela kartan, och online.js ger dem hit
// med Platser.delade(). Fångsterna räknas för varje spelare för sig, så en plats som någon annan har fiskat upp finns kvar för dig.
// Hörs inget från servern gör spelet egna platser nära båten i stället, lika många och utan att det märks.
// Sträckorna de kan ligga på står i kustdata.js (GULDDATA). Formen och utseendet kommer från kuster.js och kustfarg.js, här är bara reglerna.
// vid() lägger ihop kustområdena med guld och diamant.
// Under liveeventet Guldrush finns det dessutom guld- och diamantplatser i alla sjöar på en gång (guldrush() nedan).
// bat.js anropar Platser.uppdatera(dt, båt) varje bild och Platser.fangat(plats) vid fångst.
(() => {
const NIVAER = {
  vanlig:  { niva: 'vanlig',  namn: 'Vanlig plats',  tur: 1,  storlek: 1,   napp: 1 },
  // 15 % bättre än från början (Melvin 2026-12-22) och 10 % till (2026-12-23): turen var 3 och 10, storleken 1,6 och 2,6 och nappet 1,4 och 2
  guld:    { niva: 'guld',    namn: 'Guldplats',     tur: 3.8, storlek: 2.02, napp: 1.77 },
  diamant: { niva: 'diamant', namn: 'Diamantplats',  tur: 12.65, storlek: 3.29, napp: 2.53 },
};
const TYPER = {
  // max samtidigt, väntan innan en ny egen plats dyker upp (s), hur länge den ligger kvar om ingen fiskar där (s), vila (s, se fangat()).
  // Hälften så ofta som från början, sedan 10 % mer sällan, 15 % till (Melvin 2026-12-22) och 33 % till (2026-12-23). Servern har sina egna tider i server/src/platser.js, och node server/platstest.mjs
  // visar att det blir lika ofta med och utan server.
  guld:    { max: 1, vanta: [700, 1400], liv: [300, 480], vila: [270, 600] },
  diamant: { max: 1, vanta: [3100, 5690], liv: [200, 300], vila: [1500, 3000] },
};
const FANGSTER = [2, 7];    // så många fångster räcker en plats till (Melvin 2026-12-22, servern har samma i server/src/platser.js)
const NARA = [900, 8000];   // egna platser dyker upp så här långt från båten, på en av de närmaste stränderna (de flesta syns direkt på skärmen)
const BORT = 9000;          // egna platser långt bort från båten försvinner (så att det alltid finns några i närheten)
const slump = (a, b) => a + Math.random() * (b - a);
// { id, typ, sort (= typ), o, str, S (sträckan), x, y (mitten), kvar, t, borta, syns (antalet som syns, glider mot kvar) }, och för utseendet samma
// som ett kustområde: syn (0–1 när den växer fram), c (mitten längs stranden), del (hur stor del av sträckan), bred, mangd (0–1), fro
const ringar = [];
const nasta = { guld: slump(10, 40), diamant: slump(...TYPER.diamant.vanta) };
let id = 1;
const TYST = 300e3;         // servern berättar om nya platser oftare än så här (ms). Annars är den borta och spelet gör egna.
let delat = false, hordes = 0;
// Det spelaren har fiskat på de delade platserna. Ligger för sig, inte i det sparade spelet, så att en uppfiskad plats inte kommer
// tillbaka när spelet startas om. tagna: id -> [fångster kvar, när platsen är slut]. vila: typ -> tid, se fangat().
const NYCKEL = window.VARLD ? window.VARLD.nyckel('fiske-platser') : 'fiske-platser';
const minne = { tagna: {}, vila: {} };
try { const m = JSON.parse(localStorage.getItem(NYCKEL)); for (const k of ['tagna', 'vila']) if (m && m[k] && typeof m[k] === 'object') minne[k] = m[k]; } catch (e) {}

const mangd = n => Math.max(0, Math.min(1, (n - 1) / (FANGSTER[1] - 1)));         // 0 = en kvar, 1 = sju eller fler
const storlek = n => .34 + .66 * mangd(n);                                        // så stor del av sträckan
const last = o => window.Kuster.last(o);                                          // i en låst sjö finns inga platser för spelaren
const mitt = S => window.Kuster.punkt(S, S.mitt, 280);
function lagg(typ, o, str, x) {
  const K = window.Kuster, S = K.stracka(o, str, true), [px, py] = mitt(S); let fro = 7; for (const c of String(x.id)) fro = (fro * 31 + c.charCodeAt(0)) % 6283;
  const q = { typ, sort: typ, o, str, S, x: px, y: py, c: S.mitt, fro: fro / 1000, t: 0, syn: 0, borta: false, ...x }; q.syns = kvar(q, Date.now()); q.del = storlek(q.syns); if (q.mot != null) q.c = K.mitten(q, q.mot, q.del);
  ringar.push(q); return q;
}
// en egen plats på en ledig strand i närheten
let alla = null;
function skapa(typ, B) {
  const K = window.Kuster, D = window.GULDDATA; if (!K || !D) return false;
  alla = alla || Object.keys(D).flatMap(o => D[o].map((_, str) => { const S = K.stracka(o, str, true), [x, y] = mitt(S); return { o, str, S, x, y }; }));
  const langt = q => Math.hypot(q.x - B.bat.x, q.y - B.bat.y), val = alla.filter(q => { const l = langt(q); return l > NARA[0] && l < NARA[1] && !last(q.o) && ![...ringar, ...K.nu].some(r => K.krockar(q.S, r.S)); }).sort((a, b) => langt(a) - langt(b)).slice(0, 4);
  if (!val.length) return false;
  const q = val[Math.floor(Math.random() * val.length)]; lagg(typ, q.o, q.str, { id: id++, kvar: Math.floor(slump(FANGSTER[0], FANGSTER[1] + 1)), liv: slump(...TYPER[typ].liv) }); return true;
}
// Platserna från servern: [id, typ, x, y, antal, sekunder kvar, sjö, sträcka]. allt = det här är alla som finns, annars bara de nya.
function delade(lista, allt) {
  const nu = Date.now(), finns = new Set();
  delat = true; hordes = nu;
  for (const [id, typ, , , antal, kvar, o, str] of lista) {
    if (!TYPER[typ] || !window.GULDDATA[o] || !window.GULDDATA[o][str]) continue;      // en ny sorts plats som den här versionen inte känner till
    finns.add(id);
    const q = ringar.find(r => r.id === id), slut = nu + kvar * 1000, tagen = minne.tagna[id];
    if (q) q.slut = slut;
    else if (ringar.some(r => r.rush && !r.borta && window.Kuster.krockar(r.S, window.Kuster.stracka(o, str, true)))) continue;      // där ligger redan en från en guldrush
    else if (!tagen || tagen[0] > 0) lagg(typ, o, str, { id, kvar: tagen ? tagen[0] : antal, borjad: !!tagen, delad: true, slut, mot: tagen && Number.isFinite(tagen[2]) ? tagen[2] : undefined });
  }
  if (allt) for (const q of ringar) if (q.delad && !q.rush && !finns.has(q.id)) q.slut = 0;
}
// ---------------- liveeventet Guldrush ----------------
// Ungefär var tredje strand i varje sjö blir en guldplats, och en och annan en diamantplats, så länge eventet varar. Stränderna lottas av eventets
// id, så att alla spelare ser samma utan servern. De räcker till alla sina fångster (ingen vila), och på ett långt event läggs nya ut var tjugonde minut.
const RUSH = { andel: .34, minst: 3, diamant: .12, byt: 20 * 60e3 };
let rush = '';
function guldrush(nu, B) {
  const L = window.LIVE, K = window.Kuster, D = window.GULDDATA, S = window.SCHEMA; if (!L || !K || !D || !S) return;
  const e = L.aktiva.find(e => e.typ.ger === 'guldrush'), omg = e ? Math.floor((nu - e.start) / RUSH.byt) : 0, nyckel = e ? e.id + 'o' + omg : ''; if (nyckel === rush) return;
  rush = nyckel; for (const q of ringar) if (q.rush) q.slut = 0;
  if (!e) return;
  for (const o of Object.keys(D)) {
    const r = S.slumpare(nyckel + o); let kvar = Math.max(RUSH.minst, Math.round(D[o].length * RUSH.andel));
    for (const str of S.blanda(D[o].map((_, i) => i), r)) {
      const typ = r() < RUSH.diamant ? 'diamant' : 'guld', antal = FANGSTER[0] + Math.floor(r() * (FANGSTER[1] - FANGSTER[0] + 1)), id = `r${nyckel}-${o}-${str}`, tagen = minne.tagna[id], St = K.stracka(o, str, true);
      if (!kvar) break; if (ringar.some(q => (q.slut !== 0 || K.innanfor(q, B.bat.x, B.bat.y) > 0) && K.krockar(q.S, St)) || K.nu.some(q => K.krockar(q.S, St))) continue; kvar--;      // slut 0 = på väg bort, men aldrig medan båten ligger där
      if (!tagen || tagen[0] > 0) lagg(typ, o, str, { id, rush: true, delad: true, kvar: tagen ? tagen[0] : antal, borjad: !!tagen, slut: Math.min(e.slut, e.start + (omg + 1) * RUSH.byt), mot: tagen && Number.isFinite(tagen[2]) ? tagen[2] : undefined });
    }
  }
}
function uppdatera(dt, B) {
  if (!B || !B.redo) return;
  const nu = Date.now(); guldrush(nu, B);
  if (delat && nu - hordes > TYST) { delat = false; for (const typ in nasta) nasta[typ] = slump(...TYPER[typ].vanta); }
  if (!delat) for (const typ of Object.keys(TYPER)) {
    const n = ringar.filter(q => q.typ === typ && !q.borta && Math.hypot(q.x - B.bat.x, q.y - B.bat.y) < BORT).length;
    if (n < TYPER[typ].max && (nasta[typ] -= dt) <= 0) nasta[typ] = skapa(typ, B) ? slump(...TYPER[typ].vanta) : 3;   // trångt här: försöker snart igen
  }
  const K = window.Kuster, fiskar = B.fiske && B.fiske.plats && B.fiske.fas !== 'ror' && B.fiske.fas !== 'sitter' ? B.fiske.plats.ring : null;
  for (let i = ringar.length - 1; i >= 0; i--) {
    const q = ringar[i], n = kvar(q, nu), inne = K.innanfor(q, B.bat.x, B.bat.y) > 0; q.t += dt;
    if (!q.borta && q.id !== fiskar && (q.kvar <= 0 || !inne && (q.delad ? nu > q.slut : q.t > q.liv || Math.hypot(q.x - B.bat.x, q.y - B.bat.y) > BORT))) q.borta = true;      // aldrig medan båten ligger där
    q.syn = Math.max(0, Math.min(1, q.syn + dt / (q.borta ? -1.6 : 2.4))); if (q.borta && !q.syn) { ringar.splice(i, 1); continue; }
    // platsen drar ihop sig när det tar slut, mot båten så att den alltid ligger kvar i den
    const f = 1 - Math.exp(-dt * 1.6), stor = storlek(n); q.syns += (n - q.syns) * Math.min(1, dt * 2); q.del += (stor - q.del) * f; q.c += (K.mitten(q, q.mot ?? q.c, stor) - q.c) * f; q.mangd = mangd(q.syns); q.bred = K.BRED * (.68 + .32 * q.mangd);
  }
}
const grumligt = () => !!window.LIVE && window.LIVE.har('grumligt');      // liveevent: guld- och diamantplatserna är borta
const synliga = () => grumligt() ? [] : ringar.filter(q => !last(q.o));   // de som spelaren ser. Ritas av kuster.js
// platsen där båten ligger. Ligger den i ett kustområde (kuster.js) gäller det också (fältet kust). På guld och diamant har Kasta-knappen
// ändå guld- eller diamantplatsens utseende
function vid(x, y) {
  const p = ring(x, y), k = !Platser.tvinga && window.Kuster ? window.Kuster.vid(x, y) : null;
  return k ? { ...p, kust: k.kust, ...(p.niva === 'vanlig' && { niva: k.niva, namn: k.namn }) } : p;
}
// den bästa platsen båten ligger på, annars vanligt vatten
function ring(x, y) {
  if (Platser.tvinga) return NIVAER[Platser.tvinga] || NIVAER.vanlig;
  let bast = null;
  for (const q of synliga()) if (!q.borta && q.kvar > 0 && (!bast || q.typ === 'diamant') && window.Kuster.innanfor(q, x, y) > 0) bast = q;
  return bast ? Object.assign({ ring: bast.id }, NIVAER[bast.typ]) : NIVAER.vanlig;
}
// har spelaren nyss fiskat upp en likadan plats? (en tid längre fram än möjligt = klockan på telefonen har ändrats)
const vilar = (typ, nu) => minne.vila[typ] > nu && minne.vila[typ] <= nu + TYPER[typ].vila[1] * 1000;
const egen = q => q.rush || String(q.id)[0] === 'm';          // från en guldrush, eller utlagd av Melvin från dashboarden: räcker alltid till alla sina fångster
// så många fångster platsen räcker till för spelaren just nu (en enda om man vilar, se fangat)
const kvar = (q, nu) => q.delad && !q.borjad && !egen(q) && vilar(q.typ, nu) ? 1 : q.kvar;
// en fisk fångades på platsen: räkna ned, och när den är slut tonar den bort.
// De delade platserna finns på hela kartan, så den som åker runt hittar fler än förr. För att guld och diamant ska vara lika sällsynt
// ändå räcker en plats till en enda fångst om man nyss har fiskat upp en likadan (vila).
function fangat(plats) {
  const q = plats && ringar.find(r => r.id === plats.ring);
  if (!q || q.borta || q.kvar <= 0) return;
  const nu = Date.now(), slut = (q.kvar = kvar(q, nu) - 1) <= 0, b = window.__bat && window.__bat.bat; q.borjad = true;
  if (slut && window.Dagbok) window.Dagbok.skriv('platsslut', q.typ);
  if (b) q.mot = Math.round(window.Kuster.narmast(q.S, b.x, b.y)[0]);
  if (!q.delad) return;
  if (slut && !egen(q) && !vilar(q.typ, nu)) minne.vila[q.typ] = nu + slump(...TYPER[q.typ].vila) * 1000;
  for (const i of Object.keys(minne.tagna)) if (!(minne.tagna[i][1] > nu - 60e3)) delete minne.tagna[i];
  minne.tagna[q.id] = [q.kvar, q.slut, q.mot];
  try { localStorage.setItem(NYCKEL, JSON.stringify(minne)); } catch (e) {}
}
// i webbläsarens konsol: Platser.prova('diamant', 7) lägger en plats på den närmaste stranden
function prova(typ, antal = FANGSTER[1]) {
  const { x, y } = window.__bat.bat, K = window.Kuster, D = window.GULDDATA, [, o, str] = Object.keys(D).filter(o => !last(o)).flatMap(o => D[o].map((_, i) => { const p = mitt(K.stracka(o, i, true)); return [Math.hypot(p[0] - x, p[1] - y), o, i]; })).sort((a, b) => a[0] - b[0])[0];
  for (let i = ringar.length - 1; i >= 0; i--) if (K.krockar(ringar[i].S, K.stracka(o, str, true))) ringar.splice(i, 1);
  return lagg(typ, o, str, { id: 'prov' + Date.now(), kvar: antal, liv: 1e9 });
}
const Platser = { vid, uppdatera, fangat, delade, synliga, prova, NIVAER, ringar, tvinga: '', get delat() { return delat; } };
window.Platser = Platser;
})();
