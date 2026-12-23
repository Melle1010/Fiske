// ================= GULD- OCH DIAMANTPLATSER SOM ALLA DELAR =================
// Var guld- och diamantplatserna är räknas ut ur klockan. Därför ser alla samma, ingenting behöver sparas, och platserna ligger
// kvar även om servern startar om. De ligger längs stränderna, som kustområdena (Melvin 2026-12-22). Stränderna är indelade i zoner
// (platsdata.js), ungefär en skärm stora. I varje zon dyker det upp en guldplats per GULD.period och en diamantplats per DIAMANT.period, vid
// en slumpad tid och på en slumpad strand i zonen, men inte där det redan ligger en diamantplats eller ett kustområde (kuster.js).
// Hur många som är inne spelar ingen roll. Hur många fångster en plats räcker till räknar spelet för varje spelare
// (prototyp/platser.js), så ingen kan fiska upp en plats för någon annan. Perioderna, TAKT och antalet zoner är valda så att en spelare får
// fiska på guld och diamant lika ofta som när spelet gör egna platser utan server. Ändras något här: kör node platstest.mjs, som jämför dem.
// Varje värld har sina egna zoner och sin egen TAKT (varldar.js), och V är världen.
import { NORDEN, perVarld } from './varldar.js';
import { kustMellan } from './kuster.js';

export const GULD = { typ: 'guld', nr: 1, period: 1080, liv: [300, 420] };         // sekunder, delat med TAKT för området
export const DIAMANT = { typ: 'diamant', nr: 2, period: 3600, liv: [200, 300] };
const FANGSTER = [2, 7];          // så många fångster räcker en plats till, samma som i prototyp/platser.js (Melvin 2026-12-22)

const delar = (t, f) => t ? t.split('/').map(f) : [];
// zonernas stränder: { o (sjön), str (numret i GULDDATA), x, y (mitten), v (åt vilket håll stranden går), kust, nara (stränder som går in i den) }
const zoner = perVarld(V => { const ID = V.OMR; return V.ZONER.map((z, i) => z.split(' ').map(t => { const [str, x, y, v, kust, nara] = t.split(','); return { o: ID[V.OMRADE[i]], str: +str, x: +x, y: +y, v: +v, kust: delar(kust, k => { const [o, n] = k.split('.'); return ID[o] + '.' + n; }), nara: delar(nara, Number) }; })); });
const strander = perVarld(V => new Map(zoner(V).flat().map(q => [q.o + '.' + q.str, q])));
const krockar = (a, b) => a.o === b.o && (a.str === b.str || a.nara.includes(b.str)), strandVid = (o, str, V) => strander(V).get(o + '.' + str);
// slumptal 0..1 som alltid blir samma för samma zon, typ, omgång och ändamål (k)
function slump(zon, nr, omg, k) {
  let h = 0x9e3779b9 ^ Math.imul(zon + 1, 0x85ebca6b) ^ Math.imul(nr, 0xc2b2ae35) ^ Math.imul(omg, 0x27d4eb2f) ^ Math.imul(k + 1, 0x165667b1);
  for (let i = 0; i < 2; i++) { h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39); h ^= h >>> 15; }
  return (h >>> 0) / 4294967296;
}
const perioden = (T, zon, V) => T.period / (V.TAKT[V.OMRADE[zon]] || .8);
// omgång omg för en zon: { id, typ, o, str, x, y, v, antal, fran, till } (fran och till i ms). Provar några tider tills det finns en ledig
// strand. null = ingen guldplats den här gången, för att en diamantplats tar upp hela zonen
const minne = perVarld(() => new Map());      // samma omgång frågas efter många gånger, och i de stora världarna tar den en stund att räkna ut
function plats(T, zon, omg, V) {
  const M = minne(V), id = T.nr + '.' + zon + '.' + omg; if (M.has(id)) return M.get(id);
  if (M.size > 3000) M.clear(); const p = raknaPlats(T, zon, omg, V); M.set(id, p); return p;
}
function raknaPlats(T, zon, omg, V) {
  const s = k => slump(zon, T.nr, omg, k), period = perioden(T, zon, V), liv = T.liv[0] + s(0) * (T.liv[1] - T.liv[0]); let nod = null;
  for (let k = 0; k < 5; k++) {
    const fran = (omg + slump(zon, T.nr, 0, 9)) * period + s(k * 10 + 1) * (period - liv); let val = zoner(V)[zon];      // zonerna är inte i takt med varandra
    if (T === GULD) for (const d of runt(DIAMANT, zon, fran, fran + liv, V)) val = val.filter(q => !krockar(q, strandVid(d.o, d.str, V)));
    if (!val.length) continue;
    const kust = kustMellan(fran * 1000, (fran + liv) * 1000, V), utan = val.filter(q => !q.kust.some(k => kust.has(k))); if (utan.length) val = utan;
    const { o, str, x, y, v } = val[Math.floor(s(2) * val.length)], p = { id: T.typ[0] + zon + '-' + omg, typ: T.typ, o, str, x, y, v, antal: FANGSTER[0] + Math.floor(s(3) * (FANGSTER[1] - FANGSTER[0] + 1)), fran: fran * 1000, till: (fran + liv) * 1000 };
    if (utan.length) return p; nod = nod || p;
  }
  return nod;
}
// zonens platser av en typ som finns någon gång mellan a och b (sekunder)
function runt(T, zon, a, b, V) {
  const f = slump(zon, T.nr, 0, 9), period = perioden(T, zon, V), ut = [];
  for (let o = Math.floor(a / period - f); o <= Math.floor(b / period - f); o++) { const p = plats(T, zon, o, V); if (p && p.fran < b * 1000 && p.till > a * 1000) ut.push(p); }
  return ut;
}

// Alla platser som finns nu, och när nästa dyker upp. egna och egnaKuster = det som Melvin har lagt ut från dashboarden (skotsel.js). Där ligger inget annat
export function platserNu(nu, egna = [], egnaKuster = [], V = NORDEN) {
  const kust = new Set(egnaKuster.filter(k => k.till > nu).map(k => k.o + '.' + k.str));
  const finns = [], mina = egna.filter(p => p.fran <= nu && p.till > nu).map(p => p.o ? p : { ...p, ...narmasteStrand(p.x, p.y, [], [], V) }); let nasta = Infinity;      // utan o = utlagd innan platserna flyttade till stränderna
  for (let z = 0; z < V.ZONER.length; z++) for (const T of [GULD, DIAMANT]) {
    for (const p of runt(T, z, nu / 1000, nu / 1000 + 2 * T.period, V)) if (p.fran <= nu) finns.push(p); else nasta = Math.min(nasta, p.fran);
  }
  const ledig = q => !q.kust.some(k => kust.has(k)) && !mina.some(m => krockar(q, m)); return { finns: [...finns.filter(p => ledig(strandVid(p.o, p.str, V))), ...mina], nasta };
}

// kustområdenas stränder som platserna ligger på, som 'sjö.nummer'. Där syns inget kustområde (prototyp/kuster.js)
export const tackta = (platser, V = NORDEN) => new Set(platser.flatMap(p => strandVid(p.o, p.str, V).kust));

// Stranden närmast (x, y) där Melvins egen plats får rum: { o, str, x, y, v }. Helst inte där det redan ligger någon av platserna i upptagna eller
// ett av kustområdena i kuster. null = världen har inga stränder än
export function narmasteStrand(x, y, upptagna = [], kuster = [], V = NORDEN) {
  const langt = q => Math.hypot(q.x - x, q.y - y), alla = zoner(V).flat().sort((a, b) => langt(a) - langt(b));
  const q = alla.find(q => !upptagna.some(p => krockar(q, p)) && !kuster.some(k => q.kust.includes(k.o + '.' + k.str))) || alla.find(q => !upptagna.some(p => p.o === q.o && p.str === q.str)) || alla[0];
  return q ? { o: q.o, str: q.str, x: q.x, y: q.y, v: q.v } : null;
}
