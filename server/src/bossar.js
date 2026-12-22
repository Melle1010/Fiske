// ================= BOSSEN: var den är just nu =================
// En boss kommer av sig själv var tredje timme, se ../prototyp/boss.js. Spelet räknar ut allt om den själv ur klockan, så servern skickar
// inget. Här räknas samma sak ut så att bottarna hittar dit (bottar.js) och för att visas i dashboarden (skotsel.js). bosstest.mjs kollar att
// spelet och servern alltid är överens. Bossar som Melvin har lagt in i dashboarden är vanliga liveevent med sorten boss.
import { BOSSAR, AUTO, STALLEN } from './bossdata.js';

const HEM = 'hemsjon', VAR = AUTO.var * 36e5;
const S = Object.fromEntries(Object.entries(STALLEN).map(([omr, rad]) => [omr, rad.split(' ').map(q => {
  const [xy, noder = ''] = q.split(':'), [x, y] = xy.split(',').map(n => n * 100); return { x, y, noder: noder ? noder.split('/').map(Number) : [] };
})]));
const OMRADEN = Object.keys(STALLEN);              // samma ordning som bitarna i oppnaVid (bottar.js)

// bossen som kommer av sig själv i passet som t ligger i, eller null när ingen är framme (auto i boss.js)
export function auto(t) {
  const pass = Math.floor(t / VAR), start = pass * VAR, slut = start + AUTO.timmar * 36e5; if (t >= slut) return null;
  const b = BOSSAR[pass % BOSSAR.length], omrade = b.omraden[Math.floor(pass / BOSSAR.length) % b.omraden.length];
  return { boss: b.id, omrade, start, slut, fro: b.id + new Date(start).toISOString() };
}
// bossarna som är framme nu, i samma ordning som i spelet: de som är inlagda i dashboarden (event) går före den automatiska
export function bossarna(nu, event = []) {
  const lagda = event.filter(e => e.typ === 'boss' && e.start <= nu && (e.slut === null || e.slut > nu)).map(e => ({ boss: e.boss, omrade: e.omrade || BOSSAR.find(b => b.id === e.boss).omraden[0], start: e.start, slut: e.slut ?? Infinity, fro: e.id }));
  return [...lagda, auto(nu)].filter(Boolean);
}
// den automatiska bossen som är framme nu och de närmaste som kommer, sammanlagt antal stycken
export const kommande = (nu, antal) => Array.from({ length: antal + 1 }, (_, i) => auto(i ? (Math.floor(nu / VAR) + i) * VAR : nu)).filter(Boolean).slice(0, antal).map(({ fro, ...b }) => b);
// Bossen där den ligger för den som har öppnat områdena i ok (bitar): { id, x, y, noder, slut }. Är bossens område låst ligger den i Hemsjön.
// noder = bottarnas fiskeställen som det går att åka rakt från (platsFor i boss.js)
export function platsFor(b, ok) {
  const omr = ok >> OMRADEN.indexOf(b.omrade) & 1 ? b.omrade : HEM;
  let h = 2166136261; for (const c of b.fro) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16;
  return { id: 'boss' + b.fro + omr, slut: b.slut, ...S[omr][(h >>> 0) % S[omr].length] };
}
