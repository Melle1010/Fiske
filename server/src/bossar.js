// ================= BOSSEN: var den är just nu =================
// En boss kommer av sig själv var tredje timme, se ../prototyp/boss.js. Spelet räknar ut allt om den själv ur klockan, så servern skickar
// inget. Här räknas samma sak ut så att bottarna hittar dit (bottar.js) och för att visas i dashboarden (skotsel.js). bosstest.mjs kollar att
// spelet och servern alltid är överens. Bossar som Melvin har lagt in i dashboarden är vanliga liveevent med sorten boss.
// En sagofisk (../prototyp/saga.js) är ibland boss i tio minuter. Den har ingen nivå, här är niva 0.
import { BOSSAR, AUTO, STALLEN, SAGOR, SAGA } from './bossdata.js';

const HEM = 'hemsjon', VAR = AUTO.var * 36e5;
const S = Object.fromEntries(Object.entries(STALLEN).map(([omr, rad]) => [omr, rad.split(' ').map(q => {
  const [xy, noder = ''] = q.split(':'), [x, y] = xy.split(',').map(n => n * 100); return { x, y, noder: noder ? noder.split('/').map(Number) : [] };
})]));
const OMRADEN = Object.keys(STALLEN);              // samma ordning som bitarna i oppnaVid (bottar.js)

const hash = text => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^ (h >>> 16)) >>> 0; };
// nivå 1, 2 eller 3: nivå 3 en gång per dygn, de andra varannan gång (autoNiva i boss.js)
const autoNiva = pass => { const dag = Math.floor(pass / 8), i = pass % 8; return i === 3 + hash('niva' + dag) % 4 ? 3 : 1 + (i + dag) % 2; };
export const UTAN_NIVA = 2;                        // ett event som saknar nivå (lades in innan det fanns nivåer)
// bossen som kommer av sig själv i passet som t ligger i, eller null när ingen är framme (auto i boss.js)
export function auto(t) {
  const pass = Math.floor(t / VAR), start = pass * VAR, slut = start + AUTO.timmar * 36e5; if (t >= slut) return null;
  const b = BOSSAR[pass % BOSSAR.length], omrade = b.omraden[Math.floor(pass / BOSSAR.length) % b.omraden.length];
  return { boss: b.id, niva: autoNiva(pass), omrade, start, slut, fro: b.id + new Date(start).toISOString() };
}
// sagofisken som har kommit av sig själv, eller null (autoSaga i boss.js). Varje hel timme är chansen 1 %
export const arSaga = id => SAGOR.some(f => f.id === id);
export function autoSaga(t) {
  const pass = Math.floor(t / 36e5), start = pass * 36e5, slut = start + SAGA.minuter * 6e4; if (t >= slut || hash('saga' + pass) / 4294967296 >= SAGA.chans) return null;
  const boss = SAGOR[hash('sagafisk' + pass) % SAGOR.length].id;
  return { boss, niva: 0, omrade: OMRADEN[hash('sagaomrade' + pass) % OMRADEN.length], start, slut, fro: boss + new Date(start).toISOString() };
}
// området för en boss som är inlagd utan område: där den brukar vara, och en slumpad sjö för en sagofisk (slumpOmrade i boss.js)
const brukar = (boss, fro) => arSaga(boss) ? OMRADEN[hash(fro + 'sjo') % OMRADEN.length] : BOSSAR.find(b => b.id === boss).omraden[0];
// bossarna som är framme nu, i samma ordning som i spelet: en sagofisk går först, sedan de som är inlagda i dashboarden (event), sist den vanliga
export function bossarna(nu, event = []) {
  const lagda = event.filter(e => e.typ === 'boss' && e.start <= nu && (e.slut === null || e.slut > nu)).map(e => ({ boss: e.boss, niva: arSaga(e.boss) ? 0 : e.niva || UTAN_NIVA, omrade: e.omrade || brukar(e.boss, e.id), start: e.start, slut: e.slut ?? Infinity, fro: e.id }));
  return [...lagda, autoSaga(nu), auto(nu)].filter(Boolean).sort((a, b) => !a.niva === !b.niva ? 0 : a.niva ? 1 : -1);
}
// den automatiska bossen som är framme nu och de närmaste som kommer, sammanlagt antal stycken, och de närmaste sagofiskarna, alla i tidsordning
export function kommande(nu, antal, sagor = 2) {
  const S = []; for (let t = nu; S.length < sagor; t = (Math.floor(t / 36e5) + 1) * 36e5) { const s = autoSaga(t); if (s) S.push(s); }
  return [...vanliga(nu, antal), ...S].sort((a, b) => a.start - b.start).map(({ fro, ...b }) => b);
}
const vanliga = (nu, antal) => Array.from({ length: antal + 1 }, (_, i) => auto(i ? (Math.floor(nu / VAR) + i) * VAR : nu)).filter(Boolean).slice(0, antal);
// Bossen där den ligger för den som har öppnat områdena i ok (bitar): { id, x, y, noder, slut }. Är bossens område låst ligger den i Hemsjön.
// noder = bottarnas fiskeställen som det går att åka rakt från (platsFor i boss.js)
export function platsFor(b, ok) {
  const omr = ok >> OMRADEN.indexOf(b.omrade) & 1 ? b.omrade : HEM;
  return { id: 'boss' + b.fro + omr, slut: b.slut, ...S[omr][hash(b.fro) % S[omr].length] };
}
// Var bossarna ligger just nu, till kartan i dashboarden. hem = stället i Hemsjön, för den som inte har öppnat området. slut = null: tills vidare.
// egna = bossar som bara en spelare har fått: [{ nr, namn, id, boss, niva, omrade, fran, till }]
export function framme(nu, event = [], egna = []) {
  const sjalva = [auto(nu), autoSaga(nu)].map(b => b && b.fro), stalle = (b, ok) => { const { x, y } = platsFor(b, ok); return { x, y }; };
  const rad = (b, mer) => ({ boss: b.boss, niva: b.niva, omrade: b.omrade, start: b.start, slut: Number.isFinite(b.slut) ? b.slut : null, ...stalle(b, -1), hem: b.omrade === HEM ? null : stalle(b, 0), ...mer });
  return [...bossarna(nu, event).map(b => rad(b, { lagd: !sjalva.includes(b.fro) })), ...egna.flatMap(({ nr, namn, id, fran, till, ...e }) => {
    const b = bossarna(nu, [{ ...e, id, typ: 'boss', start: fran, slut: till }])[0]; return b && b.fro === id ? [rad(b, { lagd: true, nr, namn })] : []; })];
}
