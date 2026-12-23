// ================= KUSTOMRÅDENA: vilka som finns just nu =================
// Områden längs stränderna där en viss sorts fisk är vanligare, se ../prototyp/kuster.js. Spelet räknar själv ut dem ur klockan, så servern
// skickar inget om dem. Här räknas samma sak ut för att visas i dashboarden (skotsel.js). kusttest.mjs kollar att de alltid är överens.
// Dem som Melvin har lagt ut från dashboarden (egna) skickar servern till spelen (index.js).
// Varje värld har sina egna stränder, och kan ha egna namn på sorterna (varldar.js). V är världen.
import { NORDEN, perVarld } from './varldar.js';

export const kustnamn = (sort, V = NORDEN) => typeof sort === 'string' && Object.hasOwn(V.SORTER, sort) ? V.SORTER[sort][0] : '';      // tomt = sorten finns inte

// slumpen, sorterna och tiderna är likadana som i ../prototyp/kuster.js
function slump(...tal) {
  let h = 0x9e3779b9; for (const n of tal) { h = Math.imul(h ^ (n | 0), 0x85ebca6b); h = Math.imul(h ^ h >>> 13, 0xc2b2ae35); h ^= h >>> 16; }
  h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); return ((h ^ h >>> 13) >>> 0) / 4294967296;
}
// världens kustområden: P = sträckornas punkter, PLATSER = så många som finns samtidigt i varje område, och sträckorna som hör till dem (egna)
const kust = perVarld(V => {
  const { PASS, LIV, FANGSTER, SAMTIDIGT } = V.TIDER, P = Object.fromEntries(Object.entries(V.STRACKOR).map(([o, l]) => [o, l.map(s => s.split(' ').map(q => q.split(',').map(n => n * 10)))]));
  const PLATSER = Object.keys(SAMTIDIGT).flatMap((o, i) => Array.from({ length: SAMTIDIGT[o] }, (_, n) => ({ o, nr: i * 10 + n + 1, egna: (P[o] || []).map((_, k) => k).filter(k => k % SAMTIDIGT[o] === n) }))).filter(p => p.egna.length);
  return { P, PASS, LIV, FANGSTER, PLATSER, SORTER: V.SORTER };
});
function valjSort(o, r, SORTER) {
  const v = Object.entries(SORTER).map(([id, [, vikt, ...hem]]) => [id, vikt * (hem.includes(o) ? 3 : 1)]); r *= v.reduce((s, x) => s + x[1], 0);
  for (const [id, n] of v) if ((r -= n) <= 0) return id; return v[0][0];
}
function omgang(p, omg, K) {
  const { FANGSTER } = K, { fran, till, str } = lage(p, omg, K), s = k => slump(p.nr, omg, k);
  return { id: p.nr + '-' + omg, sort: valjSort(p.o, s(3), K.SORTER), o: p.o, str, antal: FANGSTER[0] + Math.floor(s(5) * (FANGSTER[1] - FANGSTER[0] + 1)), fran, till };
}
function lage(p, omg, { PASS, LIV }) {          // bara var och när
  const s = k => slump(p.nr, omg, k), liv = LIV[0] + s(1) * (LIV[1] - LIV[0]), fran = (omg + slump(p.nr, 0, 9) + s(2) * (1 - liv / PASS)) * PASS, { egna } = p;
  return { o: p.o, str: egna[Math.floor(s(4) * egna.length)], fran: fran * 1000, till: (fran + liv) * 1000 };
}
// stränderna som har ett kustområde någon gång mellan a och b (ms), som 'sjö.nummer'. Där lägger sig inget guld (platser.js)
export function kustMellan(a, b, V = NORDEN) {
  const K = kust(V), { PLATSER, PASS } = K, ut = new Set(); for (const p of PLATSER) { const f = slump(p.nr, 0, 9); for (let o = Math.floor(a / 1000 / PASS - f); o <= Math.floor(b / 1000 / PASS - f); o++) { const l = lage(p, o, K); if (l.fran < b && l.till > a) ut.add(l.o + '.' + l.str); } } return ut;
}

// alla som finns på kartan vid tiden nu: { id, sort, o, str, antal, fran, till }. Ligger ett av Melvins egna på sträckan kommer inget annat där.
export function kusterNu(nu, egna = [], V = NORDEN) {
  const K = kust(V), { PLATSER, PASS } = K, mina = egna.filter(x => x.till > nu);
  return [...mina, ...PLATSER.map(p => omgang(p, Math.floor(nu / 1000 / PASS - slump(p.nr, 0, 9)), K)).filter(x => x.fran <= nu && x.till > nu && !mina.some(y => y.o === x.o && y.str === x.str))];
}
// mitten av en sträcka, en bit ut i vattnet
export const kustmitt = ({ o, str }, V = NORDEN) => kust(V).P[o][str][1];
// Sträckan som är närmast (x, y): { o, str }, eller null när världen inga har än
export function narmasteKust(x, y, V = NORDEN) {
  const { P } = kust(V); let bast = null, bastD = Infinity;
  for (const o in P) P[o].forEach((punkter, str) => { for (const q of punkter) { const d = Math.hypot(q[0] - x, q[1] - y); if (d < bastD) { bastD = d; bast = { o, str }; } } });
  return bast;
}
