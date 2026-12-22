// ================= GULD- OCH DIAMANTPLATSER SOM ALLA DELAR =================
// Var guld- och diamantplatserna är räknas ut ur klockan. Därför ser alla samma, ingenting behöver sparas, och platserna ligger
// kvar även om servern startar om. Vattnet är indelat i zoner (platsdata.js), ungefär en skärm stora. I varje zon dyker det upp en
// guldplats per GULD.period och en diamantplats per DIAMANT.period, vid en slumpad tid och på ett slumpat ställe i zonen.
// Hur många som är inne spelar ingen roll. Hur många fångster en plats räcker till räknar spelet för varje spelare
// (prototyp/platser.js), så ingen kan fiska upp en plats för någon annan. Perioderna, TAKT och antalet zoner är valda så att en spelare får
// fiska på guld och diamant lika ofta som när spelet gör egna platser utan server. Ändras något här: kör node platstest.mjs, som jämför dem.
import { ZONER, OMRADE, VATTEN } from './platsdata.js';

export const GULD = { typ: 'guld', nr: 1, period: 1080, liv: [300, 420] };         // sekunder, delat med TAKT för området
export const DIAMANT = { typ: 'diamant', nr: 2, period: 3600, liv: [200, 300] };
// Så många gånger oftare platserna dyker upp i varje område, så att man stöter på guld och diamant ungefär lika ofta var man än fiskar
// (Melvin 2026-12-22), och 15 % mer sällan sedan kustområdena kom. Trånga vatten med få öppna ställen, som Skärgården, behöver mer.
// Samma ordning som OMR i verktyg/karta.mjs.
//            Hemsjön, Skogstj., Storsjön, Myrtj., Långsjön, Fjällsjön, Skärgården, Havet
const TAKT = [.74, .67, .62, .68, .77, .67, 1, .7];
const FANGSTER = [2, 7];          // så många fångster räcker en plats till, samma som i prototyp/platser.js (Melvin 2026-12-22)
const ISAR = 900;                 // en guldplats hamnar minst så här långt från zonens diamantplats, om det finns rum

const Z = ZONER.map(z => z.split(' ').map(t => t.split(',').map(n => n * 50)));
// slumptal 0..1 som alltid blir samma för samma zon, typ, omgång och ändamål (k)
function slump(zon, nr, omg, k) {
  let h = 0x9e3779b9 ^ Math.imul(zon + 1, 0x85ebca6b) ^ Math.imul(nr, 0xc2b2ae35) ^ Math.imul(omg, 0x27d4eb2f) ^ Math.imul(k + 1, 0x165667b1);
  for (let i = 0; i < 2; i++) { h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39); h ^= h >>> 15; }
  return (h >>> 0) / 4294967296;
}
const perioden = (T, zon) => T.period / TAKT[OMRADE[zon]];
// omgång omg för en zon: { id, typ, x, y, antal, fran, till } (fran och till i ms)
function plats(T, zon, omg) {
  const s = k => slump(zon, T.nr, omg, k), period = perioden(T, zon), liv = T.liv[0] + s(0) * (T.liv[1] - T.liv[0]);
  const fran = (omg + slump(zon, T.nr, 0, 9)) * period + s(1) * (period - liv);   // zonerna är inte i takt med varandra
  let val = Z[zon];
  if (T === GULD) {
    for (const d of runt(DIAMANT, zon, fran, fran + liv)) {
      const langt = val.filter(q => Math.hypot(q[0] - d.x, q[1] - d.y) >= ISAR); if (langt.length) val = langt;
    }
  }
  const [x, y] = val[Math.floor(s(2) * val.length)];
  return { id: T.typ[0] + zon + '-' + omg, typ: T.typ, x, y, antal: FANGSTER[0] + Math.floor(s(3) * (FANGSTER[1] - FANGSTER[0] + 1)), fran: fran * 1000, till: (fran + liv) * 1000 };
}
// zonens platser av en typ som finns någon gång mellan a och b (sekunder)
function runt(T, zon, a, b) {
  const f = slump(zon, T.nr, 0, 9), period = perioden(T, zon), ut = [];
  for (let o = Math.floor(a / period - f); o <= Math.floor(b / period - f); o++) { const p = plats(T, zon, o); if (p.fran < b * 1000 && p.till > a * 1000) ut.push(p); }
  return ut;
}

// alla platser som finns nu, och när nästa dyker upp. egna = de som Melvin har lagt ut från dashboarden (skotsel.js)
export function platserNu(nu, egna = []) {
  const finns = []; let nasta = Infinity;
  for (let z = 0; z < Z.length; z++) for (const T of [GULD, DIAMANT]) {
    for (const p of runt(T, z, nu / 1000, nu / 1000 + 2 * T.period)) if (p.fran <= nu) finns.push(p); else nasta = Math.min(nasta, p.fran);
  }
  return { finns: [...finns, ...egna.filter(p => p.fran <= nu && p.till > nu)], nasta };
}

// Det öppna vatten som är närmast (x, y), så att Melvins egna platser aldrig hamnar på land eller i en å
export function narmasteVatten(x, y) {
  // ett ställe ur zonerna om det finns ett alldeles intill, för dit hittar bottarna (platsvagar.js)
  const langt = q => Math.hypot(q[0] - x, q[1] - y), q = Z.flat().reduce((a, b) => langt(b) < langt(a) ? b : a); if (langt(q) < 400) return [...q];
  let i = 0, v = 0, bast = null, bastD = Infinity;
  for (const n of VATTEN.langder.split(' ')) {
    const slut = i + parseInt(n, 36);
    if (v) for (; i < slut; i++) { const px = i % VATTEN.bredd * 100, py = Math.floor(i / VATTEN.bredd) * 100, d = (px - x) ** 2 + (py - y) ** 2; if (d < bastD) { bastD = d; bast = [px, py]; } }
    i = slut; v ^= 1;
  }
  return bast;
}
