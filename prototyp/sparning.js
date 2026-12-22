// ================= SPARAT SPEL =================
// Läser och skriver spelarens sparade spel så att uppdateringar aldrig förstör det.
// REGLER när spelet ändras (test/sparfiler.js kontrollerar dem innan spelet läggs ut):
//   * Byt aldrig namn på NYCKEL och ta aldrig bort eller byt namn på ett id (arter, varianter, spön, beten, båtar, områden).
//   * Nya fält i S måste klara att de saknas i gamla sparade spel.
// Går det sparade spelet inte att läsa används säkerhetskopian från förra starten. Det trasiga sparas undan, inget raderas.
//
// Världarna (varld.js): EGET är det som är eget för varje värld. I webbläsaren ligger Nordens överst, precis som innan det fanns fler världar, och
// de andras i varldar: { amazonas: { pengar, idx, ... } }. varld = den man är i. När spelet läses in byter de plats, så att den värld man är i alltid
// ligger överst i S, och Norden i S.varldar.norden medan man är borta. Då behöver ingen annan fil veta om det. En äldre version av spelet ser bara Norden.
(() => {
const NYCKEL = 'fiske-prototyp-v1', KOPIA = NYCKEL + '-kopia', TRASIG = NYCKEL + '-trasig';
const EGET = ['pengar', 'hink', 'undanlagda', 'idx', 'kombo', 'uid', 'totKg', 'akv', 'akvKassa', 'akvTid', 'akvTjanat', 'utr', 'spo', 'bete', 'omraden', 'pokaler', 'batPlats', 'saga', 'sagaNu', 'nasta', 'nastaHaj', 'tagna', 'torka', 'twist'];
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

// ---------- världarna ----------
const varldAv = s => typeof s.varld === 'string' && s.varld || 'norden';
// det sparade spelet -> S: världen id överst och de andra i varldar
function lyftFram(s, id) {
  if (!arObjekt(s.varldar)) { if (id === 'norden') { delete s.varld; delete s.varldar; return s; } s.varldar = {}; }
  for (const k in s.varldar) if (!arObjekt(s.varldar[k])) delete s.varldar[k];
  if (id === 'norden') { delete s.varld; return s; }
  const norden = {}, egen = s.varldar[id] || {};
  for (const k of EGET) if (k in s) { norden[k] = s[k]; delete s[k]; }
  delete s.varldar[id]; s.varldar.norden = norden; s.varld = id;
  return Object.assign(s, egen);
}
// S -> texten som sparas: Norden överst igen. Världarna man inte är i ändras aldrig, så deras text görs bara en gång (det sparas vid varje fångst)
const farskt = new WeakMap(), textAv = x => { let t = farskt.get(x); if (t === undefined) farskt.set(x, t = JSON.stringify(x)); return t; };
const rad = par => '{' + par.filter(([, t]) => t !== undefined).map(([k, t]) => JSON.stringify(k) + ':' + t).join(',') + '}';
function packa(S) {
  const id = varldAv(S), andra = arObjekt(S.varldar) ? S.varldar : {}, delat = [], eget = [];
  if (!Object.keys(andra).length && id === 'norden') return JSON.stringify(S);
  for (const k in S) if (k !== 'varldar') (id !== 'norden' && EGET.includes(k) ? eget : delat).push([k, JSON.stringify(S[k])]);
  const resten = Object.entries(andra).filter(([k]) => k !== 'norden' && k !== id).map(([k, x]) => [k, textAv(x)]);
  if (id === 'norden') return rad([...delat, ['varldar', rad(resten)]]);
  const norden = Object.entries(andra.norden || {}).map(([k, x]) => [k, x && typeof x === 'object' ? textAv(x) : JSON.stringify(x)]);
  return rad([...norden, ...delat, ['varldar', rad([...resten, [id, rad(eget)]])]]);
}
// Byter värld. info = det som indexet och leveln behöver veta om världen man lämnar (resa.js). Laddar inte om sidan, det gör den som anropar.
function bytVarld(S, id, info) {
  const fran = varldAv(S); if (last || id === fran) return false;
  S.varldsinfo = { ...(arObjekt(S.varldsinfo) ? S.varldsinfo : {}), [fran]: info };
  const s = tolka(packa(S)); s.varld = id; if (id === 'norden') delete s.varld;
  try { const text = JSON.stringify(s); localStorage.setItem(NYCKEL, text); last = true; return true; } catch (e) { return false; }      // last: inget i den här sidan får skriva över det nu
}

let skrivet = null, last = false;   // skrivet = texten som det här fönstret senast läste eller skrev
let inlast = null;                 // det inlästa spelet, så att det bara tolkas en gång
function las() {
  if (inlast) return inlast;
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
  return inlast = { s: s || {} };
}
const varldNu = () => varldAv(las().s);      // varld.js frågar innan spelet har startat
function ladda(start, kand) {
  const { s } = las(), id = typeof window !== 'undefined' && window.VARLD ? window.VARLD.id : 'norden'; inlast = null;
  return reparera(Object.assign(start, lyftFram(s, id)), kand);
}
function spara(S) {
  if (last) return;
  const text = packa(S);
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

window.SPARNING = { NYCKEL, KOPIA, TRASIG, EGET, ladda, spara, reparera, tolka, laddaOm, varldNu, lyftFram, packa, bytVarld };
})();
