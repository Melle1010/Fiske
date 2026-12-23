// ================= SPARAT SPEL =================
// Läser och skriver spelarens sparade spel så att uppdateringar aldrig förstör det.
// REGLER när spelet ändras (test/sparfiler.js kontrollerar dem innan spelet läggs ut):
//   * Byt aldrig namn på NYCKEL och ta aldrig bort eller byt namn på ett id (arter, varianter, spön, beten, båtar, områden).
//   * Nya fält i S måste klara att de saknas i gamla sparade spel.
// Melvin kan låta en spelare börja om från noll i sin dashboard (borjaOm). Då läggs det gamla spelet undan i FORE, så att det går att ta tillbaka.
// Går det sparade spelet inte att läsa används säkerhetskopian från förra starten. Det trasiga sparas undan, inget raderas.
(() => {
const NYCKEL = 'fiske-prototyp-v1', KOPIA = NYCKEL + '-kopia', TRASIG = NYCKEL + '-trasig', FORE = NYCKEL + '-fore';
const MED = ['fiske-platser', 'fiske-kuster', 'fiske-boss'];      // det spelaren har fiskat upp på kartan ligger för sig, men hör till spelet: det börjar också om
const arObjekt = x => !!x && typeof x === 'object' && !Array.isArray(x);
const tal = (x, std) => typeof x === 'number' && isFinite(x) ? x : std;

function tolka(text) {
  try { const s = JSON.parse(text); return arObjekt(s) ? s : null; } catch (e) { return null; }
}
// Fyller i det som saknas i ett gammalt sparat spel. kand(f) = spelet känner till fiskens art och varianter.
// Fiskar som spelet inte känner till läggs undan i S.undanlagda och kommer tillbaka om de finns igen.
function reparera(s, kand) {
  s.pengar = Math.max(0, tal(s.pengar, 0));
  for (const k of ['idx', 'kombo']) if (!arObjekt(s[k])) s[k] = {};
  for (const id of Object.keys(s.idx)) {
    const e = s.idx[id];
    if (!arObjekt(e)) { delete s.idx[id]; continue; }
    for (const k of ['antal', 'tyngst', 'bast']) e[k] = tal(e[k], 0);
    for (const k of ['storlek', 'look', 'orig']) if (!arObjekt(e[k])) e[k] = {};
  }
  // sagofiskarna (saga.js): de fångade, och den man slogs mot när spelet stängdes
  if (s.saga !== undefined) {
    if (!arObjekt(s.saga)) s.saga = {};
    for (const [id, e] of Object.entries(s.saga)) if (arObjekt(e)) for (const k of ['antal', 'tyngst', 'bast', 'forst']) e[k] = tal(e[k], 0); else delete s.saga[id];
  }
  if (s.sagaNu !== undefined && !(arObjekt(s.sagaNu) && typeof s.sagaNu.id === 'string')) delete s.sagaNu;
  const undan = [], in_ = lista => (Array.isArray(lista) ? lista : []).filter(f => {
    if (!arObjekt(f)) return false;
    f.storlek = f.storlek || 'normal'; f.look = f.look || 'vanlig'; f.orig = f.orig || 'vanlig';
    f.pris = tal(f.pris, 1); f.kg = tal(f.kg, 0);
    if (kand(f)) return true;
    undan.push(f); return false;
  });
  s.hink = in_(s.hink).concat(in_(s.undanlagda));
  if (s.akv !== undefined) s.akv = in_(s.akv);
  if (undan.length) s.undanlagda = undan; else delete s.undanlagda;
  // varje fisk behöver ett eget nummer
  const alla = [...s.hink, ...(s.akv || []), ...undan], tagna = new Set();
  let nasta = alla.reduce((m, f) => Math.max(m, tal(f.uid, 0) + 1), Math.max(1, tal(s.uid, 1)));
  for (const f of alla) { if (typeof f.uid !== 'number' || tagna.has(f.uid)) f.uid = nasta++; tagna.add(f.uid); }
  s.uid = nasta;
  if (s.akvKassa !== undefined) s.akvKassa = Math.max(0, tal(s.akvKassa, 0));
  if (s.totKg !== undefined) s.totKg = tal(s.totKg, 0);
  if (s.otur !== undefined) s.otur = Math.max(0, tal(s.otur, 0));   // sallsynt.js
  for (const k of ['bytesTid', 'bytesVila']) if (s[k] !== undefined) s[k] = Math.max(0, tal(s[k], 0));   // när det senaste bytet med fiskhandlaren gjordes, och hur länge han vilar (bytesregler.js)
  if (s.handlare !== undefined) {      // fiskhandlarens nivå (bytesregler.js)
    const h = s.handlare, hel = x => Math.max(0, Math.min(4, Math.floor(tal(x, 0))));
    if (arObjekt(h)) s.handlare = { poang: Math.max(0, tal(h.poang, 0)), niva: hel(h.niva), sedd: Math.min(hel(h.sedd), hel(h.niva)) }; else delete s.handlare;
  }
  if (s.pokaler !== undefined && !arObjekt(s.pokaler)) delete s.pokaler;   // samlingar.js räknar ut dem igen från indexet
  for (const k of ['batstil', 'batUpp', 'batMott']) if (s[k] !== undefined && !arObjekt(s[k])) delete s[k];   // båtens utseende (batstil.js): då ser båten ut som vanligt
  // båtens plats (bat.js): saknas eller är trasig den börjar båten i Hemsjön
  if (s.batPlats !== undefined) {
    const p = s.batPlats;
    if (arObjekt(p) && isFinite(tal(p.x, NaN)) && isFinite(tal(p.y, NaN))) p.h = tal(p.h, 0); else delete s.batPlats;
  }
  // profilen (profil.js): det som saknas eller är trasigt får ett nytt värde där
  if (s.profil !== undefined) {
    const p = s.profil;
    if (arObjekt(p)) {
      if (typeof p.namn !== 'string' || !p.namn.trim()) delete p.namn;
      if (!(tal(p.tid, -1) >= 0)) delete p.tid;
      if (!(tal(p.start, 0) > 0)) delete p.start;
    } else delete s.profil;
  }
  return s;
}

let skrivet = null, last = false;   // skrivet = texten som det här fönstret senast läste eller skrev
function ladda(start, kand) {
  let text = null, s = null;
  try {
    text = localStorage.getItem(NYCKEL);
    s = text && tolka(text);
    if (s) { try { localStorage.setItem(KOPIA, text); } catch (e) {} }   // så som det såg ut före den här versionen
    else {
      if (text) { try { localStorage.setItem(TRASIG, text); } catch (e) {} }
      s = tolka(localStorage.getItem(KOPIA));
    }
  } catch (e) {}
  skrivet = text;
  return reparera(Object.assign(start, s || {}), kand);
}
function spara(S) {
  if (last) return;
  const text = JSON.stringify(S);
  try { localStorage.setItem(NYCKEL, text); skrivet = text; }
  catch (e) {   // fullt: spelet är viktigare än kopian
    try { localStorage.removeItem(KOPIA); localStorage.setItem(NYCKEL, text); skrivet = text; } catch (e2) {}
  }
}
// Har spelet spelats i ett annat fönster (t.ex. både appen och webbläsaren) sedan det här senast sparade?
// Ladda då om, annars skulle det här fönstret skriva över det nyare spelet med sitt gamla.
function kollaAnnatFonster() {
  if (last) return true;
  let text = null; try { text = localStorage.getItem(NYCKEL); } catch (e) {}
  if (text === null || text === skrivet) return false;
  last = true; location.reload(); return true;
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden) kollaAnnatFonster(); });

// Sparar och laddar om spelet till en ny version (uppdatering.js). Har ett annat fönster spelat vidare är det dess sparade spel som gäller.
function laddaOm(S) { if (kollaAnnatFonster()) return; spara(S); location.reload(); }

// ---------------- börja om från noll (dashboarden, gavor.js) ----------------
// Byter det sparade spelet mot ett annat och laddar om. Det som var läggs undan i FORE. false = det gick inte, och då är inget ändrat.
function byt(S, delar) {
  if (kollaAnnatFonster()) return false;
  let forra = null;
  try {
    forra = localStorage.getItem(FORE); const nu = { [NYCKEL]: JSON.stringify(S) }; for (const k of MED) nu[k] = localStorage.getItem(k);
    localStorage.removeItem(KOPIA);      // ger plats. Den skrivs igen när spelet startar
    localStorage.setItem(FORE, JSON.stringify({ t: Date.now(), level: window.PROFIL ? window.PROFIL.level : 0, delar: nu })); localStorage.setItem(NYCKEL, delar[NYCKEL]);
  } catch (e) { try { if (forra === null) localStorage.removeItem(FORE); else localStorage.setItem(FORE, forra); } catch (e2) {} return false; }
  for (const k of MED) try { if (typeof delar[k] === 'string') localStorage.setItem(k, delar[k]); else localStorage.removeItem(k); } catch (e) {}
  last = true; location.reload(); return true;
}
const undanlagt = () => { try { const f = tolka(localStorage.getItem(FORE)); return f && arObjekt(f.delar) && tolka(f.delar[NYCKEL]) ? f : null; } catch (e) { return null; } };
// Allt börjar om. Bara spelarens nummer, gåvorna som redan har kommit fram (S.fatt) och namnet om det ska vara kvar följer med.
const borjaOm = (S, medNamn) => byt(S, { [NYCKEL]: JSON.stringify({ fatt: S.fatt, profil: { id: S.profil.id, ...(medNamn && { namn: S.profil.namn }) } }) });
// Spelet som las undan kommer tillbaka, och det som var nu läggs undan i stället. true också när det inte finns något att ta tillbaka.
function taTillbaka(S) {
  const f = undanlagt(); if (!f) return true;
  const s = tolka(f.delar[NYCKEL]); s.fatt = [...new Set([...(Array.isArray(s.fatt) ? s.fatt : []), ...S.fatt])].slice(-200);
  return byt(S, { ...f.delar, [NYCKEL]: JSON.stringify(s) });
}

window.SPARNING = { NYCKEL, KOPIA, TRASIG, ladda, spara, reparera, tolka, laddaOm, FORE, borjaOm, taTillbaka, undanlagt, get last() { return last; } };
})();
